"""À lancer avant chaque mise en ligne : python3 tools/version.py
Écrit dans index.html une adresse par version pour chaque fichier (…?v=empreinte). Un navigateur ne peut donc plus mélanger anciens et nouveaux fichiers."""
import hashlib, json, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R)
h = hashlib.sha1()
for d in ('modeles', 'img/masc'):
    for f in sorted(os.listdir(d)): h.update(f.encode() + open(f'{d}/{f}', 'rb').read())
m = open('js/mascottes.js', encoding='utf8').read()
open('js/mascottes.js', 'w', encoding='utf8').write(re.sub(r"TIRAGE = '\w+'", f"TIRAGE = '{h.hexdigest()[:8]}'", m))
F = [f'js/{f}' for f in sorted(os.listdir('js')) if f != 'app.js'] + [f'data/{f}' for f in sorted(os.listdir('data')) if f.endswith('.js')] + ['vendor/qrcode.mjs', 'vendor/three.mjs']  # vendor/jsqr-1.4.0.js porte sa version dans son nom
v = lambda f: f + '?v=' + hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
s = open('index.html', encoding='utf8').read()
carte = '<script type="importmap">' + json.dumps({'imports': {'./' + f: './' + v(f) for f in F}}, separators=(',', ':')) + '</script>'
s = re.sub(r'<script type="importmap">.*?</script>', lambda m: carte, s)
for f in ('css/style.css', 'css/ile.css', 'css/tele.css', 'css/neon.css', 'js/app.js'): s = re.sub(re.escape(f) + r'(\?v=\w+)?"', v(f) + '"', s)
open('index.html', 'w', encoding='utf8').write(s); print(len(F) + 5, 'fichiers')
