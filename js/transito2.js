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
{const dt0=driveTraffic;
  driveTraffic=function(v,target,angle,dt){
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
