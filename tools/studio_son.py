"""Le studio son du Grand Quizz : rendu des partitions, voix de la foule, réverbération et mastering.
Utilisé par tools/sons.py et tools/jingles.py. Il faut numpy, mido, fluidsynth et ffmpeg.
Deux banques d'instruments sont superposées : FluidR3 GM (MIT) et GeneralUser GS (libre), dont le chemin est donné par GU=…"""
import numpy as np, subprocess, os, tempfile, zlib
SR = 44100; FLUID = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; GU = os.environ.get('GU', '')
db = lambda x: 10 ** (x / 20)
def lire(f, vitesse=1.0):
    r = ['-af', f'asetrate=44100*{vitesse},aresample=44100'] if vitesse != 1 else []
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', '44100'] + r + ['-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(p, '<f4').reshape(-1, 2).astype('f8')
def zero(s): return np.zeros((int(s * SR), 2))
def pose(dest, x, t=0, gain=0, pan=0):
    """Ajoute x dans dest à l'instant t (secondes), gain en dB, pan de -1 à 1. Agrandit dest si besoin."""
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x, x], 1); fin = i + len(x)
    if fin > len(dest): dest = np.concatenate([dest, np.zeros((fin - len(dest), 2))])
    dest[i:fin] += x * db(gain) * np.array([min(1, 1 - pan), min(1, 1 + pan)]); return dest
def fondu(x, entree=.005, sortie=.05):
    x = x.copy(); a, b = int(entree * SR), int(sortie * SR)
    if a: x[:a] *= (np.linspace(0, 1, a) ** 1.0)[:, None]
    if b: x[-b:] *= (np.cos(np.linspace(0, np.pi, b)) * .5 + .5)[:, None]
    return x
def eq(x, *bandes):
    """bandes : (fréquence, gain dB, largeur en octaves) en cloche, ('bas', f) coupe-bas, ('haut', f) coupe-haut, ('air', f, dB), ('grave', f, dB)."""
    n = len(x); X = np.fft.rfft(x, axis=0); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1); g = np.ones_like(f)
    for b in bandes:
        if b[0] == 'bas': g *= 1 / np.sqrt(1 + (b[1] / f) ** 6)
        elif b[0] == 'haut': g *= 1 / np.sqrt(1 + (f / b[1]) ** 6)
        elif b[0] == 'air': g *= db(b[2] / (1 + (b[1] / f) ** 3))
        elif b[0] == 'grave': g *= db(b[2] / (1 + (f / b[1]) ** 3))
        else: g *= db(b[1] * np.exp(-.5 * (np.log2(f / b[0]) / (b[2] / 2)) ** 2))
    return np.fft.irfft(X * g[:, None], n, axis=0)
IRS = {}
def salle(duree=1.4, sombre=5200, avance=.018, graine=3):
    """Réponse d'une salle : premières réflexions puis queue diffuse, plus sombre avec le temps, différente à gauche et à droite."""
    k = (duree, sombre, avance)
    if k in IRS: return IRS[k]
    r = np.random.default_rng(graine); n = int(duree * SR); t = np.arange(n) / SR; q = r.standard_normal((n, 2)) * np.exp(-6.9 * t / duree)[:, None]
    q = eq(q, ('bas', 220), ('haut', sombre)); q2 = eq(q, ('haut', sombre * .4)); m = np.clip(t / duree * 2, 0, 1)[:, None]; q = q * (1 - m) + q2 * m; e = n // 8; q[-e:] *= np.linspace(1, 0, e)[:, None]
    p = int(avance * SR); ir = np.concatenate([np.zeros((p, 2)), q])
    for _ in range(9): i = int(r.uniform(.006, .07) * SR); ir[i, r.integers(2)] += r.uniform(.5, 1.3) * np.sqrt((q ** 2).mean()) * 30
    IRS[k] = ir / np.sqrt((ir ** 2).sum()) * 1.0; return IRS[k]
def reverbe(x, dose=.2, duree=1.4, sombre=5200, boucle=False):
    ir = salle(duree, sombre)
    if boucle:
        n = len(x); b = np.zeros((max(n, len(ir)), 2)); b[:len(ir)] = ir; w = np.zeros((n, 2))
        for i in range(0, len(b), n): s = b[i:i + n]; w[:len(s)] += s
        return x + dose * np.fft.irfft(np.fft.rfft(x, axis=0) * np.fft.rfft(w, axis=0), n, axis=0)
    n = len(x) + len(ir); N = 1 << int(np.ceil(np.log2(n))); y = np.fft.irfft(np.fft.rfft(x, N, axis=0) * np.fft.rfft(ir, N, axis=0), N, axis=0)[:n] * dose; y[:len(x)] += x; return y
def large(x, k=1.3): m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * k; return np.stack([m + s, m - s], 1)
def fort(x, fen=.3):
    """Niveau perçu : la moyenne de la fenêtre la plus forte, graves atténués."""
    y = eq(x, ('bas', 90), ('air', 2500, 3)).mean(1) ** 2 if len(x) > 200 else x.mean(1) ** 2; n = min(len(y), int(fen * SR)); c = np.concatenate([[0], np.cumsum(y)]); return 10 * np.log10(max(1e-12, ((c[n:] - c[:-n]) / n).max()))
def limiter(x, plafond=.84, boucle=False):
    """Limiteur doux avec anticipation : réduit les pointes sans les écraser."""
    a = np.abs(x).max(1); w = int(.004 * SR); g = np.minimum(1, plafond / np.maximum(a, 1e-9))
    p = np.concatenate([g[-w * 12:], g, g[:w * 12]]) if boucle else np.pad(g, w * 12, constant_values=1)
    for d in (1, 2, 4, 8, 16, 32, 64, 128): p = np.minimum(p, np.minimum(np.roll(p, d), np.roll(p, -d)))
    k = np.hanning(w * 4); k /= k.sum(); p = np.convolve(p, k, 'same')[w * 12:-w * 12]; y = x * p[:, None]; return np.clip(y, -.95, .95)
def master(x, niveau=-15, boucle=False, chaleur=.25, fen=.3):
    x = x - x.mean(0); 
    if not boucle: x = np.concatenate([x, np.zeros((64, 2))])
    x = x * db(niveau - fort(x, fen)); x = (1 - chaleur) * x + chaleur * np.tanh(x * 1.6) / 1.35; return limiter(x, boucle=boucle)
def ecrire(x, f, debit='128k', garde=.12, boucle=False):
    """Une boucle est écrite avec un peu de sa fin devant et de son début derrière : la reprise tombe juste quel que soit le décalage du MP3."""
    if boucle: g = int(garde * SR); x = np.concatenate([x[-g:], x, x[:g]])
    os.makedirs(os.path.dirname(f), exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', debit, '-joint_stereo', '1', f], input=x.astype('<f4').tobytes(), check=True); return len(x) / SR
# --- instruments
def jouer(mid, dur, boucle=None, chorus=True):
    """Rend une partition avec les deux banques. boucle : durée exacte ; la résonance de la fin est repliée sur le début."""
    out = None
    with tempfile.TemporaryDirectory() as d:
        mid.save(d + '/a.mid')
        for i, sf in enumerate([FLUID] + ([GU] if GU else [])):
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.4', '-r', '44100', '-R', '0', '-C', '1' if chorus else '0', '-F', f'{d}/{i}.wav', sf, d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            x = lire(f'{d}/{i}.wav') * (1 if i == 0 else .62)
            if out is None: out = x
            else: n = max(len(out), len(x)); out = np.pad(out, ((0, n - len(out)), (0, 0))) + np.pad(x, ((0, n - len(x)), (0, 0)))
    if boucle:
        n = int(round(boucle * SR)); y = np.zeros((n, 2))
        for i in range(0, len(out), n): s = out[i:i + n]; y[:len(s)] += s
        return y
    return out[:int((dur + 1.6) * SR)]
# --- la foule
FORM = dict(ou=(310, 790, 2300), o=(420, 800, 2500), a=(760, 1250, 2600), e=(560, 1750, 2550), i=(300, 2150, 2950), m=(260, 900, 2100))
def voix(f0, voyelles, dur, r, souffle=.12):
    """Une voix chantée ou criée : f0 et voyelles en points [(instant de 0 à 1, valeur)]."""
    n = int(dur * SR); u = np.linspace(0, 1, n); k = n // 1200 + 2; bruit = np.interp(u, np.linspace(0, 1, k), r.standard_normal(k)); lent = np.interp(u, np.linspace(0, 1, 7), r.standard_normal(7))
    f = np.interp(u, *zip(*f0)) * (1 + .012 * bruit + .018 * lent); ph = 2 * np.pi * np.cumsum(f) / SR; F = np.stack([np.interp(u, [v[0] for v in voyelles], [FORM[v[1]][j] for v in voyelles]) for j in range(3)]) * r.uniform(.94, 1.12); y = np.zeros(n); pas = 64; fc = f[::pas]; Fc = F[:, ::pas]; uc = np.arange(n) / pas
    for h in range(1, int(min(34, 5200 / f.min()))):
        w = h * fc; a = sum(g / (1 + ((w - Fc[j]) / b) ** 2) for j, (g, b) in enumerate(((1, 95), (.55, 120), (.22, 190)))) / h ** .55; y += np.interp(uc, np.arange(len(a)), a) * np.sin(h * ph + r.uniform(0, 6.28))
    b = r.standard_normal(n); b = eq(np.stack([b, b], 1), (F[0].mean(), 14, 1.1), (F[1].mean(), 12, .8), ('haut', 4200), ('bas', 250))[:, 0]; y /= np.abs(y).max() + 1e-9; return y + souffle * b / (np.abs(b).max() + 1e-9)
def foule(n, dur, graine, contour, voyelles, etale=.12, registre=((105, 165), (190, 290)), souffle=.12, attaque=.09, sortie=.45):
    r = np.random.default_rng(graine); out = zero(dur + etale + .1)
    for i in range(n):
        lo, hi = registre[i % 2]; b = r.uniform(lo, hi); d = dur * r.uniform(.82, 1); y = voix([(t, b * v * r.uniform(.95, 1.05)) for t, v in contour], voyelles, d, r, souffle); m = len(y); e = np.minimum(1, np.arange(m) / (attaque * r.uniform(.7, 1.6) * SR)) * np.minimum(1, (m - np.arange(m)) / (sortie * SR)) ** 1.3
        out = pose(out, y * e, abs(r.normal(0, etale)) * .9, r.uniform(-7, 0), r.uniform(-.85, .85))
    return out / np.sqrt(n)
def bruit(dur, graine=1): return np.random.default_rng(graine).standard_normal((int(dur * SR), 2)) * .3
def sinus(f, dur, decroit=4., partiels=((1, 1),)):
    t = np.arange(int(dur * SR)) / SR; f = np.interp(t, *zip(*f)) if isinstance(f, list) else np.full(len(t), float(f)); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(a * np.sin(k * ph) * np.exp(-decroit * t * (1 + (k - 1) * .35)) for k, a in partiels); return fondu(np.stack([y, y], 1), .003, min(.05, dur / 3))
graine = lambda s: zlib.crc32(s.encode()) & 0xffff
