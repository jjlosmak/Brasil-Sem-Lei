'use strict';
// Travessia a partir das calçadas opostas, com piso e obstáculos existentes.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'porto-travessia-'+seed;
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
      // markings() desenha as zebras a 1,5 u da borda dos cruzamentos,
      // com 2,6 u na direção transversal. A sonda reserva o raio de 0,35 u do Lucas.
      const offset=HRW+1.5,halfMark=1.3,radius=.35;
      function walk(points,corridor){
        place(...points[0]);
        const initialRoad=road(...points[0]),legs=[];
        keys.KeyW=true;
        try{
          for(const to of points.slice(1)){
            const leg={frames:0,lane:0,outsideMark:0,overlap:0,arrived:false,yJump:0};
            for(;leg.frames<480;leg.frames++){
              const {x:p,z,y}=player.pos,dx=to[0]-p,dz=to[1]-z;
              if(Math.hypot(dx,dz)<.10){leg.arrived=true;break;}
              camYaw=Math.atan2(-dx,-dz);lastMouse=T;updatePlayer(1/60);
              const nx=player.pos.x,nz=player.pos.z;
              if(road(nx,nz)){
                leg.lane++;
                if(Math.abs(nx-corridor.x)+radius>halfMark||Math.abs(nz-corridor.z)>HRW+radius)leg.outsideMark++;
              }
              leg.overlap+=Number(blocked(nx,nz));
              leg.yJump=Math.max(leg.yJump,Math.abs(player.pos.y-y));
            }
            if(!leg.arrived){
              const {x:nx,z:nz}=player.pos;
              leg.nearby={
                colliders:colliders.filter(c=>nx>=c.minX-1.2&&nx<=c.maxX+1.2&&nz>=c.minZ-1.2&&nz<=c.maxZ+1.2)
                  .map(c=>[c.minX,c.maxX,c.minZ,c.maxZ]),
                props:props.filter(p=>Math.hypot(nx-p.home.x,nz-p.home.z)<1.2).map(p=>[p.type,p.home.x,p.home.z,p.r]),
                vehicles:vehicles.filter(v=>carCircles(v).some(c=>Math.hypot(nx-c.x,nz-c.z)<2.4)).map(v=>[v.type,v.pos.x,v.pos.z])
              };
            }
            legs.push(leg);
            if(!leg.arrived)break;
          }
        }finally{keys.KeyW=false;}
        const pos=[player.pos.x,player.pos.z];
        return {initialRoad,finalRoad:road(...pos),pos,legs};
      }
      const sides=[{name:'z28',z:start,sign:1,edge:a},{name:'z84',z:end,sign:-1,edge:b}];
      const paths={},offsetPaths={};
      for(const {name,z,sign,edge} of sides)for(const dir of [-1,1]){
        const px=x+dir*offset,outer=z-sign*(HRW+.85),landing=edge+sign*1.5;
        const edgeBias=px+dir*.75;
        offsetPaths[name+(dir<0?'Oeste':'Leste')]=walk([[edgeBias,outer],[edgeBias,landing+sign*1.1],[x,landing+sign*1.1],[x,landing+sign*4]],{x:px,z});
        paths[name+(dir<0?'Oeste':'Leste')]=walk([[px,outer],[px,landing],[x,landing],[x,landing+sign*4]],{x:px,z});
      }
      const controls={
        // A reta aparente para a praça, pelo eixo da rua, parte da pista.
        direct:walk([[x,start-HRW-.85],[x,a+1.5]],{x:x-offset,z:start}),
        // Chega à outra calçada, mas 2,1 u fora da zebra a oeste.
        unmarked:walk([[x-offset-2.1,start-HRW-.85],[x-offset-2.1,a+1.5]],{x:x-offset,z:start})
      };
      return {bounds:[x,a,b],paths,offsetPaths,controls,saveKeys:Object.keys(localStorage)};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);assert.deepEqual(result.saveKeys,[]);
    assert.equal(Object.keys(result.paths).length,4);
    assert.equal(Object.keys(result.offsetPaths).length,4);
    const {direct,unmarked}=result.controls;
    assert(direct.initialRoad&&!direct.legs[0].arrived&&direct.legs[0].outsideMark>0);
    assert(!unmarked.initialRoad&&!unmarked.finalRoad&&unmarked.legs[0].arrived&&
      unmarked.legs[0].outsideMark===unmarked.legs[0].lane&&unmarked.legs[0].lane>0);
    const complete=p=>!p.initialRoad&&!p.finalRoad&&p.legs.length===3&&
      p.legs.every(l=>l.arrived&&l.overlap+l.outsideMark===0)&&
      p.legs[0].lane>0&&p.legs.slice(1).every(l=>l.lane===0);
    for(const [key,p] of Object.entries(result.offsetPaths))assert(complete(p),JSON.stringify({key,p}));
    const pinned={z28Oeste:[-37.75,-37.25,37.25,37.75],z84Leste:[-18.75,-18.25,74.25,74.75]};
    for(const [key,p] of Object.entries(result.paths)){
      const l=p.legs[0];
      assert(!p.initialRoad&&!p.finalRoad&&l.lane>0&&l.outsideMark+l.overlap===0,JSON.stringify({key,p}));
      if(process.env.BSL_CV_EXPECT_CENTER_CLEAR==='1'||!pinned[key])assert(complete(p),JSON.stringify({key,p}));
      else{
        assert.equal(p.legs.length,1);
        assert(!l.arrived&&l.nearby.props.length===0&&l.nearby.vehicles.length===0,JSON.stringify({key,p}));
        assert.deepEqual(l.nearby.colliders,[pinned[key]]);
      }
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
