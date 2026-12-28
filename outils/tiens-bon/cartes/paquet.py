# Le paquet : un sachet noir mat dont la gravure laisse voir le film irisé.
from art import *
W, HH = 640, 980; BD = 78
def traits(nom, larg, haut, cx, bas, k=2, pas=5.4):
    t = pose(perso(nom, larg, haut), cx, bas, W, HH); a = arr(t); A = a[..., 3]; Y = (a[..., :3] @ np.array([.3, .59, .11], np.float32)) * (A > .02); m = Y[A > .5]; Yn = np.clip((Y - np.percentile(m, 4)) / (np.percentile(m, 97) - np.percentile(m, 4)), 0, 1)
    h = gonfle(A) * 120 + flou(Yn * A, 7) * 34 + flou(Yn * A, 2) * 5; T = Yn ** 1.35; g = lambda q: nd.zoom(q, k, order=1); y, x = np.mgrid[0:HH * k, 0:W * k].astype(np.float32) / k; hz, Tz, Az = g(h), g(T), g(A)
    c, s = math.cos(math.radians(14)), math.sin(math.radians(14)); f = (y * c + x * s - hz) / pas; fr = np.abs(f - np.floor(f) - .5) * 2; e = Tz * .84; tr = np.clip((e - fr) * pas * k / 2 + .5, 0, 1) * (e > .05) * np.clip((Az - .5) * 8, 0, 1)
    tr = arr(img(tr).resize((W, HH), Image.LANCZOS)); b = np.clip(nd.binary_dilation(A > .5, iterations=2).astype(np.float32) - (A > .5), 0, 1); return np.maximum(tr, flou(b, .7) * .9), A
def spectre(t, teintes):
    c = np.array(teintes, np.float32) / 255; t = (t % 1) * len(c); i = np.floor(t).astype(int) % len(c); f = (t - np.floor(t))[..., None]; f = f * f * (3 - 2 * f); return c[i] * (1 - f) + c[(i + 1) % len(c)] * f
def paquet(nom, titre, teintes, sortie, seed=1, larg=500):
    y, x = np.mgrid[0:HH, 0:W].astype(np.float32); r = np.random.default_rng(seed); u, v = x / W * 2 - 1, y / HH
    # le relief du sachet
    hb = np.clip((y - BD) / 150, 0, 1) * np.clip((HH - BD - y) / 150, 0, 1); hb = hb * hb * (3 - 2 * hb); h = 58 * (1 - np.abs(u) ** 3.2) * (.30 + .70 * hb)
    pli = nd.zoom(r.random((7, 34)), (HH / 7, W / 34), order=3)[:HH, :W] - .5; pres = np.exp(-(y - BD) / 105) * (y > BD) + np.exp(-(HH - BD - y) / 105) * (y < HH - BD); h += pli * 26 * pres
    mou = nd.zoom(r.random((9, 6)), (HH / 9, W / 6), order=3)[:HH, :W] - .5; h += mou * 15 * hb; fin = nd.zoom(r.random((40, 26)), (HH / 40, W / 26), order=3)[:HH, :W] - .5; h += fin * 3.2
    for sx in (-1, 1):
        for i in range(5):
            y0 = r.uniform(BD + 60, HH - BD - 60); a = r.uniform(-.5, .5); l_ = r.uniform(60, 150); dx = (x if sx < 0 else W - x); q = (y - y0) - a * dx; h += np.exp(-(q / 9) ** 2) * np.exp(-dx / l_) * 7
    band = (y < BD) | (y > HH - BD); st = np.sin(x / 7.2 * math.pi) * 2.6; h = np.where(band, 20 + st + np.sin(np.clip(np.minimum(y, HH - y) / BD, 0, 1) * math.pi) * 3, h); h = flou(h, 1.1)
    gy, gx = np.gradient(h); k = .95; nz = 1 / np.sqrt(1 + (gx * k) ** 2 + (gy * k) ** 2); nx, ny = -gx * k * nz, -gy * k * nz
    l = np.clip(nx * -.42 + ny * -.60 + nz * .68, 0, 1); rx, ry = 2 * nz * nx, 2 * nz * ny
    film = spectre(.12 + rx * .55 + ry * .75 + v * .55 + u * .18 + mou * .5, teintes); lum = .20 + .95 * l + .28 * np.sin(ry * 4 + rx * 2.4 + 1); film = film * np.clip(lum, .1, 1.6)[..., None]; film = film + (l ** 30)[..., None] * .8; film = np.clip(film, 0, 1.15)
    # l'encre noire, réservée là où il y a la gravure et le texte
    tr, A = traits(nom, larg, 470, W / 2, 742); T = Image.new('L', (W * 2, HH * 2)); q = ImageDraw.Draw(T); f = police('fell-sc', 176); q.text((W, 356), 'STAY COLD', font=f, fill=255, anchor='mm'); q.line([W - 380, 456, W - 118, 456], fill=235, width=3); q.line([W + 118, 456, W + 380, 456], fill=235, width=3); q.text((W, 456), 'cinq cartes', font=police('fell-i', 58), fill=255, anchor='mm'); q.text((W, 1616), titre, font=police('fell-sc', 104), fill=255, anchor='mm')
    T = arr(T.resize((W, HH), Image.LANCZOS)); T = T * (1 - np.clip(A * 1.4, 0, 1) * (y < 700)); cad = np.zeros((HH, W), np.float32); m1, m2 = 30, 36
    for m, e in ((26, 2.6), (36, 1.2)): dd = np.maximum(np.maximum(m - x, x - (W - m)), np.maximum(BD + m - y, y - (HH - BD - m))); cad = np.maximum(cad, np.clip(e - np.abs(dd), 0, 1))
    res = np.clip(np.maximum(np.maximum(tr, T), cad), 0, 1); encre = (~band) * (1 - res); enc = np.array([.030, .031, .040]) * (.6 + 1.1 * l[..., None]) + (l ** 9)[..., None] * .13 + (np.clip(np.sin(ry * 4 + rx * 2.4 + 1), 0, 1) ** 4 * l)[..., None] * .07 + film * .035
    # le nom du perso et la petite ligne restent lisibles partout : l'argent n'y descend jamais dans le noir
    clair = ((y > 760) | ((y > 200) & (y < 250))) * (T > .02); film = np.where(clair[..., None], np.maximum(film, .42 + .5 * film), film)
    o = film * (1 - encre[..., None]) + enc * encre[..., None]
    # le bord dentelé, coupé en haut et en bas
    dent = np.abs((x / 11) % 1 - .5) * 2 * 6; creux = 9 * (1 - (2 * v - 1) ** 2); al = np.clip(y - dent - 1, 0, 1) * np.clip(HH - 2 - dent - y, 0, 1) * np.clip(x - creux - 1 + .5, 0, 1) * np.clip(W - 2 - creux - x + .5, 0, 1); bordl = np.clip(np.minimum(x - creux, W - creux - x) / 12, 0, 1); o = o * (.45 + .55 * bordl[..., None])
    im = Image.fromarray(np.dstack([(np.clip(o, 0, 1) * 255), al * 255]).astype(np.uint8), 'RGBA'); im.save(sortie, quality=84, method=6, alpha_quality=90) if sortie.endswith('webp') else im.save(sortie); return im
FILMS = {'panda': [(120, 220, 190), (250, 236, 160), (244, 140, 180), (120, 130, 240), (90, 210, 240)], 'tortue': [(255, 150, 190), (255, 224, 150), (130, 230, 180), (90, 180, 240), (200, 140, 250)], 'fennec': [(255, 214, 120), (255, 150, 110), (200, 120, 240), (90, 120, 250), (250, 240, 190)], 'mouton': [(130, 120, 255), (90, 190, 255), (250, 230, 130), (220, 120, 230), (90, 90, 220)], 'chat': [(150, 230, 255), (240, 250, 255), (150, 160, 255), (220, 170, 255), (110, 210, 230)], 'cerbere': [(255, 90, 60), (255, 190, 70), (255, 80, 140), (150, 60, 200), (255, 230, 150)]}
NOMS = dict(panda='Pandodo', tortue='Tortulotus', fennec='Fennétoile', mouton='Moutonnerre', chat='Glachaton', cerbere='Cerbraise')
def un(n): return paquet(n + ('-joie' if n in ('panda',) else ''), NOMS[n], FILMS[n], f'paquets/{n}.webp', seed=len(n) + 3).resize((320, 490), Image.LANCZOS)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as E; os.makedirs('paquets', exist_ok=True)
    with E(3) as e: r = list(e.map(un, NOMS))
    o = Image.new('RGB', (6 * 330, 500), (14, 15, 20))
    for i, x in enumerate(r): o.paste(x, (i * 330 + 5, 5), x)
    o.save('p1.png'); print([os.path.getsize(f'paquets/{n}.webp') // 1024 for n in NOMS])
