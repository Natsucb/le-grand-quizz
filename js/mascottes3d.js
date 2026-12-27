// Les mascottes des équipes en volume. Les sculptures viennent de modeles/*.bin (faites par tools/mascottes.py) ; ici on les peint, on leur donne un regard, des humeurs et des accessoires.
import * as T from '../vendor/three.mjs'; import { MASCOTTES, ACCESSOIRES, TIRAGE, tonsDe } from './mascottes.js';
const mats = {}, NOIR = '#1B1036';
export const vinyle = (c, r = .38, m = 0) => mats[c + r + m] ||= new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: .75 });
const serre = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), V3 = a => new T.Vector3(...a);

// ---------- charger une sculpture
const fichiers = {}, lus = {};
const lire = b => {
  const n = new Uint32Array(b, 0, 1)[0], t = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
  for (const p of t.pieces) { const [v, nn, a, ...g] = p.d, i = g.pop(); p.pos = new Int16Array(b, o + v, p.nv * 3); p.nor = new Int8Array(b, o + nn, p.nv * 3); p.ao = new Uint8Array(b, o + a, p.nv); p.co = g.map(x => new Uint8Array(b, o + x, p.nv)); p.idx = new Uint16Array(b, o + i, p.nt * 3); }
  return t;
};
export const charger = k => fichiers[k] ||= fetch(new URL(`../modeles/${k}.bin?${TIRAGE}`, import.meta.url)).then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).then(b => lus[k] = lire(b)).catch(e => { delete fichiers[k]; console.warn(k, e.message); throw e; });

// ---------- peindre et assembler
const lin = {}, coul = c => lin[c] ||= new T.Color(c);
/** Réunit des pièces en un seul volume, couleurs comprises. f(p, n) peut déplacer chaque point. */
function assembler(pieces, pal, f) {
  let nv = 0, ni = 0; pieces.forEach(p => { nv += p.nv; ni += p.nt * 3; }); const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), A4 = pieces[0].m === 'f', C = new Float32Array(nv * (A4 ? 4 : 3)), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0; const q = new T.Vector3(), m = new T.Vector3();
  for (const p of pieces) {
    const c0 = coul(pal[p.c] || p.c), cc = p.co.map((_, i) => coul(pal[p.v[i]] || p.v[i]));
    for (let i = 0; i < p.nv; i++) {
      q.set(p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]).multiplyScalar(1e-4); m.set(p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]).normalize(); if (f) f(q, m, p); q.toArray(P, (v + i) * 3); m.toArray(N, (v + i) * 3);
      let r = c0.r, g = c0.g, b = c0.b; p.co.forEach((w, j) => { const u = w[i] / 255; r += (cc[j].r - r) * u; g += (cc[j].g - g) * u; b += (cc[j].b - b) * u; });
      if (A4) { C[(v + i) * 4] = c0.r; C[(v + i) * 4 + 1] = c0.g; C[(v + i) * 4 + 2] = c0.b; C[(v + i) * 4 + 3] = p.co[0][i] / 255; continue; } const o = 1 - (1 - p.ao[i] / 255) * .8, e = 1 + (1 - o) * .45; C[(v + i) * 3] = r ** e * o; C[(v + i) * 3 + 1] = g ** e * o; C[(v + i) * 3 + 2] = b ** e * o;
    }
    for (let i = 0; i < p.idx.length; i++) I[k++] = p.idx[i] + v; v += p.nv;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, A4 ? 4 : 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
/* un liseré de lumière sur les bords, comme sur une vraie figurine */
const bord = f => s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.) * ${f};\n#include <opaque_fragment>`); };
const B1 = bord('.55'), B2 = bord('.9'); let PEAUX;
const peaux = () => PEAUX ||= { v: Object.assign(new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, envMapIntensity: .8 }), { onBeforeCompile: B1 }), d: Object.assign(new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, envMapIntensity: .7 }), { onBeforeCompile: B2 }), b: new T.MeshStandardMaterial({ vertexColors: true, roughness: .12, envMapIntensity: 1 }), m: new T.MeshStandardMaterial({ vertexColors: true, roughness: .27, metalness: .55, envMapIntensity: 1.15 }), l: new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#ffffff', emissiveIntensity: 0 }), f: new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), t: new T.MeshStandardMaterial({ vertexColors: true, roughness: .1, transparent: true, opacity: .62, side: T.DoubleSide, envMapIntensity: 1.4 }) };
const formes = new Map();
function monter(cle, pieces, pal, dans, f) {
  const tas = {}; for (const p of pieces) (tas[p.m] ||= []).push(p); return Object.entries(tas).map(([m, l]) => { const id = cle + '|' + m; let g = f && f.neuf ? null : formes.get(id); if (!g) { g = assembler(l, pal, f); if (f?.neuf) g.userData.jetable = true; else formes.set(id, g); } const o = new T.Mesh(g, peaux()[m]); o.castShadow = m !== 'f' && m !== 't'; o.receiveShadow = true; dans.add(o); return o; });
}

// ---------- les yeux
const iris = {}; let OEIL, PAUP, ECLAT, CIL;
function regard(c, bille, neon) {
  return iris[c + bille + neon] ||= (() => {
    const s = 256, k = document.createElement('canvas'); k.width = k.height = s; const x = k.getContext('2d'), rond = (X, Y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }; const C = new T.Color(c), t = l => '#' + C.clone().lerp(new T.Color(l > 0 ? '#ffffff' : '#0B0420'), Math.abs(l)).getHexString();
    if (neon) { x.fillStyle = '#0D0A2C'; x.fillRect(0, 0, s, s); const g = x.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, '#fff'); g.addColorStop(.35, t(.45)); g.addColorStop(.86, c); g.addColorStop(1, t(-.3)); rond(128, 128, 126, g); }
    else if (bille) { const g = x.createRadialGradient(128, 190, 8, 128, 140, 140); g.addColorStop(0, t(.25)); g.addColorStop(.5, c); g.addColorStop(1, '#120826'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
    else { const b = x.createLinearGradient(0, 0, 0, s); b.addColorStop(0, '#D9DAF0'); b.addColorStop(.35, '#fff'); x.fillStyle = b; x.fillRect(0, 0, s, s); const g = x.createLinearGradient(0, 40, 0, 222); g.addColorStop(0, t(-.55)); g.addColorStop(.5, c); g.addColorStop(1, t(.45)); rond(128, 130, 100, t(-.7)); rond(128, 130, 92, g); const h = x.createRadialGradient(128, 190, 2, 128, 184, 56); h.addColorStop(0, 'rgb(255 255 255/.5)'); h.addColorStop(1, 'rgb(255 255 255/0)'); rond(128, 172, 48, h); rond(128, 128, 56, '#120826'); }
    const m = new T.CanvasTexture(k); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 4; return neon ? new T.MeshBasicMaterial({ map: m }) : new T.MeshStandardMaterial({ map: m, roughness: .08, envMapIntensity: 1.1 });
  })();
}
const ECL = () => mats.eclat ||= new T.MeshBasicMaterial({ color: '#fff' });
function geoOeil() {
  if (OEIL) return; OEIL = new T.SphereGeometry(1, 28, 20); const p = OEIL.attributes.position, u = OEIL.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .5 + .5, p.getY(i) * .5 + .5);
  PAUP = new T.SphereGeometry(1, 28, 12, 0, 6.2832, 0, Math.PI / 2); const e = (x, y, r) => { const g = new T.SphereGeometry(1, 14, 10); g.scale(r, r, .05); const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(x, y, z)); g.applyQuaternion(q); g.translate(x * 1.01, y * 1.01, z * 1.01); return g; }; ECLAT = T.mergeGeometries([e(-.24, .3, .2), e(.25, -.26, .1)]);
  CIL = new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const a = (i / 6 - 1) * 1.15; return new T.Vector3(Math.sin(a) * 1.04, -.02 - .05 * Math.cos(a), Math.cos(a) * 1.04); })), 20, .06, 6);
}

// ---------- une mascotte
const BRAS = { calme: [.0, .0], dodo: [-.3, -.3], triste: [-.4, -.4], joie: [9, 9], parle: [.05, 9] }, VUS = { calme: ['sourire'], parle: ['parle'], joie: ['rieur', 'rire'], triste: ['triste', 'moue'], dodo: ['dodo'] }, MOUVANTS = new Set(['sourire', 'moue', 'rire', 'parle', 'dodo', 'rieur', 'triste']), OUV = { calme: 0, parle: .5, joie: 1, triste: 0, dodo: .12 };
const poseeEn = (o, p) => { o.position.set(p[0], p[1], p[2]); return o; };
/** Construit une mascotte. deco : { t : couleur, h : chapeau, l : lunettes, c : cou, m : main, d : dos }. Rend { g, humeur(h), animer(t, dt), couronner(oui), pret(f) } ; f est appelée quand la sculpture est là. */
export function creerMascotte(k, deco = {}) {
  if (!MASCOTTES[k]) k = Object.keys(MASCOTTES)[0]; deco = deco || {}; const g = new T.Group(), geste = new T.Group(), assise = new T.Group(), corps = new T.Group(); g.add(geste); geste.add(assise); assise.add(corps); let S = null, vif = true; const suite = [];
  const acc = Object.entries(ACCESSOIRES).map(([c, { l }]) => l[deco[c]] && [c, deco[c]]).filter(Boolean), noms = [k, 'roi', ...acc.map(a => a[1])];
  let hum = '', cible = [0, 0], saut = 0, reg = 0, dan = 0, ner = 0, roi = false, cligne = 0; const dec = Math.random() * 9, a = [0, 0]; const yeux = [], bras = [], parts = {}, mobiles = []; let bouge = false, larme, chap, cour, voix, ly = 0, mach, sc = [];
  function construire() {
    S = lus[k]; geoOeil(); const pal = tonsDe(k)[deco.t] || tonsDe(k)[0], id = k + (deco.t || 0); const fixe = [], os = {}, hu = {};
    for (const p of S.pieces) { if (MOUVANTS.has(p.n)) (hu[p.n] ||= []).push(p); else if (p.o !== 'corps') (os[p.o + (p.s ? '!' + p.s : '') + (p.p ? p.p[0] : '')] ||= []).push(p); else if (p.s) (os['corps!' + p.s] ||= []).push(p); else fixe.push(p); }
    monter(id, fixe, pal, corps); for (const n in hu) { const h = new T.Group(), piv = hu[n].find(p => p.p)?.p; corps.add(h); if (piv) { h.position.set(...piv); const w = new T.Group(); w.position.set(-piv[0], -piv[1], -piv[2]); h.add(w); monter(id + n, hu[n], pal, w).forEach(o => { o.castShadow = false; }); if (n === 'parle') voix = h; } else monter(id + n, hu[n], pal, h).forEach(o => { o.castShadow = false; }); parts[n] = h; }
    for (const n in os) {
      const nu = n.match(/^[a-z]+/)[0], ca = n.match(/!(.)/)?.[1]; if (nu === 'bras') { for (const s of [1, -1]) { const p = new T.Group(), mi = new T.Group(); mi.scale.x = s; p.position.set(s * S.b[0], S.b[1], S.b[2]); p.add(mi); monter(id + n, os[n], pal, mi); corps.add(p); if (s > 0) bras[1] = p; else bras[0] = p; } continue; }
      const h = new T.Group(); if (os[n][0].p) h.position.set(...os[n][0].p); monter(id + n, os[n], pal, h); corps.add(h); if (ca) sc.push([ca, h]); if (nu === 'mache') mach = h; else if (nu !== 'corps') mobiles.push([nu, h, mobiles.length]);
    }
    const [rx, ry, rz] = S.of; for (const [x, y, z, nx, ny, nz, r] of S.y) for (const s of x ? [1, -1] : [1]) {
      const o = new T.Group(), n = new T.Vector3(s * nx, ny, nz); o.position.set(s * x, y, z).addScaledVector(n, r * rz * .12); o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); o.scale.set(rx * r, ry * r, rz * r);
      const b = new T.Mesh(OEIL, regard(S.iris, S.bille || 0, S.neon || 0)), e = new T.Mesh(ECLAT, ECL()), p = new T.Mesh(PAUP, vinyle(pal[S.pau[0]] || S.pau[0], .5)), c = new T.Mesh(CIL, vinyle(S.neon ? '#8DF2FF' : NOIR, .3)); p.scale.setScalar(1.07); p.castShadow = p.receiveShadow = true; b.receiveShadow = true; e.visible = !S.neon; p.visible = !S.neon; p.add(c); c.visible = false; o.add(b, e, p); if (s < 0 && x) b.rotation.y = 0; corps.add(o); yeux.push({ o, b, p, c, e, s: x ? s : 0, y: ry * r });
    }
    larme = new T.Mesh(OEIL, vinyle('#7FD6FF', .08)); poseeEn(larme, S.lr); larme.position.z += .02; ly = S.lr[1]; corps.add(larme);
    cour = coiffer(S, 'roi'); cour.visible = false; corps.add(cour);
    for (const [c, n] of acc) if (lus[n]) { if (c === 'h') corps.add(chap = coiffer(S, n)); else if (c === 'l') corps.add(lunettes(S, n)); else if (c === 'c') corps.add(autour(S, n, k)); else if (c === 'd') { const o = auDos(S, n); corps.add(o); mobiles.push(['dos', o, 0]); } else if (c === 'm') { const o = enMain(S, n); bras[1].add(o); mobiles.push([lus[n].droit ? 'fil' : 'main', o, 0]); } }
    a[0] = a[1] = S.br; const h = hum; hum = ''; M3.humeur(h || 'calme'); M3.couronner(roi); suite.splice(0).forEach(f => f());
  }
  const M3 = { g, corps, get la() { return !!S; }, pret(f) { S ? f() : suite.push(f); },
    humeur(h) {
      if (h === hum) return; hum = h; if (!S) return; for (const n in parts) parts[n].visible = VUS[h].includes(n); larme.visible = h === 'triste'; const lv = S.lv; cible = BRAS[h].map(v => v > 5 ? lv : S.br + v * (S.br ? 1 : 0));
      const arcs = h === 'joie' && parts.rieur; yeux.forEach(y => { y.o.visible = !arcs; y.c.visible = h === 'dodo'; });
    },
    jeter() { vif = false; g.traverse(o => { if (o.geometry?.userData.jetable) o.geometry.dispose(); }); }, couronner(oui) { roi = oui; if (!S) return; cour.visible = oui; if (chap) chap.visible = !oui; sc.forEach(([c, o]) => { o.visible = c === 'h' ? !oui && !chap : !lus[deco[c]]; }); }, yeux: () => yeux.map(() => 1 - cligne), sauter() { saut = 1; },
    /** o : { regard : tourner la tête vers quelqu'un, danse : ce qu'on entend (0 à 1), stress : le temps presse, geste : la pose d'une emote (js/emotes.js) } */
    animer(t, dt, o = {}) {
      if (!S) return; reg += ((o.regard || 0) - reg) * Math.min(1, dt * 4); dan += ((hum === 'calme' || hum === 'joie' ? o.danse || 0 : 0) - dan) * Math.min(1, dt * 3); ner += ((hum === 'calme' ? o.stress || 0 : 0) - ner) * Math.min(1, dt * 3);
      const u = t + dec, vite = 1 - Math.exp(-dt * 9), joie = hum === 'joie', ph = u * (joie ? 7.5 : 1), bond = joie ? Math.abs(Math.sin(ph)) : 0; saut = Math.max(0, saut - dt * 1.5); const s2 = Math.sin(saut * Math.PI);
      a.forEach((v, i) => { a[i] += (cible[i] - v) * vite; bras[i].rotation.z = (i ? 1 : -1) * Math.min(S.lv + .22, a[i] + s2 * 1.3 + (joie ? Math.sin(ph * 2) * .2 : hum === 'parle' && i ? Math.sin(u * 5) * .22 - .1 : Math.sin(u * 1.7 + i) * .06) + dan * (.5 + .45 * Math.sin(t * 4.2 + i * 3.14)) + ner * (.45 + .12 * Math.sin(u * 13 + i))); bras[i].rotation.x = -.12 - .25 * serre(a[i] - S.br, 0, 1) * .4; });
      const souffle = Math.sin(u * (hum === 'dodo' ? 1.3 : 2.1)) * .012, vol = S.vol ? .07 + .045 * Math.sin(u * 1.9) : 0; corps.position.y += (vol + bond * .24 + s2 * .4 + dan * .12 * Math.abs(Math.sin(t * 4.2 + dec)) - corps.position.y) * Math.min(1, dt * 22); corps.scale.set(1 - souffle - bond * .03, 1 + souffle + bond * .05, 1 - souffle);
      corps.rotation.z = joie ? Math.sin(ph) * .07 : hum === 'dodo' ? .13 + Math.sin(u * 1.3) * .04 : Math.sin(u * .8) * .025 + dan * .13 * Math.sin(t * 2.1 + dec) + ner * .018 * Math.sin(u * 17); corps.rotation.y = hum === 'triste' ? 0 : Math.sin(u * .55) * .14 * (1 - Math.min(1, Math.abs(reg) * 2)) + reg; corps.rotation.x = hum === 'triste' ? .1 : hum === 'dodo' ? .08 : 0;
      const ferme = hum === 'dodo' ? 1 : (u % 3.7) < .13 ? 1 : hum === 'triste' ? .3 : hum === 'parle' ? 0 : S.pau[1]; cligne += (ferme - cligne) * Math.min(1, dt * 34); const rx = serre(reg * .35 + Math.sin(u * .37) * .16 * (hum === 'calme' ? 1 : .2), -.34, .34), ry = hum === 'triste' ? .22 : hum === 'parle' ? -.04 : Math.sin(u * .29 + 2) * .05;
      yeux.forEach(y => { y.p.rotation.set(-.98 + cligne * 1.75, 0, hum === 'triste' ? y.s * -.32 : 0); if (!S.neon) y.b.rotation.set(ry, rx, 0); else y.o.scale.y = y.y * Math.max(.08, 1 - cligne * .92); });
      const cri = .55 + .45 * Math.sin(u * 13) * Math.sin(u * 5.3); if (voix && hum === 'parle') voix.scale.y = .45 + .7 * cri; if (mach) mach.rotation.x += ((hum === 'parle' ? .12 + .5 * cri : OUV[hum] * (S.ouv || .55)) - mach.rotation.x) * Math.min(1, dt * 20);
      for (const [n, h, i] of mobiles) { if (n === 'queue') h.rotation.set(0, Math.sin(u * (joie ? 9 : 2.2)) * (joie ? .3 : .16), Math.sin(u * 1.6) * .05); else if (n === 'tige') h.rotation.set(Math.cos(u * 3.1) * .05, 0, Math.sin(u * (joie ? 15 : 2.7) + i) * (joie ? .2 : .07)); else if (n === 'aile') { h.rotation.x = Math.sin(u * 27) * .16; h.rotation.y = Math.sin(u * 27 + 1) * .1; } else if (n === 'dos') h.rotation.x = .04 + Math.sin(u * 2.3) * .025 + bond * .16; else if (n === 'fil') h.rotation.z = -bras[1].rotation.z - corps.rotation.z + Math.sin(u * 1.7) * .08; }
      { const q = o.geste; if (q) { const c = q.c ? S.b[1] : 0; geste.position.set(q.x, q.y + c, q.z); assise.position.y = -c; geste.rotation.set(q.rx, q.ry, q.rz); geste.scale.set(2 - q.sy, q.sy, 2 - q.sy); [q.bg, q.bd].forEach((v, i) => { const b = bras[i], but = (i ? 1 : -1) * (S.br + v * (S.lv - S.br)); b.rotation.z += (but - b.rotation.z) * q.force; b.rotation.x += q.ax; }); bouge = true; } else if (bouge) { bouge = false; geste.position.set(0, 0, 0); assise.position.y = 0; geste.rotation.set(0, 0, 0); geste.scale.set(1, 1, 1); } }
      if (larme.visible) { const q = (u * .6) % 1; larme.position.y = ly - q * .28; larme.position.z = S.lr[2] + .02 + q * .03; const e = .036 * (1 - q * .7); larme.scale.set(e, e * 1.35, e); } if (cour.visible) cour.children[0].rotation.y = u * .6;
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
