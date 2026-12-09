'use strict';
// Exercise visible menu buttons, actual keyboard and normal render loop against base and pilot.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const roots=process.argv.slice(2).map(p=>path.resolve(p));
if(roots.length!==2) throw new Error('Usage: node tests/cidade-viva-sertao-continue-live.cjs <base> <pilot>');
const key='santaesperanca_save_v1';
(async()=>{
  const server=http.createServer((req,res)=>{
    const [,variant,...parts]=decodeURIComponent(new URL(req.url,'http://localhost').pathname).split('/');
    const root=roots[Number(variant)];
    if(!root||!/^[01]$/.test(variant)){res.writeHead(404).end();return;}
    const file=path.resolve(root,parts.join('/')||'index.html');
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{
      res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png'}[path.extname(file)]||'application/octet-stream');
      res.end(fs.readFileSync(file));
    }catch(e){res.writeHead(404).end();}
  }).listen(0,'127.0.0.1');
  await new Promise(r=>server.on('listening',r));
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),
      args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    async function trial(variant,scenario,seed){
      const page=await browser.newPage({viewport:{width:860,height:520}});
      const errors=[]; page.on('pageerror',e=>errors.push(String(e)));
      const save={map:scenario,story:20,money:147,tod:13,sideDone:{}};
      const serialized=scenario==='new'?null:JSON.stringify(save);
      try{
        await page.addInitScript(({seed,serialized,key})=>{
          let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
          if(serialized) localStorage.setItem(key,serialized);
          // Prevent synthetic mouse movement after pointer lock; keep requestAnimationFrame untouched.
          Object.defineProperty(HTMLCanvasElement.prototype,'requestPointerLock',{configurable:true,value:()=>Promise.resolve()});
        },{seed,serialized,key});
        await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
        await page.goto('http://127.0.0.1:'+server.address().port+'/'+variant+'/',{waitUntil:'domcontentloaded',timeout:90000});
        const selector=scenario==='new'?'#btnNew':'#btnCont';
        await page.locator(selector).waitFor({state:'visible',timeout:90000});
        await page.evaluate(selector=>{
          const read=()=>{
            const {x,y,z}=player.pos;
            const envelope=Boolean(trafficRoad(x,z))||Array.from({length:32},(_,i)=>i*Math.PI/16)
              .some(t=>trafficRoad(x+.35*Math.cos(t),z+.35*Math.sin(t)));
            const blocked=colliders.some(c=>x>c.minX-.35&&x<c.maxX+.35&&z>c.minZ-.35&&z<c.maxZ+.35&&circleAABB(x,z,.349999,c));
            return {x,y,z,ground:groundY(x,z),map:curMap,story,money,ui:uiMode,room:indoor,
              angle:camYaw,t:T,road:envelope,blocked,anchor:spawnPoint(),
              depot:[MAPS.porto.rodov.x,MAPS.porto.rodov.z]};
          };
          window.liveFrames=[]; window.readSpawn=read;
          document.querySelector(selector).addEventListener('click',()=>{window.clickedSpawn=read();},{once:true});
          const tick=()=>{if(window.captureWalk)window.liveFrames.push(read());requestAnimationFrame(tick);};
          requestAnimationFrame(tick);
        },selector);
        await page.locator(selector).click();
        const initial=await page.evaluate(()=>window.clickedSpawn);
        assert(initial,'missing spawn snapshot on button click');
        let samples=[];
        if(scenario==='sertao'){
          await page.waitForFunction(()=>T>window.clickedSpawn.t&&player.onGround&&uiMode===null,null,{timeout:25000});
          // With the default yaw, A walks south from the regional return.
          const ready=await page.evaluate(()=>{window.captureWalk=true;return window.readSpawn();});
          await page.keyboard.down('KeyA');
          try{await page.waitForFunction(z=>player.pos.z<z-1.5,ready.z,{timeout:25000});}
          finally{await page.keyboard.up('KeyA');}
          const released=await page.evaluate(()=>T);
          await page.waitForFunction(t=>T>t+.24,released,{timeout:25000});
          samples=await page.evaluate(()=>{window.captureWalk=false;return window.liveFrames;});
          assert(samples.length>=4&&samples.every((s,i)=>i===0||s.t>samples[i-1].t));
          assert(samples.at(-1).z<ready.z-1.5);
          assert(samples.every(s=>s.map==='sertao'&&s.story===20&&s.room===null&&!s.blocked));
          if(variant){assert(initial.y===initial.ground&&!initial.road);assert(samples.every(s=>!s.road));}
          else {assert(initial.road);assert(samples.some(s=>s.road));}
        }
        assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),serialized);
        assert.deepEqual(errors,[]);
        if(scenario==='new'){
          assert.deepEqual([initial.map,initial.story,initial.x,initial.z],['porto',0,...initial.depot]);
        }else{
          assert.deepEqual([initial.map,initial.story,initial.money,initial.x,initial.z,initial.room],
            [scenario,20,147,initial.anchor.x,initial.anchor.z,null]);
        }
        return {initial,sampled:samples.length,roadFrames:samples.filter(s=>s.road).length,
          maxProgress:samples.length?+(initial.z-samples.at(-1).z).toFixed(3):0};
      }finally{await page.close();}
    }
    for(const seed of [20261207,20261208]) for(const scenario of ['porto','vila','new','sertao']){
      const base=await trial(0,scenario,seed),pilot=await trial(1,scenario,seed);
      if(scenario!=='sertao'){
        const comparable=({t,...stable})=>stable;
        assert.deepEqual(comparable(pilot.initial),comparable(base.initial));
      }
      console.log(JSON.stringify({seed,scenario,base,pilot}));
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

