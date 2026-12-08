'use strict';
// Checa a placa e porta da Casa 7 no volume já gerado, sem editar a implantação.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const worldSeed=process.env.BSL_CV_VILA_SEED===undefined?null:Number(process.env.BSL_CV_VILA_SEED);
assert(worldSeed===null||Number.isSafeInteger(worldSeed));
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'vila-lucia-'+seed;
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
      const O=VZ,x=-92,group=mapGroups.vila;
      const lot=cvSouth.find(l=>Math.abs(x-l.x)<=l.w/2);
      const door=DOORS.find(d=>d.id==='lucia_house');
      const decals=group.children.filter(m=>m.isMesh&&m.position.x===x&&m.rotation.y===Math.PI&&
        Math.abs(m.position.z-(O+28))<.1).sort((a,b)=>a.position.y-b.position.y);
      scene.updateMatrixWorld(true);
      const wallSamples=decals.map(obj=>{
        const {width:w,height:h}=obj.geometry.parameters;
        return [-.5,0,.5].flatMap(dx=>[-.46,.46].map(dy=>{
          const xx=x+dx*w,yy=obj.position.y+dy*h;
          const ray=new THREE.Raycaster(new THREE.Vector3(xx,yy,O+27),new THREE.Vector3(0,0,1),0,2);
          const hit=ray.intersectObjects(solid,false)[0];
          return {x:xx,y:yy,front:hit?.point.z??null,paint:hit?.object.material?.[hit.face.materialIndex]===FAVMATS[lot?.mi],offset:hit?hit.point.z-obj.position.z:null};
        }));
      });
      const safe=(x,z)=>!trafficRoad(x,z)&&!colliders.some(c=>circleAABB(x,z,.35,c));
      const start=LIFE.lucia.s,oldTime=tod;
      const locks=[[0,15],[1,12.99],[1,13],[1,19.99],[1,20]].map(([s,t])=>{
        LIFE.lucia.s=s;tod=t;return door.locked();
      });
      LIFE.lucia.s=start;tod=oldTime;
      const captures={};
      if(!noPics){
        renderer.setPixelRatio(1);renderer.setSize(1060,720,false);
        __game.setTime(13);__game.setWeather(0);
        const cam=new THREE.PerspectiveCamera(48,1060/720,.1,160);
        sun.position.set(x-45,90,O-60);sun.target.position.set(x,0,O+28);
        cam.position.set(x+3,2.8,O+20);cam.lookAt(x,2,O+28);
        renderizarMundo(cam,false);
        captures.frente=renderer.domElement.toDataURL('image/png').split(',')[1];
      }
      return {lot,VZ,decals:decals.map(m=>({y:m.position.y,z:m.position.z})),wallSamples,
        door:{x:door.x,z:door.z,approach:[26.4,26.5,26.6,26.7,26.8].map(z=>safe(x,O+z))},
        locks,textureSize:lot? FAVMATS[lot.mi].map.image.width:null,
        nearest:lot?FAVMATS[lot.mi].map.magFilter===THREE.NearestFilter:false,
        saveKeys:Object.keys(localStorage),captures};
    },Boolean(process.env.BSL_CV_NO_PICS));
    for(const [n,png] of Object.entries(result.captures))fs.writeFileSync(path.join(out,label+'-'+n+'.png'),Buffer.from(png,'base64'));
    delete result.captures;
    if(worldSeed===null){
      assert.equal(result.decals.length,2);
      assert(result.wallSamples.flat().every(h=>h.paint&&h.offset>.02&&h.offset<.06));
      assert(result.door.approach.every(Boolean));
      assert.equal(result.textureSize,64);
      assert.equal(result.nearest,true);
    }
    assert.deepEqual(result.locks,[true,true,false,false,true]);
    assert.deepEqual(result.saveKeys,[]);assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,worldSeed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,worldSeed,...result}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
