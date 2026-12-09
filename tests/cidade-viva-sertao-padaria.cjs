'use strict';
// Auditoria da calçada da Padaria São Bento; não altera a campanha.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'sertao-padaria-'+seed;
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
      const x=-41;
      const face=colliders.find(q=>q.minX<x&&q.maxX>x&&Math.abs(q.minZ-SZ-6)<1e-8);
      if(!face)throw Error('Colisor da fachada não encontrado');
      const road=(p,z,r=.35)=>Boolean(trafficRoad(p,z))||
        Array.from({length:16},(_,i)=>i*Math.PI/8).some(t=>trafficRoad(p+r*Math.cos(t),z+r*Math.sin(t)));
      const blocked=(p,z,r=.349)=>colliders.some(q=>p>q.minX-r&&p<q.maxX+r&&
        z>q.minZ-r&&z<q.maxZ+r&&circleAABB(p,z,r,q));
      const place=(p,z)=>{player.pos.set(p,groundY(p,z),z);player.vel.set(0,0,0);player.onGround=true;};
      function walk(from,to){
        place(...from);let lane=0,overlap=0,arrived=false,i=0;
        keys.KeyW=true;
        try{
          for(;i<340;i++){
            const {x:p,z}=player.pos,dx=to[0]-p,dz=to[1]-z;
            if(Math.hypot(dx,dz)<.1){arrived=true;break;}
            camYaw=Math.atan2(-dx,-dz);lastMouse=T;updatePlayer(1/60);
            lane+=Number(road(player.pos.x,player.pos.z));
            overlap+=Number(blocked(player.pos.x,player.pos.z));
          }
        }finally{keys.KeyW=false;}
        return {arrived,lane,overlap,frames:i,at:[player.pos.x,+(player.pos.z-SZ).toFixed(5)]};
      }
      const front=SZ+5.5;
      const walks={west:walk([-48,front],[x,front]),east:walk([-34,front],[x,front]),
        wall:walk([x,front],[x,SZ+7])};
      const width={};
      for(const radius of [.35,.45,.50,.55]){
        const free=[];
        for(let iz=0;iz<=60;iz++){
          const z=SZ+4.75+iz*.025;
          if(Array.from({length:281},(_,i)=>-48+.05*i).every(p=>!road(p,z,radius)&&!blocked(p,z,radius)))free.push(+(z-SZ).toFixed(3));
        }
        width[radius]=free;
      }
      place(x,front);
      const label=getInteraction()?.label??null;
      return {face,walks,width,label,controls:{road:road(x,SZ+4.85),wall:blocked(x,SZ+6.1)},saveKeys:Object.keys(localStorage)};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);assert.deepEqual(result.saveKeys,[]);
    assert.deepEqual(result.controls,{road:true,wall:true});
    for(const key of ['west','east']){
      const p=result.walks[key];assert(p.arrived&&p.overlap+p.lane===0,JSON.stringify({key,p}));
    }
    assert(!result.walks.wall.arrived&&!result.walks.wall.overlap,'A fachada deve bloquear a reta');
    assert(result.width[.35].includes(5.5),'Corredor central não aparece na grade');
    assert.equal(result.width[.55].length,0,'Contraprova: largura insuficiente para o raio maior');
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
