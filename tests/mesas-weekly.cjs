'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const roots=[null,path.resolve(__dirname,'..')],out=path.join(roots[1],'qa-mesas');fs.mkdirSync(out,{recursive:true});
(async()=>{const server=http.createServer((req,res)=>{const parts=decodeURIComponent(new URL(req.url,'http://localhost').pathname).split('/');const root=roots[Number(parts[1])],file=root&&path.resolve(root,parts.slice(2).join('/')||'index.html');if(!file?.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.mp3':'audio/mpeg','.glb':'model/gltf-binary'}[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}}).listen(0,'127.0.0.1');await new Promise(r=>server.on('listening',r));let browser;
try{browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH||'/tmp/chromium'}:process.platform==='win32'?{channel:'msedge'}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const all=[];
for(const seed of [20261215,20261216]){
const page=await browser.newPage({viewport:{width:960,height:540}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(seed=>{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'vila',story:20,money:150,tod:13,st:{intro:true}}));},seed);
await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));await page.goto('http://127.0.0.1:'+server.address().port+'/1/',{waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(()=>window.__game,null,{timeout:90000});await page.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});await page.locator('#btnCont').click();await page.waitForTimeout(1000);
const report=await page.evaluate(()=>{
   setMap('vila');player.pos.set(-14.5,0,VZ+28.1);tod=13;for(let i=0;i<3;i++)atualizarSomente(['fazenda','vida-de-bairro'],.016);const S=VILA_GRILL;mission=null;uiMode=null;
   if(!S.vendor||!S.dog)throw Error('scene not built');
   const day={visible:S.vendor.e.p.group.visible,cart:S.vendor.e.cartM.visible,furniture:S.furniture.visible,clients:S.clients.filter(e=>e.p.group.visible).length,colliders:S.cols.filter(c=>colliders.includes(c)).length,buy:vendorInteraction()?.label||null};
   const before=colliders.slice();tod=20;updateExtras(.016);updateGrillScene(.016);
   const night={visible:S.vendor.e.p.group.visible,cart:S.vendor.e.cartM.visible,furniture:S.furniture.visible,clients:S.clients.filter(e=>e.p.group.visible).length,colliders:S.cols.filter(c=>colliders.includes(c)).length,buy:vendorInteraction()?.label||null};
   const weekly=[],pool=S.clients.map(e=>e.p.group.uuid),oldDay=LIFE.day;
   for(let day=1;day<=7;day++){LIFE.day=day;tod=20;updateExtras(.016);weekly.push({day,counts:[0,1,2].map(t=>S.clients.filter(e=>e.grillTable===t&&e.p.group.visible).length)});}
   LIFE.day=5;tod=22.3;updateExtras(.016);const fridayLate=S.clients.filter(e=>e.p.group.visible).length;
   LIFE.day=1;updateExtras(.016);const mondayLate=S.clients.filter(e=>e.p.group.visible).length;
   const origPos=player.pos.clone();player.pos.set(100,0,VZ+30);updateExtras(.016);const far=S.clients.filter(e=>e.p.group.visible).length;
   player.pos.copy(origPos);LIFE.day=oldDay;tod=20;updateExtras(.016);
   const stable=pool.every((id,i)=>S.clients[i].p.group.uuid===id),batches=S.furniture.children.filter(m=>m.isMesh).length;
   const path=[];for(let x=-38;x<=-7;x+=.25){for(const z of[26.6,27.1,27.6,28.1])path.push({x,z,newBlocked:S.cols.some(c=>circleAABB(x,VZ+z,.35,c))});}
   const overlaps=S.cols.flatMap(c=>before.filter(o=>c.minX<o.maxX&&c.maxX>o.minX&&c.minZ<o.maxZ&&c.maxZ>o.minZ));
   const onRoad=S.cols.some(c=>{for(let x=c.minX;x<=c.maxX;x+=.2)for(let z=c.minZ;z<=c.maxZ;z+=.2)if(trafficRoad(x,z)||z<VZ+28.5)return true;return false;});
   const orig=player.hp=50;money=100;const act=getInteraction();act.fn();const purchase={label:act.label,money,hp:player.hp};
   player.pos.set(-8,0,VZ+30);S.elapsed=200;updateGrillScene(.1);let snatch=false,started=false,unsafe=false,reached=false,ended=false,coordinates=[];
   for(let i=0;i<70;i++){
     T+=.1;updateGrillScene(.1);started||=S.phase!=='idle';snatch||=S.skewer.visible;reached||=S.phase==='chase';
     if(S.phase!=='idle'){const p=S.vendor.e.pos,d=S.dog.pos;unsafe||=trafficRoad(p.x,p.z)||trafficRoad(d.x,d.z)||p.z<VZ+28.5||d.z<VZ+28.5||S.cols.some(c=>circleAABB(p.x,p.z,.15,c)||circleAABB(d.x,d.z,.11,c));if(i%5===0)coordinates.push([i,S.phase,p.x,p.z-VZ,d.x,d.z-VZ]);}
     if(started&&S.phase==='idle'){ended=true;break;}
   }
   const event={started,snatch,reached,ended,unsafe,coords:coordinates,doneDay:S.doneDay,position:S.vendor.e.pos.toArray()};
   S.elapsed=200;updateGrillScene(.1);const cooldown=S.phase==='idle';tod=13;updateExtras(.016);updateGrillScene(.016);const closed=S.cols.filter(c=>colliders.includes(c)).length===0&&!S.furniture.visible&&!S.dog.group.visible;
   return{day,night,weekly,fridayLate,mondayLate,far,stable,batches,onRoad,overlaps:overlaps.length,walkBlocked:path.filter(p=>p.newBlocked).length,purchase,event,cooldown,closed};
});console.log(JSON.stringify({seed,...report}));
assert.deepEqual(report.day,{visible:false,cart:false,furniture:false,clients:0,colliders:0,buy:null});
assert(report.night.visible&&report.night.cart&&report.night.furniture&&report.night.clients===6&&report.night.colliders===10&&report.night.buy==='E — Comprar espetinho ($5)');
assert.deepEqual(report.weekly.map(r=>r.counts),[[3,2,1],[2,1,1],[1,0,0],[2,2,1],[3,2,1],[3,1,1],[2,1,0]]);
assert(report.fridayLate===6&&report.mondayLate<6&&report.far===0&&report.stable&&report.batches<=8);
assert(!report.onRoad&&!report.overlaps&&!report.walkBlocked);assert.deepEqual(report.purchase,{label:'E — Comprar espetinho ($5)',money:95,hp:65});
assert(report.event.started&&report.event.snatch&&report.event.reached&&report.event.ended&&!report.event.unsafe&&report.cooldown&&report.closed);assert.deepEqual(errors,[]);
if(seed===20261215){
 for(const [name,tod] of[['dia',13],['noite',20],['evento',20]]){const data=await page.evaluate(({tod,name})=>{
 __game.setTime(tod);__game.setWeather(0);player.pos.set(-7,0,VZ+27.5);player.group.visible=false;updateExtras(.016);updateGrillScene(.016);if(name==='evento'){VILA_GRILL.doneDay=-1;VILA_GRILL.elapsed=200;updateGrillScene(.1);for(let i=0;i<22;i++){T+=.1;updateGrillScene(.1);}}camera.position.set(name==='evento'?-11:-6,3.5,VZ+(name==='evento'?29:26));camera.lookAt(-13.2,1.25,VZ+33.8);camera.updateMatrixWorld(true);renderer.setPixelRatio(1);renderer.setSize(960,540,false);camera.aspect=960/540;camera.updateProjectionMatrix();renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');},{tod,name});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));}
}
all.push({seed,...report});await page.close();}
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(all,null,2));
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
