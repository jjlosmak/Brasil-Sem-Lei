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
  await page.goto('http://127.0.0.1:'+server.address().port+'/?probeSeed='+(process.env.BSL_CV_SEED||20261207)+(process.env.BSL_CV_NO_PICS?'&noPics':''),{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});
  const assert=require('node:assert/strict');
  const usePilot=process.env.BSL_CV_PILOT!=='off';
  if(usePilot){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?cv-bar=assento',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__game);
  }
  await page.evaluate(()=>{
    started=true;paused=false;setMap('sertao');__game.setTime(13);__game.setWeather(0);
    player.pos.set(37.27,0,SZ+12.93);player.onGround=true;player.vel.set(0,0,0);camYaw=-Math.PI/2;
  });
  const snap=()=>page.evaluate(()=>{
    const hip=player.legL.getWorldPosition(new THREE.Vector3());
    return {phase:CVBarSeat.phase,label:getInteraction()?.label||null,x:player.pos.x,z:player.pos.z-SZ,hipY:hip.y,
      body:player.body.position.toArray(),fire:player.fireCD,visualYaw:player.group.rotation.y,
      collisions:colliders.length,people:peds.length,keys:Object.keys(localStorage)};
  });
  const tap=code=>page.keyboard.press(code);
  const tick=(n=1)=>page.evaluate(n=>{for(let i=0;i<n;i++)updatePlayer(1/60);},n);
  const base=await snap();
  if(!usePilot){
    assert(!base.label?.includes('banco do bar'));
    await tap('KeyE');await tick();
    assert.equal((await snap()).phase,'free');assert.deepEqual(errors,[]);
    console.log('Modo padrão: E não ativa assento.');return;
  }
  assert.match(base.label,/Sentar no banco/);
  await tap('KeyE');await tick(32);
  const seated=await snap();assert.equal(seated.phase,'using');assert.equal(seated.x,base.x);assert.equal(seated.z,base.z);
  assert(Math.abs(seated.hipY-.53)<.02);assert.match(seated.label,/Levantar/);
  const png=await page.evaluate(()=>{
    const c=new THREE.PerspectiveCamera(55,1000/720,.1,150);
    c.position.set(39.2,2.0,SZ+13.8);c.lookAt(36.93,.91,SZ+12.09);
    sun.position.set(88,90,SZ-38);sun.target.position.set(40,0,SZ+13);
    renderizarMundo(c,false);return renderer.domElement.toDataURL('image/png').split(',')[1];
  });
  fs.writeFileSync(path.join(out,label+'-sentado.png'),Buffer.from(png,'base64'));
  // Real bound keyboard and mouse entry points.
  await page.evaluate(()=>{player.fireCD=.55;});await tick(12);assert((await snap()).fire<.4);
  await page.evaluate(()=>{player.fireCD=0;});// canvas mousedown exercises real attack gate.
  await page.evaluate(()=>cvs.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true})));
  await tick(8);const afterClick=await snap();assert.equal(afterClick.fire,0);assert.equal(afterClick.phase,'using');await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mouseup',{button:0})));
  await page.evaluate(()=>{
    const p=peds.find(p=>p.role==='civ'&&p.route?.some(a=>a.z===SZ+6.6));
    window.cvFixture={p,pos:p.pos.clone()};p.pos.copy(player.pos);p.pos.z+=.42;
  });
  await tap('KeyE');await tick(5);
  assert.equal((await snap()).phase,'waiting-exit');
  await page.evaluate(()=>{cvFixture.p.pos.copy(cvFixture.pos);delete window.cvFixture;});
  await tap('KeyE');await tick();const risen=await snap();assert.equal(risen.phase,'free');assert.equal(risen.body[0],0);assert.equal(risen.body[2],0);
  await page.keyboard.down('KeyW');await tick(14);await page.keyboard.up('KeyW');
  const walking=await snap();assert(Math.hypot(walking.x-risen.x,walking.z-risen.z)>.4);
  await page.evaluate(()=>{player.pos.set(37.27,0,SZ+12.93);player.vel.set(0,0,0);player.onGround=true;});
  await tap('KeyE');await tick();assert.equal((await snap()).phase,'using');
  await page.evaluate(()=>{setMap('porto');player.pos.set(0,0,0);});await tick();
  const afterMap=await snap();assert.equal(afterMap.phase,'free');assert.equal(afterMap.body[0],0);assert.equal(afterMap.body[2],0);
  await page.evaluate(()=>{setMap('sertao');player.pos.set(37.27,0,SZ+12.93);player.vel.set(0,0,0);player.onGround=true;});
  await tap('KeyE');await tick();assert.equal((await snap()).phase,'using');
  await page.evaluate(()=>{mission={kind:'qa',data:{}};});await tick();assert.equal((await snap()).phase,'free');
  const summary=await snap();assert.equal(summary.collisions,base.collisions);assert.equal(summary.people,base.people);
  assert.deepEqual(summary.keys,[]);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({base,seated,risen,walking,afterMap,summary,errors}));

 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
