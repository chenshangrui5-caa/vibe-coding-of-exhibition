import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const template = readFileSync(resolve(root, 'editable/index.src.html'), 'utf8');
const css = readFileSync(resolve(root, 'src/style.css'), 'utf8');

const IMAGES = {
  key: ['src/assets/keyvisual.jpg', 'image/jpeg'],
  map: ['src/assets/map.svg', 'image/svg+xml'],
  w1: ['src/assets/works/w1.jpg', 'image/jpeg'],
  w2: ['src/assets/works/w2.jpg', 'image/jpeg'],
  w3: ['src/assets/works/w3.jpg', 'image/jpeg'],
  w4: ['src/assets/works/w4.jpg', 'image/jpeg'],
  w5: ['src/assets/works/w5.jpg', 'image/jpeg'],
  w6: ['src/assets/works/w6.jpg', 'image/jpeg'],
  qrWechat: ['src/assets/qr-wechat.jpg', 'image/jpeg'],
  qrMini: ['src/assets/qr-mini.jpg', 'image/jpeg'],
};

const dataUris = {};
for (const [key, [file, mime]] of Object.entries(IMAGES)) {
  dataUris[key] = `data:${mime};base64,${readFileSync(resolve(root, file)).toString('base64')}`;
}

let out = template.replace('{{CSS}}', () => css.trimEnd());
out = out.replace(/\{\{IMG:([A-Za-z0-9]+)\}\}/g, (match, key) => {
  if (!(key in dataUris)) throw new Error(`editable/index.src.html 引用了未知图片键: ${key}`);
  return dataUris[key];
});

if (/\{\{[A-Z]+/.test(out)) {
  const left = out.match(/\{\{[^}]+\}\}/g);
  throw new Error(`模板中仍有未替换的占位符: ${left.join(', ')}`);
}

const target = resolve(root, '计算万千世界-可编辑.html');
writeFileSync(target, `\uFEFF${out}`);
console.log(`built ${target} (${(Buffer.byteLength(out) / 1024).toFixed(0)} KB)`);

const editorTemplate = readFileSync(resolve(root, 'editable/editor.src.html'), 'utf8');
const seedJson = JSON.stringify(out)
  .replace(/</g, '\\u003c')
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029');
if (!editorTemplate.includes('{{SEED}}')) throw new Error('editable/editor.src.html 缺少 {{SEED}} 占位符');
const editorHtml = editorTemplate.replace('{{SEED}}', () => seedJson);
if (/\{\{[A-Z]+\}\}/.test(editorHtml)) throw new Error('编辑工作台模板中仍有未替换的占位符');

const editorTarget = resolve(root, '编辑工作台.html');
writeFileSync(editorTarget, `\uFEFF${editorHtml}`);
console.log(`built ${editorTarget} (${(Buffer.byteLength(editorHtml) / 1024).toFixed(0)} KB)`);
