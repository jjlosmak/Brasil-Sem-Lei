# Esqueleto do Lucas e testes de movimento: andar, correr e andar com arma. Roda dentro do modelo.py:
# blender -b --factory-startup -P arte/amostra-regata/modelo.py -- andar teste|final|exportar andar|correr|arma [canto lado tras esq]   (depois: juntar.py)
import numpy as np
modo=arg[1] if len(arg)>1 else 'teste'; mov=arg[2] if len(arg)>2 else 'andar'
def sm(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
# ---------- juntas, em metros, na pose parada ----------
J={'bacia':V((0,.012,.66)),'coluna':V((0,.012,.82)),'peito':V((0,.012,1.02)),'pescoco':V((0,.018,1.25)),'cabeca':V((0,.03,1.31))}
OSSOS=[('bacia','bacia','coluna',None),('coluna','coluna','peito','bacia'),('peito','peito','pescoco','coluna'),('pescoco','pescoco','cabeca','peito'),('cabeca','cabeca',V((0,.03,1.62)),'pescoco')]
RP={}
for l,s in((-1,'_d'),(1,'_e')):
    om,ct,pu=JB[l]; cx,cy,rz=PES[l]; R=rot(0,0,rz); RP[l]=(V((cx,cy,0)),R); P=lambda x,y,z:V((cx,cy,0))+R@(V((x*l,y,z))*KP)
    top=V((l*.139,.004,.47)); torn=P(0,.050,.125)
    J.update({'ombro'+s:om+V((0,0,-.012)),'cotovelo'+s:ct,'punho'+s:pu,'quadril'+s:V((l*.100,.008,.655)),'joelho'+s:top.lerp(torn,.20),'tornozelo'+s:torn,'bola'+s:P(0,-.112,.050),'ponta'+s:P(0,-.215,.050),'calcanhar'+s:P(0,.125,.0)})
    OSSOS+=[('braco'+s,'ombro'+s,'cotovelo'+s,'peito'),('antebraco'+s,'cotovelo'+s,'punho'+s,'braco'+s),('mao'+s,'punho'+s,pu+V((0,0,-.09)),'antebraco'+s),
            ('coxa'+s,'quadril'+s,'joelho'+s,'bacia'),('canela'+s,'joelho'+s,'tornozelo'+s,'coxa'+s),('pe'+s,'tornozelo'+s,'bola'+s,'canela'+s),('dedos'+s,'bola'+s,'ponta'+s,'pe'+s)]
pt=lambda q:J[q] if isinstance(q,str) else q
arm=bpy.data.armatures.new('esqueleto'); ao=bpy.data.objects.new('esqueleto',arm); sc.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao
bpy.ops.object.mode_set(mode='EDIT')
for n,a,b,p in OSSOS:
    e=arm.edit_bones.new(n); e.head=pt(a); e.tail=pt(b)
    if p: e.parent=arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
# ---------- pesos: que osso puxa cada ponto, com passagem suave nas juntas ----------
def eixo(p,a,j,b):   # 0 antes da junta, 1 depois; mede ao longo da bissetriz
    d=((j-a).normalized()+(b-j).normalized()).normalized(); return (p-j).dot(d)
def pesos(parte,p):
    s=parte[-2:]; l=1 if s=='_e' else -1
    if parte.startswith('f_'): return {parte if modo=='exportar' else 'cabeca':1}   # peças do rosto
    if parte=='cabeca': return {'cabeca':1}
    if parte=='pescoco': k=sm(1.24,1.31,p.z); return {'peito':1-k,'pescoco':k}
    if parte=='tronco':
        k=sm(.70,.84,p.z); q=sm(.90,1.06,p.z); return {'bacia':1-k,'coluna':k*(1-q),'peito':k*q}
    if parte.startswith('braco'): k=sm(-.035,.035,eixo(p,J['ombro'+s],J['cotovelo'+s],J['punho'+s])); return {'braco'+s:1-k,'antebraco'+s:k}
    if parte=='arma': return {'mao_d':1}
    if parte.startswith('mao'): return {'mao'+s:1}
    if parte=='pulseira': return {'antebraco_d':1}
    if parte.startswith('bermuda'): k=1-sm(.555,.70,p.z); q=.55*(1-sm(.385,.50,p.z)); return {'bacia':1-k,'coxa'+s:k*(1-q),'canela'+s:k*q}   # a barra dobra metade do joelho
    if parte.startswith('coxa'): return {'coxa'+s:1}
    if parte.startswith('perna'):
        k=sm(-.04,.04,eixo(p,J['quadril'+s],J['joelho'+s],J['tornozelo'+s])); q=1-sm(J['tornozelo'+s].z-.02,J['tornozelo'+s].z+.045,p.z); return {'coxa'+s:1-k,'canela'+s:k*(1-q),'pe'+s:k*q}
    if parte.startswith('pe'):
        c,R=RP[l]; y=(R.inverted()@(p-c)).y/KP; k=1-sm(-.136,-.088,y); return {'pe'+s:1-k,'dedos'+s:k}
    raise Exception(parte)
if mov=='arma':
    mat('aco','2a2c31',rough=.38,metal=.7,grao=500,forca=.08); mat('aco2','4a4e55',rough=.32,metal=.8); mat('cabo','4a2c1a',rough=.6,tex='fios',altura=1,forca=.3)
    p=JB[-1][2]; G=lambda x,y,z:p+V((x,y,z))   # z negativo = para a frente do cano; y negativo = para cima
    caixa(G(0,-.098,-.130),(.034,.040,.215),'aco',.005,seg=3); caixa(G(0,-.069,-.118),(.030,.022,.175),'aco2',.004)
    caixa(G(0,-.012,-.050),(.032,.125,.052),'cabo',.007,rot(-10,0,0),seg=3); caixa(G(0,.052,-.038),(.036,.014,.058),'aco2',.004,rot(-10,0,0))
    caixa(G(0,-.121,-.222),(.007,.010,.012),'aco2',.002); caixa(G(0,-.121,-.040),(.020,.010,.010),'aco2',.002)
    for i in range(5): caixa(G(0,-.100,-.045-i*.009),(.0365,.028,.0035),'aco2',.0008)
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=20,radius1=.0085,radius2=.0085,depth=.004)
    for v in bm.verts: v.co+=G(0,-.100,-.2385)
    obj(bm,'boca','preto_') if 'preto_' in M else (mat('preto_','050505',rough=.9),obj(bm,'boca','preto_'))
    for a,b in((V((0,-.058,-.092)),V((0,-.012,-.096))),(V((0,-.012,-.096)),V((0,-.010,-.062)))): c=(a+b)/2; caixa(p+c,(.010,.007+abs(a.y-b.y),.007+abs(a.z-b.z)),'aco2',.002)
    caixa(G(-.004,-.050,-.098),(.022,.024,.062),'pele',.008,seg=3)   # indicador esticado, fora do gatilho
    marca('arma')
dg=bpy.context.evaluated_depsgraph_get(); corpo=[]; grupos={}
for o in [o for o in sc.objects if o.type in('MESH','CURVE')]:
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); me.transform(o.matrix_world); n=bpy.data.objects.new(o.name+'_r',me); sc.collection.objects.link(n); n['parte']=o['parte']; corpo.append(n)
    vg={}
    for v in me.vertices:
        for b,w in pesos(o['parte'],v.co).items():
            if w>1e-4:
                if b not in vg: vg[b]=n.vertex_groups.new(name=b)
                vg[b].add([v.index],w,'REPLACE')
    m=n.modifiers.new('e','ARMATURE'); m.object=ao; bpy.data.objects.remove(o)
print('PECAS',len(corpo),'OSSOS',len(OSSOS))

# ---------- caminhada ----------
FPS=30
# quadros por ciclo, metros por ciclo, parte do ciclo com o pé no chão, calcanhar que sobe na saída, altura do pé no ar
NQ,PASSO,APOIO,SAIDA,NOAR={'andar':(32,.76,.62,44,.050),'arma':(34,.66,.64,36,.045),'correr':(20,1.64,.32,54,0)}[mov]; CORRE=mov=='correr'; ARMA=mov=='arma'
def T(v): return Matrix.Translation(v)
def RX(a): return Matrix.Rotation(a,4,'X')
# corrida: contato, amortece, passa, empurra e voa. No ar a perna segue ângulos (fase, coxa para a frente, joelho dobrado, pé inclinado)
VOO=[(.42,-22,56,70),(.54,8,102,88),(.66,56,108,46),(.79,74,86,8),(.91,54,38,-10)]
FRENTE=.180   # quanto o tornozelo toca o chão à frente do quadril
def sobe_c(t,altura): return altura-.034*math.cos(4*math.pi*(t-.115))
def curva(K,x,m0=None,m1=None):
    """curva suave pelos pontos (x,valor); m0 e m1 = velocidade nas pontas"""
    n=len(K); d=[(K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]) for i in range(n-1)]; m=[d[0] if m0 is None else m0]+[(d[i-1]*(K[i+1][0]-K[i][0])+d[i]*(K[i][0]-K[i-1][0]))/(K[i+1][0]-K[i-1][0]) for i in range(1,n-1)]+[d[-1] if m1 is None else m1]
    i=max(0,min(n-2,sum(x>=k[0] for k in K)-1)); h=K[i+1][0]-K[i][0]; q=(x-K[i][0])/h
    return (2*q**3-3*q**2+1)*K[i][1]+(q**3-2*q**2+q)*h*m[i]+(3*q**2-2*q**3)*K[i+1][1]+(q**3-q**2)*h*m[i+1]
def pe_chao(p,s,B,off):
    pit=-math.radians(7)*(1-sm(0,.05,p)) if p<.05 else math.radians(SAIDA)*sm(.10,APOIO+.02,p)
    D0=T(V((0,off+PASSO*p,0)))@B; k=J['bola'+s] if pit>0 else J['calcanhar'+s]; piv=D0@V((k.x,k.y,k.z if pit>0 else 0)); return T(piv)@RX(pit)@T(-piv)@D0,pit
def pe_corre(p,l,s,B,altura):
    tor=J['tornozelo'+s]; off=-FRENTE-(B@tor).y
    if p<APOIO: D,pit=pe_chao(p,s,B,off); dob=1.0 if pit>0 else 0
    else:
        L1=(J['joelho'+s]-J['quadril'+s]).length; L2=(tor-J['joelho'+s]).length; r=math.radians
        f0,f1=(pe_chao(APOIO-e,s,B,off) for e in(0,.004)); f2=pe_chao(0,s,B,off); a0,a1,a2=f0[0]@tor,f1[0]@tor,f2[0]@tor; vel=(a0-a1)/.004
        Y=[(APOIO,a0.y)]; Z=[(APOIO,a0.z)]; P=[(APOIO,f0[1])]
        for q,c,k,i in VOO: Y.append((q,-math.sin(r(c))*L1+math.sin(r(k-c))*L2)); Z.append((q,J['quadril'+s].z+sobe_c(q,altura)-math.cos(r(c))*L1-math.cos(r(k-c))*L2)); P.append((q,r(i)))
        Y.append((1,a2.y)); Z.append((1,a2.z)); P.append((1,f2[1]))
        a=V((a0.x,curva(Y,p,vel.y,PASSO),max(curva(Z,p,vel.z,-.35),.0))); pit=curva(P,p); dob=(1-sm(APOIO,.44,p)); B0=RX(pit)@B; D=T(a-B0@tor)@B0
    b=D@J['bola'+s]; return D,(T(b)@RX(-max(0,pit)*dob)@T(-b)@D)
def pe_mov(p,l,s,alt=0):
    """devolve matrizes do pé e dos dedos; p = fase, 0 = calcanhar toca o chão"""
    c,R=RP[l]; yaw=-(R.to_euler().z)+math.radians(9)*l; alvo=V((l*(.098 if not CORRE else .080),0,0)); base0=Matrix.Rotation(yaw,4,'Z')@T(-c)
    A=APOIO*PASSO/2; tor=(T(alvo)@base0)@J['tornozelo'+s]; off=(-.012 if not CORRE else -.030)-tor.y   # tornozelo passa sob o quadril no meio do apoio
    if CORRE: return pe_corre(p,l,s,T(alvo)@base0,alt)
    if p<APOIO:
        y=-A+PASSO*p; z=0; pit=-math.radians(20)*(1-sm(0,.09,p)) if p<.1 else math.radians(SAIDA)*sm(.36,APOIO+.03,p); dob=1.0 if pit>0 else 0
    else:
        q=(p-APOIO)/(1-APOIO); a0,a1=A,-A; v=PASSO*(1-APOIO)
        # curva que sai e chega com a velocidade do chão, para o pé não escorregar
        h00=2*q**3-3*q**2+1; h10=q**3-2*q**2+q; h01=-2*q**3+3*q**2; h11=q**3-q**2; y=h00*a0+h10*v*.6+h01*a1+h11*v*.35
        z=NOAR*math.sin(math.pi*min(1,q*1.05))**1.3 if q<.95 else 0; p0=math.radians(SAIDA)*sm(.36,APOIO+.03,APOIO)
        pit=p0*(1-sm(0,.5,q))-math.radians(20)*sm(.45,.95,q); dob=1-sm(0,.35,q)
    D0=T(V((0,y+off,z)))@T(alvo)@base0
    piv=J['bola'+s]*1 if pit>0 else J['calcanhar'+s]*1; piv=D0@V((piv.x,piv.y,piv.z if pit>0 else 0))
    D=T(piv)@RX(pit)@T(-piv)@D0; b=D@J['bola'+s]
    return D,(T(b)@RX(-pit*dob)@T(-b)@D)
def leva(a0,b0,a1,b1,torce=None):
    """gira o osso a0->b0 da pose parada até a1->b1"""
    q=(b0-a0).rotation_difference(b1-a1).to_matrix().to_4x4(); return T(a1)@q@T(-a0)
FOLGA_={}
def pose(f,altura):
    t=f/NQ%1; w=2*math.pi; D={}
    # fase da perna direita = t; esquerda = t+.5. No toque do calcanhar direito, bacia gira levando o lado direito para a frente
    k0=.45 if ARMA else 1; m=APOIO/2   # m = meio do apoio
    if CORRE: gira=math.radians(11)*math.cos(w*(t-.02)); cai=math.radians(4)*math.sin(w*(t+.08)); lado=-.010*math.sin(w*(t+.08)); sobe=sobe_c(t,altura); frente=(7,8,6,-8,-12)
    else: gira=math.radians(7)*k0*math.cos(w*t); cai=math.radians(3.5)*k0*math.sin(w*t-.35); lado=-.016*k0*math.sin(w*t-.2); sobe=altura-.010*math.cos(2*w*t-.35); frente=(2,2.5,1.5,1.5,-.5) if not ARMA else (3,3,3,-1,-2)
    F=[math.radians(a) for a in frente]; nod=math.radians(1.6)*(1 if not CORRE else 1.8)*k0
    c=J['bacia']; Db=T(c+V((lado,0,sobe)))@Matrix.Rotation(gira,4,'Z')@Matrix.Rotation(cai,4,'Y')@RX(F[0])@T(-c); D['bacia']=Db
    c=J['coluna']; k=Db@c; D['coluna']=T(k)@Matrix.Rotation(gira*.1,4,'Z')@Matrix.Rotation(-cai*.35,4,'Y')@RX(F[0]+F[1])@T(-c)
    c=J['peito']; k=D['coluna']@c; ginga=math.radians(2.6)*k0*math.sin(w*t+.2)
    D['peito']=T(k)@Matrix.Rotation(-gira*(1.15 if not ARMA else .3),4,'Z')@Matrix.Rotation(-cai*.5-ginga*.6,4,'Y')@RX(sum(F[:3])+nod*.7*math.cos(2*w*t+.6))@T(-c)
    c=J['pescoco']; k=D['peito']@c; D['pescoco']=T(k)@Matrix.Rotation(-gira*.4,4,'Z')@Matrix.Rotation(-ginga*.3,4,'Y')@RX(sum(F[:4]))@T(-c)
    c=J['cabeca']; k=D['pescoco']@c; D['cabeca']=T(k)@Matrix.Rotation(gira*.12,4,'Z')@Matrix.Rotation(ginga*.45,4,'Y')@RX(sum(F)-nod*math.cos(2*w*t-.9))@T(-c)
    est=0
    for l,s,fase in((-1,'_d',t),(1,'_e',(t+.5)%1)):
        Dp,Dd=pe_mov(fase,l,s,altura); h=Db@J['quadril'+s]; a=Dp@J['tornozelo'+s]; L1=(J['joelho'+s]-J['quadril'+s]).length; L2=(J['tornozelo'+s]-J['joelho'+s]).length
        v=a-h; d=v.length; 
        if fase<APOIO: est=max(est,d/(L1+L2))
        elif d>(L1+L2)*.985: x_=v.normalized()*((L1+L2)*.985-d); Dp=T(x_)@Dp; Dd=T(x_)@Dd; a=a+x_; v=a-h; d=v.length   # no ar o pé acompanha a perna
        d=min(d,(L1+L2)*.9995); u=v.normalized(); fr=V((l*.10,-1,0)); fr=(fr-u*fr.dot(u)).normalized()
        x=(L1*L1-L2*L2+d*d)/(2*d); y=math.sqrt(max(0,L1*L1-x*x)); j=h+u*x+fr*y
        D['coxa'+s]=leva(J['quadril'+s],J['joelho'+s],h,j); D['canela'+s]=leva(J['joelho'+s],J['tornozelo'+s],j,a); D['pe'+s]=Dp; D['dedos'+s]=Dd
        # braço balança contra a perna do mesmo lado, cotovelo dobra mais quando vai à frente
        sw=math.cos(w*(fase-(.04 if not CORRE else -.02)))
        if CORRE: ang=math.radians(14)+math.radians(48)*sw; dob=math.radians(94)-math.radians(16)*math.cos(w*(fase-.04)); ab=math.radians(12); cruza=math.radians(-9)
        else: ang=math.radians(4)+math.radians(25)*sw; dob=math.radians(24)-math.radians(15)*math.cos(w*(fase-.13)); ab=math.radians(10); cruza=ab*.55   # ang positivo = para trás
        M3=D['peito'].to_3x3(); o=D['peito']@J['ombro'+s]
        dir_=lambda a,b:(M3@V((l*math.sin(b),math.sin(a)*math.cos(b),-math.cos(a)*math.cos(b))))
        A1=(J['cotovelo'+s]-J['ombro'+s]).length; A2=(J['punho'+s]-J['cotovelo'+s]).length
        if not ARMA:
            e=o+dir_(ang,ab)*A1; p_=e+dir_(ang-dob,cruza)*A2; D['antebraco'+s]=leva(J['cotovelo'+s],J['punho'+s],e,p_); D['mao'+s]=D['antebraco'+s]
        else:
            # as duas mãos vão ao alvo na altura dos olhos; o cotovelo cai para baixo e para fora
            alvo=V((lado*.5,0,sobe*.6))+(V((-.022,-.335,1.215)) if l<0 else V((.050,-.340,1.196))); v=alvo-o; d=min(v.length,(A1+A2)*.995); u=v.normalized(); q=V((l*.65,.1,-1)); q=(q-u*q.dot(u)).normalized()
            x=(A1*A1-A2*A2+d*d)/(2*d); e=o+u*x+q*math.sqrt(max(0,A1*A1-x*x)); p_=o+u*d; D['antebraco'+s]=leva(J['cotovelo'+s],J['punho'+s],e,p_)
            D['mao'+s]=T(p_)@(Matrix.Rotation(math.radians(0 if l<0 else -24),4,'Z')@RX(math.radians(-90)))@T(-J['punho'+s])
        D['braco'+s]=leva(J['ombro'+s],J['cotovelo'+s],o,e)
    return D,est
if modo=='exportar': exec(compile(open(os.path.join(AQUI,'exportar.py'),encoding='utf8').read(),'exportar.py','exec')); sys.exit()
alt=-.0
while max(pose(f,alt)[1] for f in range(NQ))>.992: alt-=.002
print('ALTURA',round(alt,3),'ESTICADA',round(max(pose(f,alt)[1] for f in range(NQ)),3))
ao.rotation_mode='XYZ'
for f in range(NQ+1):
    D,_=pose(f,alt); PM={n:D[n]@arm.bones[n].matrix_local for n,*_ in OSSOS}
    for n,a,b,p in OSSOS:
        r=arm.bones[n].matrix_local; m=PM[n] if not p else (arm.bones[p].matrix_local.inverted()@r).inverted()@(PM[p].inverted()@PM[n]); m=(r.inverted()@m) if not p else m
        pb=ao.pose.bones[n]; pb.rotation_mode='QUATERNION'; q0=pb.rotation_quaternion.copy(); pb.matrix_basis=m
        if f and pb.rotation_quaternion.dot(q0)<0: pb.rotation_quaternion.negate()
        for k in('location','rotation_quaternion'): pb.keyframe_insert(k,frame=f)
# chão com linhas que passam na velocidade do passo
mat('chao','34312e',rough=.8); mat('linha','55504a',rough=.8)
ch=caixa((0,0,-.02),(40,40,.04),'chao',0); linhas=[caixa((0,(i-9)*PASSO/2,.0006),(9,.010,.0012),'linha',0) for i in range(19)]+[caixa(((i-9)*PASSO/2,0,.0006),(.010,12,.0012),'linha',0) for i in range(19)]
for o in linhas[:19]:
    for f in(0,NQ): o.location.y=PASSO*f/NQ; o.keyframe_insert('location',index=1,frame=f)
    for c in o.animation_data.action.fcurves:
        for k in c.keyframe_points: k.interpolation='LINEAR'
# esqueleto visível: bolinha em cada junta, vareta em cada osso
esq=[]
for n,h in(('osso','f2ead8'),('junta','ff7a1a')):
    m=mat(n,h,rough=.4); m=M[n].node_tree.nodes['Principled BSDF']; m.inputs['Emission Color'].default_value=srgb(h); m.inputs['Emission Strength'].default_value=.55
for n,a,b,p in OSSOS:
    a_,b_=pt(a),pt(b); d=b_-a_; Rm=d.to_track_quat('Z','X').to_matrix(); L=d.length; bm=loft([(0,0,.012,.006,.006),(0,0,L*.22,.017,.017),(0,0,L-.010,.006,.006)])
    for v in bm.verts: v.co=Rm@v.co+a_
    o=obj(bm,'osso','osso',.002); bpy.ops.mesh.primitive_uv_sphere_add(radius=.022,location=a_,segments=20,ring_count=12); e=bpy.context.object; e.data.transform(e.matrix_world); e.matrix_world=Matrix(); e.data.materials.append(M['junta'])
    for pl in e.data.polygons: pl.use_smooth=True
    for q in(o,e): q.vertex_groups.new(name=n).add(range(len(q.data.vertices)),1,'REPLACE'); m=q.modifiers.new('e','ARMATURE'); m.object=ao; esq.append(q)
sc.frame_start,sc.frame_end=0,NQ-1; sc.render.fps=FPS
# conferência: no apoio, o ponto da sola encostado anda junto com o chão
pior=0; fundo=0
for l,s,df in((-1,'_d',0),(1,'_e',.5)):
    ant=None
    for i in range(41):
        p=i/40*APOIO*.999; Dp,Dd=pe_mov(p,l,s); y=((Dp@V((J['calcanhar'+s].x,J['calcanhar'+s].y,0))) if p<(.09 if not CORRE else .05) else Dd@V((J['bola'+s].x,J['bola'+s].y,0))); e=y.y-PASSO*p
        k_='c' if p<(.09 if not CORRE else .05) else 'b'; ant=ant or {}; ant.setdefault(k_,e); pior=max(pior,abs(e-ant[k_]))
        fundo=min(fundo,y.z)
print('ESCORREGA mm',round(pior*1000,2),'AFUNDA mm',round(fundo*1000,2))
# ---------- imagens ----------
sc.cycles.samples=24 if modo=='teste' else 28; sc.view_settings.exposure=.5; sc.render.resolution_x,sc.render.resolution_y=(270*int(os.environ.get('ZOOM',1)),460*int(os.environ.get('ZOOM',1))) if modo=='teste' else (540,920); sc.render.use_persistent_data=True
W,H=sc.render.resolution_x,sc.render.resolution_y; tmp=os.path.join(S,'quadros_'+mov); os.makedirs(tmp,exist_ok=True)
VA={'canto':(-32,10),'lado':(-90,6),'tras':(150,10),'frente':(-12,8)}; so=arg[3:] or ['canto','lado','tras','esq']   # dá para dividir as vistas em execuções separadas
def mostra(c,e):
    for o in corpo: o.hide_render=not c
    for o in esq: o.hide_render=not e
def foto(nome,az,al,f):
    alvo=V((0,-.13 if ARMA and az==-90 else 0,.86)); co.location=pos(az,al,3.75,alvo); co.rotation_euler=(alvo-co.location).to_track_quat('-Z','Y').to_euler()
    for o,a,e,di in luzes: o.location=pos(az+a,e,di,(0,0,1.0)); o.rotation_euler=(V((0,0,1.0))-o.location).to_track_quat('-Z','Y').to_euler()
    sc.frame_set(f); sc.render.filepath=os.path.join(tmp,'%s_%02d.png'%(nome,f)); bpy.ops.render.render(write_still=True)
quadros=([int(x) for x in os.environ['QUADROS'].split(',')] if 'QUADROS' in os.environ else range(0,NQ,2 if CORRE else 6)) if modo=='teste' else range(NQ)   # QUADROS=0,6 escolhe quadros no teste
for n,(az,al) in VA.items():
    if n not in so: continue
    mostra(1,0)
    for f in quadros: foto(n,az,al,f)
mostra(0,1)
for f in quadros if 'esq' in so else (): foto('esq',-90,6,f)
if modo!='teste' and 'canto' in so:
    mostra(1,0); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQUI,'lucas-'+mov+'.blend'))
