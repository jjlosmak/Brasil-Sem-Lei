'use strict';
// Audita a primeira fileira sul de Vila Aurora, sem modificar a geração.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const worldSeed=process.env.BSL_CV_VILA_SEED===undefined?null:Number(process.env.BSL_CV_VILA_SEED);
assert(worldSeed===null||Number.isSafeInteger(worldSeed));
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'vila-sul-'+seed;
function instrument(source){
  const at='function vHouse(x,z,w,d,floors,mi,base){';
  assert.equal(source.split(at).length,2,'Âncora das casas mudou');
  if(worldSeed!==null){
    const build='function buildVila(){';
    assert.equal(source.split(build).length,2,'Âncora do cenário mudou');
    source=source.replace(build,build+'seed='+worldSeed+';');
  }
  return source.replace(at,'const cvSouth=[];\n'+at+'if(Math.abs(z-d/2-VZ-28)<1e-6)cvSouth.push({x,z,w,d,floors,mi});');
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{const type={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
      res.setHeader('Content-Type',type[path.extname(file)]||'application/octet-stream');
      res.end(url.pathname==='/js/maps.js'?instrument(fs.readFileSync(file,'utf8')):fs.readFileSync(file));
    }catch(e){res.writeHead(404).end(String(e));}
  }).listen(0,'127.0.0.1');
  await new Promise(r=>server.on('listening',r));
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),
      args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    const page=await browser.newPage({viewport:{width:1060,height:720}}),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;},seed);
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await page.waitForFunction(()=>window.__game,null,{timeout:90000});
    const result=await page.evaluate(noPics=>{
      setMap('vila');
      const O=VZ,limits={roadBase:O+26,front:O+28},ray=new THREE.Raycaster();
      scene.updateMatrixWorld(true);
      const inspect=(rect)=>{
        const [x0,x1,z0,z1]=rect;
        const nx=Math.ceil((x1-x0)/.25),nz=Math.ceil((z1-z0)/.25);
        let samples=0,pista=0,base=0,witness=null;
        for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
          const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;
          samples++;
          if(z<=limits.roadBase&&z>=O+14&&Math.abs(x)<=125)base++;
          if(trafficRoad(x,z)){
            pista++;
            if(!witness){const r=ruaNear(x,z);witness={x,z,rua:r?.road?.name??null};}
          }
        }
        return {rect,samples,pista,base,witness};
      };
      const row=cvSouth.map(t=>{
        const [x0,x1,z0,z1]=[t.x-t.w/2,t.x+t.w/2,t.z-t.d/2,t.z+t.d/2];
        const collider=colliders.find(c=>Math.abs(c.minX-x0)<1e-6&&Math.abs(c.maxX-x1)<1e-6&&
          Math.abs(c.minZ-z0)<1e-6&&Math.abs(c.maxZ-z1)<1e-6);
        const cornice=COVER_ITEMS.some(([x,y,z,w,h,d,,,])=>x===t.x&&y===t.floors*3+.1&&z===t.z&&w===t.w+.3&&h===.2&&d===t.d+.3);
        const wallRays=[-.30,0,.30].map(k=>{
          ray.set(new THREE.Vector3(t.x+t.w*k,1.5,z0-.25),new THREE.Vector3(0,0,1));
          ray.far=.55;
          return ray.intersectObjects(solid,false).some(hit=>Math.abs(hit.point.z-z0)<.003);
        });
        return {...t,collider,cornice,wallRays,wall:inspect([x0,x1,z0,z1]),
          overhang:inspect([x0-.15,x1+.15,z0-.15,z1+.15])};
      });
      const control=row.find(t=>t.x<-20);
      const intrusion=inspect([control.x-control.w/2,control.x+control.w/2,O+25,limits.front]);
      const clear=(x,z)=>!trafficRoad(x,z)&&!colliders.some(c=>circleAABB(x,z,.35,c));
      const sidewalk=(x0,x1)=>{
        const step=.1,z0=O+26.45,nx=Math.floor((x1-x0)/step)+1,nz=12;
        const cols=Array.from({length:nx},(_,i)=>Array.from({length:nz},(_,j)=>clear(x0+i*step,z0+j*step)));
        const q=[],seen=new Uint8Array(nx*nz);
        for(let j=0;j<nz;j++)if(cols[0][j]){q.push(j);seen[j]=1;}
        let furthest=-1;
        for(let k=0;k<q.length;k++){
          const id=q[k],i=Math.floor(id/nz),j=id%nz;furthest=Math.max(furthest,i);
          for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(cols[a]?.[b]&&!seen[a*nz+b]){
            q.push(a*nz+b);seen[a*nz+b]=1;
          }
        }
        const blocked=cols.map((zs,i)=>zs.some(Boolean)?null:Number((x0+i*step).toFixed(2))).filter(x=>x!==null);
        return {x0,x1,furthest:x0+furthest*step,connects:furthest===nx-1,blocked};
      };
      const walk=[sidewalk(-114,-6),sidewalk(6,113)];
      const marta=DOORS.find(d=>d.id==='marta_house');
      const anchors={door:{x:marta.x,z:marta.z,clear:!colliders.some(c=>circleAABB(marta.x,marta.z,.35,c))},
        respawn:MAPS.vila.respawn};
      const captures={};
      if(!noPics){
        renderer.setPixelRatio(1);renderer.setSize(1060,720,false);
        __game.setTime(13);__game.setWeather(0);
        for(const [side,x] of [['oeste',-90],['leste',90]]){
          const cam=new THREE.PerspectiveCamera(48,1060/720,.1,160);
          sun.position.set(x-45,90,O-60);sun.target.position.set(x,0,O+28);
          cam.position.set(x+14,5,O+14);cam.lookAt(x,2,O+29);
          renderizarMundo(cam,false);
          captures[side]=renderer.domElement.toDataURL('image/png').split(',')[1];
        }
      }
      return {limits,row,walk,anchors,intrusion,captures,saveKeys:Object.keys(localStorage)};
    },Boolean(process.env.BSL_CV_NO_PICS));
    for(const [n,png] of Object.entries(result.captures))fs.writeFileSync(path.join(out,label+'-'+n+'.png'),Buffer.from(png,'base64'));
    delete result.captures;
    assert(result.row.length>=8&&result.row.every(l=>l.collider&&l.cornice),'Fileira ou colisores ausentes');
    assert(result.row.every(l=>l.wallRays.every(Boolean)),'Fachada sem raios de confirmação');
    assert(result.intrusion.pista>0,'Controle deveria detectar invasão hipotética');
    assert(result.anchors.door.clear);
    assert.deepEqual(result.saveKeys,[]);assert.deepEqual(errors,[]);
    const stats=['wall','overhang'].map(k=>({kind:k,
      samples:result.row.reduce((n,l)=>n+l[k].samples,0),
      pista:result.row.reduce((n,l)=>n+l[k].pista,0),
      base:result.row.reduce((n,l)=>n+l[k].base,0),
      hits:result.row.filter(l=>l[k].pista>0).map(l=>l[k].witness)}));
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,worldSeed,stats,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,worldSeed,lots:result.row.length,stats,walk:result.walk,control:result.intrusion.pista,anchors:result.anchors}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
