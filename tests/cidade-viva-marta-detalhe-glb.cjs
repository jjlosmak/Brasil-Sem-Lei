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
  const hits=[];
  page.on('request',r=>{if(/marta-detalhe\.glb$|three-r128-GLTFLoader\.js$/.test(r.url()))hits.push(r.url().split('/').at(-1));});
  if(process.env.BSL_MARTA_FAIL==='1')await page.route('**/marta-detalhe.glb',r=>r.abort());
  await page.goto('http://127.0.0.1:'+server.address().port+'/?probeSeed='+(process.env.BSL_CV_SEED||20261207)+(process.env.BSL_CV_NO_PICS?'&noPics':'')+(process.env.BSL_CV_MATERIAL_STUDY?'&study':'')+(process.env.BSL_MARTA_GLB?'&cv-marta=detalhe-glb':''),{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000,polling:80});
  if(hits.length)throw new Error('Carregamento antes da visita');
  await page.evaluate(()=>{
    started=true;paused=false;uiMode=null;setMap('vila');
    const door=DOORS.filter(d=>d.id==='marta_house')[1];
    player.pos.set(door.x,.15,door.z);player.vel.set(0,0,0);
  });
  await page.keyboard.press('e');
  await page.waitForFunction(()=>indoor==='marta_house'&&!uiMode,null,{timeout:5000,polling:50});
  const scene=await page.evaluate(async()=>{
    const r=INTERIORS[indoor];const loaded=martaDetalheCarga?await martaDetalheCarga:false;
    const m=r.g.getObjectByName('Marta: detalhes Blender');
    const meshes=m?.children.filter(n=>n.isMesh).map(o=>({name:o.name,triangles:(o.geometry.index?.count??o.geometry.attributes.position.count)/3,col:o.geometry.hasAttribute('color')}))||[];
    return {loaded,meshes};
  });
  const assert=require('node:assert/strict');
  const enabled=!!process.env.BSL_MARTA_GLB,failed=process.env.BSL_MARTA_FAIL==='1';
  assert.equal(scene.loaded,enabled&&!failed);assert.equal(scene.meshes.length,enabled&&!failed?5:0);
  assert(scene.meshes.every(o=>o.col&&o.triangles>0));
  assert.deepEqual(hits,enabled?['three-r128-GLTFLoader.js','marta-detalhe.glb']:[]);
  await page.evaluate(()=>leaveInteriorNow());
  const result=await page.evaluate(async()=>{
   const W=1000,H=720,O=VZ;
   renderer.setPixelRatio(1);renderer.setSize(W,H,false);
   __game.setTime(13);__game.setWeather(0);setMap('vila');
   const R=INTERIORS.marta_house, doors=DOORS.filter(d=>d.id==='marta_house');
   const geo=room=>room.g.children.filter(o=>o.isMesh).map(o=>[
     o.geometry.type,o.geometry.parameters,o.position.toArray(),o.rotation.toArray(),o.geometry.attributes.position.count
   ]);
   const roomScope=Object.values(INTERIORS).filter(o=>o!==R).map(o=>[
     o.id,o.g.children.map(c=>c.material?.map?.image?.width??0)
   ]);
   const surfaces=R.g.children.filter(o=>o.isMesh).map(o=>({
     at:o.position.toArray(),type:o.geometry.type,size:o.material?.map?.image?.width??0,
     nearest:o.material?.map?.magFilter===THREE.NearestFilter,
     pixelMip:o.material?.map?.minFilter===THREE.NearestMipmapLinearFilter
   }));
   const worldState={rooms:roomScope,geometry:geo(R),peds:peds.map(p=>[p.pos.x,p.pos.z,p.role]),vehicles:vehicles.map(v=>[v.pos.x,v.pos.z,v.type])};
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
   R.g.visible=true;

   const materialStudy=(()=>{
     if(!new URLSearchParams(location.search).has('study'))return null;
     const mesh=label=>R.g.getObjectByName('Marta: '+label);
     const [fridge,stove,cabinet,filter,faucet]=['geladeira','fogão','gabinete da pia','filtro de barro','torneira do filtro'].map(mesh);
     const atlas=(o)=>{
       if(!o?.material?.map)return null;
       const t=o.material.map,uv=o.geometry.attributes.uv,n=o.geometry.attributes.normal;
       const c=t.image,g=c.getContext('2d'),sample=(x,y,w,h)=>{
         const a=g.getImageData(x,y,w,h).data,unique=new Set();
         for(let i=0;i<a.length;i+=4)unique.add(a[i]*65536+a[i+1]*256+a[i+2]);
         return unique.size;
       };
       const face=(axis)=>Array.from({length:uv.count},(_,i)=>i).filter(i=>
         axis==='front'?n.getZ(i)>.99:axis==='top'?n.getY(i)>.99:n.getZ(i)<.99&&n.getY(i)<.99).map(i=>uv.getX(i));
       return {w:c.width,h:c.height,smooth:c.width===128?sample(105,3,18,58):null,
         front:c.width===128?sample(2,1,60,62):null,textureColors:sample(0,0,c.width,c.height),
         frontUV:face('front'),sideUV:face('side'),topUV:face('top')};
     };
     const safeProp=(o)=>{
       if(!o)return false;
       const b=new THREE.Box3().setFromObject(o), base=new THREE.Box3().setFromObject(cabinet);
       return b.min.x>base.min.x&&b.max.x<base.max.x&&b.min.z>base.min.z&&b.max.z<base.max.z&&b.min.y>=1.115;
     };
     return {fridge:atlas(fridge),stove:atlas(stove),cabinet:atlas(cabinet),
       filter:atlas(filter),fitted:[safeProp(filter),safeProp(faucet)]};
   })();
   const pictures={},calls={};
   if(!new URLSearchParams(location.search).has('noPics')) {
     player.group.visible=false;
     const views=[['sala',-5.65,2.23,2.7,-3.5,1.28,-1.65],
       ['cozinha',2.4,2.30,-0.6,4.2,1.6,-4.86],
       ['gabriel',-6.45,2.15,-2.97,-4.65,1.00,-4.17],
       ['banheiro',-2.02,1.95,-2.95,-2.19,1.08,-4.79],
       ['lucas',3.68,2.2,1.16,5.28,1.04,3.54]];
     if(materialStudy)views.push(['detalhe',5.22,2.27,-2.98,5.27,1.39,-4.74]);
     for(const [key,x,y,z,tx,ty,tz] of views){
       const c=new THREE.PerspectiveCamera(65,W/H,.04,30);c.position.set(R.ox+x,y,R.oz+z);c.lookAt(R.ox+tx,ty,R.oz+tz);
       renderizarMundo(c,false);
       calls[key]=renderer.info.render.calls;pictures[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
     }
     player.group.visible=true;
   }
   R.g.visible=false;
   const rooms={entrada:[0,3.7],sala:[-2.2,-.6],cozinha:[3.7,-.35],mesa:[3.25,-1.35],
     pia:[4.45,-4.03],lucas:[4.05,.85],gabriel:[-5.9,-3.10],banheiro:[-2,-3.20],garagem:[-5.4,4.55],visita:[1.5,1.2]};
   const pass=(x,z)=>clear({x:R.ox+x,z:R.oz+z});
   const grid=new Set(['0,37']),queue=[[0,37]];
   for(let k=0;k<queue.length;k++){
     const [ix,iz]=queue[k];
     for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const a=ix+dx,b=iz+dz,key=a+','+b;
      if(Math.abs(a)>67||Math.abs(b)>52||grid.has(key)||!pass(a/10,b/10))continue;
      grid.add(key);queue.push([a,b]);
     }
   }
   const accessible=Object.fromEntries(Object.entries(rooms).map(([key,[x,z]])=>
     [key,{clear:pass(x,z),reachable:grid.has(Math.round(x*10)+','+Math.round(z*10))}]));
   const wall=R.g.getObjectByName('Marta: retorno da cozinha'),beam=R.g.getObjectByName('Marta: verga da cozinha');
   const ceiling=beam?new THREE.Box3().setFromObject(beam).min.y:null;
   const interiorBoxes=colliders.filter(c=>c.minX>R.ox-8&&c.maxX<R.ox+8&&c.minZ>R.oz-6&&c.maxZ<R.oz+6);
   const scenePoints=STORY.flatMap(m=>m.src?.steps??[]).filter(s=>s.tp?.room==='marta_house').map(s=>[s.tp.x,s.tp.z,pass(s.tp.x,s.tp.z)]);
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
   const walk=(x,z,yaw,n)=>{
     place({x:R.ox+x,z:R.oz+z});camYaw=yaw;
     keys.KeyW=true;for(let i=0;i<n;i++)updatePlayer(1/60);delete keys.KeyW;
     return [+(player.pos.x-R.ox).toFixed(3),+(player.pos.z-R.oz).toFixed(3)];
   };
   const walked={cozinha:walk(1.5,1.02,0,24),retorno:walk(-.55,1.02,0,25),
     quartoLucas:walk(2.15,1.9,-Math.PI/2,25),quartoGabriel:walk(-5.9,-1.5,0,25),banheiro:walk(-2,-1.5,0,25)};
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
   return {points,narrative,save,pictures,calls,surfaces,worldState,accessible,walked,scenePoints,interiorBoxes,ceiling,hasWall:!!wall,...(materialStudy?{materialStudy}:{}),bound,nearby,overlap,samples,anchors,access,colliders,stored:Object.keys(localStorage)};
  });
  for(const [kind,data] of Object.entries(result.pictures))fs.writeFileSync(path.join(out,label+'-'+kind+'.png'),Buffer.from(data,'base64'));
  delete result.pictures;
  result.errors=errors;result.pilot=scene;result.hits=hits;
  fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  const {colliders,interiorBoxes,nearby,narrative,...short}=result;console.log(JSON.stringify({label,count:colliders.length,pilot:scene,calls:short.calls,walked:short.walked,errors}));
  if(errors.length)process.exitCode=1;
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
