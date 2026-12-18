import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve('dist');
let html = await readFile(resolve(root, 'index.html'), 'utf8');
const cssPath = html.match(/href="([^"]+\.css)"/)?.[1];
const jsPath = html.match(/src="([^"]+\.js)"/)?.[1];
if (!cssPath || !jsPath) throw new Error('Could not find the generated CSS or JavaScript bundle.');
const css = await readFile(resolve(root, cssPath.slice(1)), 'utf8');
const js = await readFile(resolve(root, jsPath.slice(1)), 'utf8');
html = html.replace(/<link[^>]+\.css"[^>]*>/, `<style>${css}</style>`);
html = html.replace(/<script[^>]+\.js"[^>]*><\/script>/, `<script type="module">${js}</script>`);
await writeFile(resolve('计算万千世界-可编辑.html'), `\uFEFF${html}`, 'utf8');
console.log('Created 计算万千世界-可编辑.html');
