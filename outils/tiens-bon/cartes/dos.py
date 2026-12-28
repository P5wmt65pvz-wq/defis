# Le dos des cartes : un guilloché et une empreinte de doigt dont les lignes montent en sommet (« Stay Cold » : on garde le doigt posé).
# Lancer : python3 outils/tiens-bon/cartes/dos.py ; écrit tiens-bon/images/dos.webp
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tiens-bon', 'images')) + '/'
def bruit(H, W, n, seed): r = np.random.default_rng(seed); return nd.zoom(r.random((n + 3, n + 3)), (H / (n + .0), W / (n + .0)), order=3)[:H, :W] - .5
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def empreinte(H=1200, W=960, lam=.135, seed=4):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); x = (x / W * 2 - 1) * .98; y = (1 - y / H * 2) * 1.225
    x = x + bruit(H, W, 4, seed) * .10; A = .10 + .62 * np.exp(-((y - .02) / .62) ** 2)
    mont = y - A * np.exp(-np.abs(x * 1.0) ** 1.12 / .30) - .10 * np.exp(-((np.abs(x) - .62) / .22) ** 2) * sm(y, -.9, .1)
    r = np.sqrt((x / .94) ** 2 + ((y + .06) / 1.16) ** 2) * 1.04 - .06; k = sm(y + .30 * np.abs(x), .22, .86); p = mont * (1 - k) + r * k + bruit(H, W, 5, seed + 1) * .05
    f = np.abs((p / lam) % 1 - .5) * 2; ov = np.sqrt((x / .90) ** 2 + (y / 1.16) ** 2) + bruit(H, W, 7, seed + 2) * .035
    ep = .56 + bruit(H, W, 12, seed + 3) * .34 + bruit(H, W, 40, seed + 5) * .22 - .42 * sm(ov, .80, 1.0); g = np.hypot(*np.gradient(p / lam)) * 2
    a = np.clip((ep - f) / np.maximum(g, 1e-4) + .5, 0, 1) * np.clip((1 - ov) * 60, 0, 1); a = nd.gaussian_filter(a, 1.6); return np.clip((a - .42) * 5 + .5, 0, 1), y, ov
W, H = 900, 1260; y, x = np.mgrid[0:H, 0:W].astype(np.float32); u = (x / W * 2 - 1); v = (y / H * 2 - 1) * H / W; nr = np.array([12, 13, 19], np.float32); bl = np.array([236, 231, 220], np.float32); am = np.array([255, 160, 62], np.float32); ro = np.array([255, 88, 62], np.float32)
def lignes(p, ep): f = np.abs((p % 1) - .5) * 2; g = np.hypot(*np.gradient(p)) * 2; return np.clip((ep - f) / np.maximum(g, 1e-4) + .5, 0, 1)
r = np.hypot(u, v); th = np.arctan2(v, u); a = lignes(r * 19 + .55 * np.cos(th * 9) * sm(r, .5, 1.5) + bruit(H, W, 4, 3) * .4, .10 + .42 * sm(r, .55, 1.6)) * .55
b = lignes((u * .8 + v) * 13 + np.sin(u * 5) * .9, .30) * .28 * sm(r, 1.0, 1.6); o = nr + (bl - nr) * np.maximum(a, b)[..., None] * .62
q = sm(np.sqrt((u / .60) ** 2 + (v / .74) ** 2), .92, 1.05)[..., None]; o = nr * (1 - q) + o * q
e, _, _ = empreinte(1200, 960); h = 760; w = 608; e = np.asarray(Image.fromarray((e * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32)[..., None] / 255; t = np.linspace(0, 1, h)[:, None, None]; c = bl * (1 - sm(t, .3, .6)) + am * sm(t, .3, .6); c = c * (1 - sm(t, .6, .95)) + ro * sm(t, .6, .95)
x0, y0 = (W - w) // 2, (H - h) // 2; z = o[y0:y0 + h, x0:x0 + w]; o[y0:y0 + h, x0:x0 + w] = z * (1 - e) + c * e
m = np.minimum(np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y)); o = np.where(((m > 22) & (m < 30))[..., None], bl * .82, o); o = np.where((m <= 22)[..., None], nr, o); o = np.where(((m > 36) & (m < 39))[..., None], bl * .5, o)
im = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).resize((600, 840), Image.LANCZOS); im.save(os.environ.get('SORTIE', D + 'dos.webp'), quality=78, method=6)
