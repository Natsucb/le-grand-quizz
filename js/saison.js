// Les fêtes : du 1er décembre au 6 janvier, le jeu met tout seul ses décorations de Noël. Le bouton du menu les enlève.
const date = (d = new Date()) => { const p = new URLSearchParams(location.search).get('noel'); return p ? p !== '0' : d.getMonth() === 11 || d.getMonth() === 0 && d.getDate() < 7; };
const choisi = () => { try { return localStorage.getItem('lgq-noel') !== 'non'; } catch { return true; } };
export const enSaison = () => date();
export const noel = () => date() && choisi();
export function choisirNoel(oui) { try { localStorage.setItem('lgq-noel', oui ? 'oui' : 'non'); } catch {} habiller(); }
/* Sur les pages : une classe pour les couleurs, et quelques flocons derrière tout le reste. */
export function habiller(oui = noel()) {
  document.documentElement.classList.toggle('noel', oui); let n = document.querySelector('.neige'); if (!oui) return n?.remove(); if (n) return;
  n = document.createElement('div'); n.className = 'neige'; n.setAttribute('aria-hidden', 'true'); const a = (x, y) => x + Math.random() * (y - x);
  n.innerHTML = Array.from({ length: 16 }, () => `<i style="left:${a(0, 100).toFixed(1)}%;--t:${a(4, 9).toFixed(1)}px;--d:${a(11, 22).toFixed(1)}s;--r:-${a(0, 22).toFixed(1)}s;--x:${a(-40, 40).toFixed()}px;--o:${a(.35, .8).toFixed(2)}"></i>`).join(''); document.body.prepend(n);
}
