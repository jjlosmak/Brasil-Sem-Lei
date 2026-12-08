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
  await page.goto('http://127.0.0.1:'+server.address().port+'/?probeSeed='+(process.env.BSL_CV_SEED||20261207)+(process.env.BSL_CV_NO_PICS?'&noPics':''),{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>window.__game,null,{timeout:90000});

  const result=await page.evaluate(async()=>{
    const O=SZ,R=INTERIORS.samuel_house,door=DOORS.find(d=>d.id===R.id);
    setMap('sertao');started=true;paused=false;__game.setTime(13);__game.setWeather(0);
    const mesh=mapGroups.sertao.getObjectByName('samuel-shell');
    const roofMeshes=['samuel-eave','samuel-roof'].map(name=>mapGroups.sertao.getObjectByName(name));
    const built=!!mesh;
    const bounds=m=>new THREE.Box3().setFromObject(m);
    const shell=built?bounds(mesh):null;
    const box=colliders.find(b=>b.maxX===-121&&(built?b.minX===-130.4&&b.minZ===O-48.7&&b.maxZ===O-37.3:b.minX===-129&&b.minZ===O-43.5&&b.maxZ===O-36.5));
    if(!box)throw Error('Casca-base não encontrada; revisar limites');
    const valid=(x,z)=>!colliders.some(c=>circleAABB(x,z,.35,c));
    const fit=(name,l,r,b,t)=>{
      let total=0,lane=0,drive=0,renderRoad=0,clearance=Infinity,road=null;
      for(let a=0;a<=Math.round((r-l)*20);a++)for(let c=0;c<=Math.round((t-b)*20);c++){
        const x=l+.05*a,d=b+.05*c,z=O+d,n=ruaNear(x,z);
        total++;
        if(n){
          const gap=n.dist-n.road.width/2;
          if(gap<clearance){clearance=gap;road=n.road.name;}
          if(gap<=0)lane++;
        }
        if(trafficRoad(x,z))drive++;
        if(x>=-149.5&&x<=-114.5&&d>=-45&&d<=-35)renderRoad++;
      }
      const overlap=colliders.filter(c=>c!==box&&c.minX<r&&c.maxX>l&&c.minZ<O+t&&c.maxZ>O+b);
      return {name,bounds:[l,r,b,t],total,lane,drive,renderRoad,clearance,road,overlap};
    };
    const fits=[
      fit('atual',box.minX,box.maxX,box.minZ-O,box.maxZ-O),
      fit('beiral atual',-129.5,-120.5,-44,-36),
      fit('crescer mantendo frente',-132.4,-121,-44.7,-35.3),
      fit('girar planta sem deslocar',-130.4,-121,-45.7,-34.3),
      fit('girar e deslocar',-130.4,-121,-48.1,-36.7),
      fit('girar e deslocar + beiral de .25',-130.65,-120.75,-48.35,-36.45)
    ];
    const bounds2D=b=>[b.min.x,b.max.x,b.min.z-O,b.max.z-O];
    const real=built?{
      shell:fit('casca desenhada',...bounds2D(shell)),
      roofs:roofMeshes.map(m=>{
        if(!m)throw Error('Parte do telhado não encontrada');
        const b=bounds(m);
        return {...fit(m.name,...bounds2D(b)),height:b.max.y};
      }),
      wallHeight:shell.max.y-shell.min.y,
      aligns:[shell.min.x-box.minX,shell.max.x-box.maxX,shell.min.z-box.minZ,shell.max.z-box.maxZ],
      fenceGap:shell.min.x-(-131+.075),
      sillGap:door.x-box.maxX,
    }:null;
    const otherCols=JSON.stringify(colliders.filter(c=>c!==box));
    const roads=JSON.stringify(RUAS);
    const story=STORY.map(m=>m.src).filter(m=>m.steps.some(s=>s.tp?.room===R.id)).map(m=>({
      n:m.n,name:m.name,interior:m.steps.find(s=>s.t==='interior'),cast:m.steps.filter(s=>s.tp?.room===R.id).map(s=>s.tp)
    }));
    const refs={door,respawn:MAPS.sertao.respawn,anchor:loc('samuelDoor'),spawn:R.spawn,exit:R.exit};
    const locs={porta:door,retorno:refs.respawn,marcador:refs.anchor,nascimento:R.spawn,saida:R.exit,Samuel:{x:R.ox,z:R.oz-2.4},
      Lucas20:{x:R.ox,z:R.oz+1.2},Lucas22:{x:R.ox,z:R.oz-.4}};
    const checks=Object.entries(locs).map(([key,p])=>[key,valid(p.x,p.z)]);
    const captures={};
    const place=({x,z})=>{player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);player.onGround=true;};
    if(!new URLSearchParams(location.search).has('noPics')){
      renderer.setPixelRatio(1);renderer.setSize(1000,720,false);
      place(door);
      sun.position.set(-91,80,O-78);sun.target.position.set(-125,0,O-40);
      for(const [name,x,y,z] of [['frente',-108,5,-33],['lateral',-124,5,-27],['lado-sul',-123,5,-59],['fundos',-143,5,-45],['topo',-132,21,-47]]){
        const cam=new THREE.PerspectiveCamera(49,1000/720,.1,150);
        cam.position.set(x,y,O+z);cam.lookAt(-125,1.6,O-41);
        renderizarMundo(cam,false);captures[name]=renderer.domElement.toDataURL('image/png').split(',')[1];
      }
    }
    const snapshot=()=>({room:indoor,x:player.pos.x,z:player.pos.z,clear:valid(player.pos.x,player.pos.z)});
    const wait=()=>new Promise(r=>setTimeout(r,580));
    place(refs.respawn);camYaw=Math.atan2(player.pos.x-door.x,player.pos.z-door.z);
    keys.KeyW=true;
    for(let i=0;i<17;i++)updatePlayer(1/60);
    delete keys.KeyW;
    const walked=Math.hypot(player.pos.x-refs.respawn.x,player.pos.z-refs.respawn.z);
    const entry=getInteraction();entry?.fn();await wait();
    const entered=snapshot();place(R.exit);getInteraction()?.fn();await wait();
    const exited=snapshot();
    const missions=[];
    for(const item of story){
      place(door);
      const m={kind:'story',data:{}};
      STEP.interior.start(m,item.interior);
      const before=STEP.interior.update(m,item.interior,1/60);
      const pointed=m.target?.x===door.x&&m.target?.z===door.z;
      const interactDoor=getInteraction();
      if(!indoor&&!uiMode)interactDoor?.fn();await wait();
      const accepted=STEP.interior.update(m,item.interior,1/60);
      missions.push({n:item.n,pointed,before,accepted:accepted===true,at:snapshot()});
      exitInterior();await wait();
    }
    return {real,otherCols,roads,fits,story,refs,checks,layout:[R.w,R.d,R.h],walked,entry:entry?.label,entered,exited,missions,captures,saves:Object.keys(localStorage)};
  });
  for(const [k,bytes] of Object.entries(result.captures))fs.writeFileSync(path.join(out,label+'-'+k+'.png'),Buffer.from(bytes,'base64'));
  delete result.captures;
  result.errors=errors;
  const assert=require('node:assert/strict');
  assert.deepEqual(result.layout,[11,9,3.4]);
  if(process.env.BSL_CV_EXPECT_ENVELOPE==='1')assert(result.real,'A prova exige a casca do candidato, não a base');
  if(result.real){
    const {shell,roofs,wallHeight,aligns,fenceGap,sillGap}=result.real;
    const [l,r,b,t]=shell.bounds;
    assert(r-l>=9.399&&t-b>=11.399&&wallHeight>=3.799);
    assert(aligns.every(d=>Math.abs(d)<.00001));
    assert(fenceGap>.35&&sillGap>1.2);
    for(const part of [shell,...roofs]){
      assert(part.clearance>=.35&&part.lane===0&&part.drive===0&&part.overlap.length===0,JSON.stringify(part));
      assert(part.bounds[0]>-131+.075+.24,'Folga de projeção acima da cerca');
    }
    assert(roofs[1].height>roofs[0].height);
  }else assert.equal(result.fits[0].renderRoad,result.fits[0].total);
  for(const k of ['otherCols','roads'])result[k]=require('node:crypto').createHash('sha256').update(result[k]).digest('hex');
  assert(result.fits[2].lane>result.fits[0].lane&&result.fits[3].lane>result.fits[2].lane);
  assert(result.fits[4].clearance>.35&&result.fits[5].clearance<.35); // shell fits, roof leaves too little margin
  assert(result.checks.every(([,ok])=>ok));
  assert(result.walked>.25);
  assert.match(result.entry,/Casa do Samuel/);assert.equal(result.entered.room,'samuel_house');
  assert.equal(result.exited.room,null);assert(result.entered.clear&&result.exited.clear);
  assert.deepEqual(result.missions.map(m=>m.n),[20,22]);
  assert(result.missions.every(m=>m.accepted&&m.at.clear&&(m.pointed||m.before===true)));
  assert.deepEqual(result.saves,[]);assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({label,real:result.real,otherCols:result.otherCols,roads:result.roads,walked:result.walked,missions:result.missions}));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

