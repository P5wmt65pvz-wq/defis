#!/usr/bin/env python3
"""mesure.py : relever les mesures d'une capture d'écran au lieu de les deviner à l'œil. Tout est donné en pixels de page (ceux du CSS).

  python3 mesure.py <capture> [--largeur=390] [--zone=x,y,l,h | --ecran] [--grille=image.png]
      couleurs avec leur part, blocs (place, taille, arrondi), lignes d'écriture (hauteur, couleur), et une image quadrillée à lire
  python3 mesure.py <modèle> <la nôtre> [--ecran] [--sortie=cote-a-cote.png]
      les deux côte à côte, à la même échelle, avec leurs couleurs, et un tableau des écarts : c'est là qu'on voit ce qui manque

--largeur : la largeur de l'écran d'origine en pixels de page. Devinée pour les téléphones courants. --zone : ne garder qu'un morceau. --ecran : l'image est une affiche de boutique
ou une photo de présentation ; l'écran du téléphone dessiné dedans est trouvé et découpé tout seul (--ecran=sortie.png pour garder la découpe).
Les hauteurs de texte sont celles de l'encre : une ligne de capitales de 14 px d'encre, c'est une police d'environ 20 px. Demande Pillow et numpy."""
import glob, os, sys
from collections import Counter
import numpy as np
from PIL import Image, ImageDraw, ImageFont

A = [a for a in sys.argv[1:] if not a.startswith('--')]
O = {a[2:].split('=')[0]: (a.split('=', 1)[1] if '=' in a else True) for a in sys.argv[1:] if a.startswith('--')}
CONNUES = {1320: 440, 1290: 430, 1206: 402, 1179: 393, 1170: 390, 1125: 375, 1242: 414, 828: 414, 750: 375, 1080: 360, 1440: 360, 780: 390, 640: 320, 1640: 820, 2048: 1024, 1536: 768, 2560: 1280, 2880: 1440}
hexa = lambda c: '#%02X%02X%02X' % tuple(int(x) for x in c)
clair = lambda c: .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
vive = lambda c: max(c) - min(c) > 70 and max(c) > 70
police = lambda t: ImageFont.truetype(P[0], t) if (P := glob.glob('/usr/share/fonts/**/DejaVuSans.ttf', recursive=True)) else ImageFont.load_default(t)


def ecran(i):
    """l'écran dans le cadre sombre d'un téléphone dessiné : du milieu vers les bords, les bandes sombres de chaque côté ; on garde la forme la plus proche d'un téléphone"""
    T = np.asarray(i).astype(np.int16); H, L = T.shape[:2]; noir = (T @ np.array([.2126, .7152, .0722])) < 48; m = L // 2; essais = []
    for a, b in ((.45, .85), (.35, .7), (.55, .95), (.25, .6)):
        plein = np.convolve(noir[int(a * H):int(b * H)].mean(0) >= .7, np.ones(3), 'valid') == 3; c = int((a + b) / 2 * H)   # trois colonnes sombres de suite
        fins = [k + 3 for k in np.flatnonzero(plein) if k < m - .15 * L and not plein[k + 1]][::-1][:3]; debuts = [k for k in np.flatnonzero(plein) if k > m + .15 * L and not plein[k - 1]][:3]
        for n, (x, x2) in enumerate((g, d) for g in fins for d in debuts):
            l = x2 - x; r = noir[:, x + int(.12 * l):x2 - int(.12 * l)].mean(1) >= .93
            k = max(4, int(.04 * l)); bord = (~noir[:, x:x + k].all(1) & ~noir[:, x2 - k:x2].all(1)).astype(float)   # un écran est rempli jusqu'à ses deux bords ; un titre posé sur une affiche noire, non
            hauts = [k + 1 for k in range(2, c) if r[k - 2:k + 1].all() and not r[k + 1]][::-1][:3] + [0]; bas = [k for k in range(c + 1, H - 2) if r[k:k + 3].all() and not r[k - 1]][:3] + [H]
            for j, (y, y2) in enumerate((u, v) for u in hauts for v in bas):   # un bord manque quand le téléphone sort de l'affiche
                f = (y2 - y) / l; coupe = y == 0 or y2 == H
                if l > .4 * L and (1.9 <= f <= 2.35 and not coupe or .7 <= f <= 2.2 and coupe and j in (3, len(bas) - 1, len(bas) * (len(hauts) - 1))): essais.append((abs(f - 2.165) * (.2 if not coupe else .5) + .01 * (n + j) + 1.5 * (1 - bord[y:y2].mean()), x, y, x2, y2, bord[y:y2].mean()))
    essais = [e for e in essais if e[5] > .6]
    if not essais: sys.exit('Cadre de téléphone pas trouvé : donner --zone=x,y,l,h (gauche, haut, largeur, hauteur, en pixels de l’image).')
    _, x, y, x2, y2, _ = min(essais); o = np.asarray(i.crop((x, y, x2, y2))).copy(); h, l = o.shape[:2]; q = int(.17 * l)
    for haut in (True, False):   # les coins du cadre, arrondis, prennent la couleur de l'écran juste à côté d'eux
        for gauche in (True, False):
            z = o[::1 if haut else -1, ::1 if gauche else -1]; s = z[:q, :q] @ np.array([.2126, .7152, .0722]) < 90
            for k in range(q):
                b = np.flatnonzero(s[k, :int(q - (q * q - (q - k) ** 2) ** .5) + 4])   # pas plus loin qu'un arrondi de cette taille : une photo sombre dans le coin reste entière
                if len(b): n = min(int(b[-1]) + 4, l - 1); z[k, :n] = z[max(k, 4), n]
    print(f'écran trouvé dans l’affiche : --zone={x},{y},{x2 - x},{y2 - y}'); return Image.fromarray(o)


def ouvre(f, zone=None, largeur=None, decoupe=None):
    i = Image.open(f).convert('RGB')
    if decoupe: i = ecran(i); largeur = largeur or 390; isinstance(decoupe, str) and i.save(decoupe)
    if zone: x, y, l, h = (int(v) for v in str(zone).split(',')); i = i.crop((x, y, x + l, y + h))
    L = int(largeur or CONNUES.get(i.width) or (i.width if i.width <= 900 else 390)); return i, L, i.width / L


def morceaux(masque):
    """les morceaux d'un seul tenant d'un masque : on suit les suites de points ligne par ligne (évite d'installer une bibliothèque de plus)"""
    h, l = masque.shape; pere, R, avant = [], [], []

    def chef(a):
        while pere[a] != a: pere[a] = pere[pere[a]]; a = pere[a]
        return a
    for y in range(h):
        d = np.flatnonzero(np.diff(np.concatenate([[0], masque[y].view(np.int8), [0]]))); ici = []
        for a, b in zip(d[::2], d[1::2]):
            n = len(pere); pere.append(n); ici.append((a, b, n)); R.append((y, a, b, n))
            for a2, b2, n2 in avant:
                if a2 < b and b2 > a: pere[chef(n2)] = chef(n)
        avant = ici
    G = {}
    for y, a, b, n in R:
        g = G.setdefault(chef(n), [b - a, a, y, b, y + 1]) if chef(n) not in G else None
        if g is None: g = G[chef(n)]; g[0] += b - a; g[1] = min(g[1], a); g[3] = max(g[3], b); g[4] = y + 1
    return [tuple(int(v) for v in g) for g in G.values()]   # aire, gauche, haut, droite, bas


def releve(f, zone=None, largeur=None, decoupe=None):
    i, L, e = ouvre(f, zone, largeur, decoupe); H = round(i.height / e); T = np.asarray(i.resize((L, H), Image.NEAREST)).astype(np.int16); n = L * H
    # les couleurs : les aplats exacts d'abord, puis tout ce qui leur ressemble
    C = Counter(map(tuple, T.reshape(-1, 3))).most_common(4000); pal = []
    for c, k in C:
        p = next((p for p in pal if max(abs(c[j] - p[0][j]) for j in range(3)) <= 5), None)
        if p: p[1] += k
        elif len(pal) < 60: pal.append([c, k])
    pal = [(tuple(int(v) for v in c), k / n) for c, k in sorted(pal, key=lambda p: -p[1]) if k / n > .0015][:16]
    # les blocs : un aplat d'un seul tenant, à peu près rectangulaire
    colonne = [tuple(int(v) for v in c) for c in dict.fromkeys(map(tuple, T[::4, 2]))]; degrade = len(colonne) > 8; blocs = []   # un fond en dégradé donne des bandes : ce ne sont pas des blocs
    for c, part in pal:
        for aire, x, y, x2, y2 in morceaux(np.abs(T - np.array(c)).max(2) <= 5):
            l, h = x2 - x, y2 - y
            if l < 26 or h < 26 or aire < .5 * l * h or degrade and (x == 0 or x2 == L) and not (l == L and h > .6 * H) and any(max(abs(c[j] - k[j]) for j in range(3)) <= 6 for k in colonne) and y2 < H: continue
            m = np.abs(T[y:y2, x:x2] - np.array(c)).max(2) <= 5; q = min(l, h) // 2; r = []
            for coin in (m[:q, :q], m[:q, ::-1][:, :q], m[::-1][:q, :q], m[::-1, ::-1][:q, :q]):
                vide = 0
                for k in range(q):   # ce qui manque dans le coin, rangée par rangée, jusqu'au premier point plein
                    z = int(np.argmax(coin[k])) if coin[k].any() else q
                    if z == 0: break
                    vide += z
                r.append(((.36 + .8584 * vide) ** .5 - .6) / .4292)   # l'aire qui manque dans un coin arrondi, bord adouci compris
            blocs.append(dict(x=x, y=y, l=l, h=h, c=c, r=min(round(sorted(r)[2]), q), plein=(l >= .97 * L and h > .6 * H)))
    # l'écriture : ce qui tranche nettement sur ce qui l'entoure, regroupé en lignes
    G = T @ np.array([.2126, .7152, .0722]); f_ = np.pad(G, 6, mode='edge'); D = [f_[6 + dy:6 + dy + H, 6 + dx:6 + dx + L] for dx, dy in ((-6, 0), (6, 0), (0, -6), (0, 6), (-4, -4), (4, 4), (-4, 4), (4, -4))]; fond = np.median(np.stack(D), 0); encre = np.abs(G - fond) > 45
    large = encre.copy()
    for d in range(1, 6): large[:, d:] |= encre[:, :-d]; large[:, :-d] |= encre[:, d:]
    lignes = []
    for aire, x, y, x2, y2 in morceaux(large):
        l, h = x2 - x - 10, y2 - y
        if 5 <= h <= 72 and l > (3 if h > 36 else 1.6) * h and l > 14:
            z = encre[y:y2, x:x2]; z_ = T[y:y2, x:x2][z]
            if len(z_) < 12 or max(np.count_nonzero(np.diff(np.pad(u.view(np.int8), 1)) == 1) for u in z) < max(3, .9 * l / h): continue   # des lettres : plusieurs traits côte à côte, pas une forme pleine
            c = Counter(map(tuple, (z_ // 8 * 8 + 4))).most_common(1)[0][0]; lignes.append(dict(x=int(x + 5), y=int(y), l=int(l), h=int(h), c=tuple(int(v) for v in c)))
    lignes.sort(key=lambda t: (t['y'], t['x'])); blocs.sort(key=lambda b: (b['y'], b['x']))
    bords = sorted(v for v in [t['x'] for t in lignes] + [b['x'] for b in blocs] if 4 <= v < .25 * L); marge = next((v for v in bords if sum(abs(v - w) <= 2 for w in bords) > 1), bords[0] if bords else 0)
    bouton = max((b for b in blocs if b['l'] > .4 * L and 34 <= b['h'] <= 84 and (vive(b['c']) or abs(clair(b['c']) - clair(pal[0][0])) > 120)), key=lambda b: b['l'] * b['h'], default=None)   # ce qui tranche le plus : vif, noir sur clair, ou blanc sur noir
    cartes = [b for b in blocs if not b['plein'] and b['l'] > .3 * L and b is not bouton]
    return dict(f=f, L=L, H=H, image=i, pal=pal, degrade=(colonne[0], colonne[-1]) if degrade else None, blocs=blocs, lignes=lignes, bouton=bouton, chiffres={
        'fond principal (%)': round(100 * pal[0][1]) if pal else 0, 'couleurs vives': sum(vive(c) for c, p in pal if p > .002), 'blocs et cartes': len(cartes), 'arrondi des cartes (px)': int(np.median([b['r'] for b in cartes])) if cartes else 0,
        'marge à gauche (px)': marge, 'lignes d’écriture': len({t['y'] // 8 for t in lignes}), 'plus grande écriture (px d’encre)': max((t['h'] for t in lignes), default=0),
        'écriture courante (px d’encre)': int(np.median([t['h'] for t in lignes])) if lignes else 0, 'hauteur du gros bouton (px)': bouton['h'] if bouton else 0, 'arrondi du gros bouton (px)': bouton['r'] if bouton else 0})


def dit(R):
    print(f"{R['f']} : écran de {R['L']} × {R['H']}\n\ncouleurs (part de l’écran)"); print('\n'.join(f'  {hexa(c)}  {100 * p:5.1f} %' + ('  vive' if vive(c) else '') for c, p in R['pal']))
    if R['degrade']: print(f"  le fond est un dégradé, de {hexa(R['degrade'][0])} en haut à {hexa(R['degrade'][1])} en bas")
    print('\nblocs : gauche, haut, largeur × hauteur, arrondi, couleur'); print('\n'.join(f"  {b['x']:>4} {b['y']:>4}  {b['l']:>3} × {b['h']:<3}  r {b['r']:<3} {hexa(b['c'])}" + ('  le fond' if b['plein'] else '  le gros bouton' if b is R['bouton'] else '') for b in R['blocs'][:40]))
    print('\nécriture et pictogrammes : gauche, haut, largeur, hauteur d’encre, couleur'); print('\n'.join(f"  {t['x']:>4} {t['y']:>4}  {t['l']:>3}  {t['h']:>2} px  {hexa(t['c'])}" for t in R['lignes'][:60])); print('\n' + '\n'.join(f'  {k} : {v}' for k, v in R['chiffres'].items()))


def grille(R, sortie):
    k = max(1, round(1440 / R['L'] / 2)) if R['L'] < 700 else 1; I = R['image'].resize((R['L'] * k, R['H'] * k), Image.LANCZOS); d = ImageDraw.Draw(I, 'RGBA'); p = police(5 + 3 * k)
    for x in range(0, R['L'], 10): d.line([(x * k, 0), (x * k, I.height)], fill=(255, 0, 80, 110 if x % 50 == 0 else 28)); x % 50 == 0 and d.text((x * k + 2, 1), str(x), fill=(255, 0, 80, 255), font=p)
    for y in range(0, R['H'], 10): d.line([(0, y * k), (I.width, y * k)], fill=(0, 80, 255, 110 if y % 50 == 0 else 28)); y % 50 == 0 and d.text((1, y * k + 1), str(y), fill=(0, 80, 255, 255), font=p)
    I.save(sortie); print('\nimage quadrillée (un trait tous les 10 px, plus fort tous les 50) : ' + sortie)


def compare(a, b, sortie):
    l = 700; I = [R['image'].resize((l, round(R['image'].height * l / R['image'].width)), Image.LANCZOS) for R in (a, b)]; h = max(i.height for i in I); o = Image.new('RGB', (2 * l + 24, h + 118), '#3A3A3A'); d = ImageDraw.Draw(o)
    for k, (i, R) in enumerate(zip(I, (a, b))):
        x = k * (l + 24); d.text((x + 8, 6), ('le modèle' if k == 0 else 'le nôtre') + ' : ' + os.path.basename(R['f']), fill='white', font=police(18)); o.paste(i, (x, 34)); w = l / max(1, len(R['pal'][:10]))
        for j, (c, p) in enumerate(R['pal'][:10]): d.rectangle([x + j * w, h + 44, x + (j + 1) * w - 4, h + 88], fill=c, outline='#888'); d.text((x + j * w + 1, h + 92), f'{hexa(c)[1:]}', fill='white', font=police(13)); d.text((x + j * w + 4, h + 60), f'{100 * p:.0f}%', fill='black' if clair(c) > 130 else 'white', font=police(13))
    o.save(sortie); print(f"{'':<36}{'modèle':>9}{'nôtre':>9}")
    for k, v in a['chiffres'].items():
        w = b['chiffres'][k]; print(f'{k:<36}{v:>9}{w:>9}' + ('   ← écart net' if abs(v - w) > max(3, .3 * max(v, w)) else ''))
    print('\ncôte à côte : ' + sortie + '\nLa regarder en grand et noter les écarts qui se voient ; les chiffres ne disent pas tout.')


if __name__ == '__main__':
    if not A: print(__doc__); sys.exit(2)
    if len(A) == 1: R = releve(A[0], O.get('zone'), O.get('largeur'), O.get('ecran')); dit(R); grille(R, O.get('grille') if isinstance(O.get('grille'), str) else os.path.splitext(A[0])[0] + '-grille.png')
    else: compare(releve(A[0], O.get('zone'), O.get('largeur'), O.get('ecran')), releve(A[1]), O.get('sortie', 'cote-a-cote.png'))
