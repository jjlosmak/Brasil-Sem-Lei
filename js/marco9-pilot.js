'use strict';

// Opção local de teste. O módulo nem é solicitado pelo jogo sem ?marco9=piloto.
const Marco9Pilot = (() => {
  const params=new URLSearchParams(location.search);
  const selection=params.get('curva');
  const dual=selection==='duas';
  const adaptiveWeather=params.get('pista')==='adaptativa';
  const original=aiRoute, leases=new Map();
  let preparing=null, hooked=false;
  const panelStack=dual ? document.createElement('div') : null;
  if(panelStack){
    panelStack.id='marco9PilotStack';
    panelStack.style.cssText='position:fixed;right:12px;top:118px;z-index:19;display:grid;gap:8px;max-height:calc(100dvh - 130px);overflow:auto';
    document.body.append(panelStack);
  }
  function controller(market){
    const key=market?'mercado':'oficinas';
    const title=market?'Curva do Mercado':'Curva das Oficinas';
    const panel=document.createElement('section');
    panel.id=dual?'marco9Pilot-'+key:'marco9Pilot';
    panel.setAttribute('aria-label','Marco 9: '+title);
    panel.style.cssText='position:fixed;right:12px;top:118px;z-index:19;background:#102336ef;color:#eef7ff;border:1px solid #65859a;border-radius:10px;padding:12px;width:min(285px,calc(100vw - 48px));font:14px/1.4 system-ui;box-shadow:0 5px 18px #0008';
    panel.innerHTML='<strong>Marco 9 · '+title+'</strong><div style="margin-top:7px"><button type="button">Ativar piloto</button></div><p style="margin:8px 0 0" role="status">Desligado. O trânsito original está ativo.</p>';
    if(panelStack){panel.style.position='static';panelStack.append(panel);}else document.body.append(panel);
    const button=panel.querySelector('button'), status=panel.querySelector('p');
    let mode='off', wanted=false, model=null, owner=null;
    const completed=new WeakSet(), lastCheck=new WeakMap();
    const stats={acquired:0,returned:0,withdrawn:0,relinquished:0,timeouts:0,priorityWaits:0,exitWaits:0,last:null};
    const profile=Object.freeze({queueOnGuide:true,adaptiveWeather});
    const stoppedLimit=8; // segundos simulados sem avanço útil; não conta o tempo pausado
    const waitingMessages={
      priorityStops:'Aguardando a preferência da Via Principal.',
      exitStops:'Aguardando: saída ocupada.',
      occupiedStops:'Aguardando: cruzamento ocupado.',
      fila:'Aguardando a fila.',
    };
    const heading=(dx,dz)=>Math.atan2(-dx,-dz);
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
    const setStatus=(value,text)=>{
      mode=value;if(status.textContent!==text)status.textContent=text;
      const label=wanted?'Desligar piloto':'Ativar piloto';
      if(button.textContent!==label)button.textContent=label;
      const locked=value==='loading'||value==='draining';
      if(button.disabled!==locked)button.disabled=locked;
    };

    function setup() {
      const network=marketLaneNetwork(), world=marketLaneWorld();
      const turn=market?LaneNetwork.pilotRightTurn(network,world,'Travessa do Mercado',140,-51):
        LaneNetwork.workshopTurn(network,world);
      if (!turn) return null;
      const route=Marco9Return.prepare(turn.network,turn.laneIds);
      const point=turn.network.junctions.find(j=>j.id===turn.junction)?.point;
      const entry=turn.network.lanes.find(l=>l.id===turn.laneIds[0]);
      const exit=turn.network.lanes.find(l=>l.id===turn.laneIds[1]);
      if (!route || !point || !entry || !exit) return null;
      const control=LaneJunction.create(turn.network,turn.junction,{yieldToTraffic:v=>vehicles.some(o=>{
        if (o===v || o.dead || Math.abs(o.pos.y-point.y)>1.6 || !(o===player.car || o.driver) || o.speed<=.65) return false;
        const distanceToMerge=-route.along(o.pos);
        const sameDirection=-Math.sin(o.heading)*route.dx-Math.cos(o.heading)*route.dz>.82;
        // ceda a quem pode alcançar a MESMA faixa. Veículos parados ou na
        // faixa oposta não são aproximações, mas continuam na checagem de
        // ocupação da interseção e da saída do LaneJunction.
        return distanceToMerge>4 && distanceToMerge<Math.min(30,10+o.speed*2.2) &&
          Math.abs(route.across(o.pos))<exit.width/2+.35 && sameDirection;
      })});
      return control?{...turn,route,point,entry,control}:null;
    }

    function projectApproach(v, points) {
      let best=null, walked=0;
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,span=Math.hypot(dx,dz);
        if(span<.001)continue;
        const k=clamp(((v.pos.x-a.x)*dx+(v.pos.z-a.z)*dz)/(span*span),0,1);
        const offset=Math.hypot(v.pos.x-a.x-dx*k,v.pos.z-a.z-dz*k);
        const yaw=Math.abs(wrapAng(v.heading-heading(dx,dz)));
        if (!best || offset<best.offset) best={offset,yaw,station:walked+span*k};
        walked+=span;
      }
      return best;
    }

    function candidate(v) {
      if (!wanted || !model || !started || paused || indoor || curMap!=='porto' || !adaptiveWeather&&wet>.05 ||
        v.type!=='popular' || v===player.car || v.mode!=='route' || !v.driver || !v.ruaLocal || v.dead ||
        v.police || v.busLine || v.rideCar || v.autopilot || v.panic>0 || v.speed<0 || completed.has(v) ||
        v.ri<1 || v.ri>=model.route.startTurn || v.pos.x>model.point.x-9 || distance(v.pos,model.point)>42 ||
        Math.abs(v.pos.y-groundY(v.pos.x,v.pos.z))>1.6) return null;
      if ((lastCheck.get(v)??-Infinity)+.12>T) return null;
      lastCheck.set(v,T);
      const p=projectApproach(v,model.entry.points);
      if (!p || p.offset>.7 || p.yaw>.25 || trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)) return null;
      const remaining=model.entry.length-p.station;
      // Admita só antes de comprometer a conversão, com distância para frear.
      const brakeScale=adaptiveWeather ? LaneDriving.weatherScale(wet) : 1;
      if (remaining<Math.max(11,v.speed**2/(4*brakeScale)+6) || remaining>29) return null;
      const guide=LaneDriving.create(v,model.network,model.laneIds,5,true);
      const returnState=Marco9Return.bind(v,guide,model.route);
      if (!returnState || !LaneDriving.routeFits(v,guide.points,.85)) return null;
      const driver=LaneDriving.create(v,model.network,model.laneIds,5,true,model.control,null,profile);
      return driver?{v,driver,returnState,entryStation:p.station,lastProgress:p.station,stalled:0,withdraw:false,timedOut:false}:null;
    }

    function restoreBeforeTurn(session) {
      const {v,returnState,driver}=session;
      const st=driver.telemetry.station||session.entryStation;
      if (st+vLen(v)/2>=returnState.crossing.entry-.5) return false;
      const {plan,index}=returnState;
      if(v.route!==plan.route || v.ri!==index || trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))return false;
      for(let i=index;i<plan.startTurn;i++){
        const p=plan.route[i],dx=p.x-v.pos.x,dz=p.z-v.pos.z;
        const forward=-dx*Math.sin(v.heading)-dz*Math.cos(v.heading);
        if(p.stop||p.turn)return false;
        if(forward<.85)continue;
        if(forward>5.0||Math.abs(wrapAng(heading(dx,dz)-v.heading))>.25)return false;
        v.ri=i;return true;
      }
      return false;
    }

    function release(kind) {
      if(!owner)return;
      const {v,returnState}=owner;
      model.control.unregister(v);
      completed.add(v);
      if(kind==='returned')stats.last={...returnState.handoff};
      stats[kind]++;
      leases.delete(v);
      owner=null;
      if (kind==='timeouts') setStatus('off','Piloto desligado após espera longa. O trânsito original retomou o carro.');
      else if (!wanted) setStatus('off','Desligado. O carro está de volta ao trânsito original.');
      else setStatus('armed','Ativo apenas nesta curva. Manobras concluídas: '+stats.returned+'.');
    }

    function sweep(){
      if(owner && (!vehicles.includes(owner.v) || owner.v.mode!=='route'||owner.v.dead||owner.v===player.car||
        owner.v.route!==owner.returnState.plan.route || owner.v.ri!==owner.returnState.index)) release('relinquished');
    }

    function acquire(v){
      if(owner || leases.has(v) || !wanted || mode==='loading')return false;
      owner=candidate(v);
      if(!owner)return false;
      leases.set(v,api);
      stats.acquired++;
      setStatus('running','Acompanhando um carro: '+title+'.');
      return true;
    }

    function step(v, dt){
      const session=owner;
      if(!session || v!==session.v)return original(v,dt);
      if(v.panic>0||!adaptiveWeather&&wet>.05||curMap!=='porto'||indoor)session.withdraw=true;
      if((!wanted||session.withdraw) && restoreBeforeTurn(session)) {
        release(session.timedOut?'timeouts':'withdrawn');return original(v,dt);
      }
      // Quando já se comprometeu, drene pela saída. Nunca aponte o carro
      // para um ponto anterior à curva para desligar à força.
      if(!session.driver.step(dt)){release('relinquished');return original(v,dt);}
      const tel=session.driver.telemetry;
      if(tel.reason==='priorityStops')stats.priorityWaits++;
      if(tel.reason==='exitStops')stats.exitWaits++;
      // Depois da curva, devolva também um carro parado na fila, desde que
      // alinhado ao próximo ponto; a passagem do controle não altera a pose.
      if(Marco9Return.commit(v,session.returnState,tel.station,true)) {release('returned');return;}
      if(tel.station>session.lastProgress+.45){session.lastProgress=tel.station;session.stalled=0;}
      else session.stalled+=dt;
      if(session.stalled>=stoppedLimit && !session.timedOut && wanted){
        session.timedOut=true; session.withdraw=true; wanted=false;
        if(restoreBeforeTurn(session)){release('timeouts');return;}
      }
      const waiting=waitingMessages[tel.reason];
      if(!wanted && session.timedOut)
        setStatus('draining', waiting ? 'Desligando. '+waiting+' A manobra não será forçada.' :
          'Desligando: aguardando uma posição segura para devolver o carro.');
      else if(wanted && waiting)
        setStatus('running',waiting);
      else if(wanted)
        setStatus('running','Acompanhando um carro: '+title+'.');
    }

    async function toggle(){
      if(wanted){
        wanted=false;
        if(owner)setStatus('draining','Desligando: o carro volta à rota normal assim que houver uma saída segura.');
        else setStatus('off','Desligado. O trânsito original está ativo.');
        return;
      }
      if(owner || mode==='loading')return;
      if(!started||curMap!=='porto'||indoor){status.textContent='Entre em Porto Dourado antes de ativar.';return;}
      if(!adaptiveWeather&&wet>.05){status.textContent='O piloto só foi validado em pista seca.';return;}
      wanted=true;setStatus('loading','Preparando a curva…');
      try{
        preparing??=(async()=>{
          if(typeof LaneDriving==='undefined')await load('lane-driving');
          if(typeof LaneJunction==='undefined')await load('lane-junction');
          if(typeof Marco9Return==='undefined')await load('marco9-return');
        })();
        await preparing;
        model??=setup();
        if(!model)throw Error('Malha da curva indisponível');
        if(!hooked){aiRoute=route;hooked=true;}
        setStatus('armed','Ativo apenas neste recorte. Aguarde um carro elegível.');
      }catch{
        preparing=null;wanted=false;setStatus('off','Não foi possível ativar. O trânsito original continua ativo.');
      }
    }
    button.addEventListener('click',()=>void toggle());
    const api={sweep,acquire,step,report:()=>({mode,wanted,...stats,last:stats.last&&{...stats.last},
      owner:owner?{x:owner.v.pos.x,z:owner.v.pos.z,speed:owner.v.speed,reason:owner.driver.telemetry.reason,station:owner.driver.telemetry.station,entry:owner.returnState.crossing.entry,exit:owner.returnState.crossing.exit}:null})};
    return api;
  }

  function load(name){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='js/'+name+'.js?v=marco9-pilot-3';
      script.onload=resolve;script.onerror=()=>{script.remove();reject(Error(name));};
      document.head.append(script);
    });
  }

  const systems=dual?[controller(false),controller(true)]:[controller(selection==='mercado')];

  // Um só ponto de entrada e, no máximo, um responsável por cada carro.
  // Os controladores só fecham a própria manobra, sem interferir na outra.
  function route(v,dt){
    for(const c of systems)c.sweep();
    const active=leases.get(v);
    if(active)return active.step(v,dt);
    for(const c of systems)if(c.acquire(v))return c.step(v,dt);
    return original(v,dt);
  }

  return {report:()=>dual?{active:leases.size,oficinas:systems[0].report(),mercado:systems[1].report()}:systems[0].report()};
})();
