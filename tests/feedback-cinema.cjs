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
 const data=await page.evaluate(async()=>{setMap('vila');indoor='marta_house';INTERIORS[indoor].g.visible=true;return true;});
 await page.waitForFunction(()=>indoor==='marta_house',null,{timeout:30000});
 const report=[];
 const initial=await page.evaluate(()=>({story,money,ST:JSON.stringify(ST),save:JSON.stringify(localStorage)}));
 await page.evaluate(()=>{window.m={data:{actors:{},cars:{}}};window.seq=STORY[1].src.steps.filter(s=>s.t==='scene');});
 for(let sceneIdx=0;sceneIdx<2;sceneIdx++){
  await page.evaluate(i=>{STEP.scene.start(m,seq[i]);STEP.scene.update(m,seq[i]);},sceneIdx);
  let guard=0;
  while(guard++<70 && await page.evaluate(()=>!!dlg)){
   const state=await page.evaluate(()=>{for(let f=0;f<125;f++){T+=1/60;updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);}placeSky();renderizarMundo(atualizarCameraTraçada());const p=dlg.pages[dlg.i],fc=dlgFocus(),e=fc.se,q=cineQuality(e,{pos:camera.position,look:lookCur,fov:camera.fov},[player,...dlgEnts()]);return {scene:seq.indexOf(seq.find(s=>s.pages.some(x=>x[1].startsWith(p.text)))),i:dlg.i,who:p.who,text:p.text,face:q.face,occ:q.occ,seen:cineVisible(e,camera.position,[player,...dlgEnts()]),desc:DCAM.desc?.type||null,cam:camera.position.toArray(),actors:[player,...dlgEnts()].map(a=>({pos:a.pos.toArray(),face:a.group.rotation.y,free:cenaFree(a.pos.x,a.pos.z,.35)})),choice:dlg.choiceOn};});
   report.push(state);if(/Lucas\?|aposentadoria|Ninguém nessa casa|escola/.test(state.text))await page.screenshot({path:artifacts+'/feedback-'+sceneIdx+'-'+state.i+'.png'});
   await page.evaluate(()=>{if(dlg.choiceOn)closeDialog(dlg.choices[0].fn);else dialogAdvance();});
  }
  await page.evaluate(i=>{STEP.scene.update(m,seq[i]);},sceneIdx);
  while(await page.evaluate(()=>!!dlg)){
    const state=await page.evaluate(()=>{for(let f=0;f<125;f++){T+=1/60;updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);}placeSky();renderizarMundo(atualizarCameraTraçada());const p=dlg.pages[dlg.i],fc=dlgFocus(),e=fc.se,q=cineQuality(e,{pos:camera.position,look:lookCur,fov:camera.fov},[player,...dlgEnts()]);return {i:dlg.i,who:p.who,text:p.text,face:q.face,seen:cineVisible(e,camera.position,[player,...dlgEnts()]),choice:dlg.choiceOn,arm:[player.armL.rotation.x,player.elbowL.rotation.x]};});
    report.push(state);if(state.text.includes('Ninguém'))await page.screenshot({path:artifacts+'/feedback-reply-'+state.i+'.png'});await page.evaluate(()=>dialogAdvance());
  }
 }
 const final=await page.evaluate(()=>({story,money,ST:JSON.stringify(ST),save:JSON.stringify(localStorage),dialog:!!dlg,emp:ST.emp}));
 const selected=report.filter(p=>/Lucas\?|aposentadoria|Ninguém nessa casa/.test(p.text));
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 assert(selected.length>=3,'Falas do diretor não encontradas');
 for(const p of selected){assert(p.seen===true&&p.face>=.28,'Rosto indisponível '+p.text);}
 assert(report.find(p=>p.text.includes('Ninguém nessa casa')).arm.every(a=>a<.65),'Pose cobre rosto');
 assert(final.story===initial.story&&final.money===initial.money&&!final.dialog,'Fixture alterou progresso ou diálogo preso');
 assert(final.save===initial.save,'Fixture alterou salvamento');
 assert(final.emp===JSON.parse(initial.ST).emp+6,'Escolha A não aplicou empatia exatamente uma vez');
 fs.writeFileSync(artifacts+'/feedback-report.json',JSON.stringify({report,errors,initial,final},null,2));console.log(JSON.stringify(report.filter(p=>/Lucas\?|aposentadoria|Ninguém nessa casa|escola/.test(p.text)),null,2));if(errors.length)process.exitCode=1;
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
