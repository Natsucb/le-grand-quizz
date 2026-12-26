// Les mascottes des équipes, dessinées en SVG. Chacune a un corps, deux bras et un visage qui change selon l'humeur.
const K = '#16103A', T = `stroke="${K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const f = (d, c, p = '') => `<path d="${d}" fill="${c}" ${T} ${p}/>`, o = (x, y, rx, ry, c, p = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${p}/>`, t = (d, c = K, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const r = (x, y, w, h, a, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${a}" fill="${c}" ${T}/>`;
// c : couleur des bras et des pieds ; b : épaules [gauche, droite, hauteur] ; v : visage [centre x, centre y, écart des yeux, taille] ; bec : le dessin remplace la bouche
export const MASCOTTES = {
  cornichon: { n: 'Cornichon', c: '#5FB33A', b: [66, 134, 118], v: [100, 82, 19, 1],
    d: f('M100 34q-4-14 10-20', 'none') + f('M100 26c26 0 38 20 38 46v78c0 26-14 40-38 40s-38-14-38-40V72c0-26 12-46 38-46z', '#6CC644') + o(80, 48, 5, 7, '#4C9A2C') + o(122, 56, 5, 7, '#4C9A2C') + o(78, 132, 5, 7, '#4C9A2C') + o(120, 142, 5, 7, '#4C9A2C') + o(97, 162, 5, 7, '#4C9A2C') + o(102, 40, 4, 5, '#4C9A2C') + t('M74 72c0-14 4-24 11-29', '#A6E583', 6) },
  poulpe: { n: 'Poulpe', c: '#B07CFF', b: [50, 150, 120], v: [100, 90, 24, 1.15],
    d: f('M38 104C34 20 166 20 162 104c0 22 4 34 14 48 8 14-10 28-22 14-2 22-24 26-30 8-4 20-28 20-32 0-8 18-28 12-30-8-14 12-30-2-22-14 10-14 14-26 14-48z', '#A66BFF') + o(66, 158, 5, 5, '#D9C2FF') + o(108, 164, 5, 5, '#D9C2FF') + o(140, 154, 5, 5, '#D9C2FF') + t('M60 66c5-13 14-20 24-23', '#D9C2FF', 7) },
  mamie: { n: 'Mamie', c: '#F4B58C', b: [58, 142, 142], v: [100, 84, 20, .95],
    d: o(100, 24, 24, 20, '#D9DBE8', T) + f('M56 132h88l12 58H44z', '#E8447F') + o(100, 80, 54, 52, '#D9DBE8', T) + o(100, 88, 41, 40, '#FFD2B0', T) + f('M60 76c2-30 78-30 80 0-16-12-24-14-40-14s-26 4-40 14z', '#EEF0F8') + f('M104 142l-14 20h10l-4 18 18-24h-11l7-14z', '#FFC61A', 'stroke-width="4"'),
    a: `<g fill="none" stroke="${K}" stroke-width="5"><circle cx="80" cy="84" r="15.5"/><circle cx="120" cy="84" r="15.5"/><path d="M95.500 82q4.500-4 9 0"/></g>` },
  robot: { n: 'Robot', c: '#8FA3BF', b: [54, 146, 146], v: [100, 82, 22, 1.05],
    d: t('M100 40V18') + o(100, 15, 9, 9, '#FF4B3E', T) + r(60, 128, 80, 60, 14, '#8FA3BF') + r(30, 70, 16, 30, 6, '#FFC61A') + r(154, 70, 16, 30, 6, '#FFC61A') + r(42, 36, 116, 92, 22, '#B9C9DE') + `<rect x="55" y="50" width="90" height="64" rx="14" fill="#E9F7FF"/>` + o(84, 156, 7, 7, '#FF4B3E') + o(104, 156, 7, 7, '#FFC61A') + t('M120 150v13') },
  chat: { n: 'Chat', c: '#FF9A3D', b: [60, 140, 146], v: [100, 86, 23, 1.05],
    d: f('M142 176c34 2 40-28 26-44', 'none', 'stroke-width="18"') + t('M142 176c34 2 40-28 26-44', '#FF9A3D', 9) + f('M66 124h68l10 66H56z', '#FF9A3D') + o(100, 166, 21, 22, '#FFE1BF') + f('M48 74L46 22l36 22c12-4 24-4 36 0l36-22-2 52c8 40-20 60-52 60s-60-20-52-60z', '#FF9A3D') + f('M56 40l4 14 10-8z', '#FFB9C9', 'stroke="none"') + f('M144 40l-4 14-10-8z', '#FFB9C9', 'stroke="none"') + t('M100 44v15M85 47l3 11M115 47l-3 11', '#D9701A') + t('M30 92l22 4M30 110l22-4M170 92l-22 4M170 110l-22-4', K, 4) },
  canard: { n: 'Canard', c: '#FFD23C', b: [56, 144, 134], v: [100, 70, 21, 1], bec: '#FF8A1F',
    d: f('M90 28c-8-12 0-22 6-16 2-10 14-8 12 2 8-2 10 8 0 14z', '#FFD23C') + f('M100 24c34 0 48 24 46 48-2 16-6 22-2 32 12 14 18 30 14 48-4 26-30 38-58 38s-54-12-58-38c-4-18 2-34 14-48 4-10 0-16-2-32-2-24 12-48 46-48z', '#FFD23C') + o(100, 158, 32, 25, '#FFEBA0') },
  ananas: { n: 'Ananas', c: '#FFB31F', b: [58, 142, 126], v: [100, 104, 22, 1.05],
    d: f('M100 58C84 52 66 40 64 18c12 2 20 8 26 16-2-14 4-24 10-30 6 6 12 16 10 30 6-8 14-14 26-16-2 22-20 34-36 40z', '#2FA45B') + f('M100 54c32 0 50 28 50 66s-20 70-50 70-50-32-50-70 18-66 50-66z', '#FFC233') + t('M62 142l34 42M58 112l12 14M138 142l-34 42M142 112l-12 14M80 60l-16 18M120 60l16 18M100 152l22 24M100 152l-22 24', '#E08A00', 5) },
  fromage: { n: 'Fromage', c: '#FFC61A', b: [44, 156, 136], v: [96, 112, 24, 1.1],
    d: f('M34 92L126 30c22 8 38 28 40 62z', '#FFE27A') + f('M34 92h132v86c0 8-4 12-12 12H46c-8 0-12-4-12-12z', '#FFCB2E') + o(54, 168, 11, 10, '#E39B00') + o(142, 152, 13, 12, '#E39B00') + o(102, 178, 9, 7, '#E39B00') + o(120, 62, 12, 8, '#E3AE2A') + o(150, 104, 6, 6, '#E39B00') },
  fantome: { n: 'Fantôme', c: '#FFFFFF', b: [52, 148, 118], v: [100, 82, 23, 1.15],
    d: f('M100 20c36 0 54 30 54 66v92c0 14-14 14-20 2-6 14-22 14-26 0-2 14-20 14-24 0-6 14-20 12-24 0-4 10-14 8-14-4V86c0-36 18-66 54-66z', '#FFFFFF') + t('M138 72c4 30 2 60 2 92', '#D5D9F2', 9) },
  cactus: { n: 'Cactus', c: '#1FA377', b: [66, 134, 106], v: [100, 82, 19, 1],
    d: f('M100 26c24 0 36 18 36 40v88H64V66c0-22 12-40 36-40z', '#27B586') + t('M80 44v96M120 44v96M100 112v30', '#148060', 5) + f('M58 150h84l-9 40H67z', '#E8743B') + r(52, 142, 96, 16, 6, '#FF8F52') + o(112, 20, 9, 9, '#FF7BB5', T) + o(94, 18, 9, 9, '#FF7BB5', T) + o(103, 26, 7, 7, '#FFE27A', T) },
  dino: { n: 'Dino', c: '#19B5C9', b: [58, 142, 136], v: [104, 72, 24, 1.05],
    d: f('M58 26L36 30l12 18-20 8 16 16-20 12 20 12-18 16 24 6-14 20 30-2z', '#FF8A1F') + f('M104 20c36 0 54 20 52 52-1 20-10 32-22 38 14 14 22 30 20 52-2 20-20 28-52 28s-54-6-54-30c0-20 6-36 12-50-10-10-12-24-12-40 0-32 24-50 56-50z', '#22C3DD') + f('M104 126c22 0 32 18 30 38-2 14-14 20-30 20s-30-8-30-22c0-20 10-36 30-36z', '#C9F6FF', 'stroke="none"') + t('M80 150h48M82 166h44', '#8ADDEA', 4) },
  pingouin: { n: 'Pingouin', c: '#39477F', b: [54, 146, 116], v: [100, 74, 18, 1], bec: '#FF8A1F',
    d: f('M100 20c36 0 50 28 50 64 6 20 10 38 8 60-2 34-28 46-58 46s-56-12-58-46c-2-22 2-40 8-60 0-36 14-64 50-64z', '#39477F') + f('M100 62c8-22 38-16 36 14 6 22 12 40 10 64-2 28-22 40-46 40s-44-12-46-40c-2-24 4-42 10-64-2-30 28-36 36-14z', '#FFFFFF', 'stroke="none"') + f('M100 126l-22-10v22zM100 126l22-10v22z', '#FF4B3E', 'stroke-width="5"') }
};
export const LISTE_MASCOTTES = Object.keys(MASCOTTES);
/* Humeurs : calme, parle (a la main), joie, triste, dodo. */
function visage([x, y, e, k], bec, hum) {
  const g = x - e, d = x + e, by = y + 22 * k, oeil = (X, s) => ({
    calme: `<g class="oeil">${o(X, y, 7.500 * k, 9.500 * k, K)}${o(X + 2.500 * k, y - 3.500 * k, 2.600 * k, 3 * k, '#fff')}</g>`,
    parle: `<g class="oeil">${o(X, y - 1, 9.500 * k, 11.500 * k, K)}${o(X + 3 * k, y - 5 * k, 3.600 * k, 4 * k, '#fff')}</g>`,
    joie: t(`M${X - 9 * k} ${y + 4 * k}q${9 * k} ${-14 * k} ${18 * k} 0`), dodo: t(`M${X - 9 * k} ${y}q${9 * k} ${9 * k} ${18 * k} 0`),
    triste: `${o(X, y + 2, 6.500 * k, 8 * k, K)}${o(X + 2 * k, y - 1, 2.200 * k, 2.600 * k, '#fff')}${t(`M${X - 9 * k * s} ${y - 9 * k}L${X + 8 * k * s} ${y - 16 * k}`, K, 5)}`
  })[hum];
  const bouche = bec ? (['joie', 'parle'].includes(hum) ? f(`M${x - 17 * k} ${by - 4}h${34 * k}q${-6 * k} ${27 * k} ${-17 * k} ${27 * k}t${-17 * k} ${-27 * k}z`, '#C22F2F') + f(`M${x - 21 * k} ${by - 1}q${21 * k} ${-23 * k} ${42 * k} 0q${-21 * k} ${8 * k} ${-42 * k} 0z`, bec) : f(`M${x - 19 * k} ${by + (hum === 'triste' ? 7 : 2)}q${19 * k} ${-24 * k} ${38 * k} 0q${-19 * k} ${hum === 'triste' ? -2 : 17 * k} ${-38 * k} 0z`, bec)) : {
    calme: t(`M${x - 10 * k} ${by - 2}q${10 * k} ${10 * k} ${20 * k} 0`), dodo: o(x, by + 3, 4.500 * k, 5.500 * k, K), triste: t(`M${x - 10 * k} ${by + 7}q${10 * k} ${-12 * k} ${20 * k} 0`),
    joie: f(`M${x - 15 * k} ${by - 4}h${30 * k}q0 ${22 * k} ${-15 * k} ${22 * k}t${-15 * k} ${-22 * k}z`, '#C22F2F', 'stroke-width="5"') + o(x, by + 11 * k, 7 * k, 4 * k, '#FF9DB0'), parle: f(`M${x - 8 * k} ${by + 2}a${8 * k} ${8 * k} 0 1 1 ${16 * k} 0a${8 * k} ${9 * k} 0 1 1 ${-16 * k} 0z`, '#C22F2F', 'stroke-width="5"')
  }[hum];
  const joues = ['joie', 'calme'].includes(hum) ? o(g - 12 * k, y + 14 * k, 6 * k, 4 * k, '#FF6F91', 'opacity=".55"') + o(d + 12 * k, y + 14 * k, 6 * k, 4 * k, '#FF6F91', 'opacity=".55"') : '';
  return joues + oeil(g, 1) + oeil(d, -1) + `<g class="bouche">${bouche}</g>` + (hum === 'triste' ? `<path class="larme" d="M${d + 9 * k} ${y + 12}q8 11 0 15q-8-4 0-15z" fill="#7FD6FF" stroke="${K}" stroke-width="3"/>` : '');
}
const COURONNE = `<g class="couronne">${f('M66 30L58-8l24 16L100-16l18 24 24-16-8 38z', '#FFC61A')}${o(100, 16, 5, 5, '#E5342B')}${o(80, 19, 4, 4, '#2447F9')}${o(120, 19, 4, 4, '#2447F9')}</g>`;
const HAUT = { cornichon: 6, poulpe: 26, mamie: 2, robot: 2, chat: 24, canard: 10, ananas: 6, fromage: 34, fantome: 4, cactus: 6, dino: 6, pingouin: 6 };
const membre = (d, c) => t(d, K, 21) + t(d, c, 10);
/** Une mascotte entière. hum : son humeur ; roi : avec la couronne. C'est la même qu'à la télé, photographiée d'avance (tools/rendus.mjs) ; si l'image manque, on la dessine. */
export const mascotte = (k, hum = 'calme', roi = false) => { if (!MASCOTTES[k]) k = 'cornichon'; const r = roi ? '-roi' : ''; return `<img class="masc r3 h-${hum}${r}" src="img/3d/${k}-${roi ? 'joie' : hum}${r}.webp" width="480" height="${roi ? 640 : 540}" alt="" decoding="sync" draggable="false" data-m="${k},${hum},${r}">`; };
if (typeof document !== 'undefined') document.addEventListener('error', ev => { const m = ev.target.dataset?.m; if (m) { const [k, hum, r] = m.split(','); ev.target.outerHTML = dessin(k, hum, !!r); } }, true);
export function dessin(k, hum = 'calme', roi = false) {
  const m = MASCOTTES[k] || MASCOTTES.cornichon, [g, d, y] = m.b, bras = { calme: [[-22, 22], [22, 22]], dodo: [[-14, 30], [14, 30]], triste: [[-12, 34], [12, 34]], joie: [[-26, -44], [26, -44]], parle: [[-22, 20], [26, -40]] }[hum];
  const bd = (x, [dx, dy], s) => `<g class="bras b${s}" style="transform-origin:${x}px ${y}px">${membre(`M${x} ${y}q${dx * 1.100} ${dy > 0 ? 2 : 6} ${dx} ${dy}`, m.c)}</g>`;
  const corps = `<g class="pieds">${o(80, 192, 17, 9, m.bec || m.c, T)}${o(120, 192, 17, 9, m.bec || m.c, T)}</g>${bd(g, bras[0], 'g')}${bd(d, bras[1], 'd')}${m.d}`;
  return `<svg class="masc h-${hum}" viewBox="-14 ${roi ? -34 : -8} 228 ${roi ? 242 : 216}" aria-hidden="true"><g class="tout"><g class="colle">${corps}</g>${corps}${visage(m.v, m.bec, hum)}${m.a || ''}${roi ? `<g transform="translate(0 ${HAUT[k] || 0})">${COURONNE}</g>` : ''}</g>${hum === 'dodo' ? '<g class="zzz"><text x="150" y="40">z</text><text x="170" y="20">Z</text></g>' : ''}</svg>`;
}
