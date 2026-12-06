'use strict';

// Geometria independente da rua. Compara o tempo de chegada a uma
// passagem com a janela de ocupação da carroceria na rota do veículo.
const Marco9PedestrianGap=(()=>{
  const radius=1.60,headway=1.25,horizon=4.2,timeMargin=.35;
  function corridor(segments,foot,extent,speed,target,brake){
    const maxSpeed=Math.max(speed,target,.35);
    let gap=Infinity;
    for(const s of segments){
      // A tangente instantânea protege a transição do esterço. Não
      // projeta a carroceria nessa direção até o fim da previsão:
      // ultrapassada a reação, a rota (incluindo curvas) é o modelo.
      if(s.coast&&foot.at>.65)continue;
      const dx=foot.x-s.x,dz=foot.z-s.z,lat=dx*s.fz-dz*s.fx;
      if(Math.abs(lat)>=radius)continue;
      const along=dx*s.fx+dz*s.fz,half=extent+Math.sqrt(radius*radius-lat*lat);
      const entry=s.at+along-half,leave=s.at+along+half;
      if(leave<s.at||entry>s.at+s.length)continue;
      // O centro pode estar na costura e a frente ou a traseira
      // ainda alcançar a passagem: não recorte a carroceria na costura.
      const enter=Math.max(0,entry);
      const early=Math.max(0,foot.at-timeMargin),late=foot.at+timeMargin;
      // A dianteira só pode alcançar esse trecho após o menor tempo
      // possível. A traseira só é considerada livre no limite prudente.
      const availableSpeed=Math.max(0,Math.min(speed,target,s.turn?2.4:Infinity)*.87);
      // Tempo de percorrer todos os segmentos anteriores E o trecho em
      // que a traseira ainda ocupa a passagem. Um giro reduz esse ritmo.
      const clearAt=(s.time??0)+(leave-s.at+headway)/Math.max(.001,availableSpeed);
      if(enter>maxSpeed*late+headway||clearAt<early)continue;
      // O ponto de espera fica ANTES da entrada de toda a carroceria.
      gap=Math.min(gap,enter-headway);
    }
    return Math.min(target,Math.max(0,gap)*.95,Math.sqrt(2*brake*Math.max(0,gap)));
  }
  function limit(segments,feet,extent,speed,target,brake){
    let cap=target;
    for(const foot of feet)cap=Math.min(cap,corridor(segments,foot,extent,speed,target,brake));
    return cap;
  }
  return {horizon,limit};
})();
if(typeof module!=='undefined')module.exports=Marco9PedestrianGap;
