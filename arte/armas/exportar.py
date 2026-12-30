# roda dentro de modelo.py: pinta as 24 armas num atlas só (cor, uso nas quinas e sombra) e grava assets/modelos/armas.js
import time
t0=time.time(); LADO=2048
bpy.ops.object.select_all(action='DESELECT')
for i,(tipo,v_,end,o) in enumerate(ARMAS):
    a=o.data.attributes.new('arma','INT','FACE'); a.data.foreach_set('value',[i]*len(o.data.polygons)); o.data.transform(Matrix.Translation((i*3,0,0))); o.select_set(True)
bpy.context.view_layer.objects.active=ARMAS[0][3]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; me=o.data
while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
me.uv_layers.new(name='atlas'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0,area_weight=0,scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
n_=len(me.polygons); qa=[0]*n_; me.attributes['arma'].data.foreach_get('value',qa); uv=me.uv_layers['atlas'].data
for p in me.polygons:   # armas pequenas ficam mais perto da câmera: mais espaço
    k={3:1.7,2:1.5,7:1.4,5:1.15}.get(ARMAS[qa[p.index]][0],1)
    if k!=1:
        for l in p.loop_indices: uv[l].uv*=k
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=.0011,shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
uv=qual=None   # o Blender muda os dados de lugar ao trocar de modo: buscar de novo depois
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.use_denoising=False; r.bake.margin=4; sc.view_settings.view_transform='Standard'
try: pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; c.device='GPU'
except Exception as e: print('sem placa',e)
print('UV',round(time.time()-t0,1),flush=True); w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=.07
def assa(nome,tipo_,n):
    im=bpy.data.images.new(nome,LADO,LADO)
    for m in {x for x in me.materials if x}:
        N=m.node_tree.nodes; t=N.get('alvo') or N.new('ShaderNodeTexImage'); t.name='alvo'; t.image=im; N.active=t
    c.samples=n; bpy.ops.object.bake(type=tipo_); a=np.empty(LADO*LADO*4,np.float32); im.pixels.foreach_get(a); return a.reshape(-1,4)
for m in {x for x in me.materials if x}:
    N,K=m.node_tree.nodes,m.node_tree.links; b=N['Principled BSDF']; e=N.new('ShaderNodeEmission'); s=b.inputs['Base Color']
    if s.is_linked: K.new(s.links[0].from_socket,e.inputs[0])
    else: e.inputs[0].default_value=s.default_value
    K.new(e.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs['Surface'])
cor=assa('cor','EMIT',16); som=assa('ao','AO',64)[:,:1]
cor[:,:3]*=.45+.55*np.clip(som,0,1); cor[:,3]=1; f=bpy.data.images.new('atlas',LADO,LADO); f.pixels.foreach_set(cor.ravel()); arq=os.path.join(S,'atlas.jpg'); f.filepath_raw=arq; f.file_format='JPEG'; f.save(quality=88); print('ATLAS',os.path.getsize(arq),round(time.time()-t0,1))
uv=me.uv_layers['atlas'].data; qual=me.attributes['arma'].data; me.calc_loop_triangles(); nor=me.corner_normals; pin=me.attributes['pinta'].data; L={}
for t in me.loop_triangles:
    k=(qual[t.polygon_index].value,pin[t.polygon_index].value); X=k[0]*3
    for l,vi in zip(t.loops,t.vertices):   # Blender (x,y,z) -> mão do jogo (-x,y,-z)
        q=me.vertices[vi].co; n=nor[l].vector; u=uv[l].uv; L.setdefault(k,[]).append([round(-(q.x-X)*2e4),round(q.y*2e4),round(-q.z*2e4),round(-n.x*127),round(n.y*127),round(-n.z*127),round(min(1,max(0,u[0]))*65535),round(min(1,max(0,u[1]))*65535)])
dados=bytearray(); saida_={}
def guarda(a):
    while len(dados)%4: dados.append(0)
    i=len(dados); dados.extend(a.tobytes()); return [i,int(a.size)]
tot=0
for (i,p_),li in sorted(L.items()):
    u,inv=np.unique(np.array(li,np.int64),axis=0,return_inverse=True); assert abs(u[:,:3]).max()<32768; tot+=len(li)//3; tipo,v_,end,_=ARMAS[i]
    saida_.setdefault(f'{tipo}_{v_}',{})['pinta' if p_ else 'fixa']=dict(pos=guarda(u[:,:3].astype('<i2')),nor=guarda(u[:,3:6].astype('i1')),uv=guarda(u[:,6:8].astype('<u2')),idx=guarda(inv.ravel().astype('<u2')))
js=dict(armas=saida_,atlas='data:image/jpeg;base64,'+base64.b64encode(open(arq,'rb').read()).decode(),dados=base64.b64encode(bytes(dados)).decode()); fim=os.path.normpath(os.path.join(AQUI,'../../assets/modelos/armas.js'))
open(fim,'w',encoding='utf8',newline='\n').write("'use strict';\n// Gerado por arte/armas/exportar.py no Blender. Não edite à mão.\nconst MODELO_ARMAS="+json.dumps(js,separators=(',',':'))+';\n'); print('EXPORTOU',len(saida_),'triangulos',tot,'JS',os.path.getsize(fim),round(time.time()-t0,1))
