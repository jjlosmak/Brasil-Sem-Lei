'use strict';
// ===================== TRÂNSITO MAIS REAL =====================
// · Distância de segurança medida de para-choque a para-choque (ônibus e caminhão contam o comprimento inteiro)
//   e que cresce com a velocidade (~2 s de folga).
// · Cruzamento: prevê choque com quem vem de lado; cede a vez para quem vem pela direita (regra brasileira),
//   para o jogador e para quem segue reto quando vai virar à esquerda.
// · Nada de "atravessar" carros: parado atrás de obstáculo que não sai, contorna pelo lado; fantasma só em último caso.
// · Ônibus e carros de rota (aplicativo, polícia em ronda) também param no sinal vermelho em Porto Dourado.
// · Tiroteio por perto: motoristas entram em pânico, furam sinal, aceleram, buzinam e fogem para longe do tiro.
const TRAFFIC={shotAt:-99,sx:0,sz:0};
const vLen=v=>(v.parts&&v.parts.L)||4.2;
const vHalfW=v=>(['bus','truck','rodoviario','micro','lixo','caminhao','basculante','cegonha','tanque','betoneira'].includes(v.type)||vLen(v)>7)?1.45:1.05;
function trafficGap(v,panic,heading=v.heading){const fx=-Math.sin(heading),fz=-Math.cos(heading),Lv=vLen(v)/2,range=12+Math.abs(v.speed)*2.2,wv=vHalfW(v);let gap=1e9;
  for(const o of vehicles){if(o===v||o.dead&&o.burn<=0&&false)continue;const rx=o.pos.x-v.pos.x,rz=o.pos.z-v.pos.z;if(Math.abs(rx)>range+10||Math.abs(rz)>range+10)continue;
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
    const onRight=(rx*-fz+rz*fx)>0;// direita de quem olha para (fx,fz) = (-fz,fx)
    const turningLeft=v.turnL&&dh>2.3;if(turningLeft)return true;if(o.turnL&&dh>2.3)continue;
    if(onRight)return true;}
  return false;}
function panicNear(x,z,r){TRAFFIC.shotAt=T;TRAFFIC.sx=x;TRAFFIC.sz=z;
  for(const v of vehicles){if(v===player.car||!v.driver||v.police||v.dead||v.busLine&&v.bus&&v.bus.state==='dwell')continue;const d=Math.hypot(v.pos.x-x,v.pos.z-z);if(d>r)continue;
    if(!(v.panic>0)&&Math.random()<0.5)setTimeout(()=>{if(typeof beep==='function'&&focusDist(v.pos.x,v.pos.z)<60)beep(390+Math.random()*80,0.25,'square',0.05);},Math.random()*600);
    v.panic=Math.max(v.panic||0,6+Math.random()*5);v.wp=null;}}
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
function safeGridDetour(v){
  const a=NODES[v.A],b=NODES[v.B];
  if(!a||!b)return null;
  const fx=Math.sign(b.x-a.x),fz=Math.sign(b.z-a.z),nx=-fz,nz=fx;
  const remaining=(b.x-v.pos.x)*fx+(b.z-v.pos.z)*fz;
  const progress=(v.pos.x-a.x)*fx+(v.pos.z-a.z)*fz;
  if(progress<12||remaining<20)return null;
  const x=v.pos.x+fx*8+nx*3.5,z=v.pos.z+fz*8+nz*3.5;
  const goalHeading=Math.atan2(v.pos.x-x,v.pos.z-z),width=vHalfW(v)+.2;
  const dx=x-v.pos.x,dz=z-v.pos.z,len=Math.hypot(dx,dz);
  for(const t of [.25,.5,.75,1])for(const side of [-width,width]){
    if(!isRoad(v.pos.x+dx*t-dz/len*side,v.pos.z+dz*t+dx/len*side))return null;
  }
  if(trafficGap(v,false,goalHeading)<10)return null;
  return {x,z,expires:T+5};
}
function unstick(v,dt,ts){
  if(ts>=.5||Math.abs(v.speed)>=.6||v.atLight){v.wait=0;return;}
  v.wait=(v.wait||0)+dt;
  if(v.wait<4||v.mode!=='civ'||v.hill||v.fleeing||v.panic>0||v.trafficDetour)return;
  v.trafficDetour=safeGridDetour(v);
  v.wait=0;
}
function pontosDeCurva(prev,A,B,lane){
  const a=NODES[prev],b=NODES[A],c=NODES[B];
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
  if(!v.wp||!v.wp.length){const prev=v.A;v.A=v.B;const opts=NODES[v.A].n.filter(n=>n!==prev);v.B=pickAway(v,opts.length?opts:NODES[v.A].n);v.wp=pontosDeCurva(prev,v.A,v.B,v.lane).concat(segPt(v.A,v.B,v.lane,false),segPt(v.A,v.B,v.lane,true));
    const a=NODES[prev],b=NODES[v.A],c=NODES[v.B];v.turnL=false;if(a&&b&&c){const h1=Math.atan2(b.x-a.x,b.z-a.z),h2=Math.atan2(c.x-b.x,c.z-b.z);v.turnL=wrapAng(h2-h1)>0.5;}}
  const detour=v.trafficDetour;
  if(detour&&(T>detour.expires||Math.hypot(detour.x-v.pos.x,detour.z-v.pos.z)<1.5))v.trafficDetour=null;
  const t=v.trafficDetour||v.wp[0],dx=t.x-v.pos.x,dz=t.z-v.pos.z,dist=Math.hypot(dx,dz);
  if(dist<(v.wp.length>2?1.8:3.2)&&!v.trafficDetour){v.wp.shift();return aiCiv(v,dt);}
  const heading=Math.atan2(-dx,-dz),diff=wrapAng(heading-v.heading),heavy=vHalfW(v)>1.2;
  let ts=v.wp.length>1?6.5:(heavy?9:11.5);if(Math.abs(diff)>0.6)ts=Math.min(ts,heavy?4:5);
  const panic=v.panic>0;
  if(v.fleeing)ts=Math.abs(diff)>0.6?9:(v.fleeSpeed||19);
  else if(panic){v.panic-=dt;ts=Math.abs(diff)>0.6?9:17;}
  else{const a=NODES[v.A],b=NODES[v.B];if(a&&b){const sx=Math.sign(b.x-a.x),sz=Math.sign(b.z-a.z),s=(b.x-v.pos.x)*sx+(b.z-v.pos.z)*sz,st=lightState(sz!==0?'NS':'EW');
      if(st!=='G'&&s>13&&s<36&&(st==='R'||s>19))ts=Math.min(ts,Math.max(0,(s-15)*1.1));v.atLight=st!=='G'&&s>13&&s<20;}}
  if(v.ghost>0)v.ghost-=dt;
  else if(!v.fleeing){const gap=trafficGap(v,panic,v.trafficDetour?heading:v.heading);if(gap<1e9)ts=Math.min(ts,Math.max(0,(gap-(panic?1.2:2.6))*(panic?1.5:0.95)));
    if(!panic&&ts>0.5&&trafficYield(v))ts=Math.min(ts,Math.max(0,Math.abs(v.speed)-3));
    unstick(v,dt,ts);}
  ts=Math.min(ts,terrBumpAhead(v));
  if(v.trafficDetour)ts=Math.min(ts,4.5);
  driveTraffic(v,ts,diff,dt);
}
function aiRoute(v,dt){
  const r=v.route;
  if(!r?.length){driveTraffic(v,0,0,dt);return;}
  const i=v.ri%r.length,t=r[i],dx=t.x-v.pos.x,dz=t.z-v.pos.z,d=Math.hypot(dx,dz);
  if(t.stop&&d<3.2){driveTraffic(v,0,0,dt);return;}
  const next=r[(i+1)%r.length],previous=r[(i+r.length-1)%r.length];
  const pathX=t.x-previous.x,pathZ=t.z-previous.z,pathSize=Math.hypot(pathX,pathZ);
  const passed=v.ruaLocal&&!t.stop&&d<3.2&&pathSize>.01
    &&(dx*pathX+dz*pathZ)<0&&Math.abs(dx*pathZ-dz*pathX)<1.4*pathSize;
  if(passed||d<(v.ruaLocal?1.55:4)){v.ri=(v.ri+1)%r.length;return;}
  const heading=Math.atan2(-dx,-dz),diff=wrapAng(heading-v.heading),heavy=vHalfW(v)>1.2;
  let ts=Math.abs(diff)>0.6?(heavy?4:5):(v.routeSpeed||10);
  if(v.ruaLocal&&d<7&&Math.abs(wrapAng(Math.atan2(t.x-next.x,t.z-next.z)-heading))>.45)ts=Math.min(ts,4.5);
  const panic=v.panic>0;if(panic){v.panic-=dt;ts=Math.max(ts,Math.abs(diff)>0.6?8:15);}
  if(v.ghost>0)v.ghost-=dt;
  else if(!(v.passT>T)){const gap=trafficGap(v,panic);if(gap<1e9)ts=Math.min(ts,Math.max(0,(gap-(panic?1.2:2.6))*(panic?1.5:0.95)));if(!panic&&ts>0.5&&trafficYield(v))ts=Math.min(ts,Math.max(0,Math.abs(v.speed)-3));}
  else{if(!player.car){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),rx=player.pos.x-v.pos.x,rz=player.pos.z-v.pos.z,ah=rx*fx+rz*fz;if(ah>0&&ah<10&&Math.abs(rx*fz-rz*fx)<1.6)ts=0;}}
  ts=lightStop(v,ts);// ônibus, aplicativo e ronda respeitam o sinal
  if(!(v.passT>T))unstick(v,dt,ts);
  ts=Math.min(ts,terrBumpAhead(v));
  driveTraffic(v,ts,diff,dt);}
addEventListener('DOMContentLoaded',()=>{
  // tiro (de quem for) assusta o trânsito em volta do jogador
  const gs=gunSound;gunSound=function(){const f=worldFocus();if(!indoor&&T-TRAFFIC.shotAt>0.4)panicNear(f.x,f.z,70);return gs.apply(this,arguments);};
  const ex=explode;explode=function(x,z){panicNear(x,z,90);return ex.apply(this,arguments);};
});
