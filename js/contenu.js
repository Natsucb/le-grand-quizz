// Lecture des banques de questions (dossier /data) et tirage sans répétition d'une partie à l'autre.
import qcm from '../data/qcm.js'; import vf from '../data/vf.js'; import nioui from '../data/nioui.js'; import buzz from '../data/buzz.js'; import duel from '../data/duel.js';
import intrus from '../data/intrus.js'; import nombre from '../data/nombre.js'; import indices from '../data/indices.js'; import emoji from '../data/emoji.js';
import ordre from '../data/ordre.js'; import repliques from '../data/repliques.js'; import encheres from '../data/encheres.js'; import interdit from '../data/interdit.js';
import mime from '../data/mime.js'; import fredonne from '../data/fredonne.js'; import pari from '../data/pari.js';
import bac from '../data/bac.js'; import marathon from '../data/marathon.js'; import rafale from '../data/rafale.js'; import echelle from '../data/echelle.js';
import voyelles from '../data/voyelles.js'; import anagrammes from '../data/anagrammes.js'; import commun from '../data/commun.js'; import phrase from '../data/phrase.js'; import traduit from '../data/traduit.js'; import plusmoins from '../data/plusmoins.js';
import drapeaux from '../data/drapeaux.js'; import pays from '../data/pays.js'; import serieux from '../data/serieux.js'; import musique from '../data/musique.js'; import ecran from '../data/ecran.js'; import images from '../data/images.js'; import logos from '../data/logos.js'; import prix from '../data/prix.js'; import lieux from '../data/lieux.js'; import curseur from '../data/curseur.js'; import coffre from '../data/coffre.js'; import jumeaux from '../data/jumeaux.js'; import paroles from '../data/paroles.js'; import * as AGES from '../data/ages.js';

export const THEMES = { geo: 'Géographie', hist: 'Histoire', sci: 'Sciences', nat: 'Animaux et nature', cine: 'Cinéma', serie: 'Séries', zik: 'Musique', art: 'Art', lit: 'Livres et BD', sport: 'Sport', food: 'Cuisine', jv: 'Jeux vidéo', anime: 'Manga et anime', disney: 'Disney et Pixar', impro: 'Improbable', lang: 'Mots et langues', myth: 'Mythologie', tech: 'Techno', region: 'France et régions', corps: 'Corps et santé', espace: 'Espace', marque: 'Marques et pubs', nostal: 'Nostalgie', quot: 'Vie quotidienne', monde: 'Cultures du monde', fete: 'Fêtes et traditions', swars: 'Star Wars', heros: 'Super-héros', fanta: 'Harry Potter et fantasy', foot: 'Football', celeb: 'People et célébrités', auto: 'Voitures et transports', jeux: 'Jeux et hasard', polar: 'Crimes et enquêtes', voyage: 'Voyages et monuments', amour: 'Amour et mariage', tele: 'Télé et émissions', rire: 'Humour', myst: 'Mystères et superstitions', argent: 'Argent et finances', maths: 'Mathématiques', droit: 'Droit et justice', moto: 'Motos et deux-roues', rap: 'Rap français', relig: 'Religions', pol: 'Politique', mode: 'Mode et beauté', boire: 'Vins et apéro', maison: 'Maison et bricolage', etr: 'Langues étrangères', boulot: 'Métiers et travail', philo: 'Philo et psycho', mer: 'Mer et bateaux', web: 'Internet et réseaux sociaux', treal: 'Téléréalité', snack: 'Fast-food et goûters', toutou: 'Chiens et chats', dino: 'Dinosaures', record: 'Records du monde', noelt: 'Noël', college: 'Retour au collège', jo: 'Jeux olympiques', basket: 'Basket et NBA', rugby: 'Rugby', bolide: 'Formule 1', poke: 'Pokémon', trone: 'Seigneur des anneaux et Game of Thrones', mechant: 'Méchants de films et séries', peur: 'Films d’horreur et frissons', tennis: 'Tennis', velo: 'Cyclisme et Tour de France', combat: 'Boxe et sports de combat', monta: 'Montagne et ski', meteo: 'Météo et climat', jardin: 'Jardin et potager', pain: 'Fromages et boulangerie', antik: 'Égypte, Grèce et Rome antiques', cheva: 'Moyen Âge et chevaliers', pirate: 'Pirates et aventuriers', espion: 'Espions et agents secrets', scene: 'Théâtre et comédies musicales', paris: 'Paris', usa: 'États-Unis', nippon: 'Japon', vacan: 'Vacances et parcs d’attractions', bebe: 'Bébés et vie de famille', nom: 'Prénoms et vrais noms', danse: 'Danse' };
// Les styles sont rangés par famille, pour l'affichage et pour varier les propositions du juke-box. Leur fréquence dépend de POIDS.
export const FAMILLES = {
  'Les classiques': { '50': 'Années 50', '60': 'Années 60', '70': 'Années 70', fr1: 'Grands noms de la chanson', soul: 'Soul, funk et R&B', jazz: 'Jazz', classique: 'Musique classique' },
  'Les années tubes': { '80': 'Années 80', '90': 'Années 90', '2000': 'Années 2000', rock: 'Rock', electro: 'Électro', ete: 'Tubes de l’été' },
  'Aujourd’hui': { '2010': 'Années 2010', '2020': 'Années 2020', fr: 'Chanson et pop françaises', rapfr: 'Rap français', rapus: 'Rap américain', kpop: 'K-pop' },
  'Le tour du monde': { latino: 'Musiques latines', afro: 'Afrique', antilles: 'Zouk et reggae', orient: 'Raï et Orient', europe: 'Chansons d’Europe', japon: 'Pop japonaise', folk: 'Folk et country' },
  'Les fêtes': { noel: 'Noël' }
};
export const STYLES = Object.assign({}, ...Object.values(FAMILLES));
const famille = Object.fromEntries(Object.entries(FAMILLES).flatMap(([f, o]) => Object.keys(o).map(k => [k, f])));
export const ECRANS = { Film: 'Films', 'Série': 'Séries', Disney: 'Disney', Animation: 'Films d’animation', 'Dessin animé': 'Dessins animés (à épisodes)', Anime: 'Animes', 'Jeu vidéo': 'Jeux vidéo' };
// Fréquence de chaque style dans les blind tests : les plus écoutés reviennent souvent, les autres sont des surprises. Noël ressort en décembre.
const POIDS = {
  '50': 2, '60': 5, '70': 8, '80': 11, '90': 10, '2000': 11, '2010': 10, '2020': 7, fr1: 8, fr: 14, rock: 6, electro: 5, rapfr: 5, soul: 4, rapus: 3, ete: 3,
  latino: 1.5, afro: 1.5, antilles: 1.5, europe: 1.5, classique: 1.5, orient: 1.2, folk: 1, jazz: .7, kpop: .7, japon: .2, noel: new Date().getMonth() === 11 ? 5 : .3,
  Film: 34, 'Série': 23, Disney: 17, Animation: 7, 'Dessin animé': 7, 'Jeu vidéo': 7, Anime: 5
};
/** Un film d'animation se regarde d'une traite, un dessin animé a des épisodes : le jeu dit toujours lequel des deux on cherche. */
const DESSINES = new Set(`Le Roi lion~Shrek~Shrek 2~Le Monde de Nemo~Ratatouille~Là-haut~Wall-E~Les Indestructibles~Monstres et Cie~Vaiana~Vaiana 2~Vice-versa~Vice-versa 2~Zootopie~Zootopie 2~Madagascar~Moi, moche et méchant~Moi, moche et méchant 2~Kung Fu Panda~Dragons~Aladdin~Lilo et Stitch~Encanto~Super Mario Bros. le film~Super Mario Bros., le film~Super Mario Galaxy, le film~Cars~Cars 2~Coco~Coraline~La Reine des neiges~La Reine des neiges 2~Raiponce~L'Âge de glace~La Belle et la Bête~Toy Story~Hercule~Mulan~La Petite Sirène~Tarzan~Bambi~Rebelle~Élémentaire~KPop Demon Hunters~Comme des bêtes~Kirikou et la Sorcière~Chicken Run~Les Trolls~Trolls~Trolls 2 : Tournée mondiale~Trolls 3~Hôtel Transylvanie~Blanche-Neige et les Sept Nains~Blanche-Neige~Peter Pan~Le Livre de la jungle~Pocahontas~Les Aristochats~L'Étrange Noël de monsieur Jack~La Princesse et la Grenouille~Pinocchio~Robin des Bois~Mufasa : Le Roi lion~Le Roi lion 2~Cendrillon~La Belle au bois dormant~Wish : Asha et la bonne étoile~Frère des ours~Les Mondes de Ralph~Le Bossu de Notre-Dame~La Belle et le Clochard~Soul~Alerte rouge~Les Nouveaux Héros~Planes~La Planète au trésor~Winnie l'ourson~Raya et le dernier dragon~Atlantide, l'empire perdu~Dumbo~Alice au pays des merveilles~Anastasia~Spider-Man: New Generation~Spider-Man: Across the Spider-Verse~Lego, le film~Le Prince d'Égypte~Spirit, l'étalon des plaines~Astérix et Cléopâtre~Les Triplettes de Belleville~Un monstre à Paris~Ernest et Célestine~Tous en scène~Tous en scène 2~Rio~Happy Feet~Le Chat potté 2 : La Dernière Quête~Les Bad Guys~Le Robot sauvage~Le Grinch~Megamind~Les Croods~Les Simpson, le film~Les Noces funèbres~Le Pôle Express~Les 101 Dalmatiens~1001 Pattes~Les Minions~Mon voisin Totoro`.split('~'));
export const dessine = nom => DESSINES.has(nom);
/** Tire une clé au hasard selon les poids donnés ([clé, poids]). */
const auPoids = l => { let t = Math.random() * l.reduce((n, x) => n + x[1], 0); for (const [k, p] of l) if ((t -= p) < 0) return k; return l[l.length - 1]?.[0]; };

const L = t => t.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).map(l => l.split('|').map(x => x.trim()));
// « geo2 » : le thème, puis le niveau de 1 (facile) à 3 (difficile).
const tn = s => ({ th: s.replace(/\d$/, ''), niv: +(s.match(/\d$/) || [2])[0] });
const mots = t => t.trim().split('|').map(m => ({ mot: m.trim() }));
const groupes = t => t.split(/^# /m).slice(1).map(b => { const [tete, ...r] = b.trim().split('\n'); return { tete: tete.split('|').map(x => x.trim()), lignes: r.filter(Boolean).map(l => l.split('|').map(x => x.trim())) }; });

// « Le Taj Mahal » : « Où est le Taj Mahal ? » ; « Le Caire » garde sa majuscule, « Les chutes du Niagara » prend le pluriel.
const VILLE_ARTICLE = /^(Le (Caire|Cap|Havre|Mans|Touquet)|La (Havane|Mecque|Nouvelle-Orléans|Rochelle|Paz)|Les Sables-d'Olonne)$/;
const ouEst = n => `${/^Les /.test(n) && !VILLE_ARTICLE.test(n) ? 'Où sont' : 'Où est'} ${VILLE_ARTICLE.test(n) ? n : n.replace(/^(Le|La|Les|L['’])(?= |(?<=['’]))/, a => a.toLowerCase())} ?`;

export const BANQUES = {
  qcm: L(qcm).map(([th, q, a, b, c, d, anec]) => ({ ...tn(th), q, c: [a, b, c, d], anec })),
  serieux: L(serieux).map(([th, q, a, b, c, d, note]) => ({ ...tn(th), q, c: [a, b, c, d], anec: note })),
  vf: L(vf).map(([th, q, r, anec]) => ({ th, q, v: r === 'V', anec })),
  buzz: L(buzz).map(([th, q, r, anec]) => ({ ...tn(th), q, r, anec })),
  duel: groupes(duel).map(g => ({ q: g.tete[0], ch: g.tete.slice(1), items: g.lignes.map(([p, n, anec]) => ({ p, n: +n - 1, anec })) })),
  intrus: L(intrus).map(([th, q, a, b, c, d, anec]) => ({ th, q, c: [a, b, c, d], anec })),
  nombre: L(nombre).map(([th, q, n, unite, anec]) => ({ th, q, n: +n, unite, anec })),
  indices: L(indices).map(([th, r, ...ind]) => ({ th, q: r, r, ind })),
  emoji: L(emoji).map(([th, q, r, type, anec]) => ({ th, q, r, type: type === 'Film' && dessine(r) ? 'Film d’animation' : type, anec })),
  ordre: L(ordre).map(([th, consigne, a, b, c, d, anec]) => ({ th, q: consigne + a, consigne, l: [a, b, c, d], anec })),
  repliques: L(repliques).map(([th, q, r, anec]) => ({ th, q, r, anec })),
  encheres: L(encheres).map(([th, q, l]) => ({ th, q, plus: l.startsWith('+'), l: l.replace(/^\+/, '').split(';') })),
  interdit: L(interdit).map(([mot, i]) => ({ mot, non: i.split(';') })),
  mime: mots(mime), fredonne: mots(fredonne),
  nioui: L(nioui).map(([q]) => ({ q })),
  pari: L(pari).map(([th, titre, q, a, b, c, d, anec]) => ({ th, titre, q, c: [a, b, c, d], anec })),
  marathon: groupes(marathon).map(g => ({ q: g.tete[0], l: g.lignes })),
  rafale: L(rafale).map(([q, r]) => ({ q, r })),
  echelle: groupes(echelle).map(g => ({ q: g.tete[0], th: g.tete[1], l: g.lignes })),
  voyelles: L(voyelles).map(([th, q, type]) => ({ th, q, type })),
  anagrammes: L(anagrammes).map(([th, q, type]) => ({ th, q, type })),
  commun: L(commun).map(([th, q, r, ok, anec]) => ({ th, q, l: q.split(';'), r, note: ok ? `On accepte aussi : ${ok.split(';').join(', ')}.` : '', anec })),
  phrase: L(phrase).map(([th, q, r, anec]) => ({ th, q, r, anec })),
  traduit: L(traduit).map(([type, q, r, anec]) => ({ th: { Chanson: 'zik', Film: 'cine', 'Série': 'serie', 'Jeu vidéo': 'jv' }[type], type, q, r, anec })),
  plusmoins: L(plusmoins).map(([th, q, a, b, anec]) => ({ th, q: q, c: [a, b], anec })),
  drapeaux: drapeaux.map(([code, nom]) => ({ q: nom, code, nom })),
  pays: pays.map(([nom], n) => ({ q: nom, n, nom })),
  lieu: L(lieux).map(([c, nom, lat, lon, anec]) => ({ th: 'geo', c, nom, q: ouEst(nom), lat: +lat, lon: +lon, anec })),
  // sans : la version où le nom a été effacé, à montrer tant que la réponse n'est pas tombée. o : l'endroit d'où part le zoom, en % de l'image.
  logos: L(logos).map(([r, ok, f, sans, fond, o, anec]) => ({ th: 'marque', q: `Logo : ${r}`, r, note: ok ? `On accepte aussi : ${ok.split(';').join(', ')}.` : '', img: `img/logos/${f}.svg`, sans: sans ? `img/logos/${f}-sans.svg` : '', fond: fond || '#fff', o: o.split(',').map(Number), anec })),
  curseur: L(curseur).map(([t, g, d]) => ({ q: `${t} : ${g} / ${d}`, t, g, d })),
  coffre: L(coffre).map(([fam, q, r, e]) => ({ fam, q, r, e })),
  prix: L(prix).map(([q, n, anec, img, cadre, cr, fam]) => ({ th: 'argent', fam, q, n: +n, anec, img, cadre: cadre.split(',').map(Number), cr })),
  images: L(images).map(([type, r, ok, img, cadre, cr]) => ({ th: { Film: 'cine', 'Série': 'serie', Anime: 'anime', 'Dessin animé': 'disney', 'Jeu vidéo': 'jv', 'Célébrité': 'hist', Lieu: 'geo', Tableau: 'art', Animal: 'nat', Plat: 'food' }[type], type: type === 'Dessin animé' && dessine(r) ? 'Film d’animation' : type, q: `${type} : ${r}`, r, note: ok ? `On accepte aussi : ${ok.split(';').join(', ')}.` : '', img, cadre: cadre.split(',').map(Number), cr })),
  btm: musique.map(m => ({ ...m, q: m.w + m.a, th: m.s })),
  bte: ecran.map(m => ({ ...m, q: m.o + m.w, th: m.s === 'Dessin animé' && dessine(m.o) ? 'Animation' : m.s })),
  paroles: paroles.map(m => ({ ...m, q: m.w + m.a, th: m.s }))
};
/** Les blind tests d'un seul genre : ils piochent dans la banque du Blind Test Écran, avec la même mémoire. Les animes doublés en français comptent aussi comme des animes. */
const DOUBLES = new Set(['Olive et Tom', 'Nicky Larson', 'Les Chevaliers du Zodiaque', 'Capitaine Flam', 'Goldorak', 'Les Mystérieuses Cités d\'or', 'Albator', 'Candy', 'Cat\'s Eyes', 'Princesse Sarah', 'Jeanne et Serge', 'Tom Sawyer', 'Juliette, je t\'aime', 'Dragon Ball', 'Dragon Ball Z', 'Sailor Moon', 'Ken le survivant', 'Lady Oscar', 'Cobra', 'Ranma ½', 'Le Collège fou, fou, fou', 'Heidi', 'Pokémon']);
export const GENRES = { btfilm: x => x.s === 'Film', btserie: x => x.s === 'Série', btanime: x => x.s === 'Anime' || x.s === 'Dessin animé' && DOUBLES.has(x.o), btdisney: x => x.s === 'Disney' };
/** Les films et les séries de Disney Channel, rangés avec Disney et Pixar. */
export const CHANNEL = new Set(['High School Musical', 'High School Musical 2', 'High School Musical 3', 'Camp Rock', 'Camp Rock 2', 'Hannah Montana', 'Hannah Montana, le film', 'Descendants', 'Descendants 2', 'Descendants 3', 'Descendants : L\'Ascension de Red', 'Violetta', 'Soy Luna', 'Phinéas et Ferb', 'Kim Possible', 'La Bande à Picsou', 'Gravity Falls', 'Phénomène Raven', 'Les Sorciers de Waverly Place', 'Shake It Up', 'Austin et Ally', 'Liv et Maddie', 'Bonne chance Charlie', 'Sonny', 'Jonas', 'Jessie', 'Lizzie McGuire, le film', 'Teen Beach Movie', 'Lemonade Mouth', 'Les Cheetah Girls', 'Zombies', 'Starstruck']);
const SERIES_DISNEY = new Set(['Hannah Montana', 'Violetta', 'Soy Luna', 'Phénomène Raven', 'Les Sorciers de Waverly Place', 'Shake It Up', 'Austin et Ally', 'Liv et Maddie', 'Bonne chance Charlie', 'Sonny', 'Jonas', 'Jessie']), DESSINS_DISNEY = new Set(['Phinéas et Ferb', 'Kim Possible', 'La Bande à Picsou', 'Gravity Falls']);
/** Ce qu'on cherche derrière une musique d'écran : un film, un film d'animation, un dessin animé à épisodes, une série… */
export const quoiChercher = (x, k) => k === 'btanime' ? 'Quel anime ?' : k === 'btserie' ? 'Quelle série ?' : CHANNEL.has(x.o) ? `Disney Channel : ${DESSINS_DISNEY.has(x.o) ? 'quel dessin animé' : SERIES_DISNEY.has(x.o) ? 'quelle série' : 'quel film'} ?` : x.s === 'Disney' ? dessine(x.o) ? 'Quel film d’animation Disney ?' : 'Quel film Disney ?' : dessine(x.o) ? 'Quel film d’animation ?' : x.o === 'Les Simpson' ? 'Quel dessin animé ?' : x.o === 'Arcane' ? 'Quelle série d’animation ?' : { Film: 'Quel film ?', 'Série': 'Quelle série ?', Anime: 'Quel anime ?', 'Dessin animé': 'Quel dessin animé ?', 'Jeu vidéo': 'Quel jeu vidéo ?' }[x.s];
export const BAC = bac;
export const total = Object.values(BANQUES).reduce((n, b) => n + b.reduce((k, x) => k + (Array.isArray(x.items) ? x.items.length : Array.isArray(x.l) && Array.isArray(x.l[0]) ? x.l.length : 1), 0), 0);

export const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cle = x => (x.q || x.mot) + (x.c?.length === 2 ? x.c.join() : '');
// Mémoire des questions posées, de la plus ancienne à la plus récente. Si le navigateur refuse de garder des données, elle tient au moins toute la soirée.
let secours = {};
const lireVues = () => { try { return JSON.parse(localStorage.getItem('lgq-vues')) || secours; } catch { return secours; } };
const garderVues = v => { secours = v; try { localStorage.setItem('lgq-vues', JSON.stringify(v)); } catch {} };
export const oublierVues = () => { secours = {}; try { localStorage.removeItem('lgq-vues'); } catch {} };
// Une même information posée dans deux épreuves : quand l'une est sortie, l'autre est mise de côté aussi.
const JUMELLES = {}; jumeaux.trim().split('\n').filter(Boolean).forEach(l => { const g = l.split('|').map(x => x.split('~')); g.forEach(([b, q]) => { (JUMELLES[b + '~' + q] ||= []).push(...g.filter(y => y[0] !== b || y[1] !== q)); }); });
export const nbVues = () => Object.entries(lireVues()).reduce((n, [b, v]) => n + (b === 'lignes' ? 0 : v.length), 0);
let temoin = null; /** Prévient à chaque question jouée : la partie garde la liste de la soirée, pour ne rien répéter si elle change d'appareil. */
export const suivreVues = f => { temoin = f; };
export function reprendreVues(l) { const v = lireVues(); l.forEach(([b, q]) => { v[b] = (v[b] || []).filter(y => y !== q); v[b].push(q); }); garderVues(v); }
export function marquerVue(banque, x) { const v = lireVues(), k = cle(x), noter = (b, q) => { v[b] = (v[b] || []).filter(y => y !== q); v[b].push(q); temoin?.(b, q); }; noter(banque, k); (JUMELLES[banque + '~' + k] || []).forEach(([b, q]) => noter(b === 'echelle' || b === 'marathon' ? 'lignes' : b, q)); garderVues(v); }
/** Une ligne de L'Échelle ou du Grand Huit vient d'être lue : ses jumelles des autres épreuves sont mises de côté. */
export function marquerLigne(banque, q) { const l = JUMELLES[banque + '~' + q]; if (!l) return; l.forEach(([b, y]) => { if (b !== 'echelle' && b !== 'marathon') marquerVue(b, { q: y }); }); }

/* ---------- Questions signalées ----------  Retirées du jeu sur cet appareil : { b : banque, id, q, r, motif, d } */
const lireNulles = () => { try { const l = JSON.parse(localStorage.getItem('lgq-nulles')); return Array.isArray(l) ? l : []; } catch { return []; } };
let nulles = lireNulles(), retirees = new Set(nulles.map(x => x.b + '|' + x.id));
const garderNulles = l => { nulles = l; retirees = new Set(l.map(x => x.b + '|' + x.id)); try { localStorage.setItem('lgq-nulles', JSON.stringify(l)); } catch {} };
export const signalees = () => nulles;
export const estNulle = (b, id) => retirees.has(b + '|' + id);
export const signaler = x => { if (!estNulle(x.b, x.id)) garderNulles([...nulles, x]); };
export const remettre = i => garderNulles(nulles.filter((_, j) => j !== i));
const bonne = b => x => !estNulle(b, x.q || x.mot);
/** Question [énoncé, réponse] d'un niveau de L'Échelle ; si elle a été retirée, celle du niveau le plus proche. */
export const ligneEchelle = (th, niv) => { const l = BANQUES.echelle.find(x => x.q === th).l; const vues = new Set(lireVues().lignes || []), ok = [0, -1, 1, -2, 2, -3, 3].map(d => l[niv - 1 + d]).filter(x => x && !estNulle('echelle', x[0])); return ok.slice(0, 3).find(x => !vues.has(x[0])) || ok[0] || l[niv - 1]; };
/** Les huit questions d'un Grand Huit ; une question retirée est remplacée par celle d'une autre série. */
export const lignesMarathon = g => { const libres = melange(BANQUES.marathon.filter(x => x !== g).flatMap(x => x.l).filter(x => !estNulle('marathon', x[0]))); const vues = new Set(lireVues().lignes || []), dite = x => estNulle('marathon', x[0]) || vues.has(x[0]) || !convient('marathon', x); return g.l.map(x => dite(x) ? libres.find((y, i) => !dite(y) && libres.splice(i, 1)) || x : x); };

/* ---------- Public ----------  Devant des jeunes, les vieilles références quittent le jeu ; devant des aînés, les toutes récentes. */
export const PUBLICS = { jeunes: 'Moins de 30 ans', tous: 'Tous les âges', aines: 'Plus de 50 ans' };
export const PUBLIC_DIT = { jeunes: 'Que des musiques sorties depuis 2000, et sans les vieux films, les vieilles émissions ni le thème Nostalgie.', tous: 'Un peu de tout, pour que chaque génération ait sa chance.', aines: 'Surtout des musiques d’avant 2010, et sans jeux vidéo, animes, rap ni réseaux sociaux.' };
let pub = 'tous'; export const viser = p => { pub = PUBLICS[p] ? p : 'tous'; };
const mot = l => new RegExp('(?<![\\p{L}\\d])(' + l.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\d])', 'u');
const VIEUX = { mots: mot(AGES.MOTS_A), noms: new Set([...AGES.OEUVRES_A, ...AGES.TITRES_A, ...AGES.DIRE_A]), themes: AGES.THEMES_A }, NEUF = { mots: mot(AGES.MOTS_J), noms: new Set([...AGES.OEUVRES_J, ...AGES.TITRES_J, ...AGES.DIRE_J]), themes: AGES.THEMES_J };
const TITRE = {}; musique.forEach(m => { TITRE[m.w.toLowerCase()] ||= m; }); // le même titre à fredonner ou à traduire : son époque vient du blind test
const epoque = x => x.z || [x.s, ...(x.e || [])].find(t => /^\d+$/.test(t)), genres = x => [x.s, ...(x.e || [])];
const dAge = { jeunes: x => { const d = epoque(x); return d ? +d >= 2000 : genres(x).some(t => ['electro', 'rapfr', 'rapus', 'kpop', 'japon', 'latino', 'afro', 'noel', 'Disney'].includes(t)); },
  aines: x => { if (genres(x).some(t => ['rapfr', 'rapus', 'kpop', 'japon', 'electro'].includes(t))) return false; const d = epoque(x); return !d || +d < 2010 && +d >= 50 || +d === 2000 || AGES.FAMILIERS.some(n => x.a.includes(n)); } };
const triees = { jeunes: new WeakMap(), aines: new WeakMap() };
const convient = (b, x) => { if (pub === 'tous') return true; const m = triees[pub]; if (m.has(x)) return m.get(x); const ok = juger(b, x); m.set(x, ok); return ok; };
function juger(b, x) {
  if (x.s === 'Disney' && b === 'paroles') return pub === 'jeunes' || !CHANNEL.has(x.a); if (b === 'btm' || b === 'paroles') return dAge[pub](x);
  const L = pub === 'jeunes' ? VIEUX : NEUF; if (Array.isArray(x)) return !L.mots.test(x.join(' § '));
  if (b === 'bte') return !L.noms.has(x.o) && (pub === 'jeunes' || x.s !== 'Anime' && (x.s !== 'Jeu vidéo' || ['Tetris', 'Pac-Man', 'Super Mario Bros.', 'Sonic'].includes(x.o)));
  if (L.themes.includes(x.th) && b !== 'images') return false;
  if (b === 'images') { if (pub === 'aines' && (x.th === 'anime' || x.th === 'jv' && !['Tetris', 'Pac-Man', 'Sonic'].includes(x.r))) return false; }
  if ([x.r, x.q, x.mot].some(n => n && L.noms.has(n))) return false;
  const chanson = b === 'fredonne' ? TITRE[x.mot.split(' — ')[0].toLowerCase()] : x.type === 'Chanson' ? TITRE[(x.r || x.q).toLowerCase()] : null; if (chanson && !dAge[pub](chanson)) return false;
  return !L.mots.test([x.q, x.r, x.mot, x.c?.[0], b === 'commun' ? x.l.join(' ; ') : '', b === 'traduit' ? x.anec : ''].join(' § '));
}
/** Garde ce qui parle au public choisi, sauf s'il ne reste pas assez de choix. */
const cibler = (b, l, mini) => { if (pub === 'tous') return l; const f = l.filter(x => convient(b, x)); return f.length >= mini ? f : l; };
const styleVide = s => pub !== 'tous' && BANQUES.btm.filter(x => genres(x).includes(s) && convient('btm', x)).length < 8;

/* ---------- Difficulté ---------- */
export const DOSES = { facile: 'Facile', moyen: 'Équilibrée', corse: 'Corsée' };
/** Niveau (1 à 3) de chacune des n questions d'une épreuve : on commence doucement, on finit fort. */
export const progression = (n, dose = 'moyen') => { const [a, b] = { facile: [.6, 1], moyen: [.35, .75], corse: [0, .4] }[dose] || [.35, .75]; return Array.from({ length: n }, (_, i) => { const t = (i + .5) / n; return t < a ? 1 : t < b ? 2 : 3; }); };
/** Une question par niveau demandé : le bon niveau d'abord, sinon le plus proche ; à égalité, le thème le moins sorti. */
const parNiveau = (liste, plan) => { const nb = {}, pris = []; liste = melange(liste);
  for (const v of plan) { if (!liste.length) break; const p = x => Math.abs(x.niv - v) * 100 + (nb[x.th] || 0); let m = 0; for (let i = 1; i < liste.length; i++) if (p(liste[i]) < p(liste[m])) m = i; const [x] = liste.splice(m, 1); nb[x.th] = (nb[x.th] || 0) + 1; pris.push(x); } return pris; };

/** Tire n éléments : jamais vus d'abord, en variant les thèmes, en écartant les thèmes exclus. plan : le niveau voulu pour chacun. */
const DECENNIES = new Set(['50', '60', '70', '80', '90', '2000', '2010', '2020']), styles = x => [x.th, ...(x.e || [])];
/** Blind test musique : la part des titres sortis depuis 2000. z : l'époque d'un titre rangé dans un genre (rock, rap, zouk…). */
/** Dans les Disney, un titre sur cinq vient de Disney Channel, le reste des films Disney et Pixar. */
const PART_CHANNEL = .2, channel = x => CHANNEL.has(x.o);
const PART_RECENTE = .65, NEUVES = ['2000', '2010', '2020'], recente = x => NEUVES.includes(x.z) || styles(x).some(t => NEUVES.includes(t));
const francaise = x => styles(x).some(t => t === 'fr' || t === 'fr1');
/** Une question dont le thème est retiré ne sort pas. Une chanson de plusieurs styles : si on n'en garde que quelques-uns, un seul suffit ; sinon, aucun ne doit être retiré. */
const permise = (x, exclus) => !x.th || (!x.e ? !exclus.includes(x.th) : exclus.filter(t => STYLES[t]).length > Object.keys(STYLES).length / 2 ? styles(x).some(t => !exclus.includes(t)) : !styles(x).some(t => exclus.includes(t)));
export function tirer(banque, n, exclus = [], marquer = true, plan = null) {
  const genre = GENRES[banque]; if (genre) banque = 'bte';
  let base = BANQUES[banque].filter(x => (genre ? genre(x) : permise(x, exclus)) && bonne(banque)(x)); if (!base.length) base = BANQUES[banque]; base = cibler(banque, base, Math.max(12, n * 2));
  const vues = new Set(lireVues()[banque] || []);
  const doser = (liste, k) => { // un style au poids, moins probable s'il vient de sortir, puis un titre au hasard dans ce style
    const par = {}, nb = {}, pris = [], sortis = new Set(), rayon = t => t === 'Channel' ? 'Disney' : t; melange(liste).forEach(x => (channel(x) ? ['Channel'] : styles(x)).forEach(t => { if (!exclus.includes(t)) (par[t] ||= []).push(x); }));
    while (pris.length < k) {
      const l = Object.keys(par).filter(t => (par[t] = par[t].filter(x => !sortis.has(x))).length); if (!l.length) break;
      const t = auPoids(l.map(t => [t, (t === 'Channel' ? POIDS.Disney * PART_CHANNEL : t === 'Disney' ? POIDS.Disney * (1 - PART_CHANNEL) : POIDS[t] ?? 1) / (1 + 2 * (nb[rayon(t)] || 0))])), voulu = Math.random() < .5; nb[rayon(t)] = (nb[rayon(t)] || 0) + 1;
      const x = (DECENNIES.has(t) && par[t].find(x => francaise(x) === voulu)) || par[t][0]; // une décennie, c'est moitié chansons françaises, moitié tubes étrangers
      sortis.add(x); pris.push(x);
    }
    return melange(pris); };
  const choisir = (liste, k) => { if (plan) return parNiveau(liste, plan.slice(-k)); if (genre) { const o = new Set(), l = melange(liste), neufs = l.filter(x => !o.has(x.o) && o.add(x.o)); return [...neufs, ...l.filter(x => !neufs.includes(x))].slice(0, k); } if (banque === 'btm' || banque === 'bte') return doser(liste, k); const pris = [], nb = {}, rayon = x => x.fam || x.th, poids = x => nb[rayon(x)] || 0; liste = melange(liste);
    while (pris.length < k && liste.length) { let m = 0; for (let i = 1; i < liste.length; i++) if (poids(liste[i]) < poids(liste[m])) m = i; const [x] = liste.splice(m, 1); nb[rayon(x)] = (nb[rayon(x)] || 0) + 1; pris.push(x); } return pris; };
  const piocher = (base, n) => {
  let out = choisir(base.filter(x => !vues.has(cle(x))), n);
  if (out.length < n) { // tout est déjà passé : on reprend les plus anciennes, jamais celles des dernières parties
    const rang = new Map((lireVues()[banque] || []).map((k, i) => [k, i])), reste = base.filter(x => !out.includes(x)).sort((a, b) => (rang.get(cle(a)) ?? -1) - (rang.get(cle(b)) ?? -1)), m = n - out.length;
    out = out.concat(choisir(reste.slice(0, Math.max(m * 2, Math.ceil(reste.length / 3))), m));
  }
  return out; };
  const quota = q => Math.floor(q) + (Math.random() < q % 1 ? 1 : 0); let out;
  if (genre === GENRES.btdisney) { const a = piocher(base.filter(channel), quota(n * PART_CHANNEL)); out = melange([...a, ...piocher(base.filter(x => !channel(x)), n - a.length)]); }
  else if (banque === 'btm' && pub === 'tous') { // les deux parts sont tirées à part : 65 % de titres sortis depuis 2000, le reste de toutes les époques d'avant
    const a = piocher(base.filter(recente), quota(n * PART_RECENTE)), b = piocher(base.filter(x => !recente(x)), n - a.length);
    out = melange([...a, ...b, ...(a.length + b.length < n ? piocher(base.filter(x => recente(x) && !a.includes(x)), n - a.length - b.length) : [])]);
  } else out = piocher(base, n);
  if (marquer) out.forEach(x => marquerVue(banque, x));
  return out;
}

/* ---------- Chantez la suite ----------  z : décennie, g : langue (fr ou en) */
const RECENTES = ['2020', '2010'], TUBES = ['2000', '90', '80'];
const PLACES = [x => x.g === 'fr' && RECENTES.includes(x.z), x => x.g === 'en' && RECENTES.includes(x.z), x => RECENTES.includes(x.z), x => TUBES.includes(x.z), () => true], DISNEY = () => true, AINES = [x => x.g === 'fr' && ['60', '70'].includes(x.z), x => x.g === 'fr' && x.z === '80', x => x.g === 'fr' && ['90', '2000'].includes(x.z), x => x.g === 'fr', () => true];
/** Cinq chansons qui ne se ressemblent pas : une française récente, une anglaise récente, une autre récente, un tube des années 80 à 2000, une au hasard. Une fois sur deux, la dernière est une chanson de Disney (a : le film). Pour chaque place, trois titres : si les paroles du premier n'arrivent pas, on essaie le suivant. */
export function tirerChansons(exclus = [], deja = []) {
  const base = BANQUES.paroles.filter(x => permise(x, exclus) && bonne('paroles')(x) && convient('paroles', x) && !deja.includes(x.q)), vues = new Set(lireVues().paroles || []), libres = melange((base.length > 7 ? base : BANQUES.paroles).filter(x => x.s !== 'Disney')), disney = melange(base.filter(x => x.s === 'Disney')), pris = new Set(), artistes = new Set();
  const nom = x => x.a.split(/ et |, | & /)[0], prendre = ok => {
    const canal = Math.random() < PART_CHANNEL, d = ok === DISNEY && disney.filter(x => !pris.has(x) && !artistes.has(nom(x))), dd = d && [d.filter(x => CHANNEL.has(x.a) === canal && !vues.has(cle(x))), d.filter(x => CHANNEL.has(x.a) === canal), d].find(l => l.length);
    if (dd) { pris.add(dd[0]); artistes.add(nom(dd[0])); return dd[0]; }
    for (const l of [libres.filter(x => ok(x) && !vues.has(cle(x))), libres.filter(ok), libres]) { // jamais jouée d'abord
      const l2 = l.filter(x => !pris.has(x) && !artistes.has(nom(x))); if (!l2.length) continue;
      const z = melange([...new Set(l2.map(x => x.z))])[0], x = l2.find(y => y.z === z); pris.add(x); artistes.add(nom(x)); return x; // la décennie d'abord, pour que les plus fournies ne prennent pas toute la place
    }
    return null;
  };
  const places = [...(pub === 'aines' ? AINES : PLACES).slice(0, -1), Math.random() < .5 ? DISNEY : PLACES.at(-1)].map(ok => ({ ok, l: [prendre(ok)] })); for (let i = 0; i < 2; i++) places.forEach(p => p.l.push(prendre(p.ok)));
  return melange(places.map(p => p.l.filter(Boolean)));
}

/* ---------- Tirage par thème choisi ---------- */
// Questions qu'on peut poser à voix haute sans propositions : buzzer, et quatre choix quand l'énoncé se suffit.
const FERMEE = /\b(lequel|laquelle|lesquels|lesquelles|parmi|ces|celui|celle)\b/i;
const ORALES = [...BANQUES.buzz.map(x => ({ b: 'buzz', th: x.th, niv: x.niv, q: x.q, r: x.r, anec: x.anec })), ...BANQUES.qcm.filter(x => !FERMEE.test(x.q)).map(x => ({ b: 'qcm', th: x.th, niv: x.niv, q: x.q, r: x.c[0], ch: x.c, anec: x.anec }))];
const neuve = v => x => !(v[x.b] || []).includes(cle(x)) && bonne(x.b)(x);
/** n thèmes au hasard, d'abord ceux qui ont encore au moins min questions jamais posées. */
export function tirerThemes(n, deja = [], exclus = [], min = 4) {
  const v = lireVues(), nb = {}; ORALES.filter(x => neuve(v)(x) && convient(x.b, x)).forEach(x => { nb[x.th] = (nb[x.th] || 0) + 1; });
  const ages = pub === 'jeunes' ? AGES.THEMES_A : pub === 'aines' ? AGES.THEMES_J : [], ok = Object.keys(THEMES).filter(t => !exclus.includes(t) && !ages.includes(t)), l = melange(ok.filter(t => !deja.includes(t)));
  const out = [...l.filter(t => nb[t] >= min), ...l.filter(t => !(nb[t] >= min)), ...melange(ok.filter(t => deja.includes(t))), ...melange(Object.keys(THEMES).filter(t => !ok.includes(t)))];
  return out.slice(0, n);
}
/** Questions d'un thème, une par niveau demandé. Une question déjà posée ne revient que si ce niveau, et les niveaux voisins, sont épuisés. */
export function tirerDuTheme(th, plan) { const l = cibler('buzz', ORALES.filter(x => x.th === th && bonne(x.b)(x)), 8), f = neuve(lireVues()), out = parNiveau(l.filter(f), plan); return [...out, ...parNiveau(l.filter(x => !f(x)), plan.slice(out.length))]; }
/** Catégorie d'un thème de L'Échelle ou de La Grille, pour son dessin. */
export const categorie = titre => BANQUES.echelle.find(x => x.q === titre)?.th;
export function tirerStyles(n, deja = [], exclus = []) {
  const tous = Object.keys(STYLES), ok = tous.filter(s => !exclus.includes(s) && !styleVide(s)), out = [], autreFam = s => !out.some(o => famille[o] === famille[s]);
  while (out.length < n) { // d'abord des styles neufs de familles différentes, puis ce qui reste
    const l = [ok.filter(s => !deja.includes(s) && autreFam(s)), ok.filter(s => !deja.includes(s)), ok, tous].map(x => x.filter(s => !out.includes(s))).find(x => x.length); if (!l) break;
    out.push(auPoids(l.map(s => [s, POIDS[s]])));
  }
  return out;
}
export function tirerDuStyle(s, n) {
  const v = new Set(lireVues().btm || []), l = melange(cibler('btm', BANQUES.btm.filter(x => styles(x).includes(s) && bonne('btm')(x)), n)), tri = [...l.filter(x => !v.has(cle(x))), ...l.filter(x => v.has(cle(x)))];
  if (!DECENNIES.has(s)) return tri.slice(0, n);
  const a = [tri.filter(francaise), tri.filter(x => !francaise(x))], out = []; if (Math.random() < .5) a.reverse();
  while (out.length < n && (a[0].length || a[1].length)) { const x = a[0].shift(); if (x) out.push(x); a.reverse(); } // une française, une étrangère, et ainsi de suite
  return out;
}
/** Ce qu'on annonce avant l'extrait : « Chanson française, années 80 », « Rock », « Années 90 ». */
export const nomStyle = x => { const l = styles(x), d = l.find(t => DECENNIES.has(t)), g = francaise(x) ? 'Chanson française' : l.find(t => !DECENNIES.has(t)); const n = STYLES[g] || g; return n && d ? `${n}, ${STYLES[d].toLowerCase()}` : n || STYLES[d]; };
