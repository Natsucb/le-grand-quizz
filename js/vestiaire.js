// Le vestiaire : choisir sa mascotte, sa couleur et ses accessoires. Le même sur le téléphone d'une équipe et sur l'iPad du maître du jeu.
import { ACCESSOIRES, LISTE_MASCOTTES, MASCOTTES, TIRAGE, ecrireTenue, lireTenue, mascotte, tenueAuHasard } from './mascottes.js'; import { ico } from './icones.js';
const ONGLETS = [['p', 'Mascotte'], ['t', 'Couleur'], ...Object.entries(ACCESSOIRES).map(([k, a]) => [k, a.n])]; let onglet = 'p';
/** f : { m, a } ; prises : les mascottes des autres équipes. Chaque bouton porte data-g="vest" et data-v="quoi:valeur". */
export function vestiaire(f, prises = []) {
  const o = lireTenue(f.a), b = (v, on, c, t = '', off = false) => `<button type="button" data-g="vest" data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${!!on}" ${t ? `aria-label="${t}"` : ''} ${off ? 'disabled' : ''}>${c}</button>`; let c = '';
  if (onglet === 'p') c = `<div class="mascs">${LISTE_MASCOTTES.map(k => b('p:' + k, f.m === k, mascotte(k), MASCOTTES[k].n + (prises.includes(k) ? ', déjà prise' : ''), prises.includes(k))).join('')}</div>`;
  else if (onglet === 't') c = `<div class="mascs teintes">${MASCOTTES[f.m].tons.map((t, i) => b('t:' + i, (o.t || 0) === i, `<i style="--c1:${t.c};--c2:${t.a || t.d};--c3:${t.e || t.o || t.d}"></i>`, i ? 'Couleur ' + (i + 1) : 'Couleur d’origine')).join('')}</div>`;
  else c = `<div class="mascs habits">${b(onglet + ':', !o[onglet], `<span class="rien">${ico('no')}</span><small>Rien</small>`)}${Object.entries(ACCESSOIRES[onglet].l).map(([k, n]) => b(`${onglet}:${k}`, o[onglet] === k, `<img src="img/masc/acc-${k}.webp?${TIRAGE}" width="200" height="200" alt="" loading="lazy" draggable="false"><small>${n}</small>`)).join('')}</div>`;
  return `<div class="vestiaire"><div class="onglets" role="group" aria-label="Personnaliser">${ONGLETS.map(([k, n]) => `<button type="button" data-g="vest" data-v="o:${k}" class="${onglet === k ? 'on' : ''}" aria-pressed="${onglet === k}">${n}${k !== 'p' && o[k] ? '<i></i>' : ''}</button>`).join('')}</div><div class="etagere" data-o="${onglet}">${c}</div><div class="duo"><button type="button" class="b petit" data-g="vest" data-v="z:">${ico('des')}<span>Tenue au hasard</span></button><button type="button" class="b petit" data-g="vest" data-v="x:" ${f.a ? '' : 'disabled'}>${ico('undo')}<span>Tout enlever</span></button></div></div>`;
}
/** Applique un geste du vestiaire à f. */
export function essayer(f, v) {
  const [q, x] = v.split(':'), o = lireTenue(f.a); if (q === 'o') { onglet = x; return; } if (q === 'p') { if (MASCOTTES[x]) f.m = x; return; }
  f.a = q === 'z' ? ecrireTenue(tenueAuHasard()) : q === 'x' ? '' : ecrireTenue({ ...o, [q]: q === 't' ? +x : x });
}
export const ouvrirVestiaire = () => { onglet = 'p'; };
/* La vitrine : la mascotte en volume, qu'on fait tourner du doigt. Un seul canevas, reposé dans la page à chaque fois qu'elle est redessinée. */
let salle = null, panne = false;
export function vitrine(boite, f) {
  if (panne || !boite) return; if (salle) { boite.prepend(salle.c); boite.classList.add('vive'); salle.montrer(f); return; }
  if (salle === null) { salle = false; import('./essayage.js').then(m => { salle = m.salle(); }).catch(() => { panne = true; }); }
  const c = () => { if (panne || !boite.isConnected) return; salle ? vitrine(boite, f) : setTimeout(c, 120); }; setTimeout(c, 60);
}
