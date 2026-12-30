# Versão leve do Lucas de regata para o jogo: reduz as peças, pinta tudo num atlas só e guarda os movimentos.
# blender -b --factory-startup -P arte/amostra-regata/modelo.py -- andar exportar     (roda dentro do andar.py; grava assets/modelos/lucas-regata.js)
import json,base64,time
ESC=1.2   # o boneco do jogo é mais alto que a amostra
LADO=2048
# triângulos por material em cada parte; o que não está aqui fica como na amostra
ALVO={('tronco','camisa'):3600,('cabeca','fio'):5200,('bermuda_e','jeans_frente'):1700,('bermuda_d','jeans_frente'):1700,('tronco','prata'):1600,('bermuda_barra_e','fiapo'):900,('bermuda_barra_d','fiapo'):900,
 ('mao_d','pele'):1300,('mao_e','pele'):1300,('cabeca','pele'):1500,('pe_d','pele'):1100,('pe_e','pele'):1100,('tronco','verde'):1100,('tronco','pele'):2600,('pulseira','verde'):240,('pulseira','amarelo'):160,('pulseira','azul'):160,
 **{('pe'+s,c):420 for s in('_d','_e') for c in('verde','amarelo','azul')},**{('pe'+s,'unha'):150 for s in('_d','_e')}}
t0=time.time(); conta={}
chave=lambda o:(o['parte'],o.data.materials[0].name)
for o in corpo: o.data.calc_loop_triangles(); conta[chave(o)]=conta.get(chave(o),0)+len(o.data.loop_triangles)
for o in corpo:
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5)
    # a pele que a regata cobre não aparece
    if chave(o)==('tronco','pele'): bmesh.ops.delete(bm,geom=[f for f in bm.faces if (lambda c:c.z<1.0 or (c.z<1.25 and gola(c)>.7 and cava(c)>.9))(f.calc_center_median())],context='FACES')
    bm.to_mesh(o.data); bm.free(); o.modifiers.clear()
    q=ALVO.get(chave(o),1e9)/conta[chave(o)]
    if q<1: m=o.modifiers.new('d','DECIMATE'); m.ratio=q; m.use_collapse_triangulate=True
dg=bpy.context.evaluated_depsgraph_get(); leves=[]
for o in corpo:
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n=bpy.data.objects.new('l',me); sc.collection.objects.link(n)
    a=me.attributes.new('peca','INT','FACE'); a.data.foreach_set('value',[NOMES_.setdefault(o['parte'],len(NOMES_)) for _ in me.polygons] if 'NOMES_' in globals() else (globals().__setitem__('NOMES_',{o['parte']:0}) or [0]*len(me.polygons)))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(42)); leves.append(n)
for o in list(sc.objects):
    if o not in leves: bpy.data.objects.remove(o)
bpy.ops.object.select_all(action='DESELECT')
for o in leves: o.select_set(True)
bpy.context.view_layer.objects.active=leves[0]; bpy.ops.object.join(); L_=bpy.context.view_layer.objects.active; me=L_.data
nome_=[k for k,_ in sorted(NOMES_.items(),key=lambda x:x[1])]
# ---------- atlas ----------
me.uv_layers.new(name='atlas'); me.uv_layers['atlas'].active=True
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=0,area_weight=0,scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
uv=me.uv_layers['atlas'].data; mats_=[m.name if m else '' for m in me.materials]
for p in me.polygons:   # rosto, escudo e tatuagem ganham mais espaço
    q=nome_[me.attributes['peca'].data[p.index].value]; m=mats_[p.material_index]; k=2.2 if m in('olho','escudo','bandeira') else 1.5 if q=='cabeca' and m!='fio' or m=='pele_tatu' else 1.0
    if k!=1:
        for l in p.loop_indices: uv[l].uv*=k
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=.0016,shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
print('ALTURA uv',round(time.time()-t0,1))
im=bpy.data.images.new('cor',LADO,LADO); ia=bpy.data.images.new('ao',LADO,LADO,float_buffer=False)
def alvo_img(img):
    for m in set(x for x in me.materials if x):
        N=m.node_tree.nodes; n=N.get('alvo') or N.new('ShaderNodeTexImage'); n.name='alvo'; n.image=img; N.active=n
uvv=me.uv_layers[0].name
for m in set(x for x in me.materials if x):
    N,K=m.node_tree.nodes,m.node_tree.links; b=N['Principled BSDF']; e=N.new('ShaderNodeEmission'); s=b.inputs['Base Color']
    if m.name=='escudo': 
        for n in N:
            if n.type=='MIX': n.inputs[6].default_value=srgb('f0b800')
    if s.is_linked: K.new(s.links[0].from_socket,e.inputs[0])
    else: e.inputs[0].default_value=s.default_value
    for t in[n for n in N if n.type=='TEX_IMAGE']:
        if not t.inputs[0].is_linked: u=N.new('ShaderNodeUVMap'); u.uv_map=uvv; K.new(u.outputs[0],t.inputs[0])
    K.new(e.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs['Surface'])
sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=0; sc.render.bake.margin=6; sc.cycles.use_denoising=False
L_.select_set(True); bpy.context.view_layer.objects.active=L_
alvo_img(im); sc.cycles.samples=4; bpy.ops.object.bake(type='EMIT')
# as peças do rosto se mexem: saem de perto umas das outras para não guardar sombra parada
solta={}
for p in me.polygons:
    k=me.attributes['peca'].data[p.index].value
    if nome_[k].startswith('f_'):
        for v in p.vertices: solta[v]=5+p.material_index+k*20
for v,d in solta.items(): me.vertices[v].co.z+=d
alvo_img(ia); sc.cycles.samples=48; sc.world.light_settings.distance=.14; bpy.ops.object.bake(type='AO')
for v,d in solta.items(): me.vertices[v].co.z-=d
a=np.empty(LADO*LADO*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(-1,4); b=np.empty(LADO*LADO*4,np.float32); ia.pixels.foreach_get(b); b=b.reshape(-1,4)[:,:1]
a[:,:3]*=.62+.38*np.clip(b,0,1); a[:,3]=1; fim_=bpy.data.images.new('atlas',LADO,LADO); fim_.pixels.foreach_set(a.ravel()); arq=os.path.join(S,'atlas-lucas.jpg'); fim_.filepath_raw=arq; fim_.file_format='JPEG'; sc.render.image_settings.quality=90; fim_.save(quality=90)
print('ALTURA atlas',round(time.time()-t0,1),os.path.getsize(arq))
# ---------- malha ----------
ROSTO=[(q+s,(l*x,z)) for s,l in(('_d',-1),('_e',1)) for q,x,z in(('sobr',.088,1.508),('iris',.0728,1.4575),('pupila',.0728,1.4617),('palp',.0835,1.502),('cilio',.0835,1.5005),('baixo',.083,1.424))]
idx={n:i for i,(n,*_) in enumerate(OSSOS)}; idx.update({'f_'+n:len(OSSOS)+i for i,(n,_) in enumerate(ROSTO)}); jogo=lambda v:(-v[0],v[2],v[1])
pesov={}   # (peça, vértice) -> ossos e pesos
me.calc_loop_triangles(); nor=me.corner_normals; uv=me.uv_layers['atlas'].data; linhas=[]
for t in me.loop_triangles:
    q=nome_[me.attributes['peca'].data[t.polygon_index].value]
    for l,vi in zip(t.loops,t.vertices):
        k=(q,vi)
        if k not in pesov:
            w=sorted(pesos(q,me.vertices[vi].co).items(),key=lambda x:-x[1])[:4]; tt=sum(x[1] for x in w); w=[(idx[n],round(x/tt*255)) for n,x in w]; w[0]=(w[0][0],255-sum(x[1] for x in w[1:])); pesov[k]=w+[(0,0)]*(4-len(w))
        w=pesov[k]; c=jogo(me.vertices[vi].co); n=jogo(nor[l].vector); u=uv[l].uv
        linhas.append([round(x*ESC*1e4) for x in c]+[round(x*127) for x in n]+[round(min(1,max(0,u[0]))*65535),round(min(1,max(0,u[1]))*65535)]+[x[0] for x in w]+[x[1] for x in w])
u,inv=np.unique(np.array(linhas,np.int64),axis=0,return_inverse=True); inv=inv.ravel(); n=len(u); assert n<65536 and abs(u[:,:3]).max()<32768
dados=bytearray(); onde={}
def guarda(nome,arr):
    while len(dados)%4: dados.append(0)
    onde[nome]=[len(dados),arr.size]; dados.extend(arr.tobytes())
guarda('pos',u[:,:3].astype('<i2')); guarda('nor',u[:,3:6].astype('i1')); guarda('uv',u[:,6:8].astype('<u2')); guarda('osso',u[:,8:12].astype('u1')); guarda('peso',u[:,12:16].astype('u1')); guarda('idx',inv.astype('<u2'))
print('TRIANGULOS',len(inv)//3,'vertices',n)
# ---------- movimentos ----------
# velocidade no jogo (m/s), tipo, passada da amostra (m), parte do ciclo com o pé no chão, calcanhar na saída, altura do pé
MOV=[('livre',.9,'andar',.76,.62,44,.050),('livre',1.8,'andar',.94,.56,46,.060),('livre',3.0,'correr',1.30,.38,46,0),('livre',4.6,'correr',1.80,.29,54,0),('livre',7.8,'correr',2.45,.215,58,0),
     ('arma',.9,'arma',.66,.64,36,.045),('arma',2.8,'arma',1.00,.52,42,.060)]
VOO0=VOO; QN=24; clipes=[]; ordem=[n for n,*_ in OSSOS]
for grupo_,vel,tipo_,PASSO,APOIO,SAIDA,NOAR in MOV:
    NQ=QN; CORRE=tipo_=='correr'; ARMA=tipo_=='arma'; VOO=[(APOIO+(q-.32)/.68*(1-APOIO),*r_) for q,*r_ in VOO0]; alt=0.
    for i in range(QN): pose(i,0)
    while max(pose(f,alt)[1] for f in range(NQ))>.992: alt-=.002
    qs=[]; bac=[]; ant={}
    for f in range(NQ):
        D,_=pose(f,alt)
        for o_ in ordem:
            q=D[o_].to_quaternion(); q=(q.x,q.y,q.z,q.w); q=(-q[0],q[2],q[1],q[3])
            if o_ in ant and sum(x*y for x,y in zip(q,ant[o_]))<0: q=tuple(-x for x in q)
            ant[o_]=q; qs.append(q)
        bac.append([x*ESC for x in jogo(D['bacia']@J['bacia'])])
    clipes.append(dict(grupo=grupo_,vel=vel,passada=round(PASSO*ESC,4),apoio=APOIO)); guarda('q%d'%(len(clipes)-1),(np.array(qs)*32767).round().astype('<i2')); guarda('b%d'%(len(clipes)-1),(np.array(bac)*1e4).round().astype('<i2'))
    print('ALTURA',grupo_,vel,round(alt,3))
o_=jogo(FM@V((0,YF,0))); up_=jogo(FM.to_3x3()@V((0,0,1)))
js=dict(rosto=dict(origem=[round(x*ESC,5) for x in o_],alto=[round(x,5) for x in up_],escala=ESC,ossos=[[n,-x,z] for n,(x,z) in ROSTO]),ossos=[[n,idx.get(p,-1),[round(x*ESC,5) for x in jogo(pt(a_))]] for n,a_,b_,p in OSSOS],onde=onde,quadros=QN,clipes=clipes,atlas='data:image/jpeg;base64,'+base64.b64encode(open(arq,'rb').read()).decode(),dados=base64.b64encode(bytes(dados)).decode())
saida_=os.path.normpath(os.path.join(AQUI,'../../assets/modelos/lucas-regata.js'))
open(saida_,'w',encoding='utf8',newline='\n').write("'use strict';\n// Gerado por arte/amostra-regata/exportar.py no Blender. Não edite à mão.\nconst MODELO_LUCAS_REGATA="+json.dumps(js,separators=(',',':'))+';\n')
print('ALTURA fim',round(time.time()-t0,1),'JS',os.path.getsize(saida_))
