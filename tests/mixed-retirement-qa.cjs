'use strict';
const fs=require('fs'), http=require('http'), path=require('path');
const { chromium }=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const srv=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://127.0.0.1');
   const file=path.join(root,url.pathname==='/'?'index.html':url.pathname);
   if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
   try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'text/plain');res.end(fs.readFileSync(file));}catch(e){res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');
 await new Promise(r=>srv.on('listening',r));
 let browser;
 try{
   browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
   const page=await browser.newPage({viewport:{width:640,height:360}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
     window.requestAnimationFrame=()=>0;
     window.renderAudit={faceDisposed:0,sharedDisposed:0};
     let seed=20261204;
     Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
     localStorage.setItem('bc_gfx','1');
   });
   await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
   await page.goto('http://127.0.0.1:'+srv.address().port+'/?mode=laboratory&cenario=transito',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>started&&player.car,null,{timeout:80000,polling:100});
   const session=await page.context().newCDPSession(page);
   const sample=()=>page.evaluate(()=>({worldVehicles:vehicles.length,...renderer.info.memory,programs:renderer.info.programs.length}));
   const result={};
   for(const type of ['popular','truck','moto','bus','carreta','ambulance']){
     const snapshots=[];
     for(let i=0;i<7;i++){
       await page.evaluate(type=>{
         const x=84,z=-142.2,y=groundY(x,z);
         const eye=new THREE.PerspectiveCamera(50,16/9,.1,150);
         eye.position.set(x+7,y+8,z+9);eye.lookAt(x,y+1,z);
         const npc=spawnVehicle({x,z,heading:0,type,mode:'route',fixed:true,color:0x1a5fd0});
         if(npc.type!==type)throw Error('Unexpected vehicle type: '+npc.type);
         // O pneu usa cache fora do ciclo de cada unidade. Não pode ser descartado.
         const shared=npc.parts.wheels[0].w.geometry;
         const sharedDispose=()=>window.renderAudit.sharedDisposed++;
         shared.addEventListener('dispose',sharedDispose);
         if(npc.parts.rider){
           npc.parts.rider.group.visible=true;
           for(const map of npc.parts.rider.ownFaceRender.filter(x=>x.isTexture))
             map.addEventListener('dispose',()=>window.renderAudit.faceDisposed++);
         }
         npc.pos.y=y;
         renderer.render(scene,eye);
         removeVehicle(npc);
         shared.removeEventListener('dispose',sharedDispose);
         renderer.render(scene,eye);
       },type);
       if(i===0||i===3||i===6){await session.send('HeapProfiler.collectGarbage');snapshots.push({cycles:i+1,...await sample()});}
     }
     result[type]=snapshots;
   }
   const assert=require('node:assert/strict'); assert.deepEqual(errors,[]);
   assert(Object.values(result).flat().every(r=>r.worldVehicles===result.bus[0].worldVehicles),'Frota deve permanecer constante');
   for(const [type,snapshots] of Object.entries(result))
     assert(snapshots.every(r=>r.geometries===snapshots[0].geometries),type+' retém geometria a cada retirada');
   const audit=await page.evaluate(()=>window.renderAudit);
   assert.deepEqual(audit,{faceDisposed:28,sharedDisposed:0});
   console.log(JSON.stringify({result,errors,audit,browser:browser.version()}));
 }finally{if(browser)await browser.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
