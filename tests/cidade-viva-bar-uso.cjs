'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true});
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')), label=process.argv[3]||'atual';
(async()=>{
 const server=http.createServer((req,res)=>{
   const u=new URL(req.url,'http://localhost');
   const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
   if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
   const t={'.js':'text/javascript','.html':'text/html','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'}[path.extname(f)];
   try{res.setHeader('Content-Type',t||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 let browser;
 try{
 browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1000,height:720}}), errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{let n=Number(new URLSearchParams(location.search).get("probeSeed"))||20261207;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296); window.requestAnimationFrame=()=>0;});
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?probeSeed='+(process.env.BSL_CV_SEED||20261207),{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});
  const reserve=process.env.BSL_CV_SLOT==='1';
  if(reserve&&!(await page.evaluate(()=>typeof InteractionSlot!=='undefined')))await page.addScriptTag({path:path.join(root,'js/interaction-slot.js')});
  const result=await page.evaluate((reserve)=>{
    const O=SZ,group=mapGroups.sertao.getObjectByName('Bar do Sertão'),seatApproach=group.userData.pontosDeUso.assento;
    setMap('sertao'); __game.setTime(13); __game.setWeather(0);
    const p0={x:40.82,z:O+6.60};
    const to=(x,z)=>({x,z:O+z});
    const way=[p0,to(40.82,8.72),to(39.35,8.72),to(39.35,13.20),to(37.27,13.20),seatApproach];
    const distances=(x,z)=>colliders.reduce((d,b)=>Math.min(d,Math.hypot(Math.max(b.minX-x,0,x-b.maxX),Math.max(b.minZ-z,0,z-b.maxZ))),Infinity);
    const pathClearance=points=>points.slice(1).map((b,i)=>{
      const a=points[i],steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.04);
      let min=Infinity;for(let j=0;j<=steps;j++)min=Math.min(min,distances(lerp(a.x,b.x,j/steps),lerp(a.z,b.z,j/steps)));
      return min;
    });
    const npc=peds.find(p=>p.role==='civ'&&p.route?.length===2&&p.route.every(r=>r.z===O+6.6));
    if(!npc)throw Error('Não há NPC ambiente com rota no passeio do bar');
    const identity={range:npc.route.map(r=>r.x),z:npc.route[0].z-O,population:peds.length};
    const put=(p,x,z)=>{p.pos.set(x,groundY(x,z),z);p.vel.set(0,0,0);};
    const orig={route:npc.route,ri:npc.ri,tgt:npc.tgt,pos:npc.pos.clone(),paused:npc.walkPause};
    const records={};
    const other=a=>a===npc?player:npc;
    const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<r;
    const slot=reserve?InteractionSlot.create({
      atApproach:a=>near(a.pos,seatApproach,a===npc?.41:.13)&&distances(a.pos.x,a.pos.z)>.35,
      canExit:a=>!near(other(a).pos,p0,.75)&&pathClearance(way).every(d=>d>.35),
      atExit:a=>near(a.pos,p0,a===npc?.41:.13)
    }):null;
    const norm=(x)=>+x.toFixed(4);
    camera.position.set(40.8,4,O+7);
    // Isola a aproximação e o retorno de um pedestre real, sem injetar pedestres na população.
    put(npc,p0.x,p0.z);put(player,52,O+11);
    const npcTicket=slot?.reserve(npc);
    if(slot){records.contended=slot.reserve(player)===null;records.early=slot.enter(npcTicket)===false;}
    npc.route=way.slice(1).concat(way.slice(0,-1).reverse());
    npc.ri=0;npc.tgt=npc.route[0];npc.walkPause=0;
    let approached=false,returned=false,minNpc=Infinity,firstStep=0;
    for(let i=0;i<1800;i++){
      updatePeds(1/60);
      const d=distances(npc.pos.x,npc.pos.z);
      // O sistema atual corrige a posição depois do passo; não aceitamos penetração após update.
      minNpc=Math.min(minNpc,d);
      if(!approached&&Math.hypot(npc.pos.x-seatApproach.x,npc.pos.z-seatApproach.z)<.41){approached=true;firstStep=i;
        if(slot){
          records.npcEntered=slot.enter(npcTicket);
          put(player,p0.x,p0.z);
          records.npcWait=slot.requestExit(npcTicket)==='blocked'&&slot.reserve(player)===null;
          put(player,52,O+11);
          records.npcExit=slot.requestExit(npcTicket)==='exiting';
          records.npcEarlyRelease=slot.finishExit(npcTicket)===false;
        }
      }
      if(approached&&Math.hypot(npc.pos.x-p0.x,npc.pos.z-p0.z)<.41){returned=true;if(slot)records.npcFinished=slot.finishExit(npcTicket);break;}
    }
    Object.assign(npc,{route:orig.route,ri:orig.ri,tgt:orig.tgt,walkPause:orig.paused});npc.pos.copy(orig.pos);
    // Lucas percorre o mesmo corredor via input. Não simula teleporte por trecho.
    put(player,p0.x,p0.z);player.onGround=true;
    const walk=pts=>pts.map(t=>{
      let min=Infinity;keys.KeyW=true;
      for(let i=0;i<200;i++){
        const x=player.pos.x,z=player.pos.z,dx=t.x-x,dz=t.z-z;
        if(Math.hypot(dx,dz)<.13)break;
        camYaw=Math.atan2(-dx,-dz);updatePlayer(1/60);
        min=Math.min(min,distances(player.pos.x,player.pos.z));
      }
      delete keys.KeyW;player.vel.set(0,0,0);
      return {remaining:norm(Math.hypot(player.pos.x-t.x,player.pos.z-t.z)),clearance:norm(min)};
    });
    const playerTicket=slot?.reserve(player);
    const playerIn=walk(way.slice(1));
    if(slot){
      records.playerEntered=slot.enter(playerTicket);
      records.playerExit=slot.requestExit(playerTicket)==='exiting';
    }
    const playerOut=walk(way.slice(0,-1).reverse());
    if(slot)records.playerFinished=slot.finishExit(playerTicket)&&slot.phase==='free';
    // Só uma pose de inspeção, sem registrar interação nem tocar em personagens no jogo normal.
    const rig=makePerson({...LOOK_DEFAULT});
    const pose=(rootY,seatZ)=>{
      rig.group.position.set(37.07,rootY,O+seatZ);rig.group.rotation.y=-Math.PI/2;
      for(let frame=0;frame<30;frame++)animPerson(rig,1/60,{pose:'sit'});
      rig.group.updateMatrixWorld(true);
      const hip=rig.legL.getWorldPosition(new THREE.Vector3());
      const knees=[rig.kneeL,rig.kneeR].map(k=>new THREE.Box3().setFromObject(k));
      return {hip:[norm(hip.x),norm(hip.y),norm(hip.z-O)],
        feet:norm(Math.min(...knees.map(k=>k.min.y))),
        overlapsTable:knees.some(k=>k.max.x>37.48&&k.min.x<38.55&&k.min.z<O+11.75&&k.max.z>O+10.17)};
    };
    const stock=pose(.02,11.18), prototype=pose(.53-.78,12.13);
    const tooClose=distances(37.27,O+11.18),seatBackoff=seatApproach.z-O;
    return {reservation:reserve?records:null,pose:{stock,prototype},straight:norm(pathClearance([p0,seatApproach])[0]),detour:pathClearance(way).map(norm),
      npc:{...identity,approached,returned,clearance:norm(minNpc),firstStep,restored:npc.route===orig.route&&npc.tgt===orig.tgt&&npc.ri===orig.ri&&peds.length===identity.population},
      playerIn,playerOut,seatBackoff:norm(seatBackoff),tooClose:norm(tooClose),
      stored:Object.keys(localStorage),colliders:colliders.length};

  },reserve);
  const assert=require('node:assert/strict');
  result.errors=errors;fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result));
  assert.deepEqual(errors,[]);
  assert(result.straight<.28,'O atalho direto deve continuar recusado: cruza a fachada');
  assert(result.detour.every(d=>d>.35),'Passagem deve caber para o raio do jogador');
  assert(result.npc.approached&&result.npc.returned&&result.npc.restored,'Pedestre existente deve chegar e voltar');
  assert(result.npc.clearance>=.279,'Pedestre sem penetração após o passo');
  assert([...result.playerIn,...result.playerOut].every(p=>p.remaining<.13&&p.clearance>=.349),'Controle normal, sem atravessar paredes');
  assert(result.tooClose<.28&&result.seatBackoff>12.48,'Só a aproximação não é a pose sentada');
  assert(result.pose.stock.hip[1]>.7&&result.pose.stock.overlapsTable,'O assento legado não encaixa neste móvel');
  assert(Math.abs(result.pose.prototype.hip[1]-.53)<.01&&!result.pose.prototype.overlapsTable,
    'A pose de referência deve caber na faixa livre do banco');
  if(reserve)assert.deepEqual(result.reservation,{contended:true,early:true,npcEntered:true,npcWait:true,npcExit:true,npcEarlyRelease:true,
    npcFinished:true,playerEntered:true,playerExit:true,playerFinished:true});
  assert.deepEqual(result.stored,[]);

 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
