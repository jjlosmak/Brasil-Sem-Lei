'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..'),out=process.env.VIS_OUT||path.join(__dirname,'artifacts-demo-visual');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{let f=path.resolve(root,'.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':decodeURIComponent(new URL(req.url,'http://localhost').pathname)));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}});
(async()=>{
 fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const url='http://127.0.0.1:'+server.address().port+'/?mode=demo',report=[];
  for(const seed of [20261222,4193]){
   const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();},seed);
   await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(()=>window.__game&&document.querySelector('#btnNew')?.onclick,null,{timeout:90000});
   await page.locator('#btnNew').click();
   const fixture=await page.evaluate(()=>{
    const prev=mission;mission=null;prev?.def.cleanup(prev,false);if(cut){cut.onEnd=null;endCutscene();}if(dlg)closeDialog(null);player.storyMotion=false;
    setMap('vila');story=2;ST.chapter=1;money=100;player.pos.set(17,groundY(17,VZ+26.6),VZ+26.6);uiMode=null;__game.setTime(13);__game.setWeather(0);
    window.visualTick=(n)=>{for(let i=0;i<n;i++){T+=1/60;updateMission(1/60);if(dlg){updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);}updateHUD(1/60);}};
    window.visualGo=()=>{const st=mission.def.src.steps[mission.data.i],q=P(st.t==='collect'?st.items[0]:st.at?st:st.pos||st);player.pos.set(q.x,groundY(q.x,q.z),q.z);visualTick(3);};
    window.visualFinish=(choice=0)=>{for(let i=0;i<100&&dlg;i++){if(dlg.choiceOn)document.querySelectorAll('#dchoices button')[choice].click();else{if(dlg.hugBeat)dlg.hugBeat.t=2;dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();}}visualTick(2);};
    saveGame(true);startMission(STORY[story],'story');visualTick(2);return {mode:demoMode,site:loc('demoTia'),corner:loc('demoEsquina'),mission:mission.def.src.n};
   });
   assert(fixture.mode&&fixture.mission==='D03A');
   await page.evaluate(()=>{visualFinish();if(mission.def.src.steps[mission.data.i].t!=='goto')throw Error('esperava ir à tia');visualGo();});
   const snapshots=[];
   const snap=async(label)=>{
     const data=await page.evaluate(()=>{
       const pg=dlg.pages[dlg.i];dlg.shown=pg.text.length;visualTick(55);placeSky();renderer.setPixelRatio(1);renderer.setSize(1280,720,false);camera.aspect=1280/720;camera.updateProjectionMatrix();renderizarMundo(atualizarCameraTraçada());
       const fc=dlgFocus(),e=fc.se,actors=[player,...dlgEnts()],sh={pos:camera.position,look:lookCur,fov:camera.fov};const q=cineQuality(e,sh,actors);
       const dot=(a,b)=>{const d=Math.hypot(b.pos.x-a.pos.x,b.pos.z-a.pos.z);return d<.001?null:(-Math.sin(a.group.rotation.y)*(b.pos.x-a.pos.x)-Math.cos(a.group.rotation.y)*(b.pos.z-a.pos.z))/d;};
       return {i:dlg.i,who:pg.who,emo:pg.emo,text:pg.text,shot:DCAM.desc?.type,face:q.face,occ:q.occ,seen:cineVisible(e,camera.position,actors),framed:cineFramed(e,sh,false),cam:camera.position.toArray(),
         actor:e.name||e.npcId||pg.who,actualEmo:e.emo,pose:emoPose(e.emo,e.talking),elbows:[e.elbowL.rotation.x,e.elbowR.rotation.x],clearance:(()=>{e.group.updateMatrixWorld(true);const chin=e.head.getWorldPosition(new THREE.Vector3()).y-.25;return chin-Math.max(e.handL.getWorldPosition(new THREE.Vector3()).y,e.hand.getWorldPosition(new THREE.Vector3()).y)-.15;})(),arms:[e.armL.rotation.x,e.armR.rotation.x],actors:actors.map(a=>({name:a.name||a.npcId||'Lucas',pos:a.pos.toArray(),face:a.group.rotation.y,faceOther:dot(a,a===e?(fc.le||player):e),clear:cineVisible(a,camera.position,actors)}))};
     });
     snapshots.push({label,...data});await page.screenshot({path:path.join(out,seed+'-'+label+'.png')});return data;
   };
   let guard=0;
   while(await page.evaluate(()=>!!dlg)&&guard++<12){
     const pg=await page.evaluate(()=>dlg.pages[dlg.i]);
     
     await page.evaluate(()=>{dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();visualTick(2);});
   }
   await page.evaluate(()=>{
     let i=0;while(mission?.def.src.n==='D03A'&&i++<15){const t=mission.def.src.steps[mission.data.i].t;if(t==='scene')visualFinish();else visualGo();}
     if(story!==3)throw Error('tia não terminou');const q=loc('demoEsquina');player.pos.set(q.x,groundY(q.x,q.z),q.z);startMission(STORY[story],'story');visualTick(2);
   });
   await snap('vizinho-inicial');
   await page.evaluate(()=>{for(let n=0;n<2;n++){dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();visualTick(2);}});
   await snap('vizinho-replica');
   await page.evaluate(choice=>{for(let i=0;i<100&&dlg;i++){if(dlg.choiceOn){document.querySelectorAll('#dchoices button')[choice].click();break;}dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();}visualTick(2);},seed===4193?1:0);
   await snap('lucas-escolha');
   await page.evaluate(()=>{dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();visualTick(2);});
   await snap(seed===4193?'vizinho-assustado':'vizinho-calmo');
   report.push({seed,fixture,snapshots,errors});console.log(JSON.stringify(report[report.length-1]));await page.close();
  }
  fs.writeFileSync(path.join(out,'demo-visual.json'),JSON.stringify(report,null,2));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
