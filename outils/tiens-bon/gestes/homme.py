from scene import *
def monte_homme(haut='#17A79B', bas='#3F2F97', cheveux='hair_short02', peau_t='skin_young_caucasian_male.jpg', teinte='#F2DACB', ch='shoes_shoes02', cht='#8A6A5A'):
    global O
    O = []; sk = matiere('peau', teinte, .55, tex=peau_t, sss=.12)
    f = habit(ch); cache = np.zeros(NV, bool)
    if f['cache'] is not None: cache[f['cache']] = True
    F = Fc[~SOUS & ~cache[Fc].all(1)]; U = FU[CORPS][~SOUS & ~cache[Fc].all(1)]; ids = np.unique(F); r = -np.ones(NV, int); r[ids] = np.arange(len(ids))
    O.append(Piece('corps', P[ids], W[ids], r[F].tolist(), [sk], U.tolist(), UV, trait=.003))
    p, w, fl = sous(HAUT, lambda q, ids: .009 + .010 * np.clip((TETE['spine02'][1] - q[:, 1]) / .3, 0, 1), 10); O.append(Piece('haut', p, w, fl, [matiere('haut', haut, .8)]))
    p, w, fl = sous(BAS, lambda q, ids: .010 + .020 * np.clip((TETE['upperleg01.L'][1] - q[:, 1]) / .28, 0, 1), 10); O.append(Piece('bas', p, w, fl, [matiere('bas', bas, .8)]))
    O.append(Piece('chaussures', f['p'], f['W'], f['f'], [matiere('ch', None, .5, tex=f['meta']['material']['diffuse'], hsv='baskets')], f['uf'], f['uv'], sub=0)); O[-1].nom = 'ch'
    h = habit(cheveux); O.append(Piece('cheveux', h['p'], h['W'], h['f'], [matiere('chev', cht, .6, tex=h['meta']['material']['diffuse'], alpha=1)], h['uf'], h['uv'], trait=0, sub=0))
    e = habit('eyes_low-poly'); O.append(Piece('yeux', e['p'], e['W'], e['f'], [matiere('yeux', None, .15, tex='eyes_brown.png')], e['uf'], e['uv'], trait=0, sub=0))
    b = habit('eyebrows_eyebrow006'); O.append(Piece('sourcils', b['p'], b['W'], b['f'], [matiere('sourc', None, .7, tex=b['meta']['material']['diffuse'], alpha=1)], b['uf'], b['uv'], trait=0, sub=0))
    return O
def lumiere():
    w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.82, .86, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    def aire(loc, but, e, t, c): l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = t; l.color = c; o = bpy.data.objects.new('a', l); SC.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(but) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    aire((2.6, -3, 3.8), (0, 0, .6), 230, 2.2, (1, .95, .88)); aire((-3.4, 1.6, 2.4), (0, 0, .8), 90, 2, (.7, .8, 1))
    s = bpy.data.meshes.new('sol'); s.from_pydata([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('sol', s); SC.collection.objects.link(o); o.is_shadow_catcher = True
def camera(v, cible_, large, haute, W_, H_, elev=9):
    c = SC.camera or bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); 
    if not SC.camera: SC.collection.objects.link(c); SC.camera = c
    a, e = rd(v), rd(elev); d = v3(sin(a) * cos(e), sin(e), cos(a) * cos(e)); c.data.type = 'PERSP'; c.data.lens = 85; c.data.sensor_width = 36; c.data.sensor_fit = 'HORIZONTAL'; D = max(large / 36 * 85, haute / (36 * H_ / W_) * 85); po = v3(*cible_) + d * D
    pb = Vector((po[0], -po[2], po[1])); cb = Vector((cible_[0], -cible_[2], cible_[1])); c.location = pb; c.rotation_euler = (cb - pb).to_track_quat('-Z', 'Y').to_euler(); SC.render.resolution_x, SC.render.resolution_y = W_, H_
def reglages(n=40):
    SC.render.engine = 'CYCLES'; SC.cycles.device = 'CPU'; SC.cycles.samples = n; SC.cycles.use_denoising = True; SC.cycles.denoiser = 'OPENIMAGEDENOISE'; SC.cycles.max_bounces = 4; SC.cycles.transparent_max_bounces = 24; SC.render.film_transparent = True; SC.view_settings.view_transform = 'Standard'; SC.view_settings.look = 'None'; SC.render.image_settings.file_format = 'PNG'; SC.render.image_settings.color_mode = 'RGBA'; SC.render.use_persistent_data = False
def rendu(f): SC.render.filepath = f; bpy.ops.render.render(write_still=True)
