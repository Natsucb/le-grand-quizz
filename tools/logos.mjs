// Fabrique les logos de « Quelle marque ? » (img/logos) et leur liste (data/logos.js) : node tools/logos.mjs <dossier de travail> [nom…]
// Le dossier de travail contient, dépaquetés, simple-icons 16 et 9, @iconify-json/logos (tous trois en CC0) et svgpath. Les colonnes se lisent dans tools/logos.txt :
// nom | source (s:Simple Icons, i:SVG Logos, c:dessin à la main) | couleur | fond | cache : zones du nom à effacer pendant la devinette (x,y,x2,y2 sur 24, séparées par des ;) | teintes : zones d'une autre couleur (x,y,x2,y2=couleur) | contour | réponse | autres réponses | anecdote
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const [, , W, ...noms] = process.argv, ici = path.join(path.dirname(new URL(import.meta.url).pathname), '..'), req = createRequire(import.meta.url), { chromium } = req('playwright'), svgpath = req(path.resolve(W, 'sp/package/index.js'));
const I = JSON.parse(fs.readFileSync(W + '/ic/package/icons.json')), hex = JSON.parse(fs.readFileSync(W + '/hex.json')), si = n => ['16.42.0', '9.0.0'].map(v => `${W}/simple-icons-${v}/package/icons/${n}.svg`).find(fs.existsSync);
const zones = s => (s || '').split(';').filter(Boolean).map(z => { const [b, c] = z.split('='); return { b: b.split(',').map(Number), c }; }), dir = ici + '/img/logos'; fs.mkdirSync(dir, { recursive: true });
const L = fs.readFileSync(ici + '/tools/logos.txt', 'utf8').split('\n').filter(l => l && !l.startsWith('//')).map(l => l.split('|')).filter(l => !noms.length || noms.includes(l[0]));
const b = await chromium.launch(), p = await b.newPage(), pts = {};
await p.setContent('<body></body>');
const svg = (vb, c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v => +v.toFixed(2)).join(' ')}">${c}</svg>`;
for (const [nom, src, coul, fond, cache, teintes, contour] of L) {
  const [t, n] = [src.slice(0, 1), src.slice(2)]; let morceaux = null, corps, brut;
  if (t === 's') { const f = si(n); if (!f) { console.log('ABSENT', nom); continue; } const d = fs.readFileSync(f, 'utf8').match(/ d="([^"]+)"/)[1]; morceaux = svgpath(d).abs().toString().split(/(?=M)/).filter(Boolean); }
  else if (t === 'i') { const x = I.icons[n]; if (!x) { console.log('ABSENT', nom); continue; } corps = x.body; brut = [0, 0, x.width || I.width || 256, x.height || I.height || 256]; }
  else corps = n;
  const c = coul || '#' + (hex[n] || '000'), bords = morceaux && await p.evaluate(l => l.map(d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); s.append(e); document.body.append(s); const r = e.getBBox(); s.remove(); return [r.x, r.y, r.x + r.width, r.y + r.height]; }), morceaux);
  const dans = (i, z) => bords[i][0] >= z[0] && bords[i][1] >= z[1] && bords[i][2] <= z[2] && bords[i][3] <= z[3];
  const dessin = mask => { if (!morceaux) return corps; const T = zones(teintes), M = zones(cache), g = {}; morceaux.forEach((d, i) => { if (mask && M.some(z => dans(i, z.b))) return; const k = T.find(z => dans(i, z.b))?.c || c; (g[k] ||= []).push(d); }); return Object.entries(g).map(([k, l]) => `<path fill="${k}"${contour ? ` stroke="${contour.split(',')[0]}" stroke-width="${contour.split(',')[1]}" stroke-linejoin="round" paint-order="stroke"` : ''} d="${svgpath(l.join('')).round(2).toString()}"/>`).join(''); };
  const vb = await p.evaluate(c => { document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">${c}</svg>`; const r = document.querySelector('svg').getBBox(); return [r.x, r.y, r.width, r.height]; }, dessin(false)), m = contour ? .5 : 0, boite = brut || [vb[0] - m, vb[1] - m, vb[2] + 2 * m, vb[3] + 2 * m];
  fs.writeFileSync(`${dir}/${nom}.svg`, svg(boite, dessin(false))); if (cache) fs.writeFileSync(`${dir}/${nom}-sans.svg`, svg(boite, dessin(true)));
  // Le zoom part d'un endroit qui contient un peu de logo et un peu de fond, avec des contours, mais jamais du même coin.
  pts[nom] = await p.evaluate(async ([s, fond, nom]) => { const N = 120, RAP = 1.3, i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s); await i.decode(); const r = i.naturalWidth / i.naturalHeight || 1, bw = .64 * RAP, bh = .78, w = Math.min(bw, bh * r), h = w / r, c = document.createElement('canvas'); c.width = N; c.height = N; const x = c.getContext('2d'); x.fillStyle = fond || '#fff'; x.fillRect(0, 0, N, N); x.drawImage(i, N * (.5 - w / RAP / 2), N * (.5 - h / 2), N * w / RAP, N * h);
    const D = x.getImageData(0, 0, N, N).data, f = [D[0], D[1], D[2]], a = Array.from({ length: N * N }, (_, k) => Math.abs(D[k * 4] - f[0]) + Math.abs(D[k * 4 + 1] - f[1]) + Math.abs(D[k * 4 + 2] - f[2]) > 60 ? 1 : 0), vx = Math.round(N / 6.4 / 2), vy = vx, C = []; for (let y = vy; y < N - vy; y += 3) for (let X = vx; X < N - vx; X += 3) { let e = 0, b = 0, n = 0; for (let v = -vy; v < vy; v++) for (let u = -vx; u < vx; u++) { const k = (y + v) * N + X + u; n++; e += a[k]; b += a[k] !== a[k + 1]; } const q = e / n; C.push([-(Math.abs(q - .5) * 3) + Math.min(b / n * 6, .8), X, y]); }
    C.sort((p, q) => q[0] - p[0]); const g = [...nom].reduce((s, l) => (s * 31 + l.charCodeAt(0)) % 9973, 7), ch = C[g % Math.max(1, Math.round(C.length * .06))]; return [Math.round(100 * ch[1] / N), Math.round(100 * ch[2] / N)]; }, [svg(boite, dessin(!!cache)), fond, nom]);
}
if (!noms.length) fs.writeFileSync(ici + '/data/logos.js', `// Fait par tools/logos.mjs à partir de tools/logos.txt. Les dessins viennent de Simple Icons et de SVG Logos (CC0) ; les marques appartiennent à leurs propriétaires.
// réponse|autres réponses acceptées, séparées par ;|fichier (img/logos)|1 s'il existe une version sans le nom (« -sans »)|couleur du fond|d'où part le zoom (en % de l'image)|anecdote
export default \`
${L.filter(l => pts[l[0]]).map(l => [l[7], l[8], l[0], l[4] ? 1 : '', l[3], pts[l[0]].join(), l[9]].join('|')).join('\n')}
\`;
`); await b.close(); const F = fs.readdirSync(dir); console.log(L.length, 'logos,', F.length, 'fichiers,', Math.round(F.reduce((s, f) => s + fs.statSync(dir + '/' + f).size, 0) / 1024), 'Ko');
