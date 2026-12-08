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
const label=process.argv[3]||'vila-acesso-'+seed;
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
      const x0=109.887,y=VZ,front=y+28;
      setMap('vila');started=true;$('title').style.display='none';
      const matching=vilaRects.filter(([l,z,w,d,b])=>Math.abs(l+w/2-x0)<.002&&z===front&&w===7&&d===9&&b===0);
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
      const scan=(radius)=>{
        const u0=106.5,v0=y+26.05,step=.025,W=281,H=79;
        const at=(i,j)=>[u0+i*step,v0+j*step];
        const valid=new Uint8Array(W*H),cost=new Int32Array(W*H).fill(-1);
        for(let i=0;i<W;i++)for(let j=0;j<H;j++)valid[i*H+j]=clear(...at(i,j),radius);
        const ix=(v,b)=>Math.round((v-b)/step);
        const coord=(p,q)=>[ix(p,u0),ix(q,v0)];
        const [i0,j0]=coord(x,y+26.95), start=i0*H+j0, q=[];
        if(valid[start]){q.push(start);cost[start]=0;}
        for(let k=0;k<q.length;k++){
          const id=q[k],i=Math.floor(id/H),j=id%H;
          for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
            const a=i+di,b=j+dj,n=a*H+b;
            if(a<0||a>=W||b<0||b>=H||!valid[n]||cost[n]>=0)continue;
            cost[n]=cost[id]+1;q.push(n);
          }
        }
        const [postI]=coord(112,y+26.95);
        const across=(px)=>{const [i]=coord(px,y+26.95);return Array.from({length:H},(_,j)=>cost[i*H+j]>=0?+at(i,j)[1].toFixed(3):null).filter(v=>v!==null);};
        return {radius,west:across(x-2.9).length>0,east:across(113.3).length>0,
          poleCrossing:across(112),straightAtPole:Boolean(valid[postI*H+j0]),visited:q.length};
      };
      function walk(from,face,frames){
        player.pos.set(from[0],groundY(...from),from[1]);player.vel.set(0,0,0);player.onGround=true;
        player.group.rotation.y=face;camYaw=face;camPitch=.18;lastMouse=T;camInit=false;
        let road=0,hit=0;keys.KeyW=true;
        try{for(let i=0;i<frames;i++){updatePlayer(1/60);road+=Number(inRoad(player.pos.x,player.pos.z,.35));hit+=Number(blocked(player.pos.x,player.pos.z,.349));}}
        finally{keys.KeyW=false;}
        return {x:+player.pos.x.toFixed(4),z:+player.pos.z.toFixed(4),laneFrames:road,overlapFrames:hit};
      }
      const scenarios=[.35,.45,.5,.55].map(scan);
      const west=walk([x-2.55,y+26.95],-Math.PI/2,40);
      const blockedStraight=walk([113.3,y+26.95],Math.PI/2,50);
      const east=walk([113.3,y+27.49],Math.PI/2,50);
      const approach=walk([x,y+26.95],Math.PI,11);
      const label=getInteraction()?.label??null;
      const originalDoor=DOORS.find(k=>k.id==='marta_house');
      return {present:true,lot:{x,z,w,d},scenarios,west,blockedStraight,east,approach,label,
        marta:{x:originalDoor.x,z:originalDoor.z},saveKeys:Object.keys(localStorage)};
    });
    assert.deepEqual(errors,[]);assert.deepEqual(r.saveKeys,[]);
    if(worldSeed!==null)assert.equal(r.present,false,'Não confundir vizinho gerado com lote escolhido');
    else{
      assert(r.present);const normal=r.scenarios[0];assert(normal.west&&normal.east&&!normal.straightAtPole);
      assert.deepEqual(r.scenarios.map(s=>s.east),[true,true,true,false]);
      assert.equal(r.scenarios[2].poleCrossing.length,1,'Folga marginal em raio .50');
      for(const p of [r.west,r.east,r.approach])assert.equal(p.laneFrames+p.overlapFrames,0,JSON.stringify(p));
      assert(Math.abs(r.west.x-r.lot.x)<.26&&Math.abs(r.east.x-r.lot.x)<.26,JSON.stringify(r));
      assert(r.blockedStraight.x>112.3&&r.east.x<110.2,'A contraprova reta deve travar só no poste');
      assert(!r.label?.includes('Casa piloto')&&!r.label?.includes('Dona Marta'));
    }
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,worldSeed,...r},null,2)+'\n');
    console.log(JSON.stringify({seed,worldSeed,...r}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
