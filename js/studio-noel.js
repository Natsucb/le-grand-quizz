// Studio 3D : les fêtes. Deux sapins, des guirlandes lumineuses, un peu de neige sur l'écran et les pupitres, quelques flocons. Rien ne clignote : les lumières respirent.
import * as T from '../vendor/three.mjs'; import { vinyle } from './mascottes3d.js'; import { hasard } from './studio-relief.js';
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const TONS = ['#FF3B30', '#FFC93C', '#35D07F', '#4FA8FF', '#FF6FB5'];
const neigeM = () => new T.MeshStandardMaterial({ color: '#C9D6EE', roughness: .85, envMapIntensity: .8 });
/** Un bourrelet de neige, qui suit une ligne et s'arrondit au bout. */
export function congere(pts, r, n, graine = 0, coule = .55) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .12), R = 14, g = new T.TubeGeometry(c, n, 1, R - 1), a = g.attributes.position, long = c.getLength(), o = new T.Vector3();
  for (let i = 0; i <= n; i++) { const k = i / n, m = c.getPointAt(k), x = k * long / r, b = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - Math.min(k, 1 - k) * long / r) ** 2)), f = r * b * (1 + .16 * Math.sin(x * .55 + graine) + .11 * Math.sin(x * 1.23 + graine * 2) + .07 * Math.sin(x * 2.1)); for (let j = 0; j < R; j++) { const q = i * R + j; o.set(a.getX(q), a.getY(q), a.getZ(q)).sub(m); const bas = o.y < 0 ? 1 + coule * Math.max(0, Math.sin(x * .83 + graine * 3)) ** 3 : .8; a.setXYZ(q, m.x + o.x * f, m.y + o.y * f * bas, m.z + o.z * f); } }
  g.computeVertexNormals(); return g;
}
let CAP, CAPM;
/** La neige posée sur un pupitre, avec ses petites coulures devant. */
export function neigePupitre() {
  CAP ||= congere([[-1.16, 1.61, .15], [-1.17, 1.61, .6], [-1.15, 1.6, 1.08], [-.6, 1.6, 1.13], [0, 1.6, 1.13], [.6, 1.6, 1.13], [1.15, 1.6, 1.08], [1.17, 1.61, .6], [1.16, 1.61, .15]], .135, 150);
  const m = new T.Mesh(CAP, CAPM ||= neigeM()); m.receiveShadow = true; return m;
}
export const pose = (geo, m, x, y, z, d) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); d.add(o); return o; };
/** Un sapin décoré, ses cadeaux au pied. lampe(point, n°, rayon) reçoit la place de chaque ampoule. */
let SAPIN;
export function creerSapin(s, lampe) {
  const sapinG = SAPIN ||= (() => { const l = []; for (let e = 0; e < 5; e++) { const r = 1.5 - e * .27, h = 1.35 - e * .1, y = .95 + e * .72, c = new T.ConeGeometry(r, h, 40, 5, true), a = c.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), Y = a.getY(i), q = Math.atan2(x, z), k = Math.hypot(x, z) / r, f = 1 + .13 * k * Math.cos(q * 11 + e * 1.7); a.setXYZ(i, x * f, Y - .10 * k * k * Math.cos(q * 11 + e * 1.7) - .12 * k * k, z * f); } c.translate(0, y + h / 2, 0); c.computeVertexNormals(); l.push(c); } return T.mergeGeometries(l); })();
  const vert = new T.MeshStandardMaterial({ color: '#12734A', roughness: .8, side: T.DoubleSide, envMapIntensity: .8 }); vert.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vN2=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;varying vec3 vN2;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat bo=fract((vO.y-.95)/.72);float nq=.5+.5*sin(atan(vO.x,vO.z)*11.+floor((vO.y-.95)/.72)*2.);diffuseColor.rgb*=.75+.5*nq;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.92,1.),smoothstep(.30,.02,bo+nq*.16)*.85*smoothstep(-.1,.5,vN2.y));'); };
      const c = new T.Group(); pose(sapinG, vert, 0, 0, 0, c); pose(new T.CylinderGeometry(.24, .3, 1.1, 12), vinyle('#5A3A22', .8), 0, .5, 0, c); pose(new T.CylinderGeometry(.62, .46, .55, 20), vinyle('#C8242B', .35), 0, .28, 0, c); pose(new T.TorusGeometry(.62, .07, 8, 24).rotateX(1.5708), vinyle('#FFC61A', .25, .55), 0, .55, 0, c);
    const S = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * .6283 + 1.5708, r = i % 2 ? .2 : .44; S[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const eg = new T.ExtrudeGeometry(S, { depth: .1, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2 }); eg.translate(0, 0, -.05); pose(eg, new T.MeshStandardMaterial({ color: '#FFD23F', emissive: '#FFB400', emissiveIntensity: .75, roughness: .3, metalness: .3 }), 0, 5.3, 0, c);
    for (let i = 0; i < 46; i++) { const h = i / 46, a = i * 1.13 + s, y = 1.05 + h * 3.75, et = Math.min(4, Math.max(0, (y - .95) / .72 | 0)), ry = 1.5 - et * .27, hy = 1.35 - et * .1, r = Math.max(.12, ry * (1 - (y - .95 - et * .72) / hy) * .93 + .03); const v = new T.Vector3(Math.sin(a) * r, y + .02, Math.cos(a) * r); if (i % 4 === 1) { pose(new T.SphereGeometry(.15 - h * .04, 14, 10), new T.MeshPhysicalMaterial({ color: ['#E5342B', '#FFC61A', '#F4F1FF', '#FF6FB5'][(i >> 2) % 4], roughness: .12, metalness: .35, clearcoat: 1, envMapIntensity: 1.4 }), v.x, v.y - .08, v.z, c); } else lampe(v, i, .062); }
    [[-1.35, .42, .95, .78, '#E5342B', '#FFC61A'], [-.45, .3, 1.55, .58, '#F4F1FF', '#E5342B'], [1.05, .36, 1.25, .7, '#2F6BFF', '#F4F1FF']].forEach(([x, , z, t, a, b], i) => { const p = new T.Group(); p.position.set(x * -s, t * .42, z); p.rotation.y = i * .5 - .3; c.add(p); pose(new T.RoundedBoxGeometry(t, t * .84, t, 3, .05), vinyle(a, .35), 0, 0, 0, p); for (const k of [0, 1]) pose(new T.BoxGeometry(k ? t * .2 : t * 1.02, t * .86, k ? t * 1.02 : t * .2), vinyle(b, .3), 0, 0, 0, p); for (const k of [-1, 1]) { const n = pose(new T.TorusGeometry(t * .14, t * .045, 6, 14), vinyle(b, .3), k * t * .13, t * .52, 0, p); n.rotation.set(0, .4 * k, k * .5); } });
  return c;
}
/** Tend un fil avec ses ampoules entre deux points. */
export function tendeur(g, lampe, color) {
  const fil = new T.MeshStandardMaterial({ color, roughness: .8 }); return (a, b, creux, n, r) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24, v = A.clone().lerp(B, k); v.y -= creux * 4 * k * (1 - k); pts.push(v); } const c = new T.CatmullRomCurve3(pts); g.add(new T.Mesh(new T.TubeGeometry(c, 40, .03, 5), fil)); for (let i = 1; i < n; i++) { const v = c.getPoint(i / n); v.y -= .13; lampe(v, i + (b[0] > 0 ? 2 : 0), r); } };
}
/** Toutes les ampoules d'une décoration, d'un seul bloc : elles respirent doucement. */
export function lampions(g, u, lampes, teintes) {
  const LM = new T.ShaderMaterial({ uniforms: { t: u.t, son: u.son }, vertexShader: 'attribute vec3 ton;varying vec3 c,nn;varying float k;void main(){c=ton;nn=normalize(normalMatrix*normal);k=instanceMatrix[3].x*3.1+instanceMatrix[3].y*5.7;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 c,nn;varying float k;uniform float t,son;void main(){float v=.72+.28*sin(t*.9+k)+son*.25;gl_FragColor=vec4((c*1.25+.10)*v*(.62+.6*nn.z),1.);${FIN}}` }), lg = new T.SphereGeometry(1, 10, 7), LI = new T.InstancedMesh(lg, LM, lampes.length), tons = new Float32Array(lampes.length * 3), C = new T.Color();
  const O = new T.Object3D(); lampes.forEach(([v, i, r], k) => { O.position.copy(v); O.scale.set(r, r * 1.2, r); O.updateMatrix(); LI.setMatrixAt(k, O.matrix); C.set(teintes[i % teintes.length]).toArray(tons, k * 3); }); lg.setAttribute('ton', new (LI.instanceMatrix.constructor)(tons, 3)); LI.frustumCulled = false; g.add(LI);
}
export function creerNoel(monde, u, MUR) {
  const g = new T.Group(), lampes = [];
  const lampe = (v, i, r = .1) => lampes.push([v.clone(), i, r]);
  /* ---------- Les sapins ---------- */
  for (const s of [-1, 1]) { const l = [], c = creerSapin(s, (...a) => l.push(a)); c.position.set(s * 10.95, 0, -7.35); c.scale.setScalar(.98); g.add(c); c.updateMatrixWorld(true); l.forEach(([v, i, r]) => lampe(c.localToWorld(v), i, r)); }
  /* ---------- Neige sur le cadre de l'écran ---------- */
  const haut = MUR.y + MUR.h / 2 + .6, L2 = MUR.l / 2 + .55; pose(congere([-1, -.5, 0, .5, 1].map(k => [k * L2, haut, MUR.z + .3]), .27, 260, 2, 0), neigeM(), 0, 0, 0, g);
  /* ---------- Guirlandes lumineuses tendues dans la salle ---------- */
  const tendre = tendeur(g, lampe, '#0C2A20');
  for (const s of [-1, 1]) { tendre([s * 10.7, 13.7, -8.4], [s * 20, 14.6, -10], 1.7, 15, .15); tendre([s * 10.8, 11.2, -8.6], [s * 21, 11.4, -13], 1.5, 15, .14); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const p = a => [s * Math.sin(a) * 18.8, 1.12, -Math.cos(a) * 18.8]; tendre(p(.38 + i * .165), p(.38 + (i + 1) * .165), .34, 7, .085); } // feston le long du muret
  lampions(g, u, lampes, TONS);
  /* ---------- Les flocons ---------- */
  const n = 340, pp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pp[i * 3] = (hasard(i + 11) - .5) * 40; pp[i * 3 + 1] = hasard(i + 511) * 17; pp[i * 3 + 2] = -14 + hasard(i + 911) * 24; } const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const flocons = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: u.t, px: { value: 1 } }, vertexShader: 'uniform float t,px;varying float a;void main(){vec3 p=position;float k=fract(p.x*7.3+p.z*3.1);p.y=mod(p.y-t*(.42+k*.38),17.);p.x+=sin(t*.35+k*40.)*.8+sin(t*.11+k*9.)*.6;vec4 m=modelViewMatrix*vec4(p,1.);a=(.45+.5*k)*smoothstep(0.,1.2,p.y)*smoothstep(17.,14.,p.y)*smoothstep(4.,9.,-m.z);gl_PointSize=px*(46.+k*64.)/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.92,.96,1.),a*smoothstep(.5,.22,d));}' })); flocons.frustumCulled = false; flocons.renderOrder = 6; g.add(flocons);
  monde.add(g); return { g, flocons, montrer(v) { g.visible = v; } };
}
