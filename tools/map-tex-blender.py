"""Lights a relief in Blender for the Step 1b texture test (called by tools/map-tex-test.py; needs a Python with the bpy module).

usage: <python with bpy> -I tools/map-tex-blender.py <in.npz: h (rows x cols heights in pixels), alb (rows x cols x 3 linear colour)> <out.png>
The relief is one grid surface, a pixel a vertex, seen straight down by an orthographic camera; the sun from the top left (north-west),
40 degrees up, with cast shadows, plus a little sky light, balanced so flat ground shows its own colour. Cycles on the CPU.
"""
import sys, math
import numpy as np
import bpy

src, out = sys.argv[-2], sys.argv[-1]
d = np.load(src); H = d['h']; A = d['alb']; nh, nw = H.shape

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
# the surface: vertex (i, j) at x = j, y = n - 1 - i (row 0 at the top), z = height
xs, ys = np.meshgrid(np.arange(nw, dtype=np.float32), np.arange(nh, dtype=np.float32)[::-1])
co = np.stack([xs, ys, H], -1).reshape(-1)
q = (np.arange(nh - 1)[:, None]*nw + np.arange(nw - 1)[None, :]).reshape(-1)
quads = np.stack([q, q + 1, q + nw + 1, q + nw], -1).astype(np.int32)
me = bpy.data.meshes.new('relief'); me.vertices.add(nh*nw); me.vertices.foreach_set('co', co)
me.loops.add(quads.size); me.loops.foreach_set('vertex_index', quads.reshape(-1))
me.polygons.add(len(quads)); me.polygons.foreach_set('loop_start', np.arange(0, quads.size, 4, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(quads), 4, np.int32))
me.update(); me.validate()
me.polygons.foreach_set('use_smooth', np.ones(len(quads), bool))
ob = bpy.data.objects.new('relief', me); sc.collection.objects.link(ob)

# its colour: an image laid over it from straight above (generated coordinates span the grid)
img = bpy.data.images.new('alb', nw, nh, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
px = np.concatenate([A[::-1], np.ones((nh, nw, 1), np.float32)], -1).reshape(-1); img.pixels.foreach_set(px)
mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
bs.inputs['Roughness'].default_value = 1.0
if 'Specular IOR Level' in bs.inputs: bs.inputs['Specular IOR Level'].default_value = 0.0
tc = nt.nodes.new('ShaderNodeTexCoord'); ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = img; ti.interpolation = 'Linear'; ti.extension = 'EXTEND'
nt.links.new(tc.outputs['Generated'], ti.inputs['Vector']); nt.links.new(ti.outputs['Color'], bs.inputs['Base Color'])
ob.data.materials.append(mat)

# light: the sun from the north-west, 40 degrees up; sky light from all round
el = math.radians(40); sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 0.8*math.pi/math.sin(el); sun.angle = math.radians(1.5)
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
so.rotation_euler = (math.pi/2 - el, 0, math.radians(135))   # (pointing down and to the south-east: light from the top left)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.22

cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(nw, nh) - 1; cam.clip_end = 1e6
co_ = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co_); sc.camera = co_
co_.location = ((nw - 1)/2, (nh - 1)/2, float(H.max()) + 1000); co_.rotation_euler = (0, 0, 0)

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 2; sc.render.resolution_x = nw; sc.render.resolution_y = nh; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = out
bpy.ops.render.render(write_still=True)
