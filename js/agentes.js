'use strict';
// ===================== AGENTES A PÉ: POLICIAIS QUE CONTORNAM E NÃO FICAM COLADOS =====================
// Pedido do diretor (01/12/2026): policiais colados uns nos outros e "andando" contra a cerca viva sem sair do lugar.
// A perseguição a pé (cops.js, copMove) vai em linha reta até o alvo e só se empurra para fora do obstáculo. Aqui:
//  · separação: o policial se afasta de quem está a menos de ~1 m (colega, pedestre ou o próprio jogador);
//  · contorno: se o movimento não rende (empurrado por um obstáculo), ele escolhe o lado livre e anda de lado por um instante;
//  · sem caminho: se continuar preso, para de caminhar (sem animação de andar no lugar), olha para o alvo e tenta de novo depois.
const AG={sep:0.95,blockT:0.45,detourT:1.1,idleT:1.8};
function agFree(x,z,r){for(const b of colliders){if(x<b.minX-r||x>b.maxX+r||z<b.minZ-r||z>b.maxZ+r)continue;const cx=clamp(x,b.minX,b.maxX),cz=clamp(z,b.minZ,b.maxZ);if((x-cx)**2+(z-cz)**2<r*r)return false;}return true;}
function agSeparation(p){let sx=0,sz=0;
  for(const o of peds){if(o===p||o.inCar||o.inside||o.down>0||!o.group||!o.group.visible)continue;const dx=p.pos.x-o.pos.x,dz=p.pos.z-o.pos.z;if(Math.abs(dx)>AG.sep||Math.abs(dz)>AG.sep)continue;
    const d=Math.hypot(dx,dz);if(d>=AG.sep)continue;const k=(AG.sep-d)/AG.sep,l=d||1;sx+=(d?dx/l:Math.random()-0.5)*k;sz+=(d?dz/l:Math.random()-0.5)*k;}
  if(!player.car&&!indoor){const dx=p.pos.x-player.pos.x,dz=p.pos.z-player.pos.z,d=Math.hypot(dx,dz);if(d<0.8&&d>0.01){const k=(0.8-d)/0.8;sx+=dx/d*k;sz+=dz/d*k;}}
  return{x:sx,z:sz};}
{const cm0=copMove;
  copMove=function(p,tx,tz,sp,dt){
    if(p.agIdle>0){p.agIdle-=dt;p.agStuck=p.agIdle;const dx=tx-p.pos.x,dz=tz-p.pos.z;p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*6);return Math.hypot(dx,dz);}
    p.agStuck=0;
    let gx=tx,gz=tz;
    if(p.agDetour&&p.agDetour.t>0){p.agDetour.t-=dt;gx=p.agDetour.x;gz=p.agDetour.z;}
    const x0=p.pos.x,z0=p.pos.z,d0=Math.hypot(tx-x0,tz-z0),r=cm0.call(this,p,gx,gz,sp,dt);
    // separação suave (não atravessa parede: pushOut do cops.js)
    const sep=agSeparation(p);if(sep.x||sep.z){p.pos.x+=sep.x*1.5*dt;p.pos.z+=sep.z*1.5*dt;pushOut(p,0.3);}
    const moved=Math.hypot(p.pos.x-x0,p.pos.z-z0),want=Math.min(d0,sp*dt);
    if(want>0.002&&moved<want*0.4)p.agBlock=(p.agBlock||0)+dt;else p.agBlock=Math.max(0,(p.agBlock||0)-dt*2);
    if(p.agBlock>AG.blockT&&!(p.agDetour&&p.agDetour.t>0)){
      // lado livre para andar: perpendicular à direção do alvo
      const ux=(tx-p.pos.x)/(d0||1),uz=(tz-p.pos.z)/(d0||1);let best=null;
      for(const s of (p.agSide?[p.agSide,-p.agSide]:[1,-1])){const px=-uz*s,pz=ux*s;let free=0;for(const k of [0.8,1.6,2.6])if(agFree(p.pos.x+px*k,p.pos.z+pz*k,0.35))free++;
        if(free>=2&&(!best||free>best.free))best={s,free,px,pz};}
      p.agTries=(p.agTries||0)+1;
      if(best&&p.agTries<=4){p.agSide=best.s;p.agDetour={t:AG.detourT,x:p.pos.x+best.px*3+ux*1.2,z:p.pos.z+best.pz*3+uz*1.2};p.agBlock=0;}
      else{p.agIdle=AG.idleT;p.agTries=0;p.agBlock=0;p.agDetour=null;}}
    if(d0<1.5||moved>want*0.8&&!p.agDetour)p.agTries=Math.max(0,(p.agTries||0)-dt*0.5);
    return r;};
}
// quem está preso para de "caminhar" no lugar: a animação de andar só toca se ele estiver mesmo andando
{const ap0=animPerson;animPerson=function(p,dt,o){if(p&&p.agStuck>0&&o&&o.speed>0)o=Object.assign({},o,{speed:0,run:false});return ap0.call(this,p,dt,o);};}
