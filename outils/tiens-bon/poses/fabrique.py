"""Découpe une planche de poses (fond bleu uni, 8 poses, 2 rangées de 4, tourné vers la droite) en une seule image, avec la place des pieds de chaque pose.
   python3 -I outils/tiens-bon/poses/fabrique.py   (écrit <nom>-poses.webp et poses-fiches.js, à côté)
   RANGÉ le 29/12/2026, pas dans l'appli : monsieur a trouvé le panda « mort » avec des dessins fixes. Il préfère le personnage qui respire (moteur/betes.js, peint.js).
   Les dessins ne sont pas retouchés. Seuls ajouts : les paupières baissées (yeux recouverts de la couleur de la tache) et le bras qui salue, tourné à l'épaule."""
import json, os, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.join(ICI, '..', '..', '..')
# yeux : [x, y, demi-largeur, demi-hauteur] ; bras : épaule, trait de coupe (de haut en bas), angles
PLANCHES = {'panda': {'cligne': {1: [[240.5, 207.8, 9.5, 11], [303, 206, 8.5, 10.5]], 8: [[1143.3, 500, 9.5, 11], [1205.3, 495, 9, 11]]},
    'bras': {'pose': 7, 'aisselle': [898.7, 575], 'joue': [907.5, 497], 'haut': [[909.7, 479], [911.7, 434]], 'dessous': [[907.5, 497], [891, 515], [885, 549], [898, 574], [920, 535]], 'angles': [-7, 10]}}}
def detoure(a):
    """alpha : le bord est un mélange du trait sombre et du bleu ; on retire le bleu au lieu de le laisser autour du dessin"""
    B = np.median(a[:40].reshape(-1, 3), 0); d = np.sqrt(((a - B) ** 2).sum(2)); plein = d > 150; l, n = nd.label(d > 60); t = nd.sum(np.ones_like(d), l, range(1, n + 1)); garde = np.isin(l, [i + 1 for i in range(n) if t[i] > 500]); garde = nd.binary_fill_holes(garde)
    trait = np.array([44, 28, 26.]); bord = nd.distance_transform_edt(garde) <= 3.2; hors = nd.binary_dilation(garde, iterations=2) & ~garde
    al = garde.astype(float); z = bord | hors; m = np.clip(((a - B) @ (trait - B)) / ((trait - B) @ (trait - B)), 0, 1); al[z] = np.clip((m[z] - .12) / .8, 0, 1); c = a.copy(); mel = z & (al < .995); c[mel] = trait
    bleu = garde & ~z & (a[..., 2] > a[..., 0] + 60); c[bleu] = trait; return c, al, garde
def fabrique(nom, r):
    a = np.asarray(Image.open(os.path.join(ICI, nom + '.jpg')).convert('RGB')).astype(float); c, al, garde = detoure(a); l, n = nd.label(garde)
    o = sorted([(s, i + 1) for i, s in enumerate(nd.find_objects(l))], key=lambda q: (q[0][0].stop > a.shape[0] * .6, q[0][1].start)); assert len(o) == 8, len(o)
    I = {}
    for k, (s, i) in enumerate(o, 1):
        y0, y1, x0, x1 = s[0].start - 3, s[0].stop + 3, s[1].start - 3, s[1].stop + 3; m = nd.binary_dilation(l == i, iterations=3); im = np.dstack([c, al * 255 * m])[y0:y1, x0:x1]; I[str(k)] = (Image.fromarray(im.round().astype('uint8'), 'RGBA'), x0, y0)
    for k, yeux in r.get('cligne', {}).items():
        im, x0, y0 = I[str(k)]; g = im.resize((im.width * 4, im.height * 4), Image.LANCZOS); d = ImageDraw.Draw(g)
        for x, y, w, h in yeux:
            X, Y = (x - x0) * 4, (y - y0) * 4; anneau = [a[int(y + (h + 3) * math.sin(t)), int(x + (w + 3) * math.cos(t))] for t in np.linspace(0, 6.28, 24)]; d.ellipse([X - w * 4, Y - h * 4, X + w * 4, Y + h * 4], fill=tuple(int(v) for v in np.median(anneau, 0)) + (255,)); d.arc([X - w * 3.4, Y - h * 1.2, X + w * 3.4, Y + h * 2.6], 15, 165, fill=(26, 14, 12, 255), width=11)
        I[str(k) + 'c'] = (g.resize(im.size, Image.LANCZOS), x0, y0)
    if 'bras' in r:
        b = r['bras']; im, x0, y0 = I[str(b['pose'])]; M = 40; g = Image.new('RGBA', (im.width + 2 * M, im.height + 2 * M)); g.paste(im, (M, M)); x0 -= M; y0 -= M; A = np.asarray(g).copy(); yy, xx = np.mgrid[:g.height, :g.width]; loc = lambda q: (q[0] - x0, q[1] - y0)
        # le bras : tout ce qui est à droite de la ligne joue-aisselle ; il tourne à l'aisselle, sous le corps. « dessous » prolonge le bras derrière la joue, pour que rien ne s'ouvre quand il s'écarte
        zone = Image.new('L', g.size); ImageDraw.Draw(zone).polygon([loc(b['aisselle']), loc(b['joue']), *map(loc, b['haut']), (g.width, loc(b['haut'][-1])[1]), (g.width, loc(b['aisselle'])[1])], fill=255); bras = np.asarray(zone) > 0; corps = A.copy(); corps[bras, 3] = 0; br = A.copy(); br[~bras, 3] = 0
        so = Image.new('RGBA', (g.width * 4, g.height * 4), (44, 28, 26, 0)); d = ImageDraw.Draw(so); q4 = [(x * 4, y * 4) for x, y in map(loc, b['dessous'])]; d.polygon(q4, fill=(68, 60, 54, 255)); d.line(q4[:2], fill=(44, 28, 26, 255), width=14); so = so.resize(g.size, Image.LANCZOS); so.alpha_composite(Image.fromarray(br)); br = np.asarray(so)
        for j, ang in enumerate(b['angles']):
            t = Image.fromarray(br).rotate(-ang, Image.BICUBIC, center=(b['aisselle'][0] - x0, b['aisselle'][1] - y0)); f = t.copy(); f.alpha_composite(Image.fromarray(corps)); q = f.getbbox(); I[str(b['pose']) + 'bcd'[j]] = (f.crop(q), x0 + q[0], y0 + q[1])
    return I, {k: v[1] for k, v in I.items()}
def range_(I):
    """toutes les poses sur une image ; pied : le point du sol sous son poids, par rapport au coin de la pose"""
    W, x, y, h, pos = 1160, 0, 0, 0, {}
    for k, (im, _, _) in I.items():
        if x + im.width > W: x, y, h = 0, y + h + 4, 0
        pos[k] = (x, y); x += im.width + 4; h = max(h, im.height)
    P = Image.new('RGBA', (W, y + h))
    for k, (im, _, _) in I.items(): P.paste(im, pos[k])
    return P, pos
# où est le milieu des appuis de chaque pose, sur la planche (x), et son sol (y)
PIEDS = {'panda': {1: [186, 336], 2: [504, 336], 3: [822, 336], 4: [1150, 327], 5: [205, 682], 6: [522, 690], 7: [830, 690], 8: [1140, 688]}}
F = {}
for nom, r in PLANCHES.items():
    I, _ = fabrique(nom, r); P, pos = range_(I); f = os.path.join(ICI, nom + '-poses.webp'); P.save(f, quality=90, alpha_quality=100, method=6)
    F[nom] = {k: [*pos[k], im.width, im.height, PIEDS[nom][int(k[0])][0] - x0, PIEDS[nom][int(k[0])][1] - y0] for k, (im, x0, y0) in I.items()}; print(nom, P.size, os.path.getsize(f) // 1024, 'Ko')
open(os.path.join(ICI, 'poses-fiches.js'), 'w').write('/* Fabriqué par outils/tiens-bon/poses/fabrique.py. Pour chaque pose : x, y, largeur, hauteur dans l’image, puis le point posé au sol. */\nwindow.POSES_FICHES = ' + json.dumps(F).replace(' ', '') + ';\n')
