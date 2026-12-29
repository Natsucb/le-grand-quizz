// Studio 3D : lettres en relief, plaques arrondies, petites animations. Tout ce qui s'écrit ou se pose dans la salle passe par ici.
import * as T from '../vendor/three.mjs'; import LETTRES from '../data/lettres.js'; import { ico } from './icones.js';
// Un reflet calculé de travers sur un seul pixel (valeur infinie) devenait un carré blanc une fois flouté dans le sol ou les halos : on borne chaque point à la source.
T.ShaderChunk.opaque_fragment = T.ShaderChunk.opaque_fragment.replace('gl_FragColor = vec4( outgoingLight,', 'float sommeL = outgoingLight.r + outgoingLight.g + outgoingLight.b; gl_FragColor = vec4( sommeL >= 0. && sommeL < 1e4 ? min( outgoingLight, vec3( 12. ) ) : vec3( 0. ),');
export const serre = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), melange = (a, b, k) => a + (b - a) * k, doux = x => x * x * (3 - 2 * x);
/** Arrive en dépassant un peu, puis se pose. */
export const rebond = x => x >= 1 ? 1 : x <= 0 ? 0 : 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
export const approche = (a, b, dt, v) => a + (b - a) * (1 - Math.exp(-dt * v));
export const hasard = i => { const a = Math.sin((i + 1) * 12.9898) * 43758.5453; return a - Math.floor(a); };
export const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .35, envMapIntensity: .8, ...o });

/* ---------- Lettres ---------- */
const formes = {}, geos = new Map();
function forme(c) {
  if (formes[c]) return formes[c]; const p = new T.ShapePath(); let x = 0, y = 0;
  for (const [, k, n] of LETTRES[c][1].matchAll(/([MLQCZ])([^MLQCZ]*)/g)) { const v = n.trim().split(/\s+/).map(z => z / 1000); if (k === 'M') p.moveTo(v[0], v[1]); if (k === 'L') p.lineTo(v[0], v[1]); if (k === 'Q') p.quadraticCurveTo(...v); if (k === 'C') p.bezierCurveTo(...v); }
  return formes[c] = p.toShapes(false);
}
const net = s => String(s).replace(/['‘]/g, '’').replace(/[\u00a0\u202f]/g, ' ').replace(/-/g, LETTRES['-'] ? '-' : '–');
export const ecrivable = s => [...net(s)].every(c => c === ' ' || LETTRES[c]);
const avance = c => c === ' ' ? .27 : LETTRES[c][0] / 1000;
export const largeur = s => [...net(s)].reduce((n, c) => n + avance(c), 0);
function geoLettre(c, prof, fin) {
  const k = c + '|' + prof + (fin ? 'f' : ''); if (!geos.has(k)) { const b = fin ? .012 : .022, g = new T.ExtrudeGeometry(forme(c), { depth: prof, bevelEnabled: true, bevelThickness: b * 1.4, bevelSize: b, bevelOffset: -b * .6, bevelSegments: fin ? 2 : 3, curveSegments: fin ? 6 : 8 }); g.translate(-avance(c) / 2, -.35, 0); geos.set(k, g); } // centre de la lettre : son milieu, à mi-hauteur de capitale
  return geos.get(k);
}
/** Les lettres se fabriquent d'avance, une par image, pour qu'un titre ou une réponse arrive sans à-coup. Rend faux quand tout est prêt. */
const attente = []; for (const [prof, fin] of [[.34, 0], [.17, 0], [.1, 1], [.14, 1]]) for (const c of prof === .14 ? 'Épreuvs0123456789' : 'esaitnrulodcpméèàêçîôûvqfbghjxyzkwLEASITNRUODCPMVQFBGHJXYZKWÉ’!?0123456789.,') if (LETTRES[c]) attente.push([c, prof, fin]);
export const preparerLettre = () => { const a = attente.shift(); if (a) geoLettre(...a); return !!a; };
/** Un mot en relief, centré sur 0. Rend un groupe dont chaque enfant est une lettre (position de repos dans userData.x). o : { taille, prof, face, cote, fin } */
export function mot(texte, o) {
  const g = new T.Group(), l = largeur(texte), t = o.taille; let x = -l / 2, i = 0;
  for (const c of net(texte)) { const a = avance(c); if (c !== ' ') { const m = new T.Mesh(geoLettre(c, o.prof ?? .2, o.fin), [o.face, o.cote]); m.scale.setScalar(t); m.position.x = (x + a / 2) * t; m.userData = { x: m.position.x, i: i++, c, t }; m.castShadow = !!o.ombre; g.add(m); } x += a; }
  g.userData.l = l * t; return g;
}
/** Coupe un titre en lignes équilibrées qui tiennent dans une boîte ; rend { lignes, taille }. */
export function composer(texte, lmax, hmax, inter = 1.02) {
  const m = net(texte).split(' '); let best = null;
  for (let n = 1; n <= Math.min(3, m.length); n++) {
    const but = largeur(texte) / n, l = [[]]; for (const x of m) { const c = l[l.length - 1], w = largeur([...c, x].join(' ')); if (c.length && l.length < n && w > but * 1.12) l.push([x]); else c.push(x); }
    const li = l.map(x => x.join(' ')), t = Math.min(lmax / Math.max(...li.map(largeur)), hmax / (li.length * inter)); if (!best || t > best.taille * 1.08) best = { lignes: li, taille: t };
  }
  return best;
}
/** Un titre entier, lettre par lettre, sur une à trois lignes. */
export function titre(texte, lmax, hmax, o) {
  const { lignes, taille } = composer(texte, lmax, hmax, o.inter), g = new T.Group(), lettres = [], pas = taille * (o.inter || 1.02);
  lignes.forEach((l, k) => { const m = mot(l, { ...o, taille }); m.position.y = ((lignes.length - 1) / 2 - k) * pas; g.add(m); m.children.forEach(x => lettres.push(x)); }); lettres.forEach((x, i) => { x.userData.i = i; });
  g.userData = { lettres, taille, haut: lignes.length * pas }; return g;
}

/* ---------- Plaques ---------- */
const plaques = new Map();
export function plaque(l, h, r, p = .3) {
  const q = x => Math.round(x * 40) / 40; l = Math.max(.1, q(l)); h = Math.max(.1, q(h)); r = Math.min(q(r), l / 2 - .001, h / 2 - .001); const k = [l, h, r, p].join();
  if (!plaques.has(k)) {
    if (plaques.size > 160) for (const [a, g] of plaques) { if (!g.userData.pris) { g.dispose(); plaques.delete(a); } }
    const b = Math.min(.06, h * .12), x = l / 2 - b, y = h / 2 - b, c = Math.max(.01, r - b), s = new T.Shape(); s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.absarc(x - c, -y + c, c, -Math.PI / 2, 0); s.lineTo(x, y - c); s.absarc(x - c, y - c, c, 0, Math.PI / 2); s.lineTo(-x + c, y); s.absarc(-x + c, y - c, c, Math.PI / 2, Math.PI); s.lineTo(-x, -y + c); s.absarc(-x + c, -y + c, c, Math.PI, Math.PI * 1.5);
    const g = new T.ExtrudeGeometry(s, { depth: p, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -p - b); plaques.set(k, g); // la face avant est à z = 0
  }
  const g = plaques.get(k); g.userData.pris = true; return g;
}
export function toile(l, h, dessin) { const c = document.createElement('canvas'); c.width = l; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const x = c.getContext('2d'); dessin?.(x, l, h); return { t, x, l, h, refaire(d) { x.clearRect(0, 0, l, h); d(x, l, h); t.needsUpdate = true; } }; }
export function jeter(o) { o.parent?.remove(o); o.traverse(m => { const l = [].concat(m.material || []); l.forEach(x => { if (x.userData.jetable) { x.map?.dispose(); x.dispose(); } }); if (m.geometry?.userData.jetable) m.geometry.dispose(); }); }
/** Une icône du jeu, découpée dans la masse. Elle tient dans un carré de côté 1. */
const icones = new Map();
export function icone(nom, face, cote) {
  if (!icones.has(nom)) {
    const f = new T.SVGLoader().parse(ico(nom).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')).paths.flatMap(p => T.SVGLoader.createShapes(p)), g = new T.ExtrudeGeometry(f, { depth: 30, bevelEnabled: true, bevelSize: 2.5, bevelThickness: 5, bevelSegments: 3, curveSegments: 6 }); g.translate(-128, -128, -15); g.scale(1 / 224, -1 / 224, 1 / 224); retourner(g); icones.set(nom, g);
  }
  return new T.Mesh(icones.get(nom), [face, cote]);
}
/** Le dessin d'origine a la tête en bas : après l'avoir remis droit, les faces regardent vers l'intérieur. On les remet à l'endroit. */
export function retourner(g) { for (const n of ['position', 'uv']) { const t = g.attributes[n], a = t.array, k = t.itemSize; for (let i = 0; i < a.length; i += k * 3) for (let j = 0; j < k; j++) { const z = a[i + j]; a[i + j] = a[i + k * 2 + j]; a[i + k * 2 + j] = z; } } g.computeVertexNormals(); }
