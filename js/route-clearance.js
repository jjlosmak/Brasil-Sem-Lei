'use strict';

// Sonda pura: não toma a direção, não altera atores e não promete a
// disponibilidade futura de uma saída. O controlador normal revalida
// semáforos, prioridade e colisões em cada movimento.
const RouteClearance=(()=>{
  function overlaps(x,z,h,a,b,ob){
    const fx=-Math.sin(h),fz=-Math.cos(h),ox=-Math.sin(ob.h),oz=-Math.cos(ob.h);
    const X=ob.x-x,Z=ob.z-z,d=Math.abs(fx*ox+fz*oz),c=Math.abs(fx*oz-fz*ox);
    return Math.abs(X*fx+Z*fz)<a+ob.a*d+ob.b*c
      &&Math.abs(-X*fz+Z*fx)<b+ob.a*c+ob.b*d
      &&Math.abs(X*ox+Z*oz)<ob.a+a*d+b*c
      &&Math.abs(-X*oz+Z*ox)<ob.b+a*c+b*d;
  }
  function sweep(actor,points,map,limit=34,checkRoad=true){
    let x=actor.x,z=actor.z,h=actor.h, walked=0;
    const a=actor.a+.08,b=actor.b+.08, hits=new Set();
    const stride=.45;
    const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
    function sample(){
      const fx=-Math.sin(h),fz=-Math.cos(h);
      // Cobrir perímetro e interior: não basta a posição das rodas.
      const n=Math.ceil(2*a/.45),m=Math.ceil(2*b/.45);
      if(checkRoad)for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
        const l=-a+2*a*i/n,w=-b+2*b*j/m;
        if(!map.road(x+l*fx-w*fz,z+l*fz+w*fx))return false;
      }
      for(const o of map.obstacles){
        const r=Math.hypot(a,b)+Math.hypot(o.a,o.b);
        if(Math.abs(o.x-x)<r&&Math.abs(o.z-z)<r&&overlaps(x,z,h,a,b,o))hits.add(o);
      }
      return true;
    }
    let onRoad=sample(),feasible=true;
    for(const p of points){
      const dx=p.x-x,dz=p.z-z,len=Math.hypot(dx,dz);if(len<.01)continue;
      const dest=Math.atan2(-dx,-dz),turn=wrap(dest-h);
      // Mesmo percurso na mão certa pode exigir giro impossível no início.
      if(Math.abs(turn)>1.25)feasible=false;
      const x0=x,z0=z;
      for(let travel=0;travel<len-.001&&walked<limit;){
        const d=Math.min(stride,len-travel,limit-walked);travel+=d;walked+=d;
        x=x0+dx*travel/len;z=z0+dz*travel/len;
        h+=Math.max(-d*.27,Math.min(d*.27,wrap(dest-h)));
        onRoad=sample()&&onRoad;
      }
      if(walked>=limit)break;
    }
    return {safe:feasible&&onRoad&&!hits.size,feasible,onRoad,hits:[...hits],walked};
  }
  function choose(actor,planned,candidates,map){
    const blockers=map.obstacles.filter(o=>o.stationary||o.closing);
    const initial=sweep(actor,planned,{obstacles:blockers},34,false);
    // Não refazer rotas por movimento lateral passageiro ou por uma previsão geométrica
    // conservadora sem obstáculo parado ou aproximação oposta identificada no primeiro trecho.
    if(!initial.hits.length)return {action:'keep',initial};
    for(const c of candidates){
      if(!c.legal)continue;
      const checked=sweep(actor,c.points,map);
      if(checked.safe&&checked.walked>=10)return {action:'detour',id:c.id,initial,checked};
    }
    return {action:'wait',initial};
  }
  return {overlaps,sweep,choose};
})();
