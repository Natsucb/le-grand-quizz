"""Modèle le mobilier du plateau : python3 tools/blender/plateau.py [nom…]. Écrit modeles/p-<nom>.bin, posés par js/studio.js et js/studio-salle.js.
La couleur « eq » est remplacée dans le jeu par celle de l'équipe."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
OR, NUIT, IVOIRE, AMP, ENCRE = '#E9A83A', '#3A1B2E', '#FFF0D2', '#FFE9B0', '#2B1522'
def sec(y, l, p, r, z=.6, n=7): return [(x, y, z + w) for x, w in arrondi(l, p, r, n)]
def ampoules(pts, z, r, y0=0, n=12): 
    for x, y in pts: bille(r, AMP, 'lum', n=n, d=(x, y + y0, z), e=(1, 1, .8))
JONC = lambda e, a, r=.03: [(e + r * math.cos(t), a + r * math.sin(t)) for t in [2 * pi * i / 8 for i in range(8)]]

def pupitre():   # le devant à z = 1,1 ; l'afficheur à volets se pose à (0 ; 0,79 ; 1,105)
    # un galet laqué à la couleur de l'équipe, cannelé sur les côtés, posé sur un pied crème et coiffé d'un plateau crème
    loft([sec(*s) for s in ((.02, 2.2, .86, .3, .5), (.05, 2.26, .92, .32, .5), (.17, 2.26, .92, .32, .5), (.2, 2.2, .86, .3, .5))], ENCRE)
    loft([sec(*s) for s in ((.2, 2.34, .98, .36, .54), (.24, 2.42, 1.06, .4, .54), (1.4, 2.42, 1.06, .4, .54), (1.46, 2.34, .98, .36, .54))], 'eq')
    cadre(2.0, 1.14, .16, [(-.03, -.12), (-.03, .03), (.02, .085), (.12, .1), (.2, .07), (.23, -.02), (.22, -.12)], 'eq', 'laque', d=(0, .79, 1.05))
    loft([sec(*s) for s in ((1.46, 2.52, 1.14, .42, .55), (1.49, 2.6, 1.22, .46, .55), (1.56, 2.6, 1.22, .46, .55), (1.6, 2.52, 1.14, .42, .55))], IVOIRE)
    for s in (-1, 1):   # les cannelures des flancs
        for k in range(5): tube([(s * 1.225, .34, .24 + k * .15), (s * 1.225, 1.36, .24 + k * .15)], .045, 'eq', 'laque', m=8)
    tour([(.405, 1.6), (.43, 1.615), (.43, 1.68), (.39, 1.715), (.3, 1.72), (.285, 1.7)], ENCRE, 'laque', n=36, d=(.72, 0, .66))
    tube(courbe([(-.86, 1.6, .72), (-.86, 1.86, .7), (-.8, 2.0, .62)], 10), .02, ENCRE, 'mat', m=7); tour([(.09, 1.6), (.09, 1.63), (.07, 1.65), (.02, 1.655)], ENCRE, 'laque', n=16, d=(-.86, 0, .72)); bille((.062, .075, .062), 'eq', 'doux', n=14, d=(-.785, 2.06, .59))
    ecrire('p-pupitre', sol=0)
def dome():   # le champignon du buzzer, son ressort à y = 0
    r = .285; tour([(r, 0), (r, .06)] + [(r * math.cos(a), .06 + .24 * math.sin(a)) for a in [.15 + i * (pi / 2 - .17) / 8 for i in range(9)]] + [(0, .3)], '#FFFFFF', 'brillant', n=36); ecrire('p-dome', portee=.3)
def socle():   # deux disques peints, l'un crème, l'autre à la couleur de l'équipe
    tour([(1.76, 0), (1.8, .02), (1.8, .1), (1.77, .125), (.01, .13)], IVOIRE, 'laque', n=72)
    tour([(1.6, .12), (1.62, .14), (1.62, .2), (1.59, .225), (.01, .23)], 'eq', 'laque', n=72)
    ecrire('p-socle', sol=0)
def colonne():   # la colonne du podium : le dessus à y = 0, l'afficheur à (0 ; -0,82 ; 1,165)
    s = lambda y, e, r=.34: [(x, y, w) for x, w in arrondi(2.42 + e, 2.3 + e, r, 7)]
    loft([s(-7, 0), s(-.1, 0)], 'eq'); loft([s(-.16, .02), s(-.13, .12, .38), s(-.04, .12, .38), s(0, .04)], IVOIRE)
    cadre(1.98, 1.12, .16, [(-.03, -.1), (-.03, .03), (.02, .075), (.1, .08), (.16, .03), (.17, -.08)], 'eq', 'laque', d=(0, -.82, 1.12))
    for y in (-3.02, -3.28, -3.54): loft([s(y - .05, .0), s(y - .04, .035), s(y + .04, .035), s(y + .05, .0)], IVOIRE)
    ecrire('p-colonne')
def lyre():   # un projecteur asservi : il éclaire vers le bas ; « tete » pivote
    def tete():
        tour([(0, .5), (.2, .5), (.27, .45), (.3, .36), (.3, .16), (.325, .15), (.325, .11), (.3, .1), (.3, .02), (.325, .01), (.325, -.03), (.3, -.04), (.32, -.2), (.37, -.34), (.38, -.42), (.33, -.42), (.31, -.36), (.0, -.36)], ENCRE, 'laque', n=20); anneau(.355, .035, OR, 'or', n=24, m=8, d=(0, -.42, 0))
        for k in range(4): boite(.2, .025, .02, '#1A0C14', 'mat', b=.008, seg=1, d=(0, .22 + k * .06, .3))
    groupe('tete', tete)
    for s in (-1, 1): boite(.09, .62, .24, '#4A2A3C', 'laque', b=.04, seg=2, d=(s * .43, .24, 0)); cylindre(.13, .06, OR, 'or', n=16, b=.02, d=(s * .49, 0, 0), t=(0, 0, 90))
    boite(.96, .2, .34, '#4A2A3C', 'laque', b=.07, d=(0, .62, 0)); cylindre(.24, .22, ENCRE, 'laque', n=18, d=(0, .8, 0)); ecrire('p-lyre', portee=.5)
def pylone():   # les grands montants lumineux : le pied, le chapeau, et le fût d'une unité de haut que le jeu étire
    def pied(): boite(1.0, .5, .9, NUIT, 'laque', b=.1, d=(0, .25, 0)); boite(.86, .16, .76, OR, 'or', b=.05, d=(0, .56, 0)); boite(.72, .3, .62, NUIT, 'laque', b=.08, d=(0, .74, 0))
    def haut(): boite(.72, .3, .62, NUIT, 'laque', b=.08, d=(0, -.15, 0)); boite(.88, .14, .78, OR, 'or', b=.05, d=(0, .05, 0)); boite(.66, .3, .56, NUIT, 'laque', b=.08, d=(0, .24, 0)); bille(.27, AMP, 'lum', n=18, d=(0, .58, 0)); tour([(.17, 0), (.2, .02), (.17, .05)], OR, 'or', n=20, d=(0, .36, 0))
    def fut():
        for s in (-1, 1): boite(.13, 1, .42, '#2A1F6B', 'laque', b=.03, seg=2, d=(s * .27, .5, 0)); boite(.03, 1, .03, OR, 'or', b=.01, seg=1, d=(s * .2, .5, .215))
        boite(.5, 1, .1, '#150E3A', 'mat', b=.01, seg=1, d=(0, .5, -.16))
    groupe('pied', pied); groupe('haut', haut); groupe('fut', fut); ecrire('p-pylone')
def rampe():   # une lampe de rampe, au bord de la scène
    tour([(0, .0), (.2, .0), (.21, .03), (.17, .07), (.0, .08)], NUIT, 'laque', n=16); tour([(.19 * math.cos(a), .06 + .2 * math.sin(a)) for a in [i * pi / 2 / 6 for i in range(7)]], OR, 'or', n=18, d=(0, 0, .03), e=(1, 1, .8)); bille((.13, .1, .05), AMP, 'lum', n=12, d=(0, .12, -.13)); ecrire('p-rampe', portee=.3)
def ecran():   # l'encadrement du grand écran, 21 × 10,4 : une grosse moulure crème aux coins ronds, comme un vieux poste de télé
    l, h = 21, 10.4
    cadre(l - 2 * .02, h - 2 * .02, 1.05, [(-.0, -.3), (0, .3), (.03, .42), (.1, .5), (.34, .5), (.43, .42), (.46, .3), (.46, -.5)], IVOIRE, 'laque', n=12)
    cadre(l - .04, h - .04, 1.05, [(-.07, -.2), (-.07, .2), (0, .26), (.02, .1)], ENCRE, 'laque', n=12)
    for sx in (-1, 1):   # l'écran ne dépasse pas des coins ronds
        for sy in (-1, 1):
            r = 1.05; x, y = sx * (l / 2 - .02), sy * (h / 2 - .02); c = [(x, y)] + [(x - sx * r + sx * r * math.cos(a), y - sy * r + sy * r * math.sin(a)) for a in [i * pi / 2 / 12 for i in range(13)]]
            plaque(c if sx * sy > 0 else c[::-1], .1, IVOIRE, 'laque', biseau=.002, seg=1, d=(0, 0, .12))
    ecrire('p-ecran', portee=1)
def estrade():   # deux marches rondes au pied du mur
    for l, y, z in ((23.2, .0, 1.9), (22.2, .22, 1.25)): loft([[(x, y + a, w + b) for x, w in arrondi(l + e, 2.4 + e, 1.0, 7)] for a, e, b in ((0, 0, z - 1.2), (.16, 0, z - 1.2), (.2, .06, z - 1.2), (.24, .02, z - 1.2))], IVOIRE if y == 0 else ENCRE)
    ecrire('p-estrade', sol=0)
def globe():   # un grand luminaire suspendu : trois boules de verre opale sur une tige
    tube([(0, 9, 0), (0, .9, 0)], .035, ENCRE, 'mat', m=6); tour([(.0, 1.12), (.2, 1.1), (.34, .96), (.36, .86), (0, .86)], ENCRE, 'laque', n=28); bille(1.0, '#FFE2B0', 'mat', n=30); anneau(1.0, .05, ENCRE, 'laque', n=48, m=8); ecrire('p-globe')
def pastille():   # une grosse pastille lumineuse du mur ; sa couleur vient du jeu
    tour([(.4, -.02), (.4, .05)] + [(.4 * math.cos(a), .05 + .15 * math.sin(a)) for a in [i * (pi / 2) / 5 for i in range(5)]] + [(0, .2)], '#FFFFFF', 'mat', n=20, t=(90, 0, 0)); ecrire('p-pastille', portee=.2)
def buzzer():   # le buzzer géant
    tour([(1.96, 0), (2.04, .05), (2.04, .25), (1.96, .34), (1.84, .37), (1.78, .44), (1.74, 1.0), (1.8, 1.12), (0, 1.14)], NUIT, 'laque', n=56); anneau(2.02, .05, OR, 'or', n=56, m=8, d=(0, .3, 0))
    tour([(1.5, 1.2), (1.5, 1.08), (1.78, 1.06), (1.95, 1.14), (2.02, 1.3), (1.98, 1.48), (1.86, 1.6), (1.68, 1.64), (1.54, 1.58), (1.49, 1.42)], OR, 'or', n=56, anneau=True)
    for i in range(20): a = 2 * pi * i / 20; bille(.085, AMP, 'lum', n=10, d=(1.8 * math.cos(a), 1.62, 1.8 * math.sin(a)))
    for i in range(12): a = 2 * pi * (i + .5) / 12; boite(.5, .34, .08, '#D9432F', 'laque', b=.04, d=(1.77 * math.sin(a), .74, 1.77 * math.cos(a)), t=(0, math.degrees(a), 0))
    def d(): tour([(1.44, -.2), (1.44, .1)] + [(1.44 * math.cos(a), .1 + 1.12 * math.sin(a)) for a in [.12 + i * (pi / 2 - .14) / 12 for i in range(13)]] + [(0, 1.22)], '#F0372B', 'brillant', n=56)
    groupe('dome', d); deplacer([o for o in P if o['g'] == 'dome'], (0, 1.4, 0)); ecrire('p-buzzer', sol=0, pivots={'dome': (0, 1.4, 0)})
TOUT = dict(pupitre=pupitre, dome=dome, socle=socle, colonne=colonne, lyre=lyre, pylone=pylone, rampe=rampe, ecran=ecran, estrade=estrade, buzzer=buzzer, globe=globe, pastille=pastille)
if __name__ == '__main__':
    for n in sys.argv[1:] or TOUT: neuf(); TOUT[n]()
