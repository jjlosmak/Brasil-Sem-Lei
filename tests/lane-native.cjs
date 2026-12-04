'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');

module.exports=async function testLaneNative(page,url,artifacts){
  const seconds=Number(process.env.TRAFFIC_RENDER_SECONDS ?? 120);
  assert(Number.isFinite(seconds)&&seconds>=10&&seconds<=900,'TRAFFIC_RENDER_SECONDS: 10–900');
  const warmupSeconds=Number(process.env.TRAFFIC_WARMUP_SECONDS ?? 0);
  assert(Number.isFinite(warmupSeconds)&&warmupSeconds>=0&&warmupSeconds<=300,
    'TRAFFIC_WARMUP_SECONDS: 0–300');
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    let seed=20261201;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    localStorage.setItem('bc_gfx','1');
  });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
    r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  const cdp=await page.context().newCDPSession(page);
  async function memory(){
    await cdp.send('HeapProfiler.collectGarbage');
    const {usedSize,totalSize,embedderHeapUsedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage');
    const {documents,nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters');
    return {usedSize,totalSize,embedderHeapUsedSize,backingStorageSize,documents,nodes,jsEventListeners};
  }

  const runs=[];
  for(const wet of [false,true]){
    await page.goto(url+'/?mode=laboratory&cenario=transito',{waitUntil:'domcontentloaded',timeout:95000});
    await page.waitForFunction(()=>started&&player.car&&typeof LaneJunctionGroup==='object',null,{timeout:80000,polling:100});
    await page.getByLabel('Cenário').selectOption('corridor');
    await page.getByLabel('Veículos no ensaio').selectOption('24');
    await page.getByLabel('Pista molhada').setChecked(wet);
    await page.getByRole('button',{name:'Reiniciar',exact:true}).click();
    await page.waitForFunction(()=>CityTrafficLab.loadReport()?.frameSamples>=30,null,{timeout:90000,polling:250});
    // A simulação e o desenho seguem ativos antes da coleta, sem reset.
    if(warmupSeconds) {
      const initial=await page.evaluate(()=>CityTrafficLab.loadReport().clock);
      await page.waitForFunction(target=>CityTrafficLab.loadReport()?.clock>=target,
        initial+warmupSeconds,{timeout:Math.max(60000,warmupSeconds*6000),polling:500});
    }
    const before=await memory();
    const sample=await page.evaluate(seconds=>{
      const canvas=renderer.domElement;
      const gl=renderer.getContext();
      const ext=gl?.getExtension('WEBGL_debug_renderer_info');
      const gpuRenderer=ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null;
      const size={width:innerWidth,height:innerHeight,canvasWidth:canvas?.width,canvasHeight:canvas?.height};
      const startReport=CityTrafficLab.loadReport();
      const resources=()=>({...renderer.info.memory,programs:renderer.info.programs?.length ?? null});
      const resourcesAtStart=resources();
      const longTasks=[];
      const longTasksSupported=Boolean(globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask'));
      const collect=entries=>{for(const t of entries)longTasks.push([t.startTime,t.duration]);};
      const observer=longTasksSupported?new PerformanceObserver(list=>collect(list.getEntries())):null;
      observer?.observe({entryTypes:['longtask']});
      function summarize(times) {
        const frames=times.length;
        if(!frames)return null;
        const ordered=times.slice().sort((a,b)=>a-b);
        const n=Math.max(1,Math.ceil(frames*.01));
        const duration=times.reduce((a,b)=>a+b,0);
        const worstAverage=ordered.slice(-n).reduce((a,b)=>a+b,0)/n;
        return {fps:1000*frames/duration,fpsMin:1000/ordered.at(-1),fps1PercentLow:1000/worstAverage,
          p95:ordered[Math.ceil(frames*.95)-1],maxFrameMs:ordered.at(-1),frames,
          framesAbove50:times.filter(dt=>dt>50).length,framesAbove100:times.filter(dt=>dt>100).length};
      }
      return new Promise(resolve=>{
        let start,last,hidden=false;
        const times=[], blocks=[];
        function read(now){
          if(start===undefined){start=last=now;requestAnimationFrame(read);return;}
          hidden ||= document.hidden || innerWidth!==size.width || innerHeight!==size.height;
          const elapsed=now-start;
          const dt=now-last;
          if(dt>0){
            times.push(dt);
            const block=Math.min(Math.ceil(seconds/30)-1,Math.floor((last-start)/30000));
            (blocks[block]??=[]).push(dt);
          }
          last=now;
          if(elapsed<seconds*1000){requestAnimationFrame(read);return;}
          if(observer){collect(observer.takeRecords());observer.disconnect();}
          const tasks=longTasks.filter(([at])=>at>=start&&at<=now);
          resolve({...summarize(times),elapsed,renderer:gpuRenderer,size,hidden,
            blocks:blocks.map(summarize),
            longTasks:longTasksSupported ? {count:tasks.length,
              maxMs:tasks.reduce((m,t)=>Math.max(m,t[1]),0)} : null,
            resourcesAtStart,resourcesAtEnd:resources(),startReport,endReport:CityTrafficLab.loadReport(true)});
        }
        requestAnimationFrame(read);
      });
    },seconds);
    const after=await memory();
    runs.push({wet,before,after,...sample});
    console.log(wet?'molhado':'seco',JSON.stringify(runs.at(-1)));
  }
  await cdp.detach();
  const report={platform:process.platform,cpu:os.cpus()[0]?.model,totalSystemMemory:os.totalmem(),
    browserVersion:page.context().browser().version(),secondsPerCondition:seconds,warmupSimSeconds:warmupSeconds,
    preset:'Leve',backend:process.env.TRAFFIC_SOFTWARE==='1'?'SwiftShader explícito':'Seleção padrão de GPU, D3D11 no Windows; veja renderer',errors,runs};
  await fs.writeFile(path.join(artifacts,'lane-native.json'),JSON.stringify(report,null,2)+'\n');
  assert.deepEqual(errors,[]);
  for(const run of runs){
    assert(!run.hidden && run.frames>20 && run.endReport.samples>30,'amostra inválida');
    assert.equal(run.blocks.reduce((n,b)=>n+b.frames,0),run.frames,'quadros omitidos');
    if(warmupSeconds) assert(run.startReport.clock>=warmupSeconds,'aquecimento incompleto');
    assert.equal(run.endReport.outside+run.endReport.contacts+run.endReport.rejected,0);
  }
};
