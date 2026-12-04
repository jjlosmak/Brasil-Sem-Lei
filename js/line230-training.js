'use strict';

// Ensaio do ônibus legado. Exclusivo deste laboratório, sem gravar ou ler a campanha.
const Line230Training=(()=>{
  const menu=$('line230Panel'), place=$('line230Place'), phase=$('line230Phase'), info=$('line230Info');
  const toggle=$('line230Play'), transfer=$('line230Passenger');
  const kind=labParams.get('trecho')==='av'?'av':'hill', rainy=labParams.get('piso')==='molhado';
  const watch=new THREE.Vector3();
  let bus=null,target=-1,previous=-1,following=-1,clock=0,entered=null,left=null,finished=null;
  let playing=false,failed=false,last=0,sampled=0,roadHits=0,contactHits=0,still=0,failureReason=null;

  function setDefaults(){
    place.value=kind;
    $('line230Wet').checked=rainy;
  }
  function settingsUrl(){
    const url=new URL(location.href);
    url.searchParams.set('mode','laboratory');
    url.searchParams.set('cenario','linha230');
    url.searchParams.set('trecho',place.value);
    url.searchParams.set('piso',$('line230Wet').checked?'molhado':'seco');
    return url.href;
  }
  function bodyOutside(v){
    const h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h);
    return [-vLen(v)/2,0,vLen(v)/2].some(l=>[-vHalfW(v),0,vHalfW(v)].some(s=>
      !trafficRoad(v.pos.x+fx*l-fz*s,v.pos.z+fz*l+fx*s)));
  }
  function localSector(v){
    return kind==='hill'?v.pos.z<-151&&ladIn(v.pos.x,v.pos.z):v.pos.z>154&&avIn(v.pos.x,v.pos.z);
  }
  function observation(){
    const special=BUS.stops[target],next=BUS.stops[following];
    const title=failed?failureReason+' Reinicie para tentar de novo.':
      finished!==null?'Concluído · chegou a '+next.name:
      left!==null?'Retomada · seguindo para '+next.name:
      entered!==null?'Parada · '+special.name:
      playing?'Chegada · em direção a '+special.name:'Pronto · '+special.name;
    phase.textContent=title;
    const dwell=entered!==null?(left??clock)-entered:0;
    info.textContent='Tempo '+clock.toFixed(1)+' s · Parada '+dwell.toFixed(1)+' s · '+
      roadHits+' amostras de contorno fora do piso · '+contactHits+' amostras de contato';
    toggle.textContent=playing?'Pausar':clock>0?'Retomar':'Iniciar';
    toggle.disabled=failed||finished!==null;
    const boardable=bus.bus.state==='dwell'&&bus.bus.si===target&&player.car===null&&
      !BUS_EXIT.on&&finished===null;
    const leaveable=BUS.rider===bus&&bus.bus.state==='dwell';
    transfer.disabled=!boardable&&!leaveable||failed;
    transfer.textContent=BUS.rider===bus?'Descer no ponto':'Embarcar no ponto';
  }
  function setPlaying(value){if(!failed&&finished===null)playing=value;observation();}
  function stepTraining(dt){
    if(!playing||finished!==null||failed)return;
    clock+=dt;
    T+=dt;
    step(dt);
    still=bus.bus.state==='drive'&&Math.abs(bus.speed)<.15?still+dt:0;
    if(!vehicles.includes(bus)||bus.dead)failureReason='Ensaio interrompido: o ônibus saiu de serviço.';
    else if(still>=45)failureReason='Ônibus parado há 45 s durante a rota.';
    else if(clock>=400)failureReason='Limite do tempo de treino atingido.';
    if(failureReason){failed=true;playing=false;observation();return;}
    if(entered===null&&bus.bus.si===target&&bus.bus.state==='dwell')entered=clock;
    if(entered!==null&&left===null&&bus.bus.state==='drive')left=clock;
    if(entered!==null&&bus.bus.si===following&&bus.bus.state==='dwell'){finished=clock;playing=false;observation();return;}
    if(clock>=sampled){
      sampled=clock+.1;
      if(localSector(bus)){
        if(bodyOutside(bus))roadHits++;
        if(vehicles.some(o=>o!==bus&&Math.abs(o.pos.y-bus.pos.y)<2&&trafficOverlap(bus,bus.pos.x,bus.pos.z,bus.heading,o)>.035))contactHits++;
      }
      observation();
    }
  }
  function draw(dt){
    updateEnv();
    updateRain(dt);
    placeSky();
    if(BUS.rider===bus||BUS_EXIT.on)updateCamera(dt);
    else {
      const h=bus.heading,px=bus.pos.x,py=bus.pos.y,pz=bus.pos.z;
      watch.set(px+Math.sin(h)*14,py+9,pz+Math.cos(h)*14);
      camera.position.lerp(watch,Math.min(1,dt*7));
      camera.lookAt(px,py+1.4,pz);
    }
    const f=bus.pos;
    sun.position.set(f.x+lightDir.x*160,Math.max(lightDir.y,.05)*160,f.z+lightDir.z*160);
    sun.target.position.set(f.x,0,f.z);
    renderizarMundo(atualizarCameraTraçada());
  }
  function loop(now){
    const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
    stepTraining(dt);
    if(!playing&&BUS_EXIT.on)updateBusExit(dt);
    draw(dt);
    requestAnimationFrame(loop);
  }
  function start(buildCity){
    setDefaults();menu.hidden=false;
    $('line230Reload').onclick=()=>{location.href=settingsUrl();};
    $('line230Back').onclick=()=>{
      const url=new URL(location.href);
      for(const key of ['trecho','piso','entrada'])url.searchParams.delete(key);
      url.searchParams.set('mode','laboratory');url.searchParams.set('cenario','transito');location.href=url.href;
    };
    buildCity();setMap('porto');started=true;paused=false;uiMode=null;mission=null;wanted=0;indoor=null;
    story=42;ST.intro=true;tod=12;
    $('title').style.display='none';$('hud').style.display='none';$('minimap').style.display='none';
    for(const v of BUS.buses.slice())removeVehicle(v);
    BUS.buses.length=0;BUS.t=999;
    BUS.ready=setupBusLine();
    target=BUS.stops.findIndex(s=>s.special===kind);
    if(!BUS.ready||target<0){
      phase.textContent='A rota de treino não está disponível.';
      toggle.disabled=true;transfer.disabled=true;return;
    }
    previous=(target-1+BUS.stops.length)%BUS.stops.length;
    following=(target+1)%BUS.stops.length;
    const st=BUS.stops[target],entry=st.before;
    // Começa junto ao acesso já desenhado da rota legada. O percurso de
    // entrada, a parada, o retorno e o serviço depois do ponto são do jogo.
    const i=entry.slice(0,4).findIndex(p=>freeSpot(p.x,p.z,7));
    if(i<0){
      phase.textContent='A entrada do percurso está ocupada. Reinicie para tentar de novo.';
      toggle.disabled=true;transfer.disabled=true;return;
    }
    const p=entry[i],q=entry[i+1],heading=Math.atan2(p.x-q.x,p.z-q.z);
    bus=spawnVehicle({x:p.x,z:p.z,heading,type:'bus',mode:'route',fixed:true,color:0x1a5fd0});
    bus.pos.y=groundY(p.x,p.z);
    bus.route=entry.slice(i).concat({x:st.x,z:st.z,stop:true});
    bus.ri=1;
    bus.bus={si:previous,state:'drive',t:0,next:target,board:[],alight:0,pt:1,dt:0,lastRi:1};
    bus.driver=true;bus.rideCar=true;bus.busLine=true;bus.routeSpeed=9;
    BUS.buses.push(bus);
    player.pos.set(161,.15,34);
    player.group.visible=false;
    setWeather(rainy?2:0,true);wTimer=9999;
    camera.position.set(bus.pos.x+Math.sin(bus.heading)*14,bus.pos.y+9,bus.pos.z+Math.cos(bus.heading)*14);
    toggle.onclick=()=>setPlaying(!playing);
    transfer.onclick=()=>{
      if(transfer.disabled)return;
      if(BUS.rider===bus)leaveBus();
      else {money=Math.max(money,BUS_FARE);boardBus(bus);}
      observation();
    };
    observation();last=performance.now();
    requestAnimationFrame(loop);
  }
  function report(){
    return {kind,rainy,clock,playing,failed,arrived:entered!==null,departed:left!==null,
      finished:finished!==null,roadHits,contactHits,failureReason,passenger:BUS.rider===bus&&!!bus,
      target:BUS.stops[target]?.name??null,next:BUS.stops[following]?.name??null};
  }
  return {start,report,step:stepTraining};
})();
