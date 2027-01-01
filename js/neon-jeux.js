// Décor « Néon » (le premier plateau, au choix du maître du jeu). Studio 3D : ce qu'on montre pour chaque jeu. Le contenu garde sa mise en page dans la page (js/ui.js, css/tele.css) ; ici, chaque élément reçoit son volume, posé exactement derrière ou à la place de son double plat.
import * as T from '../vendor/three.mjs'; import PAYS from '../data/pays.js'; import { creerMascotte, vinyle } from './mascottes3d.js'; import { lireTenue } from './mascottes.js'; import { MUR } from './neon-salle.js';
import { mot, mat, plaque, ecrivable, serre, rebond, doux, approche, hasard, toile, jeter, icone, retourner } from './studio-relief.js'; import { icoTheme } from './ui.js'; import { objetEpreuve } from './formes3d.js';
export const ZP = MUR.z + 1.05; // le plan où se posent les textes et la face avant des plaques
const BLOCS = '.etiq,.lettres>span,.p-bac .l-bac,.p-bac li,.tuile,.puces span,.indices li,.reponse,.res li,.grille b,.grille div>span,.ordre-l li,.ech li>span,.mode,.regles li,.etapes li,.gains li,.suivante,.tv-invite,.photo>div,.platine>img,.note,.devoile .sous';
const MOTS = '.dit,.geant,.tv-podium h1,.intro h1,.reponse strong,.tv-attente';
const FOND = '#1A1150';
export function creerScene(monde, salle, calme, refaire) {
  const ancres = new T.Group(); monde.add(ancres); const objets = new Map(), mats = new Map(); let el = null, L = 1, H = 1, tour = 0;
  const teinteM = (c, e = .16) => { const k = c + e; if (!mats.has(k)) mats.set(k, mat(c, { emissive: c, emissiveIntensity: e, roughness: .3 })); return mats.get(k); };
  const versMonde = r => ({ x: ((r.x + r.l / 2) / L - .5) * MUR.l, y: MUR.y + (.5 - (r.y + r.h / 2) / H) * MUR.h, l: r.l / L * MUR.l, h: r.h / H * MUR.h });
  const boite = n => { let x = 0, y = 0, o = n; while (o && o !== el) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; } return versMonde({ x, y, l: n.offsetWidth, h: n.offsetHeight }); };
  /** Prépare la page : chaque lettre, chaque émoji, chaque mot a besoin de sa propre boîte. */
  function decouper() {
    el.querySelectorAll('.lettres').forEach(n => { if (n.dataset.coupe) return; n.dataset.coupe = 1; const caches = [...n.querySelectorAll('b')].map(b => b.style.visibility); n.innerHTML = (n.querySelector('span') ? [n.textContent.replace(/\s+/g, '')] : n.textContent.trim().split(/\s+/)).map(m => `<i>${[...m].map(c => `<span>${c}</span>`).join('')}</i>`).join(' '); n.querySelectorAll('i').forEach(i => i.replaceWith(...i.childNodes, Object.assign(document.createElement('u')))); if (caches.length) n.querySelectorAll('span').forEach((c, i) => { c.style.visibility = caches[i]; }); });
    el.querySelectorAll('.emo').forEach(n => { const s = globalThis.Intl?.Segmenter ? [...new Intl.Segmenter('fr').segment(n.textContent)].map(x => x.segment) : [...n.textContent]; n.textContent = ''; s.filter(x => x.trim()).forEach(x => { const i = document.createElement('span'); i.textContent = x; n.append(i, ' '); }); });
    el.querySelectorAll(MOTS).forEach(n => { const t = n.textContent.trim().replace(/[ \u202f]([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); if (n.matches('.geant')) n.classList.toggle('texte', t.length > 5 && /[a-z]{2}/i.test(t)); if (!t || !ecrivable(t.replace(/\s+/g, ' '))) return; n.classList.add('relief'); n.innerHTML = t.split(/[ \n]+/).map(m => `<span>${m.replace(/&/g, '&amp;')}</span>`).join(' '); });
  }
  /** Un objet qui existe déjà garde sa place dans le temps ; un nouveau fait son entrée. */
  function poser(cle, n, b, faire, o = {}) {
    let x = objets.get(cle); if (!x) { x = { g: new T.Group(), t: -(o.retard || 0), n, entre: o.entre || 'surgit', dom: o.dom }; x.anim = faire(x.g, b, x); ancres.add(x.g); objets.set(cle, x); if (o.dom) { n.classList.add('entre'); n.style.setProperty('--d', (o.retard || 0) + .16 + 's'); } }
    else if (x.l !== b.l || x.h !== b.h) { const v = x.g.children.slice(); v.forEach(c => jeter(c)); x.anim = faire(x.g, b, x); } else if (o.dom && x.t < .5) { n.classList.add('entre'); n.style.setProperty('--d', Math.max(0, -x.t + .16) + 's'); }
    x.lent = o.lent; x.n = n; x.tour = tour; x.but = b; x.l = b.l; x.h = b.h; x.z = o.z ?? ZP; if (x.t <= 0 || !x.pose) { x.g.position.set(b.x, b.y, x.z); x.pose = true; } return x;
  }
  /** ecran : l'élément de page collé sur le mur ; sc : la scène reçue ; equipes. */
  function composer(ecran, l, h, V) {
    el = ecran; L = l; H = h; tour++; if (el) {
        // rien à montrer que des mots : l'emblème du thème ou de l'épreuve tient la scène
      const S = V?.phase === 'jeu' ? V.sc : null, nu = S && !el.querySelector('.visuel,.emo,.lettres,.platine,.grille,.ech,.res,.tuiles,.retour,.indices,.puces,.ordre-l,.kar,.duel-tv,.chronos,.pile,.axe,.coffre,.p-bac') && !/^[^a-z]*$|^.{0,5}$/i.test(el.querySelector('.geant')?.textContent.trim() ?? 'mots ici'); if (nu && !el.querySelector('.embleme')) el.insertAdjacentHTML('afterbegin', '<i class="embleme"></i>');
      decouper(); let r = 0; const vus = {}, cle = s => (vus[s] = (vus[s] || 0) + 1, s + '#' + vus[s]), base = V ? V.phase + (V.ep?.no || '') : '';
      for (const n of el.querySelectorAll(BLOCS)) {
        if (!n.offsetWidth) continue; const st = getComputedStyle(n); if (st.visibility === 'hidden') continue; const c = st.getPropertyValue('--b').trim() || FOND, ray = parseFloat(st.getPropertyValue('--rb')) || .3, ep = parseFloat(st.getPropertyValue('--pb')) || .3, b = boite(n), petit = n.matches('.ech span,.grille span');
        poser(base + cle((n.className || n.tagName).replace(/\b(entre|neuf|neuve|attend|ici|relief)\b/g, '').replace(/\s+/g, ' ').trim() + n.textContent.trim().slice(0, 40) + (n.src || '')), n, b, g => { const m = new T.Mesh(plaque(b.l, b.h, Math.min(b.h, b.l) * ray, ep), teinteM(c, n.matches('.pris') ? .02 : .16)); m.position.z = -.025; m.receiveShadow = true; g.add(m); }, { dom: true, retard: n.closest('[data-pose]') ? 0 : Math.min(1.1, r * (petit ? .018 : .07)), entre: n.matches('.grille span,.lettres span,.tuile') ? 'bascule' : 'surgit', lent: n.matches('.lettres span') }); r++;
      }
      let w = 0; for (const n of el.querySelectorAll('.relief>span')) {
        const t = n.textContent, p = getComputedStyle(n), f = parseFloat(p.fontSize), b = boite(n), taille = f / L * MUR.l; if (!t.trim()) continue; const gros = !n.closest('.tv-attente'), base2 = b.y + b.h / 2 - (.5 * n.offsetHeight + .436 * f) / L * MUR.l; // la ligne d'écriture
        poser(base + cle('mot' + t + n.parentNode.className.replace(/\b(entre|relief)\b/g, '')), n, { ...b, y: base2 + .35 * taille }, g => { const m = mot(t, { taille, prof: gros ? .17 : .1, fin: taille < .7, face: n.closest('.reponse') ? NUIT : FACE, cote: COTE }); m.position.z = n.closest('.reponse') ? .02 : -.05; g.add(m); return (temps, x) => { m.children.forEach(q => { const k = rebond(serre((x.t - q.userData.i * .028) * 2.2)); q.scale.setScalar(q.userData.t * Math.max(.001, k)); q.position.y = calme() ? 0 : Math.sin(temps * 1.5 + q.position.x * .9 + x.but.x * .9) * taille * .018; }); }; }, { retard: .08 + w * .09, entre: 'fixe' }); w++;
      }
      const em = el.querySelector('.embleme'); if (em) { const k = S.th ? icoTheme(S.th) : V.ep.k; poser(base + 'embleme' + k, em, boite(em), (g, b) => { const o = new T.Group(), m = S.th ? icone(k, OR, OR) : objetEpreuve(k, () => icone(k, OR, OR)); o.add(m); m.scale.setScalar(b.h * (S.th ? 1 : 1.15)); g.add(o); return (t, x) => { o.rotation.y = Math.sin(t * .8) * .55 + (1 - doux(serre(x.t * .9))) * 5; o.position.y = Math.sin(t * 1.2) * .1; }; }, { z: ZP + .5 }); }
      const pl = el.querySelector('.platine'); if (pl && S?.disque) { const x = poser(base + 'platine', pl, boite(pl), vinyl, { z: ZP - .1 }); x.on = S.disque.on; x.sorti = pl.classList.contains('devoilee'); }
      const co = el.querySelector('.platine>img'); if (co && !co.dataset.vu) { co.dataset.vu = 1; co.addEventListener('error', () => refaire?.()); }
      const dr = el.querySelector('.drapeau img'); if (dr) { const f = () => { if (!dr.isConnected || !dr.offsetWidth) return; dr.classList.add('relief'); poser(base + dr.src, dr, boite(dr), (g, b) => drapeau(g, b, dr), { z: ZP + .35 }); }; dr.complete && dr.naturalWidth ? f() : dr.addEventListener('load', f, { once: true }); }
      const pa = el.querySelector('.pays'); if (pa) poser(base + S?.img?.pays, pa, boite(pa), (g, b) => pays(g, b, S.img.pays), { z: ZP + .3 });
      el.querySelectorAll('.emo>span').forEach((n, i) => (n.classList.add('relief'), poser(base + 'emo' + i + n.textContent, n, boite(n), (g, b) => emoji(g, b, n, i), { z: ZP + .3, retard: i * .22 })));
      const ec = el.querySelector('.ech ol'); if (ec && S?.ech) { const x = poser(base + 'echelle', ec, boite(ec), echelle, { z: ZP - .15, entre: 'fixe' }); x.etat = S.ech; x.eq = V.eq.find(e => e.id === S.ech.eq); x.marches = [...ec.children].map(li => boite(li.firstElementChild).y).reverse(); }
    }
    for (const [k, x] of objets) if (x.tour !== tour) { x.sort = x.sort || .001; if (k && !x.renomme) { objets.delete(k); objets.set(Symbol(), x); x.renomme = 1; } }
  }
  function animer(temps, dt, fort) {
    ancres.visible = fort > .01; for (const [k, x] of objets) {
      if (x.sort) { x.sort += dt * 4.5; const s = 1 - doux(serre(x.sort)); x.g.scale.setScalar(Math.max(.001, s)); if (x.sort >= 1) { jeter(x.g); objets.delete(k); } continue; }
      x.t += dt; const e = calme() ? 1 : rebond(serre(x.t * 2.1)); x.g.visible = x.t > 0; x.g.position.x = approche(x.g.position.x, x.but.x, dt, x.lent ? 4 : 9); x.g.position.y = approche(x.g.position.y, x.but.y, dt, x.lent ? 4 : 9); x.g.position.z = x.z;
      if (x.entre === 'surgit') { x.g.scale.setScalar(Math.max(.001, e)); x.g.position.z = x.z + (1 - serre(x.t * 2.1)) * 2; } else if (x.entre === 'bascule') { x.g.rotation.x = (1 - e) * -1.9; x.g.scale.setScalar(serre(x.t * 6)); }
      x.anim?.(temps, x, dt);
    }
  }
  const OR = mat('#FFC61A', { emissive: '#FFA800', emissiveIntensity: .32, roughness: .24, metalness: .4 }), FACE = mat('#EFEBFF', { emissive: '#FFFFFF', emissiveIntensity: .05, roughness: .6, envMapIntensity: .4 }), COTE = mat('#6A4BFF', { roughness: .35 }), NUIT = mat('#1D1150', { roughness: .5, envMapIntensity: .3 });
  /* le disque et son anneau de barres */
  function vinyl(g, b) {
    const R = Math.min(b.l, b.h) / 2, plateau = new T.Group(), axe = new T.Group(); g.add(axe); axe.add(plateau); axe.rotation.x = -.3;
    const tx = toile(1024, 1024, (x, l) => { const c = l / 2; x.fillStyle = '#0B0720'; x.fillRect(0, 0, l, l); for (let r = 175; r < 500; r += 4) { x.strokeStyle = `rgba(255,255,255,${r % 60 < 6 ? .02 : .05 + hasard(r) * .06})`; x.lineWidth = 1.6; x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); } x.fillStyle = '#FFC61A'; x.beginPath(); x.arc(c, c, 168, 0, 7); x.fill(); x.fillStyle = '#E5342B'; x.beginPath(); x.arc(c, c, 150, 0, 7); x.fill(); x.fillStyle = '#FFC61A'; x.font = '150px Bagel'; x.textAlign = 'center'; x.fillText('Q', c, c - 14); x.fillStyle = '#fff'; x.font = '700 40px Brico'; x.fillText('Le grand Quizz', c, c + 88); x.fillStyle = '#0B0720'; x.beginPath(); x.arc(c, c + 10, 13, 0, 7); x.fill(); });
    const face = new T.MeshStandardMaterial({ map: tx.t, roughness: .6, envMapIntensity: .25, color: '#8C88A8' }); face.userData.jetable = 1; const tr = vinyle('#0B0720', .3, .2), d = new T.Mesh(new T.CylinderGeometry(R, R, .12, 72).rotateX(Math.PI / 2), [tr, face, tr]); d.geometry.userData.jetable = 1; plateau.add(d);
    const reflet = new T.Mesh(new T.CircleGeometry(R * .97, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float a=atan(v.y,v.x),r=length(v)*2.;float s=pow(abs(cos(a-.7)),26.)+.5*pow(abs(cos(a+.55)),40.);gl_FragColor=vec4(vec3(.8,.85,1.)*s*.17*step(.34,r),1.);}' })); reflet.position.z = .075; const eti = new T.MeshStandardMaterial({ map: tx.t, roughness: .4 }); eti.userData.jetable = 1; const ge = new T.CircleGeometry(R * .33, 48); ge.userData.jetable = 1; const uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + (uv.getX(i) - .5) * .33, .5 + (uv.getY(i) - .5) * .33); const ro = new T.Mesh(ge, eti); ro.position.z = .07; plateau.add(ro); reflet.geometry.userData.jetable = 1; axe.add(reflet);
    const n = 60, geo = new T.BoxGeometry(.13, 1, .13); geo.translate(0, .5, 0); geo.userData.jetable = 1; const bm = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .75, roughness: .4 }); bm.userData.jetable = 1; const barres = new T.InstancedMesh(geo, bm, n), O = new T.Object3D(), ha = new Float32Array(n).fill(.1); axe.add(barres); let sorti = 0, vit = 0;
    return (t, x, dt) => { vit = approche(vit, x.on ? 1 : 0, dt, 2); plateau.rotation.z -= dt * 2.6 * vit; sorti = approche(sorti, x.sorti ? 1 : 0, dt, 4); axe.position.x = 0; bm.emissive.copy(salle.coul.cc.value); bm.color.copy(salle.coul.cc.value); axe.rotation.y = Math.sin(t * .5) * .16; axe.position.z = -sorti * .5;
      for (let i = 0; i < n; i++) { const a = i / n * 6.2832, f = .5 + .5 * Math.sin(t * (2.1 + hasard(i) * 2.6) + i * 1.9), v = (.14 + (f * (.55 + .45 * Math.sin(t * 1.3 + i * .35))) * .95 * vit) * (1 - sorti * .85); ha[i] = approche(ha[i], v, dt, 9); O.position.set(Math.sin(a) * R * 1.1, Math.cos(a) * R * 1.1, 0); O.rotation.set(0, 0, -a); O.scale.set(1, ha[i] * R * .42 + .02, 1); O.updateMatrix(); barres.setMatrixAt(i, O.matrix); } barres.instanceMatrix.needsUpdate = true; };
  }
  /* un vrai drapeau de tissu, sur sa hampe */
  function drapeau(g, b, img) {
    const tx = toile(1024, Math.round(1024 * b.h / b.l), (x, l, h) => x.drawImage(img, 0, 0, l, h)); const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { map: { value: tx.t }, t: { value: 0 }, d: { value: new T.Vector2(b.l, b.h) }, k: { value: 0 } }, vertexShader: 'varying vec2 vUv;varying vec3 vP;uniform float t,k;uniform vec2 d;void main(){vUv=uv;vec3 p=position;float x=uv.x;float w=sin(x*7.5-t*2.6+uv.y*1.2)*.17+sin(x*13.-t*3.7)*.05;p.z+=w*smoothstep(0.,.35,x)*d.x*.17;p.y+=sin(x*5.-t*1.9)*.02*x*d.y;p.x=-d.x*.5+(p.x+d.x*.5)*mix(.04,1.,k);vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 vUv;varying vec3 vP;uniform sampler2D map;void main(){vec4 c=texture2D(map,vUv);if(c.a<.4)discard;vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float l=.60+.46*max(0.,dot(n,normalize(vec3(-.55,.45,.8))));float s=pow(max(0.,dot(n,normalize(vec3(-.5,.35,1.)))),22.)*.13;gl_FragColor=vec4(c.rgb*l+s,1.);\n#include <colorspace_fragment>\n}' }); m.userData.jetable = 1;
    const geo = new T.PlaneGeometry(b.l, b.h, 70, 30); geo.userData.jetable = 1; g.add(new T.Mesh(geo, m)); const or = vinyle('#FFC61A', .22, .7), h = new T.Mesh(new T.CylinderGeometry(.09, .09, b.h + .55, 16), or), p = new T.Mesh(new T.SphereGeometry(.2, 20, 14), or); h.position.set(-b.l / 2 - .08, .125, 0); p.position.set(-b.l / 2 - .08, b.h / 2 + .5, 0); g.add(h, p);
    return (t, x) => { m.uniforms.t.value = t; m.uniforms.k.value = doux(serre(x.t * 1.1 - .2)); };
  }
  /* la silhouette du pays, découpée dans la masse */
  function pays(g, b, c) {
    const d = PAYS[c]?.[1]; if (!d) return; const f = new T.SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => T.SVGLoader.createShapes(p)); const e = b.h / 300, geo = new T.ExtrudeGeometry(f, { depth: 20, bevelEnabled: true, bevelSize: 1, bevelThickness: 2.4, bevelSegments: 2, curveSegments: 4 }); geo.translate(-150, -150, -10); geo.scale(e, -e, e); geo.userData.jetable = 1; retourner(geo);
    const m = new T.Mesh(geo, [mat('#fff', { emissive: '#fff', emissiveIntensity: .28 }), vinyle('#FFC61A', .3, .3)]); g.add(m); m.rotation.set(-.05, .1, 0); // la forme reste immobile : on la compare mieux
  }
  /* les émojis, en gros autocollants épais */
  function emoji(g, b, n, i) {
    const s = 256, nu = toile(s, s, x => { x.font = `${s * .74}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n.textContent, s / 2, s / 2 + s * .045); }), fond = c => toile(s, s, x => { for (let k = 0; k < 28; k++) x.drawImage(nu.t.image, Math.cos(k / 28 * 6.2832) * 11, Math.sin(k / 28 * 6.2832) * 11); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, s, s); }), geo = new T.PlaneGeometry(b.h * 1.12, b.h * 1.12); geo.userData.jetable = 1;
    const M = (t, o) => { const m = new T.MeshBasicMaterial({ map: t.t, transparent: true, alphaTest: .35, side: T.DoubleSide, ...o }); m.userData.jetable = 1; return m; }, tr = M(fond('#C9BFF2'), { transparent: false }), av = M(fond('#FFFFFF'), { transparent: false }), k = new T.Group(); for (let j = 0; j < 9; j++) { const q = new T.Mesh(geo, j < 8 ? tr : av); q.position.z = j * .04; k.add(q); } const f = new T.Mesh(geo, M(nu, { alphaTest: .02 })); f.position.z = .34; k.add(f); g.add(k);
    k.rotation.set(-.04, i % 2 ? -.12 : .12, 0); // ils ne bougent plus : on les lit mieux, et ils restent là quand la réponse tombe
  }
  /* l'échelle, et la mascotte de l'équipe qui la monte */
  function echelle(g, b) {
    const r = vinyle('#FFC61A', .25, .5); for (const s of [-1, 1]) { const m = new T.Mesh(new T.CylinderGeometry(.11, .11, b.h + .7, 14), r); m.position.set(s * (b.l / 2 + .02), .1, -.15); g.add(m); const q = new T.Mesh(new T.SphereGeometry(.19, 18, 12), r); q.position.set(s * (b.l / 2 + .02), b.h / 2 + .5, -.15); g.add(q); }
    let m = null, qui = '', y = null, niv = -1;
    return (t, x, dt) => {
      const e = x.eq, s = x.etat; if (!e || !x.marches) return; if (qui !== e.m + (e.a || '')) { if (m) jeter(m.g); m = creerMascotte(e.m, lireTenue(e.a)); m.g.scale.setScalar(b.h / 9); g.add(m.g); qui = e.m + (e.a || ''); y = null; }
      const n = s.haut === false ? 0 : s.n || 0, but = (n ? x.marches[n - 1] - .33 * b.h / 10 : x.marches[0] - b.h / 10) - x.but.y; if (y === null) y = but; if (niv !== n) niv = n; const d = but - y, v = d < 0 ? 9 : 3.2; y += Math.sign(d) * Math.min(Math.abs(d), v * dt); m.g.position.set(b.l / 2 + b.h / 9 * .9, y + (d > .05 ? Math.abs(Math.sin(t * 8)) * .16 : 0), .1); m.humeur(d > .05 ? 'parle' : s.haut === false ? 'triste' : s.haut ? 'joie' : 'calme'); m.animer(t, dt);
    };
  }
  return { composer, animer, vider() { for (const x of objets.values()) jeter(x.g); objets.clear(); }, cote: COTE, objets };
}
