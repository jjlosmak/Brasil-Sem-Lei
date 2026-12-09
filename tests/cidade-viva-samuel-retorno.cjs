'use strict';
// Candidatos de retorno da casa de Samuel; só ensaio em navegador isolado.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'samuel-retorno-'+seed;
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
      function walk(from,to,fromExit=false){
        if(!fromExit)place(...from);const aaa={frames:0,lane:0,centerLane:0,laneRange:null,overlap:0,visual:0,arrived:false};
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
      const offset=z=>z-SZ,approach=point(-120.5,-40),south=point(-120.5,-45.5);
      const clear=(x,z,r)=>!road(x,z,r)&&!blocked(x,z,r)&&
        !vehicles.some(v=>carCircles(v).some(c=>Math.hypot(x-c.x,z-c.z)<1.4+r-.35))&&
        !props.some(p=>p.state==='idle'&&Math.hypot(x-p.home.x,z-p.home.z)<p.r+r);
      const scan=[];
      for(let i=0;i<=50;i++)for(let j=0;j<=78;j++){
        const x=-121.25+i*.05,z=SZ-42.6+j*.05;
        if(Math.hypot(x-door.x,z-door.z)>2.05||!clear(x,z,.45))continue;
        place(x,z);
        if(!/Casa do Samuel/.test(prompt()??''))continue;
        const r=[.45,.50,.55,.60,.65,.70].filter(r=>clear(x,z,r)).at(-1);
        scan.push({x:+x.toFixed(2),z:+offset(z).toFixed(2),r});
      }
      // Controles: âncora original, ponto de chegada comprovado e pontos em folgas maiores.
      const centers=[{name:'original',x:door.x,z:offset(door.z)},{name:'soleira',x:-120.5,z:-40},
        {name:'foraDaCasa',x:-119.8,z:-41.5},{name:'maisRecuado',x:-120.3,z:-41.6}];
      const wait=()=>new Promise(r=>setTimeout(r,620));
      const opts=[];
      for(const c of centers){
        const loc=point(c.x,c.z),y=groundY(...loc);
        place(...approach);getInteraction()?.fn();await wait();
        const inRoom=indoor,focus=worldFocus(),savedAnchor=[focus.x,offset(focus.z)],face=indoorReturn?.face;
        if(!indoorReturn)throw new Error('Entrada de controle não abriu');
        // Substituir o destino só no instante de saída no teste. Nada muda no runtime da branch.
        indoorReturn={...indoorReturn,x:loc[0],z:loc[1]};
        exitInterior();await wait();
        const actual=[player.pos.x,offset(player.pos.z)],outFace=camYaw,offer=prompt();
        opts.push({...c,inRoom,savedAnchor,actual,outFace,face,offer,y,outside:!indoor,
          usableRadii:[.35,.45,.5,.55,.6,.65,.7].filter(r=>clear(...loc,r)),
          toSouth:walk(loc,south,true),fromSouth:walk(south,loc)});
      }
      return {opts,grid:{count:scan.length,radii:[.45,.50,.55,.60,.65,.70].map(r=>[r,scan.filter(c=>c.r>=r).length])},
        door:[door.x,offset(door.z),door.face],respawn:[MAPS.sertao.respawn.x,offset(MAPS.sertao.respawn.z)],saveKeys:Object.keys(localStorage)};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);assert.deepEqual(result.saveKeys,[]);
    assert(result.grid.count>0);
    for(const o of result.opts) {
      assert.equal(o.inRoom,'samuel_house');assert(o.outside);
      assert.deepEqual(o.savedAnchor,result.door.slice(0,2));
      assert.equal(o.outFace,o.face);
      assert(Math.abs(o.actual[0]-o.x)+Math.abs(o.actual[1]-o.z)<1e-6);
    }
    const [base,...candidates]=result.opts;
    assert(!base.usableRadii.includes(.35),'Controle original deve pousar na pista');
    const clearWalks=o=>/Casa do Samuel/.test(o.offer??'')&&
      [o.toSouth,o.fromSouth].every(p=>p.arrived&&p.lane+p.overlap===0);
    assert(candidates[0].usableRadii.includes(.45)&&!candidates[0].usableRadii.includes(.5));
    assert(candidates.slice(1).every(o=>o.usableRadii.includes(.7)&&clearWalks(o)),JSON.stringify(candidates));
    assert(base.toSouth.lane>0,'Controle original deve tocar a pista nos primeiros passos');
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
