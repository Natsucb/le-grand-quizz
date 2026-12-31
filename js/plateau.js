// Le plateau de la télé : un pupitre par équipe, sa mascotte derrière. Il vit hors de l'écran de jeu, pour que les animations ne repartent pas à zéro à chaque mise à jour.
import { h, teinte, humeur, humeurPr } from './ui.js'; import { mascotte } from './mascottes.js'; import { decorDe, familleDe, foule } from './decors.js'; import { EMOTES, agiter, bulle } from './emotes.js';
/** Cet écran sait-il afficher le plateau en 3D (js/studio.js) ? « ?3d=0 » dans l'adresse, le bouton de la salle d'attente ou une machine trop lente l'empêchent. */
export const choix3d = v => { try { if (v === undefined) return localStorage.getItem('lgq-3d'); localStorage.setItem('lgq-3d', v); } catch {} };
/** Cet écran n'a pas suivi : il garde le décor dessiné pendant douze heures, puis on retente. */
export const trop3d = () => { try { localStorage.setItem('lgq-3d', ''); localStorage.setItem('lgq-lent2', Date.now()); } catch {} };
const fatigue = () => { try { return Date.now() - localStorage.getItem('lgq-lent2') < 432e5; } catch { return false; } };
export function capable3d() {
  const p = new URLSearchParams(location.search).get('3d'); if (p === '0') return false; if (p) return true; if (choix3d() === 'non' || choix3d() !== 'oui' && fatigue()) return false;
  try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false; const x = g.getExtension('WEBGL_debug_renderer_info'), n = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; g.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software/i.test(n); } catch { return false; }
}
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export function creerPlateau() {
  const fond = document.createElement('div'), noir = document.createElement('div'), pl = document.createElement('ul'), pres = document.createElement('div'), postes = {}, joie = {}, attend = {}, geste = {}; let decor = null;
  fond.className = 'fond-tv'; noir.className = 'noir'; pl.className = 'plateau'; document.body.prepend(fond, noir); pres.className = 'presente'; pres.innerHTML = '<div class="qui"></div><i></i>'; let prVu = ''; document.body.append(pl, pres);
  const ecrireScore = (x, s) => { if (x.score.textContent !== s) x.score.textContent = s; };
  const bondir = x => { if (!calme()) x.score.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.9) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,1.5,.4,1)' }); };
  /** Les points partent du centre de l'écran et filent jusqu'au pupitre ; le score change à leur arrivée. */
  let vague = 0;
  function voler(e, p, fin) {
    const x = postes[e.id], v = vague; if (!x) return; attend[e.id] = (attend[e.id] || 0) + 1;
    const arrive = () => { if (v !== vague) return; attend[e.id]--; ecrireScore(x, fin); bondir(x); }; if (calme()) return arrive();
    const b = x.score.getBoundingClientRect(), d = document.createElement('div'); d.className = 'vol' + (p < 0 ? ' perte' : ''); d.style.cssText = teinte(e.c); d.textContent = p > 0 ? '+' + p : '−' + -p; document.body.append(d);
    const r = d.getBoundingClientRect(), dx = b.x + b.width / 2 - r.x - r.width / 2, dy = b.y + b.height / 2 - r.y - r.height / 2;
    d.animate(p > 0 ? [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .22 }, { transform: 'scale(1)', opacity: 1, offset: .5, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 1 }]
      : [{ transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0 }, { transform: `translate(${dx}px,${dy - innerHeight * .2}px) scale(.8)`, opacity: 1, offset: .3 }, { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0 }], { duration: p > 0 ? 1250 : 1100 }).finished.catch(() => {}).then(() => { d.remove(); arrive(); });
  }
  function redessiner(V) {
    const ordre = V.eq.map(e => e.id); Object.keys(postes).forEach(i => { if (!ordre.includes(i)) { postes[i].li.remove(); delete postes[i]; } });
    const main = V.phase === 'jeu' ? V.sc?.main : null, tour = V.phase === 'jeu' ? V.sc?.tour : null, fini = !!V.sc?.res?.length; pl.style.setProperty('--n', Math.max(4, V.eq.length)); pl.classList.toggle('serre', V.eq.length > 6);
    V.eq.forEach((e, i) => {
      let x = postes[e.id];
      if (!x) {
        const li = document.createElement('li'); li.innerHTML = '<i class="rayon"></i><div class="qui"></div><div class="pupitre"><i class="bouton"></i><b></b><strong></strong></div>';
        x = postes[e.id] = { li, qui: li.children[1], nom: li.querySelector('b'), score: li.querySelector('strong') };
        if (V.phase === 'salon') { li.classList.add('arrive'); joie[e.id] = Date.now() + 2600; setTimeout(() => postes[e.id] === x && redessiner(der), 2700); }
      }
      if (pl.children[i] !== x.li) pl.insertBefore(x.li, pl.children[i] || null);
      const hum = geste[e.id] ? EMOTES[geste[e.id]].h : joie[e.id] > Date.now() ? 'joie' : humeur(V, e.id), hors = V.phase === 'jeu' && !fini && (V.hors || []).includes(e.id);
      x.li.style.cssText = teinte(e.c); x.li.classList.toggle('main', main === e.id); x.li.classList.toggle('tour', !main && !fini && tour === e.id); x.li.classList.toggle('gagne', fini && hum === 'joie');
      x.li.classList.toggle('eteint', hors || !!(main || !fini && tour) && (main || tour) !== e.id);
      if (x.vu !== e.m + (e.a || '') + hum) { x.vu = e.m + (e.a || '') + hum; x.qui.innerHTML = mascotte(e, hum); } if (x.nom.textContent !== e.n) x.nom.textContent = e.n;
      if (!attend[e.id]) ecrireScore(x, V.phase === 'salon' ? '' : String(e.s ?? '?'));
    });
  }
  function presenter(V) {
    const p = V.pr, on = !!p && (V.phase === 'jeu' || V.phase === 'salon'); document.body.classList.toggle('avec-pres', on); if (!on) return; const hum = humeurPr(V), s = p.m + (p.a || '') + hum; pres.classList.toggle('parle', hum === 'parle'); if (prVu !== s) { prVu = s; pres.firstChild.innerHTML = mascotte(p, hum); }
  }
  let der = null;
  return {
    retirer() { fond.remove(); noir.remove(); pl.remove(); pres.remove(); document.querySelectorAll('.vol').forEach(x => x.remove()); document.body.classList.remove('avec-plateau', 'petit-plateau', 'sombre', 'demi', 'avec-pres'); },
    /** V : la vue reçue ; av : la précédente ; petit : l'écran a une image à montrer, le plateau se fait discret. */
    montrer(V, av, petit) {
      if (!av || av.phase !== V.phase || av.ep?.no !== V.ep?.no) { vague++; Object.keys(attend).forEach(i => delete attend[i]); document.querySelectorAll('.vol').forEach(x => x.remove()); } // rien ne traîne d'un écran à l'autre
      der = V; const k = V.phase === 'jeu' || V.phase === 'intro' ? V.ep.k : null, f = k ? familleDe(k) : 'studio';
      if (decor !== f) { decor = f; fond.innerHTML = decorDe(k) + foule() + '<i class="sapin g"></i><i class="sapin d"></i>'; }
      const visible = V.phase === 'jeu' || V.phase === 'salon', main = V.phase === 'jeu' && !!V.sc?.main;
      document.body.classList.toggle('avec-plateau', visible); document.body.classList.toggle('petit-plateau', petit); document.body.classList.toggle('sombre', main && !petit); document.body.classList.toggle('demi', main && petit);
      if (visible && V.phase === 'jeu' && av?.phase === 'jeu' && av.ep.no === V.ep.no) { // les scores cachés n'arrivent pas jusqu'ici : on lit alors les points de la question
        const cache = V.eq.some(e => e.s == null), neuf = V.sc?.res?.length && !av.sc?.res?.length;
        V.eq.forEach(e => { const a = av.eq.find(x => x.id === e.id), p = cache ? (neuf ? V.sc.res.filter(r => r.id === e.id).reduce((n, r) => n + r.p, 0) : 0) : a ? e.s - a.s : 0; if (p) voler(e, p, String(e.s ?? '?')); });
      }
      redessiner(V); presenter(V);
    },
    /** L'emote d'une équipe. Faux si le plateau n'est pas à l'écran. */
    emote(id, k) { const x = postes[id], r = x?.qui.getBoundingClientRect(); if (!r?.height || !document.body.classList.contains('avec-plateau') || r.top > innerHeight - r.height * .5) return false; geste[id] = k; redessiner(der); agiter(x.qui, k); bulle(k, r.x + r.width / 2, r.y, Math.min(r.height * .4, innerHeight * .075)); setTimeout(() => { if (geste[id] === k) { delete geste[id]; if (postes[id]) redessiner(der); } }, EMOTES[k].d); return true; },
    /** Dans la salle d'attente : l'équipe essaie son buzzer, sa mascotte saute. */
    coucou(id) { const x = postes[id]; if (!x || !der) return; joie[id] = Date.now() + 1300; redessiner(der); setTimeout(() => postes[id] && redessiner(der), 1350); if (!calme()) x.li.animate([{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }, { transform: 'translateY(-4%)' }, { transform: 'none' }], { duration: 620 }); }
  };
}
