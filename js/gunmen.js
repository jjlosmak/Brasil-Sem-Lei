'use strict';
// =====================================================================================
//  CAPANGAS ARMADOS (missões "hunters": os carros do Ferraz, rivais, jagunços…)
//  O carro chega perto do Lucas a pé, freia e a dupla desce armada. Cada capanga
//  procura uma cobertura de verdade (lado da cabine de um carro, poste, contêiner,
//  quina de prédio — testada com o mesmo traçado das balas), agacha, sai para
//  atirar (por cima do capô ou pela lateral), volta a se esconder e troca de lugar
//  quando é flanqueado. Se o Lucas foge de carro, eles correm de volta e retomam a
//  perseguição. Todo tiro deles passa por enemyShot(): parede segura bala.
// =====================================================================================
const GM={exitDist:22,remountDist:28,coverRange:15};
const GM_LINES={out:['Desce, desce!','É ele! Passa fogo!','Cerca ele!','Agora você não escapa!'],
  cover:['Me cobre!','Tá ali atrás!','Vai pela direita!','Segura ele aí!','Recarregando!'],
  hit:['Tô ferido!','Ai! Desgraçado!','Me acertou!'],
  back:['Ele tá fugindo! Pro carro!','Volta, volta! Pro carro!','Corre pro carro!'],
  flank:['Ele tá me vendo! Muda de lugar!','Tô exposto!']};
function gmLook(){return{skin:mpick(SKIN_TONES),shirt:mpick([0x1e1e1e,0x2b2b30,0x3a2a22,0x1d2a3a,0x5a1a1a,0xf1f1f1]),pants:mpick([0x1e1e1e,0x2c3e50,0x3a3a3a,0x3a5a8c]),
  shoes:mpick([0x1a1a1a,0xf0f0f0]),hair:mpick(HAIRS),hairStyle:mpick(['careca','curto','curto','moicano']),hat:Math.random()<0.45?mpick(['bone','gorro']):null,
  hatColor:mpick([0x111111,0xc0392b,0xf0f0f0]),beard:Math.random()<0.45?'cav':null,shirtPat:mpick(['liso','liso','listras'])};}
const gunmen=()=>peds.filter(p=>p.gm);
// ---------- descer do carro ----------
function spawnGunman(v,side,wi){const {lx,lz}=carSides(v),w=(carShape(v)[0].hx||0.95)+0.75,x=v.pos.x+lx*w*side,z=v.pos.z+lz*w*side;
  const p=spawnPed(x,z,{role:'guard',home:{x,z,face:v.heading},look:gmLook()});
  p.interior=null;p.alert=true;p.neutral=false;p.recoil=0;p.act=0;p.atkT=0;p.shootT=9;p.crouchAmt=0;
  const gun=makeWeaponModel(wi);p.hand.add(gun);p.gun=gun;
  p.gm={car:v,side,wi,state:'exit',t:0.35+Math.random()*0.35,cover:null,seekT:0,hideT:0,aimT:0,burst:0,shotT:0,supp:0,sayT:1+Math.random(),
    lastSeen:T,shots:0,checkT:0,route:null,wasHit:0,moveT:0};
  p.group.rotation.y=Math.atan2(-lx*side,-lz*side);pushOut(p,0.35);return p;}
function gangDismount(v){const g=v.gang||(v.gang={});if(g.crew)return g.crew;v.driver=false;v.mode='parked';v.speed=0;g.braking=false;
  const smg=(v.maxHp||100)>=110;g.crew=[spawnGunman(v,1,3),spawnGunman(v,-1,smg&&Math.random()<0.7?5:3)];g.outT=T;g.recall=false;g.fleeT=0;
  setTimeout(()=>{const p=g.crew&&g.crew[0];if(p&&peds.includes(p)&&!p.neutral)say(p,mpick(GM_LINES.out),2);},350);return g.crew;}
function gangRemount(v){const g=v.gang;if(!g||!g.crew)return;g.crew.forEach(p=>{if(peds.includes(p)&&!p.neutral)removePed(p);});
  g.crew=null;g.recall=false;g.cool=T+7;v.driver=true;v.mode='hunt';}
// unidade ainda conta para a missão: carro rodando com gente dentro, ou alguém da dupla ainda de pé
function huntUnitAlive(v){const c=v.gang&&v.gang.crew;if(c)return c.some(p=>peds.includes(p)&&!p.neutral);return !v.dead&&v.burn<=0;}
function huntUnitPos(v){const c=v.gang&&v.gang.crew;if(c){const p=c.find(q=>peds.includes(q)&&!q.neutral);if(p)return p.pos;}return v.pos;}
function gangRelease(v){const c=v.gang&&v.gang.crew;if(c)c.forEach(p=>{if(peds.includes(p)&&!p.ko)removePed(p);});if(v.gang)v.gang.crew=null;}
// ---------- carros dos capangas ----------
function updateGangCars(dt){const f=worldFocus();
  for(const v of vehicles){if(v.mode!=='hunt'&&!(v.gang&&(v.gang.crew||v.gang.braking)))continue;if(v===player.car)continue;const g=v.gang||(v.gang={});
    if(g.braking){if(v.dead||v.burn>0){g.braking=false;continue;}if(Math.abs(v.speed)<2.5||T>g.brakeUntil)gangDismount(v);continue;}
    if(g.crew){const alive=g.crew.filter(p=>peds.includes(p)&&!p.neutral&&p.down<=0);if(!alive.length||v.dead||v.burn>0)continue;
      let pd=1e9;for(const p of alive)pd=Math.min(pd,Math.hypot(p.pos.x-f.x,p.pos.z-f.z));
      const fleeing=!!player.car&&(Math.abs(player.car.speed)>8||pd>GM.remountDist);g.fleeT=fleeing?(g.fleeT||0)+dt:0;
      if(!g.recall&&g.fleeT>1.6){g.recall=true;alive.forEach(p=>{p.gm.state='return';p.gm.route=null;});say(alive[0],mpick(GM_LINES.back),2);}
      else if(g.recall&&!player.car&&pd<16){g.recall=false;alive.forEach(p=>{if(p.gm.state==='return'){p.gm.state='seek';p.gm.cover=null;}});}
      if(g.recall&&alive.every(p=>p.gm.state==='boarded'))gangRemount(v);continue;}
    if(v.mode!=='hunt'||!v.driver||v.dead||v.burn>0||T<(g.cool||0)||indoor||player.hp<=0)continue;
    const d=Math.hypot(v.pos.x-f.x,v.pos.z-f.z);
    const onFoot=!player.car&&d<GM.exitDist,stopped=player.car&&Math.abs(player.car.speed)<1.5&&d<12;
    if(onFoot||stopped){v.mode='parked';g.braking=true;g.brakeUntil=T+1.4;}}}
// ---------- geometria auxiliar ----------
const _gA=new THREE.Vector3(),_gB=new THREE.Vector3();
function gmTarget(){return player.car?{x:player.car.pos.x,y:0,z:player.car.pos.z}:player.pos;}
function segAABB(ax,az,bx,bz,b,pad){let t0=0,t1=1;const dx=bx-ax,dz=bz-az;
  for(const [o,d,lo,hi] of[[ax,dx,b.minX-pad,b.maxX+pad],[az,dz,b.minZ-pad,b.maxZ+pad]]){if(Math.abs(d)<1e-9){if(o<lo||o>hi)return false;continue;}
    let u0=(lo-o)/d,u1=(hi-o)/d;if(u0>u1){const t=u0;u0=u1;u1=t;}t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1)return false;}return true;}
// caixa 2D de um carro (para desviar e não atravessar a lataria)
function carFoot(v,pad){const sh=carShape(v)[0];return{c:Math.cos(v.heading),s:Math.sin(v.heading),cx:v.pos.x+sh.x*Math.cos(v.heading)+sh.z*Math.sin(v.heading),cz:v.pos.z-sh.x*Math.sin(v.heading)+sh.z*Math.cos(v.heading),hx:sh.hx+pad,hz:sh.hz+pad};}
function toLocal(F,x,z){const ox=x-F.cx,oz=z-F.cz;return{x:ox*F.c-oz*F.s,z:ox*F.s+oz*F.c};}
function toWorld(F,lx,lz){return{x:F.cx+lx*F.c+lz*F.s,z:F.cz-lx*F.s+lz*F.c};}
function segCar(F,ax,az,bx,bz){const a=toLocal(F,ax,az),b=toLocal(F,bx,bz);return segAABB(a.x,a.z,b.x,b.z,{minX:-F.hx,maxX:F.hx,minZ:-F.hz,maxZ:F.hz},0);}
function pathClear(ax,az,bx,bz){for(const b of colliders){if(Math.max(ax,bx)<b.minX-0.4||Math.min(ax,bx)>b.maxX+0.4||Math.max(az,bz)<b.minZ-0.4||Math.min(az,bz)>b.maxZ+0.4)continue;
    if(ax>b.minX-0.3&&ax<b.maxX+0.3&&az>b.minZ-0.3&&az<b.maxZ+0.3)continue;if(segAABB(ax,az,bx,bz,b,0.28))return false;}return true;}
function insideSomething(x,z){for(const b of colliders){if(x>b.minX-0.32&&x<b.maxX+0.32&&z>b.minZ-0.32&&z<b.maxZ+0.32)return true;}
  for(const v of vehicles){if(v===player.car||!v.parts||Math.abs(v.pos.x-x)>7||Math.abs(v.pos.z-z)>7)continue;const F=carFoot(v,0.3),l=toLocal(F,x,z);if(Math.abs(l.x)<F.hx&&Math.abs(l.z)<F.hz)return true;}return false;}
// passo intermediário para contornar um carro no caminho
function gmDetour(p,tx,tz){for(const v of vehicles){if(v===player.car||!v.parts||v.parts.moto||Math.abs(v.pos.x-p.pos.x)>9||Math.abs(v.pos.z-p.pos.z)>9)continue;
    const F=carFoot(v,0.45);if(!segCar(F,p.pos.x,p.pos.z,tx,tz))continue;let best=null,bd=1e9;
    for(const [sx,sz] of[[1,1],[1,-1],[-1,1],[-1,-1]]){const c=toWorld(F,sx*(F.hx+0.35),sz*(F.hz+0.35));const d=Math.hypot(c.x-p.pos.x,c.z-p.pos.z)+Math.hypot(tx-c.x,tz-c.z)+(segCar(F,p.pos.x,p.pos.z,c.x,c.z)?50:0);if(d<bd){bd=d;best=c;}}
    if(best&&Math.hypot(best.x-p.pos.x,best.z-p.pos.z)>0.3)return best;}return null;}
function pushOutCars(p){for(const v of vehicles){if(v===player.car||!v.parts||v.parts.moto||Math.abs(v.pos.x-p.pos.x)>6||Math.abs(v.pos.z-p.pos.z)>6)continue;const F=carFoot(v,0.3),l=toLocal(F,p.pos.x,p.pos.z);
    if(Math.abs(l.x)<F.hx&&Math.abs(l.z)<F.hz){const px=F.hx-Math.abs(l.x),pz=F.hz-Math.abs(l.z);if(px<pz)l.x=Math.sign(l.x||1)*F.hx;else l.z=Math.sign(l.z||1)*F.hz;const w=toWorld(F,l.x,l.z);p.pos.x=w.x;p.pos.z=w.z;}}}
function gmMove(p,tx,tz,sp,dt){const g=p.gm;// escolhe uma quina para contornar o carro e mantém até chegar nela
  if(g&&g.via&&(Math.hypot(g.via.x-p.pos.x,g.via.z-p.pos.z)<0.3||Math.hypot(g.via.tx-tx,g.via.tz-tz)>0.5))g.via=null;
  if(g&&!g.via){const d0=gmDetour(p,tx,tz);if(d0)g.via={x:d0.x,z:d0.z,tx,tz};}
  const det=g?g.via:gmDetour(p,tx,tz),gx=det?det.x:tx,gz=det?det.z:tz;const dx=gx-p.pos.x,dz=gz-p.pos.z,d=Math.hypot(dx,dz);
  if(d>0.02){const s=Math.min(d,sp*dt);p.pos.x+=dx/d*s;p.pos.z+=dz/d*s;p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*9);}
  pushOut(p,0.3);pushOutCars(p);return Math.hypot(tx-p.pos.x,tz-p.pos.z);}
function gmFace(p,x,z,dt){p.group.rotation.y+=wrapAng(Math.atan2(-(x-p.pos.x),-(z-p.pos.z))-p.group.rotation.y)*Math.min(1,dt*10);}
// visão do Lucas até um ponto do capanga (cabeça agachada ~1.15, peito em pé ~1.35)
// três raios (centro e ombros): poste fino não esconde ninguém
function seenFromPlayer(x,z,h){const f=gmTarget(),gy=groundY(x,z),ax=x-f.x,az=z-f.z,al=Math.hypot(ax,az)||1,nx=-az/al*0.3,nz=ax/al*0.3;_gA.set(f.x,(player.car?0.9:f.y)+1.45,f.z);
  for(const o of[0,1,-1]){_gB.set(x+nx*o,gy+h-(o?0.12:0),z+nz*o);if(!bulletBlocked(_gA,_gB,{}))return true;}return false;}
function canShootFrom(x,z){const f=gmTarget(),gy=groundY(x,z);_gA.set(x,gy+1.45,z);_gB.set(f.x,(player.car?0.9:f.y)+1.2,f.z);return !bulletBlocked(_gA,_gB,{skipNear:0.3});}
// ---------- escolha de cobertura ----------
function coverCandidates(p,f){const out=[],R=GM.coverRange,px=p.pos.x,pz=p.pos.z;
  const add=(x,z,src)=>{const dp=Math.hypot(x-px,z-pz),df=Math.hypot(x-f.x,z-f.z);if(dp>R||df<4.5||df>34)return;out.push({x,z,dp,df,src,pre:dp+Math.abs(df-12)*0.35});};
  for(const v of vehicles){if(v===player.car||!v.parts||v.parts.moto||Math.hypot(v.pos.x-px,v.pos.z-pz)>R+4)continue;
    if(v.driver&&v.mode!=='parked'&&!v.dead||v.driver&&Math.abs(v.speed)>0.6)continue;// carro andando não é cobertura
    const F=carFoot(v,0.62);
    for(const s of[-1,1]){for(const zz of[-0.55,-0.2,0.2,0.55]){const w=toWorld(F,s*F.hx,zz*F.hz);add(w.x,w.z,v);}const e=toWorld(F,0,s*F.hz);add(e.x,e.z,v);}}
  coverIndex();for(const b of COVER.boxes){if(Math.abs(b.x-px)>R+3||Math.abs(b.z-pz)>R+3)continue;if(b.y1-b.y0<0.9&&b.y1<1.2)continue;if(Math.max(b.hx,b.hz)<0.35)continue;// poste/placa: fino demais para esconder um corpo
    const fwd=b.hz>b.hx;for(const [lx,lz] of[[b.hx+0.55,0],[-(b.hx+0.55),0],[0,b.hz+0.55],[0,-(b.hz+0.55)]]){add(b.x+lx*b.c+lz*b.s,b.z-lx*b.s+lz*b.c,b);}}
  for(const b of colliders){if(b.maxX<px-R||b.minX>px+R||b.maxZ<pz-R||b.minZ>pz+R)continue;const w=b.maxX-b.minX,dd=b.maxZ-b.minZ;if(Math.max(w,dd)<0.9)continue;
    for(const [x,z] of[[b.minX-0.55,b.minZ-0.55],[b.maxX+0.55,b.minZ-0.55],[b.minX-0.55,b.maxZ+0.55],[b.maxX+0.55,b.maxZ+0.55]])add(x,z,b);
    // ao longo das faces compridas, o ponto mais perto do capanga
    add(clamp(px,b.minX,b.maxX),b.minZ-0.55,b);add(clamp(px,b.minX,b.maxX),b.maxZ+0.55,b);add(b.minX-0.55,clamp(pz,b.minZ,b.maxZ),b);add(b.maxX+0.55,clamp(pz,b.minZ,b.maxZ),b);}
  out.sort((a,b)=>a.pre-b.pre);return out.slice(0,34);}
function findCover(p){const f=gmTarget();let best=null,bs=1e9;const taken=gunmen().filter(o=>o!==p&&o.gm.cover).map(o=>o.gm.cover);
  for(const c of coverCandidates(p,f)){if(c.pre+0>bs)break;if(taken.some(t=>Math.hypot(t.x-c.x,t.z-c.z)<0.95))continue;if(insideSomething(c.x,c.z))continue;
    if(seenFromPlayer(c.x,c.z,1.15)||seenFromPlayer(c.x,c.z,0.6))continue;// agachado tem que ficar escondido
    let peek=null,low=false;if(canShootFrom(c.x,c.z)){peek={x:c.x,z:c.z};low=true;}
    else{const ax=f.x-c.x,az=f.z-c.z,al=Math.hypot(ax,az)||1,nx=-az/al,nz=ax/al;// sai de lado (quina, ponta do capô)
      for(const o of[1.1,-1.1,1.6,-1.6]){const x=c.x+nx*o,z=c.z+nz*o;if(!insideSomething(x,z)&&pathClear(c.x,c.z,x,z)&&canShootFrom(x,z)){peek={x,z};break;}}}
    if(!pathClear(p.pos.x,p.pos.z,c.x,c.z))continue;
    const crouch=seenFromPlayer(c.x,c.z,1.75);// de pé a cabeça aparece por cima: agacha
    const sc=c.pre+(peek?0:9)+(low?0:0.6);if(sc<bs){bs=sc;const car=c.src&&c.src.parts?c.src:null;best={x:c.x,z:c.z,peek,low,crouch,src:c.src,car,cx:car?car.pos.x:0,cz:car?car.pos.z:0};}}
  return best;}
// ---------- tiro ----------
function gmShoot(p){const g=p.gm,f=gmTarget(),d=Math.hypot(f.x-p.pos.x,f.z-p.pos.z);
  (p.gun.userData.tip||p.hand).getWorldPosition(_gA);const smg=g.wi===5,moving=!player.car&&Math.hypot(player.vel.x,player.vel.z)>4.5;
  let ch=(smg?0.17:0.27)*clamp(1.25-d/28,0.35,1.15)*(moving?0.6:1)*(player.car?0.8:1)*(g.burstFirst?0.75:1);g.burstFirst=false;
  enemyShot(_gA.clone(),{chance:ch,dmg:smg?4:6,col:0xffc070,vol:(smg?0.11:0.14)*clamp(1-focusDist(p.pos.x,p.pos.z)/45,0.25,1),skipNear:0.35});
  p.recoil=1;g.shots++;}
// ---------- cérebro ----------
function updateGunman(p,dt,near){const g=p.gm;if(g.state==='boarded'){p.inside=true;p.group.visible=false;return;}
  const f=gmTarget(),dx=f.x-p.pos.x,dz=f.z-p.pos.z,d=Math.hypot(dx,dz)||0.01;g.t-=dt;g.sayT-=dt;p.recoil=Math.max(0,p.recoil-dt*6);
  const active=!indoor&&player.hp>0&&player.down<=0&&uiMode!=='cutscene'&&knockT<=0;let sp=0,run=false,crouch=0,aimed=true;
  const pose=g.wi===5?'smg':'pistol';
  // levou tiro: grita e volta para trás da cobertura (ou procura outra)
  if(p.flinch>0){p.flinch-=dt;if(g.wasHit<T-0.5){g.wasHit=T;if(g.sayT<=0){say(p,mpick(GM_LINES.hit),1.4);g.sayT=2.5;}
    if(g.state==='aim'||g.state==='fire'||g.state==='peekGo'){g.state='back';}else if(g.state==='hide'&&g.cover&&seenFromPlayer(g.cover.x,g.cover.z,1.15)){g.state='seek';g.cover=null;}}}
  if(!active&&g.state!=='return'){if(g.cover&&Math.hypot(g.cover.x-p.pos.x,g.cover.z-p.pos.z)<0.6)crouch=g.cover.crouch?1:0;gmFace(p,f.x,f.z,dt*0.4);}
  else switch(g.state){
    case 'exit':{const v=g.car,{lx,lz}=carSides(v);sp=1.8;p.pos.x+=lx*g.side*sp*dt;p.pos.z+=lz*g.side*sp*dt;pushOut(p,0.3);aimed=false;if(g.t<=0){g.state='seek';g.cover=null;}break;}
    case 'seek':{if(!g.cover||T>g.seekT){const c=findCover(p);g.seekT=T+1.2;if(c){g.cover=c;}else if(!g.cover){g.state='exposed';g.t=1.4+Math.random();break;}}
      const dd=gmMove(p,g.cover.x,g.cover.z,4.6,dt);sp=4.6;run=true;aimed=false;
      if(dd<0.15){g.state='hide';g.hideT=0.5+Math.random()*0.7;g.checkT=1.2;if(g.sayT<=0&&Math.random()<0.4){say(p,mpick(GM_LINES.cover),1.6);g.sayT=4;}}
      else{// empacou no caminho: desiste dessa cobertura
        g.moveT=(g.lastDD!=null&&dd>g.lastDD-0.01)?g.moveT+dt:0;if(g.moveT>1.4){g.moveT=0;g.cover=null;g.state='exposed';g.t=0.8;}}g.lastDD=dd;break;}
    case 'hide':{crouch=g.cover.crouch?1:0;gmFace(p,f.x,f.z,dt);g.hideT-=dt*(T<g.supp?0.25:1);g.checkT-=dt;
      const off=Math.hypot(g.cover.x-p.pos.x,g.cover.z-p.pos.z);if(off>0.12){gmMove(p,g.cover.x,g.cover.z,off>0.6?2.6:1.2,dt);sp=off>0.6?2.6:0.8;if(off>0.6)crouch=0;}
      const cv=g.cover.car;if(cv&&(!vehicles.includes(cv)||Math.hypot(cv.pos.x-g.cover.cx,cv.pos.z-g.cover.cz)>0.6)){g.state='seek';g.cover=null;g.seekT=0;break;}// o carro saiu do lugar
      if(g.checkT<=0){g.checkT=0.5;if(seenFromPlayer(p.pos.x,p.pos.z,crouch?1.15:1.75)){g.state='seek';g.cover=null;g.seekT=0;if(g.sayT<=0){say(p,mpick(GM_LINES.flank),1.6);g.sayT=3;}break;}}
      if(d<3.2){g.state='exposed';g.t=1.2;break;}
      if(g.hideT<=0){if(g.cover.peek){g.state='peekGo';}else{g.state='seek';g.cover=null;g.seekT=0;}}break;}
    case 'peekGo':{const pk=g.cover.peek,dd=gmMove(p,pk.x,pk.z,2.8,dt);sp=dd>0.2?2.8:0;if(dd<0.25){g.state='aim';g.aimT=0.28+Math.random()*0.25;g.burst=g.wi===5?3+Math.floor(Math.random()*3):1+Math.floor(Math.random()*2);g.burstFirst=true;}break;}
    case 'aim':{gmFace(p,f.x,f.z,dt*1.5);g.aimT-=dt;if(canShootFrom(p.pos.x,p.pos.z))g.lastSeen=T;if(g.aimT<=0){g.state='fire';g.shotT=0;}break;}
    case 'fire':{gmFace(p,f.x,f.z,dt*1.5);g.shotT-=dt;if(g.shotT<=0&&g.burst>0){if(canShootFrom(p.pos.x,p.pos.z))g.lastSeen=T;gmShoot(p);g.burst--;g.shotT=g.wi===5?0.11:0.34;}
      if(g.burst<=0&&g.shotT<=0){g.state='back';}
      if(T-g.lastSeen>4){g.state='seek';g.cover=null;g.seekT=0;}// perdeu o Lucas de vista: muda de posição
      break;}
    case 'back':{const dd=gmMove(p,g.cover.x,g.cover.z,3.2,dt);sp=dd>0.2?3.2:0;if(dd<0.15){g.state='hide';g.hideT=(1.1+Math.random()*1.7)*(T<g.supp?1.6:1);g.checkT=0.4;}break;}
    case 'exposed':{// sem cobertura: atira em pé e se afasta de lado, tentando achar onde se esconder
      gmFace(p,f.x,f.z,dt);g.t-=dt;g.shotT-=dt;
      if(d<5){const ax=-dx/d,az=-dz/d;gmMove(p,p.pos.x+ax,p.pos.z+az,2.4,dt);sp=2.4;gmFace(p,f.x,f.z,dt*2);}
      if(g.shotT<=0){g.shotT=g.wi===5?0.13:0.5+Math.random()*0.4;if(canShootFrom(p.pos.x,p.pos.z)){g.lastSeen=T;gmShoot(p);}}
      if(g.t<=0){const c=findCover(p);g.t=1.5+Math.random();if(c){g.cover=c;g.state='seek';g.seekT=T+1.2;}}break;}
    case 'return':{const v=g.car;if(!v||v.dead||v.burn>0||!vehicles.includes(v)){g.state='seek';g.cover=null;break;}
      const {lx,lz}=carSides(v),w=carShape(v)[0].hx+0.6,tx=v.pos.x+lx*w*g.side,tz=v.pos.z+lz*w*g.side;const dd=gmMove(p,tx,tz,4.8,dt);sp=4.8;run=true;aimed=false;
      if(dd<0.7){g.state='boarded';p.inside=true;p.group.visible=false;g.cover=null;}break;}
  }
  g.crouchV=lerp(g.crouchV||0,crouch,Math.min(1,dt*7));p.crouchAmt=g.crouchV;
  p.pos.y=groundY(p.pos.x,p.pos.z);
  if(near)animPerson(p,dt,{speed:sp,run,pose:aimed?pose:'none',recoil:p.recoil,crouch:p.crouchAmt});}
// ---------- tiro do Lucas assusta: quem está na linha de fogo se abaixa ----------
function suppressGunmen(o,dir){for(const p of gunmen()){if(p.neutral||p.down>0)continue;_gA.set(p.pos.x-o.x,p.pos.y+1.1-o.y,p.pos.z-o.z);const t=_gA.dot(dir);if(t<0||t>80)continue;
    const off=Math.sqrt(Math.max(0,_gA.lengthSq()-t*t));if(off<2.3){const g=p.gm;g.supp=T+1.3;if((g.state==='aim'||g.state==='fire')&&Math.random()<0.45)g.state='back';}}}
addEventListener('DOMContentLoaded',()=>{
  const uh=updateHostile;updateHostile=function(p,dt,near){if(p.gm)return updateGunman(p,dt,near);return uh.apply(this,arguments);};
  const fr=fireRay;fireRay=function(o,dir){const r=fr.apply(this,arguments);suppressGunmen(o,dir);return r;};
  const uv=updateVehicles;updateVehicles=function(dt){updateGangCars(dt);return uv.apply(this,arguments);};
  // derrubado: não fica agachado no chão
  const kp=knockPed;knockPed=function(p){const r=kp.apply(this,arguments);if(p&&p.gm){p.crouchAmt=0;p.gm.state='down';}return r;};
});
