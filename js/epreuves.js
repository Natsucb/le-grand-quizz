// Les 30 épreuves. Chaque moteur décrit : init, scène publique, commandes du maître du jeu, actions, messages des équipes.
import { BANQUES, BAC, THEMES, STYLES, melange, tirer, marquerVue } from './contenu.js';
import { h, pl } from './ui.js';

const nettoie = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const B = (a, l, k = '', i = '', v = '') => ({ a, l, k, i, v });
const sansTel = H => H.eq().filter(e => !e.cid);
const manuelles = (R, H, p, txt = 'Bonne réponse') => { const l = sansTel(H).filter(e => !R.res.some(r => r.id === e.id)); return l.length ? `<div class="mj-ligne"><span>Sans téléphone, réponse écrite sur papier. Juste ?</span>${l.map(e => H.puceEq(e, 'manuel', `${e.id}`, `+${p}`)).join('')}</div>` : ''; };
const suite = (R) => R.i + 1 >= R.items.length ? B('suivant', 'Fin de l’épreuve', 'go', 'trophy') : B('suivant', 'Question suivante', 'go', 'next');
const avancer = (R, H, prep) => { H.stop(); H.extrait('stop'); R.i++; if (R.i >= R.items.length) return H.fin(); prep(R, H); };
const suiviRep = (R, H) => { const l = H.eq().filter(e => e.cid); return l.length ? `<div class="mj-ligne"><span>Réponses reçues</span>${l.map(e => H.puceEq(e, '', '', R.rep[e.id] ? '✓' : '…')).join('')}</div>` : ''; };
const toutes = (R, H) => { const l = H.eq().filter(e => e.cid && H.enLigne(e)); return l.length > 0 && !sansTel(H).length && l.every(e => R.rep[e.id]); };

// Drapeaux presque identiques : jamais proposés ensemble.
const JUMEAUX = [['mc', 'id', 'pl', 'sg'], ['nl', 'lu'], ['ro', 'td'], ['ie', 'ci'], ['au', 'nz'], ['si', 'sk']];
const jumeaux = (a, b) => JUMEAUX.some(g => g.includes(a) && g.includes(b));
/* ---------- Réponses simultanées à choix ---------- */
const choix = {
  init(R, H, n) {
    const k = R.k;
    if (k === 'drapeaux' || k === 'pays') {
      R.items = H.tirer(k, n).map(x => { const f = melange(BANQUES[k].filter(y => y.nom !== x.nom && !jumeaux(x.code, y.code))).slice(0, 3).map(y => y.nom); const ch = melange([x.nom, ...f]);
        return { q: k === 'pays' ? 'Quel est ce pays ?' : 'À quel pays appartient ce drapeau ?', img: k === 'pays' ? { pays: x.n } : { dr: x.code }, ch, bon: ch.indexOf(x.nom) }; });
    } else if (k === 'vf') R.items = H.tirer('vf', n).map(x => ({ th: x.th, q: x.q, ch: ['Vrai', 'Fou'], bon: x.v ? 0 : 1, note: x.note }));
    else R.items = H.tirer(k, n).map(x => { const ch = melange(x.c); return { th: x.th, q: x.q, ch, bon: ch.indexOf(x.c[0]), note: x.note, titre: x.titre }; });
    choix.prep(R, H);
  },
  prep(R, H) { R.rep = {}; R.res = []; R.mise = {}; R.etape = R.k === 'pari' ? 'mise' : 'lire'; if (R.k === 'pari') H.fond('musique-reflexion'); },
  scene(R, t) {
    const x = R.items[R.i], mise = R.etape === 'mise', rev = R.etape === 'reveal';
    const s = { lab: mise || !x.th ? (R.k === 'pari' ? THEMES[x.th] : '') : (x.titre || THEMES[x.th]), q: mise ? x.titre : x.q, img: x.img };
    if (mise) { s.info = 'Combien misez-vous sur ce sujet ? Gagné ou perdu !'; if (t) s.in = { k: 'mise', fait: R.mise[t] }; }
    if (R.etape === 'ouvert' || rev) s.ch = x.ch;
    if (R.etape === 'lire' && t) s.in = { k: 'attente', t: 'Écoutez bien la question…' };
    if (R.etape === 'ouvert' && t) s.in = { k: 'choix', ch: x.ch, fait: R.rep[t]?.v };
    if (rev) { s.bon = x.bon; s.rep = x.ch[x.bon]; s.note = x.note; s.res = R.res; if (t) s.in = { k: 'bilan', juste: R.rep[t]?.v === x.bon, rien: !R.rep[t] }; }
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { sec: h(x.ch[x.bon]), note: x.note, btns: [], plus: '' };
    if (R.etape === 'mise') { o.btns = [B('question', 'Révéler la question', 'go', 'next')]; o.plus = `<div class="mj-ligne"><span>Mises</span>${H.eq().map(e => e.cid ? H.puceEq(e, '', '', R.mise[e.id] || '…') : `<span class="pas">${h(e.n)} <button data-a="mise" data-v="${e.id}:-1" aria-label="Baisser">−</button><b>${R.mise[e.id] || 1}</b><button data-a="mise" data-v="${e.id}:1" aria-label="Monter">+</button></span>`).join('')}</div>`; }
    if (R.etape === 'lire') o.btns = [B('ouvrir', 'Lancer les réponses', 'go', 'timer')];
    if (R.etape === 'ouvert') { o.btns = [B('reveler', 'Révéler la réponse', 'go', 'eye')]; o.plus = suiviRep(R, H); }
    if (R.etape === 'reveal') { o.btns = [suite(R)]; o.plus = manuelles(R, H, R.k === 'pari' ? 'mise' : 2); }
    return o;
  },
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'mise') { const [id, d] = v.split(':'); R.mise[id] = Math.min(5, Math.max(1, (R.mise[id] || 1) + +d)); }
    if (a === 'question') { H.fond(null); R.etape = 'lire'; H.sfx('revele'); }
    if (a === 'ouvrir') { R.etape = 'ouvert'; R.debut = Date.now(); H.chrono(R.k === 'vf' || R.k === 'plusmoins' ? 12 : 20); H.fond('musique-reflexion'); }
    if (a === 'reveler' && R.etape === 'ouvert') {
      H.stop(); H.fond(null); R.etape = 'reveal'; const bons = Object.entries(R.rep).filter(([, r]) => r.v === x.bon).sort((p, q) => p[1].t - q[1].t);
      H.eq().filter(e => e.cid || R.rep[e.id]).forEach(e => { const r = R.rep[e.id], ok = r && r.v === x.bon;
        if (R.k === 'pari') { const m = R.mise[e.id] || 1; H.gagne(e.id, ok ? m : -m, r ? x.ch[r.v] : 'Pas de réponse'); }
        else { const premier = ok && bons.length > 1 && bons[0][0] === e.id && R.k !== 'vf' && R.k !== 'plusmoins'; H.gagne(e.id, ok ? 2 + (premier ? 1 : 0) : 0, (r ? x.ch[r.v] : 'Pas de réponse') + (premier ? ' (le plus rapide)' : '')); } });
      H.sfx(bons.length || !Object.keys(R.rep).length ? 'juste' : 'faux');
    }
    if (a === 'manuel') { H.gagne(v, R.k === 'pari' ? (R.mise[v] || 1) : 2, 'Bonne réponse'); H.sfx('points'); }
    if (a === 'suivant') { if (R.k === 'pari') sansTel(H).filter(e => !R.res.some(r => r.id === e.id)).forEach(e => H.gagne(e.id, -(R.mise[e.id] || 1), 'Raté')); avancer(R, H, choix.prep); }
  },
  msg(R, H, t, m) {
    if (m.k === 'choix' && R.etape === 'ouvert' && !R.rep[t] && m.v >= 0 && m.v < R.items[R.i].ch.length) { R.rep[t] = { v: m.v, t: m.at || Date.now() }; H.sfx('tap'); if (toutes(R, H)) choix.act(R, H, 'reveler'); }
    if (m.k === 'mise' && R.etape === 'mise') R.mise[t] = Math.min(5, Math.max(1, m.v | 0));
  },
  temps(R, H) { choix.act(R, H, 'reveler'); }
};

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
      if (k === 'phrase') return { lab: x.th === 'marque' ? 'Finissez le slogan' : 'Finissez la phrase', q: x.q, rep: x.r, voir: 1 };
      if (k === 'traduit') return { lab: { Chanson: 'Quel est le vrai titre de cette chanson ?', Film: 'Quel est le vrai titre de ce film ?', 'Série': 'Quel est le vrai titre de cette série ?', 'Jeu vidéo': 'Quel est le vrai titre de ce jeu ?' }[x.type], q: `« ${x.q} »`, rep: x.r, note: x.note, voir: 1 };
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
    if (t) { if (!x.ind && !x.ch && !x.emo && !x.voir && !(H.texte() && x.q)) delete s.q; s.in = rev ? { k: 'attente', t: '' } : { k: 'buzz', main: R.main, ouvert: R.etape === 'ouvert', hors: R.hors.includes(t), ch: x.ch }; }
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
    if (a === 'donner') buzzer.buzz(R, H, v);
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
  init(R, H, n) { R.items = H.tirer(R.k, n).map(x => R.k === 'ordre' ? { th: x.th, q: x.consigne, l: x.l, mel: melange(x.l), note: x.note } : { th: x.th, q: x.q, n: x.n, unite: x.unite, note: x.note }); saisie.prep(R, H); },
  prep(R) { R.rep = {}; R.res = []; R.etape = 'lire'; },
  scene(R, t) {
    const x = R.items[R.i], rev = R.etape === 'reveal', o = R.k === 'ordre', s = { lab: THEMES[x.th], q: x.q };
    if (o && R.etape === 'ouvert') s.puces = x.mel.map(v => [v, 0]);
    if (R.etape === 'lire' && t) s.in = { k: 'attente', t: 'Préparez-vous…' };
    if (R.etape === 'ouvert' && t) { s.in = o ? { k: 'ordre', l: x.mel, fait: R.rep[t]?.v } : { k: 'nombre', unite: x.unite, fait: R.rep[t]?.v }; if (o) delete s.puces; }
    if (rev) { if (o) s.liste = x.l; else s.rep = `${x.unite ? fmt(x.n) : x.n} ${x.unite || ''}`; s.note = x.note; s.res = R.res; if (t) s.in = { k: 'attente', t: '' }; }
    return s;
  },
  mj(R, H) {
    const x = R.items[R.i], o = { sec: R.k === 'ordre' ? x.l.map((v, i) => `${i + 1}. ${h(v)}`).join('<br>') : `${x.unite ? fmt(x.n) : x.n} ${h(x.unite || '')}`, petit: R.k === 'ordre', note: x.note, btns: [], plus: '' };
    if (R.etape === 'lire') o.btns = [B('ouvrir', 'Lancer les réponses', 'go', 'timer')];
    if (R.etape === 'ouvert') { o.btns = [B('reveler', 'Révéler', 'go', 'eye')]; o.plus = suiviRep(R, H); if (R.k === 'nombre') o.plus += sansTel(H).map(e => `<label class="mj-num" style="--eq:0">${h(e.n)} <input type="number" inputmode="decimal" data-num="${e.id}" value="${R.rep[e.id]?.v ?? ''}"></label>`).join(''); }
    if (R.etape === 'reveal') { o.btns = [suite(R)]; if (R.k === 'ordre') o.plus = manuelles(R, H, 3); }
    return o;
  },
  act(R, H, a, v) {
    const x = R.items[R.i];
    if (a === 'ouvrir') { R.etape = 'ouvert'; H.chrono(R.k === 'ordre' ? 40 : 30); H.fond('musique-reflexion'); }
    if (a === 'num') { const [id, n] = v.split(':'); if (n !== '') R.rep[id] = { v: +n }; else delete R.rep[id]; }
    if (a === 'reveler' && R.etape === 'ouvert') {
      H.stop(); H.fond(null); R.etape = 'reveal'; H.sfx('revele');
      if (R.k === 'nombre') {
        const l = Object.entries(R.rep).map(([id, r]) => ({ id, v: r.v, e: Math.abs(r.v - x.n) })).sort((p, q) => p.e - q.e), ec = [...new Set(l.map(p => p.e))];
        l.forEach(p => H.gagne(p.id, p.e === 0 ? 5 : p.e === ec[0] ? 3 : p.e === ec[1] ? 1 : 0, `${x.unite ? fmt(p.v) : p.v}${p.e ? '' : ' (pile !)'}`));
      } else H.eq().filter(e => e.cid).forEach(e => { const r = R.rep[e.id]?.v, b = r ? r.filter((i, j) => x.mel[i] === x.l[j]).length : 0; H.gagne(e.id, b === 4 ? 3 : b === 2 ? 1 : 0, r ? `${b} sur 4 bien placés` : 'Pas de réponse'); });
    }
    if (a === 'manuel') { H.gagne(v, 3, 'Bon ordre'); H.sfx('points'); }
    if (a === 'suivant') avancer(R, H, saisie.prep);
  },
  msg(R, H, t, m) {
    if (R.etape !== 'ouvert' || R.rep[t]) return;
    if (m.k === 'nombre' && Number.isFinite(m.v)) R.rep[t] = { v: m.v };
    else if (m.k === 'ordre' && Array.isArray(m.v) && m.v.length === 4) R.rep[t] = { v: m.v }; else return;
    H.sfx('tap'); if (toutes(R, H)) saisie.act(R, H, 'reveler');
  },
  temps(R, H) { saisie.act(R, H, 'reveler'); }
};

/* ---------- Chacun son tour ---------- */
const tours = (H, n) => Array.from({ length: n }, () => H.eq().map(e => e.id)).flat();
const suiteTour = (R, H) => { let j = R.i + 1; while (j < R.items.length && !H.team(R.items[j])) j++; return j < R.items.length ? B('suivant', `À suivre : ${H.team(R.items[j]).n}`, 'go', 'next') : B('suivant', 'Fin de l’épreuve', 'go', 'trophy'); };
const avancerTour = (R, H, prep) => { H.stop(); H.fond(null); do R.i++; while (R.i < R.items.length && !H.team(R.items[R.i])); if (R.i >= R.items.length) return H.fin(); prep(R, H); };

const vol = R => Math.ceil(R.niv / 2);
const echelle = {
  init(R, H, n) { R.items = tours(H, n); R.pris = []; echelle.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'theme'; R.niv = 0; const l = H.tirer('echelle', 2, false, R.pris); R.th = l.map(x => x.q); R.hors = []; R.main = null; },
  g: R => BANQUES.echelle.find(x => x.q === R.choisi),
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', moi = t === e, s = { tour: e, lab: moi ? 'À vous !' : `Au tour de ${n}` };
    if (R.etape === 'theme') { s.q = moi ? 'Quel thème choisissez-vous ?' : 'Quel thème choisir ?'; s.puces = R.th.map(x => [x, 0]); if (moi) { delete s.puces; s.in = { k: 'liste', l: R.th }; } }
    if (R.etape === 'niveau') { s.big = R.choisi; s.info = '1 : facile. 10 : très difficile. L’échelon choisi rapporte autant de points.'; if (moi) s.in = { k: 'niveau' }; }
    if (R.etape === 'question' || R.etape === 'ouvert' || R.etape === 'main' || R.etape === 'reveal') { s.lab = `${R.choisi}, échelon ${R.niv}`; s.q = echelle.g(R).l[R.niv - 1][0]; }
    if (R.etape === 'ouvert' || R.etape === 'main') { s.tour = null; s.main = R.main; if (!R.main) s.info = `À reprendre au buzzer pour ${pl(vol(R), 'point')}`; if (t) s.in = { k: 'buzz', main: R.main, ouvert: R.etape === 'ouvert', hors: R.hors.includes(t) }; }
    if (R.etape === 'reveal') { s.rep = echelle.g(R).l[R.niv - 1][1]; s.res = R.res; }
    if (t && !s.in) s.in = { k: 'attente', t: moi ? 'Mettez-vous d’accord, puis une seule voix répond' : '' };
    return s;
  },
  mj(R, H) {
    const o = { btns: [], plus: '' }, q = R.niv ? echelle.g(R).l[R.niv - 1] : null;
    if (R.etape === 'theme') o.btns = R.th.map(x => B('theme', x, 'go', '', x));
    if (R.etape === 'niveau') o.plus = `<div class="echelons">${Array.from({ length: 10 }, (_, i) => `<button data-a="niveau" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`;
    if (q) o.sec = h(q[1]);
    if (R.etape === 'question') o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${R.niv}`, 'ok', 'ok')];
    if (R.etape === 'ouvert') { o.btns = [B('reveler', 'Personne ne reprend', 'go', 'eye')]; o.plus = `<div class="mj-ligne"><span>Main levée ?</span>${H.eq().filter(e => !R.hors.includes(e.id)).map(e => H.puceEq(e, 'donner', e.id, '')).join('')}</div>`; }
    if (R.etape === 'main') o.btns = [B('faux', 'Faux', 'no', 'no'), B('juste', `Juste +${vol(R)}`, 'ok', 'ok')];
    if (R.etape === 'reveal') o.btns = [suiteTour(R, H)];
    return o;
  },
  reprise(R, H) { R.main = null; if (H.eq().every(e => R.hors.includes(e.id))) return echelle.act(R, H, 'reveler'); R.etape = 'ouvert'; H.ouvrir(); H.chrono(12); },
  buzz(R, H, t) { if (R.etape !== 'ouvert' || R.hors.includes(t)) return; R.etape = 'main'; R.main = t; H.sfx('buzz-' + (H.team(t)?.b || 'klaxon')); H.chrono(10); },
  act(R, H, a, v) {
    if (a === 'donner') echelle.buzz(R, H, v);
    if (a === 'reveler' && R.etape === 'ouvert') { H.stop(); R.etape = 'reveal'; H.sfx('revele'); }
    if ((a === 'juste' || a === 'faux') && R.etape === 'main') { H.stop(); if (a === 'faux') { H.sfx('faux'); R.hors.push(R.main); return echelle.reprise(R, H); } H.gagne(R.main, vol(R), 'Main reprise'); R.etape = 'reveal'; H.sfx('juste'); return; }
    if (a === 'theme' && R.etape === 'theme' && R.th.includes(v)) { R.choisi = v; R.pris.push(v); marquerVue('echelle', { q: v }); R.etape = 'niveau'; H.sfx('revele'); }
    if (a === 'niveau' && R.etape === 'niveau' && +v >= 1 && +v <= 10) { R.niv = +v; R.etape = 'question'; H.sfx('roulement'); H.chrono(30); }
    if ((a === 'juste' || a === 'faux') && R.etape === 'question') { H.stop(); H.gagne(R.items[R.i], a === 'juste' ? R.niv : 0, `Échelon ${R.niv}`); if (a === 'faux') { H.sfx('faux'); R.hors = [R.items[R.i]]; return echelle.reprise(R, H); } R.etape = 'reveal'; H.sfx(R.niv >= 8 ? 'hourra' : 'juste'); }
    if (a === 'suivant') avancerTour(R, H, echelle.prep);
  },
  msg(R, H, t, m) { if (t === R.items[R.i] && (m.k === 'theme' || m.k === 'niveau')) echelle.act(R, H, m.k, m.v); },
  temps(R, H) { H.sfx('temps'); if (R.etape === 'ouvert') echelle.act(R, H, 'reveler'); }
};

const CARTES = { interdit: ['Devinettes', 'Faites deviner le mot sans prononcer les mots interdits.'], mime: ['Mime', 'Mimez, sans parler ni faire de bruit.'], gribouille: ['Dessin', 'Dessinez, sans lettres ni chiffres.'], fredonne: ['Mélodie', 'Fredonnez, sans dire les paroles.'] };
const cartes = {
  init(R, H, n) { R.items = tours(H, n); cartes.prep(R, H); },
  prep(R, H) { R.res = []; R.etape = 'pret'; R.nb = 0; R.faits = []; R.cartes = H.tirer(R.k, 14, false); R.c = 0; },
  scene(R, t, H) {
    const e = R.items[R.i], n = H.team(e)?.n || '', moi = t === e, s = { tour: e, lab: `${CARTES[R.k][0]} : ${n}` };
    if (R.etape === 'pret') { s.q = moi ? 'Donnez ce téléphone à la personne qui fait deviner' : `${n}, à vous !`; s.info = CARTES[R.k][1]; if (moi) s.in = { k: 'pret' }; }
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
    if (R.etape === 'pret') { s.q = `${n}, prêts ?`; s.info = 'Une minute, un maximum de bonnes réponses.'; }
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
    if (R.etape === 'pret') { s.q = 'Choisissez votre champion'; s.info = 'Huit questions à la suite, puis huit réponses dans l’ordre.'; }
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
  buzz: ['buzz', 'Au buzzer', 'La première équipe qui buzze répond à voix haute.'],
  ecrit: ['tel', 'Sur le téléphone', 'Toutes les équipes répondent en même temps, en silence.'],
  tour: ['mega', 'Chacun son tour', 'Une seule équipe joue à voix haute, les autres se taisent.'],
  mixte: ['anagrammes', 'Tour, puis reprise', 'Une seule équipe a la main. Si elle rate, les autres peuvent reprendre au buzzer.'],
  offre: ['encheres', 'Offre secrète, puis un tour', 'Chaque équipe tape son offre en silence, puis la gagnante répond seule à voix haute.']
};
export const mode = k => k === 'echelle' ? 'mixte' : k === 'encheres' ? 'offre' : EPREUVES[k].m === buzzer ? 'buzz' : EPREUVES[k].tour ? 'tour' : 'ecrit';
/* ---------- Une seule voix à la fois ---------- */
// Dit à tous les écrans qui a la parole : une équipe, celle qui buzzera, ou personne (réponses écrites).
export function parole(R) {
  if (R.carton) return { k: 'carton', id: R.carton };
  const m = EPREUVES[R.k].m, t = R.etape;
  if (t === 'main') return { k: 'eq', id: R.main };
  if (['reveal', 'fin', 'offres', 'lettre'].includes(t)) return null;
  if (m === buzzer || (m === echelle && t === 'ouvert')) return { k: 'buzz' };
  if (EPREUVES[R.k].tour) return t === 'lecture' ? { k: 'mj' } : { k: 'eq', id: R.items[R.i] };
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
  if (m === choix) return { mise: 'Annoncez le sujet. Les équipes misent, puis révélez la question.', lire: x.img ? 'Montrez l’image, puis lancez les réponses.' : 'Lisez la question à voix haute, puis lancez les réponses.', ouvert: 'Attendez les réponses sur les téléphones. Tout s’arrête à la fin du temps.' }[t];
  if (m === buzzer) return x.m ? (R.son ? 'Écoutez : la musique s’arrête dès qu’une équipe buzze.' : 'Montez le son et lancez l’extrait.') : x.ind ? 'Lisez l’indice. Si personne ne buzze, donnez le suivant.' : x.emo || x.mot || x.puces ? 'Laissez chercher et attendez qu’une équipe buzze.' : 'Lisez à voix haute et attendez qu’une équipe buzze.';
  if (m === saisie) return t === 'lire' ? 'Lisez la question à voix haute, puis lancez les réponses.' : 'Attendez les réponses sur les téléphones. Tout s’arrête à la fin du temps.';
  if (m === echelle) return { theme: `${n} choisit un des deux thèmes, sur son téléphone ou ici.`, niveau: `${n} choisit un échelon, sur son téléphone ou ici.`, question: `Lisez la question. Seule ${n} répond.`, ouvert: 'Raté ! Attendez qu’une autre équipe buzze.' }[t];
  if (m === cartes) return t === 'pret' ? `Une personne de ${n} fait deviner. Lancez quand elle est prête.` : 'Touchez « Trouvé » à chaque bonne réponse, ici ou sur le téléphone de l’équipe.';
  if (m === rafale) return t === 'pret' ? `${n} se prépare. Vous lirez les questions très vite.` : 'Lisez, jugez, enchaînez !';
  if (m === encheres) return { annonce: 'Lisez le sujet. Chaque équipe tape son offre en secret.', offres: `Vérifiez l’enchère, puis lancez le temps pour ${n}.`, jeu: `Touchez chaque bonne réponse citée par ${n}.` }[t];
  if (m === bac) return { lettre: 'Lisez les catégories, puis tirez la lettre.', jeu: 'Les équipes écrivent. Ramassez les copies quand tout le monde a fini.', ramasse: 'Les copies arrivent…', corrige: 'Touchez une réponse pour l’accepter ou la refuser.' }[t];
  if (m === marathon) return { pret: `Une personne de ${n} joue seule. Commencez la lecture.`, lecture: 'Lisez la question. On ne répond pas encore !', reponse: 'Écoutez les réponses dans l’ordre et jugez-les une par une.' }[t];
  return '';
}
/* ---------- Catalogue ----------  n : quantité par défaut ; u : unité ; m : minutes par unité ; tour : multiplié par le nombre d'équipes */
const E = (nom, m, coul, court, regle, n, u, min, tour) => ({ nom, m, coul, court, regle: [...regle, m === buzzer ? 'On buzze d’abord, on parle ensuite.' : m === encheres ? 'Pendant ce temps, les autres se taisent.' : tour ? 'Une seule équipe parle, les autres se taisent.' : 'Tout se joue en silence, sur le téléphone.'], n, u, min, tour });
export const EPREUVES = {
  qcm: E('Le Grand Départ', choix, 'bleu', 'Quatre choix, tout le monde répond en même temps', ['Toutes les équipes répondent sur leur téléphone.', '2 points par bonne réponse.', '1 point de plus pour la plus rapide.'], 8, 'questions', .7),
  buzz: E('Buzz Éclair', buzzer, 'jaune', 'Culture générale au buzzer', ['Le maître du jeu lit, la première équipe qui buzze répond.', '2 points par bonne réponse.', 'Une erreur, et la main passe aux autres.'], 10, 'questions', .5),
  echelle: E('L’Échelle', echelle, 'vert', 'Choisissez votre difficulté, de 1 à 10', ['À tour de rôle, choisissez un thème puis un échelon de 1 à 10.', 'Plus c’est haut, plus c’est dur.', 'Échelon réussi : autant de points. Raté : les autres buzzent pour la moitié.'], 2, 'tours', 1.2, true),
  duel: E('L’un, l’autre ou les deux ?', buzzer, 'rose', 'Trois réponses possibles, un seul réflexe', ['Une proposition, trois réponses possibles.', 'Buzzez, puis tranchez.', '1 point par bonne réponse.'], 2, 'séries', 2.5),
  vf: E('Vrai ou Fou', choix, 'orange', 'Des affirmations improbables', ['Vrai, ou complètement fou ?', 'Toutes les équipes répondent sur leur téléphone.', '2 points par bonne réponse.'], 8, 'affirmations', .5),
  btm: E('Blind Test Musique', buzzer, 'violet', 'De Trenet à la K-pop, tous les styles et toutes les époques', ['Écoutez, buzzez, la musique s’arrête.', 'Titre : 1 point. Artiste : 1 point.', 'Les deux : 3 points.'], 10, 'extraits', .7),
  bte: E('Blind Test Écran', buzzer, 'rouge', 'Films, séries, Disney, animes, jeux vidéo', ['Une musique de film, de jeu vidéo, de série, de Disney ou d’anime.', 'Donnez l’œuvre, pas le titre du morceau.', '2 points par bonne réponse.'], 10, 'extraits', .7),
  nombre: E('Au Pif', saisie, 'turquoise', 'Au plus près du bon nombre', ['Chaque équipe tape son estimation.', 'La plus proche gagne 3 points, la suivante 1.', 'Pile le bon nombre : 5 points.'], 6, 'questions', .9),
  indices: E('Qui suis-je ?', buzzer, 'bleu', 'Cinq indices, du plus flou au plus clair', ['Les indices tombent un par un.', 'Buzzez dès que vous avez trouvé.', 'De 5 points au premier indice à 1 point au dernier.'], 5, 'énigmes', 1.3),
  emoji: E('Emojis en vrac', buzzer, 'jaune', 'Un film, une chanson ou une expression en emojis', ['Une œuvre ou une expression se cache dans les emojis.', 'Buzzez pour répondre.', '2 points par bonne réponse.'], 8, 'rébus', .5),
  ordre: E('Remets de l’ordre', saisie, 'vert', 'Quatre éléments à classer', ['Touchez les quatre éléments dans le bon ordre.', 'Ordre parfait : 3 points.', 'Deux bien placés : 1 point.'], 5, 'séries', 1.1),
  intrus: E('L’Intrus', choix, 'rose', 'Un des quatre n’a rien à faire là', ['Quatre propositions, un seul intrus.', '2 points par bonne réponse.', '1 point de plus pour la plus rapide.'], 6, 'questions', .7),
  encheres: E('Qui dit mieux ?', encheres, 'orange', 'Une enchère secrète, puis 45 secondes pour tenir parole', ['Chaque équipe tape son offre en secret : combien de réponses ?', 'La plus haute offre a 45 secondes pour tenir parole. Égalité : la plus rapide.', 'Réussi : le nombre annoncé en points (10 maximum). Raté : 2 points pour les autres.'], 3, 'enchères', 2),
  interdit: E('Mots interdits', cartes, 'rouge', 'Faites deviner sans dire les mots bannis', ['Une personne fait deviner, son équipe cherche.', 'Les mots interdits sont affichés sur la carte.', '60 secondes, 1 point par mot trouvé.'], 1, 'tours', 1.7, true),
  mime: E('Mime Time', cartes, 'turquoise', 'Pas un mot, que des gestes', ['Une personne mime, seule son équipe cherche.', 'Ni parole ni bruitage.', '60 secondes, 1 point par mime trouvé.'], 1, 'tours', 1.7, true),
  gribouille: E('Gribouille', cartes, 'jaune', 'Dessinez sur le téléphone', ['Une personne dessine sur le téléphone, son équipe cherche.', 'Ni lettres ni chiffres.', '60 secondes, 1 point par dessin trouvé.'], 1, 'tours', 1.7, true),
  fredonne: E('Fredonne', cartes, 'violet', 'La mélodie, sans les paroles', ['Une personne fredonne ou siffle, son équipe cherche.', 'Interdit de prononcer les paroles.', '60 secondes, 1 point par titre trouvé.'], 1, 'tours', 1.7, true),
  repliques: E('Culte !', buzzer, 'rouge', 'Des répliques à replacer', ['Une réplique de film, de série, de livre ou d’histoire.', 'Buzzez et donnez l’œuvre ou l’auteur.', '2 points par bonne réponse.'], 8, 'répliques', .5),
  pari: E('Le Pari', choix, 'vert', 'Misez avant de voir la question', ['Vous ne connaissez que le sujet : misez de 1 à 5 points.', 'Bonne réponse : vous gagnez la mise.', 'Mauvaise réponse : vous la perdez.'], 5, 'paris', 1),
  rafale: E('La Rafale', rafale, 'orange', 'Une minute, un maximum de réponses', ['Une équipe à la fois, face au maître du jeu.', 'Vous pouvez passer.', '60 secondes, 1 point par bonne réponse.'], 1, 'tours', 1.6, true),
  drapeaux: E('Drapeaux', choix, 'bleu', 'À quel pays est ce drapeau ?', ['Un drapeau, quatre pays.', '2 points par bonne réponse.', '1 point de plus pour la plus rapide.'], 8, 'drapeaux', .5),
  pays: E('Silhouettes', choix, 'turquoise', 'Reconnaissez le pays à sa forme', ['Une silhouette, quatre pays.', '2 points par bonne réponse.', '1 point de plus pour la plus rapide.'], 6, 'silhouettes', .5),
  voyelles: E('Voyelles volées', buzzer, 'orange', 'Des titres et des noms sans leurs voyelles', ['On a volé les voyelles : il ne reste que les consonnes.', 'Buzzez dès que vous reconnaissez le nom.', '2 points par bonne réponse.'], 8, 'mots', .4),
  anagrammes: E('Lettres en vrac', buzzer, 'vert', 'Un mot secoué à remettre en ordre', ['Les lettres d’un mot sont mélangées.', 'Buzzez dès que vous l’avez reconstitué.', '2 points par bonne réponse.'], 6, 'mots', .5),
  commun: E('Point commun', buzzer, 'violet', 'Quatre mots, un seul lien', ['Quatre mots s’affichent : qu’est-ce qui les réunit ?', 'Buzzez, le maître du jeu juge votre explication.', '2 points par bonne réponse.'], 6, 'séries', .5),
  phrase: E('Finis ma phrase', buzzer, 'jaune', 'Proverbes et slogans à terminer', ['Le maître du jeu lit le début.', 'Buzzez et donnez la fin exacte, ou presque.', '2 points par bonne réponse.'], 8, 'phrases', .4),
  traduit: E('Traduit de travers', buzzer, 'rose', 'Des titres anglais traduits mot à mot', ['Un titre de chanson, de film, de série ou de jeu, traduit au pied de la lettre.', 'Buzzez et donnez le vrai titre.', '2 points par bonne réponse.'], 8, 'titres', .4),
  plusmoins: E('Le Match', choix, 'bleu', 'Deux candidats, un seul gagnant', ['Le plus grand, le plus vieux, le plus rapide… lequel des deux ?', 'Tout le monde répond en même temps.', '2 points par bonne réponse.'], 6, 'matchs', .5),
  bac: E('Petit Bac Express', bac, 'rose', 'Une lettre, cinq catégories', ['Trouvez un mot par catégorie avec la lettre tirée.', 'Quand une équipe termine, il reste 15 secondes aux autres.', '1 point par réponse valable. Le maître du jeu tranche.'], 2, 'lettres', 2.5),
  marathon: E('Le Grand Huit', marathon, 'rouge', 'L’épreuve finale : huit questions à retenir', ['Un champion par équipe écoute huit questions à la suite.', 'Il répond ensuite aux huit, dans l’ordre, en 60 secondes.', '2 points par bonne réponse, 4 de bonus pour un sans-faute.'], 1, 'passage', 2.2, true)
};
export const duree = (k, n, nbEq) => { const e = EPREUVES[k]; return e.min * n * (e.tour ? Math.max(2, nbEq) : 1) + 1; };
export const FORMULES = {
  famille: { nom: 'En famille', pour: 'Pour toutes les générations, de 15 à 80 ans : un peu de tout, sans se presser.', liste: [['qcm', 6], ['btm', 8], ['phrase', 5], ['gribouille', 1], ['vf', 5], ['bte', 6], ['echelle', 1], ['nombre', 4], ['emoji', 5], ['marathon', 1]] },
  express: { nom: 'Express', pour: 'Une petite demi-heure pour découvrir le jeu.', liste: [['qcm', 5], ['buzz', 6], ['btm', 6], ['vf', 5], ['marathon', 1]] },
  classique: { nom: 'Classique', pour: 'Culture, musique et mime : la soirée type.', liste: [['qcm', 6], ['echelle', 2], ['btm', 8], ['duel', 2], ['nombre', 4], ['bte', 8], ['mime', 1], ['buzz', 8], ['marathon', 1]] },
  marathon: { nom: 'Grande soirée', pour: 'Le grand jeu, avec presque tout.', liste: [['qcm', 8], ['echelle', 2], ['btm', 10], ['duel', 2], ['emoji', 8], ['interdit', 1], ['nombre', 5], ['bte', 10], ['ordre', 4], ['traduit', 8], ['encheres', 3], ['indices', 5], ['bac', 2], ['pari', 5], ['rafale', 1], ['marathon', 1]] },
  lettres: { nom: 'Mots et méninges', pour: 'Proverbes, lettres et logique.', liste: [['phrase', 8], ['voyelles', 8], ['plusmoins', 6], ['commun', 6], ['interdit', 1], ['anagrammes', 6], ['traduit', 8], ['ordre', 4], ['marathon', 1]] },
  musique: { nom: 'Musique et écran', pour: 'Blind tests, répliques et emojis.', liste: [['btm', 10], ['emoji', 8], ['fredonne', 1], ['bte', 12], ['repliques', 8], ['btm', 10]] }
};
