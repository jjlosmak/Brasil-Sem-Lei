'use strict';
// Auditoria da Mansão do Barão; não altera a campanha.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'porto-mansao-'+seed;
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
      const s=SHOPS_AT.mansion;
      const rect=shopRects.find(r=>r[5]==='mansion');
      if(!s||!rect)throw Error('Mansão ausente');
      const [loX,loZ,w,d]=rect,cx=loX+w/2,bz=loZ+d/2,cz=bz-3;
      const bs=colliders.filter(b=>b.minX>=cx-17&&b.maxX<=cx+17&&b.minZ>=cz-17&&b.maxZ<=cz+17);
      const box=bs.find(b=>b.minX===loX&&b.minZ===loZ&&b.maxX===loX+w&&b.maxZ===loZ+d);
      if(!box)throw Error('Colisor principal ausente');
      const roof=[loX-.3,loZ-.3,w+.6,d+.6];
      const portico=[cx-8.5,bz-d/2-1.6-1.7,17,3.4];
      const p=portoTraçado(cx,bz),n=portoTraçado(cx,bz+.1);
      const h=Math.atan2(n.x-p.x,n.z-p.z),c=Math.cos(h),sin=Math.sin(h);
      const scan=(r,projected=false)=>{
        const [x,z,w,d]=r,nx=Math.ceil(w/.25),nz=Math.ceil(d/.25);
        let hits=0,samples=0,first=null;
        for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
          const a=x+w*i/nx,b=z+d*j/nz,u=a-cx,v=b-bz;
          const q=projected?portoOrigem(p.x+c*u+sin*v,p.z+c*v-sin*u):{x:a,z:b};
          samples++;if(trafficRoad(q.x,q.z)){hits++;first??=q;}
        }
        return {samples,hits,first};
      };
      const space={logical:bs.map(b=>scan([b.minX,b.minZ,b.maxX-b.minX,b.maxZ-b.minZ])),
        body:scan([loX,loZ,w,d],true),roof:scan(roof,true),portico:scan(portico,true),roadControl:scan([cx-2,cz-29,4,2])};
      const road=(x,z,r=.35)=>Boolean(trafficRoad(x,z))||
        Array.from({length:16},(_,i)=>i*Math.PI/8).some(a=>trafficRoad(x+r*Math.cos(a),z+r*Math.sin(a)));
      const blocked=(x,z,r=.349)=>colliders.some(b=>x>b.minX-r&&x<b.maxX+r&&
        z>b.minZ-r&&z<b.maxZ+r&&circleAABB(x,z,r,b));
      const place=(x,z)=>{player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);player.onGround=true;};
      function walk(from,to){
        place(...from);let lane=0,overlap=0,arrived=false,i=0;
        keys.KeyW=true;
        try{
          for(;i<500;i++){
            const x=player.pos.x,z=player.pos.z,dx=to[0]-x,dz=to[1]-z;
            if(Math.hypot(dx,dz)<.1){arrived=true;break;}
            camYaw=Math.atan2(-dx,-dz);lastMouse=T;updatePlayer(1/60);
            lane+=Number(road(player.pos.x,player.pos.z));
            overlap+=Number(blocked(player.pos.x,player.pos.z));
          }
        }finally{keys.KeyW=false;}
        return {arrived,lane,overlap,frames:i,at:[player.pos.x,player.pos.z]};
      }
      const entry=[s.x,s.z],gate=[cx,cz-18.5];
      const paths={west:walk([cx-9,gate[1]],gate),east:walk([cx+9,gate[1]],gate),
        door:walk(gate,entry),back:walk(entry,gate),hedgeControl:walk([cx+6,gate[1]],[cx+6,cz-14])};
      place(...entry);
      const lock=getInteraction();
      const target=doorTarget('mansion');
      mission={def:{key:'mansion'},data:{}}; // Exercita a condição existente, não inicia missão.
      const open=getInteraction();
      mission=null; // A sequência de campanha fica fora do teste.
      open?.fn?.();
      return {entry,gate,target,paths,space,box,rect,colliders:bs.length,
        locked:{label:lock?.label,action:!!lock?.fn},open:{label:open?.label,action:!!open?.fn}};
    });
    await page.waitForFunction(()=>indoor==='mansion'&&!uiMode,null,{timeout:5000,polling:50});
    result.inside=await page.evaluate(()=>{
      const R=INTERIORS.mansion;
      const entry={x:player.pos.x,z:player.pos.z,expected:R.spawn,visible:R.g.visible};
      player.pos.set(R.exit.x,.15,R.exit.z);
      const p=getInteraction();p?.fn?.();return {...entry,label:p?.label};
    });
    await page.waitForFunction(()=>!indoor&&!uiMode,null,{timeout:5000,polling:50});
    result.returned=await page.evaluate(()=>({x:player.pos.x,z:player.pos.z,visible:INTERIORS.mansion.g.visible,keys:Object.keys(localStorage)}));
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);
    assert(result.colliders>=13,'Envoltória de colisores incompleta');
    assert(result.space.roadControl.hits>0,'Controle positivo da rua precisa alcançar a pista');
    for(const name of ['west','east','door','back']){
      const p=result.paths[name];assert(p.arrived&&p.lane+p.overlap===0,JSON.stringify(p));
    }
    assert(!result.paths.hedgeControl.arrived&&!result.paths.hedgeControl.lane&&!result.paths.hedgeControl.overlap,'A sebe deve bloquear a reta');
    assert(result.locked.label?.includes('portão trancado')&&!result.locked.action);
    assert(result.open.label?.includes('Entrar')&&result.open.action);
    assert.deepEqual([result.target.x,result.target.z],result.entry);
    assert(result.inside.visible&&result.inside.label?.includes('Sair'));
    assert.deepEqual([result.inside.x,result.inside.z],[result.inside.expected.x,result.inside.expected.z]);
    assert.deepEqual([result.returned.x,result.returned.z],result.entry);
    assert(!result.returned.visible);assert.deepEqual(result.returned.keys,[]);
    {
      assert([...result.space.logical,...['body','roof','portico'].map(k=>result.space[k])].every(v=>!v.hits),'Volume da mansão intercepta a pista');
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
