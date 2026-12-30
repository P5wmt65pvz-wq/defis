# la scène Blender : matières, trait d'encre, lumière, caméra, images
import bpy, sys, json
from pose import *
from mathutils import Vector, Matrix
BL = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1)
def hexa(h): f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4; return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene
def matiere(nom, coul=None, rug=.6, tex=None, alpha=None, sss=0, hsv=None):
    m = bpy.data.materials.new(nom); m.use_nodes = True; N = m.node_tree.nodes; K = m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rug; b.inputs['Specular IOR Level'].default_value = .25
    if coul: b.inputs['Base Color'].default_value = hexa(coul)
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.03, .012, .008); b.inputs['Subsurface Scale'].default_value = .6
    if tex:
        i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(A + 'textures/' + tex)
        if coul: x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = hexa(coul); K.new(i.outputs[0], x.inputs[6]); K.new(x.outputs[2], b.inputs['Base Color'])
        elif hsv == 'baskets':
            h = N.new('ShaderNodeValToRGB'); e = h.color_ramp.elements; e[0].position = 0; e[0].color = hexa('#8D86AE'); e[1].position = .34; e[1].color = hexa('#FFFFFF'); z = e.new(.10); z.color = hexa('#DAD5E8'); K.new(i.outputs[0], h.inputs[0]); K.new(h.outputs[0], b.inputs['Base Color'])
        elif hsv: h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = hsv[0]; h.inputs['Value'].default_value = hsv[1]; K.new(i.outputs[0], h.inputs['Color']); K.new(h.outputs[0], b.inputs['Base Color'])
        else: K.new(i.outputs[0], b.inputs['Base Color'])
        if alpha: K.new(i.outputs[1], b.inputs['Alpha'])
    return m
def encre():
    m = bpy.data.materials.new('encre'); m.use_nodes = True; N = m.node_tree.nodes; K = m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = hexa('#2B1660'); t = N.new('ShaderNodeBsdfTransparent'); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeMixShader'); K.new(g.outputs['Backfacing'], x.inputs[0]); K.new(e.outputs[0], x.inputs[1]); K.new(t.outputs[0], x.inputs[2]); K.new(x.outputs[0], o.inputs[0]); return m
ENCRE = encre(); OBJ = []
def maille(nom, p, faces, mats, uf=None, uv=None, lisse=True, sub=0):
    me = bpy.data.meshes.new(nom); me.from_pydata(BL(p).tolist(), [], faces); 
    if uf is not None:
        l = me.uv_layers.new(); k = [i for f in uf for i in f]; l.data.foreach_set('uv', np.asarray(uv)[k].astype(np.float32).ravel())
    if lisse: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(nom, me); SC.collection.objects.link(ob)
    for m in mats: me.materials.append(m)
    if sub: s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return ob
def normales(p, F):
    n = np.zeros_like(p); F = np.asarray(F); a = np.cross(p[F[:, 2]] - p[F[:, 0]], p[F[:, 3]] - p[F[:, 1]]) if F.shape[1] == 4 else np.cross(p[F[:, 1]] - p[F[:, 0]], p[F[:, 2]] - p[F[:, 0]])
    for k in range(F.shape[1]): np.add.at(n, F[:, k], a)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
class Piece:
    def __init__(s, nom, p, w, faces, mats, uf=None, uv=None, trait=.0042, sub=1):
        s.p, s.w, s.trait = p, w.astype(np.float32), trait; s.ob = maille(nom, p, faces, mats, uf, uv, sub=sub); s.F = np.array([f if len(f) == 4 else list(f) + [f[0]] for f in faces]); s.h = None
        if trait: s.h = maille(nom + '_t', p, [list(reversed(f)) for f in faces], [ENCRE], sub=sub); s.h.visible_shadow = s.h.visible_diffuse = s.h.visible_glossy = s.h.visible_transmission = False
    def met(s, M):
        q = peau(s.p, s.w, M); s.ob.data.vertices.foreach_set('co', BL(q).astype(np.float32).ravel()); s.ob.data.update()
        if s.h: s.h.data.vertices.foreach_set('co', BL(q + normales(q, s.F) * s.trait).astype(np.float32).ravel()); s.h.data.update()
        return q
def lisse(p, F, n, k=.5, fixe=None):
    p = p.copy(); V = [set() for _ in p]
    for f in F:
        for i in range(len(f)): V[f[i]].add(f[i - 1]); V[f[i - 1]].add(f[i])
    V = [list(x) for x in V]
    for _ in range(n):
        q = p.copy()
        for i, x in enumerate(V):
            if x and (fixe is None or not fixe[i]): q[i] = p[i] + (p[x].mean(0) - p[i]) * k
        p = q
    return p
def sous(masque_f, dist, nl=6, bord=.004, ourlet=14):
    """un vêtement : la peau choisie, lissée, écartée du corps, avec un bord épais"""
    F = FV[CORPS][masque_f]; ids = np.unique(F); r = -np.ones(NV, int); r[ids] = np.arange(len(ids)); f = r[F]; p = P[ids].copy(); n0 = normales(P, FV[CORPS])[ids]
    A_ = {}
    for q in f:
        for i in range(4): e = tuple(sorted((q[i], q[i - 1]))); A_[e] = A_.get(e, 0) + 1
    bo = np.zeros(len(ids), bool)
    for e, c in A_.items():
        if c == 1: bo[list(e)] = True
    # un ourlet net : le bord est adouci le long de lui-même
    vb = {}
    for e, c in A_.items():
        if c == 1: vb.setdefault(int(e[0]), []).append(int(e[1])); vb.setdefault(int(e[1]), []).append(int(e[0]))
    for _ in range(ourlet):
        q = p.copy()
        for i, x in vb.items(): q[i] = p[i] + (p[x].mean(0) - p[i]) * .5
        p = q
    p = lisse(p, f, nl, .5, bo); n = normales(p, f); d = dist(P[ids], ids) if callable(dist) else dist; p = p + n * np.asarray(d).reshape(-1, 1) if np.ndim(d) else p + n * d
    p = lisse(p, f, 2, .4)
    # jamais dans la peau : au moins l'écart voulu, mesuré depuis le corps
    mini = (np.asarray(d) if np.ndim(d) else np.full(len(ids), d)) * .85
    for _ in range(3):
        e = np.einsum('ij,ij->i', p - P[ids], n0); p = p + n0 * np.maximum(0, mini - e)[:, None]; p = lisse(p, f, 1, .35)
    e = np.einsum('ij,ij->i', p - P[ids], n0); p = p + n0 * np.maximum(0, mini - e)[:, None]
    n = normales(p, f); w = W[ids].copy(); 
    # poids adoucis, pour que le tissu plie en douceur
    V = [set() for _ in ids]
    for q in f:
        for i in range(4): V[q[i]].add(q[i - 1]); V[q[i - 1]].add(q[i])
    for _ in range(3): w = np.stack([(w[i] + w[list(x)].mean(0)) / 2 for i, x in enumerate(V)])
    w /= w.sum(1, keepdims=True); fl = f.tolist(); nb = len(p); bi = np.where(bo)[0]; m = {b: nb + i for i, b in enumerate(bi)}; p = np.concatenate([p, p[bi] - n[bi] * (bord + (np.asarray(d)[bi].reshape(-1, 1) if np.ndim(d) else d))]); w = np.concatenate([w, w[bi]])
    for q in f:
        for i in range(4):
            a, b = int(q[i - 1]), int(q[i])
            if A_[tuple(sorted((a, b)))] == 1: fl.append([b, a, m[a], m[b]])
    return p, w, fl
# ---- où s'arrêtent les vêtements (mesuré au repos)
Fc = FV[CORPS]; ce = P[Fc].mean(1); g_ = lambda noms: gr(noms)[Fc].mean(1)
bras = g_(['upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal']); jam = g_(['upperleg', 'lowerleg', 'foot', 'toe']); tet = g_(['head', 'neck02', 'neck03', 'jaw', 'special', 'oris', 'levator', 'temporalis', 'eye', 'orbicul', 'risorius', 'tongue', 'oculi'])
def le_long(a, b, s): u = un(TETE[b + s] - TETE[a + s]); return np.einsum('ij,j->i', ce - TETE[a + s], u) / np.linalg.norm(TETE[b + s] - TETE[a + s])
cote = np.where(ce[:, 2] < 0, 0, 1); lb = np.where(cote == 0, le_long('upperarm01', 'lowerarm01', '.L'), le_long('upperarm01', 'lowerarm01', '.R')); lj = np.where(cote == 0, le_long('upperleg01', 'lowerleg01', '.L'), le_long('upperleg01', 'lowerleg01', '.R'))
TAILLE = TETE['spine05'][1] + .035; COU = TETE['neck01'][1] - .012
loin_cou = np.hypot(ce[:, 0] - TETE['neck01'][0], ce[:, 2]); 
HAUT = (ce[:, 1] > TAILLE - .05) & (jam < .5) & ((bras < .5) | (lb < .52)) & ~((ce[:, 1] > COU - .02) & (loin_cou < .078)) & (ce[:, 1] < .75) & (tet < .5)
BAS = (ce[:, 1] < TAILLE + .02) & (bras < .2) & (lj < .66) & (np.abs(ce[:, 2]) < .32)
SOUS = ((ce[:, 1] > TAILLE + .02) & (jam < .5) & ((bras < .5) | (lb < .36)) & ~((ce[:, 1] > COU - .06) & (loin_cou < .12)) & (tet < .5)) | ((ce[:, 1] < TAILLE - .03) & (bras < .2) & (lj < .36) & (np.abs(ce[:, 2]) < .32))
