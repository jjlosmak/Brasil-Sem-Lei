# Texturas, peças e exportação usadas por todos os modelos feitos por script no Blender 4.5.
import bpy, bmesh, math, sys, os, random, base64, json
import numpy as np
from mathutils import Vector, Matrix
random.seed(7); rng=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
modelo=bpy.data.collections.new('Modelo'); cenario=bpy.data.collections.new('Cenario')
sc.collection.children.link(modelo); sc.collection.children.link(cenario)
CAM=((-2.75,-4.75,1.75),(.0,.1,1.42),40)
PXM=32  # pixels por metro: o mesmo grão grosso do jogo

# ---------- texturas em pixel ----------
def hexrgb(h): return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def lin(c): c=np.asarray(c); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def base(h,n=64,var=.05,blot=.04):
    a=np.ones((n,n,3))*hexrgb(h); a*=(1+rng.normal(0,var,(n,n,1)))
    b=rng.normal(0,1,(n//8,n//8)).repeat(8,0).repeat(8,1); return a*(1+blot*b[...,None])
def riscos(a,h,q,cmp=(1,5),vert=False):
    n=a.shape[0]
    for _ in range(q):
        x,y,l=rng.integers(n),rng.integers(n),rng.integers(*cmp)
        for k in range(l): a[(y+k*vert)%n,(x+k*(not vert))%n]=hexrgb(h)*(1+rng.normal(0,.08))
    return a
def tex(nome,a):
    n=a.shape[0]; im=bpy.data.images.new(nome,a.shape[1],n); px=np.ones((n,a.shape[1],4),np.float32); px[...,:3]=np.clip(a,0,1)
    im.pixels.foreach_set(px.ravel()); im.pack(); return im
MATS={}
def mat(nome,a,rough=.7,metal=0,bump=.12,emis=0,trans=0,alpha=1,sss=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=tex(nome,a); t.interpolation='Closest'
    nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if bump:
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.01
        nt.links.new(t.outputs['Color'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    if emis: nt.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emis
    if trans: b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=1.1
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.03,.012,.006)
    MATS[nome]=m; return m
v=base('c2281f',var=.035); v=riscos(v,'8f1a14',50); v=riscos(v,'e2574a',26); v=riscos(v,'7a4a30',10,(1,3)); mat('vermelho',v,.38)
v=base('f0e4c8',var=.025); v=riscos(v,'d8c69f',60); v=riscos(v,'a9885c',9,(1,3)); mat('creme',v,.42)
v=base('b9bec2',var=.02,blot=.015); v=v*(1+.05*rng.normal(0,1,(64,1,1))); v=riscos(v,'dfe4e8',40,(3,12)); mat('inox',v,.28,1,.05)
v=base('8d9296',var=.05); mat('ferro',v,.45,.9,.1)
w=base('9a6536',var=.05); w[::8]*=.55
for i in range(0,64,8): w[i:i+8]*=1+rng.normal(0,.09); w[i:i+8,rng.integers(64)]*=.6
w=riscos(w,'6d4320',70,(3,10)); mat('madeira',w,.65,bump=.25)
for nome,h in(('lona_v','cf3127'),('lona_a','f4bf2a')):
    v=base(h,var=.03,blot=.03); v[::2,::2]*=.93; v=riscos(v,'ffffff',5,(1,2)); mat(nome,v,.85,bump=.2)
mat('borracha',base('26262a',var=.12),.85); mat('preto',base('1c1c1f',var=.1),.6)
v=base('d9934a',var=.05); v[rng.random((64,64))>.9]=hexrgb('efc182'); v[rng.random((64,64))>.94]=hexrgb('b46f2f'); mat('pao',v,.6,sss=.1)
mat('miolo',base('f6e2b4',var=.04),.8)
v=base('a83c22',var=.06); v=riscos(v,'6f2012',60,(2,4)); mat('salsicha',v,.25)
v=base('b8301a',var=.09); v[rng.random((64,64))>.9]=hexrgb('e07b35'); v[rng.random((64,64))>.95]=hexrgb('5f9a35'); mat('molho',v,.18)
mat('ketchup',base('d01a14',var=.03),.3); mat('mostarda',base('f5b912',var=.03),.3); mat('maionese',base('f7f0da',var=.02),.35)
v=base('4f9a35',var=.12); mat('alface',v,.55); mat('batata',base('f3c94e',var=.12),.6); mat('milho',base('ffd23c',var=.1),.4)
mat('pele',base('b98058',var=.025,blot=.02),.55,sss=.12,bump=.05); mat('pele_esc',base('9a6343',var=.03),.6)
v=base('f4f1ea',var=.02); v[:,::8]*=.95; mat('camisa',v,.85); 
v=base('b32a22',var=.03); v[::4,::4]*=.85; mat('avental',v,.8)
mat('jeans',base('2f4562',var=.09),.85); v=base('8b8782',var=.12); v=riscos(v,'c5c0b8',150,(1,4),True); v=riscos(v,'5f5b57',90,(1,4),True); mat('cabelo',v,.8,bump=.4)
mat('bone',base('cf2c26',var=.05),.75); mat('sapato',base('33261f',var=.08),.55); mat('branco',base('fbfaf6',var=.01),.3); mat('iris',base('3b2213',var=.05),.15); mat('labio',base('8e4336',var=.04),.45)
mat('azul',riscos(base('2467b3',var=.04),'174a86',40),.35); mat('isopor',base('eef1f2',var=.03),.75); mat('plast_v',base('c9281e',var=.04),.35); mat('plast_am',base('f3b71d',var=.03),.35)
mat('vidro',base('eaf6f6',64,0,0),.03,trans=1,bump=0); mat('lampada',base('ffd58a',64,0,0),.4,emis=9,bump=0)
mat('refri',base('6b1f12',var=.05),.12); mat('verde',base('2e8b45',var=.05),.3); mat('lousa',base('23302c',var=.06),.85); mat('papel',base('f5f2ea',var=.02),.8)
mat('giz',base('f3efdf',var=.05),.95)

# ---------- peças ----------
PECAS=[]
def fim(bm,nome,m,col=modelo,uv=True):
    me=bpy.data.meshes.new(nome); lay=bm.loops.layers.uv.new('UVMap'); bm.normal_update()
    ox,oy=random.random()*2,random.random()*2
    if uv:
        for f in bm.faces:
            n=f.normal; a=max(range(3),key=lambda i:abs(n[i]))
            for l in f.loops:
                c=l.vert.co; p=((c.y,c.z),(c.x,c.z),(c.x,c.y))[a]; l[lay].uv=((p[0]+ox)*PXM/64,(p[1]+oy)*PXM/64)
    bm.to_mesh(me); bm.free(); me.materials.append(MATS[m]); o=bpy.data.objects.new(nome,me); col.objects.link(o)
    if col is modelo: PECAS.append(o)
    return o
def caixa(c,s,m,bev=.012,rot=None,seg=1,col=modelo,afina=None):
    """c centro, s tamanho, rot = Matrix 3x3 ou ângulos em graus; afina=(fx,fy) escala do topo"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for w in bm.verts:
        if afina and w.co.z>0: w.co.x*=afina[0]; w.co.y*=afina[1]
        w.co=Vector((w.co.x*s[0],w.co.y*s[1],w.co.z*s[2]))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(s)*.4),segments=seg,affect='EDGES',profile=.5)
    R=Matrix.Identity(3) if rot is None else rot if isinstance(rot,Matrix) else Matrix.Rotation(math.radians(rot[2]),3,'Z')@Matrix.Rotation(math.radians(rot[1]),3,'Y')@Matrix.Rotation(math.radians(rot[0]),3,'X')
    # UV antes de girar, para o pixel acompanhar a peça
    o=fim(bm,m,m,col)
    for w in o.data.vertices: w.co=R@w.co+Vector(c)
    return o
def barra(a,b,e,m,bev=.008,e2=None):
    a,b=Vector(a),Vector(b); d=b-a; R=d.to_track_quat('Z','X').to_matrix(); return caixa((a+b)/2,(e,e2 or e,d.length),m,bev,R)
def prisma(c,r,h,n,m,eixo='Z',bev=.008,r2=None,ang=0):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)],offset=bev,segments=1,affect='EDGES')
    o=fim(bm,m,m); R=Matrix.Rotation(math.pi/2,3,eixo=='Y' and 'X' or 'Y') if eixo!='Z' else Matrix.Rotation(ang,3,'Z')
    for w in o.data.vertices: w.co=R@w.co+Vector(c)
    return o
def anel(c,r1,r2,h,n,m):   # pneu, eixo Y
    bm=bmesh.new(); L=[]
    for i in range(n):
        t=2*math.pi*(i+.5)/n; L.append([bm.verts.new((r*math.cos(t),y,r*math.sin(t))) for r,y in((r1,-h/2),(r2-.015,-h/2),(r2,-h/4),(r2,h/4),(r2-.015,h/2),(r1,h/2))])
    for i in range(n):
        A,B=L[i],L[(i+1)%n]
        for k in range(6): bm.faces.new((A[k],B[k],B[(k+1)%6],A[(k+1)%6]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); o=fim(bm,m,m)
    for w in o.data.vertices: w.co+=Vector(c)
FONTE={'H':'10001 10001 10001 11111 10001 10001 10001','O':'01110 10001 10001 10001 10001 10001 01110','T':'11111 00100 00100 00100 00100 00100 00100','D':'11110 10001 10001 10001 10001 10001 11110','G':'01110 10001 10000 10111 10001 10001 01110','I':'11111 00100 00100 00100 00100 00100 11111','Z':'11111 00001 00010 00100 01000 10000 11111','E':'11111 10000 10000 11110 10000 10000 11111','C':'01110 10001 10000 10000 10000 10001 01110','M':'10001 11011 10101 10101 10001 10001 10001','P':'11110 10001 10001 11110 10000 10000 10000','L':'10000 10000 10000 10000 10000 10000 11111','R':'11110 10001 10001 11110 10100 10010 10001','$':'00100 01111 10100 01110 00101 11110 00100','5':'11111 10000 11110 00001 00001 10001 01110','S':'01111 10000 10000 01110 00001 00001 11110','A':'01110 10001 10001 11111 10001 10001 10001','U':'10001 10001 10001 10001 10001 10001 01110','K':'10001 10010 10100 11000 10100 10010 10001','N':'10001 11001 10101 10011 10001 10001 10001'}
def texto(t,cx,y,z,p,prof,m,rot=None,piv=None,bev=.004):
    x=cx-(len(t)*6-1)*p/2
    for ch in t:
        ac=ch=='É'; g=FONTE.get('E' if ac else ch)
        if g:
            linhas=g.split()
            for j,l in enumerate(linhas):
                i=0
                while i<5:
                    if l[i]=='1':
                        k=i
                        while k<5 and l[k]=='1':k+=1
                        c=Vector((x+(i+k)/2*p,y-prof/2,z+(3-j)*p))
                        if rot: c=rot@(c-piv)+piv
                        caixa(c,((k-i)*p+.001,prof,p+.001),m,bev,rot); i=k
                    else:i+=1
            if ac:
                for q in(0,1): caixa((x+(2.5+q)*p,y-prof/2,z+(4.6+q)*p),(p*1.2,prof,p),m,bev)
        x+=6*p

# ---------- exportação para o jogo ----------
from mathutils.bvhtree import BVHTree
GRUPOS={}
def grupo(nome,pivo,fn):
    a=len(PECAS); fn(); GRUPOS[nome]=(pivo,PECAS[a:])
def exportar(arq_js,const,origem,tipo,sem_atlas=(),chao=(),sem_sombra=()):
    """tipo(material,parte,objeto,face) -> nome do material no jogo. sem_atlas: tipos que usam textura própria, esticada na peça."""
    usados={o.data.materials[0].name for _,ob in GRUPOS.values() for o in ob}
    nomes=[n for n in MATS if n not in sem_sombra and n in usados]; LADO=8; assert len(nomes)<=LADO*LADO
    atlas=np.ones((LADO*64,LADO*64,4),np.float32)
    for k,n in enumerate(nomes):
        im=next(t for t in MATS[n].node_tree.nodes if t.type=='TEX_IMAGE').image; a=np.empty(64*64*4,np.float32); im.pixels.foreach_get(a)
        y,x=divmod(k,LADO); atlas[y*64:y*64+64,x*64:x*64+64]=a.reshape(64,64,4)
    img=bpy.data.images.new('atlas',LADO*64,LADO*64); img.pixels.foreach_set(atlas.ravel()); arq=os.path.join(bpy.app.tempdir,'atlas.png'); img.filepath_raw=arq; img.file_format='PNG'; img.save()
    raios=[]
    for i in range(24):
        z=math.sqrt(1-(i+.5)/24); t=i*2.39996; q=math.sqrt(1-z*z); raios.append(Vector((q*math.cos(t),q*math.sin(t),z)))
    dados=bytearray(); saida={}; total=0
    for nome,(pivo,objs) in GRUPOS.items():
        pv=Vector(pivo); V,F=[],[]
        for o in objs:
            if o.data.materials[0].name in sem_sombra: continue
            b=len(V); V+=[v.co for v in o.data.vertices]; F+=[tuple(b+i for i in p.vertices) for p in o.data.polygons]
        if nome in chao: b=len(V); V+=[Vector(p) for p in((-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0))]; F.append((b,b+1,b+2,b+3))
        arv=BVHTree.FromPolygons(V,F); malhas={}
        for o in objs:
            me=o.data; me.calc_loop_triangles(); m=me.materials[0].name; uvs=me.uv_layers[0].data; tom=o.get('tom',1)
            lo=[min(v.co[i] for v in me.vertices) for i in range(3)]; hi=[max(v.co[i] for v in me.vertices) for i in range(3)]
            cel={}; de={}
            for p in me.polygons:
                t=tipo(m,nome,o,p); de[p.index]=t
                Q=p.normal.to_track_quat('Z','Y').to_matrix(); us=np.array([uvs[l].uv for l in p.loop_indices])
                if t in sem_atlas:
                    e=max(range(3),key=lambda i:abs(p.normal[i])); A,B=((1,2),(0,2),(0,1))[e]; f=lambda c,i:(c[i]-lo[i])/max(1e-6,hi[i]-lo[i])
                    us=np.array([(f(me.vertices[me.loops[l].vertex_index].co,A),f(me.vertices[me.loops[l].vertex_index].co,B)) for l in p.loop_indices]); us=np.clip(us,.01,.99)
                else:
                    mn=us.min(0); ext=(us-mn).max(0); esc=np.minimum(1,.98/np.maximum(ext,1e-6)); us=(us-mn)*esc+np.minimum(mn%1,np.maximum(0,1-ext*esc)); us=np.clip(us,.5/64,1-.5/64)
                    if m not in sem_sombra:
                        y,x=divmod(nomes.index(m),LADO); us=(us+np.array((x,y)))/LADO
                for li,u in zip(p.loop_indices,us):
                    co=me.vertices[me.loops[li].vertex_index].co; ao=1
                    if m not in sem_sombra:
                        q=co.lerp(p.center,.3)+p.normal*.004; s_=0
                        for d in raios:
                            h=arv.ray_cast(q,Q@d,.4)
                            if h[0] is not None: s_+=1-h[3]/.4
                        ao=.74+.26*(1-s_/len(raios))
                    c=co-pv; n=p.normal; cel[li]=(round(-c.x*1e4),round(c.z*1e4),round(c.y*1e4),round(-n.x*127),round(n.z*127),round(n.y*127),min(255,round(ao*tom*255)),round(float(u[0])*65535),round(float(u[1])*65535))
            for tri in me.loop_triangles: malhas.setdefault(de[tri.polygon_index],[]).extend(cel[l] for l in tri.loops)
        saida[nome]={}
        for t,L in malhas.items():
            u,inv=np.unique(np.array(L,np.int64),axis=0,return_inverse=True); inv=inv.ravel(); n=len(u); assert abs(u[:,:3]).max()<32768
            ini=len(dados); dados+=u[:,:3].astype('<i2').tobytes()+u[:,7:9].astype('<u2').tobytes()+u[:,3:6].astype('i1').tobytes()+u[:,6].astype('u1').tobytes()
            while len(dados)%4: dados.append(0)
            ii=len(dados); dados+=inv.astype('<u4' if n>65535 else '<u2').tobytes()
            while len(dados)%4: dados.append(0)
            saida[nome][t]=[ini,n,ii,len(inv)]; total+=len(inv)//3; print(nome,t,'vertices',n,'triangulos',len(inv)//3)
    js="'use strict';\n// Gerado por "+origem+" no Blender. Não edite à mão.\nconst "+const+"="+json.dumps({'partes':saida,'atlas':'data:image/png;base64,'+base64.b64encode(open(arq,'rb').read()).decode(),'dados':base64.b64encode(bytes(dados)).decode()},separators=(',',':'))+';\n'
    open(arq_js,'w',encoding='utf8',newline='\n').write(js); print('JS',len(js),'atlas',os.path.getsize(arq),'triangulos',total)
