'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function train(page,url,artifacts){
  const errors=[];
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}';
  const exact=(name)=>page.getByRole('button',{name,exact:true});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
    r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.addInitScript(save=>{
    let seed=20261204;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    requestAnimationFrame=()=>0;
    localStorage.setItem('santaesperanca_save_v1',save);
  },save);
  await page.goto(url+'/?mode=laboratory&cenario=linha230',{waitUntil:'domcontentloaded',timeout:80000});
  await page.waitForFunction(()=>typeof Line230Training!=='undefined'&&started&&Line230Training.report().target,
    null,{timeout:60000,polling:100});
  const status=()=>page.evaluate(()=>Line230Training.report());
  const advance=(n)=>page.evaluate(n=>{for(let i=0;i<n;i++)Line230Training.step(1/30);},n);
  const ready=await status();
  assert.equal(ready.kind,'hill');
  assert.equal(ready.clock,0);
  assert.equal(ready.playing,false);
  assert.equal(await page.evaluate(()=>readSave()),null);
  assert.equal(await page.evaluate(()=>typeof Marco9Pilot),'undefined');
  assert(await page.evaluate(()=>typeof Marco9Campaign==='undefined'&&!Marco9Ambient.defaultMode));
  await exact('Iniciar').click();
  await advance(90);
  await exact('Pausar').click();
  const paused=await status();
  await advance(150);
  assert.deepEqual(await status(),paused);
  assert(paused.clock>2.99);
  await exact('Retomar').click();
  const atStop=await page.evaluate(()=>{
    for(let f=0;f<30*390;f++){
      const s=Line230Training.report();
      if(s.arrived||s.failed)break;
      Line230Training.step(1/30);
    }
    return Line230Training.report();
  });
  assert(atStop.arrived&&!atStop.departed&&!atStop.failed,JSON.stringify(atStop));
  // Observation refreshes on a 0.1 s sampling cadence. Advance up to 0.2s
  // while still in dwell rather than waiting on a frozen RAF.
  const boardReady=await page.evaluate(()=>{
    const btn=document.getElementById('line230Passenger');
    for(let f=0;f<6&&btn.disabled;f++)Line230Training.step(1/30);
    return {enabled:!btn.disabled,status:Line230Training.report()};
  });
  assert(boardReady.enabled&&boardReady.status.arrived&&!boardReady.status.departed,JSON.stringify(boardReady));
  await exact('Embarcar no ponto').click();
  assert((await status()).passenger);
  await exact('Descer no ponto').click();
  assert.equal((await status()).passenger,false);
  const finish=await page.evaluate(()=>{
    for(let f=0;f<30*390;f++){
      const s=Line230Training.report();
      if(s.finished||s.failed)break;
      Line230Training.step(1/30);
    }
    return Line230Training.report();
  });
  console.log(JSON.stringify({atStop,finish}));
  assert(finish.departed&&(finish.finished||finish.failed&&finish.failureReason),JSON.stringify(finish));
  await page.getByLabel('Trecho',{exact:true}).selectOption('av');
  await page.locator('#line230Panel').getByLabel('Pista molhada',{exact:true}).check();
  await exact('Preparar / reiniciar').click();
  await page.waitForURL(u=>u.searchParams.get('trecho')==='av'&&u.searchParams.get('piso')==='molhado',{timeout:30000});
  await page.waitForFunction(()=>typeof Line230Training!=='undefined'&&started&&Line230Training.report().kind==='av',
    null,{timeout:60000,polling:100});
  const wetReady=await status();
  assert(wetReady.rainy&&wetReady.clock===0&&!wetReady.playing);
  assert.equal(await page.evaluate(()=>wet),.65);
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),save);
  assert.deepEqual(errors,[]);
  await fs.writeFile(path.join(artifacts,'marco9-linha230-treino.json'),JSON.stringify({paused,atStop,boardReady,finish,wetReady,errors},null,2)+'\n');
};
