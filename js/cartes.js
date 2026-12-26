// Les trois cartes d'« Où est-ce ? » : passer d'un endroit du globe à un point du dessin, et l'inverse. Les dessins (img/cartes) sont faits par tools/cartes.mjs avec les mêmes formules.
const R = Math.PI / 180;
/** Cylindrique de Miller : le planisphère habituel, sans gonfler autant les pôles. */
const miller = { v: (lon, lat) => [lon * R, 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * R))], de: (x, y) => [x / R, (Math.atan(Math.exp(.8 * y)) - Math.PI / 4) / .4 / R] };
/** Conique conforme : la forme que l'on connaît pour la France et l'Europe. l0 : méridien du milieu ; a, b : parallèles de référence. */
function conique(l0, a, b) {
  const t = p => Math.tan(Math.PI / 4 + p / 2), n = Math.log(Math.cos(a * R) / Math.cos(b * R)) / Math.log(t(b * R) / t(a * R)), F = Math.cos(a * R) * t(a * R) ** n / n;
  return { v(lon, lat) { const r = F / t(lat * R) ** n, w = n * (lon - l0) * R; return [r * Math.sin(w), -r * Math.cos(w)]; }, de(x, y) { const r = Math.sign(n) * Math.hypot(x, y), w = Math.atan2(x, -y); return [l0 + w / n / R, (2 * Math.atan((F / r) ** (1 / n)) - Math.PI / 2) / R]; } };
}
// p : projection ; x, y, l, h : la partie montrée (en unités de projection, y vers le haut) ; pile : à moins de tant de kilomètres, c'est « pile dessus ».
const boite = (p, x0, x1, y0, y1) => ({ p, x: x0, y: y1, l: x1 - x0, h: y1 - y0 });
const E = conique(14, 40, 62), F = conique(2.6, 43.5, 49.5);
export const CARTES = {
  monde: { nom: 'Le monde', ...boite(miller, -172 * R, 180 * R, miller.v(0, -59)[1], miller.v(0, 77)[1]), pile: 150 },
  europe: { nom: 'L’Europe', ...boite(E, -.42, .37, E.v(14, 34)[1], E.v(14, 72.8)[1]), pile: 60 },
  france: { nom: 'La France', ...boite(F, -.115, .115, F.v(2.6, 41.2)[1], F.v(2.6, 51.4)[1]), pile: 25 }
};
export const forme = c => CARTES[c].l / CARTES[c].h;
/** Position sur le dessin, de 0 à 1, depuis le coin en haut à gauche. */
export const versCarte = (c, lat, lon) => { const k = CARTES[c], [x, y] = k.p.v(lon, lat); return [(x - k.x) / k.l, (k.y - y) / k.h]; };
export const versGlobe = (c, x, y) => { const k = CARTES[c], [lon, lat] = k.p.de(k.x + x * k.l, k.y - y * k.h); return [lat, lon]; };
/** Distance à vol d'oiseau, en kilomètres. */
export function distance([a, b], [c, d]) { const s = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(s))); }
export const enKm = d => d < 10 ? `${Math.max(1, Math.round(d))} km` : `${(d < 100 ? Math.round(d) : d < 1000 ? Math.round(d / 5) * 5 : Math.round(d / 50) * 50).toLocaleString('fr-FR')} km`;
