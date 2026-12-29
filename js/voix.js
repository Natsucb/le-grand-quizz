// La voix du présentateur, sans maître du jeu : la télé lit les règles, les questions et les réponses.
// C'est la voix française déjà présente dans l'appareil (ordinateur, iPad, télé) : rien à télécharger, rien à payer.
import * as son from './audio.js';
const syn = window.speechSynthesis; let voix = null, tour = 0, garde = 0, ouverte = false;
export const MODES_VOIX = [['tout', 'Règles et questions'], ['regles', 'Règles et scores'], ['', 'Sans voix']];
/** La meilleure voix française de l'appareil : les voix naturelles d'abord, celles de France avant les autres. */
function choisir() {
  const l = (syn?.getVoices() || []).filter(v => /^fr([-_]|$)/i.test(v.lang)), note = v => (/natural|neural|premium|enhanced|améliorée|online/i.test(v.name) ? 8 : 0) + (/^fr[-_]fr/i.test(v.lang) ? 4 : 0) + (/google|siri|audrey|thomas|amélie|denise|henri/i.test(v.name) ? 2 : 0) - (/compact|eloquence|espeak|grand(ma|pa)|eddy|flo|reed|rocko|sandy|shelley/i.test(v.name) ? 6 : 0);
  voix = l.sort((a, b) => note(b) - note(a))[0] || null;
}
if (syn) { choisir(); syn.addEventListener?.('voiceschanged', choisir); }
export const existe = () => !!voix;
/** À appeler dans la foulée d'un geste : iPhone et iPad refusent la première phrase sans cela. */
export function debloquer() { if (!syn || ouverte) return; ouverte = !navigator.userActivation || navigator.userActivation.isActive; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'fr-FR'; syn.speak(u); } catch {} }
const ROMAINS = { I: 1, V: 5, X: 10 }, chiffre = r => [...r].reduce((n, c, i) => n + (ROMAINS[c] < (ROMAINS[r[i + 1]] || 0) ? -1 : 1) * ROMAINS[c], 0);
/** Ce qui s'écrit ne se lit pas toujours tel quel : « XIXe » devient « 19e », les emojis et les guillemets disparaissent. */
export const lisible = t => String(t ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/(\d)[\u202f\u00a0 ](?=\d{3}(?!\d))/g, '$1').replace(/[\u202f\u00a0]/g, ' ')
  .replace(/\b([IVX]+)(er|re|e|es)\b(?=\s|[.,;:!?)]|$)/g, (_, r, f) => chiffre(r) === 1 ? (f === 're' ? 'première' : 'premier') : chiffre(r) + 'e').replace(/(\p{L}{3,}) ([IVX]{2,})\b(?!['’])/gu, (x, a, r) => a + ' ' + chiffre(r)).replace(/(Louis|Henri|Charles|Philippe|Napoléon|Georges?|Henry|Édouard|Jacques) ([VX])\b/g, (_, a, r) => a + ' ' + chiffre(r))
  .replace(/\p{Lu}{5,}/gu, m => m[0] + m.slice(1).toLowerCase()).replace(/[«»“”"]/g, '').replace(/ [—–] /g, ', ').replace(/_{2,}|…{1}(?=\s*\?)/g, ' ').replace(/(\d) [-−–] (?=\d)/g, '$1 moins ').replace(/(\d) ?× ?(?=\d)/g, '$1 fois ').replace(/(\d) ?÷ ?(?=\d)/g, '$1 divisé par ').replace(/ & /g, ' et ').replace(/km\/h/g, 'kilomètres heure').replace(/km²/g, 'kilomètres carrés').replace(/\bm²/g, 'mètres carrés').replace(/n°/gi, 'numéro ').replace(/\s+([.,])/g, '$1').replace(/\s+/g, ' ').trim();
/** Le temps que prend une phrase, à peu près, en millisecondes. Chaque voix a son débit : allure se corrige à l'écoute. */
let allure = 1; export const temps = t => (350 + lisible(t).length * 66) * allure;
/** Une phrase trop longue s'arrête au milieu sur certains navigateurs : on la donne en morceaux. */
const couper = t => { const out = []; for (const p of t.match(/[^.!?;]+[.!?;]*\s*/g) || [t]) { if (out.length && (out[out.length - 1] + p).length < 170) out[out.length - 1] += p; else out.push(p); } return out.map(x => x.trim()).filter(x => /[\p{L}\d]/u.test(x)); };
export const parle = () => garde > Date.now();
/** Se tait tout de suite. */
export function taire() { tour++; if (!garde) return; garde = 0; try { syn.cancel(); } catch {} son.sousVoix(false); }
/** Lit une liste de phrases à la suite. attente : le silence avant de parler ; vite : pour les épreuves au chrono. */
export function dire(phrases, { attente = 0, vite = false } = {}) {
  taire(); const l = phrases.map(lisible); if (!voix || !son.niveau() || !l.some(Boolean)) return false;
  const moi = tour, file = l.flatMap(couper); let k = 0;
  // Si l'appareil ne dit jamais « j'ai fini », la partie continue quand même.
  garde = Date.now() + attente + 2500 + l.reduce((n, p) => n + temps(p), 0) * 1.7;
  const suite = () => {
    if (moi !== tour) return; if (k >= file.length) { garde = 0; son.sousVoix(false); return; }
    const t = file[k++], u = new SpeechSynthesisUtterance(t); u.voice = voix; u.lang = voix.lang; u.volume = son.niveau(); u.rate = vite ? 1.2 : 1.04; let fait = false, t0 = 0;
    const fin = ev => { if (fait) return; fait = true; clearTimeout(sec); if (ev?.type === 'end' && t0 && !vite && t.length > 25) allure = Math.min(1.8, Math.max(.6, allure * (.6 + .4 * (Date.now() - t0) / temps(t)))); suite(); }, sec = setTimeout(fin, temps(t) * 2.2 + 2500);
    u.onstart = () => { t0 = Date.now(); }; u.onend = fin; u.onerror = fin; dernier = u; syn.speak(u);
  };
  setTimeout(() => { if (moi !== tour) return; son.finJingle(); son.sousVoix(true); suite(); }, attente); return true;
}
let dernier = null; // gardée ici : sans cela, Chrome oublie parfois la phrase en cours et ne prévient pas de sa fin
