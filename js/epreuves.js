// Les 39 épreuves. Chaque moteur décrit : init, scène publique, commandes du maître du jeu, actions, messages des équipes.
import { BANQUES, BAC, THEMES, STYLES, melange, tirer, marquerVue } from './contenu.js';
import { h, pl } from './ui.js';

const nettoie = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const B = (a, l, k = '', i = '', v = '') => ({ a, l, k, i, v });
const sansTel = H => H.eq().filter(e => !e.cid);
const suite = (R) => R.i + 1 >= R.items.length ? B('suivant', 'Fin de l’épreuve', 'go', 'trophy') : B('suivant', 'Question suivante', 'go', 'next');
const avancer = (R, H, prep) => { H.stop(); H.extrait('stop'); R.i++; if (R.i >= R.items.length) return H.fin(); prep(R, H); };
const suiviRep = (R, H) => { const l = H.eq().filter(e => e.cid); return l.length ? `<div class="mj-ligne"><span>Réponses reçues</span>${l.map(e => H.puceEq(e, '', '', R.rep[e.id] ? '✓' : '…')).join('')}</div>` : ''; };
const toutes = (R, H) => { const l = H.eq().filter(e => e.cid && H.enLigne(e)); return l.length > 0 && !sansTel(H).length && l.every(e => R.rep[e.id]); };

// Drapeaux presque identiques : jamais proposés ensemble.
const JUMEAUX = [['mc', 'id', 'pl', 'sg'], ['nl', 'lu'], ['ro', 'td'], ['ie', 'ci'], ['au', 'nz'], ['si', 'sk']];
const jumeaux = (a, b) => JUMEAUX.some(g => g.includes(a) && g.includes(b));
/* ---------- Buzzer ---------- */
const VALEUR = { buzz: 2, emoji: 2, repliques: 2, bte: 2, duel: 1, voyelles: 2, anagrammes: 2, commun: 2, phrase: 2, traduit: 2 };
const majus = s => s.toUpperCase().replace(/Œ/g, 'OE').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const sansVoyelles = s => majus(s).replace(/[’'-]/g, ' ').replace(/[AEIOUY]/g, '').split(/\s+/).filter(Boolean).join('  ');
const secouer = s => { const a = [...majus(s)]; let m; do m = melange(a); while (m.join('') === a.join('')); return m.join(' '); };
const buzzer = {
  init(R, H, n) {
    const k = R.k;
    if (k === 'duel') { R.items = H.tirer('duel', n).flatMap(g => melange(g.items).slice(0, 8).map((x, j) => ({ lab: g.q, q: x.p, ch: g.ch, rep: g.ch[x.n], note: x.note, neuf: j === 0 }))); }
    else R.items = H.tirer(k, n).map(x => {
      if (k === 'btm') return { lab: STYLES[x.s], m: x, rep: `${x.w} — ${x.a}`, titre: x.w, art: x.a };
      if (k === 'bte') return { lab: { Film: 'Quel film ?', 'Série': 'Quelle série ?', Disney: 'Quel Disney ?', Anime: 'Quel anime ?', 'Dessin animé': 'Quel dessin animé ?', 'Jeu vidéo': 'Quel jeu vidéo ?' }[x.s], m: x, rep: x.o, note: `« ${x.w} », ${x.a}` };
      if (k === 'indices') return { lab: 'Qui suis-je ?', ind: x.ind, rep: x.r };
      if (k === 'emoji') return { lab: { Film: 'Quel film ?', 'Série': 'Quelle série ?', Chanson: 'Quelle chanson ?', 'Jeu vidéo': 'Quel jeu vidéo ?', Anime: 'Quel anime ?', Expression: 'Quelle expression ?', Livre: 'Quel livre ?', Conte: 'Quel conte ?' }[x.type], emo: x.q, rep: x.r };
      if (k === 'repliques') return { lab: { marque: 'De quelle marque est ce slogan ?', hist: 'Qui a dit ça ?' }[x.th] || 'D’où vient cette réplique ?', q: x.q, rep: x.r, note: x.note };
      if (k === 'voyelles') return { lab: x.type + ' sans voyelles', mot: sansVoyelles(x.q), rep: x.q };
      if (k === 'anagrammes') return { lab: x.type, mot: secouer(x.q), rep: x.q };
      if (k === 'commun') return { lab: 'Quel est leur point commun ?', puces: melange(x.l).map(v => [v, 0]), rep: x.r, note: x.note };
      if (k === 'phrase') return { lab: x.th === 'marque' ? 'Finissez le slogan' : 'Finissez la phrase', q: x.q, rep: x.r };
      if (k === 'traduit') return { lab: { Chanson: 'Quel est le vrai titre de cette chanson ?', Film: 'Quel est le vrai titre de ce film ?', 'Série': 'Quel est le vrai titre de cette série ?', 'Jeu vidéo': 'Quel est le vrai titre de ce jeu ?' }[x.type], q: `« ${x.q} »`, rep: x.r, note: x.note };
      return { lab: THEMES[x.th], q: x.q, rep: x.r, note: x.note };
    });
    buzzer.prep(R, H);
  },
  prep(R, H) { R.res = []; R.hors = []; R.main = null; R.nb = 1; R.etape = 'ouvert'; R.son = false; const x = R.items[R.i]; if (x.m) H.extrait('charger', x.m); H.ouvrir(); },
  scene(R, t, H) {
    const x = R.items[R.i], rev = R.etape === 'reveal', s = { lab: x.lab, q: x.q, emo: x.emo, ch: x.ch, mot: x.mot, puces: x.puces, gros: !!x.puces };
    if (x.ind) s.ind = x.ind.slice(0, R.nb);
    if (x.ind && !rev) s.info = `${pl(6 - R.nb, 'point')} en jeu`;
    if (x.m) s.disque = { on: R.son, cov: rev ? x.m.c : null };
    if (rev) { s.rep = x.rep; s.note = x.note; s.res = R.res; if (x.ch) s.bon = x.ch.indexOf(x.rep); }
    s.main = R.etape === 'main' ? R.main : null;
    if (x.puces) s.lu = 1;
    if (t) s.in = rev ? { k: 'attente', t: '' } : { k: 'buzz', main: R.main, ouvert: R.etape === 'ouvert', hors: R.hors.includes(t) };
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { sec: h(x.rep), note: x.note, btns: [], plus: '' };
    if (x.m && (R.son || R.etape === 'reveal')) o.plus += `<div class="mj-ligne">${R.son ? '<button data-a="pause" class="b moyen">Pause</button>' : `<button data-a="jouer" class="b moyen go">${R.etape === 'reveal' ? 'Écouter la suite' : 'Lancer l’extrait'}</button>`}<button data-a="debut" class="b moyen">Reprendre au début</button></div>`;
    if (R.etape === 'ouvert') {
      if (x.ind && R.nb < 5) o.btns.push(B('indice', 'Indice suivant', 'go', 'plus'));
      if (x.m && !R.son) o.btns.push(B('jouer', 'Lancer l’extrait', 'go', 'play'));
      o.btns.push(B('reveler', 'Personne ne trouve', '', 'eye'));
      o.plus += `<div class="mj-ligne"><span>Main levée ?</span>${H.eq().filter(e => !R.hors.includes(e.id)).map(e => H.puceEq(e, 'donner', e.id, '')).join('')}</div>`;
    }
    if (R.etape === 'main') {
      if (R.k === 'btm') o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', 'Titre', 'ok', '', '1:Titre'), B('juste', 'Artiste', 'ok', '', '1:Artiste'), B('juste', 'Les deux +3', 'ok', 'ok', '3:Titre et artiste')];
      else { const v = x.ind ? 6 - R.nb : VALEUR[R.k]; o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${v}`, 'ok', 'ok', `${v}:Bonne réponse`)]; }
      o.plus = '<div class="mj-ligne"><button data-a="annuler" class="b petit">Annuler ce buzz</button></div>';
    }
    if (R.etape === 'reveal') o.btns = [suite(R)];
    return o;
  },
  buzz(R, H, t) { if (R.etape !== 'ouvert' || R.hors.includes(t)) return; R.etape = 'main'; R.main = t; if (R.son) { H.extrait('stop'); R.son = false; } H.sfx('buzz-' + (H.team(t)?.b || 'klaxon')); H.chrono(R.items[R.i].m ? 10 : 8); },
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'jouer' || a === 'debut') { R.son = true; H.extrait(a); if (R.etape === 'ouvert') H.ouvrir(); }
    if (a === 'pause') { R.son = false; H.extrait('stop'); }
    if (a === 'indice' && R.nb < 5) { R.nb++; H.sfx('revele'); }
    if (a === 'donner') { R.qui = ''; buzzer.buzz(R, H, v); }
    if (a === 'annuler' && R.etape === 'main') { H.stop(); R.etape = 'ouvert'; R.main = null; H.ouvrir(); }
    if (a === 'juste' && R.etape === 'main') { const [p, txt] = v.split(':'); H.stop(); H.gagne(R.main, +p, txt); R.etape = 'reveal'; H.sfx('juste'); if (x.m) { R.son = true; H.extrait('jouer'); } }
    if (a === 'faux' && R.etape === 'main') { H.stop(); H.sfx('faux'); R.hors.push(R.main); R.main = null; if (R.hors.length >= H.eq().length) buzzer.act(R, H, 'reveler'); else { R.etape = 'ouvert'; H.ouvrir(); } }
    if (a === 'reveler') { H.stop(); R.etape = 'reveal'; R.main = null; H.sfx('revele'); if (x.m && !R.son) { R.son = true; H.extrait('jouer'); } }
    if (a === 'suivant') avancer(R, H, buzzer.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); }
};

/* ---------- Nombre à deviner / remise en ordre ---------- */
const fmt = n => n.toLocaleString('fr-FR', { useGrouping: n >= 10000, maximumFractionDigits: 2 });
const saisie = {
  init(R, H, n) { R.items = H.tirer(R.k, n).map(x => ({ th: x.th, q: x.q, n: x.n, unite: x.unite, note: x.note })); saisie.prep(R, H); },
  prep(R) { R.rep = {}; R.res = []; R.etape = 'lire'; },
  scene(R, t) {
    const x = R.items[R.i], rev = R.etape === 'reveal', s = { lab: THEMES[x.th], q: x.q };
    if (R.etape === 'lire' && t) s.in = { k: 'attente', t: 'Préparez-vous…' };
    if (R.etape === 'ouvert' && t) s.in = { k: 'nombre', unite: x.unite, fait: R.rep[t]?.v };
    if (rev) { s.rep = `${x.unite ? fmt(x.n) : x.n} ${x.unite || ''}`; s.note = x.note; s.res = R.res; if (t) s.in = { k: 'attente', t: '' }; }
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { sec: `${x.unite ? fmt(x.n) : x.n} ${h(x.unite || '')}`, note: x.note, btns: [], plus: '' };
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

/* ---------- Chacun son tour ---------- */
const tours = (H, n) => Array.from({ length: n }, () => H.eq().map(e => e.id)).flat();
const suiteTour = (R, H) => { let j = R.i + 1; while (j < R.items.length && !H.team(R.items[j])) j++; return j < R.items.length ? B('suivant', `À suivre : ${H.team(R.items[j]).n}`, 'go', 'next') : B('suivant', 'Fin de l’épreuve', 'go', 'trophy'); };
const avancerTour = (R, H, prep) => { H.stop(); H.fond(null); do R.i++; while (R.i < R.items.length && !H.team(R.items[R.i])); if (R.i >= R.items.length) return H.fin(); prep(R, H); };
const sablier = () => '<div class="mj-ligne"><span>Ils hésitent trop ?</span><button data-a="presser" class="b petit">Lancer 15 secondes</button></div>';

// Reprise : l'équipe interrogée s'est trompée, les autres buzzent pour R.vaut points.
const vol = {
  ouvrir(R, H) { R.main = null; if (H.eq().every(e => R.hors.includes(e.id))) return vol.clore(R, H); R.etape = 'ouvert'; H.ouvrir(); H.chrono(12); },
  clore(R, H) { H.stop(); R.main = null; R.etape = 'reveal'; H.sfx('revele'); },
  rater(R, H, id, p) { R.vaut = p; R.hors = [id]; vol.ouvrir(R, H); },
  buzz(R, H, t) { if (R.etape !== 'ouvert' || R.hors.includes(t)) return; R.etape = 'main'; R.main = t; H.sfx('buzz-' + (H.team(t)?.b || 'klaxon')); H.chrono(10); },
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

/* ---------- Une question par équipe, à voix haute ---------- */
const GAIN = { qcm: 2, vf: 2, intrus: 2, plusmoins: 2, drapeaux: 2, pays: 2, ordre: 3 };
const REPRISE = ['qcm', 'intrus', 'drapeaux', 'pays', 'cash'];
const AIDES = { cash: ['Cash', 4, 'aucune proposition'], carre: ['Carré', 2, 'quatre propositions'], duo: ['Duo', 1, 'deux propositions'] };
const oral = {
  init(R, H, n) {
    const k = R.k, b = k === 'cash' ? 'qcm' : k; R.items = tours(H, n);
    R.qs = H.tirer(b, R.items.length).map(x => {
      if (k === 'drapeaux' || k === 'pays') { const f = melange(BANQUES[k].filter(y => y.nom !== x.nom && !jumeaux(x.code, y.code))).slice(0, 3).map(y => y.nom), ch = melange([x.nom, ...f]);
        return { q: k === 'pays' ? 'Quel est ce pays ?' : 'À quel pays appartient ce drapeau ?', img: k === 'pays' ? { pays: x.n } : { dr: x.code }, ch, bon: ch.indexOf(x.nom) }; }
      if (k === 'vf') return { th: x.th, q: x.q, ch: ['Vrai', 'Fou'], bon: x.v ? 0 : 1, note: x.note };
      if (k === 'ordre') return { th: x.th, q: x.q ? x.consigne : '', l: x.l, mel: melange(x.l), note: x.note };
      const ch = melange(x.c); return { th: x.th, q: x.q, ch, bon: ch.indexOf(x.c[0]), note: x.note, titre: x.titre };
    });
    oral.prep(R, H);
  },
  prep(R) { R.res = []; R.hors = []; R.main = null; R.mise = 0; R.aide = null; R.etape = R.k === 'pari' ? 'mise' : R.k === 'cash' ? 'aide' : 'question'; },
  q: R => R.qs[R.i % R.qs.length],
  gain: R => R.k === 'pari' ? R.mise : R.k === 'cash' ? AIDES[R.aide][1] : GAIN[R.k],
  scene(R, t, H) {
    const x = oral.q(R), e = R.items[R.i], n = H.team(e)?.n || '', rev = R.etape === 'reveal', s = { tour: e, lab: `Pour ${n}${x.th ? ' : ' + (x.titre && R.etape === 'mise' ? x.titre : THEMES[x.th]) : ''}`, q: x.q, img: x.img };
    if (R.etape === 'mise') { delete s.q; s.dit = `${n}, combien misez-vous ?`; s.info = 'De 1 à 5 points, gagnés ou perdus'; }
    if (R.etape === 'aide') s.info = 'Cash, carré ou duo ?';
    if (R.k === 'cash') { if (R.aide === 'carre' || rev) s.ch = x.ch; if (R.aide === 'duo' && !rev) s.ch = x.ch.filter((_, i) => i === x.bon || i === (x.bon + 1) % 4); } else if (R.etape !== 'mise') s.ch = x.ch;
    if (x.mel) { s.puces = x.mel.map(v => [v, 0]); s.lu = 1; }
    if (R.etape === 'ouvert' || R.etape === 'main') vol.scene(R, t, s);
    if (rev) { if (x.l) { s.liste = x.l; delete s.puces; } else { s.bon = x.bon; s.rep = x.ch[x.bon]; } s.note = x.note; s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const x = oral.q(R), o = { sec: x.l ? x.l.map((v, i) => `${i + 1}. ${h(v)}`).join('<br>') : h(x.ch[x.bon]), petit: !!x.l, note: x.note, btns: [], plus: '' };
    if (R.etape === 'mise') { o.sec = ''; o.note = ''; o.btns = [1, 2, 3, 4, 5].map(n => B('mise', String(n), 'go', '', n)); }
    if (R.etape === 'aide') o.btns = Object.entries(AIDES).map(([k, a]) => B('aide', `${a[0]} : ${pl(a[1], 'point')}`, 'go', '', k));
    if (R.etape === 'question') { o.btns = [B('faux', R.k === 'pari' ? `Faux −${R.mise}` : 'Faux', 'no', 'no'), ...(x.l ? [B('juste', '2 bien placés +1', '', '', '1')] : []), B('juste', `${x.l ? 'Parfait' : 'Juste'} +${oral.gain(R)}`, 'ok', 'ok')]; o.plus = R.chrono ? '' : sablier(); }
    vol.mj(R, H, o);
    if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  buzz: vol.buzz,
  act(R, H, a, v) {
    if (vol.act(R, H, a, v)) return; const e = R.items[R.i];
    if (a === 'mise' && R.etape === 'mise') { R.mise = Math.min(5, Math.max(1, +v)); R.etape = 'question'; H.sfx('revele'); }
    if (a === 'aide' && R.etape === 'aide' && AIDES[v]) { R.aide = v; R.etape = 'question'; H.sfx('revele'); }
    if (a === 'presser') H.chrono(15);
    if (R.etape === 'question' && a === 'juste') { H.stop(); const p = +v || oral.gain(R); H.gagne(e, p, v ? '2 sur 4 bien placés' : R.k === 'cash' ? AIDES[R.aide][0] : 'Bonne réponse'); R.etape = 'reveal'; H.sfx('juste'); return; }
    if (R.etape === 'question' && a === 'faux') { H.stop(); H.sfx('faux'); H.gagne(e, R.k === 'pari' ? -R.mise : 0, 'Raté'); if (REPRISE.includes(R.k) && R.aide !== 'duo') return vol.rater(R, H, e, 1); R.etape = 'reveal'; }
    if (a === 'suivant') avancerTour(R, H, oral.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); if (R.etape === 'ouvert') vol.clore(R, H); }
};

/* ---------- Un thème au choix parmi trois ---------- */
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
    const e = themes.joue(R), n = H.team(e)?.n || '', s = { tour: e, lab: R.choisi ? `${nomTh(R, R.choisi)} : ${n}` : `Au tour de ${n}` }, x = themes.q(R);
    if (R.etape === 'theme') { s.dit = R.k === 'cadeau' ? 'Quel thème allez-vous offrir ?' : R.k === 'juke' ? 'Quelle musique choisissez-vous ?' : 'Quel thème choisissez-vous ?'; s.puces = R.l.map(l => [nomTh(R, l), 0]); }
    if (R.etape === 'rival') { s.big = nomTh(R, R.choisi); s.info = 'À quelle équipe offrez-vous ce thème ?'; }
    if (R.etape === 'pret') { s.dit = 'Qui est l’expert de l’équipe ?'; s.info = '45 secondes sur votre thème, une seule personne répond'; }
    if (R.etape === 'question') {
      if (R.k === 'juke') { s.disque = { on: R.son }; s.info = `Extrait ${R.c + 1} sur 3`; }
      else { s.q = x.q; s.info = R.k === 'cadeau' ? `Un cadeau de ${H.team(R.items[R.i])?.n}` : R.k === 'carte' ? `Question ${R.c + 1} sur 3, pour ${pl(R.c + 1, 'point')}` : `Question à ${pl(2 ** R.c, 'point')}`; }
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
    else if (R.etape === 'question') { o.sec = h(x.r); o.note = x.ch ? `Pour aider, si vous le voulez : ${melangeFixe(x)}` : ''; o.btns = [B('note', 'Faux', 'no', 'no', '0'), B('note', `Juste +${themes.enjeu(R)}`, 'ok', 'ok', '1')]; o.plus = R.chrono ? '' : sablier(); }
    if (R.etape === 'jeu') { o.lire = x.q; o.sec = h(x.r); o.btns = [B('note', 'Faux / passe', 'no', 'no', '0'), B('note', 'Juste +1', 'ok', 'ok', '1')]; }
    if (R.etape === 'decide') o.btns = [B('stop', `On garde ${pl(R.pot, 'point')}`, 'ok', 'ok'), B('encore', `Quitte ou double pour ${2 ** R.c}`, 'go', 'quitte')];
    if (R.etape === 'fin') o.btns = [suiteTour(R, H)];
    return o;
  },
  act(R, H, a, v) {
    const e = R.items[R.i], n = themes.joue(R);
    if (a === 'theme' && R.etape === 'theme' && R.l.includes(v)) {
      R.choisi = v; R.pris.push(v); R.qs = R.k === 'juke' ? H.duStyle(v, 3) : H.duTheme(v, { carte: 3, quitte: 4, cadeau: 1, expert: 20 }[R.k]);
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
const NIV = [2, 4, 7, 9];
const grille = {
  init(R, H, n) { R.th = H.tirer('echelle', 5, false).map(x => x.q); R.th.forEach(q => marquerVue('echelle', { q })); R.pris = []; R.items = tours(H, n).slice(0, 20); grille.prep(R); },
  prep(R) { R.res = []; R.hors = []; R.main = null; R.etape = 'theme'; R.choix = null; },
  q: R => { const [c, l] = R.choix; return BANQUES.echelle.find(x => x.q === R.th[c]).l[NIV[l] - 1]; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Au tour de ${n}` };
    if (R.etape === 'theme') s.gril = { th: R.th, pris: R.pris };
    else { s.lab = `${R.th[R.choix[0]]}, pour ${pl(R.choix[1] + 1, 'point')}`; s.q = grille.q(R)[0]; }
    if (R.etape === 'ouvert' || R.etape === 'main') vol.scene(R, t, s);
    if (R.etape === 'reveal') { s.rep = grille.q(R)[1]; s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' }; if (R.choix) o.sec = h(grille.q(R)[1]);
    if (R.etape === 'question') { o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${R.choix[1] + 1}`, 'ok', 'ok')]; o.plus = R.chrono ? '' : sablier(); }
    vol.mj(R, H, o); if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  buzz: vol.buzz,
  act(R, H, a, v) {
    if (vol.act(R, H, a, v)) return; const e = R.items[R.i];
    if (a === 'case' && R.etape === 'theme' && !R.pris.includes(v)) { R.pris.push(v); R.choix = v.split('-').map(Number); R.etape = 'question'; H.sfx('revele'); }
    if (a === 'presser') H.chrono(15);
    if (R.etape === 'question' && a === 'juste') { H.stop(); H.gagne(e, R.choix[1] + 1, 'Bonne réponse'); R.etape = 'reveal'; H.sfx('juste'); return; }
    if (R.etape === 'question' && a === 'faux') { H.stop(); H.sfx('faux'); H.gagne(e, 0, 'Raté'); return vol.rater(R, H, e, Math.ceil((R.choix[1] + 1) / 2)); }
    if (a === 'suivant') avancerTour(R, H, grille.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); if (R.etape === 'ouvert') vol.clore(R, H); }
};

/* ---------- Défis de salon ---------- */
const defis = {
  init(R, H, n) { R.items = tours(H, n); R.pris = []; defis.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'theme'; R.x = null; const l = H.tirer('defis', 12, false, R.pris), out = []; l.forEach(x => { if (out.length < 3 && !out.some(y => y.cat === x.cat)) out.push(x); }); l.forEach(x => { if (out.length < 3 && !out.includes(x)) out.push(x); }); R.l = out; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Le défi de ${n}` };
    if (R.etape === 'theme') { s.dit = 'Quel défi choisissez-vous ?'; s.puces = R.l.map(x => [`${x.cat} : ${x.q}`, 0]); }
    else { s.big = R.x.q; s.q = R.x.texte; if (R.etape === 'fin') s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' };
    if (R.etape === 'theme') o.btns = R.l.map((x, i) => B('defi', `${x.cat} : ${x.q}`, 'go', '', i));
    if (R.etape === 'pret') o.btns = [B('partir', `Lancer les ${R.x.sec} secondes`, 'go', 'timer')];
    if (R.etape === 'jeu') o.btns = [B('note', 'Raté', 'no', 'no', '0'), B('note', 'Presque +1', '', '', '1'), B('note', 'Réussi +3', 'ok', 'ok', '3')];
    if (R.etape === 'fin') o.btns = [suiteTour(R, H)];
    return o;
  },
  act(R, H, a, v) {
    if (a === 'defi' && R.etape === 'theme' && R.l[v]) { R.x = R.l[v]; R.pris.push(R.x.q); marquerVue('defis', R.x); R.etape = 'pret'; H.sfx('revele'); }
    if (a === 'partir' && R.etape === 'pret') { R.etape = 'jeu'; H.chrono(R.x.sec); H.fond('musique-rafale'); }
    if (a === 'note' && R.etape === 'jeu') { H.stop(); H.fond(null); H.gagne(R.items[R.i], +v, { 0: 'Défi raté', 1: 'Presque !', 3: 'Défi réussi' }[v]); H.sfx(+v === 3 ? 'hourra' : +v ? 'applaudissements' : 'oooh'); R.etape = 'fin'; }
    if (a === 'suivant') avancerTour(R, H, defis.prep);
  },
  msg() {}, temps(R, H) { H.fond(null); H.sfx('temps'); }
};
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
    if (R.etape === 'jeu') { o.lire = R.qs[R.c]; o.btns = [B('perdu', 'Il l’a dit !', 'no', 'no'), B('autre', 'Question suivante', 'go', 'next')]; o.plus = '<p class="mj-aide">Enchaînez vite, inventez, rebondissez sur ses réponses ! « Ouais », « si » et un signe de tête comptent aussi. Et on ne reste pas muet.</p>'; }
    if (R.etape === 'fin') o.btns = [suiteTour(R, H)];
    return o;
  },
  act(R, H, a) {
    if (a === 'partir' && R.etape === 'pret') { R.etape = 'jeu'; marquerVue('nioui', { q: R.qs[0] }); H.chrono(45); H.fond('musique-reflexion'); }
    if (a === 'autre' && R.etape === 'jeu') { R.c = (R.c + 1) % R.qs.length; marquerVue('nioui', { q: R.qs[R.c] }); }
    if (a === 'perdu' && R.etape === 'jeu') { const t = 45 - Math.ceil(H.reste() / 1000), p = Math.min(2, Math.floor(t / 15)); H.stop(); H.fond(null); H.sfx('trombone'); R.etape = 'fin'; H.gagne(R.items[R.i], p, `A tenu ${t} secondes`); }
    if (a === 'suivant') avancerTour(R, H, nioui.prep);
  },
  msg() {}, temps(R, H) { if (R.etape !== 'jeu') return; H.fond(null); H.sfx('hourra'); R.etape = 'fin'; H.gagne(R.items[R.i], 3, '45 secondes sans faute'); }
};

/* ---------- L'Échelle ---------- */
const echelle = {
  init(R, H, n) { R.items = tours(H, n); R.pris = []; echelle.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'theme'; R.niv = 0; R.th = H.tirer('echelle', 3, false, R.pris).map(x => x.q); R.hors = []; R.main = null; },
  g: R => BANQUES.echelle.find(x => x.q === R.choisi),
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Au tour de ${n}` };
    if (R.etape === 'theme') { s.dit = 'Quel thème choisissez-vous ?'; s.puces = R.th.map(x => [x, 0]); }
    if (R.etape === 'niveau') { s.big = R.choisi; s.info = '1 : facile. 10 : très difficile. L’échelon choisi rapporte autant de points.'; }
    if (R.niv) { s.lab = `${R.choisi}, échelon ${R.niv}`; s.q = echelle.g(R).l[R.niv - 1][0]; }
    if (R.etape === 'ouvert' || R.etape === 'main') vol.scene(R, t, s);
    if (R.etape === 'reveal') { s.rep = echelle.g(R).l[R.niv - 1][1]; s.res = R.res; }
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' };
    if (R.etape === 'theme') o.btns = R.th.map(x => B('theme', x, 'go', '', x));
    if (R.etape === 'niveau') o.plus = `<div class="echelons">${Array.from({ length: 10 }, (_, i) => `<button data-a="niveau" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`;
    if (R.niv) o.sec = h(echelle.g(R).l[R.niv - 1][1]);
    if (R.etape === 'question') { o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${R.niv}`, 'ok', 'ok')]; o.plus = R.chrono ? '' : sablier(); }
    vol.mj(R, H, o); if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  buzz: vol.buzz,
  act(R, H, a, v) {
    if (vol.act(R, H, a, v)) return; const e = R.items[R.i];
    if (a === 'theme' && R.etape === 'theme' && R.th.includes(v)) { R.choisi = v; R.pris.push(v); marquerVue('echelle', { q: v }); R.etape = 'niveau'; H.sfx('revele'); }
    if (a === 'niveau' && R.etape === 'niveau' && +v >= 1 && +v <= 10) { R.niv = +v; R.etape = 'question'; H.sfx('roulement'); }
    if (a === 'presser') H.chrono(15);
    if (R.etape === 'question' && a === 'juste') { H.stop(); H.gagne(e, R.niv, `Échelon ${R.niv}`); R.etape = 'reveal'; H.sfx(R.niv >= 8 ? 'hourra' : 'juste'); return; }
    if (R.etape === 'question' && a === 'faux') { H.stop(); H.sfx('faux'); H.gagne(e, 0, `Échelon ${R.niv} raté`); return vol.rater(R, H, e, Math.ceil(R.niv / 2)); }
    if (a === 'suivant') avancerTour(R, H, echelle.prep);
  },
  msg() {}, temps(R, H) { H.sfx('temps'); if (R.etape === 'ouvert') vol.clore(R, H); }
};

const CARTES = { interdit: ['Devinettes', 'Faites deviner le mot sans prononcer les mots interdits.'], mime: ['Mime', 'Mimez, sans parler ni faire de bruit.'], gribouille: ['Dessin', 'Dessinez, sans lettres ni chiffres.'], fredonne: ['Mélodie', 'Fredonnez, sans dire les paroles.'] };
const cartes = {
  init(R, H, n) { R.items = tours(H, n); cartes.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; R.nb = 0; R.faits = []; R.cartes = H.tirer(R.k, 14, false); R.c = 0; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', moi = t === e, s = { tour: e, lab: `${CARTES[R.k][0]} : ${n}` };
    if (R.etape === 'pret') { s.dit = moi ? 'Donnez ce téléphone à la personne qui fait deviner' : `${n}, à vous !`; s.info = CARTES[R.k][1]; if (moi) s.in = { k: 'pret' }; }
    if (R.etape === 'jeu') { s.big = String(R.nb); s.info = R.nb > 1 ? 'mots trouvés' : 'mot trouvé'; if (moi) { delete s.big; delete s.info; s.in = { k: R.k === 'gribouille' ? 'dessin' : 'carte', carte: R.cartes[R.c], c: R.c, nb: R.nb }; } }
    if (R.etape === 'fin') { s.big = String(R.nb); s.info = R.nb > 1 ? 'mots trouvés' : 'mot trouvé'; s.puces = R.faits; }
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
  temps(R, H) { if (R.etape !== 'jeu') return; H.fond(null); H.sfx('temps'); R.etape = 'fin'; H.gagne(R.items[R.i], R.nb, pl(R.nb, 'mot trouvé', 'mots trouvés')); }
};

const rafale = {
  init(R, H, n) { R.items = tours(H, n); rafale.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; R.nb = 0; R.qs = H.tirer('rafale', 24, false); R.c = 0; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `Rafale : ${n}` };
    if (R.etape === 'pret') { s.dit = `${n}, prêts ?`; s.info = 'Une minute, un maximum de bonnes réponses.'; }
    else { s.big = String(R.nb); s.info = R.nb > 1 ? 'bonnes réponses' : 'bonne réponse'; }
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
    if ((a === 'trouve' || a === 'passe') && R.etape === 'jeu') { marquerVue('rafale', R.qs[R.c]); if (a === 'trouve') { R.nb++; H.sfx('points'); } else H.sfx('tap'); if (++R.c >= R.qs.length) R.qs.push(...H.tirer('rafale', 12, false, R.qs.map(x => x.q))); }
    if (a === 'suivant') avancerTour(R, H, rafale.prep);
  },
  msg() {}, temps(R, H) { if (R.etape !== 'jeu') return; H.fond(null); H.sfx('temps'); R.etape = 'fin'; H.gagne(R.items[R.i], R.nb, pl(R.nb, 'bonne réponse', 'bonnes réponses')); }
};

const encheres = {
  init(R, H, n) { R.items = H.tirer('encheres', n); encheres.prep(R); },
  prep(R) { R.res = []; R.etape = 'annonce'; R.eq = null; R.nb = 3; R.ok = []; R.autres = 0; R.rep = {}; },
  offre(R, id, n) { n = Math.round(n); if (n >= 1) R.rep[id] = { v: Math.min(30, n), t: Date.now() }; else delete R.rep[id]; },
  fait: R => R.ok.length + R.autres,
  scene(R, t, H) {
    const x = R.items[R.i], s = { lab: THEMES[x.th], q: x.q[0].toUpperCase() + x.q.slice(1) };
    if (R.etape === 'annonce') { s.info = 'Combien pouvez-vous en citer en 45 secondes ? Offre secrète !'; if (t) s.in = { k: 'nombre', unite: 'réponses', fait: R.rep[t]?.v }; return s; }
    if (R.etape === 'offres') { s.puces = H.eq().filter(e => R.rep[e.id]).sort((a, b) => R.rep[b.id].v - R.rep[a.id].v).map(e => [`${e.n} : ${R.rep[e.id].v}`, e.id === R.eq]); s.info = R.eq ? `${H.team(R.eq)?.n} remporte l’enchère` : 'Aucune offre'; }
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
  prep(R) { R.res = []; R.rep = {}; R.val = {}; R.etape = 'lettre'; },
  scene(R, t) {
    const x = R.items[R.i], s = { lab: 'La lettre est…', big: R.etape === 'lettre' ? '?' : x.l, puces: x.c.map(c => [c, 0]) };
    if (R.etape === 'jeu' && t) { delete s.puces; s.in = { k: 'bac', l: x.l, c: x.c, fait: !!R.rep[t]?.fini }; }
    if (R.etape === 'corrige') s.info = 'Le maître du jeu vérifie les réponses…';
    if (R.etape === 'reveal') { s.res = R.res; s.puces = null; }
    if (t && !s.in) s.in = { k: 'attente', t: '' }; return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { btns: [], plus: '' };
    if (R.etape === 'lettre') { o.sec = `Lettre ${x.l}`; o.btns = [B('partir', 'Tirer la lettre', 'go', 'timer')]; if (sansTel(H).length) o.plus = '<p class="mj-aide">Les équipes sans téléphone écrivent sur papier.</p>'; }
    if (R.etape === 'jeu') { o.plus = suiviRep(R, H); o.btns = [B('stop', 'Ramasser les copies', 'go', 'ok')]; }
    if (R.etape === 'corrige') { o.plus = `<div class="copies"><table><tr><th></th>${x.c.map(c => `<th>${h(c)}</th>`).join('')}</tr>${H.eq().map(e => `<tr><th>${h(e.n)}</th>${x.c.map((_, j) => `<td><button data-a="val" data-v="${e.id}:${j}" class="${R.val[e.id]?.[j] ? 'on' : ''}">${h(R.rep[e.id]?.v?.[j] || (e.cid ? '—' : 'papier'))}</button></td>`).join('')}</tr>`).join('')}</table></div><p class="mj-aide">Touchez une réponse pour l’accepter ou la refuser.</p>`; o.btns = [B('reveler', 'Compter les points', 'go', 'ok')]; }
    if (R.etape === 'reveal') o.btns = [suite(R)];
    return o;
  },
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'partir') { R.etape = 'jeu'; H.sfx('revele'); H.chrono(75); H.fond('musique-rafale'); }
    if (a === 'stop' && R.etape === 'jeu') { H.stop(); H.fond(null); H.sfx('temps'); R.etape = 'ramasse'; H.apres(900, () => { if (R.etape !== 'ramasse') return; R.etape = 'corrige'; H.eq().forEach(e => { R.val[e.id] = x.c.map((_, j) => nettoie(R.rep[e.id]?.v?.[j]).replace(/^(l'|le |la |les |un |une |des )/, '').startsWith(x.l.toLowerCase())); }); }); }
    if (a === 'val') { const [id, j] = v.split(':'); R.val[id][j] = !R.val[id][j]; }
    if (a === 'reveler') { R.etape = 'reveal'; H.eq().forEach(e => { const n = (R.val[e.id] || []).filter(Boolean).length; H.gagne(e.id, n, pl(n, 'réponse valable', 'réponses valables')); }); H.sfx('juste'); }
    if (a === 'suivant') avancer(R, H, bac.prep);
  },
  msg(R, H, t, m) { if (m.k !== 'bac' || !['jeu', 'ramasse'].includes(R.etape) || !Array.isArray(m.v)) return; const deja = R.rep[t]?.fini; R.rep[t] = { v: m.v.slice(0, 5).map(s => String(s).slice(0, 40)), fini: !!m.fini || deja }; if (m.fini && !deja && R.etape === 'jeu') { H.sfx('connexion'); if (toutesFinies(R, H)) bac.act(R, H, 'stop'); else if (H.reste() > 15000) H.chrono(15); } },
  temps(R, H) { bac.act(R, H, 'stop'); }
};
const toutesFinies = (R, H) => H.eq().filter(e => e.cid).every(e => R.rep[e.id]?.fini) && !sansTel(H).length;

const marathon = {
  init(R, H) { R.items = tours(H, 1); marathon.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; const g = H.tirer('marathon', 1)[0]; R.nom = g.q; R.l = g.l; R.c = 0; R.v = []; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', s = { tour: e, lab: `${R.nom} : ${n}` };
    if (R.etape === 'pret') { s.dit = 'Choisissez votre champion'; s.info = 'Huit questions à la suite, puis huit réponses dans l’ordre.'; }
    if (R.etape === 'lecture') { s.big = `${R.c + 1}`; s.info = 'Mémorisez… on ne répond pas encore !'; }
    if (R.etape === 'reponse' || R.etape === 'fin') { s.big = `${R.v.filter(Boolean).length} / 8`; s.puces = R.v.map((x, i) => [R.l[i][1], x]); s.info = R.etape === 'reponse' ? `Réponse n° ${Math.min(8, R.v.length + 1)}` : ''; }
    if (R.etape === 'fin') s.res = R.res; if (t) s.in = { k: 'attente', t: '' }; return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' };
    if (R.etape === 'pret') o.btns = [B('partir', 'Commencer la lecture', 'go', 'next')];
    if (R.etape === 'lecture') { o.lire = `${R.c + 1}. ${R.l[R.c][0]}`; o.btns = [B('lue', R.c < 7 ? 'Question lue, suivante' : 'À toi de répondre !', 'go', 'next')]; }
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

/** Modes de réponse, affichés dans le programme, le catalogue et l'annonce de chaque épreuve : [icône, nom, explication]. */
export const MODES = {
  theme: ['theme', 'Thème au choix', 'Une équipe choisit son thème parmi plusieurs, puis répond à voix haute.'],
  tour: ['mega', 'Chacun son tour', 'Le maître du jeu s’adresse à une seule équipe, qui répond à voix haute.'],
  mixte: ['anagrammes', 'Tour, puis reprise', 'Une question par équipe, à voix haute. Si elle rate, les autres peuvent reprendre au buzzer.'],
  buzz: ['buzz', 'Au buzzer', 'La première équipe qui buzze répond à voix haute.'],
  offre: ['encheres', 'Offre secrète, puis un tour', 'Chaque équipe tape son offre en silence, puis la gagnante répond seule à voix haute.'],
  ecrit: ['tel', 'Réponse écrite', 'Toutes les équipes écrivent en même temps, en silence, sur leur téléphone.']
};
export const mode = k => { const m = EPREUVES[k].m; return m === themes || m === grille || m === echelle || m === defis ? 'theme' : m === encheres ? 'offre' : m === buzzer ? 'buzz' : REPRISE.includes(k) ? 'mixte' : EPREUVES[k].tour ? 'tour' : 'ecrit'; };

/** Ce qui part vers les autres écrans : le maître du jeu est seul à voir les questions et à les lire. */
export function publique(s, role) {
  s = { ...s }; if (s.lu) delete s.puces;
  const rien = !s.q && !s.ind; delete s.q; delete s.ind; delete s.ch; delete s.lu; delete s.gros;
  if (role === 'tv') { if (!rien && !s.rep && !s.img && !s.emo && !s.mot && !s.big) s.dit = s.dit || 'Écoutez bien le maître du jeu'; return s; }
  // Téléphones : ni images, ni propositions, ni réponses. On regarde les autres joueurs, pas son écran.
  for (const k of ['puces', 'gril', 'liste', 'rep', 'note', 'bon', 'emo', 'mot', 'img', 'disque']) delete s[k];
  if (!s.tour) delete s.lab;
  return s;
}
/* ---------- Une seule voix à la fois ---------- */
// Dit à tous les écrans qui a la parole : une équipe, celle qui buzzera, ou personne (réponses écrites).
export function parole(R) {
  if (R.carton) return { k: 'carton', id: R.carton };
  const m = EPREUVES[R.k].m, t = R.etape;
  if (t === 'main') return { k: 'eq', id: R.main };
  if (t === 'ouvert' && m.buzz) return { k: 'buzz' };
  if (['reveal', 'fin', 'offres', 'lettre'].includes(t)) return null;
  if (EPREUVES[R.k].tour) return t === 'lecture' ? { k: 'mj' } : { k: 'eq', id: R.cible || R.items[R.i] };
  if (m === encheres && t === 'jeu') return { k: 'eq', id: R.eq };
  return { k: t === 'lire' || t === 'corrige' ? 'mj' : 'ecrit' };
}
/** Une équipe a parlé sans avoir la main : au buzzer, elle est aussi hors jeu pour cette question. */
export function carton(R, H, id) {
  const m = EPREUVES[R.k].m; if (!m.buzz || !['ouvert', 'main'].includes(R.etape) || R.main === id || R.hors.includes(id)) return;
  R.hors.push(id); if (R.etape === 'ouvert' && H.eq().every(e => R.hors.includes(e.id))) m.act(R, H, 'reveler');
}
/** Ce que le maître du jeu doit faire maintenant, en une phrase. */
export function aFaire(R, H) {
  const m = EPREUVES[R.k].m, t = R.etape, x = R.items[R.i], n = H.team(t === 'main' ? R.main : m === encheres ? R.eq : x)?.n || 'l’équipe';
  if (t === 'main') return `Écoutez la réponse de ${n}, puis touchez Juste ou Faux.`;
  if (t === 'reveal' || t === 'fin') return 'Les points sont comptés. Passez à la suite quand vous voulez.';
  const montre = 'Touchez « Montrer à tous » et tournez l’écran vers les équipes.';
  if (t === 'ouvert' && m !== buzzer && m.buzz) return 'Raté ! Les autres équipes peuvent buzzer pour reprendre la question.';
  if (m === oral) return { mise: `Annoncez le sujet. ${n} mise de 1 à 5 points.`, aide: `Lisez la question sans les propositions. ${n} choisit cash, carré ou duo.`, question: x && oral.q(R).img ? `${montre} Seule ${n} répond.` : R.k === 'cash' ? (R.aide === 'cash' ? `Aucune aide : ${n} répond directement.` : `Lisez les propositions affichées. ${n} répond.`) : R.k === 'vf' ? `Lisez l’affirmation. ${n} répond « vrai » ou « fou ».` : R.k === 'ordre' ? `Lisez les quatre éléments. ${n} donne son ordre à voix haute.` : `Lisez la question et les propositions. Seule ${n} répond.` }[t];
  if (m === themes) { const c = H.team(R.cible)?.n; return { theme: R.k === 'cadeau' ? `Lisez les trois thèmes. ${n} choisit le pire pour une équipe adverse.` : `Lisez les trois ${R.k === 'juke' ? 'styles' : 'thèmes'}. ${n} en choisit un.`, rival: `${n} désigne l’équipe qui reçoit le cadeau.`, pret: `${n} envoie son expert. Vous lirez les questions très vite.`, jeu: 'Lisez, jugez, enchaînez !', decide: `${n} garde ses points ou continue ?`, question: R.k === 'juke' ? `Lancez l’extrait. ${n} donne le titre et l’artiste.` : `Lisez la question. Seule ${c || n} répond.` }[t]; }
  if (m === grille) return t === 'theme' ? `Montrez la grille. ${n} choisit un thème et un nombre de points.` : `Lisez la question. Seule ${n} répond.`;
  if (m === defis) return { theme: `Lisez les trois titres. ${n} en choisit un.`, pret: 'Lisez le défi à voix haute, laissez-les se préparer, puis lancez le temps.', jeu: 'Regardez bien, et tranchez : raté, presque ou réussi ?' }[t];
  if (m === nioui) return t === 'pret' ? `${n} choisit une personne. Elle devra tenir 45 secondes.` : 'Posez vite les questions. À la première erreur, touchez « Il l’a dit ! ».';
  if (m === buzzer) return x.m ? (R.son ? 'Écoutez : la musique s’arrête dès qu’une équipe buzze.' : 'Montez le son et lancez l’extrait.') : x.ind ? 'Lisez l’indice. Si personne ne buzze, donnez le suivant.' : x.emo || x.mot ? montre : x.puces ? 'Lisez les quatre mots et attendez qu’une équipe buzze.' : 'Lisez à voix haute et attendez qu’une équipe buzze.';
  if (m === saisie) return t === 'lire' ? 'Lisez la question à voix haute, puis lancez les réponses.' : 'Attendez les réponses sur les téléphones. Tout s’arrête à la fin du temps.';
  if (m === echelle) return { theme: `Lisez les trois thèmes. ${n} en choisit un.`, niveau: `${n} choisit un échelon de 1 à 10.`, question: `Lisez la question. Seule ${n} répond.` }[t];
  if (m === cartes) return t === 'pret' ? `Une personne de ${n} fait deviner. Lancez quand elle est prête.` : 'Touchez « Trouvé » à chaque bonne réponse, ici ou sur le téléphone de l’équipe.';
  if (m === rafale) return t === 'pret' ? `${n} se prépare. Vous lirez les questions très vite.` : 'Lisez, jugez, enchaînez !';
  if (m === encheres) return { annonce: 'Lisez le sujet. Chaque équipe tape son offre en secret.', offres: `Vérifiez l’enchère, puis lancez le temps pour ${n}.`, jeu: `Touchez chaque bonne réponse citée par ${n}.` }[t];
  if (m === bac) return { lettre: 'Lisez les catégories, puis tirez la lettre.', jeu: 'Les équipes écrivent. Ramassez les copies quand tout le monde a fini.', ramasse: 'Les copies arrivent…', corrige: 'Touchez une réponse pour l’accepter ou la refuser.' }[t];
  if (m === marathon) return { pret: `Une personne de ${n} joue seule. Commencez la lecture.`, lecture: 'Lisez la question. On ne répond pas encore !', reponse: 'Écoutez les réponses dans l’ordre et jugez-les une par une.' }[t];
  return '';
}
/* ---------- Catalogue ----------  n : quantité par défaut ; u : unité ; m : minutes par unité ; tour : multiplié par le nombre d'équipes */
const E = (nom, m, coul, court, regle, n, u, min, tour) => ({ nom, m, coul, court, regle: [...regle, m === buzzer ? 'On buzze d’abord, on parle ensuite.' : m === encheres ? 'Pendant ce temps, les autres se taisent.' : tour ? 'Une seule équipe parle, les autres se taisent.' : 'Tout s’écrit en silence sur le téléphone.'], n, u, min, tour });
export const EPREUVES = {
  qcm: E('Le Grand Départ', oral, 'bleu', 'Quatre propositions, une question par équipe', ['Chaque équipe a sa question, lue avec quatre propositions.', 'L’équipe se concerte et répond à voix haute : 2 points.', 'Raté : les autres buzzent pour 1 point.'], 2, 'questions', .8, true),
  buzz: E('Buzz Éclair', buzzer, 'jaune', 'Culture générale au buzzer', ['Le maître du jeu lit, la première équipe qui buzze répond.', '2 points par bonne réponse.', 'Une erreur, et la main passe aux autres.'], 10, 'questions', .5),
  echelle: E('L’Échelle', echelle, 'vert', 'Choisissez votre difficulté, de 1 à 10', ['À tour de rôle, choisissez un thème parmi trois, puis un échelon de 1 à 10.', 'Plus c’est haut, plus c’est dur.', 'Échelon réussi : autant de points. Raté : les autres buzzent pour la moitié.'], 2, 'tours', 1.2, true),
  duel: E('L’un, l’autre ou les deux ?', buzzer, 'rose', 'Trois réponses possibles, un seul réflexe', ['Une proposition, trois réponses possibles.', 'Buzzez, puis tranchez.', '1 point par bonne réponse.'], 2, 'séries', 2.5),
  vf: E('Vrai ou Fou', oral, 'orange', 'Une affirmation improbable par équipe', ['Chaque équipe a son affirmation.', 'Vrai, ou complètement fou ? On répond à voix haute.', '2 points par bonne réponse.'], 2, 'affirmations', .5, true),
  btm: E('Blind Test Musique', buzzer, 'violet', 'De Trenet à la K-pop, tous les styles et toutes les époques', ['Écoutez, buzzez, la musique s’arrête.', 'Titre : 1 point. Artiste : 1 point.', 'Les deux : 3 points.'], 10, 'extraits', .7),
  bte: E('Blind Test Écran', buzzer, 'rouge', 'Films, séries, Disney, animes, jeux vidéo', ['Une musique de film, de jeu vidéo, de série, de Disney ou d’anime.', 'Donnez l’œuvre, pas le titre du morceau.', '2 points par bonne réponse.'], 10, 'extraits', .7),
  nombre: E('Au Pif', saisie, 'turquoise', 'Au plus près du bon nombre', ['Chaque équipe tape son estimation.', 'La plus proche gagne 3 points, la suivante 1.', 'Pile le bon nombre : 5 points.'], 6, 'questions', .9),
  indices: E('Qui suis-je ?', buzzer, 'bleu', 'Cinq indices, du plus flou au plus clair', ['Les indices tombent un par un.', 'Buzzez dès que vous avez trouvé.', 'De 5 points au premier indice à 1 point au dernier.'], 5, 'énigmes', 1.3),
  emoji: E('Emojis en vrac', buzzer, 'jaune', 'Un film, une chanson ou une expression en emojis', ['Une œuvre ou une expression se cache dans les emojis.', 'Buzzez pour répondre.', '2 points par bonne réponse.'], 8, 'rébus', .5),
  ordre: E('Remets de l’ordre', oral, 'vert', 'Quatre éléments à classer à voix haute', ['Chaque équipe reçoit quatre éléments à classer.', 'On se concerte, puis on annonce son ordre : parfait, 3 points.', 'Deux bien placés : 1 point.'], 1, 'séries', 1.3, true),
  intrus: E('L’Intrus', oral, 'rose', 'Un des quatre n’a rien à faire là', ['Le maître du jeu lit quatre propositions, une seule est l’intrus.', 'L’équipe interrogée répond : 2 points.', 'Raté : les autres buzzent pour 1 point.'], 2, 'questions', .8, true),
  encheres: E('Qui dit mieux ?', encheres, 'orange', 'Une enchère secrète, puis 45 secondes pour tenir parole', ['Chaque équipe tape son offre en secret : combien de réponses ?', 'La plus haute offre a 45 secondes pour tenir parole. Égalité : la plus rapide.', 'Réussi : le nombre annoncé en points (10 maximum). Raté : 2 points pour les autres.'], 3, 'enchères', 2),
  interdit: E('Mots interdits', cartes, 'rouge', 'Faites deviner sans dire les mots bannis', ['Une personne fait deviner, son équipe cherche.', 'Les mots interdits sont affichés sur la carte.', '60 secondes, 1 point par mot trouvé.'], 1, 'tours', 1.7, true),
  mime: E('Mime Time', cartes, 'turquoise', 'Pas un mot, que des gestes', ['Une personne mime, seule son équipe cherche.', 'Ni parole ni bruitage.', '60 secondes, 1 point par mime trouvé.'], 1, 'tours', 1.7, true),
  gribouille: E('Gribouille', cartes, 'jaune', 'Un dessin, une équipe qui cherche', ['Une personne dessine, sur le téléphone ou sur une feuille, et son équipe cherche.', 'Ni lettres ni chiffres.', '60 secondes, 1 point par dessin trouvé.'], 1, 'tours', 1.7, true),
  fredonne: E('Fredonne', cartes, 'violet', 'La mélodie, sans les paroles', ['Une personne fredonne ou siffle, son équipe cherche.', 'Interdit de prononcer les paroles.', '60 secondes, 1 point par titre trouvé.'], 1, 'tours', 1.7, true),
  repliques: E('Culte !', buzzer, 'rouge', 'Des répliques à replacer', ['Une réplique de film, de série, de livre ou d’histoire.', 'Buzzez et donnez l’œuvre ou l’auteur.', '2 points par bonne réponse.'], 8, 'répliques', .5),
  pari: E('Le Pari', oral, 'vert', 'Misez avant d’entendre la question', ['L’équipe ne connaît que le sujet : elle mise de 1 à 5 points.', 'Bonne réponse : elle gagne sa mise.', 'Mauvaise réponse : elle la perd.'], 1, 'paris', 1, true),
  rafale: E('La Rafale', rafale, 'orange', 'Une minute, un maximum de réponses', ['Une équipe à la fois, face au maître du jeu.', 'Vous pouvez passer.', '60 secondes, 1 point par bonne réponse.'], 1, 'tours', 1.6, true),
  drapeaux: E('Drapeaux', oral, 'bleu', 'À quel pays est ce drapeau ?', ['Le maître du jeu montre un drapeau à une équipe et lit quatre pays.', 'Bonne réponse : 2 points.', 'Raté : les autres buzzent pour 1 point.'], 2, 'drapeaux', .6, true),
  pays: E('Silhouettes', oral, 'turquoise', 'Reconnaissez le pays à sa forme', ['Le maître du jeu montre une silhouette à une équipe et lit quatre pays.', 'Bonne réponse : 2 points.', 'Raté : les autres buzzent pour 1 point.'], 2, 'silhouettes', .6, true),
  voyelles: E('Voyelles volées', buzzer, 'orange', 'Des titres et des noms sans leurs voyelles', ['On a volé les voyelles : il ne reste que les consonnes.', 'Buzzez dès que vous reconnaissez le nom.', '2 points par bonne réponse.'], 8, 'mots', .4),
  anagrammes: E('Lettres en vrac', buzzer, 'vert', 'Un mot secoué à remettre en ordre', ['Les lettres d’un mot sont mélangées.', 'Buzzez dès que vous l’avez reconstitué.', '2 points par bonne réponse.'], 6, 'mots', .5),
  commun: E('Point commun', buzzer, 'violet', 'Quatre mots, un seul lien', ['Quatre mots s’affichent : qu’est-ce qui les réunit ?', 'Buzzez, le maître du jeu juge votre explication.', '2 points par bonne réponse.'], 6, 'séries', .5),
  phrase: E('Finis ma phrase', buzzer, 'jaune', 'Proverbes et slogans à terminer', ['Le maître du jeu lit le début.', 'Buzzez et donnez la fin exacte, ou presque.', '2 points par bonne réponse.'], 8, 'phrases', .4),
  traduit: E('Traduit de travers', buzzer, 'rose', 'Des titres anglais traduits mot à mot', ['Un titre de chanson, de film, de série ou de jeu, traduit au pied de la lettre.', 'Buzzez et donnez le vrai titre.', '2 points par bonne réponse.'], 8, 'titres', .4),
  plusmoins: E('Le Match', oral, 'bleu', 'Deux candidats, un seul gagnant', ['Le plus grand, le plus vieux, le plus rapide… lequel des deux ?', 'Chaque équipe a son match et répond à voix haute.', '2 points par bonne réponse.'], 2, 'matchs', .5, true),
  bac: E('Petit Bac Express', bac, 'rose', 'Une lettre, cinq catégories', ['Trouvez un mot par catégorie avec la lettre tirée.', 'Quand une équipe termine, il reste 15 secondes aux autres.', '1 point par réponse valable. Le maître du jeu tranche.'], 2, 'lettres', 2.5),
  cash: E('Cash, carré ou duo', oral, 'turquoise', 'À vous de choisir combien d’aide vous voulez', ['Écoutez la question, puis choisissez votre aide.', 'Cash, sans proposition : 4 points. Carré, quatre propositions : 2. Duo, deux propositions : 1.', 'Raté en cash ou en carré : les autres buzzent pour 1 point.'], 2, 'questions', 1, true),
  carte: E('À la carte', themes, 'rose', 'Trois thèmes proposés, trois questions sur celui choisi', ['L’équipe choisit un thème parmi trois.', 'Trois questions suivent, pour 1, 2 puis 3 points.', 'On se concerte et on répond à voix haute.'], 1, 'thèmes', 1.8, true),
  quitte: E('Quitte ou double', themes, 'violet', 'Un thème, et jusqu’où irez-vous ?', ['L’équipe choisit un thème parmi trois.', 'Les questions valent 1, 2, 4 puis 8 points.', 'Après chaque bonne réponse : on garde, ou on risque tout ?'], 1, 'thèmes', 2, true),
  cadeau: E('Cadeau empoisonné', themes, 'rouge', 'Offrez le pire thème à vos adversaires', ['L’équipe choisit un thème parmi trois et l’offre à une équipe adverse.', 'Bonne réponse : 2 points pour l’équipe qui reçoit.', 'Raté : 2 points pour l’équipe qui offre.'], 1, 'cadeaux', 1, true),
  expert: E('L’Expert', themes, 'jaune', 'Un thème, un expert, 45 secondes', ['L’équipe choisit un thème parmi trois, puis désigne son expert.', 'Il répond seul, le plus vite possible, et peut passer.', '1 point par bonne réponse.'], 1, 'thèmes', 1.8, true),
  juke: E('Le Juke-box', themes, 'violet', 'Choisissez votre style de musique', ['L’équipe choisit un style parmi trois.', 'Trois extraits, rien que pour elle.', 'Titre ou artiste : 1 point. Les deux : 3 points.'], 1, 'styles', 2.2, true),
  grille: E('La Grille', grille, 'bleu', 'Cinq thèmes, quatre niveaux : visez votre case', ['À tour de rôle, choisissez un thème et une valeur de 1 à 4 points.', 'Plus ça rapporte, plus c’est difficile.', 'Raté : les autres buzzent pour la moitié des points.'], 2, 'cases', 1, true),
  defis: E('Les Défis du salon', defis, 'orange', 'Un défi au choix, à faire devant tout le monde', ['L’équipe choisit un défi parmi trois titres.', 'Le maître du jeu le lit et lance le temps.', 'Réussi : 3 points. Presque : 1 point.'], 1, 'défis', 1.8, true),
  nioui: E('Ni oui ni non', nioui, 'vert', '45 secondes à répondre sans dire oui ni non', ['Une personne de l’équipe répond aux questions du maître du jeu.', 'Interdit de dire oui, non, ou de hocher la tête.', '45 secondes sans faute : 3 points. Sinon, 1 point toutes les 15 secondes.'], 1, 'passages', 1.4, true),
  marathon: E('Le Grand Huit', marathon, 'rouge', 'L’épreuve finale : huit questions à retenir', ['Un champion par équipe écoute huit questions à la suite.', 'Il répond ensuite aux huit, dans l’ordre, en 60 secondes.', '2 points par bonne réponse, 4 de bonus pour un sans-faute.'], 1, 'passage', 2.2, true)
};
export const duree = (k, n, nbEq) => { const e = EPREUVES[k]; return e.min * n * (e.tour ? Math.max(2, nbEq) : 1) + 1; };
export const FORMULES = {
  famille: { nom: 'En famille', pour: 'Pour toutes les générations, de 15 à 80 ans. On se parle, on rit, et le téléphone sert surtout de buzzer.', liste: [['qcm', 1], ['carte', 1], ['btm', 8], ['defis', 1], ['vf', 1], ['grille', 2], ['mime', 1], ['juke', 1], ['marathon', 1]] },
  express: { nom: 'Express', pour: 'Une petite demi-heure pour découvrir le jeu.', liste: [['qcm', 1], ['carte', 1], ['btm', 6], ['defis', 1], ['marathon', 1]] },
  themes: { nom: 'À vous de choisir', pour: 'Rien que des épreuves où l’équipe choisit son thème.', liste: [['carte', 1], ['cadeau', 2], ['juke', 1], ['grille', 2], ['quitte', 1], ['expert', 1], ['echelle', 1]] },
  classique: { nom: 'Classique', pour: 'Culture, musique et mime : la soirée type.', liste: [['qcm', 2], ['echelle', 1], ['btm', 8], ['cash', 1], ['mime', 1], ['cadeau', 1], ['bte', 8], ['quitte', 1], ['marathon', 1]] },
  marathon: { nom: 'Grande soirée', pour: 'Le grand jeu, avec un peu de tout.', liste: [['qcm', 2], ['carte', 1], ['btm', 10], ['defis', 1], ['cash', 2], ['interdit', 1], ['grille', 3], ['bte', 10], ['nioui', 1], ['cadeau', 1], ['nombre', 4], ['juke', 1], ['expert', 1], ['indices', 4], ['encheres', 2], ['quitte', 1], ['marathon', 1]] },
  lettres: { nom: 'Mots et méninges', pour: 'Proverbes, lettres et logique.', liste: [['phrase', 8], ['voyelles', 6], ['plusmoins', 2], ['commun', 6], ['interdit', 1], ['ordre', 1], ['nioui', 1], ['traduit', 8], ['cash', 1], ['marathon', 1]] },
  musique: { nom: 'Musique et écran', pour: 'Blind tests, répliques et emojis.', liste: [['btm', 10], ['juke', 1], ['fredonne', 1], ['bte', 10], ['repliques', 8], ['juke', 1], ['emoji', 6]] }
};
