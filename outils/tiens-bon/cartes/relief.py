"""Le relief des cartes : pour chacune, une image grise en deux moitiés, lue par tiens-bon/relief.js.
   À gauche, la hauteur (blanc = vers toi). À droite, le personnage (blanc), ou, pour un vitrail, un gris au hasard par morceau de verre.
   ATELIER=… python3 relief.py [numéros ou technique] ; lit les cartes finies de tiens-bon/cartes/, écrit tiens-bon/cartes/r-<n>.webp"""
from art import *
from liste import cartes, N
D = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tiens-bon')) + '/cartes/'
w, h = 300, 420
def place(c):
    """où est le personnage : les mêmes mesures que dans art.py"""
    x, t = c['x'], c['t']; n = x['img']
    if t == 'gravure': return pose(perso(n, 560, 560), L / 2, 742)
    if t == 'neon': return pose(perso(n, 590, 560), L / 2, 772)
    if t == 'vitrail': return pose(perso(n, 520, 520), L / 2, 742)
    if t == 'affiche': k = x['compo']; return pose(perso(n, L * .82, H * (.50 if k == 2 else .52)), L / 2, H * (.765 if k == 2 else .875 if k == 0 else .85))
    if t == 'or': p = perso(n, 640 / 1.5, 400); return pose(p, L / 2, H * .47 + p.height * .5 - 7)
    p = perso(n, L * x['pl'][2], H * .7); p = p.transpose(Image.FLIP_LEFT_RIGHT) if x['op'].get('miroir') else p; return pose(p, L * x['pl'][0], H * x['pl'][1])
def une(c):
    t = c['t']; C = arr(Image.open(f"{D}{c['n']}.webp").convert('RGB').resize((L, H), Image.LANCZOS)); Y = C @ np.array([.3, .59, .11], np.float32); A = arr(place(c))[..., 3]; B = gonfle(A); y, x = np.mgrid[0:H, 0:L].astype(np.float32); m = flou(A, 1.5)
    hp = lambda r: Y - flou(Y, r)
    if t == 'gravure': z = .22 + B * .52 + flou(np.clip(Y, 0, 1) * m, 1.4) * .10
    elif t == 'affiche':
        dist = nd.distance_transform_edt(A < .5); col = flou(np.clip(12 - dist, 0, 1), .8); cl = np.array([252, 248, 238]) / 255; enc = np.array(c['x']['pal'][2]) / 255; k = c['x']['compo']
        q = np.abs(C - cl).max(-1) < .13; q |= (np.abs(C - enc).max(-1) < .13) & (y < H * .22) & (k != 2); q &= (col < .1) & ((y < H * .36) | (y > H * .76)); q = nd.binary_opening(nd.binary_closing(q, iterations=2), iterations=3); lb, nb = nd.label(q); ob = nd.find_objects(lb); gd = np.array([0] + [o_[0].stop - o_[0].start > 60 for o_ in ob]); q = gd[lb] > 0; txt = flou(q.astype(np.float32), 1.2)
        z = .16 + txt * .22 * (1 - col); z = z * (1 - col) + col * (.56 + B * .30)
    elif t == 'neon':
        v = C.max(-1); tube = np.clip((v - flou(v, 14)) * 2.6 + (v - .8) * 1.5, 0, 1); z = .14 + flou(np.clip(tube, 0, 1), 1.6) * .72 + np.clip(hp(8), -.05, .05) * .8 * (tube < .1)
    elif t == 'vitrail':
        plomb = np.clip((.16 - Y) * 9, 0, 1); lab, nn = nd.label(nd.binary_opening(plomb < .5, iterations=1)); r = np.random.default_rng(c['n']); g = r.uniform(.05, .45, nn + 1); part = nd.mean(A, lab, range(nn + 1)); g = np.where(np.nan_to_num(part) > .5, g + .5, g); g[0] = 0
        z = .20 + B * .34 + flou(plomb, 2) * .10 + bruit(L, H, 22, 0, c['n']) * .04; m = g[lab]; i = nd.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); m = m[i[0], i[1]]
    elif t == 'toile':
        op = c['x']['op']; e = 34 if op.get('mince') else 46; d = np.minimum(np.minimum(x, L - 1 - x), np.minimum(y, H - 1 - y)); cad = (d < e); u = np.clip(d / e, 0, 1); f1, f2 = police('fell-sc', 84), police('fell-i', 44); wt = max(f1.getlength(N[c['p']]), f2.getlength(c['x']['leg'])) / 2 + 64; hy = H - e - 62
        pl = flou(((np.abs(x - L / 2) < wt / 2) & (np.abs(y - hy) < 47)).astype(np.float32), 1.2); z = .12 + B * .34 + np.clip(hp(5), -.12, .12) * .35; z = z * (1 - pl) + pl * (.44 + np.clip(hp(3), -.1, .1) * .4); z = np.where(cad, .52 + np.sin(u * math.pi) * .30 + np.clip(hp(6), -.2, .2) * .35, z)
    else:
        ro = np.hypot(x - L / 2, y - H * .47); R = L * .435; piece = np.clip(R - ro, 0, 1); z = .10 + piece * .30 + piece * np.clip((ro - R + 18) / 5, 0, 1) * .10 + B * .40 * piece + flou(np.clip(hp(7), -.2, .2), 1) * .16 * piece; m = piece
    z = np.clip(z, 0, 1); a = lambda q: np.asarray(img(q).resize((w, h), Image.LANCZOS if q is z else Image.BILINEAR)); f = f"{D}r-{c['n']}.webp"; Image.fromarray(np.hstack([a(z), a(m)])).convert('RGB').save(f, quality=78, method=6); return os.path.getsize(f)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as E; q = sys.argv[1:]; S = [c for c in cartes() if not q or c['t'] in q or str(c['n']) in q]
    with E(3) as e: s = list(e.map(une, S))
    print(len(s), 'reliefs', sum(s) // 1024, 'Ko, le plus lourd', max(s) // 1024)
