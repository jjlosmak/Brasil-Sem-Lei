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
# segunda e terceira cores de roupa (paletó, avental, gravata) e materiais de cor própria
mat('n_det',base(C,var=.03)); mat('n_det2',base(C,var=.04)); mat('ouro',base('d9a531',var=.06)); mat('couro_c',base('8a5a30',var=.09)); mat('aro',base('2a2224',var=.05)); mat('perola',base('f3ead8',var=.02))
v=base('d9bd7c',var=.07); v[::3]*=.86; v[:,::5]*=.92; mat('palha',v); mat('metal',base('9aa0a6',var=.05)); mat('verde_m',base('39513f',var=.07)); mat('obra',base('f2c230',var=.03)); mat('flor',base('e8487a',var=.05))
SLOT={'n_det':'detalhe','n_det2':'detalhe2','n_pele':'pele','n_pele_esc':'pele','n_calca':'calca','n_costura':'calca','n_barra':'calca','n_sapato':'sapato','n_cabelo':'cabelo','n_chapeu':'chapeu','n_la':'chapeu','n_camisa':'camisa'}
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
    cx((0,-.245,H-.01),(.066,.05,.12),'n_pele',.02,(-9,0,0),2,afina=(.75,.6)); cx((0,-.252,H-.058),(.094,.056,.042),'n_pele',.017,seg=2)
    cx((0,-.234,H-.187),(.1,.016,.016),'n_pele_esc',.006)
grupo('cabeca',NECK,cabeca)
def pupila(): cx((0,-.238,H+.03),(.056,.012,.072),'castanho',.004); cx((-.014,-.245,H+.049),(.017,.006,.017),'olho',0)
grupo('pupila',(0,-.238,H+.03),pupila)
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
    for s in(-1,1): cx((s*.05,-.245,H-.1),(.105,.036,.03),K,.01,(0,s*10,0)); cx((s*.24,-.09,H-.15),(.04,.24,.16),K,.016); cx((s*.244,-.085,H-.03),(.032,.075,.12),K,.012); cx((s*.175,-.228,H-.165),(.1,.04,.13),K,.016)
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
# ---------- personagens da história: rostos, corpos, cabelos e roupas (js/elenco.js escolhe quem usa o quê) ----------
P='n_pele'; PE='n_pele_esc'; D='n_det'; D2='n_det2'
def cranio():
    cx((0,0,H+.03),(.48,.46,.43),P,.05,seg=2)
    for s in(-1,1): cx((s*.248,.025,H-.015),(.042,.092,.115),P,.018,seg=2); cx((s*.265,.015,H-.015),(.014,.046,.062),PE,.006)
grupo('cranio',NECK,cranio)
def labio(l=.09): cx((0,-.234,H-.187),(l,.016,.014),PE,.006)
grupo('queixo_fino',NECK,lambda:(cx((0,-.008,H-.17),(.385,.415,.17),P,.055,seg=2,afina=(1.2,1.08)),cx((0,-.2,H-.225),(.12,.05,.055),P,.022,seg=2),labio(.075)))
grupo('queixo_quadrado',NECK,lambda:(cx((0,-.006,H-.18),(.468,.445,.185),P,.035,seg=2,afina=(1.01,1.02)),cx((0,-.21,H-.228),(.23,.045,.075),P,.018,seg=2),labio(.11)))
def cheio():
    cx((0,-.006,H-.17),(.5,.455,.19),P,.07,seg=2,afina=(.96,1)); cx((0,-.07,H-.268),(.36,.3,.07),P,.03,seg=2); cx((0,-.205,H-.225),(.15,.05,.06),P,.022,seg=2); labio()
    for s in(-1,1): cx((s*.185,-.2,H-.11),(.11,.07,.1),P,.035,seg=2)
grupo('queixo_cheio',NECK,cheio)
def idoso():
    cx((0,-.006,H-.172),(.42,.43,.17),P,.05,seg=2,afina=(1.11,1.05)); cx((0,-.205,H-.22),(.13,.05,.065),P,.02,seg=2); labio(.1)
    for s in(-1,1): cx((s*.19,-.13,H-.215),(.07,.16,.07),P,.03,(0,s*-8,0),2)
grupo('queixo_idoso',NECK,idoso)
def nariz(l,p,h,pl,pa,ph,desce=0): return lambda:(cx((0,-.225-p/2,H-.008),(l,p,h),P,.018,(-9,0,0),2,afina=(.75,.6)),cx((0,-.226-pa/2,H-.058-desce),(pl,pa,ph),P,.016,seg=2))
grupo('nariz_fino',NECK,nariz(.052,.042,.115,.072,.05,.036)); grupo('nariz_largo',NECK,nariz(.076,.044,.1,.138,.054,.05)); grupo('nariz_batata',NECK,nariz(.07,.05,.1,.112,.075,.064)); grupo('nariz_adunco',NECK,nariz(.062,.062,.14,.08,.066,.05,.014))
def rugas():
    for z,l in((.178,.26),(.205,.2)): cx((0,-.229,H+z),(l,.012,.009),PE,.003)
    for s in(-1,1):
        cx((s*.112,-.226,H-.135),(.012,.014,.095),PE,.004,(0,s*16,0)); cx((s*.12,-.23,H-.052),(.1,.012,.01),PE,.003,(0,s*8,0))
        for k in range(2): cx((s*.214,-.227,H+.045-k*.032),(.03,.012,.008),PE,.003,(0,s*(-14+28*k),0))
grupo('rugas',NECK,rugas)

def pescoco(): cx((0,0,1.485),(.165,.165,.1),P,.03); cx((0,-.004,1.452),(.24,.23,.036),'n_camisa',.014,tom=.74)
def tronco_f():
    cx((0,0,.775),(.485,.268,.13),'n_calca',.03,seg=2); cx((0,0,.84),(.45,.258,.035),'couro',.01); cx((0,-.132,.84),(.04,.012,.034),'ouro',.004)
    cx((0,0,1.0),(.43,.245,.3),'n_camisa',.04,seg=2,afina=(1.05,1.03)); cx((0,0,1.265),(.5,.27,.34),'n_camisa',.05,seg=2,afina=(.98,.94),frente=True); cx((0,-.115,1.235),(.42,.08,.19),'n_camisa',.04,seg=3)
    pescoco()
grupo('tronco_f',(0,0,.78),tronco_f)
def tronco_c():
    cx((0,0,.765),(.51,.29,.11),'n_calca',.02); cx((0,-.004,.82),(.525,.31,.045),'couro',.01); cx((0,-.162,.815),(.062,.014,.05),'fivela',.006)
    cx((0,0,1.135),(.525,.285,.6),'n_camisa',.045,seg=2,afina=(1.02,1.0),frente=True); cx((0,-.024,1.05),(.526,.3,.46),'n_camisa',.06,seg=3); cx((0,-.045,1.0),(.5,.31,.36),'n_camisa',.12,seg=4)
    for s in(-1,1): cx((s*.14,.0,1.43),(.2,.2,.07),'n_camisa',.025,(0,s*14,0),2)
    cx((0,-.004,1.452),(.28,.26,.04),'n_camisa',.014,tom=.74); cx((0,0,1.485),(.215,.21,.1),P,.03)
grupo('tronco_c',(0,0,.78),tronco_c)

def paleto(barriga=0):
    def g():
        y=-.004-barriga/2; d=.318+barriga
        cx((0,.14,1.11),(.55,.045,.68),D,.016)
        for s in(-1,1):
            cx((s*.176,y,1.27),(.198,d,.36),D,.03,seg=2); cx((s*.14,y,.94),(.27,d+.004,.33),D,.02,seg=2)
            cx((s*.088,y-d/2-.006,1.265),(.05,.016,.33),D,.006,(0,s*-13,0),tom=.8); cx((s*.13,y-d/2-.007,1.39),(.09,.014,.05),D,.005,(0,s*24,0),tom=.8)
            cx((s*.17,y-d/2-.006,.93),(.13,.012,.022),D,.004,tom=.78)
        for z in(1.06,.97): cx((.02,y-d/2-.006,z),(.024,.012,.024),'aro',.004)
        cx((.19,y-d/2-.006,1.24),(.075,.012,.024),D2,.004)
    return g
grupo('paleto',(0,0,.78),paleto()); grupo('paleto_c',(0,0,.78),paleto(.06))
grupo('gravata',(0,0,.78),lambda:(cx((0,-.156,1.405),(.062,.03,.05),D2,.008,afina=(1.25,1)),cx((0,-.156,1.25),(.066,.018,.28),D2,.006,afina=(.7,1),tom=.95)))
def gola():
    for s in(-1,1): cx((s*.075,-.135,1.44),(.11,.03,.055),'n_camisa',.008,(0,s*28,0)); cx((s*.125,.0,1.462),(.025,.22,.05),'n_camisa',.008)
    cx((0,-.146,1.2),(.022,.012,.42),'n_camisa',.003,tom=.86)
    for z in(1.33,1.22,1.11,1.0): cx((0,-.153,z),(.018,.01,.018),'perola',.003)
grupo('gola',(0,0,.78),gola)
def avental(): 
    cx((0,-.155,1.2),(.34,.02,.26),D,.006); cx((0,-.16,.9),(.47,.022,.42),D,.008); cx((0,0,1.035),(.535,.325,.03),D,.006,tom=.8); cx((0,-.176,.93),(.24,.014,.12),D,.006,tom=.86)
    for s in(-1,1): cx((s*.13,-.08,1.41),(.026,.2,.025),D,.005,(-28,0,0),tom=.8)
grupo('avental',(0,0,.78),avental)
def macacao():
    cx((0,-.153,1.16),(.36,.022,.3),'n_calca',.008); cx((0,-.168,1.2),(.18,.014,.12),'n_calca',.006,tom=.86); cx((0,0,.93),(.54,.305,.2),'n_calca',.02)
    for s in(-1,1): cx((s*.15,-.15,1.36),(.05,.02,.14),'n_calca',.006); cx((s*.15,0,1.462),(.05,.27,.022),'n_calca',.006); cx((s*.15,.148,1.24),(.05,.02,.44),'n_calca',.006); cx((s*.15,-.167,1.29),(.032,.012,.032),'ouro',.004)
    cx((.12,-.166,1.06),(.07,.008,.05),'aro',.002); cx((-.1,-.157,.92),(.05,.008,.06),'aro',.002)      # graxa
grupo('macacao',(0,0,.78),macacao)
def colete():
    cx((0,.142,1.14),(.53,.03,.58),D,.012)
    for s in(-1,1): cx((s*.17,-.004,1.14),(.2,.312,.56),D,.02,seg=2); cx((s*.085,-.163,1.16),(.014,.012,.5),D,.003,tom=.7); cx((s*.17,-.164,1.02),(.11,.012,.02),D,.003,tom=.72)
grupo('colete',(0,0,.78),colete)
def coldre():
    for s in(-1,1): cx((s*.185,0,1.3),(.034,.315,.34),'couro_c',.008); cx((s*.13,.148,1.22),(.03,.014,.4),'couro_c',.004,(0,s*24,0))
    cx((.262,-.03,1.12),(.05,.12,.17),'couro_c',.012); cx((.268,-.03,1.225),(.036,.05,.07),'aro',.008); cx((-.13,-.156,.835),(.07,.018,.085),'ouro',.01); cx((-.13,-.167,.838),(.034,.01,.04),'metal',.004)
grupo('coldre',(0,0,.78),coldre)
def corrente():
    for i in range(9):
        t=-1+i/4; cx((t*.115,-.155-.004*(1-abs(t)),1.43-.13*(1-t*t)),(.03,.018,.024),'ouro',.005,(0,t*-50,0))
    cx((0,-.166,1.275),(.045,.016,.05),'ouro',.006)
grupo('corrente',(0,0,.78),corrente)
def perolas():
    for i in range(9): t=-1+i/4; cx((t*.115,-.15-.008*(1-abs(t)),1.45-.07*(1-t*t)),(.03,.03,.03),'perola',.01,seg=2)
grupo('perolas',(0,0,.78),perolas)
def terco():
    for i in range(11): t=-1+i/5; cx((t*.1,-.152-.012*(1-abs(t)),1.44-.2*(1-t*t)),(.018,.018,.018),'couro_c',.005)
    cx((0,-.172,1.2),(.014,.012,.075),'couro_c',.003); cx((0,-.172,1.212),(.046,.012,.014),'couro_c',.003)
grupo('terco',(0,0,.78),terco)
def mochila():
    cx((0,.24,1.16),(.4,.19,.46),D,.05,seg=2); cx((0,.345,1.05),(.3,.05,.2),D,.025,seg=2,tom=.86); cx((0,.24,1.4),(.12,.04,.04),D,.01,tom=.8)
    for s in(-1,1): cx((s*.17,-.15,1.24),(.055,.022,.4),D,.008,tom=.84); cx((s*.17,0,1.468),(.055,.3,.024),D,.008,tom=.84)
grupo('mochila',(0,0,.78),mochila)
grupo('fone',(0,0,.78),lambda:(cx((0,.1,1.475),(.32,.04,.035),'aro',.01),[(cx((s*.15,.0,1.475),(.035,.2,.03),'aro',.008),cx((s*.125,-.12,1.46),(.06,.06,.085),D2,.016,seg=2)) for s in(-1,1)]))
grupo('pano',(0,0,.78),lambda:(cx((-.17,-.155,1.33),(.11,.022,.26),D2,.008,(0,3,0)),cx((-.17,0,1.468),(.11,.32,.022),D2,.008),cx((-.17,.155,1.36),(.11,.02,.2),D2,.008)))
grupo('cordao',(0,0,.78),lambda:(cx((-.07,-.15,1.33),(.014,.012,.24),'aro',.003,(0,-15,0)),cx((.07,-.15,1.33),(.014,.012,.24),'aro',.003,(0,15,0)),cx((0,-.176,1.18),(.1,.03,.07),D2,.008),cx((0,-.194,1.18),(.045,.02,.045),'aro',.008)))   # gravador da repórter

for s in(-1,1):
    l='ED'[s<0]; x=s*.13
    grupo('saia'+l,(x,0,.78),lambda x=x,s=s:(cx((x+s*.004,0,.6),(.29,.33,.43),'n_calca',.03,seg=2,afina=(.86,.82)),cx((x+s*.004,0,.395),(.294,.334,.03),'n_calca',.01,tom=.82)))
    grupo('saiaBarra'+l,(x,0,.405),lambda x=x,s=s:(cx((x+s*.004,0,.31),(.292,.33,.21),'n_calca',.025,seg=2),cx((x+s*.004,0,.215),(.298,.336,.03),'n_calca',.01,tom=.82)))
    grupo('aba'+l,(x,0,.78),lambda x=x,s=s:(cx((x+s*.012,.02,.61),(.265,.31,.4),D,.02,seg=2,afina=(1,1)),))
    def nua(x=x,s=s):
        cx((x,0,.235),(.165,.175,.33),P,.032,seg=2,afina=(1.12,1.12)); cx((x,-.022,.022),(.19,.31,.034),'sola',.01); cx((x,-.02,.06),(.18,.29,.05),P,.02,seg=2,afina=(.95,.95)); cx((x,-.09,.075),(.196,.08,.05),'n_sapato',.014,seg=2); cx((x,.09,.075),(.19,.09,.07),'n_sapato',.014,seg=2)
    grupo('canelaNua'+l,(x,0,.405),nua)
    def social(x=x,s=s):
        cx((x,0,.27),(.21,.225,.36),'n_calca',.02,afina=(1.05,1.05)); cx((x,-.112,.28),(.012,.01,.32),'n_calca',.002,tom=.84); cx((x,-.028,.022),(.2,.325,.03),'aro',.008); cx((x,-.02,.065),(.19,.31,.07),'n_sapato',.028,seg=2); cx((x,-.15,.055),(.17,.07,.05),'n_sapato',.02,seg=2)
    grupo('canelaSocial'+l,(x,0,.405),social)
    def bota(x=x,s=s):
        cx((x,0,.32),(.212,.23,.23),'n_calca',.026,afina=(1.05,1.05)); cx((x,0,.16),(.22,.235,.2),'n_sapato',.025,seg=2); cx((x,-.028,.022),(.222,.335,.044),'couro',.01); cx((x,-.09,.07),(.206,.19,.08),'n_sapato',.03,(-5,0,0),2)
    grupo('canelaBota'+l,(x,0,.405),bota)

# cabelos
def liso(): cx((0,.012,H+.262),(.52,.49,.08),K,.035,seg=2)
def lados_pres(b=0):   # cabelo puxado para trás, rente à cabeça
    for s in(-1,1): cx((s*.246,.05,H+.15),(.036,.4,.24),K,.012); cx((s*.244,.15,H-.01),(.032,.14,.16),K,.012); cx((s*.245,-.13,H+.12),(.032,.07,.14),K,.012,(-16,0,0))
    cx((0,.238,H+.07),(.5,.038,.38),K,.014)
def lateral():
    lados(); liso(); r=random.Random(21)
    for i in range(6): cx((-.2+i*.075,-.005,H+.305+.012*math.sin(i*.8)),(.082,.46,.05),K,.02,(r.uniform(-3,3),10,0),2,tom=r.uniform(.92,1.06))
    cx((.05,-.215,H+.268),(.32,.06,.06),K,.02,(-8,7,0),2); cx((-.19,-.21,H+.25),(.1,.05,.05),K,.016,(0,-12,0),2,tom=.94)
grupo('cab_lateral',NECK,lateral)
def coroa():
    for s in(-1,1): cx((s*.249,.07,H+.06),(.036,.33,.16),K,.014); cx((s*.244,.15,H-.03),(.034,.14,.12),K,.012)
    cx((0,.238,H+.02),(.49,.036,.24),K,.014)
grupo('cab_coroa',NECK,coroa)
def coque():
    lados_pres(); liso(); r=random.Random(4)
    for i in range(5): cx((-.19+i*.095,.01,H+.298),(.09,.47,.035),K,.015,(4,0,0),tom=r.uniform(.92,1.06))
    cx((0,-.218,H+.262),(.45,.04,.05),K,.016,seg=2); cx((0,.29,H+.2),(.12,.08,.12),K,.03,seg=2,tom=.9); cx((0,.35,H+.2),(.2,.15,.2),K,.05,seg=2); cx((0,.36,H+.2),(.215,.05,.215),K,.02,(0,20,0),tom=.86)
grupo('cab_coque',NECK,coque)
def ondas():
    lados_pres(); r=random.Random(9); topo_=[(-.2,.0),(-.1,.025),(.0,.03),(.1,.025),(.2,.0)]
    for x,z in topo_: cx((x,.005,H+.275+z),(.115,.5,.085),K,.032,(r.uniform(-4,4),x*70,0),2,tom=r.uniform(.93,1.06))
    for s in(-1,1):
        for k in range(4): cx((s*(.262+.016*(k%2)),-.11+.02*(k%2),H+.2-k*.13),(.07,.14,.15),K,.03,(0,s*(12 if k%2 else -12),0),2,tom=.94+.07*(k%2))
        for j in range(2):
            for k in range(5): cx((s*(.262+.014*((k+j)%2)),.03+j*.12,H+.18-k*.13),(.075,.13,.15),K,.03,(0,s*(12 if (k+j)%2 else -12),0),2,tom=.92+.08*((k+j)%2))
        cx((s*.15,-.222,H+.25),(.17,.05,.06),K,.02,(0,s*20,0),2)
    for i in range(5):
        for k in range(5): cx((-.18+i*.09,.255+.014*((k+i)%2),H+.18-k*.135),(.1,.08,.155),K,.028,((10 if (k+i)%2 else -10),0,0),2,tom=.92+.08*((k+i)%2))
grupo('cab_ondas',NECK,ondas)
def chanel():
    r=random.Random(6)
    for i in range(6): cx((-.215+i*.086,.005,H+.29-.0*i),(.092,.5,.07),K,.026,(0,8,0),2,tom=r.uniform(.95,1.05))
    cx((.09,-.232,H+.225),(.3,.05,.1),K,.022,(0,16,0),2); cx((-.17,-.23,H+.24),(.12,.05,.07),K,.02,(0,-20,0),2)
    for s in(-1,1): cx((s*.27,.03,H+.02),(.06,.42,.5),K,.026,seg=2,tom=.98); cx((s*.262,-.19,H-.06),(.056,.07,.32),K,.022,(6,0,0),2)
    cx((0,.255,H+.02),(.54,.075,.52),K,.03,seg=2,tom=.96)
grupo('cab_chanel',NECK,chanel)
def franja_reta():
    for i in range(6): cx((-.205+i*.082,-.234,H+.185),(.08,.05,.13),K,.014,tom=.95+.06*(i%2))
grupo('cab_franja',NECK,lambda:(lados(),liso(),franja_reta()))
def cacho():
    r=random.Random(13); lados(); cx((0,.02,H+.265),(.53,.5,.1),K,.04,seg=2)
    for i in range(46): x=r.uniform(-.24,.24); y=r.uniform(-.235,.24); cx((x,y,H+.315-.25*(x*x+y*y)),(.085,.085,.085),K,.026,(r.uniform(0,40),r.uniform(0,40),r.uniform(0,90)),tom=r.uniform(.88,1.08))
grupo('cab_cacho',NECK,cacho)
def trancas():
    lados_pres(); liso()
    for i in range(6): cx((-.2+i*.08,.01,H+.31),(.055,.46,.04),K,.016,tom=.94+.1*(i%2))
    for i in range(6):
        for k in range(5): cx((-.2+i*.08,.265,H+.12-k*.1),(.056-.004*k,.056,.095),K,.02,(0,14*(-1)**k,0),tom=.92+.1*((k+i)%2))
    for i in(0,5): cx((-.2+i*.08,.268,H-.335),(.05,.05,.03),'ouro',.01)
grupo('cab_trancas',NECK,trancas)

# barbas e enfeites de cabeça
def bigode():
    for s in(-1,1): cx((s*.055,-.25,H-.096),(.12,.046,.042),K,.014,(0,s*14,0),2); cx((s*.12,-.244,H-.125),(.04,.036,.05),K,.012,(0,s*14,0))
grupo('barba_bigode',NECK,bigode)
def rala():   # sombra da barba por fazer: pele escurecida
    for s in(-1,1): cx((s*.236,-.1,H-.2),(.012,.24,.085),P,.004,tom=.62); cx((s*.243,-.075,H-.1),(.014,.06,.2),P,.004,tom=.62); cx((s*.05,-.232,H-.1),(.09,.012,.024),P,.004,tom=.55)
    cx((0,-.234,H-.222),(.34,.012,.055),P,.004,tom=.6)
grupo('barba_rala',NECK,rala)
def oculos(c='aro'):
    z=H+.035
    for s in(-1,1):
        for dz in(-.078,.078): cx((s*.12,-.272,z+dz),(.17,.014,.014),c,.003)
        for dx in(-.083,.083): cx((s*.12+dx,-.272,z),(.014,.014,.16),c,.003)
        cx((s*.249,-.12,z+.03),(.012,.31,.016),c,.003)
    cx((0,-.274,z+.02),(.08,.014,.014),c,.003)
grupo('oculos',NECK,oculos); grupo('oculos_ouro',NECK,lambda:oculos('ouro'))
grupo('brinco',NECK,lambda:[cx((s*.272,.01,H-.09),(.018,.026,.03),'ouro',.006) for s in(-1,1)])
def argola():
    for s in(-1,1):
        for a in range(8): t=a*math.tau/8; cx((s*.276,.01+.04*math.cos(t),H-.12+.04*math.sin(t)),(.014,.03,.016),'ouro',.004,(math.degrees(t)+90,0,0))
grupo('argola',NECK,argola)
def flor():
    for a in range(5): t=a*math.tau/5; cx((-.262,-.09+.034*math.cos(t),H+.2+.034*math.sin(t)),(.024,.04,.04),'flor',.01)
    cx((-.276,-.09,H+.2),(.02,.028,.028),'ouro',.008)
grupo('flor',NECK,flor)
def couro():
    cx((0,.01,H+.235),(.64,.6,.035),'couro_c',.014,seg=2); cx((0,.01,H+.33),(.52,.5,.18),'couro_c',.07,seg=3,afina=(.86,.86)); cx((0,-.3,H+.33),(.56,.04,.21),'couro_c',.014,(12,0,0),2,tom=.95); cx((0,.27,H+.28),(.5,.035,.12),'couro_c',.014,(-14,0,0),2,tom=.9)
    for i in range(5): cx((-.18+i*.09,-.324,H+.34),(.034,.014,.034),'ouro',.006,(12,45,0))
    for s in(-1,1): cx((s*.254,-.06,H+.03),(.012,.02,.4),'couro_c',.003)
grupo('chap_couro',NECK,couro)
def palha():
    cx((0,0,H+.235),(.94,.92,.03),'palha',.01); cx((0,.01,H+.33),(.51,.49,.18),'palha',.04,seg=2,afina=(.9,.9)); cx((0,.01,H+.27),(.525,.505,.045),'n_chapeu',.008,tom=.7)
    r=random.Random(2)
    for i in range(22): a=i*math.tau/22; cx((.47*math.cos(a),.46*math.sin(a),H+.233),(.05,.05,.014),'palha',.003,(0,0,math.degrees(a)+r.uniform(-20,20)),tom=.9)
grupo('chap_palha',NECK,palha)
def padeiro():
    cx((0,.01,H+.25),(.53,.51,.12),'n_chapeu',.02,seg=2); cx((0,.01,H+.4),(.6,.58,.22),'n_chapeu',.08,seg=3)
    for i in range(5): cx((-.2+i*.1,-.284,H+.4),(.012,.012,.14),'n_chapeu',.003,tom=.8)
grupo('chap_padeiro',NECK,padeiro)
grupo('chap_obra',NECK,lambda:(cx((0,.01,H+.32),(.56,.54,.2),'obra',.08,seg=3),cx((0,-.02,H+.235),(.6,.64,.035),'obra',.012,seg=2),cx((0,.01,H+.42),(.09,.5,.04),'obra',.014),cx((0,-.33,H+.23),(.38,.1,.028),'obra',.01)))
def lenco():
    cx((0,.012,H+.25),(.53,.51,.14),'n_chapeu',.05,seg=2); cx((0,.262,H+.17),(.4,.05,.16),'n_chapeu',.02); cx((0,.3,H+.12),(.08,.05,.07),'n_chapeu',.02,tom=.85)
    for s in(-1,1): cx((s*.06,.3,H+.02),(.07,.03,.18),'n_chapeu',.01,(0,s*-14,0),tom=.92)
    for i in range(5): cx((-.2+i*.1,-.247,H+.24+.02*(i%2)),(.03,.01,.03),'perola',.004)
grupo('chap_lenco',NECK,lenco)
def capacete_moto():   # aberto na frente, para os olhos aparecerem; viseira levantada
    A='n_chapeu'; F='faixa'
    cx((0,.02,H+.285),(.58,.55,.1),A,.045,seg=3,afina=(.86,.86)); cx((0,-.265,H+.212),(.57,.07,.125),A,.03,seg=2); cx((0,.275,H+.02),(.57,.07,.5),A,.03,seg=2)
    for s in(-1,1):
        cx((s*.288,.055,H+.02),(.056,.47,.5),A,.026,seg=2); cx((s*.27,-.24,H-.19),(.075,.17,.16),A,.03,seg=2)
        cx((s*.322,-.09,H+.11),(.022,.1,.1),F,.01); cx((s*.312,-.2,H+.185),(.02,.2,.05),F,.008,(-28,0,0)); cx((s*.288,.055,H-.236),(.062,.44,.03),F,.008)
    cx((0,-.318,H-.19),(.48,.06,.15),A,.026,seg=2); cx((0,-.35,H-.19),(.17,.012,.045),F,.004); cx((0,.275,H-.236),(.54,.074,.03),F,.008)
    cx((0,-.312,H+.268),(.58,.03,.12),F,.012,(-24,0,0)); cx((0,.03,H+.336),(.1,.42,.012),'n_det',.005); cx((0,.312,H+.05),(.1,.012,.36),'n_det',.005)
grupo('chap_moto',NECK,capacete_moto)
exportar(os.path.join(os.path.dirname(ARTE),'assets','modelos','boneco.js'),'MODELO_BONECO','arte/boneco/exportar.py',tipo,sem_atlas=('camisa','estampa'))
