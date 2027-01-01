// Écran du maître du jeu : il détient l'état de la partie et l'envoie aux autres écrans.
import { fete, FETES, choisirFete, feteSuivante, annee, DECORS, decorTele, choisirDecor, peindre } from './saison.js'; import { creerMinuit, minuitProche, DECOMPTE, VOEUX } from './minuit.js'; import { h, ico, ico3, logo, decor, COULEURS, teinte, pl, pts, scene, recap, chronos, resultats, badgeMode, minuteur, battre, podium, classement, confettis, garderEveille, mel as melIci, liste, typo, devoilement, victoire, aEq, deEq } from './ui.js';
import { REPOS_DEFI, jeuxDefi, EPREUVES, BLINDS, auHasard, enMots, FORMULES, duree, parole, publique, aFaire, reprise, regleReprise, carton, courante, remplacer, MODES, mode, enEquipe, demandeAide } from './epreuves.js';
import { preparer as paroles } from './paroles.js'; import { GENRES, THEMES, STYLES, FAMILLES, ECRANS, tirer, tirerChansons, tirerThemes, tirerDuTheme, tirerStyles, tirerDuStyle, total, nbVues, oublierVues, signalees, signaler, remettre, suivreVues, reprendreVues, DOSES, PUBLICS, PUBLIC_DIT, viser, progression } from './contenu.js';
import { mascotte, MASCOTTES, LISTE_MASCOTTES, tenueNette } from './mascottes.js'; import { EMOTES, REPOS, agiter, bulle } from './emotes.js'; import { BUZZERS, buzzerAuHasard, ouvrirSons, prendreSon, sonotheque, tirerSurprise } from './buzzers.js'; import { vestiaire, essayer, vitrine, ouvrirVestiaire } from './vestiaire.js'; import { controler, tableau, ecouter, buzzers } from './controle.js'; import { creerHote } from './net.js'; import { creerPilote, jouable } from './pilote.js'; import { creerApero, NIVEAUX, direNiveau, aperoMj, ardoise } from './apero.js'; import * as voix from './voix.js'; import { creerIle, DUREES } from './ile.js'; import { creerCarte, ileMj, choixJeu } from './ile-vues.js'; import { ouvrirTv } from './client.js'; import { compteRendu, journalNeuf, debutEpreuve, finEpreuve, souci, suivreQuestion, suivreReponse } from './bilan.js'; import * as son from './audio.js'; import qrcode from '../vendor/qrcode.mjs';

/** Les petits messages : sur cet écran, ou sur le téléphone qui vient de toucher la régie. */
let pourQui = null; const mel = t => { if (pourQui && pourQui !== TELE) net.envoyer(pourQui, { t: 'mel', x: t }); else melIci(t); };
const CLE = 'lgq-partie', app = document.getElementById('app');
let G, net, vus = {}, panneau = null, visee = null, minuterie, buzzEnCours = null, essai = null, etatNet = {}, signature = '';
const id = () => Math.random().toString(36).slice(2, 8);
const code = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.floor(Math.random() * 23)]).join('');
// Les chants de Noël ne sortent d'eux-mêmes que de fin novembre aux Rois ; un réglage permet de les remettre.
const saisonNoel = () => { const d = new Date(), j = (d.getMonth() + 1) * 100 + d.getDate(); return j >= 1125 || j <= 106; };
const neuve = () => ({ code: code(), phase: 'salon', eq: [], prog: FORMULES.famille.liste.map(([k, n]) => ({ k, n })), formule: 'famille', rythme: 1.5, dose: 'moyen', v: 4, ri: -1, R: null, hist: [], exclus: saisonNoel() ? [] : ['noel'], vol: .9, muet: false });
const adresse = () => `${location.origin}${location.pathname}?c=${G.code}`;
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(G)); } catch {} };
export const partieEnCours = () => { try { const g = JSON.parse(localStorage.getItem(CLE)); return g && !g.cede && g.phase !== 'salon' && g.phase !== 'final' ? g : null; } catch { return null; } };

/* ---------- fin de partie : scores cachés, dévoilement, départage ---------- */
// L'épreuve en cours : celle du programme, ou le départage (G.duel : les équipes à égalité).
const encours = () => G.duel ? { k: 'depart', n: 1 } : G.defi ? { k: 'face', n: 1 } : G.prog[G.ri];
/** Vrai si les joueurs ne doivent plus voir les scores : dès que seule la dernière épreuve reste à jouer. */
const voile = () => G.ile ? false : G.phase === 'suspense' || G.duel ? !!G.voile : G.suspense !== false && G.prog.length > 2 && (G.phase === 'scores' || G.defi ? G.prog.length - 1 - G.ri <= 1 : (G.phase === 'intro' || G.phase === 'jeu') && G.ri >= G.prog.length - 1);
const premiers = () => classement(G.eq).filter(e => e.rang === 1);
const egalite = () => premiers().length > 1 && premiers()[0].s > 0;
/** Ce qui est déjà dévoilé. On s'arrête aux deux derniers rangs, annoncés ensemble, ou aux équipes à égalité en tête. */
function devoiles() {
  const l = classement(G.eq), rangs = [...new Set(l.map(e => e.rang))], egal = egalite(), max = Math.max(0, rangs.length - (egal ? 1 : 2)), dev = Math.min(G.dev || 0, max), caches = rangs.slice(0, rangs.length - dev), court = ({ id, n, c, m, a, s, rang, co, po }) => ({ id, n, c, m, a, s, rang, co, po });
  // L'ordre des équipes encore cachées est celui des inscriptions : il ne dit rien du classement.
  return { l: l.filter(e => !caches.includes(e.rang)).map(court), r: G.eq.filter(e => caches.includes(l.find(x => x.id === e.id).rang)).map(({ id, n, c, m, a }) => ({ id, n, c, m, a })), egal: egal && dev === max, roule: !!G.roule, fini: dev === max, prochain: dev < max ? rangs[rangs.length - 1 - dev] : 0 };
}
function couronner() { G.duel = G.roule = null; G.R = null; G.phase = 'final'; patience = Date.now() + 4300; sonner('fanfare'); confettis(); }
function terminer() {
  const v = voile(); H.fond(null); tic(false); G.R = null; G.duel = G.defi = null; G.roule = null; G.beurre = 0;
  if (!v && !egalite()) return couronner();
  G.voile = v; G.dev = v ? 0 : 99; G.phase = 'suspense'; sonner(devoiles().egal ? 'oooh' : 'revele');
}

/* ---------- outils donnés aux épreuves ---------- */
const moteur = () => EPREUVES[G.R.k].m;
const present = c => !!vus[c] && Date.now() - vus[c] < 9000;
const enLigne = e => e.cid && present(e.cid);
// Une équipe a un téléphone principal (cid), qui envoie les réponses, et des buzzers en plus (tels : [{ c: appareil, p: prénom }]).
const equipeDe = c => G.eq.find(e => e.cid === c || (e.tels || []).some(t => t.c === c));
const prenomDe = (e, c) => e.cid === c ? e.p || '' : (e.tels || []).find(t => t.c === c)?.p || '';
const nbTels = e => (e.cid ? 1 : 0) + (e.tels || []).length;
const MAX_TELS = 10;
const detacher = c => G.eq.forEach(e => { if (e.tels) e.tels = e.tels.filter(t => t.c !== c); if (e.cid === c) { const s = (e.tels || []).findIndex(t => present(t.c)); const [t] = s >= 0 ? e.tels.splice(s, 1) : [null]; e.cid = t ? t.c : null; e.p = t ? t.p : ''; } });
// Le son sort sur la télé dès qu'elle est là, sauf si le maître du jeu a choisi son propre appareil. Si la télé attend encore qu'on la touche (oreilles), le jeu le dit : il ne change jamais d'appareil en silence.
const oreilles = {}, tvs = () => net ? clients('tv') : [], sourde = () => surTv() && tvs().every(c => oreilles[c] === false), surTv = () => !G.sonIci && tvs().length > 0;
const auxTvs = m => tvs().forEach(c => net.envoyer(c, m));
let pilote = null; const TELE = 'tv' + id() + id(); // sans maître du jeu : le pilote mène la partie, et la télé est cette page même
let versTv = false, cedee = false; // où le son sortait jusqu'ici
// Au réveil d'un appareil mis en veille, l'heure a sauté d'un coup : on ne croit pas tout le monde parti, on laisse 15 s à chacun pour se manifester.
let coup = Date.now();
function reveil() { const n = Date.now(), trou = n - coup; coup = n; if (trou > 3000) for (const c in vus) vus[c] = Math.min(n, vus[c] + trou); }
function aiguiller(neuve) {
  if (cedee) return; reveil();
  const v = surTv(); if (v === versTv && !(v && neuve)) return; const change = v !== versTv; versTv = v;
  if (change) { ecouter(null); if (v) { son.musique(null); son.arreter('tictac'); son.finJingle(); son.chut(); son.extrait('stop'); } else { auxTvs({ t: 'silence' }); if (!G.sonIci && G.phase !== 'salon') { souci(G, 'La télé ne répondait plus, le son est passé chez le maître du jeu'); mel('La télé ne répond plus : le son passe sur cet appareil.'); } } }
  H.fond(G.fond || null); if (ticOn) battreTic(true); if (extraitUrl && G.R && morceau(G.R)) diffuser(G.R.son ? 'jouer' : 'charger', G.R.son && reglage ? { ...reglage, de: Math.min(reglage.fin - .1, (Date.now() - depuis) / 1000) } : undefined);
}
const sonner = (nom) => { if (nom === 'buzz-surprise') nom = 'buzz-' + tirerSurprise(); if (surTv()) auxTvs({ t: 'son', n: nom }); else son.jouer(nom); };
const H = {
  eq: () => G.eq, team: i => G.eq.find(e => e.id === i), enLigne, sfx: sonner, tele: () => clients('tv').length > 0,
  fond(n) { G.fond = n; if (surTv()) auxTvs({ t: 'fond', n }); else son.musique(n); },
  chrono(s, net) { if (!net && s !== 60 && s !== 45) s = Math.round(s * (G.rythme || 1)); G.R.chrono = { fin: Date.now() + s * 1000, dur: s * 1000 }; }, reste: () => G.R.chrono ? G.R.chrono.fin - Date.now() : 0,
  stop() { G.R.chrono = null; tic(false); },
  themes: (n, deja, min) => { viser(G.pub); return tirerThemes(n, deja, G.exclus, min); }, duTheme: (...a) => { viser(G.pub); return tirerDuTheme(...a); }, styles: (n, deja) => { viser(G.pub); return tirerStyles(n, deja, G.exclus); }, duStyle: (...a) => { viser(G.pub); return tirerDuStyle(...a); },
  niveaux: n => progression(n, G.dose), rythme: () => G.rythme || 1,
  ouvrir() { G.R.qui = ''; G.R.ouvertA = Date.now(); buzzEnCours = null; },
  gagne(i, p, txt) { const e = H.team(i); if (!e) return; if (!G.beurre) e.s += p; G.R.res.push({ id: i, p, txt }); G.R.gains[i] = (G.R.gains[i] || 0) + p; if (p && !G.beurre) G.hist.push([i, p]); },
  tirer(b, n, marquer = true, deja = [], plan = null) { viser(G.pub); const ex = GENRES[b] ? [] : b === 'btm' || b === 'bte' || b === 'paroles' ? G.exclus.filter(x => STYLES[x] || ECRANS[x]) : G.exclus; let l = tirer(b, n + deja.length, ex, marquer && b !== 'echelle', plan && deja.length ? Array(n + deja.length).fill(plan[0]) : plan); if (deja.length) l = l.filter(x => !deja.includes(x.q || x.mot)).slice(0, n); return l; },
  extrait: (cmd, m, o) => jouerExtrait(cmd, m, o), chansons: deja => viser(G.pub) || tirerChansons(G.exclus.filter(x => STYLES[x] || x === 'Disney'), deja), paroles, ecoutable: son.ecoutable, maj: () => maj(), vivant: R => !cedee && G.R === R, auto: () => !!pilote,
  apres: (ms, f) => setTimeout(() => { f(); maj(); }, ms),
  puceEq: (e, a, v, txt) => `<${a ? `button data-a="${a}" data-v="${v}"` : 'span'} class="puce-eq" style="${teinte(e.c)}">${h(e.n)}${txt !== '' ? ` <b>${txt}</b>` : ''}</${a ? 'button' : 'span'}>`,
  stopTic() { tic(false); }, formules: FORMULES, duree: () => duréeTxt(minutes()),
  fin() { if (G.duel) { H.stop(); if (egalite()) { G.duel = G.R = null; G.phase = 'suspense'; } else couronner(); return; } if (G.defi && G.ile) { const d = G.defi; H.stop(); H.fond(null); G.defi = G.R = null; ile.apresDuel(d.de, d.a); return; } if (G.defi) { H.stop(); apero.duel(); G.defi = null; G.phase = 'scores'; G.R = null; return; } H.fond(null); tic(false); if (G.beurre) { G.beurre = 0; G.essayee = G.ri; G.phase = 'intro'; G.R = null; sonner('magie'); return; } finEpreuve(G); G.R = null; if (G.ile) { G.hist = []; ile.apresEpreuve(); sonner('bravo'); patience = Date.now() + 2600; return; } G.phase = 'scores'; apero.tour(); sonner('bravo'); patience = Date.now() + 2600; }
};
/* Le mode apéro : la télé et les téléphones de l'équipe montrent aussitôt qu'elle doit boire. */
const apero = creerApero({ G: () => G, H, voile, valeur: e => G.ile ? ile.valeur(e.id) : e.s, dire(id, n, s) { const e = H.team(id), m = { t: 'gorgee', id, n, s }; [...clients('tv'), e.cid, ...(e.tels || []).map(t => t.c)].filter(Boolean).forEach(c => net.envoyer(c, m)); if (!pilote) melIci(`${e.n} : ${[n > 0 ? pl(n, 'gorgée') : '', s > 0 ? pl(s, 'shot') : ''].filter(Boolean).join(' et ')}`); } });
/* L'île : le jeu de plateau. Les épreuves qui peuvent sortir sont dans G.pool ; G.prog ne garde que celles qu'on a jouées. */
const prog = () => G.pool || G.prog, enBref = p => { const e = EPREUVES[p.k]; return e.tour || p.n < 3 ? 1 : p.k === 'duel' ? 5 : Math.max(2, Math.round(p.n / 2)); };
const ile = creerIle({
  G: () => G, H, enLigne, auto: () => !!pilote, parle: () => !!pilote && voix.parle(), terminer: () => terminer(), apero: () => apero.on(), trinquer: apero.trinquer, boire: apero.tour, fermer: apero.fermer,
  tirable: k => (!EPREUVES[k].ecran || clients('tv').length > 0) && (!G.auto || jouable(k)),
  question() { const [x] = H.tirer('qcm', 1, true, [], H.niveaux(1)); return x ? EPREUVES.qcm.m.fiche('qcm', x) : null; },
  lancer(k) { G.eq.forEach(e => { e.s = 0; }); G.hist = []; G.prog.push({ k, n: enBref(G.pool.find(p => p.k === k) || { k, n: EPREUVES[k].n }) }); lancer(G.prog.length - 1); },
  /** Le duel d'une case : les points du duel sont les pièces des deux équipes. */
  duel(de, a) {
    G.eq.forEach(e => { e.s = e.av = G.ile.po[e.id] || 0; }); const l = jeuxDefi(clients('tv').length > 0); G.nd = (G.nd || 0) + 1; G.defi = { de, a, jeu: l[Math.floor(Math.random() * l.length)][0], p: '', no: G.nd, av: 0, mise: 5, u: 'pièce' };
    panneau = null; H.fond(null); G.R = { k: 'face', i: 0, res: [], gains: {}, chrono: null }; G.phase = 'jeu'; EPREUVES.face.m.defier(G.R, H, G.defi);
  }
});
let extraitUrl = null, source = null, chargement = null, reglage = null, depuis = 0; // reglage : d'où part l'extrait et où il se coupe, pour les chansons à compléter
async function jouerExtrait(cmd, m, o) {
  if (cmd === 'charger') reglage = null; if (o) { reglage = o; depuis = Date.now() - (o.de || 0) * 1000; }
  if (cmd === 'charger') {
    essai = {}; extraitUrl = null; source = null; const moi = chargement = (async () => { const src = await son.sources(m), url = src.immediat || await src.suivant(essai); if (chargement !== moi && chargement) return; source = src; extraitUrl = url; if (url) return diffuser('charger'); const R = G?.R; if (R?.etape === 'ouvert' && R.items?.[R.i]?.m === m && !cedee) panneExtrait(); /* introuvable : une autre prend sa place avant qu'on appuie */ })();
    return moi.catch(() => {});
  }
  if (cmd === 'stop') { diffuser('stop'); return; }
  if (extraitUrl) return diffuser(cmd, o); // sans attente : l'iPad n'accepte le son que dans la foulée du geste
  const c = chargement; await c?.catch(() => {}); if (c !== chargement || !G.R?.son) return; // touché avant la fin du chargement, puis arrêté ou passé au suivant
  if (!extraitUrl && source) extraitUrl = await source.suivant(essai);
  if (extraitUrl) return diffuser(cmd, o);
  panneExtrait();
}
function diffuser(cmd, o) { if (surTv()) { auxTvs({ t: 'extrait', cmd, url: extraitUrl, o }); return; } const p = son.extrait(cmd, extraitUrl, o); p && p.catch && p.catch(e => { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') secours(); }); }
let enSecours = false;
async function secours() { if (enSecours || !source) return; enSecours = true; const u = await source.suivant(essai); enSecours = false; if (u) { extraitUrl = u; if (G.R?.son && moteur().reprise?.(G.R, H)) maj(); else if (G.R?.son) diffuser('jouer', reglage); else diffuser('charger'); } else panneExtrait(); }
const morceau = R => R && (R.items[R.i]?.m || EPREUVES[R.k].m.extrait?.(R));
let pannes = 0, sansPhoto = '', panneRi = -1;
const essaiPanne = () => { if (panneRi !== G.ri) { panneRi = G.ri; pannes = 0; } return ++pannes < 6; };
/** Sans maître du jeu, une photo qui ne se charge pas est remplacée d'elle-même. */
function pannePhoto() { const R = G?.R, n = R && [G.ri, R.i, R.rem || 0].join('.'); if (cedee || G.phase !== 'jeu' || !R?.items?.[R.i]?.img || R.etape !== 'ouvert' || n === sansPhoto) return; sansPhoto = n; souci(G, `Photo introuvable : ${R.items[R.i].rep}`); if (essaiPanne() && remplacer(R, H)) { R.rem = (R.rem || 0) + 1; if (!pilote) melIci('Photo introuvable : en voici une autre.'); maj(); } }
function panneExtrait() { if (!morceau(G.R)) return; G.R.son = false; { const m = morceau(G.R); souci(G, `Extrait introuvable : ${m.w} — ${m.a}`); } if (moteur().panne) { mel('Cette chanson ne se charge pas : une autre la remplace, l’équipe choisit de nouveau.'); moteur().panne(G.R, H); return maj(); } if (pilote) { if (['ouvert', 'question'].includes(G.R.etape) && essaiPanne() && remplacer(G.R, H)) G.R.rem = (G.R.rem || 0) + 1; else pilote.abreger(); return maj(); } if (G.R.etape === 'ouvert' && essaiPanne() && remplacer(G.R, H)) { G.R.rem = (G.R.rem || 0) + 1; mel('Extrait introuvable : en voici un autre.'); } else mel('Extrait introuvable : vérifiez la connexion, ou passez au suivant.'); maj(); }
son.lecteur.addEventListener('error', () => { if (!pilote && extraitUrl && son.lecteur.src === extraitUrl) secours(); });
const auBout = url => { if (G?.R?.son && url === extraitUrl && moteur().butee) { moteur().butee(G.R, H); maj(); } }; son.surButee(auBout);
son.lecteur.addEventListener('ended', () => { if (G?.R?.son && son.lecteur.src === extraitUrl) { G.R.son = false; maj(); } });

/* ---------- réseau ---------- */
const cleJeu = () => `${G.beurre ? `e${G.essais}.` : ''}${G.duel ? 'd' : ''}${G.defi ? `x${G.nd}.` : ''}${G.ri}.${G.R.face ? `f${G.R.face.n}.` : ''}${G.R.i}.${G.R.etape}${G.R.rem ? '.' + G.R.rem : ''}`;
/* Le présentateur : le personnage du maître du jeu, sur la télé. Tant qu'il n'a rien choisi, on prend le premier que personne n'a pris. */
const cleP = 'lgq-pres', PRES = ['hibou', 'pingouin', 'lama', 'renard', 'robot', 'panda', 'licorne', 'yeti', 'dino'];
function presentateur() { if (G.pr === undefined) { let p; try { p = JSON.parse(localStorage.getItem(cleP)); } catch {} G.pr = p === 0 ? 0 : p && LISTE_MASCOTTES.includes(p.m) ? { m: p.m, a: tenueNette(p.a) } : null; } return G.pr === 0 ? null : G.pr || { m: PRES.find(k => !G.eq.some(e => e.m === k)), a: '0...noeudpap.micro.' }; }
function garderPr(p) { G.pr = p; try { localStorage.setItem(cleP, JSON.stringify(p)); } catch {} }
const cabine = () => habille === 'mj' ? { ...presentateur(), id: 'mj', c: 'violet' } : H.team(habille);
const roles = {}; const clients = r => Object.keys(roles).filter(c => roles[c] === r && Date.now() - (vus[c] || 0) < 15000);
function vue(cid) {
  const e = equipeDe(cid), R = G.R, ep = R && EPREUVES[R.k], cache = voile();
  const v = { t: 'vue', ...(G.beurre && { beurre: 1 }), mdt: G.mdt || 0, seq: G.seq = Math.max((G.seq || 0) + 1, Date.now()), phase: G.phase, code: G.code, moi: e ? e.id : null, prin: !!e && e.cid === cid, eq: G.eq.map(x => ({ id: x.id, n: x.n, c: x.c, m: x.m, a: x.a, s: cache ? null : G.phase === 'ile' ? G.ile.po[x.id] || 0 : x.s, ...(x.co !== undefined && { co: x.co, po: x.po }), b: x.b, on: !!enLigne(x), t: nbTels(x), ...(G.phase === 'scores' && !cache && { av: x.av ?? x.s }) })), fond: surTv() ? G.fond : null };
  if (roles[cid] === 'tv' && presentateur()) v.pr = presentateur(); if (G.emotes === false) v.emo = 0; if (fete()) v.fe = fete(); v.dk = decorTele();
  if (minuitA) v.mi = [minuitA, anneeMi()];
  if (roles[cid] === 'tv') { v.vol = G.muet ? 0 : G.vol; v.ici = !!G.sonIci; }
  if (cache) v.voile = 1; if (G.phase === 'suspense') v.sus = devoiles();
  if (G.phase === 'intro' || G.phase === 'jeu') { const p = encours(), x = EPREUVES[p.k]; v.ep = { k: G.duel ? 'buzz' : p.k, nom: G.beurre && G.phase === 'jeu' ? 'Essai pour du beurre' : x.nom, coul: x.coul, regle: x.regle, mode: MODES[mode(p.k)], no: G.ile ? Math.max(1, G.ile.t) : G.ri + 1, sur: G.ile ? G.ile.n : G.prog.length, ...(G.ile && { ile: 1 }) }; }
  if (R && ep) { v.ep.i = R.i + 1; v.ep.n = R.items.length; v.cle = cleJeu(); v.sc = roles[cid] === 'tv' ? tele(R, ep.m.scene(R, null, H)) : telephone(R, e && e.cid !== cid ? sceneBuzzer(R, ep, e.id) : ep.m.scene(R, e ? e.id : null, H), e); if (R.etape === 'main') v.qui = R.qui || ''; if (R.k === 'fatal' && R.etape !== 'fin') v.hors = R.out; if (R.hors?.length && (R.etape === 'main' || R.etape === 'ouvert')) v.hors = R.face && roles[cid] !== 'tv' ? R.hors.filter(i => R.duel.includes(i)) : R.hors; v.par = parole(R); if (R.att) { v.att = 1; v.par = { k: 'att' }; } v.chrono = R.chrono?.cache ? null : R.chrono; }
  if (G.phase === 'ile') v.il = ile.vue(e); if (G.ile || G.phase === 'salon' && G.jeu === 'ile') v.ile = 1;
  if (G.phase === 'scores') { v.suiv = G.prog[G.ri + 1] ? EPREUVES[G.prog[G.ri + 1].k].nom : null; v.nd = G.nd || 0; const x = vise(); if (x) v.vise = x.n; if (v.prin) v.defi = offre(e); }
  { const x = apero.vue(e, v.prin); if (x) v.ap = x; } if (roles[cid] === 'tv') v.pre = suivante(); if (pilote) pilote.vue(v, e, v.prin, roles[cid] === 'tv');
  return v;
}
// Un téléphone dit seulement où en est le jeu : la question, les propositions et les images restent chez le maître du jeu.
function telephone(R, s, e) {
  s = publique(s); const m = !!e && s.tour === e.id;
  if (s.tour && (m ? !s.dit : !['pret', 'jeu', 'fin'].includes(R.etape)) && !s.big && (!s.in || s.in.k === 'attente')) { s.dit = R.etape === 'reveal' ? 'Écoutez la réponse' : m ? 'À vous !' : `Au tour ${deEq(H.team(s.tour)?.n || '')}`; if (R.k !== 'grille' || R.etape !== 'question') delete s.lab; delete s.info; }
  if (!s.in) s.in = { k: 'attente', t: R.etape === 'reveal' || R.etape === 'fin' ? '' : m && s.gril ? 'Annoncez votre thème et votre niveau au maître du jeu' : m ? 'Écoutez le maître du jeu, concertez-vous et répondez à voix haute' : s.tour ? 'Écoutez bien le maître du jeu' : '' };
  return s;
}
// La télé montre en plus ce qui se devine avec les yeux (images, drapeaux, silhouettes, emojis, lettres) et, dans les épreuves à propositions, la question avec ses choix. La bonne case ne s'allume qu'une fois la réponse validée par le maître du jeu.
function tele(R, s) {
  if (pilote) return pilote.tele(R, s, aChoix, defile);
  const t = telephone(R, s, null), fini = R.etape === 'reveal' || R.etape === 'fin', tout = G.toutes && enPlus(R, s); delete t.in;
  if (s.disque) { t.disque = { on: s.disque.on, cov: fini ? s.disque.cov : null, vues: fini ? s.disque.vues : null }; t.pre = s.pre; if (s.prec) t.prec = s.prec; }
  if (R.k === 'ordre') { const l = s.liste; s = { ...s, ch: l || s.puces.map(x => x[0]), rang: !!l, bon: l ? 'tous' : null }; } // mélangés, puis dans le bon ordre et numérotés
  if (aChoix(R, s)) { // le bandeau du haut dit déjà à qui c'est le tour : l'étiquette ne garde que le thème
    const pour = `Pour ${H.team(R.items[R.i])?.n || ''}`, lab = s.lab.startsWith(pour) ? s.lab.slice(pour.length).replace(/^ : /, '') : s.lab;
    Object.assign(t, { lab, th: s.th, q: s.q, ch: s.ch, rang: s.rang, img: s.img, bon: R.etape === 'reveal' ? s.bon : null, dev: R.k === 'paroles' ? s.dev : defile(R, s) }); if (R.k === 'paroles') Object.assign(t, { dit: s.dit, lab: '', ec: s.ec, mise: s.mise }); else delete t.dit; }
  else if (s.kar || R.k === 'paroles') { Object.assign(t, { kar: s.kar, lab: s.lab, dit: s.dit, info: s.info }); }
  else if (s.map) { t.map = fini ? s.map : { c: s.map.c, pts: [] }; t.lab = R.items[R.i].nom; } // le nom du lieu, pour que tout le monde puisse le lire
  else if (s.img || s.emo || s.mot) { Object.assign(t, { img: s.img, emo: s.emo, mot: s.mot, pose: s.pose, range: s.range, pre: s.pre }); if (!s.tour) t.lab = s.lab; if (R.etape === 'aide') t.dit = demandeAide(R.k); else if (R.aide === 'cash') delete t.dit; if (fini && s.rep) { t.rep = s.rep; delete t.dit; } }
  else if (!t.dit && !t.lab && !t.big && !t.gril && !t.info && !t.disque) t.dit = fini ? 'Écoutez la réponse' : 'Écoutez bien le maître du jeu';
  if (fini && s.cart) { t.cart = s.cart; delete t.dit; } // la réponse est donnée : le titre et l'artiste s'écrivent à côté de la pochette
  if (R.k === 'prix' && fini) Object.assign(t, { rep: s.rep, vrai: 1 }); // le vrai prix tombe sur la télé, à côté de ce que chaque équipe a tapé
  if (s.recap) t.recap = s.recap;
  if (s.bac) return { bac: s.bac, dit: s.dit, res: s.res };
  if (s.pile || s.axe || s.cof || R.k === 'coffre') return { pile: s.pile, axe: s.axe, cof: s.cof, dit: s.dit, res: s.res, tour: s.tour };
  if (s.fatal) return { fatal: s.fatal, dit: s.dit, res: s.res, tour: s.tour, recap: s.recap, ...tout };
  if (R.face && s.face.grand) return { face: s.face, dit: s.dit, res: s.res };
  if (tout) { delete t.dit; delete t.big; delete t.info; Object.assign(t, tout); }
  if (!t.lab) delete t.th;
  if (t.info && !t.ch && !t.dit && !t.lab && !t.big && !t.gril && !t.disque && !amontrer(t)) { t.dit = t.info; delete t.info; }
  return t;
}
/** Réglage « toutes les questions sur la télé » : ce qu'on ajoute quand l'épreuve ne montrait rien. Jamais ce qu'une équipe doit garder pour elle (mimes, mots interdits, cible) ni ce qu'il faut retenir de tête (réponses du Grand Huit). */
function enPlus(R, s) {
  const m = moteur(), jeu = R.etape === 'jeu', n = H.team(s.tour)?.n, fini = R.etape === 'reveal'; if (aChoix(R, s) || s.map || s.img || s.gril && !s.q) return null;
  const vite = R.k === 'expert' ? m.q(R)?.q : (R.k === 'rafale' || R.k === 'fatal') ? R.qs[R.c]?.q : R.k === 'nioui' ? R.qs[R.c] : null;
  if (jeu && vite) return { q: vite, ...(R.k !== 'fatal' && { lab: R.k === 'nioui' ? 'Ni oui, ni non !' : `${R.k === 'expert' ? (THEMES[R.choisi] || R.choisi) + ' : ' : ''}${s.big} ${s.info}`, th: s.th }) };
  if (R.k === 'marathon' && R.etape === 'lecture') return { lab: `Question ${R.c + 1} sur 8, à retenir`, q: R.l[R.c][0] };
  if (R.k === 'marathon' || R.k === 'fatal' || R.k === 'rafale' || !(s.q || s.ind || R.k === 'commun' && s.puces)) return null;
  const lab = !n || !s.lab ? s.lab : s.lab.replace(`Pour ${n}`, '').replace(` : ${n}`, '').replace(/^ : /, '');
  return { lab, th: s.th, niv: s.niv, q: s.q, ...(s.ind && { ind: s.ind }), ...(R.k === 'commun' && { puces: s.puces, gros: 1 }), ...(R.k === 'encheres' && s.puces && { puces: s.puces }), ...(fini && s.rep ? { rep: s.rep } : s.info && !s.big && { info: s.info }), ...(R.k === 'encheres' && s.big && { info: `${s.big} trouvés` }) };
}
// Des tuiles à l'écran ? En cash, l'équipe a renoncé aux propositions.
const aChoix = (R, s) => R.k === 'ordre' || !!s.ch && R.aide !== 'cash';
/** Les propositions arrivent une par une sur la télé, au rythme de la lecture. Renvoie l'heure d'apparition de chacune, ou rien quand tout doit être affiché. */
function defile(R, s) {
  if (R.etape !== 'question' || R.k === 'duel') { R.dev = null; return null; }
  const c = `${R.i}.${R.rem || 0}.${R.aide || ''}`, entre = (x, a, b) => Math.min(b, Math.max(a, x)), l = { 1.5: 1.15, .7: .85 }[G.rythme] || 1;
  const lit = pilote?.lecture(); if (R.dev?.c !== c && lit?.pas.length === s.ch.length) { let t = Date.now() + lit.avant; R.dev = { c, l: lit.pas.map(d => { const ici = Math.round(t); t += d; return ici; }) }; }
  if (R.dev?.c !== c) { let t = Date.now() + l * (R.aide ? 700 : entre(1000 + 60 * (s.q || '').length, 2000, 7000)); R.dev = { c, l: s.ch.map(x => { const ici = Math.round(t); t += l * entre(900 + 55 * x.length, 1200, 3500); return ici; }) }; }
  return R.dev.l;
}
// Buzzer en plus : il buzze comme les autres, mais ne voit ni les cartes secrètes ni les champs de réponse.
function sceneBuzzer(R, ep, id) {
  const s = ep.m.scene(R, id, H), k = s.in?.k; if (k === 'buzz' || k === 'bilan' || R.k === 'bac') return s; // au Petit Bac, tous les téléphones de l'équipe écrivent sur la même feuille
  const v = ep.m.scene(R, null, H), t = k === 'pret' || k === 'carte' ? 'À votre équipe de deviner !' : k === 'case' ? 'Concertez-vous : la case se choisit sur le téléphone principal' : k === 'stop' ? 'Une seule personne appuie, sur le téléphone principal' : k === 'cible' ? 'Attendez l’exemple, sans regarder le téléphone principal' : k === 'curseur' ? 'Concertez-vous : le curseur se place sur le téléphone principal' : k === 'coffre' ? 'Cherchez ensemble : le code se tape sur le téléphone principal' : k === 'lieu' ? 'Concertez-vous : le point se place sur le téléphone principal' : k && k !== 'attente' ? 'Concertez-vous : la réponse s’écrit sur le téléphone principal' : s.in?.t || '';
  return { ...v, in: { k: 'attente', t } };
}
const pousser = () => net && Object.keys(roles).forEach(c => { if (Date.now() - (vus[c] || 0) < 20000) net.envoyer(c, vue(c)); });
/* ---------- changement d'appareil ---------- */
// mdt : le numéro du maître du jeu, plus un à chaque changement d'appareil. S'il y en a deux d'ouverts sur la même partie, le plus récent garde la main.
const MOI = id() + id(); let ecoute = 0, copieT;
const annoncer = () => net && !cedee && net.annoncer({ t: 'mj', gid: G.gid, mdt: G.mdt || 0, moi: MOI });
/** Une copie de la partie part vers la télé et trois téléphones, au plus toutes les 2 secondes. */
function copier() {
  if (copieT || cedee) return; copieT = setTimeout(() => { copieT = null; if (cedee || !net) return; const m = { t: 'copie', n: G.seq || 0, g: JSON.stringify(G) }; [...clients('tv'), ...G.eq.map(e => e.cid).filter(c => c && present(c)).slice(0, 3)].forEach(c => net.envoyer(c, m, true)); }, 2000);
}
/** Un autre appareil a repris la partie : celui-ci s'arrête et le dit. */
function ceder(delai = 0) {
  if (!cedee) { cedee = true; G.cede = 1; if (G.R) H.extrait('stop'); son.musique(null); son.arreter('tictac'); son.finJingle(); sauver(); app.innerHTML = `<main class="tel centre">${logo('petit')}<p class="patience">La partie passe sur l’autre appareil…</p></main>`; }
  else if (delai) return; setTimeout(() => { net.fermer(); location.replace(`${location.pathname}?c=${G.code}&mj=${G.secret}&cedee`); }, delai);
}
function recevoir(cid, m) {
  if (m.t === 'mj') { if (m.gid !== G.gid || m.moi === MOI || cedee) return; if (m.mdt > (G.mdt || 0) || m.mdt === (G.mdt || 0) && m.moi > MOI) ceder(); else annoncer(); return; }
  if (/^mj/.test(cid)) { // un nouvel appareil demande la partie
    if (m.t === 'ping') net.envoyer(cid, { t: 'pong', c: m.c, h: Date.now() }); if (m.t !== 'releve') return;
    if (m.s !== G.secret) return net.envoyer(cid, { t: 'refus', r: m.s ? 'secret' : 'vivant' });
    delete G.cede; net.envoyer(cid, { t: 'copie', g: JSON.stringify(G) }); ceder(2500); return;
  }
  if (cedee || Date.now() < ecoute) return;
  if (/^essai/.test(cid)) { if (m.t === 'ping') net.envoyer(cid, { t: 'pong', c: m.c, h: Date.now() }); return; } // le téléphone d'essai de « Tout est prêt ? »
  const absent = !vus[cid] || Date.now() - vus[cid] > 9000; vus[cid] = Date.now();
  if (m.t === 'ping') { // page du maître du jeu rechargée : les écrans déjà connectés ne se représentent pas, on les reconnaît à leur signal
    const oublie = !roles[cid]; if (oublie) roles[cid] = /^tv/.test(cid) && !equipeDe(cid) ? 'tv' : 'eq';
    net.envoyer(cid, { t: 'pong', c: m.c, h: Date.now(), o: G.mdt || 0 }); if (oublie && roles[cid] === 'tv') net.envoyer(cid, { t: 'oreille' }); if (absent || oublie) maj(); return; }
  const e = equipeDe(cid);
  if (m.t === 'salut') { roles[cid] = m.r === 'tv' ? 'tv' : 'eq'; if (e || m.r === 'tv') maj(); else net.envoyer(cid, vue(cid)); return; }
  if (m.t === 'rejoindre') {
    const nom = String(m.n || '').trim().slice(0, 18) || 'Équipe', c = COULEURS[m.c] ? m.c : 'bleu', b = BUZZERS[m.b] ? m.b : 'marimba';
    const libre = c0 => !G.eq.some(x => x.c === c0 && x !== e), coul = libre(c) ? c : Object.keys(COULEURS).find(libre) || c, masc = mascotteLibre(m.m, e), a = tenueNette(m.a);
    if (m.reprend) { // rejoindre une équipe existante : premier téléphone libre = téléphone principal, les suivants = buzzers
      const x = H.team(m.reprend), p = String(m.p || '').trim().slice(0, 14); if (!x) return;
      if (e === x) { if (!enLigne(x)) principal(x, cid); } else if (x.cid && nbTels(x) >= MAX_TELS) return net.envoyer(cid, { t: 'plein' }); else { detacher(cid); if (!x.cid) { x.cid = cid; x.p = p; } else { x.tels = [...(x.tels || []), { c: cid, p }]; if (G.phase !== 'salon' && !enLigne(x)) principal(x, cid); } sonner('buzz-' + x.b); }
    } else if (e) { if (e.cid === cid) Object.assign(e, { n: nom, c: coul, b, m: masc, a }); } else if (G.eq.length < 8) { G.eq.push({ id: id(), n: nom, c: coul, b, m: masc, a, s: 0, cid }); ile.accorder(); sonner('buzz-' + b); }
    roles[cid] = 'eq'; maj(); return;
  }
  if (m.t === 'quitter') { if (e && e.cid !== cid && G.phase === 'salon') { detacher(cid); maj(); } return; }
  if (m.t === 'oreille' && m.part) { delete roles[cid]; delete oreilles[cid]; maj(); return; } // la télé se ferme
  if (m.t === 'oreille') { const avant = oreilles[cid], neuve = m.ok && !oreilles[cid]; oreilles[cid] = !!m.ok; if (roles[cid] === 'tv') { if (!m.ok && avant !== false && surTv()) souci(G, 'La télé attendait qu’on touche son écran pour jouer le son'); aiguiller(neuve); if (avant !== oreilles[cid]) rendre(); } return; }
  if (m.t === 'fini') { if (surTv() && G.R?.son && m.url === extraitUrl) { G.R.son = false; maj(); } return; }
  if (m.t === 'butee') { if (surTv()) auBout(m.url); return; }
  if (m.t === 'panne') { if (surTv() && (!m.url || m.url === extraitUrl)) secours(); return; } // une panne déjà réglée ne compte pas deux fois
  if (pilote && cid === TELE && m.t === 'auto' && m.k === 'deco') { choisirFete(feteSuivante()); return maj(); }
  if (pilote && cid === TELE && m.t === 'auto') { pilote.recu(null, m, true); return maj(); }
  if (!e) return;
  if (m.t === 'emote') return emote(e, m.k);
  if (pilote) { if (G.pause && m.t === 'buzz') return; pourQui = cid; const pris = pilote.recu(e, m, e.cid === cid); pourQui = null; if (pris) return maj(); }
  if (m.t === 'buzz' && G.phase === 'salon' && !buzzers.has(cid)) { buzzers.add(cid); if (panneau === 'pret') rendre(); }
  if (m.t === 'buzz') return buzzer(e, m, prenomDe(e, cid));
  if (e.cid !== cid && !(m.t === 'jeu' && m.k === 'bac')) return;
  if (m.t === 'ile') { const o = ile.options(); if (!G.pause && o?.id === e.id && m.n === G.ile.no) { ile.agir(String(m.v)); maj(); } return; }
  if (m.t === 'offre') { if (apero.donner(e.id, m.v, m.s) === 'plein') net.envoyer(cid, { t: 'mel', x: 'Cette équipe a déjà son compte. Choisissez-en une autre.' }); return maj(); }
  if (m.t === 'defi') { defi(e, m); return maj(); }
  if (m.t === 'jeu' && m.k === 'curseur' && !m.fini) return glisser(e, m);
  if (m.t === 'jeu' && G.phase === 'jeu' && (!m.cle || m.cle === cleJeu() || m.k === 'bac')) { moteur().msg(G.R, H, e.id, m); maj(); }
}
/** Le curseur que l'équipe fait glisser : la télé le suit sans redessiner tout l'écran. */
function glisser(e, m) {
  if (G.phase !== 'jeu' || G.pause || m.cle !== cleJeu()) return; moteur().msg(G.R, H, e.id, m); const x = G.R.essai; if (x == null) return;
  clients('tv').forEach(c => net.envoyer(c, { t: 'glisse', x })); if (!pilote) app.querySelectorAll('.mj-scene .aig').forEach(i => { i.style.left = x + '%'; });
}
/* ---------- Le défi : entre deux épreuves, une équipe en provoque une autre et tente de lui voler des points ---------- */
const vise = () => G.vise && Date.now() - G.vise.t < 60000 && H.team(G.vise.id); // l'équipe qui est en train de préparer son défi
const defiPossible = () => G.phase === 'scores' && G.defis !== false && !G.pause && G.eq.length > 1 && !!G.prog[G.ri + 1];
/** Ce que le téléphone principal d'une équipe peut faire : quand, contre qui et à quoi. Des scores cachés le restent : on ne dit pas qui est à zéro. */
const offre = e => !defiPossible() ? undefined : { a: (e.defi || 0) + REPOS_DEFI, l: G.eq.filter(x => x !== e).map(x => ({ id: x.id, vide: !voile() && x.s <= 0 ? 1 : 0, p: [x.p, ...(x.tels || []).map(t => t.p)].filter(Boolean) })), j: jeuxDefi(clients('tv').length > 0) };
function defi(e, m) {
  if (!defiPossible() || Date.now() < (e.defi || 0) + REPOS_DEFI) return;
  if (m.k === 'ouvre') { if (!vise()) G.vise = { id: e.id, t: Date.now() }; pilote?.attendre(40000); return; } if (m.k === 'ferme') { if (G.vise?.id === e.id) G.vise = null; return; }
  const o = offre(e), x = o.l.find(y => y.id === m.v && !y.vide); if (m.k !== 'lance' || !x || !o.j.some(y => y[0] === m.j)) return;
  G.nd = (G.nd || 0) + 1; G.defi = { de: e.id, a: x.id, jeu: m.j, p: x.p.includes(m.p) ? m.p : '', no: G.nd, av: e.defi || 0 }; e.defi = Date.now(); G.vise = null; panneau = null; G.eq.forEach(y => y.av = y.s); H.fond(null); sonner('western');
  G.R = { k: 'face', i: 0, res: [], gains: {}, chrono: null }; G.phase = 'jeu'; EPREUVES.face.m.defier(G.R, H, G.defi);
}
/** Une équipe fait bouger sa mascotte : sur la télé, et à côté des scores chez le maître du jeu. */
const emus = {};
function emote(e, k) {
  if (!EMOTES[k] || G.emotes === false || G.pause || Date.now() - (emus[e.id] || 0) < REPOS - 500) return; emus[e.id] = Date.now(); clients('tv').forEach(c => net.envoyer(c, { t: 'emote', id: e.id, k })); if (pilote) return;
  const x = app.querySelector(`[data-eq="${e.id}"] .tete`), r = x?.getBoundingClientRect(); if (r?.height && r.top >= 0 && r.bottom < innerHeight && !panneau) { agiter(x, k); bulle(k, r.x + r.width / 2, r.y + r.height * .25, 30); }
}
/** La mascotte demandée si elle est libre, sinon une autre au hasard. */
const mascotteLibre = (k, e) => { const l = LISTE_MASCOTTES.filter(x => !G.eq.some(q => q !== e && q.m === x)); return l.includes(k) ? k : l[Math.floor(Math.random() * l.length)]; };
const principal = (e, c) => { const t = (e.tels || []).find(x => x.c === c); if (!t) return; e.tels = e.tels.filter(x => x.c !== c); if (e.cid) e.tels.push({ c: e.cid, p: e.p || '' }); e.cid = c; e.p = t.p; };
// Arbitrage : on attend 180 ms après le premier buzz reçu et on garde l'appui le plus ancien, réseau lent ou non.
function buzzer(e, m, p) {
  if (G.phase === 'salon') { sonner('buzz-' + e.b); clients('tv').forEach(c => net.envoyer(c, { t: 'coucou', id: e.id })); return; }
  const R = G.R; if (G.phase !== 'jeu' || R.etape !== 'ouvert' || !moteur().buzz || R.hors.includes(e.id)) return;
  const t = Math.min(Date.now(), Math.max(R.ouvertA, Date.now() - 1500, m.at || Date.now()));
  if (buzzEnCours) { buzzEnCours.l.push({ e, t, p }); return; }
  const b = buzzEnCours = { l: [{ e, t, p }], i: R.i };
  setTimeout(() => { if (buzzEnCours !== b) return; buzzEnCours = null; if (!G.R || G.R !== R || R.i !== b.i || R.etape !== 'ouvert') return; b.l.sort((x, y) => x.t - y.t); moteur().buzz(R, H, b.l[0].e.id); R.qui = b.l[0].p; maj(); }, 180);
}

/* ---------- déroulé ---------- */
const suivante = () => G.phase === 'salon' || G.phase === 'scores' ? G.prog[G.ri + 1]?.k : null;
/* La musique d'ambiance : le générique à l'accueil et aux classements, la tension avant le dévoilement, la fête à la fin. Elle attend que la fanfare ou le générique d'ouverture soit passé. */
let ajoutee = -1, dejaVue = false; // l'épreuve qu'on vient d'ajouter, mise en avant dans la liste
let patience = 0, rappel; const { ATTENTES } = son, attentes = () => [...Object.entries(ATTENTES).filter(([k]) => k !== 'fond-noel' || fete() === 'noel' || G.mus === k), ['', 'Aucune']], attente = () => ATTENTES[G.mus] ? G.mus : 'fond-bossa', AMBIANCES = { ile: 'attente', salon: 'attente', scores: 'attente', suspense: 'musique-suspense', final: 'musique-finale' };
function ambiance() {
  if (!AMBIANCES[G.phase]) return; const n = G.amb === false || G.roule ? null : AMBIANCES[G.phase] === 'attente' ? attente() : AMBIANCES[G.phase], d = patience - Date.now(); clearTimeout(rappel);
  if (n && d > 0) { if (G.fond && G.fond !== n) H.fond(null); rappel = setTimeout(ambiance, d + 20); } else if ((G.fond || null) !== n) H.fond(n);
}
function maj() { if (cedee) return; if (pilote) pilote.suivre(); suivreQuestion(G); son.prevoir(G.eq.map(e => e.b)); if (G.phase !== 'intro') son.finJingle(); ambiance(); aiguiller(); if (!versTv) son.preparer(suivante()); sauver(); rendre(); pousser(); copier(); }
function lancer(i) { apero.fermer(); G.ri = i; G.beurre = 0; G.defi = G.vise = null; G.eq.forEach(e => e.av = e.s); G.phase = 'intro'; G.R = null; H.fond(null); sonner('jingles/' + G.prog[i].k); }
const sansTv = k => !!EPREUVES[k].ecran && !clients('tv').length;
function demarrer(beurre) {
  const p = G.prog[G.ri]; if (sansTv(p.k)) { mel('Connectez d’abord une télé : cette épreuve se joue dessus.'); return; }
  G.beurre = beurre === true ? 1 : 0; G.R = { k: p.k, i: 0, res: [], gains: {}, chrono: null }; G.phase = 'jeu'; if (G.beurre) G.essais = (G.essais || 0) + 1; else debutEpreuve(G, p.k, p.n); EPREUVES[p.k].m.init(G.R, H, G.beurre ? 1 : p.n);
  if (G.beurre) { if (G.R.items) G.R.items.length = Math.min(1, G.R.items.length); if (G.R.paires) G.R.paires.length = 1; } // pour du beurre : une seule question ou une seule équipe, le temps de comprendre
}
// Avant d'allumer la bonne case sur la télé : un roulement de tambour, deux secondes, puis la réponse tombe.
function agir(a, v) {
  const R = G.R; if (R.att) { if (a === 'vite') trancher(R); if (a === 'oups') { R.att = null; sonner('chut'); } return; }
  if ((a === 'juste' || a === 'faux') && (R.etape === 'question' || R.etape === 'main') && R.k !== 'duel' && clients('tv').length && aChoix(R, moteur().scene(R, null, H))) {
    H.stop(); const j = R.att = { a, v }; sonner('roulement'); setTimeout(() => { if (G.R === R && R.att === j) { trancher(R); maj(); } }, 2100); return;
  }
  suivreReponse(G, a, v); jouerCoup(R, a, v);
}
/** Le geste lui-même. En mode apéro, une mauvaise réponse au buzzer peut coûter une gorgée. */
function jouerCoup(R, a, v) { const q = a === 'faux' && R.etape === 'main' && !G.beurre && !G.duel ? R.main : ''; moteur().act(R, H, a, v); if (q) apero.rate(q); }
function trancher(R) { const { a, v } = R.att; R.att = null; sonner('chut'); jouerCoup(R, a, v); }
const rappelReprise = x => x ? `<p class="rappel-rep ${x[0] ? 'oui' : 'non'}">${ico(x[0] ? 'buzz' : 'no')}<span><b>${x[0] ? 'Reprise possible' : 'Pas de reprise'}</b> ${x[1]}</span></p>` : '';
const ATTENTE = { btns: [{ a: 'oups', l: 'Je me suis trompé', k: '', i: 'undo', v: '' }, { a: 'vite', l: 'Montrer tout de suite', k: 'go', i: 'eye', v: '' }], plus: '' };
/** Sans maître du jeu, personne n'est là pour arranger les choses : si le téléphone principal d'une équipe s'éteint, un autre de ses téléphones prend sa place. Et si tout le monde est parti, la partie se met en pause. */
let desert = 0; const absents = {};
function releves() {
  const n = Date.now(); let neuf = false;
  for (const e of G.eq) { if (!e.cid || enLigne(e)) { delete absents[e.id]; continue; } absents[e.id] ||= n; const t = n - absents[e.id] > 8000 && (e.tels || []).find(x => present(x.c)); if (t) { principal(e, t.c); delete absents[e.id]; neuf = true; } }
  if (!['intro', 'jeu', 'scores', 'ile'].includes(G.phase) || G.pause || G.eq.some(enLigne)) desert = 0; else if (!desert) desert = n; else if (n - desert > 12000) { desert = 0; pilote.pause(true); neuf = true; }
  return neuf;
}
let ticOn = false; function tic(v) { if (v === ticOn) return; ticOn = v; battreTic(v); }
const battreTic = v => surTv() ? auxTvs({ t: 'tic', v }) : v ? son.jouer('tictac', { boucle: true, gain: .8 }) : son.arreter('tictac');
function battement() {
  if (cedee) return; reveil(); suivreMinuit();
  if (pilote) { vus[TELE] = Date.now(); if (releves()) maj(); if (pilote.battre()) maj(); } else battre(Date.now()); if (ile.battre()) maj(); const R = G.R;
  if (G.phase === 'jeu' && R && R.chrono) { const r = R.chrono.fin - Date.now(); tic(r > 0 && r <= 5000 && !R.chrono.cache); if (r <= 0 && !pilote?.tient()) { R.chrono = null; tic(false); moteur().temps(R, H); maj(); } }
  const s = G.eq.map(e => +!!enLigne(e) + ':' + (e.tels || []).filter(t => present(t.c)).length).join() + clients('tv').length; if (s !== signature) { const abs = x => (x.match(/0:/g) || []).length; if (signature && abs(s) > abs(signature)) souci(G, 'Un téléphone d’équipe s’est déconnecté'); signature = s; rendre(); pousser(); }
}

/* ---------- minuit, le 31 décembre ---------- */
// Tout le monde décompte ensemble, à l'heure de cet appareil. Pendant ce temps-là la partie attend : musique coupée, chrono suspendu. essaiMi : un essai lancé depuis les réglages.
let minuitA = 0, essaiMi = 0, secMi = null, figeMi = null; const anneeMi = () => essaiMi ? annee() : new Date(minuitA).getFullYear();
const ecranMi = creerMinuit({ lieu: 'mj', heure: () => Date.now(), eqs: () => G.eq, fermer() { if (essaiMi) essaiMi = 0; else G.minuit = false; suivreMinuit(); } });
function suivreMinuit() {
  const n = Date.now(); if (essaiMi && n > essaiMi + VOEUX) essaiMi = 0; const t = essaiMi || (G.minuit === false ? 0 : minuitProche(n));
  if (t !== minuitA) { if (figeMi) defigerMi(); minuitA = t; secMi = null; if (t && !essaiMi && !pilote && t - n > 60000) melIci('Minuit approche : la télé fera le décompte toute seule.'); if (!pilote) ecranMi.maj(t, t && anneeMi()); maj(); }
  if (!t) return; const s = Math.ceil((t - n) / 1000) || 0; if (s === secMi) return; secMi = s;
  if (s === 60 && !pilote) melIci('Minuit dans une minute : finissez tranquillement cette question.');
  if (s <= DECOMPTE / 1000 && !figeMi) figerMi(t, n);
  if (s > 0 && s <= DECOMPTE / 1000) sonner('bip'); if (s === 0) { sonner('fanfare'); sonner('hourra'); } if (s === -5) sonner('applaudissements');
}
function figerMi(t, n) {
  const R = G.R; figeMi = { t, R, fond: G.fond, p: 0 }; patience = Math.max(patience, t + VOEUX);
  if (pilote) { if (!G.pause) { pilote.pause(true); figeMi.p = !!G.pause; } return maj(); }
  if (R?.son) { H.extrait('stop'); R.son = false; } H.fond(null); if (R?.chrono && R.k !== 'pile') { figeMi.c = R.chrono; R.chrono.fin += t + VOEUX - n; } maj();
}
function defigerMi() {
  const f = figeMi, trop = f.t + VOEUX - Date.now(); figeMi = null; patience = Math.min(patience, Date.now()); if (pilote) { if (f.p && G.pause) pilote.pause(false); return; }
  if (f.R && G.R === f.R) { if (f.c && G.R.chrono === f.c && trop > 0) f.c.fin -= trop; if (f.fond) H.fond(f.fond); }
}

/* ---------- rendu ---------- */
const btn = b => `<button class="b ${b.k}" data-a="${b.a}" ${b.v !== '' ? `data-v="${h(b.v)}"` : ''} ${b.off ? 'disabled' : ''}>${b.i ? ico(b.i) : ''}<span>${h(b.l)}</span></button>`;
const qr = () => { const q = qrcode(0, 'M'); q.addData(adresse()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
const carteQr = () => `<div class="qr">${qr()}</div>`;
const minutes = () => G.jeu === 'ile' && G.prog.length ? Math.round((G.tours || 8) * (.6 + .4 * (G.eq.length || 3) + G.prog.reduce((n, p) => n + duree(p.k, enBref(p), G.eq.length || 3), 0) / G.prog.length)) : Math.round(G.prog.reduce((n, p) => n + duree(p.k, p.n, G.eq.length || 3), 0));
const duréeTxt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;

const RYTHMES = [[1.5, 'Tranquille'], [1, 'Normal'], [.7, 'Rapide']];
const choixRythme = () => `<div class="rythme"><span>${ico('timer')} Temps pour répondre</span><div class="formules">${RYTHMES.map(([v, n]) => `<button data-g="rythme" data-v="${v}" class="${(G.rythme || 1) === v ? 'on' : ''}" aria-pressed="${(G.rythme || 1) === v}">${n}</button>`).join('')}</div></div>`;
const choixDose = () => `<div class="rythme"><span>${ico('echelle')} Difficulté des questions</span><div class="formules">${Object.entries(DOSES).map(([v, n]) => `<button data-g="dose" data-v="${v}" class="${(G.dose || 'moyen') === v ? 'on' : ''}" aria-pressed="${(G.dose || 'moyen') === v}">${n}</button>`).join('')}</div></div>`;
const choixPublic = () => `<div class="rythme"><span>${ico('t_bebe')} Âge des joueurs</span><div class="formules">${Object.entries(PUBLICS).map(([v, n]) => `<button data-g="pub" data-v="${v}" class="${(G.pub || 'tous') === v ? 'on' : ''}" aria-pressed="${(G.pub || 'tous') === v}">${n}</button>`).join('')}</div></div><p class="formule-d pub-d">${PUBLIC_DIT[G.pub || 'tous']}</p>`;
const choixDecor = () => `<div class="rythme"><span>${ico('tv')} Décor de la télé</span><div class="formules">${Object.entries(DECORS).map(([v, n]) => `<button data-g="decor" data-v="${v}" class="${decorTele() === v ? 'on' : ''}" aria-pressed="${decorTele() === v}">${n}</button>`).join('')}</div></div>`;
const choixFete = () => `<div class="rythme"><span>${ico('t_fete')} Ambiance du plateau</span><div class="formules">${Object.entries(FETES).map(([v, n]) => `<button data-g="deco" data-v="${v}" class="${fete() === v ? 'on' : ''}" aria-pressed="${fete() === v}">${n}</button>`).join('')}</div></div>`;
const choixApero = () => `<div class="rythme"><span>${ico('gorgee')} Mode apéro</span><div class="formules">${Object.entries(NIVEAUX).map(([v, n]) => `<button data-g="apero" data-v="${v}" class="${(G.apero || '') === v ? 'on' : ''}" aria-pressed="${(G.apero || '') === v}">${n}</button>`).join('')}</div></div>${G.apero ? `<div class="rythme"><span>${ico('shot')} Des shots en jeu</span><div class="formules">${[['1', 'Oui'], ['', 'Non']].map(([v, n]) => `<button data-g="shots" data-v="${v}" class="${!!G.shots === !!v ? 'on' : ''}" aria-pressed="${!!G.shots === !!v}">${n}</button>`).join('')}</div></div><p class="formule-d pub-d">${direNiveau(G.apero, G.shots)} Avec ou sans alcool, chacun boit ce qu’il veut.</p>` : ''}`;
/** Avant de choisir une épreuve : peut-on y jouer seul dans son équipe ? */
const aCombien = k => enEquipe(k) ? `<span class="combien equipe">${ico('equipe')}En équipe seulement</span>` : `<span class="combien">${ico('solo')}Possible en solo</span>`;
const choixQuestions = () => `<div class="rythme"><span>${ico('tv')} Questions sur la télé</span><div class="formules">${[['', 'Avec propositions'], ['1', 'Toutes']].map(([v, n]) => `<button data-g="toutes" data-v="${v}" class="${!!G.toutes === !!v ? 'on' : ''}" aria-pressed="${!!G.toutes === !!v}">${n}</button>`).join('')}</div></div>`;
const choixPres = () => { const p = presentateur(); return `<div class="moi-tv"><button class="tete" data-g="masc" data-v="mj" aria-label="Changer ou habiller votre personnage" ${p ? '' : 'disabled'}>${p ? mascotte(p) : ico('tv')}</button><div><b>Vous, sur la télé</b><small>${p ? 'Votre personnage présente le jeu à côté des équipes. Touchez-le pour en changer.' : 'Le plateau est sans présentateur.'}</small></div><button class="b petit" data-g="pres" data-v="${p ? '' : 1}">${p ? 'Retirer' : 'Ajouter'}</button></div>`; };
const choixMusique = () => `<div class="rythme musiques"><span>${ico('btm')} Musique d’attente</span><div class="formules">${attentes().map(([v, n]) => { const on = v === (G.amb === false ? '' : attente()); return `<button data-g="mus" data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${on}">${n}</button>`; }).join('')}</div></div>`;
function salon() {
  const dispo = Object.keys(COULEURS).some(c => !G.eq.some(e => e.c === c));
  return `<div class="salon"><header class="salon-tete">${logo('petit')}<div class="outils">${outil('aide', 'eye', 'Comment jouer')}${outil('son', G.muet ? 'muet' : 'son', 'Son')}${outil('regler', 'gear', 'Réglages')}${outil('plein', 'full', 'Plein écran')}</div></header>
  <section class="bloc rejoindre"><h2><i class="pas-no">1</i>Les équipes</h2><div class="invite">${carteQr()}<div><p>Scannez avec un téléphone, ou ouvrez</p><p class="url">${h((location.host + location.pathname).replace(/\/$/, ''))}</p><p>et entrez le code</p><p class="code">${G.code}</p></div></div>
  <ul class="eqs">${G.eq.map(e => `<li data-eq="${e.id}" style="${teinte(e.c)}"><span class="etat ${e.cid ? (enLigne(e) ? 'on' : 'off') : 'sans'}"></span><button class="tete" data-g="masc" data-v="${e.id}" aria-label="Changer ou habiller la mascotte ${h(deEq(e.n))}" title="Changer ou habiller la mascotte">${mascotte(e)}</button><b>${h(e.n)}</b><small>${e.cid ? (enLigne(e) ? '' : 'Hors ligne, ') + pl(nbTels(e), 'téléphone') : 'Sans téléphone'}</small><button data-g="suppr" data-v="${e.id}" aria-label="Retirer ${h(e.n)}">${ico('trash')}</button></li>`).join('') || '<li class="vide">Aucune équipe pour l’instant. Il en faut au moins deux.</li>'}</ul>
  ${G.eq.length < 8 && dispo ? `<form data-f="eq" class="ajout"><input name="n" maxlength="18" placeholder="Équipe sans téléphone" aria-label="Nom d’une équipe sans téléphone" autocomplete="off"><button class="b petit">${ico('plus')}<span>Ajouter</span></button></form>` : ''}
  ${choixPres()}<p class="tv-lien">${ico('tel')}<span>Grande équipe ? Chacun peut scanner le même code et choisir « Rejoindre une équipe » : son téléphone devient un buzzer de plus.</span></p><p class="tv-lien">${ico('tv')}<span>${clients('tv').length ? 'Écran TV connecté.' : `Une TV ? Ouvrez l’adresse ci-dessus sur l’ordinateur relié, choisissez « Écran TV » et entrez <b>${G.code}</b>.`}</span></p></section>
  <section class="bloc programme"><h2><i class="pas-no">2</i>Le jeu <small>environ ${duréeTxt(minutes())}</small></h2>${choixJeu(G.jeu, G.tours, DUREES, (g, v, t, on) => `<button data-g="${g}" data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${on}">${t}</button>`)}<h3>${G.jeu === 'ile' ? 'Les épreuves qui peuvent sortir' : 'Les épreuves'}</h3><div class="formules">${Object.entries(FORMULES).map(([k, f]) => `<button data-g="formule" data-v="${k}" class="${G.formule === k ? 'on' : ''}" aria-pressed="${G.formule === k}">${f.nom}</button>`).join('')}</div><p class="formule-d">${G.formule ? FORMULES[G.formule].pour : 'Votre programme, à votre goût.'}${G.jeu === 'ile' ? ' À la fin de chaque tour, une équipe en choisit une parmi trois, jouée en version courte.' : ''}</p>${choixPublic()}${choixDose()}${choixRythme()}${choixQuestions()}${choixDecor()}${choixFete()}${choixMusique()}${choixApero()}
  ${lignesProg()}
  <button class="b large" data-g="catalogue">${ico('plus')}<span>Ajouter une épreuve</span></button></section>
  <footer class="salon-pied"><button class="b enorme" data-g="verifier">${ico('ok')}<span>Tout est prêt ?</span></button><button class="b go enorme" data-g="partir" ${G.eq.length < 2 || !G.prog.length ? 'disabled' : ''}>${ico('play')}<span>${G.eq.length < 2 ? 'En attente de deux équipes' : 'Lancer la partie'}</span></button></footer></div>`;
}
const outil = (g, i, l, court = l) => `<button class="outil" data-g="${g}" aria-label="${l}" title="${l}">${ico(i)}<span>${court}</span></button>`;
const rail = () => `<aside class="rail"><h2>Scores</h2><ul>${classement(G.eq).map(e => `<li data-eq="${e.id}" style="${teinte(e.c)}" class="${G.R && ((G.R.etape === 'main' && G.R.main === e.id) || sceneTour() === e.id) ? 'actif' : ''}"><span class="tete">${mascotte(e, G.R?.main === e.id && G.R.etape === 'main' ? 'parle' : 'calme')}</span><span class="etat ${e.cid ? (enLigne(e) ? 'on' : 'off') : 'sans'}"></span><b>${h(e.n)}</b><strong>${e.s}</strong><span class="pm"><button data-g="pt" data-v="${e.id}:-1" aria-label="Retirer un point à ${h(e.n)}">−</button><button data-g="pt" data-v="${e.id}:1" aria-label="Donner un point à ${h(e.n)}">+</button></span></li>`).join('')}</ul></aside>`;
const sceneTour = () => { const R = G.R; return R && EPREUVES[R.k].tour ? (R.etape === 'ouvert' || R.etape === 'main' ? null : R.cible || R.items[R.i]) : R.k === 'encheres' || R.k === 'fatal' && R.etape !== 'fin' ? R.eq : null; };
/** Le programme à régler : tout au salon, seulement la suite pendant la partie. */
const lignesProg = (de = 0, neuve = -1) => `<ol class="prog">${prog().map((p, i) => { if (i < de) return ''; const e = EPREUVES[p.k]; return `<li ${i === neuve ? 'class="neuve"' : ''} style="${teinte(e.coul)}"><span class="pastille">${ico(p.k)}</span><div><b>${h(e.nom)}</b>${badgeMode(MODES[mode(p.k)])}<small>${e.court} ${aCombien(p.k)}</small></div><span class="pas"><button data-g="n" data-v="${i}:-1" aria-label="Moins" ${p.k === 'marathon' ? 'disabled' : ''}>−</button><b>${p.n}</b><button data-g="n" data-v="${i}:1" aria-label="Plus" ${p.k === 'marathon' ? 'disabled' : ''}>+</button><small>${enMots(p.k, p.n)}${e.tour ? ' par équipe' : ''}</small></span><span class="ord"><button data-g="monte" data-v="${i}" aria-label="Monter ${h(e.nom)}" ${i > de ? '' : 'disabled'}>${ico('up')}</button><button data-g="desc" data-v="${i}" aria-label="Descendre ${h(e.nom)}" ${i < prog().length - 1 ? '' : 'disabled'}>${ico('down')}</button><button data-g="oter" data-v="${i}" aria-label="Retirer ${h(e.nom)}">${ico('trash')}</button></span></li>`; }).join('')}</ol>`;
const aVenir = () => G.pool ? 0 : G.ri + 1;
const barre = (t, s) => `<header class="mj-barre"><div class="mj-titre">${t}<small>${s}</small></div><div class="outils">${G.phase === 'jeu' ? outil('carton', 'chut', 'Carton : une équipe parle sans la main', 'Carton') : ''}${G.phase === 'jeu' && courante(G.R) ? outil('nulle', 'nulle', 'Question nulle : la retirer du jeu', 'Nulle') : ''}${G.phase === 'jeu' || G.phase === 'intro' ? `<button class="outil q-tv ${G.toutes ? 'on' : ''}" data-g="bascule" aria-pressed="${!!G.toutes}" aria-label="Toutes les questions sur la télé" title="Toutes les questions sur la télé">${ico('tv')}<span>Questions</span></button>` : ''}${outil('boite', 'mega', 'Boîte à sons', 'Bruitages')}${outil('annuler', 'undo', 'Annuler les derniers points', 'Annuler')}${outil('son', G.muet ? 'muet' : 'son', 'Son')}${outil('inviter', 'qr', 'Code de la partie', 'Code')}${outil('menu', 'list', 'Menu de la partie', 'Menu')}</div></header>`;

function rendre() {
  if (pilote) return;
  const col = G.phase === 'intro' || G.phase === 'jeu' ? EPREUVES[encours().k].coul : G.phase === 'salon' ? 'bleu' : 'nuit'; let c = '';
  document.body.className = 'mj ph-' + G.phase + (G.ile ? ' sur-ile' : ''); document.body.dataset.sc = col; document.body.style.cssText = teinte(col).replace('--eq:', '--sc:').replace(/--eqt:.*/, '--sct:#fff');
  if (G.phase === 'salon') c = salon();
  if (G.phase === 'intro') { const p = G.prog[G.ri], e = EPREUVES[p.k]; c = barre(G.ile ? `L’épreuve du tour ${G.ile.t}` : `Épreuve ${G.ri + 1} sur ${G.prog.length}`, '') + `<main class="intro">${decor()}<span class="grosse-ico">${ico3(p.k)}</span><h1>${h(e.nom)}</h1>${badgeMode(MODES[mode(p.k)])}${aCombien(p.k)}${G.ile || p.k === 'marathon' ? '' : `<div class="combien-n"><button data-g="n" data-v="${G.ri}:-1" aria-label="Moins">−</button><b>${p.n} <small>${enMots(p.k, p.n)}${e.tour ? ' par équipe' : ''}</small></b><button data-g="n" data-v="${G.ri}:1" aria-label="Plus">+</button></div>`}<ul class="regles">${e.regle.map(r => `<li>${r}</li>`).join('')}</ul>${rappelReprise(regleReprise(p.k))}<p class="a-faire">${ico('next')}<span>${sansTv(p.k) ? `Il faut une télé pour cette épreuve. Ouvrez le site dessus, choisissez « Écran TV » et entrez ${G.code}. Sinon, touchez « Sauter ».` : G.essayee === G.ri ? 'L’essai est terminé, les scores n’ont pas bougé. Cette fois, ça compte !' : 'Lisez les règles à voix haute, puis lancez l’épreuve. Ou faites d’abord un essai, sans points.'}</span></p><div class="mj-btns"><button class="b" data-g="passer">${ico('skip')}<span>Sauter</span></button>${sansTv(p.k) ? '' : `<button class="b" data-g="beurre">${ico('essai')}<span>${G.essayee === G.ri ? 'Refaire un essai' : 'Essai pour du beurre'}</span></button>`}<button class="b go" data-g="demarrer">${ico('play')}<span>C’est parti</span></button></div></main>`; }
  if (G.phase === 'jeu') {
    const R = G.R, e = EPREUVES[R.k], s = e.m.scene(R, null, H), m = R.att ? { ...e.m.mj(R, H), ...ATTENTE } : e.m.mj(R, H), g = R.etape === 'main' && H.team(R.main);
    c = barre(R.defi ? 'Duel' : R.face ? 'Le Duel' : h(e.nom), R.defi ? h(EPREUVES[R.defi.jeu].nom) : R.face ? R.k === 'face' ? `duel ${R.face.n + 1} sur ${R.paires.length}` : `${h(e.nom)}, manche ${R.i + 1}` : G.duel ? `entre ${liste(G.duel.map(i => h(H.team(i)?.n)))}` : `${R.i + 1} sur ${R.items.length}`) + `<main class="mj-jeu"><section class="mj-scene">${G.beurre ? `<p class="beurre"><span>${ico('essai')}<span>Essai pour du beurre<em> : les points ne comptent pas</em></span></span><button class="b petit" data-g="passer">${ico('no')}<span>Arrêter l’essai</span></button></p>` : ''}${g ? `<div class="main-a" style="${teinte(g.c)}">${ico('buzz')}<span>La parole est ${h(aEq(g.n))}${R.qui ? ` <small>(${h(R.qui)})</small>` : ''}</span></div>` : ''}${minuteur(R.chrono)}${m.lire ? `<h2 class="question">${h(m.lire)}</h2>${s.fatal ? chronos(s.fatal, 'mj') : ''}` : scene({ ...s, rep: null, note: null }, 'mj', G.eq)}</section>
    ${m.sec ? `<div class="secret ${m.petit ? 'petit' : ''}"><small>${ico('eye')} Pour vos yeux seulement</small><strong>${m.sec}</strong>${m.note ? `<p>${h(m.note)}</p>` : ''}${m.anec ? `<p class="anec"><b>À raconter</b>${typo(m.anec)}</p>` : ''}</div>` : ''}<div class="mj-plus">${amontrer(s) ? `<div class="mj-ligne"><button class="b moyen go" data-g="montrer">${ico('montrer')}<span>Montrer à tous</span></button></div>` : ''}${m.plus || ''}${resultats(s.res, G.eq)}${s.recap ? recap(s.recap.l) : ''}</div>${R.att ? '' : rappelReprise(reprise(R, H))}${m.anec && (R.etape === 'reveal' || R.etape === 'fin') ? '' : `<p class="a-faire" role="status">${ico('next')}<span>${h(R.att ? 'Roulement de tambour sur la télé… La réponse tombe toute seule.' : aFaire(R, H))}</span></p>`}<div class="mj-btns">${m.btns.map(b => G.beurre && b.a === 'suivant' && b.l === 'Fin de l’épreuve' ? { ...b, l: 'Fin de l’essai', i: 'ok' } : b).map(btn).join('')}</div></main>${rail()}`;
  }
  let iv = null; if (G.phase === 'ile') { iv = { il: ile.vue(null), eq: G.eq.map(e => ({ ...e, on: !!enLigne(e), t: nbTels(e) })) }; c = barre('L’Île aux Couronnes', G.ile.t ? `tour ${G.ile.t} sur ${G.ile.n}` : 'les règles') + ileMj(iv, G.ile.et === 'question' ? G.ile.qu.ch[G.ile.qu.bon] : '', G.ile.et === 'gains' ? aperoMj(G, apero.vue(null)) : ''); }
  if (G.phase === 'scores') { const reste = G.prog.slice(G.ri + 1), n = G.ri + 1; c = barre('Classement', `après ${pl(n, 'épreuve')}`) + `<main class="mj-scores"><div class="colonne">${podium(G.eq, 'mj' + G.ri + '.' + (G.nd || 0))}${vise() && defiPossible() ? `<p class="a-faire" role="status">${ico('face')}<span>${h(vise().n)} : un duel se prépare sur ${/^les /i.test(vise().n) ? 'leur' : 'son'} téléphone. Attendez un instant.</span></p>` : ''}${voile() ? `<p class="a-faire">${ico('eye')}<span>${reste.length ? 'Dernière ligne droite : vous seul voyez les scores. Les joueurs les découvriront à la fin.' : 'Vous seul voyez les scores. Touchez le bouton jaune pour les dévoiler un par un.'}</span></p>` : ''}${aperoMj(G, apero.vue(null))}</div><section class="suite"><h2>${reste.length ? 'La suite' : 'C’était la dernière épreuve'}</h2><div class="suite-b">${reste.length ? `<button class="b petit" data-g="suite">${ico('gear')}<span>Régler la suite</span></button>` : ''}<button class="b petit" data-g="catalogue">${ico('plus')}<span>Ajouter une épreuve</span></button></div><ol>${reste.map((p, i) => `<li><button data-g="aller" data-v="${n + i}" style="${teinte(EPREUVES[p.k].coul)}">${ico(p.k)}<span>${h(EPREUVES[p.k].nom)}<small>${p.n} ${enMots(p.k, p.n)}</small></span></button></li>`).join('')}</ol></section><div class="mj-btns">${reste.length ? `<button class="b" data-g="finir">${ico('trophy')}<span>Finir la partie</span></button><button class="b go" data-g="aller" data-v="${n}">${ico('next')}<span>Suite : ${h(EPREUVES[reste[0].k].nom)}</span></button>` : `<button class="b go" data-g="finir">${ico('trophy')}<span>${voile() ? 'Dévoiler les scores' : 'Annoncer les vainqueurs'}</span></button>`}</div></main>`; }
  if (G.phase === 'suspense') { const s = devoiles(), b = (g, i, t, k = 'go') => `<button class="b ${k}" data-g="${g}">${ico(i)}<span>${t}</span></button>`;
    c = `<main class="final">${decor()}${logo('petit')}${devoilement(s, 'mj')}${s.roule ? '' : `<p class="a-faire">${ico('next')}<span>${s.egal ? 'Une question au buzzer, réservée aux équipes à égalité : la première bonne réponse gagne.' : s.fini ? 'Laissez monter la tension, puis annoncez la victoire.' : 'Dévoilez les scores un par un, du dernier au premier.'}</span></p><div class="mj-btns">${s.egal ? b('garder', 'trophy', 'Garder l’égalité', '') + b('departager', 'buzz', 'Départager') : s.fini ? b('couronner', 'trophy', 'Annoncer la victoire') : b('devoiler', 'eye', `Dévoiler la ${s.prochain}e place`)}</div>`}</main>`; }
  if (G.phase === 'final') { const w = classement(G.eq).filter(e => e.rang === 1); c = `<main class="final">${decor()}${logo('petit')}<h1>${w.length > 1 ? 'Égalité au sommet !' : `Victoire ${h(deEq(w[0]?.n || ''))} !`}</h1>${victoire(G.eq)}${G.jo?.ep.length ? `<button class="b" data-g="bilan">${ico('list')}<span>Compte rendu de soirée</span></button>` : ''}<div class="mj-btns">${G.ile ? '' : `<button class="b" data-g="catalogue">${ico('plus')}<span>Une épreuve de plus</span></button>`}<button class="b go" data-g="rejouer">${ico('play')}<span>Nouvelle partie, mêmes équipes</span></button></div></main>`; }
  const yv = app.querySelector('.volet')?.dataset.p === panneau && app.querySelector('.volet .fil').scrollTop || 0, y = app.querySelector('.salon,.mj-jeu,.mj-scores')?.scrollTop || 0, sy = scrollY, ae = document.activeElement, foc = ae?.name === 'n' ? ae.value : null, num = ae?.dataset?.num;
  app.innerHTML = (sourde() ? `<div class="tv-muette" role="status">${ico('muet')}<span>La télé n’a pas encore le son. Touchez une fois son écran.</span><button data-g="sortie" data-v="ici">Mettre le son ici</button></div>` : '') + c + (panneau ? volet() : ''); const z = app.querySelector('.salon,.mj-jeu,.mj-scores'); if (z) z.scrollTop = y; if (iv) { carte ||= creerCarte({ plein: true, zoom: 1.3 }); app.querySelector('[data-lile]').append(carte.el); carte.montrer(iv.il, iv.eq); } if (yv) app.querySelector('.volet .fil').scrollTop = yv; else if (panneau === 'suite' && !dejaVue) app.querySelector('.neuve')?.scrollIntoView({ block: 'center' }); dejaVue = panneau === 'suite'; scrollTo(0, sy); if (panneau === 'vest' && cabine()) vitrine(app.querySelector('.essai'), cabine());
  if (foc != null) { const i = app.querySelector('input[name=n]'); if (i) { i.value = foc; i.focus(); } }
  if (num) app.querySelector(`[data-num="${num}"]`)?.focus();
  battre(Date.now());
}
let carte = null;
// Plein écran sans la réponse : le maître du jeu peut tourner son iPad vers les joueurs.
const amontrer = s => s.img || s.map || s.emo || s.mot || s.gril || s.recap || s.cof;
function grandEcran() {
  const R = G.R; if (!R) return ''; const s = EPREUVES[R.k].m.scene(R, null, H), g = R.etape === 'main' && H.team(R.main); if (!amontrer(s)) { panneau = null; return ''; }
  return `<div class="montre" data-g="fermer" role="dialog" aria-modal="true" aria-label="Écran à montrer aux équipes"><div>${g ? `<div class="main-a" style="${teinte(g.c)}">${ico('buzz')}<span>${h(g.n)}</span></div>` : ''}${scene({ lab: s.map ? R.items[R.i].nom : s.lab, th: s.th, img: s.img, map: s.map, flou: s.flou, emo: s.emo, mot: s.mot, pose: s.pose, gril: s.gril, recap: s.recap, cof: s.cof }, 'montre', G.eq)}${s.map ? resultats(s.res, G.eq) : ''}</div><p>Touchez l’écran pour revenir</p></div>`;
}
function volet() {
  if (panneau === 'montrer') return grandEcran();
  let t = '', c = '';
  if (panneau === 'catalogue') { t = 'Ajouter une épreuve'; c = `<button class="b go large hasard" data-g="hasard">${ico('de')}<span>Au hasard<small>Le jeu choisit une épreuve qui n’est pas encore au programme</small></span></button>` + [[BLINDS, ['t_zik', 'Blind tests', 'Des extraits à reconnaître. Mélangez tout, ou choisissez un seul genre.']], ...Object.entries(MODES).map(([m, x]) => [Object.keys(EPREUVES).filter(k => mode(k) === m && !BLINDS.includes(k)), x])].map(([l, x]) => `<h3 class="mode-t">${ico(x[0])}${x[1]}</h3><p class="mode-d">${x[2]}</p><div class="catalogue">${l.map(k => [k, EPREUVES[k]]).map(([k, e]) => `<button data-g="ajouter" data-v="${k}" style="${teinte(e.coul)}">${ico(k)}<b>${h(e.nom)}</b><small>${e.court} ${aCombien(k)}${e.ecran ? ` <span class="avec-tv">${ico('tv')}Avec une télé</span>` : ''}</small></button>`).join('')}</div>`).join(''); }
  if (panneau === 'vest') { const e = cabine(), mj = habille === 'mj'; if (e) { t = mj ? 'Votre personnage' : `${rayonSon ? 'Le buzzer' : 'La mascotte'} ${deEq(e.n)}`; c = `<div class="cabine" style="${teinte(e.c)}"><div class="ma-masc essai">${mascotte(e, 'joie')}</div><div>${mj ? '' : `<div class="bascule">${[['', 'Mascotte'], ['1', 'Son du buzzer']].map(([v, n]) => `<button data-g="cote" data-v="${v}" class="${rayonSon === !!v ? 'on' : ''}" aria-pressed="${rayonSon === !!v}">${n}</button>`).join('')}</div>`}${rayonSon ? sonotheque(e, sonsPris(e)) : vestiaire(e, mj ? [] : G.eq.filter(q => q !== e).map(q => q.m))}</div></div>`; } }
  if (panneau === 'aide') { t = 'Comment jouer'; c = `<ol class="guide"><li><b>Vérifiez le matériel.</b> « Tout est prêt ? » essaie la connexion, le son, les musiques, les photos et les buzzers, et vous dit quoi faire si quelque chose coince.</li><li><b>Inscrivez les équipes.</b> Chaque équipe scanne le code avec un téléphone. Dans une grande équipe, les autres joueurs scannent aussi et touchent « Rejoindre une équipe » pour avoir leur propre buzzer.</li><li><b>Choisissez une formule.</b> « En famille » convient de 15 à 80 ans. « Tranquille » laisse plus de temps pour répondre.</li><li><b>Suivez la ligne « À faire ».</b> Elle vous dit à chaque étape quoi lire et quoi attendre. Le gros bouton jaune fait avancer le jeu.</li><li><b>Vous seul voyez les questions.</b> Lisez-les à voix haute, avec les propositions. Les points jaunes à côté du thème indiquent la difficulté, de un à trois. Les questions ne s’affichent pas sur les téléphones. La TV les montre seulement quand il y a des propositions : quatre réponses, duo, vrai ou faux… Elles y arrivent une par une. Pour voir toutes les questions sur la TV, même sans propositions, touchez le bouton « Questions » en haut à droite. Quand vous validez, un roulement de tambour, puis la bonne case s’allume en vert. La réponse est dans le cadre foncé « Pour vos yeux seulement ».</li><li><b>Un drapeau, des emojis, une grille ?</b> Avec une télé, l’image s’y affiche toute seule. Sans télé, touchez « Montrer à tous » : l’image passe en plein écran, sans la réponse, et vous tournez l’iPad vers les joueurs.</li><li><b>Une erreur ?</b> Les boutons − et + corrigent les points de chaque équipe, « Annuler » retire les derniers.</li><li><b>Une question ratée ?</b> « Nulle » la retire pour de bon et en pose une autre. En fin de partie, vous pouvez partager la liste.</li><li><b>Personne ne veut animer ?</b> À l’accueil de la télé, « Jouer sans maître du jeu » : la télé pose les questions et tout le monde joue avec son téléphone. La première équipe inscrite tient la régie, avec vos réglages et vos commandes.</li><li><b>Envie d’un jeu de plateau ?</b> En haut du programme, choisissez « L’Île aux Couronnes ». C’est un jeu à part, tout se passe sur l’île. Les équipes lancent le dé depuis leur téléphone et choisissent leur chemin. À la fin de chaque tour, une épreuve de votre programme se joue dans l’arène et rapporte des pièces. 20 pièces achètent une couronne.</li><li><b>Envie de trinquer ?</b> Réglages, « Mode apéro » : l’équipe qui gagne une épreuve distribue des gorgées, avec ou sans alcool. L’ardoise est dans le menu.</li><li><b>Ça crie trop ?</b> Le « Carton » enlève 1 point à l’équipe qui parle sans la main.</li><li><b>Et à la fin ?</b> Les joueurs ne voient plus les scores pendant la dernière épreuve. Vous les dévoilez ensuite un par un. En cas d’égalité, une question au buzzer désigne le vainqueur. Sur le podium, « Compte rendu de soirée » prépare un texte à envoyer pour améliorer le jeu.</li><li><b>Plus de batterie ?</b> Menu, « Changer d’appareil » : la partie continue ailleurs, là où elle en était. Même si cet appareil s’éteint, rien n’est perdu.</li></ol>`; }
  if (panneau === 'pret') { t = 'Tout est prêt ?'; c = tableau({ salon: G.phase === 'salon', tv: clients('tv').length > 0, ecran: G.prog.slice(Math.max(0, G.ri)).some(p => EPREUVES[p.k].ecran), sonTv: surTv(), muette: sourde(), coupe: G.muet || !G.vol, eq: G.eq.map(e => ({ n: e.n, c: e.c, cid: e.cid, on: !!enLigne(e), tels: [e.cid, ...(e.tels || []).filter(x => present(x.c)).map(x => x.c)].filter(Boolean) })) }); }
  if (panneau === 'boite') { t = 'Boîte à sons'; c = Object.entries(son.BOITE).map(([cat, l], i) => `<h3>${cat}</h3><div class="boite b${i}">${Object.entries(l).map(([k, [n, e, d]]) => `<button data-g="bruit" data-v="${k}" style="--d:${d}s"><i>${e}</i><span>${n}</span></button>`).join('')}</div>`).join('') + `<button class="b chut" data-g="chut">${ico('chut')}<span>Couper le bruitage</span></button>`; }
  if (panneau === 'carton') { t = 'Carton silence'; c = `<p>Quelle équipe a parlé sans avoir la main ? Elle perd 1 point et, si on joue au buzzer, ne peut plus répondre à cette question.</p><div class="cartons">${G.eq.map(e => `<button class="b" data-g="punir" data-v="${e.id}" style="--f:${COULEURS[e.c][1]};--t:${COULEURS[e.c][2]}"><span>${h(e.n)}</span></button>`).join('')}</div>`; }
  if (panneau === 'nulle') { t = 'Question nulle'; c = `<p class="visee"><b>${h(visee.q)}</b>${visee.r ? `<span>${h(visee.r)}</span>` : ''}</p><p>Qu’est-ce qui ne va pas ? Touchez une raison : la question ne reviendra plus${G.R && !['reveal', 'fin'].includes(G.R.etape) && G.R.k !== 'marathon' ? ' et une autre la remplace.' : '.'}</p><div class="motifs">${MOTIFS.filter(m => m !== EXTRAIT || visee.b === 'btm' || visee.b === 'bte').map(m => `<button class="b" data-g="retirer" data-v="${m}"><span>${m}</span></button>`).join('')}</div>`; }
  if (panneau === 'nulles') { t = 'Questions signalées'; const l = signalees(); c = l.length ? `<p>Elles ne sortent plus sur cet appareil. Partagez la liste pour les faire corriger.</p><button class="b go" data-g="partager">${ico('partager')}<span>Partager la liste</span></button><ul class="nulles">${l.map((x, i) => `<li><div><b>${h(x.q)}</b><small>${h([x.r, x.motif].filter(Boolean).join(', '))}</small></div><button class="b petit" data-g="remettre" data-v="${i}">${ico('undo')}<span>Remettre</span></button></li>`).join('')}</ul>` : '<p>Aucune question signalée. Pendant une épreuve, touchez « Nulle » en haut de l’écran pour en retirer une.</p>'; }
  if (panneau === 'bilan') { t = 'Compte rendu de soirée'; c = `<p>Temps passé, questions signalées, questions que personne n’a trouvées, soucis de son ou de connexion : tout ce qu’il faut pour améliorer le jeu. Aucun nom d’équipe ni prénom dedans.</p><button class="b go" data-g="partager" data-v="bilan">${ico('partager')}<span>Envoyer le compte rendu</span></button><pre class="bilan-t">${h(compteRendu(G))}</pre>`; }
  if (panneau === 'inviter') { t = 'Rejoindre la partie'; c = `<div class="invite grand">${carteQr()}<div><p class="url">${h((location.host + location.pathname).replace(/\/$/, ''))}</p><p class="code">${G.code}</p><p>Un joueur peut rejoindre son équipe à tout moment avec ce code, même en cours de partie.</p></div></div>`; }
  if (panneau === 'appareil') { const q = qrcode(0, 'M'); q.addData(`${location.origin}${location.pathname}?c=${G.code}&mj=${G.secret}`); q.make();
    t = 'Changer d’appareil'; c = `<p>La partie continue sur un autre iPad, téléphone ou ordinateur, avec les équipes, les scores et la question en cours. Les joueurs n’ont rien à faire.</p><div class="invite grand"><div class="qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><div><p>Scannez ce code avec l’autre appareil et touchez « Continuer ici ».</p><p>Ou ouvrez le site, touchez « Changer d’appareil » et entrez</p><p class="code">${G.code}</p><p>puis le code secret</p><p class="code">${G.secret}</p></div></div><p class="mj-aide">Gardez cet écran pour vous : avec le code secret, on voit les réponses.</p><h3>Et si cet appareil s’éteint d’un coup ?</h3><p>Rien n’est perdu : la télé et les téléphones gardent une copie. Faites la même chose avec le code <b>${G.code}</b> et laissez le code secret vide. La télé et les téléphones vous le rappelleront.</p>`; }
  if (panneau === 'suite') { const n = prog().length - aVenir(); t = G.pool ? 'Les épreuves qui peuvent sortir' : 'Les épreuves à venir'; c = `<p class="mj-aide">${G.pool ? 'Sur l’île, elles se jouent en version courte.' : n ? 'Réglez le nombre avec − et +, changez l’ordre, ou retirez une épreuve.' : 'Plus rien au programme. Vous pouvez ajouter une épreuve.'}</p>${lignesProg(aVenir(), ajoutee)}<div class="suite-b"><button class="b" data-g="catalogue">${ico('plus')}<span>Ajouter une épreuve</span></button><button class="b go" data-g="fermer">${ico('ok')}<span>C’est bon</span></button></div>`; }
  if (panneau === 'menu') { t = 'Menu de la partie'; c = `<div class="menu"><button class="b" data-g="aide">${ico('eye')}<span>Comment jouer</span></button>${['jeu', 'intro', 'scores', 'ile'].includes(G.phase) ? `<button class="b" data-g="suite">${ico('list')}<span>${G.pool ? 'Les épreuves de l’île' : 'Les épreuves à venir'}</span></button>` : ''}<button class="b" data-g="verifier">${ico('ok')}<span>Vérifier le matériel</span></button><button class="b" data-g="regler">${ico('gear')}<span>Réglages</span></button>${apero.on() ? `<button class="b" data-g="ardoise">${ico('gorgee')}<span>L’ardoise de l’apéro</span></button>` : ''}<button class="b" data-g="appareil">${ico('tel')}<span>Changer d’appareil</span></button>${G.phase === 'jeu' || G.phase === 'intro' ? `<button class="b" data-g="passer">${ico('skip')}<span>${G.beurre ? 'Arrêter l’essai' : 'Arrêter cette épreuve'}</span></button>` : ''}<button class="b" data-g="finir">${ico('trophy')}<span>Terminer et voir le podium</span></button><button class="b no" data-g="quitter">${ico('door')}<span>Abandonner la partie</span></button></div>`; }
  if (panneau === 'ardoise') { t = 'L’ardoise'; c = `<p>Le total des gorgées de la soirée. Servez une équipe ou corrigez : elle est prévenue sur son téléphone et sur la télé.</p>${ardoise(G.eq, G.ap?.e || {}, 'data-g', G.shots)}`; }
  if (panneau === 'regler') { t = 'Réglages'; const puces = o => Object.entries(o).map(([k, n]) => `<button data-g="theme" data-v="${k}" class="choixp ${G.exclus.includes(k) ? '' : 'on'}" aria-pressed="${!G.exclus.includes(k)}">${n}</button>`).join('');
    c = `<div class="reglages"><h3>Son</h3><label>Volume <input type="range" min="0" max="1" step=".05" value="${G.vol}" data-vol></label><div class="formules"><button data-g="sortie" data-v="tv" class="${G.sonIci ? '' : 'on'}">Sur la télé</button><button data-g="sortie" data-v="ici" class="${G.sonIci ? 'on' : ''}">Sur cet appareil</button></div><p class="mj-aide">${G.sonIci ? 'Musiques et bruitages sortent d’ici, même quand une télé est connectée.' : `${sourde() ? 'La télé n’a pas encore le son : touchez une fois son écran.' : surTv() ? 'Musiques et bruitages sortent sur la télé.' : 'Aucune télé n’est connectée : en attendant, le son sort d’ici.'}`}</p><p class="mj-aide">Sur iPad ou iPhone, désactivez le mode silencieux.</p>
    <h3>Ambiance</h3>${choixMusique()}<p class="mj-aide">À l’accueil et entre les épreuves. Morceaux de Kevin MacLeod (incompetech.com), sous licence Creative Commons BY 4.0.</p>
    <h3>Duels entre équipes</h3><div class="formules"><button data-g="defis" data-v="1" class="${G.defis !== false ? 'on' : ''}" aria-pressed="${G.defis !== false}">Un toutes les 30 minutes</button><button data-g="defis" data-v="0" class="${G.defis === false ? 'on' : ''}" aria-pressed="${G.defis === false}">Jamais</button></div><p class="mj-aide">Entre deux épreuves, une équipe peut en défier une autre depuis son téléphone principal : un jeu au choix, une question, 3 points à voler.</p>
    <h3>Emotes</h3><div class="formules"><button data-g="emotes" data-v="1" class="${G.emotes !== false ? 'on' : ''}" aria-pressed="${G.emotes !== false}">Les équipes font bouger leur mascotte</button><button data-g="emotes" data-v="0" class="${G.emotes === false ? 'on' : ''}" aria-pressed="${G.emotes === false}">Jamais</button></div><p class="mj-aide">Sur son téléphone, une équipe touche sa mascotte, en haut, pour la faire danser, rire ou bouder sur la télé.</p>
    <h3>Présentateur</h3>${choixPres()}<h3>Décor</h3>${choixDecor()}${choixFete()}<p class="mj-aide">En décembre, le plateau se décore tout seul : Noël, puis le Nouvel An à partir du 29. Vous pouvez changer quand vous voulez.</p>
    ${fete() === 'an' ? `<h3>Minuit, le 31 décembre</h3><div class="formules"><button data-g="minuit" data-v="1" class="${G.minuit !== false ? 'on' : ''}" aria-pressed="${G.minuit !== false}">Décompte sur tous les écrans</button><button data-g="minuit" data-v="0" class="${G.minuit === false ? 'on' : ''}" aria-pressed="${G.minuit === false}">Pas de décompte</button></div><p class="mj-aide">La télé affiche l’heure dix minutes avant, puis tout le monde compte de 10 à 0. La partie attend et reprend toute seule.</p><button class="b petit" data-g="essaiminuit">${ico('play')}<span>Essayer maintenant</span></button>` : ''}
    <h3>Mode apéro</h3>${choixApero()}${G.apero ? '' : '<p class="mj-aide">Après chaque épreuve, l’équipe gagnante distribue des gorgées depuis son téléphone. Avec ou sans alcool.</p>'}
    <h3>Joueurs</h3>${choixPublic()}
    <h3>Questions</h3>${choixQuestions()}<p class="mj-aide">${G.toutes ? 'Toutes les questions s’affichent sur la télé, puis la réponse quand vous la donnez. Vous pouvez quand même les lire à voix haute.' : 'La télé montre seulement les questions qui ont des propositions. Les autres, c’est vous qui les lisez.'} Vous pouvez aussi changer pendant la partie, avec le bouton « Questions » en haut à droite. Les mots à mimer ou à faire deviner restent toujours cachés.</p>
    <h3>Confort</h3>${choixDose()}<p class="mj-aide">S’applique aux prochaines épreuves. « À la carte », « Quitte ou double », La Grille et L’Échelle gardent leurs niveaux : plus ça rapporte, plus c’est dur.</p>${choixRythme()}
    <h3>Fin de partie</h3><div class="formules"><button data-g="suspense" data-v="1" class="${G.suspense !== false ? 'on' : ''}" aria-pressed="${G.suspense !== false}">Scores cachés avant la dernière épreuve</button><button data-g="suspense" data-v="0" class="${G.suspense === false ? 'on' : ''}" aria-pressed="${G.suspense === false}">Scores toujours visibles</button></div><p class="mj-aide">Cachés, ils se dévoilent un par un à la fin. Il faut au moins trois épreuves au programme.</p>
    <h3>Thèmes des questions</h3><div class="choixps">${puces(THEMES)}</div><h3>Blind Test Musique</h3><p class="mj-aide">Les styles les plus écoutés reviennent souvent, les autres sont des surprises. Touchez un style pour le retirer.</p>${Object.entries(FAMILLES).map(([f, o]) => `<h4>${f}</h4><div class="choixps">${puces(o)}</div>`).join('')}<h3>Blind Test Écran</h3><div class="choixps">${puces(ECRANS)}</div>
    <h3>Questions déjà jouées</h3><p>${nbVues()} questions sur ${total} ont déjà servi. Elles ne reviennent qu’une fois tout le reste joué.</p><button class="b petit" data-g="oublier">${ico('undo')}<span>Tout remettre en jeu</span></button>${G.jo?.ep.length ? `<h3>Compte rendu de soirée</h3><p>Le temps passé, les questions ratées et les soucis de la partie, à envoyer pour améliorer le jeu.</p><button class="b petit" data-g="bilan">${ico('list')}<span>Voir le compte rendu</span></button>` : ''}<h3>Questions signalées</h3><p>${signalees().length ? `${pl(signalees().length, 'question retirée', 'questions retirées')} du jeu sur cet appareil.` : 'Aucune pour l’instant. Le bouton « Nulle » retire une question ratée pendant la partie.'}</p>${signalees().length ? `<button class="b petit" data-g="nulles">${ico('list')}<span>Voir la liste</span></button>` : ''}</div>`; }
  return `<div class="voile" data-g="fermer"><section class="volet" data-p="${panneau}" role="dialog" aria-modal="true" aria-label="${t}"><div class="fil"><header><h2>${t}</h2><button class="outil" data-g="fermer" aria-label="Fermer">${ico('no')}</button></header>${c}</div></section></div>`;
}

const EXTRAIT = 'L’extrait est mauvais', MOTIFS = ['La réponse est fausse', 'Elle est mal posée', EXTRAIT, 'Trop facile', 'Trop dure', 'Autre raison'];
const listeNulles = () => `Le grand Quizz, questions signalées :\n${signalees().map(x => `- [${EPREUVES[x.b]?.nom || x.b}] ${x.q}${x.r ? ` → ${x.r}` : ''} (${x.motif})`).join('\n')}`;
async function partager(quoi) {
  const bilan = quoi === 'bilan', text = bilan ? compteRendu(G) : listeNulles(); if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); mel(bilan ? 'Compte rendu copié : collez-le dans un message' : 'Liste copiée : collez-la dans un message'); } catch { mel('Impossible de copier sur cet appareil'); }
}
let habille = null, rayonSon = false; const sonsPris = e => G.eq.filter(q => q !== e).map(q => q.b).filter(b => b !== 'surprise'); const confirmer = {}; const sur = (k, t) => { if (Date.now() - (confirmer[k] || 0) < 3500) { confirmer[k] = 0; return true; } confirmer[k] = Date.now(); mel(t); return false; };
const gestes = {
  suppr(v, _, net) { if (net || G.phase === 'salon' || sur('s' + v, 'Touchez encore pour retirer l’équipe')) { G.eq = G.eq.filter(e => e.id !== v); ile.accorder(); } },
  verifier() { panneau = 'pret'; controler(G.code, () => panneau === 'pret' && rendre()); }, ecoute(v) { ecouter(v); if (v === 'joue') sonner('fanfare'); },
  suspense(v) { G.suspense = v === '1'; }, devoiler() { G.dev = (G.dev || 0) + 1; sonner(devoiles().egal ? 'oooh' : 'revele'); },
  couronner() { if (G.roule || G.phase !== 'suspense') return; const j = G.roule = Date.now(); sonner('roulement'); setTimeout(() => { if (G.roule === j) { couronner(); maj(); } }, 2300); },
  garder() { couronner(); }, departager() { if (!egalite()) return; G.duel = premiers().map(e => e.id); G.R = { k: 'depart', duel: G.duel, i: 0, res: [], gains: {}, chrono: null }; G.phase = 'jeu'; EPREUVES.depart.m.init(G.R, H, 1); },
  pres(v) { garderPr(v ? null : 0); if (!v && habille === 'mj') panneau = null; }, masc(v) { if (v === 'mj' ? !presentateur() : !H.team(v)) return; habille = v; ouvrirVestiaire(); rayonSon = false; panneau = 'vest'; }, cote(v) { rayonSon = !!v; const e = H.team(habille); if (e) ouvrirSons(e.b); }, buzzer(v) { const e = H.team(habille), n = e && prendreSon(e, v, sonsPris(e)); if (n) { sonner('chut'); sonner(n); } }, vest(v) { const e = cabine(), m = e?.m; if (!e) return; essayer(e, v); if (e.id === 'mj') return garderPr({ m: e.m, a: e.a }); if (G.eq.some(q => q !== e && q.m === e.m)) e.m = m; },
  aide() { panneau = 'aide'; }, rythme(v) { G.rythme = +v; }, toutes(v) { G.toutes = !!v; }, bascule() { G.toutes = !G.toutes; mel(G.toutes ? 'Toutes les questions s’affichent sur la télé' : 'La télé montre seulement les questions à propositions'); }, dose(v) { if (DOSES[v]) G.dose = v; }, pub(v) { if (PUBLICS[v]) G.pub = v; },
  formule(v) { G.formule = v; G.rythme = v === 'famille' ? 1.5 : 1; G.prog = FORMULES[v].liste.filter(([k]) => !G.auto || jouable(k)).map(([k, n]) => ({ k, n })); }, mode(v) { if (G.phase === 'salon') G.jeu = v === 'ile' ? 'ile' : ''; }, tours(v) { if (DUREES.some(d => d[0] === +v)) G.tours = +v; },
  /** Sur l'île : l'équipe a choisi (ou le maître du jeu choisit pour elle), ou on passe à la suite. */
  ile(v) { if (G.phase !== 'ile') return; panneau = null; v === undefined ? ile.passer() : ile.agir(v); },
  n(v) { const [i, d] = v.split(':'); const p = prog()[i], tour = EPREUVES[p.k].tour; if (p.k === 'marathon') return; p.n = Math.max(p.k === 'duel' ? 5 : 1, Math.min(tour ? 5 : p.k === 'duel' ? 11 : p.k === 'bac' ? 6 : 25, p.n + +d)); G.formule = ''; },
  monte(v) { v = +v; const l = prog(); [l[v - 1], l[v]] = [l[v], l[v - 1]]; G.formule = ''; ajoutee = ajoutee === v ? v - 1 : ajoutee === v - 1 ? v : ajoutee; }, desc(v) { gestes.monte(+v + 1); }, oter(v) { if (G.pool && G.pool.length < 2) return mel('Gardez au moins une épreuve'); prog().splice(+v, 1); G.formule = ''; ajoutee = ajoutee === +v ? -1 : ajoutee > +v ? ajoutee - 1 : ajoutee; },
  catalogue() { panneau = 'catalogue'; }, montrer() { panneau = 'montrer'; }, boite() { panneau = 'boite'; }, inviter() { panneau = 'inviter'; }, menu() { panneau = 'menu'; }, suite() { panneau = 'suite'; ajoutee = -1; }, appareil() { panneau = 'appareil'; }, regler() { panneau = 'regler'; }, fermer() { panneau = null; },
  hasard() { gestes.ajouter(auHasard(prog().map(p => p.k), k => !sansTv(k))); },
  ajouter(k) { prog().push({ k, n: EPREUVES[k].n }); G.formule = ''; ajoutee = prog().length - 1; panneau = pilote || G.phase === 'salon' ? null : 'suite'; if (!panneau) mel(`${EPREUVES[k].nom} ajoutée au programme`); if (G.phase === 'final' && !G.ile) G.phase = 'scores'; },
  nulle() { visee = G.R && courante(G.R); panneau = visee ? 'nulle' : null; }, nulles() { panneau = 'nulles'; }, bilan() { panneau = 'bilan'; }, partager, remettre(v) { remettre(+v); mel('Question remise en jeu'); },
  retirer(v) {
    panneau = null; if (!visee) return; const x = visee, R = G.R; visee = null; { const y = { ...x, motif: v, d: new Date().toISOString().slice(0, 10) }; signaler(y); (G.nulles ||= []).push(y); }
    const meme = R && courante(R)?.id === x.id; if (meme) R.att = null; if (meme && remplacer(R, H)) { R.rem = (R.rem || 0) + 1; R.qui = ''; buzzEnCours = null; mel('Retirée. On passe à une autre.'); } else mel('Retirée : elle ne reviendra plus.');
  },
  carton() { panneau = 'carton'; }, punir(v) { panneau = null; const R = G.R; if (!R || !H.team(v)) return; if (!G.duel && !G.beurre) { H.team(v).s--; G.hist.push([v, -1]); } sonner('faux'); R.carton = v; H.apres(4000, () => { if (R.carton === v) R.carton = null; }); carton(R, H, v); },
  bruit(v, b) { sonner(v); b.classList.remove('joue'); void b.offsetWidth; b.classList.add('joue'); }, partir() { apero.neuf(); G.essayee = null; G.ri = -1; panneau = null; G.duel = null; G.defi = G.vise = null; G.dev = 0; G.eq.forEach(e => { e.s = 0; delete e.defi; delete e.co; delete e.po; }); G.hist = []; G.soir = []; G.nulles = []; G.jo = journalNeuf(); if (G.jeu === 'ile') { G.pool = G.prog; G.prog = []; ile.neuf(); patience = Date.now() + 8200; } else { G.ile = null; lancer(0); } }, demarrer() { demarrer(); }, beurre() { demarrer(true); },
  passer() { panneau = null; if (G.R) { H.extrait('stop'); if (!G.beurre) finEpreuve(G, true); } H.fin(); }, aller(v) { v = +v; if (v > G.ri + 1) { const [p] = G.prog.splice(v, 1); G.prog.splice(G.ri + 1, 0, p); } lancer(G.ri + 1); },
  minuit(v) { G.minuit = v === '1'; }, essaiminuit() { if (minuitA && minuitA - Date.now() < 30000) return; panneau = null; essaiMi = Date.now() + DECOMPTE + 600; },
  finir() { if (!pilote && (G.phase === 'scores' ? G.prog.length - 1 - G.ri > 0 : ['intro', 'jeu', 'ile'].includes(G.phase)) && !sur('f', 'La partie n’est pas finie. Touchez encore pour voir le podium.')) return; panneau = null; if (G.R) { H.extrait('stop'); if (!G.duel && !G.defi && !G.beurre) finEpreuve(G, true); } if (G.ile && ['ile', 'intro', 'jeu'].includes(G.phase) && !G.duel) { H.fond(null); tic(false); G.R = G.defi = null; G.beurre = 0; apero.fermer(); return ile.finir(); } terminer(); },
  rejouer() { if (G.pool) G.prog = G.pool; delete G.pool; G.ile = null; G.eq.forEach(e => { delete e.co; delete e.po; }); G.phase = 'salon'; G.R = null; G.beurre = 0; G.duel = G.defi = G.vise = null; G.dev = 0; G.eq.forEach(e => { e.s = 0; delete e.defi; }); G.ri = -1; },
  quitter() { if (!sur('q', 'Touchez encore pour abandonner la partie')) return; if (G.R) H.extrait('stop'); H.fond(null); tic(false); localStorage.removeItem(CLE); location.href = location.pathname; },
  pt(v) { const [i, d] = v.split(':'); if (G.phase === 'ile') { ile.corriger(i, +d); G.hist.push([i, +d, 1]); return sonner('tap'); } H.team(i).s += +d; if (G.jo) G.jo.main++; G.hist.push([i, +d]); if (G.hist.length > 60) G.hist.shift(); sonner('tap'); },
  annuler() { const x = G.hist.pop(), e = x && H.team(x[0]); if (!e) return mel('Aucun point à annuler'); if (x[2]) { ile.corriger(x[0], -x[1]); return mel(`Corrigé pour ${e.n}`); } e.s -= x[1]; mel(`${pts(-x[1])} pour ${e.n}`); },
  apero(v) { if (NIVEAUX[v] === undefined) return; G.apero = v; if (!v) apero.fermer(); }, shots(v) { G.shots = v === '1'; }, offre(v) { const [de, a, s] = v.split(':'); if (apero.donner(de, a, s) === 'plein') mel('Cette équipe a déjà son compte'); }, servir(v) { const [i, n] = v.split(':'); n === 's' ? apero.servir(i, 0, 1) : apero.servir(i, +n); }, ardoise() { panneau = 'ardoise'; },
  mus(v) { G.amb = !!v; if (ATTENTES[v]) { G.mus = v; sonner('chut'); patience = 0; } }, emotes(v) { G.emotes = v === '1'; }, defis(v) { G.defis = v === '1'; }, chut() { sonner('chut'); document.querySelectorAll('.boite .joue').forEach(b => b.classList.remove('joue')); },
  deco(v) { choisirFete(v || ''); }, decor(v) { choisirDecor(v); },
  son() { G.muet = !G.muet; son.reglerVolume(G.vol, G.muet); }, sortie(v) { if (v === 'ici') auxTvs({ t: 'silence' }); G.sonIci = v === 'ici'; },
  vol(v) { G.vol = Math.min(1, Math.max(0, v)); G.muet = false; son.reglerVolume(G.vol, false); },
  theme(v) { G.exclus = G.exclus.includes(v) ? G.exclus.filter(x => x !== v) : [...G.exclus, v]; for (const o of [THEMES, STYLES, ECRANS]) if (Object.keys(o).every(k => G.exclus.includes(k))) { G.exclus = G.exclus.filter(x => x !== v); mel('Gardez au moins un choix'); } },
  oublier() { oublierVues(); mel('Toutes les questions sont de nouveau en jeu'); }, plein() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }
};

/** copie : la partie rapportée d'un autre appareil. */
export function ouvrirHote(reprendre, copie, auto) {
  const vieux = (() => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } })();
  G = copie || (reprendre && vieux ? vieux : neuve()); if (auto) G.auto = 1; G.gid ||= id() + id(); G.secret ||= String(1000 + Math.floor(Math.random() * 9000));
  if (copie) { G.mdt = (G.mdt || 0) + 1; reprendreVues(G.soir || []); (G.nulles || []).forEach(x => { if (!signalees().some(y => y.q === x.q && y.b === x.b)) signaler(x); }); if (G.R?.dev) G.R.dev.l = G.R.dev.l.map(() => 0); }
  delete G.cede; suivreVues((b, q) => { (G.soir ||= []).push([b, q]); if (G.soir.length > 600) G.soir.shift(); });
  // Partie commencée avec une ancienne version, ou contenant une épreuve retirée depuis
  if (G.v !== 4 || G.prog.some(p => !EPREUVES[p.k])) {
    const avant = G.prog.slice(0, Math.max(0, G.ri)).filter(p => !EPREUVES[p.k]).length, vieux = !(G.v >= 3); if (G.ri > 0) G.ri -= avant;
    G.v = 4; G.R = null; if (G.phase === 'jeu') G.phase = 'intro'; G.prog = G.prog.filter(p => EPREUVES[p.k]).map(p => ({ k: p.k, n: vieux && EPREUVES[p.k].tour ? Math.min(p.n, 2) : p.k === 'duel' && p.n < 5 ? EPREUVES.duel.n : p.n })); if (G.phase === 'intro' && G.ri >= G.prog.length) { G.ri = G.prog.length - 1; G.phase = 'scores'; }
  }
  G.eq.forEach((e, i) => { if (!BUZZERS[e.b]) e.b = buzzerAuHasard(G.eq.map(x => x.b)); if (!MASCOTTES[e.m]) e.m = mascotteLibre(); }); // partie commencée avec une ancienne version
  son.debloquer(); son.reglerVolume(G.vol, G.muet); garderEveille();
  if (G.roule) G.roule = null; // rechargé en plein roulement de tambour
  if (G.R) { G.R.chrono = null; G.R.son = false; G.R.att = null; EPREUVES[G.R.k].m.repris?.(G.R); const m = morceau(G.R); if (m) jouerExtrait('charger', m); }
  // Reprise d'une partie : on écoute un instant avant de parler, au cas où elle continuerait déjà sur un autre appareil.
  ecoute = reprendre || copie ? Date.now() + 2500 : 0; let annonce = false; setInterval(annoncer, 5000);
  if (G.auto) { voix.debloquer(); pilote = creerPilote({ G: () => G, H, voile, ile, tete: premiers, scene: () => EPREUVES[G.R.k].m.scene(G.R, null, H), musique: () => [G.amb === false ? '' : attente(), attentes()], agir, gestes, enLigne, devoiles, fete, apero, courante: () => G.R && !G.R.att && courante(G.R), dire: melIci, suite: () => G.prog[G.ri + 1] ? lancer(G.ri + 1) : terminer() }); }
  net = creerHote(G.code, { message: recevoir, etat: s => { etatNet = s; if (s.mqtt && !annonce) { annonce = true; setTimeout(() => { annoncer(); if (ecoute) ecoute = Math.min(ecoute, Date.now() + (copie ? 0 : 800)); }, 0); } if (!s.mqtt) annonce = false; document.documentElement.dataset.net = s.peer || s.mqtt ? 'ok' : 'non'; } });
  if (pilote) ouvrirIci();
  setInterval(battement, 200); setInterval(() => aiguiller(), 1000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { net.reveiller(); annoncer(); } });
  if (!pilote) ecouterMj();
  if (G.phase === 'salon') { son.jouer('jingle', { gain: .8 }); patience = Date.now() + 8200; } G.fond = G.phase === 'jeu' ? G.fond : null; maj();
}
function ecouterMj() {
  app.addEventListener('click', ev => {
    const carte = ev.target.closest('[data-poser]'); if (carte && G.phase === 'jeu') { const r = carte.getBoundingClientRect(); agir('poser', `${((ev.clientX - r.x) / r.width).toFixed(4)}:${((ev.clientY - r.y) / r.height).toFixed(4)}`); return maj(); }
    const b = ev.target.closest('[data-a],[data-g]'); if (!b || b.disabled) return; son.debloquer();
    if (b.classList.contains('voile') && ev.target !== b) return;
    if (b.dataset.g) { gestes[b.dataset.g]?.(b.dataset.v, b); if (b.dataset.g !== 'bruit' && b.dataset.g !== 'chut') maj(); return; }
    if (G.phase === 'jeu') { agir(b.dataset.a, b.dataset.v || ''); maj(); }
  });
  app.addEventListener('submit', ev => { ev.preventDefault(); const f = ev.target; if (f.dataset.f === 'eq') { const n = f.n.value.trim(); if (!n) return; f.n.value = ''; const c = Object.keys(COULEURS).find(c => !G.eq.some(e => e.c === c)); const b = buzzerAuHasard(G.eq.map(e => e.b)); G.eq.push({ id: id(), n, c, b, m: mascotteLibre(), s: 0, cid: null }); sonner('buzz-' + b); maj(); } });
  app.addEventListener('input', ev => { if (ev.target.dataset.vol !== undefined) { G.vol = +ev.target.value; son.reglerVolume(G.vol, G.muet); auxTvs({ t: 'vol', v: G.muet ? 0 : G.vol }); sauver(); } if (ev.target.dataset.num) { moteur().act(G.R, H, 'num', `${ev.target.dataset.num}:${ev.target.value}`); sauver(); } });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && panneau) { panneau = null; maj(); } });
  document.addEventListener('sans-photo', pannePhoto);
}
/** Sans maître du jeu : la télé est sur cette page, reliée directement à la partie. */
function ouvrirIci() {
  document.addEventListener('sans-photo', pannePhoto); document.addEventListener('click', () => voix.debloquer());
  const reseau = net, versIci = m => setTimeout(() => local?.message(m)); let local = null;
  net = { ...reseau, envoyer(c, m, direct) { if (c === TELE) versIci(JSON.parse(JSON.stringify(m))); else reseau.envoyer(c, m, direct); } };
  vus[TELE] = Date.now(); roles[TELE] = 'tv'; versTv = true;
  ouvrirTv(G.code, { cid: TELE, creer: o => { local = o; setTimeout(() => o.etat(true)); return { envoyer: m => setTimeout(() => recevoir(TELE, { ...m })), heureHote: () => Date.now(), enLigne: () => true, silence: () => 0, fermer() {} }; } });
}
