"""Les jingles du Grand Quizz : un par épreuve, compositions originales.
python3 tools/jingles.py [épreuve…]   (mêmes besoins que tools/sons.py)
Notation : « C4:2 » = do4 pendant 2 croches ; « C4+E4+G4:4 » = accord ; « r:1 » = silence. Batterie : un signe par double croche (X fort, x normal, o doux)."""
import mido, sys, os, re
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.environ.get('SORTIE') or os.path.join(ICI, '..', 'sounds', 'jingles')
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
PIANO, EPIANO, CLAVECIN, CELESTA, GLOCK, BOITE, VIBRA, MARIMBA, XYLO, CLOCHE, ORGUE, ACCORDEON, HARMONICA = 0, 4, 6, 8, 9, 10, 11, 12, 13, 14, 16, 21, 22
NYLON, FOLK, JAZZ, CLAIRE, ETOUFFEE, SATUREE, CONTREB, BASSE, SLAP, SYNTHB, VIOLON, PIZZ, HARPE, TIMBALE = 24, 25, 26, 27, 28, 29, 32, 33, 36, 38, 40, 45, 46, 47
CORDES, CHOEUR, TROMPETTE, TROMBONE, TUBA, SOURDINE, COR, CUIVRES, SAX, TENOR, CLARINETTE, PICCOLO, FLUTE, SIFFLET, OCARINA, CARRE, SCIE = 48, 53, 56, 57, 58, 59, 60, 61, 65, 66, 71, 72, 73, 78, 79, 80, 81
SITAR, BANJO, KALIMBA, STEEL, TAIKO, BASSON, PAD = 104, 105, 108, 114, 116, 70, 89
D = dict(k=36, s=38, c=39, h=42, o=46, C=49, r=51, i=37, t=45, T=48, w=56, m=54, b=60, B=61, q=63, Q=64, l=75, W=76, V=77, g=81, a=70, S=55, v=82, G=74)
LENT = .88  # tous les airs sont joués 12 % plus lentement que le tempo écrit, comme l'animation du titre (LENTEUR, dans js/ui.js)
# épreuve : (tempo, kit, batterie, pistes[(instrument, volume, notes)], swing)
J = {
 'qcm': (132, 0, dict(s='x.xx x.xx x.xx x.xx X.xx xxxx X...', k='X... X... X... X... X... X... X...', C='.... .... .... .... .... .... X...'), [
   (TROMPETTE, 92, 'C4:1 C4:1 F4:2 A4:1 G4:1 A4:2 C5:1.5 A4:.5 C5:2 F5:4'), (CUIVRES, 80, 'r:8 A3+C4+F4:2 G3+C4+E4:2 A3+C4+F4:4'), (TUBA, 95, 'F2:2 C2:2 F2:2 C2:2 F2:2 C2:2 F2:4')]),
 'buzz': (150, 0, dict(k='X..x ..x. X..x ..x. X... ....', s='.... X... .... X..x X...', h='xoxo xoxo xoxo xoxo', C='.... .... .... .... X...'), [
   (CARRE, 52, 'E5:.5 r:.5 E5:.5 G5:.5 A5:1 E5:1 D5:.5 E5:.5 G5:.5 A5:.5 B5:1 D6:1 E6:3'), (SYNTHB, 100, 'E2:1 E2:.5 E2:.5 G2:1 A2:1 E2:1 E2:.5 E2:.5 G2:1 B2:1 E2:3'), (CLAIRE, 70, 'r:1 E4+G4+B4:.5 r:2.5 E4+G4+B4:.5 r:2.5 r:1 E4+G4+B4+E5:3')]),
 'echelle': (138, 0, dict(W='x.x. x.x. x.x. x.x. x.x. x.x.', C='.... .... .... .... .... .... x...', k='.... .... .... .... .... .... X...'), [
   (MARIMBA, 105, 'C4:.5 D4:.5 E4:1 D4:.5 E4:.5 F4:1 E4:.5 F4:.5 G4:1 F4:.5 G4:.5 A4:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:.5 E5:.5 F5:.5 B5:.5 C6:3'), (PIZZ, 95, 'C3:1 G3:1 D3:1 A3:1 E3:1 C3:1 F3:1 C3:1 G2:1 B2:1 D3:1 G3:1 C3+G3+E4:3'), (GLOCK, 70, 'r:12 G5+E6:.5 C6+G6:2.5')]),
 'duel': (116, 0, dict(k='X... ..x. X... X...', c='.... X... .... X...', h='x.xo x.xo x.xo x...', w='.... .... .... .... x...'), [
   (CLARINETTE, 88, 'G4:1 B4:1 r:2 r:4 G5:3'), (BASSON, 100, 'r:2 G2:1 F#2:1 r:4'), (VIBRA, 92, 'r:4 D5:1 E5:.5 D5:.5 B4:1 A4:1 G4+B4+D5:3'), (BASSE, 95, 'G2:2 D2:2 G2:1 r:1 D2:1 F#2:1 G2:3')]),
 'vf': (112, 40, dict(h='x.x. x.x. x.x. x.x.', i='.... x... .... x...', k='x... .... x... .... x...', C='.... .... .... .... o...'), [
   (FLUTE, 92, 'C5:1 E5:1 G5:2 r:4 C6:3'), (BASSON, 104, 'r:4 C#3:1 G2:1 F#2:2'), (PIZZ, 92, 'C3+E3:1 G3:1 C3+E3:1 G3:1 r:4 C3+G3+E4:3'), (GLOCK, 60, 'r:8 E6:.5 G6:.5 C7:2')], .5),
 'btm': (122, 0, dict(k='X... X... X... X... X...', c='.... X... .... X...', o='..x. ..x. ..x. ..x.', h='x..x x..x x..x x..x', C='.... .... .... .... X...'), [
   (BASSE, 104, 'A2:.5 A3:.5 A2:.5 A3:.5 D2:.5 D3:.5 D2:.5 D3:.5 G2:.5 G3:.5 G2:.5 G3:.5 E2:.5 E3:.5 G#2:.5 E3:.5 A2:3'), (CORDES, 78, 'C5+E5+A5:1.5 C5+E5+A5:.5 D5+F5+A5:2 B4+D5+G5:1.5 B4+D5+G5:.5 B4+D5+E5+G#5:2 C5+E5+A5:3'), (CLAIRE, 72, 'r:.5 C4+E4+A4:.5 r:.5 C4+E4+A4:.5 r:.5 D4+F4+A4:.5 r:.5 D4+F4+A4:.5 r:.5 B3+D4+G4:.5 r:.5 B3+D4+G4:.5 r:.5 B3+E4+G#4:.5 r:1 A3+C4+E4:3')]),
 'bte': (104, 48, dict(t='x... ..xx x... xxxx X...', C='.... .... .... .... X...'), [
   (COR, 104, 'D4:1.5 A4:.5 A4:2 G4:.5 F4:.5 G4:1 A4:2 D5:4'), (CORDES, 92, 'D3+A3+F4:4 Bb3+D4+G4:2 A3+C#4+E4:2 A3+D4+F#4+A4:4'), (TIMBALE, 108, 'D2:1 r:2 D2:.5 D2:.5 G2:2 A2:.5 A2:.5 A2:.5 A2:.5 D2:4'), (TROMPETTE, 76, 'r:8 A4+D5+F#5:4')]),
 'btfilm': (116, 48, dict(s='x.xx x.xx x.xx xxxx X...', C='.... .... .... .... X...'), [
   (CUIVRES, 92, 'G3+C4+E4:1.5 G3+C4+E4:.5 A3+C4+F4:2 B3+D4+G4:1.5 C4+E4+A4:.5 D4+G4+B4:2 E4+G4+C5:4'), (TROMPETTE, 96, 'G4:1 C5:1 E5:1 D5:.5 C5:.5 D5:1 G5:1 F5:1 D5:1 E5+G5+C6:4'), (CORDES, 80, 'C4+E4+G4:4 B3+D4+G4:4 C4+E4+G4+C5:4'), (TIMBALE, 106, 'C2:1 r:2 C2:.5 C2:.5 G2:2 G2:.5 G2:.5 G2:.5 G2:.5 C2:4')]),
 'btserie': (130, 0, dict(k='X..x ..x. X..x ..x. X...', s='.... X... .... X..x X...', h='x.x. x.x. x.x. x.x.', C='.... .... .... .... X...'), [
   (TENOR, 98, 'E4:.5 G4:.5 C5:1 A4:.5 G4:.5 A4:1 C5:.5 D5:.5 E5:1 D5:1 B4:1 C5:3'), (SLAP, 104, 'C2:1 C3:.5 r:.5 A2:1 G2:.5 A2:.5 F2:1 F3:.5 r:.5 G2:1 B2:1 C2:3'), (CLAIRE, 72, 'r:.5 E4+G4+C5:.5 r:.5 E4+G4+C5:.5 r:.5 E4+A4+C5:.5 r:.5 E4+A4+C5:.5 r:.5 F4+A4+C5:.5 r:.5 F4+A4+C5:.5 r:.5 F4+G4+B4:.5 r:1 E4+G4+C5:3')]),
 'btanime': (168, 0, dict(k='X... X... X... X... X.X. X.X. X...', s='..x. ..x. ..x. ..x. ..x. xxxx X...', h='x.x. x.x. x.x. x.x. x.x.', C='X... .... X... .... .... .... X...'), [
   (CARRE, 54, 'A5:1 C6:.5 B5:.5 A5:1 E5:1 G5:1 B5:.5 A5:.5 G5:1 D5:1 A5:.5 B5:.5 C6:1 B5:.5 C6:.5 D6:1 E6:4'), (SATUREE, 74, 'A2+E3+A3:1.5 A2+E3+A3:.5 F2+C3+F3:2 G2+D3+G3:1.5 G2+D3+G3:.5 E2+B2+E3:2 F2+C3+F3:2 G2+D3+G3:2 A2+E3+A3:4'), (CORDES, 80, 'A4+C5+E5:4 B4+D5+G5:4 A4+C5+F5:2 B4+D5+G5:2 A4+C5+E5+A5:4'), (BASSE, 100, 'A2:1 A2:1 F2:1 F2:1 G2:1 G2:1 E2:1 E2:1 F2:1 F2:1 G2:1 G2:1 A2:4')]),
 'btdisney': (112, 48, dict(g='x... .... x... .... X...', C='.... .... .... .... x...'), [
   (FLUTE, 96, 'G4:1 E5:1.5 D5:.5 C5:1 A4:1 F5:1 E5:1 D5:1 G5+C6:4'), (HARPE, 100, 'C3:.5 E3:.5 G3:.5 C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 F3:.5 A3:.5 C4:.5 F4:.5 G3:.5 B3:.5 D4:.5 G4:.5 C3+G3+E4+C5:4'), (CELESTA, 84, 'r:2 E6:.5 G6:.5 r:1 C7:.5 A6:.5 r:1 F6:.5 G6:.5 B6:.5 D7:.5 C7+E7:4'), (CORDES, 82, 'C4+E4+G4:4 F4+A4+C5:2 F4+G4+B4:2 E4+G4+C5:4')]),
 'images': (108, 25, dict(k='X... ..x. X... .... X...', v='..x. ..x. ..x. ..x.', h='x.x. x.x. x.x. xxxx', i='.... X... .... X...'), [
   (EPIANO, 96, 'D4+F#4+A4+C#5:1.5 D4+F#4+A4+C#5:.5 r:2 G4+B4+D5+F#5:1.5 G4+B4+D5+F#5:.5 A4+C#5+E5:2 D4+F#4+A4+E5:4'), (GLOCK, 62, 'r:2 F#6:.5 A6:.5 r:3 E6:.5 F#6:.5 r:1 D7:3'), (BASSE, 100, 'D2:1.5 D3:.5 r:1 A2:1 G2:1.5 G3:.5 A2:2 D2:4')]),
 'flou': (100, 25, dict(h='o.x. o.x. x.x. x.xx', k='X... .... X... ..x. X...', C='.... .... .... .... X...', w='.... x... .... x...'), [
   (VIBRA, 92, 'A4+C5:1.5 r:.5 A4+C5:1.5 r:.5 Bb4+D5:1 C5+E5:1 D5+F5:.5 E5+G5:.5 G5+Bb5:1 F5+A5+C6:4'), (CELESTA, 80, 'r:1.5 F6:.25 E6:.25 r:1.5 F6:.25 E6:.25 r:1 A6:.25 G6:.25 r:.5 C7:.5 r:1 F7:3'), (PAD, 60, 'F3+C4:4 Bb3+F4:2 C4+G4:2 F3+C4+A4:4'), (CONTREB, 104, 'F2:2 C2:2 Bb2:1 r:1 C3:1 C2:1 F2:4')], .4),
 'logos': (120, 25, dict(k='X... ..X. X... X... X...', v='.... X... .... X... X...', h='x.xx x.xx x.xx x.xx', C='.... .... .... .... X...'), [
   (SLAP, 104, 'C2:1 C3:.5 r:.5 Bb2:1 G2:.5 Bb2:.5 F2:1 F3:.5 r:.5 G2:1 B2:1 C2:4'), (EPIANO, 88, 'r:.5 E4+G4+Bb4:.5 r:1 E4+G4+Bb4:.5 r:1.5 F4+A4+C5:.5 r:1 F4+A4+C5:.5 G4+B4+D5:2 E4+G4+C5:4'), (VIBRA, 90, 'G5:.5 C6:.5 Bb5:1 G5:.5 E5:.5 G5:1 A5:.5 C6:.5 A5:1 B5:.5 D6:.5 B5:1 C6+E6:4')]),
 'lieu': (126, 0, dict(k='X... x... X... x... X...', a='x.xx x.xx x.xx x.xx', c='.... X... .... X...', C='.... .... .... .... X...'), [
   (ACCORDEON, 78, 'G4:1 C5:1 E5:.5 D5:.5 C5:1 D5:1 G5:1 F5:.5 E5:.5 D5:1 C5+E5+G5:3'), (NYLON, 86, 'C3:1 E4+G4:1 C3:1 E4+G4:1 G2:1 B3+F4:1 G2:1 B3+F4:1 C3+G3+E4:3'), (STEEL, 78, 'r:4 r:2 B5:.5 C6:.5 D6:1 E6:.5 G6:2.5'), (BASSE, 98, 'C2:1.5 G2:.5 C2:2 G2:1.5 D2:.5 G2:2 C2:3')]),
 'serieux': (126, 0, dict(k='X... X... X... X...', h='..x. ..x. ..x. ..x.', S='.... .... .... .... x...', G='.... .... .... x...'), [
   (BASSON, 104, 'C3:1 r:1 C3:1 r:1 Eb3:1 D3:.5 Db3:.5 C3:1 B2:1 C3:1 r:2'), (PIZZ, 94, 'r:1 Eb4+G4:1 r:1 Eb4+G4:1 r:1 F4+Ab4:1 r:1 F4+G4:1 Eb4+G4+C5:1 r:2'), (XYLO, 92, 'r:8 r:.5 G5:.5 Ab5:.5 G5:.5 F#5:.5 G5:.5 C6:1.5')]),
 'prix': (132, 0, dict(k='X... x... X... x... X...', c='.... X... .... X... X...', h='x.xx x.xx x.xx x.xx', t='.... .... .... ..xx X...', C='.... .... .... .... X...'), [
   (MARIMBA, 92, 'C5:.5 E5:.5 G5:.5 E5:.5 A5:1 G5:1 F5:.5 A5:.5 C6:.5 A5:.5 B5:1 D6:1 C6:4'), (PIZZ, 90, 'C3:1 E4+G4:1 A2:1 E4+A4:1 D3:1 F4+A4:1 G2:1 F4+B4:1 C3+E4+G4:3'), (GLOCK, 84, 'r:7 G6:.25 A6:.25 B6:.5 C7+E7:3')]),
 'nombre': (120, 0, dict(W='x... x... x... x... X...', V='..x. ..x. ..x. ..x.', g='.... .... .... .... x...'), [
   (VIBRA, 100, 'F4:1 G4:.5 A4:.5 C5:1 A4:1 D5:1 C5:.5 Bb4:.5 A4:1 G4:.5 E4:.5 F4+A4+C5:3'), (CONTREB, 108, 'F2:2 A2:2 Bb2:2 C3:2 F2:3'), (SIFFLET, 60, 'r:8 F6:.25 E6:.25 F6:2')], .4),
 'indices': (96, 40, dict(r='x... x.x. x... x.x. x...', i='.... x... .... x...'), [
   (CONTREB, 112, 'D3:1 C3:1 Bb2:1 A2:1 D3:1 C3:1 Bb2:1 A2:1 D2:3'), (SOURDINE, 88, 'r:1 F4:.5 A4:.5 G#4:1 A4:1 r:1 D5:.5 C5:.5 A4:.5 G#4:.5 G4:.5 F4:.5 D4:3'), (JAZZ, 82, 'r:4 D4+F4+A4:.5 r:3.5 C4+F4+A4+D5:3')], .6),
 'emoji': (140, 0, dict(k='X... X... X... X... X...', c='.... x... .... x.x. x...', h='x.x. x.x. x.x. x.x.'), [
   (OCARINA, 88, 'E5:.5 G5:.5 C6:1 A5:.5 C6:.5 G5:1 F5:.5 A5:.5 G5:.5 E5:.5 D5:.5 G5:.5 B5:1 C6:3'), (STEEL, 88, 'C5+E5:1 r:.5 C5+E5:.5 C5+F5:1 r:1 C5+F5:1 C5+E5:1 B4+D5:1 r:1 C5+E5+G5:3'), (BASSE, 98, 'C3:1 G2:1 F2:1 C3:1 F2:1 C3:1 G2:1 G2:1 C2:3')]),
 'ordre': (120, 0, dict(W='X... x... x... x... .... X...', l='.... .... .... .... x.x. X...'), [
   (KALIMBA, 112, 'G5:1 D5:1 B5:1 E5:1 D5:.5 E5:.5 G5:.5 B5:.5 D6:3'), (NYLON, 92, 'r:4 r:4 G3+B3+D4+G4:3'), (CONTREB, 104, 'G2:1 r:1 D3:1 r:1 D2:1 D2:1 G2:3')]),
 'intrus': (124, 0, dict(h='x.x. x.x. x.x. x.x.', k='x... .... x... .... x...', w='.... .... .... X...'), [
   (PIZZ, 106, 'A4:1 C5:1 E5:1 A4:1 C5:1 E5:1 r:2 A3+C4+E4+A4:2'), (TUBA, 112, 'r:6 Bb2:1.5 r:.5 A1:2'), (CELESTA, 84, 'r:8 E6:.5 C6:.5 A5:2'), (CONTREB, 92, 'A2:2 E2:2 A2:2 r:2')]),
 'encheres': (128, 0, dict(W='.... .... .... .... .... X.X. X...', s='oooo oooo oooo oooo xxxx xxxx', k='.... .... .... .... .... .... X...'), [
   (TROMPETTE, 84, 'F4+A4:1 F4+A4:1 F#4+A#4:1 F#4+A#4:1 G4+B4:1 G4+B4:1 G#4+C5:1 G#4+C5:1 A4+C#5:1 B4+D5:1 r:2 D5+F#5+A5:3'), (BASSE, 100, 'F2:1 F2:1 F#2:1 F#2:1 G2:1 G2:1 G#2:1 G#2:1 A2:2 r:2 D2:3'), (PIANO, 80, 'r:12 D4+F#4+A4+D5:3')]),
 'interdit': (100, 0, dict(k='X... ..x. X... .... X...', s='.... X... .... X...', h='xxxx xxxx xxxx xxxx'), [
   (SATUREE, 58, 'E3+B3:1 r:.5 E3+B3:.5 G3+D4:1 F#3+C#4:1 E3+B3:1 r:1 Bb3:1 r:1 E3+B3+E4:3'), (BASSE, 108, 'E2:1 r:.5 E2:.5 G2:1 F#2:1 E2:1 r:1 Bb2:1 r:1 E2:3'), (ORGUE, 58, 'r:4 r:4 G4+B4+E5:3')]),
 'mime': (92, 40, dict(g='.... .... .... .... x...', i='.... o... .... o...', h='o... ..o. o... ..o.'), [
   (ACCORDEON, 78, 'E5:1 C5:.5 A4:.5 B4:1 C5:1 D5:1 B4:.5 G#4:.5 A4:1 r:1 A4+C5+E5:3'), (NYLON, 90, 'A2:1 C4+E4:1 E2:1 C4+E4:1 E2:1 B3+D4:1 A2:1 r:1 A2+E3+C4:3'), (PIZZ, 74, 'r:8 A5:1')]),
 'gribouille': (134, 0, dict(a='x.xx x.xx x.xx x.xx', k='x... x... x... x... x...', i='..x. ..x. ..x. ..x.'), [
   (CLARINETTE, 94, 'D5:.5 E5:.5 F#5:.5 G5:.5 A5:1 F#5:1 G5:.25 F#5:.25 E5:.5 C#5:.5 E5:.5 A5:1 G5:1 F#5:.5 A5:.5 D6:2'), (BANJO, 80, 'D4:.5 F#4:.5 A4:.5 F#4:.5 D4:.5 F#4:.5 A4:.5 F#4:.5 A3:.5 C#4:.5 G4:.5 C#4:.5 A3:.5 C#4:.5 G4:.5 E4:.5 D4+F#4+A4:3'), (TUBA, 92, 'D2:1 A2:1 D2:1 A2:1 A1:1 E2:1 A1:1 C#2:1 D2:3')]),
 'fredonne': (106, 40, dict(h='x..x x..x x..x x..x', i='.... x... .... x...', k='x... .... x... .... x...'), [
   (CHOEUR, 104, 'C5:1 E5:1 D5:.5 C5:.5 A4:1 G4:1 A4:.5 B4:.5 C5:1 D5:1 E5:3'), (CHOEUR, 84, 'G4:2 F4:2 E4:2 F4:2 G4+C5:3'), (NYLON, 86, 'C3:1 E4+G4:1 F2:1 A3+C4:1 C3:1 E4+G4:1 G2:1 B3+F4:1 C3+G3+E4:3')], .4),
 'repliques': (88, 48, dict(C='.... .... .... X...', t='.... .... x.xx'), [
   (PIANO, 104, 'C3+C4:2 G3+Eb4+G4:1 F4:1 Ab2+Ab3:1 G4:.5 Ab4:.5 C3+E4+G4+C5:4'), (CORDES, 88, 'C4+Eb4+G4:4 C4+Eb4+Ab4:2 C4+E4+G4+C5:4'), (COR, 86, 'r:4 r:2 C4+G4+E5:4'), (TIMBALE, 100, 'C2:1 r:4 G2:.5 G2:.5 C2:4')]),
 'pari': (118, 0, dict(h='xoxo xoxo xoxo xoxo', i='..x. ..x. ..x. ..x.', b='x..x ..x. x..x ..x.', B='..x. .x.. ..x. .xxx X...', k='x... ..x. x... ..x. X...'), [
   (NYLON, 98, 'E4:.5 A4:.5 C5:.5 E5:.5 D5:1 C5:1 B4:.5 D5:.5 F5:.5 E5:.5 D5:.5 C5:.5 B4:1 A4+C5+E5+A5:3'), (CONTREB, 104, 'A2:1.5 E2:.5 A2:2 D2:1.5 D3:.5 E2:2 A2:3'), (TROMPETTE, 74, 'r:4 r:4 A4:.5 B4:.5 C5+E5:2')]),
 'rafale': (168, 0, dict(k='X.x. X.x. X.x. X.x. X.x. X.x. X...', s='..x. ..x. ..x. ..x. xxxx xxxx X...', h='xxxx xxxx xxxx xxxx', C='.... .... .... .... .... .... X...'), [
   (XYLO, 98, 'G5:.5 G5:.5 A5:.5 G5:.5 E5:.5 G5:.5 A5:.5 B5:.5 C6:.5 C6:.5 B5:.5 A5:.5 G5:.5 E5:.5 D5:.5 E5:.5 G5:.5 A5:.5 B5:.5 C6:.5 D6:.5 E6:.5 F6:.5 B5:.5 C6:3'), (CUIVRES, 84, 'C4+E4+G4:.5 r:3.5 F4+A4+C5:.5 r:3.5 G4+B4+D5:.5 r:1.5 G4+B4+F5:.5 r:1.5 C4+E4+G4+C5:3'), (SLAP, 100, 'C3:1 G2:1 C3:1 G2:1 F2:1 C3:1 F2:1 C3:1 G2:1 D3:1 G2:1 B2:1 C3:3')]),
 'drapeaux': (112, 48, dict(s='x..x x.x. x..x xxxx X...', C='X... .... .... .... X...', k='X... X... X... X... X...'), [
   (TROMPETTE, 96, 'Bb4:1.5 F4:.5 Bb4:1 D5:1 C5:1.5 Bb4:.5 C5:1 A4:1 Bb4+D5+F5:4'), (TROMBONE, 88, 'D4:2 F3+Bb3:2 G3+Eb4:2 F3+Eb4:2 F3+Bb3+D4:4'), (TUBA, 98, 'Bb1:1 F2:1 Bb1:1 D2:1 Eb2:1 G2:1 F2:1 F2:1 Bb1:4')]),
 'pays': (102, 0, dict(q='x.x. .xx. x.x. .xx. X...', Q='...x x... ...x x...', a='xxxx xxxx xxxx xxxx'), [
   (SITAR, 84, 'D4:.5 A4:.5 D5:1 E5:.5 F5:.5 E5:1 D5:.5 C5:.5 A4:1 G4:.5 A4:.5 C5:1 D5:4'), (FLUTE, 80, 'r:4 r:2 r:1 A5:.5 C6:.5 D6:4'), (CONTREB, 100, 'D2:2 D3:1 A2:1 D2:2 C3:1 A2:1 D2:4')]),
 'voyelles': (124, 0, dict(k='X... ..x. X... ..x. X...', c='.... x... .... x...', h='x.x. x.x. x.x. x.x.'), [
   (PIZZ, 106, 'F4:.5 r:.5 A4:.5 r:.5 C5:.5 r:.5 A4:.5 r:.5 Bb4:.5 r:.5 D5:.5 r:.5 C5:.5 r:1.5'), (CHOEUR, 96, 'r:4 r:4 F4+A4+C5+F5:4'), (BASSE, 96, 'F2:1 C2:1 F2:1 A2:1 Bb2:1 D3:1 C3:1 C2:1 F2:4'), (GLOCK, 60, 'r:8 A6:.5 F6:.5 C7:2')]),
 'anagrammes': (144, 0, dict(W='x..x ..x. .x.. x.x. .... .... X...', V='.x.. x... x..x .x..', k='.... .... .... .... x... x... X...'), [
   (MARIMBA, 104, 'E5:.5 C4:.5 A4:.5 G5:.5 D4:.5 B4:.5 F5:.5 E4:.5 G4:.5 D5:.5 C5:.5 F4:.5 B4:.5 A4:.5 E5:.5 G4:.5 C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 G5:.5 C6:3'), (CONTREB, 104, 'C3:2 G2:2 F2:2 G2:2 C3:1 G2:1 E2:1 C2:3'), (CELESTA, 84, 'r:11 E6+G6:3')]),
 'commun': (110, 0, dict(k='x... x... x... x... X...', m='.... x... .... x... x...', h='x.x. x.x. x.x. x.x.'), [
   (EPIANO, 92, 'C5:2 r:6 C4+E4+G4+B4:4'), (VIBRA, 88, 'r:2 E5:2 r:4 E5:4'), (CLAIRE, 88, 'r:4 G5:2 r:2 G4:4'), (FLUTE, 86, 'r:6 B5:2 D6:.5 B5:3.5'), (BASSE, 98, 'A2:2 A2:2 F2:2 G2:2 C2:4')]),
 'phrase': (114, 32, dict(r='x..x x..x x..x x...', i='.... x... .... x...', k='x... .... x... .... ..x.'), [
   (TENOR, 92, 'G4:.5 A4:.5 C5:1 Eb5:.5 D5:.5 C5:1 A4:.5 G4:.5 E4:1 r:2.5 C5:.5 C5:2'), (PIANO, 82, 'r:1 E4+G4+Bb4:.5 r:2 E4+G4+Bb4:.5 r:1 F4+A4+Eb5:.5 r:3 E4+Bb4+D5:.5 E4+Bb4+D5:2'), (CONTREB, 104, 'C3:1 E3:1 G3:1 Bb3:1 F3:1 C3:1 G2:1 B2:1 r:.5 C3:.5 C2:2')], .6),
 'traduit': (130, 0, dict(k='X... x... X... x... X...', i='..x. ..x. ..x. ..x.', C='.... .... .... .... x...'), [
   (ACCORDEON, 78, 'G5:.5 F#5:.5 G5:.5 E5:.5 C5:1 E5:1 r:4 G4+C5+E5:3'), (BANJO, 96, 'r:4 G4:.5 B4:.5 D5:.5 E5:.5 D5:.5 B4:.5 A4:.5 G4:.5 C4+E4+G4+C5:3'), (TUBA, 98, 'C3:1 G2:1 C3:1 G2:1 G2:1 D2:1 G2:1 B2:1 C2:3'), (VIOLON, 70, 'r:4 D5:1 G5:1 F#5:.5 G5:.5 A5:.5 B5:.5 C6:3')]),
 'plusmoins': (126, 0, dict(k='X.X. X... X.X. X... X.X. X.X. X...', c='.... X... .... X... .... .... X...', t='.... .... .... .... xxxx xxxx'), [
   (CUIVRES, 90, 'D4+F4+A4:1 r:1 C4+E4+G4:1 r:1 D4+F4+A4:1 r:1 E4+G4+C5:1 r:1 F4+Bb4+D5:2 E4+A4+C#5:2 D4+F#4+A4+D5:3'), (BASSE, 106, 'D2:1 D2:1 C2:1 C2:1 D2:1 D2:1 C2:1 C2:1 Bb1:2 A1:2 D2:3')]),
 'bac': (148, 0, dict(W='x.x. x.x. x.x. x.x. x.x. x.x.', g='.... .... .... .... .... .... X...', k='x... x... x... x... x... x... x...'), [
   (CLAVECIN, 92, 'G5:.5 A5:.5 B5:.5 C6:.5 D6:1 B5:1 C6:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 A5:.5 F#5:.5 A5:.5 G5:3'), (CLAVECIN, 80, 'G3:1 B3+D4:1 G3:1 B3+D4:1 C3:1 E4+G4:1 D3:1 A3+C4:1 C3:1 E4+G4:1 D3:1 F#3+C4:1 G3+B3+D4:3'), (GLOCK, 78, 'r:12 G6:.25 G6:.25 G6:.25 G6:.25 G6:2')]),
 'cash': (116, 0, dict(k='X... ..x. X... ..x. X...', s='.... X... .... X...', h='xoxo xoxo xoxo xoxo', g='.... .... .... .... X.X.', C='.... .... .... .... x...'), [
   (SLAP, 108, 'G2:.5 G3:.5 r:.5 G2:.5 F3:.5 D3:.5 F3:.5 G3:.5 G2:.5 G3:.5 r:.5 Bb2:.5 C3:.5 D3:.5 F3:.5 F#3:.5 G2:3'), (CUIVRES, 84, 'r:1.5 F4+B4+D5:.5 r:2 r:1.5 F4+B4+D5:.5 r:1 C4+F4+A4:.5 C4+F#4+A4:.5 D4+G4+B4+F5:3'), (GLOCK, 76, 'r:8 B6:.5 E7:2')]),
 'carte': (118, 40, dict(h='x..x x..x x..x x..x', i='.... x... .... x...', k='x... .... x... .... x...'), [
   (ACCORDEON, 80, 'C5:1 A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1 Bb4:.5 D5:.5 C5:1 E4:1 F4+A4+C5+F5:3'), (JAZZ, 92, 'F3:1 A3+C4+E4:.5 r:.5 D3:1 F3+A3+C4:.5 r:.5 G3:1 Bb3+D4+F4:.5 r:.5 C3:1 E3+Bb3+D4:.5 r:.5 F3+A3+C4+D4:3'), (CONTREB, 104, 'F2:2 D2:2 G2:2 C2:2 F2:3'), (GLOCK, 54, 'r:8 C7:2')], .5),
 'quitte': (122, 0, dict(h='x.x. x.x. xxxx xxxx', k='X... .... X... X... X... X.X. X...', s='.... .... .... .... xxxx xxxx', C='.... .... .... .... .... .... X...'), [
   (PIANO, 98, 'A3+E4:2 C4+G4:2 D4+A4:1 E4+B4:1 F4+C5:1 G4+D5:1 G#4+E5:.5 r:.5 G#4+E5:.5 r:.5 B4+G#5:.5 r:1.5 A4+C#5+E5+A5:3'), (CORDES, 80, 'A3+C4+E4:4 F3+A3+D4:4 E3+G#3+B3:4 A3+C#4+E4+A4:3'), (BASSE, 100, 'A2:2 A2:2 D2:1 D2:1 F2:1 F2:1 E2:1 E2:1 E2:1 r:1 A2:3')]),
 'cadeau': (112, 0, dict(g='x... x... x... x...', k='.... .... .... .... X...', S='.... .... .... .... x...', s='.... .... .... oxxX'), [
   (BOITE, 108, 'G5:1 E5:.5 G5:.5 C6:1 G5:1 A5:1 F5:.5 A5:.5 G5:1 r:1'), (CELESTA, 74, 'C5:1 G5:1 E5:1 C5:1 F5:1 C5:1 E5:1 r:1'), (CORDES, 104, 'r:8 F#3+A3+C4+Eb4:3.5'), (TROMBONE, 88, 'r:8 F#2:1 Eb2:1 C2:1.5')]),
 'expert': (100, 48, dict(t='x... .... x... .... x... x.xx X...', C='.... .... .... .... .... .... X...'), [
   (CHOEUR, 98, 'E4+G4+B4:4 E4+A4+C5:4 F#4+A4+B4+D#5:4 E4+G#4+B4+E5:4'), (HARPE, 100, 'E3:.5 G3:.5 B3:.5 E4:.5 G4:.5 B4:.5 E5:.5 G5:.5 A3:.5 C4:.5 E4:.5 A4:.5 C5:.5 E5:.5 A5:.5 C6:.5 B3:.5 D#4:.5 F#4:.5 A4:.5 B4:.5 D#5:.5 F#5:.5 A5:.5 G#5+B5+E6:4'), (TIMBALE, 104, 'E2:4 A2:4 B2:2 B2:.5 B2:.5 B2:.5 B2:.5 E2:4')]),
 'juke': (164, 0, dict(k='X... ..x. X... ..x. X... ..x. X...', s='.... X... .... X... .... X... X...', r='x.x. x.x. x.x. x.x. x.x. x.x. x...'), [
   (PIANO, 94, 'A4+C5:.5 A4+C5:.5 A4+C5:1 F4+A4:1 A4+C5:1 D5+F5:.5 D5+F5:.5 D5+F5:1 Bb4+D5:1 D5+F5:1 C5+E5:1 Bb4+D5:1 G4+D5:1 E4+C5:1 F4+A4+C5+F5:3'), (CONTREB, 112, 'F2:1 A2:1 C3:1 D3:1 Bb2:1 D3:1 F3:1 D3:1 C3:1 E3:1 G2:1 C3:1 F2:3'), (TENOR, 88, 'r:8 G4:.5 A4:.5 Bb4:1 B4:1 C5:1 F5:3')], .4),
 'paroles': (118, 0, dict(k='X... .... X... .x.. X... .... X... X...', s='.... X... .... X... .... X... .... ....', h='x.x. x.x. x.x. x.x. x.x. x.x.', C='X... .... .... .... .... .... .... X...'), [
   (PIANO, 96, 'C4+E4+G4:2 G3+B3+D4:2 A3+C4+E4:2 F3+A3+C4:2 C4+E4+G4:2 G3+B3+D4:1.5 r:2.5 C4+E4+G4+C5:4'), (EPIANO, 100, 'E5:.5 E5:.5 G5:1 D5:1.5 C5:.5 C5:.5 D5:.5 E5:1 A4:1 C5:1 E5:.5 E5:.5 G5:1 B5:1.5 r:2.5 C6:4'), (BASSE, 98, 'C2:2 G2:2 A2:2 F2:2 C2:2 G2:1.5 r:2.5 C2:4')]),
 'face': (132, 0, dict(k='X... X... X... X... X.X. X.X. X...', s='.... x... .... x... .... xxxx X...', t='.... .... .... .... xxxx xxxx X...', C='X... .... .... .... .... .... X...'), [
   (CUIVRES, 92, 'A3+E4+A4:.5 r:.5 A3+E4+A4:.5 C4+E4+C5:.5 r:1 B3+E4+B4:1 A3+E4+A4:.5 r:.5 A3+E4+A4:.5 C4+E4+C5:.5 r:1 D4+F4+D5:1 E4+A4+C5+E5:1 r:1 E4+G#4+B4+E5:1 r:1 A3+E4+A4+C#5:4'), (BASSE, 106, 'A2:.5 A2:.5 A2:.5 G2:.5 A2:1 E2:1 A2:.5 A2:.5 A2:.5 G2:.5 A2:1 D2:1 A2:.5 A2:.5 A2:1 E2:.5 E2:.5 E2:1 A2:4'), (TIMBALE, 100, 'r:8 A2:1 r:1 E2:1 r:1 A2:4')]),
 'fatal': (120, 0, dict(h='x.x. x.x. x.x. x.x. xxxx xxxx x...', k='X... .... X... .... X.X. X.X. X...', t='.... .... .... .... xxxx xxxx X...', C='.... .... .... .... .... .... X...'), [
   (PIZZ, 104, 'D5:.5 r:.5 A4:.5 r:.5 D5:.5 r:.5 A4:.5 r:.5 F5:.5 r:.5 A4:.5 r:.5 F5:.5 r:.5 A4:.5 r:.5 A5:.5 A5:.5 A5:.5 A5:.5 Bb5:.5 Bb5:.5 C#6:.5 C#6:.5 D6:1'), (CUIVRES, 92, 'r:4 D4+F4+A4:1 r:1 C4+E4+A4:1 r:1 Bb3+D4+G4:2 A3+C#4+G4:2 A3+D4+F#4+D5:4'), (BASSE, 104, 'D2:1 D2:1 F2:1 D2:1 Bb1:1 Bb1:1 A1:1 A1:1 G1:1 G1:1 A1:1 A1:1 D2:4')]),
 'pile': (126, 0, dict(W='x... x... x... x... .... .... X...', V='..x. ..x. ..x. ..x.', k='X... .... X... .... .... .... X...', C='.... .... .... .... .... .... X...'), [
   (MARIMBA, 104, 'E5:.5 r:.5 B4:.5 r:.5 E5:.5 G5:.5 B5:1 E5:.5 r:.5 B4:.5 r:.5 F#5:.5 A5:.5 B5:1 r:4 G#5+B5+E6:4'), (PIZZ, 98, 'E3:1 r:1 E3:1 r:1 A2:1 r:1 B2:1 r:1 r:4 E2+B2+E3:4'), (GLOCK, 66, 'r:3 B6:1 r:3 B6:1 r:4 E7:4'), (CUIVRES, 86, 'r:12 E4+G#4+B4+E5:3 r:1')]),
 'curseur': (104, 0, dict(h='x.x. x.x. x.x. x.x. x...', i='.... x... .... x...', k='X... ..x. X... ..x. X...', C='.... .... .... .... x...'), [
   (VIBRA, 96, 'C5:.5 D5:.5 E5:.5 F5:.5 G5:.5 A5:.5 B5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:1 G5:1 E5+G5+C6:4'), (CLARINETTE, 80, 'r:8 C5:4'), (PIZZ, 98, 'C3:1 G3:1 A2:1 E3:1 D3:1 A3:1 G2:1 B2:1 C3+E3+G3:3'), (HARPE, 66, 'r:4 r:4 C5:.25 E5:.25 G5:.25 C6:3')], .4),
 'coffre': (112, 0, dict(W='x.x. x.x. x.x. x.x. X...', k='X... .... X... .... X...', t='.... .... .... xxxx X...', C='.... .... .... .... X...'), [
   (PIZZ, 104, 'D3:1 F3:.5 A3:.5 G#3:1 A3:1 D3:1 F3:.5 A3:.5 Bb3:.5 A3:.5 G#3:.5 A3:.5 D3+A3+D4:4'), (VIBRA, 84, 'r:2 D5+G#5:1 r:1 r:2 C#5+G5:2 D5+F#5+A5:4'), (CONTREB, 104, 'D2:2 A2:2 D2:2 A2:1 C#3:1 D2:3'), (CUIVRES, 88, 'r:7 A3+C#4+G4:1 D4+F#4+A4+D5:4')]),
 'grille': (112, 0, dict(k='X... X... X... X... X...', c='.... x... .... x...', h='..x. ..x. ..x. ..x.'), [
   (EPIANO, 98, 'Eb4:.5 G4:.5 Bb4:.5 D5:.5 C5:.5 Ab4:.5 F4:.5 Ab4:.5 D4:.5 F4:.5 Bb4:.5 D5:.5 F5:.5 D5:.5 Bb4:.5 Ab4:.5 G4+Bb4+D5+Eb5:3'), (SYNTHB, 92, 'Eb2:1 Eb3:1 Ab2:1 Ab2:1 Bb2:1 Bb2:1 Bb1:1 D2:1 Eb2:3'), (CELESTA, 88, 'r:3.5 Eb6:.5 r:3.5 F6:.5 G6:.5 Bb6:2.5')]),
 'nioui': (120, 0, dict(W='x... .... x... .... x... x...', V='.... x... .... x...', k='x... x... x... x... x...', C='.... .... .... .... o...'), [
   (BASSON, 104, 'r:1 D3:1 r:1 D3:1 r:1 G2:1 r:1 G2:1 r:3'), (OCARINA, 88, 'B5:.5 G5:.5 r:1 B5:.5 G5:.5 r:1 C6:.5 A5:.5 r:1 D6:.5 A5:.5 r:1 B5:.5 G5:2.5'), (PIZZ, 92, 'G3+B3:1 r:1 G3+B3:1 r:1 A3+D4:1 r:1 A3+F#4:1 r:1 G3+B3+D4+G4:3')]),
 'marathon': (140, 0, dict(k='X... x... X... x... X... x... X... X.X. X...', s='.... x... .... x... .... x.x. xxxx xxxx X...', h='x.x. x.x. x.x. x.x. x.x. x.x.', C='X... .... .... .... .... .... .... .... X...'), [
   (CUIVRES, 92, 'D4+F#4+A4:1.5 D4+F#4+A4:.5 D4+G4+B4:2 E4+A4+C#5:1.5 E4+A4+C#5:.5 F#4+A4+D5:2 G4+B4+E5:1.5 G4+B4+E5:.5 G4+B4+D5:2 G4+A4+C#5+E5:3 r:1 F#4+A4+D5+F#5:4'), (BASSE, 106, 'D2:1 D3:1 G2:1 G3:1 A2:1 A3:1 D3:1 D2:1 E2:1 E3:1 G2:1 G3:1 A2:1 A2:1 A2:1 C#3:1 D2:4'), (CORDES, 82, 'r:8 E5:2 D5:2 C#5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 C#6:.5 D6:4')]),
}
def hauteur(n):
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', n); return 12 * (int(m[3]) + 1) + N[m[1]] + (m[2] == '#') - (m[2] == 'b')
def lire(s):  # -> [(début, durée, [notes])] en croches
    t, out = 0, []
    for x in s.split():
        a, d = x.split(':'); d = float(d)
        if a != 'r': out.append((t, d, [hauteur(n) for n in a.split('+')]))
        t += d
    return out, t
def compose(k):
    bpm, kit, bat, pistes, *sw = J[k]; bpm *= LENT; sw = sw[0] if sw else 0; T = 480
    tps = lambda e: int((e + (sw / 3 if abs(e % 1 - .5) < .01 else 0)) * T / 2)  # swing : la double croche du milieu arrive un peu après
    mid = mido.MidiFile(ticks_per_beat=T); ev = []; fin = 0
    for i, (prog, vol, notes) in enumerate(pistes):
        ch = i + (i >= 9); ev += [(0, 0, mido.Message('program_change', channel=ch, program=prog)), (0, 0, mido.Message('control_change', channel=ch, control=10, value=[64, 44, 84, 54, 74][i % 5])), (0, 0, mido.Message('control_change', channel=ch, control=91, value=48))]
        l, long = lire(notes); fin = max(fin, long)
        for t, d, ns in l:
            for n in ns: ev += [(tps(t), 2, mido.Message('note_on', channel=ch, note=n, velocity=min(115, vol + (4 if t % 2 == 0 else 0)))), (max(tps(t) + 20, tps(t + d) - 14), 1, mido.Message('note_off', channel=ch, note=n))]
    ev.append((0, 0, mido.Message('program_change', channel=9, program=kit)))
    for c, p in bat.items():
        for i, x in enumerate(p.replace(' ', '')):
            if x != '.': ev += [(tps(i / 2), 2, mido.Message('note_on', channel=9, note=D[c], velocity={'X': 100, 'x': 78, 'o': 50}[x] - (22 if c in 'hCSo' else 0))), (tps(i / 2) + 60, 1, mido.Message('note_off', channel=9, note=D[c]))]
    tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(bpm))); a = 0
    for t, _, m in sorted(ev, key=lambda e: e[:2]): tr.append(m.copy(time=t - a)); a = t
    tr.append(mido.MetaMessage('end_of_track', time=T * 2)); return mid, fin * 30 / bpm
def rendre(k):
    """Même studio que les autres sons : deux orchestres superposés, un souffle d'entrée, un impact sur la note finale, la salle qui applaudit."""
    import numpy as np, sons as O, studio_son as S
    mid, dur = compose(k); y = O.norm(S.jouer(mid, dur)); bpm = J[k][0] * LENT; fin = max(sum(float(x.split(':')[1]) for x in p[2].split()[:-1]) for p in J[k][3]) * 30 / bpm; vif = bpm > 112 * LENT
    s = O.norm(O.prise('reverse-whoosh-short-soft')); a = min(.45, len(s) / S.SR - .04); out = S.pose(s[-int((a + .04) * S.SR):] * S.db(-13), y, a); out = S.pose(out, O.norm(O.prise('boom-hit-soft')), a + fin, -11 if vif else -14); out = S.pose(out, O.norm(O.prise('shimmer-short-soft' if vif else 'shimmer-medium-soft')), a + fin, -19)
    c = O.claps(2.4); out = S.pose(out, c * np.interp(np.arange(len(c)) / S.SR, [0, .3, .9, 2.4], [0, 1, .8, 0])[:, None], a + fin + .05, -17); t = a + dur + 1.1; x = S.master(S.reverbe(out, .2, 1.3)[:int(t * S.SR)], -16); return k, round(S.ecrire(S.fondu(x, .01, 1.1), f'{SORTIE}/{k}.mp3', '112k'), 2)
if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    with ProcessPoolExecutor(8) as p:
        for r in p.map(rendre, sys.argv[1:] or J): print(*r, end='  ')
    print()
