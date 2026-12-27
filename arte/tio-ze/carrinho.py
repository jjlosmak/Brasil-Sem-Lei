# Piloto de comparação: carrinho do Tio Zé modelado por script no Blender 4.5.
# blender -b --factory-startup -P carrinho.py -- <modo: teste|final|glb|tudo>
import bpy, bmesh, math, sys, os, random
import numpy as np
from mathutils import Vector, Matrix
AQUI=os.path.dirname(os.path.abspath(__file__)); modo=sys.argv[-1]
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
def coxinha_pao(c,ang=0,comp=.26,rec=True,inc=0):
    """cachorro-quente completo"""
    R=Matrix.Rotation(math.radians(ang),3,'Z')@Matrix.Rotation(math.radians(inc),3,'X'); C=Vector(c); P=lambda x,y,z:C+R@Vector((x,y,z))
    caixa(P(0,0,.02),(comp,.115,.04),'pao',.014,R,2)
    caixa(P(0,-.05,.055),(comp,.032,.07),'pao',.013,R,2); caixa(P(0,.05,.06),(comp,.032,.08),'pao',.013,R,2)
    if rec:
        caixa(P(0,0,.055),(comp-.02,.07,.03),'miolo',.004,R); caixa(P(0,0,.082),(comp+.05,.055,.05),'salsicha',.016,R,2)
        n=int(comp/.032)
        for i in range(n):
            x=-comp/2+.016+i*comp/n; caixa(P(x,(.012 if i%2 else -.012),.112),(comp/n+.004,.02,.014),'mostarda' if i%2 else 'ketchup',.004,R)
        for i in range(12): caixa(P(random.uniform(-.45,.45)*comp,random.choice((-.032,.032))+random.uniform(-.006,.006),.1),(.012,.012,.012) if i%3 else (.045,.008,.008),('milho','alface','batata')[i%3],.002,R@Matrix.Rotation(random.random()*3,3,'Z'))

# ---------- CARRINHO (frente = -Y, chão z=0) ----------
W,D=2.2,1.1; Z0,Z1=.46,1.12
caixa((0,0,(Z0+Z1)/2),(W-.06,D-.06,Z1-Z0),'creme',.015)
caixa((0,0,Z0),(W,D,.07),'vermelho',.018)
for x in(-W/2+.04,W/2-.04):
    for y in(-D/2+.04,D/2-.04): caixa((x,y,(Z0+Z1)/2),(.08,.08,Z1-Z0),'inox',.014)
# laterais em ripas de madeira
for s in(-1,1):
    for i in range(6): caixa((s*(W/2-.02),0,Z0+.085+i*.097),(.03,D-.17,.09),'madeira',.008)
# placa da frente
caixa((0,-D/2+.005,.79),(1.86,.05,.56),'vermelho',.016); 
for z in(.53,1.05): caixa((0,-D/2-.02,z),(1.9,.035,.035),'plast_am',.008)
for x in(-.935,.935): caixa((x,-D/2-.02,.79),(.035,.035,.55),'plast_am',.008)
texto('HOT DOG',0,-D/2-.018,.85,.04,.035,'creme'); texto('DO TIO ZÉ',0,-D/2-.018,.61,.0155,.02,'plast_am',bev=.002)
# tampo inox com borda e xadrez
caixa((0,0,1.16),(W+.1,D+.1,.07),'inox',.02,seg=2); caixa((0,-D/2-.06,1.16),(W+.12,.02,.085),'vermelho',.008)
T=1.195
# rodas com raios
for x in(-.68,.68):
    for y in(-.42,.42):
        anel((x,y,.29),.225,.29,.085,16,'borracha'); anel((x,y,.29),.19,.23,.06,16,'vermelho'); prisma((x,y,.29),.055,.12,8,'inox','Y')
        for k in range(4): 
            a=math.pi*k/4+.2; barra((x+.2*math.cos(a),y,.29+.2*math.sin(a)),(x-.2*math.cos(a),y,.29-.2*math.sin(a)),.028,'vermelho',.005)
    barra((x,-.42,.29),(x,.42,.29),.04,'ferro'); caixa((x,-.3,.41),(.09,.06,.1),'ferro'); caixa((x,.3,.41),(.09,.06,.1),'ferro')
# puxador
for y in(-.38,.38): barra((W/2,y,.98),(W/2+.3,y,1.08),.04,'inox')
barra((W/2+.3,-.42,1.08),(W/2+.3,.42,1.08),.055,'madeira',.014)
# botijão embaixo, com mangueira
prisma((0,.05,.26),.15,.26,10,'azul',bev=.03); prisma((0,.05,.42),.085,.07,8,'azul'); prisma((0,.05,.1),.12,.06,10,'azul')
# prateleira lateral dobrável (esquerda)
caixa((-W/2-.24,-.02,1.1),(.4,.8,.035),'madeira',.01)
for y in(-.32,.28): barra((-W/2-.01,y,.82),(-W/2-.36,y,1.08),.03,'ferro')
# porta-guardanapo e hot dog servido
caixa((-W/2-.26,.22,1.17),(.15,.13,.11),'inox',.012); caixa((-W/2-.26,.22,1.235),(.11,.09,.05),'papel',.004)
caixa((-W/2-.24,-.14,1.125),(.34,.2,.015),'papel',.004,(0,0,12)); coxinha_pao((-W/2-.24,-.14,1.132),12,.27)
# cubas quentes
caixa((-.5,-.12,T+.035),(.86,.6,.07),'inox',.014)
for x,conteudo in((-.71,'salsicha'),(-.29,'molho')):
    for dx,dy,sx,sy in((0,-.23,.36,.025),(0,.23,.36,.025),(-.17,0,.025,.44),(.17,0,.025,.44)): caixa((x+dx,-.12+dy,T+.095),(sx,sy,.06),'inox',.006)
    caixa((x,-.12,T+.075),(.33,.44,.02),'molho',.0)
    if conteudo=='salsicha':
        for i in range(6): caixa((x+random.uniform(-.01,.01),-.29+i*.068,T+.105),(.27,.052,.05),'salsicha',.017,(0,random.uniform(-3,3),random.uniform(-5,5)),2)
    else:
        for i in range(26): caixa((x+random.uniform(-.14,.14),-.12+random.uniform(-.19,.19),T+.09),(.035,.035,.02),('molho','alface','ketchup','milho')[i%4],.004,(0,0,random.random()*90))
barra((-.29,-.05,T+.1),(-.17,.17,T+.33),.018,'inox'); 
# molhos em bisnagas
for i,(c,x) in enumerate((('ketchup',-.03),('mostarda',.095),('maionese',.22))):
    y=-.46; prisma((x,y,T+.09),.045,.18,8,c,bev=.012); prisma((x,y,T+.2),.034,.03,8,c,r2=.024,bev=0); prisma((x,y,T+.245),.014,.07,6,c,r2=.005,bev=0)
# potes: batata palha, milho, vinagrete
for i,(c,x) in enumerate((('batata',-1.0),('milho',-.82),('alface',-.64))):
    caixa((x,-.47,T+.045),(.15,.13,.09),'inox',.012,afina=(1.08,1.08))
    for k in range(16): caixa((x+random.uniform(-.055,.055),-.47+random.uniform(-.045,.045),T+.095+random.uniform(0,.02)),(.05,.01,.01) if c=='batata' else (.02,.02,.018),c,.002,(random.random()*30,random.random()*40,random.random()*180))
# vitrine de vidro com pães
vx,vy,vw,vd,vh=.66,-.02,.74,.62,.46
caixa((vx,vy,T+.02),(vw,vd,.04),'inox'); caixa((vx,vy,T+vh),(vw+.03,vd+.03,.035),'vermelho',.012)
for sx in(-1,1):
    for sy in(-1,1): caixa((vx+sx*(vw/2-.015),vy+sy*(vd/2-.015),T+vh/2),(.03,.03,vh),'inox',.006)
caixa((vx,vy,T+.235),(vw-.05,vd-.05,.014),'inox',.003)
for fz,qt in((T+.04,3),(T+.243,3)):
    for ix in range(qt):
        for iy in range(3):
            c=(vx-.22+ix*.22+random.uniform(-.01,.01),vy-.18+iy*.17,fz)
            if fz>T+.2 and iy==0: coxinha_pao(c,90+random.uniform(-8,8),.17)
            else: caixa((c[0],c[1],fz+.045),(.17,.13,.09),'pao',.032,(0,0,random.uniform(-8,8)),2,afina=(.86,.8))
for a in((vx,vy-vd/2+.012,vw-.06,.006),(vx,vy+vd/2-.012,vw-.06,.006)): caixa((a[0],a[1],T+vh/2),(a[2],a[3],vh-.06),'vidro',0)
for s in(-1,1): caixa((vx+s*(vw/2-.012),vy,T+vh/2),(.006,vd-.06,vh-.06),'vidro',0)
# latas em cima da vitrine
for i,(c,x) in enumerate((('verde',.45),('ketchup',.58),('verde',.71),('mostarda',.84))): prisma((x,-.1,T+vh+.085),.04,.125,8,c,bev=.01); prisma((x,-.1,T+vh+.15),.032,.008,8,'inox',bev=0)

# ---------- GUARDA-SOL ----------
px,py=.12,.2; barra((px,py,T),(px,py,2.98),.055,'inox',.012); prisma((px,py,T+.03),.09,.06,8,'ferro')
R=[(.0,2.98),(.55,2.86),(1.12,2.66),(1.5,2.5)]; N=8
def pt(i,r,z): a=2*math.pi*(i+.5)/N; return Vector((px+r*math.cos(a),py+r*math.sin(a),z))
for i in range(N):
    for cor,m in(('t','lona_v' if i%2 else 'lona_a'),):
        bm=bmesh.new(); lay=bm.loops.layers.uv.new('UVMap')
        for esp in(0,-.022):
            for k in range(3):
                vs=[pt(i,*R[k]),pt(i,*R[k+1]),pt(i+1,*R[k+1]),pt(i+1,*R[k])] if k else [pt(i,*R[0]),pt(i,*R[1]),pt(i+1,*R[1])]
                f=bm.faces.new([bm.verts.new(q+Vector((0,0,esp))) for q in (vs if esp==0 else vs[::-1])])
        # aba com recorte em blocos
        a,b=pt(i,*R[3]),pt(i+1,*R[3]); d=(b-a); u=d.normalized(); nrm=Vector((u.y,-u.x,0)); 
        fim_o=bm; me=bpy.data.meshes.new(m)
        bm.normal_update()
        for f in bm.faces:
            c0=f.verts[0].co; e=u; g=f.normal.cross(e)
            for l in f.loops: l[lay].uv=((l.vert.co-a).dot(e)*PXM/64,(l.vert.co-a).dot(g)*PXM/64)
        bm.to_mesh(me); bm.free(); me.materials.append(MATS[m]); o=bpy.data.objects.new(m,me); modelo.objects.link(o); PECAS.append(o)
        q=6; Rm=Matrix((u,Vector((-u.y,u.x,0)),Vector((0,0,1)))).transposed()
        for k in range(q):
            c=a+d*((k+.5)/q); h=.17 if k%2 else .125; caixa(c+Vector((0,0,-h/2+.012)),(d.length/q+.002,.022,h),m,.004,Rm)
        caixa((a+b)/2+Vector((0,0,-.02)),(d.length,.028,.03),'creme',.005,Rm)
        # varetas e lâmpadas
        barra(pt(i,.04,2.93),pt(i,1.47,2.475),.02,'madeira',.004); barra(pt(i,.05,2.45),pt(i,.75,2.745),.016,'ferro',.003)
        for k in range(3):
            c=a+d*((k+.5)/3); z=2.33-.05*(1-abs(k-1)); ci=c-Rm@Vector((0,-.05,0)) ; ci=Vector((c.x*.95+px*.05,c.y*.95+py*.05,z))
            caixa(ci,(.05,.05,.06),'lampada',.012); caixa(ci+Vector((0,0,.045)),(.032,.032,.035),'preto',.004); barra(ci+Vector((0,0,.05)),(ci.x,ci.y,2.5),.007,'preto',0)
prisma((px,py,3.01),.05,.09,8,'vermelho',r2=.02); prisma((px,py,2.45),.06,.06,8,'ferro')

# ---------- EM VOLTA ----------
# isopor com latas
ix,iy=-1.62,.2; caixa((ix,iy,.2),(.62,.44,.4),'isopor',.03,seg=2); caixa((ix,iy+.02,.43),(.66,.48,.07),'isopor',.02,(3,0,0),2); caixa((ix,iy-.225,.24),(.3,.012,.13),'azul',.003); texto('GELADO',ix,iy-.228,.24,.0072,.014,'papel',bev=0)
# engradado de refrigerante
ex,ey=1.62,.12; 
for z in(.05,.17,.29):
    for s in(-1,1): caixa((ex,ey+s*.19,z),(.56,.025,.07),'plast_v',.006); caixa((ex+s*.27,ey,z),(.025,.38,.07),'plast_v',.006)
for s in(-1,1):
    for t in(-1,1): caixa((ex+s*.27,ey+t*.19,.17),(.045,.045,.34),'plast_v',.008)
caixa((ex,ey,.03),(.54,.36,.03),'plast_v')
for i in range(4):
    for j in range(3):
        c=(ex-.19+i*.127,ey-.12+j*.12); prisma((*c,.17),.045,.26,8,'refri',bev=.01); prisma((*c,.35),.043,.1,8,'refri',r2=.017,bev=0); prisma((*c,.42),.018,.05,8,'refri',bev=0); prisma((*c,.45),.024,.02,8,'plast_am' if (i+j)%2 else 'inox',bev=0)
# cavalete com o preço
RC=Matrix.Rotation(math.radians(-12),3,'X'); piv=Vector((1.5,-.75,0)); rz=Matrix.Rotation(math.radians(-14),3,'Z')
ant=cav=len(PECAS)
caixa((1.5,-.75,.45),(.6,.045,.78),'madeira',.012); caixa((1.5,-.778,.47),(.5,.02,.62),'lousa',.004)
texto('COMPLETO',1.5,-.788,.65,.0092,.014,'giz',bev=0); texto('R$ 5',1.5,-.788,.43,.0185,.014,'milho',bev=0); caixa((1.5,-.79,.55),(.38,.018,.012),'giz',0); caixa((1.5,-.79,.29),(.38,.018,.012),'giz',0)
for o in PECAS[ant:]:
    for w in o.data.vertices: w.co=rz@(RC@(w.co-piv))+piv
ant=len(PECAS); caixa((1.5,-.45,.42),(.56,.04,.8),'madeira',.012); 
for o in PECAS[ant:]:
    for w in o.data.vertices: w.co=rz@(Matrix.Rotation(math.radians(10),3,'X')@(w.co-Vector((1.5,-.45,0)))+Vector((1.5,-.45,0))-piv)+piv
# ao lado do carrinho, para não ficar no caminho de quem passa pela calçada
for o in PECAS[cav:]:
    for w in o.data.vertices: w.co+=Vector((.72,.42,0))
# banquinho de plástico
bx,by=-2.13,-.2; caixa((bx,by,.46),(.36,.36,.045),'plast_am',.014,(0,0,18),2)
for s in(-1,1):
    for t in(-1,1): barra((bx+s*.16,by+t*.16,0),(bx+s*.12,by+t*.12,.45),.045,'plast_am',.01)

# ---------- TIO ZÉ ----------
ini=len(PECAS)
for s in(-1,1):
    caixa((s*.13,0,.42),(.215,.24,.66),'jeans',.03,afina=(1.06,1.04)); caixa((s*.13,-.03,.06),(.22,.34,.12),'sapato',.03,seg=2); caixa((s*.13,-.03,.012),(.235,.36,.03),'borracha',.006)
caixa((0,0,1.08),(.54,.3,.72),'camisa',.05,seg=2,afina=(1.06,1)); caixa((0,.005,.78),(.55,.31,.07),'sapato',.012)
caixa((0,-.165,1.0),(.44,.03,.62),'avental',.012,(1.5,0,0)); caixa((0,-.185,.86),(.26,.02,.17),'avental',.008); caixa((0,-.197,.945),(.27,.012,.022),'creme',.003)
texto('ZÉ',0,-.182,1.17,.017,.01,'creme',bev=.001)
for s in(-1,1): barra((s*.17,-.165,1.29),(s*.13,-.1,1.47),.045,'avental',.006,.02); caixa((s*.09,-.13,1.45),(.15,.07,.05),'camisa',.014,(20,s*24,s*8))
caixa((0,0,1.48),(.2,.19,.1),'pele',.03)
# braços: ombro, cotovelo, punho
def braco(o,c,p,s):
    o,c,p=map(Vector,(o,c,p)); m=o.lerp(c,.72); barra(o-(c-o)*.08,m,.2,'camisa',.035); barra(o.lerp(c,.66),o.lerp(c,.78),.212,'camisa',.014); barra(m,c+(c-o)*.03,.155,'pele',.03); barra(c-(p-c)*.08,p,.145,'pele',.03)
    d=(p-c).normalized(); q=p+d*.055; Rm=d.to_track_quat('Z','X').to_matrix(); caixa(q,(.15,.1,.12),'pele',.026,Rm,2); 
    for k in range(4): caixa(q+Rm@Vector((-.056+k*.0375,-.012 if s>0 else .012,.085)),(.033,.08,.075),'pele',.012,Rm)
    caixa(q+Rm@Vector((s*.09,0,.02)),(.04,.055,.09),'pele',.012,Rm); return q+Rm@Vector((0,0,.11)),Rm
mE,_=braco((-.35,0,1.36),(-.43,-.14,1.08),(-.27,-.5,1.23),1)
mD,_=braco((.35,0,1.36),(.46,-.12,1.09),(.2,-.46,1.33),-1)
# relógio e pano no ombro
barra((-.315,-.4,1.19),(-.3,-.44,1.205),.16,'preto',.01)
caixa((.2,-.02,1.475),(.17,.36,.03),'papel',.01,(0,10,0)); caixa((.2,-.185,1.38),(.17,.03,.2),'papel',.01); caixa((.2,-.2,1.31),(.172,.012,.025),'vermelho',.002)
# cachorro-quente numa mão e pegador na outra
coxinha_pao((mE.x+.02,mE.y-.03,mE.z+.005),16,.28)
for s in(-1,1): barra((mD.x,mD.y+.03,mD.z+.03),(mD.x+s*.035-.05,mD.y-.24,mD.z-.05),.014,'inox',.003,.026)
caixa((mD.x-.05,mD.y-.25,mD.z-.055),(.23,.05,.05),'salsicha',.017,(0,8,10),2)
# cabeça
ant=len(PECAS); H=1.79
caixa((0,0,H),(.5,.47,.52),'pele',.055,seg=2)
for s in(-1,1):
    caixa((s*.265,.02,H-.01),(.05,.1,.13),'pele',.018,seg=2); caixa((s*.283,.01,H-.01),(.02,.055,.075),'pele_esc',.006)
    caixa((s*.252,-.03,H+.09),(.025,.3,.17),'cabelo',.008); caixa((s*.25,-.1,H-.14),(.045,.29,.26),'cabelo',.016)
    # olho: branco, íris, brilho, pálpebra, sobrancelha
    caixa((s*.115,-.235,H+.035),(.125,.02,.085),'branco',.008); caixa((s*.115-.012,-.247,H+.03),(.052,.012,.068),'iris',.004); caixa((s*.115-.026,-.254,H+.048),(.016,.006,.016),'branco',0)
    caixa((s*.115,-.243,H+.078),(.14,.035,.026),'pele_esc',.008,(0,0,0)); caixa((s*.115,-.241,H-.014),(.12,.025,.016),'pele_esc',.006); caixa((s*.118,-.252,H+.122),(.155,.045,.04),'cabelo',.012,(0,s*1,0))
    caixa((s*.165,-.236,H-.065),(.1,.03,.07),'pele',.02,seg=2)  # bochecha do sorriso
caixa((0,.235,H+.0),(.46,.03,.36),'cabelo',.014)
caixa((0,-.262,H-.02),(.085,.09,.12),'pele',.024,(-8,0,0),2,afina=(.7,.6)); caixa((0,-.27,H-.065),(.115,.08,.05),'pele',.018,seg=2)
# barba em mechas, bigode, sorriso
caixa((0,-.2,H-.245),(.44,.14,.12),'cabelo',.03,seg=2); caixa((0,-.225,H-.235),(.3,.07,.08),'cabelo',.02)
for i in range(7): caixa((-.18+i*.06,-.262-.012*(i%2),H-.272-.012*(3-abs(i-3))),(.066,.05,.14+.012*(3-abs(i-3))),'cabelo',.014)
for s in(-1,1): caixa((s*.19,-.225,H-.165),(.09,.06,.13),'cabelo',.016); caixa((s*.068,-.268,H-.1),(.135,.06,.042),'cabelo',.016,(0,s*12,0),2)
caixa((0,-.255,H-.158),(.2,.04,.06),'labio',.012); caixa((0,-.274,H-.148),(.15,.014,.026),'branco',.003)
# boné
caixa((0,.01,H+.265),(.54,.52,.13),'bone',.03,seg=2); caixa((0,.02,H+.345),(.47,.45,.09),'bone',.035,seg=2,afina=(.86,.86)); caixa((0,.02,H+.4),(.05,.05,.03),'creme',.008)
caixa((0,-.37,H+.232),(.47,.33,.035),'bone',.012,(-7,0,0),2); caixa((0,-.268,H+.3),(.19,.02,.11),'creme',.006); caixa((0,-.28,H+.3),(.12,.012,.03),'salsicha',.004); caixa((0,-.284,H+.303),(.1,.01,.01),'mostarda',.002)
Rh=Matrix.Rotation(math.radians(-14),3,'Z')@Matrix.Rotation(math.radians(5),3,'X')@Matrix.Rotation(math.radians(-3),3,'Y'); ph=Vector((0,0,1.5))
for o in PECAS[ant:]:
    for w in o.data.vertices: w.co=Rh@(w.co-ph)+ph
Rz=Matrix.Rotation(math.radians(-13),3,'Z')
for o in PECAS[ini:]:
    for w in o.data.vertices: w.co=Rz@w.co+Vector((-.42,.98,.03))

tris=sum(len(p.vertices)-2 for o in PECAS for p in o.data.polygons); print('TRIANGULOS',tris,'PECAS',len(PECAS))
# ---------- junta tudo num objeto ----------
bpy.ops.object.select_all(action='DESELECT')
for o in PECAS:o.select_set(True)
bpy.context.view_layer.objects.active=PECAS[0]; bpy.ops.object.join(); obj=bpy.context.object; obj.name='CarrinhoTioZe'; obj.data.name='CarrinhoTioZe'

exec(open(os.path.join(AQUI,'cena.py'),encoding='utf8').read())
