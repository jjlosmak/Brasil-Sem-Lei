# Amostra: rapaz de regata, modelado por script a partir dos prints do Je. Não entra no jogo.
# blender -b --factory-startup -P arte/amostra-regata/modelo.py -- teste|final [frente lado_e ...]
import bpy,bmesh,math,sys,os,random
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from mathutils import noise
random.seed(5); U=random.uniform; V=Vector
AQUI=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(AQUI,'saida')
arg=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['teste']
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def srgb(h): return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
IM={}
def img(n):
    if n not in IM: IM[n]=bpy.data.images.load(os.path.join(S,n+'.png'))
    return IM[n]
M={}
def mat(nome,cor=None,rough=.6,metal=0,tex=None,sobre=None,sss=0,grao=None,forca=.15,var=.0,coat=0,altura=None):
    """tex = imagem de cor; sobre = imagem com transparência por cima da cor; grao = escala do relevo fino"""
    m=bpy.data.materials.new(nome); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if cor: b.inputs['Base Color'].default_value=srgb(cor)
    saida=None
    if var:
        tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=9; no.inputs['Detail'].default_value=5; L.new(tc.outputs['Object'],no.inputs['Vector'])
        hs=N.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=srgb(cor); mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.3; mr.inputs['From Max'].default_value=.7; mr.inputs['To Min'].default_value=1-var; mr.inputs['To Max'].default_value=1+var
        L.new(no.outputs['Fac'],mr.inputs[0]); L.new(mr.outputs[0],hs.inputs['Value']); saida=hs.outputs[0]
    if tex or sobre:
        t=N.new('ShaderNodeTexImage'); t.image=img(tex or sobre); t.extension='REPEAT' if tex else 'CLIP'
        if tex: saida=t.outputs['Color']
        else:
            mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(t.outputs['Alpha'],mx.inputs[0]); 
            if saida: L.new(saida,mx.inputs[6])
            else: mx.inputs[6].default_value=srgb(cor)
            L.new(t.outputs['Color'],mx.inputs[7]); saida=mx.outputs[2]
    if saida: L.new(saida,b.inputs['Base Color'])
    if grao or altura:
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=forca; bp.inputs['Distance'].default_value=.004
        if altura: L.new(t.outputs['Color'],bp.inputs['Height'])
        else:
            tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=grao; no.inputs['Detail'].default_value=3; L.new(tc.outputs['Object'],no.inputs['Vector']); L.new(no.outputs['Fac'],bp.inputs['Height'])
        L.new(bp.outputs[0],b.inputs['Normal'])
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(1,.35,.18); b.inputs['Subsurface Scale'].default_value=.012
    M[nome]=m; return m
def escurece(n,k):
    N=M[n].node_tree; mx=N.nodes.new('ShaderNodeHueSaturation'); mx.inputs['Value'].default_value=k; tx=next(n for n in N.nodes if n.type=='TEX_IMAGE'); N.links.new(tx.outputs[0],mx.inputs['Color']); N.links.new(mx.outputs[0],N.nodes['Principled BSDF'].inputs['Base Color'])
PELE='b2632d'
P=dict(rough=.52,sss=.18,grao=330,forca=.10,var=.05)
mat('pele',PELE,**P); mat('pele_esc','7c4020',rough=.55,sss=.15); mat('unha','c08050',rough=.55)
mat('pele_tatu',PELE,sobre='tatuagem',**P); mat('pele_rasp',PELE,sobre='raspado',**P); mat('pele_nuca',PELE,sobre='raspado_tras',**P)
mat('camisa','f0b800',rough=.85,grao=900,forca=.22,var=.03); mat('verde','0c7a33',rough=.7,grao=900,forca=.2,var=.05); mat('azul','173a8c',rough=.6,var=.04); mat('amarelo','f5c21a',rough=.6,var=.03)
for n in('frente','tras','lado'): mat('jeans_'+n,rough=.85,tex='jeans_'+n,altura=1,forca=.35)
mat('fiapo','c9d8e8',rough=.9); mat('prata','e4e8ee',rough=.3,metal=.65); mat('dente','f4f1ea',rough=.25,coat=.3); mat('boca','4a1712',rough=.6); mat('labio','95492a',rough=.5)
JOGO='exportar' in sys.argv; mat('olho_b','f3f1ec',rough=.35); mat('iris','5a2f14',rough=.35); mat('iris_c','8a4a1c',rough=.35); mat('pupila','120a07',rough=.35); mat('brilho','ffffff',rough=.35); mat('olho',tex='olho',rough=.35); mat('escudo',cor='f2bd0a',sobre='escudo',rough=.55); mat('bandeira',tex='bandeira',rough=.5)
mat('fio',tex='fios',rough=.68,altura=1,forca=.9); escurece('fio',.66); N=M['escudo'].node_tree; N.links.new(next(n for n in N.nodes if n.type=='TEX_IMAGE').outputs['Alpha'],N.nodes['Principled BSDF'].inputs['Alpha']); mat('fio_esc','1f0e08',rough=.7); mat('sobr',tex='fios',rough=.6,altura=1,forca=.7)
escurece('sobr',.42)

def obj(bm,nome,mats,bev=0,seg=2,suave=35,uv=None,subd=0,normais=True):
    if normais: bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.normal_update(); mats=mats if isinstance(mats,(list,tuple)) else [mats]; lay=bm.loops.layers.uv.verify()
    if uv:
        for f in bm.faces:
            for l in f.loops: r=uv(l.vert.co,f.normal); l[lay].uv=r[:2]; 
            if len(r)>2: f.material_index=r[2]
    for f in bm.faces: f.smooth=True
    me=bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(M[m])
    o=bpy.data.objects.new(nome,me); sc.collection.objects.link(o)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(7); b.harden_normals=True
    if subd: b=o.modifiers.new('s','SUBSURF'); b.levels=b.render_levels=subd
    me.set_sharp_from_angle(angle=math.radians(suave)); return o
def rot(rx=0,ry=0,rz=0): return Matrix.Rotation(math.radians(rz),3,'Z')@Matrix.Rotation(math.radians(ry),3,'Y')@Matrix.Rotation(math.radians(rx),3,'X')
def caixa(c,s,m,bev=.004,R=None,afina=(1,1),seg=2,uv=None,mexe=None):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        if v.co.z>0: v.co.x*=afina[0]; v.co.y*=afina[1]
        v.co=V((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
        if mexe: mexe(v.co)
    lay=bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: l[lay].uv=(l.vert.co.x/s[0]+.5,l.vert.co.z/s[2]+.5)
    for v in bm.verts: v.co=(R@v.co if R else v.co)+V(c)
    return obj(bm,m,m,bev,seg,uv=uv)
def anelsec(hw,hd,n,q):   # secção arredondada: q grande = quase quadrada
    r=[]
    for i in range(n):
        a=2*math.pi*(i+.5)/n; c,s=math.cos(a),math.sin(a); k=(abs(c)**q+abs(s)**q)**(-1/q); r.append((hw*c*k,hd*s*k))
    return r
def loft(aneis,n=4,q=2,mexe=None,tampas=(1,1)):
    """aneis: (cx,cy,z,meia largura,meia profundidade[,rz])"""
    bm=bmesh.new(); L=[]
    for a in aneis:
        R=Matrix.Rotation(math.radians(a[5]) if len(a)>5 else 0,3,'Z')
        pts=[(a[3]*x,a[4]*y) for x,y in((1,1),(-1,1),(-1,-1),(1,-1))] if n==4 else anelsec(a[3],a[4],n,q)
        L.append([bm.verts.new(R@V((x,y,0))+V(a[:3])) for x,y in pts])
    for A,B in zip(L,L[1:]):
        for i in range(len(A)): bm.faces.new((A[i],A[(i+1)%len(A)],B[(i+1)%len(A)],B[i]))
    if tampas[0]: bm.faces.new(L[0])
    if tampas[1]: bm.faces.new(L[-1])
    if mexe:
        for v in bm.verts: mexe(v.co)
    return bm
def interp(tab,z):
    for a,b in zip(tab,tab[1:]):
        if a[0]<=z<=b[0]:
            t=(z-a[0])/(b[0]-a[0]); t=t*t*(3-2*t); return [p+(q-p)*t for p,q in zip(a[1:],b[1:])]
    return list(tab[0][1:] if z<tab[0][0] else tab[-1][1:])
def fita(pts,nor,larg,esp,m,fechada=False,bev=.0015,arr=0):
    """tira achatada seguindo pontos; nor = normal da superfície em cada ponto"""
    bm=bmesh.new(); L=[]; n=len(pts); lay=None
    for i,p in enumerate(pts):
        a=pts[(i+1)%n] if fechada or i<n-1 else p; b=pts[i-1] if fechada or i else p; t=(a-b).normalized(); u=nor[i].normalized(); s=t.cross(u).normalized(); u=s.cross(t)
        L.append([bm.verts.new(p+s*larg/2*x+u*esp*y) for x,y in((-1,-.3),(-.93,.75),(-.5,1),(.5,1),(.93,.75),(1,-.3))])
    for i in range(n if fechada else n-1):
        A,B=L[i],L[(i+1)%n]
        for k in range(6): bm.faces.new((A[k],A[(k+1)%6],B[(k+1)%6],B[k]))
    if not fechada: bm.faces.new(L[0]); bm.faces.new(L[-1])
    return obj(bm,m,m,suave=50)

# cada peça guarda a que parte do esqueleto pertence
def marca(nome):
    for o in sc.objects:
        if 'parte' not in o: o['parte']=nome
# ---------- cabeça ----------
CZ=1.462; HW,HD,HH=.168,.172,.176   # centro e meias medidas do bloco
def uvcab(c,n):
    v=(c.z-(CZ-HH))/(2*HH)
    if abs(n.x)>.7: return ((c.y+HD)/(2*HD),v,1)
    if n.y>.7: return ((HW+c.x*-1)/(2*HW),v,2)
    return (0,0,0)
def cab(v): 
    if v.z<0: v.x*=.97; v.y*=.985
caixa((0,0,CZ),(2*HW,2*HD,2*HH),'pele',.011,seg=3,mexe=cab,uv=None)
o=bpy.context.scene.collection.objects[-1]; me=o.data; me.materials.append(M['pele_rasp']); me.materials.append(M['pele_nuca'])
for p in me.polygons:
    for li in p.loop_indices:
        r=uvcab(me.vertices[me.loops[li].vertex_index].co,p.normal); me.uv_layers[0].data[li].uv=r[:2]
    p.material_index=r[2]
YF=-HD   # plano do rosto
def placa(pts,y0,y1,m,bev=.003,uv=None,mexe=None):
    bm=bmesh.new(); A=[bm.verts.new((x,y0,z)) for x,z in pts]; B=[bm.verts.new((x,y1,z)) for x,z in pts]; n=len(pts)
    bm.faces.new(A); bm.faces.new(B)
    for i in range(n): bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    if mexe:
        for v in bm.verts: mexe(v.co)
    return obj(bm,m,m,bev,uv=uv)
for l in(-1,1):
    x0,x1=l*.131,l*.034; z0,z1=1.428,1.487
    if JOGO:   # no jogo cada parte do rosto é uma peça solta, puxada pelo osso de mesmo nome (o prefixo f_ marca isso)
        L_=lambda a,b,c,d:[(l*a,c),(l*b,c),(l*b,d),(l*a,d)]; s_='_e' if l>0 else '_d'
        def peca(osso,pts,y0,y1,m,uv=None):
            o=placa(pts,YF+y0,YF+y1,m,0 if m!='sobr' else .005,uv=uv); o['parte']='f_'+osso+s_
            if osso=='palp':   # sem a face de cima, que pegava sol e virava um risco claro
                bm=bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.normal.z>.9],context='FACES'); bm.to_mesh(o.data); bm.free()
        placa(L_(.131,.034,z0,1.497),YF+.004,YF-.0018,'olho_b',0)
        peca('iris',L_(.095,.0505,z0,1.497),-.0012,-.0026,'iris'); peca('iris',L_(.0925,.0528,z0+.001,z0+.026),-.0020,-.0029,'iris_c')
        peca('pupila',L_(.0846,.0609,1.440,1.4834),-.0024,-.0034,'pupila'); peca('pupila',L_(.0647,.0540,1.4660,1.4774),-.0030,-.0040,'brilho')
        peca('palp',L_(.137,.030,z0,1.502),-.0010,-.0056,'pele'); peca('cilio',L_(.138,.029,1.4985,1.5025),-.0010,-.0072,'pupila'); peca('baixo',L_(.136,.030,1.424,1.464),-.0010,-.0050,'pele')
        for q in(L_(.137,.029,z0-.005,z0+.001),L_(.138,.131,z0-.003,z1+.01)): placa(q,YF+.004,YF-.0062,'pele',.001)
        peca('sobr',[(l*.151,1.496),(l*.153,1.512),(l*.128,1.541),(l*.030,1.527),(l*.021,1.518),(l*.022,1.482),(l*.034,1.480),(l*.100,1.500)],.002,-.016,'sobr',lambda c,n:(c.z*2.4+c.x*.25,c.x*1.6+c.y))
    else:
        # olho, com o canto de dentro cortado pela sobrancelha
        placa([(x0,z0),(x1,z0),(x1,z1-.012),(x0,z1+.006)],YF+.004,YF-.0018,'olho',.001,uv=lambda c,n:((c.x-x0)/(x1-x0),(c.z-z0)/(z1-z0)))
        placa([(l*.137,z0-.005),(l*.029,z0-.005),(l*.029,z0+.001),(l*.137,z0+.001)],YF+.004,YF-.0045,'pele',.002)
        placa([(l*.138,z0-.003),(l*.131,z0-.003),(l*.131,z1+.01),(l*.138,z1+.01)],YF+.004,YF-.004,'pele',.002)
        # sobrancelha grossa, descendo para o nariz
        placa([(l*.151,1.496),(l*.153,1.512),(l*.128,1.541),(l*.030,1.527),(l*.021,1.518),(l*.022,1.482),(l*.034,1.480),(l*.100,1.500)],YF+.004,YF-.016,'sobr',.005,uv=lambda c,n:(c.z*2.4+c.x*.25,c.x*1.6+c.y))
    # orelha
    bm=bmesh.new(); n=22; R1,R2,R3=[],[],[]
    def orl(k,x,dz=0): return [bm.verts.new((l*x,.012+k*(.034*math.cos(t)+.006*math.sin(t)),1.462+dz+k*.067*math.sin(t)*(1 if math.sin(t)>0 else .92))) for t in[2*math.pi*i/n for i in range(n)]]
    for A,B in zip(*(lambda q:(q,q[1:]))([orl(.78,HW-.005),orl(.98,HW+.012),orl(1.0,HW+.028),orl(.88,HW+.034),orl(.76,HW+.031),orl(.66,HW+.022),orl(.3,HW+.020)])):
        for i in range(n): bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bm.verts.ensure_lookup_table(); bm.faces.new(bm.verts[-n:]); obj(bm,'orelha','pele',suave=60)
    caixa((l*(HW+.018),-.012,1.452),(.02,.014,.03),'pele',.005)
# nariz: cunha
def nz(v):
    if v.z>0 and v.y<0: v.y+=.017
    if v.z>0: v.x*=.72
caixa((0,YF-.012,1.424),(.066,.036,.040),'pele',.006,mexe=nz,seg=3)
# boca: sorriso de lado (sobe do lado esquerdo dele)
cima=[(-.078,1.392),(-.05,1.380),(-.015,1.3745),(.03,1.3755),(.066,1.385),(.086,1.397)]; baixo=[(.074,1.380),(.054,1.362),(.024,1.353),(-.012,1.353),(-.042,1.361),(-.064,1.379)]
def cresce(k): 
    cx,cz=.004,1.372; return [(cx+(x-cx)*(1+k),cz+(z-cz)*(1+k*3)) for x,z in cima+baixo]
cima,baixo=[[(.006+(x-.006)*.86,1.374+(z-1.372)*.88) for x,z in q] for q in(cima,baixo)]
if not JOGO: placa(cresce(.055),YF+.004,YF-.0008,'boca',.0005); placa(cima+baixo,YF+.004,YF-.003,'dente',.0015)
def tubo(pts,r,m,n=8):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=3
    for p,q in zip(sp.points,pts): p.co=(*q,1)
    cu.bevel_depth=r; cu.bevel_resolution=3; cu.resolution_u=5; cu.use_fill_caps=True; o=bpy.data.objects.new('t',cu); cu.materials.append(M[m]); sc.collection.objects.link(o); return o
if not JOGO:   # a boca do jogo é desenhada em js/lucas-regata.js
    tubo([(x,YF-.001,z+.002) for x,z in [(-.071,1.394)]+cima+[(.082,1.403)]],.0036,'pele'); tubo([(x,YF-.001,z-.003) for x,z in [(.071,1.387)]+baixo],.0042,'pele')
    tubo([(.083,YF+.001,1.408),(.090,YF+.0005,1.399),(.089,YF+.001,1.388)],.0032,'pele_esc')
marca('cabeca')
# pescoço
obj(loft([(0,.014,1.22,.084,.080),(0,.014,1.30,.074,.072)],20,4),'pescoco','pele')

marca('pescoco')
# ---------- cabelo ----------
N_ROSTO=len([o for o in sc.objects if not o.name.startswith('pescoco')])
caixa((0,.004,1.648),(.350,.352,.085),'fio_esc',.02); 
for l in(-1,1): caixa((l*.1655,-.152,1.588),(.012,.040,.07),'fio_esc',.004)
def mecha(p,d,comp,w,cai=.0,torce=0):
    """mecha em ponta: secção de losango com quinas, dobrada pela queda"""
    d=d.normalized(); bm=bmesh.new(); L=[]; q=V(p); passos=6; lat=d.cross(V((0,0,1)));  lat=lat.normalized() if lat.length>.1 else V((1,0,0)); lat=Matrix.Rotation(torce,3,d)@lat; u0,v0=U(0,1),U(0,1); lay=bm.loops.layers.uv.verify(); uvs={}
    for i in range(passos+1):
        t=i/passos; k=(1-t)**.62*(.72+.28*math.sin(min(1,t*2.2)*math.pi/2)) if i<passos else .03; no=lat.cross(d).normalized(); r=[]
        for j,(a,b) in enumerate(((-1,0),(-.55,.42),(-.18,.40),(0,.62),(.3,.42),(.62,.36),(1,0),(0,-.5))):
            v=bm.verts.new(q+(lat*a+no*b)*w*k); uvs[v]=(u0+j*.055,v0+t*comp*2.2); r.append(v)
        L.append(r); q=q+d*comp/passos; d=(d+V((0,0,-cai/passos))).normalized(); lat=(lat-d*lat.dot(d)).normalized()
    for A,B in zip(L,L[1:]):
        for j in range(8): bm.faces.new((A[j],A[(j+1)%8],B[(j+1)%8],B[j]))
    bm.faces.new(L[0]); bm.faces.new(L[-1])
    for f in bm.faces:
        for lp in f.loops: lp[lay].uv=uvs[lp.vert]
    return obj(bm,'fio','fio',suave=28)
topo=1.700
def fila(n,fn):
    for i in range(n): fn(i,(i+.5)/n*2-1)
caixa((0,.004,1.690),(.33,.33,.05),'fio_esc',.02)
# topo: tufos largos penteados para o lado, pontas para cima
for iy in range(8):
    for ix in range(8):
        x=-.160+ix*.046+U(-.01,.01); y=-.145+iy*.044+U(-.009,.009)
        mecha((x-.025,y,topo-.022+.014*(1-(x/.18)**2)),V((.80+U(-.3,.3),-.25+U(-.35,.35)+(iy-3.5)*.10,.60+U(-.1,.35))),U(.10,.135),U(.036,.046),U(.35,.9),U(-.5,.5))
# frente: três camadas varridas para o lado, uma cobrindo a raiz da outra
for z,n,comp,w,dy,dz,cai in((1.708,8,.118,.044,-.62,.50,1.1),(1.678,9,.120,.044,-.75,.22,1.5),(1.650,9,.105,.040,-.72,-.05,1.5)):
    fila(n,lambda i,e:mecha((e*.172-.03,YF+.030,z+U(-.006,.006)),V((.62+U(-.18,.18),dy,dz+U(-.1,.12))),comp*U(.9,1.1),w*U(.9,1.1),cai*U(.85,1.2),U(-.25,.25)))
fila(8,lambda i,e:mecha((e*.150-.02,YF+.040,1.722),V((.60+U(-.2,.2),-.45,.62)),U(.10,.125),U(.044,.052),U(.9,1.3),U(-.25,.25)))
for x,c in((-.125,.075),(-.085,.10),(-.05,.085),(-.022,.112),(.045,.07),(.12,.075)): mecha((x-.02,YF+.004,1.640),V((.34,-.50,-.25)),c,U(.020,.027),U(2.2,2.8),0)
# lados e nuca: pontas curtas para fora, cobrindo o começo da parte raspada
for l in(-1,1):
    for k,(z,cp) in enumerate(((1.706,.10),(1.676,.090),(1.646,.080),(1.622,.062))):
        fila(9,lambda i,e:mecha((l*(HW-.030),e*.165,z+U(-.006,.006)),V((l*.80,-.38+U(-.3,.3),.50-.34*k+U(-.15,.15))),cp*U(.85,1.12),U(.032,.041),U(.9,1.7),U(-.3,.3)))
    for y,c,w in((-.160,.125,.026),(-.138,.100,.024),(-.114,.078,.022)): mecha((l*(HW+.001),y,1.635),V((l*.12,-.04,-1)),c,w,0,math.pi/2)
    mecha((l*.150,YF+.004,1.632),V((l*.12,-.10,-1)),.10,.022,0,0)
for k,(z,cp) in enumerate(((1.706,.10),(1.676,.088),(1.646,.078),(1.622,.060))):
    fila(9,lambda i,e:mecha((e*.165,HD-.030,z+U(-.006,.006)),V((U(-.35,.35),.80,.50-.34*k+U(-.15,.15))),cp*U(.85,1.12),U(.032,.041),U(.9,1.7),U(-.3,.3)))

# cabelo mais baixo na testa e cabeça levemente inclinada para a frente
cabeca=[o for o in sc.objects if not o.name.startswith('pescoco')]
G=Matrix.Translation((0,.03,1.30))@Matrix.Rotation(math.radians(5),4,'X')@Matrix.Translation((0,-.03,-1.30))
FM=G@Matrix.Translation((0,0,CZ-HH))@Matrix.Diagonal((1,1,.91,1))@Matrix.Translation((0,0,-CZ+HH))   # rosto plano -> lugar final
for i,o in enumerate(cabeca): o.matrix_world=G@Matrix.Translation((0,0,CZ-HH))@Matrix.Diagonal((1,1,.91,1))@Matrix.Translation((0,0,-CZ+HH-(.024 if i>=N_ROSTO else 0)))@o.matrix_world

marca('cabeca')
# ---------- tronco e regata ----------
TR=[(.68,.158,.106),(.72,.154,.104),(.80,.144,.097),(.90,.143,.095),(1.02,.160,.104),(1.14,.180,.114),(1.25,.184,.114),(1.272,.178,.112),(1.288,.150,.092),(1.297,.10,.075)]
def tronco(folga,passo,n,mexe=None):
    an=[]; z=.70; 
    while z<1.2969: hw,hd=interp(TR,z); an.append((0,.012,z,hw+folga,hd+folga)); z+=passo if z<1.262 else .0008
    return loft(an,n,5.5,mexe)
obj(tronco(-.012,.01,64),'tronco','pele')
ny=.012; NZ=1.178
def gola(c):   # <0 = dentro do decote
    fx=c.x/.098
    if c.z<1.12: return 1
    if c.y<ny: return fx*fx+(max(0,1.262-c.z)/(1.262-NZ))**2-1 if c.z<1.262 else abs(fx)-1
    return fx*fx+(max(0,1.285-c.z)/.022)**2-1 if c.z<1.285 else abs(fx)-1
AY=.012; AR=.100; AZ=1.118
def cava(c):
    if abs(c.x)<.135: return 1
    if c.z>AZ and abs(c.x)>(.168 if c.z<1.262 else .147): return -1
    e=(c.y-AY)/AR; return e*e+(max(0,AZ-c.z)/AR)**2-1
def dobras(v):
    # dobras do pano: mais fortes perto da barra, puxando para um lado
    z,x=v.z,v.x; f=max(0,min(1,(1.0-z)/.22)); a=0
    if z<1.1 and z>.725:
        s=1 if v.y<0 else .7
        for zc,am,inc,w in((.775,.0095,.10,.012),(.815,.0085,-.14,.013),(.855,.006,.20,.015),(.745,.007,-.05,.010),(.91,.004,-.3,.02)):
            d=z-(zc+inc*x+.012*math.sin(x*17+zc*40)); a+=am*math.exp(-(d/w)**2)*(.45+.55*math.sin(x*11+zc*70)**2)*s
        a+=.0035*math.sin((x+.35*z)*38)*math.exp(-((z-1.0)/.09)**2)
    if v.y<0:   # peitoral e meio do peito, marcados por baixo do pano
        for l in(-1,1): 
            d=((x-l*.078)/.070)**2+((z-1.135)/.062)**2; a+=.015*math.exp(-d*1.1)
        a-=.007*math.exp(-(x/.016)**2)*math.exp(-((z-1.12)/.10)**2)
        for zc in(.90,.96): a+=.0028*math.exp(-((z-zc)/.018)**2)*math.exp(-((abs(x)-.035)/.026)**2)
    else: a+=.007*math.exp(-((abs(x)-.095)/.05)**2)*math.exp(-((z-1.10)/.09)**2)-.007*math.exp(-(x/.02)**2)*math.exp(-((z-1.02)/.18)**2)
    a+=.0025*noise.noise(V((x*9,v.y*9,z*7)))
    r=V((v.x,v.y-.012,0)); 
    if r.length>1e-4: v+=r.normalized()*a
bm=tronco(.004,.005,460,dobras); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); arv=BVHTree.FromBMesh(bm)
def gruda(p):
    h=arv.find_nearest(p); return h[0],h[1]
bmesh.ops.delete(bm,geom=[f for f in bm.faces if (lambda c:gola(c)<0 or cava(c)<0 or len(f.verts)>4)(f.calc_center_median())],context='FACES'); pano=obj(bm,'regata','camisa',suave=80,normais=False); ALCAS=[]
def contorno(pts,larg,fech):
    G=[gruda(p) for p in pts]; Q=[g[0] for g in G]; W=[g[1] for g in G]
    for _ in range(3): W=[(W[i-1]+W[i]+W[(i+1)%len(W)]).normalized() for i in range(len(W))]
    for _ in range(5): Q=[(Q[i-1]+Q[i]*2+Q[(i+1)%len(Q)])/4 if fech or 0<i<len(Q)-1 else Q[i] for i in range(len(Q))]
    Q=[gruda(q)[0] for q in Q]; ALCAS.extend((a,b) for a,b in zip(Q,Q[1:]+Q[:1]))
    return fita(Q,W,larg,.005,'verde',fech)
g=[]
for i in range(41): a=math.pi*i/40; g.append(V((-.098*math.cos(a),-.2,1.262-(1.262-NZ)*math.sin(a))))
g=[V((p.x,(-.13 if p.z<1.24 else -.10),p.z)) for p in g]
for y in(-.05,-.02,.01,.04,.065): g.append(V((.098,y,1.31)))
for i in range(1,24): a=math.pi*i/24; g.append(V((.098*math.cos(a),.13,1.283-.022*math.sin(a))))
for y in(.065,.04,.01,-.02,-.05): g.append(V((-.098,y,1.31)))
contorno(g,.030,True)
for l in(-1,1):
    c=[]
    for z in(1.262,1.24,1.22,1.20,1.18,1.16,1.14): c.append(V((l*.174,-.2,z)))
    for i in range(25): a=math.pi*i/24; c.append(V((l*(.174+.05*min(1,math.sin(a)*1.6)),(-.15 if a<math.pi/2 else .17)*(1-min(1,math.sin(a)*2))+(AY-AR*math.cos(a))*min(1,math.sin(a)*2),AZ-AR*math.sin(a))))
    for z in(1.14,1.16,1.18,1.20,1.22,1.24,1.262): c.append(V((l*.174,.2,z)))
    c.append(V((l*.160,.12,1.285)))
    for y in(.07,.05,.03,0,-.03,-.05): c.append(V((l*.146,y,1.31)))
    c.append(V((l*.160,-.10,1.285)))
    contorno(c,.030,True)
# o pano afunda embaixo da alça verde e some do lado de fora dela, para o amarelo não aparecer por cima
def na_alca(p):
    m=(9,p)
    for a,b in ALCAS:
        t=max(0,min(1,(p-a).dot(b-a)/max(1e-9,(b-a).length_squared))); q=a+(b-a)*t; d=(p-q).length
        if d<m[0]: m=(d,q)
    return m
bm=bmesh.new(); bm.from_mesh(pano.data); fora=[]
for v in bm.verts:
    if v.co.z<1.0: continue
    d,q=na_alca(v.co)
    if q.z>1.13 and abs(q.x)>.135 and d<.05 and abs(v.co.x)>abs(q.x)+.006: fora.append(v)
    elif d<.0165: h=gruda(v.co); v.co-=h[1]*.008*min(1,(.0165-d)/.003)
bmesh.ops.delete(bm,geom=fora,context='VERTS'); bm.to_mesh(pano.data); bm.free()
# barra
c=[V((math.cos(t)*.3,math.sin(t)*.3+.012,.697)) for t in[2*math.pi*i/160 for i in range(160)]]
G=[]; an=anelsec(.1545+.0065,.1042+.0065,160,5.5); fita([V((x,y+.012,.717)) for x,y in an],[V((x,y,0)) for x,y in an],.030,.0022,'camisa',True)
# escudo inventado no peito esquerdo dele
def adesivo(cx,cz,w,h,m,af=.0022,n=14):
    bm=bmesh.new(); lay=bm.loops.layers.uv.verify(); g=[[None]*(n+1) for _ in range(n+1)]
    for i in range(n+1):
        for j in range(n+1):
            p=V((cx+(i/n-.5)*w,-.3,cz+(j/n-.5)*h)); h_=arv.ray_cast(p,V((0,1,0))); g[i][j]=bm.verts.new(h_[0]+V((0,-af,0)))
    for i in range(n):
        for j in range(n):
            f=bm.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]))
            for lp,(a,b) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))): lp[lay].uv=(a/n,b/n)
    return obj(bm,m,m,suave=60)
adesivo(.100,1.092,.094,.110,'escudo')

# ---------- corrente com cruz ----------
def elo(p,t,k):
    bpy.ops.mesh.primitive_torus_add(major_radius=.0052,minor_radius=.0014,major_segments=12,minor_segments=6); o=bpy.context.object; o.data.materials.append(M['prata'])
    for f in o.data.polygons: f.use_smooth=True
    q=t.to_track_quat('X','Z').to_matrix().to_4x4(); o.matrix_world=Matrix.Translation(p)@q@Matrix.Rotation(math.radians(45 if k%2 else -45),4,'X')@Matrix.Diagonal((1.25,.8,1,1))
cam=[]
for i in range(61):
    t=i/60; x=-.092+.184*t; z=1.292-(1-abs(2*t-1)**1.25)*.155; h=arv.ray_cast(V((x,-.4,z)),V((0,1,0))); y=(h[0].y if h[0] and z<1.27 else -.075)-.010; cam.append(V((x,y,z)))
for _ in range(4): cam=[cam[0]]+[(cam[i-1]+cam[i]*2+cam[i+1])/4 for i in range(1,60)]+[cam[-1]]
d=0; ult=cam[0]; k=0
for a,b in zip(cam,cam[1:]):
    while (b-ult).length>.0088:
        t=(b-ult).normalized(); ult=ult+t*.0088; elo(ult,t,k); k+=1
m_=min(cam,key=lambda p:p.z); cy=m_.y-.004
elo(V((0,cy,m_.z-.004)),V((0,0,1)),1); caixa((0,cy-.002,m_.z-.045),(.0135,.008,.074),'prata',.002); caixa((0,cy-.002,m_.z-.034),(.044,.008,.0135),'prata',.002)
for dx,dz in((0,-.012),(0,-.034),(0,-.056),(0,-.074),(-.016,-.034),(.016,-.034)): caixa((dx,cy-.0065,m_.z+dz),(.006,.003,.006),'prata',.0014)

marca('tronco')
# ---------- braços ----------
T4=Matrix.Translation
def braco(l,om,cot,pul,mao_rz,tatu):
    om,cot,pul=V(om),V(cot),V(pul); an=[]
    def ring(a,b,t,hw,hd,cx=0,cy=0): p=a.lerp(b,t); an.append((p.x+cx,p.y+cy,p.z,hw,hd))
    # músculo por anéis: ombro redondo, sulco, bíceps na frente, cotovelo fino, antebraço que abre e afina
    # meio termo: a grossura vem dos prints, com o músculo marcado por degraus
    an+= [(om.x-l*.012,om.y,om.z+.012,.044,.058),(om.x-l*.003,om.y,om.z-.014,.063,.080)]
    ring(om,cot,.17,.070,.090); ring(om,cot,.36,.063,.083); ring(om,cot,.57,.065,.088,0,-.005); ring(om,cot,.78,.059,.079,0,-.003); ring(om,cot,.92,.053,.071)
    ring(om,cot,1.0,.054,.071); ring(cot,pul,.12,.059,.077); ring(cot,pul,.32,.062,.081,0,.002); ring(cot,pul,.66,.055,.071); ring(cot,pul,1.0,.049,.063)
    o=obj(loft(an),'braco',['pele','pele_tatu'],.009,3,uv=lambda c,n:((om.y-c.y)/.165*l+.5,(c.z-cot.z-.018)/(om.z-cot.z-.022)))
    if tatu:
        for p in o.data.polygons:
            if p.normal.x*l>.5 and p.center.z>cot.z: p.material_index=1
    marca('braco'+('_e' if l>0 else '_d'))
    antes=set(sc.objects)
    # punho fechado: palma, quatro dedos dobrados e o polegar por cima
    R=rot(0,0,mao_rz); b=pul
    def P(x,y,z): return b+R@V((x,y,z))
    caixa(P(0,.002,-.030),(.076,.100,.074),'pele',.012,R,seg=4,afina=(.92,.88))
    for i,(c,h) in enumerate(((.050,.0),(.052,.003),(.049,.0),(.043,-.006))):
        y=-.0375+i*.0255
        caixa(P(l*.004,y,-.068-h*.5),(.070,.0265,.040),'pele',.010,R,seg=4); caixa(P(-l*.030,y,-.052),(.026,.0262,.046),'pele',.010,R,seg=4)
    caixa(P(-l*.022,-.053,-.030),(.032,.026,.046),'pele',.010,R@rot(0,l*14,0),seg=4); caixa(P(-l*.008,-.056,-.056),(.046,.022,.026),'pele',.009,R@rot(0,l*24,0),seg=4)
    K=T4(b)@Matrix.Scale(1.27,4)@T4(-b)
    for o in set(sc.objects)-antes: o.matrix_world=K@o.matrix_world
    marca('mao'+('_e' if l>0 else '_d')); return b
JB={-1:(V((-.238,.014,1.258)),V((-.264,.034,.968)),V((-.268,-.014,.732))),1:(V((.238,.014,1.258)),V((.292,.036,.968)),V((.336,-.016,.734)))}
bE=braco(-1,*JB[-1],0,True); braco(1,*JB[1],4,False)
PX,PY=.0545,.0690
# pulseira do Brasil no punho direito
for i,m in enumerate(('azul','amarelo','verde')):
    z=bE.z+.020+i*.0125; obj(loft([(bE.x,bE.y+.001,z-.0068,PX,PY),(bE.x,bE.y+.001,z+.0068,PX,PY)],40,7),'pulseira',m,.0015)
caixa((bE.x-PX-.0015,bE.y,bE.z+.0325),(.006,.046,.041),'verde',.002)
bm=bmesh.new(); f=bm.faces.new([bm.verts.new((bE.x-PX-.0051,bE.y+y,bE.z+z)) for y,z in((.020,.0180),(-.020,.0180),(-.020,.0470),(.020,.0470))]); lay=bm.loops.layers.uv.verify()
for lp,u in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): lp[lay].uv=u
obj(bm,'band','bandeira',normais=False)

marca('pulseira')
# ---------- bermuda ----------
def uvj(c,n):
    v=(c.z-.36)/.3602
    if abs(n.x)>.75: return ((c.y+.29)/.58,v,2)
    return ((c.x+.29)/.58,v,0) if n.y<0 else ((.29-c.x)/.58,v,1)
for l in(-1,1):
    # z, x de dentro, x de fora, meia profundidade
    T=[(.375,.042,.244,.104),(.445,.035,.233,.104),(.50,.024,.221,.106),(.565,.002,.207,.108),(.60,-.004,.195,.109),(.66,-.004,.175,.107),(.712,-.004,.155,.100)]
    an=[]; z=.375
    while z<=.7125:
        a,b,hd=interp(T,z); e=.0055 if z<.443 else 0; an.append((l*(a+b)/2,.012,z,(b-a)/2+e,hd+e)); z+=.0055
    def am(v,l=l): v+=V((v.x-l*.13,v.y-.012,0)).normalized()*(.004*noise.noise(V((v.x*14,v.y*14,v.z*16)))+.003*math.sin((v.z*1.2+abs(v.x)*.7)*75)*max(0,1-abs(v.z-.60)/.07))
    bm=loft(an,120,6,am,(0,1)); obj(bm,'bermuda',['jeans_frente','jeans_tras','jeans_lado'],suave=70,uv=uvj)
    a,b,hd=interp(T,.375); obj(loft([(l*(a+b)/2,.012,.379,(b-a)/2-.004,hd-.004),(l*(a+b)/2,.012,.42,(b-a)/2-.004,hd-.004)],60,6),'forro','jeans_tras',uv=lambda c,n:(.5,.05))
    marca('bermuda'+('_e' if l>0 else '_d'))
    # barra desfiada, fio por fio
    bm=bmesh.new(); an=anelsec((b-a)/2+.004,hd+.004,430,6)
    for i,(x,y) in enumerate(an):
        for _ in range(2):
            p=V((l*(a+b)/2+x+U(-.002,.002),.012+y+U(-.002,.002),.381)); r=V((x/((b-a)/2),y/hd,0)).normalized(); t=V((-r.y,r.x,0)); c=U(.012,.024)*(1+.6*noise.noise(V((i*.09,l,0)))); f=p+r*U(-.004,.009)+t*U(-.008,.008)+V((0,0,-c)); w=U(.0011,.0024)
            A=[bm.verts.new(q) for q in(p-t*w,p+t*w,p+r*w*1.3)]; B=[bm.verts.new(f+q) for q in(-t*w*.35,t*w*.35,r*w*.4)]
            for j in range(3): bm.faces.new((A[j],A[(j+1)%3],B[(j+1)%3],B[j]))
            bm.faces.new(B)
    obj(bm,'fiapos','fiapo'); marca('bermuda_barra'+('_e' if l>0 else '_d'))

# ---------- pernas, pés e chinelo ----------
def pe(l,cx,cy,rz):
    R=rot(0,0,rz); 
    def P(x,y,z): return V((cx,cy,0))+R@V((x*l,y,z))   # x>0 = para fora, y<0 = para a frente
    top=V((l*.139,.004,.47)); bas=P(0,.050,.130); an=[]
    # joelho, panturrilha para trás e tornozelo fino
    for t,hw,hd,r,dy in((0,.075,.083,0,0),(.16,.074,.080,.02,0),(.30,.070,.077,.08,.002),(.50,.076,.087,.2,.009),(.72,.068,.077,.5,.006),(.92,.060,.067,.85,.002),(1.0,.060,.068,1,0)): p=top.lerp(bas,t); an.append((p.x,p.y+dy,p.z,hw,hd,rz*r))
    an.append((*P(0,.048,.050),.061,.074,rz)); an.reverse(); obj(loft(an),'perna','pele',.010,3); marca('perna'+('_e' if l>0 else '_d')); antes=set(sc.objects)
    # peito do pé em cunha
    bm=bmesh.new(); L=[]
    for y,w,h in((.04,.058,.176),(-.02,.066,.146),(-.080,.080,.112),(-.135,.089,.086)): L.append([bm.verts.new(P(x,y,z)) for x,z in((-w,.055),(w,.055),(w*.96,h*.80),(w*.45,h),(-w*.6,h),(-w*.96,h*.90))])
    for A,B in zip(L,L[1:]):
        for i in range(6): bm.faces.new((A[i],A[(i+1)%6],B[(i+1)%6],B[i]))
    bm.faces.new(L[0]); bm.faces.new(L[-1]); o=obj(bm,'peito','pele',.010,3); dg=bpy.context.evaluated_depsgraph_get(); arvp=BVHTree.FromObject(o,dg)
    # dedos: o dedão do lado de dentro
    for x,w,c,h,y0 in((-.058,.064,.084,.058,-.130),(-.006,.033,.070,.047,-.130),(.026,.031,.063,.044,-.127),(.055,.028,.055,.040,-.122),(.081,.025,.046,.036,-.114)):
        RR=R@rot(5,0,l*(x*70)); caixa(P(x,y0-c/2+.012,.055+h/2),(w,c+.02,h),'pele',.009,RR,seg=3); caixa(P(x,y0-c+.012,.055+h*.44),(w*.98,.026,h*.86),'pele',.009,RR,seg=3)
        caixa(P(x+.0005,y0-c+.014,.055+h*.985),(w*.62,.021,.006),'unha',.002,R@rot(14,0,l*x*70))
    # sola em três cores: contorno do pé, mais larga na frente
    ct=[]
    for i in range(56):
        a=2*math.pi*i/56; c,s=math.cos(a),math.sin(a); k=(abs(c)**3.6+abs(s)**3.6)**(-1/3.6); y=-.047+s*k*.176; w=.096-.015*max(0,min(1,(y+.02)/.12)); ct.append((c*k*w+.004,y))
    for m,z0,z1,f in(('azul',0,.018,.985),('amarelo',.018,.029,1.0),('verde',.029,.054,.99)):
        bm=bmesh.new(); A=[bm.verts.new(P(x*f,(y+.045)*f-.045,z0)) for x,y in ct]; B=[bm.verts.new(P(x*f,(y+.045)*f-.045,z1)) for x,y in ct]; bm.faces.new(A); bm.faces.new(B)
        for i in range(56): bm.faces.new((A[i],A[(i+1)%56],B[(i+1)%56],B[i]))
        obj(bm,'sola',m,.004,2)
    # tiras: saem do vão do dedão e abrem para os lados
    no=P(-.028,-.120,.106)
    for lado,cor in((1,'azul'),(-1,'amarelo')):
        pts=[];nn=[]
        for i in range(25):
            t=i/24; k=min(1,t/.55); x=-.028+(lado*(.089-.010*k)+.028)*k; y=-.122+.17*t; h=arvp.ray_cast(P(x*.93,y,.4),V((0,0,-1))); alto=h[0].z if h[0] else .1
            if t<=.55: zq=alto; z=zq+.003
            else: z=zq+(.046-zq)*(t-.55)/.45; x-=lado*.013*(t-.55)/.45
            d=max(0,min(1,(t-.42)/.2)); pts.append(P(x+lado*.003*d,y,z)); nn.append((V((0,0,1))*(1-d)+(R@V((l*lado,0,0)))*d+V((0,0,.12))).normalized())
        for _ in range(3): pts=[pts[0]]+[(pts[i-1]+pts[i]*2+pts[i+1])/4 for i in range(1,24)]+[pts[-1]]
        fita(pts[:12],nn[:12],.042,.010,'verde'); fita(pts[11:],nn[11:],.038,.009,cor)
        p=pts[8]; n_=nn[8]; t=(pts[9]-pts[7]).normalized(); s=t.cross(n_).normalized(); n_=s.cross(t); c=p+n_*.0112
        bm=bmesh.new(); f=bm.faces.new([bm.verts.new(c+t*a*.0205+s*b*.0155) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]); lay=bm.loops.layers.uv.verify()
        for lp,u in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): lp[lay].uv=u
        obj(bm,'band','bandeira',normais=False)
    caixa(no+V((0,0,-.004)),(.030,.030,.024),'verde',.006,R@rot(-25,0,45))
    K=Matrix.Translation((cx,cy,0))@Matrix.Scale(KP,4)@Matrix.Translation((-cx,-cy,0))
    for o in set(sc.objects)-antes: o.matrix_world=K@o.matrix_world
    marca('pe'+('_e' if l>0 else '_d'))
PES={-1:(-.200,-.004,-27),1:(.200,-.004,27)}; KP=.94
for l in(-1,1): pe(l,*PES[l])
marca('pe')

# ---------- estúdio ----------
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA'):
    try: pr.compute_device_type=t; pr.refresh_devices(); break
    except Exception as e: print(e)
for d in pr.devices: d.use=d.type!='CPU'
sc.cycles.device='GPU'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.36,.40,1); w.node_tree.nodes['Background'].inputs[1].default_value=.27
sc.render.film_transparent=True
co=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(co); sc.camera=co; co.data.sensor_fit='VERTICAL'; co.data.angle=math.radians(32)
luzes=[]
def area(nome,e,tam,cor,az,al,dist):
    l=bpy.data.lights.new(nome,'AREA'); l.energy=e; l.size=tam; l.color=cor; o=bpy.data.objects.new(nome,l); sc.collection.objects.link(o); luzes.append((o,az,al,dist))
# as luzes acompanham a câmera, para todos os ângulos saírem claros
area('chave',118,1.3,(1,.93,.84),-32,40,3.2); area('enche',17,2.2,(.85,.92,1),48,12,3.4); area('contra',48,1.0,(1,.95,.88),155,45,3.0); area('contra2',26,1.0,(.8,.88,1),-140,30,3.0)
def pos(az,al,d,alvo): a,e=math.radians(az),math.radians(al); return V(alvo)+V((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*d
VISTAS={'frente':(0,14,(0,0,.875),3.75),'lado_e':(80,14,(0,0,.875),3.75),'tras':(150,14,(0,0,.875),3.75),'lado_d':(-105,14,(0,0,.875),3.75),'canto':(-38,14,(0,0,.875),3.75),'rosto':(-14,5,(0,-.03,1.42),1.45)}
if arg[0]=='andar': exec(compile(open(os.path.join(AQUI,'andar.py'),encoding='utf8').read(),'andar.py','exec')); sys.exit()
teste=arg[0]=='teste'; quais=[a for a in arg[1:] if a in VISTAS] or list(VISTAS)
sc.cycles.samples=48 if teste else 256; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=.12
sc.render.resolution_x,sc.render.resolution_y=(560,960) if teste else (1120,1920)
dg=bpy.context.evaluated_depsgraph_get(); tt=0
for o in sc.objects:
    if o.type in('MESH','CURVE'): m=o.evaluated_get(dg).to_mesh(); m.calc_loop_triangles(); tt+=len(m.loop_triangles)
print('TRIANGULOS',tt,'OBJETOS',len(sc.objects))
for q in quais:
    az,al,alvo,d=VISTAS[q]; co.location=pos(az,al,d,alvo); co.rotation_euler=(V(alvo)-co.location).to_track_quat('-Z','Y').to_euler()
    for o,a,e,di in luzes: o.location=pos(az+a,e,di,(0,0,1.0)); o.rotation_euler=(V((0,0,1.0))-o.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=os.path.join(S,('t_' if teste else 'f_')+q+'.png'); bpy.ops.render.render(write_still=True)
if not teste: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQUI,'amostra.blend'))
