// Le journal de la soirée : temps passé, questions ratées, soucis techniques. À la fin, le maître du jeu l'envoie en un geste pour faire améliorer le jeu.
import { EPREUVES, duree, courante } from './epreuves.js'; import { pl } from './ui.js';
export const journalNeuf = () => ({ deb: Date.now(), ep: [], soucis: {}, main: 0, cle: '' });
const jo = G => G.jo ||= journalNeuf();
const enCours = G => { const e = G.jo?.ep; return e && e[e.length - 1]; };
/** Une épreuve commence, se termine, ou est arrêtée avant la fin. */
export const debutEpreuve = (G, k, n) => { jo(G).ep.push({ k, n, t0: Date.now(), prevu: duree(k, n, G.eq.length), nb: 0, ratees: [] }); };
export const finEpreuve = (G, coupee) => { const e = enCours(G); if (e && !e.t1) { e.t1 = Date.now(); if (coupee) e.coupee = 1; } };
export const souci = (G, quoi) => { if (G.phase === 'salon' || G.phase === 'final') return; const s = jo(G).soucis; s[quoi] = (s[quoi] || 0) + 1; };
const rater = (G, c) => { const e = enCours(G); if (e && c?.q && e.ratees.length < 40 && !e.ratees.some(x => x.q === c.q)) e.ratees.push({ q: c.q, r: c.r }); };
/** À appeler après chaque changement : quand une réponse tombe, on note si quelqu'un l'a trouvée. */
export function suivreQuestion(G) {
  const R = G.R; if (!R || G.beurre || G.duel || G.defi || R.etape !== 'reveal' || !G.jo) return; const cle = `${G.ri}.${R.i}.${R.rem || 0}`; if (G.jo.cle === cle) return; G.jo.cle = cle;
  const e = enCours(G); if (e) e.nb++; if (EPREUVES[R.k].m.buzz && !R.res.some(r => r.p > 0)) rater(G, courante(R));
}
/** Les épreuves à thème enchaînent plusieurs questions : on note les fausses une à une, avant de passer à la suite. */
export const suivreReponse = (G, a, v) => { const R = G.R; if (G.beurre || G.defi || a !== 'note' || R.etape !== 'question') return; const e = enCours(G); if (e) e.nb++; if (!+v) rater(G, courante(R)); };
const min = ms => Math.max(1, Math.round(ms / 60000)), heures = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
export function compteRendu(G, date = new Date()) {
  const J = G.jo; if (!J?.ep.length) return ''; const nom = k => EPREUVES[k]?.nom || k, fin = Math.max(...J.ep.map(e => e.t1 || Date.now())), L = [`Le grand Quizz, compte rendu du ${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, `${pl(G.eq.length, 'équipe')}, ${pl(J.ep.length, 'épreuve')}, ${heures(min(fin - J.deb))} de jeu.`];
  const bloc = (t, l) => { if (l.length) L.push('', t, ...l.map(x => '- ' + x)); }, ligne = x => `[${nom(x.b)}] ${x.q}${x.r ? ` → ${x.r}` : ''}${x.motif ? ` (${x.motif})` : ''}`;
  bloc('Temps passé', J.ep.map(e => { const m = min((e.t1 || Date.now()) - e.t0), p = Math.round(e.prevu); return `${nom(e.k)} : ${m} min${m > p * 1.4 && m - p > 1 ? `, plus long que prévu (${p} min)` : ''}${e.coupee ? ', arrêtée avant la fin' : ''}`; }));
  bloc('Questions signalées', (G.nulles || []).map(ligne));
  bloc('Questions que personne n’a trouvées', J.ep.flatMap(e => e.ratees.map(x => ligne({ ...x, b: e.k }))));
  const s = Object.entries(J.soucis).map(([q, n]) => q + (n > 1 ? ` (${n} fois)` : '')); if (G.mdt) s.push(`La partie a changé d’appareil${G.mdt > 1 ? ` (${G.mdt} fois)` : ''}`); if (J.main > 2) s.push(`Points corrigés à la main : ${J.main} fois`);
  bloc('Soucis pendant la partie', s); if (!s.length) L.push('', 'Aucun souci technique.'); return L.join('\n');
}
