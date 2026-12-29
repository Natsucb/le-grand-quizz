// Écrans des équipes (téléphone, tablette) et écran TV.
import { habiller, fete, FETES } from './saison.js'; import { h, typo, ico, ico3, logo, decor, COULEURS, teinte, scene, resultats, bandeauParole, badgeMode, minuteur, battre, podium, classement, confettis, gerbe, garderEveille, mel, pl, devoilement, victoire, humeur, deEq, icoTheme, leverTitre, ralentir, karaoke, reglesTv, tableauDuel, axe } from './ui.js'; import { court } from './regles.js';
import { BUZZERS, buzzerAuHasard, emo, ouvrirSons, prendreSon, sonotheque } from './buzzers.js'; import { mascotte, LISTE_MASCOTTES, preparer, photo } from './mascottes.js'; import { vestiaire, essayer, vitrine, ouvrirVestiaire } from './vestiaire.js'; import { creerPlateau, capable3d, choix3d } from './plateau.js'; import { creerClient } from './net.js'; import { suggerer } from './accepter.js'; import { FORMULES, euros } from './epreuves.js'; import { DOSES, PUBLICS } from './contenu.js'; import { depot, PATIENCE } from './releve.js'; import * as son from './audio.js'; import { carteTactile, brancherCarte } from './pointeur.js'; import { EMOTES, agiter, auCoin, ouvrir as ouvrirEmotes, fermer as fermerEmotes } from './emotes.js'; import qrcode from '../vendor/qrcode.mjs';
const app = document.getElementById('app');
const AMPOULES = Array.from({ length: 18 }, (_, i) => { const a = i / 9 * Math.PI; return `<circle class="amp" style="--i:${i}" cx="${(200 + 165 * Math.cos(a)).toFixed(1)}" cy="${(262 + 72 * Math.sin(a)).toFixed(1)}" r="7"/>`; }).join('');
const image = (n, cl = '') => `<image class="${cl}" href="img/3d/${n}.webp" x="0" y="50" width="400" height="350"/>`;
/** Le buzzer du plateau : un socle, des ampoules, et le champignon qui coulisse dans la fente. qui : la mascotte de l'équipe qui a la parole, debout dessus. Le dessin sous les images sert si elles manquent. */
const champignon = (mot, qui = '') => `<svg viewBox="0 50 400 350" aria-hidden="true"><ellipse cx="200" cy="350" rx="198" ry="48" class="ombre-b"/><path d="M14 262v52a186 84 0 0 0 372 0v-52z" fill="var(--socleo)"/><ellipse cx="200" cy="262" rx="186" ry="84" fill="var(--socle)"/><ellipse cx="200" cy="260" rx="146" ry="62" fill="#16103A"/>${image('socle-or', 's-or')}${image('socle-blanc', 's-blanc')}${AMPOULES}<clipPath id="fente"><path d="M0-80H400V258H336A136 57 0 0 1 64 258H0z"/></clipPath><g clip-path="url(#fente)"><g class="champ"><path d="M73 170v110a127 54 0 0 0 254 0v-110z" fill="var(--capo)"/><path d="M73 170C73 64 327 64 327 170A127 54 0 0 1 73 170z" fill="var(--cap)"/>${['rouge', 'blanc', 'vert', 'gris'].map(c => image('dome-' + c, 'd-' + c)).join('')}<text x="200" y="190">${mot}</text></g></g>${qui ? `<image class="dessus" href="${photo(qui, 'parle').src}" ${photo(qui, 'parle').cle ? `data-p="${photo(qui, 'parle').cle}"` : ''} x="88" y="-44" width="224" height="252"/>` : ''}</svg>`;
/* L'éclair, l'onde et la secousse vivent hors de l'écran de jeu : ils survivent quand celui-ci est redessiné. */
function impact(x, y, zone) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !zone.animate) return;
  const pose = (cl, im, ms) => { const e = document.createElement('i'); e.className = cl; e.style.cssText = cl !== 'eclair' ? `left:${x}px;top:${y}px` : ''; document.body.append(e); e.animate(im, { duration: ms, easing: 'ease-out' }).finished.catch(() => {}).then(() => e.remove()); };
  pose('eclair', [{ opacity: .3 }, { opacity: 0 }], 340);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + Math.random() * .4, d = 120 + Math.random() * 130; pose('etin', [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .8 + 40}px) scale(.2)`, opacity: 0 }], 520 + Math.random() * 260); }
  pose('onde', [{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(11)', opacity: 0 }], 550);
  zone.animate([[0, 0], [-3, 5], [3, -2], [-1, 1], [0, 0]].map(([a, b]) => ({ transform: `translate(${a}px,${b}px)` })), 300);
}
// Une vue plus ancienne que la dernière affichée, ou envoyée par un appareil qui n'est plus le maître du jeu.
const perimee = (m, V) => !!V && ((m.mdt || 0) < (V.mdt || 0) || (m.mdt || 0) === (V.mdt || 0) && m.seq < V.seq);
const vibre = m => { try { navigator.vibrate?.(m); } catch {} };
const hasard = l => l[Math.floor(Math.random() * l.length)];
const lireId = () => { let c; try { c = localStorage.getItem('lgq-id'); if (!c) { c = Math.random().toString(36).slice(2, 12); localStorage.setItem('lgq-id', c); } } catch { c = Math.random().toString(36).slice(2, 12); } return c; };
const lirePrenom = () => { try { return localStorage.getItem('lgq-prenom') || ''; } catch { return ''; } };
const theme = c => { document.body.dataset.sc = c; document.body.style.cssText = teinte(c).replace('--eq:', '--sc:').replace('--eqt:', '--sct:'); };
const bandeau = net => `<div class="coupure" ${net.enLigne() ? 'hidden' : ''}>${ico('wifi')}<span>Connexion à la partie…</span></div>`;
/** Le maître du jeu a disparu pour de bon ? On dit comment continuer sur un autre appareil. */
const secourir = (net, V) => { const x = V && app.querySelector('.coupure:not([hidden]) span'); if (!x) return; const long = V.phase !== 'salon' && V.phase !== 'final' && net.silence() > PATIENCE, t = long ? `${V.auto ? 'La télé ne répond plus. Rouvrez-y le site et touchez «\u00a0Reprendre la partie\u00a0». Ou bien, sur un autre écran' : 'Le maître du jeu ne répond plus. Pour continuer sur un autre appareil'}\u00a0: ouvrez le site, touchez «\u00a0Changer d’appareil\u00a0» et entrez le code ${V.code}.` : 'Connexion à la partie…'; if (x.textContent !== t) x.textContent = t; };

/* ================= ÉQUIPE ================= */
export function ouvrirEquipe(code) {
  const cid = lireId(); let V = null, sig = '', brouillon = {}, edition = false, forme = null, choixEq = null, prenom = lirePrenom(), buzze = 0, appui = 0;
  son.alleger(); garderEveille();
  const net = creerClient(code, cid, { message: recu, etat: on => { const c = app.querySelector('.coupure'); if (c) c.hidden = on; if (on) net.envoyer({ t: 'salut', r: 'eq' }); } });
  const jeu = m => net.envoyer({ t: 'jeu', cle: V.cle, ...m });
  let monSon = ''; const moi = () => V && V.eq.find(e => e.id === V.moi);
  const garder = depot(code, () => net);
  function recu(m) {
    if (garder(m)) return; if (m.t === 'plein') return mel('Cette équipe a déjà dix téléphones');
    if (m.t !== 'vue' || perimee(m, V)) return; const avant = V; V = m; habiller(m.fe || ''); if (avant && (avant.phase !== V.phase || avant.cle !== V.cle)) fermerEmotes();
    const e = moi(), s = V.sc, a = avant?.eq.find(x => x.id === V.moi);
    if (e && a && V.phase === 'jeu' && avant.phase === 'jeu') { const p = e.s != null && a.s != null ? e.s - a.s : s.res?.length && !avant.sc?.res?.length ? s.res.filter(r => r.id === e.id).reduce((n, r) => n + r.p, 0) : 0; if (p) setTimeout(() => envol(p), 30); }
    if (s?.in?.k === 'buzz' && s.main === V.moi && avant?.sc?.main !== V.moi) vibre([80, 40, 160]);
    if (s?.in?.k === 'bilan' && avant?.sc?.in?.k !== 'bilan') vibre(s.in.juste ? [40, 30, 40] : 250);
    if (V.phase === 'final' && avant && avant.phase !== 'final' && e && classement(V.eq).find(x => x.id === e.id).rang === 1) confettis();
    if (avant?.sc?.in?.k === 'bac') { if (s?.in?.k !== 'bac') vider(); else if (fusionner(avant.sc.in, s.in) && !!avant.chrono === !!V.chrono && principalAbsent() === absent) { const t = app.querySelector('.minuteur'); if (t && V.chrono) { t.dataset.fin = V.chrono.fin; t.dataset.dur = V.chrono.dur; } sig = ''; return; } }
    absent = principalAbsent(); const n = JSON.stringify([V.auto && { ...V.auto, fil: 0 }, V.phase, V.cle, V.par, V.sc, V.moi, V.prin, V.qui, principalAbsent(), V.ep, V.voile, V.sus, V.defi, V.nd, V.phase === 'jeu' || V.phase === 'intro' ? [e?.n, e?.c] : V.eq]);
    if (n !== sig) { if (!avant || avant.cle !== V.cle) { buzze = 0; if (s?.in?.k !== 'bac') brouillon = {}; } if (!edition || V.phase !== 'salon') rendre(); sig = n; }
    else { const x = app.querySelector('.eq-score'); if (x && e) x.textContent = e.s ?? '?'; const t = app.querySelector('.minuteur'); if (!!t !== !!V.chrono) rendre(); else if (t) { t.dataset.fin = V.chrono.fin; t.dataset.dur = V.chrono.dur; } }
  }
  let absent = false; const principalAbsent = () => { const e = moi(); return !!e && !V.prin && !e.on; };
  // Un nouveau téléphone crée une équipe ou en rejoint une ; rejoindre donne un buzzer de plus.
  function accueilEquipe() {
    theme('bleu'); const x = choixEq && choixEq !== 'liste' && choixEq !== 'neuve' && V.eq.find(q => q.id === choixEq);
    if (x) { theme(x.c); return `<main class="tel forme">${logo('petit')}<h1>${h(x.n)}</h1><form data-f="rejoindre"><label for="prenom">Votre prénom <small>(facultatif, pour savoir qui a buzzé)</small></label><input id="prenom" name="p" maxlength="14" value="${h(prenom)}" autocomplete="off"><button class="b go enorme">${ico('ok')}<span>Rejoindre l’équipe</span></button><button type="button" class="b" data-vers="liste">Retour</button></form></main>`; }
    if (choixEq === 'liste') return `<main class="tel forme">${logo('petit')}<h1>Quelle est votre équipe ?</h1><div class="liste-eq">${V.eq.map(q => `<button data-vers="${q.id}" style="${teinte(q.c)}"><b>${h(q.n)}</b><small>${q.t ? pl(q.t, 'téléphone') : 'Aucun téléphone'}</small></button>`).join('')}</div><button class="b" data-vers="">Retour</button></main>`;
    return `<main class="tel forme">${logo('petit')}<h1>Bienvenue !</h1><div class="liste-eq"><button data-vers="neuve" class="neuve"><b>Créer une équipe</b><small>Le premier téléphone de l’équipe, à poser au milieu</small></button><button data-vers="liste" class="rejoint"><b>Rejoindre une équipe</b><small>Un buzzer de plus pour une équipe déjà inscrite</small></button></div><div class="troupe" aria-hidden="true">${V.eq.slice(0, 5).map((q, i) => mascotte(q, i % 2 ? 'parle' : 'joie')).join('')}</div></main>`;
  }
  const sonsPris = () => V.eq.filter(x => x.id !== V.moi).map(x => x.b).filter(b => b !== 'surprise');
  function formulaire() {
    if (!moi() && V.eq.length && choixEq !== 'neuve') return accueilEquipe();
    const e = moi(), pris = V.eq.filter(x => x.id !== V.moi).map(x => x.c), libres = Object.keys(COULEURS).filter(c => !pris.includes(c));
    forme = forme || { n: e?.n || '', c: e?.c || libres[0], a: e?.a || '', m: e?.m || hasard(LISTE_MASCOTTES.filter(m => !V.eq.some(x => x.m === m))), b: e?.b || buzzerAuHasard(V.eq.map(x => x.b)) }; if (pris.includes(forme.c)) forme.c = libres[0] || forme.c; const prises = V.eq.filter(x => x.id !== V.moi).map(x => x.m); if (prises.includes(forme.m)) forme.m = hasard(LISTE_MASCOTTES.filter(m => !prises.includes(m))); theme(forme.c);
    if (!e && V.eq.length >= 8) return `<main class="tel centre"><h1>Déjà huit équipes</h1><p>C’est le maximum, mais vous pouvez en rejoindre une.</p><button class="b go enorme" data-vers="liste">Rejoindre une équipe</button></main>`;
    if (loge === 'son') return `<main class="loge sono"><div class="ma-touche"><button type="button" class="buzzer" data-g="buzzer" data-v="r:" aria-label="Réécouter">${champignon('Buzz')}</button><p>${emo(forme.b)}<b>${BUZZERS[forme.b][0]}</b></p></div>${sonotheque(forme, sonsPris())}<button class="b go enorme" data-loge="">${ico('ok')}<span>C’est bon</span></button></main>`;
    if (loge) return `<main class="loge"><div class="ma-masc essai">${mascotte(forme, 'joie')}</div>${vestiaire(forme, prises)}<button class="b go enorme" data-loge="">${ico('ok')}<span>C’est bon</span></button></main>`;
    return `<main class="tel forme"><div class="ma-masc essai">${mascotte(forme, 'joie')}</div><button type="button" class="b habille" data-loge="1">${ico('edit')}<span>Choisir et habiller la mascotte</span></button><form data-f="moi"><label for="nom">Nom de l’équipe</label><input id="nom" name="n" maxlength="18" value="${h(forme.n)}" placeholder="Les Incollables" autocomplete="off" required>
    <fieldset><legend>Couleur</legend><div class="couleurs">${Object.entries(COULEURS).map(([k, c]) => `<button type="button" data-c="${k}" style="${teinte(k)}" class="${forme.c === k ? 'on' : ''}" ${pris.includes(k) ? 'disabled' : ''} aria-label="${c[0]}" aria-pressed="${forme.c === k}"></button>`).join('')}</div></fieldset>
    <fieldset><legend>Son du buzzer</legend><div class="mon-son"><button type="button" data-g="buzzer" data-v="r:" aria-label="Écouter : ${BUZZERS[forme.b][0]}">${emo(forme.b)}<b>${BUZZERS[forme.b][0]}</b>${ico('play')}</button><button type="button" class="b" data-loge="son">${ico('son')}<span>Changer</span></button></div></fieldset>
    <button class="b go enorme">${ico('ok')}<span>${e ? 'Enregistrer' : 'Rejoindre la partie'}</span></button></form>
    ${!e && V.eq.length ? '<button class="b" data-vers="">Retour</button>' : ''}</main>`;
  }
  function saisie(i) {
    const e = moi();
    switch (i.k) {
      case 'attente': return i.t ? `<p class="patience">${h(i.t)}</p>` : '';
      case 'bilan': return `<div class="bilan ${i.juste ? 'bon' : 'rate'}">${ico(i.juste ? 'ok' : 'no')}<span>${i.juste ? 'Bien joué !' : i.rien ? 'Trop tard !' : 'Raté !'}</span></div>`;
      case 'buzz': { const a = i.main && V.eq.find(x => x.id === i.main), moiMain = i.main === V.moi;
        return `<button class="buzzer ${moiMain ? 'main' : ''} ${i.hors ? 'hors' : ''}" data-buzz ${!i.ouvert || i.hors ? 'disabled' : ''} aria-label="Buzzer">${champignon(moiMain ? 'À vous !' : i.hors ? 'Raté' : a ? '' : 'Buzz', !moiMain && !i.hors && a ? a : '')}</button><p class="patience" role="status">${moiMain ? (V.qui ? `${h(V.qui)} a buzzé : une seule voix répond` : 'Une seule voix répond') : i.hors ? (V.ep?.k === 'indices' ? 'Raté ! Vous pourrez rebuzzer au prochain indice' : 'Vous ne pouvez plus répondre à celle-ci') : a ? `${h(a.n)} ${/^les /i.test(a.n) ? 'répondent' : 'répond'}${V.qui ? ` (${h(V.qui)})` : ''}` : 'Soyez les premiers'}</p>`; }
      case 'nombre': return i.fait != null ? `<div class="geant">${h(i.prix ? euros(i.fait) : i.fait.toLocaleString('fr-FR', { useGrouping: i.fait >= 10000 }))}</div><p class="patience">Réponse envoyée</p>` : `<form data-f="nombre" class="nombre ${i.prix ? 'prix' : ''}"><div><input name="v" type="text" inputmode="decimal" value="${h(brouillon.nombre || '')}" aria-label="Votre estimation" autocomplete="off" placeholder="?"><span>${h(i.unite)}</span></div>${i.prix ? `<p class="lu" data-lu>${lireEuros(brouillon.nombre)}</p>` : ''}<button class="b go enorme">${ico('ok')}<span>Valider</span></button></form>`;
      case 'case': return '<p class="patience">Touchez la case de votre choix</p>';
      case 'choix': return `<div class="choix ${i.mini ? 'mini' : ''} ${i.rangs ? 'abcd' : ''}">${i.l.map((x, j) => { const r = i.rangs ? i.rangs[j] : j; return `<button data-j="choix" data-s="${j}" class="t${r % 5}" ${i.dev ? `data-des="${i.dev[r]}"` : ''}>${i.rangs ? `<b>${'ABCD'[r]}</b>` : ''}<span>${typo(x)}</span></button>`; }).join('')}</div>`;
      case 'go': return `<button class="b ${i.doux ? 'large' : 'go enorme'}" data-j="go" data-s="go">${ico(i.doux ? 'skip' : 'timer')}<span>${h(i.l)}</span></button>`;
      case 'range': { const o = brouillon.ordre ||= []; return `<div class="choix range">${i.l.map((x, j) => `<button data-range="${j}" class="${o.includes(j) ? 'mis' : ''}"><b>${o.includes(j) ? o.indexOf(j) + 1 : ''}</b><span>${typo(x)}</span></button>`).join('')}</div><button class="b go enorme" data-ranger ${o.length < i.l.length ? 'disabled' : ''}>${ico('ok')}<span>Valider</span></button>`; }
      case 'cherche': return `<form data-f="cherche" class="cherche"><input name="r" data-banque="${i.b}" value="${h(brouillon.r || '')}" maxlength="80" placeholder="${i.b ? 'Quelques lettres suffisent' : 'Écrivez le mot'}" aria-label="Votre réponse" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"><div class="suggestions">${suggestions(i.b, brouillon.r)}</div><button class="b go enorme">${ico('ok')}<span>Valider</span></button></form>`;
      case 'juge': return `<div class="jury"><p class="etiq">${ico('ok')}<span>${i.interdits ? 'Surveillez' : i.lire && !i.rep ? 'Interrogez' : 'Vous jugez'} ${h(i.pour)}</span></p>${i.lire ? `<p class="a-lire">${typo(i.lire)}</p>` : ''}${i.rep ? `<div class="attendu"><small>${i.interdits ? 'Le mot à faire deviner' : 'La réponse attendue'}</small><strong>${typo(i.rep)}</strong>${i.note ? `<p>${typo(i.note)}</p>` : ''}</div>` : ''}${i.interdits ? `<ul class="interdits">${i.interdits.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}${i.aide ? `<p class="patience">${typo(i.aide)}</p>` : ''}${i.liste ? `<p class="patience">Touchez chaque bonne réponse citée</p><div class="reps">${i.liste.map((x, j) => `<button data-j="juge" data-s="${j}" class="${i.ok.includes(j) ? 'on' : ''}">${h(x)}</button>`).join('')}</div>` : ''}<div class="duo n${i.btns.length}">${i.btns.map(([v, t, k]) => `<button class="b ${k}" data-j="juge" data-s="${v}">${ico(k === 'go' ? 'next' : k)}<span>${h(t)}</span></button>`).join('')}</div></div>`;
      case 'stop': return `<button class="buzzer" data-buzz data-stop data-des="${i.t0}" disabled aria-label="Arrêter le chrono">${champignon('Stop')}</button><p class="patience">Appuyez une seule fois, au bon moment</p>`;
      case 'cible': return `${axe({ ...i.axe, secret: 1 }, 'equipe', V.eq)}<p class="aide-c"><b>${h(i.axe.t)}</b> : citez un seul exemple, celui que vous mettriez sur la zone rouge. Pas de chiffre, pas de « gauche » ni de « droite ».</p><button class="b go enorme" data-j="cache">${ico('ok')}<span>Mon exemple est donné</span></button>${i.autre ? `<button class="b" data-j="autre">${ico('next')}<span>Changer de thème</span></button>` : ''}`;
      case 'curseur': return `${axe({ ...i.axe, glisse: 1, pts: i.axe.pts.map(p => ({ ...p, x: brouillon.x != null ? brouillon.x * 100 : p.x })) }, 'equipe', V.eq)}<p class="patience">Faites glisser le curseur, puis validez</p><button class="b go enorme" data-poser-ici>${ico('ok')}<span>Valider</span></button>`;
      case 'coffre': { const c = brouillon.code ||= ['', '', '', '']; i.don.forEach((x, j) => { if (x !== '') c[j] = x; }); const vise = c.findIndex((x, j) => x === '' && i.don[j] === ''), plein = vise < 0, b = (v, t, cl = '') => `<button data-touche="${v}" class="${cl}">${t}</button>`;
        return `<div class="molettes">${c.map((x, j) => `<b class="${i.don[j] !== '' ? 'donne' : j === vise ? 'ici' : ''}">${x}</b>`).join('')}</div><p class="patience" data-verrou="${i.j}"></p><div class="pave" data-verrou-p="${i.j}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => b(n, n)).join('')}${b('x', ico('undo'), 'efface')}${b(0, 0)}<button data-touche="ok" class="ouvre" ${plein ? '' : 'disabled'} aria-label="Ouvrir le coffre">${ico('ok')}</button></div>`; }
      case 'lieu': return carteTactile(i, e, brouillon);
      case 'pret': return `<button class="b go enorme" data-j="partir">${ico('timer')}<span>Lancer les 60 secondes</span></button>`;
      case 'carte': return `<div class="carte ${i.k}"><small>${i.nb} ${i.nb > 1 ? 'trouvés' : 'trouvé'}</small><strong>${h(i.carte.mot)}</strong>${i.carte.non ? `<ul>${i.carte.non.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}</div><div class="duo"><button class="b" data-j="passe" data-n="${i.c}">${ico('skip')}<span>Passer</span></button><button class="b ok" data-j="trouve" data-n="${i.c}">${ico('ok')}<span>Trouvé !</span></button></div>`;
      case 'bac': { const f = feuille(i); return `<form data-f="bac" class="bac"><div class="lettre">${i.l}</div>${i.c.map((c, n) => `<label>${h(c)}<input name="b${n}" maxlength="40" value="${h(f.v[n])}" ${i.fait ? 'disabled' : ''} placeholder="${i.l}…" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="${n < i.c.length - 1 ? 'next' : 'done'}"></label>`).join('')}${i.fait ? `<p class="patience">Copie rendue !</p><button type="button" class="b" data-rouvre>${ico('edit')}<span>Changer une réponse</span></button>` : `<button class="b go enorme">${ico('ok')}<span>On a terminé !</span></button><p class="patience">${e.t > 1 ? 'Toute l’équipe écrit sur la même feuille. ' : ''}Tout ce qui est écrit compte, même sans valider.</p>`}</form>`; }
    } return '';
  }
  /* Le Petit Bac : tous les téléphones de l'équipe remplissent la même feuille. Ce qui vient d'être tapé ici passe avant ce qu'envoie le maître du jeu, le temps que ça lui arrive. */
  const feuille = i => { if (brouillon.bac?.l !== i.l) brouillon.bac = { l: i.l, v: i.c.map((_, j) => i.v?.[j] || ''), t: [] }; return brouillon.bac; };
  /** Les mots écrits par les autres arrivent sans redessiner la page : on ne perd ni le clavier ni l'endroit où on écrit. Renvoie faux s'il faut quand même tout redessiner. */
  function fusionner(av, i) {
    const f = feuille(i), form = app.querySelector('form.bac'); i.v.forEach((x, j) => { if (f.v[j] === x) f.t[j] = 0; else if (!(Date.now() - (f.t[j] || 0) < 1500)) { f.v[j] = x; const c = form?.elements['b' + j]; if (c && c.value !== x) c.value = x; } });
    return !!form && av.l === i.l && !!av.fait === !!i.fait;
  }
  const ecrits = {}; const dicter = j => { clearTimeout(ecrits[j]); delete ecrits[j]; const f = brouillon.bac; if (f) jeu({ k: 'bac', l: f.l, j: +j, x: f.v[j] }); }, vider = () => Object.keys(ecrits).forEach(dicter);
  const enNombre = t => parseFloat(String(t || '').replace(/[\s\u202f\u00a0]/g, '').replace(',', '.'));
  /** Le prix en train d'être tapé, écrit en clair : avec six zéros, on se trompe vite. */
  const lireEuros = t => { const v = enNombre(t); return Number.isFinite(v) && v >= 1000 ? euros(v) : ''; };
  const suggestions = (b, r) => b ? suggerer(b, r).map(x => `<button type="button" data-sugg="${h(x)}">${typo(x)}</button>`).join('') : '';
  /** Sans maître du jeu : lancer la partie, passer à la suite, faire une pause. */
  function commandes() {
    const a = V.auto; if (!a) return ''; const b = (k, t, i, cl = '', v = '') => `<button class="b ${cl}" data-auto="${k}" ${v !== '' ? `data-s="${h(v)}"` : ''}>${i ? ico(i) : ''}<span>${t}</span></button>`;
    const puces = (k, l, on) => `<div class="formules">${l.map(([v, t]) => `<button data-auto="${k}" data-s="${v}" class="${String(on) === String(v) ? 'on' : ''}" aria-pressed="${String(on) === String(v)}">${t}</button>`).join('')}</div>`;
    if (V.phase === 'salon') return !a.moi ? (V.prin ? `<p class="patience">${h(a.chef || 'La première équipe')} choisit la soirée et lance la partie</p>` : '') : `<section class="regie"><h2>C’est vous qui lancez la partie</h2><h3>La soirée</h3>${puces('formule', Object.entries(FORMULES).map(([k, f]) => [k, f.nom]), a.f)}<p>${a.f ? h(FORMULES[a.f].pour) : ''} <b>Environ ${a.dur}.</b></p><h3>Âge des joueurs</h3>${puces('pub', Object.entries(PUBLICS), a.pub)}<h3>Difficulté</h3>${puces('dose', Object.entries(DOSES), a.dose)}<h3>Temps pour répondre</h3>${puces('rythme', [[1.5, 'Tranquille'], [1, 'Normal'], [.7, 'Rapide']], a.rythme)}${a.voix ? `<h3>Voix du présentateur, sur la télé</h3>${puces('voix', a.voix[1], a.voix[0])}` : ''}${a.mus ? `<h3>Musique d’attente</h3>${puces('mus', a.mus[1], a.mus[0])}` : ''}${V.eq.length > 1 ? b('partir', 'Lancer la partie', 'play', 'go enorme') : '<p class="patience">Il faut au moins deux équipes</p>'}</section>`;
    if (V.phase === 'final') return a.moi ? b('rejouer', 'Refaire une partie', 'undo', 'go enorme') : '';
    if (!V.prin) return ''; const pret = a.prets?.includes(V.moi);
    return (a.n ? `<button class="b go enorme suite" data-auto="suite" ${pret ? 'disabled' : ''}>${ico(pret ? 'ok' : 'next')}<span>${pret ? 'On attend les autres équipes' : V.phase === 'intro' ? 'On est prêts' : 'On passe à la suite'}</span></button>` : '') + `<button class="pause-tel" data-auto="pause">${ico('timer')}<span>Pause</span></button>`;
  }
  const enPause = e => `<main class="tel centre"><div class="ma-masc">${mascotte(e, 'dodo')}</div><h1>Pause</h1><p class="patience">La partie reprend quand vous voulez.</p>${V.prin ? `<button class="b go enorme" data-auto="reprise">${ico('play')}<span>Reprendre</span></button>` : ''}${V.auto.moi ? `<button class="b" data-auto="passer">${ico('skip')}<span>Passer cette épreuve</span></button><button class="b" data-auto="finir" data-sur="Touchez encore pour terminer la partie">${ico('trophy')}<span>Terminer et voir les scores</span></button>${V.auto.voix ? `<button class="b" data-auto="voix" data-s="${V.auto.voix[0] ? '' : 'tout'}">${ico(V.auto.voix[0] ? 'muet' : 'son')}<span>${V.auto.voix[0] ? 'Couper la voix' : 'Remettre la voix'}</span></button>` : ''}${V.auto.partis.map(x => `<button class="b" data-auto="suppr" data-s="${x.id}" data-sur="Touchez encore pour retirer l’équipe">${ico('trash')}<span>Retirer ${h(x.n)} (téléphone éteint)</span></button>`).join('')}` : ''}</main>`;
  /** L'ambiance du téléphone suit le jeu : à vous, à un autre, buzzers ouverts, gagné, perdu. */
  function etat(e) {
    if (!e) return ''; if (V.phase === 'final') return classement(V.eq).find(x => x.id === e.id).rang === 1 ? 'gagne' : ''; if (V.phase !== 'jeu') return '';
    const s = V.sc, r = (s.res || []).filter(x => x.id === e.id); if (s.res?.length) return r.length ? r.reduce((n, x) => n + x.p, 0) > 0 ? 'gagne' : 'perdu' : '';
    if (s.main) return s.main === e.id ? 'a-moi' : 'a-eux'; if (s.in?.hors) return 'perdu'; if (s.in?.k === 'buzz' && s.in.ouvert) return 'ouvert'; return s.tour === e.id ? 'a-moi' : s.tour ? 'a-eux' : '';
  }
  let loge = '', charge = ''; const precharger = e => { const m = e.m + (e.a || ''); if (m === charge) return; charge = m; preparer(e); };
  /* Le duel : entre deux épreuves, depuis le téléphone principal, une équipe en défie une autre. */
  let defi = null; // le choix en cours : { a : l'équipe, p : la personne, j : le jeu }
  const reste = () => Math.max(0, V.defi.a - net.heureHote()), minutes = () => `Prochain duel dans ${Math.ceil(reste() / 60000)} min`;
  const boutonDefi = () => !V.defi ? '' : reste() ? `<p class="defi-attente">${ico('face')}<span data-minutes>${minutes()}</span></p>` : `<button class="b enorme defi" data-defi="ouvre">${ico('face')}<span>Duel<small>Volez 3 points à une équipe</small></span></button>`;
  function choixDefi() {
    const x = defi, o = V.defi, c = o.l.find(y => y.id === x.a), nom = i => V.eq.find(y => y.id === i); if (x.a && !c) x.a = null;
    return `<main class="tel choix-defi"><h1>Votre duel</h1><p class="patience">Une question, une personne par équipe. Si vous répondez juste avant l’autre, vous lui volez 3 points.</p>
      <h2>Qui défiez-vous ?</h2><div class="defi-eq">${o.l.map(y => { const e = nom(y.id); return `<button data-defi="a" data-s="${y.id}" class="${x.a === y.id ? 'on' : ''}" aria-pressed="${x.a === y.id}" style="${teinte(e.c)}" ${y.vide ? 'disabled' : ''}>${mascotte(e)}<b>${h(e.n)}</b>${y.vide ? '<small>rien à voler</small>' : ''}</button>`; }).join('')}</div>
      ${c?.p.length > 1 ? `<h2>Qui en face ?</h2><div class="formules">${['', ...c.p].map(p => `<button data-defi="p" data-s="${h(p)}" class="${(x.p || '') === p ? 'on' : ''}" aria-pressed="${(x.p || '') === p}">${p ? h(p) : 'Ils choisissent'}</button>`).join('')}</div>` : ''}
      <h2>À quel jeu ?</h2><div class="defi-jeux">${o.j.map(([k, n, t]) => `<button data-defi="j" data-s="${k}" class="${x.j === k ? 'on' : ''}" aria-pressed="${x.j === k}">${ico(k)}<span><b>${h(n)}</b><small>${h(t)}</small></span></button>`).join('')}</div>
      <div class="defi-bas"><button class="b" data-defi="ferme">Retour</button><button class="b go" data-defi="lance" ${x.a && x.j ? '' : 'disabled'}>${ico('face')}<span>${x.a && x.j ? 'Lancer le duel' : x.a ? 'Choisissez un jeu' : 'Choisissez une équipe'}</span></button></div></main>`;
  }
  function gesteDefi(k, v) {
    vibre(25); if (k === 'ouvre') { defi = {}; net.envoyer({ t: 'defi', k }); rendre(); return scrollTo(0, 0); } if (!defi) return;
    if (k === 'ferme') { defi = null; net.envoyer({ t: 'defi', k }); rendre(); return scrollTo(0, 0); }
    if (k === 'lance') { net.envoyer({ t: 'defi', k, v: defi.a, j: defi.j, p: defi.p || '' }); return; }
    if (k === 'a' && defi.a !== v) defi.p = ''; defi[k] = v; rendre();
  }
  setInterval(() => { const x = app.querySelector('[data-minutes]'); if (x && V?.defi) { if (!reste()) rendre(); else x.textContent = minutes(); } }, 5000);
  function rendre() {
    if (defi && (!V?.defi || reste())) defi = null;
    document.body.className = 'eq'; { const x = V && moi(), y = etat(x); if (y) document.body.classList.add(y); document.body.classList.toggle('attente', !!x && V.phase === 'salon'); if (x) { precharger(x); if (x.b !== monSon) { monSon = x.b; son.prevoir(monSon === 'surprise' ? [] : [monSon]); } } } const e = moi(); let c = '';
    if (!V) { theme('bleu'); c = `<main class="tel centre">${logo()}<p class="patience">Connexion à la partie ${h(code)}…</p><a class="lien" href="${location.pathname}">Changer de code</a></main>`; app.innerHTML = c; return; }
    if (!e || edition) { const y = scrollY, r = app.querySelector('.etagere'), o = r?.dataset.o, yr = r?.scrollTop; app.innerHTML = bandeau(net) + formulaire(); scrollTo(0, loge ? 0 : y); const r2 = app.querySelector('.etagere'); if (r2 && r2.dataset.o === o) r2.scrollTop = yr; if (loge) vitrine(app.querySelector('.essai'), forme); return; }
    theme(e.c); const tete = `<header class="eq-tete">${V.emo === 0 ? '<span class="tete">' + mascotte(e) + '</span>' : `<button type="button" class="tete" data-emote aria-label="Faire bouger votre mascotte">${mascotte(e)}<i>😜</i></button>`}<b>${h(e.n)}</b><strong class="eq-score">${e.s ?? '?'}</strong></header>${principalAbsent() ? `<button class="relais" data-r="${e.id}">${ico('tel')}<span>Téléphone principal absent. Répondre depuis celui-ci ?</span></button>` : ''}`;
    if (V.phase === 'salon') c = `<main class="tel centre inscrit"><div class="ma-masc">${mascotte(e, 'joie')}</div><h1>${V.prin ? 'Vous êtes inscrits !' : 'Buzzer prêt !'}</h1><p>${V.prin ? '' + (V.auto ? 'Gardez ce téléphone au milieu de l’équipe : il sert à buzzer et à répondre. Les questions s’affichent sur la télé.' : 'Posez ce téléphone au milieu de l’équipe : il sert de buzzer. Le maître du jeu lit les questions, vous répondez à voix haute.') : V.auto ? 'Votre téléphone sert à buzzer et à répondre pour l’équipe. Les questions s’affichent sur la télé.' : 'Votre téléphone sert de buzzer. Le maître du jeu lit les questions, vous répondez à voix haute.'}</p>${V.emo === 0 ? '' : '<p class="astuce-em">Touchez votre mascotte, en haut, pour la faire danser.</p>'}<p><b>Essayez votre buzzer :</b></p><button class="buzzer" data-essai aria-label="Tester le buzzer">${champignon('Buzz')}</button>${V.prin ? `<button class="b" data-edit>${ico('edit')}<span>Modifier l’équipe</span></button>` : `<button class="b" data-quitter>${ico('undo')}<span>Changer d’équipe</span></button>`}${commandes()}</main>`;
    if (V.phase === 'intro') { theme(V.ep.coul); document.body.classList.add('profond'); } if (V.phase === 'intro') c = `<main class="tel intro"><p class="etiq">Épreuve ${V.ep.no} sur ${V.ep.sur}</p><span class="grosse-ico">${ico3(V.ep.k)}</span><h1>${h(V.ep.nom)}</h1>${badgeMode(V.ep.mode)}<ul class="regles">${V.ep.regle.map(r => `<li>${r}</li>`).join('')}</ul>${commandes()}</main>`;
    if (V.phase === 'jeu') { const s = V.sc, seul = ['carte', 'bac', 'juge'].includes(s.in?.k); const seule = s.in?.k === 'attente' && !s.gril && !s.ech; c = `<main class="tel jeu ${s.in ? 'k-' + s.in.k : ''}">${V.beurre ? '<p class="beurre">Essai pour du beurre : les points ne comptent pas</p>' : ''}${minuteur(V.chrono)}${seule ? `<div class="ma-masc">${mascotte(e, humeur(V, e.id))}</div>` : ''}${seul ? '' : scene(s, V.prin || s.in?.k !== 'attente' ? 'equipe' : 'buzzer', V.eq)}${s.in ? saisie(s.in) : ''}${resultats(s.res, V.eq)}${commandes()}</main>`; }
    if (V.phase === 'scores' && V.voile) c = `<main class="tel centre"><div class="ma-masc">${mascotte(e, 'parle')}</div><h1>Scores cachés !</h1><p class="patience">${V.suiv ? 'Tout peut encore changer. On les dévoile après la dernière épreuve.' : 'La partie est finie. ' + (V.auto ? 'La télé va les dévoiler.' : 'Le maître du jeu va les dévoiler.')}</p>${V.suiv ? `<p class="patience">Dernière épreuve : ${h(V.suiv)}</p>` : ''}${boutonDefi()}${commandes()}</main>`;
    else if (V.phase === 'scores') { const r = classement(V.eq).find(x => x.id === e.id); c = `<main class="tel"><h1>${r.rang === 1 ? (V.eq.filter(x => x.s === e.s).length > 1 ? 'À égalité en tête !' : 'En tête !') : `${r.rang}e place`}</h1>${podium(V.eq, 'tel' + V.suiv + V.nd)}${V.suiv ? `<p class="patience">Prochaine épreuve : ${h(V.suiv).replace(/ ([?!:])/g, '\u00a0$1')}</p>` : ''}${boutonDefi()}${commandes()}</main>`; }
    if (V.phase === 'scores' && defi) c = choixDefi();
    if (V.phase === 'suspense') { const r = V.sus.l.find(x => x.id === e.id); c = `<main class="tel">${r ? `<p class="ma-place">Vous finissez ${r.rang}e</p>` : ''}${devoilement(V.sus, 'tel', e.id)}</main>`; }
    if (V.phase === 'final') { const r = classement(V.eq).find(x => x.id === e.id); c = `<main class="tel"><div class="ma-masc">${mascotte(e, r.rang === 1 ? 'joie' : 'calme', r.rang === 1)}</div><h1>${r.rang === 1 ? 'Victoire !' : `${r.rang}e place`}</h1>${podium(V.eq)}<p class="patience">Merci d’avoir joué au grand Quizz</p>${commandes()}</main>`; }
    if (V.auto?.pause) c = enPause(e); const ecrivait = document.activeElement?.name === 'r' ? document.activeElement.selectionStart : null, haut = V.phase === 'salon' || defi ? scrollY : 0;
    app.innerHTML = bandeau(net) + tete + (V.phase === 'jeu' && !V.auto?.pause ? bandeauParole(V.par, V.eq, V.moi) : '') + c; if (haut) scrollTo(0, haut); const champ = app.querySelector('.cherche input'); if (champ && (ecrivait !== null || !champ.value)) { champ.focus({ preventScroll: true }); if (ecrivait !== null) champ.setSelectionRange(ecrivait, ecrivait); } battre(net.heureHote()); devoilerChoix();
  }
  /** Les propositions du téléphone s'allument en même temps que celles de la télé. */
  const devoilerChoix = () => { verrou(); app.querySelectorAll('[data-des]').forEach(b => { const pas = +b.dataset.des > net.heureHote(); if (b.disabled !== pas) b.disabled = pas; if (!pas) b.removeAttribute('data-des'); }); };
  /** Le Coffre : après un mauvais code, le clavier se bloque quelques secondes. */
  function verrou() { const p = app.querySelector('[data-verrou]'); if (!p) return; const s = Math.ceil((+p.dataset.verrou - net.heureHote()) / 1000), t = s > 0 ? `Mauvais code ! Nouvel essai dans ${s} s` : 'Tapez les quatre chiffres'; if (p.textContent !== t) p.textContent = t; p.classList.toggle('faux', s > 0); app.querySelector('.pave').classList.toggle('bloque', s > 0); }
  /** Le Curseur : le doigt le fait glisser, et la télé suit. */
  let envoiC = 0, finC; function glisse(ev) {
    const l = app.querySelector('[data-glisse]'); if (!l) return; const r = l.getBoundingClientRect(), x = Math.min(1, Math.max(0, (ev.clientX - r.x) / r.width)); brouillon.x = +x.toFixed(4); l.querySelector('.aig').style.left = 100 * x + '%';
    const dire = () => { envoiC = Date.now(); if (V.sc?.in?.k === 'curseur') jeu({ k: 'curseur', x: brouillon.x }); }; clearTimeout(finC); if (Date.now() - envoiC > 120) dire(); else finC = setTimeout(dire, 120);
  }
  app.addEventListener('pointerdown', ev => { const l = ev.target.closest('[data-glisse]'); if (!l) return; ev.preventDefault(); l.setPointerCapture?.(ev.pointerId); vibre(15); glisse(ev); });
  app.addEventListener('pointermove', ev => { if (ev.target.closest('[data-glisse]') && (ev.buttons || ev.pointerType === 'touch')) glisse(ev); });
  function touche(v) {
    const c = brouillon.code, don = V.sc.in.don; if (V.sc.in.j > net.heureHote()) return; vibre(15);
    if (v === 'ok') { if (c.every(x => x !== '')) { jeu({ k: 'coffre', v: c.join('') }); brouillon.code = null; } return; }
    if (v === 'x') { const j = [3, 2, 1, 0].find(j => c[j] !== '' && don[j] === ''); if (j != null) c[j] = ''; } else { const j = c.findIndex(x => x === ''); if (j >= 0) c[j] = v; } rendre();
  }
  /** Les points gagnés ou perdus montent vers le score, en haut de l'écran. */
  function envol(p) {
    const x = app.querySelector('.eq-score'); if (!x || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const b = x.getBoundingClientRect(), d = document.createElement('div'); d.className = 'vol' + (p < 0 ? ' perte' : ''); if (p > 0) gerbe(); d.style.cssText = '--eq:#fff;--eqt:#16103A'; d.textContent = p > 0 ? '+' + p : '−' + -p; document.body.append(d);
    const r = d.getBoundingClientRect(); d.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .25 }, { transform: 'scale(1)', opacity: 1, offset: .55, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(${b.x + b.width / 2 - r.x - r.width / 2}px,${b.y + b.height / 2 - r.y - r.height / 2}px) scale(.25)`, opacity: .9 }], { duration: 1050 }).finished.catch(() => {}).then(() => { d.remove(); app.querySelector('.eq-score')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], 380); });
  }
  ['pointerup', 'touchend'].forEach(k => document.addEventListener(k, () => son.debloquer()));
  app.addEventListener('pointerdown', ev => { son.debloquer(); const b = ev.target.closest('[data-buzz],[data-essai]'); if (!b || b.disabled) return; ev.preventDefault(); buzzer(b, ev.clientX, ev.clientY); });
  for (const n of ['pointerup', 'pointercancel', 'keyup', 'blur']) addEventListener(n, relever);
  const enfoncer = () => { const t = app.querySelector('.ma-touche .buzzer'); if (!t) return; appui = Date.now(); t.classList.add('enfonce'); relever(); };
  function relever() { setTimeout(() => app.querySelector('.enfonce')?.classList.remove('enfonce'), Math.max(0, 160 - (Date.now() - appui))); }
  function buzzer(b, x, y) {
    if (b.classList.contains('enfonce')) return; const envoi = Date.now() - buzze >= 700; if (envoi) { buzze = Date.now(); const at = Math.round(net.heureHote()); if (b.dataset.stop !== undefined) jeu({ k: 'stop', at }); else net.envoyer({ t: 'buzz', at }); }
    if (x == null) { const r = b.getBoundingClientRect(); x = r.x + r.width / 2; y = r.y + r.height / 2; }
    appui = Date.now(); b.classList.add('enfonce'); son.choc(); vibre([25, 25, 50]); impact(x, y, app); if (!envoi) return;
    if (b.dataset.essai !== undefined && moi().b !== 'surprise') son.jouer('buzz-' + moi().b); }
  addEventListener('keydown', ev => { if ((ev.key === ' ' || ev.key === 'Enter') && !/INPUT|BUTTON/.test(ev.target.tagName) || (ev.key === ' ' || ev.key === 'Enter') && ev.target.closest?.('.buzzer')) { const b = app.querySelector('.buzzer:not(:disabled)'); if (b) { ev.preventDefault(); if (!ev.repeat) { son.debloquer(); buzzer(b); } } } });
  app.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.emote !== undefined) { vibre(20); ouvrirEmotes(moi(), k => { net.envoyer({ t: 'emote', k }); vibre(30); app.querySelectorAll('.eq-tete .masc, .ma-masc').forEach(x => agiter(x, k)); }); }
    else if (d.defi) gesteDefi(d.defi, d.s);
    else if (d.vers !== undefined) { choixEq = d.vers || null; rendre(); } else if (d.quitter !== undefined) { choixEq = 'liste'; net.envoyer({ t: 'quitter' }); }
    else if (d.c) { forme.n = app.querySelector('#nom').value; forme.c = d.c; rendre(); } else if (d.g === 'vest') { essayer(forme, d.v); rendre(); } else if (d.loge !== undefined) { if (d.loge) { forme.n = app.querySelector('#nom').value; if (d.loge === 'son') ouvrirSons(forme.b); else ouvrirVestiaire(); } loge = d.loge; rendre(); } else if (d.g === 'buzzer') { const n = prendreSon(forme, d.v, sonsPris()); if (d.v !== 'r:') rendre(); if (n) { son.chut(); son.jouer(n); if (loge) enfoncer(); } }
    else if (d.r) { net.envoyer({ t: 'rejoindre', reprend: d.r, p: prenom }); } else if (d.edit !== undefined) { edition = true; loge = ''; forme = null; rendre(); }
    else if (d.rouvre !== undefined) { vibre(30); jeu({ k: 'bac', l: V.sc.in?.l, rouvre: 1 }); }
    else if (d.auto) { if (d.sur && Date.now() - (surs[d.auto] || 0) > 3500) { surs[d.auto] = Date.now(); mel(d.sur); return; } vibre(30); net.envoyer({ t: 'auto', k: d.auto, v: d.s, n: V.auto?.n }); if (d.auto === 'suite') b.disabled = true; }
    else if (d.touche !== undefined) touche(d.touche); else if (d.poserIci !== undefined) { if (brouillon.x == null) return mel('Placez d’abord le curseur sur la ligne'); vibre(30); jeu({ k: 'curseur', x: brouillon.x, fini: 1 }); }
    else if (d.sugg !== undefined) { vibre(30); repondre(d.sugg); }
    else if (d.range !== undefined) { const o = brouillon.ordre ||= [], j = +d.range; o.includes(j) ? o.splice(o.indexOf(j)) : o.push(j); rendre(); } else if (d.ranger !== undefined) { vibre(30); jeu({ k: 'range', v: brouillon.ordre, n: V.sc.in.n }); }
    else if (d.j) { vibre(30); jeu({ k: d.j, v: d.s || +d.v || 0, c: d.n != null ? +d.n : undefined, n: V.sc.in?.n }); if (d.j === 'choix') { b.parentNode.classList.add('fait'); b.classList.add('sel'); } }
  });
  brancherCarte(app, () => V?.phase === 'jeu' && V.sc.in?.k === 'lieu' && !V.sc.in.fait ? brouillon : null, (p, fini) => { if (fini) vibre(30); jeu({ k: 'lieu', x: p.x, y: p.y, fini }); });
  const surs = {}, repondre = v => { v = String(v || '').trim(); if (!v) return; app.querySelector('.cherche input')?.blur(); jeu({ k: 'cherche', v, n: V.sc.in?.n }); };
  app.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || !/^b\d$/.test(ev.target.name || '')) return; ev.preventDefault(); const l = [...ev.target.form.querySelectorAll('input')], j = l.indexOf(ev.target); (l.slice(j + 1).find(x => !x.value.trim()) || l.find(x => !x.value.trim()) || { focus: () => ev.target.blur() }).focus(); }); // « Entrée » passe à la case vide suivante
  app.addEventListener('input', ev => { const n = ev.target.name; if (!n) return; if (n === 'v') { brouillon.nombre = ev.target.value; const l = app.querySelector('[data-lu]'); if (l) l.textContent = lireEuros(brouillon.nombre); } if (n === 'r') { brouillon.r = ev.target.value; app.querySelector('.suggestions').innerHTML = suggestions(ev.target.dataset.banque, brouillon.r); } if (/^b\d$/.test(n) && V.sc?.in?.k === 'bac') { const j = +n[1], f = feuille(V.sc.in); f.v[j] = ev.target.value; f.t[j] = Date.now(); clearTimeout(ecrits[j]); ecrits[j] = setTimeout(() => dicter(j), 180); } if (n === 'n' && forme) forme.n = ev.target.value; });
  app.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target.dataset.f;
    if (f === 'moi') { son.debloquer(); net.envoyer({ t: 'rejoindre', n: ev.target.n.value, c: forme.c, b: forme.b, m: forme.m, a: forme.a }); edition = false; sig = ''; }
    if (f === 'rejoindre') { son.debloquer(); prenom = ev.target.p.value.trim(); try { localStorage.setItem('lgq-prenom', prenom); } catch {} net.envoyer({ t: 'rejoindre', reprend: choixEq, p: prenom }); sig = ''; }
    if (f === 'nombre') { const v = enNombre(ev.target.v.value); if (Number.isFinite(v)) jeu({ k: 'nombre', v }); else mel('Entrez un nombre'); }
    if (f === 'cherche') repondre(ev.target.r.value);
    if (f === 'bac') { vider(); jeu({ k: 'bac', l: V.sc.in?.l, fini: 1 }); }
  });
  setInterval(() => { battre(net.heureHote()); devoilerChoix(); }, 200); setInterval(() => secourir(net, V), 1000); rendre();
}

/* ================= TV ================= */
const feuilleTele = document.querySelector('meta[name=tele]')?.content || 'css/tele.css';
/** ici : la partie tourne sur cette page même, sans maître du jeu ({ cid, creer }). */
export function ouvrirTv(code, ici) {
  const cid = ici ? ici.cid : 'tv' + Math.random().toString(36).slice(2, 10); let V = null, sig = '', url = null, plateau = creerPlateau(), studio = null; garderEveille(); son.debloquer();
  // Le plateau en 3D se charge pendant que le décor dessiné est déjà là, puis prend sa place. Au moindre souci, on garde ou on retrouve le décor dessiné.
  const plat = () => { const s = studio; studio = null; s?.detruire(); plateau = creerPlateau(); if (V) plateau.montrer(V, null, visuel()); rendre(); };
  const coller = () => { try { studio?.poser(app, chrono); } catch (e) { console.warn('Décor 3D arrêté', e); plat(); } };
  const en3d = () => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = feuilleTele; const pret = document.querySelector('link[data-tele]') ? null : new Promise((ok, non) => { l.dataset.tele = ''; l.onload = ok; l.onerror = non; document.head.append(l); }); return Promise.all([import('./studio.js'), pret]).then(([m]) => m.creerStudio({ tropLent: plat })).then(s => { plateau.retirer(); studio = plateau = s; fetes(); if (V) s.montrer(V, null, visuel()); rendre(); }).catch(e => { console.warn('Décor 3D impossible', e); if (!document.querySelector('.fond-tv')) plat(); }); };
  if (capable3d()) en3d();
  document.addEventListener('click', ev => { const d = ev.target.closest('.decor-tv'); if (!d) return; if (d.classList.contains('fetes')) return commande('deco'); if (studio) { choix3d('non'); plat(); } else { choix3d('oui'); en3d(); } });
  const fetes = () => { const f = V ? V.fe || '' : fete(); habiller(f); studio?.fetes(f); };
  const garder = depot(code, () => net), net = (ici ? ici.creer : o => creerClient(code, cid, o))({ etat: on => { const c = app.querySelector('.coupure'); if (c) c.hidden = on; if (on) { net.envoyer({ t: 'salut', r: 'tv' }); entend = null; } }, message(m) {
    if (garder(m)) return;
    if (m.t === 'oreille') { entend = null; return; } if (m.t === 'vol') return son.reglerVolume(m.v, !m.v); if (m.t === 'tic') return m.v ? son.jouer('tictac', { boucle: true, gain: .8 }) : son.arreter('tictac');
    if (m.t === 'silence') { son.musique(null); son.arreter('tictac'); son.finJingle(); son.extrait('stop'); return; }
    if (m.t === 'emote') { const e = V?.eq.find(x => x.id === m.id); if (e && EMOTES[m.k] && !V.auto?.pause && !plateau.emote(m.id, m.k)) auCoin(e, m.k); return; }
    if (m.t === 'glisse') { const i = app.querySelector('.axe:not(.vu) .aig'); if (i) i.style.left = m.x + '%'; return; }
    if (m.t === 'coucou') return plateau.coucou(m.id); if (m.t === 'son') return son.pret() ? son.jouer(m.n) : 0; if (m.t === 'fond') return son.musique(m.n);
    if (m.t === 'extrait') { if (m.cmd === 'charger' && !son.pret()) return; url = m.url; const p = son.extrait(m.cmd, m.url, m.o); p && p.catch && p.catch(e => { if (e.name === 'NotAllowedError') { url = null; son.bloque(); ecouter(); } else if (e.name !== 'AbortError') net.envoyer({ t: 'panne' }); }); return; }
    if (m.t !== 'vue' || perimee(m, V)) return; const av = V; V = m; fetes(); if (V.sc?.recap) V.sc.page = feuille(); if (V.vol !== undefined) son.reglerVolume(V.vol, !V.vol); if (V.phase !== 'intro') { son.finJingle(); leverTitre(null); } son.preparer(V.pre); son.prevoir(V.eq.map(e => e.b)); if (V.phase === 'final' && av && av.phase !== 'final') confettis(); try { plateau.montrer(V, av, visuel()); } catch (e) { if (!studio) throw e; console.warn('Décor 3D arrêté', e); plat(); }
    const n = JSON.stringify({ ...V, seq: 0, chrono: 0, vol: 0, fond: 0, eq: V.eq.map(e => ({ ...e, s: V.phase === 'jeu' ? 0 : e.s })) }); if (n !== sig) { sig = n; rendre(); } else { const t = app.querySelector('.minuteur'); if (!!t !== !!V.chrono) rendre(); else if (t) t.dataset.fin = V.chrono.fin; } regie();
  } });
  // La télé dit au maître du jeu si elle a le droit de jouer du son. Sinon, elle demande qu'on touche l'écran.
  let entend = null, redit = 0; const demande = document.createElement('p'); demande.className = 'son-tv'; demande.hidden = true; demande.innerHTML = `${ico('son')}<span>Touchez cet écran pour activer le son</span>`; document.body.append(demande);
  const ecouter = () => { const ok = son.pret(); demande.hidden = ok || !V || !!V.ici || /[?&]demo=/.test(location.search); if (ok !== entend || Date.now() - redit > 5000) { entend = ok; redit = Date.now(); net.envoyer({ t: 'oreille', ok }); } };
  // Sur iPad, toucher le fond de l'écran ne produit pas de « click », et seul le doigt qui se lève compte comme un geste.
  ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(k => document.addEventListener(k, () => { son.debloquer(); setTimeout(ecouter, 150); }));
  addEventListener('pagehide', () => net.envoyer({ t: 'oreille', ok: false, part: true }));
  /* Sans maître du jeu : le fil du temps en bas, et de quoi faire une pause à la souris ou au doigt. */
  let barre = null, sigR = ''; const commande = (k, v) => net.envoyer({ t: 'auto', k, v });
  function regie() {
    if (!V.auto || !ici) return; if (!barre) { barre = document.createElement('div'); barre.className = 'regie-tv'; document.body.append(barre); barre.addEventListener('click', ev => { const b = ev.target.closest('[data-auto]'); if (!b) return; if (b.dataset.auto === 'plein') return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); commande(b.dataset.auto, b.dataset.s); }); }
    const a = V.auto, n = JSON.stringify([V.phase, a, V.eq.length > 1, !!V.sc?.res]); if (n === sigR) return; sigR = n; const b = (k, i, t, cl = '') => `<button data-auto="${k}" class="${cl}" title="${t}" aria-label="${t}">${ico(i)}<span>${t}</span></button>`, court = V.phase === 'intro' ? 'Commencer' : 'Suite';
    barre.classList.toggle('en-pause', !!a.pause);
    barre.innerHTML = a.pause ? `<section><h1>Pause</h1><p>Touchez « Reprendre » sur un téléphone, ou ici.</p>${b('reprise', 'play', 'Reprendre', 'or')}${b('passer', 'skip', 'Passer cette épreuve')}${b('finir', 'trophy', 'Terminer et voir les scores')}</section>`
      : `${a.fil ? `<i class="mesure" style="animation-duration:${a.fil.dur}ms;animation-delay:${a.fil.fin - a.fil.dur - Date.now()}ms"></i>` : ''}<nav>${V.phase === 'salon' && V.eq.length > 1 ? b('partir', 'play', 'Lancer la partie', 'or') : ''}${V.phase === 'final' ? b('rejouer', 'undo', 'Refaire une partie', 'or') : ''}${a.n ? b('suite', 'next', court) : ''}${['intro', 'jeu', 'scores'].includes(V.phase) ? b('pause', 'timer', 'Pause') : ''}${document.documentElement.requestFullscreen ? b('plein', 'full', 'Plein écran') : ''}</nav>${a.prets?.length ? `<p class="prets">${a.prets.map(i => V.eq.find(e => e.id === i)).filter(Boolean).map(e => `<b style="${teinte(e.c)}" title="${h(e.n)}">${ico('ok')}</b>`).join('')}</p>` : ''}`;
  }
  const charge = {}; const precharger = l => { for (const u of [l].flat()) if (u && !charge[u]) { const i = charge[u] = new Image(); i.referrerPolicy = 'no-referrer'; i.src = u; } };
  // Quelque chose à regarder à l'écran : le plateau se fait petit et rien ne doit cacher l'image.
  // Tant que la réponse n'est pas tombée, ce qui se devine avec les yeux prend presque tout l'écran.
  const depres = () => { const x = V?.phase === 'jeu' && V.sc; return !!x && (x.page != null || !!(x.img || x.map || x.emo || x.mot || x.pile || x.axe || x.cof || x.bac) && !x.res?.length && !x.rep && !x.cart && !x.face?.fin); };
  // Rafale : le score d'abord, puis les réponses, page par page, sans rien toucher.
  const feuille = () => { const r = V?.phase === 'jeu' && V.sc?.recap, d = r ? net.heureHote() - r.t0 - 4500 : -1; return d < 0 ? undefined : 0; }; // d'abord le score, puis le retour sur les questions
  const visuel = () => { const x = V?.phase === 'jeu' && V.sc; return !!x && !!(x.page != null || V.auto && (x.q || x.ind || x.liste || x.puces) || x.ch || x.img || x.map || x.emo || x.mot || x.gril || x.disque || x.ech || x.kar || x.pile || x.axe || x.cof || x.bac || x.fatal && x.fatal.etape !== 'fin' || x.face?.grand && x.face.grand !== 'fin' || x.res?.length > 2); };
  /* Les paroles suivent le son joué ici ; si le son sort du maître du jeu, elles suivent l'heure du départ. */
  setInterval(() => { const k = V?.phase === 'jeu' && V.sc.kar; if (k?.on && !V.auto?.pause) karaoke(app, k, url && son.lecteur.src === url && (!son.lecteur.paused || son.lecteur.currentTime > 0) && !V.ici ? son.lecteur.currentTime : (net.heureHote() - k.t0) / 1000); }, 60);
  // Les propositions arrivent une par une : chacune a son heure, donnée par le maître du jeu.
  const duelPrepare = () => `<p class="suivante">${h(V.vise)} ${/^les /i.test(V.vise) ? 'préparent' : 'prépare'} <b>un duel…</b></p>`;
  const arrivees = () => V?.phase === 'jeu' && V.sc.dev ? V.sc.dev.filter(t => t <= net.heureHote()).length : undefined;
  function derouler() { if (V?.sc?.recap) { const f = feuille(); if (f !== V.sc.page) { V.sc.page = f; try { plateau.montrer(V, V, visuel()); } catch (e) { console.warn('Décor', e); } rendre(); } return; } const n = arrivees(); if (n === undefined || n === V.sc.vus) return; V.sc.vus = n; let neuf = false; app.querySelectorAll('.tuile.attend').forEach((x, i, l) => { if (V.sc.ch.length - l.length + i < n) { x.classList.remove('attend'); x.classList.add('neuve'); neuf = true; } }); if (neuf) coller(); }
  // Sans maître du jeu, le bas de l'écran dit qui juge, rappelle la réponse d'avant ou raconte l'anecdote.
  const bas = s => !(s.prec || V.auto && (s.anec || s.note)) ? '' : `${s.prec ? `<p class="prec ${s.prec[1] ? 'su' : 'rate'}">${ico(s.prec[1] ? 'ok' : 'no')}<span>C’était : <b>${typo(s.prec[0])}</b></span></p>` : ''}${V.auto && (s.note || s.anec) ? `<aside class="bas-tv"><p>${[s.note, s.anec].filter(Boolean).map(typo).join('<br>')}</p></aside>` : ''}`;
  const chrono = () => { const c = V?.phase === 'jeu' && V.chrono; if (!c) return null; const r = Math.max(0, c.fin - net.heureHote()); return { r: r / c.dur, s: r / 1000 }; };
  function rendre() {
    document.body.classList.add('tv'); document.body.classList.remove('accueil'); document.body.classList.toggle('de-pres', depres()); document.body.classList.toggle('sans-mj', !!V?.auto); let c = '';
    if (!V) { theme('bleu'); app.innerHTML = `<main class="tv-centre">${logo()}<p>Connexion à la partie ${h(code)}…</p><a class="lien" href="${location.pathname}">Changer de code</a></main>`; coller(); return; }
    theme(V.ep ? V.ep.coul : V.phase === 'salon' ? 'bleu' : 'nuit');
    if (V.phase === 'salon') { const q = qrcode(0, 'M'); q.addData(`${location.origin}${location.pathname}?c=${V.code}`); q.make(); c = `<main class="tv-salon"><div>${logo()}<p class="tv-attente">${V.eq.length ? (V.eq.length > 1 ? `${V.eq.length} équipes sont prêtes. Essayez vos buzzers !` : 'Une équipe est là. Qui ose la défier ?') : 'On attend les équipes…'}</p>${V.auto ? `<p class="tv-soiree">${V.auto.f ? `Au programme : <b>${FORMULES[V.auto.f].nom}</b>, environ ${V.auto.dur}. ` : ''}${V.eq.length > 1 && V.auto.chef ? `${h(V.auto.chef)} ${/^les /i.test(V.auto.chef) ? 'lancent' : 'lance'} la partie depuis son téléphone.`.replace(/(lancent.*)son/, '$1leur') : ''}</p>` : ''}</div><div class="tv-invite"><div class="qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><p>Scannez pour jouer, ou ouvrez<br>${h((location.host + location.pathname).replace(/\/$/, ''))}</p><p class="code">${V.code}</p></div></main>`; }
    if (V.phase === 'intro') c = `<main class="intro"><div class="tete-r"><p class="etiq">Épreuve ${V.ep.no} sur ${V.ep.sur}</p>${badgeMode(V.ep.mode)}</div><h1>${h(V.ep.nom)}</h1>${reglesTv(court(V.ep.k, !!V.auto), V.ep.regle)}</main>${leverTitre(V.ep)}`;
    if (V.phase === 'jeu') { V.sc.vus = arrivees(); precharger(V.sc.pre); const g = V.sc.main && V.eq.find(e => e.id === V.sc.main); c = `<main class="tv-jeu ${g ? 'a-main' : ''} ${visuel() ? 'visuelle' : ''} ${V.att ? 'att' : ''}"><header><span>${ico(V.ep.k)}${h(V.ep.nom)}</span></header>${bandeauParole(V.par, V.eq)}${V.sc.face && !V.sc.face.grand && !V.sc.face.fin ? tableauDuel(V.sc.face) : ''}<section class="tv-scene ${(V.sc.res?.length || V.sc.rep || V.sc.cart || V.sc.face?.fin) && V.sc.page == null ? 'rev' : ''}">${V.sc.th ? `<span class="fond-th">${ico(icoTheme(V.sc.th))}</span>` : ''}${scene(V.auto ? { ...V.sc, note: '' } : V.sc, 'tv', V.eq)}${V.sc.face?.fin ? tableauDuel(V.sc.face) : V.sc.page == null && !V.sc.bac ? resultats(V.sc.res, V.eq) : ''}</section>${bas(V.sc)}${minuteur(V.chrono)}${g ? `<div class="main-a" style="${teinte(g.c)}">${ico('buzz')}<span>${h(g.n)}${V.auto ? ` <small>${h(V.sc.jury || '')}</small>` : V.qui ? ` <small>${h(V.qui)}</small>` : ''}</span></div>` : ''}</main>`; }
    if (V.phase === 'suspense') c = `<main class="tv-podium">${devoilement(V.sus, 'tv')}</main>`;
    if (V.phase === 'scores' && V.voile) c = `<main class="tv-podium"><h1>Scores cachés !</h1><p class="suivante">${V.suiv ? 'Tout peut encore changer. On les dévoile après la dernière épreuve.' : 'La partie est finie. ' + (V.auto ? 'On les dévoile maintenant…' : 'Le maître du jeu va les dévoiler.')}</p>${V.vise ? duelPrepare() : V.suiv ? `<p class="suivante">Dernière épreuve : <b>${h(V.suiv)}</b></p>` : ''}</main>`;
    else if (V.phase === 'scores') c = `<main class="tv-podium"><h1>Classement</h1>${podium(V.eq, 'tv' + V.suiv + V.nd)}${V.vise ? duelPrepare() : V.suiv ? `<p class="suivante">Prochaine épreuve : <b>${h(V.suiv).replace(/ ([?!:])/g, '\u00a0$1')}</b></p>` : ''}</main>`;
    if (V.phase === 'final') { const w = classement(V.eq).filter(e => e.rang === 1); c = `<main class="tv-podium final"><h1>${w.length > 1 ? 'Égalité au sommet !' : `Victoire ${h(deEq(w[0].n))} !`}</h1>${victoire(V.eq)}</main>`; }
    if (V.phase === 'salon' && window.WebGL2RenderingContext) c += `<button class="decor-tv">${studio ? 'Passer au décor simple' : 'Passer au décor en 3D'}</button>`; if (V.phase === 'salon' && ici) c += `<button class="decor-tv fetes">Ambiance : ${FETES[V.fe || '']}</button>`;
    const av = lettres(); app.innerHTML = bandeau(net) + c; ralentir(); battre(net.heureHote()); coller(); ranger(av);
  }
  /* Lettres en vrac : à la réponse, chaque lettre glisse de sa place dans le désordre à sa place dans le mot. */
  const lettres = () => { const vu = {}, o = {}; app.querySelectorAll('.lettres>span').forEach(e => { const c = e.textContent, k = c + (vu[c] = (vu[c] || 0) + 1); o[k] = { e, x: e.offsetLeft, y: e.offsetTop }; }); return o; };
  const GLISSE = Array.from({ length: 13 }, (_, i) => Math.exp(-i * .45));
  function ranger(av) { if (!V?.sc?.range || !Object.keys(av).length || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const ap = lettres(); for (const k in ap) if (av[k]) ap[k].e.animate(GLISSE.map(f => ({ transform: `translate(${(av[k].x - ap[k].x) * f}px,${(av[k].y - ap[k].y) * f}px)` })), 1350); }
  son.lecteur.addEventListener('error', () => { if (url && son.lecteur.src === url) net.envoyer({ t: 'panne' }); });
  son.surButee(u => { if (url && u === url) net.envoyer({ t: 'butee', url }); });
  son.lecteur.addEventListener('ended', () => { if (url && son.lecteur.src === url) net.envoyer({ t: 'fini', url }); });
  setInterval(() => { battre(net.heureHote()); derouler(); }, 200); setInterval(() => { ecouter(); secourir(net, V); }, 1000); rendre();
}
