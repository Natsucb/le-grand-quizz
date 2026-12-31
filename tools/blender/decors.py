"""Modèle les grands objets posés de chaque côté du plateau : python3 tools/blender/decors.py [nom…]. Écrit modeles/d-<nom>.bin, animés par OBJETS dans js/studio-salle.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
OR, NUIT, IVOIRE, AMP, ROUGE, BLEU, VERT, ROSE = '#EDB04A', '#3A1B2E', '#FFF0D2', '#FFE9B0', '#E5342B', '#2F6BFF', '#0FA36F', '#FF5FA8'
COULEURS = [ROUGE, '#2447F9', '#FFC61A', '#0A8A5F', '#FF7BB5', '#7A3CF0', '#FF8A1F', '#22C3DD']
def dans(g, f, d=(0, 0, 0), t=(0, 0, 0), e=1):
    n = len(P); f(); l = P[n:]; deplacer(l, d, t, e)
    if g is not None:
        for o in l: o['g'] = g
    return l
def cone_hp(r, coul='#5A2F45'):   # un haut-parleur : saladier, suspension, cache-noyau
    tour([(r, .02), (r * .97, .05), (r * .9, .07), (r * .84, .04), (r * .78, -.02), (r * .32, -.3 * r)], coul, 'laque', n=40); tour([(r * .93, .03), (r * .99, .075), (r * .86, .1), (r * .8, .04)], '#1A0C14', 'mat', n=40, anneau=True); bille((r * .34, r * .2, r * .34), ROSE, 'brillant', n=22, d=(0, -.2 * r, 0))
def enceintes():
    piv = {}
    for i, (h, y, a, hp) in enumerate(((3.1, 1.55, -4, ((0, -.34, 1.0), (0, 1.0, .38))), (2.9, 4.6, 4, ((0, -.3, .94), (0, .98, .34))), (1.9, 7.05, -4, ((-.72, 0, .56), (.72, 0, .56))))):
        def corps(h=h, hp=hp, i=i):
            trous = lambda: [cylindre(r * .96, .9, NUIT, 'mat', b=.001, n=40, d=(x, yy, .95), t=(90, 0, 0)) for x, yy, r in hp]
            creuser(boite(3, h, 2, '#D9432F', 'laque', b=.16, seg=4), *trous()); creuser(boite(2.7, h - .3, .1, '#2B1522', 'mat', b=.05, d=(0, 0, .99)), *trous())
            cadre(2.7, h - .3, .12, [(-.02 + .035 * math.cos(q), .035 * math.sin(q)) for q in [2 * pi * j / 8 for j in range(8)]], OR, 'or', d=(0, 0, 1.03))
            for sx in (-1, 1):
                for sy in (-1, 1): bille((.07, .07, .04), OR, 'or', n=10, d=(sx * 1.24, sy * (h / 2 - .28), 1.05))
            for x, yy, r in hp: anneau(r * 1.03, .07, OR, 'or', n=44, d=(x, yy, 1.06), t=(90, 0, 0))
        dans('', corps, (0, y, 0), (0, a, 0))
        for j, (x, yy, r) in enumerate(hp):
            k = f'm{i * 2 + j}'; q = math.radians(a); p = (x * math.cos(q) + 1.05 * math.sin(q), y + yy, -x * math.sin(q) + 1.05 * math.cos(q)); piv[k] = p; dans(k, lambda r=r: cone_hp(r), p, (90, 0, 0)); 
    ecrire('d-enceintes', sol=0, pivots=piv, portee=1.6)
def note():
    bille((.5, .36, .28), IVOIRE, 'brillant', n=26, t=(0, 0, 18)); tube([(.44, .08, 0), (.44, 1.95, 0)], .075, IVOIRE, 'brillant'); loft([[(x + .44, y, z) for x, z in arrondi(w, .14, .05, 3)] for x, y, w in ((0, 1.95, .14), (0, 1.7, .14))], IVOIRE, 'brillant')
    tube(courbe([(.44, 1.9, 0), (.72, 1.6, 0), (1.02, 1.32, 0), (.98, .92, 0)], 16), [.12 - .09 * i / 16 for i in range(17)], IVOIRE, 'brillant', m=10); ecrire('d-note', portee=.4)
def clap():   # la charnière à (-2,05 ; 6,05)
    boite(4.3, 3.2, .42, '#2B1522', 'laque', b=.12, d=(0, 4.1, 0)); cadre(4.0, 2.9, .06, [(.03 * math.cos(q), .03 * math.sin(q)) for q in [2 * pi * j / 8 for j in range(8)]], OR, 'or', d=(0, 4.1, .22))
    for y in (4.72, 3.86): boite(3.8, .055, .04, IVOIRE, 'mat', b=.01, d=(0, y, .22))
    for x in (-.62, .68): boite(.055, .84, .04, IVOIRE, 'mat', b=.01, d=(x, 3.43, .22))
    texte('ACTION', .5, .12, '#FFC61A', 'laque', d=(0, 5.12, .25)); texte('LE GRAND QUIZZ', .28, .08, IVOIRE, 'mat', d=(0, 4.29, .24)); texte('3', .5, .08, IVOIRE, 'mat', police='brico', d=(-1.3, 3.4, .24)); texte('4', .5, .08, IVOIRE, 'mat', police='brico', d=(.02, 3.4, .24)); texte('1', .5, .08, IVOIRE, 'mat', police='brico', d=(1.32, 3.4, .24))
    def barre(o):
        boite(4.3, .58, .46, '#2B1522', 'laque', b=.07, d=(2.05, 0, 0))
        for i in range(4): x = .48 + i * 1.04; k = .3 * o; plaque([(x - k, -.25), (x + .5 - k, -.25), (x + .5 + k, .25), (x + k, .25)], .5, IVOIRE, 'laque', biseau=.02)
    dans('', lambda: barre(1), (-2.05, 5.98, 0)); dans('barre', lambda: barre(-1), (-2.05, 6.36, 0), (0, 0, 0)); [deplacer([o], (0, .28, 0)) for o in P if o['g'] == 'barre']
    cylindre(.2, .56, OR, 'or', d=(-1.98, 6.25, 0), t=(90, 0, 0))
    for x in (-1.25, 1.25): tour([(.0, 0), (.42, 0), (.44, .06), (.3, .14), (.12, .2), (.1, 2.5), (0, 2.5)], OR, 'or', n=22, d=(x, 0, 0))
    ecrire('d-clap', sol=0, pivots={'barre': (-2.05, 6.25, 0)})
def camera():
    boite(3.0, 2.05, 1.5, '#2C8F8A', 'laque', b=.2, seg=4, d=(0, 4.6, 0)); boite(2.3, 1.3, .08, '#2B1522', 'mat', b=.1, d=(0, 4.6, .75)); cadre(2.3, 1.3, .1, [(.035 * math.cos(q), .035 * math.sin(q)) for q in [2 * pi * j / 8 for j in range(8)]], OR, 'or', d=(0, 4.6, .79)); bille(.13, '#FF3B2A', 'lum', n=14, d=(1.18, 5.3, .74)); plaque(etoile(.42, .2, doux=.05), .12, OR, 'or', d=(0, 4.62, .82))
    for x, r, l in ((-1.75, .62, .5), (-2.15, .72, .5), (-2.62, .86, .5)): cylindre(r, l, '#2B1522', 'laque', b=.08, d=(x, 4.6, 0), t=(0, 0, 90)); anneau(r + .01, .045, OR, 'or', d=(x - l / 2 + .06, 4.6, 0), t=(0, 0, 90))
    bille((.1, .64, .64), '#59BFFF', 'brillant', d=(-2.86, 4.6, 0))
    boite(.5, .5, .6, '#2B1522', 'laque', b=.1, d=(1.7, 4.95, 0))
    def bob():
        cylindre(1.02, .16, OR, 'or', b=.05, n=48, t=(90, 0, 0), d=(0, 0, .16)); cylindre(1.02, .16, OR, 'or', b=.05, n=48, t=(90, 0, 0), d=(0, 0, -.16)); cylindre(.86, .2, '#2B1522', 'laque', b=.02, n=40, t=(90, 0, 0)); cylindre(.18, .5, IVOIRE, 'laque', b=.04, n=20, t=(90, 0, 0))
        for i in range(5): a = i * 2 * pi / 5; cylindre(.25, .52, '#2B1522', 'mat', b=.02, n=20, t=(90, 0, 0), d=(math.sin(a) * .6, math.cos(a) * .6, 0))
    dans('r0', bob, (-.78, 6.62, 0)); dans('r1', bob, (1.0, 6.45, 0), e=.86)
    for i in range(3): a = i * 2.094 + .5; p = (math.sin(a) * 1.5, math.cos(a) * 1.5); tube([(p[0] * .2, 3.6, p[1] * .2), (p[0], .12, p[1])], .11, '#A08A78', 'metal'); tube([(p[0] * .2, 3.6, p[1] * .2), (p[0] * .6, 1.8, p[1] * .6)], .16, NUIT, 'laque'); bille((.2, .1, .2), NUIT, 'laque', d=(p[0], .1, p[1]))
    cylindre(.5, .35, OR, 'or', d=(0, 3.45, 0)); ecrire('d-camera', sol=0, pivots={'r0': (-.78, 6.62, 0), 'r1': (1.0, 6.45, 0)})
def rideau():   # le côté gauche ; le jeu retourne l'autre. Haut à 15,5, le bas au sol, noué au tiers
    secs = []; M = 128
    for j in range(31):
        h = j / 30; y = h * 15.4; serre = 1 - .5 * math.exp(-((h - .34) ** 2) * 30); larg = 6.2 * serre; g = .18 + .22 * serre; s = []
        for i in range(M + 1): u = i / M; x = -u * larg; s.append((x, y, g * (math.sin(u * pi * 17 + .5 * math.sin(h * 5)) + .3 * math.sin(u * pi * 34 + h * 3)) + .5 * u + .35 * math.sin(h * 9 + u * 4) * u))
        secs.append(s)
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in s] for s in secs]
    for a, b in zip(V, V[1:]):
        for i in range(M): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    _p = __import__('atelier')._pose(bm, 'rideau', '#C01530', 'doux', ''); m = _p.modifiers.new('e', 'SOLIDIFY'); m.thickness = .05; m.use_rim = True
    y = .34 * 15.4; tube(courbe([(.15, y + .5, .1), (-.6, y + .12, .75), (-1.7, y - .05, .95), (-2.9, y + .12, .95), (-3.4, y + .5, .4)], 24), .13, OR, 'or'); 
    for dx in (0, .34): tour([(0, 0), (.16, -.02), (.2, -.12), (.12, -.22), (.17, -.3), (.27, -1.05), (0, -1.1)], OR, 'or', n=18, d=(-1.5 - dx, y - .1 - dx * .5, 1.02))
    # la cantonnière, en haut
    for i in range(3):
        x0 = -.2 - i * 2.05
        def feston(x0=x0):
            s = []
            for j in range(9): h = j / 8; s.append([(x0 - u / 20 * 2.15, 15.5 - h * (1.1 + 1.25 * math.sin(pi * u / 20)), .75 + .16 * math.sin(h * pi * 5) * math.sin(pi * u / 20) + .12 * math.sin(pi * u / 20)) for u in range(21)])
            bm = bmesh.new(); V = [[bm.verts.new(p) for p in q] for q in s]
            for a, b in zip(V, V[1:]):
                for u in range(20): bm.faces.new((a[u], a[u + 1], b[u + 1], b[u]))
            o = __import__('atelier')._pose(bm, 'f', '#DB1F3C', 'doux', ''); m = o.modifiers.new('e', 'SOLIDIFY'); m.thickness = .06; tube([(x0 - u / 20 * 2.15, 15.5 - (1.1 + 1.25 * math.sin(pi * u / 20)), .87 + .12 * math.sin(pi * u / 20)) for u in range(21)], .07, OR, 'or', m=7)
        feston()
    boite(6.9, .5, .7, OR, 'or', b=.12, d=(-3.3, 15.6, .55)); ecrire('d-rideau', portee=1.3)
def masque(triste):
    coul = '#7FA8FF' if triste else OR; m_ = 'laque' if triste else 'or'
    c = courbe([(-1.15, 1.0), (-1.2, .1), (-.85, -1.0), (0, -1.6), (.85, -1.0), (1.2, .1), (1.15, 1.0), (0, 1.28 if not triste else 1.12)], 56, True) if False else [tuple(q[:2]) for q in courbe([(-1.15, 1.0, 0), (-1.2, .1, 0), (-.85, -1.0, 0), (0, -1.6, 0), (.85, -1.0, 0), (1.2, .1, 0), (1.15, 1.0, 0), (0, 1.28, 0)], 64, True)]
    S = []
    for k in range(8): a = k / 7 * pi / 2; e = math.cos(a) * .97 + .03; S.append([(x * e, y * e, .72 * math.sin(a)) for x, y in c])
    loft([[(x * .93, y * .93, -.1) for x, y in c], *S], coul, m_, bouche=(True, True))
    z = lambda x, y: .72 * math.sqrt(max(0, 1 - (x / 1.2) ** 2 - ((y + .1) / 1.5) ** 2))
    s = -1 if triste else 1
    for sg in (-1, 1):
        pts = [(sg * (.24 + .62 * u), .28 + (.26 * math.sin(pi * u) if not triste else -.02 + .24 * (1 - u) + .06 * math.sin(pi * u)), 0) for u in [i / 10 for i in range(11)]]; tube([(x, y, z(x, y) + .0) for x, y, _ in pts], [.06 + .08 * math.sin(pi * i / 10) for i in range(11)], '#120B33', 'mat', m=10); q = [(x * 1.02, y + .28 + (.1 * (1 - i / 5) if not triste else .16 * (1 - i / 5)), 0) for i, (x, y, _) in enumerate(pts)]; tube([(x, y, z(x, y) + .02) for x, y, _ in q], .055, coul, m_, m=8)
    pts = [(-.62 + 1.24 * i / 16, -.55 - s * .42 * math.sin(pi * i / 16) + (.18 * s), 0) for i in range(17)]; tube([(x, y, z(x, y) + .02) for x, y, _ in pts], [.05 + .13 * math.sin(pi * i / 16) for i in range(17)], '#120B33', 'mat', m=12)
    tube([(0, .25, z(0, .25) - .02), (0, -.05, z(0, -.05) + .1), (0, -.2, z(0, -.2) + .08)], [.06, .12, .13], coul, m_, m=12); 
    for sg in (-1, 1): bille((.24, .16, .06), ROSE, 'laque', n=18, d=(sg * .72, -.28, z(.72, -.28) - .0), t=(12, sg * 35, 0))
    for sg in (-1, 1): # rubans
        tube(courbe([(sg * 1.12, .75, .05), (sg * 1.6, .55, -.1), (sg * 1.75, -.1, .1), (sg * 1.6, -.8, 0), (sg * 1.85, -1.5, .1)], 24), .06, ROUGE if not triste else BLEU, 'laque', m=8, e=(1, 1, 1))
def rire(): masque(False); ecrire('d-rire', portee=.7)
def triste(): masque(True); ecrire('d-triste', portee=.7)
def crayons():
    def cr(h, c, c2):
        S = lambda y, r, n=6: [(r * math.cos(2 * pi * i / 24) * (.93 + .07 * abs(math.cos(3 * 2 * pi * i / 24))), y, r * math.sin(2 * pi * i / 24) * (.93 + .07 * abs(math.cos(3 * 2 * pi * i / 24)))) for i in range(24)]
        hexa = lambda y, r: [(r * q[0], y, r * q[1]) for q in adoucir([(math.cos(pi / 3 * i), math.sin(pi / 3 * i)) for i in range(6)], .12, 3)]
        loft([hexa(1.25, .55), hexa(h + 1.25, .55)], c, 'laque'); loft([hexa(.42, .19), hexa(1.27, .552)], '#F2CE9B', 'mat'); loft([hexa(0, .02), hexa(.44, .2)], c2, 'laque'); tour([(.56, 0), (.6, .03), (.56, .08), (.6, .13), (.56, .18), (.6, .23), (.56, .28), (.6, .33), (.56, .38), (.53, .38)], OR, 'or', n=30, d=(0, h + 1.22, 0)); tour([(.5, 0), (.52, .3), (.47, .48), (.3, .58), (0, .6)], '#FF8FB0', 'mat', n=28, d=(0, h + 1.55, 0))
    dans('', lambda: cr(5.4, BLEU, BLEU), (-.92, 1.62, -.1), (3, 0, 8)); dans('', lambda: cr(4.3, ROUGE, ROUGE), (.95, 1.62, .1), (-2, 0, -10))
    def livre(l, h, p, c):
        boite(l, .1, p, c, 'laque', b=.045, d=(0, h - .05, 0)); boite(l, .1, p, c, 'laque', b=.045, d=(0, .05, 0)); boite(.14, h, p, c, 'laque', b=.06, d=(-l / 2 + .05, h / 2, 0)); boite(l - .22, h - .16, p - .2, '#FFF6E0', 'mat', b=.02, d=(.02, h / 2, 0))
        for k in (.3, .7): boite(.17, h + .015, .12, OR, 'or', b=.05, d=(-l / 2 + .05, h / 2, p * (k - .5)))
        for k in range(4): boite(.02, .012, p - .22, '#D9CDB0', 'mat', b=.004, seg=1, d=(l / 2 - .09, .14 + k * (h - .28) / 3, 0))
    dans('', lambda: livre(3.7, .8, 2.5, '#0A8A5F'), (0, 0, 0), (0, -8, 0)); dans('', lambda: livre(3.3, .78, 2.3, '#FF8A1F'), (.05, .8, 0), (0, 10, 0)); ecrire('d-crayons', sol=0)
def globe():   # le socle, l'arceau et l'avion ; la boule est peinte par le jeu
    tour([(1.3, 0), (1.42, .05), (1.42, .2), (1.3, .3), (1.0, .36), (.5, .5), (.24, .75), (.2, 1.35), (.3, 1.5), (0, 1.52)], NUIT, 'laque', n=48, d=(0, 0, 0)); anneau(1.36, .05, OR, 'or', d=(0, .26, 0)); anneau(.27, .05, OR, 'or', d=(0, 1.42, 0))
    c = (0, 4.1, 0); arc = [(2.42 * math.cos(a), 4.1 + 2.42 * math.sin(a), 0) for a in [math.radians(-113 + 180 * i / 40) for i in range(41)]]; loft([[(x + dx * (x) / 2.42, y + dx * (y - 4.1) / 2.42, dz) for dx, dz in arrondi(.16, .34, .05, 3)] for x, y, _ in arc], OR, 'or')
    for a in (-113, 67): bille(.16, OR, 'or', d=(2.42 * math.cos(math.radians(a)) * .93, 4.1 + 2.42 * math.sin(math.radians(a)) * .93, 0))
    tube([(-.45, 1.75, 0), (0, 1.45, 0)], .14, OR, 'or')
    def avion():
        loft([[(x, r * a * 1.0, r * b) for a, b in cercle(1, 18)] for x, r in ((-.95, .02), (-.85, .09), (-.55, .17), (-.1, .21), (.45, .21), (.72, .17), (.88, .09), (.93, .02))], IVOIRE, 'laque')
        plaque([(-.05, -.95), (.22, -.95), (.34, 0), (.22, .95), (-.05, .95), (-.12, 0)], .06, ROUGE, 'laque', biseau=.025, t=(90, 0, 0), d=(0, -.04, 0)); plaque([(-.12, -.34), (.04, -.34), (.12, 0), (.04, .34), (-.12, .34), (-.16, 0)], .045, ROUGE, 'laque', biseau=.018, t=(90, 0, 0), d=(-.78, .06, 0)); plaque([(-.95, .08), (-.62, .1), (-.86, .5), (-1.02, .5)], .05, ROUGE, 'laque', biseau=.02)
        for i in range(4):
            for s in (-1, 1): bille((.05, .05, .02), '#3F8BFF', 'brillant', n=10, d=(.38 - i * .22, .06, s * .2))
        bille((.16, .1, .15), '#3F8BFF', 'brillant', n=14, d=(.62, .1, 0))
    groupe('avion', avion); ecrire('d-globe', sol=0)
def montgolfiere():
    n = 12; prof = [(math.sin(a) * 1.95 * (1 - max(0, a - 1.55) * .24), math.cos(a) * 2.15) for a in [i / 22 * 2.6 for i in range(23)]]
    for i in range(n):
        a0, a1 = 2 * pi * i / n, 2 * pi * (i + 1) / n; S = []
        for r, y in prof: S.append([((r + .07 * math.sin(pi * u / 6) * min(1, r)) * math.cos(a0 + (a1 - a0) * u / 6), y, (r + .07 * math.sin(pi * u / 6) * min(1, r)) * math.sin(a0 + (a1 - a0) * u / 6)) for u in range(7)])
        bm = bmesh.new(); V = [[bm.verts.new(p) for p in s] for s in S]
        for a, b in zip(V, V[1:]):
            for u in range(6): bm.faces.new((a[u], a[u + 1], b[u + 1], b[u]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); __import__('atelier')._pose(bm, 'b', (ROUGE, '#FFC61A', '#FFFFFF')[i % 3], 'laque', '')
    r, y = prof[-1]; anneau(r + .02, .07, OR, 'or', d=(0, y, 0)); bille(.17, OR, 'or', d=(0, 2.2, 0)); anneau(2.0, .055, OR, 'or', n=60, m=8, d=(0, .02, 0))
    for i in range(4): a = i * pi / 2 + pi / 4; tube([(math.cos(a) * r, y, math.sin(a) * r), (math.cos(a) * .52, -3.35, math.sin(a) * .52)], .028, '#6B4526', 'mat', m=6)
    tour([(.0, -4.1), (.46, -4.1), (.5, -4.05), (.58, -3.42), (.5, -3.42), (.44, -3.95), (0, -3.95)], '#B87333', 'mat', n=28); anneau(.56, .065, '#7A4420', 'mat', n=28, m=8, d=(0, -3.4, 0))
    for k in range(4): anneau(.485 + k * .025, .022, '#8F5628', 'mat', n=28, m=6, d=(0, -3.95 + k * .15, 0))
    for i in range(4): a = i * pi / 2; bille((.13, .17, .13), '#FFC61A', 'mat', n=12, d=(math.cos(a) * .62, -3.75, math.sin(a) * .62))
    ecrire('d-montgolfiere')
def roue():   # la grande roue : « tourne » tourne autour de (0 ; 0 ; 0), les cabines c0…c7 restent droites
    def t():
        for z in (-.45, .45):
            anneau(3.1, .1, IVOIRE, 'laque', n=64, m=8, d=(0, 0, z), t=(90, 0, 0)); anneau(1.5, .05, OR, 'or', n=40, m=6, d=(0, 0, z), t=(90, 0, 0))
            for i in range(8): a = i * pi / 4; tube([(0, 0, z), (3.1 * math.sin(a), 3.1 * math.cos(a), z)], .05, IVOIRE, 'laque', m=6)
            for i in range(24): a = i * pi / 12; bille(.075, AMP, 'lum', n=8, d=(3.1 * math.sin(a), 3.1 * math.cos(a), z + (.1 if z > 0 else -.1)))
        plaque(etoile(.85, .42, 8, doux=.05), .2, OR, 'or', biseau=.05, d=(0, 0, .6)); bille((.32, .32, .16), ROUGE, 'brillant', d=(0, 0, .72))
        for i in range(8): a = i * pi / 4; tube([(3.1 * math.sin(a), 3.1 * math.cos(a), -.5), (3.1 * math.sin(a), 3.1 * math.cos(a), .5)], .05, OR, 'or', m=8)
    groupe('tourne', t)
    def cab(c, c2):
        tour([(.0, -.98), (.3, -.98), (.42, -.88), (.47, -.6), (.47, -.52), (.42, -.52), (.4, -.8), (0, -.85)], c, 'laque', n=24); anneau(.46, .035, OR, 'or', n=24, m=6, d=(0, -.52, 0)); tour([(.58, -.02), (.6, 0), (.3, .22), (.05, .32), (0, .32)], c2, 'laque', n=24)
        for i in range(4): a = i * pi / 2 + .78; tube([(.43 * math.cos(a), -.55, .43 * math.sin(a)), (.43 * math.cos(a), 0, .43 * math.sin(a))], .022, OR, 'or', m=6)
    for i in range(8): groupe(f'c{i}', lambda i=i: cab(COULEURS[i], COULEURS[(i + 3) % 8]))
    for s in (-1, 1):
        for z in (-.8, .8): tube([(0, .05, z), (s * 2.0, -5.5, z)], .13, ROUGE, 'laque'); bille((.32, .12, .32), NUIT, 'laque', n=16, d=(s * 2.0, -5.48, z))
        tube([(s * 1.1, -3.0, -.8), (s * 1.1, -3.0, .8)], .07, OR, 'or')
    cylindre(.22, 1.9, OR, 'or', t=(90, 0, 0)); ecrire('d-roue', portee=.9)
def fortune():   # la roue de la fortune : « disque » tourne
    def d():
        for i, c in enumerate(COULEURS): a0, a1 = i * 45, (i + 1) * 45; plaque([(0, 0), *cercle(2.68, 12, 0, 0, a0, a1)], .3, c, 'laque', biseau=.03, d=(0, 0, .15)); a = math.radians(a0 + 22.5); texte('?' if i % 2 else '!', .8, .12, IVOIRE, 'laque', d=(1.85 * math.cos(a), 1.85 * math.sin(a), .33), t=(0, 0, a0 + 22.5 - 90)); q = math.radians(a0); bille(.09, OR, 'or', n=12, d=(2.45 * math.cos(q), 2.45 * math.sin(q), .36))
        cylindre(.62, .3, OR, 'or', b=.1, d=(0, 0, .36), t=(90, 0, 0)); plaque(etoile(.42, .2, doux=.04), .14, IVOIRE, 'laque', d=(0, 0, .55))
    groupe('disque', d); tour([(2.72, -.25), (2.95, -.3), (3.12, -.15), (3.14, .1), (3.02, .3), (2.82, .34), (2.72, .25)], OR, 'or', n=64, anneau=True, t=(90, 0, 0), d=(0, 0, .15))
    for i in range(24): a = 2 * pi * i / 24; bille(.1, AMP, 'lum', n=10, d=(2.92 * math.cos(a), 2.92 * math.sin(a), .49))
    plaque(adoucir([(-.36, 3.65), (.36, 3.65), (0, 2.65)], .12), .3, ROUGE, 'laque', biseau=.07, d=(0, 0, .55)); bille(.14, OR, 'or', d=(0, 3.42, .72))
    loft([[(x, y, z) for x, z in arrondi(l, p, .12, 4)] for y, l, p in ((-5.4, 2.6, 1.9), (-5.15, 2.6, 1.9), (-5.0, 2.2, 1.5), (-4.7, 1.0, .8), (-2.6, .7, .55))], NUIT, 'laque'); boite(2.3, .1, 1.6, OR, 'or', b=.04, d=(0, -5.02, 0)); ecrire('d-fortune', portee=.9)
TOUT = dict(enceintes=enceintes, note=note, clap=clap, camera=camera, rideau=rideau, rire=rire, triste=triste, crayons=crayons, globe=globe, montgolfiere=montgolfiere, roue=roue, fortune=fortune)
if __name__ == '__main__':
    for n in sys.argv[1:] or TOUT: neuf(); TOUT[n]()
