# regarder plusieurs cartes à la fois : python3 planche.py sortie.png 1-24 [largeur] [colonnes]
import sys
from PIL import Image
n = list(map(int, sys.argv[2].split('-'))); w = int(sys.argv[3]) if len(sys.argv) > 3 else 236; k = int(sys.argv[4]) if len(sys.argv) > 4 else 8; q = range(n[0], n[1] + 1); hh = round(w * 1.4); o = Image.new('RGB', (k * (w + 6), ((len(q) + k - 1) // k) * (hh + 6)), (16, 17, 22))
for i, c in enumerate(q):
    im = Image.open(f'grand/{c}.png').resize((w, hh), Image.LANCZOS); o.paste(im, ((i % k) * (w + 6) + 3, (i // k) * (hh + 6) + 3))
o.save(sys.argv[1])
