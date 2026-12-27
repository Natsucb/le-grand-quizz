// Prépare data/musique.js et data/ecran.js. « node tools/blindtest.mjs » interroge iTunes puis Deezer
// et vérifie titre et artiste ; « --hors-ligne » écrit seulement les listes,
// « --sans-itunes » n'interroge que Deezer (iTunes refuse certains réseaux),
// « --nouveaux » garde les titres déjà trouvés et ne cherche que les autres,
// « --ecran » ne traite que les films, séries et dessins animés. Un dernier champ (4e pour la musique, 6e pour l'écran) impose l'identifiant Deezer.
// Musique, 5e champ : les autres catégories du titre, séparées par des virgules (rock, jazz, rap… restent dans la leur). 6e champ : l'époque (2000, 2010 ou 2020) d'un titre récent qui n'a pas de décennie.
import fs from 'fs';
const off = process.argv.includes('--hors-ligne'), sansIt = process.argv.includes('--sans-itunes'), dir = new URL('..', import.meta.url).pathname;
const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const lire = f => fs.readFileSync(dir + 'tools/' + f, 'utf8').trim().split('\n').map(l => l.split('|'));
const pause = ms => new Promise(r => setTimeout(r, ms));
const BAD = /karaok|instrumental|tribute|made famous|cover|remix|live|8 ?bit|piano version|lullaby|workout|originally|sped|slowed|acoustic|nightcore|parod/i;
async function json(u) { for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (r.ok) { const j = await r.json(); if (!j.error) return j; } } catch {} await pause(4000 * (i + 1)); } return null; }
function meilleur(l, w, a, T, A) {
  const nw = N(w), na = N(a).split(' ').filter(x => x.length > 2 || /\d/.test(x)); let b = null, bs = 0;
  for (const x of l) { const t = N(T(x)), ar = N(A(x)); let s = 0; if (na.some(k => ar.includes(k)) || ar === N(a)) s += 3; if (t === nw) s += 3; else if (nw && (t.includes(nw) || nw.includes(t))) s += 2; else if (nw.split(' ').filter(k => t.includes(k)).length >= nw.split(' ').length * .6) s += 1; if (BAD.test(T(x)) || BAD.test(A(x))) s -= 3; if (s > bs) { bs = s; b = x; } }
  return { x: b, s: bs };
}
async function resoudre(m) {
  if (off) return m;
  const it = sansIt ? null : await json(`https://itunes.apple.com/search?term=${encodeURIComponent(m.t)}&entity=song&country=fr&limit=25`); await pause(sansIt ? 200 : 3100);
  const i = meilleur((it?.results || []).filter(x => x.previewUrl), m.w, m.a, x => x.trackName, x => x.artistName);
  const dz = await json(`https://api.deezer.com/search?q=${encodeURIComponent(m.t)}&limit=25`);
  const force = m.force && await json(`https://api.deezer.com/track/${m.force}`);
  const d = force ? { x: force, s: 9 } : meilleur((dz?.data || []).filter(x => x.preview), m.w, m.a, x => x.title, x => x.artist.name);
  const { force: _, ...base } = m, o = { ...base, si: i.s, sd: d.s };
  if (i.x && i.s >= 3) { o.id = i.x.trackId; o.p = i.x.previewUrl; o.c = i.x.artworkUrl100?.replace('100x100', '400x400'); o.vi = `${i.x.trackName} / ${i.x.artistName}`; }
  if (d.x && d.s >= 3) { o.d = d.x.id; o.c = o.c || d.x.album?.cover_big; o.vd = `${d.x.title} / ${d.x.artist.name}`; }
  return o;
}
const mus = lire('titres_musique.txt').map(([s, w, a, force, e, z]) => ({ s, ...(e && { e: e.split(',') }), ...(z && { z }), w, a, t: `${w.replace(/\(.*?\)/g, '')} ${a}`, ...(force && { force }) }));
const ecr = lire('titres_ecran.txt').map(([s, o, w, a, t, force]) => ({ s, o, w, a, t, ...(force && { force }) }));
for (const [nom, l] of [['musique', mus], ['ecran', ecr]].filter(([n]) => !process.argv.includes('--ecran') || n === 'ecran')) {
  const cle = m => `${m.o}|${m.w}|${m.a}`, deja = process.argv.includes('--nouveaux') ? new Map((await import(`../data/${nom}.js`)).default.map(m => [cle(m), m])) : new Map();
  const out = []; for (const m of l) { if (deja.has(cle(m))) { out.push({ s: m.s, e: m.e, z: m.z, ...deja.get(cle(m)), s: m.s, e: m.e, z: m.z }); continue; } const r = await resoudre(m); out.push(r); if (!off) console.log(nom, `${r.si}/${r.sd}`, m.o || '', '|', m.w, '-', m.a, '=>', r.vi || '∅', '||', r.vd || '∅'); }
  const garde = off ? out : out.filter(m => m.p || m.d);
  fs.writeFileSync(`${dir}data/${nom}.js`, '// Généré par tools/blindtest.mjs. s : style, e : autres catégories, w : titre, a : artiste, o : œuvre, p/id : extrait et identifiant iTunes, d : identifiant Deezer, c : pochette\nexport default [\n' + garde.map(({ si, sd, vi, vd, force, ...m }) => JSON.stringify(m)).join(',\n') + '\n];\n');
  console.log(nom, garde.length, '/', l.length);
}
