'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function testHandoff(first,url,artifacts){
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}',errors=[];
  const seed=Number(process.env.BSL_QA_SEED??20261203);
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  const ambient=process.argv.includes('--marco9-entrega-ambiente');
  const browser=first.context().browser(),cases=[];
  let page=first;
  for(const map of ['porto','vila','sertao'])for(const weather of [0,2]){
    if(cases.length){await page.close();page=await browser.newPage({viewport:{width:1280,height:800}});}
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(({save,seed})=>{
      let s=seed; Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0; localStorage.setItem('santaesperanca_save_v1',save);
    },{save,seed});
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
    await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
    await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
    for(const name of ['lane-expansion','lane-driving','lane-junction','marco9-return'])
      await page.addScriptTag({url:url+'/js/'+name+'.js'});
    const result=await page.evaluate(({map,weather,ambient})=>{
      setMap(map);setWeather(weather,true);TL.t=0;T=0;paused=false;uiMode=null;
      const original=aiRoute,graph=LaneExpansion.live(map,{alignLegacy:true});
      const locals=vehicles.filter(v=>v.ruaLocal&&regionOf(v.pos.x,v.pos.z)===map&&RUAS_LOOP_STEPS.has(v.route));
      const population=vehicles.length;
      const probes=[];
      let selected=null;
      for(const v of locals){
        if(selected)break;
        const p0=v.pos.clone(),h0=v.heading,s0=v.speed,ri0=v.ri;
        const priority=v.type==='pickup'&&map==='sertao';
        if(map==='sertao'&&!priority)continue;
        const steps=RUAS_LOOP_STEPS.get(v.route);
        for(const step of steps){
          if(selected)break;
          const label=[step.inArc.road.name,step.outArc.road.name];
          // Fixture em ponto já existente, antes da curva; não muda a
          // rota nem retira um bloqueio no teste com trânsito ambiente.
          for(let ri=step.start+2;ri<step.turn-5;ri++){
            const a=v.route[ri-1],b=v.route[ri];
            if(Math.hypot(a.x-b.x,a.z-b.z)<.5)continue;
            v.ri=ri; v.pos.set(a.x,groundY(a.x,a.z),a.z);v.heading=Math.atan2(a.x-b.x,a.z-b.z);v.speed=0;
            const binding=LaneExpansion.binding(graph,v);
            const guide=binding&&LaneDriving.create(v,graph,[binding.entry.id,binding.exit.id],5,true);
            const state=guide&&Marco9Return.bindExisting(v,guide,binding);
            probes.push({label,ri,bound:!!binding,fit:!!guide&&LaneDriving.routeFits(v,guide.points,.85),accepted:!!state});
            if(state){selected={v,state,binding,label};break;}
          }
        }
        if(!selected){v.pos.copy(p0);v.heading=h0;v.speed=s0;v.ri=ri0;}
      }
      if(!selected)return {map,weather,ambient,population,probes,admitted:false};
      const {v,state,binding,label}=selected;
      if(!ambient){
        for(const o of vehicles.slice())if(o!==v)removeVehicle(o);
        for(const p of peds.slice())removePed(p);
      }
      const snapshot=()=>[v.pos.x,v.pos.z,v.heading,v.speed];
      const beginning=snapshot(),originalRoute=v.route,originalIndex=v.ri,saved=localStorage.getItem('santaesperanca_save_v1');
      // As posições negativas não são “corrigidas” para admitir o ator.
      v.heading+=Math.PI;
      const wrongHeading=!Marco9Return.bindExisting(v,LaneDriving.create(v,graph,[binding.entry.id,binding.exit.id],5,true),binding);
      v.heading=beginning[2];
      const prior=[];
      const control=LaneJunction.create(graph,binding.edge.junction);
      const driver=LaneDriving.create(v,graph,[binding.entry.id,binding.exit.id],5,true,control,null,{adaptiveWeather:true,queueOnGuide:true});
      let handed=false,zeroJump=false,owned=false,contacts=0,off=0,staticHit=0,afterFrames=0,maxStep=0,overtake=0;
      aiRoute=function(actor,dt){
        if(actor!==v||handed)return original(actor,dt);
        if(actor===player.car)return original(actor,dt);
        owned=driver.step(dt);
        const at=snapshot();
        if(Marco9Return.commit(v,state,driver.telemetry.station,true)){
          zeroJump=snapshot().every((x,i)=>x===at[i]);
          handed=true;control.unregister(v);
        }
      };
      const dt=1/60;
      try{
        for(let f=0;f<60*48;f++){
          const before=snapshot(),already=handed;
          T+=dt;updateTrafficLights(dt);updateVehicles(dt);
          if(!owned)break;
          maxStep=Math.max(maxStep,Math.hypot(v.pos.x-before[0],v.pos.z-before[1]));
          if(already&&++afterFrames>150)break;
          const a=vLen(v)/2,b=vHalfW(v),fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
          let outside=false;
          for(let i=0;i<=12&&!outside;i++)for(let j=0;j<=6;j++){
            const l=-a+i*a/6,s=-b+j*b/3;
            if(!trafficRoad(v.pos.x+fx*l-fz*s,v.pos.z+fz*l+fx*s)){outside=true;break;}
          }
          if(outside)off++;
          if(vehicles.some(o=>o!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03))contacts++;
          if(carCircles(v).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))staticHit++;
          if(v.route!==originalRoute||(!handed&&v.ri!==originalIndex))overtake++;
          if(f%120===0)prior.push({t:T,station:driver.telemetry.station,reason:driver.telemetry.reason,pose:snapshot()});
        }
      }finally{aiRoute=original;control.unregister(v);}
      return {map,weather,ambient,population,probes,admitted:true,label,type:v.type,size:[vLen(v),2*vHalfW(v)],
        handed,zeroJump,owned,wrongHeading,contacts,off,staticHit,maxStep,afterFrames,overtake,
        sameSave:saved===localStorage.getItem('santaesperanca_save_v1'),
        routeKept:v.route===originalRoute,handoff:state.handoff,prior};
    },{map,weather,ambient});
    cases.push(result);
    console.log(JSON.stringify({map,weather,ambient,admitted:result.admitted,label:result.label,type:result.type,
      off:result.off,contacts:result.contacts,handed:result.handed,probes:result.probes.length}));
  }
  await fs.writeFile(path.join(artifacts,`marco9-entrega-${seed}-${ambient?'ambiente':'dirigido'}.json`),
    JSON.stringify({seed,ambient,cases,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  assert(cases.some(c=>c.admitted),'É preciso testar entregas reais, não só recusas');
  for(const c of cases.filter(c=>c.admitted)){
    assert(c.handed&&c.zeroJump&&c.owned&&c.wrongHeading&&c.routeKept&&c.sameSave,JSON.stringify(c));
    assert(c.contacts+c.off+c.staticHit+c.overtake===0&&c.afterFrames>=120&&c.maxStep<.25,JSON.stringify(c));
  }
};
