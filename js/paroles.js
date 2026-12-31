// Chantez la suite : les paroles ne sont pas dans le site. Elles arrivent de LRCLIB (lrclib.net), un service libre et gratuit, au moment de jouer.
// data/paroles.js dit seulement où trouver chaque chanson et quelle ligne cacher.
const API = 'https://lrclib.net/api/get/', memoire = new Map();
const nu = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '');
/** La signature d'une ligne : elle permet de vérifier que les paroles n'ont pas changé depuis le réglage. */
export const signature = s => { let n = 2166136261; for (const c of nu(s)) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return (n >>> 0).toString(36); };
/** « Allumer le feu ! » : trois mots, le point d'exclamation reste avec le dernier. */
export const mots = s => s.trim().split(/\s+/).reduce((l, m) => { if (/[\p{L}\p{N}]/u.test(m) || !l.length) l.push(m); else l[l.length - 1] += '\u00a0' + m; return l; }, []);
/** Un tiret par lettre ; les apostrophes et la ponctuation restent. */
export const cacher = s => mots(s).map(m => m.replace(/[\p{L}\p{N}]/gu, '_'));
/** Les lignes d'un fichier de paroles minuté, avec leur heure dans la chanson. */
export function lignes(lrc) {
  const l = []; for (const x of (lrc || '').split('\n')) { const t = [...x.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)], s = x.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim(); if (/[\p{L}\p{N}]/u.test(s)) t.forEach(y => l.push([+y[1] * 60 + +y[2], s])); }
  return l.sort((a, b) => a[0] - b[0]);
}
/* ---------- Combien de mots à trouver ----------  De 3 à 8 : on donne le début de la ligne et on cache le reste. Un mot vaut un point. */
const MINI = 3, MAXI = 8, CRIS = /^(oh+|ah+|eh+|he+y*|ouh*|ooh+|uh+|yeah|ouais|la|na|da)$/;
/** Les longueurs possibles pour une chanson. Le titre est écrit sur la télé : il faut qu'il reste au moins deux vrais mots à trouver, et que la fin cachée ne vienne pas d'être lue. */
export function longueurs(ly, titre) {
  const m = ly.mots.map(nu), T = titre.split(/[\s'’-]+/).map(nu), max = Math.min(MAXI, m.length), avant = ly.l.slice(-6).map(x => nu(x[1])).join('|'), ok = [];
  for (let n = MINI; n <= max; n++) { const lu = m.slice(0, -n), c = m.slice(-n), neufs = new Set(c.filter(x => x && !lu.includes(x) && !T.includes(x) && !CRIS.test(x))); if (neufs.size >= 2 && !(avant + '|' + lu.join('')).includes(c.join(''))) ok.push(n); }
  return ok.length ? ok : [max];
}
/** Donne à chaque chanson proposée son nombre de mots (n), le plus varié possible : toujours des courtes et, si une ligne est assez longue, une de 7 ou 8 mots. */
export function doser(L) {
  const de = a => a[Math.floor(Math.random() * a.length)], buts = [8, 3]; const autres = [4, 5, 6, 7]; while (buts.length < L.length) buts.push(autres.splice(Math.floor(Math.random() * autres.length), 1)[0] || 5);
  const libres = L.map(x => ({ x, p: longueurs(x.ly, x.w) }));
  buts.slice(0, L.length).sort((a, b) => b - a).forEach(b => { const haut = p => Math.max(...p), top = Math.max(...libres.map(y => haut(y.p))), y = de(libres.filter(z => haut(z.p) >= Math.min(b, top))); libres.splice(libres.indexOf(y), 1); y.x.n = y.p.reduce((a, c) => Math.abs(c - b) < Math.abs(a - b) ? c : a); });
  return L;
}
/** Prépare une chanson : { l : les lignes à afficher [seconde de l'extrait, texte], mots : la ligne cachée, cut : où couper, fin : où s'arrêter après la réponse }. Rien si les paroles manquent. */
export async function preparer(x) {
  if (memoire.has(x.l)) return memoire.get(x.l);
  const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
  try {
    const lire = () => fetch(API + x.l, { signal: c.signal, referrerPolicy: 'no-referrer' }); let r = await lire();
    if (r.status === 429 || r.status >= 500) { await new Promise(f => setTimeout(f, 1500)); r = await lire(); } // service très demandé : un second essai
    if (!r.ok) return null;
    const l = lignes((await r.json()).syncedLyrics).map(([s, m]) => [s - x.t, m]), i = l.map((y, j) => [Math.abs(y[0] - x.cut), j, y[1]]).filter(y => y[0] < 4 && signature(y[2]) === x.h).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (i === undefined) return null;
    const p = { l: l.slice(0, i).filter(y => y[0] > -6).map(([s, m]) => [Math.round(s * 100) / 100, m]), mots: mots(l[i][1]), cut: x.cut, fin: x.fin }; memoire.set(x.l, p); return p;
  } catch { return null; } finally { clearTimeout(t); }
}
