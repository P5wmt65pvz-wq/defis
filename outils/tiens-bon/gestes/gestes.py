# les 21 gestes : des poses justes, vérifiées une à une. Mètres ; x devant, y en haut, z à droite de la personne.
from pose import *
D2 = lambda x, y, z: [(x, y, -z), (x, y, z)]
SOL = [((1, 0, .12), (0, -1, 0)), ((1, 0, -.12), (0, -1, 0))]      # mains à plat, doigts devant
CH = .098                                                          # hauteur de la cheville, chaussure au sol
def P_(modele_, **k): q = dict(modele_); q.update(k); return q
DEBOUT = dict(h=(0, .958, 0), t=0, m=D2(.05, .93, .27), p=D2(0, CH, .1), c=D2(-1, -.2, .5), mains=['souple'] * 2, poing=.3)
def planche(ep, pieds=-1.30, main=(0, .055), ecart=.27, **k):
    """corps droit comme une planche, des chevilles aux épaules (ep : hauteur des épaules)"""
    ya = .185; L = JAMBE + BUSTE; a = asin((ep - ya) / L); H = (pieds + JAMBE * .999 * cos(a), ya + JAMBE * .999 * sin(a), 0)
    q = dict(h=H, t=90 - dg(a), n=-22, m=D2(main[0], main[1], ecart), p=D2(pieds, ya, .09), o=[-76, -76], c=[(-1, .25, -.55), (-1, .25, .55)], g=[(0, -1, 0)] * 2, mains=SOL, poing=.03); q.update(k); return q
def ecarte(ep, pieds): L = JAMBE + BUSTE; return pieds + L * cos(asin((ep - .185) / L))
def genoux(ep, main=(0, .055), ecart=.27, ge=-.98, **k):
    """la même planche, posée sur les genoux"""
    yg = .075; L = LONG['.L']['c'] + BUSTE; a = asin((ep - yg) / L); H = (ge + LONG['.L']['c'] * cos(a), yg + LONG['.L']['c'] * sin(a), 0)
    q = dict(h=H, t=90 - dg(a), n=-22, m=D2(main[0], main[1], ecart), p=[(ge - .30, .40, -.05), (ge - .32, .43, .07)], o=[-150, -150], sol=[0, 0], c=[(-1, .25, -.55), (-1, .25, .55)], g=[(0, -1, 0)] * 2, mains=SOL, poing=.03); q.update(k); return q
COUDES = dict(m=D2(.02, .045, .13), mains=[((1, 0, .25), (0, 0, 1)), ((1, 0, -.25), (0, 0, -1))], c=[(-.6, -1, -.1), (-.6, -1, .1)], poing=.62)
ACC = dict(h=(-.13, .36, 0), t=48, b=26, n=-22, m=D2(.42, .055, .2), p=D2(0, .15, .13), o=[-28, -28], g=[(1, .2, -.35), (1, .2, .35)], c=[(-.6, .1, -1), (-.6, .1, 1)], mains=SOL, poing=.03)
SQUAT = P_(DEBOUT, h=(-.33, .47, 0), t=38, n=-26, b=-6, m=D2(.47, .93, .1), p=[(0, CH, -.16), (0, CH, .16)], od=[(1, 0, -.25), (1, 0, .25)], g=[(1, .1, -.38), (1, .1, .38)], mains=[((1, .1, 0), (0, -1, 0))] * 2, c=D2(0, -1, .3), poing=.12)
LARGE = P_(DEBOUT, p=[(0, CH, -.16), (0, CH, .16)], od=[(1, 0, -.25), (1, 0, .25)], h=(0, .948, 0), g=[(1, 0, -.2), (1, 0, .2)])
BARRE = 2.02
def pendu(ep, **k):
    q = dict(h=(-.02, ep - BUSTE, 0), t=0, n=-8, m=[(.0, BARRE - .088, -.29), (.0, BARRE - .088, .29)], c=[(.12, -1, -.5), (.12, -1, .5)], mains=[((0, 1, 0), (1, 0, 0))] * 2, poing=.92, p=[(-.36, ep - BUSTE - .70, -.05), (-.38, ep - BUSTE - .67, .07)], g=[(1, 0, 0)] * 2, o=[-65, -65], sol=[0, 0], ep=0); q.update(k); return q
def mur(h, gx, t=0, **k):
    q = dict(h=(0, h, 0), t=t, m=D2(.20, h + .115, .17), c=D2(-1, -.2, .5), mains=[((1, -.1, .1), (0, -1, 0)), ((1, -.1, -.1), (0, -1, 0))], poing=.12, p=D2(gx, CH, .12), g=[(1, .6, 0)] * 2); q.update(k); return q
def dip(ep, tendu=True, **k):
    hx = .13; px = .13 + (.80 if tendu else .52)
    q = dict(h=(hx, ep - BUSTE, 0), t=-2, n=4, m=D2(-.05, .50, .24), c=[(-1, .15, -.12), (-1, .15, .12)], mains=[((1, -.15, .05), (0, -1, 0)), ((1, -.15, -.05), (0, -1, 0))], poing=.45, p=D2(px, .06 if tendu else CH, .1), o=[52, 52] if tendu else [0, 0], g=[(.2, 1, 0)] * 2); q.update(k); return q
def cote(h, genou=False, ex=0, ez=0, **k):
    a = h; u = un(v3(.95, .30, 0) if not genou else v3(.93, .37, 0))
    q = dict(h=(-.46, h, 0), u=tuple(u), f=(0, 0, 1), m=[(-.02 + .0, 1.24, .02), (ex + .235, .05, ez + .125)][::1], c=[(1, 0, 0), (0, -1, -.3)], mains=[((0, 1, 0), (0, 0, 1)), ((.88, 0, .47), (0, -1, 0))], poing=.1, g=[(0, 0, 1)] * 2, p=[(-.46 - .83, .20, .01), (-.46 - .83, .10, .01)], od=[(-.35, .15, 1)] * 2, sol=[0, 0])
    if genou: q.update(p=[(-1.12, .17, -.34), (-1.10, .07, -.34)], g=[(-.7, .1, .8), (-.7, -.5, .8)])
    for n in ('m', 'c', 'mains', 'p', 'g', 'od'): q[n] = q[n][::-1]          # la gauche de la personne est du côté du sol
    q.update(k); return q
def cycle(cles, n, boucle=True):
    """n poses régulières le long d'une suite de poses clés [(pose, durée)], en courbes douces"""
    T_ = [0]; 
    for _, s in cles[1:] + ([cles[0]] if boucle else []): T_.append(T_[-1] + s)
    K = [c[0] for c in cles] + ([cles[0][0]] if boucle else []); out = []
    for i in range(n):
        x = T_[-1] * i / (n if boucle else n - 1); j = min(len(K) - 2, max(k for k in range(len(T_)) if T_[k] <= x + 1e-9)); u_ = (x - T_[j]) / (T_[j + 1] - T_[j]); out.append((K, j, u_))
    return [catmull(*o, boucle) for o in out]
def mele(a, b, k):
    if a is None or isinstance(a, str) or isinstance(b, str): return a if k < .5 else b
    if isinstance(a, (list, tuple)): return [mele(x, y, k) for x, y in zip(a, b)]
    return a + (b - a) * k
def entre(a, b, k):
    r = {}
    for n in set(a) | set(b):
        x, y = a.get(n), b.get(n)
        if x is None: x = y if isinstance(y, (list, tuple)) else 0
        if y is None: y = x if isinstance(x, (list, tuple)) else 0
        r[n] = mele(x, y, k)
    return r
def catmull(K, j, u_, boucle):
    n = len(K) - 1; a, b = K[j], K[j + 1]; z = K[j - 1] if j else (K[n - 1] if boucle else K[0]); c = K[j + 2] if j + 2 <= n else (K[1] if boucle else K[n]); r = entre(a, b, u_)
    def f(p0, p1, p2, p3):
        if isinstance(p1, (list, tuple)) and not isinstance(p1, str): return [f(*w) for w in zip(p0, p1, p2, p3)]
        if isinstance(p1, str) or any(isinstance(x, str) for x in (p0, p2, p3)): return p1
        return .5 * (2 * p1 + (p2 - p0) * u_ + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u_ ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * u_ ** 3)
    for k in ('h', 't', 'n', 'b', 'y', 'm', 'p', 'o', 'a'):
        V = [q.get(k) for q in (z, a, b, c)]; m_ = [v for v in V if v is not None]
        if m_: V = [v if v is not None else ([0] * len(m_[0]) if isinstance(m_[0], (list, tuple)) else 0) for v in V]; r[k] = f(*V)
    return r
def miroir(q):
    z = lambda v: (v[0], v[1], -v[2]); w = lambda l: [z(l[1]), z(l[0])]; r = dict(q); r['h'] = z(q['h'])
    for k in ('m', 'p', 'c', 'g', 'od'):
        if q.get(k): r[k] = w(q[k])
    if q.get('o'): r['o'] = [q['o'][1], q['o'][0]]
    if q.get('mains') and not isinstance(q['mains'][0], str): r['mains'] = [(z(q['mains'][1][0]), z(q['mains'][1][1])), (z(q['mains'][0][0]), z(q['mains'][0][1]))]
    if 'y' in q: r['y'] = -q['y']
    return r
aller = lambda a, b, n=18: [entre(a, b, i / (n - 1)) for i in range(n)]
souffle = lambda a, dh=.006, n=6, **k: [P_(a, h=(a['h'][0], a['h'][1] + dh * i / (n - 1), a['h'][2]), **k) for i in range(n)]
# marche et course : une demi-foulée, l'autre en miroir. Bras opposés aux jambes, main près du corps.
def pas(h, t, pg, pd, og, od_, mg, md, y, **k): return dict(h=(0, h, 0), t=t, n=-t * .6, p=[(pg[0], pg[1], -.085), (pd[0], pd[1], .085)], o=[og, od_], m=[(mg[0], mg[1], -.27), (md[0], md[1], .27)], y=y, c=[(-1, -.5, -.25), (-1, -.5, .25)], mains=['souple'] * 2, poing=.35, **k)
MARCHE = [pas(.925, 3, (.31, CH + .015), (-.30, .16), 16, -38, (-.18, .95), (.24, .98), 8), pas(.94, 3, (.12, CH), (-.20, .27), 0, -48, (-.08, .92), (.14, .94), 4), pas(.957, 3, (-.02, CH), (.10, .22), 0, -14, (.05, .92), (.03, .92), 0), pas(.945, 3, (-.16, CH + .02), (.30, .17), -14, 14, (.16, .94), (-.10, .92), -5)]
COURSE = [pas(.90, 9, (.20, CH + .02), (-.36, .46), 6, -72, (-.14, 1.06), (.26, 1.20), 10), pas(.875, 9, (.02, CH), (-.16, .50), 0, -58, (-.06, 1.04), (.18, 1.16), 5), pas(.91, 9, (-.26, .17), (.24, .52), -46, -26, (.14, 1.13), (.0, 1.06), -4), pas(.955, 9, (-.40, .33), (.38, .38), -70, 2, (.25, 1.19), (-.13, 1.07), -10)]
def tour(L, n, s): L = [(q, s) for q in L]; return cycle(L + [(miroir(q), s) for q, s in L], n)
FROID = dict(h=(0, .945, 0), t=6, b=14, n=12, m=[(.16, 1.24, .13), (.19, 1.20, -.13)], c=[(.4, -1, -.7), (.4, -1, .7)], mains=[((-.2, .35, 1), (-1, 0, .2)), ((-.2, .35, -1), (-1, 0, -.2))], poing=.35, p=D2(0, CH, .06), g=[(1, 0, .3), (1, 0, -.3)])
COUCHE = dict(h=(0, .47, 0), t=-90, n=10, m=[(-.27, .60, -.02), (-.24, .62, .04)], c=[(-.2, -.4, -1), (-.2, -.4, 1)], mains=[((.6, -.1, 1), (0, -1, 0)), ((.6, -.1, -1), (0, -1, 0))], poing=.2, p=D2(JAMBE - .01, .50, .09), o=[72, 72], sol=[0, 0], g=[(0, 1, 0)] * 2)
hx = lambda ep, pieds=-1.30: ecarte(ep, pieds)
def pompe(ep, f=planche, **k): 
    return f(ep, **k)
SAUT = P_(DEBOUT, h=(0, 1.13, 0), m=[(.09, 2.09, -.21), (.09, 2.09, .21)], c=[(.3, 0, -1), (.3, 0, 1)], mains=[((0, 1, 0), (1, 0, 0))] * 2, p=D2(-.03, .27, .09), o=[-52, -52], sol=[0, 0], n=-8)
HAUTE = planche(.60, pieds=-.93, main=(.42, .055), ecart=.2)
def epx(q): return squelette(q)[1]['upperarm01.L'][0]   # où tombe l'épaule
def sous_ep(f, ep, dx=0, **k): q = f(ep, **k); m = [(epx(q) + dx, y, z) for _, y, z in q['m']]; return P_(q, m=m)
CO = dict(ecart=.12, mains=COUDES['mains'], c=COUDES['c'], poing=.62, main=(0, .045))
PH = sous_ep(planche, .575); PB = P_(planche(.225), m=PH['m']); FH = sous_ep(genoux, .565); FB = P_(genoux(.235), m=FH['m'])
GC = sous_ep(genoux, .325, LONG['.L']['a'], **CO); PC = sous_ep(planche, .325, LONG['.L']['a'], **CO)
HAUTE = P_(planche(.60, pieds=0, ecart=.2)); _dx = .42 - epx(HAUTE); HAUTE = P_(HAUTE, h=(HAUTE['h'][0] + _dx, HAUTE['h'][1], 0), p=[(x + _dx, y, z) for x, y, z in HAUTE['p']], m=D2(.42, .055, .2))
DEMI = P_(HAUTE, p=[(0, .15, -.13), HAUTE['p'][1]], o=[-28, -76], h=(-.10, .47, 0), t=64, g=[(1, .2, -.35), (0, -1, 0)])
N = 24
def cote_(genou, bas=.262 + .045):
    """le coude au sol, juste sous l'épaule : on cherche la hauteur du bassin qui le permet"""
    h = .33
    for _ in range(12): J = squelette(cote(h, genou)); e = J[1]['upperarm01.L']; h += bas - e[1]
    return cote(h, genou, ex=e[0], ez=e[2])
G = {
 'pompes': dict(v=32, vues=aller(PH, PB, N)),
 'pompes_f': dict(v=32, vues=aller(FH, FB, N)),
 'planche': dict(v=30, vues=souffle(PC, .008, 8)),
 'planche_f': dict(v=30, vues=souffle(GC, .008, 8)),
 'chaise': dict(v=36, decor='mur', vues=souffle(mur(.505, .43), .004, 8)),
 'chaise_f': dict(v=36, decor='mur', vues=souffle(mur(.70, .36), .004, 8)),
 'squats': dict(v=38, vues=aller(LARGE, SQUAT, N)),
 'squats_f': dict(v=38, decor='chaise2', vues=aller(LARGE, P_(SQUAT, h=(-.37, .575, 0), t=26, n=-18), N)),
 'burpees': dict(v=34, cles=[(DEBOUT, .45), (ACC, .5), (HAUTE, .4), (HAUTE, .25), (ACC, .4), (SAUT, .45)], n=48),
 'burpees_f': dict(v=34, cles=[(DEBOUT, .55), (ACC, .65), (DEMI, .5), (HAUTE, .5), (HAUTE, .25), (DEMI, .5), (ACC, .5)], n=48),
 'cote': dict(v=26, marge=0.1, vues=souffle(cote_(False), .010, 8)),
 'cote_f': dict(v=26, marge=0.16, vues=souffle(cote_(True), .010, 8)),
 'tractions': dict(v=40, marge=0.2, decor='barre', vues=aller(pendu(BARRE - .56), pendu(BARRE - .16, t=-8, n=-14), N)),
 'tractions_f': dict(v=40, marge=0.2, decor='barre_chaise', vues=aller(pendu(BARRE - .56, p=[(-.20, .60, -.09), (-.20, .60, .09)], o=[-8, -8], sol=[1, 1], h=(-.08, BARRE - .56 - BUSTE, 0)), pendu(BARRE - .18, t=-6, n=-12, p=[(-.18, .665, -.09), (-.18, .665, .09)], o=[-38, -38], sol=[1, 1], h=(-.05, BARRE - .18 - BUSTE, 0)), N)),
 'dips_t': dict(v=32, decor='chaise', vues=aller(dip(.985), dip(.72), N)),
 'dips': dict(v=32, decor='chaise', vues=aller(dip(.985, False), dip(.72, False), N)),
 'balade': dict(v=28, vues=tour(MARCHE, 24, .14)),
 'course': dict(v=28, vues=tour(COURSE, 24, .09)),
 'douche': dict(v=42, decor='douche', vues=[FROID] * 6),
 'douche_fond': dict(v=42, decor='douche', vues=[FROID]),
 'sommeil': dict(v=34, marge=0.14, decor='lit', vues=souffle(COUCHE, .0, 8)),
}
for g in G.values():
    if 'cles' in g: g['vues'] = cycle(g['cles'], g['n'])
