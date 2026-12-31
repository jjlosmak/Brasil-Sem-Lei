# Um andar pronto (esqueleto Manny da UE5, em FBX) -> assets/modelos/<saida>.js, para js/gente.js usar no lugar do andar do Lucas.
# blender -b --factory-startup -P arte/andares/exportar.py -- arquivo.fbx NOME_DA_CONSTANTE saida.js "origem e licença"
# Guarda só o giro de cada osso em relação à pose parada, a posição da bacia e a direção dos ossos parados. O arquivo original não vai para o repositório.
import bpy,sys,math,json,base64,numpy as np
from mathutils import Matrix,Quaternion as Q,Vector as V
FBX,NOME,SAIDA,ORIGEM=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=FBX)
s=bpy.context.scene; A=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; ini,fim=map(round,bpy.data.actions[0].frame_range); N=fim-ini; FPS=s.render.fps/s.render.fps_base
OSSOS=[('bacia','pelvis'),('coluna','spine_02'),('peito','spine_05'),('pescoco','neck_01'),('cabeca','head')]
for l,r in (('_d','_r'),('_e','_l')):
    braco=[('braco','upperarm'),('antebraco','lowerarm'),('mao','hand')]; perna=[('coxa','thigh'),('canela','calf'),('pe','foot'),('dedos','ball')]
    OSSOS+=[(a+l,b+r) for a,b in braco+perna]
# Blender: anda para -Y, Z para cima. Jogo: anda para -Z, Y para cima, direita em +X.
C=Matrix(((-1,0,0),(0,0,1),(0,1,0))); jogo=lambda v:C@v; W=A.matrix_world; Wq=W.to_quaternion()
rep={a:jogo(W@A.data.bones[b].head_local) for a,b in OSSOS}; repq={a:Wq@A.data.bones[b].matrix_local.to_quaternion() for a,b in OSSOS}
pos=np.zeros((N+1,len(OSSOS),3)); rot=[]
for f in range(N+1):
    s.frame_set(ini+f); rot.append([])
    for i,(a,b) in enumerate(OSSOS):
        m=W@A.pose.bones[b].matrix; pos[f,i]=jogo(m.translation); d=((m.to_quaternion()@repq[a].inverted()).to_matrix()); rot[f].append((C@d@C.transposed()).to_quaternion())
print('REPOUSO',{k:[round(x,3) for x in v] for k,v in rep.items()})
print('FECHA',max(math.degrees(rot[0][i].rotation_difference(rot[N][i]).angle) for i in range(len(OSSOS))))
# tira o deslocamento e põe a viagem bem reta
anda=pos[N,0]-pos[0,0]; passada=math.hypot(anda[0],anda[2]); vira=Q((0,1,0),math.atan2(anda[0],-anda[2])); print('PASSADA',passada,'VEL',passada*FPS/N,'DESVIO',math.degrees(math.atan2(anda[0],-anda[2])))
Rv=np.array(vira.to_matrix()); solto=pos.copy()
for f in range(N+1): solto[f]-=anda*np.array([1,0,1])*f/N
reto=solto@Rv.T; reto[...,0]-=reto[:N,0,0].mean(); reto[...,2]-=reto[:N,0,2].mean()
rot=[[(vira@q) for q in l] for l in rot]
# a fase 0 é o calcanhar direito chegando ao chão
nomes=[a for a,_ in OSSOS]; ipe=nomes.index("pe_d"); f0=(int(np.argmin(reto[:N,ipe,2]))+2)%N; print("FASE0",f0)   # o calcanhar encosta uns dois quadros depois do ponto mais à frente
for s_ in '_d','_e':
    i=nomes.index('dedos'+s_); j=nomes.index('pe'+s_)
    print('PE',s_,[(round(float(reto[(f0+k)%N,j,0]),3),round(float(reto[(f0+k)%N,j,1]),3),round(float(reto[(f0+k)%N,i,1]),3),round(float(reto[(f0+k)%N,j,2]),3)) for k in range(0,N,2)])
q=np.zeros((N,len(OSSOS),4)); b=np.zeros((N,3)); p=np.zeros((N,4))   # p: tornozelos direito e esquerdo no chão (x,z), para o pé apoiado não escorregar
for f in range(N):
    g=(f+f0)%N; b[f]=reto[g,0]; p[f]=[reto[g,nomes.index('pe_d'),0],reto[g,nomes.index('pe_d'),2],reto[g,nomes.index('pe_e'),0],reto[g,nomes.index('pe_e'),2]]
    for i in range(len(OSSOS)):
        v=np.array([rot[g][i].x,rot[g][i].y,rot[g][i].z,rot[g][i].w]); q[f,i]=v if f==0 or v@q[f-1,i]>=0 else -v
dir_={}
def liga(k,a,c,chao=False):
    v=rep[c]-rep[a]
    if chao: v.y=0
    dir_[k]=[round(x,4) for x in v.normalized()]
for l in '_d','_e':
    liga('braco'+l,'braco'+l,'antebraco'+l); liga('antebraco'+l,'antebraco'+l,'mao'+l); liga('mao'+l,'antebraco'+l,'mao'+l)
    liga('coxa'+l,'coxa'+l,'canela'+l); liga('canela'+l,'canela'+l,'pe'+l); liga('pe'+l,'pe'+l,'dedos'+l,True); liga('dedos'+l,'pe'+l,'dedos'+l,True)
dados=np.round(q*32767).astype('<i2').tobytes()+np.round(b*1e4).astype('<i2').tobytes()+np.round(p*1e4).astype('<i2').tobytes()
M=dict(quadros=N,ossos=nomes,passada=round(passada,4),vel=round(passada*FPS/N,4),perna=round(rep['coxa_d'].y,4),bacia=round(rep['bacia'].y,4),dir=dir_,onde={'q':[0,N*len(OSSOS)*4],'b':[N*len(OSSOS)*8,N*3],'p':[N*len(OSSOS)*8+N*6,N*4]},dados=base64.b64encode(dados).decode())
open(SAIDA,'w',encoding='utf8',newline='\n').write("'use strict';\n// Gerado por arte/andares/exportar.py. Origem: "+ORIGEM+"\nconst "+NOME+"="+json.dumps(M,separators=(',',':'))+";\n")
print('SALVO',SAIDA,len(dados))
