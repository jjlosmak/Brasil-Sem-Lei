'use strict';
// Auditoria da Praça dos Navegantes; não altera a campanha.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'porto-praca-'+seed;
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
      setMap('porto');started=true;$('title').style.display='none';
      const {x,start,end}=PRAÇA_PORTO;
      const a=start+HRW,b=end-HRW,mid=(a+b)/2;
      const road=(p,z,r=.35)=>Boolean(trafficRoad(p,z))||
        Array.from({length:16},(_,i)=>i*Math.PI/8).some(t=>trafficRoad(p+r*Math.cos(t),z+r*Math.sin(t)));
      const blocked=(p,z,r=.349)=>colliders.some(q=>p>q.minX-r&&p<q.maxX+r&&
        z>q.minZ-r&&z<q.maxZ+r&&circleAABB(p,z,r,q));
      const place=(p,z)=>{player.pos.set(p,groundY(p,z),z);player.vel.set(0,0,0);player.onGround=true;};
      function walk(from,to){
        place(...from);let lane=0,overlap=0,arrived=false,i=0,yJump=0;
        keys.KeyW=true;
        try{
          for(;i<810;i++){
            const {x:p,z,y}=player.pos,dx=to[0]-p,dz=to[1]-z;
            if(Math.hypot(dx,dz)<.1){arrived=true;break;}
            camYaw=Math.atan2(-dx,-dz);lastMouse=T;updatePlayer(1/60);
            lane+=Number(road(player.pos.x,player.pos.z));
            overlap+=Number(blocked(player.pos.x,player.pos.z));
            yJump=Math.max(yJump,Math.abs(player.pos.y-y));
          }
        }finally{keys.KeyW=false;}
        return {arrived,lane,overlap,frames:i,at:[player.pos.x,player.pos.z],yJump};
      }
      // Os vãos são determinados pelos colisores reais; não removemos os balizadores.
      const rows=[a+.9,b-.9].map(z=>{
        const bs=colliders.filter(q=>Math.abs((q.minZ+q.maxZ)/2-z)<1e-6&&q.minX>=x-8&&q.maxX<=x+8&&
          Math.abs(q.maxX-q.minX-.26)<1e-6&&Math.abs(q.maxZ-q.minZ-.26)<1e-6).sort((u,v)=>u.minX-v.minX);
        const gaps=bs.slice(1).map((q,i)=>({x:(q.minX+bs[i].maxX)/2,w:q.minX-bs[i].maxX}));
        return {z,count:bs.length,gaps,center:(bs[5]?.minX+bs[5]?.maxX)/2};
      });
      const g=rows[0].gaps.reduce((v,q)=>Math.abs(q.x-x)<Math.abs(v.x-x)?q:v);
      const near=[g.x,a+.42],far=[g.x,b-.42];
      const paths={northToSouth:walk(near,far),southToNorth:walk(far,near),
        westToEast:walk([x-7,.5+mid],[x+7,.5+mid]),
        bollard:walk([rows[0].center,a+.42],[rows[0].center,a+2.2])};
      const i=NODES.findIndex(n=>n.x===x&&n.z===start),j=NODES.findIndex(n=>n.x===x&&n.z===end);
      const adjacent=NODES.findIndex(n=>n.x===x-56&&n.z===start);
      const graph={bothPresent:i>=0&&j>=0,forward:NODES[i]?.n.includes(j),backward:NODES[j]?.n.includes(i),
        neighboring:NODES[i]?.n.includes(adjacent)&&NODES[adjacent]?.n.includes(i)};
      let gridTested=0,roadInside=0;
      for(let ix=0;ix<=75;ix++)for(let iz=0;iz<=195;iz++){
        const p=x-7.5+ix*.2,z=a+.5+iz*.2;gridTested++;roadInside+=Number(road(p,z));
      }
      return {bounds:[x,a,b],rows,paths,graph,gridTested,roadInside,
        roadControls:[road(x,start),road(x,end)],saveKeys:Object.keys(localStorage)};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);assert.deepEqual(result.saveKeys,[]);
    assert.deepEqual(result.graph,{bothPresent:true,forward:false,backward:false,neighboring:true});
    assert.deepEqual(result.roadControls,[true,true]);
    assert.equal(result.roadInside,0);
    for(const row of result.rows){
      assert.equal(row.count,10);assert(row.gaps.every(g=>Math.abs(g.w-1.19)<1e-6));
    }
    for(const key of ['northToSouth','southToNorth','westToEast']){
      const p=result.paths[key];assert(p.arrived&&p.lane+p.overlap===0,JSON.stringify({key,p}));
    }
    const p=result.paths.bollard;assert(!p.arrived&&p.lane+p.overlap===0,JSON.stringify(p));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
