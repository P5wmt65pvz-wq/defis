#!/usr/bin/env python3
"""images_video.py : regarder une vidéo en entier sans en rater un écran.

  python3 images_video.py <vidéo ou lien Google Drive> <dossier neuf> [--par-seconde=4] [--seuil=4]
      garde une image à chaque changement d'écran, et les range en planches minutées : on lit les planches, dans l'ordre, toutes.
  python3 images_video.py <vidéo> <dossier neuf> --de=12.5 --a=14 --tout
      toutes les images d'un passage, à la cadence de la vidéo : pour relever une animation. Donne le début, la fin et l'allure de chaque mouvement.

Les images en grand restent dans <dossier>/img : en ouvrir une dès qu'un détail compte. Demande ffmpeg, Pillow et numpy."""
import glob, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

A = [a for a in sys.argv[1:] if not a.startswith('--')]
O = {a[2:].split('=')[0]: (a.split('=', 1)[1] if '=' in a else True) for a in sys.argv[1:] if a.startswith('--')}
if len(A) < 2: print(__doc__); sys.exit(2)
source, D = A[0], A[1]
if os.path.isdir(D) and os.listdir(D): sys.exit(f'Le dossier {D} existe déjà et n’est pas vide : en choisir un neuf.')
os.makedirs(D + '/img', exist_ok=True)

m = re.search(r'(?:/d/|id=)([\w-]{20,})', source) or (None if os.path.exists(source) else re.fullmatch(r'([\w-]{25,})', source))
if m:
    source = D + '/source.mp4'; subprocess.run(['curl', '-sS', '-L', '-A', 'text-reader/1.0', '-o', source, f'https://drive.usercontent.google.com/download?id={m[1]}&export=download&confirm=t'], check=True)
    if open(source, 'rb').read(200).lstrip()[:1] == b'<': sys.exit('Google Drive a répondu par une page, pas par la vidéo : le fichier n’est sans doute pas partagé avec « toute personne disposant du lien ».')

P = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', source], capture_output=True, check=True).stdout)
v = next(s for s in P['streams'] if s['codec_type'] == 'video'); duree = float(P['format']['duration']); a, b = v['avg_frame_rate'].split('/'); cadence = float(a) / max(1, float(b))
tour = abs(int(next((x['rotation'] for x in v.get('side_data_list', []) if 'rotation' in x), 0))) % 180; L, H = (v['height'], v['width']) if tour else (v['width'], v['height'])
de, fin = float(O.get('de', 0)), float(O.get('a', duree)); ips = float(O.get('par-seconde', min(60, cadence) if 'tout' in O else 4))
print(f"{L}×{H}, {duree:.1f} s, {cadence:.0f} images par seconde, {'avec du son (cet outil ne l’écoute pas : le dire)' if any(s['codec_type'] == 'audio' for s in P['streams']) else 'sans son'}")
subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(de), '-to', str(fin), '-i', source, '-vf', f"fps={ips},scale='min(900,iw)':-2", '-q:v', '2', D + '/img/%05d.jpg'], check=True)
F = sorted(glob.glob(D + '/img/*.jpg')); temps = [de + k / ips for k in range(len(F))]

# chaque image est réduite à une petite vignette grise ; la barre d'état (heure, batterie) d'un téléphone ne compte pas
l = 72 if H > L else 144; h = round(l * H / L); saut = round(h * .045) if H > 1.6 * L else 0
V = [np.asarray(Image.open(f).convert('L').resize((l, h), Image.BILINEAR), dtype=np.float32)[saut:] for f in F]


def ecart(x, y):
    """l'écart moyen, et celui du morceau d'écran qui a le plus changé : une case cochée ne change presque rien en moyenne"""
    d = np.abs(x - y); n = 9; q = d[:d.shape[0] // n * n, :d.shape[1] // n * n].reshape(d.shape[0] // n, n, d.shape[1] // n, n).mean((1, 3)); return max(d.mean(), q.max() / 5)


bouge = [ecart(V[k], V[k + 1]) for k in range(len(V) - 1)] + [0]; S = float(O.get('seuil', 4))
if 'tout' in O: garde = list(range(len(F)))
else:
    garde = [0]
    for k in range(1, len(F)):
        # on attend que l'écran se pose (s'il ne se pose jamais, une image toutes les 1,5 s), et on ne garde pas un écran déjà vu
        if ecart(V[k], V[garde[-1]]) > S and (bouge[k] < S * .8 or k - garde[-1] >= ips * 1.5) and all(ecart(V[k], V[g]) > S for g in garde[-60:]): garde.append(k)

# les mouvements : quand ça commence, quand ça finit, et à quelle allure
M, debut = [], None
for k, x in enumerate(bouge):
    if x > .7 and debut is None: debut = k
    if x <= .7 and debut is not None:
        if k - debut >= 2 or 'tout' in O: M.append((debut, k))
        debut = None
t_ = lambda s: f'{int(s // 60)}:{s % 60:06.3f}' if 'tout' in O else f'{int(s // 60)}:{s % 60:04.1f}'
with open(D + '/releve.txt', 'w', encoding='utf8') as f:
    f.write('images gardées\n' + '\n'.join(f'{t_(temps[k])}  {F[k]}' for k in garde) + '\n\nmouvements (début, fin, durée)\n')
    for a, b in M:
        c = np.cumsum(bouge[a:b]); q = [int(np.interp(x, np.linspace(0, 1, len(c) + 1), np.concatenate([[0], c / c[-1]])) * 100) for x in (.25, .5, .75)]; allure = 'part vite, finit doucement' if q[1] > 60 else 'part doucement, finit vite' if q[1] < 40 else 'régulier'
        s = f'{t_(temps[a])} → {t_(temps[b])}  {temps[b] - temps[a]:.2f} s, {allure} (au quart {q[0]} %, à la moitié {q[1]} %, aux trois quarts {q[2]} %)'; f.write(s + '\n')
        if 'tout' in O: print(s)

# les planches : une taille qui se lit sans être réduite à l'écran
C = int(O.get('colonnes', 6 if H > L else 3)); W = 1440 // C; ht = round(W * H / L); R = max(1, 2300 // (ht + 26)); n = C * R; pol = ImageFont.truetype('DejaVuSans-Bold.ttf', 15) if any('DejaVuSans-Bold' in x for x in glob.glob('/usr/share/fonts/**/*.ttf', recursive=True)) else ImageFont.load_default(15)
for s in range(0, len(garde), n):
    lot = garde[s:s + n]; I = Image.new('RGB', (C * W + (C - 1) * 4, -(-len(lot) // C) * (ht + 26)), '#444'); d = ImageDraw.Draw(I)
    for k, g in enumerate(lot): x, y = k % C * (W + 4), k // C * (ht + 26); I.paste(Image.open(F[g]).resize((W, ht), Image.LANCZOS), (x, y + 24)); d.text((x + 6, y + 3), f'{t_(temps[g])}   n° {g + 1}', fill='#FFE14D', font=pol)
    I.save(f'{D}/planche-{s // n + 1:02d}.png')
print(f'{len(garde)} images gardées sur {len(F)}, {-(-len(garde) // n)} planches dans {D} ; minutage et mouvements : {D}/releve.txt' + (f'\nBeaucoup d’images : relancer avec --seuil={S * 2:g} si elles se ressemblent.' if len(garde) > 200 and 'tout' not in O else ''))
