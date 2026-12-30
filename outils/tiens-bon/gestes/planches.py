"""Range les images rendues (rend.py) en planches pour le site : python3 planches.py <dossier des images>
Écrit tiens-bon/gestes/x.webp (en grand), p-x.webp (en petit), vignettes.webp et tiens-bon/gestes-vues.js. Ne remplace que ce qu'il sait refaire."""
import sys, os, re, json, math
import numpy as np
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tiens-bon'); S = os.path.join(R, 'gestes')
# la meilleure image pour une vignette, en part du mouvement
MOMENT = dict(pompes=.62, pompes_f=.62, squats=.8, squats_f=.6, tractions=.75, tractions_f=.75, dips=.75, dips_t=.75, burpees=.78, burpees_f=.36, course=.1, balade=.1, douche=.5)
L = {}
for f in sorted(os.listdir(D)):
    m = re.match(r'(\w+)_(\d+)\.png$', f)
    if m: L.setdefault(m[1], []).append(os.path.join(D, f))
fond = Image.open(L.pop('douche_fond')[0]).convert('RGBA') if 'douche_fond' in L else None
V, vig = {}, []
def bords(im, f=.09):  # l'ombre s'efface avant le bord de l'image ; la personne, elle, n'est pas touchée
    A = np.asarray(im).astype(np.float32).copy(); h, w = A.shape[:2]; d = f * max(w, h); x = np.arange(w) + .5; y = np.arange(h) + .5
    m = np.minimum(np.clip(np.minimum(x, w - x) / d, 0, 1)[None], np.clip((h - y) / d, 0, 1)[:, None]); m = m * m * (3 - 2 * m); a = A[..., 3]; plein = np.clip((a - 170) / 60, 0, 1); A[..., 3] = a * (plein + (1 - plein) * m); return Image.fromarray(A.round().astype(np.uint8), 'RGBA')
def pose(im, w, h, W, H):  # au milieu, sans déformer
    r = im.resize((w, h), Image.LANCZOS); t = Image.new('RGBA', (W, H)); t.paste(r, ((W - w) // 2, H - h)); return t
for g, F in sorted(L.items()):
    I = [Image.open(f).convert('RGBA') for f in F]
    if g == 'douche':
        if not fond: continue
        I = [Image.alpha_composite(fond, i) for i in I]
    I = [bords(i) for i in I]; n = len(I); w0, h0 = I[0].size; k = (430 if n > 30 else 520) / max(w0, h0); w, h = round(w0 * k), round(h0 * k); W, H = -(-w // 5) * 5, -(-h // 5) * 5; c = math.ceil(math.sqrt(n * H / W)); l = math.ceil(n / c)
    big = Image.new('RGBA', (c * W, l * H)); petit = Image.new('RGBA', (c * W * 2 // 5, l * H * 2 // 5))
    for i, im in enumerate(I):
        a = pose(im, w, h, W, H); big.paste(a, (i % c * W, i // c * H)); petit.paste(a.resize((W * 2 // 5, H * 2 // 5), Image.LANCZOS), (i % c * W * 2 // 5, i // c * H * 2 // 5))
    big.save(f'{S}/{g}.webp', quality=62, alpha_quality=70, method=6); petit.save(f'{S}/p-{g}.webp', quality=62, alpha_quality=60, method=6)
    V[g] = dict(n=n, c=c, w=W, h=H, p=.4); i = I[round(MOMENT.get(g, .5) * (n - 1))]; k = min(330 / w0, 250 / h0); vig.append((g, i.resize((round(w0 * k), round(h0 * k)), Image.LANCZOS)))
    print(g, n, (W, H), os.path.getsize(f'{S}/{g}.webp') // 1024, 'Ko', os.path.getsize(f'{S}/p-{g}.webp') // 1024, 'Ko')
C = 5; T = Image.new('RGBA', (C * 340, math.ceil(len(vig) / C) * 260)); P = {}
for i, (g, im) in enumerate(vig): x, y = i % C * 340 + 5, i // C * 260 + 5; T.paste(im, (x, y)); P[g] = [x, y, *im.size]
T.save(f'{S}/vignettes.webp', quality=80, alpha_quality=85, method=6); V['_'] = dict(L=P)
open(f'{R}/gestes-vues.js', 'w').write('/* Fabriqué par outils/tiens-bon/gestes/planches.py : ne pas modifier ici. */\nconst POSES_G = ' + json.dumps(V, separators=(',', ':')) + ';\n')
