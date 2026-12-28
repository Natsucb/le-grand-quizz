"""L'atelier Blender du Grand Quizz : les outils communs pour modeler un objet, l'envoyer dans le jeu et le photographier.
Il faut le module de Blender (pip install bpy). Repère de modelage : x vers la droite, y vers le haut, z vers nous, comme dans le jeu ; l'atelier s'occupe de tourner pour Blender.
Un objet est une suite de pièces. Chaque pièce a une couleur, une matière et un groupe : les pièces d'un même groupe bougent ensemble dans le jeu.
Matières : mat, laque, brillant, or, metal, lum (elle éclaire), verre, doux."""
import bpy, bmesh, math, json, os, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.join(ICI, '..', '..'); pi = math.pi
B = lambda p: (p[0], -p[2], p[1])   # du jeu vers Blender
P = []   # les pièces en cours
def neuf():
    bpy.ops.wm.read_factory_settings(use_empty=True); P.clear(); POLICES.clear()
def _pose(bm, nom, coul, mat, g, biseau=0, seg=3, lisse=True, sub=0, angle=.55, d=(0, 0, 0), t=(0, 0, 0), e=1):
    """Range une forme : biseau adoucit les arêtes, sub arrondit tout. d, t (degrés), e : où la poser, comment la tourner, sa taille."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o)
    e = (e, e, e) if isinstance(e, (int, float)) else e; rx, ry, rz = [math.radians(v) for v in t]
    # le jeu tourne dans l'ordre x, y, z ; même chose ici, puis on passe dans le repère de Blender
    M = Matrix.Translation(d) @ (Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rz, 4, 'Z')) @ Matrix.Diagonal((*e, 1)); T = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    if biseau: m = o.modifiers.new('b', 'BEVEL'); m.width = biseau; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = angle; m.use_clamp_overlap = True
    if sub: m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = sub
    if lisse:
        for f in me.polygons: f.use_smooth = True
        if biseau: m = o.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 60
    o.matrix_world = T @ M; o['g'] = g; o['c'] = coul; o['m'] = mat; P.append(o); return o
def _sections(secs, bouche=(True, True), tourne=False):
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in s] for s in secs]; n = len(V[0])
    for a, b in zip(V, V[1:] + (V[:1] if tourne else [])):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    if not tourne:
        if bouche[0]: bm.faces.new(V[0][::-1])
        if bouche[1]: bm.faces.new(V[-1])
    return bm

# ---------- les formes
def arrondi(l, h, r, n=6):
    """Le contour d'un rectangle aux coins ronds."""
    r = min(r, l / 2 - 1e-4, h / 2 - 1e-4); return [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for cx, cy, a in ((l / 2 - r, h / 2 - r, 0), (-l / 2 + r, h / 2 - r, 90), (-l / 2 + r, -h / 2 + r, 180), (l / 2 - r, -h / 2 + r, 270)) for i in range(n + 1)]
def boite(l, h, p, coul, mat='laque', g='', b=.05, seg=3, **k):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(l, h, p), verts=bm.verts); return _pose(bm, 'boite', coul, mat, g, biseau=min(b, l * .49, h * .49, p * .49), seg=seg, **k)
def loft(secs, coul, mat='laque', g='', bouche=(True, True), **k):
    """Une peau tendue sur des contours successifs : listes de points (x, y, z)."""
    return _pose(_sections(secs, bouche), 'loft', coul, mat, g, **k)
def tour(profil, coul, mat='laque', g='', n=40, anneau=False, arc=1, **k):
    """Un objet tourné autour de l'axe vertical : profil [(rayon, hauteur)]. anneau : le profil est fermé sur lui-même."""
    S = [[(rr * math.cos(2 * pi * i / n), y, rr * math.sin(2 * pi * i / n)) for i in range(n)] for rr, y in profil]; bm = _sections(S, (profil[0][0] > .001, profil[-1][0] > .001), anneau); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); return _pose(bm, 'tour', coul, mat, g, **k)
def cylindre(r0, h, coul, mat='laque', g='', r1=None, b=.03, n=36, **k):
    """Posé debout, centré ; b : l'arrondi des bords."""
    r1 = r0 if r1 is None else r1; b = min(b, h * .45, r0 * .9, r1 * .9) if r1 > .01 else min(b, h * .4); a = [pi / 2 * i / 3 for i in range(4)]; bas = [(r0 - b + b * math.sin(t), -h / 2 + b - b * math.cos(t)) for t in a]; haut = [(r1 - b + b * math.cos(t), h / 2 - b + b * math.sin(t)) for t in a] if r1 > .01 else [(0, h / 2)]
    return tour(bas + haut, coul, mat, g, n, **k)
def bille(r, coul, mat='laque', g='', n=28, **k):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(6, n // 2), radius=1); bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(-pi / 2, 3, 'X')); bmesh.ops.scale(bm, vec=(r, r, r) if isinstance(r, (int, float)) else r, verts=bm.verts); return _pose(bm, 'bille', coul, mat, g, **k)
def anneau(R, r, coul, mat='or', g='', n=48, m=12, plat=1, arc=1, **k):
    """Un anneau couché. arc : la part du tour, de 0 à 1."""
    if arc < 1: return tube([(R * math.cos(2 * pi * arc * i / n), 0, R * math.sin(2 * pi * arc * i / n)) for i in range(n + 1)], r, coul, mat, g, m=m, **k)
    return tour([(R + r * math.cos(2 * pi * i / m), r * plat * math.sin(2 * pi * i / m)) for i in range(m)], coul, mat, g, n, True, **k)
def courbe(pts, n=24, ferme=False):
    """Une courbe douce qui passe par tous les points."""
    p = np.array(pts, float); p = np.vstack([p[-1], p, p[0], p[1]]) if ferme else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); S = len(p) - 3; o = []
    for t in np.linspace(0, S, n + 1)[:None if not ferme else -1]:
        i = min(int(t), S - 1); u = t - i; a, b, c, d = p[i:i + 4]; o.append(tuple(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)))
    return o
def tube(pts, r, coul, mat='laque', g='', m=10, ferme=False, bouts=True, **k):
    """Un boudin le long d'une ligne ; r : un rayon, ou un par point."""
    p = [Vector(q) for q in pts]; n = len(p); R = [r] * n if isinstance(r, (int, float)) else list(r); S = []; h = None
    for i in range(n):
        t = (p[(i + 1) % n] - p[i - 1]) if ferme else (p[min(i + 1, n - 1)] - p[max(i - 1, 0)]); t.normalize()
        if h is None: h = t.orthogonal()
        h = (h - t * h.dot(t)).normalized(); b = t.cross(h); S.append([tuple(p[i] + (h * math.cos(2 * pi * j / m) + b * math.sin(2 * pi * j / m)) * R[i]) for j in range(m)])
        if bouts and not ferme and i in (0, n - 1): # des bouts ronds
            s = -1 if i == 0 else 1; cap = [[tuple(p[i] + t * s * R[i] * math.sin(a) + (h * math.cos(2 * pi * j / m) + b * math.sin(2 * pi * j / m)) * R[i] * math.cos(a)) for j in range(m)] for a in (.5, 1.0, 1.4)]
            S = cap[::-1] + S if s < 0 else S + cap
    return _pose(_sections(S, (True, True), ferme), 'tube', coul, mat, g, **k)
def plaque(contours, ep, coul, mat='laque', g='', biseau=.03, seg=3, trous=(), **k):
    """Une forme plate découpée, avec une épaisseur et des bords ronds, face à nous. contours : listes de points (x, y) ; trous : pareil."""
    contours = contours if isinstance(contours[0][0], (tuple, list)) else [contours]; cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(1e-4, ep / 2 - biseau); cu.bevel_depth = biseau; cu.bevel_resolution = seg - 1; cu.offset = -biseau
    for c in [*contours, *trous]:
        s = cu.splines.new('POLY'); s.points.add(len(c) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, c): q.co = (x, y, 0, 1)
    return _courbe(cu, coul, mat, g, **k)
def _courbe(cu, coul, mat, g, **k):
    o = bpy.data.objects.new('c', cu); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bpy.data.objects.remove(o)
    p = _pose(bm, 'plaque', coul, mat, g, **k); m = p.modifiers.new('a', 'EDGE_SPLIT'); m.split_angle = math.radians(38); return p
POLICES = {}
def texte(s, h, ep, coul, mat='laque', g='', police='bagel', biseau=.02, seg=1, **k):
    """Un mot en relief, centré, face à nous. h : la hauteur des capitales."""
    f = POLICES.get(police) or POLICES.setdefault(police, _police(police)); cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.font = f; cu.size = h * 1.4; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = max(1e-4, ep / 2 - biseau); cu.bevel_depth = biseau; cu.bevel_resolution = seg - 1; cu.offset = -biseau * .5; cu.resolution_u = 3; return _courbe(cu, coul, mat, g, **k)
def _police(n):
    import tempfile; from fontTools.ttLib import TTFont
    src = {'bagel': 'bagel-latin.woff2', 'brico': 'brico-latin.woff2'}.get(n, n); d = os.path.join(tempfile.gettempdir(), 'lgq-' + n + '.ttf')
    if not os.path.exists(d):
        t = TTFont(os.path.join(RACINE, 'fonts', src)); t.flavor = None
        if 'fvar' in t: from fontTools.varLib import instancer; t = instancer.instantiateVariableFont(t, {a.axisTag: 800 if a.axisTag == 'wght' else a.defaultValue for a in t['fvar'].axes})
        t.save(d)
    f = bpy.data.fonts.load(d); return f
def etoile(R, r, n=5, a0=90, doux=0):
    p = [((R if i % 2 == 0 else r) * math.cos(math.radians(a0 + 180 * i / n)), (R if i % 2 == 0 else r) * math.sin(math.radians(a0 + 180 * i / n))) for i in range(2 * n)]; return adoucir(p, doux) if doux else p
def adoucir(p, r, n=4):
    """Arrondit les angles d'un contour."""
    o = []; N = len(p)
    for i in range(N):
        a, b, c = Vector(p[i - 1]), Vector(p[i]), Vector(p[(i + 1) % N]); u, v = a - b, c - b; d = min(r, u.length * .45, v.length * .45); s, e = b + u.normalized() * d, b + v.normalized() * d
        for j in range(n + 1): t = j / n; q = s * (1 - t) ** 2 + b * 2 * t * (1 - t) + e * t * t; o.append((q.x, q.y))
    return o
cercle = lambda r, n=40, x=0, y=0, a0=0, a1=360: [(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + (0 if a1 - a0 == 360 else 1))]
def cadre(l, h, r, profil, coul, mat='or', g='', n=7, **k):
    """Une moulure autour d'un rectangle : profil fermé [(écart vers l'extérieur, avancée vers nous)]."""
    return _pose(_sections([[(x, y, a) for x, y in arrondi(l + 2 * e, h + 2 * e, r + e, n)] for e, a in profil], tourne=True), 'cadre', coul, mat, g, **k)
def reparti(p, n):
    """n points à intervalles réguliers le long d'un contour fermé."""
    p = [*p, p[0]]; d = [0]
    for a, b in zip(p, p[1:]): d.append(d[-1] + math.dist(a, b))
    o = []
    for i in range(n):
        t = d[-1] * i / n; j = min(max(j for j in range(len(d)) if d[j] <= t + 1e-9), len(p) - 2); u = (t - d[j]) / max(1e-9, d[j + 1] - d[j]); o.append(tuple(a + (b - a) * u for a, b in zip(p[j], p[j + 1])))
    return o
def creuser(o, *outils):
    """Enlève de o la matière des outils (qui disparaissent)."""
    for q in outils: m = o.modifiers.new('x', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = q; m.solver = 'EXACT'; q.hide_render = True; P.remove(q)
    return o
def groupe(g, f):
    """Tout ce que f modèle va dans le groupe g."""
    n = len(P); f()
    for o in P[n:]: o['g'] = g
def deplacer(l, d=(0, 0, 0), t=(0, 0, 0), e=1):
    """Déplace des pièces déjà posées, toutes ensemble."""
    rx, ry, rz = [math.radians(v) for v in t]; T = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); M = T @ Matrix.Translation(d) @ (Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rz, 4, 'Z')) @ Matrix.Diagonal((e, e, e, 1)) @ T.inverted()
    for o in l: o.matrix_world = M @ o.matrix_world
def depuis(n): return P[n:]

# ---------- vers le jeu
CODES = {'mat': 'M', 'laque': 'L', 'brillant': 'B', 'or': 'O', 'metal': 'T', 'lum': 'E', 'verre': 'V', 'doux': 'D'}
def _points(o, dg):
    e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); M = o.matrix_world; N = M.to_3x3().inverted().transposed(); inv = M.determinant() < 0
    # un point par couple (position, normale) : les arêtes vives restent vives
    cn = me.corner_normals; idx = {}; v = []; n = []; t = []
    for tr in me.loop_triangles:
        q = []
        for lo, ve in zip(tr.loops, tr.vertices):
            nn = cn[lo].vector; c = (ve, round(nn.x, 2), round(nn.y, 2), round(nn.z, 2)); i = idx.get(c)
            if i is None: i = idx[c] = len(v); v.append((M @ me.vertices[ve].co)[:]); n.append((N @ nn).normalized()[:])
            q.append(i)
        t.append(q[::-1] if inv else q)
    e.to_mesh_clear(); return np.array(v), np.array(n), np.array(t)
def ecrire(nom, sol=None, portee=1.2, rayons=64, pivots=None, dossier=None, infos=None):
    """Envoie l'objet dans modeles/<nom>.bin, avec l'ombre de chaque recoin calculée par lancer de rayons. sol : hauteur d'un sol qui fait de l'ombre. pivots : {groupe: (x, y, z)}, le point autour duquel il tourne."""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); L = [(o, *_points(o, dg)) for o in P]; pivots = pivots or {}
    V, T, k = [], [], 0
    for o, v, n, t in L:
        if o['m'] in ('lum', 'verre'): continue
        V.append(v); T += (t + k).tolist(); k += len(v)
    if sol is not None: V.append(np.array([[-60, -60, sol], [60, -60, sol], [60, 60, sol], [-60, 60, sol]], float)); T += [[k, k + 1, k + 2], [k, k + 2, k + 3]]
    bv = BVHTree.FromPolygons(np.concatenate(V).tolist(), T) if V else None; u = np.random.default_rng(3).random((rayons, 2)); r = np.sqrt(u[:, 1]); D = [Vector(q) for q in np.c_[r * np.cos(2 * pi * u[:, 0]), r * np.sin(2 * pi * u[:, 0]), np.sqrt(1 - u[:, 1])]]
    G = {}
    for o, v, n, t in L:
        ao = np.ones(len(v))
        if o['m'] not in ('lum', 'verre') and bv:
            for i in range(len(v)):
                N = Vector(n[i]); q = N.to_track_quat('Z', 'Y'); p = Vector(v[i]) + N * (.004 * portee); s = 0
                for d in D:
                    h = bv.ray_cast(p, q @ d, portee)
                    if h[0] is not None: s += 1 - h[3] / portee
                ao[i] = 1 - s / rayons
        a = G.setdefault((o['g'], o['m'], o['c']), [[], [], [], [], 0]); pv = np.array(pivots.get(o['g'], (0, 0, 0)), float); a[0].append(np.c_[v[:, 0], v[:, 2], -v[:, 1]] - pv); a[1].append(np.c_[n[:, 0], n[:, 2], -n[:, 1]]); a[2].append(ao); a[3].append(t + a[4]); a[4] += len(v)
    big = max(float(np.abs(q).max()) for a in G.values() for q in a[0]); ech = max(1, math.ceil(big / 3.2 * 100) / 100); tout, morc, pos, tri = [], [], 0, 0
    for (g, m, c), a in G.items():
        v, n, ao, t = (np.concatenate(x) for x in a[:4]); assert len(v) < 65536, (nom, g, len(v)); e = dict(n=g or 'corps', c=c, m=CODES[m], nv=len(v), nt=len(t), o=g, d=[])
        if g in pivots: e['p'] = [round(float(x), 4) for x in pivots[g]]
        for b in ((v / ech * 10000).round().astype('<i2').tobytes(), (n * 127).round().astype('i1').tobytes(), (ao.clip(0, 1) * 255).round().astype('u1').tobytes(), t.astype('<u2').tobytes()):
            b += b'\0' * (-len(b) % 4); e['d'].append(pos); pos += len(b); morc.append(b)
        tout.append(e); tri += len(t)
    tete = json.dumps({'ech': ech, **(infos or {}), 'pieces': tout}, separators=(',', ':'), ensure_ascii=False).encode(); tete += b' ' * (-len(tete) % 4); f = os.path.join(dossier or os.path.join(RACINE, 'modeles'), nom + '.bin')
    with open(f, 'wb') as o: o.write(np.uint32(len(tete)).tobytes() + tete + b''.join(morc))
    print(f'{nom:16} {len(P):3} pièces {len(tout):2} lots {tri:6} triangles {(pos + len(tete)) // 1024:4} Ko', flush=True)

# ---------- la photo (Cycles)
def lineaire(h): return [((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]
def matiere(c, m):
    k = c + m; q = bpy.data.materials.get(k)
    if q: return q
    q = bpy.data.materials.new(k); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; I = b.inputs; I['Base Color'].default_value = (*lineaire(c), 1)
    I['Roughness'].default_value = {'mat': .55, 'laque': .32, 'brillant': .16, 'or': .2, 'metal': .24, 'lum': .4, 'verre': .04, 'doux': .8}[m]
    if m in ('laque', 'brillant'): I['Coat Weight'].default_value = .35 if m == 'laque' else 1; I['Coat Roughness'].default_value = .12 if m == 'laque' else .04; I['Subsurface Weight'].default_value = .06; I['Subsurface Radius'].default_value = (.12, .08, .06)
    if m in ('or', 'metal'): I['Metallic'].default_value = 1
    if m == 'or': I['Emission Color'].default_value = (*lineaire(c), 1); I['Emission Strength'].default_value = .16
    if m == 'lum': I['Emission Color'].default_value = (*lineaire(c), 1); I['Emission Strength'].default_value = 1.6
    if m == 'verre': # une vitre fine : on voit à travers, avec de vrais reflets
        N, L = q.node_tree.nodes, q.node_tree.links; t, x, f = N.new('ShaderNodeBsdfTransparent'), N.new('ShaderNodeMixShader'), N.new('ShaderNodeLayerWeight'); f.inputs[0].default_value = .35; I['Coat Weight'].default_value = 1; L.new(f.outputs[1], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(b.outputs[0], x.inputs[2]); L.new(x.outputs[0], N['Material Output'].inputs[0])
    if m == 'doux': I['Sheen Weight'].default_value = .6
    return q
def surface(loc, vers, puis, coul, taille):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = puis; l.color = coul; l.size = taille; o = bpy.data.objects.new('l', l); o.location = B(loc); o.rotation_euler = (Vector(B(vers)) - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def studio(l, h, ech=48):
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    # un ciel de studio : plus clair en haut, violet sur les côtés, pour des reflets doux
    tc, sep, ra = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs[2], ra.inputs[0]); nt.links.new(ra.outputs[0], bg.inputs[0]); E = ra.color_ramp.elements; E[0].position = 0; E[0].color = (.5, .4, .72, 1); E[1].position = .8; E[1].color = (.95, .93, 1, 1); bg.inputs[1].default_value = .8
    sc.render.engine = 'CYCLES'; sc.cycles.samples = ech; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False; sc.render.resolution_x, sc.render.resolution_y = l, h; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = .06; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
def tirer(png):
    for o in P:
        me = o.data; me.materials.clear(); me.materials.append(matiere(o['c'], o['m']))
    bpy.context.scene.render.filepath = png; bpy.ops.render.render(write_still=True)
