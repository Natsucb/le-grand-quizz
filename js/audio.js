// Pack de sons (Web Audio) + lecteur d'extraits pour les blind tests.
const NOMS = ['musique-accueil', 'musique-reflexion', 'musique-rafale', 'jingle', 'juste', 'faux', 'temps', 'tictac', 'roulement', 'revele', 'points', 'tap', 'connexion', 'fanfare', 'applaudissements', 'oooh', 'huees', 'hourra', 'trombone', 'badoumtss', 'criquets',
  'buzz-marimba', 'buzz-clochette', 'buzz-harpe', 'buzz-flute', 'buzz-goutte', 'buzz-coucou', 'buzz-bol', 'buzz-hibou', 'buzz-vache'];
export const BUZZERS = { marimba: 'Marimba', clochette: 'Clochettes', harpe: 'Harpe', flute: 'Flûte', goutte: 'Gouttes d’eau', coucou: 'Coucou', bol: 'Bol tibétain', hibou: 'Hibou' };
export const BOITE = { applaudissements: 'Applaudir', hourra: 'Hourra', oooh: 'Oooh', huees: 'Huées', trombone: 'Raté', badoumtss: 'Ba dum tss', criquets: 'Criquets', roulement: 'Roulement', fanfare: 'Fanfare', 'buzz-vache': 'Meuh' };
let ctx, maitre, fond, volume = 0.9, muet = false; const tampons = {}, enCours = {};
export const lecteur = new Audio(); lecteur.preload = 'auto';
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA';

let beni = false; // vrai quand le navigateur accepte aussi les extraits, après un premier geste
export function debloquer() {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    ctx = new (window.AudioContext || window.webkitAudioContext)(); maitre = ctx.createGain(); maitre.gain.value = muet ? 0 : volume; maitre.connect(ctx.destination);
    NOMS.forEach(charger);
  }
  if (!beni && (!lecteur.src || lecteur.src === SILENCE)) { lecteur.src = SILENCE; lecteur.play().then(() => { beni = true; }, () => {}); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export const pret = () => !!ctx && ctx.state === 'running' && beni;
export const bloque = () => { beni = false; lecteur.pause(); lecteur.src = SILENCE; };
function charger(n) { return tampons[n] = tampons[n] || fetch(new URL(`../sounds/${n}.mp3`, import.meta.url)).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(() => { delete tampons[n]; return null; }); }
export async function jouer(nom, { boucle = false, gain = 1 } = {}) {
  if (nom.startsWith('jingles/')) return jingle(nom);
  if (!ctx || !NOMS.includes(nom)) return; const jeton = {}; if (boucle) { arreter(nom); enCours[nom] = jeton; }
  const b = await charger(nom); if (!b || (boucle && enCours[nom] !== jeton)) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = boucle; g.gain.value = gain; s.connect(g).connect(maitre); s.start(); if (boucle) enCours[nom] = { s, g };
}
/* Chaque épreuve a son jingle (sounds/jingles). Un seul à la fois : il s'efface dès que l'épreuve commence. */
let enJingle = null;
async function jingle(nom) {
  if (!ctx) return; finJingle(); const j = enJingle = {}, b = await charger(nom); if (!b || enJingle !== j) return;
  const s = j.s = ctx.createBufferSource(), g = j.g = ctx.createGain(); s.buffer = b; g.gain.value = .9; s.connect(g).connect(maitre); s.start();
}
export function finJingle() { const j = enJingle; enJingle = null; if (j?.s) { j.g.gain.setTargetAtTime(0, ctx.currentTime, .15); j.s.stop(ctx.currentTime + .9); } }
export const preparer = k => { if (ctx && k) charger('jingles/' + k); };
/* Le choc du buzzer, fabriqué sur place pour partir sans délai : un coup grave et un petit claquement. */
export function choc() {
  if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), n = Math.floor(ctx.sampleRate * .05), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
  o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(48, t + .22); g.gain.setValueAtTime(.42, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(maitre); o.start(t); o.stop(t + .24);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; s.buffer = b; f.frequency.value = 1100; v.gain.value = .22; s.connect(f).connect(v).connect(maitre); s.start(t);
}
export function arreter(nom) { const x = enCours[nom]; delete enCours[nom]; if (x && x.s) { x.g.gain.setTargetAtTime(0, ctx.currentTime, .12); x.s.stop(ctx.currentTime + .6); } }
export function musique(nom, gain = .5) { if (fond === nom) return; if (fond) arreter(fond); fond = nom; if (nom) jouer(nom, { boucle: true, gain }); }
export function reglerVolume(v, m) { volume = v; muet = m; if (maitre) maitre.gain.value = m ? 0 : v; lecteur.volume = m ? 0 : v; lecteur.muted = m; }
export function extrait(cmd, url) {
  if (cmd === 'charger') { lecteur.pause(); if (url && lecteur.src !== url) { lecteur.src = url; lecteur.load(); } return Promise.resolve(); }
  if (cmd === 'jouer') { if (url && lecteur.src !== url) lecteur.src = url; return lecteur.play(); }
  if (cmd === 'debut') { try { lecteur.currentTime = 0; } catch {} return lecteur.play(); }
  lecteur.pause(); return Promise.resolve();
}

/* Les extraits de 30 s viennent des catalogues publics d'Apple (iTunes) et de Deezer. */
function jsonp(url, param) { return new Promise((ok, non) => { const n = 'lgqcb' + Math.random().toString(36).slice(2), s = document.createElement('script'); const fin = f => { clearTimeout(t); delete window[n]; s.remove(); f(); }; const t = setTimeout(() => fin(non), 7000); window[n] = d => fin(() => ok(d)); s.onerror = () => fin(non); s.src = `${url}&${param}=${n}`; document.head.append(s); }); }
const norme = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export async function sources(m) {
  const out = []; if (m.p) out.push(m.p);
  const deezer = async () => { if (!m.d) return; try { const r = await jsonp(`https://api.deezer.com/track/${m.d}?output=jsonp`, 'callback'); if (r && r.preview) out.push(r.preview); } catch {} };
  const itunes = async () => { try { const r = await jsonp(m.id ? `https://itunes.apple.com/lookup?id=${m.id}&country=fr` : `https://itunes.apple.com/search?term=${encodeURIComponent(m.t || m.w + ' ' + m.a)}&entity=song&country=fr&limit=8`, 'callback'); const l = (r.results || []).filter(x => x.previewUrl); const a = norme(m.a).split(' ')[0]; const x = m.id ? l[0] : l.find(x => norme(x.artistName).includes(a)) || (m.t ? l[0] : null); if (x) out.push(x.previewUrl); } catch {} };
  return { immediat: out[0], async suivant(essayes) { if (!essayes.dz) { essayes.dz = 1; const n = out.length; await deezer(); if (out.length > n) return out[out.length - 1]; } if (!essayes.it) { essayes.it = 1; const n = out.length; await itunes(); if (out.length > n) return out[out.length - 1]; } return null; } };
}
