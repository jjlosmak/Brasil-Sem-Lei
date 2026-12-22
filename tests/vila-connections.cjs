'use strict'
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),srv=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f))}catch{res.writeHead(404).end()}});
const key='santaesperanca_save_v1',save=JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map:'vila'});
(async()=>{let browser;await new Promise(r=>srv.listen(0,'127.0.0.1',r));try{
browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const rows=[];
for(const seed of [20261222,20261223]){
 const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));await p.addInitScript(({s,key,save})=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');localStorage.setItem(key,save)}, {s:seed,key,save});await p.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont').onclick!==null,null,{timeout:90000});await p.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});await p.locator('#btnCont').click();
 const outcome=await p.evaluate(async({key,save})=>{
  const ok=(b,m)=>{if(!b)throw Error(m)};ok(started&&curMap==='vila'&&story===5&&money===1234,'Continuar');ok(localStorage.getItem(key)===save,'save antes');
  const routes=JSON.stringify({main:MAPS.vila.route,road:RUAS.vila.map(r=>[r.name,r.from,r.to,r.width]),bus:TRAVEL});
  const results={};let blockedChecks=0;
  const c=spawnVehicle({x:154,z:VZ+22.2,heading:-Math.PI/2,mode:'parked',type:'sedan'});enterCar(c);ok(player.car===c,'ficou no carro');
  const reset=(portal,opts={})=>{
    keys.KeyW=true;keys.KeyS=false;keys.ArrowUp=keys.ArrowDown=false;keys.Space=false;
    c.mode='player';c.autopilot=false;c.dead=false;c.burn=0;c.hp=c.maxHp;c.steer=0;c.speed=opts.speed??12;c.heading=opts.heading??(-portal.dir*Math.PI/2);c.prevHeading=c.heading;c.prevSpeed=c.speed;
    c.pos.set(opts.x??(portal.edge-2*portal.dir),0,opts.z??portal.menuZ);player.pos.copy(c.pos);c.mesh.rotation.y=c.heading;
    mission=null;gps.target=null;uiMode=null;paused=false;player.storyMotion=false;
  };
  const fixed=dt=>{T+=dt;step(dt)};
  const wait=async(fn,label,time=5000)=>{const end=performance.now()+time;while(!fn()){if(performance.now()>end)throw Error(label);await new Promise(r=>setTimeout(r,25));}};
  const run=async(portal,opts={})=>{reset(portal,opts);if(opts.configure)opts.configure();for(let n=0;n<90&&!uiMode;n++)fixed(1/60);};
  const east=VILA_ROAD_CONNECTIONS[0],west=VILA_ROAD_CONNECTIONS[1];
  // Corredor outbound inteiro, margem de superfície e faixa livre.
  for(const portal of VILA_ROAD_CONNECTIONS){const lo=portal.dir>0?126:-202,hi=portal.dir>0?168:-148,low=portal.dir>0?20.5:14.5,high=portal.dir>0?25.5:19.5;let count=0;for(let x=lo;x<=hi;x+=.5)for(let z=VZ+low;z<=VZ+high;z+=.5){ok(!colliders.some(b=>circleAABB(x,z,.4,b)),`corredor ocupado ${x} ${z}`);count++;}results[portal.map+'Samples']=count;}
  // Travessia de junção NÃO troca mapa (Campo, Baixada, Cruzeiro e Bica acessíveis).
  for(const [portal,x] of [[east,124],[west,-146]]){reset(portal,{x});for(let i=0;i<15;i++)fixed(1/60);ok(curMap==='vila'&&!uiMode,'junção local não deve viajar');blockedChecks++;}
  for(const [name,opts] of [['lado errado',{z:VZ+17.8}],['marcha ré',{heading:Math.PI/2,speed:-12,configure:()=>{keys.KeyW=false;keys.KeyS=true;}}],['pedestre/borda',{z:VZ+40}],['fora para dentro',{x:east.edge+1,heading:Math.PI/2}],['GPS contrário',{configure:()=>gps.target={map:'sertao',x:0,z:SZ,name:'Sertão'}}],['missão local',{configure:()=>mission={kind:'side',def:{name:'Local',update(){}},data:{},timed:false,target:null}}],['missão contrária',{configure:()=>mission={kind:'story',def:{name:'Viajar',src:{steps:[{t:'travel',map:'sertao'}]},update(){}},data:{i:0},timed:false,target:null}}]]){
    await run(east,opts);ok(curMap==='vila'&&!uiMode,name);blockedChecks++;
  }
  // Falsos positivos de presença estática / passageiro / estado UI.
  for(const cfg of [()=>{c.autopilot=true},()=>{uiMode='menu'},()=>{player.car=null},()=>{player.storyMotion=true},()=>{keys.KeyW=false;c.speed=0},()=>{c.pos.x=east.edge+1;c.speed=0}]){
    reset(east);cfg();const from=vilaRoadStart();if(from){vilaRoadFinish(from,1/60);ok(curMap==='vila'&&!uiMode,'gate falso positivo');}blockedChecks++;player.car=c;
  }
  // Simular falta de vaga (obstáculos QA temporários) sem alterar cenário real.
  reset(east);const a=MAPS.porto.arriveCar,bounds={minX:a.x-4,maxX:a.x+4,minZ:a.z-35,maxZ:a.z+35};colliders.push(bounds);
  ok(!freeRoadArrival('porto',c),'chegada bloqueada');ok(!uiMode,'sem transição inválida');
  colliders.pop();blockedChecks++;
  const blocker=spawnVehicle({x:a.x,z:a.z,heading:a.h,mode:'parked',type:'sedan'});
  const alternate=freeRoadArrival('porto',c);ok(alternate&&Math.hypot(alternate.x-a.x,alternate.z-a.z)>5,'fallback de vaga ocupado por veículo');removeVehicle(blocker);blockedChecks++;

  // O ponto E já existente e os novos ainda mostram ambos os destinos.
  for(const [x,z] of [[113,VZ+20],[east.menuX,east.menuZ],[west.menuX,west.menuZ]]){reset(east,{x,z,speed:0});const it=travelInteraction();ok(it?.fn&&/E —/.test(it.label),'menu E ausente');it.fn();ok(menu?.type==='travel'&&menu.byCar,'menu E errado');const labels=shopItems().map(i=>i.label);ok(labels.some(l=>l.includes('Porto Dourado'))&&labels.some(l=>l.includes('São Bento')),'destino bloqueado');closeShop();}
  const trip=async(portal,withMission=false)=>{
    await run(portal,{configure:()=>{if(withMission)mission={kind:'story',def:{name:'Viajar',src:{steps:[{t:'travel',map:portal.map}]},update(){}},data:{i:0},timed:false,target:null};}});
    ok(uiMode==='fade','cruzamento correto não disparou fade '+portal.map);
    keys.KeyW=false;await wait(()=>curMap===portal.map&&!uiMode,'chegada '+portal.map);
    const arrival={map:curMap,x:c.pos.x,z:c.pos.z,h:c.heading,speed:c.speed,hp:c.hp},a=MAPS[curMap].arriveCar;
    ok(player.car===c&&c.speed===0&&trafficRoad(c.pos.x,c.pos.z)&&c.heading===a.h&&c.hp===c.maxHp,'carro chegaram em lugar seguro');
    ok(localStorage.getItem(key)===save&&money===1234&&story===5,'estado/save em viagem');
    if(withMission){ok(mission?.data.i===0&&STEP.travel.update(mission,{map:portal.map},1/60),'objetivo de viagem');mission=null;}
    for(let n=0;n<20;n++)fixed(1/60);ok(curMap===portal.map&&!uiMode,'ping pong');
    // Retorno pelo ponto E original do destino, clique no botão real da lista.
    const node=TRAVEL.find(t=>t.map===portal.map&&t.car);ok(node,'retorno inexistente');
    c.pos.set(node.x,0,node.z);player.pos.copy(c.pos);c.speed=0;
    const it=travelInteraction();ok(it?.fn,'menu retorno');it.fn();ok(menu?.byCar,'menu carro retorno');
    const btn=[...document.querySelectorAll('#shopList button')].find(b=>b.textContent.includes('Vila Aurora'));ok(btn,'destino Vila indisponível');btn.click();
    await wait(()=>curMap==='vila'&&!uiMode,'retorno Vila');
    ok(player.car===c&&trafficRoad(c.pos.x,c.pos.z)&&c.speed===0&&story===5&&money===1234,'retorno seguro');
    ok(localStorage.getItem(key)===save,'save retorno intacto');for(let n=0;n<20;n++)fixed(1/60);ok(curMap==='vila'&&!uiMode,'ping pong retorno');
    return {arrival,return:{x:c.pos.x,z:c.pos.z,h:c.heading},missionAllowed:withMission};
  };
  results.east=await trip(east,true);results.west=await trip(west,false);
  ok(JSON.stringify({main:MAPS.vila.route,road:RUAS.vila.map(r=>[r.name,r.from,r.to,r.width]),bus:TRAVEL})===routes,'rotas alteradas');
  saveGame(true);const fresh=JSON.parse(localStorage.getItem(key));ok(fresh.map==='vila'&&fresh.story===5&&fresh.money===1234&&fresh.st.intro===true,'save explícito');
  return {...results,blockedChecks,routeUnchanged:true,savedMap:fresh.map};
 },{key,save});
 rows.push({seed,...outcome,errors});assert.deepEqual(errors,[]);console.log(JSON.stringify(rows.at(-1),null,2));await p.close();
}
fs.writeFileSync(path.resolve(__dirname,'vila-connections-result.json'),JSON.stringify(rows,null,2));console.log('PASS',rows.length);
}finally{await browser?.close();srv.close()}})().catch(e=>{console.error(e);process.exitCode=1;srv.close()})
