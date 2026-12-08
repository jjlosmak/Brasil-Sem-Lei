'use strict';
// Opt-in in this branch. Standing collision center is never moved to the furniture.
const CVBarSeat=(()=>{
  const enabled=new URLSearchParams(location.search).get('cv-bar')==='assento';
  const move=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'];
  let ticket=null,spot=null,visit=null,visited=false;
  const pose={x:37.07,dy:-.25,z:12.13,ry:-Math.PI/2};
  const context=()=>curMap==='sertao'&&!labMode&&!indoor&&!mission&&!uiMode&&!player.car&&!player.boat
    &&!player.storyMotion&&player.down<=0&&player.getup<=0&&player.hp>0;
  const approach=()=>mapGroups.sertao.getObjectByName('Bar do Sertão')?.userData.pontosDeUso?.assento;
  const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<=r;
  const free=a=>!colliders.some(b=>circleAABB(a.pos.x,a.pos.z,.35,b))
    &&!peds.some(p=>p!==a&&!p.inside&&!p.inCar&&near(p.pos,a.pos,.75));
  const at=a=>{const b=a===player?spot:visit?.way.at(-1);return !!b&&near(a.pos,b,.31)&&free(a)&&(a===player||!near(player.pos,a.pos,.75));};
  const slot=InteractionSlot.create({
    atApproach:at,
    canExit:a=>a===player?free(a):safe(a,a.pos,visit.way[visit.next]),
    atExit:a=>a===player?!!spot&&near(a.pos,spot,.40):near(a.pos,visit.way[0],.04)
  });
  function clearVisual(){
    player.body.position.set(0,0,0);
  }
  function finish(){
    if(!ticket||slot.requestExit(ticket)!=='exiting'||!slot.finishExit(ticket))return false;
    ticket=null;spot=null;clearVisual();return true;
  }
  function cancel(){
    // No relocation: the collision center always remains in the unobstructed walking area.
    if(ticket){slot.releaseRemoved(ticket);ticket=null;spot=null;clearVisual();}
  }
  function start(){
    spot=approach();
    if(!context()||!at(player)||!player.onGround||Math.hypot(player.vel.x,player.vel.z)>.55
       ||mouseL||mouseR||player.act>0||player.hitPending>0){spot=null;return;}
    const next=slot.reserve(player);
    if(!next||!slot.enter(next)){if(next)slot.requestExit(next);spot=null;return;}
    ticket=next;
    player.vel.set(0,0,0);player.group.rotation.y=pose.ry;
  }
  function prompt(){
    if(!enabled||!context())return null;
    if(ticket)return {label:slot.phase==='waiting-exit'?'E — Esperar passagem livre':'E — Levantar',fn:finish};
    if(slot.phase!=='free')return null;
    const a=approach();
    if(!a||!near(player.pos,a,.31)||!free(player)||!player.onGround)return null;
    return {label:'E — Sentar no banco do bar',fn:start};
  }
  function update(){
    if(!ticket)return false;
    if(!context()||!spot||!near(player.pos,spot,.40)){cancel();return false;}
    if(move.some(k=>keys[k]))finish();
    return !!ticket;
  }
  function visualActor(a){
    const dx=pose.x-a.pos.x,dz=SZ+pose.z-a.pos.z;
    a.body.position.set(dz,pose.dy,-dx);
  }
  function visual(){if(ticket)visualActor(player);}

  // Local detour, not a destination in the global pedestrian pool. The original
  // route stays attached to the same resident and is resumed from the sidewalk.
  const entryX=40.82, radius=.35, maxApproachWait=5;
  const active=()=>enabled&&started&&curMap==='sertao'&&!indoor&&!labMode&&!uiMode;
  const ownsPed=p=>visit?.ped===p;
  const path=(x,z)=>({x,z:SZ+z});
  function safe(p,a,b){
    const blockers=peds.filter(o=>o!==p&&!o.inside&&!o.inCar&&near(o.pos,a,4));
    if(!player.car&&!player.boat&&near(player.pos,a,4))blockers.push(player);
    const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.045));
    for(let i=1;i<=n;i++){
      const x=lerp(a.x,b.x,i/n),z=lerp(a.z,b.z,i/n);
      if(colliders.some(c=>circleAABB(x,z,radius,c)))return false;
      if(blockers.some(o=>near(o.pos,{x,z},.75)))return false;
    }
    return true;
  }
  function beforePeds(){
    if(visit&&!peds.includes(visit.ped)){slot.releaseRemoved(visit.lease);visit=null;}
  }
  function begin(p){
    if(!active()||mission||visit||visited||slot.phase!=='free'||p.role!=='civ'||p.home||p.state!=='walk'
       ||p.task||p.eventBusy||p.talking||p.flee>0||p.walkPause>0||!near(player.pos,path(entryX,6.6),24)
       ||p.route?.length!==2||!p.route.every(r=>r.z===SZ+6.6)
       ||Math.abs(p.pos.x-entryX)>2.55||Math.abs(p.pos.z-(SZ+6.6))>.20)return false;
    const stop=approach();
    if(!stop)return false;
    const way=[path(entryX,6.60),path(entryX,8.72),path(39.35,8.72),path(39.35,13.20),path(37.27,13.20),stop];
    if(!safe(p,p.pos,way[0])||!safe(p,way[0],way[1]))return false;
    const lease=slot.reserve(p);
    if(!lease)return false;
    visit={ped:p,lease,way,next:0,stage:'in',time:0,blockedFor:0,ri:p.ri,tgt:p.tgt,route:p.route};
    return true;
  }
  function animate(p,dt,nearby,sp=0,sitting=false){
    if(sitting)p.group.rotation.y=pose.ry;
    if(nearby)animPerson(p,dt,{speed:sp,pose:sitting?'sit':'none',carry:p.bag.visible});
    if(sitting)visualActor(p);
  }
  function resume(){
    const v=visit,p=v.ped;
    const ok=slot.phase==='approach'?slot.requestExit(v.lease)==='cancelled':slot.finishExit(v.lease);
    if(!ok)return;
    p.body.position.set(0,0,0);p.route=v.route;p.ri=v.ri;p.tgt=v.tgt;
    visit=null;visited=true;
  }
  function retreat(v){
    v.stage='out';v.next=Math.max(0,v.next-1);
  }
  function waitApproach(v,dt){
    if(v.stage==='in'&&(v.blockedFor+=dt)>=maxApproachWait)retreat(v);
  }
  function ped(p,dt,nearby){
    if(!ownsPed(p)&&(!nearby||!begin(p)))return false;
    const v=visit;
    if(!active()){
      // The city population can remain allocated across maps. Do not send this
      // actor along its ordinary sidewalk target until it is back outside.
      if(v.stage==='sit')v.time=0;
      return true;
    }
    if(p.state==='handsup'||p.down>0||p.getup>0||p.storyMotion||p.inCar)return false;
    dt=Math.min(dt,.05);
    if(v.stage==='sit'){
      v.time=mission||p.flee>0?0:v.time-dt;
      if(v.time>0){animate(p,dt,nearby,0,true);return true;}
      if(slot.requestExit(v.lease)!=='exiting'){animate(p,dt,nearby,0,true);return true;}
      p.body.position.set(0,0,0);v.stage='out';
    }else if(v.stage==='in'&&(mission||p.flee>0)){
      retreat(v);
    }
    const b=v.way[v.next],dx=b.x-p.pos.x,dz=b.z-p.pos.z,d=Math.hypot(dx,dz);
    const delta=Math.min(d,dt*1.35);
    if(d>1e-5){
      const to={x:p.pos.x+dx*delta/d,z:p.pos.z+dz*delta/d};
      if(!safe(p,p.pos,to)){waitApproach(v,dt);animate(p,dt,nearby);return true;}
      p.pos.set(to.x,groundY(to.x,to.z),to.z);
      p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*8);
    }
    if(d>delta+1e-5||v.next+1<v.way.length)v.blockedFor=0;
    if(d<=delta+1e-5){
      if(v.stage==='out'){if(v.next===0)resume();else v.next--;}
      else if(v.next+1<v.way.length)v.next++;
      else if(slot.enter(v.lease)){v.stage='sit';v.time=4;v.next--;}
      else waitApproach(v,dt);
    }
    animate(p,dt,nearby,d>1e-5?1.35:0,v.stage==='sit');
    return true;
  }
  function interruptPed(p){
    if(!ownsPed(p))return;
    p.body.position.set(0,0,0);
    if(visit.stage==='sit')visit.time=0;
  }
  return Object.freeze({prompt,update,visual,beforePeds,ownsPed,ped,interruptPed,
    get seated(){return !!ticket;},get phase(){return slot.phase;}});
})();
