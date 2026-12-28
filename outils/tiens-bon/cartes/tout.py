import sys, os, time, json
from art import *
from liste import cartes, N, LATIN
def une(c):
    x = c['x']; t = c['t']; no = N[c['p']]; f = f"grand/{c['n']}.png"
    try:
        if t == 'gravure': im = gravure(x['img'], no, LATIN[c['p']], x['planche'])
        if t == 'affiche': im = affiche(x['img'], no, *x['pal'], x['mot'], compo=x['compo'])
        if t == 'neon': im = neon(x['img'], no, x['c1'], x['c2'], '', seed=c['n'], teinte=x['mur'])
        if t == 'vitrail': im = vitrail(x['img'], no, x['pal'], seed=c['n'])
        if t == 'toile': im = toile(x['img'], no, x['tab'], x['cad'], x['pl'], x['leg'], **x['op'])
        if t == 'or': im = or_(x['img'], no)
        im.convert('RGB').save(f); return c['n']
    except Exception as e: return f"{c['n']} {t} {x['img']} {e!r}"
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as E; os.makedirs('grand', exist_ok=True); q = sys.argv[1:]; L = [c for c in cartes() if not q or c['t'] in q or str(c['n']) in q]; t0 = time.time()
    with E(3) as e: r = list(e.map(une, L))
    print(len(r), 'cartes', round(time.time() - t0), 's', [x for x in r if isinstance(x, str)], flush=True)
