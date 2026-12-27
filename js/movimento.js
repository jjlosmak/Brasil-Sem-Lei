'use strict';
// ===================== MOVIMENTO: um andar comum, com o jeito de cada pessoa =====================
// Três partes, usadas por animPerson (characters.js) para qualquer personagem:
//  1. perfil de movimento: os números que fazem cada um andar e gesticular do seu jeito;
//  2. passo: o pé apoiado acompanha o chão, e a altura do corpo sai da perna que está apoiada;
//  3. troca de pose: ao mudar de uma pose para outra, o corpo vai de uma até a outra, sem salto.
// Só mexe na aparência: não muda posição, velocidade nem sorteio do jogo.

// ---------- 1. perfil ----------
// passada: tamanho do passo · braco: balanço dos braços · cotovelo: dobra de repouso · abertura: braços longe do corpo
// postura: tronco para a frente · cabeca: queixo para baixo · gingado: tronco de um lado para o outro
// joelho: quanto o pé sobe · gesto: tamanho dos gestos na fala · ritmo: velocidade dos gestos e da respiração
const PERFIL_BASE={passada:1,braco:1,cotovelo:0,abertura:0,postura:0,cabeca:0,gingado:1,joelho:1,gesto:1,ritmo:1};
// Quem tem nome na história. Para mudar o jeito de alguém, basta mudar os números aqui.
const PERFIS={
  lucas:{passada:1.02,braco:1,gingado:1.15,postura:.02},
  rafael:{passada:1.1,braco:1.35,gingado:2,abertura:.05,gesto:1.3,ritmo:1.15},
  helena:{passada:.94,braco:.8,gingado:.7,postura:-.03,cabeca:-.03,gesto:.8},
  augusto:{passada:.86,braco:.45,gingado:.4,postura:-.06,cabeca:-.05,gesto:.6,ritmo:.8},
  moura:{passada:1,braco:.65,gingado:.9,abertura:.12,postura:-.03,gesto:.7,ritmo:.85},
  marta:{passada:.62,braco:.5,cotovelo:.4,postura:.17,cabeca:-.06,gingado:1.5,joelho:.6,gesto:.8,ritmo:.8},
  gabriel:{passada:1.1,braco:1.3,gingado:1.5,joelho:1.2,gesto:1.25,ritmo:1.2},
  antonio:{passada:.74,braco:.6,cotovelo:.2,postura:.13,cabeca:-.03,gingado:1.3,joelho:.7,gesto:.9,ritmo:.85},
  beto:{passada:.9,braco:.9,abertura:.14,postura:-.05,gingado:1.7,gesto:1.3,ritmo:.95},
  vitoria:{passada:1.05,braco:.85,gingado:1.3,postura:-.05,cabeca:-.05,gesto:.9},
  davi:{passada:.95,braco:.55,postura:.09,cabeca:.1,gingado:1.1,gesto:.7},
  samuel:{passada:.7,braco:.55,cotovelo:.15,postura:.12,gingado:1.1,joelho:.65,gesto:.75,ritmo:.75},
  vasconcelos:{passada:.92,braco:.8,abertura:.08,postura:-.07,cabeca:-.06,gingado:.9,gesto:1.35},
  tia:{passada:.8,braco:.8,cotovelo:.2,postura:.05,gingado:1.6,joelho:.8,gesto:1.2},
  vizinhoDemo:{passada:1.05,braco:1.1,abertura:.12,postura:.04,cabeca:-.04,gingado:1.6,gesto:1.3,ritmo:1.15},
  lucia:{passada:.65,braco:.5,cotovelo:.35,postura:.14,cabeca:-.05,gingado:1.3,joelho:.6,gesto:.8,ritmo:.8},
  zeca:{passada:.88,braco:.85,abertura:.15,postura:-.04,gingado:1.7,gesto:1.2},
  mateus:{passada:1.08,braco:1.2,gingado:1.7,gesto:1.15,ritmo:1.1},
};
const PERFIL_POLICIA={passada:1.03,braco:.7,abertura:.13,postura:-.03,gingado:.8,gesto:.8};
function sementeDoVisual(p){const L=p.look||{},t=[p.npcId,L.skin,L.shirt,L.pants,L.shoes,L.hair,L.hairStyle,L.hat,L.beard].join('|');
  let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h>>>0;}
// O perfil sai do próprio visual, sem sorteio: a mesma pessoa anda igual antes e depois de entrar no carro ou de carregar o save.
function criarPerfil(p,crianca){
  let h=sementeDoVisual(p);const v=(a,b)=>{h=Math.imul(h^(h>>>15),2246822507)+0x6D2B79F5>>>0;return a+(b-a)*((h>>>8)/16777216);};
  const f=Object.assign({},PERFIL_BASE,{passada:v(.86,1.12),braco:v(.6,1.35),cotovelo:v(0,.3),abertura:v(0,.12),postura:v(-.06,.09),
    cabeca:v(-.05,.09),gingado:v(.4,1.9),joelho:v(.8,1.2),gesto:v(.7,1.3),ritmo:v(.85,1.15)}),L=p.look||{};
  f.fase=v(0,6.28);
  if(L.hair===0xdddddd||L.hair===0x777777){f.passada*=.82;f.postura+=.08;f.joelho*=.75;f.braco*=.75;f.ritmo*=.88;}  // cabelo grisalho: mais velho
  if(p.role==='cop')Object.assign(f,PERFIL_POLICIA,{passada:PERFIL_POLICIA.passada*v(.96,1.04),braco:PERFIL_POLICIA.braco*v(.85,1.15)});
  if(crianca){f.joelho*=1.35;f.braco*=1.3;f.gingado*=1.25;f.gesto*=1.25;f.ritmo*=1.25;f.postura=Math.min(f.postura,.03);}
  return Object.assign(f,PERFIS[typeof player!=='undefined'&&p===player?'lucas':p.npcId]);}
function perfilDe(p){const crianca=p.group.scale.y<.85,c=p._perfil;
  if(c&&c.look===p.look&&c.id===p.npcId&&c.role===p.role&&c.crianca===crianca)return c.f;
  return (p._perfil={look:p.look,id:p.npcId,role:p.role,crianca,f:criarPerfil(p,crianca)}).f;}

// ---------- 2. passo ----------
const COXA=.375,CANELA=.395,QUADRIL=.78,PONTA=.17,CALCANHAR=.13;   // medidas do boneco em makeRig
// Ponto mais baixo da sola, medido do quadril para baixo.
function alcanceDaPerna(coxa,joelho){const a=coxa+joelho,c=Math.cos(a),s=Math.sin(a);return COXA*Math.cos(coxa)+CANELA*c+Math.max(-PONTA*s,CALCANHAR*s);}
// Uma perna no ciclo u (0 a 1). Apoiada, o pé anda para trás na velocidade do chão; no ar, dobra o joelho e volta à frente.
function pernaNoCiclo(u,apoio,A,corrida,joelho,out){
  out.folga=0;
  if(u<apoio){const t=u/apoio;out.coxa=Math.asin(Math.sin(A)*(1-2*t));out.joelho=-.3*corrida*Math.sin(Math.PI*t);out.coxa+=.12*corrida*Math.sin(Math.PI*t);}
  else{const t=(u-apoio)/(1-apoio),k=clamp(A/.25,0,1)*(.7+.3*joelho),onda=e=>Math.sin(Math.PI*Math.pow(t,e));
    // a coxa sobe junto com o joelho: o sapato não tem tornozelo, e só dobrar o joelho faria o bico raspar no chão
    out.coxa=-A*Math.cos(Math.PI*t)+lerp(.55,.34,corrida)*k*onda(lerp(.6,.85,corrida));
    out.joelho=-lerp(.85,1.6,corrida)*k*onda(lerp(.5,.85,corrida));out.folga=.014*Math.sin(Math.PI*t);}
  return out;}
const _pE={coxa:0,joelho:0,folga:0},_pD={coxa:0,joelho:0,folga:0};
// Avança a fase e devolve pernas, fator de corrida e o pequeno voo da corrida.
function passo(p,dt,sp,o,f){
  const m=p._mov||(p._mov={v:0}),esc=p.group.scale.y||1,k=Math.min(1,dt*10);
  m.v=lerp(m.v,o.air?0:sp,k);
  const v=m.v/Math.sqrt(esc),corrida=ss2(clamp((v-2.5)/2,0,1)),A=clamp(v/.5,0,1)*Math.min(.82,.2+.21*v-.018*v*v+(v>5.8?.018*(v-5.8)*(v-5.8):0))*lerp(f.passada,1,corrida*.6);
  const apoio=lerp(.6,.34,corrida),St=2*(COXA+CANELA)*esc*Math.sin(A);
  if(St>.002&&!o.air)p.phase+=clamp(sp*apoio/St,0,3.6)*6.2832*dt*(o.back?-1:1);
  let c=p.phase/6.2832;c-=Math.floor(c);
  pernaNoCiclo(c,apoio,A,corrida,f.joelho,_pE);pernaNoCiclo((c+.5)%1,apoio,A,corrida,f.joelho,_pD);
  const h=c%.5;return {E:_pE,D:_pD,corrida,A,voo:apoio<.5&&h>apoio?.1*corrida*Math.min(1,A/.5)*Math.sin(Math.PI*(h-apoio)/(.5-apoio)):0};}

// ---------- 3. troca de pose ----------
const JUNTAS=['upper','neck','armL','armR','elbowL','elbowR','legL','legR','kneeL','kneeR'];
const TROCA_RAPIDA=/pistol|smg|punch|bat|throw/;
// Chamado com a pose nova já escrita no boneco. Guarda a diferença para a pose anterior e a dissolve em um quarto de segundo.
function suavizarPose(p,chave,dt){
  const n=JUNTAS.length*3+1,m=p._troca,alvo=(p._alvo||(p._alvo=new Float32Array(n)));let i=0;
  for(const j of JUNTAS){const r=p[j].rotation;alvo[i++]=r.x;alvo[i++]=r.y;alvo[i++]=r.z;}alvo[i]=p.body.position.y;
  // boneco novo, muito tempo sem animar (longe, dentro do carro) ou sentar em lugar marcado: assume a pose direto
  if(!m||m.body!==p.body||Math.abs(T-m.T)>.3||chave.startsWith('sit')){
    p._troca={body:p.body,chave,T,t:1,dur:1,dif:m?m.dif:new Float32Array(n),fim:Float32Array.from(alvo)};return;}
  m.T=T;
  if(m.chave!==chave){for(i=0;i<n;i++)m.dif[i]=m.fim[i]-alvo[i];m.dur=TROCA_RAPIDA.test(chave)?.09:.26;m.t=0;m.chave=chave;}
  if(m.t<1){m.t=Math.min(1,m.t+dt/m.dur);const w=1-ss2(m.t);i=0;
    for(const j of JUNTAS){const r=p[j].rotation;r.set(alvo[i]+m.dif[i]*w,alvo[i+1]+m.dif[i+1]*w,alvo[i+2]+m.dif[i+2]*w);i+=3;}
    p.body.position.y=alvo[i]+m.dif[i]*w;}
  // o que ficou na tela, para a próxima troca partir daqui
  i=0;for(const j of JUNTAS){const r=p[j].rotation;m.fim[i++]=r.x;m.fim[i++]=r.y;m.fim[i++]=r.z;}m.fim[i]=p.body.position.y;}
