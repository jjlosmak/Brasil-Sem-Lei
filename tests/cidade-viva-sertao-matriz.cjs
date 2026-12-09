'use strict';
// Auditoria da Matriz e do coreto de São Bento; não altera a campanha.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'sertao-matriz-'+seed;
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
    const result=await page.evaluate(()=>{
      setMap('sertao');started=true;$('title').style.display='none';
      const road=(p,z,r=.35)=>Boolean(trafficRoad(p,z))||
        Array.from({length:16},(_,i)=>i*Math.PI/8).some(t=>trafficRoad(p+r*Math.cos(t),z+r*Math.sin(t)));
      const blocked=(p,z,r=.349)=>colliders.some(q=>p>q.minX-r&&p<q.maxX+r&&
        z>q.minZ-r&&z<q.maxZ+r&&circleAABB(p,z,r,q));
      const place=(p,z)=>{player.pos.set(p,groundY(p,z),z);player.vel.set(0,0,0);player.onGround=true;};
      // Raycast direto no mundo de São Bento; amostras no centro de cada piso visível.
      place(7,SZ-50);
      scene.updateMatrixWorld(true);
      const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,2);
      const surface=z=>{
        ray.ray.origin.set(0,1.5,SZ+z);
        const seen=ray.intersectObjects(scene.children,true).filter(hit=>{
          for(let o=hit.object;o;o=o.parent)if(!o.visible||o===player.group)return false;
          return true;
        });
        return seen.length?+seen[0].point.y.toFixed(4):null;
      };
      const top=(x,z)=>typeof matrizStairTop==='function'?matrizStairTop(x,z):null;
      const stairs=[-54.6,-55.2,-55.8,-56.4].map(z=>({z,mesh:surface(z),ground:groundY(0,SZ+z),
        support:top(0,SZ+z)??groundY(0,SZ+z)}));
      const pts=(x,z)=>[x,SZ+z];
      function walk(from,to,startHeight=null){
        place(...from);
        if(startHeight!==null)player.pos.y=startHeight;
        let lane=0,overlap=0,arrived=false,i=0,minY=Infinity,maxY=-Infinity,unsupported=0;
        const heights=new Set();
        keys.KeyW=true;
        try{
          for(;i<550;i++){
            const {x:p,z}=player.pos,dx=to[0]-p,dz=to[1]-z;
            if(Math.hypot(dx,dz)<.10){arrived=true;break;}
            camYaw=Math.atan2(-dx,-dz);lastMouse=T;updatePlayer(1/60);
            lane+=Number(road(player.pos.x,player.pos.z));
            overlap+=Number(blocked(player.pos.x,player.pos.z));
            const expected=top(player.pos.x,player.pos.z)??groundY(player.pos.x,player.pos.z);
            if(!player.onGround||Math.abs(player.pos.y-expected)>.01)unsupported++;
            heights.add(+player.pos.y.toFixed(3));
            minY=Math.min(minY,player.pos.y);maxY=Math.max(maxY,player.pos.y);
          }
        }finally{keys.KeyW=false;}
        return {arrived,lane,overlap,frames:i,minY,maxY,unsupported,heights:[...heights],at:[player.pos.x,+(player.pos.z-SZ).toFixed(4)]};
      }
      const paths={praçaSul:walk(pts(-12,-25),pts(12,-25)),igrejaOeste:walk(pts(-9,-52),pts(0,-52)),
        igrejaLeste:walk(pts(9,-52),pts(0,-52)),escada:walk(pts(0,-52),pts(0,-56.4)),
        descida:walk(pts(0,-56.4),pts(0,-52),.9),
        lateralAlta:walk(pts(4,-56.4),pts(2.6,-56.4)),
        saídaLateral:walk(pts(2.7,-56.4),pts(6,-56.4),.9),
        coretoControle:walk(pts(-12,-30),pts(0,-30)),paredeControle:walk(pts(0,-52),pts(0,-58))};
      place(0,SZ-55.8);player.pos.y=.6;
      keys.Space=true;updatePlayer(1/60);keys.Space=false;
      const jump={left:!player.onGround&&player.pos.y>.6,peak:player.pos.y,landed:false};
      for(let j=0;j<100;j++){
        updatePlayer(1/60);jump.peak=Math.max(jump.peak,player.pos.y);
        if(player.onGround){jump.landed=player.pos.y;break;}
      }
      const controls={outside:top(3.01,SZ-56.4),sameXBefore:top(0,SZ-54.59)};
      const staticState={colliders:colliders.map(b=>[b.minX,b.maxX,b.minZ,b.maxZ]),
        routes:MAPS.sertao.route,doors:DOORS.filter(d=>d.map==='sertao').map(d=>[d.label,d.x,d.z])};
      setMap('porto');controls.inactive=top(0,SZ-56.4);
      return {stairs,paths,jump,controls,staticState,streetControl:road(0,SZ-4),saveKeys:Object.keys(localStorage)};
    });
    result.staticHash=require('node:crypto').createHash('sha256').update(JSON.stringify(result.staticState)).digest('hex');
    delete result.staticState;
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);assert.deepEqual(result.saveKeys,[]);
    assert(result.streetControl);
    for(const key of ['praçaSul','igrejaOeste','igrejaLeste','escada']){
      const p=result.paths[key];assert(p.arrived&&p.overlap+p.lane===0,JSON.stringify({key,p}));
    }
    for(const key of ['coretoControle','paredeControle']){
      const p=result.paths[key];assert(!p.arrived&&p.overlap+p.lane===0,JSON.stringify({key,p}));
    }
    assert(result.stairs.every(s=>s.ground===0),'groundY do Sertão deve continuar intacto');
    assert(result.stairs[0].mesh!==null,'Raycast precisa ver o piso de controle');
    const tops=result.stairs.slice(1).map(s=>s.mesh);
    assert(tops.every((v,i)=>v!==null&&v>(i?tops[i-1]:result.stairs[0].mesh)),'Raycast não encontrou três patamares visuais');
    if(process.env.BSL_CV_EXPECT_MATRIZ_STAIR_SUPPORT==='1'){
      assert(result.stairs.slice(1).every(s=>Math.abs(s.mesh-s.support)<.01),'Apoio a pé diverge dos degraus renderizados');
      const up=result.paths.escada,down=result.paths.descida,side=result.paths.lateralAlta;
      assert.deepEqual(up.heights,[0,.3,.6,.9]);assert.equal(up.unsupported,0);
      assert(down.arrived&&down.overlap+down.lane+down.unsupported===0);
      assert.deepEqual(down.heights,[.9,.6,.3,0]);
      assert(!side.arrived&&side.at[0]>=3&&side.maxY===0&&side.overlap+side.lane===0);
      const off=result.paths.saídaLateral;
      assert(off.arrived&&off.overlap+off.lane===0&&off.heights.at(-1)===0);
      assert(off.heights.some(h=>h>0&&h<.9),'Saída lateral precisa cair sem teleporte');
      assert(result.jump.left&&result.jump.peak>1.1&&Math.abs(result.jump.landed-.6)<.01,JSON.stringify(result.jump));
      assert.deepEqual(result.controls,{outside:null,sameXBefore:null,inactive:null});
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
