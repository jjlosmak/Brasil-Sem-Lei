'use strict';
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('playwright');
const crypto=require('node:crypto');
const three=require.resolve('three/build/three.min.js');
const builds=[path.resolve(process.argv[2]||'../candidate'),path.resolve(__dirname,'..')];
let root;const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f))}catch{return res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r)); const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});const out=[];
try{
 for(const [b,build] of builds.entries()){
  root=path.resolve(build);const c=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1});const p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:three,contentType:'text/javascript'}));
  await p.addInitScript(gfx=>{let s=20261207;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);localStorage.setItem('santaesperanca_save_v1',JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map:'porto'}));localStorage.setItem('bc_gfx',gfx);window.qaRaf=[];requestAnimationFrame=f=>(qaRaf.push(f),qaRaf.length);},process.env.GFX||'1');
  await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
  await p.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};document.querySelector('#btnCont').click();paused=true;setWeather(0,true);tod=14;updateEnv();});
  const data=await p.evaluate(()=>{
    const labels=new Map([[player.group,'player'],[portoGroup,'portoGroup'],[mapGroups.vila,'vila'],[mapGroups.sertao,'sertao']]);
    vehicles.forEach(v=>labels.set(v.mesh,'vehicle:'+v.type));peds.forEach(v=>labels.set(v.group,'ped:'+v.role));
    const classify=o=>{let x=o;while(x&&x!==scene){if(labels.has(x))return [labels.get(x),x];if(x.parent===scene)return ['world:'+x.type,x];x=x.parent;}return ['other',o]};
    const mats=m=>{const k=m.color?.getHexString()||'';return m.type+':'+k+(m.map?':tex':'')+(m.transparent?':alpha':'');};
    const shots=[];
    // use actual game camera, fixed start pose and world; no auto frame advancement
    for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
      camYaw=yaw;camPitch=.22;camInit=false;
      // update only graphics-related actor visibility without advancing the simulation
      updateCamera(.016);updateVehicles(0);updatePeds(0);placeSky();updateLampGlow(.016);
      const rc=atualizarCameraTraçada(); const by={}, groups={}, signature={};const original=renderer.renderBufferDirect;
      renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,group){
        const [cat,top]=classify(obj);const count=group?group.count:geo.index?geo.index.count:geo.attributes.position.count;const tris=count/3*(obj.isInstancedMesh?obj.count:1);
        const key=cat.split(':')[0];const entry=by[key]??(by[key]={calls:0,triangles:0});entry.calls++;entry.triangles+=tris;
        const groupKey=cat+':'+top.id;const item=groups[groupKey]??(groups[groupKey]={cat,id:top.id,name:top.name,position:top.position.toArray(),calls:0,triangles:0,meshes:{}});item.calls++;item.triangles+=tris;
        const sig=geo.type+'|'+mats(mat)+'|'+obj.isInstancedMesh;item.meshes[sig]=(item.meshes[sig]||0)+1;
        signature[cat+'|'+sig]=(signature[cat+'|'+sig]||0)+1;
        return original.call(this,cam,sc,geo,mat,obj,group);
      };
      try{renderizarMundo(rc);}finally{renderer.renderBufferDirect=original}
      const raw={...renderer.info.render};
      const sum=Object.values(by).reduce((s,v)=>s+v.calls,0);
      shots.push({png:renderer.domElement.toDataURL('image/png'),yaw,camera:camera.position.toArray(),player:player.pos.toArray(),raw,sum,by,groups:Object.values(groups).sort((a,b)=>b.calls-a.calls).slice(0,60),signature});
    }
    return {map:curMap,vehicles:vehicles.length,peds:peds.length,colliders:colliders.length,canvas:[renderer.domElement.width,renderer.domElement.height],shots};
  });
  for(const [i,s] of data.shots.entries()){s.pngHash=crypto.createHash('sha256').update(Buffer.from(s.png.split(',')[1],'base64')).digest('hex');delete s.png;delete s.groups;delete s.signature;}out.push({build:b?'pilot':'baseline',errors,...data});console.log(build,errors,data.shots.map(x=>({calls:x.raw.calls,vehicle:x.by.vehicle.calls,hash:x.pngHash})));
  await c.close();
 }
const [a,b]=out;assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);assert.deepEqual([a.map,a.vehicles,a.peds,a.colliders,a.canvas],[b.map,b.vehicles,b.peds,b.colliders,b.canvas]);for(let i=0;i<a.shots.length;i++){assert.equal(a.shots[i].pngHash,b.shots[i].pngHash,'visual parity angle '+i);assert.equal(a.shots[i].raw.triangles,b.shots[i].raw.triangles);assert.ok(b.shots[i].raw.calls<a.shots[i].raw.calls);}
fs.writeFileSync(path.join(__dirname,'performance-render-results-'+(process.env.GFX||'1')+'.json'),JSON.stringify(out,null,2));console.log('PASS');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
