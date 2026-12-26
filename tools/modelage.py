"""La pâte à modeler du Grand Quizz : des volumes qui se fondent les uns dans les autres, transformés en maillages légers.
Repère : x vers la droite, y vers le haut (le sol à 0), z vers nous. Une mascotte mesure environ 1,8. Un volume est une fonction qui rend, pour chaque point, la distance à sa peau (négative dedans)."""
import json, os, numpy as np
from skimage.measure import marching_cubes
import fast_simplification
F = np.float32
A = lambda *v: np.array(v, F)

# ---------- volumes simples
def rot(x=0, y=0, z=0):
    x, y, z = np.radians([x, y, z]); cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])).astype(F)
def L(P, c, R=None): q = P - A(*c); return q if R is None else q @ R
def ell(c, r, R=None):
    r = A(*r)
    def f(P): q = L(P, c, R); a = np.linalg.norm(q / r, axis=1); b = np.linalg.norm(q / (r * r), axis=1); return a * (a - 1) / np.maximum(b, 1e-6)
    return f
boule = lambda x, y, z, r: (lambda P: np.linalg.norm(P - A(x, y, z), axis=1) - r)
def fut(a, b, ra, rb=None):   # un boudin, plus ou moins gros à chaque bout
    rb = ra if rb is None else rb; a, b = A(*a), A(*b); d = b - a; l = float(d @ d)
    def f(P): q = P - a; t = np.clip(q @ d / l, 0, 1); return np.linalg.norm(q - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)
    return f
def lisse(pts, n=24):   # courbe qui passe par tous les points
    p = np.array(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); S = len(p) - 3; o = []
    for t in np.linspace(0, S, n + 1):
        i = min(int(t), S - 1); u = t - i; a, b, c, d = p[i:i + 4]; o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(o, F)
def ver(pts, n=18):   # boudin courbe : points [x, y, z, rayon]
    c = lisse(pts, n)
    def f(P):
        o = np.full(len(P), 9, F)
        for a, b in zip(c[:-1], c[1:]): o = np.minimum(o, fut(a[:3], b[:3], a[3], b[3])(P))
        return o
    return f
def boite(c, d, r, R=None):
    d = A(*d) - r
    def f(P): q = np.abs(L(P, c, R)) - d; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    return f
def tore(c, R0, r, R=None, e=(1, 1)):   # anneau couché ; e l'étire en x et z
    def f(P): q = L(P, c, R); a = np.hypot(q[:, 0] / e[0], q[:, 2] / e[1]) - R0; return np.hypot(a * min(e), q[:, 1]) - r
    return f
def poly2(pts):   # distance signée à un contour plat fermé
    v = np.array(pts, F); w = np.roll(v, 1, 0)
    def f(x, y):
        p = np.stack([x, y], 1).astype(F); d = np.full(len(p), 1e9, F); s = np.ones(len(p), F)
        for a, b in zip(v, w):
            e = b - a; q = p - a; h = np.clip(q @ e / max(float(e @ e), 1e-12), 0, 1); r = q - h[:, None] * e; d = np.minimum(d, (r * r).sum(1))
            c = np.stack([p[:, 1] >= a[1], p[:, 1] < b[1], e[0] * q[:, 1] > e[1] * q[:, 0]]); s = np.where(c.all(0) | (~c).all(0), -s, s)
        return s * np.sqrt(d)
    return f
def tour(profil, plat=1, c=(0, 0, 0), R=None, n=34, vif=False):   # corps tourné : profil [rayon, hauteur] de haut en bas
    k = np.array(profil, F) if vif else lisse([[*p, 0] for p in profil], n)[:, :2]; k[:, 0] = np.maximum(k[:, 0], 0); m = k[::-1] * A(-1, 1); g = poly2(np.vstack([k, m]))
    def f(P): q = L(P, c, R); return g(np.hypot(q[:, 0], q[:, 2] / plat), q[:, 1]) * min(1, plat)
    return f
def galette(pts, ep, z=0, r=.02, c=(0, 0, 0), R=None, courbe=True, n=48):   # une forme plate découpée, avec une épaisseur et des bords ronds
    k = lisse([*[[*p, 0] for p in pts], [*pts[0], 0]], n)[:-1, :2] if courbe else pts; g = poly2(k)
    def f(P): q = L(P, c, R); a = np.stack([g(q[:, 0], q[:, 1]) + r, np.abs(q[:, 2] - z) - ep / 2 + r], 1); return np.linalg.norm(np.maximum(a, 0), axis=1) + np.minimum(a.max(1), 0) - r
    return f

# ---------- assembler
def su(k, *l):   # union fondue
    def f(P):
        d = l[0](P)
        for g in l[1:]: e = g(P); h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k * .25
        return d
    return f
def un(*l): return lambda P: np.minimum.reduce([g(P) for g in l])
def inter(k, *l): g = su(k, *[(lambda q: lambda P: -q(P))(q) for q in l]); return lambda P: -g(P)
def ote(k, a, *l):   # creuse a avec chaque volume de l
    return inter(k, a, *[(lambda q: lambda P: -q(P))(q) for q in l])
mir = lambda f: (lambda P: f(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)))
gonfle = lambda f, e: (lambda P: f(P) - e)
def bosse(f, g): return lambda P: f(P) - g(P)   # relief : g(P) pousse la peau vers l'extérieur
def bouge(f, c, R=None, s=1): return lambda P: f(L(P, c, R) / s) * s
def peau(f, forme, e=.007, k=.01, devant=True):   # une pièce posée sur la peau de f, découpée par forme
    return inter(k, gonfle(f, e), forme, *([lambda P: -P[:, 2]] if devant else []))
def colonne(g, z=0, c=(0, 0), s=1): return lambda P: g((P[:, 0] - c[0]) / s, (P[:, 1] - c[1]) / s) * s   # forme plate prolongée vers l'avant
def bruit(P, f=6, g=1):
    a = P * f; r = np.random.default_rng(g).uniform(0, 6.28, 9); return (np.sin(a[:, 0] + r[0] + 1.7 * np.sin(a[:, 1] * .8 + r[1])) * np.sin(a[:, 1] * 1.1 + r[2] + 1.3 * np.sin(a[:, 2] + r[3])) * np.sin(a[:, 2] * .9 + r[4] + 1.5 * np.sin(a[:, 0] * 1.2 + r[5])))
pas = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---------- maillage
BORNES = [A(-1.5, -1.5, -1.4), A(1.5, 2.8, 1.4)]   # où chercher les volumes
def pente(f, P, e=.0015):
    g = np.zeros_like(P)
    for i in range(3): d = np.zeros(3, F); d[i] = e; g[:, i] = f(P + d) - f(P - d)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
def mailler(f, h=.015, tris=2000, boites=None):
    b0, b1 = boites or BORNES; s = .06
    ax = [np.arange(b0[i], b1[i] + s, s, F) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); d = f(G); k = np.abs(d) < s * 1.2; k |= d < 0
    if not k.any(): raise ValueError('volume vide')
    lo, hi = G[k].min(0) - s, G[k].max(0) + s; B = 8; n = [int(np.ceil((hi[i] - lo[i]) / h / B)) for i in range(3)]
    c = np.stack(np.meshgrid(*[(np.arange(n[i]) * B + (B - 1) / 2) * h + lo[i] for i in range(3)], indexing='ij'), -1).reshape(-1, 3).astype(F); dc = f(c); act = np.abs(dc) < h * B * 1.12
    V = np.repeat(np.repeat(np.repeat(dc.reshape(n), B, 0), B, 1), B, 2); o = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), -1).reshape(-1, 3).astype(F) * h; idx = np.argwhere(act.reshape(n))
    for q in range(0, len(idx), 400):
        i = idx[q:q + 400]; p = (i[:, None] * B * h + lo + o[None]).reshape(-1, 3).astype(F); v = f(p).reshape(len(i), B, B, B)
        for (a, b, e), w in zip(i, v): V[a * B:a * B + B, b * B:b * B + B, e * B:e * B + B] = w
    v, t, _, _ = marching_cubes(V, 0, spacing=(h,) * 3, gradient_direction='ascent'); v = (v + lo).astype(F)
    for _ in range(3): v -= f(v)[:, None].clip(-h, h) * pente(f, v)
    if len(t) > tris: v, t = fast_simplification.simplify(v.astype(F), t.astype(np.uint32), target_count=int(tris), agg=3)
    v = v.astype(F)
    for _ in range(2): v -= f(v)[:, None].clip(-h / 2, h / 2) * pente(f, v)
    n = pente(f, v); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; nf = np.cross(b - a, c - a); sens = (nf * (n[t[:, 0]] + n[t[:, 1]] + n[t[:, 2]])).sum(1)
    if (sens > 0).mean() < .5: t = t[:, ::-1]
    aire = np.linalg.norm(nf, axis=1); t = t[aire > 1e-9]
    return v, t.astype(np.int64), n

class Modele:
    """Une sculpture : des pièces, chacune avec sa couleur (une zone de la palette ou un #code), et des repères pour les yeux, la bouche et les accessoires."""
    def __init__(s, nom, **infos): s.nom, s.infos, s.pieces, s.fixes = nom, infos, [], []
    def piece(s, nom, f, coul='c', mat='v', tris=1500, h=.015, couches=(), dans=None, pivot=None, ombre=True, os='corps', cache=None):
        """couches : [(couleur, f(P) de 0 à 1)], peintes l'une sur l'autre. dans : volume qui cache le dessous de la pièce. os : corps (fixe), bras, queue, tige, mache. cache : 'h', 'l' ou 'c', la pièce disparaît quand on porte un chapeau, des lunettes ou quelque chose au cou."""
        s.pieces.append(dict(n=nom, f=f, c=coul, m=mat, tris=tris, h=h, g=couches, dans=dans, p=pivot, o=os, sc=cache))
        if ombre and os == 'corps': s.fixes.append(f)
        return f
    def fard(s, f, x, y, r, coul='#FF6F8E', force=.62, deux=True):
        """Une touche de couleur fondue sur la peau."""
        for sg in ((1, -1) if deux else (1,)):
            R, N = 7, 22; P = [[sg * x, y]] + [[sg * x + np.cos(a) * r * t / R, y + np.sin(a) * r * t / R * .8] for t in range(1, R + 1) for a in np.arange(N) / N * 6.2832]; P = np.array(P, F); z = z_devant(f, P[:, 0], P[:, 1]); z = np.where(np.isnan(z), np.nanmin(z), z); v = np.stack([P[:, 0], P[:, 1], z], 1).astype(F); n = pente(f, v); v += n * .004
            u = np.array([0] + [t / R for t in range(1, R + 1) for _ in range(N)]); g = (1 - u * u) ** 1.5 * force; T_ = [[0, 1 + j, 1 + (j + 1) % N] for j in range(N)]
            for t in range(R - 1):
                for j in range(N): a, b = 1 + t * N + j, 1 + t * N + (j + 1) % N; T_ += [[a, a + N, b + N], [a, b + N, b]]
            s.pieces.append(dict(n='fard', brut=(v, np.array(T_), n), c=coul, m='f', g=[('#FFF', g)], o='corps', p=None, sc=None))
    def ecrire(s, dossier):
        tout, morceaux, pos, total = [], [], 0, 0; scene = un(*s.fixes, *([lambda P: P[:, 1]] if 'y' in s.infos else [])) if s.fixes else None
        for q in s.pieces:
            try: v, t, n = q['brut'] if 'brut' in q else mailler(q['f'], q['h'], q['tris'])
            except ValueError as e: print('   !', s.nom, q['n'], e); continue
            if q.get('dans') is not None: d = q['dans'](v); t = t[(d[t] > -.006).any(1)]; u, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); v, n = v[u], n[u]
            ao = np.zeros(len(v), F)
            if scene is not None and q['o'] == 'corps':
                for k, e in enumerate((.02, .05, .1, .18, .3)): ao += np.maximum(0, e - scene(v + n * e)) / e * (.34, .28, .2, .14, .08)[k]
            else:
                for k, e in enumerate((.02, .05, .1)): ao += np.maximum(0, e - q['f'](v + n * e)) / e * .3
            ao = np.clip(1 - ao, 0, 1); g = [np.clip(w(v) if callable(w) else w, 0, 1) for _, w in q['g']]
            if len(v) > 65535: raise ValueError('trop de points')
            bloc = [(v * 10000).round().clip(-32767, 32767).astype('<i2').tobytes(), (n * 127).round().astype('i1').tobytes(), (ao * 255).round().astype('u1').tobytes(), *[(w * 255).round().astype('u1').tobytes() for w in g], t.astype('<u2').tobytes()]
            e = dict(n=q['n'], c=q['c'], m=q['m'], nv=len(v), nt=len(t), o=q['o'], d=[])
            if q['g']: e['v'] = [w[0] for w in q['g']]
            if q['sc']: e['s'] = q['sc']
            if q['p'] is not None: e['p'] = [round(float(x), 4) for x in q['p']]
            for b in bloc:
                b += b'\0' * (-len(b) % 4); e['d'].append(pos); pos += len(b); morceaux.append(b)
            tout.append(e); total += len(t)
        tete = json.dumps({**s.infos, 'pieces': tout}, separators=(',', ':'), ensure_ascii=False).encode(); tete += b' ' * (-len(tete) % 4); os.makedirs(dossier, exist_ok=True)
        with open(os.path.join(dossier, s.nom + '.bin'), 'wb') as o: o.write(np.uint32(len(tete)).tobytes() + tete + b''.join(morceaux))
        print(f'{s.nom:12} {len(tout):3} pièces {total:6} triangles {(pos + len(tete)) // 1024:4} Ko', flush=True)

# ---------- repères
def z_devant(f, x, y, z0=1.4, z1=-1.0):   # où se trouve la peau, vue de face
    x, y = np.atleast_1d(x).astype(F), np.atleast_1d(y).astype(F); z = np.full(len(x), z0, F); ok = np.ones(len(x), bool)
    for _ in range(90): d = f(np.stack([x, y, z], 1)); z = np.maximum(z - np.maximum(d * .8, .0004) * (d > .0008), z1 - .1)
    return np.where(z < z1, np.nan, z)
def contour(f, y, pente_=0, n=48, cz=0, rmax=1.3):   # tour de taille à la hauteur y ; pente_ : plus bas devant
    a = np.arange(n) / n * 2 * np.pi; r = np.linspace(rmax, 0, 260, dtype=F); o = []
    for t in a:
        h = y - pente_ * np.cos(t); P = np.stack([np.sin(t) * r, np.full_like(r, h), np.cos(t) * r + cz], 1).astype(F); d = f(P); i = np.argmax(d < 0); o.append([round(float(v), 3) for v in P[i]] if (d < 0).any() else [0, round(float(h), 3), cz])
    return o
