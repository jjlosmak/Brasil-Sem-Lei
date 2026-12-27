# Exporta o carrinho e o Tio Zé em peças articuladas para o jogo.
# blender -b --factory-startup -P arte/tio-ze/exportar.py   ->  assets/modelos/tio-ze.js
import os
AQUI_=os.path.dirname(os.path.abspath(__file__)); RAIZ=os.path.dirname(os.path.dirname(AQUI_))
fonte=open(os.path.join(AQUI_,'carrinho.py'),encoding='utf8').read().split('# ---------- TIO ZÉ ----------')[0]
exec(compile(fonte.replace('os.path.abspath(__file__)','AQUI_+"/carrinho.py"'),'carrinho.py','exec'))

GRUPOS['carrinho']=((0,0,0),PECAS[:])
# As juntas ficam nos mesmos lugares do makeRig do jogo. Aqui -Y é a frente; o x do jogo é o contrário deste.
def perna(s):
    grupo('coxa'+'ED'[s<0],(s*.13,0,.78),lambda:caixa((s*.13,0,.585),(.232,.25,.42),'jeans',.03,afina=(1.04,1.03)))
    def f():
        caixa((s*.13,0,.24),(.218,.236,.36),'jeans',.025); caixa((s*.13,-.03,.075),(.225,.33,.12),'sapato',.03,seg=2); caixa((s*.13,-.03,.018),(.24,.35,.03),'borracha',.006)
    grupo('canela'+'ED'[s<0],(s*.13,0,.405),f)
def tronco():
    caixa((0,0,1.11),(.54,.3,.68),'camisa',.05,seg=2,afina=(1.04,1)); caixa((0,.005,.8),(.55,.31,.07),'sapato',.012)
    caixa((0,-.165,1.0),(.44,.03,.62),'avental',.012,(1.5,0,0)); caixa((0,-.185,.86),(.26,.02,.17),'avental',.008); caixa((0,-.197,.945),(.27,.012,.022),'creme',.003)
    texto('ZÉ',0,-.182,1.17,.017,.01,'creme',bev=.001)
    for s in(-1,1): barra((s*.17,-.165,1.29),(s*.13,-.1,1.47),.045,'avental',.006,.02); caixa((s*.09,-.13,1.45),(.15,.07,.05),'camisa',.014,(20,s*24,s*8))
    caixa((0,0,1.48),(.2,.19,.1),'pele',.03)
    caixa((.2,-.02,1.475),(.17,.36,.03),'papel',.01,(0,10,0)); caixa((.2,-.185,1.38),(.17,.03,.2),'papel',.01); caixa((.2,-.2,1.31),(.172,.012,.025),'vermelho',.002)
def braco(s):
    x=s*.38; l='ED'[s<0]
    def a():
        caixa((x,0,1.36),(.215,.225,.3),'camisa',.04,seg=2); caixa((x,0,1.215),(.225,.235,.035),'camisa',.012); caixa((x,0,1.165),(.165,.17,.12),'pele',.03)
    def b():
        caixa((x,0,.995),(.155,.16,.31),'pele',.03)
        if s<0: caixa((x,0,.9),(.172,.177,.05),'preto',.01); caixa((x+s*.09,0,.9),(.02,.075,.07),'inox',.006)
    def c():
        caixa((x,0,.79),(.1,.15,.12),'pele',.026,seg=2)
        for k in range(4): caixa((x-s*.012,-.056+k*.0375,.705),(.08,.033,.075),'pele',.012)
        caixa((x-s*.01,-.09,.77),(.055,.04,.09),'pele',.012)
    grupo('braco'+l,(x,0,1.44),a); grupo('antebraco'+l,(x,0,1.14),b); grupo('mao'+l,(x,0,.82),c)
for s in(-1,1): perna(s); braco(s)
grupo('tronco',(0,0,.78),tronco)
def pegador():
    for s in(-1,1): barra((-.38,-.02,.76),(-.38+s*.03,-.06,.5),.014,'inox',.003,.026)
    caixa((-.38,-.065,.49),(.05,.05,.21),'salsicha',.017,(90,0,90),2)
grupo('pegador',(-.38,0,.82),pegador)
H=1.76
def cabeca():
    caixa((0,0,H),(.5,.47,.52),'pele',.055,seg=2)
    for s in(-1,1):
        caixa((s*.265,.02,H-.01),(.05,.1,.13),'pele',.018,seg=2); caixa((s*.283,.01,H-.01),(.02,.055,.075),'pele_esc',.006)
        caixa((s*.252,-.03,H+.09),(.025,.3,.17),'cabelo',.008); caixa((s*.25,-.1,H-.14),(.045,.29,.26),'cabelo',.016)
        caixa((s*.115,-.235,H+.035),(.125,.02,.085),'branco',.008); caixa((s*.115,-.241,H-.014),(.12,.025,.016),'pele_esc',.006)
        caixa((s*.165,-.236,H-.065),(.1,.03,.07),'pele',.02,seg=2)
    caixa((0,.235,H),(.46,.03,.36),'cabelo',.014)
    caixa((0,-.262,H-.02),(.085,.09,.12),'pele',.024,(-8,0,0),2,afina=(.7,.6)); caixa((0,-.27,H-.065),(.115,.08,.05),'pele',.018,seg=2)
    caixa((0,-.2,H-.245),(.44,.14,.12),'cabelo',.03,seg=2); caixa((0,-.225,H-.235),(.3,.07,.08),'cabelo',.02)
    for i in range(7): caixa((-.18+i*.06,-.262-.012*(i%2),H-.272-.012*(3-abs(i-3))),(.066,.05,.14+.012*(3-abs(i-3))),'cabelo',.014)
    for s in(-1,1): caixa((s*.19,-.225,H-.165),(.09,.06,.13),'cabelo',.016); caixa((s*.068,-.268,H-.1),(.135,.06,.042),'cabelo',.016,(0,s*12,0),2)
    caixa((0,.01,H+.265),(.54,.52,.13),'bone',.03,seg=2); caixa((0,.02,H+.345),(.47,.45,.09),'bone',.035,seg=2,afina=(.86,.86)); caixa((0,.02,H+.4),(.05,.05,.03),'creme',.008)
    caixa((0,-.37,H+.232),(.47,.33,.035),'bone',.012,(-7,0,0),2); caixa((0,-.268,H+.3),(.19,.02,.11),'creme',.006); caixa((0,-.28,H+.3),(.12,.012,.03),'salsicha',.004); caixa((0,-.284,H+.303),(.1,.01,.01),'mostarda',.002)
grupo('cabeca',(0,0,1.51),cabeca)
def pupila(): caixa((0,-.247,H+.03),(.052,.012,.068),'iris',.004); caixa((-.014,-.254,H+.048),(.016,.006,.016),'branco',0)
grupo('pupila',(0,-.247,H+.03),pupila)
grupo('palpebra',(0,-.25,H+.082),lambda:caixa((0,-.25,H+.037),(.136,.03,.09),'pele',.006))
grupo('sobrancelha',(0,-.252,H+.122),lambda:caixa((0,-.252,H+.122),(.155,.045,.04),'cabelo',.012))

BRILHO={'inox','ferro','ketchup','mostarda','maionese','molho','salsicha','vermelho','azul','refri'}
def tipo(n,parte,o,f): return 'vidro' if n=='vidro' else 'luz' if n=='lampada' else 'brilho' if n in BRILHO and parte=='carrinho' else 'fosco'
exportar(os.path.join(RAIZ,'assets','modelos','tio-ze.js'),'MODELO_TIO_ZE','arte/tio-ze/exportar.py',tipo,chao=('carrinho',),sem_sombra=('vidro','lampada'))
