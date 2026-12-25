# Six façons de montrer le même perso : gravure, affiche, néon, vitrail, toile, or. Rien n'est redessiné : tout part des images de monsieur.
import numpy as np, sys, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from scipy import ndimage as nd
import os; AT = os.environ.get('ATELIER', '/tmp/cartes').rstrip('/') + '/'; ICI = AT + 'polices/'; PE = AT + 'persos/'
L, H = 720, 1008
def police(n, t): return ImageFont.truetype(ICI + n + '.ttf', t)
def flou(a, r): return nd.gaussian_filter(a.astype(np.float32), (r, r, 0) if a.ndim == 3 else r)
def perso(nom, larg, haut):
    """l'image du perso, recadrée au plus juste, tenant dans larg x haut"""
    im = Image.open(PE + nom + '.png').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    k = min(larg / im.width, haut / im.height); return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
def pose(im, cx, bas, W=L, HH=H):
    t = Image.new('RGBA', (W, HH)); t.alpha_composite(im, (round(cx - im.width / 2), round(bas - im.height))) if 0 <= bas - im.height else t.paste(im, (round(cx - im.width / 2), round(bas - im.height)), im); return t
def arr(im): return np.asarray(im).astype(np.float32) / 255
def img(a): return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
def gonfle(A, part=.42):
    """un volume à partir de la silhouette, comme un ballon"""
    d = nd.distance_transform_edt(A > .5); R = d.max() * part * 2; x = np.clip(d / R, 0, 1); return flou(np.sqrt(1 - (1 - x) ** 2), 4)
def bruit(W, HH, e, g, seed=0):
    r = np.random.default_rng(seed); n = r.random((HH // e + 3, W // e + 3)); n = nd.zoom(n, e, order=3)[:HH, :W]; return n if not g else flou(n, g)
def texte_cercle(taille, r, t, pol, esp=1.0, dep=-90):
    im = Image.new('L', (taille, taille)); f = pol; n = len(t); pas = [f.getlength(c) * esp for c in t]; tot = sum(pas); a = dep - math.degrees(tot / r) / 2
    for c, w in zip(t, pas):
        a += math.degrees(w / r) / 2; g = Image.new('L', (220, 220)); ImageDraw.Draw(g).text((110, 110), c, font=f, fill=255, anchor='mm'); g = g.rotate(-(a + 90), Image.BICUBIC)
        x, y = taille / 2 + r * math.cos(math.radians(a)), taille / 2 + r * math.sin(math.radians(a)); im.paste(ImageChops.lighter(im.crop((round(x) - 110, round(y) - 110, round(x) + 110, round(y) + 110)), g), (round(x) - 110, round(y) - 110)); a += math.degrees(w / r) / 2
    return im

# ---------- 1. la gravure : une planche de vieux livre d'histoire naturelle, blanc sur noir
def gravure(nom, titre, latin, planche, sortie=None):
    k = 3; p = perso(nom, 560, 560); t = pose(p, L / 2, 742); a = arr(t); A = a[..., 3]; Y = (a[..., :3] @ np.array([.3, .59, .11], np.float32)) * (A > .02)
    m = Y[A > .5]; lo, hi = np.percentile(m, 4), np.percentile(m, 97); Yn = np.clip((Y - lo) / (hi - lo), 0, 1)
    h = gonfle(A) * 120 + flou(Yn * A, 7) * 34 + flou(Yn * A, 2) * 5
    T = np.clip(Yn, 0, 1) ** 1.5; g = lambda q: nd.zoom(q, k, order=1)
    y, x = np.mgrid[0:H * k, 0:L * k].astype(np.float32) / k; hz, Tz, Az = g(h), g(T), g(A)
    def trame(ang, pas, seuil=0, plein=.86):
        c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang)); f = (y * c + x * s - hz) / pas; fr = np.abs(f - np.floor(f) - .5) * 2
        e = np.clip((Tz - seuil) / (1 - seuil), 0, 1) * plein; return np.clip((e - fr) * pas * k / 2 + .5, 0, 1) * (e > .05)
    tr = trame(14, 5.0) * np.clip((Az - .5) * 8, 0, 1); tr = np.maximum(tr, trame(-52, 5.6, .62, .5) * np.clip((Az - .5) * 8, 0, 1))
    tr = np.asarray(img(tr).resize((L, H), Image.LANCZOS)).astype(np.float32) / 255
    bord = np.clip(nd.binary_dilation(A > .5, iterations=2).astype(np.float32) - (A > .5), 0, 1); tr = np.maximum(tr, flou(bord, .7) * .85)
    # le sol : quelques traits d'ombre sous les pattes
    d = Image.new('L', (L * 2, H * 2)); q = ImageDraw.Draw(d); r = np.random.default_rng(planche); bb = t.getchannel('A').getbbox()
    for i in range(46):
        yy = bb[3] - 12 + i * .95 + r.random(); w = (1 - (i / 46) ** 1.6) * (bb[2] - bb[0]) * (.44 + .12 * r.random()); x0 = L / 2 - w + r.normal(0, 14); q.line([(x0 * 2, yy * 2), ((x0 + 2 * w + r.normal(0, 26)) * 2, yy * 2 + r.normal(0, 2))], fill=int(150 * (1 - i / 50)), width=2 if i % 3 else 3)
    sol = arr(d.resize((L, H), Image.LANCZOS)) * (1 - np.clip(A * 1.2, 0, 1)); sol[:, :60] = 0; sol[:, -60:] = 0; tr = np.maximum(tr, sol * .8)
    # la lettre et le filet de la planche
    c = Image.new('L', (L * 2, H * 2)); q = ImageDraw.Draw(c)
    for m_, w in ((52, 5), (66, 2)): q.rectangle([m_, m_, L * 2 - m_, H * 2 - m_], outline=255, width=w)
    q.text((L, 206), 'PL. ' + romain(planche) + '.', font=police('fell-sc', 46), fill=225, anchor='mm')
    q.text((L, 1700), titre, font=police('fell-sc', 118 if len(titre) < 11 else 104), fill=255, anchor='mm'); q.text((L, 1812), latin, font=police('fell-i', 60), fill=215, anchor='mm')
    tr = np.maximum(tr, arr(c.resize((L, H), Image.LANCZOS)) * .92)
    grain = bruit(L, H, 3, .6, 3); pap = .045 + .03 * bruit(L, H, 60, 0, 5) + .018 * grain; enc = np.array([.925, .905, .86], np.float32); fond = pap[..., None] * np.array([1.0, 1.02, 1.12], np.float32)
    o = fond * (1 - tr[..., None]) + enc * tr[..., None] * (.90 + .10 * grain[..., None]); im = img(o); 
    if sortie: im.save(sortie, quality=80, method=6)
    return im
def romain(n):
    s = ''
    for v, c in ((50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')):
        while n >= v: s += c; n -= v
    return s

# ---------- 2. l'affiche : couleurs franches, encre qui bave un peu, trame de points ; quatre compositions
def affiche(nom, titre, fond, rond, encre, mot, sortie=None, compo=0):
    K = 2; W, HH = L * K, H * K; f, r_, e = (np.array(c, np.float32) / 255 for c in (fond, rond, encre)); y, x = np.mgrid[0:HH, 0:W].astype(np.float32); o = np.ones((HH, W, 3), np.float32) * f; mix = lambda o, m, c: o * (1 - m[..., None]) + c * m[..., None]
    def points(p, m, c, o):
        gx, gy = (x + y) / 2 ** .5, (x - y) / 2 ** .5; dd = np.hypot((gx % p) - p / 2, (gy % p) - p / 2); return mix(o, np.clip(np.clip(m, 0, 1) * p * .58 - dd + .5, 0, 1) * .92, c)
    haut = 0                                                                      # 0 : titre en haut ; 1 : en bas
    if compo == 0:                                                                 # la lune et ses rayons
        cx, cy, R = W * .60, HH * .575, W * .43; ray = (np.degrees(np.arctan2(y - cy, x - cx)) / 15) % 2 < 1; o = np.where(ray[..., None], o, o * .92 + r_ * .08); o = mix(o, np.clip(R - np.hypot(x - cx, y - cy) + .5, 0, 1), r_); o = points(15, (y - HH * .40) / (HH * .55), e, o)
    elif compo == 1:                                                               # le soleil couché, coupé en lames
        cx, cy, R = W * .5, HH * .565, W * .43; m = np.clip(R - np.hypot(x - cx, y - cy) + .5, 0, 1); q = (y - cy) / R; pas = 92; la = ((y - cy) % pas) < pas * np.clip(.10 + q * .62, 0, .9); o = points(17, 1.15 - y / (HH * .52), o * 0 + f * .82 + e * .18, o); o = mix(o, m * (1 - la * (q > -.12)), r_); o = mix(o, (y > HH * .80).astype(np.float32), e)
    elif compo == 2:                                                               # deux couleurs, coupées en biais ; titre en bas
        haut = 1; m = np.clip((y - HH * .56 - (x - W / 2) * -.32) / 2, 0, 1); o = points(19, (HH * .5 - y) / (HH * .62), r_, o); o = mix(o, m, r_); st = ((x * .32 + y) % 46) < 13; o = mix(o, m * st * np.clip(1 - (y - HH * .55) / (HH * .30), 0, 1), f); o = mix(o, (y > HH * .775).astype(np.float32), e)
    else:                                                                          # les ondes
        cx, cy = W * .5, HH * .545; ro = np.hypot(x - cx, y - cy); q = (ro / 78) % 2; m = np.clip((1 - np.abs(q - 1)) * 39 - 19, 0, 1); ti = np.clip((y - HH * .235) / (HH * .07), 0, 1); o = mix(o, m * np.clip(1.25 - ro / (HH * .60), 0, 1) * ti, r_); o = points(14, (ro - HH * .30) / (HH * .42) * ti, e, o); o = mix(o, (y > HH * .872).astype(np.float32), e)
    im = img(o).convert('RGBA'); d = ImageDraw.Draw(im); cl = (252, 248, 238); T = titre.upper(); lin = lambda c: float((np.where(np.array(c, float) / 255 <= .04, np.array(c, float) / 255 / 12.92, ((np.array(c, float) / 255 + .055) / 1.055) ** 2.4)) @ np.array([.2126, .7152, .0722])); ct = tuple(encre) if (lin(fond) + .05) / (lin(encre) + .05) > (lin(cl) + .05) / (lin(fond) + .05) * .8 else cl
    fo = police('anton', 100); t = min(int(100 * (W - 116) / fo.getlength(T)), 470); fo = police('anton', t); bbt = fo.getbbox(T, anchor='lt'); ht = bbt[3]
    pe = perso(nom, W * .82, HH * (.52 if not haut else .50)); al = pe.getchannel('A'); m = 60; g = Image.new('L', (pe.width + 2 * m, pe.height + 2 * m)); g.paste(al, (m, m)); dist = nd.distance_transform_edt(np.asarray(g) < 128); col = Image.fromarray((np.clip(23 - dist, 0, 1) * 255).astype(np.uint8))
    if haut:
        px, py = round(W / 2 - pe.width / 2), round(HH * .765 - pe.height); d.text((W / 2, HH * .79 + 34), T, font=fo, fill=cl, anchor='mt'); fm = police('anton', 74); d.text((W / 2, 96), mot.upper(), font=fm, fill=ct, anchor='mt')
    else:
        px, py = round(W / 2 - pe.width / 2), round(HH * (.875 if compo == 0 else .85) - pe.height); d.text((W / 2, 92), T, font=fo, fill=ct, anchor='mt')
    im.paste(Image.new('RGBA', col.size, (*encre, 255)), (px - m + 16, py - m + 20), col); im.paste(Image.new('RGBA', col.size, (*cl, 255)), (px - m, py - m), col); im.alpha_composite(pe, (px, py))
    if not haut: fm = police('anton', 78); fm = police('anton', min(78, int(78 * (W - 150) / fm.getlength(mot.upper())))); d.text((W / 2, HH - (112 if compo != 3 else 126)), mot.upper(), font=fm, fill=cl, anchor='mm')
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255; g = bruit(W, HH, 2, .5, 7)[..., None]; us = bruit(W, HH, 5, 1.2, 12)[..., None]; a = a * (.94 + .09 * g) + np.clip(us - .83, 0, 1) * .55; im = img(a).resize((L, H), Image.LANCZOS)
    if sortie: im.save(sortie, quality=82, method=6)
    return im

# ---------- 3. le néon : les traits du dessin deviennent des tubes allumés sur un mur de briques
def briques(W, HH, seed=1):
    bw, bh, j = 128, 46, 5; y, x = np.mgrid[0:HH, 0:W].astype(np.float32); rg = np.floor(y / bh); xx = x + (rg % 2) * bw / 2
    u, v = xx % bw, y % bh; d = np.minimum(np.minimum(u, bw - u), np.minimum(v, bh - v)); d = d + (bruit(W, HH, 7, 1, seed) - .5) * 5
    r = np.random.default_rng(seed); t = r.random((HH // bh + 2, W // bw + 3)); ton = t[rg.astype(int), np.floor(xx / bw).astype(int)]
    haut = np.clip((d - j * .4) / 7, 0, 1); rel = flou(haut + bruit(W, HH, 3, .8, seed + 1) * .25 + bruit(W, HH, 26, 0, seed + 2) * .3, .8); gy, gx = np.gradient(rel)
    return haut, ton, gx, gy
MURS = [[.105, .075, .085], [.070, .085, .110], [.075, .080, .078]]
def neon(nom, titre, c1, c2, mot, sortie=None, seed=1, teinte=0):
    p = perso(nom, 590, 560); t = pose(p, L / 2, 772); a = arr(t); A = a[..., 3]; rgb = a[..., :3]; Y = rgb @ np.array([.3, .59, .11], np.float32)
    # les traits : ce qui est plus sombre que son entourage, dans la silhouette
    loc = flou(Y * A, 7) / np.maximum(flou(A, 7), .05); tr = np.clip((loc - Y - .055) * 9, 0, 1) * (A > .5); tr = flou(tr, .8); tr = nd.binary_opening(tr > .42, iterations=1)
    lab, n = nd.label(tr); s = nd.sum(tr, lab, range(n + 1)); tr = (s >= 70)[lab] & tr
    sil = nd.binary_dilation(A > .5, iterations=5) & ~nd.binary_erosion(A > .5, iterations=1)
    from skimage.morphology import skeletonize
    os_ = skeletonize(tr | sil); lab, n = nd.label(os_, np.ones((3, 3))); s = nd.sum(os_, lab, range(n + 1)); os_ = (s >= 16)[lab] & os_
    d = nd.distance_transform_edt(~os_); d = flou(d, .9)
    sat = rgb.max(-1) - rgb.min(-1); q = np.clip(sat - .18, 0, 1) * A; cl = flou(rgb * q[..., None], 9) / np.maximum(flou(q, 9), .004)[..., None]; cl = cl / np.maximum(cl.max(-1, keepdims=True), .02); cl = np.clip((cl - .28) / .72, .03, 1); fo = np.clip(flou(q, 9) * 9, 0, 1)[..., None]
    C1, C2 = np.array(c1, np.float32) / 255, np.array(c2, np.float32) / 255; dehors = np.clip(1 - nd.distance_transform_edt(~sil) / 7, 0, 1)[..., None]
    base = C1 * dehors + (C2 * (1 - fo) + cl * fo) * (1 - dehors)
    # l'enseigne : le nom écrit au tube
    f = police('neon', 150); w = f.getlength(titre); f = police('neon', min(150, int(150 * 570 / w))); g = Image.new('L', (L, H)); ImageDraw.Draw(g).text((L / 2, 872), titre, font=f, fill=255, anchor='mm'); T = arr(g); dT = flou(nd.distance_transform_edt(T < .5), .6) + (T > .5) * -flou(nd.distance_transform_edt(T > .5), .6)
    coeur = np.clip(1.9 - d, 0, 1); tube = np.clip(3.9 - d, 0, 1); ct, tt = np.clip(-dT / 3.2, 0, 1), np.clip(1.4 - dT, 0, 1)
    em = base * tube[..., None] + C2 * tt[..., None]
    hal = flou(em, 7) * 1.25 + flou(em, 24) * 1.5 + flou(em, 70) * 1.9
    ha, ton, gx, gy = briques(L, H, seed); mur = (np.array(MURS[teinte]) * (.55 + .7 * ton[..., None]) * (.35 + .65 * ha[..., None]))
    lx, ly = [np.stack([np.gradient(flou(hal[..., i], 10))[k] for i in range(3)], -1) for k in (1, 0)]
    rel = 1 + np.clip((gx[..., None] * lx + gy[..., None] * ly) * 420, -.6, 1.6); o = mur * (.30 + hal * 4.6 * rel) + hal * .30
    omb = flou(np.roll(np.roll((tube + tt).clip(0, 1), 16, 0), 10, 1), 5)[..., None]; o = o * (1 - .45 * omb)
    o = o * (1 - tube[..., None]) + (base * .95 + .12) * tube[..., None]; o = o * (1 - tt[..., None]) + (C2 * .95 + .12) * tt[..., None]
    o = o + (coeur + ct * .8)[..., None] * (1 - o) * .86; y, x = np.mgrid[0:H, 0:L]; v = np.hypot((x - L / 2) / L, (y - H * .5) / H); o = o * np.clip(1.28 - v * .95, 0, 1)[..., None]
    im = img(1 - np.exp(-o * 1.35) if 0 else np.clip(o, 0, 1) ** .94)
    if sortie: im.save(sortie, quality=82, method=6)
    return im

# ---------- 4. le vitrail : du verre et du plomb
def vitrail(nom, titre, palette, sortie=None, seed=2):
    from skimage.segmentation import slic
    p = perso(nom, 520, 520); t = pose(p, L / 2, 742); a = arr(t); A = a[..., 3] > .5; rgb = a[..., :3]; pal = np.array(palette, np.float32) / 255; r = np.random.default_rng(seed)
    y, x = np.mgrid[0:H, 0:L].astype(np.float32); cx, cy = L / 2, 470; ro0, th = np.hypot(x - cx, y - cy), np.arctan2(y - cy, x - cx); ro = ro0 * (1 - .075 * np.abs(np.cos(6 * th)) * np.clip(ro0 / 240, 0, 1))
    # la rosace derrière lui
    an = [0, 120, 224, 300, 338, 432, 470, 900]; nb = [12, 12, 24, 48, 24, 48, 24]; seg = np.zeros((H, L), int); k = 1
    for i in range(7):
        m = (ro >= an[i]) & (ro < an[i + 1]); dec = .5 if i % 2 else 0; s = np.floor((th / (2 * math.pi) + .5) * nb[i] + dec).astype(int) % nb[i]; seg[m] = (k + s)[m]; k += nb[i]
    coul = np.zeros((k, 3), np.float32); b = 1
    for i in range(7):
        for s in range(nb[i]): coul[b + s] = pal[(s * (1 if i % 2 else 2) + i) % len(pal)] * r.uniform(.62, 1.0)
        b += nb[i]
    fond = coul[seg]
    # lui, en morceaux de verre
    sl = slic(np.where(A[..., None], rgb, 0), n_segments=84, compactness=7, mask=A, sigma=1.2, start_label=1); m = np.stack([nd.mean(rgb[..., i], sl, range(sl.max() + 1)) for i in range(3)], -1); m[0] = 0
    g = m.mean(-1, keepdims=True); m = np.clip(g + (m - g) * 1.45, 0, 1); pv = m[sl]; pv = pv * .62 + rgb * .38; fond = fond * .80
    S = np.where(A, sl + 5000, seg); C = np.where(A[..., None], pv, fond)
    def bords(q): return (q != np.roll(q, 1, 0)) | (q != np.roll(q, 1, 1))
    pl = bords(S); pl[0] = pl[:, 0] = False; db = nd.distance_transform_edt(~pl); ds = nd.distance_transform_edt(~bords(A.astype(int)))
    fin = np.clip(2.5 - np.where(A, db + .55, db), 0, 1); gros = np.clip(5.2 - ds, 0, 1); plomb = np.maximum(fin, gros)
    # la peinture noire des vrais vitraux : les yeux, la bouche, les traits du dessin
    Y = rgb @ np.array([.3, .59, .11], np.float32); loc = flou(Y * A, 6) / np.maximum(flou(A.astype(np.float32), 6), .05); gris = np.clip((loc - Y - .10) * 7, 0, 1) * A; C = C * (1 - gris[..., None] * .88)
    v = np.clip(db / 16, 0, 1) ** .5; onde = bruit(L, H, 22, 0, seed + 4) * .6 + bruit(L, H, 7, 1, seed + 5) * .4; C = C * (.58 + .5 * v[..., None]) * (.74 + .55 * onde[..., None])
    lum = np.exp(-((x - cx) ** 2 + (y - 330) ** 2) / (2 * 330 ** 2)); rai = np.clip(np.sin(th * 9 + 1.1) * .5 + .5, 0, 1) ** 3 * np.exp(-ro / 520); C = C * np.where(A, .92, .34 + .86 * lum)[..., None] + C * (rai * ~A)[..., None] * .42
    C = C + flou(np.clip(C - .66, 0, 1), 18) * .8 + flou(C, 40) * .12; gy, gx = np.gradient(flou(plomb, 1)); rel = np.clip(.10 + (-gx - gy) * .75, .02, .6)
    o = C * (1 - plomb[..., None]) + (rel * plomb)[..., None] * np.array([.86, .9, 1.0])
    # le cartouche du nom
    T = Image.new('L', (L * 2, H * 2)); q = ImageDraw.Draw(T); q.rounded_rectangle([110, 1690, L * 2 - 110, 1866], 88, fill=255); K_ = arr(T.resize((L, H), Image.LANCZOS)); dk = nd.distance_transform_edt(K_ < .5); o = o * (1 - np.clip(6 - dk, 0, 1) * (K_ < .5) * 1.0)[..., None]
    verre = np.array(palette[0], np.float32) / 255 * .30 + .02; o = o * (1 - K_[..., None]) + verre * (.8 + .5 * onde[..., None]) * K_[..., None]
    T = Image.new('L', (L * 2, H * 2)); f = police('fell-sc', 124 if len(titre) < 11 else 108); ImageDraw.Draw(T).text((L, 1772), titre, font=f, fill=255, anchor='mm'); T = arr(T.resize((L, H), Image.LANCZOS))[..., None]; o = o * (1 - T) + np.array([1.0, .93, .74]) * T
    o = o + flou(T * np.array([1.0, .8, .4]), 9) * .5; im = img(np.clip(o, 0, 1) ** .95)
    if sortie: im.save(sortie, quality=84, method=6)
    return im

# ---------- 6. l'or : une médaille frappée
def or_(nom, titre, sortie=None, metal='or'):
    K = 1.5; W, HH = int(L * K), int(H * K); p = perso(nom, 640, 600); t = pose(p, W / 2, HH * .47 + p.height * .5 - 10, W, HH); a = arr(t); A = a[..., 3]; Y = a[..., :3] @ np.array([.3, .59, .11], np.float32)
    y, x = np.mgrid[0:HH, 0:W].astype(np.float32); cx, cy, R = W / 2, HH * .47, W * .435; ro = np.hypot(x - cx, y - cy); th = np.arctan2(y - cy, x - cx)
    m = Y[A > .5]; Yn = np.clip((Y - np.percentile(m, 3)) / (np.percentile(m, 97) - np.percentile(m, 3)), 0, 1) * (A > .5)
    loc = flou(Y * A, 9) / np.maximum(flou(A, 9), .05); creux = np.clip((loc - Y - .03) * 6, 0, 1) * (A > .5)
    h = gonfle(A, .5) * 62 + flou(Yn * A, 3) * 13 - flou(creux, 1.5) * 11 + flou((A > .5).astype(np.float32), 2.0) * 12
    h += np.clip((ro - (R - 26)) / 7, 0, 1) * np.clip((R - ro) / 7, 0, 1) * 13                 # le bord
    gr = 96; tt = (th / (2 * math.pi) * gr) % 1 - .5; dp = np.hypot(tt * 2 * math.pi * (R - 44) / gr, ro - (R - 44)); h += np.sqrt(np.clip(1 - (dp / 7.5) ** 2, 0, 1)) * 8   # le grènetis
    f = police('fell-sc', 66); ins = texte_cercle(int(2 * R), R - 92, titre.upper() + ' · TIENS BON · MMXXVII', f, 1.06); I = np.zeros((HH, W), np.float32); z = arr(ins); y0, x0 = int(cy - z.shape[0] / 2), int(cx - z.shape[1] / 2); I[y0:y0 + z.shape[0], x0:x0 + z.shape[1]] = z; h += flou(I * (A < .5), 1.2) * 9
    h += bruit(W, HH, 5, 1, 9) * 1.1 + bruit(W, HH, 40, 0, 11) * 5; gy, gx = np.gradient(flou(h, .8)); nz = 1 / np.sqrt(1 + (gx * .62) ** 2 + (gy * .62) ** 2); nx, ny = -gx * .62 * nz, -gy * .62 * nz
    l = np.clip(nx * -.45 + ny * -.62 + nz * .64, 0, 1); ref = 2 * nz * nz - 1; ex = 2 * nz * nx; ey = 2 * nz * ny; env = .5 + .5 * np.sin(ey * 3.3 + ex * 1.7 - 1.0); s = np.clip(l, 0, 1) ** 26
    ao = np.clip((flou(h, 14) - flou(h, 1)) / 14, 0, 1); v = np.clip(.17 + l * .50 + env * .30 - ao * .34, 0, 1); G = np.array({'or': [[.07, .03, .01], [.36, .19, .04], [.80, .53, .15], [1.0, .84, .44], [1.0, .97, .82]]}[metal], np.float32); pos = np.linspace(0, 1, 5)
    o = np.stack([np.interp(v, pos, G[:, i]) for i in range(3)], -1) + s[..., None] * np.array([1.0, .92, .7]) * .75
    dq = np.clip(R - ro + .5, 0, 1)[..., None]; om = flou(np.clip(R + 6 - np.hypot(x - cx - 8, y - cy - 26), 0, 1), 26)[..., None]; vel = np.array([.034, .026, .030]) * (.7 + .9 * bruit(W, HH, 3, .7, 21)[..., None]) * (1.7 - 1.3 * np.hypot((x - cx) / W, (y - cy) / HH)[..., None]); fond = vel * (1 - om * .85); lue = np.exp(-np.maximum(ro - R, 0) / 90)[..., None] * np.array([.30, .17, .04]) * .55
    o = (fond + lue) * (1 - dq) + o * dq; T = Image.new('L', (W, HH)); ImageDraw.Draw(T).text((W / 2, HH - 168), titre, font=police('fell-sc', 104), fill=255, anchor='mm'); T = arr(T)[..., None]; o = o * (1 - T) + np.array([.93, .71, .32]) * T
    im = img(np.clip(o, 0, 1)).resize((L, H), Image.LANCZOS)
    if sortie: im.save(sortie, quality=84, method=6)
    return im

# ---------- 5. le chef-d'œuvre : le perso entre dans un vrai tableau (domaine public), cadre doré et cartel
TO = AT + 'toiles/'
def kuwahara(a, r=4):
    """aplats de pinceau : chaque point prend la couleur du voisin le plus calme"""
    q = []; Y = a.mean(-1); s = 2 * r + 1
    for dy, dx in ((-r, -r), (-r, r), (r, -r), (r, r)):
        o = (dy // 2, dx // 2); m = np.stack([nd.uniform_filter(a[..., i], r + 1, origin=(-(dy // 2), -(dx // 2))) for i in range(a.shape[-1])], -1); m1 = nd.uniform_filter(Y, r + 1, origin=(-(dy // 2), -(dx // 2))); m2 = nd.uniform_filter(Y * Y, r + 1, origin=(-(dy // 2), -(dx // 2))); q.append((m2 - m1 * m1, m))
    v = np.stack([x[0] for x in q]); k = v.argmin(0)[None, ..., None]; return np.take_along_axis(np.stack([x[1] for x in q]), k, 0)[0]
def dorure(W, HH, e, seed=0):
    """le relief d'un cadre : gorge, perles, feuilles ; renvoie la couleur et le masque"""
    y, x = np.mgrid[0:HH, 0:W].astype(np.float32); d = np.minimum(np.minimum(x, W - 1 - x), np.minimum(y, HH - 1 - y)); u = d / e; m = d < e
    vert = np.minimum(x, W - 1 - x) < np.minimum(y, HH - 1 - y); t = np.where(vert, y - HH / 2, x - W / 2)
    h = np.sin(np.clip(u / .16, 0, 1) * math.pi) * 5 + np.maximum(np.sin(np.clip((u - .16) / .56, 0, 1) * math.pi), 0) ** .8 * 13 + np.sin(np.clip((u - .86) / .14, 0, 1) * math.pi) * 4
    pas = e * .36; dt = (t / pas) % 1 - .5; h += np.sqrt(np.clip(1 - (dt * 2.3) ** 2 - ((u - .79) / .06) ** 2, 0, 1)) * 5              # perles
    f = (t / (e * 1.35)) % 1 - .5; w = (u - .44) / .26; fe = np.cos(f * math.pi) * np.clip(1 - w * w, 0, 1); h += fe * 5 * (1 + .35 * np.sin(f * 38 + np.abs(w) * 7)); h += (bruit(W, HH, 4, .8, seed) - .5) * 1.6
    gy, gx = np.gradient(flou(h, .8)); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz; l = np.clip(nx * -.5 + ny * -.62 + nz * .6, 0, 1); env = .5 + .5 * np.sin(2 * nz * ny * 3.1 + 2 * nz * nx * 1.8 - .8); v = np.clip(.10 + l * .48 + env * .28 - bruit(W, HH, 30, 0, seed + 3) * .10, 0, 1); G = np.array([[.05, .025, .01], [.27, .15, .04], [.62, .42, .15], [.90, .72, .36], [1.0, .95, .78]], np.float32)
    return np.stack([np.interp(v, np.linspace(0, 1, 5), G[:, i]) for i in range(3)], -1) + (l ** 22)[..., None] * .35 * np.array([1, .93, .75]), m
def toile(nom, titre, peinture, cadrage, place, legende, sortie=None, melange=.42, pinceau=4, ombre=.5, miroir=0, lum=None, mince=0):
    """cadrage = (centre x, centre y, hauteur) en parts du tableau ; place = (x, bas, largeur) en parts de la carte"""
    P = Image.open(TO + peinture + '.jpg').convert('RGB'); hh = cadrage[2] * P.height; ww = hh * L / H
    if ww > P.width: ww = P.width; hh = ww * H / L
    x0 = min(max(cadrage[0] * P.width - ww / 2, 0), P.width - ww); y0 = min(max(cadrage[1] * P.height - hh / 2, 0), P.height - hh); f = arr(P.crop((round(x0), round(y0), round(x0 + ww), round(y0 + hh))).resize((L, H), Image.LANCZOS))
    p = perso(nom, L * place[2], H * .7); p = p.transpose(Image.FLIP_LEFT_RIGHT) if miroir else p; t = pose(p, L * place[0], H * place[1]); a = arr(t); A = a[..., 3:4]; c = a[..., :3]
    # ses couleurs glissent vers celles du tableau, à l'endroit où il est
    bb = t.getchannel('A').getbbox(); z = f[max(0, bb[1] - 60):min(H, bb[3] + 60), max(0, bb[0] - 60):min(L, bb[2] + 60)].reshape(-1, 3); m = (A[..., 0] > .5); mc, sc = c[m].mean(0), c[m].std(0) + .02; mz, sz = z.mean(0), z.std(0) + .02
    cible = (c - mc) * np.clip(sz / sc, .65, 1.2) + (mz * .75 + mc.mean() * .25 + .06); c = c * (1 - melange) + np.clip(cible, 0, 1) * melange
    if lum: c = c * np.array(lum, np.float32)
    c = np.where(m[..., None], c, 0); c = kuwahara(np.concatenate([c, A], -1), pinceau) if pinceau else np.concatenate([c, A], -1); al = np.clip(flou(c[..., 3], .8), 0, 1)[..., None]; c = np.clip(c[..., :3] / np.maximum(c[..., 3:4], .3), 0, 1)
    gr = np.clip(f - flou(f, 1.6), -.05, .05); c = np.clip(c + gr.mean(-1, keepdims=True) * 1.5, 0, 1)      # le grain de la toile passe sur lui
    d = Image.new('L', (L, H)); q = ImageDraw.Draw(d); w = (bb[2] - bb[0]); q.ellipse([bb[0] + w * .06, bb[3] - w * .07, bb[2] - w * .06, bb[3] + w * .055], fill=255); om = flou(arr(d), w * .022)[..., None] * ombre; o = f * (1 - om); o = o * (1 - al) + c * al
    e = 34 if mince else 46; g, mk = dorure(L, H, e, len(nom) * 7); dd = np.minimum(np.minimum(np.arange(L)[None], L - 1 - np.arange(L)[None]), np.minimum(np.arange(H)[:, None], H - 1 - np.arange(H)[:, None])); o = o * (1 - .62 * np.clip(1 - (dd - e) / 20, 0, 1) ** 1.6)[..., None]; o = np.where(mk[..., None], g, o)
    # le cartel de laiton
    T = Image.new('L', (L * 2, H * 2)); q = ImageDraw.Draw(T); f1 = police('fell-sc', 84); f2 = police('fell-i', 44); wt = max(f1.getlength(titre), f2.getlength(legende)) / 2 + 64; hx, hy = L / 2, H - e - 62; q.rounded_rectangle([(hx - wt / 2) * 2, (hy - 47) * 2, (hx + wt / 2) * 2, (hy + 47) * 2], 12, fill=255); K_ = arr(T.resize((L, H), Image.LANCZOS)); omk = flou(np.roll(K_, 7, 0), 7)[..., None]; o = o * (1 - .6 * omk)
    y, x = np.mgrid[0:H, 0:L].astype(np.float32); br = .72 + .16 * np.sin((x - hx) / wt * 5 + .6) + .05 * bruit(L, H, 2, .5, 4) + .10 * np.clip((hy - y) / 47, -1, 1); plaq = np.stack([np.interp(br, [0, .5, .75, 1], v) for v in ([.18, .55, .80, .98], [.10, .39, .62, .86], [.02, .14, .30, .56])], -1); o = o * (1 - K_[..., None]) + plaq * K_[..., None]
    T = Image.new('L', (L * 2, H * 2)); q = ImageDraw.Draw(T); q.text((hx * 2, (hy - 14) * 2), titre, font=f1, fill=255, anchor='mm'); q.text((hx * 2, (hy + 24) * 2), legende, font=f2, fill=255, anchor='mm'); T = arr(T.resize((L, H), Image.LANCZOS))[..., None]; o = o + np.roll(T, 1, 0) * .16; o = o * (1 - T * .86) + np.array([.10, .05, .01]) * T * .86
    im = img(o)
    if sortie: im.save(sortie, quality=84, method=6)
    return im
