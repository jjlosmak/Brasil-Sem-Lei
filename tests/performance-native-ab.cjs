'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),http=require('http'),path=require('path'),crypto=require('crypto');
const {chromium}=require('playwright');
const roots={baseline:path.resolve(process.argv[2]||''),pilot:path.resolve(process.argv[3]||'')};
assert(process.argv[2]&&process.argv[3]&&roots.baseline!==roots.pilot,'Uso: node teste-fps-consolidacao.cjs <candidata congelada> <piloto performance>');
for(const root of Object.values(roots))assert(fs.existsSync(path.join(root,'index.html')));
let root=roots.baseline;
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f))}catch{res.writeHead(404).end()}});
const results=[];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 const gpu=(await(await browser.newBrowserCDPSession()).send('SystemInfo.getInfo')).gpu.auxAttributes.glRenderer;assert(process.env.BSL_EXPECT_GPU,'Defina BSL_EXPECT_GPU (nome literal da GPU)');assert(gpu.toLowerCase().includes(process.env.BSL_EXPECT_GPU.toLowerCase())&&/direct3d11/i.test(gpu)&&!/swiftshader|warp/i.test(gpu));console.log('GPU',gpu);
 const target=process.env.BSL_AB_MAP||'porto',weatherChoice=process.env.BSL_AB_WEATHER;const durationSec=Number(process.env.BSL_AB_SECONDS||60);assert(Number.isInteger(durationSec)&&durationSec>=20&&durationSec<=120);
 assert(['porto','vila','sertao'].includes(target));assert(weatherChoice===undefined||['0','2'].includes(weatherChoice));
 const weatherSet=weatherChoice===undefined?[0,2]:[Number(weatherChoice)];
 const cases=weatherSet.flatMap(w=>(w===0?['baseline','pilot','pilot','baseline']:['pilot','baseline','baseline','pilot']).map(m=>[target,w,m,20261207,durationSec]));
 for(const [map,weather,mode,seed,duration] of cases){
 root=roots[mode];
 const c=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1});const p=await c.newPage(),errors=[];
 try{
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 if(mode==='fail')await p.route('**/js/marco9-campaign-proofs.js*',r=>r.abort());
 const key='santaesperanca_save_v1',save=JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map});
 await p.addInitScript(({seed,save,key})=>{let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);localStorage.setItem(key,save);localStorage.setItem('bc_gfx','1');const q=()=>{if(window.qaReady)return;if(!window.__game||document.querySelector('#btnCont').onclick===null)return;ob.disconnect();if(T!==0)throw Error('menu advanced');requestLock=()=>{};initAudio=()=>{};document.querySelector('#btnCont').click();paused=true;window.qaReady=true};const ob=new MutationObserver(q);ob.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});addEventListener('DOMContentLoaded',q,{once:true});},{seed,save,key});
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.qaReady&&started&&paused&&renderer.info.render.frame>0,null,{timeout:90000});
 await p.waitForFunction(()=>typeof Marco9Campaign!=='undefined',null,{timeout:30000});
 const row=await p.evaluate(({map,weather,mode,seed,duration,key})=>new Promise((resolve,reject)=>{
  const rep=()=>typeof Marco9Campaign==='undefined'?null:Marco9Campaign.report();
  if(curMap!==map||!started||!paused||uiMode||indoor||player.car)throw Error('wrong scene');
  const actorDigest=JSON.stringify(vehicles.map(v=>[v.type,v.mode,v.ri,v.pos.x,v.pos.z,v.heading,v.speed,v.route?.length])); const saved=localStorage.getItem(key);
  const initial={map:curMap,actorDigest,vehicles:vehicles.length,peds:peds.length,ambient:typeof Marco9Ambient==='undefined'?false:Marco9Ambient.enabled,auto:typeof Marco9Ambient==='undefined'?false:Marco9Ambient.defaultMode,wanted:rep()?.wanted??null,save:saved,canvas:[renderer.domElement.width,renderer.domElement.height],panel:!!document.querySelector('#marco9Campaign'),launch:!!document.querySelector('#marco9LaunchMode')};
  let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);setWeather(weather,true);tod=14;T=0;if(typeof TL!=='undefined')TL.t=0;last=performance.now();wTimer=duration+45;
  let start=null,previous=null,sampling=false,frames=[],off=0,solid=0,contacts=0,ownedFrames=0,wrongOwner=0,hidden=0,draw=0,active=true,timeline=[],firstWanted=null,priorKind=null,priorOwner=null,previousPose=null,maxStep=0;
  let returnIssues=0; let deadline=setTimeout(()=>reject(Error('frame timeout')),(duration+40)*1000);
  function frame(now){start??=now;const r=rep();if(r?.wanted&&firstWanted===null)firstWanted=now-start;
   const v=r?.owner?.v;
   if(v){ownedFrames++;if(v===player.car||curMap!=='porto'||regionOf(v.pos.x,v.pos.z)!=='porto')wrongOwner++;}
   const state=r?JSON.stringify([r.acquired,r.returned,r.released,r.withdrawn,!!v]):null;if(state!==priorKind){if(r?.last?.kind==='returned'&&(!r.last.noJump||!r.last.sameRoute))returnIssues++;timeline.push({ms:now-start,state});priorKind=state;}
   if(document.hidden)hidden++;if(!started||paused||curMap!==map||wIdx!==weather||uiMode||indoor||player.car)active=false;
   if(now-start>=8000){if(sampling){frames.push(now-previous);if(renderer.info.render.frame===draw)active=false}sampling=true;previous=now;draw=renderer.info.render.frame}
   if(now-start<8000+duration*1000){requestAnimationFrame(frame);return;}
   clearTimeout(deadline);const sorted=[...frames].sort((a,b)=>a-b),total=frames.reduce((a,b)=>a+b,0);const report=rep();resolve({initial,finalSave:localStorage.getItem(key),firstWanted,report:report?{wanted:report.wanted,loading:report.loading,autoMode:report.autoMode,scope:report.scope,acquired:report.acquired,returned:report.returned,released:report.released,withdrawn:report.withdrawn,last:report.last,owned:!!report.owner}:null,ownedFrames,wrongOwner,off,solid,contacts,returnIssues,hidden,active,maxStep,timeline,n:frames.length,fps:1000*frames.length/total,p95:sorted[Math.ceil(sorted.length*.95)-1],over50:frames.filter(x=>x>50).length});}
   paused=false;requestAnimationFrame(frame);
 }),{map,weather,mode,seed,duration,key});
 const {actorDigest,...initial}=row.initial;row.initial={...initial,actorHash:crypto.createHash('sha256').update(actorDigest).digest('hex')};const result={map,weather,mode,seed,duration,...row,errors};
 results.push(result);fs.writeFileSync(path.join(__dirname,'performance-native-'+target+'-'+(weatherChoice??'ambos')+'-partial.json'),JSON.stringify({gpu,results},null,2));console.log(JSON.stringify({map,weather,mode,fps:row.fps,report:row.report,off:row.off,solid:row.solid,contacts:row.contacts,errors}));
 assert(!row.initial.ambient&&!row.initial.panel&&!row.initial.launch);assert.equal(row.initial.canvas.join('x'),'960x600');assert.equal(row.initial.save,save);assert.equal(row.finalSave,save);assert(row.active&&!row.hidden);assert.deepEqual(errors,[]);assert(row.n>100);
 if(map==='porto'){assert(row.report.wanted&&row.report.autoMode&&row.report.scope==='porto');assert(row.firstWanted!==null&&row.firstWanted<8000);assert(row.report.acquired>0&&row.report.returned>0&&row.ownedFrames>0);assert.equal(row.report.released+row.wrongOwner+row.off+row.solid+row.contacts+row.returnIssues,0);}
 else {assert(!row.report?.wanted&&!row.ownedFrames);if(row.report)assert.equal(row.report.acquired+row.report.returned+row.report.released,0);}
 }finally{await c.close()}
 }
 for(const w of weatherSet){const rows=results.filter(r=>r.weather===w); for(const mode of ['baseline','pilot']){const pair=rows.filter(r=>r.mode===mode);assert.equal(pair[0].initial.actorHash,pair[1].initial.actorHash,'same build, different initial actors');}assert.equal(new Set(rows.map(r=>r.initial.actorHash)).size,1,'same initial actors across builds');console.log('COMPARACAO',JSON.stringify(rows.map(r=>({mode:r.mode,fps:r.fps,p95:r.p95,over50:r.over50,actors:r.initial.actorHash,vehicles:r.initial.vehicles,peds:r.initial.peds}))));}
 fs.writeFileSync(path.join(__dirname,'performance-native-'+target+'-'+(weatherChoice??'ambos')+'.json'),JSON.stringify({gpu,scope:'native FPS A/B frozen candidate versus optimization pilot; same seed and scenario; opposite orders; duration recorded per row; 8s warmup; no per-frame overlap scan',results},null,2));console.log('PASS',results.length);
}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
