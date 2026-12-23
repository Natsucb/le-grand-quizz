"""Sons doux du Grand Quizz : bonnes et mauvaises réponses, fin du temps, buzzers des équipes. python3 tools/sons_doux.py"""
import numpy as np, subprocess, os, wave, tempfile
SR = 44100; rng = np.random.default_rng(11)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'sounds')
T = lambda d: np.arange(int(SR * d)) / SR
midi = lambda n: 440 * 2 ** ((n - 69) / 12)
def lp(x, fc, o=4): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** o), len(x))
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)
def add(b, x, at, g=1): i = int(at * SR); n = min(len(x), len(b) - i); b[i:i + n] += x[:n] * g
def monte(t, a): return np.sin(np.pi / 2 * np.minimum(1, t / a)) ** 2   # attaque arrondie, sans claquement
def finit(x, r=.08): n = int(r * SR); x = x.copy(); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2; return x
def salle(x, mix=.16, d=.55, fc=3200):   # petite réverbération feutrée
    t = T(d); ir = lp(rng.standard_normal(len(t)) * np.exp(-t * 8 / d) * monte(t, .012), fc); n = len(x) + len(ir)
    w = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n); y = np.zeros(n); y[:len(x)] = x
    return y + w / (np.abs(w).max() + 1e-9) * mix * np.abs(x).max()
def partiels(n, d, l, a=.004):   # somme de partiels [rapport, niveau, durée de décroissance]
    t = T(d); f = midi(n); return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t / q) for r, g, q in l) * monte(t, a)
marimba = lambda n, d=.9: partiels(n, d, [(1, 1, .24), (3.93, .2, .06), (9.2, .05, .02)], .003)
celesta = lambda n, d=1.4: partiels(n, d, [(1, 1, .42), (2, .22, .25), (3, .06, .14), (4.02, .1, .1)], .004)
feutre = lambda n, d=.8: lp(partiels(n, d, [(1, 1, .22), (2, .4, .14), (3, .16, .08), (4, .06, .05)], .008), 1400)
def corde(n, d=1.1): t = T(d); f = midi(n); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.6 + 1.5 * k)) / k ** 1.5 for k in range(1, 9)) * monte(t, .003)
def flute(n, d, vib=.004):
    t = T(d); p = 2 * np.pi * np.cumsum(midi(n) * (1 + vib * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .2))) / SR
    s = np.sin(p) + .16 * np.sin(2 * p) + .06 * np.sin(3 * p) + .05 * bp(rng.standard_normal(len(t)), 900, 3000)
    return finit(s * monte(t, .035), .09)
def goutte(f0, f1, d=.16): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** 1.6) / SR) * monte(t, .006) * np.exp(-t * 14)
def save(nom, x, rms=.15, crete=.8):   # même volume ressenti pour tous
    x = finit(x, .12); n = int(.05 * SR); fort = np.sqrt(np.convolve(x * x, np.ones(n) / n, 'valid').max()); x = x * min(rms / fort, crete / np.abs(x).max())
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp: w = tmp.name
    with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-b:a', '128k', f'{OUT}/{nom}.mp3'], check=True); os.remove(w)
def suite(l, d): b = np.zeros(int(SR * d)); [add(b, x, at, g) for x, at, g in l]; return b

# Réponses
save('juste', salle(suite([(marimba(n, 1.4) + .55 * celesta(n), i * .095, .8 + .07 * i) for i, n in enumerate((67, 72, 76, 79))] + [(celesta(84), .38, .35)], 1.5)), .2)
save('faux', salle(suite([(feutre(65) + .3 * feutre(53), 0, 1), (feutre(60) + .35 * feutre(48), .21, 1)], 1.0), .12), .2)
save('points', salle(suite([(marimba(76, .5), 0, .8), (marimba(83, .6), .075, 1)], .65), .1, .3), .17)
save('temps', salle(suite([(celesta(n) + .5 * marimba(n - 12, 1.4), i * .24, 1 - .08 * i) for i, n in enumerate((72, 69, 65))], 1.6)), .2)

# Buzzers des équipes : huit timbres faciles à distinguer
save('buzz-marimba', salle(suite([(marimba(n), i * .1, 1) for i, n in enumerate((60, 67, 72))], .95)), .26)
save('buzz-clochette', salle(suite([(celesta(84), 0, .9), (celesta(88), .13, .9)], 1.1)), .22)
save('buzz-harpe', salle(suite([(corde(n), i * .055, .75 + .05 * i) for i, n in enumerate((60, 64, 67, 71, 74, 79))], 1.25), .2), .24)
save('buzz-flute', salle(suite([(flute(72, .17), 0, .9), (flute(79, .42), .15, 1)], .7), .2), .2)
save('buzz-goutte', salle(suite([(goutte(420, 980), 0, 1), (goutte(520, 1250), .17, .9), (goutte(380, 880), .33, .8)], .6), .22), .26)
save('buzz-coucou', salle(suite([(flute(76, .2, 0), 0, 1), (flute(72, .34, 0), .27, 1)], .75), .2), .2)
t = T(1.5); save('buzz-bol', salle(sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, g, q in ((262, 1, .6), (264.5, .6, .6), (709, .38, .35), (1330, .12, .18))) * monte(t, .006), .14), .26)
def voix(f0, f1, d): t = T(d); p = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR; s = sum(np.sin(k * p) / k ** 1.3 for k in range(1, 9)); return lp(s, 1500) * np.sin(np.pi * t / d) ** .7
save('buzz-hibou', salle(suite([(voix(330, 350, .16), 0, .8), (voix(370, 300, .42), .22, 1)], .75), .2), .24)
