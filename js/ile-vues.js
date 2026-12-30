// L'Île aux Couronnes, ce qu'on voit : la carte dessinée (télé sans 3D, maître du jeu, téléphones), le bandeau de la télé et les boutons de chacun. Les règles sont dans ile.js, l'île en 3D dans studio-ile.js.
import { CASES, TRACE, RIVAGE, VOLCAN, DECOR, PLACES } from './ile-carte.js';
import { SORTES, OBJETS, PAS, PRIX, REGLES } from './ile.js';
import { h, ico, ico3, teinte, pl, deEq, typo } from './ui.js'; import { EPREUVES, MODES, mode } from './epreuves.js'; import { badgeMode } from './ui.js'; import { mascotte } from './mascottes.js';

const les = n => /^les /i.test(n), vb = (n, un, des) => `${n} ${les(n) ? des : un}`, serre = x => Math.min(1, Math.max(0, x)), doux = x => x * x * (3 - 2 * x);
const nomDe = (V, id) => V.eq.find(e => e.id === id)?.n || '';
/** Les équipes, de la mieux placée à la moins bien placée : les couronnes d'abord, puis les pièces. */
export const rangs = (il, eq) => { const v = e => 1000 * (il.co[e.id] || 0) + (il.po[e.id] || 0), l = eq.filter(e => il.ordre.includes(e.id)).sort((a, b) => v(b) - v(a)); return l.map(e => ({ ...e, rang: l.findIndex(x => v(x) === v(e)) + 1 })); };

/* ---------- Où sont les équipes, à chaque instant ---------- */
const CERCLE = (n, j) => n === 1 ? [0, 0] : n === 2 ? [j ? .62 : -.62, 0] : n < 5 ? [Math.cos(j / n * 6.2832 + .8) * .72, Math.sin(j / n * 6.2832 + .8) * .72] : j ? [Math.cos(j / (n - 1) * 6.2832) * 1.2, Math.sin(j / (n - 1) * 6.2832) * 1.2] : [0, 0];
/** Le départ d'un trajet : on laisse le temps de lire le message avant de partir. */
const debut = il => il.deb + (il.et === 'case' ? 1000 : 150);
/** Suit les pions d'une image à l'autre. Rend { id : { x, y, z, k : taille, va : direction, saut : 0 à 1, reste : cases encore à faire } }. */
export function suivrePions() {
  const P = {}; let der = 0;
  return (il, t) => {
    const dt = Math.min(.1, Math.max(0, (t - der) / 1000)), neuf = !der; der = t; const la = {}, o = {}; il.ordre.forEach(id => (la[il.pos[id]] ||= []).push(id));
    for (const id of il.ordre) {
      const c = CASES[il.pos[id]], l = la[il.pos[id]], n = l.length; if (il.q && l.includes(il.q)) { l.splice(l.indexOf(il.q), 1); l.unshift(il.q); } const j = l.indexOf(id), [ex, ez] = CERCLE(n, j), but = { x: c[0] + ex, y: c[1], z: c[2] + ez }, k = n > 4 ? .74 : n > 1 ? .86 : 1, p = P[id] ||= { ...but, k };
      let saut = 0, va = null, reste = 0;
      if (il.route && id === il.q && t < debut(il) + (il.route.length - 1) * PAS) {
        const u = Math.max(0, (t - debut(il)) / PAS), i = Math.min(il.route.length - 2, Math.floor(u)), f = doux(serre((u - i) / .86)), a = CASES[il.route[i]], b = CASES[il.route[i + 1]]; saut = Math.sin(f * Math.PI); p.x = a[0] + (b[0] - a[0]) * f; p.z = a[2] + (b[2] - a[2]) * f; p.y = a[1] + (b[1] - a[1]) * f + saut * 1.15; va = [b[0] - a[0], b[2] - a[2]]; reste = (il.et === 'bouge' ? il.reste || 0 : 0) + il.route.length - 1 - (u > 0 ? Math.min(il.route.length - 1, Math.floor(u + .3)) : 0); p.arc = null; p.pas = i;
      } else if (p.arc || !neuf && Math.hypot(but.x - p.x, but.z - p.z) > 3.4) { // un échange de places, une fusée : le pion traverse l'île
        const a = p.arc ||= { x: p.x, y: p.y, z: p.z, t }, f = doux(serre((t - a.t) / 1300)), d = Math.hypot(but.x - a.x, but.z - a.z); saut = Math.sin(f * Math.PI); p.x = a.x + (but.x - a.x) * f; p.z = a.z + (but.z - a.z) * f; p.y = a.y + (but.y - a.y) * f + saut * Math.min(8, 3 + d * .25); if (f >= 1) p.arc = null;
      } else { const f = 1 - Math.exp(-dt * 9); p.x += (but.x - p.x) * f; p.y += (but.y - p.y) * f; p.z += (but.z - p.z) * f; }
      p.k += (k - p.k) * (1 - Math.exp(-dt * 7)); o[id] = { x: p.x, y: p.y, z: p.z, k: p.k, va, saut, reste, vole: !!p.arc, pas: p.pas };
    }
    return o;
  };
}

/* ---------- La carte dessinée ---------- */
const X0 = -24.4, L = 51, Y0 = -16.6, H = 33.4, px = x => +(x - X0).toFixed(2), py = (y, z) => +(z * .9 - y * .5 - Y0).toFixed(2), trait = (l, f = 0) => 'M' + l.map(([x, z]) => `${px(x)} ${py(.5, z)}`).join('L') + (f ? 'Z' : ''), dessin = (n, x, y, c, coul) => `<g transform="translate(${x - c / 2} ${y - c / 2}) scale(${c / 256})" fill="${coul}">${ico(n).replace(/<\/?svg[^>]*>/g, '')}</g>`;
let fond = ''; function dessiner() {
  if (fond) return fond; const riv = trait(RIVAGE, 1), v = [px(VOLCAN[0]), py(.8, VOLCAN[1])], arbre = ([x, y, z, , e], c, r) => `<ellipse cx="${px(x)}" cy="${py(y, z) + .2}" rx="${r * e}" ry="${r * e * .4}" fill="#1D5B2C" opacity=".25"/><circle cx="${px(x)}" cy="${py(y, z) - r * e * .6}" r="${r * e}" fill="${c}"/><circle cx="${px(x) - r * e * .28}" cy="${py(y, z) - r * e * .9}" r="${r * e * .5}" fill="#fff" opacity=".16"/>`;
  return fond = `<svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><defs><radialGradient id="ic-mer"><stop offset=".55" stop-color="#4FD0DE"/><stop offset="1" stop-color="#1B7FC4"/></radialGradient><linearGradient id="ic-roc" x2="0" y2="1"><stop stop-color="#7E6870"/><stop offset="1" stop-color="#A5918E"/></linearGradient><clipPath id="ic-cl"><path d="${riv}"/></clipPath></defs>
  <rect width="${L}" height="${H}" fill="url(#ic-mer)"/><path d="${riv}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" opacity=".28"/><path d="${riv}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linejoin="round" opacity=".55"/><path d="${riv}" transform="translate(0 .7)" fill="#C79A5B"/><g clip-path="url(#ic-cl)"><path d="${riv}" fill="#74C24F" stroke="#F6DDA0" stroke-width="4.4" stroke-linejoin="round"/></g>
  <path d="${trait(TRACE[1])}" fill="none" stroke="#B88F55" stroke-width="2" stroke-linecap="round"/><path d="${trait(TRACE[0], 1)}" fill="none" stroke="#B88F55" stroke-width="2.2"/><path d="${trait(TRACE[1])}" fill="none" stroke="#F3E3BE" stroke-width="1.5" stroke-linecap="round"/><path d="${trait(TRACE[0], 1)}" fill="none" stroke="#F3E3BE" stroke-width="1.7"/>
  <path d="M${v[0] - 4.8} ${v[1] + 2.4}Q${v[0] - 2} ${v[1] - 1.6} ${v[0] - 1.2} ${v[1] - 4.4}L${v[0] + 1.2} ${v[1] - 4.4}Q${v[0] + 2} ${v[1] - 1.6} ${v[0] + 4.8} ${v[1] + 2.4}Q${v[0]} ${v[1] + 4} ${v[0] - 4.8} ${v[1] + 2.4}Z" fill="url(#ic-roc)"/><path d="M${v[0] - 1.25} ${v[1] - 4.4}h2.5l.5 1.5q-.5 .9-1 .2-.4 2-1 .1-.5 1.1-1-.2-.4 .6-.6-.1z" fill="#FF6A1A"/><ellipse cx="${v[0]}" cy="${v[1] - 4.4}" rx="1.25" ry=".4" fill="#FFC23A"/>
  ${[...DECOR.sapin.map(a => [a[2], arbre(a, '#2E8B57', .62)]), ...DECOR.arbre.map(a => [a[2], arbre(a, '#4FAF45', .72)]), ...DECOR.palmier.map(a => [a[2], arbre(a, '#3FA34D', .5)]), ...DECOR.maison.map(([x, y, z], i) => [z, `<path d="M${px(x) - .9} ${py(y, z)}v-1.1h1.8v1.1z" fill="#FFF3DC"/><path d="M${px(x) - 1.15} ${py(y, z) - 1}l1.15-1 1.15 1z" fill="${['#E5342B', '#2F6BFF', '#FF7A1A', '#8B46FF', '#12A86B'][i]}"/>`]), ...DECOR.boutique.map(([x, y, z]) => [z, `<path d="M${px(x) - 1.1} ${py(y, z)}v-1h2.2v1z" fill="#A9713C"/><path d="M${px(x) - 1.3} ${py(y, z) - .95}l.3-.95h2l.3 .95z" fill="#14B8C9"/>`])].sort((a, b) => a[0] - b[0]).map(x => x[1]).join('')}
  ${CASES.map(([x, y, z, s]) => `<ellipse cx="${px(x)}" cy="${py(y, z) + .22}" rx="1.42" ry="1.3" fill="#7A5A2E" opacity=".5"/><ellipse cx="${px(x)}" cy="${py(y, z)}" rx="1.42" ry="1.3" fill="#fff"/><ellipse cx="${px(x)}" cy="${py(y, z)}" rx="1.16" ry="1.05" fill="${SORTES[s][2]}"/>${dessin(SORTES[s][1], px(x), py(y, z), 1.4, s === 'depart' ? '#16103A' : '#fff')}`).join('')}</svg>`;
}
const DEF = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }, face = n => Array.from({ length: 9 }, (_, i) => `<i class="${DEF[n]?.includes(i) ? 'p' : ''}"></i>`).join('');
/** La carte, à poser où l'on veut (.el). Elle vit hors du texte de la page, pour que les pions ne sursautent pas quand l'écran est redessiné. */
export function creerCarte({ des = true } = {}) {
  const el = document.createElement('div'); el.className = 'ile-carte'; el.innerHTML = `<div class="ic-c">${dessiner()}<div class="ic-cour">${ico('couronne')}</div><div class="ic-l"></div><div class="ic-des" hidden></div></div>`; const lieu = el.querySelector('.ic-l'), cour = el.querySelector('.ic-cour'), de = el.querySelector('.ic-des'), E = {}; let il = null, heure = Date.now, suivre = suivrePions(), marche = false, no = -1, vu = '';
  const mettre = (e, x, y) => { e.style.left = (px(x) / L * 100).toFixed(2) + '%'; e.style.top = (y / H * 100).toFixed(2) + '%'; };
  function tic() {
    if (!el.isConnected || !il) { marche = false; return; } requestAnimationFrame(tic); const t = heure(), o = suivre(il, t);
    for (const id in o) { const p = o[id], e = E[id]; if (!e) continue; const s = `${p.x.toFixed(2)}|${p.y.toFixed(2)}|${p.z.toFixed(2)}|${p.k.toFixed(2)}|${p.reste}`; if (e.s === s) continue; e.s = s; mettre(e.li, p.x, py(p.y, p.z)); e.li.style.zIndex = Math.round((p.z + 20) * 10) + (p.vole ? 500 : 0); e.li.style.setProperty('--k', p.k.toFixed(2)); const r = p.va && il.et === 'bouge' ? p.reste : 0; e.r.textContent = r || ''; e.r.hidden = !r; }
    if (des) { const on = ['de', 'roule'].includes(il.et), n = il.et === 'roule' ? il.de.length : il.nd || 1, fini = il.et === 'roule' && t - il.deb > 950, k = !on ? '' : fini ? il.de.join() : `${n}.${il.et === 'roule' ? Math.floor(t / 85) : 0}`; if (k !== vu) { vu = k; de.hidden = !on; if (on) { de.className = 'ic-des ' + (fini ? 'fini' : il.et === 'roule' ? 'roule' : 'attend'); de.innerHTML = Array.from({ length: n }, (_, i) => `<b>${face(fini ? il.de[i] : il.et === 'roule' ? 1 + Math.floor(Math.random() * 6) : 5 - i)}</b>`).join(''); } } }
  }
  /** Les pièces gagnées ou perdues, au-dessus des pions. */
  const monter = (id, n) => { const e = E[id]; if (!e || !n) return; const b = document.createElement('b'); b.className = 'ic-g ' + (n < 0 ? 'moins' : ''); b.innerHTML = `${n > 0 ? '+' : '−'}${Math.abs(n)}`; e.li.append(b); setTimeout(() => b.remove(), 2200); };
  return { el, montrer(v, eq, h0) {
    il = v; if (h0) heure = h0; const c = CASES[il.cour], p = PLACES[il.cour] || [c[0], c[1], c[2]]; mettre(cour, p[0], py(p[1], p[2])); const ids = il.ordre; for (const id in E) if (!ids.includes(id)) { E[id].li.remove(); delete E[id]; }
    eq.forEach(e => { if (!ids.includes(e.id)) return; let x = E[e.id]; if (!x) { const li = document.createElement('div'); li.className = 'ic-p'; li.innerHTML = '<span class="tete"></span><b class="ic-r" hidden></b>'; lieu.append(li); x = E[e.id] = { li, q: li.firstChild, r: li.lastChild }; } const s = e.m + (e.a || ''), t = teinte(e.c); if (x.m !== s) { x.m = s; x.q.innerHTML = mascotte(e); } if (x.c !== t) { x.c = t; const { left, top, zIndex } = x.li.style; x.li.style.cssText = t; Object.assign(x.li.style, { left, top, zIndex }); x.s = ''; } x.li.classList.toggle('tour', il.q === e.id); });
    if (no !== il.no) { const avant = no; no = il.no; if (avant >= 0 && il.msg?.d && ['case', 'reponse', 'gains'].includes(il.et)) for (const id in il.msg.d) monter(id, il.msg.d[id]); } if (!marche) { marche = true; requestAnimationFrame(tic); }
  } };
}

/* ---------- Les phrases ---------- */
/** Ce qui se passe, en une ligne et une précision : { i, t, x }. */
export function direIle(il, V) {
  const n = nomDe(V, il.q), m = il.msg; switch (il.et) {
    case 'arrivee': return { i: 'carte_ile', t: 'L’Île aux Couronnes', x: '' };
    case 'tour': return { i: 'carte_ile', t: il.der ? 'Dernière ligne droite !' : `Tour ${il.t}`, x: il.der ? 'Jusqu’à la fin, les pièces, les pièges et les questions comptent double.' : `sur ${il.n}` };
    case 'de': return { i: 'de', t: vb(n, 'lance le dé', 'lancent le dé'), x: (il.sac[il.q] || []).length ? `Dans ${les(n) ? 'leur' : 'son'} sac : ${il.sac[il.q].map(k => OBJETS[k].n).join(', ')}` : '' };
    case 'combien': return { i: 'de', t: `Dé pipé pour ${n}`, x: `${vb(n, 'choisit', 'choisissent')} le résultat.` };
    case 'cible': return { i: OBJETS[il.o?.obj || 'aimant'].i, t: vb(n, 'choisit une équipe', 'choisissent une équipe'), x: il.o?.t || '' };
    case 'roule': return { i: 'de', t: vb(n, 'lance le dé', 'lancent le dé'), x: '' }; case 'bouge': return { i: 'next', t: vb(n, 'avance', 'avancent'), x: '' };
    case 'route': return { i: 'raccourci', t: vb(n, 'arrive au carrefour', 'arrivent au carrefour'), x: 'Le bord de mer, ou le raccourci du volcan ?' };
    case 'couronne': return { i: 'couronne', t: `${vb(n, 'est', 'sont')} devant la couronne`, x: `Elle coûte ${PRIX} pièces.` };
    case 'boutique': return { i: 'boutique', t: vb(n, 'entre dans la boutique', 'entrent dans la boutique'), x: `${pl(il.po[il.q], 'pièce')} à dépenser` };
    case 'defi': return { i: 'face', t: 'Case Duel !', x: `${vb(n, 'choisit son', 'choisissent leur')} adversaire. À la clé, jusqu’à 5 pièces.` };
    case 'question': return { i: 'question', t: `Question pour ${n}`, x: `${5 * il.k2} pièces à gagner` }; case 'reponse': return { i: il.rep === il.qu.bon ? 'ok' : 'no', t: il.rep === il.qu.bon ? 'Bonne réponse !' : il.rep < 0 ? 'Trop tard !' : 'Raté !', x: il.rep === il.qu.bon ? `${pl(5 * il.k2, 'pièce')} pour ${n}` : '' };
    case 'choix': return { i: 'etoile_v', t: vb(n, 'choisit l’épreuve', 'choisissent l’épreuve'), x: 'L’équipe en bas du classement a la main.' }; case 'elu': return { i: il.k, t: EPREUVES[il.k].nom, x: 'C’est parti !' };
    case 'gains': return { i: 'piece', t: 'Les pièces de l’épreuve', x: m.egal ? 'Tout le monde a fait pareil : 4 pièces chacun.' : '' };
    case 'case': case 'bonus': return { i: m.ic, t: m.t, x: m.x };
  } return { i: 'carte_ile', t: '', x: '' };
}
const fil = (il, t) => il.fin && il.o ? `<i class="il-fil" style="animation-duration:${il.dur}ms;animation-delay:${Math.round(il.fin - il.dur - t)}ms"></i>` : '';
const bourse = (il, id) => `<span class="il-b">${ico('couronne')}${il.co[id] || 0}</span><span class="il-b po">${ico('piece')}${il.po[id] || 0}</span>`;
const carteEp = (k, cl = '', attr = '') => { const e = EPREUVES[k]; return `<${attr ? 'button' : 'div'} class="il-ep ${cl}" ${attr} style="${teinte(e.coul)}"><span class="il-ico">${ico3(k)}</span><b>${h(e.nom)}</b><small>${e.court}</small></${attr ? 'button' : 'div'}>`; };
const pieces = d => Object.entries(d || {}).filter(([, n]) => n);

/* ---------- La télé ---------- */
export function ileTv(V, t) {
  const il = V.il, d = direIle(il, V), q = V.eq.find(e => e.id === il.q), c = q ? teinte(q.c) : '', carte = (x = '', cl = '') => `<section class="il-carte ${cl}" style="${c}"><span class="il-i">${ico(d.i)}</span><div><h2>${typo(d.t)}</h2>${d.x ? `<p>${typo(d.x)}</p>` : ''}${x}</div>${fil(il, t)}</section>`;
  let m = '';
  if (il.et === 'arrivee') m = `<section class="il-grand accueil-ile"><h1>L’Île aux Couronnes</h1><ol>${REGLES.map((r, i) => `<li>${ico(['de', 'couronne', 'etoile_v', 'trophy'][i])}<span>${typo(r)}</span></li>`).join('')}</ol></section>`;
  else if (il.et === 'tour') m = `<section class="il-titre ${il.der ? 'der' : ''}"><h1>${d.t}</h1><p>${d.x}</p></section>`;
  else if (il.et === 'question' || il.et === 'reponse') { const f = il.et === 'reponse'; m = `<section class="il-grand il-q" style="${c}"><p class="etiq">${ico(d.i)}<span>${h(d.t)}${d.x ? ` <small>${h(d.x)}</small>` : ''}</span></p><h1>${typo(il.qu.q)}</h1><div class="tuiles">${(f ? il.qu.ch : il.o.l.map(x => x.t)).map((x, j) => `<div class="tuile t${j} ${f ? j === il.qu.bon ? 'bon' : j === il.rep ? 'rate' : 'terne' : ''}"><b>${'ABCD'[j]}</b><span>${typo(x)}</span></div>`).join('')}</div>${f && il.qu.anec ? `<p class="il-anec">${typo(il.qu.anec)}</p>` : ''}${fil(il, t)}</section>`; }
  else if (il.et === 'choix') m = `<section class="il-grand il-choix" style="${c}"><h1>${h(d.t)}</h1><p>${d.x}</p><div>${il.o.l.map(x => carteEp(x.ep)).join('')}</div>${fil(il, t)}</section>`;
  else if (il.et === 'elu') m = `<section class="il-grand il-choix elu"><div>${carteEp(il.k)}</div></section>`;
  else if (il.et === 'gains') m = `<section class="il-grand il-gains"><h1>${d.t}</h1>${d.x ? `<p>${d.x}</p>` : ''}<ol>${il.msg.rang.map(([id, p, r], i) => { const e = V.eq.find(x => x.id === id); return e ? `<li style="${teinte(e.c)};--i:${i}"><i>${il.msg.egal ? '=' : r}</i><span class="tete">${mascotte(e, r === 1 && !il.msg.egal ? 'joie' : 'calme')}</span><b>${h(e.n)}</b><small>${pl(p, 'point')}</small><strong>+${il.msg.d[id] || 0}${ico('piece')}</strong></li>` : ''; }).join('')}</ol></section>`;
  else if (il.et === 'case' || il.et === 'bonus') m = carte(pieces(il.msg.d).length ? `<div class="il-d">${pieces(il.msg.d).map(([id, n]) => `<span style="${teinte(V.eq.find(e => e.id === id)?.c)}">${n > 0 ? '+' : '−'}${Math.abs(n)}${ico('piece')}</span>`).join('')}</div>` : '', il.msg.gagne || il.et === 'bonus' ? 'fete' : '');
  else if (il.et === 'boutique') m = carte(`<div class="il-o">${il.o.l.filter(x => x.p).map(x => `<span class="${x.off ? 'off' : ''}">${ico(x.i)}<b>${x.t}</b><small>${x.p}</small></span>`).join('')}</div>`);
  else if (['roule', 'bouge'].includes(il.et)) m = `<p class="il-qui" style="${c}">${h(d.t)}</p>`; else m = carte();
  return `<main class="ile-tv et-${il.et}"><ol class="il-rang">${rangs(il, V.eq).map(e => `<li style="${teinte(e.c)}" class="${il.q === e.id ? 'tour' : ''}"><i>${e.rang}</i><span class="tete">${mascotte(e)}</span><b>${h(e.n)}</b>${bourse(il, e.id)}${(il.sac[e.id] || []).length ? `<span class="il-s">${il.sac[e.id].map(k => ico(OBJETS[k].i)).join('')}</span>` : ''}</li>`).join('')}</ol>${il.t ? `<p class="il-no">Tour <b>${il.t}</b> sur ${il.n}</p>` : ''}${m}</main>`;
}

/* ---------- Les boutons d'un choix ---------- */
/** attr(v) : l'attribut du bouton, sur un téléphone ou chez le maître du jeu. */
function boutons(o, V, attr) {
  if (o.l[0]?.ep) return `<div class="il-eps">${o.l.map(x => carteEp(x.ep, '', attr(x.v))).join('')}</div>`; if (o.abcd) return `<div class="tuiles">${o.l.map((x, j) => `<button class="tuile t${j}" ${attr(x.v)}><b>${'ABCD'[j]}</b><span>${typo(x.t)}</span></button>`).join('')}</div>`;
  if (o.mini) return `<div class="il-mini">${o.l.map(x => `<button class="il-de" ${attr(x.v)} aria-label="${x.t}">${face(+x.t)}</button>`).join('')}</div>`;
  return `<div class="il-l">${o.l.map(x => { const e = x.eq && V.eq.find(y => y.id === x.eq); return `<button class="il-x ${x.gros ? 'gros' : ''} ${x.i === 'no' ? 'non' : ''}" ${attr(x.v)} ${x.off ? 'disabled' : ''} ${e ? `style="${teinte(e.c)}"` : ''}>${e ? `<span class="tete">${mascotte(e)}</span>` : ico(x.i)}<span><b>${h(x.t)}</b>${x.s ? `<small>${typo(x.s)}</small>` : ''}</span>${x.p ? `<i>${x.p}${ico('piece')}</i>` : ''}</button>`; }).join('')}</div>`;
}

/* ---------- Le téléphone d'une équipe ---------- */
export function ileTel(V, e, t, plus = '') {
  const il = V.il, d = direIle(il, V), r = rangs(il, V.eq).find(x => x.id === e.id) || { rang: 1 }, moi = il.q === e.id; let c;
  const sac = il.sac[e.id] || [], etat = `<div class="il-etat"><div>${ico('couronne')}<b>${il.co[e.id] || 0}</b><small>${il.co[e.id] > 1 ? 'couronnes' : 'couronne'}</small></div><div>${ico('piece')}<b>${il.po[e.id] || 0}</b><small>${il.po[e.id] > 1 ? 'pièces' : 'pièce'}</small></div><div>${ico('trophy')}<b>${r.rang}${r.rang === 1 ? 'er' : 'e'}</b><small>sur ${V.eq.length}</small></div></div>${sac.length ? `<ul class="il-sac">${sac.map(k => `<li>${ico(OBJETS[k].i)}<span><b>${OBJETS[k].n}</b><small>${OBJETS[k].x}</small></span></li>`).join('')}</ul>` : ''}`;
  const quoi = `<div class="il-quoi">${ico(d.i)}<span><b>${typo(d.t)}</b>${d.x ? `<small>${typo(d.x)}</small>` : ''}</span></div>`;
  if (il.o && il.moi && V.prin) c = `<section class="il-moi ${il.et}"><h1>${typo(il.o.t)}</h1>${boutons(il.o, V, v => `data-ile="${h(v)}"`)}${fil(il, t)}</section>${['question', 'choix'].includes(il.et) ? '' : etat}`;
  else if (il.o && il.moi) c = `<h1>À votre équipe !</h1><p class="patience">Décidez ensemble : le choix se fait sur le téléphone principal.</p>${etat}`;
  else if (il.et === 'arrivee') c = `<h1>L’Île aux Couronnes</h1><ol class="il-regles">${REGLES.map(x => `<li>${typo(x)}</li>`).join('')}</ol>`;
  else if (il.et === 'gains') { const g = il.msg.d[e.id] || 0; c = `<h1>+${pl(g, 'pièce')}</h1>${plus}${etat}`; }
  else c = `${quoi}<div data-carte></div>${etat}`;
  return `<main class="tel ile-tel ${il.o && il.moi ? 'a-moi' : ''}">${c}`;
}

/* ---------- Le maître du jeu ---------- */
export function ileMj(V, bon, plus = '') {
  const il = V.il, d = direIle(il, V), n = nomDe(V, il.q), e = V.eq.find(x => x.id === il.q), o = il.o, faire = o ? e?.on ? `${vb(n, 'choisit', 'choisissent')} sur ${les(n) ? 'leur' : 'son'} téléphone. Vous pouvez aussi choisir ici à ${les(n) ? 'leur' : 'sa'} place.` : `Demandez ${les(n) ? 'aux ' + h(n.slice(4)) : 'à ' + h(n)} et touchez ${les(n) ? 'leur' : 'son'} choix.` : il.et === 'arrivee' ? 'Lisez les règles à voix haute, puis lancez le premier tour.' : il.et === 'gains' ? 'Annoncez les gains, puis passez au tour suivant.' : 'Ça avance tout seul. Touchez « Suite » pour aller plus vite.';
  return `<main class="mj-ile"><div data-carte></div><section class="il-pan"><div class="il-quoi">${ico(d.i)}<span><b>${typo(d.t)}</b>${d.x ? `<small>${typo(d.x)}</small>` : ''}</span></div>
    ${il.et === 'arrivee' ? `<ol class="il-regles">${REGLES.map(x => `<li>${typo(x)}</li>`).join('')}</ol>` : ''}${o ? `<h2>${typo(o.t)}</h2>${bon ? `<p class="secret petit"><small>${ico('eye')} Pour vos yeux seulement</small><strong>${h(bon)}</strong></p>` : ''}${boutons(o, V, v => `data-g="ile" data-v="${h(v)}"`)}` : ''}${il.et === 'reponse' ? `<p class="il-anec"><b>${h(il.qu.ch[il.qu.bon])}</b> ${typo(il.qu.anec || '')}</p>` : ''}
    ${il.et === 'gains' ? `<ul class="il-mg">${il.msg.rang.map(([id, p]) => { const x = V.eq.find(y => y.id === id); return x ? `<li style="${teinte(x.c)}"><b>${h(x.n)}</b><small>${pl(p, 'point')}</small><strong>+${il.msg.d[id] || 0}</strong></li>` : ''; }).join('')}</ul>` : ''}${plus}</section>
    <p class="a-faire" role="status">${ico('next')}<span>${typo(faire)}</span></p><div class="mj-btns">${o ? '' : `<button class="b go" data-g="ile">${ico('next')}<span>${il.et === 'arrivee' ? 'Premier tour' : il.et === 'gains' ? il.t >= il.n ? 'Les primes de la fin' : 'Tour suivant' : 'Suite'}</span></button>`}</div></main>
  <aside class="rail"><h2>Tour ${Math.max(1, il.t)} sur ${il.n}</h2><ul>${rangs(il, V.eq).map(x => `<li data-eq="${x.id}" style="${teinte(x.c)}" class="${il.q === x.id ? 'actif' : ''}"><span class="tete">${mascotte(x)}</span><span class="etat ${x.t ? (x.on ? 'on' : 'off') : 'sans'}"></span><b>${h(x.n)}</b><strong>${il.po[x.id] || 0}</strong><span class="il-c">${ico('couronne')}${il.co[x.id] || 0}</span><span class="pm"><button data-g="pt" data-v="${x.id}:-1" aria-label="Retirer une pièce à ${h(x.n)}">−</button><button data-g="pt" data-v="${x.id}:1" aria-label="Donner une pièce à ${h(x.n)}">+</button></span></li>`).join('')}</ul></aside>`;
}

/* ---------- Le choix du jeu, avant de commencer ---------- */
export const JEUX = { '': ['Plateau télé', 'tv', 'Les épreuves s’enchaînent, comme dans une vraie émission.'], ile: ['L’Île aux Couronnes', 'carte_ile', 'Un jeu de plateau : on lance le dé, on fait le tour de l’île, et chaque tour finit par une épreuve.'] };
/** b(geste, valeur, contenu, choisi) : le bouton, propre à chaque écran. */
export const choixJeu = (mode, tours, durees, b) => `<div class="jeux">${Object.entries(JEUX).map(([k, [n, i, x]]) => b('mode', k, `${ico(i)}<span><b>${n}</b><small>${x}</small></span>`, (mode || '') === k)).join('')}</div>${mode === 'ile' ? `<div class="formules">${durees.map(([n, t]) => b('tours', n, `${t}, ${n} tours`, (tours || 8) === n)).join('')}</div>` : ''}`;
/** Le score de la fin, en clair. */
export const totalIle = (il, id) => `${pl(il.co[id] || 0, 'couronne')} et ${pl(il.po[id] || 0, 'pièce')}`;
