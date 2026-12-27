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
