const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=path.resolve(__dirname,'..'),artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{let file=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(req.url==='/')file=path.join(root,'index.html');if(!file.startsWith(root)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'text/plain');res.end(fs.readFileSync(file));}catch(e){res.writeHead(404).end();}}).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack);});
 await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 try{
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle',timeout:60000});
 await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:30000,polling:100});
 console.log(await page.evaluate(()=>({ready:!started,vehicles:vehicles.length,peds:peds.length,hospital:!!SHOPS_AT.hospital})));
 const assert=require('node:assert/strict');
 const loaded=await page.evaluate(()=>[...document.scripts].map(s=>s.src).filter(Boolean));fs.writeFileSync(artifacts+'/loaded-scripts.json',JSON.stringify(loaded,null,2));
 // Starts the actual campaign through its menu and advances its own opening.
 await page.getByRole('button',{name:/NOVO JOGO/}).click();
 await page.evaluate(()=>{
  for(let i=0;i<10&&!cut;i++){T+=1/60;updateMission(1/60);}
  if(!inOpening()||cut?.shots.length!==3||!mission.data.bus)throw Error('A abertura real não iniciou no ônibus');
 });
 const frame=({shot,fraction})=>{
  while(cut.i<shot){
   while(!cut.ready){const dt=Math.min(1/60,cut.shots[cut.i].dur-cut.t);T+=dt;updateCutscene(dt);updateHUD(dt);}
   advanceCutscene();
  }
  if(cut.i!==shot)throw Error('Plano incorreto: '+cut.i+' / '+shot);
  const target=cut.shots[shot].dur*fraction;
  while(cut.t<target-1e-7){const dt=Math.min(1/60,target-cut.t);T+=dt;updateCutscene(dt);updateHUD(dt);}
  placeSky();openingHint();updateHUD(0);
  const cam=atualizarCameraTraçada();renderizarMundo(cam);
  const project=y=>projetarEntidade(new THREE.Vector3(player.pos.x,player.pos.y+y,player.pos.z),player.group).toArray();
  return {shot,t:cut.t,player:player.pos.toArray(),camera:camera.position.toArray(),
    bus:mission.data.bus.pos.toArray(),head:project(1.6),feet:project(.1)};
 };
 for(const [name,shot,fraction] of [['onibus-chegada',0,.62],['lucas-passageiro',1,.5],['desembarque-degraus',2,.5],['desembarque',2,.86]]){
  const probe=await page.evaluate(frame,{shot,fraction});
  console.log(name,probe);
  await page.screenshot({path:artifacts+'/'+name+'.png'});
  if(shot!==2)continue;
  const check=(point,tag)=>{assert(Math.abs(point[0])<.58&&Math.abs(point[1])<.76,tag+' fora do enquadramento: '+point);};
  check(probe.head,name+' cabeça desktop');check(probe.feet,name+' pés desktop');
  await page.setViewportSize({width:540,height:840});
  await page.waitForFunction(()=>Math.abs(camera.aspect-540/840)<.01,null,{polling:100});
  const narrow=await page.evaluate(frame,{shot,fraction});
  console.log(name+' estreito',narrow);
  check(narrow.head,name+' cabeça estreito');check(narrow.feet,name+' pés estreito');
  await page.screenshot({path:artifacts+'/'+name+'-estreito.png'});
  await page.setViewportSize({width:1280,height:800});
  await page.waitForFunction(()=>Math.abs(camera.aspect-1280/800)<.01,null,{polling:100});
 }
 const go=await page.evaluate(()=>openingGoIdx(mission.def.src));
 await page.keyboard.press('Space');
 assert(await page.evaluate(go=>!cut&&!player.storyMotion&&mission.data.i>=go,go));
 await page.evaluate(()=>{mission=null;started=true;paused=true;uiMode=null;ST.intro=true;document.querySelector('#title').style.display='none';});
 const result=await page.evaluate(fs.readFileSync(__dirname+'/cinematics.scenarios.js','utf8'));
 console.log(JSON.stringify(result.map(r=>r.ok?'ok   '+r.name:'FAIL '+r.name+'\n'+r.error),null,1));fs.writeFileSync(artifacts+'/cinematics-results.json',JSON.stringify({result,errors},null,2));
 await page.screenshot({path:artifacts+'/overview.png'});
 if(process.argv.includes('--screenshots')){
  await page.evaluate(fs.readFileSync(__dirname+'/visuals.js','utf8'));
  for(const name of ['vehicles','driver','car-cockpit','bike-cockpit','shop-face','hospital','deliveries']){
    await page.evaluate(name=>window.captureCase(name),name);
    await page.screenshot({path:artifacts+'/'+name+'.png'});
  }
 }
 console.log('Page errors:',errors);
 if(errors.length||JSON.parse(fs.readFileSync(artifacts+'/cinematics-results.json','utf8')).result.some(r=>!r.ok))process.exitCode=1;
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
