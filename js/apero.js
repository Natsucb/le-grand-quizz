// Le mode apéro : après chaque épreuve, l'équipe gagnante distribue des gorgées. Avec ou sans alcool, chacun boit ce qu'il veut.
// Il est coupé au départ. Les quantités restent petites, et une pause eau revient toutes les demi-heures.
import { h, ico, teinte, pl, liste } from './ui.js';

export const NIVEAUX = { '': 'Non', leger: 'Léger', normal: 'Normal', festif: 'Festif' };
/** g : ce que le gagnant distribue, d : ce que boivent les derniers, b : une mauvaise réponse au buzzer. */
const DOSE = { leger: { g: 1, d: 1, b: 0 }, normal: { g: 2, d: 1, b: 1 }, festif: { g: 3, d: 2, b: 1 } };
const TOUR = 5, EAU = 30 * 60000; // au plus cinq gorgées par équipe après une épreuve
export const direNiveau = (n, shots) => { const d = DOSE[n]; return !d ? '' : `L’équipe qui gagne une épreuve distribue ${pl(d.g, 'gorgée')}, la dernière en boit ${d.d}.${d.b ? ' Une mauvaise réponse au buzzer coûte une gorgée.' : ''}${shots ? ' De temps en temps, un shot est en jeu.' : ''}`; };
const boire = n => /^les /i.test(n) ? 'boivent' : 'boit';

/* Un petit évènement toutes les trois épreuves : [titre, consigne, qui boit une gorgée]. */
const EVENEMENTS = [
  ['Tournée générale', 'Tout le monde trinque et boit une gorgée.', 'tous'],
  ['Santé, les yeux dans les yeux', 'Trinquez avec toutes les équipes en vous regardant bien. Une gorgée pour chacun.', 'tous'],
  ['Le poids de la couronne', 'L’équipe en tête du classement boit une gorgée de plus.', 'tete'],
  ['Honneur aux derniers', 'L’équipe la moins bien classée distribue une gorgée, elle aussi.', 'queue'],
  ['Main gauche', 'Jusqu’à la fin de la prochaine épreuve, on boit de la main gauche. Un oubli, une gorgée.', ''],
  ['Prénoms interdits', 'Jusqu’à la fin de la prochaine épreuve, plus un seul prénom. Un oubli, une gorgée.', ''],
  ['Le mot interdit', 'Jusqu’à la fin de la prochaine épreuve, personne ne dit « boire ». Un oubli, une gorgée.', ''],
  ['Changement de place', 'Tout le monde change de place. La dernière personne assise boit une gorgée.', ''],
  ['Le petit doigt', 'Jusqu’à la fin de la prochaine épreuve, on boit le petit doigt en l’air. Un oubli, une gorgée.', '']
].map(l => l.map(t => t.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1')));

/** Côté partie. c : { G(), H, voile(), dire(id, n, s) : prévient la télé et l'équipe } */
export function creerApero(c) {
  const G = () => c.G(), on = () => !!DOSE[G().apero], dose = () => DOSE[G().apero], A = () => G().ap ||= { e: {}, no: 0, eau: Date.now(), vus: [] }, eq = i => c.H.team(i);
  const verse = (id, n, s = 0) => { const e = A().e[id] ||= [0, 0]; e[0] = Math.max(0, e[0] + n); e[1] = Math.max(0, e[1] + s); };
  /** Ce que l'équipe boit dans ce tour. */
  const recu = (id, n, s = 0) => { const t = A().t; if (t) { const r = t.recu[id] ||= [0, 0]; n = Math.min(n, TOUR - r[0]); if (n <= 0 && !s) return false; r[0] += n; r[1] += s; } verse(id, n, s); return true; };
  /** L'épreuve est finie : qui distribue, qui boit. */
  function tour() {
    if (!on()) { G().ap && (G().ap.t = null); return; }
    const a = A(), g = G(), l = g.eq.map(e => ({ e, p: e.s - (e.av ?? e.s) })), haut = Math.max(...l.map(x => x.p)), bas = Math.min(...l.map(x => x.p)), t = a.t = { don: {}, recu: {}, ev: null }; a.no++;
    const w = l.filter(x => x.p === haut), d = l.filter(x => x.p === bas), shot = !!g.shots && a.no % 4 === 2 && w.length === 1 && haut > bas;
    if (haut === bas) { t.ev = haut > 0 ? ['Égalité parfaite', 'Tout le monde a marqué autant : une gorgée pour chacun.'] : ['Zéro partout', 'Personne ne se détache : une gorgée pour chacun.']; g.eq.forEach(e => recu(e.id, 1)); }
    else {
      if (w.length <= Math.max(1, Math.floor(g.eq.length / 2))) w.forEach(x => t.don[x.e.id] = { n: w.length > 1 ? 1 : dose().g, s: shot ? 1 : 0 }); if (d.length <= Math.max(1, Math.floor(g.eq.length / 2))) d.forEach(x => recu(x.e.id, dose().d));
      if (shot) t.ev = ['Un shot en jeu', 'L’équipe gagnante l’offre à qui elle veut. Pas envie ? Un grand verre d’eau le remplace.'];
      else if (Date.now() - a.eau > EAU) { a.eau = Date.now(); t.ev = ['Pause eau', 'Un verre d’eau pour tout le monde avant de continuer.']; t.eau = 1; }
      else if (a.no % 3 === 0) {
        let r = EVENEMENTS.map((x, i) => i).filter(i => !a.vus.includes(i) && !(c.voile() && ['tete', 'queue'].includes(EVENEMENTS[i][2]))); if (!r.length) { a.vus = []; r = [0, 1]; } const i = r[Math.floor(Math.random() * r.length)], [n, x, q] = EVENEMENTS[i]; a.vus.push(i); t.ev = [n, x];
        const val = e => c.valeur ? c.valeur(e) : e.s, s = g.eq.map(val); if (q === 'tous') g.eq.forEach(e => recu(e.id, 1)); if (q === 'tete') g.eq.filter(e => val(e) === Math.max(...s)).forEach(e => recu(e.id, 1)); if (q === 'queue') g.eq.filter(e => val(e) === Math.min(...s)).forEach(e => { const y = t.don[e.id] ||= { n: 0, s: 0 }; y.n++; });
      }
    }
  }
  /** Un duel vient de finir : l'équipe battue boit. */
  function duel() { if (!on()) return; const g = G(); A().t = { don: {}, recu: {}, ev: null }; const p = g.eq.filter(e => [g.defi?.de, g.defi?.a].includes(e.id) && e.s < (e.av ?? e.s)); p.forEach(e => recu(e.id, 2)); if (p.length) A().t.ev = ['Duel perdu', 'Deux gorgées pour l’équipe battue.']; }
  const reste = () => { const t = G().ap?.t; return !on() || !t ? 0 : Object.values(t.don).reduce((n, d) => n + d.n + d.s, 0); };
  /** On distribue après une épreuve : au classement, ou sur l'île quand les pièces tombent. */
  const heure = () => G().phase === 'scores' || G().phase === 'ile' && G().ile.et === 'gains';
  /** Une gorgée au fil du jeu de plateau. Sans quantité, seulement si le niveau choisi le prévoit. */
  function trinquer(id, n) { if (!on() || !eq(id) || !n && !dose().b) return 0; verse(id, n || 1); c.dire(id, n || 1, 0); return 1; }
  /** Une équipe en désigne une autre. forme : 's' pour un shot. */
  function donner(de, a, forme) {
    const d = on() && heure() && G().ap?.t?.don[de]; if (!d || de === a || !eq(a)) return false; const s = forme === 's'; if (!(s ? d.s : d.n)) return false;
    if (!recu(a, s ? 0 : 1, s ? 1 : 0)) return 'plein'; s ? d.s-- : d.n--; c.H.sfx('tchin'); return true;
  }
  /** Une mauvaise réponse au buzzer. */
  function rate(id) { if (!on() || !dose().b || !eq(id)) return; verse(id, 1); c.dire(id, 1, 0); }
  /** Le maître du jeu, ou la régie, sert une équipe ou corrige. */
  function servir(id, n, s = 0) { if (!on() || !eq(id)) return; verse(id, n, s); if (n > 0 || s > 0) { c.dire(id, n, s); c.H.sfx('tchin'); } }
  /** Ce que les écrans affichent. */
  function vue(e, prin) {
    if (!on() || G().phase === 'salon') return; const a = A(), t = heure() ? a.t : null, v = { e: Object.fromEntries(G().eq.map(x => [x.id, a.e[x.id] || [0, 0]])) };
    if (t) { v.recu = t.recu; v.don = t.don; v.ev = t.ev; if (t.eau) v.eau = 1; if (e && prin && t.don[e.id]) v.moi = { ...t.don[e.id], plein: G().eq.filter(x => (t.recu[x.id]?.[0] || 0) >= TOUR).map(x => x.id) }; } return v;
  }
  return { on, tour, duel, reste, trinquer, donner, rate, servir, vue, neuf() { G().ap = null; }, fermer() { if (G().ap) G().ap.t = null; } };
}

/* ---------- Ce qu'on voit ---------- */
const combien = ([g, s]) => [g ? pl(g, 'gorgée') : '', s ? pl(s, 'shot') : ''].filter(Boolean).map(t => t.replace(' ', '\u00a0')).join(' et ');
const event = (v, cl = '') => v.ev ? `<p class="ap-ev ${cl} ${v.eau ? 'eau' : ''}">${ico(v.eau ? 'eau' : 'gorgee')}<span><b>${h(v.ev[0])}</b>${h(v.ev[1])}</span></p>` : '';
const enCours = v => Object.entries(v.don || {}).filter(([, d]) => d.n + d.s > 0);
/** Le panneau de la télé, à côté du classement. */
export function aperoTv(V) {
  const v = V.ap; if (!v) return ''; const nom = i => V.eq.find(e => e.id === i)?.n || '';
  if (V.phase === 'final') { const l = V.eq.filter(e => v.e[e.id][0] || v.e[e.id][1]).sort((a, b) => v.e[b.id][0] + 3 * v.e[b.id][1] - v.e[a.id][0] - 3 * v.e[a.id][1]); return !l.length ? '' : `<h2>${ico('gorgee')}L’ardoise</h2><ul>${l.map(e => `<li style="${teinte(e.c)}"><b>${h(e.n)}</b><span>${combien(v.e[e.id])}</span></li>`).join('')}</ul><p class="ap-fin">Ce soir, on dort sur place ou on se fait ramener.</p>`; }
  if (V.phase !== 'scores' && V.il?.et !== 'gains') return ''; const d = enCours(v);
  return `<h2>${ico('gorgee')}Santé !</h2>${event(v)}${d.map(([i, x]) => `<p class="ap-don" style="${teinte(V.eq.find(e => e.id === i)?.c)}"><b>${h(nom(i))}</b> ${/^les /i.test(nom(i)) ? 'distribuent' : 'distribue'} ${combien([x.n, x.s])}</p>`).join('')}<ul>${V.eq.filter(e => v.recu?.[e.id]).map(e => `<li style="${teinte(e.c)}"><b>${h(e.n)}</b><span>${combien(v.recu[e.id])}</span></li>`).join('')}</ul>`;
}
/** Le téléphone d'une équipe : ce qu'elle boit, ou à qui elle offre. */
export function aperoTel(V, e) {
  const v = V.ap; if (!v || !['scores', 'final'].includes(V.phase) && V.il?.et !== 'gains') return ''; if (V.phase === 'final') { const x = combien(v.e[e.id]); return x ? `<section class="apero"><p>${ico('gorgee')} Votre ardoise : <b>${x}</b></p><p>Ce soir, on dort sur place ou on se fait ramener.</p></section>` : ''; }
  const r = v.recu?.[e.id], m = v.moi, autres = V.eq.filter(x => x.id !== e.id), attend = enCours(v).filter(([i]) => i !== e.id);
  return `<section class="apero">${m && m.n + m.s ? `<h2>${m.s && !m.n ? 'Un shot à offrir' : `${combien([m.n, 0])} à distribuer`}</h2><div class="ap-qui">${autres.map(x => `<button data-offre="${x.id}" ${m.n ? '' : 'data-shot'} style="${teinte(x.c)}" ${m.n && m.plein.includes(x.id) ? 'disabled' : ''}>${ico(m.n ? 'gorgee' : 'shot')}<b>${h(x.n)}</b><small>${v.recu?.[x.id] ? combien(v.recu[x.id]) : 'rien pour l’instant'}</small></button>`).join('')}</div>` : ''}
    ${r ? `<p class="ap-boit">${ico(r[1] ? 'shot' : 'gorgee')}<span>Pour vous : <b>${combien(r)}</b></span></p>` : m && m.n + m.s ? '' : attend.length ? `<p class="ap-boit">${ico('gorgee')}<span>${h(liste(attend.map(([i]) => V.eq.find(x => x.id === i)?.n)))} ${attend.length > 1 || /^les /i.test(V.eq.find(x => x.id === attend[0][0])?.n) ? 'distribuent' : 'distribue'}…</span></p>` : `<p class="ap-boit">${ico('ok')}<span>Rien à boire cette fois</span></p>`}${event(v)}</section>`;
}
/** Le classement du maître du jeu : il voit tout, et peut distribuer à la place d'une équipe. */
export function aperoMj(G, v) {
  if (!v) return ''; const E = i => G.eq.find(e => e.id === i), d = enCours(v);
  return `<section class="apero mj-ap"><h2>${ico('gorgee')}Apéro</h2>${event(v)}${d.map(([i, x]) => `<div class="ap-don" style="${teinte(E(i)?.c)}"><p><b>${h(E(i)?.n)}</b> ${/^les /i.test(E(i)?.n) ? 'distribuent' : 'distribue'} ${combien([x.n, x.s])} :</p><div class="ap-qui">${G.eq.filter(e => e.id !== i).map(e => `<button data-g="offre" data-v="${i}:${e.id}:${x.n ? '' : 's'}" style="${teinte(e.c)}">${ico(x.n ? 'gorgee' : 'shot')}<b>${h(e.n)}</b></button>`).join('')}</div></div>`).join('')}<ul>${G.eq.filter(e => v.recu?.[e.id]).map(e => `<li style="${teinte(e.c)}"><b>${h(e.n)}</b><span>${boire(e.n)} ${combien(v.recu[e.id])}</span></li>`).join('')}</ul></section>`;
}
/** L'ardoise, dans le menu du maître du jeu et dans la régie. g : l'attribut des boutons. */
export const ardoise = (eq, tot, g, shots) => `<ul class="ap-ard">${eq.map(e => { const [n, s] = tot[e.id] || [0, 0]; return `<li style="${teinte(e.c)}"><b>${h(e.n)}</b><span class="pm"><button ${g}="servir" data-v="${e.id}:-1" aria-label="Retirer une gorgée à ${h(e.n)}">−</button><strong>${n}</strong><button ${g}="servir" data-v="${e.id}:1" aria-label="Une gorgée pour ${h(e.n)}">+</button></span>${shots || s ? `<button class="b petit" ${g}="servir" data-v="${e.id}:s">${ico('shot')}<span>Shot${s ? ` (${s})` : ''}</span></button>` : ''}</li>`; }).join('')}</ul>`;
