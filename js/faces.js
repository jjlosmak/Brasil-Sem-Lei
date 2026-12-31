'use strict';
// =====================================================================================
//  ROSTO — expressões de quem tem nome na história (e do Lucas).
//  Cada expressão é uma linha da tabela EXPR: só se escreve o que sai do rosto neutro.
//  Para criar uma expressão nova, acrescente uma linha; ela já funciona nas falas e nas cenas.
//  Quem é anônimo na rua continua com o rosto pintado, para não pesar no desempenho.
// =====================================================================================
// sobE, sobD: sobrancelha esquerda e direita (1 levanta, -1 abaixa) · ang: ponta de dentro (1 tristeza, -1 raiva)
// palp: pálpebra de cima (0 aberta, 1 fechada) · baixo: pálpebra de baixo sobe (sorriso, desconfiança) · olho: arregala
// cantoE, cantoD: cantos da boca (1 sorriso, -1 tristeza) · boca: abertura · larg: largura · dentes: dentes à mostra
// cabX: queixo para baixo · cabZ: cabeça tomba de lado · olhaX, olhaY: direção do olhar
// treme: tremor · lagrima, suor, cora: detalhes que aparecem no rosto
const CANAIS=['sobE','sobD','ang','palp','baixo','olho','cantoE','cantoD','boca','larg','dentes','cabX','cabZ','olhaX','olhaY','treme','lagrima','suor','cora'];
const EXPR={
  calm:{palp:.1,cantoE:.12,cantoD:.12},
  attentive:{sobE:.3,sobD:.3,ang:.1,palp:.04,olho:.1,cantoE:.05,cantoD:.05,cabZ:.05},
  // alegria
  happy:{sobE:.45,sobD:.45,ang:.1,palp:.12,baixo:.35,cantoE:1,cantoD:1,boca:.12,larg:.3,dentes:.5,cabX:-.04},
  joy:{sobE:.8,sobD:.8,ang:.15,baixo:.5,cantoE:1,cantoD:1,boca:.6,larg:.4,dentes:.35,cabX:-.09,cora:1},
  laugh:{sobE:.7,sobD:.7,ang:.3,palp:.75,baixo:.55,cantoE:1,cantoD:1,boca:1,larg:.45,dentes:.35,cabX:-.18,treme:.5,cora:1},
  amused:{sobE:.65,sobD:-.15,palp:.25,baixo:.25,cantoE:1,cantoD:.1,larg:.15,cabX:.03,cabZ:.08},
  smug:{sobE:.8,sobD:-.35,ang:-.2,palp:.5,baixo:.2,cantoE:1,cantoD:-.1,larg:.2,cabX:-.12,cabZ:-.08},
  affection:{sobE:.4,sobD:.4,ang:.45,palp:.22,baixo:.3,cantoE:.8,cantoD:.8,larg:.1,cabX:.05,cabZ:.12,cora:1},
  gratitude:{sobE:.45,sobD:.45,ang:.75,palp:.2,baixo:.25,cantoE:.85,cantoD:.85,larg:.15,cabX:.1},
  hope:{sobE:.7,sobD:.7,ang:.5,olho:.15,cantoE:.6,cantoD:.6,boca:.1,cabX:-.07,olhaY:.5},
  proud:{sobE:.3,sobD:.3,ang:-.1,palp:.35,baixo:.15,cantoE:.7,cantoD:.7,larg:.2,cabX:-.16},
  relief:{sobE:.35,sobD:.35,ang:.6,palp:.7,baixo:.1,cantoE:.5,cantoD:.5,boca:.3,larg:-.25,cabX:.12},
  hug:{sobE:.35,sobD:.35,ang:.6,palp:.8,baixo:.2,cantoE:.75,cantoD:.75,cabX:.1,cabZ:.1,cora:1},
  // tristeza
  sad:{sobE:.15,sobD:.15,ang:1,palp:.35,cantoE:-.85,cantoD:-.85,larg:-.1,cabX:.14,olhaY:-.7},
  cry:{sobE:.3,sobD:.3,ang:1.25,palp:.55,baixo:.35,cantoE:-1.1,cantoD:-1.1,boca:.4,larg:.15,dentes:.25,cabX:.18,olhaY:-.6,treme:.5,lagrima:1},
  holdback:{sobE:.1,sobD:.1,ang:1.1,palp:.12,baixo:.45,cantoE:-.8,cantoD:-.8,larg:-.45,cabX:-.02,olhaX:.5,treme:.35,lagrima:.45},
  grief:{sobE:.2,sobD:.2,ang:1.25,palp:.75,baixo:.2,cantoE:-1.1,cantoD:-1.1,boca:.12,cabX:.25,olhaY:-1,lagrima:1},
  disappointment:{sobE:-.1,sobD:-.1,ang:.75,palp:.45,cantoE:-.75,cantoD:-.5,larg:-.1,cabX:.13,cabZ:.08,olhaX:-.5,olhaY:-.4},
  remorse:{sobE:.15,sobD:.15,ang:1,palp:.5,cantoE:-.75,cantoD:-.75,larg:-.3,cabX:.22,olhaY:-1},
  shame:{sobE:.1,sobD:.1,ang:.85,palp:.45,cantoE:-.4,cantoD:-.5,larg:-.35,cabX:.26,cabZ:.08,olhaX:.8,olhaY:-1,cora:1},
  embarrassment:{sobE:.25,sobD:.65,ang:.6,palp:.25,cantoE:.55,cantoD:-.35,larg:.1,dentes:.4,boca:.05,cabX:.14,cabZ:.1,olhaX:-.9,olhaY:-.4,suor:1,cora:1},
  nostalgic:{sobE:.35,sobD:.35,ang:.7,palp:.4,cantoE:.45,cantoD:.45,cabX:-.03,cabZ:.08,olhaX:.6,olhaY:.7},
  tired:{sobE:-.05,sobD:-.05,ang:.4,palp:.62,baixo:.2,cantoE:-.25,cantoD:-.25,boca:.05,cabX:.12,olhaY:-.4},
  pleading:{sobE:.55,sobD:.55,ang:1.25,olho:.35,cantoE:-.6,cantoD:-.6,boca:.18,larg:-.2,cabX:.08,cabZ:.1,olhaY:.6},
  // raiva
  angry:{sobE:-.6,sobD:-.6,ang:-1,palp:.28,baixo:.2,cantoE:-.7,cantoD:-.7,larg:.05,cabX:-.02},
  furious:{sobE:-.75,sobD:-.75,ang:-1.25,palp:.12,baixo:.3,olho:.15,cantoE:-.8,cantoD:-.8,boca:.55,larg:.35,dentes:.55,cabX:-.08,treme:.45},
  grit:{sobE:-.7,sobD:-.7,ang:-1.1,palp:.35,baixo:.45,cantoE:-.35,cantoD:-.35,boca:.3,larg:.3,dentes:1,cabX:.08,treme:.35},
  confront:{sobE:-.15,sobD:-.65,ang:-.8,palp:.32,baixo:.3,cantoE:-.35,cantoD:-.6,cabX:-.06,cabZ:-.06},
  threat:{sobE:-.6,sobD:-.35,ang:-.95,palp:.38,baixo:.35,cantoE:.6,cantoD:-.45,larg:.15,dentes:.35,boca:.08,cabX:.1,cabZ:-.05},
  determined:{sobE:-.4,sobD:-.4,ang:-.6,palp:.16,baixo:.15,cantoE:-.1,cantoD:-.1,larg:.05,cabX:-.04},
  contempt:{sobE:.35,sobD:-.45,ang:-.4,palp:.55,cantoE:.7,cantoD:-.6,cabX:-.14,cabZ:-.1,olhaY:-.6},
  disgust:{sobE:-.45,sobD:-.2,ang:-.5,palp:.45,baixo:.5,cantoE:-1,cantoD:-.6,boca:.2,larg:.1,dentes:.35,cabX:-.1,cabZ:.1,olhaX:.6},
  // medo e surpresa
  scared:{sobE:.9,sobD:.9,ang:.75,olho:.6,cantoE:-.5,cantoD:-.5,boca:.4,larg:.1,dentes:.3,cabX:-.1,treme:.6,suor:1},
  panic:{sobE:1.1,sobD:1.1,ang:.85,olho:1,cantoE:-.7,cantoD:-.7,boca:1,larg:.2,dentes:.3,cabX:-.12,treme:1,suor:1},
  shock:{sobE:1.1,sobD:1.1,ang:.45,olho:1,cantoE:-.3,cantoD:-.3,boca:.85,larg:-.25,cabX:-.1},
  surprise:{sobE:1,sobD:1,ang:.05,olho:.65,boca:.7,larg:-.45,cabX:-.09},
  anxious:{sobE:.55,sobD:.35,ang:.85,palp:.05,olho:.2,cantoE:-.5,cantoD:-.3,larg:.15,dentes:.6,boca:.1,cabX:.07,olhaX:.7,treme:.3,suor:1},
  concern:{sobE:.35,sobD:.35,ang:.95,palp:.12,olho:.1,cantoE:-.45,cantoD:-.45,boca:.06,cabX:.03,cabZ:.05},
  pain:{sobE:-.4,sobD:-.4,ang:.7,palp:.85,baixo:.5,cantoE:-.8,cantoD:-.5,boca:.35,larg:.3,dentes:.9,cabX:.12,cabZ:.12,treme:.4,suor:1},
  // dúvida
  distrust:{sobE:.55,sobD:-.5,ang:-.35,palp:.42,baixo:.35,cantoE:-.35,cantoD:.1,larg:-.1,cabX:.04,cabZ:-.08},
  suspicion:{sobE:.35,sobD:-.65,ang:-.55,palp:.5,baixo:.45,cantoE:-.25,cantoD:-.45,larg:-.15,cabX:.03,cabZ:-.1,olhaX:.35},
  doubt:{sobE:.9,sobD:-.25,ang:.1,palp:.2,cantoE:-.4,cantoD:.25,cabX:.02,cabZ:.12},
  confused:{sobE:.85,sobD:.05,ang:.5,olho:.15,cantoE:-.35,cantoD:-.1,boca:.22,larg:-.25,cabX:.03,cabZ:.16},
  thinking:{sobE:.45,sobD:-.3,ang:-.1,palp:.2,cantoE:-.15,cantoD:.2,larg:-.35,cabX:-.05,cabZ:.1,olhaX:.9,olhaY:.9},
  bored:{sobE:.1,sobD:-.05,palp:.6,cantoE:-.35,cantoD:-.2,cabX:.06,cabZ:.14,olhaX:-.8,olhaY:.2},
};
// Variações da mesma emoção, para ninguém repetir a mesma cara a fala toda. As falas continuam escritas só com o nome da emoção.
Object.assign(EXPR,{
  calm2:{sobE:.15,sobD:.15,ang:.1,palp:.14,baixo:.15,cantoE:.5,cantoD:.4,larg:.05,cabZ:.05},
  calm3:{sobE:-.15,sobD:-.15,ang:-.2,palp:.2,cantoE:-.05,cantoD:-.05,cabX:-.02},
  calm4:{sobE:.45,sobD:.1,palp:.1,cantoE:.05,cantoD:.25,cabZ:.09,olhaX:.2},
  attentive2:{sobE:.1,sobD:.1,ang:.05,palp:.15,cantoE:-.05,cantoD:-.05,cabX:.05},
  attentive3:{sobE:.45,sobD:.2,palp:.08,cantoE:.15,cantoD:0,larg:-.1,cabZ:-.07},
  happy2:{sobE:.25,sobD:.25,palp:.3,baixo:.4,cantoE:.9,cantoD:.75,larg:.15,cabZ:.08},
  amused2:{sobE:.1,sobD:.5,palp:.2,baixo:.3,cantoE:.25,cantoD:.9,boca:.08,dentes:.4,larg:.1,cabX:-.04},
  sad2:{sobE:.05,sobD:.05,ang:.8,palp:.25,cantoE:-.55,cantoD:-.75,larg:-.25,cabX:.05,cabZ:.08,olhaX:-.7,olhaY:-.3},
  sad3:{sobE:.25,sobD:.25,ang:.9,palp:.55,cantoE:-.6,cantoD:-.5,boca:.1,cabX:.1,olhaY:-.2},
  angry2:{sobE:-.35,sobD:-.65,ang:-.8,palp:.35,baixo:.35,cantoE:-.4,cantoD:-.6,larg:-.2,cabZ:-.06},
  scared2:{sobE:.8,sobD:.6,ang:.9,olho:.35,cantoE:-.6,cantoD:-.4,larg:.1,dentes:.5,boca:.12,cabX:.04,olhaX:.7,treme:.35},
  distrust2:{sobE:-.4,sobD:.45,ang:-.3,palp:.35,baixo:.3,cantoE:.05,cantoD:-.4,larg:-.15,cabX:-.03,cabZ:.08},
  confront2:{sobE:-.5,sobD:-.5,ang:-.65,palp:.3,baixo:.2,cantoE:-.45,cantoD:-.25,larg:-.15,cabX:.04},
  confront3:{sobE:.4,sobD:-.5,ang:-.45,palp:.4,baixo:.2,cantoE:-.2,cantoD:-.5,cabX:-.09,cabZ:-.05},
  threat2:{sobE:-.5,sobD:-.5,ang:-1,palp:.42,baixo:.4,cantoE:-.5,cantoD:-.5,larg:-.15,cabX:.08},
});
// Intensidade geral: o diretor pediu variedade sem exagero (22/12/2026). Suba ou desça tudo por aqui.
const FORCA_DO_ROSTO=.78;
for(const k in EXPR)EXPR[k]=CANAIS.map(c=>(EXPR[k][c]||0)*(/palp|lagrima|suor|cora|olha/.test(c)?1:FORCA_DO_ROSTO));
const VARIACOES={};for(const k in EXPR){const b=k.replace(/\d$/,'');(VARIACOES[b]=VARIACOES[b]||[]).push(k);}

const APELIDO_EMO={fear:'scared',cross:'distrust',guilt:'shame',point:'threat',none:'calm'};
for(const k in APELIDO_EMO)EXPR[k]=EXPR[APELIDO_EMO[k]];
// Escolhe a variação quando a emoção ou a fala muda, sem sorteio e sem repetir a anterior; cada pessoa começa de um ponto diferente.
function rostoAlvo(p,R){const emo=p.emo||p.animo||'calm',chave=emo+(dlg?dlg.i:'');if(R.chave!==chave){R.chave=chave;const v=VARIACOES[APELIDO_EMO[emo]||emo]||VARIACOES.calm;
    if(R.vez==null){R.vez=0;for(const c of String(p.npcId||p.name||'lucas'))R.vez=(R.vez*31+c.charCodeAt(0))%997;}
    R.vez++;R.alvo=EXPR[v[R.vez%v.length]];}
  return R.alvo;}
const F_EYE=M(0xf7f4ec),F_PUP=M(0x20130b),F_BRILHO=M(0xffffff),F_LAGRIMA=M(0x9fd8f5),F_CORA=M(0xc96a5a);
const F_BOCA=new THREE.MeshLambertMaterial({vertexColors:true});
const F_Z=-.263,OLHO_Y=-.012,OLHO_H=.12,BOCA_N=7;
// Boca: uma malha só, em colunas, com fundo, língua e dentes. Assim a curva é livre e custa um desenho.
function bocaGeo(){const g=new THREE.BufferGeometry(),q=BOCA_N*3,pos=new Float32Array(q*12),nor=new Float32Array(q*12),cor=new Float32Array(q*12),idx=[];
  const c=[[.30,.09,.08],[.80,.36,.34],[.96,.94,.88]];
  for(let i=0;i<q;i++){const t=c[Math.floor(i/BOCA_N)];for(let v=0;v<4;v++){nor[i*12+v*3+2]=-1;cor.set(t,i*12+v*3);}idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(cor,3));g.setIndex(idx);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.2);return g;}
function bocaForma(R,cE,cD,abre,larg,dentes){const a=R.mc.geometry.attributes.position,p=a.array,W=.075*(1+larg*.55),passo=2*W/BOCA_N,meio=(cE+cD)*.5*.017;
  const quad=(i,x0,x1,y0,y1,z)=>{p.set([x0,y0,z,x0,y1,z,x1,y1,z,x1,y0,z],i*12);};
  for(let i=0;i<BOCA_N;i++){const x0=-W+i*passo,x1=x0+passo,u=(i-(BOCA_N-1)/2)/((BOCA_N-1)/2),y=(u<0?cE:cD)*.042*Math.pow(Math.abs(u),1.5)-meio,h=.011+abre*.05*(1-.45*u*u),topo=y+h*.7,base=y-h*1.3;
    quad(i,x0,x1,base,topo,0);
    const l=abre>.3&&Math.abs(u)<.7?(abre-.3)*.045:0;quad(BOCA_N+i,x0,x1,base,base+l,-.001);
    const d=dentes>.08&&abre>.04?Math.min(1,dentes)*(topo-base)*.9:0,f=passo*.06;quad(BOCA_N*2+i,x0+f,x1-f,topo-d-(topo-base)*.05,topo-(d?(topo-base)*.05:0),-.002);if(!d)quad(BOCA_N*2+i,0,0,0,0,0);}
  a.needsUpdate=true;}
function ensureFace(p){if(!p||!p.head||(p.faceRig&&p.faceRig.head===p.head))return;const L=p.look||{},hm=M(L.hairStyle==='careca'?0x2a1e14:(L.hair||0x2a1e14)),sk=M(L.skin||0xd9a77c);
  const h=p.head,antes=h.children.length,mk=(w,hh,d,m,x,y,z,par)=>{const me=new THREE.Mesh(G(w,hh,d),m);me.position.set(x,y,z);(par||h).add(me);return me;};
  // Remove the painted eyes/mouth underneath the animated geometry (including shop previews).
  if(Array.isArray(h.material)){h.material=h.material.slice();h.material[5]=new THREE.MeshLambertMaterial({map:faceTex(Object.assign({},L,{animatedFace:true}),'front')});}
  const R={head:h,cur:EXPR.calm.slice(),blinkT:1+Math.random()*3,blink:0,gx:0,gy:0,gT:0,nod:0,fala:0};
  R.eyes=[-1,1].map(s=>{const x=s*.12,globo=mk(.135,OLHO_H,.01,F_EYE,x,OLHO_Y,F_Z),pup=mk(.062,.085,.012,F_PUP,x,OLHO_Y,F_Z-.004);mk(.02,.022,.006,F_BRILHO,.014,.022,-.006,pup);
    const lid=new THREE.Group();lid.position.set(x,OLHO_Y+OLHO_H/2,F_Z-.012);h.add(lid);const pele=mk(.148,OLHO_H,.012,sk,0,0,0,lid),cilio=mk(.148,.014,.014,F_PUP,0,0,-.001,lid);
    const sob=mk(.142,OLHO_H,.012,sk,x,0,F_Z-.011);
    const brow=mk(.155,.036,.018,hm,x,.085,F_Z-.018);return{s,globo,pup,lid,pele,cilio,sob,brow};});
  R.mc=new THREE.Mesh(bocaGeo(),F_BOCA);R.mc.position.set(0,-.152,F_Z-.004);h.add(R.mc);
  R.cora=[-1,1].map(s=>mk(.075,.03,.006,F_CORA,s*.175,-.105,F_Z+.008));
  R.lagrima=[-1,1].map(s=>mk(.024,.036,.01,F_LAGRIMA,s*.13,-.1,F_Z-.006));
  R.suor=mk(.026,.042,.01,F_LAGRIMA,.215,.08,F_Z-.004);
  R.pecas=h.children.slice(antes);p.faceRig=R;}
function updateFace(p,dt){const R=p.faceRig;if(!R)return;const tgt=rostoAlvo(p,R),k=1-Math.exp(-dt*9);
  for(let i=0;i<CANAIS.length;i++)R.cur[i]+=(tgt[i]-R.cur[i])*k;
  const [sobE,sobD,ang,palp,baixo,olho,cantoE,cantoD,boca,larg,dentes,cabX,cabZ,olhaX,olhaY,treme,lagrima,suor,cora]=R.cur;
  // piscar: fecha e abre rápido; quem está assustado pisca menos
  R.blinkT-=dt;if(R.blinkT<=0){R.blink=.16;R.blinkT=(2+Math.random()*4)*(1+Math.max(0,olho));}if(R.blink>0)R.blink-=dt;
  const pisca=R.blink>0?Math.sin(Math.min(1,R.blink/.16)*Math.PI):0;
  // olhar: pequenas sacadas em volta da direção da expressão
  R.gT-=dt;if(R.gT<=0){R.gT=.8+Math.random()*1.8;R.gx=(Math.random()-.5)*(p.talking?.5:.8);R.gy=(Math.random()-.5)*.4;}
  // fala: a boca segue as sílabas e a sobrancelha marca a frase
  R.fala+=((p.talking?1:0)-R.fala)*Math.min(1,dt*10);
  const silaba=R.fala*Math.abs(Math.sin(T*15+p.phase))*(.55+.45*Math.sin(T*3.7+p.phase*2)),marca=R.fala*Math.max(0,Math.sin(T*2.6+p.phase))*.28;
  R.pisca=pisca;R.silaba=silaba;R.marca=marca;   // o Lucas novo (lucas-regata.js) usa os mesmos sinais
  const tr=treme*Math.sin(T*43+p.phase)*.5+treme*Math.sin(T*31)*.5;
  const alto=1+Math.max(0,olho)*.3,H=OLHO_H*alto,topo=OLHO_Y+H/2;
  R.eyes.forEach(e=>{const sob=(e.s<0?sobE:sobD)+marca,fecha=clamp(Math.max(palp,pisca),0,1);
    e.globo.scale.y=alto;
    e.pup.position.x=e.s*.12+clamp(olhaX+R.gx*.6,-1,1)*.03;e.pup.position.y=OLHO_Y+clamp(olhaY+R.gy*.5,-1,1)*.02;e.pup.scale.setScalar(1-Math.max(0,olho)*.28);
    // a pálpebra inclina junto com a sobrancelha: é ela que deixa o olho bravo ou triste
    const giro=-e.s*ang*.26*(1-pisca);
    e.lid.position.y=topo+.004;e.lid.rotation.z=giro;const ph=Math.max(.001,H*fecha+(fecha>.03?Math.abs(giro)*.03:0));e.pele.scale.y=ph/OLHO_H;e.pele.position.y=-ph/2;e.cilio.position.y=-ph;
    const b=Math.max(0,baixo)*H*.5*(1-pisca*.5);e.sob.visible=b>.004;e.sob.scale.y=Math.max(.001,b/OLHO_H);e.sob.position.y=OLHO_Y-H/2-.002+b/2;
    e.brow.position.y=.086+sob*.036+(olho>0?olho*.008:0)-(ang<0?-ang*.008:0);e.brow.position.x=e.s*(.12+(ang<0?ang*.012:0));e.brow.rotation.z=-e.s*ang*.42;});
  bocaForma(R,cantoE,cantoD,clamp(boca+silaba*.75,0,1.15),larg-silaba*.18*(boca<.5?1:0),dentes);
  R.mc.position.x=tr*.003;
  // detalhes
  for(const c of R.cora)c.visible=cora>.5;
  R.lagrima.forEach((l,i)=>{const v=(T*.42+i*.47)%1;l.visible=lagrima>.7||lagrima>.25&&i===0;l.position.y=lagrima>.7?-.085-v*.14:-.078-Math.sin(T*3)*.002;l.scale.y=lagrima>.7?1-v*.3:.7;});
  R.suor.visible=suor>.5;if(suor>.5)R.suor.position.y=.1-((T*.3)%1)*.09;
  // cabeça: inclinação da expressão, aceno de quem escuta e o acento da fala
  if(!p.talking&&dlg&&p.faceOverride!=null){R.nod-=dt;if(R.nod<-2.5-Math.random()*3)R.nod=.5;}
  const nod=R.nod>0?Math.sin((.5-R.nod)*Math.PI*4)*.08:0;p.neck.rotation.x+=cabX+nod-marca*.12;p.neck.rotation.z+=cabZ+tr*.012;
  // respiração discreta
  p.upper.scale.y=1+Math.sin(T*1.6+p.phase)*.008;}
function curPlayer(){try{return player;}catch(e){return null;}}
// Chamado por animPerson (characters.js) depois do corpo.
function atualizarRosto(p,dt,o){
  // modelos detalhados (tio-ze.js e boneco.js)
  if(p.gente)anotarGente(p,o);else if(p.npcId==='ze')atuarTioZe(p,dt,o);else if(p===curPlayer()||p===stage.person)vestirLucas(p,o);else if(p.npcId||p.name)vestirElenco(p,o);
  if(p.faceRig&&p.faceRig.head!==p.head){p.faceRig.mc.geometry.dispose();p.faceRig=null;}
  if(!p.faceRig&&(p===curPlayer()||p.npcId))ensureFace(p);
  if(p.faceRig&&p.group.visible)updateFace(p,dt);}
