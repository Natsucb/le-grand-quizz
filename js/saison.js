// Les fêtes : du 1er décembre au 6 janvier, le jeu met tout seul ses décorations, Noël d'abord, puis le Nouvel An à partir du 29. On peut en changer toute l'année, au salon ou dans les réglages.
export const FETES = { '': 'Plateau classique', noel: 'Noël', an: 'Nouvel An' };
const jour = () => { const d = new Date(), p = new URLSearchParams(location.search), f = p.get('fete') ?? { 1: 'noel', 0: '' }[p.get('noel')]; if (f !== undefined && f in FETES) return f; const m = d.getMonth(), j = d.getDate(); return m === 11 ? j < 29 ? 'noel' : 'an' : m === 0 && j < 7 ? 'an' : ''; };
/** L'année que l'on fête. */
export const annee = () => { const d = new Date(); return d.getFullYear() + (d.getMonth() > 5 ? 1 : 0); };
// Un choix fait à la main tient tant que la saison ne change pas ; « classique » tient jusqu'au bout des fêtes.
const choix = () => { try { const c = JSON.parse(localStorage.getItem('lgq-fete')); if (c && c.v in FETES && (c.j === jour() || !c.v && jour())) return c.v; } catch {} return null; };
export const fete = () => choix() ?? jour();
export const noel = () => fete() === 'noel', enSaison = () => ['noel', 'an'].includes(jour());
export function choisirFete(v) { if (!(v in FETES)) return; try { localStorage.setItem('lgq-fete', JSON.stringify({ v, j: jour() })); } catch {} habiller(); }
export const feteSuivante = () => { const l = Object.keys(FETES); return l[(l.indexOf(fete()) + 1) % l.length]; };
// Le décor de la télé, au choix du maître du jeu, et retenu d'une partie à l'autre. « ?decor=neon » dans l'adresse l'impose.
export const DECORS = { rubans: 'Rubans', neon: 'Néon' };
export const decorTele = () => { const u = new URLSearchParams(location.search).get('decor'); if (u in DECORS) return u; try { const v = localStorage.getItem('lgq-decor'); if (v in DECORS) return v; } catch {} return 'rubans'; };
export const choisirDecor = v => { if (!(v in DECORS)) return; try { localStorage.setItem('lgq-decor', v); } catch {} peindre(); };
export const peindre = (v = decorTele()) => document.documentElement.classList.toggle('peint', v === 'rubans');
/* Sur les pages : une classe pour les couleurs, et quelques flocons ou confettis derrière tout le reste. */
export function habiller(f = fete()) {
  const C = document.documentElement.classList; C.toggle('noel', f === 'noel'); C.toggle('an', f === 'an'); const Y = String(annee()); document.documentElement.style.setProperty('--an1', `'${Y.slice(0, 2)}'`); document.documentElement.style.setProperty('--an2', `'${Y.slice(2)}'`); let n = document.querySelector('.neige'); if (n && n.dataset.f === f) return; n?.remove(); if (!f) return;
  n = document.createElement('div'); n.className = 'neige'; n.dataset.f = f; n.setAttribute('aria-hidden', 'true'); const a = (x, y) => x + Math.random() * (y - x), an = f === 'an';
  n.innerHTML = Array.from({ length: an ? 20 : 16 }, (_, i) => `<i style="left:${a(0, 100).toFixed(1)}%;--t:${(an ? a(6, 11) : a(4, 9)).toFixed(1)}px;--d:${a(11, 22).toFixed(1)}s;--r:-${a(0, 22).toFixed(1)}s;--x:${a(-40, 40).toFixed()}px;--o:${a(.35, .8).toFixed(2)}${an ? `;--c:${['#FFC94F', '#FFE9B8', '#FF6FA5', '#FFC94F', '#A9B4FF'][i % 5]}` : ''}"></i>`).join(''); document.body.prepend(n);
}
