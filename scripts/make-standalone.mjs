import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve('dist');
let html = await readFile(resolve(root, 'index.html'), 'utf8');
const cssPath = html.match(/href="([^"]+\.css)"/)?.[1];
const jsPath = html.match(/src="([^"]+\.js)"/)?.[1];
if (!cssPath || !jsPath) throw new Error('Could not find the generated CSS or JavaScript bundle.');
const distFile = (p) => resolve(root, p.replace(/^\.?\//, ''));
const css = await readFile(distFile(cssPath), 'utf8');
const js = await readFile(distFile(jsPath), 'utf8');
const jsBase64 = Buffer.from(js, 'utf8').toString('base64');
html = html.replace(/<link[^>]+\.css"[^>]*>/, () => `<style>${css}</style>`);
html = html.replace(
  /<script[^>]+src="[^"]+\.js"[^>]*><\/script>/,
  () => `<script type="module">const b=Uint8Array.from(atob('${jsBase64}'),c=>c.charCodeAt(0));const s=document.createElement('script');s.type='module';s.setAttribute('data-cw-boot','');s.textContent=new TextDecoder().decode(b);document.head.append(s);</script>`,
);
await writeFile(resolve('计算万千世界-可编辑.html'), `\uFEFF${html}`, 'utf8');
console.log('Created 计算万千世界-可编辑.html');
