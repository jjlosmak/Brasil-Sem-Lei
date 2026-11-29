'use strict';
// ===================== BANDIDOS: NOCAUTE, SUMIR, PRISÃO E PRIORIDADE DA POLÍCIA =====================
// Tiro ou soco num bandido (segurança armado ou capanga) = nocaute: ele cai, larga a arma e para de atacar.
// Se ninguém vier buscar, some depois de um tempo. Se a polícia estiver por perto, os policiais cuidam
// primeiro dos bandidos (neutralizam quem ainda atira, algemam quem está no chão e levam) e só então vêm atrás do Lucas.
const BANDIT={koLife:35,arrestTime:2.6,radius:34};
const isBandit=p=>p&&(p.role==='guard'||p.role==='thug')&&peds.includes(p);
const banditOutside=p=>isBandit(p)&&!p.interior&&!p.arrested&&!p.gone;
function koBandit(p){if(p.ko)return;p.ko=true;p.koAt=T;p.neutral=true;p.alert=false;p.down=1e9;if(p.gun)p.gun.visible=false;
  if(p.hand)p.hand.children.forEach(c=>{if(!c.userData.rigHand&&c.type==='Group')c.visible=false;});say(p,mpick(['Ai...','Para! Para!','Tá bom, tá bom...','💫']),2);}

// ---------- vida: bandido aguenta 2 a 5 tiros, policial 3; cabeça vale 2,5x ----------
const PED_HP={thug:70,guard:90,boss:160,cop:100};
function pedTakeHit(p,dmg,dx,dz){const role=p.role;if(!(role==='guard'||role==='thug'||role==='cop'))return true;// civis caem como antes
  if(p.down>0)return true;if(p.hpPool==null)p.hpPool=p.boss?PED_HP.boss:PED_HP[role];p.hpPool-=dmg;
  if(p.hpPool<=0){if(role==='cop')koCop(p);return true;}
  // ainda de pé: tranco, grito e fica esperto
  p.pos.x+=dx*0.18;p.pos.z+=dz*0.18;p.flinch=0.25;if(role!=='cop')p.alert=true;else{p.cop.provoked=T+25;}
  if(!p.hitSaid||T-p.hitSaid>1.2){p.hitSaid=T;say(p,mpick(['Ai!','Argh!','Desgraçado!','Tô ferido!']),1.2);}
  if(typeof spawnFx==='function')spawnFx('dust',p.pos.x,1.2,p.pos.z,dx*0.6,0.6,dz*0.6,0.4,0.15,0.08,3);return false;}
function koCop(p){p.neutral=true;p.ko=true;p.koAt=T;p.copKO=true;if(p.gun)p.gun.visible=false;if(p.cop)p.cop.state='down';say(p,mpick(['Policial ferido!','Ai... reforço...','💫']),2);}
// legítima defesa: com bandido armado/atacando perto, atirar não vira crime de "disparos na cidade"
function selfDefense(){for(const p of peds){if((p.role==='guard'||p.role==='thug')&&!p.neutral&&p.alert&&p.down<=0&&Math.hypot(p.pos.x-player.pos.x,p.pos.z-player.pos.z)<35)return true;}return false;}
// ---------- policial a pé: bandidos primeiro ----------
function copBandit(p){if(!p.cop||p.down>0||p.cop.map!==curMap||indoor)return null;
  if(p.bTarget&&banditOutside(p.bTarget))return p.bTarget;p.bTarget=null;
  let best=null,bd=BANDIT.radius;for(const b of peds){if(!banditOutside(b))continue;if(b.neutral&&!(b.ko&&T-b.koAt<90))continue;if(!b.neutral&&!b.alert&&wanted===0&&T>policeAlertUntil)continue;if(b.claim&&b.claim!==p&&peds.includes(b.claim)&&b.neutral)continue;
    const d=Math.hypot(b.pos.x-p.pos.x,b.pos.z-p.pos.z);if(d<bd){bd=d;best=b;}}
  if(best){p.bTarget=best;if(best.neutral)best.claim=p;}return best;}
function copVsBandit(p,b,dt,near){const c=p.cop,dx=b.pos.x-p.pos.x,dz=b.pos.z-p.pos.z,d=Math.hypot(dx,dz)||0.01;let sp=0,pose='none',run=false;
  c.state='pursue';p.state='walk';p.task=null;c.sayT-=dt;p.recoil=Math.max(0,(p.recoil||0)-dt*6);
  p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*8);
  if(!b.neutral){// ainda armado: polícia atira nele
    p.gun.visible=true;pose='pistol';if(c.sayT<=0){say(p,mpick(['Polícia! Larga a arma!','Larga! Larga!','Mãos pra cima, vagabundo!']));c.sayT=3;}
    if(d>13){sp=4.6;run=true;}else{p.bShootT=(p.bShootT||0.6)-dt;if(p.bShootT<=0){p.bShootT=1.0+Math.random()*0.6;p.recoil=1;p.hand.getWorldPosition(V1);V2.set(b.pos.x,1.2,b.pos.z);
      const hit=Math.random()<0.45;if(!hit){V2.x+=(Math.random()-0.5)*2;V2.z+=(Math.random()-0.5)*2;}tracer(V1,V2,0xffe0a0);gunSound(0.12);
      if(hit){knockPed(b,dx/d*3,dz/d*3,2,false);koBandit(b);}}}}
  else{// no chão: algema e leva
    p.gun.visible=false;if(d>1.15){sp=d>6?4.4:2.2;run=d>6;}
    else{b.cuffT=(b.cuffT||0)+dt;if(!b.cuffSaid){b.cuffSaid=true;say(p,mpick(['Tá preso!','Perdeu, perdeu.','Algemado. Vai pra viatura.']));}
      if(b.cuffT>BANDIT.arrestTime){arrestBandit(b);p.bTarget=null;}}}
  if(sp>0){const k=Math.min(d,sp*dt);p.pos.x+=dx/d*k;p.pos.z+=dz/d*k;if(typeof pushOut==='function')pushOut(p,0.3);}
  p.pos.y=groundY(p.pos.x,p.pos.z);if(near)animPerson(p,dt,{speed:sp,run,pose,recoil:p.recoil});return true;}
function arrestBandit(b){b.arrested=true;b.role='preso';b.down=0;b.getup=0;b.group.rotation.x=0;b.state='static';b.home={x:b.pos.x,z:b.pos.z,face:b.group.rotation.y};b.hold=true;
  say(b,mpick(['Eu não fiz nada!','Chama meu advogado!','...']),2.5);showMsg('🚔 A polícia prendeu um bandido');
  setTimeout(()=>{if(peds.includes(b)){smokePuff(b.pos.x,1,b.pos.z,0.5);removePed(b);}},3200);}
// bandido preso: braços para trás, de pé
function poseArrested(){for(const b of peds){if(!b.arrested||!b.group.visible)continue;b.group.rotation.x=0;b.pos.y=groundY(b.pos.x,b.pos.z);b.group.position.copy(b.pos);
  if(b.armL){b.armL.rotation.x=0.5;b.armL.rotation.z=0.25;}if(b.armR){b.armR.rotation.x=0.5;b.armR.rotation.z=-0.25;}if(b.elbowL)b.elbowL.rotation.x=0.9;if(b.elbowR)b.elbowR.rotation.x=0.9;if(b.head)b.head.rotation.x=0.3;}}
// ---------- viatura chegando: para perto dos bandidos e a dupla desce ----------
function carsVsBandits(){for(const v of vehicles){if(!v.police||!v.driver||v.dead||v===player.car||v.dismountT>0||v.crewOut)continue;if(v.mode!=='chase'&&v.mode!=='civ')continue;
  if(v.mode==='civ'&&wanted===0&&T>policeAlertUntil)continue;
  for(const b of peds){if(!banditOutside(b))continue;if(Math.hypot(b.pos.x-v.pos.x,b.pos.z-v.pos.z)<24){if(typeof policeCarShot==='function')policeCarShot(v);else dismountPolice(v);break;}}}}
// ---------- nocauteado some depois de um tempo, se a polícia não vier ----------
function koCleanup(){for(const b of peds.slice()){if(!(isBandit(b)||b.copKO)||!b.ko||b.arrested||b.gone)continue;if(b.copKO){if(T-b.koAt>40&&focusDist(b.pos.x,b.pos.z)>25){b.gone=true;smokePuff(b.pos.x,0.6,b.pos.z,0.4);removePed(b);}continue;}
  const copsNear=T-b.koAt<90&&peds.some(c=>c.role==='cop'&&c.down<=0&&Math.hypot(c.pos.x-b.pos.x,c.pos.z-b.pos.z)<60);if(copsNear&&!b.interior)continue;
  if(T-b.koAt>BANDIT.koLife&&(b.interior?indoor!==b.interior:focusDist(b.pos.x,b.pos.z)>8)){b.gone=true;smokePuff(b.pos.x,0.6,b.pos.z,0.4);removePed(b);}}}
addEventListener('DOMContentLoaded',()=>{
  const kp=knockPed;knockPed=function(p){const r=kp.apply(this,arguments);if(p&&(p.role==='guard'||p.role==='thug'))koBandit(p);if(p&&p.copKO){p.down=1e9;p.neutral=true;}return r;};
  const uc=updateCop;updateCop=function(p,dt,near){const b=copBandit(p);if(b)return copVsBandit(p,b,dt,near);return uc.apply(this,arguments);};
  const up=updatePhone;updatePhone=function(dt){carsVsBandits();koCleanup();poseArrested();return up.apply(this,arguments);};
});
