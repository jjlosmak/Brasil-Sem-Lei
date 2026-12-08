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
  await page.goto('http://127.0.0.1:'+server.address().port+(process.env.BSL_CV_PINTURA?'/?pintura':''),{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});
  const result=await page.evaluate(()=>{
   const W=1000,H=720;
   renderer.setPixelRatio(1);renderer.setSize(W,H,false);
   __game.setTime(13);__game.setWeather(0);
   const off=document.createElement('canvas');off.width=W;off.height=H;
   const ctx=off.getContext('2d',{willReadFrequently:true});
   const raw=()=>{ctx.drawImage(renderer.domElement,0,0);return ctx.getImageData(0,0,W,H).data;};
   const digest=a=>{let h=2166136261;for(const v of a)h=Math.imul(h^v,16777619);return (h>>>0).toString(16);};
   const print=()=>renderer.domElement.toDataURL('image/png').split(',')[1];
   const pictures={}, samples={};
   const frame=(key,g,x,z)=>{
    setMap(key);
    g.updateMatrixWorld(true);
    const ray=new THREE.Raycaster(new THREE.Vector3(x,1.5,z-3),new THREE.Vector3(0,0,1),0,7);
    const hit=ray.intersectObject(g,true).find(h=>Array.isArray(h.object.material)&&solid.includes(h.object));
    if(!hit)throw new Error('Parede amostral ausente no raycast: '+key);
    const mesh=hit.object, geom=mesh.geometry;
    const camera=new THREE.PerspectiveCamera(46,W/H,.1,160);
    const pose=(dx)=>{
     camera.position.set(x+dx,3,z-9);camera.lookAt(x,1.6,z+.8);
     sun.position.set(x+55,90,z-40);sun.target.position.set(x,0,z);
    };
    pose(0);renderizarMundo(camera,false);const calls=renderer.info.render.calls;pictures[key+'-frente']=print();
    pose(5);renderizarMundo(camera,false);pictures[key+'-lado']=print();
    camera.position.set(x+19,3.6,z-6);camera.lookAt(x,1.6,z+.6);
    renderizarMundo(camera,false);pictures[key+'-rua']=print();
    const frontageHash=digest(raw());
    const m=mesh.material[0].map;
    const atlas={w:m.image.width,h:m.image.height,mag:m.magFilter,min:m.minFilter,aniso:m.anisotropy};
    pose(0);
    // Tirar sombras da medição por pixel: medir parede, não sombra da malha.
    const shadows=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;
    renderizarMundo(camera,false);const before=raw();const frontHash=digest(before);
    mesh.visible=false;renderizarMundo(camera,false);const hidden=raw();mesh.visible=true;
    renderer.shadowMap.enabled=shadows;
    let roi=0;
    for(let py=H*.40|0;py<H*.62;py++)for(let px=W*.41|0;px<W*.59;px++){
     const i=(py*W+px)*4;
     if(Math.abs(before[i]-hidden[i])+Math.abs(before[i+1]-hidden[i+1])+Math.abs(before[i+2]-hidden[i+2])>20)roi++;
    }
    const xyz=geom.attributes.position.array.slice();
    for(let i=2;i<xyz.length;i+=3)xyz[i]+=mesh.position.z;
    samples[key]={x,z,faceZ:+hit.point.z.toFixed(3),calls,vertices:xyz.length/3,groups:geom.groups,
     geomHash:digest(new Uint8Array(xyz.buffer,xyz.byteOffset,xyz.byteLength)),roi,frontHash,frontageHash,atlas,
     anchorZ:mesh.position.z};
   };
   const house=vilaRects.find(([x,z,w])=>x>-108&&x<-75&&z===VZ+28&&w>=6);
   if(!house)throw new Error('Sem amostra residencial em Vila');
   let ladeira;
   if(new URLSearchParams(location.search).has('pintura')){
    setMap('porto');
    const h=LAD.houses.find(o=>o.floors===1&&o.mat>=.55&&Math.floor((o.mat-.55)/.45*8)%3===2);
    if(!h)throw new Error('Sem amostra de repintura na Ladeira');
    const [dx,dz]=[-Math.sin(h.ry),-Math.cos(h.ry)], d=h.d/2+5.5;
    camera.position.set(h.x+dx*d,h.floorY+2.1,h.z+dz*d);
    camera.lookAt(h.x,h.floorY+1.6,h.z);
    sun.position.set(h.x+55,90,h.z-40);sun.target.position.set(h.x,h.floorY,h.z);
    renderizarMundo(atualizarCameraTraçada());
    pictures['porto-ladeira']=print();
    const mat=h.mat<.55?COLMATS[Math.floor(h.mat/.55*COLMATS.length)%COLMATS.length]:FAVMATS[Math.floor((h.mat-.55)/.45*8)%8];
    const meshes=portoGroup.children.filter(m=>Array.isArray(m.material)&&m.material[0]?.map===mat.map);
    const r=meshes.map(m=>digest(new Uint8Array(m.geometry.attributes.position.array.buffer)));
    if(!r.length)throw new Error('Material da casa da Ladeira não encontrado na cena');
    ladeira={x:h.x,z:h.z,hash:digest(raw()),calls:renderer.info.render.calls,geometria:r,atlas:[mat.map.image.width,mat.map.image.height]};
   }
   // Porto é controle: mesma câmera de jogo com traçado, sem editar casas.
   setMap('porto');camera.position.set(70,8,-45);camera.lookAt(80,3,-32);
   sun.position.set(125,90,-65);sun.target.position.set(80,0,-32);
   renderizarMundo(atualizarCameraTraçada());
   const porto={hash:digest(raw()),calls:renderer.info.render.calls};
   frame('sertao',mapGroups.sertao,-41,SZ+6);
   frame('vila',mapGroups.vila,house[0]+house[2]/2,house[1]);
   const colliderText=JSON.stringify(colliders);
   return {samples,porto,ladeira,pictures,colliders:{count:colliders.length,hash:digest(new TextEncoder().encode(colliderText))},stored:Object.keys(localStorage)};
  });
  for(const [kind,data] of Object.entries(result.pictures))fs.writeFileSync(path.join(out,label+'-'+kind+'.png'),Buffer.from(data,'base64'));
  delete result.pictures;
  result.errors=errors;
  fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result));
  if(errors.length)process.exitCode=1;
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
