"""Le gros buzzer des téléphones : python3 tools/blender/buzzer.py. Écrit img/3d/socle-*.webp et dome-*.webp, calculées avec Cycles, dans le repère du dessin de js/client.js : 100 pixels par unité, centre du socle en (200, 262)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
import tempfile; from PIL import Image
I = math.asin(84 / 186)
def photo(nom):
    bpy.context.view_layer.update(); studio(800, 700, 40); sc = bpy.context.scene; sc.world.node_tree.nodes['Background'].inputs[1].default_value = .42; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 4; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; dv = Vector(B((0, math.sin(I), math.cos(I)))); o.rotation_euler = dv.to_track_quat('Z', 'Y').to_euler(); o.location = dv * 14; c.shift_y = .37 / 4
    surface((-4, 7, 5), (0, 0, 0), 430, (1, .97, .92), 3.4); surface((1.5, 0, 9), (0, .3, 0), 520, (1, .95, .95), 5); surface((-5, 2, -4), (0, 0, 0), 300, (.45, .55, 1), 2); surface((5, 3, -4), (0, 0, 0), 300, (1, .45, .75), 2)
    f = os.path.join(tempfile.gettempdir(), f'lgq-{nom}.png'); tirer(f); Image.open(f).save(os.path.join(RACINE, 'img', '3d', nom + '.webp'), quality=90, method=6)
def socle(c, m):
    neuf(); tour([(1.45, -.6), (1.5, -.62), (1.84, -.62), (1.88, -.56), (1.885, -.4), (1.86, -.36), (1.86, -.3), (1.885, -.26), (1.88, -.12), (1.85, -.04), (1.77, 0), (1.74, -.005), (1.7, -.05), (1.6, -.05), (1.56, -.005), (1.54, 0), (1.47, -.04), (1.45, -.12)], c, m, n=160, anneau=True)
    tour([(0, -.36), (1.5, -.36), (1.5, -.33), (0, -.33)], '#120B33', 'mat', n=96); tour([(1.47, -.55), (1.47, -.04), (1.45, -.04), (1.44, -.55)], '#1B1147', 'laque', n=96, anneau=True)
    for n in range(24): a = n / 12 * math.pi; bille((.062, .05, .062), '#FFF3C4', 'lum', n=16, d=(1.65 * math.sin(a), -.04, 1.65 * math.cos(a)))
def dome(c):
    neuf(); y = .92 / math.cos(I); h = .636; tour([(1.28, y - 1.24), (1.28, y)] + [(1.28 * math.cos(a), y + h * math.sin(a)) for a in [math.pi / 2 * i / 24 for i in range(1, 24)]] + [(0, y + h)], c, 'brillant', n=128)
if __name__ == '__main__':
    q = sys.argv[1:]
    for n, f in (('socle-or', lambda: socle('#FFBE2E', 'or')), ('socle-blanc', lambda: socle('#E9E6FF', 'metal')), ('dome-rouge', lambda: dome('#EE2318')), ('dome-blanc', lambda: dome('#F3F1FF')), ('dome-vert', lambda: dome('#0FC184')), ('dome-gris', lambda: dome('#5F5A8C'))):
        if not q or n in q: f(); photo(n)
