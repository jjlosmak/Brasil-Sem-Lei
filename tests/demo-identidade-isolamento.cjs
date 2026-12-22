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
  const p=await browser.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(()=>{let s=20261222;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});
  await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  const ready=()=>p.waitForFunction(()=>window.__game&&document.querySelector('#btnNew')?.onclick,null,{timeout:90000});
  await p.goto(url.replace('?mode=demo',''),{waitUntil:'domcontentloaded',timeout:90000});await ready();
  const normal=await p.evaluate(()=>({mode:demoMode,ids:Object.keys(CAST).filter(x=>['tia','vizinhoDemo'].includes(x)),n:STORY.length,residents:peds.filter(p=>p.npcIdentity?.id?.startsWith('demo-resident:')).length}));
  assert(!normal.mode&&normal.ids.length===0&&normal.residents===0&&normal.n===42);
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await ready();await p.locator('#btnNew').click();
  const demo=await p.evaluate(()=>{
    const prev=mission;mission=null;prev.def.cleanup(prev,false);if(cut){cut.onEnd=null;endCutscene();}if(dlg)closeDialog(null);player.storyMotion=false;
    setMap('vila');story=4;ST.chapter=1;money=100;uiMode=null;missionCD=10;updateStory(1/60);
    const all=()=>peds.filter(q=>q.npcIdentity?.id?.startsWith('demo-resident:')).map(q=>({id:q.npcIdentity.id,uuid:q.group.uuid,look:q.look}));
    const before=all();setMap('porto');updateStory(1/60);const away=all();setMap('vila');updateStory(1/60);const after=all();return {before,away,after};
  });
  assert.equal(demo.before.length,2);assert.deepEqual(demo.before,demo.away);assert.deepEqual(demo.before,demo.after);assert.deepEqual(errs,[]);
  fs.writeFileSync(path.join(out,'demo-identidade-isolamento.json'),JSON.stringify({normal,demo,errs},null,2));console.log(JSON.stringify({normal,demo,errs}));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
