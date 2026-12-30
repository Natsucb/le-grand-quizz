"""L'Île aux Couronnes, modelée dans Blender : python3 ile.py [nom…]. Le relief et le chemin viennent de ile_carte.py."""
import sys, numpy as np
from atelier import *
from ile_carte import relief, bord, CT, CR, doux
OR, NUIT = '#FFC23A', '#241A63'
CHEMIN, BORDURE, BOIS, BOIS2 = '#F3E3BE', '#C9A66B', '#A9713C', '#7E5230'
def terrain():
    """Le terrain : une seule nappe. Sable, herbe, roche et lave sont peints par le jeu (js/studio-ile.js), au pixel près."""
    X, Z = np.linspace(-26, 26, 209), np.linspace(-20, 20, 161); x, z = np.meshgrid(X, Z); y = relief(x, z); b = bord(x, z)
    return x, y, z, [(i, j) for i in range(len(Z) - 1) for j in range(len(X) - 1) if b[i:i + 2, j:j + 2].mean() >= -1.5]
def ruban(c, larg, haut, coul, ferme, g=''):
    """Un chemin posé sur le relief : le long de la courbe, deux bords et un dessus bombé."""
    c = c[:-1] if ferme else c; n = len(c); t = np.roll(c, -1, 0) - np.roll(c, 1, 0)
    if not ferme: t[0], t[-1] = c[1] - c[0], c[-1] - c[-2]
    t /= np.linalg.norm(t, axis=1, keepdims=True); no = np.c_[-t[:, 1], t[:, 0]]; S = []
    for i in range(n):
        s = []
        for u, h in ((-1.06, -.25), (-1, haut * .7), (-.9, haut), (0, haut * 1.12), (.9, haut), (1, haut * .7), (1.06, -.25)): p = c[i] + no[i] * u * larg; s.append((float(p[0]), float(max(relief(p[0], p[1]), doux(p[0], p[1]) * .98) + h), float(p[1])))
        S.append(s)
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in s] for s in S]
    for a, b in zip(V, V[1:] + (V[:1] if ferme else [])):
        for i in range(6): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    from atelier import _pose; return _pose(bm, 'ruban', coul, 'mat', g)
def ile():
    x, y, z, l = terrain(); from atelier import _pose; bm = bmesh.new(); vs = {}
    def v(i, j):
        if (i, j) not in vs: vs[i, j] = bm.verts.new((x[i, j], y[i, j], z[i, j]))
        return vs[i, j]
    for i, j in l: bm.faces.new((v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)))
    _pose(bm, 'sol', '#FFFFFF', 'mat', 'sol')
    ruban(CR, .82, .1, BORDURE, False); ruban(CR, .66, .15, CHEMIN, False); ruban(CT, .95, .1, BORDURE, True); ruban(CT, .78, .155, CHEMIN, True)
    ecrire_ile('i-ile')
def ecrire_ile(nom):
    """Comme ecrire(), mais les normales du sol viennent du relief. Une ombre large, pour les creux de la montagne."""
    import atelier as A; vrai = A._points
    def pts(o, dg):
        v, n, t = vrai(o, dg)
        if o.name.startswith('sol'):
            e = .06; X, Z = v[:, 0], -v[:, 1]; gx = (relief(X + e, Z) - relief(X - e, Z)) / 2 / e; gz = (relief(X, Z + e) - relief(X, Z - e)) / 2 / e; k = np.c_[-gx, gz, np.ones(len(v))]; n = k / np.linalg.norm(k, axis=1, keepdims=True)
            q = np.round(v, 4); u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); v2 = np.zeros((len(u), 3)); n2 = np.zeros((len(u), 3)); v2[inv] = v; n2[inv] = n; v, n, t = v2, n2, inv[t]
        return v, n, t
    A._points = pts
    try: A.ecrire(nom, portee=2.6, rayons=40)
    finally: A._points = vrai

# ---------- les cases et ce qui se pose dessus
def case():
    """Une case : un galet clair, un anneau de la couleur de sa sorte (remplacée par le jeu)."""
    tour([(0, 0), (1.18, 0), (1.24, .05), (1.24, .15), (1.17, .21), (0, .21)], '#FFFFFF', 'laque', n=40); tour([(1.02, .2), (1.02, .26), (.98, .285), (0, .285)], 'eq', 'laque', n=40); anneau(1.03, .035, '#FFFFFF', 'laque', n=40, m=6, d=(0, .275, 0)); ecrire('i-case', sol=0)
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
    boite(1.4, 1.4, 1.4, '#FFFFFF', 'laque', b=.24, seg=5); C = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (1, 1), (-1, 1), (1, -1), (-1, 0), (1, 0)]}
    F = {1: (0, 0, 1), 6: (0, 0, -1), 2: (0, 1, 0), 5: (0, -1, 0), 3: (1, 0, 0), 4: (-1, 0, 0)} # la face 1 regarde vers nous
    for n, (a, b, c) in F.items():
        for u, v in C[n]:
            u, v = u * .36, v * .36; r = .19 if n == 1 else .125; p, e = ((u, v, c * .7), (r, r, .035)) if c else ((u, b * .7, v), (r, .035, r)) if b else ((a * .7, v, u), (.035, r, r)); bille(e, '#E5342B' if n == 1 else NUIT, 'laque', n=16, d=p)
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
        from atelier import _pose; _pose(bm, 'roc', c, 'mat', '', biseau=.03, seg=2, lisse=True, angle=.2, e=(r, r * .8, r * .9), d=(x, r * .42, z))
    ecrire('i-rocher', sol=0)
def fleurs():
    for i in range(9):
        a = i * 2.4; r = .16 + .085 * i; x, z = r * math.cos(a), r * math.sin(a); h = .2 + .05 * (i % 3); tube([(x, -.05, z), (x, h, z)], .018, '#4FA83F', 'mat', m=5, bouts=False); c = ['#FF7BB5', '#FFFFFF', '#FFC61A'][i % 3]
        for j in range(5): b = j * 2 * pi / 5; bille((.055, .028, .055), c, 'laque', n=8, d=(x + .062 * math.cos(b), h, z + .062 * math.sin(b)))
        bille(.04, '#FF9A1F' if i % 3 != 2 else '#B5651D', 'laque', n=8, d=(x, h + .02, z))
    for i in range(5): a = i * 1.3 + .4; tour([(.0, .3), (.05, .1), (.07, 0)], '#57AE3F', 'mat', n=5, d=(.45 * math.cos(a), 0, .45 * math.sin(a)), t=(10, 0, 14))
    ecrire('i-fleurs', sol=0)
def maison():
    boite(1.7, 1.15, 1.45, '#FFF3DC', 'laque', b=.09, d=(0, .55, 0)); [boite(1.56, .16, 1.74, 'eq', 'laque', b=.06, d=(s * .56, 1.6, 0), t=(0, 0, -s * 41.7)) for s in (-1, 1)]; plaque(adoucir([(-.83, 0), (.83, 0), (0, .74)], .05), 1.56, '#FFF3DC', 'laque', biseau=.02, d=(0, 1.09, 0))
    boite(.46, .78, .1, BOIS, 'laque', b=.05, d=(0, .39, .73)); bille(.035, OR, 'or', n=10, d=(.14, .4, .8))
    for s in (-1, 1): boite(.36, .36, .08, '#8FD3F5', 'brillant', b=.04, d=(s * .56, .66, .73)); boite(.44, .07, .12, BOIS, 'laque', b=.02, d=(s * .56, .45, .74)); boite(.04, .36, .1, '#FFFFFF', 'laque', b=.01, seg=1, d=(s * .56, .66, .74))
    cylindre(.15, .08, '#8FD3F5', 'brillant', n=20, d=(0, 1.38, .8), t=(90, 0, 0)); boite(.24, .55, .24, '#D98C5F', 'mat', b=.03, d=(.52, 1.85, -.25)); boite(.32, .1, .32, '#B86F47', 'mat', b=.03, d=(.52, 2.12, -.25)); ecrire('i-maison', sol=0)
def boutique():
    boite(2.3, .9, .9, BOIS, 'laque', b=.06, d=(0, .45, 0)); boite(2.5, .12, 1.1, '#C98B4E', 'laque', b=.05, d=(0, .95, 0))
    for s in (-1, 1): cylindre(.07, 2.1, '#FFF3DC', 'laque', n=14, d=(s * 1.12, 1.05, -.42)); cylindre(.07, 1.75, '#FFF3DC', 'laque', n=14, d=(s * 1.12, .9, .5))
    for i in range(7):
        x = (i - 3) * .37; c = '#14B8C9' if i % 2 == 0 else '#FFFFFF'; loft([[(x - .185, 2.22, -.62), (x + .185, 2.22, -.62), (x + .185, 2.32, -.62), (x - .185, 2.32, -.62)], [(x - .185, 2.02, .3), (x + .185, 2.02, .3), (x + .185, 2.12, .3), (x - .185, 2.12, .3)], [(x - .185, 1.8, .78), (x + .185, 1.8, .78), (x + .185, 1.9, .8), (x - .185, 1.9, .8)]], c, 'laque', lisse=False); cylindre(.185, .06, c, 'laque', n=20, b=.01, d=(x, 1.8, .79), t=(90, 0, 0))
    for i, c in enumerate(('#E5342B', '#FFC61A', '#8B46FF', '#12A86B', '#FF7BB5')): tour([(0, 0), (.1, 0), (.13, .05), (.12, .16), (.05, .22), (.05, .3), (.07, .33), (0, .33)], c, 'brillant', n=16, d=((i - 2) * .42, 1.01, .16 - .2 * (i % 2)))
    ecrire('i-boutique', sol=0)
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
def ponton():
    for i in range(9): boite(.5, .1, 1.7, '#C98B4E' if i % 2 else '#B87A40', 'laque', b=.03, seg=2, d=(-.25 - i * .54, .5, 0), t=(0, (i % 3 - 1) * 1.2, 0))
    for i in (1, 4, 7):
        for s in (-1, 1): cylindre(.11, 1.9, BOIS2, 'laque', n=12, d=(-.5 - i * .54, -.02, s * .82)); cylindre(.13, .07, '#FFF3DC', 'laque', n=12, d=(-.5 - i * .54, .95, s * .82))
    ecrire('i-ponton')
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
TOUT = dict(ile=ile, case=case, couronne=couronne, socle=socle, de=de, piece=piece, palmier=palmier, arbre=arbre, sapin=sapin, rocher=rocher, fleurs=fleurs, maison=maison, boutique=boutique, moulin=moulin, phare=phare, bateau=bateau, ponton=ponton, arche=arche, nuage=nuage, coffre=coffre, feu=feu)
if __name__ == '__main__':
    for n in sys.argv[1:] or TOUT:
        neuf()
        try: TOUT[n]()
        except Exception as e: import traceback; print('KO', n); traceback.print_exc()
