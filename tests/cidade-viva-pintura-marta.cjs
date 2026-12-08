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
   const W=1000,H=720,O=VZ;
   renderer.setPixelRatio(1);renderer.setSize(W,H,false);
   __game.setTime(13);__game.setWeather(0);setMap('vila');
   const R=INTERIORS.marta_house, doors=DOORS.filter(d=>d.id==='marta_house');
   const box=colliders.find(b=>b.minZ===O+28&&b.minX<=17&&b.maxX>=17);
   const nearby=colliders.filter(b=>b!==box&&b.minX<31&&b.maxX>2&&b.minZ<O+47&&b.maxZ>O+24);
   const samples=[];
   for(let i=box.minX;i<=box.maxX;i+=.2)for(let j=box.minZ;j<=box.maxZ;j+=.2)if(trafficRoad(i,j))samples.push([i,j-O]);
   const bound=[box.minX,box.maxX,box.minZ-O,box.maxZ-O];
   const overlap=nearby.filter(b=>b.minX<box.maxX&&b.maxX>box.minX&&b.minZ<box.maxZ&&b.maxZ>box.minZ);
   const clear=({x,z})=>!colliders.some(b=>circleAABB(x,z,.35,b));
   const access={doors,respawn:MAPS.vila.respawn,route:MAPS.vila.route,arrive:MAPS.vila.arriveCar,interior:[R.w,R.d,R.h,R.spawn,R.exit],spots:R.spots.map(({x,z,r,label})=>({x,z,r,label}))};
   const anchors={};
   for(const [key,loc] of Object.entries({porta:doors[1],garagem:doors[0],retornoGaragem:{x:13.95,z:O+26.4},respawn:access.respawn,spawnInterior:R.spawn,exitInterior:R.exit,
      cenaSala:{x:R.ox-2.2,z:R.oz-.6},cenaCozinha:{x:R.ox+3.7,z:R.oz-.35},cenaVisita:{x:R.ox+1.5,z:R.oz+1.2}})){anchors[key]=clear(loc);}
   const wall=solid.find(m=>Math.abs(m.position.x-(box.minX+box.maxX)/2)<1e-7&&Math.abs(m.position.z-(box.minZ+box.maxZ)/2)<1e-7&&m.geometry?.attributes?.uv);
   if(!wall?.material?.map)throw new Error('Parede da Casa 12 não encontrada');
   const geometry=[...wall.geometry.attributes.position.array,...wall.geometry.attributes.uv.array];
   const tex=wall.material.map;
   const atlas=[tex.image.width,tex.image.height,tex.magFilter,tex.minFilter];
   const pictures={},calls={};
   if(!new URLSearchParams(location.search).has('noPics')) {
     player.pos.set(17,0,O+26.6);player.group.position.copy(player.pos);player.group.rotation.y=Math.PI;
     // Isolar a fachada no comparativo: figurantes e carros variam com os UUIDs do Three.
     // Restaurar antes das interações reais; nenhuma alteração no runtime.
     const moving=[...peds.map(p=>p.group),...vehicles.map(v=>v.mesh)].filter(Boolean);
     const flags=moving.map(m=>m.visible);
     moving.forEach(m=>m.visible=false);
     for(const [key,x,y,z] of [['frente',17,2.8,18],['direita',30,6.6,24],['esquerda',2,5.3,33],['fundos',26,7.1,44]]) {
      const c=new THREE.PerspectiveCamera(48,W/H,.1,180);c.position.set(x,y,O+z);c.lookAt(17,2,O+32);
      sun.position.set(70,95,O-43);sun.target.position.set(17,0,O+32);renderizarMundo(c,false);
      calls[key]=renderer.info.render.calls;pictures[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
     }
     moving.forEach((m,i)=>m.visible=flags[i]);
   }
   const place=({x,z})=>{player.pos.set(x,groundY(x,z),z); player.vel.set(0,0,0);player.onGround=true;};
   const points=[];
   const step=()=>new Promise(r=>setTimeout(r,575));
   const snapshot=()=>({room:indoor,at:[player.pos.x,player.pos.z],clear:clear(player.pos)});
   started=true;
   place(access.respawn);camYaw=Math.PI;keys.KeyW=true;
   for(let i=0;i<15;i++) updatePlayer(1/60);
   delete keys.KeyW;
   const front=getInteraction();points.push(front?.label);front?.fn();await step();
   points.push(snapshot());
   place(R.exit);getInteraction()?.fn();await step();points.push(snapshot());
   place(doors[0]);const garage=getInteraction();points.push(garage?.label);garage?.fn();await step();
   points.push(snapshot());
   place(R.spots[1]);getInteraction()?.fn();await step();points.push(snapshot());
   const storyDef=STORY.find(m=>m.src?.n===2).src;
   place(doors[1]);const trigger={kind:'story',data:{}};
   STEP.interior.update(trigger,storyDef.steps[0],1/60);await step();
   const triggerAccepted=STEP.interior.update(trigger,storyDef.steps[0],1/60);
   const narrative={automatic:trigger.data.autoDoor===true,accepted:triggerAccepted===true,checkpoint:snapshot(),
      steps:storyDef.steps,visit:STORY.map(m=>m.src).filter(m=>m.steps.some(s=>s.tp?.room==='marta_house')).map(m=>m.steps.filter(s=>s.tp?.room==='marta_house'))};
   exitInterior();await step();
   // Save totalmente descartável, em perfil isolado.
   saveGame(true);
   const saved=readSave(),storeKeys=Object.keys(localStorage);
   setMap('porto');if(saved)applySave(saved);
   const save={keys:storeKeys,fields:Object.keys(saved||{}),map:curMap,restored:curMap===saved?.map};
   localStorage.clear();
   return {points,narrative,save,pictures,calls,atlas,geometry,bound,nearby,overlap,samples,anchors,access,colliders,stored:Object.keys(localStorage)};
  });
  for(const [kind,data] of Object.entries(result.pictures))fs.writeFileSync(path.join(out,label+'-'+kind+'.png'),Buffer.from(data,'base64'));
  delete result.pictures;
  result.errors=errors;
  fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  const {colliders,nearby,narrative,...short}=result;console.log(JSON.stringify({...short,narrative:{automatic:narrative.automatic,accepted:narrative.accepted,checkpoint:narrative.checkpoint},count:colliders.length}));
  if(errors.length)process.exitCode=1;
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
