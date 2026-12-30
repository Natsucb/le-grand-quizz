// L'Île aux Couronnes : le jeu de plateau. À chaque tour, les équipes lancent le dé et avancent sur l'île, puis tout le monde joue une épreuve qui rapporte des pièces.
// Ce fichier tient les règles. Tout l'état est dans G.ile : une page rechargée reprend au même endroit. Ce qu'on voit est dans ile-vues.js et studio-ile.js.
import { CASES, HAUTE, LAVE } from './ile-carte.js';
import { pl, deEq, aEq, liste } from './ui.js';

export const PRIX = 20, DEPART = 10, SAC = 3, PAS = 400, FACES = 10, VOL = 35, PASSAGE = 5; // PAS : le temps d'un saut d'une case à l'autre, en millisecondes
export const DUREES = [[5, 'Courte'], [8, 'Normale'], [12, 'Longue']];
export const REGIONS = ['le port', 'le lagon', 'la fête foraine', 'le volcan', 'la jungle', 'le village'];
/** Les objets du marché : nom, prix, ce qu'ils font. seul : il agit tout seul. sur : il vise une autre équipe. */
export const OBJETS = {
  double: { n: 'Deux dés', i: 'des', p: 6, x: 'Lancez deux dés. Un double rapporte 10 pièces.' },
  triple: { n: 'Trois dés', i: 'des', p: 12, x: 'Lancez trois dés d’un coup.' },
  choisi: { n: 'Dé pipé', i: 'de', p: 8, x: 'Choisissez vous-même le résultat, de 1 à 10.' },
  bouclier: { n: 'Bouclier', i: 'bouclier', p: 5, x: 'Bloque tout seul le prochain vol ou le prochain piège.', seul: 1 },
  aimant: { n: 'Aimant', i: 'aimant', p: 8, x: 'Prenez 8 pièces à une équipe.', sur: 1 },
  larcin: { n: 'Main baladeuse', i: 'larcin', p: 7, x: 'Prenez un objet dans le sac d’une équipe.', sur: 1 },
  boulet: { n: 'Boulet', i: 'boulet', p: 6, x: 'Le prochain dé d’une équipe ne dépassera pas 3.', sur: 1 },
  echange: { n: 'Échange', i: 'echange', p: 9, x: 'Prenez la place d’une équipe, et elle prend la vôtre.', sur: 1 },
  oursin: { n: 'Oursin', i: 'oursin', p: 5, x: 'Posez-le sous vos pieds : qui s’arrête dessus vous donne 8 pièces.' },
  cloche: { n: 'Cloche des marées', i: 'cloche', p: 4, x: 'Fait monter ou descendre la mer sur le lagon.' },
  mouette: { n: 'Mouette', i: 'mouette', p: 10, x: 'Elle emporte la couronne à l’autre bout de l’île.' },
  fusee: { n: 'Fusée', i: 'fusee', p: 22, x: 'Elle vous dépose au pied de la couronne.' }
};
/** Les cases : nom, icône, couleur. */
export const SORTES = { depart: ['Départ', 'drapeau_i', '#FFC61A'], piece: ['Pièces', 'piece', '#2F6BFF'], piege: ['Piège', 'piege', '#E5342B'], question: ['Question', 'question', '#8B46FF'], evenement: ['Événement', 'etoile_v', '#12A86B'], chance: ['Roue de la chance', 'roue', '#FF4FA3'], objet: ['Coffre', 'coffret', '#14B8C9'], duel: ['Duel', 'face', '#FF7A1A'], cagnotte: ['Cagnotte', 'cagnotte', '#5B6BA8'], tirelire: ['Tirelire', 'tirelire', '#F2789F'], crabe: ['Sa Majesté Pince', 'crabe', '#3A1430'], lave: ['Lave', 'volcan', '#FF5A14'] };
/** Les compagnons : des personnages de la bande qui suivent une équipe pendant trois tours. m : la mascotte. */
export const AMIS = {
  licorne: { n: 'la Licorne', x: '5 pièces au début de chaque tour.' }, ninja: { n: 'le Ninja', x: '4 pièces volées à chaque équipe croisée.' }, papanoel: { n: 'le Père Noël', x: 'Un objet offert au début de chaque tour.' }, mamie: { n: 'Mamie', x: 'La couronne et le marché à moitié prix.' },
  robot: { n: 'le Robot', x: 'De 1 à 4 cases de plus à chaque lancer.' }, dracula: { n: 'Dracula', x: '5 pièces croquées à l’équipe la plus riche, à chaque tour.' }, sirene: { n: 'la Petite Sirène', x: 'Les pièges et la lave ne vous font plus rien.' }, genie: { n: 'le Génie', x: 'Le dé se relance tout seul en dessous de 5.' }
};
export const AMI_TOURS = 3;
/** Ce que dit chaque carrefour : une route par sortie, dans l'ordre de la carte. */
const ROUTES = { 14: ['La plage', 'eau', 'Le tour de l’île par le bord de mer.'], 58: ['La grand-rue', 'boutique', 'Elle traverse le village.'], 21: ['La rive', 'raccourci', 'Au sec, quelle que soit la marée.'], 72: ['Les pontons', 'maree', 'Plus court, tant que la mer est basse.'], 34: ['Le sentier des pins', 'raccourci', 'Il contourne le volcan.'], 77: ['Le cratère', 'volcan', 'Plus court, mais ça chauffe.'], 44: ['La rivière', 'eau', 'Le grand tour de la jungle.'], 81: ['Le temple perdu', 'temple', 'Un raccourci plein de surprises.'], 61: ['Le canal', 'navette', 'Tout droit vers la fête foraine.'], 85: ['Le vieux pont', 'raccourci', 'Vers le bas de la jungle et le port.'] };
const LIEUX = [12, 16, 19, 22, 26, 29, 33, 35, 38, 42, 47, 50, 52, 56, 62, 68, 71, 74, 78, 83, 86, 90]; // là où la couronne peut apparaître
const ESCALES = [[2, 'Le lagon'], [30, 'La fête foraine'], [43, 'La lisière de la jungle']];
const GAINS = [10, 7, 5, 3];
const alea = l => l[Math.floor(Math.random() * l.length)], de = n => 1 + Math.floor(Math.random() * n), melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Les cases où l'on peut aller depuis p. haute : la mer couvre les pontons. */
export const sorties = (p, haute) => { const l = CASES[p][4]; return haute && !HAUTE.includes(p) ? l.filter(x => !HAUTE.includes(x)) : l; };
/** Le nombre de cases d'un endroit à un autre, par le plus court. */
export function distance(a, b, haute) { let l = [a], n = 0; const vus = new Set(l); while (l.length) { if (l.includes(b)) return n; l = [...new Set(l.flatMap(x => sorties(x, haute)))].filter(x => !vus.has(x)); l.forEach(x => vus.add(x)); n++; } return 99; }
const les = n => /^les /i.test(n), vb = (n, un, des) => `${n} ${les(n) ? des : un}`;
/** Les lots de la roue de la chance, et ceux de la dernière ligne droite : [titre, icône]. Ce qu'ils font est plus bas. */
export const LOTS = { chance: [['10 pièces', 'piece'], ['Un objet', 'cadeau_s'], ['Perdu : −5', 'piege'], ['5 pièces', 'piece'], ['On rejoue', 'de'], ['Au voleur !', 'larcin'], ['Bon −50 %', 'soldes'], ['Une couronne', 'couronne'], ['Pluie de pièces', 'cagnotte']], finale: [['Deux couronnes', 'couronne'], ['Couronnes à 10 pièces', 'soldes'], ['Coup de pouce', 'ami'], ['Un objet chacun', 'cadeau_s']] };

/** c : { G() (G.pool : les épreuves qui peuvent sortir), H, parle() : la voix lit encore, fermer() : fin de la distribution de l'apéro, auto() : sans maître du jeu, enLigne(e), lancer(k) : l'intro d'une épreuve, duel(de, a), terminer(), apero, trinquer(id), tirable(k), question() } */
export function creerIle(c) {
  const G = () => c.G(), I = () => G().ile, eq = i => c.H.team(i), nom = i => eq(i)?.n || '', sfx = n => c.H.sfx(n);
  const actif = () => !!G().ile && G().phase === 'ile', qui = () => I().ordre[I().q], lent = () => ({ 1.5: 1.25, .7: .8 })[G().rythme] || 1;
  const debutFin = n => n - (n >= 8 ? 3 : 2) + 1, enFin = i => i.t >= debutFin(i.n); // la dernière ligne droite : les 2 ou 3 derniers tours
  const ami = (id, k) => { const a = I().ami; return !!a && a.id === id && (!k || a.k === k); }, multi = id => (enFin(I()) ? 2 : 1) * (id && ami(id) ? 2 : 1);
  const lu = t => String(t || '').length / 17, dist = (a, b) => distance(a, b, I().haute), aller = p => sorties(p, I().haute), couronneLa = p => Math.min(...I().cour.map(x => dist(p, x)));
  /** Une nouvelle étape. s : combien de secondes avant qu'elle s'enchaîne toute seule (0 : on attend un geste). */
  function etape(et, s = 0, data = {}) { const i = I(); Object.assign(i, { et, no: i.no + 1, deb: Date.now(), fin: s ? Date.now() + s * 1000 : 0, dur: s * 1000 }, data); }
  /** Le temps laissé à une équipe pour décider. Un maître du jeu décide lui-même quand ça traîne. */
  const delai = (id, s) => c.enLigne(eq(id)) ? c.auto() ? s * lent() : 0 : c.auto() ? 2.2 : 0;
  const bouge = (id, n) => { const i = I(), a = i.po[id] || 0; i.po[id] = Math.max(0, a + n); return i.po[id] - a; };
  const note = (id, k, n = 1) => { const s = I().st[id] ||= {}; s[k] = (s[k] || 0) + n; };
  const valeur = id => 1000 * I().co[id] + I().po[id], riche = l => [...l].sort((a, b) => I().po[b] - I().po[a])[0], autres = id => I().ordre.filter(x => x !== (id || qui()));
  const donner = (id, k) => { const s = I().sac[id]; if (s.length >= SAC) return false; s.push(k); return true; }, cadeau = id => alea(Object.keys(OBJETS).filter(k => !['fusee', 'triple'].includes(k) && !(k === 'bouclier' && I().sac[id].includes(k))));

  /* ---------- Le début ---------- */
  function neuf() {
    const g = G(), ids = g.eq.map(e => e.id), o = v => Object.fromEntries(ids.map(i => [i, v()]));
    g.ile = { n: g.tours || 8, t: 0, q: -1, no: 0, ordre: melange(ids), pos: o(() => 0), po: o(() => DEPART), co: o(() => 0), sac: o(() => []), st: o(() => ({})), tamp: o(() => [0]), cour: [alea([16, 19, 59])], vues: [], ev: {}, haute: 0, volc: 0, lave: 0, solde: 0, promo: 0, tir: 0, cag: 0, ours: {}, boul: {}, bon: {}, ami: null, venu: null, amisVus: [], ann: [] }; g.phase = 'ile'; g.eq.forEach(e => { e.s = 0; e.av = 0; });
    etape('arrivee'); sfx('jingle');
  }
  /** Une équipe arrivée en cours de route, ou repartie : l'état suit. */
  function accorder() {
    const i = I(); if (!i) return; const ids = G().eq.map(e => e.id), cour = i.q >= 0 ? i.ordre[i.q] : null;
    ids.forEach(id => { if (!i.ordre.includes(id)) { i.ordre.push(id); i.pos[id] = 0; i.po[id] = DEPART; i.co[id] = 0; i.sac[id] = []; i.st[id] = {}; i.tamp[id] = [0]; } });
    const partis = i.ordre.filter(id => !ids.includes(id)); if (!partis.length) return; const la = i.q >= 0 && partis.includes(cour), avant = i.ordre.slice(0, Math.max(0, i.q)).filter(id => !ids.includes(id)).length; i.ordre = i.ordre.filter(id => ids.includes(id)); if (i.q >= 0) i.q -= avant;
    if (i.ami && !ids.includes(i.ami.id)) i.ami = null; if (i.vedette && !ids.includes(i.vedette.id)) i.vedette = null; for (const p in i.ours) if (!ids.includes(i.ours[p])) delete i.ours[p]; if (!i.ordre.length) return;
    if (la) { i.q--; if (actif()) suivant(); } else if (partis.includes(i.elec) && actif()) { if (i.et === 'choix') choisirEpreuve(); else if (['roue', 'tourne'].includes(i.et)) annoncer(); }
  }
  /** Chacun jette le dé : le plus grand nombre commence. */
  function ordonner() { const i = I(), l = melange(Array.from({ length: Math.max(FACES, i.ordre.length) }, (_, k) => k + 1)); const jets = i.ordre.map((id, k) => [id, l[k]]).sort((a, b) => b[1] - a[1]); i.ordre = jets.map(x => x[0]); sfx('des'); etape('ordre', 5.2, { jets }); }

  /* ---------- Le début d'un tour : ce qui change sur l'île ---------- */
  function tour() {
    const i = I(); i.t++; i.q = -1; i.msg = null; i.ann = []; i.renc = 0; if (i.t === debutFin(i.n)) i.ann.push('finale');
    const vente = i.t % 4 === 3 && !enFin(i); if (vente) i.ann.push('soldes'); i.solde = vente ? 1 : 0;
    if (i.lave) { i.lave--; if (!i.lave) i.ann.push('calme'); } else if (i.t > 1 && ++i.volc >= 3) i.ann.push('eruption');
    if (i.t > 1 && i.t % 2) i.ann.push('maree'); if (!i.ami && !i.venu && i.t > 1 && i.t < i.n) i.ann.push('ami');
    sfx(enFin(i) && i.t === debutFin(i.n) ? 'tadam' : 'gong'); etape('tour', 2.2);
  }
  function annonce(ic, t, x, plus = {}) { const { vise, d = {}, long = 1, ...m } = plus; etape('annonce', Math.max(3.1, 1.6 + lu(t + x)) * long, { msg: { ic, t, x, d, vise, ...m } }); }
  function annoncer() {
    const i = I(), k = i.ann.shift(); if (!k) return suivant();
    if (k === 'finale') { const l = i.ordre.map(valeur), m = Math.min(...l); i.elec = alea(i.ordre.filter(x => valeur(x) === m)); sfx('fanfare'); return etape('roue', delai(i.elec, 12) || 0, { quoi: 'finale' }); }
    if (k === 'soldes') { sfx('caisse'); return annonce('soldes', 'C’est les soldes !', 'Pendant tout ce tour, les marchés vendent à moitié prix.', { vise: 11 }); }
    if (k === 'maree') return maree();
    if (k === 'eruption') return eruption();
    if (k === 'calme') { sfx('souffle'); return annonce('volcan', 'Le volcan se rendort', 'La lave a refroidi, le chemin du cratère est de nouveau sûr.', { vise: 78 }); }
    if (k === 'ami') { let l = Object.keys(AMIS).filter(x => !i.amisVus.includes(x) && !G().eq.some(e => e.m === x)); if (!l.length) { i.amisVus = []; l = Object.keys(AMIS); } const a = alea(l), p = ou(l => l.filter(x => !i.cour.includes(x) && !Object.values(i.pos).includes(x)), 9); i.amisVus.push(a); i.venu = { k: a, p }; sfx('magie'); return annonce('ami', `${maj(AMIS[a].n)} débarque sur l’île !`, 'La première équipe qui passe devant lance un défi pour gagner son aide.', { vise: p, ami: a, long: 1.1 }); }
    annoncer();
  }
  const maj = t => t[0].toUpperCase() + t.slice(1);
  /** La mer monte ou descend sur le lagon. Ceux qui sont sur les pontons sont ramenés au bord. */
  function maree(puis) {
    const i = I(); i.haute = i.haute ? 0 : 1; const l = i.haute ? i.ordre.filter(id => HAUTE.includes(i.pos[id])) : []; l.forEach(id => { i.pos[id] = 2; }); if (i.haute) { if (i.venu && HAUTE.includes(i.venu.p)) i.venu.p = 22; i.cour.forEach((p, j) => { if (HAUTE.includes(p)) i.cour[j] = i.cour.includes(22) ? 26 : 22; }); }
    sfx('souffle'); const t = i.haute ? 'La marée monte' : 'La marée descend', x = i.haute ? l.length ? `Les vagues ramènent ${liste(l.map(nom))} sur la rive.` : 'Les pontons du lagon sont sous l’eau.' : 'Les pontons du lagon sont ouverts : un beau raccourci.', plus = { vise: 74, saut: l };
    return puis ? dire('maree', t, x, {}, puis, plus) : annonce('maree', t, x, plus);
  }
  /** Le volcan crache : le chemin du cratère se couvre de lave pour deux tours. */
  function eruption(puis) {
    const i = I(), l = i.ordre.filter(id => LAVE.includes(i.pos[id])), d = {}; i.volc = 0; i.lave = 2; l.forEach(id => { if (ami(id, 'sirene') || bouclier(id)) return; d[id] = bouge(id, -6); note(id, 'mal'); }); sfx('explosion');
    const x = l.length ? `${liste(l.map(nom))} ${l.length > 1 || les(nom(l[0])) ? 'étaient' : 'était'} tout près du cratère. Aïe !` : 'La lave recouvre le chemin du cratère pendant deux tours.'; return puis ? dire('volcan', 'Éruption !', x, d, puis, { vise: 78, eruption: 1, long: 1.4 }) : annonce('volcan', 'Éruption !', x, { vise: 78, d, eruption: 1, long: 1.4 });
  }
  /** Un bon endroit pour poser quelque chose : à peu près à n cases des équipes. */
  function ou(filtre, n) { const i = I(), l = filtre(LIEUX.filter(x => !(i.haute && HAUTE.includes(x)))), s = x => { const d = i.ordre.map(id => dist(i.pos[id], x)); return Math.abs(d.reduce((a, b) => a + b, 0) / d.length - n) + Math.max(0, 5 - Math.min(...d)) * 3 + Math.random() * 5; }; return (l.length ? l : LIEUX).map(x => [s(x), x]).sort((a, b) => a[0] - b[0])[0][1]; }

  /* ---------- Le tour d'une équipe ---------- */
  function suivant() {
    const i = I(); i.q++; i.msg = null; i.route = null; if (i.q >= i.ordre.length) return choisirEpreuve(); Object.assign(i, { joue: 0, nd: 1, fixe: 0, fait: [], reste: 0 }); const id = qui(), a = i.ami, n = nom(id);
    if (a && a.id === id) {
      if (a.r <= 0) { i.ami = null; sfx('souffle'); return dire('ami', `${maj(AMIS[a.k].n)} s’en va`, `${vb(n, 'continue', 'continuent')} l’aventure sans ${a.k === 'mamie' ? 'elle' : 'son aide'}.`, {}, 'de'); } a.r--;
      if (a.k === 'licorne') { sfx('buzz-piece'); return dire('ami', 'Merci la Licorne !', `5 pièces pour ${n}.`, { [id]: bouge(id, 5) }, 'de'); }
      if (a.k === 'dracula' && i.ordre.length > 1) { const r = riche(autres()), p = bouclier(r) ? 0 : -bouge(r, -5); bouge(id, p); sfx('oooh'); return dire('ami', p ? 'Dracula a les crocs' : 'Dracula se casse les dents', p ? `Il croque ${pl(p, 'pièce')} ${aEq(nom(r))}.` : `Rien à prendre ${aEq(nom(r))}.`, p ? { [r]: -p, [id]: p } : {}, 'de'); }
      if (a.k === 'papanoel') { const k = cadeau(id), ok = donner(id, k); sfx('magie'); return dire(ok ? OBJETS[k].i : 'piece', 'Cadeau du Père Noël', ok ? `Dans la hotte : ${OBJETS[k].n}.` : `Le sac est plein : 4 pièces à la place.`, ok ? {} : { [id]: bouge(id, 4) }, 'de'); }
    }
    aToi();
  }
  function aToi() { const i = I(); i.msg = null; i.route = null; etape('de', delai(qui(), 14)); if (c.auto()) sfx('revele'); }

  /* ---------- Le dé ---------- */
  function rouler() {
    const i = I(), id = qui(), boulet = i.boul[id], max = boulet ? 3 : FACES; if (boulet) delete i.boul[id]; let d = i.fixe ? [i.fixe] : Array.from({ length: i.nd || 1 }, () => de(max)); if (ami(id, 'genie') && !boulet && !i.fixe) d = d.map(x => x < 5 ? de(FACES) : x);
    const plus = ami(id, 'robot') ? de(4) : 0; i.reste = d.reduce((a, b) => a + b, 0) + plus; note(id, 'pas', i.reste); sfx('des'); etape('roule', d.length > 1 || plus ? 2.4 : 2, { de: d, plus, boulet: boulet ? 1 : 0, paire: d.length > 1 && d.every(x => x === d[0]) ? 1 : 0 });
  }
  /** On avance jusqu'au prochain endroit où il se passe quelque chose : la couronne, un compagnon, un marché, le capitaine, la navette, un carrefour, ou la case d'arrivée. */
  function avancer(vers) {
    const i = I(), id = qui(), r = [i.pos[id]], gl = []; let p = i.pos[id];
    while (i.reste > 0) {
      const s = aller(p); if (s.length > 1 && vers === undefined) break; p = vers ?? s[0]; vers = undefined; r.push(p); i.reste--; const z = CASES[p][5], l = CASES[p][6];
      if (z < 5 && !i.tamp[id].includes(z)) { i.tamp[id].push(z); note(id, 'tamp'); } if (l === 'tirelire' && i.reste) { const n = -bouge(id, -2); i.tir += n; if (n) gl.push([r.length - 1, id, -n]); }
      if (ami(id, 'ninja')) for (const x of autres()) if (i.pos[x] === p) { const n = -bouge(x, -4); bouge(id, n); if (n) gl.push([r.length - 1, x, -n], [r.length - 1, id, n]); }
      if (i.cour.includes(p) || p === 0 || i.venu?.p === p || ['marche', 'capitaine', 'navette'].includes(l) || i.tamp[id].length > 4 || i.reste && aller(p).length > 1) break;
    }
    if (r.length < 2) return arret(); i.pos[id] = p; i.fait = []; etape('bouge', .25 + (r.length - 1) * PAS / 1000, { route: r, gl });
  }
  /** Ce qui se passe là où on vient de s'arrêter, dans l'ordre. */
  function arret() {
    const i = I(), id = qui(), p = i.pos[id], n = nom(id), f = i.fait ||= [], lieu = CASES[p][6], neuf = k => !f.includes(k) && f.push(k); i.route = null; i.gl = null;
    if (i.tamp[id].length > 4 && neuf('tamp')) { i.tamp[id] = [CASES[p][5] < 5 ? CASES[p][5] : 0]; sfx('tadam'); return dire('tampon', 'Carnet complet !', `${vb(n, 'a vu', 'ont vu')} les cinq régions de l’île : 15 pièces.`, { [id]: bouge(id, 15) }, 'avance', { long: 1.2 }); }
    if (p === 0 && neuf('dep') && i.t) { sfx('caisse'); return dire('drapeau_i', 'Un tour complet !', `${vb(n, 'gagne', 'gagnent')} 5 pièces.`, { [id]: bouge(id, 5) }, 'avance'); }
    if (i.venu?.p === p && neuf('ami')) { const k = i.venu.k; i.venu = null; if (i.vedette) return arret(); i.vedette = { k, id }; sfx('fanfare'); return dire('ami', `${vb(n, 'rencontre', 'rencontrent')} ${AMIS[k].n} !`, `${maj(AMIS[k].n)} suivra l’équipe qui gagnera l’épreuve de ce tour. ${vb(n, 'part', 'partent')} avec 1 point d’avance.`, {}, 'avance', { ami: k, long: 1.25 }); }
    if (i.cour.includes(p) && neuf('cour')) { const px = prix(id); if (i.po[id] >= px) { sfx('tadam'); return etape('couronne', delai(id, 14)); } sfx('oooh'); return dire('couronne', 'La couronne est là…', `Il manque ${pl(px - i.po[id], 'pièce')} ${aEq(n)} pour l’acheter.`, {}, 'avance'); }
    if (lieu === 'marche' && neuf('bout') && i.sac[id].length < SAC) { const l = melange(Object.keys(OBJETS).filter(k => k !== 'bouclier' || !i.sac[id].includes(k))).slice(0, 5).sort((a, b) => OBJETS[a].p - OBJETS[b].p); if (l.some(k => cout(id, k) <= i.po[id])) { sfx('connexion'); return etape('boutique', delai(id, 20), { etal: l }); } }
    if (lieu === 'capitaine' && neuf('cap') && i.ordre.length > 1 && autres().some(x => i.po[x] > 0 || i.co[x] > 0)) { sfx('trombone'); return etape('capitaine', delai(id, 18)); }
    if (lieu === 'navette' && neuf('nav') && i.po[id] >= PASSAGE) { sfx('connexion'); return etape('navette', delai(id, 14)); }
    if (i.reste > 0) { if (aller(p).length > 1) return etape('route', delai(id, 13)); return avancer(); }
    if (i.ours[p] && i.ours[p] !== id && neuf('ours')) { const x = i.ours[p]; delete i.ours[p]; if (!ami(id, 'sirene') && !bouclier(id)) { const g = -bouge(id, -8); bouge(x, g); note(id, 'mal'); sfx('buzz-perdu'); return dire('oursin', 'Aïe, un oursin !', `${vb(n, 'donne', 'donnent')} ${pl(g, 'pièce')} ${aEq(nom(x))}.`, { [id]: -g, [x]: g }, 'arret'); } }
    if (neuf('case')) return laCase();
    const l = i.ordre.filter(x => x !== id && i.pos[x] === p); if (l.length && p && !i.renc && neuf('renc') && !f.includes('duel')) { i.renc = 1; const x = alea(l); sfx('western'); return dire('face', 'Rencontre !', `${n} et ${nom(x)} sont sur la même case : face-à-face pour ${i.ami && [id, x].includes(i.ami.id) ? `5 pièces et l’aide ${deAmi(i.ami.k)}` : '5 pièces'}.`, {}, 'duel', { contre: x }); }
    suivant();
  }
  const deAmi = k => ({ ninja: 'du Ninja', papanoel: 'du Père Noël', robot: 'du Robot', genie: 'du Génie', licorne: 'de la Licorne', sirene: 'de la Petite Sirène', mamie: 'de Mamie', dracula: 'de Dracula' })[k];
  /** Un message sur la télé, puis la suite. d : les pièces gagnées ou perdues par équipe. */
  function dire(ic, t, x, d = {}, puis = 'arret', plus = {}) { const { long = 1, ...m } = plus; etape('case', Math.max(2.5, 1.5 + lu(t + x)) * long, { msg: { ic, t, x, d, id: qui(), ...m }, puis }); }
  const bouclier = id => { const l = I().sac[id], k = l.indexOf('bouclier'); if (k < 0) return false; l.splice(k, 1); return true; };
  const prix = id => { const i = I(), p = i.promo ? PRIX / 2 : PRIX; return i.bon[id] || ami(id, 'mamie') ? p / 2 : p; }, cout = (id, k) => Math.max(1, Math.ceil(OBJETS[k].p * (I().solde ? .5 : 1) * (ami(id, 'mamie') ? .5 : 1)));

  /* ---------- Les cases ---------- */
  const sorte = p => I().lave && LAVE.includes(p) ? 'lave' : CASES[p][3];
  function laCase() {
    const i = I(), id = qui(), n = nom(id), k = sorte(i.pos[id]), m = multi(id), mal = enFin(i) ? 2 : 1;
    if (k === 'piece') { const g = bouge(id, 3 * m); sfx('buzz-piece'); return dire('piece', `+${3 * m} pièces`, `${vb(n, 'ramasse', 'ramassent')} un petit butin.`, { [id]: g }); }
    if (k === 'piege' || k === 'lave') {
      if (ami(id, 'sirene')) { sfx('buzz-miracle'); return dire('ami', 'Même pas mal !', 'La Petite Sirène vous protège.'); } if (bouclier(id)) { sfx('buzz-miracle'); return dire('bouclier', 'Bouclier !', `${vb(n, 'ne perd', 'ne perdent')} rien.`); }
      const g = bouge(id, (k === 'lave' ? -6 : -3) * mal); note(id, 'mal'); sfx('buzz-perdu'); const boit = c.trinquer(id); return dire(k === 'lave' ? 'volcan' : 'piege', g ? `−${pl(-g, 'pièce')}` : 'Piège !', `${g ? k === 'lave' ? `${vb(n, 'marche', 'marchent')} dans la lave.` : `${vb(n, 'tombe', 'tombent')} dans le piège.` : `${vb(n, 'n’a', 'n’ont')} plus rien à perdre.`}${boit ? ' Une gorgée en prime.' : ''}`, { [id]: g });
    }
    if (k === 'question') { const q = c.question(); if (q) { sfx('oooh'); const s = (15 + lu(q.q + q.ch.join(''))) * lent(); return etape('question', c.auto() ? s : 0, { qu: q, dur: s * 1000 }); } }
    if (k === 'evenement') { note(id, 'evt'); return evenement(); }
    if (k === 'chance') { sfx('oooh'); return etape('roue', delai(id, 10), { quoi: 'chance' }); }
    if (k === 'objet') { sfx('magie'); return etape('coffres', delai(id, 12)); }
    if (k === 'duel' && i.ordre.length > 1) { sfx('western'); i.fait.push('duel'); return etape('defi', delai(id, 15)); }
    if (k === 'cagnotte') { const d = {}; let s = 0; i.ordre.forEach(x => { d[x] = bouge(x, -4); s -= d[x]; }); i.cag += s + 4; sfx('caisse'); return dire('cagnotte', `Cagnotte : ${pl(i.cag, 'pièce')}`, 'Chaque équipe en met 4. Tout ira aux gagnants de la prochaine épreuve.', d); }
    if (k === 'tirelire') { const g = i.tir + 5; i.tir = 0; sfx('fanfare'); return dire('tirelire', 'La tirelire est cassée !', `${vb(n, 'récupère', 'récupèrent')} les ${g} pièces laissées par les passants.`, { [id]: bouge(id, g) }); }
    if (k === 'crabe') return crabe();
    arret();
  }
  /** Le roi de l'île prélève son dû. Il est de mauvaise foi, mais il prévient. */
  function crabe() {
    const i = I(), id = qui(), n = nom(id), l = autres(), d = {}; sfx('trombone'); note(id, 'mal'); const R = (t, x, d, plus = {}) => dire('crabe', t, x, d, 'arret', { crabe: 1, long: 1.3, ...plus });
    const k = alea(['taxe', 'moitie', 'partage', 'valse', 'impot', ...(i.co[id] > 1 ? ['couronne'] : []), ...(i.sac[id].length ? ['sac'] : [])]);
    if (bouclier(id)) return R('Pince, mais pas trop', `Sa Majesté se casse une pince sur le bouclier ${deEq(n)}.`, {});
    if (k === 'taxe') return R('Taxe de passage', `Sa Majesté Pince réclame 10 pièces ${aEq(n)}.`, { [id]: bouge(id, -10) }); if (k === 'moitie') return R('Moitié pour moi', `Sa Majesté prend la moitié des pièces ${deEq(n)}.`, { [id]: bouge(id, -Math.ceil(i.po[id] / 2)) });
    if (k === 'partage' && l.length) { const s = i.ordre.reduce((a, x) => a + i.po[x], 0), p = Math.floor(s / i.ordre.length); i.ordre.forEach(x => { d[x] = bouge(x, p - i.po[x]); }); return R('Tout le monde pareil', `Sa Majesté remet les compteurs à égalité : ${pl(p, 'pièce')} chacun.`, d); }
    if (k === 'valse' && l.length) { const ids = [...i.ordre], ps = ids.map(x => i.pos[x]); ids.forEach((x, j) => { i.pos[x] = ps[(j + 1) % ids.length]; }); return R('Valse royale', 'Toutes les équipes échangent leurs places.', {}, { saut: ids }); }
    if (k === 'couronne') { i.co[id]--; const m = Math.min(...l.map(valeur)), x = alea(l.filter(y => valeur(y) === m)); if (x) i.co[x]++; return R('Une couronne en moins', x ? `Sa Majesté prend une couronne ${aEq(n)} et l’offre ${aEq(nom(x))}.` : 'Sa Majesté garde la couronne.', {}); } if (k === 'sac') { i.sac[id] = []; return R('Fouille royale', `Sa Majesté confisque les objets ${deEq(n)}.`, {}); }
    i.ordre.forEach(x => { d[x] = bouge(x, -5); }); return R('Impôt général', 'Sa Majesté demande 5 pièces à toutes les équipes.', d);
  }
  const plusLoin = (p, n) => { const r = [p]; for (let k = 0; k < n; k++) r.push(aller(r.at(-1))[0]); return r; };
  /** Les événements, région par région : [titre, icône, ce qui se passe]. Chaque fonction rend [texte, pièces gagnées ou perdues, plus]. */
  const EVTS = [
    [['Belle pêche', 'peche', (i, id, n) => { const k = cadeau(id); return donner(id, k) ? [`Au bout de la ligne ${deEq(n)} : ${OBJETS[k].n}.`, {}] : [`${vb(n, 'remonte', 'remontent')} un coffre : 8 pièces.`, { [id]: bouge(id, 8) }]; }], ['Une vieille botte', 'peche', (i, id, n) => [`${vb(n, 'a pêché', 'ont pêché')} une botte. Il y avait 2 pièces dedans.`, { [id]: bouge(id, 2) }]], ['Coup de vent', 'navette', (i, id, n) => { const r = plusLoin(i.pos[id], 4); i.pos[id] = r.at(-1); return [`${vb(n, 'avance', 'avancent')} de 4 cases, voiles gonflées.`, {}, { route: r }]; }], ['Tournée du port', 'gorgee', i => { i.ordre.forEach(x => c.trinquer(x, 1)); return ['Tout le monde trinque : une gorgée pour chaque équipe.', {}]; }, 1]],
    [['La cloche des marées', 'cloche', () => { maree('arret'); return null; }], ['À dos de dauphin', 'peche', (i, id, n) => { const r = plusLoin(i.pos[id], 5); i.pos[id] = r.at(-1); return [`Un dauphin emmène ${n} 5 cases plus loin.`, {}, { route: r }]; }], ['L’huître géante', 'piece', (i, id, n) => [`${vb(n, 'y trouve', 'y trouvent')} une perle : 9 pièces.`, { [id]: bouge(id, 9) }]]],
    [['Montagnes russes', 'huit', (i, id, n) => { const r = plusLoin(i.pos[id], 6); i.pos[id] = r.at(-1); return [`${vb(n, 'file', 'filent')} 6 cases plus loin, les bras en l’air.`, {}, { route: r }]; }], ['Chamboule-tout', 'trophy', (i, id, n) => [`${vb(n, 'fait', 'font')} tomber toutes les boîtes : 8 pièces.`, { [id]: bouge(id, 8) }]], ['Grande tombola', 'cadeau_s', i => { const d = {}; i.ordre.forEach(x => { d[x] = bouge(x, de(6)); }); return ['Chaque équipe a un billet gagnant, plus ou moins gros.', d]; }], ['Le stand de tir', 'ami', (i, id, n) => { const k = cadeau(id); return donner(id, k) ? [`Dans le mille ! ${vb(n, 'gagne', 'gagnent')} : ${OBJETS[k].n}.`, {}] : [`Dans le mille ! 6 pièces.`, { [id]: bouge(id, 6) }]; }]],
    [['Geyser !', 'eau', (i, id, n) => { const p = alea(LIEUX.filter(x => CASES[x][5] !== 3 && !(i.haute && HAUTE.includes(x)))); i.pos[id] = p; return [`${vb(n, 'atterrit', 'atterrissent')} vers ${REGIONS[CASES[p][5]]}.`, {}, { saut: [id] }]; }], ['Le volcan gronde', 'volcan', i => { if (i.lave) return ['La lave coule encore. Mieux vaut ne pas traîner.', {}]; if (++i.volc >= 3) { eruption('arret'); return null; } return [`Le volcan s’échauffe : encore ${3 - i.volc === 1 ? 'une secousse' : 'deux secousses'} avant l’éruption.`, {}]; }], ['Pierres précieuses', 'coffret', (i, id, n) => [`${vb(n, 'ramasse', 'ramassent')} des cristaux : 10 pièces.`, { [id]: bouge(id, 10) }]]],
    [['Bande de singes', 'larcin', (i, id, n) => { const l = autres(); if (!l.length) return [`Ils offrent une banane ${aEq(n)}.`, {}]; const r = riche(l); if (bouclier(r)) return [`Le bouclier ${deEq(nom(r))} les fait fuir.`, {}]; const p = -bouge(r, -6); bouge(id, p); return [`Les singes prennent ${pl(p, 'pièce')} ${aEq(nom(r))} et les donnent ${aEq(n)}.`, { [r]: -p, [id]: p }]; }], ['L’offrande du temple', 'temple', (i, id, n) => { const k = cadeau(id); return donner(id, k) ? [`La statue tend un objet ${aEq(n)} : ${OBJETS[k].n}.`, {}] : ['Le sac est plein : la statue donne 6 pièces.', { [id]: bouge(id, 6) }]; }], ['De liane en liane', 'raccourci', (i, id, n) => { const r = plusLoin(i.pos[id], 4); i.pos[id] = r.at(-1); return [`${vb(n, 'avance', 'avancent')} de 4 cases.`, {}, { route: r }]; }], ['Sables mouvants', 'tornade', (i, id, n) => { const g = bouge(id, -5); note(id, 'mal'); return [`${vb(n, 'y laisse', 'y laissent')} ${pl(-g, 'pièce')}.`, { [id]: g }]; }]],
    [['Fête au village', 'ami', (i, id, n) => { const d = {}; let s = 0; autres().forEach(x => { d[x] = bouge(x, -3); s -= d[x]; }); d[id] = bouge(id, s); return [`C’est l’anniversaire ${deEq(n)} ! Chaque équipe offre 3 pièces.`, d]; }], ['La mouette voleuse', 'mouette', i => { deplacer(0); return ['Elle a déposé la couronne ailleurs.', {}, { cour: 1 }]; }], ['Coup de pouce', 'etoile_v', i => { const m = Math.min(...i.ordre.map(valeur)), l = i.ordre.filter(x => valeur(x) === m); return [`${liste(l.map(nom))}, en bas du classement : 7 pièces.`, Object.fromEntries(l.map(x => [x, bouge(x, 7)]))]; }], ['Chaises musicales', 'echange', (i, id, n) => { const x = alea(autres()); if (!x) return ['Il n’y a plus personne pour jouer.', {}]; [i.pos[id], i.pos[x]] = [i.pos[x], i.pos[id]]; return [`${n} et ${nom(x)} échangent leurs places.`, {}, { saut: [id, x] }]; }]]
  ];
  function evenement() {
    const i = I(), id = qui(), z = CASES[i.pos[id]][5], L = EVTS[z], vus = i.ev[z] ||= []; let l = L.map((_, k) => k).filter(k => !vus.includes(k) && (!L[k][3] || c.apero())); if (!l.length) { vus.length = 0; l = L.map((_, k) => k).filter(k => !L[k][3]); } const k = alea(l); vus.push(k); sfx('magie');
    const r = L[k][2](i, id, nom(id)); if (!r) return; const [x, d, plus = {}] = r, { route, ...p } = plus; dire(L[k][1], L[k][0], x, d, 'arret', { ...p, long: 1.2, evt: z }); i.route = route || null; if (route) i.fin += route.length * PAS;
  }
  /** La couronne numéro j change d'endroit : ni trop près, ni trop loin des équipes. */
  function deplacer(j) { const i = I(), a = i.cour[j]; i.cour[j] = ou(l => l.filter(x => !i.cour.includes(x) && dist(a, x) > 6 && !Object.values(i.pos).includes(x)), 12); }

  /* ---------- La roue ---------- */
  function lot() {
    const i = I(), q = i.quoi, k = i.lot;
    if (q === 'finale') {
      const fin = (t, x, d = {}) => { sfx('fanfare'); annonce(LOTS.finale[k][1], t, x, { d, long: 1.15, finale: 1 }); };
      if (k === 0) { i.cour.push(ou(l => l.filter(x => !i.cour.includes(x) && !Object.values(i.pos).includes(x)), 10)); return fin('Deux couronnes sur l’île !', 'Il y en a maintenant deux à acheter, jusqu’à la fin.'); } if (k === 1) { i.promo = 1; return fin('Couronnes à 10 pièces !', 'Moitié prix pour toutes les équipes, jusqu’à la fin.'); }
      if (k === 2) { const l = [...i.ordre].sort((a, b) => valeur(a) - valeur(b)).slice(0, Math.ceil(i.ordre.length / 2)); return fin('Coup de pouce', `12 pièces pour ${liste(l.map(nom))}.`, Object.fromEntries(l.map(x => [x, bouge(x, 12)]))); } i.ordre.forEach(x => donner(x, cadeau(x))); return fin('Un objet pour chacun', 'Ouvrez votre sac, la fin approche.');
    }
    const id = qui(), n = nom(id), D = (ic, t, x, d, puis, p) => dire(ic, t, x, d, puis, p);
    if (k === 0) { sfx('fanfare'); return D('piece', '+10 pièces', `La roue sourit ${aEq(n)}.`, { [id]: bouge(id, 10) }); } if (k === 1) { const o = cadeau(id), ok = donner(id, o); sfx('magie'); return D(ok ? OBJETS[o].i : 'piece', ok ? OBJETS[o].n : 'Sac plein', ok ? OBJETS[o].x : '6 pièces à la place.', ok ? {} : { [id]: bouge(id, 6) }); }
    if (k === 2) { sfx('buzz-perdu'); note(id, 'mal'); return D('piege', 'Perdu !', `${vb(n, 'laisse', 'laissent')} 5 pièces dans la fente.`, { [id]: bouge(id, -5) }); } if (k === 3) { sfx('buzz-piece'); return D('piece', '+5 pièces', 'C’est toujours ça de pris.', { [id]: bouge(id, 5) }); }
    if (k === 4) { sfx('tadam'); return D('de', 'On rejoue !', `${vb(n, 'relance', 'relancent')} le dé tout de suite.`, {}, 'rejoue'); } if (k === 5) { const l = autres(); if (!l.length) return arret(); const r = riche(l), p = bouclier(r) ? 0 : -bouge(r, -8); bouge(id, p); sfx('oooh'); return D('larcin', 'Au voleur !', p ? `${vb(n, 'prend', 'prennent')} ${pl(p, 'pièce')} ${aEq(nom(r))}.` : `Le bouclier ${deEq(nom(r))} a tenu bon.`, p ? { [r]: -p, [id]: p } : {}); }
    if (k === 6) { i.bon[id] = 1; sfx('caisse'); return D('soldes', 'Un bon de réduction', `La prochaine couronne ${deEq(n)} sera à moitié prix.`); } if (k === 7) { i.co[id]++; sfx('fanfare'); return D('couronne', 'Une couronne gratuite !', `Quelle chance, ${n} !`, {}, 'arret', { gagne: 1, long: 1.5 }); }
    const d = {}; i.ordre.forEach(x => { d[x] = bouge(x, 4); }); sfx('buzz-piece'); return D('cagnotte', 'Pluie de pièces', '4 pièces pour toutes les équipes.', d);
  }

  /* ---------- Les choix ---------- */
  const acteur = () => { const i = I(); return i.et === 'choix' || i.et === 'roue' && i.quoi === 'finale' ? i.elec : i.q >= 0 ? qui() : null; };
  /** Ce que l'équipe peut faire maintenant : { id, t : la consigne, l : [{ v, t, s, i }], d : le choix par défaut }. */
  function options() {
    const i = I(); if (!actif()) return null; const id = acteur(); if (!id || !eq(id)) return null; const o = (v, t, s, ic, plus) => ({ v, t, s, i: ic, ...plus });
    switch (i.et) {
      case 'de': return { id, t: 'À vous de jouer !', l: [o('de', 'Lancer le dé', i.boul[id] ? 'Un boulet au pied : 3 au maximum' : i.nd > 1 ? `${i.nd} dés cette fois` : '', 'de', { gros: 1 }), ...(i.joue ? [] : i.sac[id].map((k, j) => ({ k, j })).filter(x => !OBJETS[x.k].seul && !(OBJETS[x.k].sur && i.ordre.length < 2)).map(({ k, j }) => o('o' + j, OBJETS[k].n, OBJETS[k].x, OBJETS[k].i)))], d: 'de' };
      case 'combien': return { id, t: 'Quel résultat voulez-vous ?', l: Array.from({ length: FACES }, (_, n) => o(String(n + 1), String(n + 1), '', '')), mini: 1, d: String(Math.min(FACES, Math.max(1, couronneLa(i.pos[id])))) };
      case 'cible': { const t = { aimant: 'À qui prenez-vous 8\u00a0pièces\u00a0?', echange: 'Avec qui échangez-vous votre place\u00a0?', boulet: 'À qui attachez-vous le boulet\u00a0?', larcin: 'Dans quel sac fouillez-vous\u00a0?' }[i.obj], s = x => i.obj === 'echange' ? `à ${pl(couronneLa(i.pos[x]), 'case')} de la couronne` : i.obj === 'larcin' ? i.sac[x].length ? i.sac[x].map(k => OBJETS[k].n).join(', ') : 'Sac vide' : i.obj === 'aimant' ? pl(i.po[x], 'pièce') : `${pl(i.co[x], 'couronne')}`; const l = autres().map(x => o(x, nom(x), s(x), '', { eq: x, off: i.obj === 'larcin' && !i.sac[x].length ? 1 : 0 })); return { id, t, l: [...l, o('non', 'Finalement, non', '', 'no')], d: 'non' }; }
      case 'route': { const s = aller(i.pos[id]), l = s.map(n => { const r = ROUTES[n], k = Math.min(...i.cour.map(x => distance(n, x, i.haute))) + 1; return o(String(n), r[0], `${r[2]} Couronne à ${pl(k, 'case')}.`, r[1], { d: k }); }); return { id, t: `Quel chemin ? Encore ${pl(i.reste, 'case')} à faire`, l, d: l.reduce((a, b) => b.d < a.d ? b : a).v }; }
      case 'couronne': { const p = prix(id); return { id, t: 'Acheter la couronne ?', l: [o('oui', `Oui, pour ${p} pièces`, `Il vous en restera ${i.po[id] - p}`, 'couronne', { gros: 1 }), o('non', 'Non, on garde nos pièces', '', 'no')], d: 'oui' }; }
      case 'boutique': return { id, t: i.solde ? 'Le marché, à moitié prix' : 'Le marché', l: [...i.etal.map(k => { const p = cout(id, k), x = OBJETS[k]; return o(k, x.n, x.x, x.i, { p, off: p > i.po[id] ? 1 : 0 }); }), o('non', 'Rien, merci', '', 'no')], d: 'non' };
      case 'capitaine': { const l = autres(); return { id, t: 'Que doit voler le capitaine ?', l: [...l.filter(x => i.po[x] > 0).map(x => o('p' + x, `Des pièces ${aEq(nom(x))}`, `${pl(i.po[x], 'pièce')} dans la caisse. C’est gratuit.`, '', { eq: x })), ...l.filter(x => i.co[x] > 0).map(x => o('c' + x, `Une couronne ${aEq(nom(x))}`, `${pl(i.co[x], 'couronne')} à prendre`, '', { eq: x, p: VOL, off: i.po[id] < VOL ? 1 : 0 })), o('non', 'Rien du tout', '', 'no')], d: i.po[riche(l)] > 0 ? 'p' + riche(l) : 'non' }; }
      case 'navette': return { id, t: 'Prendre la navette ?', l: [...ESCALES.map(([p, t]) => o(String(p), t, `Couronne à ${pl(couronneLa(p), 'case')}`, 'navette', { p: PASSAGE })), o('non', 'On continue à pied', '', 'no')], d: 'non' };
      case 'coffres': return { id, t: 'Quel coffre ouvrez-vous ?', l: ['À gauche', 'Au milieu', 'À droite'].map((t, j) => o(String(j), t, '', 'coffret')), trio: 1, d: String(de(3) - 1) };
      case 'roue': return { id, t: i.quoi === 'finale' ? 'La roue de la dernière chance' : 'La roue de la chance', l: [o('go', 'Lancer la roue', '', 'roue', { gros: 1 })], d: 'go' };
      case 'question': return { id, t: i.qu.q, l: i.qu.ch.map((x, j) => o(String(j), x, '', '')), abcd: 1, d: '' };
      case 'defi': return { id, t: 'Qui défiez-vous en duel ?', l: autres().map(x => o(x, nom(x), `${pl(i.po[x], 'pièce')}${ami(x) ? `, et l’aide ${deAmi(i.ami.k)}` : ''}`, '', { eq: x })), d: alea(autres()) };
      case 'choix': return { id, t: 'Quelle épreuve pour ce tour ?', l: i.choix.map(k => o(k, '', '', '', { ep: k })), d: alea(i.choix) };
    } return null;
  }
  /** L'équipe (ou quelqu'un pour elle) a choisi. */
  function agir(v) {
    const i = I(), o = options(); if (!o) return passer(); const x = o.l.find(y => y.v === v && !y.off); if (!x && !(i.et === 'question' && v === '')) return; const id = o.id, n = nom(id);
    const servir = j => { const k = i.sac[id][j]; i.sac[id].splice(j, 1); i.joue = 1; note(id, 'obj'); return k; };
    switch (i.et) {
      case 'de': {
        if (v === 'de') return rouler(); const j = +v.slice(1), k = i.sac[id][j]; if (k === 'double' || k === 'triple') { servir(j); i.nd = k === 'double' ? 2 : 3; return rouler(); }
        if (k === 'choisi') return etape('combien', delai(id, 12), { obj: j }); if (OBJETS[k].sur) return etape('cible', delai(id, 14), { obj: k, slot: j }); servir(j);
        if (k === 'fusee') { i.pos[id] = i.cour.reduce((a, b) => dist(i.pos[id], b) < dist(i.pos[id], a) ? b : a); i.fait = []; i.reste = 0; sfx('souffle'); return dire('fusee', 'Décollage !', `${vb(n, 'file', 'filent')} droit sur la couronne.`, {}, 'arret', { saut: [id] }); }
        if (k === 'oursin') { i.ours[i.pos[id]] = id; sfx('buzz-boing'); return dire('oursin', 'Oursin posé', `Attention où vous mettez les pieds, il attend sur la case ${deEq(n)}.`, {}, 'de'); } if (k === 'cloche') return maree('de'); deplacer(0); sfx('magie'); return dire('mouette', 'La couronne s’envole', 'La mouette l’a déposée ailleurs sur l’île.', {}, 'de', { cour: 1 });
      }
      case 'combien': servir(i.obj); i.fixe = +v; return rouler();
      case 'cible': {
        if (v === 'non') return aToi(); servir(i.slot); if (i.obj !== 'echange' && bouclier(v)) { sfx('buzz-boing'); return dire('bouclier', 'Bloqué !', `Le bouclier ${deEq(nom(v))} a tout arrêté.`, {}, 'de'); }
        if (i.obj === 'aimant') { const p = -bouge(v, -8); bouge(id, p); sfx('oooh'); return dire('aimant', 'Au voleur !', `${vb(n, 'prend', 'prennent')} ${pl(p, 'pièce')} ${aEq(nom(v))}.`, { [v]: -p, [id]: p }, 'de'); } if (i.obj === 'boulet') { i.boul[v] = 1; sfx('buzz-perdu'); return dire('boulet', 'Un boulet au pied', `Le prochain dé ${deEq(nom(v))} ne dépassera pas 3.`, {}, 'de'); }
        if (i.obj === 'larcin') { const s = i.sac[v], k = s.splice(Math.floor(Math.random() * s.length), 1)[0]; donner(id, k); sfx('oooh'); return dire(OBJETS[k].i, 'Main baladeuse', `${vb(n, 'repart', 'repartent')} avec : ${OBJETS[k].n}.`, {}, 'de'); } [i.pos[id], i.pos[v]] = [i.pos[v], i.pos[id]]; sfx('magie'); return dire('echange', 'On échange !', `${n} et ${nom(v)} changent de place.`, {}, 'de', { saut: [id, v] });
      }
      case 'route': sfx('tap'); return avancer(+v);
      case 'couronne': { if (v !== 'oui') return arret(); const p = prix(id), j = i.cour.indexOf(i.pos[id]), d = i.pos[id]; i.po[id] -= p; note(id, 'dep', p); delete i.bon[id]; i.co[id]++; sfx('fanfare'); deplacer(j); return dire('couronne', 'Une couronne !', `${vb(n, 'a', 'ont')} maintenant ${pl(i.co[id], 'couronne')}. La prochaine est dans ${REGIONS[CASES[i.cour[j]][5]]}, à ${pl(dist(d, i.cour[j]), 'case')}.`.replace('dans le port', 'au port').replace('dans le lagon', 'au lagon').replace('dans la fête foraine', 'à la fête foraine').replace('dans le volcan', 'près du volcan').replace('dans le village', 'au village'), { [id]: -p }, 'avance', { gagne: 1, cour: 1, vise: i.cour[j], long: 1.6 }); }
      case 'boutique': { if (v === 'non') { sfx('tap'); return arret(); } const p = cout(id, v); i.po[id] -= p; note(id, 'dep', p); i.sac[id].push(v); sfx('caisse'); return dire(OBJETS[v].i, OBJETS[v].n, `${vb(n, 'range', 'rangent')} l’objet dans ${les(n) ? 'leur' : 'son'} sac.`, { [id]: -p }, 'avance'); }
      case 'capitaine': { if (v === 'non') { sfx('tap'); return arret(); } const x = v.slice(1), C = (t, y, d = {}, p = {}) => dire('capitaine', t, y, d, 'avance', { cap: 1, ...p }); if (v[0] === 'c') { i.po[id] -= VOL; note(id, 'dep', VOL); if (bouclier(x)) { sfx('buzz-boing'); return C('Raté !', `Le bouclier ${deEq(nom(x))} a protégé la couronne.`, { [id]: -VOL }); } i.co[x]--; i.co[id]++; sfx('fanfare'); return C('Une couronne volée !', `Le capitaine la prend ${aEq(nom(x))} et la donne ${aEq(n)}.`, { [id]: -VOL }, { gagne: 1, long: 1.4 }); } if (bouclier(x)) { sfx('buzz-boing'); return C('Raté !', `Le bouclier ${deEq(nom(x))} a tenu bon.`); } const g = -bouge(x, -(4 + de(8))); bouge(id, g); sfx('oooh'); return C('À l’abordage !', `Le capitaine rapporte ${pl(g, 'pièce')} de chez ${nom(x)}.`, { [x]: -g, [id]: g }); }
      case 'navette': { if (v === 'non') { sfx('tap'); return arret(); } i.po[id] -= PASSAGE; note(id, 'dep', PASSAGE); i.pos[id] = +v; const z = CASES[+v][5]; if (!i.tamp[id].includes(z)) i.tamp[id].push(z); sfx('souffle'); return dire('navette', 'Larguez les amarres !', `${vb(n, 'débarque', 'débarquent')} : ${ESCALES.find(e => e[0] === +v)[1].toLowerCase()}.`, { [id]: -PASSAGE }, 'avance', { saut: [id], bateau: 1 }); }
      case 'coffres': { const r = Math.random(), j = +v; if (r < .62 && i.sac[id].length < SAC) { const k = r < .06 ? 'fusee' : r < .12 ? 'triple' : cadeau(id); donner(id, k); sfx('magie'); return dire(OBJETS[k].i, OBJETS[k].n, OBJETS[k].x, {}, 'arret', { coffre: j, long: 1.2 }); } if (r < .88) { sfx('buzz-piece'); return dire('piece', '+8 pièces', `Le coffre était plein, bien vu ${n}.`, { [id]: bouge(id, 8) }, 'arret', { coffre: j }); } sfx('trombone'); return dire('coffret', 'Vide !', 'Il n’y avait qu’un peu de sable.', {}, 'arret', { coffre: j }); }
      case 'roue': { sfx('roulement'); const L = LOTS[i.quoi], k = Math.floor(Math.random() * L.length); return etape('tourne', 4.6, { lot: k }); }
      case 'question': { const q = i.qu, bon = v !== '' && +v === q.bon, m = 6 * multi(id); if (bon) bouge(id, m); note(id, bon ? 'bon' : 'faux'); sfx(bon ? 'juste' : 'faux'); return etape('reponse', 3.2 + lu(q.anec) * .8, { rep: v === '' ? -1 : +v, msg: { d: bon ? { [id]: m } : {}, id, m } }); }
      case 'defi': note(id, 'duel'); return c.duel(id, v);
      case 'choix': i.k = v; i.vues.push(v); sfx('tadam'); return etape('elu', i.forme.t === 'solo' ? 2.4 : 4.2);
    }
  }
  /** Le temps est écoulé, ou on force la suite : chaque étape sait ce qui vient après. */
  function passer() {
    const i = I(); if (!actif()) return; const o = options(); if (o) return agir(o.d);
    switch (i.et) {
      case 'arrivee': return ordonner(); case 'ordre': i.jets = null; return tour(); case 'tour': case 'annonce': return annoncer(); case 'tourne': return lot(); case 'bouge': return arret();
      case 'roule': if (i.paire) { i.paire = 0; const id = qui(); sfx('fanfare'); return dire('des', i.de.length > 2 ? 'Un triple !' : 'Un double !', `${i.de.length > 2 ? 30 : 10} pièces pour ${nom(id)}.`, { [id]: bouge(id, i.de.length > 2 ? 30 : 10) }, 'pars'); } return avancer();
      case 'case': { const p = i.puis, m = i.msg; i.msg = null; i.route = null; if (p === 'de') return aToi(); if (p === 'rejoue') { Object.assign(i, { nd: 1, fixe: 0, fait: [], joue: 1 }); return aToi(); } if (p === 'pars') return avancer(); if (p === 'duel') { note(qui(), 'duel'); return c.duel(qui(), m.contre); } return arret(); }
      case 'reponse': i.qu = null; return arret(); case 'elu': return c.lancer(i.k); case 'gains': c.fermer(); i.forme = null; return i.t >= i.n ? bonus(0) : tour(); case 'bonus': return bonus(i.b + 1);
    }
  }

  /* ---------- L'épreuve du tour ---------- */
  /** Qui joue avec qui : chacun pour soi, deux camps, ou une équipe seule contre toutes les autres. */
  function formation() { const i = I(), l = melange(i.ordre), n = l.length, r = Math.random(); if (i.vedette || n < 3 || r < .5) return { t: 'solo' }; if (n % 2 === 0 && r < .85) return { t: 'camps', a: l.slice(0, n / 2), b: l.slice(n / 2) }; const m = [...i.ordre].sort((a, b) => valeur(b) - valeur(a))[0]; return { t: 'seul', a: [m], b: l.filter(x => x !== m) }; }
  function choisirEpreuve() {
    const i = I(), l = [...new Set(G().pool.map(p => p.k))].filter(c.tirable); let r = l.filter(k => !i.vues.includes(k)); if (r.length < 3) { const d = i.vues.slice(-Math.min(3, l.length - 1)); r = [...r, ...melange(l.filter(k => !r.includes(k) && !d.includes(k)))]; if (r.length < 3) r = [...new Set([...r, ...l])]; i.vues = i.vues.slice(-3); }
    const m = Math.min(...i.ordre.map(valeur)); i.elec = i.vedette ? i.vedette.id : alea(i.ordre.filter(x => valeur(x) === m)); i.q = -1; i.msg = null; const ch = melange(r).slice(0, 3); if (!ch.length) return i.t >= i.n ? bonus(0) : tour(); sfx('revele'); etape('choix', delai(i.elec, 18), { choix: ch, forme: formation() });
  }
  /** Les points de l'épreuve deviennent des pièces. */
  function apresEpreuve() {
    const i = I(), g = G(), v = i.vedette, f = i.forme || { t: 'solo' }, l = g.eq.map(e => ({ id: e.id, p: e.s - (e.av || 0) + (v?.id === e.id ? 1 : 0) })).sort((a, b) => b.p - a.p), d = {}, haut = l[0]?.p, egal = l.every(x => x.p === haut), msg = { d }; let gagnants = l.filter(x => x.p === haut).map(x => x.id);
    const camp = ids => ids.filter(x => eq(x)), A = camp(f.a || []), B = camp(f.b || []);
    if (f.t !== 'solo' && A.length && B.length) {
      const moy = s => s.reduce((a, x) => a + (l.find(y => y.id === x)?.p || 0), 0) / s.length, a = moy(A), b = moy(B), nul = Math.abs(a - b) < .001, w = nul ? [] : a > b ? A : B, gros = f.t === 'seul' ? w === A ? 14 : 7 : 9; [...A, ...B].forEach(x => { d[x] = bouge(x, nul ? 5 : w.includes(x) ? gros : 3); if (w.includes(x)) note(x, 'ep'); }); gagnants = nul ? [...A, ...B] : w;
      msg.camps = { t: f.t, a: A, b: B, g: nul ? '' : w === A ? 'a' : 'b', pa: +a.toFixed(1), pb: +b.toFixed(1) }; msg.egal = nul ? 1 : 0;
    } else { l.forEach(x => { const r = l.findIndex(y => y.p === x.p); d[x.id] = bouge(x.id, egal ? 5 : l.length === 2 && r ? 5 : GAINS[Math.min(r, 3)]); if (!egal && x.p === haut) note(x.id, 'ep'); }); msg.egal = egal ? 1 : 0; }
    msg.rang = l.map(x => [x.id, x.p, l.findIndex(y => y.p === x.p) + 1]);
    if (i.cag && !msg.egal) { const p = Math.floor(i.cag / gagnants.length); gagnants.forEach(x => { d[x] += bouge(x, p); }); msg.cag = [i.cag, gagnants]; i.cag = 0; }
    if (v) { const t = l.filter(x => x.p === haut).map(x => x.id), w = t.includes(v.id) ? v.id : alea(t); i.ami = { k: v.k, id: w, r: AMI_TOURS }; i.vedette = null; msg.ami = [v.k, w]; }
    g.phase = 'ile'; c.boire(); etape('gains', 0, { msg });
  }
  /** Le duel est fini : les points du duel étaient les pièces des équipes. */
  function apresDuel(de, a) {
    const i = I(), g = G(), d = {}; if (!eq(de) || !eq(a)) { g.phase = 'ile'; return suivant(); } for (const x of [de, a]) { const e = eq(x); d[x] = e.s - (i.po[x] || 0); i.po[x] = Math.max(0, e.s); } g.eq.forEach(e => { e.s = e.av = 0; }); g.phase = 'ile'; const w = d[de] > 0 ? de : a, p = w === de ? a : de; if (d[de] > 0) c.trinquer(p);
    let plus = ''; if (i.ami?.id === p) { i.ami.id = w; plus = ` ${maj(AMIS[i.ami.k].n)} change de camp !`; }
    if (d[de] > 0) dire('face', 'Duel gagné !', `${vb(nom(de), 'prend', 'prennent')} ${pl(d[de], 'pièce')} ${aEq(nom(a))}.${plus}`, d); else dire('face', 'Duel terminé', `${nom(a)} ${les(nom(a)) ? 'gardent leurs' : 'garde ses'} pièces.${plus}`, d);
  }

  /* ---------- La fin ---------- */
  const PRIMES = { ep: ['Prime des champions', 'le plus d’épreuves gagnées', 'trophy'], evt: ['Prime des curieux', 'le plus d’événements', 'etoile_v'], pas: ['Prime des marcheurs', 'le plus de cases parcourues', 'de'], mal: ['Prime de la poisse', 'le plus de pièges et de mauvais coups', 'piege'], obj: ['Prime des bricoleurs', 'le plus d’objets utilisés', 'cadeau_s'], dep: ['Prime des dépensiers', 'le plus de pièces dépensées', 'boutique'] };
  function bonus(b) {
    const i = I(); if (!b) i.primes = melange(Object.keys(PRIMES)); i.nb = b ? i.nb : 0; const max = i.n < 8 ? 2 : 3;
    while (i.nb < max && i.primes.length) { const k = i.primes.shift(), [t, x, ic] = PRIMES[k], m = Math.max(...i.ordre.map(id => i.st[id]?.[k] || 0)), l = m > 0 ? i.ordre.filter(id => (i.st[id]?.[k] || 0) === m) : []; if (!l.length || l.length > Math.max(1, Math.floor(i.ordre.length / 2))) continue; i.nb++; l.forEach(id => i.co[id]++); i.q = -1; sfx('fanfare'); return etape('bonus', 5, { b: b + 1, msg: { ic, t, x: `Une couronne pour ${x} : ${liste(l.map(nom))}.`, d: {}, l } }); }
    finir();
  }
  /** Les couronnes et les pièces deviennent le score final : une couronne vaut 1000, une pièce vaut 1. */
  function finir() { const g = G(); g.eq.forEach(e => { e.s = Math.max(0, valeur(e.id) || 0); e.av = e.s; e.co = I().co[e.id] || 0; e.po = I().po[e.id] || 0; }); c.terminer(); }

  /* ---------- Le temps qui passe ---------- */
  const PARLE = ['tour', 'case', 'annonce', 'reponse', 'bonus', 'elu']; // on laisse le présentateur finir sa phrase
  /** Vrai si une étape vient de s'enchaîner. */
  function battre() { if (!actif() || G().pause) return false; const i = I(); if (!i.fin || Date.now() < i.fin || PARLE.includes(i.et) && Date.now() < i.fin + 6000 && c.parle()) return false; i.fin = 0; passer(); return true; }
  const decaler = d => { const i = I(); if (!i) return; if (i.fin) i.fin += d; i.deb += d; };
  /** Ce que tous les écrans reçoivent. */
  function vue(e) {
    const i = I(); if (!i) return undefined; const v = { k2: enFin(i) ? 2 : 1, q: acteur() };
    for (const k of ['n', 't', 'et', 'no', 'ordre', 'pos', 'po', 'co', 'cour', 'fin', 'deb', 'dur', 'msg', 'nd', 'sac', 'haute', 'volc', 'lave', 'solde', 'promo', 'tir', 'cag', 'ours', 'tamp', 'ami', 'venu', 'vedette', 'boul']) if (i[k] !== undefined && i[k] !== null) v[k] = i[k];
    if (['roule', 'bouge'].includes(i.et)) { v.de = i.de; v.reste = i.reste; v.plus = i.plus; } if (i.route) v.route = i.route; if (i.gl?.length && i.et === 'bouge') v.gl = i.gl; if (i.et === 'ordre') v.jets = i.jets; if (i.et === 'roue' || i.et === 'tourne') { v.quoi = i.quoi; if (i.et === 'tourne') { v.lot = i.lot; if (i.quoi === 'finale') v.q = i.elec; } } if (['choix', 'elu'].includes(i.et)) v.forme = i.forme; if (i.et === 'couronne') v.prix = prix(qui()); if (i.et === 'cible') v.obj = i.obj; if (i.et === 'elu') v.k = i.k; if (i.et === 'reponse') Object.assign(v, { qu: { ...i.qu }, rep: i.rep });
    const o = options(); if (o) { const { d, ...p } = o; v.o = p; v.moi = !!e && o.id === e.id; } if (i.et === 'question') { v.qu = { q: e ? '' : i.qu.q, th: i.qu.th }; if (e) v.o.t = 'Votre réponse ?'; } return v; // la question ne s’affiche jamais sur les téléphones
  }
  /** Ce que la voix du présentateur lit. */
  function aDire() {
    const i = I(), m = i.msg, phrase = () => [`${m.t}${/[!?…]$/.test(m.t) ? '' : '.'}`.replace('+', 'Plus ').replace('−', 'Moins '), m.x];
    switch (i.et) {
      case 'arrivee': return { l: ['Bienvenue sur l’Île aux Couronnes !', ...REGLES], attente: 1800 }; case 'annonce': return { l: phrase(), attente: 500 }; case 'couronne': return { l: [`La couronne est à ${prix(qui())} pièces. Vous la prenez ?`] }; case 'case': return m ? { l: phrase(), vite: 1 } : null;
      case 'capitaine': return { l: ['Le capitaine Aileron vous attend. Que doit-il voler ?'] }; case 'roue': return i.quoi === 'finale' ? { l: ['Dernière ligne droite ! Tout compte double.', `${vb(nom(i.elec), 'lance', 'lancent')} la roue de la dernière chance.`] } : null;
      case 'question': return { l: [i.qu.q, ...i.qu.ch] }; case 'reponse': return { l: [`${i.rep === i.qu.bon ? 'Bravo' : 'Eh non'}, la réponse était : ${i.qu.ch[i.qu.bon]}.`] }; case 'choix': return { l: [`${vb(nom(i.elec), 'choisit', 'choisissent')} la prochaine épreuve.`] }; case 'elu': return i.forme.t === 'solo' ? null : { l: [i.forme.t === 'seul' ? `${nom(i.forme.a[0])} contre tous les autres !` : `${liste(i.forme.a.map(nom))}, contre ${liste(i.forme.b.map(nom))} !`] }; case 'bonus': return { l: [`${m.t}. ${m.x}`] };
    } return null;
  }
  return { actif, neuf, battre, valeur, agir, passer, options, vue, accorder, apresEpreuve, apresDuel, decaler, finir() { const i = I(), g = G(), dernier = i.et === 'bonus' && g.phase === 'ile'; g.phase = 'ile'; i.q = -1; i.msg = null; dernier ? finir() : bonus(0); }, corriger(id, n) { bouge(id, n); }, aDire, attend: () => actif() && ['arrivee', 'gains'].includes(I().et) };
}
export const REGLES = ['Lancez le dé depuis votre téléphone et explorez l’île.', `Une couronne coûte ${PRIX} pièces. Dès qu’elle est achetée, une autre apparaît ailleurs.`, 'À la fin de chaque tour, une épreuve rapporte des pièces.', 'Le plus de couronnes gagne. En cas d’égalité, on compte les pièces.'];
