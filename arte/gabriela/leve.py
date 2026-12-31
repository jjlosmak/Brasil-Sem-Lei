# blender -b --factory-startup -P leve.py -- malha|cor|normal|juntar   (gabriela-nova.glb -> gabriela-leve.glb)
import bpy,sys,math
D='G:/bsl-blender/comparacao/gabriela/'; q=sys.argv[-1]; S=2048; ALVO=30000; vl=bpy.context.view_layer
for ob in list(bpy.data.objects): bpy.data.objects.remove(ob)
def base(m): 
    t=m.node_tree; b=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0]; return t,b.inputs['Base Color'].links[0].from_socket
if q!='juntar':
    bpy.ops.import_scene.gltf(filepath='G:/bsl-blender/gabriela-nova.glb'); M=[x for x in bpy.data.objects if x.type=='MESH']; bpy.ops.object.select_all(action='DESELECT')
    for x in M: x.select_set(True)
    vl.objects.active=M[0]
    if len(M)>1: bpy.ops.object.join()
    A=M[0]
if q=='malha':
    n0=len(A.data.polygons); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-6); bpy.ops.object.mode_set(mode='OBJECT')
    m=A.modifiers.new('d','DECIMATE'); m.ratio=ALVO/len(A.data.polygons); m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.002,rotate_method='AXIS_ALIGNED'); bpy.ops.uv.pack_islands(margin=.002); bpy.ops.object.mode_set(mode='OBJECT')
    A.name='Leve'; bpy.data.libraries.write(D+'leve-malha.blend',{A},fake_user=True); print('MALHA',n0,'->',len(A.data.polygons)); sys.exit()
with bpy.data.libraries.load(D+'leve-malha.blend') as (f,t): t.objects=['Leve']
L=t.objects[0]; bpy.context.scene.collection.objects.link(L)
M=bpy.data.materials.new('Gabriela'); M.use_nodes=True; L.data.materials.clear(); L.data.materials.append(M); N=M.node_tree.nodes; K=M.node_tree.links
if q=='juntar':
    b=[n for n in N if n.type=='BSDF_PRINCIPLED'][0]; b.inputs['Roughness'].default_value=.8; b.inputs['Metallic'].default_value=0
    c=N.new('ShaderNodeTexImage'); c.image=bpy.data.images.load(D+'leve-cor.png'); K.new(c.outputs[0],b.inputs['Base Color'])
    n=N.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(D+'leve-normal.png'); n.image.colorspace_settings.name='Non-Color'; m=N.new('ShaderNodeNormalMap'); K.new(n.outputs[0],m.inputs['Color']); K.new(m.outputs[0],b.inputs['Normal'])
    bpy.ops.export_scene.gltf(filepath=D+'gabriela-leve.glb',export_format='GLB',export_image_format='JPEG',export_jpeg_quality=92); print('PRONTO'); sys.exit()
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=4; s.cycles.use_denoising=False
im=bpy.data.images.new('leve-'+q,S,S,alpha=False)
if q!='cor': im.colorspace_settings.name='Non-Color'
t=N.new('ShaderNodeTexImage'); t.image=im; N.active=t
if q=='cor':
    for ma in A.data.materials:
        a,x=base(ma); o=[n for n in a.nodes if n.type=='OUTPUT_MATERIAL'][0]; e=a.nodes.new('ShaderNodeEmission'); a.links.new(x,e.inputs[0]); a.links.new(e.outputs[0],o.inputs[0])
bpy.ops.object.select_all(action='DESELECT'); A.select_set(True); L.select_set(True); vl.objects.active=L
bpy.ops.object.bake(type='EMIT' if q=='cor' else 'NORMAL',use_selected_to_active=True,cage_extrusion=.0025,max_ray_distance=.006,margin=8)
im.filepath_raw=D+'leve-'+q+'.png'; im.file_format='PNG'; im.save(); print('ASSADO',q)
