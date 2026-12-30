// L'Île aux Couronnes : où sont les pions à chaque instant. Sert à la carte (ile-vues.js) et à l'île en 3D (studio-ile.js).
import { CASES } from './ile-carte.js'; import { PAS } from './ile.js';
const serre = x => Math.min(1, Math.max(0, x)), doux = x => x * x * (3 - 2 * x);
const CERCLE = (n, j) => n === 1 ? [0, 0] : n === 2 ? [j ? .78 : -.78, 0] : n < 5 ? [Math.cos(j / n * 6.2832 + .8) * .9, Math.sin(j / n * 6.2832 + .8) * .9] : j ? [Math.cos(j / (n - 1) * 6.2832) * 1.4, Math.sin(j / (n - 1) * 6.2832) * 1.4] : [0, 0];
/** Le départ d'un trajet : on laisse le temps de lire le message avant de partir. */
const debut = il => il.deb + (il.et === 'case' ? 1000 : 150);
/** Suit les pions d'une image à l'autre. Rend { id : { x, y, z, k : taille, va : direction, saut : 0 à 1, reste : cases encore à faire } }. */
export function suivrePions() {
  const P = {}; let der = 0;
  return (il, t) => {
    const dt = Math.min(.1, Math.max(0, (t - der) / 1000)), neuf = !der; der = t; const la = {}, o = {}; il.ordre.forEach(id => (la[il.pos[id]] ||= []).push(id));
    for (const id of il.ordre) {
      const c = CASES[il.pos[id]], l = la[il.pos[id]], n = l.length; if (il.q && l.includes(il.q)) { l.splice(l.indexOf(il.q), 1); l.unshift(il.q); } const j = l.indexOf(id), [ex, ez] = CERCLE(n, j), but = { x: c[0] + ex, y: c[1], z: c[2] + ez }, k = n > 4 ? .74 : n > 1 ? .86 : 1, p = P[id] ||= { ...but, k };
      let saut = 0, va = null, reste = 0;
      if (il.route && id === il.q && t < debut(il) + (il.route.length - 1) * PAS) {
        const u = Math.max(0, (t - debut(il)) / PAS), i = Math.min(il.route.length - 2, Math.floor(u)), f = doux(serre((u - i) / .86)), a = CASES[il.route[i]], b = CASES[il.route[i + 1]]; saut = Math.sin(f * Math.PI); p.x = a[0] + (b[0] - a[0]) * f; p.z = a[2] + (b[2] - a[2]) * f; p.y = a[1] + (b[1] - a[1]) * f + saut * 1.15; va = [b[0] - a[0], b[2] - a[2]]; reste = (il.et === 'bouge' ? il.reste || 0 : 0) + il.route.length - 1 - (u > 0 ? Math.min(il.route.length - 1, Math.floor(u + .3)) : 0); p.arc = null; p.pas = i;
      } else if (p.arc || !neuf && Math.hypot(but.x - p.x, but.z - p.z) > 3.6) { // un échange de places, une fusée : le pion traverse l'île
        const a = p.arc ||= { x: p.x, y: p.y, z: p.z, t }, f = doux(serre((t - a.t) / 1700)), d = Math.hypot(but.x - a.x, but.z - a.z); saut = Math.sin(f * Math.PI); p.x = a.x + (but.x - a.x) * f; p.z = a.z + (but.z - a.z) * f; p.y = a.y + (but.y - a.y) * f + saut * Math.min(14, 4 + d * .25); if (f >= 1) p.arc = null;
      } else { const f = 1 - Math.exp(-dt * 9); p.x += (but.x - p.x) * f; p.y += (but.y - p.y) * f; p.z += (but.z - p.z) * f; }
      p.k += (k - p.k) * (1 - Math.exp(-dt * 7)); o[id] = { x: p.x, y: p.y, z: p.z, k: p.k, va, saut, reste, vole: !!p.arc, pas: p.pas };
    }
    return o;
  };
}

