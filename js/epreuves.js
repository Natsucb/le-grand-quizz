// Les épreuves. Chaque moteur décrit : init, scène publique, commandes du maître du jeu, actions, messages des équipes.
import { BANQUES, GENRES, CHANNEL, BAC, THEMES, STYLES, melange, tirer, quoiChercher, marquerVue, marquerLigne, estNulle, ligneEchelle, lignesMarathon, categorie, nomStyle } from './contenu.js';
import { vuesDe } from './oeuvres.js'; import ANECDOTES from '../data/anecdotes.js'; import { cacher, doser, longueurs } from './paroles.js'; import { egal } from './accepter.js';
import { h, ico, typo, pl, liste, deEq, ecoule, enJeu, axe } from './ui.js'; import { CARTES as PLANS, versCarte, versGlobe, distance, enKm } from './cartes.js';

const nettoie = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const B = (a, l, k = '', i = '', v = '') => ({ a, l, k, i, v });
const sansTel = H => H.eq().filter(e => !e.cid);
const suite = (R) => R.i + 1 >= R.items.length ? B('suivant', 'Fin de l’épreuve', 'go', 'trophy') : B('suivant', 'Question suivante', 'go', 'next');
const avancer = (R, H, prep) => { H.stop(); H.extrait('stop'); R.i++; if (R.i >= R.items.length) return H.fin(); prep(R, H); };
const suiviRep = (R, H) => { const l = H.eq().filter(e => e.cid); return l.length ? `<div class="mj-ligne"><span>Réponses reçues</span>${l.map(e => H.puceEq(e, '', '', R.rep[e.id] ? '✓' : '…')).join('')}</div>` : ''; };
const toutes = (R, H) => { const l = H.eq().filter(e => e.cid && H.enLigne(e)); return l.length > 0 && !sansTel(H).length && l.every(e => R.rep[e.id]); };

// Drapeaux presque identiques : jamais proposés ensemble.
const JUMEAUX = [['mc', 'id', 'pl', 'sg'], ['nl', 'lu'], ['ro', 'td'], ['ie', 'ci'], ['au', 'nz'], ['si', 'sk'], ['sn', 'ml'], ['ro', 'md', 'ad'], ['qa', 'bh'], ['ht', 'li'], ['cr', 'th'], ['ie', 'ci', 'it']];
const jumeaux = (a, b) => JUMEAUX.some(g => g.includes(a) && g.includes(b));
/* ---------- Buzzer ---------- */
const VALEUR = { buzz: 2, emoji: 2, repliques: 2, bte: 2, btfilm: 2, btserie: 2, btanime: 2, btdisney: 2, duel: 1, voyelles: 2, anagrammes: 2, commun: 2, phrase: 2, traduit: 2, images: 2, depart: 1 };
const majus = s => s.toUpperCase().replace(/Œ/g, 'OE').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const sansVoyelles = s => majus(s).replace(/[’'-]/g, ' ').replace(/[AEIOUY]/g, '').split(/\s+/).filter(Boolean).join('  ');
const secouer = s => { const a = [...majus(s)]; let m; do m = melange(a); while (m.join('') === a.join('')); return m.join(' '); };
/** L'image cachée et les logos : l'image devient nette, ou le zoom recule, en 15 secondes, un peu plus quand le temps de réponse est long. a : le temps déjà écoulé, t : l'heure du départ (rien quand une équipe a la parole), d : la durée. */
const DEBUT = { flou: 900, logos: 900 };
/** Une petite musique douce pendant que l'image se dévoile. Elle se tait dès qu'une équipe a la parole. */
const bercer = (R, H) => { if (DEBUT[R.k] || R.k === 'images') H.fond(R.etape === 'ouvert' ? R.i % 2 ? 'doux-enquete' : 'doux-pensif' : null); };
export const figer = (R, pile) => { if (R.flou?.t) R.flou = { a: Math.max(0, ecoule(R.flou, Date.now()) - (pile ? 0 : 400)), t: 0, d: R.flou.d }; if (R.pose?.t) R.pose = { ...R.pose, a: ecoule(R.pose, Date.now()), t: 0 }; }; // l'image a bougé un peu pendant que le buzz voyageait : on revient à ce que l'équipe a vu
export const repartir = R => { if (R.flou && !R.flou.t) R.flou.t = Date.now(); if (R.pose && !R.pose.t) R.pose.t = Date.now(); };
/** Ce qui se cache dès qu'une équipe buzze, pour que personne ne gagne du temps de lecture : [la forme du cache, ce qu'il dit, la suite]. */
const CACHES = { images: [0, 'Image cachée', 'Elle revient après la réponse'], voyelles: [2.3, 'Lettres cachées', 'Elles reviennent après la réponse'], anagrammes: [2.3, 'Lettres cachées', 'Elles reviennent après la réponse'], emoji: [2.3, 'Emojis cachés', 'Ils reviennent après la réponse'] };
const buzzer = {
  init(R, H, n) {
    const k = R.k;
    if (k === 'duel') { R.items = H.tirer('duel', 1).flatMap(g => melange(g.items.filter(x => !estNulle('duel', x.p))).slice(0, Math.max(5, n)).map((x, j) => ({ src: x.p, lab: g.q, q: x.p, ch: g.ch, rep: g.ch[x.n], anec: x.anec, neuf: j === 0 }))); }
    else if (k === 'depart') R.items = [buzzer.renfort(H)];
    else R.items = H.tirer(pioche(R), n, true, [], k === 'buzz' ? H.niveaux(n) : null).map(x => buzzer.fiche(k, x));
    buzzer.prep(R, H);
  },
  fiche(k, x) {
    const f = (() => {
      if (k === 'btm') return { lab: nomStyle(x), m: x, rep: `${x.w} — ${x.a}`, titre: x.w, art: x.a };
      if (k === 'bte' || GENRES[k]) return { lab: quoiChercher(x, k), m: x, rep: x.o, anec: `« ${x.w} », ${x.a}` };
      if (k === 'indices') return { lab: 'Qui suis-je ?', ind: x.ind, rep: x.r, anec: ANECDOTES.indices?.[x.r] };
      if (k === 'emoji') return { lab: { Film: 'Quel film ?', 'Film d’animation': 'Quel film d’animation ?', 'Dessin animé': 'Quel dessin animé ?', 'Série': 'Quelle série ?', Chanson: 'Quelle chanson ?', 'Jeu vidéo': 'Quel jeu vidéo ?', Anime: 'Quel anime ?', Expression: 'Quelle expression ?', Livre: 'Quel livre ?', Conte: 'Quel conte ?' }[x.type], emo: x.q, rep: x.r, anec: x.anec };
      if (k === 'repliques') return { lab: { marque: 'De quelle marque est ce slogan ?', hist: 'Qui a dit ça ?' }[x.th] || 'D’où vient cette réplique ?', q: x.q, rep: x.r, anec: x.anec };
      if (k === 'voyelles') return { lab: x.type + ' sans voyelles', mot: sansVoyelles(x.q), rep: x.q };
      if (k === 'anagrammes') return { lab: x.type, mot: secouer(x.q), rep: x.q };
      if (k === 'commun') return { lab: 'Quel est leur point commun ?', puces: melange(x.l).map(v => [v, 0]), rep: x.r, note: x.note, anec: x.anec };
      if (k === 'images' || k === 'flou') return { lab: { Film: 'Quel film ?', 'Film d’animation': 'Quel film d’animation ?', 'Série': 'Quelle série ?', Anime: 'Quel anime ?', 'Dessin animé': 'Quel dessin animé ?', 'Jeu vidéo': 'Quel jeu vidéo ?', 'Célébrité': 'Qui est-ce ?', Lieu: 'Quel est ce lieu ?', Tableau: 'Quelle est cette œuvre ?', Animal: 'Quel animal ?', Plat: 'Quel plat ?' }[x.type], img: { url: x.img, cadre: x.cadre, cr: x.cr }, rep: x.r, note: x.note, anec: ANECDOTES.images?.[x.r] };
      if (k === 'logos') return { lab: 'À qui est ce logo ?', img: { logo: 1, url: x.img, sans: x.sans, fond: x.fond, o: x.o }, rep: x.r, note: x.note, anec: x.anec };
      if (k === 'phrase') return { lab: x.th === 'marque' ? 'Finissez le slogan' : 'Finissez la phrase', q: x.q, rep: x.r, anec: x.anec };
      if (k === 'traduit') return { lab: { Chanson: 'Quel est le vrai titre de cette chanson ?', Film: 'Quel est le vrai titre de ce film ?', 'Série': 'Quel est le vrai titre de cette série ?', 'Jeu vidéo': 'Quel est le vrai titre de ce jeu ?' }[x.type], q: `« ${x.q} »`, rep: x.r, anec: x.anec };
      return { lab: THEMES[x.th], th: x.th, niv: x.niv, q: x.q, rep: x.r, anec: x.anec };
    })();
    f.src = x.q; return f;
  },
  renfort: H => buzzer.fiche('buzz', H.tirer('buzz', 1, true, [], [2])[0]), // départage : une question à la fois, jusqu'à ce qu'une équipe trouve
  prep(R, H) { R.res = []; if (R.face) R.face.qui = null; R.hors = R.duel ? H.eq().map(e => e.id).filter(i => !R.duel.includes(i)) : []; R.main = null; R.nb = 1; R.etape = 'ouvert'; R.son = false; const x = R.items[R.i]; if (DEBUT[R.k]) R.flou = { a: 0, t: Date.now() + DEBUT[R.k] + (R.i ? 0 : 1300), d: Math.round(7500 * (1 + H.rythme())) }; R.pose = R.k === 'voyelles' ? { a: 0, t: Date.now() + 600 + (R.i ? 0 : 1300), pas: Math.round(Math.min(1200, 14000 / x.mot.replace(/ /g, '').length)) } : null; if (x.m) H.extrait('charger', x.m); bercer(R, H); H.ouvrir(); },
  scene(R, t, H) {
    const x = R.items[R.i], rev = R.etape === 'reveal', s = { lab: x.lab, th: x.th, niv: x.niv, q: x.q, emo: x.emo, ch: x.ch, mot: x.mot, puces: x.puces, gros: !!x.puces };
    if (x.img) { s.img = { ...x.img, cr: rev ? x.img.cr : '' }; s.pre = R.items[R.i + 1]?.img.url; }
    if (x.img?.logo) { s.img = { ...x.img, url: !rev && x.img.sans || x.img.url, sans: undefined }; const y = R.items[R.i + 1]?.img; s.pre = [x.img.url, y && (y.sans || y.url)]; }
    if (CACHES[R.k] && R.etape === 'main') { const [f, l, d] = CACHES[R.k]; s.img = { cache: 1, r: f || x.img.cadre[4], l, d }; delete s.mot; delete s.emo; } // une équipe a buzzé : plus personne ne voit la photo, les lettres ou les emojis avant sa réponse
    if (R.pose && s.mot && !rev) s.pose = R.pose; // les lettres arrivent une par une
    if (R.flou && !rev) s.flou = R.flou;
    if (x.ind) s.ind = x.ind.slice(0, R.nb);
    if (x.ind && !rev) s.info = `${pl(6 - R.nb, 'point')} en jeu`;
    if (x.m) { const v = vuesDe(x.m); s.disque = { on: R.son, cov: rev ? x.m.c : null, vues: rev ? v : null }; if (v) s.pre = v.l; }
    if (rev) { s.rep = x.rep; s.res = R.res; if (x.ch) s.bon = x.ch.indexOf(x.rep); if (x.m) s.cart = x.m.o ? [x.rep, `« ${x.m.w} »`, x.m.a] : [x.m.w, x.m.a]; if (R.k === 'anagrammes') { s.range = x.mot; s.mot = [...majus(x.rep).replace(/ /g, '')].join(' '); } }
    s.main = R.etape === 'main' ? R.main : null;
    if (x.puces) s.lu = 1; if (R.face) s.face = face.tableau(R, H);
    if (R.duel && t && !R.duel.includes(t)) { s.in = { k: 'attente', t: R.face ? 'Ce duel se joue sans vous. On ne souffle pas !' : `Départage entre ${liste(R.duel.map(i => H.team(i)?.n))}` }; return s; }
    if (t) s.in = rev ? { k: 'attente', t: '' } : { k: 'buzz', main: R.main, ouvert: R.etape === 'ouvert', hors: R.hors.includes(t) };
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { sec: h(x.rep), note: x.note, anec: x.anec, btns: [], plus: '' };
    if (x.m && (R.son || R.etape === 'reveal')) o.plus += `<div class="mj-ligne">${R.son ? '<button data-a="pause" class="b moyen">Pause</button>' : `<button data-a="jouer" class="b moyen go">${R.etape === 'reveal' ? 'Écouter la suite' : 'Lancer l’extrait'}</button>`}<button data-a="debut" class="b moyen">Reprendre au début</button></div>`;
    if (R.etape === 'ouvert') {
      if (x.ind && R.nb < 5) o.btns.push(B('indice', 'Indice suivant', 'go', 'plus'));
      if (x.m && !R.son) o.btns.push(B('jouer', 'Lancer l’extrait', 'go', 'play'));
      o.btns.push(B('reveler', 'Personne ne trouve', '', 'eye'));
      o.plus += `<div class="mj-ligne"><span>Main levée ?</span>${H.eq().filter(e => !R.hors.includes(e.id)).map(e => H.puceEq(e, 'donner', e.id, '')).join('')}</div>`;
    }
    if (R.etape === 'main') {
      if (R.face) o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', R.defi ? 'Juste, duel gagné' : 'Juste, manche gagnée', 'ok', 'ok', '0:Manche gagnée')];
      else if (R.k === 'btm') o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', 'Titre', 'ok', '', '1:Titre'), B('juste', 'Artiste', 'ok', '', '1:Artiste'), B('juste', 'Les deux +3', 'ok', 'ok', '3:Titre et artiste')];
      else { const v = x.ind ? 6 - R.nb : R.flou ? enJeu(R.flou, Date.now()) : VALEUR[R.k]; o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${v}`, 'ok', 'ok', `${v}:Bonne réponse`)]; }
      o.plus = '<div class="mj-ligne"><button data-a="annuler" class="b petit">Annuler ce buzz</button></div>';
    }
    if (R.etape === 'reveal') o.btns = [R.face ? B('suivant', face.acheve(R) ? 'Résultat du duel' : 'Manche suivante', 'go', face.acheve(R) ? 'trophy' : 'next') : R.k !== 'depart' ? suite(R) : R.res.length ? B('suivant', 'Annoncer la victoire', 'go', 'trophy') : B('suivant', 'Question suivante', 'go', 'next')];
    return o;
  },
  buzz(R, H, t) { if (R.etape !== 'ouvert' || R.hors.includes(t)) return; R.etape = 'main'; R.main = t; figer(R); bercer(R, H); if (R.son) { H.extrait('stop'); R.son = false; } H.sfx('buzz-' + (H.team(t)?.b || 'marimba')); H.chrono(R.items[R.i].m ? 10 : 8); },
  act(R, H, a, v) { buzzer.agir(R, H, a, v); if (a !== 'suivant' && EPREUVES[R.k].m === buzzer) bercer(R, H); },
  agir(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'jouer' || a === 'debut') { R.son = true; H.extrait(a); if (R.etape === 'ouvert') H.ouvrir(); }
    if (a === 'pause') { R.son = false; H.extrait('stop'); }
    if (a === 'indice' && R.nb < 5 && R.etape === 'ouvert') { R.nb++; R.hors = []; H.sfx('revele'); H.ouvrir(); } // nouvel indice : tout le monde peut de nouveau buzzer
    if (a === 'donner') { R.qui = ''; buzzer.buzz(R, H, v); }
    if (a === 'annuler' && R.etape === 'main') { H.stop(); R.etape = 'ouvert'; R.main = null; repartir(R); H.ouvrir(); }
    if (a === 'juste' && R.etape === 'main') { const [p, txt] = v.split(':'); H.stop(); if (R.face) { R.face.mg[R.main]++; R.face.qui = R.face.der = R.main; } else H.gagne(R.main, +p, txt); R.etape = 'reveal'; H.sfx('juste'); if (x.m) { R.son = true; H.extrait('jouer'); } }
    if (a === 'faux' && R.etape === 'main') { H.stop(); H.sfx('faux'); R.hors.push(R.main); R.main = null; if (x.ind && R.nb < 5 && R.hors.length >= H.eq().length) { R.etape = 'ouvert'; buzzer.agir(R, H, 'indice'); } else if (R.hors.length >= (R.k === 'duel' ? Math.min(2, H.eq().length) : H.eq().length)) buzzer.act(R, H, 'reveler'); else { R.etape = 'ouvert'; repartir(R); H.ouvrir(); } }
    if (a === 'offrir' && R.face && R.etape === 'ouvert') { H.stop(); R.face.mg[v]++; R.face.qui = R.face.der = v; R.etape = 'reveal'; H.sfx('revele'); }
    if (a === 'reveler') { H.stop(); R.etape = 'reveal'; R.main = null; H.sfx('revele'); if (x.m && !R.son) { R.son = true; H.extrait('jouer'); } }
    if (a === 'suivant' && R.face) { R.face.blanc = R.face.qui ? 0 : R.face.blanc + 1; return face.suite(R, H); }
    if (a === 'suivant') { if (R.k === 'depart' && !R.res.length) R.items.push(buzzer.renfort(H)); avancer(R, H, buzzer.prep); }
  },
  msg() {}, temps(R, H) { H.sfx('temps'); }
};

/* ---------- Le Duel : un joueur contre un autre ---------- */
// Entre les manches, c'est ce moteur qui parle. Pendant une manche, R.k devient l'épreuve tirée au sort et le buzzer s'occupe de tout ; R.duel dit quelles équipes peuvent buzzer.
const COURT = { buzz: 'Une question de culture générale', btm: 'Trouvez le titre ou l’artiste', bte: 'Trouvez le film, la série ou le jeu', emoji: 'Que cachent ces emojis ?', images: 'Trouvez de quoi vient l’image, ou qui c’est', flou: 'L’image devient nette petit à petit', logos: 'Trouvez la marque avant que tout le logo apparaisse', repliques: 'D’où vient cette phrase ?', voyelles: 'Un nom sans ses voyelles', anagrammes: 'Remettez les lettres dans l’ordre', phrase: 'Finissez la phrase', traduit: 'Retrouvez le vrai titre', commun: 'Trouvez ce qui relie les quatre mots' };
const TIRAGE = Object.keys(COURT);
const SANS = 5; // après cinq manches de suite sans gagnant, le duel s'arrête
export const GAIN_DUEL = 4, VOL = 3, REPOS_DEFI = 30 * 60000; // le défi lancé par une équipe entre deux épreuves : ce qu'elle peut voler, et le temps d'attente avant le suivant
/** Les jeux qu'une équipe peut choisir pour son défi. */
export const jeuxDefi = tele => TIRAGE.filter(k => tele || !EPREUVES[k].ecran).map(k => [k, EPREUVES[k].nom, COURT[k]]);
const unite = R => R.defi.u || 'point', les = n => /^les /i.test(n), petit = n => n.replace(/^(Les?|La) /, x => x.toLowerCase());
const face = {
  /** Qui affronte qui : à chaque tour, toutes les équipes passent le même nombre de fois (deux fois si elles sont en nombre impair). */
  affiches(ids, n) {
    let l = melange(ids); const out = [], k = l.length;
    if (k % 2) { for (let t = 0; t < n; t++) for (let i = 0; i < k; i++) out.push([l[(i * 2) % k], l[(i * 2 + 1 + t % (k - 1)) % k]]); return out; }
    for (let t = 0; t < n; t++) { for (let i = 0; i < k / 2; i++) out.push([l[i], l[k - 1 - i]]); l = [l[0], l[k - 1], ...l.slice(1, k - 1)]; } return out;
  },
  /** Un défi : l'équipe de provoque l'équipe a, sur le jeu de son choix et une seule question. p : la personne visée. */
  defier(R, H, d) { R.defi = d; R.paires = [[d.de, d.a]]; R.face = { n: 0, deja: [] }; face.prep(R, H); let q = H.tirer(pioche({ k: d.jeu }), 1, true, [], d.jeu === 'buzz' ? H.niveaux(1) : null); if (!q.length) { d.jeu = 'buzz'; q = H.tirer('buzz', 1, true, [], H.niveaux(1)); } Object.assign(R.face, { jeu: d.jeu, l: [d.jeu], q: q.map(x => buzzer.fiche(d.jeu, x)) }); },
  init(R, H, n) { R.paires = face.affiches(H.eq().map(e => e.id), n); R.face = { n: 0, deja: [] }; face.prep(R, H); },
  prep(R, H) {
    while (R.paires[R.face.n] && !R.paires[R.face.n].every(i => H.team(i))) R.face.n++; if (!R.paires[R.face.n]) return H.fin(); // une équipe est partie
    if (R.face.n) H.sfx('western'); R.duel = R.paires[R.face.n]; Object.assign(R.face, { jeu: null, l: null, mg: Object.fromEntries(R.duel.map(i => [i, 0])), prets: [], qui: null, der: null, blanc: 0 }); face.vide(R, 'duo');
  },
  vide(R, etape) { Object.assign(R, { k: 'face', etape, items: [{}, {}, {}], i: 0, res: [], hors: [], main: null, son: false }); delete R.flou; delete R.pose; },
  fini: R => !!R.defi || R.face.blanc >= SANS || Object.values(R.face.mg).some(v => v > 1),
  /** Ce que donnera la manche affichée, avant même de toucher « suivant ». */
  acheve: R => face.fini(R) || !R.face.qui && R.face.blanc + 1 >= SANS,
  tableau(R, H) { const F = R.face, grand = R.k === 'face' ? R.etape : ''; return { eq: R.duel.map(i => { const e = H.team(i) || { id: i, n: '?', c: 'bleu' }; return { id: i, n: e.n, c: e.c, m: e.m, a: e.a, mg: F.mg[i], ...(R.defi?.a === i && R.defi.p && { p: R.defi.p }) }; }), grand, no: R.defi ? 'x' + R.defi.no : F.n, defi: R.defi ? 1 : undefined, i: R.i + 1, jeu: F.jeu, nom: F.jeu && EPREUVES[F.jeu].nom, court: F.jeu && COURT[F.jeu], l: grand === 'roue' || grand === 'duo' && R.defi ? F.l.map(k => [k, EPREUVES[k].nom]) : null, qui: F.qui, fin: R.etape === 'reveal' && !!F.qui }; },
  scene(R, t, H) {
    const s = { face: face.tableau(R, H) }, moi = R.duel.includes(t), [a, b] = R.duel.map(i => H.team(i)?.n || '');
    if (R.etape === 'duo') s.dit = !t ? 'Chaque équipe envoie son champion' : moi ? 'Choisissez votre champion' : `${a} contre ${b}`;
    if (R.etape === 'duo' && R.defi) s.dit = t === R.defi.de ? `Vous défiez ${petit(b)} !` : t === R.defi.a ? `${a} vous ${les(a) ? 'défient' : 'défie'} !` : `${a} ${les(a) ? 'défient' : 'défie'} ${petit(b)} !`;
    if (R.etape === 'roue' && t) s.dit = moi ? 'Champion, prenez le téléphone !' : `${a} contre ${b}`;
    if (R.etape === 'fin') { s.res = R.res; if (!R.res.length) s.dit = !R.defi ? 'Aucune manche gagnée, pas de point' : !R.face.qui ? 'Personne n’a trouvé, rien ne bouge' : R.face.qui === R.defi.a ? `Défi raté ! ${b} ${les(b) ? 'gardent leurs' : 'garde ses'} ${unite(R)}s` : `Défi réussi, mais ${petit(b)} n’${les(b) ? 'avaient' : 'avait'} rien à voler`; }
    if (t) s.in = { k: 'attente', t: R.etape === 'duo' && moi ? `${t === R.defi?.a && R.defi.p ? `C’est ${R.defi.p} qui joue pour vous.` : 'Une seule personne joue pour l’équipe.'} Les autres ne soufflent pas.${R.defi ? ` ${t === R.defi.a ? 'Répondez avant eux pour garder vos ' + unite(R) + 's' : `Répondez avant eux pour voler ${pl(R.defi.mise || VOL, unite(R))}`} !` : ''}` : '' };
    return s;
  },
  mj(R) {
    const o = { btns: [], plus: '' };
    if (R.etape === 'duo' && R.defi) o.btns = [B('renoncer', 'Annuler ce duel', '', 'undo'), B('tirer', 'Lancer la question', 'go', 'play')];
    else if (R.etape === 'duo') o.btns = [B('tirer', 'Tirer l’épreuve au sort', 'go', 'des')];
    if (R.etape === 'roue') o.btns = [B('retirer', 'Une autre épreuve', '', 'des'), B('lancer', 'Première manche', 'go', 'play')];
    if (R.etape === 'fin') o.btns = [R.paires[R.face.n + 1] ? B('suivant', 'Duel suivant', 'go', 'next') : R.defi ? B('suivant', R.defi.u ? 'Retour sur l’île' : 'Retour au classement', 'go', 'next') : B('suivant', 'Fin de l’épreuve', 'go', 'trophy')];
    return o;
  },
  /** L'épreuve et ses trois questions : on ne montre à la roulette que ce qui peut vraiment se jouer. */
  tirer(R, H) {
    if (R.defi) return face.partir(R, H); const F = R.face, bon = k => H.auto() || H.tele() || !EPREUVES[k].ecran, tous = TIRAGE.filter(bon), neufs = tous.filter(k => !F.deja.includes(k)), l = melange(neufs.length ? neufs : tous); let jeu = 'buzz', q = [];
    for (const k of [...l, 'buzz']) { q = H.tirer(pioche({ k }), 3, true, [], k === 'buzz' ? H.niveaux(3) : null); if (q.length === 3) { jeu = k; break; } }
    F.jeu = jeu; F.deja.push(jeu); F.q = q.map(x => buzzer.fiche(jeu, x)); F.l = [...melange(TIRAGE), ...melange(TIRAGE.filter(k => k !== jeu)).slice(0, 6), jeu]; R.etape = 'roue'; R.rem = (R.rem || 0) + 1; H.sfx('roulement');
    const n = R.rem; H.apres(3300, () => { if (H.vivant(R) && R.etape === 'roue' && R.rem === n) H.sfx('revele'); });
  },
  partir(R, H) { R.k = R.face.jeu; R.items = R.face.q; R.i = 0; R.face.q = R.face.l = null; buzzer.prep(R, H); },
  suite(R, H) {
    const F = R.face; H.stop(); H.extrait('stop');
    if (!face.fini(R)) { // on joue jusqu'à deux manches gagnées : s'il n'y a plus de question d'avance, on en tire une autre
      if (!R.items[R.i + 1]) { const [x] = H.tirer(pioche(R), 1, true, R.items.map(y => y.src), R.k === 'buzz' ? H.niveaux(1) : null); if (x) R.items.push(buzzer.fiche(R.k, x)); }
      if (R.items[R.i + 1]) { R.i++; return buzzer.prep(R, H); }
    }
    const [a, b] = R.duel, d = (F.mg[a] || 0) - (F.mg[b] || 0) || (F.der === a ? 1 : F.der === b ? -1 : 0); face.vide(R, 'fin'); F.qui = d ? d > 0 ? a : b : null;
    if (R.defi) { const x = Math.min(R.defi.mise || VOL, Math.max(0, H.team(b)?.s || 0)); if (F.qui === a && x) { H.gagne(a, x, `Vole ${pl(x, unite(R))}`); H.gagne(b, -x, 'Se fait voler'); } H.sfx(F.qui === a ? 'tadam' : F.qui ? 'bravo' : 'revele'); return; }
    if (d) H.gagne(F.qui, GAIN_DUEL, 'Remporte le duel'); H.sfx(d ? 'tadam' : 'revele');
  },
  act(R, H, a, v) {
    if (a === 'pret' && R.etape === 'duo' && R.duel.includes(v) && !R.face.prets.includes(v)) { R.face.prets.push(v); H.sfx('tap'); if (R.face.prets.length > 1) face.tirer(R, H); }
    if (a === 'tirer' && R.etape === 'duo' || a === 'retirer' && R.etape === 'roue') face.tirer(R, H);
    if (a === 'renoncer' && R.etape === 'duo' && R.defi) { const e = H.team(R.defi.de); if (e) e.defi = R.defi.av; H.sfx('tap'); return H.fin(); }
    if (a === 'lancer' && R.etape === 'roue') face.partir(R, H);
    if (a === 'suivant' && R.etape === 'fin') { H.stop(); R.face.n++; face.prep(R, H); }
  },
  msg() {}, temps() {}
};

/* ---------- Dernier Chrono : chaque équipe a sa minute, la dernière encore en jeu gagne ---------- */
export const GAIN_CHRONO = 6, GAIN_DAUPHIN = 3; const MINUTE = 60000, SURSIS = 3000;
const fatal = {
  init(R, H, n) { R.items = Array.from({ length: n }, () => ({})); fatal.prep(R, H); },
  prep(R, H) {
    const l = melange(H.eq().map(e => e.id)); delete R.avant; delete R.t0;
    Object.assign(R, { res: [], etape: 'pret', l, eq: l[0], out: [], perdu: null, tps: Object.fromEntries(l.map(i => [i, MINUTE])), qs: H.tirer('rafale', 24, false), c: 0, nb: 0, faits: [] });
  },
  vivants: (R, H) => R.l.filter(i => !R.out.includes(i) && H.team(i)),
  /** L'équipe d'après, dans l'ordre du tour, qui a encore du temps. */
  suivante(R, H, de) { const v = fatal.vivants(R, H), n = R.l.length, p = R.l.indexOf(de); for (let j = 1; j <= n; j++) { const i = R.l[(p + j) % n]; if (v.includes(i)) return i; } return de; },
  lancer(R, H) { R.etape = 'jeu'; R.perdu = null; H.stop(); R.chrono = { fin: Date.now() + R.tps[R.eq], dur: MINUTE }; },
  /** Le temps qui reste à l'équipe qui joue est mis de côté. */
  garder(R, H) { if (R.chrono) R.tps[R.eq] = Math.max(300, R.chrono.fin - Date.now()); H.stop(); },
  avancer(R, H, bon) { marquerVue('rafale', R.qs[R.c]); R.faits[R.c] = bon ? 1 : 0; if (++R.c >= R.qs.length) R.qs.push(...H.tirer('rafale', 12, false, R.qs.map(x => x.q))); },
  scene(R, t, H) {
    const e = R.eq, n = H.team(e)?.n || '', s = { fatal: { etape: R.etape, eq: R.l.map(i => H.team(i)).filter(Boolean).map(x => ({ id: x.id, n: x.n, c: x.c, m: x.m, a: x.a, ms: R.tps[x.id], out: R.out.includes(x.id), la: x.id === e && R.etape !== 'fin', gagne: R.etape === 'fin' && !R.out.includes(x.id) })) } };
    if (R.etape === 'pret') s.dit = t === e ? 'Vous commencez !' : `${n} ${/^les /i.test(n) ? 'commencent' : 'commence'}`;
    if (R.etape === 'jeu') { s.tour = e; if (t) s.dit = t === e ? 'À vous !' : ''; }
    if (R.etape === 'relais') s.dit = t === e ? 'C’est bientôt à vous !' : `Bonne réponse ! ${n} ${/^les /i.test(n) ? 'se préparent' : 'se prépare'}`;
    if (R.etape === 'pause') s.dit = 'Chrono en pause';
    if (R.etape === 'perdu') s.dit = t === R.perdu ? 'Votre temps est écoulé' : `Temps écoulé pour ${(H.team(R.perdu)?.n || '').replace(/^(Les?|La) /, x => x.toLowerCase())}`;
    if (R.etape === 'fin') { s.res = R.res; const l = R.qs.slice(0, R.c).filter((x, i) => !R.faits[i]).map(x => [x.q, x.r, 0]); if (l.length) s.recap = { l, t0: R.t0 }; } // les questions ratées, avec leur réponse
    if (t) s.in = { k: 'attente', t: R.etape === 'fin' ? '' : R.out.includes(t) ? 'Vous n’avez plus de temps. On ne souffle pas !' : R.etape !== 'jeu' ? '' : t === e ? 'Répondez vite, à voix haute' : t === fatal.suivante(R, H, e) ? 'Préparez-vous, c’est bientôt à vous' : 'On ne souffle pas !' };
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' }, q = R.qs[R.c], n = H.team(R.eq)?.n || '';
    if (R.etape === 'pret') o.btns = [B('partir', 'Lancer le chrono', 'go', 'timer')];
    if (R.etape === 'jeu') { o.lire = q.q; o.sec = h(q.r); o.btns = [B('pause', 'Pause', '', 'timer'), B('passe', 'Faux / passe', 'no', 'no'), B('trouve', 'Juste', 'ok', 'ok')]; }
    if (R.etape === 'relais') o.btns = [B('retour', 'Annuler la dernière réponse', '', 'undo'), B('reprendre', `Lancer le chrono ${deEq(n)}`, 'go', 'timer')];
    if (R.etape === 'pause') o.btns = [...(R.avant ? [B('retour', 'Annuler la dernière réponse', '', 'undo')] : []), B('reprendre', `Reprendre avec ${n}`, 'go', 'play')];
    if (R.etape === 'perdu') o.btns = [B('sauver', 'Sa réponse était bonne', '', 'undo'), fatal.vivants(R, H).length > 1 ? B('reprendre', `Continuer avec ${n}`, 'go', 'play') : B('reprendre', 'Résultat', 'go', 'trophy')];
    if (R.etape === 'fin') o.btns = [R.i + 1 < R.items.length ? B('suivant', 'Manche suivante', 'go', 'next') : B('suivant', 'Fin de l’épreuve', 'go', 'trophy')];
    return o;
  },
  act(R, H, a) {
    if (a === 'partir' && R.etape === 'pret') { fatal.lancer(R, H); H.fond('musique-rafale'); }
    if ((a === 'trouve' || a === 'passe') && R.etape === 'jeu') {
      const bon = a === 'trouve'; fatal.garderAvant(R); H.sfx(bon ? 'points' : 'faux'); if (bon) { R.nb++; fatal.garder(R, H); R.eq = fatal.suivante(R, H, R.eq); } fatal.avancer(R, H, bon); if (bon) { R.etape = 'relais'; H.fond(null); } // rien ne repart tout seul : le chrono suivant attend un geste
    }
    if (a === 'pause' && R.etape === 'jeu') { fatal.garder(R, H); R.etape = 'pause'; H.fond(null); H.sfx('tap'); }
    if (a === 'retour' && ['pause', 'relais'].includes(R.etape) && R.avant) { Object.assign(R, { etape: 'pause', eq: R.avant.eq, tps: R.avant.tps, c: R.avant.c, avant: null }); R.faits.length = R.c; R.rem = (R.rem || 0) + 1; H.sfx('tap'); }
    if (a === 'sauver' && R.etape === 'perdu') { R.out = R.out.filter(i => i !== R.perdu); R.tps[R.perdu] = SURSIS; R.faits[R.c - 1] = 1; R.eq = fatal.suivante(R, H, R.perdu); fatal.lancer(R, H); H.fond('musique-rafale'); H.sfx('points'); return; } // répondu sur le gong : trois secondes lui sont rendues
    if (a === 'reprendre' && ['pause', 'relais', 'perdu'].includes(R.etape)) { if (fatal.vivants(R, H).length < 2) return fatal.finir(R, H); if (!fatal.vivants(R, H).includes(R.eq)) R.eq = fatal.suivante(R, H, R.eq); fatal.lancer(R, H); H.fond('musique-rafale'); }
    if (a === 'suivant' && R.etape === 'fin') { H.stop(); H.fond(null); if (++R.i >= R.items.length) return H.fin(); fatal.prep(R, H); }
  },
  /** De quoi revenir en arrière si le maître du jeu a touché le mauvais bouton. */
  garderAvant(R) { R.avant = { eq: R.eq, c: R.c, tps: { ...R.tps, [R.eq]: Math.max(300, R.chrono ? R.chrono.fin - Date.now() : R.tps[R.eq]) } }; },
  finir(R, H) {
    const [g] = fatal.vivants(R, H), d = [...R.out].reverse().find(i => H.team(i)); R.etape = 'fin'; R.t0 = Date.now(); R.eq = g; H.fond(null);
    if (g) H.gagne(g, GAIN_CHRONO, 'Dernier encore en jeu'); if (d && R.l.length > 2) H.gagne(d, GAIN_DAUPHIN, 'Avant-dernier'); H.sfx('tadam');
  },
  /** Partie reprise sur un autre appareil : le chrono attend un geste. */
  repris(R) { if (R.etape === 'jeu') R.etape = 'pause'; },
  msg() {},
  temps(R, H) { if (R.etape !== 'jeu') return; const p = R.eq; R.tps[p] = 0; R.out.push(p); fatal.avancer(R, H, false); H.fond(null); H.sfx('temps'); Object.assign(R, { etape: 'perdu', perdu: p, avant: null, eq: fatal.suivante(R, H, p) }); }
};

/* ---------- Nombre à deviner / remise en ordre ---------- */
const fmt = n => n.toLocaleString('fr-FR', { useGrouping: n >= 10000, maximumFractionDigits: 2 });
const saisie = {
  init(R, H, n) { R.items = H.tirer(R.k, n).map(saisie.fiche); saisie.prep(R, H); },
  fiche: x => ({ th: x.th, q: x.q, n: x.n, unite: x.unite, anec: x.anec }),
  prep(R) { R.rep = {}; R.res = []; R.etape = 'lire'; },
  scene(R, t) {
    const x = R.items[R.i], rev = R.etape === 'reveal', s = { lab: THEMES[x.th], th: x.th, q: x.q };
    if (R.etape === 'lire' && t) s.in = { k: 'attente', t: 'Préparez-vous…' };
    if (R.etape === 'ouvert' && t) s.in = { k: 'nombre', unite: x.unite, fait: R.rep[t]?.v };
    if (rev) { s.rep = `${x.unite ? fmt(x.n) : x.n} ${x.unite || ''}`; s.res = R.res; if (t) s.in = { k: 'attente', t: '' }; }
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { sec: `${x.unite ? fmt(x.n) : x.n} ${h(x.unite || '')}`, anec: x.anec, btns: [], plus: '' };
    if (R.etape === 'lire') o.btns = [B('ouvrir', 'Lancer les réponses', 'go', 'timer')];
    if (R.etape === 'ouvert') { o.btns = [B('reveler', 'Révéler', 'go', 'eye')]; o.plus = suiviRep(R, H); o.plus += sansTel(H).map(e => `<label class="mj-num" style="--eq:0">${h(e.n)} <input type="number" inputmode="decimal" data-num="${e.id}" value="${R.rep[e.id]?.v ?? ''}"></label>`).join(''); }
    if (R.etape === 'reveal') o.btns = [suite(R)];
    return o;
  },
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'ouvrir') { R.etape = 'ouvert'; H.chrono(30); H.fond('musique-reflexion'); }
    if (a === 'num') { const [id, n] = v.split(':'); if (n !== '') R.rep[id] = { v: +n }; else delete R.rep[id]; }
    if (a === 'reveler' && R.etape === 'ouvert') {
      H.stop(); H.fond(null); R.etape = 'reveal'; H.sfx('revele');
      const l = Object.entries(R.rep).map(([id, r]) => ({ id, v: r.v, e: Math.abs(r.v - x.n) })).sort((p, q) => p.e - q.e), ec = [...new Set(l.map(p => p.e))];
      l.forEach(p => H.gagne(p.id, p.e === 0 ? 5 : p.e === ec[0] ? 3 : p.e === ec[1] ? 1 : 0, `${x.unite ? fmt(p.v) : p.v}${p.e ? '' : ' (pile !)'}`));
    }
    if (a === 'suivant') avancer(R, H, saisie.prep);
  },
  msg(R, H, t, m) {
    if (R.etape !== 'ouvert' || R.rep[t]) return;
    if (m.k !== 'nombre' || !Number.isFinite(m.v)) return; R.rep[t] = { v: m.v };
    H.sfx('tap'); if (toutes(R, H)) saisie.act(R, H, 'reveler');
  },
  temps(R, H) { saisie.act(R, H, 'reveler'); }
};

/* ---------- C'est combien ? ---------- */
/** Un prix comme on le dit : 2,55 €, 1 599 €, 8,6 millions d'euros. */
export const euros = n => n >= 1e6 ? `${(n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: n < 1e7 ? 2 : 1 })} million${n >= 2e6 ? 's' : ''} d’euros` : `${n.toLocaleString('fr-FR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} €`;
const PRES = .01, SOUS = .05; // à 1 % du vrai prix, ou à 5 centimes, c'est pile
const prix = { ...saisie,
  init(R, H, n) { R.items = H.tirer(R.k, n).map(prix.fiche); prix.prep(R, H); },
  fiche: x => ({ src: x.q, q: x.q, rep: x.q, n: x.n, anec: x.anec, img: { url: x.img, cadre: x.cadre, clair: 1, cr: x.cr } }),
  prep(R, H) { R.rep = {}; R.res = []; R.etape = 'ouvert'; H.chrono(40); H.fond('musique-reflexion'); },
  scene(R, t) {
    const x = R.items[R.i], rev = R.etape === 'reveal', s = { th: 'argent', lab: x.q, img: { ...x.img, cr: rev ? x.img.cr : '' }, pre: R.items[R.i + 1]?.img.url };
    if (rev) { s.rep = euros(x.n); s.vrai = 1; s.res = R.res; }
    if (t) s.in = rev ? { k: 'attente', t: '' } : { k: 'nombre', prix: 1, unite: '€', fait: R.rep[t]?.v };
    return s;
  },
  mj: (R, H) => ({ ...saisie.mj(R, H), sec: h(euros(R.items[R.i].n)) }),
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'num') { const [id, n] = v.split(':'); if (n !== '' && +n >= 0) R.rep[id] = { v: +n }; else delete R.rep[id]; }
    if (a === 'reveler' && R.etape === 'ouvert') {
      H.stop(); H.fond(null); R.etape = 'reveal'; H.sfx('revele');
      const l = Object.entries(R.rep).map(([id, r]) => ({ id, v: r.v, e: Math.abs(r.v - x.n) })).sort((p, q) => p.e - q.e);
      l.forEach(p => { const pile = p.e <= Math.max(SOUS, x.n * PRES) + 1e-9; H.gagne(p.id, p.e > l[0].e ? 0 : pile ? 5 : 3, `${euros(p.v)}${pile ? ', pile !' : ''}`); });
    }
    if (a === 'suivant') avancer(R, H, prix.prep);
  },
  msg(R, H, t, m) {
    if (R.etape !== 'ouvert' || R.rep[t] || m.k !== 'nombre' || !Number.isFinite(m.v) || m.v < 0 || m.v > 1e12) return;
    R.rep[t] = { v: Math.round(m.v * 100) / 100 }; H.sfx('tap'); if (toutes(R, H)) prix.act(R, H, 'reveler');
  },
  temps(R, H) { prix.act(R, H, 'reveler'); }
};

/* ---------- Un point sur la carte ---------- */
const COIN = { monde: 'Quelque part dans le monde', europe: 'Quelque part en Europe', france: 'Quelque part en France' };
const globe = {
  init(R, H, n) { R.items = H.tirer(R.k, n).map(globe.fiche); globe.prep(R, H); },
  fiche: x => ({ src: x.q, q: x.q, nom: x.nom, c: x.c, ou: [x.lat, x.lon], anec: x.anec }),
  prep(R, H) { R.rep = {}; R.essai = {}; R.res = []; R.pour = null; R.vite = 0; R.etape = 'ouvert'; H.chrono(40); H.fond('musique-reflexion'); },
  scene(R, t, H) {
    const x = R.items[R.i], rev = R.etape === 'reveal', s = { lab: rev ? x.nom : COIN[x.c], q: rev ? '' : x.q, map: { c: x.c, pts: [] } }, mis = { ...R.essai, ...R.rep };
    if (rev) { const [a, b] = versCarte(x.c, ...x.ou); s.map = { c: x.c, pts: R.res.map(r => ({ id: r.id, x: mis[r.id].x, y: mis[r.id].y })), but: [a, b], nom: x.nom }; s.rep = x.nom; s.res = R.res; }
    else s.map.pts = sansTel(H).filter(e => mis[e.id]).map(e => ({ id: e.id, ...mis[e.id] }));
    if (t) s.in = rev ? { k: 'attente', t: '' } : { k: 'lieu', c: x.c, fait: R.rep[t] || null };
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { sec: h(x.nom), anec: x.anec, btns: [], plus: '' };
    if (R.etape === 'ouvert') { const l = sansTel(H), p = globe.pour(R, H); o.btns = [B('reveler', 'Révéler', 'go', 'eye')]; o.plus = suiviRep(R, H); if (l.length) o.plus += `<div class="mj-ligne"><span>Sans téléphone : touchez la carte pour</span>${l.map(e => H.puceEq(e, 'pour', e.id, R.rep[e.id] ? '✓' : e.id === p ? '…' : '')).join('')}</div>`; }
    if (R.etape === 'reveal') o.btns = [suite(R)];
    return o;
  },
  /** L'équipe sans téléphone dont le maître du jeu place le point. */
  pour: (R, H) => { const l = sansTel(H); return (l.find(e => e.id === R.pour) || l.find(e => !R.rep[e.id]) || l[0])?.id; },
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'pour') R.pour = v;
    if (a === 'poser' && R.etape === 'ouvert') { const e = globe.pour(R, H), [p, q] = v.split(':').map(Number); if (e) { R.rep[e] = { x: p, y: q }; R.pour = null; H.sfx('tap'); } }
    if (a === 'reveler' && R.etape === 'ouvert') {
      H.stop(); H.fond(null); R.etape = 'reveal'; H.sfx('revele'); // un point posé mais pas validé compte quand même
      const pile = PLANS[x.c].pile, l = Object.entries({ ...R.essai, ...R.rep }).map(([id, p]) => ({ id, d: Math.round(distance(versGlobe(x.c, p.x, p.y), x.ou)) })).sort((p, q) => p.d - q.d), rang = [...new Set(l.map(p => p.d))];
      l.forEach(p => H.gagne(p.id, p.d <= pile ? 5 : p.d === rang[0] ? 3 : p.d === rang[1] ? 1 : 0, p.d <= pile ? `à ${enKm(p.d)}, pile dessus !` : `à ${enKm(p.d)}`));
    }
    if (a === 'suivant') avancer(R, H, globe.prep);
  },
  msg(R, H, t, m) {
    if (m.k !== 'lieu' || R.etape !== 'ouvert' || R.rep[t] || ![m.x, m.y].every(v => v >= 0 && v <= 1)) return; const p = { x: +m.x.toFixed(4), y: +m.y.toFixed(4) };
    if (!m.fini) { R.essai[t] = p; return; } R.rep[t] = p; H.sfx('tap'); if (toutes(R, H)) return globe.act(R, H, 'reveler');
    if (!R.vite) { R.vite = 1; if (H.reste() > 30000) H.chrono(30, true); } // la première équipe qui valide presse les autres : trente vraies secondes, quel que soit le rythme de la soirée
  },
  temps(R, H) { globe.act(R, H, 'reveler'); }
};

/* ---------- Chacun son tour ---------- */
/** L'ordre de passage est tiré au sort à chaque tour. L'équipe qui ouvre est une de celles qui ont le moins ouvert depuis le début, et personne ne joue deux fois de suite. */
const ouvertures = {};
const tours = (H, n) => {
  const ids = H.eq().map(e => e.id), out = [];
  for (let t = 0; t < n; t++) {
    let l = melange(ids); const passe = i => ids.length > 1 && i === out[out.length - 1]; l.sort((a, b) => passe(a) - passe(b) || (ouvertures[a] || 0) - (ouvertures[b] || 0));
    l = [l[0], ...melange(l.slice(1))]; ouvertures[l[0]] = (ouvertures[l[0]] || 0) + 1; out.push(...l);
  }
  return out;
};
const suiteTour = (R, H) => { let j = R.i + 1; while (j < R.items.length && !H.team(R.items[j])) j++; return j < R.items.length ? B('suivant', `À suivre : ${H.team(R.items[j]).n}`, 'go', 'next') : B('suivant', 'Fin de l’épreuve', 'go', 'trophy'); };
const avancerTour = (R, H, prep) => { H.stop(); H.fond(null); do R.i++; while (R.i < R.items.length && !H.team(R.items[R.i])); if (R.i >= R.items.length) return H.fin(); prep(R, H); };
const sablier = () => '<div class="mj-ligne"><span>Ils hésitent trop ?</span><button data-a="presser" class="b petit">Lancer un chrono court</button></div>';

// Reprise : l'équipe interrogée s'est trompée, les autres buzzent pour R.vaut points.
const vol = {
  ouvrir(R, H) { R.main = null; if (H.eq().every(e => R.hors.includes(e.id))) return vol.clore(R, H); R.etape = 'ouvert'; H.ouvrir(); H.chrono(12); },
  clore(R, H) { H.stop(); R.main = null; R.etape = 'reveal'; H.sfx('revele'); },
  rater(R, H, id, p) { R.vaut = p; R.hors = [id]; vol.ouvrir(R, H); },
  buzz(R, H, t) { if (R.etape !== 'ouvert' || R.hors.includes(t)) return; R.etape = 'main'; R.main = t; H.sfx('buzz-' + (H.team(t)?.b || 'marimba')); H.chrono(10); },
  scene(R, t, s) { s.tour = null; s.main = R.main; if (!R.main) s.info = `À reprendre au buzzer pour ${pl(R.vaut, 'point')}`; if (t) s.in = { k: 'buzz', main: R.main, ouvert: R.etape === 'ouvert', hors: R.hors.includes(t) }; },
  mj(R, H, o) {
    if (R.etape === 'ouvert') { o.btns = [B('reveler', 'Personne ne reprend', 'go', 'eye')]; o.plus = `<div class="mj-ligne"><span>Main levée ?</span>${H.eq().filter(e => !R.hors.includes(e.id)).map(e => H.puceEq(e, 'donner', e.id, '')).join('')}</div>`; }
    if (R.etape === 'main') { o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${R.vaut}`, 'ok', 'ok')]; o.plus = '<div class="mj-ligne"><button data-a="annuler" class="b petit">Annuler ce buzz</button></div>'; }
  },
  /** Vrai si l'action concernait la reprise. */
  act(R, H, a, v) {
    if (R.etape === 'ouvert') { if (a === 'donner') { R.qui = ''; vol.buzz(R, H, v); } if (a === 'reveler') vol.clore(R, H); return a === 'donner' || a === 'reveler'; }
    if (R.etape !== 'main') return false;
    if (a === 'annuler') { H.stop(); vol.ouvrir(R, H); }
    if (a === 'faux') { H.stop(); H.sfx('faux'); R.hors.push(R.main); vol.ouvrir(R, H); }
    if (a === 'juste') { H.stop(); H.gagne(R.main, R.vaut, 'Reprise au buzzer'); R.main = null; R.etape = 'reveal'; H.sfx('juste'); }
    return true;
  }
};

/* ---------- Pile à temps : le chrono se cache, chacun compte dans sa tête ---------- */
const VISIBLE = 2500, ELAN = 3600, RETARD = 5000, PILE = 100; // en millisecondes : le chrono visible, le décompte, le temps laissé après l'heure, l'écart qui vaut 5 points
const secondes = ms => (ms / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pile = {
  init(R, H, n) { const l = []; while (l.length < n) l.push(...melange([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])); R.items = l.slice(0, n).map(n => ({ n })); pile.prep(R); },
  prep(R) { R.rep = {}; R.res = []; R.depart = 0; R.etape = 'annonce'; },
  scene(R, t, H) {
    const x = R.items[R.i], e = R.etape, s = { pile: { n: x.n, etape: e, t0: R.depart, vue: VISIBLE, eq: H.eq().filter(q => R.rep[q.id]).map(q => ({ id: q.id, t: e === 'reveal' ? R.rep[q.id].t : 0 })) } };
    if (e === 'reveal') { s.res = R.res; s.dit = ''; }
    if (t) s.in = e === 'jeu' && !R.rep[t] ? { k: 'stop', t0: R.depart } : { k: 'attente', t: e === 'jeu' ? 'C’est noté ! On attend les autres équipes.' : e === 'annonce' ? 'Une personne prend le téléphone. Elle appuiera toute seule.' : '' };
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { btns: [], plus: '' }, l = sansTel(H).filter(e => !R.rep[e.id]);
    if (R.etape === 'annonce') o.btns = [B('partir', 'Lancer le décompte', 'go', 'timer')];
    if (R.etape === 'jeu') { o.btns = [B('refaire', 'Recommencer', '', 'undo'), B('reveler', 'Voir les temps', 'go', 'eye')]; o.plus = suiviRep(R, H); if (l.length) o.plus += `<div class="mj-ligne sans-tel"><span>Sans téléphone : touchez quand l’équipe dit « stop »</span>${l.map(e => H.puceEq(e, 'stopper', e.id, '')).join('')}</div>`; }
    if (R.etape === 'reveal') o.btns = [R.i + 1 >= R.items.length ? B('suivant', 'Fin de l’épreuve', 'go', 'trophy') : B('suivant', 'Manche suivante', 'go', 'next')];
    return o;
  },
  noter(R, H, id, at) {
    const d = Math.min(at || Date.now(), Date.now() + 80) - R.depart; if (R.etape !== 'jeu' || R.rep[id] || d < 0) return; R.rep[id] = { t: Math.round(d) }; H.sfx('tap');
    if (H.eq().every(e => R.rep[e.id] || e.cid && !H.enLigne(e))) R.chrono = { ...R.chrono, fin: Math.min(R.chrono.fin, Date.now() + 1200) };
  },
  act(R, H, a, v) {
    const n = R.items[R.i].n * 1000;
    if (a === 'partir' && R.etape === 'annonce') {
      const t = R.depart = Date.now() + ELAN; R.etape = 'jeu'; H.fond(null); R.chrono = { fin: t + n + RETARD, dur: ELAN + n + RETARD, cache: 1 }; // cache : ce chrono-là ne se montre nulle part
      [3000, 2000, 1000].forEach(d => setTimeout(() => { if (H.vivant(R) && R.depart === t && R.etape === 'jeu') H.sfx('bip'); }, ELAN - d)); setTimeout(() => { if (H.vivant(R) && R.depart === t && R.etape === 'jeu') H.sfx('depart'); }, ELAN);
    }
    if (a === 'refaire' && R.etape === 'jeu') { H.stop(); pile.prep(R); R.rem = (R.rem || 0) + 1; }
    if (a === 'stopper') pile.noter(R, H, v);
    if (a === 'reveler' && R.etape === 'jeu') {
      H.stop(); R.etape = 'reveal'; H.sfx('revele');
      const l = Object.entries(R.rep).map(([id, r]) => ({ id, t: r.t, e: Math.abs(r.t - n) })).sort((p, q) => p.e - q.e);
      l.forEach(p => H.gagne(p.id, p.e > l[0].e ? 0 : p.e <= PILE ? 5 : 3, `${secondes(p.t)} s, ${p.e < 5 ? 'pile à temps !' : `${secondes(p.e)} s trop ${p.t < n ? 'tôt' : 'tard'}`}`));
      H.eq().filter(e => !R.rep[e.id]).forEach(e => H.gagne(e.id, 0, 'Pas appuyé'));
    }
    if (a === 'suivant') avancer(R, H, pile.prep);
  },
  /** Partie reprise ailleurs, ou page rechargée : on recommence la manche. */
  repris(R) { if (R.etape === 'jeu') { R.chrono = null; pile.prep(R); R.rem = (R.rem || 0) + 1; } },
  msg(R, H, t, m) { if (m.k === 'stop' && Number.isFinite(m.at)) pile.noter(R, H, t, m.at); },
  temps(R, H) { pile.act(R, H, 'reveler'); }
};

/* ---------- Le Curseur : une cible secrète sur une ligne, un seul indice ---------- */
/** Autour de la cible : [demi-largeur en % de la ligne, points]. */
const ZONES = [[4.5, 4], [10, 3], [16, 2]];
const curseur = {
  init(R, H, n) { R.items = tours(H, n); R.ax = H.tirer('curseur', R.items.length).map(curseur.fiche); curseur.prep(R, H); },
  fiche: x => ({ q: x.q, t: x.t, g: x.g, d: x.d }),
  prep(R) { R.res = []; R.etape = 'pret'; R.x = Math.round(80 + Math.random() * 840) / 10; R.essai = null; R.change = 0; },
  ligne: R => R.ax[R.i % R.ax.length],
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', des = /^les /i.test(n), a = curseur.ligne(R), et = R.etape, moi = t === e, l = { t: a.t, g: a.g, d: a.d, pts: [] }, s = { tour: e, axe: l }, but = { x: R.x, z: ZONES };
    if (et === 'pret') s.dit = moi ? 'Qui donne l’exemple ?' : `${n} ${des ? 'choisissent' : 'choisit'} une personne`;
    if (et === 'indice') s.dit = moi ? 'Un seul exemple, à voix haute' : 'Écoutez bien son exemple…';
    if (et === 'place') { s.dit = 'Où va le curseur ?'; l.pts = [{ id: e, x: R.essai ?? 50 }]; if (!H.team(e)?.cid) l.poser = 1; }
    if (et === 'reveal') { l.but = but; if (R.essai != null) l.pts = [{ id: e, x: R.essai }]; s.res = R.res; s.dit = t ? 'La cible était là' : ''; }
    if (t) s.in = { k: 'attente', t: et === 'reveal' ? '' : moi ? '' : 'On ne souffle pas !' };
    if (moi && et === 'pret') { s.in = { k: 'go', l: 'Voir la cible' }; s.info = 'La personne qui donne l’exemple garde le téléphone pour elle. Les autres ne regardent pas !'; }
    if (moi && et === 'indice') { delete s.axe; s.in = { k: 'cible', axe: { ...l, but }, autre: !R.change }; }
    if (moi && et === 'place') { delete s.axe; s.in = { k: 'curseur', axe: l }; }
    return s;
  },
  mj(R, H) {
    const e = H.team(R.items[R.i]), o = { btns: [], plus: '' }, sans = e && !e.cid, a = curseur.ligne(R);
    if (R.etape === 'pret') o.btns = [B('autre', 'Changer de thème', '', 'next'), B('partir', 'Montrer la cible', 'go', 'eye')];
    if (R.etape === 'indice') { o.btns = [B('autre', 'Changer de thème', '', 'next'), B('cacher', 'L’exemple est donné', 'go', 'ok')]; if (sans) o.plus = `<div class="secret"><small>${ico('eye')} Pour la personne qui donne l’exemple</small>${axe({ t: a.t, g: a.g, d: a.d, pts: [], but: { x: R.x, z: ZONES } }, 'mj')}</div>`; }
    if (R.etape === 'place') o.btns = [B('reveler', 'Révéler', 'go', 'eye')];
    if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  autre(R, H) { const [x] = H.tirer('curseur', 1, true, R.ax.map(a => a.q)); if (!x) return false; H.stop(); H.fond(null); R.ax[R.i % R.ax.length] = curseur.fiche(x); curseur.prep(R); R.change = 1; R.rem = (R.rem || 0) + 1; return true; },
  act(R, H, a, v) {
    const id = R.items[R.i];
    if (a === 'autre' && ['pret', 'indice'].includes(R.etape)) { const vue = R.etape === 'indice'; if (curseur.autre(R, H) && vue) curseur.act(R, H, 'partir'); }
    if (a === 'partir' && R.etape === 'pret') { R.etape = 'indice'; H.chrono(75); H.fond('doux-pensif'); }
    if (a === 'cacher' && R.etape === 'indice') { R.etape = 'place'; H.chrono(50); H.fond('musique-reflexion'); H.sfx('tap'); }
    if (a === 'poser' && R.etape === 'place') R.essai = Math.round(1000 * Math.min(1, Math.max(0, parseFloat(v)))) / 10;
    if (a === 'reveler' && R.etape === 'place') {
      H.stop(); H.fond(null); R.etape = 'reveal'; const d = R.essai == null ? null : Math.abs(R.essai - R.x), p = d == null ? 0 : ZONES.find(z => d <= z[0])?.[1] || 0;
      H.gagne(id, p, d == null ? 'Curseur pas placé' : { 4: 'En plein dans la cible !', 3: 'Tout près', 2: 'Pas loin', 0: 'À côté' }[p]); H.sfx(p ? 'juste' : 'faux');
    }
    if (a === 'suivant') avancerTour(R, H, curseur.prep);
  },
  msg(R, H, t, m) {
    if (t !== R.items[R.i]) return;
    if (m.k === 'go') curseur.act(R, H, 'partir'); if (m.k === 'cache') curseur.act(R, H, 'cacher'); if (m.k === 'autre' && R.etape === 'indice' && !R.change) curseur.act(R, H, 'autre');
    if (m.k === 'curseur' && R.etape === 'place' && m.x >= 0 && m.x <= 1) { curseur.act(R, H, 'poser', String(m.x)); if (m.fini) curseur.act(R, H, 'reveler'); }
  },
  temps(R, H) { curseur.act(R, H, R.etape === 'indice' ? 'cacher' : 'reveler'); }
};

/* ---------- Le Coffre : quatre énigmes, quatre chiffres, la première équipe qui l'ouvre gagne ---------- */
const MATHS = ['suite', 'calcul'], DELAIS = [75, 50, 40], VERROU = 8000; // le temps avant qu'un chiffre soit donné (deux fois), puis avant la fin ; l'attente après un mauvais code
const coffre = {
  /** Un coffre : au plus une énigme de calcul ou de suite, une fois sur deux. Les autres se trouvent en réfléchissant ou en se souvenant, chacune dans une famille différente. */
  init(R, H, n) {
    const l = H.tirer('coffre', 40 * n, false); R.items = Array.from({ length: n }, () => {
      const out = [], prendre = ok => { const i = l.findIndex(x => ok(x) && !out.some(y => y.fam === x.fam)); if (i >= 0) out.push(...l.splice(i, 1)); };
      if (Math.random() < .5) prendre(x => MATHS.includes(x.fam)); for (let t = 0; out.length < 4 && t < 8; t++) prendre(x => !MATHS.includes(x.fam));
      while (out.length < 4 && l.length) out.push(l.shift()); out.forEach(x => marquerVue('coffre', x)); return { l: melange(out).map(({ q, r, e }) => ({ q, r, e })) };
    }); coffre.prep(R);
  },
  prep(R) { Object.assign(R, { res: [], etape: 'annonce', don: [], faux: {}, ouvert: null, debut: 0 }); },
  code: R => R.items[R.i].l.map(x => x.r).join(''),
  scene(R, t, H) {
    const { l } = R.items[R.i], et = R.etape, rev = et === 'reveal', vu = i => rev || R.don.includes(i), s = {};
    if (et === 'annonce') s.dit = 'Quatre énigmes, quatre chiffres';
    else s.cof = { l: l.map((x, i) => ({ q: x.q, r: vu(i) ? x.r : null, e: rev ? x.e : '' })), rev, ouvert: !!R.ouvert, faux: rev ? [] : H.eq().filter(e => R.faux[e.id]).map(e => ({ id: e.id, n: R.faux[e.id].n })) };
    if (rev) { s.res = R.res; if (t) s.dit = R.ouvert === t ? 'Coffre ouvert !' : R.ouvert ? '' : 'Le coffre est resté fermé'; }
    if (t) s.in = et === 'jeu' ? { k: 'coffre', don: l.map((x, i) => vu(i) ? x.r : ''), j: R.faux[t]?.j || 0 } : { k: 'attente', t: rev ? '' : 'Le code se tape ici, sur ce téléphone.' };
    return s;
  },
  mj(R, H) {
    const { l } = R.items[R.i], o = { btns: [], plus: '', sec: R.etape === 'reveal' ? '' : [...coffre.code(R)].join(' – ') };
    if (R.etape === 'annonce') o.btns = [B('partir', 'Afficher les énigmes', 'go', 'eye')];
    if (R.etape === 'jeu') { o.btns = [B('reveler', 'Arrêter là', '', 'eye'), ...(R.don.length < 2 ? [B('donner', 'Donner un chiffre', 'go', 'plus')] : [])]; o.plus = sansTel(H).map(e => `<label class="mj-num" style="--eq:0">Code ${h(deEq(e.n))} <input type="text" inputmode="numeric" maxlength="4" autocomplete="off" data-num="${e.id}"></label>`).join(''); }
    if (R.etape === 'reveal') o.btns = [R.i + 1 >= R.items.length ? B('suivant', 'Fin de l’épreuve', 'go', 'trophy') : B('suivant', 'Coffre suivant', 'go', 'next')];
    if (R.etape === 'annonce') o.plus = `<ol class="solutions">${l.map(x => `<li>${typo(x.q)} <b>${x.r}</b><small>${typo(x.e)}</small></li>`).join('')}</ol>`;
    return o;
  },
  aide(R, H) { const l = [0, 1, 2, 3].filter(i => !R.don.includes(i)); R.don.push(melange(l)[0]); H.sfx('magie'); H.chrono(DELAIS[R.don.length]); },
  essayer(R, H, id, v, tout) {
    if (R.etape !== 'jeu' || !/^\d{4}$/.test(v) || !tout && R.faux[id]?.j > Date.now()) return;
    if (v !== coffre.code(R)) { R.faux[id] = { n: (R.faux[id]?.n || 0) + 1, j: Date.now() + VERROU }; H.sfx('faux'); return; }
    const s = Math.max(1, Math.round((Date.now() - R.debut) / 1000)), m = Math.floor(s / 60); H.stop(); H.fond(null); R.ouvert = id; R.etape = 'reveal'; H.gagne(id, 5 - R.don.length, `Coffre ouvert en ${m ? `${m} min ${String(s % 60).padStart(2, '0')}` : pl(s, 'seconde')}`); H.sfx('tadam');
  },
  act(R, H, a, v) {
    if (a === 'partir' && R.etape === 'annonce') { R.etape = 'jeu'; R.debut = Date.now(); H.chrono(DELAIS[0]); H.fond('musique-suspense'); }
    if (a === 'donner' && R.etape === 'jeu' && R.don.length < 2) coffre.aide(R, H);
    if (a === 'num') { const [id, n] = v.split(':'); if (n.length === 4) { coffre.essayer(R, H, id, n, true); H.maj(); } }
    if (a === 'reveler' && R.etape === 'jeu') { H.stop(); H.fond(null); R.etape = 'reveal'; H.sfx('oooh'); }
    if (a === 'suivant') avancer(R, H, coffre.prep);
  },
  msg(R, H, t, m) { if (m.k === 'coffre') coffre.essayer(R, H, t, String(m.v || '')); },
  temps(R, H) { coffre.act(R, H, R.don.length < 2 ? 'donner' : 'reveler'); }
};

/* ---------- Une question par équipe, à voix haute ---------- */
const GAIN = { qcm: 2, serieux: 2, vf: 2, intrus: 2, plusmoins: 2, drapeaux: 2, pays: 2, ordre: 3 };
const REPRISE = ['qcm', 'serieux', 'intrus', 'drapeaux', 'pays', 'cash'];
const AIDES = { cash: ['Cash', 4], carre: ['Carré', 2], duo: ['Duo', 1] };
/** Les épreuves où l'équipe dit d'abord si elle veut des propositions, avec ses choix. */
const CHOIX_AIDE = { cash: ['cash', 'carre', 'duo'], drapeaux: ['cash', 'carre'], pays: ['cash', 'carre'] };
export const aidesDe = k => (CHOIX_AIDE[k] || []).map(a => [a, `${AIDES[a][0]} : ${pl(AIDES[a][1], 'point')}`]);
export const demandeAide = k => CHOIX_AIDE[k]?.length === 2 ? 'Cash ou carré ?' : 'Cash, carré ou duo ?';
/** Où piocher les questions : un blind test d'un seul genre a sa propre clé. */
const pioche = R => GENRES[R.k] ? R.k : banqueDe(R);
const banqueDe = R => GENRES[R.k] ? 'bte' : R.k === 'depart' ? 'buzz' : R.k === 'cash' ? 'qcm' : R.k === 'juke' ? 'btm' : R.k === 'grille' ? 'echelle' : R.k === 'flou' ? 'images' : R.k === 'fatal' ? 'rafale' : R.k;
const oral = {
  init(R, H, n) {
    R.items = tours(H, n); const b = banqueDe(R), dose = b === 'qcm', eq = H.eq().length;
    if (!dose) R.qs = H.tirer(b, R.items.length).map(x => oral.fiche(R.k, x));
    else { // à chaque tour, toutes les équipes ont le même niveau ; de temps en temps, une histoire improbable s'invite
      const plan = (R.k === 'cash' ? Array(n).fill(3) : H.niveaux(n)).flatMap(v => Array(eq).fill(v)), sur = plan.map(v => R.k === 'qcm' && v > 1 && Math.random() < .2), q = H.tirer(b, plan.filter((_, i) => !sur[i]).length, true, [], plan.filter((_, i) => !sur[i])), s = sur.some(Boolean) ? H.tirer('serieux', sur.filter(Boolean).length, true, [], plan.filter((_, i) => sur[i])) : [];
      R.qs = plan.map((_, i) => sur[i] ? oral.fiche('serieux', s.shift()) : oral.fiche(R.k, q.shift()));
    }
    oral.prep(R, H);
  },
  fiche(k, x) {
    const f = (() => {
      if (k === 'drapeaux' || k === 'pays') { const f = melange(BANQUES[k].filter(y => y.nom !== x.nom && !jumeaux(x.code, y.code))).slice(0, 3).map(y => y.nom), ch = melange([x.nom, ...f]);
        return { q: k === 'pays' ? 'Quel est ce pays ?' : 'À quel pays appartient ce drapeau ?', img: k === 'pays' ? { pays: x.n } : { dr: x.code }, ch, bon: ch.indexOf(x.nom), anec: ANECDOTES[k]?.[x.nom] }; }
      if (k === 'vf') return { th: x.th, q: x.q, ch: ['Vrai', 'Faux'], bon: x.v ? 0 : 1, anec: x.anec };
      if (k === 'ordre') return { th: x.th, q: x.q ? x.consigne : '', l: x.l, mel: melange(x.l), anec: x.anec };
      const ch = melange(x.c); return { th: x.th, niv: k === 'serieux' ? 0 : x.niv, vrai: x.niv, b: k === 'serieux' ? k : undefined, q: x.q, ch, bon: ch.indexOf(x.c[0]), anec: x.anec, titre: x.titre };
    })();
    f.src = x.q; return f;
  },
  prep(R) { R.res = []; R.hors = []; R.main = null; R.mise = 0; R.aide = null; R.etape = R.k === 'pari' ? 'mise' : CHOIX_AIDE[R.k] ? 'aide' : 'question'; },
  q: R => R.qs[R.i % R.qs.length],
  gain: R => R.k === 'pari' ? R.mise : R.aide ? AIDES[R.aide][1] : GAIN[R.k],
  scene(R, t, H) {
    const x = oral.q(R), e = R.items[R.i], n = H.team(e)?.n || '', rev = R.etape === 'reveal', s = { tour: e, lab: `Pour ${n}${x.b ? (R.k === 'serieux' ? '' : ' : Sérieusement ?!') : x.th ? ' : ' + (x.titre && R.etape === 'mise' ? x.titre : THEMES[x.th]) : ''}`, th: x.b || x.th, niv: x.niv, q: x.q, img: x.img };
    if (R.etape === 'mise') { delete s.q; s.dit = `${n}, combien misez-vous ?`; s.info = 'De 1 à 5 points, gagnés ou perdus'; }
    if (R.etape === 'aide') s.info = demandeAide(R.k);
    if (CHOIX_AIDE[R.k]) { if (R.aide === 'carre' || (rev && R.aide !== 'duo')) s.ch = x.ch; if (R.aide === 'duo') s.ch = x.ch.filter((_, i) => i === x.bon || i === (x.bon + 1) % 4); } else if (R.etape !== 'mise') s.ch = x.ch;
    if (x.mel) { s.puces = x.mel.map(v => [v, 0]); s.lu = 1; }
    if (R.etape === 'ouvert' || R.etape === 'main') vol.scene(R, t, s);
    if (rev) { if (x.l) { s.liste = x.l; delete s.puces; } else { s.rep = x.ch[x.bon]; s.bon = s.ch.indexOf(s.rep); } s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const x = oral.q(R), o = { sec: x.l ? x.l.map((v, i) => `${i + 1}. ${h(v)}`).join('<br>') : h(x.ch[x.bon]), petit: !!x.l, anec: x.anec, btns: [], plus: '' };
    if (R.etape === 'mise') { o.sec = ''; o.btns = [1, 2, 3, 4, 5].map(n => B('mise', String(n), 'go', '', n)); }
    if (R.etape === 'aide') o.btns = aidesDe(R.k).map(([k, l]) => B('aide', l, 'go', '', k));
    if (R.etape === 'question') { o.btns = [B('faux', R.k === 'pari' ? `Faux −${R.mise}` : 'Faux', 'no', 'no'), ...(x.l ? [B('juste', '2 bien placés +1', '', '', '1')] : []), B('juste', `${x.l ? 'Parfait' : 'Juste'} +${oral.gain(R)}`, 'ok', 'ok')]; o.plus = R.chrono ? '' : sablier(); }
    vol.mj(R, H, o);
    if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  buzz: vol.buzz,
  act(R, H, a, v) {
    if (vol.act(R, H, a, v)) return; const e = R.items[R.i];
    if (a === 'mise' && R.etape === 'mise') { R.mise = Math.min(5, Math.max(1, +v)); R.etape = 'question'; H.sfx('revele'); }
    if (a === 'aide' && R.etape === 'aide' && CHOIX_AIDE[R.k].includes(v)) { R.aide = v; R.etape = 'question'; H.sfx('revele'); }
    if (a === 'presser') H.chrono(15);
    if (R.etape === 'question' && a === 'juste') { H.stop(); const p = +v || oral.gain(R); H.gagne(e, p, v ? '2 sur 4 bien placés' : R.aide ? AIDES[R.aide][0] : 'Bonne réponse'); R.etape = 'reveal'; H.sfx('juste'); return; }
    if (R.etape === 'question' && a === 'faux') { H.stop(); H.sfx('faux'); H.gagne(e, R.k === 'pari' ? -R.mise : 0, 'Raté'); if (REPRISE.includes(R.k) && R.aide !== 'duo') return vol.rater(R, H, e, 1); R.etape = 'reveal'; }
    if (a === 'suivant') avancerTour(R, H, oral.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); if (R.etape === 'ouvert') vol.clore(R, H); }
};

/* ---------- Un thème au choix parmi trois ---------- */
// Plus une question rapporte, plus elle est difficile, quel que soit le réglage de la partie.
const PALIERS = { carte: [1, 2, 3], quitte: [1, 2, 3, 3], expert: [1, 1, 2, 1, 2, 1, 2, 3, 1, 2, 2, 3, 1, 2, 3, 2, 3, 3, 3, 3] };
const nomTh = (R, x) => R.k === 'juke' ? STYLES[x] : THEMES[x];
const themes = {
  init(R, H, n) { R.items = tours(H, n); R.pris = []; themes.prep(R, H); },
  prep(R, H) { Object.assign(R, { res: [], etape: 'theme', c: 0, v: [], pot: 0, cible: null, choisi: null, qs: [], son: false }); R.l = R.k === 'juke' ? H.styles(3, R.pris) : H.themes(3, R.pris, R.k === 'expert' ? 9 : 4); },
  q: R => R.qs[R.c],
  enjeu: R => R.k === 'carte' ? R.c + 1 : R.k === 'quitte' ? 2 ** R.c : 2,
  joue: R => R.cible || R.items[R.i],
  extrait: R => R.k === 'juke' && R.etape === 'question' ? R.qs[R.c] : null,
  noter(R) { const x = themes.q(R); if (x) marquerVue(R.k === 'juke' ? 'btm' : x.b, x); },
  poser(R, H) { R.etape = 'question'; themes.noter(R); if (R.k === 'juke') { R.son = false; H.extrait('charger', R.qs[R.c]); } H.sfx('revele'); },
  clore(R, H, res) { H.stop(); R.son = false; R.etape = 'fin'; res.forEach(([id, p, txt]) => H.gagne(id, p, txt)); },
  scene(R, t, H) {
    const e = themes.joue(R), n = H.team(e)?.n || '', s = { tour: e, lab: R.choisi ? `${nomTh(R, R.choisi)} : ${n}` : `Au tour ${deEq(n)}` }, x = themes.q(R); if (R.k !== 'juke' && R.choisi) s.th = R.choisi; if (R.k === 'cadeau' && R.etape === 'question') s.niv = x.niv;
    if (R.etape === 'theme') { s.dit = R.k === 'cadeau' ? 'Quel thème allez-vous offrir ?' : R.k === 'juke' ? 'Quelle musique choisissez-vous ?' : 'Quel thème choisissez-vous ?'; s.puces = R.l.map(l => [nomTh(R, l), 0]); }
    if (R.etape === 'rival') { s.big = nomTh(R, R.choisi); s.info = 'À quelle équipe offrez-vous ce thème ?'; }
    if (R.etape === 'pret') { s.dit = 'Qui répond pour l’équipe ?'; s.info = 'Une seule personne, pendant 45 secondes'; }
    if (R.etape === 'question') {
      if (R.k === 'juke') { s.disque = { on: R.son }; s.info = `Extrait ${R.c + 1} sur 3`; const y = R.v.length && R.qs[R.v.length - 1]; if (y) s.prec = [`${y.w} — ${y.a}`, R.v[R.v.length - 1]]; }
      else { s.q = x.q; s.info = R.k === 'cadeau' ? `Un cadeau ${deEq(H.team(R.items[R.i])?.n || '')}` : R.k === 'carte' ? `Question ${R.c + 1} sur 3, pour ${pl(R.c + 1, 'point')}` : `Question à ${pl(2 ** R.c, 'point')}`; }
    }
    if (R.etape === 'jeu') { s.big = String(R.pot); s.info = R.pot > 1 ? 'bonnes réponses' : 'bonne réponse'; s.q = ''; }
    if (R.etape === 'decide') { s.big = pl(R.pot, 'point'); s.info = `On s’arrête, ou on tente ${2 ** R.c} ?`; }
    if (R.etape === 'fin') { s.puces = R.v.map((ok, i) => [R.k === 'juke' ? `${R.qs[i].w} — ${R.qs[i].a}` : R.qs[i].r, ok]); s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' }, x = themes.q(R);
    if (R.etape === 'theme') o.btns = R.l.map(l => B('theme', nomTh(R, l), 'go', '', l));
    if (R.etape === 'rival') o.plus = `<div class="mj-ligne">${H.eq().filter(e => e.id !== R.items[R.i]).map(e => H.puceEq(e, 'rival', e.id, '')).join('')}</div>`;
    if (R.etape === 'pret') o.btns = [B('partir', 'Lancer les 45 secondes', 'go', 'timer')];
    if (R.etape === 'question' && R.k === 'juke') { o.sec = h(`${x.w} — ${x.a}`); if (!R.son) o.btns.push(B('jouer', 'Lancer l’extrait', 'go', 'play')); else o.plus = '<div class="mj-ligne"><button data-a="pause" class="b moyen">Pause</button></div>'; o.btns.push(B('note', 'Rien', 'no', '', '0'), B('note', 'Titre', 'ok', '', '1'), B('note', 'Artiste', 'ok', '', '1'), B('note', 'Les deux +3', 'ok', '', '3')); }
    else if (R.etape === 'question') { o.sec = h(x.r); o.note = x.ch ? `Si l’équipe est bloquée, vous pouvez lire : ${melangeFixe(x)}` : ''; o.anec = x.anec; o.btns = [B('note', 'Faux', 'no', 'no', '0'), B('note', `Juste +${themes.enjeu(R)}`, 'ok', 'ok', '1')]; o.plus = R.chrono ? '' : sablier(); }
    if (R.etape === 'jeu') { o.lire = x.q; o.sec = h(x.r); o.btns = [B('note', 'Faux / passe', 'no', 'no', '0'), B('note', 'Juste +1', 'ok', 'ok', '1')]; }
    if (R.etape === 'decide') o.btns = [B('stop', `On garde ${pl(R.pot, 'point')}`, 'ok', 'ok'), B('encore', `Quitte ou double pour ${2 ** R.c}`, 'go', 'quitte')];
    if (['carte', 'quitte', 'cadeau'].includes(R.k) && ['decide', 'fin'].includes(R.etape) && R.v.length) { const y = R.qs[R.v.length - 1]; o.sec = h(y.r); o.anec = y.anec; }
    if (R.etape === 'fin') o.btns = [suiteTour(R, H)];
    return o;
  },
  act(R, H, a, v) {
    const e = R.items[R.i], n = themes.joue(R);
    if (a === 'theme' && R.etape === 'theme' && R.l.includes(v)) {
      R.choisi = v; R.pris.push(v); R.qs = R.k === 'juke' ? H.duStyle(v, 3) : H.duTheme(v, R.k === 'cadeau' ? H.niveaux(1) : PALIERS[R.k]);
      if (R.k === 'expert') { R.etape = 'pret'; H.sfx('roulement'); return; }
      if (R.k === 'cadeau') { const l = H.eq().filter(x => x.id !== e); if (l.length > 1) { R.etape = 'rival'; H.sfx('revele'); return; } R.cible = l[0]?.id || e; }
      return themes.poser(R, H);
    }
    if (a === 'rival' && R.etape === 'rival' && H.team(v)) { R.cible = v; return themes.poser(R, H); }
    if (a === 'partir' && R.etape === 'pret') { R.etape = 'jeu'; themes.noter(R); H.chrono(45); H.fond('musique-rafale'); }
    if (a === 'presser') H.chrono(15);
    if (a === 'jouer') { R.son = true; H.extrait('jouer'); } if (a === 'pause') { R.son = false; H.extrait('stop'); }
    if (a === 'encore' && R.etape === 'decide') return themes.poser(R, H);
    if (a === 'stop' && R.etape === 'decide') { H.sfx('applaudissements'); return themes.clore(R, H, [[n, R.pot, 'S’arrête à temps']]); }
    if (a === 'note' && R.etape === 'jeu') { R.v.push(+v); R.pot += +v; H.sfx(+v ? 'points' : 'tap'); if (++R.c >= R.qs.length) return themes.temps(R, H); themes.noter(R); return; }
    if (a === 'note' && R.etape === 'question') {
      const ok = +v > 0; R.v.push(ok ? 1 : 0); H.stop();
      if (R.k === 'cadeau') { H.sfx(ok ? 'juste' : 'faux'); return themes.clore(R, H, ok ? [[n, 2, 'Cadeau savouré']] : [[n, 0, 'Raté'], [e, 2, 'Cadeau bien choisi']]); }
      if (R.k === 'quitte') { if (!ok) { H.sfx('trombone'); return themes.clore(R, H, [[n, 0, 'Tout est perdu']]); } R.pot = 2 ** R.c; R.c++; if (R.c >= R.qs.length) { H.sfx('hourra'); return themes.clore(R, H, [[n, R.pot, 'Jusqu’au bout !']]); } H.sfx('juste'); R.etape = 'decide'; return; }
      R.pot += R.k === 'juke' ? +v : ok ? R.c + 1 : 0; if (R.k === 'juke') { H.extrait('stop'); R.son = false; } H.sfx(ok ? 'juste' : 'faux');
      if (++R.c >= R.qs.length) { const b = R.v.filter(Boolean).length; return themes.clore(R, H, [[n, R.pot, `${b} sur ${R.v.length}`]]); }
      R.etape = 'question'; themes.noter(R); if (R.k === 'juke') H.extrait('charger', R.qs[R.c]);
    }
    if (a === 'suivant') avancerTour(R, H, themes.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); if (R.etape === 'jeu') { H.fond(null); themes.clore(R, H, [[R.items[R.i], R.pot, pl(R.pot, 'bonne réponse', 'bonnes réponses')]]); } }
};
const melangeFixe = x => [...x.ch].sort((a, b) => a.localeCompare(b, 'fr')).join(', ');

/* ---------- La Grille : cinq thèmes, quatre niveaux ---------- */
const NIV = [2, 5, 8, 10];
const grille = {
  init(R, H, n) { R.th = H.tirer('echelle', 5, false).map(x => x.q); R.th.forEach(q => marquerVue('echelle', { q })); R.pris = []; R.items = tours(H, n).slice(0, 20); grille.prep(R); },
  prep(R) { R.res = []; R.hors = []; R.main = null; R.etape = 'theme'; R.choix = null; R.lig = null; },
  q: R => R.lig ||= ligneEchelle(R.th[R.choix[0]], NIV[R.choix[1]]),
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Au tour ${deEq(n)}` };
    if (R.etape === 'theme') { s.gril = { th: R.th, ic: R.th.map(categorie), pris: R.pris }; if (t === e) { s.dit = 'À vous !'; delete s.lab; s.in = { k: 'case' }; } }
    else { s.th = categorie(R.th[R.choix[0]]); s.lab = `${R.th[R.choix[0]]}, pour ${pl(R.choix[1] + 1, 'point')}`; s.q = grille.q(R)[0]; }
    if (R.etape === 'ouvert' || R.etape === 'main') vol.scene(R, t, s);
    if (R.etape === 'reveal') { s.rep = grille.q(R)[1]; s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' }; if (R.choix) { o.sec = h(grille.q(R)[1]); o.anec = grille.q(R)[2]; }
    if (R.etape === 'question') { o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${R.choix[1] + 1}`, 'ok', 'ok')]; o.plus = `<div class="mj-ligne"><span>${typo(R.th[R.choix[0]])}, pour ${R.choix[1] + 1}</span><button data-a="rendre" class="b petit">${ico('undo')}<span>Changer de case</span></button></div>${R.chrono ? '' : sablier()}`; }
    vol.mj(R, H, o); if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  buzz: vol.buzz,
  act(R, H, a, v) {
    if (vol.act(R, H, a, v)) return; const e = R.items[R.i];
    if (a === 'rendre' && R.etape === 'question') { H.stop(); R.pris = R.pris.filter(x => x !== R.choix.join('-')); grille.prep(R); H.sfx('tap'); return; } // mauvaise case touchée : elle redevient libre
    if (a === 'case' && R.etape === 'theme' && !R.pris.includes(v)) { R.pris.push(v); R.choix = v.split('-').map(Number); marquerLigne('echelle', grille.q(R)[0]); R.etape = 'question'; H.sfx('revele'); }
    if (a === 'presser') H.chrono(15);
    if (R.etape === 'question' && a === 'juste') { H.stop(); H.gagne(e, R.choix[1] + 1, 'Bonne réponse'); R.etape = 'reveal'; H.sfx('juste'); return; }
    if (R.etape === 'question' && a === 'faux') { H.stop(); H.sfx('faux'); H.gagne(e, 0, 'Raté'); return vol.rater(R, H, e, Math.ceil((R.choix[1] + 1) / 2)); }
    if (a === 'suivant') avancerTour(R, H, grille.prep);
  },
  msg(R, H, t, m) { if (m.k === 'case' && R.etape === 'theme' && t === R.items[R.i] && /^[0-4]-[0-3]$/.test(m.v)) grille.act(R, H, 'case', m.v); }, temps(R, H) { H.sfx('temps'); if (R.etape === 'ouvert') vol.clore(R, H); }
};

/* ---------- Ni oui ni non ---------- */
const nioui = {
  init(R, H, n) { R.items = tours(H, n); nioui.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; R.qs = H.tirer('nioui', 16, false).map(x => x.q); R.c = 0; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Ni oui ni non : ${n}` };
    if (R.etape === 'pret') { s.dit = 'Qui se lance ?'; s.info = '45 secondes sans dire oui ni non'; } if (R.etape === 'jeu') { s.dit = 'Ni oui, ni non !'; }
    if (R.etape === 'fin') { s.dit = R.res[0]?.p === 3 ? 'Bravo !' : 'Perdu !'; s.res = R.res; } return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' };
    if (R.etape === 'pret') o.btns = [B('partir', 'Lancer les 45 secondes', 'go', 'timer')];
    if (R.etape === 'jeu') { o.lire = R.qs[R.c]; o.btns = [B('perdu', 'Il l’a dit !', 'no', 'no'), B('autre', 'Question suivante', 'go', 'next')]; o.plus = '<p class="mj-aide">Posez les questions sans pause. Vous pouvez en inventer ou rebondir sur une réponse. « Ouais », « si », un signe de tête ou un long silence, c’est perdu aussi.</p>'; }
    if (R.etape === 'fin') o.btns = [suiteTour(R, H)];
    return o;
  },
  act(R, H, a) {
    if (a === 'partir' && R.etape === 'pret') { R.etape = 'jeu'; marquerVue('nioui', { q: R.qs[0] }); H.chrono(45); H.fond('musique-reflexion'); }
    if (a === 'autre' && R.etape === 'jeu') { R.c = (R.c + 1) % R.qs.length; marquerVue('nioui', { q: R.qs[R.c] }); }
    if (a === 'perdu' && R.etape === 'jeu') { const t = 45 - Math.ceil(H.reste() / 1000), p = Math.min(2, Math.floor(t / 15)); H.stop(); H.fond(null); H.sfx('trombone'); R.etape = 'fin'; H.gagne(R.items[R.i], p, `A tenu ${t} seconde${t > 1 ? 's' : ''}`); }
    if (a === 'suivant') avancerTour(R, H, nioui.prep);
  },
  msg() {}, temps(R, H) { if (R.etape !== 'jeu') return; H.fond(null); H.sfx('hourra'); R.etape = 'fin'; H.gagne(R.items[R.i], 3, '45 secondes sans faute'); }
};

/* ---------- L'Échelle ---------- */
const echelle = {
  init(R, H, n) { R.items = tours(H, n); R.pris = []; echelle.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'theme'; R.niv = 0; R.haut = null; R.th = H.tirer('echelle', 3, false, R.pris).map(x => x.q); R.hors = []; R.main = null; R.lig = null; },
  q: R => R.lig ||= ligneEchelle(R.choisi, R.niv),
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Au tour ${deEq(n)}` };
    if (R.etape === 'theme') { s.dit = 'Quel thème choisissez-vous ?'; s.puces = R.th.map(x => [x, 0]); }
    if (R.etape === 'niveau') { s.big = R.choisi; s.info = '1 : facile. 10 : très difficile. Le niveau choisi rapporte autant de points.'; }
    if (R.etape !== 'theme') { s.th = categorie(R.choisi); s.ech = { n: R.niv, haut: R.haut, eq: e, cle: `${R.i}.${R.niv}.${R.haut}` }; }
    if (R.niv) { s.lab = `${R.choisi}, niveau ${R.niv}`; s.q = echelle.q(R)[0]; }
    if (R.etape === 'ouvert' || R.etape === 'main') vol.scene(R, t, s);
    if (R.etape === 'reveal') { s.rep = echelle.q(R)[1]; s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' };
    if (R.etape === 'theme') o.btns = R.th.map(x => B('theme', x, 'go', '', x));
    if (R.etape === 'niveau') o.plus = `<div class="echelons">${Array.from({ length: 10 }, (_, i) => `<button data-a="niveau" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`;
    if (R.niv) { o.sec = h(echelle.q(R)[1]); o.anec = echelle.q(R)[2]; }
    if (R.etape === 'question') { o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${R.niv}`, 'ok', 'ok')]; o.plus = R.chrono ? '' : sablier(); }
    vol.mj(R, H, o); if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  buzz: vol.buzz,
  act(R, H, a, v) {
    if (vol.act(R, H, a, v)) return; const e = R.items[R.i];
    if (a === 'theme' && R.etape === 'theme' && R.th.includes(v)) { R.choisi = v; R.pris.push(v); marquerVue('echelle', { q: v }); R.etape = 'niveau'; H.sfx('revele'); }
    if (a === 'niveau' && R.etape === 'niveau' && +v >= 1 && +v <= 10) { R.niv = +v; marquerLigne('echelle', echelle.q(R)[0]); R.etape = 'question'; H.sfx('roulement'); }
    if (a === 'presser') H.chrono(15);
    if (R.etape === 'question' && a === 'juste') { H.stop(); H.gagne(e, R.niv, `Niveau ${R.niv}`); R.haut = true; R.etape = 'reveal'; H.sfx(R.niv >= 8 ? 'hourra' : 'juste'); return; }
    if (R.etape === 'question' && a === 'faux') { H.stop(); H.sfx('faux'); H.gagne(e, 0, `Niveau ${R.niv} raté`); R.haut = false; return vol.rater(R, H, e, Math.ceil(R.niv / 2)); }
    if (a === 'suivant') avancerTour(R, H, echelle.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); if (R.etape === 'ouvert') vol.clore(R, H); }
};

const trouves = (R, n) => R.k === 'fredonne' ? (n > 1 ? 'mélodies trouvées' : 'mélodie trouvée') : n > 1 ? 'mots trouvés' : 'mot trouvé';
const CARTES = { interdit: ['Devinettes', 'Faites deviner le mot sans prononcer les mots interdits.'], mime: ['Mime', 'Mimez, sans parler ni faire de bruit.'], fredonne: ['Mélodie', 'Fredonnez, sans dire les paroles.'] };
const cartes = {
  init(R, H, n) { R.items = tours(H, n); cartes.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; R.nb = 0; R.faits = []; R.cartes = H.tirer(R.k, 14, false); R.c = 0; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', moi = t === e, s = { tour: e, lab: `${CARTES[R.k][0]} : ${n}` };
    if (R.etape === 'pret') { s.dit = moi ? 'Donnez ce téléphone à la personne qui fait deviner' : `${n}, à vous !`; s.info = CARTES[R.k][1]; if (moi) s.in = { k: 'pret' }; }
    if (R.etape === 'jeu') { s.big = String(R.nb); s.info = trouves(R, R.nb); if (moi) { delete s.big; delete s.info; s.in = { k: 'carte', carte: R.cartes[R.c], c: R.c, nb: R.nb }; } }
    if (R.etape === 'fin') { s.big = String(R.nb); s.info = trouves(R, R.nb); s.puces = R.faits; }
    if (t && !s.in) s.in = { k: 'attente', t: '' };
    return s;
  },
  mj(R, H) {
    const c = R.cartes[R.c], o = { btns: [], plus: '' };
    if (R.etape === 'pret') { o.btns = [B('partir', 'Lancer les 60 secondes', 'go', 'timer')]; if (!H.team(R.items[R.i])?.cid) o.plus = '<p class="mj-aide">Cette équipe n’a pas de téléphone : montrez-lui votre écran, la carte s’y affichera.</p>'; }
    if (R.etape === 'jeu') { o.sec = h(c.mot); o.note = c.non ? 'Interdits : ' + c.non.join(', ') : ''; o.btns = [B('passe', 'Passer', '', 'skip'), B('trouve', 'Trouvé +1', 'ok', 'ok')]; }
    if (R.etape === 'fin') { o.btns = [suiteTour(R, H)]; }
    return o;
  },
  act(R, H, a) {
    if (a === 'partir' && R.etape === 'pret') { R.etape = 'jeu'; H.chrono(60); H.fond('musique-rafale'); }
    if ((a === 'trouve' || a === 'passe') && R.etape === 'jeu') { marquerVue(R.k, R.cartes[R.c]); R.faits.push([R.cartes[R.c].mot, a === 'trouve']); if (a === 'trouve') { R.nb++; H.sfx('points'); } else H.sfx('tap'); if (++R.c >= R.cartes.length) { R.cartes.push(...H.tirer(R.k, 8, false, R.cartes.map(x => x.mot))); } }
    if (a === 'suivant') avancerTour(R, H, cartes.prep);
  },
  msg(R, H, t, m) { if (t !== R.items[R.i]) return; if (m.k === 'partir') cartes.act(R, H, 'partir'); if ((m.k === 'trouve' || m.k === 'passe') && m.c === R.c) cartes.act(R, H, m.k); },
  temps(R, H) { if (R.etape !== 'jeu') return; marquerVue(R.k, R.cartes[R.c]); H.fond(null); H.sfx('temps'); R.etape = 'fin'; H.gagne(R.items[R.i], R.nb, `${R.nb} ${trouves(R, R.nb)}`); }
};

const rafale = {
  init(R, H, n) { R.items = tours(H, n); rafale.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; R.nb = 0; R.qs = H.tirer('rafale', 24, false); R.c = 0; R.faits = []; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Rafale : ${n}` };
    if (R.etape === 'pret') { s.dit = `${n}, prêts ?`; s.info = 'Vous avez une minute.'; }
    else { s.big = String(R.nb); s.info = R.nb > 1 ? 'bonnes réponses' : 'bonne réponse'; }
    if (R.etape === 'fin' && R.faits) { const l = R.qs.slice(0, R.c + 1).map((x, i) => [x.q, x.r, R.faits[i] ? 1 : 0]); s.recap = { l: [...l.filter(x => !x[2]), ...l.filter(x => x[2])], t0: R.t0 }; } // les questions du passage, les ratées d'abord
    if (t) s.in = { k: 'attente', t: '' }; return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' }, q = R.qs[R.c];
    if (R.etape === 'pret') o.btns = [B('partir', 'Lancer la minute', 'go', 'timer')];
    if (R.etape === 'jeu') { o.lire = q.q; o.sec = h(q.r); o.btns = [B('passe', 'Faux / passe', 'no', 'no'), B('trouve', 'Juste +1', 'ok', 'ok')]; }
    if (R.etape === 'fin') o.btns = [suiteTour(R, H)];
    return o;
  },
  act(R, H, a) {
    if (a === 'partir' && R.etape === 'pret') { R.etape = 'jeu'; H.chrono(60); H.fond('musique-rafale'); }
    if ((a === 'trouve' || a === 'passe') && R.etape === 'jeu') { marquerVue('rafale', R.qs[R.c]); (R.faits ||= [])[R.c] = a === 'trouve' ? 1 : 0; if (a === 'trouve') { R.nb++; H.sfx('points'); } else H.sfx('tap'); if (++R.c >= R.qs.length) R.qs.push(...H.tirer('rafale', 12, false, R.qs.map(x => x.q))); }
    if (a === 'suivant') avancerTour(R, H, rafale.prep);
  },
  msg() {}, temps(R, H) { if (R.etape !== 'jeu') return; marquerVue('rafale', R.qs[R.c]); H.fond(null); H.sfx('temps'); R.etape = 'fin'; R.t0 = Date.now(); H.gagne(R.items[R.i], R.nb, pl(R.nb, 'bonne réponse', 'bonnes réponses')); }
};

const encheres = {
  init(R, H, n) { R.items = H.tirer('encheres', n); encheres.prep(R); },
  prep(R) { R.res = []; R.etape = 'annonce'; R.eq = null; R.nb = 3; R.ok = []; R.autres = 0; R.rep = {}; },
  offre(R, id, n) { n = Math.round(n); if (n >= 1) R.rep[id] = { v: Math.min(30, n), t: Date.now() }; else delete R.rep[id]; },
  fait: R => R.ok.length + R.autres,
  scene(R, t, H) {
    const x = R.items[R.i], s = { lab: THEMES[x.th], q: x.q[0].toUpperCase() + x.q.slice(1) };
    if (R.etape === 'annonce') { s.info = 'Combien pouvez-vous en citer en 45 secondes ? Offre secrète !'; if (t) s.in = { k: 'nombre', unite: 'réponses', fait: R.rep[t]?.v }; return s; }
    if (R.etape === 'offres') { s.puces = H.eq().filter(e => R.rep[e.id]).sort((a, b) => R.rep[b.id].v - R.rep[a.id].v).map(e => [`${e.n} : ${R.rep[e.id].v}`, e.id === R.eq]); s.info = R.eq ? `L’enchère est pour ${H.team(R.eq)?.n}` : 'Aucune offre'; }
    else { s.tour = R.eq; s.lab = `${H.team(R.eq)?.n}, pari sur ${R.nb}`; s.big = `${encheres.fait(R)} / ${R.nb}`; s.puces = R.ok.map(i => [x.l[i], 1]); }
    if (R.etape === 'fin') s.res = R.res; if (t) s.in = { k: 'attente', t: '' }; return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { btns: [], plus: '' };
    if (R.etape === 'annonce') { o.plus = suiviRep(R, H) + sansTel(H).map(e => `<label class="mj-num" style="--eq:0">${h(e.n)} <input type="number" inputmode="numeric" data-num="${e.id}" value="${R.rep[e.id]?.v ?? ''}"></label>`).join(''); o.btns = [B('devoiler', 'Dévoiler les offres', 'go', 'eye')]; }
    if (R.etape === 'offres') { o.plus = `<div class="mj-ligne"><span>Qui remporte l’enchère ?</span>${H.eq().map(e => H.puceEq(e, 'eq', e.id, R.eq === e.id ? '✓' : '')).join('')}</div><div class="mj-ligne"><span>Avec combien de réponses ?</span><span class="pas"><button data-a="nb" data-v="-1" aria-label="Moins">−</button><b>${R.nb}</b><button data-a="nb" data-v="1" aria-label="Plus">+</button></span></div>`; o.btns = [{ ...B('partir', 'Lancer les 45 secondes', 'go', 'timer'), off: !R.eq }]; }
    if (R.etape === 'jeu' || R.etape === 'fin') o.plus = `<div class="reps">${x.l.map((r, i) => `<button data-a="coche" data-v="${i}" class="${R.ok.includes(i) ? 'on' : ''}">${h(r)}</button>`).join('')}</div>`;
    if (R.etape === 'jeu') { if (x.plus) o.plus += `<p class="mj-aide">Liste non exhaustive : utilisez « Autre réponse valable » si besoin.</p>`; o.btns = [B('temps', 'Arrêter', 'no', 'no'), ...(x.plus ? [B('autre', 'Autre réponse valable', 'ok', 'plus')] : [])]; }
    if (R.etape === 'fin') o.btns = [suite(R)];
    return o;
  },
  act(R, H, a, v) {
    if (a === 'num') { const [id, n] = v.split(':'); encheres.offre(R, id, +n); }
    if (a === 'devoiler' && R.etape === 'annonce') { const l = Object.entries(R.rep).sort((p, q) => q[1].v - p[1].v || p[1].t - q[1].t); if (l.length) { R.eq = l[0][0]; R.nb = l[0][1].v; } R.etape = 'offres'; H.sfx('revele'); }
    if (a === 'eq') { R.eq = v; R.nb = R.rep[v]?.v || R.nb; } if (a === 'nb') R.nb = Math.max(1, Math.min(30, R.nb + +v));
    if (a === 'partir' && R.eq && R.etape === 'offres') { R.etape = 'jeu'; H.chrono(45); H.fond('musique-reflexion'); }
    if (R.etape === 'jeu' && a === 'coche') { const i = +v; if (R.ok.includes(i)) R.ok = R.ok.filter(j => j !== i); else { R.ok.push(i); H.sfx('points'); } }
    if (R.etape === 'jeu' && a === 'autre') { R.autres++; H.sfx('points'); }
    if (R.etape === 'jeu' && encheres.fait(R) >= R.nb) { H.stop(); H.fond(null); R.etape = 'fin'; H.gagne(R.eq, Math.min(10, R.nb), 'Pari tenu'); H.sfx('hourra'); }
    if (a === 'temps') encheres.temps(R, H);
    if (a === 'suivant') avancer(R, H, encheres.prep);
  },
  msg(R, H, t, m) { if (m.k !== 'nombre' || R.etape !== 'annonce' || R.rep[t] || !Number.isFinite(m.v)) return; encheres.offre(R, t, Math.max(1, m.v)); H.sfx('tap'); if (toutes(R, H)) encheres.act(R, H, 'devoiler'); }, temps(R, H) { if (R.etape !== 'jeu') return; H.stop(); H.fond(null); H.sfx('trombone'); R.etape = 'fin'; H.gagne(R.eq, 0, `${encheres.fait(R)} sur ${R.nb}`); H.eq().filter(e => e.id !== R.eq).forEach(e => H.gagne(e.id, 2, 'Profite de l’échec')); }
};

const bac = {
  init(R, H, n) { const l = melange([...BAC.lettres]), c = melange(BAC.categories); R.items = Array.from({ length: n }, (_, i) => ({ l: l[i % l.length], c: c[i % c.length] })); bac.prep(R); },
  prep(R) { R.res = []; R.rep = {}; R.val = {}; R.cont = R.vu = R.prem = null; R.etape = 'lettre'; },
  points: (R, id) => (R.val[id] || []).reduce((n, p) => n + p, 0) + (R.prem === id ? 1 : 0),
  /** La première équipe à avoir rendu une copie complète (rang : l'ordre d'arrivée). Une copie reprise perd sa place. */
  premiere: (R, H) => H.eq().filter(e => R.rep[e.id]?.fini && R.rep[e.id].v.every(m => m.trim())).sort((a, b) => R.rep[a.id].rang - R.rep[b.id].rang)[0]?.id || null,
  /** Tous les téléphones d'une équipe remplissent la même feuille : v est ce qu'elle contient en ce moment. */
  scene(R, t, H) {
    const x = R.items[R.i], et = R.etape, s = { bac: { l: et === 'lettre' ? '?' : x.l, c: x.c } };
    if (et === 'lettre' && t) s.dit = 'Les catégories arrivent, puis la lettre';
    if (et === 'jeu' && t) s.in = { k: 'bac', l: x.l, c: x.c, v: x.c.map((_, j) => R.rep[t]?.v?.[j] || ''), fait: !!R.rep[t]?.fini, prem: bac.premiere(R, H) === t ? 1 : 0 };
    if (et === 'jeu' && !t) { s.bac.ok = H.eq().filter(e => R.rep[e.id]?.fini).sort((a, b) => R.rep[a.id].rang - R.rep[b.id].rang).map(e => e.id); s.bac.prem = bac.premiere(R, H); }
    if (et === 'ramasse') s.dit = t ? 'Vos réponses sont envoyées' : 'On ramasse les copies !';
    if (et === 'corrige' || et === 'reveal') { s.bac.eq = H.eq().map(e => ({ id: e.id, v: x.c.map((_, j) => R.rep[e.id]?.v?.[j] || (e.cid ? '' : 'Sur papier')), p: R.val[e.id] || [], n: bac.points(R, e.id), prem: R.prem === e.id ? 1 : 0 })); if (t) s.dit = et === 'corrige' ? 'On corrige ensemble' : `${pl(bac.points(R, t), 'point')} pour vous`; }
    if (et === 'reveal') { s.res = R.res; s.bac.fini = 1; }
    if (t && !s.in) s.in = { k: 'attente', t: et === 'corrige' ? 'Tout est sur la télé. Une réponse vous paraît fausse ? Dites-le !' : '' }; return s;
  },
  /** Première correction, faite par le jeu : 2 points si l'équipe est la seule à avoir ce mot, 1 si une autre l'a aussi, 0 si la case est vide ou commence par une autre lettre. Le maître du jeu a le dernier mot. */
  noter(R, H, refus = () => false) {
    const x = R.items[R.i], mot = (e, j) => R.rep[e.id]?.v?.[j] || '', bon = (e, j) => !refus(`${e.id}:${j}`) && nettoie(mot(e, j)).replace(/^(l['’]|d['’]|(le|la|les|un|une|des|du) )/, '').startsWith(x.l.toLowerCase());
    H.eq().forEach(e => { R.val[e.id] = x.c.map((_, j) => !bon(e, j) ? 0 : H.eq().some(q => q !== e && bon(q, j) && (egal(mot(e, j), [mot(q, j)]) || egal(mot(q, j), [mot(e, j)]))) ? 1 : 2); });
  },
  mj(R, H) {
    const x = R.items[R.i], o = { btns: [], plus: '' };
    if (R.etape === 'lettre') { o.sec = `Lettre ${x.l}`; o.btns = [B('partir', 'Tirer la lettre', 'go', 'timer')]; if (sansTel(H).length) o.plus = '<p class="mj-aide">Les équipes sans téléphone écrivent sur papier.</p>'; }
    if (R.etape === 'jeu') { o.plus = suiviRep(R, H); o.btns = [B('stop', 'Ramasser les copies', 'go', 'ok')]; }
    if (R.etape === 'corrige') { o.plus = `<div class="copies"><table><tr><th></th>${x.c.map(c => `<th>${h(c)}</th>`).join('')}<th>Total</th></tr>${H.eq().map(e => `<tr><th>${h(e.n)}</th>${x.c.map((_, j) => `<td><button data-a="val" data-v="${e.id}:${j}" class="v${R.val[e.id]?.[j] || 0}"><span>${h(R.rep[e.id]?.v?.[j] || (e.cid ? '—' : 'papier'))}</span><b>${R.val[e.id]?.[j] || 0}</b></button></td>`).join('')}<th>${bac.points(R, e.id)}</th></tr>`).join('')}</table></div><div class="mj-ligne"><span>Première copie complète, +1 point</span>${H.eq().map(e => H.puceEq(e, 'prem', e.id, R.prem === e.id ? '+1' : '')).join('')}</div>`; o.btns = [B('reveler', 'Compter les points', 'go', 'ok')]; }
    if (R.etape === 'reveal') o.btns = [suite(R)];
    return o;
  },
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'partir') { R.etape = 'jeu'; H.sfx('revele'); H.chrono(75); H.fond('musique-rafale'); }
    if (a === 'stop' && R.etape === 'jeu') { H.stop(); H.fond(null); H.sfx('temps'); R.prem = bac.premiere(R, H); R.etape = 'ramasse'; H.apres(1500, () => { if (!H.vivant(R) || R.etape !== 'ramasse') return; R.etape = 'corrige'; bac.noter(R, H); }); } // une seconde et demie, pour que les derniers mots tapés aient le temps d'arriver
    if (a === 'val' && R.etape === 'corrige') { const [id, j] = v.split(':'), l = R.val[id] ||= x.c.map(() => 0); l[j] = l[j] ? l[j] - 1 : 2; H.sfx('tap'); } // 2, puis 1, puis 0, puis de nouveau 2
    if (a === 'prem' && R.etape === 'corrige') { R.prem = R.prem === v ? null : v; H.sfx('tap'); } // pour une équipe qui écrit sur papier, ou pour retirer le bonus
    if (a === 'reveler') { R.etape = 'reveal'; H.eq().forEach(e => { const l = R.val[e.id] || [], u = l.filter(p => p === 2).length, d = l.filter(p => p === 1).length; H.gagne(e.id, bac.points(R, e.id), [u && pl(u, 'réponse unique', 'réponses uniques'), d && `${d} en double`, R.prem === e.id && 'première copie rendue'].filter(Boolean).join(', ') || 'Aucune réponse valable'); }); H.sfx('juste'); }
    if (a === 'suivant') avancer(R, H, bac.prep);
  },
  /** Un téléphone de l'équipe a tapé dans la case j (l : la lettre qu'il avait sous les yeux), ou a rendu ou repris la copie. */
  msg(R, H, t, m) {
    if (m.k !== 'bac' || !['jeu', 'ramasse'].includes(R.etape) || m.l !== R.items[R.i].l) return; const c = R.rep[t] ||= { v: R.items[R.i].c.map(() => ''), fini: false };
    if (Number.isInteger(m.j) && m.j >= 0 && m.j < c.v.length) c.v[m.j] = String(m.x || '').slice(0, 40); if (m.rouvre && R.etape === 'jeu') c.fini = false;
    if (m.fini && !c.fini && R.etape === 'jeu') { c.fini = true; c.rang = R.rang = (R.rang || 0) + 1; H.sfx('connexion'); if (toutesFinies(R, H)) bac.act(R, H, 'stop'); else if (H.reste() > 20000) H.chrono(20); }
  },
  temps(R, H) { bac.act(R, H, 'stop'); }
};
const toutesFinies = (R, H) => H.eq().filter(e => e.cid && (!H.auto() || H.enLigne(e))).every(e => R.rep[e.id]?.fini) && !sansTel(H).length;

const marathon = {
  init(R, H) { R.items = tours(H, 1); marathon.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; const g = H.tirer('marathon', 1)[0]; R.nom = g.q; R.l = lignesMarathon(g); R.l.forEach(x => marquerLigne('marathon', x[0])); R.c = 0; R.v = []; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `${R.nom} : ${n}` };
    if (R.etape === 'pret') { s.dit = 'Qui joue pour l’équipe ?'; s.info = 'Huit questions à la suite, puis huit réponses dans l’ordre.'; }
    if (R.etape === 'lecture') { s.big = `${R.c + 1}`; s.info = 'Retenez les questions, on ne répond pas encore.'; }
    if (R.etape === 'reponse' || R.etape === 'fin') { s.big = `${R.v.filter(Boolean).length} / 8`; s.puces = R.v.map((x, i) => [R.l[i][1], x]); s.info = R.etape === 'reponse' ? `Réponse n° ${Math.min(8, R.v.length + 1)}` : ''; }
    if (R.etape === 'fin') s.res = R.res; if (t) s.in = { k: 'attente', t: '' }; return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' };
    if (R.etape === 'pret') o.btns = [B('partir', 'Commencer la lecture', 'go', 'next')];
    if (R.etape === 'lecture') { o.lire = `${R.c + 1}. ${R.l[R.c][0]}`; o.btns = [B('lue', R.c < 7 ? 'Question lue, suivante' : 'Passer aux réponses', 'go', 'next')]; }
    if (R.etape === 'reponse') { const i = R.v.length; o.lire = `Réponse à la question ${i + 1}`; o.sec = h(R.l[i][1]); o.note = R.l[i][0]; o.btns = [B('note', 'Faux', 'no', 'no', '0'), B('note', 'Juste +2', 'ok', 'ok', '1')]; }
    if (R.etape === 'fin') o.btns = [suiteTour(R, H)];
    return o;
  },
  act(R, H, a, v) {
    if (a === 'partir') { R.etape = 'lecture'; H.fond('musique-reflexion'); }
    if (a === 'lue') { if (R.c < 7) { R.c++; H.sfx('tap'); } else { H.fond(null); R.etape = 'reponse'; H.sfx('roulement'); H.chrono(60); } }
    if (a === 'note' && R.etape === 'reponse') { R.v.push(+v); H.sfx(+v ? 'points' : 'tap'); if (R.v.length === 8) { H.stop(); const n = R.v.filter(Boolean).length; R.etape = 'fin'; H.gagne(R.items[R.i], n * 2 + (n === 8 ? 4 : 0), n === 8 ? 'Sans-faute, bonus de 4 !' : `${n} sur 8`); H.sfx(n === 8 ? 'fanfare' : n >= 5 ? 'applaudissements' : 'oooh'); } }
    if (a === 'suivant') avancerTour(R, H, marathon.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); while (R.v.length < 8) R.v.push(0); const n = R.v.filter(Boolean).length; R.etape = 'fin'; H.gagne(R.items[R.i], n * 2, `${n} sur 8`); }
};

/* ---------- Chantez la suite : une chanson au choix parmi cinq, puis la musique se coupe ---------- */
const CHOIX = 5, ECOUTE = 9; // ECOUTE : la durée d'un extrait, en secondes, avant de choisir
const aTrouver = x => x.n || x.ly.mots.length, donnes = x => x.ly.mots.slice(0, -aTrouver(x)), caches = x => x.ly.mots.slice(-aTrouver(x)); // un mot à trouver, un point
const ligneMj = x => (donnes(x).length ? `<i class="donne">${h(donnes(x).join(' '))}</i> ` : '') + h(caches(x).join(' '));
const chant = {
  init(R, H, n) { R.items = tours(H, n); R.vus = []; chant.prep(R, H); },
  prep(R, H) { Object.assign(R, { res: [], etape: 'charge', l: [], dev: null, x: null, ok: null, son: false, ec: null }); chant.chercher(R, H); },
  /** Le maître du jeu fait écouter le début d'une des chansons proposées, comme à la télé. */
  ecouter(R, H, i) {
    if (R.son || R.ec != null) { const meme = R.ec === i; H.extrait('stop'); R.son = false; R.ec = null; if (meme) return; }
    const x = R.l[i]; if (!x) return; R.ec = i; R.son = true; if (R.dev) R.dev.l = R.dev.l.map(() => 0); H.extrait('charger', x); H.extrait('jouer', null, { de: 0, fin: Math.max(4, Math.min(ECOUTE, x.ly.cut - 1)) });
  },
  /** Les paroles et les extraits viennent d'internet : à chaque place, si une chanson ne répond pas (ou si son extrait n'est pas ouvert dans le pays), on essaie la suivante. */
  chercher(R, H) {
    const j = R.jeton = Math.random(), l = H.chansons(R.vus).slice(0, CHOIX), la = () => H.vivant(R) && R.jeton === j && R.etape === 'charge'; let reste = l.length;
    const partir = () => { if (!la()) return; if (R.l.length < 2) { R.etape = 'panne'; return; } R.vus.push(...R.l.map(x => x.q)); doser(R.l); R.etape = 'theme'; R.dev = { l: R.l.map((_, i) => Date.now() + 700 + i * 1100) }; H.sfx('revele'); };
    const encore = H.chansons([...R.vus, ...l.flat().map(x => x.q)]); // trois autres titres par place, au cas où beaucoup manqueraient
    l.forEach(async (place, k) => { for (const x of [...place, ...encore[k] || []]) { if (R.l.some(z => z.q === x.q)) continue; const [p, son] = await Promise.all([H.paroles(x), H.ecoutable(x)]); if (!la()) return; if (p && son) { R.l.push({ ...x, ly: p }); break; } } if (!--reste) { partir(); H.maj(); } });
    H.apres(10000, partir); // au bout de dix secondes, on joue avec ce qui est arrivé
  },
  extrait: R => R.etape === 'theme' ? R.l[R.ec] || null : R.x && ['annonce', 'chante', 'trou', 'reveal'].includes(R.etape) ? R.x : null,
  jouer(R, H, de = 0) { const x = R.x, j = R.jeton = Math.random(); R.etape = 'chante'; R.son = true; R.t0 = Date.now() - de * 1000; H.stop(); H.extrait('jouer', null, { de, fin: x.ly.cut }); if (!H.auto()) H.apres((x.ly.cut - de + 4) * 1000, () => { if (H.vivant(R) && R.jeton === j) chant.couper(R, H); }); }, // si la télé n'a pas dit qu'elle avait coupé
  /** La musique vient de s'arrêter, juste avant la ligne à retrouver. */
  couper(R, H) { if (R.etape !== 'chante') return; H.extrait('stop'); R.son = false; R.jeton = 0; R.etape = 'trou'; H.chrono(30); },
  butee(R, H) { if (R.etape === 'chante') chant.couper(R, H); else { R.son = false; R.ec = null; } },
  /** L'extrait s'est chargé au second essai : on repart du début, avec les paroles calées. */
  reprise(R, H) { if (R.etape !== 'chante') return false; chant.jouer(R, H); return true; },
  /** Un extrait qui ne se charge pas : une autre chanson prend sa place et l'équipe choisit de nouveau. */
  panne(R, H) { const y = R.x || R.l[R.ec]; R.l = R.l.filter(x => x !== y && x.q !== y?.q); R.x = null; R.ec = null; R.son = false; R.jeton = 0; H.stop(); if (!R.l.length) return chant.prep(R, H); R.etape = 'theme'; R.dev = null; const i = R.i;
    (async () => { for (const x of H.chansons(R.vus).flat().slice(0, 8)) { const [p, son] = await Promise.all([H.paroles(x), H.ecoutable(x)]); if (!H.vivant(R) || R.etape !== 'theme' || R.i !== i) return; if (!p || !son || R.l.some(z => z.q === x.q)) continue; const z = { ...x, ly: p }; z.n = longueurs(p, x.w).reduce((a, c) => Math.abs(c - (y?.n || 5)) < Math.abs(a - (y?.n || 5)) ? c : a); R.l.push(z); R.vus.push(x.q); return H.maj(); } })(); },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', x = R.x, s = { tour: e, lab: x ? `${x.w}, ${x.a}` : `Au tour ${deEq(n)}` };
    if (R.etape === 'charge') s.dit = 'Les chansons arrivent…';
    if (R.etape === 'panne') { s.dit = 'Les chansons ne répondent pas'; s.info = 'Vérifiez la connexion internet'; }
    if (R.etape === 'theme') { s.dit = 'Quelle chanson choisissez-vous ?'; s.ch = R.l.map(y => `${y.w} — ${y.a}`); s.mise = R.l.map(aTrouver); s.rang = true; s.dev = R.dev?.l; s.ec = R.son ? R.ec : null; }
    if (R.etape === 'annonce') { s.lab = `Pour ${n}`; s.big = x.w; s.info = `${x.a} : ${pl(aTrouver(x), 'mot')} à trouver, ${pl(aTrouver(x), 'point')} à gagner`; }
    if (['chante', 'trou', 'reveal'].includes(R.etape)) { const fini = R.etape === 'reveal'; s.kar = { l: x.ly.l, t0: R.t0, on: R.etape === 'chante', mots: fini ? x.ly.mots : [...donnes(x), ...cacher(caches(x).join(' '))], d: donnes(x).length, ok: fini ? R.ok : null }; if (R.etape === 'trou') s.info = `${pl(aTrouver(x), 'mot')} à trouver, ${pl(aTrouver(x), 'point')} à gagner`; if (fini) s.res = R.res; }
    if (t && R.etape !== 'reveal') { // les téléphones disent quoi faire, jamais les paroles
      const m = t === e; if (R.etape === 'chante') s.dit = 'Tout le monde chante !'; if (R.etape === 'annonce') { s.dit = m ? 'C’est parti !' : `Au tour ${deEq(n)}`; delete s.big; }
      s.in = { k: 'attente', t: R.etape === 'theme' ? (m ? 'Dites votre choix au maître du jeu' : 'Les chansons sont sur la télé') : R.etape === 'trou' ? (m ? 'Concertez-vous, puis chantez la suite à voix haute' : 'Vous connaissez la suite ? Gardez-la pour vous !') : R.etape === 'chante' ? 'Les paroles sont sur la télé' : '' };
    }
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' }, x = R.x, L = (a, b) => `<div class="mj-ligne"><button data-a="${a}" class="b petit">${b}</button></div>`;
    if (R.etape === 'charge') o.plus = L('autres', 'Réessayer');
    if (R.etape === 'panne') o.btns = [B('finir', 'Passer cette épreuve', '', 'skip'), B('autres', 'Réessayer', 'go', 'undo')];
    if (R.etape === 'theme') { o.lire = `${H.team(R.items[R.i])?.n || ''}, quelle chanson choisissez-vous ?`; o.plus = `<ul class="chansons">${R.l.map((y, i) => { const on = R.son && R.ec === i; return `<li><button data-a="ecouter" data-v="${i}" class="b ${on ? 'on' : ''}" aria-pressed="${on}">${ico(on ? 'pause' : 'play')}<span>${on ? 'Stop' : 'Extrait'}</span></button><button data-a="chanson" data-v="${i}" class="b go"><span><b>${h(y.w)}</b><small>${h(y.a)}</small></span><em class="mise">${aTrouver(y)} mots<i>+${aTrouver(y)}</i></em></button></li>`; }).join('')}</ul><div class="mj-ligne"><button data-a="autres" class="b">${ico('undo')}<span>Aucune ne leur va : 5 autres chansons</span></button></div>`; }
    if (['annonce', 'chante'].includes(R.etape)) { o.sec = ligneMj(x); o.petit = true; o.plus = L('recommencer', 'Reprendre au début'); }
    if (R.etape === 'trou') { o.sec = ligneMj(x); o.note = `${donnes(x).length ? 'Le début est écrit sur la télé. ' : ''}Il faut les ${aTrouver(x)} mots qui manquent, dans l’ordre. Une petite différence qui s’entend à peine, ça passe.`; o.btns = [B('faux', 'Raté', 'no', 'no'), B('juste', `Juste +${aTrouver(x)}`, 'ok', 'ok')]; o.plus = L('reecouter', 'Repasser les dernières secondes'); }
    if (R.etape === 'reveal') { o.sec = ligneMj(x); o.btns = [suiteTour(R, H)]; }
    return o;
  },
  act(R, H, a, v) {
    if (a === 'finir' && R.etape === 'panne') return H.fin();
    if (a === 'autres' && ['charge', 'panne', 'theme'].includes(R.etape)) { H.stop(); H.extrait('stop'); return chant.prep(R, H); }
    if (a === 'ecouter' && R.etape === 'theme') return chant.ecouter(R, H, +v);
    if (a === 'chanson' && R.etape === 'theme' && R.l[+v]) {
      R.x = R.l[+v]; marquerVue('paroles', R.x); if (STYLES[R.x.s]) marquerVue('btm', { q: R.x.q }); // la même chanson ne revient pas dans un blind test
      R.etape = 'annonce'; H.extrait('stop'); R.son = false; R.ec = null; const j = R.jeton = Math.random(); H.stop(); H.extrait('charger', R.x); H.sfx('revele');
      if (!H.auto()) H.apres(2600, () => { if (H.vivant(R) && R.jeton === j) chant.jouer(R, H); }); return;
    }
    if (a === 'recommencer' && ['annonce', 'chante'].includes(R.etape)) return chant.jouer(R, H);
    if (a === 'reecouter' && R.etape === 'trou') return chant.jouer(R, H, Math.max(0, R.x.ly.cut - 9));
    if (a === 'couper') return chant.couper(R, H);
    if ((a === 'juste' || a === 'faux') && R.etape === 'trou') { // tout le monde entend la vraie suite, avec les mots qui se remplissent
      const ok = a === 'juste', j = R.jeton = Math.random(), { cut, fin } = R.x.ly; H.stop(); H.sfx(a); H.gagne(R.items[R.i], ok ? aTrouver(R.x) : 0, ok ? 'Paroles retrouvées' : 'Raté'); R.ok = ok; R.etape = 'reveal';
      H.apres(1300, () => { if (!H.vivant(R) || R.jeton !== j || R.etape !== 'reveal') return; R.son = true; H.extrait('jouer', null, { de: Math.max(0, cut - .2), fin }); });
    }
    if (a === 'suivant') { R.jeton = 0; R.son = false; H.extrait('stop'); avancerTour(R, H, chant.prep); }
  },
  msg() {}, temps(R, H) { H.sfx('temps'); }
};

/** La catégorie « Blind tests » du catalogue. */
export const BLINDS = ['btm', 'bte', 'btfilm', 'btserie', 'btanime', 'btdisney', 'juke', 'paroles'];
/** « 1 question », « 3 questions » : l'unité d'une épreuve, accordée. */
export const enMots = (k, n) => { const [m, ...r] = EPREUVES[k].u.split(' '), seul = m === 'rébus' ? m : m.replace(/[sx]$/, ''); return [n < 2 || m === 'rébus' ? seul : /[sx]$/.test(m) ? m : m + 's', ...r].join(' '); };
/** Une épreuve au hasard, absente du programme tant qu'il en reste. Les huit blind tests comptent moitié moins, sinon ils sortiraient trop souvent. */
export const auHasard = (prises, ok = () => true) => { const l = Object.keys(EPREUVES).filter(ok), libres = l.filter(k => !prises.includes(k)), c = (libres.length ? libres : l).flatMap(k => BLINDS.includes(k) ? [k] : [k, k]); return c[Math.floor(Math.random() * c.length)]; };
/** Modes de réponse, affichés dans le programme, le catalogue et l'annonce de chaque épreuve : [icône, nom, explication]. */
export const MODES = {
  theme: ['theme', 'Thème au choix', 'Une équipe choisit son thème parmi plusieurs, puis répond à voix haute.'],
  chant: ['paroles', 'À vous de chanter', 'Une équipe choisit sa chanson, puis chante la suite à voix haute.'],
  tour: ['mega', 'Chacun son tour', 'Le maître du jeu s’adresse à une seule équipe, qui répond à voix haute.'],
  mixte: ['anagrammes', 'Tour, puis reprise', 'Une question par équipe, à voix haute. Si elle rate, les autres peuvent reprendre au buzzer.'],
  buzz: ['buzz', 'Au buzzer', 'La première équipe qui buzze répond à voix haute.'],
  offre: ['encheres', 'Offre secrète, puis un tour', 'Chaque équipe tape son offre en silence, puis la gagnante répond seule à voix haute.'],
  ecrit: ['tel', 'Réponse écrite', 'Toutes les équipes écrivent en même temps, en silence, sur leur téléphone.'],
  ensemble: ['tel', 'Toutes en même temps', 'Toutes les équipes jouent en même temps, chacune sur son téléphone.'],
  carte: ['lieu', 'Un point sur la carte', 'Toutes les équipes placent un point sur la carte de leur téléphone, en même temps.']
};
/** Les épreuves où une personne fait deviner à son équipe : il faut être au moins deux par équipe. */
export const enEquipe = k => ['interdit', 'mime', 'fredonne', 'curseur'].includes(k);
export const mode = k => { const m = EPREUVES[k].m; return m === themes || m === grille || m === echelle ? 'theme' : m === chant ? 'chant' : m === encheres ? 'offre' : m === buzzer || m === face ? 'buzz' : m === fatal ? 'tour' : m === pile || m === coffre ? 'ensemble' : m === globe ? 'carte' : REPRISE.includes(k) ? 'mixte' : EPREUVES[k].tour ? 'tour' : 'ecrit'; };

/** Ce qui part vers les téléphones et la télé : le maître du jeu est seul à voir les questions et les réponses. La télé y ajoute ensuite les images et les questions à propositions (tele, dans hote.js). */
export function publique(s) {
  s = { ...s };
  for (const k of ['q', 'ind', 'ch', 'lu', 'gros', 'puces', 'liste', 'rep', 'note', 'bon', 'emo', 'mot', 'img', 'map', 'pre', 'disque', 'niv', 'recap', 'kar', 'dev', 'rang', 'cof', 'cart', 'ec', 'range', 'prec']) delete s[k];
  if (!s.tour) { delete s.lab; delete s.th; } if (s.in?.k === 'buzz') delete s.ech;
  return s;
}
/* ---------- Question signalée ---------- */
/** La question en cours, pour la retirer du jeu : { b : banque, id, q, r } ; null s'il n'y en a pas à l'écran. */
export function courante(R) {
  const m = EPREUVES[R.k].m, t = R.etape, b = m === oral && oral.q(R).b || banqueDe(R), x = R.items[R.i], o = (id, q, r, ba = b) => id ? { b: ba, id, q, r: r && r !== q ? r : '' } : null, deux = l => l ? o(l[0], l[0], l[1]) : null;
  if (m === buzzer) return o(x.src, x.m ? x.m.o ? `${x.m.o} : ${x.m.w} — ${x.m.a}` : x.rep : x.src.replace(/;/g, ', '), x.m ? '' : x.rep);
  if (m === globe) return o(x.src, x.q);
  if (m === prix) return o(x.src, x.src, euros(x.n));
  if (m === saisie) return o(x.q, x.q, `${x.n} ${x.unite || ''}`.trim());
  if (m === oral) { const y = oral.q(R); return t === 'mise' ? null : o(y.src, y.img || y.l ? `${y.q} (${y.img ? y.src : y.l.join(', ')})` : y.q, y.img || y.l ? '' : y.ch[y.bon]); }
  if (m === themes) { const y = themes.q(R); return y && (t === 'question' || t === 'jeu') ? R.k === 'juke' ? o(y.q, `${y.w} — ${y.a}`) : o(y.q, y.q, y.r, y.b) : null; }
  if (m === chant) return R.x && t !== 'panne' ? o(R.x.q, `${R.x.w} — ${R.x.a}`) : null;
  if (m === grille) return R.choix ? deux(grille.q(R)) : null;
  if (m === echelle) return R.niv ? deux(echelle.q(R)) : null;
  if (m === nioui) return t === 'jeu' ? o(R.qs[R.c], R.qs[R.c]) : null;
  if (m === cartes) return t === 'jeu' ? o(R.cartes[R.c].mot, R.cartes[R.c].mot) : null;
  if (m === rafale || m === fatal) return t === 'jeu' ? deux([R.qs[R.c].q, R.qs[R.c].r]) : null;
  if (m === encheres) return o(x.q, x.q);
  if (m === curseur) { const y = curseur.ligne(R); return o(y.q, `${y.t} : ${y.g} → ${y.d}`); }
  if (m === marathon) return t === 'lecture' ? deux(R.l[R.c]) : t === 'reponse' ? deux(R.l[R.v.length]) : null;
  return null;
}
/** Remplace la question en cours par une autre, si personne n'a encore marqué dessus. Vrai si c'est fait. */
export function remplacer(R, H) {
  const m = EPREUVES[R.k].m, t = R.etape, b = banqueDe(R); if (t === 'reveal' || t === 'fin' || m === marathon || m === bac || m === face || m === pile || m === coffre) return false; if (m === curseur) return curseur.autre(R, H);
  const niv = m === oral ? oral.q(R).vrai : m === buzzer ? R.items[R.i].niv : 0, autre = (deja = []) => H.tirer(pioche(R), 1, true, deja, niv && ['qcm', 'buzz'].includes(b) ? [niv] : null)[0];
  if (m === cartes) { const y = autre(R.cartes.map(c => c.mot)); if (y) R.cartes[R.c] = y; return !!y; }
  if (m === rafale || m === fatal) { const y = autre(R.qs.map(q => q.q)); if (y) R.qs[R.c] = y; return !!y; }
  if (m === nioui) { const y = autre(R.qs); if (y) R.qs[R.c] = y.q; return !!y; }
  if (m === encheres && t === 'jeu') { H.fond(null); }
  if (m === chant) { H.stop(); H.extrait('stop'); chant.prep(R, H); return true; }
  if (m === themes) {
    const y = (R.k === 'juke' ? H.duStyle(R.choisi, 60) : H.duTheme(R.choisi, Array(60).fill(themes.q(R).niv || 2))).find(z => !R.qs.some(q => q.q === z.q)); if (!y) { if (R.k !== 'expert' || R.c + 1 >= R.qs.length) return false; R.qs.splice(R.c, 1); themes.noter(R); return true; }
    if (t === 'question') H.stop(); if (R.k === 'juke') { H.extrait('stop'); R.son = false; }
    R.qs[R.c] = y; themes.noter(R); if (R.k === 'juke') H.extrait('charger', y); return true;
  }
  H.stop(); if (m === saisie || m === globe || m === prix) H.fond(null);
  if (m === grille) { grille.prep(R); return true; } // la case est brûlée, l'équipe en choisit une autre
  if (m === echelle) { echelle.prep(R, H); return true; }
  if (R.k === 'duel') { const [x] = R.items.splice(R.i, 1); if (!R.items[R.i]) H.fin(); else { if (x.neuf) R.items[R.i].neuf = true; buzzer.prep(R, H); } return true; }
  const y = autre(); if (!y) return false;
  if (m === buzzer) { if (R.items[R.i].m) H.extrait('stop'); R.items[R.i] = buzzer.fiche(R.k, y); }
  else if (m === oral) R.qs[R.i % R.qs.length] = oral.fiche(R.k, y);
  else R.items[R.i] = m === saisie || m === globe || m === prix ? m.fiche(y) : y;
  m.prep(R, H); return true;
}
/* ---------- Une seule voix à la fois ---------- */
// Dit à tous les écrans qui a la parole : une équipe, celle qui buzzera, ou personne (réponses écrites).
export function parole(R) {
  if (R.carton) return { k: 'carton', id: R.carton };
  const m = EPREUVES[R.k].m, t = R.etape;
  if (m === face) return null; if (m === fatal) return t === 'jeu' ? { k: 'eq', id: R.eq } : null; if (m === pile || m === coffre) return t === 'jeu' ? { k: m === pile ? 'stop' : 'code' } : null; if (t === 'main') return { k: 'eq', id: R.main };
  if (t === 'ouvert' && m.buzz) return { k: 'buzz' }; if (m === chant && !['theme', 'trou'].includes(t)) return null;
  if (['reveal', 'fin', 'offres', 'lettre'].includes(t)) return null;
  if (EPREUVES[R.k].tour) return t === 'lecture' ? { k: 'mj' } : { k: 'eq', id: R.cible || R.items[R.i] };
  if (m === encheres && t === 'jeu') return { k: 'eq', id: R.eq };
  return { k: m === globe ? (R.vite ? 'vite' : 'point') : t === 'lire' || t === 'corrige' ? 'mj' : 'ecrit' };
}
/** Une équipe a parlé sans avoir la main : au buzzer, elle est aussi hors jeu pour cette question. */
export function carton(R, H, id) {
  const m = EPREUVES[R.k].m; if (!m.buzz || !['ouvert', 'main'].includes(R.etape) || R.main === id || R.hors.includes(id)) return;
  R.hors.push(id); if (R.etape === 'ouvert' && H.eq().every(e => R.hors.includes(e.id))) m.act(R, H, R.items[R.i].ind && R.nb < 5 ? 'indice' : 'reveler');
}
/** Une autre équipe peut-elle répondre après une erreur ? [oui ou non, la règle en une phrase] ; null quand toutes les équipes jouent en même temps. */
export function regleReprise(k, aide) {
  const m = EPREUVES[k].m, un = 'La première qui buzze répond, pour 1 point.';
  if ([saisie, globe, prix, bac, pile, coffre].includes(m)) return null;
  if (m === face) return [1, 'Si le premier se trompe, son adversaire peut répondre.'];
  if (k === 'duel') return [1, 'Une deuxième équipe peut buzzer. Après deux erreurs, on donne la réponse.'];
  if (k === 'indices') return [1, 'Les autres équipes peuvent buzzer. Celle qui s’est trompée rejoue au prochain indice.'];
  if (m === buzzer) return [1, 'Les autres équipes peuvent buzzer. Celle qui s’est trompée ne joue plus sur cette question.'];
  if (k === 'cash') return aide === 'duo' ? [0, 'En duo, une erreur et on passe à la suite.'] : aide ? [1, un] : [1, 'En cash et en carré, la première qui buzze répond pour 1 point. En duo, non.'];
  if (REPRISE.includes(k)) return [1, un];
  if (m === grille || m === echelle) return [1, 'La première qui buzze répond, pour la moitié des points.'];
  if (k === 'cadeau') return [0, 'Si l’équipe se trompe, les 2 points vont à celle qui a offert le thème.'];
  if (m === encheres) return [0, 'Si l’équipe rate son pari, chaque autre équipe gagne 2 points.'];
  if (m === fatal) return [0, 'L’équipe garde la main jusqu’à une bonne réponse ou la fin de son chrono.'];
  return [0, m === chant || m === oral || m === themes ? 'Une erreur, et on passe à la suite.' : 'Une seule équipe joue à la fois.'];
}
/** Le même rappel pendant le jeu, avec les équipes qui peuvent encore répondre. */
export function reprise(R, H) {
  if (R.k === 'depart' || ['reveal', 'fin', 'mise', 'theme', 'niveau', 'charge', 'panne', 'duo', 'roue'].includes(R.etape)) return null;
  const x = regleReprise(R.face ? 'face' : R.k, R.aide); if (!x) return null; if (!x[0] || !R.hors?.length || !['ouvert', 'main'].includes(R.etape)) return x;
  const l = H.eq().filter(e => e.id !== R.main && !R.hors.includes(e.id) && (!R.duel || R.duel.includes(e.id))).map(e => e.n), fin = R.k === 'duel' && R.etape === 'main';
  return l.length && !fin ? [1, `${R.etape === 'main' ? 'En cas d’erreur, il restera' : 'Peuvent encore buzzer :'} ${liste(l)}.`] : R.k === 'indices' && R.nb < 5 ? [1, 'Si c’est faux, l’indice suivant arrive et tout le monde peut de nouveau buzzer.'] : [0, 'Plus personne ne peut répondre après cette équipe.'];
}
/** Ce que le maître du jeu doit faire maintenant, en une phrase. */
export const aFaire = (R, H) => { const t = consigneMj(R, H); return t && t.replace(/(^|[.!?] )(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase()); };
const equipe = n => !n ? 'l’équipe' : /équipe/i.test(n) ? n : `l’équipe ${n}`;
function consigneMj(R, H) {
  const m = EPREUVES[R.k].m, t = R.etape, x = R.items[R.i], n = equipe(H.team(t === 'main' ? R.main : m === encheres || m === fatal ? R.eq : x)?.n);
  if (m === fatal) return { pret: `${n} commence. Lisez les questions à la suite. À chaque bonne réponse, tout s’arrête et c’est vous qui lancez le chrono suivant.`, jeu: `${n} répond. Si c’est juste, son chrono s’arrête. Sinon, lisez-lui la question suivante.`, relais: `Bonne réponse, le chrono est arrêté. Laissez à ${n} le temps de se préparer, puis lancez son chrono.`, pause: `Le chrono attend. C’est à ${n} de répondre.`, perdu: 'Son chrono est à zéro. Si la réponse est tombée juste avant, vous pouvez rendre trois secondes.', fin: 'La dernière équipe encore en jeu gagne. Revoyez les questions ratées, puis passez à la suite.' }[t];
  if (m === pile) return { annonce: `Annoncez le temps à atteindre : ${x.n} secondes. Dans chaque équipe, une seule personne prend le téléphone. Puis lancez le décompte.`, jeu: 'On compte dans sa tête, en silence. Les temps s’affichent quand tout le monde a appuyé.', reveal: 'La plus proche gagne la manche. Passez à la suite quand vous voulez.' }[t];
  if (m === curseur) { const sans = !H.team(x)?.cid; return { pret: `${n} choisit la personne qui donnera l’exemple. Annoncez le thème et les deux bouts de la ligne. ${sans ? 'La cible s’affichera sur votre écran : montrez-la à elle seule.' : 'Elle seule regarde le téléphone de l’équipe.'}`, indice: `Elle cite un seul exemple à voix haute, à la hauteur de la cible, sans chiffre et sans parler de gauche ni de droite.${sans ? ' Ensuite, cachez la cible.' : ''}`, place: `${n} se met d’accord et place le curseur ${sans ? '. Touchez la ligne à l’endroit choisi.' : 'sur son téléphone. La personne qui a donné l’exemple ne dit plus rien.'}`.replace(' .', '.'), reveal: 'Plus le curseur est près du centre de la cible, plus il rapporte.' }[t]; }
  if (m === coffre) return { annonce: 'Quatre énigmes vont s’afficher. Chaque réponse est un chiffre, et les quatre chiffres dans l’ordre font le code.', jeu: `${H.tele() ? 'Les énigmes sont sur la télé.' : 'Touchez « Montrer à tous » et tournez l’écran vers les équipes.'} Quand le chrono arrive à zéro, un chiffre est donné, deux fois au maximum.`, reveal: R.ouvert ? 'Coffre ouvert ! Relisez les réponses ensemble.' : 'Personne n’a trouvé. Relisez les réponses ensemble.' }[t];
  if (R.defi && (m === face || t === 'reveal')) return { duo: `Duel demandé par ${equipe(H.team(R.defi.de)?.n)}, contre ${equipe(H.team(R.defi.a)?.n)}, sur « ${EPREUVES[R.defi.jeu].nom} ». Chaque équipe envoie une personne${R.defi.p ? ` (en face, c’est ${R.defi.p})` : ''}, puis lancez la question.`, reveal: R.face.qui ? `Duel gagné par ${equipe(H.team(R.face.qui)?.n)}.` : 'Personne n’a trouvé.', fin: 'Revenez au classement pour continuer la partie.' }[t];
  if (m === face) return { duo: `Chaque équipe désigne une personne : ${liste(R.duel.map(i => H.team(i)?.n))}. Puis tirez l’épreuve au sort.`, roue: `C’est tombé sur « ${EPREUVES[R.face.jeu]?.nom} » : ${(COURT[R.face.jeu] || '').replace(/ \?$/, '')}. Les deux champions prennent leur téléphone.`, fin: R.res.length ? `${H.team(R.face.qui)?.n} : duel gagné !` : 'Personne n’a trouvé, personne ne marque.' }[t];
  if (R.face && t === 'reveal') return R.face.qui ? `Manche pour ${equipe(H.team(R.face.qui)?.n)}.` : 'Personne ne marque cette manche.';
  if (t === 'main') return `${R.k === 'btm' && !R.face ? `Écoutez la réponse de ${n}, puis touchez ce qui est juste.` : `Écoutez la réponse de ${n}, puis touchez Juste ou Faux.`}`;
  if (R.k === 'depart' && t === 'reveal') return R.res.length ? `C’est gagné pour ${equipe(H.team(R.res[0].id)?.n)} !` : 'Personne n’a trouvé : on repart avec une autre question.';
  if (R.k === 'depart') return 'Lisez la question. Seules les équipes à égalité peuvent buzzer, et la première bonne réponse gagne la partie.';
  if (t === 'fin' && m === rafale) return 'Revoyez les réponses ensemble, les ratées d’abord. Passez à la suite quand vous voulez.';
  if (t === 'reveal' || t === 'fin') return 'Les points sont comptés. Passez à la suite quand vous voulez.';
  const montre = H.tele() ? 'L’image est sur la télé.' : 'Touchez « Montrer à tous » et tournez l’écran vers les équipes.';
  if (t === 'ouvert' && m !== buzzer && m.buzz) return 'Raté ! Les autres équipes peuvent buzzer pour reprendre la question.';
  if (m === oral) return { mise: `Annoncez le sujet. ${n} mise de 1 à 5 points.`, aide: x && oral.q(R).img ? `${montre} ${n} choisit : cash, sans aide, ou carré, avec quatre pays proposés.` : `Lisez la question sans les propositions. ${n} choisit cash, carré ou duo.`, question: x && oral.q(R).img ? R.aide === 'cash' ? `${n} donne le nom du pays, sans aide.` : `Lisez les quatre pays. Seule ${n} répond.` : R.k === 'cash' ? (R.aide === 'cash' ? `${n} répond sans aide.` : `Lisez les propositions affichées. ${n} répond.`) : R.k === 'vf' ? `Lisez l’affirmation. ${n} répond « vrai » ou « faux ».` : R.k === 'ordre' ? `Lisez les quatre éléments. ${n} donne son ordre à voix haute.` : `Lisez la question et les propositions. Seule ${n} répond.` }[t];
  if (m === themes) { const c = R.cible && equipe(H.team(R.cible)?.n); return { theme: R.k === 'cadeau' ? `Lisez les trois thèmes. ${n} choisit le pire pour une équipe adverse.` : `Lisez les trois ${R.k === 'juke' ? 'styles' : 'thèmes'}. ${n} en choisit un.`, rival: `${n} désigne l’équipe qui reçoit le cadeau.`, pret: `${n} désigne la personne qui répond. Lisez ensuite les questions à la suite, sans pause.`, jeu: 'Lisez la question, touchez Juste ou Faux, et la suivante arrive aussitôt.', decide: `Demandez à ${n} : vous gardez vos points, ou vous continuez ?`, question: R.k === 'juke' ? `Lancez l’extrait. ${n} donne le titre et l’artiste.` : `Lisez la question. Seule ${c || n} répond.` }[t]; }
  if (m === chant) return { charge: 'Les cinq chansons arrivent dans quelques secondes.', panne: 'Les paroles viennent d’internet et elles n’arrivent pas. Réessayez, ou passez cette épreuve.', theme: `Annoncez les chansons. « Extrait » en fait écouter quelques secondes. Touchez ensuite celle que choisit ${n}.`, annonce: 'La musique part toute seule.', chante: 'On chante avec la télé ! La musique va se couper toute seule.', trou: `${n} chante la suite, ou la dit. Les autres équipes ne soufflent pas.` }[t];
  if (m === grille) return t === 'theme' ? `${n} touche sa case sur son téléphone. Vous pouvez aussi la toucher ici.` : `Lisez la question. Seule ${n} répond.`;
  if (m === nioui) return t === 'pret' ? `${n} choisit une personne. Elle devra tenir 45 secondes.` : 'Posez vite les questions. À la première erreur, touchez « Il l’a dit ! ».';
  if (m === buzzer) return x.ch ? `${x.neuf ? 'Nouvelle série : annoncez d’abord les trois cases. ' : ''}Lisez « ${x.q} » et attendez qu’une équipe buzze.` : x.m ? (R.son ? 'Écoutez : la musique s’arrête dès qu’une équipe buzze.' : 'Montez le son et lancez l’extrait.') : R.flou && x.img.logo ? 'Le zoom recule tout seul. La première équipe qui reconnaît la marque buzze.' : R.flou ? 'L’image devient nette toute seule. La première équipe qui la reconnaît buzze.' : x.ind ? 'Lisez l’indice. Si personne ne buzze, donnez le suivant.' : x.img ? 'Tout le monde regarde la télé. La première équipe qui reconnaît l’image buzze.' : x.emo || x.mot ? (H.tele() ? 'C’est affiché sur la télé. La première équipe qui trouve buzze.' : montre) : x.puces ? 'Lisez les quatre mots et attendez qu’une équipe buzze.' : 'Lisez à voix haute et attendez qu’une équipe buzze.';
  if (m === globe) return 'Lisez la question. Chaque équipe place son point sur son téléphone.';
  if (m === prix) return `${montre} Annoncez l’objet : « ${x.q} ». Chaque équipe tape son prix en secret sur son téléphone.`;
  if (m === saisie) return t === 'lire' ? 'Lisez la question à voix haute, puis lancez les réponses.' : 'Attendez les réponses sur les téléphones. Tout s’arrête à la fin du temps.';
  if (m === echelle) return { theme: `Lisez les trois thèmes. ${n} en choisit un.`, niveau: `${n} choisit un niveau de 1 à 10.`, question: `Lisez la question. Seule ${n} répond.` }[t];
  if (m === cartes) return t === 'pret' ? `Une personne de ${n} fait deviner. Lancez quand elle est prête.` : 'Touchez « Trouvé » à chaque bonne réponse, ici ou sur le téléphone de l’équipe.';
  if (m === rafale) return t === 'pret' ? `${n} se prépare. Lisez ensuite les questions à la suite, sans pause.` : 'Lisez la question, touchez Juste ou Faux, et la suivante arrive aussitôt.';
  if (m === encheres) return { annonce: 'Lisez le sujet. Chaque équipe tape son offre en secret.', offres: `Vérifiez l’enchère, puis lancez le temps pour ${n}.`, jeu: `Touchez chaque bonne réponse citée par ${n}.` }[t];
  if (m === bac) return { lettre: 'Lisez les cinq catégories, elles sont aussi sur la télé. Puis tirez la lettre.', jeu: 'Les équipes écrivent. À la fin du temps, tout ce qui est tapé compte, même sans validation.', ramasse: 'Les copies arrivent…', corrige: 'Lisez les réponses, tout le monde les voit sur la télé. Touchez une case pour changer ses points : 2, 1 ou 0.' }[t];
  if (m === marathon) return { pret: `Une personne de ${n} joue seule. Commencez la lecture.`, lecture: 'Lisez la question. On ne répond pas encore !', reponse: 'Écoutez les réponses dans l’ordre et jugez-les une par une.' }[t];
  return '';
}
/* ---------- Catalogue ----------  n : quantité par défaut ; u : unité ; m : minutes par unité ; tour : multiplié par le nombre d'équipes */
const insecable = t => t.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');
const E = (nom, m, coul, court, regle, n, u, min, tour) => ({ nom, m, coul, court, regle: regle.map(insecable), n, u, min, tour });
export const EPREUVES = {
  qcm: E('Le Grand Départ', oral, 'bleu', 'Une question par équipe, avec quatre réponses possibles', ['Chaque équipe a droit à ses propres questions, avec quatre réponses possibles.', 'Parlez-en entre vous, puis donnez votre réponse à voix haute. Si elle est bonne, vous gagnez 2 points. Les questions sont de plus en plus dures.', 'Si vous vous trompez, les autres équipes peuvent buzzer pour répondre à votre place et prendre 1 point.'], 2, 'questions', .8, true),
  buzz: E('Buzz Éclair', buzzer, 'jaune', 'Des questions de culture générale, la plus rapide répond', ['On pose une question à tout le monde. Dès que vous avez la réponse, buzzez.', 'Attendez d’avoir la parole pour répondre. Une bonne réponse rapporte 2 points.', 'Si vous vous trompez, vous ne pouvez plus répondre à cette question et les autres équipes peuvent buzzer.'], 10, 'questions', .5),
  echelle: E('L’Échelle', echelle, 'vert', 'Vous choisissez la difficulté de votre question, de 1 à 10', ['À votre tour, choisissez un thème parmi les trois proposés, puis un niveau de 1 à 10. Le 1 est très facile, le 10 est vraiment dur.', 'Une bonne réponse rapporte autant de points que le niveau : au niveau 6, vous gagnez 6 points.', 'Si vous vous trompez, vous ne perdez rien, mais les autres équipes peuvent buzzer pour gagner la moitié des points.'], 2, 'tours', 1.2, true),
  fatal: E('Dernier Chrono', fatal, 'turquoise', 'Une minute chacun, et la dernière équipe encore en jeu gagne', ['Chaque équipe a son propre chrono de 60 secondes. Il ne tourne que pendant son tour.', 'Une question très courte arrive. Si vous répondez juste, votre chrono s’arrête. L’équipe suivante se prépare, et le maître du jeu lance le sien. Si vous vous trompez ou si vous passez, il continue de tourner et vous avez une autre question.', 'À zéro, vous êtes éliminés. La dernière équipe encore en jeu gagne 6 points. À partir de trois équipes, l’avant-dernière en gagne 3.'], 1, 'manche', 1.6),
  face: E('Le Duel', face, 'violet', 'Un joueur contre un autre, sur une épreuve tirée au sort', ['Deux équipes s’affrontent, et chacune envoie une seule personne. Les autres regardent, sans souffler.', 'La roulette choisit l’épreuve : blind test, emojis, image floue, anagramme… Le premier qui buzze répond. S’il se trompe, son adversaire peut répondre.', 'Le premier qui gagne deux manches remporte le duel et rapporte 4 points à son équipe. À une manche partout, on continue jusqu’à ce que l’un des deux l’emporte.'], 1, 'tour', 2.2),
  duel: E('Dans quelle case ?', buzzer, 'rose', 'Fromage, commune, ou les deux ? À vous de classer', ['On annonce trois cases, par exemple « fromage », « commune » ou « les deux ». Elles restent les mêmes jusqu’à la fin. Ensuite, on lit des noms un par un.', 'Buzzez dès que vous savez dans quelle case va le nom. Chaque bonne réponse rapporte 1 point.', 'Si vous vous trompez, une autre équipe peut buzzer. Après deux erreurs, on donne la réponse.'], 10, 'noms', .35),
  vf: E('Vrai ou Faux', oral, 'orange', 'Une affirmation étonnante : on y croit ou pas ?', ['On lit à chaque équipe une affirmation un peu étonnante.', 'Décidez ensemble si elle est vraie ou fausse, puis répondez à voix haute.', 'Si vous avez raison, vous gagnez 2 points. Si vous avez tort, vous ne perdez rien.'], 2, 'affirmations', .5, true),
  btm: E('Blind Test Musique', buzzer, 'violet', 'Reconnaissez des chansons de tous les styles et de toutes les époques', ['On passe un extrait de chanson. Buzzez dès que vous le reconnaissez : la musique s’arrête et vous répondez.', 'Le titre ou l’artiste rapporte 1 point. Si vous donnez les deux, vous gagnez 3 points.', 'Vous n’avez droit qu’à un essai par extrait. Si vous vous trompez, la musique reprend pour les autres.'], 10, 'extraits', .7),
  bte: E('Blind Test Écran', buzzer, 'rouge', 'Musiques de films, de séries, de Disney, d’animes et de jeux vidéo', ['On passe la musique d’un film, d’une série, d’un Disney, d’un anime ou d’un jeu vidéo.', 'Buzzez et dites de quelle œuvre elle vient. On ne vous demande pas le titre du morceau.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, la musique reprend pour les autres.'], 10, 'extraits', .7),
  btfilm: E('Blind Test Films', buzzer, 'orange', 'Rien que des musiques de films', ['On passe la musique d’un film. Rien que des films, dans cette épreuve.', 'Buzzez et dites de quel film elle vient. On ne vous demande pas le titre du morceau.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, la musique reprend pour les autres.'], 8, 'extraits', .7),
  btserie: E('Blind Test Séries', buzzer, 'turquoise', 'Rien que des génériques et des musiques de séries', ['On passe le générique ou une musique d’une série. Rien que des séries, dans cette épreuve.', 'Buzzez et dites de quelle série elle vient. On ne vous demande pas le titre du morceau.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, la musique reprend pour les autres.'], 8, 'extraits', .7),
  btanime: E('Blind Test Animes', buzzer, 'rose', 'Des génériques d’animes, en japonais ou en français', ['On passe le générique ou une musique d’un anime, en japonais ou en français.', 'Buzzez et dites de quel anime elle vient. On ne vous demande pas le titre du morceau.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, la musique reprend pour les autres.'], 8, 'extraits', .7),
  btdisney: E('Blind Test Disney', buzzer, 'bleu', 'Les chansons de Disney et Pixar, et les séries de Disney Channel', ['On passe une chanson d’un Disney, d’un Pixar, ou d’un film ou d’une série de Disney Channel.', 'Buzzez et dites de quelle œuvre elle vient. On ne vous demande pas le titre du morceau.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, la musique reprend pour les autres.'], 8, 'extraits', .7),
  images: { ...E('Arrêt sur image', buzzer, 'turquoise', 'Un film, une star, un lieu… une image s’affiche sur la télé, à vous de la reconnaître', ['Une image s’affiche sur la télé : un film, une série, un anime, un jeu vidéo, un lieu, un tableau, un animal, un plat ou une célébrité.', 'Ne buzzez que si vous savez : l’image disparaît dès qu’une équipe buzze. Une bonne réponse rapporte 2 points.', 'Si l’équipe se trompe, l’image revient pour les autres, qui peuvent buzzer à leur tour.'], 8, 'images', .5), ecran: true },
  logos: { ...E('Quelle marque ?', buzzer, 'orange', 'Un logo vu de tout près, puis de plus en plus loin : plus vous buzzez tôt, plus vous gagnez', ['La télé montre un petit bout de logo, en très gros. Puis l’image recule petit à petit, jusqu’à montrer le logo entier.', 'Buzzez dès que vous reconnaissez la marque. Au début, elle vaut 5 points, et elle en perd un toutes les trois ou quatre secondes.', 'Quand une équipe buzze, l’image se fige. Si elle se trompe, elle ne joue plus sur ce logo, et ça repart pour les autres.'], 8, 'images', .8), ecran: true },
  flou: { ...E('L’Image cachée', buzzer, 'violet', 'Une photo toute floue devient nette petit à petit, plus vous buzzez tôt, plus vous gagnez', ['Une image très floue s’affiche sur la télé et devient nette petit à petit. C’est un film, une série, un jeu vidéo, un lieu, un tableau, un animal, un plat ou une célébrité.', 'Buzzez dès que vous la reconnaissez. Au début, elle vaut 5 points, et elle en perd un toutes les trois ou quatre secondes.', 'Quand une équipe buzze, l’image se fige. Si elle se trompe, elle ne joue plus sur cette image, et ça repart pour les autres.'], 6, 'images', .8), ecran: true },
  lieu: E('Où est-ce ?', globe, 'vert', 'Un lieu à placer sur la carte, l’équipe la plus proche gagne', ['On vous donne le nom d’un lieu. À vous de le placer sur une carte du monde, d’Europe ou de France.', 'Touchez la carte sur votre téléphone : elle grossit, et vous pouvez corriger votre point. Validez quand vous êtes d’accord.', 'Dès qu’une équipe valide, il reste 30 secondes aux autres. L’équipe la plus proche gagne 3 points, la deuxième 1 point. Si vous tombez pile dessus, vous gagnez 5 points.'], 5, 'lieux', 1.2),
  serieux: E('Sérieusement ?!', oral, 'rose', 'Des histoires incroyables, et pourtant vraies', ['On pose à chaque équipe une question sur une histoire vraie, mais difficile à croire. Il y a quatre réponses possibles.', 'Personne n’est censé savoir : discutez, éliminez, tentez. Une bonne réponse rapporte 2 points.', 'Si vous vous trompez, les autres équipes peuvent buzzer pour prendre 1 point. On vous raconte ensuite toute l’histoire.'], 2, 'histoires', .9, true),
  prix: { ...E('C’est combien ?', prix, 'jaune', 'Un objet s’affiche, l’équipe la plus proche du vrai prix gagne la manche', ['La télé montre un objet : un paquet de pain de mie, un mascara, une console, une voiture, une folie vendue aux enchères… Il faut deviner son prix en euros.', 'On cherche le prix demandé par la marque elle-même, l’année indiquée. Si c’est le prix d’un magasin, son nom est écrit à côté.', 'Mettez-vous d’accord à voix basse et tapez votre prix sur le téléphone. Vous avez 40 secondes, et personne ne voit ce que vous écrivez.', 'Le vrai prix s’affiche ensuite. L’équipe la plus proche gagne la manche et 3 points, ou 5 points si elle tombe pile dessus, à 1 % près ou à 5 centimes près.'], 6, 'objets', 1.05), ecran: true },
  nombre: E('Au Pif', saisie, 'turquoise', 'La réponse est un nombre, approchez-vous le plus possible', ['La réponse à chaque question est un nombre. Mettez-vous d’accord et tapez votre estimation sur le téléphone, sans la dire tout haut.', 'L’équipe la plus proche gagne 3 points, la deuxième 1 point.', 'Si vous tombez exactement sur le bon nombre, vous gagnez 5 points.'], 6, 'questions', .9),
  indices: E('Qui suis-je ?', buzzer, 'bleu', 'Cinq indices pour trouver un personnage, un lieu ou un objet', ['Il faut trouver qui ou quoi se cache derrière cinq indices. Le premier est difficile, le dernier est facile.', 'Avec un seul indice, la bonne réponse vaut 5 points. Elle perd 1 point à chaque indice de plus.', 'Vous avez un essai par indice. Si vous vous trompez, attendez l’indice suivant et vous pourrez de nouveau buzzer.'], 5, 'énigmes', 1.3),
  emoji: E('Emojis en vrac', buzzer, 'jaune', 'Un film, une chanson ou une expression écrits en emojis', ['On vous montre une suite d’emojis. Ils représentent un film, une série, une chanson, un livre ou une expression.', 'Buzzez dès que vous avez trouvé : les emojis se cachent pendant que vous répondez. Une bonne réponse rapporte 2 points.', 'Si vous vous trompez, ils reviennent et les autres équipes peuvent buzzer.'], 8, 'rébus', .5),
  ordre: E('Remets de l’ordre', oral, 'vert', 'Quatre éléments à remettre dans le bon ordre', ['On lit quatre éléments à votre équipe, avec la façon de les classer : du plus ancien au plus récent, par exemple.', 'Mettez-vous d’accord et donnez votre ordre à voix haute. Vous pouvez demander qu’on relise la liste.', 'Si tout est dans l’ordre, vous gagnez 3 points. Avec deux éléments à la bonne place, vous gagnez 1 point.'], 1, 'séries', 1.3, true),
  intrus: E('L’Intrus', oral, 'rose', 'Quatre propositions, une seule est l’intrus', ['On pose une question à votre équipe, avec quatre propositions. Par exemple « Quelle ville n’est pas une capitale ? Rome, Madrid, Milan, Berlin » : l’intrus est Milan.', 'C’est la question qui décide. Un mot différent des autres pour une autre raison ne compte pas.', 'Dites laquelle est l’intrus. Si c’est la bonne, vous gagnez 2 points.', 'Si vous vous trompez, les autres équipes peuvent buzzer pour prendre 1 point.'], 2, 'questions', .8, true),
  encheres: E('Qui dit mieux ?', encheres, 'orange', 'Combien de réponses pouvez-vous citer en 45 secondes ?', ['On annonce un sujet, par exemple « des fruits ». Chaque équipe tape en secret combien elle pense pouvoir en citer.', 'L’équipe qui annonce le plus grand nombre a 45 secondes pour y arriver, à voix haute. En cas d’égalité, c’est la première à avoir répondu qui joue.', 'Si elle y arrive, elle gagne autant de points que le nombre annoncé, avec un maximum de 10. Sinon, chaque autre équipe gagne 2 points.'], 3, 'enchères', 2),
  interdit: E('Mots interdits', cartes, 'rouge', 'Faites deviner un mot sans dire les plus évidents', ['Une personne prend le téléphone et fait deviner des mots à son équipe, en parlant.', 'Sous chaque mot, il y a une liste de mots qu’elle n’a pas le droit de dire. Si elle en dit un, on passe à la carte suivante.', 'Vous avez 60 secondes. Chaque mot trouvé rapporte 1 point, et vous pouvez passer autant de fois que vous voulez.'], 1, 'tours', 1.7, true),
  mime: E('Mime Time', cartes, 'turquoise', 'Faites deviner des mots simples, sans parler', ['Une personne prend le téléphone et mime les mots qui s’affichent. Seule son équipe cherche.', 'Elle n’a pas le droit de parler ni de faire de bruit.', 'Vous avez 60 secondes. Chaque mot trouvé rapporte 1 point, et vous pouvez passer si c’est trop dur.'], 1, 'tours', 1.7, true),
  fredonne: E('Fredonne', cartes, 'violet', 'Faites deviner une chanson sans chanter les paroles', ['Une personne fredonne ou siffle les airs qui s’affichent sur le téléphone. Seule son équipe cherche.', 'Elle n’a pas le droit de chanter les paroles. Le titre suffit, pas besoin de l’artiste.', 'Vous avez 60 secondes. Chaque air trouvé rapporte 1 point, et vous pouvez passer si vous ne le connaissez pas.'], 1, 'tours', 1.7, true),
  repliques: E('Culte !', buzzer, 'rouge', 'D’où vient cette phrase célèbre ?', ['On lit une phrase célèbre. Elle vient d’un film, d’une série, d’un livre, d’une publicité ou de l’histoire.', 'Buzzez et dites d’où elle vient, ou qui l’a dite si c’est un personnage historique.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, les autres équipes peuvent buzzer.'], 8, 'répliques', .5),
  pari: E('Le Pari', oral, 'vert', 'Pariez vos points avant d’entendre la question', ['On vous annonce seulement le sujet de la question. Selon ce que vous en savez, pariez entre 1 et 5 points.', 'On lit ensuite la question, avec quatre réponses possibles.', 'Si vous répondez bien, vous gagnez ce que vous avez parié. Sinon, on le retire de votre score.'], 1, 'paris', 1, true),
  rafale: E('La Rafale', rafale, 'orange', 'Le plus de bonnes réponses possible en une minute', ['Une équipe joue à la fois. Pendant une minute, on lui pose des questions très courtes.', 'Tout le monde dans l’équipe peut répondre. Si vous ne savez pas, dites « je passe » et on enchaîne.', 'Chaque bonne réponse rapporte 1 point. Une erreur ne coûte rien.', 'À la fin du passage, on revoit toutes les questions avec leurs réponses.'], 1, 'tours', 1.6, true),
  drapeaux: E('Drapeaux', oral, 'bleu', 'À quel pays appartient ce drapeau ?', ['On montre un drapeau à votre équipe. Dites d’abord si vous le prenez en cash ou en carré.', 'En cash, vous donnez le pays sans aide, pour 4 points. En carré, on vous propose quatre pays et ça vaut 2 points.', 'Si vous vous trompez, les autres équipes peuvent buzzer pour prendre 1 point.'], 2, 'drapeaux', .6, true),
  pays: E('Silhouettes', oral, 'turquoise', 'Reconnaissez un pays à sa forme', ['On montre la forme d’un pays à votre équipe. Dites d’abord si vous la prenez en cash ou en carré.', 'En cash, vous donnez le pays sans aide, pour 4 points. En carré, on vous propose quatre pays et ça vaut 2 points.', 'Si vous vous trompez, les autres équipes peuvent buzzer pour prendre 1 point.'], 2, 'silhouettes', .6, true),
  voyelles: E('Voyelles volées', buzzer, 'orange', 'Retrouvez un nom dont on a enlevé les voyelles', ['On vous montre un nom ou un titre dont on a enlevé toutes les voyelles. TTNC, par exemple, c’est Titanic. Les lettres arrivent une par une.', 'Buzzez dès que vous l’avez reconnu, même avant la fin : les lettres se cachent pendant que vous répondez. Une bonne réponse rapporte 2 points.', 'Si vous vous trompez, elles reviennent et les autres équipes peuvent buzzer.'], 8, 'mots', .4),
  anagrammes: E('Lettres en vrac', buzzer, 'vert', 'Retrouvez un mot dont les lettres sont mélangées', ['On vous montre un mot dont les lettres ont été mélangées, et on vous dit de quoi il s’agit : un animal, un pays…', 'Buzzez dès que vous avez retrouvé le mot : les lettres se cachent pendant que vous répondez. Une bonne réponse rapporte 2 points.', 'Si vous vous trompez, elles reviennent et les autres équipes peuvent buzzer.'], 6, 'mots', .5),
  commun: E('Point commun', buzzer, 'violet', 'Quatre mots : qu’est-ce qui les relie ?', ['On lit quatre mots qui ont quelque chose en commun. Par exemple « Paris, Rome, Madrid, Berlin » : ce sont des capitales, et « des villes » compte aussi.', 'Buzzez et dites ce qui les relie. Une bonne réponse rapporte 2 points.', 'Votre réponse est vraie pour les quatre ? Elle compte, même si ce n’est pas celle qu’on attendait. Il faut juste être plus précis que « des mots », « des gens » ou « des choses ».'], 6, 'séries', .5),
  phrase: E('Finis ma phrase', buzzer, 'jaune', 'Des proverbes, des slogans et des citations à terminer', ['On lit le début d’un proverbe, d’un slogan ou d’une phrase connue. À vous de donner la suite.', 'Buzzez pour répondre. Un petit mot de travers, ce n’est pas grave.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, les autres équipes peuvent buzzer.'], 8, 'phrases', .4),
  traduit: E('Traduit de travers', buzzer, 'rose', 'Des titres anglais traduits mot à mot en français', ['On a traduit mot à mot un titre anglais de chanson, de film, de série ou de jeu vidéo. « Cercle de feu », par exemple, c’est « Ring of Fire ».', 'Buzzez et donnez le vrai titre. Son nom français compte aussi, s’il en a un.', 'Une bonne réponse rapporte 2 points. Si vous vous trompez, les autres équipes peuvent buzzer.'], 8, 'titres', .4),
  plusmoins: E('Le Match', oral, 'bleu', 'Deux candidats : lequel est le plus grand, le plus vieux… ?', ['On compare deux choses et on demande à votre équipe laquelle est la plus grande, la plus ancienne ou la plus rapide.', 'Parlez-en entre vous, puis répondez à voix haute.', 'Si vous avez raison, vous gagnez 2 points. Si vous avez tort, vous ne perdez rien.'], 2, 'matchs', .5, true),
  bac: E('Petit Bac Express', bac, 'rose', 'Une lettre, cinq catégories, comme à l’école', ['On tire une lettre. Trouvez un mot qui commence par cette lettre dans chacune des cinq catégories, et tapez-les sur le téléphone.', 'Tous les téléphones de l’équipe remplissent la même feuille : ce que l’un écrit, les autres le voient et peuvent le corriger. Dès qu’une équipe a terminé, il reste 20 secondes aux autres.', 'On corrige ensemble sur la télé. Une réponse que personne d’autre n’a donnée rapporte 2 points. Si deux équipes ont la même, c’est 1 point chacune. Et 1 point bonus pour la première équipe qui rend une copie complète.'], 2, 'lettres', 3),
  cash: E('Cash, carré ou duo', oral, 'turquoise', 'Moins vous demandez d’aide, plus vous gagnez de points', ['On vous lit une question sans les réponses. Elle est difficile, alors dites ensuite si vous la prenez en cash, en carré ou en duo.', 'En cash, vous répondez sans aide pour 4 points. En carré, on vous lit quatre réponses et ça vaut 2 points. En duo, il n’en reste que deux et ça vaut 1 point.', 'Si vous vous trompez en cash ou en carré, les autres équipes peuvent buzzer pour prendre 1 point.'], 2, 'questions', 1, true),
  carte: E('À la carte', themes, 'rose', 'Vous choisissez un thème, on vous pose trois questions dessus', ['On vous propose trois thèmes. Choisissez celui que vous préférez.', 'On vous pose trois questions sur ce thème, de plus en plus dures. La première vaut 1 point, la deuxième 2 et la troisième 3.', 'Vous pouvez en discuter entre vous. Une erreur ne coûte rien, on passe à la question suivante.'], 1, 'thèmes', 1.8, true),
  quitte: E('Quitte ou double', themes, 'violet', 'À chaque bonne réponse, vous pouvez doubler ou vous arrêter', ['Choisissez un thème parmi trois. La première question vaut 1 point.', 'Après chaque bonne réponse, vous avez le choix : prendre vos points et vous arrêter, ou tenter une question plus difficile pour doubler. Vous pouvez monter à 2, 4, puis 8 points.', 'Si vous vous trompez, vous repartez avec zéro pour cette épreuve. Les points des autres épreuves ne bougent pas.'], 1, 'thèmes', 2, true),
  cadeau: E('Cadeau empoisonné', themes, 'rouge', 'Donnez à une autre équipe le thème qu’elle va détester', ['On vous propose trois thèmes. Choisissez-en un et donnez-le à l’équipe de votre choix, de préférence celle que ça embête le plus.', 'L’équipe qui le reçoit doit répondre à une question dessus.', 'Si elle trouve, elle gagne 2 points. Si elle se trompe, c’est vous qui les gagnez.'], 1, 'cadeaux', 1, true),
  expert: E('L’Expert', themes, 'jaune', 'Une personne répond seule, sur le thème choisi par son équipe', ['Votre équipe choisit un thème parmi trois, puis la personne qui s’y connaît le mieux.', 'Cette personne répond seule pendant 45 secondes. Les autres n’ont pas le droit de souffler.', 'Chaque bonne réponse rapporte 1 point. Si elle ne sait pas, elle dit « je passe ».'], 1, 'thèmes', 1.8, true),
  juke: E('Le Juke-box', themes, 'violet', 'Vous choisissez un style de musique, on vous passe trois extraits', ['On vous propose trois styles de musique. Choisissez celui que vous connaissez le mieux.', 'On vous passe trois extraits, rien que pour vous. Pas besoin de buzzer.', 'Pour chaque extrait, le titre ou l’artiste rapporte 1 point. Si vous donnez les deux, vous gagnez 3 points.'], 1, 'styles', 2.2, true),
  paroles: { ...E('Chantez la suite', chant, 'rose', 'La musique se coupe : à vous de retrouver la suite des paroles', ['Cinq chansons s’affichent sur la télé, et le maître du jeu peut en faire écouter un petit bout. Chacune indique combien de mots il faudra trouver, de 3 à 8. À votre tour, choisissez la vôtre.', 'La chanson passe avec ses paroles à l’écran, puis la musique se coupe. Chantez la suite : le début de la phrase peut être donné, et chaque tiret est une lettre.', 'Si vous avez tous les mots, vous gagnez 1 point par mot trouvé : 3 mots, 3 points ; 8 mots, 8 points. Si vous vous trompez, personne ne peut reprendre la main.'], 1, 'chanson', 1.8, true), ecran: true },
  grille: E('La Grille', grille, 'bleu', 'Vous choisissez un thème et une difficulté de 1 à 4 dans la grille', ['La grille a cinq thèmes, avec des questions à 1, 2, 3 et 4 points. Plus une question vaut de points, plus elle est difficile.', 'À votre tour, touchez une case sur votre téléphone, par exemple « Cinéma pour 3 ». Chaque case ne sert qu’une fois.', 'Si vous vous trompez, vous ne perdez rien, mais les autres équipes peuvent buzzer pour gagner la moitié des points.'], 2, 'cases', 1, true),
  pile: E('Pile à temps', pile, 'rouge', 'Le chrono se cache, appuyez pile au bon moment', ['On vous donne un temps à atteindre, par exemple 9 secondes. Après un décompte, le chrono démarre à l’écran.', 'Au bout de deux secondes et demie, il se cache. Continuez à compter dans votre tête, sans montre et sans téléphone, puis appuyez quand vous pensez que c’est l’heure. On n’appuie qu’une fois.', 'L’équipe la plus proche gagne 3 points. À un dixième de seconde près, elle en gagne 5.'], 4, 'manches', .7),
  curseur: E('Le Curseur', curseur, 'turquoise', 'Du pire au meilleur film : un seul exemple pour faire deviner où est la cible', ['Un thème s’affiche, par exemple « Un film », avec une ligne qui va du pire au meilleur. Une personne de l’équipe voit en secret où se trouve la cible.', 'Elle cite un seul exemple à voix haute, à la hauteur de la cible. Si la cible est tout près du « meilleur », elle cite un film qu’elle adore. Si elle est au milieu, un film moyen. Pas de chiffre, pas de « à gauche » ni de « au milieu ».', 'Son équipe discute et place le curseur là où elle mettrait ce film. En plein dans la cible, c’est 4 points. Un peu à côté, 3 ou 2 points.'], 1, 'tours', 1.7, true),
  coffre: E('Le Coffre', coffre, 'orange', 'Combien de nains, de pattes, de mousquetaires ? Quatre chiffres à trouver pour ouvrir le coffre', ['Quatre énigmes s’affichent en même temps. Culture, souvenirs, logique : la réponse de chacune est un chiffre, de 0 à 9.', 'Mettez les quatre chiffres dans l’ordre et tapez le code sur votre téléphone. Si le code est faux, vous attendez 8 secondes avant de réessayer.', 'La première équipe qui ouvre le coffre gagne 5 points. Si ça bloque, le jeu donne un chiffre, puis un deuxième, et le coffre vaut 1 point de moins à chaque fois.'], 2, 'coffres', 2.4),
  nioui: E('Ni oui ni non', nioui, 'vert', 'Tenez 45 secondes sans dire « oui » ni « non »', ['Une personne de l’équipe répond aux questions du maître du jeu pendant 45 secondes.', 'Elle ne doit dire ni « oui » ni « non ». « Ouais », « si » et les signes de tête sont interdits aussi, et il faut répondre à chaque fois.', 'Si elle tient jusqu’au bout, elle gagne 3 points. Si elle craque après 30 secondes, elle en gagne 2, et 1 seul après 15 secondes.'], 1, 'passages', 1.4, true),
  marathon: E('Le Grand Huit', marathon, 'rouge', 'Huit questions à retenir, puis huit réponses dans l’ordre', ['Une personne par équipe vient jouer, sans aide. On lui lit huit questions à la suite, et elle ne répond pas encore.', 'Elle a ensuite 60 secondes pour donner les huit réponses dans l’ordre. Si elle a un trou, elle dit « je passe ».', 'Chaque bonne réponse rapporte 2 points. Avec huit sur huit, elle gagne 4 points de plus.'], 1, 'passage', 2.2, true)
};
// Le départage n'est pas une épreuve du catalogue : il ne sort qu'en cas d'égalité à la fin.
Object.defineProperty(EPREUVES, 'depart', { value: E('Départage', buzzer, 'jaune', '', [], 1, 'question', 1) });
export const duree = (k, n, nbEq) => { const e = EPREUVES[k]; if (k === 'fatal') return e.min * n * Math.max(2, nbEq) + 1; if (k === 'face') return e.min * n * (nbEq % 2 ? nbEq : Math.max(2, nbEq) / 2) + 1; return e.min * n * (e.tour ? Math.max(2, nbEq) : 1) + 1; };
export const FORMULES = {
  famille: { nom: 'En famille', pour: 'Pour toutes les générations, de 15 à 80 ans. On se parle, on rit, et le téléphone sert surtout de buzzer.', liste: [['qcm', 1], ['carte', 1], ['btm', 8], ['vf', 1], ['cadeau', 1], ['face', 1], ['serieux', 1], ['grille', 1], ['mime', 1], ['pile', 4], ['rafale', 1], ['juke', 1], ['fatal', 1], ['marathon', 1]] },
  express: { nom: 'Express', pour: 'Une petite demi-heure pour découvrir le jeu.', liste: [['qcm', 1], ['vf', 1], ['btm', 6], ['cadeau', 1], ['rafale', 1], ['marathon', 1]] },
  themes: { nom: 'À vous de choisir', pour: 'Rien que des épreuves où l’équipe choisit son thème.', liste: [['carte', 1], ['cadeau', 2], ['juke', 1], ['grille', 2], ['quitte', 1], ['expert', 1], ['echelle', 1]] },
  classique: { nom: 'Classique', pour: 'Culture, musique et mime : la soirée type.', liste: [['qcm', 2], ['echelle', 1], ['btm', 8], ['serieux', 1], ['buzz', 8], ['cash', 1], ['face', 1], ['mime', 1], ['cadeau', 1], ['nombre', 4], ['bte', 8], ['pari', 1], ['fatal', 1], ['marathon', 1]] },
  buzzers: { nom: 'Au buzzer', pour: 'Que de la vitesse : la première équipe qui buzze prend la parole.', liste: [['buzz', 10], ['btm', 8], ['duel', 10], ['emoji', 6], ['anagrammes', 6], ['repliques', 6], ['face', 1], ['commun', 6], ['voyelles', 6], ['bte', 8], ['fatal', 1]] },
  rires: { nom: 'Fous rires', pour: 'Mimes, airs fredonnés et petits défis : moins de culture, plus de rigolade.', liste: [['vf', 1], ['mime', 1], ['nioui', 1], ['pile', 4], ['cadeau', 1], ['fredonne', 1], ['pari', 1], ['curseur', 1], ['interdit', 1], ['face', 1]] },
  ecran: { nom: 'Plein les yeux', pour: 'Des photos, des drapeaux et des cartes. Il faut une télé.', liste: [['images', 6], ['lieu', 4], ['drapeaux', 1], ['emoji', 6], ['flou', 6], ['logos', 8], ['prix', 6], ['bte', 6], ['pays', 1], ['face', 1], ['lieu', 4], ['marathon', 1]] },
  marathon: { nom: 'Grande soirée', pour: 'Le grand jeu, avec un peu de tout.', liste: [['qcm', 2], ['carte', 1], ['btm', 10], ['cash', 2], ['interdit', 1], ['grille', 3], ['bte', 10], ['serieux', 2], ['nioui', 1], ['cadeau', 1], ['rafale', 1], ['face', 1], ['prix', 4], ['pile', 4], ['curseur', 1], ['juke', 1], ['buzz', 8], ['indices', 4], ['anagrammes', 6], ['encheres', 2], ['coffre', 1], ['fatal', 1], ['quitte', 1], ['marathon', 1]] },
  blind: { nom: 'Spécial blind test', pour: 'Rien que de la musique : chansons, films, séries, animes et Disney.', liste: [['btm', 8], ['btfilm', 6], ['btdisney', 6], ['paroles', 1], ['juke', 1], ['btserie', 6], ['btanime', 6], ['btm', 8]] },
  lettres: { nom: 'Mots et méninges', pour: 'Proverbes, lettres et logique.', liste: [['phrase', 8], ['anagrammes', 6], ['plusmoins', 2], ['commun', 6], ['coffre', 2], ['intrus', 1], ['interdit', 1], ['voyelles', 6], ['ordre', 1], ['nioui', 1], ['bac', 1], ['traduit', 6], ['indices', 3], ['cash', 1], ['marathon', 1]] },
  musique: { nom: 'Musique et écran', pour: 'Blind tests, répliques et emojis.', liste: [['btm', 10], ['paroles', 1], ['fredonne', 1], ['bte', 10], ['repliques', 8], ['face', 1], ['juke', 1], ['emoji', 6]] }
};
