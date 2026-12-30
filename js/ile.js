// L'Île aux Couronnes : le jeu de plateau. À chaque tour, les équipes lancent le dé et avancent sur l'île, puis tout le monde joue une épreuve qui rapporte des pièces.
// Ce fichier tient les règles. Tout l'état est dans G.ile : une page rechargée reprend au même endroit. Ce qu'on voit est dans ile-vues.js et studio-ile.js.
import { CASES, CARREFOUR } from './ile-carte.js';
import { pl, deEq, aEq, liste } from './ui.js';

export const PRIX = 20, DEPART = 10, SAC = 2, PAS = 430; // PAS : le temps d'un saut d'une case à l'autre, en millisecondes
export const DUREES = [[5, 'Courte'], [8, 'Normale'], [12, 'Longue']];
/** Les objets de la boutique : nom, prix, ce qu'ils font. */
export const OBJETS = {
  double: { n: 'Deux dés', i: 'de', p: 5, x: 'Lancez deux dés au lieu d’un.' },
  choisi: { n: 'Dé pipé', i: 'de', p: 8, x: 'Choisissez vous-même le résultat, de 1 à 6.' },
  bouclier: { n: 'Bouclier', i: 'bouclier', p: 4, x: 'Bloque tout seul le prochain piège ou le prochain vol.', seul: 1 },
  aimant: { n: 'Aimant', i: 'aimant', p: 8, x: 'Volez 6 pièces à l’équipe de votre choix.' },
  echange: { n: 'Échange', i: 'echange', p: 9, x: 'Prenez la place d’une autre équipe, et elle prend la vôtre.' },
  fusee: { n: 'Fusée', i: 'fusee', p: 15, x: 'Elle vous dépose sur la case de la couronne.' }
};
/** Les cases : nom, icône, couleur. */
export const SORTES = { depart: ['Départ', 'play', '#FFC61A'], piece: ['Pièces', 'piece', '#2F6BFF'], piege: ['Piège', 'piege', '#E5342B'], question: ['Question', 'question', '#8B46FF'], surprise: ['Surprise', 'cadeau_s', '#12A86B'], duel: ['Duel', 'face', '#FF7A1A'], boutique: ['Boutique', 'boutique', '#14B8C9'] };
const LIEUX = [2, 5, 9, 11, 14, 19, 22, 27]; // là où la couronne peut apparaître
const GAINS = [10, 6, 4, 3];
const alea = l => l[Math.floor(Math.random() * l.length)], melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Le nombre de cases d'un endroit à un autre, par le plus court. */
export function distance(a, b) { let l = [a], n = 0; const vus = new Set(l); while (l.length) { if (l.includes(b)) return n; l = [...new Set(l.flatMap(x => CASES[x][4]))].filter(x => !vus.has(x)); l.forEach(x => vus.add(x)); n++; } return 99; }
const les = n => /^les /i.test(n), vb = (n, un, des) => `${n} ${les(n) ? des : un}`;

/** c : { G() (G.pool : les épreuves qui peuvent sortir), H, parle() : la voix lit encore, fermer() : fin de la distribution de l'apéro, auto() : sans maître du jeu, enLigne(e), lancer(k) : l'intro d'une épreuve, duel(de, a), terminer(), apero, servir(id), tirable(k), question() } */
export function creerIle(c) {
  const G = () => c.G(), I = () => G().ile, eq = i => c.H.team(i), nom = i => eq(i)?.n || '', sfx = n => c.H.sfx(n);
  const actif = () => !!G().ile && G().phase === 'ile', qui = () => I().ordre[I().q], double = () => I().n >= 4 && I().t > I().n - 2 ? 2 : 1, lent = () => ({ 1.5: 1.25, .7: .8 })[G().rythme] || 1;
  const lu = t => String(t || '').length / 17;
  /** Une nouvelle étape. s : combien de secondes avant qu'elle s'enchaîne toute seule (0 : on attend un geste). */
  function etape(et, s = 0, data = {}) { const i = I(); Object.assign(i, { et, no: i.no + 1, deb: Date.now(), fin: s ? Date.now() + s * 1000 : 0, dur: s * 1000 }, data); }
  /** Le temps laissé à une équipe pour décider. Un maître du jeu décide lui-même quand ça traîne. */
  const delai = (id, s) => c.enLigne(eq(id)) ? c.auto() ? s * lent() : 0 : c.auto() ? 2.4 : 0;
  const bouge = (id, n) => { const i = I(), a = i.po[id] || 0; i.po[id] = Math.max(0, a + n); return i.po[id] - a; };
  const note = (id, k, n = 1) => { const s = I().st[id] ||= {}; s[k] = (s[k] || 0) + n; };

  /* ---------- Le début ---------- */
  function neuf() {
    const g = G(), ids = g.eq.map(e => e.id), o = v => Object.fromEntries(ids.map(i => [i, v()]));
    g.ile = { n: g.tours || 8, t: 0, q: -1, no: 0, ordre: melange(ids), pos: o(() => 0), po: o(() => DEPART), co: o(() => 0), sac: o(() => []), st: o(() => ({})), cour: alea([9, 11]), vues: [], ev: [] }; g.phase = 'ile'; g.eq.forEach(e => { e.s = 0; e.av = 0; });
    etape('arrivee'); sfx('jingle');
  }
  /** Une équipe arrivée en cours de route, ou repartie : l'état suit. */
  function accorder() {
    const i = I(); if (!i) return; const ids = G().eq.map(e => e.id), cour = i.q >= 0 ? i.ordre[i.q] : null;
    ids.forEach(id => { if (!i.ordre.includes(id)) { i.ordre.push(id); i.pos[id] = 0; i.po[id] = DEPART; i.co[id] = 0; i.sac[id] = []; i.st[id] = {}; } });
    const partis = i.ordre.filter(id => !ids.includes(id)); if (!partis.length) return; const la = i.q >= 0 && partis.includes(cour), avant = i.ordre.slice(0, Math.max(0, i.q)).filter(id => !ids.includes(id)).length; i.ordre = i.ordre.filter(id => ids.includes(id)); if (i.q >= 0) i.q -= avant;
    if (la) { i.q--; if (actif()) suivant(); } else if (i.et === 'choix' && partis.includes(i.elec)) choisirEpreuve();
  }
  function tour() { const i = I(); i.t++; i.q = -1; const der = i.n >= 4 && i.t === i.n - 1; sfx(der ? 'tadam' : 'gong'); etape('tour', der ? 4.4 : 2.3, { der: der ? 1 : 0, msg: null }); }
  function suivant() { const i = I(); i.q++; i.msg = null; if (i.q >= i.ordre.length) return choisirEpreuve(); i.joue = 0; i.nd = 1; i.fixe = 0; const id = qui(); etape('de', delai(id, 14)); if (c.auto()) sfx('revele'); }

  /* ---------- Le dé ---------- */
  function rouler() { const i = I(), d = i.fixe ? [i.fixe] : Array.from({ length: i.nd || 1 }, () => 1 + Math.floor(Math.random() * 6)); i.reste = d.reduce((a, b) => a + b, 0); note(qui(), 'pas', i.reste); sfx('des'); etape('roule', 1.9, { de: d }); }
  /** On avance jusqu'au prochain endroit où il se passe quelque chose : la couronne, la boutique, le départ, le carrefour, ou la case d'arrivée. */
  function avancer(vers) {
    const i = I(), id = qui(), r = [i.pos[id]]; let p = i.pos[id];
    while (i.reste > 0) { const s = CASES[p][4]; if (s.length > 1 && vers === undefined) break; p = vers ?? s[0]; vers = undefined; r.push(p); i.reste--; if (p === i.cour || p === 0 || CASES[p][3] === 'boutique' || i.reste && CASES[p][4].length > 1) break; }
    if (r.length < 2) return arret(); i.pos[id] = p; i.fait = []; etape('bouge', .25 + (r.length - 1) * PAS / 1000, { route: r });
  }
  /** Ce qui se passe là où on vient de s'arrêter, dans l'ordre. */
  function arret() {
    const i = I(), id = qui(), p = i.pos[id], f = i.fait ||= []; i.route = null;
    if (p === 0 && !f.includes('dep')) { f.push('dep'); const n = bouge(id, 5); sfx('caisse'); return dire('play', 'Un tour complet !', `${vb(nom(id), 'gagne', 'gagnent')} 5 pièces.`, { [id]: n }, 'avance'); }
    if (p === i.cour && !f.includes('cour')) { f.push('cour'); if (i.po[id] >= PRIX) { sfx('tadam'); return etape('couronne', delai(id, 14)); } sfx('oooh'); return dire('couronne', 'La couronne est là…', `Il manque ${pl(PRIX - i.po[id], 'pièce')} ${aEq(nom(id))} pour l’acheter.`, {}, 'avance'); }
    if (CASES[p][3] === 'boutique' && !f.includes('bout')) { f.push('bout'); if (i.sac[id].length < SAC && Object.values(OBJETS).some(o => o.p <= i.po[id])) { sfx('connexion'); return etape('boutique', delai(id, 20)); } }
    if (i.reste > 0) { if (CASES[p][4].length > 1) return etape('route', delai(id, 12)); return avancer(); }
    if (!f.includes('case')) { f.push('case'); return laCase(); }
    suivant();
  }
  /** Un message sur la télé, puis la suite. d : les pièces gagnées ou perdues par équipe. */
  function dire(ic, t, x, d = {}, puis = 'fin', plus = {}) { etape('case', Math.max(2.5, 1.5 + lu(t + x)) * (plus.long || 1), { msg: { ic, t, x, d, id: qui(), ...plus }, puis }); }
  const bouclier = id => { const l = I().sac[id], k = l.indexOf('bouclier'); if (k < 0) return false; l.splice(k, 1); return true; };

  /* ---------- Les cases ---------- */
  function laCase() {
    const i = I(), id = qui(), n = nom(id), k = CASES[i.pos[id]][3], m = double();
    if (k === 'piece') { const g = bouge(id, 3 * m); sfx('buzz-piece'); return dire('piece', `+${3 * m} pièces`, `${vb(n, 'ramasse', 'ramassent')} un petit butin.`, { [id]: g }); }
    if (k === 'piege') {
      if (bouclier(id)) { sfx('buzz-miracle'); return dire('bouclier', 'Bouclier !', `Le piège se referme dans le vide, ${n} ne ${les(n) ? 'perdent' : 'perd'} rien.`); } const g = bouge(id, -3 * m); sfx('buzz-perdu'); const boit = c.trinquer(id);
      return dire('piege', g ? `−${pl(-g, 'pièce')}` : 'Piège !', `${g ? `${vb(n, 'tombe', 'tombent')} dans le piège.` : `${vb(n, 'n’a', 'n’ont')} plus rien à perdre.`}${boit ? ' Une gorgée en prime.' : ''}`, { [id]: g });
    }
    if (k === 'surprise') { note(id, 'surp'); return surprise(); }
    if (k === 'question') { const q = c.question(); if (q) { sfx('oooh'); return etape('question', 0, { qu: q, fin: c.auto() ? Date.now() + (15 + lu(q.q + q.ch.join(''))) * lent() * 1000 : 0, dur: (15 + lu(q.q + q.ch.join(''))) * lent() * 1000 }); } }
    if (k === 'duel' && G().eq.length > 1) { sfx('western'); return etape('defi', delai(id, 15)); }
    suivant();
  }
  /* Les surprises : [titre, icône, ce qui se passe]. Chaque fonction rend [texte, pièces gagnées ou perdues, plus]. */
  const SURPRISES = [
    ['Coffre au trésor', 'coffre', (i, id, n) => [`${vb(n, 'trouve', 'trouvent')} 8 pièces dans le sable.`, { [id]: bouge(id, 8) }]],
    ['Marée haute', 'eau', (i, id, n) => { if (bouclier(id)) return [`Le bouclier ${deEq(n)} arrête la vague.`, {}]; const p = bouge(id, -5); return [`Une vague emporte ${pl(-p, 'pièce')}.`, { [id]: p }]; }],
    ['La couronne s’envole', 'couronne', i => { deplacer(); return ['Une mouette l’a déposée un peu plus loin.', {}, { cour: 1 }]; }],
    ['Pluie de pièces', 'piece', i => [`Toutes les équipes ramassent 3 pièces.`, Object.fromEntries(i.ordre.map(x => [x, bouge(x, 3)]))]],
    ['Vent arrière', 'next', (i, id, n) => { const r = [i.pos[id]]; for (let k = 0; k < 3; k++) r.push(CASES[r.at(-1)][4][0]); i.pos[id] = r.at(-1); return [`${vb(n, 'avance', 'avancent')} de 3 cases.`, {}, { route: r }]; }],
    ['Chaises musicales', 'echange', (i, id, n) => { const x = alea(i.ordre.filter(y => y !== id)); [i.pos[id], i.pos[x]] = [i.pos[x], i.pos[id]]; return [`${n} et ${nom(x)} échangent leurs places.`, {}, { saut: [id, x] }]; }],
    ['Partage du magot', 'aimant', (i, id, n) => { const l = i.ordre.filter(x => x !== id), r = l.sort((a, b) => i.po[b] - i.po[a])[0]; if (bouclier(r)) return [`Le bouclier ${deEq(nom(r))} protège ses pièces.`, {}]; const p = -bouge(r, -4); bouge(id, p); return [`${vb(n, 'prend', 'prennent')} ${pl(p, 'pièce')} ${aEq(nom(r))}, l’équipe la plus riche.`, { [r]: -p, [id]: p }]; }],
    ['Cadeau de la maison', 'cadeau_s', (i, id, n) => { if (i.sac[id].length >= SAC) return [`Le sac est plein : 5 pièces à la place.`, { [id]: bouge(id, 5) }]; const k = alea(['double', 'choisi', 'bouclier', 'aimant', 'echange']); i.sac[id].push(k); return [`${vb(n, 'reçoit', 'reçoivent')} un objet : ${OBJETS[k].n}.`, {}]; }],
    ['Fête au village', 'coeur', (i, id, n) => { const l = i.ordre.filter(x => x !== id), d = {}; let s = 0; l.forEach(x => { const p = bouge(x, -2); d[x] = p; s -= p; }); d[id] = bouge(id, s); return [`C’est l’anniversaire ${deEq(n)} ! Chaque équipe offre 2 pièces.`, d]; }],
    ['Coup de pouce', 'etoile_v', i => { const m = Math.min(...i.ordre.map(valeur)), l = i.ordre.filter(x => valeur(x) === m); return [`${liste(l.map(nom))}, en bas du classement : 5 pièces.`, Object.fromEntries(l.map(x => [x, bouge(x, 5)]))]; }],
    ['Retour à la plage', 'raccourci', (i, id, n) => { i.pos[id] = 0; return [`Un toboggan ramène ${n} au départ, avec 5 pièces dans les poches.`, { [id]: bouge(id, 5) }, { saut: [id] }]; }],
    ['Tournée générale', 'gorgee', i => { i.ordre.forEach(x => c.trinquer(x, 1)); return ['Tout le monde trinque : une gorgée pour chaque équipe.', {}]; }, 'apero']
  ];
  function surprise() {
    const i = I(), id = qui(); let l = SURPRISES.map((_, k) => k).filter(k => !i.ev.includes(k) && (SURPRISES[k][3] !== 'apero' || c.apero())); if (!l.length) { i.ev = []; l = [0, 1, 3, 4, 7]; } const k = alea(l); i.ev.push(k);
    const [t, ic, f] = SURPRISES[k], [x, d, plus = {}] = f(i, id, nom(id)); sfx('magie'); const { route, ...p } = plus; dire(ic, t, x, d, 'fin', { ...p, surp: 1, long: 1.25 }); i.route = route || null; if (route) i.fin += route.length * PAS;
  }
  /** La couronne change d'endroit : ni trop près de l'ancien, ni juste sous les pieds de quelqu'un. */
  function deplacer() { const i = I(), a = i.cour, l = LIEUX.filter(x => x !== a && distance(a, x) > 4 && !Object.values(i.pos).includes(x)); i.cour = alea(l.length ? l : LIEUX.filter(x => x !== a)); }
  const valeur = id => 1000 * I().co[id] + I().po[id];

  /* ---------- Les choix ---------- */
  const autres = () => I().ordre.filter(x => x !== qui());
  /** Ce que l'équipe peut faire maintenant : { id, t : la consigne, l : [{ v, t, s, i }], d : le choix par défaut }. */
  function options() {
    const i = I(); if (!actif()) return null; const id = i.et === 'choix' ? i.elec : i.q >= 0 ? qui() : null; if (!id || !eq(id)) return null; const o = (v, t, s, ic, plus) => ({ v, t, s, i: ic, ...plus });
    if (i.et === 'de') return { id, t: 'À vous de jouer !', l: [o('de', 'Lancer le dé', i.fixe ? `Il fera ${i.fixe}` : i.nd > 1 ? 'Deux dés cette fois' : '', 'de', { gros: 1 }), ...(i.joue ? [] : i.sac[id].map((k, j) => ({ k, j })).filter(x => !OBJETS[x.k].seul).map(({ k, j }) => o('o' + j, OBJETS[k].n, OBJETS[k].x, OBJETS[k].i)))], d: 'de' };
    if (i.et === 'combien') return { id, t: 'Quel résultat voulez-vous ?', l: [1, 2, 3, 4, 5, 6].map(n => o(String(n), String(n), '', '')), mini: 1, d: '6' };
    if (i.et === 'cible') return { id, t: i.obj === 'aimant' ? 'À qui volez-vous 6\u00a0pièces\u00a0?' : 'Avec qui échangez-vous votre place ?', l: autres().map(x => o(x, nom(x), i.obj === 'aimant' ? pl(i.po[x], 'pièce') : `à ${pl(distance(i.pos[x], i.cour), 'case')} de la couronne`, '', { eq: x })), d: alea(autres()) };
    if (i.et === 'route') return { id, t: `Quel chemin ? Encore ${pl(i.reste, 'case')} à faire`, l: CASES[CARREFOUR][4].map((n, j) => o(String(n), j ? 'Le chemin du volcan' : 'Le bord de mer', `${j ? 'Plus court, mais bourré de pièges. ' : ''}Couronne à ${pl(distance(n, i.cour) + 1, 'case')}`, j ? 'raccourci' : 'eau')), d: String(CASES[CARREFOUR][4].reduce((a, b) => distance(b, i.cour) < distance(a, i.cour) ? b : a)) };
    if (i.et === 'couronne') return { id, t: 'Acheter la couronne ?', l: [o('oui', `Oui, pour ${PRIX} pièces`, `Il vous en restera ${i.po[id] - PRIX}`, 'couronne', { gros: 1 }), o('non', 'Non, on garde nos pièces', '', 'no')], d: 'oui' };
    if (i.et === 'boutique') return { id, t: 'La boutique', l: [...Object.entries(OBJETS).filter(([k, x]) => k !== 'bouclier' || !i.sac[id].includes(k)).map(([k, x]) => o(k, x.n, x.x, x.i, { p: x.p, off: x.p > i.po[id] ? 1 : 0 })), o('non', 'Rien, merci', '', 'no')], d: 'non' };
    if (i.et === 'question') return { id, t: i.qu.q, l: i.qu.ch.map((x, j) => o(String(j), x, '', '')), abcd: 1, d: '' };
    if (i.et === 'defi') return { id, t: 'Qui défiez-vous en duel ?', l: autres().map(x => o(x, nom(x), pl(i.po[x], 'pièce'), '', { eq: x })), d: alea(autres()) };
    if (i.et === 'choix') return { id, t: 'Quelle épreuve pour ce tour ?', l: i.choix.map(k => o(k, '', '', '', { ep: k })), d: alea(i.choix) };
    return null;
  }
  /** L'équipe (ou quelqu'un pour elle) a choisi. */
  function agir(v) {
    const i = I(), o = options(); if (!o) return passer(); const x = o.l.find(y => y.v === v && !y.off); if (!x && !(i.et === 'question' && v === '')) return; const id = o.id, n = nom(id);
    if (i.et === 'de') {
      if (v === 'de') return rouler(); const j = +v.slice(1), k = i.sac[id][j]; if (k === 'double') { i.sac[id].splice(j, 1); i.joue = 1; i.nd = 2; return rouler(); }
      if (k === 'choisi') return etape('combien', delai(id, 12), { obj: j }); if (k === 'fusee') { i.sac[id].splice(j, 1); i.joue = 1; i.pos[id] = i.cour; i.fait = []; i.reste = 0; sfx('souffle'); return dire('fusee', 'Décollage !', `${vb(n, 'file', 'filent')} droit sur la couronne.`, {}, 'arret', { saut: [id] }); }
      return etape('cible', delai(id, 14), { obj: k, slot: j });
    }
    if (i.et === 'combien') { i.sac[id].splice(i.obj, 1); i.joue = 1; i.fixe = +v; return rouler(); }
    if (i.et === 'cible') {
      i.sac[id].splice(i.slot, 1); i.joue = 1;
      if (i.obj === 'aimant') { if (bouclier(v)) { sfx('buzz-boing'); return dire('bouclier', 'Bloqué !', `Le bouclier ${deEq(nom(v))} repousse l’aimant.`, {}, 'de'); } const p = -bouge(v, -6); bouge(id, p); sfx('oooh'); return dire('aimant', 'Au voleur !', `${vb(n, 'prend', 'prennent')} ${pl(p, 'pièce')} ${aEq(nom(v))}.`, { [v]: -p, [id]: p }, 'de'); }
      [i.pos[id], i.pos[v]] = [i.pos[v], i.pos[id]]; sfx('magie'); return dire('echange', 'On échange !', `${n} et ${nom(v)} changent de place.`, {}, 'de', { saut: [id, v] });
    }
    if (i.et === 'route') { sfx('tap'); return avancer(+v); }
    if (i.et === 'couronne') { if (v !== 'oui') return arret(); i.po[id] -= PRIX; i.co[id]++; sfx('fanfare'); const de = i.cour; deplacer(); const long = distance(de, i.cour); return dire('couronne', 'Une couronne !', `${vb(n, 'a', 'ont')} maintenant ${pl(i.co[id], 'couronne')}. La prochaine apparaît à ${pl(long, 'case')} de là.`, { [id]: -PRIX }, 'avance', { gagne: 1, cour: 1, long: 1.5 }); }
    if (i.et === 'boutique') { if (v === 'non') { sfx('tap'); return arret(); } i.po[id] -= OBJETS[v].p; i.sac[id].push(v); sfx('caisse'); return dire(OBJETS[v].i, OBJETS[v].n, `${vb(n, 'range', 'rangent')} l’objet dans ${les(n) ? 'leur' : 'son'} sac.`, { [id]: -OBJETS[v].p }, 'avance'); }
    if (i.et === 'question') { const q = i.qu, bon = v !== '' && +v === q.bon, m = 5 * double(); if (bon) bouge(id, m); note(id, bon ? 'bon' : 'faux'); sfx(bon ? 'juste' : 'faux'); return etape('reponse', 3.2 + lu(q.anec) * .8, { rep: v === '' ? -1 : +v, msg: { d: bon ? { [id]: m } : {}, id } }); }
    if (i.et === 'defi') return c.duel(id, v);
    if (i.et === 'choix') { i.k = v; i.vues.push(v); sfx('tadam'); return etape('elu', 2.4); }
  }
  /** Le temps est écoulé, ou on force la suite : chaque étape sait ce qui vient après. */
  function passer() {
    const i = I(); if (!actif()) return; const o = options(); if (o) return agir(o.d);
    switch (i.et) {
      case 'arrivee': return tour(); case 'tour': return suivant(); case 'roule': return avancer(); case 'bouge': return arret();
      case 'case': { const p = i.puis; i.msg = null; i.route = null; return p === 'de' ? etape('de', delai(qui(), 14)) : p === 'avance' ? arret() : p === 'arret' ? arret() : suivant(); }
      case 'reponse': i.qu = null; return suivant(); case 'elu': return c.lancer(i.k);
      case 'gains': c.fermer(); return i.t >= i.n ? bonus(0) : tour(); case 'bonus': return bonus(i.b + 1);
    }
  }

  /* ---------- L'épreuve du tour ---------- */
  function choisirEpreuve() {
    const i = I(), l = [...new Set(G().pool.map(p => p.k))].filter(c.tirable); let r = l.filter(k => !i.vues.includes(k)); if (r.length < 3) { const d = i.vues.slice(-Math.min(3, l.length - 1)); r = [...r, ...melange(l.filter(k => !r.includes(k) && !d.includes(k)))]; if (r.length < 3) r = [...new Set([...r, ...l])]; i.vues = i.vues.slice(-3); }
    const m = Math.min(...i.ordre.map(valeur)); i.elec = alea(i.ordre.filter(x => valeur(x) === m)); i.q = -1; i.msg = null; const ch = melange(r).slice(0, 3); if (!ch.length) return i.t >= i.n ? bonus(0) : tour(); sfx('revele'); etape('choix', delai(i.elec, 18), { choix: ch });
  }
  /** Les points de l'épreuve deviennent des pièces. */
  function apresEpreuve() {
    const i = I(), g = G(), l = g.eq.map(e => ({ id: e.id, p: e.s - (e.av || 0) })).sort((a, b) => b.p - a.p), d = {}; const haut = l[0]?.p, egal = l.every(x => x.p === haut);
    l.forEach(x => { const r = l.findIndex(y => y.p === x.p); d[x.id] = bouge(x.id, egal ? 4 : l.length === 2 && r ? 4 : GAINS[Math.min(r, 3)]); if (!egal && x.p === haut) note(x.id, 'ep'); });
    g.phase = 'ile'; c.boire(); etape('gains', 0, { msg: { d, rang: l.map(x => [x.id, x.p, l.findIndex(y => y.p === x.p) + 1]), egal: egal ? 1 : 0 } });
  }
  /** Le duel est fini : les points du duel étaient les pièces des équipes. */
  function apresDuel(de, a) {
    const i = I(), g = G(), d = {}; if (!eq(de) || !eq(a)) { g.phase = 'ile'; return suivant(); } for (const x of [de, a]) { const e = eq(x); d[x] = e.s - (i.po[x] || 0); i.po[x] = Math.max(0, e.s); } g.eq.forEach(e => { e.s = e.av = 0; }); g.phase = 'ile'; const w = d[de] > 0 ? de : a, p = w === de ? a : de; if (d[de] > 0) c.trinquer(p);
    if (d[de] > 0) dire('face', 'Duel gagné !', `${vb(nom(de), 'prend', 'prennent')} ${pl(d[de], 'pièce')} ${aEq(nom(a))}.`, d); else dire('face', 'Duel terminé', `${nom(a)} ${les(nom(a)) ? 'gardent leurs' : 'garde ses'} pièces.`, d);
  }

  /* ---------- La fin ---------- */
  const PRIMES = [['ep', 'Prime des champions', 'le plus d’épreuves gagnées', 'trophy'], ['surp', 'Prime des curieux', 'le plus de cases Surprise', 'cadeau_s'], ['pas', 'Prime des marcheurs', 'le plus de cases parcourues', 'de']];
  function bonus(b) {
    const i = I(); if (b >= PRIMES.length) return finir(); const [k, t, x, ic] = PRIMES[b], m = Math.max(...i.ordre.map(id => i.st[id]?.[k] || 0)), l = m > 0 ? i.ordre.filter(id => (i.st[id]?.[k] || 0) === m) : [], bons = l.length <= Math.max(1, Math.floor(i.ordre.length / 2)) ? l : []; if (!bons.length) return bonus(b + 1);
    bons.forEach(id => i.co[id]++); i.q = -1; sfx('fanfare'); etape('bonus', 5, { b, msg: { ic, t, x: `Une couronne pour ${x} : ${liste(bons.map(nom))}.`, d: {}, l: bons } });
  }
  /** Les couronnes et les pièces deviennent le score final : une couronne vaut 1000, une pièce vaut 1. */
  function finir() { const g = G(); g.eq.forEach(e => { e.s = Math.max(0, valeur(e.id) || 0); e.av = e.s; e.co = I().co[e.id] || 0; e.po = I().po[e.id] || 0; }); c.terminer(); }

  /* ---------- Le temps qui passe ---------- */
  const PARLE = ['tour', 'case', 'reponse', 'bonus']; // on laisse le présentateur finir sa phrase
  /** Vrai si une étape vient de s'enchaîner. */
  function battre() { if (!actif() || G().pause) return false; const i = I(); if (!i.fin || Date.now() < i.fin || PARLE.includes(i.et) && Date.now() < i.fin + 6000 && c.parle()) return false; i.fin = 0; passer(); return true; }
  const decaler = d => { const i = I(); if (!i) return; if (i.fin) i.fin += d; i.deb += d; };
  /** Ce que tous les écrans reçoivent. */
  function vue(e) {
    const i = I(); if (!i) return undefined; const { n, t, et, no, ordre, pos, po, co, sac, cour, fin, deb, dur, msg, der } = i, v = { n, t, et, no, ordre, pos, po, co, cour, fin, deb, dur, msg, der, nd: i.nd, k2: double(), sac, q: i.et === 'choix' ? i.elec : i.q >= 0 ? qui() : null };
    if (['roule', 'bouge'].includes(et)) { v.de = i.de; v.reste = i.reste; } if (i.route) v.route = i.route; if (et === 'elu') v.k = i.k; if (et === 'bonus') v.b = i.b; if (et === 'reponse') Object.assign(v, { qu: { ...i.qu }, rep: i.rep }); const o = options(); if (o) { const { d, ...p } = o; v.o = p; v.moi = !!e && o.id === e.id; } if (et === 'question') { v.qu = { q: e ? '' : i.qu.q, th: i.qu.th }; if (e) v.o.t = 'Votre réponse ?'; } return v; // la question ne s’affiche jamais sur les téléphones
  }
  /** Ce que la voix du présentateur lit. */
  function aDire() {
    const i = I(); if (i.et === 'arrivee') return { l: ['Bienvenue sur l’Île aux Couronnes !', ...REGLES], attente: 1800 }; if (i.et === 'tour') return i.der ? { l: ['Dernière ligne droite ! Les cases comptent double.'], attente: 600 } : null;
    if (i.et === 'couronne') return { l: [`La couronne est à ${PRIX} pièces. Vous la prenez ?`] }; if (i.et === 'case') return i.msg ? { l: [`${i.msg.t}${/[!?…]$/.test(i.msg.t) ? '' : '.'}`.replace('+', 'Plus ').replace('−', 'Moins '), i.msg.x], vite: 1 } : null;
    if (i.et === 'question') return { l: [i.qu.q, ...i.qu.ch] }; if (i.et === 'reponse') return { l: [`${i.rep === i.qu.bon ? 'Bravo' : 'Eh non'}, la réponse était : ${i.qu.ch[i.qu.bon]}.`] }; if (i.et === 'choix') return { l: [`${vb(nom(i.elec), 'choisit', 'choisissent')} la prochaine épreuve.`] }; if (i.et === 'bonus') return { l: [`${i.msg.t}. ${i.msg.x}`] }; return null;
  }
  return { actif, neuf, battre, valeur, agir, passer, options, vue, accorder, apresEpreuve, apresDuel, decaler, finir() { const i = I(), g = G(), dernier = i.et === 'bonus' && g.phase === 'ile'; g.phase = 'ile'; i.q = -1; i.msg = null; dernier ? finir() : bonus(0); }, corriger(id, n) { bouge(id, n); }, aDire, attend: () => actif() && ['arrivee', 'gains'].includes(I().et) };
}
export const REGLES = ['Lancez le dé depuis votre téléphone et faites le tour de l’île.', `La couronne coûte ${PRIX} pièces. Dès qu’une équipe l’achète, elle change de place.`, 'À la fin de chaque tour, une épreuve rapporte des pièces à tout le monde.', 'Le plus de couronnes gagne. En cas d’égalité, on compte les pièces.'];
