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
const label=process.argv[3]||'vila-acesso-oeste-'+seed;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{const type={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
      res.setHeader('Content-Type',type[path.extname(file)]||'application/octet-stream');
      res.end(url.pathname==="/js/maps.js"&&worldSeed!==null ? fs.readFileSync(file,"utf8").replace("function buildVila(){","function buildVila(){seed="+worldSeed+";") : fs.readFileSync(file));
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
    const r=await page.evaluate(()=>{
      const x0=-80.481,y=VZ,front=y+28;
      setMap('vila');started=true;$('title').style.display='none';
      const matching=vilaRects.filter(([l,z,w,d,b])=>Math.abs(l+w/2-x0)<.002&&z===front&&w===8&&d===10&&b===0);
      if(!matching.length)return {present:false,saveKeys:Object.keys(localStorage)};
      if(matching.length!==1)throw Error('Lote ambíguo');
      const [l,z,w,d]=matching[0], x=l+w/2;
      const blocked=(px,pz,r)=>colliders.some(b=>circleAABB(px,pz,r,b));
      const inRoad=(px,pz,r)=>{
        if(trafficRoad(px,pz))return true;
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8;if(trafficRoad(px+r*Math.cos(a),pz+r*Math.sin(a)))return true;
        }
        return false;
      };
      const clear=(px,pz,r)=>!blocked(px,pz,r)&&!inRoad(px,pz,r);
      const offsets=[-1,-.75,-.5,-.25,0,.25,.5,.75,1];
      const approachScan=offsets.map(off=>({
        off, standard:clear(x+off,y+26.95,.35), deeper:clear(x+off,y+27.49,.35),
        width45:clear(x+off,y+27.49,.45), width55:clear(x+off,y+27.49,.55)
      }));
      function walk(from,face,frames){
        player.pos.set(from[0],groundY(...from),from[1]);player.vel.set(0,0,0);player.onGround=true;
        player.group.rotation.y=face;camYaw=face;camPitch=.18;lastMouse=T;camInit=false;
        let road=0,hit=0;keys.KeyW=true;
        try{for(let i=0;i<frames;i++){updatePlayer(1/60);road+=Number(inRoad(player.pos.x,player.pos.z,.35));hit+=Number(blocked(player.pos.x,player.pos.z,.349));}}
        finally{keys.KeyW=false;}
        return {x:+player.pos.x.toFixed(4),z:+player.pos.z.toFixed(4),laneFrames:road,overlapFrames:hit};
      }
      const center={clear:clear(x,y+26.95,.35), collision:blocked(x,y+26.95,.35), road:inRoad(x,y+26.95,.35)};
      const wallSide=walk([x+2.8,y+27.49],Math.PI/2,44);
      const straight=walk([x+2.8,y+26.95],Math.PI/2,44);
      const west=walk([x-2.8,y+26.95],-Math.PI/2,28);
      const reach=walk([x-1,y+26.95],Math.PI,11);
      const label=getInteraction()?.label??null;
      const pole=colliders.find(c=>Math.abs(c.minX+80.2)<.001&&Math.abs(c.maxX+79.8)<.001&&Math.abs(c.minZ-y-26.6)<.001);
      return {present:true,lot:{x,z,w,d},pole,center,approachScan,wallSide,straight,west,reach,label,saveKeys:Object.keys(localStorage)};
    });
    assert.deepEqual(errors,[]);assert.deepEqual(r.saveKeys,[]);
    if(worldSeed!==null)assert.equal(r.present,false,'Não confundir vizinho gerado com lote escolhido');
    else{
      assert(r.present&&r.pole,JSON.stringify(r));
      assert.deepEqual(r.center,{clear:false,collision:true,road:false});
      for(const p of [r.wallSide,r.west,r.reach])assert.equal(p.laneFrames+p.overlapFrames,0,JSON.stringify(p));
      assert(Math.abs(r.wallSide.x-r.lot.x)<.25&&r.straight.x>-79.5&&r.west.x<r.lot.x-.55,JSON.stringify(r));
      assert(r.approachScan[4].deeper&&r.approachScan[0].standard&&r.reach.z>6027.35,JSON.stringify(r));
      assert(!r.label?.includes('Casa piloto')&&!r.label?.includes('Dona Marta'));
    }
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,worldSeed,...r},null,2)+'\n');
    console.log(JSON.stringify({seed,worldSeed,...r}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
