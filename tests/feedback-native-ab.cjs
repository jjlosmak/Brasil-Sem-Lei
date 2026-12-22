'use strict';
// Native Intel A/B for the actual gameplay after the feedback package.
// Usage: node tests/feedback-native-ab.cjs <baseline> <candidate>
// Synthetic Continue save, no personal browser data. GPU verified, Leve.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const roots={base:path.resolve(process.argv[2]||''),pilot:path.resolve(process.argv[3]||'')};
assert(process.argv[2]&&process.argv[3]&&roots.base!==roots.pilot);
const output=path.resolve(process.env.BSL_AB_OUTPUT||'feedback-native-ab.json'),seconds=Number(process.env.BSL_AB_SECONDS||20);
const scenes=[
 {name:'vila-avenida',map:'vila',x:7,z:6023,lookX:41,lookZ:6021,tod:13},
 {name:'vila-noite',map:'vila',x:-12,z:6027,lookX:-14,lookZ:6033,tod:20},
 {name:'porto-eon',map:'porto',x:65,z:37,lookX:65,lookZ:46,tod:13},
 {name:'sertao-bar',map:'sertao',x:41,z:-6003,lookX:41,lookZ:-5993,tod:13}
];
const chosen=process.env.BSL_AB_SCENES?scenes.filter(x=>process.env.BSL_AB_SCENES.split(',').includes(x.name)):scenes;
const limit=Number(process.env.BSL_AB_REPEATS||2);assert(chosen.length&&[1,2].includes(limit)&&seconds>=15&&seconds<=90);
let activeRoot=roots.base;
const server=http.createServer((req,res)=>{const f=path.resolve(activeRoot,decodeURIComponent(new URL(req.url,'http://local').pathname).slice(1)||'index.html');if(!f.startsWith(activeRoot+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}});
(async()=>{let browser;const rows=[];await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
 browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 const gpu=(await(await browser.newBrowserCDPSession()).send('SystemInfo.getInfo')).gpu.auxAttributes.glRenderer;
 assert(/direct3d11/i.test(gpu)&&!/swiftshader|warp/i.test(gpu)&&gpu.toLowerCase().includes((process.env.BSL_EXPECT_GPU||'Intel').toLowerCase()),gpu);
 for(const sc of chosen)for(const mode of (limit===2?['base','pilot','pilot','base']:['base','pilot'])){
 activeRoot=roots[mode];const c=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1}),p=await c.newPage(),errors=[];
 const key='santaesperanca_save_v1',save=JSON.stringify({story:20,money:500,st:{intro:true},tod:sc.tod,map:sc.map});
 try{
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 await p.addInitScript(({key,save})=>{let n=20261222;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);localStorage.setItem(key,save);localStorage.setItem('bc_gfx','1');const q=()=>{if(window.qaReady||!window.__game||!document.querySelector('#btnCont')?.onclick)return;ob.disconnect();requestLock=()=>{};initAudio=()=>{};document.querySelector('#btnCont').click();paused=true;window.qaReady=true;};const ob=new MutationObserver(q);ob.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});addEventListener('DOMContentLoaded',q,{once:true});},{key,save});
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.qaReady&&started&&paused&&renderer.info.render.frame>0,null,{timeout:90000});
 const r=await p.evaluate(({sc,key,seconds})=>new Promise((resolve,reject)=>{
 if(curMap!==sc.map||!started||!paused||indoor||player.car||uiMode)throw Error('scene mismatch');
 tod=sc.tod;setWeather(0,true);updateEnv();player.pos.set(sc.x,groundY(sc.x,sc.z),sc.z);player.vel.set(0,0,0);camYaw=Math.atan2(-(sc.lookX-sc.x),-(sc.lookZ-sc.z));player.group.rotation.y=camYaw;camPitch=.10;camInit=false;T=0;last=performance.now();wTimer=seconds+50;
 const initial={vehicles:vehicles.length,peds:peds.length,save:localStorage.getItem(key),canvas:[renderer.domElement.width,renderer.domElement.height],map:curMap};
 let start,lastFrame,frameCount=0,invalid=0,draws=[],tris=[],frames=[],lastDraw;
 const timer=setTimeout(()=>reject(Error('benchmark deadline')),(seconds+45)*1000);
 function sample(t){start??=t;const since=t-start;if(document.hidden||paused||!started||curMap!==sc.map||indoor||uiMode||player.car)invalid++;
 if(since>=5000){if(lastFrame!==undefined){frames.push(t-lastFrame);frameCount++;if(renderer.info.render.frame===lastDraw)invalid++;draws.push(renderer.info.render.calls);tris.push(renderer.info.render.triangles);}lastFrame=t;lastDraw=renderer.info.render.frame;}
 if(since<5000+seconds*1000){requestAnimationFrame(sample);return;}clearTimeout(timer);
 const sorted=[...frames].sort((a,b)=>a-b),sum=frames.reduce((a,b)=>a+b,0),avg=a=>a.reduce((b,c)=>b+c,0)/a.length;
 resolve({fps:1000*frames.length/sum,p95:sorted[Math.ceil(sorted.length*.95)-1],over50:frames.filter(x=>x>50).length,n:frames.length,draws:avg(draws),triangles:avg(tris),invalid,initial,final:{vehicles:vehicles.length,peds:peds.length,save:localStorage.getItem(key),map:curMap}});
 }paused=false;requestAnimationFrame(sample);
 }),{sc,key,seconds});
 const row={scene:sc.name,mode,gpu,...r,errors};rows.push(row);fs.writeFileSync(output,JSON.stringify(rows,null,2));console.log(JSON.stringify({scene:sc.name,mode,fps:r.fps,p95:r.p95,over50:r.over50,invalid:r.invalid,draws:r.draws,triangles:r.triangles,initial:r.initial,errors}));
 assert.equal(r.initial.canvas.join('x'),'960x600');assert.deepEqual(errors,[]);assert.equal(r.initial.save,save);assert.equal(r.final.save,save);assert.equal(r.invalid,0);assert(r.n>100);
 }finally{await c.close()}
 }
 console.log('PASS',rows.length);
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
