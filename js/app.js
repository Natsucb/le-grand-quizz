import { h, ico, logo, decor } from './ui.js'; import { ouvrirHote, partieEnCours } from './hote.js'; import { ouvrirEquipe, ouvrirTv } from './client.js'; import { EPREUVES } from './epreuves.js'; import { total } from './contenu.js'; import * as son from './audio.js';
const app = document.getElementById('app'), par = new URLSearchParams(location.search), propre = c => (c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const memo = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
let code = propre(par.get('c')), choix = null;
function accueil() {
  document.body.className = 'accueil'; const p = partieEnCours();
  app.innerHTML = `<main class="acc">${decor()}${logo()}<p class="chapo">Un maître du jeu, des équipes, un buzzer par téléphone. ${Object.keys(EPREUVES).length} épreuves et plus de ${Math.floor(total / 100) * 100} questions et défis pour départager vos amis.</p>
  ${choix ? `<form class="entree"><label for="code">${choix === 'tv' ? 'Code affiché chez le maître du jeu' : 'Code de la partie'}</label><input id="code" name="c" value="${h(code)}" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" required><button class="b go enorme">${ico('ok')}<span>${choix === 'tv' ? 'Afficher sur cet écran' : 'Entrer'}</span></button><button type="button" class="b" data-r="">Retour</button></form>`
  : `<nav class="entrees">${p ? `<button class="porte reprise" data-r="reprendre">${ico('play')}<b>Reprendre la partie ${h(p.code)}</b><small>${p.eq.map(e => h(e.n)).join(', ')}</small></button>` : ''}<button class="porte p-mj" data-r="mj">${ico('mj')}<b>Maître du jeu</b><small>Sur l’iPad : questions, réponses et points</small></button><button class="porte p-eq" data-r="equipe">${ico('tel')}<b>Équipe</b><small>Un téléphone ou une tablette par équipe</small></button><button class="porte p-tv" data-r="tv">${ico('tv')}<b>Écran TV</b><small>Facultatif, pour le public</small></button></nav><a class="lien" href="demo.html">Essayer tout seul, sur un seul écran</a>`}</main>`;
  if (choix) app.querySelector('input').focus();
}
function clic(ev) { const b = ev.target.closest('[data-r]'); if (!b) return; son.debloquer(); const r = b.dataset.r; if (r === 'mj' || r === 'reprendre') { memo('lgq-role', 'mj'); fin(); ouvrirHote(r === 'reprendre'); } else { choix = r || null; accueil(); } }
function envoi(ev) { ev.preventDefault(); code = propre(ev.target.c.value); if (code.length < 4) return; son.debloquer(); const r = choix; memo('lgq-role', r); history.replaceState(null, '', `${location.pathname}?c=${code}${r === 'tv' ? '&tv' + ['3d', 'qualite', 'pas'].filter(k => par.has(k)).map(k => `&${k}=${encodeURIComponent(par.get(k))}`).join('') : ''}`); fin(); r === 'tv' ? ouvrirTv(code) : ouvrirEquipe(code); }
function fin() { app.removeEventListener('click', clic); app.removeEventListener('submit', envoi); }
app.addEventListener('click', clic); app.addEventListener('submit', envoi);
const demo = par.get('demo');
if (demo) { fin(); demo === 'mj' ? ouvrirHote(true) : demo === 'tv' ? ouvrirTv(code) : ouvrirEquipe(code); } else if (code.length === 4 && par.has('tv')) { choix = 'tv'; accueil(); } else if (code.length === 4) { fin(); ouvrirEquipe(code); } else accueil();
