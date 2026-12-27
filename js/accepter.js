// Réponses écrites, quand personne n'est là pour juger : on accepte largement, et on suggère pour aller vite.
import { BANQUES } from './contenu.js';
export const net = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\b(\w)\.(?=\w\b)/g, '$1').replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/ (ii|iii|iv|v|vi|vii|viii|ix)$/, (x, r) => ' ' + (['ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'].indexOf(r) + 2));
const VIDES = new Set('le la les l un une des du de d the a an of et and en au aux'.split(' '));
const sens = s => { const l = net(s).split(' ').filter(Boolean), p = l.filter(x => !VIDES.has(x)); return p.length ? p : l; };
/** Nombre de fautes entre deux mots. */
function ecart(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length];
}
const proche = (a, b) => a === b || !/\d/.test(a + b) && ecart(a, b) <= (Math.min(a.length, b.length) < 5 ? 0 : Math.max(a.length, b.length) < 9 ? 1 : 2);
/** Vrai si la réponse donnée correspond à l'une des bonnes : une faute de frappe, un article en trop ou un nom de famille seul, ça passe. */
export function egal(dite, bonnes) {
  const a = sens(dite), ca = a.join(''); if (!ca) return false;
  return bonnes.filter(Boolean).some(x => {
    const b = sens(x), cb = b.join(''); if (proche(ca, cb)) return true;
    if (a.every(m => b.some(n => proche(m, n))) && ca.length >= 5) return true; // « Giscard », « Harry Potter »
    return b.every(m => a.some(n => proche(m, n))) && cb.length >= 4 && cb.length * 2 >= ca.length; // « Rocky III » pour « Rocky »
  });
}
/** Points d'une réponse musicale : 3 pour la chanson, 1 pour le titre ou l'artiste seul, sinon 0. */
export function memeMusique(dite, m) {
  const [t, a] = String(dite || '').split(' — '), titre = x => egal(x, [m.w, m.w.replace(/\s*[([].*$/, '')]), art = x => egal(x, [m.a, ...m.a.split(/ (?:&|feat\.?|et|x) |, /)]);
  if (a) return titre(t) && art(a) ? 3 : art(a) ? 1 : 0; if (titre(t)) return 3; return art(t) ? 1 : 0;
}
// Des marques qui ne sont pas dans le jeu : les suggestions ne disent pas lesquelles y sont.
const LEURRES = 'Lacoste;Fila;Asics;Converse;Vans;Decathlon;Fiat;Jeep;Lexus;Jaguar;Cupra;Alpine;Lancia;Harley-Davidson;Kawasaki;Samsung;Sony;Nokia;Philips;Asus;Lenovo;Acer;Dell;Logitech;Capcom;Konami;Disney+;Prime Video;Canal+;Molotov;Uber;Uber Eats;Bolt;BlaBlaCar;Leboncoin;Cdiscount;Fnac;Darty;Castorama;Conforama;Intermarché;Casino;Cora;Coca-Cola;Fanta;Orangina;Nespresso;Nutella;KFC;Quick;Subway;Domino’s Pizza;Haribo;Milka;Lego;Playmobil;Michelin;TotalEnergies;BP;Esso;EDF;Engie;SFR;Free;Bouygues Telecom;La Poste;FedEx;UPS;DHL;Visa;American Express;BNP Paribas;Crédit Agricole;La Banque postale;EasyJet;KLM;Airbus;Nasa;Unesco;Croix-Rouge;WWF;UEFA;Fifa;Chanel;Dior;Louis Vuitton;Gucci;Zara;H&M;Uniqlo;Sephora'.split(';');
const listes = {};
const uniques = l => { const vus = new Set(); return l.filter(x => { const k = net(x); return k && !vus.has(k) && vus.add(k); }); };
function reponses(k) {
  if (k === 'juke') k = 'btm'; if (k !== 'btm' && k !== 'logos') k = 'tout';
  return listes[k] ||= (k === 'btm' ? uniques([...BANQUES.btm.map(x => x.a), ...BANQUES.btm.map(x => `${x.w} — ${x.a}`)]) : k === 'logos' ? uniques([...BANQUES.logos.map(x => x.r), ...LEURRES]) : uniques([...BANQUES.bte.map(x => x.o), ...['images', 'emoji', 'repliques', 'indices', 'traduit'].flatMap(b => BANQUES[b].map(x => x.r))])).map(x => [x, net(x).split(' ')]);
}
/** Cinq réponses possibles pour ce qui est déjà écrit. */
export function suggerer(k, ecrit) {
  const l = net(ecrit).split(' ').filter(Boolean); if (!l.length || l.join('').length < 2) return [];
  const note = ([, m]) => m[0].startsWith(l[0]) ? 0 : VIDES.has(m[0]) && m[1]?.startsWith(l[0]) ? 0 : 1;
  return reponses(k).filter(([, m]) => l.every(x => m.some(y => y.startsWith(x)))).map(x => [x[0], note(x)]).sort((a, b) => a[1] - b[1] || a[0].length - b[0].length).slice(0, 5).map(x => x[0]);
}
