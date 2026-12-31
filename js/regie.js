// La régie : sans maître du jeu, la personne qui mène la soirée retrouve ici ses réglages et ses commandes, sur son téléphone ou à la souris sur la télé.
// Elle ne montre jamais une réponse. Tout ce qu'on touche part vers la page du jeu, qui décide (« recu », dans pilote.js).
import { h, ico, ico3, mel, COULEURS, teinte, pl, badgeMode } from './ui.js';
import { EPREUVES, FORMULES, BLINDS, MODES, mode, enEquipe, auHasard, enMots } from './epreuves.js';
import { THEMES, STYLES, FAMILLES, ECRANS, DOSES, PUBLICS } from './contenu.js';
import { FETES, DECORS } from './saison.js'; import { NIVEAUX, direNiveau, ardoise } from './apero.js'; import { mascotte } from './mascottes.js'; import { DUREES } from './ile.js'; import { choixJeu } from './ile-vues.js'; import { BOITE } from './audio.js'; import qrcode from '../vendor/qrcode.mjs';

const adresse = code => `${location.origin}${location.pathname}?c=${code}`, court = () => (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '');
export const dessinQr = code => { const q = qrcode(0, 'M'); q.addData(adresse(code)); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
/** Le code de la partie, en grand : pour qu'un joueur parti, ou qui arrive, rejoigne la partie. */
export const carteCode = code => `<div class="invite grand"><div class="qr">${dessinQr(code)}</div><div><p class="url">${h(court())}</p><p class="code">${h(code)}</p></div></div><ul class="conseils"><li><b>Quelqu’un a quitté la page ?</b> Il rouvre le site sur le même téléphone et touche « Revenir dans la partie ». Il retrouve son équipe et ses points.</li><li><b>Il a changé de téléphone ?</b> Il scanne ce code et reprend la place de son équipe.</li><li><b>Un retardataire ?</b> Il scanne aussi, et rejoint une équipe ou crée la sienne.</li></ul>`;

const NULLES = ['La réponse est fausse', 'Elle est mal posée', 'Trop facile', 'Trop dure', 'Autre raison'];
const ONGLETS = [['jeu', 'play', 'Partie'], ['equipes', 'equipe', 'Équipes'], ['prog', 'list', 'Épreuves'], ['regler', 'gear', 'Réglages'], ['sons', 'mega', 'Sons'], ['code', 'qr', 'Code']];

/** envoyer(geste, valeur) ; vue() : la dernière vue reçue ; tele : la régie est ouverte sur la télé. */
export function creerRegie({ envoyer, vue, tele }) {
  let ici = null, onglet = 'jeu', choisir = false, motifs = false, vu = ''; const boite = document.createElement('div'); boite.className = 'regie-p'; boite.hidden = true; document.body.append(boite);
  const b = (g, i, t, v = '', cl = '', sur = '') => `<button class="b ${cl}" data-rg="${g}" ${v !== '' ? `data-v="${h(v)}"` : ''} ${sur ? `data-sur="${h(sur)}"` : ''}>${i ? ico(i) : ''}<span>${t}</span></button>`;
  const puces = (g, l, on) => `<div class="formules">${l.map(([v, t]) => `<button data-rg="${g}" data-v="${h(v)}" class="${String(on) === String(v) ? 'on' : ''}" aria-pressed="${String(on) === String(v)}">${t}</button>`).join('')}</div>`;
  const combien = k => enEquipe(k) ? `<span class="combien equipe">${ico('equipe')}En équipe seulement</span>` : `<span class="combien">${ico('solo')}Possible en solo</span>`;

  /** Le jeu de la soirée : le plateau télé, ou l'île. */
  const leJeu = a => choixJeu(a.jeu, a.tours, DUREES, (g, v, t, on) => `<button data-rg="${g}" data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${on}">${t}</button>`);
  /* ---------- La partie en cours ---------- */
  function jeu(V, a, r) {
    if (V.phase === 'salon') return `<p>La partie n’a pas commencé. Choisissez les épreuves et les réglages, puis lancez.</p>${leJeu(a)}<div class="menu">${V.eq.length > 1 ? b('partir', 'play', 'Lancer la partie', '', 'go') : '<p class="mj-aide">Il faut au moins deux équipes.</p>'}</div>`;
    if (V.phase === 'final') return `<div class="menu">${b('rejouer', 'undo', 'Refaire une partie, mêmes équipes', '', 'go')}${V.ile ? '' : `<button class="b" data-onglet="prog">${ico('plus')}<span>Jouer une épreuve de plus</span></button>`}</div>`;
    const ep = V.phase === 'intro' || V.phase === 'jeu';
    return `${V.il ? `<p class="ou">${ico('carte_ile')}<span><b>L’Île aux Couronnes</b> <small>${V.il.t ? `tour ${V.il.t} sur ${V.il.n}` : 'les règles'}</small></span></p>` : ''}${ep ? `<p class="ou">${ico(V.ep.k)}<span><b>${h(V.ep.nom)}</b>${V.ep.sur ? ` <small>${V.ile ? 'tour' : 'épreuve'} ${V.ep.no} sur ${V.ep.sur}</small>` : ''}</span></p>` : ''}<div class="menu">
      ${a.pause ? b('reprise', 'play', 'Reprendre la partie', '', 'go') : V.phase === 'suspense' ? '' : b('avance', 'next', V.phase === 'jeu' ? 'Avancer sans attendre' : V.phase === 'intro' ? 'Commencer tout de suite' : V.phase === 'ile' ? 'Avancer sans attendre' : 'Épreuve suivante', '', 'go')}
      ${!a.pause && V.phase === 'jeu' && r.q ? motifs ? `<div class="motifs"><p>Qu’est-ce qui ne va pas ? Elle ne reviendra plus, et une autre la remplace.</p>${NULLES.map(m => b('nulle', '', m, m)).join('')}</div>` : `<button class="b" data-motifs>${ico('nulle')}<span>Question ratée : la remplacer</span></button>` : ''}
      ${ep ? b('passer', 'skip', 'Passer cette épreuve', '', '', 'Touchez encore pour passer l’épreuve') : ''}
      ${a.pause ? '' : b('pause', 'timer', 'Faire une pause')}
      ${b('finir', 'trophy', 'Terminer et voir le podium', '', '', 'Touchez encore pour terminer la partie')}</div>
      <p class="mj-aide">${V.phase === 'jeu' ? '« Avancer sans attendre » arrête le temps en cours : on passe à l’étape suivante, sans donner de points.' : V.phase === 'ile' ? 'Une équipe traîne ? « Avancer sans attendre » choisit pour elle.' : 'Vous pouvez changer la suite dans « Épreuves », même en pleine partie.'}</p>`;
  }
  /* ---------- Les équipes ---------- */
  const equipes = (V, a, r) => `<ul class="r-eqs">${V.eq.map(e => `<li style="${teinte(e.c)}"><span class="tete">${mascotte(e)}</span><div><b>${h(e.n)}</b><small>${e.on ? pl(e.t, 'téléphone') : 'Téléphone éteint'}${a.chefId === e.id ? ', mène la partie' : ''}</small></div>${V.phase === 'salon' ? '' : `<span class="pm"><button data-rg="pt" data-v="${e.id}:-1" aria-label="Retirer un point à ${h(e.n)}">−</button><strong>${r.s[e.id] ?? '?'}</strong><button data-rg="pt" data-v="${e.id}:1" aria-label="Donner un point à ${h(e.n)}">+</button></span>`}<span class="r-act">${e.on && a.chefId !== e.id ? b('main', 'mj', 'Lui passer la régie', e.id, 'petit', 'Touchez encore pour lui passer la régie') : ''}${V.phase === 'jeu' ? b('punir', 'chut', 'Carton', e.id, 'petit', 'Touchez encore : 1 point en moins') : ''}${V.eq.length > 2 || V.phase === 'salon' ? b('suppr', 'trash', 'Retirer', e.id, 'petit', 'Touchez encore pour retirer l’équipe') : ''}</span></li>`).join('') || '<li class="vide">Aucune équipe pour l’instant.</li>'}</ul>${V.phase === 'salon' ? '' : `${V.phase === 'ile' ? '<p class="mj-aide">Les boutons − et + corrigent les pièces.</p>' : ''}${b('annuler', 'undo', 'Annuler les derniers points')}${r.apero ? `<h3>L’ardoise de l’apéro</h3>${ardoise(V.eq, r.ard, 'data-rg', r.shots)}` : ''}`}<p class="mj-aide">Si votre téléphone s’éteint, la régie passe toute seule à une autre équipe, et vous la retrouvez en revenant.</p>`;
  /* ---------- Le programme ---------- */
  function programme(V, a, r) {
    if (choisir) return `<button class="b" data-choisir="">${ico('undo')}<span>Retour au programme</span></button><button class="b go large hasard" data-rg="ajouter" data-v="?">${ico('de')}<span>Au hasard<small>Le jeu choisit une épreuve qui n’est pas encore au programme</small></span></button>${[[BLINDS, ['t_zik', 'Blind tests', 'Des extraits à reconnaître. Mélangez tout, ou choisissez un seul genre.']], ...Object.entries(MODES).map(([m, x]) => [Object.keys(EPREUVES).filter(k => mode(k) === m && !BLINDS.includes(k)), x])].map(([l, x]) => `<h3 class="mode-t">${ico(x[0])}${x[1]}</h3><div class="catalogue">${l.map(k => [k, EPREUVES[k]]).map(([k, e]) => `<button data-rg="ajouter" data-v="${k}" style="${teinte(e.coul)}">${ico(k)}<b>${h(e.nom)}</b><small>${e.court} ${combien(k)}</small></button>`).join('')}</div>`).join('')}`;
    const de = V.phase === 'salon' ? 0 : r.ri + 1, reste = r.prog.map((p, i) => [...p, i]).slice(de);
    return `${V.phase === 'salon' ? `<h3>Le jeu</h3>${leJeu(a)}<h3>${a.jeu === 'ile' ? 'Les épreuves qui peuvent sortir' : 'Une soirée toute prête'}</h3>${puces('formule', Object.entries(FORMULES).map(([k, f]) => [k, f.nom]), a.f)}<p class="formule-d">${a.f ? h(FORMULES[a.f].pour) : 'Votre programme, à votre goût.'} Environ ${a.dur}.</p>` : V.ile ? '<p class="formule-d">Les épreuves qui peuvent sortir. Chaque tour, une équipe en choisit une parmi trois.</p>' : `<p class="formule-d">${reste.length ? 'Ce qui reste à jouer :' : 'C’est la dernière épreuve. Vous pouvez en ajouter.'}</p>`}
      <ol class="prog">${reste.map(([k, n, i], j) => { const e = EPREUVES[k]; return `<li style="${teinte(e.coul)}"><span class="pastille">${ico(k)}</span><div><b>${h(e.nom)}</b>${badgeMode(MODES[mode(k)])}<small>${e.court} ${combien(k)}</small></div><span class="pas"><button data-rg="n" data-v="${i}:-1" aria-label="Moins">−</button><b>${n}</b><button data-rg="n" data-v="${i}:1" aria-label="Plus">+</button><small>${enMots(k, n)}${e.tour ? ' par équipe' : ''}</small></span><span class="ord"><button data-rg="monte" data-v="${i}" aria-label="Monter ${h(e.nom)}" ${j ? '' : 'disabled'}>${ico('up')}</button><button data-rg="desc" data-v="${i}" aria-label="Descendre ${h(e.nom)}" ${j < reste.length - 1 ? '' : 'disabled'}>${ico('down')}</button><button data-rg="oter" data-v="${i}" aria-label="Retirer ${h(e.nom)}">${ico('trash')}</button></span></li>`; }).join('')}</ol>
      <button class="b large go" data-choisir="1">${ico('plus')}<span>Ajouter une épreuve</span></button>${V.phase === 'salon' && reste.length ? b('vider', 'trash', 'Tout retirer et choisir moi-même', '', 'large') : ''}`;
  }
  /* ---------- Les réglages ---------- */
  function reglages(V, a, r) {
    const themes = o => `<div class="choixps">${Object.entries(o).map(([k, n]) => `<button data-rg="theme" data-v="${k}" class="choixp ${r.exclus.includes(k) ? '' : 'on'}" aria-pressed="${!r.exclus.includes(k)}">${n}</button>`).join('')}</div>`, ouiNon = (g, oui, non, on) => puces(g, [['1', oui], ['0', non]], on ? '1' : '0');
    return `<div class="reglages"><h3>Âge des joueurs</h3>${puces('pub', Object.entries(PUBLICS), a.pub)}<h3>Difficulté des questions</h3>${puces('dose', Object.entries(DOSES), a.dose)}<h3>Temps pour répondre</h3>${puces('rythme', [[1.5, 'Tranquille'], [1, 'Normal'], [.7, 'Rapide']], a.rythme)}
      ${a.voix ? `<h3>Voix du présentateur, sur la télé</h3>${puces('voix', a.voix[1], a.voix[0])}` : ''}<h3>Volume de la télé</h3><div class="r-vol"><button class="b petit" data-rg="vol" data-v="${Math.max(0, r.vol - .1).toFixed(2)}" aria-label="Moins fort">−</button><b>${r.muet ? 'Coupé' : Math.round(r.vol * 100) + ' %'}</b><button class="b petit" data-rg="vol" data-v="${Math.min(1, r.vol + .1).toFixed(2)}" aria-label="Plus fort">+</button>${b('son', r.muet ? 'son' : 'muet', r.muet ? 'Remettre le son' : 'Couper le son', '', 'petit')}</div>
      <h3>Musique d’attente</h3>${puces('mus', a.mus[1], a.mus[0])}<h3>Ambiance du plateau</h3>${puces('deco', Object.entries(FETES), r.deco)}<h3>Décor de la télé</h3>${puces('decor', Object.entries(DECORS), r.decor)}
      <h3>Mode apéro</h3>${puces('apero', Object.entries(NIVEAUX), r.apero)}<p class="mj-aide">${r.apero ? `${direNiveau(r.apero, r.shots)} Avec ou sans alcool, chacun boit ce qu’il veut.` : 'Après chaque épreuve, l’équipe gagnante distribue des gorgées depuis son téléphone.'}</p>${r.apero ? `<h3>Des shots en jeu</h3>${puces('shots', [['1', 'Oui'], ['', 'Non']], r.shots ? '1' : '')}` : ''}
      <h3>Duels entre équipes</h3>${ouiNon('defis', 'Un toutes les 30 minutes', 'Jamais', r.defis)}<h3>Emotes des mascottes</h3>${ouiNon('emotes', 'Oui', 'Non', r.emotes)}<h3>Fin de partie</h3>${ouiNon('suspense', 'Scores cachés avant la dernière épreuve', 'Scores toujours visibles', r.suspense)}
      <h3>Thèmes des questions</h3><p class="mj-aide">Touchez un thème pour le retirer.</p>${themes(THEMES)}<h3>Blind Test Musique</h3>${Object.entries(FAMILLES).map(([f, o]) => `<h4>${f}</h4>${themes(o)}`).join('')}<h3>Blind Test Écran</h3>${themes(ECRANS)}<h3>Questions déjà jouées</h3>${b('oublier', 'undo', 'Tout remettre en jeu', '', 'petit', 'Touchez encore pour tout remettre en jeu')}</div>`;
  }
  const sons = () => `<p class="mj-aide">Les bruitages sortent sur la télé.</p>${Object.entries(BOITE).map(([cat, l], i) => `<h3>${cat}</h3><div class="boite b${i}">${Object.entries(l).map(([k, [n, e, d]]) => `<button data-rg="bruit" data-v="${k}" style="--d:${d}s"><i>${e}</i><span>${n}</span></button>`).join('')}</div>`).join('')}${b('chut', 'chut', 'Couper le bruitage')}`;

  function dessiner() {
    const V = vue(), a = V?.auto, r = a?.r; if (!ici) return; if (ici === 'regie' && !r) return fermer();
    const seul = ici === 'code', o = seul ? 'code' : onglet, l = ONGLETS.filter(x => x[0] !== 'code' || !seul);
    const c = o === 'code' ? carteCode(V.code) : o === 'equipes' ? equipes(V, a, r) : o === 'prog' ? programme(V, a, r) : o === 'regler' ? reglages(V, a, r) : o === 'sons' ? sons() : jeu(V, a, r);
    const html = `<div class="voile" data-fermer><section class="volet r-volet" role="dialog" aria-modal="true" aria-label="${seul ? 'Code de la partie' : 'Régie'}"><header><h2>${seul ? 'Le code de la partie' : 'Régie'}</h2><button class="outil" data-fermer aria-label="Fermer">${ico('no')}</button></header>${seul ? '' : `<nav class="r-onglets">${l.map(([k, i, t]) => `<button data-onglet="${k}" class="${o === k ? 'on' : ''}" aria-pressed="${o === k}">${ico(i)}<span>${t}</span></button>`).join('')}</nav>`}<div class="fil">${c}</div></section></div>`;
    if (html === vu) return; vu = html; const y = boite.querySelector('.fil')?.scrollTop || 0, meme = boite.dataset.o === o + choisir; boite.dataset.o = o + choisir; boite.innerHTML = html; if (meme) boite.querySelector('.fil').scrollTop = y;
  }
  function ouvrir(quoi = 'regie', ong) { ici = quoi; if (ong) { onglet = ong; choisir = false; } else if (quoi === 'regie' && onglet === 'code') onglet = 'jeu'; motifs = false; vu = ''; boite.hidden = false; document.body.classList.add('regie-ouverte'); dessiner(); }
  function fermer() { ici = null; choisir = motifs = false; vu = ''; boite.hidden = true; boite.innerHTML = ''; document.body.classList.remove('regie-ouverte'); }
  const surs = {};
  boite.addEventListener('click', ev => {
    const x = ev.target.closest('[data-rg],[data-onglet],[data-choisir],[data-motifs],[data-fermer]'); if (!x || x.disabled) return; const d = x.dataset;
    if (d.fermer !== undefined) { if (x.classList.contains('voile') && ev.target !== x) return; return fermer(); }
    try { navigator.vibrate?.(20); } catch {}
    if (d.onglet) { onglet = d.onglet; choisir = motifs = false; return dessiner(); } if (d.choisir !== undefined) { choisir = !!d.choisir; return dessiner(); } if (d.motifs !== undefined) { motifs = true; return dessiner(); }
    if (d.sur) { const k = d.rg + (d.v || ''); if (Date.now() - (surs[k] || 0) > 3500) { surs[k] = Date.now(); return mel(d.sur); } surs[k] = 0; }
    const v = d.rg === 'ajouter' && d.v === '?' ? auHasard(vue().auto.r.prog.map(p => p[0])) : d.v; envoyer(d.rg, v); if (d.rg === 'ajouter') { choisir = false; mel(`${EPREUVES[v].nom} : ajoutée`); dessiner(); } if (d.rg === 'nulle') motifs = false; if (d.rg === 'bruit') { x.classList.remove('joue'); void x.offsetWidth; x.classList.add('joue'); }
    if (['reprise', 'avance', 'passer', 'pause', 'finir', 'partir', 'rejouer', 'main', 'nulle'].includes(d.rg)) fermer();
  });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && ici) { ev.stopPropagation(); fermer(); } });
  return { ouvrir, fermer, maj: dessiner, ouverte: () => !!ici };
}
