// Studio 3D : le mur peint du plateau. Un ruban à la couleur de chaque équipe part du bord de la scène, passe sous son pupitre, monte au mur et suit le cadre de l'écran ; il s'allume jusqu'en haut quand elle prend la parole. De chaque côté, un mur de pastilles lumineuses qui dessinent le chrono, une coche, une croix, une note…
// Règle de la maison : la lumière glisse, elle ne clignote jamais.
import * as T from '../vendor/three.mjs'; import { serre, approche, doux, toile } from './studio-relief.js'; import { volumes } from './formes3d.js';
const CREME = new T.Color('#FFF0D2'), Z = -9.06, NP = 190, PLI = .9, V = (x, y, z) => new T.Vector3(x, y, z);

/** Le trajet d'un ruban, en points réguliers : [position, normale]. x : où il monte ; s : le côté ; d : sa distance au cadre ; w : sa largeur. */
function trajet(x, s, d, MUR) {
  const l = [], N0 = V(0, 1, 0), N1 = V(0, 0, 1), ajoute = (a, b, c, n) => l.push([V(a, b, c), n.clone()]), arc = (cx, cy, r, a0, a1, n = 9) => { for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; ajoute(cx + s * r * Math.cos(a), cy + r * Math.sin(a), Z, N1); } };
  const X = MUR.l / 2 + .46 + d, H = MUR.y + MUR.h / 2 + .46 + d, B = MUR.y - MUR.h / 2 - .46 - d, R = 1.5 + d, r = Math.min(.55, B - PLI - .02); x = s * Math.min(Math.max(s * x, .4), X - R - r - .1);
  const z0 = Math.sqrt(Math.max(0, 12.4 ** 2 - x * x)) - 2; for (let i = 0; i <= 6; i++) ajoute(x, .035, z0 + (Z + PLI - z0) * i / 6, N0);
  for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; ajoute(x, .035 + PLI - PLI * Math.cos(a), Z + PLI - PLI * Math.sin(a), N0.clone().multiplyScalar(Math.cos(a)).add(N1.clone().multiplyScalar(Math.sin(a)))); }
  ajoute(x, B - r, Z, N1); arc(x + s * r, B - r, r, Math.PI, Math.PI / 2); // il tourne vers son côté
  ajoute(s * (X - R), B, Z, N1); arc(s * (X - R), B + R, R, -Math.PI / 2, 0, 12); ajoute(s * X, H - R, Z, N1); arc(s * (X - R), H - R, R, 0, Math.PI / 2, 12); ajoute(s * .03, H, Z, N1);
  return l;
}
function creerRuban(MUR) {
  const n = NP + 1, pos = new Float32Array(n * 4 * 3), nor = new Float32Array(n * 4 * 3), uv = new Float32Array(n * 4 * 2), idx = []; for (let i = 0; i < NP; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k, b = a + 4; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  const u = { lum: { value: 1 }, feu: { value: 0 }, front: { value: 0 }, creme: { value: CREME }, t: { value: 0 } }, m = new T.MeshStandardMaterial({ roughness: .6, envMapIntensity: .3, side: T.DoubleSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvR=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;uniform float lum,feu,front,t;uniform vec3 creme;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vR.x<0.)discard;float lisere=smoothstep(.80,.82,abs(vR.y));vec3 teinte=diffuseColor.rgb;diffuseColor.rgb=mix(teinte*.8,creme*.92,lisere)*lum;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat al=smoothstep(front+.2,front-1.4,vR.x)*feu;float va=.5+.5*sin(vR.x*.9-t*2.6);totalEmissiveRadiance+=mix(teinte*(.75+.55*va),creme*.55,lisere)*al+creme*exp(-abs(vR.x-front)*1.6)*feu*smoothstep(0.,.5,1.-feu*.75);'); };
  m.customProgramCacheKey = () => 'ruban'; const o = new T.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; 
  /** Repose le ruban : c'est rapide, on peut le faire à chaque image quand les pupitres bougent. */
  function tendre(x, s, d, w) {
    const p = trajet(x, s, d, MUR), c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + p[i][0].distanceTo(p[i - 1][0])); const long = c[c.length - 1]; let j = 0; const a = V(), t = V(), b = V(), q = V();
    // plus de points dans les virages, moins dans les lignes droites : on garde les points du trajet, et on répartit le reste
    for (let i = 0; i <= NP; i++) { const e = long * i / NP; while (j < p.length - 2 && c[j + 1] < e) j++; const k = serre((e - c[j]) / Math.max(1e-6, c[j + 1] - c[j])); a.lerpVectors(p[j][0], p[j + 1][0], k); q.lerpVectors(p[j][1], p[j + 1][1], k).normalize(); t.subVectors(p[j + 1][0], p[j][0]).normalize(); b.crossVectors(q, t).normalize();
      for (let v = 0; v < 4; v++) { const f = [-1, -1, 1, 1][v], haut = v === 1 || v === 2 ? .035 : -.03, o4 = i * 4 + v, y = f * w / 2; pos[o4 * 3] = a.x + b.x * y + q.x * haut; pos[o4 * 3 + 1] = a.y + b.y * y + q.y * haut; pos[o4 * 3 + 2] = a.z + b.z * y + q.z * haut; q.toArray(nor, o4 * 3); uv[o4 * 2] = pos[o4 * 3 + 1] < .3 && pos[o4 * 3 + 2] > -6 && Math.hypot(pos[o4 * 3], pos[o4 * 3 + 2] + 2) > 12.86 ? -1 : e; uv[o4 * 2 + 1] = f; } }
    for (const n of ['position', 'normal', 'uv']) g.attributes[n].needsUpdate = true;
  }
  return { o, m, u, tendre, pousse(k) { g.setDrawRange(0, Math.round(NP * serre(k)) * 18); } };
}

/* ---------- Les pastilles : 5 de large, 17 de haut, de chaque côté ---------- */
const LX = 5, HY = 17, PAS = .62, SIGNES = {
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '01110 10000 11110 10001 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00001 01110',
  '?': '01110 10001 00001 00110 00100 00000 00100', '!': '00100 00100 00100 00100 00100 00000 00100', oui: '00000 00001 00011 10110 11100 01000 00000', non: '00000 10001 01010 00100 01010 10001 00000', note: '00110 00101 00101 00100 01100 11100 01000', coeur: '00000 01010 11111 11111 01110 00100 00000', roi: '00000 10101 10101 11111 11111 11111 00000', fleche: '00100 01110 11111 00100 00100 00100 00100'
};
for (const k in SIGNES) SIGNES[k] = SIGNES[k].split(' ').map(l => [...l].map(Number));

export function creerRubans(monde, MUR, coul) {
  const G = new T.Group(); monde.add(G);
  /* Le mur peint, d'une seule couleur, avec de grands arcs ton sur ton */
  const peint = new T.MeshStandardMaterial({ roughness: .74, envMapIntensity: .5 }), arrondi = (l, h, r, bas) => { const s = new T.Shape(), x = l / 2; s.moveTo(-x, bas); s.lineTo(x, bas); s.lineTo(x, h - r); s.absarc(x - r, h - r, r, 0, Math.PI / 2); s.lineTo(-x + r, h); s.absarc(-x + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, bas); return s; };
  peint.onBeforeCompile = s => { Object.assign(s.uniforms, coul); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform vec3 ca,cb,cc;').replace('#include <color_fragment>', 'vec2 q=vec2(abs(vP.x),vP.y);float r=length(q-vec2(17.5,0.));float an=step(.5,fract(r*.36));diffuseColor.rgb=mix(cb,mix(cb,ca,.38),an);'); };
  const mur = new T.Mesh(new T.ExtrudeGeometry(arrondi(35, 17.6, 5.5, 0), { depth: .5, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 3, curveSegments: 20 }), peint); mur.position.z = Z - .72; mur.receiveShadow = true; G.add(mur);
  { // le petit pli en bas du mur, et un liseré crème qui en suit le bord
    const c = new T.Shape(); c.moveTo(0, 0); c.lineTo(PLI, 0); c.absarc(PLI, PLI, PLI, -Math.PI / 2, -Math.PI, true); c.lineTo(0, 0); const p = new T.Mesh(new T.ExtrudeGeometry(c, { depth: 35, bevelEnabled: false, curveSegments: 10 }), new T.MeshStandardMaterial({ roughness: .5 })); p.rotation.y = -Math.PI / 2; p.position.set(17.5, .01, Z - .02); p.receiveShadow = true; G.add(p); G.userData.pli = p.material; }

  /* Les rubans */
  const rubans = {}; const gr = new T.Group(); G.add(gr);
  function equipes(l) { // [{ id, c, x }] : l'état voulu
    const tri = [...l].sort((a, b) => a.x - b.x), n = l.length, ng = Math.ceil(n / 2), cote = Math.max(1, ng), w = Math.min(.8, 1.75 / cote);
    tri.forEach((e, i) => { const s = i < ng ? -1 : 1, rang = s < 0 ? ng - 1 - i : i - ng; let r = rubans[e.id]; if (!r) { r = rubans[e.id] = { ...creerRuban(MUR), k: 0, x: e.x, s, rang, w, vu: '' }; gr.add(r.o); } r.m.color.set(e.c); r.but = { x: e.x, s, rang, w }; r.la = true; });
    for (const id in rubans) if (!l.some(e => e.id === id)) rubans[id].la = false;
  }
  function animerRubans(t, dt, etat, fixe) {
    for (const id in rubans) {
      const r = rubans[id], b = r.but, e = etat[id] || {}, change = b.s !== r.s || Math.abs(b.rang - r.rang) > .02 && r.k < .02; if (change && r.k < .03) { r.s = b.s; r.rang = b.rang; r.x = b.x; r.w = b.w; }
      r.k = fixe ? (r.la ? 1 : 0) : serre(r.k + dt * (r.la && b.s === r.s ? .75 : -2.4)); if (!r.la && r.k <= 0) { gr.remove(r.o); r.o.geometry.dispose(); r.m.dispose(); delete rubans[id]; continue; }
      if (b.s === r.s) { r.rang = approche(r.rang, b.rang, dt, 5); r.w = approche(r.w, b.w, dt, 5); r.x = approche(r.x, e.x ?? b.x, dt, 9); } const vu = [r.x, r.rang, r.w, r.s].map(v => v.toFixed(2)).join(); if (vu !== r.vu) { r.vu = vu; r.tendre(r.x, r.s, .14 + (r.rang + .5) * r.w, r.w * .97); }
      r.pousse(doux(r.k)); r.u.t.value = t; r.u.lum.value = approche(r.u.lum.value, e.lum ?? 1, dt, 6); const feu = e.feu || 0; r.u.feu.value = approche(r.u.feu.value, feu, dt, feu > r.u.feu.value ? 9 : 2.6); if (feu > .05) r.u.front.value = Math.min(80, r.u.front.value + dt * (fixe ? 999 : 46)); else if (r.u.feu.value < .04) r.u.front.value = 0;
    }
  }

  /* Le médaillon où tous les rubans se rejoignent */
  const medaille = new T.Group(); let kM = 1; { const l = 4.7, h = 2.15, ov = k => { const e = new T.Shape(); e.absellipse(0, 0, l / 2 * k, h / 2 * k, 0, Math.PI * 2); return e; }, bloc = (k, p, c, z) => { const o = new T.Mesh(new T.ExtrudeGeometry(ov(k), { depth: p, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 3, curveSegments: 40 }), new T.MeshStandardMaterial({ color: c, roughness: .35, envMapIntensity: .5 })); o.position.z = z; return o; };
    const g = medaille, tx = toile(1024, 468, (x, L, H) => { x.clearRect(0, 0, L, H); x.fillStyle = '#2B1522'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '112px Bagel'; x.fillText('Le grand', L / 2, H * .3); x.font = '206px Bagel'; x.fillText('Quizz', L / 2, H * .62); }); // écrit au dessin : ainsi il suit les polices du jeu
    const f = new T.Mesh(new T.PlaneGeometry(l * .9, l * .9 * 468 / 1024), new T.MeshStandardMaterial({ map: tx.t, transparent: true, roughness: .5, envMapIntensity: .3 })); f.position.z = .42; g.add(bloc(1, .16, '#2B1522', 0), bloc(.95, .16, '#FFF0D2', .1), f); g.position.set(0, MUR.y + MUR.h / 2 + 1.52, Z + .1); G.add(g); }

  /* Les pastilles */
  const [vp] = volumes('p-pastille'), nb = LX * HY * 2, lampes = new T.InstancedMesh(vp.geo, new T.MeshStandardMaterial({ vertexColors: false, roughness: .32, envMapIntensity: .7 }), nb), O = new T.Object3D(), val = new Float32Array(nb), c0 = new T.Color(), cT = new T.Color(), cA = new T.Color(), eteint = new T.Color('#4A2A38');
  lampes.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*max(0.,max(vColor.r,max(vColor.g,vColor.b))-.34)*1.5;'); };
  const planche = new T.MeshStandardMaterial({ color: '#2B1522', roughness: .5 }), rebord = new T.MeshStandardMaterial({ color: '#FFF0D2', roughness: .35 }), dos = (l, h, p, m) => { const s = new T.Shape(), r = l / 2 - .001, y = h / 2; s.moveTo(-r, -y + r); s.absarc(0, -y + r, r, Math.PI, Math.PI * 2); s.lineTo(r, y - r); s.absarc(0, y - r, r, 0, Math.PI); const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: p, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 18 }), m); o.receiveShadow = true; return o; };
  const HT = HY * PAS + 1.3; for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * 14.75, .25 + HT / 2, Z + .55); g.rotation.y = -s * .16; const a = dos(LX * PAS + .8, HT + .3, .28, rebord), b = dos(LX * PAS + .5, HT, .32, planche); a.position.z = -.1; g.add(a, b); G.add(g); g.updateMatrix();
    for (let y = 0; y < HY; y++) for (let x = 0; x < LX; x++) { O.position.set((x - (LX - 1) / 2) * PAS, (y - (HY - 1) / 2) * PAS, .4); O.rotation.set(0, 0, 0); const coin = Math.abs(x - 2) === 2 && (y === 0 || y === HY - 1); O.scale.setScalar(coin ? 0 : .64); O.updateMatrix(); lampes.setMatrixAt((s > 0 ? LX * HY : 0) + y * LX + x, O.matrix.premultiply(g.matrix)); } }
  for (let i = 0; i < nb; i++) lampes.setColorAt(i, eteint); lampes.frustumCulled = false; G.add(lampes); let signe = null, finSigne = 0;
  function animerPastilles(t, dt, e, son) {
    const s = t < finSigne ? signe : e.signe && { n: e.signe, c: e.cs }, S = s && SIGNES[s.n]; cA.copy(coul.cd.value); if (e.c) cA.set(e.c); if (s?.c) cA.set(s.c);
    for (let i = 0; i < nb; i++) {
      const d = i >= LX * HY ? 1 : 0, k = i % (LX * HY), x = k % LX, y = k / LX | 0, xm = d ? LX - 1 - x : x; let v = 0;
      if (S) { const l = HY - 2 - y; v = l >= 0 && l < 7 ? S[l][x] : l >= 7 ? .16 + .2 * (.5 + .5 * Math.sin(y * .7 - t * 1.6)) : .12; }
      else if (e.main) v = serre((e.depuis * 15 - y) * .7) * (.72 + .28 * Math.sin(y * .8 - t * 3 + Math.abs(x - 2) * .9)); // la couleur de l'équipe grimpe
      else if (e.chrono >= 0) v = serre(e.chrono * HY - y + .5) * (.62 + .3 * Math.sin(y * .5 + x * .4 - t * 1.1));
      else if (e.musique) { const h = 2.5 + (HY - 4) * serre(.25 + son * .75) * (.45 + .55 * Math.abs(Math.sin(t * (1.3 + xm * .31) + xm * 1.9))); v = serre(h - y) * (.55 + .45 * y / HY); }
      else v = .16 + .62 * Math.pow(.5 + .5 * Math.sin((x - 2) * (d ? -.5 : .5) + y * .42 - t * .75), 2.4);
      val[i] = approche(val[i], v, dt, S ? 9 : 6); c0.copy(eteint).lerp(coul.cs.value, .5); cT.copy(cA).lerp(CREME, S ? .25 : .12 + .3 * Math.max(0, val[i] - .6)); c0.lerp(cT, val[i]); lampes.setColorAt(i, c0);
    }
    lampes.instanceColor.needsUpdate = true;
  }
  return { G, equipes, peint, rubans, montrer(n, c, duree, t) { signe = { n, c }; finSigne = t + duree; },
    animer(t, dt, etat, e, son, fixe) { kM = fixe ? (e.jeu ? 0 : 1) : serre(kM + dt * (e.jeu ? -2.2 : 1.6)); medaille.visible = kM > .01; medaille.scale.setScalar(Math.max(.001, doux(kM))); G.userData.pli.color.copy(coul.cb.value).lerp(coul.ca.value, .25); animerRubans(t, dt, etat, fixe); animerPastilles(fixe ? 3 : t, dt, e, son); } };
}
