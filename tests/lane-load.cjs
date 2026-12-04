'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneLoad(page,url,artifacts) {
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const frameProbe=process.argv.includes('--lane-frame');
  await page.addInitScript(frameProbe=>{
    if (!frameProbe) window.requestAnimationFrame=()=>0;
    let seed=20261201;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    localStorage.setItem('bc_gfx','1');
  },frameProbe);
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>
    route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  const endurance=process.argv.includes('--lane-endurance');
  const cityEndurance=process.argv.includes('--lane-city-endurance');
  const corridor=endurance||process.argv.includes('--lane-corridor');
  const baseline=process.env.TRAFFIC_BENCHMARK_BASELINE;
  const cdp=endurance || cityEndurance ? await page.context().newCDPSession(page) : null;
  const memory=async()=>{
    await cdp.send('HeapProfiler.collectGarbage');
    const {usedSize,totalSize}=await cdp.send('Runtime.getHeapUsage');
    const {documents,nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters');
    return {usedSize,totalSize,documents,nodes,jsEventListeners};
  };
  if (cityEndurance) {
    await page.goto(url+'/?mode=laboratory&cenario=transito&entrada=cidade',
      {waitUntil:'domcontentloaded',timeout:95000});
    await page.waitForFunction(()=>started&&player.car&&$('cityTrafficScenario').value==='citysim',
      null,{timeout:80000,polling:100});
    const windows=[];
    // Mesma sessão e mesma frota contínua; não reinicia nem troca de região.
    for(let window=0;window<6;window++){
      const report=await page.evaluate(()=>{
        for(let i=0;i<3600;i++) CityTrafficLab.advance(1/60);
        return {...CityTrafficLab.visualReport(),worldVehicles:vehicles.length,worldPedestrians:peds.length};
      });
      report.retainedAfterGC=await memory();
      windows.push(report);
      console.log('cidade',window+1,JSON.stringify(report));
    }
    await cdp.detach();
    await fs.writeFile(path.join(artifacts,'lane-city-endurance.json'),JSON.stringify({windows,errors},null,2)+'\n');
    assert.deepEqual(errors,[]);
    const middle=windows[2],end=windows.at(-1);
    assert.equal(end.zones.length,3);
    assert.equal(end.passages.length,6);
    assert(end.passages.every((n,i)=>n>middle.passages[i]),'As seis junções devem continuar escoando');
    assert(end.zones.every((z,i)=>z.finished>middle.zones[i].finished &&
      Object.keys(z.completedByType).length>=3),'As três zonas devem seguir com frota mista');
    assert(end.cityPeak>=6&&end.cityPeak<=9);
    assert.equal(end.contacts+end.outside+end.rejected+end.waiting,0,
      'Sem contato, saída, recusa ou travamento ativo no fim');
    return;
  }
  let useBaseline=false;
  if (baseline) {
    const source=await fs.readFile(baseline,'utf8');
    await page.route('**/js/lane-junction.js*',route=> useBaseline ?
      route.fulfill({body:source,contentType:'text/javascript'}) : route.continue());
  }
  if (frameProbe) {
    await page.goto(url+'/?mode=laboratory&cenario=transito',{waitUntil:'domcontentloaded',timeout:95000});
    await page.waitForFunction(()=>started&&player.car&&typeof LaneJunctionGroup==='object',null,
      {timeout:80000,polling:100});
    await page.getByLabel('Cenário').selectOption('corridor');
    await page.waitForFunction(()=>CityTrafficLab.loadReport()?.frameSamples>=30,null,{timeout:90000,polling:250});
    const sample=await page.evaluate(()=>CityTrafficLab.loadReport());
    assert(sample.fps>0&&sample.frameP95>0&&sample.samples>0);
    assert.match(await page.locator('#cityTrafficLoadInfo').textContent(),/FPS deste navegador/);
    assert.deepEqual(errors,[]);
    console.log('FPS no ambiente de teste, não no hardware do usuário:',JSON.stringify(sample));
    await fs.writeFile(path.join(artifacts,'lane-frame.json'),JSON.stringify(sample,null,2)+'\n');
    return;
  }
  const run=async reference=>{
    useBaseline=reference;
    await page.goto(url+'/?mode=laboratory&cenario=transito',{waitUntil:'domcontentloaded',timeout:95000});
    const scenario=page.getByLabel('Cenário');
    await page.waitForFunction(()=>started && player.car && typeof LaneJunction==='object',null,{timeout:80000,polling:100});
    await scenario.selectOption(corridor ? 'corridor' : 'load');
    const count=page.getByLabel('Veículos no ensaio'),wet=page.getByLabel('Pista molhada');
    const output={};
    const matrix=endurance ? [[24,false],[24,true],[24,false],[24,true]] : (process.env.TRAFFIC_FAST_PROBE==='wet' ? [[12,true]] : process.env.TRAFFIC_FAST_PROBE ? [[6,false]] : corridor ? [[6,false],[12,true],[24,false]] : [[6,false],[12,false],[12,true],[24,false]]);
    for(const [round,[size,damp]] of matrix.entries()){
      await count.selectOption(String(size)); await wet.setChecked(damp);
      await page.getByRole('button',{name:'Reiniciar',exact:true}).click();
      const result=await page.evaluate(({size,corridor})=>{
        for(let i=0;i<60*(corridor?680:310);i++){
          CityTrafficLab.advance(1/60);
          if(i%60===0&&CityTrafficLab.loadReport().finished===size)break;
        }
        CityTrafficLab.updateMetrics();
        return CityTrafficLab.loadReport(true);
      },{size,corridor});
      if (endurance) result.retainedAfterGC=await memory();
      const key=size+(damp?'-molhado':'-seco')+(endurance ? '-' +(round+1) : '');
      output[key]=result; console.log(key,JSON.stringify(result));
    }
    return output;
  };
  const comparison={optimized:await run(false)};
  if (baseline) comparison.reference=await run(true);
  console.log(JSON.stringify(comparison,null,2));
  await fs.writeFile(path.join(artifacts,endurance?'lane-endurance.json':corridor?'lane-corridor.json':'lane-load.json'),JSON.stringify(comparison,null,2)+'\n');
  if (cdp) await cdp.detach();
  assert.deepEqual(errors,[]);
  for(const [name,m] of Object.entries(comparison.optimized)){
    assert.equal(m.finished,m.scheduled,name+' fila não concluída');
    assert.equal(m.outside+m.contacts+m.rejected,0,name+' pista, contato ou rota');
    assert(m.peak >= 2 && m.samples>100 && Number.isFinite(m.p95),name+' telemetria');
    if (corridor) {
      assert.deepEqual(m.junctions.passed,[m.scheduled,m.scheduled],name+' duas passagens');
      assert.equal(m.junctions.reservations,0,name+' sem reserva perdida');
      assert.equal(Object.keys(m.finishedByType).length,6,name+' seis classes');
    }
    if (baseline) {
      const r=comparison.reference[name];
      for(const field of ['finished','peak','outside','contacts','rejected']) assert.equal(m[field],r[field],name+': '+field);
    }
  }
};
