// Les mascottes habillées, sur les téléphones et l'iPad. Les images de img/masc montrent chaque mascotte nue ; dès qu'une équipe lui met un accessoire ou une autre couleur, on photographie sa mascotte ici, une seule fois par humeur, et on garde l'image.
import * as T from '../vendor/three.mjs'; import { creerMascotte } from './mascottes3d.js';
/** Un studio photo : la lumière, l'appareil, et le tirage. Sert aussi à tools/rendus.html. */
export function studio(toile) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, canvas: toile }); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.06; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setClearColor(0, 0); R.setPixelRatio(1);
  const S = new T.Scene(), p = new T.PMREMGenerator(R); S.environment = p.fromScene(new T.RoomEnvironment(), .04).texture; S.environmentIntensity = .55; p.dispose();
  const cle = new T.DirectionalLight('#FFF4E6', 2.3); cle.position.set(-3, 5.5, 7); cle.castShadow = true; cle.shadow.mapSize.set(1024, 1024); Object.assign(cle.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1, near: .1, far: 24 }); cle.shadow.bias = -.0006; cle.shadow.normalBias = .02; cle.shadow.radius = 4;
  const c1 = new T.DirectionalLight('#8FA8FF', 2.2), c2 = new T.DirectionalLight('#FF9ED0', 1.8); c1.position.set(-6, 3, -5); c2.position.set(6, 3, -5); S.add(cle, cle.target, c1, c2); return { R, S, cle };
}
/** L'appareil photo : 1 unité = 205 pixels sur une image de 480 de large, les pieds en bas. */
export const objectif = (l, h) => { const e = 205 * l / 480, o = new T.OrthographicCamera(-l / 2 / e, l / 2 / e, h / e - .16, -.16, .1, 50); o.position.z = 12; return o; };
/** Fait prendre la pose : les yeux ouverts, le geste en place. */
export function poser(m, hum, roi) {
  m.humeur(hum); m.couronner(!!roi); m.g.rotation.y = hum === 'triste' ? 0 : -.1; let q = .4; for (let i = 0; i < 90; i++) m.animer(q += 1 / 30, 1 / 30);
  for (let i = 0; i < 400; i++) { m.animer(q += .012, .012); if (i > 60 && (hum !== 'joie' || m.corps.position.y > .18) && (hum === 'dodo' || m.yeux().every(y => y > .6))) break; } m.corps.position.y *= .35;
}
let atelier, modele = null, rate = false; const file = []; let occupe = false, attente = 0;
const ranger = () => { clearTimeout(attente); attente = setTimeout(() => { if (occupe || !atelier) return; modele?.m.jeter(); modele = null; atelier.R.dispose(); atelier.R.forceContextLoss?.(); atelier = null; }, 45000); };
async function tirer({ k, hum, roi, deco, l }) {
  atelier ||= studio(); const qui = k + JSON.stringify(deco); if (modele?.qui !== qui) { modele?.m.jeter(); modele = null; const n = creerMascotte(k, deco); await Promise.race([new Promise(r => n.pret(r)), new Promise((_, r) => setTimeout(() => r(Error('sculpture')), 15000))]); modele = { qui, m: n }; } const m = modele.m; const h = Math.round(l * (roi ? 640 : 540) / 480); poser(m, hum, roi); atelier.S.add(m.g);
  try { atelier.R.setSize(l, h, false); atelier.R.render(atelier.S, objectif(l, h)); } finally { atelier.S.remove(m.g); } const b = await new Promise(r => atelier.R.domElement.toBlob(r, 'image/webp', .92)); if (!b) throw Error('image'); return URL.createObjectURL(b);
}
async function avancer() {
  if (occupe) return; occupe = true; while (file.length) { const d = file.shift(); try { d.ok(await tirer(d)); } catch (e) { if (!atelier) rate = true; d.non(e); } await new Promise(r => setTimeout(r, d.vite ? 0 : 90)); } occupe = false; ranger();
}
export const portrait = d => rate ? Promise.reject(Error('pas de 3D')) : new Promise((ok, non) => { file[d.vite ? 'unshift' : 'push']({ ...d, ok, non }); avancer(); });
