'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneLoad(page,url,artifacts) {
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.requestAnimationFrame=()=>0;
    let seed=20261201;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    localStorage.setItem('bc_gfx','1');
  });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>
    route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  const baseline=process.env.TRAFFIC_BENCHMARK_BASELINE;
  let useBaseline=false;
  if (baseline) {
    const source=await fs.readFile(baseline,'utf8');
    await page.route('**/js/lane-junction.js*',route=> useBaseline ?
      route.fulfill({body:source,contentType:'text/javascript'}) : route.continue());
  }
  const run=async reference=>{
    useBaseline=reference;
    await page.goto(url+'/?mode=laboratory&cenario=transito',{waitUntil:'domcontentloaded',timeout:95000});
    const scenario=page.getByLabel('Cenário');
    await page.waitForFunction(()=>started && player.car && typeof LaneJunction==='object',null,{timeout:80000,polling:100});
    await scenario.selectOption('load');
    const count=page.getByLabel('Veículos no ensaio'),wet=page.getByLabel('Pista molhada');
    const output={};
    for(const [size,damp] of (process.env.TRAFFIC_FAST_PROBE ? [[6,false]] : [[6,false],[12,false],[12,true],[24,false]])){
      await count.selectOption(String(size)); await wet.setChecked(damp);
      await page.getByRole('button',{name:'Reiniciar',exact:true}).click();
      const result=await page.evaluate(size=>{
        for(let i=0;i<60*310;i++){
          CityTrafficLab.advance(1/60);
          if(i%60===0&&CityTrafficLab.loadReport().finished===size)break;
        }
        CityTrafficLab.updateMetrics();
        return CityTrafficLab.loadReport(true);
      },size);
      output[size+(damp?'-molhado':'-seco')]=result;
    }
    return output;
  };
  const comparison={optimized:await run(false)};
  if (baseline) comparison.reference=await run(true);
  console.log(JSON.stringify(comparison,null,2));
  await fs.writeFile(path.join(artifacts,'lane-load.json'),JSON.stringify(comparison,null,2)+'\n');
  assert.deepEqual(errors,[]);
  for(const [name,m] of Object.entries(comparison.optimized)){
    assert.equal(m.finished,m.scheduled,name+' fila não concluída');
    assert.equal(m.outside+m.contacts+m.rejected,0,name+' pista, contato ou rota');
    assert(m.peak >= 2 && m.samples>100 && Number.isFinite(m.p95),name+' telemetria');
    if (baseline) {
      const r=comparison.reference[name];
      for(const field of ['finished','peak','outside','contacts','rejected']) assert.equal(m[field],r[field],name+': '+field);
    }
  }
};
