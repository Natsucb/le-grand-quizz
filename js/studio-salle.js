// Studio 3D : la salle. Sol brillant, mur d'écrans, gradins et public, projecteurs, poussière dans la lumière, et les grands objets de chaque famille d'épreuves.
import * as T from '../vendor/three.mjs'; import { vinyle } from './mascottes3d.js'; import { mot, mat, serre, approche, rebond, doux, toile, hasard } from './studio-relief.js'; import { creerRegie, faisGeo, BRUIT } from './studio-lumiere.js'; import { creerPublic } from './studio-public.js'; import { creerRubans } from './studio-rubans.js'; import { creerNoel } from './studio-noel.js'; import { creerAn } from './studio-an.js'; import { fete } from './saison.js'; import { forme, semer, chargerFormes } from './formes3d.js';
/** Les objets à charger avant de monter la salle. */
export const MOBILIER = ['p-lyre', 'p-ecran', 'p-globe', 'p-pastille', 'p-buzzer'];
export const MUR = { l: 21, h: 10.4, y: 8.3, z: -9 };
/** Chaque épreuve a son plateau, peint d'une couleur : l'écran (sombre, on y lit en blanc), le mur, la teinte claire, l'accent, et le sol. */
export const AMBIANCES = { rouge: ['#8E1B1C', '#D9432F', '#FFC2A8', '#FFC24A', '#6E1518'], bleu: ['#1C3B94', '#4C86DE', '#C9DEFF', '#FF8A4A', '#16285F'], jaune: ['#7A3E12', '#F2B632', '#FFEDB8', '#D9432F', '#6E3512'], vert: ['#0C5540', '#36A06E', '#C6EED2', '#FFC24A', '#0A3D30'], rose: ['#92204F', '#F08DB0', '#FFDEE8', '#2C9A97', '#6B1A3E'], orange: ['#8F340E', '#F0802F', '#FFD8B0', '#2C8F8A', '#6A260C'], violet: ['#46287F', '#8D68CB', '#DFD0FF', '#FFB23E', '#321B5E'], turquoise: ['#0A4E5A', '#2FA7A9', '#C4F2EC', '#FF7A59', '#083B45'], nuit: ['#232C5C', '#E5683E', '#FFDCB8', '#FFC24A', '#5E2416'] };
const FAM = { studio: 0, concert: 1, cinema: 2, theatre: 3, cahier: 4, monde: 5, foire: 6 };
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const UV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// Le mur : un motif par famille. Tout bouge lentement, rien ne clignote.
const MURAL = `varying vec2 vUv;uniform float t,m0,m1,fondu,calme,son;uniform vec3 ca,cb,cc,cd,ondeC;uniform vec2 dim;uniform vec4 onde;${BRUIT}
#define PI 3.14159265
float trait(float d,float e){return 1.-smoothstep(e-.012,e+.012,abs(d));}
float motif(float m,vec2 p){float r=length(p),a=atan(p.y,p.x);
 if(m<.5){vec2 q=dim*.5-abs(p);vec2 c1=p+dim*.5,c2=dim*.5-p;float r1=length(c1*vec2(1.,1.05)),r2=length(c2*vec2(1.,1.05));float q1=min(r1,r2)+sin(t*.18)*.12;float k=q1/.78;return step(q1,5.45)*step(.36,fract(k))*(.55+.45*mod(floor(k),2.));}
 if(m<1.5){float n=30.,x=(p.x/dim.x+.5)*n,i=floor(x),f=fract(x);float e=.18+.42*(.5+.5*sin(t*(.8+h1(i)*1.1)+i*1.7))*(.55+.45*sin(i*.45+t*.35));float y=p.y/dim.y+.5;float c=step(.14,f)*step(f,.86)*step(y,e)*step(.22,fract(y*26.));float c2=step(.14,f)*step(f,.86)*step(1.-y,e*.45)*step(.22,fract(y*26.));return c*.95+c2*.4;}
 if(m<2.5){float s=0.;for(int i=0;i<16;i++){float k=float(i);vec2 c=vec2((h1(k)-.5)*dim.x*1.1+sin(t*.09+k)*.5,(h1(k+9.)-.5)*dim.y+cos(t*.07+k*2.)*.35);float R=.32+h1(k+3.)*.75,d=length(p-c);s+=(smoothstep(R,R-.05,d)*.24+trait(d-R,.02)*.25)*(.5+h1(k+5.)*.6);}float b=abs(p.y)/dim.y;float per=step(.445,b)*step(b,.485)*step(.3,fract(p.x*1.1+t*.12))*1.1;return s+per+step(.43,b)*.12;}
 if(m<3.5){float x=p.x+sin(p.y*.35+t*.18)*.12;float f=sin(x*5.2)*.5+.5;float g=pow(f,1.6);float s=smoothstep(dim.x*.18,dim.x*.42,abs(p.x));float fe=smoothstep(dim.y*.30+.35*abs(sin(p.x*1.15)),dim.y*.30+.35*abs(sin(p.x*1.15))+.06,p.y);return g*(.16+.85*s)+fe*(.35+.45*g);}
 if(m<4.5){vec2 q=p*1.05+vec2(t*.05,-t*.035);vec2 g=abs(fract(q)-.5);float l=smoothstep(.47,.495,max(g.x,g.y));float c=0.;vec2 i=floor(q);float k=h2(i);c=step(.86,k)*(.35+.25*sin(t*.5+k*40.));return l*.42+c;}
 if(m<5.5){float R=dim.y*.62;float d=r/R;if(d>1.)return .22*smoothstep(.9,1.,h2(floor(p*9.)))+.16*exp(-(d-1.)*5.);vec3 n=vec3(p/R,sqrt(max(0.,1.-d*d)));float lo=atan(n.x,n.z)+t*.07,la=asin(n.y);float li=max(smoothstep(.93,.99,abs(cos(lo*6.))),smoothstep(.93,.99,abs(cos(la*6.))));vec2 k=vec2(lo*2.1,la*2.6);float te=smoothstep(.5,.56,b2(k+3.)*.65+b2(k*2.3)*.35);vec2 pt=fract(vec2(lo,la)*15.)-.5;return li*.28+te*smoothstep(.42,.3,length(pt))*.95+.25*pow(d,6.);}
 float o=smoothstep(-.06,.06,sin(a*11.+t*.16));vec2 e=abs(p)-dim*.5+.42;float q=max(e.x,e.y);float am=0.;vec2 g=fract(p*1.25+vec2(0.,0.))-.5;if(q>0.)am=smoothstep(.3,.2,length(g))*(.75+.35*sin(t*1.1+p.x*1.3+p.y*1.3));return o*.42*smoothstep(.2,2.5,r)+am;}
void main(){vec2 p=(vUv-.5)*dim;float m=clamp(mix(motif(m0,p),motif(m1,p),fondu),0.,1.4);float v=length(p/dim*vec2(1.7,1.75));float cen=smoothstep(.35,1.15,v);
 vec3 c=mix(ca,mix(ca,cb,.62),clamp(m,0.,1.)*mix(.13,.8+son*.2,cen)*mix(.6,1.,calme));c=mix(c,mix(ca,cd,.75),smoothstep(1.02,1.3,m)*cen*.5);
 float od=length(p-vec2(onde.x,-dim.y*.5))-onde.z*13.;c+=ondeC*exp(-od*od*.55)*onde.w*mix(.08,.4,cen);c*=1.-.16*smoothstep(.7,1.35,v);gl_FragColor=vec4(c,1.);${FIN}}`;
const SOL = `varying vec3 vP;varying vec4 vR;uniform sampler2D refl;uniform float t,chrono,urg,force,son;uniform vec3 cb,cc,ca,cd,cs,ondeC;uniform vec4 onde;vec3 net(vec3 c){float s=c.r+c.g+c.b;return s>=0.&&s<1e4?min(c,vec3(3.)):vec3(0.);}${BRUIT}
float an(float r,float R,float e){return 1.-smoothstep(e,e+fwidth(r)*1.5,abs(r-R));}
void main(){vec2 p=vP.xz-vec2(0.,-2.);float r=length(p),a=atan(p.x,-p.y);vec3 bas=cs*.95;
 float rd=step(.5,fract(r*.235+.12));vec3 c=mix(bas,mix(cs,cb,.22),rd*smoothstep(12.95,12.9,r));
 c=mix(c,vec3(1.,.86,.63)*.92,an(r,12.95,.13));c=mix(c,cs*.28,smoothstep(13.05,13.1,r));
 float od=length(vP.xz-onde.xy)-onde.z*15.;c+=ondeC*(exp(-od*od*1.1)*.5+exp(-max(0.,-od)*.45)*step(od,0.)*.08)*onde.w;
 float n=(a+3.14159265)/6.2831853;vec3 k=mix(vec3(1.,.86,.63),vec3(1.,.16,.08),urg);float se=smoothstep(.10,.16,abs(fract(n*60.)-.5)*2.);if(chrono>=0.)c=mix(c,k,an(r,11.6,.2)*se*(.12+.88*step(n,chrono)));
 if(force>0.){vec2 u=vR.xy/vR.w;vec2 j=(vec2(h2(vP.xz*91.),h2(vP.zx*73.))-.5)*.005;vec3 q=vec3(0.);q+=net(textureLod(refl,u+j,1.).rgb)*.5;q+=net(textureLod(refl,u-j*1.7,2.4).rgb)*.35;q+=net(textureLod(refl,u,4.).rgb)*.15;float fr=.10+.5*pow(1.-abs(normalize(vP-cameraPosition).y),3.);c=mix(c,min(q,vec3(2.)),fr*force*smoothstep(30.,12.,r));}
 c*=smoothstep(44.,13.,r)*.85+.15;gl_FragColor=vec4(c,1.);${FIN}}`;

export function creerSalle(scene) {
  const t = { value: 0 }, son = { value: 0 }, onde = { value: new T.Vector4(0, 0, 9, 0) }, ondeC = { value: new T.Color('#fff') }, coul = { ca: { value: new T.Color('#1A1052') }, cb: { value: new T.Color('#4A37C8') }, cc: { value: new T.Color('#8E7BFF') }, cd: { value: new T.Color('#FFC24A') }, cs: { value: new T.Color('#5E2416') } }, cible = { ca: new T.Color('#1A1052'), cb: new T.Color('#4A37C8'), cc: new T.Color('#8E7BFF'), cd: new T.Color('#FFC24A'), cs: new T.Color('#5E2416') }, monde = new T.Group(); scene.add(monde);
  const ajoute = (geo, m, x = 0, y = 0, z = 0, dans = monde) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); dans.add(o); return o; };
  // le ciel de la salle
  const ciel = ajoute(new T.SphereGeometry(75, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...coul }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform vec3 cs,cb;void main(){float h=v.y;vec3 c=mix(cs*.10,cs*.62,smoothstep(.7,.0,abs(h-.05)));gl_FragColor=vec4(c,1.);${FIN}}` })); ciel.renderOrder = -5;
  // le mur
  const mur = { t, son, onde, ondeC, ...coul, m0: { value: 0 }, m1: { value: 0 }, fondu: { value: 1 }, calme: { value: 1 }, dim: { value: new T.Vector2(MUR.l, MUR.h) } };
  ajoute(new T.PlaneGeometry(MUR.l, MUR.h), new T.ShaderMaterial({ uniforms: mur, vertexShader: UV, fragmentShader: MURAL }), 0, MUR.y, MUR.z, scene); // à part : il sert aussi sur l'île, quand la salle est cachée
  { const c = forme('p-ecran', { ombre: 1 }); c.position.set(0, MUR.y, MUR.z); monde.add(c); }
  const rubans = creerRubans(monde, MUR, coul), O = new T.Object3D();
  // les luminaires suspendus, par grappes
  { const l = []; for (const s of [-1, 1]) for (const [x, y, z, k] of [[8.2, 17.6, 4, 1.15], [11.6, 15.2, 1, .8], [14.5, 17.2, -2.5, 1.35], [18.5, 15.4, -5, 1], [20.5, 18, 1, 1.2], [23.5, 16, -4, .85]]) { O.position.set(s * x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(k); O.updateMatrix(); l.push(O.matrix.clone()); } semer('p-globe', l, monde, '', { mat: m => m === 'E' ? matiere(m) : new T.MeshStandardMaterial({ vertexColors: true, roughness: .4, envMapIntensity: .6, emissive: '#FFB765', emissiveIntensity: m === 'L' ? .22 : 0 }) }); }
  // gradins, public et décorations de fête
  const fetes = { value: fete() === 'noel' ? 1 : 0 }, nouvelAn = { value: fete() === 'an' ? 1 : 0 }, salleU = { t, son, coul, noel: fetes, an: nouvelAn }, public_ = creerPublic(monde, salleU, ajoute), foule = public_.foule, EQ = 8, decos = {}; let enFete = '', dense = 1;
  function decorer(f) { enFete = f; if (f && !decos[f]) { decos[f] = (f === 'an' ? creerAn : creerNoel)(monde, salleU, MUR); decos[f].flocons.material.uniforms.px.value = dense; } for (const k in decos) decos[k].montrer(k === f); } decorer(fete());
  // pont de lumière, projecteurs et faisceaux
  const acier = new T.MeshStandardMaterial({ color: '#2B1522', roughness: .55, metalness: .3 }), pont = new T.Group(); for (const [r, y] of [[12.4, 0], [13.2, 0], [12.8, .75]]) { const m = new T.Mesh(new T.TorusGeometry(r, .09, 6, 90), acier); m.rotation.x = Math.PI / 2; m.position.y = y; pont.add(m); } const tr = new T.InstancedMesh(new T.CylinderGeometry(.045, .045, 1, 5), acier, 144); for (let i = 0; i < 144; i++) { const a = i / 144 * 6.2832, e = i % 3, A = new T.Vector3(Math.sin(a) * (e ? 13.2 : 12.4), 0, Math.cos(a) * (e ? 13.2 : 12.4)), B = e === 2 ? new T.Vector3(Math.sin(a + .06) * 12.4, 0, Math.cos(a + .06) * 12.4) : new T.Vector3(Math.sin(a + .03) * 12.8, .75, Math.cos(a + .03) * 12.8); O.position.copy(A).lerp(B, .5); O.scale.set(1, A.distanceTo(B), 1); O.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); O.updateMatrix(); tr.setMatrixAt(i, O.matrix); } pont.add(tr); pont.position.set(0, 15.4, -3); monde.add(pont);
  const regie = creerRegie(scene, monde, t, coul, MUR, acier, fetes);
  // poussière
  const np = 260, pp = new Float32Array(np * 3); for (let i = 0; i < np; i++) { pp[i * 3] = (hasard(i) - .5) * 34; pp[i * 3 + 1] = hasard(i + 300) * 15; pp[i * 3 + 2] = (hasard(i + 600) - .5) * 30 + 2; } const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const poussiere = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t, c: coul.cc, px: { value: 1 } }, vertexShader: 'uniform float t,px;varying float a;void main(){vec3 p=position;float k=fract(p.x*7.3+p.z*3.1);p.y=mod(p.y+t*(.06+k*.1),15.);p.x+=sin(t*.16+k*30.)*.9;vec4 m=modelViewMatrix*vec4(p,1.);a=(.18+.3*k)*smoothstep(0.,2.,p.y)*smoothstep(15.,11.,p.y)*smoothstep(3.,8.,-m.z);gl_PointSize=px*(22.+k*46.)/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c,vec3(1.),.4),a*smoothstep(.5,.0,d));}' })); poussiere.renderOrder = 6; poussiere.frustumCulled = false; monde.add(poussiere);
  // le sol et son reflet
  const cible2 = new T.WebGLRenderTarget(640, 360, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), matR = new T.Matrix4(), solU = { t, son, onde, ondeC, ...coul, refl: { value: cible2.texture }, matR: { value: matR }, chrono: { value: -1 }, urg: { value: 0 }, force: { value: 1 } };
  const solG = new T.CircleGeometry(48, 72); solG.rotateX(-Math.PI / 2); const sol = ajoute(solG, new T.ShaderMaterial({ uniforms: solU, vertexShader: 'varying vec3 vP;varying vec4 vR;uniform mat4 matR;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vR=matR*w;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: SOL }));
  const mO = new T.MeshStandardMaterial({ transparent: true, depthWrite: false }); mO.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('#include <opaque_fragment>', 'gl_FragColor = vec4(.08, .02, .05, (1. - getShadowMask()) * .45);'); };
  const ombres = new T.Mesh(new T.CircleGeometry(16, 40).rotateX(-Math.PI / 2), mO); ombres.position.set(0, .012, -1); ombres.receiveShadow = true; ombres.renderOrder = 1; monde.add(ombres);
  const cr = new T.PerspectiveCamera(), dir = new T.Vector3(), plan = new T.Plane(), pc = new T.Vector4(), q = new T.Vector4(), cachesR = [poussiere, sol, ciel, ...public_.objets, tr, ombres, ...regie.reflets];
  function refleter(renderer, cam) {
    cam.getWorldDirection(dir); cr.position.set(cam.position.x, -cam.position.y, cam.position.z); cr.up.set(0, 1, 0); cr.lookAt(cam.position.x + dir.x, -(cam.position.y + dir.y), cam.position.z + dir.z); cr.projectionMatrix.copy(cam.projectionMatrix); cr.updateMatrixWorld(); cr.matrixWorldInverse.copy(cr.matrixWorld).invert();
    matR.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cr.projectionMatrix).multiply(cr.matrixWorldInverse);
    plan.set(new T.Vector3(0, 1, 0), 0).applyMatrix4(cr.matrixWorldInverse); pc.set(plan.normal.x, plan.normal.y, plan.normal.z, plan.constant); const p = cr.projectionMatrix.elements; q.set((Math.sign(pc.x) + p[8]) / p[0], (Math.sign(pc.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); pc.multiplyScalar(2 / pc.dot(q)); p[2] = pc.x; p[6] = pc.y; p[10] = pc.z + 1; p[14] = pc.w;
    for (const k in decos) decos[k].flocons.visible = false; cachesR.forEach(o => { o.visible = false; }); const a = renderer.getRenderTarget(), om = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = T.NoToneMapping; renderer.setRenderTarget(cible2); renderer.clear(); renderer.render(scene, cr); renderer.setRenderTarget(a); renderer.shadowMap.autoUpdate = om; renderer.toneMapping = tm; cachesR.forEach(o => { o.visible = true; }); for (const k in decos) decos[k].flocons.visible = true;
  }
  // grands objets de chaque famille
  const objets = {}, scenes = {}; let famille = '';
  function changer(f) {
    if (f === famille) return; famille = f; mur.m0.value = mur.m1.value; mur.m1.value = FAM[f] || 0; mur.fondu.value = 0;
    if (!scenes[f]) { const g = new T.Group(), x = scenes[f] = { g, k: 0 }; monde.add(g); chargerFormes(BESOINS[f] || []).then(() => { x.anim = OBJETS[f]?.(g); x.pret = true; g.traverse(o => { if (o.isMesh) o.castShadow = false; }); }).catch(() => {}); }
  }
  return { mur, sol: solU, monde, changer, refleter, cible2, poussiere, public_, faisceau: regie.faisceau, faisGeo, coul, regie, rubans,
    /** Les supporters : la couleur de chaque équipe, dans l'ordre. */
    supporters(l) { foule.nb.value = l.length; l.forEach((c, i) => foule.eqc.value[i].set(c)); },
    feter(i, v = 1.5) { foule.fete.value[i] = Math.max(foule.fete.value[i], v); },
    /** Une onde de couleur part d'un point du sol et gagne le mur. */
    onder(x, z, c, f = 1) { onde.value.set(x, z, 0, f); ondeC.value.set(c); },
    /** Couleurs de la salle : le nom d'une couleur de l'épreuve, ou celles d'une équipe. */
    colorer(c, net) { const a = AMBIANCES[c] || AMBIANCES.nuit; ['ca', 'cb', 'cc', 'cd', 'cs'].forEach((k, i) => { cible[k].set(a[i]); if (net) coul[k].value.copy(cible[k]); }); },
    /** Change les décorations : '', 'noel' ou 'an'. */
    fetes(f) { if (f === enFete) return; decorer(f); fetes.value = f === 'noel' ? 1 : 0; nouvelAn.value = f === 'an' ? 1 : 0; public_.repeindre(); }, grain(v) { dense = v; for (const k in decos) decos[k].flocons.material.uniforms.px.value = v; },
    joie(v) { foule.joie.value = Math.max(foule.joie.value, v); },
    animer(temps, dt, o) {
      t.value = temps; const k = 1 - Math.exp(-dt * 2.6); for (const c in cible) coul[c].value.lerp(cible[c], k); mur.fondu.value = Math.min(1, mur.fondu.value + dt * 1.1); mur.calme.value = approche(mur.calme.value, o.calme, dt, 2.5); foule.joie.value = Math.max(0, foule.joie.value - dt * .34); for (let i = 0; i < EQ; i++) foule.fete.value[i] = Math.max(0, foule.fete.value[i] - dt * .4); foule.batons.value = approche(foule.batons.value, o.batons, dt, 1.2); public_.animer(temps, dt, o.batons > .5); decos[enFete]?.animer?.(temps);
      son.value = regie.son.value = approche(son.value, o.son, dt, o.son > son.value ? 9 : 3); onde.value.z += dt * .62; onde.value.w = Math.max(0, onde.value.w - dt * .5);
      for (const n in scenes) { const x = scenes[n]; if (!x.pret) continue; x.k = serre(x.k + (n === famille ? dt * .9 : -dt * 1.8)); x.g.visible = x.k > 0; if (x.g.visible) { const e = n === famille ? rebond(x.k) : x.k; x.g.position.y = (1 - e) * -9; x.anim?.(temps, dt, son.value); } }
    } };
}
/** Peint le globe avec la vraie carte du monde (projection de Miller, 172° O à 180° E, 59° S à 77° N) : on la redresse ligne par ligne, puis on colorie les terres selon la latitude. */
function carte(x, l, h, im) {
  const k = document.createElement('canvas'); k.width = l; k.height = h; const y = k.getContext('2d', { willReadFrequently: true }), mil = a => 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * a * Math.PI / 180)), H = mil(77), B = mil(-59), W = im.naturalWidth || 1600, S = im.naturalHeight || 752;
  for (let j = 0; j < h; j++) { const a = 90 - (j + .5) / h * 180; if (a < 77 && a > -59) y.drawImage(im, 0, (H - mil(a)) / (H - B) * S, W, Math.max(1, S / h * .7), l * 8 / 360, j, l * 352 / 360, 1); }
  const d = y.getImageData(0, 0, l, h), D = d.data, tons = [[78, [236, 244, 255]], [62, [150, 200, 150]], [46, [74, 178, 96]], [33, [140, 196, 92]], [22, [240, 206, 120]], [8, [92, 190, 84]], [0, [46, 164, 84]]]; for (let j = 0; j < h; j++) { const a = Math.abs(90 - (j + .5) / h * 180), i = tons.findIndex(t => a >= t[0]), A = tons[i], P = tons[i - 1] || A, u = P === A ? 0 : (a - A[0]) / (P[0] - A[0]); for (let q = 0; q < l; q++) { const o = (j * l + q) * 4, t = D[o + 3] ? serre((D[o] - 70) / 170) : 0; for (let c = 0; c < 3; c++) D[o + c] = A[1][c] + (P[1][c] - A[1][c]) * u; D[o + 3] = 255 * t; } }
  y.putImageData(d, 0, 0); x.save(); x.shadowColor = 'rgb(8 30 120/.55)'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.drawImage(k, 0, 0); x.restore(); x.fillStyle = '#F2F8FF'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 60; i++) x.lineTo(i / 60 * l, h * (.905 + .012 * Math.sin(i * 1.9) + .01 * Math.sin(i * .6))); x.lineTo(l, h); x.fill(); x.fillRect(0, 0, l, h * .035);
}
const matiereOr = () => vinyle('#FFC24A', .24, .85);
/* ---------- Les grands objets ---------- */
const X = 13.15, ZO = -6.2, or = matiereOr, pose = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, typeof m === 'string' ? vinyle(m) : m); o.position.set(x, y, z); g.add(o); return o; };
const deux = (g, f) => [-1, 1].map(s => { const c = new T.Group(); c.position.set(s * X, 0, ZO); c.rotation.y = -s * .38; c.scale.setScalar(.9); g.add(c); return f(c, s); });
const BESOINS = { concert: ['d-enceintes', 'd-note'], cinema: ['d-clap', 'd-camera'], theatre: ['d-rideau', 'd-rire', 'd-triste'], cahier: ['d-crayons'], monde: ['d-globe', 'd-montgolfiere'], foire: ['d-roue', 'd-fortune'] };
const OBJETS = {
  studio(g) { // deux buzzers géants
    const l = deux(g, (c, s) => { const b = forme('p-buzzer'), d = b.userData.parts.dome; c.add(b); return { d, s }; });
    return t => l.forEach(({ d, s }) => { d.position.y = 1.4 - .16 * Math.max(0, Math.sin(t * .7 + s)); });
  },
  concert(g) { // murs d'enceintes et notes
    const membranes = [], notes = [];
    deux(g, (c, s) => { const e = forme('d-enceintes'), p = e.userData.parts; e.scale.x = 1; c.add(e); for (const n in p) membranes.push({ m: p[n], x: p[n].position.x, z: p[n].position.z, k: n < 'm4' ? n === 'm0' || n === 'm2' ? 1 : .4 : .6, i: +n[1] + (s > 0 ? 2 : 0) }); for (let i = 0; i < 2; i++) { const n = forme('d-note'); c.add(n); notes.push({ n, i: i + s, s }); } });
    return (t, dt, son) => { membranes.forEach(({ m, z, k, i }) => { m.position.z = z + (.05 * Math.sin(t * 5.2 + i) + son * .2) * k; }); notes.forEach(({ n, i, s }) => { n.position.set(Math.sin(t * .4 + i * 2) * 1.1 - s * .4, 9.3 + Math.sin(t * .8 + i * 3) * .5 + (i % 2) * 1.5, .8 + i * .4); n.rotation.set(0, Math.sin(t * .6 + i) * .6, Math.sin(t * .9 + i) * .22); }); };
  },
  cinema(g) { // clap et caméra
    let clap, rot; deux(g, (c, s) => { const o = forme(s < 0 ? 'd-clap' : 'd-camera'), p = o.userData.parts; c.add(o); if (s < 0) clap = p.barre; else rot = [p.r0, p.r1]; });
    return t => { rot.forEach((b, i) => { b.rotation.z = -t * (.7 + i * .2); }); const k = (t % 6) / 6; clap.rotation.z = .42 * (k < .86 ? doux(serre(k * 3)) : 1 - serre((k - .86) * 22)); };
  },
  theatre(g) { // rideaux et masques
    const rid = [], masques = []; for (const s of [-1, 1]) { const m = forme('d-rideau'); m.position.set(s * 11.3, 0, -7.4); if (s > 0) m.scale.x = -1; g.add(m); rid.push({ m, s }); }
    deux(g, (c, s) => { const m = forme(s < 0 ? 'd-rire' : 'd-triste'); m.scale.setScalar(1.15); m.position.x = -s * .9; m.position.z = 2; c.add(m); masques.push({ m, s }); });
    return t => { rid.forEach(({ m, s }) => { m.rotation.y = Math.sin(t * .35 + s) * .03; }); masques.forEach(({ m, s }) => { m.position.y = 9.4 + Math.sin(t * .7 + s) * .28; m.rotation.set(Math.sin(t * .5) * .1, Math.sin(t * .6 + s) * .35, s * .12 + Math.sin(t * .43 + s) * .05); }); };
  },
  cahier(g) { // crayons, livres et lettres
    const l = []; deux(g, (c, s) => { const p = forme('d-crayons'); p.rotation.y = s > 0 ? .5 : 0; c.add(p); const m = mot(s < 0 ? 'A' : '?', { taille: 2.7, prof: .3, face: mat('#EFEBFF', { emissive: '#fff', emissiveIntensity: .05 }), cote: matiereOr() }); c.add(m); l.push({ m, s, p }); });
    return t => l.forEach(({ m, s }) => { m.position.set(-s * .2, 10.3 + Math.sin(t * .8 + s) * .3, .6); m.rotation.set(0, Math.sin(t * .55 + s * 2) * .55, Math.sin(t * .7) * .08); });
  },
  monde(g) { // globe et son avion, montgolfière
    const f = forme('d-globe'), av = f.userData.parts.avion, tex = toile(1024, 512, () => {}), boule = new T.Mesh(new T.SphereGeometry(2, 56, 36), new T.MeshStandardMaterial({ map: tex.t, roughness: .28, envMapIntensity: 1 })), axe = new T.Group(); axe.position.y = 4.1; axe.rotation.z = -.4; axe.add(boule); f.add(axe); f.position.set(-X, 0, ZO); f.rotation.y = .3; g.add(f);
    const im = new Image(), peindre = ok => tex.refaire((x, l, h) => { const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#5BB8FF'); d.addColorStop(.5, '#2470F0'); d.addColorStop(1, '#3F8FF5'); x.fillStyle = d; x.fillRect(0, 0, l, h); x.strokeStyle = 'rgb(255 255 255/.16)'; x.lineWidth = 1.5; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * l / 12, 0); x.lineTo(i * l / 12, h); if (i < 6) { x.moveTo(0, i * h / 6); x.lineTo(l, i * h / 6); } x.stroke(); } if (ok) carte(x, l, h, im); }); peindre(); im.onload = () => peindre(true); im.src = new URL('../img/cartes/monde.svg', import.meta.url);
    const ba = forme('d-montgolfiere'); g.add(ba);
    return t => { boule.rotation.y = t * .22; const a = t * .5; av.position.set(Math.cos(a) * 3.1, 4.3 + Math.sin(a * .7) * .9, Math.sin(a) * 3.1); av.rotation.set(-.28, -a - Math.PI / 2, Math.cos(a * .7) * .1, 'YXZ'); ba.position.set(X + Math.sin(t * .21) * .3, 7.4 + Math.sin(t * .5) * .45, ZO); ba.rotation.set(0, t * .12, Math.sin(t * .4) * .05); };
  },
  foire(g) { // grande roue et roue de la fortune
    const r = forme('d-roue'), p = r.userData.parts, f = forme('d-fortune'); r.position.set(-X, 5.6, ZO); r.rotation.y = .35; f.position.set(X, 5.4, ZO); f.rotation.y = -.35; g.add(r, f);
    return t => { p.tourne.rotation.z = t * .16; for (let i = 0; i < 8; i++) { const a = i * .7854 - t * .16; p['c' + i].position.set(Math.sin(a) * 3.1, Math.cos(a) * 3.1, 0); p['c' + i].rotation.z = Math.sin(t * 1.1 + i) * .07; } const k = t % 14, q = k < 9 ? 1 - (1 - k / 9) ** 3 : 1; f.userData.parts.disque.rotation.z = -(Math.floor(t / 14) + q) * 16.4934; }; // elle s'élance, ralentit, s'arrête, repart
  }
};
