// La qualité du plateau 3D suit ce que l'écran sait faire, mesuré par tranches de 2 secondes : des images sautées qui durent enlèvent des effets ; un écran à l'aise en regagne, mais jamais en pleine question.
// Une partie commencée en 3D reste en 3D : on ne repasse au décor dessiné que dans la salle d'attente, ou si l'image est vraiment figée.
/** niveaux : du plus léger au plus beau ; depart : celui de départ ; plafond(v) lit ou garde le plus haut niveau permis ; haut() : le plus haut utile sur cet écran ; regler(n) applique un niveau ; trop(cause) : l'écran ne suit pas. */
export function creerAllure({ niveaux, depart, force, plafond, haut, regler, trop }) {
  const bruts = [], rendus = [], echecs = {}, tenu = {}; let niv = depart, ecran = 1 / 60, mesure = 0, tranche = 0, repos = 2, lents = 0, aise = 0, tard = 0, max = plafond(), bride = false, sonde = 0, sondeLe = -99, essais = [];
  /** Une image dessinée sur combien ? Au-delà de 100 Hz, dessiner à chaque rafraîchissement ferait chauffer pour rien : on vise 60 à 90 images par seconde, régulières. */
  const cadence = () => Math.max(1, Math.floor(1 / (60 * ecran) + .15)) * (ecran > 1 / 45 ? 1 : niveaux[niv].pas || 1);
  const changer = n => { niv = n; regler(n); repos = 1; lents = aise = tard = 0; };
  return {
    cadence, get niv() { return niv; }, get bride() { return bride; },
    /** En économie d'énergie, un appareil n'affiche que 30 images par seconde, quoi qu'on dessine. Pour ne pas le croire trop lent, on mesure son rythme pendant quelques images sans rien dessiner. Renvoie vrai si cette image ne se dessine pas. */
    sonder(brut) {
      if (!sonde) return false; if (--sonde < 5) essais.push(brut); if (!sonde) { essais.sort((x, y) => x - y); bride = essais[essais.length >> 1] > 1 / 45 && essais[essais.length >> 1] < 1 / 20; essais = []; bruts.length = rendus.length = 0; mesure = 0; repos = 1; lents = tard = 0; } return true;
    },
    /** brut : le temps depuis le dernier rafraîchissement ; rendu : depuis la dernière image dessinée (0 si celle-ci est passée) ; calme : on n'est pas en train de jouer ; attente : la partie n'a pas commencé. */
    juger(brut, rendu, calme, attente) {
      if (force || document.hidden || brut > .5) return; bruts.push(brut); if (rendu) rendus.push(rendu); mesure += brut; if (mesure < 2) return;
      bruts.sort((x, y) => x - y); const neuf = Math.max(1 / 250, bruts[bruts.length / 5 | 0]); if (neuf < 1 / 45) bride = false;
      const T = bride ? Math.min(1 / 25, neuf) : Math.min(1 / 50, ecran), seuil = (cadence() + .6) * T, n = rendus.length || 1, f = rendus.filter(d => d > seuil).length / n, m = rendus.reduce((x, d) => x + d, 0) / n; ecran = neuf; bruts.length = rendus.length = 0; mesure = 0; tranche++;
      if (repos > 0) return void repos--; // les premières secondes et juste après un changement, tout se met en place
      const lent = niv > 0 ? f > .1 : m > 1 / 22, grave = m > (bride ? 1 / 20 : 1 / 26);
      if (lent && !bride && ecran > 1 / 45 && tranche - sondeLe > 8) { sondeLe = tranche; sonde = 7; return; }
      if (niv > 0 && lent) {
        aise = 0; lents += grave ? 2 : 1; if (lents < 2) return; echecs[niv] = (echecs[niv] || 0) + 1; if (echecs[niv] > 1 || !(tenu[niv] > 4)) plafond(max = niv - 1); // trop lourd ici, et pas seulement un mauvais moment : on n'y revient plus avant quelques jours
        return changer(Math.max(0, niv - (grave ? 2 : 1)));
      }
      lents = 0; tenu[niv] = (tenu[niv] || 0) + 1; if (lent && (attente ? m > 1 / 18 : m > 1 / 7)) { if (++tard > (attente ? 3 : 6)) trop('lent'); return; } tard = 0;
      if (f < .015) aise++; else aise = 0; if (calme && aise >= (Object.keys(echecs).length ? 15 : 4) && niv < Math.min(haut(), max)) changer(niv + 1);
    }
  };
}
