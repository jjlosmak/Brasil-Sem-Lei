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
     let seed=20261204;
     Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
     localStorage.setItem('bc_gfx','1');
   });
   await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
   await page.goto('http://127.0.0.1:'+srv.address().port+'/?mode=laboratory&cenario=transito',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>started&&player.car,null,{timeout:80000,polling:100});
   const session=await page.context().newCDPSession(page);
   const sample=()=>page.evaluate(()=>({worldVehicles:vehicles.length,...renderer.info.memory,programs:renderer.info.programs.length}));
   const cycle=()=>page.evaluate(()=>{
     window.busSignsDisposed??=0;
     const x=84, z=-142.2, y=groundY(x,z);
     const eye=new THREE.PerspectiveCamera(50,16/9,.1,150);
     eye.position.set(x+7,y+8,z+9);eye.lookAt(x,y+1,z);
     const npc=spawnVehicle({x,z,heading:0,type:'bus',mode:'parked',fixed:true,color:0x1a5fd0});
     const sign=npc.parts.det.children.find(n=>n.geometry?.parameters?.width===1.9 &&
       n.geometry.parameters.height===0.3);
     const map=sign?.material?.map;
     if(!map?.image?.toDataURL)throw Error('Letreiro original não encontrado');
     map.addEventListener('dispose',()=>window.busSignsDisposed++);
     const material=sign.material;
     const wheelMeshes=npc.parts.wheels.map(w=>w.w);
     window.busRenderDisposals??={planes:0,materials:0,shared:0};
     sign.geometry.addEventListener('dispose',()=>window.busRenderDisposals.planes++);
     material.addEventListener('dispose',()=>window.busRenderDisposals.materials++);
     for(const wheel of wheelMeshes){
       wheel.children.at(-1).geometry.addEventListener('dispose',()=>window.busRenderDisposals.planes++);
       wheel.geometry.addEventListener('dispose',()=>window.busRenderDisposals.shared++);
     }
     npc.pos.y=y;
     renderer.render(scene,eye);
     removeVehicle(npc);
     renderer.render(scene,eye);
   });
   const snapshots=[];
   for(let i=0;i<9;i++){
     await cycle();
     if(i===0||i===4||i===8){
       await session.send('HeapProfiler.collectGarbage');
       snapshots.push({cycles:i+1,...await sample()});
     }
   }
   const disposals=await page.evaluate(()=>({signs:window.busSignsDisposed,...window.busRenderDisposals}));
   console.log(JSON.stringify({browser:browser.version(),snapshots,disposals,errors}));
   const assert=require('node:assert/strict');
   assert.deepEqual(errors,[]);
   assert(snapshots.every(x=>x.worldVehicles===snapshots[0].worldVehicles),'Resíduo na frota');
   assert(snapshots.every(x=>x.geometries===snapshots[0].geometries),
     'Geometrias contabilizadas não devem crescer depois da primeira rodada');
   assert.deepEqual(disposals,{signs:9,planes:45,materials:9,shared:0},
     'Descartar apenas os aros e letreiros particulares de cada ônibus');
 }finally{if(browser)await browser.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
