'use strict';
// Mede a implantação de um piloto residencial sem adicionar uma casa ou gatilho.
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
// Planta local, unidades do jogo. Não executa nem registra interior no runtime.
function measurePlan(){
  const width=5.5,depth=7.5,step=.05,r=.35,nx=Math.round(width/step)+1,nz=Math.round(depth/step)+1;
  const box=(x0,x1,z0,z1)=>({x0,x1,z0,z1});
  const layout=[
    box(0,1.1,4,4.12),box(2.15,3.4,4,4.12),box(4.4,width,4,4.12),
    box(3.08,3.2,4.12,depth), // quarto / banheiro
    box(.18,.97,.9,2.7),box(4.9,5.5,.55,3.25), // sofá / bancada
    box(.3,1.72,5.05,7.12),box(4.48,5.2,6.54,7.3),box(4.6,5.5,4.86,5.44)
  ];
  const points={entrada:[2.75,.5],sala:[1.45,2.1],cozinha:[4.4,1.7],quarto:[1.63,4.65],cama:[2.2,6.1],banheiro:[3.9,4.7],vaso:[4,6.5],pia:[4.15,5.15]};
  function bfs(walls){
    const free=(x,z)=>x>=r&&x<=width-r&&z>=r&&z<=depth-r&&walls.every(b=>
      Math.hypot(Math.max(0,b.x0-x,x-b.x1),Math.max(0,b.z0-z,z-b.z1))>=r-1e-9);
    const code=(x,z)=>Math.round(x/step)*nz+Math.round(z/step);
    const id=code(...points.entrada),seen=new Uint8Array(nx*nz),q=[id];seen[id]=1;
    for(let i=0;i<q.length;i++){
      const x=Math.floor(q[i]/nz),z=q[i]%nz;
      for(const [a,b] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
        const k=a*nz+b;if(free(a*step,b*step)&&!seen[k]){seen[k]=1;q.push(k);}
      }
    }
    return Object.fromEntries(Object.entries(points).map(([name,p])=>[name,Boolean(seen[code(...p)])]));
  }
  const reachable=bfs(layout),negative=bfs(layout.concat(box(0,width,4,4.12)));
  assert(Object.values(reachable).every(Boolean));
  assert(!negative.quarto&&!negative.banheiro&&negative.sala);
  return {width,depth,ceiling:2.65,doors:[1.05,1],radius:r,step,points,reachable,negative};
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
      const O=VZ,expectedX=102.87,ray=new THREE.Raycaster();
      scene.updateMatrixWorld(true);
      const lot=cvSouth.find(p=>Math.abs(p.x-expectedX)<.02&&p.w===6&&p.d===8&&p.floors===1);
      const saveKeys=Object.keys(localStorage);
      if(!lot)return {found:false,saveKeys};
      const {x,z}=lot,front=z-lot.d/2,back=z+lot.d/2;
      const own=colliders.filter(c=>Math.abs(c.minX-x+3)<1e-6&&Math.abs(c.maxX-x-3)<1e-6&&
        Math.abs(c.minZ-front)<1e-6&&Math.abs(c.maxZ-back)<1e-6);
      const rect=[x-3,x+3,front,back];
      const dx=c=>Math.max(0,c.minX-rect[1],rect[0]-c.maxX);
      const dz=c=>Math.max(0,c.minZ-rect[3],rect[2]-c.maxZ);
      const nearest=Math.min(...colliders.filter(c=>!own.includes(c)).map(c=>Math.hypot(dx(c),dz(c))));
      const underRoof=COVER_ITEMS.some(([cx,y,cz,w,h,d])=>cx===x&&cz===z&&w===6.3&&d===8.3&&y===3.1&&h===.2);
      const fixtures=DOORS.filter(d=>d.map==='vila'&&Math.hypot(d.x-x,d.z-front)<5).map(d=>d.id);
      const POIs=Object.entries(MAPS.vila).filter(([k,p])=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.hypot(p.x-x,p.z-front)<5).map(([k])=>k);
      const exterior=(xx,zz)=>!trafficRoad(xx,zz)&&!colliders.some(c=>circleAABB(xx,zz,.35,c));
      const access=Array.from({length:14},(_,i)=>exterior(x,front-1.65+i*.1));
      const lateral=[-1,1].map(sign=>Array.from({length:36},(_,i)=>exterior(x+sign*i/10,front-1.15)).every(Boolean));
      let roadHits=0,negativeRoadHits=0;
      for(let i=0;i<=26;i++)for(let j=0;j<=35;j++){
        const xx=x-3.15+i*6.3/26,zz=front-.15+j*8.3/35;
        roadHits+=Number(trafficRoad(xx,zz));negativeRoadHits+=Number(trafficRoad(xx,zz-4));
      }
      const faces=[
        [[x,1.4,front-.24],[0,0,1],front,2],
        [[x,1.4,back+.24],[0,0,-1],back,2],
        [[x-3-.24,1.4,z],[1,0,0],x-3,0],
        [[x+3+.24,1.4,z],[-1,0,0],x+3,0],
        [[x+2,4,z],[0,-1,0],3,1]
      ].map(([from,dir,target,axis])=>{
        ray.set(new THREE.Vector3(...from),new THREE.Vector3(...dir));
        ray.far=1.2;return ray.intersectObjects(solid,false).some(h=>Math.abs(h.point.getComponent(axis)-target)<.004);
      });
      const image={};
      if(!noPics){
        renderer.setPixelRatio(1);renderer.setSize(1060,720,false);__game.setTime(13);__game.setWeather(0);
        for(const [key,pos] of [['frente',[x+8,5,front-10]],['fundos',[x-7,6,back+5]]]){
          const cam=new THREE.PerspectiveCamera(48,1060/720,.1,150);
          sun.position.set(x-45,90,front-60);sun.target.position.set(x,0,front);
          cam.position.set(...pos);cam.lookAt(x,1.6,z);
          renderizarMundo(cam,false);image[key]=renderer.domElement.toDataURL('image/png').split(',')[1];
        }
      }
      return {found:true,lot,rect,own:own.length,nearest,underRoof,fixtures,POIs,access,lateral,roadHits,negativeRoadHits,faces,image,saveKeys};
    },Boolean(process.env.BSL_CV_NO_PICS));
    for(const [name,png] of Object.entries(result.image??{}))fs.writeFileSync(path.join(out,label+'-'+name+'.png'),Buffer.from(png,'base64'));
    delete result.image;
    assert.deepEqual(result.saveKeys,[]);assert.deepEqual(errors,[]);
    if(worldSeed===null){
      assert(result.found,'O lote definido deve existir na implantação padrão');
      assert.equal(result.own,1);assert(result.underRoof&&result.faces.every(Boolean));
      assert.deepEqual(result.fixtures,[]);assert.deepEqual(result.POIs,[]);
      assert.equal(result.roadHits,0);assert(result.negativeRoadHits>0);
      assert(result.access.slice(0,-1).every(Boolean));assert.equal(result.access.at(-1),false);
      result.plan=measurePlan();
    }else assert.equal(result.found,false,'Controle: não associar a planta fixa a outro imóvel');
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,worldSeed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,worldSeed,...result}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
