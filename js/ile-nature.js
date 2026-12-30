// L'Île aux Couronnes en 3D : le sol, la mer et le ciel. Tout est peint par la carte graphique, au pixel près, à partir de deux petits fichiers écrits par tools/blender/ile_carte.py.
import * as T from '../vendor/three.mjs'; import { matiereNeuve } from './formes3d.js'; import { TIRAGE } from './mascottes.js'; import { VOLCAN, LARGE } from './ile-carte.js';
const adresse = f => new URL(`../${f}?${TIRAGE}`, import.meta.url).href, HORIZON = [.70, .89, .98];
const BRUIT = `float hz(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
  float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}`;
const V2 = (a, b) => `vec2(${a.toFixed(2)},${b.toFixed(2)})`, CARTE = V2(...LARGE);

export async function creerNature(S) {
  const [b, img] = await Promise.all([fetch(adresse('modeles/ile-sol.bin')).then(r => { if (!r.ok) throw Error('ile-sol'); return r.arrayBuffer(); }), new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = adresse('img/ile-champ.webp'); })]);
  const champ = new T.Texture(img); champ.colorSpace = ''; champ.flipY = false; champ.generateMipmaps = false; champ.minFilter = T.LinearFilter; champ.needsUpdate = true;
  const [nx, nz] = new Uint16Array(b, 0, 2), n = nx * nz, H = new Uint16Array(b, 4, n), O = new Uint8Array(b, 4 + n * 2), pas = .4, X0 = -(nx - 1) * pas / 2, Z0 = -(nz - 1) * pas / 2, haut = new Float32Array(n); for (let i = 0; i < n; i++) haut[i] = H[i] / 65535 * 24 - 4;
  /** La hauteur du sol en un point. */
  const sol = (x, z) => { const u = Math.min(nx - 1.001, Math.max(0, (x - X0) / pas)), v = Math.min(nz - 1.001, Math.max(0, (z - Z0) / pas)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * nx + i; return (haut[k] * (1 - f) + haut[k + 1] * f) * (1 - g) + (haut[k + nx] * (1 - f) + haut[k + nx + 1] * f) * g; };
  // le sol, en quatre morceaux pour ne dessiner que ce qu'on voit
  const U = { champ: { value: champ }, feu: { value: 1 }, coule: { value: 0 }, t: { value: 0 }, eau: { value: 0 } }, terre = matiereNeuve('D'); terre.roughness = .8; terre.envMapIntensity = .45;
  terre.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 zone;varying vec4 zW;varying vec3 pM;varying float nM;').replace('#include <begin_vertex>', '#include <begin_vertex>\npM=position;nM=normal.y;zW=zone;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 zW;varying vec3 pM;varying float nM;uniform sampler2D champ;uniform float feu,coule,t,eau;${BRUIT}
      vec3 pave(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hz(i+g),hz(i+g+17.))*.6+.2;float d=length(g+o-f);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(b-a,hz(id+3.),a);}`)
      .replace('#include <color_fragment>', `vec2 q=pM.xz;vec3 ch=texture2D(champ,q/${CARTE}+.5).rgb;float dP=ch.g*5.,bd=ch.b*8.,bA=br(q*.32),bB=br(q*1.3+7.),bC=br(q*5.),fe=smoothstep(.35,.65,zW.x+(bB-.5)*.25),vo=smoothstep(.35,.65,zW.y+(bB-.5)*.3),ju=smoothstep(.35,.65,zW.z+(bB-.5)*.3),vi=smoothstep(.4,.6,zW.w+(bB-.5)*.1);
      vec2 vv=q-${V2(VOLCAN[0], VOLCAN[1])};float rv=length(vv),an=atan(vv.y,vv.x);
      // l'herbe, tondue en larges bandes
      float bande=smoothstep(.46,.54,abs(fract((q.x*.8+q.y*.45)*.155)-.5)*2.),fin=.9+.2*bC;vec3 herbe=mix(vec3(.105,.42,.035),vec3(.225,.60,.055),smoothstep(.2,.8,bA*.6+bB*.4)*.55+bande*.45);
      herbe=mix(herbe,mix(vec3(.04,.25,.05),vec3(.10,.42,.06),bA*.5+bB*.5),ju);herbe=mix(herbe,mix(vec3(.13,.50,.12),vec3(.24,.66,.17),bande),fe*.8);vec3 cendre=mix(vec3(.17,.095,.09),vec3(.31,.19,.17),bA*.4+bB*.6);herbe=mix(herbe,cendre,vo);herbe*=fin;
      // la roche des falaises, en couches
      float couche=smoothstep(.0,.5,abs(-.5+fract(pM.y*.42+bA*1.6+bB*.3)));vec3 roche=mix(vec3(.36,.20,.115),vec3(.60,.38,.22),couche)*(.82+.36*bC);roche=mix(roche,mix(vec3(.13,.13,.11),vec3(.27,.26,.20),couche)*(.8+.4*bC),ju);roche=mix(roche,mix(vec3(.15,.07,.07),vec3(.30,.155,.135),couche)*(.8+.45*bC),vo);
      // le sable, plus foncé au bord de l'eau
      vec3 sable=mix(vec3(.80,.60,.31),vec3(.93,.77,.48),bB*.6+bA*.4)*(.95+.1*bC);sable=mix(sable,sable*vec3(.6,.56,.5),vo*.8);sable*=mix(vec3(.60,.55,.50),vec3(1.),smoothstep(eau+.05,eau+.38,pM.y+(bB-.5)*.1));
      float mS=smoothstep(2.5,2.0,bd+(bA-.5)*1.4+(bB-.5)*.5)*smoothstep(1.75,1.35,pM.y+(bB-.5)*.3)*(1.-ju*.5),pente=smoothstep(.80,.70,nM+(bB-.5)*.09);vec3 cs=mix(herbe,sable,max(mS,step(pM.y,.1)));
      cs=mix(cs*mix(1.,.72,smoothstep(.9,.8,nM)),roche,pente);
      // les chemins : un revêtement par région, une bordure nette
      float bo=dP+(bB-.5)*mix(.10,.35,ju),ch1=smoothstep(1.66,1.60,bo),bord=smoothstep(1.92,1.86,bo)-ch1;vec3 pv=pave(q*1.05),pa=mix(vec3(.86,.68,.40),vec3(.95,.80,.53),bB)*(.95+.1*bC);
      vec2 dl=vec2(q.x+q.y,q.x-q.y)*.52;vec2 dj=abs(fract(dl)-.5);float jo=smoothstep(.47,.44,max(dj.x,dj.y));vec3 dalle=mix(vec3(.97,.45,.62),vec3(1.,.86,.60),mod(floor(dl.x)+floor(dl.y),2.))*mix(.78,1.,jo);
      vec3 galet=mix(vec3(.56,.44,.32),mix(vec3(.80,.66,.47),vec3(.93,.82,.64),pv.y),smoothstep(.04,.14,pv.x));vec3 lave0=mix(vec3(.055,.035,.045),mix(vec3(.17,.12,.135),vec3(.25,.185,.19),pv.y),smoothstep(.05,.16,pv.x));vec3 terreb=mix(vec3(.34,.19,.085),vec3(.52,.32,.15),bB*.7+bC*.3);
      pa=mix(pa,galet,vi);pa=mix(pa,terreb,ju);pa=mix(pa,dalle,fe);pa=mix(pa,lave0,vo);vec3 pb=mix(mix(mix(vec3(.98,.90,.72),vec3(.70,.56,.40),vi*.6),vec3(.24,.15,.07),ju),vec3(1.,.95,.88),fe);pb=mix(pb,vec3(.10,.06,.075),vo);
      float plat=1.-pente*.7,ici=step(.35,pM.y)*plat;cs*=1.-.28*smoothstep(2.7,1.9,bo)*ici;cs=mix(cs,pb,bord*ici);cs=mix(cs,pa,ch1*ici);
      // le volcan : la coulée, le cratère, et le chemin quand il entre en éruption
      float f1=abs(sin(an*2.+.5+sin(rv*.75)*.34)),lv=smoothstep(.13,.05,f1/max(.7,rv*.36)-.012*(8.-rv))*smoothstep(9.8,6.5,rv+(bB-.5)*2.)*smoothstep(-.35,.2,sin(an+.3));lv=max(lv,smoothstep(2.35,2.1,rv+(bC-.5)*.2));float cr=smoothstep(.10,.03,pv.x)*vo*ch1*.55*smoothstep(16.,9.,rv);
      float gl=smoothstep(2.1,1.5,dP+(bB-.5)*.8)*step(vv.y,-1.)*smoothstep(12.5,10.5,rv)*vo*smoothstep(0.,.5,coule*1.6-br(q*.5)*.6);float brul=max(max(lv,cr),gl);cs=mix(cs,vec3(.05,.03,.03),smoothstep(3.6,2.2,rv)*.7);
      vec2 co=vec2(an*3.,rv*1.3-t*.35);if(gl>.01)co=q*.9+vec2(t*.18,t*.1);float ma=br(co)*.6+br(co*2.3+5.)*.4;vec3 lavec=mix(vec3(1.4,.16,.01),vec3(2.2,1.05,.10),smoothstep(.35,.75,ma));cs=mix(cs,vec3(.4,.05,.01),brul);diffuseColor.rgb*=cs;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lavec*brul*feu;');
  };
  const DX = 4, DZ = 2; for (let a = 0; a < DX; a++) for (let c = 0; c < DZ; c++) {
    const i0 = Math.floor(a * (nx - 1) / DX), i1 = Math.floor((a + 1) * (nx - 1) / DX), j0 = Math.floor(c * (nz - 1) / DZ), j1 = Math.floor((c + 1) * (nz - 1) / DZ), w = i1 - i0 + 1, h = j1 - j0 + 1, P = new Float32Array(w * h * 3), N = new Float32Array(w * h * 3), C = new Float32Array(w * h * 3), Z = new Uint8Array(w * h * 4), I = []; let k = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++, k++) {
      const g = j * nx + i, y = haut[g], gx = (haut[i < nx - 1 ? g + 1 : g] - haut[i ? g - 1 : g]) / (2 * pas), gz = (haut[j < nz - 1 ? g + nx : g] - haut[j ? g - nx : g]) / (2 * pas), l = 1 / Math.hypot(gx, 1, gz), ao = (O[g] / 255) ** 1.35; P.set([X0 + i * pas, y, Z0 + j * pas], k * 3); N.set([-gx * l, l, -gz * l], k * 3); C.fill(ao, k * 3, k * 3 + 3); for (let q = 0; q < 4; q++) Z[k * 4 + q] = O[n * (q + 1) + g];
      if (i < i1 && j < j1 && Math.max(y, haut[g + 1], haut[g + nx], haut[g + nx + 1]) > -1.9) { const d = Math.abs(y - haut[g + nx + 1]) < Math.abs(haut[g + 1] - haut[g + nx]); d ? I.push(k, k + w, k + w + 1, k, k + w + 1, k + 1) : I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    }
    if (!I.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('zone', new T.BufferAttribute(Z, 4, true)); g.setIndex(I); const m = new T.Mesh(g, terre); m.castShadow = m.receiveShadow = true; S.add(m);
  }
  // le fond de la mer, loin de l'île
  const fond = new T.Mesh(new T.CircleGeometry(420, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0E6FB4', fog: false })); fond.position.y = -3.2; S.add(fond);

  /* La mer : transparente au bord, la profondeur donne la couleur et l'écume */
  const UM = { champ: U.champ, t: U.t, niveau: U.eau, hor: { value: new T.Vector3(...HORIZON) }, sol: { value: new T.Vector3(-.45, .78, .43).normalize() } }, mer = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: UM, vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: `varying vec3 p;uniform float t,niveau;uniform sampler2D champ;uniform vec3 hor,sol;${BRUIT}
    float on(vec2 q){return br(q*.55+vec2(t*.10,t*.06))*.55+br(q*1.25-vec2(t*.13,-t*.09))*.3+br(q*2.9+vec2(-t*.2,t*.16))*.15;}
    void main(){vec2 q=p.xz,u=q/${CARTE}+.5;float dans=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.),h=mix(-3.,texture2D(champ,clamp(u,.002,.998)).r*6.-3.,dans),d=niveau-h,loin=length(p-cameraPosition),o=on(q);
    float pr=smoothstep(.0,3.,d+(o-.5)*.35);vec3 c=mix(vec3(.24,.86,.80),vec3(.035,.58,.80),smoothstep(0.,.55,pr));c=mix(c,vec3(.012,.30,.66),smoothstep(.55,1.,pr)*smoothstep(26.,62.,length(q*vec2(.8,1.15))));
    float e=.12;vec3 n=normalize(vec3((o-on(q+vec2(e,0.)))*1.5,1.,(o-on(q+vec2(0.,e)))*1.5));n=normalize(mix(vec3(0.,1.,0.),n,smoothstep(150.,20.,loin)));vec3 v=normalize(cameraPosition-p);float fr=pow(1.-max(0.,dot(n,v)),4.);
    c+=vec3(.16,.2,.18)*smoothstep(.60,.80,o)*smoothstep(130.,25.,loin);c=mix(c,vec3(.55,.83,.98),fr*.65);c+=vec3(1.,.95,.8)*pow(max(0.,dot(reflect(-sol,n),v)),140.)*.8*smoothstep(160.,40.,loin);
    float b2=br(q*1.6+t*.2),ec=smoothstep(.17,.06,d+(b2-.5)*.16),x=d*1.15-t*.22+(b2-.5)*.35,li=smoothstep(.10,.03,abs(fract(x)-.5))*smoothstep(1.5,.25,d)*step(.02,d)*.55;ec=max(ec,li*smoothstep(.25,.55,b2+.1));c=mix(c,vec3(.97,1.,1.),ec);
    float a=max(ec,mix(.42,.96,smoothstep(.0,1.7,d)));a=max(a,fr*.9);float br0=smoothstep(110.,330.,loin);c=mix(c,hor,br0);gl_FragColor=vec4(c,mix(a,1.,br0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }), eau = new T.Mesh(new T.CircleGeometry(410, 56).rotateX(-Math.PI / 2), mer); eau.renderOrder = 1; S.add(eau);

  /* Le ciel */
  const ciel = new T.Mesh(new T.SphereGeometry(430, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: { t: U.t, hor: UM.hor }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float t;uniform vec3 hor;${BRUIT}
    float fb(vec2 p){return br(p)*.5+br(p*2.1+3.)*.27+br(p*4.3+9.)*.15+br(p*8.7)*.08;}
    void main(){vec3 n=normalize(d);float h=n.y;vec3 c=mix(hor,vec3(.24,.62,.96),smoothstep(0.,.30,h));c=mix(c,vec3(.06,.34,.83),smoothstep(.25,.95,h));
    if(h>.0){vec2 p=n.xz/(h+.16)*1.5+vec2(t*.006,0.);float f=fb(p),m=smoothstep(.50,.68,f)*smoothstep(.02,.16,h);float s=fb(p+vec2(-.10,.10));vec3 nu=mix(vec3(1.,1.,1.),vec3(.72,.84,.95),smoothstep(.0,.16,s-f+.10));c=mix(c,nu,m*.9);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); ciel.renderOrder = -5; ciel.frustumCulled = false; S.add(ciel); S.fog = new T.Fog(new T.Color(...HORIZON), 95, 330);
  return { U, sol, eau, ciel, soleil: UM.sol.value };
}
