# Boneco comum dos moradores, começando pelo Lucas: corpo em peças, cabelos, barbas e chapéus.
# As peças saem em cinza claro e o jogo pinta com as cores de cada pessoa (pele, camisa, calça, sapato, cabelo, chapéu).
# blender -b --factory-startup -P arte/boneco/exportar.py   ->  assets/modelos/boneco.js
import os
AQUI_=os.path.dirname(os.path.abspath(__file__)); ARTE=os.path.dirname(AQUI_)
exec(compile(open(os.path.join(ARTE,'ferramentas.py'),encoding='utf8').read(),'ferramentas.py','exec'))
C='e6e6e6'
mat('n_pele',base(C,var=.022,blot=.018)); mat('n_pele_esc',base('bdbab8',var=.03))
v=base(C,var=.07); v[::2]*=.95; mat('n_calca',v); mat('n_costura',base('b4a48c',var=.08)); mat('n_barra',base('fafafa',var=.06))
mat('n_sapato',base(C,var=.05)); v=base(C,var=.1); v=riscos(v,'ffffff',130,(1,5),True); v=riscos(v,'9a9a9a',110,(1,5),True); mat('n_cabelo',v)
v=base(C,var=.035); v[::4,::4]*=.88; mat('n_chapeu',v); v=base(C,var=.05); v[:,::4]*=.72; mat('n_la',v); mat('n_camisa',base(C,var=.02))
mat('sola',base('eeece6',var=.03)); mat('couro',base('2b2019',var=.1)); mat('fivela',base('b9bec2',var=.05)); mat('faixa',base('17171a',var=.08)); mat('olho',base('fbfaf6',var=.01)); mat('castanho',base('3b2213',var=.06))
SLOT={'n_pele':'pele','n_pele_esc':'pele','n_calca':'calca','n_costura':'calca','n_barra':'calca','n_sapato':'sapato','n_cabelo':'cabelo','n_chapeu':'chapeu','n_la':'chapeu','n_camisa':'camisa'}
def tipo(n,parte,o,f):
    s=SLOT.get(n,'fixo'); return 'estampa' if s=='camisa' and o.get('frente') and f.normal.y<-.6 else s
def cx(c,s,m,bev=.012,rot=None,seg=1,afina=None,tom=1,frente=False):
    o=caixa(c,s,m,bev,rot,seg,modelo,afina); o['tom']=tom
    if frente: o['frente']=1
    return o

def perna(s):
    l='ED'[s<0]; x=s*.13
    def f():
        cx((x,0,.59),(.236,.255,.41),'n_calca',.03,afina=(1.04,1.04)); cx((x+s*.116,0,.6),(.012,.02,.36),'n_costura',.002,tom=.9)
        cx((x+s*.02,-.127,.705),(.13,.014,.012),'n_costura',.002,(0,s*20,0),tom=.85); cx((x-s*.005,.128,.69),(.14,.014,.13),'n_barra',.005,tom=.86)
    grupo('coxa'+l,(x,0,.78),f)
    def f():
        cx((x,0,.27),(.212,.23,.32),'n_calca',.026,afina=(1.05,1.05)); cx((x+s*.104,0,.28),(.012,.02,.28),'n_costura',.002,tom=.9)
        cx((x,-.004,.142),(.232,.25,.055),'n_barra',.012)                                            # barra dobrada
        cx((x,-.028,.03),(.222,.335,.044),'sola',.012,seg=2); cx((x,.045,.088),(.196,.19,.1),'n_sapato',.028,seg=2)
        cx((x,-.105,.075),(.2,.165,.072),'n_sapato',.03,(-6,0,0),2); cx((x,-.178,.058),(.19,.04,.034),'sola',.012)   # bico
        for k in range(3): cx((x,-.05-.035*k,.121-.008*k),(.11,.014,.012),'sola',.003,(-10,0,0))       # cadarço
        cx((x+s*.099,.0,.085),(.01,.1,.03),'sola',.003,(24,0,0))                                      # faixa do tênis
    grupo('canela'+l,(x,0,.405),f)
def tronco():
    cx((0,0,.765),(.5,.262,.11),'n_calca',.02); cx((0,-.134,.755),(.018,.01,.1),'n_costura',.002,tom=.9)
    cx((0,0,.825),(.515,.276,.045),'couro',.01); cx((0,-.142,.825),(.062,.014,.052),'fivela',.006)
    cx((0,0,1.135),(.52,.28,.6),'n_camisa',.045,seg=2,afina=(1.05,1.02),frente=True)
    cx((0,0,.853),(.532,.292,.034),'n_camisa',.01,tom=.86)                                             # barra da camiseta
    for s in(-1,1): cx((s*.14,.0,1.43),(.2,.2,.07),'n_camisa',.025,(0,s*14,0),2)
    cx((0,-.004,1.452),(.27,.25,.04),'n_camisa',.014,tom=.74)                                          # gola
    cx((0,0,1.485),(.19,.185,.1),'n_pele',.03)
def capuz():
    cx((0,.13,1.42),(.4,.13,.16),'n_camisa',.045,(18,0,0),2,tom=.92); cx((0,.1,1.49),(.33,.12,.07),'n_camisa',.03,(18,0,0),2,tom=.8)
    for s in(-1,1): cx((s*.13,-.07,1.465),(.09,.2,.07),'n_camisa',.025,(0,s*18,s*-14),2,tom=.92); cx((s*.055,-.153,1.33),(.012,.012,.17),'sola',.003)
    cx((0,-.15,.97),(.31,.026,.15),'n_camisa',.012,tom=.86,afina=(.8,1))
def braco(s):
    x=s*.38; l='ED'[s<0]
    def a():
        cx((x,0,1.375),(.212,.225,.27),'n_camisa',.042,seg=2); cx((x,0,1.245),(.222,.234,.028),'n_camisa',.01,tom=.84); cx((x,0,1.17),(.17,.176,.14),'n_pele',.032,seg=2)
    def b():
        cx((x,-.002,1.0),(.168,.174,.3),'n_pele',.032,seg=2,afina=(1.06,1.06))
    def lo():
        cx((x,0,1.02),(.2,.206,.32),'n_camisa',.035,seg=2); cx((x,0,.868),(.186,.192,.045),'n_camisa',.014,tom=.8)
    def longa(): cx((x,0,1.2),(.206,.214,.2),'n_camisa',.035,seg=2)
    def mao():
        cx((x,0,.795),(.098,.152,.12),'n_pele',.028,seg=2)
        for k in range(4): cx((x-s*.01,-.057+k*.038,.712+(.006 if k in(0,3) else 0)),(.076,.034,.08),'n_pele',.012); cx((x-s*.02,-.057+k*.038,.668+(.008 if k in(0,3) else 0)),(.062,.032,.05),'n_pele',.012,(0,s*16,0),tom=.97)
        cx((x-s*.02,-.09,.775),(.054,.042,.09),'n_pele',.014,(20,0,0))
    def punho():
        cx((x,.004,.805),(.115,.14,.13),'n_pele',.03,seg=2)
        for k in range(4): cx((x-s*.03,-.074,.853-k*.034),(.1,.052,.031),'n_pele',.011)
        cx((x-s*.066,-.03,.84),(.04,.1,.045),'n_pele',.014)
    grupo('braco'+l,(x,0,1.44),a); grupo('antebraco'+l,(x,0,1.14),b); grupo('manga'+l,(x,0,1.14),lo); grupo('bracoLongo'+l,(x,0,1.44),longa); grupo('mao'+l,(x,0,.82),mao); grupo('punho'+l,(x,0,.82),punho)
for s in(-1,1): perna(s); braco(s)
grupo('tronco',(0,0,.78),tronco); grupo('capuz',(0,0,.78),capuz)

H=1.76; NECK=(0,0,1.51)
def cabeca():
    cx((0,0,H+.03),(.48,.46,.43),'n_pele',.05,seg=2); cx((0,-.006,H-.175),(.43,.43,.17),'n_pele',.05,seg=2,afina=(1.1,1.05)); cx((0,-.205,H-.222),(.17,.05,.07),'n_pele',.022,seg=2)
    for s in(-1,1):
        cx((s*.25,.025,H-.015),(.045,.1,.125),'n_pele',.018,seg=2); cx((s*.268,.015,H-.015),(.016,.052,.07),'n_pele_esc',.006)
        cx((s*.115,-.226,H+.033),(.128,.02,.092),'olho',.008); cx((s*.115,-.233,H-.02),(.12,.02,.014),'n_pele_esc',.005)
        cx((s*.115,-.228,H+.092),(.15,.024,.02),'n_pele',.008)
    cx((0,-.245,H-.01),(.066,.05,.12),'n_pele',.02,(-9,0,0),2,afina=(.75,.6)); cx((0,-.252,H-.058),(.094,.056,.042),'n_pele',.017,seg=2)
    cx((0,-.234,H-.187),(.1,.016,.016),'n_pele_esc',.006)
grupo('cabeca',NECK,cabeca)
def pupila(): cx((0,-.238,H+.03),(.056,.012,.072),'castanho',.004); cx((-.014,-.245,H+.049),(.017,.006,.017),'olho',0)
grupo('pupila',(0,-.238,H+.03),pupila)
grupo('palpebra',(0,-.24,H+.084),lambda:cx((0,-.24,H+.036),(.138,.028,.096),'n_pele',.006,tom=.95))
grupo('sobrancelha',(0,-.243,H+.122),lambda:(cx((-.01,-.243,H+.122),(.12,.034,.032),'n_cabelo',.01),cx((.055,-.241,H+.117),(.05,.03,.024),'n_cabelo',.008)))

K='n_cabelo'
def lados(): 
    for s in(-1,1): cx((s*.249,.02,H+.15),(.038,.45,.22),K,.012); cx((s*.246,-.075,H+.02),(.03,.07,.1),K,.01); cx((s*.244,.15,H-.01),(.036,.14,.18),K,.012)
    cx((0,.238,H+.08),(.5,.038,.36),K,.014); cx((0,.23,H-.15),(.36,.03,.07),K,.01,tom=.92)
def topo():
    r=random.Random(11); cx((0,.012,H+.262),(.545,.5,.09),K,.035,seg=2)
    for i in range(5):
        for j in range(4):
            x=-.19+i*.095; y=-.15+j*.115; cx((x+r.uniform(-.012,.012),y,H+.318+r.uniform(-.012,.02)-abs(x)*.12),(.11,.15,.075),K,.022,(r.uniform(10,22),r.uniform(-8,8),r.uniform(-14,14)),tom=r.uniform(.9,1.08))
def franja():
    r=random.Random(5)
    for i,(x,z,h) in enumerate(((-.205,.215,.12),(-.125,.222,.095),(-.045,.232,.08),(.035,.232,.085),(.115,.222,.1),(.2,.212,.13))): cx((x,-.232,H+z),(.092,.06,h),K,.02,(r.uniform(-10,-4),r.uniform(8,20),0),2,tom=r.uniform(.92,1.06))
grupo('cab_lados',NECK,lados); grupo('cab_topo',NECK,lambda:(topo(),franja()))
def moicano():
    for i in range(7): t=i/6; cx((0,-.215+t*.44,H+.32-.1*max(0,t-.55)),(.085,.095,.2-.05*abs(t-.4)),K,.02,(18-46*t,0,0),2,tom=.95+.1*(i%2))
grupo('cab_moicano',NECK,moicano)
def afro():
    r=random.Random(3); cx((0,.045,H+.25),(.6,.56,.3),K,.09,seg=3); cx((0,.17,H+.04),(.58,.24,.3),K,.07,seg=2)
    for i in range(70):
        a=r.uniform(0,math.tau); u=r.uniform(-.25,1); q=math.sqrt(1-u*u); x,y,z=.31*q*math.cos(a),.045+.29*q*math.sin(a),H+.25+.19*u
        if y<-.12 and z<H+.2: continue
        cx((x,y,z),(.12,.12,.12),K,.034,(r.uniform(0,40),r.uniform(0,40),r.uniform(0,90)),tom=r.uniform(.88,1.08))
grupo('cab_afro',NECK,afro)
def longo():
    for i in range(6): x=-.215+i*.086; cx((x,.255,H-.1-.02*(i%2)),(.09,.07,.6),K,.024,seg=2,tom=.94+.08*(i%2))
    for s in(-1,1):
        for j in range(3): cx((s*.268,.19-j*.095,H-.03-.03*j),(.06,.1,.42-.05*j),K,.022,seg=2,tom=.95+.06*(j%2))
grupo('cab_longo',NECK,longo)
def rabo(): cx((0,.27,H+.12),(.13,.07,.1),K,.025); cx((0,.31,H+.11),(.1,.05,.07),'faixa',.012); cx((0,.355,H+.0),(.14,.12,.24),K,.035,(-14,0,0),2); cx((0,.35,H-.15),(.11,.1,.16),K,.035,(8,0,0),2,tom=.94)
grupo('cab_rabo',NECK,rabo)
def cav():
    for s in(-1,1): cx((s*.05,-.242,H-.098),(.1,.03,.026),K,.009,(0,s*10,0)); cx((s*.105,-.236,H-.165),(.026,.03,.13),K,.009)
    cx((0,-.236,H-.232),(.2,.046,.06),K,.016,seg=2)
grupo('barba_cav',NECK,cav)
def cheia():
    r=random.Random(8)
    for s in(-1,1): cx((s*.05,-.245,H-.1),(.105,.036,.03),K,.01,(0,s*10,0)); cx((s*.24,-.09,H-.13),(.04,.24,.2),K,.016); cx((s*.175,-.228,H-.165),(.1,.04,.13),K,.016)
    for i in range(6): x=-.175+i*.07; cx((x,-.232,H-.25-.012*(3-abs(i-2.5))),(.078,.05,.09),K,.016,tom=r.uniform(.9,1.06))
    cx((0,-.1,H-.262),(.42,.26,.05),K,.02)
grupo('barba_cheia',NECK,cheia)
def bone():
    cx((0,.01,H+.262),(.54,.52,.13),'n_chapeu',.03,seg=2); cx((0,.02,H+.342),(.47,.45,.09),'n_chapeu',.035,seg=2,afina=(.86,.86)); cx((0,.02,H+.395),(.05,.05,.026),'n_chapeu',.008,tom=.8); cx((0,-.37,H+.23),(.46,.32,.034),'n_chapeu',.012,(-7,0,0),2,tom=.92)
grupo('chap_bone',NECK,bone)
def chapeu():
    cx((0,.0,H+.235),(.86,.84,.035),'n_chapeu',.014,seg=2); cx((0,.01,H+.36),(.52,.5,.24),'n_chapeu',.04,seg=2,afina=(.88,.86)); cx((0,.01,H+.285),(.535,.515,.055),'faixa',.01)
    for s in(-1,1): cx((s*.4,0,H+.262),(.06,.7,.04),'n_chapeu',.016,(0,s*-16,0))
grupo('chap_chapeu',NECK,chapeu)
def gorro():
    cx((0,.01,H+.235),(.55,.53,.12),'n_la',.03,seg=2,tom=.86); cx((0,.015,H+.33),(.5,.48,.17),'n_la',.06,seg=2,afina=(.72,.72)); cx((0,.015,H+.44),(.13,.13,.12),'sola',.04,seg=2)
grupo('chap_gorro',NECK,gorro)
exportar(os.path.join(os.path.dirname(ARTE),'assets','modelos','boneco.js'),'MODELO_BONECO','arte/boneco/exportar.py',tipo,sem_atlas=('camisa','estampa'))
