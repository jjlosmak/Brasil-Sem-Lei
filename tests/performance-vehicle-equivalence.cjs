'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{chromium}=require('playwright');
const three=require.resolve('three/build/three.min.js');
let root;const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f))}catch{return res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});const rows=[];
try{for(const build of [path.resolve(process.argv[2]||'../candidate'),path.resolve(__dirname,'..')]){
 root=path.resolve(build); const c=await b.newContext({viewport:{width:1280,height:800}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:three,contentType:'text/javascript'}));
 await p.addInitScript(()=>{let s=20261207;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);localStorage.setItem('santaesperanca_save_v1',JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map:'porto'}));localStorage.setItem('bc_gfx','1');window.qaRaf=[];requestAnimationFrame=f=>(qaRaf.push(f),qaRaf.length)});
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
 const data=await p.evaluate(()=>{
 requestLock=()=>{};initAudio=()=>{};document.querySelector('#btnCont').click();paused=true;
 const actors=JSON.stringify(vehicles.map(v=>[v.type,v.mode,v.pos.toArray(),v.heading,v.color]).concat(peds.map(v=>[v.role,v.pos.toArray(),v.look])));
 const uv=new THREE.Vector2(),pos=new THREE.Vector3(),norm=new THREE.Vector3(),mat3=new THREE.Matrix3(),round=x=>Math.round(x*1e4);
 function tris(P){
  P.group.updateMatrixWorld(true);const result=[];
  for(const m of P.bodyMeshes){
   const g=m.geometry,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv;mat3.getNormalMatrix(m.matrixWorld);
   const ids=g.index?g.index.array:Array.from({length:pa.count},(_,i)=>i);
   for(let i=0;i<ids.length;i+=3){
    const vertices=[];
    for(let j=0;j<3;j++){const n=ids[i+j];pos.fromBufferAttribute(pa,n).applyMatrix4(m.matrixWorld);norm.fromBufferAttribute(na,n).applyMatrix3(mat3).normalize();uv.fromBufferAttribute(ua,n);
      vertices.push([...pos.toArray(),...norm.toArray(),...uv.toArray()].map(round).join(','));}
    // orientation preserved up to cyclic rotations
    result.push([0,1,2].map(j=>[vertices[j],vertices[(j+1)%3],vertices[(j+2)%3]].join('|')).sort()[0]);
   }
  }
  return result.sort();
 }
 function rays(P){
  P.group.updateMatrixWorld(true);const a=[];const r=new THREE.Raycaster();r.far=20;
  for(const axis of [0,2])for(const sign of [-1,1])for(let y=.3;y<=2;y+=.24)for(let q=-2.4;q<=2.4;q+=.2){
   let o=new THREE.Vector3(0,y,0),d=new THREE.Vector3();o.setComponent(axis,sign*6);o.setComponent(axis===0?2:0,q);d.setComponent(axis,-sign);r.set(o,d);
   const h=r.intersectObjects(P.bodyMeshes,false)[0];a.push(h?round(h.distance):null);
  }return a;
 }
 const result=[];
 for(const type of Object.keys(BLK)){
  const p=makeCar(type,0xc0392b),v={parts:p,color:0xc0392b,dmgSide:1},tri=tris(p),r=rays(p),bodyCount=p.bodyMeshes.length;
  const wheelGroups=p.wheels.map(w=>w.w.geometry.groups.map(g=>[g.start,g.count,w.w.material[g.materialIndex]===SIDEWALL_MAT?'side':'tread']));
  const allPaint=()=>p.bodyMeshes.concat(p.batchedBodyMeshes||[]).every(m=>m.material===liveryMat(0x228833,'listras'));
  paintCar(v,0x228833,'listras');const paint=allPaint();
  const dm0=[p.dm.bf,p.dm.br,p.dm.hood].map(q=>q.rotation.toArray().slice(0,3));applyDamageLook(v,3);const dm1=[p.dm.bf,p.dm.br,p.dm.hood].map(q=>q.rotation.toArray().slice(0,3));
  const changed=dm0.some((v,i)=>JSON.stringify(v)!==JSON.stringify(dm1[i]));
  const damageTriangles=tris(p);const damageRays=rays(p);
  p.door.rotation.y=.9;const doorTriangles=tris(p);const doorRays=rays(p);
  burnCar(p);const burned=p.bodyMeshes.concat(p.batchedBodyMeshes||[]).every(m=>m.material===BURNT);
  result.push({type,bodyCount,visibleBody:p.bodyMeshes.filter(m=>m.visible).length+(p.batchedBodyMeshes||[]).length,tri,r,paint,changed,damageTriangles,damageRays,doorTriangles,doorRays,burned,wheelGroups});
 }
 return {actors,save:localStorage.getItem('santaesperanca_save_v1'),result};
 });
 rows.push({build,errors,...data});console.log(build,data.result.length,'errors',errors.length);await c.close();
}
const [a,z]=rows;const diff=[];assert.deepEqual(a.errors,[]);assert.deepEqual(z.errors,[]);assert.equal(a.save,z.save);assert.equal(a.actors,z.actors,'actor RNG shifted');
let counts={types:0,triangles:0,preservedRays:0,bodyMeshesBefore:0,bodyMeshesAfter:0};
for(const [i,x] of a.result.entries()){
 const y=z.result[i];assert.equal(x.type,y.type);assert.ok(x.paint&&y.paint&&x.changed&&y.changed&&x.burned&&y.burned);
 for(const k of ['tri','damageTriangles','doorTriangles']){const aa=x[k],bb=y[k];assert.equal(aa.length,bb.length);if(JSON.stringify(aa)!==JSON.stringify(bb)){const s=new Set(aa);const delta=bb.filter(t=>!s.has(t)).length;diff.push({type:x.type,k,delta,total:aa.length});}}
 for(const k of ['r','damageRays','doorRays']){assert.equal(x[k].length,y[k].length);let n=0;for(let j=0;j<x[k].length;j++){const u=x[k][j],v=y[k][j];if(u!==v&&(u===null||v===null||Math.abs(u-v)>1))n++;}if(n)diff.push({type:x.type,k,delta:n,total:x[k].length});counts.preservedRays+=x[k].length-n;}
 counts.types++;counts.triangles+=x.tri.length;counts.bodyMeshesBefore+=x.bodyCount;counts.bodyMeshesAfter+=y.visibleBody;
}
console.log(JSON.stringify({counts,diff}));fs.writeFileSync(path.join(__dirname,'performance-vehicle-equivalence-results.json'),JSON.stringify({counts,diff,details:rows.map((r,i)=>({build:i?'pilot':'baseline',errors:r.errors,types:r.result.map(({type,bodyCount,paint,changed,burned,wheelGroups})=>({type,bodyCount,paint,changed,burned,wheelGroups}))}))},null,2));
assert.deepEqual(diff,[],'geometry or ray mismatch');console.log('PASS');
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
