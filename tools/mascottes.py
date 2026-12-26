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
if __name__ == '__main__':
    import time, warnings; warnings.filterwarnings('ignore')
    for n in sys.argv[1:] or FAIRE: t = time.time(); m = Modele(n); FAIRE[n](m); m.ecrire(ICI); print('   ', round(time.time() - t, 1), 's')
