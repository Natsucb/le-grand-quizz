"""Sculpte les accessoires des mascottes : python3 tools/accessoires.py [nom…]. Écrit modeles/<nom>.bin.
Repères. Tête : le crâne a un rayon de 1 à la hauteur 0. Lunettes : les yeux sont à x = ±1. Cou : on enroule autour d'un cylindre de rayon 1. Main et dos : grandeur nature, le point d'attache à 0."""
import sys, os, warnings; warnings.filterwarnings('ignore'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from modelage import *
from mascottes import ICI, NOIR, BLANC, colonne, ov
FAIRE = {}
def acc(**infos):
    def g(f): FAIRE[f.__name__.rstrip('_')] = (f, infos); return f
    return g
BORNES[:] = [A(-2.7, -2.7, -2.7), A(2.7, 2.7, 2.7)]
OR, ROUGE, BLEU, JAUNE = '#FFC42B', '#F0372B', '#2F6BFF', '#FFD02E'
def P_(m, f, coul, tris=600, mat='v', h=.03, c=()): m.piece('p', f, coul, mat, tris, h, c)
def D_(m, f, base, zones, tris=900, mat='v', h=.03):
    """Découpe f en zones de couleurs nettes. zones : [(couleur, g)], g négative dans la zone."""
    for c, g in zones: m.piece('p', (lambda g: lambda P: np.maximum(f(P), g(P)))(g), c, mat, tris // 2, h, ombre=False)
    m.piece('p', lambda P: np.maximum(f(P), -np.minimum.reduce([g(P) for _, g in zones])), base, mat, tris, h)
bande = lambda y, e: (lambda P: np.abs(P[:, 1] - y) - e)
def secteurs(n, r=1, d=0): return lambda P: -np.sin(np.arctan2(P[:, 0], P[:, 2]) * n + d) * r / n   # quartiers, un sur deux
tr = lambda pts, **o: tour(pts, 1, vif=True, **o)
def etoile(r, n=5, k=.45, t=np.pi / 2): return [(np.cos(t + i * np.pi / n) * (r if i % 2 == 0 else r * k), np.sin(t + i * np.pi / n) * (r if i % 2 == 0 else r * k)) for i in range(2 * n)]
def coeur(s=1): return [(s * .062 * 16 * np.sin(t) ** 3, s * .062 * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t) + 2)) for t in np.linspace(0, 2 * np.pi, 40, endpoint=False)]
anneau = lambda y, R, r, **o: tore((0, y, 0), R, r, **o)

# ---------- sur la tête
@acc()
def roi(m):
    P_(m, lambda P: np.maximum(np.abs(np.hypot(P[:, 0], P[:, 2]) - 1.02 - P[:, 1] * .1) - .055, np.maximum(-.12 - P[:, 1], P[:, 1] - (.42 + .4 * np.abs(((np.arctan2(P[:, 0], P[:, 2]) / 6.2832 * 8) % 1) * 2 - 1)))) * .6, OR, 2400, 'm', .032); P_(m, un(anneau(-.1, 1.02, .085), anneau(.24, 1.04, .05)), '#FFDD6B', 900, 'm')
    for i in range(8): a = (i + .0) * np.pi / 4; P_(m, boule(np.sin(a) * 1.1, .92, np.cos(a) * 1.1, .1), '#FFF6D8', 90, 'b'); P_(m, ell((np.sin(a + .39) * 1.07, .08, np.cos(a + .39) * 1.07), (.11, .11, .11)), (ROUGE, BLEU, '#23B57A')[i % 3], 90, 'b')
@acc()
def casquette(m):
    d = inter(.06, ell((0, -.05, 0), (1.14, 1.02, 1.14)), lambda P: -P[:, 1] - .1); P_(m, d, ROUGE, 1300); vis = inter(.05, lambda P: ell((0, 0, .95), (.92, 9, 1.15))(P), lambda P: np.abs(P[:, 1] + .02 + .2 * P[:, 0] ** 2 + .17 * np.maximum(P[:, 2] - .8, 0)) - .055, lambda P: .6 - P[:, 2]); P_(m, vis, '#FFC42B', 900, h=.026); P_(m, boule(0, .98, 0, .09), '#FFC42B', 120); P_(m, bouge(galette(etoile(.3), .12, r=.04, courbe=False), (0, .42, 1.02), rot(x=-22)), '#FFFFFF', 400, h=.022)
@acc()
def beret(m): P_(m, su(.12, ell((-.18, .32, -.05), (1.42, .42, 1.3), rot(z=9)), ell((0, .0, 0), (1.05, .25, 1.05))), '#D8283C', 1600, 'd', c=[('#A3152A', lambda P: 1 - pas(-.1, .15, P[:, 1]))]); P_(m, anneau(-.1, 1.02, .1), '#3A1020', 700, 'd'); P_(m, fut((-.22, .7, -.05), (-.3, .95, -.05), .06, .05), '#A3152A', 140, 'd')
@acc()
def hautforme(m): P_(m, inter(.08, lambda P: np.hypot(P[:, 0], P[:, 2]) - (.98 + .12 * pas(.2, 1.6, P[:, 1])), lambda P: P[:, 1] - 1.62, lambda P: -.1 - P[:, 1]), '#2A2148', 1200, 'v'); P_(m, lambda P: np.maximum(np.hypot(P[:, 0], P[:, 2]) - 1.58, np.abs(P[:, 1] + .04 - .17 * (P[:, 0] / 1.5) ** 2) - .06) * .9, '#2A2148', 1100, 'v'); P_(m, inter(.03, tour([[0, .42], [1.05, .42], [1.05, .1], [0, .1]], 1, vif=True), lambda P: .12 - P[:, 1]), '#E8447F', 500, 'b')
@acc()
def fete(m):
    c = lambda P: np.maximum((np.hypot(P[:, 0], P[:, 2]) - .82 * (1 - (P[:, 1] + .05) / 1.95)) * .9, -.05 - P[:, 1]); D_(m, c, '#7C5CFF', [(JAUNE, lambda P: (.17 - np.abs(((P[:, 1] * 1.9 + np.arctan2(P[:, 0], P[:, 2]) / 6.2832) % 1) - .5)) * .4)], 1500, h=.026); P_(m, lambda P: boule(0, 1.86, 0, .24)(P) - .06 * bruit(P, 16, 1), '#FF5FA2', 700, 'd', .03); P_(m, un(*[boule(np.sin(a) * .84, -.03, np.cos(a) * .84, .13) for a in np.arange(14) * 6.2832 / 14]), '#FF5FA2', 1500, 'd')
@acc()
def cowboy(m): P_(m, lambda P: (np.maximum(np.hypot(P[:, 0] * .95, P[:, 2] * 1.05) - 1.75, np.abs(P[:, 1] - .42 * (np.abs(P[:, 0]) / 1.6) ** 2.4 + .05 + .12 * (P[:, 2] / 1.6) ** 2) - .065)) * .75, '#B5723A', 1700, 'd'); P_(m, ote(.2, inter(.12, ell((0, .1, 0), (1.08, 1.2, 1.0)), lambda P: -.05 - P[:, 1]), ell((0, 1.4, .1), (.2, .42, .9)), mir(ell((.62, 1.05, .75), (.25, .35, .3)))), '#B5723A', 1500, 'd', c=[('#8A5226', lambda P: pas(.9, 1.25, P[:, 1]) * .5)]); P_(m, inter(.02, gonfle(ell((0, .1, 0), (1.08, 1.2, 1.0)), .04), lambda P: np.abs(P[:, 1] - .17) - .11), '#4B2412', 700); P_(m, bouge(galette(etoile(.2), .1, r=.03, courbe=False), (0, .2, 1.06)), OR, 260, 'm', .02)
@acc()
def sombrero(m):
    y = lambda P: .5 * np.clip((np.hypot(P[:, 0], P[:, 2]) - 1.1) / 1.0, 0, 2) ** 1.6 - .04; D_(m, lambda P: np.maximum(np.hypot(P[:, 0], P[:, 2]) - 2.05, np.abs(P[:, 1] - y(P)) - .06) * .7, '#F2C14E', [(ROUGE, lambda P: np.abs(np.hypot(P[:, 0], P[:, 2]) - 1.75) - .1), ('#23A05A', lambda P: np.abs(np.hypot(P[:, 0], P[:, 2]) - 1.45) - .06)], 1600, 'd', .036); D_(m, tour([[0, 1.5], [.3, 1.44], [.62, .8], [.95, .1], [1.0, -.06], [0, -.08]]), '#F2C14E', [('#23A05A', bande(.62, .08))], 900, 'd'); P_(m, anneau(.12, .97, .1), ROUGE, 600, 'd')
    P_(m, un(*[boule(np.sin(a) * 2.02, .4, np.cos(a) * 2.02, .1) for a in np.arange(18) * 6.2832 / 18]), '#FFFFFF', 1300, 'd', .036)
@acc()
def toque(m): P_(m, su(.1, *[ell((np.sin(a) * .62, .98, np.cos(a) * .62), (.55, .46, .55)) for a in np.arange(7) * .8976], ell((0, 1.1, 0), (.8, .5, .8))), '#FFFFFF', 2200, 'd', c=[('#C9CCE6', lambda P: (1 - pas(.45, .9, P[:, 1])) * .5)]); P_(m, lambda P: np.maximum(np.hypot(P[:, 0], P[:, 2]) - 1.04 - .015 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 30), np.abs(P[:, 1] - .27) - .38) * .8, '#FFFFFF', 1500, 'd', c=[('#C9CCE6', lambda P: (np.sin(np.arctan2(P[:, 0], P[:, 2]) * 30) < -.5) * .5)])
@acc()
def bonnet(m):
    d = lambda P: (inter(.05, ell((0, -.05, 0), (1.12, 1.25, 1.12)), lambda P: -P[:, 1])(P) - .035 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 12))) * .8; D_(m, d, '#2F9BE8', [('#FFFFFF', bande(.5, .1)), (ROUGE, bande(.8, .07))], 1500, 'd', .032); P_(m, lambda P: (tore((0, .02, 0), 1.06, .19)(P) - .035 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 14))) * .8, '#FFFFFF', 1700, 'd', .032); P_(m, lambda P: (boule(0, 1.36, 0, .33)(P) - .06 * bruit(P, 14, 3)) * .8, '#FFFFFF', 900, 'd', .034)
@acc()
def perenoel(m):
    P_(m, inter(.02, ver([[0, -.15, 0, 1.03], [0, .4, 0, .93], [.08, .85, 0, .7], [.32, 1.24, 0, .46], [.72, 1.36, 0, .3], [1.05, 1.14, .04, .19], [1.18, .84, .06, .13]], 34), lambda P: -.06 - P[:, 1]), '#E3262E', 2000, 'd', .034, c=[('#A3121F', lambda P: (1 - pas(.15, .6, P[:, 1])) * .55)]); P_(m, lambda P: (tore((0, .04, 0), 1.06, .23)(P) - .055 * bruit(P, 9, 2)) * .8, '#FFFFFF', 1900, 'd', .032); P_(m, lambda P: (boule(1.2, .66, .06, .29)(P) - .06 * bruit(P, 13, 3)) * .8, '#FFFFFF', 900, 'd', .032)
@acc()
def rennes(m):
    P_(m, inter(.03, lambda P: np.abs(np.hypot(P[:, 0] / 1.07, (P[:, 1] + .05) / 1.1) - 1) - .055, lambda P: np.abs(P[:, 2]) - .15, lambda P: -.1 - P[:, 1]), '#E3262E', 1000, 'd'); P_(m, mir(su(.07, ver([[.5, .85, 0, .15], [.66, 1.25, 0, .14], [.98, 1.62, 0, .12], [1.08, 2.02, 0, .09]]), ver([[.7, 1.3, 0, .11], [.55, 1.65, 0, .1], [.56, 1.92, 0, .08]]), ver([[.9, 1.5, 0, .1], [1.3, 1.55, 0, .1], [1.52, 1.76, 0, .075]]))), '#9A6238', 2200, 'v', .03, c=[('#D9A066', lambda P: pas(1.5, 2.1, P[:, 1]) * .7)])
    P_(m, mir(su(.03, ell((1.08, .62, .05), (.36, .15, .1), rot(z=20)))), '#9A6238', 500, 'v'); P_(m, mir(ell((1.1, .62, .13), (.23, .08, .05), rot(z=20))), '#FFC9B0', 240, 'v'); P_(m, un(*[boule(x, 1.2 + .03 * (1 - abs(x) * 3), .12, .085) for x in (-.24, 0, .24)]), '#2FA35A', 400, 'b')
@acc()
def fleurs(m):
    P_(m, un(*[tore((0, .03 * s, 0), 1.0, .045, rot(x=4 * s, z=4 * s)) for s in (-1, 1)]), '#3E9E45', 800, 'd')
    for i in range(9):
        a = (i + .5) * 6.2832 / 9; c = ('#FF6FA8', '#FFD84A', '#FFFFFF', '#FF7A3D', '#9C7CFF')[i % 5]; R = rot(y=np.degrees(a)) @ rot(x=-28); C = A(np.sin(a) * 1.05, .08, np.cos(a) * 1.05); r = .3 if i % 2 else .37
        P_(m, un(*[ell(C + R @ A(np.cos(b) * r * .52, np.sin(b) * r * .52, .03), (r * .4, r * .4, .07), R) for b in np.arange(5) * 1.2566]), c, 330, 'd', .03); P_(m, ell(C + R @ A(0, 0, .09), (r * .3, r * .3, .08), R), '#FFB31F' if c != '#FFD84A' else '#A8501A', 70, 'd', .03)
@acc()
def viking(m):
    P_(m, inter(.05, ell((0, -.08, 0), (1.1, 1.08, 1.1)), lambda P: -P[:, 1] - .12), '#B9C3DA', 1100, 'm'); P_(m, un(anneau(-.05, 1.1, .12), inter(.03, gonfle(ell((0, -.08, 0), (1.1, 1.08, 1.1)), .06), mir(lambda P: P[:, 0] - .11), lambda P: -P[:, 1])), OR, 1300, 'm'); P_(m, un(*[boule(np.sin(a) * 1.2, -.05, np.cos(a) * 1.2, .06) for a in np.arange(12) * .5236]), '#FFF0B8', 700, 'm')
    P_(m, mir(ver([[1.0, .3, 0, .27], [1.45, .42, 0, .24], [1.75, .8, 0, .16], [1.72, 1.25, 0, .03]])), '#FFF3DC', 1100, 'b', c=[('#C99A62', lambda P: 1 - pas(1.0, 1.5, np.abs(P[:, 0]) + P[:, 1] * .3))])
@acc()
def pirate(m):
    b = lambda P: (np.maximum(np.hypot(P[:, 0] / 1.75, P[:, 2] / 1.15) - 1, 0) * 0 + inter(.1, lambda P: np.abs(P[:, 2] - 1.12 + .62 * (P[:, 0] / 1.6) ** 2) - .1, lambda P: P[:, 1] - (1.28 - .85 * (np.abs(P[:, 0]) / 1.7) ** 2), lambda P: np.abs(P[:, 0]) - 1.72, lambda P: -.12 - P[:, 1] + .12 * (P[:, 0] / 1.6) ** 2)(P)) * .85; P_(m, b, '#241B3D', 1700, 'd'); P_(m, inter(.1, ell((0, 0, -.05), (1.12, 1.0, 1.12)), lambda P: -.12 - P[:, 1]), '#241B3D', 700, 'd')
    P_(m, inter(.02, gonfle(b, .03), lambda P: np.abs(P[:, 1] - (1.24 - .85 * (np.abs(P[:, 0]) / 1.7) ** 2)) - .07), OR, 900, 'm'); s = .32; z = 1.22; P_(m, un(su(.03, ell((0, .66, z), (s, s * .85, .07)), boite((0, .42, z), (.16, .13, .06), .04)), fut((-.4, .2, z), (.4, .42, z), .05), fut((.4, .2, z), (-.4, .42, z), .05)), '#FFFFFF', 900, h=.024); P_(m, un(mir(ell((.12, .64, z + .06), (.085, .095, .04))), ell((0, .5, z + .06), (.035, .045, .03))), NOIR, 260, h=.02)
@acc()
def sorcier(m): P_(m, inter(.02, ver([[0, -.2, 0, 1.02], [.0, .5, 0, .72], [.06, 1.1, 0, .45], [.22, 1.6, 0, .26], [.52, 1.85, 0, .12], [.72, 1.72, 0, .05]], 26), lambda P: -.06 - P[:, 1]), '#4B2FA8', 1900, 'd', .036, c=[('#7C5CFF', lambda P: pas(1.0, 1.9, P[:, 1]) * .6)]); P_(m, lambda P: np.maximum(np.hypot(P[:, 0], P[:, 2]) - 1.85, np.abs(P[:, 1] + .06 - .1 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 3) * pas(1, 1.8, np.hypot(P[:, 0], P[:, 2]))) - .06) * .8, '#4B2FA8', 1700, 'd', .036); P_(m, anneau(.12, .95, .11), OR, 600, 'b'); [P_(m, bouge(galette(etoile(r), .1, r=.03, courbe=False), (x, y, z), rot(x=-24)), JAUNE, 260, 'l', .02) for x, y, z, r in ((-.28, .62, .66, .2), (.3, .95, .5, .14), (.42, .42, .72, .13))]
@acc()
def aureole(m): P_(m, anneau(.75, .85, .1), '#FFE27A', 900, 'l')
@acc(pose='oreilles')
def casque(m): P_(m, inter(.02, lambda P: np.abs(np.hypot(P[:, 0] / 1.06, P[:, 1] / 1.1) - 1) - .045, lambda P: np.abs(P[:, 2]) - .13, lambda P: -.1 - P[:, 1]), '#2A2148', 1000, 'v'); P_(m, mir(fut((1.0, 0, 0), (1.13, 0, 0), .33)), '#FF3D7F', 900, 'b'); P_(m, mir(fut((1.16, 0, 0), (1.2, 0, 0), .24)), '#FFFFFF', 500, 'b'); P_(m, mir(bouge(tore((0, 0, 0), .3, .1, rot(z=90)), (.98, 0, 0))), '#2A2148', 900, 'd')
@acc()
def galette_(m): P_(m, lambda P: np.maximum(np.abs(np.hypot(P[:, 0], P[:, 2]) - 1.03 - P[:, 1] * .04) - .035, np.maximum(-.12 - P[:, 1], P[:, 1] - (.34 + .5 * np.abs(((np.arctan2(P[:, 0], P[:, 2]) / 6.2832 * 9) % 1) * 2 - 1) ** 1.3))) * .55, '#F5B93A', 2600, 'v', .03); P_(m, lambda P: np.maximum(np.abs(np.hypot(P[:, 0], P[:, 2]) - 1.05) - .035, np.abs(P[:, 1] - .1) - .075), '#D9432F', 900, 'v', .024); P_(m, un(*[boule(np.sin(a) * 1.07, .84, np.cos(a) * 1.07, .095) for a in np.arange(9) * 6.2832 / 9]), '#D9432F', 900, 'v')
@acc()
def bob(m): P_(m, su(.06, tour([[0, .82], [.72, .8], [.9, .62], [1.05, -.02], [0, -.06]], 1), lambda P: np.maximum(np.abs(P[:, 1] + .02 + .5 * (np.hypot(P[:, 0], P[:, 2]) - 1.0)) - .05, np.maximum(np.hypot(P[:, 0], P[:, 2]) - 1.58, .9 - np.hypot(P[:, 0], P[:, 2]))) * .8), '#2FA7A9', 2600, 'd', .032); P_(m, un(*[tore((0, -.02 - .5 * (R - 1.0) + .045, 0), R, .022) for R in (1.2, 1.38)]), '#FFF0D2', 1500, 'd', .02); P_(m, inter(.02, gonfle(tour([[0, .82], [.72, .8], [.9, .62], [1.05, -.02], [0, -.06]], 1), .035), lambda P: np.abs(P[:, 1] - .14) - .1), '#F0802F', 700, 'd')
@acc()
def bain(m): c = su(.1, ell((0, .5, -.05), (.62, .42, .78)), ver([[0, .7, -.6, .24], [0, .98, -.86, .06]])); P_(m, c, '#FFCF2E', 1600, 'b', .034); P_(m, ell((0, 1.18, .36), (.42, .4, .42)), '#FFCF2E', 900, 'b', .032); P_(m, mir(ell((.6, .58, -.1), (.13, .24, .42), rot(z=-12))), '#F2B313', 500, 'b'); P_(m, su(.05, ell((0, 1.12, .8), (.24, .06, .2)), ell((0, 1.06, .76), (.18, .05, .16))), '#F0802F', 320, 'b', .024); P_(m, mir(boule(.2, 1.3, .7, .065)), NOIR, 160, 'b', .02); P_(m, mir(boule(.215, 1.325, .75, .024)), BLANC, 60, 'b', .014)

# ---------- sur les yeux
def verres(m, g, monture, verre, e=.13, mat='b', branches=True, pont=True, teinte=None):
    """g(x, y) : le contour d'un verre centré en (1, 0)."""
    s = lambda u, v: g(np.abs(u), v); P_(m, inter(.05, colonne(lambda u, v: np.abs(s(u, v)) - e / 2), lambda P: np.abs(P[:, 2]) - .16), monture, 2000, mat, .024)
    if verre: P_(m, inter(.02, colonne(s), lambda P: np.abs(P[:, 2]) - .07), verre, 600, 'b', .026, c=[('#FFFFFF', teinte)] if teinte else ())
    if pont: P_(m, ver([[-.3, .12, .02, .07], [0, .22, .06, .07], [.3, .12, .02, .07]]), monture, 160, mat, .024)
    if branches: P_(m, mir(fut((1.78, .1, 0), (1.95, .1, -2.4), .07)), monture, 200, mat, .03)
eclat = lambda P: (1 - pas(.03, .1, np.abs(np.abs(P[:, 0]) * 0 + (P[:, 0] % 2 - 1) * .8 - P[:, 1] + .35))) * .55
@acc()
def rondes(m): verres(m, ov(1, 0, .84, .92), '#E8447F', None, .17)
@acc()
def soleil(m): verres(m, lambda u, v: poly2(lisse([[.18, .5, 0], [1, .62, 0], [1.88, .62, 0], [1.8, -.3, 0], [1.2, -.78, 0], [.55, -.62, 0], [.2, -.05, 0], [.18, .5, 0]], 40)[:-1, :2])(u, v), '#1B1036', '#2A2050', .16, teinte=eclat)
@acc()
def coeurs(m): verres(m, lambda u, v: poly2(coeur(1))((u - 1) / .92, v) * .9, '#FF2F6B', '#FF7DA8', .17, teinte=eclat)
@acc()
def etoiles(m): verres(m, lambda u, v: poly2(etoile(1.08, 5, .56))(u - 1, v - .02), OR, '#7C5CFF', .16, 'm', teinte=eclat)
@acc()
def pixels(m):
    c = [(x, 2) for x in range(-9, 10)] + [(s * x, y) for s in (1, -1) for y, a, b in ((1, 1, 8), (0, 2, 8), (-1, 3, 7)) for x in range(a, b + 1)] ; q = .21; g = lambda u, v: np.minimum.reduce([np.maximum(np.abs(u - x * q) - q / 2 - .004, (np.abs(v - y * q * 1.35) - q * .675 - .004) * .8) for x, y in c]); P_(m, inter(.01, colonne(g), lambda P: np.abs(P[:, 2]) - .14), '#17102E', 1200, 'b', .024); w = [(s * 5 + d, 1 - k) for s in (1, -1) for d, k in ((-2, 0), (-1, 1), (0, 0), (1, 1))]; w = [(5 + d - (0 if s else 10), 1 - k) for s in (1, 0) for d, k in ((-2, 0), (-1, 1), (0, 0))]
    P_(m, un(*[boite((x * q, y * q * 1.35, .15), (q / 2, q * .675, .03), .01) for x, y in w]), '#FFFFFF', 400, 'b', .022)
@acc()
def monocle(m): P_(m, bouge(tore((0, 0, 0), .86, .1, rot(x=90)), (1, 0, .05)), OR, 1000, 'm', .028); P_(m, ver([[1.8, -.2, .02, .035], [1.95, -.9, .0, .035], [1.75, -1.7, -.1, .035], [1.5, -2.2, -.2, .035]]), OR, 400, 'm', .024)
@acc()
def ski(m): g = lambda u, v: np.maximum(poly2(lisse([[0, .82, 0], [1, .86, 0], [1.9, .6, 0], [2.0, -.2, 0], [1.4, -.86, 0], [.45, -.8, 0], [0, -.42, 0], [-.45, -.8, 0], [-1.4, -.86, 0], [-2.0, -.2, 0], [-1.9, .6, 0], [-1, .86, 0], [0, .82, 0]], 60)[:-1, :2])(u, v), -9); P_(m, inter(.08, colonne(lambda u, v: np.abs(g(u, v)) - .13), lambda P: np.abs(P[:, 2]) - .3), '#FFFFFF', 1800, 'v', .028); P_(m, inter(.04, colonne(g), lambda P: np.abs(P[:, 2]) - .16), '#FF7A2B', 900, 'b', .03, c=[('#FF2F8B', lambda P: pas(-.7, .7, P[:, 0] * .3 + P[:, 1])), ('#FFFFFF', lambda P: (1 - pas(.05, .14, np.abs(P[:, 0] * .8 - P[:, 1] + .5))) * .6)]); P_(m, mir(boite((2.0, .1, -1.2), (.07, .3, 1.2), .05)), '#1B1036', 400, 'd', .034)
@acc()
def cinema(m):
    g = lambda u, v: np.maximum(np.abs(u - 1) - .74, np.abs(v + .02) - .56) - .08; s = lambda u, v: g(np.abs(u), v); P_(m, inter(.03, ote(.02, boite((0, 0, 0), (2.02, .84, .13), .1), colonne(s), ell((0, -.85, 0), (.32, .45, 1))), lambda P: np.abs(P[:, 2]) - .13), '#FFFFFF', 1500, 'v', .026)
    for sg, c in ((1, '#2F8BFF'), (-1, '#F0372B')): P_(m, boite((sg, -.02, 0), (.82, .64, .05), .04), c, 200, 'b', .028, c=[('#FFFFFF', eclat)])
    P_(m, mir(boite((1.98, .2, -1.2), (.04, .14, 1.2), .03)), '#FFFFFF', 200, 'v', .034)
@acc()
def farces(m): verres(m, ov(1, 0, .8, .84), '#2B1522', None, .2); P_(m, su(.12, ell((0, -.52, .42), (.36, .4, .42)), ell((0, -.12, .16), (.2, .4, .2))), '#F2B08C', 900, 'v', .028, c=[('#E5786A', lambda P: pas(.5, .85, P[:, 2]) * .6)]); P_(m, lambda P: (mir(ver([[0, -1.0, .34, .2], [.45, -1.08, .3, .19], [.85, -1.2, .16, .08]]))(P) - .035 * np.abs(np.sin(P[:, 0] * 16))) * .8, '#3A2418', 1200, 'd', .026); P_(m, mir(lambda P: (ver([[.42, 1.02, .06, .11], [1.0, 1.24, .08, .15], [1.62, 1.04, .0, .08]])(P) - .03 * np.abs(np.sin(P[:, 0] * 17))) * .8), '#3A2418', 900, 'd', .026)
@acc()
def tuba(m): g = lambda u, v: np.maximum(poly2(lisse([[0, .84, 0], [1.2, .86, 0], [1.92, .5, 0], [1.86, -.3, 0], [1.2, -.8, 0], [.4, -.72, 0], [0, -.5, 0], [-.4, -.72, 0], [-1.2, -.8, 0], [-1.86, -.3, 0], [-1.92, .5, 0], [-1.2, .86, 0], [0, .84, 0]], 60)[:-1, :2])(u, v), -9); P_(m, inter(.06, colonne(lambda u, v: np.abs(g(u, v)) - .11), lambda P: np.abs(P[:, 2] - .08) - .24), '#D9432F', 1900, 'b', .026); P_(m, inter(.03, colonne(g), lambda P: np.abs(P[:, 2] - .08) - .06), '#A9E4F2', 700, 'b', .026, c=[('#FFFFFF', eclat)]); P_(m, ver([[1.0, -1.35, .3, .13], [1.9, -1.3, .1, .14], [2.35, -.5, -.05, .14], [2.4, .8, -.1, .14], [2.35, 2.1, -.2, .14]]), '#FFC24A', 900, 'b', .03); P_(m, ver([[2.38, 1.6, -.17, .16], [2.35, 2.14, -.2, .16]]), '#D9432F', 260, 'b', .03)

# ---------- autour du cou
@acc()
def echarpe(m):
    ra = lambda P: (np.sin(np.arctan2(P[:, 0], P[:, 2]) * 9) > 0) * 1.; D_(m, su(.1, tore((0, .1, 0), 1.12, .26), tore((0, -.1, 0), 1.18, .25, rot(x=4))), ROUGE, [('#FFFFFF', secteurs(9, 1.1))], 2400, 'd', .04); P_(m, su(.05, ell((.45, -.2, 1.25), (.3, .3, .2))), ROUGE, 260, 'd')
    D_(m, boite((.5, -.95, 1.18), (.25, .75, .1), .08, rot(z=6)), ROUGE, [('#FFFFFF', lambda P: -np.sin(P[:, 1] * 11) / 11)], 700, 'd'); P_(m, un(*[fut((.62 + d, -1.62, 1.18), (.64 + d * 1.1, -1.9, 1.18), .05, .04) for d in (-.2, -.1, 0, .1, .2)]), '#FFFFFF', 400, 'd', .026)
@acc()
def noeudpap(m): z = 1.16; P_(m, un(mir(bouge(galette([(0, .13), (.5, .4), (.82, .42), (.86, 0), (.82, -.42), (.5, -.4), (0, -.13)], .34, r=.13), (.1, 0, z)))), '#7C5CFF', 1300, 'b', c=[('#5B3FD0', lambda P: 1 - pas(.15, .5, np.abs(P[:, 0])))]); P_(m, ell((0, 0, z + .08), (.2, .25, .2)), '#5B3FD0', 260, 'b'); P_(m, tore((0, 0, 0), 1.02, .07), '#5B3FD0', 600, 'd')
@acc()
def cravate(m): P_(m, inter(.06, galette([(-.24, -.02), (.24, -.02), (.16, -.42), (-.16, -.42)], .3, 1.14, .08, courbe=False)), '#2F6BFF', 300, 'b'); D_(m, galette([(-.15, -.4), (.15, -.4), (.36, -1.9), (0, -2.35), (-.36, -1.9)], .17, 1.1, .06, courbe=False), '#2F6BFF', [('#FFFFFF', lambda P: (.55 - np.sin((P[:, 1] + P[:, 0] * .8) * 11)) / 14)], 800, 'b'); P_(m, tore((0, .02, 0), 1.05, .13), '#FFFFFF', 900, 'v')
@acc()
def medaille(m):
    c = lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - .75 - .62 * (P[:, 1] + .3)) * .85 - .1, np.abs(P[:, 2] - 1.08) - .06); D_(m, inter(.03, c, lambda P: np.abs(P[:, 1] + .82) - .62), '#2F6BFF', [('#FFFFFF', lambda P: np.abs(np.abs(P[:, 0]) - .75 - .62 * (P[:, 1] + .3)) * .85 - .035)], 700, 'd'); P_(m, tore((0, -.12, 0), 1.03, .1), '#2F6BFF', 700, 'd'); y = -1.75; P_(m, un(fut((0, y, 1.08), (0, y, 1.2), .46)), OR, 700, 'm'); P_(m, bouge(tore((0, 0, 0), .44, .07, rot(x=90)), (0, y, 1.24)), '#FFE28A', 600, 'm'); P_(m, bouge(galette(etoile(.27), .12, r=.03, courbe=False), (0, y, 1.3)), '#FFF3C4', 300, 'm', .024)
@acc()
def collier(m):
    for i in range(16):
        a = (i + .5) * 6.2832 / 16; c = ('#FF5FA2', '#FFD02E', '#FFFFFF', '#FF7A3D')[i % 4]; R = rot(y=np.degrees(a)); C = A(np.sin(a) * 1.2, -.05 - .1 * np.cos(a), np.cos(a) * 1.2); P_(m, un(*[ell(C + R @ A(np.cos(b) * .17, np.sin(b) * .17, 0), (.15, .15, .1), R) for b in np.arange(5) * 1.2566]), c, 260, 'd', .034); P_(m, ell(C + R @ A(0, 0, .1), (.09, .09, .06), R), '#FFB31F' if i % 4 != 1 else '#E8447F', 50, 'd', .03)
@acc()
def bandana(m): P_(m, su(.05, tore((0, .02, 0), 1.08, .17)), '#E5342B', 1000, 'd', .036); P_(m, galette([(-.95, .02), (0, .12), (.95, .02), (.5, -.62), (0, -1.3), (-.5, -.62)], .16, 1.14, .06), '#E5342B', 1100, 'd'); P_(m, un(*[ell((x, y, 1.24), (.07, .07, .04)) for x, y in ((0, -.3), (-.32, -.35), (.32, -.35), (-.16, -.62), (.16, -.62), (0, -.92), (-.6, -.18), (.6, -.18))]), '#FFFFFF', 600, 'd', .02)
@acc()
def grelot(m): P_(m, lambda P: tore((0, 0, 0), 1.06, .15, e=(1, 1))(P), '#E5342B', 1200, 'v', .034); P_(m, un(*[boule(np.sin(a) * 1.2, 0, np.cos(a) * 1.2, .05) for a in np.arange(1, 15) * 6.2832 / 15]), OR, 700, 'm', .02); b = lambda P: boule(0, -.36, 1.3, .32)(P); P_(m, ote(.03, su(.03, b, tore((0, -.36, 1.3), .32, .045)), boite((0, -.6, 1.3), (.22, .09, 1), .04), boule(0, -.52, 1.6, .09)), OR, 1300, 'm', .02); P_(m, boule(0, -.5, 1.3, .12), '#7A4A10', 150, 'm', .02)
@acc()
def chaine(m):
    n = 22
    for i in range(n): a = i * 6.2832 / n; v = np.cos(a); R = rot(y=np.degrees(a)) @ rot(z=90 if i % 2 else 0, x=20 if i % 2 else 0); P_(m, bouge(tore((0, 0, 0), .13, .05, rot(x=90), (1.35, 1)), (np.sin(a) * 1.2, -.05 - .42 * max(v, 0) ** 2, v * 1.26), R), OR, 170, 'm', .024)
    P_(m, bouge(galette(etoile(.42, 5, .5), .14, r=.04, courbe=False), (0, -.92, 1.3)), OR, 600, 'm', .024); P_(m, boule(0, -.92, 1.38, .12), ROUGE, 160, 'b', .02)

# ---------- dans la main
@acc(droit=1)
def micro(m): P_(m, fut((0, -.14, .06), (0, .13, .06), .042, .055), '#2A2148', 400, 'v', .012); P_(m, tore((0, .15, .06), .062, .018), OR, 260, 'm', .01); P_(m, lambda P: boule(0, .24, .06, .1)(P) - .004 * np.sin(P[:, 0] * 90) * np.sin(P[:, 1] * 90), '#C3CBE0', 500, 'm', .012)
@acc(droit=1)
def ballon(m): P_(m, su(.05, ell((0, .74, .05), (.24, .28, .24)), fut((0, .5, .05), (0, .46, .05), .05, .02)), '#FF3D5F', 900, 'b', .016, c=[('#FFFFFF', lambda P: (1 - pas(.03, .09, np.hypot(P[:, 0] + .1, P[:, 1] - .86))) * .8 * (P[:, 2] > .05))]); P_(m, tour([[0, .47], [.045, .43], [0, .42]], 1, (0, 0, .05)), '#C9213F', 80, 'v', .01); P_(m, ver([[0, .44, .05, .007], [.03, .3, .05, .007], [-.02, .12, .05, .007], [0, -.08, .05, .007]]), '#FFFFFF', 200, 'v', .008)
@acc(droit=1)
def drapeau(m): P_(m, un(fut((0, -.16, .06), (0, .62, .06), .018), boule(0, .65, .06, .035)), OR, 300, 'm', .011); f = lambda P: np.maximum(np.maximum(np.abs(P[:, 0] - .17) - .155, np.abs(P[:, 1] - .45 - .02 * np.sin(P[:, 0] * 14)) - .14), np.abs(P[:, 2] - .06 - .035 * np.sin(P[:, 0] * 15)) - .012) * .7; D_(m, f, '#FFFFFF', [(BLEU, lambda P: P[:, 0] - .118), (ROUGE, lambda P: .222 - P[:, 0])], 800, 'd', .011)
@acc(droit=1)
def baguette(m): f = ver([[.05, -.2, .07, .05], [.02, .1, .07, .072], [0, .4, .07, .07], [.02, .66, .07, .042]]); P_(m, ote(.015, f, *[ell((.03 - y * .02, y, .145), (.055, .014, .03), rot(z=38)) for y in (0, .14, .28, .42, .54)]), '#D98A3A', 1100, 'd', .011, c=[('#FFE3B0', lambda P: np.maximum.reduce([1 - pas(.02, .04, np.linalg.norm((P - A(.03 - y * .02, y, .14)) * A(.6, 1.6, 1), axis=1)) for y in (0, .14, .28, .42, .54)])), ('#A85A1C', lambda P: np.maximum(pas(.5, .7, P[:, 1]), pas(-.05, -.22, P[:, 1])) * .7)])
@acc(droit=1)
def glace(m):
    c = lambda P: np.maximum(np.hypot(P[:, 0], P[:, 2] - .06) - .1 * (P[:, 1] + .2) / .3, np.maximum(P[:, 1] - .12, -.2 - P[:, 1])) * .9; P_(m, c, '#E0A050', 500, 'd', .011, c=[('#B87428', lambda P: ((np.sin((P[:, 0] + P[:, 1]) * 75) > .75) | (np.sin((P[:, 0] - P[:, 1]) * 75) > .75)) * .8)])
    for x, y, c2 in ((-.055, .18, '#FF9CC0'), (.06, .19, '#A8663E'), (0, .3, '#FFF6E0')): P_(m, (lambda x, y: lambda P: boule(x, y, .06, .1)(P) - .006 * bruit(P, 40, 2))(x, y), c2, 340, 'd', .012)
    P_(m, boule(.01, .42, .06, .038), ROUGE, 100, 'b', .009)
@acc(droit=1)
def cocktail(m): P_(m, un(fut((0, -.05, .07), (0, .1, .07), .011), tr([[0, -.05], [.075, -.055], [.075, -.07], [0, -.07]], c=(0, 0, .07))), '#DDEBFF', 300, 'b', .009); P_(m, tr([[0, .28], [.13, .28], [.0, .095]], c=(0, 0, .07)), '#FF7A3D', 700, 'b', .009, c=[('#FFD02E', lambda P: pas(.12, .28, P[:, 1]))]); P_(m, tore((0, .275, .07), .127, .011), '#F2F8FF', 400, 'b', .009); P_(m, bouge(fut((0, 0, .0), (0, 0, .015), .065), (.15, .33, .07), rot(y=20)), '#FFB31F', 200, 'b', .009); P_(m, un(fut((-.02, .15, .07), (-.1, .43, .07), .009)), '#FFFFFF', 100, 'v', .008); P_(m, bouge(inter(.004, ell((0, 0, 0), (.13, .07, .13)), lambda P: -P[:, 1]), (-.1, .41, .07), rot(z=16)), '#FF4F9A', 300, 'd', .01)
@acc(droit=1)
def gant(m): z = .06; P_(m, su(.03, boite((0, .1, z), (.15, .17, .06), .05), fut((-.02, .22, z), (-.02, .52, z), .055, .05), fut((-.14, .08, z), (-.22, .2, z), .05, .045)), '#2F6BFF', 1300, 'd', .012); P_(m, un(*[fut((x, .24, z + .045), (x, .16, z + .055), .03) for x in (.045, .11)], ), '#1F4FD0', 260, 'd', .01); P_(m, bouge(galette([(-.02, -.09), (.02, -.09), (.02, .05), (.05, .05), (.0, .1), (-.045, .05), (-.02, .05)], .03, r=.006, courbe=False), (-.01, .06, z + .065)), '#FFFFFF', 200, 'v', .008)
@acc(droit=1)
def sabre(m): P_(m, un(fut((0, -.13, .06), (0, .09, .06), .036), tore((0, .02, .06), .036, .012), tore((0, -.06, .06), .036, .012)), '#8E98B8', 500, 'm', .01); P_(m, fut((0, .1, .06), (0, .78, .06), .036), '#5CFFB0', 300, 'l', .012, c=[('#FFFFFF', lambda P: P[:, 0] * 0 + .35)])
@acc(droit=1)
def trophee(m): P_(m, un(tour([[0, .44], [.15, .43], [.16, .33], [.12, .2], [.04, .12], [.025, .05], [0, .04]], 1, (0, 0, .06)), mir(bouge(tore((0, 0, 0), .07, .016, rot(x=90)), (.16, .33, .06)))), OR, 1100, 'm', .011); P_(m, tr([[0, .06], [.07, .06], [.09, -.03], [0, -.03]], c=(0, 0, .06)), '#3A2A5E', 220, 'v', .01); P_(m, bouge(galette(etoile(.06), .03, r=.008, courbe=False), (0, .33, .215)), '#FFF3C4', 160, 'm', .008)
@acc(droit=1)
def pizza(m): t = [(-.19, .5), (0, .56), (.19, .5), (.0, -.02)]; P_(m, galette(t, .045, .07, .02, courbe=False), '#FFC93C', 700, 'v', .011, c=[('#F29A2E', lambda P: (bruit(P, 24, 3) > .35) * .5)]); P_(m, ver([[-.2, .5, .07, .04], [0, .565, .07, .046], [.2, .5, .07, .04]]), '#C97F35', 400, 'v', .011); P_(m, un(*[ell((x, y, .098), (.045, .045, .014)) for x, y in ((-.07, .42), (.075, .4), (0, .27), (.01, .13))]), '#C9342B', 500, 'v', .009); P_(m, un(*[ell((x, y, .1), (.022, .012, .012), rot(z=a)) for x, y, a in ((.0, .46, 30), (-.045, .33, -40), (.05, .23, 60))]), '#3E8E41', 160, 'v', .008)
@acc(droit=1)
def popcorn(m):
    k = lambda P: .1 + .05 * np.clip((P[:, 1] + .12) / .36, 0, 1); c = lambda P: np.maximum(np.maximum(np.abs(P[:, 0]), np.abs(P[:, 2] - .08)) - k(P), np.abs(P[:, 1] - .06) - .18) * .9; P_(m, c, '#FFFFFF', 500, 'v', .011)
    for ax in (0, 1): P_(m, un(*[(lambda x, ax=ax: lambda P: np.maximum(np.maximum(np.abs((P[:, 0], P[:, 2] - .08)[ax] / k(P) - x) * .11 - .018, np.abs(np.abs((P[:, 2] - .08, P[:, 0])[ax]) - k(P)) - .005), np.abs(P[:, 1] - .06) - .18) * .8)(x) for x in (-.68, 0, .68)]), '#D9432F', 1100, 'v', .0085)
    g = np.random.default_rng(3)
    P_(m, un(*[su(.012, *[boule(x + d[0], y + d[1], z + d[2], .032) for d in g.uniform(-.024, .024, (4, 3))]) for x, y, z in [(a, .25 + .03 * (i % 2), .08 + b) for i, (a, b) in enumerate([(-.1, -.09), (0, -.1), (.1, -.08), (-.1, .0), (0, .01), (.1, .02), (-.09, .1), (.01, .1), (.1, .1)])] + [(-.05, .31, .05), (.05, .32, .1), (.0, .36, .06)]]), '#FFF3CE', 2000, 'd', .0115, c=[('#F2C24E', lambda P: (bruit(P, 34, 4) > .45) * .7)])

# ---------- dans le dos
@acc()
def cape(m):
    def f(P): v = np.clip((.3 - P[:, 1]) / .95, 0, 1); l = .24 + .4 * v; pli = .035 * np.sin(P[:, 0] * 17) * v; z = -.04 - .2 * v + .55 * P[:, 0] ** 2 * (1 - .2 * v) + pli; return np.maximum(np.maximum(np.abs(P[:, 0]) - l, np.abs(P[:, 1] + .17 - .03 * np.cos(P[:, 0] * 17)) - .46), np.abs(P[:, 2] - z) - .018) * .65
    D_(m, f, '#E5242F', [('#FFC42B', lambda P: P[:, 1] + .54)], 2200, 'd', .014); P_(m, mir(ver([[.2, .28, .0, .045], [.33, .25, .14, .045], [.3, .2, .3, .04]])), '#E5242F', 400, 'd', .013)
@acc(ecarte=1)
def ange(m):
    pl = []
    for r, n, L, y0 in ((0, 6, .46, .02), (1, 5, .34, .08), (2, 4, .24, .13)):
        for i in range(n): a = np.radians(12 + i * 21 + r * 5); x = .16 + i * .05 + r * .02; pl.append(ell((x + np.sin(np.pi / 2 + a * .9) * L * .5 + .02, y0 + .2 - i * .055 + np.cos(np.pi / 2 + a * .9) * L * .35 + .04, -.1 + r * .03), (L * .58, .062, .03), rot(z=-np.degrees(a * .75) + 28)))
    P_(m, mir(su(.015, *pl, ver([[.02, .0, -.05, .05], [.2, .22, -.09, .07], [.5, .36, -.1, .05]]))), '#FFFFFF', 3600, 'd', .014, c=[('#BFC8F2', lambda P: pas(.35, .95, np.abs(P[:, 0])) * .5)])
@acc(ecarte=1)
def papillon(m):
    h = galette([(.02, .02), (.3, .5), (.68, .56), (.72, .2), (.36, -.02)], .03, -.08, .012); b = galette([(.02, .0), (.4, -.04), (.6, -.24), (.42, -.5), (.2, -.36)], .03, -.08, .012); R = rot(y=0); ct = lambda P: np.minimum(poly2(lisse([[*p, 0] for p in [(.02, .02), (.3, .5), (.68, .56), (.72, .2), (.36, -.02), (.02, .02)]], 40)[:-1, :2])(np.abs(P[:, 0]), P[:, 1]), poly2(lisse([[*p, 0] for p in [(.02, .0), (.4, -.04), (.6, -.24), (.42, -.5), (.2, -.36), (.02, .0)]], 40)[:-1, :2])(np.abs(P[:, 0]), P[:, 1])); D_(m, mir(un(h, b)), '#FF8A2B', [('#241638', lambda P: -.045 - ct(P)), ('#FF4FA0', lambda P: np.maximum(np.hypot(np.abs(P[:, 0]), P[:, 1]) - .27, ct(P) + .045))], 1600, 'v', .012); P_(m, mir(un(*[ell((x, y, -.062), (r, r, .012)) for x, y, r in ((.58, .42, .06), (.62, .27, .035), (.45, -.3, .05))])), '#FFE27A', 500, 'v', .01)
@acc()
def sac(m): P_(m, su(.02, boite((0, -.05, -.14), (.24, .27, .14), .1)), '#23A5B8', 900, 'v', .016); P_(m, boite((0, -.14, -.28), (.17, .12, .06), .05), '#FFC42B', 400, 'v', .014); P_(m, ver([[-.07, .22, -.12, .022], [0, .29, -.12, .022], [.07, .22, -.12, .022]]), '#17606E', 160, 'v', .011); P_(m, mir(ver([[.17, .2, -.04, .03], [.3, .22, .1, .03], [.34, .06, .3, .03], [.32, -.18, .2, .03], [.2, -.26, -.04, .03]])), '#FFC42B', 700, 'v', .013)
@acc()
def jetpack(m): P_(m, mir(su(.02, tour([[0, .32], [.07, .27], [.115, .14], [.115, -.2], [0, -.22]], 1, (.15, 0, -.13)))), '#C3CBE0', 900, 'm', .014); P_(m, mir(inter(.01, gonfle(tour([[0, .32], [.07, .27], [.115, .14], [.115, -.2], [0, -.22]], 1, (.15, 0, -.13)), .008), lambda P: .15 - P[:, 1])), ROUGE, 400, 'b', .013); P_(m, mir(tr([[0, -.2], [.06, -.2], [.1, -.32], [0, -.3]], c=(.15, 0, -.13))), '#4A4668', 400, 'm', .013); P_(m, boite((0, -.02, -.1), (.12, .13, .06), .03), '#4A4668', 200, 'v', .014); P_(m, mir(tour([[0, -.3], [.075, -.36], [.05, -.5], [0, -.66]], 1, (.15, 0, -.13))), '#FF8A2B', 500, 'l', .013, c=[('#FFE86B', lambda P: pas(-.5, -.34, P[:, 1]))]); P_(m, mir(ver([[.15, .16, -.02, .028], [.28, .16, .12, .028], [.32, .0, .3, .028], [.28, -.2, .16, .028], [.14, -.2, -.03, .028]])), '#2A2148', 600, 'v', .013)
@acc()
def guitare(m):
    R = rot(z=-38); C = A(0, -.05, -.13); f = lambda P: su(.08, ell((0, -.18, 0), (.24, .2, .07)), ell((0, .08, 0), (.18, .16, .07)))(P); g = inter(.02, f, lambda P: np.abs(P[:, 2]) - .055); P_(m, bouge(g, C, R), '#F0372B', 1300, 'b', .013, c=[('#5A0F14', lambda P: 0 * P[:, 0])]); P_(m, bouge(un(boite((0, .5, .0), (.035, .36, .025), .015)), C, R), '#C98A4B', 260, 'v', .012); P_(m, bouge(su(.02, boite((0, .92, 0), (.07, .1, .025), .02)), C, R), '#2A2148', 220, 'v', .012); P_(m, bouge(un(*[boule(s * .085, .86 + i * .06, 0, .02) for s in (1, -1) for i in range(3)]), C, R), OR, 300, 'm', .01); P_(m, ver([[-.3, -.24, -.08, .02], [-.28, .1, .28, .02], [.05, .22, .34, .02], [.3, .28, .05, .02], [.26, .3, -.1, .02]]), '#2A2148', 400, 'd', .012)
@acc()
def coquille(m): d = inter(.05, ell((0, -.08, -.02), (.42, .46, .34)), lambda P: P[:, 2] + .0); P_(m, lambda P: d(P) - .02 * pas(.0, .2, np.abs(np.sin(P[:, 0] * 9) * np.sin(P[:, 1] * 9 + 1))), '#4FA83A', 1700, 'v', .015, c=[('#2C6E22', lambda P: 1 - pas(.05, .22, np.abs(np.sin(P[:, 0] * 9) * np.sin(P[:, 1] * 9 + 1))))]); P_(m, tore((0, -.08, -.02), .4, .05, rot(x=90), (1, 1.1)), '#F4E3B0', 900, 'v', .014); P_(m, mir(ver([[.2, .24, .0, .03], [.32, .2, .16, .03], [.34, .02, .3, .03], [.32, -.22, .2, .03], [.22, -.36, .0, .03]])), '#F4E3B0', 600, 'v', .013)

if __name__ == '__main__':
    for n in sys.argv[1:] or FAIRE: f, i = FAIRE[n]; m = Modele(n, **i); f(m); m.ecrire(ICI)
