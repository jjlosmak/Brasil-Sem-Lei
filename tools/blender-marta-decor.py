"""Original Casa 12 accents, Blender metres; coordinates use the game's x,y,z.
Run: blender -b --factory-startup --python-exit-code 1 -P tools/blender-marta-decor.py -- OUTPUT_DIR
"""
import sys,re,math
from pathlib import Path
import bpy
out=Path(sys.argv[sys.argv.index("--")+1]).resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
mat=bpy.data.materials.new('Cor pintada · Casa 12')
mat.use_nodes=True
tree=mat.node_tree
node=tree.nodes.new('ShaderNodeVertexColor')
node.layer_name='Paint'
bsdf=tree.nodes.get('Principled BSDF')
tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value=.86

def color(s,k):
    assert re.fullmatch('[0-9a-f]{6}',s)
    def linear(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(linear(min(1,int(s[i:i+2],16)/255*k)) for i in (0,2,4))+(1,)
def room(name,build):
    vs=[]; faces=[]; cols=[]
    def box(x,y,z,w,h,d,ink,angle=0):
        a=len(vs); ca,sa=math.cos(angle),math.sin(angle)
        for u,v,t in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]:
            dx,dz=u*w/2,t*d/2
            vs.append((x+dx*ca-dz*sa,-(z+dx*sa+dz*ca),y+v*h/2))
        for f,shade in zip([(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],(.96,.91,.78,.9,1.06,.86)):
            faces.append(tuple(a+i for i in f)); cols.append(color(ink,shade))
    build(box)
    m=bpy.data.meshes.new(name); m.from_pydata(vs,[],faces);m.update()
    attr=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    m.color_attributes.active_color=attr
    for p in m.polygons:
        for li in p.loop_indices:attr.data[li].color=cols[p.index]
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);m.materials.append(mat)
    o.select_set(True)
def sala(b):
    # porta-retratos e livros sobre rack; não ocupa a mesa de contas.
    for x,y,w,h in [(-4.22,1.06,.25,.26),(-3.96,1.09,.20,.28)]:
        b(x,y,-1.458,w,h,.045,'693e36');b(x,y,-1.430,w-.041,h-.038,.012,'ead7ad');b(x,y-.011,-1.421,w*.53,h*.54,.009,'788f76')
    for i,col in enumerate(['a65c47','52746d','d0a66b']):
        b(-2.72,0.965+.027*i,-1.60,.17-.021*i,.027,.17,col,.12*i)
    # quadros estreitos acima do rodapé, rente à parede.
    for x,z in [(-4.10,-2.41),(-3.42,-2.41)]:
        b(x,1.98,z,.45,.38,.042,'724c37')
        b(x,1.98,z+.026,.39,.32,.012,'e9cf9b')
        b(x,1.94,z+.036,.26,.105,.005,'748959')
def cozinha(b):
    # Potes sobre gabinete superior e kit de pia sem cobrir a mesa.
    for i,c in enumerate(['cf9953','c86a42','d3b276']):
        x=4.32+i*.24; w=.145+i*.017; h=.22-i*.021
        b(x,2.94+h/2,-4.995,w,h,.145,c);b(x,2.934+h,-4.995,w+.021,.036,.162,'654736')
    b(4.96,1.154,-4.87,.27,.06,.16,'968d5b')
    b(4.91,1.199,-4.88,.111,.038,.073,'d4a64c')
    b(5.20,1.217,-5.02,.105,.19,.105,'679180')
    b(5.20,1.331,-5.02,.075,.05,.075,'e4e1c9')
    # Pano pendurado na frente do gabinete existente.
    b(5.02,.94,-4.53,.23,.035,.035,'a6824b');b(5.02,.81,-4.50,.195,.255,.022,'ae6253')
    for yy in [.727,.755]:b(5.02,yy,-4.485,.18,.011,.008,'ebc8a0')
def colcha(b,x,z,y,w,d,palette):
    # Uma camada fina e um vivo baixo, sem ocupar o caminho.
    b(x,y,z,w,.030,d,palette[0])
    for j in range(5):
        for i in range(4):
            b(x+w*((i+.5)/4-.5),y+.018,z+d*((j+.5)/5-.5),w/4-.013,.006,d/5-.012,palette[(i+2*j)%len(palette)])
    b(x,y+.021,z-d/2+.035,w-.028,.012,.028,palette[1])
def lucas(b):
    colcha(b,5.40,2.31,.84,1.78,1.72,['496a76','6e8b8b','ac925e','335663','789187'])
    for x in [5.01,5.79]:
        b(x,.858,3.57,.67,.065,.39,'e2d6b5');b(x,.885,3.57,.58,.038,.33,'f0e3c8')
    # Caderno, caneta e despertador sobre o criado já existente.
    b(6.57,.677,4.29,.215,.055,.23,'70664e',-.13)
    b(6.57,.709,4.29,.203,.013,.22,'ded4b0',-.13)
    b(6.62,.723,4.34,.13,.018,.014,'354957',.46)
    b(6.69,.742,4.42,.155,.183,.103,'565d5a')
    b(6.69,.756,4.36,.112,.073,.013,'859374')
def gabriel(b):
    colcha(b,-4.15,-4.25,.706,.86,1.44,['8d6e51','b6a170','7d8a77','65747b'])
    # Escrivaninha existente; itens no tampo e sem sobrepor os livros antigos.
    b(-6.20,.793,-4.21,.30,.036,.26,'87534a',-.12)
    b(-6.20,.815,-4.21,.272,.017,.235,'e6d2a7',-.12)
    b(-5.99,.817,-4.01,.15,.08,.09,'70533d')
    b(-6.19,.822,-4.13,.17,.012,.016,'324653',.28)
def bain(b):
    # Toalha rente à parede acima da pia; saboneteira sobre a cuba.
    b(-3.397,1.58,-3.55,.038,.045,.44,'8e9b97')
    b(-3.357,1.36,-3.55,.034,.42,.34,'69948f')
    for j in [1.20,1.24]:b(-3.336,j,-3.55,.009,.017,.31,'bbd4bf')
    b(-3.17,1.036,-3.11,.15,.020,.095,'7f9f95')
    b(-3.17,1.056,-3.11,.103,.027,.062,'e7d6af')
    # Louça com borda, tampa e descarga; ocupa a projeção já sólida.
    b(-1.45,.591,-5.065,.414,.044,.462,'efeee1')
    b(-1.45,.618,-5.047,.338,.020,.382,'d4ddd5')
    b(-1.45,.633,-5.041,.284,.017,.319,'e7e6d8')
    b(-1.45,.885,-5.38,.44,.035,.175,'e9ebde')
    b(-1.43,.909,-5.355,.092,.014,.045,'a6b6ad')
    # Frascos pequenos numa prateleira rente à parede do box.
    b(-3.02,1.26,-5.235,.49,.040,.18,'9daea9')
    b(-3.15,1.376,-5.225,.088,.191,.093,'74a29a')
    b(-3.15,1.485,-5.225,.078,.031,.073,'e5dfc7')
    b(-2.98,1.348,-5.219,.108,.138,.112,'c49a61')
    b(-2.98,1.434,-5.219,.092,.033,.095,'e7d1a8')
for name,fn in [('Sala',sala),('Cozinha',cozinha),('Lucas',lucas),('Gabriel',gabriel),('Banheiro',bain)]:
    room(name,fn)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'marta-detalhe.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'marta-detalhe.glb'),export_format='GLB',use_selection=True,export_yup=True)
