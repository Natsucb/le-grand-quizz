#!/usr/bin/env python3
"""Repère la même information posée dans deux épreuves (même réponse, mêmes mots importants) et écrit data/jumeaux.js.
À lancer après chaque ajout de questions."""
import re, unicodedata, collections, pathlib
D = pathlib.Path(__file__).resolve().parent.parent / 'data'
VIDES = set("la le les l un une des du de d a au aux en et ou est sont quel quelle quels quelles qui que quoi dans sur pour par avec sans se s son sa ses ce cet cette ces c il elle on n ne pas plus nom nomme appelle appelez t y dont comment combien ou quand fait faire a ont etre etait premier premiere pays ville film serie chanson chanteur groupe jeu personnage prenom capitale couleur auteur animal annee celebre nombre classique prenom metier".split())
def norme(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')) if unicodedata.category(c) != 'Mn')
def mots(s): return {w.rstrip('s') for w in re.findall(r'[a-z0-9]+', norme(s)) if (w not in VIDES and len(w) > 2) or w.isdigit()}
CASES = {'rafale': (0, 1), 'echelle': (0, 1), 'marathon': (0, 1), 'buzz': (1, 2), 'qcm': (1, 2), 'serieux': (1, 2), 'pari': (2, 3)}
Q = []
for b, (q, r) in CASES.items():
    for l in (D / f'{b}.js').read_text(encoding='utf8').split('\n'):
        l = l.strip()
        if l and not re.match(r'//|export|`|#', l): p = [x.strip() for x in l.split('|')]; Q.append((b, p[q], mots(p[q]), mots(p[r])))
index, chef = collections.defaultdict(list), list(range(len(Q)))
def tete(i):
    while chef[i] != i: i = chef[i]
    return i
for i, (b, q, m, r) in enumerate(Q):
    vus = set()
    for w in r:
        for j in index[w]:
            if j in vus: continue
            vus.add(j); m2, r2 = Q[j][2], Q[j][3]; k = len(m & m2)
            if k and k / min(len(m), len(m2)) >= .6 and k / max(len(m), len(m2)) >= .34 and len(r & r2) / min(len(r), len(r2)) >= .6: chef[tete(i)] = tete(j)
        index[w].append(i)
G = collections.defaultdict(list)
for i in range(len(Q)): G[tete(i)].append(i)
L = ['|'.join(f'{Q[i][0]}~{Q[i][1]}' for i in g) for g in G.values() if len(g) > 1]
(D / 'jumeaux.js').write_text('// Écrit par tools/jumeaux.py : les questions d’une même ligne demandent la même chose, une seule sort.\nexport default `\n' + '\n'.join(L) + '\n`;\n', encoding='utf8')
print(len(Q), 'questions,', len(L), 'groupes de jumelles')
