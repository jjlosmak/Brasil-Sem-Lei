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
  await page.addInitScript(()=>{let n=20261207;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296); window.requestAnimationFrame=()=>0;});
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});
  const result=await page.evaluate(()=>{
   const W=1000,H=720,O=SZ;
   renderer.setPixelRatio(1);renderer.setSize(W,H,false);
   __game.setTime(13);__game.setWeather(0);setMap('sertao');
   const records=colliders.map(b=>[b.minX,b.maxX,b.minZ-O,b.maxZ-O]);
   const nearby=records.filter(([a,b,c,d])=>a<45.6&&b>34.5&&c<22&&d>5);
   const samples=[];
   for(let x=36;x<=44.5;x+=.25)for(let z=5.25;z<=19.5;z+=.25)if(trafficRoad(x,O+z))samples.push([x,z]);
   const building=mapGroups.sertao.getObjectByName('Bar do Sertão');
   const boxes=building?new THREE.Box3().setFromObject(building):null;
   const bbox=boxes?[boxes.min.x,boxes.max.x,boxes.min.z-O,boxes.max.z-O,boxes.max.y]:null;
   const local=colliders.filter(b=>b.minX>36&&b.maxX<44.7&&b.minZ>O+5&&b.maxZ<O+20);
   const walked={};
   const place=(x,z)=>{player.pos.set(x,groundY(x,O+z),O+z);player.vel.set(0,0,0);player.onGround=true;};
   const walk=(x,z,yaw,steps)=>{place(x,z);camYaw=yaw;keys.KeyW=true;for(let i=0;i<steps;i++)updatePlayer(1/60);delete keys.KeyW;return [player.pos.x,+((player.pos.z-O).toFixed(3))];};
   if(building){
     walked.entrada=walk(40.77,5.35,Math.PI,56);
     walked.parede=walk(38.2,5.35,Math.PI,55);
     walked.anexo=walk(40.77,13.90,Math.PI,51);
     walked.banheiro=walk(40.77,16.15,Math.PI,31);
     walked.saida=walk(40.77,9.3,0,51);
     walked.lateral=walk(35.94,11,-Math.PI/2,38);
   }
   place(40.83,6.66);player.group.rotation.set(0,Math.PI,0);player.group.visible=true;
   const pictures={}, calls={};
   const render=(label,x,y,z,tx,ty,tz)=>{
     const c=new THREE.PerspectiveCamera(47,W/H,.1,180);
     c.position.set(x,y,O+z);c.lookAt(tx,ty,O+tz);
     sun.position.set(88,90,O-38);sun.target.position.set(40,0,O+13);
     renderizarMundo(c,false);
     calls[label]=renderer.info.render.calls;
     pictures[label]=renderer.domElement.toDataURL('image/png').split(',')[1];
   };
   render('frente',42,4.05,-6.8,40.5,1.85,11);
   render('leste',52,9.3,20,41,1.9,12);
   render('oeste',29,9.6,16,39.8,1.9,12);
   render('fundos',37,6.4,28,40.6,1.8,14);
   if(building){
     player.group.visible=false; // câmera de inspeção, sem avatar tapando os móveis
     render('salao',40.8,2.33,7.94,40.4,1.18,13.58);
     render('servico',39.49,2.25,16.37,43.22,1.12,16.61);
     render('banheiro',39.55,2.13,18.09,43.25,.94,18.63);
     player.group.visible=true;
   }
   const anchors=Object.entries(building?.userData.pontosDeUso??{}).map(([key,{x,z}])=>{
     const r=.35, clear=!colliders.some(b=>circleAABB(x,z,r,b));
     return {key,x,z:+(z-O).toFixed(3),clear};
   });
   const clearance=(x,z)=>!colliders.some(b=>circleAABB(x,z+O,.35,b));
   const grid=new Set(['0,0']), queue=[[0,0]], step=.1;
   for(let k=0;k<queue.length;k++){
     const [i,j]=queue[k];
     for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
       const ii=i+di,jj=j+dj,key=ii+','+jj,x=40.75+ii*step,z=6.5+jj*step;
       if(x<36.43||x>44.25||z<6.5||z>19.2||grid.has(key)||!clearance(x,z))continue;
       grid.add(key);queue.push([ii,jj]);
     }
   }
   for(const a of anchors){
     a.reachable=grid.has(Math.round((a.x-40.75)/step)+','+Math.round((a.z-6.5)/step));
   }
   const access={samuel:DOORS.find(d=>d.id==='samuel_house'),arrive:MAPS.sertao.arriveCar,route:MAPS.sertao.route};
   return {nearby,samples,colliders:records,pictures,calls,bbox,local:local.length,walked,anchors,access,stored:Object.keys(localStorage)};
  });
  for(const [kind,data] of Object.entries(result.pictures))fs.writeFileSync(path.join(out,label+'-'+kind+'.png'),Buffer.from(data,'base64'));
  delete result.pictures;
  result.errors=errors;
  fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  const {colliders,...short}=result;console.log(JSON.stringify({...short,count:colliders.length}));
  if(errors.length)process.exitCode=1;
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
