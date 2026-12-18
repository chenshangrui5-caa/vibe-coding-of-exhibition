import http from 'node:http';
import { readFileSync, existsSync, watch, watchFile } from 'node:fs';
import { spawn, execSync } from 'node:child_process';
import { resolve, dirname, basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HELP = `用法：node scripts/studio.mjs [HTML文件] [选项]

  在外部编辑器里改 HTML 源码，浏览器实时预览（保存后自动刷新）。
  预览页里按住 Alt 点击任意文字，会定位到源码对应的行。

选项：
  --editor=vscode|notepad|none   指定外部编辑器（默认自动：有 VS Code 用 VS Code，否则用记事本）
  --no-browser                   不自动打开浏览器
  --port=5188                    预览服务端口
  -h, --help                     显示本帮助`;

let fileArg = null;
let noBrowser = false;
let editorArg = null;
let basePort = 5188;
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === '--no-browser') noBrowser = true;
  else if (a.startsWith('--editor=')) editorArg = a.slice(9).toLowerCase();
  else if (a === '--editor' && process.argv[i + 1]) editorArg = String(process.argv[++i]).toLowerCase();
  else if (a.startsWith('--port=')) basePort = Number(a.slice(7)) || basePort;
  else if (a === '--port' && process.argv[i + 1]) basePort = Number(process.argv[++i]) || basePort;
  else if (a === '-h' || a === '--help') { console.log(HELP); process.exit(0); }
  else if (!a.startsWith('--') && !fileArg) fileArg = a;
  else console.warn('忽略未知参数：' + a);
}
if (editorArg === 'code') editorArg = 'vscode';

const file = resolve(root, fileArg || '计算万千世界-可编辑.html');
if (!existsSync(file)) {
  console.error('找不到要编辑的 HTML 文件：' + file);
  process.exit(1);
}

/* ---------- 外部编辑器 ---------- */
const dryRun = process.env.CW_DRY_RUN === '1';
const stamp = () => new Date().toLocaleTimeString('zh-CN', { hour12: false });

function findVSCode() {
  const exes = [];
  const dirs = [
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Programs', 'Microsoft VS Code'),
    process.env.ProgramFiles && join(process.env.ProgramFiles, 'Microsoft VS Code'),
    process.env['ProgramFiles(x86)'] && join(process.env['ProgramFiles(x86)'], 'Microsoft VS Code'),
  ];
  for (const d of dirs) if (d) exes.push(join(d, 'Code.exe'));
  try {
    const out = execSync('where code', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    for (const raw of out.split(/\r?\n/)) {
      const p = raw.trim();
      if (!p) continue;
      if (/\.exe$/i.test(p)) exes.push(p);
      else if (/\.cmd$/i.test(p)) exes.push(join(dirname(dirname(p)), 'Code.exe'));
    }
  } catch {}
  const exe = exes.find((p) => existsSync(p));
  if (!exe) return null;
  const cmd = join(dirname(exe), 'bin', 'code.cmd');
  return { exe, cmd: existsSync(cmd) ? cmd : null };
}

function runCmd(commandLine) {
  if (dryRun) { console.log('[dry-run] ' + commandLine); return; }
  try {
    const c = spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', '"' + commandLine + '"'], {
      detached: true, stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: true,
    });
    c.on('error', () => {});
    c.unref();
  } catch (err) { console.warn('命令执行失败：' + err.message); }
}

function launchDetached(exe, argv) {
  if (dryRun) { console.log('[dry-run] ' + [exe, ...argv].join(' ')); return; }
  try {
    const c = spawn(exe, argv, { detached: true, stdio: 'ignore' });
    c.on('error', () => {});
    c.unref();
  } catch (err) { console.warn('程序启动失败：' + err.message); }
}

let editor;
if (editorArg === 'none') editor = { id: 'none', label: '不自动打开（--editor=none）' };
else if (editorArg === 'notepad') editor = { id: 'notepad', label: '系统记事本' };
else {
  const vs = findVSCode();
  if (vs) editor = { id: 'vscode', label: 'VS Code（' + vs.exe + '）', vs };
  else {
    if (editorArg === 'vscode') console.warn('没有检测到 VS Code，改用系统记事本。');
    editor = { id: 'notepad', label: '系统记事本（未检测到 VS Code）' };
  }
}

function vscodeInvoke(args) {
  if (editor.vs.cmd) runCmd('"' + editor.vs.cmd + '" ' + args.map((a) => '"' + a + '"').join(' '));
  else launchDetached(editor.vs.exe, args);
}
function openInEditor() {
  if (editor.id === 'vscode') vscodeInvoke(['-r', file]);
  else if (editor.id === 'notepad') launchDetached('notepad.exe', [file]);
}
function jumpTo(line, col) {
  if (editor.id === 'vscode') {
    vscodeInvoke(['-r', '-g', file + ':' + line + ':' + col]);
    return true;
  }
  return false;
}

/* ---------- 源文件与保存监听 ---------- */
const stripBom = (s) => s.replace(/^\uFEFF/, '');
let src = stripBom(readFileSync(file, 'utf8'));
let version = 1;
const clients = new Set();
let pendingCheck = null;

function refreshSource() {
  pendingCheck = null;
  let next;
  try { next = stripBom(readFileSync(file, 'utf8')); } catch { return; }
  if (next === src) return;
  src = next;
  version++;
  console.log('[' + stamp() + '] 检测到保存 → 预览已刷新（第 ' + (version - 1) + ' 次）');
  const payload = 'data: ' + JSON.stringify({ v: version }) + '\n\n';
  for (const res of clients) { try { res.write(payload); } catch {} }
}
function scheduleCheck() {
  if (pendingCheck) return;
  pendingCheck = setTimeout(refreshSource, 140);
}

/* ---------- 选字定位：在源码里找到可见文字对应的位置 ---------- */
function escapeHtmlText(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function buildZones(source) {
  const zones = [];
  const re = new RegExp('<[!]--[\\s\\S]*?--[>]|<(script|style)\\b[\\s\\S]*?<\\/\\1\\s*>', 'gi');
  let m;
  while ((m = re.exec(source))) {
    const kind = /^<[!]/.test(m[0]) ? 'comment' : (m[1].toLowerCase() === 'script' ? 'script' : 'style');
    zones.push({ start: m.index, end: m.index + m[0].length, kind });
  }
  return zones;
}
function zoneAt(zones, idx) {
  for (const z of zones) if (idx >= z.start && idx < z.end) return z.kind;
  return '';
}
function scoreOccurrence(source, zones, idx, len, tag) {
  const z = zoneAt(zones, idx);
  if (z === 'comment') return -30;
  if (z === 'script' || z === 'style') return -20;
  let score = 0;
  const prev = source.charAt(idx - 1);
  const next = source.charAt(idx + len);
  if (prev === '>') score += 6;
  if (next === '<') score += source.charAt(idx + len + 1) === '/' ? 8 : 4;
  const lt = source.lastIndexOf('<', idx - 1);
  if (lt >= 0) {
    const m = /^<([a-zA-Z0-9]+)/.exec(source.slice(lt, lt + 24));
    if (m) {
      const name = m[1].toLowerCase();
      if (tag && name === tag.toLowerCase()) score += 4;
      if (name === 'symbol' || name === 'svg') score -= 8;
    }
  }
  return score;
}

const pickCycle = {};
function locateInSource(source, rawText, tag) {
  const zones = buildZones(source);
  const texts = [rawText];
  const esc = escapeHtmlText(rawText);
  if (esc !== rawText) texts.push(esc);
  const seen = new Set();
  let bestScore = -1;
  let best = [];
  for (const t of texts) {
    const re = new RegExp(escapeRegExp(t).replace(/\s+/g, '\\s+'), 'g');
    let m;
    while ((m = re.exec(source))) {
      const idx = m.index;
      const len = m[0].length;
      if (seen.has(idx)) continue;
      seen.add(idx);
      const sc = scoreOccurrence(source, zones, idx, len, tag);
      if (sc > bestScore) { bestScore = sc; best = [{ idx, len }]; }
      else if (sc === bestScore) best.push({ idx, len });
    }
  }
  if (!best.length) return null;
  best.sort((a, b) => a.idx - b.idx);
  const key = rawText + '|' + tag;
  const c = pickCycle[key] || 0;
  pickCycle[key] = c + 1;
  const hit = best[c % best.length];
  const before = source.slice(0, hit.idx);
  const line = before.split('\n').length;
  const lineStart = before.lastIndexOf('\n') + 1;
  const col = hit.idx - lineStart + 1;
  let lineEnd = source.indexOf('\n', hit.idx);
  if (lineEnd < 0) lineEnd = source.length;
  const rawLine = source.slice(lineStart, lineEnd);
  const trimmed = rawLine.trim();
  const lead = rawLine.length - rawLine.trimStart().length;
  let snippet = trimmed;
  if (snippet.length > 130) {
    const rel = hit.idx - lineStart - lead;
    const s = Math.max(0, rel - 48);
    const e = Math.min(snippet.length, rel + hit.len + 52);
    snippet = (s > 0 ? '…' : '') + snippet.slice(s, e) + (e < snippet.length ? '…' : '');
  }
  return { line, col, count: best.length, nth: (c % best.length) + 1, snippet };
}

function handlePick(body) {
  let data = {};
  try { data = JSON.parse(body); } catch {}
  const text = String((data && data.text) || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  const tag = String((data && data.tag) || '');
  if (!text) return { ok: false, msg: '没有取到文字' };
  const loc = locateInSource(src, text, tag);
  if (!loc) return { ok: false, msg: '源码里没找到「' + text.slice(0, 20) + '」（可能来自脚本拼接或属性）' };
  const jumped = jumpTo(loc.line, loc.col);
  const tail = loc.count > 1 ? '（共 ' + loc.count + ' 处，第 ' + loc.nth + ' 处）' : '';
  console.log('[' + stamp() + '] 定位「' + text.slice(0, 18) + '」→ 第 ' + loc.line + ' 行' + tail + (jumped ? ' · 已通知 ' + editor.label.split('（')[0] + ' 跳转' : ''));
  return { ok: true, jumped, editor: editor.id, line: loc.line, col: loc.col, count: loc.count, nth: loc.nth, snippet: loc.snippet };
}

/* ---------- 注入预览页的辅助脚本（实时刷新 + Alt 点击定位） ---------- */
const PREVIEW_SCRIPT = `<script>
(function () {
  'use strict';
  var V = __CW_VERSION__;
  if (window.EventSource) {
    var es = new EventSource('/events');
    es.onmessage = function (ev) {
      try {
        var d = JSON.parse(ev.data);
        if (d && typeof d.v === 'number' && d.v !== V) location.reload();
      } catch (err) {}
    };
  }
  var style = document.createElement('style');
  style.textContent = 'html.cw-alt, html.cw-alt * { cursor: crosshair !important; }' +
    '.cw-hover { outline: 1.5px dashed rgba(125,255,158,.95) !important; outline-offset: 2px; }' +
    '#cw-toast { position: fixed; left: 50%; top: 18px; transform: translateX(-50%); z-index: 2147483647; max-width: min(760px, calc(100vw - 32px)); box-sizing: border-box; background: #10120f; color: #e9f5e6; border: 1px solid rgba(125,255,158,.55); border-radius: 10px; padding: 10px 16px; font: 13px/1.55 Consolas, "Courier New", "Microsoft YaHei", monospace; pointer-events: none; opacity: 0; transition: opacity .25s; }' +
    '#cw-toast.on { opacity: 1; }' +
    '#cw-toast b { color: #8dff9e; font-weight: 700; }' +
    '#cw-toast em { font-style: normal; color: #a9b8a6; }' +
    '#cw-toast code { display: block; margin-top: 4px; color: #cfd8cc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
    '#cw-toast.err { border-color: rgba(255,138,128,.7); }' +
    '#cw-toast.err b { color: #ff8a80; }';
  (document.head || document.documentElement).appendChild(style);
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var toast = document.createElement('div');
  toast.id = 'cw-toast';
  (document.body || document.documentElement).appendChild(toast);
  var toastTimer = 0;
  function showToast(html, isErr, ms) {
    toast.innerHTML = html;
    toast.className = 'on' + (isErr ? ' err' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.className = ''; }, ms || 5200);
  }
  function directText(el) {
    var t = '';
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue;
    return t.replace(/\\s+/g, ' ').trim();
  }
  function resolveTarget(el) {
    var node = el;
    while (node && node.nodeType === 1) {
      var t = directText(node);
      if (t) return { node: node, text: t, tag: node.tagName };
      node = node.parentElement;
    }
    if (el && el.closest) {
      var a = el.closest('a, button');
      if (a) {
        var tx = (a.textContent || '').replace(/\\s+/g, ' ').trim();
        if (tx) return { node: a, text: tx, tag: a.tagName };
      }
    }
    return null;
  }
  var hoverEl = null;
  function setHover(node) {
    if (node === hoverEl) return;
    if (hoverEl) hoverEl.classList.remove('cw-hover');
    hoverEl = node;
    if (hoverEl) hoverEl.classList.add('cw-hover');
  }
  document.addEventListener('mousemove', function (e) {
    if (!e.altKey) { if (hoverEl) setHover(null); return; }
    var r = resolveTarget(e.target);
    setHover(r ? r.node : null);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Alt') document.documentElement.classList.add('cw-alt');
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key === 'Alt') { document.documentElement.classList.remove('cw-alt'); setHover(null); }
  }, true);
  window.addEventListener('blur', function () {
    document.documentElement.classList.remove('cw-alt'); setHover(null);
  });
  document.addEventListener('pointerdown', function (e) {
    if (e.altKey) e.stopPropagation();
  }, true);
  document.addEventListener('click', function (e) {
    if (!e.altKey) return;
    var r = resolveTarget(e.target);
    if (!r) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    fetch('/pick', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: r.text, tag: r.tag }) })
      .then(function (res) { return res.json(); })
      .then(function (d) {
        if (!d || !d.ok) { showToast('<b>没找到</b> ' + esc((d && d.msg) || ''), true, 4600); return; }
        var msg = '<b>' + esc(r.text.slice(0, 24)) + '</b> → 第 <b>' + d.line + '</b> 行，第 ' + d.col + ' 列';
        if (d.jumped) msg += ' <em>· 已在 ' + (d.editor === 'vscode' ? 'VS Code' : '编辑器') + ' 中跳转</em>';
        else if (d.editor === 'notepad') msg += ' <em>· 在记事本按 Ctrl+G 输入 ' + d.line + ' 回车</em>';
        if (d.count > 1) msg += ' <em>（共 ' + d.count + ' 处，当前第 ' + d.nth + ' 处，再按 Alt+点击 换下一处）</em>';
        showToast(msg + '<code>' + esc(d.snippet || '') + '</code>', false, 6200);
      })
      .catch(function () { showToast('<b>定位请求失败</b> 编辑工作台的命令行窗口是不是关掉了？', true, 4600); });
  }, true);
  setTimeout(function () {
    if (!toast.className) showToast('按住 <b>Alt</b> 点击页面上任意文字 → 在编辑器里定位对应源码行', false, 4600);
  }, 600);
})();
</script>
`;

function buildPreview(html, v) {
  const script = PREVIEW_SCRIPT.replace('__CW_VERSION__', String(v));
  const i = html.toLowerCase().lastIndexOf('</body>');
  if (i < 0) return html + script;
  return html.slice(0, i) + script + html.slice(i);
}

/* ---------- HTTP 服务 ---------- */
const server = http.createServer((req, res) => {
  let pathname = '/';
  try { pathname = new URL(req.url, 'http://127.0.0.1').pathname; } catch {}

  if (pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    });
    res.write('retry: 800\n\n');
    res.write('data: ' + JSON.stringify({ v: version }) + '\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(buildPreview(src, version));
    return;
  }

  if (pathname === '/pick' && req.method === 'POST') {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (c) => { body += c; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      let out;
      try { out = handlePick(body); } catch (err) { out = { ok: false, msg: '定位出错：' + err.message }; }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(out));
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('not found');
});

function tryListen(p) {
  return new Promise((resolveP, rejectP) => {
    const onErr = (e) => { server.removeListener('listening', onOk); rejectP(e); };
    const onOk = () => { server.removeListener('error', onErr); resolveP(); };
    server.once('error', onErr);
    server.once('listening', onOk);
    server.listen(p, '127.0.0.1');
  });
}

let port = 0;
for (let p = basePort; p <= basePort + 20; p++) {
  try { await tryListen(p); port = p; break; }
  catch (err) {
    if (err.code !== 'EADDRINUSE') { console.error('预览服务启动失败：' + err.message); process.exit(1); }
  }
}
if (!port) { console.error('端口 ' + basePort + '-' + (basePort + 20) + ' 都被占用，启动失败。'); process.exit(1); }
const url = 'http://127.0.0.1:' + port + '/';

setInterval(() => {
  for (const res of clients) { try { res.write(': ping\n\n'); } catch {} }
}, 15000).unref();

/* ---------- 启动：监听文件 + 打开编辑器与浏览器 ---------- */
try {
  watch(dirname(file), (ev, name) => {
    if (!name) return scheduleCheck();
    const n = Buffer.isBuffer(name) ? name.toString('utf8') : String(name);
    if (n.toLowerCase() === basename(file).toLowerCase()) scheduleCheck();
  });
} catch (err) { console.warn('目录监听不可用，改用轮询监听：' + err.message); }
watchFile(file, { interval: 400 }, scheduleCheck);

console.log('');
console.log('计算万千世界 · 网页外编辑工作台');
console.log('──────────────────────────────────────────────────────────');
console.log('要编辑的文件：' + file);
console.log('外部编辑器：  ' + editor.label);
console.log('实时预览：    ' + url);
console.log('');
console.log('用法：在外部编辑器里改代码并保存（Ctrl+S），浏览器预览会自动刷新；');
console.log('      在预览页面里按住 Alt 点击任意文字，就会定位到源码对应的行。');
console.log('      关闭这个窗口（或按 Ctrl+C）即可退出。');
console.log('──────────────────────────────────────────────────────────');

if (editor.id !== 'none') openInEditor();
else console.log('（--editor=none：不自动打开编辑器）');
if (!noBrowser) runCmd('start "" "' + url + '"');
else console.log('（--no-browser：不自动打开浏览器，请手动访问 ' + url + '）');

process.on('SIGINT', () => { console.log('\n已退出编辑工作台。'); process.exit(0); });
