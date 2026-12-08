'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true});
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')), label=process.argv[3]||'atual';
(async()=>{
 const server=http.createServer((req,res)=>{
   const u=new URL(req.url,'http://localhost');
   const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
   if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
   const t={'.js':'text/javascript','.html':'text/html','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'}[path.extname(f)];
   try{res.setHeader('Content-Type',t||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 let browser;
 try{
 browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1000,height:720}}), errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{let n=Number(new URLSearchParams(location.search).get("probeSeed"))||20261207;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296); window.requestAnimationFrame=()=>0;});
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?probeSeed='+(process.env.BSL_CV_SEED||20261207)+(process.env.BSL_CV_NO_PICS?'&noPics':''),{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});
  const result=await page.evaluate(async()=>{
   renderer.setPixelRatio(1);renderer.setSize(1000,720,false);
   __game.setTime(13);__game.setWeather(0);setMap('porto');
   const s=SHOPS_AT.house,room=INTERIORS.house,lot=shopRects.find(a=>a[5]==='house');
   if(!s||!room||!lot)throw new Error('Apê do Lucas ausente');
   const shell=(l,y)=>solid.find(m=>m.isMesh&&Array.isArray(m.material)&&
     Math.abs(m.position.x-l[0]-l[2]/2)<1e-6&&Math.abs(m.position.z-l[1]-l[3]/2)<1e-6&&Math.abs(m.position.y-y)<1e-6);
   const low=shell(lot,2.45), up=shell(lot,6.45);
   if(!low||!up)throw new Error('Falha ao localizar os dois andares');
   const mats=m=>m.material.map(a=>{const im=a.map?.image;return [a.color.getHex(),im?.width,im?.height,a.map?.magFilter,a.map?.minFilter]});
   const shape=m=>[m.position.toArray(),[...m.geometry.attributes.position.array],[...m.geometry.attributes.uv.array],m.geometry.groups];
   const neighbors=shopRects.filter(l=>l!==lot).map(l=>[l,shell(l,2.45)?mats(shell(l,2.45)):null]);
   const pictures={},calls={};
   const population={peds:peds.map(p=>[...p.pos.toArray(),p.role]),cars:vehicles.map(v=>[...v.pos.toArray(),v.type,v.mode])};
   const x=low.position.x,z=low.position.z;
   for(const [k,px,py,pz] of [['frente',s.x+9,3.8,s.z],['lado',s.x+7,4.1,s.z+10],['fundos',x-17,5,z-4]]){
     camera.position.set(px,py,pz);camera.lookAt(x,3,z);
     sun.position.set(x+65,90,z+35);sun.target.position.set(x,0,z);
     renderizarMundo(atualizarCameraTraçada());
     calls[k]=renderer.info.render.calls;pictures[k]=renderer.domElement.toDataURL('image/png').split(',')[1];
   }
   const access={shop:s,spawn:spawnPoint(),room:[room.w,room.d,room.h,room.spawn,room.exit]};
   const snapshots=[],snap=()=>({map:curMap,room:indoor,at:[player.pos.x,player.pos.z]});
   const place=(p)=>{player.pos.set(p.x,groundY(p.x,p.z),p.z);player.vel.set(0,0,0);player.onGround=true;};
   started=true;place(s);camYaw=s.face;
   const prompt=getInteraction();prompt?.fn?.();await new Promise(r=>setTimeout(r,575));snapshots.push(snap());
   place(room.exit);const exit=getInteraction();exit?.fn?.();await new Promise(r=>setTimeout(r,575));snapshots.push(snap());
   saveGame(true);
   const saved=readSave(),keys=Object.keys(localStorage);
   setMap('vila');if(saved)applySave(saved);snapshots.push(snap());localStorage.clear();
   return {pictures,calls,population,low:mats(low),up:mats(up),lowShape:shape(low),upShape:shape(up),lot,neighbors,access,snapshots,
     prompt:prompt?.label,exit:exit?.label,colliders,save:{keys,map:saved?.map,fields:Object.keys(saved||{})}};
  });
  for(const [kind,data] of Object.entries(result.pictures))fs.writeFileSync(path.join(out,label+'-'+kind+'.png'),Buffer.from(data,'base64'));
  delete result.pictures;
  result.errors=errors;
  fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  if(errors.length)process.exitCode=1;
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
