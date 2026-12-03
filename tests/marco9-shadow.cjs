'use strict';

const assert=require('node:assert/strict'), path=require('node:path'),fs=require('node:fs/promises');

module.exports=async function testMarco9(page,url,artifacts){
  const seedSave='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}', errors=[];
  const browser=page.context().browser();
  async function configure(active){
    active.on('pageerror',e=>errors.push(e.message));
    await active.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await active.addInitScript(save=>{
    let seed=20261203;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    requestAnimationFrame=()=>0;
    localStorage.setItem('bc_gfx','1');
    localStorage.setItem('santaesperanca_save_v1',save);
    },seedSave);
  }
  let initialized=false;
  async function begin(query=''){
    if(initialized){await page.close();page=await browser.newPage({viewport:{width:1280,height:800}});}
    initialized=true;
    await configure(page);
    await page.goto(url+query,{waitUntil:'domcontentloaded',timeout:90000});
    await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
    await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:90000});
    await page.waitForFunction(()=>started&&curMap==='porto',null,{timeout:90000});
    return page.evaluate(()=>{
      player.pos.set(85,groundY(85,-44),-44);player.vel.set(0,0,0);
      paused=false;uiMode=null;TL.t=0;T=0;
      return {actors:vehicles.length,traffic:typeof aiRoute,physics:typeof cityVehiclePhysicsEnabled==='function'&&cityVehiclePhysicsEnabled()};
    });
  }
  async function readAfter(sample){
    return page.evaluate(sample=>{
      const original=vehicles.slice(), oldRoutes=vehicles.map(v=>v.route);
      for(let i=0;i<1200;i++){
        T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);
        if(sample&&i%15===0)Marco9Shadow.note();
      }
      return {state:vehicles.map(v=>[v.type,v.mode,v.pos.x,v.pos.y,v.pos.z,v.heading,v.speed,v.ri]),
        unchangedOwnership:original.every((v,i)=>v===vehicles[i]&&oldRoutes[i]===v.route),
        save:localStorage.getItem('santaesperanca_save_v1'), probe:typeof Marco9Shadow==='undefined'?null:Marco9Shadow.report()};
    },sample);
  }
  const first=await begin();
  assert.equal(first.physics,false);
  assert.equal(await page.evaluate(()=>typeof Marco9Shadow),'undefined');
  assert.equal(await page.evaluate(()=>typeof LaneDriving),'undefined');
  const baseline=await readAfter(false);
  assert.equal(baseline.save,seedSave);
  assert(baseline.unchangedOwnership);

  assert.deepEqual(await begin('?marco9=mercado'),first);
  const box=()=>page.getByLabel('Modo do piloto');
  assert.equal(await box().inputValue(),'off');
  const off=await readAfter(false);
  console.log('Marco 9: campanha padrão e modo desligado concluídos.');
  assert.equal(off.probe.mode,'off');
  assert.equal(off.probe.samples,0);
  assert.deepEqual(off.state,baseline.state);
  assert.equal(await page.evaluate(()=>typeof LaneDriving),'undefined');

  assert.deepEqual(await begin('?marco9=mercado'),first);
  await box().selectOption('a');
  await page.waitForFunction(()=>Marco9Shadow.report().mode==='a');
  const current=await readAfter(true);
  console.log('Marco 9 baseline:',current.probe);
  assert(current.probe.vehicles>0&&current.probe.samples>0);
  assert.equal(current.probe.compared,0);
  assert.deepEqual(current.state,baseline.state);
  assert.equal(await page.evaluate(()=>typeof LaneDriving),'undefined');

  assert.deepEqual(await begin('?marco9=mercado'),first);
  await box().selectOption('b');
  await page.waitForFunction(()=>Marco9Shadow.report().mode==='b',null,{timeout:90000,polling:100});
  const shadow=await readAfter(true);
  console.log('Marco 9 shadow:',shadow.probe);
  assert.deepEqual(shadow.probe.place,{x:84,z:-61});
  assert(shadow.probe.vehicles>0&&shadow.probe.compared>0,JSON.stringify(shadow.probe));
  assert.equal(shadow.probe.compared,
    shadow.probe.refused+shadow.probe.holdMoving+shadow.probe.holdStopped+shadow.probe.proceedStopped+shadow.probe.proceedMoving);
  assert.equal(shadow.save,seedSave);
  assert(shadow.unchangedOwnership);
  assert.deepEqual(shadow.state,baseline.state);
  await page.evaluate(()=>{updateCamera(1/60);tick(0);});
  await page.screenshot({path:path.join(artifacts,'marco9-shadow.png'),timeout:90000});
  await box().selectOption('off');
  assert.equal(await page.evaluate(()=>Marco9Shadow.report().mode),'off');
  assert.equal(await page.evaluate(()=>Marco9Shadow.report().samples),0);
  await fs.writeFile(path.join(artifacts,'marco9-shadow.json'),JSON.stringify({current:current.probe,shadow:shadow.probe},null,2)+'\n');
  assert.deepEqual(errors,[]);
};
