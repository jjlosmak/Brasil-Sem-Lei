# Gabriela (corpo do Tripo, já leve) -> assets/modelos/gabriela.js: malha, 20 ossos (os 19 do Lucas + cabelo) e peças do rosto.
# blender -b --factory-startup -P arte/gabriela/exportar.py
# Não leva movimentos: quem anda é js/gente.js, com os movimentos do Lucas ajustados ao corpo dela e o jeito dela por cima.
# Partes iguais às de arte/lucas-novo/exportar.py: leitura da textura, preenchimento e peças do rosto.
import bpy,os,math,json,base64,time,numpy as np
from mathutils import Vector as V
AQUI=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(AQUI,'saida'); os.makedirs(S,exist_ok=True); t0=time.time()
K=1.66; CX=0.; ESC=1.2; N=2048; KF=.95; XO=.0145     # K = altura em metros; KF = tamanho do rosto; XO = olhos mais afastados que os do Lucas
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=os.path.join(AQUI,'gabriela-leve.glb'))
B=[o for o in bpy.data.objects if o.type=='MESH'][0]; me=B.data
Mw=np.array(B.matrix_world); co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); P=co.reshape(-1,3)@Mw[:3,:3].T+Mw[:3,3]
me.calc_loop_triangles(); LT=np.array([t.loops[:] for t in me.loop_triangles]); VT=np.array([t.vertices[:] for t in me.loop_triangles])
NO=np.array([n.vector[:] for n in me.corner_normals])@Mw[:3,:3].T; NO/=np.linalg.norm(NO,axis=1,keepdims=True)
UV=np.empty(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',UV); UV=UV.reshape(-1,2); lv=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',lv)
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
E1=6.522e-4; px=lambda a,b,c,d:((a-322)*E1,(c-322)*E1,.685+(322-d)*E1,.685+(322-b)*E1)   # medidas tiradas da foto de frente, em pontos
SOBR=[px(182,10,298,67),px(343,10,472,67)]; OLHO=[px(186,58,287,124),px(358,58,466,124)]; BOCA=[px(262,150,380,188)]; NARIZ=px(296,126,346,154); FLAG=px(384,125,475,177)
dentro=lambda x,z,q:(x>q[0])&(x<q[1])&(z>q[2])&(z<q[3]); PX,PY,PZ_=pos[...,0],pos[...,1],pos[...,2]
fr=lambda p:(p[...,2]>.755)&(p[...,2]<.895)&(np.abs(p[...,0])<.092)&(p[...,1]<-.075)
q=ok&fr(pos)&(nor[...,1]<-.93)&~dentro(PX,PZ_,NARIZ)&(lum>.36); f=pos[q]
for _ in range(8): Mq=np.c_[f[:,0],f[:,2],np.ones(len(f))]; pl=np.linalg.lstsq(Mq,f[:,1],rcond=None)[0]; r=f[:,1]-Mq@pl; f=f[np.abs(r-np.median(r))<max(.002,np.abs(r).std()*1.3)]
plano=lambda x,z:pl[0]*x+pl[1]*z+pl[2]; print('PLANO do rosto',pl.round(4),'pontos',len(f))
desv=PY-plano(PX,PZ_); F=ok&fr(pos)&(nor[...,1]<-.4)&(np.abs(desv)<.009); mk=np.zeros_like(F)
for b in SOBR+OLHO+BOCA: mk|=dentro(PX,PZ_,b)
mk_=mk&~dentro(PX,PZ_,NARIZ); flag=dentro(PX,PZ_,FLAG)
X0,X1,Z0,Z1=-.095,.095,.750,.900; E=3000; gw,gh=int((X1-X0)*E),int((Z1-Z0)*E)
def grade(sel):
    a=np.zeros((gh,gw,3)); n=np.zeros((gh,gw)); x=((pos[sel][:,0]-X0)*E).astype(int).clip(0,gw-1); z=((pos[sel][:,2]-Z0)*E).astype(int).clip(0,gh-1); np.add.at(a,(z,x),T_[sel]); np.add.at(n,(z,x),1); return a/np.maximum(n,1)[...,None],n>0
g0,m0=grade(F); orig=preenche(g0,m0); g1,m1=grade(F&~mk&~flag&(lum>.40)&(T_[...,0]>T_[...,2]*1.4)); pele=preenche(g1,m1); rng=np.random.default_rng(3); pele=pele*(1+preenche(rng.normal(0,.05,(gh,gw,1)).repeat(3,2),rng.random((gh,gw))<.4)*.35)
bordas=ok&fr(pos)&(np.abs(desv)<.02)&mk_; sel=(F&~flag&(mk|(lum<.36)&(PZ_<.885)&(np.abs(PX)<.088)))|(bordas&~flag); x=((pos[sel][:,0]-X0)*E).astype(int).clip(0,gw-1); z=((pos[sel][:,2]-Z0)*E).astype(int).clip(0,gh-1); T_[sel]=pele[z,x]; print('APAGADO',sel.sum())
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
sb=np.array(hx('2a1712'))+np.zeros((16,16,3))
amostra('pele',rec(pele,px(290,62,350,118))); amostra('sobr',sb*(1+rng.normal(0,.05,(16,16,1)))); amostra('branco',grad('f3f3f0','bdb9b8')); amostra('iris',grad('8a5234','361a11')); amostra('pupila',chapa('120c0a')); amostra('brilho',chapa('ffffff'))
fim=bpy.data.images.new('atlas',N,N); q=np.ones((N,N,4),np.float32); q[...,:3]=np.clip(T_,0,1); fim.pixels.foreach_set(q.ravel()); arq=os.path.join(S,'atlas-gabriela.jpg'); fim.filepath_raw=arq; fim.file_format='JPEG'; fim.save(quality=88); print('ATLAS',os.path.getsize(arq),round(time.time()-t0,1),'s')
# ---------- rosto liso ----------
dv=P[:,1]-plano(P[:,0],P[:,2]); mf=np.zeros(len(P),bool)
for b in SOBR+OLHO+BOCA: mf|=dentro(P[:,0],P[:,2],b)
mf&=(np.abs(dv)<.010)&~dentro(P[:,0],P[:,2],NARIZ); print('LISOS',mf.sum()); P[mf,1]=plano(P[mf,0],P[mf,2]); npl=np.array((pl[0],-1,pl[1])); npl/=np.linalg.norm(npl); NO[mf[lv]]=npl
# ---------- juntas ----------
q=lambda x,y,z:V((x*K,y*K,z*K)); J={'bacia':q(0,-.012,.43),'coluna':q(0,-.01,.50),'peito':q(0,.0,.60),'pescoco':q(0,.020,.725),'cabeca':q(0,.020,.757),'cabelo':q(0,.085,.74)}
for l,s in((1,'_e'),(-1,'_d')):
    for n,x,y,z in(('ombro',.122,.018,.700),('cotovelo',.147,.018,.560),('punho',.186,-.012,.440),('quadril',.068,-.012,.405),('joelho',.082,-.026,.245),('tornozelo',.100,.004,.066),('bola',.104,-.070,.022),('ponta',.104,-.135,.022),('calcanhar',.104,.072,.022)): J[n+s]=q(l*x,y,z)
OSSOS=[('bacia','bacia',None),('coluna','coluna','bacia'),('peito','peito','coluna'),('pescoco','pescoco','peito'),('cabeca','cabeca','pescoco')]
for s in('_d','_e'): OSSOS+=[('braco'+s,'ombro'+s,'peito'),('antebraco'+s,'cotovelo'+s,'braco'+s),('mao'+s,'punho'+s,'antebraco'+s),('coxa'+s,'quadril'+s,'bacia'),('canela'+s,'joelho'+s,'coxa'+s),('pe'+s,'tornozelo'+s,'canela'+s),('dedos'+s,'bola'+s,'pe'+s)]
OSSOS.append(('cabelo','cabelo','cabeca')); idx={n:i for i,(n,*_) in enumerate(OSSOS)}; Q=np.c_[P[:,0]*K,P[:,1]*K,P[:,2]*K]
# ---------- pesos, pela forma e pela cor ----------
x,y,z=P.T; ax=np.abs(x); cv=np.zeros((len(P),3)); nv=np.zeros(len(P)); np.add.at(cv,lv,T_[(UV[:,1]*N).astype(int).clip(0,N-1),(UV[:,0]*N).astype(int).clip(0,N-1)]); np.add.at(nv,lv,1); cv/=nv[:,None]; lu=cv@np.array((.3,.59,.11)); sa=cv.max(1)-cv.min(1)
_,pt=np.unique(P.round(5),axis=0,return_inverse=True); pt=pt.ravel(); nq=pt.max()+1; TP=pt[VT]; ar=np.r_[TP[:,[0,1]],TP[:,[1,2]],TP[:,[2,0]]]; ar=np.r_[ar,ar[:,::-1]]
def maioria(m,vezes=2):   # cada ponto segue a maioria dos vizinhos, para não sobrar ponto perdido
    m=m.astype(float)
    for _ in range(vezes):
        so=np.bincount(pt,m,nq); qt=np.bincount(pt,minlength=nq); a=so/qt; so=a*2+np.bincount(ar[:,0],a[ar[:,1]],nq); m=((so/(2+np.bincount(ar[:,0],minlength=nq)))>.5)[pt]*1.
    return m>.5
rosto_=(y<-.085)&(ax<.09)&(z>.755)&(z<.89)&(np.abs(y-plano(x,z))<.02)
cab_=maioria((lu<.36)&(sa<.22)&(z>.52)&~rosto_)
lim=np.interp(z,(.34,.41,.44,.46,.48,.50,.52,.54,.56,.60,.62,.64,.74),(.130,.139,.138,.1355,.127,.119,.111,.102,.098,.097,.097,.098,.100))   # meio do vão entre braço e corpo, medido em fatias
jeans=(cv[:,2]>cv[:,0]*1.02)&(z<.52); br=(ax>lim)&(z<.742)&(z>.34); duv=br&(z>.35)&(z<.50)&(ax<lim+.006); br[duv&jeans]=False; br[(sa<.17)&(lu>.48)&(z>.52)&(ax<np.where(z>.60,.108,lim+.003))]=False   # a regata é do tronco
pele_=(cv[:,0]>cv[:,2]*1.7)&(sa>.2)&(z<.70); mao_z=(z>.36)&(z<.442)   # onde braço e corpo se encostam, quem decide é a cor: pele é braço, tecido é corpo
br|=pele_&(mao_z&(ax>.128)|(z>.60)&(z<.645)&(ax>.0925)); br[mao_z&~pele_&(cv[:,1]<cv[:,2]*1.25)&(ax<.17)]=False
br=maioria(br&~cab_,1)
def ilhas(m,menor=90):   # retalho pequeno cercado do outro lado passa para ele: era o que voava junto com o braço
    q=np.bincount(pt,m,nq)/np.bincount(pt,minlength=nq)>.5; troca=0
    for _ in range(4):
        r=np.arange(nq); e=ar[q[ar[:,0]]==q[ar[:,1]]]
        while True:
            n=r.copy(); np.minimum.at(n,e[:,0],r[e[:,1]]); n=n[n]
            if (n==r).all(): break
            r=n
        tam=np.bincount(r,minlength=nq)[r]; dif=np.zeros(nq,bool); dif[r[ar[:,0][q[ar[:,0]]!=q[ar[:,1]]]]]=True; v=(tam<menor)&dif[r]
        if not v.any(): break
        q[v]=~q[v]; troca+=v.sum()
    print('ILHAS trocadas',troca); return q[pt]
br=ilhas(br)&~cab_
w=np.zeros((len(P),20)); a=idx
# tronco e cabeça por altura
b=[1-ss(.45,.52,z),0,0,0,0]; t1=ss(.45,.52,z); t2=ss(.53,.60,z); t3=ss(.712,.738,z); t4=ss(.738,.762,z)
w[:,0]=1-t1; w[:,1]=t1*(1-t2); w[:,2]=t2*(1-t3); w[:,3]=t3*(1-t4); w[:,4]=t4
# pernas
per=(z<.47)&~br&~cab_; L_=np.where(z>.36,ss(-.018,.018,x),(x>0)*1.); k=1-ss(.345,.435,z); j=1-ss(.205,.285,z); p_=1-ss(.055,.085,z); dd=p_*(1-ss(-.085,-.055,y)); n_=np.zeros_like(w); n_[:,0]=1-k
for s,pp in(('_e',L_),('_d',1-L_)): n_[:,a['coxa'+s]]=k*(1-j)*pp; n_[:,a['canela'+s]]=k*j*(1-p_)*pp; n_[:,a['pe'+s]]=k*j*(p_-dd)*pp; n_[:,a['dedos'+s]]=k*j*dd*pp
m=((1-ss(.44,.47,z))*per)[:,None]; w=w*(1-m)+n_*m
# braços
for s,l in(('_d',-1),('_e',1)):
    o,c,p=(np.array(J[t+s]) for t in('ombro','cotovelo','punho')); d=(c-o)/np.linalg.norm(c-o)+(p-c)/np.linalg.norm(p-c); d/=np.linalg.norm(d); e=ss(-.055,.055,(Q-c)@d); h=1-ss(.422,.436,z)
    lado=(x*l>0)&~cab_; g=np.where(z>.655,ss(.088,.116,ax)*(1-ss(.735,.75,z)),0)*lado; g=np.where(br&lado,np.maximum(g,np.where(z>.655,g+(1-g)*(1-ss(.655,.69,z)),1)),g*(z>.655)); g=g[:,None]; q=np.zeros_like(w)
    q[:,a['braco'+s]]=1-e; q[:,a['antebraco'+s]]=e*(1-h); q[:,a['mao'+s]]=e*h; w=w*(1-g)+q*g
# cabelo: em cima vai com a cabeça; atrás balança no osso próprio; a mecha da frente cai sobre o peito
fr_c=cab_&(y<.02)&(z<.76); tr=cab_&~fr_c; q=np.zeros_like(w); u=1-ss(.63,.80,z); q[:,4]=1-u; q[:,a['cabelo']]=np.where(tr,u,0); r=ss(.62,.76,z); q[fr_c,4]=(r*.55)[fr_c]; q[fr_c,2]=(1-r*.55)[fr_c]; w[cab_]=q[cab_]
# alisa os pesos entre vizinhos só onde partes diferentes se encostam
W0=np.zeros((nq,20)); np.add.at(W0,pt,w); W0/=np.bincount(pt,minlength=nq)[:,None]; gr=np.bincount(ar[:,0],minlength=nq)[:,None]
for _ in range(2): s_=np.zeros_like(W0); np.add.at(s_,ar[:,0],W0[ar[:,1]]); W0=(W0*2+s_)/(2+gr)
PQ=np.zeros((nq,3)); PQ[pt]=P; axila=((np.abs(PQ[:,2]-.632)<.042)&(np.abs(np.abs(PQ[:,0])-.098)<.016))[:,None]   # a pele da axila acompanha o braço aos poucos
for _ in range(7): s_=np.zeros_like(W0); np.add.at(s_,ar[:,0],W0[ar[:,1]]); W0=np.where(axila,(W0+s_)/(1+gr),W0)
w=W0[pt]; w/=w.sum(1,keepdims=True)
pte=br[VT].any(1)&~br[VT].all(1)&(z[VT]<.600).all(1); print('PONTES braço-corpo tiradas',pte.sum(),'braço',br.sum(),'cabelo',cab_.sum(),'mecha',fr_c.sum()); LT,VT=LT[~pte],VT[~pte]
# ---------- peças do rosto ----------
ROSTO=[(q_+s,(l*x_,z_)) for s,l in(('_d',-1),('_e',1)) for q_,x_,z_ in(('sobr',.101,1.514),('iris',.0728+XO,1.4575),('pupila',.0728+XO,1.4617),('palp',.0835+XO,1.502),('cilio',.0835+XO,1.5005),('baixo',.083+XO,1.424))]
idx.update({'f_'+n:20+i for i,(n,_) in enumerate(ROSTO)}); jogo=lambda v:np.stack([-v[...,0],v[...,2],v[...,1]],-1)
zc=.685+(322-91)*E1; up=np.array((0,pl[1],1.)); up/=np.linalg.norm(up); fr_=np.array((0,1.,-pl[1])); fr_/=np.linalg.norm(fr_); ce=np.array((0,plano(0,zc)*K,zc*K)); orig_=ce-up*1.4575*KF; noplano=lambda x,z,y:orig_+KF*(np.array((1.,0,0))*x+up*z+fr_*y)
linhas=[]
def ponto(c,n,uv,osso,peso): c=jogo(np.asarray(c))*ESC; n=jogo(np.asarray(n)); linhas.append([round(t*1e4) for t in c]+[round(t*127) for t in n]+[round(min(1,max(0,t))*65535) for t in uv]+list(osso)+list(peso))
pw={}
for v in range(len(P)):
    o=np.argsort(-w[v])[:4]; t=w[v][o]; t=t/t.sum(); r=[round(a_*255) for a_ in t]; r[0]=255-sum(r[1:]); pw[v]=([int(a_) if b_ else 0 for a_,b_ in zip(o,r)],r)
for l,v in zip(LT,VT):
    for a_,b_ in zip(l,v): ponto(Q[b_],NO[a_],UV[a_],*pw[b_])
def peca(osso,pts,y0,y1,cor,topo=True):   # placa com frente e lados; pts = contorno em (x,z)
    X_,Y_,H=onde_a[cor]; xs=[p[0] for p in pts]; zs=[p[1] for p in pts]; uv=lambda p:((X_+(p[0]-min(xs))/(max(xs)-min(xs))*H)/N,(Y_+(p[1]-min(zs))/(max(zs)-min(zs))*H)/N); area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1])); pts=pts if area>0 else pts[::-1]; o=([idx[osso],0,0,0],[255,0,0,0]); n=len(pts)
    for i in range(1,n-1):
        for p in(pts[0],pts[i],pts[i+1]): ponto(noplano(p[0],p[1],y1),-fr_,uv(p),*o)
    for i in range(n):
        a,b=pts[i],pts[(i+1)%n]; d=np.array((b[1]-a[1],-(b[0]-a[0]))); d/=np.linalg.norm(d); nn=np.array((1.,0,0))*d[0]+up*d[1]
        if d[1]>.9 and not topo: continue
        for p,y in((a,y1),(a,y0),(b,y0),(a,y1),(b,y0),(b,y1)): ponto(noplano(p[0],p[1],y),nn,uv(p),*o)
for l,s in((-1,'_d'),(1,'_e')):
    R_=lambda a,b,c,d:[(l*(a+XO),c),(l*(b+XO),c),(l*(b+XO),d),(l*(a+XO),d)]; z0=1.428
    peca('cabeca',R_(.131,.034,z0,1.497),.004,-.0018,'branco'); peca('f_iris'+s,R_(.095,.0505,z0,1.497),-.0012,-.0026,'iris'); peca('f_pupila'+s,R_(.0846,.0609,1.440,1.4834),-.0024,-.0034,'pupila')
    b0,b1=((.0647,.0540) if l>0 else (.0915,.0808)); peca('f_pupila'+s,R_(b0,b1,1.4660,1.4774),-.0030,-.0040,'brilho')
    peca('f_palp'+s,R_(.137,.030,z0,1.502),-.0010,-.0056,'pele',False); peca('f_baixo'+s,R_(.136,.030,1.424,1.464),-.0010,-.0050,'pele')
    peca('f_cilio'+s,[(l*(a_+XO),b_) for a_,b_ in((.029,1.4970),(.029,1.5015),(.060,1.5055),(.138,1.5065),(.149,1.5135),(.146,1.5010),(.137,1.4960))],-.0010,-.0072,'pupila')
    peca('f_sobr'+s,[(l*a_,b_) for a_,b_ in((.156,1.505),(.158,1.513),(.134,1.534),(.050,1.527),(.045,1.522),(.046,1.507),(.054,1.504),(.112,1.513))],.002,-.0065,'sobr')
u,inv=np.unique(np.array(linhas,np.int64),axis=0,return_inverse=True); inv=inv.ravel(); assert len(u)<65536 and abs(u[:,:3]).max()<32768
dados=bytearray(); onde={}
def guarda(nome,arr):
    while len(dados)%4: dados.append(0)
    onde[nome]=[len(dados),arr.size]; dados.extend(arr.tobytes())
guarda('pos',u[:,:3].astype('<i2')); guarda('nor',u[:,3:6].astype('i1')); guarda('uv',u[:,6:8].astype('<u2')); guarda('osso',u[:,8:12].astype('u1')); guarda('peso',u[:,12:16].astype('u1')); guarda('idx',inv.astype('<u2')); print('TRIANGULOS',len(inv)//3,'vertices',len(u))
rosto=dict(origem=[round(float(a_)*ESC,5) for a_ in jogo(orig_)],alto=[round(float(a_),5) for a_ in jogo(up)],escala=ESC*KF,ossos=[[n,-a_,b_] for n,(a_,b_) in ROSTO],boca=[0,1.369,.74],labio=[[.36,.12,.085],[.62,.27,.18]])
js=dict(rosto=rosto,ossos=[[n,idx.get(p,-1),[round(float(a_)*ESC,5) for a_ in jogo(np.array(J[c]))]] for n,c,p in OSSOS],onde=onde,atlas='data:image/jpeg;base64,'+base64.b64encode(open(arq,'rb').read()).decode(),dados=base64.b64encode(bytes(dados)).decode())
saida_=os.path.normpath(os.path.join(AQUI,'../../assets/modelos/gabriela.js')); open(saida_,'w',encoding='utf8',newline='\n').write("'use strict';\n// Gerado por arte/gabriela/exportar.py no Blender. Não edite à mão.\nconst MODELO_GABRIELA="+json.dumps(js,separators=(',',':'))+';\n'); print('FIM JS',os.path.getsize(saida_),round(time.time()-t0,1),'s')
