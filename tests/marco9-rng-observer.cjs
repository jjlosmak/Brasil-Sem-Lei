'use strict';

// Executado apenas no browser de QA. Não muda decisões, estado, relógio
// ou valores sorteados. As funções originais rodam uma vez, na mesma ordem.
function observer({map, rng}) {
  const markers=[],start=rng.state();
  const initial=vehicles.slice(),calls=[];
  const ambient=new Set(Marco9Ambient.report().map(([vehicle])=>vehicle));
  let row=null;
  function wrap(fn,key){
    return function(...args){
      const before=rng.state()[0],n=calls.length,result=fn.apply(this,args);
      if(row)row[key]=[rng.state()[0]-before,...calls.slice(n)];
      return result;
    };
  }
  function effect(fn,key){
    return function(actor,...args){
      const before=rng.state()[0],x=actor.pos?.x??actor.home.x,z=actor.pos?.z??actor.home.z;
      // Cruza o vetor recebido em knockPed com a geometria usada no
      // updateVehicles; candidata não equivale a prova se houver empate.
      const witness=row&&key==='knockPed'?vehicles.flatMap((v,id)=>{
        const speed=Math.abs(v.speed),forward=-v.speed*.6;
        if(v.dead||speed<=3.5||Math.abs(v.pos.x-x)>5||Math.abs(v.pos.z-z)>5||
          Math.abs(Math.sin(v.heading)*forward-args[0])>1e-7||
          Math.abs(Math.cos(v.heading)*forward-args[1])>1e-7||
          Math.abs(3+speed*.15-args[2])>1e-7||
          !carCircles(v).some(c=>Math.hypot(c.x-x,c.z-z)<1.45))return [];
        return [{id,type:v.type,mode:v.mode,ambient:ambient.has(v),x:v.pos.x,z:v.pos.z,
          speed,ri:v.ri,heading:v.heading,ped:{role:actor.role,ri:actor.ri,target:actor.tgt}}];
      }):null;
      const result=fn.call(this,actor,...args);
      if(row&&rng.state()[0]!==before)calls.push([key,regionOf(x,z),before,rng.state()[0],x,z,
        ...(witness?[witness]:[])]);
      return result;
    };
  }
  updateVehicles=wrap(updateVehicles,'vehicles');
  updatePeds=wrap(updatePeds,'peds');
  updateLife=wrap(updateLife,'life');
  knockPed=effect(knockPed,'knockPed');
  knockProp=effect(knockProp,'knockProp');
  const hash=(actors,fields)=>{
    let h=2166136261;
    for(const actor of actors)for(const x of fields(actor))h=Math.imul(h^(Math.round((x??0)*1e6)|0),16777619);
    return h>>>0;
  };
  const local=a=>regionOf(a.pos.x,a.pos.z)===map;
  return {start,markers,mark(frame){
    calls.length=0;row={frame,pre:rng.state()};markers.push(row);
  },finish(){
    row.post=rng.state();
    row.localPeds=hash(peds.filter(local),p=>[p.pos.x,p.pos.z,p.tgt?.x,p.tgt?.z,p.walkPause,p.down]);
    row.localVehicles=hash(vehicles.filter(local),v=>[v.pos.x,v.pos.z,v.heading,v.speed,v.ri,v.wait]);
    row.added=vehicles.length-initial.length;
    row=null;
  }};
}

module.exports=observer;
