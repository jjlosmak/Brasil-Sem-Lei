'use strict';
// Reabre save sintético pelo botão Continuar; compara retorno regional, porta e viagem.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const expectPilot=process.env.BSL_CV_RESPAWN_EXPECT==='pilot';
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'sertao-respawn-'+seed;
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
    const save={map:'sertao',story:20,money:147,tod:13,sideDone:{}};
    await page.addInitScript(d=>localStorage.setItem('santaesperanca_save_v1',JSON.stringify(d)),save);
    await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await page.waitForFunction(()=>window.__game,null,{timeout:90000});
    // Keep Playwright's synthetic click from moving the camera after the pointer is locked.
    // The real menu click and all spawn/transition code still run.
    await page.evaluate(()=>{Object.defineProperty(HTMLCanvasElement.prototype,'requestPointerLock',{configurable:true,value:()=>Promise.resolve()});});
    await page.locator('#btnCont').click();
    const result=await page.evaluate(async()=>{
      const M=MAPS.sertao,D=DOORS.find(d=>d.id==='samuel_house');
      async function until(done,name){
        const start=performance.now();
        while(!done()&&performance.now()-start<6500)await new Promise(r=>setTimeout(r,40));
        if(!done())throw new Error('Transição não terminou: '+name);
      }
      const road=(x,z,r=.35)=>Boolean(trafficRoad(x,z))||
        Array.from({length:32},(_,i)=>i*Math.PI/16).some(t=>trafficRoad(x+r*Math.cos(t),z+r*Math.sin(t)));
      const blocked=(x,z,r)=>colliders.some(c=>x>c.minX-r&&x<c.maxX+r&&z>c.minZ-r&&z<c.maxZ+r&&circleAABB(x,z,r,c));
      const vehiclesNear=(x,z,r)=>vehicles.some(v=>carCircles(v).some(c=>Math.hypot(x-c.x,z-c.z)<1.4+r-.35));
      const propsNear=(x,z,r)=>props.some(p=>p.state==='idle'&&Math.hypot(x-p.home.x,z-p.home.z)<p.r+r);
      const state=()=>{const {x,y,z}=player.pos;return {x,y,z,map:curMap,angle:camYaw,story,money,
        ground:groundY(x,z),road:road(x,z),centerRoad:Boolean(trafficRoad(x,z)),blocked:blocked(x,z,.349999),
        vehicle:vehiclesNear(x,z,.35),prop:propsNear(x,z,.35),room:indoor,prompt:getInteraction()?.label??null};};
      const savedBefore=localStorage.getItem(SAVE_KEY);
      const continued=state();
      const continuedMargin=.70;
      const margin={road:road(continued.x,continued.z,continuedMargin),blocked:blocked(continued.x,continued.z,continuedMargin),vehicle:vehiclesNear(continued.x,continued.z,continuedMargin),prop:propsNear(continued.x,continued.z,continuedMargin)};
      const walk=(x,z)=>{
        let frames=0,roadFrames=0,blockedFrames=0;
        keys.KeyW=true;
        try{
          for(;frames<220;frames++){
            if(Math.hypot(x-player.pos.x,z-player.pos.z)<=.1)break;
            camYaw=Math.atan2(player.pos.x-x,player.pos.z-z);lastMouse=T;T+=1/60;updatePlayer(1/60);
            const p=player.pos;
            roadFrames+=Number(road(p.x,p.z));
            blockedFrames+=Number(blocked(p.x,p.z,.349999));
          }
        }finally{keys.KeyW=false;}
        return {frames,roadFrames,blockedFrames,arrived:Math.hypot(x-player.pos.x,z-player.pos.z)<=.1};
      };
      const approach=[-120.5,SZ-45.5];
      const continuedWalk=walk(...approach);
      const place=(x,z)=>{player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);player.onGround=true;};
      const clear=(x,z,r)=>!road(x,z,r)&&!blocked(x,z,r)&&!vehiclesNear(x,z,r)&&!propsNear(x,z,r);
      const scan=[];
      for(let i=0;i<=48;i++)for(let j=0;j<=64;j++){
        const x=+(-121.4+i*.1).toFixed(2),z=SZ+ +(-45.6+j*.1).toFixed(2);
        if(Math.hypot(x-M.respawn.x,z-M.respawn.z)>7||Math.hypot(x-D.x,z-D.z)<=2.25||!clear(x,z,.70))continue;
        place(x,z);
        if(getInteraction()?.label)continue;
        scan.push({x,z,distance:Math.hypot(x-M.respawn.x,z-M.respawn.z)});
      }
      const sample=scan.sort((a,b)=>a.distance-b.distance).slice(0,24).map(p=>{
        place(p.x,p.z);camYaw=continued.angle;
        return {...p,ground:player.pos.y,walk:walk(...approach),promptAtEnd:getInteraction()?.label??null};
      });
      const valid=sample.filter(p=>p.walk.arrived&&!p.walk.roadFrames&&!p.walk.blockedFrames);
      place(-120.5,SZ-40);
      const doorLabel=getInteraction()?.label;
      getInteraction()?.fn(); await until(()=>indoor===D.id&&uiMode===null,'entrar');
      const room=INTERIORS.samuel_house;
      const m=worldFocus(),anchor=[m.x,m.y,m.z];
      place(room.exit.x,room.exit.z);getInteraction()?.fn();
      await until(()=>!indoor&&uiMode===null,'sair');const exit=state();
      setMap('porto');travelTo('sertao',false);
      await until(()=>curMap==='sertao'&&uiMode===null,'ônibus');const foot=state();
      setMap('porto');const c=spawnVehicle({x:-10,z:0,heading:0,mode:'parked',type:'sedan',color:0x555555});
      if(!c)throw new Error('Controle de chegada de carro sem veículo');
      player.car=c;travelTo('sertao',true);
      await until(()=>curMap==='sertao'&&uiMode===null,'rodovia');const car=state(),carHeading=c.heading;
      player.car=null;respawnService('hospital');const hospital=state();
      setMap('sertao');respawnService('police');const police=state();
      return {continued,continuedWalk,margin,doorLabel,anchor,exit,foot,car,carHeading,hospital,police,possible:scan.length,
        sampled:sample.length,valid,origin:SZ,door:[D.x,D.z],marker:[loc('samuelDoor').x,loc('samuelDoor').z],
        hospitalPoint:[SHOPS_AT.hospital.x,SHOPS_AT.hospital.z],policePoint:[SHOPS_AT.police.x,SHOPS_AT.police.z],
        savedBefore,stored:localStorage.getItem(SAVE_KEY),saveKeys:Object.keys(localStorage)};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);
    const r=result,{origin}=r;
    assert.deepEqual([r.continued.map,r.continued.x,r.continued.z,r.continued.story,r.continued.money],['sertao',-118.5,origin-(expectPilot?42:38),20,147]);
    assert.equal(r.continued.angle,-Math.PI/2);
    assert(r.continuedWalk.arrived&&!r.continuedWalk.blockedFrames);
    if(expectPilot){
      assert.equal(r.continued.y,r.continued.ground);
      assert.equal(r.continued.room,null);assert.equal(r.continued.prompt,null);
      assert.deepEqual(r.margin,{road:false,blocked:false,vehicle:false,prop:false});
      assert.equal(r.continuedWalk.roadFrames,0);
    }else{
      assert(r.continued.centerRoad&&r.continued.road&&!r.continued.blocked);
      assert.notEqual(r.continued.y,r.continued.ground);
      assert(r.continuedWalk.roadFrames>0);
    }
    assert(r.possible>=24&&r.sampled===24&&r.valid.length>0);
    const best=r.valid[0];
    assert(Math.hypot(best.x-r.door[0],best.z-r.door[1])>2.25);
    assert(Math.hypot(best.x-r.exit.x,best.z-r.exit.z)>.5);
    assert.match(r.doorLabel,/Casa do Samuel/);
    assert.deepEqual(r.anchor,[r.door[0],.15,r.door[1]]);
    assert.deepEqual(r.marker,[-118,origin-40]);
    assert.deepEqual([r.exit.x,r.exit.z],[-119.8,origin-41.5]);
    assert(r.exit.room===null&&!r.exit.road&&r.exit.y===r.exit.ground);
    assert.deepEqual([r.foot.map,r.foot.x,r.foot.z],['sertao',-10,origin+5]);
    assert.deepEqual([r.car.map,r.car.x,r.car.z,r.carHeading],['sertao',130,origin+2.2,Math.PI/2]);
    assert.deepEqual([r.hospital.map,r.hospital.x,r.hospital.z],['porto',...r.hospitalPoint]);
    assert.deepEqual([r.police.map,r.police.x,r.police.z],['porto',...r.policePoint]);
    assert.equal(r.savedBefore,r.stored);assert.deepEqual(JSON.parse(r.stored),save);
    assert.deepEqual(r.saveKeys,['santaesperanca_save_v1']);
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
