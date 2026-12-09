'use strict';
// Aproximação a pé à casa de Samuel, sem acionar a porta nem mudar configurações.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'samuel-acesso-'+seed;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{const type={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
      res.setHeader('Content-Type',type[path.extname(file)]||'application/octet-stream');
      res.end(fs.readFileSync(file));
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
    const result=await page.evaluate(async()=>{
      setMap('sertao');started=true;$('title').style.display='none';
      const door=DOORS.find(d=>d.id==='samuel_house');
      const road=(x,z,r=.35)=>Boolean(trafficRoad(x,z))||
        Array.from({length:32},(_,i)=>i*Math.PI/16).some(t=>trafficRoad(x+r*Math.cos(t),z+r*Math.sin(t)));
      const blocked=(x,z,r=.349999)=>colliders.some(q=>x>q.minX-r&&x<q.maxX+r&&
        z>q.minZ-r&&z<q.maxZ+r&&circleAABB(x,z,r,q));
      const strip=mapGroups.sertao.children.find(m=>m.isMesh&&m.material?.map===TEX.terra2&&
        m.position.x===-132&&m.position.z===SZ-40);
      if(!strip||!door)throw new Error('Faixa de terra ou porta ausente');
      const coll=colliders.find(c=>c.minX===-130.4&&c.maxX===-121&&c.minZ===SZ-48.7);
      if(!coll)throw new Error('Colisor da casa ausente');
      scene.updateMatrixWorld(true);
      const box=new THREE.Box3().setFromObject(strip);
      const withinStrip=(x,z)=>x>box.min.x&&x<box.max.x&&z>box.min.z&&z<box.max.z;
      const place=(x,z)=>{player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);player.onGround=true;};
      const prompt=()=>getInteraction()?.label??null;
      const point=(x,z)=>[x,SZ+z];
      function at(x,z){place(x,z);return {visual:withinStrip(x,z),lane:road(x,z),centerLane:trafficRoad(x,z),prompt:prompt()};}
      function walk(from,to){
        place(...from);const aaa={frames:0,lane:0,centerLane:0,laneRange:null,overlap:0,visual:0,arrived:false};
        keys.KeyW=true;
        try{
          for(;aaa.frames<460;aaa.frames++){
            const {x,z}=player.pos,dx=to[0]-x,dz=to[1]-z;
            if(Math.hypot(dx,dz)<.10){aaa.arrived=true;break;}
            camYaw=Math.atan2(-dx,-dz);lastMouse=T;updatePlayer(1/60);
            const {x:nx,z:nz}=player.pos;
            if(road(nx,nz)){
              aaa.lane++;
              const d=nz-SZ;
              if(!aaa.laneRange)aaa.laneRange=[d,d];
              else{aaa.laneRange[0]=Math.min(d,aaa.laneRange[0]);aaa.laneRange[1]=Math.max(d,aaa.laneRange[1]);}
            }
            aaa.centerLane+=Number(trafficRoad(nx,nz));aaa.overlap+=Number(blocked(nx,nz));
            aaa.visual+=Number(withinStrip(nx,nz));
          }
        }finally{keys.KeyW=false;}
        return {...aaa,prompt:prompt(),pos:[player.pos.x,player.pos.z-SZ]};
      }
      const target=point(-120.5,-40),north=point(-120.5,-34.5),south=point(-120.5,-45.5);
      const paths={
        fromNorth:walk(north,target),fromSouth:walk(south,target),
        toNorth:walk(target,north),toSouth:walk(target,south),
        throughWall:walk(target,point(-122,-40)),
        acrossRoad:walk(point(-108.5,-38),point(-120.5,-38))
      };
      const locations={door:at(door.x,door.z),respawn:at(MAPS.sertao.respawn.x,MAPS.sertao.respawn.z),
        approach:at(...target),road:at(...point(-119.6,-38.5)),visualOnly:at(...point(-133,-40)),
        plainGround:at(...point(-120.5,-46))};
      // Varrer a chegada pelo norte (lado com pista), usando o corpo todo.
      const grid={north:{},south:{}};
      for(const r of [.35,.45,.5,.55]){
        for(const [direction,sign] of [['north',1],['south',-1]]){
          const allowed=[];
          for(let i=0;i<=40;i++){
            const x=-121+i*.025;
            if(Array.from({length:221},(_,j)=>SZ-40+sign*j*.025).every(z=>!road(x,z,r)&&!blocked(x,z,r-1e-6)))allowed.push(+x.toFixed(3));
          }
          grid[direction][r]=allowed;
        }
      }
      const prompts={eligible:0,bodyRoad:0,centerRoad:0,samples:0};
      for(let i=0;i<=48;i++)for(let j=0;j<=52;j++){
        const x=-121.4+i*.075,z=SZ-41.95+j*.075;
        if(blocked(x,z))continue;
        place(x,z);prompts.samples++;
        if(!/Casa do Samuel/.test(prompt()??''))continue;
        prompts.eligible++;prompts.bodyRoad+=Number(road(x,z));prompts.centerRoad+=Number(trafficRoad(x,z));
      }
      const arrivedOnFoot=walk(south,target);
      const wait=()=>new Promise(r=>setTimeout(r,620));
      getInteraction()?.fn();await wait();
      const entered=indoor,stored=indoorReturn?[indoorReturn.x,indoorReturn.z-SZ]:null;
      exitInterior();await wait();
      const exit={entered,stored,outside:!indoor,pos:[player.pos.x,player.pos.z-SZ],
        lane:road(player.pos.x,player.pos.z),centerLane:trafficRoad(player.pos.x,player.pos.z),
        collision:blocked(player.pos.x,player.pos.z)};
      return {paths,locations,grid,prompts,exit,arrivedOnFoot,strip:[box.min.x,box.max.x,box.min.z-SZ,box.max.z-SZ],
        house:[coll.minX,coll.maxX,coll.minZ-SZ,coll.maxZ-SZ],saveKeys:Object.keys(localStorage)};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);assert.deepEqual(result.saveKeys,[]);
    for(const key of ['fromNorth','fromSouth','toNorth','toSouth']){
      const p=result.paths[key];assert(p.arrived&&p.overlap===0&&p.visual>0,JSON.stringify({key,p}));
      if(key.endsWith('South')||process.env.BSL_CV_EXPECT_NORTH_OFFROAD==='1')assert.equal(p.lane,0,JSON.stringify({key,p}));
      else assert(p.lane>0&&p.laneRange,JSON.stringify({key,p}));
      if(key.startsWith('from'))assert.match(p.prompt,/Casa do Samuel/);
    }
    const {throughWall,acrossRoad}=result.paths;
    assert(!throughWall.arrived&&throughWall.lane+throughWall.overlap===0);
    assert(acrossRoad.arrived&&acrossRoad.lane>0);
    assert(result.locations.visualOnly.visual&&!result.locations.visualOnly.centerLane);
    assert(!result.locations.approach.lane&&result.locations.approach.visual);
    assert(result.locations.respawn.centerLane&&result.prompts.centerRoad>0&&result.prompts.eligible>result.prompts.bodyRoad);
    assert(Object.values(result.grid.north).every(xs=>xs.length===0));
    assert(result.grid.south['0.35'].includes(-120.5));
    assert(result.grid.south['0.35'].length>=result.grid.south['0.45'].length);
    assert(result.arrivedOnFoot.arrived&&result.arrivedOnFoot.lane===0);
    assert(result.exit.entered==='samuel_house'&&result.exit.outside&&!result.exit.collision);
    assert.deepEqual(result.exit.pos,result.exit.stored);
    assert(result.exit.centerLane&&result.exit.lane);
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
