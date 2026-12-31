# blender -b --factory-startup -P pintar.py   leve-cor.png -> cor-pintada.png (sombreado de volume na regata e no colo)
import bpy,numpy as np
D='G:/bsl-blender/comparacao/gabriela/'; N=2048
with bpy.data.libraries.load(D+'leve-malha.blend') as (f,t): t.objects=['Leve']
o=t.objects[0]; bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me=o.data; Mw=np.array(o.matrix_world); co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); P=co.reshape(-1,3)@Mw[:3,:3].T+Mw[:3,3]; print('Z',P.min(0),P.max(0))
me.calc_loop_triangles(); LT=np.array([t.loops[:] for t in me.loop_triangles]); VT=np.array([t.vertices[:] for t in me.loop_triangles]); UV=np.empty(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',UV); UV=UV.reshape(-1,2)
pos=np.full((N,N,3),np.nan,np.float32); nor=np.zeros((N,N,3),np.float32)
for l,v in zip(LT,VT):
    p=P[v]
    if p[:,2].max()<.52 or p[:,2].min()>.76: continue
    a,b,c=UV[l]*N-.5; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-2; x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+2; d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; e=.3; m=(u>-e)&(w>-e)&(u+w<1+e); X,Y,u,w=X[m]%N,Y[m]%N,u[m],w[m]
    n=np.cross(p[1]-p[0],p[2]-p[0]); n/=np.linalg.norm(n)+1e-12; pos[Y,X]=p[0]+u[:,None]*(p[1]-p[0])+w[:,None]*(p[2]-p[0]); nor[Y,X]=n
im=bpy.data.images.load(D+'leve-cor.png'); T=np.empty(N*N*4,np.float32); im.pixels.foreach_get(T); T=T.reshape(N,N,4); C=T[...,:3]; lum=C@np.array((.3,.59,.11)); sat=C.max(-1)-C.min(-1)
x,y,z=pos[...,0],pos[...,1],pos[...,2]; ok=np.isfinite(x)&(nor[...,1]<-.12)&(np.abs(x)<.104)&(z>.54)&(z<.735)
cabelo=(lum<.34)&(sat<.2); pele=ok&~cabelo&(C[...,0]>C[...,2]*1.35)&(C[...,0]>C[...,1]*1.12)&(z>.62)&(np.abs(x)<.07); pano=ok&~cabelo&~pele
g=lambda v,s:np.exp(-(v/s)**2); ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); x=np.nan_to_num(x); z=np.nan_to_num(z)
s=np.zeros((N,N),np.float32); luz=np.zeros((N,N),np.float32)
for l in(-1,1):
    c=l*.046; dx=(x-c)/.044; arco=.5975+.020*np.clip(np.abs(dx),0,1.35)**2; d=z-arco; perto=ss(1.45,.75,np.abs(dx))
    s+=.20*perto*np.where(d>0,g(d,.013),g(d,.020)); luz+=.05*g(dx,.75)*g(z-.634,.016)
    for x0,z0,x1,z1,larg,f in((.094,.655,.060,.640,.0028,.10),(.098,.640,.068,.627,.0026,.08),(.080,.585,.062,.553,.0030,.09),(.030,.575,.036,.548,.0026,.06)):   # dobras do tecido
        ax,az,bx,bz=l*x0,z0,l*x1,z1; L2=(bx-ax)**2+(bz-az)**2; t=np.clip(((x-ax)*(bx-ax)+(z-az)*(bz-az))/L2,0,1); dist=np.hypot(x-ax-t*(bx-ax),z-az-t*(bz-az)); s+=f*g(dist,larg)*(1-.6*t)
s+=.09*g(x,.012)*ss(.592,.612,z)*ss(.672,.645,z)
sp=np.zeros_like(s)
sp+=.13*g(x,.007)*ss(.655,.664,z)*ss(.690,.668,z)
for l in(-1,1):   # clavículas
    zc=.7055+.10*np.abs(x); sp+=.10*g(z-zc,.0035)*ss(.010,.018,l*x)*ss(.060,.045,l*x); luz+=.05*g(z-zc-.007,.004)*ss(.010,.018,l*x)*ss(.060,.045,l*x)
s=np.clip(s,0,.30); tom_pano=np.array((1.0,.93,.80)); tom_pele=np.array((.72,1.05,1.15))
f=1-(s[...,None]*tom_pano)*pano[...,None]-(sp[...,None]*tom_pele)*pele[...,None]; f+=luz[...,None]*(pano|pele)[...,None]
print('pano',pano.sum(),'pele',pele.sum(),'escuro max',float(s[pano].max())); T[...,:3]=np.clip(C*f,0,1); q=bpy.data.images.new('p',N,N); q.pixels.foreach_set(T.ravel()); q.filepath_raw=D+'cor-pintada.png'; q.file_format='PNG'; q.save()
