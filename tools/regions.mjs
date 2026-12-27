// Ajoute les 13 régions à la carte de France d'« Où est-ce ? » : node tools/regions.mjs <regions.geojson>   (à relancer après tools/cartes.mjs)
// Contours des régions : IGN et Insee, simplifiés par Grégoire David (github.com/gregoiredavid/france-geojson), Licence Ouverte.
import fs from 'fs'; import { versCarte } from '../js/cartes.js';
const F = 'img/cartes/france.svg', R = JSON.parse(fs.readFileSync(process.argv[2])).features; let svg = fs.readFileSync(F, 'utf8').replace(/<g id="regions">[\s\S]*?<\/g><!--fin-->/, '');
const [, L, H] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number), pt = ([lon, lat]) => { const [x, y] = versCarte('france', lat, lon); return [x * L, y * H]; };
const TEINTES = { 11: '#F3C9A5', 24: '#FBE7A8', 27: '#D9E8C2', 28: '#CFE6E8', 32: '#F6D3DA', 44: '#FBE7A8', 52: '#F6D3DA', 53: '#D9E8C2', 75: '#D9E8C2', 76: '#F6D3DA', 84: '#CFE6E8', 93: '#FBE7A8', 94: '#CFE6E8' };
// [longitude, latitude, lignes] : là où le nom tient sans toucher une frontière
const NOMS = { 11: [2.5, 48.68, 'Île-de-', 'France'], 24: [1.55, 47.45, 'Centre-', 'Val de Loire'], 27: [4.75, 47.15, 'Bourgogne-', 'Franche-Comté'], 28: [.05, 49.0, 'Normandie'], 32: [2.75, 50.0, 'Hauts-de-', 'France'], 44: [5.75, 48.75, 'Grand Est'], 52: [-.75, 47.4, 'Pays de', 'la Loire'], 53: [-2.95, 48.2, 'Bretagne'], 75: [.35, 45.25, 'Nouvelle-', 'Aquitaine'], 76: [2.2, 43.75, 'Occitanie'], 84: [4.4, 45.5, 'Auvergne-', 'Rhône-Alpes'], 93: [6.2, 43.82, 'Provence-Alpes-', 'Côte d’Azur'], 94: [9.1, 42.2, 'Corse'] };
const polys = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
const leger = (l, pas) => l.filter((p, i) => { if (!i || i === l.length - 1) { leger.d = p; return true; } if (Math.hypot(p[0] - leger.d[0], p[1] - leger.d[1]) < pas) return false; leger.d = p; return true; });
const trait = (l, z = '') => 'M' + l.map(p => p.map(v => v.toFixed(1)).join()).join('L') + z;
const fonds = R.map(f => `<path fill="${TEINTES[+f.properties.code]}" d="${polys(f).map(p => trait(leger(p[0].map(pt), 3), 'Z')).join('')}"/>`).join('');
// Une frontière, c'est un côté que deux régions partagent : le littoral reste celui de la carte.
const cotes = new Map(), nom = p => p.map(v => v.toFixed(4)).join(); for (const f of R) for (const p of polys(f)) for (const a of p) a.forEach((q, i) => { if (!i) return; const k = [nom(a[i - 1]), nom(q)].sort().join('|'); cotes.set(k, (cotes.get(k) || 0) + 1); });
const lignes = []; for (const [k, n] of cotes) if (n > 1) { const [a, b] = k.split('|'), d = lignes.at(-1); if (d && d.at(-1) === a) d.push(b); else if (d && d.at(-1) === b) d.push(a); else if (d?.length === 2 && d[0] === a) { d.reverse(); d.push(b); } else if (d?.length === 2 && d[0] === b) { d.reverse(); d.push(a); } else lignes.push([a, b]); }
const bords = lignes.map(l => trait(leger(l.map(s => pt(s.split(',').map(Number))), 3))).join('');
const noms = Object.values(NOMS).map(([lon, lat, ...t]) => { const [x, y] = pt([lon, lat]); return t.map((m, i) => `<text x="${x.toFixed(0)}" y="${(y + (i - (t.length - 1) / 2) * 31 + 10).toFixed(0)}">${m}</text>`).join(''); }).join('');
const pays = svg.match(/<path[^>]*fill="#FFF6DC"[^>]*>/g) || []; if (pays.length !== 1) throw new Error(`La France est introuvable (${pays.length})`); const d = pays[0].match(/ d="([^"]+)"/)[1];
svg = svg.replace(pays[0], x => `${x}<g id="regions"><clipPath id="terre"><path d="${d}"/></clipPath><g clip-path="url(#terre)" stroke="none">${fonds}</g><path d="${bords}" fill="none" stroke="#8A6A2A" stroke-width="3" stroke-linejoin="round" stroke-opacity=".75"/><g font-family="Verdana,Geneva,sans-serif" font-size="27" font-weight="700" stroke="none" fill="#4A3A1C" fill-opacity=".78" text-anchor="middle">${noms}</g></g><!--fin-->`);
fs.writeFileSync(F, svg); console.log(R.length, 'régions,', lignes.length, 'bouts de frontière,', Math.round(svg.length / 1024), 'Ko');
