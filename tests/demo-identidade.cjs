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
    const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],result=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();},seed);
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    const ready=()=>page.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await ready();await page.locator('#btnNew').click();
    await page.evaluate(()=>{const old=mission;mission=null;old.def.cleanup(old,false);if(cut){cut.onEnd=null;endCutscene();}if(dlg)closeDialog(null);player.storyMotion=false;setMap('vila');story=2;ST.chapter=1;money=100;player.pos.set(17,groundY(17,VZ+26.6),VZ+26.6);uiMode=null;__game.setTime(13);__game.setWeather(0);saveGame(true);});
    const setup=()=>page.evaluate(()=>{
      window.tick=(n,life=false)=>{for(let i=0;i<n;i++){T+=1/60;updateMission(1/60);if(dlg){updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);}else if(life)updatePeds(1/60);}};
      window.finish=(choice=0)=>{for(let i=0;i<200&&dlg;i++){if(dlg.choiceOn)document.querySelectorAll('#dchoices button')[choice].click();else{if(dlg.hugBeat)dlg.hugBeat.t=2;dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();}}tick(2);};
      window.go=()=>{const s=mission.def.src.steps[mission.data.i],q=P(s.t==='collect'?s.items[0]:s.at?s:s.pos||s);player.pos.set(q.x,groundY(q.x,q.z),q.z);tick(4);};
      window.inspect=()=>['tia','vizinhoDemo'].map(id=>{const list=peds.filter(q=>q.npcIdentity?.id==='demo-resident:'+id),p=list[0];if(!p)return {id,count:0};return{id,count:list.length,identity:p.npcIdentity.id,look:p.look,match:JSON.stringify(p.look)===JSON.stringify(CAST[id].look),mesh:p.group.uuid,actor:mission?.data?.actors?.[id]?.group.uuid||null,pos:p.pos.toArray(),home:p.home,inside:p.inside,visible:p.group.visible,clear:!trafficRoad(p.pos.x,p.pos.z)&&!colliders.some(b=>circleAABB(p.pos.x,p.pos.z,.36,b))};});
      missionCD=10;updateStory(1/60);return {story,save:readSave()?.story,people:inspect()};
    });
    const record=(label,r)=>{result.push({label,...r});for(const p of r.people)assert(p.count===1&&p.match&&p.clear&&!p.look.beard,JSON.stringify({label,p}));};
    const reload=async(label)=>{await page.reload({waitUntil:'domcontentloaded',timeout:90000});await ready();await page.locator('#btnCont').click();record(label,await setup());};
    record('checkpoint2',await setup());if(seed===20261222)await reload('continue2');
    const A=await page.evaluate(()=>{
      startMission(STORY[story],'story');tick(1);const before=inspect();let guard=0,dialogPeople=[];
      while(mission?.def.src.n==='D03A'&&guard++<15){const s=mission.def.src.steps[mission.data.i];if(s.t==='scene'){tick(2);if(mission.data.actors.tia)dialogPeople.push(inspect().find(x=>x.id==='tia'));finish();}else go();}
      updateStory(1/60);return {story,save:readSave()?.story,before,dialogPeople,people:inspect()};
    });
    record('afterA',A);assert(A.story===3&&A.save===3&&A.dialogPeople.length===2&&A.dialogPeople.every(p=>p.actor===p.mesh&&p.mesh===A.people[0].mesh));
    if(seed===20261222)await reload('continue3');
    const B=await page.evaluate(choice=>{
      const q=loc('demoEsquina');player.pos.set(q.x,groundY(q.x,q.z),q.z);const before=inspect();startMission(STORY[story],'story');tick(2);
      const stages=[];for(let i=0;i<3;i++){tick(35);stages.push(inspect().find(x=>x.id==='vizinhoDemo'));dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();tick(1);}
      if(!dlg.choiceOn){dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();}document.querySelectorAll('#dchoices button')[choice].click();tick(2);tick(35);stages.push(inspect()[1]);dlg.shown=dlg.pages[dlg.i].text.length;dialogAdvance();tick(35);stages.push(inspect()[1]);
      finish();if(mission?.def.src.steps[mission.data.i].t==='goto')go();
      updateStory(1/60);return {story,save:readSave()?.story,before,stages,people:inspect()};
    },seed===4193?1:0);
    record('afterB',B);assert(B.story===4&&B.save===4&&B.stages.length===5&&B.stages.every(p=>p.mesh===B.before[1].mesh&&p.actor===p.mesh&&p.match)&&B.people[1].mesh===B.before[1].mesh);
    await reload('continue4');
    const routine=await page.evaluate(()=>{
      const q=loc('demoEsquina');player.pos.set(q.x,groundY(q.x,q.z),q.z);camera.position.set(q.x,2,q.z);
      missionCD=10;__game.setTime(13);updateStory(1/60);const before=inspect();let bad=0,discontinuities=0,last=before.map(x=>x.pos);
      for(let i=0;i<80;i++){tick(1,true);const pp=inspect();for(let j=0;j<pp.length;j++){if(!pp[j].clear)bad++;if(Math.hypot(pp[j].pos[0]-last[j][0],pp[j].pos[2]-last[j][2])>.1)discontinuities++;last[j]=pp[j].pos;}}
      const moved=inspect();camera.position.set(q.x+120,2,q.z);tick(1,true);const culled=inspect();camera.position.set(q.x,2,q.z);tick(1,true);return {story,save:readSave()?.story,people:inspect(),before,moved,culled,bad,discontinuities};
    });
    record('routine',routine);assert(routine.bad===0&&routine.discontinuities===0&&routine.culled.every(p=>!p.visible)&&routine.people.every(p=>p.visible));
    assert.deepEqual(errors,[]);report.push({seed,result,errors});console.log(JSON.stringify(report.at(-1)));await page.close();
  }
  fs.writeFileSync(path.join(out,'demo-identidade.json'),JSON.stringify(report,null,2));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
