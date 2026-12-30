"""Les objets de l'Île aux Couronnes, modelés dans Blender : python3 ile.py [nom…]. Le sol, les chemins et la place de chaque chose viennent de ile_carte.py."""
import sys, numpy as np
from atelier import *
OR, NUIT = '#FFC23A', '#241A63'
BOIS, BOIS2, CREME = '#A9713C', '#7E5230', '#FFF3DC'
# ---------- les cases et ce qui se pose dessus
def case():
    """Une case : un socle blanc bombé, un disque brillant de la couleur de sa sorte (remplacée par le jeu) et un liseré clair."""
    tour([(0, -.3), (1.36, -.3), (1.46, -.05), (1.47, .06), (1.4, .16), (1.27, .2), (1.2, .17), (0, .17)], '#FFFFFF', 'laque', n=48); tour([(1.2, .12), (1.19, .2), (1.13, .245), (.6, .275), (0, .285)], 'eq', 'laque', n=48); anneau(1.02, .022, '#FFFFFF', 'laque', n=48, m=6, d=(0, .25, 0)); ecrire('i-case')
def plateau():   # le plancher rond sous une case, au-dessus de l'eau
    tour([(0, -.5), (1.95, -.5), (2.02, -.42), (2.02, -.16), (1.96, -.1), (0, -.1)], '#B87A40', 'laque', n=36); [boite(3.7 * math.sqrt(max(.05, 1 - (z / 1.95) ** 2)), .07, .34, '#C98B4E' if i % 2 else '#D49A5C', 'laque', b=.025, seg=1, d=(0, -.09, z)) for i, z in enumerate(np.linspace(-1.62, 1.62, 10))]; anneau(2, .08, CREME, 'laque', n=36, m=8, d=(0, -.18, 0))
    for i in range(6): a = i * pi / 3 + .3; cylindre(.13, 2.2, BOIS2, 'laque', n=10, d=(1.7 * math.cos(a), -1.4, 1.7 * math.sin(a)))
    ecrire('i-plateau')
def planche():
    boite(.5, .13, 2.24, '#C98B4E', 'laque', b=.035, seg=2, d=(0, -.02, 0)); [bille((.035, .02, .035), BOIS2, 'laque', n=6, d=(0, .05, s * .95)) for s in (-1, 1)]; ecrire('i-planche')
def poteau():
    cylindre(.12, 2.6, BOIS2, 'laque', n=12, d=(0, -.55, 0)); cylindre(.15, .1, CREME, 'laque', n=12, d=(0, .74, 0)); bille(.13, OR, 'or', n=10, d=(0, .84, 0)); ecrire('i-poteau')
def couronne():
    n = 10; tour([(.62, 0), (.7, .03), (.7, .2), (.63, .23), (.58, .2), (.58, .03)], OR, 'or', n=48, anneau=True)
    for i in range(5):
        a = 2 * pi * i / 5; k = dict(t=(0, math.degrees(-a) + 90, 0)); x, z = .63 * math.cos(a), .63 * math.sin(a)
        plaque(adoucir([(-.37, 0), (.37, 0), (.3, .3), (0, .74), (-.3, .3)], .06), .1, OR, 'or', biseau=.03, d=(x * .97, .17, z * .97), **k); bille(.105, OR, 'or', n=16, d=(x * 1.02, .98, z * 1.02)); bille((.1, .13, .06), ['#E5342B', '#2F6BFF', '#12A86B', '#8B46FF', '#FF7BB5'][i], 'brillant', n=14, d=(x * 1.12, .42, z * 1.12), t=(0, math.degrees(-a) + 90, 0))
    for i in range(10): a = 2 * pi * (i + .5) / 10; bille(.055, '#FFFFFF', 'brillant', n=10, d=(.71 * math.cos(a), .115, .71 * math.sin(a)))
    tour([(0, .06), (.56, .06), (.56, .3), (.4, .5), (0, .56)], '#C4253A', 'doux', n=32); ecrire('i-couronne', sol=0)
def socle():
    tour([(0, 0), (.95, 0), (1, .06), (1, .22), (.9, .3), (.74, .36), (.7, .5), (.74, .6), (.8, .66), (.8, .76), (.74, .8), (0, .8)], '#FFF6DF', 'laque', n=40); anneau(.98, .04, OR, 'or', n=40, m=8, d=(0, .24, 0)); anneau(.79, .035, OR, 'or', n=40, m=8, d=(0, .71, 0)); tour([(0, .79), (.62, .79), (.6, .9), (.4, .94), (0, .95)], '#C4253A', 'doux', n=32); ecrire('i-socle', sol=0)
def de():
    boite(1.5, 1.5, 1.5, '#2F6BFF', 'laque', b=.26, seg=5)
    for t in ((0, 0, 0), (0, 90, 0), (0, 180, 0), (0, 270, 0), (90, 0, 0), (-90, 0, 0)): n = len(P); boite(1.16, 1.16, .07, '#FFFFFF', 'laque', b=.034, seg=2, d=(0, 0, .75)); deplacer(P[n:], t=t)
    ecrire('i-de')
def piece():
    tour([(0, -.07), (.4, -.07), (.42, -.09), (.5, -.09), (.53, -.05), (.53, .05), (.5, .09), (.42, .09), (.4, .07), (0, .07)], OR, 'or', n=40, t=(90, 0, 0)); plaque(etoile(.29, .14, doux=.03), .24, '#FFE08A', 'or', biseau=.03); ecrire('i-piece')

# ---------- la végétation et le décor
def palme(l, a, g='', coul='#3FA34D', p=(0, 0, 0)):
    k = dict(d=p, t=(0, a, 0)); n = 9; S = []
    for i in range(n + 1):
        u = i / n; w = .34 * math.sin(pi * min(1, u * .92 + .08)) ** .7 * (1 - .35 * u); x = l * u; y = .55 * math.sin(u * 2.1) - .75 * u * u; S.append([(x, y - .1, -w), (x, y + .06, -w * .5), (x, y + .13, 0), (x, y + .06, w * .5), (x, y - .1, w), (x, y - .02, 0)])
    loft(S, coul, 'laque', g, **k)
def palmier():
    p = courbe([(0, -.3, 0), (.12, .9, 0), (.42, 2, .05), (.9, 3.1, .05)], 14); tube(p, [.25 - .11 * i / 14 for i in range(15)], '#B07A45', 'mat', m=10)
    for i in range(1, 14, 2): q = p[i]; anneau(.245 - .11 * i / 14, .035, '#8F5F33', 'mat', n=14, m=6, d=q, t=(0, 0, -14 - i))
    def h():
        for i in range(8): palme(1.75 if i % 2 else 1.5, i * 45 + 8, coul='#3FA34D' if i % 2 else '#55BD55', p=(0, (.05 if i % 2 else .16), 0))
        for a in (20, 140, 260): bille(.17, '#7A4A24', 'laque', n=14, d=(.2 * math.cos(math.radians(a)), -.12, .2 * math.sin(math.radians(a))))
    n = len(P); h()
    for o in P[n:]: o['g'] = 'tete'
    deplacer(P[n:], p[-1]); ecrire('i-palmier', sol=0, pivots={'tete': p[-1]})
def arbre():
    tube([(0, -.3, 0), (.03, .5, 0), (0, 1, 0)], [.2, .15, .13], '#8A5A34', 'mat', m=10)
    for r, x, y, z, c in ((.72, 0, 1.55, 0, '#4FAF45'), (.5, .5, 1.3, .15, '#5FC052'), (.46, -.48, 1.28, .1, '#46A03F'), (.44, .05, 1.35, .5, '#6CCB5A'), (.4, .1, 2.08, -.05, '#6CCB5A')): bille((r, r * .9, r), c, 'laque', n=20, d=(x, y, z))
    ecrire('i-arbre', sol=0)
def sapin():
    tube([(0, -.3, 0), (0, .6, 0)], .16, '#7A4E2C', 'mat', m=10)
    for r, y, h, c in ((.95, .4, 1.05, '#2E8B57'), (.76, .95, .95, '#36996A' if 0 else '#339A5F'), (.55, 1.5, .85, '#3BA968')): tour([(0, h), (r * .12, h * .92), (r * .55, h * .42), (r, .06), (r * .96, 0), (r * .5, .07), (0, .1)], c, 'laque', n=18, d=(0, y, 0))
    ecrire('i-sapin', sol=0)
def rocher():
    rng = np.random.default_rng(4)
    for x, z, r, c in ((0, 0, .6, '#A79A97'), (.62, .2, .36, '#93868A'), (-.5, .3, .28, '#B8ACA6')):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
        for v in bm.verts: v.co *= .84 + .3 * rng.random()
        from atelier import _pose; _pose(bm, 'roc', c, 'mat', '', biseau=0, seg=1, lisse=False, angle=.2, e=(r, r * .8, r * .9), d=(x, r * .42, z))
    ecrire('i-rocher', sol=0)
def fleurs():
    for i in range(8):
        a = i * 2.4; r = .16 + .09 * i; x, z = r * math.cos(a), r * math.sin(a); h = .2 + .05 * (i % 3); tube([(x, -.05, z), (x, h, z)], .018, '#4FA83F', 'mat', m=3, bouts=False); c = ['#FF7BB5', '#FFFFFF', '#FFC61A'][i % 3]
        for j in range(5): b = j * 2 * pi / 5; bille((.06, .03, .06), c, 'laque', n=5, d=(x + .062 * math.cos(b), h, z + .062 * math.sin(b)))
        bille(.04, '#FF9A1F' if i % 3 != 2 else '#B5651D', 'laque', n=6, d=(x, h + .02, z))
    for i in range(5): a = i * 1.3 + .4; tour([(.0, .3), (.05, .1), (.07, 0)], '#57AE3F', 'mat', n=5, d=(.45 * math.cos(a), 0, .45 * math.sin(a)), t=(10, 0, 14))
    ecrire('i-fleurs', sol=0)
def maison():
    boite(1.7, 1.15, 1.45, '#FFF3DC', 'laque', b=.09, d=(0, .55, 0)); [boite(1.56, .16, 1.74, 'eq', 'laque', b=.06, d=(s * .56, 1.6, 0), t=(0, 0, -s * 41.7)) for s in (-1, 1)]; plaque(adoucir([(-.83, 0), (.83, 0), (0, .74)], .05), 1.56, '#FFF3DC', 'laque', biseau=.02, d=(0, 1.09, 0))
    boite(.46, .78, .1, BOIS, 'laque', b=.05, d=(0, .39, .73)); bille(.035, OR, 'or', n=10, d=(.14, .4, .8))
    for s in (-1, 1): boite(.36, .36, .08, '#8FD3F5', 'brillant', b=.04, d=(s * .56, .66, .73)); boite(.44, .07, .12, BOIS, 'laque', b=.02, d=(s * .56, .45, .74)); boite(.04, .36, .1, '#FFFFFF', 'laque', b=.01, seg=1, d=(s * .56, .66, .74))
    cylindre(.15, .08, '#8FD3F5', 'brillant', n=20, d=(0, 1.38, .8), t=(90, 0, 0)); boite(.24, .55, .24, '#D98C5F', 'mat', b=.03, d=(.52, 1.85, -.25)); boite(.32, .1, .32, '#B86F47', 'mat', b=.03, d=(.52, 2.12, -.25)); ecrire('i-maison', sol=0)
def moulin():
    tour([(0, 0), (.95, 0), (.95, .12), (.88, .16), (.66, 2.3), (.7, 2.36), (.7, 2.44), (0, 2.44)], '#FFF3DC', 'laque', n=32); tour([(.8, 0), (.74, .1), (.34, .7), (0, .92)], '#E5342B', 'laque', n=32, d=(0, 2.42, 0)); boite(.5, .85, .12, BOIS, 'laque', b=.06, d=(0, .45, .86), t=(-6, 0, 0))
    for y, a in ((1.4, 0), (1.75, 100)): boite(.26, .34, .1, '#8FD3F5', 'brillant', b=.04, d=(.76 * math.sin(math.radians(a)), y, .76 * math.cos(math.radians(a))), t=(0, a, 0))
    cylindre(.09, .5, BOIS2, 'laque', n=14, d=(0, 2.55, .82), t=(90, 0, 0))
    def a():
        bille(.16, OR, 'or', n=16, d=(0, 0, .06))
        for i in range(4): n0 = len(P); boite(.08, 1.65, .06, BOIS, 'laque', b=.02, d=(0, .86, 0)); boite(.42, 1.2, .035, '#FFFFFF', 'laque', b=.015, seg=1, d=(.24, 1.05, 0)); [boite(.42, .035, .05, BOIS, 'laque', b=.01, seg=1, d=(.24, .5 + .28 * j, .01)) for j in range(5)]; deplacer(P[n0:], t=(0, 0, 90 * i))
    n = len(P); groupe('ailes', a); deplacer(P[n:], (0, 2.55, 1.08)); ecrire('i-moulin', sol=0, pivots={'ailes': (0, 2.55, 1.08)})
def phare():
    for i in range(5): r = lambda h: .72 - .055 * h; y = i * .62; tour([(r(i), y), (r(i + 1), y + .62), (0, y + .62), (0, y)], '#E5342B' if i % 2 == 0 else '#FFFFFF', 'laque', n=32)
    tour([(0, 3.1), (.62, 3.1), (.66, 3.16), (.62, 3.22), (0, 3.22)], NUIT, 'laque', n=32); cylindre(.33, .5, '#FFE9A8', 'lum', n=20, d=(0, 3.46, 0)); [tube([(.36 * math.cos(a), 3.2, .36 * math.sin(a)), (.36 * math.cos(a), 3.72, .36 * math.sin(a))], .025, NUIT, 'laque', m=6) for a in [i * pi / 3 for i in range(6)]]; tour([(.48, 0), (.44, .06), (.12, .4), (0, .46)], '#E5342B', 'laque', n=28, d=(0, 3.7, 0)); bille(.07, OR, 'or', n=10, d=(0, 4.2, 0)); ecrire('i-phare', sol=0)
def bateau():
    S = []
    for i in range(13): u = i / 12; w = .62 * math.sin(pi * min(1, .12 + u * .88)) ** .6 if u < 1 else .02; w = max(w, .02); x = -1.7 + 3.4 * u; h = .16 * (2 * u - 1) ** 2 + .08 * u; S.append([(x, .62 + h, -w), (x, .1 + h, -w * .78), (x, -.18 + h, 0), (x, .1 + h, w * .78), (x, .62 + h, w), (x, .54 + h, 0)])
    loft(S, BOIS, 'laque'); tube([(p[4][0], p[4][1], p[4][2]) for p in S], .05, '#FFF3DC', 'laque', m=8); tube([(p[0][0], p[0][1], p[0][2]) for p in S], .05, '#FFF3DC', 'laque', m=8); cylindre(.07, 2.7, BOIS2, 'laque', n=12, d=(-.05, 1.9, 0))
    n = 10; S = [[(-.02 + 1.35 * (1 - j / n) * u, .95 + 2.1 * j / n, .32 * math.sin(pi * u) * (1 - j / n)) for u in [k / 8 for k in range(9)]] for j in range(n + 1)]
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in s] for s in S]
    for a, b in zip(V, V[1:]):
        for i in range(8): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    from atelier import _pose; o = _pose(bm, 'voile', '#FFFFFF', 'doux', ''); m = o.modifiers.new('e', 'SOLIDIFY'); m.thickness = .035
    plaque([(0, 0), (.5, .14), (0, .3)], .03, '#E5342B', 'doux', biseau=.005, d=(-.05, 3.0, 0)); ecrire('i-bateau')
def arche():   # le portique du départ
    for s in (-1, 1):
        cylindre(.17, 2.7, '#FFF3DC', 'laque', n=18, d=(s * 1.75, 1.3, 0)); [anneau(.18, .05, '#E5342B', 'laque', n=18, m=8, d=(s * 1.75, .35 + .5 * i, 0)) for i in range(5)]; bille(.24, OR, 'or', n=18, d=(s * 1.75, 2.78, 0))
    boite(3.7, .82, .22, '#E5342B', 'laque', b=.12, seg=4, d=(0, 2.3, 0)); boite(3.44, .58, .26, NUIT, 'laque', b=.09, seg=3, d=(0, 2.3, 0)); texte('DÉPART', .3, .1, OR, 'or', d=(0, 2.3, .16)); ecrire('i-arche', sol=0)
def nuage():
    for r, x, y, z in ((.9, 0, 0, 0), (.66, .95, -.12, .1), (.6, -.95, -.14, .05), (.5, 1.6, -.3, 0), (.45, -1.6, -.3, .1), (.6, .35, .4, -.15), (.5, -.45, .3, .2)): bille((r, r * .78, r * .9), '#FFFFFF', 'doux', n=20, d=(x, y, z))
    ecrire('i-nuage')
def coffre():
    boite(1.1, .5, .72, BOIS, 'laque', b=.05, d=(0, .25, 0)); [boite(.12, .54, .77, OR, 'or', b=.03, d=(s * .4, .25, 0)) for s in (-1, 1)]; [bille(.13, OR, 'or', n=12, d=(.16 * (i % 5 - 2), .5 + .05 * (i % 3), .18 * (i % 3 - 1))) for i in range(12)]
    def c(): plaque(cercle(.37, 20, 0, 0, 0, 180), 1.1, '#B87A40', 'laque', biseau=.04, t=(0, 90, 0)); [plaque(cercle(.41, 20, 0, 0, 0, 180), .13, OR, 'or', biseau=.03, d=(s * .4, 0, 0), t=(0, 90, 0)) for s in (-1, 1)]
    n = len(P); c(); deplacer(P[n:], (0, .62, -.42), (-62, 0, 0)); boite(.2, .22, .08, OR, 'or', b=.03, d=(0, .42, .38)); ecrire('i-coffre', sol=0)
def feu():     # un feu de camp, sur la plage
    for i in range(3): cylindre(.09, .95, BOIS2, 'mat', n=10, d=(0, .12, 0), t=(82, i * 60, 0))
    [bille((.13, .1, .12), '#A79A97', 'mat', n=8, d=(.55 * math.cos(a), .05, .55 * math.sin(a))) for a in [i * 2 * pi / 9 for i in range(9)]]
    def f():
        for r, h, c, x in ((.26, .85, '#FF7A1A', 0), (.17, .58, '#FFC61A', .03), (.09, .34, '#FFF3C4', 0)): tour([(0, 0), (r, .14 * h), (r * .95, .35 * h), (r * .5, .7 * h), (0, h)], c, 'lum', n=14, d=(x, .12, x))
    groupe('feu', f); ecrire('i-feu', sol=0, pivots={'feu': (0, .12, 0)})
# ---------- le village et le port
def maison2():   # la maison à étage, avec son balcon
    boite(1.9, 2.1, 1.6, CREME, 'laque', b=.09, d=(0, 1.02, 0)); boite(2.02, .14, 1.72, BOIS, 'laque', b=.04, d=(0, 1.12, 0)); loft([[(-1.2, 2.05, -1.02), (1.2, 2.05, -1.02), (1.2, 2.05, 1.02), (-1.2, 2.05, 1.02)], [(-1.2, 2.2, -1.02), (1.2, 2.2, -1.02), (1.2, 2.2, 1.02), (-1.2, 2.2, 1.02)], [(-.62, 3.05, -.42), (.62, 3.05, -.42), (.62, 3.05, .42), (-.62, 3.05, .42)], [(-.5, 3.12, -.3), (.5, 3.12, -.3), (.5, 3.12, .3), (-.5, 3.12, .3)]], 'eq', 'laque', biseau=.05, angle=.3)
    boite(.5, .86, .1, 'eq', 'laque', b=.05, d=(-.42, .43, .81)); bille(.035, OR, 'or', n=10, d=(-.28, .44, .88)); boite(.5, .44, .08, '#8FD3F5', 'brillant', b=.04, d=(.44, .62, .81)); boite(.6, .08, .16, BOIS, 'laque', b=.02, d=(.44, .36, .86))
    for x in (-.5, .5): boite(.46, .62, .08, '#8FD3F5', 'brillant', b=.04, d=(x, 1.62, .81)); boite(.04, .62, .1, '#FFFFFF', 'laque', b=.01, seg=1, d=(x, 1.62, .82)); [boite(.14, .66, .06, 'eq', 'laque', b=.02, d=(x + s * .32, 1.62, .82)) for s in (-1, 1)]
    boite(1.9, .08, .42, BOIS, 'laque', b=.03, d=(0, 1.22, 1)); [boite(.05, .3, .05, '#FFFFFF', 'laque', b=.015, seg=1, d=(-.9 + .225 * i, 1.4, 1.18)) for i in range(9)]; boite(1.9, .06, .08, '#FFFFFF', 'laque', b=.02, d=(0, 1.56, 1.18)); [bille((.1, .07, .08), c, 'laque', n=8, d=(-.7 + .35 * i, 1.6, 1.2)) for i, c in enumerate(('#FF7BB5', '#FFC61A', '#FF7BB5', '#FFFFFF', '#FF7BB5'))]
    boite(.28, .6, .28, '#D98C5F', 'mat', b=.03, d=(.6, 2.95, -.3)); boite(.36, .1, .36, '#B86F47', 'mat', b=.03, d=(.6, 3.26, -.3)); ecrire('i-maison2', sol=0)
def marche():   # le marché : une boutique ronde, toit rayé en pointe et étal bien garni
    tour([(0, 0), (1.62, 0), (1.62, .1), (0, .1)], '#E9CFA0', 'mat', n=36); plaque(cercle(1.42, 30, 0, 0, -65, 245), .82, BOIS, 'laque', biseau=.04, t=(90, 0, 0), d=(0, .5, 0)); plaque(cercle(1.54, 30, 0, 0, -65, 245), .1, '#D49A5C', 'laque', biseau=.03, t=(90, 0, 0), d=(0, .95, 0))
    for i in range(6): a = i * pi / 3 + pi / 6; cylindre(.075, 2.2, CREME, 'laque', n=12, d=(1.34 * math.cos(a), 1.1, 1.34 * math.sin(a)))
    N = 14
    for i in range(N):
        a0, a1 = 2 * pi * i / N, 2 * pi * (i + 1) / N; c = '#14B8C9' if i % 2 else '#FFFFFF'; S = []
        for r, y in ((1.82, 1.92), (1.8, 2.06), (1.3, 2.36), (.7, 2.86), (.1, 3.4)): am = (a0 + a1) / 2; S.append([(r * math.cos(a0), y, r * math.sin(a0)), (r * 1.01 * math.cos(am), y, r * 1.01 * math.sin(am)), (r * math.cos(a1), y, r * math.sin(a1)), (r * .9 * math.cos(a1), y - .06, r * .9 * math.sin(a1)), (r * .9 * math.cos(a0), y - .06, r * .9 * math.sin(a0))])
        loft(S, c, 'laque'); am = (a0 + a1) / 2; cylindre(.4, .07, c, 'laque', n=18, b=.02, d=(1.8 * math.cos(am), 1.95, 1.8 * math.sin(am)), t=(0, 90 - math.degrees(am), 0), e=(1, 1, 1)) if 0 else bille((.36, .24, .09), c, 'laque', n=9, d=(1.78 * math.cos(am), 1.92, 1.78 * math.sin(am)), t=(0, 90 - math.degrees(am), 0))
    bille(.16, OR, 'or', n=16, d=(0, 3.48, 0)); boite(1.5, .5, .1, NUIT, 'laque', b=.1, d=(0, 2.5, 1.5), t=(-14, 0, 0)); texte('MARCHÉ', .24, .08, OR, 'or', d=(0, 2.5, 1.58), t=(-14, 0, 0))
    for i, c in enumerate(('#E5342B', '#FFC61A', '#8B46FF', '#12A86B', '#FF7BB5')): a = math.radians(40 + 25 * i); tour([(0, 0), (.12, 0), (.16, .06), (.14, .2), (.06, .27), (.06, .35), (.085, .39), (0, .39)], c, 'brillant', n=10, d=(1.28 * math.cos(a), 1, 1.28 * math.sin(a)))
    ecrire('i-marche', sol=0)
def fontaine():
    tour([(0, 0), (2.3, 0), (2.36, .08), (2.36, .5), (2.28, .6), (2.1, .6), (2.02, .5), (2.02, .3), (0, .3)], '#EFE3CC', 'laque', n=48); tour([(0, .42), (2.03, .42)], '#5FD0E8', 'brillant', n=48); tour([(0, 0), (.5, 0), (.34, .3), (.26, .9), (.34, 1.2), (1.05, 1.45), (1.1, 1.56), (1, 1.58), (.3, 1.42), (.2, 1.5), (.18, 2), (.5, 2.14), (.54, 2.22), (0, 2.2)], '#FFF6DF', 'laque', n=36); tour([(0, 1.53), (.98, 1.55)], '#8FE4F5', 'brillant', n=36); anneau(1.06, .045, OR, 'or', n=36, m=8, d=(0, 1.57, 0)); anneau(2.2, .05, OR, 'or', n=48, m=8, d=(0, .6, 0))
    n = len(P); tour([(.26, 0), (.3, .02), (.3, .12), (.26, .14)], OR, 'or', n=24, anneau=True); [plaque(adoucir([(-.16, 0), (.16, 0), (.13, .14), (0, .34), (-.13, .14)], .03), .06, OR, 'or', biseau=.02, d=(.28 * math.cos(a), .1, .28 * math.sin(a)), t=(0, 90 - math.degrees(a), 0)) for a in [i * 2 * pi / 5 for i in range(5)]]; deplacer(P[n:], (0, 2.24, 0), e=1.3)
    for i in range(8): a = i * pi / 4; tube([(.95 * math.cos(a), 1.56, .95 * math.sin(a)), (1.25 * math.cos(a), 1.62, 1.25 * math.sin(a)), (1.5 * math.cos(a), 1.2, 1.5 * math.sin(a)), (1.62 * math.cos(a), .4, 1.62 * math.sin(a))], [.05, .06, .07, .08], '#BFF0FA', 'brillant', m=6)
    ecrire('i-fontaine', sol=0)
def cerisier():
    tube(courbe([(0, -.3, 0), (.08, .6, 0), (-.05, 1.2, .05), (.05, 1.7, 0)], 8), [.24, .2, .18, .17, .16, .15, .13, .12, .1], '#7A4A3A', 'mat', m=10); tube([(0, 1, 0), (.45, 1.6, .1)], [.1, .06], '#7A4A3A', 'mat', m=8); tube([(0, 1.1, 0), (-.5, 1.65, -.05)], [.1, .06], '#7A4A3A', 'mat', m=8)
    for r, x, y, z, c in ((.8, 0, 2.2, 0, '#FF9CC4'), (.58, .66, 1.9, .16, '#FFB3D2'), (.55, -.66, 1.88, .08, '#FF8DBA'), (.52, .06, 1.92, .6, '#FFC4DC'), (.48, .15, 2.75, -.05, '#FFC4DC'), (.45, -.35, 2.5, .3, '#FFB3D2'), (.42, 0, 1.95, -.6, '#FF8DBA')): bille((r, r * .86, r), c, 'laque', n=18, d=(x, y, z))
    ecrire('i-cerisier', sol=0)
def buisson():
    for r, x, z, c in ((.5, 0, 0, '#4FAF45'), (.38, .5, .1, '#63C254'), (.36, -.48, .08, '#46A03F'), (.3, .1, .36, '#76D062')): bille((r, r * .84, r), c, 'laque', n=16, d=(x, r * .62, z))
    for i in range(7): a = i * 2.4; bille(.055, ['#FFFFFF', '#FF7BB5', '#FFC61A'][i % 3], 'laque', n=8, d=(.44 * math.cos(a), .52 + .1 * math.sin(i), .2 + .3 * math.sin(a)))
    ecrire('i-buisson', sol=0)
def lampadaire():
    tour([(0, 0), (.24, 0), (.24, .1), (.12, .18), (.07, .3), (.06, 2), (.12, 2.06), (0, 2.08)], '#1E5F6B', 'laque', n=16); anneau(.08, .035, OR, 'or', n=16, m=6, d=(0, 1.2, 0)); bille((.24, .27, .24), '#FFEDB0', 'lum', n=16, d=(0, 2.3, 0)); tour([(.27, 0), (.24, .06), (.08, .2), (0, .22)], '#1E5F6B', 'laque', n=16, d=(0, 2.46, 0)); bille(.05, OR, 'or', n=8, d=(0, 2.72, 0)); ecrire('i-lampadaire', sol=0)
def panneau():
    cylindre(.09, 2.2, BOIS2, 'laque', n=12, d=(0, 1, 0)); bille(.13, OR, 'or', n=12, d=(0, 2.14, 0))
    for y, a, c, s in ((1.72, 14, '#E5342B', 1), (1.24, -16, '#2F6BFF', -1), (.78, 8, '#12A86B', 1)): plaque(adoucir([(-.55 * s, -.17), (.42 * s, -.17), (.68 * s, 0), (.42 * s, .17), (-.55 * s, .17)][::s], .04), .1, c, 'laque', biseau=.03, d=(.1 * s, y, .1), t=(0, a, s * 2)); boite(.6, .05, .03, '#FFFFFF', 'laque', b=.01, seg=1, d=(.02 * s, y, .17), t=(0, a, s * 2))
    ecrire('i-panneau', sol=0)
def caisses():
    def caisse(x, y, z, e, t, c): n = len(P); boite(.8, .8, .8, c, 'laque', b=.03, seg=2); [boite(.9, .12, .9, BOIS2, 'laque', b=.02, seg=1, d=(0, s * .36, 0)) for s in (-1, 1)]; [boite(.1, .8, .86, BOIS2, 'laque', b=.02, seg=1, d=(s * .36, 0, 0)) for s in (-1, 1)]; deplacer(P[n:], (x, y, z), (0, t, 0), e)
    caisse(-.35, .42, 0, 1, 12, '#C98B4E'); caisse(.55, .34, .3, .8, -20, '#D49A5C'); caisse(-.25, 1.16, -.02, .72, 34, '#D49A5C'); tour([(0, 0), (.3, 0), (.38, .4), (.3, .82), (.24, .82), (.24, .76), (0, .76)], '#B87A40', 'laque', n=20, d=(.5, 0, -.52)); [anneau(.345, .03, '#8C97A8', 'metal', n=20, m=6, d=(.5, y, -.52)) for y in (.2, .62)]; anneau(.24, .07, '#E9CFA0', 'mat', n=20, m=8, d=(.62, .72, .3)); ecrire('i-caisses', sol=0)
def navette():   # la navette du port : une petite vedette à cheminée
    S = []
    for i in range(15): u = i / 14; w = max(.03, 1.05 * min(1, (1 - u) * 2.4) ** .55 * (.86 + .14 * min(1, u * 5))); x = -2.3 + 4.9 * u; hh = .34 * u ** 2; S.append([(x, .85 + hh, -w), (x, .1, -w * .86), (x, -.3, -w * .4), (x, -.3, w * .4), (x, .1, w * .86), (x, .85 + hh, w)])
    loft(S, '#E5342B', 'laque', lisse=True); [tube([p[k] for p in S], .07, '#FFFFFF', 'laque', m=8) for k in (0, 5)]; boite(3.6, .1, 1.7, '#D49A5C', 'laque', b=.03, d=(-.4, .82, 0)); boite(1.7, 1, 1.3, '#FFFFFF', 'laque', b=.1, d=(-.3, 1.35, 0)); boite(2, .14, 1.56, '#2F6BFF', 'laque', b=.06, d=(-.3, 1.92, 0)); [cylindre(.2, .06, '#8FD3F5', 'brillant', n=18, d=(-.8 + .5 * i, 1.4, s * .66), t=(90, 0, 0)) for i in range(3) for s in (-1, 1)]; boite(.06, .5, .9, '#8FD3F5', 'brillant', b=.02, d=(.56, 1.5, 0))
    cylindre(.24, .9, '#FFC61A', 'laque', n=20, d=(-.7, 2.4, 0)); cylindre(.26, .2, NUIT, 'laque', n=20, d=(-.7, 2.78, 0)); cylindre(.03, 1.4, CREME, 'laque', n=8, d=(1.6, 1.8, 0)); plaque([(0, 0), (.6, .16), (0, .32)], .03, '#FFC61A', 'doux', biseau=.005, d=(1.6, 2.15, 0)); [anneau(.24, .09, '#FFFFFF', 'laque', n=16, m=8, d=(-1.4 + 1.2 * i, .55, 1.06), t=(90, 0, 0)) for i in range(3)]; ecrire('i-navette')
def epave():   # l'épave du capitaine, échouée sur son rocher
    S = []
    for i in range(13): u = i / 12; w = 1.3 * math.sin(pi * (.1 + .8 * u)) ** .7; x = -3.2 + 6.4 * u; hh = .5 * (2 * u - 1) ** 2; S.append([(x, 1.7 + hh, -w), (x, .5 + hh * .5, -w * .85), (x, -.2, 0), (x, .5 + hh * .5, w * .85), (x, 1.7 + hh, w), (x, 1.5 + hh, 0)])
    loft(S, '#6B4630', 'laque'); [tube([p[k] for p in S], .09, '#8E6240', 'laque', m=8) for k in (0, 4)]; boite(1.5, 1.2, 1.9, '#8E6240', 'laque', b=.06, d=(-2.3, 2.3, 0)); boite(1.7, .14, 2.1, '#6B4630', 'laque', b=.04, d=(-2.3, 2.95, 0)); [boite(.3, .34, .08, '#FFE08A', 'lum', b=.04, d=(-2.6 + .6 * i, 2.35, .97)) for i in range(2)]; cylindre(.13, 5.4, '#6B4630', 'laque', n=12, d=(.2, 4, 0), t=(0, 0, -7)); cylindre(.08, 2.8, '#6B4630', 'laque', n=10, d=(.38, 5, 0), t=(0, 90, 90)); cylindre(.1, 3.2, '#6B4630', 'laque', n=10, d=(2.2, 2.9, 0), t=(0, 0, 18))
    n = 8; Q = [[(.38 + .5 * math.sin(pi * j / n), 5 - 2.6 * j / n, (-1.35 + 2.7 * i / 8) * (1 - .12 * j / n)) for i in range(9)] for j in range(n + 1)]; bm = bmesh.new(); V = [[bm.verts.new(p) for p in s] for s in Q]
    for a, b in zip(V, V[1:]): [bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])) for i in range(8)]
    from atelier import _pose; o = _pose(bm, 'voile', '#3A3350', 'doux', ''); m = o.modifiers.new('e', 'SOLIDIFY'); m.thickness = .05; plaque([(0, 0), (.9, .2), (0, .5)], .04, '#E5342B', 'doux', biseau=.005, d=(.52, 6.3, 0)); [bille((r, r * .7, r), '#93868A', 'mat', n=10, d=p) for r, p in ((1, (2.2, -.1, 1.4)), (.8, (-2.6, 0, 1.5)), (.7, (3.3, 0, -.6)), (.9, (-.4, -.2, 1.8)))]; ecrire('i-epave', sol=0)

# ---------- le lagon
def paillote():
    for x in (-1, 1): [cylindre(.1, 2.6, BOIS2, 'laque', n=10, d=(x, .9, z)) for z in (-.8, .8)]
    boite(2.6, .16, 2.2, '#D49A5C', 'laque', b=.05, d=(0, .5, 0)); boite(2.1, 1.1, 1.5, '#E8C98A', 'laque', b=.06, d=(0, 1.1, -.12)); boite(.6, .9, .1, '#5A3A22', 'laque', b=.04, d=(0, .98, .64)); [boite(.05, 1.1, .06, '#C9A25E', 'laque', b=.02, seg=1, d=(-1 + .2 * i, 1.1, .64)) for i in range(11) if abs(i - 5) > 1]
    for r, y, h, c in ((1.95, 1.75, .7, '#D9A441'), (1.5, 2.2, .7, '#E6B653'), (.95, 2.62, .75, '#F0C665')): tour([(0, h), (r * .3, h * .8), (r, 0), (r * .96, -.1), (r * .5, .02), (0, .05)], c, 'laque', n=14, d=(0, y, 0), lisse=False)
    [boite(.34, .12, .3, BOIS, 'laque', b=.03, d=(0, .32 - .2 * i, 1.2 + .26 * i)) for i in range(2)]; ecrire('i-paillote', sol=0)
def parasol():
    cylindre(.05, 2.3, '#FFFFFF', 'laque', n=10, d=(0, 1.1, 0), t=(0, 0, 6)); N = 10
    for i in range(N): a0, a1 = 2 * pi * i / N, 2 * pi * (i + 1) / N; loft([[(r * math.cos(a0), y, r * math.sin(a0)), (r * math.cos((a0 + a1) / 2), y - .015, r * math.sin((a0 + a1) / 2)), (r * math.cos(a1), y, r * math.sin(a1)), (r * .96 * math.cos((a0 + a1) / 2), y - .07, r * .96 * math.sin((a0 + a1) / 2))] for r, y in ((1.3, 0), (.95, .28), (.5, .46), (.02, .54))], 'eq' if i % 2 else '#FFFFFF', 'laque', d=(-.11, 1.75, 0), t=(0, 0, 6))
    bille(.07, OR, 'or', n=10, d=(-.18, 2.32, 0)); n = len(P); boite(.62, .08, 1.1, 'eq', 'laque', b=.03, d=(0, .32, .1)); boite(.62, .08, .8, '#FFFFFF', 'laque', b=.03, d=(0, .58, -.62), t=(48, 0, 0)); [cylindre(.03, .32, BOIS, 'laque', n=6, d=(x, .15, z)) for x in (-.26, .26) for z in (-.3, .56)]; deplacer(P[n:], (.75, 0, .1), (0, -18, 0)); ecrire('i-parasol', sol=0)
def coquillage():
    N = 11
    for s, tx in ((1, 12), (-1, -52)):
        S = []; n = len(P)
        for i in range(N): a = pi * (i / (N - 1)) ; tube([(0, 0, -.5), (.5 * math.cos(a), .16, -.5 + .5 * math.sin(a)), (.85 * math.cos(a), .06, -.5 + .95 * math.sin(a))], [.08, .16, .1], '#FF9CC4' if i % 2 else '#FFC4DC', 'laque', m=6)
        deplacer(P[n:], (0, .22 if s > 0 else .3, 0), (tx, 0, 0) if s < 0 else (8, 0, 180) if 0 else (0, 0, 0))
    bille(.2, '#FFFFFF', 'brillant', n=20, d=(0, .5, 0)); ecrire('i-coquillage', sol=0)
def dauphin():
    S = []; n = 16
    for i in range(n + 1): u = i / n; r = .42 * math.sin(pi * min(1, u * .9 + .06)) ** .75; x = -1.5 + 3 * u; y = .55 * math.sin(pi * u); S.append([(x, y + r * 1.05 * math.sin(2 * pi * j / 12), r * .82 * math.cos(2 * pi * j / 12)) for j in range(12)])
    loft(S, '#5B8FD6', 'brillant', bouche=(True, True)); bille((.36, .13, .15), '#5B8FD6', 'brillant', n=14, d=(1.56, .1, 0), t=(0, 0, -25)); plaque(adoucir([(-.3, 0), (.3, 0), (-.28, .5)], .06), .09, '#4478C0', 'brillant', biseau=.03, d=(-.1, .92, 0)); [plaque(adoucir([(-.2, 0), (.2, 0), (-.25, .6)], .06), .08, '#4478C0', 'brillant', biseau=.03, d=(.4, .4, s * .28), t=(s * 125, 0, 0)) for s in (-1, 1)]; plaque(adoucir([(0, 0), (.5, .55), (.3, 0), (.5, -.55)], .08), .09, '#4478C0', 'brillant', biseau=.03, d=(-1.95, -.1, 0), t=(90, 0, 0)); [bille(.055, '#15122E', 'brillant', n=8, d=(1.15, .42, s * .26)) for s in (-1, 1)]; bille((.8, .16, .24), '#EAF3FF', 'brillant', n=14, d=(.35, .2, 0), t=(0, 0, -8)); ecrire('i-dauphin')

# ---------- la fête foraine
def roue():   # la grande roue
    for z in (-.75, .75):
        [tube([(s * 2.2, 0, z * 1.5), (0, 5.6, z)], .16, '#FFFFFF', 'laque', m=10) for s in (-1, 1)]; [tube([(s * 1.4, 2.1, z * 1.32), (-s * 1.4, 2.1, z * 1.32)], .07, '#FF4FA3', 'laque', m=8) for s in (1,)]
    boite(5.4, .3, 3.2, '#8B46FF', 'laque', b=.1, d=(0, .15, 0)); boite(5, .1, 2.8, '#FFC61A', 'laque', b=.04, d=(0, .33, 0))
    def a():
        cylindre(.42, 1.7, OR, 'or', n=24, t=(90, 0, 0)); [plaque(etoile(.62, .3, doux=.05), .1, '#FF4FA3', 'laque', biseau=.03, d=(0, 0, s * .9)) for s in (-1, 1)]
        for z in (-.55, .55): anneau(4.3, .09, '#FF4FA3', 'laque', n=64, m=8, d=(0, 0, z), t=(90, 0, 0)); anneau(3.2, .055, '#14B8C9', 'laque', n=48, m=6, d=(0, 0, z), t=(90, 0, 0)); [tube([(0, 0, z), (4.3 * math.cos(b), 4.3 * math.sin(b), z)], .055, '#FFFFFF', 'laque', m=6) for b in [i * pi / 5 for i in range(10)]]
        [bille(.1, '#FFE9A8', 'lum', n=8, d=(4.42 * math.cos(b), 4.42 * math.sin(b), z)) for z in (-.55, .55) for b in [i * pi / 10 for i in range(20)]]; [cylindre(.05, 1.3, OR, 'or', n=8, d=(4.3 * math.cos(b), 4.3 * math.sin(b), 0), t=(90, 0, 0)) for b in [i * pi / 5 for i in range(10)]]
    n = len(P); groupe('tourne', a); deplacer(P[n:], (0, 5.6, 0)); ecrire('i-roue', sol=0, pivots={'tourne': (0, 5.6, 0)})
def nacelle():   # une nacelle de la grande roue, accrochée par le haut
    tour([(0, -1.25), (.36, -1.25), (.5, -1.1), (.54, -.7), (.48, -.7), (.44, -1.04), (0, -1.08)], 'eq', 'laque', n=20); [cylindre(.03, .7, '#FFFFFF', 'laque', n=6, d=(.42 * math.cos(a), -.4, .42 * math.sin(a))) for a in [i * pi / 2 + .78 for i in range(4)]]; tour([(.62, -.12), (.58, -.04), (.2, .12), (0, .15)], 'eq', 'laque', n=20); ecrire('i-nacelle')
def chapiteau():
    N = 16; R = 3.7
    for i in range(N):
        a0, a1 = 2 * pi * i / N, 2 * pi * (i + 1) / N; c = '#E5342B' if i % 2 else '#FFFFFF'; am = (a0 + a1) / 2
        loft([[(r * math.cos(a0), y, r * math.sin(a0)), (r * math.cos(am), y, r * math.sin(am)), (r * math.cos(a1), y, r * math.sin(a1)), (r * .96 * math.cos(am), y - .05, r * .96 * math.sin(am))] for r, y in ((R, 0), (R, 2))], c, 'doux'); loft([[(r * math.cos(a0), y, r * math.sin(a0)), (r * math.cos(am), y - .04 * (r > .3), r * math.sin(am)), (r * math.cos(a1), y, r * math.sin(a1)), (r * .95 * math.cos(am), y - .12, r * .95 * math.sin(am))] for r, y in ((R + .3, 1.95), (R * .72, 2.7), (R * .42, 3.5), (R * .16, 4.6), (.08, 5.3))], c, 'doux'); bille((.5, .3, .08), c, 'doux', n=10, d=((R + .28) * math.cos(am), 1.92, (R + .28) * math.sin(am)), t=(0, 90 - math.degrees(am), 0))
    anneau(R + .3, .06, OR, 'or', n=48, m=6, d=(0, 2, 0)); cylindre(.05, 1.4, OR, 'or', n=8, d=(0, 5.8, 0)); plaque([(0, 0), (.9, .22), (0, .46)], .04, '#FFC61A', 'doux', biseau=.005, d=(0, 6, 0)); plaque(adoucir([(-.85, 0), (.85, 0), (.55, 1.6), (0, 1.95), (-.55, 1.6)], .1), .1, '#3A1430', 'mat', biseau=.02, d=(0, 0, R - .04)); [tube([(s * .9, 0, R + .06), (s * .62, 1.5, R + .06), (0, 2, R + .06)], .07, OR, 'or', m=8) for s in (-1, 1)]; ecrire('i-chapiteau', sol=0)
def manege():
    tour([(0, 0), (2.9, 0), (2.95, .1), (2.95, .34), (0, .34)], '#8B46FF', 'laque', n=40); anneau(2.93, .06, OR, 'or', n=40, m=6, d=(0, .32, 0))
    def a():
        tour([(0, .34), (2.7, .34), (2.7, .4), (0, .4)], '#FFE9C4', 'laque', n=40); tour([(.7, .4), (.6, .7), (.6, 2.2), (.75, 2.6), (0, 2.6)], '#FFFFFF', 'laque', n=20); N = 12
        for i in range(N): a0, a1 = 2 * pi * i / N, 2 * pi * (i + 1) / N; am = (a0 + a1) / 2; c = '#FF4FA3' if i % 2 else '#FFF3DC'; loft([[(r * math.cos(a0), y, r * math.sin(a0)), (r * math.cos(am), y, r * math.sin(am)), (r * math.cos(a1), y, r * math.sin(a1)), (r * .94 * math.cos(am), y - .1, r * .94 * math.sin(am))] for r, y in ((3.05, 2.5), (2.95, 2.75), (1.6, 3.3), (.1, 3.95))], c, 'laque'); bille(.09, '#FFE9A8', 'lum', n=8, d=(3.02 * math.cos(a0), 2.6, 3.02 * math.sin(a0)))
        for i, c in enumerate(('#FFFFFF', '#FFC61A', '#8FD3F5', '#FFFFFF', '#FF9CC4', '#B98CFF')):
            n = len(P); y = .95 + .22 * (i % 2); cylindre(.04, 2.2, OR, 'or', n=8, d=(0, 1.5, 0)); bille((.5, .26, .22), c, 'laque', n=14, d=(0, y, 0)); tube([(.36, y + .08, 0), (.6, y + .46, 0)], [.17, .12], c, 'laque', m=8); bille((.24, .12, .12), c, 'laque', n=10, d=(.72, y + .5, 0), t=(0, 0, -28)); [tube([(x, y - .1, s * .12), (x + .1, y - .5, s * .12)], .06, c, 'laque', m=6) for x in (-.32, .3) for s in (-1, 1)]; tube([(-.46, y + .1, 0), (-.7, y - .2, 0)], [.09, .04], 'eq' if 0 else '#E5342B', 'laque', m=6); boite(.34, .1, .46, '#E5342B', 'laque', b=.04, d=(0, y + .24, 0)); an = i * 60; deplacer(P[n:], (1.95 * math.cos(math.radians(an)), 0, 1.95 * math.sin(math.radians(an))), (0, -an + 90, 0))
    groupe('tourne', a); bille(.2, OR, 'or', n=14, d=(0, 4.05, 0)); ecrire('i-manege', sol=0, pivots={'tourne': (0, 0, 0)})
def stand():
    boite(2.3, .95, 1, 'eq', 'laque', b=.06, d=(0, .47, 0)); boite(2.5, .12, 1.2, CREME, 'laque', b=.04, d=(0, 1, 0)); [plaque(etoile(.22, .1, doux=.02), .06, OR, 'or', biseau=.02, d=(x, .48, .52)) for x in (-.7, 0, .7)]; [cylindre(.07, 1.5, '#FFFFFF', 'laque', n=10, d=(s * 1.12, 1.7, z)) for s in (-1, 1) for z in (-.45, .5)]
    for i in range(8): x = -1.12 + .32 * i; c = 'eq' if i % 2 else '#FFFFFF'; loft([[(x - .16, 2.75, -.6), (x + .16, 2.75, -.6), (x + .16, 2.65, -.6), (x - .16, 2.65, -.6)], [(x - .16, 2.62, .3), (x + .16, 2.62, .3), (x + .16, 2.52, .3), (x - .16, 2.52, .3)], [(x - .16, 2.3, .85), (x + .16, 2.3, .85), (x + .16, 2.22, .82), (x - .16, 2.22, .82)]], c, 'laque', lisse=False); bille((.16, .12, .05), c, 'laque', n=10, d=(x, 2.24, .85))
    for i, c in enumerate(('#FFC61A', '#FF7BB5', '#8FD3F5')): x = -.6 + .6 * i; bille(.2, c, 'doux', n=14, d=(x, 1.28, 0)); bille(.15, c, 'doux', n=12, d=(x, 1.56, .04)); [bille(.06, c, 'doux', n=8, d=(x + s * .11, 1.69, .03)) for s in (-1, 1)]; [bille(.022, '#15122E', 'laque', n=6, d=(x + s * .06, 1.58, .18)) for s in (-1, 1)]
    ecrire('i-stand', sol=0)
def montgolfiere():
    N = 14; prof = [(.35, -1.55), (.8, -1.1), (1.5, -.2), (1.72, .5), (1.55, 1.2), (1, 1.75), (.4, 2), (.02, 2.04)]
    for i in range(N): a0, a1 = 2 * pi * i / N, 2 * pi * (i + 1) / N; am = (a0 + a1) / 2; c = 'eq' if i % 2 else '#FFFFFF'; loft([[(r * math.cos(a0), y, r * math.sin(a0)), (r * 1.03 * math.cos(am), y, r * 1.03 * math.sin(am)), (r * math.cos(a1), y, r * math.sin(a1)), (r * .9 * math.cos(am), y, r * .9 * math.sin(am))] for r, y in prof], c, 'doux')
    anneau(1.73, .07, OR, 'or', n=36, m=6, d=(0, .5, 0)); boite(.62, .5, .62, BOIS, 'laque', b=.08, d=(0, -2.65, 0)); anneau(.42, .06, '#E9CFA0', 'mat', n=16, m=6, d=(0, -2.38, 0)); [tube([(x * .3, -2.4, z * .3), (x * .34, -1.5, z * .34)], .02, BOIS2, 'mat', m=4, bouts=False) for x in (-1, 1) for z in (-1, 1)]; ecrire('i-montgolfiere')
def loterie():   # la roue de la chance, au bord du chemin
    [tube([(s * .8, 0, -.1), (0, 1.75, -.12)], .09, CREME, 'laque', m=8) for s in (-1, 1)]; boite(2, .16, .8, '#8B46FF', 'laque', b=.05, d=(0, .08, 0)); N = 9; C = ['#E5342B', '#FFC61A', '#2F6BFF', '#12A86B', '#FF4FA3', '#FF7A1A', '#8B46FF', '#14B8C9', '#FFFFFF']
    def a():
        for i in range(N): plaque([(0, 0)] + cercle(1.08, 8, 0, 0, i * 360 / N, (i + 1) * 360 / N), .1, C[i], 'laque', biseau=.012, seg=1)
        anneau(1.1, .09, OR, 'or', n=40, m=8, t=(90, 0, 0)); [bille(.055, '#FFE9A8', 'lum', n=8, d=(1.12 * math.cos(b), 1.12 * math.sin(b), .1)) for b in [i * 2 * pi / 18 for i in range(18)]]; bille((.22, .22, .14), OR, 'or', n=16, d=(0, 0, .06))
    n = len(P); groupe('tourne', a); deplacer(P[n:], (0, 1.78, .06)); plaque(adoucir([(-.16, .3), (.16, .3), (0, -.12)], .04), .12, '#E5342B', 'laque', biseau=.03, d=(0, 2.98, .16)); ecrire('i-loterie', sol=0, pivots={'tourne': (0, 1.78, .06)})
def cochon():   # la tirelire géante
    tour([(0, 0), (1.05, 0), (1.05, .22), (.95, .3), (0, .3)], CREME, 'laque', n=32); anneau(1.02, .04, OR, 'or', n=32, m=6, d=(0, .27, 0)); R = '#FF8DBA'; bille((.78, .68, .92), R, 'brillant', n=28, d=(0, 1.12, 0)); [cylindre(.17, .34, '#F2729F', 'brillant', n=14, d=(s * .42, .42, z)) for s in (-1, 1) for z in (-.45, .45)]; cylindre(.27, .2, '#F2729F', 'brillant', n=20, d=(0, 1.12, .94), t=(90, 0, 0)); [bille((.05, .07, .03), '#A03A63', 'laque', n=8, d=(s * .1, 1.12, 1.05)) for s in (-1, 1)]; [bille(.075, '#15122E', 'brillant', n=10, d=(s * .3, 1.42, .72)) for s in (-1, 1)]; [plaque(adoucir([(-.17, 0), (.17, 0), (.05, .36)], .06), .08, '#F2729F', 'brillant', biseau=.03, d=(s * .4, 1.62, .36), t=(-18, s * 24, -s * 22)) for s in (-1, 1)]; boite(.1, .03, .46, '#5A1F3A', 'laque', b=.012, d=(0, 1.8, -.04)); tour([(0, -.05), (.28, -.05), (.31, 0), (.28, .05), (0, .05)], OR, 'or', n=24, d=(0, 2.02, -.04), t=(0, 0, 90)); tube(courbe([(0, 1.2, -.9), (.12, 1.32, -1.05), (0, 1.42, -1.1), (-.08, 1.3, -1.12)], 10), .04, '#F2729F', 'brillant', m=6); ecrire('i-cochon', sol=0)
def marmite():   # la cagnotte
    tour([(0, 0), (1, 0), (1, .14), (0, .14)], '#EFE3CC', 'mat', n=28); tour([(0, .2), (.4, .2), (.72, .5), (.78, .9), (.68, 1.16), (.78, 1.24), (.74, 1.32), (.6, 1.26), (0, 1.2)], '#3B4252', 'brillant', n=32); [bille(.15, OR, 'or', n=10, d=(.4 * math.cos(i * 2.4) * (i % 3) / 2.4, 1.28 + .1 * (2 - i % 3), .4 * math.sin(i * 2.4) * (i % 3) / 2.4)) for i in range(14)]; [anneau(.2, .05, OR, 'or', n=16, m=6, arc=1, d=(s * .82, .95, 0), t=(90, 0, 0)) for s in (-1, 1)]; [bille(.13, '#3B4252', 'brillant', n=8, d=(.45 * math.cos(a), .18, .45 * math.sin(a))) for a in (0, 2.1, 4.2)]; ecrire('i-marmite', sol=0)

# ---------- la jungle et le volcan
def temple():   # la pyramide perdue
    P1, P2, P3 = '#C9B98F', '#B5A47A', '#8C9A5B'; H = 1.05
    for i in range(5): r = 4.7 - .82 * i; boite(2 * r, H, 2 * r, P1 if i % 2 == 0 else P2, 'mat', b=.12, seg=2, d=(0, H * (i + .5), 0)); boite(2 * r + .16, .16, 2 * r + .16, '#D8CBA4', 'mat', b=.05, seg=1, d=(0, H * (i + 1) - .06, 0))
    for s, t in ((1, 0),): [boite(1.9, .22, .5, '#D8CBA4', 'mat', b=.04, seg=1, d=(0, .11 + .35 * j, 4.95 - .273 * j)) for j in range(15)]; [boite(.34, .5, 4.9, P2, 'mat', b=.06, seg=1, d=(k * 1.12, 2.75, 3.05), t=(52, 0, 0)) for k in (-1, 1)]
    boite(2.3, 1.5, 2.2, P1, 'mat', b=.1, seg=2, d=(0, 6, 0)); boite(2.8, .3, 2.7, '#D8CBA4', 'mat', b=.08, seg=2, d=(0, 6.85, 0)); boite(1.8, .5, 1.7, P2, 'mat', b=.08, d=(0, 7.2, 0)); boite(.9, 1.05, .14, '#2A2030', 'mat', b=.05, d=(0, 5.78, 1.08)); [bille((.13, .09, .05), '#FFC61A', 'lum', n=10, d=(s * .2, 5.95, 1.17)) for s in (-1, 1)]; n = len(P); tour([(.36, 0), (.42, .02), (.42, .16), (.36, .18)], OR, 'or', n=24, anneau=True); [plaque(adoucir([(-.2, 0), (.2, 0), (.15, .18), (0, .46), (-.15, .18)], .03), .07, OR, 'or', biseau=.02, d=(.4 * math.cos(a), .12, .4 * math.sin(a)), t=(0, 90 - math.degrees(a), 0)) for a in [i * 2 * pi / 5 for i in range(5)]]; deplacer(P[n:], (0, 7.46, 0), e=1.5)
    rng = np.random.default_rng(3); [bille((rng.uniform(.25, .6), .09, rng.uniform(.25, .5)), P3 if i % 2 else '#6FA04A', 'mat', n=8, d=((r := 4.7 - .82 * (l := i % 5)) * (rng.uniform(-.9, .9)) if i % 2 else (r := 4.7 - .82 * (l := i % 5)) * (1 if i % 4 else -1) * .98, H * (l + 1) + .03, r * .97 if i % 2 else r * rng.uniform(-.9, .9))) for i in range(26)]
    for i in range(12): x = rng.choice([-1, 1]) * rng.uniform(1.6, 4.4); l = int(rng.integers(0, 4)); r = 4.7 - .82 * l; x = max(-r + .3, min(r - .3, x)); tube(courbe([(x, H * (l + 1) + .06, r - .3), (x, H * (l + 1) + .02, r + .08), (x + .1, H * (l + 1) - .5, r + .1), (x - .05, H * (l + .1), r + .12)], 8), .05, '#4F8F3A', 'mat', m=5)
    for s in (-1, 1): boite(.8, 1.1, .8, P2, 'mat', b=.08, d=(s * 1.9, .55, 5.4)); bille((.42, .46, .4), P1, 'mat', n=12, d=(s * 1.9, 1.5, 5.4)); [bille(.08, '#5FD0E8', 'lum', n=8, d=(s * 1.9 + e * .16, 1.58, 5.76)) for e in (-1, 1)]; boite(.3, .12, .1, '#2A2030', 'mat', b=.03, d=(s * 1.9, 1.3, 5.76))
    ecrire('i-temple', sol=0, portee=2)
def totem():
    for i, (c, h) in enumerate((('#C9B98F', 1), ('#E07A3A', .9), ('#14B8C9', .8))):
        y = [0, 1, 1.9][i]; tour([(0, 0), (.52 - .05 * i, 0), (.56 - .05 * i, .08), (.54 - .05 * i, h - .08), (.5 - .05 * i, h), (0, h)], c, 'laque', n=20, d=(0, y, 0)); [bille((.12, .14, .07), '#FFFFFF', 'laque', n=10, d=(s * .19, y + h * .62, .46 - .05 * i)) for s in (-1, 1)]; [bille((.06, .08, .05), '#15122E', 'laque', n=8, d=(s * .19, y + h * .6, .52 - .05 * i)) for s in (-1, 1)]; boite(.44, .15, .1, '#3A1430', 'laque', b=.05, d=(0, y + h * .27, .49 - .05 * i)); [boite(.08, .1, .08, '#FFFFFF', 'laque', b=.015, seg=1, d=(x, y + h * .3, .54 - .05 * i)) for x in (-.12, .02, .15)]
    [plaque(adoucir([(0, -.15), (.75, .12), (.6, .42), (0, .25)] if s > 0 else [(0, .25), (-.6, .42), (-.75, .12), (0, -.15)], .06), .1, '#E5342B', 'laque', biseau=.03, d=(s * .4, 2.2, 0)) for s in (-1, 1)]; [tube(courbe([(x, 2.7, 0), (x * 1.6, 3.1, -.05), (x * 2.4, 3.25, -.1)], 6), [.09, .08, .07, .06, .05, .04, .02], c, 'laque', m=6) for x, c in ((-.2, '#12A86B'), (0, '#FFC61A'), (.2, '#12A86B'))]; ecrire('i-totem', sol=0)
def geant():   # le grand arbre de la jungle
    tube(courbe([(0, -.4, 0), (.15, 1.4, .05), (-.05, 3, 0), (.1, 4.6, 0)], 12), [.95, .72, .6, .54, .5, .48, .46, .45, .44, .43, .42, .4, .36], '#7A5236', 'mat', m=12); [tube(courbe([(0, .9, 0), (.8 * math.cos(a), .35, .8 * math.sin(a)), (1.45 * math.cos(a), -.15, 1.45 * math.sin(a))], 6), [.34, .3, .26, .22, .18, .14, .08], '#7A5236', 'mat', m=8) for a in (.4, 1.7, 2.9, 4.1, 5.3)]; [tube([(0, 3.4, 0), (1.3 * math.cos(a), 4.6, 1.3 * math.sin(a))], [.26, .14], '#7A5236', 'mat', m=8) for a in (.3, 2.4, 4.4)]
    for r, x, y, z, c in ((1.7, 0, 5.4, 0, '#2F9A4A'), (1.25, 1.55, 4.8, .3, '#3BAA55'), (1.2, -1.5, 4.9, .2, '#278A42'), (1.2, .1, 4.7, 1.4, '#4DBB60'), (1.1, .1, 4.8, -1.4, '#278A42'), (1.05, .3, 6.5, .1, '#5CC96B')): bille((r, r * .62, r), c, 'laque', n=22, d=(x, y, z))
    for i in range(9): a = i * .7; r = 1.5 + .4 * (i % 3); x, z = r * math.cos(a), r * math.sin(a); tube([(x, 4.5, z), (x + .05, 4.5 - .9 - .3 * (i % 3), z)], .035, '#5CC96B', 'mat', m=5)
    ecrire('i-geant', sol=0)
def fougere():
    n0 = len(P)
    for i in range(8):
        a = i * 45 + 10 * (i % 2); l = .8 if i % 2 else .62; S = []
        for j in range(8): u = j / 7; w = .17 * math.sin(pi * min(1, .1 + u * .9)) ** .8; S.append([(l * u, .62 * math.sin(u * 2) * l - .1 * u, -w), (l * u, .62 * math.sin(u * 2) * l + .05 - .1 * u, 0), (l * u, .62 * math.sin(u * 2) * l - .1 * u, w), (l * u, .62 * math.sin(u * 2) * l - .02 - .1 * u, 0)])
        loft(S, '#3FA653' if i % 2 else '#57BE62', 'laque', t=(0, a, 0))
    ecrire('i-fougere', sol=0)
def champi():
    for x, z, e, c in ((0, 0, 1, '#E5342B'), (.55, .25, .55, '#FF7A1A'), (-.45, .35, .45, '#8B46FF')):
        n = len(P); tour([(0, 0), (.24, 0), (.2, .3), (.16, .8), (0, .85)], CREME, 'laque', n=18); tour([(0, .78), (.55, .72), (.68, .8), (.62, 1.05), (.38, 1.3), (0, 1.4)], c, 'laque', n=26); [bille((.1, .06, .1), '#FFFFFF', 'laque', n=8, d=(.42 * math.cos(a), 1.2, .42 * math.sin(a))) for a in (.4, 1.9, 3.3, 4.9)]; bille((.13, .05, .13), '#FFFFFF', 'laque', n=8, d=(0, 1.4, 0)); deplacer(P[n:], (x, 0, z), (0, 0, -x * 14), e)
    ecrire('i-champi', sol=0)
def cristaux():
    for x, z, h, r, t, c in ((0, 0, 1.4, .26, (4, 0, -5), '#FF6BD0'), (.36, .12, .95, .2, (8, 20, -24), '#B98CFF'), (-.36, .1, 1, .19, (6, 40, 22), '#8B46FF'), (.08, .4, .7, .17, (28, 10, -6), '#FF9CE2'), (-.12, -.34, .8, .18, (-22, 0, 8), '#7B5BFF')): tour([(0, -.1), (r, -.1), (r * 1.08, h * .68), (0, h)], c, 'brillant', n=6, lisse=False, d=(x, 0, z), t=t)
    [bille((.3, .18, .26), '#4A3540', 'mat', n=8, d=(.42 * math.cos(a), .02, .42 * math.sin(a))) for a in (.5, 2.2, 3.8, 5.3)]; ecrire('i-cristaux', sol=0)
def basalte():
    for x, z, h, c in ((0, 0, 2.3, '#5B4650'), (.62, .1, 1.6, '#6B525B'), (-.6, .12, 1.8, '#4F3C46'), (.3, .58, 1.1, '#77605F'), (-.32, .58, .8, '#6B525B'), (.32, -.52, 1.9, '#4F3C46'), (-.34, -.52, 1.3, '#5B4650')): tour([(0, -.3), (.36, -.3), (.36, h), (0, h)], c, 'mat', n=6, lisse=False, biseau=.03, seg=1, d=(x, 0, z))
    ecrire('i-basalte', sol=0)

# ---------- les personnages de l'île
def crabe():   # Sa Majesté Pince
    R, R2 = '#E5342B', '#C4253A'; bille((1.35, .82, 1), R, 'laque', n=32, d=(0, 1.05, 0)); bille((1.15, .42, .82), '#FFD9A8', 'laque', n=24, d=(0, .72, .3)); boite(.7, .12, .1, '#3A1430', 'laque', b=.05, d=(0, .92, 1.02), t=(-14, 0, 0)); [boite(.12, .12, .06, '#FFFFFF', 'laque', b=.02, seg=1, d=(s * .2, .95, 1.06)) for s in (-1, 1)]
    for s in (-1, 1): tube([(s * .4, 1.7, .4), (s * .46, 2.15, .5)], .09, R2, 'laque', m=8); bille(.27, '#FFFFFF', 'brillant', n=20, d=(s * .47, 2.3, .52)); bille(.13, '#15122E', 'brillant', n=14, d=(s * .43, 2.3, .73)); boite(.5, .12, .3, R2, 'laque', b=.05, d=(s * .47, 2.52, .56), t=(0, 0, s * 20)); [tube(courbe([(s * 1, .7, -.1 - .3 * i), (s * (1.7 + .06 * i), .95, -.1 - .34 * i), (s * (2 + .08 * i), 0, .1 - .4 * i)], 6), [.15, .14, .13, .11, .09, .07, .04], R2, 'laque', m=8) for i in range(3)]
    def pince(s):
        tube([(s * 1.1, 1.1, .5), (s * 1.75, 1.35, .9), (s * 1.95, 1.75, 1)], [.2, .18, .2], R2, 'laque', m=10); bille((.52, .6, .34), R, 'laque', n=20, d=(s * 2.02, 2.2, 1)); [plaque(adoucir(p, .08), .4, R, 'laque', biseau=.12, d=(s * 2.02, 2.5, 1), t=(0, 0, 0)) for p in ([(-.5, -.1), (-.08, .1), (-.22, .8), (-.55, .5)], [(.08, .1), (.5, -.1), (.55, .5), (.22, .8)])]
    for s, g in ((-1, 'gauche'), (1, 'droite')): groupe(g, lambda s=s: pince(s))
    n = len(P); tour([(.5, 0), (.58, .03), (.58, .2), (.5, .22), (.46, .1)], OR, 'or', n=32, anneau=True); [(plaque(adoucir([(-.26, 0), (.26, 0), (.2, .22), (0, .56), (-.2, .22)], .04), .09, OR, 'or', biseau=.025, d=(.53 * math.cos(a), .16, .53 * math.sin(a)), t=(0, 90 - math.degrees(a), 0)), bille(.08, '#FF4FA3', 'brillant', n=10, d=(.6 * math.cos(a), .36, .6 * math.sin(a)))) for a in [i * 2 * pi / 6 for i in range(6)]]; tour([(0, .04), (.48, .04), (.4, .34), (0, .44)], '#8B46FF', 'doux', n=24); deplacer(P[n:], (0, 1.8, -.12), (-8, 0, 0)); ecrire('i-crabe', sol=0, pivots={'gauche': (-1.1, 1.1, .5), 'droite': (1.1, 1.1, .5)})
def capitaine():   # le capitaine Aileron : un requin, son manteau et son chapeau
    B1, B2 = '#6E8FB8', '#EAF0F7'; S = []
    for i in range(15): u = i / 14; r = .16 + .56 * math.sin(pi * (.18 + .74 * u)) ** .8; y = .35 + 2 * u; S.append([(r * math.cos(2 * pi * j / 20), y, r * .86 * math.sin(2 * pi * j / 20) + .16 * u) for j in range(20)])
    loft(S, B1, 'laque'); bille((.46, .74, .3), B2, 'laque', n=20, d=(0, 1.2, .36)); bille((.44, .3, .5), B1, 'laque', n=20, d=(0, 2.02, .42)); bille((.38, .16, .4), B2, 'laque', n=18, d=(0, 1.83, .44)); boite(.56, .08, .1, '#8A2338', 'laque', b=.03, d=(0, 1.86, .8)); [plaque([(-.05, 0), (.05, 0), (0, -.1)], .03, '#FFFFFF', 'laque', biseau=.004, seg=1, d=(-.22 + .11 * i, 1.92, .86)) for i in range(5)]
    bille(.12, '#FFFFFF', 'brillant', n=14, d=(.24, 2.24, .66)); bille(.06, '#15122E', 'brillant', n=10, d=(.25, 2.24, .76)); bille((.15, .15, .05), '#15122E', 'laque', n=14, d=(-.24, 2.24, .7)); tube([(-.5, 2.36, .4), (-.24, 2.3, .72), (.1, 2.42, .74), (.5, 2.5, .3)], .025, '#15122E', 'laque', m=6); plaque(adoucir([(-.4, 0), (.35, 0), (-.35, .75)], .08), .12, '#58779E', 'laque', biseau=.04, d=(0, 1.5, -.5), t=(0, -90, 0))
    loft([[(r * math.cos(t), y, r * .92 * math.sin(t)) for t in np.linspace(pi * .62, pi * 2.38, 22)] + [((r - .07) * math.cos(t), y, (r - .07) * .92 * math.sin(t)) for t in np.linspace(pi * 2.38, pi * .62, 22)] for y, r in ((.18, 1), (.7, .86), (1.3, .8), (1.68, .7))], '#8A2338', 'doux'); [bille(.055, OR, 'or', n=8, d=(s * .36, .5 + .3 * i, .74 - .02 * i)) for i in range(4) for s in (-1, 1)]; [boite(.34, .5, .4, '#2A2030', 'laque', b=.08, d=(s * .28, .22, .1)) for s in (-1, 1)]
    for s in (-1, 1): tube([(s * .66, 1.5, .05), (s * .98, 1.1, .3), (s * .86, .86, .62)], [.2, .19, .2], '#8A2338', 'doux', m=10); anneau(.17, .07, OR, 'or', n=14, m=6, d=(s * .88, .92, .55), t=(60, 0, 0)); bille((.17, .15, .2), B1, 'laque', n=12, d=(s * .84, .8, .72))
    tube([(.84, .8, .75), (.84, 1.5, 1.05)], .035, '#C7D0DC', 'metal', m=6) if 0 else plaque(adoucir([(-.05, 0), (.07, 0), (.12, .7), (.02, 1.15), (-.06, .7)], .03), .05, '#DDE4EE', 'metal', biseau=.015, d=(.84, .86, .82), t=(24, 20, -12)); n = len(P); tour([(0, 0), (.44, 0), (.46, .1), (.4, .36), (0, .46)], '#2A2030', 'doux', n=24); plaque(adoucir([(-.86, -.06), (-.4, .1), (.4, .1), (.86, -.06), (.5, .5), (0, .66), (-.5, .5)], .1), .1, '#2A2030', 'doux', biseau=.04, d=(0, -.02, .36), t=(-14, 0, 0)); bille((.12, .12, .05), '#FFFFFF', 'laque', n=12, d=(0, .28, .42)); [bille(.03, '#15122E', 'laque', n=6, d=(s * .045, .3, .47)) for s in (-1, 1)]; tube([(-.86, -.08, .44), (-.45, .5, .32), (0, .66, .26), (.45, .5, .32), (.86, -.08, .44)], .035, OR, 'or', m=6); deplacer(P[n:], (0, 2.42, .12), (-6, 0, 0)); ecrire('i-capitaine', sol=0)
def arene():   # l'amphithéâtre au milieu de l'île, avec son grand écran de bois
    tour([(0, -.6), (9.2, -.6), (9.2, .06), (9, .14), (0, .14)], '#E9D9B4', 'mat', n=64); tour([(0, .1), (5.6, .1), (5.6, .24), (5.4, .3), (0, .3)], '#D49A5C', 'laque', n=48); anneau(5.5, .09, OR, 'or', n=64, m=6, d=(0, .27, 0)); plaque(etoile(3.9, 1.9, doux=.2), .05, '#FFC61A', 'laque', biseau=.02, d=(0, .31, .2), t=(-90, 0, 0)); tour([(0, .33), (1.3, .33), (1.25, .38), (0, .38)], '#E5342B', 'laque', n=32, d=(0, 0, .2))
    for i in range(3): # les gradins, à gauche et à droite
        for s in (0, pi): plaque(cercle(6.7 + .95 * i, 20, 0, 0, *((-52, 40) if s == 0 else (140, 232))) + cercle(5.9 + .95 * i, 20, 0, 0, *((-52, 40) if s == 0 else (140, 232)))[::-1], .55 + .5 * i, ['#FFF3DC', '#F2DDB0', '#FFF3DC'][i], 'laque', biseau=.05, seg=2, d=(0, .14 + (.55 + .5 * i) / 2, 0), t=(-90, 0, 0))
    boite(9.4, .5, 1, BOIS2, 'laque', b=.1, d=(0, .35, -6.4)); [cylindre(.34, 7, BOIS, 'laque', n=18, d=(s * 4.88, 3.4, -6.4)) for s in (-1, 1)]; [anneau(.36, .07, '#E9CFA0', 'mat', n=18, m=6, d=(s * 4.88, y, -6.4)) for s in (-1, 1) for y in (.9, 1.1, 3.4, 5.6, 5.8)]; boite(10.4, .5, .5, BOIS, 'laque', b=.12, d=(0, 6.42, -6.4)); boite(9.35, 4.85, .3, NUIT, 'laque', b=.06, d=(0, 3.82, -6.4)); boite(8.98, 4.5, .1, '#3B2C8F', 'brillant', b=.03, d=(0, 3.82, -6.24)); [bille(.42, OR, 'or', n=16, d=(s * 4.88, 7.2, -6.4)) for s in (-1, 1)]
    n = len(P); tour([(.7, 0), (.8, .03), (.8, .24), (.7, .27)], OR, 'or', n=32, anneau=True); [plaque(adoucir([(-.36, 0), (.36, 0), (.28, .3), (0, .8), (-.28, .3)], .05), .1, OR, 'or', biseau=.03, d=(.74 * math.cos(a), .18, .74 * math.sin(a)), t=(0, 90 - math.degrees(a), 0)) for a in [i * 2 * pi / 6 for i in range(6)]]; deplacer(P[n:], (0, 6.75, -6.4), e=1.25)
    for s in (-1, 1): # les flambeaux et les bannières
        cylindre(.12, 2.6, BOIS2, 'laque', n=12, d=(s * 6.9, 1.3, -6)); tour([(.12, 0), (.36, .3), (.3, .34), (0, .3)], OR, 'or', n=18, d=(s * 6.9, 2.6, -6)); tour([(0, 0), (.24, .12), (.22, .32), (.1, .7), (0, .95)], '#FF9A1F', 'lum', n=14, d=(s * 6.9, 2.84, -6)); plaque([(-.5, 0), (.5, 0), (.5, -2.4), (0, -2), (-.5, -2.4)], .06, '#E5342B' if s < 0 else '#2F6BFF', 'doux', biseau=.01, d=(s * 5.6, 5.9, -6.3)); boite(1.3, .12, .12, OR, 'or', b=.04, d=(s * 5.6, 5.95, -6.3))
    ecrire('i-arene', sol=0, portee=2)
TOUT = {k: v for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == '__main__' and v.__code__.co_argcount == 0}
if __name__ == '__main__':
    for n in sys.argv[1:] or TOUT:
        neuf()
        try: TOUT[n]()
        except Exception as e: import traceback; print('KO', n); traceback.print_exc()
