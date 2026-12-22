'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');

module.exports=async function testCityPlayerControls(page,url,artifacts){
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
    r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.addInitScript(()=>{
    let seed=20261203;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    localStorage.setItem('santaesperanca_save_v1','{"story":17,"money":1234}');
    localStorage.setItem('bc_gfx','1');
    if(!new URLSearchParams(location.search).has('cenario'))requestAnimationFrame=()=>0;
  });
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
  const launch=page.getByRole('button',{name:'LABORATÓRIO DE TRÂNSITO',exact:true});
  await launch.click({timeout:80000});
  const toDriver=page.getByRole('button',{name:'Câmera do jogador',exact:true});
  await page.waitForFunction(()=>typeof CityTrafficLab!=='undefined'&&started&&!!player.car,null,{timeout:80000});
  assert(await page.evaluate(()=>typeof Marco9Campaign==='undefined'&&!Marco9Ambient.defaultMode));
  const box=page.getByRole('group',{name:'Câmera do jogador · direção'});
  const physics=box.getByLabel('Física do carro verde');
  const population=box.getByRole('checkbox',{name:'Popular a cidade com tráfego'});
  const status=box.locator('#cityTrafficDriverStatus');
  const report=()=>page.evaluate(()=>CityTrafficLab.populationReport());
  const advance=frames=>page.evaluate(frames=>{
    for(let i=0;i<frames;i++)CityTrafficLab.advance(1/60);
    CityTrafficLab.updateMetrics();
  },frames);
  assert(!await population.isVisible());
  await toDriver.click();
  assert(await population.isVisible());
  assert(await physics.isVisible());
  assert.equal(await status.textContent(),'Física ativa: Atual');
  assert.equal(await box.getAttribute('data-driving'),'true');
  await page.evaluate(()=>{window.testGreenCar=player.car;});
  const before=await report();
  await population.check();
  assert(await page.evaluate(()=>player.car===window.testGreenCar));
  const moving=new Set();
  for(let i=0;i<7;i++){
    await advance(950);
    for(const a of (await report()).actors)if(Math.abs(a.speed)>1)moving.add(a.direction);
  }
  const flow=await report();
  console.log('player flow:',JSON.stringify({directions:[...moving],...flow}));
  assert(flow.enabled && flow.clock>before.clock && flow.peak<=flow.limit && flow.active>=4,JSON.stringify(flow));
  assert.deepEqual([...moving].sort(),['Leste','Norte','Oeste','Sul']);
  assert(flow.completed>=8 && flow.rejected===0 && flow.outside===0 && flow.contacts===0,JSON.stringify(flow));
  await physics.selectOption('experimental');
  assert.equal(await status.textContent(),'Física ativa: Experimental');
  const entry=await page.evaluate(()=>({x:player.car.pos.x,z:player.car.pos.z}));
  await page.keyboard.down('w');
  try{await advance(65);}finally{await page.keyboard.up('w');}
  const result=await page.evaluate(p=>({
    experimental:!!player.car.physicsV2, distance:Math.hypot(player.car.pos.x-p.x,player.car.pos.z-p.z),
    same:player.car===window.testGreenCar,
    npcUsesV2:vehicles.some(v=>v!==player.car&&v.physicsV2),
  }),entry);
  assert(result.experimental&&result.distance>1&&result.same&&!result.npcUsesV2,JSON.stringify(result));
  const stillMoving=await report();
  assert(stillMoving.clock>flow.clock && stillMoving.enabled && stillMoving.actors.some(a=>flow.actors.some(b=>a.id===b.id)),JSON.stringify(stillMoving));
  await physics.selectOption('current');
  assert.equal(await status.textContent(),'Física ativa: Atual');
  assert(await page.evaluate(()=>!player.car.physicsV2&&!cityVehiclePhysicsEnabled()));
  assert((await report()).enabled);
  await page.screenshot({path:path.join(artifacts,'city-player-controls.png'),timeout:60000});
  await population.uncheck();
  const disabled=await report();
  assert(!disabled.enabled&&disabled.active===0&&disabled.clock>=stillMoving.clock);
  assert(await page.evaluate(()=>player.car===window.testGreenCar));
  await page.evaluate(()=>saveGame(true));
  await page.getByRole('button',{name:'Voltar ao menu'}).click();
  await launch.waitFor({timeout:80000});
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),'{"story":17,"money":1234}');
  assert.deepEqual(errors,[]);
};
