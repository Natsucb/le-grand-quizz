// Studio 3D : la régie. Projecteurs asservis et leurs ronds de lumière au sol, gerbes d'étincelles, ballons.
// Règle de la maison : la lumière glisse, elle ne clignote jamais. Tout changement passe par « approche », qui prend au moins une demi-seconde.
import * as T from '../vendor/three.mjs'; import { serre, approche, doux, hasard } from './studio-relief.js'; import { forme, semer } from './formes3d.js';
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const BRUIT = 'float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float b2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const LONG = 19, BAS = new T.Vector3(0, -1, 0), ADD = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
/** Le cône de lumière d'un projecteur : plus dense près de la lampe, traversé par la fumée du plateau. */
export const faisGeo = new T.CylinderGeometry(.16, 1.9, LONG, 28, 1, true); faisGeo.translate(0, -LONG / 2, 0);
/** Ce qui se reflète dans l'or, le vernis et les yeux : une pièce claire, avec des boîtes à lumière chaudes et une rangée de lampes, comme sur un vrai plateau. */
export function decorReflete() {
  const s = new T.RoomEnvironment(), b = (c, f, l, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  b('#FFE3BE', 8, 1.2, 7, -5.2, 1.5, -3.4); b('#FFC79A', 6, 1.2, 7, 5.2, 1.5, -3.4); b('#FFF2DC', 16, 4.2, .9, 0, 4.4, 3.6); b('#FFD9A0', 10, 5, .35, 0, .4, 5.4); for (let i = 0; i < 9; i++) b('#FFE6B8', 34, .3, .3, (i - 4) * 1.15, 3.1, 4.9); return s;
}
export function creerRegie(scene, monde, t, coul, mur, acier, noel = { value: 0 }) {
  const faisceau = (c, f) => new T.ShaderMaterial({ ...ADD, side: T.DoubleSide, uniforms: { t, c, f: { value: f } },
    vertexShader: 'varying vec2 vUv;varying vec3 vN,vV,vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 p=viewMatrix*w;vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec2 vUv;varying vec3 vN,vV,vW;uniform vec3 c;uniform float f,t;${BRUIT}void main(){float b=pow(abs(dot(normalize(vN),normalize(vV))),2.);float n=b2(vec2(vW.x*.42+vW.z*.3-t*.11,vW.y*.36+t*.07))*.65+b2(vec2(vW.x*1.1+t*.09,vW.y*.9-t*.13+vW.z))*.35;float a=(pow(clamp(vUv.y,0.,1.),1.35)*.92+pow(clamp(vUv.y,0.,1.),9.)*1.1)*b*f*(.4+1.2*n)*2.5*smoothstep(1.5,6.,length(vV));if(!(a>=0.&&a<9.))a=0.;gl_FragColor=vec4(c*a+vec3(a*a*.5),a);}` });
  // ---------- projecteurs du pont : chacun vise un point de l'espace et y glisse
  const N = 12, projos = [], verre = new T.CircleGeometry(.32, 18), rond = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); verre.rotateX(Math.PI / 2);
  const flaque = c => new T.ShaderMaterial({ ...ADD, uniforms: { t, c, f: { value: 0 }, g: { value: 0 } }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform vec3 c;uniform float f,g,t;void main(){float r=length(p),a=atan(p.y,p.x)+t*.16+g;float bord=smoothstep(1.,.72,r);float q=.55+.45*smoothstep(-.15,.25,cos(a*(4.+floor(g))+sin(r*7.-t*.2)*.8));float v=bord*(.35+.65*smoothstep(0.,.8,r))*q;gl_FragColor=vec4(c*v*f,v*f);}` });
  const bases = [], lampe = () => new T.MeshBasicMaterial({ color: '#fff', toneMapped: false });
  for (let i = 0; i < N; i++) {
    const a = (i + .5) / N * 6.2832, c = { value: new T.Color('#6FA0FF') }, g = new T.Group(); g.position.set(Math.sin(a) * 12.8, 15, Math.cos(a) * 12.8 - 3); const m = faisceau(c, 0), f = new T.Mesh(faisGeo, m); f.renderOrder = 5; const ve = new T.Mesh(verre, lampe()); ve.position.y = -.4; g.add(f, ve); monde.add(g); bases.push(new T.Matrix4().makeTranslation(g.position.x, g.position.y, g.position.z));
    const s = new T.Mesh(rond, flaque(c)); s.material.uniforms.g.value = i % 3; s.position.y = .02; s.renderOrder = 2; monde.add(s); projos.push({ g, a, m, f, s, c, ve, i, v: new T.Vector3(g.position.x * .8, 0, g.position.z * .8), k: 0, fin: 1 });
  }
  semer('p-lyre', bases, monde); const tetes = semer('p-lyre', bases, monde, 'tete');
  // ---------- projecteurs posés derrière le mur, qui montent vers le plafond
  const contre = []; for (let i = 0; i < 8; i++) { const c = { value: new T.Color('#6FA0FF') }, m = faisceau(c, 0), f = new T.Mesh(faisGeo, m), s = i % 2 ? 1 : -1, k = i >> 1; f.position.set(s * (6.5 + k * 3.1), -5, -13 - k * .8); f.scale.set(1.35, 1.45, 1.35); f.rotation.x = Math.PI; f.renderOrder = -1; monde.add(f); contre.push({ f, m, s, k, c, o: .2, i }); }
  // ---------- éclat des lentilles, quand un projecteur regarde vers nous
  const ec = new T.BufferGeometry(), ecP = new Float32Array(N * 3), ecF = new Float32Array(N), ecC = new Float32Array(N * 3); projos.forEach(({ g }, i) => g.position.toArray(ecP, i * 3)); ec.setAttribute('position', new T.BufferAttribute(ecP, 3)); ec.setAttribute('f', new T.BufferAttribute(ecF, 1)); ec.setAttribute('c', new T.BufferAttribute(ecC, 3)); const px = { value: 1 };
  const eclats = new T.Points(ec, new T.ShaderMaterial({ ...ADD, uniforms: { px }, vertexShader: 'attribute float f;attribute vec3 c;varying vec3 vC;varying float a;uniform float px;void main(){vC=c;a=f;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=px*(900.+2600.*f)/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 vC;varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float h=exp(-r*r*9.)*.55+exp(-abs(p.y)*26.)*exp(-abs(p.x)*3.2)*.5+exp(-abs(p.x)*30.)*exp(-abs(p.y)*5.)*.22;h*=smoothstep(1.,.6,r)*a;gl_FragColor=vec4(mix(vC,vec3(1.),.35)*h,h);}' })); eclats.frustumCulled = false; eclats.renderOrder = 7; monde.add(eclats);
  const O = new T.Object3D(), son = { value: 0 };
  // ---------- étincelles froides : des fontaines sur le devant de la scène
  const NE = 900, eP = new Float32Array(NE * 3), eA = new Float32Array(NE), eT = [], eg = new T.BufferGeometry(); for (let i = 0; i < NE; i++) eT.push({ v: 0 }); eg.setAttribute('position', new T.BufferAttribute(eP, 3)); eg.setAttribute('a', new T.BufferAttribute(eA, 1));
  const etinc = new T.Points(eg, new T.ShaderMaterial({ ...ADD, uniforms: { px }, vertexShader: 'attribute float a;varying float v;uniform float px;void main(){v=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=px*(90.+260.*a)/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float v;void main(){float r=length((gl_PointCoord-.5)*vec2(4.2,1.))*2.;float h=smoothstep(1.,.0,r);gl_FragColor=vec4(mix(vec3(1.,.38,.06),vec3(1.,.9,.6),v)*h*(.5+v*2.2),h*v);}' })); etinc.frustumCulled = false; etinc.renderOrder = 6; etinc.visible = false; scene.add(etinc); let ei = 0; const jets = [];
  function etincelles(dt) {
    for (let i = jets.length - 1; i >= 0; i--) { const j = jets[i]; if ((j.att -= dt) > 0) continue; j.d -= dt; if (j.d <= 0) { jets.splice(i, 1); continue; } j.r += dt * 150 * serre(j.d * 3); while (j.r > 1) { j.r--; const e = eT[ei = (ei + 1) % NE], a = Math.random() * 6.28, u = Math.random(); Object.assign(e, { x: j.x, y: .1, z: j.z, vx: Math.cos(a) * u * 1.1 + j.p, vz: Math.sin(a) * u * .8, vy: j.f * (.75 + Math.random() * .4), v: 1, d: .8 + Math.random() * .5 }); } }
    let vit = false; for (let i = 0; i < NE; i++) { const e = eT[i]; if (e.v <= 0) { eA[i] = 0; continue; } vit = true; e.v -= dt / e.d; e.vy -= 9 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; if (e.y < .04 && e.vy < 0) { e.y = .04; e.vy *= -.3; } eP[i * 3] = e.x; eP[i * 3 + 1] = e.y; eP[i * 3 + 2] = e.z; eA[i] = Math.max(0, e.v); }
    etinc.visible = vit || jets.length > 0; eg.attributes.position.needsUpdate = eg.attributes.a.needsUpdate = etinc.visible;
  }
  // ---------- les ballons de la victoire
  const NB = 44, bal = new T.InstancedMesh((() => { const s = new T.SphereGeometry(.62, 26, 18); s.scale(1, 1.14, 1); const n = new T.ConeGeometry(.09, .14, 8); n.translate(0, -.74, 0); return T.mergeGeometries([s, n]); })(), new T.MeshPhysicalMaterial({ roughness: .16, clearcoat: 1, envMapIntensity: 1.2 }), NB), bs = []; bal.visible = false; bal.frustumCulled = false; bal.castShadow = true; scene.add(bal); let lache = 0;
  function ballons(dt, temps) { if (!lache) return; bs.forEach((b, i) => { b.att -= dt; if (b.att > 0) return; b.vy = Math.max(-1.7, b.vy - 1.5 * dt); b.y += b.vy * dt; b.x += (b.vx + Math.sin(temps * .7 + i) * .22) * dt; b.z += b.vz * dt; if (b.y < .68 * b.s) { b.y = .68 * b.s; b.vy = Math.abs(b.vy) * .55; b.vx *= .7; b.vz *= .7; if (b.vy < .25) b.vy = 0; } O.position.set(b.x, b.y, b.z); O.rotation.set(Math.sin(temps * .6 + i) * .2, 0, Math.sin(temps * .5 + i * 2) * .25); O.scale.setScalar(b.s); O.updateMatrix(); bal.setMatrixAt(i, O.matrix); }); bal.instanceMatrix.needsUpdate = true; }

  /* ---------- La conduite : où regardent les projecteurs, selon le moment ---------- */
  let nom = 'salon', depuis = 0, passage = null; const v = new T.Vector3(), dir = new T.Vector3(), q = new T.Quaternion(), rouge = new T.Color('#FF3B2A'), or = new T.Color('#FFC94A'), blanc = new T.Color('#FFF4DC'), froid = new T.Color('#5468C8'), teinte = new T.Color();
  const cercle = (i, r, w, z = -2) => { const a = projos[i].a + w; return v.set(Math.sin(a) * r, 0, Math.cos(a) * r + z); }, salleV = (i, w, y = 7) => { const a = projos[i].a + w; return v.set(Math.sin(a) * 27, y, Math.cos(a) * 27); };
  // Chaque effet place v (le point visé) et rend [intensité, couleur, grosseur]
  const EFFETS = {
    salon: (i, t) => i % 3 === 1 ? (salleV(i, Math.sin(t * .13 + i) * .5, 6 + Math.sin(t * .2 + i) * 3), [.17, 'cd', 1]) : (cercle(i, 6.5 + 3 * Math.sin(t * .17 + i * 1.1), Math.sin(t * .11 + i * .7) * .7), [.16, i % 2 ? 'cb' : 'cc', 1]),
    titre: (i, t, s) => { const u = doux(serre(s / 1.9)); return u < .999 ? (cercle(i, 1.5 + 13 * u, (1 - u) * 1.4, -4 + 2 * u), [.1 + .2 * u, i % 2 ? 'cc' : 'cd', .8 + u * .4]) : (salleV(i, Math.sin(t * .2 + i) * .3, 9), [.24, i % 2 ? 'cc' : 'cd', 1.15]); },
    regles: (i, t) => (cercle(i, 10.5, t * .05), [.12, i % 3 ? 'cb' : 'cd', 1]),
    jeu: (i, t) => (cercle(i, 9.6 + Math.sin(t * .15 + i * 2.1) * 1.6, Math.sin(t * .09 + i) * .35), [.13, i % 3 === 0 ? 'cd' : i % 2 ? 'cb' : 'cc', 1]),
    chrono: (i, t, s, d) => (cercle(i, 3.2 + 7.2 * d.r, t * .07 + (1 - d.r) * 1.2), [.13 + .08 * (1 - d.r), d.s <= 6 ? 'rouge' : i % 2 ? 'cb' : 'cc', .95]),
    main: (i, t, s, d) => { if (i % 2) { cercle(i, 13, 0); return [.03, 'cb', 1]; } v.set(d.x + Math.sin(i * 1.05) * .55, 1.2, d.z + .5 + Math.cos(i * 1.05) * .4); return [.085, i % 4 ? 'blanc' : 'cc', .62]; },
    juste: (i, t, s, d) => { if (i % 4 === 0) { v.set(d.x, 1.4, d.z); return [.2, 'blanc', .7]; } salleV(i, Math.sin(s * 1.1 + i * 1.3) * .35, 4 + 6 * doux(serre(s / 1.3))); return [.27, i % 2 ? 'eq' : 'cd', 1.2]; },
    faux: (i) => { const p = projos[i].g.position; v.set(p.x * .93, 0, p.z * .93); return [.045, 'froid', 1]; },
    scores: (i, t) => i % 2 ? (v.set(Math.sin(t * .23 + i * .55) * 9.5, 1.5, .6), [.15, 'cc', .8]) : (salleV(i, Math.sin(t * .15 + i) * .5), [.17, 'cd', 1.1]),
    suspense: (i, t, s, d) => d.roule ? (v.set(Math.sin(t * 1.15 + i * .5236) * 8.6 * (1 - .25 * serre(s / 2.3)), 1.6, .8), [.2, i % 2 ? 'blanc' : 'cc', .62]) : (v.set(Math.sin(t * .33 + i * .5236) * 9, 1.4, .8 + Math.cos(t * .27 + i) * .8), [.12, i % 3 ? 'cb' : 'cd', .75]),
    final: (i, t, s, d) => i % 3 === 0 ? (v.set(d.x + Math.sin(i) * .7, 3, d.z), [.24, 'or', .8]) : (salleV(i, Math.sin(t * .28 + i * 1.7) * .55, 8 + Math.sin(t * .24 + i) * 5), [.26, i % 3 === 1 ? 'or' : 'cd', 1.2])
  };
  const choix = (n, eq) => n === 'rouge' ? rouge : n === 'or' ? or : n === 'blanc' ? blanc : n === 'froid' ? froid : n === 'eq' && eq ? eq : (coul[n] || coul.cc).value;
  return { faisceau, son, px, projos,
    /** Un effet de passage (bonne ou mauvaise réponse), qui rend la main tout seul. */
    passer(n, d, duree) { passage = { n, d, t: 0, duree }; },
    jaillir(x, z, d = 1.2, f = 7.5, att = 0, p = 0) { jets.push({ x, z, d, f, att, p, r: 0 }); },
    ballons(oui, couleurs) { if (!oui) { lache = 0; bal.visible = false; return; } lache = 1; bal.visible = true; for (let i = 0; i < NB; i++) { const d = hasard(i * 3) < .5 ? -1 : 1; bs[i] = { x: d * (1.5 + hasard(i) * 12), y: 15 + hasard(i + 9) * 3, z: -5 + hasard(i + 40) * 10.5, vx: 0, vy: -.6, vz: 0, s: .72 + hasard(i + 80) * .5, att: 1 + i * .13 }; bal.setColorAt(i, couleurs[i % couleurs.length]); O.scale.setScalar(0); O.updateMatrix(); bal.setMatrixAt(i, O.matrix); } bal.instanceColor.needsUpdate = true; },
    reflets: [eclats, ...projos.map(p => p.s)],
    animer(temps, dt, cam, m, d, fixe) {
      if (m !== nom) { nom = m; depuis = temps; } if (passage && (passage.t += dt) > passage.duree) passage = null; const e = passage ? passage.n : nom, s = passage ? passage.t : temps - depuis, D = passage ? passage.d : d, tt = fixe ? 4 : temps, vit = e === 'juste' || e === 'main' ? 2.6 : e === 'suspense' && d.roule ? 3 : 1.7;
      projos.forEach((P, i) => {
        const [f, c, g] = EFFETS[e](i, tt, s, D); P.v.x = approche(P.v.x, v.x, dt, vit); P.v.y = approche(P.v.y, v.y, dt, vit); P.v.z = approche(P.v.z, v.z, dt, vit); P.k = approche(P.k, f, dt, 2.4); P.fin = approche(P.fin, g, dt, 2); P.c.value.lerp(choix(c, D?.c), 1 - Math.exp(-dt * 2.2)); P.m.uniforms.f.value = P.k; P.ve.material.color.copy(P.c.value).lerp(blanc, .5).multiplyScalar(.5 + P.k * 5);
        dir.copy(P.v).sub(P.g.position); const long = dir.length(); dir.normalize(); q.setFromUnitVectors(BAS, dir); P.g.quaternion.copy(q); const sol = dir.y < -.15 ? P.g.position.y / -dir.y : 99, l = Math.min(sol + .3, Math.max(long, 26)); P.f.scale.set(P.fin * l / LONG, l / LONG, P.fin * l / LONG);
        const vis = sol < 34; P.s.visible = vis; if (vis) { const r = 1.9 * P.fin * sol / LONG; P.s.position.set(P.g.position.x + dir.x * sol, .02 + i * .001, P.g.position.z + dir.z * sol); P.s.rotation.y = Math.atan2(dir.x, dir.z); P.s.scale.set(r, 1, r / Math.max(.35, -dir.y)); P.s.material.uniforms.f.value = P.k * 2.1 * smooth(34, 22, sol); }
        v.copy(cam.position).sub(P.g.position).normalize(); ecF[i] = P.k * 2.2 * Math.pow(Math.max(0, v.dot(dir)), 14) + P.k * .22; P.c.value.toArray(ecC, i * 3);
      }); ec.attributes.f.needsUpdate = ec.attributes.c.needsUpdate = true;
      const ouvert = e === 'juste' || e === 'titre' || e === 'final' || e === 'salon' || e === 'scores', bas = e === 'main' || e === 'faux';
      projos.forEach((P, i) => { P.g.updateMatrix(); tetes.forEach(m => m.setMatrixAt(i, P.g.matrix)); }); tetes.forEach(m => { m.instanceMatrix.needsUpdate = true; });
      contre.forEach(C => { C.o = approche(C.o, ouvert ? .34 + C.k * .13 : .1 + C.k * .09, dt, 1.3); C.f.rotation.z = C.s * -(C.o + Math.sin(tt * .17 + C.k * 1.3) * .1); C.m.uniforms.f.value = approche(C.m.uniforms.f.value, bas ? .05 : ouvert ? .27 : .15, dt, 2); C.c.value.lerp(choix(e === 'final' && C.k % 2 ? 'or' : e === 'juste' && !(C.k % 2) ? 'eq' : C.k % 2 ? 'cd' : 'cb', D?.c), 1 - Math.exp(-dt * 2)); });
      etincelles(dt); ballons(dt, temps);
    } };
}
const smooth = (a, b, x) => doux(serre((x - a) / (b - a)));
