'use strict';
// ===================== TRÂNSITO MAIS REAL =====================
// · Distância de segurança medida de para-choque a para-choque (ônibus e caminhão contam o comprimento inteiro)
//   e que cresce com a velocidade (~2 s de folga).
// · Cruzamento: prevê choque com quem vem de lado; cede a vez para quem vem pela direita (regra brasileira),
//   para o jogador e para quem segue reto quando vai virar à esquerda.
// · Uma fila espera espaço livre. Nenhum motorista usa a calçada como desvio.
// · Ônibus e carros de rota (aplicativo, polícia em ronda) também param no sinal vermelho em Porto Dourado.
// · Tiroteio por perto: motoristas entram em pânico, furam sinal, aceleram, buzinam e fogem para longe do tiro.
const TRAFFIC={shotAt:-99,sx:0,sz:0};
const vLen=v=>(v.parts&&v.parts.L)||4.2;
const vHalfW=v=>(['bus','truck','rodoviario','micro','lixo','caminhao','basculante','cegonha','tanque','betoneira'].includes(v.type)||vLen(v)>7)?1.45:1.05;
function usesTrafficLanes(v){
  return (v!==player.car||v.autopilot)&&(
    v.mode==='civ'||v.mode==='chase'||v.mode==='hunt'||v.mode==='route'&&
    (v.ruaLocal||v.busLine||v.rideCar||v.police||v.route===MAPS.vila.route||v.route===MAPS.sertao.route)
  );
}
function trafficRoad(x,z){
  const region=regionOf(x,z);
  if(region==='porto'){
    if(isRoad(x,z))return true;
    if(avIn(x,z)&&avRoad(x,z))return true;
    if(ladIn(x,z)){
      const p=ladNear(x,z);
      return !!p&&p.d<=LAD.HW;
    }
  }
  const p=ruaNear(x,z);
  if(p&&(p.dist<=p.road.width/2||p.road.end&&p.atEnd&&p.dist<=p.road.width*.72))return true;
  if(region==='vila')return Math.abs(x)<=125&&Math.abs(z-VZ-20)<=6
    ||Math.abs(x)<=5&&z>=VZ-38&&z<=VZ+70;
  if(region==='sertao'){
    const d=z-SZ;
    return Math.abs(x)<=150&&Math.abs(d)<=5
      ||Math.abs(x-60)<=5&&d>=-90&&d<=0
      ||Math.abs(x+60)<=5&&d>=0&&d<=57
      ||Math.abs(x+115)<=5&&d>=-40&&d<=0;
  }
  return false;
}
function trafficOffRoad(v,x,z,heading){
  if(v.busLine&&avIn(x,z)&&avRoad(x,z))return 0;
  if(v.busLine&&ladIn(x,z)&&v.route?.length){
    const i=Math.min(v.ri,v.route.length-1),to=v.route[i],from=v.route[Math.max(0,i-1)];
    // Na ladeira, o eixo da Linha 230 acompanha o asfalto e a entrada do balão.
    if(trafficRoad(x,z)||Math.hypot(x-to.x,z-to.z)<2
      ||from!==to&&distToSeg({x,z},from,to)<1.35)return 0;
  }
  const fx=-Math.sin(heading),fz=-Math.cos(heading);
  // O balanço da carroceria de um ônibus é maior que a distância entre os eixos.
  const half=v.busLine?vLen(v)*.27:Math.max(.65,vLen(v)/2-.38);
  const w=isMoto(v.type)?.31:vHalfW(v)*.88;
  let outside=Number(!trafficRoad(x,z));
  for(const l of [-half,half])for(const s of [-w,w]){
    if(!trafficRoad(x+fx*l-fz*s,z+fz*l+fx*s))outside++;
  }
  return outside;
}
function trafficCanMove(v,x,z,h){
  if(z<-151&&v.pos.z>=-151&&ladIn(x,z)&&hillHasTraffic(v))return false;
  const outside=trafficOffRoad(v,x,z,h);
  if(outside&&outside>=trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))return false;
  const fx=-Math.sin(h),fz=-Math.cos(h),l=Math.max(.45,vLen(v)/2-.9),w=isMoto(v.type)?.37:vHalfW(v)*.85;
  const ax=fx*l,az=fz*l,rx=Math.abs(ax)+w,rz=Math.abs(az)+w;
  for(const i of colliderCandidateIndices(x,z,rx,rz)){
    const c=colliders[i];
    if(x<c.minX-rx||x>c.maxX+rx||z<c.minZ-rz||z>c.maxZ+rz)continue;
    const next=Math.max(circleAABB(x+ax,z+az,w,c)?.pen||0,circleAABB(x-ax,z-az,w,c)?.pen||0);
    if(!next)continue;
    const a=-Math.sin(v.heading)*l,b=-Math.cos(v.heading)*l,old=v.pos;
    const current=Math.max(circleAABB(old.x+a,old.z+b,w,c)?.pen||0,circleAABB(old.x-a,old.z-b,w,c)?.pen||0);
    if(next>=current-.0001)return false;
  }
  for(const o of vehicles){
    if(o===v||Math.abs(o.pos.x-x)>vLen(v)+vLen(o)||Math.abs(o.pos.z-z)>vLen(v)+vLen(o))continue;
    const next=trafficOverlap(v,x,z,h,o);
    if(next<=.015)continue;
    const current=trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o);
    const separating=current>.015&&
      (x-v.pos.x)*(v.pos.x-o.pos.x)+(z-v.pos.z)*(v.pos.z-o.pos.z)>0;
    if(next>current+.001&&!separating)return false;
  }
  return true;
}
function hillHasTraffic(v){
  return vehicles.some(o=>o!==v&&o.driver&&!o.dead&&
    (o.hill&&!o.hill.av||o.pos.z<-151&&ladIn(o.pos.x,o.pos.z)));
}
function trafficOverlap(v,x,z,h,o){
  const fx=-Math.sin(h),fz=-Math.cos(h),ox=-Math.sin(o.heading),oz=-Math.cos(o.heading);
  const a=vLen(v)*.47,b=isMoto(v.type)?.34:vHalfW(v)*.94;
  const c=vLen(o)*.47,d=isMoto(o.type)?.34:vHalfW(o)*.94;
  const dx=o.pos.x-x,dz=o.pos.z-z;
  const same=Math.abs(fx*ox+fz*oz),cross=Math.abs(fx*oz-fz*ox);
  return Math.min(
    a+c*same+d*cross-Math.abs(dx*fx+dz*fz),
    b+c*cross+d*same-Math.abs(-dx*fz+dz*fx),
    c+a*same+b*cross-Math.abs(dx*ox+dz*oz),
    d+a*cross+b*same-Math.abs(-dx*oz+dz*ox)
  );
}
const cruzamentosOcupados=new Map();
function escolherSaídaGrid(v){
  const n=NODES[v.B];
  if(!n)return null;
  const opts=n.n.filter(i=>i!==v.A);
  const exits=opts.length?opts:n.n;
  if(!exits.length)return null;
  const clear=exits.filter(i=>{
    const p=segPt(v.B,i,v.lane,false),q=segPt(v.B,i,v.lane,true);
    const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
    for(const o of vehicles){
      if(o===v)continue;
      const x=o.pos.x-p.x,z=o.pos.z-p.z;
      const along=(x*dx+z*dz)/len;
      if(along>-5&&along<9&&Math.abs(x*dz-z*dx)/len<2.3)return false;
    }
    return true;
  });
  return clear.length?pickAway(v,clear):null;
}
function giveWayAtGrid(v){
  // Reserva por aproximação. O carro que já está no cruzamento tem prioridade para desocupar.
  if(regionOf(v.pos.x,v.pos.z)!=='porto'||v.hill)return false;
  const n=NODES[v.B],a=NODES[v.A];if(!n||!a||a===n)return false;
  const fx=Math.sign(n.x-a.x),fz=Math.sign(n.z-a.z);
  const d=(n.x-v.pos.x)*fx+(n.z-v.pos.z)*fz;
  if(d<7||d>20||Math.abs((n.x-v.pos.x)*fz-(n.z-v.pos.z)*fx)>6)return false;
  const owner=cruzamentosOcupados.get(n);
  if(owner&&owner.v!==v&&owner.until>T&&vehicles.includes(owner.v)&&owner.v.mode==='civ'&&!owner.v.dead
     &&Math.hypot(owner.v.pos.x-n.x,owner.v.pos.z-n.z)<23)return true;
  for(const other of vehicles){
    if(other===v)continue;
    if(Math.abs(other.pos.x-n.x)<8.5&&Math.abs(other.pos.z-n.z)<8.5)return true;
  }
  if(v.saídaGrid?.node!==v.B){
    const exit=escolherSaídaGrid(v);
    if(exit==null)return true;
    v.saídaGrid={node:v.B,exit};
  }
  cruzamentosOcupados.set(n,{v,until:T+2.25});
  return false;
}
function trafficGap(v,panic,heading=v.heading,includeVehicle=null){const fx=-Math.sin(heading),fz=-Math.cos(heading),Lv=vLen(v)/2,range=12+Math.abs(v.speed)*2.2,wv=vHalfW(v);let gap=1e9;
  for(const o of vehicles){if(o===v)continue;const rx=o.pos.x-v.pos.x,rz=o.pos.z-v.pos.z;if(Math.abs(rx)>range+10||Math.abs(rz)>range+10||includeVehicle&&!includeVehicle(o))continue;
    const ah=rx*fx+rz*fz,Lo=vLen(o)/2;if(ah<=0||ah>range+Lo+Lv)continue;const lat=Math.abs(rx*fz-rz*fx);
    // largura do outro conforme o ângulo dele em relação a nós
    const da=Math.abs(Math.sin(wrapAng(o.heading-heading))),wo=vHalfW(o)*(1-da)+Lo*da;if(lat<wo+wv+(panic?0:0.25))gap=Math.min(gap,ah-Lo*(1-da)-vHalfW(o)*da-Lv);}
  const ped=(x,z,r)=>{const rx=x-v.pos.x,rz=z-v.pos.z,ah=rx*fx+rz*fz;if(ah<=0||ah>range+Lv)return;if(Math.abs(rx*fz-rz*fx)<wv+r)gap=Math.min(gap,ah-Lv-r);};
  if(!player.car&&!indoor)ped(player.pos.x,player.pos.z,0.6);
  if(!panic)for(const p of peds)if(p.down<=0&&!p.inside&&!p.inCar&&Math.abs(p.pos.x-v.pos.x)<range+4&&Math.abs(p.pos.z-v.pos.z)<range+4)ped(p.pos.x,p.pos.z,0.5);
  return gap;}
// previsão de choque com quem cruza; true = eu cedo a vez
function trafficYield(v){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),vx=fx*v.speed,vz=fz*v.speed;
  for(const o of vehicles){if(o===v||o.dead)continue;const rx=o.pos.x-v.pos.x,rz=o.pos.z-v.pos.z;if(Math.abs(rx)>24||Math.abs(rz)>24)continue;
    const dh=Math.abs(wrapAng(o.heading-v.heading));if(dh<0.45)continue;// mesmo sentido: cuida a distância
    const os=o===player.car?o.speed:o.speed,ox=-Math.sin(o.heading)*os,oz=-Math.cos(o.heading)*os;if(Math.abs(os)<1.2&&o!==player.car)continue;
    const dvx=ox-vx,dvz=oz-vz,dv2=dvx*dvx+dvz*dvz;if(dv2<0.5)continue;const t=-(rx*dvx+rz*dvz)/dv2;if(t<0||t>2.6)continue;
    const cx=rx+dvx*t,cz=rz+dvz*t,miss=Math.hypot(cx,cz);if(miss>vHalfW(v)+vHalfW(o)+1.6)continue;
    if(o===player.car||o.police&&o.mode==='chase'||o.panic>0)return true;// jogador, viatura em perseguição e motorista em pânico: melhor deixar passar
    const otherBus=!!o.busLine&&o.mode==='route',thisBus=!!v.busLine&&v.mode==='route';
    if(otherBus!==thisBus)return otherBus;
    const onRight=(rx*-fz+rz*fx)>0;// direita de quem olha para (fx,fz) = (-fz,fx)
    const turningLeft=v.turnL&&dh>2.3;if(turningLeft)return true;if(o.turnL&&dh>2.3)continue;
    if(onRight)return true;}
  return false;}
function panicNear(x,z,r){TRAFFIC.shotAt=T;TRAFFIC.sx=x;TRAFFIC.sz=z;
  for(const v of vehicles){if(v===player.car||!v.driver||v.police||v.dead||v.busLine&&v.bus&&v.bus.state==='dwell')continue;const d=Math.hypot(v.pos.x-x,v.pos.z-z);if(d>r)continue;
    if(!(v.panic>0)&&Math.random()<0.5)setTimeout(()=>{if(typeof beep==='function'&&focusDist(v.pos.x,v.pos.z)<60)beep(390+Math.random()*80,0.25,'square',0.05);},Math.random()*600);
    v.panic=Math.max(v.panic||0,6+Math.random()*5);}}
function pickAway(v,opts){if(!(v.panic>0)||T-TRAFFIC.shotAt>20)return mpick(opts);let best=opts[0],bd=-1;for(const n of opts){const d=Math.hypot(NODES[n].x-TRAFFIC.sx,NODES[n].z-TRAFFIC.sz);if(d>bd){bd=d;best=n;}}return best;}
// semáforo de Porto Dourado para quem anda em linha reta pelo eixo (usado por ônibus e carros de rota)
function lightStop(v,ts){if(regionOf(v.pos.x,v.pos.z)!=='porto'||v.panic>0)return ts;const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),ew=Math.abs(fx)>Math.abs(fz),st=lightState(ew?'EW':'NS');v.atLight=false;if(st==='G')return ts;
  for(const n of NODES){const rx=n.x-v.pos.x,rz=n.z-v.pos.z,s=rx*fx+rz*fz;if(s<13||s>36||Math.abs(rx*fz-rz*fx)>6)continue;if(st==='R'||s>19){ts=Math.min(ts,Math.max(0,(s-15-vLen(v)/2+2.1)*1.1));v.atLight=s<20+vLen(v)/2;}break;}
  return ts;}
function driveTraffic(v,target,angle,dt){
  // Frear até parar mantém o carro na fila, sem alternar a cada quadro entre ré e aceleração.
  const stop=target<.25&&Math.abs(v.speed)<.6;
  if(stop)v.speed=0;
  driveCar(v,stop?0:clamp((target-v.speed)*.5,-1,1),clamp(angle*2.5,-1,1),stop,dt);
}
function trafficSpeedInQueue(v,speed,panic){
  const gap=trafficGap(v,panic);
  if(gap===1e9)return speed;
  const n=NODES[nearestNode(v.pos.x,v.pos.z)];
  const crossing=regionOf(v.pos.x,v.pos.z)==='porto'&&Math.abs(v.pos.x-n.x)<8&&Math.abs(v.pos.z-n.z)<8;
  // Dentro do cruzamento o carro termina a manobra em velocidade baixa,
  // com a verificação de carroceria ainda ativa em cada movimento.
  const clearance=crossing?.65:panic?1.2:2.6;
  return Math.min(speed,Math.max(0,(gap-clearance)*(panic?1.5:.95)));
}
function faixaLivreÀFrente(v,heading,reach=2.1){
  const dx=-Math.sin(heading),dz=-Math.cos(heading),x=v.pos.x,z=v.pos.z;
  const front=vLen(v)*.5+2;
  const footAhead=p=>{
    const rx=p.x-x,rz=p.z-z,along=rx*dx+rz*dz;
    return along>0&&along<front&&Math.abs(rx*dz-rz*dx)<vHalfW(v)+.5;
  };
  if(!player.car&&!indoor&&footAhead(player.pos))return false;
  if(peds.some(p=>!p.inside&&!p.inCar&&p.down<=0&&footAhead(p.pos)))return false;
  for(const d of [reach/3,reach*2/3,reach]){
    if(!trafficCanMove(v,x+dx*d,z+dz*d,v.heading))return false;
  }
  return true;
}
function planejarDesvio(v){
  if(regionOf(v.pos.x,v.pos.z)!=='porto'||v.hill||!isRoad(v.pos.x,v.pos.z))return null;
  const dx=-Math.sin(v.heading),dz=-Math.cos(v.heading);
  const fx=Math.abs(dx)>Math.abs(dz)?Math.sign(dx):0,fz=fx?0:Math.sign(dz);
  if(fx*dx+fz*dz<.97)return null;
  const w=vHalfW(v),x=v.pos.x,z=v.pos.z;
  const a=NODES[v.A],b=NODES[v.B];
  if(!a||!b||Math.sign(b.x-a.x)!==fx||Math.sign(b.z-a.z)!==fz)return null;
  let obstacle=null,distance=Infinity;
  for(const o of vehicles){
    if(o===v||!['parked','wreck'].includes(o.mode)||Math.abs(o.speed)>.4)continue;
    const rx=o.pos.x-x,rz=o.pos.z-z,along=rx*fx+rz*fz;
    if(along>1&&along<Math.min(distance,16)&&Math.abs(rx*fz-rz*fx)<w+vHalfW(o)){
      obstacle=o;distance=along;
    }
  }
  if(!obstacle)return null;
  const width=3.6,entry=Math.max(3,distance-vLen(obstacle)*.5-1.1);
  const exit=distance+vLen(obstacle)*.5+vLen(v)*.55,heading=Math.atan2(-fx,-fz);
  if((b.x-x)*fx+(b.z-z)*fz-exit<HRW+5)return null;
  const roadPoint=(a,s)=>({x:x+fx*a-fz*s,z:z+fz*a+fx*s});
  const points=[roadPoint(entry,width),roadPoint(exit,width),roadPoint(exit+5,0)];
  let from={x,z};
  for(const to of points){
    const count=Math.ceil(Math.hypot(to.x-from.x,to.z-from.z));
    for(let i=1;i<=count;i++){
      const px=lerp(from.x,to.x,i/count),pz=lerp(from.z,to.z,i/count);
      if(!trafficCanMove(v,px,pz,heading))return null;
    }
    from=to;
  }
  return points;
}
function dirigirDesvio(v,dt){
  if(!v.desvioTrânsito)return false;
  const p=v.desvioTrânsito[0],dx=p.x-v.pos.x,dz=p.z-v.pos.z;
  if(Math.hypot(dx,dz)<1.1){
    v.desvioTrânsito.shift();
    if(!v.desvioTrânsito.length){
      v.desvioTrânsito=null;v.wait=0;
      const a=NODES[v.A],b=NODES[v.B];
      if(a&&b&&v.wp?.length){
        const x=b.x-a.x,z=b.z-a.z,t=v.wp[0];
        if((t.x-v.pos.x)*x+(t.z-v.pos.z)*z<0)v.wp.shift();
      }
    }
    return true;
  }
  const heading=Math.atan2(-dx,-dz),diff=wrapAng(heading-v.heading);
  driveTraffic(v,faixaLivreÀFrente(v,heading)?Math.abs(diff)<1?3.4:2.2:0,diff,dt);
  return true;
}
function unstick(v,dt,ts){
  if(ts>=.5||Math.abs(v.speed)>=.6||v.atLight)v.wait=0;
  else v.wait=(v.wait||0)+dt;
  if(v.wait>=5&&v.mode==='civ'&&!v.fleeing){
    v.desvioTrânsito=planejarDesvio(v);v.wait=0;
  }
}
function pontosDeCurva(prev,A,B,lane,heading){
  const b=NODES[A],c=NODES[B];
  if(!b||!c)return [];
  const a=NODES[prev]||(Number.isFinite(heading)?{
    x:b.x+(Math.abs(Math.sin(heading))>.707?Math.sign(Math.sin(heading)):0),
    z:b.z+(Math.abs(Math.cos(heading))>=.707?Math.sign(Math.cos(heading)):0)
  }:null);
  if(!a||!b||!c||prev===B)return [];
  const ix=Math.sign(b.x-a.x),iz=Math.sign(b.z-a.z),ox=Math.sign(c.x-b.x),oz=Math.sign(c.z-b.z);
  if(ix===ox&&iz===oz)return [];
  const center={x:b.x-(iz+oz)*lane,z:b.z+(ix+ox)*lane};
  const entry={x:b.x-ix*7-iz*lane,z:b.z-iz*7+ix*lane};
  const exit={x:b.x+ox*7-oz*lane,z:b.z+oz*7+ox*lane};
  return [.38,.72].map(t=>{
    const u=1-t;
    return {x:u*u*entry.x+2*u*t*center.x+t*t*exit.x,z:u*u*entry.z+2*u*t*center.z+t*t*exit.z};
  });
}
function aiCiv(v,dt){
  if(dirigirDesvio(v,dt))return;
  if(!v.wp||!v.wp.length){const prev=v.A,next=v.saídaGrid?.node===v.B?v.saídaGrid.exit:escolherSaídaGrid(v);v.saídaGrid=null;v.A=v.B;const opts=NODES[v.A].n.filter(n=>n!==prev);v.B=next??pickAway(v,opts.length?opts:NODES[v.A].n);v.wp=pontosDeCurva(prev,v.A,v.B,v.lane,v.heading).concat(segPt(v.A,v.B,v.lane,false),segPt(v.A,v.B,v.lane,true));
    const a=NODES[prev],b=NODES[v.A],c=NODES[v.B];v.turnL=false;if(a&&b&&c){const h1=Math.atan2(b.x-a.x,b.z-a.z),h2=Math.atan2(c.x-b.x,c.z-b.z);v.turnL=wrapAng(h2-h1)>0.5;}}
  const t=v.wp[0],dx=t.x-v.pos.x,dz=t.z-v.pos.z,dist=Math.hypot(dx,dz);
  if(dist<(v.wp.length>2?1.8:3.2)){v.wp.shift();return aiCiv(v,dt);}
  const heading=Math.atan2(-dx,-dz),diff=wrapAng(heading-v.heading),heavy=vHalfW(v)>1.2;
  let ts=v.wp.length>1?6.5:(heavy?9:11.5);if(Math.abs(diff)>0.6)ts=Math.min(ts,heavy?4:5);
  const panic=v.panic>0;
  if(v.fleeing)ts=Math.abs(diff)>0.6?9:(v.fleeSpeed||19);
  else if(panic){v.panic-=dt;ts=Math.abs(diff)>0.6?9:17;}
  else{const a=NODES[v.A],b=NODES[v.B];if(a&&b){const sx=Math.sign(b.x-a.x),sz=Math.sign(b.z-a.z),s=(b.x-v.pos.x)*sx+(b.z-v.pos.z)*sz,st=lightState(sz!==0?'NS':'EW');
      if(st!=='G'&&s>13&&s<36&&(st==='R'||s>19))ts=Math.min(ts,Math.max(0,(s-15)*1.1));v.atLight=st!=='G'&&s>13&&s<20;}}
  {ts=trafficSpeedInQueue(v,ts,panic);
    if(!panic&&ts>0.5&&trafficYield(v))ts=Math.min(ts,Math.max(0,Math.abs(v.speed)-3));
    unstick(v,dt,ts);}
  ts=Math.min(ts,terrBumpAhead(v));
  if(ts>.25&&giveWayAtGrid(v))ts=0;
  driveTraffic(v,ts,diff,dt);
}
function aiRoute(v,dt){
  if(v.cityJoin&&typeof b230CityJoinStop==='function'&&b230CityJoinStop(v)){driveTraffic(v,0,0,dt);return;}
  const r=v.route;
  if(!r?.length){driveTraffic(v,0,0,dt);return;}
  const i=v.ri%r.length,t=r[i],dx=t.x-v.pos.x,dz=t.z-v.pos.z,d=Math.hypot(dx,dz);
  if(t.stop&&d<3.2){driveTraffic(v,0,0,dt);return;}
  const next=r[(i+1)%r.length],previous=r[(i+r.length-1)%r.length];
  const pathX=t.x-previous.x,pathZ=t.z-previous.z,pathSize=Math.hypot(pathX,pathZ);
  const passed=(v.ruaLocal||v.busLine)&&!t.stop&&d<3.2&&pathSize>.01
    &&(dx*pathX+dz*pathZ)<0&&Math.abs(dx*pathZ-dz*pathX)<1.4*pathSize;
  if(passed||d<(v.ruaLocal?.8:v.busLine||t.turn?1.55:4)){v.ri=(v.ri+1)%r.length;return;}
  const heading=Math.atan2(-dx,-dz),diff=wrapAng(heading-v.heading),heavy=vHalfW(v)>1.2;
  let ts=Math.abs(diff)>0.6?(heavy?4:5):(v.routeSpeed||10);
  if(t.turn||v.ruaLocal&&next.turn&&d<5)ts=Math.min(ts,v.ruaLocal?3.5:5);
  if(v.ruaLocal&&d<7&&Math.abs(wrapAng(Math.atan2(t.x-next.x,t.z-next.z)-heading))>.45)ts=Math.min(ts,4.5);
  const panic=v.panic>0;if(panic){v.panic-=dt;ts=Math.max(ts,Math.abs(diff)>0.6?8:15);}
  if(!(v.passT>T)||usesTrafficLanes(v)){
    const intended=ts;
    ts=trafficSpeedInQueue(v,ts,panic);
    // Nas curvas a projeção reta da fila pode enxergar um carro na faixa ao lado.
    // Avança devagar só até a curva e com espaço real para a carroceria.
    const localTurn=v.ruaLocal&&t.turn;
    // O ônibus mantém o avanço enquanto houver espaço: "wait" zera assim que ele se mexe,
    // e sem isso ele andava um quadro e voltava a esperar o carro da outra faixa.
    const avança=(v.busLine&&(v.wait>2||v.avançoNaFila)||localTurn)&&ts<.5&&Math.abs(diff)<(localTurn?1.25:.9)
      &&faixaLivreÀFrente(v,heading,localTurn?Math.min(d,.85):2.1);
    if(avança)ts=Math.min(intended,2.4);
    v.avançoNaFila=avança;
    if(!panic&&ts>0.5&&trafficYield(v))ts=Math.min(ts,Math.max(0,Math.abs(v.speed)-3));
  }
  else{if(!player.car){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),rx=player.pos.x-v.pos.x,rz=player.pos.z-v.pos.z,ah=rx*fx+rz*fz;if(ah>0&&ah<10&&Math.abs(rx*fz-rz*fx)<1.6)ts=0;}}
  ts=lightStop(v,ts);// ônibus, aplicativo e ronda respeitam o sinal
  if(typeof b230HillEntrySpeed==='function')ts=b230HillEntrySpeed(v,heading,ts);
  if(typeof Marco9Ambient!=='undefined'&&Marco9Ambient.enabled)ts=Marco9Ambient.pedestrianSpeed(v,ts);
  if(!(v.passT>T))unstick(v,dt,ts);
  ts=Math.min(ts,terrBumpAhead(v));
  if(v.busLine||v.ruaLocal)v.routeHeading=heading;
  driveTraffic(v,ts,diff,dt);}
addEventListener('DOMContentLoaded',()=>{
  // tiro (de quem for) assusta o trânsito em volta do jogador
  const gs=gunSound;gunSound=function(){const f=worldFocus();if(!indoor&&T-TRAFFIC.shotAt>0.4)panicNear(f.x,f.z,70);return gs.apply(this,arguments);};
  const ex=explode;explode=function(x,z){panicNear(x,z,90);return ex.apply(this,arguments);};
});
