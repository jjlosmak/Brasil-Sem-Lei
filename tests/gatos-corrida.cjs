'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const roots=[null,path.resolve(__dirname,'..')],out=path.join(roots[1],'qa-mesas');fs.mkdirSync(out,{recursive:true});
(async()=>{const server=http.createServer((req,res)=>{const parts=decodeURIComponent(new URL(req.url,'http://localhost').pathname).split('/');const root=roots[Number(parts[1])],file=root&&path.resolve(root,parts.slice(2).join('/')||'index.html');if(!file?.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.mp3':'audio/mpeg','.glb':'model/gltf-binary'}[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}}).listen(0,'127.0.0.1');await new Promise(r=>server.on('listening',r));let browser;
try{browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH||'/tmp/chromium'}:process.platform==='win32'?{channel:'msedge'}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const all=[];
for(const seed of [20261215,20261216]){
const page=await browser.newPage({viewport:{width:960,height:540}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(seed=>{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'vila',story:20,money:150,tod:13,st:{intro:true}}));},seed);
await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));await page.goto('http://127.0.0.1:'+server.address().port+'/1/',{waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(()=>window.__game,null,{timeout:90000});await page.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});await page.locator('#btnCont').click();await page.waitForTimeout(1000);
const report=await page.evaluate(()=>{
 setMap('vila');player.pos.set(-37,0,VZ+27.8);tod=13;for(let i=0;i<3;i++)atualizarSomente(['fazenda','vida-de-bairro'],.016);
 const S=VILA_CATS;mission=null;uiMode=null;const streetCount=ANIMALS.filter(a=>a.kind==='cat'&&a.map==='vila').length;
 const witness=resEnt.jorge||peds.find(p=>p.role==='civ');if(!witness)throw Error('no witness');
 witness.pos.set(-39.5,0,VZ+28.1);witness.inside=false;witness.eventBusy=false;witness.talking=false;witness.down=0;witness.group.visible=true;
 const mods=vehicles.filter(v=>regionOf(v.pos.x,v.pos.z)==='vila').map(v=>[v,v.pos.clone(),v.speed]);for(const [v] of mods)v.pos.x+=2000;
 const testV=mods[0][0];testV.pos.set(-40,0,VZ+20);testV.speed=8;
 S.nearT=200;updateVilaStreetCat(.1);const blocked=S.phase==='idle'&&!catCrossTrafficSafe();
 testV.pos.x+=2000;
 const route=catWalkClear(),safe=catCrossTrafficSafe();S.checkT=0;updateVilaStreetCat(.1);let launched=S.phase==='cross',roadFrames=0,collision=false,maxStep=0,prev=S.street.pos.clone();
 for(let i=0;i<55;i++){T+=.1;updateVilaStreetCat(.1);const a=S.street;roadFrames+=trafficRoad(a.pos.x,a.pos.z)?1:0;collision||=colliders.some(c=>circleAABB(a.pos.x,a.pos.z,.16,c));maxStep=Math.max(maxStep,prev.distanceTo(a.pos));prev.copy(a.pos);}
 const ended=S.phase==='idle'&&S.side===-1&&!trafficRoad(S.street.pos.x,S.street.pos.z),reactions=S.reactions,reactionText=bubbles.some(b=>b.el.textContent.includes('bichano')),day=S.doneDay;
 S.nearT=200;updateVilaStreetCat(.1);const cooldown=S.phase==='idle';
 // Novo dia simulado para testar retirada quando uma ameaça surge após a entrada.
 S.doneDay=-1;S.nearT=200;S.checkT=0;updateVilaStreetCat(.1);for(let i=0;i<8;i++)updateVilaStreetCat(.1);
 testV.pos.set(-40,0,VZ+20);updateVilaStreetCat(.1);const retreat=S.phase==='retreat'||S.phase==='idle';for(let i=0;i<42;i++)updateVilaStreetCat(.1);
 const retreated=S.phase==='idle'&&!trafficRoad(S.street.pos.x,S.street.pos.z);
 for(const [v,pos,speed] of mods){v.pos.copy(pos);v.speed=speed;}
 // A mesma laje verificada pelo raycast e por várias posições reais da animação.
 const r=S.roofPath,roof=S.roof;let roofSafe=!!roof,roofVisible=false,maxRoof=0;
 if(roof){player.pos.set(r.x,0,r.z+13);updateVilaRoofCat(.1);roofVisible=roof.group.visible;for(let i=0;i<100;i++){T+=.1;updateVilaRoofCat(.1);maxRoof=Math.max(maxRoof,Math.abs(roof.pos.x-r.x));roofSafe&&=Math.abs(roof.pos.x-r.lot.x)<r.lot.w/2-.8&&Math.abs(roof.pos.z-r.lot.z)<r.lot.d/2-.8&&Math.abs(roof.pos.y-r.y-.013)<.015;}}
 tod=23;updateVilaRoofCat(.1);const roofNight=roof?roof.group.visible:null;
 return{streetCount,route,safe,blocked,launched,ended,reactions,reactionText,roadFrames,collision,maxStep,cooldown,retreat,retreated,roof:r,roofSafe,roofVisible,roofNight,maxRoof,colliders:colliders.length};
});console.log(JSON.stringify({seed,...report}));
assert(report.streetCount===1&&report.route&&report.safe&&report.blocked&&report.launched&&report.ended&&report.reactions===1&&report.reactionText&&report.roadFrames>15&&!report.collision&&report.maxStep>=.6&&report.maxStep<.7&&report.cooldown&&report.retreat&&report.retreated);
assert(report.roof&&report.roofSafe&&report.roofVisible&&!report.roofNight&&report.maxRoof<=1.001);
assert.deepEqual(errors,[]);
if(seed===20261215){
 for(const name of['rua','laje']){
  const data=await page.evaluate(name=>{
   setMap('vila');__game.setTime(13);__game.setWeather(0);const S=VILA_CATS;
   if(name==='rua'){
     player.pos.set(-37,0,VZ+27.8);const mods=vehicles.filter(v=>regionOf(v.pos.x,v.pos.z)==='vila');for(const v of mods){v.pos.x+=2000;if(v.mesh)v.mesh.visible=false;}
     S.doneDay=-1;S.nearT=200;S.checkT=0;updateVilaStreetCat(.1);for(let i=0;i<18;i++){T+=.1;updateVilaStreetCat(.1);}
     camera.position.set(-34,1.9,VZ+23);camera.lookAt(S.street.pos.x,.4,S.street.pos.z);
   }else{
     const r=S.roofPath;player.pos.set(r.x,0,r.z+13);updateVilaRoofCat(.1);
     camera.position.set(r.x+3,r.y+1.7,r.z+3.4);camera.lookAt(S.roof.pos.x,r.y+.2,r.z);
   }
   player.group.visible=false;renderer.setPixelRatio(1);renderer.setSize(960,540,false);camera.aspect=960/540;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);renderer.render(scene,camera);
   return renderer.domElement.toDataURL('image/png');
  },name);
  fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
 }
}
all.push({seed,...report});await page.close();}
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(all,null,2));
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
