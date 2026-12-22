'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa-sinais');fs.mkdirSync(out,{recursive:true});
(async()=>{let b;const s=http.createServer((req,res)=>{
 const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html');
 if(!f.startsWith(root+path.sep))return res.writeHead(403).end();
 try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end()}
 }).listen(0,'127.0.0.1');await new Promise(r=>s.on('listening',r));
 try{
 b=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const rows=[];
 for(const seed of [20261222,4193]){
 const pg=await b.newPage({viewport:{width:1000,height:640}}),err=[];
 pg.on('pageerror',e=>err.push(e.message));
 await pg.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 await pg.addInitScript(({seed})=>{let n=seed;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'vila',story:20,money:147,tod:13,st:{intro:true}}));},{seed});
 await pg.goto('http://127.0.0.1:'+s.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>window.__game,null,{timeout:90000});await pg.evaluate(()=>{requestLock=()=>{};initAudio=()=>{}});await pg.locator('#btnCont').click();
 const r=await pg.evaluate(()=>{
  const list=[];for(const g of [portoGroup,mapGroups.vila,mapGroups.sertao])g.traverse(n=>{if(n.name==='Sinalização comunitária de buraco')list.push(n.userData)});
  const checks=list.map(({hole,sign,region,along})=>({hole,sign,region,along,holeExists:TERR.holes.some(h=>h.x===hole.x&&h.z===hole.z),signOffRoad:[[0,0],[-.55,-.55],[-.55,.55],[.55,-.55],[.55,.55]].every(([dx,dz])=>!trafficRoad(sign.x+dx,sign.z+dz)),signClear:!colliders.some(c=>circleAABB(sign.x,sign.z,.85,c))}));
  return{checks,holes:TERR.holes.length,story,money,colliders:colliders.length};
 });
 assert.equal(r.holes,172);assert.equal(r.story,20);assert.equal(r.money,147);
 assert(r.checks.length>0&&r.checks.length<=3);assert.equal(new Set(r.checks.map(x=>x.region)).size,r.checks.length);assert(r.checks.every(c=>c.holeExists&&c.signOffRoad&&c.signClear));
 for(const c of r.checks){const img=await pg.evaluate(({hole,sign,region,along})=>{setMap(region);tod=13;updateEnv();player.group.visible=false;camera.position.set(sign.x-along.x*4+(hole.x-sign.x)*.3,groundY(sign.x,sign.z)+2.1,sign.z-along.z*4+(hole.z-sign.z)*.3);camera.lookAt((hole.x+sign.x)/2,groundY(hole.x,hole.z)+.3,(hole.z+sign.z)/2);camera.updateMatrixWorld(true);renderizarMundo(atualizarCameraTraçada());return renderer.domElement.toDataURL('image/png').split(',')[1]},c);fs.writeFileSync(path.join(out,seed+'-'+c.region+'.png'),Buffer.from(img,'base64'))}
 assert.deepEqual(err,[]);rows.push(r);await pg.close();
 }
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
 }finally{if(b)await b.close();s.close()}})().catch(e=>{console.error(e);process.exitCode=1});
