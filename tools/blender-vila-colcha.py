"""Use: blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/blender-vila-colcha.py -- DIR."""
import math
import sys
from pathlib import Path
import bpy

out = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
out.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def linear(v):
    v /= 255
    return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4

palette = [
    (88, 120, 135), (104, 137, 144), (121, 153, 152),
    (164, 161, 130), (103, 128, 145), (137, 158, 156)
]
layout = [
    [0, 1, 2, 4, 1, 2], [2, 4, 0, 3, 2, 0], [1, 2, 5, 1, 0, 2],
    [4, 0, 2, 1, 5, 4], [2, 1, 3, 2, 4, 1], [1, 4, 2, 0, 1, 2],
    [0, 2, 1, 5, 2, 0], [2, 5, 0, 2, 1, 4]
]
N = 128
image = bpy.data.images.new('Vila • retalhos de algodão', N, N, alpha=False)
# Use sRGB pixel values (byte-image), stitched seams and restrained differences per fabric.
pixels = []
for y in range(N):
    for x in range(N):
        i, j = x * 6 // N, y // 16
        u, v = (x * 6) % N, y % 16
        dye = layout[j][i]
        rgb = palette[dye]
        shade = 0
        if u < 6 or v == 0:
            shade = -19
        elif u < 12 or v == 1:
            shade = 7 if (x if v == 1 else y) % 4 < 2 else -3
        elif dye == 5:
            shade = 4 if (x + 2*y) % 13 < 2 else 0
        elif dye == 3:
            shade = -5 if x % 6 == 0 or y % 7 == 0 else 0
        elif (x + 3*y) % 17 == 0:
            shade = 3
        pixels.extend([max(0,min(255,t+shade))/255 for t in rgb] + [1])
image.pixels.foreach_set(pixels)
image.filepath_raw = str(out / 'vila-colcha.png')
image.file_format = 'PNG'
image.save()
image.pack()

def material(name, rgb, texture=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*map(linear, rgb), 1)
    shader.inputs['Roughness'].default_value = .89
    if texture:
        tex = m.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image, tex.interpolation = texture, 'Closest'
        m.node_tree.links.new(tex.outputs['Color'], shader.inputs['Base Color'])
    return m

def box(name, dims, loc, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    # Full quilt tile on top, independent of the stock cube UV cross.
    uv = o.data.uv_layers.active.data
    for face in o.data.polygons:
        for i in face.loop_indices:
            p = o.data.vertices[o.data.loops[i].vertex_index].co
            uv[i].uv = (p.x / dims[0] + .5, p.y / dims[1] + .5)
    return o

box('Estrado existente (referência de escala)', (1.42, 2.07, .40), (0,0,.35), material('Madeira lisa', (130,87,54)))
box('Colcha • piloto', (1.38, 2.05, .15), (0,0,.625), material('Algodão de retalhos', palette[0], image))
box('Travesseiro liso (controle)', (.93, .39, .12), (0,.795,.76), material('Algodão cru', (240,231,208)))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.shading.color_type = 'TEXTURE'
bpy.ops.wm.save_as_mainfile(filepath=str(out / 'vila-colcha.blend'))
