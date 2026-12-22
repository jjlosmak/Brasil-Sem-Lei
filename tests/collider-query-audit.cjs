'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const roots={baseline:path.resolve(process.argv[2]||path.join(__dirname,'../../candidate')),pilot:path.resolve(__dirname,'..')};
const seed=20261207,save=JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map:'porto'}),key='santaesperanca_save_v1';
const baselineTraffic=fs.readFileSync(path.join(roots.baseline,'js/traffic.js'),'utf8').split('function trafficCanMove(')[1].split('\nfunction hillHasTraffic')[0];
const legacy= 'function trafficCanMoveLegacy('+baselineTraffic;
const results=[];
(async()=>{
  let root=roots.baseline;
  const server=http.createServer((req,res)=>{const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),f=path.resolve(root,'.'+(p==='/'?'/index.html':p));
    if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return}
    try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f))}catch{res.writeHead(404).end()}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    for(const mode of ['baseline','pilot','pilot','baseline']){
      root=roots[mode];
      const c=await browser.newContext({viewport:{width:1280,height:800}}),p=await c.newPage(),errors=[];
      try{
        p.on('pageerror',e=>errors.push(e.message));
        await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
        await p.addInitScript(({seed,save,key})=>{let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);localStorage.setItem(key,save);localStorage.setItem('bc_gfx','1');window.qaRaf=[];requestAnimationFrame=f=>(qaRaf.push(f),qaRaf.length);},{seed,save,key});
        await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
        await p.waitForFunction(()=>typeof Marco9Campaign!=='undefined'&&qaRaf.some(f=>f.name==='autoStart')&&document.querySelector('#btnCont').onclick!==null,null,{timeout:90000});
        await p.evaluate(()=>{requestLock=()=>{};initAudio=()=>{}});
        await p.locator('#btnCont').click();
        await p.evaluate(()=>{window.qaAuto=qaRaf.find(f=>f.name==='autoStart');qaAuto();});
        await p.waitForFunction(()=>Marco9Campaign.report().wanted,null,{timeout:12000,polling:50}).catch(async e=>{console.log('QA',await p.evaluate(()=>({mode:uiMode,started,paused,indoor,curMap,t:Marco9Campaign.report(),save:localStorage.getItem('santaesperanca_save_v1')})),errors);throw e;});
        const row=await p.evaluate(({seed,mode,key,legacy})=>{
          const r=()=>Marco9Campaign.report();let s=seed;
          if(curMap!=='porto'||!started||paused||!r().wanted)throw Error('wrong initial game state');
          Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
          T=0;TL.t=0;setWeather(0,true);tod=14;wTimer=600;
          // Quantify actual trafficCanMove broadphase and resolveCar queries,
          // and compare the pure move predicate on directed samples.
          let n=0,indexed=0,full=0,resolveCalls=0,resolveMs=0,moveCalls=0,moveMs=0;
          const pilot=mode==='pilot';const oldQuery=pilot?colliderCandidateIndices:null;
          if(pilot)colliderCandidateIndices=function(...args){const arr=oldQuery(...args);n++;indexed+=arr.length;full+=colliders.length;return arr;};
          const oldResolve=resolveCar,oldMove=trafficCanMove;
          resolveCar=function(...args){const t=performance.now();try{return oldResolve(...args);}finally{resolveCalls++;resolveMs+=performance.now()-t;}};
          trafficCanMove=function(...args){const t=performance.now();try{return oldMove(...args);}finally{moveCalls++;moveMs+=performance.now()-t;}};
          const snapshot=()=>JSON.stringify({vehicles:vehicles.map(v=>[v.type,v.mode,v.ri,v.pos.x,v.pos.y,v.pos.z,v.heading,v.speed,v.hp,v.route?.length]),peds:peds.map(p=>[p.role,p.pos.x,p.pos.y,p.pos.z,p.state,p.down]),money,story,player:player.pos.toArray(),save:localStorage.getItem(key),c:[r().acquired,r().returned,r().released]});
          const before=snapshot(),times=[];
          for(let i=0;i<720;i++){
            const dt=1/60,t=performance.now();T+=dt;updateTrafficLights(dt);updateVehicles(dt);times.push(performance.now()-t);
          }
          const after=snapshot(),saved=localStorage.getItem(key);
          resolveCar=oldResolve;trafficCanMove=oldMove;
          if(pilot)colliderCandidateIndices=oldQuery;
          let directed=0;
          if(pilot){
            const oracle=(new Function(legacy+';return trafficCanMoveLegacy;'))();
            // Center of each current actor, and a grid of small prospective steps.
            for(const v of vehicles)for(const dx of [-2,-1,0,1,2])for(const dz of [-2,-1,0,1,2])for(const dh of [-.12,0,.12]){
              const x=v.pos.x+dx,z=v.pos.z+dz,h=v.heading+dh;
              if(oldMove(v,x,z,h)!==oracle(v,x,z,h))throw Error('move predicate mismatch '+JSON.stringify({type:v.type,x,z,h}));directed++;
            }
          }
          return{before,after,initialActors:[vehicles.length,peds.length],colliders:colliders.length,n,indexed,full,resolveCalls,resolveMs,moveCalls,moveMs,ms:times.reduce((a,b)=>a+b,0),directed,owner:r().owner?true:false,acquired:r().acquired,returned:r().returned,released:r().released,saved};
        },{seed,mode,key,legacy});
        assert.deepEqual(errors,[]);assert.equal(row.saved,save);
        const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
        const {before,after,...rest}=row;
        const result={mode,before:hash(before),after:hash(after),...rest,errors};
        results.push(result);console.log(JSON.stringify(result));
        fs.writeFileSync(path.join(__dirname,'collider-query-audit-partial.json'),JSON.stringify(results,null,2));
      }finally{await c.close()}
    }
    assert.equal(new Set(results.map(r=>r.before)).size,1,'same initial state');
    assert.equal(new Set(results.map(r=>r.after)).size,1,'same final state after 720 fixed ticks');
    const result={seed,scope:'CPU updateVehicles fixed ticks, software renderer paused; not FPS or RTX',results};
    fs.writeFileSync(path.join(__dirname,'collider-query-audit-result.json'),JSON.stringify(result,null,2));
    console.log('PASS');
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
