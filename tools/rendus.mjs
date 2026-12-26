// Refait les images 3D de img/3d : node tools/rendus.mjs [m|b|e] (il faut Playwright). À relancer si une mascotte ou une icône d'épreuve change.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright'), R = path.join(path.dirname(new URL(import.meta.url).pathname), '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, q.url.split('?')[0]), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(q.url)] || 'text/plain' }); r.end(b); })).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.goto(`http://localhost:${srv.address().port}/tools/rendus.html`); await p.waitForFunction('window.pret');
  const [bas, haut, mas, ep] = await p.evaluate(() => faire('cadre')), quoi = process.argv[2] || 'mbe', L = []; console.log('Mascottes :', bas.map(v => v.toFixed(2)), haut.map(v => v.toFixed(2)));
  if (quoi.includes('m')) for (const k of mas) for (const h of ['calme', 'parle', 'joie', 'triste', 'dodo', 'joie-roi']) L.push([`m/${k}/${h}`, `${k}-${h}`]);
  if (quoi.includes('b')) L.push(['b/socle/or', 'socle-or'], ['b/socle/blanc', 'socle-blanc'], ...['rouge', 'blanc', 'vert', 'gris'].map(c => [`b/${c}`, 'dome-' + c]));
  if (quoi.includes('e')) for (const k of ep) L.push([`e/${k}`, 'ep-' + k]);
  fs.mkdirSync(path.join(R, 'img/3d'), { recursive: true }); let n = 0; for (const [q, f] of L) { const d = await p.evaluate(q => faire(q), q).catch(e => (console.log(q, e.message.slice(0, 200)), null)); if (d) { const o = Buffer.from(d, 'base64'); n += o.length; fs.writeFileSync(path.join(R, 'img/3d', f + '.webp'), o); } }
  console.log(L.length, 'images,', Math.round(n / 1024), 'Ko'); await b.close(); srv.close();
});
