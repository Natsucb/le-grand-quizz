// « Où est-ce ? » sur le téléphone : un premier appui pose le point et grossit la carte, les suivants le déplacent, et on glisse le doigt pour se promener.
import { h, ico, teinte } from './ui.js'; import { CARTES, forme } from './cartes.js';
const ZOOM = { monde: 4, europe: 3, france: 2.6 }, CADRE = 1.12, entre = (v, a, b) => Math.min(b, Math.max(a, v));
/** Largeur du cadre : 1. Renvoie la place du plan, gardé dans le cadre (centré s'il est moins haut). */
function plan(m, c) { const l = m.z, ht = l / forme(c), H = 1 / CADRE; return { l, ht, x: entre(m.vx, 1 - l, 0), y: ht <= H ? (H - ht) / 2 : entre(m.vy, H - ht, 0) }; }
const styles = (m, c) => { const p = plan(m, c), pc = v => (100 * v).toFixed(2) + '%'; return { plan: `width:${pc(p.l)};left:${pc(p.x)};top:${pc(p.y * CADRE)}`, pin: m.x == null ? 'display:none' : `left:${pc(p.x + m.x * p.l)};top:${pc((p.y + m.y * p.ht) * CADRE)}` }; };
const neuve = () => ({ x: null, y: null, vx: 0, vy: 0, z: 1 });
/** b : le brouillon de la question, pour garder le point et le zoom si l'écran est redessiné. */
export function carteTactile(i, e, b) {
  const m = i.fait ? { ...neuve(), ...b.lieu, ...i.fait } : b.lieu ||= neuve(), s = styles(m, i.c);
  return `<div class="pointeur ${i.fait ? 'fait' : ''}" data-carte="${i.c}" style="${teinte(e.c)}"><img src="img/cartes/${i.c}.svg" alt="${h(CARTES[i.c].nom)}" draggable="false" style="${s.plan}"><i class="pin" style="${s.pin}"></i></div>${i.fait ? '<p class="patience">Point validé</p>' : `<p class="patience" data-conseil>${conseil(m)}</p><div class="duo"><button class="b" data-large ${m.z > 1 ? '' : 'disabled'}>${ico('full')}<span>Voir tout</span></button><button class="b ok" data-place ${m.x == null ? 'disabled' : ''}>${ico('ok')}<span>Valider</span></button></div>`}`;
}
const conseil = m => m.x == null ? 'Touchez la carte pour poser votre point' : m.z > 1 ? 'Touchez encore pour corriger, glissez pour bouger la carte' : 'Touchez la carte pour déplacer votre point';
/** lire() : le brouillon, ou rien si ce n'est pas le moment ; dire(point, fini) prévient le maître du jeu. */
export function brancherCarte(app, lire, dire) {
  let d = null; const maj = (glisse) => { const n = app.querySelector('[data-carte]'), m = lire()?.lieu; if (!n || !m) return; const s = styles(m, n.dataset.carte); n.classList.toggle('glisse', !!glisse); n.querySelector('img').style.cssText = s.plan; n.querySelector('.pin').style.cssText = s.pin; app.querySelector('[data-large]').disabled = m.z <= 1; app.querySelector('[data-place]').disabled = m.x == null; app.querySelector('[data-conseil]').textContent = conseil(m); };
  app.addEventListener('pointerdown', ev => { const n = ev.target.closest('[data-carte]'), m = lire()?.lieu; if (!n || !m || !ev.isPrimary) return; const p = plan(m, n.dataset.carte); d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, vx: p.x, vy: p.y, loin: false }; });
  addEventListener('pointermove', ev => { const n = d && app.querySelector('[data-carte]'), m = lire()?.lieu; if (!n || !m || ev.pointerId !== d.id) return; const l = n.clientWidth, a = ev.clientX - d.x, b = ev.clientY - d.y; if (Math.hypot(a, b) > 9) d.loin = true; if (d.loin && m.z > 1) { m.vx = d.vx + a / l; m.vy = d.vy + b / l; const p = plan(m, n.dataset.carte); m.vx = p.x; m.vy = p.y; maj(true); } });
  addEventListener('pointercancel', () => { d = null; });
  addEventListener('pointerup', ev => {
    const n = d && app.querySelector('[data-carte]'), m = lire()?.lieu, g = d; d = null; if (!n || !m || ev.pointerId !== g.id || g.loin && m.z > 1) return;
    const c = n.dataset.carte, r = n.getBoundingClientRect(), u = (ev.clientX - r.x - n.clientLeft) / n.clientWidth, v = (ev.clientY - r.y - n.clientTop) / n.clientWidth, p = plan(m, c); if (u < 0 || v < 0 || u > 1 || v > 1 / CADRE) return;
    m.x = entre((u - p.x) / p.l, 0, 1); m.y = entre((v - p.y) / p.ht, 0, 1);
    if (m.z <= 1) { m.z = ZOOM[c]; m.vx = .5 - m.x * m.z; m.vy = .5 / CADRE - m.y * m.z / forme(c); const q = plan(m, c); m.vx = q.x; m.vy = q.y; }
    maj(); dire(m, false);
  });
  app.addEventListener('click', ev => { const m = lire()?.lieu, b = ev.target.closest('[data-large],[data-place]'); if (!m || !b || b.disabled) return; if (b.dataset.large !== undefined) { Object.assign(m, { z: 1, vx: 0, vy: 0 }); maj(); } else if (m.x != null) dire(m, true); });
}
