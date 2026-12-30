# Armas do jogo, modeladas por script. Desenhos próprios, sem marca nem modelo real; só as formas grandes, sem peças miúdas.
# blender -b --factory-startup -P arte/armas/modelo.py -- folha [amostras]   (imagem para conferir, em saida/)
# blender -b --factory-startup -P arte/armas/modelo.py -- exportar           (grava assets/modelos/armas.js)
# Medidas do jogo: cano para -Y, cima +Z, mão na origem. Os comprimentos são os de WEAPON_FORMS (js/combat.js), para tiro e mão continuarem no lugar.
import bpy,bmesh,math,sys,os,json,base64
import numpy as np
from mathutils import Vector as V,Matrix
AQUI=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(AQUI,'saida'); os.makedirs(S,exist_ok=True)
arg=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['folha']
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def srgb(h): return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
M={}
def mat(nome,cor,cor2=None,rough=.45,metal=0,gasto=0,veio=False,escala=60):
    """cor2 = segunda cor da mancha; gasto = quina clara de uso; veio = madeira"""
    m=bpy.data.materials.new(nome); m.use_nodes=True; N,K=m.node_tree.nodes,m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); K.new(tc.outputs['Object'],mp.inputs[0]); mp.inputs['Scale'].default_value=(escala,escala*(.10 if veio else 1),escala)
    n=N.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=5; n.inputs['Scale'].default_value=1; n.inputs['Distortion'].default_value=.8 if veio else 0; K.new(mp.outputs[0],n.inputs[0])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[1].position=.64; r.color_ramp.elements[0].color=srgb(cor2 or cor); r.color_ramp.elements[1].color=srgb(cor); K.new(n.outputs[0],r.inputs[0]); saida=r.outputs[0]
    if gasto:
        bv=N.new('ShaderNodeBevel'); bv.samples=8; bv.inputs[0].default_value=.004; g=N.new('ShaderNodeNewGeometry'); d=N.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; K.new(bv.outputs[0],d.inputs[0]); K.new(g.outputs['Normal'],d.inputs[1])
        rr=N.new('ShaderNodeMapRange'); rr.inputs[1].default_value=.99; rr.inputs[2].default_value=.80; rr.inputs[3].default_value=0; rr.inputs[4].default_value=gasto; K.new(d.outputs['Value'],rr.inputs[0])
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; K.new(rr.outputs[0],x.inputs[0]); K.new(saida,x.inputs[6]); x.inputs[7].default_value=srgb('b9854f' if veio else 'aeb6bd'); saida=x.outputs[2]
    K.new(saida,b.inputs['Base Color']); M[nome]=m
mat('aco','34393f','2b3035',.36,.85,.55); mat('aco_claro','a3aab0','8d949b',.28,.9,.5); mat('polimero','272a2d','222427',.6,0,.22); mat('borracha','191a1b','141516',.8); mat('cano','23272b','1d2023',.32,.9,.4)
mat('madeira','8c4f25','5c2f14',.42,0,.35,True); mat('madeira_esc','6b3a1b','43210f',.42,0,.35,True); mat('oliva','59613c','4a5232',.6,0,.3); mat('grafite','4b5157','42474c',.5,.3,.4); mat('preto','0c0d0e',rough=.7)
mat('latao','c79a45','a87d31',.3,.9); mat('vidro','2f6f9a','1c4a6c',.08); mat('verde','4d5f33','3d4d28',.5,.2,.35); mat('taco','c9965a','a8743c',.4,0,0,True); mat('fita','2a2f36','20242a',.8); mat('vermelho','a3281f','8a2019',.5)
P=[]; PINTA=[False]
def poe(bm,m,bev=.003,seg=1,suave=38):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); me=bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); me.materials.append(M[m]); o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); o['pinta']=PINTA[0]
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(35); b.use_clamp_overlap=True
    o['suave']=suave; P.append(o); return o
def perfil(pts,larg,m,bev=.004,x=0,seg=1,fino=None):
    """contorno de lado (y,z) com a espessura em X; fino(y,z) devolve quanto a largura encolhe ali"""
    bm=bmesh.new(); A,B=[[bm.verts.new((x+l*larg/2*(fino(y,z) if fino else 1),y,z)) for y,z in pts] for l in(-1,1)]; n=len(pts); bm.faces.new(A); bm.faces.new(B)
    for i in range(n): bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    return poe(bm,m,bev,seg)
def bloco(y0,y1,z0,z1,larg,m,bev=.004,x=0,**k): return perfil([(y0,z0),(y1,z0),(y1,z1),(y0,z1)],larg,m,bev,x,**k)
def torno(anel,m,z=0,x=0,n=14,bev=0,eixo='Y',centro=(0,0,0),suave=38):
    """peça redonda: anel = [(posição no eixo, raio)]"""
    bm=bmesh.new(); L=[]
    for t,r in anel: L.append([bm.verts.new((x+r*math.cos(a),t,z+r*math.sin(a)) if eixo=='Y' else (centro[0]+r*math.cos(a),centro[1]+r*math.sin(a),t) if eixo=='Z' else (t,centro[1]+r*math.cos(a),centro[2]+r*math.sin(a))) for a in [2*math.pi*(i+.5)/n for i in range(n)]])
    for A,B in zip(L,L[1:]):
        for i in range(n): bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bm.faces.new(L[0]); bm.faces.new(L[-1]); return poe(bm,m,bev,suave=suave)
def cano(y0,y1,z,r,m='cano',boca=True,x=0,n=14):
    torno([(y0,r),(y1+.003,r),(y1,r-.002)],m,z,x,n)
    if boca: torno([(y1+.004,r*.62),(y1-.0008,r*.62)],'preto',z,x,n)
def fita(pts,larg,esp,m,fecha=False,x=0,bev=.0015):
    """barra que segue uma linha no plano de lado: guarda-mato, coronha vazada, alça"""
    n=len(pts); q=[V(p) for p in pts]; E,D=[],[]
    for i in range(n):
        a=q[i-1] if i or fecha else q[i]; b=q[(i+1)%n] if i<n-1 or fecha else q[i]; d1=(q[i]-a); d2=(b-q[i]); d=((d1.normalized() if d1.length else V((0,0)))+(d2.normalized() if d2.length else V((0,0)))).normalized(); no=V((-d.y,d.x)); k=1/max(.5,abs(no.dot(V((-(d2 if d2.length else d1).y,(d2 if d2.length else d1).x)).normalized())))
        E.append(q[i]+no*esp/2*k); D.append(q[i]-no*esp/2*k)
    bm=bmesh.new(); v=lambda p,l:bm.verts.new((x+l*larg/2,p.x,p.y)); R=[[v(E[i],-1),v(E[i],1),v(D[i],1),v(D[i],-1)] for i in range(n)]
    for i in range(n if fecha else n-1):
        A,B=R[i],R[(i+1)%n]
        for j in range(4): bm.faces.new((A[j],A[(j+1)%4],B[(j+1)%4],B[j]))
    if not fecha: bm.faces.new(R[0]); bm.faces.new(R[-1])
    return poe(bm,m,bev)
def pinta(f,*a,**k): PINTA[0]=True; o=f(*a,**k); PINTA[0]=False; return o
def frisos(y0,y1,n,z0,z1,larg,m,esp=.0022,inc=0):
    for i in range(n):
        y=y0+(y1-y0)*(i+.5)/n; w=(y1-y0)/n*.42
        for l in(-1,1): perfil([(y-w/2,z0),(y+w/2,z0),(y+w/2+inc,z1),(y-w/2+inc,z1)],esp,m,0,l*(larg/2))
def guarda(yf,yt,zc,zb,m,larg=.018):   # guarda-mato e gatilho
    fita([(yt,zc),(yt-.004,zb+.012),(yt-.016,zb),(yf+.016,zb),(yf+.003,zb+.014),(yf,zc)],larg,.0075,m); ym=(yf+yt)/2+.012
    perfil([(ym+.007,zc+.004),(ym-.007,zc+.004),(ym-.010,zc-.016),(ym-.017,zc-.034),(ym-.011,zc-.036),(ym-.002,zc-.018)],.012,'aco',.002)
def punho(m,topo=.075,base=-.105,larg=.052,prof=.074,inc=.036,dentes=True,placa=None):   # empunhadura inclinada para trás
    d=inc; y0,y1=-prof*.5,prof*.5
    o=perfil([(y0+.002,topo),(y1+.004,topo),(y1+.010,topo-.022),(y1+.002,topo-.045),(y1+d,base+.006),(y1+d-.004,base),(y0+d+.002,base),(y0+d-.002,base+.008),(y0+.010,topo-.085),(y0+.003,topo-.05)],larg,m,.009,seg=2)
    if placa:
        for l in(-1,1): perfil([(y0+.014,topo-.03),(y1-.010,topo-.03),(y1+d-.013,base+.022),(y0+d+.012,base+.022)],.007,placa,.003,l*larg/2)
    if dentes:
        for i in range(6):
            z=topo-.050-i*.0165; k=(topo-z)/(topo-base)*d
            for l in(-1,1): perfil([(y0+.015+k,z),(y1-.010+k,z),(y1-.010+k,z+.008),(y0+.015+k,z+.008)],.0035,m if not placa else placa,.0012,l*(larg/2+(.0035 if placa else 0)))
    return o
def mira(y,z,h=.016,m='aco',larg=.008,prof=.012): perfil([(y-prof/2,z),(y+prof/2,z),(y+prof*.2,z+h),(y-prof*.3,z+h)],larg,m,.001)
def alca(y,z,h=.014,larg=.034):
    for l in(-1,1): bloco(y-.006,y+.006,z-.002,z+h,larg*.32,'aco',.001,l*larg*.34)
    bloco(y-.006,y+.006,z-.002,z+h*.4,larg,'aco',.001)
def carregador(y,z0,z1,prof,larg,m,curva=0,inc=0,n=6,nervura=True):
    A,B=[],[]
    for i in range(n+1):
        t=i/n; yy=y-curva*t*t-inc*t; z=z0+(z1-z0)*t; gi=(2*curva*t+inc)/max(.01,abs(z1-z0)); A.append((yy-prof/2,z+prof/2*gi)); B.append((yy+prof/2,z-prof/2*gi))
    perfil(A+B[::-1],larg,m,.004)
    if nervura:
        q=lambda f:[(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f) for a,b in zip(A,B)][1:-1]
        for f in(.32,.64):
            for l in(-1,1): fita(q(f),.004,.007,m,x=l*larg/2,bev=.001)
    a,b=V(A[-1]),V(B[-1]); d=(b-a).normalized(); no=V((d.y,-d.x)); no=no if no.y<0 else -no
    perfil([tuple(a-d*.004),tuple(b+d*.004),tuple(b+d*.004+no*.012),tuple(a-d*.004+no*.012)],larg*1.14,'polimero' if m!='polimero' else 'borracha',.002)
def trilho(y0,y1,z,larg=.026):   # trilho de encaixe em cima
    bloco(y0,y1,z,z+.006,larg*.7,'aco',.001); n=max(3,round((y0-y1)/.019)); [bloco(y0-(y0-y1)*(i+.12)/n,y0-(y0-y1)*(i+.68)/n,z+.005,z+.012,larg,'aco',.001) for i in range(n)]
def soleira(y,z0,z1,larg,m='borracha',inc=0): perfil([(y,z0),(y+.016,z0-.001),(y+.016+inc,z1+.001),(y+inc,z1)],larg,m,.004)
def coronha_mad(m,comp=.30,alto=.158,baixo=.092,queda=.045,larg=.050,y=.045):
    f=lambda yy,zz:.74+.26*min(1,max(0,(yy-y)/(comp*.6)))
    pinta(perfil,[(y,alto-.004),(y+.05,alto-.012),(y+comp*.45,alto-.010),(y+comp,alto-.018),(y+comp+.008,baixo-queda-.055),(y+comp*.62,baixo-queda-.018),(y+.075,baixo-.012),(y,baixo)],larg,m,.011,seg=2,fino=f); soleira(y+comp-.001,baixo-queda-.054,alto-.019,larg*.98,'borracha',-.007)

# ---------- pistolas ----------
def pistola(end,st):
    z0,z1=.088,.146; corpo_='aco_claro' if st==1 else 'aco'; arm='aco_claro' if st==1 else 'polimero' if st==0 else 'grafite'; W=.056
    pinta(perfil,[(.062,z0),(-end+.006,z0),(-end+.004,z1-.014),(-end+.016,z1),(.058,z1),(.066,z1-.012)],W,corpo_,.007,seg=2)
    frisos(.050,.008,6,z0+.007,z1-.010,W,'cano' if st!=1 else 'aco',.0028,-.004); 
    if st: frisos(-end+.075,-end+.030,5,z0+.007,z1-.014,W,'cano' if st!=1 else 'aco',.0028,-.004)
    bloco(-.040,-.040-end*.22,z1-.030,z1+.0012,W*.56,'cano',.002,-W*.235)            # janela
    perfil([(.058,z0+.001),(.050,z0-.020),(.030,z0-.026),(-end*.62,z0-.026),(-end+.030,z0-.022),(-end+.024,z0+.001)],W*.86,arm,.005)
    if st!=1: [bloco(-end*.66-i*.016,-end*.66-i*.016-.008,z0-.031,z0-.024,W*.6,arm,.001) for i in range(3)]
    punho(arm,placa='madeira' if st==1 else None); guarda(-.110,-.034,.066,.018,arm)
    mg='aco' if st!=1 else 'aco_claro'
    if st==2: perfil([(.002,-.100),(.066,-.100),(.077,-.150),(.013,-.150)],.036,mg,.003); perfil([(.009,-.148),(.082,-.148),(.084,-.163),(.011,-.163)],.050,'polimero',.004)
    else: perfil([(-.006,-.103),(.075,-.103),(.077,-.117),(-.010,-.117)],.050,'polimero',.004)
    perfil([(.060,z0+.020),(.082,z0+.044),(.078,z0+.056),(.066,z0+.052),(.058,z0+.040)],.014,'aco',.002)
    if st==2:
        cano(-end+.045,-end-.002,.117,.0155); pinta(bloco,-end+.052,-end+.002,.094,.146,W*.96,'cano',.006,seg=2); cano(-end+.004,-end-.004,.117,.014)
        for i in range(2): bloco(-end+.040-i*.018,-end+.031-i*.018,.142,.1475,W*.55,'preto',.001)
    else: cano(-end+.02,-end-.004,.117,.0145)
    mira(-end+(.030 if st<2 else .062),z1,.011); alca(.044,z1,.012)

# ---------- escopetas ----------
def escopeta(end,st):
    md={0:'madeira_esc',1:'madeira',2:'polimero'}[st]; W=.060
    pinta(perfil,[(.052,.100),(.040,.090),(-.195,.090),(-.205,.104),(-.205,.170),(-.190,.180),(.030,.180),(.052,.160)],W,'aco' if st!=1 else 'cano',.008,seg=2)
    bloco(-.040,-.135,.128,.164,.004,'preto',.001,-W/2); bloco(-.044,-.131,.132,.160,.005,'aco_claro',.001,-W/2)
    cano(-.19,-end,.158,.0175); cano(-.19,-end*.80 if st else -end*.86,.119,.0165,boca=False); torno([(-end*.80-.018 if st else -end*.86-.018,.0185),(-end*.80+.010 if st else -end*.86+.010,.0185)],'aco',.119,bev=.003)
    a0,a1=-.215,-min(.40,end*.60)   # bomba
    pinta(perfil,[(a0,.092),(a1+.012,.088),(a1,.098),(a1,.134),(a0,.140)],.058,md,.012,seg=2); frisos(a0-.018,a1+.022,8 if st else 6,.094,.130,.058,'madeira_esc' if st==1 else 'preto' if st==2 else 'cano',.003)
    bloco(-end*.79 if st else -end*.82,(-end*.79 if st else -end*.82)-.022,.108,.170,.030,'aco',.004)
    guarda(-.125,-.036,.092,.036,'aco'); 
    if st==2:
        punho('polimero',topo=.095); pinta(perfil,[(.040,.166),(.105,.158),(.30,.160),(.306,.026),(.215,.060),(.105,.112),(.040,.104)],.044,'polimero',.009,seg=2); soleira(.303,.028,.158,.046)
        for i in range(5): bloco(-.215-(end-.27)*(i+.18)/5,-.215-(end-.27)*(i+.72)/5,.174,.1795,.016,'preto',.001)
        fita([(-.205,.180),(-end+.075,.180)],.030,.004,'aco')
        for i in range(4): torno([(.108,.0105),(.152,.0105)],'vermelho',eixo='Z',centro=(W/2+.011,-.035-i*.030,0),n=10); torno([(.098,.0112),(.111,.0112)],'latao',eixo='Z',centro=(W/2+.011,-.035-i*.030,0),n=10)
        bloco(-.018,-.142,.116,.136,.020,'polimero',.002,W/2+.006); trilho(.02,-.16,.180)
    else:
        punho(md,topo=.105,base=-.075,larg=.046,prof=.066,inc=.050,dentes=False); coronha_mad(md,.25 if st==0 else .31)
    torno([(-end+.012,.004),(-end+.020,.004)],'latao',.180); mira(-end+.016,.173,.006,'aco',.008,.02)

# ---------- submetralhadoras ----------
def sub(end,st):
    W=.066
    if st<3:   # micro: carregador dentro do punho
        c={0:'aco',1:'grafite',2:'aco_claro'}[st]; f=-end*.60
        pinta(perfil,[(.075,.088),(f,.088),(f-.006,.100),(f-.006,.168),(f+.010,.180),(.066,.180),(.080,.166)],W,c,.008,seg=2); bloco(.066,f+.02,.129,.134,W+.004,'cano',.001)
        punho('polimero',base=-.095,larg=.054); carregador(.040,-.090,-.215 if st else -.185,.050,.036,'aco',0,-.018); guarda(-.112,-.036,.090,.030,'polimero')
        cano(f+.01,-end,.140,.0165); torno([(f+.004,.026),(f-.030,.026),(f-.034,.022)],'aco',.140,bev=.002)
        bloco(-.050,-.118,.140,.168,.004,'preto',.001,-W/2); bloco(-.075,-.105,.178,.198,.016,'aco',.004)
        perfil([(-.175,.092),(-.222,.092),(-.216,.010),(-.206,-.002),(-.186,-.002),(-.178,.010)],.036,'polimero',.008,seg=2)
        mira(f+.022,.178,.018); alca(.050,.178,.014)
        if st==1: fita([(.076,.150),(.255,.150),(.262,.140),(.262,.035),(.250,.030)],.010,.009,'aco',x=.020); fita([(.076,.150),(.255,.150),(.262,.140),(.262,.035),(.250,.030)],.010,.009,'aco',x=-.020); bloco(.254,.266,.030,.062,.050,'aco',.002)
        if st==2: pinta(perfil,[(.074,.172),(.235,.168),(.240,.040),(.205,.044),(.150,.100),(.074,.100)],.040,'polimero',.007,seg=2); soleira(.237,.040,.168,.044); bloco(f+.02,f-.07,.106,.174,.050,'cano',.005); [bloco(f-.012-i*.018,f-.021-i*.018,.120,.160,.052,'preto',.001) for i in range(3)]
    else:
        c={3:'aco',4:'grafite',5:'aco_claro'}[st]; f=-end*.86
        pinta(perfil,[(.095,.096),(-.055,.092),(-.190,.092),(-.262,.092),(-.272,.104),(-.272,.166),(-.258,.180),(.080,.180),(.098,.166)],W,c,.009,seg=2)
        punho('polimero'); guarda(-.112,-.036,.092,.030,'polimero'); perfil([(-.192,.096),(-.262,.096),(-.258,.052),(-.196,.052)],.056,'aco',.004)
        carregador(-.228,.060,-.130,.048,.038,'aco' if st!=4 else 'polimero',.045 if st==4 else 0,.004 if st==4 else 0)
        pinta(perfil,[(-.268,.102),(f,.108),(f-.008,.118),(f-.008,.158),(f,.168),(-.268,.174)],.058,'polimero' if st!=5 else 'cano',.012,seg=2); n=4 if st<5 else 6
        for i in range(n):
            y=-.285+(f+.302)*(i+.5)/n
            for l in(-1,1): perfil([(y-.007,.124),(y+.007,.124),(y+.007,.152),(y-.007,.152)],.004,'preto',.0012,l*.029)
        cano(f+.01,-end,.140,.0155); torno([(-end+.045,.020),(-end+.006,.020),(-end+.002,.017)],'aco',.140,bev=.002)
        bloco(-.060,-.128,.138,.168,.004,'preto',.001,-W/2); torno([(W/2-.002,.007),(W/2+.024,.007)],'aco',eixo='X',centro=(0,-.150,.156),n=10,bev=.002); trilho(.070,-.250,.180)
        if st==3: fita([(.092,.158),(.280,.150),(.286,.040),(.262,.044),(.150,.112),(.092,.116)],.030,.014,'polimero',bev=.003); soleira(.284,.034,.156,.036)
        if st==4: cano(.09,.20,.142,.016,'aco',False); pinta(perfil,[(.150,.170),(.292,.168),(.296,.034),(.262,.038),(.205,.108),(.150,.112)],.042,'polimero',.008,seg=2); soleira(.294,.034,.168,.044)
        if st==5: pinta(perfil,[(.090,.174),(.280,.172),(.286,.030),(.236,.036),(.170,.096),(.090,.100)],.046,'polimero',.008,seg=2); soleira(.283,.030,.172,.048); perfil([(-.340,.108),(-.392,.108),(-.384,.022),(-.374,.012),(-.352,.012),(-.344,.022)],.034,'polimero',.007,seg=2)
        mira(-.255,.190,.020); alca(.045,.190,.018); mira(f+.018,.166,.030)

# ---------- fuzis ----------
def fuzil(end,st):
    if st<3:   # madeira
        md=('madeira_esc','madeira','madeira')[st]; W=.060; fh=-.27-(.17 if st else .13)
        perfil([(.085,.100),(-.262,.100),(-.268,.146),(.085,.146)],W,'aco',.004); pinta(perfil,[(.080,.144),(-.200,.144),(-.206,.152),(-.196,.174),(-.186,.181),(.060,.181),(.076,.172)],W*.88,'cano',.010,seg=2)
        for i in range(3): bloco(.030-i*.055,.018-i*.055,.150,.1835,W*.90,'aco',.003)
        bloco(-.078,-.158,.150,.170,.006,'preto',.001,-W*.43); perfil([(-.090,.156),(-.108,.156),(-.108,.166),(-.090,.166)],.034,'aco_claro',.003,-W*.60)
        pinta(perfil,[(-.262,.102),(-.285,.094),(fh+.02,.098),(fh,.108),(fh,.142),(-.262,.146)],.062,md,.012,seg=2); pinta(perfil,[(-.250,.150),(fh+.012,.150),(fh+.012,.170),(fh+.024,.184),(-.262,.186),(-.250,.172)],.046,md,.010,seg=2)
        for i in range(2): bloco(fh+.045+i*.045,fh+.022+i*.045,.1465,.1505,.064,'preto',.001)
        bloco(fh+.004,fh-.014,.098,.182,.050,'aco',.005); cano(fh,-end,.132,.0145); cano(fh,-end+.15,.168,.0105,'aco',False); perfil([(-end+.165,.122),(-end+.135,.122),(-end+.128,.176),(-end+.158,.180)],.030,'aco',.004)
        perfil([(-end+.098,.120),(-end+.070,.120),(-end+.076,.186),(-end+.090,.186)],.026,'aco',.003); mira(-end+.083,.184,.018,'aco',.007); torno([(-end+.046,.0195),(-end+.004,.0195),(-end,.016)],'aco',.132,bev=.002); torno([(-end+.004,.009),(-end-.001,.009)],'preto',.132)
        perfil([(-.200,.143),(-.264,.143),(-.264,.176),(-.246,.184),(-.216,.184),(-.200,.176)],.044,'aco',.003); alca(-.232,.182,.014); carregador(-.188,.104,-.118,.062,.036,'aco' if st!=0 else 'polimero',.066,.020,8); guarda(-.128,-.036,.102,.038,'aco'); punho(md,topo=.104,base=-.092,larg=.044,prof=.056,inc=.044,dentes=st==0)
        coronha_mad(md,.27 if st==0 else .30,.150,.104,.030,.046,.078)
    elif st<6:   # polímero
        W=.058; c={3:'aco',4:'grafite',5:'aco_claro'}[st]; fh=-end+.19
        pinta(perfil,[(.085,.118),(.070,.092),(-.050,.092),(-.160,.092),(-.238,.092),(-.244,.110),(-.244,.138),(.085,.138)],W,c,.006,seg=2); pinta(perfil,[(.088,.136),(-.246,.136),(-.246,.168),(-.232,.180),(.074,.180),(.088,.168)],W*.94,c,.007,seg=2)
        bloco(-.070,-.140,.146,.168,.004,'preto',.001,-W*.47); perfil([(.090,.170),(.112,.170),(.112,.180),(.090,.182)],.040,'aco',.002)
        perfil([(-.158,.096),(-.236,.096),(-.232,.062),(-.164,.062)],.052,c,.004); carregador(-.196,.070,-.122,.060,.034,'polimero' if st!=5 else 'aco',.026,.006,7)
        punho('polimero',topo=.095,inc=.044); guarda(-.128,-.036,.094,.034,'polimero')
        pinta(perfil,[(-.244,.104),(fh+.01,.108),(fh,.118),(fh,.168),(fh+.008,.178),(-.244,.180)],.060,'polimero' if st!=5 else 'grafite',.012,seg=2); n=5
        for i in range(n):
            y=-.262+(fh+.272)*(i+.5)/n
            for l in(-1,1): perfil([(y-.013,.128),(y+.013,.128),(y+.013,.140),(y-.013,.140)],.004,'preto',.0012,l*.030); perfil([(y-.013,.150),(y+.013,.150),(y+.013,.162),(y-.013,.162)],.004,'preto',.0012,l*.030)
        cano(fh+.01,-end,.144,.0140); torno([(-end+.052,.0195),(-end+.006,.0195),(-end+.002,.016)],'aco',.144,bev=.002); [bloco(-end+.044-i*.014,-end+.037-i*.014,.140,.148,.0405,'preto',0) for i in range(3)]
        perfil([(fh-.020,.130),(fh-.046,.130),(fh-.040,.186),(fh-.026,.186)],.024,'aco',.003); mira(fh-.033,.184,.026,'aco',.007)
        cano(.085,.20,.148,.0165,'aco',False)
        if st==3: fita([(.150,.166),(.292,.164),(.300,.044),(.276,.046),(.190,.122),(.150,.126)],.036,.014,'polimero',bev=.003); soleira(.297,.040,.168,.042); trilho(.070,-.236,.180); alca(.040,.192,.018)
        else: pinta(perfil,[(.140,.172),(.290,.170),(.298,.034),(.262,.038),(.215,.104),(.140,.116)],.046,'polimero',.009,seg=2); soleira(.294,.034,.170,.048)
        if st==4: fita([(.066,.180),(.050,.226),(-.120,.226),(-.150,.180)],.020,.013,'aco',bev=.003); mira(.040,.230,.012); 
        if st==5:
            trilho(.070,fh+.02,.180); perfil([(-.325,.110),(-.378,.110),(-.370,.012),(-.360,.000),(-.340,.000),(-.331,.012)],.036,'polimero',.008,seg=2)
            pinta(perfil,[(.030,.190),(-.070,.190),(-.070,.236),(-.058,.244),(.018,.244),(.030,.236)],.050,'polimero',.006,seg=2); bloco(.0305,.0285,.200,.236,.036,'vidro',0); bloco(-.0685,-.0705,.200,.236,.036,'vidro',0)
        elif st==4: pass
    else:   # precisão
        md={6:'oliva',7:'madeira',8:'grafite'}[st]; W=.052
        pinta(perfil,[(.080,.128),(-.190,.128),(-.196,.140),(-.196,.166),(-.184,.176),(.066,.176),(.080,.164)],W*.92,'cano',.011,seg=2); bloco(-.050,-.128,.146,.170,.006,'preto',.001,-W*.43)
        fr=-.46 if st<8 else -.50
        f=lambda y,z:.80+.20*min(1,max(0,(y-.06)/.18)) if y>.06 else 1
        pinta(perfil,[(.060,.148),(.085,.136),(.130,.140),(.300,.150),(.340,.146),(.346,.006),(.232,.036),(.150,.066),(.100,.074),(.072,.040),(.074,-.050),(.060,-.074),(.018,-.074),(.004,-.056),(-.010,.040),(-.034,.086),(-.160,.092),(fr+.03,.100),(fr,.114),(fr+.004,.142),(-.190,.146)],.056,md,.011,seg=2,fino=f)
        soleira(.341,.006,.146,.054); bloco(.170,.285,.146,.166,.040,md if st!=7 else 'madeira_esc',.007,seg=2)
        torno([(-.185,.0215),(-.30,.0185),(-end+.08,.0145),(-end+.004,.0145),(-end,.012)],'cano',.150); torno([(-end+.003,.007),(-end-.001,.007)],'preto',.150)
        if st!=7: pinta(torno,[(-end+.075,.0215),(-end+.010,.0215),(-end+.004,.017)],'aco',.150,bev=.002); [bloco(-end+.062-i*.018,-end+.052-i*.018,.144,.156,.0445,'preto',0) for i in range(3)]
        carregador(-.130,.098,.022 if st==7 else -.016,.074,.036,'aco',0,0,2,False); guarda(-.092,-.020,.090,.036,'aco'); perfil([(-.034,.086),(-.046,.086),(-.056,.054),(-.050,.052),(-.040,.068)],.010,'aco',.001)
        fita([(-.012,.160),(.030,.150)],.012,.012,'aco_claro',x=-.030); torno([(-.066,.0055),(-.024,.0055)],'aco_claro',eixo='X',centro=(0,.020,.146),n=10); torno([(-.080,.010),(-.074,.0125),(-.066,.0125),(-.060,.008)],'aco',eixo='X',centro=(0,.020,.146),n=12)
        for y in(-.012,-.128): bloco(y,y-.026,.172,.200,.026,'aco',.003); torno([(y+.002,.0275),(y-.028,.0275)],'aco',.224,bev=.002,n=16)
        pinta(torno,[(.110,.026),(.104,.029),(.056,.029),(.042,.0205),(-.150,.0205),(-.176,.0320),(-.246,.0335),(-.250,.031)],'cano',.224,n=18); torno([(.111,.022),(.105,.022)],'vidro',.224,n=16); torno([(-.246,.027),(-.2512,.027)],'vidro',.224,n=16)
        torno([(.244,.0125),(.262,.0125)],'aco',eixo='Z',centro=(0,-.062,0),n=12,bev=.002); torno([(.018,.0125),(.036,.0125)],'aco',eixo='X',centro=(0,-.062,.224),n=12,bev=.002)
        if st==8: [fita([(fr+.045,.104),(fr+.020,-.075),(fr+.020,-.105)],.012,.011,'aco',x=l*.034) for l in(-1,1)]; bloco(fr+.055,fr+.030,.092,.108,.084,'aco',.003)

# ---------- corpo a corpo e granada ----------
def taco(end,st):
    pinta(torno,[(.150,.020),(.146,.030),(.132,.031),(.124,.0195),(.02,.0205),(-.14,.0235),(-.32,.034),(-.52,.050),(-.70,.057),(-.84,.056),(-.885,.044),(-.900,.022)],'taco',0,n=18,suave=60); torno([(.118,.0225)]+[(.118-i*.0125,.0225+(.0016 if i%2 else 0)) for i in range(1,18)]+[(-.105,.0225)],'fita',0,n=14,suave=60)
    [torno([(y,r+.0012),(y-.012,r+.0018)],'vermelho',0,n=18) for y,r in((-.44,.0436),(-.470,.0460))]
def faca(end,st):
    perfil([(.074,.022),(.080,.004),(.074,-.020),(.050,-.017),(.022,-.021),(-.008,-.017),(-.040,-.020),(-.046,.020),(.020,.024)],.030,'polimero',.008,seg=2); [torno([(-.0165,.0055),(.0165,.0055)],'aco_claro',eixo='X',centro=(0,y,.001),n=10) for y in(.050,.014,-.022)]
    perfil([(-.044,-.034),(-.056,-.034),(-.056,.030),(-.044,.030)],.040,'aco',.004)
    bm=bmesh.new(); C=[(-.056,-.022,.024),(-.16,-.024,.026),(-.30,-.024,.026),(-.38,-.014,.022),(-.44,.004,.014),(-.470,.014,.0145)]; L=[]
    for y,b,t in C: m=b+(t-b)*.52; w=.0068 if y>-.46 else .001; L.append([bm.verts.new(q) for q in((0,y,b),(w,y,m),(w*.8,y,t),(-w*.8,y,t),(-w,y,m))])
    for A,B in zip(L,L[1:]):
        for i in range(5): bm.faces.new((A[i],A[(i+1)%5],B[(i+1)%5],B[i]))
    bm.faces.new(L[0]); bm.faces.new(L[-1]); pinta(poe,bm,'aco_claro',0,1,12)
def granada(end,st):
    # em pé na mão: o eixo segue o do jogo (Y), com o pino para trás
    n=16; pr=[(-.170,.030),(-.160,.052),(-.140,.066),(-.110,.075),(-.080,.077),(-.050,.074),(-.022,.062),(-.004,.042),(.004,.030)]; pinta(torno,pr,'verde',0,n=n,suave=60)
    [torno([(y+.0035,r),(y,r+.0035),(y-.0035,r)],'verde',0,n=n) for y,r in((-.140,.066),(-.110,.075),(-.080,.077),(-.050,.074),(-.022,.063))]
    torno([(.002,.027),(.028,.027),(.034,.020),(.046,.020)],'aco',0,n=12); perfil([(.050,.004),(.050,.026),(.030,.048),(-.010,.076),(-.070,.094),(-.100,.092),(-.100,.086),(-.068,.086),(-.012,.068),(.026,.040),(.038,.022),(.038,.004)],.026,'aco_claro',.002)
    pts=[(.036+.024*math.cos(a),-.044+.024*math.sin(a)) for a in [2*math.pi*i/12 for i in range(12)]]; fita(pts,.005,.005,'latao',True,x=.012,bev=0)

FORMAS={3:[(.27,0),(.34,1),(.43,2)],4:[(.63,0),(.82,1),(.74,2)],5:[(.39,0),(.43,1),(.46,2),(.50,3),(.55,4),(.59,5)],6:[(.65,0),(.76,1),(.83,2),(.66,3),(.75,4),(.81,5),(.89,6),(.96,7),(1.02,8)],1:[(.9,0)],2:[(.47,0)],7:[(.1,0)]}
FAZ={1:taco,2:faca,3:pistola,4:escopeta,5:sub,6:fuzil,7:granada}; PRONTAS=[]
for tipo in(3,4,5,6,1,2,7):
    for v_,(end,st) in enumerate(FORMAS[tipo]):
        P=[]; FAZ[tipo](end,st); PRONTAS.append((tipo,v_,end,P))
dg=bpy.context.evaluated_depsgraph_get(); ARMAS=[]
for k,(tipo,v_,end,pecas) in enumerate(PRONTAS):
    bpy.ops.object.select_all(action='DESELECT'); L=[]
    for o in pecas:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); a=me.attributes.new('pinta','INT','FACE'); a.data.foreach_set('value',[int(o['pinta'])]*len(me.polygons)); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(o['suave'])); n=bpy.data.objects.new('l',me); sc.collection.objects.link(n); n.select_set(True); L.append(n)
    bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; o.name=f'arma_{tipo}_{v_}'; o.data.calc_loop_triangles(); ARMAS.append((tipo,v_,end,o)); print('ARMA',tipo,v_,len(o.data.loop_triangles))
    for q in pecas: bpy.data.objects.remove(q)
if arg[0]=='exportar': exec(compile(open(os.path.join(AQUI,'exportar.py'),encoding='utf8').read(),'exportar.py','exec')); sys.exit()
# ---------- folha para conferir ----------
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.samples=int(arg[1]) if len(arg)>1 else 48; c.use_denoising=True
try: pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; c.device='GPU'
except Exception as e: print('sem placa',e)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.70,.80,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
pos={}   # três colunas; a arma mostra o lado direito (-X)
ordem=[(3,0),(3,1),(3,2),(4,0),(4,1),(4,2),(5,0),(5,1),(5,2),(5,3),(5,4),(5,5),(6,0),(6,1),(6,2),(6,3),(6,4),(6,5),(6,6),(6,7),(6,8),(1,0),(2,0),(7,0)]
for i,q in enumerate(ordem): pos[q]=((i%3)*1.42,-(i//3)*.50)
for tipo,v_,end,o in ARMAS:
    y,z=pos[(tipo,v_)]; k=1.5 if tipo in(3,2,7) else 1; meio=((end if tipo!=1 else .9)-(.30 if tipo in(4,5,6) else .1))/2; o.matrix_world=Matrix.Translation((0,y+meio*k,z))@Matrix.Rotation(math.radians(-9),4,'Z')@Matrix.Scale(k,4)
bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); [setattr(v,'co',V((v.co.x*.1+.45,v.co.y*9+1.42,v.co.z*9-1.7))) for v in bm.verts]; mat('fundo','6b6a66',rough=.9); poe(bm,'fundo',0)
def luz(e,p,alvo,t,cor): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; l.color=cor; q=bpy.data.objects.new('l',l); q.location=p; q.rotation_euler=(V(alvo)-V(p)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(q)
C_=(0,1.42,-1.72); luz(330,(-3.5,-1.2,2.6),C_,2.2,(1,.93,.84)); luz(120,(-3.5,4.8,-1.5),C_,3,(.8,.88,1))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=4.35; co=bpy.data.objects.new('c',cam); co.location=(-6,1.42,-1.72); co.rotation_euler=(math.radians(90),0,math.radians(-90)); sc.collection.objects.link(co); sc.camera=co
r.resolution_x,r.resolution_y=1800,1710; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; r.image_settings.file_format='JPEG'; r.image_settings.quality=90; r.filepath=os.path.join(S,'folha.jpg'); bpy.ops.render.render(write_still=True); print('FOLHA')
