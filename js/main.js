'use strict';
// ===================== JOGO PRINCIPAL: jogador, câmera, controles, HUD, loop =====================
const player=Object.assign(makePerson(Object.assign({},LOOK_DEFAULT)),{vel:new THREE.Vector3(),onGround:true,car:null,down:0,getup:0,act:0,actDur:0.3,hitPending:0,
  hp:100,lastHit:-99,weapon:0,owned:WEAPONS.map((w,i)=>i===0),ammo:WEAPONS.map(()=>0),clip:WEAPONS.map(()=>0),skin:WEAPONS.map(()=>0),variant:WEAPONS.map(()=>0),propAim:0,paintPending:false,ownedSkins:WEAPONS.map(()=>[0]),
  fireCD:0,recoil:0,reload:0,faceT:0,flashT:0,moving:false,talking:false,gear:{vest:false,helmet:false,boots:false},gearOwned:{vest:false,helmet:false,boots:false},armor:0});
player.pos=player.group.position;scene.add(player.group);
const muzzleMat=new THREE.MeshBasicMaterial({color:0xffe080});
function makeHeldWeapon(i){
  const m=makeWeaponModel(i,player.variant[i]);
  player.hand.add(m);m.visible=false;
  if(WEAPONS[i].clipSize){
    const fl=new THREE.Mesh(G(.12,.19,.12),muzzleMat);
    fl.position.copy(m.userData.tip.position);fl.position.y-=.07;fl.visible=false;m.add(fl);
    m.userData.flash=fl;if(typeof ARMAS3D!=='undefined')porClarao(m);
  }
  applySkin(m,player.skin[i]||0);
  return m;
}
player.wModels=WEAPONS.map((w,i)=>i?makeHeldWeapon(i):null);
function setWeaponVariant(i,variant){
  if(!WEAPON_FORMS[i]?.[variant]||player.variant[i]===variant)return;
  player.variant[i]=variant;
  player.hand.remove(player.wModels[i]);
  player.wModels[i]=makeHeldWeapon(i);
  updateWeaponModels();
}

// Os alvos ficam no espaço do tronco. O cotovelo dobra para baixo e para fora.
const propDown=new THREE.Vector3(0,-1,0),propReach=new THREE.Vector3(),propBend=new THREE.Vector3();
const propJoint=new THREE.Vector3(),propEnd=new THREE.Vector3(),propRotation=new THREE.Quaternion();
const propRight=new THREE.Vector3(),propLeft=new THREE.Vector3(),propEuler=new THREE.Euler();
function posePropArm(arm,elbow,hand,target,rotation,side){
  const upperLength=-elbow.position.y,lowerLength=-hand.position.y;
  propReach.subVectors(target,arm.position);
  const length=clamp(propReach.length(),.02,upperLength+lowerLength-.002);
  propReach.normalize();
  const along=(length*length+upperLength*upperLength-lowerLength*lowerLength)/(2*length);
  propBend.set(side*.46,-1,.08).addScaledVector(propReach,-propBend.dot(propReach)).normalize();
  propJoint.copy(propReach).multiplyScalar(along).addScaledVector(propBend,Math.sqrt(upperLength*upperLength-along*along));
  arm.quaternion.setFromUnitVectors(propDown,propEnd.copy(propJoint).normalize());
  propRotation.copy(arm.quaternion).invert();
  propEnd.copy(propReach).multiplyScalar(length).sub(propJoint).normalize().applyQuaternion(propRotation);
  elbow.quaternion.setFromUnitVectors(propDown,propEnd);
  hand.quaternion.copy(elbow.quaternion).invert().multiply(propRotation).multiply(rotation);
}
const weaponPropRotation=new THREE.Quaternion(),paintOrigin=new THREE.Vector3(),paintForward=new THREE.Vector3();
function posePlayerProp(w,dt,active){
  player.propAim=lerp(player.propAim,active?1:0,1-Math.exp(-dt*14));
  const a=player.propAim;
  const pitch=Math.PI/2+lerp(-.64,-(camPitch-.12)*.9,a)-(w.spray?0:player.recoil*.19);
  weaponPropRotation.setFromEuler(propEuler.set(pitch,0,0));
  propRight.set(w.spray?.27:w.pose==='pistol'?.12:.095,lerp(.35,.56,a),lerp(-.19,-.25,a));
  miraRegata(w,a,propRight);
  posePropArm(player.armR,player.elbowR,player.hand,propRight,weaponPropRotation,1);
  if(w.clipSize){
    const form=weaponForm(player.weapon,player.variant[player.weapon]);
    propLeft.set(w.pose==='pistol'?-.105:-.17,w.pose==='pistol'?-.045:-Math.min(.235,form[1]*.52),.035);
    maoNaTelha(player.weapon,player.variant[player.weapon],propLeft);
    propLeft
      .applyQuaternion(weaponPropRotation).add(propRight);
    posePropArm(player.armL,player.elbowL,player.handL,propLeft,weaponPropRotation,-1);
  }
  if(w.spray&&player.paintPending){
    const model=player.wModels[player.weapon];
    model.userData.tip.getWorldPosition(paintOrigin);
    model.getWorldQuaternion(propRotation);
    paintForward.copy(propDown).applyQuaternion(propRotation).multiplyScalar(2.7);
    for(let i=0;i<5;i++)spawnFx('paintMist',paintOrigin.x,paintOrigin.y,paintOrigin.z,
      paintForward.x+(Math.random()-.5)*.9,paintForward.y+(Math.random()-.5)*.9,
      paintForward.z+(Math.random()-.5)*.9,.21+Math.random()*.1,.038,.115,0);
    player.paintPending=false;
  }
}
const focusPos=()=>player.car?player.car.pos:player.pos;
function focusDist(x,z){const f=focusPos();return Math.hypot(f.x-x,f.z-z);}
function spawnPoint(){if(curMap!=='porto'&&MAPS[curMap].respawn)return MAPS[curMap].respawn;const h=SHOPS_AT.house;return{x:h.x+1.2,z:h.z+2.5};}
function respawnHome(){leaveInteriorNow();const s=spawnPoint();player.pos.set(s.x,0.15,s.z);player.vel.set(0,0,0);player.down=0;player.getup=0;player.hp=100;
  player.group.rotation.set(0,-Math.PI/2,0);camYaw=-Math.PI/2;camPitch=0.18;camInit=false;}
function respawnService(type){
  if(demoMode){
    if(story===0){
      // M01 ainda não tem checkpoint: depois de morrer em Vila, reinicie
      // coerentemente na chegada de Porto, nunca no mapa da última tentativa.
      leaveInteriorNow();if(curMap!=='porto')setMap('porto');respawnHome();
      const p=MAPS.porto.rodov;player.pos.set(p.x,groundY(p.x,p.z),p.z);
      tod=17.6;ST.chapter=0;storyAutoT=0;gps.target=null;camInit=false;
      showMsg('Vamos recomeçar a chegada a Porto Dourado.');return;
    }
    respawnHome();showMsg('Você voltou a um local seguro.');return;
  }
  leaveInteriorNow();setMap('porto');respawnHome();const s=SHOPS_AT[type];
  player.pos.set(s.x,groundY(s.x,s.z),s.z);player.group.rotation.y=s.face+Math.PI;
  player.onGround=true;player.act=0;player.hitPending=0;player.reload=0;player.fireCD=0;
  mouseL=false;mouseR=false;aiming=false;policeAlertUntil=0;policeWarned=false;
  camYaw=player.group.rotation.y;camInit=false;knockT=2;
}
const cvs=renderer.domElement;
let uiClosedAt=0;
function requestLock(){uiClosedAt=performance.now();if(!started)return;try{const r=cvs.requestPointerLock&&cvs.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(e){}}

// ---------- carros ----------
function nearestCar(r){let best=null,bd=r;for(const v of vehicles){if(v===player.car||v.dead)continue;const d=Math.hypot(v.pos.x-player.pos.x,v.pos.z-player.pos.z);if(d<bd){bd=d;best=v;}}return best;}
function enterCar(v){if(v.isBoss){showMsg('Esse é o carro do Vulto — destrua!');return;}
  if(v.rideCar){if(ride&&ride.v===v&&ride.state==='waiting')boardRide();else showMsg('Esse carro é de um motorista de aplicativo.');return;}
  if(v.forSale){showMsg('Esse carro está à venda — chegue perto e aperte E para comprar.');return;}
  if(v.display){showMsg('Carro de exposição — fale com o vendedor para um test-drive.');return;}
  if(v.driver){const p=ejectDriver(v);say(p,mpick(['Ei! Meu carro!','Ladrão!!','Socorro, roubaram meu carro!']));crime(v.police?2:1,v.police?'Viatura roubada!':'Carro roubado!');}
  else if(v.police)crime(1,'Viatura roubada!');
  if(v.fleeing){v.fleeing=false;}v.mode='player';v.panic=0;v.target=null;player.car=v;camYaw=v.heading;camPitch=carCamInt?0.03:0.22;camInit=false;lastMouse=-10;player.group.visible=false;player.reload=0;mouseL=false;v.speed*=0.3;beep(300,0.05,'square',0.08);
  if(v.owned)showMsg('🚗 Seu carro'+(v.nitroMax?' — Shift = nitro':''));}
function exitCar(){const c=player.car;if(!c)return;if(c.mode==='player')c.mode='parked';player.car=null;player.group.visible=true;
  const lx=-Math.cos(c.heading),lz=Math.sin(c.heading);player.pos.set(c.pos.x+lx*2.1,groundY(c.pos.x,c.pos.z),c.pos.z+lz*2.1);
  player.vel.set(c.speed*-Math.sin(c.heading)*0.3,0,c.speed*-Math.cos(c.heading)*0.3);player.group.rotation.set(0,c.heading,0);player.prevYaw=c.heading;camYaw=c.heading;}
function interact(){if(!started||paused||uiMode)return;if(player.car){if(Math.abs(player.car.speed)<12||player.car.burn>0)exitCar();else showMsg('Muito rápido para sair!');return;}
  if(player.down>0||player.getup>0)return;const v=nearestCar(3.8);if(v)enterCar(v);}
function getInteraction(){if(uiMode||!started)return null;if(indoor)return interiorInteraction();const tr=travelInteraction();if(tr)return tr;const pi=propInteraction();if(pi)return pi;const food=deliveryInteraction();if(food)return food;const lf=lifeInteraction();if(lf)return lf;const f=focusPos();
  if(!player.car)for(const id in npcEnt){const n=npcEnt[id];if(n.down>0||n.getup>0)continue;if(Math.hypot(n.pos.x-f.x,n.pos.z-f.z)<(id==='ze'?3.3:2.8))return{label:'E — Falar com '+NPCS[id].name,fn:()=>talkTo(id)};}
  for(const t in SHOPS_AT){const s=SHOPS_AT[t],r=t==='mechanic'?5:2.4;if(Math.hypot(s.x-f.x,s.z-f.z)<r){
    if(t==='mechanic'&&!player.car)return{label:'🔧 Traga um carro para a Oficina Turbo',fn:null};if(t!=='mechanic'&&player.car)continue;
    if(INTERIORS[t]){if(t==='mansion'&&!(mission&&(mission.def.key==='mansion'||storyDoorOpen(t))))return{label:'🔒 '+s.name+' — portão trancado',fn:null};
      if(t==='apart'&&!(mission&&mission.def.key==='agiota'))return{label:'🔒 '+s.name+' — só moradores',fn:null};
      if(['ferraz','police','penthouse'].includes(t)&&!storyDoorOpen(t))return{label:'🔒 '+s.name+' — acesso restrito',fn:null};
      return{label:'E — '+(t==='house'?'Entrar em casa':'Entrar: '+s.name),fn:()=>enterInterior(t,s.x,s.z,s.face)};}
    if(!SHOP_DEFS[t])return{label:'🔒 '+s.name+' — em breve',fn:null};
    return{label:'E — '+(t==='house'?'Entrar em casa':'Entrar: '+s.name),fn:()=>openShop(t)};}}
  if(!player.car)for(const hd of HOTDOGS){if(hd.vendor==='ze'||!hd.ent||hd.ent.down>0)continue;if(Math.hypot(hd.cust.x-f.x,hd.cust.z-f.z)<2.2)return{label:'E — Comprar cachorro-quente ($5)',fn:()=>{buyHotdog();say(hd.ent,mpick(LINES.hotdogVendor));}};}
  return null;}

// ---------- jogador ----------
function updatePlayer(dt){
  if(player.storyMotion)return;
  const k=c=>keys[c],w=WEAPONS[player.weapon];
  if(player.fireCD>0)player.fireCD-=dt;player.recoil=Math.max(0,player.recoil-dt*8);if(player.flashT>0)player.flashT-=dt;if(knockT>0)knockT-=dt;
  if(!w.clipSize)player.reload=0;
  if(player.reload>0){player.reload-=dt;if(player.reload<=0){const i=player.weapon,n=Math.min(WEAPONS[i].clipSize-player.clip[i],player.ammo[i]);player.clip[i]+=n;player.ammo[i]-=n;beep(700,0.04,'square',0.06);}}
  if(T-player.lastHit>6&&player.hp<100)player.hp=Math.min(100,player.hp+3*dt);
  if(hurtFade>0){hurtFade-=dt;if(hurtFade<=0)$('hurt').style.opacity=0;}
  updateWeaponModels();
  if(player.car){const c=player.car;aiming=false;
    if(c.autopilot){player.pos.copy(c.pos);return;}   // passageiro do VaiJá: quem dirige é o motorista
    const cameraCorrection=uiMode||c.burn>0||c.dead
      ?driveCar(c,0,0,true,dt)
      :driveCar(c,(k('KeyW')||k('ArrowUp')?1:0)-(k('KeyS')||k('ArrowDown')?1:0),(k('KeyA')||k('ArrowLeft')?1:0)-(k('KeyD')||k('ArrowRight')?1:0),k('Space'),dt,k('ShiftLeft')||k('ShiftRight'));
    // A câmera acompanha a mudança de coordenadas sem herdar uma curva da projeção.
    if(cameraCorrection)camYaw+=cameraCorrection;
    player.pos.copy(c.pos);return;}
  const frozen=!!uiMode;
  aiming=!frozen&&mouseR&&!w.melee&&!w.throw&&player.down<=0&&player.getup<=0;
  player.vel.y-=24*dt;
  if(player.down>0){player.down-=dt;player.group.rotation.x=lerp(player.group.rotation.x,-Math.PI/2,Math.min(1,dt*10));player.vel.x*=0.92;player.vel.z*=0.92;if(player.down<=0)player.getup=0.55;}
  else if(player.getup>0){player.getup-=dt;player.group.rotation.x=lerp(player.group.rotation.x,0,Math.min(1,dt*9));player.vel.x*=0.8;player.vel.z*=0.8;if(player.getup<=0)player.group.rotation.x=0;}
  else if(frozen){player.vel.x*=0.8;player.vel.z*=0.8;player.moving=false;}
  else{
    const f=(k('KeyW')||k('ArrowUp')?1:0)-(k('KeyS')||k('ArrowDown')?1:0),s=(k('KeyD')||k('ArrowRight')?1:0)-(k('KeyA')||k('ArrowLeft')?1:0);
    let mx=0,mz=0;if(f||s){const cx=-Math.sin(camYaw),cz=-Math.cos(camYaw),rx=Math.cos(camYaw),rz=-Math.sin(camYaw);mx=cx*f+rx*s;mz=cz*f+rz*s;const l=Math.hypot(mx,mz);mx/=l;mz/=l;}
    const run=(k('ShiftLeft')||k('ShiftRight'))&&!aiming,bt=player.gear.boots?1.12:1,sp=(typeof passoArmado==='function'&&passoArmado(w,k('ShiftLeft')||k('ShiftRight'))||(aiming?2.8:run?7.8:4.6))*bt,moving=!!(f||s),rate=Math.min(1,dt*(player.onGround?(moving?9:13):2.5));
    player.vel.x=lerp(player.vel.x,mx*sp,rate);player.vel.z=lerp(player.vel.z,mz*sp,rate);
    if(aiming||player.faceT>0)player.group.rotation.y+=wrapAng(camYaw-player.group.rotation.y)*Math.min(1,dt*18);
    else if(moving&&player.act<=0)player.group.rotation.y+=wrapAng(Math.atan2(-mx,-mz)-player.group.rotation.y)*Math.min(1,dt*10);
    player.moving=moving&&f>=0;
    if(k('Space')&&player.onGround&&!aiming){player.vel.y=7.5;player.onGround=false;}
    if(mouseL&&w.auto&&player.fireCD<=0)attack();}
  const vy=player.vel.y;player.pos.x+=player.vel.x*dt;player.pos.z+=player.vel.z*dt;player.pos.y+=player.vel.y*dt;
  for(const b of colliders){if(player.pos.x<b.minX-1||player.pos.x>b.maxX+1||player.pos.z<b.minZ-1||player.pos.z>b.maxZ+1)continue;const h=circleAABB(player.pos.x,player.pos.z,0.35,b);if(h){player.pos.x+=h.nx*h.pen;player.pos.z+=h.nz*h.pen;}}
  for(const v of vehicles){if(Math.abs(v.pos.x-player.pos.x)>5||Math.abs(v.pos.z-player.pos.z)>5)continue;for(const c of carCircles(v)){const dx=player.pos.x-c.x,dz=player.pos.z-c.z,d=Math.hypot(dx,dz);if(d<1.4&&d>0.001){player.pos.x+=dx/d*(1.4-d);player.pos.z+=dz/d*(1.4-d);}}}
  for(const pr of props){if(pr.state!=='idle')continue;const dx=player.pos.x-pr.home.x,dz=player.pos.z-pr.home.z;if(Math.abs(dx)>1.2||Math.abs(dz)>1.2)continue;const d=Math.hypot(dx,dz),r=pr.r+0.35;if(d<r&&d>0.001){player.pos.x+=dx/d*(r-d);player.pos.z+=dz/d*(r-d);}}
  if(!indoor){const B=boundFor(player.pos.x,player.pos.z);if(B){player.pos.x=clamp(player.pos.x,B.minX,B.maxX);player.pos.z=clamp(player.pos.z,B.minZ,B.maxZ);}}
  const gy=groundY(player.pos.x,player.pos.z)+(player.down>0?0.15:0),wasGround=player.onGround;
  const steppedDown=wasGround&&vy<=0&&player.down<=0&&player.getup<=0&&player.pos.y-gy<=.19;
  if(player.pos.y<=gy||steppedDown){player.pos.y=gy;if(!wasGround&&vy<-5)player.land=Math.min(1,-vy/14);player.vel.y=0;player.onGround=true;}else if(player.pos.y>gy+0.2)player.onGround=false;
  const hs=Math.hypot(player.vel.x,player.vel.z);
  if(player.faceT>0)player.faceT-=dt;if(player.act>0)player.act=Math.max(0,player.act-dt/player.actDur);
  if(player.hitPending>0){player.hitPending-=dt;if(player.hitPending<=0)meleeHit();}
  let pose='none';
  if(player.talking||player.emo)pose=emoPose(player.emo,player.talking);else if(w.melee)pose=player.weapon===1?'bat':(player.act>0?'punch':'none');else if(w.throw)pose=player.act>0?'throw':'none';
  if(player.down<=0&&player.getup<=0)animPerson(player,dt,{speed:player.onGround?hs:0,air:!player.onGround,run:hs>6,pose,act:player.act,aimPitch:(camPitch-0.12)*0.9,recoil:player.recoil});
  player.hand.rotation.set(0,0,0);
  player.handL.rotation.set(0,0,0);
  if(player.down<=0&&player.getup<=0&&!player.talking&&!player.emo&&(w.clipSize||w.spray)){
    posePlayerProp(w,dt,aiming||player.faceT>0);
  }else{
    player.propAim=0;
    player.paintPending=false;
  }
  if(typeof phoneArm==='function')phoneArm(dt);}

// ---------- câmera ----------
const camRay=new THREE.Raycaster(),tmpV=new THREE.Vector3(),tgtV=new THREE.Vector3(),smF=new THREE.Vector3(),camGoal=new THREE.Vector3(),lookGoal=new THREE.Vector3(),lookCur=new THREE.Vector3();
let camInit=false,aimBlend=0,cineOn=false;
function cineCam(dt,k){if(!cineOn){cineOn=true;camera.getWorldDirection(V1);lookCur.copy(camera.position).addScaledVector(V1,6);}
  const t=1-Math.exp(-dt*k);camera.position.lerp(camGoal,t);lookCur.lerp(lookGoal,t);olharCidade(lookCur);if(Math.abs(camera.fov-55)>0.1){camera.fov=lerp(camera.fov,55,t);camera.updateProjectionMatrix();}camInit=false;}
function updateCamera(dt){
  if(uiMode==='cutscene')return;
  if(uiMode==='cena'){cenaCamera(dt);return;}
  if(!started){const a=T*0.03;camera.position.set(30+Math.sin(a)*260,140,Math.cos(a)*260);olharCidade(camGoal.set(30,0,0));if(camera.fov!==60){camera.fov=60;camera.updateProjectionMatrix();}return;}
  if(uiMode==='dialog'&&dlg){const fc=dlgFocus(),S=fc.s,L=player.car?focusPos():fc.l,dx=S.x-L.x,dz=S.z-L.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
    if(player.car){camGoal.set(L.x-uz*6-ux*2,3.2,L.z+ux*6-uz*2);lookGoal.set((S.x+L.x)/2,1.4,(S.z+L.z)/2);}
    else if(fc.shot==='close'||fc.shot==='react'){const e=fc.shot==='react'?fc.le:fc.se,ry=e.group.rotation.y,fx=-Math.sin(ry),fz=-Math.cos(ry),side=fc.shot==='react'?-0.35:0.35;
      camGoal.set(e.pos.x+fx*1.55+fz*side,e.pos.y+1.62,e.pos.z+fz*1.55-fx*side);lookGoal.set(e.pos.x,e.pos.y+1.52,e.pos.z);}
    else if(fc.shot==='wide'){const mx=(S.x+L.x)/2,mz=(S.z+L.z)/2;camGoal.set(mx-uz*5.5+ux*1.5,L.y+2.6,mz+ux*5.5+uz*1.5);lookGoal.set(mx,L.y+1.2,mz);}
    else{const back=Math.max(1.4,l*0.55);camGoal.set(L.x-ux*back-uz*0.85,L.y+1.8,L.z-uz*back+ux*0.85);lookGoal.set(S.x,S.y+1.5,S.z);}
    cineCam(dt,fc.shot==='react'?2.2:3.5);return;}
  if(uiMode==='menu'&&menu){if(typeof DEALERS!=='undefined'&&DEALERS[menu.type]&&dealerShow.car){const c=dealerShow.car.pos,a=T*0.25;camGoal.set(c.x+Math.sin(a)*6.8,2.7,c.z+Math.cos(a)*6.8);lookGoal.set(c.x,0.9,c.z);}
    else if(menu.type==='mechanic'&&player.car){const c=player.car.pos,a=T*0.25;camGoal.set(c.x+Math.sin(a)*7.5,3.2,c.z+Math.cos(a)*7.5);lookGoal.set(c.x,0.9,c.z);}
    else{const a=player.group.rotation.y+Math.sin(T*0.4)*0.4,fx=-Math.sin(a),fz=-Math.cos(a);camGoal.set(player.pos.x+fx*3.2,player.pos.y+1.6,player.pos.z+fz*3.2);lookGoal.set(player.pos.x,player.pos.y+1.25,player.pos.z);}
    cineCam(dt,4);return;}
  cineOn=false;const inCar=!!player.car,f=focusPos();
  if(inCar&&T-lastMouse>1.5&&Math.abs(player.car.speed)>1){camYaw+=wrapAng(player.car.heading-camYaw)*(1-Math.exp(-dt*3));camPitch=lerp(camPitch,carCamInt?0.03:0.22,1-Math.exp(-dt*2));}
  if(inCar&&carCamInt){const rel=wrapAng(camYaw-player.car.heading);if(Math.abs(rel)>2.4)camYaw=player.car.heading+Math.sign(rel)*2.4;}
  if(inCar&&carCamInt){const c=player.car;
    // Olho do motorista: um pouco atrás do banco e na altura certa em relação à janela (volante não cobre a rua).
    const S=c.parts.seat||{x:-0.42,y:1.28,z:0.15},moto=isMoto(c.type),P=c.parts;
    const sx=S.x,sy=moto?S.y:(P.belt!=null?Math.min(P.top-0.16,P.belt+0.44):S.y-0.04),sz=moto?S.z:S.z+0.12;
    // Transform the seat with suspension/lean, but keep the horizon level.
    c.parts.bg.updateWorldMatrix(true,false);tmpV.set(sx,sy,sz);c.parts.bg.localToWorld(tmpV);camera.position.copy(tmpV);
    const yaw=camYaw,pitch=clamp(camPitch,-0.7,0.7);
    tmpV.set(-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)).add(camera.position);olharCidade(tmpV);const fv=72;if(Math.abs(camera.fov-fv)>0.1){camera.fov=fv;camera.updateProjectionMatrix();}camInit=false;return;}
  else if(!inCar&&player.moving&&!aiming&&player.faceT<=0&&player.down<=0&&player.getup<=0&&T-lastMouse>0.5)camYaw+=wrapAng(player.group.rotation.y-camYaw)*Math.min(1,dt*2.6);
  if(!camInit||smF.distanceTo(f)>15){smF.copy(f);camInit=true;}
  const kxz=1-Math.exp(-dt*(inCar?9:16)),ky=1-Math.exp(-dt*(inCar?6:9));smF.x+=(f.x-smF.x)*kxz;smF.z+=(f.z-smF.z)*kxz;smF.y+=(f.y-smF.y)*ky;
  aimBlend=lerp(aimBlend,aiming?1:0,Math.min(1,dt*10));
  let carDistance=8.5;
  if(labMode&&inCar){
    const {L,trailer}=player.car.parts;
    const rear=trailer?trailer.position.z+trailer.userData.len:L/2;
    carDistance=Math.max(carDistance,rear+6);
  }
  const dist=inCar?carDistance+Math.min(3,Math.abs(player.car.speed)*0.08):lerp(indoor?3.5:4.3,indoor?2.6:3.1,aimBlend);
  tgtV.set(smF.x,smF.y+(inCar?1.7:1.6),smF.z);if(!inCar){const sh=lerp(0.45,1.05,aimBlend);tgtV.x+=Math.cos(camYaw)*sh;tgtV.z+=-Math.sin(camYaw)*sh;}
  tmpV.set(Math.sin(camYaw)*Math.cos(camPitch),Math.sin(camPitch),Math.cos(camYaw)*Math.cos(camPitch));
  camRay.set(tgtV,tmpV);camRay.far=dist;const hits=camRay.intersectObjects(solid,false);const d=hits.length?Math.max(0.6,hits[0].distance-0.3):dist;
  camera.position.copy(tgtV).addScaledVector(tmpV,d);
  const cp=camera.position,localRoad=!indoor&&ruaNear(cp.x,cp.z),westVila=!indoor&&cp.x<-120&&regionOf(cp.x,cp.z)==='vila';
  const cameraFloor=localRoad||westVila?TERR.base(cp.x,cp.z)+.4:.4;
  cp.y=Math.max(cp.y,cameraFloor);olharCidade(tgtV);
  if(shake>0){camera.position.x+=(Math.random()-0.5)*shake*0.5;camera.position.y+=(Math.random()-0.5)*shake*0.5;shake=Math.max(0,shake-dt*2.5);}
  if(player.recoil>0)camera.rotation.x+=player.recoil*0.012;
  const fov=65-aimBlend*12+(inCar?Math.min(14,Math.abs(player.car.speed)*0.45)+(player.car.boosting?8:0):0);if(Math.abs(camera.fov-fov)>0.1){camera.fov=lerp(camera.fov,fov,Math.min(1,dt*6));camera.updateProjectionMatrix();}}

// ---------- coletáveis ----------
const pickups=[],cashMat=M(0x3fbf3f,'paint',{emissive:0x22aa22,emissiveIntensity:0.6}),bandMat=M(0xf0e070,'paint',{emissive:0x806010,emissiveIntensity:0.5});
const pkGlowCol={cash:0x40ff60,weapon:0x40c8ff,health:0xff4040},pkGlowGeo=new THREE.PlaneGeometry(2.4,2.4).rotateX(-Math.PI/2);
function pickupSpot(){if(Math.random()<0.2)return{x:151+Math.random()*14,z:-140+Math.random()*280};const bi=Math.floor(Math.random()*5),bj=Math.floor(Math.random()*5),k=Math.floor(Math.random()*4);
  const a=cornerPos(bi,bj,k),b=cornerPos(bi,bj,(k+1)%4),t=Math.random();return{x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)};}
function addPickup(type,fixed,wi){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
  if(type==='cash'){addMesh(G(0.7,0.18,0.4),cashMat,0,0,0,true,false,inner);addMesh(G(0.7,0.18,0.4),cashMat,0.05,0.2,0.03,true,false,inner);addMesh(G(0.16,0.4,0.42),bandMat,0,0.1,0,false,false,inner);}
  else if(type==='weapon'){const m=makeWeaponModel(wi);m.scale.setScalar(1.8);m.rotation.z=Math.PI/2;m.position.x=-0.5;inner.add(m);}
  else{const red=M(0xe02020,'paint',{emissive:0xa00000,emissiveIntensity:0.6});addMesh(G(0.62,0.62,0.22),M(0xffffff,'paint',{emissive:0x555555,emissiveIntensity:0.6}),0,0,0,true,false,inner);addMesh(G(0.44,0.13,0.24),red,0,0,0,false,false,inner);addMesh(G(0.13,0.44,0.24),red,0,0,0,false,false,inner);}
  const gl=new THREE.Mesh(pkGlowGeo,new THREE.MeshBasicMaterial({map:GLOW_TEX,color:pkGlowCol[type],transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.8}));gl.position.y=-0.78;gl.renderOrder=1;g.add(gl);
  const s=fixed||pickupSpot();g.position.set(s.x,1,s.z);scene.add(g);pickups.push({g,inner,type,fixed,wi,active:true,timer:0,value:(1+Math.floor(Math.random()*5))*100});}
function updatePickups(dt){const f=focusPos();
  for(const k of pickups){if(!k.active){k.timer-=dt;if(k.timer<=0){const s=k.fixed||pickupSpot();k.g.position.set(s.x,1,s.z);k.g.visible=true;k.active=true;}continue;}
    k.inner.rotation.y+=dt*2;k.g.position.y=0.9+Math.sin(T*3+k.g.position.x)*0.15;
    if(Math.hypot(k.g.position.x-f.x,k.g.position.z-f.z)>=(player.car?2.6:1.3))continue;if(k.type!=='cash'&&player.car)continue;if(k.type==='health'&&player.hp>=100)continue;
    k.active=false;k.g.visible=false;
    if(k.type==='cash'){k.timer=25;money+=k.value;showMsg('+$'+k.value);beep(880,0.08,'square',0.1);setTimeout(()=>beep(1320,0.12,'square',0.1),80);}
    else if(k.type==='weapon'){k.timer=40;const w=WEAPONS[k.wi];giveWeapon(k.wi,w.pickupAmmo);showMsg(w.icon+' '+w.name+(w.melee?'':' (+'+w.pickupAmmo+')')+' — tecla '+(k.wi+1));beep(520,0.08,'square',0.1);setTimeout(()=>beep(780,0.1,'square',0.1),80);}
    else{k.timer=40;player.hp=100;showMsg('❤ Vida restaurada');beep(660,0.12,'sine',0.15);}}}

// ---------- HUD ----------
function updateHUD(dt){
  shownMoney+=(money-shownMoney)*Math.min(1,dt*6);if(Math.abs(money-shownMoney)<1)shownMoney=money;
  $('clock').textContent=WEATHERS[wIdx].name+' · '+dayName()+' · '+clockText()+(keys.KeyT?' ▶▶':'');
  $('money').textContent='$'+Math.round(shownMoney).toString().padStart(8,'0');
  $('armbar').style.display=player.gear.vest?'block':'none';$('armfill').style.width=Math.max(0,player.armor)+'%';
  const hf=$('hpfill');hf.style.width=Math.max(0,player.hp)+'%';hf.style.background=player.hp<30?'#e53935':player.hp<60?'#f0b030':'#43c443';
  let s='';for(let i=0;i<5;i++)s+='<span class="'+(i<wanted?'on':'')+'">★</span>';const st=$('stars');if(st.dataset.v!==s){st.innerHTML=s;st.dataset.v=s;}
  st.classList.toggle('flash',wanted>0&&evade>1);
  const hb=$('heat');hb.style.display=wanted>0?'block':'none';$('heatfill').style.width=(wanted>=5?100:clamp(heat/STAR_TIME[wanted]*100,0,100))+'%';
  const w=WEAPONS[player.weapon];$('weapon').textContent=player.car?'':w.icon+' '+w.name+(w.clipSize?'  '+player.clip[player.weapon]+' / '+player.ammo[player.weapon]:w.throw?'  x'+player.ammo[player.weapon]:'')+(player.reload>0?'  ⟳':'');
  const cr=$('cross');cr.style.display=!player.car&&!w.melee&&!w.throw&&started&&!uiMode?'block':'none';const crossClass=aiming?'aim':'';if(cr.getAttribute('class')!==crossClass)cr.className=crossClass;
  const mp=$('mission');if(mission&&!uiMode){mp.style.display='block';$('mt').textContent='MISSÃO: '+mission.def.name.toUpperCase();$('mo').textContent=stripEmoji(mission.obj||'');
    const tm=$('mtm');if(mission.timed){const sec=Math.max(0,Math.ceil(mission.timer));tm.textContent='⏱ '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');tm.style.color=sec<=10?'#ff5040':'#fff';}else tm.textContent='';}
  else mp.style.display='none';
  const sp=$('speed');if(player.car&&!uiMode){sp.style.display='block';$('kmh').textContent=Math.round(Math.abs(player.car.speed)*3.6);
    const nb=$('nitro');nb.style.display=player.car.nitroMax?'block':'none';$('carinfo').textContent=carInfoText(player.car);$('nitrofill').style.width=(player.car.nitroMax?player.car.nitro/player.car.nitroMax*100:0)+'%';}else sp.style.display='none';
  const pr=$('prompt');let txt='';
  if(!uiMode&&started){if(bustT>0.3)txt='🚔 SENDO PRESO… FUJA!';else{const it=getInteraction();if(it)txt=it.label;
    else if(player.car)txt=Math.abs(player.car.speed)<3?'F — Sair do carro':'';
    else{const v=nearestCar(3.8);if(v)txt=v.isBoss?'':v.driver?(v.police?'F — Roubar viatura':'F — Roubar carro'):(v.owned?'F — Entrar no SEU carro':'F — Entrar no carro');}}}
  txt=txt?stripEmoji(txt):'';pr.style.display=txt?'block':'none';pr.textContent=txt;
  $('hud').style.opacity=$('minimap').style.opacity=(uiMode==='cutscene'||!started||stage.active)?0:1;$('bubbles').style.display=stage.active?'none':'block';
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0;}if(bigT>0){bigT-=dt;if(bigT<=0)$('big').style.opacity=0;}
  if(menu)$('shopMoney').textContent='$'+money.toLocaleString('pt-BR');}
function updateAudio(){if(!AC)return;const t=AC.currentTime,on=started&&!paused;
  if(player.car&&on){engOsc.frequency.setTargetAtTime(38+Math.abs(player.car.speed)*4.2+(player.car.boosting?40:0),t,0.05);engGain.gain.setTargetAtTime(0.05,t,0.1);}else engGain.gain.setTargetAtTime(0,t,0.1);
  let nd=1e9;const f=focusPos();vehicles.forEach(v=>{if(v.mode==='chase')nd=Math.min(nd,Math.hypot(v.pos.x-f.x,v.pos.z-f.z));});
  sirGain.gain.setTargetAtTime(on?0.035*Math.max(0,1-nd/90):0,t,0.1);sirOsc.frequency.setTargetAtTime(Math.floor(T*2)%2?660:880,t,0.02);}
function horn(){if(!player.car)return;beep(392,0.35,'square',0.12);beep(330,0.35,'square',0.1);scare(player.pos.x,player.pos.z,10);}

// ---------- minimapa ----------
const mmc=$('minimap').getContext('2d'),MAP_S=1.5,MAP_X0=-180,MAP_Z0=-180,mapC=makeCanvas(570,540);
let MMX0=MAP_X0,MMZ0=MAP_Z0;const mx=x=>(x-MMX0)*MAP_S,mz=z=>(z-MMZ0)*MAP_S;
function buildMinimap(){const g=mapC.getContext('2d'),S=MAP_S;g.fillStyle='#3a3a3f';g.fillRect(0,0,mapC.width,mapC.height);
  g.fillStyle='#3d7cb8';g.fillRect(mx(SHORE),0,mapC.width,mapC.height);g.fillStyle='#55555c';bdRects.forEach(r=>g.fillRect(mx(r[0]),mz(r[1]),r[2]*S,r[3]*S));
  g.fillStyle='#a8a399';g.fillRect(mx(-OUTER),mz(-OUTER),OUTER*2*S,OUTER*2*S);g.fillRect(mx(CITY),0,(SHORE-CITY)*S,mapC.height);
  g.fillStyle='#2b2b30';g.fillRect(mx(-CITY),mz(-CITY),CITY*2*S,CITY*2*S);g.fillStyle='#a8a399';BLOCKC.forEach(cx=>BLOCKC.forEach(cz=>g.fillRect(mx(cx-20),mz(cz-20),40*S,40*S)));
  g.fillStyle='#5fa04e';parkRects.forEach(r=>g.fillRect(mx(r[0]),mz(r[1]),r[2]*S,r[3]*S));
  g.fillStyle='#d8c59b';g.strokeStyle='#8a7a5a';g.lineWidth=1;buildRects.forEach(r=>{g.fillRect(mx(r[0]),mz(r[1]),r[2]*S,r[3]*S);g.strokeRect(mx(r[0])+.5,mz(r[1])+.5,r[2]*S-1,r[3]*S-1);});
  shopRects.forEach(r=>{g.fillStyle='#'+r[4].toString(16).padStart(6,'0');g.fillRect(mx(r[0]),mz(r[1]),r[2]*S,r[3]*S);});
  g.fillStyle='#d9b23a';ROADS.forEach(r=>{g.fillRect(mx(-CITY),mz(r)-0.75,CITY*2*S,1.5);if(r!==PRAÇA_PORTO.x)g.fillRect(mx(r)-.75,mz(-CITY),1.5,CITY*2*S);
    else{
      g.fillRect(mx(r)-.75,mz(-CITY),1.5,(CITY+PRAÇA_PORTO.start+HRW)*S);
      g.fillRect(mx(r)-.75,mz(PRAÇA_PORTO.end-HRW),1.5,(CITY-PRAÇA_PORTO.end+HRW)*S);
    }
  });}
const SHOP_ICON={house:'🏠',clothes:'👕',barber:'💈',guns:'🔫',mechanic:'🔧',hospital:'✚',police:'🚓',market:'🛒',rodoviaria:'🚌',club:'♫',ferraz:'F',penthouse:'P',apart:'🏢',mansion:'🏛'};
function drawMinimap(){
  if(indoor){const R=INTERIORS[indoor];mmc.clearRect(0,0,200,200);mmc.save();mmc.beginPath();mmc.arc(100,100,98,0,7);mmc.clip();mmc.fillStyle='#2a2420';mmc.fillRect(0,0,200,200);
    const s=Math.min(150/R.w,150/R.d);mmc.fillStyle='#5a4a3a';mmc.fillRect(100-R.w*s/2,100-R.d*s/2,R.w*s,R.d*s);mmc.fillStyle='#40ff70';mmc.fillRect(100-6,100+R.d*s/2-6,12,6);
    mmc.fillStyle='#fff';mmc.beginPath();mmc.arc(100+(player.pos.x-R.ox)*s,100+(player.pos.z-R.oz)*s,5,0,7);mmc.fill();
    mmc.font='bold 11px Arial';mmc.textAlign='center';mmc.fillStyle='#ffd000';mmc.fillText(R.name,100,30);mmc.restore();return;}
  mmc.clearRect(0,0,200,200);mmc.save();mmc.beginPath();mmc.arc(100,100,98,0,Math.PI*2);mmc.clip();mmc.fillStyle='#3a3a3f';mmc.fillRect(0,0,200,200);
  const f=focusPos(),z=player.car?0.55:0.8,reg=regionOf(f.x,f.z),yaw=direçãoTraçada(reg,f.x,f.z,camYaw);
  const center=posiçãoTraçada(reg,f.x,f.z),MC=MAPC[reg]||{c:mapC,x0:MAP_X0,z0:MAP_Z0};
  mmc.translate(100,100);mmc.rotate(yaw);mmc.scale(z,z);MMX0=MC.x0;MMZ0=MC.z0;
  mmc.translate(-mx(center.x),-mz(center.z));mmc.drawImage(MC.c,0,0);
  pickups.forEach(k=>{if(!k.active)return;const p=posiçãoTraçada(reg,k.g.position.x,k.g.position.z);mmc.fillStyle=k.type==='cash'?'#4dff4d':k.type==='weapon'?'#4dc8ff':'#ff5050';mmc.fillRect(mx(p.x)-4,mz(p.z)-4,8,8);});
  vehicles.forEach(v=>{if(v===player.car||!v.mesh.visible&&focusDist(v.pos.x,v.pos.z)>130)return;const own=v===myCar,p=posiçãoTraçada(reg,v.pos.x,v.pos.z);
    mmc.fillStyle=v.dead?'#444':v.mode==='chase'?(Math.floor(T*6)%2?'#ff3030':'#3070ff'):own?'#39ff14':v.isBoss?'#ff00ff':'#eeeeee';const s=v.mode==='chase'||own||v.isBoss?9:5;mmc.fillRect(mx(p.x)-s/2,mz(p.z)-s/2,s,s);});
  if(mission&&mission.data.vans)mission.data.vans.forEach(v=>{if(!v.dead){const p=posiçãoTraçada(reg,v.pos.x,v.pos.z);mmc.fillStyle='#ff9020';mmc.fillRect(mx(p.x)-7,mz(p.z)-7,14,14);}});
  if(typeof drawGpsRoute==='function')drawGpsRoute();
  mmc.restore();
  const zz=z*MAP_S,c=Math.cos(yaw),sn=Math.sin(yaw);
  const icon=(x,zp,txt,clampEdge,bg)=>{const p=posiçãoTraçada(reg,x,zp),dx=(p.x-center.x)*zz,dz=(p.z-center.z)*zz;let sx=dx*c-dz*sn,sy=dx*sn+dz*c;const l=Math.hypot(sx,sy);if(l>84){if(!clampEdge)return;sx*=84/l;sy*=84/l;}
    mmc.fillStyle=bg||'rgba(0,0,0,.65)';mmc.beginPath();mmc.arc(100+sx,100+sy,9,0,7);mmc.fill();mmc.font='11px "Segoe UI Emoji",Arial';mmc.textAlign='center';mmc.textBaseline='middle';mmc.fillStyle='#fff';mmc.fillText(txt,100+sx,100+sy+1);};
  for(const t in SHOPS_AT)icon(SHOPS_AT[t].x,SHOPS_AT[t].z,SHOP_ICON[t],t==='house',t==='house'?'rgba(30,120,40,.9)':null);
  for(const id in npcEnt){const j=npcHasJob(id);if(j)icon(npcEnt[id].pos.x,npcEnt[id].pos.z,j==='story'?'!':'$',j==='story',j==='story'?'#d4a000':'#2a7fd0');}
  {const sp=storyTargetPos();if(sp)icon(sp.x,sp.z,'!',true,'#d4a000');}
  const tp=missionTargetPos();if(tp){const p=posiçãoTraçada(reg,tp.x,tp.z),dx=(p.x-center.x)*zz,dz=(p.z-center.z)*zz;let sx=dx*c-dz*sn,sy=dx*sn+dz*c;const l=Math.hypot(sx,sy);if(l>84){sx*=84/l;sy*=84/l;}
    mmc.fillStyle='#ffd000';mmc.strokeStyle='#000';mmc.lineWidth=2;mmc.beginPath();mmc.arc(100+sx,100+sy,7+Math.sin(T*6),0,7);mmc.fill();mmc.stroke();}
  mmc.save();mmc.translate(100,100);mmc.rotate(yaw-direçãoTraçada(reg,f.x,f.z,player.car?player.car.heading:player.group.rotation.y));
  mmc.beginPath();mmc.moveTo(0,-9);mmc.lineTo(7,7);mmc.lineTo(0,3);mmc.lineTo(-7,7);mmc.closePath();mmc.fillStyle='#fff';mmc.fill();mmc.strokeStyle='#000';mmc.lineWidth=2;mmc.stroke();mmc.restore();
  const nx=100+Math.sin(yaw)*84,ny=100-Math.cos(yaw)*84;mmc.fillStyle='#000';mmc.beginPath();mmc.arc(nx,ny,9,0,7);mmc.fill();mmc.fillStyle='#fff';mmc.font='bold 12px Arial';mmc.textAlign='center';mmc.textBaseline='middle';mmc.fillText('N',nx,ny+1);}

// ---------- controles ----------
let dragging=false;
addEventListener('keydown',e=>{keys[e.code]=true;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(e.repeat)return;
  if(uiMode==='cutscene'){if(['Enter','Space'].includes(e.code)){keys[e.code]=false;advanceCutscene();}return;}
  if(e.code==='KeyV'&&!uiMode&&player.car){carCamInt=!carCamInt;if(carCamInt){camYaw=player.car.heading;camPitch=0.03;}$('btnCam').textContent='🎥 Câmera do carro: '+(carCamInt?'Interna':'Externa');return;}
  if(uiMode==='dialog'){if(['Space','Enter','KeyE'].includes(e.code)){keys[e.code]=false;dialogAdvance();}const n=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(n>=0&&dlg&&dlg.choiceOn&&dlg.choices[n])closeDialog(dlg.choices[n].fn);return;}
  if(uiMode==='cena'){if(['Space','Enter','KeyE'].includes(e.code)){keys[e.code]=false;roteiroAdiantar();}return;}
  if(uiMode==='menu'){if(['Escape','KeyE','Backspace'].includes(e.code))closeShop();else if(e.code==='Enter')buySelected();return;}
  if(!started||paused)return;
  if(e.code==='KeyF')interact();if(e.code==='KeyE'){const it=getInteraction();if(it&&it.fn)it.fn();}
  if(e.code==='KeyY')setWeather((wIdx+1)%WEATHERS.length);if(e.code==='KeyH')horn();if(e.code==='KeyR')startReload();if(e.code==='KeyQ')cycleWeapon(1);
  const dg=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9'].indexOf(e.code);if(dg>=0){if(player.owned[dg])selectWeapon(dg);else showMsg('Você não tem: '+WEAPONS[dg].name+' (compre no Arsenal 🔫)');}});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseL=mouseR=false;});
function look(dx,dy){if(player.car||uiMode)return;const s=aiming?0.0016:0.0026;camYaw-=dx*s;camPitch=clamp(camPitch+dy*s*0.85,-0.35,1.25);lastMouse=T;}
document.addEventListener('mousemove',e=>{if(stage.active){stageDragMove(e.clientX,e.clientY);return;}if(!started||paused)return;if(locked||dragging)look(e.movementX||0,e.movementY||0);});
cvs.addEventListener('contextmenu',e=>e.preventDefault());
cvs.addEventListener('mousedown',e=>{if(!started)return;if(stage.active){stageDragStart(e.clientX,e.clientY);return;}if(uiMode==='dialog'){dialogAdvance();return;}if(uiMode==='cena'){roteiroAdiantar();return;}if(uiMode)return;if(paused){resume();return;}if(!locked)dragging=true;
  if(e.button===0){mouseL=true;attack();}if(e.button===2)mouseR=true;});
addEventListener('mouseup',e=>{if(stage.drag)stageDragEnd();dragging=false;if(e.button===0)mouseL=false;if(e.button===2)mouseR=false;});
cvs.addEventListener('wheel',e=>{if(stage.active){stageZoom(e.deltaY);return;}if(started&&!paused&&!uiMode)cycleWeapon(e.deltaY>0?1:-1);},{passive:true});
$('dialog').addEventListener('click',()=>{if(uiMode==='dialog'&&!(dlg&&dlg.choiceOn))dialogAdvance();});
$('skip').addEventListener('click',e=>{e.stopPropagation();advanceCutscene();});
$('shopClose').addEventListener('click',e=>{e.stopPropagation();closeShop();});
$('shopBuyBtn').addEventListener('click',e=>{e.stopPropagation();buySelected();});
$('shopUndo').addEventListener('click',e=>{e.stopPropagation();undoPreview();});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cvs;
  if(!locked&&started&&!uiMode&&performance.now()-uiClosedAt>700){paused=true;mouseL=mouseR=false;$('pause').style.display='flex';}if(locked){paused=false;$('pause').style.display='none';}});
function resume(){paused=false;$('pause').style.display='none';if(AC&&AC.state==='suspended')AC.resume();requestLock();}
$('pause').addEventListener('click',resume);
$('btnSave').addEventListener('click',e=>{e.stopPropagation();saveGame();});
// modo econômico: sem sombras e resolução interna menor (para placas de vídeo integradas)
let lowGfx=false;
function setGfx(low){lowGfx=low;renderer.shadowMap.enabled=!low;renderer.setPixelRatio(low?0.75:1);renderer.setSize(innerWidth,innerHeight);
  scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true);});$('btnGfx').textContent='Modo econômico: '+(low?'Ligado':'Desligado');try{localStorage.setItem('bc_gfx',low?'1':'0');}catch(e){}}
$('btnGfx').addEventListener('click',e=>{e.stopPropagation();setGfx(!lowGfx);});
const SUBS=[['Pequena',0.85],['Média',1],['Grande',1.25]];let subI=+(localStorage.getItem('se_sub')||1);
function applySub(){document.documentElement.style.setProperty('--subS',SUBS[subI][1]);$('btnSub').textContent='💬 Legendas: '+SUBS[subI][0];}applySub();
$('btnSub').addEventListener('click',e=>{e.stopPropagation();subI=(subI+1)%3;try{localStorage.setItem('se_sub',subI);}catch(_){}applySub();});
let carCamInt=false;$('btnCam').addEventListener('click',e=>{e.stopPropagation();carCamInt=!carCamInt;$('btnCam').textContent='🎥 Câmera do carro: '+(carCamInt?'Interna':'Externa');});
try{if(localStorage.getItem('bc_gfx')==='1')setGfx(true);}catch(e){}

// ---------- início ----------
function showSaveNotice(slot){
  $('btnCont').style.display=slot.data?'inline-block':'none';
  const el=$('saveNotice');el.textContent=slot.source==='backup'?'Save principal indisponível. Continuar recupera a última cópia válida.':slot.problem?'Não foi possível ler o save anterior. Nenhum arquivo foi apagado.':'';
  el.style.display=el.textContent?'block':'none';
}
function startGame(cont){if(labMode||started)return;const slot=cont?readSaveSlot():null;if(cont&&!slot.data){showSaveNotice(slot);return;}$('title').classList.add('hide');setTimeout(()=>{$('title').style.display='none';},900);if(!AC)initAudio();started=true;
  if(cont){applySave(slot.data);if(campaignProgress()>=5&&npcEnt.dante){removePed(npcEnt.dante);delete npcEnt.dante;}respawnHome();requestLock();showMsg(slot.source==='backup'?'Cópia de segurança carregada.':'Bem-vindo de volta, Lucas!');if(demoMode&&ST.demoFinished)demoFinishScreen();}
  else{ST=JSON.parse(JSON.stringify(ST0));LIFE=JSON.parse(JSON.stringify(LIFE0));story=0;player.pos.set(MAPS.porto.rodov.x,0.15,MAPS.porto.rodov.z);tod=17.6;}}
function init(){
  instalarTraçado();ruasPlan();buildWorld();buildPortoTravel();buildPortoBrasil();buildVila();if(typeof buildSertao==='function')buildSertao();ruasBuild();terrPlanLocal();terrBuild();buildChargers();buildDeliveryPoints();addCompactPortoDealers();installCarHooks();MMX0=MAP_X0;MMZ0=MAP_Z0;buildMinimap();buildMapCanvases();construirMapaTraçado();
  for(const hd of HOTDOGS)if(!hd.vendor)hd.ent=spawnPed(hd.vend.x,hd.vend.z,{role:'vendor',home:{x:hd.vend.x,z:hd.vend.z,face:hd.ry}});
  for(const t in SHOPS_AT){const s=SHOPS_AT[t];if(t==='house'||!s.clerk)continue;s.clerkEnt=spawnPed(s.clerk.x,s.clerk.z,{role:'clerk',home:{x:s.clerk.x,z:s.clerk.z,face:s.face}});}
  buildInteriors();buildStoryInteriors();for(const t in INTERIORS){if(SHOPS_AT[t]&&INTERIORS[t].clerk)SHOPS_AT[t].clerkEnt=INTERIORS[t].clerk;}
  spawnNPCs();
  for(let i=0;i<22;i++)spawnOnRoad('civ',Math.random()<.18?'taxi':Math.random()<.18?'pickup':Math.random()<.08?'sports':'sedan');
  for(let i=0;i<10;i++)spawnOnRoad('parked',Math.random()<.3?'pickup':Math.random()<.12?'muscle':'sedan');
  for(let i=0;i<3;i++)spawnOnRoad('civ','police');
  spawnMapLife();ruasTraffic();installLife();if(typeof installCops==='function')installCops();
  for(let i=0;i<44;i++){const bi=Math.floor(Math.random()*5),bj=Math.floor(Math.random()*5),k=Math.floor(Math.random()*4),a=cornerPos(bi,bj,k),b=cornerPos(bi,bj,(k+1)%4),t=Math.random();
    const p=spawnPed(lerp(a.x,b.x,t),lerp(a.z,b.z,t));p.bi=bi;p.bj=bj;p.dir=Math.random()<0.5?1:-1;p.k=p.dir===1?(k+1)%4:k;p.tgt=pedCorner(p,bi,bj,p.k);}
  for(let i=0;i<10;i++){const x=152+Math.random()*12;spawnPed(x,-140+Math.random()*280,{line:{x,z1:-145,z2:145}});}
  for(let i=0;i<14;i++)addPickup('cash');
  addPickup('weapon',{x:131,z:14},3);addPickup('weapon',{x:-6,z:46},1);addPickup('weapon',{x:73.6,z:73.6},5);addPickup('weapon',{x:-73.6,z:-17.6},2);
  addPickup('health',{x:152,z:-60});addPickup('health',{x:-73.6,z:17.6});addPickup('health',{x:17.6,z:73.6});addPickup('health',{x:56,z:-38.4});
  respawnHome();updateEnv();acabamentoCasaMarta();iniciarQualidade();
  showSaveNotice(readSaveSlot());
  $('btnNew').onclick=()=>startGame(false);$('btnCont').onclick=()=>startGame(true);$('btnDemo').onclick=()=>navigateDemo(!demoMode);if(demoMode){document.querySelector('.tagline').textContent='DEMO — VILA AURORA';$('btnNew').textContent='▶ NOVA DEMO';$('btnCont').textContent='⟳ CONTINUAR DEMO';$('btnDemo').textContent='VOLTAR À CAMPANHA';for(const id of ['btnLab','btnCityTraffic','btnCitySimulator'])$(id).style.display='none';}$('btnLab').onclick=()=>navigateLaboratory(true);$('btnCityTraffic').onclick=()=>navigateLaboratory(true,'transito');$('loading').style.display='none';$('titleBtns').style.display='flex';}
// A ordem está em js/sistemas.js. As setas buscam a função na hora de rodar, porque alguns arquivos ainda a substituem depois.
registrarSistema('interiores',dt=>updateInteriors(dt));
registrarSistema('mapas',dt=>updateMaps(dt));
registrarSistema('semaforos',dt=>updateTrafficLights(dt));
registrarSistema('jogador-e-veiculos',dt=>{const roadFrom=vilaRoadStart();updatePlayer(dt);updateVehicles(dt);vilaRoadFinish(roadFrom,dt);});
registrarSistema('pessoas',dt=>updatePeds(dt));
registrarSistema('objetos',dt=>updateProps(dt));
registrarSistema('granadas',dt=>updateGrenades(dt));
registrarSistema('coletaveis',dt=>updatePickups(dt));
registrarSistema('procurado',dt=>updateWanted(dt));
registrarSistema('policiais',dt=>updateCops(dt));
registrarSistema('traficantes',dt=>updateDealers(dt));
registrarSistema('missao',dt=>updateMission(dt));
registrarSistema('historia',dt=>updateStory(dt));
registrarSistema('legendas',dt=>updatePSub(dt));
registrarSistema('detalhes-dos-carros',dt=>updateCarsExtra(dt));
registrarSistema('veiculos-pesados',dt=>updateHeavyExtra(dt));
registrarSistema('vida',dt=>updateLife(dt));
registrarSistema('personagens',()=>updateNPCs());
registrarSistema('efeitos',dt=>updateFX(dt));
function step(dt){atualizarSistemas(dt);}
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(0.05,(now-last)/1000);last=now;T+=dt;
  if(started&&!paused&&uiMode!=='cutscene')tod=(tod+dt*24/DAY_LEN*(keys.KeyT&&!uiMode?40:1))%24;
  updateWeather(dt,started&&!paused);terrWeather(dt);updateEnv();
  if(started&&!paused)step(dt);else if(!started){updateTrafficLights(dt);updateVehicles(dt);updatePeds(dt);updateFX(dt);}
  updateDialog(dt);if(uiMode==='cutscene')updateCutscene(dt);else updateCamera(dt);placeSky();updateLampGlow(dt);
  const sc=started&&uiMode!=='cutscene'?focusPos():(camera.getWorldDirection(V2),V3.copy(camera.position).addScaledVector(V2,60));
  sun.position.set(sc.x+lightDir.x*160,Math.max(lightDir.y,0.05)*160,sc.z+lightDir.z*160);sun.target.position.set(sc.x,0,sc.z);
  const renderCam=atualizarCameraTraçada();updateHUD(dt);updateAudio();
  TEX.water.offset.x+=dt*0.004;TEX.water.offset.y+=dt*0.002;clouds.forEach(c=>{c.position.x+=dt*2.5;if(c.position.x>850)c.position.x=-750;});
  boat.position.z-=dt*3;if(boat.position.z<-340)boat.position.z=300;
  if(stage.active){updateStage(dt);renderer.render(stage.scene,stage.cam);}else if(mapaPreparado(renderCam))renderizarMundo(renderCam);drawMinimap();}
if(typeof line230TrainingMode!=='undefined'&&line230TrainingMode){ /* inicia pelo módulo do treino */ }
else if(cityTrafficLabMode) addEventListener('DOMContentLoaded', () => CityTrafficLab.start(init), { once: true });
else if(labMode){initLaboratory();requestAnimationFrame(loopLaboratory);}
else{init();requestAnimationFrame(loop);}
function tick(n){for(let i=0;i<n;i++){const dt=1/60;T+=dt;step(dt);updateDialog(dt);if(uiMode==='cutscene')updateCutscene(dt);else updateCamera(dt);}placeSky();glowT=0;updateLampGlow(0.016);const renderCam=atualizarCameraTraçada();updateHUD(0.016);renderizarMundo(renderCam);}
window.__game={tick,get player(){return player;},vehicles,peds,props,keys,startGame,interact,attack,giveWeapon,selectWeapon,openShop,closeShop,talkTo,STORY,SIDE,startMission,endCutscene,advanceCutscene,dialogAdvance,closeDialog,get cut(){return cut;},
  explode,damageCar,setWeather(i){setWeather(i,true);updateWeather(0.016,false);updateEnv();},setTime(h){tod=h;updateEnv();},get uiMode(){return uiMode;},get mission(){return mission;},
  get money(){return money;},set money(v){money=v;},get story(){return story;},set story(v){story=v;},get wanted(){return wanted;},set wanted(v){wanted=v;},get heat(){return heat;},setAim(v){mouseR=v;},setCam(y,p){camYaw=y;camPitch=p;},
  lightState,npcEnt,SHOPS_AT,INTERIORS,enterInterior,exitInterior,get indoor(){return indoor;},get sideDone(){return sideDone;},sideFor,HOTDOGS,getInteraction,get dlg(){return dlg;},get menu(){return menu;},renderShop};
