'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),out=path.join(root,'qa-vida');fs.mkdirSync(out,{recursive:true});
(async()=>{const server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.mp3':'audio/mpeg','.glb':'model/gltf-binary'}[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}}).listen(0,'127.0.0.1');await new Promise(r=>server.on('listening',r));let browser;
try{browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const results=[];
for(const seed of [20261222,4193]){
const page=await browser.newPage({viewport:{width:960,height:540}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(({seed})=>{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'vila',story:2,money:147,tod:13,st:{intro:true}}));},{seed});
await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:100000});await page.waitForFunction(()=>window.__game,null,{timeout:100000});await page.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});await page.locator('#btnCont').click();await page.waitForTimeout(1100);
const report=await page.evaluate(()=>{
  setMap('vila');if(indoor){throw Error('inside');}
  tod=13;player.pos.set(23,0,VZ+7);for(let a=0;a<3;a++)atualizarSomente(['fazenda','vida-de-bairro','elevadores-da-oficina'],.016);
  if(!shopReady||SHOP.lifts.length!==3||!life2Ready)throw Error('world missing '+shopReady+' '+SHOP.lifts.length+' '+life2Ready);
  const s={at:'oficina',dz:6,n:3,obj:'Conserte os carros do pátio'};
  const m={data:{actors:{},cars:{}}};STEP.repair.start(m,s);const repairs=[];
  for(const r of m.data.rep){keys.KeyE=false;STEP.repair.update(m,s,.016);
    player.pos.set(r.v.pos.x,0,r.v.pos.z+2);
    // Testa ponto de aproximação pelos colisores reais: caminho central do box.
    const blocked=colliders.some(c=>circleAABB(player.pos.x,player.pos.z,.35,c));
    keys.KeyE=true;STEP.repair.update(m,s,.016);keys.KeyE=false;
    if(!RMG.on||RMG.r!==r)throw Error('repair failed opening '+r.v.pos.x);
    for(let i=0;i<3;i++){RMG.st.pos=RMG.st.z0+RMG.st.zone/2;rmgInput('Space');}
    if(RMG.st.k==='wires')for(const key of RMG.st.seq.slice())rmgInput(key);
    else for(let i=0;i<15&&RMG.on;i++)rmgInput('Space');
    for(let i=0;i<130;i++)updateLifts(1/60);
    repairs.push({x:r.v.pos.x,blocked,done:r.p>=2.5&&r.v.hp===r.v.maxHp,lift:r.lift.y});
  }
  const completed=STEP.repair.update(m,s,.016),sameActors=vehicles.length;
  player.pos.set(79,0,VZ-4);__game.setWeather(0);updateExtras(.016);KIDBALL.t=0;KIDBALL.goals=[0,0];
  let maxJump=0,prev=KIDBALL.kids.map(k=>k.pos.clone());const sample=[];
  for(let i=0;i<600;i++){updateVilaFootball(.1);if(i>1)KIDBALL.kids.forEach((k,j)=>{maxJump=Math.max(maxJump,prev[j].distanceTo(k.pos));prev[j].copy(k.pos);});if(i%90===0)sample.push([KIDBALL.t,KIDBALL.ball.position.x,KIDBALL.ball.position.z-VZ]);}
  const teams=KIDBALL.kids.map(k=>k.p.look.shirt);
  player.pos.set(39,0,VZ+15);updateVilaMotoTaxi(.016);
  const stand=mapGroups.vila.getObjectByName('Ponto de mototáxi: abrigo e frota');
  const moto={models:stand.children.filter(o=>o.isInstancedMesh).length,instances:stand.children.filter(o=>o.isInstancedMesh).reduce((n,o)=>n+o.count,0),waiter:vilaTaxiWaiter.group.visible,trafficDelta:vehicles.length-sameActors};
  return{repairs,completed,football:{goals:KIDBALL.goals,teams,maxJump,sample},moto,colliders:colliders.length};
});assert.equal(report.completed,true);assert(report.repairs.every(r=>r.done&&!r.blocked&&r.lift===0));assert.deepEqual(report.football.goals,[1,1]);assert(report.football.maxJump<1);assert(report.moto.waiter&&report.moto.instances>50&&report.moto.trafficDelta===0);assert.deepEqual(errors,[]);
if(seed===20261222){
for(const [name,x,z,y,lookX,lookZ,lookY] of [['oficina',23,4,2.5,23,-12,1.4],['mototaxi',45,18,2.6,39,11,1.4],['futebol',80,4,5,79,-15,0.8]]){
 const data=await page.evaluate(({x,z,y,lookX,lookZ,lookY})=>{player.pos.set(x,0,VZ+z);updateExtras(.016);updateVilaMotoTaxi(.016);camera.position.set(x,y,VZ+z);camera.lookAt(lookX,lookY,VZ+lookZ);camera.updateMatrixWorld(true);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');},{x,z,y,lookX,lookZ,lookY});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
 }
}
results.push({seed,...report,errors});console.log(JSON.stringify(results.at(-1)));await page.close();
}fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(results,null,2));}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
