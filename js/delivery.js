'use strict';
// Entregas de comida: mesmo motor de objetivos, minimapa, falha e pagamento da campanha.
// Sem key de sideDone: o trabalho pode ser repetido. Progresso ativo não entra no save.
const FOOD_JOBS={
  porto:{pickup:()=>({x:SHOPS_AT.market.x+4,z:SHOPS_AT.market.z}),name:'Mercadinho 24H',
    stops:()=>['house','barber','clothes'].map(k=>({x:SHOPS_AT[k].x,z:SHOPS_AT[k].z,name:SHOPS_AT[k].name}))},
  vila:{pickup:()=>({x:-21,z:VZ+14.5}),name:'Zeca do Bar',
    stops:()=>[{x:-92,z:VZ+26.4,name:'Dona Lúcia'},{x:21,z:VZ+12,name:'Oficina'},{x:41,z:VZ+15.2,name:'Mototáxi'}]}
};
function buildDeliveryPoints(){for(const [map,job] of Object.entries(FOOD_JOBS)){
  const p=job.pickup(),g=map==='porto'?portoGroup:mapGroups[map];
  const sz=map==='vila'?p.z-1.4:p.z,ry=map==='porto'?Math.PI:0;// na Vila o ponto de coleta fica na beira do asfalto: o poste e a placa vão para a calçada
  signPlane(g,'RangoJá - ENTREGAS',2.8,0.55,p.x+Math.sin(ry)*.065,2.4,sz+Math.cos(ry)*.065,ry,'#b51c29');
  addMesh(G(0.06,2.2,0.06),M(0x444444),p.x,1.1,sz,false,false,g);
}}
const FOOD_MISSION={name:'RangoJá — entregas de comida',
  start(m){const job=FOOD_JOBS[curMap];m.data={map:curMap,stage:'pickup',n:0,pickup:job.pickup(),stops:job.stops()};
    m.timed=true;m.timer=300;showMsg('Retire o pedido a pé. Pode fazer as entregas de moto, carro ou a pé.');},
  update(m){const d=m.data;if(curMap!==d.map){missionFail('Você saiu da cidade das entregas.');return;}
    const dest=d.stage==='pickup'?d.pickup:d.stops[d.n];m.target={x:dest.x,z:dest.z,r:2.5,color:0xff5544};
    m.obj=(d.stage==='pickup'?'Retire o pedido no balcão':'Entrega '+(d.n+1)+'/3 — '+dest.name)+' · desça do veículo e aperte E';},
};
function deliveryInteraction(){
  if(indoor||player.car)return null;
  if(mission&&mission.def===FOOD_MISSION){const d=mission.data,dest=d.stage==='pickup'?d.pickup:d.stops[d.n];
    if(curMap!==d.map||focusDist(dest.x,dest.z)>3)return null;
    return{label:d.stage==='pickup'?'E — Retirar pedido RangoJá':'E — Entregar comida',fn:()=>{
      if(mission?.def!==FOOD_MISSION||player.car||focusDist(dest.x,dest.z)>3)return;
      if(wanted>0){showMsg('Despiste a polícia antes de retirar ou entregar o pedido.');return;}
      if(d.stage==='pickup'){d.stage='drop';showMsg('Pedido retirado! Siga o marcador até o cliente.');}
      else{d.n++;if(d.n===d.stops.length){endMission(true,180+Math.floor(mission.timer/3));return;}
        d.stage='pickup';showMsg('Entrega concluída. Volte para retirar o próximo pedido.');}
      FOOD_MISSION.update(mission);
    }};
  }
  const job=FOOD_JOBS[curMap];if(!job||mission||missionCD>0)return null;
  const p=job.pickup();if(focusDist(p.x,p.z)>3)return null;
  return{label:'E — Trabalhar com entregas RangoJá ('+job.name+')',fn:()=>{
    if(mission||missionCD>0)return;
    if(wanted>0){showMsg('Despiste a polícia antes de aceitar entregas.');return;}
    startMission(FOOD_MISSION,'side');FOOD_MISSION.update(mission);
  }};
}
