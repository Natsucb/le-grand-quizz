// Jouer sans maître du jeu : la télé garde la partie et fait elle-même tous ses gestes.
// À chaque situation, le pilote sait qui doit faire quoi sur son téléphone (demandes) et ce qui se passe si personne ne bouge (plan).
// Trois façons de répondre : toucher une proposition, écrire (avec des suggestions), ou parler. Quand on parle, une autre équipe voit la réponse et juge.
import { decorTele } from './saison.js'; import { EPREUVES, figer, repartir, aidesDe, demandeAide } from './epreuves.js';
import { egal, memeMusique } from './accepter.js';
import { pl, deEq, liste } from './ui.js';
import * as voix from './voix.js'; import { baissable } from './audio.js';

const M = { oral: EPREUVES.qcm.m, buzzer: EPREUVES.buzz.m, saisie: EPREUVES.nombre.m, globe: EPREUVES.lieu.m, themes: EPREUVES.carte.m, grille: EPREUVES.grille.m, echelle: EPREUVES.echelle.m, nioui: EPREUVES.nioui.m, cartes: EPREUVES.mime.m, rafale: EPREUVES.rafale.m, encheres: EPREUVES.encheres.m, marathon: EPREUVES.marathon.m, chant: EPREUVES.paroles.m, face: EPREUVES.face.m, fatal: EPREUVES.fatal.m, pile: EPREUVES.pile.m, coffre: EPREUVES.coffre.m, bac: EPREUVES.bac.m };
/** Toutes les épreuves se jouent sans maître du jeu. Au Petit Bac, ce sont les équipes qui contestent les mots des autres. */
export const jouable = () => true;
const VIVE_VOIX = ['buzz', 'commun', 'phrase', 'depart']; // au buzzer, mais à voix haute : un seul essai, puisque le jury voit la réponse
const LIBRES = ['voyelles', 'anagrammes']; // sans suggestions : elles donneraient la réponse
const verbe = (n, un, des) => `${n} ${/^les /i.test(n) ? des : un}`;
const relire = n => Math.min(26, 7 + 1.7 * n); // le temps de lire les réponses ratées
const texte = s => String(s || '').replace(/<br>/g, '\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, '’').replace(/&amp;/g, '&');

/** c : ce que la page du jeu prête au pilote { G(), H, agir, gestes, enLigne, devoiles, suite, maj, scene, voile, tete } */
export function creerPilote(c) {
  const { H, agir, gestes } = c; let P = { cle: '' }, joue = '';
  const nom = i => H.team(i)?.n || '', moteur = R => EPREUVES[R.k].m, mj = R => moteur(R).mj(R, H);
  /** Qui mène la partie : l'équipe désignée, sinon la première inscrite. Si son téléphone s'éteint, la suivante prend le relais, et lui rend la régie à son retour. */
  const chef = () => { const l = c.G().eq, x = l.find(e => e.id === c.G().chef); return x && c.enLigne(x) ? x : l.find(e => c.enLigne(e)); };
  /** Le numéro de la situation : une réponse envoyée pour une autre situation ne compte pas. */
  const no = R => [R.k, R.face ? `${R.face.n}-${R.face.prets.length}` : '', R.i, R.etape, R.rem || 0, R.nb, R.c, R.v?.length, R.hors?.length, R.main || '', R.aide || '', R.faits?.length].join('.');
  /** L'équipe qui juge : la suivante dans l'ordre, si son téléphone répond. */
  function jury(eq) {
    const l = H.eq(), i = l.findIndex(e => e.id === eq), tour = [...l.slice(i + 1), ...l.slice(0, i)], R = c.G().R;
    const libres = R.duel ? [...tour.filter(e => !R.duel.includes(e.id)), ...tour] : tour;
    if (R.out?.length) libres.sort((a, b) => R.out.includes(b.id) - R.out.includes(a.id)); // une équipe éliminée juge volontiers : elle n'a plus rien à préparer
    return (libres.find(e => c.enLigne(e)) || l[i])?.id;
  }

  /* ---------- Bonne ou mauvaise réponse ---------- */
  const valeur = (R, a) => mj(R).btns.filter(b => b.a === a).pop()?.v ?? '';
  function verdict(R, ok) {
    const m = moteur(R); if (m === M.themes || m === M.marathon) return agir('note', ok ? '1' : '0'); if (m === M.rafale || m === M.fatal) return agir(ok ? 'trouve' : 'passe', '');
    if (ok) return agir('juste', String(valeur(R, 'juste')));
    const qui = R.main, aVoix = VIVE_VOIX.includes(R.k), seul = aVoix || m === M.grille || m === M.echelle || R.aide === 'cash';
    const partie = R.face && R.duel.includes(jury(qui)), autre = R.face && R.duel.find(i => i !== qui), libre = autre && !R.hors.includes(autre);
    agir('faux', ''); if (!seul || R.face && !partie) return; // au duel, le jury ne joue pas : l'adversaire peut encore répondre
    if (partie && libre) { return agir('offrir', autre); } // à deux équipes, l'adversaire a vu la réponse : l'erreur lui donne la manche
    if (aVoix && !R.duel) H.eq().filter(e => e.id !== qui).forEach(e => H.gagne(e.id, 1, 'Profite de l’erreur'));
    if (R.etape === 'ouvert') agir('reveler', ''); // le jury connaît la réponse : personne ne peut reprendre la question
  }
  /** La réponse écrite est-elle la bonne ? */
  function ecrit(R, v) {
    const x = moteur(R) === M.themes ? R.qs[R.c] : R.items[R.i], m = R.k === 'juke' ? x : x.m; v = String(v || '').slice(0, 90); R.dit = { n: no(R), v };
    if (R.k === 'juke') return agir('note', String(memeMusique(v, m)));
    if (R.k === 'btm') { const p = memeMusique(v, m); return p ? agir('juste', p === 3 ? '3:Titre et artiste' : '1:Artiste') : verdict(R, false); }
    verdict(R, egal(v, [x.rep, ...autres(x)]));
  }
  // « On accepte aussi : … » et, pour les titres traduits, le nom français donné dans l'anecdote.
  const autres = x => [...((x.note || '').match(/On accepte aussi : (.*?)\.?$/)?.[1].split(', ') || []), ...[...(x.anec || '').matchAll(/« ([^»]+) »,? (?:en France|en français|au cinéma)/g)].map(y => y[1])];

  /* ---------- Qui doit faire quoi sur son téléphone ---------- */
  function demandes(R) {
    if (R.att) return []; const m = moteur(R), t = R.etape, tour = R.items[R.i], sc = () => m.scene(R, null, H);
    const choix = (eq, l, fait, dit, plus) => ({ eq, tape: 1, in: { k: 'choix', l, ...plus }, dit, fait: v => { const i = +v; if (Number.isInteger(i) && l[i] !== undefined) fait(i); } });
    const go = l => [{ eq: tour, in: { k: 'go', l }, fait: () => agir('partir', '') }];
    const cherche = eq => ({ eq, tape: 1, in: { k: 'cherche', b: LIBRES.includes(R.k) ? '' : R.k, nul: 1 }, dit: 'Votre réponse', fait: v => ecrit(R, v), nul: () => verdict(R, false) });
    const juger = (eq, plus = {}) => { const o = mj(R); return { eq: jury(eq), juge: eq, in: { k: 'juge', pour: nom(eq), lire: o.lire || '', rep: texte(o.sec), note: o.note || '', btns: [['0', 'Faux', 'no'], ['1', 'Juste', 'ok']], ...plus }, fait: v => verdict(R, v === '1') }; };
    const sec = (eq, l = 'On ne sait pas') => ({ eq, in: { k: 'go', l, doux: 1, t: `Répondez à voix haute, ${verbe(nom(jury(eq)), 'juge', 'jugent')}` }, fait: () => verdict(R, false) }), oral = eq => jury(eq) === eq ? [juger(eq)] : [juger(eq), sec(eq)]; // l'équipe qui sèche le dit elle-même : pas la peine d'attendre la fin du temps
    const proposer = eq => { const l = sc().ch, deja = R.rates?.i === R.i ? R.rates.l : [], l2 = l.map((x, i) => [x, i]).filter(([x]) => !deja.includes(x)); return choix(eq, l2.map(x => x[0]), i => { const x = l2[i][0]; R.pris = { i: R.i, l: x }; const bon = x === (m === M.oral ? M.oral.q(R).ch[M.oral.q(R).bon] : R.items[R.i].rep); if (!bon) R.rates = { i: R.i, l: [...deja, x] }; verdict(R, bon); }, 'Votre réponse', { rangs: l2.map(x => x[1]), dev: t === 'question' ? R.dev?.l : null }); };
    if (m === M.face) return t !== 'duo' ? [] : R.duel.filter(i => !R.face.prets.includes(i)).map(i => ({ eq: i, in: { k: 'go', l: 'Notre champion est prêt' }, fait: () => agir('pret', i) }));
    if (m === M.fatal) { const je = { eq: R.eq, in: { k: 'go' } }; return t === 'pret' ? [{ ...je, in: { k: 'go', l: 'Lancer le chrono' }, fait: () => agir('partir', '') }] : t === 'pause' || t === 'relais' ? [{ ...je, in: { k: 'go', l: t === 'pause' ? 'Reprendre' : 'Lancer notre chrono' }, fait: () => agir('reprendre', '') }] : t === 'jeu' ? [juger(R.eq), { ...je, in: { k: 'go', l: 'Je passe', doux: 1 }, fait: () => agir('passe', '') }] : []; }
    if (m === M.oral) {
      if (t === 'mise') return [choix(tour, [1, 2, 3, 4, 5].map(n => pl(n, 'point')), i => agir('mise', String(i + 1)), 'Combien misez-vous ?')];
      if (t === 'aide') return [choix(tour, aidesDe(R.k).map(a => a[1]), i => agir('aide', aidesDe(R.k)[i][0]), demandeAide(R.k))];
      const x = M.oral.q(R); if (t === 'question' && x.l) return [{ eq: tour, tape: 1, in: { k: 'range', l: x.mel }, dit: 'Touchez-les dans l’ordre', fait: v => { if (!Array.isArray(v) || v.length !== 4) return; const n = v.filter((j, i) => x.mel[j] === x.l[i]).length; n === 4 ? agir('juste', '') : n >= 2 ? agir('juste', '1') : agir('faux', ''); } }];
      if (t === 'question' && R.aide === 'cash') return oral(tour); if (t === 'question') return [proposer(tour)]; if (t === 'main') return [proposer(R.main)];
    }
    if (m === M.buzzer && t === 'main') return VIVE_VOIX.includes(R.k) ? oral(R.main) : [R.k === 'duel' ? proposer(R.main) : cherche(R.main)];
    if (m === M.themes) {
      const j = M.themes.joue(R);
      if (t === 'theme') return [choix(tour, sc().puces.map(x => x[0]), i => agir('theme', R.l[i]), sc().dit)];
      if (t === 'rival') { const l = H.eq().filter(e => e.id !== tour); return [choix(tour, l.map(e => e.n), i => agir('rival', l[i].id), 'À qui l’offrez-vous ?')]; }
      if (t === 'pret') return go('Lancer les 45 secondes');
      if (t === 'question') return R.k === 'juke' ? [cherche(j)] : oral(j);
      if (t === 'jeu') return [juger(j), { eq: j, in: { k: 'go', l: 'Je passe', doux: 1 }, fait: () => agir('note', '0') }];
      if (t === 'decide') return [choix(tour, [`On garde ${pl(R.pot, 'point')}`, `On tente ${2 ** R.c}`], i => agir(i ? 'encore' : 'stop', ''), 'Quitte ou double ?')];
    }
    if (m === M.chant) { if (t === 'theme') { const neuves = R.refait !== R.i, l = R.l.map(x => `${x.w} — ${x.a} (${x.n || x.ly.mots.length}\u00a0mots,\u00a0+${x.n || x.ly.mots.length})`); return [choix(tour, neuves ? [...l, 'Changer les chansons (une seule fois)'] : l, i => { if (i < l.length) return agir('chanson', String(i)); R.refait = R.i; agir('autres', ''); }, 'Quelle chanson choisissez-vous ?', { dev: R.dev?.l && neuves ? [...R.dev.l, R.dev.l.at(-1) + 600] : R.dev?.l })]; } if (t === 'trou') return oral(tour); if (t === 'chante') return [{ eq: tour, in: { k: 'go', l: 'On la connaît, à nous de chanter', doux: 1 }, fait: () => agir('couper', '') }]; }
    if (m === M.grille && t === 'question') return oral(tour);
    if (m === M.echelle) {
      if (t === 'theme') return [choix(tour, R.th, i => agir('theme', R.th[i]), 'Choisissez un thème')];
      if (t === 'niveau') return [choix(tour, Array.from({ length: 10 }, (_, i) => String(i + 1)), i => agir('niveau', String(i + 1)), 'Quel niveau ?', { mini: 1 })]; if (t === 'question') return oral(tour);
    }
    if (m === M.rafale) { if (t === 'pret') return go('Lancer la minute'); if (t === 'jeu') return [juger(tour), { eq: tour, in: { k: 'go', l: 'Je passe', doux: 1 }, fait: () => agir('passe', '') }]; }
    if (m === M.marathon) { if (t === 'pret') return go('On est prêts'); if (t === 'reponse') return [juger(tour), sec(tour, 'On passe celle-ci')]; }
    if (m === M.bac && t === 'corrige') { const x = R.items[R.i], l = H.eq(); return l.filter(e => c.enLigne(e)).map(e => ({ eq: e.id, in: { k: 'copies', c: x.c, l: l.filter(q => q.id !== e.id).map(q => ({ id: q.id, v: x.c.map((_, j) => R.val[q.id]?.[j] || R.cont?.[q.id + ':' + j] ? R.rep[q.id]?.v?.[j] || '' : '') })), non: Object.keys(R.cont || {}).filter(k => R.cont[k].includes(e.id)), fini: !!R.vu?.includes(e.id) }, fait: v => contester(R, e.id, v) })); }
    if (m === M.nioui) { if (t === 'pret') return go('Lancer les 45 secondes'); if (t === 'jeu') return [{ ...juger(tour, { lire: R.qs[R.c], aide: 'Posez ces questions sans pause, ou inventez-en. « Ouais », « si », un signe de tête ou un long silence, c’est perdu aussi.', btns: [['perdu', 'C’est dit !', 'no'], ['autre', 'Suivante', 'go']] }), fait: v => agir(v === 'perdu' ? 'perdu' : 'autre', '') }]; }
    if (R.k === 'interdit' && t === 'jeu') { const x = R.cartes[R.c]; return [{ eq: jury(tour), in: { k: 'juge', pour: nom(tour), rep: x.mot, interdits: x.non, btns: [['1', 'Mot interdit !', 'no']] }, fait: () => { H.sfx('faux'); agir('passe', ''); } }]; }
    if (m === M.encheres && t === 'jeu') { const x = R.items[R.i]; return [{ eq: jury(R.eq), juge: R.eq, in: { k: 'juge', pour: nom(R.eq), liste: x.l, ok: R.ok, btns: x.plus ? [['autre', 'Une autre réponse valable', 'ok']] : [] }, fait: v => v === 'autre' ? agir('autre', '') : agir('coche', String(+v)) }]; }
    return [];
  }

  /** Petit Bac : une équipe conteste un mot, ou se ravise. Il est refusé quand plus de la moitié des autres équipes le contestent. */
  function contester(R, qui, v) {
    if (v === 'ok') { (R.vu ||= []).includes(qui) || R.vu.push(qui); if (H.eq().filter(e => c.enLigne(e)).every(e => R.vu.includes(e.id))) agir('reveler', ''); return; }
    const [id] = String(v).split(':'); if (id === qui || !H.team(id) || !R.rep[id]?.v?.[v.split(':')[1]]) return; const l = (R.cont ||= {})[v] ||= []; l.includes(qui) ? l.splice(l.indexOf(qui), 1) : l.push(qui); R.vu = (R.vu || []).filter(x => x !== qui); if (!l.length) delete R.cont[v];
    M.bac.noter(R, H, k => (R.cont[k]?.length || 0) > (H.eq().length - 1) / 2); H.sfx('tap');
  }

  /* ---------- Personne ne sait ? On vote pour passer ---------- */
  /** Ce que donne un vote pour passer : [le geste, le mot du bouton], ou rien si la situation ne s'y prête pas. */
  function passable(R) {
    if (!R || R.att || c.G().phase !== 'jeu') return null; const m = moteur(R), x = R.items[R.i];
    if (R.etape === 'ouvert' && m === M.buzzer) return x.ind && R.nb < 5 ? [() => agir('indice', ''), 'On ne sait pas, indice suivant'] : [() => agir('reveler', ''), 'On ne sait pas'];
    if (R.etape === 'ouvert' && m === M.oral) return [() => agir('reveler', ''), 'On ne la prend pas'];
    if (R.etape === 'jeu' && m === M.coffre) return R.don.length < 2 ? [() => agir('donner', ''), 'On sèche, un chiffre !'] : [() => agir('reveler', ''), 'On abandonne ce coffre'];
    return null;
  }
  const votants = R => H.eq().filter(e => c.enLigne(e) && !(R.duel ? !R.duel.includes(e.id) : (R.hors || []).includes(e.id)));
  /** Toutes les équipes sont d'accord : on passe. Les deux tiers : les autres ont encore cinq secondes. */
  function voter(e) {
    const R = c.G().R, p = passable(R); if (!p) return; const k = no(R); if (P.vote?.k !== k) P.vote = { k, l: new Set() }; P.vote.l.add(e.id); const l = votants(R), n = l.filter(x => P.vote.l.has(x.id)).length;
    if (n >= l.length) { P.vote = null; p[0](); } else if (n >= Math.ceil(l.length * 2 / 3)) hater(5000, p[0]);
  }
  /** Il ne reste plus que ms à attendre. */
  function hater(ms, f) { const G = c.G(), R = G.R, fin = Date.now() + ms; if (P.voix) P.voix = 0; if (P.f) { if (P.fin > fin) { P.fin = fin; P.dur = Math.max(ms, 1); } } else Object.assign(P, { f, fin, dur: ms, cache: true }); if (G.phase === 'jeu' && R?.chrono && !R.chrono.cache && R.chrono.fin > fin) R.chrono = { fin, dur: ms }; }
  /** La régie force l'étape suivante, quelle que soit la situation. */
  function avancer() {
    const G = c.G(), R = G.R; if (G.roule || R?.att) return; const p = passable(R); if (p) return p[0]();
    if (P.f) { const f = P.f; P.f = null; P.voix = 0; f(); if (G.R && G.R === R && R.tard === no(R)) verdict(R, false); P.cle = ''; return; }
    if (G.phase === 'jeu' && R && (R.chrono || R.etape !== 'jeu')) { R.chrono = null; H.stopTic(); moteur(R).temps(R, H); }
  }

  /* ---------- Ce qui se passe si personne ne bouge : [secondes, chrono visible, geste, on peut abréger] ---------- */
  const lent = () => ({ 1.5: 1.25, .7: .8 })[H.rythme()] || 1, lu = t => String(t || '').length / 16;
  function plan(G) {
    const R = G.R;
    if (G.phase === 'intro') return [Math.min(30, 6 + lu(REGLES[G.prog[G.ri].k].join(''))), false, () => gestes.demarrer(), 1];
    if (G.phase === 'ile') { const n = () => c.ile.passer(), et = G.ile.et; return et === 'arrivee' ? [12, false, n, 1] : et === 'gains' ? c.apero.reste() ? [26, false, n] : [8.5, false, n, 1] : null; } // le reste avance tout seul
    if (G.phase === 'scores' && c.apero.reste()) return [26, false, c.suite]; // le temps de distribuer les gorgées
    if (G.phase === 'scores') return [G.defis !== false && G.eq.length > 1 && G.prog[G.ri + 1] ? 15 : 10, false, c.suite, 1]; // le temps de penser à lancer un duel
    if (G.phase === 'suspense') { if (G.roule) return null; const d = c.devoiles(); return !d.fini ? [d.l.length ? 5 : 4, false, gestes.devoiler] : d.egal ? [7, false, gestes.departager] : [5, false, gestes.couronner]; }
    if (G.phase !== 'jeu' || !R || R.att) return null;
    const m = moteur(R), t = R.etape, x = R.items[R.i], tard = R.tard === no(R), hasard = l => l[Math.floor(Math.random() * l.length)];
    if (t === 'reveal' || t === 'fin') { const o = mj(R), n = m === M.fatal ? 6 + relire(R.faits.slice(0, R.c).filter(x => !x).length) : m === M.chant ? R.x.ly.fin - R.x.ly.cut + 5 : m === M.rafale ? 4.5 + relire(R.c + 1 - R.nb) : Math.min(18, (m === M.themes || m === M.marathon || m === M.globe ? 9 : 5.5) + lu(texte(o.sec) + (o.anec || ''))); return [n, false, () => agir('suivant', ''), 1]; }
    const juge = (s) => tard ? [10, true, () => verdict(R, false)] : [s, true, () => { R.tard = no(R); H.sfx('temps'); }]; // le temps est fini : le jury a encore dix secondes pour trancher
    const musique = (fort, apres, f) => { const n = no(R); if (!R.son && joue !== n) return [1.2, false, () => { joue = n; agir('jouer', ''); }]; return [R.son ? fort : apres, true, f]; };
    if (m === M.face) return t === 'duo' ? [25, true, () => agir('tirer', '')] : [7.5, false, () => agir('lancer', ''), 1];
    if (m === M.fatal) return t === 'pret' ? [30, false, () => agir('partir', '')] : t === 'pause' ? [20, false, () => agir('reprendre', '')] : t === 'relais' ? [10, false, () => agir('reprendre', '')] : t === 'perdu' ? [4.5, false, () => agir('reprendre', '')] : null;
    if (t === 'annonce' && (m === M.pile || m === M.coffre)) return [m === M.pile ? 7 : 6, false, () => agir('partir', ''), 1];
    if (m === M.oral) {
      if (t === 'mise') return [20, true, () => agir('mise', '1')]; if (t === 'aide') return [30, true, () => agir('aide', 'carre')]; if (t === 'ouvert') return null;
      if (t === 'question' && R.aide === 'cash') return juge(25);
      const q = M.oral.q(R); return [t === 'main' ? 12 : (q.l ? 45 : 22) + 1.6 * lu(q.q + (q.ch || q.l).join('')), true, () => verdict(R, false)];
    }
    if (m === M.buzzer) {
      if (t === 'main') return VIVE_VOIX.includes(R.k) ? juge(12) : [R.k === 'duel' ? 9 : 25, true, () => verdict(R, false)];
      const f = () => agir('reveler', ''), repris = R.hors.length > (R.duel ? H.eq().length - R.duel.length : 0);
      if (x.m) return musique(34, repris ? 12 : 8, f); if (x.ind) return R.nb < 5 ? [11, true, () => agir('indice', '')] : [15, true, f];
      if (R.flou) return [Math.max(6, (R.flou.d - R.flou.a - (R.flou.t ? Date.now() - R.flou.t : 0)) / 1000 / lent() + 9), false, f];
      if (R.pose) { const reste = ([...x.mot].filter(c => c !== ' ').length * R.pose.pas - R.pose.a - (R.pose.t ? Date.now() - R.pose.t : 0)) / 1000; return [Math.max(repris ? 13 : 8, Math.max(0, reste) / lent() + 12), true, f]; }
      return [repris ? 13 : R.k === 'duel' ? (x.neuf ? 16 : 11) : 22 + lu(x.q), true, f];
    }
    if (m === M.themes) {
      if (t === 'theme') return [30, true, () => agir('theme', hasard(R.l))]; if (t === 'rival') return [25, true, () => agir('rival', hasard(H.eq().filter(e => e.id !== x)).id)]; if (t === 'pret') return [30, false, () => agir('partir', '')];
      if (t === 'question') return R.k === 'juke' ? musique(40, 14, () => agir('note', '0')) : juge(25 + lu(R.qs[R.c].q)); if (t === 'decide') return [25, true, () => agir('stop', '')];
    }
    if (m === M.chant) { if (t === 'charge') return [16, false, () => agir('autres', '')]; if (t === 'panne') return [7, false, () => agir('finir', '')]; if (t === 'theme') return [38, true, () => agir('chanson', String(Math.floor(Math.random() * R.l.length)))]; if (t === 'annonce') return [2.6, false, () => agir('recommencer', '')]; if (t === 'chante') return [(R.son ? R.x.ly.cut + 6 : .5) / lent(), false, () => agir('couper', '')]; if (t === 'trou') return juge(30); }
    if (m === M.grille) { if (t === 'theme') return [30, true, () => { const l = [0, 1, 2, 3, 4].flatMap(a => [0, 1, 2, 3].map(b => `${a}-${b}`)).filter(k => !R.pris.includes(k)); agir('case', hasard(l)); }]; if (t === 'question') return juge(25 + lu(m.q(R)[0])); }
    if (m === M.echelle) { if (t === 'theme') return [30, true, () => agir('theme', hasard(R.th))]; if (t === 'niveau') return [25, true, () => agir('niveau', '3')]; if (t === 'question') return juge(25 + lu(m.q(R)[0])); }
    if (t === 'pret') return [m === M.cartes ? 45 : 30, false, () => agir('partir', '')];
    if (m === M.bac) return t === 'lettre' ? [9, false, () => agir('partir', ''), 1] : t === 'corrige' ? [50, true, () => agir('reveler', '')] : null;
    if (m === M.marathon && t === 'lecture') return [3 + 1.4 * lu(R.l[R.c][0]), false, () => agir('lue', '')];
    if (m === M.encheres) { if (t === 'annonce') return [45, true, () => agir('devoiler', '')]; if (t === 'offres') return [7, false, () => agir(R.eq ? 'partir' : 'suivant', '')]; }
    if (m === M.saisie && t === 'lire') return [.6, false, () => agir('ouvrir', '')];
    return null; // l'épreuve a son propre chrono
  }

  /* ---------- La voix du présentateur ---------- */
  const reglageVoix = () => voix.existe() ? c.G().voix ?? 'tout' : '', point = t => t && (/[.!?…:]\s*$/.test(t) ? t : t + '.');
  let lues = '', derniere = ''; // ce qui a déjà été lu : on ne relit pas une question quand une équipe se trompe
  /** Ce que la télé lit dans cette situation : { l : les phrases, ch : où commencent les propositions, attente, vite, tient : le chrono attend la fin }. Elle ne lit que ce que la télé montre. */
  function aDire(G) {
    const R = G.R, tout = reglageVoix() === 'tout', pts = n => pl(n, 'point');
    if (G.phase === 'intro') { const k = G.prog[G.ri].k; return { l: [`${G.ile ? '' : G.ri && G.ri === G.prog.length - 1 ? 'Dernière épreuve : ' : `Épreuve ${G.ri + 1} : `}${point(EPREUVES[k].nom)}`, ...REGLES[k]], attente: 3400, tient: 4 }; }
    if (G.phase === 'ile') { const d = c.ile.aDire(); return d && (tout || ['arrivee', 'annonce', 'roue', 'elu', 'bonus'].includes(G.ile.et)) ? { attente: 500, ...d } : null; }
    if (G.phase === 'scores') { const s = G.prog[G.ri + 1], e = c.tete(), l = c.voile() ? ['Les scores sont cachés jusqu’à la fin.'] : e.length && e[0].s > 0 ? [`${verbe(liste(e.map(x => x.n)), e.length > 1 ? 'sont' : 'est', 'sont')} en tête, avec ${pts(e[0].s)}.`] : []; const x = G.ap?.t?.ev && c.apero.on() ? [`${point(G.ap.t.ev[0])} ${G.ap.t.ev[1]}`] : []; l.push(...x); return { l: s ? [...l, `${G.ri + 2 === G.prog.length ? 'Dernière' : 'Prochaine'} épreuve : ${point(EPREUVES[s.k].nom)}`] : l, attente: 2800 }; }
    if (G.phase === 'suspense') { if (G.roule) return null; const d = c.devoiles(), r = d.l.length && Math.min(...d.l.map(e => e.rang)), e = d.l.filter(x => x.rang === r); return d.egal ? { l: ['Égalité en tête ! Une dernière question pour les départager.'], attente: 2000, tient: 2 } : e.length ? { l: [`${r}e place : ${liste(e.map(x => x.n))}, avec ${pts(e[0].s)}.`], attente: 900, tient: 1.5 } : null; }
    if (G.phase === 'final') { const e = c.tete(); return { l: [`${e.length > 1 ? `Égalité entre ${liste(e.map(x => x.n))}` : `Victoire ${deEq(e[0]?.n || '')}`}, avec ${G.ile ? `${pl(e[0]?.co || 0, 'couronne')} et ${pl(e[0]?.po || 0, 'pièce')}` : pts(e[0]?.s || 0)} ! Bravo à tous.`], attente: 4300 }; }
    if (G.phase !== 'jeu' || !R || R.att || !tout) return null;
    const m = moteur(R), et = R.etape, t = c.scene(), x = R.items?.[R.i], qui = x && typeof x === 'string' ? nom(x) : '', tour = qui ? `Au tour ${deEq(qui)}.` : '', cases = l => ({ ch: l.length });
    if (et === 'reveal') {
      if (R.son && !baissable()) return null; const o = mj(R), r = t.rep || t.nom; if (t.liste) return { l: [`Dans l’ordre : ${t.liste.join(', ')}.`, R.son ? '' : o.anec], attente: 1400, tient: 2.5 }; if (!r) return null;
      return { l: [/^(vrai|faux)$/i.test(r) ? `C’est ${r.toLowerCase()}.` : `La réponse : ${point(String(r))}`, R.son ? '' : point(o.anec)], attente: 1400, tient: 2.5 };
    }
    if (m === M.face) return et === 'duo' ? { l: [t.dit === 'Chaque équipe envoie son champion' ? `Duel ! ${nom(R.duel[0])} contre ${nom(R.duel[1])}. Chaque équipe envoie une personne.` : t.dit], attente: 1500, tient: 15 } : null;
    if (m === M.rafale || m === M.fatal) return et === 'jeu' ? { l: [R.qs[R.c].q], vite: 1 } : et === 'pret' || et === 'perdu' ? { l: [point(t.dit)], attente: 500 } : null;
    if (m === M.oral) {
      if (et === 'mise') return { l: [`${point(t.lab)}`, t.dit], tient: 15 }; if (et === 'ouvert') return { l: ['Qui veut reprendre la question ?'], attente: 900 };
      if (et === 'aide') return { l: [`Pour ${qui}.`, point(t.q), demandeAide(R.k)], tient: 15 }; if (et !== 'question') return null;
      const l = M.oral.q(R).l ? t.puces.map(y => y[0]) : t.ch; if (R.aide) return l ? { l, ...cases([]), tient: 15 } : null;
      const av = [`Pour ${qui}.`, point(t.q)]; return { l: [...av, ...(l || [])], ...cases(av), tient: 15 };
    }
    if (m === M.buzzer) {
      if (et !== 'ouvert' || x.m || R.hors.length > (R.duel ? H.eq().length - R.duel.length : 0)) return null; if (x.ind) return { l: [R.nb < 2 ? t.lab : '', point(x.ind[R.nb - 1])], tient: 6 };
      if (x.puces) return { l: [t.lab, x.puces.map(y => y[0]).join(', ') + '.'], tient: 12 }; if (R.k === 'duel') { if (!x.neuf) return { l: [x.q] }; const av = [point(x.lab), `Les cases : ${liste(x.ch)}.`]; return { l: [...av, x.q], tient: 9 }; }
      if (x.q) return { l: [['repliques', 'traduit', 'phrase'].includes(R.k) ? point(t.lab) : '', point(x.q)], tient: 12 }; return { l: [point(t.lab)], attente: 200 };
    }
    if (m === M.themes) {
      if (et === 'theme') return { l: [tour, t.dit, t.puces.map(y => y[0]).join(', ') + '.'], tient: 15 }; if (et === 'rival') return { l: [t.info], tient: 12 };
      if (et === 'decide') return { l: [`Bonne réponse ! ${pl(R.pot, 'point')} en poche : on s’arrête, ou on tente ${2 ** R.c} ?`], attente: 800, tient: 15 }; if (R.k === 'juke' || !['question', 'jeu'].includes(et)) return null;
      const p = R.v.length && !R.v[R.v.length - 1] ? `C’était : ${point(R.qs[R.v.length - 1].r)}` : ''; return et === 'jeu' ? { l: [R.qs[R.c].q], vite: 1 } : { l: [p, point(R.qs[R.c].q)], attente: R.v.length ? 900 : 0, tient: 15 };
    }
    if (m === M.grille || m === M.echelle) return et === 'theme' ? { l: [tour, m === M.grille ? 'Choisissez une case de la grille.' : 'Choisissez un thème.'], tient: 15 } : et === 'question' ? { l: [point(t.lab), point(t.q)], tient: 15 } : null;
    if (m === M.saisie) return et === 'lire' ? { l: [point(x.q)], tient: .4 } : R.k === 'prix' && et === 'ouvert' ? { l: [`Combien coûte cet objet ? ${point(x.q)}`] } : null;
    if (m === M.globe) return et === 'ouvert' ? { l: [point(t.q)] } : null;
    if (m === M.marathon) return et === 'lecture' ? { l: [R.c ? '' : `${qui}, c’est à vous.`, `Question ${R.c + 1}.`, R.l[R.c][0]], tient: 1.2 } : et === 'reponse' ? { l: ['Vos réponses, dans l’ordre !'], attente: 600 } : null;
    if (m === M.encheres) return et === 'annonce' ? { l: [point(t.q), 'Combien pouvez-vous en citer ?'], tient: 25 } : et === 'offres' ? { l: [point(t.info)], attente: 600, tient: 4 } : null;
    if (m === M.bac) return et === 'lettre' ? { l: [`Les catégories : ${liste(x.c)}. Attention à la lettre…`], tient: 3 } : et === 'corrige' ? { l: ['On corrige ensemble ! Un mot vous paraît faux ? Contestez-le sur votre téléphone.'], attente: 700 } : null;
    if (m === M.pile) return et === 'annonce' ? { l: [`${R.i ? 'Cette fois, il' : 'Il'} faut s’arrêter à ${x.n} secondes.`], tient: 3 } : null;
    if (R.k === 'curseur') return et === 'pret' ? { l: [`${tour} ${point(t.axe.t)} De « ${t.axe.g} » à « ${t.axe.d} ».`], attente: 300, tient: 15 } : null;
    if (m === M.chant) return et === 'theme' ? { l: [tour, 'Choisissez votre chanson.'], tient: 25 } : null;
    if (m === M.coffre) return et === 'annonce' ? { l: [point(t.dit)], tient: 3 } : null;
    return et === 'pret' && tour ? { l: [tour], attente: 300 } : null; // les cartes à faire deviner ne se lisent jamais
  }
  /** Fait parler la télé si la situation est nouvelle. Renvoie ce qu'elle lit, si le chrono doit l'attendre. */
  function presenter(G) {
    const R = G.R, ici = [G.phase, G.phase === 'ile' ? G.ile.no : G.ri, G.dev || 0, G.roule ? 1 : 0, R ? no(R) + (R.att ? 'a' : '') : ''].join('/'); if (ici === derniere) return P.dit && voix.parle() ? P.dit : null; derniere = ici;
    const d = reglageVoix() ? aDire(G) : null, l = d?.l.map(x => x || '').filter(Boolean).join('|') || '', cle = `${G.phase === 'ile' ? 'i' + G.ile.no : G.ri}.${R?.i}.${R?.etape}.${R?.rem || 0}|${l}`; if (!l || cle === lues) { voix.taire(); return null; } lues = cle;
    if (d.ch !== undefined) { d.avant = (d.attente || 0) + d.l.slice(0, d.ch).filter(Boolean).reduce((n, x) => n + voix.temps(x), 0); d.pas = d.l.slice(d.ch).map(x => voix.temps(x)); }
    return voix.dire(d.l.filter(Boolean), d) ? d : null;
  }

  /* ---------- Le déroulé ---------- */
  const cle = G => [G.phase, G.phase === 'ile' ? `${G.ile.no}${c.apero.reste() ? 'a' : ''}` : G.ri, G.dev || 0, G.duel ? 1 : 0, G.roule ? 1 : 0, G.phase === 'scores' && c.apero.reste() ? 1 : 0, G.R ? [no(G.R), G.R.son ? 1 : 0, G.R.att ? 1 : 0, G.R.tard === no(G.R) ? 1 : 0].join('.') : ''].join('/');
  /** À chaque changement : si la situation est nouvelle, on prévoit la suite. */
  function suivre() {
    const G = c.G(); if (G.pause) return; const k = cle(G); if (k === P.cle) return; const p = plan(G), dit = presenter(G); P = { cle: k, prets: new Set(), dit }; const R = G.R;
    if (!p) { if (G.phase === 'jeu' && R && !R.att && !R.chrono) R.chrono = { fin: Date.now() + 30000, dur: 30000 }; return; }
    const d = Math.round(1000 * p[0] * (p[0] > 2 ? lent() : 1)); Object.assign(P, { fin: Date.now() + d, dur: d, f: p[2], vite: !!p[3], cache: !p[1] });
    if (dit?.tient) { P.voix = Math.round(1000 * Math.max(dit.tient * (dit.tient > 5 ? lent() : 1), p[0] * (p[0] > 2 ? lent() : 1) - 1.3 * lu(dit.l.join('')))); P.vu = p[1]; if (R && G.phase === 'jeu') R.chrono = null; return; }
    if (R && G.phase === 'jeu') R.chrono = p[1] ? { fin: P.fin, dur: d } : null;
  }
  /** Cinq fois par seconde. Vrai si le pilote vient d'agir. */
  function battre() { const G = c.G(); if (G.pause || !P.f) return false;
    if (P.voix) { if (voix.parle()) return false; Object.assign(P, { fin: Date.now() + P.voix, dur: P.voix, voix: 0 }); if (G.R && G.phase === 'jeu') G.R.chrono = P.vu ? { fin: P.fin, dur: P.dur } : null; return true; } // la phrase est finie : le temps part maintenant
    if (Date.now() < P.fin) return false; const f = P.f; P.f = null; f(); P.cle = P.cle === cle(G) ? '' : P.cle; return true; }
  /** Une équipe choisit son duel : on ne passe pas à l'épreuve suivante sous son nez. */
  const attendre = ms => { if (P.f) { P.fin = Math.max(P.fin, Date.now() + ms); P.dur = Math.max(P.dur, ms); } };
  const abreger = () => { if (P.f) P.fin = P.voix = 0; };
  function pause(v) {
    const G = c.G(), R = G.R; if (!!G.pause === v || !['intro', 'jeu', 'scores', 'suspense', 'ile'].includes(G.phase) || R?.att || G.roule) return;
    if (v && R?.k === 'pile' && R.etape === 'jeu') agir('refaire', ''); // on ne met pas en pause un chrono caché : la manche recommencera
    if (v) { G.pause = { t: Date.now(), fond: G.fond, son: !!R?.son, ch: R?.chrono || null }; if (R) { R.chrono = null; if (R.son) H.extrait('stop'); figer(R, 1); } H.stopTic(); H.fond(null); voix.taire(); H.sfx('tap'); return; }
    const p = G.pause, d = Date.now() - p.t; G.pause = null; if (P.fin) P.fin += d; c.ile.decaler(d);
    if (R) { if (p.ch) R.chrono = { fin: p.ch.fin + d, dur: p.ch.dur }; if (R.dev) R.dev.l = R.dev.l.map(t => t > p.t ? t + d : t); if (R.t0) R.t0 += d; if (R.etape === 'ouvert') { repartir(R); R.ouvertA = Date.now(); } if (p.son) H.extrait('jouer'); }
    if (p.fond) H.fond(p.fond); H.sfx('tap'); if (P.voix && reglageVoix()) voix.dire(P.dit.l.filter(Boolean), { ...P.dit, attente: 500 }); // la phrase coupée par la pause reprend au début
  }
  /** Un message d'un téléphone. Vrai si le pilote s'en est occupé. */
  function recu(e, m, prin) {
    const G = c.G(), R = G.R;
    if (m.t === 'auto') {
      const patron = !e || prin && chef() === e; // e absent : c'est la télé elle-même, avec sa souris ou au doigt
      if (m.k === 'suite') { if (!e) { if (P.vite && !G.pause) abreger(); } else if (P.vite && !G.pause && m.n === P.cle) { P.prets.add(e.id); const l = H.eq().filter(x => c.enLigne(x)), n = l.filter(x => P.prets.has(x.id)).length; if (n >= l.length) abreger(); else if (n > l.length / 2) hater(6000); } }
      else if (m.k === 'nul') { if (e && !G.pause && m.n === (R && no(R))) voter(e); }
      else if (m.k === 'pause') pause(true); else if (m.k === 'reprise') pause(false); else if (!patron) return true;
      else if (['formule', 'dose', 'pub', 'rythme', 'mus', 'mode', 'tours'].includes(m.k) && G.phase === 'salon') { if (m.k !== 'formule' || H.formules[m.v]) gestes[m.k](m.v); }
      else if (m.k === 'voix' && (G.phase === 'salon' || G.pause || m.force) && voix.MODES_VOIX.some(x => x[0] === m.v)) { G.voix = m.v; if (G.phase === 'salon') { if (m.v) voix.dire([m.v === 'tout' ? 'Bonsoir ! Je lirai les règles, les questions et les réponses.' : 'Bonsoir ! Je lirai les règles et les scores.']); else voix.taire(); } }
      else if (m.k === 'partir' && G.phase === 'salon' && G.eq.length > 1) gestes.partir();
      else if (m.k === 'passer' && G.pause) { const d = !!G.duel; pause(false); if (!d && ['jeu', 'intro'].includes(G.phase)) gestes.passer(); } else if (m.k === 'finir' && G.pause) { pause(false); gestes.finir(); }
      else if (m.k === 'suppr' && G.pause && H.team(m.v) && !c.enLigne(H.team(m.v)) && G.eq.length > 2) { gestes.suppr(m.v, null, true); }
      else if (m.k === 'g') regie(m.g, m.v === undefined ? '' : String(m.v));
      else if (m.k === 'rejouer' && G.phase === 'final') gestes.rejouer();
      return true;
    }
    if (m.t !== 'jeu' || G.phase !== 'jeu') return false; if (G.pause || R.att) return true;
    if (m.n === undefined) return false; if (m.n !== no(R)) return true;
    const d = demandes(R).find(d => d.eq === e.id); if (m.k === 'nul') d?.nul?.(); else d?.fait(m.v); return true;
  }
  /** Les gestes de la régie : tout ce que ferait un maître du jeu, sauf voir les réponses. */
  function regie(g, v) {
    const G = c.G(), salon = G.phase === 'salon', dans = ['jeu', 'intro'].includes(G.phase), l = G.pool || G.prog, ri = G.pool ? -1 : G.ri, i = parseInt(v, 10), reste = Number.isInteger(i) && i > ri && !!l[i], un = () => v === '1';
    if (['dose', 'pub', 'rythme', 'mus', 'deco', 'decor', 'theme', 'oublier', 'chut', 'son', 'apero', 'shots', 'servir'].includes(g)) return gestes[g](v);
    if (['defis', 'emotes', 'suspense'].includes(g)) return gestes[g](un() ? '1' : '0');
    if (g === 'vol') return gestes.vol(+v); if (g === 'bruit') return H.sfx(v);
    if (g === 'voix') return recu(null, { t: 'auto', k: 'voix', v, force: 1 });
    if (g === 'mode' || g === 'tours') return salon && gestes[g](v); if (g === 'formule') return salon && H.formules[v] && gestes.formule(v); if (g === 'vider') { if (salon) { G.prog = []; G.formule = ''; } return; }
    if (g === 'ajouter') return EPREUVES[v] && gestes.ajouter(v); if (g === 'n' || g === 'oter') return reste && gestes[g](v);
    if (g === 'monte') return reste && i - 1 > ri && gestes.monte(i); if (g === 'desc') return reste && l[i + 1] && gestes.monte(i + 1);
    if (g === 'pt') return !salon && H.team(v.split(':')[0]) && gestes.pt(v); if (g === 'annuler') return gestes.annuler();
    if (g === 'main') { if (H.team(v)) { G.chef = v; c.dire(`${nom(v)} : la régie est sur ${/^les /i.test(nom(v)) ? 'leur' : 'son'} téléphone`); } return; }
    if (g === 'suppr') { if (H.team(v) && (salon || G.eq.length > 2)) { gestes.suppr(v, null, true); P.cle = ''; } return; }
    if (g === 'partir') return salon && G.eq.length > 1 && G.prog.length && gestes.partir(); if (g === 'rejouer') return G.phase === 'final' && gestes.rejouer();
    if (g === 'pause') return pause(true); if (g === 'reprise') return pause(false);
    if (G.pause) pause(false);
    if (g === 'avance') return G.phase === 'ile' ? c.ile.passer() : avancer(); if (g === 'punir') return G.phase === 'jeu' && H.team(v) && gestes.punir(v);
    if (g === 'nulle') { if (G.phase === 'jeu') { gestes.nulle(); gestes.retirer(v || 'Autre raison'); } return; }
    if (g === 'passer') return dans && !G.duel && gestes.passer(); if (g === 'finir') return !salon && G.phase !== 'final' && gestes.finir();
  }

  /* ---------- Ce que voient les écrans ---------- */
  /** Complète la vue d'un téléphone ou de la télé. */
  function vue(v, e, prin, tv) {
    const G = c.G(), R = G.R, a = v.auto = { chef: chef()?.n || '', chefId: chef()?.id }; if (e && prin && chef() === e) a.moi = 1;
    if (G.pause) a.pause = 1; if (G.pause && a.moi) a.partis = G.eq.length > 2 ? G.eq.filter(x => !c.enLigne(x)).map(x => ({ id: x.id, n: x.n })) : [];
    if (a.moi || tv) { a.r = { prog: (G.pool || G.prog).map(p => [p.k, p.n]), ri: G.phase === 'salon' || G.pool ? -1 : G.ri, s: Object.fromEntries(G.eq.map(x => [x.id, c.voile() ? null : G.phase === 'ile' ? G.ile.po[x.id] : x.s])), vol: G.vol, muet: G.muet ? 1 : 0, defis: G.defis === false ? 0 : 1, emotes: G.emotes === false ? 0 : 1, suspense: G.suspense === false ? 0 : 1, exclus: G.exclus, deco: c.fete(), decor: decorTele(), apero: G.apero || '', shots: G.shots ? 1 : 0, ard: G.ap?.e || {}, q: c.courante() ? 1 : 0 }; }
    if (G.phase === 'jeu' && !G.pause && passable(R)) { const l = votants(R), p = P.vote?.k === no(R) ? l.filter(x => P.vote.l.has(x.id)).map(x => x.id) : []; a.nul = { t: passable(R)[1], n: no(R), l: p, sur: l.length, ...(e && l.includes(e) && !p.includes(e.id) && { moi: 1 }) }; }
    if (G.phase === 'salon' || a.r) { a.f = G.formule; a.jeu = G.jeu || ''; a.tours = G.tours || 8; a.dose = G.dose || 'moyen'; a.pub = G.pub || 'tous'; a.rythme = G.rythme || 1; a.mus = c.musique(); a.dur = H.duree(); } if (voix.existe() && (G.phase === 'salon' || G.pause || a.r)) a.voix = [G.voix ?? 'tout', voix.MODES_VOIX];
    if (v.ep && REGLES[v.ep.k]) v.ep.regle = REGLES[v.ep.k];
    if (P.f && !P.voix && P.cache && P.dur > 3000 && !G.pause) a.fil = { fin: P.fin, dur: P.dur }; if (P.vite && P.f && !G.pause) { a.n = P.cle; a.prets = [...P.prets]; }
    if (!R || G.phase !== 'jeu') return; const l = demandes(R), d = e && l.find(x => x.eq === e.id), oral = l.find(x => x.juge), doigt = l.find(x => x.tape);
    if (moteur(R) === M.bac && ['lettre', 'corrige'].includes(R.etape)) delete v.par; if (v.par?.k === 'mj') v.par = { k: 'lire' }; if (v.par?.k === 'eq' && (doigt || moteur(R) === M.grille && R.etape === 'theme') && !R.att) v.par = { k: 'tape', id: doigt?.eq || R.items[R.i] };
    if (tv) { if (v.par?.k === 'eq' && v.sc.jury) v.par = { ...v.par, j: v.sc.jury + '.' }; return; } const s = v.sc;
    if (d) { s.in = { ...d.in, n: no(R) }; if (d.dit) s.dit = d.dit; else if (d.in.k === 'juge') { delete s.dit; delete s.lab; delete s.big; delete s.info; } }
    else if (s.in?.k === 'attente') { const fini = ['reveal', 'fin'].includes(R.etape); s.in = { k: 'attente', t: fini || !prin && s.in.t ? s.in.t : e && oral?.juge === e.id ? `Répondez à voix haute, ${verbe(nom(oral.eq), 'juge', 'jugent')}` : e && s.tour === e.id ? '' : 'Tout se passe sur la télé' }; if (fini) { if (/^Écoutez/.test(s.dit || '') || R.etape === 'fin' && !R.face) s.dit = s.res?.length ? '' : 'La réponse est sur la télé'; if (!s.dit && !s.res?.length) s.dit = R.face?.qui ? R.face.qui === e?.id ? R.defi ? 'Duel gagné !' : 'Manche gagnée !' : `${R.defi ? 'Duel' : 'Manche'} pour ${nom(R.face.qui)}` : 'La réponse est sur la télé'; } }
  }
  const doigtTele = l => l.some(x => x.tape); // « Au tour de… » est déjà écrit en haut
  /** La télé montre tout : la question, les propositions, puis la réponse et l'anecdote. */
  function tele(R, s, aChoix, defile) {
    const m = moteur(R), t = { ...s }, fini = R.etape === 'reveal' || R.etape === 'fin', l = demandes(R), oral = l.find(x => x.juge), o = fini ? mj(R) : null; delete t.in;
    if (s.disque) t.disque = { on: s.disque.on, cov: fini ? s.disque.cov : null, vues: fini ? s.disque.vues : null };
    if (R.k === 'ordre') { const z = s.liste; s = { ...s, ch: z || s.puces.map(x => x[0]), rang: !!z, bon: z ? 'tous' : null }; Object.assign(t, { ch: s.ch, rang: s.rang, bon: s.bon }); delete t.puces; delete t.liste; }
    if (aChoix(R, s)) { const pour = `Pour ${nom(R.items[R.i])}`; if (t.lab?.startsWith(pour)) t.lab = t.lab.slice(pour.length).replace(/^ : /, ''); t.dev = m === M.chant ? s.dev : defile(R, s); if (!fini) t.bon = null; if (R.pris?.i === R.i && (R.att || fini)) t.pris = s.ch.indexOf(R.pris.l); }
    if (s.map && !fini) t.map = { c: s.map.c, pts: [] };
    if (m === M.rafale && R.etape === 'jeu' || m === M.themes && R.etape === 'jeu') { t.q = R.qs[R.c].q; delete t.big; t.info = pl(R.nb ?? R.pot, 'bonne réponse', 'bonnes réponses'); }
    if (m === M.marathon && R.etape === 'lecture') { delete t.big; t.q = `${R.c + 1}. ${R.l[R.c][0]}`; }
    if (R.etape === 'niveau' || R.etape === 'pret') { if (m === M.cartes) t.dit = `${verbe(nom(R.items[R.i]), 'se prépare', 'se préparent')}`; }
    // La réponse à la question d'avant, quand on enchaîne sans s'arrêter.
    if (m === M.themes && ['question', 'jeu', 'decide'].includes(R.etape) && R.v.length) { const y = R.qs[R.v.length - 1]; t.prec = [R.k === 'juke' ? `${y.w} — ${y.a}` : y.r, R.v[R.v.length - 1]]; }
    if (m === M.fatal && R.etape === 'jeu') t.q = R.qs[R.c].q;
    if ((m === M.rafale || m === M.fatal) && ['jeu', 'relais'].includes(R.etape) && R.c) t.prec = [R.qs[R.c - 1].r, R.faits?.[R.c - 1]];
    if (oral) { t.jury = `${R.tard === no(R) ? 'Temps écoulé : ' : ''}${verbe(nom(oral.eq), oral.in.btns[0]?.[0] === 'perdu' ? 'pose les questions' : 'juge', oral.in.btns[0]?.[0] === 'perdu' ? 'posent les questions' : 'jugent')}`; }
    if (R.etape === 'main' && l[0]?.in.k === 'cherche') t.jury = 'sur le téléphone';
    if (fini) { if (o.anec && !s.recap && m !== M.rafale) t.anec = o.anec; if (R.dit?.v && !R.face?.qui && !R.res.some(r => r.p > 0) && m === M.buzzer) t.note = `Leur réponse : ${R.dit.v}`; }
    if (/^Au tour /.test(t.lab || '') && doigtTele(l)) delete t.lab; if (!t.lab) delete t.th; return t;
  }
  /** Le moment où chaque proposition est lue, pour qu'elle s'affiche en même temps. */
  const lecture = () => P.dit?.pas && P.dit;
  return { lecture, suivre, battre, tient: () => !!P.f, recu, vue, tele, pause, abreger, attendre };
}

/* ---------- Les règles, quand personne ne les lit ---------- */
const V = 'Répondez à voix haute : une autre équipe voit la réponse sur son téléphone et vous juge.', T = 'Si vous vous trompez, les autres équipes peuvent buzzer pour prendre 1 point.', BUZ = 'Buzzez dès que vous savez, puis écrivez votre réponse : des suggestions vous aident à aller vite.', AUTRES = 'Si vous vous trompez, les autres équipes peuvent buzzer à leur tour.', UN = 'Il n’y a qu’un seul essai : une bonne réponse rapporte 2 points, une erreur en donne 1 à chaque autre équipe.';
export const REGLES = Object.fromEntries(Object.entries({
  qcm: ['Chaque équipe a ses propres questions, avec quatre réponses possibles.', 'Décidez ensemble, puis touchez votre réponse sur le téléphone. Elle rapporte 2 points.', T],
  buzz: ['Une question s’affiche pour tout le monde. Buzzez dès que vous savez.', V, UN],
  echelle: ['Choisissez un thème sur votre téléphone, puis un niveau de 1 à 10. Le niveau rapporte autant de points.', V, 'Si vous vous trompez, vous ne perdez rien.'],
  fatal: ['Chaque équipe a son chrono de 60 secondes. Il ne tourne que pendant son tour.', 'Une question s’affiche : répondez à voix haute, une autre équipe voit la réponse et juge. Si c’est juste, votre chrono s’arrête, et l’équipe suivante lance le sien quand elle est prête. Sinon, il continue avec une autre question.', 'À zéro, vous êtes éliminés. La dernière équipe encore en jeu gagne 6 points. À partir de trois équipes, l’avant-dernière en gagne 3.'],
  pile: ['Un temps à atteindre s’affiche, par exemple 9 secondes. Après un décompte, le chrono démarre sur la télé.', 'Au bout de deux secondes et demie, il se cache. Comptez dans votre tête et appuyez sur votre téléphone quand vous pensez que c’est l’heure. On n’appuie qu’une fois.', 'L’équipe la plus proche gagne 3 points. À un dixième de seconde près, elle en gagne 5.'],
  curseur: ['Un thème s’affiche, par exemple « Un film », avec une ligne qui va du pire au meilleur. Une personne de l’équipe voit en secret, sur le téléphone, où se trouve la cible.', 'Elle cite un seul exemple à voix haute, à la hauteur de la cible : un film qu’elle adore si la cible est tout près du « meilleur ». Pas de chiffre, pas de gauche ni de droite. Puis elle touche « Mon exemple est donné » et rend le téléphone.', 'Son équipe place le curseur là où elle mettrait ce film. En plein dans la cible, c’est 4 points. Un peu à côté, 3 ou 2 points.'],
  coffre: ['Quatre énigmes s’affichent en même temps. Culture, souvenirs, logique : la réponse de chacune est un chiffre, de 0 à 9.', 'Mettez les quatre chiffres dans l’ordre et tapez le code sur votre téléphone. Si le code est faux, vous attendez 8 secondes avant de réessayer.', 'La première équipe qui ouvre le coffre gagne 5 points. Si ça bloque, un chiffre est donné, puis un deuxième, et le coffre vaut 1 point de moins à chaque fois.'],
  face: ['Deux équipes s’affrontent, et chacune envoie une seule personne. La roulette choisit l’épreuve.', 'Le premier qui buzze répond, sur son téléphone ou à voix haute. S’il se trompe, son adversaire peut répondre.', 'Le premier qui gagne deux manches rapporte 4 points à son équipe. À une manche partout, on continue jusqu’à ce qu’il y ait un gagnant.'],
  duel: ['Un thème et trois cases, les mêmes jusqu’au bout. Des noms défilent : buzzez dès que vous savez dans quelle case va le nom.', 'Touchez ensuite la bonne case sur votre téléphone. Chaque bonne réponse rapporte 1 point.', 'Après deux erreurs, la réponse s’affiche.'],
  vf: ['Une affirmation étonnante s’affiche pour votre équipe.', 'Touchez Vrai ou Faux sur votre téléphone. Une bonne réponse rapporte 2 points, une erreur ne coûte rien.'],
  btm: ['Un extrait passe sur la télé. Buzzez dès que vous le reconnaissez.', 'Écrivez le titre ou l’artiste, et touchez la bonne suggestion. La chanson exacte rapporte 3 points, l’artiste seul 1 point.', 'Si vous vous trompez, la musique reprend pour les autres.'],
  bte: ['Un extrait passe : film, série, Disney, anime ou jeu vidéo.', 'Buzzez, puis écrivez de quelle œuvre il vient et touchez la bonne suggestion. Elle rapporte 2 points.', 'Si vous vous trompez, la musique reprend pour les autres.'],
  btfilm: ['On passe une musique de film.', 'Buzzez, puis écrivez le nom du film et touchez la bonne suggestion. La bonne réponse rapporte 2 points.', 'Si vous vous trompez, la musique reprend pour les autres.'],
  btserie: ['On passe un générique ou une musique de série.', 'Buzzez, puis écrivez le nom de la série et touchez la bonne suggestion. La bonne réponse rapporte 2 points.', 'Si vous vous trompez, la musique reprend pour les autres.'],
  btanime: ['On passe une musique d’anime, en japonais ou en français.', 'Buzzez, puis écrivez le nom de l’anime et touchez la bonne suggestion. La bonne réponse rapporte 2 points.', 'Si vous vous trompez, la musique reprend pour les autres.'],
  btdisney: ['On passe une chanson de Disney, de Pixar ou de Disney Channel.', 'Buzzez, puis écrivez le film ou la série et touchez la bonne suggestion. La bonne réponse rapporte 2 points.', 'Si vous vous trompez, la musique reprend pour les autres.'],
  images: ['Une image s’affiche : un film, une série, un jeu vidéo, un lieu, un tableau, un animal, un plat ou une célébrité.', BUZ + ' L’image disparaît tant que vous avez la parole.', 'Une bonne réponse rapporte 2 points. ' + AUTRES],
  logos: ['On voit d’abord un petit bout de logo, en très gros. Puis l’image recule. Au début la marque vaut 5 points, et elle en perd un toutes les trois ou quatre secondes.', BUZ, 'Quand une équipe buzze, l’image se fige. ' + AUTRES],
  flou: ['Une image très floue devient nette petit à petit. Au début elle vaut 5 points, et elle en perd un toutes les trois ou quatre secondes.', BUZ, 'Quand une équipe buzze, l’image se fige. ' + AUTRES],
  lieu: ['Un lieu s’affiche. Placez-le sur la carte de votre téléphone, toutes les équipes en même temps.', 'Écartez deux doigts sur la carte pour zoomer, glissez pour vous promener, et corrigez votre point autant que vous voulez avant de valider. Dès qu’une équipe valide, il reste trente secondes aux autres.', 'La plus proche gagne 3 points, la deuxième 1 point. Pile dessus, c’est 5 points.'],
  serieux: ['Une histoire vraie, mais difficile à croire, avec quatre réponses possibles.', 'Discutez, puis touchez votre réponse sur le téléphone. Elle rapporte 2 points.', T],
  prix: ['Un objet s’affiche. À vous de deviner son prix en euros, celui de la marque ou du magasin indiqué.', 'Tapez votre prix sur votre téléphone sans le dire tout haut. Vous avez 40 secondes.', 'L’équipe la plus proche gagne la manche et 3 points. À 1 % ou à 5 centimes près, c’est 5 points.'],
  nombre: ['La réponse est un nombre. Tapez votre estimation sur le téléphone, sans la dire tout haut.', 'La plus proche gagne 3 points, la deuxième 1 point. Le nombre exact rapporte 5 points.'],
  indices: ['Cinq indices arrivent l’un après l’autre. Avec un seul indice, la réponse vaut 5 points, puis elle perd 1 point à chaque nouvel indice.', BUZ, 'Chaque équipe a un essai par indice. Si vous vous trompez, vous pourrez rebuzzer à l’indice suivant.'],
  emoji: ['Des emojis représentent un film, une série, une chanson, un livre ou une expression.', BUZ + ' Les emojis disparaissent tant que vous avez la parole.', 'Une bonne réponse rapporte 2 points. ' + AUTRES],
  ordre: ['Quatre éléments à remettre dans l’ordre, du plus ancien au plus récent par exemple.', 'Touchez-les dans l’ordre sur votre téléphone, puis validez.', 'Tout juste, c’est 3 points. Avec deux éléments bien placés, c’est 1 point.'],
  intrus: ['Quatre propositions, une seule est l’intrus. C’est la question qui décide.', 'Touchez l’intrus sur votre téléphone. Il rapporte 2 points.', T],
  encheres: ['Un sujet s’affiche. Tapez en secret combien de réponses vous pouvez citer en 45 secondes.', 'L’équipe qui annonce le plus joue à voix haute. Une autre équipe coche les bonnes réponses sur son téléphone.', 'Pari tenu : autant de points que le nombre annoncé, 10 au maximum. Pari raté : 2 points pour chaque autre équipe.'],
  interdit: ['Une personne prend le téléphone et fait deviner des mots à son équipe, en parlant.', 'Sous chaque mot, il y a des mots qu’elle n’a pas le droit de dire. Une autre équipe surveille et passe la carte si elle en dit un.', 'Vous avez 60 secondes, et chaque mot trouvé rapporte 1 point.'],
  mime: ['Une personne prend le téléphone et mime les mots qui s’affichent, sans parler. Seule son équipe cherche.', 'Elle touche « Trouvé » à chaque bonne réponse, ou « Passer ».', 'Vous avez 60 secondes, et chaque mot trouvé rapporte 1 point.'],
  fredonne: ['Une personne fredonne ou siffle les airs qui s’affichent sur le téléphone. Seule son équipe cherche.', 'Pas le droit aux paroles. Le titre suffit, et elle touche « Trouvé » à chaque bonne réponse.', 'Vous avez 60 secondes, et chaque air trouvé rapporte 1 point.'],
  repliques: ['Une phrase célèbre s’affiche. Elle vient d’un film, d’une série, d’un livre, d’une publicité ou de l’histoire.', BUZ, 'Une bonne réponse rapporte 2 points. ' + AUTRES],
  pari: ['Vous ne voyez que le sujet. Pariez entre 1 et 5 points sur votre téléphone.', 'La question s’affiche ensuite, avec quatre réponses possibles. Touchez la vôtre.', 'Bonne réponse, vous gagnez votre pari. Mauvaise réponse, vous le perdez.'],
  rafale: ['Une équipe joue à la fois. Pendant une minute, les questions défilent sur la télé.', V, 'Chaque bonne réponse rapporte 1 point. Dites « je passe » si vous ne savez pas.'],
  drapeaux: ['Un drapeau s’affiche pour votre équipe. Choisissez cash ou carré sur votre téléphone.', 'En cash, dites le pays à voix haute pour 4 points, et une autre équipe juge. En carré, vous choisissez parmi quatre pays pour 2 points.', 'Après une erreur en carré, les autres équipes peuvent buzzer pour 1 point.'],
  pays: ['La forme d’un pays s’affiche pour votre équipe. Choisissez cash ou carré sur votre téléphone.', 'En cash, dites le pays à voix haute pour 4 points, et une autre équipe juge. En carré, vous choisissez parmi quatre pays pour 2 points.', 'Après une erreur en carré, les autres équipes peuvent buzzer pour 1 point.'],
  voyelles: ['Un nom arrive lettre par lettre, sans ses voyelles. TTNC, par exemple, c’est Titanic.', 'Buzzez dès que vous l’avez reconnu, puis écrivez-le. Les lettres se cachent pendant ce temps, et une petite faute ne compte pas.', 'Une bonne réponse rapporte 2 points. ' + AUTRES],
  anagrammes: ['Les lettres d’un mot sont mélangées, et on vous dit de quoi il s’agit.', 'Buzzez dès que vous l’avez retrouvé, puis écrivez-le. Les lettres se cachent pendant ce temps.', 'Une bonne réponse rapporte 2 points. ' + AUTRES],
  commun: ['Quatre mots ont quelque chose en commun. Buzzez dès que vous avez trouvé quoi.', V + ' Une réponse vraie pour les quatre mots compte aussi.', UN],
  phrase: ['Le début d’un proverbe, d’un slogan ou d’une phrase connue s’affiche. Buzzez pour donner la suite.', V, UN],
  traduit: ['Un titre anglais traduit mot à mot en français. « Cercle de feu », par exemple, c’est « Ring of Fire ».', BUZ, 'Une bonne réponse rapporte 2 points. ' + AUTRES],
  plusmoins: ['Deux candidats s’affichent : lequel est le plus grand, le plus ancien, le plus rapide ?', 'Touchez le bon sur votre téléphone. Il rapporte 2 points, et une erreur ne coûte rien.'],
  cash: ['La question s’affiche sans les réponses. Choisissez cash, carré ou duo sur votre téléphone.', 'En cash, vous répondez à voix haute pour 4 points et une autre équipe juge. En carré, vous choisissez parmi quatre réponses pour 2 points. En duo, parmi deux pour 1 point.', 'Après une erreur en carré, les autres équipes peuvent buzzer pour 1 point.'],
  carte: ['Choisissez un thème parmi trois sur votre téléphone. Trois questions suivent, pour 1, 2 puis 3 points.', V, 'Une erreur ne coûte rien, on passe à la question suivante.'],
  quitte: ['Choisissez un thème sur votre téléphone. La première question vaut 1 point.', V, 'Après chaque bonne réponse, gardez vos points ou tentez de doubler : 2, 4, puis 8. Si vous vous trompez, vous repartez avec zéro pour cette épreuve.'],
  cadeau: ['Choisissez un thème sur votre téléphone et offrez-le à l’équipe que ça embête le plus.', 'Elle répond à voix haute à une question dessus, et une autre équipe juge.', 'Si elle trouve, elle gagne 2 points. Sinon, c’est vous qui les gagnez.'],
  expert: ['Choisissez un thème sur votre téléphone, puis la personne qui s’y connaît le mieux.', 'Elle répond seule pendant 45 secondes, à voix haute. Une autre équipe juge.', 'Chaque bonne réponse rapporte 1 point. Dites « je passe » si vous ne savez pas.'],
  paroles: ['Cinq chansons s’affichent sur la télé. À votre tour, choisissez-en une sur votre téléphone. Chacune indique combien de mots il faudra trouver, de 3 à 8.', 'La chanson passe avec ses paroles, puis la musique se coupe. Chantez la suite à voix haute : une autre équipe voit les paroles et vous juge.', 'Si vous avez tous les mots, vous gagnez 1 point par mot. Si vous vous trompez, personne ne peut reprendre la main.'],
  juke: ['Choisissez un style de musique sur votre téléphone. Trois extraits suivent, rien que pour vous.', 'Écrivez le titre ou l’artiste, et touchez la bonne suggestion.', 'La chanson exacte rapporte 3 points, l’artiste seul 1 point.'],
  grille: ['Touchez une case de la grille sur votre téléphone : un thème, et 1 à 4 points selon la difficulté.', V, 'Si vous vous trompez, vous ne perdez rien.'],
  nioui: ['Une personne répond pendant 45 secondes sans dire « oui » ni « non ».', 'Une autre équipe lui pose les questions affichées sur son téléphone, et l’arrête à la première erreur.', 'Tenir jusqu’au bout rapporte 3 points. Craquer après 30 secondes, 2 points, et après 15 secondes, 1 point.'],
  bac: ['Cinq catégories, une lettre. Trouvez un mot qui commence par cette lettre dans chaque catégorie, sur votre téléphone.', 'Dès qu’une équipe rend sa copie, il reste vingt secondes aux autres.', 'On corrige ensuite sur la télé : touchez les mots que vous contestez. Un mot que vous êtes seuls à avoir rapporte 2 points, un mot en double 1 point. La première copie complète rapporte 1 point de plus.'],
  marathon: ['Une personne par équipe vient jouer, sans aide. Huit questions défilent sur la télé, et elle ne répond pas encore.', 'Elle a ensuite 60 secondes pour donner les huit réponses dans l’ordre. Une autre équipe juge.', 'Chaque bonne réponse rapporte 2 points, avec 4 points de plus pour un sans-faute.']
}).map(([k, l]) => [k, l.map(t => t.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1'))]));
