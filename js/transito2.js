'use strict';
// ===================== TRÂNSITO: SAÍDA DE IMPASSE NOS CRUZAMENTOS =====================
// Pedido do diretor (01/12/2026): engarrafamentos nos cruzamentos ("escarrafamento"). Medido com um teste de estresse de
// 4 minutos de Porto Dourado: 14 carros parados mais de 30 s, quase todos em cruzamentos. O caso típico é um ônibus de 12 m
// fazendo a curva e um carro ao lado: o carro espera o ônibus passar e o ônibus espera o carro (folga negativa na fila),
// e ninguém sai. Aqui:
//  · quem fica parado DENTRO do cruzamento por mais de ~4 s passa a engatinhar para fora, devagar, mas só se o espaço físico
//    à frente (carroceria contra colisores e outros veículos, mesma checagem do trânsito) estiver livre;
//  · quem continua preso por mais de ~25 s fora da vista do jogador é reposicionado numa rua livre longe da câmera;
//  · o sinal vermelho continua valendo: o carro parado na linha de retenção (antes do cruzamento) não anda.
const TR2={box:9.5,creepAfter:4,creepSpeed:1.9,relocAfter:25,relocMinDist:55,stats:{creep:0,reloc:0}};
function tr2Node(v){let best=null,bd=1e9;for(const n of NODES){const dx=Math.abs(n.x-v.pos.x),dz=Math.abs(n.z-v.pos.z);if(dx>TR2.box||dz>TR2.box)continue;const d=dx+dz;if(d<bd){bd=d;best=n;}}return best;}
function tr2Eligible(v){return v&&v.driver&&!v.dead&&v!==player.car&&!v.fleeing&&!(v.panic>0)&&regionOf(v.pos.x,v.pos.z)==='porto'&&(v.mode==='civ'||v.mode==='route')&&!v.hill;}
// reposiciona um carro de trânsito preso numa rua livre, longe da câmera (não faz sentido para ônibus e carros de rota fixa)
function tr2Relocate(v){if(v.mode!=='civ'||v.busLine||v.rideCar||v.police)return false;
  for(let tries=0;tries<40;tries++){const A=Math.floor(Math.random()*NODES.length),B=mpick(NODES[A].n),a=NODES[A],b=NODES[B];
    const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),t=0.3+Math.random()*0.4,x=lerp(a.x,b.x,t)-dz*LANE,z=lerp(a.z,b.z,t)+dx*LANE;
    if(!freeSpot(x,z,10)||focusDist(x,z)<TR2.relocMinDist)continue;
    v.pos.set(x,v.pos.y,z);v.heading=Math.atan2(-dx,-dz);v.speed=0;v.A=A;v.B=B;v.wp=[segPt(A,B,LANE,true)];v.saídaGrid=null;v.desvioTrânsito=null;v.wait=0;v.tStill=0;
    if(v.mesh){v.mesh.position.copy(v.pos);v.mesh.rotation.y=v.heading;}return true;}
  return false;}
// ---------- zonas sem parada: ponto de ônibus (e depósito de lixo, quando houver) ----------
// Pedido do diretor: "regra pros carros não pararem em frente ao ponto de ônibus, ou em depósito de lixo, quando tiver".
// Cada zona é um retângulo na faixa do ponto: `half` metros para cada lado (ao longo do sentido da pista) e `wid` de meia-largura.
//  · carro de trânsito só ENTRA na zona se o espaço livre à frente cobre a travessia inteira + o comprimento dele; senão espera ANTES da zona;
//  · quem já está dentro e parou (fora do sinal vermelho) engatinha para fora;
//  · ônibus (ele para no ponto), carro de aplicativo e viatura em perseguição não são afetados;
//  · carro estacionado de enfeite que caiu dentro da zona é movido para outra vaga.
// Para um depósito de lixo ou outro lugar: registrarZonaSemParada({x,z,dx,dz,half,wid,label}) com (dx,dz) = sentido da pista.
TR2.extra=[];TR2.zones=[];TR2.zKey='';
function registrarZonaSemParada(z){TR2.extra.push(Object.assign({half:9,wid:3.0,label:'zona sem parada'},z));TR2.zKey='';}
function tr2Zones(){const stops=(typeof BUS!=='undefined'&&BUS.stops)||[],key=stops.length+'|'+TR2.extra.length;if(key===TR2.zKey)return TR2.zones;TR2.zKey=key;const Z=[];
  for(const st of stops){if(!st||st.x==null||!st.dir||(!st.dir.x&&!st.dir.z))continue;Z.push({x:st.x,z:st.z,dx:st.dir.x,dz:st.dir.z,half:10,wid:3.0,label:'ponto '+(st.name||'')});}
  for(const e of TR2.extra)Z.push(e);TR2.zones=Z;return Z;}
function tr2ZoneRel(v,Zn){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);if(fx*Zn.dx+fz*Zn.dz<0.8)return null;
  const rx=v.pos.x-Zn.x,rz=v.pos.z-Zn.z,u=rx*Zn.dx+rz*Zn.dz,w=Math.abs(-rx*Zn.dz+rz*Zn.dx);if(w>Zn.wid)return null;return{u,w,L:vLen(v)};}
// espaço livre à frente na faixa, com alcance maior que o do trânsito (que só olha ~12 m parado): precisamos de ~25 m para saber se cabe atravessar a zona
function tr2GapFar(v,range){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),Lv=vLen(v)/2,wv=vHalfW(v);let gap=1e9;
  for(const o of vehicles){if(o===v||o.dead)continue;const rx=o.pos.x-v.pos.x,rz=o.pos.z-v.pos.z;if(Math.abs(rx)>range+8||Math.abs(rz)>range+8)continue;
    const ah=rx*fx+rz*fz;if(ah<=0||ah>range+vLen(o)/2+Lv)continue;const lat=Math.abs(rx*fz-rz*fx);
    if(lat<wv+vHalfW(o)*0.9)gap=Math.min(gap,ah-vLen(o)/2-Lv);}
  return gap;}
// devolve {inside:true}, {hold:m} (espere antes da zona; m = distância até ela) ou null
function tr2NoStop(v){if(v.busLine||v.rideCar)return null;
  for(const Zn of tr2Zones()){const r=tr2ZoneRel(v,Zn);if(!r)continue;const front=r.u+r.L/2,rear=r.u-r.L/2;
    if(rear>Zn.half||front<-Zn.half-9)continue;
    if(front>-Zn.half)return{inside:true,Zn};
    const need=(Zn.half-front)+r.L+1.2;
    if(tr2GapFar(v,need+4)<need)return{hold:Math.max(0,-Zn.half-front-0.6),Zn};
    // sinal fechado logo adiante: se a linha de parada cai dentro da zona, ele pararia na frente do ponto; espera antes dela
    const lineU=tr2LineAhead(v,r.u);if(lineU!=null&&lineU>-Zn.half&&lineU-r.L<Zn.half)return{hold:Math.max(0,-Zn.half-front-0.6),Zn,luz:true};}
  return null;}
// posição (no eixo da zona) da linha de parada do semáforo à frente, se o sinal estiver fechado (vermelho ou amarelo); null se aberto ou sem sinal
function tr2LineAhead(v,u){if(regionOf(v.pos.x,v.pos.z)!=='porto')return null;const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),ew=Math.abs(fx)>Math.abs(fz),st=lightState(ew?'EW':'NS');if(st==='G')return null;
  for(const n of NODES){const rx=n.x-v.pos.x,rz=n.z-v.pos.z,sd=rx*fx+rz*fz;if(sd<13||sd>46||Math.abs(rx*fz-rz*fx)>6)continue;return u+(sd-15);}
  return null;}
function tr2ParkedNaZona(v){for(const Zn of tr2Zones()){const rx=v.pos.x-Zn.x,rz=v.pos.z-Zn.z,u=rx*Zn.dx+rz*Zn.dz,w=Math.abs(-rx*Zn.dz+rz*Zn.dx);if(Math.abs(u)<Zn.half+2&&w<Zn.wid+4.5)return true;}return false;}
function tr2MoveParked(v){for(let tries=0;tries<60;tries++){const A=Math.floor(Math.random()*NODES.length),B=mpick(NODES[A].n),a=NODES[A],b=NODES[B];
    const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),t=0.3+Math.random()*0.4,x=lerp(a.x,b.x,t)-dz*PLANE,z=lerp(a.z,b.z,t)+dx*PLANE;
    if(!freeSpot(x,z,9)||focusDist(x,z)<14)continue;const probe={pos:{x,z}};if(tr2ParkedNaZona(probe))continue;
    v.pos.set(x,v.pos.y,z);v.heading=Math.atan2(-dx,-dz);if(v.mesh){v.mesh.position.copy(v.pos);v.mesh.rotation.y=v.heading;}return true;}
  return false;}
TR2.parkedDone=false;
function tr2ClearParked(){if(TR2.parkedDone||TR2.noStopOff||!tr2Zones().length)return;TR2.parkedDone=true;let n=0;
  for(const v of vehicles){if(v.mode!=='parked'||v.driver||v.dead||v===player.car||v.owned||v===myCar||v.garageId||v.labExtra)continue;if(regionOf(v.pos.x,v.pos.z)!=='porto')continue;
    if(tr2ParkedNaZona(v)&&tr2MoveParked(v))n++;}TR2.stats.parked=n;}
// ---------- destravar: preso mais de 5 s, o veículo faz de tudo para sair e recomeçar a rota ----------
// Pedido do diretor: "caminhão travando a rua; que tenham a inteligência de, se ficarem travados mais de 5 segundos, fazer de tudo
// para sair e recomeçar a rota". O desvio que já existia só trata obstáculo parado à frente (carro estacionado ou batido); em
// curva fechada ou com dois veículos esperando um ao outro não havia saída. Escalonamento por tempo preso (fora de sinal e de fila
// legítima): 5 s refaz o desvio; 7,5 s dá ré se houver espaço atrás; 11 s recomeça a rota; 16 s ré maior; 22 s recomeça de novo.
// Depois de 25 s fora da vista, o reposicionamento (acima) continua como último recurso.
TR2.stage={replan:5,rev1:7.5,restart:11,rev2:16,restart2:22};
function tr2Legit(v){if(v.atLight||v.mode==='parked')return true;if(v.busLine&&v.bus&&v.bus.state==='dwell')return true;
  return tr2LineAhead(v,0)!=null;}// sinal fechado logo adiante: espera de verdade
function tr2BehindFree(v,m){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),x=v.pos.x-fx*m,z=v.pos.z-fz*m;
  if(!trafficCanMove(v,x,z,v.heading))return false;
  // Só conta quem está atrás. O veículo em que ele encostou de frente também fica perto,
  // e contar com ele cancelava a ré justamente quando ela resolvia.
  for(const o of vehicles){if(o===v||o.dead||(o.pos.x-v.pos.x)*fx+(o.pos.z-v.pos.z)*fz>0)continue;if(Math.hypot(o.pos.x-x,o.pos.z-z)<(vLen(o)+vLen(v))/2+0.7)return false;}
  if(!player.car&&!indoor&&Math.hypot(player.pos.x-x,player.pos.z-z)<1.6)return false;
  return true;}
function tr2Replan(v){v.wait=0;if(v.mode==='civ'){v.saídaGrid=null;const d=planejarDesvio(v);if(d)v.desvioTrânsito=d;}}
function tr2Restart(v){v.wait=0;
  if(v.busLine)return;
  if(v.mode==='civ'){v.desvioTrânsito=null;v.saídaGrid=null;setCivRoute(v);}
  else if(v.mode==='route'&&v.route&&v.route.length){let bi=v.ri||0,bd=1e9;v.route.forEach((p,i)=>{const d=Math.hypot(p.x-v.pos.x,p.z-v.pos.z);if(d<bd){bd=d;bi=i;}});v.ri=(bi+1)%v.route.length;}}
// true = este quadro foi gasto dando ré (o chamador não dirige)
function tr2Recover(v,target,dt){
  if(v.recRev>0){v.recRev-=dt;if(tr2BehindFree(v,1.0)){driveCar(v,-0.6,0,false,dt);TR2.stats.reverse=(TR2.stats.reverse||0)+1;return true;}v.recRev=0;}
  if(v.speed>1.2){v.moveT=(v.moveT||0)+dt;if(v.moveT>2){v.stuckT=0;v.recStage=0;v.moveT=0;}return false;}
  v.moveT=0;
  // "travado" é quem quer andar e encosta em outro veículo a cada tentativa. Sem contar esse caso,
  // dois veículos virando juntos no cruzamento ficavam lado a lado para sempre.
  const still=(target<0.5||v.travado)&&Math.abs(v.speed)<0.5;
  if(!still||tr2Legit(v)){v.stuckT=Math.max(0,(v.stuckT||0)-dt*2);return false;}
  v.stuckT=(v.stuckT||0)+dt;const t=v.stuckT,st=v.recStage||0,G=TR2.stage;
  if(t>G.replan&&st<1){v.recStage=1;tr2Replan(v);TR2.stats.replan=(TR2.stats.replan||0)+1;}
  else if(t>G.rev1&&st<2){v.recStage=2;if(trafficGap(v,false)<3.5&&tr2BehindFree(v,3))v.recRev=1.8;}
  else if(t>G.restart&&st<3){v.recStage=3;tr2Restart(v);TR2.stats.restart=(TR2.stats.restart||0)+1;}
  else if(t>G.rev2&&st<4){v.recStage=4;if(tr2BehindFree(v,4))v.recRev=3.0;}
  else if(t>G.restart2&&st<5){v.recStage=5;tr2Restart(v);TR2.stats.restart=(TR2.stats.restart||0)+1;}
  return false;}
{const dt0=driveTraffic;
  driveTraffic=function(v,target,angle,dt){
    if(!TR2.noStopOff&&tr2Eligible(v)&&!v.busLine&&!v.rideCar){
      const ns=tr2NoStop(v);
      if(ns&&ns.hold!==undefined){target=Math.min(target,ns.hold*1.1);TR2.stats.hold=(TR2.stats.hold||0)+1;}
      else if(ns&&ns.inside&&target<0.5&&Math.abs(v.speed)<0.5&&!v.atLight){v.zStill=(v.zStill||0)+dt;
        if(v.zStill>1.2){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);if(trafficCanMove(v,v.pos.x+fx*1.1,v.pos.z+fz*1.1,v.heading)){target=Math.max(target,TR2.creepSpeed);TR2.stats.zoneCreep=(TR2.stats.zoneCreep||0)+1;}}}
      else v.zStill=0;}
    if(!TR2.recOff&&tr2Eligible(v)&&tr2Recover(v,target,dt))return;
    if(tr2Eligible(v)){
      if(target<0.5&&Math.abs(v.speed)<0.5)v.tStill=(v.tStill||0)+dt;else v.tStill=0;
      if(v.tStill>TR2.creepAfter){
        const n=tr2Node(v);
        if(n){// parado dentro do cruzamento: engatinha para fora se couber
          const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
          if(trafficCanMove(v,v.pos.x+fx*1.1,v.pos.z+fz*1.1,v.heading)){target=Math.max(target,TR2.creepSpeed);TR2.stats.creep++;}}
        else if(v.tStill>TR2.relocAfter){
          const vis=v.mesh&&v.mesh.visible&&focusDist(v.pos.x,v.pos.z)<48;
          if(!vis&&tr2Relocate(v)){TR2.stats.reloc++;return;}}}}
    return dt0.call(this,v,target,angle,dt);};
}

// ---------- sirene só quando o jogador é o procurado ----------
// Pedido do diretor: tirar o som que "fica por segundo" perto do semáforo. O único som que pulsa no tempo é a sirene da viatura
// (alterna de tom a cada 0,5 s) e ela tocava sempre que alguma viatura em modo "perseguição" estivesse a menos de 90 m,
// inclusive a polícia perseguindo outro carro ao fundo, sem estrela nenhuma: em 4 min parado num cruzamento, ~33% do tempo.
// As luzes continuam; o som só toca quando o jogador está procurado (estrelas).
const SOM={sireneAmbiente:false};
addEventListener('DOMContentLoaded',()=>{
  const ua=updateAudio;
  updateAudio=function(){const r=ua.apply(this,arguments);
    if(AC&&typeof sirGain!=='undefined'&&sirGain&&!SOM.sireneAmbiente&&!(wanted>0))sirGain.gain.setTargetAtTime(0,AC.currentTime,0.05);
    return r;};
});

// ---------- polícia roda como carro comum: sem "furtos" simulados pela cidade ----------
// Pedido do diretor: "os carros da polícia ainda estão estranhos, acho que é a regra de simular outros furtos". Era isso:
// a cada 55-115 s o jogo transformava um carro comum em fugitivo (fuga a 17 m/s) e tirava uma viatura da rua para persegui-lo em
// linha direta (modo "chase", que ignora mão, faixa e distância dos outros carros) e depois "prendê-lo" no meio da rua.
// Agora isso fica desligado: as viaturas só ficam em modo de perseguição quando o jogador é o procurado; o resto do tempo
// andam na malha como qualquer carro comum. `POLICIA.crimesAmbiente=true` religa o comportamento antigo.
const POLICIA={crimesAmbiente:false};
{const uce=updateCrimeEvents;
  updateCrimeEvents=function(dt){
    if(POLICIA.crimesAmbiente)return uce.apply(this,arguments);
    if(ev){// encerra um evento que já estivesse em andamento e devolve os dois carros ao trânsito
      const f=ev.fug,c=ev.cop;
      if(vehicles.includes(c)&&!c.dead&&c!==player.car){c.target=null;setCivRoute(c);}
      if(vehicles.includes(f)&&!f.dead&&f!==player.car){f.fleeing=false;if(f.mode==='parked'&&f.driver)f.mode='civ';setCivRoute(f);}
      ev=null;}};}
// luzes giratórias só em perseguição de verdade, ou quando uma cena liga (v.giroflex) (material compartilhado: antes todas as viaturas piscavam o tempo todo, até em ronda)
{const uv=updateVehicles;
  updateVehicles=function(dt){const r=uv.apply(this,arguments);if(!TR2.parkedDone&&typeof BUS!=='undefined'&&BUS.stops&&BUS.stops.length)tr2ClearParked();
    if(!(wanted>0)&&!vehicles.some(v=>v.police&&(v.mode==='chase'||v.giroflex)&&!v.dead)){MAT_RED.emissiveIntensity=0.1;MAT_BLUE.emissiveIntensity=0.1;}
    return r;};}
