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
  await page.addInitScript(()=>{let n=20261207;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);});
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});
  const result=await page.evaluate(()=>{
   const glVersion=THREE.REVISION;
   setMap('sertao');
   __game.setTime(13);
   __game.setWeather(0);
   const group=mapGroups.sertao, O=SZ;
   group.updateMatrixWorld(true);
   const roadPoint=(x,z)=>({x,z:O+z,road:trafficRoad(x,O+z)});
   const caseAt=x=>{
     const signZ=O+5.97;
     const mounted=colliders.filter(c=>x>=c.minX&&x<=c.maxX&&signZ>=c.minZ-.065&&signZ<=c.maxZ).map(c=>[c.minX,c.maxX,c.minZ-O,c.maxZ-O]);
     const ray=new THREE.Raycaster(new THREE.Vector3(x,2.98,O+4),new THREE.Vector3(0,0,1),0,10);
     const hits=ray.intersectObject(group,true).slice(0,8).map(h=>({z:+(h.point.z-O).toFixed(3),geometry:h.object.geometry.type,w:h.object.geometry.parameters?.width}));
     return {x,mounted,hits};
   };
   const bar=caseAt(41), bakery=caseAt(-41), access={samuel:DOORS.find(d=>d.id==='samuel_house'), arrive:MAPS.sertao.arriveCar, routes:MAPS.sertao.route, road:[roadPoint(41,0),roadPoint(41,4),roadPoint(41,6)]};
   const render=(x,dx,height,dz)=>{
    const c=new THREE.PerspectiveCamera(43,1000/720,.1,170);
    c.position.set(x+dx,height,O+dz);c.lookAt(x,1.8,O+7);
    sun.position.set(x+55,90,O-25);sun.target.position.set(x,0,O+6);
    renderer.setSize(1000,720,false);renderer.render(scene,c);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
   };
   const footprint=colliders.filter(c=>c.maxX>38&&c.minX<44&&c.minZ<O+7&&c.maxZ>O+5).map(c=>({x:c.minX,x1:c.maxX,z:c.minZ-O,z1:c.maxZ-O}));
   const warningPosts=[];
   for(const [city,g] of Object.entries({porto:portoGroup,vila:mapGroups.vila,sertao:group})){
     g.traverse(o=>{
       const box=o.geometry?.parameters, w=box?.width, h=box?.height, d=box?.depth;
       if(o.isInstancedMesh||w!==.075||h!==2.05||d!==.075)return;
       warningPosts.push({city,x:o.position.x,y:o.position.y,z:o.position.z,road:trafficRoad(o.position.x,o.position.z)});
     });
   }
   const other=JSON.stringify(colliders);
   const pictures={bar:render(41,0,2.5,-4),obliqua:render(41,8,4,0),padaria:render(-41,0,2.5,-4)};
   return {glVersion,bar,bakery,access,pictures,footprint,other,warningPosts,bumpPhysics:TERR.bumps.map(({signLead,...f})=>f),colliderCount:colliders.length,stored:Object.keys(localStorage)};
  });
  for(const [kind,data] of Object.entries(result.pictures))fs.writeFileSync(path.join(out,label+'-'+kind+'.png'),Buffer.from(data,'base64'));
  delete result.pictures;
  result.errors=errors;
  fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  const {other, ...short}=result;
  console.log(JSON.stringify(short));
  if(errors.length)process.exitCode=1;
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
