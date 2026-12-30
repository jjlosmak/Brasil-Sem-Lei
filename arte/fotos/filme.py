# junta quadros .jpg num mp4: blender -b --factory-startup -P arte/fotos/filme.py -- pasta saida.mp4 [largura altura]
import bpy,os,sys
a=sys.argv[sys.argv.index('--')+1:]; P=os.path.abspath(a[0]); L=sorted(os.listdir(P)); W,H=(int(x) for x in(a[2:4] or (720,900)))
s=bpy.context.scene; r=s.render; r.resolution_x,r.resolution_y,r.resolution_percentage,r.fps=W,H,100,30; s.view_settings.view_transform='Standard'
st=s.sequence_editor_create().strips.new_image('v',os.path.join(P,L[0]),1,1)
for n in L[1:]: st.elements.append(n)
st.frame_final_duration=len(L); s.frame_start,s.frame_end=1,len(L); r.image_settings.file_format='FFMPEG'; r.ffmpeg.format='MPEG4'; r.ffmpeg.codec='H264'; r.ffmpeg.constant_rate_factor='HIGH'; r.ffmpeg.gopsize=15
r.filepath=os.path.abspath(a[1]); bpy.ops.render.render(animation=True); print('VIDEO',len(L),os.path.getsize(r.filepath))
