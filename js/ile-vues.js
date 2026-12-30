// L'Île aux Couronnes, ce qu'on lit : le bandeau et les panneaux de la télé, les boutons des téléphones et du maître du jeu. Les règles sont dans ile.js, la carte dans ile-carte2d.js, l'île en 3D dans studio-ile.js.
import { OBJETS, AMIS, AMI_TOURS, LOTS, REGLES, distance } from './ile.js';
import { h, ico, ico3, teinte, pl, typo, liste } from './ui.js'; import { EPREUVES } from './epreuves.js'; import { mascotte } from './mascottes.js';
export { creerCarte } from './ile-carte2d.js';

const les = n => /^les /i.test(n), vb = (n, un, des) => `${n} ${les(n) ? des : un}`, nomDe = (V, id) => V.eq.find(e => e.id === id)?.n || '';
/** Les équipes, de la mieux placée à la moins bien placée : les couronnes d'abord, puis les pièces. */
export const rangs = (il, eq) => { const v = e => 1000 * (il.co[e.id] || 0) + (il.po[e.id] || 0), l = eq.filter(e => il.ordre.includes(e.id)).sort((a, b) => v(b) - v(a)); return l.map(e => ({ ...e, rang: l.findIndex(x => v(x) === v(e)) + 1 })); };
/** Les photos des objets de l'île (tools/ile_photo.js). Les autres dessins sont des icônes. */
const PHOTOS = { couronne: 'couronne', piece: 'piece', capitaine: 'capitaine', crabe: 'crabe', navette: 'navette', boutique: 'marche', soldes: 'marche', tirelire: 'cochon', cagnotte: 'marmite', coffret: 'coffre', roue: 'loterie', temple: 'temple', huit: 'roue', peche: 'dauphin' };
const image = (i, k) => k ? mascotte(k, 'joie') : PHOTOS[i] ? `<img src="img/ile-${PHOTOS[i]}.webp" alt="">` : EPREUVES[i] ? ico3(i) : ico(i);
const REGION = [['Le port', 'navette', '#2F6BFF'], ['Le lagon', 'peche', '#14B8C9'], ['La fête', 'huit', '#FF4FA3'], ['Le volcan', 'volcan', '#FF6A1A'], ['La jungle', 'temple', '#12A86B']];

/* ---------- Les phrases ---------- */
/** Ce qui se passe, en une ligne et une précision : { i : l'image, a : le compagnon, t, x }. */
export function direIle(il, V) {
  const n = nomDe(V, il.q), m = il.msg, ls = les(n), ami = m && (m.ami || m.ic === 'ami' && il.ami?.k); switch (il.et) {
    case 'arrivee': return { i: 'couronne', t: 'L’Île aux Couronnes', x: '' };
    case 'ordre': return { i: 'de', t: 'Qui commence ?', x: 'Le plus grand nombre joue en premier.' };
    case 'tour': return { i: 'carte_ile', t: il.t === il.n ? 'Dernier tour !' : `Tour ${il.t}`, x: il.k2 > 1 ? 'Pièces, pièges et questions comptent double.' : `sur ${il.n}` };
    case 'roue': return il.quoi === 'finale' ? { i: 'roue', t: 'Dernière ligne droite !', x: `Tout compte double. ${vb(n, 'lance', 'lancent')} la roue de la dernière chance.` } : { i: 'roue', t: 'La roue de la chance', x: `${vb(n, 'tente sa', 'tentent leur')} chance.` };
    case 'tourne': return { i: 'roue', t: il.quoi === 'finale' ? 'La roue de la dernière chance' : 'La roue de la chance', x: '' };
    case 'de': return { i: 'de', t: vb(n, 'lance le dé', 'lancent le dé'), x: il.boul?.[il.q] ? 'Un boulet au pied : 3 au maximum.' : il.nd > 1 ? `Avec ${il.nd} dés !` : '' };
    case 'combien': return { i: 'de', t: `Dé pipé pour ${n}`, x: `${vb(n, 'choisit', 'choisissent')} le résultat.` };
    case 'cible': return { i: OBJETS[il.obj]?.i || 'aimant', t: OBJETS[il.obj]?.n || '', x: `${vb(n, 'choisit', 'choisissent')} une équipe.` };
    case 'roule': return { i: 'de', t: vb(n, 'lance le dé', 'lancent le dé'), x: '' }; case 'bouge': return { i: 'next', t: vb(n, 'avance', 'avancent'), x: '' };
    case 'route': return { i: 'raccourci', t: `Quel chemin pour ${n} ?`, x: il.o ? il.o.l.map(x => x.t).join(' ou ') : '' };
    case 'couronne': return { i: 'couronne', t: `Une couronne pour ${il.prix} pièces`, x: `${vb(n, 'la prend', 'la prennent')} ?` };
    case 'boutique': return { i: 'boutique', t: il.solde ? 'Le marché, à moitié prix' : 'Le marché', x: `${vb(n, 'a', 'ont')} ${pl(il.po[il.q], 'pièce')} à dépenser.` };
    case 'capitaine': return { i: 'capitaine', t: 'Le capitaine Aileron', x: `« Alors, ${n}, je vole quoi, et à qui ? »` };
    case 'navette': return { i: 'navette', t: 'La navette du port', x: `${vb(n, 'peut', 'peuvent')} embarquer pour 5 pièces.` };
    case 'coffres': return { i: 'coffret', t: `Un coffre pour ${n}`, x: 'Lequel ouvrir ?' };
    case 'defi': return { i: 'face', t: 'Case Duel !', x: `${vb(n, 'choisit son', 'choisissent leur')} adversaire. En jeu : 5 pièces.` };
    case 'question': return { i: 'question', t: `Question pour ${n}`, x: `${6 * il.k2 * (il.ami?.id === il.q ? 2 : 1)} pièces à gagner` };
    case 'reponse': { const ok = il.rep === il.qu.bon; return { i: ok ? 'ok' : 'no', t: ok ? 'Bonne réponse !' : il.rep < 0 ? 'Trop tard !' : 'Raté !', x: ok ? `${pl(m.m, 'pièce')} pour ${n}` : '' }; }
    case 'choix': return { i: 'etoile_v', t: `${vb(n, 'choisit', 'choisissent')} l’épreuve`, x: il.vedette ? `${majN(il.vedette.k)} suivra l’équipe qui gagne. ${vb(n, 'part', 'partent')} avec 1 point d’avance.` : 'L’équipe en bas du classement a la main.' };
    case 'elu': return { i: il.k, t: EPREUVES[il.k].nom, x: FORME[il.forme?.t || 'solo'] };
    case 'gains': return { i: 'piece', t: m.camps ? m.camps.g ? `Victoire ${campNom(V, m.camps, m.camps.g)}` : 'Match nul !' : 'Les pièces de l’épreuve', x: !m.camps && m.egal ? 'Tout le monde a fait pareil : 5 pièces chacun.' : '' };
    case 'case': case 'annonce': case 'bonus': return { i: m.ic, a: ami || null, t: m.t, x: m.x };
  } return { i: 'carte_ile', t: '', x: '' };
}
const majN = k => AMIS[k].n[0].toUpperCase() + AMIS[k].n.slice(1);
const FORME = { solo: 'Chacun pour soi', camps: 'Deux camps', seul: 'Seul contre tous' };
const campNom = (V, c, g) => { const l = c[g].map(id => nomDe(V, id)); return l.length === 1 ? (les(l[0]) ? 'des ' + l[0].slice(4) : `de ${l[0]}`) : `du camp ${liste(l)}`; };
const fil = (il, t) => il.fin && il.o ? `<i class="il-fil" style="animation-duration:${il.dur}ms;animation-delay:${Math.round(il.fin - il.dur - t)}ms"></i>` : '';
const depuis = (il, t) => `animation-delay:${Math.min(0, Math.round(il.deb - t))}ms`;
const carteEp = (k, cl = '', attr = '') => { const e = EPREUVES[k]; return `<${attr ? 'button' : 'div'} class="il-ep ${cl}" ${attr} style="${teinte(e.coul)}"><span class="il-ico">${ico3(k)}</span><b>${h(e.nom)}</b><small>${e.court}</small></${attr ? 'button' : 'div'}>`; };
const pieces = d => Object.entries(d || {}).filter(([, n]) => n), gain = n => `${n > 0 ? '+' : '−'}${Math.abs(n)}`, tete = (V, id, hum) => { const e = V.eq.find(x => x.id === id); return e ? `<span class="tete" style="${teinte(e.c)}">${mascotte(e, hum)}</span>` : ''; };
/** Le nombre de cases jusqu'à la couronne la plus proche. */
const versCouronne = (il, id) => il.pos[id] === undefined ? 99 : Math.min(...il.cour.map(p => distance(il.pos[id], p, il.haute)));

/* ---------- La roue ---------- */
const TONS = ['#E5342B', '#FFC61A', '#2F6BFF', '#12A86B', '#FF7A1A', '#8B46FF', '#14B8C9', '#FF4FA3', '#5B6BA8'];
function roue(il, t) {
  const L = LOTS[il.quoi], P = L.length < 6 ? [...L, ...L] : L, n = P.length, a = 360 / n, r = 97, co = (d, x) => [Math.sin(d * Math.PI / 180) * x, -Math.cos(d * Math.PI / 180) * x].map(v => v.toFixed(2)).join(' ');
  const parts = P.map(([nom, ic], k) => { const mots = nom.split(' '), l = ['']; mots.forEach(m => { const d = l.at(-1); (d + ' ' + m).trim().length > 11 && d ? l.push(m) : l[l.length - 1] = (d + ' ' + m).trim(); }); const c = TONS[k % TONS.length], cl = c === '#FFC61A' ? '#16103A' : '#fff'; return `<g transform="rotate(${k * a})"><path d="M0 0L${co(-a / 2, r)}A${r} ${r} 0 0 1 ${co(a / 2, r)}Z" fill="${c}"/><g fill="${cl}"><g transform="translate(-13 -60) scale(.1016)">${ico(ic).replace(/<\/?svg[^>]*>/g, '')}</g>${l.map((x, j) => `<text y="${-84 + j * 9 + (l.length < 2 ? 4 : 0)}">${x}</text>`).join('')}</g></g>`; }).join('');
  const va = il.et === 'tourne', cible = 360 * 6 - il.lot * a;
  return `<div class="il-roue ${va ? 'va' : ''}"><svg viewBox="-104 -104 208 208" aria-hidden="true"><circle r="103" fill="#16103A"/><g class="il-disque" style="--a:${va ? cible : 0}deg;${va ? depuis(il, t) : ''}">${parts}</g>${Array.from({ length: 24 }, (_, i) => `<circle cx="${co(i * 15, 100).split(' ')[0]}" cy="${co(i * 15, 100).split(' ')[1]}" r="2" fill="${i % 2 ? '#FFE9A8' : '#fff'}"/>`).join('')}<circle r="15" fill="#16103A"/><circle r="11" fill="#FFC61A"/></svg><i class="il-fleche"></i></div>`;
}

/* ---------- La télé ---------- */
/** Le bandeau du bas : une plaque par équipe, dans l'ordre où elles jouent. */
function bandeau(il, V) {
  const R = rangs(il, V.eq), un = id => R.find(e => e.id === id), ancre = il.et === 'gains' || il.et === 'bonus' ? R.map(e => e.id) : il.ordre;
  return `<ol class="il-rang n${ancre.length}">${ancre.map(un).filter(Boolean).map(e => `<li style="${teinte(e.c)}" class="r${e.rang} ${il.q === e.id ? 'tour' : ''}"><i>${e.rang}</i><span class="tete">${mascotte(e, il.q === e.id ? 'parle' : 'calme')}</span><div><b>${h(e.n)}</b><p><span class="co">${ico('couronne')}${il.co[e.id] || 0}</span><span class="po">${ico('piece')}${il.po[e.id] || 0}</span></p></div><span class="il-s">${(il.sac[e.id] || []).map(k => ico(OBJETS[k].i)).join('')}${il.boul?.[e.id] ? `<em>${ico('boulet')}</em>` : ''}</span>${il.ami?.id === e.id ? `<span class="il-ami" title="">${mascotte(il.ami.k)}</span>` : ''}</li>`).join('')}</ol>`;
}
/** En haut : le tour, l'humeur du volcan et de la mer, ce qu'il y a à ramasser ; à droite, le chemin jusqu'à la couronne. */
function entete(il, V) {
  if (!il.t) return ''; const d = il.q && !['choix', 'elu', 'gains', 'roue', 'tourne'].includes(il.et) ? versCouronne(il, il.q) : 99;
  return `<div class="il-haut"><p class="il-no ${il.k2 > 1 ? 'der' : ''}">Tour <b>${il.t}</b> sur ${il.n}${il.k2 > 1 ? '<em>×2</em>' : ''}</p><p class="il-meteo"><span class="volcan ${il.lave ? 'lave' : ''}">${ico('volcan')}${[0, 1, 2].map(i => `<i class="${il.lave || i < (il.volc || 0) ? 'on' : ''}"></i>`).join('')}</span><span class="mer ${il.haute ? 'on' : ''}">${ico('maree')}${il.haute ? 'Marée haute' : 'Marée basse'}</span>${il.solde ? `<span class="solde">${ico('soldes')}Soldes</span>` : ''}${il.cag ? `<span>${ico('cagnotte')}${il.cag}</span>` : ''}${il.tir ? `<span>${ico('tirelire')}${il.tir}</span>` : ''}</p></div>${d < 99 ? `<p class="il-loin"><img src="img/ile-couronne.webp" alt="">${d ? `à <b>${d}</b> ${d > 1 ? 'cases' : 'case'}` : 'Juste ici !'}</p>` : ''}`;
}
export function ileTv(V, t) {
  const il = V.il, d = direIle(il, V), q = V.eq.find(e => e.id === il.q), c = q ? teinte(q.c) : '', o = il.o, sm = il.msg, carte = (x = '', cl = '') => `<section class="il-carte ${cl}" style="${c}"><span class="il-i ${PHOTOS[d.i] || d.a ? 'ph3' : ''}">${image(d.i, d.a)}</span><div><h2>${typo(d.t)}</h2>${d.x ? `<p>${typo(d.x)}</p>` : ''}${x}</div>${fil(il, t)}</section>`;
  const gains = dd => pieces(dd).length ? `<div class="il-d">${pieces(dd).map(([id, n]) => `<span style="${teinte(V.eq.find(e => e.id === id)?.c)}">${tete(V, id)}${gain(n)}${ico('piece')}</span>`).join('')}</div>` : '';
  let m = '';
  switch (il.et) {
    case 'arrivee': m = `<section class="il-accueil"><h1><small>Bienvenue sur</small>L’Île aux Couronnes</h1><ol>${REGLES.map((r, i) => `<li style="--i:${i}">${image(['de', 'couronne', 'etoile_v', 'trophy'][i])}<span>${typo(r)}</span></li>`).join('')}</ol></section>`; break;
    case 'ordre': m = `<section class="il-titre haut"><h1>${d.t}</h1><p>${d.x}</p></section><ol class="il-jets">${(il.jets || []).map(([id, n], i) => `<li style="${teinte(V.eq.find(e => e.id === id)?.c)};--i:${i}">${tete(V, id, i ? 'calme' : 'joie')}<b>${n}</b></li>`).join('')}</ol>`; break;
    case 'tour': m = `<section class="il-titre ${il.k2 > 1 ? 'der' : ''}"><h1>${d.t}</h1><p>${d.x}</p></section>`; break;
    case 'annonce': m = `<section class="il-ruban ${sm.finale ? 'fete' : ''}"><span class="il-i ph3">${image(d.i, d.a)}</span><div><h2>${typo(d.t)}</h2><p>${typo(d.x)}</p>${gains(sm.d)}</div></section>`; break;
    case 'roue': case 'tourne': m = `${roue(il, t)}<section class="il-titre haut"><h1>${typo(d.t)}</h1>${d.x ? `<p>${typo(d.x)}</p>` : ''}</section>${fil(il, t)}`; break;
    case 'question': case 'reponse': { const f = il.et === 'reponse'; m = `<section class="il-grand il-q" style="${c}"><p class="etiq">${ico(d.i)}<span>${h(d.t)}${d.x ? ` <small>${h(d.x)}</small>` : ''}</span></p><h1>${typo(il.qu.q)}</h1><div class="tuiles">${(f ? il.qu.ch : o.l.map(x => x.t)).map((x, j) => `<div class="tuile t${j} ${f ? j === il.qu.bon ? 'bon' : j === il.rep ? 'rate' : 'terne' : ''}"><b>${'ABCD'[j]}</b><span>${typo(x)}</span></div>`).join('')}</div>${f && il.qu.anec ? `<p class="il-anec">${typo(il.qu.anec)}</p>` : ''}${fil(il, t)}</section>`; break; }
    case 'choix': m = `<section class="il-grand il-choix" style="${c}"><h1>${h(d.t)}</h1><p>${typo(d.x)}</p><div>${o.l.map(x => carteEp(x.ep)).join('')}</div><p class="il-forme">${ico(il.forme?.t === 'solo' ? 'trophy' : 'face')}${FORME[il.forme?.t || 'solo']}${il.cag ? ` <span>${ico('cagnotte')}${il.cag} pièces dans la cagnotte</span>` : ''}</p>${fil(il, t)}</section>`; break;
    case 'elu': { const f = il.forme || { t: 'solo' }, camp = ids => `<div class="il-camp n${ids.length}">${ids.map(id => tete(V, id, 'parle')).join('')}<b>${h(liste(ids.map(id => nomDe(V, id))))}</b></div>`; m = `<section class="il-elu ${f.t}">${f.t === 'solo' ? '' : camp(f.a)}${carteEp(il.k)}${f.t === 'solo' ? '' : camp(f.b)}<p>${FORME[f.t]}</p></section>`; break; }
    case 'gains': { const ca = sm.camps, ligne = ([id, p, r], i) => { const e = V.eq.find(x => x.id === id), g = ca ? ca.g && ca[ca.g].includes(id) : r === 1 && !sm.egal; return e ? `<li style="${teinte(e.c)};--i:${i}" class="${g ? 'premier' : ''}"><i>${ca ? '' : sm.egal ? '=' : r}</i><span class="tete">${mascotte(e, g ? 'joie' : 'calme')}</span><b>${h(e.n)}</b><small>${pl(p, 'point')}</small><strong>+${sm.d[id] || 0}${ico('piece')}</strong></li>` : ''; };
      m = `<section class="il-grand il-gains n${sm.rang.length}"><h1>${typo(d.t)}</h1>${d.x ? `<p>${typo(d.x)}</p>` : ''}<ol>${sm.rang.map(ligne).join('')}</ol>${sm.cag ? `<p class="il-plus">${image('cagnotte')}<span>La cagnotte de ${sm.cag[0]} pièces va ${sm.cag[1].length > 1 ? 'aux gagnants' : aux(nomDe(V, sm.cag[1][0]))}.</span></p>` : ''}${sm.ami ? `<p class="il-plus">${mascotte(sm.ami[0], 'joie')}<span><b>${majN(sm.ami[0])} suit ${h(nomDe(V, sm.ami[1]))}</b> pendant ${AMI_TOURS} tours. ${typo(AMIS[sm.ami[0]].x)}</span></p>` : ''}</section>`; break; }
    case 'case': m = carte(gains(sm.d), sm.gagne ? 'fete' : pieces(sm.d).some(([id, n]) => id === il.q && n < 0) && !sm.cap ? 'aie' : ''); break;
    case 'bonus': m = `<section class="il-ruban fete"><span class="il-i ph3">${tete(V, sm.l?.[0], 'joie')}</span><div><h2>${typo(d.t)}</h2><p>${typo(d.x)}</p></div></section>`; break;
    case 'boutique': m = carte(`<div class="il-o">${o.l.filter(x => x.p).map(x => `<span class="${x.off ? 'off' : ''}">${ico(x.i)}<b>${x.t}</b><small>${x.p}${ico('piece')}</small></span>`).join('')}</div>`, 'large'); break;
    case 'coffres': m = `<section class="il-trio">${[0, 1, 2].map(i => `<span style="--i:${i}">${image('coffret')}</span>`).join('')}</section>${carte()}`; break;
    case 'route': m = carte(`<div class="il-o deux">${o.l.map(x => `<span>${image(x.i)}<b>${x.t}</b><small>${ico('couronne')}${x.d === undefined ? '' : pl(x.d, 'case')}</small></span>`).join('')}</div>`, 'large'); break;
    case 'roule': { const n = il.de.reduce((a, b) => a + b, 0) + (il.plus || 0); m = `<p class="il-qui" style="${c}">${h(d.t)}</p>${il.de.length > 1 || il.plus ? `<p class="il-somme" style="${depuis(il, t)}">${il.de.join(' + ')}${il.plus ? ` + ${il.plus}` : ''} = <b>${n}</b></p>` : ''}`; break; }
    case 'bouge': break;
    default: m = carte();
  }
  return `<main class="ile-tv et-${il.et}">${entete(il, V)}${bandeau(il, V)}${m}</main>`;
}
const aux = n => les(n) ? 'aux ' + n.slice(4) : 'à ' + n;

/* ---------- Les boutons d'un choix ---------- */
/** attr(v) : l'attribut du bouton, sur un téléphone ou chez le maître du jeu. */
function boutons(o, V, attr) {
  if (o.l[0]?.ep) return `<div class="il-eps">${o.l.map(x => carteEp(x.ep, '', attr(x.v))).join('')}</div>`; if (o.abcd) return `<div class="tuiles">${o.l.map((x, j) => `<button class="tuile t${j}" ${attr(x.v)}><b>${'ABCD'[j]}</b><span>${typo(x.t)}</span></button>`).join('')}</div>`;
  if (o.mini) return `<div class="il-mini">${o.l.map(x => `<button class="il-de" ${attr(x.v)}>${x.t}</button>`).join('')}</div>`; if (o.trio) return `<div class="il-trois">${o.l.map(x => `<button ${attr(x.v)}>${image('coffret')}<b>${x.t}</b></button>`).join('')}</div>`;
  return `<div class="il-l">${o.l.map(x => { const e = x.eq && V.eq.find(y => y.id === x.eq); return `<button class="il-x ${x.gros ? 'gros' : ''} ${x.i === 'no' ? 'non' : ''}" ${attr(x.v)} ${x.off ? 'disabled' : ''} ${e ? `style="${teinte(e.c)}"` : ''}>${e ? `<span class="tete">${mascotte(e)}</span>` : x.gros ? image(x.i) : ico(x.i)}<span><b>${h(x.t)}</b>${x.s ? `<small>${typo(x.s)}</small>` : ''}</span>${x.p ? `<i>${x.p}${ico('piece')}</i>` : ''}</button>`; }).join('')}</div>`;
}

/* ---------- Le téléphone d'une équipe ---------- */
export function ileTel(V, e, t, plus = '') {
  const il = V.il, d = direIle(il, V), r = rangs(il, V.eq).find(x => x.id === e.id) || { rang: 1 }, vues = il.tamp?.[e.id] || []; let c;
  const sac = il.sac[e.id] || [], etat = `<div class="il-etat"><div>${ico('couronne')}<b>${il.co[e.id] || 0}</b><small>${il.co[e.id] > 1 ? 'couronnes' : 'couronne'}</small></div><div>${ico('piece')}<b>${il.po[e.id] || 0}</b><small>${il.po[e.id] > 1 ? 'pièces' : 'pièce'}</small></div><div>${ico('trophy')}<b>${r.rang}${r.rang === 1 ? 'er' : 'e'}</b><small>sur ${V.eq.length}</small></div></div>
  ${il.ami?.id === e.id ? `<div class="il-copain"><span>${mascotte(il.ami.k, 'joie')}</span><p><b>${majN(il.ami.k)} est avec vous${il.ami.r ? `, encore ${pl(il.ami.r, 'tour')}` : ''}</b><small>${typo(AMIS[il.ami.k].x)}</small></p></div>` : ''}${sac.length ? `<ul class="il-sac">${sac.map(k => `<li>${ico(OBJETS[k].i)}<span><b>${OBJETS[k].n}</b><small>${OBJETS[k].x}</small></span></li>`).join('')}</ul>` : ''}
  <div class="il-carnet"><p><b>Carnet de voyage</b><small>Les 5 régions : 15 pièces</small></p><div>${REGION.map(([n, i, k], z) => `<span class="${vues.includes(z) ? 'vu' : ''}" style="--c:${k}">${ico(i)}<small>${n}</small></span>`).join('')}</div></div>`;
  const quoi = `<div class="il-quoi ${PHOTOS[d.i] || d.a ? 'ph3' : ''}">${image(d.i, d.a)}<span><b>${typo(d.t)}</b>${d.x ? `<small>${typo(d.x)}</small>` : ''}</span></div>`;
  if (il.o && il.moi && V.prin) c = `<section class="il-moi ${il.et}"><h1>${typo(il.o.t)}</h1>${il.et === 'choix' && il.forme ? `<p class="il-forme">${FORME[il.forme.t]}</p>` : ''}${il.et === 'roue' ? `<div class="il-mroue">${roue(il, t)}</div>` : ''}${boutons(il.o, V, v => `data-ile="${h(v)}"`)}${fil(il, t)}</section>${['question', 'choix'].includes(il.et) ? '' : (['route', 'navette', 'de'].includes(il.et) ? '<div data-lile></div>' : '') + etat}`;
  else if (il.o && il.moi) c = `<h1>À votre équipe !</h1><p class="patience">Décidez ensemble : le choix se fait sur le téléphone principal.</p>${etat}`;
  else if (il.et === 'arrivee') c = `<h1>L’Île aux Couronnes</h1><ol class="il-regles">${REGLES.map(x => `<li>${typo(x)}</li>`).join('')}</ol><div data-lile></div>`;
  else if (il.et === 'gains') { const g = il.msg.d[e.id] || 0; c = `<h1>+${pl(g, 'pièce')}</h1>${il.msg.ami?.[1] === e.id ? `<p class="patience">${majN(il.msg.ami[0])} vous suit pendant ${AMI_TOURS} tours !</p>` : ''}${plus}${etat}`; }
  else if (il.et === 'elu' && il.forme?.t !== 'solo') { const f = il.forme, mien = f.a.includes(e.id) ? f.a : f.b, eux = mien === f.a ? f.b : f.a, av = mien.filter(x => x !== e.id); c = `${quoi}<div class="il-equipiers"><p>${av.length ? `Vous jouez avec <b>${h(liste(av.map(x => nomDe(V, x))))}</b>` : 'Vous jouez <b>seuls contre tous</b>'}</p><div>${mien.map(x => tete(V, x, 'joie')).join('')}</div><p>contre <b>${h(liste(eux.map(x => nomDe(V, x))))}</b></p><div>${eux.map(x => tete(V, x)).join('')}</div></div>`; }
  else c = `${quoi}<div data-lile></div>${etat}`;
  return `<main class="tel ile-tel ${il.o && il.moi ? 'a-moi' : ''}">${c}`;
}

/* ---------- Le maître du jeu ---------- */
export function ileMj(V, bon, plus = '') {
  const il = V.il, d = direIle(il, V), n = nomDe(V, il.q), e = V.eq.find(x => x.id === il.q), o = il.o, m = il.msg, faire = o ? e?.on ? `${vb(n, 'choisit', 'choisissent')} sur ${les(n) ? 'leur' : 'son'} téléphone. Vous pouvez aussi choisir ici à ${les(n) ? 'leur' : 'sa'} place.` : `Demandez ${aux(h(n))} et touchez ${les(n) ? 'leur' : 'son'} choix.` : il.et === 'arrivee' ? 'Lisez les règles à voix haute, puis tirez au sort qui commence.' : il.et === 'gains' ? 'Annoncez les gains, puis passez au tour suivant.' : 'Ça avance tout seul. Touchez « Suite » pour aller plus vite.';
  return `<main class="mj-ile"><div data-lile></div><section class="il-pan"><div class="il-quoi ${PHOTOS[d.i] || d.a ? 'ph3' : ''}">${image(d.i, d.a)}<span><b>${typo(d.t)}</b>${d.x ? `<small>${typo(d.x)}</small>` : ''}</span></div>
    ${il.et === 'arrivee' ? `<ol class="il-regles">${REGLES.map(x => `<li>${typo(x)}</li>`).join('')}</ol>` : ''}${il.et === 'tourne' ? `<div class="il-mroue">${roue(il, Date.now())}</div>` : ''}${o ? `<h2>${typo(o.t)}</h2>${il.et === 'choix' ? `<p class="il-forme">${FORME[il.forme.t]}${il.forme.t === 'solo' ? '' : ` : ${h(liste(il.forme.a.map(x => nomDe(V, x))))} contre ${h(liste(il.forme.b.map(x => nomDe(V, x))))}`}</p>` : ''}${bon ? `<p class="secret petit"><small>${ico('eye')} Pour vos yeux seulement</small><strong>${h(bon)}</strong></p>` : ''}${boutons(o, V, v => `data-g="ile" data-v="${h(v)}"`)}` : ''}${il.et === 'reponse' ? `<p class="il-anec"><b>${h(il.qu.ch[il.qu.bon])}</b> ${typo(il.qu.anec || '')}</p>` : ''}
    ${il.et === 'gains' ? `<ul class="il-mg">${m.rang.map(([id, p]) => { const x = V.eq.find(y => y.id === id); return x ? `<li style="${teinte(x.c)}"><b>${h(x.n)}</b><small>${pl(p, 'point')}</small><strong>+${m.d[id] || 0}</strong></li>` : ''; }).join('')}</ul>${m.cag ? `<p class="il-anec">La cagnotte (${m.cag[0]} pièces) est comprise dans les gains ${m.cag[1].length > 1 ? 'des gagnants' : 'du gagnant'}.</p>` : ''}${m.ami ? `<p class="il-anec"><b>${majN(m.ami[0])} suit ${h(nomDe(V, m.ami[1]))}</b> pendant ${AMI_TOURS} tours. ${typo(AMIS[m.ami[0]].x)}</p>` : ''}` : ''}${plus}</section>
    <p class="a-faire" role="status">${ico('next')}<span>${typo(faire)}</span></p><div class="mj-btns">${o ? '' : `<button class="b go" data-g="ile">${ico('next')}<span>${il.et === 'arrivee' ? 'Qui commence ?' : il.et === 'gains' ? il.t >= il.n ? 'Les primes de la fin' : 'Tour suivant' : 'Suite'}</span></button>`}</div></main>
  <aside class="rail"><h2>Tour ${Math.max(1, il.t)} sur ${il.n}</h2><ul>${rangs(il, V.eq).map(x => `<li data-eq="${x.id}" style="${teinte(x.c)}" class="${il.q === x.id ? 'actif' : ''}"><span class="tete">${mascotte(x)}</span><span class="etat ${x.t ? (x.on ? 'on' : 'off') : 'sans'}"></span><b>${h(x.n)}</b><strong>${il.po[x.id] || 0}</strong><span class="il-c">${ico('couronne')}${il.co[x.id] || 0}${(il.sac[x.id] || []).map(k => ico(OBJETS[k].i)).join('')}</span><span class="pm"><button data-g="pt" data-v="${x.id}:-1" aria-label="Retirer une pièce à ${h(x.n)}">−</button><button data-g="pt" data-v="${x.id}:1" aria-label="Donner une pièce à ${h(x.n)}">+</button></span></li>`).join('')}</ul></aside>`;
}

/* ---------- Le choix du jeu, avant de commencer ---------- */
export const JEUX = { '': ['Plateau télé', 'tv', 'Les épreuves s’enchaînent, comme dans une vraie émission.'], ile: ['L’Île aux Couronnes', 'carte_ile', 'Un jeu de plateau : on lance le dé, on explore l’île, et chaque tour finit par une épreuve.'] };
/** b(geste, valeur, contenu, choisi) : le bouton, propre à chaque écran. */
export const choixJeu = (mode, tours, durees, b) => `<div class="jeux">${Object.entries(JEUX).map(([k, [n, i, x]]) => b('mode', k, `${k ? '<img src="img/ile-couronne.webp" alt="">' : ico(i)}<span><b>${n}</b><small>${x}</small></span>`, (mode || '') === k)).join('')}</div>${mode === 'ile' ? `<div class="formules">${durees.map(([n, t]) => b('tours', n, `${t}, ${n} tours`, (tours || 8) === n)).join('')}</div>` : ''}`;
/** Le score de la fin, en clair. */
export const totalIle = (il, id) => `${pl(il.co[id] || 0, 'couronne')} et ${pl(il.po[id] || 0, 'pièce')}`;
