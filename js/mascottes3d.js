// Les mascottes des équipes en volume. Les sculptures viennent de modeles/*.bin (faites par tools/mascottes.py) ; ici on les peint, on leur donne un regard, des humeurs et des accessoires.
import * as T from '../vendor/three.mjs'; import { MASCOTTES, ACCESSOIRES, TIRAGE, tonsDe } from './mascottes.js';
const mats = {}, NOIR = '#1B1036';
export const vinyle = (c, r = .38, m = 0) => mats[c + r + m] ||= new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: .75 });
const serre = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), V3 = a => new T.Vector3(...a);

// ---------- charger une sculpture
const fichiers = {}, lus = {};
const lire = b => {
  const n = new Uint32Array(b, 0, 1)[0], t = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
  for (const p of t.pieces) { const [v, nn, a, ...g] = p.d, i = g.pop(); p.pos = new Int16Array(b, o + v, p.nv * 3); p.nor = new Int8Array(b, o + nn, p.nv * 3); p.ao = new Uint8Array(b, o + a, p.nv); p.co = g.map(x => new Uint8Array(b, o + x, p.nv)); p.idx = new Uint16Array(b, o + i, p.nt * 3); p.ech = 1e-4 * (t.ech || 1); }
  return t;
};
/* Bras nus sous un menton rond : un peu plus bas et plus écartés, sinon ils ont l'air de sortir du visage. */
const EPAULES = { sirene: { b: [.31, .65, .02], br: .5 }, clochette: { b: [.31, .65, .02], br: .5 } };
export const charger = k => fichiers[k] ||= fetch(new URL(`../modeles/${k}.bin?${TIRAGE}`, import.meta.url)).then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).then(b => lus[k] = Object.assign(lire(b), EPAULES[k])).catch(e => { delete fichiers[k]; console.warn(k, e.message); throw e; });

export const lire3d = k => lus[k];

// ---------- peindre et assembler
const lin = {}, coul = c => lin[c] ||= new T.Color(c);
/** Réunit des pièces en un seul volume, couleurs comprises. f(p, n) peut déplacer chaque point. */
export function assembler(pieces, pal, f) {
  let nv = 0, ni = 0; pieces.forEach(p => { nv += p.nv; ni += p.nt * 3; }); const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), A4 = pieces[0].m === 'f', C = new Float32Array(nv * (A4 ? 4 : 3)), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0; const q = new T.Vector3(), m = new T.Vector3();
  for (const p of pieces) {
    const c0 = coul(pal[p.c] || p.c), cc = p.co.map((_, i) => coul(pal[p.v[i]] || p.v[i]));
    for (let i = 0; i < p.nv; i++) {
      q.set(p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]).multiplyScalar(p.ech); m.set(p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]).normalize(); if (f) f(q, m, p); q.toArray(P, (v + i) * 3); m.toArray(N, (v + i) * 3);
      let r = c0.r, g = c0.g, b = c0.b; p.co.forEach((w, j) => { const u = w[i] / 255; r += (cc[j].r - r) * u; g += (cc[j].g - g) * u; b += (cc[j].b - b) * u; });
      if (A4) { C[(v + i) * 4] = c0.r; C[(v + i) * 4 + 1] = c0.g; C[(v + i) * 4 + 2] = c0.b; C[(v + i) * 4 + 3] = p.co[0][i] / 255; continue; } const o = 1 - (1 - p.ao[i] / 255) * .8, e = 1 + (1 - o) * .45; C[(v + i) * 3] = r ** e * o; C[(v + i) * 3 + 1] = g ** e * o; C[(v + i) * 3 + 2] = b ** e * o;
    }
    for (let i = 0; i < p.idx.length; i++) I[k++] = p.idx[i] + v; v += p.nv;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, A4 ? 4 : 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
/* un liseré de lumière sur les bords, comme sur une vraie figurine */
const bord = f => s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.) * ${f};\n#include <opaque_fragment>`); };
const B1 = bord('.42'), B2 = bord('.9'); let PEAUX;
const peaux = () => PEAUX ||= { v: Object.assign(new T.MeshStandardMaterial({ vertexColors: true, roughness: .36, envMapIntensity: .85 }), { onBeforeCompile: B1 }), d: Object.assign(new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, envMapIntensity: .7 }), { onBeforeCompile: B2 }), b: new T.MeshStandardMaterial({ vertexColors: true, roughness: .12, envMapIntensity: 1 }), m: new T.MeshStandardMaterial({ vertexColors: true, roughness: .27, metalness: .55, envMapIntensity: 1.15 }), l: new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#ffffff', emissiveIntensity: 0 }), f: new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), t: new T.MeshStandardMaterial({ vertexColors: true, roughness: .1, transparent: true, opacity: .62, side: T.DoubleSide, envMapIntensity: 1.4 }) };
const formes = new Map();
function monter(cle, pieces, pal, dans, f) {
  const tas = {}; for (const p of pieces) (tas[p.m] ||= []).push(p); return Object.entries(tas).map(([m, l]) => { const id = cle + '|' + m; let g = f && f.neuf ? null : formes.get(id); if (!g) { g = assembler(l, pal, f); if (f?.neuf) g.userData.jetable = true; else formes.set(id, g); } const o = new T.Mesh(g, peaux()[m]); o.castShadow = m !== 'f' && m !== 't'; o.receiveShadow = true; dans.add(o); return o; });
}

// ---------- les yeux
const iris = {}; let OEIL, PAUP, ECLAT, CIL;
function regard(c, bille, neon) {
  return iris[c + bille + neon] ||= (() => {
    const s = 512, k = document.createElement('canvas'); k.width = k.height = s; const x = k.getContext('2d'); x.scale(2, 2); const rond = (X, Y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }, C = new T.Color(c), t = l => '#' + C.clone().lerp(new T.Color(l > 0 ? '#ffffff' : '#0B0420'), Math.abs(l)).getHexString(), a = (l, o) => t(l) + Math.round(o * 255).toString(16).padStart(2, '0'); let g = 7; const al = () => (g = g * 16807 % 2147483647) / 2147483647;
    if (neon) { x.fillStyle = '#0D0A2C'; x.fillRect(0, 0, s, s); const g = x.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, '#fff'); g.addColorStop(.35, t(.45)); g.addColorStop(.86, c); g.addColorStop(1, t(-.3)); rond(128, 128, 126, g); }
    else if (bille) { const g = x.createRadialGradient(128, 190, 8, 128, 140, 140); g.addColorStop(0, t(.3)); g.addColorStop(.5, c); g.addColorStop(1, '#120826'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
    else { // le blanc, ombré en haut par la paupière ; l'iris, son bord sombre, ses fibres, et la lumière qui s'y rassemble en bas
      const b = x.createRadialGradient(128, 150, 60, 128, 140, 150); b.addColorStop(0, '#fff'); b.addColorStop(.7, '#FBFAFF'); b.addColorStop(1, '#C9C6E6'); x.fillStyle = b; x.fillRect(0, 0, 256, 256); const h = x.createLinearGradient(0, 0, 0, 120); h.addColorStop(0, 'rgb(70 60 130/.55)'); h.addColorStop(1, 'rgb(70 60 130/0)'); x.fillStyle = h; x.fillRect(0, 0, 256, 120);
      const o = x.createRadialGradient(128, 130, 88, 128, 130, 112); o.addColorStop(0, t(-.72)); o.addColorStop(.72, t(-.62)); o.addColorStop(1, a(-.5, 0)); rond(128, 130, 112, o); const g = x.createLinearGradient(0, 40, 0, 222); g.addColorStop(0, t(-.6)); g.addColorStop(.45, t(-.08)); g.addColorStop(.72, t(.2)); g.addColorStop(1, t(.5)); rond(128, 130, 95, g);
      x.save(); x.beginPath(); x.arc(128, 130, 95, 0, 7); x.clip(); x.lineCap = 'round'; for (let i = 0; i < 110; i++) { const A = al() * 6.283, r0 = 50 + al() * 14, r1 = 72 + al() * 24, bas = Math.sin(A) * .5 + .5; x.strokeStyle = al() < .5 ? a(.6, .1 + .3 * bas) : a(-.5, .12 + .16 * (1 - bas)); x.lineWidth = .8 + al() * 2; x.beginPath(); x.moveTo(128 + Math.cos(A) * r0, 130 + Math.sin(A) * r0); x.quadraticCurveTo(128 + Math.cos(A + .04) * (r0 + r1) / 2, 130 + Math.sin(A + .04) * (r0 + r1) / 2, 128 + Math.cos(A) * r1, 130 + Math.sin(A) * r1); x.stroke(); }
      const n = x.createRadialGradient(128, 128, 48, 128, 128, 74); n.addColorStop(0, 'rgb(18 8 38/.8)'); n.addColorStop(1, 'rgb(18 8 38/0)'); rond(128, 128, 76, n); const l = x.createRadialGradient(128, 206, 2, 128, 192, 62); l.addColorStop(0, 'rgb(255 255 255/.62)'); l.addColorStop(.5, a(.55, .4)); l.addColorStop(1, a(.4, 0)); rond(128, 180, 66, l); const m = x.createLinearGradient(0, 34, 0, 110); m.addColorStop(0, 'rgb(10 4 30/.6)'); m.addColorStop(1, 'rgb(10 4 30/0)'); x.fillStyle = m; x.fillRect(0, 0, 256, 110); x.restore();
      const p = x.createRadialGradient(128, 128, 40, 128, 128, 57); p.addColorStop(0, '#0C0520'); p.addColorStop(.88, '#140A2E'); p.addColorStop(1, 'rgb(20 10 46/0)'); rond(128, 128, 57, p); }
    const m = new T.CanvasTexture(k); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return neon ? new T.MeshBasicMaterial({ map: m }) : new T.MeshStandardMaterial({ map: m, roughness: .06, envMapIntensity: 1.2 });
  })();
}
const ECL = () => mats.eclat ||= new T.MeshBasicMaterial({ color: '#fff' });
const sombre = c => { const { r, g, b } = new T.Color(c); return r * .3 + g * .59 + b * .11 < .045; };
function geoOeil() {
  if (OEIL) return; OEIL = new T.SphereGeometry(1, 28, 20); const p = OEIL.attributes.position, u = OEIL.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .5 + .5, p.getY(i) * .5 + .5);
  PAUP = new T.SphereGeometry(1, 28, 12, 0, 6.2832, 0, Math.PI / 2); const e = (x, y, r) => { const g = new T.SphereGeometry(1, 14, 10); g.scale(r, r, .05); const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(x, y, z)); g.applyQuaternion(q); g.translate(x * 1.01, y * 1.01, z * 1.01); return g; }; ECLAT = T.mergeGeometries([e(-.23, .3, .21), e(.26, -.24, .1), e(-.04, .47, .055)]);
  CIL = new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const a = (i / 6 - 1) * 1.15; return new T.Vector3(Math.sin(a) * 1.04, .03 - .2 * Math.cos(a), Math.cos(a) * 1.04); })), 20, .078, 6);
}

// ---------- le squelette
/* Un seul squelette par personnage : pied, torse, tête, bras (épaule et coude), oreilles, queue, cape, ailes, antennes… Chaque point de la sculpture suit un ou deux os, selon sa hauteur et le nom de sa pièce. Tout ce qui a la même matière est dessiné d'un coup. */
const TETE = /^(cheveux|barbe|moustache|bouc|rabats|visieres|casquette|visage|nez|pipe|crocs)$/, BUSTE = /^(cape|doublure|col|pelerine|manteau|torse|robe|costume|habit|chemise|gilet|revers|veste|epaules|fourreau|garde|poignee|disques|corsage|buste|tenue|marteau|manche|anneau|bretelles|combi|perles|collier|pompons)$/, pente = (x, a, b) => { const u = serre((x - a) / (b - a || 1)); return u * u * (3 - 2 * u); };
/* Ceux dont la tête et le ventre ne font qu'un : la tête seule tourne peu, tout le corps accompagne, sinon les couches se traversent. */
const RAIDE = { avocat: .1, panda: .35, requin: .3, ananas: .3, fromage: .15, grenouille: .5 };
const plans = new Map(), O3 = new T.Vector3();
/** Prépare les os et les volumes d'une sculpture, une fois pour toutes. sans : les éléments remplacés par un accessoire (l, c, d). */
function plan(k, S, ton, pal, sans) {
  const cle = k + ton + '|' + sans; if (plans.has(cle)) return plans.get(cle);
  const cou = S.cou, yc = cou.reduce((a, q) => a + q[1], 0) / cou.length, zc = cou.reduce((a, q) => a + q[2], 0) / cou.length, large = cou.reduce((a, q) => Math.max(a, Math.abs(q[0])), 0), bas = p => { let m = 1e9; for (let i = 1; i < p.pos.length; i += 3) m = Math.min(m, p.pos[i]); return m * p.ech + (p.p ? p.p[1] : 0); };
  const bouche = Math.min(...S.pieces.filter(p => /^(sourire|parle|rire|moue|dodo|bec)$/.test(p.n)).map(bas), yc + .4), haut = Math.min(yc + .12, bouche - .005), creux = Math.min(yc - .09, haut - .16);
  const os = [], ajoute = (n, x, y, z, pere = -1) => os.push({ n, x, y, z, pere }) - 1; ajoute('pied', 0, 0, 0); const TO = ajoute('torse', 0, .2, 0, 0), TE = ajoute('tete', 0, (haut + creux) / 2, zc * .6, TO), coudes = [], ep = [];
  const m = S.mn, lm = Math.hypot(...m); for (const s of [-1, 1]) { const a = ajoute('bras', s * S.b[0], S.b[1], S.b[2], TO); ep.push(a); coudes.push(ajoute('coude', s * (S.b[0] + m[0] * .5), S.b[1] + m[1] * .5, S.b[2] + m[2] * .5, a)); }
  const L = []; // les pièces à fondre : { p, x : où la poser, s : -1 pour la retourner, w : les os qu'elle suit, h : sur la tête d'origine }
  // les oreilles : la boîte de la pièce « oreille » dit où elles commencent
  const po = S.pieces.find(p => /^oreilles?$/.test(p.n) && k !== 'robot'), or = []; if (po) { const b = [9, -9, 9, -9, 9, -9]; for (let i = 0; i < po.nv; i++) { const x = Math.abs(po.pos[i * 3]) * po.ech, y = po.pos[i * 3 + 1] * po.ech, z = po.pos[i * 3 + 2] * po.ech; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); } for (const s of [-1, 1]) or.push(ajoute('oreille', s * (b[0] + b[1]) / 2, b[2], (b[4] + b[5]) / 2, TE)); or.b = b; }
  const cap = S.pieces.some(p => /^(cape|doublure)$/.test(p.n)) ? ajoute('cape', 0, yc - .03, -.12, TO) : -1;
  // un personnage fait de pièces séparées (visage, costume…) : chaque pièce est à la tête ou au corps ; une peluche d'un seul tenant : on fond au niveau du cou
  const pieces = S.pieces.some(p => /^(visage|cagoule)$/.test(p.n)), milieu = new Map(), dessus = p => { if (!milieu.has(p)) { let a = 1e9, b = -1e9; for (let i = 1; i < p.pos.length; i += 3) { a = Math.min(a, p.pos[i]); b = Math.max(b, p.pos[i]); } milieu.set(p, (a + b) / 2 * p.ech > yc + .03 ? 1 : 0); } return milieu.get(p); };
  const corps = (q, p, w) => { // w : [os, poids] × 3
    const t1 = pente(q.y, .1, .44), t2 = TETE.test(p.n) || p.s === 'h' || p.s === 'l' ? 1 : BUSTE.test(p.n) || p.s === 'd' ? 0 : pieces ? dessus(p) : pente(q.y, creux, haut); w[0] = 0; w[1] = (1 - t1) * (1 - t2); w[2] = TO; w[3] = t1 * (1 - t2); w[4] = TE; w[5] = t2;
    if (or.b && t2 > .5) { const b = or.b, x = Math.abs(q.x); if (x > b[0] - .07 && x < b[1] + .07 && q.y > b[2]) { const u = pente(q.y, b[2] - .01, b[3]) * serre((x - b[0] + .07) / .07) * .95; w[0] = or[q.x > 0 ? 1 : 0]; w[1] = u; w[5] = 1 - u; w[3] = 0; } }
    if (cap >= 0 && /^(cape|doublure)$/.test(p.n)) { const u = pente(yc - q.y, .02, .55); w[0] = cap; w[1] = u; w[2] = TO; w[3] = 1 - u; w[5] = 0; }
  }, seul = b => (q, p, w) => { w[0] = b; w[1] = 1; w[3] = w[5] = 0; }, queues = {}, mob = [];
  for (const p of S.pieces) {
    if (MOUVANTS.has(p.n) || sans.includes(p.s || '-')) continue; const h = p.s === 'h' ? 1 : 0;
    if (p.o === 'corps') { L.push({ p, x: p.p, w: corps, h }); continue; }
    if (p.o === 'bras') { for (const i of [0, 1]) L.push({ p, h, x: [(i ? 1 : -1) * S.b[0], S.b[1], S.b[2]], s: i ? 1 : -1, w: (q, p, w, r) => { const u = pente((Math.abs(r.x) * m[0] * (r.x * (i ? 1 : -1) < 0 ? -1 : 1) + r.y * m[1] + r.z * m[2]) / lm / lm, .28, .72); w[0] = coudes[i]; w[1] = u; w[2] = ep[i]; w[3] = 1 - u; w[5] = 0; } }); continue; }
    const v = p.p || [0, 0, 0], id = p.o + v.join();
    if (!queues[id]) {
      const pere = v[1] > yc ? TE : TO; if (p.o === 'queue') { let far = 0; const d = new T.Vector3(); for (const z of S.pieces) if (z.o === 'queue') for (let i = 0; i < z.nv; i += 3) { const r = O3.set(z.pos[i * 3], z.pos[i * 3 + 1], z.pos[i * 3 + 2]).multiplyScalar(z.ech).length(); if (r > far) { far = r; d.copy(O3); } } const a = ajoute('queue', ...v, pere), b = ajoute('queue2', v[0] + d.x * .34, v[1] + d.y * .34, v[2] + d.z * .34, a), c = ajoute('queue3', v[0] + d.x * .67, v[1] + d.y * .67, v[2] + d.z * .67, b); d.divideScalar(far * far); queues[id] = (q, p, w, r) => { const u = serre(r.dot(d)) * 3, e = serre(u - .5, 0, 2), i = Math.min(1, Math.floor(e)), f = e - i; w[0] = [a, b, c][i]; w[1] = 1 - f; w[2] = [a, b, c][i + 1]; w[3] = f; w[5] = 0; }; mob.push(['queue', a, b, c]); }
      else { const a = ajoute(p.o, ...v, pere); queues[id] = seul(a); mob.push([p.o, a]); }
    }
    L.push({ p, h, x: v, w: queues[id] });
  }
  const tas = {}; for (const l of L) (tas[(l.h ? 'h' : '') + '|' + l.p.m] ||= []).push(l);
  const vol = Object.entries(tas).map(([c, l]) => { let n = 0; l.forEach(e => { n += e.p.nv; }); const SI = new Uint8Array(n * 4), SW = new Float32Array(n * 4), w = new Array(6), r = new T.Vector3(); let v = 0, e = 0, reste = 0; const g = assembler(l.map(e => e.p), pal, (q, m, p) => { while (!reste) { reste = l[e].p.nv; e++; } reste--; const o = l[e - 1]; if (o.s < 0) { q.x *= -1; m.x *= -1; } r.copy(q); if (o.x) { q.x += o.x[0]; q.y += o.x[1]; q.z += o.x[2]; } w.fill(0); o.w(q, p, w, r); for (let i = 0; i < 3; i++) { SI[v * 4 + i] = w[i * 2]; SW[v * 4 + i] = w[i * 2 + 1]; } v++; });
    let k0 = 0; const I = g.index.array; for (const o of l) { if (o.s < 0) for (let i = 0; i < o.p.nt * 3; i += 3) { const a = I[k0 + i]; I[k0 + i] = I[k0 + i + 1]; I[k0 + i + 1] = a; } k0 += o.p.nt * 3; }
    g.setAttribute('skinIndex', new T.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(SW, 4)); return { h: c[0] === 'h', m: c.split('|')[1], g }; });
  const x = { os, vol, TO, TE, ep, coudes, or: [...or], cap, mob, yc, souple: RAIDE[k] || serre(.3 / large, .3, 1) }; plans.set(cle, x); return x;
}
/** Un ressort : ce qui suit arrive un peu après, dépasse un peu, puis se pose. */
const ressort = (k, c) => ({ x: 0, v: 0, k, c }), tirer = (r, but, dt) => { r.v += ((but - r.x) * r.k - r.v * r.c) * dt; r.x += r.v * dt; return r.x; };

// ---------- une mascotte
const BRAS = { calme: [0, 0], dodo: [-.08, -.08], triste: [-.1, -.1], joie: [1, 1], parle: [.1, .5] }, VUS = { calme: ['sourire'], parle: ['parle'], joie: ['rieur', 'rire'], triste: ['triste', 'moue'], dodo: ['dodo'] }, MOUVANTS = new Set(['sourire', 'moue', 'rire', 'parle', 'dodo', 'rieur', 'triste']), OUV = { calme: 0, parle: .5, joie: 1, triste: 0, dodo: .12 };
const S1 = Math.sin, PI = Math.PI, dou = x => { x = serre(x); return x * x * (3 - 2 * x); }, cloche = u => S1(serre(u) * PI);
/* Ce qu'elles font quand il ne se passe rien : [durée, geste(u, p, c)], u va de 0 à 1, c est le côté. */
const RIENS = [
  [2.6, (u, p, c) => { const k = dou(Math.min(u, 1 - u) * 5); p.ty += .55 * k * c; p.tz += .08 * k * c; p.rx += .26 * k * c; }], // regarde sur le côté
  [2.2, (u, p, c) => { const k = dou(Math.min(u, 1 - u) * 5); p.tz += .3 * k * c; p.ty += .12 * k * c; }], // penche la tête
  [1.5, (u, p) => { const k = cloche(u * 2) + cloche(u * 2 - 1); p.tx += .2 * k; }], // fait oui
  [1.7, (u, p, c) => { const k = dou(Math.min(u, 1 - u) * 6), i = c > 0 ? 1 : 0; p.b[i] += .8 * k; p.e[i] += .7 * k; p.ez[i] += .5 * k * S1(u * 26); p.tz += .12 * k * c; }], // un petit signe de la main
  [2.4, (u, p) => { const k = dou(Math.min(u, 1 - u) * 4); p.b[0] += .95 * k; p.b[1] += .95 * k; p.s += .07 * k; p.tx -= .22 * k; p.dort = k > .6; }], // s'étire
  [1.3, (u, p, c) => { p.y += .1 * (cloche(u * 2) + cloche(u * 2 - 1)); p.cz += .06 * S1(u * 2 * PI) * c; }], // sautille
  [2.3, (u, p, c) => { const k = dou(Math.min(u, 1 - u) * 5); p.cy += .3 * k * c; p.ty += .35 * k * c; p.tx -= .1 * k; p.rx += .2 * k * c; }], // se tourne vers le voisin
  [2.1, (u, p) => { const k = dou(Math.min(u, 1 - u) * 5); p.b[0] += .3 * k; p.b[1] += .3 * k; p.e[0] += 1.2 * k + .15 * k * S1(u * 40); p.e[1] += 1.2 * k - .15 * k * S1(u * 40); p.tx += .06 * k; }] // tape dans ses mains
];
const poseeEn = (o, p) => { o.position.set(p[0], p[1], p[2]); return o; };
/** Construit une mascotte. deco : { t : couleur, h : chapeau, l : lunettes, c : cou, m : main, d : dos }. Rend { g, humeur(h), animer(t, dt), couronner(oui), pret(f) } ; f est appelée quand la sculpture est là. */
export function creerMascotte(k, deco = {}) {
  if (!MASCOTTES[k]) k = Object.keys(MASCOTTES)[0]; deco = deco || {}; const g = new T.Group(), geste = new T.Group(), assise = new T.Group(), corps = new T.Group(); g.add(geste); geste.add(assise); assise.add(corps); let S = null, X = null, vif = true; const suite = [];
  const acc = Object.entries(ACCESSOIRES).map(([c, { l }]) => l[deco[c]] && [c, deco[c]]).filter(Boolean), noms = [k, 'roi', ...acc.map(a => a[1])], al = Math.random;
  let hum = '', depuis = 9, saut = 0, reg = 0, dan = 0, ner = 0, roi = false, cligne = 0, prochain = 1 + al() * 3, rien = null, attente = 2 + al() * 5, viser = [0, 0], suivant = 1, dernier = -1; const dec = al() * 9, yeux = [], parts = {}, dorigine = [], pend = []; let os = [], TE, TO, larme, chap, cour, voix, ly = 0, avant = 0;
  const R = { tx: ressort(120, 14), ty: ressort(95, 14), tz: ressort(95, 11), cx: ressort(90, 13), cy: ressort(70, 13), cz: ressort(80, 10), b0: ressort(130, 14), b1: ressort(130, 14), e0: ressort(110, 11), e1: ressort(110, 11), z0: ressort(120, 12), z1: ressort(120, 12), y: ressort(700, 46), s: ressort(420, 24), o: ressort(150, 7), oz: ressort(150, 7), q: ressort(60, 6), q2: ressort(46, 5), q3: ressort(36, 4.4), c: ressort(46, 6) };
  function construire() {
    S = lus[k]; geoOeil(); const pal = tonsDe(k)[deco.t] || tonsDe(k)[0], ton = deco.t || 0, id = k + ton, sans = 'lcd'.split('').filter(c => acc.some(([a, n]) => a === c && lus[n])).join('') + (acc.some(([a, n]) => a === 'h' && lus[n]) ? 'h' : '');
    X = plan(k, S, ton, pal, sans); os = X.os.map(o => { const b = new T.Bone(); b.name = o.n; const P = X.os[o.pere]; b.position.set(o.x - (P?.x || 0), o.y - (P?.y || 0), o.z - (P?.z || 0)); return b; }); X.os.forEach((o, i) => (o.pere < 0 ? corps : os[o.pere]).add(os[i])); TE = os[X.TE]; TO = os[X.TO];
    const sq = new T.Skeleton(os, X.os.map(o => new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z))), un = new T.Matrix4(), rond = new T.Sphere(new T.Vector3(0, .85, 0), 1.9);
    for (const v of X.vol) { const o = new T.SkinnedMesh(v.g, peaux()[v.m]); o.bind(sq, un); o.boundingSphere = rond; o.castShadow = v.m !== 'f' && v.m !== 't'; o.receiveShadow = true; corps.add(o); if (v.h) dorigine.push(o); }
    // ce qui est posé dessus suit l'os d'en dessous : « dans » décale l'objet pour qu'il garde sa place
    const dans = i => { const q = new T.Group(), o = X.os[i]; q.position.set(-o.x, -o.y, -o.z); os[i].add(q); return q; }, tete = dans(X.TE), torse = dans(X.TO), hu = {};
    for (const p of S.pieces) if (MOUVANTS.has(p.n)) (hu[p.n] ||= []).push(p);
    for (const n in hu) { const h = new T.Group(), piv = hu[n].find(p => p.p)?.p; tete.add(h); if (piv) { h.position.set(...piv); const w = new T.Group(); w.position.set(-piv[0], -piv[1], -piv[2]); h.add(w); monter(id + n, hu[n], pal, w).forEach(o => { o.castShadow = false; }); if (n === 'parle') voix = h; } else monter(id + n, hu[n], pal, h).forEach(o => { o.castShadow = false; }); parts[n] = h; }
    const [rx, ry, rz] = S.of; for (const [x, y, z, nx, ny, nz, r] of S.y) for (const s of x ? [1, -1] : [1]) {
      const o = new T.Group(), n = new T.Vector3(s * nx, ny, nz); o.position.set(s * x, y, z).addScaledVector(n, r * rz * .12); o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); o.scale.set(rx * r, ry * r, rz * r);
      const b = new T.Mesh(OEIL, regard(S.iris, S.bille || 0, S.neon || 0)), e = new T.Mesh(ECLAT, ECL()), p = new T.Mesh(PAUP, vinyle(pal[S.pau[0]] || S.pau[0], .5)), c = new T.Mesh(CIL, vinyle(S.neon ? '#8DF2FF' : sombre(pal[S.pau[0]] || S.pau[0]) ? '#D9D3F5' : NOIR, .3)); p.scale.setScalar(1.07); p.castShadow = p.receiveShadow = true; b.receiveShadow = true; e.visible = !S.neon; p.visible = !S.neon; p.add(c); c.visible = false; const f = new T.Mesh(OEIL, p.material); f.scale.setScalar(1.045); f.receiveShadow = true; f.visible = false; o.add(b, e, p, f); tete.add(o); yeux.push({ o, b, p, c, e, f, s: x ? s : 0, y: ry * r, z: rz * r });
    }
    larme = new T.Mesh(OEIL, vinyle('#7FD6FF', .08)); poseeEn(larme, S.lr); larme.position.z += .02; ly = S.lr[1]; tete.add(larme);
    cour = coiffer(S, 'roi'); cour.visible = false; tete.add(cour);
    for (const [c, n] of acc) if (lus[n]) { if (c === 'h') tete.add(chap = coiffer(S, n)); else if (c === 'l') tete.add(lunettes(S, n)); else if (c === 'c') torse.add(autour(S, n, k)); else if (c === 'd') { const o = auDos(S, n), y0 = X.yc - .06, q = new T.Group(); q.position.y = y0; o.position.y -= y0; q.add(o); torse.add(q); pend.push(['dos', q]); } else if (c === 'm') { const o = enMain(S, n), i = X.coudes[1], C = X.os[i]; o.position.set(S.b[0] + S.mn[0] - C.x, S.b[1] + S.mn[1] - C.y, S.b[2] + S.mn[2] - C.z); os[i].add(o); if (lus[n].droit) pend.push(['fil', o]); } }
    R.b0.x = R.b1.x = 0; const h = hum; hum = ''; M3.humeur(h || 'calme'); M3.couronner(roi); suite.splice(0).forEach(f => f());
  }
  const P = {}, Q1 = new T.Quaternion(), Q2 = new T.Quaternion();
  const M3 = { g, corps, get la() { return !!S; }, pret(f) { S ? f() : suite.push(f); },
    humeur(h) {
      if (h === hum) return; hum = h; depuis = 0; rien = null; attente = 1.5 + al() * 4; if (!S) return; for (const n in parts) parts[n].visible = VUS[h].includes(n); larme.visible = h === 'triste';
      const arcs = h === 'joie' && parts.rieur; yeux.forEach(y => { y.o.visible = !arcs; });
    },
    jeter() { vif = false; g.traverse(o => { if (o.geometry?.userData.jetable) o.geometry.dispose(); if (o.isSkinnedMesh) o.skeleton.dispose(); }); }, couronner(oui) { roi = oui; if (!S) return; cour.visible = oui; if (chap) chap.visible = !oui; dorigine.forEach(o => { o.visible = !oui && !chap; }); }, yeux: () => yeux.map(() => 1 - cligne), sauter() { saut = 1; },
    /** o : { regard : tourner la tête vers quelqu'un, danse : ce qu'on entend (0 à 1), stress : le temps presse, geste : la pose d'une emote (js/emotes.js), photo : tenir la pose, sans hasard } */
    animer(t, dt, o = {}) {
      if (!S) return; dt = Math.min(dt, .034); depuis += dt; reg += ((o.regard || 0) - reg) * Math.min(1, dt * 5); dan += ((hum === 'calme' || hum === 'joie' ? o.danse || 0 : 0) - dan) * Math.min(1, dt * 3); ner += ((hum === 'calme' ? o.stress || 0 : 0) - ner) * Math.min(1, dt * 3); saut = Math.max(0, saut - dt * 1.35);
      const u = o.photo ? 1.3 : t + dec, q = o.geste; if (o.photo) { depuis = .37; prochain = 9; suivant = 9; viser = [0, 0]; attente = 9; } const base = BRAS[hum]; P.tx = P.ty = P.tz = P.cx = P.cy = P.cz = P.y = P.s = P.rx = P.tour = 0; P.b = [base[0], base[1]]; P.e = [.22, .22]; P.ez = [0, 0]; P.dort = false; const p = P;
      // la respiration et le poids qui passe d'un pied sur l'autre
      const so = S1(u * (hum === 'dodo' ? 1.5 : 2.1)); p.s += so * (hum === 'dodo' ? .022 : .011); p.cz += S1(u * .83) * .035; p.tz -= S1(u * .83 - .5) * .045; p.b[0] += .03 * S1(u * 1.7); p.b[1] += .03 * S1(u * 1.7 + 1); if (!o.photo) p.ty += .07 * S1(u * .47) + .05 * S1(u * 1.13); if (S.vol) { p.y += .07 + .05 * S1(u * 1.9); p.cx += .04 * S1(u * 1.9 - 1); }
      if (hum === 'calme') {
        if (!q && !(ner > .3) && !(Math.abs(reg) > .1) && dan < .3) { if (rien) { rien.t += dt / rien.g[0]; if (rien.t >= 1) { rien = null; attente = 2.5 + al() * 5; } else rien.g[1](rien.t, p, rien.c); } else if ((attente -= dt) < 0) { let i; do i = Math.floor(al() * RIENS.length); while (i === dernier); dernier = i; rien = { g: RIENS[i], t: 0, c: al() < .5 ? -1 : 1 }; } } else rien = null;
        if (ner > .01) { const w = S1(u * 1.9); p.ty += ner * .4 * Math.sign(w) * Math.min(1, Math.abs(w) * 3); p.b[0] += ner * .35; p.b[1] += ner * .35; p.e[0] += ner * (1.5 + .1 * S1(u * 21)); p.e[1] += ner * (1.5 - .1 * S1(u * 21)); p.cz += ner * .02 * S1(u * 17); p.s -= ner * .035; p.tx += ner * .06; }
      } else if (hum === 'parle') { const a = S1(u * 6.1) * S1(u * 1.7); p.tx += -.04 + .1 * a; p.ty += .2 * S1(u * 1.15); p.tz += .11 * S1(u * 1.9); p.cy += .1 * S1(u * 1.15 - .5); p.cx += .05 + .04 * a; p.b[1] = .42 + .22 * S1(u * 2.9); p.e[1] = 1.05 + .55 * S1(u * 5.1); p.b[0] = .16 + .16 * S1(u * 2.1 + 1); p.e[0] = .8 + .45 * S1(u * 4.3 + 2); }
      else if (hum === 'triste') { const r = (u % 2.9) / 2.9, sn = r < .16 ? S1(r / .16 * PI * 2) : 0; p.tx += .25 - .08 * sn; p.ty += .1 * S1(u * .7); p.tz += .08 * S1(u * .5); p.cx += .13; p.s += -.035 + .03 * Math.abs(sn); p.e = [.12, .12]; if (depuis > 3 && u % 9 < 1.6) p.ty += .2 * S1(u * 9); }
      else if (hum === 'dodo') { const r = (u % 6) / 6, chute = r < .9 ? dou(r * 1.25) : 1 - dou((r - .9) * 10); p.tx += .1 + .36 * chute; p.tz += .16 + .05 * so; p.cx += .06 * chute; p.cz += .02; p.e = [.25, .25]; }
      else if (hum === 'joie') { // élan, saut, réception ; un tour sur soi de temps en temps
        const f = depuis * 1.22, n = Math.floor(f), r = f - n, air = serre((r - .2) / .5), h = q ? 0 : 1, bas = r < .2 ? cloche(r / .2 * .5) : r > .7 ? cloche((r - .7) / .3) * .75 : 0; p.y += h * 4 * air * (1 - air) * .33; p.s += h * (-.15 * bas + .09 * cloche(air)); p.cx += h * .12 * bas; p.tx += h * (.12 * bas - .2 * cloche(air)); p.tz += .14 * S1(f * PI); p.cz += h * .08 * S1(f * PI); p.b = [.72 + .3 * cloche(air) - .25 * bas, .72 + .3 * cloche(air) - .25 * bas]; const po = n % 3 === 1; p.e = [po ? .9 * bas + .2 : .2, po ? .9 * bas + .2 : .2]; p.ez = [.5 * S1(f * 6.28), .5 * S1(f * 6.28 + 1)]; if (n % 5 === 3 && h) p.tour = 2 * PI * dou(air); }
      if (dan > .01) { const b = t * 4.2, c = S1(b + dec * .1), a = Math.abs(S1(b)); p.y += dan * .06 * a; p.s -= dan * .035 * (1 - a); p.cz += dan * .13 * c; p.tz -= dan * .17 * c; p.tx += dan * .1 * (1 - a); p.cy += dan * .16 * S1(b * .5); p.b[0] += dan * (.36 + .3 * S1(b)); p.b[1] += dan * (.36 - .3 * S1(b)); p.e[0] += dan * (.7 + .45 * S1(b * 2)); p.e[1] += dan * (.7 - .45 * S1(b * 2)); }
      if (saut > 0) { const v = 1 - saut, a = serre((v - .22) / .5); p.y += 4 * a * (1 - a) * .42; p.s += v < .22 ? -.15 * cloche(v / .22 * .5) : v > .72 ? -.13 * cloche((v - .72) / .28) : .08 * cloche(a); p.b[0] += .9 * cloche(a); p.b[1] += .9 * cloche(a); }
      // la tête part la première, le corps suit
      p.ty += reg * .8; p.cy += reg * .42; if (hum === 'triste') { p.ty *= .5; p.cy = 0; }
      if (q) { const f = q.force; geste.position.set(q.x, q.y + (q.c ? S.b[1] : 0), q.z); assise.position.y = q.c ? -S.b[1] : 0; geste.rotation.set(q.rx, q.ry, q.rz); geste.scale.set(2 - q.sy, q.sy, 2 - q.sy); p.b[0] += (q.bg - p.b[0]) * f; p.b[1] += (q.bd - p.b[1]) * f; p.e[0] += (q.cg - p.e[0]) * f; p.e[1] += (q.cd - p.e[1]) * f; p.ez[0] += (q.zg - p.ez[0]) * f; p.ez[1] += (q.zd - p.ez[1]) * f; p.cz += q.cz; p.tx += q.tx; p.ty += q.ty; p.tz += q.tz; p.cx += q.cx; } else if (geste.scale.y !== 1 || geste.position.y || geste.rotation.y || geste.rotation.z || geste.rotation.x || geste.position.x) { geste.position.set(0, 0, 0); assise.position.y = 0; geste.rotation.set(0, 0, 0); geste.scale.set(1, 1, 1); }
      const m = X.souple, y = Math.max(-.02, tirer(R.y, p.y, dt)), s = tirer(R.s, p.s, dt), E = S.lv - S.br; corps.position.y = y; corps.scale.set(1 - s * .6, 1 + s, 1 - s * .6); corps.rotation.y = p.tour + (1 - m) * R.ty.x * .55; corps.rotation.z = -(1 - m) * R.tz.x * .3;
      TO.rotation.set(tirer(R.cx, p.cx, dt), tirer(R.cy, p.cy, dt), tirer(R.cz, p.cz, dt)); TE.rotation.set(tirer(R.tx, p.tx, dt) * m, serre(tirer(R.ty, p.ty, dt), -.85, .85) * m, tirer(R.tz, p.tz, dt) * m);
      for (const i of [0, 1]) { const b = os[X.ep[i]], c = os[X.coudes[i]], c2 = i ? 1 : -1, r = tirer(R['b' + i], p.b[i], dt), e = tirer(R['e' + i], p.e[i], dt); b.rotation.set(-.1 - .1 * serre(r) , 0, c2 * Math.min(S.lv + .3, S.br + r * E)); c.rotation.set(-e * .92, 0, c2 * (tirer(R['z' + i], p.ez[i], dt) + e * .22)); }
      // ce qui est souple traîne derrière : oreilles, queue, cape
      const va = R.y.v; if (X.or.length) { const ox = tirer(R.o, serre(-va * .09 - R.tx.v * .1, -.5, .5) + (hum === 'triste' ? -.3 : hum === 'joie' ? .06 : 0), dt), oz = tirer(R.oz, serre(-R.tz.v * .1 - R.ty.v * .05, -.4, .4), dt), f = (u % 5.3) < .3 ? S1((u % 5.3) / .3 * PI * 3) * .14 : 0; X.or.forEach((i, j) => os[i].rotation.set(ox, 0, oz + (j ? -1 : 1) * (serre(-va * .07, -.35, .35) + (hum === 'triste' ? -.4 : 0)) + (j ? f : 0))); }
      if (X.cap >= 0) { const c = tirer(R.c, serre(.06 + Math.max(0, va * .22) + Math.abs(R.cy.v) * .1 + .04 * S1(u * 2.3) + Math.max(0, -va * .1), 0, 1.1), dt); os[X.cap].rotation.set(c, 0, serre(-R.cz.v * .1, -.2, .2) + .03 * S1(u * 1.6)); }
      const am = hum === 'joie' ? 1 : hum === 'triste' || hum === 'dodo' ? .25 : .45 + dan * .4, vq = hum === 'joie' ? 8 : 2.4 + dan * 2; avant += dt * vq; const w0 = tirer(R.q, S1(avant) * am * .5 - R.cy.v * .06, dt), w1 = tirer(R.q2, R.q.x * 1.05, dt), w2 = tirer(R.q3, R.q2.x * 1.1, dt);
      for (const [n, a, b, c] of X.mob) { if (n === 'queue') { const v = serre(-va * .06, -.35, .35); os[a].rotation.set(v, w0 * .7, 0); os[b].rotation.set(v, w1 * .8, 0); os[c].rotation.set(v, w2 * .9, 0); } else if (n === 'tige') os[a].rotation.set(serre(-va * .12 - R.tx.v * .12, -.6, .6) + S1(u * 3.1) * .05, 0, serre(-R.tz.v * .14, -.5, .5) + S1(u * 2.7 + a) * .06); else if (n === 'aile') os[a].rotation.set(S1(u * 27) * .16, S1(u * 27 + 1) * .1, 0); }
      for (const [n, h] of pend) if (n === 'dos') h.rotation.x = -.02 - Math.min(.5, Math.max(0, va * .1)) + S1(u * 2.3) * .025; else { h.parent.updateWorldMatrix(true, false); h.parent.matrixWorld.decompose(O3, Q1, larme.userData.e ||= new T.Vector3()); g.matrixWorld.decompose(O3, Q2, larme.userData.e); h.quaternion.copy(Q1.invert().multiply(Q2)); h.rotateZ(S1(u * 1.7) * .08 - serre(R.b1.v * .05, -.3, .3)); }
      // le regard : de petits coups d'œil, et les yeux arrivent avant la tête
      if ((suivant -= dt) < 0) { suivant = .7 + al() * 2.4; viser = hum === 'calme' && al() < .65 ? [(al() - .5) * .5, (al() - .5) * .2] : [0, 0]; } if ((prochain -= dt) < 0) prochain = al() < .18 ? .24 : 1.8 + al() * 3.4;
      const ferme = hum === 'dodo' || P.dort ? 1 : prochain < .13 ? 1 : hum === 'triste' ? .2 : hum === 'parle' || ner > .5 ? 0 : S.pau[1]; cligne += (ferme - cligne) * Math.min(1, dt * 34); const lx = serre(viser[0] + P.rx + (P.ty - R.ty.x) * .7 + reg * .3, -.36, .36), lz = hum === 'triste' ? .2 : viser[1] + serre((P.tx - R.tx.x) * .5, -.15, .15);
      const clos = cligne > .86, plat = serre(cligne - .35) * .85; yeux.forEach(y => { y.p.rotation.set(-.98 + cligne * 1.36, 0, hum === 'triste' ? y.s * -.32 : 0); if (!S.neon) { y.b.visible = y.e.visible = !clos; y.c.visible = y.f.visible = clos; y.o.scale.z = y.z * (1 - plat); /* fermé : la paupière s'aplatit, sinon on dirait une bille */ y.b.rotation.y += (lx - y.b.rotation.y) * Math.min(1, dt * 18); y.b.rotation.x += (lz - y.b.rotation.x) * Math.min(1, dt * 18); } else y.o.scale.y = y.y * Math.max(.08, 1 - cligne * .92); });
      const cri = .55 + .45 * S1(u * 13) * S1(u * 5.3); if (voix && hum === 'parle') { voix.scale.y = .45 + .7 * cri; voix.scale.x = 1.06 - .12 * cri; } for (const [n, a] of X.mob) if (n === 'mache') { const r = os[a].rotation; r.x += ((hum === 'parle' ? .12 + .5 * cri : OUV[hum] * (S.ouv || .55)) - r.x) * Math.min(1, dt * 20); }
      if (larme.visible) { const q = (u * .6) % 1; larme.position.y = ly - q * .17; larme.position.z = S.lr[2] + .02 + q * .03; const e = .036 * (1 - q * .7); larme.scale.set(e, e * 1.35, e); } if (cour.visible) cour.children[0].rotation.y = u * .6;
    } };
  if (noms.every(n => lus[n])) construire(); else { const u = Promise.allSettled(noms.map(charger)); u.then(() => { if (vif && lus[k] && lus.roi) construire(); }); }
  M3.humeur('calme'); return M3;
}

// ---------- les accessoires
const palA = {}, brut = (n, dans, f) => monter('acc-' + n, lus[n].pieces, palA, dans, f);
/* un chapeau : modelé pour un crâne de rayon 1 posé à 0 */
function coiffer(S, n) {
  const h = new T.Group(), r = new T.Group(), [x, y, z, e, , p] = S.t; brut(n, r); if (lus[n].pose === 'oreilles') { const [l, o, t] = S.or; h.position.set(x, o, z); h.scale.set(l, t - o, l); h.add(r); return h; }
  h.position.set(x, y, z); h.rotation.set(-.06, 0, (p || 0) - .07); h.scale.setScalar(e * (lus[n].taille || 1)); h.add(r); return h; }
/* des lunettes : modelées pour des yeux à 1 de part et d'autre de 0 */
function lunettes(S, n) {
  const h = new T.Group(), L = S.y.filter(v => v[0]), v = L[0] || [.2, S.y[0][1], S.y[0][2], 0, 0, 1, S.y[0][6]], ec = v[0], z = Math.max(...S.y.map(q => q[2] + q[6] * S.of[2])) + .1; h.position.set(0, v[1] - (lus[n].bas || 0) * v[6], z); const fn = p => { const bx = Math.abs(p.x); p.z = p.z * .3 - Math.max(0, bx - .55) ** 2 * .1; }; fn.neuf = 1; brut(n, h, fn); h.scale.set(ec, Math.max(v[6] * 1.55, ec * .62), .62); return h;
}
/* autour du cou : modelé autour d'un cylindre de rayon 1 ; il épouse le tour de taille du personnage */
function autour(S, n) {
  const h = new T.Group(), c = S.cou, N = c.length, [vy, vz] = S.ve, e = S.tc || .3, y0 = c[0][1], zc = c.reduce((s, q) => s + q[2], 0) / N; const fn = (p, m) => {
    const a = Math.atan2(p.x, p.z), i = ((a / 6.2832) % 1 + 1) % 1 * N, j = Math.floor(i) % N, w = i - Math.floor(i), A = c[j], B = c[(j + 1) % N], r = Math.hypot(p.x, p.z), d = (r - 1) * e; const x = A[0] + (B[0] - A[0]) * w, z = A[2] + (B[2] - A[2]) * w, y = A[1] + (B[1] - A[1]) * w, l = Math.hypot(x, z - zc) || 1;
    if (p.y < -.25 && p.z > 0) { const py = y0 + p.y * e, t = serre((vy[0] - py) / (vy[0] - vy[23]) * 23, 0, 22.99), q = Math.floor(t), zz = vz[q] + (vz[q + 1] - vz[q]) * (t - q), f = serre((-p.y - .25) / .5); const X = p.x * e * 1.1; const bz = zz - X * X * .7 + (p.z - 1) * e, nz = z + (z - zc) / l * d; p.set(X * f + (x + x / l * d) * (1 - f), py * f + (y + p.y * e) * (1 - f), bz * f + nz * (1 - f)); } else p.set(x + x / l * d, y + p.y * e, z + (z - zc) / l * d);
  }; fn.neuf = 1; brut(n, h, fn); return h;
}
/* dans le dos : modelé pour une carrure de .32 et une épaisseur de .3 ; les ailes s'écartent, le reste s'élargit */
function auDos(S, n) { const h = new T.Group(), [, y, z, l, e] = S.dos, k = Math.max(.85, l / .32), a = lus[n].ecarte; const fn = p => { if (a) { p.x += Math.sign(p.x) * Math.max(0, l - .3) * .85; p.multiplyScalar(1); } else { p.x *= k - (k - 1) * .6 * serre(-p.y / .6); p.y = Math.max(p.y * (1 + (k - 1) * .3), Math.min(p.y, .05 - y)); if (p.z > 0) p.z *= e / .3; else p.z *= 1 + (k - 1) * .3; } }; fn.neuf = 1; brut(n, h, fn); h.position.set(0, y, z); return h; }
function enMain(S, n) { const h = new T.Group(), r = new T.Group(); brut(n, r); h.position.set(...S.mn); r.rotation.set(...(lus[n].tour || [0, 0, 0])); h.scale.setScalar(lus[n].taille || 1); h.add(r); return h; }
export const accessoireSeul = n => { const g = new T.Group(); brut(n, g); return g; };
