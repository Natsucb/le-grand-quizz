"""Cherche des images pour les œuvres du blind test écran qui n'en ont pas encore, et les ajoute à data/oeuvres.js.

  python3 tools/oeuvres.py                       les œuvres sans images
  python3 tools/oeuvres.py "Série|Charmed" "Charmed générique 1998"   refait une œuvre avec une autre recherche

Demande Pillow et numpy. Regardez toujours le résultat : YouTube propose parfois un remake ou une parodie.
Pour retirer une vue (logo, écran noir), effacez son numéro dans data/oeuvres.js : m123 devient m23."""
import io, json, re, subprocess, sys, unicodedata, urllib.error, urllib.parse, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
RACINE = Path(__file__).resolve().parent.parent; FIC = RACINE / 'data/oeuvres.js'
TAILLES = [('m', 'maxres'), ('h', 'hq720_'), ('s', 'sd'), ('q', 'hq')]
VIDE = set('le la les l de du des d et the of a an un une en au aux and to in film serie'.split())
NON = re.compile(r'react|critique|review|explained|expliqu|cover|karaok|top \d|parod|fan.?made|recap|podcast|interview|making|lego|walkthrough|tuto|analyse|lyrics|parole|piano|remix|playlist|full album|compilation|quiz|blind|theor|instrumental|soundtrack|concept', re.I)
OUI = re.compile(r'bande.?annonce|trailer|teaser|opening|g[ée]n[ée]rique|extrait|clip|gameplay|intro|offici', re.I)
QUOI = {'Film': 'bande annonce film', 'Série': 'série générique', 'Anime': 'anime opening', 'Dessin animé': 'dessin animé générique', 'Disney': 'Disney bande annonce', 'Jeu vidéo': 'jeu vidéo trailer'}


def mots(s):
    s = unicodedata.normalize('NFD', s.lower().replace('œ', 'oe'))
    return re.sub('[^a-z0-9]+', ' ', ''.join(c for c in s if not unicodedata.combining(c))).split()


def cherche(q):
    u = 'https://www.youtube.com/results?hl=fr&gl=FR&search_query=' + urllib.parse.quote(q)
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'fr-FR,fr;q=0.9', 'Cookie': 'SOCS=CAI'})
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', urllib.request.urlopen(r, timeout=20).read().decode('utf8', 'ignore'), re.S)
    out, pile = [], [json.loads(m[1])] if m else []
    while pile:
        o = pile.pop()
        if isinstance(o, dict):
            v = o.get('videoRenderer')
            if v and 'videoId' in v:
                t = lambda k: ''.join(x['text'] for x in v.get(k, {}).get('runs', []))
                out.append((v['videoId'], t('title'), t('ownerText'), v.get('lengthText', {}).get('simpleText', '0')))
            pile += list(o.values())[::-1]
        elif isinstance(o, list): pile += o[::-1]
    return out[:12]


def note(o, v, rang):
    m = [x for x in mots(o) if x not in VIDE] or mots(o); t = set(mots(v[1])); d = 0
    for x in re.findall(r'\d+', v[3]): d = d * 60 + int(x)
    return 4 * sum(x in t for x in m) / len(m) + bool(OUI.search(v[1])) - 2.5 * bool(NON.search(v[1])) - 1.5 * (d > 420 or d < 15) - .12 * rang


def vues(i):
    for lettre, nom in TAILLES:
        try: return lettre, [Image.open(io.BytesIO(urllib.request.urlopen(f'https://i.ytimg.com/vi/{i}/{nom}{k}.jpg', timeout=15).read())).convert('L') for k in (1, 2, 3)]
        except urllib.error.HTTPError: pass
    return None, []


def cadre(ims):
    """Les bandes noires communes aux trois vues : gauche, haut, largeur, hauteur, puis la forme."""
    w, h = ims[0].size; m = np.max([np.asarray(i.resize((320, 180)), float) for i in ims], 0)
    l, c = np.percentile(m, 96, axis=1) > 26, np.percentile(m, 96, axis=0) > 26
    if l.sum() < 63 or c.sum() < 100: return [0, 0, 1, 1, round(w / h, 3)]
    bord = lambda b, n: (np.argmax(b) / n + (.006 if b.argmax() > 1 else 0), 1 - np.argmax(b[::-1]) / n - (.006 if b[::-1].argmax() > 1 else 0))
    (x0, x1), (y0, y1) = bord(c, 320), bord(l, 180)
    return [round(float(v), 4) for v in (x0, y0, x1 - x0, y1 - y0)] + [round(float(w * (x1 - x0) / (h * (y1 - y0))), 3)]


def ligne(s, o, q=None):
    L = cherche(q or f'{o} {QUOI.get(s, s)}')
    for _, v in sorted(((-note(o, v, k), v) for k, v in enumerate(L)), key=lambda x: x[0]):
        t, ims = vues(v[0])
        if not t: continue
        a = [np.asarray(i.resize((160, 90)), float) for i in ims]; bonnes = [str(k + 1) for k, x in enumerate(a) if x.std() > 11 and x.mean() > 15]
        if not bonnes: continue
        print(f'{o} : {v[1]} ({v[2]})', flush=True)
        return '|'.join([s, o, v[0], t + ''.join(bonnes), ','.join(f'{x:g}' for x in cadre(ims)), re.sub(r'\s*[|/].*|[`\\$]', '', v[2])[:28].strip()])
    print(o, ': rien trouvé', flush=True)


if __name__ == '__main__':
    tete, corps = FIC.read_text(encoding='utf8').split('`\n', 1); D = {'|'.join(l.split('|')[:2]): l for l in corps.split('\n`')[0].split('\n')}
    if len(sys.argv) > 1: voulues = [(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)]
    else:
        js = "import L from './data/ecran.js'; console.log(JSON.stringify([...new Set(L.map(x => x.s + '|' + x.o))]))"
        toutes = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], cwd=RACINE, capture_output=True, text=True, check=True).stdout)
        voulues = [(k, None) for k in toutes if k not in D]
    for k, q in voulues:
        l = ligne(*k.split('|'), q)
        if l: D[k] = l
    FIC.write_text(tete + '`\n' + '\n'.join(D.values()) + '\n`;\n', encoding='utf8'); print(len(D), 'œuvres avec images')
