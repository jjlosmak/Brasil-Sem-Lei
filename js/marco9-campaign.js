'use strict';

// Carregado nas prévias de campanha e armado explicitamente no painel.
const Marco9Campaign = (() => {
  const originalRoute=aiRoute, originalUpdate=updateVehicles;
  const routesPreview=Marco9Ambient.enabled;
  const autoMode=Marco9Ambient.defaultMode===true;
  const inScope=()=>!autoMode||curMap==='porto';
  const idleLabel=routesPreview?'Piloto desligado. As rotas da prévia continuam nesta sessão.':'Desligado. Trânsito original ativo.';
  const title=document.getElementById('title');
  const launch=document.createElement('section');
  launch.id='marco9LaunchMode';
  launch.style.cssText='margin:18px 12px 0;text-align:center;max-width:440px;color:#eef7ff';
  const launchButton=document.createElement('button'),launchHelp=document.createElement('p');
  launchButton.type='button';
  launchButton.textContent=routesPreview?'Voltar à prévia simples':'Abrir prévia completa do trânsito';
  launchButton.setAttribute('aria-describedby','marco9LaunchHelp');
  launchButton.style.cssText='padding:9px 14px;border:1px solid #8baec7;border-radius:8px;background:#102336;color:#eef7ff;font:600 15px system-ui;cursor:pointer';
  launchHelp.id='marco9LaunchHelp';
  launchHelp.style.cssText='font:14px system-ui;margin:7px 0 0';
  launchHelp.textContent=routesPreview?
    'As rotas da prévia já foram preparadas. Voltar abre outra sessão com as rotas originais, sem alterar o save.':
    'Abre outra sessão para preparar as rotas da prévia antes de jogar. Seu save não muda.';
  launchButton.addEventListener('click',()=>{
    if(started||!title||title.classList.contains('hide'))return;
    const next=new URL(location.href);
    next.searchParams.set('marco9',routesPreview?'campanha':'campanha-completa');
    next.searchParams.delete('ambient');
    location.assign(next.href);
  });
  if(!autoMode&&title&&!started){launch.append(launchButton,launchHelp);title.append(launch);}
  const panel=document.createElement('section');
  panel.id='marco9Campaign';
  panel.setAttribute('aria-label','Piloto de campanha');
  panel.style.cssText='position:fixed;right:12px;top:118px;z-index:19;background:#102336ef;color:#eef7ff;border:1px solid #65859a;border-radius:10px;padding:12px;width:min(285px,calc(100vw - 48px));font:14px/1.4 system-ui';
  panel.innerHTML='<strong>Marco 9 · Campanha experimental</strong><div><button type="button">Ativar piloto de campanha</button></div><p role="status"></p>';
  if(!autoMode)document.body.append(panel);
  const button=panel.querySelector('button'),status=panel.querySelector('p');
  const lastCheck=new WeakMap(), completed=new WeakMap();
  const stats={acquired:0,returned:0,withdrawn:0,released:0,priority:0,blocked:0,signal:0,last:null};
  const world={surfaceAt:({x,z},level)=>level==='surface'&&trafficRoad(x,z)?groundY(x,z):null,obstacles:colliders};
  let wanted=false,loading=false,hooked=false,mat=null,session=null,records=null,generation=0;
  const eligible=v=>v&&v!==player.car&&v.mode==='route'&&v.driver&&v.ruaLocal&&!v.dead&&
    !v.police&&!v.busLine&&!v.rideCar&&!v.autopilot&&!(v.panic>0);
  const pose=v=>[v.pos.x,v.pos.z,v.heading,v.speed];
  function display(label){
    status.textContent=label;
    button.textContent=wanted?'Desligar piloto de campanha':'Ativar piloto de campanha';
    button.disabled=loading||(!wanted&&!!session);
  }
  function release(kind,before=null){
    const {v,control,state}=session;
    control.unregister(v);
    stats[kind]++;
    if(kind!=='released')completed.set(v,{route:v.route,step:session.binding.step});
    stats.last={kind,from:state.index,to:v.ri,pose:pose(v),noJump:before?.every((x,i)=>x===pose(v)[i])??null,sameRoute:v.route===state.plan.route};
    session=null;
    display(wanted?'Ativo neste recorte.':idleLabel);
  }
  function beforeTurn(v,s){
    const {state,driver,binding}=s;
    const st=driver.telemetry.station||s.station;
    if(st+vLen(v)/2>=state.crossing.entry-.5||trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))return false;
    const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
    for(let i=state.index;i<state.plan.startTurn;i++){
      const p=v.route[i],dx=p.x-v.pos.x,dz=p.z-v.pos.z;
      const along=dx*fx+dz*fz,across=Math.abs(dx*fz-dz*fx);
      if(p.turn||p.stop)return false;
      if(along<.85)continue;
      if(along>4.5||across>.55||Math.abs(wrapAng(Math.atan2(-dx,-dz)-v.heading))>.22||
         v.ri!==binding.index)return false;
      v.ri=i;
      return true;
    }
    return false;
  }
  function giveWay(v,state,exit){
    const p=exit.points[0],dx=state.plan.dx,dz=state.plan.dz;
    return trafficYield(v)||vehicles.some(o=>{
      if(o===v||o.dead||!(o.driver||o===player.car)||o.speed<=.65||Math.abs(o.pos.y-p.y)>1.6)return false;
      const x=o.pos.x-p.x,z=o.pos.z-p.z;
      const along=-(x*dx+z*dz);
      return along>4&&along<Math.min(30,10+o.speed*2.2)&&
        Math.abs(x*dz-z*dx)<exit.width/2+.35&&(-Math.sin(o.heading)*dx-Math.cos(o.heading)*dz)>.82;
    });
  }
  function acquire(v){
    if(!wanted||!inScope()||session||!eligible(v)||regionOf(v.pos.x,v.pos.z)!==curMap||
       (lastCheck.get(v)??-Infinity)+.12>T)return;
    lastCheck.set(v,T);
    const proof=LaneExpansion.qualify(mat?.graph,v,records,world,{enabled:true});
    if(!proof)return;
    const {network,binding}=proof;
    const done=completed.get(v);
    if(done?.route===v.route&&done.step===binding.step)return;
    completed.delete(v);
    const laneIds=[binding.entry.id,binding.exit.id];
    const guide=LaneDriving.create(v,network,laneIds,5,true);
    const state=Marco9Return.bindExisting(v,guide,binding);
    if(!state)return;
    const point=network.junctions.find(j=>j.id===binding.edge.junction)?.point;
    const signal=curMap==='porto'&&point&&NODES.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<3)
      ? axis=>lightState(axis) : null;
    const control=LaneJunction.create(network,binding.edge.junction,{signalState:signal,
      footprint:o=>carCircles(o),yieldToTraffic:actor=>giveWay(actor,state,binding.exit)});
    const driver=control&&LaneDriving.create(v,network,laneIds,5,true,control,null,{adaptiveWeather:true,queueOnGuide:true,
      pedestrianLimit:routesPreview?Marco9Ambient.pedestrianSpeed:null});
    if(!driver)return;
    const start=binding.entry.points;
    let station=0,near=Infinity,walked=0;
    for(let i=0;i<start.length;i++){
      if(i)walked+=Math.hypot(start[i].x-start[i-1].x,start[i].z-start[i-1].z);
      const r=Math.hypot(v.pos.x-start[i].x,v.pos.z-start[i].z);
      if(r<near){near=r;station=walked;}
    }
    session={v,state,binding,control,driver,station,map:curMap};
    stats.acquired++;
  }
  function tick(v,dt){
    if(!started||paused)return session?.v===v?undefined:originalRoute(v,dt);
    // Suprime uma nova tomada apenas até a saída desta passagem. A
    // rota do NPC é circular e reutiliza o mesmo objeto a cada volta.
    const done=completed.get(v);
    if(done&&(done.route!==v.route||Number.isInteger(v.ri)&&(v.ri<done.step.start||v.ri>=done.step.end)))
      completed.delete(v);
    // O mundo continua simulando os carros enquanto Lucas viaja ou
    // entra em um interior. A sessão em curso não perde a guia no meio
    // da curva; novas sessões só começam na cidade ativa ao ar livre.
    if(!session&&wanted&&inScope()&&!indoor&&(!autoMode||!uiMode)&&mat?.map===curMap)acquire(v);
    if(session?.v!==v)return originalRoute(v,dt);
    const s=session;
    const before=pose(v);
    if((!wanted||indoor||s.map!==curMap)&&beforeTurn(v,s)){release('withdrawn',before);return;}
    if(!s.driver.step(dt)){release('released');return;}
    const why=s.control.holdReason(v);
    if(why==='priorityStops')stats.priority++;
    if(why==='exitStops'||why==='occupiedStops'||s.driver.telemetry.reason==='fila')stats.blocked++;
    if(why==='signalStops')stats.signal++;
    const at=pose(v);
    if(Marco9Return.commit(v,s.state,s.driver.telemetry.station,true))release('returned',at);
  }
  function update(dt){
    if(session&&(!eligible(session.v)||!vehicles.includes(session.v)||session.v.route!==session.state.plan.route||
       session.v.ri!==session.state.index||regionOf(session.v.pos.x,session.v.pos.z)!==session.map))release('released');
    if(wanted&&inScope()&&started&&!paused&&!indoor&&mat?.map!==curMap)
      mat={map:curMap,graph:LaneExpansion.live(curMap,{alignLegacy:true})};
    return originalUpdate(dt);
  }
  function load(name,ready){
    if(ready())return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='js/'+name+'.js?v=marco9-campanha-3';
      script.onload=resolve;script.onerror=()=>{script.remove();reject(Error(name));};
      document.head.append(script);
    });
  }
  async function toggle(){
    if(loading)return;
    if(wanted){
      wanted=false;generation++;
      display(session?'Desligando assim que houver retomada segura.':idleLabel);
      return;
    }
    if(session||!started||indoor||!inScope()){display('Entre na cidade antes de ativar.');return;}
    loading=true;const id=++generation;display('Preparando o piloto…');
    try{
      await Promise.all([
        load('lane-expansion',()=>typeof LaneExpansion!=='undefined'),
        load('lane-driving',()=>typeof LaneDriving!=='undefined'),
        load('lane-junction',()=>typeof LaneJunction!=='undefined'),
        load('marco9-return',()=>typeof Marco9Return!=='undefined'),
        load('marco9-campaign-proofs',()=>typeof Marco9CampaignProofs!=='undefined'),
      ]);
      if(id!==generation)return;
      records??=new Map(Marco9CampaignProofs);
      if(!hooked){aiRoute=tick;updateVehicles=update;hooked=true;}
      wanted=true;display('Ativo nos recortes qualificados. Os demais continuam no trânsito original.');
    }catch{display('Piloto indisponível. '+idleLabel);}
    finally{loading=false;button.disabled=false;}
  }
  display(idleLabel);
  button.addEventListener('click',()=>void toggle());
  // The first default pilot is intentionally confined to Porto. No route is rewritten.
  // Loading failure leaves the original controller in charge, without auto retry.
  if(autoMode){const autoStart=()=>{if(started&&!paused&&!indoor&&!uiMode&&inScope()){void toggle();return;}requestAnimationFrame(autoStart);};requestAnimationFrame(autoStart);}
  return {report:()=>({wanted,loading,autoMode,scope:autoMode?'porto':'preview',...stats,owner:session?{v:session.v,station:session.driver.telemetry.station,
    entry:session.state.crossing.entry,exit:session.state.crossing.exit,reason:session.driver.telemetry.reason}:null})};
})();
