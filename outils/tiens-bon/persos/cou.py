"""Le cou du panda (monsieur, 29/12/2026 : « on dirait que sa tête se décolle de son corps »).
Sous la joue, le corps découpé s'arrêtait net, tout droit et sans contour : dès que la tête bougeait, on voyait la coupe. On ne touche à rien de visible au repos :
on prolonge seulement, sous la tête, le poitrail arrondi avec son trait.
   python3 outils/tiens-bon/persos/cou.py   lit pompes/persos/vif/panda-1d.webp, écrit panda-1.webp à côté de ce fichier (monde.cjs le copie dans l'appli)"""
import os
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__)); A = Image.open(os.path.join(ICI, '../../../pompes/persos/vif/panda-1d.webp')).convert('RGBA'); Z = 8
CORPS = (28, 125, 937, 876); K = 327 / (937 - 28)
TRAIT, FOND = (38, 22, 26, 255), (49, 46, 43, 255)
def bezier(p, n=40): return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d for a, b, c, d in zip(*p)) for t in (i / n for i in range(n + 1))]
devant = bezier([(921, 618), (924, 570), (905, 510), (846, 452)])                   # le devant du poitrail remonte et rentre sous le menton
nuque = bezier([(452, 137), (560, 130), (650, 190), (690, 330)])                   # la nuque : le dos continue en rond sous la tête (soulevé, sa tête bascule vers l'avant)
for u, v in ((2, 2), (333, 2)):                                                     # le corps, et le corps sans sa patte
    m = lambda q: ((q[0] - CORPS[0]) * K * Z, (q[1] - CORPS[1]) * K * Z)
    c = A.crop((u, v, u + 327, v + 270)); g = Image.new('RGBA', (327 * Z, 270 * Z), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    # ce qui dépasse du nouvel arrondi, à droite, s'efface
    e = Image.new('L', g.size, 0); ImageDraw.Draw(e).polygon([m(q) for q in devant] + [m((846, 380)), m((960, 380)), m((960, 612))], fill=255); e = e.resize(c.size, Image.LANCZOS)
    a = c.getchannel('A'); c.putalpha(Image.composite(Image.new('L', c.size, 0), a, e))
    # le cou : du dos jusqu'au poitrail, plus haut qu'avant
    d.polygon([m(q) for q in devant] + [m(q) for q in ((760, 430), (640, 430), (560, 400), (520, 470), (600, 560), (700, 610), (820, 640))], fill=FOND)
    d.polygon([m(q) for q in nuque] + [m(q) for q in ((700, 480), (640, 540), (540, 520), (470, 400), (455, 250), (470, 170))], fill=FOND); N = [m(q) for q in nuque]; d.line(N, fill=TRAIT, width=int(3.1 * Z), joint='curve')
    L = [m(q) for q in devant]; w = 3.1 * Z; d.line(L, fill=TRAIT, width=int(w), joint='curve')
    for q in L: d.ellipse((q[0] - w / 2, q[1] - w / 2, q[0] + w / 2, q[1] + w / 2), fill=TRAIT)
    g = g.resize(c.size, Image.LANCZOS); f = Image.new('RGBA', c.size, (0, 0, 0, 0)); f.alpha_composite(g); f.alpha_composite(c)
    # le trait passe devant l'ancien bord, le reste du dessin garde le dessus
    t = Image.new('RGBA', (327 * Z, 270 * Z), (0, 0, 0, 0)); dt = ImageDraw.Draw(t); dt.line(L, fill=TRAIT, width=int(w), joint='curve'); dt.line(N[8:], fill=TRAIT, width=int(w), joint='curve'); f.alpha_composite(t.resize(c.size, Image.LANCZOS)); A.paste(f, (u, v))
A.save(os.path.join(ICI, 'panda-1.webp'), quality=94, alpha_quality=100, method=6, exact=True); print(os.path.getsize(os.path.join(ICI, 'panda-1.webp')) // 1024, 'Ko')
