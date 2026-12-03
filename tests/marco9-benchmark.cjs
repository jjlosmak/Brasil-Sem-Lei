'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function benchmark(page,url,artifacts,rendered=false) {
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', r=>
    r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}';
  await page.addInitScript(({save,rendered})=>{
    let seed=20261203;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    localStorage.setItem('santaesperanca_save_v1',save);
    localStorage.setItem('bc_gfx','1');
    if(!rendered || !new URLSearchParams(location.search).has('cenario')) requestAnimationFrame=()=>0;
  },{save,rendered});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
  await page.getByRole('button',{name:'LABORATÓRIO DE TRÂNSITO',exact:true}).click({timeout:80000});
  await page.waitForFunction(()=>typeof LaneDriving!=='undefined'&&started&&player.car,null,{timeout:80000,polling:100});
  const scenario=page.getByLabel('Cenário');
  await scenario.selectOption({label:'Marco 9 · Preferência e fila'});
  const button=page.getByRole('button',{name:'Comparar A/B',exact:true});
  const report=()=>page.evaluate(()=>CityTrafficLab.workshopBenchmarkReport());
  const step=n=>page.evaluate(n=>{for(let i=0;i<n;i++)CityTrafficLab.advance(1/60);},n);
  async function run(order) {
    await button.click();
    assert(await scenario.isDisabled());
    if (rendered) await page.waitForFunction(()=>CityTrafficLab.workshopBenchmarkReport().results.length===2,
      null,{timeout:190000,polling:250});
    else await step(4320);
    const done=await report();
    assert.equal(done.mode,null);
    assert.deepEqual(done.results.map(r=>r.mode),order);
    assert(await scenario.isEnabled());
    for(const r of done.results) {
      assert.equal(r.simSteps,2160);
      assert.equal(r.samples,2040);
      assert(r.meanStep>0 && r.p95Step>0);
      assert.equal(r.width,1280);
      assert.equal(r.height,800);
      if(rendered) assert(r.frames>150 && r.fps>0 && r.frameP95>0,JSON.stringify(r));
      else assert.equal(r.fps,null);
    }
    const pilot=done.results.find(r=>r.mode==='B');
    assert.equal(pilot.finished,3,JSON.stringify(pilot));
    assert.equal(pilot.contacts+pilot.outside+pilot.refused,0);
    assert.match(await page.locator('#cityTrafficABResult').textContent(),/ms\/passo/);
    return done.results;
  }
  const first=await run(['A','B']);
  console.log('Marco 9 A → B',JSON.stringify(first));
  const second=rendered?null:await run(['B','A']);
  if(second) {
    console.log('Marco 9 B → A',JSON.stringify(second));
    await button.click();
    await step(90);
    await page.getByRole('button',{name:'Cancelar comparação',exact:true}).click();
    assert.deepEqual(await report(),{mode:null,step:null,results:[]});
    assert(await scenario.isEnabled());
    assert.match(await page.locator('#cityTrafficABResult').textContent(),/cancelada/);
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),save);
  assert.deepEqual(errors,[]);
  await fs.writeFile(path.join(artifacts,rendered?'marco9-frames.json':'marco9-cost.json'),JSON.stringify({first,second},null,2)+'\n');
  if(rendered) await page.screenshot({path:path.join(artifacts,'marco9-frames.png'),timeout:80000});
};
