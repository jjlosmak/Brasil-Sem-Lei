'use strict';
// Tests automatic URL through real menu clicks, original travel and interior functions.
// Uses deterministic 1/60 traffic ticks; not FPS or hardware validation.
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async function world(first,url,artifacts){
 const browser=first.context().browser(),key='santaesperanca_save_v1',seed=20261207,results=[];
 const browserErrors=[];
 for(const scenario of ['porto-car-0','porto-car-2']){
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   const map=scenario.startsWith('vila')?'vila':scenario.startsWith('sertao')?'sertao':'porto';
   const save=JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map});
   await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
   await page.addInitScript(({seed,key,save,newGame})=>{
    let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    if(!newGame)localStorage.setItem(key,save);
    window.qaRaf=[];requestAnimationFrame=f=>(window.qaRaf.push(f),window.qaRaf.length);
   },{seed,key,save,newGame:scenario==='novo'});
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
   await page.waitForFunction(()=>typeof Marco9Campaign!=='undefined'&&qaRaf.some(f=>f.name==='autoStart')&&document.querySelector('#btnNew').onclick!==null);
   const menu=await page.evaluate(()=>({started,wanted:Marco9Campaign.report().wanted,auto:Marco9Campaign.report().autoMode,panel:!!document.querySelector('#marco9Campaign'),launch:!!document.querySelector('#marco9LaunchMode')}));
   assert.deepEqual(menu,{started:false,wanted:false,auto:true,panel:false,launch:false});
   await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{}});
   await page.locator(scenario==='novo'?'#btnNew':'#btnCont').click();
   // Invoke the actual scheduled callback once, keeping the simulation deterministic.
   await page.evaluate(()=>{window.qaAuto=qaRaf.find(f=>f.name==='autoStart');qaAuto();});
   if(map==='porto')await page.waitForFunction(()=>Marco9Campaign.report().wanted,null,{polling:50,timeout:12000});
   const row=await page.evaluate(async({scenario,map,seed,key})=>{
    const r=()=>Marco9Campaign.report(),s0=localStorage.getItem(key),m0=money,st0=story;
    const vList=vehicles.slice(),rList=vList.map(v=>v.route);
    const s=(ok,msg)=>{if(!ok)throw Error(msg);};
    const report=()=>{const x=r();return {map:curMap,indoor,wanted:x.wanted,acquired:x.acquired,returned:x.returned,withdrawn:x.withdrawn,released:x.released,owner:x.owner?{type:x.owner.v.type,region:regionOf(x.owner.v.pos.x,x.owner.v.pos.z),station:x.owner.station,entry:x.owner.entry,exit:x.owner.exit}:null,last:x.last}};
    const tick=()=>{const dt=1/60;T+=dt;updateTrafficLights(dt);updateVehicles(dt);};
    const start=report();
    s(curMap===map&&started&&!paused,'wrong initial game state');
    if(scenario==='novo'){
      const initial={story,money,uiMode,pos:player.pos.toArray(),rodov:MAPS.porto.rodov};
      // Advance actual opening story logic through the initial trigger, not the whole campaign.
      for(let i=0;i<240;i++){const dt=1/60;T+=dt;updateStory(dt);updateMission(dt);updateDialog(dt);if(uiMode==='cutscene')updateCutscene(dt);}
      return {start,initial,storyAfter:story,mission:mission?.def.key??null,uiModeAfter:uiMode,stored:localStorage.getItem(key),errors:[]};
    }
    let z=seed;Math.random=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);T=0;TL.t=0;setWeather(scenario.endsWith('-2')?2:0,true);
    const look=()=>r().owner;
    const committed=()=>{const o=look();return o&&o.station>o.entry+.75&&o.station<o.exit-.5;};
    function waitOwner(max=10000){for(let i=0;i<max;i++){tick();if(committed())return i+1;}return 0;}
    async function waitUntil(fn){const end=performance.now()+5500;while(!fn()){if(performance.now()>end)throw Error('transition timeout');await new Promise(a=>setTimeout(a,20));}}
    const snapshots=[];
    function auditNoNew(n,expected){const a=r().acquired;for(let i=0;i<n;i++){tick();const o=r().owner;s(!o||regionOf(o.v.pos.x,o.v.pos.z)==='porto','foreign guide');s(r().acquired===a,'new guide outside scope');}s(curMap===expected,'map changed unexpectedly');snapshots.push(report());}
    let car=null;const carChecks=[];
    async function travel(to){
      const t=TRAVEL.find(t=>t.map===curMap&&t.car);s(t,'actual highway point missing');
      if(!car){car=spawnVehicle({x:t.x,z:t.z,heading:Math.PI,type:'popular',mode:'parked',fixed:true});player.pos.copy(car.pos);enterCar(car);}
      car.pos.set(t.x,groundY(t.x,t.z),t.z);player.pos.copy(car.pos);car.speed=0;
      s(player.car===car&&car.mode==='player','player control lost');s(travelInteraction()?.label.includes('rodovia'),'actual highway interaction missing');
      travelTo(to,true);await waitUntil(()=>curMap===to&&!uiMode);const p=MAPS[to].arriveCar;
      s(player.car===car&&car.mode==='player'&&!car.autopilot&&car.speed===0&&Math.hypot(car.pos.x-p.x,car.pos.z-p.z)<.01&&Math.hypot(player.pos.x-p.x,player.pos.z-p.z)<.01&&Math.abs(wrapAng(car.heading-p.h))<.001,'car arrival mismatch');
      carChecks.push({map:to,carSame:true,position:[car.pos.x,car.pos.z],heading:car.heading,mode:car.mode});snapshots.push(report());
    }
    if(map!=='porto'){
      s(!start.wanted,'activated outside Porto');auditNoNew(600,map);await travel('porto');qaAuto();await waitUntil(()=>r().wanted);s(r().autoMode,'not automatically activated after travel');
      const frames=waitOwner();s(frames>0,'no natural owner after delayed arming');return {start,snapshots,frames,final:report(),saveUnchanged:s0===localStorage.getItem(key),stateUnchanged:m0===money&&st0===story};
    }
    const frames=waitOwner();s(frames>0,'no natural owner');const v=look().v,route=v.route,startOwner=report();let off=0,solid=0,contacts=0,steps=0,maxStep=0,legacy=0;const old=driveTraffic;
    driveTraffic=function(a,...args){if(a===v&&look()?.v===v)legacy++;return old.call(this,a,...args);};
    let origin;
    try{
      if(scenario.includes('interior')){
       const p=SHOPS_AT.market;s(p&&INTERIORS.market,'market missing');player.pos.set(p.x,groundY(p.x,p.z),p.z);
       s(getInteraction()?.label.includes('Entrar'),'actual interior interaction missing');
       getInteraction().fn();await waitUntil(()=>indoor==='market'&&!uiMode);
       const spawn=INTERIORS.market.spawn;s(Math.hypot(player.pos.x-spawn.x,player.pos.z-spawn.z)<.01,'interior position');
      }else await travel('vila');
      origin=report();s(origin.owner?.region==='porto','lost guide mid-turn');
      for(let i=0;i<1800&&look()?.v===v;i++){
       const p=v.pos.clone();tick();steps++;maxStep=Math.max(maxStep,v.pos.distanceTo(p));
       if(trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))off++;
       if(carCircles(v).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))solid++;
       if(vehicles.some(o=>o!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03))contacts++;
      }
    }finally{driveTraffic=old;}
    const completion=report();
    s(completion.returned===startOwner.returned+1&&completion.released===startOwner.released&&!completion.owner&&completion.last.noJump&&completion.last.sameRoute,'ownership not safely returned '+JSON.stringify(completion));
    s(v.route===route&&vList.every((v,i)=>vehicles.includes(v)&&v.route===rList[i]),'actors/route changed');
    s(!off&&!solid&&!contacts&&!legacy,'unsafe guide frames '+JSON.stringify({off,solid,contacts,legacy,maxStep}));
    if(scenario.includes('interior')){
      auditNoNew(600,'porto');const R=INTERIORS.market;player.pos.set(R.exit.x,groundY(R.exit.x,R.exit.z),R.exit.z);s(interiorInteraction()?.label.includes('Sair'),'real exit missing');interiorInteraction().fn();await waitUntil(()=>!indoor&&!uiMode);
      const p=SHOPS_AT.market;s(Math.hypot(player.pos.x-p.x,player.pos.z-p.z)<.01,'exit pose');
     }else{auditNoNew(600,'vila');await travel('sertao');auditNoNew(600,'sertao');await travel('porto');}
     const count=r().acquired;let reentry=0;for(let i=0;i<12000;i++){tick();if(r().acquired>count&&look()&&regionOf(look().v.pos.x,look().v.pos.z)==='porto'){reentry=i+1;break;}}
     s(reentry>0,'no reacquisition after reentry');s(s0===localStorage.getItem(key)&&money===m0&&story===st0,'save/story/money unexpectedly changed');
     return {start,startOwner,origin,completion,snapshots,carChecks,steps,off,solid,contacts,legacy,maxStep,reentry,final:report(),saveUnchanged:true,stateUnchanged:true};
   },{scenario,map,seed,key});
   results.push({scenario,...row,errors});await fs.writeFile(path.join(artifacts,'default-car-travel-partial.json'),JSON.stringify(results,null,2));
   assert.deepEqual(errors,[]);
   if(scenario==='novo'){assert.equal(row.initial.story,0);assert(row.mission||row.uiModeAfter||row.storyAfter>0,'no opening trigger');}
   else assert(row.saveUnchanged&&row.stateUnchanged);
   console.log(JSON.stringify({scenario,...row}));
  }catch(e){browserErrors.push({scenario,error:String(e),errors});console.error(scenario,String(e));}
  finally{await page.close();}
 }
 await fs.writeFile(path.join(artifacts,'default-car-travel.json'),JSON.stringify({seed,results,browserErrors},null,2));
 assert.deepEqual(browserErrors,[]);assert.equal(results.length,2);
};
