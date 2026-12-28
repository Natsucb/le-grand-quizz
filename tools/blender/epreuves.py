"""Un objet pour chaque épreuve : python3 tools/blender/epreuves.py [-i] [nom…]. Écrit modeles/e-<nom>.bin (le titre en 3D de la télé) et img/3d/ep-<nom>.webp (les téléphones, l'iPad), calculée avec Cycles. -i : seulement les images.
Chaque objet tient dans un cube de 2 de côté, centré, face à nous."""
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
OR, NUIT, IVOIRE, AMP, ROUGE, BLEU, VERT, ROSE, ORANGE, VIOLET, TURQ, JAUNE, NOIR, GRIS = '#FFBE2E', '#2A1F6B', '#F5F2FF', '#FFE9B0', '#EE3429', '#2F6BFF', '#12B06F', '#FF5FA8', '#FF8A1F', '#8A4BFF', '#19BFD6', '#FFCB1F', '#17102E', '#AEB6D6'
def ici(f, d=(0, 0, 0), t=(0, 0, 0), e=1): n = len(P); f(); deplacer(P[n:], d, t, e)
R90 = (90, 0, 0)
def disque(r, ep, c, m='laque', b=.03, **k):
    d = k.pop('d', (0, 0, 0)); return cylindre(r, ep, c, m, b=b, n=k.pop('n', 44), d=d, t=R90, **k)
def jonc(r, e, c=OR, m='or', d=(0, 0, 0), n=44): return anneau(r, e, c, m, n=n, m=8, d=d, t=R90)
def bulle(l, h, ep, c, cote=1, m='laque', **k):   # une bulle de BD, pointe en bas
    y = -h / 2; r = min(l, h) * .32; c8 = lambda x0, y0, a0: [(x0 + r * math.cos(math.radians(a0 + 90 * i / 7)), y0 + r * math.sin(math.radians(a0 + 90 * i / 7))) for i in range(8)]
    q = [*c8(l / 2 - r, h / 2 - r, 0), *c8(-l / 2 + r, h / 2 - r, 90), *c8(-l / 2 + r, y + r, 180), (-l * .34, y - h * .3), (-l * .02, y), *c8(l / 2 - r, y + r, 270)]; q = q if cote > 0 else [(-x, v) for x, v in q][::-1]; return plaque(q, ep, c, m, biseau=.05, seg=3, **k)
def note(c=OR, m='or', e=1, d=(0, 0, 0), t=(0, 0, 0), double=False):
    def f():
        for x in ((-.32, .36) if double else (0,)): bille((.2, .15, .12), c, m, n=20, d=(x - .16, -.45, 0), t=(0, 0, 20)); tube([(x, -.42, 0), (x, .5, 0)], .04, c, m, m=8)
        if double: loft([[(-.36, y, z) for y, z in arrondi(.2, .11, .04, 3)], [(.4, y + .1, z) for y, z in arrondi(.2, .11, .04, 3)]], c, m, d=(0, .47, 0))
        else: tube(courbe([(0, .5, 0), (.16, .32, 0), (.32, .16, 0), (.3, -.06, 0)], 10), [.075 - .05 * i / 10 for i in range(11)], c, m, m=8)
    ici(f, d, t, e)
def visage(c=JAUNE, r=.86): bille((r, r, r * .82), c, 'brillant', n=44)
def oeil(x, y, r=.13, h=1.4, z=.66): bille((r, r * h, .07), NOIR, 'brillant', n=20, d=(x, y, z), t=(-y * 40, x * 45, 0)); bille((r * .3, r * .38, .03), '#FFFFFF', 'lum', n=10, d=(x - r * .25, y + r * h * .4, z + .065))
def etui(l, h, p, c, **k): return boite(l, h, p, c, 'laque', b=.1, seg=4, **k)
def micro(c1=GRIS, c2=NOIR):
    bille(.4, c1, 'metal', n=32, d=(0, .52, 0))
    for i in range(5): anneau(.4 * math.cos((i - 2) * .42), .014, '#6D749C', 'metal', n=32, m=5, d=(0, .52 + .4 * math.sin((i - 2) * .42), 0))
    for i in range(6): a = i * pi / 6; anneau(.402, .014, '#6D749C', 'metal', n=32, m=5, d=(0, .52, 0), t=(90, i * 30, 0))
    tour([(.36, .26), (.4, .24), (.4, .12), (.36, .1)], OR, 'or', n=32); tour([(.33, .1), (.3, 0), (.2, -.95), (.17, -1.02), (0, -1.03)], c2, 'laque', n=32); boite(.1, .2, .05, ROUGE, 'lum', b=.03, d=(0, -.18, .27), t=(6, 0, 0))

def qcm():
    def f():
        for i in range(8):
            for j in range(5):
                z = lambda u: .13 * math.sin(u * 5.2); y = lambda u: .06 * math.sin(u * 4 + .5); u0, u1 = i / 8, (i + 1) / 8; S = [[(u * 1.7, y(u) + .68 - v * .23, z(u) + w) for v, w in ((j, .035), (j + 1, .035), (j + 1, -.035), (j, -.035))] for u in (u0, (u0 + u1) / 2, u1)]; loft(S, NOIR if (i + j) % 2 else IVOIRE, 'laque', lisse=False)
        tube([(-.03, -1.35, 0), (-.03, .8, 0)], .055, OR, 'or'); bille(.11, OR, 'or', d=(-.03, .86, 0))
    ici(f, (-.62, .12, 0), (0, 0, -10))
def eclair(c=JAUNE, m='brillant', ep=.3, **k): plaque(adoucir([(.18, 1.0), (-.58, -.12), (-.1, -.12), (-.3, -1.0), (.58, .22), (.08, .22), (.42, 1.0)], .05, 2), ep, c, m, biseau=.07, **k)
def buzz():
    tour([(.95, -.95), (1.0, -.9), (1.0, -.74), (.9, -.66), (.84, -.62)], NUIT, 'laque', n=52); tour([(.7, -.68), (.86, -.7), (.94, -.6), (.9, -.48), (.76, -.44), (.68, -.5)], OR, 'or', n=52, anneau=True); tour([(.68, -.6), (.68, -.4)] + [(.68 * math.cos(a), -.4 + .42 * math.sin(a)) for a in [i * pi / 18 for i in range(1, 9)]] + [(0, .02)], ROUGE, 'brillant', n=52)
    for i in range(12): a = i * pi / 6; bille(.05, AMP, 'lum', n=8, d=(.93 * math.cos(a), -.79, .93 * math.sin(a)))
    ici(lambda: eclair(), (.06, .42, .05), (0, 0, 8), .62)
def echelle():
    def f():
        for x in (-.42, .42): boite(.13, 2.1, .16, OR, 'or', b=.05, d=(x, 0, 0))
        for i, c in enumerate((VERT, TURQ, JAUNE, ORANGE, ROUGE)): boite(.8, .13, .24, c, 'laque', b=.05, d=(0, -.8 + i * .39, 0))
    ici(f, (-.06, -.12, 0), (-12, 0, 0)); plaque(etoile(.4, .2, doux=.06), .16, JAUNE, 'brillant', biseau=.06, d=(-.06, 1.02, -.14))
def sablier(c=TURQ):
    for y in (-.95, .95): tour([(.0, -.09), (.62, -.09), (.68, -.05), (.68, .05), (.62, .09), (0, .09)], OR, 'or', n=44, d=(0, y, 0)); anneau(.5, .04, c, 'laque', d=(0, y * .88, 0))
    for i in range(3): a = i * 2 * pi / 3 + .5; tour([(.05, -.86), (.08, -.6), (.045, -.4), (.06, 0), (.045, .4), (.08, .6), (.05, .86)], c, 'laque', n=16, d=(.56 * math.cos(a), 0, .56 * math.sin(a)))
    tour([(.44, -.86), (.46, -.7), (.42, -.4), (.2, -.12), (.06, 0), (.2, .12), (.42, .4), (.46, .7), (.44, .86)], '#D9F4FF', 'verre', n=40); tour([(0, -.84), (.42, -.84), (.42, -.66), (.3, -.52), (.1, -.36), (0, -.32)], JAUNE, 'mat', n=32); tour([(0, .02), (.05, .04), (.18, .16), (.36, .38), (.36, .42), (0, .4)], JAUNE, 'mat', n=32); cylindre(.018, .4, JAUNE, 'mat', b=.004, n=8, d=(0, -.18, 0))
def fatal(): ici(sablier, t=(0, 0, 9), e=.98)
def gant(c, m=1):
    loft([[(x, y, z) for x, z in arrondi(l, p, min(l, p) * .45, 6)] for y, l, p in ((-.62, .5, .5), (-.45, .56, .54), (-.2, .74, .66), (.1, .92, .78), (.36, .9, .78), (.55, .72, .6), (.62, .4, .34))], c, 'brillant', sub=1); tube(courbe([(-.36, -.3, .2), (-.56, -.02, .3), (-.5, .26, .36), (-.3, .36, .38)], 12), [.15, .17, .18, .185, .19, .19, .19, .185, .18, .175, .17, .16, .14], c, 'brillant', m=12)
    tour([(.3, -1.0), (.36, -.98), (.35, -.6), (.3, -.57)], IVOIRE, 'laque', n=32); anneau(.35, .04, c, 'laque', d=(0, -.72, 0), n=32, m=6); anneau(.36, .04, c, 'laque', d=(0, -.88, 0), n=32, m=6)
def face(): ici(lambda: gant(ROUGE), (-.42, .02, .1), (0, 18, -20), .86); ici(lambda: (gant(BLEU), [deplacer([o], (0, 0, 0)) for o in ()]), (.46, .02, -.12), (0, 160, 20), .86)
def boite_ouverte(c): 
    for x, z, l, p in ((0, .3, .66, .06), (0, -.3, .66, .06), (.3, 0, .06, .6), (-.3, 0, .06, .6)): boite(l, .56, p, c, 'laque', b=.025, seg=2, d=(x, 0, z))
    boite(.6, .06, .6, c, 'laque', b=.02, d=(0, -.25, 0)); boite(.56, .02, .56, NOIR, 'mat', b=.005, d=(0, .1, 0))
def duel():
    for x, c, s in ((-.7, ROSE, 'A'), (0, JAUNE, 'B'), (.7, TURQ, 'C')): ici(lambda c=c, s=s: (boite_ouverte(c), texte(s, .3, .06, IVOIRE, 'laque', d=(0, -.02, .345))), (x, -.52, .1 if x else .25), (0, -x * 14, 0), .96)
    bille(.24, VIOLET, 'brillant', d=(.02, .42, .2)); tube(courbe([(-.75, .3, 0), (-.5, .85, .05), (-.1, .78, .12)], 14), .035, IVOIRE, 'laque', m=8); plaque([(-.12, .13), (.14, 0), (-.12, -.13)], .07, IVOIRE, 'laque', biseau=.02, d=(-.03, .74, .14), t=(0, 0, -38))
def panneau(c, quoi):
    disque(.52, .14, c, 'laque', d=(0, .32, 0)); jonc(.52, .045, IVOIRE, 'laque', d=(0, .32, .02)); boite(.13, .9, .1, OR, 'or', b=.04, d=(0, -.55, -.02)); quoi()
def vf():
    ici(lambda: panneau(VERT, lambda: tube([(-.24, .33, .1), (-.06, .13, .1), (.27, .53, .1)], .07, '#FFFFFF', 'laque')), (-.46, .02, .14), (0, 0, 13)); ici(lambda: panneau(ROUGE, lambda: [tube([(-.2 * s, .12, .1), (.2 * s, .52, .1)], .07, '#FFFFFF', 'laque') for s in (-1, 1)]), (.46, .02, -.1), (0, 0, -13))
def casque(c=VIOLET):
    tube([(.78 * math.cos(a), .05 + .86 * math.sin(a), 0) for a in [pi * i / 24 for i in range(25)]], .085, c, 'laque', m=12); tube([(.68 * math.cos(a), .05 + .76 * math.sin(a), 0) for a in [pi * (.15 + .7 * i / 20) for i in range(21)]], .1, NOIR, 'mat', m=10)
    for s in (-1, 1): cylindre(.36, .22, c, 'brillant', b=.08, d=(s * .83, -.16, 0), t=(0, 0, 90)); cylindre(.33, .2, NOIR, 'mat', b=.09, d=(s * .66, -.16, 0), t=(0, 0, 90)); cylindre(.2, .06, OR, 'or', b=.02, d=(s * .95, -.16, 0), t=(0, 0, 90)); boite(.09, .32, .14, OR, 'or', b=.03, d=(s * .8, .2, 0))
def btm(): casque(); note(JAUNE, 'brillant', .78, (0, -.18, .1), double=True)
def bobine(r=.8, c=OR):
    for z in (-.12, .12):
        o = plaque([cercle(r, 48)], .06, c, 'or', biseau=.02, trous=[cercle(r * .24, 20, r * .58 * math.cos(a), r * .58 * math.sin(a)) for a in [i * 2 * pi / 5 + .3 for i in range(5)]], d=(0, 0, z))
    disque(r * .86, .16, NOIR, 'laque', b=.02); disque(r * .16, .36, ROUGE, 'brillant', b=.05)
def bte():
    ici(bobine, (-.14, .14, 0)); S = [[(x, y, z + .3) for x, z in ()] for y in ()]; pts = [(-.72, -.55), (-.35, -.82), (.1, -.86), (.5, -.72), (.95, -.9)]
    c = courbe([(x, y, .16) for x, y in pts], 20); loft([[(x, y + a, z + b) for a, b in ((-.17, .02), (.17, .02), (.17, -.02), (-.17, -.02))] for x, y, z in c], NOIR, 'laque', lisse=False)
    for i in range(1, 20, 2):
        for s in (-1, 1): boite(.05, .05, .05, IVOIRE, 'laque', b=.01, seg=1, d=(c[i][0], c[i][1] + s * .125, c[i][2]))
    note(ROSE, 'brillant', .8, (.62, .42, .34), (0, 0, -8), True)
def clapet(c=ORANGE):
    boite(1.6, 1.0, .16, NOIR, 'laque', b=.06, d=(0, -.36, 0)); cadre(1.42, .82, .05, [(.018 * math.cos(q), .018 * math.sin(q)) for q in [2 * pi * j / 6 for j in range(6)]], c, 'laque', d=(0, -.36, .085))
    def barre(o):
        boite(1.6, .24, .18, NOIR, 'laque', b=.03, d=(.8, 0, 0))
        for i in range(4): x = .16 + i * .39; k = .1 * o; plaque([(x - k, -.1), (x + .19 - k, -.1), (x + .19 + k, .1), (x + k, .1)], .2, IVOIRE, 'laque', biseau=.01, seg=2)
    ici(lambda: barre(1), (-.8, .26, 0)); ici(lambda: barre(-1), (-.8, .44, 0), (0, 0, 20)); disque(.09, .24, OR, 'or', d=(-.74, .36, 0))
def btfilm(): clapet(); note(ORANGE, 'brillant', .72, (.02, -.34, .16))
def tele(c=TURQ, ecran='#BDF3FF'):
    etui(1.8, 1.3, .7, c, d=(0, -.18, 0)); boite(1.2, .98, .1, NOIR, 'laque', b=.16, seg=5, d=(-.22, -.18, .33)); boite(1.05, .82, .08, ecran, 'brillant', b=.16, seg=5, d=(-.22, -.18, .37))
    for y, q in ((.18, OR), (-.14, OR)): disque(.12, .12, q, 'or', d=(.64, y, .38)); 
    for k in range(3): boite(.24, .035, .04, NOIR, 'mat', b=.01, d=(.64, -.42 - k * .09, .36))
    for s in (-1, 1): tube([(0, .46, 0), (s * .5, 1.05, 0)], .03, GRIS, 'metal', m=8); bille(.075, ROUGE, 'brillant', n=14, d=(s * .5, 1.05, 0)); tube([(s * .55, -.8, 0), (s * .66, -1.05, .05)], .06, OR, 'or', m=8)
    bille((.17, .1, .14), NOIR, 'laque', d=(0, .47, 0))
def btserie(): tele(); note(VIOLET, 'brillant', .62, (-.22, -.14, .46), double=True)
def btanime():
    def k(c):
        loft([[(x * w + .02 * math.sin((y + 1) * .9), y, z * w) for x, z in ((.07, 0), (.02, .022), (-.06, .02), (-.06, -.02), (.02, -.022))] for y, w in ((-.32, 1), (.4, 1), (.95, .96), (1.12, .4), (1.18, .02))], '#DDE6FF', 'metal'); disque(.15, .05, OR, 'or', b=.015, d=(0, 0, 0)) and P.pop(); cylindre(.16, .055, OR, 'or', b=.015, d=(0, -.35, 0)); tour([(.055, -1.05), (.07, -1.02), (.065, -.38), (.05, -.37)], c, 'laque', n=16); bille((.075, .05, .075), OR, 'or', n=14, d=(0, -1.06, 0))
        for i in range(5): bille((.04, .06, .075), IVOIRE, 'laque', n=8, d=(0, -.95 + i * .13, 0))
    ici(lambda: k(ROSE), (0, 0, -.1), (0, 0, 42)); ici(lambda: k(VIOLET), (0, 0, .1), (0, 0, -42))
    def fleur(c):
        for i in range(5): a = 90 + i * 72; ici(lambda: plaque(adoucir([(0, 0), (.2, .22), (.13, .43), (0, .36), (-.13, .43), (-.2, .22)], .07, 3), .09, c, 'laque', biseau=.035), t=(-10, 0, a))
        bille((.1, .1, .06), JAUNE, 'brillant', d=(0, 0, .06))
    ici(lambda: fleur(ROSE), (0, .02, .3), (0, 0, 10), 1.25); ici(lambda: fleur('#FFC2DC'), (.74, -.62, .15), (0, 0, 30), .5); ici(lambda: fleur('#FFC2DC'), (-.78, .1, .1), (0, 0, 50), .42)
def btdisney():
    def t(x, z, r, h, c, y0=-.95):
        tour([(r, y0), (r, y0 + h), (r * 1.22, y0 + h + .05), (r * 1.22, y0 + h + .13), (0, y0 + h + .13)], IVOIRE, 'laque', n=28, d=(x, 0, z)); tour([(r * 1.3, y0 + h + .13), (r * .6, y0 + h + .13 + r * 1.5), (0, y0 + h + .13 + r * 3.1)], c, 'laque', n=28, d=(x, 0, z)); bille(.04, OR, 'or', n=10, d=(x, y0 + h + .13 + r * 3.15, z)); bille((r * .35, r * .55, .04), '#FFD66B', 'lum', n=12, d=(x, y0 + h * .72, z + r * .97))
    boite(1.35, .62, .6, IVOIRE, 'laque', b=.04, d=(0, -.66, 0)); [boite(.14, .13, .1, IVOIRE, 'laque', b=.02, seg=1, d=(-.56 + i * .225, -.3, .28)) for i in range(6)]
    t(0, -.12, .26, 1.22, BLEU, -.7); t(-.42, .05, .17, .86, VIOLET, -.6); t(.42, .05, .17, .86, VIOLET, -.6); t(-.76, .1, .2, .72, ROSE); t(.76, .1, .2, .72, ROSE)
    plaque([(-.17, 0), *[(.17 * math.cos(a), .22 + .17 * math.sin(a)) for a in [pi - pi * i / 10 for i in range(11)]], (.17, 0)], .08, '#7A4420', 'laque', biseau=.02, d=(0, -.95, .3)); tour([(1.0, -1.06), (1.04, -1.02), (1.0, -.95), (0, -.95)], VERT, 'mat', n=44, e=(1, 1, .7))
def images():
    etui(1.75, 1.15, .6, NUIT, d=(0, -.1, 0)); boite(1.77, .36, .62, TURQ, 'laque', b=.06, d=(0, -.02, 0)); boite(.6, .22, .44, NUIT, 'laque', b=.07, d=(0, .54, 0)); cylindre(.13, .12, ROUGE, 'brillant', b=.04, d=(.62, .52, 0)); boite(.3, .1, .3, OR, 'or', b=.04, d=(-.58, .5, 0)); boite(.26, .15, .04, '#FFF7D9', 'lum', b=.03, d=(.6, .3, .31))
    disque(.5, .22, OR, 'or', d=(0, -.1, .34), b=.05); disque(.44, .3, NOIR, 'laque', d=(0, -.1, .38), b=.05); bille((.33, .33, .12), '#3F7BFF', 'brillant', d=(0, -.1, .5)); bille((.09, .07, .03), '#FFFFFF', 'lum', n=12, d=(-.12, .04, .6))
def logos():
    loft([[(x, y, z) for x, z in arrondi(l, p, .05, 3)] for y, l, p in ((-.95, 1.25, .55), (-.9, 1.3, .58), (.42, 1.42, .66), (.45, 1.42, .66))], ORANGE, 'laque', bouche=(True, False)); loft([[(x, y, z) for x, z in arrondi(l, p, .05, 3)] for y, l, p in ((.45, 1.42, .66), (.45, 1.34, .58), (-.2, 1.28, .52))], '#C2570A', 'laque', bouche=(False, True))
    for z in (.3, -.3): tube([(-.34, .32, z + .03 * (1 if z > 0 else -1)), *[(.34 * -math.cos(a), .55 + .42 * math.sin(a), z) for a in [pi * i / 12 for i in range(13)]], (.34, .32, z + .03 * (1 if z > 0 else -1))], .04, IVOIRE, 'laque', m=8)
    plaque(etoile(.42, .21, doux=.05), .12, JAUNE, 'brillant', biseau=.045, d=(0, -.28, .36), t=(-3, 0, 0))
def loupe(c=OR): jonc(.55, .1, c); disque(.5, .06, '#D9F4FF', 'verre', b=.02); boite(.15, .16, .15, c, 'or', b=.04, d=(.47, -.47, 0), t=(0, 0, 45)); tour([(0, 0), (.1, 0), (.13, .08), (.11, .5), (.13, .66), (.09, .74), (0, .74)], VIOLET, 'laque', n=20, d=(1.0, -1.0, 0), t=(0, 0, 45))
def flou():
    boite(1.55, 1.35, .1, IVOIRE, 'laque', b=.05, d=(-.12, .1, -.12), t=(0, 0, 6)); ici(lambda: (boite(1.32, 1.1, .06, '#7EC8FF', 'laque', b=.03), plaque(adoucir([(-.62, -.52), (-.2, .12), (.06, -.2), (.3, .06), (.62, -.52)], .06), .05, VERT, 'laque', biseau=.015, d=(0, 0, .04)), bille((.13, .13, .05), JAUNE, 'lum', d=(.34, .3, .04))), (-.12, .12, -.05), (0, 0, 6)); ici(loupe, (.18, -.12, .28), e=.86)
def lieu():
    tour([(0, -1.0), (.86, -1.0), (.92, -.95), (.92, -.88), (.86, -.84), (0, -.84)], VERT, 'laque', n=48, e=(1, 1, .8)); tour([(0, -.845), (.6, -.845), (.62, -.82), (.6, -.79), (0, -.79)], TURQ, 'laque', n=40, e=(1, 1, .8))
    q = [(0, -.78), (.05, -.68), (.18, -.4), (.38, -.05), (.5, .22), (.54, .42)] + [(.54 * math.cos(a), .42 + .54 * math.sin(a)) for a in [i * pi / 16 for i in range(1, 8)]] + [(0, .96)]; tour(q, ROUGE, 'brillant', n=44); bille((.24, .24, .12), '#FFFFFF', 'laque', d=(0, .42, .47)); jonc(.24, .035, d=(0, .42, .5), n=28)
def serieux():
    visage(); [bille((.21, .25, .09), '#FFFFFF', 'brillant', d=(s * .32, .22, .62), t=(-8, s * 18, 0)) for s in (-1, 1)]; [bille((.08, .1, .05), NOIR, 'brillant', n=14, d=(s * .31, .2, .71)) for s in (-1, 1)]
    bille((.23, .31, .1), '#7A1026', 'laque', d=(0, -.34, .62), t=(20, 0, 0)); bille((.15, .12, .07), '#FF7D95', 'laque', d=(0, -.5, .66), t=(20, 0, 0)); [tube(courbe([(s * .14, .62, .6), (s * .34, .7, .52), (s * .5, .6, .46)], 8), .045, '#8A4B12', 'laque', m=8) for s in (-1, 1)]
    for s in (-1, 1): bille((.2, .26, .13), JAUNE, 'brillant', d=(s * .74, -.42, .42), t=(0, 0, s * 25)); [bille((.06, .16, .07), JAUNE, 'brillant', n=12, d=(s * (.6 + i * .085), -.16 - .03 * i, .5), t=(0, 0, s * (12 - i * 8))) for i in range(3)]
def prix():
    def f(): plaque(adoucir([(-.95, .5), (-.45, .62), (.95, .62), (.95, -.62), (-.45, -.62), (-.95, -.5 + .0)], .12) if False else adoucir([(-1.0, 0), (-.5, .58), (.95, .58), (.95, -.58), (-.5, -.58)], .12), .2, JAUNE, 'laque', biseau=.06, trous=[cercle(.11, 20, -.6, 0)]); jonc(.13, .035, d=(-.6, 0, .1), n=24); texte('€', .62, .14, ROUGE, 'brillant', police='brico', d=(.24, 0, .13)); cadre(1.25, .92, .1, [(.016 * math.cos(q), .016 * math.sin(q)) for q in [2 * pi * j / 6 for j in range(6)]], '#D9860A', 'laque', d=(.22, 0, .1))
    ici(f, (.06, -.08, 0), (0, 0, 24)); tube(courbe([(-.52, -.32, .06), (-.78, .1, .14), (-.62, .62, .06), (-.3, .9, 0)], 18), .032, IVOIRE, 'mat', m=7)
def cible():
    for r, c, z in ((.92, IVOIRE, 0), (.76, ROUGE, .03), (.56, IVOIRE, .06), (.37, ROUGE, .09), (.18, JAUNE, .12)): disque(r, .12, c, 'laque', b=.03, d=(0, 0, z), n=52)
    jonc(.93, .055, n=52)
def nombre():
    ici(cible, (-.06, -.06, -.1))
    def fl(): tube([(0, 0, 0), (0, 0, .95)], .035, GRIS, 'metal', m=8); tour([(0, 0), (.03, .02), (.05, .2), (.05, .5), (.03, .55), (0, .55)], TURQ, 'laque', n=14, d=(0, 0, .3), t=R90); [plaque([(0, 0), (.24, .1), (.24, .42), (0, .3)], .025, TURQ if i % 2 else BLEU, 'laque', biseau=.008, seg=1, d=(0, 0, .75), t=(90, i * 90 if False else 0, 0)) for i in ()]; [ici(lambda i=i: plaque([(.02, 0), (.24, .1), (.24, .4), (.02, .28)], .03, TURQ if i % 2 else BLEU, 'laque', biseau=.01, seg=1, t=(90, 0, 0)), (0, 0, .78), (0, 0, i * 90 + 45)) for i in range(4)]
    ici(fl, (-.06, -.06, .02), (-24, 30, 0))
def indices():
    tour([(.98, .16), (1.0, .2), (.92, .24), (.6, .24), (.56, .28), (.53, .62), (.44, .8), (.2, .86), (0, .82)], '#8A5A34', 'doux', n=48, e=(1, 1, .82)); tour([(.57, .27), (.6, .29), (.58, .42), (.55, .43)], ROUGE, 'laque', n=48, e=(1, 1, .82), anneau=False)
    for s in (-1, 1): jonc(.27, .055, NOIR, 'laque', d=(s * .36, -.14, .42), n=36); disque(.25, .03, '#BFE9FF', 'verre', b=.01, d=(s * .36, -.14, .42))
    tube(courbe([(-.11, -.1, .44), (0, -.05, .47), (.11, -.1, .44)], 8), .045, NOIR, 'laque', m=8)
    for s in (-1, 1): tube(courbe([(0, -.6, .46), (s * .24, -.56, .46), (s * .5, -.68, .4), (s * .68, -.52, .32)], 16), [.05 + .1 * math.sin(pi * min(1, (i + 3) / 16)) * (1 - i / 17) + .012 for i in range(17)], '#4A2A14', 'doux', m=10)
def emoji():
    visage(); oeil(-.3, .2, .12, 1.5); tube(courbe([(.17, .18, .72), (.32, .28, .7), (.47, .18, .64)], 10), .05, NOIR, 'brillant', m=8); plaque(adoucir([(-.42, .0), (.42, .0), (.3, -.32), (0, -.45), (-.3, -.32)], .09), .1, '#7A1026', 'laque', biseau=.03, d=(0, -.12, .66), t=(14, 0, 0)); plaque(adoucir([(-.34, .0), (.34, .0), (.32, -.09), (-.32, -.09)], .02), .06, '#FFFFFF', 'laque', biseau=.015, d=(0, -.14, .72), t=(14, 0, 0))
    bille((.17, .27, .07), '#FF6F8E', 'brillant', d=(.1, -.58, .66), t=(24, 0, 0)); [bille((.13, .09, .04), '#FF8A4A', 'laque', d=(s * .58, -.1, .56), t=(5, s * 38, 0)) for s in (-1, 1)]
def cube(c, s, e=.6, cl=IVOIRE, **k): boite(e, e, e, c, 'laque', b=e * .14, seg=4); texte(s, e * .5, e * .12, cl, 'laque', police='brico' if s.isdigit() or s == 'I' else 'bagel', d=(0, 0, e * .5 + .01), biseau=.012); return 0
def ordre():
    for x, y, r, c, s in ((-.42, -.62, 6, VERT, '1'), (.36, -.62, -8, JAUNE, '2'), (-.06, .07, 10, ORANGE, '3'), (.02, .72, -6, ROUGE, '4')): ici(lambda c=c, s=s: cube(c, s, .66 if y < .5 else .58), (x, y, 0), (0, r * 2, r * .35))
def intrus():
    for x, y in ((-.48, .48), (.48, .48), (-.48, -.48)): ici(lambda: (boite(.8, .8, .5, BLEU, 'laque', b=.14, seg=4), bille((.1, .13, .05), '#FFFFFF', 'brillant', n=14, d=(-.15, .06, .25)), bille((.1, .13, .05), '#FFFFFF', 'brillant', n=14, d=(.15, .06, .25)), bille((.05, .07, .03), NOIR, 'brillant', n=10, d=(-.13, .05, .29)), bille((.05, .07, .03), NOIR, 'brillant', n=10, d=(.17, .05, .29))), (x, y, 0))
    ici(lambda: (bille((.46, .46, .36), ROSE, 'brillant', n=32), bille((.12, .15, .06), '#FFFFFF', 'brillant', n=14, d=(-.16, .1, .3)), bille((.12, .15, .06), '#FFFFFF', 'brillant', n=14, d=(.16, .1, .3)), bille((.055, .07, .03), NOIR, 'brillant', n=10, d=(-.18, .1, .355)), bille((.055, .07, .03), NOIR, 'brillant', n=10, d=(.14, .1, .355)), tube(courbe([(-.13, -.16, .33), (0, -.22, .34), (.13, -.16, .33)], 8), .025, NOIR, 'laque', m=6), [tour([(.1, 0), (.07, .12), (0, .24)], JAUNE, 'laque', n=14, d=(s * .24, .36, 0), t=(0, 0, -s * 28)) for s in (-1, 1)]), (.5, -.48, .18))
def encheres():
    def m(): cylindre(.3, .86, '#9A5A2A', 'laque', b=.05, t=(0, 0, 90)); [anneau(.31, .04, OR, 'or', d=(s * .26, 0, 0), t=(0, 0, 90), n=36, m=8) for s in (-1, 1)]; [cylindre(.33, .1, '#7A4420', 'laque', b=.03, d=(s * .43, 0, 0), t=(0, 0, 90)) for s in (-1, 1)]; tour([(.0, -1.35), (.09, -1.33), (.1, -1.2), (.065, -1.0), (.075, -.5), (.06, -.25), (.08, -.2)], '#C07A3A', 'laque', n=20)
    ici(m, (-.2, .38, .05), (0, 0, 52)); tour([(0, -.98), (.56, -.98), (.62, -.94), (.62, -.86), (.52, -.82), (.48, -.76), (0, -.76)], '#7A4420', 'laque', n=44, d=(-.42, 0, 0)); anneau(.6, .03, OR, 'or', d=(-.42, -.84, 0))
def interdit():
    bulle(1.6, 1.15, .24, IVOIRE, d=(0, .16, 0)); [bille((.12, .12, .07), VIOLET, 'brillant', d=(x, .16, .13)) for x in (-.4, 0, .4)]; jonc(.84, .1, ROUGE, 'brillant', d=(0, .06, .24), n=52); tube([(-.57, .64, .24), (.57, -.52, .24)], .09, ROUGE, 'brillant')
def mime():
    bille((.68, .8, .55), '#FFFFFF', 'laque', n=40, d=(0, -.1, 0)); [oeil(s * .25, .06, .085, 1.5, .5) for s in (-1, 1)]; [plaque(adoucir([(-.045, 0), (0, .16), (.045, 0), (0, -.24)], .01, 2), .04, NOIR, 'laque', biseau=.01, d=(s * .25, -.24, .49), t=(5, s * 20, 0)) for s in (-1, 1)]; [plaque(adoucir([(-.05, 0), (0, .14), (.05, 0)], .01, 2), .04, NOIR, 'laque', biseau=.01, d=(s * .25, .22, .5), t=(-20, s * 20, 0)) for s in (-1, 1)]
    tube(courbe([(-.2, -.46, .46), (0, -.55, .5), (.2, -.46, .46)], 10), [.03, .045, .055, .06, .06, .06, .06, .06, .055, .045, .03], ROUGE, 'brillant', m=8); [bille((.11, .08, .03), '#FF8FB0', 'laque', d=(s * .44, -.24, .41), t=(0, s * 42, 0)) for s in (-1, 1)]
    tour([(.55, .46), (.72, .5), (.78, .62), (.6, .76), (.2, .84), (0, .84)], NOIR, 'doux', n=40, d=(.05, -.06, 0), t=(0, 0, -7)); tube([(.12, .76, 0), (.15, .92, 0)], .035, NOIR, 'doux')
    for s in (-1, 1): ici(lambda: (bille((.2, .19, .1), '#FFFFFF', 'laque'), [tube([(-.13 + i * .087, .1, 0), (-.17 + i * .113, .36, .02)], .05, '#FFFFFF', 'laque', m=8) for i in range(4)], tube([(.13 , -.04, 0), (.3, .12, .02)], .05, '#FFFFFF', 'laque', m=8), anneau(.13, .05, NOIR, 'laque', n=20, m=6, d=(0, -.18, 0))), (s * .82, -.62, .42), (0, 0, -s * 12), .92) if s > 0 else ici(lambda: (bille((.2, .19, .1), '#FFFFFF', 'laque'), [tube([(-.13 + i * .087, .1, 0), (-.17 + i * .113, .36, .02)], .05, '#FFFFFF', 'laque', m=8) for i in range(4)], tube([(-.13 , -.04, 0), (-.3, .12, .02)], .05, '#FFFFFF', 'laque', m=8), anneau(.13, .05, NOIR, 'laque', n=20, m=6, d=(0, -.18, 0))), (s * .82, -.62, .42), (0, 0, -s * 12), .92)
def gribouille():
    c = [q[:2] for q in courbe([(-.9, .1, 0), (-.7, .62, 0), (0, .82, 0), (.75, .55, 0), (.9, -.1, 0), (.55, -.32, 0), (.3, -.22, 0), (.22, -.5, 0), (-.1, -.78, 0), (-.66, -.56, 0)], 60, True)]; plaque([c], .14, '#D99A5A', 'laque', biseau=.04, trous=[cercle(.13, 22, .5, .02)])
    for x, y, q in ((-.58, .28, ROUGE), (-.2, .52, JAUNE), (.25, .5, VERT), (-.62, -.2, BLEU), (-.28, -.5, VIOLET)): bille((.18, .16, .09), q, 'brillant', n=22, d=(x, y, .08))
    def pin(): tube([(0, -1.2, 0), (0, .25, 0)], [.03, .06], BLEU, 'laque', m=12); tour([(.065, .2), (.085, .24), (.09, .45), (.08, .5)], GRIS, 'metal', n=20); tour([(.08, .48), (.11, .6), (.09, .78), (.03, .94), (0, .97)], ROSE, 'doux', n=20)
    ici(pin, (.18, -.12, .28), (-8, 0, 40))
def fredonne(): ici(lambda: micro(GRIS, VIOLET), (-.18, -.04, 0), (0, 0, 24), .98); note(JAUNE, 'brillant', .62, (.62, .42, .1), (0, 0, 8), True); note(ROSE, 'brillant', .5, (.52, -.5, .2), (0, 0, -10))
def repliques():
    bulle(1.75, 1.25, .26, ROUGE, d=(0, .16, 0)); g = [(-.12, .2), (0, .25), (.13, .2), (.18, .06), (.14, -.1), (.02, -.28), (-.12, -.32), (-.05, -.16), (-.1, -.05), (-.16, .06)]
    for x in (-.46, -.12): plaque([q[:2] for q in courbe([(-a, -b, 0) for a, b in g], 30, True)], .12, IVOIRE, 'laque', biseau=.035, d=(x - .06, .16, .16))
    for x in (.24, .58): plaque([q[:2] for q in courbe([(a, b, 0) for a, b in g], 30, True)], .12, IVOIRE, 'laque', biseau=.035, d=(x - .06, .2, .16))
def jeton(c, y, x=0, z=0, a=0):
    cylindre(.5, .15, c, 'laque', b=.03, n=40, d=(x, y, z)); [boite(.16, .154, .06, IVOIRE, 'laque', b=.012, seg=1, d=(x + .485 * math.sin(q), y, z + .485 * math.cos(q)), t=(0, math.degrees(q), 0)) for q in [a + i * pi / 4 for i in range(8)]]; cylindre(.33, .165, IVOIRE, 'laque', b=.012, n=32, d=(x, y, z)); cylindre(.29, .18, c, 'laque', b=.012, n=32, d=(x, y, z))
def pari():
    for i, c in enumerate((VERT, VERT, ROUGE, VERT, BLEU)): jeton(c, -.88 + i * .165, -.4 + .025 * math.sin(i * 2.4), 0, i * .4)
    for i, c in enumerate((ROUGE, BLEU)): jeton(c, -.88 + i * .165, .56, .28, i * .7)
    def de():
        boite(.62, .62, .62, IVOIRE, 'laque', b=.12, seg=4)
        for n, tt in ((((-.15, -.15), (.15, .15), (0, 0)), (0, 0, 0)), (((-.15, -.15), (.15, .15), (.15, -.15), (-.15, .15), (0, 0)), (0, 90, 0)), (((0, 0),), (-90, 0, 0)), (((-.15, -.15), (.15, .15), (.15, -.15), (-.15, .15)), (0, -90, 0))): ici(lambda: [bille((.065, .065, .02), ROUGE, 'brillant', n=12, d=(x, y, .31)) for x, y in n], t=tt)
    ici(de, (.42, .18, .1), (18, -28, 14))
def rafale():
    def f():
        tour([(0, -.62), (.2, -.62), (.3, -.5), (.38, -.1), (.36, .3), (.2, .72), (.06, .95), (0, .98)], IVOIRE, 'laque', n=36); tour([(.267, .56), (.2, .725), (.06, .955), (0, .99)], ROUGE, 'brillant', n=36, e=(1.03, 1.005, 1.03)); disque(.16, .1, '#4FB6FF', 'brillant', d=(0, .2, .35)); jonc(.17, .035, d=(0, .2, .38), n=28); anneau(.36, .035, ROUGE, 'laque', d=(0, -.24, 0), n=36, m=6)
        for i in range(3): ici(lambda: plaque(adoucir([(.26, -.05), (.62, -.45), (.62, -.82), (.24, -.55)], .07), .09, ROUGE, 'laque', biseau=.035), t=(0, 90 + i * 120, 0))
        tour([(.17, -.6), (.24, -.74), (0, -.72)], NUIT, 'laque', n=28); tour([(.0, -.7), (.17, -.76), (.21, -.9), (.12, -1.15), (0, -1.36)], ORANGE, 'lum', n=24); tour([(.0, -.7), (.09, -.8), (.1, -.95), (0, -1.12)], '#FFE27A', 'lum', n=20, d=(0, 0, .13))
    ici(f, (.12, .12, 0), (0, 0, -36), .94)
def drapeau(cs, sens=1):
    def f():
        for i, c in enumerate(cs):
            S = [[(sens * u * 1.15, .42 - v * .74 + .06 * math.sin(u * 5), .09 * math.sin(u * 5.5) + w) for v, w in ((0, .025), (1, .025), (1, -.025), (0, -.025))] for u in [(i + k / 4) / len(cs) for k in range(5)]]; loft(S, c, 'laque', lisse=False)
        tube([(0, -1.2, 0), (0, .5, 0)], .045, OR, 'or', m=10); bille(.085, OR, 'or', n=16, d=(0, .55, 0))
    return f
def drapeaux(): ici(drapeau(('#2447C8', '#FFFFFF', ROUGE)), (.1, .16, .12), (0, 0, -12), .86); ici(drapeau(('#0A8A5F', '#FFFFFF', '#FF8A1F'), -1), (-.1, .3, -.12), (0, 0, 12), .86)
def pays():
    s = open(os.path.join(RACINE, 'data', 'pays.js')).read(); d = re.search(r'\["France","([^"]+)"', s).group(1); L = [[tuple(map(float, q.split(','))) for q in re.findall(r'[\d.]+,[\d.]+', m)] for m in d.split('M') if m]; L = [l for l in L if len(l) > 8]; xs = [x for l in L for x, _ in l]; ys = [y for l in L for _, y in l]; cx, cy, k = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, 1.85 / max(max(xs) - min(xs), max(ys) - min(ys))
    for l in L: # le contour, repris à pas réguliers et un peu lissé pour que le bord s'arrondisse bien
        l = [((x - cx) * k, -(y - cy) * k) for x, y in l]; T = [0]
        for a, b in zip(l, l[1:] + l[:1]): T.append(T[-1] + math.dist(a, b))
        n = max(16, int(T[-1] / .05)); R = []; i = 0
        for j in range(n):
            t = T[-1] * j / n
            while T[i + 1] < t: i += 1
            a, b = l[i], l[(i + 1) % len(l)]; u = (t - T[i]) / max(1e-9, T[i + 1] - T[i]); R.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u))
        R = [tuple((R[j - 1][q] + 2 * R[j][q] + R[(j + 1) % n][q]) / 4 for q in (0, 1)) for j in range(n)]; plaque(R, .28, TURQ, 'laque', biseau=.014, seg=2)
    texte('?', .72, .14, IVOIRE, 'brillant', d=(-.04, .02, .18))
def voyelles():
    ici(lambda: (boite(1.15, 1.15, .9, ORANGE, 'laque', b=.18, seg=5), boite(.92, .92, .06, '#FFB05A', 'laque', b=.1, d=(0, 0, .44))), (0, -.12, 0)); texte('A', .62, .12, IVOIRE, 'laque', d=(0, -.38, .5)); m = [q[:2] for q in courbe([(-.66, .2, 0), (-.35, .32, 0), (0, .24, 0), (.35, .32, 0), (.66, .2, 0), (.6, -.06, 0), (.3, -.16, 0), (0, -.02, 0), (-.3, -.16, 0), (-.6, -.06, 0)], 48, True)]; plaque([m], .1, NOIR, 'laque', biseau=.035, d=(0, .16, .5)); [bille((.15, .11, .05), '#FFFFFF', 'brillant', n=20, d=(s * .3, .25, .54)) for s in (-1, 1)]; [bille((.06, .075, .03), NOIR, 'brillant', n=12, d=(s * .3 + .05, .24, .585)) for s in (-1, 1)]
    tour([(.66, .46), (.68, .5), (.64, .58), (.5, .78), (.2, .9), (0, .92)], NOIR, 'doux', n=36, d=(0, -.02, 0), e=(1, 1, .82)); anneau(.62, .075, ORANGE, 'doux', n=36, m=8, d=(0, .5, 0), e=(1, 1, .82))
def anagrammes(): ici(lambda: cube(VERT, 'Z', .78), (-.46, -.42, .05), (8, 20, 14)); ici(lambda: cube(JAUNE, 'A', .74, NUIT), (.46, -.3, .15), (-6, -24, -12)); ici(lambda: cube(ROSE, 'E', .72), (.0, .5, 0), (10, 8, 20))
def maillon(c, m='or'): tube([q for q in [((.44 if abs(x) > .1 else 0) + 0 if False else x, y, 0) for x, y in arrondi(.78, .5, .249, 8)]], .11, c, m, ferme=True)
def commun(): ici(lambda: maillon(OR), (-.52, .34, 0), (0, 0, -34)); ici(lambda: maillon(VIOLET, 'brillant'), (0, 0, 0), (62, 0, -34)); ici(lambda: maillon(OR), (.52, -.34, 0), (0, 0, -34))
def phrase(): bulle(1.75, 1.2, .26, BLEU, d=(0, .16, 0)); [bille((.15, .15, .1), IVOIRE, 'brillant', d=(x, .16, .15)) for x in (-.46, 0, .46)]
def traduit():
    ici(lambda: (bulle(1.2, .9, .2, ROSE, 1), texte('EN', .36, .08, IVOIRE, 'laque', d=(0, .0, .12))), (-.34, .42, -.12), (0, 0, 6)); ici(lambda: (bulle(1.2, .9, .2, BLEU, -1), texte('FR', .36, .08, IVOIRE, 'laque', d=(0, .0, .12))), (.34, -.3, .16), (0, 0, -5))
def plusmoins():
    tour([(0, -1.0), (.5, -1.0), (.54, -.95), (.5, -.88), (.2, -.82), (.07, -.7), (.055, .55), (.1, .62), (0, .72)], OR, 'or', n=36); bille(.12, ROUGE, 'brillant', d=(0, .78, 0))
    def fl():
        tube(courbe([(-.86, 0, 0), (-.4, .09, 0), (0, 0, 0), (.4, .09, 0), (.86, 0, 0)], 24), .05, OR, 'or', m=10)
    ici(fl, (0, .58, 0), (0, 0, -9))
    for s, y, c in ((-1, .7, BLEU), (1, .44, ORANGE)): [tube([(s * .84, y, 0), (s * .84 + .33 * math.cos(a), y - .72, .33 * math.sin(a))], .016, OR, 'or', m=5) for a in (.5, 2.6, 4.7)]; tour([(0, -.17), (.2, -.14), (.36, 0), (.4, .03), (.36, .04), (.2, -.08), (0, -.1)], OR, 'or', n=32, d=(s * .84, y - .74, 0)); bille((.24 if s > 0 else .17), c, 'brillant', n=24, d=(s * .84, y - .74 + (.13 if s > 0 else .07), 0))
def bac():
    ici(lambda: (boite(1.3, 1.7, .12, '#C07A3A', 'laque', b=.08, d=(0, -.05, 0)), boite(1.12, 1.45, .06, '#FFFFFF', 'mat', b=.02, d=(0, -.12, .07)), boite(.5, .2, .16, GRIS, 'metal', b=.05, d=(0, .74, .06)), texte('B', .4, .06, ROSE, 'laque', d=(-.3, .28, .12)), [boite(.94, .035, .02, '#A9B8E8', 'mat', b=.006, seg=1, d=(0, -.08 - i * .2, .105)) for i in range(4)], boite(.4, .035, .02, '#A9B8E8', 'mat', b=.006, seg=1, d=(.25, .3, .105))), (-.12, 0, 0), (0, 0, 7))
    def cr(): tour([(0, -.86), (.03, -.82), (.12, -.6)], '#F2CE9B', 'mat', n=6); tour([(0, -.875), (.035, -.8), (0, -.79)], NOIR, 'mat', n=8); cylindre(.125, 1.1, JAUNE, 'laque', b=.01, n=6, d=(0, -.05, 0)); cylindre(.13, .12, GRIS, 'metal', b=.02, n=20, d=(0, .55, 0)); cylindre(.12, .16, '#FF8FB0', 'mat', b=.05, n=20, d=(0, .68, 0))
    ici(cr, (.58, -.1, .26), (0, 0, -28), .98)
def piece(r=.42, s=None, ep=.12): disque(r, ep, OR, 'or', b=.03); jonc(r * .8, .025, d=(0, 0, ep / 2)); s and texte(s, r * .8, .05, '#D98A00', 'or', police='brico', d=(0, 0, ep / 2 + .015))
def cash():
    for i in range(3): ici(lambda i=i: (boite(1.6, .16, .8, '#2FA866', 'laque', b=.03, seg=2), boite(1.4, .165, .6, '#8CE0AE', 'mat', b=.01, seg=1), cylindre(.2, .175, '#2FA866', 'mat', b=.004, n=28), boite(.22, .18, .82, JAUNE, 'laque', b=.02, d=(.5, 0, 0))), (.02 * i, -.72 + i * .175, 0), (0, 4 * i - 4, 0))
    ici(lambda: piece(.46, '€'), (-.34, .34, .1), (0, 14, 8)); ici(lambda: piece(.36, '€'), (.42, .18, .2), (0, -16, -10)); 
def carte():
    tour([(0, -.72), (.95, -.72), (1.02, -.66), (1.0, -.6), (.8, -.6), (0, -.62)], GRIS, 'metal', n=52); tour([(.82, -.58), (.84, -.54), (.8, -.5)] + [(.8 * math.cos(a), -.5 + .84 * math.sin(a)) for a in [i * pi / 20 for i in range(1, 10)]] + [(0, .34)], '#E4E9FF', 'metal', n=52); anneau(.82, .035, OR, 'or', d=(0, -.54, 0)); tour([(.1, .33), (.07, .4), (.05, .46), (.12, .54), (.13, .62), (.08, .7), (0, .72)], OR, 'or', n=24)
    plaque(etoile(.19, .1, doux=.03), .1, ROSE, 'brillant', biseau=.03, d=(-.02, -.08, .76), t=(-30, 0, 0))
def quitte(): ici(lambda: piece(.52), (-.42, -.34, -.24), (0, 20, 0)); ici(lambda: (piece(.74, None, .18), texte('x2', .46, .1, VIOLET, 'brillant', police='brico', d=(0, 0, .12))), (.16, .12, .12), (0, -6, -6))
def cadeau():
    boite(1.3, 1.0, 1.1, VIOLET, 'laque', b=.06, d=(0, -.42, 0)); boite(1.44, .28, 1.24, VIOLET, 'laque', b=.06, d=(0, .12, 0)); boite(.28, 1.02, 1.12, VERT, 'laque', b=.02, d=(0, -.42, 0)); boite(.29, .3, 1.26, VERT, 'laque', b=.03, d=(0, .12, 0)); boite(1.46, .3, .26, VERT, 'laque', b=.03, d=(0, .12, 0))
    for s in (-1, 1): tube(courbe([(0, .28, 0), (s * .3, .72, .04), (s * .62, .66, 0), (s * .46, .36, -.03)], 16, True), .075, VERT, 'brillant', m=10, ferme=True)
    bille(.13, VERT, 'brillant', d=(0, .34, .04)); bille((.24, .22, .1), IVOIRE, 'laque', d=(0, -.4, .62)); boite(.22, .16, .12, IVOIRE, 'laque', b=.04, d=(0, -.58, .62)); [bille((.065, .075, .05), NOIR, 'laque', n=12, d=(s * .09, -.4, .7)) for s in (-1, 1)]; [boite(.018, .09, .03, NOIR, 'mat', b=.004, seg=1, d=(x, -.61, .685)) for x in (-.05, 0, .05)]
def expert():
    loft([[(x, y, z) for x, z in cercle(r, 36)] for y, r in ((-.42, .5), (-.36, .53), (.02, .55), (.04, .5))], NUIT, 'laque'); boite(1.5, .1, 1.5, NUIT, 'laque', b=.04, d=(0, .2, 0), t=(0, 45, 0)); boite(1.34, .03, 1.34, '#3D2F9C', 'laque', b=.01, seg=1, d=(0, .255, 0), t=(0, 45, 0)); cylindre(.08, .07, OR, 'or', b=.02, n=20, d=(0, .29, 0))
    tube(courbe([(0, .31, 0), (.4, .3, .3), (.68, .24, .5), (.72, -.1, .54), (.72, -.32, .54)], 20), .028, OR, 'or', m=8); bille(.08, OR, 'or', n=14, d=(.72, -.36, .54)); tour([(.06, -.4), (.09, -.5), (.13, -.82), (0, -.84)], OR, 'or', n=16, d=(.72, 0, .54))
    for i, (c, l) in enumerate(((ROUGE, 1.3), (JAUNE, 1.4))): boite(l, .2, .95, c, 'laque', b=.05, d=(.02 * i, -.58 - i * .24, 0), t=(0, 8 - i * 14, 0)); boite(l - .08, .13, .9, '#FFF6E0', 'mat', b=.01, d=(.02 * i + .03, -.58 - i * .24, .05), t=(0, 8 - i * 14, 0))
def juke():
    A = lambda l, h: [(-l, -h), *[(l * -math.cos(a), h * .35 + l * .92 * math.sin(a)) for a in [pi * i / 20 for i in range(21)]], (l, -h)]
    plaque(A(.78, 1.0), .7, ROUGE, 'laque', biseau=.08, d=(0, -.02, 0)); plaque(A(.66, .85), .12, JAUNE, 'lum', biseau=.03, d=(0, -.02, .32)); plaque(A(.54, .75), .12, NUIT, 'laque', biseau=.03, d=(0, -.02, .36)); disque(.36, .05, NOIR, 'brillant', d=(0, .42, .44)); disque(.13, .07, ROSE, 'laque', d=(0, .42, .45)); [jonc(r, .008, GRIS, 'metal', d=(0, .42, .466), n=36) for r in (.2, .27, .32)]
    boite(.86, .3, .1, OR, 'or', b=.05, d=(0, -.12, .44)); [boite(.13, .16, .06, c, 'brillant', b=.03, d=(-.3 + i * .2, -.12, .5)) for i, c in enumerate((TURQ, VERT, ROSE, VIOLET))]; [boite(.07, .46, .07, OR, 'or', b=.03, d=(-.36 + i * .18, -.58, .43)) for i in range(5)]
    for s in (-1, 1): tube([(s * .74, -.9, .34), (s * .74, .3, .34)], .05, TURQ, 'lum', m=8)
    boite(1.7, .16, .8, OR, 'or', b=.05, d=(0, -1.0, 0))
def paroles():
    n = len(P)
    loft([[(x, y, z) for x, z in arrondi(l, p, min(l, p) * .42, 6)] for y, l, p in ((-.32, .36, .3), (-.26, .56, .44), (0, .7, .54), (.55, .72, .56), (.82, .56, .44), (.9, .3, .24))], GRIS, 'metal', sub=0)
    for i in range(6): y = -.14 + i * .17; loft([[(x, y + q, z) for x, z in arrondi(l, p, .24, 6)] for q, l, p in ((-.028, .73 + .02, .57 + .02), (0, .79, .62), (.028, .75, .59))], NOIR if i != 2 else ROSE, 'laque')
    boite(.12, 1.12, .64, OR, 'or', b=.05, d=(0, .3, 0)); tube(courbe([(-.42, .3, 0), (-.46, -.2, 0), (0, -.55, 0), (.46, -.2, 0), (.42, .3, 0)], 24), .05, OR, 'or', m=8); [disque(.09, .1, OR, 'or', d=(s * .42, .3, 0)) for s in (-1, 1)]; tube([(0, -.5, 0), (0, -.95, 0)], .055, GRIS, 'metal'); tour([(0, -1.05), (.46, -1.05), (.5, -1.0), (.44, -.94), (.1, -.88), (0, -.88)], NUIT, 'laque', n=36); ici(lambda: plaque([q[:2] for q in courbe([(0, -.2, 0), (.24, .06, 0), (.14, .24, 0), (0, .13, 0), (-.14, .24, 0), (-.24, .06, 0)], 36, True)], .14, ROUGE, 'brillant', biseau=.05), (.72, .62, .1), (0, 0, -12), 1.1)
def grille():
    C = [ROUGE, BLEU, JAUNE, VERT, IVOIRE, ROSE, VIOLET, ORANGE, TURQ]
    boite(1.95, 1.95, .2, NUIT, 'laque', b=.12, d=(0, 0, -.1))
    for i in range(9): boite(.54, .54, .3, C[i], 'laque', b=.09, seg=4, d=(-.6 + i % 3 * .6, .6 - i // 3 * .6, .1 + (.12 if i == 4 else 0)))
    texte('?', .34, .08, VIOLET, 'brillant', d=(0, 0, .4))
def chrono(c=ROUGE):
    disque(.8, .3, c, 'laque', b=.08, n=56); jonc(.76, .07, d=(0, 0, .13), n=56); disque(.68, .06, '#FFFFFF', 'laque', b=.02, d=(0, 0, .15), n=48); cylindre(.12, .2, OR, 'or', b=.03, d=(0, .9, 0)); cylindre(.2, .14, OR, 'or', b=.05, d=(0, 1.04, 0)); ici(lambda: cylindre(.1, .22, OR, 'or', b=.03, d=(0, .9, 0)), t=(0, 0, -40))
    [boite(.05 if i % 3 else .08, .1 if i % 3 else .16, .03, NOIR, 'mat', b=.01, seg=1, d=(.56 * math.sin(a), .56 * math.cos(a), .19), t=(0, 0, -math.degrees(a))) for i, a in enumerate([i * pi / 6 for i in range(12)])]
    plaque([(0, 0), *[(.44 * math.sin(a), .44 * math.cos(a)) for a in [i * .15 for i in range(8)]]], .03, '#FFC3BE', 'mat', biseau=.004, seg=1, d=(0, 0, .185)); tube([(0, -.1, .22), (.42 * math.sin(1.05), .42 * math.cos(1.05), .22)], .035, c, 'laque', m=8); disque(.08, .1, OR, 'or', d=(0, 0, .22), n=20)
def pile(): ici(chrono, (0, -.1, 0), (0, 0, 8), .98)
def curseur():
    boite(2.0, .7, .3, NUIT, 'laque', b=.16, seg=5, d=(0, -.22, 0)); 
    for i, c in enumerate((TURQ, VERT, JAUNE, ORANGE, ROUGE)): boite(.33, .2, .1, c, 'laque', b=.04 if i % 4 else .09, d=(-.68 + i * .34, -.22, .14))
    [boite(.03, .1, .04, IVOIRE, 'mat', b=.008, seg=1, d=(-.68 + i * .17, -.42, .15)) for i in range(9)]
    boite(.2, .5, .22, IVOIRE, 'laque', b=.08, d=(.24, -.22, .26)); boite(.05, .3, .06, ROSE, 'lum', b=.02, d=(.24, -.22, .37)); plaque(adoucir([(-.26, .5), (.26, .5), (.26, .16), (0, -.14), (-.26, .16)], .09), .18, ROSE, 'brillant', biseau=.06, d=(.24, .36, .18)); bille((.11, .11, .05), IVOIRE, 'brillant', d=(.24, .67, .27))
def coffre():
    etui(1.75, 1.6, 1.1, ORANGE, d=(0, .02, -.1)); boite(1.45, 1.3, .12, '#FFA64A', 'laque', b=.1, d=(0, .02, .46)); cadre(1.4, 1.25, .1, [(.028 * math.cos(q), .028 * math.sin(q)) for q in [2 * pi * j / 8 for j in range(8)]], OR, 'or', d=(0, .02, .51))
    disque(.36, .12, GRIS, 'metal', d=(-.16, .1, .56)); disque(.27, .1, NOIR, 'laque', d=(-.16, .1, .62)); [boite(.022, .06, .02, IVOIRE, 'mat', b=.004, seg=1, d=(-.16 + .22 * math.sin(a), .1 + .22 * math.cos(a), .675), t=(0, 0, -math.degrees(a))) for a in [i * pi / 6 for i in range(12)]]; disque(.1, .14, OR, 'or', d=(-.16, .1, .68), n=24)
    ici(lambda: ([tube([(0, 0, 0), (.24 * math.cos(a), .24 * math.sin(a), 0)], .03, OR, 'or', m=8) for a in (pi / 2, pi / 2 + 2.094, pi / 2 + 4.188)], bille(.07, OR, 'or', n=14)), (.45, .1, .62)); [bille(.05, OR, 'or', n=10, d=(sx * .62, .02 + sy * .55, .53)) for sx in (-1, 1) for sy in (-1, 1)]; [boite(.3, .16, .3, NUIT, 'laque', b=.05, d=(s * .56, -.86, z)) for s in (-1, 1) for z in (.2, -.4)]; [boite(.1, .3, .2, OR, 'or', b=.04, d=(-.9, .02 + s * .4, .3)) for s in (-1, 1)]
def nioui():
    visage(); oeil(-.3, .2, .12, 1.5); oeil(.3, .2, .12, 1.5); [ici(lambda a=a: boite(.78, .2, .06, IVOIRE, 'laque', b=.025), (0, -.32, .72), (16, 0, a)) for a in (24, -24)]; [tube(courbe([(s * .16, .54, .62), (s * .32, .6, .56), (s * .46, .5, .52)], 8), .04, '#8A4B12', 'laque', m=8) for s in (-1, 1)]; bille((.1, .15, .08), '#7FD6FF', 'brillant', n=16, d=(.62, .5, .42), t=(0, 0, -14))
def marathon():
    c = [(1.0 * math.cos(a), .06 + .8 * math.sin(a) + .06, .28 * math.sin(a / 1) * 0 + .16 * math.cos(a)) for a in [2 * pi * i / 48 for i in range(48)]]; cen = Vector((0, .12, 0))
    for r in (.9, 1.06): tube([((x) * r * .82, .1 + (y - .12) * r, z + (r - .98) * 0) for x, y, z in c], .04, ROUGE, 'laque', m=8, ferme=True)
    for i in range(0, 48, 3): x, y, z = c[i]; tube([(x * .9 * .82, .1 + (y - .12) * .9, z), (x * 1.06 * .82, .1 + (y - .12) * 1.06, z)], .03, IVOIRE, 'laque', m=6)
    for s in (-1, 1): tube([(s * .62, -.4, .1), (s * .8, -1.0, 0)], .05, NUIT, 'laque'); 
    boite(1.9, .12, .7, NUIT, 'laque', b=.05, d=(0, -1.0, 0))
    def w(c): boite(.5, .24, .4, c, 'brillant', b=.09, seg=4); boite(.32, .1, .3, NOIR, 'mat', b=.03, d=(-.02, .11, 0)); [bille(.1, k, 'laque', n=16, d=(-.02, .27, z)) for z, k in ((.08, '#FFD2B0'), (-.09, '#8A5637'))]; [tube([(-.02, .16, z), (.02, .42, z + .12)], .025, '#FFD2B0', 'laque', m=6) for z in (.1,)]; [disque(.07, .06, OR, 'or', d=(x, -.12, .2), n=16) for x in (-.14, .14)]
    ici(lambda: w(JAUNE), (-.02, -.62, .22), (0, 0, 0)); ici(lambda: w(TURQ), (.5, -.44, .24), (0, 0, 34)); ici(lambda: w(VIOLET), (-.54, -.44, .2), (0, 0, -34)); texte('8', .62, .14, JAUNE, 'brillant', police='brico', d=(0, .2, .06))
def depart():
    tour([(0, -1.0), (.5, -1.0), (.54, -.95), (.54, -.78), (.46, -.72), (0, -.72)], NUIT, 'laque', n=40); boite(.5, .12, .04, OR, 'or', b=.02, d=(0, -.86, .53)); tour([(.36, -.72), (.3, -.62), (.1, -.5), (.08, -.32), (.16, -.22), (.42, -.02), (.6, .4), (.64, .86), (.68, .92), (.62, .95), (.58, .9), (.5, .4), (0, .3)], OR, 'or', n=44); plaque(etoile(.26, .13, doux=.03), .1, ROUGE, 'brillant', biseau=.035, d=(0, .46, .64), t=(-7, 0, 0))
    for s in (-1, 1): tube(courbe([(s * .58, .74, 0), (s * .94, .76, 0), (s * .9, .3, 0), (s * .44, .06, 0)], 20), .06, OR, 'or', m=10)
TOUT = dict(qcm=qcm, buzz=buzz, echelle=echelle, fatal=fatal, face=face, duel=duel, vf=vf, btm=btm, bte=bte, btfilm=btfilm, btserie=btserie, btanime=btanime, btdisney=btdisney, images=images, logos=logos, flou=flou, lieu=lieu, serieux=serieux, prix=prix, nombre=nombre, indices=indices, emoji=emoji, ordre=ordre, intrus=intrus, encheres=encheres, interdit=interdit, mime=mime, gribouille=gribouille, fredonne=fredonne, repliques=repliques, pari=pari, rafale=rafale, drapeaux=drapeaux, pays=pays, voyelles=voyelles, anagrammes=anagrammes, commun=commun, phrase=phrase, traduit=traduit, plusmoins=plusmoins, bac=bac, cash=cash, carte=carte, quitte=quitte, cadeau=cadeau, expert=expert, juke=juke, paroles=paroles, grille=grille, pile=pile, curseur=curseur, coffre=coffre, nioui=nioui, marathon=marathon, depart=depart)
def photo(nom, taille=360, ech=40):
    import tempfile; from PIL import Image; bpy.context.view_layer.update(); studio(taille, taille, ech); c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; a, b = math.radians(-22), math.radians(11); D = 8.2; dg = bpy.context.evaluated_depsgraph_get()
    # le cadrage : l'objet remplit toujours l'image, avec une petite marge
    dv = Vector(B((math.sin(-a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)))); q = dv.to_track_quat('Z', 'Y'); dr, ht = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0)); V = [ob.matrix_world @ v.co for ob in P for v in ob.evaluated_get(dg).data.vertices]; U = [(v.dot(dr) / (D - v.dot(dv)), v.dot(ht) / (D - v.dot(dv))) for v in V]; x0, x1, y0, y1 = min(u for u, _ in U), max(u for u, _ in U), min(w for _, w in U), max(w for _, w in U)
    m = max(x1 - x0, y1 - y0) * 1.07; o.location = dv * D; o.rotation_euler = q.to_euler(); c.angle = 2 * math.atan(m / 2); c.shift_x = (x0 + x1) / 2 / m; c.shift_y = (y0 + y1) / 2 / m; surface((-4, 6, 6), (0, 0, 0), 620, (1, .96, .9), 3.4); surface((5, 1.5, 5), (0, 0, 0), 130, (.75, .8, 1), 4); surface((-5, 2, -4), (0, 0, 0), 420, (.4, .52, 1), 2); surface((5, 3, -4), (0, 0, 0), 420, (1, .4, .72), 2); f = os.path.join(tempfile.gettempdir(), 'lgq-' + nom + '.png'); tirer(f)
    im = Image.open(f); im.save(os.path.join(RACINE, 'img', '3d', 'ep-' + nom + '.webp'), quality=88, method=6)
if __name__ == '__main__':
    a = sys.argv[1:]; seul = '-i' in a; a = [x for x in a if x[0] != '-']
    for n in a or TOUT:
        neuf(); TOUT[n]()
        if not seul: ecrire('e-' + n, portee=.5, rayons=40)
        photo(n)
