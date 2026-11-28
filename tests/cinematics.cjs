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
 await page.evaluate(()=>{started=true;paused=true;uiMode=null;ST.intro=true;document.querySelector('#title').style.display='none';});
 const loaded=await page.evaluate(()=>[...document.scripts].map(s=>s.src).filter(Boolean));fs.writeFileSync(artifacts+'/loaded-scripts.json',JSON.stringify(loaded,null,2));
 let result=await page.evaluate(fs.readFileSync(__dirname+'/cinematics.scenarios.js','utf8'));
 await page.evaluate(()=>{story=42;mission=null;uiMode=null;setMap('porto');window.cineM={data:{}};STEP.arrivalBus.start(cineM,{at:'rodov'});});
 for(const [name,time,next] of [['onibus-chegada',5,false],['lucas-passageiro',4,true],['desembarque',2,true]]){
  await page.evaluate(({time,next})=>{if(next)advanceCutscene();for(let t=0;t<time;t+=1/60){T+=1/60;updateCutscene(1/60);}placeSky();renderer.render(scene,camera);},{time,next});
  console.log(name,await page.evaluate(()=>({visible:player.group.visible,pos:player.pos.toArray(),camera:camera.position.toArray(),bus:cineM.data.bus.pos.toArray()})));
  await page.screenshot({path:artifacts+'/'+name+'.png'});
 }
 await page.evaluate(()=>{endCutscene();removeVehicle(cineM.data.bus);player.pos.set(loc('rodov').x,0.15,loc('rodov').z);const p=spawnPed(player.pos.x+1.8,player.pos.z,{role:'npc',home:{x:player.pos.x+1.8,z:player.pos.z,face:0},look:CAST.rafael.look});openDialog(p,[['rafael','Estava com saudade, irmão. De verdade.','affection',{hug:'rafael',shot:'wide'}]],null,{rafael:p});for(let i=0;i<60;i++){T+=1/60;updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);}placeSky();renderer.render(scene,camera);});
 await page.screenshot({path:artifacts+'/abraco-rafael.png'});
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
