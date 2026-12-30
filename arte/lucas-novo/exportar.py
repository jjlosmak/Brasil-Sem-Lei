# Lucas novo (corpo do Tripo, já leve) -> assets/modelos/lucas-regata.js, no mesmo formato e com os mesmos 19 ossos do Lucas anterior.
# blender -b --factory-startup -P arte/lucas-novo/exportar.py
# O rosto pintado sai da textura; olho, pálpebra e sobrancelha viram peças soltas para as expressões. A boca é desenhada pelo jogo.
import bpy,os,sys,math,json,base64,time,numpy as np
from mathutils import Vector as V, Matrix
AQUI=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(AQUI,'saida'); os.makedirs(S,exist_ok=True); t0=time.time()
K=1.72; CX=-.008; ESC=1.2; N=2048; KF=.92          # K = altura em metros da amostra; KF = tamanho do rosto perto do rosto anterior
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=os.path.join(AQUI,'lucas-tripo.glb'))
A=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; B=[x for x in bpy.data.objects if x.name.startswith('tripo_node')][0]; me=B.data; sc=bpy.context.scene; sc.render.fps=24
Mw=np.array(B.matrix_world); co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); P=co.reshape(-1,3)@Mw[:3,:3].T+Mw[:3,3]
me.calc_loop_triangles(); LT=np.array([t.loops[:] for t in me.loop_triangles]); VT=np.array([t.vertices[:] for t in me.loop_triangles])
NO=np.array([n.vector[:] for n in me.corner_normals])@Mw[:3,:3].T; NO/=np.linalg.norm(NO,axis=1,keepdims=True)
UV=np.empty(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',UV); UV=UV.reshape(-1,2)
G=[g.name.split(':')[-1] for g in B.vertex_groups]; W=np.zeros((len(P),len(G)))
for v in me.vertices:
    for g in v.groups: W[v.index,g.group]=g.weight
W/=W.sum(1,keepdims=True); gi=G.index
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
# ---------- textura: posição de cada ponto no corpo ----------
pos=np.full((N,N,3),np.nan,np.float32); nor=np.zeros((N,N,3),np.float32)
for l,v in zip(LT,VT):
    a,b,c=UV[l]*N-.5; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1; x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1; d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; e=.12; m=(u>-e)&(w>-e)&(u+w<1+e); X,Y,u,w=X[m]%N,Y[m]%N,u[m],w[m]
    p=P[v]; n=np.cross(p[1]-p[0],p[2]-p[0]); n/=np.linalg.norm(n)+1e-12; pos[Y,X]=p[0]+u[:,None]*(p[1]-p[0])+w[:,None]*(p[2]-p[0]); nor[Y,X]=n
im=bpy.data.images.load(os.path.join(AQUI,'cor.png')); T_=np.empty(N*N*4,np.float32); im.pixels.foreach_get(T_); T_=T_.reshape(N,N,4)[...,:3].copy(); lum=T_@np.array((.3,.59,.11)); ok=np.isfinite(pos[...,0])
def preenche(img,m):   # completa os buracos (m = onde há cor boa) com a cor de volta, do pequeno para o grande
    if m.all() or min(m.shape)<3: 
        r=img.copy(); r[~m]=img[m].mean(0) if m.any() else 0; return r
    h,w=m.shape; H,L=(h+1)//2,(w+1)//2; a=np.zeros((H*2,L*2,3)); q=np.zeros((H*2,L*2)); a[:h,:w]=np.where(m[...,None],img,0); q[:h,:w]=m
    s=q.reshape(H,2,L,2).sum((1,3)); b=a.reshape(H,2,L,2,3).sum((1,3))/np.maximum(s,1)[...,None]; g=preenche(b,s>0); p=np.pad(g,((1,1),(1,1),(0,0)),'edge')
    yy=(np.arange(h)-.5)/2+1; xx=(np.arange(w)-.5)/2+1; y0=yy.astype(int); x0=xx.astype(int); fy=(yy-y0)[:,None,None]; fx=(xx-x0)[None,:,None]
    r=(p[y0][:,x0]*(1-fx)+p[y0][:,x0+1]*fx)*(1-fy)+(p[y0+1][:,x0]*(1-fx)+p[y0+1][:,x0+1]*fx)*fy; return np.where(m[...,None],img,r)
px=lambda a,b,c,d:(-.012+(a-450)/3000,-.012+(c-450)/3000,.865-(d-450)/3000,.865-(b-450)/3000)   # medidas tiradas da foto de frente, em pontos
SOBR=[px(162,400,396,503),px(478,422,694,508)]; OLHO=[px(208,480,384,580),px(484,498,648,597)]; BOCA=[px(290,626,545,716)]; NARIZ=px(360,565,496,652)
dentro=lambda x,z,q:(x>q[0])&(x<q[1])&(z>q[2])&(z<q[3])
fr=lambda p:(p[...,2]>.779)&(p[...,2]<.892)&(p[...,0]>-.112)&(p[...,0]<.074)&(p[...,1]<-.066)
q=ok&fr(pos)&(nor[...,1]<-.9)&~dentro(pos[...,0],pos[...,2],NARIZ); f=pos[q]
for _ in range(6): Mq=np.c_[f[:,0],f[:,2],np.ones(len(f))]; pl=np.linalg.lstsq(Mq,f[:,1],rcond=None)[0]; r=f[:,1]-Mq@pl; f=f[np.abs(r-np.median(r))<max(.0025,np.abs(r).std()*1.5)]
plano=lambda x,z:pl[0]*x+pl[1]*z+pl[2]; print('PLANO do rosto',pl.round(4),'pontos',len(f))
desv=pos[...,1]-plano(pos[...,0],pos[...,2]); F=ok&fr(pos)&(nor[...,1]<-.5)&(np.abs(desv)<.008); boca_=ok&dentro(pos[...,0],pos[...,2],BOCA[0])&~dentro(pos[...,0],pos[...,2],NARIZ)&(np.abs(desv)<.024); F|=boca_; mk=np.zeros_like(F)
for b in SOBR+OLHO+BOCA: mk|=dentro(pos[...,0],pos[...,2],b)
# rosto visto de frente numa grade, para apagar o desenho e aproveitar as cores
X0,X1,Z0,Z1=-.115,.077,.776,.895; E=3000; gw,gh=int((X1-X0)*E),int((Z1-Z0)*E)
def grade(sel):
    a=np.zeros((gh,gw,3)); n=np.zeros((gh,gw)); x=((pos[sel][:,0]-X0)*E).astype(int).clip(0,gw-1); z=((pos[sel][:,2]-Z0)*E).astype(int).clip(0,gh-1); np.add.at(a,(z,x),T_[sel]); np.add.at(n,(z,x),1); return a/np.maximum(n,1)[...,None],n>0
g0,m0=grade(F); orig=preenche(g0,m0); g1,m1=grade(F&~mk&(lum>.33)); pele=preenche(g1,m1); rng=np.random.default_rng(3); pele=pele*(1+preenche(rng.normal(0,.05,(gh,gw,1)).repeat(3,2),rng.random((gh,gw))<.4)*.45)
sel=F&(mk|((lum<.33)&(pos[...,2]<.872)&(pos[...,0]>-.105)&(pos[...,0]<.068))); x=((pos[sel][:,0]-X0)*E).astype(int).clip(0,gw-1); z=((pos[sel][:,2]-Z0)*E).astype(int).clip(0,gh-1); T_[sel]=pele[z,x]
# riscos escuros na orelha
ore=ok&(pos[...,2]>.795)&(pos[...,2]<.872)&((pos[...,0]<-.1125)|(pos[...,0]>.0765))&(np.abs(pos[...,1])<.06); print('ORELHA lum',np.percentile(lum[ore],[1,5,10,25,50,75,95]).round(2)); ruim=ore&(lum<.20)
for _ in range(2): ruim|=ore&(np.roll(ruim,1,0)|np.roll(ruim,-1,0)|np.roll(ruim,1,1)|np.roll(ruim,-1,1))
print('ORELHA pontos',ore.sum(),'escuros',ruim.sum()); c_=np.median(T_[ore&~ruim],0); T_[ruim]=c_*(1+rng.normal(0,.02,(ruim.sum(),1)))
# amostras de cor para as peças soltas, num canto vazio da textura
livre=~ok; LA=56; ac=np.pad(np.cumsum(np.cumsum(livre,0),1),((1,0),(1,0))); so=ac[LA:,LA:]-ac[:-LA,LA:]-ac[LA:,:-LA]+ac[:-LA,:-LA]; vagas=[]; onde_a={}
for y,x in np.argwhere(so==LA*LA):
    if all(abs(y-b)>=LA or abs(x-a)>=LA for b,a in vagas): vagas.append((y,x))
    if len(vagas)==6: break
assert len(vagas)==6
T_=np.where(ok[...,None],T_,0); T_=preenche(T_,ok)
def amostra(nome,a):
    y,x=vagas[len(onde_a)]; y+=4; x+=4; h=48; yy=np.linspace(0,a.shape[0]-1,h).round().astype(int); xx=np.linspace(0,a.shape[1]-1,h).round().astype(int); T_[y-4:y+h+4,x-4:x+h+4]=np.pad(a[yy][:,xx],((4,4),(4,4),(0,0)),'edge'); onde_a[nome]=(x+2,y+2,h-4)
rec=lambda g,b,m=0:g[int((b[2]+m-Z0)*E):int((b[3]-m-Z0)*E),int((b[0]+m-X0)*E):int((b[1]-m-X0)*E)]
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); chapa=lambda h:np.ones((8,8,3))*hx(h); grad=lambda a,b:np.linspace(0,1,32)[:,None,None]*(hx(b)-hx(a))+hx(a)+np.zeros((32,8,3))
sb=rec(orig,SOBR[1],.0085); sb=np.where((sb@np.array((.3,.59,.11)))[...,None]>.26,np.median(sb.reshape(-1,3),0),sb)
amostra('pele',rec(pele,OLHO[0])); amostra('sobr',sb); amostra('branco',grad('f1f1ee','b9b6b4')); amostra('iris',grad('6b4026','2c1910')); amostra('pupila',chapa('120c0a')); amostra('brilho',chapa('ffffff'))
fim=bpy.data.images.new('atlas',N,N); q=np.ones((N,N,4),np.float32); q[...,:3]=np.clip(T_,0,1); fim.pixels.foreach_set(q.ravel()); arq=os.path.join(S,'atlas-lucas.jpg'); fim.filepath_raw=arq; fim.file_format='JPEG'; fim.save(quality=90); print('ATLAS',os.path.getsize(arq),round(time.time()-t0,1),'s')
# ---------- rosto liso e cabeça sem a inclinação da pose ----------
dv=P[:,1]-plano(P[:,0],P[:,2]); mf=np.zeros(len(P),bool)
for b in SOBR+OLHO+BOCA: mf|=dentro(P[:,0],P[:,2],b)
mf&=(np.abs(dv)<np.where(dentro(P[:,0],P[:,2],BOCA[0]),.024,.010))&~dentro(P[:,0],P[:,2],NARIZ); print('LISOS',mf.sum(),'relevo maior',np.abs(dv[mf]).max().round(4)); P[mf,1]=plano(P[mf,0],P[mf,2])
npl=np.array((pl[0],-1,pl[1])); npl/=np.linalg.norm(npl); lv=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',lv); NO[mf[lv]]=npl
ROLA=math.radians(2.8); PZ=.8355; cab=ss(.765,.795,P[:,2])*W[:,gi('Head')]
def desinclina(p,k): x=p[:,0]-CX; z=p[:,2]-PZ; c,s=np.cos(ROLA*k),np.sin(ROLA*k); r=p.copy(); r[:,0]=CX+x*c-z*s; r[:,2]=PZ+z*c+x*s; return r
P=desinclina(P,cab); k=cab[lv]; c,s=np.cos(ROLA*k),np.sin(ROLA*k); NO=np.c_[NO[:,0]*c-NO[:,2]*s,NO[:,1],NO[:,2]*c+NO[:,0]*s]
# ---------- juntas ----------
def rot(rx=0,ry=0,rz=0): return Matrix.Rotation(math.radians(rz),3,'Z')
q=lambda x,y,z:V(((x-CX)*K,y*K,z*K)); J={'bacia':q(CX,0,.415),'coluna':q(CX,.005,.48),'peito':q(CX,.02,.60),'pescoco':q(CX,.035,.745),'cabeca':q(CX,.035,.775)}
J.update(ombro_e=q(.128,.045,.715),cotovelo_e=q(.166,.068,.584),punho_e=q(.200,.016,.455),ombro_d=q(-.146,.037,.713),cotovelo_d=q(-.182,.049,.572),punho_d=q(-.193,.0,.43)); RP={}
for l,s,hip,kn,an,m,rz in((1,'_e',(.055,-.005,.405),(.090,-.008,.229),(.120,.018,.068),(.128,-.019),21),(-1,'_d',(-.068,-.005,.405),(-.100,-.008,.225),(-.135,.018,.066),(-.148,-.021),-14)):
    R=rot(0,0,rz); c=q(m[0],m[1],0)+R@V((0,.05,0)); RP[l]=(c,R); p=lambda y,z:c+R@V((0,y*1.06,z))
    J.update({'quadril'+s:q(*hip),'joelho'+s:q(*kn),'tornozelo'+s:q(*an),'bola'+s:p(-.112,.04),'ponta'+s:p(-.215,.04),'calcanhar'+s:p(.125,0)})
OSSOS=[('bacia','bacia',None),('coluna','coluna','bacia'),('peito','peito','coluna'),('pescoco','pescoco','peito'),('cabeca','cabeca','pescoco')]
for s in('_d','_e'): OSSOS+=[('braco'+s,'ombro'+s,'peito'),('antebraco'+s,'cotovelo'+s,'braco'+s),('mao'+s,'punho'+s,'antebraco'+s),('coxa'+s,'quadril'+s,'bacia'),('canela'+s,'joelho'+s,'coxa'+s),('pe'+s,'tornozelo'+s,'canela'+s),('dedos'+s,'bola'+s,'pe'+s)]
idx={n:i for i,(n,*_) in enumerate(OSSOS)}; Q=np.c_[(P[:,0]-CX)*K,P[:,1]*K,P[:,2]*K]
# ---------- pesos: os do Tripo no tronco e no pé; short, joelho, cotovelo e punho refeitos ----------
w=np.zeros((len(P),19)); de={'Hips':'bacia','Spine':'coluna','Spine1':'coluna','Spine2':'peito','Neck':'pescoco','Head':'cabeca','HeadTop_End':'cabeca'}
lado=lambda n:'_e' if n.startswith('Left') else '_d'; braco=np.zeros((len(P),2))
for i,n in enumerate(G):
    m=n.replace('Left','').replace('Right','')
    if n in de: w[:,idx[de[n]]]+=W[:,i]
    elif m=='Shoulder': w[:,idx['peito']]+=W[:,i]
    elif m=='Arm' or 'Hand' in m or m=='ForeArm': braco[:,int(lado(n)=='_e')]+=W[:,i]
    else: w[:,idx[{'UpLeg':'coxa','Leg':'canela','Foot':'pe'}.get(m,'dedos')+lado(n)]]+=W[:,i]
# a barra do short encosta na mão e vinha presa nela: abaixo do quadril só é mão o que tem cor de pele e está em volta da mão
cv=np.zeros((len(P),3)); cv[lv]=T_[(UV[:,1]*N).astype(int).clip(0,N-1),(UV[:,0]*N).astype(int).clip(0,N-1)]; punho_=(P[:,2]>.425)&(P[:,2]<.47)&(np.abs(P[:,0]-CX)>.135)
_,pt=np.unique(P.round(5),axis=0,return_inverse=True); pt=pt.ravel(); nq=pt.max()+1; dx=np.abs(P[:,0]-CX); mao_=(((cv[:,0]>1.35*cv[:,2])&(dx>.125))|punho_|(P[:,2]>=.47)|(dx>.178)).astype(float); TP=pt[VT]
ar=np.r_[TP[:,[0,1]],TP[:,[1,2]],TP[:,[2,0]]]; ar=np.r_[ar,ar[:,::-1]]
for _ in range(2):   # cada ponto segue a maioria dos vizinhos, para não sobrar ponto perdido
    so=np.bincount(pt,mao_,nq); qt=np.bincount(pt,minlength=nq); m_=so/qt; so=m_*3+np.bincount(ar[:,0],m_[ar[:,1]],nq); qt=3+np.bincount(ar[:,0],minlength=nq); m_=(so/qt>.5)*1.; mao_=np.where((P[:,2]<.47)&~punho_&(dx<=.178),m_[pt],1.)
solto=(mao_<.5)|(P[:,2]<.358); braco[solto]=0; mao_=~solto&(P[:,2]<.47)&(dx>.115); w[mao_]=0; braco[mao_]=np.c_[P[mao_,0]<CX,P[mao_,0]>=CX]; mao_|=(P[:,2]>=.47)&(braco.sum(1)>.5); pte=(mao_[VT].any(1)&~mao_[VT].all(1)&(P[VT][:,:,2]<.49).all(1)); print('PONTE mão-short: triângulos tirados',pte.sum(),'mão',mao_.sum(),'short',solto.sum()); LT,VT=LT[~pte],VT[~pte]
livre=braco.sum(1)+W[:,[gi('LeftShoulder'),gi('RightShoulder')]].sum(1)<.5; x,z=P[:,0]-CX,P[:,2]; L_=np.where(z>.33,ss(-.02,.02,x),(x>0)*1.); k=1-ss(.325,.415,z); j=1-ss(.185,.262,z); n_=np.zeros_like(w); n_[:,0]=1-k
for s,p in(('_e',L_),('_d',1-L_)): n_[:,idx['coxa'+s]]=k*(1-j)*p; n_[:,idx['canela'+s]]=k*j*p
m=((1-ss(.43,.47,z))*ss(.085,.11,z)*livre)[:,None]; w=w*(1-m)+n_*m; baixo=(z<.11)&livre
for a,b,q_ in(('_e','_d',x<0),('_d','_e',x>=0)):
    for t in('coxa','canela','pe','dedos'): u=baixo&q_; w[u,idx[t+b]]+=w[u,idx[t+a]]; w[u,idx[t+a]]=0
for i,s in enumerate(('_d','_e')):
    o,c,p=(np.array(J[t+s]) for t in('ombro','cotovelo','punho')); d=(c-o)/np.linalg.norm(c-o)+(p-c)/np.linalg.norm(p-c); d/=np.linalg.norm(d); e=ss(-.045,.045,(Q-c)@d); h=1-ss(.417,.430,z) if s=='_d' else 1-ss(.438,.458,z)
    w[:,idx['braco'+s]]=braco[:,i]*(1-e); w[:,idx['antebraco'+s]]=braco[:,i]*e*(1-h); w[:,idx['mao'+s]]=braco[:,i]*e*h
falta=w.sum(1)<1e-6; w[falta]=n_[falta]; w/=w.sum(1,keepdims=True)
# ---------- peças do rosto, nas medidas do rosto anterior (é o que js/lucas-regata.js espera) ----------
ROSTO=[(q_+s,(l*x_,z_)) for s,l in(('_d',-1),('_e',1)) for q_,x_,z_ in(('sobr',.088,1.508),('iris',.0728,1.4575),('pupila',.0728,1.4617),('palp',.0835,1.502),('cilio',.0835,1.5005),('baixo',.083,1.424))]
idx.update({'f_'+n:19+i for i,(n,_) in enumerate(ROSTO)}); jogo=lambda v:np.stack([-v[...,0],v[...,2],v[...,1]],-1)
xc=(OLHO[0][0]+OLHO[0][1]+OLHO[1][0]+OLHO[1][1])/4; ce=desinclina(np.array([[xc,plano(xc,PZ),PZ]]),np.ones(1))[0]; up=np.array((0,pl[1],1.)); up/=np.linalg.norm(up); fr_=np.array((0,1.,-pl[1])); fr_/=np.linalg.norm(fr_)
ce=np.array(((ce[0]-CX)*K,ce[1]*K,ce[2]*K)); orig_=ce-up*1.4575*KF; noplano=lambda x,z,y:orig_+KF*(np.array((1.,0,0))*x+up*z+fr_*y)
linhas=[]
def ponto(c,n,uv,osso,peso): c=jogo(np.asarray(c))*ESC; n=jogo(np.asarray(n)); linhas.append([round(t*1e4) for t in c]+[round(t*127) for t in n]+[round(min(1,max(0,t))*65535) for t in uv]+list(osso)+list(peso))
pw={}
for v in range(len(P)):
    o=np.argsort(-w[v])[:4]; t=w[v][o]; t=t/t.sum(); r=[round(a*255) for a in t]; r[0]=255-sum(r[1:]); pw[v]=([int(a) if b else 0 for a,b in zip(o,r)],r)
for l,v in zip(LT,VT):
    for a,b in zip(l,v): ponto(Q[b],NO[a],UV[a],*pw[b])
def peca(osso,pts,y0,y1,cor,topo=True):   # placa com frente e lados; pts = contorno em (x,z)
    X_,Y_,H=onde_a[cor]; xs=[p[0] for p in pts]; zs=[p[1] for p in pts]; uv=lambda p:((X_+(p[0]-min(xs))/(max(xs)-min(xs))*H)/N,(Y_+(p[1]-min(zs))/(max(zs)-min(zs))*H)/N); area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1])); pts=pts if area>0 else pts[::-1]; o=([idx[osso],0,0,0],[255,0,0,0]); n=len(pts)
    for i in range(1,n-1):
        for p in(pts[0],pts[i],pts[i+1]): ponto(noplano(p[0],p[1],y1),-fr_,uv(p),*o)
    for i in range(n):
        a,b=pts[i],pts[(i+1)%n]; d=np.array((b[1]-a[1],-(b[0]-a[0]))); d/=np.linalg.norm(d); nn=np.array((1.,0,0))*d[0]+up*d[1]
        if d[1]>.9 and not topo: continue
        for p,y in((a,y1),(a,y0),(b,y0),(a,y1),(b,y0),(b,y1)): ponto(noplano(p[0],p[1],y),nn,uv(p),*o)
for l,s in((-1,'_d'),(1,'_e')):
    R_=lambda a,b,c,d:[(l*a,c),(l*b,c),(l*b,d),(l*a,d)]; z0=1.428
    peca('cabeca',R_(.131,.034,z0,1.497),.004,-.0018,'branco'); peca('f_iris'+s,R_(.095,.0505,z0,1.497),-.0012,-.0026,'iris'); peca('f_pupila'+s,R_(.0846,.0609,1.440,1.4834),-.0024,-.0034,'pupila'); peca('f_pupila'+s,[(q_+.0593+(.0135 if l<0 else -.0135)*0,z_) for q_,z_ in()] or R_(*((.0647,.0540) if l>0 else (.0915,.0808)),1.4660,1.4774),-.0030,-.0040,'brilho')
    peca('f_palp'+s,R_(.137,.030,z0,1.502),-.0010,-.0056,'pele',False); peca('f_cilio'+s,R_(.138,.029,1.4985,1.5025),-.0010,-.0072,'pupila'); peca('f_baixo'+s,R_(.136,.030,1.424,1.464),-.0010,-.0050,'pele')
    peca('f_sobr'+s,[(l*.151,1.490),(l*.153,1.512),(l*.128,1.541),(l*.030,1.527),(l*.021,1.518),(l*.022,1.482),(l*.034,1.480),(l*.100,1.490)],.002,-.012,'sobr')
u,inv=np.unique(np.array(linhas,np.int64),axis=0,return_inverse=True); inv=inv.ravel(); assert len(u)<65536 and abs(u[:,:3]).max()<32768
dados=bytearray(); onde={}
def guarda(nome,arr):
    while len(dados)%4: dados.append(0)
    onde[nome]=[len(dados),arr.size]; dados.extend(arr.tobytes())
guarda('pos',u[:,:3].astype('<i2')); guarda('nor',u[:,3:6].astype('i1')); guarda('uv',u[:,6:8].astype('<u2')); guarda('osso',u[:,8:12].astype('u1')); guarda('peso',u[:,12:16].astype('u1')); guarda('idx',inv.astype('<u2')); print('TRIANGULOS',len(inv)//3,'vertices',len(u),round(time.time()-t0,1),'s')
# ---------- movimentos ----------
mov='andar'
def sm(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
src=open(os.path.join(AQUI,'../amostra-regata/andar.py'),encoding='utf8').read(); exec(src[src.index('# ---------- caminhada'):src.index("\nif modo=='exportar'")])
MOV=[('arma',.9,'arma',.66,.64,36,.045),('arma',2.8,'arma',1.00,.52,42,.060)]   # andar mirando: o nosso
VOO0=VOO; QN=24; clipes=[]; ordem=[n for n,*_ in OSSOS]
def grava(grupo_,vel,passada,apoio,Ds):   # Ds = por quadro, osso -> matriz em relação à pose parada
    qs=[]; bac=[]; ant={}
    for D in Ds:
        for o_ in ordem:
            q_=D[o_].to_quaternion(); q_=(-q_.x,q_.z,q_.y,q_.w)
            if o_ in ant and sum(a*b for a,b in zip(q_,ant[o_]))<0: q_=tuple(-a for a in q_)
            ant[o_]=q_; qs.append(q_)
        bac.append(jogo(np.array(D['bacia']@J['bacia']))*ESC)
    i=len(clipes); clipes.append(dict(grupo=grupo_,vel=vel,passada=round(passada*ESC,4),apoio=apoio)); guarda('q%d'%i,(np.array(qs)*32767).round().astype('<i2')); guarda('b%d'%i,(np.array(bac)*1e4).round().astype('<i2'))
for grupo_,vel,tipo_,PASSO,APOIO,SAIDA,NOAR in MOV:
    NQ=QN; CORRE=tipo_=='correr'; ARMA=tipo_=='arma'; VOO=[(APOIO+(q_-.32)/.68*(1-APOIO),*r_) for q_,*r_ in VOO0]; alt=0.
    while max(pose(f,alt)[1] for f in range(NQ))>.992: alt-=.002
    grava(grupo_,vel,PASSO,APOIO,[pose(f,alt)[0] for f in range(NQ)]); print('CLIPE',grupo_,vel,round(alt,3))
# ---------- andar e correr do Tripo ----------
S1=Matrix.Diagonal((K,K,K,1))@Matrix.Translation((-CX,0,0)); S1i=S1.inverted(); mapa={'bacia':'Hips','coluna':'Spine1','peito':'Spine2','pescoco':'Neck','cabeca':'Head'}
for s,t in(('_d','Right'),('_e','Left')): mapa.update({'braco'+s:t+'Arm','antebraco'+s:t+'ForeArm','mao'+s:t+'ForeArm','coxa'+s:t+'UpLeg','canela'+s:t+'Leg','pe'+s:t+'Foot','dedos'+s:t+'ToeBase'})
pa={n:p for n,_,p in OSSOS}; rep={n:J[a] for n,a,_ in OSSOS}; ponta_={'braco':'cotovelo','antebraco':'punho','mao':'punho','coxa':'joelho','canela':'tornozelo','pe':'bola','dedos':'ponta'}
troca=lambda n:n[:-1]+('d' if n[-1]=='e' else 'e') if n[-2:] in('_d','_e') else n
MX=Matrix.Diagonal((-1,1,1))
def acao(nome):
    ac=[a for a in bpy.data.actions if a.name.startswith(nome)][0]; A.animation_data_create(); A.animation_data.action=ac
    if ac.slots: A.animation_data.action_slot=ac.slots[0]
    for tr in list(A.animation_data.nla_tracks): A.animation_data.nla_tracks.remove(tr)
    return ac.frame_range[1]
def tripo(f,F):   # giro de cada osso + lugar da bacia
    f%=F; sc.frame_set(int(f),subframe=f%1); r={}
    for o_,n in mapa.items():
        b=A.pose.bones['mixamorig:'+n]; m=S1@(A.matrix_world@b.matrix@A.data.bones[b.name].matrix_local.inverted()@A.matrix_world.inverted())@S1i; r[o_]=m.to_3x3().to_quaternion()
        if o_=='bacia': r['lugar']=m@J['bacia']
    return r
def direcao(n):   # para onde o osso aponta na pose parada
    k,l=n[:-2],n[-2:]; return (J[ponta_[k]+l]-(J['cotovelo'+l] if k=='mao' else rep[n])).normalized()
def espelho(D):   # a mesma pose vista no espelho, contando que os dois lados do corpo parado não são iguais
    r={}
    for n in ordem:
        q_=(MX@D[troca(n)].to_matrix()@MX).to_quaternion()
        if n[-2:] in('_d','_e'): q_=q_@direcao(n).rotation_difference(MX@direcao(troca(n)))
        r[n]=q_
    r['lugar']=MX@D['lugar']; return r
def mistura(a,b,t): r={n:a[n].slerp(b[n],t) for n in ordem}; r['lugar']=a['lugar'].lerp(b['lugar'],t); return r
def corpo(D):   # posições como o jogo faz: cada osso preso no pai
    r={'bacia':D['lugar'].copy()}
    for n in ordem[1:]: r[n]=r[pa[n]]+D[pa[n]]@(rep[n]-rep[pa[n]])
    return r
sola=lambda D,p,s:min([(p['dedos'+s]+D['dedos'+s]@(J[t+s]-V((0,0,.04))-J['bola'+s])).z for t in('bola','ponta')]+[(p['pe'+s]+D['pe'+s]@(J['calcanhar'+s]-J['tornozelo'+s])).z])
def ciclo(nome,passos,N=96):
    """um ciclo, começando no toque do pé direito. O andar vinha torto (bacia e peito virados e caídos para um lado): cada
    quadro vira a média com o seu espelho de meio ciclo depois, e o corpo fica reto sem perder o balanço."""
    F=acao(nome); C=F/passos; L=[tripo(i*C/N,F) for i in range(N)]; Q=[mistura(L[i],espelho(L[(i+N//2)%N]),.5) for i in range(N)]
    m=sum((q_['lugar'] for q_ in Q),V())/N
    for q_ in Q: q_['lugar']=q_['lugar']-V((m.x-J['bacia'].x,m.y-J['bacia'].y,0))
    y=[corpo(q_)['pe_d'].y for q_ in Q]; i0=int(np.argmin(y)); print('TORTO',nome,'gira',[round(math.degrees(sum(a) / N),1) for a in zip(*[l['peito'].to_euler() for l in L])],'->',[round(math.degrees(sum(a) / N),1) for a in zip(*[q_['peito'].to_euler() for q_ in Q])])
    return [Q[(i0+i)%N] for i in range(N)]
ANDA,CORRE_=ciclo('walk',2),ciclo('run',2)
def clipe(vel,t,apoio=.5,abre=1.,reto=0):
    """t = quanto do correr entra no andar; abre = coxas mais abertas; reto = graus que o tronco levanta; apoio = parte do ciclo com cada pé no chão"""
    N=len(ANDA); Q=[mistura(a,b,t) for a,b in zip(ANDA,CORRE_)]
    if abre!=1:
        for q_ in Q:
            for s in('_d','_e'):
                x_=q_['coxa'+s].to_euler().x*(abre-1); giro=[Matrix.Rotation(v_,3,'X').to_quaternion() for v_ in(x_,-.4*x_)]
                for o_ in('coxa','canela','pe','dedos','braco','antebraco','mao'):
                    q_[o_+s]=giro[o_ in('braco','antebraco','mao')]@q_[o_+s]
    for q_ in Q:
        for o_,k in(('coluna',.55),('peito',1),('pescoco',1),('cabeca',.25)): q_[o_]=Matrix.Rotation(-math.radians(reto*k),3,'X').to_quaternion()@q_[o_]
    P=[corpo(q_) for q_ in Q]; al={s:np.array([sola(q_,p,s) for q_,p in zip(Q,P)]) for s in('_d','_e')}; menor=np.minimum(al['_d'],al['_e'])
    if t>=.3: menor=np.minimum(menor,menor.min()+.045)   # correndo, os dois pés saem do chão só no meio do passo
    k=np.ones(9)/9; sobe=np.convolve(np.r_[menor[-4:],menor,menor[:4]],k,'valid')   # o pé de apoio encosta no chão
    for q_,h in zip(Q,sobe): q_['lugar']=q_['lugar']-V((0,.05*t,h))
    P=[corpo(q_) for q_ in Q]; z=np.array([sola(q_,p,'_d') for q_,p in zip(Q,P)]); y=np.array([p['dedos_d'].y for p in P])
    # ritmo: enquanto o pé direito está no chão, ele recua sempre na mesma velocidade do corpo. É isso que tira o escorregão
    i0=int(np.argmin(y)); v_=lambda a_,i:a_[int(i)%N]; ia=next(i for i in range(i0,i0+N//2) if v_(z,i)<.018 and v_(y,i+1)>v_(y,i)+.002)
    ib=ia+N//2 if t<.3 else max(i for i in range(ia,ia+N//2) if v_(z,i)<.012); yy=np.maximum.accumulate([v_(y,i) for i in range(ia,ib+1)])+np.arange(ib-ia+1)*1e-5
    apoio=.5 if t<.3 else apoio; tempo=list((yy-yy[0])/(yy[-1]-yy[0])*apoio); quando=list(range(ia,ib+1))
    if t>=.3: resto=ia+N//2-ib; tempo+=[apoio+(.5-apoio)*k_/resto for k_ in range(1,resto+1)]; quando+=[ib+k_ for k_ in range(1,resto+1)]
    passo=float(yy[-1]-yy[0])/apoio; print('CLIPE livre',vel,'passada',round(passo,2),'contato',ia,ib,'ritmo',round(vel/passo/ESC,2),'por s')
    novo=[]
    for k_ in range(QN):
        u_=k_/QN; i=float(np.interp(u_%.5,tempo,quando))+(N//2 if u_>=.5 else 0); novo.append(mistura(Q[int(i)%N],Q[(int(i)+1)%N],i%1))
    Ds=[]
    for q_ in novo:
        D={n:q_[n].to_matrix().to_4x4() for n in ordem}; D['bacia']=Matrix.Translation(q_['lugar'])@D['bacia']@Matrix.Translation(-J['bacia']); Ds.append(D)
    grava('livre',vel,passo,apoio,Ds)
clipe(.9,0); clipe(1.8,0,abre=1.3); clipe(3.0,.5,.37,reto=10); clipe(4.6,.8,.31,reto=18); clipe(7.8,1,.26)
rosto=dict(origem=[round(float(a)*ESC,5) for a in jogo(orig_)],alto=[round(float(a),5) for a in jogo(up)],escala=ESC*KF,ossos=[[n,-a,b] for n,(a,b) in ROSTO])
js=dict(rosto=rosto,ossos=[[n,idx.get(p,-1),[round(float(a)*ESC,5) for a in jogo(np.array(J[c]))]] for n,c,p in OSSOS],onde=onde,quadros=QN,clipes=clipes,atlas='data:image/jpeg;base64,'+base64.b64encode(open(arq,'rb').read()).decode(),dados=base64.b64encode(bytes(dados)).decode())
saida_=os.path.normpath(os.path.join(AQUI,'../../assets/modelos/lucas-regata.js')); open(saida_,'w',encoding='utf8',newline='\n').write("'use strict';\n// Gerado por arte/lucas-novo/exportar.py no Blender. Não edite à mão.\nconst MODELO_LUCAS_REGATA="+json.dumps(js,separators=(',',':'))+';\n'); print('FIM JS',os.path.getsize(saida_),round(time.time()-t0,1),'s')
