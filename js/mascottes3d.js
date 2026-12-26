// Les mascottes des équipes en volume, façon figurines en vinyle. Mêmes personnages et mêmes repères que js/mascottes.js (dessin de 200 sur 200, le sol à 192).
import * as T from '../vendor/three.mjs';
const NOIR = '#16103A', mats = {};
export const vinyle = (c, r = .38, m = 0) => mats[c + r + m] ||= new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: .75 });
const X = x => (x - 100) / 100, Y = y => (192 - y) / 100, Z = z => z / 100;
const SPH = new T.SphereGeometry(1, 36, 26), PET = new T.SphereGeometry(1, 16, 12);
const poser = (g, geo, mat, x = 100, y = 192, z = 0) => { const m = new T.Mesh(geo, typeof mat === 'string' ? vinyle(mat) : mat); m.position.set(X(x), Y(y), Z(z)); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const boule = (g, x, y, rx, ry, c, z = 0, rz = rx) => { const m = poser(g, rx > 14 ? SPH : PET, c, x, y, z); m.scale.set(rx / 100, ry / 100, rz / 100); return m; };
const cone = (g, x, y, r, h, c, z = 0, seg = 24) => poser(g, new T.ConeGeometry(r / 100, h / 100, seg), c, x, y, z);
const tube = (g, pts, r, c, bouts = true) => { const p = pts.map(([x, y, z = 0]) => new T.Vector3(X(x), Y(y), Z(z))), m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 26, r / 100, 12), typeof c === 'string' ? vinyle(c) : c); m.castShadow = true; g.add(m); if (bouts) for (const [x, y, z = 0] of [pts[0], pts[pts.length - 1]]) boule(g, x, y, r, r, c, z); return m; };
/** Un corps tourné : profil [rayon, hauteur], du haut vers le bas ; plat : écrasement en profondeur ; f(angle, h) déforme le rayon. */
function tour(g, profil, c, plat = .85, f) {
  const courbe = new T.CatmullRomCurve3(profil.map(([r, y]) => new T.Vector3(r / 100, Y(y), 0)), false, 'centripetal'), pts = courbe.getPoints(46).map(p => new T.Vector2(Math.max(0, p.x), p.y)).reverse();
  const geo = new T.LatheGeometry(pts, f ? 72 : 48); if (f) { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), k = f(Math.atan2(x, z), a.getY(i)); a.setX(i, x * k); a.setZ(i, z * k); } geo.computeVertexNormals(); }
  const m = new T.Mesh(geo, vinyle(c)); m.scale.z = plat; m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
const rayon = new T.Raycaster(), AV = new T.Vector3(0, 0, 1);
/** Pose un détail sur la peau, face à nous, tourné comme la surface. */
function coller(g, corps, obj, x, y, sorti = 0) {
  g.updateMatrixWorld(true); rayon.set(new T.Vector3(X(x), Y(y), 5), new T.Vector3(0, 0, -1)); const t = rayon.intersectObjects([].concat(corps), false)[0]; const n = t ? t.face.normal.clone().transformDirection(t.object.matrixWorld) : AV.clone();
  obj.position.set(X(x), Y(y), t ? t.point.z : .4).addScaledVector(n, sorti / 100); obj.quaternion.setFromUnitVectors(AV, n.lerp(AV, .35).normalize()); g.add(obj); return obj;
}
const pastille = (g, corps, x, y, rx, ry, c, e = 3) => { const m = new T.Mesh(PET, vinyle(c)); m.scale.set(rx / 100, ry / 100, e / 100); return coller(g, corps, m, x, y); };
const bloc = (g, x, y, w, h, d, r, c, z = 0) => poser(g, new T.RoundedBoxGeometry(w / 100, h / 100, d / 100, 5, r / 100), c, x, y, z);
// c : bras et pieds ; b : épaules [gauche, droite, hauteur] ; v : visage [x, y, écart des yeux, taille] ; h : haut du crâne pour la couronne ; d : le corps, rend ce qui porte le visage
const M = {
  cornichon: { c: '#5FB33A', b: [66, 134, 118], v: [100, 82, 19, 1], h: 28, d(g) {
    const k = tour(g, [[0, 26], [18, 29], [33, 44], [38, 68], [37, 108], [39, 146], [32, 174], [17, 187], [0, 190]], '#62BE3C', .92, (a, y) => 1 + .02 * Math.sin(a * 5 + y * 9)); tube(g, [[100, 30], [99, 20], [106, 12]], 4, '#3F8A22');
    for (const [x, y] of [[80, 48], [122, 54], [76, 132], [121, 142], [97, 162], [101, 40], [84, 168], [118, 112], [128, 82]]) pastille(g, k, x, y, 5, 6, '#3F8A22', 3); return k; } },
  poulpe: { c: '#A66BFF', b: [46, 154, 122], v: [100, 90, 24, 1.15], h: 28, d(g) {
    const k = tour(g, [[0, 26], [30, 31], [54, 54], [62, 88], [56, 122], [44, 142], [30, 150], [0, 152]], '#9C5CFA', .9);
    for (let i = 0; i < 7; i++) { const a = -1.75 + i * .583, s = Math.sin(a), c = Math.cos(a); tube(g, [[100 + s * 30, 132, c * 24], [100 + s * 52, 158, c * 46], [100 + s * 62, 184, c * 58], [100 + s * 76, 184, c * 70], [100 + s * 80, 172, c * 74]], 10.5, '#9C5CFA'); }
    for (const [x, y] of [[62, 58], [72, 46], [138, 60]]) pastille(g, k, x, y, 6, 5, '#D9C2FF', 3); return k; } },
  mamie: { c: '#F4B58C', b: [60, 140, 142], v: [100, 86, 20, .95], h: 12, d(g) {
    tour(g, [[0, 124], [24, 126], [31, 138], [38, 160], [48, 188], [0, 190]], '#E8447F', .8); boule(g, 100, 76, 53, 50, '#D9DBE8', -12, 42); boule(g, 100, 24, 23, 19, '#D9DBE8', -8); const k = boule(g, 100, 88, 42, 41, '#FFD2B0', 10, 36);
    for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1; boule(g, 100 + u * 40, 58 + u * u * 16, 13, 12, '#EEF0F8', 38 - u * u * 24, 12); } for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; boule(g, 100 + u * 24, 142 - u * u * 7, 4.4, 4.4, '#FFF6E0', 27 - u * u * 8); }
    return k; }, a(g, k) { for (const x of [80, 120]) { const m = new T.Mesh(new T.TorusGeometry(.155, .021, 10, 32), vinyle(NOIR, .25)); coller(g, k, m, x, 86, 5); m.quaternion.identity(); m.position.z = .5; } tube(g, [[95, 85, 50], [100, 82, 52], [105, 85, 50]], 2, NOIR, false); } },
  robot: { c: '#8FA3BF', b: [54, 146, 146], v: [100, 82, 22, 1.05], h: 34, d(g) {
    const fer = vinyle('#AFC1DA', .28, .35); bloc(g, 100, 82, 116, 92, 76, 20, fer); bloc(g, 100, 158, 80, 60, 56, 14, vinyle('#8FA3BF', .3, .35)); for (const x of [38, 162]) bloc(g, x, 84, 16, 32, 30, 6, '#FFC61A'); tube(g, [[100, 38], [100, 18]], 3, NOIR, false);
    g.userData.voyant = boule(g, 100, 14, 9, 9, new T.MeshStandardMaterial({ color: '#FF4B3E', emissive: '#FF2A1C', emissiveIntensity: 1.2, roughness: .3 })); boule(g, 84, 156, 7, 7, '#FF4B3E', 27, 4); boule(g, 104, 156, 7, 7, '#FFC61A', 27, 4); bloc(g, 122, 156, 5, 14, 6, 2, NOIR, 27);
    return bloc(g, 100, 82, 92, 66, 12, 5.5, vinyle('#E9F7FF', .18), 35); } },
  chat: { c: '#FF9A3D', b: [62, 138, 146], v: [100, 86, 23, 1.05], h: 34, d(g) {
    tube(g, [[134, 176, -12], [158, 178, -20], [172, 156, -20], [164, 130, -20]], 8, '#FF9A3D'); tour(g, [[0, 118], [26, 122], [33, 140], [42, 168], [42, 184], [0, 190]], '#FF9A3D', .85); boule(g, 100, 162, 23, 24, '#FFE1BF', 18, 20); const k = boule(g, 100, 84, 53, 47, '#FF9A3D', 6, 44);
    for (const s of [-1, 1]) { const o = cone(g, 100 + s * 36, 42, 19, 44, '#FF9A3D', 0, 20); o.rotation.z = -s * .32; o.scale.z = .6; const i = cone(g, 100 + s * 36, 44, 11, 30, '#FFB9C9', 7, 20); i.rotation.z = -s * .32; i.scale.z = .5; for (const d of [-7, 7]) tube(g, [[100 + s * 40, 96 + d * .5, 38], [100 + s * 74, 95 + d * 1.7, 32]], 1.3, NOIR, false); }
    for (const x of [-13, 0, 13]) pastille(g, k, 100 + x, 50 + Math.abs(x) * .3, 3, 10, '#D9701A', 2); return k; } },
  canard: { c: '#FFD23C', b: [54, 146, 138], v: [100, 68, 21, 1], bec: '#FF8A1F', h: 20, d(g) {
    boule(g, 100, 146, 56, 46, '#FFCC2E', 0, 48); boule(g, 100, 154, 36, 32, '#FFEBA0', 20, 32); const k = boule(g, 100, 68, 47, 46, '#FFD23C', 4, 43); tube(g, [[100, 24], [94, 12], [86, 8]], 4.5, '#FFD23C'); tube(g, [[102, 24], [104, 8], [112, 4]], 4.5, '#FFD23C'); return k; } },
  ananas: { c: '#FFB31F', b: [56, 144, 128], v: [100, 104, 22, 1.05], h: 40, d(g) {
    const k = tour(g, [[0, 54], [24, 57], [42, 76], [50, 112], [47, 152], [32, 182], [0, 190]], '#FFB92B', .92); const p = new T.ConeGeometry(.045, .05, 4);
    for (let l = 0; l < 8; l++) for (let i = 0; i < 16; i++) { const y = 68 + l * 15, x = 100 + Math.sin((i + (l % 2) / 2) / 16 * 6.283) * 48; if (Math.cos((i + (l % 2) / 2) / 16 * 6.283) < .1 || y > 82 && y < 134 && Math.abs(x - 100) < 34) continue; const m = new T.Mesh(p, vinyle('#E08A00')); coller(g, k, m, x, y, 1.5); if (m.position.z === .4) { g.remove(m); continue; } m.rotateX(Math.PI / 2); }
    for (let i = 0; i < 9; i++) { const a = i * .698, o = cone(g, 100 + Math.sin(a) * 15, 40, 9, 46, '#2FA45B', Math.cos(a) * 13, 10); o.rotation.set(Math.cos(a) * .55, 0, -Math.sin(a) * .55); o.scale.z = .6; } cone(g, 100, 28, 10, 52, '#38B868', 0, 12); return k; } },
  fromage: { c: '#FFC61A', b: [38, 162, 138], v: [96, 116, 24, 1.1], h: 74, d(g) {
    const s = new T.Shape(); s.moveTo(-.6, -.3); s.lineTo(.6, -.3); s.lineTo(.3, .42); s.closePath(); const geo = new T.ExtrudeGeometry(s, { depth: .92, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 5 }); geo.rotateX(-Math.PI / 2); geo.translate(0, .14, 0); const k = poser(g, geo, '#FFCB2E'); k.position.set(0, 0, 0);
    for (const [x, y, r] of [[52, 166, 12], [146, 152, 13], [104, 172, 9], [150, 96, 8], [48, 96, 7]]) pastille(g, k, x, y, r, r * .92, '#E39B00', 2.5); for (const [x, z, r] of [[118, 6, 12], [84, 14, 8], [128, -22, 7]]) { const m = boule(g, x, 79.5, r, 2.5, '#E3A41A', z); m.scale.z = r / 100; } return k; } },
  fantome: { c: '#FFFFFF', b: [50, 150, 118], v: [100, 82, 23, 1.15], sansPieds: 1, h: 22, d(g) {
    return tour(g, [[0, 20], [26, 24], [46, 46], [54, 84], [53, 130], [58, 172], [54, 184], [30, 178], [0, 172]], '#F4F5FF', .88, (a, y) => 1 + .09 * Math.max(0, .8 - y) * Math.sin(a * 7)); } },
  cactus: { c: '#1FA377', b: [66, 134, 106], v: [100, 82, 19, 1], sansPieds: 1, h: 30, d(g) {
    const k = tour(g, [[0, 26], [20, 30], [34, 50], [37, 84], [35, 120], [33, 150], [0, 152]], '#25AE80', .95, a => 1 + .035 * Math.cos(a * 12)); tour(g, [[0, 142], [47, 143], [48, 157], [40, 159], [31, 190], [0, 191]], '#F07A3E', 1);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; boule(g, 104 + Math.sin(a) * 9, 22, 7.5, 4.5, '#FF7BB5', Math.cos(a) * 9, 7.5); } boule(g, 104, 19, 6, 6, '#FFE27A'); for (const [x, y] of [[76, 58], [124, 64], [73, 118], [126, 122], [100, 128], [88, 42]]) pastille(g, k, x, y, 2.4, 2.4, '#D8FFE9', 4); return k; } },
  dino: { c: '#19B5C9', b: [58, 142, 138], v: [102, 72, 24, 1.05], h: 26, d(g) {
    tube(g, [[70, 170, -20], [44, 178, -34], [24, 166, -38], [14, 146, -38]], 11, '#22C3DD'); boule(g, 102, 146, 48, 46, '#22C3DD', 0, 42); boule(g, 104, 152, 31, 34, '#C9F6FF', 18, 28); const k = boule(g, 102, 72, 53, 47, '#22C3DD', 4, 46);
    for (let i = 0; i < 7; i++) { const a = -.15 + i * .42, o = cone(g, 100 - Math.sin(a) * 52, 72 - Math.cos(a) * 48 + i * 2, 11, 26, '#FF8A1F', -10, 14); o.rotation.z = a; o.scale.z = .45; } for (const x of [94, 110]) pastille(g, k, x, 84, 2, 2.6, '#0E7F90', 2); return k; } },
  pingouin: { c: '#39477F', b: [50, 150, 118], v: [100, 74, 18, 1], bec: '#FF8A1F', h: 24, d(g) {
    const k = tour(g, [[0, 20], [26, 24], [46, 48], [51, 86], [56, 130], [54, 168], [34, 188], [0, 191]], '#39477F', .88); const v = boule(g, 100, 146, 43, 42, '#FFFFFF', 18, 36), a = boule(g, 84, 78, 21, 25, '#FFFFFF', 27, 20), b = boule(g, 116, 78, 21, 25, '#FFFFFF', 27, 20);
    for (const s of [-1, 1]) { const o = cone(g, 100 + s * 11, 116, 11, 22, '#FF4B3E', 53, 16); o.rotation.z = s * Math.PI / 2; } boule(g, 100, 116, 6, 6, '#C22F2F', 55); return [k, v, a, b]; } }
};
const arc = (r, a, e) => { const g = new T.TorusGeometry(r, e, 8, 20, a); g.rotateZ(-Math.PI / 2 - a / 2); return g; }; // sourire ; retourné, il fait la moue
const demi = (() => { const s = new T.Shape(); s.moveTo(-.15, .06); s.lineTo(.15, .06); s.quadraticCurveTo(.15, -.17, 0, -.17); s.quadraticCurveTo(-.15, -.17, -.15, .06); return new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .015, bevelThickness: .012, bevelSegments: 3 }); })();
const BRAS = { calme: [.5, .5], dodo: [.22, .22], triste: [.12, .12], joie: [2.65, 2.65], parle: [.55, 2.35] };
/** Construit une mascotte. Rend { g, humeur(h), animer(t, dt), couronner(oui) }. */
export function creerMascotte(k) {
  const m = M[k] || M.cornichon, g = new T.Group(), corps = new T.Group(); g.add(corps); const peau = m.d(corps), [vx, vy, e, s] = m.v, noir = vinyle(NOIR, .12), joue = new T.MeshStandardMaterial({ color: '#FF6F91', transparent: true, opacity: .55, roughness: .7 });
  const yeux = [], traits = {}, face = [].concat(peau); const montrer = (nom, o) => ((traits[nom] ||= []).push(o), o);
  for (const c of [-1, 1]) {
    const x = vx + c * e, oeil = new T.Group(), b = new T.Mesh(PET, noir); b.scale.set(.078 * s, .1 * s, .035); const l = new T.Mesh(PET, new T.MeshBasicMaterial({ color: '#fff' })); l.scale.set(.028 * s, .032 * s, .012); l.position.set(.026 * s, .038 * s, .03); oeil.add(b, l); coller(corps, face, oeil, x, vy, 1); yeux.push(oeil); montrer('ouvert', oeil);
    const ri = new T.Mesh(arc(.085 * s, 2.5, .019), noir), h = new T.Group(); ri.rotation.z = Math.PI; ri.position.y = -.05 * s; h.add(ri); coller(corps, face, h, x, vy, 2); montrer('rieur', h);
    const f = new T.Mesh(arc(.085 * s, 2.2, .018), noir), h2 = new T.Group(); f.position.y = .04 * s; h2.add(f); coller(corps, face, h2, x, vy, 2); montrer('ferme', h2);
    const so = new T.Mesh(new T.CapsuleGeometry(.016, .13 * s, 4, 8), noir), h3 = new T.Group(); so.rotation.z = Math.PI / 2 + c * -.42; so.position.y = .15 * s; h3.add(so); coller(corps, face, h3, x, vy, 2); montrer('sourcil', h3);
    const j = new T.Mesh(PET, joue); j.scale.set(.065 * s, .042 * s, .02); coller(corps, face, j, vx + c * (e + 13 * s), vy + 15 * s, .4); montrer('joues', j);
  }
  const by = vy + 22 * s, bouche = nom => { const h = new T.Group(); coller(corps, face, h, vx, by, m.bec ? 0 : 1.2); return montrer(nom, h); }; let parole;
  if (m.bec) {
    const c = vinyle(m.bec); for (const [nom, ouv] of [['sourire', 0], ['rire', 1], ['parle', 1], ['moue', .15], ['petit', .3]]) { const h = bouche(nom), haut = new T.Mesh(SPH, c), bas = new T.Mesh(SPH, c); haut.scale.set(.2 * s, .055 * s, .16); haut.position.set(0, .03, .05); bas.scale.set(.16 * s, .045 * s, .13); bas.position.set(0, -.025 - ouv * .07, .04); bas.rotation.x = ouv * .4; h.add(haut, bas); if (ouv === 1) { const f = new T.Mesh(PET, vinyle('#A3232B')); f.scale.set(.14 * s, .07 * s, .08); f.position.set(0, -.03, .04); h.add(f); } h.quaternion.identity(); if (nom === 'parle') parole = bas; }
  } else {
    bouche('sourire').add(new T.Mesh(arc(.1 * s, 1.9, .017), noir)); traits.sourire[0].children[0].position.y = .08 * s; const mo = new T.Mesh(arc(.1 * s, 1.7, .017), noir); mo.rotation.z = Math.PI; mo.position.y = -.12 * s; bouche('moue').add(mo);
    const ri = new T.Mesh(demi, vinyle('#A3232B', .5)), la = new T.Mesh(PET, vinyle('#FF9DB0')); ri.scale.setScalar(s); la.scale.set(.08 * s, .04 * s, .012); la.position.set(0, -.1 * s, .035); bouche('rire').add(ri, la);
    parole = new T.Mesh(PET, vinyle('#A3232B', .5)); parole.scale.set(.085 * s, .1 * s, .03); bouche('parle').add(parole); const o = new T.Mesh(PET, noir); o.scale.set(.045, .055, .025); bouche('petit').add(o);
  }
  m.a?.(corps, face); if (!m.sansPieds) for (const x of [78, 122]) boule(corps, x, 186, 18, 9, m.bec || m.c, 12, 24);
  const bras = [0, 1].map(i => { const p = new T.Group(), a = new T.Mesh(new T.CapsuleGeometry(.066, .2, 6, 14), vinyle(m.c)), main = new T.Mesh(PET, vinyle(m.c)); a.position.y = -.12; main.position.y = -.27; main.scale.setScalar(.092); a.castShadow = main.castShadow = true; p.add(a, main); p.position.set(X(m.b[i]), Y(m.b[2]), .1); corps.add(p); return p; });
  const larme = new T.Mesh(PET, vinyle('#7FD6FF', .1)); larme.scale.set(.03, .045, .03); coller(corps, face, larme, vx + e + 8, vy + 14, 3); const ly = larme.position.y;
  const roi = new T.Group(), or = vinyle('#FFC61A', .22, .75); { const b = new T.Mesh(new T.CylinderGeometry(.25, .22, .13, 32, 1, true), or); or.side = T.DoubleSide; roi.add(b); for (let i = 0; i < 7; i++) { const a = i * .8976, p = new T.Mesh(new T.ConeGeometry(.075, .2, 4), or), q = new T.Mesh(PET, vinyle(i % 2 ? '#E5342B' : '#2447F9', .15)); p.position.set(Math.sin(a) * .245, .14, Math.cos(a) * .245); p.rotation.y = a; q.position.set(Math.sin(a) * .255, .25, Math.cos(a) * .255); q.scale.setScalar(.032); roi.add(p, q); } roi.position.set(X(vx), Y(m.h) + .02, 0); roi.rotation.z = -.1; roi.visible = false; roi.traverse(x => { x.castShadow = true; }); corps.add(roi); }
  const VUS = { calme: ['ouvert', 'sourire', 'joues'], parle: ['ouvert', 'parle'], joie: ['rieur', 'rire', 'joues'], triste: ['ouvert', 'sourcil', 'moue'], dodo: ['ferme', 'petit'] };
  let hum = '', cible = BRAS.calme, saut = 0, reg = 0, dan = 0, ner = 0; const dec = Math.random() * 9, a = [.5, .5];
  const M3 = { g, corps,
    humeur(h) { if (h === hum) return; hum = h; Object.entries(traits).forEach(([n, l]) => l.forEach(o => { o.visible = VUS[h].includes(n); })); larme.visible = h === 'triste'; cible = BRAS[h]; },
    couronner(oui) { roi.visible = oui; }, yeux: () => yeux.map(y => y.scale.y), sauter() { saut = 1; },
    /** o : { regard : tourner la tête vers quelqu'un, danse : ce qu'on entend (0 à 1), stress : le temps presse } */
    animer(t, dt, o = {}) {
      reg += ((o.regard || 0) - reg) * Math.min(1, dt * 4); dan += ((hum === 'calme' || hum === 'joie' ? o.danse || 0 : 0) - dan) * Math.min(1, dt * 3); ner += ((hum === 'calme' ? o.stress || 0 : 0) - ner) * Math.min(1, dt * 3);
      const u = t + dec, k = 1 - Math.exp(-dt * 9), joie = hum === 'joie', ph = u * (joie ? 7.5 : 1), bond = joie ? Math.abs(Math.sin(ph)) : 0; saut = Math.max(0, saut - dt * 1.5); const s2 = Math.sin(saut * Math.PI);
      a.forEach((v, i) => { a[i] += (cible[i] - v) * k; bras[i].rotation.z = (i ? 1 : -1) * (a[i] + s2 * 1.6 + (joie ? Math.sin(ph * 2) * .22 : hum === 'parle' && i ? Math.sin(u * 5) * .3 : Math.sin(u * 1.7 + i) * .06) + dan * (.5 + .45 * Math.sin(t * 4.2 + i * 3.14)) + ner * (.55 + .12 * Math.sin(u * 13 + i))); });
      const souffle = Math.sin(u * (hum === 'dodo' ? 1.3 : 2.1)) * .014; corps.position.y += (bond * .26 + s2 * .4 + dan * .12 * Math.abs(Math.sin(t * 4.2 + dec)) - corps.position.y) * Math.min(1, dt * 22); corps.scale.set(1 - souffle - bond * .03, 1 + souffle + bond * .05, 1 - souffle);
      corps.rotation.z = joie ? Math.sin(ph) * .07 : hum === 'dodo' ? .13 + Math.sin(u * 1.3) * .04 : Math.sin(u * .8) * .025 + dan * .13 * Math.sin(t * 2.1 + dec) + ner * .018 * Math.sin(u * 17); corps.rotation.y = hum === 'triste' ? 0 : Math.sin(u * .55) * .16 * (1 - Math.min(1, Math.abs(reg) * 2)) + reg; corps.rotation.x = hum === 'triste' ? .16 : hum === 'dodo' ? .1 : 0;
      const cl = (u % 3.7) < .13 ? .1 : 1; yeux.forEach(y => { y.scale.y += (cl - y.scale.y) * Math.min(1, dt * 40); }); if (parole && hum === 'parle') { const o = .55 + .45 * Math.sin(u * 13) * Math.sin(u * 5.3); if (m.bec) parole.position.y = -.05 - o * .06; else parole.scale.y = (.04 + .075 * o) * s; }
      if (larme.visible) { const q = (u * .6) % 1; larme.position.y = ly - q * .3; larme.scale.setScalar(.034 * (1 - q)); } if (roi.visible) roi.rotation.y = u * .6;
    } };
  M3.humeur('calme'); return M3;
}
