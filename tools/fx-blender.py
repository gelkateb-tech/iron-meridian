# Explosion textures rendered in Blender (owner, 11 December: "code builds the shape and movement, with high-quality fire and smoke textures
# rendered in Blender on top"). Runs Blender as a Python module (pip package bpy, headless, Cycles on the CPU); no Blender window, no files
# from anywhere else: every texture is an original render of a procedural volume.
#
#   <python with bpy> -I tools/fx-blender.py <frames dir> [kind ...]      kinds: fire smoke gas cap (all when none given)
#   python3 -I tools/fx-blender.py --pack <frames dir> assets/art/fxb-sheet.webp   (Pillow: packs the frames into one sheet)
#
# Each kind is a flipbook of N frames, 256 px square, with alpha (transparent film):
#   fire   a fireball burst seen from above at a slant: white-yellow core, orange, deep red, cooling into dark smoke at its rim
#   smoke  a rolling smoke puff, neutral grey (the game tints it: black smoke, dust, ash, the mushroom's brown-grey), lit from the upper left
#   gas    a low rolling cloud of vivid yellow-green gas (chemical weapons)
#   cap    the mushroom cloud's cap: a rolling ring of cloud, glowing orange underneath at first, cooling to brown-grey
# (Fluid simulation (Mantaflow) is not used: its Python bindings fail in the bpy module build. The volumes are built from blended spheres,
# warped and detailed by 4D noise that moves with time, which gives the same billowing look and is fully repeatable.)
import sys, os, math, random

N_FRAMES = 16
PX = 256                                         # a frame in the sheet
RPX = int(os.environ.get('FXB_PX', PX))          # rendered at this size (tuning: smaller), scaled to PX in the sheet
SK = float(os.environ.get('FXB_S', 1.0))         # samples multiplier (tuning: 0.3)

def args():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    return a

def pack(src, dst):
    from PIL import Image
    kinds = ['fire', 'smoke', 'gas', 'cap']
    cols = N_FRAMES // 2   # each kind: two rows of 8
    sheet = Image.new('RGBA', (cols*PX, len(kinds)*2*PX), (0, 0, 0, 0))
    miss = 0
    for ki, k in enumerate(kinds):
        have = sorted(int(x[:2]) for x in os.listdir(os.path.join(src, k))) if os.path.isdir(os.path.join(src, k)) else []
        for f in range(N_FRAMES):
            if not have: continue
            g = min(have, key=lambda h: abs(h - f)); miss += g != f   # (a missing frame: the nearest one rendered; the sheet is then only a draft)
            im = Image.open(os.path.join(src, k, '%02d.png' % g)).convert('RGBA')
            if im.size != (PX, PX): im = im.resize((PX, PX), Image.LANCZOS)
            sheet.paste(im, ((f % cols)*PX, (ki*2 + f//cols)*PX))
    sheet.save(dst, 'WEBP', quality=88, method=6, exact=False)
    print('packed', dst, os.path.getsize(dst), 'bytes', sheet.size, ('DRAFT: %d frames missing' % miss) if miss else '')

if '--pack' in sys.argv:
    i = sys.argv.index('--pack'); pack(sys.argv[i + 1], sys.argv[i + 2]); sys.exit(0)

import bpy

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.render.resolution_x = sc.render.resolution_y = RPX; sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.cycles.volume_bounces = int(os.environ.get('FXB_VB', 0)); sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 8
    sc.cycles.volume_step_rate = float(os.environ.get('FXB_STEP', 1.0)); sc.cycles.volume_max_steps = 512
    try: sc.cycles.use_denoising = True
    except Exception: pass
    return sc

def camera(sc, elev=50, scale=2.3, z=0.0):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = scale
    o = bpy.data.objects.new('cam', cam); sc.collection.objects.link(o); sc.camera = o
    e = math.radians(elev); d = 10
    o.location = (0, -d*math.cos(e), z + d*math.sin(e)); o.rotation_euler = (math.pi/2 - e, 0, 0)
    return o

def lights(sc, sun=4.0, amb=(0.55, 0.6, 0.7), amb_s=0.9, L=(-1.0, 0.5, 1.1)):
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = sun; s.angle = math.radians(8)
    o = bpy.data.objects.new('sun', s); sc.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler = Vector(L).normalized().to_track_quat('Z', 'Y').to_euler()   # the light comes from L (the upper left of the picture)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (*amb, 1); bg.inputs[1].default_value = amb_s

class NT:
    """a tiny node builder (a material's shader tree or a geometry node group)"""
    def __init__(self, tree, clear=True):
        self.t = tree; self.n = tree.nodes; self.l = tree.links
        if clear:
            for x in list(self.n): self.n.remove(x)
    def node(self, typ, **kw):
        nd = self.n.new(typ)
        for k, v in kw.items(): setattr(nd, k, v)
        return nd
    def link(self, a, b): self.l.new(a, b)
    def math(self, op, a, b=None, c=None, clamp=False):
        nd = self.node('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): nd.inputs[i].default_value = v
            else: self.link(v, nd.inputs[i])
        return nd.outputs[0]
    def vmath(self, op, a, b=None, s=None):
        nd = self.node('ShaderNodeVectorMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (tuple, list)): nd.inputs[i].default_value = v
            else: self.link(v, nd.inputs[i])
        if s is not None: nd.inputs[3].default_value = s
        return nd.outputs['Value'] if op in ('DISTANCE', 'LENGTH', 'DOT_PRODUCT') else nd.outputs['Vector']
    def noise(self, vec, w, scale, detail=4, rough=0.55, dist=0.0):
        nd = self.node('ShaderNodeTexNoise', noise_dimensions='4D')
        self.link(vec, nd.inputs['Vector']); nd.inputs['W'].default_value = w; nd.inputs['Scale'].default_value = scale
        nd.inputs['Detail'].default_value = detail; nd.inputs['Roughness'].default_value = rough; nd.inputs['Distortion'].default_value = dist
        return nd
    def smooth01(self, v, edge):
        mr = self.node('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP', clamp=True); self.link(v, mr.inputs[0])
        mr.inputs[1].default_value = 0.0; mr.inputs[2].default_value = edge; mr.inputs[3].default_value = 0.0; mr.inputs[4].default_value = 1.0
        return mr.outputs[0]

RES = int(os.environ.get('FXB_RES', 128))   # the density grid: RES voxels a side

def volume(sc, blobs, p):
    """a cloud: the union of soft spheres (blobs: [(x, y, z, r)]), warped and detailed by noise, baked by Geometry Nodes into a density grid
    (Volume Cube: the field is worked out once per voxel, so the render only looks the grid up). The grid holds the raw field (0 at the
    cloud's edge, about 1 deep inside); the material turns it into density (a smooth edge) and, for fire, heat (deep inside = hot).
    p: warp, wscale, detail, dscale, billow, bscale, edge, dens, w (noise time), albedo, absorb, aniso, fire (heat, cut, power, strength, ramp)"""
    me = bpy.data.meshes.new('m'); ob = bpy.data.objects.new('cloud', me); sc.collection.objects.link(ob)
    ng = bpy.data.node_groups.new('cloud', 'GeometryNodeTree')
    ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    T = NT(ng); gi = T.node('NodeGroupInput'); go = T.node('NodeGroupOutput')
    P = T.node('GeometryNodeInputPosition').outputs[0]
    wn = T.noise(P, p['w'], p['wscale'], 3, 0.5)
    off = T.vmath('SUBTRACT', wn.outputs['Color'], (0.5, 0.5, 0.5)); off = T.vmath('SCALE', off, s=p['warp'])
    Pw = T.vmath('ADD', P, off)
    f = None
    for (x, y, z, r) in blobs:
        d = T.vmath('DISTANCE', Pw, (x, y, z)); v = T.math('SUBTRACT', 1.0, T.math('DIVIDE', d, r))
        f = v if f is None else T.math('SMOOTH_MAX', f, v, p.get('smooth', 0.25))
    dn = T.noise(Pw, p['w'] + 3.7, p['dscale'], 6, 0.62)
    f2 = T.math('ADD', f, T.math('MULTIPLY', T.math('SUBTRACT', dn.outputs['Fac'], 0.5), p['detail']))
    if p.get('billow'):   # cauliflower crevices: a ridged noise (1 - |2n - 1|) cut into the surface
        bn = T.noise(Pw, p['w'] + 7.1, p.get('bscale', 2.6), 2, 0.5)
        rid = T.math('SUBTRACT', 1.0, T.math('ABSOLUTE', T.math('MULTIPLY_ADD', bn.outputs['Fac'], 2.0, -1.0)))
        f2 = T.math('ADD', f2, T.math('MULTIPLY', T.math('SUBTRACT', rid, 0.6), p['billow']))
    g = T.math('MAXIMUM', f2, 0.0)
    B = p.get('box', 1.0); vc = T.node('GeometryNodeVolumeCube'); T.link(g, vc.inputs['Density'])
    vc.inputs['Min'].default_value = (-B, -B, -B); vc.inputs['Max'].default_value = (B, B, B)
    for k in 'XYZ': vc.inputs['Resolution ' + k].default_value = RES
    mat = bpy.data.materials.new('vol'); sm = T.node('GeometryNodeSetMaterial'); sm.inputs['Material'].default_value = mat
    T.link(vc.outputs[0], sm.inputs['Geometry']); T.link(sm.outputs[0], go.inputs[0])
    mod = ob.modifiers.new('cloud', 'NODES'); mod.node_group = ng
    mat.use_nodes = True; M = NT(mat.node_tree)
    at = M.node('ShaderNodeAttribute', attribute_name='density'); fv = at.outputs['Fac']
    dens = M.math('MULTIPLY', M.smooth01(fv, p['edge']), p['dens'])
    pv = M.node('ShaderNodeVolumePrincipled'); M.link(dens, pv.inputs['Density'])
    pv.inputs['Color'].default_value = (*p['albedo'], 1); pv.inputs['Anisotropy'].default_value = p.get('aniso', 0.15)
    if 'absorb' in p: pv.inputs['Absorption Color'].default_value = (*p['absorb'], 1)
    F = p.get('fire')
    if F:
        # heat: high deep inside the cloud, scaled by how hot this frame is; its colour from a ramp, its light from its power
        hv = M.math('MULTIPLY', M.math('SUBTRACT', fv, F.get('cut', 0.15)), F['heat'])
        hv = M.math('MAXIMUM', hv, 0.0); hv = M.math('MINIMUM', hv, 1.0)
        cr = M.node('ShaderNodeValToRGB'); M.link(hv, cr.inputs[0]); el = cr.color_ramp.elements
        R = F['ramp']; el[0].position, el[0].color = R[0][0], (*R[0][1], 1); el[1].position, el[1].color = R[-1][0], (*R[-1][1], 1)
        for pos, c in R[1:-1]: e = el.new(pos); e.color = (*c, 1)
        M.link(cr.outputs['Color'], pv.inputs['Emission Color'])
        M.link(M.math('MULTIPLY', M.math('POWER', hv, F['power']), F['strength']), pv.inputs['Emission Strength'])
    out = M.node('ShaderNodeOutputMaterial'); M.link(pv.outputs[0], out.inputs['Volume'])
    return ob

def rnd_blobs(seed, n, spread, rmin, rmax, zsc=0.8, centre=(0, 0, 0), core=None):
    r = random.Random(seed); B = []
    if core: B.append((*centre, core))
    for _ in range(n):
        a = r.random()*math.tau; u = r.uniform(-1, 1); s = spread*r.random()**0.6
        x = math.cos(a)*math.sqrt(1 - u*u)*s; y = math.sin(a)*math.sqrt(1 - u*u)*s; z = u*s*zsc
        B.append((centre[0] + x, centre[1] + y, centre[2] + z, r.uniform(rmin, rmax)))
    return B

def ease(t): return 1 - (1 - t)**2

FIRE_RAMP = [(0.0, (0.05, 0.01, 0.0)), (0.18, (0.45, 0.05, 0.005)), (0.4, (1.0, 0.22, 0.02)), (0.65, (1.0, 0.55, 0.1)), (0.85, (1.0, 0.85, 0.45)), (1.0, (1.0, 0.97, 0.85))]

def render_frame(kind, out, fi):
        os.makedirs(os.path.join(out, kind), exist_ok=True)
        t = fi/(N_FRAMES - 1)
        sc = reset()
        if kind == 'fire':
            camera(sc, 48, 1.9); lights(sc, 2.5, (0.5, 0.5, 0.55), 0.35); sc.cycles.samples = int(80*SK)
            g = 0.6 + 0.4*ease(t)
            B = [(x*g, y*g, z*g, rr*g) for (x, y, z, rr) in rnd_blobs(11, 18, 0.55, 0.2, 0.36, 0.75, core=0.5)]
            # heat spread over the cloud (white only deep in its heart, orange through its body, deep red at its rim), fading as it cools;
            # the soot dark and hardly scattering while it burns (no grey cast over the flame), blacker smoke once it has cooled
            volume(sc, B, dict(w=t*1.6, warp=0.36, wscale=1.7, detail=0.6, dscale=5.0, billow=0.3, bscale=3.2, edge=0.16 + 0.12*t, dens=4 + 18*t**1.3,
                               albedo=(0.05 + 0.08*t, 0.045 + 0.075*t, 0.04 + 0.07*t), smooth=0.15,
                               fire=dict(heat=1.1*(1 - t)**0.7 + 0.08, cut=0.05 + 0.25*t, power=1.3, strength=8.5*(1 - t) + 0.4, ramp=FIRE_RAMP)))
        elif kind == 'smoke':
            camera(sc, 50, 1.8); lights(sc, 7.0, (0.62, 0.66, 0.74), 0.28); sc.cycles.samples = int(64*SK)
            g = 0.9 + 0.1*t
            B = [(x*g, y*g, z*g, rr*(0.92 + 0.08*t)) for (x, y, z, rr) in rnd_blobs(23, 18, 0.55, 0.2, 0.36, 0.7, core=0.5)]
            volume(sc, B, dict(w=t*1.2, warp=0.3 + 0.1*t, wscale=1.5, detail=0.5 + 0.25*t, dscale=6.0, billow=0.22, bscale=3.0, edge=0.2 + 0.16*t, dens=34 - 16*t,
                               albedo=(0.82, 0.82, 0.82), smooth=0.12, aniso=0.2))
        elif kind == 'gas':
            camera(sc, 62, 1.75); lights(sc, 5.0, (0.75, 0.8, 0.7), 0.7); sc.cycles.samples = int(64*SK)
            g = 0.9 + 0.1*t
            B = [(x*g, y*g, z*0.4 - 0.12, rr*(0.92 + 0.08*t)) for (x, y, z, rr) in rnd_blobs(37, 22, 0.66, 0.2, 0.32, 0.3, core=0.4)]
            volume(sc, B, dict(w=t*1.1, warp=0.34, wscale=1.4, detail=0.55 + 0.2*t, dscale=4.5, billow=0.2, bscale=3.0, edge=0.22 + 0.12*t, dens=18 - 6*t,
                               albedo=(0.86, 1.0, 0.1), smooth=0.18, aniso=0.3,
                               fire=dict(heat=1.0, cut=0.0, power=1.0, strength=0.22, ramp=[(0.0, (0.55, 0.75, 0.05)), (1.0, (0.85, 1.0, 0.2))])))   # (a faint glow of its own colour: it stays vivid in its shadows)
        elif kind == 'cap':
            camera(sc, 18, 2.05, z=0.05); lights(sc, 6.5, (0.6, 0.62, 0.7), 0.3); sc.cycles.samples = int(80*SK)
            r = random.Random(51); B = []
            for k in range(24):   # a ring of lobes (the torus), rolling: each lobe turns about the ring's core as time passes
                a = k/24*math.tau + r.uniform(-0.08, 0.08); roll = t*1.4 + k*0.7
                rr = 0.62 + 0.07*math.cos(roll); zz = -0.08 + 0.07*math.sin(roll)
                B.append((math.cos(a)*rr, math.sin(a)*rr, zz, r.uniform(0.3, 0.36)))
            B += [(0, 0, 0.16, 0.48), (0.28, 0.15, 0.14, 0.36), (-0.28, -0.12, 0.14, 0.36), (0.1, -0.32, 0.12, 0.34), (-0.12, 0.32, 0.12, 0.34)]   # the low domed crown over the ring
            heat = 2.0*(1 - t)**1.6
            volume(sc, B, dict(w=t*1.0, warp=0.34, wscale=1.6, detail=0.55, dscale=4.6, billow=0.25, bscale=3.2, edge=0.22, dens=26, albedo=(0.8, 0.74, 0.68), smooth=0.24, aniso=0.2,
                               fire=dict(heat=heat, cut=0.22, power=1.6, strength=8*(1 - t)**1.5, ramp=FIRE_RAMP)))
        sc.render.filepath = os.path.join(out, kind, '%02d.png' % fi)
        import time; t0 = time.time(); bpy.context.view_layer.update(); bpy.context.evaluated_depsgraph_get(); t1 = time.time()
        bpy.ops.render.render(write_still=True)
        print(kind, fi, 'grid %.1fs render %.1fs' % (t1 - t0, time.time() - t1), flush=True)

if __name__ == '__main__':
    a = [x for x in args() if not x.startswith('-')]
    out = a[0]; kinds = a[1:] or ['fire', 'smoke', 'gas', 'cap']
    only = os.environ.get('FXB_FRAMES')   # e.g. "0,7,15": render only these frames (tuning)
    frames = [int(x) for x in only.split(',')] if only else range(N_FRAMES)
    for k in kinds:
        for fi in frames: render_frame(k, out, fi)
