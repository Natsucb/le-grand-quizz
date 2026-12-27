// Les images des films, séries, animes, dessins animés et jeux : ce qu'on montre au blind test quand la réponse tombe, à la place de la pochette de l'album.
import donnees from '../data/oeuvres.js';
const TAILLES = { m: 'maxres', h: 'hq720_', s: 'sd', q: 'hq' }, table = {};
for (const l of donnees.trim().split('\n')) { const [s, o, id, v, c, ch] = l.split('|'); table[s + '|' + o] = { l: [...v.slice(1)].map(n => `https://i.ytimg.com/vi/${id}/${TAILLES[v[0]]}${n}.jpg`), cadre: c.split(',').map(Number), cr: `Images : YouTube${ch ? ', chaîne ' + ch : ''}` }; }
/** x : un extrait de data/ecran.js. Rend { l : les adresses, cadre, cr }, ou rien pour une chanson ordinaire. */
export const vuesDe = x => x?.o ? table[x.s + '|' + x.o] || null : null;
