// La télé en 3D : un vrai plateau, avec sa salle, son public, ses lumières, ses pupitres et ses mascottes. Chargé seulement sur la télé, et seulement si elle en est capable ; sinon js/plateau.js garde la version dessinée.
import * as T from '../vendor/three.mjs'; import { COULEURS, classement, humeur } from './ui.js'; import { familleDe } from './decors.js'; import { creerMascotte, vinyle } from './mascottes3d.js';
import { creerSalle, MUR, AMBIANCES } from './studio-salle.js'; import { creerScene, ZP } from './studio-jeux.js'; import { mot, titre, mat, serre, approche, rebond, doux, hasard, toile, jeter, icone } from './studio-relief.js';
const params = new URLSearchParams(location.search), immobile = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const NIVEAUX = [{ px: .55, refl: 0 }, { px: .8, refl: .22 }, { px: 1, refl: .34, ombre: 1 }, { px: 1.5, refl: .5, ombre: 1, halo: 1 }];
/** tropLent : appelé si l'écran n'arrive pas à suivre ; la télé reprend alors son décor dessiné. */
export async function creerStudio({ tropLent }) {
  await Promise.all(['40px Bagel', '800 40px Brico', '700 40px Brico'].map(f => document.fonts.load(f, 'Aé1'))).catch(() => {});
  const toileEl = document.createElement('canvas'); toileEl.className = 'studio'; const R = new T.WebGLRenderer({ canvas: toileEl, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.type = T.PCFShadowMap; R.setClearColor('#04020C');
  const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 16 / 9, .5, 160); { const p = new T.PMREMGenerator(R); S.environment = p.fromScene(new T.RoomEnvironment(), .04).texture; S.environmentIntensity = .42; p.dispose(); }
  const salle = creerSalle(S), acteurs = new T.Group(); S.add(acteurs); const jeu = creerScene(S, salle, immobile, () => setTimeout(() => composer(), 0));
  // lumières : une principale, deux contre-jours à la couleur de l'épreuve, une poursuite pour l'équipe qui parle
  const cle = new T.DirectionalLight('#FFF4E6', 2.1); cle.position.set(-5, 13, 15); cle.target.position.set(0, 1, 0); cle.shadow.mapSize.set(1536, 1024); Object.assign(cle.shadow.camera, { left: -13, right: 13, top: 8, bottom: -6, near: 4, far: 36 }); cle.shadow.bias = -.0006; cle.shadow.normalBias = .03; cle.shadow.radius = 5; const c1 = new T.DirectionalLight('#fff', 2.4), c2 = new T.DirectionalLight('#fff', 1.7); c1.position.set(-9, 7, -9); c2.position.set(10, 6, -8); const poursuite = new T.SpotLight('#FFF7E8', 0, 40, .22, .6, 0); poursuite.position.set(0, 16, 12); S.add(cle, cle.target, c1, c2, poursuite, poursuite.target);

  /* ---------- Les équipes ---------- */
  const postes = {}, joieJusque = {}; let V = null, temps = 0, vague = 0;
  const ombreT = toile(128, 128, x => { const g = x.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }).t;
  const G = { pupitre: new T.RoundedBoxGeometry(2.34, 1.5, .95, 5, .13), dessus: new T.RoundedBoxGeometry(2.46, .16, 1.1, 4, .07), colonne: new T.RoundedBoxGeometry(2.42, 7, 2.3, 4, .12), socle: new T.CylinderGeometry(1.62, 1.72, .16, 56), anneau: new T.TorusGeometry(1.64, .045, 8, 64).rotateX(Math.PI / 2), panneau: new T.PlaneGeometry(2.06, 1.2), base: new T.CylinderGeometry(.33, .38, .13, 32), dome: new T.SphereGeometry(.26, 28, 14, 0, 6.2832, 0, 1.5708), filet: new T.BoxGeometry(.05, 6.7, .05) };
  function creerPoste(e) {
    const g = new T.Group(), monte = new T.Group(), pup = new T.Group(), c = new T.Color((COULEURS[e.c] || COULEURS.bleu)[1]), M = []; const m = (x, o) => { const z = mat(x, o); z.userData = { base: z.color.clone(), em: z.emissiveIntensity, jetable: 1 }; M.push(z); return z; };
    const coque = m(c, { roughness: .2, envMapIntensity: 1.1 }), sombre = m('#17103F', { roughness: .28, metalness: .4 }), filet = m(c, { emissive: c, emissiveIntensity: 1.5 }), jaune = m('#FFC61A', { roughness: .25, metalness: .3 }), rouge = m('#F0372B', { roughness: .12, emissive: '#FF2A1C', emissiveIntensity: .25 }), tx = toile(824, 480), ecran = new T.MeshBasicMaterial({ map: tx.t, toneMapped: false }); ecran.userData = { base: new T.Color('#fff'), em: 0, jetable: 1 }; M.push(ecran);
    const mets = (geo, ma, x, y, z, dans, ombre = true) => { const o = new T.Mesh(geo, ma); o.position.set(x, y, z); o.castShadow = o.receiveShadow = ombre; dans.add(o); return o; };
    mets(G.socle, sombre, 0, .08, 0, g); mets(G.anneau, filet, 0, .17, 0, g, false); const om = new T.Mesh(new T.PlaneGeometry(5.4, 5.4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: ombreT, transparent: true, depthWrite: false })); om.position.y = .012; om.renderOrder = 1; g.add(om);
    g.add(monte); mets(G.colonne, coque, 0, -3.5, 0, monte); for (const s of [-1, 1]) mets(G.filet, filet, s * 1.12, -3.5, 1.16, monte, false); const pc = mets(G.panneau, ecran, 0, -.82, 1.165, monte, false);
    monte.add(pup); mets(G.pupitre, coque, 0, .76, .62, pup); mets(G.dessus, sombre, 0, 1.55, .62, pup); mets(G.panneau, ecran, 0, .79, 1.105, pup, false); mets(G.base, jaune, .72, 1.68, .66, pup); const dome = mets(G.dome, rouge, .72, 1.73, .66, pup);
    const q = creerMascotte(e.m), mm = new Map(); q.g.traverse(o => { if (!o.isMesh) return; if (!mm.has(o.material)) { const z = o.material.clone(); z.userData = { base: z.color.clone(), em: z.emissiveIntensity || 0, jetable: 1 }; mm.set(o.material, z); M.push(z); } o.material = mm.get(o.material); }); monte.add(q.g);
    const fm = salle.faisceau({ value: new T.Color('#FFF6E0') }, 0), fa = new T.Mesh(salle.faisGeo, fm); fa.position.set(0, 16, 1.4); fa.scale.set(1.15, .86, 1.15); fa.renderOrder = 5; g.add(fa); g.position.set(0, -9, 0); acteurs.add(g);
    return { e, g, monte, pup, q, M, tx, dome, rouge, pc, fm, fa, coque, x: null, h: 0, d: 1, lum: 1, feu: 0, k: 1, ry: 0, bond: 0, affiche: null, vol: 0, texte: '', depuis: 0 };
  }
  function peindre(P, nom, score, rang) {
    const s = nom + '|' + score + '|' + (rang || ''); if (s === P.texte) return; P.texte = s; const c = (COULEURS[P.e.c] || COULEURS.bleu)[1];
    P.tx.refaire((x, l, h) => {
      const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#1D1455'); f.addColorStop(1, '#0D0830'); x.fillStyle = f; x.beginPath(); x.roundRect(6, 6, l - 12, h - 12, 46); x.fill(); x.strokeStyle = c; x.lineWidth = 14; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const seul = score === '', police = t => `800 ${t}px Brico`, coupe = t => { x.font = police(t); const m = nom.split(' '), li = ['']; for (const w of m) { const y = (li[li.length - 1] + ' ' + w).trim(); if (x.measureText(y).width > l - 90 && li[li.length - 1]) li.push(w); else li[li.length - 1] = y; } return li; }; let t = seul ? 130 : 104, li = coupe(t); while (t > 40 && (li.length > (seul ? 2 : t > 78 ? 1 : 2) || li.some(y => x.measureText(y).width > l - 80))) li = coupe(t -= 4);
      const y0 = seul ? h / 2 : li.length > 1 ? 112 : 104; li.forEach((y, i) => x.fillText(y, l / 2, y0 + (i - (li.length - 1) / 2) * t * 1.02));
      if (!seul) { x.font = `800 ${li.length > 1 ? 214 : 250}px Brico`; const y = li.length > 1 ? 336 : 312; if (rang) { const w = x.measureText(score).width; x.fillText(score, l / 2 + 70, y); x.fillStyle = rang === 1 ? '#FFC61A' : c; x.beginPath(); x.roundRect(l / 2 - w / 2 - 150, y - 62, 160, 112, 40); x.fill(); x.fillStyle = rang === 1 || ['jaune', 'rose', 'orange', 'turquoise'].includes(P.e.c) ? '#16103A' : '#fff'; x.font = '800 84px Brico'; x.fillText(rang + (rang === 1 ? 'er' : 'e'), l / 2 - w / 2 - 70, y - 4); } else x.fillText(score, l / 2, y); }
    });
  }
  /** Où va chaque équipe, à quelle hauteur, dans quelle lumière. */
  function places(petit) {
    const n = V.eq.length, o = {}, s = V.sc, ph = V.phase, L = n > 5 ? 18.9 : 20.6;
    if (ph === 'final' || ph === 'suspense') { // colonnes : le podium
      const l = ph === 'final' ? classement(V.eq) : null, sus = V.sus;
      if (l) { const haut = l.filter(e => e.rang <= 3).slice(0, 5), reste = l.slice(haut.length), p = []; haut.forEach((e, i) => i % 2 ? p.unshift(e) : p.push(e)); const e0 = 3.05; p.forEach((e, i) => { o[e.id] = { x: (i - (p.length - 1) / 2) * e0, z: 1 - (e.rang - 1) * .3, h: [0, 4.5, 3.3, 2.4][e.rang], d: 0, k: 1.12, rang: e.rang, hum: e.rang === 1 ? 'joie' : 'calme', roi: e.rang === 1, feu: e.rang === 1 ? .5 : .12 }; }); reste.forEach((e, i) => { const c = i % 2 ? 1 : -1, k = i >> 1; o[e.id] = { x: c * (p.length / 2 * e0 + 1.4 + k * 2.5), z: -.6 - k * .5, h: 1.7, d: 0, k: .9, rang: e.rang, hum: 'calme', lum: .8 }; }); }
      else V.eq.forEach((e, i) => { const t = sus.l.find(x => x.id === e.id), neuf = t && sus.l[0].id === e.id, w = Math.min(3.4, 18.4 / n); o[e.id] = { x: (i - (n - 1) / 2) * w, z: .6, h: t ? 1.7 + (n - t.rang) * .2 : 3.1, d: 0, k: Math.min(1.2, w / 2.7), rang: t?.rang, score: t ? String(t.s) : '?', hum: t ? (neuf ? 'triste' : 'calme') : sus.roule ? 'parle' : 'calme', lum: t ? (neuf ? .8 : .32) : 1, feu: t ? 0 : sus.roule ? -1 : .35 }; });
      return o;
    }
    if (ph === 'scores' && !V.voile) { const l = classement(V.eq), max = Math.max(1, ...V.eq.map(e => Math.max(e.s, e.av ?? e.s))), w = Math.min(3.4, 18.4 / n), H = v => 1.7 + (n > 5 ? 2.5 : 1.8) * Math.max(0, v) / max; V.eq.forEach((e, i) => { const r = l.find(x => x.id === e.id).rang, premier = r === 1 && e.s > 0; o[e.id] = { x: (i - (n - 1) / 2) * w, z: .6, h: H(e.s), h0: H(e.av ?? e.s), de: e.av ?? e.s, a: e.s, d: 0, k: Math.min(1.2, w / 2.7), rang: r, roi: premier, hum: premier ? 'joie' : n > 2 && r > 2 && e.s === l[l.length - 1].s ? 'dodo' : 'calme', feu: premier ? .45 : 0 }; }); return o; }
    const w = Math.min(petit ? 3.9 : 4.5, L / n), k = Math.min(petit ? 1.18 : 1.42, w / 2.58), main = ph === 'jeu' && s?.main, tour = ph === 'jeu' && !main && s?.tour, fini = !!s?.res?.length, cache = ph === 'intro';
    V.eq.forEach((e, i) => { const x = (i - (n - 1) / 2) * w, hum = joieJusque[e.id] > temps ? 'joie' : humeur(V, e.id), hors = ph === 'jeu' && !fini && (V.hors || []).includes(e.id), moi = main === e.id || !fini && tour === e.id, autre = !fini && (main || tour) && !moi; o[e.id] = { x, z: .55 + x * x * .012, ry: -x * .028, h: moi ? .28 : 0, d: 1, k, hum, lum: hors ? .22 : autre ? (main ? .26 : .5) : 1, feu: main === e.id ? .75 : moi ? .42 : fini && hum === 'joie' ? .5 : 0, sous: cache, vert: main === e.id || fini && hum === 'joie' }; });
    return o;
  }
  let but = {}, petit = false, change = 0;
  function placer() { if (!V) return; but = places(petit); V.eq.forEach(e => { const b = but[e.id], P = postes[e.id]; if (!b || !P) return; if (P.x === null) { P.x = b.x; P.z = b.z; P.k = b.k; P.sous = 1; } }); }
  function animerPostes(dt) {
    const cv = salle.coul.cc.value; c1.color.copy(salle.coul.cb.value).lerp(cv, .4); c2.color.copy(salle.coul.cb.value).lerp(cv, .6); let suivi = null;
    for (const id in postes) {
      const P = postes[id], b = but[id]; if (!b) continue; P.x = approche(P.x, b.x, dt, 3.2); P.z = approche(P.z, b.z, dt, 3.2); P.k = approche(P.k, b.k, dt, 3.2); P.ry = approche(P.ry, b.ry || 0, dt, 3.2); P.sous = approche(P.sous ?? 0, b.sous ? 1 : 0, dt, b.sous ? 5 : 3.4); P.d = approche(P.d, b.d, dt, 4.5);
      let h = b.h; if (b.h0 !== undefined) { const u = doux(serre((temps - change - .9) / 1.7)); h = b.h0 + (b.h - b.h0) * u; peindre(P, P.e.n, String(Math.round(b.de + (b.a - b.de) * u)), u > .97 ? b.rang : 0); } P.h = approche(P.h, h, dt, 4.2);
      P.lum = approche(P.lum, b.lum ?? 1, dt, 6); P.feu = approche(P.feu, b.feu < 0 ? .12 + .5 * Math.pow(.5 + .5 * Math.sin(temps * 1.5 + P.x * .55), 3) : b.feu || 0, dt, 5); P.bond = Math.max(0, P.bond - dt * 1.9);
      const s2 = Math.sin(P.bond * Math.PI) * .1; P.g.position.set(P.x, -7.5 * P.sous, P.z); P.g.visible = P.sous < .97; P.g.rotation.y = P.ry; P.g.scale.setScalar(P.k * (1 + s2)); P.monte.position.y = P.h; P.pup.position.y = -1.95 * (1 - P.d); P.pup.visible = P.d > .03; P.pc.visible = P.h > .9; P.q.g.position.set(-.12 * P.d, 1.12 * P.d, -.5 * P.d); P.q.g.scale.setScalar(1.24 + .1 * (1 - P.d)); P.q.humeur(b.hum); P.q.couronner(!!b.roi && (b.h0 === undefined || temps - change > 2.4)); P.q.animer(temps, dt);
      P.dome.position.y = approche(P.dome.position.y, b.vert ? 1.66 : 1.73, dt, 18); P.rouge.color.set(b.vert ? '#3CE89A' : '#F0372B'); P.rouge.emissive.set(b.vert ? '#2BFF9E' : '#FF2A1C'); P.rouge.userData.base.copy(P.rouge.color); P.rouge.userData.em = b.vert ? 1.4 : .25;
      P.M.forEach(m => { m.color.copy(m.userData.base).multiplyScalar(P.lum); if (m.emissiveIntensity !== undefined) m.emissiveIntensity = m.userData.em * P.lum; }); P.fm.uniforms.f.value = P.feu * .55; P.fa.visible = P.feu > .01; if (b.feu > .4 && !suivi) suivi = P;
      if (b.rang && V.phase === 'final' && !P.chiffre) { const m = mot(String(b.rang), { taille: 1.35, prof: .16, face: mat('#EFEBFF', { roughness: .5 }), cote: vinyle('#D98E00', .3, .6) }); m.position.set(0, b.rang === 3 ? -1.86 : -2.12, 1.16); if (b.rang === 3) m.scale.setScalar(.74); P.monte.add(m); P.chiffre = m; } if (P.chiffre) P.chiffre.visible = V.phase === 'final' && b.rang <= 3 && P.h > 2.9 - .6 * (b.rang === 3);
    }
    poursuite.intensity = approche(poursuite.intensity, suivi ? 1.5 : 0, dt, 5); if (suivi) { poursuite.target.position.set(suivi.x, 2, suivi.z); poursuite.position.set(suivi.x * .7, 16, 11); }
  }

  /* ---------- Points qui volent, confettis ---------- */
  const vols = []; function voler(P, p, fin) {
    P.vol++; const v = vague, c = p > 0 ? (COULEURS[P.e.c] || COULEURS.bleu)[1] : '#D22A22', g = mot((p > 0 ? '+' : '−') + Math.abs(p), { taille: 2.6, prof: .3, face: mat('#EFEBFF', { emissive: '#fff', emissiveIntensity: .1, roughness: .5 }), cote: mat(c, { emissive: c, emissiveIntensity: .35 }) }); S.add(g); vols.push({ P, g, p, fin, t: 0, v });
  }
  function animerVols(dt) {
    for (let i = vols.length - 1; i >= 0; i--) { const o = vols[i], P = o.P; o.t += dt / 1.45; const u = o.t, cx = P.x, cy = 1.4 * P.k, cz = P.z + 1.5; if (o.v !== vague || u >= 1) { jeter(o.g); vols.splice(i, 1); if (o.v === vague) { P.vol--; peindre(P, P.e.n, o.fin); P.bond = 1; if (o.p > 0) { P.q.sauter(); tirer(P.x, 2.6, P.z + .6, 46, 5.5); } } continue; }
      if (o.p > 0) { const a = rebond(serre(u / .28)), f = Math.pow(serre((u - .5) / .5), 2.2); o.g.position.set(cx + (cam.position.x - cx) * .22 * a * (1 - f), cy + a * .25 * (1 - f) + Math.sin(f * Math.PI) * .5, cz + 4.4 * a * (1 - f)); o.g.scale.setScalar(Math.max(.001, a * (.72 - f * .5))); o.g.rotation.set(0, (1 - a) * -2.4 + f * 6.2832, 0); }
      else { o.g.position.set(cx, cy + Math.sin(serre(u * 1.6) * 1.57) * 3.4 - serre((u - .62) / .38) * 4.4, cz); o.g.scale.setScalar(.62 * rebond(serre(u * 4)) * (1 - serre((u - .8) * 5)) + .001); o.g.rotation.z = Math.sin(u * 9) * .1; }
    }
  }
  const NC = 900, cg = new T.PlaneGeometry(.2, .3), confs = new T.InstancedMesh(cg, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .5, emissive: '#fff', emissiveIntensity: .06 }), NC), CO = Object.values(COULEURS).map(c => new T.Color(c[1])), bouts = Array.from({ length: NC }, (_, i) => { confs.setColorAt(i, CO[i % 8]); return { v: 0 }; }), O = new T.Object3D(); confs.frustumCulled = false; S.add(confs); let ci = 0, pluie = 0; O.scale.setScalar(0); O.updateMatrix(); for (let i = 0; i < NC; i++) confs.setMatrixAt(i, O.matrix);
  function lancer(x, y, z, vx, vy, vz, vie) { const b = bouts[ci = (ci + 1) % NC]; Object.assign(b, { x, y, z, vx, vy, vz, v: vie, a: Math.random() * 6, w: 2 + Math.random() * 5, r: Math.random() * 6, s: .7 + Math.random() * .7 }); }
  function tirer(x, y, z, n, f) { if (immobile()) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random(); lancer(x, y, z, Math.cos(a) * f * .5 * e, f * (.7 + Math.random() * .8), Math.sin(a) * f * .4 * e + 1, 2.4 + Math.random()); } }
  function animerConfettis(dt) {
    if (pluie > 0 && !immobile()) { pluie -= dt; for (let i = 0; i < Math.ceil(dt * 95); i++) lancer((Math.random() - .5) * 26, 14 + Math.random() * 2, -4 + Math.random() * 15, 0, -1, 0, 8); }
    let vivant = false; bouts.forEach((b, i) => { if (b.v <= 0) return; vivant = true; b.v -= dt; b.vy += -7 * dt; const f = Math.exp(-dt * 1.9); b.vx *= f; b.vz *= f; b.vy = Math.max(b.vy, -2.3); b.a += b.w * dt; b.x += (b.vx + Math.sin(b.a) * .7) * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .03) { b.y = .03; b.v = Math.min(b.v, 1.6); b.vx = b.vz = 0; O.rotation.set(-1.57, 0, b.r); } else O.rotation.set(b.a, b.r, b.a * .6); O.position.set(b.x, b.y, b.z); O.scale.setScalar(b.v <= 0 ? 0 : b.s * serre(b.v * 2)); O.updateMatrix(); confs.setMatrixAt(i, O.matrix); }); confs.visible = vivant; confs.instanceMatrix.needsUpdate = vivant;
  }

  /* ---------- Le titre de l'épreuve ---------- */
  let T3 = null; const ENTREE = { buzz: 'eclair', rafale: 'eclair', echelle: 'monte', marathon: 'monte', vf: 'bascule', duel: 'bascule', plusmoins: 'bascule', nioui: 'bascule', quitte: 'bascule', btm: 'vague', fredonne: 'vague', juke: 'vague', bte: 'loin', repliques: 'loin', expert: 'loin', images: 'eclair', anagrammes: 'melange', ordre: 'melange', commun: 'melange', emoji: 'melange', grille: 'melange', voyelles: 'melange', phrase: 'bascule', traduit: 'bascule', cadeau: 'melange', drapeaux: 'cotes', pays: 'cotes', carte: 'cotes', interdit: 'eclair', cash: 'eclair', pari: 'eclair' };
  function lancerTitre(ep) {
    finirTitre(); const or = mat('#FFC61A', { emissive: '#FFA800', emissiveIntensity: .3, roughness: .22, metalness: .35 }), blanc = mat('#EFEBFF', { emissive: '#fff', emissiveIntensity: .04, roughness: .55, envMapIntensity: .4 }), g = new T.Group(), t = titre(ep.nom, 15.5, 4.9, { prof: .34, face: blanc, cote: or, inter: 1.06, ombre: false }), th = t.userData.haut; t.position.y = -1; g.add(t);
    const nb = mot(`Épreuve ${ep.no} sur ${ep.sur}`, { taille: .72, prof: .14, face: or, cote: or, fin: 1 }); nb.position.y = -1 - th / 2 - .75; g.add(nb); const ic = new T.Group(); try { const m = icone(ep.k, or, or); m.scale.setScalar(2.8); ic.add(m); } catch {} ic.position.y = -1 + th / 2 + 1.75; g.add(ic); g.position.set(0, 6.3, 0); S.add(g); T3 = { g, l: t.userData.lettres, nb, ic, t: 0, e: ENTREE[ep.k] || 'tombe', pas: Math.min(.075, 1 / t.userData.lettres.length) }; document.body.classList.add('titre-3d');
  }
  function finirTitre() { if (!T3) return; jeter(T3.g); T3 = null; document.body.classList.remove('titre-3d'); jeu.vider(); if (page) composer(); }
  function animerTitre(dt) {
    if (!T3) return; T3.t += dt; const t = T3.t, n = T3.l.length; if (t > 3.95) return finirTitre();
    T3.l.forEach((m, i) => { const r = hasard(i * 3 + 1) - .5, r2 = hasard(i * 7 + 2) - .5, u = serre((t - .55 - (T3.e === 'melange' ? (r + .5) * n : i) * T3.pas) / .62), e = immobile() ? 1 : rebond(u), k = 1 - e, x = m.userData.x, T0 = m.userData.t; let px = x, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, s = 1;
      if (T3.e === 'tombe') { py = k * 11; rz = k * r * 3; } if (T3.e === 'eclair') { pz = k * 15; rz = k * r; } if (T3.e === 'monte') { py = -k * 11; rx = k * 2; } if (T3.e === 'bascule') { rx = -k * 3.1; s = serre(u * 5); } if (T3.e === 'vague') { py = k * -6 + Math.sin(t * 5 - i * .55) * .28 * (1 - serre((t - 2.4) * 1.4)) * u; ry = k * 3; } if (T3.e === 'melange') { px = x + k * r * 26; py = k * r2 * 18; pz = k * 9 * (r + .6); rx = k * r * 9; rz = k * r2 * 9; } if (T3.e === 'loin') { pz = -k * 28; ry = k * 1.2; } if (T3.e === 'cotes') { px = x + k * (i % 2 ? 24 : -24); ry = k * 3; }
      m.position.set(px, py, pz); m.rotation.set(rx, ry, rz); m.scale.setScalar(u <= 0 ? .0001 : T0 * s); });
    const a = rebond(serre(t / .55)), f = doux(serre((t - 3.35) / .6)); T3.ic.scale.setScalar(a + .0001); T3.ic.rotation.y = (1 - a) * 5 + Math.sin(t * 1.5) * .35; T3.nb.scale.setScalar(rebond(serre((t - 1.5) / .5)) + .0001); T3.g.position.set(0, 6.3 + f * 4, -f * 7.5); T3.g.scale.setScalar(1 - f * .97); T3.g.rotation.y = Math.sin(t * .9) * .1 * (1 - f);
  }

  /* ---------- La caméra ---------- */
  const cP = new T.Vector3(0, 9, 30), cL = new T.Vector3(0, 5, -6), bP = new T.Vector3(), bL = new T.Vector3(); let vite = 2;
  function cadrer() {
    const t = temps, d = immobile() ? 0 : 1; vite = 2.3; bL.set(0, 5.7, -9); bP.set(Math.sin(t * .13) * .7 * d, 5.5 + Math.sin(t * .17) * .16 * d, 19.6); if (!V) { bP.set(Math.sin(t * .1) * 9 * d, 7.5, 22); bL.set(0, 6.4, -9); return; }
    const main = V.phase === 'jeu' && V.sc?.main && postes[V.sc.main];
    if (V.phase === 'salon') { bP.set(Math.sin(t * .15) * 1.5 * d, 5.9, 20.4); bL.set(0, 5.6, -9); }
    if (T3) { const u = immobile() ? 1 : doux(serre(T3.t / 3)); bP.set(-15 * (1 - u) * (V.ep.no % 2 ? 1 : -1), 6.6 + 7 * (1 - u) * (1 - u), 18.3 - Math.sin(u * 3.14) * 2.5); bL.set(0, 5.9, -3); vite = 9; } else if (V.phase === 'intro') { bP.set(Math.sin(t * .16) * .8 * d, 8.0, 11.3); bL.set(0, MUR.y - .05, -9); }
    if (V.phase === 'jeu' && petit) { bP.set(Math.sin(t * .12) * .45 * d + (main ? main.x * .1 : 0), 5.5, 19.4); bL.set(main ? main.x * .05 : 0, 5.35, -9); }
    if (main && !petit) { bP.set(main.x * .78 + (main.x > 0 ? -1.6 : 1.6) + Math.sin(t * .4) * .25 * d, 2.1 + main.k * 1.6, main.z + 5 + main.k * 3.8); bL.set(main.x * .95, .9 + main.k * 2.05, main.z - 1); vite = 4.6; }
    if (V.phase === 'scores') { bP.set(Math.sin(t * .2) * 1.3 * d, 5.1, 19.6); bL.set(0, 5.9, -7); } if (V.phase === 'suspense') { bP.set(Math.sin(t * .24) * 2.4 * d, 4.8, V.sus.roule ? 17 : 19); bL.set(0, 5.8, -6); vite = 1.4; } if (V.phase === 'final') { const u = serre((t - change) / 5); bP.set(Math.sin(t * .2) * 3 * d, 3 + u * 2, 13.4 + u * 7.2); bL.set(0, 5.2 - u * .15, -4); vite = 1.7; }
  }
  /* ---------- La page, collée sur le mur ---------- */
  let page = null, pl = 1, ph = 1; const coin = new T.Vector3(); let larg = 0, hautE = 0;
  const dims = () => { pl = Math.round(innerWidth * .78); ph = Math.round(pl * MUR.h / MUR.l); };
  function composer() { if (!page) return; dims(); page.style.width = pl + 'px'; page.style.height = ph + 'px'; jeu.composer(document.body.classList.contains('titre-3d') ? null : page, pl, ph, V); coller(); }
  function coller() { // la page suit la perspective du mur
    if (!page) return; const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => { coin.set(x * MUR.l / 2, MUR.y + y * MUR.h / 2, ZP).project(cam); return [(coin.x * .5 + .5) * larg, (-coin.y * .5 + .5) * hautE]; }), [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1 || 1, g = (sx * dy2 - dx2 * sy) / D, k = (dx1 * sy - sx * dy1) / D;
    page.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / pl, (y1 - y0 + g * y1) / pl, 0, g / pl, (x3 - x0 + k * x3) / ph, (y3 - y0 + k * y3) / ph, 0, k / ph, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(7)).join()})`;
  }

  /* ---------- Image par image ---------- */
  let niv = 2, compo = null, halo = null, der = 0; const force = params.get('qualite');
  function regler(n) {
    niv = n; const N = NIVEAUX[n]; larg = innerWidth; hautE = innerHeight; const px = Math.min(devicePixelRatio || 1, N.px * (larg < 1100 ? 1.4 : 1), 2560 / larg); R.setPixelRatio(px); R.setSize(larg, hautE, false); cam.aspect = larg / hautE; cam.fov = 2 * Math.atan(Math.tan(18 * Math.PI / 180) * Math.max(1, 1.74 / cam.aspect)) * 180 / Math.PI; cam.updateProjectionMatrix(); salle.poussiere.material.uniforms.px.value = px * hautE / 720;
    const om = !!N.ombre; if (cle.castShadow !== om) { cle.castShadow = om; R.shadowMap.enabled = om; S.traverse(o => { [].concat(o.material || []).forEach(m => { m.needsUpdate = true; }); }); } salle.sol.force.value = N.refl ? 1 : 0; if (N.refl) salle.cible2.setSize(Math.round(larg * px * N.refl), Math.round(hautE * px * N.refl)); compo?.dispose(); compo = null;
    if (N.halo) { compo = new T.EffectComposer(R, new T.WebGLRenderTarget(larg * px, hautE * px, { type: T.HalfFloatType, samples: 4 })); compo.addPass(new T.RenderPass(S, cam)); halo = new T.UnrealBloomPass(new T.Vector2(larg * px / 2, hautE * px / 2), .22, .5, 1); { // un point éblouissant isolé ne doit pas faire de flash : on moyenne quatre voisins en donnant peu de poids au plus fort
      const f = halo.materialHighPassFilter; f.fragmentShader = f.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );', `vec2 d = 1. / vec2( textureSize( tDiffuse, 0 ) ); vec4 texel = vec4( 0. ); float w = 0.;
        for ( int i = 0; i < 4; i ++ ) { vec3 c = texture2D( tDiffuse, vUv + d * vec2( i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1. ) ).rgb; float s = c.r + c.g + c.b; if ( ! ( s < 1e4 ) ) c = vec3( 0. ); c = clamp( c, 0., 4. ); float k = 1. / ( 1. + luminance( c ) * 2. ); texel.rgb += c * k; w += k; } texel = vec4( texel.rgb / w, 1. );`); f.needsUpdate = true;
    } compo.addPass(halo); compo.addPass(new T.OutputPass()); }
  }
  regler(force ? +force : 2); const secondes = []; let mesure = 0, lents = 0, monteOk = !force;
  function juger(dt) { // la qualité suit ce que l'écran sait faire
    if (force || document.hidden || dt > .5) return; secondes.push(dt); mesure += dt; if (mesure < 2.5) return; const m = [...secondes].sort((a, b) => a - b)[secondes.length >> 1]; secondes.length = 0; mesure = 0;
    if (m > 1 / 38) { monteOk = niv < 3 && monteOk; if (niv > 0) { if (niv === 3) monteOk = false; regler(niv - 1); lents = 0; } else if (m > 1 / 16 && ++lents > 2) { try { localStorage.setItem('lgq-3d', 'non'); } catch {} tropLent(); } } else if (m < 1 / 55 && monteOk && niv < 3 && devicePixelRatio * larg < 4000) regler(niv + 1);
  }
  let chrono = null, vivant = true;
  function image(dt, montrer = true) {
    temps += dt; const main = V?.phase === 'jeu' && !!V.sc?.main; animerTitre(dt); cadrer(); const k = 1 - Math.exp(-dt * vite); cP.lerp(bP, k); cL.lerp(bL, k); cam.position.copy(cP); cam.lookAt(cL); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    animerPostes(dt); animerVols(dt); animerConfettis(dt); const c = chrono?.(); salle.sol.chrono.value = c ? c.r : -1; salle.sol.urg.value = approche(salle.sol.urg.value, c && c.s <= 5 ? 1 : 0, dt, 3); jeu.cote.color.copy(salle.coul.cb.value).lerp(salle.coul.cc.value, .35); jeu.animer(temps, dt, main && !petit ? 0 : 1); salle.animer(temps, dt, { calme: petit ? .55 : 1, feux: main ? .07 : V?.phase === 'final' ? .24 : .15 }); coller(); if (!montrer) return;
    if (salle.sol.force.value) salle.refleter(R, cam); compo ? compo.render() : R.render(S, cam);
  }
  const boucle = n => { if (!vivant) return; const dt = (n - der) / 1000; der = n; try { image(Math.min(.06, Math.max(.001, dt))); } catch (e) { console.warn('Décor 3D arrêté', e); return tropLent(); } if (vivant) { juger(dt); requestAnimationFrame(boucle); } };
  const taille = () => { regler(niv); composer(); }; addEventListener('resize', taille); toileEl.addEventListener('webglcontextlost', e => { e.preventDefault(); if (vivant) tropLent(); });
  function detruire() { if (!vivant) return; vivant = false; removeEventListener('resize', taille); toileEl.remove(); document.body.classList.remove('d3', 'titre-3d', 'gros-plan'); if (page) page.style.cssText = ''; R.dispose(); }
  document.body.prepend(toileEl); document.body.classList.add('d3'); salle.colorer('nuit', true); salle.changer('studio');
  if (params.has('pas')) { R.info.autoReset = false; window.__studio = { image, get temps() { return temps; }, info: () => { const i = { ...R.info.render }; R.info.reset(); return i; } }; } else requestAnimationFrame(n => { der = n; requestAnimationFrame(boucle); });
  return {
    detruire,
    montrer(v, av, p) {
      const neuf = !av || av.phase !== v.phase || av.ep?.no !== v.ep?.no; if (neuf) { vague++; Object.values(postes).forEach(P => { P.vol = 0; }); change = temps; } V = v; petit = p;
      const ids = v.eq.map(e => e.id); for (const i in postes) if (!ids.includes(i)) { jeter(postes[i].g); delete postes[i]; }
      v.eq.forEach(e => { let P = postes[e.id]; if (P && (P.e.m !== e.m || P.e.c !== e.c)) { const x = P.x, z = P.z; jeter(P.g); P = postes[e.id] = creerPoste(e); P.x = x; P.z = z; P.k = but[e.id]?.k || 1; P.sous = 0; } if (!P) { P = postes[e.id] = creerPoste(e); if (v.phase === 'salon') { joieJusque[e.id] = temps + 3; salle.joie(.7); setTimeout(() => { if (V === v) placer(); }, 3100); } } P.e = e; });
      const main = v.phase === 'jeu' && v.sc?.main && v.eq.find(e => e.id === v.sc.main), k = v.phase === 'jeu' || v.phase === 'intro' ? v.ep.k : null; salle.changer(k ? familleDe(k) : 'studio'); salle.colorer(main && !p ? main.c : v.ep && k ? v.ep.coul : v.phase === 'salon' ? 'bleu' : v.phase === 'final' ? 'violet' : 'nuit'); document.body.classList.toggle('gros-plan', !!main && !p);
      if (v.phase === 'intro' && (neuf || !av)) lancerTitre(v.ep); else if (v.phase !== 'intro') finirTitre(); if (v.phase === 'final' && neuf) { pluie = 9; salle.joie(2.6); } if (v.phase === 'suspense' && v.sus.l.length !== av?.sus?.l?.length) salle.joie(.5);
      if (!neuf && v.phase === 'jeu') { const cache = v.eq.some(e => e.s == null), res = v.sc?.res?.length && !av.sc?.res?.length; if (res && v.sc.res.some(r => r.p > 0)) salle.joie(1.1); v.eq.forEach(e => { const a = av.eq.find(x => x.id === e.id), n = cache ? (res ? v.sc.res.filter(r => r.id === e.id).reduce((s, r) => s + r.p, 0) : 0) : a ? e.s - a.s : 0; if (n) voler(postes[e.id], n, String(e.s ?? '?')); }); }
      placer(); v.eq.forEach(e => { const P = postes[e.id], b = but[e.id]; if (!P.vol && b?.h0 === undefined) peindre(P, e.n, v.phase === 'salon' ? '' : b?.score ?? String(e.s ?? '?'), b?.score === '?' ? 0 : v.phase === 'final' && b.rang > 3 || v.phase === 'suspense' ? b?.rang : 0); });
    },
    /** La page vient d'être redessinée : on la recolle sur le mur et on refait les volumes. */
    poser(app, c) { chrono = c; page = app.querySelector('.tv-scene') || app.querySelector('main'); page?.classList.add('mural'); composer(); },
    coucou(id) { const P = postes[id]; if (!P || !V) return; joieJusque[id] = temps + 1.4; P.bond = 1; P.q.sauter(); tirer(P.x, 2.6 * P.k, P.z + .6, 14, 3.6); placer(); setTimeout(placer, 1500); }
  };
}
