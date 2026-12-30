"""La carte de l'île (jeu de plateau) : le chemin, ses cases et le relief. Écrit js/ile-carte.js, et sert à modeler l'île (ile.py). x vers la droite, z vers nous, y vers le haut."""
import math, json, os, numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); pi = math.pi
# le tour de l'île, dans le sens du jeu, puis le raccourci du volcan
TOUR = [(-13.6, 10.2), (-7.4, 11.6), (-.6, 10.2), (6.2, 11.4), (13.2, 10.2), (18.2, 6.2), (17.2, .4), (12.6, -3.4), (14.4, -8.6), (9.2, -12.2), (3, -9.4), (-3.2, -11.8), (-10, -12), (-16.4, -9), (-15, -3.4), (-18.4, 2.6), (-18, 7.6)]
RACC = [(-.6, 10.2), (.9, 6.6), (-1.9, 3), (-1.6, -1.6), (1.4, -5.2), (3, -9.4)]
def courbe(p, ferme, n=400):
    p = np.array(p, float); p = np.vstack([p[-1], p, p[0], p[1]]) if ferme else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); S = len(p) - 3; o = []
    for t in np.linspace(0, S, n + 1):
        i = min(int(t), S - 1); u = t - i; a, b, c, d = p[i:i + 4]; o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(o)
def repartir(l, n, ferme):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(l, axis=0).T))]; s = np.linspace(0, d[-1], n + 1)[:-1] if ferme else np.linspace(0, d[-1], n + 2)[1:-1]; return np.c_[np.interp(s, d, l[:, 0]), np.interp(s, d, l[:, 1])]
#        0 départ                                    jonction                                      retour
TYPES = 'depart piece question piece surprise piece piege boutique duel piece question surprise piege piece question piece surprise piege duel piece boutique question piece surprise piege piece'.split()
RTYPES = 'surprise piege question piege'.split()
CT, CR = courbe(TOUR, True), courbe(RACC, False, 200); CASES = repartir(CT, len(TYPES), True)
# le raccourci part de la case la plus proche de son début, et retombe sur la plus proche de sa fin
prox = lambda p: int(np.argmin(np.hypot(*(CASES - p).T))); J, F = prox(CR[0]), prox(CR[-1]); CR = courbe([tuple(CASES[J])] + RACC[1:-1] + [tuple(CASES[F])], False, 200); RCASES = repartir(CR, len(RTYPES), False)
VOLCAN = (-8.2, -2.6)
def lisse(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def chemins(): return np.vstack([CT[::3], CR[::3]])
_CH = chemins()
def loin(x, z):
    """La distance au chemin."""
    x, z = np.asarray(x, float), np.asarray(z, float); return np.sqrt(((x[..., None] - _CH[:, 0]) ** 2 + (z[..., None] - _CH[:, 1]) ** 2).min(-1))
def bord(x, z):
    """Le bord de l'île : 1 au milieu, 0 au rivage, négatif dans l'eau."""
    x, z = np.asarray(x, float), np.asarray(z, float); a = np.arctan2(z / 15.6, x / 22.2); r = np.hypot(x / 22.2, z / 15.6); c = 1 + .035 * np.sin(3 * a + 1) + .03 * np.sin(5 * a + 2.2) + .02 * np.sin(8 * a); return (c - r) * 15.6
def doux(x, z):
    """Le relief sous le chemin : de longues pentes, sans marche."""
    x, z = np.asarray(x, float), np.asarray(z, float); m = .75 + 2.1 * np.exp(-((x - 3) ** 2 / 90 + (z + 10.5) ** 2 / 34)) + 1.2 * np.exp(-((x + 2) ** 2 / 30 + (z + .5) ** 2 / 26)) + .5 * np.exp(-((x - 13) ** 2 / 30 + (z + 2) ** 2 / 30)); return m * (.35 + .65 * lisse(bord(x, z) / 5))
def relief(x, z):
    """La hauteur du terrain. Le chemin reste praticable : les bosses s'effacent autour de lui."""
    x, z = np.asarray(x, float), np.asarray(z, float); b = bord(x, z); d = loin(x, z); k = lisse((d - 1.7) / 2.2)
    bos = .28 * np.sin(x * .9 + 1) * np.cos(z * .8) + .16 * np.sin(x * 2.1 + z * 1.3); r = np.hypot(x - VOLCAN[0], z - VOLCAN[1]); v = np.where(r < 5.2, 6.4 * np.maximum(0, 1 - r / 5.2) ** .82, 0); v = np.where(r < 1.25, 6.4 * (1 - 1.25 / 5.2) ** .82 - .95 * lisse((1.25 - r) / .5), v)
    mon = 2.6 * np.exp(-((x - 5.4) ** 2 / 3.2 + (z + 5.6) ** 2 / 2.6)) + 2.2 * np.exp(-((x - 8.8) ** 2 / 3.4 + (z + 7.6) ** 2 / 2.4)) + 2.4 * np.exp(-((x + 7.4) ** 2 / 4 + (z + 8.4) ** 2 / 1.6))
    t = lisse((b + 1.1) / 2.4); return (doux(x, z) + k * (bos * lisse(b / 3) + v + mon)) * t - (1 - t) * .9 * lisse((1.3 - b) / 3.5) # la plage descend en pente douce jusque sous l'eau
def hauteurs(p): return relief(p[:, 0], p[:, 1])
PLACES = {}
def decor(P):
    rng = np.random.default_rng(11); pris = []; D = {}; r1 = lambda *a: [round(float(q), 2) for q in a]
    def mettre(k, x, z, ry=0, e=1, y=None): D.setdefault(k, []).append(r1(x, relief(x, z) if y is None else y, z, ry, e))
    # la couronne : à côté de la case, du côté où il y a le plus de place
    for i in (2, 5, 9, 11, 14, 19, 22, 27):
        a = np.linspace(0, 2 * pi, 49)[:-1]; x, z = P[i, 0] + 2.15 * np.cos(a), P[i, 1] + 2.15 * np.sin(a); s = np.minimum(loin(x, z), 2.1) + np.minimum(bord(x, z), 2) * .5 - .12 * np.abs(relief(x, z) - relief(P[i, 0], P[i, 1])) - .1 * np.sin(a); j = int(np.argmax(s)); PLACES[i] = r1(x[j], relief(x[j], z[j]), z[j]); pris.append((x[j], z[j], 1.5))
    for i in (7, 20): # la boutique, face à la caméra, derrière sa case
        a = np.linspace(pi, 2 * pi, 40); x, z = P[i, 0] + 2.5 * np.cos(a), P[i, 1] + 2.5 * np.sin(a); s = np.minimum(loin(x, z), 2.3) + np.minimum(bord(x, z), 1.5) * .4; j = int(np.argmax(s)); mettre('boutique', x[j], z[j], .25 if P[i, 0] < 0 else -.25); pris.append((x[j], z[j], 1.8))
    for x, z, ry in ((7.6, 5.6, .3), (11.4, 6.2, -.35), (5.2, 2.6, .5), (9.4, 1.9, -.1), (13.1, 3.2, -.5)): mettre('maison', x, z, ry, 1.05); pris.append((x, z, 1.5))
    mettre('moulin', 7.2, -1.6, .1, 1.35); pris.append((7.2, -1.6, 1.9)); mettre('phare', 20.6, -4.4, 0, 1.15); pris.append((20.6, -4.4, 1.5)); mettre('coffre', -9.9, 13.3, .4, .8); pris.append((-9.9, 13.3, 1)); mettre('feu', 2.2, 13.4, 0, .9); pris.append((2.2, 13.4, 1.1))
    t = CT[3] - CT[-4]; u = t / np.hypot(*t); mettre('arche', *(P[0] - u * 2.05), math.atan2(-t[1], t[0]) + pi / 2); mettre('ponton', -16.2, 11.9, -math.atan2(-.62, .78) * 1 + 0, 1, .12); mettre('bateau', -20.6, 14.2, 2.5, 1.25, -.05); mettre('bateau', 25.5, 8.5, -.5, 1.5, -.05); pris.append((-16, 11.8, 2))
    vus = [*map(tuple, P), *((q[0], q[2]) for q in PLACES.values())]
    def semer(k, n, ecart, garde, e0, e1, ok, haut=0):
        """haut : jusqu'où ça cache ce qu'il y a derrière, vu de la caméra ; jamais une case, ni la couronne."""
        for _ in range(4000):
            if len(D.get(k, [])) >= n: return
            x, z = rng.uniform(-23, 23), rng.uniform(-17, 17); b, d = float(bord(x, z)), float(loin(x, z)); v = math.hypot(x - VOLCAN[0], z - VOLCAN[1])
            if d < garde or not ok(x, z, b, v) or haut and any(abs(x - a) < (2.2 if haut > 4 else 1.75) and .4 < z - c < haut for a, c in vus) or any(math.hypot(x - a, z - c) < r + ecart for a, c, r in pris): continue
            mettre(k, x, z, rng.uniform(0, 6.28), rng.uniform(e0, e1)); pris.append((x, z, ecart))
    semer('palmier', 24, .85, 1.75, .8, 1.15, lambda x, z, b, v: .9 < b < 3.4, 4.8); semer('sapin', 22, .6, 1.7, .9, 1.4, lambda x, z, b, v: b > 2.4 and z < -2.5 and v > 5.3, 4); semer('arbre', 24, .75, 1.75, .75, 1.15, lambda x, z, b, v: b > 3.2 and v > 5.4, 3.3)
    semer('rocher', 13, .5, 1.6, .6, 1.2, lambda x, z, b, v: b > .3 and v > 4.6); semer('fleurs', 12, .5, 1.5, .8, 1.2, lambda x, z, b, v: b > 3.2 and v > 5.4); return D
if __name__ == '__main__':
    n = len(TYPES); P = np.vstack([CASES, RCASES]); y = hauteurs(P); L = []
    for i in range(n + len(RTYPES)):
        s = [(i + 1) % n] if i < n else [i + 1 if i + 1 < n + len(RTYPES) else F]
        if i == J: s.append(n)
        L.append([round(float(P[i, 0]), 2), round(float(y[i]), 2), round(float(P[i, 1]), 2), (TYPES + RTYPES)[i], s])
    print('jonction', J, 'retour', F, 'espacement', round(float(np.hypot(*(CASES[1] - CASES[0]))), 2), 'raccourci', round(float(np.hypot(*(RCASES[1] - RCASES[0]))), 2))
    li = lambda c, k: [[round(float(a), 2), round(float(b), 2)] for a, b in c[::k]]
    with open(os.path.join(ICI, '..', '..', 'js', 'ile-carte.js'), 'w') as f:
        f.write('// Écrit par tools/blender/ile_carte.py : ne pas modifier à la main.\n/** Les cases : [x, hauteur, z, sorte, cases suivantes]. */\nexport const CASES = ' + json.dumps(L, separators=(',', ':')) + ';\n/** Le carrefour, et la case où retombe le raccourci. */\nexport const CARREFOUR = %d, RETOUR = %d, TOUR = %d;\n' % (J, F, n) + 'export const TRACE = ' + json.dumps([li(CT, 5), li(CR, 5)], separators=(',', ':')) + ';\nexport const VOLCAN = ' + json.dumps(VOLCAN) + ';\n')
        a = np.linspace(0, 2 * pi, 73)[:-1]; R = []
        for t in a:
            r = np.linspace(8, 30, 500); x, z = r * np.cos(t), r * np.sin(t); q = r[np.argmin(np.abs(bord(x, z)))]; R.append([round(float(q * np.cos(t)), 1), round(float(q * np.sin(t)), 1)])
        f.write('/** Le décor posé dans Blender : [x, hauteur, z, tour, taille]. La place de la couronne à côté de chaque case. */\nexport const DECOR = ' + json.dumps(decor(P), separators=(',', ':')) + ';\nexport const PLACES = ' + json.dumps(PLACES, separators=(',', ':')) + ';\n')
        f.write('/** Le rivage, pour la carte dessinée. */\nexport const RIVAGE = ' + json.dumps(R, separators=(',', ':')) + ';\n')
