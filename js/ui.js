import { CARTES, forme } from './cartes.js'; import { ico } from './icones.js'; import PAYS from '../data/pays.js'; import { mascotte } from './mascottes.js';
export { ico };
export const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Texte affiché : apostrophe courbe, et jamais de guillemet ou de point d'interrogation seul en début de ligne. */
export const typo = s => h(String(s ?? '').replace(/'/g, '’').replace(/« /g, '«\u00a0').replace(/ ([»?!:;%€])/g, '\u00a0$1')).replace(/[^\s\u00a0]+-(?:t-)?(?:on|ils?|elles?|je|tu|vous|nous|ce|là|ci)\b/gi, '<span class="soude">$&</span>');
export const COULEURS = { rouge: ['Rouge', '#E5342B', '#fff'], bleu: ['Bleu', '#2447F9', '#fff'], jaune: ['Jaune', '#FFC61A', '#16103A'], vert: ['Vert', '#0A8A5F', '#fff'], rose: ['Rose', '#FF7BB5', '#16103A'], orange: ['Orange', '#FF8A1F', '#16103A'], violet: ['Violet', '#7A3CF0', '#fff'], turquoise: ['Turquoise', '#22C3DD', '#16103A'] };
const NUIT = ['Nuit', '#2A1D6B', '#fff']; // fond du classement et de la fin : toutes les couleurs d'équipe s'y détachent
export const teinte = c => { const x = c === 'nuit' ? NUIT : COULEURS[c] || COULEURS.bleu; return `--eq:${x[1]};--eqt:${x[2]}`; };
export const pl = (n, un, des) => `${n} ${Math.abs(n) > 1 ? (des || un + 's') : un}`;
/** « A », « A et B », « A, B et C ». */
export const liste = l => l.length < 3 ? l.join(' et ') : `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}`;
/** « aux Cornichons », « au Gang », « à Team Rocket » ; de : « des », « du », « de », « d’ ». */
export const aEq = n => /^les /i.test(n) ? 'aux ' + n.slice(4) : /^le /i.test(n) ? 'au ' + n.slice(3) : 'à ' + n;
export const deEq = n => /^les /i.test(n) ? 'des ' + n.slice(4) : /^le /i.test(n) ? 'du ' + n.slice(3) : /^[aeiouyàâéèêëîïôöùûü]/i.test(n) ? 'd’' + n : 'de ' + n;
/** L'humeur de la mascotte d'une équipe, d'après ce que tout le monde voit à l'écran. */
/** L'humeur du présentateur : il parle quand on lit une question, fête une bonne réponse, compatit sinon. */
export function humeurPr(V) {
  const s = V.sc; if (V.phase === 'final') return 'joie'; if (V.phase === 'suspense') return 'parle'; if (V.phase !== 'jeu' || !s) return 'calme';
  if (s.res?.length) return s.res.some(r => r.p > 0) ? 'joie' : 'triste'; return !s.main && ['mj', 'lire'].includes(V.par?.k) ? 'parle' : 'calme';
}
export function humeur(V, id) {
  const s = V.sc; if (V.phase === 'jeu' && s) {
    const r = s.res?.filter(x => x.id === id) || []; if (s.res?.length) return r.length ? r.reduce((n, x) => n + x.p, 0) > 0 ? 'joie' : 'triste' : 'calme';
    if (s.main === id) return 'parle'; if ((V.hors || []).includes(id)) return 'triste'; if (s.tour === id && !s.main) return 'parle'; return 'calme';
  }
  return 'calme';
}
/** Au classement : le premier jubile, le dernier s'endort. */
const rangHumeur = (e, l) => e.rang === 1 && e.s > 0 ? 'joie' : l.length > 2 && e.s === l[l.length - 1].s && e.rang > 2 ? 'dodo' : 'calme';
export const pts = n => (n > 0 ? '+' : '') + n;
export const logo = (c = '') => `<div class="logo ${c}" role="img" aria-label="Le grand Quizz"><span class="logo-h">Le grand</span><span class="logo-q"><svg viewBox="0 0 120 128" aria-hidden="true"><path d="M78 78l30 34" stroke="#FFC61A" stroke-width="24" stroke-linecap="round"/><circle cx="58" cy="58" r="56" fill="#FFC61A"/><circle cx="58" cy="58" r="37" fill="#16103A"/><circle cx="58" cy="61" r="28" fill="#A81E17"/><circle cx="58" cy="55" r="28" fill="#F0412E"/><path d="M42 47a19 19 0 0 1 17-11" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></svg><span>uizz</span></span></div>`;
export const decor = () => `<svg class="decor" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="46"><circle cx="400" cy="400" r="70"/><circle cx="400" cy="400" r="165"/><circle cx="400" cy="400" r="260"/><circle cx="400" cy="400" r="355"/></g></svg>`;
/** L'icône d'une épreuve en relief doré, comme à la télé ; le dessin simple prend le relais si l'image manque. */
export const ico3 = k => `<span class="ico3">${ico(k)}<img src="img/3d/ep-${k}.webp" width="360" height="360" alt="" decoding="async" draggable="false" onload="this.parentNode.classList.add('la')" onerror="this.remove()"></span>`;
const LET = 'ABCDE';
const TEINTES = { geo: 'bleu', hist: 'orange', sci: 'vert', nat: 'vert', cine: 'rouge', serie: 'violet', zik: 'rose', art: 'orange', lit: 'jaune', sport: 'vert', food: 'orange', jv: 'violet', anime: 'rouge', disney: 'bleu', impro: 'jaune', lang: 'turquoise', myth: 'jaune', tech: 'turquoise', region: 'bleu', corps: 'rose', espace: 'violet', marque: 'rouge', nostal: 'rose', quot: 'turquoise', monde: 'turquoise', fete: 'rouge', swars: 'jaune', heros: 'rouge', fanta: 'violet', foot: 'vert', celeb: 'rose', auto: 'bleu', jeux: 'orange', polar: 'turquoise', voyage: 'bleu', amour: 'rose', tele: 'violet', rire: 'jaune', myst: 'violet', argent: 'jaune', maths: 'bleu', droit: 'orange', moto: 'rouge', rap: 'violet', relig: 'turquoise', pol: 'bleu', mode: 'rose', boire: 'rouge', maison: 'orange', etr: 'vert', boulot: 'turquoise', philo: 'rose', mer: 'bleu', web: 'turquoise', treal: 'rose', snack: 'orange', toutou: 'vert', dino: 'vert', record: 'jaune', noelt: 'rouge', college: 'bleu', jo: 'bleu', basket: 'orange', rugby: 'vert', bolide: 'rouge', poke: 'jaune', trone: 'violet', mechant: 'violet', peur: 'violet', tennis: 'vert', velo: 'jaune', combat: 'rouge', monta: 'bleu', meteo: 'turquoise', jardin: 'vert', pain: 'orange', antik: 'jaune', cheva: 'violet', pirate: 'turquoise', espion: 'bleu', scene: 'rouge', paris: 'rose', usa: 'bleu', nippon: 'rouge', vacan: 'orange', bebe: 'rose', nom: 'turquoise', danse: 'rose', serieux: 'vert' };
export const icoTheme = t => t === 'serieux' ? t : 't_' + t;
const pastilleTh = t => TEINTES[t] ? `<i class="th" style="${teinte(TEINTES[t])}">${ico(icoTheme(t))}</i>` : '';
const NIVEAUX = ['', 'facile', 'moyenne', 'difficile'];
/** L'échelle et le pion de l'équipe : il grimpe au niveau choisi, y reste si la réponse est bonne, tombe sinon. */
function echelle(x, role, eq) {
  const e = eq?.find(q => q.id === x.eq), a = x.haut === false ? 0 : x.n, de = x.haut === false ? x.n : 0, bouge = x.n && x.haut !== true && encours('ech' + role, x.cle);
  return `<div class="ech" role="img" aria-label="${x.n ? `Niveau ${x.n} sur 10` : 'Échelle de 1 à 10'}"><ol>${Array.from({ length: 10 }, (_, i) => `<li class="${x.n === 10 - i && x.haut !== false ? 'ici' : ''}"><span>${10 - i}</span></li>`).join('')}</ol><b class="pion ${bouge ? (x.haut === false ? 'chute' : 'grimpe') : ''} ${x.haut ? 'gagne' : ''}" style="${teinte(e?.c)};--de:${de};--a:${a};--t:-${bouge || 0}ms">${h((e?.n || '?').replace(/^(les|la|le|l’|l') ?/i, '').slice(0, 1).toUpperCase())}</b></div>`;
}

/** Les questions d'un passage de Rafale : [question, réponse, trouvée ?]. Le maître du jeu en a la liste complète. */
export const recap = l => `<ul class="recap">${l.map(([q, r, ok]) => `<li class="${ok ? 'su' : 'rate'}">${ico(ok ? 'ok' : 'no')}<span>${typo(q)}</span><b>${typo(r)}</b></li>`).join('')}</ul>`;
/** Le même passage, vu de la télé, en un seul panneau : les questions ratées avec leur réponse, puis les réponses trouvées en étiquettes. */
const RATES = 12;
const retour = l => {
  const non = l.filter(x => !x[2]), oui = l.filter(x => x[2]), n = Math.min(non.length, RATES), reste = non.length - n;
  return `<div class="retour ${n > 5 ? 'deux' : ''} ${n > 8 ? 'serre' : ''}">${n ? `<h2>${ico('eye')}<span>${n > 1 ? 'Il fallait répondre' : 'La réponse ratée'}</span></h2><ul class="non">${non.slice(0, n).map(([q, r]) => `<li><span>${typo(q)}</span><b>${typo(r)}</b></li>`).join('')}</ul>${reste ? `<p>et ${pl(reste, 'autre question', 'autres questions')}</p>` : ''}` : ''}${oui.length ? `<h2 class="su">${ico('ok')}<span>${n ? 'Bien trouvé' : 'Sans faute !'}</span></h2><ul class="oui">${oui.map(x => `<li>${typo(x[1])}</li>`).join('')}</ul>` : ''}</div>`;
};
/** La « scène » : même contenu pour la TV, les équipes et le maître du jeu. */
export function scene(s, role, eq) {
  if (!s) return '';
  if (s.ech) { const { ech, ...r } = s; return `<div class="cote">${echelle(ech, role, eq)}<div>${scene(r, role)}</div></div>`; }
  if (s.recap && (s.page != null || role === 'montre')) return retour(s.recap.l);
  let o = s.fatal && !s.q ? chronos(s.fatal, role) : s.face && (s.face.grand || role !== 'tv' && role !== 'montre') ? s.face.grand ? affiche(s.face, role) : tableauDuel(s.face, 1) : '';
  if (s.pile) o += chronoCache(s.pile, role, eq);
  if (s.lab) o += `<p class="etiq" style="--n:${s.lab.length}">${pastilleTh(s.th)}<span>${typo(s.lab)}</span>${s.niv ? `<span class="niv" role="img" aria-label="Question ${NIVEAUX[s.niv]}">${[1, 2, 3].map(i => `<i class="${i <= s.niv ? 'on' : ''}"></i>`).join('')}</span>` : ''}</p>`;
  if (s.img?.cache) o += `<figure class="visuel photo cachee" style="--r:${s.img.r}"><div><span>${ico('chut')}<b>${h(s.img.l)}</b><small>${h(s.img.d)}</small></span></div><figcaption></figcaption></figure>`;
  else if (s.img?.logo) { const [x, y] = s.img.o; o += `<figure class="visuel photo logo-m" style="--r:1.3"><div style="background:${h(s.img.fond)}"><div class="recul" ${s.flou ? dataFlou(s.flou) : ''} style="--ox:${x}%;--oy:${y}%"><img src="${h(s.img.url)}" alt="Logo à deviner" decoding="sync" onerror="this.dispatchEvent(new Event('sans-photo',{bubbles:true}))"></div></div></figure>`; }
  else if (s.img?.url) { // cadre : la partie utile de l'image (gauche, haut, largeur, hauteur), puis sa forme (largeur / hauteur)
    const [x, y, l, t, r] = s.img.cadre, p = (a, b) => (100 * a / b).toFixed(2) + '%';
    o += `<figure class="visuel photo ${s.img.clair ? 'clair' : ''}" style="--r:${r}"><div ${s.flou ? `class="flou" ${dataFlou(s.flou)}` : ''}><img src="${h(s.img.url)}" alt="Image à deviner" referrerpolicy="no-referrer" decoding="sync" style="width:${p(1, l)};height:${p(1, t)};left:-${p(x, l)};top:-${p(y, t)}" onerror="lgqPhoto(this)"></div><figcaption>${h(s.img.cr || '')}</figcaption></figure>`;
  }
  else if (s.img) o += s.img.dr ? `<div class="visuel drapeau"><img src="img/drapeaux/${h(s.img.dr)}.svg" alt="Drapeau à deviner"></div>` : `<div class="visuel pays"><svg viewBox="0 0 300 300" role="img" aria-label="Silhouette de pays à deviner"><path d="${PAYS[s.img.pays]?.[1] || ''}"/></svg></div>`;
  if (s.map) o += mappe(s.map, eq, role);
  if (s.flou && !s.face) o += `<p class="info enjeu" ${dataFlou(s.flou)}></p>`;
  if (s.disque?.vues) o += diapo(s.disque, role);
  else if (s.disque && role === 'tv') o += `<div class="platine ${s.disque.on ? 'joue' : ''} ${s.disque.cov ? 'devoilee' : ''}"><div class="barres">${Array.from({ length: 40 }, (_, i) => `<i style="--a:${i * 9}deg;--t:${(.38 + (i * 7 % 11) / 22).toFixed(2)}s;--h:${(.45 + (i * 5 % 9) / 14).toFixed(2)}"></i>`).join('')}</div><div class="disque ${s.disque.on ? 'tourne' : ''}"><i></i></div>${s.disque.cov ? `<img src="${h(s.disque.cov)}" alt="" onerror="this.parentNode.classList.remove('devoilee');this.remove()">` : ''}</div>`;
  else if (s.disque) o += `<div class="disque ${s.disque.on ? 'tourne' : ''} ${s.disque.cov ? 'pochette' : ''}">${s.disque.cov ? `<img src="${h(s.disque.cov)}" alt="" onerror="this.remove()">` : ''}<i></i></div>`;
  if (s.emo) o += `<div class="emo">${h(s.emo)}</div>`;
  if (s.kar && role !== 'equipe') o += parolesEcran(s.kar, role);
  if (s.mot && s.pose) o += `<div class="lettres" data-pose="${s.pose.a},${s.pose.t},${s.pose.pas}">${[...s.mot].map(c => c === ' ' ? c : `<b style="visibility:hidden">${h(c)}</b>`).join('')}</div>`;
  else if (s.mot) o += `<div class="lettres">${/^\S( \S)+$/u.test(s.mot) ? s.mot.split(' ').map(c => `<span>${h(c)}</span>`).join(' ') : h(s.mot)}</div>`;
  if (s.bac) o += petitBac(s.bac, role, eq);
  if (s.big) o += `<div class="geant">${h(s.big)}</div>${s.info ? `<p class="info">${h(s.info)}</p>` : ''}`;
  if (s.dit) o += `<h2 class="question dit">${h(s.dit)}</h2>`;
  if (s.axe) o += axe(s.axe, role, eq);
  if (s.cof) o += quatreEnigmes(s.cof, eq);
  if (s.gril) o += `<div class="grille ${role === 'equipe' || role === 'buzzer' ? 'rangs' : ''}">${s.gril.th.map((t, c) => `<div><b><span>${pastilleTh(s.gril.ic?.[c])}${typo(t)}</span></b>${[1, 2, 3, 4].map((p, l) => { const pris = s.gril.pris.includes(`${c}-${l}`); return role === 'mj' ? `<button data-a="case" data-v="${c}-${l}" ${pris ? 'disabled' : ''} class="p${p}" aria-label="${h(t)}, ${p}">${pris ? '' : p}</button>` : role === 'equipe' && s.in?.k === 'case' ? `<button data-j="case" data-s="${c}-${l}" ${pris ? 'disabled' : ''} class="p${p}" aria-label="${h(t)}, ${p}">${pris ? '' : p}</button>` : `<span class="${pris ? 'pris' : 'p' + p}">${pris ? '' : p}</span>`; }).join('')}</div>`).join('')}</div>`;
  if (s.q) o += `<h2 class="question ${s.q.length > 95 ? 'longue' : ''}">${typo(s.q)}</h2>`;
  if (s.ind) o += `<ol class="indices">${s.ind.map((x, i) => `<li class="${i === s.ind.length - 1 ? 'neuf' : ''}">${h(x)}</li>`).join('')}</ol>`;
  if (s.ch && role !== 'equipe') o += `<div class="tuiles n${s.ch.length}">${s.ch.map((c, i) => `<div class="tuile t${i} ${s.vus <= i ? 'attend' : ''} ${s.ec === i ? 'ecoute' : ''} ${s.pris === i ? 'pris' : ''} ${s.bon != null ? (i === s.bon || s.bon === 'tous' ? 'bon' : 'terne') : ''}">${s.rang == null ? `<b>${LET[i]}</b>` : s.rang ? `<b>${i + 1}</b>` : ''}<span>${typo(c)}</span>${s.ec === i ? ico('son') : ''}${s.mise ? `<em class="mise">${s.mise[i]} mots<i>+${s.mise[i]}</i></em>` : ''}</div>`).join('')}</div>`;
  if (s.liste) o += `<ol class="ordre-l">${s.liste.map(x => `<li>${h(x)}</li>`).join('')}</ol>`;
  if (s.puces) o += `<div class="puces ${s.gros ? 'gros' : ''}">${s.puces.map(x => `<span class="${x[1] ? 'on' : ''}">${h(x[0])}</span>`).join('')}</div>`;
  if (s.cart && role !== 'equipe') { const [t, ...d] = s.cart; o += `<div class="reponse cart"><strong style="--m:${Math.max(...String(t).split(/[\s-]+/).map(x => x.length), 5)}">${typo(t)}</strong><em>${typo(d.join(', '))}</em></div>`; }
  else if (s.rep && !(s.ch && role !== 'equipe')) o += `<div class="reponse ${s.vrai ? 'vrai' : ''}"><small>${s.vrai ? 'Le vrai prix' : 'Réponse'}</small><strong style="--m:${Math.max(...String(s.rep).split(/[\s-]+/).map(x => x.length), 5)}">${typo(s.rep)}</strong></div>`;
  if (s.note) o += `<p class="note">${typo(s.note)}</p>`;
  if (s.info && !s.big) o += `<p class="info">${h(s.info)}</p>`;
  if (s.fatal && s.q) o += chronos(s.fatal, role);
  return o;
}
/* ---------- Dernier Chrono ---------- */
/** Les chronos de toutes les équipes. Celui qui tourne suit le chrono de la page (battre), les autres montrent le temps mis de côté. */
export const chronos = (f, role) => `<ul class="chronos ${role === 'tv' ? 'grand' : 'petit'}" style="--nc:${f.eq.length > 4 ? Math.ceil(f.eq.length / 2) : f.eq.length};--nt:${f.eq.length === 2 || f.eq.length === 4 ? 2 : 3}">${f.eq.map(e => `<li style="${teinte(e.c)};--p:${(e.ms / 600).toFixed(1)}%" class="${e.out ? 'sorti' : ''} ${e.la ? 'la' : ''} ${e.gagne ? 'gagne' : ''}"><b>${h(e.n)}</b><strong ${e.la && f.etape === 'jeu' ? 'data-vif' : ''}>${Math.ceil(e.ms / 1000)}</strong><i></i></li>`).join('')}</ul>`;
/* ---------- Pile à temps ---------- */
/** p : { n : les secondes à atteindre, t0 : l'heure du départ, vue : le temps où le chrono se voit, eq : qui a appuyé, et quand une fois la manche finie }. */
function chronoCache(p, role, eq = []) {
  const vise = `<p class="vise">Il faut appuyer à <b>${p.n} secondes</b></p>`;
  if (p.etape === 'annonce') return `<div class="pile p-but"><p>Le temps à atteindre</p><strong>${p.n}</strong><p>secondes</p></div>`;
  if (p.etape === 'jeu') return `<div class="pile jeu">${vise}<strong data-pile="${p.t0},${p.vue}"></strong>${role === 'tv' || role === 'mj' ? `<ul class="appuis">${eq.map(e => `<li style="${teinte(e.c)}" class="${p.eq.some(x => x.id === e.id) ? 'on' : ''}">${h(e.n)}${ico('ok')}</li>`).join('')}</ul>` : ''}</div>`;
  const n = p.n * 1000, l = Math.max(400, ...p.eq.map(x => Math.abs(x.t - n))) * 1.12; if (role === 'equipe' || role === 'buzzer') return '';
  return `<div class="pile fin">${axe({ g: 'Trop tôt', d: 'Trop tard', but: { x: 50, txt: `${p.n} s` }, pts: p.eq.map(x => ({ id: x.id, x: 50 + 50 * (x.t - n) / l })) }, role, eq)}</div>`;
}
let image = 0, ecart = 0; // le chrono défile à chaque image, à l'heure du maître du jeu
const defiler = () => {
  image = 0; const l = document.querySelectorAll('[data-pile]'); if (!l.length) return; const t = Date.now() + ecart;
  l.forEach(e => { const [t0, vue] = e.dataset.pile.split(',').map(Number), d = t - t0, [c, x] = d < -3000 ? ['pret', 'Prêts ?'] : d < 0 ? ['dec', '' + Math.ceil(-d / 1000)] : d < vue ? ['court', (d / 1000).toFixed(3).replace('.', ',')] : ['cache', '?']; if (e.textContent !== x) e.textContent = x; if (e.dataset.c !== c) e.dataset.c = c; });
  image = requestAnimationFrame(defiler);
};
/* ---------- Petit Bac Express ---------- */
/** b : { l : la lettre, c : les cinq catégories, ok : les équipes qui ont rendu leur copie, eq : à la correction, les réponses v, leurs points p et le total n de chaque équipe }. */
function petitBac(b, role, eq = []) {
  const tel = role === 'equipe' || role === 'buzzer';
  if (!b.eq) return `<div class="p-bac"><b class="l-bac ${b.l === '?' ? 'attend-l' : ''}">${b.l}</b><ol>${b.c.map(c => `<li>${h(c)}</li>`).join('')}</ol></div>${b.ok?.length ? `<ul class="appuis">${b.ok.map(i => eq.find(e => e.id === i)).filter(Boolean).map(e => `<li style="${teinte(e.c)}" class="on">${h(e.n)}${b.prem === e.id ? '<b class="bonus">+1</b>' : ico('ok')}</li>`).join('')}</ul>` : ''}`;
  if (role === 'mj') return `<div class="p-bac"><b class="l-bac">${b.l}</b></div>`;
  const cas = (q, j) => `<td class="v${q.p[j] || 0}"><span>${h(q.v[j] || '—')}</span><b>${q.p[j] || 0}</b></td>`, max = Math.max(...b.eq.map(q => q.n));
  return tel ? '' : `<div class="p-bac copie n${b.eq.length}"><table><tr><th class="l-bac">${b.l}</th>${b.c.map(c => `<th>${h(c)}</th>`).join('')}<th>Total</th></tr>${b.eq.map(q => { const e = eq.find(x => x.id === q.id); return e ? `<tr style="${teinte(e.c)}" class="${b.fini && q.n === max && max ? 'gagne' : ''}"><th>${h(e.n)}${q.prem ? '<small class="bonus">+1 bonus</small>' : ''}</th>${b.c.map((_, j) => cas(q, j)).join('')}<th class="tot">${q.n}</th></tr>` : ''; }).join('')}</table></div>`;
}
/* ---------- Le Curseur ---------- */
/** a : { g, d : les deux bouts, pts : les curseurs des équipes (x en % de la ligne), but : { x, z : les zones [demi-largeur, points], txt } }. */
export function axe(a, role, eq = []) {
  const { but } = a, t = but && !a.secret ? encours('axe' + role, a.g + but.x + a.pts.length, 2500) : 0;
  return `<figure class="axe ${but ? 'vu' : ''}">${a.t ? `<h3>${h(a.t)}</h3>` : ''}<div class="ligne" ${role === 'mj' && a.poser ? 'data-poser' : ''} ${a.glisse ? 'data-glisse' : ''}><span>${but?.z ? [...but.z].reverse().map(([l, p]) => `<i class="zone z${p}" style="left:${but.x - l}%;width:${2 * l}%"></i>`).join('') : ''}</span>${but?.z ? but.z.flatMap(([l, p], i) => { const m = i ? (l + but.z[i - 1][0]) / 2 : 0; return m ? [[but.x - m, p], [but.x + m, p]] : [[but.x, p]]; }).filter(([x]) => x > 1.5 && x < 98.5).map(([x, p]) => `<u style="left:${x}%">${p}</u>`).join('') : but ? `<u class="top" style="left:${but.x}%">${h(but.txt)}</u>` : ''}${a.pts.map((p, i) => { const e = eq.find(q => q.id === p.id); return `<i class="aig ${t ? 'tombe' : ''}" style="${teinte(e?.c)};left:${p.x}%;--t:${i * 160 - t}ms"><b>${h((e?.n || '').replace(/^(les|la|le|l’|l') ?/i, '').slice(0, 1).toUpperCase())}</b></i>`; }).join('')}</div><figcaption><b>${h(a.g)}</b><b>${h(a.d)}</b></figcaption></figure>`;
}
/* ---------- Le Coffre ---------- */
/** c : { l : les énigmes { q, r : le chiffre s'il est connu, e : l'explication }, faux : les codes ratés de chaque équipe }. */
function quatreEnigmes(c, eq = []) {
  return `<div class="coffre ${c.rev ? 'fin' : ''} ${c.ouvert ? 'ouvert' : ''}"><ol>${c.l.map((x, i) => `<li class="${x.r != null ? 'su' : ''}" style="--n:${Math.max(24, x.q.length)}"><div><p>${typo(x.q)}</p>${x.e ? `<small>${typo(x.e)}</small>` : ''}</div><b>${x.r ?? '?'}</b></li>`).join('')}</ol>${c.faux.length ? `<ul class="appuis">${c.faux.map(f => { const e = eq.find(q => q.id === f.id); return e ? `<li class="non" style="${teinte(e.c)}">${h(e.n)}${ico('no')}${f.n > 1 ? f.n : ''}</li>` : ''; }).join('')}</ul>` : ''}</div>`;
}
/* ---------- Le Duel ---------- */
/** Où en est le duel : deux noms, un point plein par manche gagnée. */
export const tableauDuel = (f, petit) => `<div class="t-duel ${petit ? 'petit' : ''} ${f.defi ? 'defi' : ''}">${f.eq.map(e => `<p style="${teinte(e.c)}" class="${f.fin && f.qui === e.id ? 'gagne' : ''}"><b>${h(e.n)}</b>${f.defi ? '' : `<span role="img" aria-label="${pl(e.mg, 'manche gagnée', 'manches gagnées')}">${[1, 2].map(i => `<i class="${i <= e.mg ? 'on' : ''}"></i>`).join('')}</span>`}</p>`).join('')}</div>`;
/** L'affiche des deux champions, avec la roulette qui choisit l'épreuve. */
function affiche(f, role) {
  const t = encours('duel' + role, f.no, 1200), r = f.l?.length > 1 ? encours('roue' + role, f.no + f.jeu, 3400) : 0, fin = f.grand === 'fin', cote = (e, i) => `<div class="champion c${i} ${t ? 'entre-d' : ''} ${fin && f.qui ? f.qui === e.id ? 'vainqueur' : 'battu' : ''}" style="${teinte(e.c)};--t:-${t}ms">${mascotte(e, fin && f.qui ? f.qui === e.id ? 'joie' : 'triste' : 'parle')}<b>${h(e.n)}</b>${e.p ? `<em>${h(e.p)}</em>` : ''}${fin && !f.defi ? `<span class="manches">${[1, 2].map(n => `<i class="${n <= e.mg ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>`;
  const roue = !f.l || role === 'equipe' || role === 'buzzer' ? '' : `<div class="roulette"><div class="fente ${r && role === 'tv' ? 'tourne' : ''}" style="--t:-${r}ms;--n:${f.l.length - 1}"><ul>${(role === 'tv' ? f.l : f.l.slice(-1)).map(([k, n]) => `<li>${ico(k)}<span>${h(n)}</span></li>`).join('')}</ul></div><p class="${r && role === 'tv' ? 'apres' : ''}" style="--t:-${r}ms">${h(f.court)}</p></div>`;
  return `<div class="duel-tv ${f.grand}">${cote(f.eq[0], 0)}<strong class="vs">VS</strong>${cote(f.eq[1], 1)}</div>${roue}`;
}
/* ---------- Les images d'une œuvre ---------- */
/** Trois vues qui se fondent l'une dans l'autre, sans noir ni éclair. Si aucune ne se charge, la pochette prend leur place. */
function diapo(d, role) {
  const { l, cadre: [x, y, w, t, r], cr } = d.vues, p = (a, b) => (100 * a / b).toFixed(2) + '%', e = encours('vues' + role, l[0], 1e9);
  return `<figure class="visuel photo vues n${l.length}" style="--r:${r}" data-cov="${h(d.cov || '')}"><div>${l.map((u, i) => `<img src="${h(u)}" alt="" referrerpolicy="no-referrer" decoding="async" style="width:${p(1, w)};height:${p(1, t)};left:-${p(x, w)};top:-${p(y, t)};--t:${i * 4000 - e}ms">`).join('')}</div><figcaption>${h(cr)}</figcaption></figure>`;
}
/** Wikimédia refuse parfois une photo (trop de demandes) : les autres adresses de la même image, à essayer dans l'ordre. */
export function ailleurs(u) {
  if (!u.includes('//upload.wiki')) return []; if (u.includes('/thumb/')) return [u.replace('upload.wiki', 'thumb.wiki'), u];
  const m = u.match(/^(.*\/wikipedia\/\w+)(\/\w\/\w\w\/)([^/]+)$/); return m ? [...[960, 500].map(n => `${m[1]}/thumb${m[2]}${m[3]}/${n}px-${m[3]}`), u] : [u];
}
if (typeof window !== 'undefined') window.lgqPhoto = i => {
  const l = i.lgq ||= ailleurs(i.getAttribute('src')), u = l.shift(); if (u) { if (l.length) i.src = u; else setTimeout(() => { if (i.isConnected) i.src = u + (u.includes('?') ? '&' : '?') + 'r'; }, 1500); return; }
  i.parentNode?.classList.add('panne'); i.dispatchEvent(new Event('sans-photo', { bubbles: true }));
};
const sansVue = i => { const f = i.closest?.('.vues'); if (!f) return; i.remove(); if (f.querySelector('img')) return; if (!f.dataset.cov) return f.remove(); f.className = 'visuel photo'; f.style.setProperty('--r', 1); f.firstChild.innerHTML = `<img src="${h(f.dataset.cov)}" alt="" style="width:100%;height:100%">`; f.dataset.cov = ''; f.lastChild.textContent = ''; };
// une vidéo retirée de YouTube ne donne pas d'erreur, mais une petite image grise de 120 pixels
if (typeof document !== 'undefined') { document.addEventListener('error', ev => sansVue(ev.target), true); document.addEventListener('load', ev => { if (ev.target.naturalWidth && ev.target.naturalWidth <= 120) sansVue(ev.target); }, true); }
/* ---------- Chantez la suite ---------- */
/** k : { l : les lignes [seconde, texte], mots : la ligne à trouver (un tiret par lettre, ou les vraies lettres), on : la musique joue, ok }. */
function parolesEcran(k, role) {
  const n = k.mots.join(' ').length, i = k.on ? -1 : k.l.length; let j = 0;
  const trou = `<p class="trou ${k.ok == null ? '' : k.ok ? 'su' : 'rate'}" style="--n:${n}">${k.mots.map((m, a) => a < (k.d || 0) ? `<em>${h(m)}</em>` : `<span>${[...m].map(c => c === '_' ? '<i></i>' : k.ok != null && /[\p{L}\p{N}]/u.test(c) ? `<i style="--r:${j++}"><b>${h(c)}</b></i>` : `<u>${h(c)}</u>`).join('')}</span>`).join(' ')}</p>`;
  return `<div class="kar ${k.on ? 'on' : 'stop'}">${role === 'mj' ? '' : k.l.map((x, a) => `<p class="${rangKar(a, i, k.l.length)}" style="--n:${x[1].length}">${h(x[1])}</p>`).join('')}${trou}</div>`;
}
/** Trois lignes à l'écran : celle qu'on chante, celle d'avant et celle d'après. */
const rangKar = (a, i, n) => i >= n ? (a >= n - 2 ? 'passe' : '') : a === i ? 'ici' : a === i - 1 ? 'passe' : a === i + 1 || i < 0 && a === 1 ? 'suit' : '';
export function karaoke(app, k, t) {
  const l = app.querySelectorAll('.kar>p:not(.trou)'); if (!l.length) return; let i = -1; k.l.forEach((x, a) => { if (x[0] <= t + .12) i = a; });
  l.forEach((p, a) => { const c = rangKar(a, i, k.l.length + 1); if (p.className !== c) p.className = c; }); app.querySelector('.kar').classList.toggle('bientot', i >= k.l.length - 1);
}
/* ---------- L'image cachée ---------- */
/** Où en est l'image : le temps écoulé depuis le début, sans compter les pauses. */
export const ecoule = (f, t) => f.a + (f.t ? Math.max(0, t - f.t) : 0);
export const enJeu = (f, t) => Math.max(1, 5 - Math.floor(5 * ecoule(f, t) / f.d));
/** Le flou, en part de la hauteur de l'image. Il baisse vite au début puis lentement : c'est ainsi que l'œil voit une progression régulière. */
const flouA = (f, t) => { const p = Math.min(1, ecoule(f, t) / f.d); return .075 * (Math.exp(-2.9 * p) - Math.exp(-2.9)) / (1 - Math.exp(-2.9)); };
/** Le recul sur un logo : on part 6,4 fois trop près et on s'éloigne au même rythme du début à la fin. */
const PRES = 6.4, recul = (f, t) => PRES ** (1 - Math.min(1, ecoule(f, t) / f.d));
const dataFlou = f => `data-flou="${f.a},${f.t || 0},${f.d}"`;
const defloute = t => document.querySelectorAll('[data-flou]').forEach(e => { const [a, d0, d] = e.dataset.flou.split(',').map(Number), f = { a, t: d0, d }; if (e.tagName === 'P') { const x = `${pl(enJeu(f, t), 'point')} en jeu`; if (e.textContent !== x) e.textContent = x; } else if (e.className === 'recul') { const z = recul(f, t); e.style.setProperty('--z', z.toFixed(3)); e.style.setProperty('--k', ((1 - 1 / z) / (1 - 1 / PRES)).toFixed(4)); } else e.style.setProperty('--n', flouA(f, t).toFixed(4)); });
/** Voyelles volées : les lettres se posent une par une, de gauche à droite. Renvoie vrai si une lettre vient d'arriver. */
export const poserLettres = t => { let neuf = false; document.querySelectorAll('[data-pose]').forEach(e => { const [a, d0, pas] = e.dataset.pose.split(',').map(Number), n = d0 && t < d0 && !a ? 0 : Math.floor(ecoule({ a, t: d0 }, t) / pas) + 1; e.querySelectorAll('b,span').forEach((l, i) => { const v = i < n ? '' : 'hidden'; if (l.style.visibility !== v) { l.style.visibility = v; neuf = true; if (!v && e.dataset.vu && l.tagName === 'B') l.animate?.([{ transform: 'translateY(-.35em) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.4,1)' }); } }); e.dataset.vu = 1; }); return neuf; };
/* ---------- La carte d'« Où est-ce ? » ---------- */
/** m : { c : la carte, pts : les points des équipes, but : le bon endroit, nom }. Quand la réponse tombe, on se rapproche pour bien voir les écarts. */
function mappe(m, eq = [], role) {
  const r = forme(m.c), l = [...m.pts.map(p => [p.x, p.y]), ...(m.but ? [m.but] : [])], mi = i => Math.min(...l.map(p => p[i])), ma = i => Math.max(...l.map(p => p[i])), entre = (v, a, b) => Math.min(b, Math.max(a, v));
  const z = m.but ? entre(1 / (Math.max(ma(0) - mi(0), ma(1) - mi(1)) + .24), 1, 3.2) : 1, [x0, y0] = m.but ? [0, 1].map(i => entre((mi(i) + ma(i)) / 2 - .5 / z, 0, 1 - 1 / z)) : [0, 0], pose = (x, y) => `left:${(100 * (x - x0) * z).toFixed(2)}%;top:${(100 * (y - y0) * z).toFixed(2)}%`, t = m.but ? encours('mappe' + role, m.nom, 2500) : 0;
  return `<figure class="visuel photo mappe" style="--r:${r.toFixed(3)}"><div ${role === 'mj' && !m.but ? 'data-poser' : ''}><img src="img/cartes/${m.c}.svg" alt="${CARTES[m.c].nom}" style="width:${100 * z}%;height:${100 * z}%;left:${-100 * x0 * z}%;top:${-100 * y0 * z}%">${m.pts.map((p, i) => { const e = eq.find(q => q.id === p.id); return e ? `<i class="pin ${t ? 'tombe' : ''}" style="${teinte(e.c)};${pose(p.x, p.y)};--t:${(m.pts.length - i) * 160 - t}ms"></i>` : ''; }).join('')}${m.but ? `<i class="but ${t ? 'tombe' : ''}" style="${pose(...m.but)};--t:${m.pts.length * 160 + 500 - t}ms"></i>` : ''}</div></figure>`;
}
export const badgeMode = m => `<span class="mode">${ico(m[0])}${m[1]}</span>`;
const PAROLE = { ecrit: ['tel', 'En silence, on écrit'], point: ['lieu', 'Placez votre point, en silence'], vite: ['timer', 'Une équipe a validé, faites vite !'], buzz: ['buzz', 'On buzze avant de parler'], mj: ['mj', 'La parole est au maître du jeu'], att: ['eye', 'Et la bonne réponse est…'], stop: ['timer', 'On compte en silence'], code: ['tel', 'Cherchez ensemble, à voix basse'], lire: ['eye', 'Lisez bien, on ne répond pas encore'] };
/** Bandeau « qui a la parole ? » ; moi : l'équipe qui regarde (rien pour la TV). */
export function bandeauParole(p, eq, moi) {
  if (!p) return ''; const e = p.id && eq.find(x => x.id === p.id); if (p.id && !e) return '';
  if (p.k === 'carton') return `<p class="parole carton" role="status">${ico('chut')}<span>Carton pour ${e.id === moi ? 'vous' : h(e.n)} : −1 point</span></p>`;
  if (p.k === 'tape') return e.id === moi ? `<p class="parole toi">${ico('tel')}<span>À vous, sur votre téléphone</span></p>` : `<p class="parole">${ico('tel')}<span>Au tour ${h(deEq(e.n))}, sur le téléphone</span></p>`;
  if (p.k === 'eq') return e.id === moi ? `<p class="parole toi">${ico('mega')}<span>Vous avez la parole</span></p>` : `<p class="parole">${ico('chut')}<span>${p.j ? `La parole est ${h(aEq(e.n))}. ${h(p.j)}` : `Silence, la parole est ${h(aEq(e.n))}`}</span></p>`;
  return `<p class="parole">${ico(PAROLE[p.k][0])}<span>${PAROLE[p.k][1]}</span></p>`;
}
export const resultats = (res, eq) => !res || !res.length ? '' : `<ul class="res">${res.map(r => { const e = eq.find(x => x.id === r.id); return e ? `<li style="${teinte(e.c)}"><b>${h(e.n)}</b><span>${h(r.txt)}</span><em class="${r.p > 0 ? 'plus' : r.p < 0 ? 'moins' : ''}">${pts(r.p)}</em></li>` : ''; }).join('')}</ul>`;
export const minuteur = t => t && !t.cache ? `<div class="minuteur" data-fin="${t.fin}" data-dur="${t.dur}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="arc" cx="50" cy="50" r="44" pathLength="100"/></svg><b></b></div>` : '';
export function battre(maintenant) {
  ecart = maintenant - Date.now(); if (!image) defiler();
  const neuf = poserLettres(maintenant); defloute(maintenant);
  { const v = document.querySelector('[data-vif]'), c = v && document.querySelector('.minuteur'); if (c) { const r = Math.max(0, +c.dataset.fin - maintenant), s = Math.ceil(r / 1000), li = v.parentNode; if (v.textContent !== '' + s) v.textContent = s; li.style.setProperty('--p', Math.min(100, r / 600).toFixed(1) + '%'); li.classList.toggle('presse', s <= 10); } }
  document.querySelectorAll('[data-fin]').forEach(e => { const r = Math.max(0, +e.dataset.fin - maintenant), s = Math.ceil(r / 1000); const b = e.querySelector('b'); if (b.textContent !== '' + s) b.textContent = s; e.querySelector('.arc').style.strokeDashoffset = 100 - 100 * r / +e.dataset.dur; e.classList.toggle('urgent', s <= 5); });
  return neuf;
}
export const classement = (eq) => [...eq].sort((a, b) => b.s - a.s).map((e, i, l) => ({ ...e, rang: l.findIndex(x => x.s === e.s) + 1 }));
// Une animation ne se joue qu'une fois par situation. Si l'écran est redessiné entre-temps, elle reprend où elle en était : --t est le temps déjà écoulé.
const joues = {}; const encours = (lieu, cle, max = 3000) => { if (joues[lieu]?.cle !== cle) joues[lieu] = { cle, t: Date.now() }; const t = Date.now() - joues[lieu].t; return t < max ? t + 1 : 0; };
/* ---------- Le titre de l'épreuve sur la télé ---------- */
// Chaque épreuve a son entrée en scène ; les autres prennent « tombe ». Les mouvements sont dans css/style.css, sous « lever de rideau ».
const ENTREES = { buzz: 'eclair', rafale: 'eclair', echelle: 'monte', marathon: 'monte', vf: 'bascule', duel: 'bascule', face: 'eclair', fatal: 'bascule', plusmoins: 'bascule', nioui: 'bascule', quitte: 'bascule', btm: 'vague', fredonne: 'vague', juke: 'vague', paroles: 'vague', btanime: 'vague', btdisney: 'melange', bte: 'cinema', btfilm: 'cinema', btserie: 'cinema', repliques: 'cinema', expert: 'cinema', images: 'photo', prix: 'photo', logos: 'photo', flou: 'photo', lieu: 'cotes', anagrammes: 'melange', ordre: 'melange', commun: 'melange', emoji: 'melange', grille: 'melange', voyelles: 'voyelles', phrase: 'frappe', traduit: 'frappe', indices: 'frappe', bac: 'frappe', mime: 'trace', cadeau: 'boite', serieux: 'boite', interdit: 'tampon', cash: 'tampon', pari: 'tampon', drapeaux: 'cotes', pays: 'cotes', carte: 'cotes', intrus: 'intrus', nombre: 'intrus', pile: 'tampon', curseur: 'cotes', coffre: 'boite' };
export const LENTEUR = 1.14; // le titre et le jingle prennent leur temps : 14 % de plus que les durées écrites dans css/style.css
/** Après chaque affichage : l'animation du titre avance au bon rythme. */
export const ralentir = () => document.querySelector('.lever')?.getAnimations?.({ subtree: true }).forEach(a => { a.playbackRate = 1 / LENTEUR; });
/** Les règles sur la télé : des étapes très courtes, puis ce qu'on peut gagner. x vient de js/regles.js. */
export const reglesTv = (x, regle) => x ? `<ol class="etapes n${x.r.length}">${x.r.map(([d, t], i) => `<li><i>${ico(d)}</i><b>${i + 1}</b><span>${typo(t)}</span></li>`).join('')}</ol><ul class="gains">${x.p.map(([n, t]) => `<li><b>${n}</b><span>${typo(t)}</span></li>`).join('')}</ul>` : `<ul class="regles">${regle.map(r => `<li>${r}</li>`).join('')}</ul>`;
export function leverTitre(ep) {
  if (!ep) { delete joues.titre; return ''; }
  const t = encours('titre', ep.no + ep.k, 4300 * LENTEUR) / LENTEUR; if (!t) return ''; const l = [...ep.nom.replace(/ ([?!:;»])/g, '\u00a0$1')], n = l.length, voy = /[aeiouyéèêëàâîïôûùœ]/i; let i = -1;
  const lettres = ep.nom.replace(/ ([?!:;»])/g, '\u00a0$1').split(' ').map(m => `<span class="m">${[...m].map(c => { i++; const a = Math.sin((i + 1) * 12.9898) * 43758.5453, r = a - Math.floor(a); return `<b class="${voy.test(c) ? 'v' : ''} ${i === Math.floor(n * .6) ? 'x' : ''}" style="--i:${i};--o:${Math.round(r * n)};--rx:${(r * 2 - 1).toFixed(2)};--ry:${(((r * 7) % 1) * 2 - 1).toFixed(2)}">${h(c)}</b>`; }).join('')}</span>`).join(' ');
  return `<div class="lever e-${ENTREES[ep.k] || 'tombe'}" aria-hidden="true" style="--t:-${t}ms;--n:${n};--pas:${Math.min(80, 1000 / n).toFixed(0)}ms"><i class="rayons"></i><i class="halo"></i><p>${ep.ile ? 'Tour' : 'Épreuve'} ${ep.no} sur ${ep.sur}</p><span class="lever-ico">${ico(ep.k)}</span><h2>${lettres}</h2><i class="flash"></i></div>`;
}
/** Classement en forme de course : chaque équipe part de son score d'avant l'épreuve (av) et gagne sa nouvelle place. */
export const podium = (eq, lieu = '') => {
  const av = e => e.av ?? e.s, max = Math.max(1, ...eq.map(e => Math.max(e.s, av(e)))), l = n => Math.max(0, n / max * 100).toFixed(1), l1 = classement(eq), avant = classement(eq.map(e => ({ ...e, s: av(e) }))), course = !!lieu && eq.some(e => av(e) !== e.s), anime = course && encours('podium', lieu + eq.map(e => e.s).join());
  return `<ol class="classement ${anime ? 'course' : ''}" style="--nb:${eq.length};--t:-${anime || 0}ms">${l1.map((e, i) => { const d = avant.findIndex(x => x.id === e.id) - i, g = e.s - av(e), saut = avant[i + d].rang - e.rang; return `<li style="${teinte(e.c)};--i:${i};--l:${l(e.s)};--l0:${l(av(e))};--d:${d}"><span class="rang">${e.rang === 1 && e.s > 0 ? ico('couronne') : e.rang}</span><span class="tete">${mascotte(e, rangHumeur(e, l1))}</span><div class="barre"><i></i><b>${h(e.n)}</b></div><strong>${leScore(e)}</strong>${course ? `<em>${g ? pts(g) : ''}${saut > 0 ? ico('up') : saut < 0 ? ico('down') : ''}</em>` : ''}</li>`; }).join('')}</ol>`; };
/** Le score d'une équipe : des points ou, sur l'île, des couronnes et des pièces. */
export const leScore = (e, long) => e.co !== undefined ? `<span class="il-b">${ico('couronne')}${e.co}</span><span class="il-b po">${ico('piece')}${e.po}</span>` : long ? pl(e.s, 'point') : e.s;
/** L'image de la victoire : les mascottes sur le podium, à prendre en photo. */
export function victoire(eq) {
  const l = classement(eq), haut = l.filter(e => e.rang <= 3).slice(0, 5), reste = l.slice(haut.length), p = []; haut.forEach((e, i) => i % 2 ? p.unshift(e) : p.push(e));
  return `<div class="victoire"><ol class="marches">${p.map(e => `<li class="m${e.rang}" style="${teinte(e.c)}">${mascotte(e, e.rang === 1 ? 'joie' : 'calme', e.rang === 1)}<div><strong>${e.rang}</strong><b style="--m:${Math.max(...e.n.split(/[\s-]+/).map(x => x.length), 5)}">${h(e.n)}</b><small>${leScore(e, 1)}</small></div></li>`).join('')}</ol>${reste.length ? `<ol class="reste" start="${haut.length + 1}">${reste.map(e => `<li style="${teinte(e.c)}">${mascotte(e)}<span>${e.rang}e <b>${h(e.n)}</b></span><strong>${leScore(e)}</strong></li>`).join('')}</ol>` : ''}</div>`;
}
/** Les scores dévoilés un par un, du dernier au premier. s : { l : équipes dévoilées, r : équipes encore en course, egal, roule } */
export function devoilement(s, lieu, moi) {
  const seul = s.r.length < 2, der = s.l[0], t = der ? encours('dev' + lieu, der.id + s.l.length, 900) : 0;
  return `<div class="devoile"><h1>${s.roule ? 'Et la victoire revient à…' : s.egal ? 'Égalité en tête !' : s.l.length ? 'Encore en course' : 'L’heure des scores'}</h1>${s.r.some(e => e.id === moi) && !s.roule ? `<p class="sous">${s.egal ? 'Vous êtes à égalité' : 'Vous êtes encore en course'}</p>` : ''}<ul class="en-course ${s.roule ? 'roule' : ''} ${seul ? 'seul' : ''}">${s.r.map((e, i) => `<li style="${teinte(e.c)};--i:${i}">${mascotte(e, s.roule ? 'parle' : 'calme')}<span>${h(e.n)}</span></li>`).join('')}</ul>
  ${s.l.length ? `<ol class="tombes" style="--t:-${t}ms">${s.l.map(e => `<li style="${teinte(e.c)}" class="${t && e.rang === der.rang ? 'neuf' : ''}"><span>${e.rang}e</span><b>${mascotte(e, t && e.rang === der.rang ? 'triste' : 'calme')}<span>${h(e.n)}</span></b><strong>${leScore(e)}</strong></li>`).join('')}</ol>` : ''}</div>`;
}
export function confettis() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confettis'; document.body.append(c); const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const co = Object.values(COULEURS).map(k => k[1]), p = Array.from({ length: 170 }, () => ({ x: Math.random() * c.width, y: -Math.random() * c.height, v: 2 + Math.random() * 4, r: 5 + Math.random() * 9, a: Math.random() * 6, w: Math.random() * .2 - .1, c: co[Math.floor(Math.random() * 8)], k: Math.random() < .5 }));
  const t0 = performance.now(); (function f(t) { x.clearRect(0, 0, c.width, c.height); p.forEach(q => { q.y += q.v; q.x += Math.sin(q.a) * 1.2; q.a += q.w; if (q.y > c.height + 20 && t - t0 < 7000) q.y = -20; x.save(); x.translate(q.x, q.y); x.rotate(q.a); x.fillStyle = q.c; if (q.k) x.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); else { x.beginPath(); x.arc(0, 0, q.r / 2.4, 0, 7); x.fill(); } x.restore(); }); t - t0 < 11000 ? requestAnimationFrame(f) : c.remove(); })(t0);
}
/** Une petite gerbe qui part du bas de l'écran, pour des points gagnés. */
export function gerbe() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight; c.className = 'confettis'; document.body.append(c);
  const co = Object.values(COULEURS).map(k => k[1]), p = Array.from({ length: 90 }, (_, i) => { const g = i % 2, a = -1.57 + (g ? -1 : 1) * (.12 + Math.random() * .5), v = H * (.9 + Math.random() * .75); return { x: g ? W : 0, y: H * .92, vx: Math.cos(a) * v * .75, vy: Math.sin(a) * v, r: 6 + Math.random() * 8, a: Math.random() * 6, w: Math.random() * 12 - 6, c: co[i % 8] }; }); let av = performance.now(); const t0 = av;
  requestAnimationFrame(function f(t) { const dt = Math.min(.05, Math.max(0, (t - av) / 1000)); av = t; const e = (t - t0) / 1000; x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, Math.max(0, (2.6 - e) * 1.6)); for (const q of p) { q.vy += H * 1.5 * dt; q.vx *= 1 - 1.6 * dt; q.vy *= 1 - 1.1 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.w * dt; x.save(); x.translate(q.x, q.y); x.rotate(q.a); x.scale(1, Math.cos(q.a * 1.7)); x.fillStyle = q.c; x.fillRect(-q.r / 2, -q.r / 3.4, q.r, q.r / 1.7); x.restore(); } e < 2.6 ? requestAnimationFrame(f) : c.remove(); });
}
let verrou; export async function garderEveille() { try { verrou = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && verrou) garderEveille(); });
export const mel = (t) => { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); };
