'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true});
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')), label=process.argv[3]||'atual';
(async()=>{
 const server=http.createServer((req,res)=>{
   const u=new URL(req.url,'http://localhost');
   const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
   if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
   const t={'.js':'text/javascript','.html':'text/html','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'}[path.extname(f)];
   try{res.setHeader('Content-Type',t||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 let browser;
 try{
 browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1000,height:720}}), errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{let n=Number(new URLSearchParams(location.search).get("probeSeed"))||20261207;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296); window.requestAnimationFrame=()=>0;});
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  const assert=require('node:assert/strict');
  const pilot=process.env.BSL_CV_PILOT!=='off';
  await page.goto('http://127.0.0.1:'+server.address().port+'/?probeSeed='+(process.env.BSL_CV_SEED||20261207)+(pilot?'&cv-bar=assento':''),{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});
  await page.evaluate(()=>{
    started=true;paused=false;setMap('sertao');__game.setTime(13);__game.setWeather(0);
    player.pos.set(51,0,SZ+10); camera.position.set(41,4,SZ+8);
    const dist=p=>colliders.reduce((d,b)=>Math.min(d,Math.hypot(Math.max(b.minX-p.pos.x,0,p.pos.x-b.maxX),Math.max(b.minZ-p.pos.z,0,p.pos.z-b.maxZ))),Infinity);
    window.probe={p:null,n:0,clearance:Infinity,maxStep:0,
      pop:peds.length,boxes:JSON.stringify(colliders),dist,tick(n,test){
        for(let i=0;i<n;i++){
          const previous=new Map(peds.filter(p=>p.route?.length===2&&p.route.every(r=>r.z===SZ+6.6)).map(p=>[p,p.pos.clone()]));
          updatePeds(1/60);this.n++;
          const a=peds.filter(p=>CVBarSeat.ownsPed?.(p));
          if(a.length>1)throw Error('dois atores no piloto');
          if(a.length){const p=a[0];if(!this.p){this.p=p;this.route=p.route;this.index=p.ri;this.tgt=p.tgt;this.first=previous.get(p).toArray();}
            if(this.p!==p)throw Error('ator trocado');
            this.clearance=Math.min(this.clearance,dist(p));
            this.maxStep=Math.max(this.maxStep,previous.get(p).distanceTo(p.pos));}
          if(test==='use'&&CVBarSeat.phase==='using'||test==='release'&&this.p&&CVBarSeat.phase==='free')break;
        }
        return this.result();
      },
      result(){
        const p=this.p;
        return {phase:CVBarSeat.phase,context:[curMap,indoor,labMode,uiMode,!!mission,started],civs:peds.filter(p=>p.route?.length===2&&p.route.every(r=>r.z===SZ+6.6)).map(p=>[p.pos.x,p.pos.z-SZ,p.tgt.x,p.role,p.state]),n:this.n,clearance:this.clearance,maxStep:this.maxStep,first:this.first,
          pose:p&&p.body.position.toArray(),hip:p&&p.legL.getWorldPosition(new THREE.Vector3()).y,
          x:p?.pos.x,z:p&&p.pos.z-SZ,sameRoute:!!p&&p.route===this.route&&p.ri===this.index&&p.tgt===this.tgt,
          sameBoxes:JSON.stringify(colliders)===this.boxes,samePop:peds.length===this.pop,saves:Object.keys(localStorage)};
      }};
  });
  const tick=(n,expect)=>page.evaluate(([n,t])=>probe.tick(n,t),[n,expect]);
  const use=await tick(pilot?1800:600,'use');
  if(!pilot){assert.equal(use.phase,'free');assert.equal(use.first,undefined);assert.deepEqual(errors,[]);console.log(use);return;}
  assert.equal(use.phase,'using',JSON.stringify(use));
  assert(use.clearance>=.35&&use.maxStep<.06,JSON.stringify(use));
  assert(Math.abs(use.hip-.53)<.03,JSON.stringify(use));
  await tick(30);
  const png=await page.evaluate(()=>{
    const c=new THREE.PerspectiveCamera(55,1000/720,.1,150);
    c.position.set(39.2,2.0,SZ+13.8);c.lookAt(36.93,.91,SZ+12.09);
    sun.position.set(88,90,SZ-38);sun.target.position.set(40,0,SZ+13);
    renderizarMundo(c,false);return renderer.domElement.toDataURL('image/png').split(',')[1];
  });
  fs.writeFileSync(path.join(out,label+'-npc.png'),Buffer.from(png,'base64'));
  // Real city change while the resident is using the bench; no fake ped/destination.
  await page.evaluate(()=>{setMap('vila');});
  const away=await tick(25);assert.equal(away.phase,'using');assert.equal(away.x,use.x);assert.equal(away.z,use.z);
  await page.evaluate(()=>{setMap('sertao');player.pos.set(37.35,0,SZ+13.71);player.onGround=true;});
  const blocked=await tick(320);assert.equal(blocked.phase,'waiting-exit',JSON.stringify(blocked));
  assert.equal(blocked.x,use.x);assert.equal(blocked.z,use.z);
  // Player in prompt range may not reserve the NPC's seat even if E is pressed.
  const wantedPrompt=await page.evaluate(()=>CVBarSeat.prompt());assert.equal(wantedPrompt,null);
  await page.keyboard.press('KeyE');assert.equal((await tick(10)).phase,'waiting-exit');
  await page.evaluate(()=>{player.pos.set(39.35,0,SZ+11.1);});
  const corridor=await tick(420);
  assert.equal(corridor.phase,'exiting');
  assert(corridor.z>11.82&&corridor.z<13.25,JSON.stringify(corridor));
  const still=await tick(20);
  assert.equal(still.z,corridor.z);assert.equal(still.x,corridor.x);
  await page.evaluate(()=>{player.pos.set(51,0,SZ+10);});
  const done=await tick(1000,'release');assert.equal(done.phase,'free',JSON.stringify(done));
  assert(done.sameRoute&&done.sameBoxes&&done.samePop&&done.clearance>=.35&&done.maxStep<.06,JSON.stringify(done));
  assert(Math.abs(done.z-6.6)<.05&&Math.abs(done.x-40.82)<.05);
  const walk=await tick(55);
  assert(Math.hypot(walk.x-done.x,walk.z-done.z)>.5);
  await page.evaluate(()=>{player.pos.set(37.27,0,SZ+12.93);player.vel.set(0,0,0);player.onGround=true;});
  await page.keyboard.press("KeyE");
  assert.equal(await page.evaluate(()=>CVBarSeat.seated),true);
  await page.keyboard.press("KeyE");
  assert.equal(await page.evaluate(()=>CVBarSeat.phase),"free");
  assert.deepEqual(done.saves,[]);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({use,blocked,corridor,done,walk,errors}));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
