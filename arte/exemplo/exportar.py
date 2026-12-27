# Exemplo mínimo: um banco de praça. Copie esta pasta para começar um objeto novo.
# blender -b --factory-startup -P arte/exemplo/exportar.py   ->  arte/fotos/saida/banco.js
import os
ARTE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
exec(compile(open(os.path.join(ARTE,'ferramentas.py'),encoding='utf8').read(),'ferramentas.py','exec'))
# Medidas em metros, Z para cima, frente em -Y, chão em z=0. mat(nome,textura) cria material; caixa(centro,tamanho,material,chanfro,ângulos).
v=base('2f5d46',var=.05); v=riscos(v,'1f4232',40); mat('ferro_v',v,.5)
def banco():
    for i in range(4): caixa((0,-.19+i*.125,.45+random.uniform(-.003,.003)),(1.5,.11,.04),'madeira',.01)          # ripas do assento
    for i in range(3): caixa((0,.245+i*.03,.6+i*.13),(1.5,.035,.11),'madeira',.01,(-13,0,0))                      # encosto inclinado
    for s in(-1,1):
        caixa((s*.62,-.17,.215),(.06,.06,.43),'ferro_v',.012); caixa((s*.62,.2,.215),(.06,.06,.43),'ferro_v',.012)
        caixa((s*.62,.015,.41),(.055,.48,.045),'ferro_v',.01); barra((s*.62,.21,.4),(s*.62,.335,.93),.045,'ferro_v',.01)
        caixa((s*.62,-.17,.015),(.11,.11,.03),'ferro_v',.008); caixa((s*.62,.2,.015),(.11,.11,.03),'ferro_v',.008)
        for i in range(4): caixa((s*.62,-.19+i*.125,.474),(.022,.022,.01),'inox',.003)                              # parafusos
grupo('banco',(0,0,0),banco)
os.makedirs(os.path.join(ARTE,'fotos','saida'),exist_ok=True)
exportar(os.path.join(ARTE,'fotos','saida','banco.js'),'MODELO_BANCO','arte/exemplo/exportar.py',lambda n,parte,o,f:'fosco',chao=('banco',))
