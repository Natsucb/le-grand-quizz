// Écrans des équipes (téléphone, tablette) et écran TV.
import { h, ico, logo, decor, COULEURS, teinte, scene, resultats, bandeauParole, badgeMode, minuteur, battre, podium, classement, confettis, garderEveille, mel, pl, liste, devoilement, icoTheme, leverTitre } from './ui.js';
import { creerClient } from './net.js'; import * as son from './audio.js'; import qrcode from '../vendor/qrcode.mjs';
const app = document.getElementById('app');
const AMPOULES = Array.from({ length: 18 }, (_, i) => { const a = i / 9 * Math.PI; return `<circle class="amp" style="--i:${i}" cx="${(200 + 165 * Math.cos(a)).toFixed(1)}" cy="${(262 + 72 * Math.sin(a)).toFixed(1)}" r="7"/>`; }).join('');
const champignon = mot => `<svg viewBox="0 50 400 350" aria-hidden="true"><ellipse cx="200" cy="345" rx="196" ry="50" opacity=".22"/><path d="M14 262v52a186 84 0 0 0 372 0v-52z" fill="var(--socleo)"/><ellipse cx="200" cy="262" rx="186" ry="84" fill="var(--socle)"/><ellipse cx="200" cy="260" rx="146" ry="62" fill="#16103A"/>${AMPOULES}<clipPath id="fente"><path d="M0-80H400V258H336A136 57 0 0 1 64 258H0z"/></clipPath><g clip-path="url(#fente)"><g class="champ"><path d="M72 170v110a128 54 0 0 0 256 0v-110z" fill="var(--capo)"/><path d="M72 170C72 62 328 62 328 170A128 54 0 0 1 72 170z" fill="var(--cap)"/><path d="M104 138C118 104 160 94 196 93" stroke="var(--capl)" stroke-width="13" stroke-linecap="round" fill="none"/><text x="200" y="190">${mot}</text></g></g></svg>`;
/* L'éclair, l'onde et la secousse vivent hors de l'écran de jeu : ils survivent quand celui-ci est redessiné. */
function impact(x, y, zone) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !zone.animate) return;
  const pose = (cl, im, ms) => { const e = document.createElement('i'); e.className = cl; e.style.cssText = cl === 'onde' ? `left:${x}px;top:${y}px` : ''; document.body.append(e); e.animate(im, { duration: ms, easing: 'ease-out' }).finished.catch(() => {}).then(() => e.remove()); };
  pose('eclair', [{ opacity: .45 }, { opacity: 0 }], 300); pose('onde', [{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(11)', opacity: 0 }], 550);
  zone.animate([[0, 0], [-3, 5], [3, -2], [-1, 1], [0, 0]].map(([a, b]) => ({ transform: `translate(${a}px,${b}px)` })), 300);
}
const vibre = m => { try { navigator.vibrate?.(m); } catch {} };
const lireId = () => { let c; try { c = localStorage.getItem('lgq-id'); if (!c) { c = Math.random().toString(36).slice(2, 12); localStorage.setItem('lgq-id', c); } } catch { c = Math.random().toString(36).slice(2, 12); } return c; };
const lirePrenom = () => { try { return localStorage.getItem('lgq-prenom') || ''; } catch { return ''; } };
const theme = c => { document.body.dataset.sc = c; document.body.style.cssText = teinte(c).replace('--eq:', '--sc:').replace('--eqt:', '--sct:'); };
const bandeau = net => `<div class="coupure" ${net.enLigne() ? 'hidden' : ''}>${ico('wifi')}<span>Connexion au maître du jeu…</span></div>`;

/* ================= ÉQUIPE ================= */
export function ouvrirEquipe(code) {
  const cid = lireId(); let V = null, sig = '', brouillon = {}, edition = false, forme = null, choixEq = null, prenom = lirePrenom(), buzze = 0, appui = 0, encre = '#16103A';
  garderEveille();
  const net = creerClient(code, cid, { message: recu, etat: on => { const c = app.querySelector('.coupure'); if (c) c.hidden = on; if (on) net.envoyer({ t: 'salut', r: 'eq' }); } });
  const jeu = m => net.envoyer({ t: 'jeu', cle: V.cle, ...m });
  const moi = () => V && V.eq.find(e => e.id === V.moi);
  function recu(m) {
    if (m.t === 'plein') return mel('Cette équipe a déjà dix téléphones');
    if (m.t !== 'vue' || (V && m.seq < V.seq)) return; const avant = V; V = m;
    const e = moi(), s = V.sc;
    if (s?.in?.k === 'buzz' && s.main === V.moi && avant?.sc?.main !== V.moi) vibre([80, 40, 160]);
    if (s?.in?.k === 'bilan' && avant?.sc?.in?.k !== 'bilan') vibre(s.in.juste ? [40, 30, 40] : 250);
    if (V.phase === 'final' && avant && avant.phase !== 'final' && e && classement(V.eq).find(x => x.id === e.id).rang === 1) confettis();
    const n = JSON.stringify([V.phase, V.cle, V.par, V.sc, V.moi, V.prin, V.qui, principalAbsent(), V.ep, V.voile, V.sus, V.phase === 'jeu' || V.phase === 'intro' ? [e?.n, e?.c] : V.eq]);
    if (n !== sig) { if (!avant || avant.cle !== V.cle) { buzze = 0; if (s?.in?.k !== 'bac') brouillon = {}; } if (!edition || V.phase !== 'salon') rendre(); sig = n; }
    else { const x = app.querySelector('.eq-score'); if (x && e) x.textContent = e.s ?? '?'; const t = app.querySelector('.minuteur'); if (!!t !== !!V.chrono) rendre(); else if (t) { t.dataset.fin = V.chrono.fin; t.dataset.dur = V.chrono.dur; } }
  }
  const principalAbsent = () => { const e = moi(); return !!e && !V.prin && !e.on; };
  // Un nouveau téléphone crée une équipe ou en rejoint une ; rejoindre donne un buzzer de plus.
  function accueilEquipe() {
    theme('bleu'); const x = choixEq && choixEq !== 'liste' && choixEq !== 'neuve' && V.eq.find(q => q.id === choixEq);
    if (x) { theme(x.c); return `<main class="tel forme">${logo('petit')}<h1>${h(x.n)}</h1><form data-f="rejoindre"><label for="prenom">Votre prénom <small>(facultatif, pour savoir qui a buzzé)</small></label><input id="prenom" name="p" maxlength="14" value="${h(prenom)}" autocomplete="off"><button class="b go enorme">${ico('ok')}<span>Rejoindre l’équipe</span></button><button type="button" class="b" data-vers="liste">Retour</button></form></main>`; }
    if (choixEq === 'liste') return `<main class="tel forme">${logo('petit')}<h1>Quelle est votre équipe ?</h1><div class="liste-eq">${V.eq.map(q => `<button data-vers="${q.id}" style="${teinte(q.c)}"><b>${h(q.n)}</b><small>${q.t ? pl(q.t, 'téléphone') : 'Aucun téléphone'}</small></button>`).join('')}</div><button class="b" data-vers="">Retour</button></main>`;
    return `<main class="tel forme">${logo('petit')}<h1>Bienvenue !</h1><div class="liste-eq"><button data-vers="neuve" class="neuve"><b>Créer une équipe</b><small>Le premier téléphone de l’équipe, à poser au milieu</small></button><button data-vers="liste" class="rejoint"><b>Rejoindre une équipe</b><small>Un buzzer de plus pour une équipe déjà inscrite</small></button></div></main>`;
  }
  function formulaire() {
    if (!moi() && V.eq.length && choixEq !== 'neuve') return accueilEquipe();
    const e = moi(), pris = V.eq.filter(x => x.id !== V.moi).map(x => x.c), libres = Object.keys(COULEURS).filter(c => !pris.includes(c));
    forme = forme || { n: e?.n || '', c: e?.c || libres[0], b: e?.b || Object.keys(son.BUZZERS)[Math.floor(Math.random() * 8)] }; if (pris.includes(forme.c)) forme.c = libres[0] || forme.c; theme(forme.c);
    if (!e && V.eq.length >= 8) return `<main class="tel centre"><h1>Déjà huit équipes</h1><p>C’est le maximum, mais vous pouvez en rejoindre une.</p><button class="b go enorme" data-vers="liste">Rejoindre une équipe</button></main>`;
    return `<main class="tel forme">${logo('petit')}<form data-f="moi"><label for="nom">Nom de l’équipe</label><input id="nom" name="n" maxlength="18" value="${h(forme.n)}" placeholder="Les Incollables" autocomplete="off" required>
    <fieldset><legend>Couleur</legend><div class="couleurs">${Object.entries(COULEURS).map(([k, c]) => `<button type="button" data-c="${k}" style="${teinte(k)}" class="${forme.c === k ? 'on' : ''}" ${pris.includes(k) ? 'disabled' : ''} aria-label="${c[0]}" aria-pressed="${forme.c === k}"></button>`).join('')}</div></fieldset>
    <fieldset><legend>Son du buzzer</legend><div class="choixps">${Object.entries(son.BUZZERS).map(([k, n]) => `<button type="button" data-b="${k}" class="choixp ${forme.b === k ? 'on' : ''}" aria-pressed="${forme.b === k}">${n}</button>`).join('')}</div></fieldset>
    <button class="b go enorme">${ico('ok')}<span>${e ? 'Enregistrer' : 'Rejoindre la partie'}</span></button></form>
    ${!e && V.eq.length ? '<button class="b" data-vers="">Retour</button>' : ''}</main>`;
  }
  function saisie(i) {
    const e = moi();
    switch (i.k) {
      case 'attente': return i.t ? `<p class="patience">${h(i.t)}</p>` : '';
      case 'bilan': return `<div class="bilan ${i.juste ? 'bon' : 'rate'}">${ico(i.juste ? 'ok' : 'no')}<span>${i.juste ? 'Bien joué !' : i.rien ? 'Trop tard !' : 'Raté !'}</span></div>`;
      case 'buzz': { const a = i.main && V.eq.find(x => x.id === i.main), moiMain = i.main === V.moi;
        return `<button class="buzzer ${moiMain ? 'main' : ''} ${i.hors ? 'hors' : ''}" data-buzz ${!i.ouvert || i.hors ? 'disabled' : ''} aria-label="Buzzer">${champignon(moiMain ? 'À vous !' : i.hors ? 'Raté' : a ? '' : 'Buzz')}</button><p class="patience" role="status">${moiMain ? (V.qui ? `${h(V.qui)} a buzzé : une seule voix répond` : 'Une seule voix répond') : i.hors ? 'Vous ne pouvez plus répondre à celle-ci' : a ? `${h(a.n)} répond${V.qui ? ` (${h(V.qui)})` : ''}` : 'Soyez les premiers'}</p>`; }
      case 'nombre': return i.fait != null ? `<div class="geant">${h(i.fait.toLocaleString('fr-FR', { useGrouping: i.fait >= 10000 }))}</div><p class="patience">Réponse envoyée</p>` : `<form data-f="nombre" class="nombre"><div><input name="v" type="text" inputmode="decimal" value="${h(brouillon.nombre || '')}" aria-label="Votre estimation" autocomplete="off" placeholder="?"><span>${h(i.unite)}</span></div><button class="b go enorme">${ico('ok')}<span>Valider</span></button></form>`;
      case 'pret': return `<button class="b go enorme" data-j="partir">${ico('timer')}<span>Lancer les 60 secondes</span></button>`;
      case 'carte': case 'dessin': return `<div class="carte ${i.k}"><small>${i.nb} ${i.nb > 1 ? 'trouvés' : 'trouvé'}</small><strong>${h(i.carte.mot)}</strong>${i.carte.non ? `<ul>${i.carte.non.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}</div>${i.k === 'dessin' ? `<div class="toile"><canvas aria-label="Zone de dessin"></canvas><div class="encres">${['#16103A', '#E5342B', '#2447F9', '#0A8A5F', '#FF8A1F'].map(c => `<button data-e="${c}" style="background:${c}" aria-label="Couleur" class="${c === encre ? 'on' : ''}"></button>`).join('')}<button data-gomme aria-label="Tout effacer">${ico('trash')}</button></div></div>` : ''}<div class="duo"><button class="b" data-j="passe" data-n="${i.c}">${ico('skip')}<span>Passer</span></button><button class="b ok" data-j="trouve" data-n="${i.c}">${ico('ok')}<span>Trouvé !</span></button></div>`;
      case 'bac': return `<form data-f="bac" class="bac"><div class="lettre">${i.l}</div>${i.c.map((c, n) => `<label>${h(c)}<input name="b${n}" maxlength="40" value="${h(brouillon['b' + n] || '')}" ${i.fait ? 'disabled' : ''} autocomplete="off" autocapitalize="words"></label>`).join('')}${i.fait ? '<p class="patience">Copie rendue</p>' : `<button class="b go enorme">${ico('ok')}<span>Terminé !</span></button>`}</form>`;
    } return '';
  }
  function rendre() {
    document.body.className = 'eq'; const e = moi(); let c = '';
    if (!V) { theme('bleu'); c = `<main class="tel centre">${logo()}<p class="patience">Connexion à la partie ${h(code)}…</p><a class="lien" href="${location.pathname}">Changer de code</a></main>`; app.innerHTML = c; return; }
    if (!e || edition) { app.innerHTML = bandeau(net) + formulaire(); return; }
    theme(e.c); const tete = `<header class="eq-tete"><b>${h(e.n)}</b><strong class="eq-score">${e.s ?? '?'}</strong></header>${principalAbsent() ? `<button class="relais" data-r="${e.id}">${ico('tel')}<span>Téléphone principal absent. Répondre depuis celui-ci ?</span></button>` : ''}`;
    if (V.phase === 'salon') c = `<main class="tel centre"><h1>${V.prin ? 'Vous êtes inscrits !' : 'Buzzer prêt !'}</h1><p>${V.prin ? 'Posez ce téléphone au milieu de l’équipe : il sert de buzzer. Le maître du jeu lit les questions, vous répondez à voix haute.' : 'Votre téléphone sert de buzzer. Le maître du jeu lit les questions, vous répondez à voix haute.'}</p><p><b>Essayez votre buzzer :</b></p><button class="buzzer" data-essai aria-label="Tester le buzzer">${champignon('Buzz')}</button>${V.prin ? `<button class="b" data-edit>${ico('edit')}<span>Modifier l’équipe</span></button>` : `<button class="b" data-quitter>${ico('undo')}<span>Changer d’équipe</span></button>`}</main>`;
    if (V.phase === 'intro') c = `<main class="tel intro" style="${teinte(V.ep.coul)}"><p class="etiq">Épreuve ${V.ep.no} sur ${V.ep.sur}</p><span class="grosse-ico">${ico(V.ep.k)}</span><h1>${h(V.ep.nom)}</h1>${badgeMode(V.ep.mode)}<ul class="regles">${V.ep.regle.map(r => `<li>${r}</li>`).join('')}</ul></main>`;
    if (V.phase === 'jeu') { const s = V.sc, seul = ['carte', 'dessin', 'bac'].includes(s.in?.k); c = `<main class="tel jeu ${s.in ? 'k-' + s.in.k : ''}">${minuteur(V.chrono)}${seul ? '' : scene(s, V.prin || s.in?.k !== 'attente' ? 'equipe' : 'buzzer', V.eq)}${s.in ? saisie(s.in) : ''}${resultats(s.res, V.eq)}</main>`; }
    if (V.phase === 'scores' && V.voile) c = `<main class="tel centre"><h1>Scores cachés !</h1><p class="patience">${V.suiv ? 'Tout peut encore changer. On les dévoile après la dernière épreuve.' : 'La partie est finie. Le maître du jeu va les dévoiler.'}</p>${V.suiv ? `<p class="patience">Dernière épreuve : ${h(V.suiv)}</p>` : ''}</main>`;
    else if (V.phase === 'scores') { const r = classement(V.eq).find(x => x.id === e.id); c = `<main class="tel"><h1>${r.rang === 1 ? (V.eq.filter(x => x.s === e.s).length > 1 ? 'À égalité en tête !' : 'En tête !') : `${r.rang}e place`}</h1>${podium(V.eq, 'tel' + V.suiv)}${V.suiv ? `<p class="patience">Prochaine épreuve : ${h(V.suiv)}</p>` : ''}</main>`; }
    if (V.phase === 'suspense') { const r = V.sus.l.find(x => x.id === e.id); c = `<main class="tel">${r ? `<p class="ma-place">Vous finissez ${r.rang}e</p>` : ''}${devoilement(V.sus, 'tel', e.id)}</main>`; }
    if (V.phase === 'final') { const r = classement(V.eq).find(x => x.id === e.id); c = `<main class="tel"><h1>${r.rang === 1 ? 'Victoire !' : `${r.rang}e place`}</h1>${podium(V.eq)}<p class="patience">Merci d’avoir joué au grand Quizz</p></main>`; }
    app.innerHTML = bandeau(net) + tete + (V.phase === 'jeu' ? bandeauParole(V.par, V.eq, V.moi) : '') + c; const t = app.querySelector('canvas'); if (t) toile(t); battre(net.heureHote());
  }
  function toile(c) {
    const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; c.width = r.width * d; c.height = r.height * d; const x = c.getContext('2d'); x.scale(d, d); x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; let p = null;
    const pos = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); p = pos(e); x.strokeStyle = encre; x.beginPath(); x.moveTo(...p); x.lineTo(p[0] + .1, p[1]); x.stroke(); };
    c.onpointermove = e => { if (!p) return; const q = pos(e); x.strokeStyle = encre; x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); p = q; }; c.onpointerup = c.onpointercancel = () => { p = null; };
  }
  app.addEventListener('pointerdown', ev => { son.debloquer(); const b = ev.target.closest('[data-buzz],[data-essai]'); if (!b || b.disabled) return; ev.preventDefault(); buzzer(b, ev.clientX, ev.clientY); });
  for (const n of ['pointerup', 'pointercancel', 'keyup', 'blur']) addEventListener(n, relever);
  function relever() { setTimeout(() => app.querySelector('.enfonce')?.classList.remove('enfonce'), Math.max(0, 160 - (Date.now() - appui))); }
  function buzzer(b, x, y) {
    if (b.classList.contains('enfonce')) return; const envoi = Date.now() - buzze >= 700; if (envoi) { buzze = Date.now(); net.envoyer({ t: 'buzz', at: Math.round(net.heureHote()) }); }
    if (x == null) { const r = b.getBoundingClientRect(); x = r.x + r.width / 2; y = r.y + r.height / 2; }
    appui = Date.now(); b.classList.add('enfonce'); son.choc(); vibre([25, 25, 50]); impact(x, y, app); if (!envoi) return;
    if (b.dataset.essai !== undefined) son.jouer('buzz-' + moi().b); }
  addEventListener('keydown', ev => { if ((ev.key === ' ' || ev.key === 'Enter') && !/INPUT|BUTTON/.test(ev.target.tagName) || (ev.key === ' ' || ev.key === 'Enter') && ev.target.closest?.('.buzzer')) { const b = app.querySelector('.buzzer:not(:disabled)'); if (b) { ev.preventDefault(); if (!ev.repeat) { son.debloquer(); buzzer(b); } } } });
  app.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.vers !== undefined) { choixEq = d.vers || null; rendre(); } else if (d.quitter !== undefined) { choixEq = 'liste'; net.envoyer({ t: 'quitter' }); }
    else if (d.c) { forme.n = app.querySelector('#nom').value; forme.c = d.c; rendre(); } else if (d.b) { forme.n = app.querySelector('#nom').value; forme.b = d.b; son.jouer('buzz-' + d.b); rendre(); }
    else if (d.r) { net.envoyer({ t: 'rejoindre', reprend: d.r, p: prenom }); } else if (d.edit !== undefined) { edition = true; forme = null; rendre(); }
    else if (d.e) { encre = d.e; app.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('on', x.dataset.e === encre)); } else if (d.gomme !== undefined) { const c = app.querySelector('canvas'); c.getContext('2d').clearRect(0, 0, c.width, c.height); }
    else if (d.j) { vibre(30); jeu({ k: d.j, v: d.s || +d.v || 0, c: d.n != null ? +d.n : undefined }); }
  });
  let attente; const copie = fini => { const v = [0, 1, 2, 3, 4].map(n => brouillon['b' + n] || ''); jeu({ k: 'bac', v, fini }); };
  app.addEventListener('input', ev => { const n = ev.target.name; if (!n) return; if (n === 'v') brouillon.nombre = ev.target.value; if (/^b\d$/.test(n)) { brouillon[n] = ev.target.value; clearTimeout(attente); attente = setTimeout(() => copie(false), 250); } if (n === 'n' && forme) forme.n = ev.target.value; });
  app.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target.dataset.f;
    if (f === 'moi') { son.debloquer(); net.envoyer({ t: 'rejoindre', n: ev.target.n.value, c: forme.c, b: forme.b }); edition = false; sig = ''; }
    if (f === 'rejoindre') { son.debloquer(); prenom = ev.target.p.value.trim(); try { localStorage.setItem('lgq-prenom', prenom); } catch {} net.envoyer({ t: 'rejoindre', reprend: choixEq, p: prenom }); sig = ''; }
    if (f === 'nombre') { const v = parseFloat(ev.target.v.value.replace(/[\s\u202f]/g, '').replace(',', '.')); if (Number.isFinite(v)) jeu({ k: 'nombre', v }); else mel('Entrez un nombre'); }
    if (f === 'bac') { clearTimeout(attente); copie(true); }
  });
  setInterval(() => battre(net.heureHote()), 200); rendre();
}

/* ================= TV ================= */
export function ouvrirTv(code) {
  const cid = 'tv' + Math.random().toString(36).slice(2, 10); let V = null, sig = '', url = null; garderEveille(); son.debloquer();
  const net = creerClient(code, cid, { etat: on => { const c = app.querySelector('.coupure'); if (c) c.hidden = on; if (on) net.envoyer({ t: 'salut', r: 'tv' }); }, message(m) {
    if (m.t === 'son') return son.jouer(m.n); if (m.t === 'fond') return son.musique(m.n);
    if (m.t === 'extrait') { url = m.url; const p = son.extrait(m.cmd, m.url); p && p.catch && p.catch(e => { if (e.name === 'NotAllowedError') mel('Cliquez sur cet écran pour activer le son'); else if (e.name !== 'AbortError') net.envoyer({ t: 'panne' }); }); return; }
    if (m.t !== 'vue' || (V && m.seq < V.seq)) return; const av = V; V = m; if (V.phase !== 'intro') { son.finJingle(); leverTitre(null); } son.preparer(V.pre); if (V.phase === 'final' && av && av.phase !== 'final') confettis();
    const n = JSON.stringify({ ...V, seq: 0, chrono: 0, eq: V.eq.map(e => ({ ...e, s: V.phase === 'jeu' ? 0 : e.s })) }); if (n !== sig) { sig = n; rendre(); } else { const t = app.querySelector('.minuteur'); if (!!t !== !!V.chrono) rendre(); else if (t) t.dataset.fin = V.chrono.fin; const s = app.querySelector('.tv-scores'); if (s) s.outerHTML = scores(); }
  } });
  document.addEventListener('pointerdown', () => son.debloquer());
  const charge = {}; const precharger = u => { if (u && !charge[u]) { const i = charge[u] = new Image(); i.referrerPolicy = 'no-referrer'; i.src = u; } };
  const scores = () => { const a = V.sc?.main || V.sc?.tour; return `<ul class="tv-scores">${V.eq.map(e => `<li style="${teinte(e.c)}" class="${a === e.id ? 'actif' : ''}"><b>${h(e.n)}</b><strong>${e.s ?? '?'}</strong></li>`).join('')}</ul>`; };
  function rendre() {
    document.body.className = 'tv'; let c = '';
    if (!V) { theme('bleu'); app.innerHTML = `<main class="tv-centre">${decor()}${logo()}<p>Connexion à la partie ${h(code)}…</p><a class="lien" href="${location.pathname}">Changer de code</a></main>`; return; }
    theme(V.ep ? V.ep.coul : 'bleu');
    if (V.phase === 'salon') { const q = qrcode(0, 'M'); q.addData(`${location.origin}${location.pathname}?c=${V.code}`); q.make(); c = `<main class="tv-salon">${decor()}<div>${logo()}<ul class="tv-eqs">${V.eq.map(e => `<li style="${teinte(e.c)}">${h(e.n)}</li>`).join('')}</ul></div><div class="tv-invite"><div class="qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><p>Scannez pour jouer, ou ouvrez<br>${h((location.host + location.pathname).replace(/\/$/, ''))}</p><p class="code">${V.code}</p></div></main>`; }
    if (V.phase === 'intro') c = `<main class="intro">${decor()}<p class="etiq">Épreuve ${V.ep.no} sur ${V.ep.sur}</p><span class="grosse-ico">${ico(V.ep.k)}</span><h1>${h(V.ep.nom)}</h1>${badgeMode(V.ep.mode)}<ul class="regles">${V.ep.regle.map(r => `<li>${r}</li>`).join('')}</ul></main>${leverTitre(V.ep)}`;
    if (V.phase === 'jeu') { precharger(V.sc.pre); const g = V.sc.main && V.eq.find(e => e.id === V.sc.main); c = `<main class="tv-jeu">${decor()}<header><span>${ico(V.ep.k)}${h(V.ep.nom)}</span></header>${bandeauParole(V.par, V.eq)}<section class="tv-scene ${V.sc.res?.length ? 'rev' : ''}">${V.sc.th ? `<span class="fond-th">${ico(icoTheme(V.sc.th))}</span>` : ''}${scene(V.sc, 'tv', V.eq)}${resultats(V.sc.res, V.eq)}</section>${minuteur(V.chrono)}${g ? `<div class="main-a" style="${teinte(g.c)}">${ico('buzz')}<span>${h(g.n)}${V.qui ? ` <small>${h(V.qui)}</small>` : ''}</span></div>` : ''}${scores()}</main>`; }
    if (V.phase === 'suspense') c = `<main class="tv-podium">${decor()}${devoilement(V.sus, 'tv')}</main>`;
    if (V.phase === 'scores' && V.voile) c = `<main class="tv-podium">${decor()}<h1>Scores cachés !</h1><p class="suivante">${V.suiv ? 'Tout peut encore changer. On les dévoile après la dernière épreuve.' : 'La partie est finie. Le maître du jeu va les dévoiler.'}</p>${V.suiv ? `<p class="suivante">Dernière épreuve : <b>${h(V.suiv)}</b></p>` : ''}</main>`;
    else if (V.phase === 'scores') c = `<main class="tv-podium">${decor()}<h1>Classement</h1>${podium(V.eq, 'tv' + V.suiv)}${V.suiv ? `<p class="suivante">Prochaine épreuve : <b>${h(V.suiv)}</b></p>` : ''}</main>`;
    if (V.phase === 'final') { const w = classement(V.eq).filter(e => e.rang === 1); if (w[0]) theme(w[0].c); c = `<main class="tv-podium final">${decor()}<p class="sous">${w.length > 1 ? 'Égalité au sommet' : 'Victoire de'}</p><h1>${liste(w.map(e => h(e.n)))}</h1>${podium(V.eq)}</main>`; }
    app.innerHTML = bandeau(net) + c; battre(net.heureHote());
  }
  son.lecteur.addEventListener('error', () => { if (url && son.lecteur.src === url) net.envoyer({ t: 'panne' }); });
  setInterval(() => battre(net.heureHote()), 200); rendre();
}
