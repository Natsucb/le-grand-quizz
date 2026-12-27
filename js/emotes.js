// Les emotes : une équipe touche sa mascotte sur son téléphone, et la mascotte s'agite sur la télé. Le même geste existe en volume (p) et en image (k).
import { mascotte } from './mascottes.js'; import { teinte } from './ui.js'; import { ico } from './icones.js';
const S = Math.sin, PI = Math.PI, doux = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const saute = (n, h, r = 0) => Array.from({ length: n * 2 + 1 }, (_, i) => ({ transform: i % 2 ? `translateY(-${h}%) rotate(${(i % 4 === 1 ? 1 : -1) * r}deg)` : 'none' }));
const tremble = (n, d, base = '') => [{ transform: 'none' }, ...Array.from({ length: n }, (_, i) => ({ transform: `${base} translateX(${i % 2 ? d : -d}%)` })), { transform: 'none' }];
/* n : son nom ; e : le dessin du bouton et de la bulle ; v : ce qui s'envole ; h : l'humeur ; d : la durée ; k : les images clés ; p(u, t) : la pose en volume, u de 0 à 1. bg, bd : bras gauche et droit, de 0 (le long du corps) à 1 (levé). */
export const EMOTES = {
  danse: { n: 'Danse', e: '🕺', v: '🎵', h: 'joie', d: 3400, k: saute(6, 9, 13), p: (u, t) => ({ y: Math.abs(S(t * 8)) * .24, rz: S(t * 8) * .2, ry: S(t * 4) * .7, bg: .55 + .45 * S(t * 8), bd: .55 - .45 * S(t * 8) }) },
  coucou: { n: 'Coucou', e: '👋', v: '👋', h: 'joie', d: 2400, k: [0, -9, 9, -9, 9, -9, 0].map(a => ({ transform: `rotate(${a}deg)` })), p: (u, t) => ({ rz: -.1, bg: 0, bd: .86 + .2 * S(t * 15) }) },
  bravo: { n: 'Bravo', e: '👏', v: '👏', h: 'joie', d: 2600, k: saute(5, 5), p: (u, t) => ({ y: Math.abs(S(t * 9)) * .1, bg: .5 + .16 * S(t * 18), bd: .5 + .16 * S(t * 18), ax: -.9 }) },
  rire: { n: 'Mort de rire', e: '😂', v: '😂', h: 'joie', d: 2900, k: tremble(13, 3, 'rotate(-14deg)'), p: (u, t) => ({ rx: -.2 + .06 * S(t * 24), rz: .24 * doux(u * 3), y: Math.abs(S(t * 12)) * .07, bg: .3, bd: .3 }) },
  salto: { n: 'Salto', e: '🤸', v: '✨', h: 'joie', d: 1900, k: [{ transform: 'none' }, { transform: 'scale(1.1,.82)', offset: .16 }, { transform: 'translateY(-62%) rotate(180deg)', offset: .45 }, { transform: 'translateY(0) rotate(360deg)', offset: .72 }, { transform: 'scale(1.12,.84) rotate(360deg)', offset: .8 }, { transform: 'rotate(360deg)' }], p: u => { const v = Math.min(1, Math.max(0, (u - .16) / .56)), a = u < .16 ? S(u / .16 * PI) : u > .72 && u < .9 ? S((u - .72) / .18 * PI) : 0; return { c: 1, y: S(v * PI) * 1.75, rx: -2 * PI * doux(v), sy: 1 - .2 * a, bg: v > 0 && v < 1 ? 1 : .1, bd: v > 0 && v < 1 ? 1 : .1 }; } },
  toupie: { n: 'Toupie', e: '🌀', v: '💫', h: 'joie', d: 2300, k: Array.from({ length: 13 }, (_, i) => ({ transform: `scaleX(${[1, 0, -1, 0][i % 4] || .05})` })), p: u => ({ ry: 8 * PI * doux(u), y: S(u * PI) * .35, bg: .55, bd: .55 }) },
  bisou: { n: 'Bisou', e: '😘', v: '❤️', h: 'joie', d: 2500, k: [{ transform: 'none' }, { transform: 'scale(1.16) rotate(-7deg)', offset: .25 }, { transform: 'none', offset: .5 }, { transform: 'scale(1.16) rotate(7deg)', offset: .75 }, { transform: 'none' }], p: u => ({ rx: .26 * Math.abs(S(u * 2 * PI)), z: .3 * Math.abs(S(u * 2 * PI)), rz: .14 * S(u * 2 * PI), bg: .2, bd: .42 }) },
  fier: { n: 'Trop fort', e: '😎', v: '⭐', h: 'calme', d: 2600, k: [{ transform: 'none' }, { transform: 'scale(1.18) rotate(-5deg)', offset: .15 }, { transform: 'scale(1.18) rotate(5deg)', offset: .5 }, { transform: 'scale(1.18) rotate(-5deg)', offset: .85 }, { transform: 'none' }], p: (u, t) => ({ rx: -.17, sy: 1.06, ry: .5 * S(t * 2.4), bg: .4, bd: .4 }) },
  choc: { n: 'Quoi ?!', e: '😱', v: '❗', h: 'parle', d: 2100, k: [{ transform: 'none' }, { transform: 'translateY(-16%) scale(.88,1.2)', offset: .12 }, ...Array.from({ length: 9 }, (_, i) => ({ transform: `scale(.94,1.1) translateX(${i % 2 ? 3 : -3}%)` })), { transform: 'none' }], p: (u, t) => ({ y: u < .22 ? S(u / .22 * PI) * .55 : 0, sy: 1.13, x: .025 * S(t * 42), rx: -.1, bg: .95, bd: .95 }) },
  pleure: { n: 'Snif', e: '😭', v: '💧', h: 'triste', d: 2900, k: tremble(11, 2, 'translateY(5%) scale(1,.94)'), p: (u, t) => ({ rx: .16, sy: .93, y: .02 * S(t * 19), bg: .36, bd: .36, ax: -.7 }) },
  colere: { n: 'Grrr', e: '😤', v: '💢', h: 'calme', d: 2100, k: [{ transform: 'none' }, ...Array.from({ length: 5 }, (_, i) => [{ transform: `translateY(-9%) rotate(${i % 2 ? 6 : -6}deg)` }, { transform: 'scale(1.06,.93)' }]).flat(), { transform: 'none' }], p: (u, t) => ({ y: Math.abs(S(t * 10)) * .17, rz: .13 * S(t * 10), rx: .14, bg: .3, bd: .3 }) },
  dodo: { n: 'Dodo', e: '😴', v: '💤', h: 'dodo', d: 3300, k: [{ transform: 'none' }, { transform: 'rotate(15deg)', offset: .2 }, { transform: 'rotate(11deg)', offset: .5 }, { transform: 'rotate(15deg)', offset: .8 }, { transform: 'none' }], p: (u, t) => ({ rz: .3 + .04 * S(t * 2), sy: 1 + .03 * S(t * 2.4), bg: 0, bd: 0 }) }
};
export const REPOS = 2200; // d'une emote à la suivante, pour une même équipe
export const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
/** La pose en volume : elle s'installe et s'efface en douceur, sauf pour les tours complets. t0 : heure du départ, en secondes. Rien quand le geste est fini. */
export function pose(k, t) { const m = EMOTES[k], u = t * 1000 / m.d; if (u >= 1) return null; const o = m.p(u, t), f = k === 'salto' ? 1 : doux(Math.min(u, 1 - u) * 7), r = { force: f, c: o.c || 0 }; for (const c of ['x', 'y', 'z', 'rx', 'rz', 'ax']) r[c] = (o[c] || 0) * f; r.ry = k === 'toupie' ? o.ry : (o.ry || 0) * f; r.sy = 1 + ((o.sy || 1) - 1) * f; r.bg = o.bg; r.bd = o.bd; return r; }
/** Fait bouger une image de mascotte. */
export const agiter = (el, k) => { if (el && EMOTES[k] && !calme()) el.animate(EMOTES[k].k, { duration: EMOTES[k].d, easing: 'ease-in-out' }); };
/** La bulle, au-dessus de la mascotte. x, y : le haut de la tête, en pixels ; t : la taille. Rend l'élément, qu'on peut déplacer (--x, --y). */
export function bulle(k, x, y, t) {
  const m = EMOTES[k], b = document.createElement('div'); b.className = 'bulle-em'; b.style.cssText = `--x:${x}px;--y:${y}px;--t:${t}px;--d:${m.d}ms`; b.innerHTML = `<b>${m.e}</b>${calme() ? '' : [-1, 1, -.4, .7].map((d, i) => `<i style="--dx:${d};--r:${(.25 + i * .19).toFixed(2)}">${m.v}</i>`).join('')}`; document.body.append(b); setTimeout(() => b.remove(), m.d + 300); return b;
}
/** Quand on ne voit pas les mascottes (une image à deviner, un gros plan), celle-ci passe la tête en bas, dans un coin. */
let cotes = [null, null];
export function auCoin(e, k) {
  const c = cotes[0] ? 1 : 0, d = document.createElement('div'), m = EMOTES[k]; cotes[c]?.remove(); cotes[c] = d; d.className = 'coin-em ' + (c ? 'droite' : ''); d.style.cssText = teinte(e.c) + `;--d:${m.d + 500}ms`; d.innerHTML = `<b>${m.e}</b><span>${mascotte(e, m.h)}</span>`; document.body.append(d); agiter(d.querySelector('span'), k); setTimeout(() => { d.remove(); if (cotes[c] === d) cotes[c] = null; }, m.d + 500);
}
/* ---------- sur le téléphone ---------- */
let tiroir = null, dernier = 0;
export const fermer = () => { tiroir?.remove(); tiroir = null; };
/** Le tiroir des emotes, sous l'en-tête. envoyer(k) : appelé quand une emote part. */
export function ouvrir(e, envoyer) {
  if (tiroir) return fermer(); tiroir = document.createElement('div'); tiroir.className = 'tiroir-em'; tiroir.style.cssText = teinte(e.c); tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-label', 'Faire bouger votre mascotte');
  tiroir.innerHTML = `<div>${Object.entries(EMOTES).map(([k, m]) => `<button type="button" data-em="${k}"><b>${m.e}</b><small>${m.n}</small></button>`).join('')}</div><button type="button" class="ferme" aria-label="Fermer">${ico('no')}</button>`; document.body.append(tiroir);
  tiroir.addEventListener('click', ev => { const b = ev.target.closest('button'), k = b?.dataset.em; if (!b && ev.target !== tiroir) return; if (!k) return fermer(); if (Date.now() - dernier < REPOS) return; dernier = Date.now(); fermer(); envoyer(k); });
}
