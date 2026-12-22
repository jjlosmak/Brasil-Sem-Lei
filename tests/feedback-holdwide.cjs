const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=path.resolve(__dirname,'..'),artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{let file=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(req.url==='/')file=path.join(root,'index.html');if(!file.startsWith(root)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'text/plain');res.end(fs.readFileSync(file));}catch(e){res.writeHead(404).end();}}).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;let seed=20261203;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack);});
 await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 try{
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle',timeout:60000});
 await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:30000,polling:100});
 console.log(await page.evaluate(()=>({ready:!started,vehicles:vehicles.length,peds:peds.length,hospital:!!SHOPS_AT.hospital})));
 await page.evaluate(()=>{started=true;paused=true;uiMode=null;ST.intro=true;document.querySelector('#title').style.display='none';});
 const loaded=await page.evaluate(()=>[...document.scripts].map(s=>s.src).filter(Boolean));fs.writeFileSync(artifacts+'/loaded-scripts.json',JSON.stringify(loaded,null,2));
 const before=process.argv.includes('--before');
 await page.evaluate(()=>{setMap('porto');window.m={data:{actors:{},cars:{}}};window.s=STORY[0].src.steps.filter(s=>s.t==='scene')[1];STEP.scene.start(m,s);STEP.scene.update(m,s);});
 const result=await page.evaluate(()=>{
   const frame=()=>{T+=1/60;updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);};
   let guard=0;while(dlg&&dlg.pages[dlg.i].acting?.hug!=='rafael'&&guard++<20){frame();dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();}
   if(!dlg||dlg.pages[dlg.i].acting?.hug!=='rafael')throw Error('Fala do abraço não encontrada');
   const a=()=>({side:DCAM.side,type:DCAM.desc?.type,distance:camera.position.distanceTo(lookCur)});
   frame();const approach=a();for(let i=0;i<57;i++)frame();
   return {near:player.pos.distanceTo(dlg.actors.rafael.pos),approach,contact:a(),t:dlg.hugBeat?.t};
 });
 const snapshot=()=>page.evaluate(()=>{updateCamera(1/60);updateHUD(0);placeSky();renderizarMundo(atualizarCameraTraçada());const actors=[player,dlg.actors.rafael];return {p:actors.map(a=>({name:a.name,head:projetarEntidade(dcamHead(a,1.63),a.group).toArray(),feet:projetarEntidade(dcamHead(a,.08),a.group).toArray(),clear:cineVisible(a,camera.position,actors)})),dlgTop:document.querySelector('#dialog').getBoundingClientRect().top,viewportHeight:innerHeight,side:DCAM.side,type:DCAM.desc?.type};});
 const wide=await snapshot();await page.screenshot({path:artifacts+'/hold-wide.png'});
 await page.setViewportSize({width:540,height:840});await page.waitForFunction(()=>Math.abs(camera.aspect-540/840)<.01,null,{polling:100});const narrow=await snapshot();await page.screenshot({path:artifacts+'/hold-narrow.png'});
 await page.setViewportSize({width:1280,height:800});
 const advance=await page.evaluate(()=>{const was=dlg.i;dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();const held=dlg.i===was;for(let j=0;j<60;j++){T+=1/60;updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);}dialogAdvance();updateDialog(1/60);return{held,released:dlg.i===was+1&&!player.storyMotion&&!dlg.actors.rafael.storyMotion};});
 const record={result,wide,narrow,advance,errors};fs.writeFileSync(artifacts+'/hold-results.json',JSON.stringify(record,null,2));console.log(JSON.stringify(record,null,2));
 if(!before){const assert=require('node:assert/strict');assert(result.near>.50&&result.near<.72&&result.t<1.5);assert.equal(result.approach.type,'wide');assert.equal(result.contact.type,'wide');assert.equal(result.approach.side,result.contact.side);assert(Math.abs(result.approach.distance-result.contact.distance)<.18,'Zoom durante abraço');
 for(const shot of [wide,narrow])for(const {head,feet,clear} of shot.p){assert(clear,'personagem ocluído');assert(Math.abs(head[0])<.83&&Math.abs(feet[0])<.83&&head[1]<.77,'personagem cortado');assert((1-feet[1])*shot.viewportHeight/2<shot.dlgTop-1,'legenda cobre os pés');}
 assert(advance.held&&advance.released,'Fluxo de abraço alterado');assert.deepEqual(errors,[]);
 }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
