"""Fabrique les sons du Grand Quizz (dossier sounds), en stéréo.   python3 tools/sons.py [nom…]
SOURCES=dossier des prises de son réelles du domaine public (voir sounds/CREDITS.md), GU=banque GeneralUser GS."""
import sys, os, glob, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import studio_son as S, jingles as JIN
from studio_son import *; from jingles import *
from studio_son import lire
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.environ.get('SORTIE') or os.path.join(ICI, '..', 'sounds'); SRC = os.environ.get('SOURCES', '')
def prise(n, v=1.0, a=0, b=None):
    f = next((g for m in ('oga/opengameart_%s.mp3', 'oga/freesound_%s.mp3', 'npm/f/package/sounds/*/%s.flac', 'esc/*%s*.wav') for g in sorted(glob.glob(os.path.join(SRC, m % n)))), None)
    x = lire(f, v); return x[int(a * SR):int(b * SR) if b else None].copy()
def norm(x, n=-15): return x * db(n - fort(x))
def partition(nom, bpm, pistes, bat=None, kit=0, swing=0, boucle=None):
    JIN.J[nom] = (bpm, kit, bat or {}, pistes, swing); mid, dur = JIN.compose(nom); return S.jouer(mid, dur, boucle * 30 / bpm if boucle else None), dur
R = lambda motif, n: ' '.join([motif] * n)
# ---------- la foule, faite de vraies prises de son
def claps(dur, g=0):
    a = norm(prise('applause-1')); c = norm(prise('5-221567', b=4.4)); d = norm(prise('5-221568', b=4.4)); e = norm(prise('celebration-applause-big')); y = zero(dur + .5)
    y = pose(y, a[int(1 * SR):int((1 + dur) * SR)] * [1, .2], 0, -2); y = pose(y, a[int(7 * SR):int((7 + dur) * SR)] * [.2, 1], .02, -2); t = 0
    while t < dur: y = pose(y, fondu(c, .5, .9), t, -5, -.45); y = pose(y, fondu(d, .5, .9), t + .9, -5, .45); y = pose(y, fondu(e, .3, .9), t + .5, -4, .1); t += 3.3
    return eq(y[:int(dur * SR)], ('bas', 170), (3200, 1.5, 1.5), ('haut', 11000))
def siffle(graine, haut=2300):
    r = np.random.default_rng(graine); d = r.uniform(.45, .8); f = haut * r.uniform(.85, 1.2); return sinus([(0, f * .72), (d * .25, f * 1.08), (d * .55, f * .9), (d, f * 1.25)], d, .6, ((1, 1), (2, .12))) * np.interp(np.arange(int(d * SR)) / SR, [0, .05, d * .7, d], [0, 1, .8, 0])[:, None]
def ouais(dur=2.2, g=1, n=30): return foule(n, dur, g, [(0, .95), (.12, 1.35), (.6, 1.25), (1, .85)], [(0, 'ou'), (.1, 'a'), (.45, 'e'), (1, 'e')], .13, ((130, 210), (240, 380)), .16)
def applaudissements():
    y = claps(5.6); y *= np.interp(np.arange(len(y)) / SR, [0, .12, .5, 3.4, 5.6], [0, .75, 1, .85, 0])[:, None]; y = pose(y, norm(ouais(1.6, 5, 18)), .15, -12)
    for i, t in enumerate((.9, 2.1)): y = pose(y, norm(siffle(i + 3)), t, -17, (-.6, .5)[i])
    return master(reverbe(y, .3, 1.5), -17)
def hourra():
    y = claps(4.6); y *= np.interp(np.arange(len(y)) / SR, [0, .3, 1, 2.8, 4.6], [0, .5, 1, .8, 0])[:, None] * db(-4); y = pose(y, norm(ouais(2.6, 11, 40)), 0, 0); y = pose(y, norm(ouais(1.7, 12, 20)), 1.3, -8)
    for i, t in enumerate((.5, 1.3, 1.9)): y = pose(y, norm(siffle(i + 9)), t, -14, (-.7, .6, .1)[i])
    return master(reverbe(y, .35, 1.6), -15)
def oooh(): return master(reverbe(pose(norm(foule(40, 2.3, 21, [(0, .82), (.35, 1.28), (.6, 1.2), (1, .74)], [(0, 'o'), (.4, 'ou'), (1, 'ou')], .1)), norm(claps(1.6)) * np.linspace(0, 1, int(1.6 * SR))[:, None], .7, -26), .4, 1.8), -15)
def choc():
    y = zero(.1)
    for i in range(9): y = pose(y, norm(prise(('gasp-1', 'gasp-2')[i % 2], (.85, 1, 1.15, 1.28)[i % 4], 0, .5)), .02 * i, -4 - i * .5, (i % 5 - 2) * .4)
    y = pose(y, norm(foule(26, .75, 8, [(0, .9), (.3, 1.35), (1, 1.2)], [(0, 'a'), (1, 'o')], .05, souffle=.5, sortie=.3)), .08, -3); return master(reverbe(y, .5, 2.0), -15)
def huees():
    y = norm(foule(44, 3.1, 33, [(0, 1.05), (.2, 1.0), (1, .78)], [(0, 'm'), (.06, 'ou'), (1, 'ou')], .22, ((95, 150), (170, 260)), .1, .12, .8)); y = pose(y, norm(foule(16, 1.7, 34, [(0, 1.1), (1, .8)], [(0, 'ou'), (1, 'o')], .3)), 1.2, -6); y = pose(y, norm(siffle(2, 1500)), .8, -16, .6); return master(reverbe(y, .35, 1.5), -16)
def rires():
    y = zero(4.2); r = np.random.default_rng(4); L = [('3-118487', .2, 2.7), ('1-36164-B', 0, 3), ('1-73123', 0, 2.6), ('4-164243', 0, 4), ('5-244526', 0, 3.6), ('3-119459', 0, 3.5), ('5-263775-B', .8, 4.6), ('1-72695', .9, 3)]
    for i in range(20): n, a, b = L[i % 8]; x = eq(prise(n, r.uniform(.86, 1.2), a, b), ('bas', 230)); y = pose(y, fondu(norm(x), .03, .5), r.uniform(0, .9) * (i > 3), -4 - (i > 7) * 4, r.uniform(-.9, .9))
    c = claps(2); y = pose(y, c * np.interp(np.arange(len(c)) / SR, [0, .8, 2], [0, 1, 0])[:, None], 1.9, -12); y = y[:int(4.6 * SR)]; y *= np.interp(np.arange(len(y)) / SR, [0, 2.6, 4.6], [1, 1, 0])[:, None]; return master(reverbe(y, .4, 1.5), -16)
def rythme(): # la salle qui tape des mains en cadence, de plus en plus vite
    y = zero(.1); t = 0; r = np.random.default_rng(6); c = [norm(prise('2-76408-A', 1, a, a + .3)) for a in (.62, 1.03, 1.42)]
    for i in range(14):
        for k in range(9): y = pose(y, fondu(c[k % 3], .001, .1), t + abs(r.normal(0, .014)), -6 - k * .4 + min(i, 8) * .5, r.uniform(-.9, .9))
        t += max(.21, .5 - i * .025)
    y = pose(y, norm(ouais(1.5, 14)), t, -3); return master(reverbe(eq(y, ('bas', 180)), .35, 1.4), -15)
# ---------- les moments du jeu
def eclat(notes, prog=GLOCK, vol=90, pas=.35, tient=2): return partition('_e%s%d' % (notes, prog), 150, [(prog, vol, ' '.join(f'{n}:{pas if i < len(notes.split()) - 1 else tient}' for i, n in enumerate(notes.split())))])[0]
def juste():
    y = norm(eclat('C5 E5 G5 C6+E6+G6', MARIMBA, 100)); y = pose(y, norm(eclat('C6 E6 G6 C7', GLOCK, 80)), 0, -9); y = pose(y, norm(eclat('C4 E4 G4 C4+E4+G4+C5', PIZZ, 100)), 0, -5); y = pose(y, norm(partition('_j', 150, [(CUIVRES, 84, 'r:1.05 E4+G4+C5:1.4')])[0]), 0, -9)
    y = pose(y, norm(prise('shimmer-medium-soft')), .2, -17); y = pose(y, norm(prise('impact-light-soft')), .27, -14); c = claps(1.5); y = pose(y, c * np.interp(np.arange(len(c)) / SR, [0, .25, 1.5], [0, 1, 0])[:, None], .3, -15); return master(reverbe(fondu(y[:int(1.9 * SR)], .002, .7), .22, 1.0), -15)
def faux():
    y, _ = partition('_f', 140, [(TROMBONE, 84, 'Eb3:.9 r:.1 D3:2.2'), (BASSON, 90, 'Eb2:.9 r:.1 D2:2.2'), (PIZZ, 100, 'Eb3+A3:1 D3+G#3:2'), (MARIMBA, 90, 'Eb4:1 D4:2')]); y = pose(norm(y), norm(prise('impact-deep-soft')), .21, -9); return master(reverbe(eq(fondu(y[:int(1.7 * SR)], .002, .6), ('haut', 5500)), .2, 1.0), -16)
def points():
    y = pose(zero(.1), norm(prise('money-coin-stack')), 0, -9)
    for i, n in enumerate(('G5', 'B5', 'D6', 'G6')): y = pose(y, norm(eclat(n, VIBRA if i < 3 else GLOCK, 88, 1, 1.5)), i * .075, -3)
    y = pose(y, norm(prise('shimmer-short-sparkle')), .25, -14); return master(reverbe(fondu(y[:int(1.2 * SR)], .002, .5), .2, .9), -17)
def revele():
    y = norm(prise('reverse-whoosh-short-soft')); t = len(y) / SR - .05; y = pose(y * db(-7), norm(partition('_r', 120, [(CUIVRES, 92, 'D4+F#4+A4+D5:.8 r:4'), (CORDES, 86, 'D4+A4+F#5:2.6'), (HARPE, 92, 'D5:.2 F#5:.2 A5:.2 D6:2'), (GLOCK, 80, 'r:.6 D7:2'), (TIMBALE, 96, 'D2:2')], dict(C='o', k='X'))[0]), t, 0)
    y = pose(y, norm(prise('boom-hit-soft')), t, -8); y = pose(y, norm(prise('shimmer-long-bright')), t + .08, -16); return master(reverbe(fondu(y[:int((t + 2.2) * SR)], .01, 1), .25, 1.5), -15)
def temps():
    y, _ = partition('_t', 120, [(CLOCHE, 80, 'A4:4'), (VIBRA, 92, 'A5+C#6:.5 E5+A5:.5 C#5+E5:3'), (CORDES, 74, 'A3+C#4+E4:3'), (TIMBALE, 84, 'A2:2')]); y = pose(norm(y), norm(prise('faller-2s-soft')), 0, -15); return master(reverbe(fondu(y[:int(2.4 * SR)], .002, 1), .28, 1.6), -16)
def tictac():
    y = zero(2.0)  # deux secondes, à boucler : tic, tac, avec une pulsation très douce dessous
    for i in range(4): y = pose(y, fondu(norm(prise('time-clock', 1 if i % 2 == 0 else .84, 0, .14)), .001, .06), i * .5 + .01, -3 - (i % 2) * 2, (-.25, .25)[i % 2])
    for t in (0, 1): y = pose(y, sinus([(0, 82), (.22, 55)], .3, 12), t + .01, -20)
    return master(reverbe(y[:2 * SR], .15, .7, boucle=True), -20, boucle=True, fen=.1)
def roulement(): # 2,3 s de montée puis plus rien : la fanfare enchaîne
    n = int(2.3 * SR); y = zero(2.3); d = norm(prise('drumroll-1', 1, .1, 1.6)); seg = fondu(d, .15, .15)
    for i in range(3): y = pose(y, seg, i * 1.2 - (i > 0) * .1, 0, (-.2, .2, 0)[i])
    y = y[:n] + 0; t = np.arange(n) / n; y = y[:n] * db(-14 + 14 * t)[:, None]; m = np.arange(n) / SR; tb = partition('_ti', 240, [(TIMBALE, 90, R('A2:.25', 36))])[0][:n]; y[:len(tb)] += norm(tb) * db(-20 + 14 * t[:len(tb)])[:, None]
    y = pose(y, norm(prise('riser-2s-soft'))[:n], .1, -11); y = pose(y, norm(partition('_tc', 240, [(44, 90, 'A3+C#4+E4+G4:18')])[0])[:n] * db(-18 + 12 * t[:n])[:, None], 0, -4)[:n]; return master(reverbe(fondu(y, .05, .04), .2, .9), -16)
def bip(): return master(reverbe(fondu(pose(norm(eclat('A5', MARIMBA, 96, .5, 1)), norm(eclat('A6', GLOCK, 70, .5, 1)), 0, -11)[:int(.45 * SR)], .001, .25), .12, .7), -18)  # 3, 2, 1…
def depart(): return master(reverbe(fondu(pose(norm(eclat('D6+F#6+A6', MARIMBA, 104, .5, 2)), norm(eclat('D7', GLOCK, 84, .5, 2)), 0, -8)[:int(.9 * SR)], .001, .5), .16, .9), -16)  # … partez !
def tap(): return master(fondu(pose(norm(prise('click-tap-soft'))[:int(.1 * SR)], norm(prise('pop-small-bubble')), .005, -8)[:int(.16 * SR)], .001, .05), -22, fen=.05)
def connexion():
    y = norm(prise('pop-medium-bubble')) * db(-6); y = pose(y, norm(eclat('E5 A5 C#6', MARIMBA, 96, .3, 1.2)), .04, 0); y = pose(y, norm(eclat('E6 A6 C#7', GLOCK, 70, .3, 1.2)), .04, -12); return master(reverbe(fondu(y[:int(1.1 * SR)], .001, .4), .2, .9), -17)
def souffle(): return master(reverbe(fondu(pose(norm(prise('whoosh-medium-soft')), norm(prise('shimmer-short-soft')), .15, -14), .02, .2), .15, .9), -21)
def bravo(): # le petit rideau de fin de manche : le motif du jeu, court
    y, d = partition('_b', 132, [(CUIVRES, 92, 'F4+A4+C5:.5 r:.5 A4+C5+F5:.5 r:.5 C5+F5+A5:2'), (TROMPETTE, 80, 'F5:.5 r:.5 A5:.5 r:.5 C6:2'), (BASSE, 100, 'F2:1 A2:1 F2:2'), (CORDES, 84, 'r:2 F4+A4+C5+F5:2.4')], dict(k='X.X. X...', s='..xx X...', C='.... X...')); y = pose(norm(y), claps(2.6) * np.linspace(1, 0, int(2.6 * SR))[:, None], .5, -10); return master(reverbe(y, .25, 1.4), -15)
# ---------- les bruitages du maître du jeu
def trombone():
    y, _ = partition('_w', 104, [(SOURDINE, 104, 'F4:1.6 r:.1 E4:1.6 r:.1 Eb4:1.6 r:.1 D4:.5 Db4:.5 C4:3.4'), (TROMBONE, 84, 'F3:1.6 r:.1 E3:1.6 r:.1 Eb3:1.6 r:.1 D3:.5 Db3:.5 C3:3.4'), (TUBA, 80, 'r:5.1 r:1 C2:3')]); t = np.arange(len(y)) / SR; w = 1 + .2 * np.sin(2 * np.pi * 5.2 * t) * (t > 1.6); y = norm(y * w[:, None]); y = pose(y, norm(rires_courts()), 2.5, -13); return master(reverbe(y[:int(4.6 * SR)], .25, 1.2), -15)
def rires_courts():
    y = zero(1.8)
    for i, (n, a, b) in enumerate([('3-118487', .9, 2.4), ('4-164243', 2.4, 4), ('5-244526', .3, 2), ('3-119459', 2, 3.4), ('1-36164-B', 0, 1.6), ('1-73123', 1, 2.4)]): y = pose(y, fondu(norm(eq(prise(n, 1 + .04 * (i % 3 - 1), a, b), ('bas', 230))), .05, .6), i * .06, -3, (-.7, .7, 0, .4, -.3, .1)[i])
    return y
def badoumtss():
    y, _ = partition('_bd2', 126, [(TUBA, 1, 'r:4')], dict(s='X.X. ....', t='..x. ....', k='.... X...', v='.... X...', S='.... X...')); y = pose(norm(y), norm(rires_courts()), 1.15, -9); return master(reverbe(y[:int(2.9 * SR)], .25, 1.0), -14)
def criquets():
    a = eq(prise('3-162786', a=.1), ('bas', 1700), ('bas', 1500)); b = eq(prise('5-210540'), ('bas', 2000)); y = pose(norm(a), norm(b), 0, -13, .4); y = pose(y, fondu(norm(a[int(1.1 * SR):int(3.4 * SR)]), .2, .3), 1.3, -9, -.7); return master(reverbe(fondu(y[:int(4.6 * SR)], .3, 1.2), .2, 1.8), -21)
def fanfare():
    y, d = partition('_ff', 116, [(TROMPETTE, 104, 'F4:.33 F4:.33 F4:.34 F4+A4:1 F4+A4:.5 A4+C5:.5 C5+F5:2 Bb4+D5:.5 C5+F5:.5 D5+G5:1 F5+A5:1 G5+Bb5:1 A5+C6:5'), (CUIVRES, 96, 'r:1 F3+C4+F4:2 F3+C4+A4:2 G3+Bb3+D4+G4:2 G3+C4+E4+Bb4:2 A3+C4+F4+A4:5'), (COR, 90, 'r:1 C4:2 F4:2 G4:1 Bb4:1 C5:2 C5:5'), (CORDES, 88, 'r:5 D4+G4+Bb4:2 E4+G4+Bb4+C5:2 F4+A4+C5+F5:5'), (TUBA, 104, 'r:1 F2:2 F2:2 Bb1:2 C2:2 F1+F2:5'), (TIMBALE, 108, 'r:1 F2:1 r:3 G2:1 r:1 C2:.25 C2:.25 C2:.25 C2:.25 C2:.25 C2:.25 C2:.25 C2:.25 F2:4'), (CLOCHE, 80, 'r:9 F5+C6:4')], dict(s='xx X... X... X.xx xxXX X...', C='.. X... .... .... .... X...', k='.. X... .... X... .... X...'))
    f = 9 * 30 / 116; y = pose(norm(y), claps(3.8) * np.interp(np.arange(int(3.8 * SR)) / SR, [0, .5, 1.8, 3.8], [0, 1, 1, 0])[:, None], f, -9); y = pose(y, norm(ouais(2.1, 41)), f + .05, -11); y = pose(y, norm(prise('celebration-confetti')), f + .1, -15); y = pose(y, norm(prise('boom-hit-medium')), f, -9); return master(reverbe(y, .3, 1.8), -14)
def boing(): return master(reverbe(pose(norm(prise('spring-1')), norm(prise('move-spring')), 0, -6), .12, .8), -16)
def pouet(): return master(reverbe(norm(eq(prise('bicycle_horn-1'), ('bas', 250))), .15, .9), -16)
def scratch():
    r = np.random.default_rng(3); y = zero(1.1); t = np.arange(int(1.1 * SR)) / SR; pos = np.interp(t, [0, .13, .27, .36, .47, .56, .95], [0, .16, .0, .13, .02, .12, .75]) * 1.0; m = partition('_sc', 120, [(CUIVRES, 100, 'E4+G4+B4+D5:4'), (SLAP, 100, 'E2:.5 E3:.5 G2:.5 A2:.5 E2:2')], dict(k='X.X.X.X.', h='xxxxxxxx'))[0].mean(1); i = np.clip(pos * SR, 0, len(m) - 2); z = np.interp(i, np.arange(len(m)), m); v = np.abs(np.gradient(pos) * SR); z = z / (np.abs(z).max()) * np.minimum(1, v * .9); n = eq(bruit(1.1, 5), (1700, 14, 1.4), ('bas', 500), ('haut', 6500))[:len(t)] * np.minimum(1, v * .8)[:, None]; y = norm(np.stack([z, z], 1)); y = pose(y, norm(n), 0, -6); y *= np.interp(t, [0, .9, 1.05], [1, 1, 0])[:, None]; return master(reverbe(y, .08, .6), -16)
def animal(n, v=1., a=0, b=None, bas=200, salle_=.15, niv=-16, fin=.15): return master(reverbe(fondu(eq(prise(n, v, a, b), ('bas', bas)), .01, fin), salle_, 1.0), niv)
def bebe(): return animal('1-187207', 1, .35, 3.75, 250)
def ronfle():
    x = eq(prise('1-20545'), ('bas', 60), (900, 5, 2)); return master(reverbe(fondu(x[:int(4.8 * SR)], .02, .4), .12, .8), -16)
def meuh(): return animal('cow-1', .92, 0, None, 90, .2, -15)
def coq(): return animal('3-163288', 1, 1.95, 4.15, 300)
def mouton(): return master(reverbe(pose(norm(eq(prise('sheep-1'), ('bas', 250))), norm(eq(prise('sheep-2', .9), ('bas', 250))), 1.0, -5, .6), .15, 1), -16)
def chat(): return animal('5-214759-A', 1, 0, .85, 350, .12, -17)
def canard(): return animal('duck-2', 1, 0, 2.3, 300)
def loup(): return master(reverbe(fondu(eq(prise('wolf_howl-1', 1, .9), ('bas', 200)), .2, .8), .45, 2.4), -17)
def coeur():
    y = zero(4.8)
    for i in range(6):
        for k, (d, g) in enumerate(((0, 0), (.24, -3))): y = pose(y, sinus([(0, 92), (.1, 58), (.3, 46)], .34, 11, ((1, 1), (2, .35), (3, .12))), i * .78 + d, g - 4 + i * .6)
    y = pose(y, norm(partition('_co', 60, [(44, 60, 'D3+A3+Eb4:9')])[0])[:int(4.8 * SR)] * np.linspace(.15, .6, int(4.8 * SR))[:, None], 0, -13); return master(reverbe(fondu(y[:int(4.8 * SR)], .01, .3), .2, 1.2), -14)
def tadam(): # dun, dun, duuun
    y, _ = partition('_dd', 96, [(CUIVRES, 112, 'C3+G3+C4+Eb4:1 r:.4 C3+G3+C4+Eb4:1 r:.4 F#2+C3+F#3+C4+Eb4:5'), (CORDES, 104, 'C3+C4+Eb4+G4:1 r:.4 C3+C4+Eb4+G4:1 r:.4 F#3+C4+Eb4+A4:5'), (TUBA, 112, 'C2:1 r:.4 C2:1 r:.4 F#1:5'), (TIMBALE, 112, 'C2:1 r:.4 C2:1 r:.4 F#2:.25 F#2:.25 F#2:.25 F#2:.25 F#2:.25 F#2:.25 F#2:3'), (ORGUE, 80, 'C3+Eb3+G3+C4:1 r:.4 C3+Eb3+G3+C4:1 r:.4 F#2+C3+Eb3+A3+C4+F#4:5')]); y = pose(norm(y), norm(prise('boom-hit-medium')), .9, -9); return master(reverbe(y, .35, 2.2), -14)
def gong():
    y = norm(partition('_go', 60, [(CLOCHE, 60, 'D3:6')], dict(C='X...'), 48)[0]); g = sum(sinus(f, 5, d, ((1, 1),)) * a for f, a, d in ((61, 1, .7), (98, .8, .8), (147, .6, 1), (211, .5, 1.3), (268, .45, 1.6), (341, .35, 2), (457, .3, 2.6), (612, .2, 3.4), (803, .16, 4))); y = pose(norm(g), eq(y, ('haut', 5000)), 0, -10); y = pose(y, norm(prise('impact-deep-soft')), 0, -9); return master(reverbe(fondu(y[:5 * SR], .004, 2.5), .3, 2.4), -15)
def marteau():
    x = norm(prise('gavel-1', 1, .93, 1.6), -14); y = pose(zero(.1), x, 0); y = pose(y, x, .24, -1); y = pose(y, x, .62, 2); y = pose(y, norm(prise('impact-medium-soft')), .62, -8); return master(reverbe(y, .3, 1.3), -15)
def magie():
    y, _ = partition('_ma', 150, [(HARPE, 100, ' '.join(f'{n}{o}:.16' for o in (4, 5, 6) for n in 'C D E G A'.split()) + ' C7:2'), (CELESTA, 84, 'r:1.2 ' + ' '.join(f'{n}:.16' for n in 'C6 E6 G6 A6 C7 E7 G7'.split()) + ' C7+E7:2'), (CORDES, 60, 'r:1 C5+E5+G5+A5:4')]); y = pose(norm(y), norm(prise('shimmer-long-bright')), .3, -7); y = pose(y, norm(prise('shimmer-long-sparkle')), .8, -12); return master(reverbe(fondu(y[:int(3.2 * SR)], .01, 1.2), .4, 2), -17)
def compte(): # cinq bips qui montent, puis le départ
    y = zero(.1)
    for i in range(5): y = pose(y, norm(eclat(('A4', 'A4', 'A4', 'B4', 'C#5')[i], VIBRA, 100, 1, 1)), i * .8, -3); y = pose(y, norm(prise('time-clock', 1, 0, .14)), i * .8, -10); y = pose(y, sinus([(0, 110), (.2, 62)], .35, 10), i * .8, -9)
    y = pose(y, norm(eclat('A5+E6', VIBRA, 110, 1, 3)), 4, 0); y = pose(y, norm(partition('_cp', 120, [(CUIVRES, 96, 'A3+C#4+E4+A4:2')], dict(C='o', k='X'))[0]), 4, -5); return master(reverbe(y[:int(5.8 * SR)], .22, 1.2), -16)
def caisse():
    y = norm(prise('money-register')); y = pose(y, norm(prise('cash-1')), .02, -8); y = pose(y, norm(prise('money-coins-pour')), .5, -5); y = pose(y, norm(prise('money-coin-drop')), 1.1, -9, .4); return master(reverbe(y, .15, .9), -16)
def sifflet():
    def s(d): t = np.arange(int(d * SR)) / SR; f = 2850 + 110 * np.sign(np.sin(2 * np.pi * 38 * t)); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.7 + .3 * np.sin(2 * np.pi * 38 * t)); x = np.stack([y, y], 1) + eq(bruit(d, 7), (3000, 16, .8), ('bas', 1500))[:len(t)] * .35; return fondu(x, .01, .05)
    y = pose(zero(.1), s(.16), 0); y = pose(y, s(.16), .25); y = pose(y, s(.8), .5); return master(reverbe(eq(y, ('haut', 5200)), .3, 1.4), -21)
def confetti():
    y = norm(prise('celebration-popper')); y = pose(y, norm(prise('celebration-popper', .9)), .22, -3, .6); y = pose(y, norm(prise('celebration-popper', 1.1)), .36, -5, -.6); y = pose(y, norm(prise('celebration-confetti')), .1, -8); y = pose(y, norm(ouais(1.5, 51)), .15, -9); return master(reverbe(y, .25, 1.3), -16)
def violon():
    y, _ = partition('_vi', 66, [(VIOLON, 104, 'E5:1.5 D5:.5 C5:1 B4:1 A4:1 C5:.5 B4:.5 A4:3'), (PIANO, 62, 'A2:.5 E3:.5 C4:.5 E3:.5 F2:.5 C3:.5 A3:.5 C3:.5 D3:.5 A3:.5 E2:.5 B3:.5 A2+E3+C4:3'), (CORDES, 50, 'A3+C4+E4:2 F3+A3+C4:2 D3+F3+A3:1 E3+G#3+B3:1 A3+C4+E4:3')]); return master(reverbe(y[:int(8.6 * SR)], .45, 2.2), -16)
def slow():
    y, _ = partition('_sl', 76, [(SAX, 108, 'E5:.5 F#5:.5 G5:1 B5:.75 A5:.25 G5:.5 F#5:.5 E5:1.5 D5:.5 E5:.5 B4:3.5'), (EPIANO, 84, 'E3+G3+B3+D4:4 C3+E3+G3+B3:2 D3+F#3+A3+C4:1 B2+D#3+A3:1 E3+G3+B3+F#4:3'), (BASSE, 100, 'E2:3 B2:1 C2:2 D2:1 B1:1 E2:3'), (CORDES, 52, 'B4+G5:4 G4+E5:2 A4+F#5:2 G4+B4+E5:3')], dict(k='X..x ..x. X..x x... X...', i='.... x... .... x... ....', r='x.x. x.x. x.x. x.x. x...')); return master(reverbe(y[:int(6.2 * SR)], .35, 1.8), -16)
def western():
    y, _ = partition('_we', 104, [(SIFFLET, 100, 'r:1 A5:.5 D6:.5 A5:.5 D6:.5 A5:3 F5:1 G5:1 D5:4'), (CLAIRE, 96, 'D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 F2+F3:2 C3+G3:2 D3+A3+D4:3'), (CHOEUR, 84, 'r:4 r:2 D4+A4:1 r:1 D4+F4+A4:3'), (NYLON, 90, 'r:4 F3+A3+C4:.5 F3+A3+C4:.5 F3+A3+C4:1 C3+E3+G3:.5 C3+E3+G3:.5 C3+E3+G3:1 D3+A3+D4:3'), (CLOCHE, 76, 'D4:4 r:4 D4:3')], dict(q='x.xx x.xx x.xx x.xx', k='X... .... X... .... X...'), 0); y = pose(norm(y), norm(prise('whip-1')) if glob.glob(SRC + '/oga/opengameart_whip-1.mp3') else zero(.1), .05, -10); return master(reverbe(y[:int(7.4 * SR)], .4, 2.2), -16)
def corrida():
    y, _ = partition('_cr', 126, [(TROMPETTE, 108, 'E5:.5 E5:.25 E5:.25 E5:.5 F5:.5 G5:.5 F5:.5 E5:1 D5:.5 E5:.25 D5:.25 C5:.5 D5:.5 E5:3'), (TROMPETTE, 88, 'C5:.5 C5:.25 C5:.25 C5:.5 D5:.5 E5:.5 D5:.5 C5:1 B4:.5 C5:.25 B4:.25 A4:.5 B4:.5 G#4:3'), (NYLON, 92, 'E3+B3+E4+G#4:.5 r:.5 E3+B3+E4+G#4:.25 E3+B3+E4+G#4:.25 E3+B3+E4+G#4:.5 F3+C4+F4+A4:1 E3+B3+E4+G#4:1 G3+D4+G4+B4:1 F3+C4+F4+A4:1 E3+B3+E4+G#4:3'), (TUBA, 92, 'E2:1 E2:1 F2:1 E2:1 G2:1 F2:1 E2:3')], dict(a='xxxx xxxx xxxx X...', s='X.xx X... X.xx X...', C='.... .... .... X...', c='.... .... .... ....')); y = pose(norm(y), norm(foule(26, .9, 61, [(0, .9), (.4, 1.2), (1, .95)], [(0, 'o'), (.35, 'e'), (1, 'e')], .03, ((120, 180), (210, 320)))), 1.55, -4); return master(reverbe(y[:int(4 * SR)], .28, 1.5), -15)
def cirque():
    y, _ = partition('_ci', 168, [(TROMPETTE, 92, 'C5:.5 B4:.5 C5:.5 C#5:.5 D5:1 G4:1 E5:.5 D#5:.5 E5:.5 F5:.5 G5:1 r:1 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 E5:.5 F5:.5 B4:.5 C5:1 E5+G5:1 C5+E5+C6:2'), (TUBA, 104, 'C3:1 G2:1 B2:1 G2:1 C3:1 G2:1 C3:1 G2:1 F2:1 C3:1 G2:1 B2:1 C3:1 G2:1 C2:2'), (CUIVRES, 84, R('r:1 E4+G4:1', 1) + ' r:1 F4+G4:1 r:1 E4+G4:1 r:1 E4+G4:1 r:1 F4+A4:1 r:1 F4+G4:1 r:1 E4+G4:1 E4+G4+C5:2'), (PICCOLO, 72, 'r:12 G6:.25 A6:.25 G6:.25 A6:.25 G6:.5 r:.5 C7:2')], dict(k='x... x... x... x... x... x... x... X...', s='..x. ..x. ..x. ..x. ..x. ..x. xxxx X...', C='X... .... .... .... .... .... .... X...')); return master(reverbe(y[:int(4.4 * SR)], .22, 1.1), -15)
# ---------- les musiques qui tournent en boucle
def boucle(nom, bpm, mesures, pistes, bat, niveau, kit=0, swing=0, dose=.18, duree=1.2, plus=None):
    for i, p in enumerate(pistes):
        l = JIN.lire(p[2])[1]
        if abs(l - mesures * 8) > .02: print(nom, 'piste', i, 'dure', l, 'croches au lieu de', mesures * 8, file=sys.stderr)
    y, _ = partition(nom, bpm, pistes, bat, kit, swing, boucle=mesures * 8); L = mesures * 8 * 30 / bpm; y = norm(y, -16)
    if plus: 
        for x, t, g, p in plus(L): i = int(t * SR); k = (np.arange(len(x)) + i) % len(y); np.add.at(y, k, x * db(g) * np.array([min(1, 1 - p), min(1, 1 + p)]))
    return master(reverbe(y, dose, duree, boucle=True), niveau, boucle=True, fen=2.)
def accueil(): # le générique : disco-funk, avec le motif du jeu (fa, la, do)
    basse = ' '.join(f'{a}2:.5 {a}3:.5 {a}2:.5 {a}3:.5 {a}2:.5 {a}3:.5 {b}2:.5 {b}3:.5 {a}2:.5 {a}3:.5 {a}2:.5 {a}3:.5 {a}2:.5 {b}3:.5 {b}2:.25 {b}2:.25 {b}3:.5' for a, b in (('F', 'F'), ('A', 'A'), ('Bb', 'Bb'), ('C', 'E'), ('D', 'D'), ('Bb', 'A'), ('G', 'G'), ('C', 'E'), ('Bb', 'Bb'), ('C', 'C'), ('A', 'A'), ('D', 'D'), ('G', 'G'), ('C', 'C'), ('F', 'A'), ('C', 'E'))).replace('Bb3', 'Bb2')
    A = ('F4+A4+C5', 'E4+A4+C5', 'F4+Bb4+D5', 'E4+G4+C5', 'F4+A4+D5', 'F4+Bb4+D5', 'F4+Bb4+D5', 'E4+Bb4+C5', 'F4+Bb4+D5', 'E4+G4+C5', 'E4+G4+C5', 'F4+A4+D5', 'D4+G4+Bb4', 'E4+G4+C5', 'F4+A4+C5', 'E4+Bb4+C5')
    gui = ' '.join(f'r:1 {a}:.3 r:.2 {a}:.3 r:.2 r:1 {a}:.4 r:.6 r:.5 {a}:.3 r:.2 {a}:.3 r:.2 {a}:.4 r:.6 r:.5 {a}:.3 r:.2 {a}:.3 r:.2' for a in A)
    def cale(s, n):  # ajuste une ligne à n croches
        out, t = [], 0
        for x in s.replace('|', ' ').split():
            a, d = x.split(':'); d = min(float(d), n - t)
            if d > 0: out.append(f'{a}:{d}'); t += d
        return ' '.join(out)
    M = ['F5:.75 r:.25 F5:.5 A5:1 C6:1 r:.5 A5:.5 C6:.5 D6:.5 C6:2.5', 'r:8', 'D6:.75 r:.25 D6:.5 C6:1 Bb5:1 r:.5 G5:.5 Bb5:.5 C6:.5 D6:2.5', 'r:8', 'F6:.75 r:.25 E6:.5 D6:1 A5:1 r:.5 F5:.5 A5:.5 D6:.5 A5:2.5', 'r:2 D5:.5 F5:.5 Bb5:.5 D6:.5 F6:1.5 D6:.5 C6:1 Bb5:1', 'Bb5:1 A5:1 G5:1 F5:1 G5:3 r:1', 'r:4 C6:.5 D6:.5 E6:.5 G6:.5 C6:1 r:1',
         'D6:1.5 C6:.5 Bb5:1 C6:1 D6:2 F6:2', 'E6:1.5 D6:.5 C6:1 D6:1 E6:2 G6:2', 'E6:1.5 D6:.5 C6:1 B5:1 C6:2 A5:2', 'D6:1.5 C6:.5 A5:1 C6:1 D6:3 r:1', 'Bb5:1.5 A5:.5 G5:1 A5:1 Bb5:2 D6:2', 'C6:1 Bb5:.5 C6:.5 E6:1 C6:1 G6:3 r:1', 'F5:.75 r:.25 F5:.5 A5:1 C6:1 r:.5 F6:.5 E6:.5 F6:.5 C6:2.5', 'r:4 C6:.5 Bb5:.5 A5:.5 G5:.5 E5:1 G5:1']
    M = ' '.join(cale(m, 8) for m in M); rep = ['r:8', 'A4+C5+E5:.5 r:1 A4+C5+E5:.5 r:1 C5+E5+A5:1.5 r:3.5', 'r:8', 'G4+C5+E5:.5 r:1 G4+C5+E5:.5 r:1 C5+E5+G5:1.5 r:3.5', 'r:8', 'r:8', 'F4+Bb4+D5:3 r:5', 'E4+Bb4+C5:.5 r:.5 E4+Bb4+C5:.5 r:.5 G4+C5+E5:2 r:4'] + ['F4+Bb4+D5:1 r:7', 'G4+C5+E5:1 r:7', 'E4+G4+C5:1 r:7', 'F4+A4+D5:1 r:3 A4+D5+F5:.5 r:1 A4+D5+F5:.5 r:2', 'D4+G4+Bb4:1 r:7', 'E4+G4+C5:1 r:3 G4+C5+E5:.5 r:1 G4+C5+E5:.5 r:2', 'F4+A4+C5:1 r:7', 'E4+Bb4+C5:.5 r:.5 E4+Bb4+C5:.5 r:.5 G4+C5+E5:.5 r:.5 Bb4+E5+G5:2 r:3']
    cor = ' '.join(f'{a}:7.8 r:.2' for a in ('A4+C5+F5', 'A4+C5+E5', 'Bb4+D5+F5', 'G4+C5+E5', 'A4+D5+F5', 'Bb4+D5+F5', 'Bb4+D5+G5', 'Bb4+C5+E5', 'D5+F5+Bb5', 'C5+E5+G5', 'C5+E5+A5', 'D5+F5+A5', 'Bb4+D5+G5', 'C5+E5+G5', 'A4+C5+F5', 'Bb4+C5+E5'))
    pno = ' '.join(f'{a}:.5 r:1 {a}:.5 r:1 {a}:.5 r:.5 r:1 {a}:.5 r:.5 {a}:.5 r:1.5' for a in A)
    b16 = lambda a, b=None: ' '.join(([a] * 7 + [b or a]) * 2)
    bat = dict(k=b16('X... X... X... X...', 'X... X... X..x X.X.'), c=b16('.... X... .... X...'), s=b16('.... x..o .o.. x...', '.... x..o xxxx xxXX'), h=b16('x.ox x.ox x.ox x.ox'), o=b16('..x. ..x. ..x. ..x.', '..x. ..x. .... ....'), m=b16('x.xx x.xx x.xx x.xx'), C='x... .... .... .... ' + '.... .... .... .... ' * 7 + 'x... .... .... ....', b=b16('..x. .x.. x.x. ....'))
    return boucle('_ac', 122, 16, [(BASSE, 108, basse), (CLAIRE, 80, gui), (TROMPETTE, 88, M), (SAX, 66, M), (CUIVRES, 88, ' '.join(rep)), (CORDES, 66, cor), (PIANO, 74, pno), (GLOCK, 46, M)], bat, -18, dose=.14)
def reflexion(): # on réfléchit : pas feutrés, marimba et vibraphone, sans jamais prendre la place de la voix
    A = [('A', 'A3+C4+E4+G4', 'A4 C5 E5 C5 G5 E5 C5 E5'), ('F', 'A3+C4+E4+F4', 'A4 C5 F5 C5 E5 C5 A4 C5'), ('D', 'A3+C4+D4+F4', 'A4 D5 F5 D5 E5 D5 A4 D5'), ('E', 'G#3+B3+D4+E4', 'G#4 B4 E5 B4 D5 B4 G#4 B4'), ('A', 'A3+C4+E4+G4', 'A4 C5 E5 C5 B5 G5 E5 C5'), ('C', 'G3+C4+E4+B4', 'G4 C5 E5 C5 G5 E5 D5 C5'), ('F', 'A3+C4+E4+G4', 'A4 C5 F5 C5 G5 F5 C5 A4'), ('E', 'G#3+B3+D4+F4', 'G#4 B4 D5 F5 E5 D5 B4 G#4')] * 2
    mar = ' '.join(' '.join(f'{n}:.5 r:.5' for n in a[2].split()) for a in A); q = dict(A='E', F='C', D='A', E='B', C='G'); bas = ' '.join(f'{a[0]}2:1.5 r:.5 {a[0]}2:.5 r:.5 {q[a[0]]}2:1 r:1 {a[0]}2:1.5 r:1.5' for a in A)
    vib = ['E5:3 D5:1 C5:4', 'r:4 A4:1 C5:1 F5:2', 'E5:3 F5:1 D5:4', 'r:4 B4:1 D5:1 E5:2', 'G5:3 E5:1 B5:4', 'r:2 G5:1 E5:1 D5:4', 'C5:3 E5:1 G5:4', 'F5:2 E5:2 D5:2 B4:2'] ; mel = ' '.join(['r:64'] + vib)
    bat = dict(i=R('.... x... .... x...', 16), r=R('x..x x..x x..x x..x', 16), a=R('..o. ..o. ..o. ..o.', 16), l=R('.... .... .... ..o.', 16), k=R('o... .... o... ....', 16))
    return boucle('_re', 104, 16, [(MARIMBA, 74, mar), (CONTREB, 98, bas), (VIBRA, 78, mel), (EPIANO, 54, ' '.join(f'r:1 {a[1]}:2.5 r:1.5 {a[1]}:1.5 r:1.5' for a in A)), (PIZZ, 62, ' '.join(f'r:2 {a[1].split("+")[2]}:.5 r:1.5 {a[1].split("+")[1]}:.5 r:3.5' for a in A)), (CORDES, 38, ' '.join(f'{a[1]}:8' for a in A))], bat, -23, kit=40, swing=.35, dose=.22, duree=1.5)
def rafale():
    A = ['D', 'D', 'Bb', 'C'] * 2 + ['G', 'G', 'A', 'A', 'Bb', 'C', 'D', 'A']; T_ = dict(D='D4+F4+A4', Bb='D4+F4+Bb4', C='E4+G4+C5', G='D4+G4+Bb4', A='C#4+E4+A4'); H_ = dict(D='D5 F5 A5 F5', Bb='D5 F5 Bb5 F5', C='E5 G5 C6 G5', G='D5 G5 Bb5 G5', A='C#5 E5 A5 E5')
    bas = ' '.join(R(f'{a}2:.5 {a}2:.25 {a}2:.25 {a}{2 if a in ("Bb", "A", "G") else 3}:.5 {a}2:.5', 4) for a in A); ost = ' '.join(' '.join(f'{n}:.5' for n in (H_[a].split() * 4)) for a in A); mot = ['D5:1 r:.5 D5:.5 F5:1 A5:1 r:.5 F5:.5 A5:.5 D6:2.5', 'r:8', 'D6:1 r:.5 C6:.5 Bb5:1 F5:1 r:.5 Bb5:.5 D6:.5 F6:2.5', 'E6:1.5 D6:.5 C6:2 G5:4'] ; mel = ' '.join(['r:64'] + mot + ['Bb5:2 A5:1 G5:1 D6:4', 'C6:2 Bb5:1 C6:1 E6:4', 'D6:1 r:.5 D6:.5 F6:1 A6:1 D6:4', 'C#6:2 E6:2 A5:4'])
    cu = ' '.join(f'{T_[a]}:.5 r:2.5 {T_[a]}:.5 r:.5 {T_[a]}:.5 r:3.5' for a in A); bat = dict(k=R('X..x ..x. X.x. ..x.', 16), s=R('.o.. X..o .o.. X.oo', 15) + ' xxxx xxxx XXXX XXXX', h=R('x.x. x.x. x.x. x.x.', 16), W=R('x..x ..x. x..x ..x.', 16), C='x... .... .... .... ' + '.... .... .... .... ' * 7 + 'x...', T=R('.... .... .... ....', 7) + ' .... .... ..x. x.xx')
    return boucle('_ra', 142, 16, [(SYNTHB, 98, bas), (CORDES, 72, ost), (PIZZ, 78, ost), (CUIVRES, 84, cu), (TROMPETTE, 74, mel), (TIMBALE, 84, ' '.join(f'{a}2:1 r:6 {a}2:.5 {a}2:.5' for a in A)), (XYLO, 58, mel)], bat, -19, dose=.13)
def suspense(): # avant de dévoiler le classement
    A = [('D', 'D4+F4+A4', 'D3+A3'), ('Bb', 'D4+F4+Bb4', 'Bb2+F3'), ('G', 'D4+G4+Bb4', 'G2+D3'), ('A', 'C#4+E4+A4', 'A2+E3'), ('D', 'D4+F4+A4', 'D3+A3'), ('Eb', 'Eb4+G4+Bb4', 'Eb3+Bb3'), ('E', 'D4+E4+G#4+B4', 'E3+B3'), ('A', 'C#4+E4+G4+A4', 'A2+E3')]
    piz = ' '.join(' '.join(f'{n}:.5 r:.5' for n in (a[1].split('+')[:3] + [a[1].split('+')[1]]) * 2) for a in A)
    return boucle('_su', 92, 8, [(44, 74, ' '.join(f'{a[1]}:8' for a in A)), (PIZZ, 74, piz), (CONTREB, 100, ' '.join(f'{a[0]}2:2 r:2 {a[0]}2:1 r:3' for a in A)), (CHOEUR, 56, ' '.join(f'{a[1]}:7.5 r:.5' for a in A)), (HARPE, 66, ' '.join(f'r:6 {a[1].split("+")[0].replace("4", "5")}:.5 {a[1].split("+")[1].replace("4", "5")}:1.5' for a in A)), (TIMBALE, 84, ' '.join(f'{a[0]}2:1 r:7' for a in A)), (COR, 58, 'r:32 A4:4 F4:4 G4:4 Eb4:4 E4:6 D4:2 C#4:8')], dict(k=R('X..x .... x..x ....', 8), W=R('o... o... o... o...', 8), Q=R('.... ..o. .... ..o.', 8)), -21, dose=.3, duree=2.2)
def finale(): # la fête des vainqueurs : le générique en plus grand
    Ch = ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D']; T_ = {'G': 'G4+B4+D5', 'D': 'F#4+A4+D5', 'Em': 'G4+B4+E5', 'C': 'G4+C5+E5'}; B = dict(G='G', D='D', Em='E', C='C')
    M = ['G5:.75 r:.25 G5:.5 B5:1 D6:1 r:.5 B5:.5 D6:.5 E6:.5 D6:2.5', 'A5:.75 r:.25 A5:.5 D6:1 F#6:1 r:.5 D6:.5 F#6:.5 G6:.5 F#6:2.5', 'G6:1.5 F#6:.5 E6:1 D6:1 E6:2 B5:2', 'E6:1.5 D6:.5 C6:1 B5:1 C6:2 E6:2', 'D6:.75 r:.25 D6:.5 B5:1 G5:1 r:.5 B5:.5 D6:.5 G6:3', 'F#6:1.5 E6:.5 D6:1 A5:1 D6:4', 'C6:1 D6:1 E6:1 G6:1 E6:2 D6:1 C6:1', 'D6:2 F#6:2 A6:3 r:1']; mel = ' '.join(M)
    bas = ' '.join(f'{B[c]}2:.5 {B[c]}3:.5 ' * 8 for c in Ch); bat = dict(k=R('X... X... X... X...', 8), c=R('.... X... .... X...', 8), s=R('.... x... .... x...', 7) + ' xxxx xxxx XXXX XXXX', o=R('..x. ..x. ..x. ..x.', 8), h=R('x.xx x.xx x.xx x.xx', 8), m=R('x.xx x.xx x.xx x.xx', 8), C='X...' + ' ....' * 15 + ' X...')
    def fete(L): c = claps(4); return [(fondu(c, .8, .9), i * 3.0, -13, 0) for i in range(int(L / 3))]
    return boucle('_fi', 128, 8, [(BASSE, 106, bas), (CUIVRES, 92, ' '.join(f'{T_[c]}:1 r:.5 {T_[c]}:.5 r:1 {T_[c]}:1 r:1 {T_[c]}:1 r:2' for c in Ch)), (TROMPETTE, 94, mel), (CORDES, 78, ' '.join(f'{T_[c]}:8' for c in Ch)), (PIANO, 84, ' '.join(f'{T_[c]}:.5 r:.5 ' * 8 for c in Ch)), (CLAIRE, 72, ' '.join(R(f'r:.5 {T_[c]}:.3 r:.2', 8) for c in Ch)), (GLOCK, 58, mel)], bat, -18, dose=.18, plus=fete)
def jingle(): # l'ouverture du plateau : le générique lance la soirée
    y, d = partition('_jg', 122, [(TROMPETTE, 104, 'F5:.75 r:.25 F5:.5 A5:1 C6:1 r:.5 A5:.5 C6:.5 D6:.5 C6:2.5 D6:.75 r:.25 D6:.5 C6:1 Bb5:1 r:.5 G5:.5 Bb5:.5 C6:.5 D6:1.5 E6:1 F5+A5+C6+F6:5'), (CUIVRES, 96, 'F4+A4+C5:.75 r:.75 F4+A4+C5:1 r:1.5 F4+A4+C5:.5 r:.5 F4+A4+C5+F5:3 F4+Bb4+D5:.75 r:.75 F4+Bb4+D5:1 r:1.5 E4+G4+C5:.5 r:.5 E4+G4+C5+E5:3 F4+A4+C5+F5:5'), (CORDES, 86, 'C5+F5:8 D5+F5:4 C5+E5:4 A4+C5+F5+A5:5'), (BASSE, 110, 'F2:.5 F3:.5 ' * 8 + 'Bb1:.5 Bb2:.5 ' * 4 + 'C2:.5 C3:.5 ' * 4 + 'F2:5'), (GLOCK, 66, 'F6:1 F6:.5 A6:1 C7:1 r:4.5 D7:1 D7:.5 C7:1 Bb6:1 r:4.5 C7+F7:4'), (TIMBALE, 100, 'F2:1 r:13 C2:.25 C2:.25 C2:.25 C2:.25 C2:.5 C2:.5 F2:4')], dict(k='X... X... X... X... X... X... X... X... X...', c='.... X... .... X... .... X... .... X...', s='.... x..o .o.. x... .... x... xxxx XXXX X...', o='..x. ..x. ..x. ..x. ..x. ..x.', h='x.xx x.xx x.xx x.xx x.xx x.xx', C='X... .... .... .... x... .... .... .... X...'))
    r = norm(prise('riser-1s-soft')); t = 1.05; y = pose(r * db(-9), norm(y), t, 0); y = pose(y, norm(prise('boom-hit-medium')), t, -9); f = t + 16 * 30 / 122; y = pose(y, norm(prise('boom-hit-soft')), f, -7); y = pose(y, claps(4) * np.interp(np.arange(4 * SR) / SR, [0, .4, 1.6, 4], [0, 1, .9, 0])[:, None], f, -8); y = pose(y, norm(ouais(2, 71)), f + .1, -11); y = pose(y, norm(prise('shimmer-long-bright')), f, -14); return master(reverbe(y, .25, 1.6), -14)
# ---------- le mode apéro et le jeu de plateau
def verre(f, dur=1.3, g=1.): # un verre à pied : quelques modes inharmoniques qui s'éteignent
    t = np.arange(int(dur * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-d * t) for k, a, d in ((1, 1, 4.2), (1.004, .5, 4.6), (2.32, .55, 6.5), (4.25, .3, 10), (6.63, .16, 15), (9.38, .08, 24)))
    c = bruit(.012, int(f))[:, 0] * np.exp(-np.arange(int(.012 * SR)) / SR * 420); y[:len(c)] += c * 1.6; return y * g
def tchin(): # deux verres qui trinquent
    y = zero(1.6); y = pose(y, verre(1480), 0, -3, -.35); y = pose(y, verre(1865), .012, -5, .35); y = pose(y, verre(1495, .9), .085, -13, -.2); return master(reverbe(y, .16, 1.1), -20, fen=.12)
def des(): # le dé roule et s'arrête
    r = np.random.default_rng(4); y = zero(1.15); t = 0.; pas = .045
    while t < .95:
        d = .05; n = np.arange(int(d * SR)) / SR; f = r.uniform(620, 980); x = (np.sin(2 * np.pi * f * n) * .7 + np.sin(2 * np.pi * f * 2.7 * n) * .35 + bruit(d, int(t * 1e4) + 1)[:, 0][:len(n)] * .7) * np.exp(-n * 95); y = pose(y, x, t, -1 - 9 * t, r.uniform(-.5, .5)); t += pas * r.uniform(.75, 1.25); pas *= 1.16
    return master(reverbe(y, .1, .5), -20, fen=.12)
def hop(): # le pion saute d'une case
    n = np.arange(int(.13 * SR)) / SR; f = np.interp(n, [0, .05, .13], [420, 700, 780]); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-n * 26) + .25 * np.sin(4 * np.pi * np.cumsum(f) / SR) * np.exp(-n * 40); return master(fondu(pose(zero(.2), x, 0, 0), .002, .05), -23, fen=.05)
SONS = {f.__name__: f for f in (tchin, des, hop, applaudissements, hourra, oooh, choc, huees, rires, rythme, juste, faux, points, revele, temps, tictac, roulement, bip, depart, tap, connexion, souffle, bravo, trombone, badoumtss, criquets, fanfare, boing, pouet, scratch, bebe, ronfle, coq, mouton, chat, canard, loup, coeur, tadam, gong, marteau, magie, compte, caisse, sifflet, confetti, violon, slow, western, corrida, cirque, jingle)}
SONS['buzz-vache'] = meuh; BOUCLES = {'musique-accueil': accueil, 'musique-reflexion': reflexion, 'musique-rafale': rafale, 'musique-suspense': suspense, 'musique-finale': finale, 'tictac': tictac}
def fabrique(n):
    b = n in BOUCLES; x = (BOUCLES if b else SONS)[n]()
    if not b:  # coupe le silence de fin
        a = np.abs(x).max(1); k = np.nonzero(a > .004)[0]; x = fondu(x[:k[-1] + 1], .001, .06)
    return n, round(S.ecrire(x, f'{SORTIE}/{n}.mp3', '112k' if n.startswith('musique') else '96k', boucle=b), 3), round(fort(x), 1), round(len(x) / SR, 4)
if __name__ == '__main__':
    with ProcessPoolExecutor(8) as p:
        for r in p.map(fabrique, sys.argv[1:] or [*{**SONS, **BOUCLES}]): print(*r, flush=True)
