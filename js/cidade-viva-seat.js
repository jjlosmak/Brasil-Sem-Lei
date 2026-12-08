'use strict';
// Opt-in in this branch. Standing collision center is never moved to the furniture.
const CVBarSeat=(()=>{
  const enabled=new URLSearchParams(location.search).get('cv-bar')==='assento';
  const move=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'];
  let ticket=null,spot=null;
  const pose={x:37.07,dy:-.25,z:12.13,ry:-Math.PI/2};
  const context=()=>curMap==='sertao'&&!labMode&&!indoor&&!mission&&!uiMode&&!player.car&&!player.boat
    &&!player.storyMotion&&player.down<=0&&player.getup<=0&&player.hp>0;
  const approach=()=>mapGroups.sertao.getObjectByName('Bar do Sertão')?.userData.pontosDeUso?.assento;
  const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<=r;
  const free=a=>!colliders.some(b=>circleAABB(a.pos.x,a.pos.z,.35,b))
    &&!peds.some(p=>p!==a&&!p.inside&&!p.inCar&&near(p.pos,a.pos,.75));
  const at=a=>!!spot&&near(a.pos,spot,.31)&&free(a);
  const slot=InteractionSlot.create({atApproach:at,canExit:free,atExit:a=>!!spot&&near(a.pos,spot,.40)});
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
  function visual(){
    if(!ticket)return;
    const dx=pose.x-player.pos.x,dz=SZ+pose.z-player.pos.z;
    player.body.position.set(dz,pose.dy,-dx);
  }
  return Object.freeze({prompt,update,visual,get seated(){return !!ticket;},get phase(){return slot.phase;}});
})();
