'use strict';

// Executado apenas no browser de QA. Não muda decisões, estado, relógio
// ou valores sorteados. As funções originais rodam uma vez, na mesma ordem.
function observer({map, rng, measureFootprint, measureGuide}) {
  const markers=[],start=rng.state();
  const initial=vehicles.slice(),calls=[],fixtures=new Map();
  const ambient=new Set(Marco9Ambient.report().map(([vehicle])=>vehicle));
  const enrolled=v=>typeof Marco9Ambient.pedestrianEligible==='function'?Marco9Ambient.pedestrianEligible(v):ambient.has(v);
  const metadata=(v,id)=>{
    const legs=RUAS_LOOP_STEPS.get(v.route)??[];
    return {id,type:v.type,mode:v.mode,ambient:ambient.has(v),guarded:enrolled(v),local:!!v.ruaLocal,
      length:v.route?.length??0,legs:legs.map(({inArc:a})=>({map:a.road.map,road:a.road.name,dir:a.dir}))};
  };
  const initialProtected=initial.flatMap((v,i)=>enrolled(v)?[metadata(v,i)]:[]);
  const capped=new Map(),guideFrames=new Map();
  const currentOwner=()=>typeof Marco9Campaign==='undefined'?null:Marco9Campaign.report().owner;
  let row=null,ownerBefore=null;
  const vehicleId=v=>fixtures.get(v)?.id??initial.indexOf(v);
  const guideInfo=v=>{
    if(!guideFrames.has(v))guideFrames.set(v,{id:vehicleId(v),type:v.type,frames:0,limits:0,first:null,resume:null});
    return guideFrames.get(v);
  };
  const limit=Marco9Ambient.pedestrianSpeed;
  if(limit)Marco9Ambient.pedestrianSpeed=function(v,target,...guide){
    const allowed=limit.call(this,v,target,...guide);
    if(row&&measureGuide&&guide[0]){
      const info=guideInfo(v);
      if(allowed+1e-9<target){
        info.limits++;
        info.first??={frame:row.frame,target,allowed,x:v.pos.x,z:v.pos.z};
      }else if(info.first&&!info.resume&&v.speed>2&&Math.hypot(v.pos.x-info.first.x,v.pos.z-info.first.z)>2)
        info.resume={frame:row.frame,speed:v.speed};
    }
    if(row&&enrolled(v)){
      const info=capped.get(v)??{id:fixtures.get(v)?.id??initial.indexOf(v),type:v.type,limited:0,stopping:0,released:0,first:null};
      if(allowed+1e-9<target){
        info.limited++;
        if(allowed===0)info.stopping++;
        info.first??={frame:row.frame,target,allowed,x:v.pos.x,z:v.pos.z,speed:v.speed};
        info.lastLimited=true;
      }else if(info.lastLimited){info.released++;info.lastLimited=false;}
      if(info.first&&!info.resume&&allowed>=target&&v.speed>2&&
        Math.hypot(v.pos.x-info.first.x,v.pos.z-info.first.z)>2)
        info.resume={frame:row.frame,x:v.pos.x,z:v.pos.z,speed:v.speed};
      capped.set(v,info);
    }
    return allowed;
  };
  function wrap(fn,key){
    return function(...args){
      if(row&&measureGuide&&key==='vehicles')ownerBefore=currentOwner();
      const before=rng.state()[0],n=calls.length,result=fn.apply(this,args);
      if(row){
        row[key]=[rng.state()[0]-before,...calls.slice(n)];
        const ownerAfter=measureGuide&&key==='vehicles'?currentOwner():null;
        if(key==='vehicles'&&measureFootprint)for(const v of vehicles){
          const fixture=fixtures.get(v),guarded=enrolled(v);
          const guided=measureGuide&&(ownerBefore?.v===v||ownerAfter?.v===v);
          if(!guarded&&!fixture&&!guided)continue;
          if(guided)guideInfo(v).frames++;
          if(fixture){
            fixture.frames++;
            if(guarded)fixture.guardedFrames++;
          }
          const circles=carCircles(v);
          let nearest=Infinity;
          for(const p of peds){
            if(p.down>0||p.inside||p.inCar||Math.abs(p.pos.x-v.pos.x)>9||Math.abs(p.pos.z-v.pos.z)>9)continue;
            for(const c of circles)nearest=Math.min(nearest,Math.hypot(c.x-p.pos.x,c.z-p.pos.z));
          }
          if(nearest<8){
            const sample={id:vehicleId(v),type:v.type,nearest,speed:Math.abs(v.speed),x:v.pos.x,z:v.pos.z};
            if(guarded||fixture)(row.footprint??=[]).push(sample);
            if(guided)(row.guideFootprint??=[]).push(sample);
          }
        }
      }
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
        const active=currentOwner();
        const owner=active?.v===v?active:measureGuide&&ownerBefore?.v===v?ownerBefore:null;
        return [{...metadata(v,id),...(owner?{owned:true,station:owner.station}:{}),x:v.pos.x,z:v.pos.z,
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
  return {start,markers,initialProtected,
    spawnFixture(id,spawn){
      const before=rng.state(),v=spawn();
      fixtures.set(v,{id,type:v.type,before,after:rng.state(),frames:0,guardedFrames:0});
      return v;
    },
    fixtures:()=>[...fixtures.values()],guide:()=>[...guideFrames.values()],capped:()=>[...capped.values()],mark(frame){
    calls.length=0;row={frame,pre:rng.state()};markers.push(row);
  },finish(){
    row.post=rng.state();
    row.localPeds=hash(peds.filter(local),p=>[p.pos.x,p.pos.z,p.tgt?.x,p.tgt?.z,p.walkPause,p.down]);
    row.localVehicles=hash(vehicles.filter(local),v=>[v.pos.x,v.pos.z,v.heading,v.speed,v.ri,v.wait]);
    row.added=vehicles.length-initial.length;
    row=null;
    ownerBefore=null;
  }};
}

module.exports=observer;
