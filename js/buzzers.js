// Les sons de buzzer : la liste, et l'écran pour choisir le sien (le même sur le téléphone d'une équipe et sur l'iPad du maître du jeu). Les fichiers viennent de tools/buzzers.py.
import { ico } from './icones.js';
export const RAYONS = {
  doux: ['Doux', { marimba: ['Marimba', '🎶'], clochette: ['Clochettes', '🔔'], harpe: ['Harpe', '🪽'], flute: ['Flûte', '🍃'], goutte: ['Gouttes d’eau', '💧'], bol: ['Bol tibétain', '🧘'], boite: ['Boîte à musique', '🩰'], piano: ['Piano', '🎹'], ukulele: ['Ukulélé', '🌴'], kalimba: ['Kalimba', '🌅'], carillon: ['Carillon', '🎐'], oiseau: ['Oiseau', '🐦'], miracle: ['Miracle', '😇'] }],
  rigolos: ['Rigolos', { pouet: ['Pouet pouet', '🤡'], prout: ['Prout', '💨'], rot: ['Rot', '🍺'], canardbain: ['Canard de bain', '🛁'], boing: ['Boing', '🤸'], coulisse: ['Sifflet à coulisse', '🎢'], trombone: ['Trombone triste', '😞'], kazoo: ['Kazoo', '🥳'], chasse: ['Chasse d’eau', '🚽'], glouglou: ['Glouglou', '🍼'], rire: ['Gros rire', '😂'], baiser: ['Bisous', '💋'], accordeon: ['Accordéon', '🪗'], patatras: ['Patatras', '🍽️'] }],
  klaxons: ['Klaxons', { klaxon: ['Klaxon', '🚗'], bouchon: ['Embouteillage', '🚦'], camion: ['Camion', '🚛'], cucaracha: ['Cucaracha', '🌮'], tacot: ['Vieux tacot', '🎩'], velo: ['Vélo', '🚲'], train: ['Train à vapeur', '🚂'], paquebot: ['Paquebot', '🚢'], pompiers: ['Pompiers', '🚒'], derapage: ['Dérapage', '🛞'], demarrage: ['Démarrage', '🔑'] }],
  animaux: ['Animaux', { vache: ['Vache', '🐮'], coq: ['Coq', '🐓'], poule: ['Poule', '🐔'], mouton: ['Mouton', '🐑'], chat: ['Chat', '🐱'], chien: ['Chien', '🐶'], cheval: ['Cheval', '🐴'], cochon: ['Cochon', '🐷'], singe: ['Singe', '🐵'], canard: ['Canards', '🦆'], grenouille: ['Grenouille', '🐸'], lion: ['Fauve', '🦁'], mouette: ['Mouette', '🏖️'], coucou: ['Coucou', '🕰️'], hibou: ['Hibou', '🦉'] }],
  penibles: ['Casse-oreilles', { reveil: ['Réveil', '⏰'], bipbip: ['Bip bip', '📟'], sirene: ['Sirène', '🚨'], sifflet: ['Arbitre', '🟨'], perceuse: ['Perceuse', '🛠️'], bebe: ['Bébé qui pleure', '👶'], moustique: ['Moustique', '🦟'], vuvuzela: ['Vuvuzela', '⚽'], cri: ['Cri', '😱'], telephone: ['Téléphone', '☎️'], larsen: ['Larsen', '🎤'], cornemuse: ['Cornemuse', '🏴󠁧󠁢󠁳󠁣󠁴󠁿'] }],
  plateau: ['Jeu télé', { buzzer: ['Gros buzzer', '🔴'], dingdong: ['Ding dong', '🚪'], comptoir: ['Sonnette d’hôtel', '🛎️'], gong: ['Gong', '🥢'], tadam: ['Tadam', '🎺'], guitare: ['Guitare électrique', '🎸'], batterie: ['Batterie', '🥁'], platine: ['Platine de DJ', '🎧'], tonnerre: ['Tonnerre', '⛈️'], piece: ['Pièce d’or', '🪙'], niveau: ['Niveau gagné', '🕹️'], laser: ['Laser', '👾'], perdu: ['Game over', '💀'], surprise: ['Surprise', '🎁'] }]
};
export const BUZZERS = Object.assign({}, ...Object.values(RAYONS).map(r => r[1]));
/* « Surprise » change de son à chaque buzz, parmi ceux-ci. */
export const SURPRISES = ['pouet', 'prout', 'canardbain', 'cucaracha', 'tacot', 'vache', 'coq', 'moustique', 'chasse', 'klaxon', 'trombone', 'tadam']; let dernier = '';
export const tirerSurprise = () => dernier = SURPRISES.filter(x => x !== dernier)[Math.floor(Math.random() * (SURPRISES.length - 1))];
/** Un son au hasard, sans casser les oreilles de ceux qui n'ont rien choisi. */
export const buzzerAuHasard = (pris = [], tout = false) => { const l = Object.entries(RAYONS).filter(([k]) => tout || k !== 'penibles').flatMap(([, r]) => Object.keys(r[1])).filter(k => k !== 'surprise' && !pris.includes(k)); return l[Math.floor(Math.random() * l.length)]; };
const rayonDe = b => Object.keys(RAYONS).find(k => RAYONS[k][1][b]) || 'doux'; let rayon = 'doux';
export const ouvrirSons = b => { rayon = rayonDe(b); };
export const emo = b => `<i class="emo">${BUZZERS[b][1]}</i>`;
/** f : { b } ; pris : les sons des autres équipes. Chaque bouton porte data-g="buzzer" et data-v="quoi:valeur". */
export function sonotheque(f, pris = []) {
  return `<div class="vestiaire sons"><div class="onglets" role="group" aria-label="Familles de sons">${Object.entries(RAYONS).map(([k, r]) => `<button type="button" data-g="buzzer" data-v="o:${k}" class="${rayon === k ? 'on' : ''}" aria-pressed="${rayon === k}">${r[0]}${rayonDe(f.b) === k ? '<i></i>' : ''}</button>`).join('')}</div><div class="etagere" data-o="${rayon}"><div class="mascs habits">${Object.entries(RAYONS[rayon][1]).map(([k, [n, e]]) => { const p = pris.includes(k) && k !== f.b; return `<button type="button" data-g="buzzer" data-v="b:${k}" class="${f.b === k ? 'on' : ''}" aria-pressed="${f.b === k}" ${p ? 'disabled' : ''}><i class="emo">${e}</i><small>${n}${p ? '<br>(déjà pris)' : ''}</small></button>`; }).join('')}</div></div><button type="button" class="b petit" data-g="buzzer" data-v="z:">${ico('des')}<span>Un son au hasard</span></button></div>`;
}
/** Applique un geste à f. Renvoie le son à faire entendre, s'il y en a un. */
export function prendreSon(f, v, pris = []) {
  const [q, x] = v.split(':'); if (q === 'o') { if (RAYONS[x]) rayon = x; return ''; } if (q === 'b' && BUZZERS[x] && !pris.includes(x)) f.b = x; if (q === 'z') { f.b = buzzerAuHasard([...pris, f.b], true); rayon = rayonDe(f.b); } return 'buzz-' + f.b;
}
