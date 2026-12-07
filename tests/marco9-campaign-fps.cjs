'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

const SOFTWARE=/swiftshader|llvmpipe|softpipe|software|basic render|swrast|lavapipe|warp/i;
const PHYSICAL=/nvidia|geforce|quadro|intel|radeon|amd|apple|adreno|mali|powervr/i;
const modes=['base','previa-off','previa-on'];

function summarize(ms){
  assert(ms.length&&ms.every(x=>Number.isFinite(x)&&x>0),'Os intervalos rAF precisam ser válidos.');
  const a=[...ms].sort((x,y)=>x-y),duration=ms.reduce((sum,x)=>sum+x,0);
  const n=Math.max(1,Math.ceil(a.length*.01)),worst=a.slice(-n).reduce((sum,x)=>sum+x,0);
  return {frames:a.length,wallMs:duration,fps:1000*a.length/duration,
    p95:a[Math.ceil(a.length*.95)-1],fps1Low:1000*n/worst,piorMs:a.at(-1),
    acima50ms:a.filter(x=>x>50).length,acima100ms:a.filter(x=>x>100).length};
}

module.exports=async function campaignFPS(first,url,artifacts){
  const smoke=process.env.BSL_FPS_SMOKE==='1',map=process.env.BSL_FPS_MAP??'porto';
  const weather=(process.env.BSL_FPS_WEATHER??'seco'),weatherIndex=weather==='chuva'?2:0;
  const seed=Number(process.env.BSL_QA_SEED??20261207);
  const seconds=Number(process.env.BSL_FPS_SECONDS??(smoke?5:100));
  const warmup=Number(process.env.BSL_FPS_WARMUP??(smoke?2:8));
  const repeats=Number(process.env.BSL_FPS_REPEATS??(smoke?1:2));
  const start=Number(process.env.BSL_FPS_ORDER_OFFSET??0);
  assert(['porto','vila','sertao'].includes(map)&&['seco','chuva'].includes(weather));
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  assert(Number.isInteger(seconds)&&seconds>=(smoke?3:32)&&seconds<=180);
  assert(Number.isInteger(warmup)&&warmup>=(smoke?1:5)&&warmup<=20);
  assert(Number.isInteger(repeats)&&repeats>=(smoke?1:2)&&repeats<=3);
  assert(Number.isInteger(start)&&start>=0&&start<3);
  assert(smoke||process.env.TRAFFIC_SOFTWARE!=='1','Render por software exige BSL_FPS_SMOKE=1.');
  const browser=first.context().browser();
  await first.context().close();

  const route=m=>m==='base'?'/':'/?marco9=campanha-completa';
  const viewport={width:1280,height:800};
  const save=JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map});
  const now=new Date().toISOString().replace(/[:.]/g,'-');
  const output=path.join(artifacts,`marco9-campanha-fps-${smoke?'smoke':'hardware'}-${map}-${weather}-${seed}-${now}.json`);
  const result={scope:smoke?'smoke de renderização, não é resultado de hardware':'amostra renderizada; revisar validade e diferenças',
    map,weather,seed,seconds,warmup,repeats,viewport,browserVersion:browser.version(),runs:[],comparisons:[],gate:'incompleto'};

  async function run(mode,replicate){
    const context=await browser.newContext({viewport,deviceScaleFactor:1});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(({save,seed})=>{
      function rng(n){let s=n;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);}
      Math.random=rng(seed);
      localStorage.setItem('santaesperanca_save_v1',save);
      localStorage.setItem('bc_gfx','1');
      const prepare=()=>{
        if(window.marco9FpsPrepared)return;
        const button=document.getElementById('btnCont');
        if(!window.__game||typeof button?.onclick!=='function')return;
        observer.disconnect();
        // A tela inicial já move o trânsito no loop. Começa na
        // microtarefa imediatamente após init, antes do primeiro rAF,
        // para que carregar o painel não altere a posição inicial.
        if(T!==0)throw Error('A tela inicial avançou o tráfego antes de Continuar.');
        requestLock=()=>{};
        initAudio=()=>{};
        button.click();
        paused=true;window.marco9FpsPrepared=true;
      };
      const observer=new MutationObserver(prepare);
      observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
      addEventListener('DOMContentLoaded',prepare,{once:true});
      window.marco9FpsResumeRng=()=>{Math.random=rng(seed);};
    },{save,seed});
    try{
      await page.goto(url+route(mode),{waitUntil:'domcontentloaded',timeout:95000});
      await page.waitForFunction(()=>window.marco9FpsPrepared&&started&&paused&&renderer.info.render.frame>0,null,{timeout:95000});
      if(mode!=='base')await page.waitForFunction(()=>typeof Marco9Campaign==='object',null,{timeout:25000});
      if(mode==='previa-on'){
        await page.getByRole('button',{name:'Ativar piloto de campanha'}).click({timeout:30000});
        await page.waitForFunction(()=>Marco9Campaign.report().wanted,null,{timeout:25000});
      }
      const engine=await page.evaluate(()=>{
        const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
        return {gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):null,
          vendor:debug?gl.getParameter(debug.UNMASKED_VENDOR_WEBGL):null,webgl:gl.getParameter(gl.VERSION),
          vr:[innerWidth,innerHeight],canvas:[renderer.domElement.width,renderer.domElement.height],low:lowGfx,
          scope:document.visibilityState};
      });
      const hardware=!!engine.gpu&&!SOFTWARE.test(engine.gpu)&&PHYSICAL.test(engine.gpu);
      const row={mode,replicate,engine,hardware,errors};
      if(!smoke&&!hardware){
        result.runs.push(row);
        throw Error('GPU WebGL ausente ou renderizador de software. Amostra nativa recusada.');
      }
      const observed=await page.evaluate(({map,weatherIndex,warmup,seconds})=>{
        if(curMap!==map||!started||!paused||uiMode||indoor||player.car)throw Error('A campanha não iniciou na cena esperada.');
        T=0;TL.t=0;last=performance.now();
        tod=14;setWeather(weatherIndex,true);
        // Evita mudança de clima no meio do recorte comparável. Não
        // altera a intensidade/aderência nem o passo normal da chuva.
        wTimer=warmup+seconds+25;
        window.marco9FpsResumeRng();
        const report=()=>typeof Marco9Campaign==='undefined'?null:Marco9Campaign.report();
        const counters=()=>{const o=report();return o?{wanted:o.wanted,acquired:o.acquired,returned:o.returned,
          released:o.released,withdrawn:o.withdrawn,owned:!!o.owner}:null;};
        const pos=()=>[player.pos.x,player.pos.y,player.pos.z];
        const population=()=>({vehicles:vehicles.length,peds:peds.length,
          local:vehicles.filter(v=>regionOf(v.pos.x,v.pos.z)===curMap).length});
        // Assinatura dos atores antes de soltar o jogo, para detectar
        // diferença no mundo inicial sem guardar dados por quadro.
        const mm=n=>Math.round((Number(n)||0)*1000);
        const key=[...vehicles.map(v=>[v.type,v.mode,v.ri,v.route?.length,mm(v.pos.x),mm(v.pos.z),mm(v.heading),mm(v.speed)]),
          ...peds.map(p=>[p.role,mm(p.pos.x),mm(p.pos.z)])];
        let h=2166136261;for(const c of JSON.stringify(key))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
        const initial={map:curMap,pos:pos(),yaw:camYaw,pitch:camPitch,tod,wet,weather:wIdx,population:population(),
          actors:h.toString(16),preview:Marco9Ambient.enabled,save:localStorage.getItem('santaesperanca_save_v1'),traffic:counters()};
        let hidden=0,divergent=0,noDraw=0,minWet=wet,maxWet=wet,ownerFrames=0,peak=initial.population;
        let time0,sample0,previous,drawId,sim0,startTraffic,nextPopulation=0;
        const frames=[],sampledOwners=new Map();
        return new Promise((resolve,reject)=>{
          let expired=false;
          const deadline=setTimeout(()=>{expired=true;reject(Error('rAF não completou a amostra no tempo previsto.'));},
            (warmup+seconds+60)*1000);
          function read(now){
            if(expired)return;
            time0??=now;
            if(sample0===undefined){
              if(now-time0>=warmup*1000){
                sample0=previous=now;startTraffic=counters();sim0=T;drawId=renderer.info.render.frame;
              }
              requestAnimationFrame(read);return;
            }
            frames.push(now-previous);previous=now;
            const renderFrame=renderer.info.render.frame;
            if(renderFrame<=drawId)noDraw++;
            drawId=renderFrame;
            if(document.hidden)hidden++;
            if(!started||paused||curMap!==map||wIdx!==weatherIndex||uiMode||indoor||player.car)divergent++;
            minWet=Math.min(minWet,wet);maxWet=Math.max(maxWet,wet);
            const owner=report()?.owner;
            if(owner){
              ownerFrames++;
              sampledOwners.set(owner.v,owner.v.type);
            }
            if(now>=nextPopulation){
              const p=population();
              peak={vehicles:Math.max(peak.vehicles,p.vehicles),local:Math.max(peak.local,p.local),peds:Math.max(peak.peds,p.peds)};
              nextPopulation=now+1000;
            }
            if(now-sample0<seconds*1000){requestAnimationFrame(read);return;}
            clearTimeout(deadline);
            resolve({frames,hidden,divergent,noDraw,minWet,maxWet,ownerFrames,peak,initial,
              simSeconds:T-sim0,from:startTraffic,to:counters(),owners:[...sampledOwners.values()],
              final:{pos:pos(),save:localStorage.getItem('santaesperanca_save_v1')}});
          }
          paused=false;
          requestAnimationFrame(read);
        });
      },{map,weatherIndex,warmup,seconds});
      const {frames,...evidence}=observed;
      Object.assign(row,{evidence,stats:summarize(frames)});
      result.runs.push(row);
      assert.deepEqual(errors,[]);
      assert(engine.low&&engine.vr.join('x')==='1280x800'&&engine.canvas.join('x')==='960x600');
      assert(evidence.initial.save===save&&evidence.final.save===save,'O save sintético foi alterado.');
      assert(evidence.hidden+evidence.divergent+evidence.noDraw===0,JSON.stringify({mode,hidden:evidence.hidden,
        divergent:evidence.divergent,noDraw:evidence.noDraw}));
      assert(evidence.minWet===evidence.maxWet&&Math.abs(evidence.minWet-(weatherIndex ? .65 : 0))<1e-6,'A chuva variou.');
      assert(evidence.simSeconds>0&&row.stats.wallMs>=seconds*1000-.01&&row.stats.frames>=(smoke?3:150));
      if(mode==='previa-on'){
        assert(evidence.initial.preview&&evidence.initial.traffic?.wanted);
        if(!smoke)assert(evidence.to.acquired>evidence.from.acquired&&evidence.to.returned>evidence.from.returned&&
          evidence.ownerFrames>0,'A prévia não exercitou tomada e devolução durante a amostra.');
      }else{
        assert(evidence.initial.preview===(mode==='previa-off')&&!evidence.to?.wanted&&!evidence.ownerFrames);
        if(evidence.to)assert(evidence.to.acquired+evidence.to.returned===0,'Piloto assumiu no controle OFF.');
      }
      console.log(JSON.stringify({mode,replicate,gpu:engine.gpu,hardware,frames:row.stats.frames,
        simulation:evidence.simSeconds,activity:[evidence.from?.acquired,evidence.to?.acquired,evidence.to?.returned]}));
      return row;
    }finally{await context.close();}
  }

  try{
    const order=[...modes.slice(start),...modes.slice(0,start)];
    for(let i=0;i<repeats;i++){
      const group=[];
      // Contrabalança a ordem das sessões dentro da mesma cidade/clima.
      const seq=i===0?order:i===1?[...order].reverse():[...order.slice(1),order[0]];
      for(const mode of seq)group.push(await run(mode,i+1));
      const [base,off,on]=modes.map(m=>group.find(r=>r.mode===m));
      const scene=r=>{const {map,pos,yaw,pitch,tod,wet,weather}=r.evidence.initial;return {map,pos,yaw,pitch,tod,wet,weather};};
      for(const r of [off,on]){
        assert.deepEqual(scene(r),scene(base),'Cena inicial mudou entre os perfis.');
        assert.deepEqual(r.engine,base.engine,'Backend, resolução ou foco mudou entre os perfis.');
      }
      assert.deepEqual(off.evidence.initial.population,on.evidence.initial.population,
        'O mesmo preset precisa começar com a mesma população.');
      assert.equal(off.evidence.initial.actors,on.evidence.initial.actors,
        'A prévia OFF e ON devem começar com a mesma pose, estado e circuito dos atores.');
      const relative=(t,b)=>({fpsPct:100*(t.stats.fps/b.stats.fps-1),p95Pct:100*(t.stats.p95/b.stats.p95-1),
        framesAbove50ms:t.stats.acima50ms-b.stats.acima50ms});
      result.comparisons.push({replicate:i+1,order:seq,previaSobreBase:relative(off,base),
        pilotoSobrePrevia:relative(on,off),pilotoSobreBase:relative(on,base)});
    }
    result.gate=smoke?'apenas smoke, sem valor de aceite':'amostras válidas; exige revisão do desempenho, não libera automaticamente';
  }catch(e){
    result.error=e.message;
    throw e;
  }finally{
    await fs.writeFile(output,JSON.stringify(result,null,2)+'\n');
    console.log('Resultado:',output);
  }
};
