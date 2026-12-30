# le rendu final : une suite d'images par geste, toutes cadrées pareil
from decor import *
from gestes import G
import os, sys, time
D = os.path.dirname(os.path.abspath(__file__)) + '/'; ids = os.environ['IDS'].split(); PX = int(os.environ.get('PX', 640)); ECH = int(os.environ.get('ECH', 40)); SEUL = os.environ.get('SEUL'); SORT = os.environ.get('SORT', D + 'images'); PARTI = os.environ.get('PART', '0/1').split('/')
os.makedirs(SORT, exist_ok=True)
for g in ids:
    ge = G[g]; bpy.ops.wm.read_factory_settings(use_empty=True)
    import scene, homme, decor
    SC_ = bpy.context.scene; scene.SC = homme.SC = decor.SC = SC_; scene.ENCRE = encre(); decor.ENCRE = scene.ENCRE; decor.MD.clear()
    O = monte_homme(); lumiere(); reglages(ECH)
    V = ge['vues']; M = [matrices(q) for q in V]; allB = []
    c = O[0]
    # rien ne s'enfonce dans le sol
    for k, m in enumerate(M):
        bas = min(peau(o.p[::3], o.w[::3], m)[:, 1].min() for o in (O[0], O[3])); 
        if bas < .002 and ge.get('decor') not in ('barre', 'barre_chaise', 'lit'): m[1][:, 1] += .002 - bas
        if ge.get('decor') == 'douche': m[1][:, 1] += .03
        allB.append(np.concatenate([peau(o.p[::5], o.w[::5], m) for o in O]))
    if ge.get('decor'): pose_decor(ge['decor'])
    if g == 'douche':
        for o in O: bpy.data.objects.remove(o.ob); (bpy.data.objects.remove(o.h) if o.h else 0)
        O = []
    dr = None
    Q = np.concatenate(allB); 
    for o in bpy.data.objects:
        if o.name.startswith('deco') and not o.name.startswith('deco_t'): q = np.array([v.co[:] for v in o.data.vertices]); Q = np.concatenate([Q, np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)])
    a, b = Q.min(0), Q.max(0); ce_ = (a + b) / 2
    # largeur et hauteur vues par la caméra
    v, e = rd(ge['v']), rd(9); dr_ = v3(cos(v), 0, -sin(v)); up_ = v3(-sin(v) * sin(e), cos(e), -cos(v) * sin(e)); R_ = Q - ce_; x_, y_ = R_ @ dr_, R_ @ up_; ce_ = ce_ + dr_ * (x_.max() + x_.min()) / 2 + up_ * (y_.max() + y_.min()) / 2
    la, ha = np.ptp(x_) * 1.07 + .10 + ge.get('marge', 0), np.ptp(y_) * 1.06 + .12 + ge.get('marge', 0); W_, H_ = (PX, int(PX * ha / la)) if la > ha else (int(PX * la / ha), PX); W_ += W_ % 2; H_ += H_ % 2
    camera(ge['v'], tuple(ce_), la, ha, W_, H_)
    L = [int(SEUL.split(',')[i]) if int(SEUL.split(',')[i]) >= 0 else len(V) - 1 for i in range(len(SEUL.split(',')))] if SEUL else range(len(V))
    for k in L:
        if k % int(PARTI[1]) != int(PARTI[0]) and not SEUL: continue
        f = f'{SORT}/{g}_{k:02d}.png'
        if os.path.exists(f) and not SEUL: continue
        for o in O: o.met(M[k])
        for o in [o for o in bpy.data.objects if o.name.startswith('var')]: bpy.data.objects.remove(o)
        if ge.get('decor') == 'lit':
            q = np.concatenate([peau(o.p, o.w, M[k]) for o in O]); q[:, 1] += .010 * (k / 7) * np.exp(-((q[:, 0] + .25) / .25) ** 2); p, F = drap(q)
            x = maille('var', p, F, [decor.md('#4FA8E8', .85)], lisse=True); y = maille('var_t', p + normales(p, F) * .0042, [tuple(reversed(f_)) for f_ in F], [scene.ENCRE], lisse=True); y.visible_shadow = y.visible_diffuse = False
        if g == 'douche':
            for o in bpy.data.objects:
                if o.name.startswith('deco') or o.name == 'sol': o.hide_render = True
            rng = np.random.default_rng(3)
            for i in range(30):
                an, ra = rng.uniform(0, 2 * pi), .115 * rng.uniform(.15, 1) ** .5; x0, z0, ph, lo = .02 + ra * cos(an), ra * sin(an), rng.uniform(), rng.uniform(.14, .3); y0 = 2.0 - ((ph + k / 6) % 1) * 1.9; ec = 1 + (2.0 - y0) * .55
                if y0 - lo < .05: lo = max(.03, y0 - .05)
                if y0 < .1: continue
                n0 = len(bpy.data.objects); oo, hh = tube((.02 + (x0 - .02) * ec, y0, z0 * ec), (.02 + (x0 - .02) * ec, y0 - lo, z0 * ec), .0085, '#6EC3F5', 8); oo.name = 'var'; hh.name = 'var_t'
        t = time.time(); SC_.render.filepath = f; bpy.ops.render.render(write_still=True); print('FAIT', g, k, W_, H_, round(time.time() - t, 1), flush=True)
