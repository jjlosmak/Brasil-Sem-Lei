'use strict';
// =====================================================================================
//  MUNDO MAIS VIVO (pedido do Jerônimo antes da Etapa 12)
//  · Conversas com sentido: roteiros de pergunta e resposta escolhidos pelo contexto
//    (hora, chuva, dia da semana, cidade, sirenes, obra, sítio, pescaria...). Moradores
//    da Vila conversam entre si pelo nome quando estão no mesmo lugar.
//  · Bichos: passarinhos em bando, pombos que voam quando você chega perto, cachorros e
//    gatos de rua; no sítio galinhas, cabras, a cachorra Pipoca e o galo de madrugada.
//  · Vendedores com carrinho (pipoca, picolé, espetinho, tapioca), dominó na praça,
//    leitores de jornal, corredores na orla, crianças jogando bola, varais balançando.
//  · Detalhes do sítio: espantalho, fardos de feno, carrinho de mão, galinheiro, cocho,
//    varal, aspersores molhando os talhões irrigados de manhã.
//  · Pedestres reagem ao Lucas: cumprimentam, reclamam de quem passa voando de carro.
// =====================================================================================
// ---------------------------------------------------------------- contexto
function lifeCtx(){const d=LIFE.day%7;return{map:curMap,tod,rain:typeof Wc!=='undefined'&&Wc.rain>0.3,night:tod<5.5||tod>19,morning:tod>=5.5&&tod<11,day:tod>=7&&tod<17,
  sun:(typeof Wc==='undefined'||Wc.rain<0.2)&&tod>=9&&tod<16,dow:d,weekend:d===0||d===6,monday:d===1,sirens:T-(window.lastSirenT||-999)<150,story,
  obra:LIFE.obra?LIFE.obra.shown||0:0,farm:LIFE.farm&&LIFE.farm.owned,franDone:LIFE.sea&&LIFE.sea.lastDone,coast:curMap==='porto'&&focusPos().x>120};}
// cada roteiro: quando vale, peso e falas alternadas (A/B). Um item pode ser uma lista de variações.
const CONVOS=[
  {w:4,when:c=>!c.night,lines:[['A',['E aí, tudo bem?','Opa, tudo certo?','Fala! Como é que tá?']],['B',['Tudo, graças a Deus. E contigo?','Tudo na paz. E você?','Vou levando. E aí?']],['A',['Na luta, né. Trabalhando muito.','Tudo bem também, correria de sempre.','Bem, bem. Cansado, mas bem.']]]},
  {w:3,when:c=>c.morning,lines:[['A','Bom dia! Já tomou café?'],['B','Ainda não, tô indo na padaria agora.'],['A','Pega um pão de queijo pra mim, então!'],['B','Hahaha, só se você pagar.']]},
  {w:3,when:c=>c.sun&&!c.rain,lines:[['A',['Que calor hoje, hein?','Tá quente demais hoje!']],['B',['Nem me fala, tô derretendo.','Pois é, nem o vento ajuda.']],['A',['Vou ali tomar um açaí.','Vou atrás de uma sombra.']],['B','Faz bem. Hidrata, viu?']]},
  {w:5,when:c=>c.rain,lines:[['A','Esqueci o guarda-chuva de novo.'],['B','Você nunca aprende, hein?'],['A','Ninguém disse que ia chover!'],['B','No rádio falaram desde ontem.']]},
  {w:3,when:c=>c.rain,lines:[['A','Essa chuva não para mais.'],['B','Pelo menos esfria um pouco.'],['A','E molha a plantação lá do interior.']]},
  {w:5,when:c=>c.monday||c.dow===0&&c.tod>17,lines:[['A','Viu o jogo ontem?'],['B','Vi! Que vergonha aquele pênalti perdido.'],['A','O goleiro tava dormindo!'],['B','Domingo que vem a gente ganha.']]},
  {w:3,when:c=>c.weekend&&!c.night,lines:[['A','Vai fazer o que no fim de semana?'],['B',['Praia, se não chover.','Churrasco lá em casa. Aparece!','Dormir. Só isso.']],['A',['Boa! Eu vou junto.','Opa, levo a farofa.','Melhor programa que existe.']]]},
  {w:6,when:c=>c.sirens,lines:[['A','Ouviu as sirenes agora há pouco?'],['B','Ouvi. Dizem que era um rapaz fugindo da polícia.'],['A','Essa cidade tá ficando doida.'],['B','Melhor ficar em casa hoje.']]},
  {w:2,when:c=>c.story<12,lines:[['A','Soube da gangue do Vulto?'],['B','Soube. Melhor nem andar sozinho de noite.'],['A','Diz que até a polícia tem medo.']]},
  {w:2,when:c=>c.story>=12&&c.story<30,lines:[['A','Viu o jornal? Mais uma do Grupo Ferraz.'],['B','Esse povo manda na cidade inteira.'],['A','Um dia alguém derruba eles.']]},
  {w:3,when:()=>true,lines:[['A','O preço do pão subiu de novo.'],['B','E o salário que é bom, nada.'],['A','Tô pensando em fazer pão em casa.']]},
  {w:3,when:c=>c.map==='porto'&&!c.night,lines:[['A','O 230 já passou?'],['B','Acabou de passar. Agora só daqui a uns minutos.'],['A','Vou a pé, então.']]},
  {w:4,when:c=>c.coast,lines:[['A','Bora pra praia sábado?'],['B','Bora! Eu levo a caixa de som.'],['A','Só não esquece o protetor de novo.'],['B','Aquilo foi um acidente, tá?']]},
  {w:3,when:c=>c.coast||c.map==='porto',lines:[['A','Tem navio novo lá no cais.'],['B','Cheio de contêiner. Deve ter chegado de madrugada.'],['A','Meu primo trabalha lá descarregando.']]},
  {w:5,when:c=>c.franDone&&c.map==='porto',lines:[['A','Soube que o Seu Francisco deu o barco dele?'],['B','Deu pro tal do Lucas. Foi morar com a filha no interior.'],['A','Quarenta anos naquele trapiche… vai fazer falta.']]},
  {w:3,when:c=>c.map==='sertao'&&!c.rain,lines:[['A','Choveu lá pros seus lados?'],['B','Nem uma gota. O açude tá baixando.'],['A','Se não chover até o fim do mês, complica.']]},
  {w:6,when:c=>c.map==='sertao'&&c.farm,lines:[['A','O rapaz que comprou o Sítio Boa Esperança tá plantando de verdade.'],['B','Vi o trator passando cedinho.'],['A','Faz tempo que aquela terra não via semente.']]},
  {w:3,when:c=>c.map==='sertao',lines:[['A','Vai na missa domingo?'],['B','Vou. O padre novo fala bonito.'],['A','E depois tem bolo na casa da comadre.']]},
  {w:4,when:c=>c.map==='vila'&&c.obra>=1&&c.obra<9,lines:[['A','A obra do prédio tá andando, hein?'],['B','Todo dia sobe um pouco. O Marcos não para.'],['A','Quando ficar pronto, quero um apartamento lá.']]},
  {w:4,when:c=>c.map==='vila'&&c.obra>=9,lines:[['A','O prédio novo ficou bonito, né?'],['B','Ficou! Até a rua mudou depois dele.']]},
  {w:3,when:c=>c.map==='vila'&&c.morning,lines:[['A','A padaria do Jorge já abriu?'],['B','Abriu! O pão saiu agora, tá quentinho.'],['A','Então deixa eu correr antes que acabe.']]},
  {w:4,when:c=>c.night,lines:[['A','Tá tarde, viu. Vou pra casa.'],['B','Vai com Deus. Cuidado no caminho.'],['A','Pode deixar. Até amanhã!']]},
  {w:3,when:c=>c.night,lines:[['A','Não tô conseguindo dormir com esse calor.'],['B','Eu vim dar uma volta pelo mesmo motivo.'],['A','Pelo menos a rua tá calma.']]},
  {w:2,when:c=>!c.night,lines:[['A','Tô procurando emprego, sabe de alguma coisa?'],['B','Dizem que tão contratando na oficina e no cais.'],['A','Vou passar lá amanhã cedo.'],['B','Boa sorte! Leva o currículo.']]},
  {w:2,when:c=>!c.night,lines:[['A','Minha filha passou na faculdade!'],['B','Que notícia boa! Parabéns!'],['A','Primeira da família. Tô orgulhoso demais.']]}];
const RCONVOS=[   // moradores (usam os nomes)
  {lines:[['A','Ô {B}, tudo em paz?'],['B','Tudo, {A}. E lá em casa?'],['A','Todo mundo bem, graças a Deus.']]},
  {lines:[['A','{B}, você viu o Lucas por aí?'],['B','Vi passando hoje cedo. Esse menino não para.'],['A','Igualzinho o pai dele.']]},
  {lines:[['A','E esse tempo, {B}?'],['B','{rain}'],['A','É, a gente vai levando.']],rain:['Chuva de novo. A roupa no varal nem seca.','Sol de rachar. Ninguém aguenta.']},
  {when:c=>c.obra>=1,lines:[['A','{B}, quando fica pronto aquele prédio?'],['B','O Marcos disse que logo, logo.'],['A','Tomara. A Vila tá precisando.']]},
  {lines:[['A','Ô {B}, me empresta uma xícara de açúcar depois?'],['B','Claro, {A}. Passa lá em casa.']]},
  {only:'zeca',lines:[['B','Zeca, me vê um café, por favor.'],['A','Saindo! Fresquinho, acabei de passar.'],['B','O seu é o melhor da Vila.']]},
  {only:'jorge',lines:[['B','Seu Jorge, ainda tem pão de sal?'],['A','Tem! Separei os últimos pra você.'],['B','O senhor é um anjo.']]},
  {only:'marcos',lines:[['B','Marcos, como tá a obra?'],['A','Puxada, mas bonita. Semana que vem sobe mais um andar.'],['B','Cuidado lá em cima, viu?']]}];
// ---------------------------------------------------------------- motor de falas
const TALKS=[];   // {spk:{A,B},lines,i,t,peds}
function pickVar(v){return Array.isArray(v)?mpick(v):v;}
function weightedPick(list){const s=list.reduce((a,b)=>a+(b.w||1),0);let r=Math.random()*s;for(const c of list){r-=(c.w||1);if(r<=0)return c;}return list[0];}
function runTalk(A,B,lines,civ){const L=lines.map(([w,t])=>[w,pickVar(t)]);let total=0.3;for(const l of L)total+=1.6+l[1].length*0.055+0.35;
  if(civ){A.state=B.state='chat';A.chat=B;B.chat=A;A.talkT=B.talkT=total+1;}TALKS.push({A,B,L,i:0,t:0.3,civ});}
function updateTalks(dt){for(let k=TALKS.length-1;k>=0;k--){const c=TALKS[k];const alive=e=>e&&(!c.civ||peds.includes(e)&&e.state==='chat'&&e.flee<=0&&e.down<=0);
    if(!alive(c.A)||!alive(c.B)){TALKS.splice(k,1);continue;}
    if(!c.civ){for(const [p,o] of[[c.A,c.B],[c.B,c.A]]){const yaw=Math.atan2(-(o.pos.x-p.pos.x),-(o.pos.z-p.pos.z));p.group.rotation.y+=wrapAng(yaw-p.group.rotation.y)*Math.min(1,dt*5);}}
    c.t-=dt;if(c.t>0)continue;if(c.i>=c.L.length){TALKS.splice(k,1);continue;}const [w,txt]=c.L[c.i++],e=w==='A'?c.A:c.B,dur=1.6+txt.length*0.055;say(e,txt,dur);e.talking=true;setTimeout(()=>{e.talking=false;},dur*1000);c.t=dur+0.35;}}
// pedestres comuns: roteiro escolhido pelo contexto
function startPedChat(a,b){const c=lifeCtx(),opts=CONVOS.filter(o=>o.when(c));runTalk(a,b,weightedPick(opts).lines,true);}
// moradores parados perto um do outro
let resTalkT=8;const resTalkLast={};
function updateResidentTalks(dt){resTalkT-=dt;if(resTalkT>0||typeof resEnt==='undefined')return;resTalkT=6+Math.random()*6;const c=lifeCtx(),ids=Object.keys(resEnt).filter(id=>{const p=resEnt[id];
    return p&&peds.includes(p)&&!p.inside&&p.group.visible&&!p.eventBusy&&resMap(id)===curMap&&id!=='biel'&&p.state==='static'&&focusDist(p.pos.x,p.pos.z)<40&&!TALKS.some(t=>t.A===p||t.B===p)&&(T-(resTalkLast[id]||-99))>40;});
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=resEnt[ids[i]],b=resEnt[ids[j]];if(Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)>4.5)continue;    let A=ids[i],B=ids[j];const sp=RCONVOS.filter(r=>r.only&&(r.only===A||r.only===B)),gen=RCONVOS.filter(r=>!r.only&&(!r.when||r.when(c)));let r=sp.length&&Math.random()<0.6?mpick(sp):mpick(gen);
    if(r.only&&r.only!==A){const t=A;A=B;B=t;}const nm=id=>RES[id]?RES[id].name.replace(/^(Seu|Dona) /,''):'';
    const lines=r.lines.map(([w,t])=>[w,pickVar(t).replace('{A}',nm(A)).replace('{B}',nm(B)).replace('{rain}',pickVar(r.rain?(c.rain?r.rain[0]:r.rain[1]):''))]);
    resTalkLast[A]=resTalkLast[B]=T;runTalk(resEnt[A],resEnt[B],lines,false);return;}}
// pedestres reagem ao Lucas
let reactT=0;const reacted=new WeakMap();
function updateReactions(dt){reactT-=dt;if(reactT>0)return;reactT=0.4;const f=focusPos(),c=player.car,hi=tod<12?'Bom dia!':tod<18?'Boa tarde!':'Boa noite!';
  for(const p of peds){if(p.role!=='civ'||p.down>0||p.flee>0||!p.group.visible||p.state==='chat')continue;const d=Math.hypot(p.pos.x-f.x,p.pos.z-f.z);if(d>9)continue;const last=reacted.get(p)||-99;if(T-last<25)continue;
    if(c&&Math.abs(c.speed)>20&&d<7&&!c.autopilot){say(p,mpick(['Ô doido! Vai devagar!','Quer matar alguém?!','Isso aqui não é autódromo!','Calma, motorista!']),2.4);reacted.set(p,T);return;}
    if(!c&&d<2.3&&Math.random()<0.25){say(p,mpick([hi,hi,'Opa!','E aí!','Tudo bom?']),1.8);reacted.set(p,T);return;}}}
// ---------------------------------------------------------------- bichos
function bxs(g,list,m){for(const b of list){const me=new THREE.Mesh(G(b[0],b[1],b[2]),m);me.position.set(b[3],b[4],b[5]);me.castShadow=false;g.add(me);}return g;}
function makeAnimal(kind,col){const g=new THREE.Group(),A={kind,group:g,pos:g.position,legs:[],speed:1,t:0,state:'idle'};registrarModeloRígido(g);const m=M(col),dk=M(0x222222);
  if(kind==='dog'||kind==='cat'){const s=kind==='cat'?0.55:1;bxs(g,[[0.32*s,0.3*s,0.75*s,0,0.45*s,0]],m);A.head=new THREE.Group();A.head.position.set(0,0.62*s,-0.42*s);g.add(A.head);bxs(A.head,[[0.3*s,0.28*s,0.3*s,0,0,0],[0.16*s,0.12*s,0.16*s,0,-0.05*s,-0.2*s]],m);
    bxs(A.head,kind==='cat'?[[0.07,0.1,0.05,-0.08,0.15*s+0.03,0],[0.07,0.1,0.05,0.08,0.15*s+0.03,0]]:[[0.08,0.14,0.06,-0.12,0.1,0.05],[0.08,0.14,0.06,0.12,0.1,0.05]],kind==='cat'?m:M(0x5a3a22));bxs(A.head,[[0.05,0.05,0.02,-0.08*s,0.04,-0.16*s],[0.05,0.05,0.02,0.08*s,0.04,-0.16*s]],dk);
    for(const [x,z] of[[-0.1,-0.27],[0.1,-0.27],[-0.1,0.27],[0.1,0.27]]){const l=new THREE.Group();l.position.set(x*s,0.32*s,z*s);g.add(l);bxs(l,[[0.09*s,0.32*s,0.09*s,0,-0.16*s,0]],m);A.legs.push(l);}
    A.tail=new THREE.Group();A.tail.position.set(0,0.55*s,0.38*s);g.add(A.tail);bxs(A.tail,[[0.06*s,0.06*s,0.35*s,0,0.06,0.15*s]],m);A.tail.rotation.x=kind==='cat'?-0.9:-0.5;A.speed=kind==='cat'?1.1:1.6;}
  if(kind==='chicken'||kind==='pigeon'){const s=kind==='pigeon'?0.7:1;bxs(g,[[0.22*s,0.22*s,0.32*s,0,0.25*s,0]],m);A.head=new THREE.Group();A.head.position.set(0,0.42*s,-0.13*s);g.add(A.head);bxs(A.head,[[0.13*s,0.15*s,0.13*s,0,0,0]],m);
    bxs(A.head,[[0.05*s,0.04*s,0.08*s,0,-0.01,-0.09*s]],M(0xe8a020));if(kind==='chicken')bxs(A.head,[[0.03,0.08,0.08,0,0.1,0]],M(0xd62828));bxs(g,[[0.03,0.14*s,0.03,-0.05,0.07*s,0],[0.03,0.14*s,0.03,0.05,0.07*s,0]],M(0xe8a020));
    A.wings=[];for(const sx of[-1,1]){const w=new THREE.Group();w.position.set(sx*0.12*s,0.3*s,0);g.add(w);bxs(w,[[0.06,0.14*s,0.26*s,sx*0.03,0,0]],m);A.wings.push(w);}A.speed=0.7;}
  if(kind==='goat'){bxs(g,[[0.35,0.35,0.7,0,0.55,0]],m);A.head=new THREE.Group();A.head.position.set(0,0.78,-0.4);g.add(A.head);bxs(A.head,[[0.2,0.24,0.28,0,0,-0.05],[0.04,0.16,0.04,-0.06,0.18,0.05],[0.04,0.16,0.04,0.06,0.18,0.05],[0.06,0.12,0.04,0,-0.16,-0.12]],m);
    for(const [x,z] of[[-0.12,-0.25],[0.12,-0.25],[-0.12,0.25],[0.12,0.25]]){const l=new THREE.Group();l.position.set(x,0.4,z);g.add(l);bxs(l,[[0.08,0.4,0.08,0,-0.2,0]],m);A.legs.push(l);}A.speed=0.8;}
  if(kind==='bird'){bxs(g,[[0.12,0.1,0.3,0,0,0]],m);A.wings=[];for(const sx of[-1,1]){const w=new THREE.Group();g.add(w);bxs(w,[[0.4,0.03,0.18,sx*0.2,0,0]],m);A.wings.push(w);}}
  scene.add(g);return A;}
const ANIMALS=[];
function addAnimal(kind,col,map,x,z,r,o){const a=makeAnimal(kind,col);a.map=map;a.home={x,z};a.r=r||8;a.pos.set(x,groundY(x,z),z);a.tgt={x,z};a.t=Math.random()*3;Object.assign(a,o||{});ANIMALS.push(a);return a;}
function pickTgt(a){const ang=Math.random()*Math.PI*2,d=Math.random()*a.r;a.tgt={x:a.home.x+Math.cos(ang)*d,z:a.home.z+Math.sin(ang)*d};}
let lastPP=null;
function updateAnimals(dt){const f=focusPos(),cx=camera.position.x,cz=camera.position.z;const ps=lastPP?Math.min(15,Math.hypot(player.pos.x-lastPP.x,player.pos.z-lastPP.z)/Math.max(dt,1e-3)):0;lastPP={x:player.pos.x,z:player.pos.z};const run=!player.car&&(ps>4.2||Math.hypot(player.vel.x,player.vel.z)>4);
  for(const a of ANIMALS){const near=Math.abs(a.pos.x-cx)<130&&Math.abs(a.pos.z-cz)<130||Math.abs(a.pos.x-f.x)<130&&Math.abs(a.pos.z-f.z)<130,vis=a.map===curMap&&!indoor&&near&&(!a.hours||tod>=a.hours[0]&&tod<a.hours[1]);a.group.visible=vis;if(!vis)continue;if(a.vilaStreetCat)continue;a.t-=dt;
    const pd=Math.hypot(a.pos.x-f.x,a.pos.z-f.z);
    if(a.kind==='bird'){a.ang=(a.ang||Math.random()*6)+dt*(a.spin||0.35);const R=a.r;a.pos.set(a.home.x+Math.cos(a.ang)*R,a.alt+Math.sin(T*0.7+a.ang)*1.5,a.home.z+Math.sin(a.ang)*R);a.group.rotation.y=-a.ang;a.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(T*14+a.ang*3)*0.7);continue;}
    if(a.kind==='pigeon'&&a.state!=='fly'&&pd<4.5){a.state='fly';a.vy=3;a.flyT=3;a.dir=Math.atan2(a.pos.x-f.x,a.pos.z-f.z);}
    if(a.state==='fly'){a.flyT-=dt;a.pos.x+=Math.sin(a.dir)*5*dt;a.pos.z+=Math.cos(a.dir)*5*dt;a.pos.y+=a.vy*dt;a.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(T*20)*0.9);
      if(a.flyT<=0){a.state='gone';a.group.visible=false;a.back=T+25;}continue;}
    if(a.state==='gone'){a.group.visible=false;if(T>a.back&&pd>15){a.state='idle';a.pos.set(a.home.x,groundY(a.home.x,a.home.z),a.home.z);}continue;}
    if(a.kind==='chicken'&&pd<2.5&&a.state!=='flee'){a.state='flee';a.t=1.2;a.tgt={x:a.pos.x+(a.pos.x-f.x)*2,z:a.pos.z+(a.pos.z-f.z)*2};if(Math.random()<0.3)say(a,'Có-có-có!',1.2);}
    if(a.follow&&LIFE.farm&&LIFE.farm.owned&&pd<26&&pd>2.5&&!player.car&&curMap==='sertao'){a.tgt={x:f.x+1,z:f.z+1};a.state='walk';}
    if((a.kind==='dog')&&(run||player.car&&Math.abs(player.car.speed)>6)&&pd<7&&T-(a.barkT||-9)>6){a.barkT=T;say(a,mpick(['Au! Au!','Au au au!','Grrr… au!']),1.6);}
    if(a.state==='idle'||a.state==='peck'||a.state==='sit'){if(a.t<=0){if(Math.random()<0.55){pickTgt(a);a.state='walk';}else{a.state=a.kind==='dog'||a.kind==='cat'?(Math.random()<0.5?'sit':'idle'):'peck';a.t=2+Math.random()*4;}}}
    let sp=0;if(a.state==='walk'||a.state==='flee'){const dx=a.tgt.x-a.pos.x,dz=a.tgt.z-a.pos.z,d=Math.hypot(dx,dz);sp=a.speed*(a.state==='flee'?2.4:1);
      if(d<0.3||a.state==='flee'&&a.t<=0){a.state='idle';a.t=1+Math.random()*3;}else{a.pos.x+=dx/d*sp*dt;a.pos.z+=dz/d*sp*dt;a.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-a.group.rotation.y)*Math.min(1,dt*6);}
      for(const b of colliders){if(Math.abs(a.pos.x-(b.minX+b.maxX)/2)>(b.maxX-b.minX)/2+1||Math.abs(a.pos.z-(b.minZ+b.maxZ)/2)>(b.maxZ-b.minZ)/2+1)continue;const h=circleAABB(a.pos.x,a.pos.z,0.25,b);if(h){a.pos.x+=h.nx*h.pen;a.pos.z+=h.nz*h.pen;}}}
    a.pos.y=groundY(a.pos.x,a.pos.z);const ph=T*sp*7;a.legs.forEach((l,i)=>l.rotation.x=sp?Math.sin(ph+(i%2?Math.PI:0)*((i>>1)?-1:1))*0.6:0);
    if(a.tail)a.tail.rotation.y=Math.sin(T*(a.kind==='dog'?12:3))*0.5;if(a.head){a.head.rotation.x=a.state==='peck'?0.6+Math.sin(T*9)*0.4:a.state==='sit'?0:0;}
    if(a.wings)a.wings.forEach((w,i)=>w.rotation.z=a.state==='flee'?(i?-1:1)*Math.sin(T*25)*0.8:0);
    if(a.state==='sit'&&a.legs.length===4){a.legs[2].rotation.x=-1.2;a.legs[3].rotation.x=-1.2;}
    if(a.rooster&&tod>=5&&tod<6.5&&T-(a.crowT||-99)>40&&pd<60){a.crowT=T;say(a,'Cocoricóóó!',2.4);if(pd<35){beep(700,0.12,'sawtooth',0.03);setTimeout(()=>beep(900,0.25,'sawtooth',0.03),140);}}}}
// Gatos da Vila: um animal existente na rua, um só rig decorativo na laje.
// Nenhum deles participa de colisão/trânsito ou recebe ações que causem acidente.
const VILA_CATS={street:null,roof:null,roofPath:null,side:1,phase:'idle',nearT:0,checkT:0,doneDay:-1,progress:0,witness:null,reactions:0};
const CAT_CROSS={x:-40,south:29.3,north:12.9};
function catStreetPosition(z){const S=VILA_CATS,a=S.street;a.pos.set(CAT_CROSS.x,groundY(CAT_CROSS.x,VZ+z),VZ+z);}
function catWalkClear(){
  // Trajeto integral deve estar livre, incluindo as duas calçadas.
  for(let z=CAT_CROSS.north;z<=CAT_CROSS.south+.04;z+=.2){
    if(colliders.some(c=>circleAABB(CAT_CROSS.x,VZ+z,.20,c)))return false;
  }
  return !trafficRoad(CAT_CROSS.x,VZ+CAT_CROSS.south)&&!trafficRoad(CAT_CROSS.x,VZ+CAT_CROSS.north);
}
function catCrossTrafficSafe(){
  // Janela conservadora de aproximadamente 5 s; qualquer veículo na faixa
  // potencialmente alcançável impede o início. Nunca controla/freia o veículo.
  for(const v of vehicles){
    if(v.display||v.dead||regionOf(v.pos.x,v.pos.z)!=='vila')continue;
    if(Math.abs(v.pos.z-(VZ+20))>9)continue;
    const reach=Math.max(25,Math.abs(v.speed||0)*5+12);
    if(Math.abs(v.pos.x-CAT_CROSS.x)<reach)return false;
  }
  return true;
}
function catWitness(){
  return peds.find(p=>p.group?.visible&&p.role!=='guard'&&p.role!=='thug'&&p.role!=='cop'&&p.down<=0&&!p.inside&&!p.eventBusy&&!p.talking&&
    regionOf(p.pos.x,p.pos.z)==='vila'&&!trafficRoad(p.pos.x,p.pos.z)&&Math.hypot(p.pos.x-CAT_CROSS.x,p.pos.z-(VZ+20))<16)||null;
}
function catRest(){
  const S=VILA_CATS,a=S.street;
  catStreetPosition(S.side===1?CAT_CROSS.south:CAT_CROSS.north);
  a.group.rotation.y=S.side===1?0:Math.PI;a.legs.forEach(l=>l.rotation.x=0);
  S.phase='idle';S.progress=0;S.witness=null;
}
function updateVilaStreetCat(dt){
  const S=VILA_CATS,a=S.street;if(!a)return;
  const show=curMap==='vila'&&!indoor&&focusDist(CAT_CROSS.x,VZ+20)<70;a.group.visible=show;
  if(!show){if(S.phase!=='idle')catRest();return;}
  const near=focusDist(CAT_CROSS.x,VZ+20)<23;
  const allowed=near&&!mission&&!uiMode&&!player.car&&tod>=6.5&&tod<18&&(typeof Wc==='undefined'||Wc.rain<.3);
  if(S.phase==='idle'){
    const z=S.side===1?CAT_CROSS.south:CAT_CROSS.north;
    catStreetPosition(z);a.group.rotation.y=S.side===1?0:Math.PI;
    a.tail.rotation.z=Math.sin(T*3)*.22;a.head.rotation.y=Math.sin(T*1.2)*.24;
    if(!allowed)return;S.nearT+=dt;
    if(S.doneDay===LIFE.day||S.nearT<55+(LIFE.day*19%55))return;
    S.checkT-=dt;if(S.checkT>0)return;S.checkT=1.5;
    if(!catCrossTrafficSafe())return;const witness=catWitness();
    if(!witness||!catWalkClear())return;
    S.phase='cross';S.progress=0;S.witness=witness;S.doneDay=LIFE.day;S.nearT=0;
  }
  if(S.phase==='cross'&&(!allowed||!catCrossTrafficSafe())){
    // A rua ficou ocupada depois do início: escolhe calçada mais próxima,
    // sem colisão ou reação de veículos; deixa o cenário visível em segurança.
    const z=a.pos.z-VZ;S.phase='retreat';S.side=Math.abs(z-CAT_CROSS.south)<=Math.abs(z-CAT_CROSS.north)?1:-1;
  }
  const target=S.phase==='retreat'?(S.side===1?CAT_CROSS.south:CAT_CROSS.north):(S.side===1?CAT_CROSS.north:CAT_CROSS.south);
  const z=a.pos.z-VZ,d=target-z,step=Math.min(Math.abs(d),(S.phase==='retreat'?7:6.5)*dt);
  catStreetPosition(z+Math.sign(d)*step);a.group.rotation.y=d<0?0:Math.PI;
  a.legs.forEach((l,i)=>l.rotation.x=Math.sin(T*28+(i%2?Math.PI:0))*.72);
  a.tail.rotation.z=Math.sin(T*9)*.33;a.head.rotation.y=0;
  S.progress+=step;
  if(S.phase==='cross'&&S.witness&&S.progress>4&&S.witness.group.visible){
    say(S.witness,'Olha o bichano atravessando! Ainda bem que a rua tá livre.',3);S.witness=null;S.reactions++;
  }
  if(Math.abs(d)<=step+.001){if(S.phase==='cross')S.side*=-1;catRest();}
}
function buildVilaRoofCat(){
  const S=VILA_CATS,g=mapGroups.vila;
  // Escolha da laje pelo cadastro real da construção e raycast para confirmar
  // superfície horizontal contínua, sem caixa-d’água, antena, beiral ou anexos.
  const lots=casarioVila.filter(l=>!l.annex&&l.y===0&&l.floors<=2&&l.w>=5.5&&l.d>=5&&l.z>VZ+1&&l.z<VZ+11&&l.x>-65&&l.x<-35)
    .sort((a,b)=>Math.abs(a.x+45)-Math.abs(b.x+45));
  g.updateMatrixWorld(true);const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,25);
  let chosen=null;
  for(const l of lots){
    const expected=l.y+l.h+.2;
    for(const dz of[1.1,.3,-.6]){
      const z=l.z+dz;
      if(z>l.z+l.d/2-.9||z<l.z-l.d/2+.9)continue;
      let valid=true,y=0;
      for(let dx=-1.0;dx<=1.01;dx+=.5)for(const offset of[-.24,0,.24]){
        ray.ray.origin.set(l.x+dx,expected+2.7,z+offset);
        const hit=ray.intersectObjects(g.children,true).find(h=>h.object.visible);
        if(!hit||Math.abs(hit.point.y-expected)>.08||Math.abs((hit.face?.normal.y||0)-1)>.03){valid=false;break;}y=hit.point.y;
      }
      if(valid){chosen={x:l.x,z,y,half:1,lot:{x:l.x,z:l.z,w:l.w,d:l.d,h:l.h}};break;}
    }
    if(chosen)break;
  }
  if(!chosen)return;
  vilaDetailRandom(26122027,()=>{
    S.roof=makeAnimal('cat',0xe4a45f);S.roof.group.name='Gato da laje';
    S.roofPath=chosen;S.roof.pos.set(chosen.x,chosen.y+.013,chosen.z);S.roof.group.visible=false;
  });
}
function updateVilaRoofCat(dt){
  const S=VILA_CATS,a=S.roof,r=S.roofPath;if(!a||!r)return;
  const vis=curMap==='vila'&&!indoor&&tod>=7&&tod<18&&focusDist(r.x,r.z)<45&&(typeof Wc==='undefined'||Wc.rain<.3);a.group.visible=vis;if(!vis)return;
  // Brinca com a própria cauda: passeia dois metros na zona certificada,
  // vira, toca a cauda e se estica sem se aproximar da borda.
  const q=1.0*Math.sin(T*.55),speed=Math.abs(Math.cos(T*.55));
  a.pos.set(r.x+q,r.y+.013,r.z);a.group.rotation.y=Math.cos(T*.55)>=0?-Math.PI/2:Math.PI/2;
  a.legs.forEach((l,i)=>l.rotation.x=Math.sin(T*11+(i%2?Math.PI:0))*.28*speed);
  a.tail.rotation.y=Math.sin(T*4)*.6;a.head.rotation.y=Math.sin(T*1.4)*.6;a.head.rotation.x=Math.max(0,Math.sin(T*.9))*.28;
}
// ---------------------------------------------------------------- figurantes com cena (vendedores, dominó, jornal, corrida, bola)
const EXTRAS=[];
function makeExtra(look,map,x,z,face,o){const p=makePerson(look||randomLook());p.group.position.set(x,groundY(x,z),z);p.group.rotation.y=face||0;p.pos=p.group.position;scene.add(p.group);
  const e=Object.assign({p,map,pose:'none',hours:null,speed:0,pos:p.group.position,group:p.group},o||{});if(e.kid)p.group.scale.setScalar(0.72);EXTRAS.push(e);return e;}
const OLD=()=>Object.assign(randomLook(),{hair:0xdddddd,hairStyle:mpick(['careca','curto']),hat:mpick([null,'chapeu','bone'])});
function cart(g,x,z,col,top,ry){const c=new THREE.Group();registrarModeloRígido(c);c.position.set(x,0,z);c.rotation.y=ry||0;bxs(c,[[1.4,0.8,0.8,0,0.75,0]],M(col,'paint'));bxs(c,[[1.42,0.12,0.82,0,0.4,0]],M(0x222222));
  for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.08,10).rotateZ(Math.PI/2),M(0x222222));w.position.set(s*0.74,0.28,0);c.add(w);}bxs(c,[[0.05,0.05,0.7,0.85,0.95,0]],M(0x9aa0a6));
  if(top==='popcorn'){bxs(c,[[0.9,0.6,0.6,0,1.45,0]],GLASS_MAT);bxs(c,[[0.8,0.35,0.5,0,1.3,0]],M(0xf8e48a));bxs(c,[[1,0.08,0.7,0,1.8,0]],M(0xd62828));}
  if(top==='umbrella'){bxs(c,[[0.05,1.8,0.05,0,1.9,0]],M(0x9aa0a6));const u=new THREE.Mesh(new THREE.ConeGeometry(1.2,0.5,8),M(0xf2c230,'paint'));u.position.set(0,2.85,0);c.add(u);bxs(c,[[1.2,0.3,0.6,0,1.25,0]],M(0x2e86de));}
  if(top==='grill'){bxs(c,[[1.2,0.06,0.6,0,1.2,0]],M(0x333333));for(let i=0;i<5;i++)bxs(c,[[0.06,0.06,0.5,-0.4+i*0.2,1.27,0]],M(0x8a4a2a));}
  if(top==='tapioca'){bxs(c,[[0.5,0.08,0.5,-0.3,1.2,0]],M(0x333333));bxs(c,[[0.4,0.25,0.3,0.35,1.28,0]],M(0xf4f0e0));}g.add(c);return c;}
const VENDORS=[];
function addVendor(o){const g=mapGroups[o.map]||(o.map==='porto'?portoGroup:scene);const c=cart(g,o.x,o.z,o.col,o.top,o.ry);const e=makeExtra(o.look,o.map,o.x+(o.vx||0),o.z+(o.vz||0.9),o.face||0,{hours:o.hours,vendor:o,cartM:c});o.e=e;VENDORS.push(o);}
// Ponto de espetinho noturno, recuado da pista e da calçada da padaria.
const VILA_GRILL={cartX:-14.5,cartZ:30,tableX:-10.55,tableZ:32.4,furniture:null,tables:[],clients:[],dog:null,skewer:null,light:null,vendor:null,cols:[],open:false,t:0,elapsed:0,doneDay:-1,phase:'idle'};
function grillProps(){
  const v=VENDORS.find(v=>v.map==='vila'&&v.top==='grill'),S=VILA_GRILL;
  if(!v)return;S.vendor=v;
  vilaDetailRandom(26122026,()=>{
    const g=new THREE.Group();g.name='Espetinho da esquina – mesas e cadeiras';mapGroups.vila.add(g);S.furniture=g;
    const col=(x,z,w,d)=>S.cols.push({minX:x-w/2,maxX:x+w/2,minZ:VZ+z-d/2,maxZ:VZ+z+d/2});
    const red=M(0xae3230,'paint'),white=M(0xeae6d8),metal=M(0x3b4142),orange=M(0x9a522e),wood=M(0xb58952,'trunk');
    // Carrinho com identificação e uma luz quente de curto alcance, sem sombra.
    const grill=v.e.cartM;
    signPlane(grill,'ESPETINHO',1.38,.35,0,.94,-.42,Math.PI,'#7c3022','#f6dfad');
    bxs(grill,[[1.23,.08,.62,0,1.24,0]],metal);
    for(let i=0;i<4;i++)bxs(grill,[[.05,.05,.6,-.42+.25*i,1.30,0]],wood);
    bxs(grill,[[.08,1.15,.08,-.64,1.76,.32]],metal);
    bxs(grill,[[.36,.12,.30,-.64,2.32,.32]],M(0xffdc99,'paint',{emissive:0xffa744,emissiveIntensity:.75}));
    S.light=new THREE.PointLight(0xffce83,1.5,9,2);S.light.position.set(-.64,2.24,.32);S.light.castShadow=false;S.light.visible=false;grill.add(S.light);
    col(S.cartX,S.cartZ,1.6,.95);
    // Três mesas de capacidade 3 / 2 / 1. Mobiliário estável a noite toda;
    // apenas os seis clientes do pool alternam presença, sem regeneração de rigs.
    const configs=[
      {x:S.tableX,z:S.tableZ,seats:[[-.98,0,-Math.PI/2],[.98,0,Math.PI/2],[0,1,0]]},
      {x:-10.55,z:35.75,seats:[[-.98,0,-Math.PI/2],[.98,0,Math.PI/2]]},
      {x:-13.65,z:35.5,seats:[[-.98,0,-Math.PI/2]]}
    ];
    // Lotes estáticos por material: seis cadeiras e três mesas custam poucos draw calls.
    const pieces=new Map();
    const batch=(x,y,z,w,h,d,mat)=>{if(!pieces.has(mat))pieces.set(mat,[]);pieces.get(mat).push([w,h,d,x,y,VZ+z]);};
    const shirts=[0x435e76,0xa77950,0x647950,0x994d4b,0x47616b,0xb39861];
    for(let ti=0;ti<configs.length;ti++){
      const {x,z,seats}=configs[ti],chairMat=ti===1?M(0x446b68,'paint'):red;S.tables.push({x,z,capacity:seats.length});
      batch(x,.88,z,1.28,.10,1.02,white);for(const dx of[-.50,.5])for(const dz of[-.35,.35])batch(x+dx,.44,z+dz,.075,.86,.075,metal);
      col(x,z,1.28,1.02);
      for(let si=0;si<seats.length;si++){
        const [dx,dz,face]=seats[si],px=x+dx,pz=z+dz,c=Math.cos(face),sn=Math.sin(face);
        const chair=(w,h,d,u,y,v,m)=>batch(px+c*u+sn*v,y,pz-sn*u+c*v,Math.abs(sn)>.5?d:w,h,Math.abs(sn)>.5?w:d,m);
        chair(.48,.1,.47,0,.49,0,chairMat);chair(.48,.46,.08,0,.79,.22,chairMat);
        for(const aa of[-.18,.18])for(const bb of[-.17,.17])chair(.065,.46,.065,aa,.23,bb,metal);
        col(px,pz,.55,.55);
        const ex=x+dx*.38,ez=z+dz*.32;
        batch(ex,.956,ez,.27,.025,.23,white);batch(ex,.983,ez,.22,.045,.047,orange);batch(ex,.99,ez+.1,.24,.018,.018,wood);
        const e=makeExtra({...randomLook(),shirt:shirts[S.clients.length],hat:null},'vila',px,VZ+pz,face,{pose:'sit',hours:[18,23.5],grillClient:true,grillTable:ti,grillSeat:si});
        const food=new THREE.Group();food.position.set(0,-.02,-.08);e.p.hand.add(food);bxs(food,[[.03,.02,.28,0,0,0]],wood);bxs(food,[[.08,.07,.2,0,0,-.035]],orange);
        e.p.group.position.y=.02;S.clients.push(e);
      }
      batch(x,.97,z-.28,.12,.06,.12,M(0xe4ac4d));batch(x+.28,1.03,z-.28,.1,.20,.10,M(0x637b51));
    }
    for(const [mat,list] of pieces){const mesh=v6boxes(list,mat,g,false,VZ);mesh.geometry.clearGroups();mesh.material=mat;}
    // Um único cão cenográfico reutiliza o rig existente; nunca participa de trânsito,
    // combate ou da memória do Caramelo.
    S.dog=makeAnimal('dog',0xbd8e56);S.dog.group.name='Cão do espetinho';
    S.skewer=new THREE.Group();S.skewer.position.set(.03,-.09,-.27);S.dog.head.add(S.skewer);
    bxs(S.skewer,[[.39,.025,.025,0,0,0]],wood);bxs(S.skewer,[[.24,.09,.08,0,0,0]],orange);
    S.dog.group.visible=false;S.skewer.visible=false;g.visible=false;S.clients.forEach(e=>e.p.group.visible=false);grillRestore();
  });
}
// LIFE.day % 7: 0 domingo, 1 segunda, ..., 6 sábado (mesma convenção das rotinas).
// Sexta mantém a capacidade cheia por mais tempo; segunda também lota no pico.
function grillCounts(day,t){
  if(t<18||t>=23.5)return [0,0,0];
  const weekday=day%7;
  const full=[[2,1,0],[3,2,1],[2,1,1],[1+Math.floor(day/7)%2,0,0],[2,2,1],[3,2,1],[3,1,1]][weekday];
  const begin=weekday===5?18.2:19,end=weekday===5?22.65:weekday===6?22.2:21.65;
  if(t<begin||t>=end)return full.map((n,i)=>Math.max(0,n-(i===0&&n===1?0:1)));
  return full;
}
function grillSetOpen(open){
  const S=VILA_GRILL;if(open===S.open)return;S.open=open;
  S.furniture.visible=open;
  for(const c of S.cols){const i=colliders.indexOf(c);if(open&&i<0)colliders.push(c);else if(!open&&i>=0)colliders.splice(i,1);}
  if(typeof invalidateColliderQuery==='function')invalidateColliderQuery();
}
function grillRestore(){
  const S=VILA_GRILL;if(!S.vendor)return;
  const p=S.vendor.e.p,pos=S.vendor.e.pos;pos.set(S.cartX,groundY(S.cartX,VZ+S.cartZ+.9),VZ+S.cartZ+.9);p.group.rotation.y=0;
  S.dog.pos.set(-16.15,groundY(-16.15,VZ+34.35),VZ+34.35);S.dog.group.rotation.y=Math.PI*.05;
  S.dog.legs.forEach(l=>l.rotation.x=0);S.skewer.visible=false;S.phase='idle';S.t=0;
}
function updateGrillScene(dt){
  const S=VILA_GRILL;if(!S.vendor)return;
  const vis=S.vendor.e.p.group.visible;grillSetOpen(vis);
  const nearby=vis&&focusDist(S.cartX,VZ+S.cartZ)<26;S.light.visible=nearby;
  if(!nearby||mission||uiMode||player.car||focusDist(S.cartX,VZ+S.cartZ)<2.75){
    if(S.phase!=='idle')grillRestore();S.dog.group.visible=nearby;return;
  }
  S.dog.group.visible=true;
  for(let i=0;i<S.clients.length;i++){
    if(!S.clients[i].p.group.visible)continue;const p=S.clients[i].p,q=Math.max(0,Math.sin(T*.9+i*1.8)),a=q*q;
    p.armR.rotation.x=.45+.75*a;p.elbowR.rotation.x=.3+.9*a;p.neck.rotation.x=.12*a;
  }
  if(S.phase==='idle'){
    grillRestore();S.dog.tail.rotation.z=Math.sin(T*6)*.22;S.elapsed+=dt;
    if(S.doneDay!==LIFE.day&&S.elapsed>90+(LIFE.day*17%65)){S.phase='approach';S.t=0;S.doneDay=LIFE.day;S.elapsed=0;}
    return;
  }
  S.t+=dt;const t=S.t,p=S.vendor.e.p,start=[S.cartX,S.cartZ+.9],dog=S.dog;
  const move=(group,x,z,f,dx,dz)=>{const px=lerp(x,dx,f),pz=lerp(z,dz,f);group.position.set(px,groundY(px,VZ+pz),VZ+pz);group.rotation.y=Math.atan2(x-dx,z-dz);};
  const rest=[-16.15,34.35],pick=[-15.57,30.4],chase=[-16.15,33.35];
  if(t<1.65){move(dog.group,...rest,t/1.65,...pick);}
  else if(t<3.4){if(S.phase==='approach'){S.phase='chase';S.skewer.visible=true;say(S.vendor.e,'Ei, danado! Meu espetinho!',2.2);}
    move(dog.group,...pick,clamp((t-1.65)/1.75,0,1),...rest);
    move(p.group,...start,clamp((t-1.65)/1.75,0,1),...chase);animPerson(p,dt,{speed:2.3,run:false});}
  else if(t<4.2){dog.group.rotation.y=Math.PI;S.skewer.visible=false;dog.legs.forEach(l=>l.rotation.x=0);}
  else if(t<6){if(S.phase==='chase'){S.phase='return';say(S.vendor.e,'Ó o danado… ganhou a janta.',2.3);}
    move(p.group,...chase,(t-4.2)/1.8,...start);animPerson(p,dt,{speed:1.7});}
  else{grillRestore();return;}
  dog.tail.rotation.z=Math.sin(T*13)*.45;
  if(t<3.4)dog.legs.forEach((l,i)=>l.rotation.x=Math.sin(T*17+(i%2?Math.PI:0))*.45);
}
function vendorInteraction(){const f=focusPos();if(player.car||indoor)return null;for(const v of VENDORS){if(v.map!==curMap||!v.e.p.group.visible)continue;if(Math.hypot(v.x-f.x,v.z-f.z)>2.6)continue;
    return{label:'E — '+v.buy+' ($'+v.price+')',fn:()=>{if(money<v.price){showMsg('Dinheiro insuficiente.');return;}if(v===VILA_GRILL.vendor&&VILA_GRILL.phase!=='idle')grillRestore();money-=v.price;player.hp=Math.min(100,player.hp+v.hp);say(v.e,mpick(v.thanks),2.2);if(v!==VILA_GRILL.vendor)beep(760,0.06,'triangle',0.06);showMsg(v.icon+' '+v.buy.replace(/^Comprar /,'')+': +'+v.hp+' de vida');}};}return null;}
const DOMINO=[];let domT=4;
function updateExtras(dt){const cx=camera.position.x,cz=camera.position.z,counts=grillCounts(LIFE.day,tod),grillNear=focusDist(VILA_GRILL.cartX,VZ+VILA_GRILL.cartZ)<42;
  for(const e of EXTRAS){const inTime=!e.hours||tod>=e.hours[0]&&tod<e.hours[1],vis=e.map===curMap&&!indoor&&inTime&&(!e.weekend||lifeCtx().weekend)&&!(e.noRain&&lifeCtx().rain)&&(!e.grillClient||(grillNear&&e.grillSeat<counts[e.grillTable]));e.p.group.visible=vis;if(e.cartM)e.cartM.visible=vis;
    if(!vis||(Math.abs(e.pos.x-cx)>110||Math.abs(e.pos.z-cz)>110)&&focusDist(e.pos.x,e.pos.z)>110)continue;
    if(e.path){const P=e.path,L=P.length;if(!e.segL){e.segL=P.map((a,i)=>Math.hypot(P[(i+1)%L].x-a.x,P[(i+1)%L].z-a.z));e.tot=e.segL.reduce((x,y)=>x+y,0);e.d=(e.s||0)*e.tot;}
      e.d=(e.d+dt*e.mps)%e.tot;let k=0,d=e.d;while(d>e.segL[k]){d-=e.segL[k];k++;}const a=P[k],b=P[(k+1)%L],t=d/e.segL[k];const nx=a.x+(b.x-a.x)*t,nz=a.z+(b.z-a.z)*t;e.p.group.rotation.y=Math.atan2(-(b.x-a.x),-(b.z-a.z));e.pos.set(nx,groundY(nx,nz),nz);
      animPerson(e.p,dt,{speed:e.run?4.2:1.3,run:!!e.run});continue;}
    if(e.kidBall)continue;
    animPerson(e.p,dt,{speed:0,pose:e.pose,daily:e.daily||null});
    if(e.vendor&&focusDist(e.pos.x,e.pos.z)<22&&T-(e.shoutT||-99)>16+Math.random()*6){e.shoutT=T;say(e,mpick(e.vendor.shout),2.6);if(e.vendor.bell)beep(1320,0.08,'triangle',0.04);}}
  // dominó: falas e barulho das pedras
  domT-=dt;if(domT<=0){domT=3+Math.random()*4;const d=DOMINO.filter(e=>e.p.group.visible);if(d.length&&focusDist(d[0].pos.x,d[0].pos.z)<25){const e=mpick(d);say(e,mpick(['Passo.','Bati!','Ô, carroça! Lá vem ele…','Essa é minha!','Embaralha aí, compadre.','Seis e seis! Toma!','Tá roubando, rapaz?']),2);beep(1800,0.03,'square',0.03);}}
  updateVilaFootball(dt);}
const KIDBALL={kids:[],t:0,dur:30,goals:[0,0],ball:null};
// Partida de bairro 2x2, sem IA/física/atores persistentes. Dois ataques espelhados
// de 30s, corrida e passe encenados, bola cruza a baliza e reinício no centro.
function updateVilaFootball(dt){
  const kb=KIDBALL;
  if(!kb.ball||!kb.kids.length)return;
  const visible=kb.kids[0].p.group.visible&&focusDist(79,VZ-15)<110;
  kb.ball.visible=visible;
  for(const k of kb.kids)k.p.group.visible=visible;
  if(!visible)return;
  kb.t+=dt;
  const round=Math.floor(kb.t/30),t=kb.t%30,dir=round%2===0?1:-1,team=round%2;
  if(Math.floor((kb.t-dt)/30)===round&&(kb.t-dt)%30<18&&t>=18)kb.goals[team]++;
  // Bola e jogadores percorrem as mesmas fases, em caminhos contínuos.
  const times=[0,5,9,13,17,18,20,30];
  const routes=[
    [[0,0],[9,-3],[0,5],[13,0],[21,1],[28.9,0],[28.9,0],[0,0]], // bola
    [[-1,0],[8,-3],[4,-6],[10,-4],[20,1],[21,1],[21,1],[-5,-5]], // atacante
    [[-4,6],[0,5],[0,5],[12,0],[14,4],[20,3],[21,3],[-23,3]],   // apoio
    [[5,-5],[12,-5],[6,0],[17,1],[24,1],[25,0],[24,0],[1,0]],   // marcador
    [[23,3],[21,4],[18,4],[24,3],[27,1],[27,-1],[26,1],[4,6]]  // defesa
  ];
  let seg=0;while(seg<times.length-2&&t>=times[seg+1])seg++;
  const u=clamp((t-times[seg])/(times[seg+1]-times[seg]),0,1);
  const point=(route)=>{
    const a=route[seg],b=route[seg+1];
    return {x:79+dir*lerp(a[0],b[0],u),z:VZ-15+lerp(a[1],b[1],u)};
  };
  const b=point(routes[0]);
  const air=seg===1||seg===4?Math.sin(u*Math.PI)*(seg===4?1.1:.6):0;
  kb.ball.position.set(b.x,.18+air,b.z);kb.ball.rotation.z=kb.t*5*dir;
  for(let i=0;i<kb.kids.length;i++){
    const k=kb.kids[i],role=(i+(team?2:0))%4,route=routes[role+1],p=point(route);
    const a=route[seg],c=route[seg+1],dx=dir*(c[0]-a[0]),dz=c[1]-a[1],sp=Math.hypot(dx,dz)/(times[seg+1]-times[seg]);
    let yaw=sp>.15?Math.atan2(-dx,-dz):Math.atan2(-(b.x-p.x),-(b.z-p.z));
    k.pos.set(p.x,groundY(p.x,p.z),p.z);k.p.group.rotation.y+=wrapAng(yaw-k.p.group.rotation.y)*Math.min(1,dt*8);
    k.mv=sp;animPerson(k.p,dt,{speed:Math.min(sp,5),run:sp>2.4});
    if(t>=17.5&&t<20&&role<2){const up=.8+.1*Math.sin(t*7);k.p.armL.rotation.x=up;k.p.armR.rotation.x=up;}
    if(seg===4&&role===0)k.p.legR.rotation.x=-1.1*Math.sin(u*Math.PI);
  }
}
// ---------------------------------------------------------------- varais e detalhes do sítio
const CLOTHES=[];
function clothesLine(g,x,z,len,ry){const grp=new THREE.Group();grp.position.set(x,0,z);grp.rotation.y=ry||0;bxs(grp,[[0.08,2,0.08,-len/2,1,0],[0.08,2,0.08,len/2,1,0],[len,0.02,0.02,0,1.85,0]],M(0x6b4423,'trunk'));
  const cols=[0xd62828,0x2e86de,0xf2f2f0,0xf2c230,0x27ae60,0xe84393,0x34495e];for(let x2=-len/2+0.5;x2<len/2-0.3;x2+=0.75){const c=new THREE.Group();c.position.set(x2,1.84,0);grp.add(c);const tall=Math.random()<0.4;
    const m=new THREE.Mesh(G(0.55,tall?0.8:0.5,0.03),M(mpick(cols),'paint'));m.position.y=-(tall?0.4:0.25);c.add(m);CLOTHES.push({c,ph:Math.random()*6});}g.add(grp);}
function farmDetails(){const g=mapGroups.sertao,O=SZ;
  // espantalho
  const sc=new THREE.Group();sc.position.set(78,0,O+48);bxs(sc,[[0.12,2.4,0.12,0,1.2,0],[1.6,0.1,0.1,0,1.8,0]],M(0x6b4423,'trunk'));bxs(sc,[[0.6,0.7,0.3,0,1.65,0]],M(0x2e86de,'paint'));bxs(sc,[[0.4,0.4,0.35,0,2.25,0]],M(0xd8c07a));
  const hat=new THREE.Mesh(new THREE.ConeGeometry(0.45,0.35,8),M(0xd8b860));hat.position.set(0,2.6,0);sc.add(hat);bxs(sc,[[0.25,0.08,0.08,-0.75,1.8,0],[0.25,0.08,0.08,0.75,1.8,0]],M(0xd8c07a));g.add(sc);
  // fardos de feno, carrinho de mão, galinheiro, curral das cabras com cocho, varal
  const hay=M(0xd8c060,'terra');for(const [x,z,y] of[[33,61,0.45],[34.6,61,0.45],[33.8,61,1.35],[33,63,0.45]])addMesh(G(1.5,0.9,0.9),hay,x,y,O+z,true,false,g);
  const wb=new THREE.Group();wb.position.set(19.5,0,O+35.5);wb.rotation.y=0.6;bxs(wb,[[0.7,0.3,1.0,0,0.55,0]],M(0x2e8b57,'paint'));bxs(wb,[[0.06,0.06,0.9,-0.25,0.45,0.75],[0.06,0.06,0.9,0.25,0.45,0.75]],M(0x6b4423,'trunk'));
  const ww=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.08,10).rotateZ(Math.PI/2),M(0x222222));ww.position.set(0,0.2,-0.5);wb.add(ww);g.add(wb);
  const coop=new THREE.Group();coop.position.set(15.5,0,O+40);bxs(coop,[[2,1.3,1.6,0,0.85,0]],M(0x8a5a33,'trunk'));bxs(coop,[[2.3,0.12,1.9,0,1.55,0]],M(0xffffff,'telha'));bxs(coop,[[0.4,0.5,0.02,0,0.45,-0.81]],M(0x222222));
  for(const s of[-1,1])for(const t of[-1,1])bxs(coop,[[0.1,0.2,0.1,s*0.9,0.1,t*0.7]],M(0x5a3a22));g.add(coop);colliders.push({minX:14.5,maxX:16.5,minZ:O+39.2,maxZ:O+40.8});
  const pen=[];for(let x=15;x<=23;x+=2){pen.push([0.12,1,0.12,x,0.5,O+66],[0.12,1,0.12,x,0.5,O+72]);}for(let z=66;z<=72;z+=2){pen.push([0.12,1,0.12,15,0.5,O+z],[0.12,1,0.12,23,0.5,O+z]);}
  for(const y of[0.4,0.85])pen.push([8,0.06,0.06,19,y,O+66],[8,0.06,0.06,19,y,O+72],[0.06,0.06,6,15,y,O+69],[0.06,0.06,6,23,y,O+69]);v6boxes(pen,M(0x6b4a2a,'trunk'),g,false);
  colliders.push({minX:14.9,maxX:23.1,minZ:O+65.9,maxZ:O+66.1},{minX:14.9,maxX:23.1,minZ:O+71.9,maxZ:O+72.1},{minX:14.9,maxX:15.1,minZ:O+66,maxZ:O+72},{minX:22.9,maxX:23.1,minZ:O+66,maxZ:O+72});
  addMesh(G(1.6,0.4,0.5),M(0x7f8c8d,'stone'),17,0.2,O+67,true,false,g);addMesh(G(1.4,0.05,0.35),M(0x3a6b8a,'paint'),17,0.41,O+67,false,false,g);
  clothesLine(g,31,O+27.5,4,Math.PI/2);
  // regadores/aspersores sobre os talhões (ligados de manhã quando irrigado)
  FARM.sprinklers=FARM.plotC.map(c=>{const s=new THREE.Group();s.position.set(c[0],0,O+c[1]);bxs(s,[[0.08,1.2,0.08,0,0.6,0],[0.25,0.1,0.1,0,1.2,0]],M(0x7f8c8d));g.add(s);return s;});}
function updateFarmLife(dt){if(curMap!=='sertao'||!LIFE.farm||!LIFE.farm.owned||!FARM.sprinklers)return;const morning=tod>=6&&tod<10;
  LIFE.farm.plots.forEach((p,i)=>{const s=FARM.sprinklers[i];if(!s)return;const on=morning&&p.wet&&p.st==='plantado';s.children[1].rotation.y+=on?dt*5:0;
    if(on&&Math.random()<0.35){const a=T*5+i,c=FARM.plotC[i];spawnFx('water',c[0],1.25,SZ+c[1],Math.cos(a)*3.5,2.2,Math.sin(a)*3.5,0.9,0.12,0.2,9);}});}
// ---------------------------------------------------------------- montagem
let life2Ready=false;
function life2Build(){const O=SZ,V=VZ;
  // passarinhos em bando
  for(const [map,x,z,col,R,alt] of[['porto',0,56,0x333333,16,16],['porto',150,10,0xf4f4f4,24,12],['porto',-56,-56,0x333333,14,18],['vila',-8,V+18,0x333333,14,15],['sertao',0,O-30,0x3a3a3a,15,17],['sertao',70,O+46,0x222222,22,14]])
    for(let i=0;i<6;i++)addAnimal('bird',col,map,x,z,R+Math.random()*4,{alt:alt+Math.random()*3,ang:i*0.5+Math.random()*0.3,spin:0.3+Math.random()*0.1,hours:[5.5,18.8]});
  // pombos nas praças
  for(const [map,x,z] of[['porto',4,60],['porto',-52,-52],['vila',-10,V+19],['sertao',4,O-26]])for(let i=0;i<6;i++)addAnimal('pigeon',mpick([0x8a8e96,0x6f737a,0xa0a4ac]),map,x+(Math.random()-0.5)*5,z+(Math.random()-0.5)*5,3);
  // cachorros e gatos de rua
  addAnimal('dog',0xc8a060,'porto',30,-30,14,{name:'Pirata'});addAnimal('dog',0x2a2a2a,'porto',-30,84,12);addAnimal('cat',0xe8a050,'porto',58,30,8);addAnimal('cat',0x333333,'porto',-84,0,8);VILA_CATS.street=addAnimal('cat',0xf4f4f4,'vila',-40,V+29.3,1.0,{vilaStreetCat:true});catRest();buildVilaRoofCat();
  addAnimal('dog',0x9a7048,'sertao',-30,O-17,15);addAnimal('dog',0xe8dcc0,'sertao',40,O+4,12);
  // sítio: galinhas, galo, cabras e a cachorra Pipoca
  for(let i=0;i<6;i++)addAnimal('chicken',i===0?0xb5651d:mpick([0xf4f4f4,0xd8b080,0x8a5a33]),'sertao',18+Math.random()*4,O+38+Math.random()*4,4,i===0?{rooster:true}:{});
  for(let i=0;i<3;i++)addAnimal('goat',mpick([0xf4f4f0,0x8a6a4a,0x333333]),'sertao',19,O+69,2.3);
  addAnimal('dog',0xd8b878,'sertao',28,O+26,6,{follow:true,name:'Pipoca'});
  // vendedores
  addVendor({map:'porto',x:6,z:58.5,col:0xd62828,top:'popcorn',hours:[9,21],buy:'Comprar pipoca',price:3,hp:10,icon:'🍿',look:{skin:0xb98058,shirt:0xf4f4f4,pants:0x34495e,shoes:0x262626,hair:0x222222,hairStyle:'curto',hat:'bone',hatColor:0xd62828,beard:'cav'},
    shout:['Olha a pipoca quentinha!','Pipoca doce e salgada!','Saindo agora, pipoca!'],thanks:['Valeu, freguês!','Volte sempre!']});
  addVendor({map:'porto',x:162,z:18,col:0x2e86de,top:'umbrella',hours:[9,17],noRain:1,bell:1,buy:'Comprar picolé',price:2,hp:6,icon:'🍦',vz:1,look:{skin:0x8d5a3b,shirt:0xf2c230,pants:0xf4f4f4,shoes:0xf4f4f4,hair:0x111111,hairStyle:'careca',hat:'chapeu',hatColor:0xf4f4f4,beard:null},
    shout:['Olha o picolé! Tem de coco, de uva, de limão!','Picolé geladinho!','Sorvete! Sorvete!'],thanks:['Bom proveito!','Esse de coco é o melhor!']});
  addVendor({map:'vila',x:VILA_GRILL.cartX,z:V+VILA_GRILL.cartZ,col:0x7f8c8d,top:'grill',hours:[18,23.5],buy:'Comprar espetinho',price:5,hp:15,icon:'🍢',look:{skin:0x8f6147,shirt:0x9d4131,pants:0x354747,shoes:0x262626,hair:0xa7a5a0,hairStyle:'curto',hat:'bone',hatColor:0x514636,beard:'cheia'},
    shout:['Espetinho no capricho!','Carne, frango e coração!','Tá saindo quentinho!'],thanks:['Com farofa, do jeito certo!','Valeu, parceiro!']});
  addVendor({map:'sertao',x:8.5,z:O-21,col:0xe67e22,top:'tapioca',ry:Math.PI,vz:-.9,face:Math.PI,hours:[6,11],buy:'Comprar tapioca',price:4,hp:12,icon:'🫓',look:{skin:0xb98058,shirt:0xe84393,pants:0x6b4f3a,shoes:0x262626,hair:0x222222,hairStyle:'rabo',hat:null,beard:null},
    shout:['Tapioca de queijo coalho!','Olha o cuscuz e a tapioca!','Café passado na hora!'],thanks:['Deus abençoe, meu filho.','Volte amanhã, viu?']});
  grillProps();
  // smoke do espetinho
  // dominó na praça de São Bento
  const tg=mapGroups.sertao,tx=-9,tz=O-22;addMesh(G(1.2,0.08,1.2),M(0x8a5a33,'trunk'),tx,0.8,tz,true,false,tg);addMesh(G(0.15,0.8,0.15),M(0x5a3a22,'trunk'),tx,0.4,tz,true,false,tg);
  for(let i=0;i<10;i++)addMesh(G(0.08,0.02,0.16),M(0xf4f4f0),tx-0.4+Math.random()*0.8,0.85,tz-0.4+Math.random()*0.8,false,false,tg);colliders.push(aabb(tx,tz,0.7));
  for(const [dx,dz,f] of[[0,-1,0],[1,0,-Math.PI/2],[0,1,Math.PI],[-1,0,Math.PI/2]]){addMesh(G(0.4,0.5,0.4),M(0x6b4423,'trunk'),tx+dx*0.95,0.25,tz+dz*0.95,true,false,tg);
    DOMINO.push(makeExtra(OLD(),'sertao',tx+dx*0.95,tz+dz*0.95,f,{pose:'sit',hours:[8,18],noRain:1}));}
  DOMINO.forEach(e=>{e.p.group.position.y=0.02;e.fixY=true;});
  // leitores de jornal nos bancos dos parques de Porto
  const pg=portoGroup;for(const [x,z,f] of[[-6,48,0],[8,66,Math.PI],[-48,-62,0]]){addMesh(G(1.8,0.1,0.5),M(0x8a5a33,'trunk'),x,0.5,z,true,false,pg);addMesh(G(1.8,0.5,0.1),M(0x8a5a33,'trunk'),x,0.8,z+(f?-0.25:0.25),true,false,pg);
    for(const s of[-0.7,0.7])addMesh(G(0.1,0.5,0.45),M(0x333333),x+s,0.25,z,true,false,pg);colliders.push({minX:x-0.9,maxX:x+0.9,minZ:z-0.3,maxZ:z+0.3});
    const e=makeExtra(OLD(),'porto',x,z+(f?-0.05:0.05),f,{pose:'sit',hours:[7,18],noRain:1});e.p.group.position.y=0.02;e.daily='book';}
  // corredores na orla (manhã e fim de tarde)
  const orla=[{x:163,z:-140},{x:163,z:140}];for(const [h,s0] of[[[5.5,9],0],[[5.5,9],0.5],[[16.5,19],0.2]]){const e=makeExtra(Object.assign(randomLook(),{shirt:mpick([0xff6b6b,0x2ecc71,0x3498db,0xf1c40f]),pants:0x222222,shoes:0xffffff,hat:null}),'porto',163,0,0,{path:orla.concat([{x:164.5,z:140},{x:164.5,z:-140}]),mps:3.4,run:true,hours:h,noRain:1});e.s=s0;}
  // crianças jogando bola no campo da Vila (dia seco)
  const C=MAPS.vila.campo;KIDBALL.ball=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,6),M(0xf4f4f4));scene.add(KIDBALL.ball);
  let i=0;for(const [dx,dz] of[[-1,0],[-4,6],[5,-5],[23,3]]){
    const k=makeExtra(Object.assign(randomLook(),{hat:null,beard:null,shirt:i<2?0xe7b530:0x2d67a1,pants:i<2?0x303b36:0xe3e1da,shirtPat:'liso'}),'vila',C.x+dx,VZ-15+dz,0,{kid:true,kidBall:true,hours:[8,18],noRain:1});
    k.home={x:C.x+dx,z:VZ-15+dz};KIDBALL.kids.push(k);i++;
  }
  // varais na Vila e em São Bento
  for(const x of[-77,-41,32,50])clothesLine(mapGroups.sertao,x,O-CALCADA_SB.PAREDE-7.4,3.2,0);
  farmDetails();}
const _deliveryInteractionL=deliveryInteraction;
deliveryInteraction=function(){return vendorInteraction()||_deliveryInteractionL();};
registrarSistema('vida-de-bairro',dt=>{if(!started)return;if(!life2Ready&&typeof farmReady!=='undefined'&&farmReady){life2Ready=true;life2Build();}if(!life2Ready)return;
  if(wanted>0)window.lastSirenT=T;updateTalks(dt);updateResidentTalks(dt);updateReactions(dt);updateAnimals(dt);updateVilaStreetCat(dt);updateVilaRoofCat(dt);updateExtras(dt);updateGrillScene(dt);updateFarmLife(dt);
  for(const c of CLOTHES)c.c.rotation.x=Math.sin(T*1.8+c.ph)*(0.12+(typeof Wc!=='undefined'?Wc.rain*0.25:0));
  const gv=VENDORS.find(v=>v.top==='grill');if(gv&&gv.e.p.group.visible&&Math.random()<0.2&&focusDist(gv.x,gv.z)<40)spawnFx('smoke',gv.x+(Math.random()-0.5)*0.6,1.5,gv.z,(Math.random()-0.5)*0.3,0.9,(Math.random()-0.5)*0.3,2,0.35,1.2,0);});
