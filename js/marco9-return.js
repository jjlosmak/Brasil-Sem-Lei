'use strict';

// Continuidade de rota, carregada apenas em cenários e no piloto opt-in.
const Marco9Return = (() => {
  function prepare(network, laneIds) {
    const [entry, exit] = laneIds.map(id => network.lanes.find(lane => lane.id === id));
    if (!entry || !exit) return null;
    const key = road => road.map + ':' + road.from + ':' + road.to;
    const road = RUAS.porto.find(r => key(r) === entry.roadId);
    if (!road || entry.direction !== 1) return null;
    ruasGraph();
    const loop = ruaGraphPath(RUAS_GRAFOS.porto, road.to, road.from, road);
    if (!loop?.path.length || key(loop.path[0].road) !== exit.roadId || loop.path[0].dir !== exit.direction) return null;

    const route = ruaTrafficLoop([{road, dir:entry.direction}, ...loop.path]);
    const origin = exit.start, end = exit.end;
    const length = Math.hypot(end.x-origin.x,end.z-origin.z);
    if (length < 20) return null;
    const dx = (end.x-origin.x)/length, dz = (end.z-origin.z)/length;
    const along = p => (p.x-origin.x)*dx+(p.z-origin.z)*dz;
    const across = p => (p.x-origin.x)*dz-(p.z-origin.z)*dx;
    const onExit = p => p && !p.turn && !p.stop && along(p)>5 && along(p)<length-4 && Math.abs(across(p))<.25;
    const first = route.findIndex((p,i) => onExit(p) && i>0 && route[i-1].turn && onExit(route[i+1]));
    if (first < 1) return null;
    let startTurn = first-1, endStraight = first;
    while (startTurn>0 && route[startTurn-1].turn) startTurn--;
    while (endStraight+1<route.length && onExit(route[endStraight+1]) &&
      along(route[endStraight+1])>along(route[endStraight])) endStraight++;
    if (endStraight-first < 3) return null;
    return {route, first, startTurn, endStraight, dx, dz, along, across, junction:exit.from};
  }

  function attach(v, guide, plan) {
    const crossing = guide?.crossings.find(c => c.junction === plan?.junction);
    if (!crossing || !plan) return null;
    // Inicia no próximo ponto útil do percurso original, antes do trecho que
    // o laboratório vai substituir. O array não é remontado depois disso.
    const fx = -Math.sin(v.heading), fz = -Math.cos(v.heading);
    let index = -1, nearest = Infinity;
    for (let i=0; i<plan.startTurn; i++) {
      const p=plan.route[i], dx=p.x-v.pos.x, dz=p.z-v.pos.z;
      const d=Math.hypot(dx,dz);
      if (!p.stop && !p.turn && d<nearest && d<7 && dx*fx+dz*fz>1) { index=i; nearest=d; }
    }
    if (index < 0) return null;
    v.route = plan.route;
    v.ri = index;
    v.routeSpeed = 7.6;
    return { plan, crossing, index, handoff:null };
  }

  function bind(v, guide, plan) {
    const crossing=guide?.crossings.find(c=>c.junction===plan.junction);
    const index=v.ri, route=v.route;
    if (!crossing || !Number.isInteger(index) || index<1 || index>=plan.startTurn ||
      route?.length!==plan.route.length || !plan.route.every((p,i)=>{
        const original=route[i];
        return original && Math.hypot(original.x-p.x,original.z-p.z)<1e-5 &&
          !!original.turn===!!p.turn && !original.stop;
      })) return null;
    return {plan:{...plan,route},crossing,index,handoff:null};
  }

  function bindExisting(v, guide, binding) {
    if(!binding || v===player.car || v.mode!=='route' || !v.driver || !v.ruaLocal ||
       v.dead || v.busLine || v.rideCar || v.autopilot || v.panic>0 || v.speed<0 ||
       binding.route!==v.route || binding.index!==v.ri) return null;
    const {route,index,step,entry,exit,edge}=binding;
    const crossing=guide?.crossings.find(c=>c.from===entry.id&&c.to===exit.id&&c.junction===edge.junction);
    if(!crossing || !LaneDriving.routeFits(v,guide.points,.85)) return null;
    const project=(points,position)=>{
      let traveled=0,best=null;
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
        if(len<.001)continue;
        const k=clamp(((position.x-a.x)*dx+(position.z-a.z)*dz)/(len*len),0,1);
        const error=Math.hypot(position.x-a.x-k*dx,position.z-a.z-k*dz);
        if(!best||error<best.error)best={error,station:traveled+k*len,heading:Math.atan2(-dx,-dz)};
        traveled+=len;
      }
      return best;
    };
    const approach=project(entry.points,v.pos),target=project(entry.points,route[index]);
    const ahead=target?.station-approach?.station;
    const remaining=crossing.entry-approach?.station;
    const scale=LaneDriving.weatherScale(wet);
    if(!approach || !target || approach.error>.55 || target.error>.40 || ahead<.25 || ahead>6 ||
       remaining<Math.max(7,v.speed**2/(4*scale)+3) || remaining>28 ||
       Math.abs(wrapAng(v.heading-approach.heading))>.22 || trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)) return null;

    // Usa a tangente local de saída, não a reta entre bairros nem uma
    // orientação fixa de Porto. Exige uma janela real de retomada reta.
    const origin=exit.points[0],aim=exit.points.find(p=>Math.hypot(p.x-origin.x,p.z-origin.z)>=10);
    if(!aim)return null;
    const length=Math.hypot(aim.x-origin.x,aim.z-origin.z),dx=(aim.x-origin.x)/length,dz=(aim.z-origin.z)/length;
    const along=p=>(p.x-origin.x)*dx+(p.z-origin.z)*dz;
    const across=p=>(p.x-origin.x)*dz-(p.z-origin.z)*dx;
    let first=-1,endStraight=-1;
    for(let i=step.end;i<route.length;i++){
      const p=route[i],station=along(p);
      if(p.turn||p.stop||station>20||Math.abs(across(p))>.25)break;
      if(station<=0)continue;
      if(endStraight>=0&&station<=along(route[endStraight]))break;
      if(first<0)first=i;
      endStraight=i;
    }
    if(first<0 || endStraight-first<3 || along(route[endStraight-2])<vLen(v)/2+3) return null;
    const straight=exit.points.filter(p=>along(p)<=along(route[endStraight])+1);
    if(straight.some(p=>Math.abs(across(p))>.25))return null;
    const plan={route,first,startTurn:step.turn,endStraight,dx,dz,along,across,junction:edge.junction};
    return {plan,crossing,index,handoff:null};
  }

  function nextTarget(v, state, station, allowStopped=false) {
    const {plan,crossing,index} = state;
    if (state.handoff || v.mode!=='route' || !v.driver || !v.ruaLocal || v.dead || v===player.car ||
      v.route!==plan.route || v.ri!==index || !Number.isFinite(station) ||
      station<crossing.exit+vLen(v)/2+1 || !(v.speed>(allowStopped ? -.01 : .65)) ||
      Math.abs(plan.across(v.pos))>.65 || trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)) return null;
    const heading = Math.atan2(-plan.dx,-plan.dz);
    if (Math.abs(wrapAng(v.heading-heading))>.22) return null;
    const at = plan.along(v.pos);
    for (let i=plan.first; i<=plan.endStraight-2; i++) {
      const p=plan.route[i], ahead=plan.along(p)-at;
      if (ahead<1.35) continue;
      if (ahead>4.5 || Math.abs(wrapAng(Math.atan2(v.pos.x-p.x,v.pos.z-p.z)-v.heading))>.25 ||
        plan.route.slice(index,i+1).some(p=>p.stop)) return null;
      return i;
    }
    return null;
  }

  function commit(v, state, station, allowStopped=false) {
    const i = nextTarget(v,state,station,allowStopped);
    if (i===null) return false;
    state.handoff = {from:v.ri, to:i, x:v.pos.x, z:v.pos.z, speed:v.speed, heading:v.heading};
    v.ri = i;
    return true;
  }

  return {prepare, attach, bind, bindExisting, nextTarget, commit};
})();
