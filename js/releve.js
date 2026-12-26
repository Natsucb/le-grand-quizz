// Changer d'appareil en pleine partie. Le maître du jeu confie régulièrement une copie de la partie à la télé et à quelques téléphones.
// Un nouvel appareil la reprend : auprès de l'ancien s'il répond encore (avec le code secret), sinon auprès de ceux qui l'ont gardée.
import { creerHote, creerClient } from './net.js';
const CLE = 'lgq-copie';
/** Côté téléphones et télé : garder la dernière copie reçue, et la rendre à qui a le droit de reprendre la partie. Vrai si le message était pour lui. */
export function depot(code, net) {
  let c = null; try { c = JSON.parse(localStorage.getItem(CLE)); } catch {} if (c?.code !== code) c = null;
  return m => {
    if (m.t === 'copie') { if (!c || m.n >= c.n) { c = { code, n: m.n, g: m.g }; try { localStorage.setItem(CLE, JSON.stringify(c)); } catch {} } return true; }
    if (m.t !== 'releve') return false; if (!c) return true;
    let secret; try { secret = JSON.parse(c.g).secret; } catch { return true; }
    // Sans le code secret, on attend d'être sûr que le maître du jeu ne répond plus à personne.
    const reste = Math.ceil((PATIENCE - net().silence()) / 1000), ok = m.s ? m.s === secret : reste <= 0;
    net().envoyer(ok ? { t: 'copie', n: c.n, g: c.g } : { t: 'refus', r: m.s ? 'secret' : 'vivant', reste }); return true;
  };
}
export const PATIENCE = 20000;
/** Côté nouvel appareil : retrouve la partie. dire(texte) raconte ce qui se passe ; rend la partie, ou échoue avec la raison. */
export function chercher(code, secret, dire) {
  return new Promise((ok, non) => {
    const t0 = Date.now(), cid = 'mj' + Math.random().toString(36).slice(2, 10), demande = { t: 'releve', s: secret }, demandes = {}; let vivant = false, meilleure = null, recue = 0, refus = null, fini = false;
    const clore = f => { if (fini) return; fini = true; clearInterval(pas); ancien.fermer(); relais.fermer(); f(); };
    const lire = g => { try { return JSON.parse(g); } catch { return null; } }, prendre = g => { const x = lire(g); if (x) clore(() => ok(x)); };
    const ancien = creerClient(code, cid, { message(m) { if (m.t === 'copie') prendre(m.g); if (m.t === 'refus') clore(() => non(m.r)); }, etat(on) { vivant = on; if (on) { dire('On récupère la partie…'); ancien.envoyer(demande); } } });
    const relais = creerHote(code, { etat() {}, message(de, m) {
      if (/^(mj|essai)/.test(de)) return;
      if (m.t === 'copie' && m.g) { if (!meilleure || m.n > meilleure.n) meilleure = m; recue = recue || Date.now(); return; }
      if (m.t === 'refus') { refus = m.r; if (m.r === 'vivant') dire(`On vérifie que l’autre appareil est bien éteint… encore ${Math.max(1, m.reste)} s`); return; }
      if (!meilleure && Date.now() - (demandes[de] || 0) > 1500) { demandes[de] = Date.now(); relais.envoyer(de, demande); }
    } });
    let tic = 0; const pas = setInterval(() => {
      const t = Date.now() - t0; if (vivant) { if (++tic % 7 === 0) ancien.envoyer(demande); if (t > 30000) clore(() => non('personne')); return; }
      if (meilleure && t > 5000 && Date.now() - recue > 1500) return prendre(meilleure.g);
      if (refus === 'secret' && t > 6000) return clore(() => non('secret')); if (t > (secret ? 20000 : 45000)) clore(() => non(refus || 'personne'));
    }, 300);
  });
}
