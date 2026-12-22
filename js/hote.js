// Écran du maître du jeu : il détient l'état de la partie et l'envoie aux autres écrans.
import { h, ico, logo, decor, COULEURS, teinte, pl, pts, scene, resultats, badgeMode, minuteur, battre, podium, classement, confettis, garderEveille, mel } from './ui.js';
import { EPREUVES, FORMULES, duree, parole, carton, MODES, mode } from './epreuves.js';
import { THEMES, STYLES, ECRANS, tirer, total, nbVues, oublierVues } from './contenu.js';
import { creerHote } from './net.js'; import * as son from './audio.js'; import qrcode from '../vendor/qrcode.mjs';

const CLE = 'lgq-partie', app = document.getElementById('app');
let G, net, vus = {}, panneau = null, minuterie, buzzEnCours = null, essai = null, etatNet = {}, signature = '';
const id = () => Math.random().toString(36).slice(2, 8);
const code = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.floor(Math.random() * 23)]).join('');
const neuve = () => ({ code: code(), phase: 'salon', eq: [], prog: FORMULES.classique.liste.map(([k, n]) => ({ k, n })), formule: 'classique', ri: -1, R: null, hist: [], exclus: [], sonTv: false, vol: .9, muet: false });
const adresse = () => `${location.origin}${location.pathname}?c=${G.code}`;
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(G)); } catch {} };
export const partieEnCours = () => { try { const g = JSON.parse(localStorage.getItem(CLE)); return g && g.phase !== 'salon' && g.phase !== 'final' ? g : null; } catch { return null; } };

/* ---------- outils donnés aux épreuves ---------- */
const moteur = () => EPREUVES[G.R.k].m;
const enLigne = e => e.cid && vus[e.cid] && Date.now() - vus[e.cid] < 9000;
const sonner = (nom) => { if (G.sonTv) clients('tv').forEach(c => net.envoyer(c, { t: 'son', n: nom })); else son.jouer(nom); };
const H = {
  eq: () => G.eq, team: i => G.eq.find(e => e.id === i), enLigne, sfx: sonner,
  fond(n) { G.fond = n; if (G.sonTv) clients('tv').forEach(c => net.envoyer(c, { t: 'fond', n })); else son.musique(n); },
  chrono(s) { G.R.chrono = { fin: Date.now() + s * 1000, dur: s * 1000 }; }, reste: () => G.R.chrono ? G.R.chrono.fin - Date.now() : 0,
  stop() { G.R.chrono = null; tic(false); },
  ouvrir() { G.R.ouvertA = Date.now(); buzzEnCours = null; },
  gagne(i, p, txt) { const e = H.team(i); if (!e) return; e.s += p; G.R.res.push({ id: i, p, txt }); G.R.gains[i] = (G.R.gains[i] || 0) + p; if (p) G.hist.push([i, p]); },
  tirer(b, n, marquer = true, deja = []) { const ex = b === 'btm' || b === 'bte' ? G.exclus.filter(x => STYLES[x] || ECRANS[x]) : G.exclus; let l = tirer(b, n + deja.length, ex, marquer && b !== 'echelle'); if (deja.length) l = l.filter(x => !deja.includes(x.q || x.mot)).slice(0, n); return l; },
  extrait: (cmd, m) => jouerExtrait(cmd, m),
  apres: (ms, f) => setTimeout(() => { f(); maj(); }, ms),
  puceEq: (e, a, v, txt) => `<${a ? `button data-a="${a}" data-v="${v}"` : 'span'} class="puce-eq" style="${teinte(e.c)}">${h(e.n)}${txt !== '' ? ` <b>${txt}</b>` : ''}</${a ? 'button' : 'span'}>`,
  fin() { H.fond(null); tic(false); G.phase = 'scores'; G.R = null; sonner('applaudissements'); }
};
let extraitUrl = null, source = null;
async function jouerExtrait(cmd, m) {
  if (cmd === 'charger') { essai = {}; extraitUrl = null; source = await son.sources(m); extraitUrl = source.immediat || await source.suivant(essai); if (extraitUrl) diffuser('charger'); return; }
  if (cmd === 'stop') { diffuser('stop'); return; }
  if (!extraitUrl && source) extraitUrl = await source.suivant(essai);
  if (extraitUrl) return diffuser(cmd);
  panneExtrait();
}
function diffuser(cmd) { if (G.sonTv) { clients('tv').forEach(c => net.envoyer(c, { t: 'extrait', cmd, url: extraitUrl })); return; } const p = son.extrait(cmd, extraitUrl); p && p.catch && p.catch(e => { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') secours(); }); }
let enSecours = false;
async function secours() { if (enSecours || !source) return; enSecours = true; const u = await source.suivant(essai); enSecours = false; if (u) { extraitUrl = u; if (G.R?.son) diffuser('jouer'); else diffuser('charger'); } else panneExtrait(); }
function panneExtrait() { if (!G.R || !G.R.items[G.R.i]?.m) return; G.R.son = false; mel('Extrait introuvable : vérifiez la connexion, ou passez au suivant.'); maj(); }
son.lecteur.addEventListener('error', () => { if (extraitUrl && son.lecteur.src === extraitUrl) secours(); });
son.lecteur.addEventListener('ended', () => { if (G?.R?.son) { G.R.son = false; maj(); } });

/* ---------- réseau ---------- */
const roles = {}; const clients = r => Object.keys(roles).filter(c => roles[c] === r && Date.now() - (vus[c] || 0) < 15000);
function vue(cid) {
  const e = G.eq.find(x => x.cid === cid), R = G.R, ep = R && EPREUVES[R.k];
  const v = { t: 'vue', seq: G.seq = Math.max((G.seq || 0) + 1, Date.now()), phase: G.phase, code: G.code, moi: e ? e.id : null, eq: G.eq.map(x => ({ id: x.id, n: x.n, c: x.c, s: x.s, b: x.b, on: !!enLigne(x) })), fond: G.sonTv ? G.fond : null };
  if (G.phase === 'intro' || G.phase === 'jeu') { const p = G.prog[G.ri], x = EPREUVES[p.k]; v.ep = { k: p.k, nom: x.nom, coul: x.coul, regle: x.regle, mode: MODES[mode(p.k)], no: G.ri + 1, sur: G.prog.length }; }
  if (R && ep) { v.ep.i = R.i + 1; v.ep.n = R.items.length; v.cle = `${G.ri}.${R.i}.${R.etape}`; v.sc = ep.m.scene(R, e ? e.id : null, H); v.par = parole(R); v.chrono = R.chrono; }
  if (G.phase === 'scores') { v.suiv = G.prog[G.ri + 1] ? EPREUVES[G.prog[G.ri + 1].k].nom : null; }
  return v;
}
const pousser = () => net && Object.keys(roles).forEach(c => { if (Date.now() - (vus[c] || 0) < 20000) net.envoyer(c, vue(c)); });
function recevoir(cid, m) {
  const absent = !vus[cid] || Date.now() - vus[cid] > 9000; vus[cid] = Date.now();
  if (m.t === 'ping') { net.envoyer(cid, { t: 'pong', c: m.c, h: Date.now() }); if (absent && roles[cid]) maj(); return; }
  const e = G.eq.find(x => x.cid === cid);
  if (m.t === 'salut') { roles[cid] = m.r === 'tv' ? 'tv' : 'eq'; if (e || m.r === 'tv') maj(); else net.envoyer(cid, vue(cid)); return; }
  if (m.t === 'rejoindre') {
    const nom = String(m.n || '').trim().slice(0, 18) || 'Équipe', c = COULEURS[m.c] ? m.c : 'bleu', b = son.BUZZERS[m.b] ? m.b : 'klaxon';
    const libre = c0 => !G.eq.some(x => x.c === c0 && x !== e), coul = libre(c) ? c : Object.keys(COULEURS).find(libre) || c;
    if (e) Object.assign(e, { n: nom, c: coul, b }); else if (m.reprend) { const x = H.team(m.reprend); if (x && !enLigne(x)) { x.cid = cid; } } else if (G.eq.length < 8) { G.eq.push({ id: id(), n: nom, c: coul, b, s: 0, cid }); sonner('buzz-' + b); }
    roles[cid] = 'eq'; maj(); return;
  }
  if (m.t === 'panne') { if (G.sonTv) secours(); return; }
  if (!e) return;
  if (m.t === 'buzz') return buzzer(e, m);
  if (m.t === 'jeu' && G.phase === 'jeu' && (!m.cle || m.cle === `${G.ri}.${G.R.i}.${G.R.etape}` || m.k === 'bac')) { moteur().msg(G.R, H, e.id, m); maj(); }
}
// Arbitrage : on attend 180 ms après le premier buzz reçu et on garde l'appui le plus ancien, réseau lent ou non.
function buzzer(e, m) {
  if (G.phase === 'salon') { sonner('buzz-' + e.b); return; }
  const R = G.R; if (G.phase !== 'jeu' || R.etape !== 'ouvert' || !moteur().buzz || R.hors.includes(e.id)) return;
  const t = Math.min(Date.now(), Math.max(R.ouvertA, Date.now() - 1500, m.at || Date.now()));
  if (buzzEnCours) { buzzEnCours.l.push({ e, t }); return; }
  const b = buzzEnCours = { l: [{ e, t }], i: R.i };
  setTimeout(() => { if (buzzEnCours !== b) return; buzzEnCours = null; if (!G.R || G.R !== R || R.i !== b.i || R.etape !== 'ouvert') return; b.l.sort((x, y) => x.t - y.t); moteur().buzz(R, H, b.l[0].e.id); maj(); }, 180);
}

/* ---------- déroulé ---------- */
function maj() { sauver(); rendre(); pousser(); }
function lancer(i) { G.ri = i; G.phase = 'intro'; G.R = null; H.fond(null); sonner('manche'); }
function demarrer() { const p = G.prog[G.ri]; G.R = { k: p.k, i: 0, res: [], gains: {}, chrono: null }; G.phase = 'jeu'; EPREUVES[p.k].m.init(G.R, H, p.n); }
let ticOn = false; function tic(v) { if (v === ticOn) return; ticOn = v; if (G.sonTv) return; v ? son.jouer('tictac', { boucle: true, gain: .8 }) : son.arreter('tictac'); }
function battement() {
  battre(Date.now()); const R = G.R;
  if (G.phase === 'jeu' && R && R.chrono) { const r = R.chrono.fin - Date.now(); tic(r > 0 && r <= 5000); if (r <= 0) { R.chrono = null; tic(false); moteur().temps(R, H); maj(); } }
  const s = G.eq.map(e => +!!enLigne(e)).join('') + clients('tv').length; if (s !== signature) { signature = s; rendre(); pousser(); }
}

/* ---------- rendu ---------- */
const btn = b => `<button class="b ${b.k}" data-a="${b.a}" ${b.v !== '' ? `data-v="${h(b.v)}"` : ''} ${b.off ? 'disabled' : ''}>${b.i ? ico(b.i) : ''}<span>${h(b.l)}</span></button>`;
const qr = () => { const q = qrcode(0, 'M'); q.addData(adresse()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
const carteQr = () => `<div class="qr">${qr()}</div>`;
const minutes = () => Math.round(G.prog.reduce((n, p) => n + duree(p.k, p.n, G.eq.length || 3), 0));
const duréeTxt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;

function salon() {
  const dispo = Object.keys(COULEURS).some(c => !G.eq.some(e => e.c === c));
  return `<div class="salon"><header class="salon-tete">${logo('petit')}<div class="outils">${outil('son', G.muet ? 'muet' : 'son', 'Son')}${outil('regler', 'gear', 'Réglages')}${outil('plein', 'full', 'Plein écran')}</div></header>
  <section class="bloc rejoindre"><h2>Les équipes</h2><div class="invite">${carteQr()}<div><p>Scannez avec le téléphone de l’équipe, ou ouvrez</p><p class="url">${h((location.host + location.pathname).replace(/\/$/, ''))}</p><p>et entrez le code</p><p class="code">${G.code}</p></div></div>
  <ul class="eqs">${G.eq.map(e => `<li style="${teinte(e.c)}"><span class="etat ${e.cid ? (enLigne(e) ? 'on' : 'off') : 'sans'}"></span><b>${h(e.n)}</b><small>${e.cid ? (enLigne(e) ? 'Connectée' : 'Hors ligne') : 'Sans téléphone'}</small><button data-g="suppr" data-v="${e.id}" aria-label="Retirer ${h(e.n)}">${ico('trash')}</button></li>`).join('') || '<li class="vide">Aucune équipe pour l’instant. Il en faut au moins deux.</li>'}</ul>
  ${G.eq.length < 8 && dispo ? `<form data-f="eq" class="ajout"><input name="n" maxlength="18" placeholder="Équipe sans téléphone" aria-label="Nom d’une équipe sans téléphone" autocomplete="off"><button class="b petit">${ico('plus')}<span>Ajouter</span></button></form>` : ''}
  <p class="tv-lien">${ico('tv')}<span>${clients('tv').length ? 'Écran TV connecté.' : `Une TV ? Ouvrez l’adresse ci-dessus sur l’ordinateur relié, choisissez « Écran TV » et entrez <b>${G.code}</b>.`}</span></p></section>
  <section class="bloc programme"><h2>Le programme <small>environ ${duréeTxt(minutes())}</small></h2><div class="formules">${Object.entries(FORMULES).map(([k, f]) => `<button data-g="formule" data-v="${k}" class="${G.formule === k ? 'on' : ''}">${f.nom}</button>`).join('')}</div>
  <ol class="prog">${G.prog.map((p, i) => { const e = EPREUVES[p.k]; return `<li style="${teinte(e.coul)}"><span class="pastille">${ico(p.k)}</span><div><b>${h(e.nom)}</b>${badgeMode(MODES[mode(p.k)])}<small>${e.court}</small></div><span class="pas"><button data-g="n" data-v="${i}:-1" aria-label="Moins">−</button><b>${p.n}</b><button data-g="n" data-v="${i}:1" aria-label="Plus">+</button><small>${e.u}${e.tour ? ' par équipe' : ''}</small></span><span class="ord"><button data-g="monte" data-v="${i}" aria-label="Monter ${h(e.nom)}" ${i ? '' : 'disabled'}>${ico('up')}</button><button data-g="desc" data-v="${i}" aria-label="Descendre ${h(e.nom)}" ${i < G.prog.length - 1 ? '' : 'disabled'}>${ico('down')}</button><button data-g="oter" data-v="${i}" aria-label="Retirer ${h(e.nom)}">${ico('trash')}</button></span></li>`; }).join('')}</ol>
  <button class="b large" data-g="catalogue">${ico('plus')}<span>Ajouter une épreuve</span></button></section>
  <footer class="salon-pied"><button class="b go enorme" data-g="partir" ${G.eq.length < 2 || !G.prog.length ? 'disabled' : ''}>${ico('play')}<span>${G.eq.length < 2 ? 'En attente de deux équipes' : 'Lancer la partie'}</span></button></footer></div>`;
}
const outil = (g, i, l) => `<button class="outil" data-g="${g}" aria-label="${l}" title="${l}">${ico(i)}</button>`;
const rail = () => `<aside class="rail"><h2>Scores</h2><ul>${classement(G.eq).map(e => `<li style="${teinte(e.c)}" class="${G.R && ((G.R.etape === 'main' && G.R.main === e.id) || sceneTour() === e.id) ? 'actif' : ''}"><span class="etat ${e.cid ? (enLigne(e) ? 'on' : 'off') : 'sans'}"></span><b>${h(e.n)}</b><strong>${e.s}</strong><span class="pm"><button data-g="pt" data-v="${e.id}:-1" aria-label="Retirer un point à ${h(e.n)}">−</button><button data-g="pt" data-v="${e.id}:1" aria-label="Donner un point à ${h(e.n)}">+</button></span></li>`).join('')}</ul></aside>`;
const sceneTour = () => { const R = G.R; return R && EPREUVES[R.k].tour ? (R.k === 'echelle' && (R.etape === 'ouvert' || R.etape === 'main') ? null : R.items[R.i]) : R.k === 'encheres' ? R.eq : null; };
const barre = (t, s) => `<header class="mj-barre"><div class="mj-titre">${t}<small>${s}</small></div><div class="outils">${G.phase === 'jeu' ? outil('carton', 'chut', 'Carton : une équipe parle sans la main') : ''}${outil('boite', 'mega', 'Boîte à sons')}${outil('annuler', 'undo', 'Annuler les derniers points')}${outil('son', G.muet ? 'muet' : 'son', 'Son')}${outil('inviter', 'qr', 'Code de la partie')}${outil('menu', 'list', 'Menu de la partie')}</div></header>`;

function rendre() {
  const col = G.phase === 'intro' || G.phase === 'jeu' ? EPREUVES[G.prog[G.ri].k].coul : 'bleu'; let c = '';
  document.body.className = 'mj ph-' + G.phase; document.body.dataset.sc = col; document.body.style.cssText = teinte(col).replace('--eq:', '--sc:').replace('--eqt:', '--sct:');
  if (G.phase === 'salon') c = salon();
  if (G.phase === 'intro') { const p = G.prog[G.ri], e = EPREUVES[p.k]; c = barre(`Épreuve ${G.ri + 1} sur ${G.prog.length}`, '') + `<main class="intro">${decor()}<span class="grosse-ico">${ico(p.k)}</span><h1>${h(e.nom)}</h1>${badgeMode(MODES[mode(p.k)])}<ul class="regles">${e.regle.map(r => `<li>${r}</li>`).join('')}</ul><div class="mj-btns"><button class="b" data-g="passer">${ico('skip')}<span>Sauter</span></button><button class="b go" data-g="demarrer">${ico('play')}<span>C’est parti</span></button></div></main>`; }
  if (G.phase === 'jeu') {
    const R = G.R, e = EPREUVES[R.k], s = e.m.scene(R, null, H), m = e.m.mj(R, H), g = R.etape === 'main' && H.team(R.main);
    c = barre(h(e.nom), `${R.i + 1} sur ${R.items.length}`) + `<main class="mj-jeu"><section class="mj-scene">${g ? `<div class="main-a" style="${teinte(g.c)}">${ico('buzz')}<span>La main : ${h(g.n)}</span></div>` : ''}${minuteur(R.chrono)}${m.lire ? `<h2 class="question">${h(m.lire)}</h2>` : scene({ ...s, rep: null, note: null }, 'mj')}</section>
    ${m.sec ? `<div class="secret ${m.petit ? 'petit' : ''}"><small>${ico('eye')} Pour vos yeux seulement</small><strong>${m.sec}</strong>${m.note ? `<p>${h(m.note)}</p>` : ''}</div>` : ''}<div class="mj-plus">${m.plus || ''}${resultats(s.res, G.eq)}</div><div class="mj-btns">${m.btns.map(btn).join('')}</div></main>${rail()}`;
  }
  if (G.phase === 'scores') { const reste = G.prog.slice(G.ri + 1), n = G.ri + 1; c = barre('Classement', `après ${pl(n, 'épreuve')}`) + `<main class="mj-scores">${podium(G.eq)}<section class="suite"><h2>${reste.length ? 'La suite' : 'C’était la dernière épreuve'}</h2><ol>${reste.map((p, i) => `<li><button data-g="aller" data-v="${n + i}" style="${teinte(EPREUVES[p.k].coul)}">${ico(p.k)}<span>${h(EPREUVES[p.k].nom)}</span></button></li>`).join('')}</ol><button class="b petit" data-g="catalogue">${ico('plus')}<span>Ajouter une épreuve</span></button></section><div class="mj-btns">${reste.length ? `<button class="b" data-g="finir">${ico('trophy')}<span>Finir maintenant</span></button><button class="b go" data-g="aller" data-v="${n}">${ico('next')}<span>${h(EPREUVES[reste[0].k].nom)}</span></button>` : `<button class="b go" data-g="finir">${ico('trophy')}<span>Annoncer les vainqueurs</span></button>`}</div></main>`; }
  if (G.phase === 'final') { const w = classement(G.eq).filter(e => e.rang === 1); c = `<main class="final">${decor()}${logo('petit')}<h1>${w.length > 1 ? 'Égalité !' : h(w[0]?.n || '')}</h1><p class="sous">${w.length > 1 ? w.map(e => h(e.n)).join(' et ') : 'Victoire au grand Quizz !'}</p>${podium(G.eq)}<div class="mj-btns"><button class="b" data-g="catalogue">${ico('plus')}<span>Une épreuve de plus</span></button><button class="b go" data-g="rejouer">${ico('play')}<span>Nouvelle partie, mêmes équipes</span></button></div></main>`; }
  const y = app.querySelector('.salon,.mj-jeu,.mj-scores')?.scrollTop || 0, sy = scrollY, ae = document.activeElement, foc = ae?.name === 'n' ? ae.value : null, num = ae?.dataset?.num;
  app.innerHTML = c + (panneau ? volet() : ''); const z = app.querySelector('.salon,.mj-jeu,.mj-scores'); if (z) z.scrollTop = y; scrollTo(0, sy);
  if (foc != null) { const i = app.querySelector('input[name=n]'); if (i) { i.value = foc; i.focus(); } }
  if (num) app.querySelector(`[data-num="${num}"]`)?.focus();
  battre(Date.now());
}
function volet() {
  let t = '', c = '';
  if (panneau === 'catalogue') { t = 'Ajouter une épreuve'; c = Object.entries(MODES).map(([m, x]) => `<h3 class="mode-t">${ico(x[0])}${x[1]}</h3><p class="mode-d">${x[2]}</p><div class="catalogue">${Object.entries(EPREUVES).filter(([k]) => mode(k) === m).map(([k, e]) => `<button data-g="ajouter" data-v="${k}" style="${teinte(e.coul)}">${ico(k)}<b>${h(e.nom)}</b><small>${e.court}</small></button>`).join('')}</div>`).join(''); }
  if (panneau === 'boite') { t = 'Boîte à sons'; c = `<div class="boite">${Object.entries(son.BOITE).map(([k, n]) => `<button data-g="bruit" data-v="${k}">${n}</button>`).join('')}</div>`; }
  if (panneau === 'carton') { t = 'Carton silence'; c = `<p>Quelle équipe a parlé sans avoir la main ? Elle perd 1 point et, si on joue au buzzer, ne peut plus répondre à cette question.</p><div class="cartons">${G.eq.map(e => `<button class="b" data-g="punir" data-v="${e.id}" style="--f:${COULEURS[e.c][1]};--t:${COULEURS[e.c][2]}"><span>${h(e.n)}</span></button>`).join('')}</div>`; }
  if (panneau === 'inviter') { t = 'Rejoindre la partie'; c = `<div class="invite grand">${carteQr()}<div><p class="url">${h((location.host + location.pathname).replace(/\/$/, ''))}</p><p class="code">${G.code}</p><p>Un téléphone rechargé ou remplacé retrouve son équipe avec ce code.</p></div></div>`; }
  if (panneau === 'menu') { t = 'Menu de la partie'; c = `<div class="menu"><button class="b" data-g="regler">${ico('gear')}<span>Réglages</span></button>${G.phase === 'jeu' || G.phase === 'intro' ? `<button class="b" data-g="passer">${ico('skip')}<span>Arrêter cette épreuve</span></button>` : ''}<button class="b" data-g="finir">${ico('trophy')}<span>Terminer et voir le podium</span></button><button class="b no" data-g="quitter">${ico('door')}<span>Abandonner la partie</span></button></div>`; }
  if (panneau === 'regler') { t = 'Réglages'; const puces = o => Object.entries(o).map(([k, n]) => `<button data-g="theme" data-v="${k}" class="choixp ${G.exclus.includes(k) ? '' : 'on'}" aria-pressed="${!G.exclus.includes(k)}">${n}</button>`).join('');
    c = `<div class="reglages"><h3>Son</h3><label>Volume <input type="range" min="0" max="1" step=".05" value="${G.vol}" data-vol></label><div class="formules"><button data-g="sortie" data-v="0" class="${G.sonTv ? '' : 'on'}">Son sur cet appareil</button><button data-g="sortie" data-v="1" class="${G.sonTv ? 'on' : ''}">Son sur la TV</button></div><p class="mj-aide">Sur iPad ou iPhone, désactivez le mode silencieux.</p>
    <h3>Thèmes des questions</h3><div class="choixps">${puces(THEMES)}</div><h3>Blind Test Musique</h3><div class="choixps">${puces(STYLES)}</div><h3>Blind Test Écran</h3><div class="choixps">${puces(ECRANS)}</div>
    <h3>Questions déjà jouées</h3><p>${nbVues()} questions sur ${total} ont déjà servi. Elles ne reviennent qu’une fois tout le reste joué.</p><button class="b petit" data-g="oublier">${ico('undo')}<span>Tout remettre en jeu</span></button></div>`; }
  return `<div class="voile" data-g="fermer"><section class="volet" role="dialog" aria-modal="true" aria-label="${t}"><header><h2>${t}</h2><button class="outil" data-g="fermer" aria-label="Fermer">${ico('no')}</button></header>${c}</section></div>`;
}

const confirmer = {}; const sur = (k, t) => { if (Date.now() - (confirmer[k] || 0) < 3500) { confirmer[k] = 0; return true; } confirmer[k] = Date.now(); mel(t); return false; };
const gestes = {
  suppr(v) { if (G.phase === 'salon' || sur('s' + v, 'Touchez encore pour retirer l’équipe')) G.eq = G.eq.filter(e => e.id !== v); },
  formule(v) { G.formule = v; G.prog = FORMULES[v].liste.map(([k, n]) => ({ k, n })); },
  n(v) { const [i, d] = v.split(':'); const p = G.prog[i], tour = EPREUVES[p.k].tour; if (p.k === 'marathon') return; p.n = Math.max(1, Math.min(tour ? 5 : p.k === 'duel' || p.k === 'bac' ? 6 : 25, p.n + +d)); G.formule = ''; },
  monte(v) { v = +v; [G.prog[v - 1], G.prog[v]] = [G.prog[v], G.prog[v - 1]]; G.formule = ''; }, desc(v) { gestes.monte(+v + 1); }, oter(v) { G.prog.splice(+v, 1); G.formule = ''; },
  catalogue() { panneau = 'catalogue'; }, boite() { panneau = 'boite'; }, inviter() { panneau = 'inviter'; }, menu() { panneau = 'menu'; }, regler() { panneau = 'regler'; }, fermer() { panneau = null; },
  ajouter(k) { G.prog.push({ k, n: EPREUVES[k].n }); G.formule = ''; panneau = null; mel(`${EPREUVES[k].nom} ajoutée au programme`); if (G.phase === 'final') G.phase = 'scores'; },
  carton() { panneau = 'carton'; }, punir(v) { panneau = null; const R = G.R; if (!R || !H.team(v)) return; H.team(v).s--; G.hist.push([v, -1]); sonner('faux'); R.carton = v; H.apres(4000, () => { if (R.carton === v) R.carton = null; }); carton(R, H, v); },
  bruit: v => sonner(v), partir() { G.ri = -1; panneau = null; G.eq.forEach(e => e.s = 0); G.hist = []; lancer(0); }, demarrer,
  passer() { panneau = null; if (G.R) H.extrait('stop'); H.fin(); }, aller(v) { v = +v; if (v > G.ri + 1) { const [p] = G.prog.splice(v, 1); G.prog.splice(G.ri + 1, 0, p); } lancer(G.ri + 1); },
  finir() { panneau = null; if (G.R) H.extrait('stop'); H.fond(null); tic(false); G.R = null; G.phase = 'final'; sonner('fanfare'); confettis(); },
  rejouer() { G.phase = 'salon'; G.R = null; G.eq.forEach(e => e.s = 0); G.ri = -1; },
  quitter() { if (!sur('q', 'Touchez encore pour abandonner la partie')) return; if (G.R) H.extrait('stop'); H.fond(null); tic(false); localStorage.removeItem(CLE); location.href = location.pathname; },
  pt(v) { const [i, d] = v.split(':'); H.team(i).s += +d; G.hist.push([i, +d]); if (G.hist.length > 60) G.hist.shift(); sonner('tap'); },
  annuler() { const x = G.hist.pop(), e = x && H.team(x[0]); if (!e) return mel('Aucun point à annuler'); e.s -= x[1]; mel(`${pts(-x[1])} pour ${e.n}`); },
  son() { G.muet = !G.muet; son.reglerVolume(G.vol, G.muet); }, sortie(v) { H.fond(null); G.sonTv = v === '1'; if (G.sonTv && !clients('tv').length) mel('Aucune TV connectée pour l’instant'); },
  theme(v) { G.exclus = G.exclus.includes(v) ? G.exclus.filter(x => x !== v) : [...G.exclus, v]; for (const o of [THEMES, STYLES, ECRANS]) if (Object.keys(o).every(k => G.exclus.includes(k))) { G.exclus = G.exclus.filter(x => x !== v); mel('Gardez au moins un choix'); } },
  oublier() { oublierVues(); mel('Toutes les questions sont de nouveau en jeu'); }, plein() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }
};

export function ouvrirHote(reprendre) {
  const vieux = (() => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } })();
  G = reprendre && vieux ? vieux : neuve(); son.debloquer(); son.reglerVolume(G.vol, G.muet); garderEveille();
  if (G.R) { G.R.chrono = null; G.R.son = false; const x = G.R.items[G.R.i]; if (x?.m) jouerExtrait('charger', x.m); }
  net = creerHote(G.code, { message: recevoir, etat: s => { etatNet = s; document.documentElement.dataset.net = s.peer || s.mqtt ? 'ok' : 'non'; } });
  setInterval(battement, 200); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && net.reveiller());
  app.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a],[data-g]'); if (!b || b.disabled) return; son.debloquer();
    if (b.classList.contains('voile') && ev.target !== b) return;
    if (b.dataset.g) { gestes[b.dataset.g]?.(b.dataset.v); if (!(b.dataset.g === 'bruit')) maj(); return; }
    if (G.phase === 'jeu') { moteur().act(G.R, H, b.dataset.a, b.dataset.v || ''); maj(); }
  });
  app.addEventListener('submit', ev => { ev.preventDefault(); const f = ev.target; if (f.dataset.f === 'eq') { const n = f.n.value.trim(); if (!n) return; f.n.value = ''; const c = Object.keys(COULEURS).find(c => !G.eq.some(e => e.c === c)); const b = Object.keys(son.BUZZERS)[G.eq.length % 8]; G.eq.push({ id: id(), n, c, b, s: 0, cid: null }); sonner('buzz-' + b); maj(); } });
  app.addEventListener('input', ev => { if (ev.target.dataset.vol !== undefined) { G.vol = +ev.target.value; son.reglerVolume(G.vol, G.muet); sauver(); } if (ev.target.dataset.num) { moteur().act(G.R, H, 'num', `${ev.target.dataset.num}:${ev.target.value}`); sauver(); } });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && panneau) { panneau = null; maj(); } });
  son.jouer('jingle', { gain: .8 }); maj();
}
