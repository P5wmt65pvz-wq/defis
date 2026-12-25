# range les cartes pour l'appli : une image par carte, une planche de vignettes par technique
from PIL import Image; import os, json, sys
from liste import cartes, N
from concurrent.futures import ProcessPoolExecutor as E
D = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tiens-bon')) + '/cartes/'; os.makedirs(D, exist_ok=True); C = cartes(); T = ['gravure', 'affiche', 'neon', 'vitrail', 'toile', 'or']
def une(c):
    f = f"{D}{c['n']}.webp"; Image.open(f"grand/{c['n']}.png").convert('RGB').resize((600, 840), Image.LANCZOS).save(f, quality={'gravure': 72, 'affiche': 78, 'neon': 80, 'vitrail': 76, 'toile': 78, 'or': 80}[c['t']], method=6); return os.path.getsize(f)
def vign(t):
    L = [c for c in C if c['t'] == t]; k = 6; w, h = 200, 280; o = Image.new('RGB', (k * w, (len(L) + k - 1) // k * h))
    for i, c in enumerate(L): o.paste(Image.open(f"grand/{c['n']}.png").convert('RGB').resize((w, h), Image.LANCZOS), (i % k * w, i // k * h))
    f = f'{D}v-{t}.webp'; o.save(f, quality=74, method=6); return t, os.path.getsize(f) // 1024
if __name__ == '__main__': # sans rien : tout ; sinon, seulement ces techniques ou ces numéros (comme tout.py)
    q = sys.argv[1:]; L = [c for c in C if not q or c['t'] in q or str(c['n']) in q]
    with E(3) as e: s = list(e.map(une, L)); print(len(L), 'cartes', sum(s) // 1024, 'Ko', max(s) // 1024); print(list(e.map(vign, [t for t in T if any(c['t'] == t for c in L)])))
