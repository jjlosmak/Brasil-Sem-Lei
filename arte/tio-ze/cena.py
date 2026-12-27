# luz, cenário, render e exportação (executado pelo carrinho.py)
sc.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences
for tipo in('OPTIX','CUDA'):
    try: pr.compute_device_type=tipo; pr.refresh_devices(); break
    except Exception as e: print(e)
for d in pr.devices: d.use=d.type!='CPU'
print('GPU',[(d.name,d.type,d.use) for d in pr.devices]); sc.cycles.device='GPU'
if modo in('glb','tudo'):
    # sombra dos cantos guardada na cor de cada ponta de face, medida um pouco para dentro da face
    from mathutils.bvhtree import BVHTree
    me=obj.data; vid=[i for i,m in enumerate(me.materials) if m.name in('vidro','lampada')]
    arv=BVHTree.FromPolygons([v.co for v in me.vertices]+[Vector(p) for p in((-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0))],[tuple(p.vertices) for p in me.polygons if p.material_index not in vid]+[tuple(len(me.vertices)+k for k in range(4))])
    raios=[]
    for i in range(20):
        z=math.sqrt(1-(i+.5)/20); t=i*2.39996; q=math.sqrt(1-z*z); raios.append(Vector((q*math.cos(t),q*math.sin(t),z)))
    cor=np.ones((len(me.loops),4),np.float32)
    for p in me.polygons:
        if p.material_index in vid: continue
        Q=p.normal.to_track_quat('Z','Y').to_matrix(); dirs=[Q@d for d in raios]; c=p.center; cache=[]
        for li in p.loop_indices:
            o=me.vertices[me.loops[li].vertex_index].co.lerp(c,.3)+p.normal*.004; s_=0
            for d in dirs:
                h=arv.ray_cast(o,d,.4)
                if h[0] is not None: s_+=1-h[3]/.4
            cor[li,:3]=.42+.58*(1-s_/len(dirs))
    at=me.color_attributes.new('AO','FLOAT_COLOR','CORNER'); at.data.foreach_set('color',cor.ravel()); me.color_attributes.active_color_index=0; me.color_attributes.render_color_index=0
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True); bpy.context.view_layer.objects.active=obj
    bpy.ops.export_scene.gltf(filepath=os.path.join(AQUI,'carrinho.glb'),use_selection=True,export_format='GLB',export_vertex_color='ACTIVE',export_apply=True,export_animations=False)
    print('GLB',os.path.getsize(os.path.join(AQUI,'carrinho.glb')))
if modo!='glb':
    def faz(c,s,m,bev=0,rot=None): return caixa(c,s,m,bev,rot,col=cenario)
    # calçada de tijolo, peça por peça
    for k in range(4): mat('tijolo%d'%k,base(('a4553f','93493a','b0624a','86443a')[k],var=.06),.85,bump=.3)
    mat('rejunte',base('5b4a42',var=.06),.95); mat('asfalto',base('3f4046',var=.12),.9,bump=.35); mat('faixa',base('e8e4da',var=.05),.7); mat('amarela',base('e3a91c',var=.05),.7); mat('guia',base('b9b2a6',var=.05),.85)
    faz((0,-2.5,-.06),(24,9.2,.06),'rejunte')
    bms={k:bmesh.new() for k in range(4)}
    for j in range(-32,10):
        for i in range(-24,24):
            x=i*.42+(j%2)*.21; y=j*.21
            if abs(x)>9 or y>2.0: continue
            bm=bms[random.randrange(4)]; r=bmesh.ops.create_cube(bm,size=1)['verts']; dz=random.uniform(-.006,.004)
            bmesh.ops.scale(bm,verts=r,vec=(.4,.19,.05)); bmesh.ops.translate(bm,verts=r,vec=(x,y,-.025+dz))
            bmesh.ops.bevel(bm,geom=list({e for w in r for e in w.link_edges}),offset=.01,segments=1,affect='EDGES')
    for k,bm in bms.items(): fim(bm,'tijolos','tijolo%d'%k,cenario)
    for i in range(-12,12): faz((i*1.0,2.18,-.05),(.985,.26,.14),'guia',.02)
    faz((0,8.5,-.16),(70,12.4,.1),'asfalto')
    for i in range(-10,10): faz((i*3.4+.6,5.2,-.105),(1.7,.13,.012),'faixa'); faz((i*3.4,11.6,-.105),(1.7,.13,.012),'faixa')
    for y in(8.2,8.45): faz((0,y,-.105),(70,.11,.012),'amarela')
    # calçadão em ondas
    n=256; yy,xx=np.mgrid[0:n,0:n]; on=((xx/64+.35*np.sin(yy/n*2*np.pi*2))%1)>.5; a=np.where(on[...,None],hexrgb('ece6da'),hexrgb('2b2b30'))*(1+rng.normal(0,.06,(n,n,1)))
    mat('ondas',a,.8); o=faz((0,20,-.05),(80,10.5,.12),'ondas')
    for u in o.data.uv_layers[0].data: u.uv*=.3
    faz((0,14.7,-.05),(80,.25,.16),'guia')
    mat('mar',base('1f5f93',var=.08),.12,bump=0); faz((0,190,-1.2),(700,330,.1),'mar'); mat('grade',base('cfc6b4',var=.04),.7)
    for z in(.55,1.0): faz((0,25,z),(80,.12,.1),'grade',.02)
    for i in range(-14,15): faz((i*2.7,25,.5),(.2,.2,1.15),'grade',.02)
    # coqueiros
    mat('tronco',base('80583a',var=.1),.9,bump=.4); mat('palha',base('4d9a34',var=.12),.7)
    for tx,ty,al in((-6.5,18,8),(1.2,19.5,7),(9.5,18.5,8),(-16,19,8),(18,20,7)):
        for k in range(al): faz((tx+.03*k*k*(1 if tx<0 else -1)*.5,ty,k*.62+.31),(.42-.018*k,.42-.018*k,.64),'tronco',.05,(0,0,k*9),)
        cx=tx+.03*al*al*(1 if tx<0 else -1)*.5; cz=al*.62
        for k in range(9):
            t=k/9*2*math.pi+tx; ant_=Vector((cx,ty,cz))
            for q,(l,ca) in enumerate(((.7,.35),(.8,-.1),(.8,-.65),(.6,-1.3))):
                d=Vector((math.cos(t)*math.cos(ca),math.sin(t)*math.cos(ca),math.sin(ca)))*l; b=ant_+d; Rm=d.to_track_quat('Y','Z').to_matrix(); caixa((ant_+b)/2,(.52-.1*q,l*1.08,.07),'palha',.02,Rm,col=cenario); ant_=b
        for k in range(4): faz((cx+.2*math.cos(k*1.6),ty+.2*math.sin(k*1.6),cz-.15),(.2,.2,.22),'tronco',.05)
    # prédios do outro lado da baía
    for k,h in enumerate(('c9b79c','a9b9c6','d8c8b0')):
        a=base(h,64,.02,0)
        for i in range(0,64,8):
            for j in range(0,64,8): a[i+2:i+6,j+1:j+7]=hexrgb('ffe2a0') if rng.random()>.82 else hexrgb('5f7d94')*(1+rng.normal(0,.1))
        mat('predio%d'%k,a,.6,bump=0)
    for i in range(26):
        h=random.uniform(16,62); w=random.uniform(9,16); o=faz((-150+i*12+random.uniform(-3,3),random.uniform(150,215),h/2-1),(w,w,h),'predio%d'%(i%3))
        for u in o.data.uv_layers[0].data: u.uv*=.055*2
    for u in o.data.uv_layers[0].data: pass
    # céu com sol baixo, na mesma direção da luz do jogo
    sd=Vector((-.5,-.83,.2)).normalized(); w=bpy.data.worlds.new('ceu'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']
    s=nt.nodes.new('ShaderNodeTexSky'); s.sky_type='NISHITA'; s.sun_disc=False; s.sun_elevation=math.radians(16); s.sun_rotation=math.atan2(sd.x,sd.y); s.dust_density=1.6; s.air_density=1.2; nt.links.new(s.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.2
    g=nt.nodes.new('ShaderNodeTexGradient'); tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs['Z'],cr.inputs[0])
    e=cr.color_ramp.elements; e[0].position=0; e[0].color=(1,.72,.45,1); e[1].position=.5; e[1].color=(.05,.2,.6,1); x=e.new(.09); x.color=(.95,.76,.6,1); x=e.new(.24); x.color=(.2,.47,.86,1)
    b2=nt.nodes.new('ShaderNodeBackground'); nt.links.new(cr.outputs[0],b2.inputs[0]); b2.inputs[1].default_value=1.15; lp=nt.nodes.new('ShaderNodeLightPath'); mx=nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); nt.links.new(bg.outputs[0],mx.inputs[1]); nt.links.new(b2.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],nt.nodes['World Output'].inputs[0])
    l=bpy.data.lights.new('sol','SUN'); l.energy=5; l.color=(1,.7,.42); l.angle=math.radians(1.2); lo=bpy.data.objects.new('sol',l); sc.collection.objects.link(lo); lo.rotation_euler=sd.to_track_quat('Z','Y').to_euler()
    cam=bpy.data.cameras.new('cam'); co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
    pos,alvo=Vector((CAM[0])),Vector((CAM[1])); co.location=pos; co.rotation_euler=(alvo-pos).to_track_quat('-Z','Y').to_euler(); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(CAM[2]); cam.clip_end=900
    cam.dof.use_dof=True; cam.dof.focus_distance=(Vector((-.35,.3,1.5))-pos).length; cam.dof.aperture_fstop=1.6 if modo!='x' else 8
    al=bpy.data.lights.new('toldo','POINT'); al.energy=28; al.color=(1,.72,.4); al.shadow_soft_size=.3; ao=bpy.data.objects.new('toldo',al); ao.location=(-.3,-.35,2.35); sc.collection.objects.link(ao)
    f=modo=='teste'; sc.render.resolution_x,sc.render.resolution_y=(1120,700) if f else (1920,1200); sc.cycles.samples=48 if f else 320; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
    sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.05
    sc.render.filepath=os.path.join(AQUI,'blender-teste.png' if f else 'blender-final.png'); bpy.ops.render.render(write_still=True)
    if not f: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQUI,'carrinho.blend'))
