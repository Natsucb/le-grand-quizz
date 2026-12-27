// Refait les images de img/masc et img/3d : node tools/rendus.mjs [m|a|b|e|n] [nom…] (il faut Playwright). À relancer si une mascotte ou une icône d'épreuve change.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright'), R = path.join(path.dirname(new URL(import.meta.url).pathname), '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, q.url.split('?')[0]), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(q.url)] || 'text/plain' }); r.end(b); })).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.goto(`http://localhost:${srv.address().port}/tools/rendus.html`); await p.waitForFunction('window.pret');
  const [mas, acc, ep] = await p.evaluate(() => faire('cadre')), quoi = process.argv[2] || 'maben', noms = process.argv.slice(3), voulu = k => !noms.length || noms.includes(k), L = [];
  if (quoi.includes('m')) for (const k of mas.filter(voulu)) for (const h of process.env.HUMEURS?.split(',') || ['calme', 'parle', 'joie', 'triste', 'dodo', 'joie-roi']) L.push([`m/${k}/${h}`, `masc/${k}-${h}`]);
  if (quoi.includes('a')) for (const k of acc.filter(voulu)) L.push([`a/${k}`, 'masc/acc-' + k]);
  if (quoi.includes('b')) L.push(['b/socle/or', '3d/socle-or'], ['b/socle/blanc', '3d/socle-blanc'], ...['rouge', 'blanc', 'vert', 'gris'].map(c => [`b/${c}`, '3d/dome-' + c]));
  if (quoi.includes('n')) L.push(['n/sapin', '3d/sapin']);
  if (quoi.includes('e')) for (const k of ep.filter(voulu)) L.push([`e/${k}`, '3d/ep-' + k]);
  for (const d of ['3d', 'masc']) fs.mkdirSync(path.join(R, 'img', d), { recursive: true }); let n = 0; for (const [q, f] of L) { const d = await p.evaluate(q => faire(q), q).catch(e => (console.log(q, e.message.slice(0, 200)), null)); if (d) { const o = Buffer.from(d, 'base64'); n += o.length; fs.writeFileSync(path.join(R, 'img', f + '.webp'), o); } }
  console.log(L.length, 'images,', Math.round(n / 1024), 'Ko'); await b.close(); srv.close();
});
