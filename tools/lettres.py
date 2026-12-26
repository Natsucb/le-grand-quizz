"""Fabrique data/lettres.js : le contour des lettres du jeu, pour les écrire en relief sur la télé. À relancer seulement si les polices changent.
Il faut : pip install fonttools brotli"""
import json, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.basePen import BasePen
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
class P(BasePen):  # M x y, L x y, Q cx cy x y, C …, Z ; en millièmes
    def __init__(s, g): super().__init__(g); s.o = []
    def e(s, k, *p): s.o.append(k + ' '.join(str(round(v)) for q in p for v in q))
    def _moveTo(s, p): s.e('M', p)
    def _lineTo(s, p): s.e('L', p)
    def _qCurveToOne(s, a, b): s.e('Q', a, b)
    def _curveToOne(s, a, b, c): s.e('C', a, b, c)
    def _closePath(s): s.o.append('Z')
    def _endPath(s): pass
B = TTFont('fonts/bagel-latin.woff2'); R = instantiateVariableFont(TTFont('fonts/brico-latin.woff2'), {'wght': 800})
L = "ABCDEFGHJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÀÂÄÇÈÉÊËÎÏÔÖÙÛÜŒÆàâäçèéêëîïôöùûüœæñÑ!?.,:;'’«»()&-–+*%€…°"; D = "0123456789I−/"
o = {}
for f, s in ((B, L), (R, D)):
    g, c = f.getGlyphSet(), f.getBestCmap()
    for x in s:
        if ord(x) not in c: print('absent', x); continue
        n = c[ord(x)]; p = P(g); g[n].draw(p); o[x] = [round(g[n].width), ''.join(p.o)]
open('data/lettres.js', 'w', encoding='utf8').write('// Fabriqué par tools/lettres.py : largeur et contour de chaque lettre, en millièmes.\nexport default ' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(o), os.path.getsize('data/lettres.js'))
