'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function pilot(firstPage,url,artifacts) {
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}', errors=[];
  const market=process.argv.includes('--marco9-market');
  const query=market?'?marco9=piloto&curva=mercado':'?marco9=piloto';
  const playerPos=market?{x:136,z:-42}:{x:85,z:-44};
  const blockedPos=market?{x:137.8,z:-38.5}:{x:81.8,z:-48.5};
  const oppositePos=market?{x:142.2,z:-42}:{x:86.2,z:-52};
  const browser=firstPage.context().browser();
  let page=firstPage, initialized=false;
  async function boot(query='') {
    if(initialized){await page.close(); page=await browser.newPage({viewport:{width:1280,height:800}});}
    initialized=true;
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(save=>{
      let seed=20261203;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;
      localStorage.setItem('bc_gfx','1');
      localStorage.setItem('santaesperanca_save_v1',save);
    },save);
    await page.goto(url+query,{waitUntil:'domcontentloaded',timeout:80000});
    await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
    await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
    await page.waitForFunction(()=>typeof started!=='undefined'&&started&&curMap==='porto',null,{timeout:80000,polling:100});
    await page.evaluate(({x,z})=>{
      player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);
      paused=false;uiMode=null;TL.t=0;T=0;
    },playerPos);
  }
  const simple=()=>page.evaluate(()=>{
    const old=vehicles.slice(), routes=vehicles.map(v=>v.route);
    for(let i=0;i<1200;i++){T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);}
    return {vehicles:vehicles.map(v=>[v.type,v.mode,v.pos.x,v.pos.y,v.pos.z,v.heading,v.speed,v.ri]),
      untouched:old.every((v,i)=>vehicles[i]===v&&routes[i]===v.route),save:localStorage.getItem('santaesperanca_save_v1')};
  });
  await boot();
  assert.equal(await page.evaluate(()=>typeof Marco9Pilot),'undefined');
  const ordinary=await simple();
  await boot(query);
  assert(await page.getByRole('button',{name:'Ativar piloto',exact:true}).isVisible());
  assert.equal(await page.locator('#marco9Pilot strong').textContent(),
    'Marco 9 · '+(market?'Curva do Mercado':'Curva das Oficinas'));
  assert.equal(await page.evaluate(()=>typeof LaneDriving),'undefined');
  const disabled=await simple();
  assert.deepEqual(disabled,ordinary);
  assert.equal(disabled.save,save);
  assert(disabled.untouched);
  console.log('Campanha padrão e piloto desligado: estado e save idênticos.');

  async function arm() {
    await boot(query);
    await page.getByRole('button',{name:'Ativar piloto',exact:true}).click();
    await page.waitForFunction(()=>Marco9Pilot.report().mode==='armed',null,{timeout:80000,polling:100});
  }
  await arm();
  const run=async checkpoint=>page.evaluate(checkpoint=>{
    const initial=vehicles.slice(),routes=vehicles.map(v=>v.route), trace=[];
    let target=null, maxDisplacement=0, maxYaw=0, contacts=0, outside=0, entered=false;
    for(let i=0;i<60*60;i++){
      const old=target&&{x:target.pos.x,z:target.pos.z,h:target.heading};
      T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);
      const r=Marco9Pilot.report();
      if(r.owner && !target){
        target=vehicles.find(v=>v.ruaLocal&&v.type==='popular'&&
          Math.abs(v.pos.x-r.owner.x)<1e-6&&Math.abs(v.pos.z-r.owner.z)<1e-6);
        if (!target) throw Error('Carro piloto não identificado na frota original');
        trace.push({event:'acquired',time:T,routeLength:target.route.length,index:target.ri,position:r.owner});
      }
      if(target && old && (r.owner||r.returned)){
        maxDisplacement=Math.max(maxDisplacement,Math.hypot(target.pos.x-old.x,target.pos.z-old.z));
        maxYaw=Math.max(maxYaw,Math.abs(wrapAng(target.heading-old.h)));
        if(trafficOffRoad(target,target.pos.x,target.pos.z,target.heading))outside++;
        if(vehicles.some(v=>v!==target&&trafficOverlap(target,target.pos.x,target.pos.z,target.heading,v)>.03))contacts++;
      }
      if(r.owner?.station>r.owner?.entry)entered=true;
      if(checkpoint==='in-crossing'&&entered || checkpoint==='before'&&r.owner ||
        checkpoint==='return'&&r.returned)break;
    }
    const state=Marco9Pilot.report();
    return {state,trace,maxDisplacement,maxYaw,contacts,outside,entered,
      untouched:initial.every((v,i)=>vehicles[i]===v&&v.route===routes[i]),
      save:localStorage.getItem('santaesperanca_save_v1')};
  },checkpoint);

  const completed=await run('return');
  console.log('Marco 9 piloto real:',JSON.stringify(completed));
  assert.equal(completed.state.acquired,1,JSON.stringify(completed));
  assert.equal(completed.trace[0].routeLength,market?66:74);
  assert(market?completed.state.last.x>130:completed.state.last.x<90);
  assert.equal(completed.state.returned,1,JSON.stringify(completed));
  assert(completed.entered&&completed.untouched && completed.state.last.to>completed.state.last.from);
  assert.equal(completed.save,save);
  assert.equal(completed.contacts+completed.outside,0);
  assert(completed.maxDisplacement<.18&&completed.maxYaw<.04,JSON.stringify(completed));

  await arm();
  const early=await run('before');
  assert(early.state.owner && !early.entered,JSON.stringify(early));
  await page.getByRole('button',{name:'Desligar piloto',exact:true}).click();
  const cancelled=await page.evaluate(()=>{
    for(let i=0;i<30;i++){T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);}
    return Marco9Pilot.report();
  });
  assert.equal(cancelled.mode,'off',JSON.stringify(cancelled));
  assert.equal(cancelled.withdrawn,1);
  assert.equal(cancelled.returned,0);

  await arm();
  const crossing=await run('in-crossing');
  assert(crossing.entered&&crossing.state.owner,JSON.stringify(crossing));
  await page.getByRole('button',{name:'Desligar piloto',exact:true}).click();
  assert.equal(await page.evaluate(()=>Marco9Pilot.report().mode),'draining');
  const drained=await run('return');
  assert.equal(drained.state.mode,'off',JSON.stringify(drained));
  assert.equal(drained.state.acquired,1);
  assert.equal(drained.state.returned,1);
  assert.equal(drained.state.withdrawn,0);
  assert.equal(drained.contacts+drained.outside,0);
  assert(drained.untouched);
  assert.equal(drained.save,save);
  if(!process.argv.includes('--marco9-stall-only')) {
  await arm();
  const blocked=await page.evaluate(pos=>{
    const blocker=spawnVehicle({...pos,heading:Math.PI,type:'popular',mode:'parked',fixed:true});
    blocker.driver=false;
    let blockedBeforeEntry=true;
    for(let i=0;i<60*11;i++){
      T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);
      const owner=Marco9Pilot.report().owner;
      if(owner&&owner.station+1.86>=owner.entry) blockedBeforeEntry=false;
    }
    const wait=Marco9Pilot.report();
    removeVehicle(blocker);
    return {wait,blockedBeforeEntry};
  },blockedPos);
  console.log('Marco 9 saída ocupada:',JSON.stringify(blocked));
  assert(blocked.wait.owner && blocked.wait.exitWaits>0 && blocked.blockedBeforeEntry,JSON.stringify(blocked));
  assert.equal(blocked.wait.returned,0);
  const cleared=await run('return');
  assert.equal(cleared.state.returned,1);
  assert.equal(cleared.contacts+cleared.outside,0);
  assert(cleared.untouched);
  assert.equal(cleared.save,save);
  }
  await arm();
  const opposite = await page.evaluate(pos=>{
    const obstacle=spawnVehicle({...pos,heading:0,type:'pickup',mode:'parked',fixed:true});
    obstacle.driver=true;
    for(let i=0;i<60*26;i++){
      T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);
      if(Marco9Pilot.report().returned)break;
    }
    const result=Marco9Pilot.report();
    removeVehicle(obstacle);
    return result;
  },oppositePos);
  console.log('Marco 9 carro parado na faixa oposta:',JSON.stringify(opposite));
  assert.equal(opposite.acquired,1);
  assert.equal(opposite.returned,1,JSON.stringify(opposite));
  await arm();
  const prolonged=await page.evaluate(pos=>{
    const obstacle=spawnVehicle({...pos,heading:Math.PI,type:'popular',mode:'parked',fixed:true});
    obstacle.driver=false;
    const routes=vehicles.map(v=>[v,v.route]);
    let before=null, after=null, maximumStep=0, exitWaitingText='', stayedBeforeEntry=true;
    for(let i=0;i<60*34;i++){
      const prev=Marco9Pilot.report();
      T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);
      const next=Marco9Pilot.report();
      if(next.owner?.reason==='exitStops' && next.owner.speed<.3)
        exitWaitingText=document.querySelector('#marco9Pilot p').textContent;
      if(next.owner && next.owner.station+1.86>=next.owner.entry) stayedBeforeEntry=false;
      if(prev.owner && next.owner)maximumStep=Math.max(maximumStep,Math.hypot(prev.owner.x-next.owner.x,prev.owner.z-next.owner.z));
      if(prev.owner&&!next.owner){
        before=prev.owner;
        const actor=vehicles.find(v=>v.ruaLocal&&v.type==='popular'&&Math.hypot(v.pos.x-before.x,v.pos.z-before.z)<.5);
        after=actor&&{dx:Math.hypot(actor.pos.x-before.x,actor.pos.z-before.z),target:actor.route[actor.ri],x:actor.pos.x};
        break;
      }
    }
    const state=Marco9Pilot.report();
    const same=routes.every(([v,route])=>vehicles.includes(v)&&v.route===route);
    const saveSame=localStorage.getItem('santaesperanca_save_v1');
    removeVehicle(obstacle);
    return {state,before,after,maximumStep,exitWaitingText,stayedBeforeEntry,same,saveSame};
  },blockedPos);
  console.log('Marco 9 bloqueio prolongado:',JSON.stringify(prolonged));
  assert.equal(prolonged.state.mode,'off',JSON.stringify(prolonged));
  assert.equal(prolonged.state.timeouts,1);
  assert.equal(prolonged.state.returned,0);
  assert(prolonged.stayedBeforeEntry && prolonged.before.station+1.86<prolonged.before.entry && prolonged.after.dx<.18 &&
    prolonged.after.target.x>prolonged.after.x && prolonged.maximumStep<.18 && prolonged.same,JSON.stringify(prolonged));
  // A preferência pode ocorrer na mesma janela que o bloqueio de saída.
  // Confirme que a causa real apareceu, não que foi a última mensagem.
  assert.match(prolonged.exitWaitingText,/saída ocupada/i);
  assert.equal(prolonged.saveSame,save);
  assert.deepEqual(errors,[]);
  const artifact=market?'marco9-mercado':'marco9-pilot';
  await page.evaluate(()=>{updateCamera(1/60);tick(0);});
  await page.screenshot({path:path.join(artifacts,artifact+'.png'),timeout:80000});
  await fs.writeFile(path.join(artifacts,artifact+'.json'),JSON.stringify({completed,cancelled,drained,opposite,prolonged},null,2)+'\n');
};
