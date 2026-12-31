// Décor « Néon » (le premier plateau, au choix du maître du jeu). Studio 3D : le public. Des spectateurs tous différents (peau, coiffure, vêtements, écharpe), rangés dans leurs gradins, qui applaudissent, sautent, font la ola et brandissent bâtons, téléphones et pancartes. Tout est calculé par la carte graphique.
import { annee } from './saison.js'; import * as T from '../vendor/three.mjs'; import { hasard, toile } from './studio-relief.js';
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n', EQ = 8, PAS = 1.05, HAUT = .82, RANG0 = 19.5, NR = 14, A0 = .36, A1 = 1.88;
const ALLEES = [.68, 1.06, 1.46], enAllee = (a, r) => ALLEES.some(x => Math.abs(a - x) * r < .62);

/** Un spectateur en pièces détachées : « pt » dit à quelle pièce appartient chaque point, le programme de dessin cache celles qu'il ne porte pas. De loin (fin faux), des formes plus simples suffisent. */
function silhouette(fin) {
  const l = [], p = (n, g) => { g.setAttribute('pt', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(n), 1)); l.push(g); return g; }, S = (r, a, b, ...o) => new T.SphereGeometry(r, fin ? Math.ceil(a * .85) : Math.ceil(a * .55), fin ? Math.ceil(b * .85) : Math.ceil(b * .6), ...o), an = (R, r) => new T.TorusGeometry(R, r, fin ? 5 : 3, fin ? 11 : 7).rotateX(1.5708), ca = (r, h, a, b) => new T.CapsuleGeometry(r, h, fin ? Math.min(a, 2) : 1, fin ? Math.ceil(b * .85) : Math.ceil(b * .6));
  p(0, ca(.25, .34, 3, 10)).translate(0, .42, 0);
  p(1, S(.25, 14, 10)).scale(1, .96, .96).translate(0, 1.03, 0);
  for (const n of [2, 3]) p(n, ca(.072, .28, 2, 6)).translate(0, -.17, 0); // les bras tournent autour de l'épaule
  p(4, S(.272, 12, 5, 0, 6.2832, 0, 1.45)).rotateX(-.42).translate(0, 1.045, -.012);
  p(5, S(.25, 10, 7)).scale(1.06, 1.12, .62).translate(0, .93, -.12);
  p(6, S(.135, 8, 6)).translate(0, 1.33, -.06);
  p(7, new T.ConeGeometry(.262, .42, fin ? 12 : 7, 3, true)).translate(0, 1.36, 0); // bonnet de Noël : la pointe retombe
  p(8, an(.245, .062)).translate(0, 1.16, 0); p(8, S(.085, 7, 5)).translate(.26, 1.42, 0);
  p(9, S(.278, 12, 4, 0, 6.2832, 0, 1.4)).translate(0, 1.075, 0); p(9, new T.CylinderGeometry(.2, .2, .03, fin ? 10 : 5, 1, false, -1.3, 2.6)).scale(1, 1, 1.25).translate(0, 1.13, .19); // casquette
  p(10, an(.2, .078)).translate(0, .8, .01); p(10, new T.BoxGeometry(.13, .32, .05)).translate(.1, .64, .235);
  p(11, ca(.05, .5, 1, 5)).translate(0, -.6, 0); // bâton lumineux, dans la main droite
  p(12, new T.BoxGeometry(.19, .32, .03)).translate(0, -.5, .02); // téléphone
  return T.mergeGeometries(l);
}
const COMMUN = `uniform float t,joie,nb,son,batons,noel,an;uniform vec2 ola;uniform float fete[8];uniform vec3 eqc[8];uniform vec3 cb,cd;
float al(float s){return fract(sin(instanceMatrix[3].x*12.9+instanceMatrix[3].z*78.2+s)*43758.5);}
float ang(){return atan(instanceMatrix[3].x,-instanceMatrix[3].z);}
int bloc(){return int(mod(floor((ang()+1.9)*5.6+.5),max(1.,nb)));}
float elan(int b){return nb<.5?joie:max(joie,fete[b]);}
float vague(){float d=ang()-ola.x;return exp(-d*d*16.)*ola.y;}
float saut(float k,float e){return abs(sin(t*(3.6+k*1.6)+k*20.))*.36*e*step(.12,k)+sin(t*.9+k*30.)*.02+son*.12*abs(sin(t*3.1+k*2.));}`;

export function creerPublic(monde, u, ajoute) {
  const { t, son, coul } = u, foule = { t, son, joie: { value: 0 }, eqc: { value: Array.from({ length: EQ }, () => new T.Color('#4A37C8')) }, fete: { value: new Float32Array(EQ) }, nb: { value: 0 }, batons: { value: .35 }, noel: u.noel, an: u.an, ola: { value: new T.Vector2(-3, 0) }, ...coul }, O = new T.Object3D();
  /* ---------- Les gradins : nez de marche lumineux, escaliers, bandeaux de lumière ---------- */
  const gr = []; for (let i = 0; i < NR; i++) gr.push(new T.Vector2(RANG0 + i * PAS, i * HAUT), new T.Vector2(RANG0 + i * PAS, (i + 1) * HAUT)); gr.push(new T.Vector2(RANG0 + NR * PAS, NR * HAUT));
  const arc = 'varying vec3 v;varying vec2 w;void main(){v=position;w=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', al = ALLEES.map(x => x.toFixed(2));
  ajoute(new T.LatheGeometry(gr, 96, Math.PI - 1.95, 3.9), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t, ...coul }, vertexShader: arc, fragmentShader: `varying vec3 v;varying vec2 w;uniform float t;uniform vec3 ca,cb,cc,cd;void main(){float f=fract(v.y/${HAUT}+.001),r=length(v.xz),a=abs(atan(v.x,-v.z)),q=fract((r-${RANG0})/${PAS});vec3 c=ca*.34+vec3(.010,.006,.03);
 float d=min(min(abs(a-${al[0]}),abs(a-${al[1]})),abs(a-${al[2]}))*r,esc=smoothstep(.66,.56,d);float nez=smoothstep(.80,.93,f)*smoothstep(1.,.975,f);
 c+=mix(cb,cc,.35)*nez*(.75+.35*sin(a*7.-t*.6+v.y*.5));c=mix(c,cb*.30+cc*.16+vec3(.05)+cc*nez*1.2,esc);c+=cc*esc*smoothstep(.10,.03,abs(d-.6))*.35;
 c*=smoothstep(38.,20.,r)*.75+.25;gl_FragColor=vec4(c,1.);${FIN}}` }));
  // le muret devant le premier rang, où courent les couleurs des équipes
  ajoute(new T.CylinderGeometry(18.95, 18.95, 1, 96, 1, true, Math.PI - 1.9, 3.8), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t, son, nb: foule.nb, eqc: foule.eqc, ...coul }, vertexShader: arc, fragmentShader: `varying vec3 v;varying vec2 w;uniform float t,son,nb;uniform vec3 eqc[8];uniform vec3 ca,cb,cc;void main(){float a=atan(v.x,-v.z),x=a*18.95;int b=int(mod(floor((a+1.9)*5.6+.5),max(1.,nb)));vec3 e=nb<.5?cb:eqc[b];float s=a<0.?-1.:1.;float h=abs(w.y-.5)*1.1;float ch=smoothstep(.42,.5,abs(fract(x*.55*s-h-t*.22)-.5)*2.)*smoothstep(1.,.92,abs(fract(x*.55*s-h-t*.22)-.5)*2.);float bo=smoothstep(.10,.05,abs(w.y-.93))+smoothstep(.08,.04,abs(w.y-.06));vec3 c=ca*.35+e*(.16+ch*(.55+son*.5))*step(.14,w.y)*step(w.y,.84)+mix(e,vec3(1.),.4)*bo*.9;gl_FragColor=vec4(c,1.);${FIN}}` }), 0, .5, 0);
  // le bandeau qui défile tout en haut de la salle
  const bandeau = (x, l, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, l, h); x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '84px Bagel'; x.fillText('Le grand Quizz', l * .25, h * .53); x.fillText(u.noel.value ? 'Joyeuses fêtes' : u.an.value ? 'Bonne année !' : 'Faites du bruit !', l * .75, h * .53); x.font = '70px Brico'; for (const k of [0, .5, 1]) x.fillText('★', l * k, h * .55); }, bt = toile(2048, 128, bandeau); bt.t.wrapS = T.RepeatWrapping;
  ajoute(new T.CylinderGeometry(34.3, 34.3, 1.7, 96, 1, true, Math.PI - 1.95, 3.9), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t, im: { value: bt.t }, ...coul }, vertexShader: arc, fragmentShader: `varying vec3 v;varying vec2 w;uniform float t;uniform sampler2D im;uniform vec3 ca,cb,cc,cd;void main(){float a=atan(v.x,-v.z);float m=texture2D(im,vec2(a*1.27-t*.012,(w.y-.5)*1.25+.5)).r;float bo=smoothstep(.07,.03,abs(w.y-.95))+smoothstep(.07,.03,abs(w.y-.05));vec3 c=mix(ca*.5,cb*.42,.5+.5*sin(a*3.+t*.2));c=mix(c,mix(vec3(1.),cc,.25)*1.05,m)+cd*bo*.8;gl_FragColor=vec4(c*.8,1.);${FIN}}` }), 0, 12.75, 0);
  /* ---------- Les places ---------- */
  const places = []; for (let g = 0; g < NR; g++) { const r = RANG0 + (g + .55) * PAS; for (const s of [-1, 1]) for (let a = A0 + (g % 2) * .4 / r; a < A1; a += .8 / r) { const i = places.length + (s > 0 ? .3 : .7) + g * 91; if (enAllee(a, r) || hasard(i * 1.7) < (a < 1.3 ? .05 : .4)) continue; places.push({ g, a: s * (a + (hasard(i) - .5) * .1 / r), r, i }); } }
  // Quand l'appareil peine, on retire du monde en partant de la fin : les tribunes s'éclaircissent partout, sans jamais laisser un côté vide.
  const rang = p => p.g < 9 && Math.abs(p.a) < .95 ? hasard(p.i * 2.9) * .5 : hasard(p.i * 2.9);
  places.sort((x, y) => rang(x) - rang(y)); const N = places.length, role = new Float32Array(N), pan = [];
  places.forEach((p, k) => { const h = hasard(p.i * 5.3); role[k] = h < .2 ? 1 : h < .29 ? 2 : h < .315 && p.g < 9 && p.a * p.a < 1.7 && !pan.some(q => Math.abs(q.a - p.a) * p.r < 2.6 && Math.abs(q.g - p.g) < 2) ? (pan.push(p), 3) : 0; });
  const poser = p => { O.position.set(Math.sin(p.a) * p.r, (p.g + 1) * HAUT - .06, -Math.cos(p.a) * p.r); O.rotation.set(0, Math.atan2(-O.position.x, -O.position.z), 0); O.scale.setScalar(.92 + hasard(p.i * 7) * .2); O.updateMatrix(); return O.matrix; };
  const mat = new T.ShaderMaterial({ uniforms: foule, vertexShader: `attribute float pt,role;varying vec3 n,ce,vt,vw;varying float r,g,q,cri,ha;${COMMUN}
void main(){float k=al(0.),h=al(5.),A=al(7.),H=al(6.);int b=bloc();float e=elan(b),va=vague();vec3 p=position,m=normal;q=pt;g=al(3.);ha=al(11.);
 bool main1=pt==11.||pt==12.;bool bras=pt==2.||pt==3.||main1;float cote=pt==2.?-1.:1.;
 float tient=(role==1.||role==2.)?smoothstep(.12,.4,batons+e*.5):0.;float ft=max(noel,an);bool chapeau=H<mix(.12,.36,ft);bool santa=chapeau&&ft>.5;
 bool cache=pt==4.&&h<.07||pt==5.&&(h<.5||h>.82)||pt==6.&&(h<.82||h>.94||chapeau)||(pt==7.||pt==8.)&&!santa||pt==9.&&(!chapeau||santa)||pt==10.&&al(8.)>mix(.34,.55,ft)||pt==11.&&(role!=1.||tient<.05)||pt==12.&&(role!=2.||tient<.05);
 if(pt==4.&&h>.94){p=(p-vec3(0.,1.04,0.))*1.24+vec3(0.,1.07,-.03);}
 if(pt==7.&&an<.5){float y=(p.y-1.15)/.42;p.x+=y*y*.26;p.y-=y*y*.12;}
 vt=(p-vec3(0.,1.03,0.))/.25;
 if(bras){float leve=max(max(smoothstep(.22,.75,e)*step(.36,A),va),smoothstep(.55,.9,sin(t*.23+k*40.))*step(.93,A)*step(0.,cote));if(role==3.)leve=1.;
  float clap=max(smoothstep(.02,.16,e),step(A,.4)*smoothstep(.30,.5,son))*(1.-leve);
  float az=mix(.26+.05*sin(t*.8+k*30.),2.62+.3*sin(t*(4.2+k*2.)+k*20.+cote),leve),ax=1.32*clap,ay=clap*(.34+.24*sin(t*(8.5+k)+k*9.));az*=1.-clap*.8;
  if(role==3.){az=2.72+.05*sin(t*1.1+k*9.);}
  if(cote>0.&&tient>0.){az=mix(az,2.75+.34*sin(t*1.5+instanceMatrix[3].x*.22)*(role==1.?1.:.25),tient);ax*=1.-tient;ay*=1.-tient;}
  float c=cos(ax),s=sin(ax);p.yz=vec2(p.y*c+p.z*s,-p.y*s+p.z*c);m.yz=vec2(m.y*c+m.z*s,-m.y*s+m.z*c);
  c=cos(ay);s=sin(ay)*cote;p.xz=vec2(p.x*c-p.z*s,p.x*s+p.z*c);m.xz=vec2(m.x*c-m.z*s,m.x*s+m.z*c);
  c=cos(az);s=sin(az)*cote;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);m.xy=vec2(m.x*c-m.y*s,m.x*s+m.y*c);p+=vec3(cote*.235,.71,0.);}
 else if(pt==1.||pt>=4.&&pt<=9.){float a=sin(t*.31+k*40.)*.32+sin(t*.13+k*9.)*.2,c=cos(a),s=sin(a);p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);m.xz=vec2(m.x*c+m.z*s,-m.x*s+m.z*c);p.y+=.012*sin(t*2.1+k*30.);}
 if(cache)p=vec3(0.,.4,0.);
 vec4 o=instanceMatrix*vec4(p,1.);o.y+=saut(k,e)+va*.42;float bal=sin(t*1.55+instanceMatrix[3].x*.3+instanceMatrix[3].y*.4)*(.035+son*.12);o.x+=bal*p.y;cri=max(smoothstep(.15,.6,e),va)*step(.25,h);
 ce=nb<.5?cb:eqc[b];vw=o.xyz;r=length(o.xz);n=normalize(mat3(instanceMatrix)*m);gl_Position=projectionMatrix*modelViewMatrix*o;}`, fragmentShader: `varying vec3 n,ce,vt,vw;varying float r,g,q,cri,ha;uniform float t,son,an;uniform vec3 ca,cb,cc,cd;
vec3 pal(float x){return x<.2?vec3(.80,.76,.70):x<.4?vec3(.035,.05,.17):x<.6?vec3(.75,.42,.05):x<.8?vec3(.03,.30,.32):vec3(.36,.30,.55);}
void main(){vec3 L=normalize(vec3(-vw.x*.75,9.-vw.y*.35,-vw.z*.55+3.));float d=max(0.,dot(n,L));vec3 b;float lum=0.;
 vec3 peau=ha<.22?vec3(.90,.60,.44):ha<.45?vec3(.80,.47,.31):ha<.65?vec3(.58,.31,.17):ha<.83?vec3(.33,.165,.085):vec3(.17,.08,.045);
 float f=fract(g*13.7);vec3 hair=f<.3?vec3(.045,.028,.022):f<.52?vec3(.16,.07,.03):f<.68?vec3(.62,.36,.10):f<.8?vec3(.42,.10,.03):f<.92?vec3(.45,.43,.46):mix(cd,vec3(.9,.3,.6),.5)*.7;
 vec3 hab=g<.62?ce*(.42+.5*fract(g*7.1)):pal(fract(g*9.3));if(fract(g*5.7)>.72)hab=mix(hab,vec3(.8),step(0.,sin(vt.y*15.))*.75);
 if(q<.5)b=hab;else if(q<1.5){b=peau;if(vt.z>0.){float x=abs(vt.x);float cl=step(.975,fract(t*.19+g*9.));vec2 o=vec2(x-.36,vt.y-.04)/vec2(.115,mix(.17,.03,cl));b=mix(b,vec3(.025,.012,.03),smoothstep(1.15,.85,length(o)));b+=vec3(.7)*smoothstep(.05,.03,length(vec2(vt.x-sign(vt.x)*.33,vt.y-.11)))*(1.-cl);
  b=mix(b,vec3(.85,.20,.17),.42*smoothstep(.17,.06,length(vec2(x-.60,vt.y+.18))));vec2 bo=vec2(vt.x,vt.y+.40)/vec2(.24,.20);float so=smoothstep(.055,.03,abs(vt.y+.40-vt.x*vt.x*1.5))*step(x,.25);b=mix(b,vec3(.18,.02,.03),mix(so*.9,smoothstep(1.1,.9,length(bo)),cri));b=mix(b,vec3(.95),cri*smoothstep(1.,.85,length(bo))*step(-.33,vt.y));}}
 else if(q<3.5)b=mix(hab,peau,step(vt.y,-5.1));else if(q<6.5)b=hair;else if(q<7.5)b=an>.5?mix(fract(g*17.3)<.5?vec3(.95,.55,.10):fract(g*17.3)<.75?vec3(.85,.10,.35):vec3(.20,.16,.75),vec3(.95,.88,.75),step(.35,sin(vt.y*9.+atan(vt.x,vt.z)*1.))):vec3(.72,.035,.05);else if(q<8.5)b=an>.5?vec3(1.,.72,.22):vec3(.92);else if(q<9.5)b=mix(ce,cd,.3)*.8;else if(q<10.5)b=mix(ce,vec3(.9),step(0.,sin(atan(vt.x,vt.z)*7.+step(vt.y,-1.2)*vt.y*16.)));else if(q<11.5){b=mix(ce,vec3(1.),.4);lum=1.35;}else{b=mix(vec3(.55,.8,1.),vec3(1.,.75,.95),.5+.5*sin(t*.7+g*30.));lum=.95;}
 float ro=pow(max(0.,n.y*.7+.3),2.5);float nappe=.5+.5*sin(atan(vw.x,-vw.z)*4.-t*.33+vw.y*.18);
 vec3 c=b*(.30+d*.95)*mix(vec3(1.),cc*1.3+.25,.24)*(.86+.30*nappe+son*.25)+mix(cb,cc,.4)*ro*.24;c=mix(c,b*lum,step(.01,lum));c*=smoothstep(39.,20.,r)*.62+.38;gl_FragColor=vec4(c,1.);${FIN}}` });
  const formes = [], blocs = [true, false].map(fin => { const l = places.map((p, k) => k).filter(k => places[k].g < 3 === fin), geo = silhouette(fin), m = new T.InstancedMesh(geo, mat, l.length), simple = fin ? silhouette(false) : geo; formes.push([geo, simple]); for (const g of new Set([geo, simple])) g.setAttribute('role', new (m.instanceMatrix.constructor)(new Float32Array(l.map(k => role[k])), 1)); l.forEach((k, i) => m.setMatrixAt(i, poser(places[k]))); m.frustumCulled = false; monde.add(m); return m; });
  /* ---------- Les pancartes ---------- */
  const mots = () => u.an.value ? ['ALLEZ !', 'BRAVO', '★ ★ ★', 'ON EST LÀ', 'SANTÉ !', '♥ ♥ ♥', 'BONNE ANNÉE', String(annee())] : u.noel.value ? ['ALLEZ !', 'BRAVO', '★ ★ ★', 'ON EST LÀ', 'HO HO HO', '♥ ♥ ♥', 'JOYEUX NOËL', 'TROP FORTS'] : ['ALLEZ !', 'BRAVO', '★ ★ ★', 'ON EST LÀ', 'GO GO GO', '♥ ♥ ♥', 'OLÉ', 'TROP FORTS'], dessinM = x => mots().forEach((m, i) => { const X0 = (i % 2) * 512, Y0 = (i >> 1) * 160, F = [['#FBF8FF', '#16103A'], ['#FFC61A', '#16103A'], ['#FF5F9E', '#fff'], ['#FBF8FF', '#E5342B']][(i * 3 + (i >> 2)) % 4]; x.fillStyle = F[0]; x.fillRect(X0, Y0, 512, 160); x.strokeStyle = F[1]; x.lineWidth = 9; x.strokeRect(X0 + 13, Y0 + 13, 486, 134); x.fillStyle = F[1]; x.font = '82px Bagel'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(m, X0 + 256, Y0 + 85, 440); }), pt = toile(1024, 640, dessinM), pg = new T.PlaneGeometry(1.9, .6); pg.translate(0, 1.62, .12);
  const pancartes = new T.InstancedMesh(pg, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...foule, im: { value: pt.t } }, vertexShader: `varying vec2 u;varying float r;${COMMUN}void main(){float k=al(0.);int b=bloc();float e=elan(b),q=floor(al(3.)*8.);u=(uv+vec2(mod(q,2.),3.-floor(q/2.)))*vec2(.5,.25);vec3 p=position;float a=sin(t*1.1+k*9.)*.07;p.y-=.7;p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;p.y+=.7;vec4 o=instanceMatrix*vec4(p,1.);o.y+=saut(k,e)+vague()*.42;r=length(o.xz);gl_Position=projectionMatrix*modelViewMatrix*o;}`, fragmentShader: `varying vec2 u;varying float r;uniform sampler2D im;uniform vec3 cc;void main(){vec3 c=texture2D(im,u).rgb;gl_FragColor=vec4(c*(.62+cc*.12)*(smoothstep(39.,20.,r)*.6+.4),1.);${FIN}}` }), pan.length);
  pan.forEach((p, i) => pancartes.setMatrixAt(i, poser(p))); pancartes.frustumCulled = false; monde.add(pancartes);
  let prochaine = 9, front = 9, force = 0;
  return { foule, objets: [...blocs, pancartes],
    /** Sur un écran moins costaud, les spectateurs du fond laissent leur place. */
    remplir(k, fin = true) { blocs.forEach((m, i) => { m.count = Math.round(m.instanceMatrix.count * k); m.geometry = formes[i][fin ? 0 : 1]; }); },
    /** Les décorations changent : on repeint les pancartes et le bandeau. */
    repeindre() { bt.refaire(bandeau); pt.refaire(dessinM); },
    ola() { if (front > 2.3) front = -2.3; },
    animer(temps, dt, festif) { // de temps en temps, une ola traverse les gradins
      if (temps > prochaine) { prochaine = temps + (festif ? 16 : 38) + hasard(temps) * 12; front = -2.3; } front = Math.min(9, front + dt * 1.05); force += ((front < 2.3 ? 1 : 0) - force) * Math.min(1, dt * 5); foule.ola.value.set(front, force);
    } };
}
