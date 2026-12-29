# junta os quadros do andar.py em quatro painéis e grava o vídeo:  blender -b --factory-startup -P arte/amostra-regata/juntar.py -- andar|correr|arma
import bpy,os,sys,numpy as np
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'saida'); mov=sys.argv[-1]; T=os.path.join(S,'quadros_'+mov); NQ,VOLTAS={'andar':(32,8),'arma':(34,7),'correr':(18,13)}[mov]; FPS,W,H=30,540,920
def le(n):
    i=bpy.data.images.load(os.path.join(T,n)); a=np.empty(W*H*4,np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(H,W,4)
y=np.linspace(0,1,H)[:,None,None]; ceu=np.array((.115,.110,.105))*(1.25-.35*y)   # fundo escuro, sem degrau no horizonte
def cola(a): return a[...,:3]*a[...,3:]+ceu*(1-a[...,3:])
arqs=[]
for f in range(NQ):
    c,l,t,e=(cola(le('%s_%02d.png'%(n,f))) for n in('canto' if mov!='arma' else 'frente','lado','tras' if mov!='arma' else 'canto','esq'))
    q=np.ones((2*H,2*W,4),np.float32); q[H:,:W,:3]=c; q[H:,W:,:3]=t; q[:H,:W,:3]=l; q[:H,W:,:3]=e*.72+l*.28
    i=bpy.data.images.new('q',2*W,2*H); i.pixels.foreach_set(np.clip(q,0,1).ravel()); i.filepath_raw=os.path.join(T,'j_%02d.png'%f); i.file_format='PNG'; i.save(); arqs.append(i.filepath_raw); bpy.data.images.remove(i)
s=bpy.context.scene; r=s.render; r.resolution_x,r.resolution_y,r.resolution_percentage,r.fps=2*W,2*H,100,FPS; s.view_settings.view_transform='Standard'; se=s.sequence_editor_create()
for v in range(VOLTAS):
    st=se.strips.new_image('v%d'%v,arqs[0],1,1+v*NQ)
    for a in arqs[1:]: st.elements.append(os.path.basename(a))
    st.frame_final_duration=NQ
s.frame_start,s.frame_end=1,NQ*VOLTAS; r.image_settings.file_format='FFMPEG'; r.ffmpeg.format='MPEG4'; r.ffmpeg.codec='H264'; r.ffmpeg.constant_rate_factor='HIGH'; r.ffmpeg.gopsize=15
r.filepath=os.path.join(S,'lucas-'+mov+'.mp4'); bpy.ops.render.render(animation=True); print('VIDEO',os.path.getsize(r.filepath))
