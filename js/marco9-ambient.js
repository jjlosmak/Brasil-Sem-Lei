'use strict';
// Prévia explícita de inicialização. Não substitui o botão do controlador
// e não migra atores no meio da partida.
const Marco9Ambient=(()=>{
  const params=new URLSearchParams(location.search);
  const mode=params.get('marco9');
  const defaultMode=mode===null&&!labMode&&!(typeof line230TrainingMode!=='undefined'&&line230TrainingMode);
  const campaign=!labMode&&!(typeof line230TrainingMode!=='undefined'&&line230TrainingMode)&&
    (defaultMode||mode==='campanha'||mode==='campanha-completa');
  // O modo é decidido antes de init(), nunca por troca de rota a quente.
  const enabled=campaign&&!defaultMode&&(mode==='campanha-completa'||params.get('ambient')==='sertao');
  const proofs=new Map([
    // Registro da sonda c6dc545, dois climas e duas sementes.
    ['sertao:-138,-6000:-115,-6039:1:27cfcf5c>sertao:-115,-6000:-115,-6039:-1:29406bf2',{id:'sertao-acude-acesso-v1',cuts:[14,17],handles:[.45,.45],bias:.60,margin:.25,minRadius:4}]
  ]);
  const actors=new Map(),cache=new Map();
  const unit=(x,z)=>{const d=Math.hypot(x,z);return d>1e-7?{x:x/d,z:z/d}:null;};
  const geometry=({road,dir})=>{
    const num=n=>Number(n.toFixed(5));
    const source=JSON.stringify([road.width,road.oneway,road.backbone,road.kind,road.points.map(p=>[num(p.x),num(p.y),num(p.z)])]);
    let hash=2166136261;
    for(let i=0;i<source.length;i++)hash=Math.imul(hash^source.charCodeAt(i),16777619);
    return [road.map,road.from,road.to,dir,(hash>>>0).toString(16)].join(':');
  };
  const key=(a,b)=>geometry(a)+'>'+geometry(b);
  function cut(arc,m,entry){
    const {road,dir}=arc,last=road.points.length-1,lane=ruaTrafficOffset(road),points=[];
    for(let k=0;k<=last;k++){
      const i=dir>0?k:last-k;
      const point=k===last?ruaSlice(road,i-dir,i,lane)[1]:ruaSlice(road,i,i+dir,lane)[0];
      const prev=points.at(-1);
      points.push({i,...point,m:prev?prev.m+Math.hypot(point.x-prev.x,point.z-prev.z):0});
    }
    const size=points.at(-1).m,dist=entry?size-m:m;
    if(dist<.4||dist>size-.4)return null;
    function at(d){
      const k=points.findIndex(p=>p.m>=d),a=points[k-1],b=points[k];
      return lerp(a.i,b.i,(d-a.m)/(b.m-a.m));
    }
    const i=at(dist),[a,b]=entry?ruaSlice(road,at(dist-.4),i,lane):ruaSlice(road,i,at(dist+.4),lane);
    return {i,p:entry?b:a,dir:unit(b.x-a.x,b.z-a.z)};
  }
  function fit(x,z,dir,length,width){
    for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
      const l=(i-6)*length/12,w=(j-3)*width/6;
      if(!trafficRoad(x+l*dir.x-w*dir.z,z+l*dir.z+w*dir.x))return false;
    }
    return ![-1.5,1.5].some(l=>colliders.some(c=>circleAABB(x+l*dir.x,z+l*dir.z,1.05,c)));
  }
  function compile(a,b,proof,defaultStart,defaultEnd){
    const s=cut(a,proof.cuts[0],true),t=cut(b,proof.cuts[1],false);
    const runway= (arc,from,to)=>ruaSlice(arc.road,from,to,ruaTrafficOffset(arc.road))
      .reduce((sum,p,i,points)=>i?sum+Math.hypot(p.x-points[i-1].x,p.z-points[i-1].z):0,0);
    if(!s?.dir||!t?.dir||a.dir*(s.i-defaultStart)<=0||b.dir*(defaultEnd-t.i)<=0||
      runway(a,defaultStart,s.i)<8||runway(b,t.i,defaultEnd)<8)return null;
    const A=s.p,D=t.p,[f,g]=proof.handles,chord=Math.hypot(A.x-D.x,A.z-D.z);
    const B={x:A.x+s.dir.x*chord*f,z:A.z+s.dir.z*chord*f};
    const C={x:D.x-t.dir.x*chord*g,z:D.z-t.dir.z*chord*g};
    const bx=t.dir.z*proof.bias,bz=-t.dir.x*proof.bias,n=Math.max(48,Math.ceil((chord+2*chord*(f+g))/.25));
    const samples=[];
    let length=0,curvature=0;
    for(let i=0;i<=n;i++){
      const u=i/n,v=1-u,q=16*u*u*v*v,dq=32*u*v*(1-2*u),ddq=32*(1-6*u+6*u*u);
      const x=v*v*v*A.x+3*v*v*u*B.x+3*v*u*u*C.x+u*u*u*D.x+bx*q;
      const z=v*v*v*A.z+3*v*v*u*B.z+3*v*u*u*C.z+u*u*u*D.z+bz*q;
      const dx=3*(v*v*(B.x-A.x)+2*v*u*(C.x-B.x)+u*u*(D.x-C.x))+bx*dq;
      const dz=3*(v*v*(B.z-A.z)+2*v*u*(C.z-B.z)+u*u*(D.z-C.z))+bz*dq;
      const ddx=6*(v*(C.x-2*B.x+A.x)+u*(D.x-2*C.x+B.x))+bx*ddq;
      const ddz=6*(v*(C.z-2*B.z+A.z)+u*(D.z-2*C.z+B.z))+bz*ddq;
      const dir=unit(dx,dz);
      if(!dir||((x-D.x)*t.dir.z-(z-D.z)*t.dir.x)>=ruaTrafficOffset(b.road)||
        !fit(x,z,dir,4.8,2.1+2*proof.margin))return null;
      const last=samples.at(-1);
      if(last)length+=Math.hypot(x-last.x,z-last.z);
      curvature=Math.max(curvature,Math.abs(dx*ddz-dz*ddx)/Math.hypot(dx,dz)**3);
      samples.push({x,z,length});
    }
    if(curvature>1/proof.minRadius)return null;
    const size=Math.max(3,Math.ceil(length/1.3)),turn=[];
    for(let j=1,k=1;j<=size;j++){
      const m=length*j/size;
      while(k<samples.length-1&&samples[k].length<m)k++;
      const p=samples[k-1],q=samples[k],f=(m-p.length)/(q.length-p.length);
      turn.push({x:lerp(p.x,q.x,f),z:lerp(p.z,q.z,f),turn:true});
    }
    return {id:proof.id,start:t.i,end:s.i,turn};
  }
  function plans(arcs,defaults){
    if(!enabled||arcs[0]?.road.map!=='sertao')return null;
    const starts=[],ends=[],turns=[],ids=[];
    for(let i=0;i<arcs.length;i++){
      const j=(i+1)%arcs.length,a=arcs[i],b=arcs[j];
      if(!a.road.oneway||b.road.oneway)continue;
      const sig=key(a,b),proof=proofs.get(sig);
      if(!proof)continue;
      const from=starts[i]??defaults[i][0],to=ends[j]??defaults[j][1];
      const scope=sig+'|'+from+'|'+to;
      if(!cache.has(scope))cache.set(scope,compile(a,b,proof,from,to));
      const p=cache.get(scope);
      if(!p)continue;
      starts[j]=p.start;ends[i]=p.end;turns[i]=p.turn;ids[i]=p.id;
    }
    return {starts,ends,turns,ids};
  }
  function circuit(type,start,to){
    if(!enabled)return false;
    const graph=RUAS_GRAFOS.sertao;
    const hint={x:(start.x+to.x)/2,z:(start.z+to.z)/2};
    const road=ruaSnap(hint,RUAS.sertao).road,a=road.points[0],b=road.points.at(-1);
    const dir=(b.x-a.x)*(to.x-start.x)+(b.z-a.z)*(to.z-start.z)>0?1:-1;
    const from=dir===1?road.from:road.to,end=dir===1?road.to:road.from;
    const seed=graph.get(from)?.find(arc=>arc.road===road&&arc.dir===dir);
    const back=seed&&ruaGraphPath(graph,end,from,road);
    if(!back?.path.length)return false;
    const arcs=[seed,...back.path],route=ruaTrafficLoop(arcs);
    const steps=RUAS_LOOP_STEPS.get(route);
    if(steps.some(s=>s.inArc.road.oneway&&!s.outArc.road.oneway&&!s.ambientProof))return false;
    const step=steps[0],positions=[];
    for(let i=step.start;i<step.turn-1;i++){
      const p=route[i],q=route[i+1],x=q.x-p.x,z=q.z-p.z,l=x*x+z*z;
      if(l<.0001)continue;
      const t=ruaProject(start.x,start.z,p,x,z,l);
      const pos={x:p.x+t*x,z:p.z+t*z,heading:Math.atan2(-x,-z),ri:i+1};
      if(Math.hypot(q.x-pos.x,q.z-pos.z)<.9){
        if(route[i+2]?.turn)continue;
        pos.ri++;
      }
      if(freeSpot(pos.x,pos.z,5)&&fit(pos.x,pos.z,unit(x,z),4.8,2.1))positions.push(pos);
    }
    positions.sort((p,q)=>Math.hypot(p.x-start.x,p.z-start.z)-Math.hypot(q.x-start.x,q.z-start.z));
    const at=positions[0];
    if(!at||Math.hypot(at.x-start.x,at.z-start.z)>6)return false;
    const {ri,...pose}=at,actor=spawnVehicle({...pose,mode:'route',type});
    actor.route=route;actor.ri=ri;actor.routeSpeed=9;actor.ruaLocal=true;
    actors.set(actor,{arcs:arcs.map(arc=>({name:arc.road.name,from:arc.dir===1?arc.road.from:arc.road.to,to:arc.next,
      dir:arc.dir,oneway:arc.road.oneway})),length:route.length,start:ri,proof:steps.find(s=>s.ambientProof)?.ambientProof??null});
    return true;
  }
  // A proteção segue a procedência do circuito, não rua, modelo ou
  // coordenada. Só São Bento foi admitido para esta expansão da prévia.
  const guardedLocalMaps=new Set(['sertao']);
  function pedestrianEligible(v,guided=false){
    if(!enabled||!v?.ruaLocal||!v.driver||v.mode!=='route'||!v.route?.length||
      v===player.car||v===myCar||v.owned||v.dead||v.police||v.busLine||v.rideCar||v.autopilot)return false;
    const map=RUAS_LOOP_STEPS.get(v.route)?.[0]?.inArc.road.map;
    // A guia chega só de uma posse aceita pelo catálogo da campanha.
    // Não habilita a mesma proteção para todo o tráfego nativo local.
    return !!map&&(guided||guardedLocalMaps.has(map))&&regionOf(v.pos.x,v.pos.z)===map;
  }
  // A mesma folga lê a rota civil ou a guia efetivamente usada
  // durante a posse. A guia é finita e nunca muda o itinerário do NPC.
  function pedestrianSpeed(v,target,guide=null,index=0,station=0){
    if(target<=0||!pedestrianEligible(v,!!guide))return target;
    const x=v.pos.x,z=v.pos.z,speed=Math.abs(v.speed);
    // Na guia, o pedal de freio tem limite .17; driveCar usa ganho 26.
    const brake=(guide?26*.17:5)*(1-.35*wet)*Math.min(1.25,v.gripMul||1);
    // A guia frenada pelo pedal limitado analisa uma janela adicional
    // de parada da velocidade nominal (5 m/s), até no piso molhado.
    const extent=v.parts.L/2-.9;
    const horizon=Marco9PedestrianGap.horizon+(guide?5/(26*.17*.65):0);
    const reach=Math.min(42,Math.max(4,Math.max(speed,target)*horizon+extent+3,
      speed*speed/(2*brake)+speed*.25+1));
    const near=(p,extra=0)=>Math.abs(p.x-x)<=reach+extent+1.6+extra&&Math.abs(p.z-z)<=reach+extent+1.6+extra;
    const feet=[];
    if(!player.car&&!indoor&&near(player.pos))feet.push({x:player.pos.x,z:player.pos.z,at:0});
    for(const p of peds){
      if(p.down>0||p.inside||p.inCar||!near(p.pos,horizon*6.25))continue;
      const goal=p.state==='walk'&&!(p.walkPause>0)&&!(p.getup>0)?p.tgt:null;
      const dx=goal?goal.x-p.pos.x:0,dz=goal?goal.z-p.pos.z:0,n=Math.hypot(dx,dz);
      const footSpeed=n>.1?(p.flee>0?4.8:p.speed*(Wc.rain>.4&&!p.umb?1.8:1)*(p.cross?1.3:1)):0;
      for(let i=0;i<=Math.round(horizon/.2);i++){
        const at=i*.2,f=footSpeed?Math.min(1,footSpeed*at/n):0,q={x:p.pos.x+dx*f,z:p.pos.z+dz*f,at};
        if(near(q))feet.push(q);
      }
    }
    if(!feet.length)return target;
    const segments=[{x,z,fx:-Math.sin(v.heading),fz:-Math.cos(v.heading),at:0,length:1.25,turn:false,coast:true}];
    let px=x,pz=z,at=0,time=0;
    const route=guide??v.route;
    const start=guide?index+1:v.ri,count=guide?route.length-start:route.length;
    const from=guide?.[index],to=guide?.[index+1];
    const anchor=guide?clamp((station-from.station)/(to.station-from.station),0,1):0;
    const offsetX=guide?x-lerp(from.x,to.x,anchor):0,offsetZ=guide?z-lerp(from.z,to.z,anchor):0;
    // Projeta o desvio atual ao longo da faixa, sem fabricar uma curva
    // quase transversal na costura de dois pontos muito próximos.
    const guidedPoint=q=>{
      if(!q)return null;
      const fade=Math.max(0,1-(q.station-station)/4);
      return {x:q.x+offsetX*fade,z:q.z+offsetZ*fade};
    };
    for(let k=0;k<count&&at<reach;k++){
      const q=guide?guidedPoint(route[start+k]):route[(start+k)%route.length];
      const after=guide?guidedPoint(route[start+k+1]):route[(start+k+1)%route.length];
      const dx=q.x-px,dz=q.z-pz,n=Math.hypot(dx,dz);
      const turn=!!q.turn||!!after&&(!!after.turn||Math.abs(wrapAng(Math.atan2(-dx,-dz)-Math.atan2(q.x-after.x,q.z-after.z)))>.34);
      if(n>.001){
        segments.push({x:px,z:pz,fx:dx/n,fz:dz/n,at,length:Math.min(n,reach-at),time,turn});
        time+=n/Math.max(.001,Math.min(speed,target,turn?2.4:Infinity)*.87);
        at+=n;
      }
      if(q.stop)break;
      px=q.x;pz=q.z;
    }
    return Marco9PedestrianGap.limit(segments,feet,extent,speed,target,brake);
  }
  return {key,campaign,defaultMode,enabled,plans,circuit,pedestrianEligible,pedestrianSpeed,report:()=>Array.from(actors)};
})();
