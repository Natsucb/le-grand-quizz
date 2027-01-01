// Le son du plateau (Web Audio) + le lecteur d'extraits pour les blind tests. Les fichiers viennent de tools/sons.py, tools/jingles.py et tools/buzzers.py.
import { BUZZERS, SURPRISES, tirerSurprise } from './buzzers.js';
const ESSENTIELS = ['tap', 'connexion', 'juste', 'faux', 'points', 'revele', 'temps', 'tictac', 'bip', 'depart', 'roulement', 'fanfare', 'bravo', 'applaudissements', 'oooh', 'hourra', 'trombone', 'jingle', 'souffle', 'western', 'tchin', 'des', 'hop', 'musique-reflexion', 'musique-rafale', 'musique-suspense', 'musique-finale'];
/* La boîte à bruitages du maître du jeu : nom, pictogramme, durée en secondes. */
export const BOITE = {
  'Le public': { applaudissements: ['Applaudir', '👏', 5.9], hourra: ['Hourra', '🙌', 4.9], rires: ['Rires', '😂', 4.9], oooh: ['Oooh', '😮', 3.6], choc: ['Le choc', '😱', 2.4], huees: ['Huées', '👎', 4.0], rythme: ['En rythme', '🤝', 6.7], confetti: ['Confettis', '🎉', 2.1] },
  'Pour rire': { trombone: ['Raté', '📉', 4.4], badoumtss: ['Ba dum tss', '🥁', 3.0], criquets: ['Criquets', '🦗', 4.7], scratch: ['Arrêt net', '💿', 1.2], boing: ['Boing', '🤸', 0.9], pouet: ['Pouet', '📯', 1.1], ronfle: ['Ronflement', '😴', 4.5], bebe: ['Ouin', '👶', 3.7] },
  'Suspense': { roulement: ['Roulement', '🪘', 3.2], coeur: ['Battements', '💓', 5.5], tadam: ['Tadaaam', '🎭', 4.7], compte: ['Décompte', '⏱️', 5.3], gong: ['Gong', '🔔', 4.3], marteau: ['Adjugé', '🔨', 2.1], sifflet: ['Arbitre', '🟨', 1.8], caisse: ['Jackpot', '💰', 1.8], magie: ['Magie', '✨', 2.5] },
  'En musique': { fanfare: ['Fanfare', '🎺', 6.4], bravo: ['Bravo', '🏅', 3.1], violon: ['Violon triste', '🎻', 6.3], slow: ['Slow', '🎷', 5.3], western: ['Western', '🤠', 4.9], corrida: ['Olé', '💃', 3.7], cirque: ['Cirque', '🎪', 4.4], jingle: ['Générique', '📺', 9.1] },
  'Les animaux': { 'buzz-vache': ['Meuh', '🐮', 1.7], coq: ['Cocorico', '🐓', 2.3], mouton: ['Bêêê', '🐑', 2.2], chat: ['Miaou', '🐱', 1.0], canard: ['Coin coin', '🦆', 2.6], loup: ['Au loup', '🐺', 4.9] }
};
/** Les musiques d'attente au choix, à l'accueil et aux classements : de vrais morceaux de Kevin MacLeod, préparés par tools/fonds.py, plus l'air du jeu. */
export const ATTENTES = { 'fond-bossa': 'Bossa nova', 'fond-piano': 'Piano-bar', 'fond-lounge': 'Lounge', 'fond-swing': 'Jazz swing', 'fond-hall': 'Hall d’hôtel', 'fond-ascenseur': 'Ascenseur', 'fond-guitare': 'Guitare au soleil', 'fond-veranda': 'Sous la véranda', 'fond-reve': 'Rêverie', 'fond-noel': 'Noël jazz', 'musique-accueil': 'L’air du jeu' };
const DOUCES = ['doux-pensif', 'doux-enquete']; // sous les logos et les photos qui se dévoilent
const BUZZ = Object.keys(BUZZERS).map(k => 'buzz-' + k), BRUITAGES = Object.values(BOITE).flatMap(Object.keys), NOMS = new Set([...ESSENTIELS, ...Object.keys(ATTENTES), ...DOUCES, ...BUZZ, ...BRUITAGES]);
// Les musiques tournent en rond : la reprise se fait à l'intérieur du fichier (durée exacte du motif), donc sans trou.
const BOUCLES = { 'musique-accueil': 64 * 60 / 122, 'musique-reflexion': 64 * 60 / 104, 'musique-rafale': 64 * 60 / 142, 'musique-suspense': 32 * 60 / 92, 'musique-finale': 15, tictac: 2,
  // les vrais morceaux partent de leur début, puis tournent sur un passage : [où il commence, combien il dure]
  'fond-hall': [21.6874, 104.9925], 'fond-bossa': [13.2354, 109.7220], 'fond-piano': [21.9196, 64.0093], 'fond-swing': [22.7556, 100.3894], 'fond-ascenseur': [25.4491, 93.6586], 'fond-guitare': [8.4521, 105.3836], 'fond-veranda': [25.2169, 103.7838], 'fond-lounge': [8.7307, 88.6154], 'fond-reve': [9.1951, 104.7288], 'fond-noel': [12.7245, 99.5556], 'doux-pensif': [19.9692, 69.6193], 'doux-enquete': [21.7339, 63.6320] }, GARDE = .06;
const FONDS = { 'musique-accueil': .34, 'musique-reflexion': .5, 'musique-rafale': .36, 'musique-suspense': .55, 'musique-finale': .5 }; for (const n in ATTENTES) FONDS[n] ||= .32; for (const n of DOUCES) FONDS[n] = .36;
let ctx, maitre, table, effets, musiques, sousTitre, oreille, fond, leger = false, volume = 0.9, muet = false; const tampons = {}, enCours = {};
export const lecteur = new Audio(); lecteur.preload = 'auto';
// Une demi-seconde de silence : iPhone et iPad ne savent pas lire un fichier plus court.
const SILENCE = 'data:audio/wav;base64,' + btoa('RIFF\xC4\x0F\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1F\0\0\x40\x1F\0\0\x01\0\x08\0data\xA0\x0F\0\0' + '\x80'.repeat(4000));

let beni = false, refus = false; // beni : un geste a ouvert le lecteur d'extraits. refus : le navigateur vient de refuser un extrait, il faut un nouveau geste.
export function debloquer() {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    // La table de mixage : les effets et la musique ont chacun leur piste, puis un compresseur évite que tout s'additionne trop fort.
    const pas = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    maitre = pas(muet ? 0 : volume); table = ctx.createDynamicsCompressor(); table.threshold.value = -14; table.knee.value = 12; table.ratio.value = 3; table.attack.value = .006; table.release.value = .22;
    effets = pas(.74); musiques = pas(1); sousTitre = pas(1); oreille = ctx.createAnalyser(); oreille.fftSize = 512; oreille.smoothingTimeConstant = .72; effets.connect(table); musiques.connect(sousTitre).connect(table); table.connect(oreille); table.connect(maitre).connect(ctx.destination);
    const suite = async l => { for (const n of l) await charger(n); }; suite(prevus); if (!leger) { suite(ESSENTIELS.slice(0, 11)); suite(ESSENTIELS.slice(11)).then(() => suite(BRUITAGES)); }
  }
  if (!beni && (!lecteur.src || lecteur.src === SILENCE)) { const geste = navigator.userActivation?.isActive; lecteur.src = SILENCE; lecteur.play().then(() => { beni = true; refus = false; }, e => { if (e.name === 'NotAllowedError') beni = false; }); if (geste) { beni = true; refus = false; } }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
/** Un téléphone de joueur n'a besoin que de son buzzer. */
export const alleger = () => { leger = true; };
/** Charge d'avance les buzzers des équipes présentes, pour qu'ils partent sans délai. Les autres se chargent quand on les essaie, et on oublie les plus anciens. */
let prevus = []; const essayes = [];
export function prevoir(l) { prevus = [...new Set(l.flatMap(b => b === 'surprise' ? SURPRISES : [b]))].map(b => 'buzz-' + b); if (ctx) prevus.forEach(charger); }
const retenir = n => { const i = essayes.indexOf(n); if (i >= 0) essayes.splice(i, 1); essayes.push(n); const vieux = essayes.length > 14 && essayes.find(x => !prevus.includes(x) && !BRUITAGES.includes(x) && x !== n); if (vieux) { essayes.splice(essayes.indexOf(vieux), 1); delete tampons[vieux]; } };
/* On n'attend pas que le silence se dise « lu » : certains iPad ne le confirment jamais, et la télé restait muette. */
export const pret = () => !!ctx && ctx.state === 'running' && !refus;
export const bloque = () => { beni = false; refus = true; lecteur.pause(); lecteur.src = SILENCE; };
function charger(n) { return tampons[n] = tampons[n] || fetch(new URL(`../sounds/${n}.mp3`, import.meta.url)).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(() => { delete tampons[n]; return null; }); }
/** Quand un effet passe, la musique se fait petite, puis revient. */
let creuxJusqua = 0;
function creuser(d, fond = .32) { const t = ctx.currentTime, g = musiques.gain; if (t + d < creuxJusqua) return; creuxJusqua = t + d; g.cancelScheduledValues(t); g.setTargetAtTime(fond, t, .05); g.setTargetAtTime(1, t + Math.max(.3, d * .7), .35); }
/* Les bonnes réponses qui s'enchaînent montent la gamme ; une erreur ou une pause remet à zéro. */
const GAMME = [0, 2, 4, 5, 7, 9, 12]; let serie = 0, dernier = 0;
const hauteur = nom => { if (nom === 'faux') serie = 0; if (nom === 'tap' || nom === 'points') return 1 + (Math.random() - .5) * .05; if (nom !== 'juste') return 1; const t = ctx.currentTime; serie = t - dernier < 12 ? serie + 1 : 0; dernier = t; return 2 ** (GAMME[Math.min(serie, 6)] / 12); };
const bruits = new Set();
// Un morceau entier pèse lourd : on n'en garde qu'un seul en mémoire.
export async function jouer(nom, { boucle = false, gain = 1 } = {}) {
  if (nom.startsWith('jingles/')) return jingle(nom); if (nom === 'chut') return chut(); if (nom === 'buzz-surprise') nom = 'buzz-' + tirerSurprise();
  if (!ctx || !NOMS.has(nom)) return; if (nom.startsWith('buzz-')) retenir(nom); if (ATTENTES[nom]) for (const n in ATTENTES) if (n !== nom) delete tampons[n]; const jeton = {}; if (boucle) { arreter(nom); enCours[nom] = jeton; }
  const b = await charger(nom); if (!b || (boucle && enCours[nom] !== jeton)) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = gain; s.connect(g).connect(boucle && nom !== 'tictac' ? musiques : effets);
  if (boucle) { s.loop = true; const [a, d] = [BOUCLES[nom]].flat().length > 1 ? BOUCLES[nom] : [0, BOUCLES[nom]]; s.loopStart = GARDE + a; s.loopEnd = GARDE + a + d; g.gain.value = 0; g.gain.setTargetAtTime(gain, ctx.currentTime, nom === 'tictac' ? .02 : .5); s.start(0, GARDE); enCours[nom] = { s, g }; return; }
  s.playbackRate.value = hauteur(nom); s.start(); if (nom !== 'tap') creuser(b.duration); const x = { s, g }; bruits.add(x); s.onended = () => bruits.delete(x);
}
/** Coupe tous les bruitages en cours, en douceur. */
export function chut() { bruits.forEach(({ s, g }) => { g.gain.setTargetAtTime(0, ctx.currentTime, .08); s.stop(ctx.currentTime + .5); }); }
/** Ce que l'on entend en ce moment, de 0 à 1 : { n : tout, b : les basses }. Le plateau de la télé bouge avec. */
let spectre; const entendu = { n: 0, b: 0, extrait: false };
export function energie() {
  entendu.extrait = !lecteur.paused && lecteur.src !== SILENCE; if (!ctx || ctx.state !== 'running' || muet) { entendu.n = entendu.b = 0; return entendu; }
  spectre ||= new Uint8Array(oreille.frequencyBinCount); oreille.getByteFrequencyData(spectre); let b = 0, n = 0; for (let i = 1; i < 90; i++) { n += spectre[i]; if (i < 4) b += spectre[i]; } entendu.n = Math.min(1, n / 89 / 165); entendu.b = Math.max(0, Math.min(1, (b / 3 - 110) / 125)); return entendu;
}
/* Chaque épreuve a son jingle (sounds/jingles). Un seul à la fois : il s'efface dès que l'épreuve commence. */
let enJingle = null; const nomJingle = k => k === 'face' ? 'western' : 'jingles/' + k; // Le Duel s'ouvre sur l'air de western de la boîte à sons
async function jingle(nom) {
  if (!ctx) return; finJingle(); const j = enJingle = {}, b = await charger(nomJingle(nom.slice(8))); if (!b || enJingle !== j) return;
  const s = j.s = ctx.createBufferSource(), g = j.g = ctx.createGain(); s.buffer = b; g.gain.value = .8; s.connect(g).connect(effets); s.start();
}
export function finJingle() { const j = enJingle; enJingle = null; if (j?.s) { j.g.gain.setTargetAtTime(0, ctx.currentTime, .15); j.s.stop(ctx.currentTime + .9); } }
export const preparer = k => { if (!ctx || !k) return; charger(nomJingle(k)); if (['logos', 'flou', 'images'].includes(k)) DOUCES.forEach(charger); };
/* Le choc du buzzer, fabriqué sur place pour partir sans délai : un coup grave et un petit claquement. */
export function choc() {
  if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), n = Math.floor(ctx.sampleRate * .05), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
  o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(48, t + .22); g.gain.setValueAtTime(.42, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(effets); o.start(t); o.stop(t + .24);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; s.buffer = b; f.frequency.value = 1100; v.gain.value = .22; s.connect(f).connect(v).connect(effets); s.start(t);
}
export function arreter(nom) { const x = enCours[nom]; delete enCours[nom]; if (x && x.s) { const d = nom === 'tictac' ? .05 : .28; x.g.gain.cancelScheduledValues(ctx.currentTime); x.g.gain.setTargetAtTime(0, ctx.currentTime, d); x.s.stop(ctx.currentTime + d * 6); } }
export function musique(nom, gain = FONDS[nom]) { if (fond === nom) return; if (fond) arreter(fond); fond = nom; if (nom) jouer(nom, { boucle: true, gain }); }
export function reglerVolume(v, m) { volume = v; muet = m; if (maitre) maitre.gain.setTargetAtTime(m ? 0 : v, ctx.currentTime, .03); lecteur.volume = (m ? 0 : v) * (discret ? .3 : 1); lecteur.muted = m; }
/** Le volume du jeu, de 0 à 1 : la voix du présentateur le suit. */
export const niveau = () => muet ? 0 : volume;
/* Quand la télé parle, la musique passe derrière. */
let discret = false; export const baissable = () => { const v = lecteur.volume; lecteur.volume = .5; const oui = lecteur.volume === .5; lecteur.volume = v; return oui; }; // iPhone et iPad ne laissent pas régler le volume d'un extrait
export function sousVoix(oui) { if (discret === oui) return; discret = oui; if (ctx) sousTitre.gain.setTargetAtTime(oui ? .28 : 1, ctx.currentTime, oui ? .08 : .4); lecteur.volume = niveau() * (oui ? .3 : 1); }
/* Un extrait peut s'arrêter tout seul à une seconde précise : c'est l'appareil qui joue le son qui coupe, sans attendre le réseau. */
let butee = 0, auBout = null; export const surButee = f => { auBout = f; };
setInterval(() => { if (butee && !lecteur.paused && lecteur.currentTime >= butee - .02) { butee = 0; lecteur.pause(); auBout?.(lecteur.src); } }, 30);
export function extrait(cmd, url, o) {
  if (cmd === 'charger') { butee = 0; lecteur.pause(); if (url && lecteur.src !== url) { lecteur.src = url; lecteur.load(); } return Promise.resolve(); }
  if (cmd === 'jouer') { if (url && lecteur.src !== url) { lecteur.src = url; butee = 0; } if (o) { butee = o.fin || 0; if (o.de != null && Math.abs(lecteur.currentTime - o.de) > .05) try { lecteur.currentTime = o.de; } catch {} } return lecteur.play(); }
  if (cmd === 'debut') { try { lecteur.currentTime = 0; } catch {} return lecteur.play(); }
  lecteur.pause(); return Promise.resolve();
}

/* Les extraits de 30 s viennent des catalogues publics d'Apple (iTunes) et de Deezer. */
function jsonp(url, param, patience = 7000) { return new Promise((ok, non) => { const n = 'lgqcb' + Math.random().toString(36).slice(2), s = document.createElement('script'); const fin = f => { clearTimeout(t); delete window[n]; s.remove(); f(); }; const t = setTimeout(() => fin(non), patience); window[n] = d => fin(() => ok(d)); s.onerror = () => fin(non); s.src = `${url}&${param}=${n}`; document.head.append(s); }); }
const norme = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/* m.d : l'extrait de Deezer ; m.id : celui du catalogue français d'Apple, pour les titres que Deezer n'ouvre pas en France. L'adresse d'un extrait Deezer ne vaut qu'un quart d'heure : on la garde huit minutes. Service très demandé ou réseau qui hoquette : on insiste un peu avant de renoncer. */
const adresses = new Map();
async function adresse(m, neuve) {
  const d = m.d || 'a' + m.id, v = adresses.get(d); if (v && !neuve && Date.now() - v.t < 480000) return v.u;
  for (let e = 0; e < 3; e++) {
    let r = null; try { r = await jsonp(m.d ? `https://api.deezer.com/track/${m.d}?output=jsonp` : `https://itunes.apple.com/lookup?id=${m.id}&country=fr`, 'callback', 4000); } catch {}
    if (r?.results) r = { preview: r.results[0]?.previewUrl }; else if (r && !r.preview && !m.cut) r.preview = r.alternative?.preview; // Deezer propose parfois la même chanson dans une autre édition : bon pour un blind test, pas pour des paroles calées
    if (r?.preview) { adresses.set(d, { u: r.preview, t: Date.now() }); return r.preview; } if (r && r.error?.code !== 4) return null; // la chanson existe mais son extrait n'est pas ouvert ici
    await new Promise(f => setTimeout(f, 600 * (e + 1)));
  }
  return null;
}
/** Vrai si l'extrait répond, ici et maintenant. Sert à ne proposer que des chansons qui marchent. */
export const ecoutable = async m => !!await adresse(m);
export async function sources(m) {
  const out = []; if (m.p) out.push(m.p);
  const deezer = async neuve => { if (!m.d && !m.cut) return; const u = await adresse(m, neuve); if (u) out.push(u); };
  const itunes = async () => { if (m.cut) return; /* une chanson à compléter est calée sur un extrait précis, et lui seul */ try { const r = await jsonp(m.id ? `https://itunes.apple.com/lookup?id=${m.id}&country=fr` : `https://itunes.apple.com/search?term=${encodeURIComponent(m.t || m.w + ' ' + m.a)}&entity=song&country=fr&limit=8`, 'callback'); const l = (r.results || []).filter(x => x.previewUrl); const a = norme(m.a).split(' ')[0]; const x = m.id ? l[0] : l.find(x => norme(x.artistName).includes(a)) || (m.t ? l[0] : null); if (x) out.push(x.previewUrl); } catch {} };
  return { immediat: out[0], async suivant(essayes) { if (!essayes.dz) { essayes.dz = 1; const n = out.length; await deezer(); if (out.length > n) return out[out.length - 1]; } if (m.cut && !essayes.dz2) { essayes.dz2 = 1; const n = out.length; await deezer(true); if (out.length > n) return out[out.length - 1]; } if (!essayes.it) { essayes.it = 1; const n = out.length; await itunes(); if (out.length > n) return out[out.length - 1]; } return null; } };
}
