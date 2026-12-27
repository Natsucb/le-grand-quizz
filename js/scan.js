// Lire le QR code d'une partie sans quitter le jeu : utile quand il est installé comme une appli, car l'appareil photo ouvrirait le navigateur.
import { ico } from './ui.js';
const tactile = () => matchMedia('(any-pointer:coarse)').matches;
/** Le bouton n'apparaît que sur un téléphone ou une tablette. */
export const scannable = () => tactile();
export const boutonScan = () => scannable() ? `<button type="button" class="b go enorme scanner" data-scan><svg class="ico" viewBox="0 0 256 256" aria-hidden="true"><path d="M228,40V76a12,12,0,0,1-24,0V52H180a12,12,0,0,1,0-24h36A12,12,0,0,1,228,40ZM216,168a12,12,0,0,0-12,12v24H180a12,12,0,0,0,0,24h36a12,12,0,0,0,12-12V180A12,12,0,0,0,216,168ZM76,204H52V180a12,12,0,0,0-24,0v36a12,12,0,0,0,12,12H76a12,12,0,0,0,0-24ZM40,88A12,12,0,0,0,52,76V52H76a12,12,0,0,0,0-24H40A12,12,0,0,0,28,40V76A12,12,0,0,0,40,88ZM88,76h80a12,12,0,0,1,12,12v80a12,12,0,0,1-12,12H88a12,12,0,0,1-12-12V88A12,12,0,0,1,88,76Zm12,80h56V100H100Z"/></svg><span>Scanner le QR code</span></button><p class="ou">ou</p>` : '';
/** Une adresse du jeu donne { c : code, mj : secret ou '' } ; tout autre QR code ne donne rien. */
export function lire(texte) { try { const p = new URL(texte).searchParams, c = (p.get('c') || '').toUpperCase(); return /^[A-Z]{4}$/.test(c) ? { c, mj: (p.get('mj') || '').replace(/\D/g, '').slice(0, 4) } : null; } catch { return null; } }

let lecteur; // l'outil du téléphone s'il existe, sinon jsQR, chargé seulement ici
async function pret() {
  if (lecteur) return lecteur;
  try { if (window.BarcodeDetector && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return lecteur = async toile => (await d.detect(toile))[0]?.rawValue; } } catch { }
  if (!window.jsQR) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'vendor/jsqr-1.4.0.js'; s.onload = ok; s.onerror = () => { s.remove(); ko(); }; document.head.append(s); });
  return lecteur = async toile => { const { width: l, height: t } = toile; return window.jsQR(toile.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, l, t).data, l, t)?.data; };
}
const SOUCIS = { NotAllowedError: 'L’appareil photo est bloqué pour ce site. Autorisez-le dans les réglages du téléphone, ou prenez le QR code en photo.', autre: 'L’appareil photo ne s’ouvre pas ici. Prenez le QR code en photo, ou tapez le code.' };
/** Ouvre l'appareil photo. Répond { c, mj }, ou rien si on ferme. */
export function scanner() {
  return new Promise(rendre => {
    const e = document.createElement('div'); let flux, fini = false; e.className = 'scan'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Scanner le QR code');
    e.innerHTML = `<video playsinline muted autoplay></video><i class="viseur"></i><p role="status">Visez le QR code de la partie</p><div class="bas"><label class="b"><input type="file" accept="image/*" capture="environment"><span>Prendre en photo</span></label><button type="button" class="b go">${ico('no')}<span>Fermer</span></button></div>`;
    document.body.append(e); const video = e.querySelector('video'), dit = t => { e.querySelector('p').textContent = t; }, toile = document.createElement('canvas');
    const fermer = r => { if (fini) return; fini = true; flux?.getTracks().forEach(p => p.stop()); removeEventListener('keydown', echap); e.remove(); rendre(r); }, echap = ev => { if (ev.key === 'Escape') fermer(null); };
    const juge = texte => { if (!texte) return false; const r = lire(texte); if (r) { navigator.vibrate?.(60); fermer(r); } else dit('Ce QR code n’est pas celui d’une partie.'); return !!r; };
    const poser = (src, l, t, max, marge) => { const c = marge ? Math.min(l, t) : 0, w = c || l, h = c || t, k = Math.min(1, max / Math.max(w, h)); toile.width = Math.round(w * k); toile.height = Math.round(h * k); toile.getContext('2d', { willReadFrequently: true }).drawImage(src, (l - w) / 2, (t - h) / 2, w, h, 0, 0, toile.width, toile.height); };
    async function boucle() { if (fini) return; try { if (video.videoWidth) { const lit = await pret(); poser(video, video.videoWidth, video.videoHeight, 560, true); if (juge(await lit(toile))) return; } } catch { } setTimeout(boucle, 140); }
    e.querySelector('button').onclick = () => fermer(null); addEventListener('keydown', echap);
    e.querySelector('input').onchange = async ev => { const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; dit('Lecture de la photo…'); const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const lit = await pret(); for (const max of [1000, 600, 1600]) { poser(i, i.naturalWidth, i.naturalHeight, max); const t = await lit(toile); if (t) { juge(t); return; } } dit('Aucun QR code trouvé. Rapprochez-vous et reprenez la photo.'); } catch { dit('Cette photo ne se lit pas. Tapez plutôt le code.'); } finally { URL.revokeObjectURL(u); } };
    pret().catch(() => { });
    (async () => { try { const f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } }); if (fini) return f.getTracks().forEach(p => p.stop()); flux = f; video.srcObject = f; await video.play().catch(() => { }); boucle(); } catch (x) { if (!fini) { e.classList.add('sans'); dit(SOUCIS[x?.name] || SOUCIS.autre); } } })();
  });
}
