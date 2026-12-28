"""Modèle le mobilier du plateau : python3 tools/blender/plateau.py [nom…]. Écrit modeles/p-<nom>.bin, posés par js/studio.js et js/studio-salle.js.
La couleur « eq » est remplacée dans le jeu par celle de l'équipe."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
OR, NUIT, IVOIRE, AMP = '#FFBE2E', '#1D1450', '#F3F0FF', '#FFE9B0'
def sec(y, l, p, r, z=.6, n=7): return [(x, y, z + w) for x, w in arrondi(l, p, r, n)]
def ampoules(pts, z, r, y0=0, n=12): 
    for x, y in pts: bille(r, AMP, 'lum', n=n, d=(x, y + y0, z), e=(1, 1, .8))
JONC = lambda e, a, r=.03: [(e + r * math.cos(t), a + r * math.sin(t)) for t in [2 * pi * i / 8 for i in range(8)]]

def pupitre():   # le devant à z = 1,1 ; l'écran du score se pose à (0 ; 0,79 ; 1,105)
    loft([sec(*s) for s in ((.02, 2.44, 1.0, .2, .57), (.1, 2.5, 1.08, .22, .58), (.17, 2.46, 1.02, .21, .57), (.26, 2.3, .82, .18, .56), (.75, 2.26, .76, .17, .56), (1.22, 2.32, .82, .18, .57), (1.42, 2.46, 1.0, .21, .59), (1.5, 2.48, 1.04, .22, .6))], 'eq')
    cadre(2.0, 1.14, .13, [(-.01, -.07), (-.01, .03), (.03, .075), (.09, .1), (.16, .09), (.205, .04), (.215, -.03), (.2, -.12)], 'eq', 'laque', d=(0, .79, 1.05))
    cadre(2.0, 1.14, .12, JONC(.02, .085, .022), OR, 'or', d=(0, .79, 1.05)); cadre(2.0, 1.14, .2, JONC(.2, .055, .02), OR, 'or', d=(0, .79, 1.05))
    ampoules(reparti(arrondi(2.225, 1.365, .22, 3), 24), 1.165, .036, .79)
    loft([sec(*s) for s in ((1.495, 2.5, 1.06, .22), (1.51, 2.56, 1.12, .25), (1.555, 2.57, 1.13, .25), (1.575, 2.5, 1.06, .22))], OR, 'or')
    loft([sec(*s) for s in ((1.57, 2.46, 1.03, .21), (1.61, 2.46, 1.03, .21), (1.63, 2.4, .97, .19))], NUIT, 'laque')
    for s in (-1, 1):   # sur les flancs : un montant doré et un trait de lumière
        tour([(.0, .2), (.07, .2), (.075, .235), (.045, .262), (.036, .4), (.036, 1.2), (.045, 1.34), (.075, 1.37), (.07, 1.41), (.0, 1.41)], OR, 'or', n=16, d=(s * 1.2, 0, .9)); boite(.03, .86, .1, 'eq', 'lum', b=.014, d=(s * 1.158, .76, .5))
    tour([(.405, 1.615), (.42, 1.635), (.415, 1.675), (.375, 1.705), (.36, 1.755), (.335, 1.785), (.3, 1.79), (.285, 1.765), (.285, 1.72)], OR, 'or', n=36, d=(.72, 0, .66))
    # un petit micro sur son flexible, côté gauche
    tube(courbe([(-.86, 1.6, .72), (-.86, 1.86, .7), (-.8, 2.0, .62)], 10), .017, '#8D86C4', 'metal', m=7); tour([(.07, 1.62), (.075, 1.64), (.06, 1.665), (.02, 1.67)], '#8D86C4', 'metal', n=16, d=(-.86, 0, .72)); bille((.05, .062, .05), '#14102E', 'mat', n=14, d=(-.785, 2.05, .59))
    ecrire('p-pupitre', sol=0)
def dome():   # le champignon du buzzer, son ressort à y = 0
    r = .285; tour([(r, 0), (r, .06)] + [(r * math.cos(a), .06 + .24 * math.sin(a)) for a in [.15 + i * (pi / 2 - .17) / 8 for i in range(9)]] + [(0, .3)], '#FFFFFF', 'brillant', n=36); ecrire('p-dome', portee=.3)
def socle():
    tour([(1.76, 0), (1.8, .02), (1.8, .085), (1.76, .11), (1.66, .115), (1.63, .13), (1.63, .19), (1.6, .215), (.01, .225)], NUIT, 'laque', n=72)
    anneau(1.785, .03, OR, 'or', n=72, m=8, d=(0, .1, 0)); anneau(1.6, .034, 'eq', 'lum', n=72, m=8, d=(0, .222, 0))
    for i in range(32): a = 2 * pi * i / 32; bille(.026, AMP, 'lum', n=8, d=(1.725 * math.cos(a), .115, 1.725 * math.sin(a)))
    ecrire('p-socle', sol=0)
def colonne():   # la colonne du podium : le dessus à y = 0, l'écran à (0 ; -0,82 ; 1,165)
    s = lambda y, e, r=.16: [(x, y, w) for x, w in arrondi(2.42 + e, 2.3 + e, r, 5)]
    loft([s(-7, .1), s(-6.7, .1), s(-6.62, 0), s(-.2, 0), s(-.12, .08), s(-.02, .08), s(0, .04)], 'eq')
    for y in (-.09, -6.66): loft([s(y - .05, .08, .19), s(y - .03, .16, .2), s(y + .03, .16, .2), s(y + .05, .08, .19)], OR, 'or')
    for x in (-1.12, 1.12): tour([(0, -6.5), (.07, -6.5), (.07, -6.44), (.045, -6.4), (.045, -.3), (.07, -.26), (.07, -.2), (0, -.2)], OR, 'or', n=14, d=(x, 0, 1.12))
    cadre(1.98, 1.12, .1, [(-.01, -.03), (-.01, .02), (.04, .05), (.09, .04), (.1, -.03)], 'eq', 'laque', d=(0, -.82, 1.16)); cadre(1.98, 1.12, .1, JONC(.015, .035, .018), OR, 'or', d=(0, -.82, 1.16))
    cadre(1.7, 4.2, .1, JONC(0, 0, .024), 'eq', 'lum', d=(0, -4.2, 1.155)); cadre(1.9, 4.4, .14, JONC(0, 0, .02), OR, 'or', d=(0, -4.2, 1.155))
    ecrire('p-colonne')
def lyre():   # un projecteur asservi : il éclaire vers le bas ; « tete » pivote
    def tete():
        tour([(0, .5), (.2, .5), (.27, .45), (.3, .36), (.3, .16), (.325, .15), (.325, .11), (.3, .1), (.3, .02), (.325, .01), (.325, -.03), (.3, -.04), (.32, -.2), (.37, -.34), (.38, -.42), (.33, -.42), (.31, -.36), (.0, -.36)], '#241A5C', 'laque', n=20); anneau(.355, .035, OR, 'or', n=24, m=8, d=(0, -.42, 0))
        for k in range(4): boite(.2, .025, .02, '#0C0826', 'mat', b=.008, seg=1, d=(0, .22 + k * .06, .3))
    groupe('tete', tete)
    for s in (-1, 1): boite(.09, .62, .24, '#2E2370', 'laque', b=.04, seg=2, d=(s * .43, .24, 0)); cylindre(.13, .06, OR, 'or', n=16, b=.02, d=(s * .49, 0, 0), t=(0, 0, 90))
    boite(.96, .2, .34, '#2E2370', 'laque', b=.07, d=(0, .62, 0)); cylindre(.24, .22, '#17103F', 'laque', n=18, d=(0, .8, 0)); ecrire('p-lyre', portee=.5)
def pylone():   # les grands montants lumineux : le pied, le chapeau, et le fût d'une unité de haut que le jeu étire
    def pied(): boite(1.0, .5, .9, NUIT, 'laque', b=.1, d=(0, .25, 0)); boite(.86, .16, .76, OR, 'or', b=.05, d=(0, .56, 0)); boite(.72, .3, .62, NUIT, 'laque', b=.08, d=(0, .74, 0))
    def haut(): boite(.72, .3, .62, NUIT, 'laque', b=.08, d=(0, -.15, 0)); boite(.88, .14, .78, OR, 'or', b=.05, d=(0, .05, 0)); boite(.66, .3, .56, NUIT, 'laque', b=.08, d=(0, .24, 0)); bille(.27, AMP, 'lum', n=18, d=(0, .58, 0)); tour([(.17, 0), (.2, .02), (.17, .05)], OR, 'or', n=20, d=(0, .36, 0))
    def fut():
        for s in (-1, 1): boite(.13, 1, .42, '#2A1F6B', 'laque', b=.03, seg=2, d=(s * .27, .5, 0)); boite(.03, 1, .03, OR, 'or', b=.01, seg=1, d=(s * .2, .5, .215))
        boite(.5, 1, .1, '#150E3A', 'mat', b=.01, seg=1, d=(0, .5, -.16))
    groupe('pied', pied); groupe('haut', haut); groupe('fut', fut); ecrire('p-pylone')
def rampe():   # une lampe de rampe, au bord de la scène
    tour([(0, .0), (.2, .0), (.21, .03), (.17, .07), (.0, .08)], NUIT, 'laque', n=16); tour([(.19 * math.cos(a), .06 + .2 * math.sin(a)) for a in [i * pi / 2 / 6 for i in range(7)]], OR, 'or', n=18, d=(0, 0, .03), e=(1, 1, .8)); bille((.13, .1, .05), AMP, 'lum', n=12, d=(0, .12, -.13)); ecrire('p-rampe', portee=.3)
def ecran():   # l'encadrement du grand écran, 21 × 10,4 : une gorge pour les ampoules entre deux moulures dorées
    l, h, D = 21, 10.4, (0, 0, 0)
    cadre(l, h, .06, [(0, -.55), (0, .52), (.05, .62), (.06, .5), (.3, .5), (.31, .64), (.42, .7), (.55, .62), (.6, .4), (.6, -.6), (.3, -.8)], NUIT, 'laque', n=3)
    cadre(l, h, .06, [(e + .045 * math.cos(t), .62 + .045 * math.sin(t)) for e in (.03,) for t in [2 * pi * i / 8 for i in range(8)]], OR, 'or', n=3); cadre(l, h, .06, [(.42 + .075 * math.cos(2 * pi * i / 10), .68 + .075 * math.sin(2 * pi * i / 10)) for i in range(10)], OR, 'or', n=3)
    for sx in (-1, 1):
        for sy in (-1, 1): # un coin travaillé : plaque ronde et étoile
            x, y = sx * (l / 2 + .28), sy * (h / 2 + .28); cylindre(.62, .3, NUIT, 'laque', n=36, b=.08, d=(x, y, .7), t=(90, 0, 0)); anneau(.56, .07, OR, 'or', n=36, m=8, d=(x, y, .86), t=(90, 0, 0)); plaque(etoile(.4, .19, doux=.05), .16, OR, 'or', biseau=.04, d=(x, y, .9))
    ecrire('p-ecran', portee=1)
def estrade():   # le socle du mur : une corniche, et des marches au pied
    boite(22.6, .34, 1.3, NUIT, 'laque', b=.1, d=(0, 2.92, .1)); tube([(-11.25, 2.72, .72), (11.25, 2.72, .72)], .06, OR, 'or', m=8); tube([(-11.25, 3.1, .74), (11.25, 3.1, .74)], .045, OR, 'or', m=8)
    boite(22.6, .3, 1.8, NUIT, 'laque', b=.09, d=(0, .15, .35)); tube([(-11.25, .32, 1.22), (11.25, .32, 1.22)], .05, OR, 'or', m=8)
    for i in range(9): x = (i - 4) * 2.76; boite(.2, 2.4, .26, '#2A1F6B', 'laque', b=.06, d=(x, 1.5, .82)); boite(.05, 2.4, .05, OR, 'or', b=.02, seg=1, d=(x, 1.5, .96))
    ecrire('p-estrade', sol=0)
def buzzer():   # le buzzer géant
    tour([(1.96, 0), (2.04, .05), (2.04, .25), (1.96, .34), (1.84, .37), (1.78, .44), (1.74, 1.0), (1.8, 1.12), (0, 1.14)], NUIT, 'laque', n=56); anneau(2.02, .05, OR, 'or', n=56, m=8, d=(0, .3, 0))
    tour([(1.5, 1.2), (1.5, 1.08), (1.78, 1.06), (1.95, 1.14), (2.02, 1.3), (1.98, 1.48), (1.86, 1.6), (1.68, 1.64), (1.54, 1.58), (1.49, 1.42)], OR, 'or', n=56, anneau=True)
    for i in range(20): a = 2 * pi * i / 20; bille(.085, AMP, 'lum', n=10, d=(1.8 * math.cos(a), 1.62, 1.8 * math.sin(a)))
    for i in range(12): a = 2 * pi * (i + .5) / 12; boite(.5, .34, .08, '#3B2E9C', 'laque', b=.04, d=(1.77 * math.sin(a), .74, 1.77 * math.cos(a)), t=(0, math.degrees(a), 0))
    def d(): tour([(1.44, -.2), (1.44, .1)] + [(1.44 * math.cos(a), .1 + 1.12 * math.sin(a)) for a in [.12 + i * (pi / 2 - .14) / 12 for i in range(13)]] + [(0, 1.22)], '#F0372B', 'brillant', n=56)
    groupe('dome', d); deplacer([o for o in P if o['g'] == 'dome'], (0, 1.4, 0)); ecrire('p-buzzer', sol=0, pivots={'dome': (0, 1.4, 0)})
TOUT = dict(pupitre=pupitre, dome=dome, socle=socle, colonne=colonne, lyre=lyre, pylone=pylone, rampe=rampe, ecran=ecran, estrade=estrade, buzzer=buzzer)
if __name__ == '__main__':
    for n in sys.argv[1:] or TOUT: neuf(); TOUT[n]()
