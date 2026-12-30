# monte le bonhomme : corps, tee-shirt et short (tirés de la peau), chaussures, cheveux, visage
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from corps import *
B, BA = pack('base.pack'); T, TA = pack('targets.pack')
P = BA['positions'].reshape(-1, 3).astype(float).copy(); NV = len(P)
def cible(nom, w):
    o, n, s = T['targets'][nom]; i = np.cumsum(TA['idx'][o:o + n].astype(np.int64))
    v = lambda a: np.cumsum(TA[a + 'lo'][o:o + n].astype(np.int64) | (TA[a + 'hi'][o:o + n].astype(np.int64) << 8)).astype(np.uint16).astype(np.int16).astype(float) * s
    np.add.at(P, i, np.stack([v('x'), v('y'), v('z')], 1) * w)
MU, PO = .74, .36   # muscle, poids : une silhouette sportive, sans excès
cible('macrodetails/caucasian-male-young', .6); cible('macrodetails/african-male-young', .25); cible('macrodetails/asian-male-young', .15)
def trois(v, a, b, c): return [(a, max(0, 1 - 2 * v)), (b, 1 - abs(2 * v - 1)), (c, max(0, 2 * v - 1))]
for m, a in trois(MU, 'minmuscle', 'averagemuscle', 'maxmuscle'):
    for w, b in trois(PO, 'minweight', 'averageweight', 'maxweight'):
        if a * b > 1e-4: cible(f'macrodetails/universal-male-young-{m}-{w}', a * b)
P *= .1
# repère des poses : x devant, y en haut, z à droite de la personne
VP = lambda a: np.stack([a[:, 2], a[:, 1], -a[:, 0]], 1)
P = VP(P)
JO = {k: P[v].mean(0) for k, v in B['joints'].items()}
OS = {b['name']: b for b in B['bones']}; NOMS = [b['name'] for b in B['bones']]; TETE = {n: JO[OS[n]['head']] for n in NOMS}; QUEUE = {n: JO[OS[n]['tail']] for n in NOMS}
# poids de chaque point : 4 os
wo, wb, wv = BA['wOff'], BA['wBone'], BA['wVal']
W = np.zeros((NV, len(NOMS)), np.float32)
for i in range(NV):
    for k in range(wo[i], wo[i + 1]): W[i, wb[k]] += wv[k]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
FV = BA['faceVerts'].reshape(-1, 4); FU = BA['faceUVs'].reshape(-1, 4); UV = BA['uvs'].reshape(-1, 2)
CORPS = (FV < 13380).all(1)   # au-delà : les repères invisibles du maillage
def habit(f):
    m, a = pack('proxies/' + f + '.pack'); r = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3); o = a['offsets'].reshape(-1, 3).astype(float)
    # mise à l'échelle des écarts, mesurée sur le corps
    e = []
    for k, sc in enumerate(m['scale']):
        ax = [2, 1, 0][k]; e.append(abs(P[sc[0], ax] - P[sc[1], ax]) / sc[2] if sc else .1)
    o = o * np.array(e); p = (P[r] * w[..., None]).sum(1) + VP(o)
    poids = (W[r] * w[..., None]).sum(1); poids /= poids.sum(1, keepdims=True)
    n = a['faceSizes']; i = [0] + np.cumsum(n.astype(int)).tolist(); faces = [a['faceVerts'][i[k]:i[k + 1]].tolist() for k in range(len(n))]; uf = [a['faceUVs'][i[k]:i[k + 1]].tolist() for k in range(len(n))]
    return dict(p=p, W=poids, f=faces, uf=uf, uv=a['uvs'].reshape(-1, 2), meta=m, cache=a.get('deleteVerts'))
if __name__ == '__main__':
    for n in ['pelvis.L','upperleg01.L','upperleg02.L','lowerleg01.L','lowerleg02.L','foot.L','toe1-1.L','spine05','spine01','neck01','head','clavicle.L','shoulder01.L','upperarm01.L','upperarm02.L','lowerarm01.L','lowerarm02.L','wrist.L','finger3-1.L','finger3-3.L']: print(n, TETE[n].round(3), QUEUE[n].round(3))
    b = P[:13380]; print('corps', b.min(0), b.max(0))
    L = lambda a, b: round(float(np.linalg.norm(TETE[a] - TETE[b])), 3)
    print('cuisse', L('upperleg01.L', 'lowerleg01.L'), 'tibia', L('lowerleg01.L', 'foot.L'), 'bras', L('upperarm01.L', 'lowerarm01.L'), 'avant', L('lowerarm01.L', 'wrist.L'), 'dos', round(float((TETE['upperarm01.L'] - TETE['upperleg01.L'])[1]), 3), 'han', TETE['upperleg01.L'][2], 'epa', TETE['upperarm01.L'][2])
