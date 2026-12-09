'use strict';
// Saída real da casa de Samuel, incluindo entrada pela história e contraprova.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'samuel-saida-'+seed;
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
    const legacy=process.env.BSL_CV_LEGACY==='1';
    const result=await page.evaluate(async()=>{
      setMap('sertao');started=true;$('title').style.display='none';
      const door=DOORS.find(d=>d.id==='samuel_house'), R=INTERIORS[door.id];
      const pos=()=>[player.pos.x,player.pos.y,player.pos.z];
      const aim=(x,z)=>Math.atan2(player.pos.x-x,player.pos.z-z);
      const place=(x,z)=>{player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);player.onGround=true;};
      const touchRoad=(x,z,r)=>Boolean(trafficRoad(x,z))||Array.from({length:32},(_,i)=>i*Math.PI/16).some(t=>trafficRoad(x+r*Math.cos(t),z+r*Math.sin(t)));
      const blocked=(x,z,r)=>colliders.some(c=>x>c.minX-r&&x<c.maxX+r&&z>c.minZ-r&&z<c.maxZ+r&&circleAABB(x,z,r,c));
      const wait=()=>new Promise(r=>setTimeout(r,590));
      const getAnchor=()=>{const f=worldFocus();return [f.x,f.y,f.z];};
      async function leave(room){
        place(room.exit.x,room.exit.z);const label=getInteraction()?.label;
        getInteraction()?.fn();await wait();
        const [x,y,z]=pos();
        return {label,position:[x,y,z],ground:groundY(x,z),road:touchRoad(x,z,.35),roadMargin:touchRoad(x,z,.70),
          overlap:blocked(x,z,.35),colliderMargin:blocked(x,z,.70),angle:camYaw,heading:player.group.rotation.y,
          outside:indoor===null,returned:!room.g.visible,prompt:getInteraction()?.label??null};
      }
      function walk(x,z){
        let steps=0,lane=0,overlap=0;
        keys.KeyW=true;
        try{
          for(;steps<200&&Math.hypot(player.pos.x-x,player.pos.z-z)>.1;steps++){
            camYaw=aim(x,z); lastMouse=T;updatePlayer(1/60);
            lane+=Number(touchRoad(player.pos.x,player.pos.z,.35));
            overlap+=Number(blocked(player.pos.x,player.pos.z,.349999));
          }
        }finally{keys.KeyW=false;}
        return {steps,lane,overlap,arrived:Math.hypot(player.pos.x-x,player.pos.z-z)<=.1};
      }
      place(-120.5,SZ-40);const offer=getInteraction()?.label;
      getInteraction()?.fn();await wait();
      const inside=indoor,anchor=getAnchor();
      const manual=await leave(R);
      const walking=walk(-120.5,SZ-45.5);
      const reapproach=walk(-119.8,SZ-41.5);
      getInteraction()?.fn();await wait();
      const reentry={room:indoor,anchor:getAnchor()};
      leaveInteriorNow();const aborted={room:indoor,visible:R.g.visible};
      const missions=[];
      const items=STORY.map(m=>m.src).filter(m=>m.steps.some(s=>s.tp?.room===R.id));
      for(const item of items){
        const step=item.steps.find(s=>s.t==='interior'&&s.id===R.id);
        place(-120.5,SZ-40);const m={kind:'story',data:{}};
        STEP.interior.start(m,step);
        STEP.interior.update(m,step,1/60);
        const marker=m.target?.x===door.x&&m.target?.z===door.z;await wait();
        const accepted=STEP.interior.update(m,step,1/60)===true;
        missions.push({n:item.n,marker,accepted,auto:m.data.autoDoor===true,anchor:getAnchor(),exit:await leave(R)});
      }
      place(-120.5,SZ-40);STEP.cenaInt.start({data:{}},{id:R.id});await wait();
      const cutscene={room:indoor,anchor:getAnchor(),exit:await leave(R)};
      const beforeSaveKeys=Object.keys(localStorage); money=147;saveGame(true);
      const data=readSave(),serialized=localStorage.getItem(SAVE_KEY);
      setMap('vila');applySave(data);
      const save={forbidden:/exitPoint|indoorReturn/.test(serialized),map:curMap,money,story:data.story};
      const respawn=MAPS.sertao.respawn;
      setMap('vila');const marta=DOORS.find(d=>d.id==='marta_house');
      place(marta.x,marta.z);getInteraction()?.fn();await wait();
      const control={room:indoor,anchor:getAnchor(),door:[marta.x,marta.z,marta.face],exit:await leave(INTERIORS[marta.id])};
      return {offer,inside,anchor,manual,walking,reapproach,reentry,aborted,missions,cutscene,save,beforeSaveKeys,control,
        door:[door.x,door.z,door.face],respawn:[respawn.x,respawn.z],marker:[loc('samuelDoor').x,loc('samuelDoor').z],origin:SZ};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert.deepEqual(errors,[]);
    const {door,origin}=result;const expectedAnchor=[door[0],.15,door[1]];
    assert.deepEqual(door,[-119.6,origin-40,-Math.PI/2]);
    assert.deepEqual(result.respawn,[-118.5,origin-38]);
    assert.deepEqual(result.marker,[-118,origin-40]);
    assert.match(result.offer,/Casa do Samuel/);
    assert.equal(result.inside,'samuel_house');
    assert.deepEqual(result.anchor,expectedAnchor);
    assert.deepEqual(result.reentry,{room:'samuel_house',anchor:expectedAnchor});
    assert.deepEqual(result.aborted,{room:null,visible:false});
    assert.equal(result.cutscene.room,'samuel_house');
    assert.deepEqual(result.cutscene.anchor,expectedAnchor);
    assert.deepEqual(result.missions.map(m=>m.n),[20,22]);
    for(const m of result.missions){
      assert(m.marker&&m.accepted&&m.auto);
      assert.deepEqual(m.anchor,expectedAnchor);
    }
    for(const o of [result.manual,...result.missions.map(m=>m.exit),result.cutscene.exit]){
      assert.match(o.label,/Sair/);
      assert(o.outside&&o.returned&&!o.overlap);
      assert.equal(o.angle,door[2]);assert.equal(o.heading,door[2]);
      assert.match(o.prompt,/Casa do Samuel/);
      if(legacy){
        assert.deepEqual(o.position,[door[0],.15,door[1]]);
        assert(o.road);
      }else{
        assert.deepEqual(o.position,[-119.8,o.ground,origin-41.5]);
        assert(!o.road&&!o.roadMargin&&!o.colliderMargin);
      }
    }
    assert(result.walking.arrived&&result.reapproach.arrived);
    assert.equal(result.walking.overlap+result.reapproach.overlap,0);
    assert(legacy?result.walking.lane>0:result.walking.lane+result.reapproach.lane===0);
    assert.deepEqual(result.beforeSaveKeys,[]);
    assert.deepEqual(result.save,{forbidden:false,map:'sertao',money:147,story:0});
    const m=result.control;
    assert.equal(m.room,'marta_house');assert.deepEqual(m.anchor,[m.door[0],.15,m.door[1]]);
    assert.deepEqual(m.exit.position,m.anchor);assert.equal(m.exit.angle,m.door[2]);assert(m.exit.returned);
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
