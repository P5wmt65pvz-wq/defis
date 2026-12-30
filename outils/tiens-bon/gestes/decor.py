# les objets : chaise, mur, barre, lit, douche. Arêtes adoucies, même trait d'encre que le bonhomme.
from homme import *
MD = {}
def md(c, rug=.7):
    if c not in MD: MD[c] = matiere('d' + c, c, rug)
    return MD[c]
def solide(p, faces, coul, trait=.0042, arr=.008, lis=False):
    p = np.asarray(p, float); o = maille('deco', p, faces, [md(coul)], lisse=True); b = o.modifiers.new('b', 'BEVEL'); b.width = arr; b.segments = 3; b.limit_method = 'ANGLE'; b.harden_normals = False
    h = maille('deco_t', p, faces, [ENCRE], lisse=False); b = h.modifiers.new('b', 'BEVEL'); b.width = arr; b.segments = 3; b.limit_method = 'ANGLE'; s = h.modifiers.new('s', 'DISPLACE'); s.strength = trait; s.mid_level = 0; h.data.flip_normals(); s.strength = -trait
    h.visible_shadow = h.visible_diffuse = h.visible_glossy = False; return o, h
def boite(x0, x1, y0, y1, z0, z1, coul, **k):
    p = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return solide(p, F, coul, **k)
def tube(a, b, r, coul, n=20):
    a, b = v3(*a), v3(*b); u = un(b - a); q = perp(v3(.3, .9, .2), u); w = np.cross(u, q); p = [c + (q * cos(2 * pi * i / n) + w * sin(2 * pi * i / n)) * r for c in (a, b) for i in range(n)]
    F = [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)] + [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    return solide(p, F, coul, arr=.002)
BOIS, BOIS2 = '#E9A23B', '#C97F22'
def chaise(x0, h=.455, z=.23, sens=1):
    x1 = x0 + .43; boite(x0, x1, h - .045, h, -z, z, BOIS)
    for x in (x0 + .025, x1 - .025):
        for k in (-z + .03, z - .03): boite(x - .02, x + .02, 0, h - .045, k - .02, k + .02, BOIS2, arr=.004)
    d = x0 + .02 if sens > 0 else x1 - .02
    for k in (-z + .03, z - .03): boite(d - .018, d + .018, h, h + .44, k - .02, k + .02, BOIS2, arr=.004)
    for y in (h + .15, h + .30): boite(d - .013, d + .013, y, y + .11, -z + .045, z - .045, BOIS, arr=.004)
def barre():
    tube((.035, BARRE_Y, -.66), (.035, BARRE_Y, .66), .017, '#5B4BB0')
    for k in (-.66, .66): boite(.035 - .028, .035 + .028, 0, BARRE_Y + .05, k - .028, k + .028, '#7C6BD1', arr=.006); boite(-.32, .39, 0, .05, k - .035, k + .035, '#5B4BB0', arr=.006)
BARRE_Y = 2.02
EAU = []
def pose_decor(n, G0=None):
    if n == 'mur': boite(-.235, -.165, 0, 1.62, -.52, .52, '#FFE3A3'); boite(-.166, -.150, 0, .09, -.52, .52, '#E9B94F', arr=.003)
    if n == 'chaise': chaise(-.44, .455)
    if n == 'chaise2': chaise(-.66, .455)
    if n == 'barre': barre()
    if n == 'barre_chaise': barre(); chaise(-.40, .50)
    if n == 'lit':
        boite(-1.0, 1.1, .10, .24, -.50, .50, '#C97F22'); boite(-.97, 1.07, .24, .385, -.47, .47, '#FFF6E2', arr=.045)
        boite(-1.06, -1.0, 0, .86, -.52, .52, BOIS, arr=.02); boite(1.1, 1.15, 0, .46, -.52, .52, BOIS, arr=.02)
        for k in (-.46, .46): boite(-1.0, -.94, 0, .1, k - .03, k + .03, BOIS2, arr=.004); boite(1.04, 1.1, 0, .1, k - .03, k + .03, BOIS2, arr=.004)
        boite(-.95, -.56, .375, .475, -.33, .33, '#BFA8F5', arr=.048)
    if n == 'douche':
        tube((-.30, 0, -.0), (-.30, 2.12, -.0), .018, '#8C9BB8'); tube((-.30, 2.12, 0), (.02, 2.12, 0), .016, '#8C9BB8'); tube((.02, 2.12, 0), (.02, 2.05, 0), .02, '#8C9BB8'); tube((.02, 2.055, 0), (.02, 2.02, 0), .13, '#A9B7D0', 32); boite(-.55, .55, -.0, .03, -.5, .5, '#CFE6F7', arr=.02)
def drap(Q):
    """la couette : elle épouse le corps, puis tombe sur les côtés du lit"""
    X = np.linspace(-.36, 1.095, 58); Z = np.linspace(-.52, .52, 44); H = np.full((58, 44), .39)
    for x, y, z in Q:
        if x < -.40: continue
        i = int(round((x + .36) / 1.455 * 57)); j = int(round((z + .52) / 1.04 * 43))
        for a in range(max(0, i - 1), min(58, i + 2)):
            for b in range(max(0, j - 1), min(44, j + 2)): H[a, b] = max(H[a, b], y)
    for _ in range(4): # tendu entre les bosses
        K = np.pad(H, 1, 'edge'); H = np.maximum(H, .97 * (K[2:, 1:-1] + K[:-2, 1:-1] + K[1:-1, 2:] + K[1:-1, :-2]) / 4 + .012)
    for _ in range(7): K = np.pad(H, 1, 'edge'); H = (H * 2 + K[2:, 1:-1] + K[:-2, 1:-1] + K[1:-1, 2:] + K[1:-1, :-2]) / 6
    H += .034; Zg = np.tile(Z, (58, 1)); b = np.abs(Zg) - .455; H = np.where(b > 0, np.minimum(H, .40) - b * 2.6, H); bx = np.repeat(X[:, None], 44, 1) - 1.062; H = np.where(bx > 0, np.minimum(H, H[54:55]) - bx * 3.2, H)
    haut = np.stack([np.repeat(X, 44), H.ravel(), np.tile(np.clip(Z, -.495, .495), 58)], 1); n = len(haut); bas_ = haut - v3(0, .024, 0); p = np.concatenate([haut, bas_]); F = []
    for a in range(57):
        for b in range(43): q = (a * 44 + b, a * 44 + b + 1, (a + 1) * 44 + b + 1, (a + 1) * 44 + b); F += [q, tuple(n + i for i in reversed(q))]
    bo = [b for b in range(44)] + [a * 44 + 43 for a in range(1, 58)] + [57 * 44 + b for b in range(42, -1, -1)] + [a * 44 for a in range(56, 0, -1)]
    for i in range(len(bo)): a, b = bo[i], bo[(i + 1) % len(bo)]; F.append((b, a, a + n, b + n))
    return p, F
