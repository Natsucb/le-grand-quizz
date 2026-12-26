"""Les buzzers des équipes, en stéréo.   python3 tools/buzzers.py [nom…]   (mêmes besoins que tools/sons.py : SOURCES et GU)
Chacun dure moins de deux secondes, part tout de suite et a son caractère. La liste affichée dans le jeu est dans js/buzzers.js."""
import sys; from sons import *
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def points(t, l): return np.interp(t, *zip(*l))
def phase(f, t): return np.cumsum(f if isinstance(f, np.ndarray) else np.full(len(t), float(f))) / SR
def deux(x): return np.stack([x, x], 1)
def enveloppe(x, a, r): return fondu(x if x.ndim == 2 else deux(x), a, r)
def suite(*l):
    y = zero(.05)
    for x, t, g in l: y = pose(y, x, t, g)
    return y
def prs(n, a=0, b=None, v=1.0, bas=120, haut=None): return norm(fondu(eq(prise(n, v, a, b), ('bas', bas), *([('haut', haut)] if haut else [])), .003, .05))
def fini(x, n=-16, salle=.12, d=.9, chaleur=.2): return master(reverbe(x, salle, d), n, chaleur=chaleur)
def musique(bpm, *pistes, bat=None, kit=0): return norm(partition('_bz', bpm, list(pistes), bat, kit)[0])
# ---------- doux : timbres ronds, sans attaque sèche
def cloche(n, d, l, a=.004): t = T(d); return sum(g * np.sin(2 * np.pi * hz(n) * r * t) * np.exp(-t / q) for r, g, q in l) * np.minimum(1, t / a)
def marimba(): return fini(suite(*[(cloche(n, .9, [(1, 1, .24), (3.93, .2, .06), (9.2, .05, .02)], .003), i * .1, 0) for i, n in enumerate((60, 67, 72))]), -16, .2, .8, 0)
def clochette(): return fini(suite(*[(cloche(n, 1.4, [(1, 1, .42), (2, .22, .25), (3, .06, .14), (4.02, .1, .1)]), t, 0) for n, t in ((84, 0), (88, .13))]), -17, .2, .9, 0)
def harpe(): return fini(musique(150, (HARPE, 96, 'C4:.35 E4:.35 G4:.35 B4:.35 D5:.35 G5:.35 C6:3')), -16, .25, 1.2, 0)
def souffleur(n, d, vib=.004):
    t = T(d); p = 2 * np.pi * phase(hz(n) * (1 + vib * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .2)), t); return enveloppe(deux(np.sin(p) + .16 * np.sin(2 * p) + .06 * np.sin(3 * p)) + eq(bruit(d, n), ('bas', 900), ('haut', 3000)) * .12, .035, .09)
def flute(): return fini(suite((souffleur(72, .17), 0, -1), (souffleur(79, .46), .15, 0)), -16, .22, 1, 0)
def goutte():
    g = lambda a, b, d=.16: np.sin(2 * np.pi * phase(a + (b - a) * (T(d) / d) ** 1.6, T(d))) * np.minimum(1, T(d) / .006) * np.exp(-T(d) * 14)
    return fini(suite((g(420, 980), 0, 0), (g(520, 1250), .17, -1), (g(380, 880), .33, -2)), -16, .3, .9, 0)
def bol(): t = T(1.8); return fini(suite((sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, g, q in ((262, 1, .7), (264.5, .6, .7), (709, .38, .4), (1330, .12, .2))) * np.minimum(1, t / .006), 0, 0)), -16, .16, 1.2, 0)
def boite(): return fini(musique(170, (BOITE, 100, 'E5:.5 G5:.5 C6:.5 B5:.5 G5:.5 E6:2.5')), -17, .2, 1, 0)
def piano(): return fini(musique(132, (PIANO, 88, 'C4+E4:.5 G4:.5 B4:.5 E5+G5+D5:3.5'), (PIANO, 74, 'r:1.5 C3+G3:3.5')), -16, .22, 1.2, 0)
def ukulele(): return fini(musique(300, (NYLON, 98, 'G4:.12 C5:.12 E5:.12 A5:1.6 F4:.12 A4:.12 C5:.12 F5:1.2 G4:.12 C5:.12 E5:.12 C6:4')), -16, .15, .9, 0)
def kalimba(): return fini(musique(140, (KALIMBA, 104, 'A4:.5 C5:.5 E5:.5 G5:.5 E5:.5 A5:2.5')), -16, .2, 1, 0)
def carillon(): return fini(suite((prs('chime-1', bas=300), 0, 0), (norm(prise('shimmer-short-soft')), .1, -12)), -17, .25, 1.4, 0)
def oiseau(): return fini(prs('bird-5', .28, 1.85, bas=1500), -18, .3, 1.2, 0)
def miracle(): return fini(suite((musique(120, (CHOEUR, 100, 'C4+E4+G4+C5+E5:5'), (HARPE, 78, 'C5:.25 E5:.25 G5:.25 C6:.25 E6:.25 G6:3'), (CORDES, 70, 'C4+G4+C5:5')), 0, 0)), -16, .4, 1.8, 0)[:int(2.4 * SR)]
# ---------- rigolos
def pouet(): x = prs('bicycle_horn-1', bas=250); return fini(suite((x[:int(.24 * SR)], 0, 0), (x, .27, 1)), -16, .14, .8)
def boing(): return fini(suite((prs('spring-1'), 0, 0), (norm(prise('move-spring')), 0, -6)), -16, .1, .7)
def prout():
    d = 1.05; t = T(d); r = np.random.default_rng(7); f = points(t, [(0, 92), (.12, 118), (.35, 84), (.6, 104), (.8, 66), (1.05, 42)]) * (1 + .1 * np.interp(t, np.linspace(0, d, 60), r.standard_normal(60))); p = phase(f, t); k = np.floor(p).astype(int); u = p - k
    force = r.uniform(.55, 1, k.max() + 1)[k]; bat = np.exp(-u * 5) * (1 - np.exp(-u * 40)) * force; g = np.tanh(3 * bat * (np.sin(2 * np.pi * (.5 + 1.8 * u) * (1 + u))) + bat * r.standard_normal(len(t)) * .5)
    y = eq(deux(g), (240, 7, 1.2), (620, 6, 1), (1350, 3, 1), ('haut', 3200), ('bas', 80)); y *= points(t, [(0, 0), (.02, 1), (.5, .85), (.85, .6), (d, 0)])[:, None]; return fini(y, -16, .06, .5, .4)
def rot(): return fini(prs('burp-3', 0, 1.05, bas=90), -16, .1, .7)
def canardbain():
    def couic(a, b, d): t = T(d); p = 2 * np.pi * phase(points(t, [(0, a), (d * .3, b), (d * .7, b * .95), (d, a * .8)]), t); return enveloppe(sum(g * np.sin(k * p) for k, g in ((1, 1), (2, .7), (3, .5), (4, .28), (5, .15))) + .1 * np.random.default_rng(3).standard_normal(len(t)), .008, .03)
    return fini(suite((couic(760, 1240, .13), 0, 0), (couic(620, 980, .09), .15, -6), (couic(800, 1380, .22), .33, 0), (couic(640, 1000, .1), .57, -6)), -17, .08, .6)
def trombone(): return fini(musique(190, (SOURDINE, 108, 'Bb4:1.3 A4:1.3 Ab4:1.3 G4:4'), (TROMBONE, 96, 'Bb3:1.3 A3:1.3 Ab3:1.3 G3:4')), -16, .15, 1)[:int(2 * SR)]
def chasse(): return fini(prs('toilet_flush-1', 0, 2.0, bas=110) * np.interp(np.arange(int(2.0 * SR)) / SR, [0, 1.3, 2.0], [1, .9, 0])[:, None], -16, .1, .8)
def kazoo():
    def n(m, d): t = T(d); p = phase(hz(m) * points(t, [(0, .94), (.04, 1.01), (d, 1)]) * (1 + .012 * np.sin(2 * np.pi * 6 * t)), t) % 1; return enveloppe(eq(deux(np.tanh(5 * (np.exp(-p * 9) - .11)) + .35 * np.sin(2 * np.pi * 2 * p)), (900, 8, 1), (2600, 9, 1.1), ('bas', 260), ('haut', 6500)), .012, .03)
    return fini(suite((n(67, .13), 0, 0), (n(67, .13), .15, 0), (n(72, .13), .3, 0), (n(76, .2), .45, 0), (n(72, .13), .67, 0), (n(76, .5), .82, 1)), -17, .1, .7)
def coulisse():
    def s(l, d): t = T(d); f = points(t, l) * (1 + .012 * np.sin(2 * np.pi * 7 * t)); p = 2 * np.pi * phase(f, t); return enveloppe(deux(np.sin(p) + .12 * np.sin(2 * p) + .05 * np.sin(3 * p)) + eq(bruit(d, 4), ('bas', 1200), ('haut', 4000)) * .1, .02, .05)
    return fini(suite((s([(0, 520), (.42, 1900)], .42), 0, 0), (s([(0, 1900), (.1, 1950), (.75, 380)], .75), .5, 0)), -17, .15, .8, 0)
def rire(): return fini(prs('laugh-1', 0, 1.85, 1.12), -16, .12, .9)
def glouglou(): return fini(prs('bubbles-1', .04, 1.12, 1.0, 150), -16, .12, .7)
def accordeon(): return fini(musique(220, (ACCORDEON, 104, 'E5:1 D#5:.5 E5:.5 A5:1 C6:1 B5:.5 A5:.5 E6:3'), (ACCORDEON, 80, 'A3:1 C4+E4:1 A3:1 C4+E4:1 E3:1 A3+C4+E4:3')), -16, .15, 1)
def patatras():
    y = suite((norm(prise('faller-1s-soft'))[-int(.75 * SR):], 0, -5), (norm(prise('impact-heavy-firm')), .72, 0)); 
    for i, (f, t) in enumerate((('dishes-1', .74), ('dishes-3', .95), ('porcelain-2', .85), ('porcelain-4', 1.15))): y = pose(y, norm(prise(f, 1, 0, .9)), t, -3 - i, (-.4, .4, -.2, .3)[i])
    return fini(y, -16, .15, .9)
def baiser():
    t = T(.17); p = 2 * np.pi * phase(points(t, [(0, 900), (.12, 2300), (.17, 2700)]), t); s = enveloppe(deux(np.sin(p) * .7) + eq(bruit(.17, 6), (2300, 12, .8), ('bas', 900)) * .7, .03, .012); c = norm(prise('pop-small-out')); return fini(suite((s, 0, 0), (c, .15, -14 + 14), (s, .42, 0), (c, .57, 0)), -17, .1, .6)
# ---------- casse-oreilles
def reveil(): return fini(enveloppe(prs('3-131943', .4, 1.9, bas=300), .002, .08), -17, .08, .7)
def bipbip(): x = prs('alarm-1', bas=600); return fini(suite((x, 0, 0), (x, .7, 0)), -18, .05, .5)
def sirene(): return fini(prs('siren-1', 0, 1.92, bas=250), -17, .18, 1.2)
def sifflet(): return fini(SONS['sifflet']()[:int(1.4 * SR)], -17, .04, .5)
def perceuse(): x = prs('drill-3', 0, .75, bas=200); return fini(suite((x, 0, 0), (prs('drill-1', 0, 1.0, bas=200), .62, 0)), -17, .08, .6)
def bebe(): return fini(prs('1-187207', .35, 2.1, bas=250), -17, .1, .8)
def moustique():
    d = 1.55; t = T(d); r = np.random.default_rng(5); f = points(t, [(0, 560), (.5, 640), (.8, 600), (1.1, 700), (d, 620)]) * (1 + .02 * np.interp(t, np.linspace(0, d, 40), r.standard_normal(40))); p = phase(f, t) % 1
    b = eq(deux(np.where(p < .3, 1., -.43)), ('bas', 500), ('haut', 5200), (2400, 5, 1.2)); v = points(t, [(0, .12), (.55, 1), (.8, .35), (1.2, 1.1), (d, 1.2)]); pan = points(t, [(0, -.9), (.6, .7), (1.2, -.2), (d, 0)]); b = b * v[:, None] * np.stack([np.minimum(1, 1 - pan), np.minimum(1, 1 + pan)], 1)
    return fini(suite((norm(enveloppe(b, .05, .004)), 0, -3), (prs('slap-1', bas=90), 1.55, 5)), -17, .08, .6)
def vuvuzela():
    y = zero(.1)
    for i, (f, g, a) in enumerate(((233, 0, 0), (229.5, -3, .06), (236.4, -4, .11))):
        d = 1.55 - a; t = T(d); q = f * points(t, [(0, .93), (.1, 1), (d - .12, 1), (d, .95)]) * (1 + .004 * np.sin(2 * np.pi * (4 + i) * t)); p = 2 * np.pi * phase(q, t); y = pose(y, enveloppe(sum(np.sin(k * p + i) * np.exp(-((k - 3.2) / 4.5) ** 2) for k in range(1, 18)), .06, .12), a, g, (0, -.6, .6)[i])
    return fini(y, -17, .2, 1.1, .4)
def cri(): return fini(prs('scream-1', 0, 1.6, bas=300), -17, .2, 1.1)
def telephone(): return fini(prs('phone_ring-1', 0, 1.1, bas=250), -17, .1, .8)
def larsen():
    t = T(1.35); a = points(t, [(0, 0), (.35, .15), (.8, 1), (1.3, 1), (1.35, 0)]); s = np.tanh(2.2 * a * np.sin(2 * np.pi * phase(points(t, [(0, 2350), (.8, 2480), (1.35, 2500)]), t))) + .3 * a * np.sin(2 * np.pi * 3730 * t); return fini(suite((norm(deux(s)), .06, -4), (prs('impact-light-firm'), 0, -4)), -20, .2, .9)
def cornemuse(): return fini(musique(200, (109, 104, 'A4:.5 A4:1 B4:.5 C#5:1 E5:1 C#5:.5 B4:.5 A4:3'), (109, 70, 'A3+E4:8')), -17, .12, .9)
# ---------- klaxons et moteurs
def avertisseur(fs, d, a=.012, r=.05, brillant=9, glisse=None, grain=.03):
    """Un klaxon : des membranes métalliques, riches en harmoniques, légèrement désaccordées."""
    t = T(d); y = np.zeros(len(t)); g = points(t, glisse) if glisse else 1; q = np.random.default_rng(int(fs[0]))
    for i, f in enumerate(fs):
        p = 2 * np.pi * phase(np.full(len(t), float(f)) * g * (1 + .0015 * np.sin(2 * np.pi * 23 * t)), t)
        for k in range(1, int(9000 / f)): w = f * k; y += np.sin(k * p + q.uniform(0, 6.28)) * (k ** -.35) * (.35 + np.exp(-(np.log2(w / 2300) / .8) ** 2) + .5 * np.exp(-(np.log2(w / 700) / .7) ** 2)) * (1 + .8 * (k < 3))
    y = y / np.sqrt((y ** 2).mean()); y = y + grain * q.standard_normal(len(t)); return norm(enveloppe(eq(deux(np.tanh(y * .7)), ('bas', min(fs) * .8), ('haut', brillant * 1000)), a, r))
def klaxon(): return fini(suite((avertisseur((415, 522), .17), 0, 0), (avertisseur((415, 522), .75), .27, 0)), -15, .16, 1)
def bouchon():
    y = zero(.1)
    for i, (f, t, d, g) in enumerate((((415, 522), 0, .5, 0), ((340, 428), .22, .3, -3), ((495, 620), .45, .22, -2), ((495, 620), .72, .5, -2), ((370, 466), .62, .85, -1), ((415, 522), 1.05, .6, 0), ((300, 377), 1.0, .3, -4), ((300, 377), 1.36, .35, -4))): y = pose(y, avertisseur(f, d), t, g, (0, -.7, .7, .7, -.35, 0, .4, .4)[i])
    return fini(y, -15, .22, 1.3)
def camion(): return fini(suite((avertisseur((148, 185, 222), .28, .03, .08, 6), 0, 0), (avertisseur((148, 185, 222), 1.05, .03, .14, 6), .4, 0)), -15, .22, 1.4, .35)
def cucaracha():
    b = .125; y = zero(.1); t = 0
    for m, d in ((67, 1), (67, 1), (67, 1), (72, 1.9), (76, 1.4), (67, 1), (67, 1), (67, 1), (72, 1.9), (76, 2.6)): y = pose(y, avertisseur((hz(m), hz(m) * 1.004), d * b - .02, .006, .02), t, 0); t += d * b
    return fini(y, -16, .12, .9)
def tacot():
    d = 1.15; t = T(d); f = points(t, [(0, 150), (.12, 250), (.24, 420), (.62, 440), (.85, 330), (d, 150)]); p = phase(f, t) % 1; y = np.tanh(4 * (np.exp(-p * 7) - .14)) * (1 + .3 * np.sin(2 * np.pi * 47 * t)); return fini(eq(enveloppe(y, .02, .08), (620, 7, 1), (1500, 9, 1), (3000, 4, 1), ('bas', 180), ('haut', 6000)) * points(t, [(0, .5), (.24, 1), (.7, 1), (d, .4)])[:, None], -16, .12, .8, .4)
def velo(): x = prs('bicycle_bell-1', bas=900); return fini(x, -18, .1, .8, 0)
def train(): x = prs('steam_whistle-1', bas=250); return fini(suite((fondu(x[int(.12 * SR):int(.5 * SR)], .01, .08), 0, 0), (fondu(x[int(.12 * SR):int(1.6 * SR)], .01, .2), .5, 0)), -16, .25, 1.5)
def paquebot(): return fini(avertisseur((82, 123.5, 165), 1.75, .12, .3, 2.4, None, .08), -15, .4, 2.2, .4)[:int(2.6 * SR)]
def pompiers(): a, b = [avertisseur((f, f * 1.005), .42, .015, .03, 6) for f in (435, 580)]; return fini(suite((a, 0, 0), (b, .42, 0), (a, .84, 0), (b, 1.26, 0)), -16, .18, 1.2)
def derapage(): return fini(suite((prs('tire_skid-3', 0, 1.1, bas=250), 0, 0), (norm(prise('car_crash-1', 1, 0, 1.1)), .95, 1)), -16, .15, 1)
def demarrage(): return fini(prs('car_start-1', 0, 1.95, bas=60), -16, .06, .6)
# ---------- animaux
def coucou(): x = lambda n, d: souffleur(n, d, 0); return fini(suite((x(76, .2), 0, 0), (x(72, .34), .27, 0), (x(76, .2), .75, 0), (x(72, .38), 1.02, 0)), -17, .25, 1, 0)
def hibou(): return fini(suite((prs('owl-1', .33, 1.3, bas=300, haut=3000), 0, 0)), -16, .3, 1.4, 0)
def coq(): return fini(prs('rooster-4', 0, 1.8, bas=500), -17, .16, 1)
def poule(): return fini(prs('4-232495', 0, 1.6, bas=350), -17, .1, .8)
def mouton(): return fini(prs('sheep-1', bas=250), -16, .12, .9)
def chat(): return fini(prs('cat-1', .06, .74, bas=450), -17, .1, .8)
def chien(): a, b = prs('dog-3', bas=150), prs('dog-1', bas=150); return fini(suite((a, 0, 0), (b, .33, -1), (a, .75, 0)), -15, .14, .9)
def cheval(): return fini(prs('horse-1', bas=300), -16, .14, 1)
def cochon(): return fini(suite((prs('pig-2', 0, .78, bas=120), 0, 0), (prs('pig-4', 0, .8, bas=120), .82, 0)), -16, .08, .7)
def singe(): return fini(prs('monkey-1', .1, 1.95, bas=250) , -16, .12, .9)
def canard(): return fini(prs('duck-2', .2, 1.35, bas=350), -16, .1, .8)
def grenouille(): x = prs('frog-2', .08, .66, bas=300); return fini(suite((x, 0, 0), (x, .62, -1)), -16, .12, .8)
def lion(): return fini(suite((prs('roar-3', 0, 1.9, bas=45), 0, 0), (prs('roar-1', 0, 1.6, bas=60), .05, -5)), -15, .18, 1.1, .4)
def mouette(): x = prs('seagull-4', .1, .62, bas=800); return fini(suite((x, 0, 0), (x, .58, -2)), -18, .25, 1.3)
# ---------- jeu télé et arcade
def carre(f, d, large=.5): t = T(d); x = np.where(phase(f, t) % 1 < large, 1., -1.); return x - (2 * large - 1)
def buzzer(): t = T(.85); y = np.tanh(2 * (carre(98, .85) + .8 * carre(147.5, .85, .35) + .4 * carre(49, .85))); return fini(eq(enveloppe(y, .004, .05), ('haut', 3600), ('bas', 80), (900, 4, 1.5)), -15, .16, .9)
def dingdong(): x = lambda n: cloche(n, 1.5, [(1, 1, .5), (2.01, .35, .3), (3.02, .18, .16), (4.2, .1, .08)], .002); return fini(suite((enveloppe(x(76), .001, .4), 0, 0), (enveloppe(x(72), .001, .4), .42, 0)), -16, .15, 1, 0)
def comptoir(): x = prs('bell-1', bas=700); return fini(suite((x, 0, 0), (x, .2, 0), (x, .4, 0)), -18, .1, .8, 0)
def gong(): return SONS['gong']()[:int(2.4 * SR)] * np.interp(np.arange(int(2.4 * SR)) / SR, [0, 1.2, 2.4], [1, .8, 0])[:, None]
def tadam(): return fini(musique(160, (CUIVRES, 112, 'G3+C4+E4:.75 r:.25 G3+C4+E4+G4+C5:4'), (TROMPETTE, 104, 'G4:.75 r:.25 C5+E5:4'), (TIMBALE, 110, 'C3:1 C3:3'), bat=dict(C='.. X. .... ....', s='X. X.')), -15, .25, 1.4)[:int(2.4 * SR)]
def piece(): return fini(suite(*[(enveloppe(carre(hz(n), d) * np.exp(-T(d) * 4), .002, .02), t, 0) for n, t, d in ((81, 0, .07), (86, .07, .07), (93, .14, .55))]), -19, .05, .5, 0)
def niveau(): return fini(suite(*[(enveloppe(carre(hz(n), .07 if i < 9 else .4, .25), .002, .02 if i < 9 else .2), i * .075, 0) for i, n in enumerate((62, 66, 69, 74, 67, 71, 74, 79, 81, 86))]), -18, .06, .5, 0)
def laser(): x = lambda d: enveloppe(carre(points(T(d), [(0, 3200), (d * .3, 1100), (d, 160)]), d, .4), .001, .03); return fini(suite((x(.2), 0, 0), (x(.2), .2, 0), (x(.32), .4, 0)), -18, .1, .7, 0)
def perdu(): return fini(suite(*[(enveloppe(carre(hz(n) * points(T(d), [(0, 1), (d, g)]), d, .5), .002, .03), t, 0) for n, t, d, g in ((69, 0, .12, 1), (65, .15, .12, 1), (62, .3, .12, 1), (58, .45, .7, .62))]), -18, .06, .5, 0)
def guitare(): return fini(musique(150, (SATUREE, 112, 'E3+B3+E4:.7 r:.3 E3+B3+E4:.5 G3+D4+G4:1 A3+E4+A4:3.5'), (BASSE, 108, 'E2:1 E2:.5 G2:1 A2:3.5'), bat=dict(k='X. X.X. ', s='.. ....X', C='X. .... X. ..')), -15, .15, 1)[:int(2.2 * SR)]
def batterie(): return fini(musique(140, (TIMBALE, 1, 'r:5'), bat=dict(s='XxXx .... .... ', T='.... Xx..', t='.... ..Xx', k='X... X... X...', C='.... .... X... ....')), -15, .15, 1)[:int(2.3 * SR)]
def platine(): return SONS['scratch']()
def tonnerre(): return fini(suite((norm(prise('cinematic-thunder-big')), 0, 0), (norm(prise('electric-1', 1, 0, .25)), 0, -8)), -15, .15, 1.2)[:int(2.3 * SR)]
def meule(): return meuh()[:int(1.8 * SR)]
FAMILLES = dict(doux='marimba clochette harpe flute goutte bol boite piano ukulele kalimba carillon oiseau miracle', rigolos='pouet boing prout rot canardbain trombone chasse kazoo coulisse rire glouglou accordeon patatras baiser',
  penibles='reveil bipbip sirene sifflet perceuse bebe moustique vuvuzela cri telephone larsen cornemuse', klaxons='klaxon bouchon camion cucaracha tacot velo train paquebot pompiers derapage demarrage',
  animaux='coucou hibou vache coq poule mouton chat chien cheval cochon singe canard grenouille lion mouette', plateau='buzzer dingdong comptoir gong tadam guitare batterie platine tonnerre piece niveau laser perdu')
def fabrique(n):
    x = (meule if n == 'vache' else globals()[n])(); a = np.abs(x).max(1); m = a.max(); i = np.nonzero(a > m * .03)[0][0]; f = np.nonzero(a > .006)[0][-1]; x = fondu(x[max(0, i - int(.004 * SR)):min(f + 1, int(2.6 * SR))], .001, .12)
    S.ecrire(x, f'{SORTIE}/buzz-{n}.mp3', '96k'); return n, round(len(x) / SR, 2), round(fort(x), 1), round(i / SR, 3)
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as p:
        for r in p.map(fabrique, sys.argv[1:] or ' '.join(FAMILLES.values()).split()): print(*r, flush=True)
