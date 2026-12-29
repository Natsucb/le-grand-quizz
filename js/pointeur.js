// « Où est-ce ? » sur le téléphone : un appui pose le point, deux doigts zooment, un doigt promène la carte. Les boutons + et − font la même chose.
import { h, ico, teinte } from './ui.js'; import { CARTES, forme } from './cartes.js';
const ZOOM = { monde: 4, europe: 3, france: 2.6 }, FORT = { monde: 16, europe: 10, france: 9 }, CADRE = 1.12, H = 1 / CADRE, entre = (v, a, b) => Math.min(b, Math.max(a, v));
/** Largeur du cadre : 1. Renvoie la place du plan, gardé dans le cadre (centré s'il est moins haut). */
function plan(m, c) { const l = m.z, ht = l / forme(c); return { l, ht, x: entre(m.vx, 1 - l, 0), y: ht <= H ? (H - ht) / 2 : entre(m.vy, H - ht, 0) }; }
const pc = v => (100 * v).toFixed(2) + '%', LARGE = 1600;
const styles = (m, c) => { const p = plan(m, c), k = LARGE / p.l; return { plan: `width:${pc(p.l)};left:${pc(p.x)};top:${pc(p.y * CADRE)}`, vue: `${(-p.x * k).toFixed(1)} ${(-p.y * k).toFixed(1)} ${k.toFixed(1)} ${(H * k).toFixed(1)}`, pin: m.x == null ? 'display:none' : `left:${pc(p.x + m.x * p.l)};top:${pc((p.y + m.y * p.ht) * CADRE)}` }; };
/** Change le zoom en gardant sous le doigt l'endroit (u, v) du cadre. */
function zoomer(m, c, z, u = .5, v = H / 2) { const p = plan(m, c), a = (u - p.x) / p.l, b = (v - p.y) / p.ht; m.z = entre(z, 1, FORT[c]); m.vx = u - a * m.z; m.vy = v - b * m.z / forme(c); const q = plan(m, c); m.vx = q.x; m.vy = q.y; }
const neuve = () => ({ x: null, y: null, vx: 0, vy: 0, z: 1 });
/* La carte est dessinée dans la page, pas affichée comme une image : elle reste nette même très grossie. En attendant, ou si elle n'arrive pas, l'image prend sa place. */
const dessins = {}; const dessin = c => { if (dessins[c] === undefined) { dessins[c] = null; fetch(`img/cartes/${c}.svg`).then(r => r.ok ? r.text() : '').then(t => { dessins[c] = t.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace('<rect width="100%" height="100%"', '<rect x="-2000" y="-2000" width="6000" height="6000"'); document.querySelectorAll(`[data-carte=${c}]`).forEach(n => n.dispatchEvent(new Event('dessinee', { bubbles: true }))); }).catch(() => { delete dessins[c]; }); } return dessins[c]; };
const fond = (c, s) => { const d = dessin(c); return d ? `<svg viewBox="${s.vue}" role="img" aria-label="${h(CARTES[c].nom)}">${d}</svg>` : `<img src="img/cartes/${c}.svg" alt="${h(CARTES[c].nom)}" draggable="false" style="${s.plan}">`; };
/** b : le brouillon de la question, pour garder le point et le zoom si l'écran est redessiné. */
export function carteTactile(i, e, b) {
  const m = i.fait ? { ...neuve(), ...b.lieu, ...i.fait } : b.lieu ||= neuve(), s = styles(m, i.c);
  return `<div class="pointeur ${i.fait ? 'fait' : ''}" data-carte="${i.c}" style="${teinte(e.c)}"><div class="fond-c">${fond(i.c, s)}</div><i class="pin" style="${s.pin}"></i>${i.fait ? '' : `<div class="loupes"><button data-zoom="1.8" aria-label="Zoomer" ${m.z >= FORT[i.c] ? 'disabled' : ''}>${ico('plus')}</button><button data-zoom=".55" aria-label="Dézoomer" ${m.z > 1 ? '' : 'disabled'}>${ico('minus')}</button></div>`}</div>${i.fait ? '<p class="patience">Point validé</p>' : `<p class="patience" data-conseil>${conseil(m)}</p><div class="duo"><button class="b" data-large ${m.z > 1 ? '' : 'disabled'}>${ico('full')}<span>Voir tout</span></button><button class="b ok" data-place ${m.x == null ? 'disabled' : ''}>${ico('ok')}<span>Valider</span></button></div>`}`;
}
const conseil = m => m.x == null ? 'Touchez la carte pour poser votre point' : m.z > 1 ? 'Zoomez avec deux doigts, et touchez pour corriger' : 'Touchez la carte pour déplacer votre point';
/** lire() : le brouillon, ou rien si ce n'est pas le moment ; dire(point, fini) prévient le maître du jeu. */
export function brancherCarte(app, lire, dire) {
  const doigts = new Map(); let d = null, image = 0, dernier = null; // d : le geste en cours ; dernier : l'appui d'avant, pour reconnaître un double appui
  const cadre = () => app.querySelector('[data-carte]'), place = (n, x, y) => { const r = n.getBoundingClientRect(); return [(x - r.x - n.clientLeft) / n.clientWidth, (y - r.y - n.clientTop) / n.clientWidth]; };
  const maj = glisse => { cancelAnimationFrame(image); image = requestAnimationFrame(() => { const n = cadre(), m = lire()?.lieu; if (!n || !m) return; const c = n.dataset.carte, s = styles(m, c), v = n.querySelector('svg'); n.classList.toggle('glisse', !!glisse || !!n.querySelector('.fond-c svg')); if (n.querySelector('.fond-c img')) n.querySelector('.fond-c img').style.cssText = s.plan; else n.querySelector('.fond-c svg')?.setAttribute('viewBox', s.vue); n.querySelector('.pin').style.cssText = s.pin; app.querySelector('[data-large]').disabled = m.z <= 1; app.querySelector('[data-place]').disabled = m.x == null; app.querySelector('[data-conseil]').textContent = conseil(m); const [plus, moins] = n.querySelectorAll('[data-zoom]'); plus.disabled = m.z >= FORT[c]; moins.disabled = m.z <= 1; }); };
  /** Va en douceur vers un autre zoom. */
  let vol = 0; const voler = (m, c, z, u, v) => { cancelAnimationFrame(vol); const z0 = m.z, t0 = performance.now(), z1 = entre(z, 1, FORT[c]); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { zoomer(m, c, z1, u, v); return maj(); } const pas = t => { const k = Math.min(1, (t - t0) / 260), e = 1 - (1 - k) ** 3; zoomer(m, c, z0 * (z1 / z0) ** e, u, v); maj(true); if (k < 1) vol = requestAnimationFrame(pas); }; vol = requestAnimationFrame(pas); };
  const partir = n => { const m = lire()?.lieu, l = [...doigts.values()], p = plan(m, n.dataset.carte); const [a, b] = l; d = { loin: d?.loin || l.length > 1, x: a[0], y: a[1], vx: p.x, vy: p.y, z: m.z, ec: b && Math.hypot(a[0] - b[0], a[1] - b[1]), mi: b && place(n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; };
  app.addEventListener('dessinee', () => { const n = cadre(), m = lire()?.lieu; if (n?.querySelector('.fond-c img')) n.querySelector('.fond-c').innerHTML = fond(n.dataset.carte, styles(m || neuve(), n.dataset.carte)); });
  app.addEventListener('pointerdown', ev => { const n = ev.target.closest('[data-carte]'); if (!n || !lire()?.lieu || ev.target.closest('[data-zoom]')) return; cancelAnimationFrame(vol); if (ev.isPrimary) { doigts.clear(); d = null; } if (doigts.size > 1) return; doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); partir(n); });
  addEventListener('pointermove', ev => {
    const n = d && cadre(), m = lire()?.lieu; if (!n || !m || !doigts.has(ev.pointerId)) return; doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); const c = n.dataset.carte, [a, b] = [...doigts.values()], l = n.clientWidth;
    if (b) { const [u, v] = place(n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); m.z = d.z; m.vx = d.vx; m.vy = d.vy; zoomer(m, c, d.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(20, d.ec), ...d.mi); m.vx += u - d.mi[0]; m.vy += v - d.mi[1]; }
    else { const x = a[0] - d.x, y = a[1] - d.y; if (Math.hypot(x, y) > 9) d.loin = true; if (!d.loin || m.z <= 1) return; m.vx = d.vx + x / l; m.vy = d.vy + y / l; }
    const p = plan(m, c); m.vx = p.x; m.vy = p.y; maj(true);
  });
  addEventListener('pointercancel', ev => { doigts.delete(ev.pointerId); if (!doigts.size) d = null; });
  addEventListener('pointerup', ev => {
    if (!doigts.delete(ev.pointerId)) return; const n = d && cadre(), m = lire()?.lieu; if (doigts.size) { if (n && m) partir(n); return; }
    const g = d; d = null; if (!n || !m || g.loin && m.z > 1) return; const c = n.dataset.carte, [u, v] = place(n, ev.clientX, ev.clientY), p = plan(m, c); if (g.loin || u < 0 || v < 0 || u > 1 || v > H) return;
    const double = dernier && Date.now() - dernier.t < 330 && Math.hypot(u - dernier.u, v - dernier.v) < .09; dernier = double ? null : { t: Date.now(), u, v };
    if (double) return voler(m, c, m.z * 2, u, v); // le point est déjà posé : on grossit dessus
    m.x = entre((u - p.x) / p.l, 0, 1); m.y = entre((v - p.y) / p.ht, 0, 1); if (m.z <= 1) { voler(m, c, ZOOM[c], u, v); dernier = null; } maj(); dire(m, false);
  });
  app.addEventListener('wheel', ev => { const n = ev.target.closest('[data-carte]'), m = lire()?.lieu; if (!n || !m) return; ev.preventDefault(); cancelAnimationFrame(vol); zoomer(m, n.dataset.carte, m.z * Math.exp(-ev.deltaY * .0022), ...place(n, ev.clientX, ev.clientY)); maj(true); }, { passive: false });
  app.addEventListener('click', ev => {
    const m = lire()?.lieu, b = ev.target.closest('[data-large],[data-place],[data-zoom]'), n = cadre(); if (!m || !b || b.disabled) return; const c = n.dataset.carte;
    if (b.dataset.zoom) { const p = plan(m, c), u = m.x == null ? .5 : p.x + m.x * p.l, v = m.x == null ? H / 2 : p.y + m.y * p.ht, vu = u > 0 && u < 1 && v > 0 && v < H; voler(m, c, m.z * b.dataset.zoom, vu ? u : .5, vu ? v : H / 2); } // on grossit autour du point s'il est visible
    else if (b.dataset.large !== undefined) voler(m, c, 1); else if (m.x != null) dire(m, true);
  });
}
