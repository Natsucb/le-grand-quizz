// Le 31 décembre à minuit : la télé, les téléphones et le maître du jeu décomptent ensemble. L'heure est toujours celle de l'appareil qui mène la partie.
import { h, ico, confettis } from './ui.js'; import { mascotte } from './mascottes.js';
/** Une petite horloge pendant les dix dernières minutes, le grand décompte pendant les dix dernières secondes, puis quinze secondes pour s'embrasser. */
export const APPROCHE = 600000, DECOMPTE = 10000, VOEUX = 15000;
/** L'heure de minuit si on y est presque (ou tout juste passé), sinon 0. */
export function minuitProche(n = Date.now()) {
  const d = new Date(n + APPROCHE), t = new Date(d.getFullYear(), 0, 1).getTime();
  return n >= t - APPROCHE && n < t + VOEUX ? t : 0;
}
const reste = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m ? `${m} min ${String(s % 60).padStart(2, '0')}` : `${s} s`; };
/** lieu : 'tv', 'eq' ou 'mj'. heure() : l'heure de la partie. eqs() : les équipes à montrer. fermer : le maître du jeu peut tout arrêter. */
export function creerMinuit({ lieu, heure, eqs = () => [], fermer }) {
  let t = 0, an = 0, etat = '', el = null, horloge = null, montre = '';
  const poser = (cl, html) => { el?.remove(); el = document.createElement('section'); el.className = `minuit ${cl} en-${lieu}`; el.setAttribute('role', 'timer'); el.innerHTML = html; document.body.append(el); };
  const vider = () => { el?.remove(); el = null; etat = montre = ''; };
  const croix = () => fermer ? `<button class="b petit">${ico('no')}<span>Fermer</span></button>` : '';
  const bas = () => { const l = eqs().slice(0, 8); return l.length ? `<div class="mi-troupe" aria-hidden="true">${l.map((e, i) => `<span style="--i:${i}">${mascotte(e, 'joie')}</span>`).join('')}</div>` : ''; };
  function battre() {
    const r = t - heure(), e = !t || r < -VOEUX || r > APPROCHE ? '' : r <= 0 ? 'voeux' : r <= DECOMPTE ? 'compte' : lieu === 'tv' ? 'proche' : '';
    if (e !== etat) {
      if (!e) return vider(); etat = e; montre = '';
      if (e === 'proche') poser('proche', `${ico('timer')}<span>Minuit dans <b></b></span>`);
      if (e === 'compte') poser('plein', `<p>${an} arrive dans…</p><strong></strong>${bas()}${croix()}`);
      if (e === 'voeux') { poser('plein voeux', `<p>Bonne année</p><strong>${h(String(an))}</strong><p class="mi-petit">Meilleurs vœux à tous !</p>${bas()}${croix()}`); if (r > -4000 && lieu !== 'mj') confettis(); }
      el.querySelector('button')?.addEventListener('click', () => { maj(0); fermer(); });
    }
    if (e === 'proche') { const x = reste(r); if (x !== montre) { montre = x; el.querySelector('b').textContent = x; el.classList.toggle('presque', r <= 60000); } }
    if (e === 'compte') { const x = String(Math.ceil(r / 1000)); if (x !== montre) { montre = x; const b = el.querySelector('strong'), n = b.cloneNode(); n.textContent = x; b.replaceWith(n); } }
  }
  function maj(q, annee) { t = q || 0; an = annee || (t ? new Date(t).getFullYear() : 0); if (t && !horloge) horloge = setInterval(battre, 100); if (!t && horloge) { clearInterval(horloge); horloge = null; } battre(); }
  return { maj };
}
