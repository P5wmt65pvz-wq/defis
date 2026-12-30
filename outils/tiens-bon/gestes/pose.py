# met le corps en pose : bassin, dos, tête, bras et jambes calculés à partir de quelques repères, puis la peau suit les os
from monte import *
from math import radians as rd, degrees as dg, sin, cos, asin, acos, pi
v3 = lambda *a: np.array(a, float); un = lambda a: a / (np.linalg.norm(a) + 1e-12)
def perp(p, u): 
    q = p - u * np.dot(p, u)
    return un(q) if np.linalg.norm(q) > 1e-4 else un(np.cross(u, v3(0, 0, 1)))
def base(u, p): u = un(u); q = perp(p, u); return np.stack([u, q, np.cross(u, q)], 1)
def aim(u0, p0, u1, p1): return base(u1, p1) @ base(u0, p0).T
def rot(ax, a): ax = un(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + sin(a) * K + (1 - cos(a)) * K @ K
def court(a, b): # la plus petite rotation de a vers b
    a, b = un(a), un(b); c = np.cross(a, b); s = np.linalg.norm(c); return np.eye(3) if s < 1e-8 else rot(c, np.arctan2(s, np.dot(a, b)))
def angle(R): return acos(max(-1, min(1, (np.trace(R) - 1) / 2)))
def part(R, k): # une fraction d'une rotation
    a = angle(R)
    if a < 1e-6: return np.eye(3)
    ax = v3(R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1])
    return rot(ax, a * k) if np.linalg.norm(ax) > 1e-8 else np.eye(3)
def deux_os(a, b, l1, l2, p):
    d = b - a; l = np.linalg.norm(d); u = un(d)
    if l > (l1 + l2) * .9985: l = (l1 + l2) * .9985; b = a + u * l
    if l < abs(l1 - l2) + .02: l = abs(l1 - l2) + .02; b = a + u * l
    x = (l1 * l1 - l2 * l2 + l * l) / (2 * l); h = max(0, l1 * l1 - x * x) ** .5; return a + u * x + perp(p, u) * h, b
PAR = {n: OS[n]['parent'] for n in NOMS}; ORDRE = []
def _o(n):
    if n in ORDRE: return
    if PAR[n]: _o(PAR[n])
    ORDRE.append(n)
for n in NOMS: _o(n)
HC = (TETE['upperleg01.L'] + TETE['upperleg01.R']) / 2
LONG = {s: dict(c=np.linalg.norm(TETE['lowerleg01' + s] - TETE['upperleg01' + s]), t=np.linalg.norm(TETE['foot' + s] - TETE['lowerleg01' + s]), b=np.linalg.norm(TETE['lowerarm01' + s] - TETE['upperarm01' + s]), a=np.linalg.norm(TETE['wrist' + s] - TETE['lowerarm01' + s])) for s in ('.L', '.R')}
JAMBE, BUSTE = LONG['.L']['c'] + LONG['.L']['t'], (TETE['upperarm01.L'] - HC)[1]
DOIGTS = ('finger1', 'finger2', 'finger3', 'finger4', 'finger5')
def main0(s): # au repos : direction des doigts, côté de la paume
    d = un(TETE['finger3-1' + s] - TETE['wrist' + s]); l = TETE['finger2-1' + s] - TETE['finger5-1' + s]; n = un(np.cross(d, l)); m = TETE['finger3-3' + s] - TETE['finger3-1' + s]
    return d, n if np.dot(n, un(m) - d * np.dot(un(m), d)) > 0 else -n
M0 = {s: main0(s) for s in ('.L', '.R')}
def squelette(q):
    """q : h bassin, t buste penché (90 à plat ventre), u/f à la place de t, a penché de côté, y buste tourné, b dos rond (degrés), n tête (degrés, + menton rentré),
    m poignets [g, d], p chevilles [g, d], c coudes vers, g genoux vers, o pieds (degrés), od direction des pieds, mains [(doigts, paume)], poing 0..1"""
    if 'u' in q: u, f = un(v3(*q['u'])), un(v3(*q['f']))
    else: t = rd(q.get('t', 0)); u, f = v3(sin(t), cos(t), 0), v3(cos(t), -sin(t), 0)
    d = np.cross(f, u)
    if q.get('a'): a = rd(q['a']); u = un(u * cos(a) + d * sin(a)); d = np.cross(f, u)
    R, H = {}, {}; Rp = np.stack([f, u, d], 1)  # au repos : x devant, y en haut, z à droite
    for n in ('root', 'pelvis.L', 'pelvis.R'): R[n] = Rp
    if q.get('bas'): # bascule du bassin, sans le buste
        for n in ('root', 'pelvis.L', 'pelvis.R'): R[n] = rot(d, -rd(q['bas'])) @ Rp
    ro, dy = rd(q.get('b', 0)), rd(q.get('y', 0)); L = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01']
    for i, n in enumerate(L): R[n] = rot(d, -ro * ((i + 1) / 5 - .5)) @ rot(u, -dy * (i + 1) / 5) @ Rp
    nn = rd(q.get('n', 0)); nt = rd(q.get('nt', 0)); fe = R['spine01'] @ v3(1, 0, 0); ue = R['spine01'] @ v3(0, 1, 0); de = R['spine01'] @ v3(0, 0, 1)
    for i, n in enumerate(['neck01', 'neck02', 'neck03', 'head']): k = (.22, .45, .7, 1)[i]; R[n] = rot(de, -nn * k) @ rot(ue, -nt * k) @ R['spine01']
    H['root'] = v3(*q['h']) + R['root'] @ (TETE['root'] - HC)
    def pose_os(ns):
        for n in ns:
            p = PAR[n]
            if n not in R: R[n] = R[p]
            if p: H[n] = H[p] + R[p] @ (TETE[n] - TETE[p])
    tronc = [n for n in ORDRE if not any(x in n for x in ('arm', 'finger', 'wrist', 'metacarpal', 'leg', 'foot', 'toe', 'clavicle', 'shoulder'))]; pose_os(tronc)
    for i, s in enumerate(('.L', '.R')):
        l = LONG[s]; z = -1 if i == 0 else 1; but = v3(*q['m'][i]); co = v3(*q['c'][i]) if q.get('c') else v3(-1, -.2, .4 * z)
        for tour in range(3): # l'épaule monte quand le bras se lève
            ns = ['clavicle' + s, 'shoulder01' + s]
            for n in ns: R.pop(n, None)
            if tour: 
                an = acos(max(-1, min(1, np.dot(un(but - H['upperarm01' + s]), -ue)))); k = max(0, an - rd(60)) * .3 + rd(q.get('ep', 0)); av = np.dot(un(but - H['upperarm01' + s]), fe)
                R['clavicle' + s] = rot(fe, -z * k * -1 if False else z * k) @ rot(ue, z * max(0, av) * rd(q.get('ec', 10))) @ R['spine01']; R['shoulder01' + s] = R['clavicle' + s]
            pose_os(ns); H['upperarm01' + s] = H['shoulder01' + s] + R['shoulder01' + s] @ (TETE['upperarm01' + s] - TETE['shoulder01' + s])
        E = H['upperarm01' + s]; C, Po = deux_os(E, but, l['b'], l['a'], co)
        a0, b0, c0 = TETE['upperarm01' + s], TETE['lowerarm01' + s], TETE['wrist' + s]; p0 = perp(b0 - (a0 + c0) / 2, un(c0 - a0)); p1 = perp(co, un(Po - E))
        plein = aim(b0 - a0, p0, C - E, p1); Re = R['shoulder01' + s]; swing = court(Re @ (b0 - a0), C - E) @ Re
        R['upperarm01' + s] = part(plein @ swing.T, .45) @ swing; R['upperarm02' + s] = part(plein @ swing.T, .9) @ swing
        av = aim(c0 - b0, p0, Po - C, p1); u1 = un(Po - C); d0, n0 = M0[s]
        md = (q.get('mains') or [None, None])[i]
        if md is None: Rm = av
        elif md == 'souple': # la main prolonge l'avant-bras, paume vers le corps
            Rm = aim(d0, n0, u1, perp((R['spine01'] @ v3(0, 0, -z)) , u1))
        else: Rm = aim(d0, n0, v3(*md[0]), v3(*md[1]))
        X = Rm @ av.T; w = v3(X[2, 1] - X[1, 2], X[0, 2] - X[2, 0], X[1, 0] - X[0, 1]); tw = 2 * np.arctan2(np.dot(w, u1), 1 + np.trace(X)) if abs(1 + np.trace(X)) > 1e-6 else pi
        R['lowerarm01' + s] = rot(u1, tw * .25) @ av; R['lowerarm02' + s] = rot(u1, tw * .7) @ av; R['wrist' + s] = Rm
        H['lowerarm01' + s] = C; H['wrist' + s] = Po
        pose_os(['upperarm02' + s]); pose_os(['lowerarm02' + s])
        po = q.get('poing', .12); po = po[i] if isinstance(po, (list, tuple)) else po
        for n in [x for x in ORDRE if x.endswith(s) and x.startswith('metacarpal')]: R[n] = Rm
        pose_os([x for x in ORDRE if x.endswith(s) and x.startswith('metacarpal')])
        ax = np.cross(Rm @ d0, Rm @ n0) # plier les doigts : autour de cet axe
        for k, dgts in enumerate(DOIGTS):
            for j in (1, 2, 3):
                n = f'{dgts}-{j}{s}'
                if k == 0: R[n] = rot(Rm @ d0, z * po * .5) @ rot(ax, po * .35 * j) @ Rm
                else: R[n] = rot(ax, po * (1.15, 2.6, 3.7)[j - 1]) @ Rm
        pose_os([x for x in ORDRE if x.endswith(s) and x.startswith('finger')])
        # la jambe
        pose_os(['upperleg01' + s]); A = H['upperleg01' + s]; ge = v3(*q['g'][i]) if q.get('g') else f; but = v3(*q['p'][i]); G_, Ch = deux_os(A, but, l['c'], l['t'], ge)
        a0, b0, c0 = TETE['upperleg01' + s], TETE['lowerleg01' + s], TETE['foot' + s]; p1 = perp(ge, un(Ch - A)); fx = v3(1, 0, 0)
        R['upperleg02' + s] = aim(b0 - a0, fx, G_ - A, p1); 
        R['upperleg01' + s] = part(R['upperleg02' + s] @ R['pelvis' + s].T, .62) @ R['pelvis' + s]
        R['lowerleg01' + s] = R['lowerleg02' + s] = aim(c0 - b0, fx, Ch - G_, p1)
        H['lowerleg01' + s] = G_; H['foot' + s] = Ch; pose_os(['upperleg02' + s, 'lowerleg02' + s])
        # la hanche reste collée : le haut de cuisse part de l'articulation
        H['upperleg02' + s] = A + R['upperleg01' + s] @ (TETE['upperleg02' + s] - TETE['upperleg01' + s]); 
        oo = rd((q.get('o') or [0, 0])[i]); od = q.get('od'); od = un(v3(*od[i])) if od else v3(1, 0, 0); la = un(np.cross(od, v3(0, 1, 0))) if abs(od[1]) < .95 else d
        Rf = rot(la, oo) @ (np.stack([od, np.cross(la, od), la], 1)); R['foot' + s] = Rf
        orteils = max(-rd(62), min(0, oo)) if q.get('pointe', 1) and (q.get('sol') or [1, 1])[i] else 0
        for n in [x for x in ORDRE if x.endswith(s) and x.startswith('toe')]: R[n] = rot(la, -orteils * .92) @ Rf
        pose_os([x for x in ORDRE if x.endswith(s) and x.startswith('toe')])
    for n in ORDRE:
        if n not in H: pose_os([n])
    return R, H
RS = None
def matrices(q):
    R, H = squelette(q); return np.stack([R[n] for n in NOMS]), np.stack([H[n] for n in NOMS])
T0 = np.stack([TETE[n] for n in NOMS])
def peau(p, w, M):
    R, H = M; t = H - np.einsum('bij,bj->bi', R, T0); A = np.einsum('vb,bij->vij', w, R); return np.einsum('vij,vj->vi', A, p) + w @ t
IDX = {n: i for i, n in enumerate(NOMS)}
def gr(noms): return W[:, [IDX[n] for n in NOMS if any(n.startswith(x) for x in noms)]].sum(1)
