"""Sculpte les mascottes et leurs accessoires : python3 tools/mascottes.py [nom…]  (il faut numpy, scipy, scikit-image, fast-simplification)
Écrit modeles/<nom>.bin, lus par js/mascottes3d.js. Ensuite : node tools/rendus.mjs m pour refaire les images."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from modelage import *
ICI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'modeles')
NOIR, BLANC, GORGE, LANGUE = '#1B1036', '#FFFFFF', '#7A1026', '#FF7D95'
vec = lambda v: [round(float(x), 4) if x == x else 0 for x in v]

# ---------- pièces communes
def bras(m, x, y, z=.05, l=.3, r=.1, r1=.078, main=1, coul='c', gant=None, leve=2.3, doigts=True, repos=.5):
    """Le bras droit, modelé pendant ; l'autre est son reflet. leve : jusqu'où il monte."""
    t = main; h = -l - .05 * t; b = fut((0, 0, 0), (0, -l, 0), r, r1); p = [ell((0, h - .03, 0), (.098 * t, .1 * t, .078 * t))]
    if doigts: p += [fut((dx * .6 * t, h - .07 * t, 0), (dx * t, h - .145 * t, .012), .043 * t, .038 * t) for dx in (-.066, 0, .066)] + [fut((-.05 * t, h, .03), (-.105 * t, h - .035 * t, .075 * t), .042 * t, .035 * t)]
    main_ = su(.035, *p)
    if gant: m.piece('bras', b, coul, tris=300, os='bras'); m.piece('main', main_, gant, tris=700, os='bras')
    else: m.piece('bras', su(.05, b, main_), coul, tris=900, os='bras')
    m.infos.update(b=[x, y, z], lv=leve, br=repos, mn=[0, round(h - .05 * t, 3), .02])
def tube_peau(f, pts, r, sorti=0, n=18, fin=.55):
    c = lisse([[*p, 0] for p in pts], n)[:, :2]; z = z_devant(f, c[:, 0], c[:, 1]); t = np.linspace(-1, 1, len(c)); e = r * (1 - (1 - fin) * np.abs(t) ** 3); q = [[x, y, zz + sorti, k] for (x, y), zz, k in zip(c, z, e) if not np.isnan(zz)]
    def g(P):
        o = np.full(len(P), 9, F)
        for a, b in zip(q[:-1], q[1:]): o = np.minimum(o, fut(a[:3], b[:3], a[3], b[3])(P))
        return o
    return g
def ecusson(f, g, e=.008, creux=.03, k=.008): return inter(k, gonfle(f, e), lambda P: -(f(P) + creux), g, lambda P: -P[:, 2])   # une plaque posée sur la peau
def plaque(m, nom, f, g, coul, e=.008, tris=400, mat='v', h=.009, **o): return m.piece(nom, ecusson(f, g, e), coul, mat, tris, h, dans=f, ombre=False, **o)
boite2 = lambda x, y, a, b: (lambda u, v: np.maximum(np.abs(u - x) - a, np.abs(v - y) - b))
ov = lambda x, y, rx, ry, a=0: (lambda u, v: (lambda p, q: (np.sqrt((p / rx) ** 2 + (q / ry) ** 2) - 1) * min(rx, ry))(np.cos(a) * (u - x) + np.sin(a) * (v - y), -np.sin(a) * (u - x) + np.cos(a) * (v - y)))
tache = lambda x, y, r, z=None: (lambda P: 1 - pas(r * .25, r, np.hypot(np.abs(P[:, 0]) - x if x else P[:, 0], P[:, 1] - y) + (9 * (P[:, 2] < (z if z is not None else 0)))))
def visage(m, f, yeux, y, ec, r, by, bl, x=0, iris='#5A3216', bille=False, paup='c', forme=(.86, 1.06, .62), levre='d', bouche=True, dents=True, joues=None, crocs=0, repos=.13, ouv=1, sourcils=NOIR, avant=.3, trait=1):
    """yeux : la peau qui porte les yeux ; f : celle de la bouche. y, ec, r : hauteur, écart, taille des yeux. by, bl : hauteur et demi-largeur de la bouche."""
    L_ = []; r = r * 1.13
    for ex in ([ec] if not isinstance(ec, (list, tuple)) else ec):
        ex, ey, er = ex if isinstance(ex, (list, tuple)) else (ex, y, r); z = float(z_devant(yeux, x + ex, ey)[0]); p = A(x + ex, ey, z); n = pente(yeux, p[None])[0]; n = n * avant + A(0, 0, 1 - avant); n /= np.linalg.norm(n); L_.append([*vec(p), *vec(n), er])
        for sg in ((1, -1) if ex else (1,)):
            c = x + sg * ex; w = er * .95; m.piece('rieur', tube_peau(yeux, [(c - w, ey - w * .32), (c - w * .55, ey + w * .3), (c, ey + w * .5), (c + w * .55, ey + w * .3), (c + w, ey - w * .32)], er * .2, er * .06), sourcils if sourcils != NOIR else NOIR, 'b', 220, .009, ombre=False)
            if ex: m.piece('triste', tube_peau(yeux, [(c - sg * w * .75, ey + er * 1.62), (c, ey + er * 1.5), (c + sg * w * .8, ey + er * 1.2)], er * .16, er * .07), sourcils, 'v', 120, .009, ombre=False)
    m.infos['y'] = L_; m.infos['of'] = list(forme); m.infos['iris'] = iris; m.infos['pau'] = [paup, repos]
    if bille: m.infos['bille'] = 1
    if joues: m.fard(yeux if len(joues) < 4 else joues[3], *joues[:3])
    if bouche:
        w, t = bl, .017 * trait * max(.8, bl / .13)
        m.piece('sourire', tube_peau(f, [(x - w, by + w * .34), (x - w * .5, by - w * .1), (x, by - w * .22), (x + w * .5, by - w * .1), (x + w, by + w * .34)], t), NOIR, 'b', 260, .008, ombre=False)
        m.piece('moue', tube_peau(f, [(x - w * .7, by - w * .3), (x - w * .35, by + w * .02), (x, by + w * .1), (x + w * .35, by + w * .02), (x + w * .7, by - w * .3)], t), NOIR, 'b', 220, .008, ombre=False)
        W = w * 1.18 * ouv; H = W * 1.05; D = poly2(lisse([[x - W, by + W * .36, 0], [x - W * .5, by + W * .27, 0], [x, by + W * .24, 0], [x + W * .5, by + W * .27, 0], [x + W, by + W * .36, 0], [x + W * .84, by - H * .28, 0], [x + W * .42, by - H * .68, 0], [x, by - H * .8, 0], [x - W * .42, by - H * .68, 0], [x - W * .84, by - H * .28, 0], [x - W, by + W * .36, 0]], 60)[:-1, :2])
        def dans2(a, b): return lambda u, v: np.maximum(a(u, v), b(u, v))
        plaque(m, 'rire', f, colonne(lambda u, v: D(u, v) - .011), levre, .009, 420); plaque(m, 'rire', f, colonne(D), GORGE, .0125, 420, 'b')
        plaque(m, 'rire', f, colonne(dans2(lambda u, v: D(u, v) + .008, ov(x, by - H * .82, W * .62, H * .52))), LANGUE, .018, 220)
        if dents and not crocs: plaque(m, 'rire', f, colonne(dans2(lambda u, v: D(u, v) + .006, lambda u, v: by + W * .02 + .1 * W * (1 - ((u - x) / W) ** 2) - v)), BLANC, .0165, 220, 'b')
        if crocs:
            zig = lambda u, v: by + W * .3 - H * .34 * (1 - np.abs(((u - x) / W * crocs) % 2 - 1)) * (1 - .3 * np.abs(u - x) / W) - v
            plaque(m, 'rire', f, colonne(dans2(lambda u, v: D(u, v) + .004, lambda u, v: zig(u, v) * .5)), BLANC, .0165, 420, 'b', .007)
        o = w * .56; plaque(m, 'parle', f, colonne(ov(x, by, o + .012, o * 1.12 + .012)), levre, .009, 260, pivot=(x, by, 0)); plaque(m, 'parle', f, colonne(ov(x, by, o, o * 1.12)), GORGE, .0125, 260, 'b', pivot=(x, by, 0)); plaque(m, 'parle', f, colonne(dans2(ov(x, by, o - .008, o * 1.12 - .008), ov(x, by - o * 1.15, o * .8, o * .8))), LANGUE, .017, 120, pivot=(x, by, 0))
        plaque(m, 'dodo', f, colonne(ov(x, by, w * .3, w * .36)), GORGE, .012, 160, 'b')
    c = L_[-1] if isinstance(ec, (int, float)) else L_[0]; m.infos['lr'] = vec((c[0] + r * .55, c[1] - r * 1.0, float(z_devant(yeux, c[0] + r * .55, c[1] - r * 1.0)[0])))
def reperes(m, crane, tout, rt, cou, pente_=.05, dos=None, penche=0, tx=0, cz=0, tz=None):
    """Où vont les accessoires. rt : largeur du crâne sous un chapeau ; cou : hauteur du tour de cou."""
    ys = np.linspace(2.3, .3, 400, dtype=F); r = np.linspace(0, 1.2, 1)
    haut = next(float(y) for y in ys if crane(A([[tx, y, z] for z in np.linspace(-.5, .5, 41)]).reshape(-1, 3)).min() < 0)
    for y in np.arange(haut, haut - .7, -.01):
        k = np.array(contour(lambda P: crane(P + A(tx, 0, 0)), y, n=16)); l = np.hypot(k[:, 0], k[:, 2] - k[:, 2].mean())
        if l.mean() >= rt: break
    m.infos['t'] = vec((tx, y, k[:, 2].mean() if tz is None else tz, rt, haut, penche))
    ye = m.infos['y'][-1][1]; q = np.array(contour(crane, ye, 0, 32)); m.infos['or'] = vec((np.abs(q[:, 0]).max(), ye, haut))
    c = contour(tout, cou, pente_, 48, cz); m.infos['cou'] = c
    yy = np.linspace(cou, cou - .7, 24); m.infos['ve'] = [vec(yy), [0 if np.isnan(q) else round(float(q), 3) for q in z_devant(tout, np.zeros(24), yy)]]
    dy = cou - .12 if dos is None else dos; zd = -float(z_devant(lambda P: tout(P * A(1, 1, -1)), 0, dy)[0]); q = np.array(contour(tout, dy, 0, 32)); m.infos['dos'] = vec((0, dy, zd, np.abs(q[:, 0]).max(), float(z_devant(tout, 0, dy)[0]) - zd))   # le point, la carrure, l'épaisseur
def pied(x, z=.07, rx=.15, ry=.085, rz=.2, y=.07, ouvre=14): return ell((x, y, z), (rx, ry, rz), rot(y=ouvre))
def bec(m, y, z, w, h, l, coul='b', tombe=.0, ouvre=.55, sourit=.28):
    """Un bec dont le bas s'ouvre."""
    sous = lambda P: P[:, 1] - y - sourit * np.clip(np.abs(P[:, 0]) / w, 0, 1) ** 1.6 * w; m.piece('bec', inter(.02, ell((0, y - .01, z), (w, h, l), rot(x=tombe)), lambda P: -sous(P)), coul, 'b', 500, .009)
    bas = inter(.015, ell((0, y, z - .01), (w * .82, h * .62, l * .84)), sous); m.piece('mache', bouge(bas, (0, -y, -(z - l * .3))), coul, 'b', 340, .009, os='mache', pivot=(0, y, z - l * .3)); m.piece('mache', bouge(ell((0, y - .004, z), (w * .55, .012, l * .62)), (0, -y, -(z - l * .3))), LANGUE, tris=140, h=.007, os='mache', pivot=(0, y, z - l * .3)); m.piece('gorge', ell((0, y - .01, z - l * .25), (w * .7, h * .55, l * .4)), GORGE, tris=180, ombre=False); m.infos['ouv'] = ouvre
def bete(hy=1.1, tete=(.56, .47, .47), ventre=.36, fonte=.1, taille=.2, dz=.02): t = ell((0, hy, dz), tete); return t, su(fonte, t, tour([[0, hy - .12], [taille, hy - .18], [ventre * .84, .62], [ventre, .34], [ventre * .84, .1], [0, .05]], .9))
def trait(m, f, pts, r, coul, sorti=0, tris=160, **o): m.piece('trait', tube_peau(f, pts, r, sorti), coul, tris=tris, h=.009, ombre=False, **o)
def cote(m, *a, **o):   # la même chose des deux côtés
    for s in (1, -1): trait(m, a[0], [(x * s, y) for x, y in a[1]], *a[2:], **o)
FAIRE = {}
def sculpture(f): FAIRE[f.__name__.rstrip('_')] = f; return f

# ---------- les personnages
@sculpture
def chat(m):
    tete, k0 = bete(1.1, (.57, .46, .46)); k = su(.1, k0, mir(ell((.27, .97, .18), (.25, .2, .24)))); museau = mir(ell((.082, .955, .42), (.115, .09, .085))); R = rot(z=-20, x=-8); C = (.35, 1.4, -.02)
    o = mir(bouge(tour([[0, .37], [.045, .35], [.12, .2], [.2, 0], [.18, -.1], [0, -.12]], .5), C, R)); m.piece('corps', su(.06, k, o), 'c', tris=4800, h=.013)
    m.piece('oreille', mir(bouge(tour([[0, .27], [.035, .25], [.085, .13], [.125, .01], [0, -.05]], .34), C + (rot(z=-20, x=-8) @ A(0, 0, .078)), R)), 'j', 'd', 400, .01, ombre=False)
    plaque(m, 'ventre', k, colonne(ov(0, .42, .2, .27)), 'e', .01, 700); pt = mir(pied(.17)); m.piece('pieds', pt, 'e', tris=700)
    m.piece('museau', museau, 'e', tris=600, ombre=False); m.piece('truffe', su(.03, mir(ell((.02, 1.022, .5), (.034, .026, .032))), ell((0, 1.0, .502), (.024, .028, .026))), 'j', 'b', 240, .008)
    for dy, a in ((.02, .06), (-.03, -.02)): m.piece('moustaches', mir(ver([[.17, .95 + dy, .47, .009], [.4, .965 + dy + a * .7, .47, .008], [.66, .95 + dy + a, .36, .004]])), BLANC, 'v', 160, .007, ombre=False)
    trait(m, tete, [(0, 1.38), (0, 1.5)], .026, 'd'); cote(m, tete, [(.12, 1.39), (.14, 1.49)], .022, 'd'); cote(m, tete, [(.44, 1.13), (.54, 1.15)], .02, 'd'); cote(m, tete, [(.45, 1.04), (.54, 1.05)], .02, 'd')
    m.piece('queue', ver([[0, 0, 0, .09], [.2, .02, -.1, .09], [.34, .2, -.12, .085], [.32, .42, -.1, .085], [.44, .56, -.08, .075]]), 'c', tris=900, h=.012, os='queue', pivot=(.12, .22, -.24), couches=[('d', lambda P: pas(.4, .46, P[:, 1]))])
    visage(m, su(.03, tete, museau), tete, 1.14, .235, .15, .87, .1, iris='#3E9E45', joues=(.4, .96, .12)); bras(m, .3, .74, .05); reperes(m, tete, k, .33, .7)
@sculpture
def renard(m):
    tete = ell((0, 1.1, 0), (.55, .44, .44)); nez = fut((0, .98, .3), (0, .95, .56), .17, .075); joufflu = mir(fut((.28, .98, .1), (.55, .93, .04), .2, .06)); k = su(.12, bete(1.1, (.55, .44, .44), .33)[1], nez, joufflu); R = rot(z=-16, x=-6); C = (.33, 1.42, -.03)
    po = lambda P: pas(.18, .3, P[:, 1]); m.piece('corps', su(.05, k, mir(bouge(tour([[0, .46], [.04, .43], [.13, .22], [.2, 0], [.18, -.1], [0, -.12]], .5), C, R))), 'c', tris=4800, h=.013, couches=[('n', lambda P: pas(1.66, 1.74, P[:, 1]))])
    m.piece('oreille', mir(bouge(tour([[0, .32], [.03, .3], [.085, .14], [.12, 0], [0, -.05]], .34), C + (R @ A(0, 0, .076)), R)), 'e', 'd', 400, .01, ombre=False)
    J = poly2(lisse([[0, 1.02, 0], [.1, 1.05, 0], [.24, 1.02, 0], [.42, 1.0, 0], [.62, .93, 0], [.4, .78, 0], [.0, .72, 0], [-.4, .78, 0], [-.62, .93, 0], [-.42, 1.0, 0], [-.24, 1.02, 0], [-.1, 1.05, 0], [0, 1.02, 0]], 60)[:-1, :2]); plaque(m, 'joues', k, colonne(J), 'e', .008, 1500)
    m.piece('truffe', ell((0, .985, .62), (.058, .045, .045)), 'n', 'b', 240, .008); plaque(m, 'ventre', k, colonne(ov(0, .45, .17, .26)), 'e', .01, 600); m.piece('pieds', mir(pied(.16)), 'n', tris=700)
    m.piece('queue', ver([[0, 0, 0, .07], [.22, -.02, -.1, .15], [.44, .16, -.14, .19], [.5, .42, -.12, .16], [.42, .66, -.1, .03]]), 'c', tris=1300, os='queue', pivot=(.12, .24, -.22), couches=[('e', lambda P: pas(.4, .45, P[:, 1] + .03 * np.sin(P[:, 0] * 40)))])
    visage(m, k, tete, 1.17, .22, .14, .845, .1, iris='#B5651D', joues=(.4, 1.0, .11, k)); bras(m, .28, .72, .05, gant='n'); reperes(m, tete, k, .33, .69)
@sculpture
def panda(m):
    tete, k = bete(1.09, (.6, .49, .47), .42, dz=0); k = su(.1, k, ell((0, .95, .33), (.2, .14, .16)))
    m.piece('corps', k, 'c', tris=4200, h=.014); m.piece('oreilles', mir(ote(.04, ell((.43, 1.47, -.03), (.18, .18, .11)), ell((.44, 1.47, .1), (.1, .1, .06)))), 'n', 'd', tris=900); band = inter(.03, gonfle(k, .012), lambda P: np.abs(P[:, 1] - .68 - .1 * P[:, 0] ** 2) - .115); m.piece('gilet', inter(.02, band, lambda P: -(k(P) + .04)), 'n', tris=1500, dans=k, ombre=False)
    for s in (1, -1): plaque(m, 'cernes', tete, colonne(ov(s * .245, 1.1, .165, .205, s * -.5)), 'n', .01, 500)
    m.piece('truffe', ell((0, 1.0, .485), (.06, .04, .035)), 'n', 'b', 240, .008); m.piece('pieds', mir(pied(.21, .1, .17, .1, .2, .085)), 'n', tris=800); m.piece('coussinets', mir(un(ell((.235, .09, .29), (.075, .055, .03)), *[ell((.235 + d, .155 - abs(d) * .3, .275), (.024, .022, .02)) for d in (-.07, 0, .07)])), 'j', tris=500, h=.008, ombre=False)
    visage(m, k, tete, 1.12, .235, .125, .885, .1, iris='#6B4226', joues=(.44, .95, .12), paup='n'); m.fard; bras(m, .35, .7, .06, r=.12, r1=.1, main=1.15, coul='n'); reperes(m, tete, k, .36, .69)
@sculpture
def licorne(m):
    tete, k0 = bete(1.12, (.5, .46, .45), .34); mu = ell((0, .95, .3), (.3, .19, .23)); k = su(.1, k0, mu); R = rot(z=-22)
    m.piece('corps', su(.05, k, mir(bouge(tour([[0, .3], [.04, .27], [.09, .12], [.09, 0], [0, -.08]], .55), (.33, 1.48, -.04), R))), 'c', tris=4400, h=.013); m.piece('oreille', mir(bouge(tour([[0, .22], [.025, .2], [.05, .09], [.05, 0], [0, -.03]], .4), A(.33, 1.48, -.04) + R @ A(0, 0, .05), R)), 'j', 'd', 300, .01, ombre=False)
    plaque(m, 'museau', k, colonne(ov(0, .93, .3, .175)), 'j', .009, 900); m.piece('naseaux', mir(ell((.11, .985, .515), (.022, .03, .02))), 'd', tris=140, h=.007, ombre=False)
    def corne(P): a = np.arctan2(P[:, 0], P[:, 2]); q = np.clip(P[:, 1] / .46, 0, 1); return (np.hypot(P[:, 0], P[:, 2]) - (.085 * (1 - q) + .012) * (1 + .13 * np.sin(a + P[:, 1] * 42))) * .75
    m.piece('corne', bouge(inter(.02, corne, lambda P: np.maximum(-P[:, 1] - .04, P[:, 1] - .46)), (0, 1.5, .16), rot(x=14)), 'a', 'b', 900, .009, cache='h')
    cr = ['r1', 'r2', 'r3', 'r4', 'r5']
    for i, c in enumerate(cr): u = i / 4; m.piece('criniere', ver([[-.06 + u * .02, 1.58 - u * .03, .1 - u * .16, .075], [-.32 - u * .02, 1.52 - u * .06, .16 - u * .2, .085], [-.52 + u * .02, 1.28 - u * .08, .12 - u * .2, .085], [-.5 - .03 * np.sin(i * 2), 1.02 - u * .12, .08 - u * .22, .075], [-.6 + .06 * u, .82 - u * .16, .06 - u * .2, .025]]), c, tris=420, h=.013)
    for i, c in enumerate(cr[:4]): m.piece('criniere', ver([[.02 + i * .05, 1.6, .16 - i * .1, .05], [.16 + i * .03, 1.6 - i * .02, .26 - i * .1, .06], [.27 + i * .03, 1.47, .3 - i * .1, .02]]), c, tris=220, h=.012, cache='h'); m.piece('queue', ver([[0, 0, -.02, .05], [.2, .06 + i * .05, -.12 - i * .03, .07], [.36 + i * .03, -.08 + i * .07, -.12 - i * .04, .065], [.52 - i * .02, -.1 + i * .1, -.1, .02]]), c, tris=300, h=.013, os='queue', pivot=(.12, .34, -.24))
    m.piece('sabots', mir(tour([[0, .13], [.12, .125], [.15, .02], [0, 0]], 1.05, (.17, 0, .06))), 'a', 'b', 500); visage(m, k, tete, 1.2, .23, .145, .9, .12, iris='#8E4FD0', joues=(.38, 1.03, .11)); bras(m, .29, .74, .05, doigts=False, gant='a'); reperes(m, tete, k, .3, .7)
@sculpture
def grenouille(m):
    tete = su(.12, ell((0, 1.02, .02), (.6, .4, .44)), mir(ell((.3, 1.36, .08), (.2, .21, .2)))); corps = tour([[0, .85], [.24, .78], [.36, .55], [.42, .3], [.34, .08], [0, .04]], .92); k = su(.1, tete, corps, mir(ell((.34, .22, .05), (.2, .2, .22))))
    m.piece('corps', k, 'c', tris=4600, h=.014, couches=[('e', lambda P: (1 - pas(.78, .92, P[:, 1])) * pas(.1, .3, P[:, 2]) * (P[:, 1] > .66) * .9), ('d', lambda P: np.maximum.reduce([1 - pas(r * .7, r, np.linalg.norm(P - A(x, y, z), axis=1)) for x, y, z, r in ((.0, 1.4, .0, .12), (.5, 1.2, -.05, .1), (-.52, 1.16, -.06, .12), (.42, .55, -.05, .1), (-.42, .5, -.08, .11))]))])
    plaque(m, 'ventre', k, colonne(ov(0, .43, .25, .33)), 'e', .009, 700); m.piece('narines', mir(ell((.05, 1.13, .445), (.016, .02, .015))), 'd', tris=100, h=.007, ombre=False)
    m.piece('pieds', mir(su(.04, *[fut((.22, .05, .08), (x, .045, z), .06, .035) for x, z in ((.18, .33), (.3, .33), (.41, .25))], *[boule(x, .05, z, .052) for x, z in ((.18, .34), (.3, .345), (.42, .26))])), 'c', tris=1000, h=.012)
    visage(m, tete, tete, 1.4, .3, .165, .93, .24, iris='#D99A12', joues=(.43, 1.02, .11), dents=False, forme=(.95, 1.0, .75), avant=.55); bras(m, .34, .66, .06, r=.085, r1=.065, leve=2.4); reperes(m, ell((0, 1.02, .02), (.6, .4, .44)), k, .3, .72, .05); m.infos['t'][1] = 1.41
@sculpture
def requin(m):
    k0 = tour([[0, 1.72], [.1, 1.66], [.3, 1.44], [.48, 1.12], [.5, .82], [.45, .45], [.33, .16], [0, .08]], .88); nez = ell((0, 1.36, .2), (.3, .2, .34), rot(x=-24)); k = su(.14, k0, nez)
    m.piece('corps', k, 'c', tris=4400, h=.014); W = poly2(lisse([[0, 1.18, 0], [.2, 1.2, 0], [.4, 1.12, 0], [.55, .96, 0], [.5, .6, 0], [.36, .2, 0], [0, .1, 0], [-.36, .2, 0], [-.5, .6, 0], [-.55, .96, 0], [-.4, 1.12, 0], [-.2, 1.2, 0], [0, 1.18, 0]], 72)[:-1, :2]); plaque(m, 'ventre', k, colonne(W), 'e', .009, 2200, h=.011)
    m.piece('aileron', bouge(galette([(-.18, 0), (.1, 0), (.12, .16), (.2, .4), (.02, .3), (-.12, .14)], .09, r=.04), (0, 1.42, -.3), rot(y=90, x=0)), 'c', tris=600); m.piece('queue', un(bouge(galette([(0, -.06), (.2, .0), (.42, .3), (.3, .32), (.16, .16), (0, .1)], .1, r=.045), (0, 0, 0)), bouge(galette([(0, .06), (.2, 0), (.36, -.16), (.26, -.18), (.12, -.1), (0, -.08)], .1, r=.045), (0, 0, 0))), 'c', tris=700, os='queue', pivot=(.26, .32, -.26))
    for y in (.93, .85, .77): cote(m, k, [(.41, y + .035), (.435, y), (.41, y - .035)], .012, 'd')
    m.piece('narines', mir(ell((.08, 1.35, .53), (.02, .014, .02))), 'd', tris=100, h=.007, ombre=False); m.piece('pieds', mir(pied(.18, .08)), 'c', tris=600)
    visage(m, k, k, 1.3, .3, .125, .96, .22, iris='#2C6E9B', crocs=7, joues=(.42, 1.12, .1), avant=.6); m.piece('crocs', un(*[bouge(tour([[0, .0], [.034, .0], [0, -.06]], .5, vif=True), (x, .905 + .9 * x * x, float(z_devant(k, x, .9 + x * x)[0]) + .012)) for x in (-.13, .13)]), BLANC, 'b', 160, .007, ombre=False)
    ail = su(.03, galette([(-.09, .04), (.09, .04), (.12, -.16), (.06, -.42), (-.02, -.46), (-.1, -.22)], .1, r=.045)); m.piece('bras', ail, 'c', tris=700, os='bras'); m.infos.update(b=[.43, .82, .06], lv=2.3, br=.55, mn=[.02, -.38, .03]); reperes(m, k0, k, .27, .7, dos=.85); m.infos['t'][2] = -.02
@sculpture
def burger(m):
    haut = inter(.09, ell((0, .98, 0), (.66, .62, .6)), lambda P: .98 - P[:, 1]); bas = inter(.08, ell((0, .42, 0), (.62, .3, .56)), lambda P: P[:, 1] - .42)
    m.piece('pain', haut, 'c', tris=2600, couches=[('d', lambda P: pas(1.15, 1.6, P[:, 1]) * .75), ('e', lambda P: 1 - pas(.99, 1.05, P[:, 1]))]); m.piece('pain', bas, 'c', tris=1200, couches=[('e', lambda P: pas(.38, .42, P[:, 1]))])
    def feuille(P): a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2] * 1.09); y = P[:, 1] - .925 - .045 * np.sin(a * 11) * pas(.4, .66, r); return np.maximum(np.maximum(r - .7 - .02 * np.sin(a * 23), .2 - r), np.abs(y) - .022) * .55
    m.piece('salade', feuille, 's', tris=2600, h=.013); m.piece('tomate', inter(.03, tour([[0, .9], [.6, .9], [.64, .86], [.6, .82], [0, .82]], .92, vif=True), lambda P: np.abs(P[:, 1] - .86) - .04), 't', 'b', 900)
    def fro(P): d = np.abs(P[:, [0, 2]] @ A([.7071, .7071], [-.7071, .7071]).T); y = P[:, 1]; b = np.maximum(d[:, 0], d[:, 1]) - .54; r = np.hypot(P[:, 0], P[:, 2]); pl = .8 - np.maximum(0, r - .58) * 1.0; return np.maximum(b, np.abs(y - pl) - .024) * .65 - .008
    m.piece('fromage', fro, 'a', tris=1400, h=.013); st = lambda P: tour([[0, .76], [.58, .76], [.66, .66], [.66, .54], [.58, .45], [0, .45]], .92)(P) - .012 * bruit(P, 14, 2); m.piece('steak', st, 'v', 'd', 1800, .014)
    g = np.random.default_rng(4); pts = []
    while len(pts) < 26:
        a, h = g.uniform(0, 6.28), g.uniform(.3, .97); r = np.sqrt(1 - h * h); p = A(.66 * r * np.sin(a), .98 + .62 * h, .6 * r * np.cos(a))
        if (p[2] > .2 and p[1] < 1.42 and abs(p[0]) < .5) or any(np.linalg.norm(p - q) < .15 for q in pts): continue
        pts.append(p)
    def grain(p, s):
        n = pente(haut, p[None])[0]; u = np.cross(n, A(0, 1, .01)); u /= np.linalg.norm(u); v = np.cross(n, u); c, q = np.cos(s), np.sin(s); return ell(p, (.026, .042, .016), np.stack([u * c + v * q, -u * q + v * c, n], 1).astype(F))
    m.piece('sesame', un(*[grain(p, i) for i, p in enumerate(pts)]), 'g', tris=1900, h=.009, ombre=False); m.piece('pieds', mir(un(pied(.2, .08, .15, .085, .2), fut((.2, .22, 0), (.2, .08, .02), .075))), 'v', tris=800)
    visage(m, haut, haut, 1.27, .24, .14, 1.11, .13, iris='#5A3216', joues=(.42, 1.14, .11)); bras(m, .62, .62, .05, .24, .085, .072, coul='v', leve=2.55); reperes(m, haut, un(haut, bas, st), .4, .6, 0, dos=.6); m.infos['tc'] = .2
@sculpture
def avocat(m):
    k = tour([[0, 1.7], [.17, 1.65], [.31, 1.44], [.38, 1.16], [.5, .82], [.57, .5], [.46, .18], [.2, .06], [0, .05]], .72); P2 = lambda e, dy=0: colonne(poly2([(x * s, y) for s in (1, -1) for x, y in (lambda L_: L_ if s == 1 else L_[::-1])([(float(a), float(b)) for a, b in lisse([[0, 1.7 - e], [.17 - e * .55, 1.65 - e * .95], [.31 - e, 1.44 - e * .5], [.38 - e, 1.16], [.5 - e, .82], [.57 - e, .5], [.46 - e, .18 + e * .5], [.2, .06 + e], [0, .05 + e]] if 0 else [[*p, 0] for p in [[0, 1.7 - e], [.17 - e * .55, 1.65 - e * .95], [.31 - e, 1.44 - e * .5], [.38 - e, 1.16], [.5 - e, .82], [.57 - e, .5], [.46 - e, .18 + e * .5], [.2, .06 + e], [0, .05 + e]]], 40)[:, :2]])]))
    face = inter(.05, k, lambda P: P[:, 2] - .2); m.piece('peau', lambda P: face(P) - .008 * bruit(P, 22, 5) * (P[:, 2] < .17), 'c', tris=3200, h=.014); a, b = P2(.055), P2(.12); chair = lambda P: np.maximum(np.abs(P[:, 2] - .185) - .04, a(P)) ; m.piece('chair', inter(.03, a, lambda P: np.abs(P[:, 2] - .18) - .045), 's', tris=1400); m.piece('coeur', inter(.03, b, lambda P: np.abs(P[:, 2] - .185) - .055), 'e', tris=1400, couches=[('s', lambda P: pas(.3, .0, np.abs(b(P))) * 0)])
    devant = lambda P: P[:, 2] - .24; f = inter(.03, b, lambda P: np.abs(P[:, 2] - .18) - .06); m.piece('noyau', ell((0, .5, .22), (.27, .28, .22)), 'a', 'b', 1300, couches=[('n', lambda P: pas(.45, .24, P[:, 1]) * .5)]); m.piece('pieds', mir(un(pied(.2, .06, .14, .08, .18), fut((.2, .2, 0), (.2, .06, .02), .07))), 'c', tris=700)
    visage(m, f, f, 1.24, .155, .125, 1.0, .1, iris='#5B7F22', paup='s', joues=(.255, 1.06, .085), avant=.2); bras(m, .46, .82, .02, .27, .085, .07, leve=2.35); reperes(m, k, k, .23, .82, 0, dos=.85); m.infos['t'][2] = .02
@sculpture
def alien(m):
    tete = su(.1, ell((0, 1.2, 0), (.6, .4, .43)), ell((0, .98, .06), (.34, .24, .3))); corps = tour([[0, .86], [.14, .8], [.22, .6], [.31, .34], [.27, .12], [0, .06]], .92); k = su(.08, tete, corps); m.piece('corps', k, 'c', tris=3800, h=.014, couches=[('d', lambda P: np.maximum.reduce([1 - pas(r * .75, r, np.linalg.norm(P - A(x, y, z), axis=1)) for x, y, z, r in ((.42, 1.4, .1, .07), (.52, 1.3, .08, .05), (-.46, 1.38, .08, .08), (-.32, 1.52, .06, .05), (.28, 1.53, .1, .045))]))])
    comb = inter(.02, gonfle(corps, .022), lambda P: P[:, 1] - .68); m.piece('combi', comb, 'a', 'm', 1500, dans=corps); m.piece('col', tore((0, .69, 0), .2, .035, None, (1, .92)), 'o', tris=500); m.piece('insigne', un(ell((0, .48, .275), (.085, .085, .03))), 'o', 'l', 260); m.piece('ceinture', inter(.01, gonfle(corps, .035), lambda P: np.abs(P[:, 1] - .3) - .035), 'n', tris=600)
    for s in (1, -1): m.piece('antennes', un(ver([[0, 0, 0, .03], [s * .06, .16, 0, .022], [s * .16, .27, .02, .02]]), boule(s * .17, .3, .02, .062)), 'c', tris=460, h=.012, os='tige', pivot=(s * .3, 1.5, 0), cache='h', couches=[('o', lambda P: pas(.235, .25, P[:, 1]))])
    m.piece('pieds', mir(pied(.15, .06, .13, .085, .18)), 'o', tris=600); visage(m, tete, tete, 1.24, [(0, 1.39, .155), (.29, 1.17, .165)], .15, .94, .12, iris='#7A35D9', dents=False, joues=(.42, 1.02, .09), avant=.55); m.infos['lr'][0] = .36; bras(m, .24, .66, .03, .28, .07, .055, .9, leve=2.35, coul='c'); reperes(m, ell((0, 1.2, 0), (.6, .4, .43)), k, .3, .72, 0); m.infos['lun'] = 1
@sculpture
def hibou(m):
    k = tour([[0, 1.62], [.3, 1.58], [.52, 1.34], [.56, 1.0], [.57, .62], [.44, .22], [0, .1]], .86); ai = mir(bouge(tour([[0, .3], [.03, .27], [.1, .1], [.13, -.05], [0, -.1]], .55), (.38, 1.54, .04), rot(z=-34))); m.piece('corps', su(.07, k, ai), 'c', tris=4200, h=.014)
    D = lambda u, v: np.minimum(ov(.215, 1.22, .27, .28)(u, v), ov(-.215, 1.22, .27, .28)(u, v)); plaque(m, 'masque', k, colonne(D), 'e', .014, 1200)
    for s in (1, -1):
        for i in range(14): a = i / 14 * 6.283; c, q = np.cos(a), np.sin(a); trait(m, k, [(s * .215 + c * .19, 1.22 + q * .2), (s * .215 + c * .245, 1.22 + q * .255)], .008, 'f', .012, 50)
    plaque(m, 'ventre', k, colonne(ov(0, .52, .33, .36)), 'e', .009, 900)
    for j, y in enumerate((.74, .6, .46, .32)):
        for i in range(-2, 3): x = (i + (j % 2) * .5) * .13; (abs(x) < .3 - (j == 3) * .1) and trait(m, k, [(x - .045, y + .03), (x, y - .02), (x + .045, y + .03)], .013, 'c', .008, 70)
    bec(m, 1.09, .5, .075, .09, .11, 'a'); m.piece('serres', mir(un(*[ell((.18 + d, .06, .22 - abs(d) * .3), (.05, .05, .1)) for d in (-.085, 0, .085)])), 'a', 'b', 700)
    visage(m, k, k, 1.24, .215, .17, 1.05, .1, iris='#F0A81C', bouche=False, avant=.2, forme=(.95, 1, .5)); al = su(.03, *[ell((dx, y, 0), (.13 - i * .012, .17, .07)) for i, (dx, y) in enumerate(((0, -.1), (.02, -.26), (.0, -.4)))], *[fut((x, -.36, 0), (x * 1.1, -.53, 0), .045, .03) for x in (-.07, 0, .07)]); m.piece('bras', al, 'd', tris=900, os='bras'); m.infos.update(b=[.52, 1.0, .02], lv=2.25, br=.18, mn=[0, -.46, .04]); reperes(m, k, k, .38, .86, .02, dos=.95)
@sculpture
def abeille(m):
    tete = ell((0, 1.14, .04), (.52, .45, .44)); corps = tour([[0, .9], [.2, .85], [.36, .66], [.42, .44], [.32, .2], [.1, .08], [0, .06]], .95); k = su(.04, tete, corps); m.piece('corps', tete, 'c', 'd', 2400, .014); m.piece('corps', corps, 'c', 'd', 2000, .014)
    for y, e in ((.6, .06), (.4, .06), (.21, .05)): m.piece('rayures', inter(.012, gonfle(corps, .012), lambda P, y=y, e=e: np.abs(P[:, 1] - y) - e), 'n', 'd', 900, .012, dans=corps, ombre=False)
    m.piece('dard', tour([[0, .12], [.04, .1], [0, -.06]], 1, (0, .16, -.36), rot(x=-60)), 'n', 'b', 200); al = lambda R, s, c: bouge(ell((0, 0, 0), (.27 * s, .4 * s, .03)), c, R)
    for s in (1, -1): m.piece('ailes', un(bouge(ell((0, 0, 0), (.22, .38, .028)), (s * .34, .3, 0), rot(z=-s * 48)), bouge(ell((0, 0, 0), (.15, .26, .025)), (s * .3, -.02, -.02), rot(z=-s * 98))), '#DDF3FF', 't', 600, .013, os='aile', pivot=(0, .78, -.36), ombre=False)
    for s in (1, -1): m.piece('antennes', un(ver([[0, 0, 0, .02], [s * .03, .15, .04, .017], [s * .13, .25, .07, .017]]), boule(s * .15, .26, .075, .05)), 'n', 'v', 300, .011, os='tige', pivot=(s * .18, 1.55, .1), cache='h')
    m.piece('pieds', mir(un(pied(.15, .06, .12, .08, .17), fut((.15, .2, 0), (.15, .07, .02), .06))), 'n', tris=600); visage(m, tete, tete, 1.17, .22, .15, .94, .13, iris='#5A3216', joues=(.37, 1.0, .12)); bras(m, .34, .72, .06, .26, .07, .06, .95, coul='n', leve=2.35); reperes(m, tete, k, .33, .76)
@sculpture
def yeti(m):
    tete0, k0 = bete(1.12, (.58, .52, .48), .47, .16); fo = lambda P: np.arctan2(P[:, 0], P[:, 2])
    def poil(P): a = fo(P); u = P[:, 1] * 9 + .55 * np.sin(a * 5); i = np.floor(u); w = u - i; return .042 * (1 - w) * np.abs(np.sin(a * 9 + i * 1.57)) ** .6
    fn = lambda u, v: np.minimum(ov(0, 1.1, .36, .25)(u, v), ov(0, 1.22, .3, .2)(u, v)); lisse_ = lambda P: pas(.02, .1, fn(P[:, 0], P[:, 1]) + 9 * (P[:, 2] < 0)); k = lambda P: (k0(P) - poil(P) * lisse_(P)) * .8; m.piece('poils', k, 'c', 'd', 7600, .012, couches=[('d', lambda P: (1 - poil(P) / .042) * .45 * lisse_(P) + pas(.6, .1, P[:, 1]) * .25)])
    plaque(m, 'face', k0, colonne(fn), 'e', .012, 1300); m.piece('cornes', mir(ver([[.34, 1.5, .02, .085], [.47, 1.6, .03, .065], [.5, 1.74, .05, .02]])), 'a', 'b', 600); m.piece('truffe', ell((0, 1.06, .49), (.06, .042, .04)), 'n', 'b', 220, .008)
    m.piece('pieds', mir(su(.03, pied(.22, .1, .2, .1, .24, .09, 12), *[boule(.255 + d, .07, .31 - abs(d) * .4, .055) for d in (-.1, 0, .1)])), 'e', tris=1100)
    visage(m, k0, k0, 1.23, .185, .125, .96, .16, iris='#2F7FD1', paup='e', joues=(.3, 1.05, .09)); [m.piece('crocs', mir(bouge(tour([[0, .07], [.026, .0], [0, -.01]], .7, vif=True), (.09, .925, float(z_devant(k0, .09, .94)[0]) + .014))), BLANC, 'b', 160, .007, ombre=False)]
    b = su(.05, fut((0, 0, 0), (0, -.3, 0), .13, .125)); m.piece('bras', lambda P: (b(P) - .03 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 4 + np.floor(P[:, 1] * 11) * 1.57)) * (1 - (P[:, 1] * 11 - np.floor(P[:, 1] * 11)))) * .8, 'c', 'd', 1100, .013, os='bras'); m.piece('main', su(.035, ell((0, -.42, 0), (.115, .1, .085)), *[fut((d * .7, -.45, 0), (d, -.54, .01), .046, .04) for d in (-.07, 0, .07)], fut((-.06, -.4, .03), (-.12, -.42, .08), .045, .038)), 'e', tris=700, os='bras'); m.infos.update(b=[.42, .72, .05], lv=2.3, br=.4, mn=[0, -.47, .03]); reperes(m, tete0, k0, .34, .68)
@sculpture
def lama(m):
    tete = su(.1, ell((0, 1.36, .02), (.33, .31, .31)), ell((0, 1.26, .27), (.19, .15, .2))); cou = fut((0, 1.25, -.04), (0, .7, 0), .2, .27); corps = ell((0, .48, -.02), (.42, .37, .4)); lain = lambda f, e=.045, q=8.5: (lambda P: (f(P) - e * np.abs(np.sin(P[:, 0] * q + 1) * np.sin(P[:, 1] * q) * np.sin(P[:, 2] * q + .6)) ** .7) * .75)
    bk = su(.12, cou, corps); m.piece('laine', lain(bk), 'c', 'd', 4600, .013, couches=[('d', lambda P: np.clip(bk(P) / -.045 + 1, 0, 1) * .35 * 0 + pas(.55, .12, P[:, 1]) * .35)]); m.piece('tete', su(.05, tete, mir(bouge(tour([[0, .34], [.035, .3], [.07, .12], [.05, 0], [0, -.04]], .55), (.2, 1.58, -.04), rot(z=-16)))), 'e', tris=2600, h=.012)
    m.piece('oreille', mir(bouge(tour([[0, .26], [.02, .23], [.04, .1], [.03, 0], [0, -.02]], .4), A(.2, 1.58, -.04) + rot(z=-16) @ A(0, 0, .035), rot(z=-16))), 'j', 'd', 240, .009, ombre=False); m.piece('houppe', lain(su(.04, ell((0, 1.64, .06), (.2, .12, .17)), ell((0, 1.6, .2), (.13, .09, .1))), .04, 13), 'c', 'd', 1200, .012, cache='h')
    m.piece('truffe', su(.02, ell((0, 1.31, .455), (.05, .03, .03)), ell((0, 1.285, .465), (.018, .03, .02))), 'n', 'b', 200, .008); sang = inter(.015, gonfle(corps, .06), lambda P: np.abs(P[:, 0]) * 0 + np.maximum(P[:, 2] - .12 - .0 * P[:, 1], .3 - P[:, 1])); 
    m.piece('sabots', mir(un(fut((.17, .2, .04), (.17, .1, .05), .1, .1), tour([[0, .12], [.11, .11], [.13, .01], [0, 0]], 1.05, (.17, 0, .06)))), 'n', tris=700)
    col = tore((0, .93, -.02), .245, .034, rot(x=8)); m.piece('collier', col, 'a', 'd', 700, cache='c'); [m.piece('pompons', boule(np.sin(a) * .27, .89 - .03 * np.cos(a), np.cos(a) * .27 - .01, .06), c, 'd', 220, .012, cache='c') for a, c in ((-.9, '#FFC61A'), (-.3, '#2BC4D6'), (.3, '#FF5FA2'), (.9, '#59C96B'))]
    visage(m, tete, tete, 1.43, .165, .115, 1.205, .085, iris='#5A3216', joues=(.23, 1.3, .07), repos=.4, avant=.5); bras(m, .31, .66, .08, .24, .1, .085, 1, doigts=False, gant='n', leve=2.4); reperes(m, tete, bk, .24, .95, .03, dos=.75)
@sculpture
def cornichon(m):
    k0 = tour([[0, 1.72], [.2, 1.67], [.34, 1.45], [.38, 1.1], [.4, .7], [.36, .35], [.22, .14], [0, .1]], .92); courbe = lambda P: P - np.stack([.07 * np.cos((P[:, 1] - .3) * 2.4) - .02, 0 * P[:, 0], 0 * P[:, 0]], 1); k1 = lambda P: k0(courbe(P)) * .95; g = np.random.default_rng(8); bs = []
    while len(bs) < 46:
        a, y = g.uniform(0, 6.283), g.uniform(.24, 1.62); d = A(np.sin(a), 0, np.cos(a))
        if np.cos(a) > .25 and .84 < y < 1.42: continue
        o = np.linspace(.7, 0, 200)[:, None] * d + A(.07 * np.cos((y - .3) * 2.4) - .02, y, 0); w = k1(o.astype(F)); i = np.argmax(w < 0); p = o[i]
        if any(np.linalg.norm(p - q[0]) < .15 for q in bs): continue
        bs.append((p, g.uniform(.03, .052)))
    k = su(.045, k1, *[boule(*p, r) for p, r in bs]); m.piece('corps', k, 'c', tris=5200, h=.013, couches=[('e', lambda P: np.maximum(0, np.sin(np.arctan2(P[:, 0], P[:, 2]) * 6)) ** 2 * .5 * pas(1.72, 1.5, P[:, 1])), ('d', lambda P: np.maximum(pas(1.5, 1.72, P[:, 1]) * .8, pas(.35, .1, P[:, 1]) * .6))])
    m.piece('tige', su(.03, ver([[.02, 1.68, 0, .06], [.0, 1.78, 0, .042], [.09, 1.87, .01, .05]]), tour([[0, .03], [.11, .0], [.08, -.03], [0, -.04]], 1, (.02, 1.7, 0))), 'd', tris=500, cache='h'); m.piece('pieds', mir(un(pied(.17, .07), fut((.16, .24, 0), (.17, .08, .02), .08))), 'c', tris=700)
    visage(m, k1, k1, 1.24, .165, .135, .98, .12, x=.0, iris='#4C7A1E', joues=(.28, 1.04, .09)); bras(m, .37, .82, .04, .27, .085, .07, leve=2.4); reperes(m, k1, k1, .28, .78, 0, dos=.9); m.infos['t'][0] = -.02
@sculpture
def poulpe(m):
    tete = su(.12, ell((0, 1.16, 0), (.58, .52, .5)), tour([[0, .9], [.4, .8], [.36, .5], [.3, .36], [0, .3]], .95)); tn, vt = [], []
    for i in range(8):
        a = -np.pi + (i + .5) * np.pi / 4; s, c = np.sin(a), np.cos(a); q = 1.08 if c > 0 else .98; b = 1 if s > 0 else -1; P_ = [[s * .2, .52, c * .2, .14], [s * .42 * q, .28, c * .4 * q, .125], [s * .62 * q, .1, c * .56 * q, .1], [s * .84 * q, .1, c * .72 * q, .08], [s * .92 * q, .24, c * .76 * q, .062], [s * .8 * q, .29, c * .68 * q, .045]]; tn.append(ver(P_, 22)); C = lisse(P_, 22)
        for w in (9, 11, 13, 15): p = C[w]; vt.append((p, a))
    k = su(.07, tete, *tn); m.piece('corps', k, 'c', tris=7800, h=.015, couches=[('d', lambda P: pas(.55, .15, P[:, 1]) * .35), ('e', lambda P: np.maximum.reduce([1 - pas(r * .8, r, np.linalg.norm(P - A(x, y, z), axis=1)) for x, y, z, r in ((.36, 1.52, .18, .08), (.48, 1.4, .16, .055), (.27, 1.6, .14, .045), (-.42, 1.48, .14, .075), (-.52, 1.34, .12, .05))]))])
    m.piece('ventouses', un(*[bouge(ote(.01, ell((0, 0, 0), (.04, .04, .025)), boule(0, 0, .03, .02)), (p[0] + np.sin(a) * p[3] * .55, p[1] + p[3] * .62 + .004, p[2] + np.cos(a) * p[3] * .75), rot(x=-28, y=np.degrees(a))) for p, a in vt if np.cos(a) > 0]), 'e', tris=1500, h=.009, ombre=False)
    visage(m, tete, tete, 1.18, .235, .16, .92, .14, iris='#C23B8F', joues=(.41, 1.0, .12), dents=False); m.piece('bras', su(.02, ver([[0, 0, 0, .1], [.02, -.18, .02, .088], [0, -.36, .04, .07], [.08, -.48, .06, .052], [.17, -.43, .07, .035]])), 'c', tris=800, os='bras'); m.infos.update(b=[.43, .74, .1], lv=2.3, br=.7, mn=[.03, -.4, .07]); reperes(m, ell((0, 1.16, 0), (.58, .52, .5)), tete, .34, .68, .02)
@sculpture
def mamie(m):
    tete = ell((0, 1.1, .06), (.44, .42, .4)); chev = ell((0, 1.2, -.08), (.5, .47, .42)); robe = tour([[0, .84], [.15, .8], [.25, .62], [.33, .36], [.44, .12], [.42, .07], [0, .06]], .9); maille = lambda P: robe(P) - .008 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 26) * np.sin(P[:, 1] * 60) * (P[:, 1] > .3)
    m.piece('robe', robe, 'c', tris=2000, couches=[('d', lambda P: pas(.4, .1, P[:, 1]) * .5)]); m.piece('ourlet', lambda P: tore((0, .11, 0), .435, .03, None, (1, .9))(P) - .012 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 22), 'e', tris=1100, h=.013)
    m.piece('pois', un(*[ell((x, y, float(z_devant(robe, x, y)[0])), (.028, .028, .012)) for x, y in ((-.13, .42), (.13, .42), (0, .32), (-.24, .28), (.24, .28), (-.12, .22), (.12, .22), (0, .52))]), 'e', tris=500, h=.008, ombre=False)
    m.piece('visage', su(.05, tete, mir(ell((.43, 1.06, .02), (.07, .1, .05))), fut((0, .86, 0), (0, .74, 0), .13)), 'p', tris=2400); bou = [boule(np.sin(a) * .47, 1.2 + np.cos(a) * .40, .13 - .06 * abs(np.sin(a)), .125) for a in np.linspace(-1.65, 1.65, 11)]; dess = lambda P: su(.05, chev, *bou)(P)
    m.piece('cheveux', ote(.03, dess, ell((0, 1.05, .3), (.42, .42, .34))), 'h', 'd', 4200, .014, couches=[('i', lambda P: np.clip(np.sin(P[:, 0] * 34 + P[:, 1] * 20) * .5 + .1, 0, 1) * .5)]); m.piece('chignon', lambda P: ell((0, 1.7, -.12), (.23, .2, .21))(P) - .01 * np.sin(np.arctan2(P[:, 0], P[:, 1] - 1.7) * 3 + np.hypot(P[:, 0], P[:, 1] - 1.7) * 40), 'h', 'd', 900, .014, cache='h'); m.piece('ruban', tore((0, 1.58, -.1), .15, .03, rot(x=-8)), 'c', 'b', 400, .012, cache='h')
    m.piece('perles', un(*[boule(np.sin(a) * .2, .735 - .075 * np.cos(a), np.cos(a) * .2 + .01, .032) for a in np.linspace(-1.7, 1.7, 13)]), '#FFF8EC', 'b', 1200, .01, cache='c'); m.piece('nez', ell((0, 1.03, .455), (.05, .045, .045)), 'p', tris=240, h=.01, couches=[('#FF6F8E', lambda P: P[:, 1] * 0 + .3)])
    v = un(*[tore((s * .19, 1.12, .455), .158, .017, rot(x=90) @ rot(z=s * 6)) for s in (1, -1)], ver([[-.045, 1.13, .47, .014], [0, 1.15, .48, .014], [.045, 1.13, .47, .014]]), mir(fut((.35, 1.14, .43), (.44, 1.12, .1), .014))); m.piece('lunettes', v, 'l', 'b', 1300, .009, cache='l', ombre=False)
    m.piece('pieds', mir(pied(.17, .13, .13, .075, .17, .06)), 'd', tris=500); visage(m, tete, tete, 1.12, .19, .115, .895, .11, iris='#5B8FB9', joues=(.31, .97, .1), levre='#D8436B', paup='p', repos=.2); bras(m, .27, .7, .12, .24, .1, .085, .9, coul='c', gant='p', leve=1.95); reperes(m, un(chev), un(robe, tete), .36, .74, .05); m.infos['t'][0:3] = [0, 1.5, -.06]
@sculpture
def canard(m):
    tete = ell((0, 1.18, .04), (.47, .45, .44)); corps = su(.1, ell((0, .5, 0), (.47, .4, .43)), ver([[0, .5, -.3, .22], [0, .66, -.5, .13], [0, .84, -.6, .03]])); k = su(.12, tete, corps, fut((0, .9, 0), (0, .7, 0), .26)); m.piece('corps', k, 'c', tris=4600, h=.014); plaque(m, 'ventre', k, colonne(ov(0, .46, .27, .29)), 'e', .01, 800)
    m.piece('houppe', su(.03, ver([[0, 1.6, 0, .06], [-.04, 1.72, .0, .05], [-.14, 1.79, .02, .02]]), ver([[.01, 1.6, 0, .06], [.05, 1.75, -.02, .05], [.16, 1.85, -.02, .02]]), ver([[0, 1.6, .02, .05], [.03, 1.68, .06, .04], [.12, 1.7, .1, .018]])), 'c', tris=700, h=.012, cache='h')
    bec(m, 1.02, .48, .21, .1, .2, 'a'); m.piece('narines', mir(ell((.05, 1.085, .6), (.014, .01, .016))), 'n', tris=90, h=.006, ombre=False); m.piece('pattes', mir(su(.03, *[fut((.18, .05, .06), (x, .04, z), .065, .045) for x, z in ((.1, .3), (.21, .33), (.31, .28))])), 'a', tris=800, h=.012)
    visage(m, tete, tete, 1.27, .2, .14, 1.0, .1, iris='#3B6FB5', bouche=False, joues=(.34, 1.08, .11)); al = su(.04, ell((0, -.16, 0), (.12, .21, .075)), *[fut((x, -.26, 0), (x * 1.5, -.4 + abs(x) * .4, .01), .05, .035) for x in (-.07, 0, .07)]); m.piece('bras', al, 'c', tris=900, os='bras', couches=[('d', lambda P: pas(-.2, -.42, P[:, 1]) * .55)]); m.infos.update(b=[.41, .68, .06], lv=2.3, br=.5, mn=[0, -.36, .04]); reperes(m, tete, k, .33, .8, .03)
@sculpture
def ananas(m):
    k0 = tour([[0, 1.42], [.24, 1.38], [.44, 1.16], [.52, .8], [.48, .42], [.32, .16], [0, .1]], .9); zone = lambda P: pas(-.02, .09, ov(0, .93, .4, .29)(P[:, 0], P[:, 1]) + 9 * (P[:, 2] < 0))
    def ec(P): a = np.arctan2(P[:, 0], P[:, 2] / .9) * 8 / np.pi / 2; y = P[:, 1] * 4.4; u, v = a + y / 2, a - y / 2; du, dv = np.abs(u - np.round(u)), np.abs(v - np.round(v)); return np.clip(1 - 2 * np.maximum(du, dv), 0, 1)
    k = lambda P: (k0(P) - .055 * pas(0, .5, ec(P)) * zone(P) - .02 * pas(.72, .95, ec(P)) * zone(P)) * .7; m.piece('corps', k, 'c', tris=8200, h=.0125, couches=[('d', lambda P: (1 - pas(.02, .3, ec(P))) * zone(P)), ('e', lambda P: pas(.8, .95, ec(P)) * zone(P) * .8)])
    def feu(a, inc, l, w, y=1.36): R = rot(y=np.degrees(a)) @ rot(x=inc); return bouge(lambda P: ell((0, l * .48, -.12 * (l * .48) ** 2), (w, l * .55, .032))(np.stack([P[:, 0], P[:, 1], P[:, 2] - .55 * np.maximum(P[:, 1], 0) ** 2 * (1 if inc > 10 else 0) + .1 * P[:, 0] ** 2 * 8], 1)) * .8, (np.sin(a) * .09, y, np.cos(a) * .08), R)
    m.piece('feuilles', un(*[feu(i * .698, 42, .46, .085) for i in range(9)]), 's', tris=2200, h=.012, cache='h', couches=[('f', lambda P: pas(1.45, 1.75, P[:, 1]) * .8)]); m.piece('feuilles', un(*[feu(.35 + i * 1.047, 20, .55, .08, 1.4) for i in range(6)], feu(0, 2, .66, .07, 1.4)), 'f', tris=1500, h=.012, cache='h')
    m.piece('pieds', mir(un(pied(.19, .07), fut((.19, .24, 0), (.19, .08, .02), .08))), 'd', tris=700); visage(m, k0, k0, 1.02, .205, .14, .78, .12, iris='#7A4A12', joues=(.34, .86, .1)); bras(m, .47, .66, .05, .26, .085, .07, coul='d', leve=2.4); reperes(m, k0, k0, .34, .62, .0, dos=.75); m.infos['tc'] = .24
@sculpture
def fromage(m):
    pr = [(-.62, .24), (.62, .24), (.62, .98), (.5, 1.1), (-.42, 1.5), (-.6, 1.42)]; k0 = galette(pr, .8, 0, .075, courbe=False); T_ = [(-.42, 1.2, .4, .13), (.47, .36, .4, .15), (-.52, .42, .38, .12), (.52, .86, .36, .1), (-.02, .27, .42, .09), (.06, 1.29, .1, .14), (-.62, .85, .05, .15), (.62, .6, 0, .13), (.4, 1.12, -.12, .1), (-.35, 1.49, .02, .1)]
    k = ote(.03, k0, *[boule(*t) for t in T_]); m.piece('corps', k, 'c', tris=5600, h=.013, couches=[('d', lambda P: np.maximum.reduce([1 - pas(r * .96, r * 1.03, np.linalg.norm(P - A(x, y, z), axis=1)) for x, y, z, r in T_]) * .8)])
    cr = inter(.02, gonfle(k0, .016), lambda P: (P[:, 1] - (1.33 - .395 * P[:, 0] - .055)) * -1); m.piece('pieds', mir(un(pied(.25, .08, .15, .085, .2), fut((.25, .28, 0), (.25, .08, .02), .08))), 'd', tris=800)
    visage(m, k0, k0, .93, .215, .15, .68, .14, iris='#8A4B12', joues=(.38, .77, .11), avant=.1); bras(m, .58, .68, .04, .26, .085, .07, coul='d', leve=2.4); reperes(m, k0, k0, .36, .5, 0, dos=.9, tx=-.18); m.infos['t'] = [-.16, 1.36, 0, .33, 1.42, .37]; m.infos['tc'] = .15
@sculpture
def fantome(m):
    corps = lambda P: tour([[0, 1.68], [.24, 1.63], [.46, 1.36], [.52, 1.0], [.54, .6], [.6, .28], [.64, .1], [0, .06]], .86)(P) - pas(1.0, .1, P[:, 1]) * (.055 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 7 + .5) + .02 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 3))
    bas = lambda P: P[:, 1] - (.17 + .075 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 7 + 2.0)); k = ote(.05, corps, bas, tour([[0, .8], [.36, .7], [.5, 0], [0, -.05]], .84)); k2 = su(.12, k, ver([[.02, 1.62, 0, .12], [.08, 1.74, -.02, .08], [.2, 1.8, -.03, .045]]))
    m.piece('corps', k2, 'c', tris=6500, h=.014, couches=[('d', lambda P: pas(.75, .1, P[:, 1]) * .85)]); visage(m, corps, corps, 1.2, .2, .165, .92, .14, bille=True, iris='#3B2A7A', forme=(.8, 1.12, .4), dents=False, joues=(.36, 1.0, .12)); bras(m, .47, .82, .06, .16, .12, .1, .8, doigts=False, leve=2.3, repos=.8); reperes(m, corps, corps, .34, .8); m.infos['vol'] = 1
@sculpture
def cactus(m):
    cotes = lambda f, n=11, e=.028: (lambda P: (f(P) - e * np.abs(np.cos(np.arctan2(P[:, 0], P[:, 2] + 1e-6) * n / 2 + np.pi / 2 * 0)) ** .8) * .8); face = lambda P: pas(-.02, .1, ov(0, 1.13, .33, .27)(P[:, 0], P[:, 1]) + 9 * (P[:, 2] < 0)); b0 = tour([[0, 1.62], [.2, 1.58], [.37, 1.36], [.43, 1.02], [.42, .7], [.38, .45], [0, .42]], .95)
    k = lambda P: (b0(P) - .04 * np.abs(np.cos(np.arctan2(P[:, 0], P[:, 2]) * 7)) ** .7 * face(P) * pas(1.64, 1.5, P[:, 1])) * .85; m.piece('corps', k, 'c', tris=6000, h=.0135, couches=[('d', lambda P: (1 - np.abs(np.cos(np.arctan2(P[:, 0], P[:, 2]) * 7)) ** .5) * face(P) * .8)])
    pot = un(tour([[0, .46], [.42, .46], [.35, .08], [.31, .04], [0, .04]], 1, vif=True)); m.piece('pot', gonfle(pot, .02), 'a', tris=1200, couches=[('f', lambda P: pas(.4, .1, P[:, 1]) * .5)]); m.piece('pot', tour([[.0, .55], [.5, .55], [.52, .53], [.52, .41], [.5, .39], [0, .39]], 1, vif=True), 'a', tris=1000); m.piece('terre', tour([[0, .57], [.44, .565], [.44, .5], [0, .5]], 1, vif=True), '#6B3E26', 'd', 500); m.piece('frise', un(*[ell((np.sin(a) * .405, .25, np.cos(a) * .405), (.035, .05, .035)) for a in np.arange(12) * .5236]), 'e', tris=900, h=.011, ombre=False)
    ep, eh = [], []
    for i in range(14):
        a = i / 7 * np.pi + .0
        for y in (.72, .95, 1.18, 1.4):
            q = A(np.sin(a), 0, np.cos(a)); o = (np.linspace(.8, 0, 200)[:, None] * q + A(0, y + (i % 2) * .1, 0)).astype(F); w = k(o); p = o[np.argmax(w < 0)]
            if face(p[None])[0] > .9: (ep if p[1] < 1.42 else eh).extend([fut(p, p + q * .05 + A(0, .02 * s, 0) + np.cross(q, A(0, 1, 0)) * .02 * s, .008, .003) for s in (-1, 1)])
    m.piece('epines', un(*ep), '#FFF7DD', tris=1700, h=.008, ombre=False); m.piece('epines', un(*eh), '#FFF7DD', tris=600, h=.008, ombre=False, cache='h'); fl = un(*[ell((.12 + np.sin(a) * .075, 1.63, .06 + np.cos(a) * .075), (.055, .03, .055), rot(z=-np.degrees(np.sin(a)) * .5, x=np.degrees(np.cos(a)) * .5)) for a in np.arange(6) * 1.047]); m.piece('fleur', fl, 'j', tris=900, h=.011, cache='h'); m.piece('fleur', boule(.12, 1.655, .06, .04), '#FFD94A', 'd', 160, cache='h')
    visage(m, b0, b0, 1.18, .19, .14, .95, .12, iris='#1E7F5C', joues=(.31, 1.02, .1)); br = su(.04, fut((0, 0, 0), (0, -.24, 0), .095, .1), fut((0, -.24, 0), (.06, -.4, .0), .1, .085)); m.piece('bras', lambda P: (br(P) - .012 * np.abs(np.cos(np.arctan2(P[:, 0], P[:, 2]) * 4))) * .85, 'c', tris=1000, os='bras'); m.infos.update(b=[.39, .86, .04], lv=2.35, br=1.15, mn=[.06, -.4, .06]); reperes(m, b0, un(gonfle(b0, .01), gonfle(pot, .09)), .32, .8, .0, dos=.95); m.infos['tc'] = .2
@sculpture
def pingouin(m):
    k = tour([[0, 1.64], [.26, 1.58], [.45, 1.32], [.47, 1.04], [.5, .7], [.5, .4], [.34, .14], [0, .08]], .88); m.piece('corps', k, 'c', tris=3600, h=.014)
    B = lambda u, v: np.minimum(np.minimum(ov(.17, 1.2, .23, .25)(u, v), ov(-.17, 1.2, .23, .25)(u, v)), ov(0, .98, .26, .14)(u, v)); plaque(m, 'masque', k, colonne(B), 'e', .01, 1300); plaque(m, 'ventre', k, colonne(ov(0, .5, .36, .38)), 'e', .01, 1200)
    bec(m, 1.05, .46, .12, .075, .15, 'a'); m.piece('pattes', mir(su(.03, *[fut((.17, .055, .06), (x, .045, z), .06, .042) for x, z in ((.1, .27), (.2, .3), (.3, .25))])), 'a', tris=800, h=.012); m.piece('meche', su(.02, ver([[0, 1.6, .02, .05], [.05, 1.72, .02, .035], [.13, 1.76, .04, .012]]), ver([[-.02, 1.6, 0, .05], [-.03, 1.7, .0, .035], [.02, 1.79, .02, .012]])), 'c', tris=400, h=.011, cache='h')
    n = un(mir(bouge(galette([(0, .03), (.17, .1), (.18, -.1), (0, -.03)], .1, r=.035), (.02, 0, 0))), ell((0, 0, .02), (.05, .055, .065))); m.piece('noeud', bouge(n, (0, .83, float(z_devant(k, 0, .83)[0]) + .02)), 'n', 'b', 900, .011, cache='c'); visage(m, k, k, 1.22, .165, .135, 1.02, .1, iris='#2F5FB3', bouche=False, joues=(.31, 1.06, .1)); al = ell((0, -.2, 0), (.105, .27, .06)); m.piece('bras', su(.03, al, fut((.0, -.38, 0), (.03, -.47, 0), .05, .03)), 'c', tris=700, os='bras'); m.infos.update(b=[.46, .9, .02], lv=2.3, br=.4, mn=[0, -.4, .04]); reperes(m, k, k, .32, .84, 0, dos=.9)
@sculpture
def dino(m):
    tete = su(.12, ell((0, 1.13, -.02), (.52, .46, .46)), ell((0, .99, .24), (.42, .27, .34))); corps = tour([[0, .95], [.2, .88], [.32, .6], [.4, .34], [.32, .1], [0, .05]], .92); k = su(.12, tete, corps)
    ec = lambda P: (np.maximum(0, bruit(P, 11, 3) - .45) * 1.6).clip(0, 1) * (P[:, 2] < .25)
    m.piece('corps', k, 'c', tris=4200, h=.014, couches=[('e', lambda P: (1 - pas(.86, .98, P[:, 1] - .22 * (P[:, 2] - .3))) * pas(.12, .3, P[:, 2]) * (P[:, 1] > .74) * .95), ('d', ec)])
    plaque(m, 'ventre', k, colonne(ov(0, .4, .24, .32)), 'e', .01, 700)
    for y in (.6, .48, .36, .24): m.piece('plis', tube_peau(k, [(-.17, y + .012), (0, y - .012), (.17, y + .012)], .011, .006), 'f', tris=120, h=.008, ombre=False)
    pc = [(1.55, .16, .15, 18), (1.56, -.1, .2, -8), (1.3, -.41, .2, -45), (1.05, -.45, .17, -75), (.78, -.34, .14, -80), (.52, -.4, .14, -70), (.3, -.45, .12, -70)]
    for y, z, s, a in pc: m.piece('cretes', bouge(ell((0, 0, 0), (.42, 1, .8)), (0, y, z), rot(x=a), s), 'a', tris=260, ombre=False)
    m.piece('narines', mir(ell((.085, 1.07, .565), (.022, .028, .02))), 'd', tris=120, h=.007, ombre=False); m.piece('pieds', su(.03, mir(pied(.2, .08, .17, .1, .22, .08))), 'c', tris=700); m.piece('griffes', un(*[mir(ell((.2 + dx, .05, .26 - abs(dx) * .35), (.035, .036, .045))) for dx in (-.075, .01, .09)]), 'e', 'b', 420, .009)
    m.piece('queue', su(.04, ver([[0, 0, .1, .2], [.12, -.03, -.12, .17], [.34, -.06, -.2, .12], [.56, .02, -.2, .08], [.68, .16, -.18, .035]]), ), 'c', tris=700, os='queue', pivot=(.1, .24, -.25)); m.piece('queue', un(*[bouge(ell((0, 0, 0), (.4, 1, .7)), (x, y, z), rot(z=a), s) for x, y, z, s, a in ((.24, .13, -.17, .09, -10), (.42, .1, -.2, .08, 0), (.57, .13, -.2, .065, 25))]), 'a', tris=260, os='queue', pivot=(.1, .24, -.25))
    visage(m, tete, tete, 1.2, .245, .15, .9, .17, iris='#B8650F', dents=False, joues=(.43, 1.0, .1)); bras(m, .33, .68, .1, .2, .085, .07, .9, leve=2.3); reperes(m, tete, k, .34, .7)
@sculpture
def robot(m):
    crane = boite((0, 1.12, 0), (.56, .41, .4), .17); k = boite((0, .43, 0), (.34, .29, .27), .12); cou = fut((0, .66, 0), (0, .78, 0), .11); m.piece('tete', crane, 'c', 'm', 1500, couches=[('d', lambda P: pas(1.12, .72, P[:, 1]) * .5)]); m.piece('cou', un(cou, *[tore((0, y, 0), .115, .02) for y in (.69, .73)]), 'd', 'm', 500)
    m.piece('corps', k, 'c', 'm', 1200, couches=[('d', lambda P: pas(.5, .15, P[:, 1]) * .5)]); ec = boite((0, 1.12, .34), (.47, .32, .12), .11); m.piece('cadre', ote(.02, boite((0, 1.12, .335), (.515, .365, .1), .14), gonfle(ec, .005)), 'd', 'm', 900); m.piece('ecran', ec, 'n', 'b', 900, couches=[('o', lambda P: tache(0, 1.12, .6)(P) * .55)])
    m.piece('oreilles', mir(un(fut((.54, 1.12, 0), (.62, 1.12, 0), .15, .15), fut((.62, 1.12, 0), (.665, 1.12, 0), .1))), 'a', tris=700); m.piece('visserie', mir(un(*[boule(x, y, .275, .022) for x, y in ((.27, .65), (.27, .22))])), 'd', 'm', 260, .008)
    m.piece('panneau', boite((0, .46, .26), (.2, .15, .03), .025), 'e', tris=300); m.piece('jauge', boite((0, .53, .285), (.14, .03, .018), .015), NOIR, 'b', 160, .008, ombre=False); m.piece('niveau', boite((-.04, .53, .297), (.09, .017, .014), .01), '#43E08A', 'l', 120, .007, ombre=False)
    for x, c in ((-.1, '#FF4B3E'), (0, '#FFC61A'), (.1, '#3D7BFF')): m.piece('boutons', ell((x, .41, .295), (.036, .036, .024)), c, 'b', 140, .008, ombre=False)
    m.piece('antenne', un(ver([[0, 0, 0, .02], [0, .14, 0, .016], [0, .22, 0, .016]]), tour([[0, .05], [.09, .02], [.11, -.03], [0, -.05]])), 'd', 'm', 400, os='tige', pivot=(0, 1.53, 0), cache='h'); m.piece('antenne', boule(0, .27, 0, .075), 'a', 'l', 260, os='tige', pivot=(0, 1.53, 0), cache='h')
    m.piece('jambes', mir(un(fut((.16, .2, 0), (.16, .08, 0), .075))), 'd', 'm', 260); m.piece('pieds', mir(inter(.03, boite((.17, .07, .05), (.15, .1, .2), .08), lambda P: -P[:, 1])), 'a', tris=600)
    visage(m, ec, ec, 1.17, .21, .115, .97, .13, iris='#28E0FF', forme=(.8, 1, .28), paup='n', sourcils='#8DF2FF', repos=0, dents=False, levre='n', joues=(.36, 1.0, .08)); m.infos['neon'] = 1
    a = un(fut((0, 0, 0), (0, -.3, 0), .05), *[tore((0, -.06 - i * .06, 0), .055, .022) for i in range(4)]); m.piece('bras', a, 'd', 'm', 700, os='bras'); m.piece('epaule', boule(0, 0, 0, .1), 'a', tris=200, os='bras'); pi = ote(.02, tour([[0, .02], [.09, 0], [.115, -.06], [.115, -.13], [0, -.15]], .75, (0, -.3, 0)), boite((0, -.5, 0), (.045, .12, .3), .03)); m.piece('pince', su(.02, pi), 'c', 'm', 500, os='bras'); m.infos.update(b=[.4, .62, 0], lv=2.2, br=.45, mn=[0, -.42, .02])
    reperes(m, crane, un(k, cou), .36, .72, .0); m.infos['or'][0] = .65; m.infos['tc'] = .2
# ---------- les héros et les contes : des personnages libres de droits, dessinés pour ce jeu
FACE = ell((0, 1.05, .3), (.41, .42, .34))
def sol(x, y, f): return float(z_devant(f, x, y)[0])
def humain(m, corps, tete=None, peau_='p', manche='c', gant='p', yeux=1.13, iris='#5A3216', by=.905, bl=.115, joues=(.3, .98, .1), nez=True, cils='#2A2440', bx=.29, by_=.72, bottes='d', jambes=None, repos=.24, leve=2.1, levre='#C4475E', oreilles=True, paup=None, visage_=True, main_=.9, teint=()):
    """Le corps commun : tête ronde, cou, bras, jambes. Rend (tête, tout)."""
    t = tete or ell((0, 1.1, .04), (.44, .42, .4)); o = [mir(ell((.43, 1.07, .02), (.07, .1, .05)))] if oreilles else []
    m.piece('visage', su(.05, t, *o, fut((0, .86, 0), (0, .74, 0), .13)), peau_, tris=2400, couches=teint)
    if nez: m.piece('nez', ell((0, 1.02, sol(0, 1.02, t) + .015), (.05, .045, .045)), peau_, tris=240, h=.01, couches=[('#FF6F8E', lambda P: P[:, 1] * 0 + .22)])
    if jambes: m.piece('jambes', mir(fut((.14, .34, 0), (.155, .12, .02), .125, .115)), jambes, tris=500)
    if bottes: m.piece('pieds', mir(pied(.17, .1, .14, .085, .19, .07)), bottes, tris=500)
    if visage_: visage(m, t, t, yeux, .185, .115, by, bl, iris=iris, joues=joues, levre=levre, paup=paup or peau_, repos=.16, sourcils=cils)
    if manche: bras(m, bx, by_, .06, .24, .105, .085, main_, coul=manche, gant=gant, leve=leve, repos=repos)
    return t, un(corps, t)
TORSE = lambda l=.27, p=.85: tour([[0, .84], [.15, .81], [l, .68], [l * .98, .5], [l * .9, .33], [0, .27]], p)
def cape(m, coul, dedans, haut=.8, bas=.12, l=.56, ferme=.02):
    f = lambda e: tour([[0, haut + .02 - e], [.22 - e, haut - e], [.38 - e, .6], [l - e, bas + .05], [l - e, bas - .1], [0, bas - .12]], .72, (0, 0, -.05)); d = lambda P: P[:, 2] + .03 - .05 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 9) * pas(.8, .2, P[:, 1]); b = lambda P: bas - P[:, 1]
    m.piece('cape', inter(.02, f(0), lambda P: -f(.045)(P), d, b), coul, tris=1500, h=.014); m.piece('doublure', inter(.012, f(.04), lambda P: -f(.065)(P), lambda P: d(P) - .004, b), dedans, tris=900, h=.012, ombre=False)
def chevelure(m, f, trous=(FACE,), coul='h', meches=34, tris=3000, k=.03, clair='i', force=.45): g = ote(k, f, *trous); m.piece('cheveux', g, coul, 'v', tris, .014, couches=[(clair, lambda P: np.clip(np.sin(P[:, 0] * meches + P[:, 1] * 14) * .5 + .05, 0, 1) * force)]); return g
def barbe(m, f, trou, coul='h', clair='i', mous=True, y=.985, l=.2, r=.05, t=None):
    m.piece('barbe', lambda P: (ote(.03, f, trou)(P) - .012 * np.sin(P[:, 0] * 30 + np.sin(P[:, 1] * 18))) * .85, coul, tris=1800, h=.013, couches=[(clair, lambda P: np.clip(np.sin(P[:, 0] * 30 + np.sin(P[:, 1] * 18)) * .5, 0, 1) * .4)])
    if mous: z = lambda x, yy: sol(x, yy, t) + .02; m.piece('moustache', mir(ver([[.02, y, z(.02, y), r], [l * .5, y - .005, z(l * .5, y), r * .95], [l, y - .05, z(l, y - .05), r * .35]])), coul, tris=500, h=.01)
def ceinture(m, corps, y, coul, boucle='a', l=.05): m.piece('ceinture', inter(.012, gonfle(corps, .02), lambda P: np.abs(P[:, 1] - y) - l), coul, 'b', 600, .011); z = sol(0, y, corps) + .025; m.piece('boucle', ote(.01, boite((0, y, z), (.075, .065, .02), .015), boite((0, y, z), (.04, .032, .06), .01)), boucle, 'm', 260, .008)
@sculpture
def thor(m):
    k = TORSE(.34, .8); m.piece('torse', k, 'c', tris=1500, couches=[('d', lambda P: pas(.6, .3, P[:, 1]) * .5)]); t, tout = humain(m, k, jambes='d', bottes='l', iris='#2F7FD1', by=.93, bl=.09, cils='i', manche='c', bx=.34, by_=.71)
    cape(m, 'a', 'a'); m.piece('disques', un(*[ell((x, y, sol(x, y, k)), (.055, .055, .025)) for x in (-.13, .13) for y in (.68, .54, .4)]), 'e', 'm', 700, .009); m.piece('epaules', mir(ell((.27, .78, .0), (.13, .09, .13))), 'e', 'm', 500); ceinture(m, k, .34, 'l')
    chevelure(m, su(.06, ell((0, 1.16, -.08), (.5, .45, .42)), mir(ver([[.42, 1.1, 0, .13], [.45, .92, .03, .11], [.4, .76, .08, .06]]))))
    barbe(m, su(.06, ell((0, .87, .17), (.34, .19, .25)), ver([[0, .8, .3, .13], [0, .68, .33, .07]])), ell((0, .955, .42), (.15, .085, .22)), t=t, y=1.0); m.piece('anneau', tore((0, .7, .33), .07, .022), 'a2', 'm', 260, .009)
    ca = inter(.02, ell((0, 1.2, -.02), (.5, .44, .46)), lambda P: 1.3 - .06 * np.cos(P[:, 0] * 6) - P[:, 1]); m.piece('casque', ca, 'e', 'm', 1200, cache='h', couches=[('f', lambda P: pas(1.55, 1.25, P[:, 1]) * .45)]); m.piece('bord', tore((0, 1.285, -.015), .5, .035, None, (1, .93)), 'a2', 'm', 700, cache='h')
    aile = un(*[ver([[.48, 1.33 + i * .035, -.02 - i * .02, .05], [.6 + i * .015, 1.42 + i * .07, -.05 - i * .02, .055], [.62 + (2 - i) * .075, 1.5 + i * .13, -.08, .02]]) for i in range(3)]); m.piece('ailes', mir(aile), '#FFFFFF', 'v', 1300, .011, cache='h', couches=[('f', lambda P: pas(.5, .72, np.abs(P[:, 0])) * .25)])
    m.piece('marteau', su(.02, boite((.62, .14, .16), (.17, .12, .11), .035), boite((.62, .14, .16), (.19, .08, .075), .02)), 'e', 'm', 700, .011, couches=[('f', lambda P: (np.abs(np.abs(P[:, 0] - .62) - .13) < .012) * .8)]); m.piece('manche', un(fut((.62, .24, .16), (.62, .58, .16), .032), boule(.62, .6, .16, .045)), 'l', tris=400, h=.01, couches=[('a2', lambda P: (np.abs((P[:, 1] * 14) % 1 - .5) < .14) * .8)]); reperes(m, un(t), tout, .4, .76); m.infos['t'][0:3] = [0, 1.42, -.03]
@sculpture
def papanoel(m):
    k = tour([[0, .86], [.17, .82], [.34, .6], [.42, .4], [.42, .26], [.36, .14], [0, .1]], .92); m.piece('manteau', k, 'c', tris=2000, couches=[('d', lambda P: pas(.4, .12, P[:, 1]) * .5)]); m.piece('fourrure', lambda P: (tore((0, .17, 0), .395, .06, None, (1, .92))(P) - .012 * bruit(P, 34)) * .8, 'e', 'd', 1500, .012)
    t, tout = humain(m, k, bottes='l', iris='#4C86C6', by=.95, bl=.085, cils='e', manche='c', gant='g', bx=.33, by_=.72, joues=(.3, 1.02, .12)); ceinture(m, k, .4, 'l', l=.055)
    chevelure(m, ell((0, 1.15, -.06), (.5, .43, .42)), coul='e', clair='f', force=.3); z = lambda P: np.arctan2(P[:, 0], P[:, 1] - 1)
    barbe(m, su(.08, ell((0, .88, .17), (.42, .22, .28)), ell((0, .72, .26), (.27, .2, .17)), ell((0, .56, .3), (.13, .13, .09))), ell((0, .965, .44), (.13, .075, .22)), 'e', 'f', t=t, y=1.01, l=.25, r=.07)
    m.piece('sourcils', mir(ver([[.09, 1.34, sol(.09, 1.34, t) + .01, .03], [.19, 1.37, sol(.19, 1.37, t) + .01, .035], [.29, 1.33, sol(.29, 1.33, t) + .01, .02]])), 'e', 'd', 300, .009, cache='h')
    m.piece('bonnet', su(.08, inter(.02, ell((0, 1.28, -.03), (.46, .4, .43)), lambda P: 1.36 - P[:, 1]), ver([[0, 1.55, -.05, .3], [.12, 1.78, -.08, .2], [.36, 1.86, -.06, .12], [.52, 1.7, -.02, .07]])), 'c', tris=1600, cache='h', couches=[('d', lambda P: np.clip(np.sin(P[:, 0] * 14 + P[:, 1] * 9), 0, 1) * .35)])
    m.piece('revers', lambda P: (tore((0, 1.4, -.02), .44, .085, rot(x=6), (1, .96))(P) - .012 * bruit(P, 34)) * .8, 'e', 'd', 1500, .012, cache='h'); m.piece('pompon', lambda P: (boule(.55, 1.6, 0, .11)(P) - .012 * bruit(P, 34)) * .8, 'e', 'd', 600, .012, cache='h'); reperes(m, t, tout, .4, .72); m.infos['t'][0:3] = [0, 1.42, -.03]
@sculpture
def dracula(m):
    k = TORSE(.27); m.piece('costume', k, 'c', tris=1300); m.piece('chemise', ecusson(k, colonne(poly2([[-.13, .85], [.13, .85], [.02, .42], [-.02, .42]])), .01), 'e', tris=400, h=.01, dans=k); m.piece('gilet', ecusson(k, colonne(poly2([[-.1, .62], [.1, .62], [.07, .4], [0, .35], [-.07, .4]])), .016), 'a', tris=300, h=.01, dans=k)
    cape(m, 'c', 'a', .82, .08, .6); t, tout = humain(m, k, jambes='c', bottes='d', iris='#E0342B', by=.91, bl=.13, manche='c', gant='p', joues=(.3, .98, .08), leve=2.2)
    col = lambda e: tour([[0, 1.5], [.72 - e, 1.45], [.7 - e, 1.22], [.55 - e, .98], [.3 - e, .82], [.17 - e, .74], [0, .73]], .8, (0, 0, -.04)); dv = lambda P: P[:, 2] - .16 + .25 * np.maximum(0, P[:, 1] - .8); ht = lambda P: P[:, 1] - 1.0 - .34 * pas(.35, .62, np.abs(P[:, 0])); bs = lambda P: .74 - P[:, 1]
    m.piece('col', inter(.015, col(0), lambda P: -col(.04)(P), dv, ht, bs), 'c', tris=1100, h=.012, cache='c'); m.piece('col', inter(.01, col(.034), lambda P: -col(.06)(P), lambda P: dv(P) + .01, lambda P: ht(P) + .012, bs), 'a', tris=800, h=.011, ombre=False, cache='c')
    chevelure(m, ell((0, 1.17, -.05), (.48, .43, .43)), (mir(ell((.2, 1.04, .32), (.27, .36, .32))), ell((0, .9, .3), (.42, .34, .36))), meches=26); m.piece('crocs', mir(bouge(tour([[0, .075], [.024, .0], [0, -.01]], .7, vif=True), (.07, .862, sol(.07, .87, t) + .012))), BLANC, 'b', 160, .007, ombre=False)
    z = sol(0, .76, k); m.piece('noeud', un(mir(ell((.07, .77, z + .03), (.065, .05, .03), rot(z=14))), boule(0, .77, z + .045, .03)), 'a', 'b', 400, .009, cache='c'); m.piece('medaille', ell((0, .55, sol(0, .55, k) + .02), (.045, .045, .02)), '#FFC93C', 'm', 200, .008); reperes(m, t, tout, .4, .74); m.infos['t'][0:3] = [0, 1.45, -.03]
@sculpture
def frankenstein(m):
    t = su(.06, boite((0, 1.14, .02), (.41, .4, .37), .17), ell((0, .9, .1), (.33, .16, .3))); k = tour([[0, .84], [.17, .81], [.36, .7], [.33, .5], [.3, .33], [0, .27]], .78); m.piece('veste', k, 'c', tris=1300, couches=[('d', lambda P: pas(.5, .3, P[:, 1]) * .5)]); m.piece('tricot', ecusson(k, colonne(poly2([[-.12, .85], [.12, .85], [.06, .28], [-.06, .28]])), .01), 'e', tris=400, h=.01, dans=k)
    _, tout = humain(m, k, t, jambes='d', bottes='l', iris='#6B4A1E', by=.9, bl=.14, manche='c', bx=.36, by_=.7, main_=1.05, joues=(.29, .99, .08), levre='#3F6B4A', yeux=1.12)
    dents = lambda P: 1.33 + .045 * np.abs(((P[:, 0] * 7.5) % 2) - 1) * 2 - .05 * np.cos(P[:, 0] * 5) - .55 * np.clip(-P[:, 2] + .05, 0, .5) - P[:, 1]; m.piece('cheveux', inter(.02, gonfle(t, .035), dents), 'h', tris=1800, h=.012, couches=[('i', lambda P: np.clip(np.sin(P[:, 0] * 30), 0, 1) * .4)])
    pts = [(.12, 1.29), (.2, 1.25), (.29, 1.27)]; pts = [(-.3, 1.0), (-.36, .92), (-.33, .84)]; trait(m, t, [(.05, 1.42 - .13), (.11, 1.3), (.17, 1.28)], .012, 'i2'); trait(m, t, pts, .012, 'i2'); [trait(m, t, [(x - .035, y + .012), (x + .035, y - .012)], .009, 'i2', .004) for x, y in ((-.31, .98), (-.355, .92), (-.34, .865))]
    m.piece('ressorts', mir(un(fut((.4, 1.02, -.02), (.5, 1.02, -.02), .05), tore((.52, 1.02, -.02), .055, .028, rot(z=90)))), 'a', 'm', 500, .01); m.piece('boutons', un(*[ell((.13, y, sol(.13, y, k)), (.03, .03, .015)) for y in (.6, .46)]), 'a', 'm', 200, .008); reperes(m, t, tout, .36, .74)
@sculpture
def pinocchio(m):
    fil = lambda P: np.clip(np.sin(P[:, 0] * 26 + 2.5 * np.sin(P[:, 1] * 7) + P[:, 2] * 12) * .6 - .1, 0, 1) * .38; k = TORSE(.25); m.piece('chemise', k, 'e', tris=1100); cu = inter(.015, gonfle(k, .015), lambda P: np.where(np.abs(P[:, 0]) < .13, P[:, 1] - .62, P[:, 1] - .47)); m.piece('salopette', cu, 'c', tris=1100, h=.012); m.piece('culotte', mir(fut((.13, .36, 0), (.15, .25, .01), .14, .145)), 'c', tris=500)
    m.piece('bretelles', mir(tube_peau(k, [(.1, .6), (.12, .7), (.11, .8)], .028, .006)), 'c', tris=300, h=.01, ombre=False); m.piece('boutons', mir(ell((.09, .585, sol(.09, .585, k) + .02), (.032, .032, .018))), 'a', 'b', 160, .008)
    t, tout = humain(m, k, jambes=None, bottes='l', iris='#2F7FD1', by=.9, bl=.12, manche=None, nez=False, joues=(.3, .97, .11), teint=[('q', fil)]); m.piece('jambes', mir(un(fut((.15, .26, .01), (.16, .12, .03), .065), boule(.155, .18, .02, .08))), 'p', tris=400, couches=[('q', fil)])
    m.piece('nez', fut((0, 1.02, .4), (.23, 1.13, .82), .052, .046), 'p', tris=400, h=.01, couches=[('q', lambda P: np.clip(np.sin(P[:, 2] * 40), 0, 1) * .3), ('#FF6F8E', lambda P: pas(.76, .86, P[:, 2]) * .5)])
    chevelure(m, su(.05, ell((0, 1.17, -.07), (.48, .43, .42)), ver([[-.08, 1.4, .36, .1], [.06, 1.37, .41, .08], [.18, 1.31, .4, .04]])), (ell((0, 1.0, .32), (.41, .37, .34)),))
    ch = tour([[0, 1.92], [.05, 1.88], [.2, 1.62], [.33, 1.4], [.34, 1.36], [0, 1.35]], 1, (0, 0, -.06), rot(z=-7)); m.piece('chapeau', ch, 'a', tris=900, cache='h'); m.piece('bord', tore((.16, 1.385, -.06), .33, .05, rot(z=-7)), 'c', tris=700, cache='h'); m.piece('plume', bouge(galette([[0, 0], [.07, .14], [.06, .32], [0, .42], [-.03, .3], [-.03, .12]], .03, r=.012), (.44, 1.42, -.02), rot(z=-24)), 'f', tris=400, h=.01, cache='h')
    a = un(fut((0, -.02, 0), (0, -.13, 0), .1, .11), fut((0, -.12, 0), (0, -.3, 0), .055), boule(0, -.2, 0, .066)); m.piece('manche', fut((0, 0, 0), (0, -.13, 0), .1, .112), 'e', tris=300, os='bras'); m.piece('bras', un(fut((0, -.12, 0), (0, -.32, 0), .055), boule(0, -.22, 0, .068)), 'p', tris=300, os='bras', couches=[('q', fil)]); m.piece('main', su(.03, ell((0, -.37, 0), (.09, .09, .07)), *[fut((d * .6, -.41, 0), (d, -.48, .01), .038, .034) for d in (-.06, 0, .06)], fut((-.045, -.36, .03), (-.1, -.39, .07), .038, .032)), 'p', tris=600, os='bras', couches=[('q', fil)]); m.infos.update(b=[.28, .73, .05], lv=2.2, br=.3, mn=[0, -.42, .02])
    m.piece('noeud', un(mir(ell((.07, .79, sol(0, .79, k) + .05), (.075, .055, .035), rot(z=12))), boule(0, .79, sol(0, .79, k) + .06, .032)), 'f', tris=400, h=.01, cache='c'); reperes(m, t, tout, .4, .74); m.infos['t'][0:3] = [0, 1.42, -.04]
@sculpture
def sirene(m):
    queue = su(.05, tour([[0, .84], [.14, .81], [.23, .7], [.23, .55], [.27, .42], [.25, .3], [0, .22]], .88), ver([[0, .4, 0, .25], [.02, .24, .02, .21], [.12, .14, .06, .15], [.28, .13, .1, .1], [.38, .22, .1, .06]])); ec = lambda P: (lambda a, u: np.abs(np.sin(a * 6 + np.floor(u) * 1.57)) * (1 - (u - np.floor(u))))(np.arctan2(P[:, 0] - .1 * pas(.4, .1, P[:, 1]), P[:, 2] + .3), P[:, 1] * 15)
    haut = inter(.01, queue, lambda P: .5 - P[:, 1]); m.piece('queue', lambda P: queue(P) - .006 * ec(P) * pas(.56, .5, P[:, 1]), 'c', 'b', 4200, .012, couches=[('d', lambda P: (1 - ec(P)) * .5), ('p', lambda P: pas(.775, .785, P[:, 1]))]); m.piece('ceinture', inter(.012, gonfle(queue, .018), lambda P: np.abs(P[:, 1] - .5 - .03 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 6)) - .03), 'f', tris=700, h=.01, couches=[])
    m.piece('nageoire', un(*[bouge(galette([[0, 0], [.07, .1], [.1, .26], [.03, .36], [-.04, .25], [-.05, .1]], .045, r=.018), (.4, .24, .1), rot(z=a)) for a in (38, -32)]), 'f', 'b', 900, .011, couches=[('c', lambda P: np.clip(np.sin(P[:, 0] * 40 + P[:, 1] * 30), 0, 1) * .4)])
    m.piece('corsage', inter(.012, gonfle(queue, .016), lambda P: np.abs(P[:, 1] - .665) - .095 - .025 * np.cos(P[:, 0] * 22) * (P[:, 2] > 0)), 'a', 'b', 900, .011); [m.piece('coquille', lambda P: (ell((0, .64, sol(0, .64, queue) + .02), (.08, .07, .03))(P) - .006 * np.cos(np.arctan2(P[:, 0], P[:, 1] - .56) * 14)) * .9, 'e', 'b', 500, .008)]
    t, tout = humain(m, queue, bottes=None, iris='#1F9E8F', manche='p', gant=None, bx=.25, by_=.73, leve=2.0, repos=.35, levre='#D8436B', cils='i')
    chevelure(m, su(.07, ell((0, 1.17, -.08), (.51, .46, .43)), mir(ver([[.4, 1.2, .02, .16], [.5, 1.0, -.02, .15], [.44, .8, .0, .13], [.5, .62, .02, .08], [.44, .5, .05, .03]])), ver([[0, 1.0, -.3, .3], [0, .7, -.28, .24], [.04, .45, -.25, .12]])), (ell((.05, 1.03, .31), (.41, .4, .34)),), meches=20, tris=4600); et = [[np.cos(a) * r, np.sin(a) * r] for a, r in zip(np.arange(10) * np.pi / 5 + np.pi / 2, [.12, .055] * 5)]
    m.piece('etoile', bouge(galette(et, .06, r=.022, courbe=False), (-.33, 1.42, .25), rot(y=-38, x=-12)), 'a', tris=500, h=.009, cache='h', couches=[('e', lambda P: np.clip(np.sin(P[:, 0] * 60) * np.sin(P[:, 1] * 60), 0, 1) * .6)]); m.piece('perles', un(*[boule(np.sin(a) * .19, .78 - .06 * np.cos(a), np.cos(a) * .17 + .01, .026) for a in np.linspace(-1.7, 1.7, 13)]), '#FFF8EC', 'b', 900, .009, cache='c'); reperes(m, t, tout, .4, .76); m.infos['t'][0:3] = [0, 1.47, -.05]
@sculpture
def genie(m):
    k = su(.06, tour([[0, .86], [.18, .83], [.37, .72], [.32, .56], [.24, .44], [0, .4]], .8), ver([[0, .52, 0, .24], [.03, .4, .03, .17], [-.09, .29, .07, .11], [-.02, .2, .13, .07], [.1, .165, .15, .045]])); m.piece('buste', k, 'c', tris=2600, couches=[('d', lambda P: pas(.5, .2, P[:, 1]) * .6)])
    la = su(.03, tour([[0, .16], [.05, .15], [.09, .12], [.2, .08], [.17, .03], [.1, .0], [0, -.0]], .8, (-.06, .02, .1)), ver([[.1, .09, .1, .05], [.26, .12, .12, .032], [.33, .17, .13, .024]]), tore((-.27, .1, .1), .06, .018, rot(x=90))); m.piece('lampe', la, 'a', 'm', 1500, .01)
    t, tout = humain(m, k, bottes=None, peau_='c', iris='#7A3E12', by=.91, bl=.15, manche='c', gant=None, bx=.36, by_=.72, leve=2.2, repos=.5, joues=(.3, .98, .1), cils='h', levre='d', main_=1.05)
    m.piece('gilet', inter(.012, gonfle(k, .02), lambda P: .5 - P[:, 1], lambda P: P[:, 1] - .83, lambda P: .1 + .25 * np.clip(P[:, 1] - .5, 0, 1) - np.abs(P[:, 0]) - 9 * (P[:, 2] < 0)), 'e', tris=1100, h=.012); m.piece('galon', inter(.01, gonfle(k, .03), lambda P: .5 - P[:, 1], lambda P: P[:, 1] - .82, lambda P: np.abs(np.abs(P[:, 0]) - .115 - .25 * np.clip(P[:, 1] - .5, 0, 1)) - .014, lambda P: -P[:, 2]), 'a', 'm', 500, .009)
    m.piece('ceinture', inter(.012, gonfle(k, .025), lambda P: np.abs(P[:, 1] - .47) - .045), 'g', tris=600, h=.011); m.piece('bracelet', tore((0, -.23, 0), .09, .035), 'a', 'm', 400, .01, os='bras'); m.piece('boucles', mir(tore((.46, .95, .03), .05, .014, rot(x=90))), 'a', 'm', 260, .008)
    m.piece('meche', su(.04, ver([[0, 1.52, -.04, .1], [0, 1.68, -.08, .1], [.1, 1.8, -.16, .085], [.24, 1.78, -.2, .05], [.3, 1.68, -.2, .02]])), 'h', tris=700, cache='h', couches=[('i', lambda P: np.clip(np.sin(P[:, 0] * 40 + P[:, 1] * 30), 0, 1) * .4)]); m.piece('anneau', tore((0, 1.56, -.05), .1, .035), 'a', 'm', 400, .01, cache='h')
    m.piece('bouc', su(.03, ver([[0, .77, sol(0, .79, t) - .02, .06], [0, .68, sol(0, .79, t) + .03, .05], [.03, .6, sol(0, .79, t) + .09, .02]])), 'h', tris=300, h=.01); reperes(m, t, tout, .36, .76)
@sculpture
def neige(m):
    robe = tour([[0, .84], [.15, .81], [.24, .68], [.2, .54], [.33, .36], [.45, .12], [.43, .07], [0, .06]], .9); pli = lambda P: robe(P) - .012 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 14) * pas(.5, .2, P[:, 1]); m.piece('robe', pli, 'c', tris=2600, h=.013, couches=[('d', lambda P: np.clip(-np.sin(np.arctan2(P[:, 0], P[:, 2]) * 14), 0, 1) * pas(.5, .2, P[:, 1]) * .5), ('e', lambda P: pas(.535, .545, P[:, 1]))])
    m.piece('ourlet', lambda P: tore((0, .11, 0), .44, .03, None, (1, .9))(P) - .012 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 22), 'e', tris=1100, h=.013); m.piece('ceinture', inter(.012, gonfle(robe, .018), lambda P: np.abs(P[:, 1] - .545) - .03), 'a', 'b', 500, .01); m.piece('lacet', un(*[fut((-.05, y, sol(.05, y, robe)), (.05, y + .05, sol(.05, y + .05, robe)), .011) for y in (.6, .66)], *[fut((.05, y, sol(.05, y, robe)), (-.05, y + .05, sol(.05, y + .05, robe)), .011) for y in (.6, .66)]), 'c', tris=400, h=.007, ombre=False)
    po = lambda x, y: un(su(.02, *[ell((x + d, y, sol(x, y, robe) + .015), (.033, .04, .026)) for d in (-.014, .014)])); m.piece('pommes', un(*[po(x, y) for x, y in ((-.2, .3), (.2, .3), (0, .24))]), 'r', 'b', 700, .008); m.piece('feuilles', un(*[ell((x + .015, y + .055, sol(x, y, robe) + .015), (.022, .012, .01), rot(z=35)) for x, y in ((-.2, .3), (.2, .3), (0, .24))]), '#4CAF50', tris=200, h=.006)
    t, tout = humain(m, robe, iris='#5A3216', manche='e', gant='p', bx=.25, by_=.71, leve=1.95, levre='#D3202F', by=.895, bl=.1, repos=.3, cils='h', bottes='c'); m.piece('manches', ell((0, -.03, 0), (.135, .13, .13)), 'c', tris=300, os='bras', couches=[('e', lambda P: np.clip(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 8), 0, 1) * .8)])
    chevelure(m, su(.06, ell((0, 1.17, -.06), (.51, .45, .43)), mir(ver([[.42, 1.15, .04, .14], [.46, .95, .04, .13], [.4, .82, .1, .08]])), ell((0, 1.0, -.2), (.44, .3, .28))), (mir(ell((.12, 1.03, .32), (.3, .38, .34))),), meches=16); m.piece('bandeau', inter(.012, ell((0, 1.17, -.06), (.535, .475, .455)), lambda P: np.abs(P[:, 2] - .02 + (P[:, 1] - 1.2) * .25) - .04, lambda P: 1.12 - P[:, 1]), 'c', 'b', 900, .011, cache='h')
    m.piece('noeud', un(mir(ell((.1, 1.7, -.08), (.11, .075, .05), rot(z=20))), boule(0, 1.66, -.07, .045)), 'c', 'b', 500, .01, cache='h'); reperes(m, t, tout, .4, .75); m.infos['t'][0:3] = [0, 1.46, -.03]
@sculpture
def lupin(m):
    k = TORSE(.27); m.piece('habit', k, 'c', tris=1300); m.piece('chemise', ecusson(k, colonne(poly2([[-.13, .85], [.13, .85], [.03, .36], [-.03, .36]])), .01), '#FFFFFF', tris=400, h=.01, dans=k); m.piece('revers', mir(ecusson(k, colonne(poly2([[.1, .85], [.19, .8], [.15, .66], [.03, .4], [.02, .42]])), .02)), 'd', 'b', 400, .01, dans=k)
    cape(m, 'c', 'a', .82, .1, .58); t, tout = humain(m, k, jambes='c', bottes='d', iris='#4A6FB5', manche='c', gant='e', joues=(.3, .98, .08), cils='h', bl=.12); chevelure(m, ell((0, 1.15, -.06), (.475, .42, .42)))
    z = sol(0, .77, k); m.piece('noeud', un(mir(ell((.07, .78, z + .03), (.07, .05, .03), rot(z=14))), boule(0, .78, z + .045, .03)), '#FFFFFF', tris=400, h=.009, cache='c'); m.piece('monocle', un(tore((.19, 1.12, .46), .155, .016, rot(x=90) @ rot(z=6)), ver([[.34, 1.08, .42, .008], [.42, .92, .3, .008], [.3, .74, .24, .008], [.12, .68, sol(.12, .68, k) + .01, .008]])), 'o', 'm', 900, .007, cache='l', ombre=False)
    m.piece('moustache', mir(ver([[.015, .985, sol(.02, .985, t) + .015, .022], [.09, .985, sol(.09, .985, t) + .012, .02], [.17, 1.01, sol(.17, 1.01, t) + .012, .008]])), 'h', tris=300, h=.008); f = ell((.17, .66, sol(.17, .66, k) + .02), (.035, .035, .025)); m.piece('rose', f, 'a', tris=160, h=.008)
    R = rot(z=-6); m.piece('chapeau', bouge(tour([[0, .5], [.3, .5], [.33, .48], [.31, .25], [.31, .02], [0, .0]], .95, vif=False), (0, 1.42, -.05), R), 'c', 'b', 1200, cache='h'); m.piece('bord', bouge(lambda P: tore((0, 0, 0), .4, .035, None, (1, .92))(P * A(1, 1.3, 1)) , (0, 1.43, -.05), R), 'c', 'b', 700, cache='h'); m.piece('fond', bouge(tour([[0, .02], [.4, .018], [.4, -.018], [0, -.02]], .92), (0, 1.43, -.05), R), 'c', tris=400, cache='h'); m.piece('ruban', bouge(tour([[0, .13], [.325, .13], [.328, .03], [0, .03]], .955), (0, 1.43, -.05), R), 'a', 'b', 500, .012, cache='h'); reperes(m, t, tout, .4, .74); m.infos['t'][0:3] = [0, 1.44, -.03]
@sculpture
def sherlock(m):
    ma = tour([[0, .85], [.17, .82], [.28, .66], [.32, .4], [.38, .16], [.36, .1], [0, .09]], .86); car = lambda P: ((np.abs((P[:, 0] * 9 + P[:, 2] * 3) % 1 - .5) < .12) | (np.abs((P[:, 1] * 9) % 1 - .5) < .12)).astype(F) * .55; m.piece('manteau', ma, 'c', tris=3600, h=.013, couches=[('e', car)]); pel = inter(.02, tour([[0, .88], [.2, .84], [.36, .7], [.45, .5], [.44, .46], [0, .46]], .84), lambda P: .5 + .02 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 8) - P[:, 1]); m.piece('pelerine', pel, 'c', tris=3600, h=.013, couches=[('e', car), ('d', lambda P: pas(.035, .0, np.abs(P[:, 0])) * (P[:, 2] > 0))])
    m.piece('boutons', un(*[boule(.0, y, sol(0, y, un(ma, pel)) + .005, .024) for y in (.72, .6, .38, .26)]), 'a', 'm', 400, .008); t, tout = humain(m, un(ma, pel), bottes='l', iris='#5B7A8C', manche='c', gant='p', bx=.36, by_=.66, leve=1.95, repos=.3, cils='h', bl=.1, by=.9, joues=(.3, .98, .08))
    chevelure(m, ell((0, 1.14, -.05), (.475, .42, .42))); m.piece('echarpe', tore((0, .79, .02), .19, .065, None, (1.1, .95)), 'g', tris=600, cache='c')
    cas = inter(.02, ell((0, 1.22, -.03), (.5, .43, .46)), lambda P: 1.33 - P[:, 1]); m.piece('casquette', cas, 'c', tris=3200, h=.013, cache='h', couches=[('e', car)]); vis = lambda s: ell((0, 1.335, s * .47 - .02), (.27, .035, .2), rot(x=s * 16)); m.piece('visieres', un(vis(1), vis(-1)), 'c', tris=1500, h=.012, cache='h', couches=[('e', car)]); m.piece('rabats', mir(inter(.015, ell((.02, 1.36, -.03), (.505, .3, .24)), lambda P: .3 - P[:, 0], lambda P: 1.37 - P[:, 1])), 'd', tris=700, cache='h'); m.piece('noeud', un(mir(ell((.08, 1.7, -.03), (.09, .045, .045), rot(z=24))), boule(0, 1.67, -.03, .035)), 'g', tris=400, h=.01, cache='h')
    pi = su(.02, ver([[.075, .885, sol(.08, .89, t) + .0, .017], [.15, .84, sol(.08, .89, t) + .1, .018], [.2, .8, sol(.08, .89, t) + .16, .024]]), ote(.012, tour([[0, .1], [.055, .1], [.062, .03], [.04, -.03], [0, -.045]], 1, (.215, .82, sol(.08, .89, t) + .18)), fut((.215, .87, sol(.08, .89, t) + .18), (.215, 1.0, sol(.08, .89, t) + .18), .036))); m.piece('pipe', pi, 'l', 'b', 900, .008); reperes(m, t, tout, .4, .74); m.infos['t'][0:3] = [0, 1.42, -.03]
@sculpture
def heros(m):
    k = tour([[0, .86], [.18, .83], [.37, .71], [.31, .52], [.23, .37], [.25, .3], [0, .24]], .78); m.piece('torse', k, 'c', 'b', 1700, couches=[('d', lambda P: pas(.6, .3, P[:, 1]) * .45)]); cape(m, 'a', 'a', .83, .1, .6)
    t, tout = humain(m, k, jambes='c', bottes='a', iris='#3B7F3A', manche='c', gant='a', bx=.36, by_=.72, leve=2.45, repos=.32, cils='#FFFFFF', paup='m', bl=.14, joues=(.3, .95, .08)); m.piece('gants', fut((0, -.2, 0), (0, -.29, 0), .1, .092), 'a', 'b', 300, .012, os='bras'); m.piece('slip', inter(.015, gonfle(su(.05, k, mir(fut((.14, .34, 0), (.15, .24, .01), .125))), .014), lambda P: P[:, 1] - .37, lambda P: .22 + .5 * np.abs(P[:, 0]) - P[:, 1]), 'a', 'b', 600, .012); ceinture(m, k, .37, 'e', 'e', .035)
    ec = [[.05, .8], [-.09, .63], [-.02, .63], [-.06, .48], [.1, .67], [.02, .67], [.07, .8]]; m.piece('ecu', ecusson(k, colonne(ov(0, .64, .16, .16)), .012), 'e', 'b', 500, .009, dans=k); m.piece('eclair', ecusson(k, colonne(lambda u, v: poly2(ec)(u, v)), .024, .02, .004), 'a', 'b', 400, .007, dans=k)
    mq = lambda u, v: np.minimum(ov(.19, 1.13, .19, .15, .15)(np.abs(u), v), np.maximum(np.abs(v - 1.15) - .05, np.abs(u) - .12)); m.piece('masque', ecusson(t, colonne(mq), .012, .04), 'm', 'b', 1300, .01, dans=t, cache='l')
    chevelure(m, su(.05, ell((0, 1.17, -.06), (.475, .42, .42)), ver([[-.22, 1.44, .22, .11], [0, 1.55, .3, .12], [.2, 1.56, .28, .09], [.3, 1.66, .24, .03]])), (ell((0, 1.0, .32), (.41, .38, .34)),)); reperes(m, t, tout, .4, .77); m.infos['t'][0:3] = [0, 1.46, -.03]
@sculpture
def ninja(m):
    k = TORSE(.27); m.piece('tenue', k, 'c', tris=1300, couches=[('d', lambda P: pas(.6, .3, P[:, 1]) * .5)]); trait(m, k, [(-.12, .83), (.0, .68), (.13, .48)], .02, 'd'); trait(m, k, [(.12, .83), (.04, .73)], .02, 'd'); m.piece('obi', inter(.012, gonfle(k, .025), lambda P: np.abs(P[:, 1] - .42) - .055), 'a', tris=600, h=.011); m.piece('pan', un(*[bouge(galette([[-.04, 0], [.04, 0], [.05, -.2], [-.03, -.22]], .03, r=.012, courbe=False), (.05, .42, sol(.05, .42, k) + .035), rot(z=a)) for a in (14, -10)]), 'a', tris=300, h=.01)
    t = ell((0, 1.1, .04), (.44, .42, .4)); fente = lambda P: ov(0, 1.13, .37, .155)(P[:, 0], P[:, 1]) + 9 * (P[:, 2] < 0); cag = su(.03, gonfle(t, .035), fut((0, .86, 0), (0, .76, 0), .17)); m.piece('cagoule', ote(.02, cag, fente), 'c', tris=3200, h=.013, couches=[('d', lambda P: np.clip(np.sin(P[:, 1] * 34 + 2 * P[:, 0]), 0, 1) * .3)])
    _, tout = humain(m, k, t, jambes='c', bottes='d', iris='#5A3216', manche='c', gant='p', nez=False, joues=None, oreilles=False, cils='h', visage_=False); visage(m, t, t, 1.13, .185, .115, .895, .115, iris='#5A3216', levre='#C4475E', paup='p', repos=.24, sourcils='h', bouche=False)
    m.piece('sourire', tube_peau(gonfle(t, .035), [(-.1, .9), (-.05, .87), (0, .862), (.05, .87), (.1, .9)], .011), 'd', tris=200, h=.008, ombre=False)
    m.piece('bandeau', inter(.012, gonfle(cag, .022), lambda P: np.abs(P[:, 1] - 1.345 + .12 * P[:, 2]) - .05), 'a', tris=1100, h=.011, cache='h'); m.piece('plaque', ecusson(gonfle(cag, .022), colonne(boite2(0, 1.315, .13, .04)), .014), 'e', 'm', 260, .008, cache='h'); m.piece('rubans', un(ver([[.05, 1.4, -.42, .045], [.25, 1.42, -.5, .04], [.44, 1.36, -.5, .035], [.62, 1.42, -.48, .012]]), ver([[.05, 1.38, -.42, .045], [.24, 1.3, -.5, .04], [.42, 1.2, -.5, .035], [.58, 1.22, -.48, .012]])), 'a', tris=700, h=.011, cache='h')
    R = rot(z=38); m.piece('fourreau', bouge(boite((0, -.05, 0), (.035, .55, .025), .02), (0, .72, -.34), R), 'd', 'b', 300, .011, cache='d'); m.piece('garde', bouge(tour([[0, .02], [.085, .015], [.085, -.015], [0, -.02]]), (-.31, 1.115, -.34), R), 'e', 'm', 200, .01, cache='d'); m.piece('poignee', bouge(boite((0, .13, 0), (.03, .13, .028), .02), (-.31, 1.115, -.34), R), 'a', tris=300, h=.01, cache='d', couches=[('e', lambda P: (np.abs((P[:, 1] * 16 + np.abs(P[:, 0] + .4) * 10) % 1 - .5) < .2) * .7)]); reperes(m, un(cag), tout, .4, .74)
@sculpture
def cheshire(m):
    tete, k = bete(1.1, (.6, .47, .46), .36); ray = lambda P: np.clip(np.sin(P[:, 1] * 24 + 2.2 * np.cos(P[:, 0] * 4)) * 2.2, 0, 1) * (1 - pas(.0, .12, .3 - np.hypot(P[:, 0], (P[:, 1] - 1.0) * 1.1) + 9 * (P[:, 2] < .1))) ; m.piece('corps', su(.05, k, mir(ell((.42, 1.52, -.0), (.15, .22, .08), rot(z=-24)))), 'c', tris=5200, h=.013, couches=[('d', ray)]); m.piece('oreilles', mir(ell((.415, 1.51, .055), (.085, .14, .05), rot(z=-24))), 'j', tris=300, h=.01)
    plaque(m, 'ventre', k, colonne(ov(0, .4, .2, .24)), 'e', .01, 500); q = ver([[.22, .2, -.3, .1], [.5, .22, -.34, .1], [.68, .45, -.3, .1], [.6, .72, -.26, .1], [.72, .9, -.24, .085]]); m.piece('queue', q, 'c', tris=1400, h=.013, couches=[('d', lambda P: np.clip(np.sin(P[:, 1] * 26 + P[:, 0] * 14) * 2.2, 0, 1))])
    m.piece('truffe', ell((0, 1.09, sol(0, 1.09, k) + .015), (.055, .038, .035)), 'j', 'b', 220, .008); visage(m, k, k, 1.24, .22, .125, .97, .2, iris='#F2C21F', paup='c', joues=(.42, 1.06, .09), crocs=0); D = lambda u, v: np.maximum(np.abs(u) - .33, np.maximum(v - (.985 + 1.25 * u * u), (.86 + 2.1 * u * u) - v)) * .7
    for h in ('sourire',): m.pieces = [q_ for q_ in m.pieces if q_['n'] != h]
    plaque(m, 'sourire', k, colonne(lambda u, v: D(u, v) - .012), NOIR, .012, 500, 'b'); plaque(m, 'sourire', k, colonne(D), BLANC, .018, 600, 'b', .007); [plaque(m, 'sourire', k, colonne(lambda u, v, x=x: np.maximum(D(u, v), np.abs(u - x) - .004)), NOIR, .021, 90, 'b', .006) for x in np.arange(-.24, .25, .08)]
    m.piece('moustaches', mir(un(*[ver([[.42, 1.04 - i * .05, .32, .009], [.58, 1.07 - i * .07, .3, .008], [.72, 1.05 - i * .1, .25, .004]]) for i in range(2)])), 'e', tris=400, h=.007, ombre=False); m.piece('pattes', mir(pied(.17, .12, .15, .09, .19, .08)), 'c', tris=500, couches=[('d', lambda P: np.clip(np.sin(P[:, 2] * 34) * 2, 0, 1) * .8)]); bras(m, .32, .66, .05, .24, .105, .085, .95, leve=2.2); reperes(m, tete, k, .36, .68)
@sculpture
def clochette(m):
    robe = tour([[0, .84], [.14, .81], [.23, .7], [.2, .55], [.33, .36], [.34, .3], [0, .29]], .88); fe = lambda P: robe(P) - .0; dent = lambda P: .3 + .1 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 4)) - P[:, 1]; m.piece('robe', inter(.015, fe, dent), 'c', tris=1900, h=.013, couches=[('d', lambda P: (1 - np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 4))) ** 3 * pas(.6, .4, P[:, 1]) * .8), ('p', lambda P: pas(.765, .775, P[:, 1]))]); m.piece('ceinture', inter(.012, gonfle(robe, .015), lambda P: np.abs(P[:, 1] - .55) - .025), 'a', 'm', 500, .01)
    aile = un(bouge(galette([[0, 0], [.2, .2], [.46, .42], [.6, .36], [.52, .1], [.25, -.04]], .035, r=.015), (.1, .68, -.3), rot(y=18, z=8)), bouge(galette([[0, 0], [.22, .0], [.42, -.1], [.42, -.26], [.24, -.3], [.08, -.16]], .035, r=.015), (.1, .66, -.3), rot(y=18))); m.piece('ailes', mir(aile), 'f', 'b', 1800, .011, couches=[('g', lambda P: pas(.2, .75, np.abs(P[:, 0])) * .7), ('#FFFFFF', lambda P: np.clip(np.sin(np.arctan2(P[:, 1] - .67, np.abs(P[:, 0])) * 14) * 3 - 2.2, 0, 1) * .8)])
    t, tout = humain(m, robe, jambes='d', bottes='a', iris='#3F9FD8', manche='p', gant=None, bx=.24, by_=.72, leve=2.1, repos=.4, levre='#E0457A', cils='i', bl=.11)
    chevelure(m, su(.05, ell((0, 1.17, -.06), (.48, .43, .42)), ver([[-.3, 1.36, .22, .1], [-.08, 1.42, .33, .11], [.14, 1.38, .36, .09], [.3, 1.26, .32, .05]])), (ell((.02, 1.0, .32), (.41, .39, .34)),)); m.piece('chignon', lambda P: ell((0, 1.72, -.06), (.2, .18, .19))(P) - .01 * np.sin(np.arctan2(P[:, 0], P[:, 1] - 1.72) * 3 + np.hypot(P[:, 0], P[:, 1] - 1.72) * 40), 'h', 'v', 900, .013, cache='h'); m.piece('ruban', tore((0, 1.59, -.06), .13, .035), 'c', 'b', 400, .011, cache='h')
    et = lambda x, y, z, r: bouge(galette([[np.cos(a) * q, np.sin(a) * q] for a, q in zip(np.arange(8) * np.pi / 4 + np.pi / 2, [r, r * .35] * 4)], .03, r=.008, courbe=False), (x, y, z)); m.piece('etincelles', un(et(.62, .3, .1, .08), et(-.66, .42, .05, .06), et(.74, 1.36, -.05, .07), et(-.7, 1.42, .0, .08)), 'a', 'l', 500, .008, ombre=False); reperes(m, t, tout, .4, .76); m.infos['t'][0:3] = [0, 1.46, -.03]; m.infos['vol'] = 1
@sculpture
def axolotl(m):
    tete, k = bete(1.12, (.62, .44, .44), .34, .12, .2); q = ver([[0, .4, -.28, .2], [.06, .36, -.52, .15], [.2, .42, -.72, .09], [.34, .54, -.8, .03]]); cr = inter(.03, ver([[0, .62, -.3, .12], [.06, .58, -.55, .17], [.2, .62, -.76, .13], [.36, .72, -.84, .04]]), lambda P: np.abs(P[:, 0] - .1 - .3 * pas(-.4, -.85, P[:, 2])) - .035)
    m.piece('corps', su(.06, k, q), 'c', tris=5200, h=.0135, couches=[('d', lambda P: np.maximum.reduce([1 - pas(r * .7, r, np.linalg.norm(P - A(x, y, z), axis=1)) for x, y, z, r in ((.2, 1.54, .1, .05), (.33, 1.47, .16, .035), (-.26, 1.53, .06, .045), (-.12, 1.56, .14, .03), (-.4, 1.42, .16, .03))]) * .55)]); m.piece('nageoire', cr, 'a', tris=600, h=.012)
    for s_ in (1, -1):
        for i, (y, a, l) in enumerate(((1.36, 42, .4), (1.18, 12, .44), (1.0, -16, .36))):
            c, n = np.cos(np.radians(a)), np.sin(np.radians(a)); t = [ver([[0, 0, 0, .062], [s_ * l * .5 * c, l * .5 * n + .03, -.03, .05], [s_ * l * c, l * n + .1, -.05, .022]])]
            for j in range(5):
                u = .28 + j * .16; b = A(s_ * l * u * c, l * u * n + .05 * u, -.03); t += [fut(b, b + A(s_ * .045 - sg * n * s_ * .1, sg * .105 * c + .03, .02), .032, .018) for sg in (1, -1)]
            m.piece('branchies', un(*t), 'a', tris=820, h=.0115, os='tige', pivot=(s_ * .53, y, -.02), couches=[('f', lambda P, l=l: pas(l * .45, l * 1.0, np.abs(P[:, 0])) * .8)])
    plaque(m, 'ventre', k, colonne(ov(0, .42, .2, .26)), 'e', .01, 600); m.piece('pieds', mir(su(.03, pied(.18, .06, .12, .08, .17), *[boule(.2 + d, .05, .25 - abs(d) * .3, .042) for d in (-.075, 0, .075)])), 'c', tris=800)
    visage(m, tete, tete, 1.16, .33, .12, 1.0, .17, iris='#3A2140', dents=False, joues=(.42, 1.01, .1), forme=(.9, 1.0, .6), avant=.5); bras(m, .3, .68, .05, .22, .08, .065, .85, leve=2.35); reperes(m, tete, k, .4, .74)
@sculpture
def capybara(m):
    tete = su(.1, boite((0, 1.25, -.06), (.4, .32, .39), .21), boite((0, 1.1, .22), (.32, .26, .36), .15)); corps = tour([[0, .98], [.26, .92], [.46, .66], [.52, .4], [.44, .14], [0, .05]], .92); k = su(.12, tete, corps); po = lambda P: (k(P) - .007 * np.abs(np.sin(P[:, 0] * 46 + 3 * np.sin(P[:, 1] * 9))) * np.abs(np.sin(P[:, 1] * 17 + P[:, 0] * 5))) * .92
    m.piece('corps', po, 'c', 'd', 5600, .0135, couches=[('d', lambda P: pas(1.42, 1.58, P[:, 1]) * .55 + pas(.45, .1, P[:, 1]) * .3), ('q', lambda P: pas(.4, .55, P[:, 2]) * pas(.92, 1.0, P[:, 1]) * pas(1.3, 1.14, P[:, 1]) * .75)])
    m.piece('oreilles', mir(ell((.33, 1.56, -.16), (.075, .085, .05), rot(z=-35, y=30))), 'd', tris=400, os='corps'); m.piece('dedans', mir(ell((.335, 1.56, -.125), (.045, .055, .03), rot(z=-35, y=30))), 'j', tris=200, h=.01, ombre=False)
    zt = sol(0, 1.24, tete); m.piece('truffe', ecusson(tete, colonne(ov(0, 1.255, .2, .075)), .012), 'n', 'b', 500, .009); m.piece('narines', mir(ell((.085, 1.255, zt + .012), (.036, .024, .016), rot(z=-24))), NOIR, tris=140, h=.007, ombre=False)
    plaque(m, 'ventre', k, colonne(ov(0, .42, .28, .28)), 'e', .01, 700); m.piece('pieds', mir(su(.025, pied(.22, .08, .15, .08, .18), *[boule(.24 + d, .055, .28 - abs(d) * .3, .045) for d in (-.08, 0, .08)])), 'q', tris=900)
    visage(m, k, tete, 1.4, .285, .088, 1.05, .12, iris='#3B2413', paup='c', repos=.42, joues=(.3, 1.02, .07), avant=.45, sourcils='q'); bras(m, .42, .68, .06, .2, .1, .08, .9, leve=2.3)
    m.piece('yuzu', lambda P: ell((0, 1.68, -.08), (.155, .135, .155))(P) - .004 * bruit(P, 30, 2), '#FFA62B', 'v', 700, .012, cache='h'); m.piece('yuzu', ell((.05, 1.83, -.03), (.075, .016, .035), rot(z=24, y=20)), '#3FA047', tris=140, h=.01, cache='h'); m.piece('yuzu', fut((0, 1.79, -.04), (0, 1.835, -.04), .014), '#7A4A24', tris=80, h=.01, cache='h'); reperes(m, boite((0, 1.25, -.06), (.4, .32, .39), .21), k, .31, .8, 0)
@sculpture
def pigeon(m):
    tete = ell((0, 1.26, .03), (.37, .37, .36)); corps = su(.1, ell((0, .56, 0), (.46, .43, .42)), ver([[0, .5, -.3, .2], [0, .42, -.56, .13], [0, .4, -.78, .07]])); k = su(.13, tete, corps, fut((0, 1.05, .03), (0, .74, .02), .27, .33))
    irise = lambda P: pas(.68, .78, P[:, 1] + .05 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 9)) * pas(1.06, .98, P[:, 1]); m.piece('corps', k, 'c', tris=5400, h=.0135, couches=[('f', irise), ('g', lambda P: irise(P) * pas(.92, .8, P[:, 1]) * .95), ('d', lambda P: pas(-.45, -.62, P[:, 2]))]); plaque(m, 'ventre', k, colonne(ov(0, .42, .27, .24)), 'e', .01, 700)
    bec(m, 1.13, .43, .1, .062, .27, 'n', tombe=12, sourit=.2); m.piece('cire', mir(ell((.04, 1.185, .43), (.05, .034, .055))), BLANC, 'v', 260, .009); m.piece('pattes', mir(su(.025, fut((.17, .16, .02), (.17, .05, .05), .045), *[fut((.17, .045, .06), (x, .035, z), .046, .034) for x, z in ((.08, .27), (.19, .31), (.29, .25), (.18, -.1))])), 'a', tris=900, h=.0115)
    visage(m, tete, tete, 1.34, .2, .135, 1.0, .1, iris='#F07A1E', bouche=False, joues=None, forme=(1, 1, .6)); al = su(.04, ell((0, -.18, 0), (.13, .24, .07)), *[fut((x, -.3, 0), (x * 1.4, -.46 + abs(x) * .4, .01), .05, .032) for x in (-.07, 0, .07)])
    m.piece('bras', al, 'c', tris=1000, os='bras', couches=[('d', lambda P: np.maximum(1 - pas(.018, .032, np.abs(P[:, 1] + .2)), 1 - pas(.018, .032, np.abs(P[:, 1] + .31))))]); m.infos.update(b=[.41, .78, .04], lv=2.3, br=.4, mn=[0, -.42, .04]); reperes(m, tete, k, .27, .9, .03)
@sculpture
def frites(m):
    def bac(P): y = P[:, 1]; l = .4 + .17 * np.clip((y - .1) / .95, 0, 1); e = .27 + .1 * np.clip((y - .1) / .95, 0, 1); ha = 1.12 - .1 * np.cos(np.clip(P[:, 0] / l, -1, 1) * np.pi / 2) * (P[:, 2] > 0) + .12 * (P[:, 2] < 0); q = np.stack([np.abs(P[:, 0]) - l + .09, np.abs(P[:, 2]) - e + .09], 1); return np.maximum(np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - .09, np.maximum(y - ha, .1 - y)) * .8
    b = bac
    m.piece('raies', un(*[inter(.004, gonfle(b, .007), lambda P, x=x: np.abs(P[:, 0] / (.4 + .17 * np.clip((P[:, 1] - .1) / .95, 0, 1)) - x) * .45 - .05, lambda P: P[:, 1] - .36 - .05 * np.cos(P[:, 0] * 6), lambda P: .12 - P[:, 1]) for x in (-.78, -.39, 0, .39, .78)]), 'e', tris=1500, h=.0115, ombre=False); m.piece('cornet', b, 'c', tris=3200, h=.0135, couches=[('d', lambda P: pas(.96, 1.05, P[:, 1]) * (P[:, 2] < .2) * .6)]); g = np.random.default_rng(7); L1, L2 = [], []
    for i, x in enumerate(np.linspace(-.43, .43, 8)):
        for j, z in enumerate((-.2, -.02, .15)):
            h = 1.36 + .2 * np.cos(x * 2.6) + g.uniform(-.1, .13) - .06 * j; (L1 if (i + j) % 2 else L2).append(boite((x * 1.08, (h + .8) / 2, z), (.034, (h - .8) / 2, .034), .014, rot(z=-x * 24 + g.uniform(-5, 5), x=-z * 30 + g.uniform(-4, 4))))
    m.piece('frites', un(*L1), 'a', tris=2200, h=.0125, couches=[('f', lambda P: pas(1.36, 1.6, P[:, 1]) * .5)]); m.piece('frites', un(*L2), 'g', tris=2200, h=.0125, couches=[('f', lambda P: pas(1.36, 1.6, P[:, 1]) * .5)])
    m.piece('pieds', mir(un(pied(.2, .07, .14, .08, .18), fut((.2, .2, 0), (.2, .07, .02), .07))), 'd', tris=800); f = b; visage(m, f, f, .78, .19, .14, .55, .12, iris='#5A3216', levre='d', joues=(.35, .62, .1)); bras(m, .52, .7, .03, .24, .08, .068, coul='a', leve=2.4); reperes(m, b, b, .3, .4, 0, dos=.75); m.infos['t'] = [0, 1.5, 0, .36, 1.6, 0]
if __name__ == '__main__':
    import time, warnings; warnings.filterwarnings('ignore')
    for n in sys.argv[1:] or FAIRE: t = time.time(); m = Modele(n); FAIRE[n](m); m.ecrire(ICI); print('   ', round(time.time() - t, 1), 's')
