"""La carte de l'Île aux Couronnes : les chemins, les cases, le relief et la place de chaque chose. Écrit js/ile-carte.js et img/ile-sol.webp, et sert à modeler l'île (ile.py).
x vers la droite, z vers nous, y vers le haut. Tout est calculé ici : changer un point du tracé suffit pour que l'île suive."""
import math, json, os, sys, numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); pi = math.pi
ZONES = ['port', 'lagon', 'fete', 'volcan', 'jungle', 'village']
# Les carrefours et les retours : un nom, une place, une sorte de case
NOEUDS = {'D': (-39, 25.5, 'depart', 0), 'J1': (-19.5, 27.6, 'piece', 0), 'J2': (15, 27.6, 'piece', 1), 'R2': (43.6, 12.2, 'question', 1), 'F1': (47, -7.4, 'piece', 2), 'J3': (32.5, -25.5, 'piece', 3), 'R3': (-3.5, -29.5, 'piece', 3), 'J4': (-19.5, -26, 'question', 4), 'R4': (-46, -3.5, 'piece', 4), 'P': (-7, 12.2, 'question', 5)}
# Les chemins : départ, arrivée, points de passage, région, cases. Une majuscule après « / » : ce qu'on trouve en passant (M marché, C capitaine, N navette, T tirelire)
CHEMINS = [
    ('D', 'J1', [(-33.5, 28.4), (-26, 26.6)], 0, 'piece evenement/M piece objet', ''),
    ('J1', 'J2', [(-12, 30.4), (-3, 28), (6.5, 30.2)], 0, 'piece piege piece tirelire/T piece evenement chance', ''),
    ('J2', 'R2', [(21.6, 22.6), (28, 17.4), (35.5, 18)], 1, 'piege evenement piece/M cagnotte piege piece', ''),
    ('R2', 'F1', [(48.2, 5.6), (46.4, -1)], 2, 'piece chance/M duel', ''),
    ('F1', 'J3', [(49, -15), (43.4, -21.4), (38, -22.6)], 2, 'evenement piece crabe piece', ''),
    ('J3', 'R3', [(25.4, -30.4), (16, -32.2), (6, -29.6)], 3, 'piege evenement piece/C chance piece piege piece', ''),
    ('R3', 'J4', [(-9, -27.4), (-14, -28.4)], 4, 'piece/M evenement piece', ''),
    ('J4', 'R4', [(-27.6, -30.4), (-37, -29), (-46.5, -23.4), (-49.6, -13.4)], 4, 'piece objet piege piece evenement cagnotte piece question', ''),
    ('R4', 'D', [(-49.8, 5), (-46, 12.4), (-46, 20)], 0, 'piece chance piege evenement/N piece duel', ''),
    ('J1', 'P', [(-18.4, 21.2), (-13.4, 15.6)], 5, 'piece objet/M duel', 'grand-rue'),
    ('P', 'F1', [(.4, 9.6), (7.6, 5.4), (16, 7.8), (25, 6.6), (33, 1.4), (40.4, -3.4)], 5, 'piece evenement piece tirelire/T piece cagnotte piece question piece duel piece', 'canal'),
    ('J2', 'R2', [(19.6, 33.6), (28.4, 35), (37.4, 31.4), (43.4, 23.4)], 1, 'objet question evenement chance piece', 'pontons'),
    ('J3', 'R3', [(26, -20.4), (18, -21.6), (10, -20), (3, -23.6)], 3, 'piege question piege evenement', 'cratere'),
    ('J4', 'R4', [(-22.4, -18.6), (-29.4, -14.6), (-36.6, -13.4), (-40.6, -8)], 4, 'objet piege question evenement', 'temple'),
    ('P', 'R4', [(-14.6, 8), (-23.4, 7.4), (-31.4, 3), (-39, 1.6)], 5, 'chance piece evenement piege piece piece', 'pont')]
VOLCAN = (14.5, -14.2); ARENE = (-9.5, -4.6)
def courbe(p, n=300):
    p = np.array(p, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); S = len(p) - 3; o = []
    for t in np.linspace(0, S, n + 1): i = min(int(t), S - 1); u = t - i; a, b, c, d = p[i:i + 4]; o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(o)
def longueur(l): return np.r_[0, np.cumsum(np.hypot(*np.diff(l, axis=0).T))]
# les cases : d'abord les carrefours, puis celles de chaque chemin
CASES, NUM, SEGS = [], {}, []
for k, (x, z, s, zo) in NOEUDS.items(): NUM[k] = len(CASES); CASES.append(dict(x=x, z=z, s=s, zo=zo, suiv=[], lieu='', ch=''))
for a, b, pts, zo, types, nom in CHEMINS:
    c = courbe([NOEUDS[a][:2]] + pts + [NOEUDS[b][:2]]); d = longueur(c); t = types.split(); s = np.linspace(0, d[-1], len(t) + 2)[1:-1]; pre = NUM[a]; ids = []
    for q, u in zip(t, s):
        q, _, l = q.partition('/'); i = len(CASES); CASES.append(dict(x=float(np.interp(u, d, c[:, 0])), z=float(np.interp(u, d, c[:, 1])), s=q, zo=zo, suiv=[], lieu={'M': 'marche', 'C': 'capitaine', 'N': 'navette', 'T': 'tirelire'}.get(l, ''), ch=nom)); CASES[pre]['suiv'].append(i); pre = i; ids.append(i)
    CASES[pre]['suiv'].append(NUM[b]); SEGS.append(dict(a=a, b=b, c=c, nom=nom, zo=zo, ids=ids, pas=d[-1] / (len(t) + 1)))
P = np.array([[c['x'], c['z']] for c in CASES])
# ---------- le relief, calculé sur une grille fine (8 points par unité), puis allégé pour le jeu
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as flou, map_coordinates
from PIL import Image, ImageDraw
LX, LZ, RES = 130, 92, 8; NX, NZ = LX * RES, LZ * RES; X, Z = np.meshgrid((np.arange(NX) + .5) / RES - LX / 2, (np.arange(NZ) + .5) / RES - LZ / 2)
lisse = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def masque(polys=(), lignes=(), larg=1):
    im = Image.new('L', (NX, NZ)); d = ImageDraw.Draw(im); f = lambda l: [((x + LX / 2) * RES, (z + LZ / 2) * RES) for x, z in l]
    for p in polys: d.polygon(f(p), fill=255)
    for l in lignes: d.line(f(l), fill=255, width=larg)
    return np.array(im) > 0
def bruit(e, g, s=0):
    """Un bruit doux entre -1 et 1 ; e : la taille des taches."""
    r = np.random.default_rng(g).random((int(LZ / e) + 4, int(LX / e) + 4)); return map_coordinates(r, [(Z + LZ / 2) / e + 1, (X + LX / 2) / e + 1], order=3) * 2 - 1
signe = lambda m: (edt(m) - edt(~m)) / RES
SEG = {(s['a'], s['b'], s['nom']): s for s in SEGS}; TOUR = [SEG[k] for k in (('D', 'J1', ''), ('J1', 'J2', ''), ('J2', 'R2', ''), ('R2', 'F1', ''), ('F1', 'J3', ''), ('J3', 'R3', ''), ('R3', 'J4', ''), ('J4', 'R4', ''), ('R4', 'D', ''))]
n1, n2, n3 = bruit(9, 1), bruit(4, 2), bruit(1.7, 3)
# les régions : chacune a ses germes, les frontières sont floues
GERMES = [[(-38, 18), (-30, 30), (-8, 31), (-46, 10)], [(32, 22), (20, 28), (41, 16), (30, 13)], [(45, -4), (37, -12), (35, 3), (47, -18), (28, 1)], [(14, -14), (22, -28), (7, -28), (15, -23), (14, -4)], [(-30, -20), (-14, -27), (-46, -14), (-34, -10), (-44, -26), (-22, -12)], [(-4, 17), (10, 15), (-9, -4), (3, 4), (-20, 10), (18, 9)]]
W = np.stack([np.max([np.exp(-((X + 2.4 * n1 - a) ** 2 + (Z + 2.4 * n2 - b) ** 2) / 70) for a, b in g], 0) for g in GERMES]) ** 2.2; W /= W.sum(0) + 1e-9
# les eaux : le lac de la cascade, la rivière, la marina, l'étang du village
EAUX = [('ellipse', -26.5, -2.6, 6.6, 4.6), ('ellipse', -33.5, 15.8, 7.4, 5.4), ('ellipse', 7.5, 17.6, 5.2, 3)]; RIVIERES = [([(-27, 0), (-27.4, 6), (-29.5, 12)], 2.9), ([(-39, 15.5), (-45, 15.6), (-54, 17)], 4.6)]
eau = np.zeros_like(X, bool)
for _, a, b, r, q in EAUX: eau |= ((X - a) / r) ** 2 + ((Z - b) / q) ** 2 < 1 + .12 * n2
for l, w in RIVIERES: eau |= masque(lignes=[courbe(l, 60)], larg=int(w * RES))
dehors = -signe(masque([np.vstack([s['c'] for s in TOUR])])); marge = 6.4 + 1.5 * n1 + .8 * n2 - 2.6 * W[1]
terre = (dehors < marge) & ~eau
for a, b, r in ((57, -24.5, 4.2), (-57.5, 27, 4)): terre |= np.hypot(X - a, Z - b) < r + .7 * n3
BORD = flou(signe(terre), 3)
# les ponts : là où un chemin passe au-dessus de l'eau
HN = dict(D=1.05, J1=1.35, J2=1.3, R2=1.7, F1=2.7, J3=4.4, R3=3.6, J4=3.8, R4=2.5, P=2.7); HM = [1.05, 1.05, 1.0, 2.5, 3.4, 3.2, 3.2, 4.6, 1.35, 2.0, 2.7, .72, 6.6, 5.6, 2.2]
ech = lambda A, p: map_coordinates(A, [(p[:, 1] + LZ / 2) * RES - .5, (p[:, 0] + LX / 2) * RES - .5], order=1)
for s, hm in zip(SEGS, HM):
    c = s['c']; u = longueur(c); u /= u[-1]; h0, h1 = HN[s['a']], HN[s['b']]; s['h'] = np.where(u < .5, h0 + (hm - h0) * lisse(u / .32), hm + (h1 - hm) * lisse((u - .68) / .32)); s['air'] = ech(BORD, c) < .25; s['air'] &= (u > .02) & (u < .98)
CH = np.vstack([np.c_[s['c'], s['h'], s['air']] for s in SEGS]); SOL = CH[CH[:, 3] == 0]
dch = lambda pts: edt(~masque(lignes=[l for l in pts], larg=1)) / RES
def morceaux(s, air):
    o, c = [], []
    for p, q in zip(s['c'], s['air']):
        if bool(q) == air: c.append(p)
        elif c: o.append(np.array(c)); c = []
    if c: o.append(np.array(c))
    return [l for l in o if len(l) > 1]
LOIN = dch([l for s in SEGS for l in morceaux(s, False)]); LOINT = dch([s['c'] for s in SEGS])
# le sol suit la hauteur des chemins ; loin d'eux il monte par terrasses, avec des falaises
pas = 4; xs, zs = X[::pas, ::pas], Z[::pas, ::pas]; num = np.zeros_like(xs); den = np.zeros_like(xs)
for x, z, h, a in CH[::3]:
    if a and h < 1: continue
    w = 1 / ((xs - x) ** 2 + (zs - z) ** 2 + 1.2) ** 2; num += w * h; den += w
from scipy.ndimage import zoom
base = zoom(num / den, pas, order=1)[:NZ, :NX]; k = lisse((LOIN - 2.3) / 2.4)
collines = 2.6 * lisse((n1 + .15) * 1.4) + 1.1 * n2; mon = np.zeros_like(X)
for x, z, h, r in ((-17, -17, 6.4, 6), (-35, -22.5, 3.4, 5), (28, -13, 3.6, 5), (2, -13.5, 4.4, 5), (-40, -19, 2.6, 4), (38, -19, 2.2, 4), (-21, 15.5, 1.4, 4), (23, 13, 1.6, 4)): mon += h * np.exp(-((X - x) ** 2 + (Z - z) ** 2) / r ** 2)
brut = base + k * (collines * (W[4] * 1.1 + W[3] * .8 + W[5] * .35 + W[2] * .3 + W[0] * .4) + mon); m = 1.55; q = brut / m + .05 * n3; f = q - np.floor(q); marche = (np.floor(q) + lisse((f - .4) / .2)) * m; marche = np.where(brut < 1.4, brut, marche); h = brut * (1 - k) + (brut * .25 + marche * .75) * k
r = np.hypot(X - VOLCAN[0], Z - VOLCAN[1]); an = np.arctan2(Z - VOLCAN[1], X - VOLCAN[0]); RV, HV, RC = 11.5, 15.5, 2.5; rr = r * (1 + .05 * np.sin(5 * an + 1) + .035 * np.sin(9 * an)) + .35 * n3; cone = HV * np.clip(1 - rr / RV, 0, 1) ** 1.35 + .5 * np.abs(np.sin(an * 7 + np.sin(r) * .5)) * lisse((RV - r) / 5) * lisse((r - 2) / 3); cone = np.where(r < RC + .5, np.minimum(cone, cone.max()), cone)
creux = HV * (1 - RC / RV) ** 1.35; cone = np.where(rr < RC, creux - 2.1 * lisse((RC - rr) / .8) , cone) # le cratère
h = np.maximum(h, np.where(r < RV + 1, h * (1 - lisse((RV - r) / 6)) + (4.2 + cone) * lisse((RV - r) / 6), h)) * k + h * (1 - k)
# les places plates : ce qui est construit a besoin d'un sol droit
PLATS = [(ARENE[0], ARENE[1], 9.6, 2.7), (36.2, -13, 4.6, 3.4), (30.6, -3, 4.4, 2.9), (28.6, -10.8, 3.4, 3.8), (-31.3, -23.3, 4.8, 5), (-1.4, 21.4, 3.2, 1.9), (22, 1.4, 2.6, 2.7), (-13.5, 21.6, 2, 1.7)]
for x, z, rp, hp in PLATS: t = lisse((rp + 1.4 - np.hypot(X - x, Z - z)) / 1.4); h = h * (1 - t) + hp * t
# rien ne monte entre une case et la caméra
tourne = lambda x, z: math.atan2((x - 3) * .45, z + 2)
for c in CASES:
    a = tourne(c['x'], c['z']); u = (X - c['x']) * math.sin(a) + (Z - c['z']) * math.cos(a); v = np.abs((X - c['x']) * math.cos(a) - (Z - c['z']) * math.sin(a)); j = int(np.argmin(np.hypot(CH[:, 0] - c['x'], CH[:, 1] - c['z']))); lim = CH[j, 2] + .05 + .105 * np.maximum(0, u - 1); t = lisse((3.2 + .3 * u - v) / 2.4) * (u > -1) * lisse((17 - u) / 3); h = np.where(h > lim, h * (1 - t) + lim * t, h)
kk = lisse((LOIN - 1.5) / 1.3); h = h * kk + base * (1 - kk)
doux = np.clip(W[0] * .9 + W[1] * 1.25 + W[5] * .8 + W[2] * .4 + W[4] * .06 + W[3] * .02 + lisse((Z - 6) / 14) * .5, .08, 1); larg = .5 + 3.2 * doux
t = lisse((BORD + .5) / larg); fond = -.35 - 2.6 * lisse(-BORD / 9); H = np.where(BORD > -.5, fond * (1 - t) + h * t, fond); H = flou(H, 2.4)
haut = lambda x, z: float(ech(H, np.array([[x, z]], float))[0]); loin = lambda x, z: float(ech(LOINT, np.array([[x, z]], float))[0]); bord = lambda x, z: float(ech(BORD, np.array([[x, z]], float))[0]); zone = lambda x, z: [float(ech(w, np.array([[x, z]], float))[0]) for w in W]
for c in CASES: j = int(np.argmin(np.hypot(CH[:, 0] - c['x'], CH[:, 1] - c['z']))); c['air'] = bool(CH[j, 3]); c['y'] = float(CH[j, 2]) if c['air'] else haut(c['x'], c['z'])
# ---------- la caméra tourne autour de l'île, toujours à l'extérieur, et regarde vers le centre
VUS = []
for c in CASES: a = tourne(c['x'], c['z']); VUS.append((c['x'], c['z'], c['y'] + .6, math.sin(a), math.cos(a)))
def cache(x, z, y, r, hh):
    """Est-ce qu'un objet posé là, de rayon r et de hauteur hh, passerait devant une case ?"""
    for a, b, h0, dx, dz in VUS:
        u = (x - a) * dx + (z - b) * dz
        if u < -r or u > 17: continue
        if abs((x - a) * dz - (z - b) * dx) < r * 1.05 + 1.3 + .17 * max(0, u) and y + hh > h0 - .35 + max(0, u - r) * (.16 if u < 12 else .3): return True
    return hh > 1.4 and abs(x - ARENE[0]) < 9 and 4 < z < 17 # la vue sur l'arène
def decor():
    rng = np.random.default_rng(7); D = {}; pris = [(c['x'], c['z'], 1.9) for c in CASES]; PL = {}; r2 = lambda *a: [round(float(q), 2) for q in a]
    def mettre(k, x, z, ry=0, e=1, y=None, r=None): D.setdefault(k, []).append(r2(x, haut(x, z) if y is None else y, z, ry, e)); r and pris.append((x, z, r))
    # à côté de chaque case utile, du côté opposé à la caméra : la couronne, les marchés, les personnages
    def acote(i, dist, r, hh, marge=0, prefere=0, sec=.8):
        c = CASES[i]; a0 = tourne(c['x'], c['z']); best = None
        for a in np.linspace(0, 2 * pi, 60)[:-1]:
            x, z = c['x'] + dist * math.sin(a), c['z'] + dist * math.cos(a); s = min(loin(x, z), dist) * 1.6 - .8 * abs(haut(x, z) - c['y']) - 1.4 * math.cos(a - a0) + 2.2 * abs(math.sin(a - a0)) * prefere + (0 if c['air'] or bord(x, z) > sec else -4) - (9 if any(math.hypot(x - p, z - q) < r + g for p, q, g in pris if (p, q) != (c['x'], c['z'])) else 0) - (6 if cache(x, z, c['y'], r, hh) else 0)
            if best is None or s > best[0]: best = (s, x, z)
        return best[1], best[2]
    for k, x, z, ry, e, r in [('arene', *ARENE, 0, 1, 10), ('roue', 36.2, -13, .9, 1, 4.6), ('chapiteau', 30.6, -3, .6, 1, 4), ('manege', 28.6, -10.8, 0, .9, 2.9), ('temple', -31.3, -23.3, -2.4, .8, 4.2), ('fontaine', -1.4, 21.4, 0, 1, 2.6), ('moulin', -20.7, 15.8, -.35, 1.15, 1.7), ('phare', 57, -24.5, 0, 1.7, 3), ('epave', -57.5, 27, .7, 1, 4)]: mettre(k, x, z, ry, e, r=r)
    for i, c in enumerate(CASES):
        m = {'marche': ('marche', 3.5, 1.7, 3), 'capitaine': ('capitaine', 3.1, 1.3, 3.2), 'tirelire': ('cochon', 3, 1.3, 2.4)}.get(c['lieu']) or {'crabe': ('crabe', 3.8, 2, 3.6), 'chance': ('loterie', 3.1, 1.2, 3), 'cagnotte': ('marmite', 2.7, 1, 1.6), 'objet': ('coffre', 2.5, .9, 1.2)}.get(c['s'])
        if m: x, z = acote(i, *m[1:4]); mettre(m[0], x, z, math.atan2(c['x'] - x, c['z'] - z) * .35 + tourne(c['x'], c['z']) * .65 if abs(math.atan2(c['x'] - x, c['z'] - z) - tourne(c['x'], c['z'])) < pi else tourne(c['x'], c['z']), 1, max(c['y'] if c['air'] else -9, haut(x, z)), m[2]); c['pose'] = len(D[m[0]]) - 1
    LIEUX = [12, 16, 19, 22, 26, 29, 33, 35, 38, 42, 47, 50, 52, 56, 59, 62, 68, 71, 74, 78, 83, 86, 90]
    for i in LIEUX: x, z = acote(i, 2.75, 1, 2.6, prefere=1); PL[i] = r2(x, max(haut(x, z), CASES[i]['y'] if CASES[i]['air'] else -9), z); pris.append((x, z, 1.5))
    for i in (14, 58, 21, 72, 34, 77, 44, 81, 61, 85): pass
    for a in ('J1', 'J2', 'J3', 'J4', 'P'): x, z = acote(NUM[a], 2.6, .5, 2.2); mettre('panneau', x, z, tourne(x, z), 1, r=.9)
    c = CASES[0]; mettre('arche', c['x'] - 2.6, c['z'] - 1.2, tourne(c['x'], c['z']) - .1, 1.15, r=2)
    def semer(k, n, r, hh, e0, e1, ok, garde=2.3, ec=0, tour=None):
        o = D.setdefault(k, []); n += len(o)
        for _ in range(9000):
            if len(o) >= n: return
            x, z = rng.uniform(-60, 60), rng.uniform(-40, 40); e = rng.uniform(e0, e1); y = haut(x, z)
            if loin(x, z) < garde + r * e * .6 or not ok(x, z, y, bord(x, z), zone(x, z)) or any(math.hypot(x - p, z - q) < r * e + g + ec for p, q, g in pris): continue
            if hh and cache(x, z, y, r * e, hh * e): continue
            p = .8; pente = max(abs(haut(x + p, z) - haut(x - p, z)), abs(haut(x, z + p) - haut(x, z - p))) / 2 / p
            if pente > .55: continue
            mettre(k, x, z, rng.uniform(0, 6.28) if tour is None else tourne(x, z) + rng.uniform(-tour, tour), e, r=r * e)
    V = lambda i, s=.55: lambda x, z, y, b, w: w[i] > s and b > 1.6
    semer('maison', 9, 1.5, 3, 1.05, 1.35, lambda x, z, y, b, w: w[5] > .5 and b > 1.5, 2.2, .3, .5); semer('maison2', 6, 1.6, 4.4, 1, 1.25, lambda x, z, y, b, w: w[5] + w[0] > .7 and b > 1.5, 2.2, .3, .5); semer('maison', 5, 1.5, 3, 1, 1.25, lambda x, z, y, b, w: w[0] > .6 and b > 1.3, 2.2, .3, .5)
    semer('stand', 6, 1.4, 2.8, 1, 1.15, V(2), 2.2, .3, .4); semer('paillote', 4, 1.6, 3, 1, 1.2, lambda x, z, y, b, w: w[1] > .5 and b > 1.2, 2.2, .2, .4); semer('totem', 6, .9, 3.2, .9, 1.25, V(4), 2, .4, .3); semer('basalte', 9, 1.2, 2.6, .8, 1.5, lambda x, z, y, b, w: w[3] > .6 and b > .8, 2); semer('cristaux', 10, .8, 1.5, .8, 1.5, lambda x, z, y, b, w: w[3] > .55 and b > 1, 1.9)
    semer('geant', 11, 1.7, 7, .8, 1.25, V(4, .5), 2.2); semer('caisses', 8, 1, 1.4, .9, 1.15, lambda x, z, y, b, w: w[0] > .6 and b > .9, 1.7); semer('parasol', 9, 1.3, 2.2, .95, 1.15, lambda x, z, y, b, w: w[1] + w[0] > .7 and .8 < b < 4 and z > 8, 1.9, .2); semer('palmier', 34, .9, 4.6, .95, 1.45, lambda x, z, y, b, w: (w[1] + w[0] > .6 or b < 5 and z > -10 and w[4] < .4 and w[3] < .3) and b > 1, 1.9); semer('palmier', 10, .9, 4.6, 1, 1.4, V(4, .6), 2)
    semer('cerisier', 16, 1.1, 3.4, .95, 1.4, lambda x, z, y, b, w: w[2] + w[5] > .75 and b > 2, 2); semer('arbre', 44, 1.05, 3, .9, 1.5, lambda x, z, y, b, w: w[5] + w[0] + w[4] > .6 and w[3] < .3 and b > 2.4, 1.9); semer('sapin', 26, .9, 3, 1, 1.7, lambda x, z, y, b, w: (w[3] + w[4] > .6) and b > 1.8 and y > 2.6 and math.hypot(x - VOLCAN[0], z - VOLCAN[1]) > 12.5, 1.9)
    semer('lampadaire', 22, .3, 2.9, 1, 1, lambda x, z, y, b, w: w[5] + w[2] + w[0] > .8 and b > .9 and loin(x, z) < 2.6 and all(math.hypot(x - q[0], z - q[2]) > 6.5 for q in D.get('lampadaire', [])), 1.55); semer('champi', 10, .8, 1.7, .7, 1.4, V(4, .5), 1.9); semer('fougere', 44, .7, .8, .8, 1.5, V(4, .45), 1.7); semer('rocher', 40, .8, .9, .6, 1.6, lambda x, z, y, b, w: b > .4 and y < 9, 1.8); semer('buisson', 60, .75, .9, .8, 1.4, lambda x, z, y, b, w: w[3] < .25 and b > 2.2, 1.8); semer('fleurs', 70, .7, .5, .9, 1.4, lambda x, z, y, b, w: w[3] < .2 and w[1] < .5 and b > 2.4, 1.6); semer('coquillage', 5, .8, .9, .8, 1.3, lambda x, z, y, b, w: w[1] > .5 and .5 < b < 2.5, 1.9)
    for x, z, ry, e in ((-33, 15, .6, 1.1), (-36.5, 17.4, 2.2, .95), (-30, 18, -.7, .9), (-60, 8, .4, 1.5), (18, 41, .3, 1.3), (-20, 39, 2.8, 1.2), (57, 14, 1.2, 1.2), (9, 17.6, 1, .55)): mettre('bateau', x, z, ry, e, -.05)
    mettre('navette', -40.6, 14.7, .5, 1, -.05)
    return D, PL
def passerelles():
    """Les planches et les poteaux des pontons et des ponts : [x, y, z, tour, pente]."""
    pl, po, pf = [], [], []; q2 = lambda *a: [round(float(v), 2) for v in a]
    for s in SEGS:
        c = s['c']; u = longueur(c); idx = np.where(s['air'])[0]
        if not len(idx): continue
        for g in np.split(idx, np.where(np.diff(idx) > 1)[0] + 1):
            a, b = u[g[0]] - .5, u[g[-1]] + .5; n = max(2, round((b - a) / .56)); hh = lambda v: float(np.interp(v, u, s['h'])); arc = 0 if s['nom'] == 'pontons' else .45
            for j in range(n + 1):
                v = a + (b - a) * j / n; x, z = np.interp(v, u, c[:, 0]), np.interp(v, u, c[:, 1]); e = .2; tx, tz = np.interp(v + e, u, c[:, 0]) - np.interp(v - e, u, c[:, 0]), np.interp(v + e, u, c[:, 1]) - np.interp(v - e, u, c[:, 1]); t = math.atan2(-tz, tx); bo = 4 * arc * (j / n) * (1 - j / n); pl.append(q2(x, hh(v) + bo - .02, z, t, 0))
                if j % 4 == 0:
                    for k in (-1, 1): m = math.hypot(tx, tz); po.append(q2(x - tz / m * 1.15 * k, hh(v) + bo, z + tx / m * 1.15 * k, t, 0))
            for i in s['ids']:
                q = CASES[i]
                if q['air']: v = float(u[np.argmin(np.hypot(*(c - (q['x'], q['z'])).T))]); w = np.clip((v - a) / (b - a), 0, 1); q['y'] += 4 * arc * w * (1 - w); pf.append(q2(q['x'], q['y'], q['z'], 0, 0))
    return dict(planche=pl, poteau=po, plateau=pf)
def ilots(D, PL, PA):
    """Ce qui est posé au-dessus de l'eau reçoit un plancher."""
    for k in ('coffre', 'loterie', 'marche', 'panneau', 'marmite'):
        for q in D[k]:
            if haut(q[0], q[2]) < .3: q[1] = .7; PA['plateau'].append([q[0], .7, q[2], 0, 0])
    for q in PL.values():
        if haut(q[0], q[2]) < .3: PA['plateau'].append([*q, 0, 0])
if __name__ == '__main__' and 'plan' not in sys.argv:
    PA = passerelles(); D, PL = decor(); ilots(D, PL, PA); RAC = os.path.join(ICI, '..', '..')
    # le sol du jeu : hauteurs, ombre des creux, et le poids de quatre régions
    p = .4; gx, gz = np.arange(-62, 62.01, p), np.arange(-44, 44.01, p); GX, GZ = np.meshgrid(gx, gz); pt = [(GZ + LZ / 2) * RES - .5, (GX + LX / 2) * RES - .5]; g = lambda A: map_coordinates(A, pt, order=1); hg = g(H); ao = np.zeros_like(X)
    for a in np.arange(12) * pi / 6:
        m = np.zeros_like(X)
        for d in (.7, 1.5, 3, 6): m = np.maximum(m, (map_coordinates(H, [np.clip((Z + math.sin(a) * d + LZ / 2) * RES - .5, 0, NZ - 1), np.clip((X + math.cos(a) * d + LX / 2) * RES - .5, 0, NX - 1)], order=0) - H) / d)
        ao += 1 / (1 + m * m * .9)
    ao = ao / 12
    PIED = dict(maison=1.5, maison2=1.5, arbre=.9, geant=1.6, palmier=.6, sapin=1, cerisier=1, marche=1.6, stand=1.3, rocher=.8, buisson=.8, temple=6.4, arene=1, moulin=1.7, basalte=1.1, caisses=1, totem=.9, chapiteau=4.4, manege=3.4, champi=.6, crabe=2, cochon=1.2, capitaine=1.2)
    for k, r in PIED.items():
        for x, y, z, t, e in D.get(k, []): a, b, c, d = [int(v) for v in ((z - 3 * r * e + LZ / 2) * RES, (z + 3 * r * e + LZ / 2) * RES, (x - 3 * r * e + LX / 2) * RES, (x + 3 * r * e + LX / 2) * RES)]; q = (slice(max(0, a), b), slice(max(0, c), d)); ao[q] *= 1 - .42 * np.exp(-((X[q] - x) ** 2 + (Z[q] - z) ** 2) / (r * e * 1.15) ** 2)
    with open(os.path.join(RAC, 'modeles', 'ile-sol.bin'), 'wb') as f:
        np.array([len(gx), len(gz)], '<u2').tofile(f); np.clip((hg + 4) / 24 * 65535, 0, 65535).astype('<u2').tofile(f)
        for A in (g(ao), g(W[2]), g(W[3]), g(W[4]), g(W[5])): np.clip(A * 255, 0, 255).astype('u1').tofile(f)
    # la carte lue par la mer et par la peinture du sol : hauteur près de l'eau, distance au chemin, distance au rivage
    im = np.stack([np.clip((H + 3) / 6, 0, 1), np.clip(LOIN / 5, 0, 1), np.clip(BORD / 8, 0, 1)], -1); Image.fromarray((im * 255).round().astype('u1')).resize((NX * 3 // 4, NZ * 3 // 4), Image.LANCZOS).save(os.path.join(RAC, 'img', 'ile-champ.webp'), lossless=True, method=6)
    L = [[round(c['x'], 2), round(c['y'], 2), round(c['z'], 2), c['s'], c['suiv'], c['zo'], c['lieu']] for c in CASES]; ids = lambda nom: [i for s in SEGS if s['nom'] == nom for i in s['ids']]; J = lambda o: json.dumps(o, separators=(',', ':'))
    with open(os.path.join(RAC, 'js', 'ile-carte.js'), 'w') as f:
        f.write('// Écrit par tools/blender/ile_carte.py : ne pas modifier à la main.\n/** Les cases : [x, hauteur, z, sorte, cases suivantes, région, ce qu’on trouve en passant]. */\nexport const CASES = ' + J(L) + ';\n/** Les cases que la marée recouvre, et celles que la lave recouvre. */\nexport const HAUTE = ' + J(ids('pontons')) + ', LAVE = ' + J(ids('cratere')) + ';\nexport const VOLCAN = ' + J([*VOLCAN, round(float(4.2 + creux), 2)]) + ', ARENE = ' + J([*ARENE, 2.7]) + ', LARGE = ' + J([LX, LZ]) + ';\n/** Le décor : [x, hauteur, z, tour, taille]. La place de la couronne à côté de chaque case. Les planches des ponts. */\nexport const DECOR = ' + J(D) + ';\nexport const PLACES = ' + J(PL) + ';\nexport const PONTS = ' + J(PA) + ';\n')
    print(len(CASES), 'cases ;', {k: len(v) for k, v in D.items()}, '; planches', len(PA['planche']), 'poteaux', len(PA['poteau']), 'plateaux', len(PA['plateau'])); print('hauteur max', H.max())
    if len(sys.argv) > 1: # un aperçu
        gy, gxx = np.gradient(H, 1 / RES); li = np.clip(.55 + (-gxx * .5 - gy * .1 + 1) * .3 / np.sqrt(1 + gxx ** 2 + gy ** 2), 0, 1.2)[..., None] * ao[..., None]; C = np.array([[240, 215, 160], [250, 225, 165], [150, 205, 95], [120, 85, 80], [70, 150, 60], [120, 200, 80]], float); im = np.tensordot(W, C, (0, 0)) * li; im = np.where((BORD < 1.6)[..., None], np.array([240, 220, 165]) * li, im); im = np.where((LOIN < 1.1)[..., None], im * .4 + np.array([250, 235, 200]) * .6 * li, im); im = np.where((H < 0)[..., None], np.array([60, 190, 210]) * (1 + H[..., None] * .25), im); I = Image.fromarray(np.clip(im, 0, 255).astype('u1')).resize((NX * 3 // 2, NZ * 3 // 2)); d = ImageDraw.Draw(I); S = RES * 1.5; ff = lambda x, z: ((x + LX / 2) * S, (z + LZ / 2) * S)
        for k, l in D.items():
            for q in l: x, y = ff(q[0], q[2]); e = 4 if len(l) > 20 else 9; d.ellipse([x - e, y - e, x + e, y + e], outline='black', fill=None); len(l) < 20 and d.text((x + 6, y - 6), k[:7], fill='black')
        for i, c in enumerate(CASES): x, y = ff(c['x'], c['z']); d.ellipse([x - 15, y - 15, x + 15, y + 15], fill='#2F6BFF' if not c['air'] else '#B87A40'); d.text((x - 6, y - 6), str(i), fill='white')
        for k, q in PL.items(): x, y = ff(q[0], q[2]); d.ellipse([x - 8, y - 8, x + 8, y + 8], fill='gold')
        I.save(sys.argv[1])
if __name__ == '__main__' and 'plan' in sys.argv:
    k = 9; im = Image.new('RGB', (130 * k, 92 * k), '#3AB'); d = ImageDraw.Draw(im); f = lambda x, z: ((x + 65) * k, (z + 46) * k)
    for s in SEGS: d.line([f(*p) for p in s['c']], fill='#FED' if not s['nom'] else '#FA8', width=9)
    co = dict(tirelire='#F9A',depart='#FFC61A', piece='#2F6BFF', piege='#E5342B', question='#8B46FF', evenement='#12A86B', duel='#FF7A1A', chance='#F5D', objet='#0BB', cagnotte='#888', crabe='#000')
    for i, c in enumerate(CASES): x, y = f(c['x'], c['z']); d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=co[c['s']]); d.text((x - 6, y - 6), str(i) + c['lieu'][:1], fill='white')
    for q in (VOLCAN, ARENE): x, y = f(*q); d.ellipse([x - 60, y - 60, x + 60, y + 60], outline='red')
    im.save(sys.argv[-1]); print(len(CASES), 'cases'); [print(s['a'], s['b'], s['nom'], len(s['ids']), round(s['pas'], 2)) for s in SEGS]; D = np.hypot(*(P[:, None] - P[None]).transpose(2, 0, 1)) + np.eye(len(P)) * 99; print('trop près', [(int(i), int(j), round(float(D[i, j]), 1)) for i, j in zip(*np.where(D < 3.5)) if i < j])
