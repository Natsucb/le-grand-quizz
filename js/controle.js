// « Tout est prêt ? » : vérifie avant la soirée ce qui peut tomber en panne. Chaque essai passe par le même chemin que le jeu.
import { ico, h, pl, teinte, liste } from './ui.js'; import { creerClient } from './net.js'; import { BANQUES, melange } from './contenu.js'; import * as son from './audio.js';

let etats = {}, tour = 0, oreille = null; // oreille : null (pas essayé), 'joue', 'oui', 'non'
export const buzzers = new Set(); // téléphones dont on a déjà entendu le buzzer
const delai = (ms, f) => new Promise(ok => { const t = setTimeout(() => ok(false), ms); f(v => { clearTimeout(t); ok(v); }); });

/** Un faux téléphone rejoint la partie par internet : s'il reçoit une réponse du maître du jeu, les vrais le pourront aussi. */
const liaison = code => { let c; return delai(15000, ok => { c = creerClient(code, 'essai' + Math.random().toString(36).slice(2, 8), { message() {}, etat: on => on && ok(true) }); }).finally(() => c.fermer()); };
/** Vrai si le lecteur sait lire l'extrait. Certains appareils attendent un geste avant de charger : on vérifie alors que le fichier répond. */
const lisible = async url => {
  const a = new Audio(); a.preload = 'metadata'; a.muted = true;
  const v = await delai(5000, ok => { a.onloadedmetadata = () => ok('oui'); a.onerror = () => ok('non'); a.src = url; a.load(); }); a.onerror = null; a.removeAttribute('src'); a.load();
  if (v) return v === 'oui'; const stop = new AbortController();
  return delai(5000, ok => fetch(url, { mode: 'no-cors', signal: stop.signal }).then(() => ok(true), () => ok(false))).finally(() => stop.abort());
};
const extrait = async m => { const s = await son.sources(m), essais = {}; for (let u = s.immediat || await s.suivant(essais); u; u = await s.suivant(essais)) if (await lisible(u)) return true; return false; };
const image = x => { const essai = u => delai(8000, ok => { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = () => ok(true); i.onerror = () => ok(false); i.src = u; }); return essai(x.img).then(v => v || (/upload\.wiki.*\/thumb\//.test(x.img) ? essai(x.img.replace('upload.wiki', 'thumb.wiki')) : false)); };
const compter = l => Promise.all(l.map(p => p.catch(() => false))).then(r => r.filter(Boolean).length);

/** Lance les essais automatiques ; suite() redessine l'écran à chaque résultat. */
export function controler(code, suite) {
  const n = ++tour; etats = {}; oreille = null;
  const note = (k, p) => p.catch(() => false).then(v => { if (n === tour) { etats[k] = v; suite(); } });
  note('liaison', liaison(code));
  note('extraits', compter(melange([...BANQUES.btm, ...BANQUES.bte]).slice(0, 4).map(extrait)));
  note('images', compter(melange(BANQUES.images).slice(0, 4).map(image)));
}
export const ecouter = v => { oreille = v; };

const LIGNE = { ok: 'ok', non: 'no', faire: 'next', attente: 'timer', libre: 'eye' };
/** Le tableau de contrôle. d : { eq, salon, tv, ecran (une épreuve se joue sur la télé), sonTv, coupe (son à zéro) } */
export function tableau(d) {
  const l = [], ligne = (e, t, d, plus = '') => l.push({ e, t, d, plus }), e = etats, joues = d.eq.reduce((n, x) => n + x.tels.filter(c => buzzers.has(c)).length, 0), tels = d.eq.reduce((n, x) => n + x.tels.length, 0), perdus = d.eq.filter(x => x.cid && !x.on);
  if (e.liaison === undefined) ligne('attente', 'Connexion', 'Un téléphone d’essai rejoint la partie…');
  else if (e.liaison) ligne('ok', 'Connexion', 'Les téléphones peuvent rejoindre la partie.');
  else ligne('non', 'Connexion', 'Aucun téléphone ne peut joindre cet appareil. Vérifiez qu’il a internet, puis relancez. Sinon, essayez un autre Wi-Fi ou le partage de connexion d’un téléphone.');
  if (perdus.length) ligne('non', 'Équipes', `${liste(perdus.map(x => h(x.n)))} : téléphone hors ligne. Rallumez son écran ou rechargez la page dessus.`);
  else if (d.salon && d.eq.length < 2) ligne('faire', 'Équipes', d.eq.length ? 'Il manque au moins une équipe. Faites scanner le code.' : 'Faites scanner le code : il faut au moins deux équipes.');
  else if (d.salon && joues < tels) ligne('faire', 'Buzzers', `Demandez à chacun d’appuyer sur son buzzer. ${pl(joues, 'entendu')} sur ${tels}.`, `<div class="mj-ligne">${d.eq.filter(x => x.tels.length).map(x => { const n = x.tels.filter(c => buzzers.has(c)).length; return `<span class="puce-eq" style="${teinte(x.c)}">${h(x.n)} <b>${n === x.tels.length ? '✓' : `${n}/${x.tels.length}`}</b></span>`; }).join('')}</div>`);
  else ligne('ok', 'Buzzers', tels ? (d.salon ? `${pl(tels, 'buzzer entendu', 'buzzers entendus')}.` : `${pl(tels, 'téléphone connecté', 'téléphones connectés')}.`) : 'Pas de téléphone : les équipes lèvent la main.');
  const essayer = '<button class="b petit" data-g="ecoute" data-v="joue">Jouer un son</button>';
  if (d.coupe) ligne('non', 'Son', 'Le son est coupé dans le jeu. Remettez-le avec le bouton « Son » ou dans les réglages.');
  else if (d.sonTv && !d.tv) ligne('non', 'Son', 'Le son doit sortir sur la télé, mais aucune n’est connectée. Connectez-la, ou choisissez « Son sur cet appareil » dans les réglages.');
  else if (oreille === 'joue') ligne('faire', 'Son', 'L’avez-vous entendu, assez fort pour toute la pièce ?', '<div class="mj-ligne"><button class="b petit ok" data-g="ecoute" data-v="oui">Oui</button><button class="b petit" data-g="ecoute" data-v="non">Non</button></div>');
  else if (oreille === 'oui') ligne('ok', 'Son', 'Vous l’avez entendu.');
  else if (oreille === 'non') ligne('non', 'Son', d.sonTv ? 'Cliquez une fois sur l’écran de la télé, montez son volume, puis réessayez.' : 'Montez le volume, désactivez le mode silencieux et vérifiez si une enceinte Bluetooth est connectée. Puis réessayez.', essayer);
  else ligne('faire', 'Son', d.sonTv ? 'Il sortira sur la télé.' : 'Il sortira sur cet appareil.', essayer);
  const paquet = (k, t, bon, mal) => ligne(e[k] === undefined ? 'attente' : e[k] > 2 ? 'ok' : e[k] ? 'faire' : 'non', t, e[k] === undefined ? 'Essai en cours…' : e[k] === 4 ? bon : e[k] === 3 ? 'Presque tout se charge. Si un raté tombe pendant la partie, passez au suivant.' : e[k] ? `${e[k]} sur 4 seulement. Internet est peut-être lent : attendez une minute, puis relancez les essais.` : mal);
  paquet('extraits', 'Extraits musicaux', 'Les musiques des blind tests se chargent.', 'Aucune musique ne se charge. Vérifiez internet, puis relancez. Si rien ne change, retirez les blind tests et Le Juke-box du programme.');
  paquet('images', 'Photos', 'Les photos se chargent.', 'Aucune photo ne se charge. Vérifiez internet, puis relancez. Si rien ne change, retirez Arrêt sur image du programme.');
  if (d.tv) ligne('ok', 'Télé', 'Elle est connectée.');
  else if (d.ecran) ligne('non', 'Télé', 'Arrêt sur image est au programme et se joue sur une télé. Connectez-en une, ou retirez cette épreuve.');
  else ligne('libre', 'Télé', 'Aucune télé connectée. Vous pouvez jouer sans.');
  const nb = k => l.filter(x => x.e === k).length, etat = nb('non') ? 'non' : nb('faire') ? 'faire' : nb('attente') ? 'attente' : 'ok';
  const titre = { non: `${pl(nb('non'), 'problème')} à régler`, faire: nb('faire') > 1 ? `Encore ${nb('faire')} choses à faire` : 'Encore une chose à faire', attente: 'Vérification en cours…', ok: 'Tout est prêt, bonne partie !' }[etat];
  return `<p class="verdict v-${etat}" role="status">${ico(LIGNE[etat])}<span>${titre}</span></p><ul class="controle">${l.map(x => `<li class="v-${x.e}">${ico(LIGNE[x.e])}<div><b>${x.t}</b><p>${x.d}</p>${x.plus}</div></li>`).join('')}</ul><button class="b" data-g="verifier">${ico('undo')}<span>Relancer les essais</span></button>`;
}
