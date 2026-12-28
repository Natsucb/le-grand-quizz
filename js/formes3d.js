// Les objets du plateau modelés dans Blender (tools/blender) : on lit modeles/*.bin, on réunit ce qui a la même matière, et on rend un groupe prêt à poser. Les ombres des recoins sont déjà calculées dans les couleurs.
import * as T from '../vendor/three.mjs'; import { charger, lire3d, assembler } from './mascottes3d.js';
/* Mêmes noms que dans tools/blender/atelier.py. L laque (et M mat), O or et métal, B très brillant, E éclaire, V verre, D doux. */
const FAIRE = {
  L: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, envMapIntensity: .95 }), O: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: .88, envMapIntensity: 1.7 }),
  B: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .1, envMapIntensity: 1.25 }), E: () => new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, color: new T.Color(1.3, 1.3, 1.3) }),
  V: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .05, transparent: true, opacity: .38, envMapIntensity: 2, depthWrite: false }), D: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: .8 })
}, REUNIR = { M: 'L', T: 'O' }, communes = {}, geos = new Map();
export const matiere = m => communes[m] ||= FAIRE[m](), matiereNeuve = m => FAIRE[m]();
export const chargerFormes = l => Promise.all(l.map(charger));
/** Les volumes d'un objet déjà chargé : [{ groupe, m : matière, geo, pivot }]. eq : la couleur qui remplace « eq ». */
export function volumes(nom, eq = '#FFFFFF') {
  const S = lire3d(nom), tas = new Map(); for (const p of S.pieces) { const m = REUNIR[p.m] || p.m, c = p.o + '|' + m; if (!tas.has(c)) tas.set(c, { groupe: p.o, m, pivot: p.p, l: [] }); tas.get(c).l.push(p); }
  return [...tas.values()].map(({ groupe, m, pivot, l }) => { const teinte = l.some(p => p.c === 'eq'), id = `${nom}|${groupe}|${m}|${teinte ? eq : ''}`; if (!geos.has(id)) geos.set(id, assembler(l, { eq })); return { groupe, m, pivot, geo: geos.get(id) }; });
}
/** Pose un objet : rend un groupe three.js, avec dans userData.parts les morceaux qui bougent. o.mat(m) : une matière à soi (sinon elles sont partagées). o.ombre : il en fait une. */
export function forme(nom, o = {}) {
  const g = new T.Group(), parts = {}; g.userData.parts = parts;
  for (const { groupe, m, pivot, geo } of volumes(nom, o.eq)) {
    let d = g; if (groupe) { d = parts[groupe]; if (!d) { d = parts[groupe] = new T.Group(); if (pivot) d.position.set(...pivot); g.add(d); } }
    const x = new T.Mesh(geo, (o.mat || matiere)(m)); x.castShadow = !!o.ombre && m !== 'E' && m !== 'V'; x.receiveShadow = m !== 'E' && m !== 'V'; d.add(x);
  }
  return g;
}
/** Le même objet posé à plein d'endroits, dessiné d'un coup : places = [Matrix4]. */
export function semer(nom, places, dans, groupe = '', o = {}) {
  return volumes(nom, o.eq).filter(v => v.groupe === groupe).map(({ m, geo }) => { const x = new T.InstancedMesh(geo, (o.mat || matiere)(m), places.length); places.forEach((p, i) => x.setMatrixAt(i, p)); x.frustumCulled = false; dans.add(x); return x; });
}
/** L'objet d'une épreuve (tools/blender/epreuves.py), dans un carré de côté 1. Le temps qu'il arrive, ou s'il manque, on montre « secours ». */
export function objetEpreuve(k, secours) {
  const g = new T.Group(), nom = 'e-' + k; const mettre = () => { const o = forme(nom); o.scale.setScalar(.5); g.clear(); g.add(o); g.userData.la = true; };
  chargerFormes([nom]).then(mettre).catch(() => { try { g.add(secours()); } catch {} }); return g;
}
