'use strict';
// =====================================================================================
//  POLICIAIS A PÉ — duplas patrulhando as cidades, desembarque das viaturas (quando o
//  carro leva tiro, quando encosta perto do jogador a pé ou quando é destruído),
//  perseguição a pé, voz de prisão e volta para a viatura quando a perseguição acaba.
// =====================================================================================
const COP_LOOKS=[POLICE_LOOK,Object.assign({},POLICE_LOOK,{skin:0xe0b090,hair:0x5a3a1a}),Object.assign({},POLICE_LOOK,{skin:0x8d5a3b,hairStyle:'careca'}),
  Object.assign({},POLICE_LOOK,{skin:0xc68e5e,hairStyle:'rabo',hair:0x1a1a1a}),Object.assign({},POLICE_LOOK,{skin:0x5c3a24,hair:0x111111})];
const COP_LINES={stop:['Parado! Polícia!','Mãos na cabeça!','Encosta na parede!','Deita no chão, agora!','Polícia! Não se mexe!'],
  chase:['Ele tá fugindo!','Cerca pelo outro lado!','Não deixa ele escapar!','Para, rapaz!'],
  arrest:['Tá preso!','Mãos pra trás!','Acabou, parceiro.'],
  patrol:['Bom dia, cidadão.','Tudo tranquilo por aqui?','Circulando, pessoal.','Boa tarde.','Cuidado aí, viu?'],
  back:['Perdemos ele. Voltando pra viatura.','Base, o suspeito evadiu.','Vamos voltar.'],
  shot:['Atiraram na viatura!','Desce, desce!','Cobre! Cobre!']};
const COP_FOOT_TARGET={porto:4,vila:2,sertao:2};
let copMaintT=2;
const copsAll=()=>peds.filter(p=>p.role==='cop');
// rotas de calçada nas cidades menores (Porto usa a malha de quarteirões dos pedestres)
function copPatrolRoute(map){const O=MAPS[map].oz;
  if(map==='vila'){const z=O+(Math.random()<0.5?12.4:26.5);const r=[{x:-100,z},{x:-40,z},{x:30,z},{x:100,z}];return Math.random()<0.5?r:r.reverse();}
  if(map==='sertao'){const z=O+(Math.random()<0.5?-1:1)*CALCADA_SB.CAMINHO;const r=[{x:-95,z},{x:0,z},{x:95,z}];return Math.random()<0.5?r:r.reverse();}
  return null;}
function pushOut(p,r){for(const b of colliders){if(p.pos.x<b.minX-2||p.pos.x>b.maxX+2||p.pos.z<b.minZ-2||p.pos.z>b.maxZ+2)continue;const h=circleAABB(p.pos.x,p.pos.z,r||0.3,b);if(h){p.pos.x+=h.nx*h.pen;p.pos.z+=h.nz*h.pen;}}}
function spawnCop(x,z,opt){opt=opt||{};const map=regionOf(x,z),route=opt.state==='patrol'?copPatrolRoute(map):null;
  const p=spawnPed(x,z,Object.assign({look:mpick(COP_LOOKS),role:'cop'},route?{route}:{},opt.identity?{identity:opt.identity}:{}));
  p.speed=1.2+Math.random()*0.2;p.cop={car:opt.car||null,state:opt.state||'patrol',shootT:0.8+Math.random(),hold:0,sayT:0,map,foot:!!opt.foot,lead:opt.lead||null,provoked:0,seen:0};
  const gun=makeWeaponModel(3);gun.visible=false;p.hand.add(gun);p.gun=gun;p.recoil=0;pushOut(p,0.35);return p;}
// ---------- desembarque ----------
function carSides(v){return{lx:-Math.cos(v.heading),lz:Math.sin(v.heading)};}
function dismountPolice(v){if(!v||!v.police||!v.driver||v.dead||v===player.car)return null;
  v.driver=false;v.mode='parked';v.dismountT=0;v.crewOut=[];const {lx,lz}=carSides(v);
  for(const side of[1,-1]){const identity=side===1?vehicleDriverIdentity(v):vehiclePartnerIdentity(v);const p=spawnCop(v.pos.x+lx*1.8*side,v.pos.z+lz*1.8*side,{car:v,state:'pursue',identity});p.cop.seatIndex=side;p.group.rotation.y=v.heading;p.cop.seen=T;v.crewOut.push(p);}
  return v.crewOut[0];}
// atirar numa viatura: ela freia e a dupla desce
function policeCarShot(v){if(!v.driver||v.dead||v===player.car||v.dismountT>0)return;v.dismountT=0.55;v.mode='parked';
  setTimeout(()=>{if(v.crewOut&&v.crewOut[0]&&peds.includes(v.crewOut[0]))say(v.crewOut[0],mpick(COP_LINES.shot));},700);}
// o motorista "ejetado" de uma viatura é sempre a dupla policial (antes saíam pedestres comuns)
const _ejectDriverCiv=ejectDriver;
ejectDriver=function(v,opt){if(v&&v.police&&v.driver&&!v.dead&&v!==player.car){const p=dismountPolice(v);if(p)return p;}return _ejectDriverCiv(v,opt);};
function remountCar(v){v.crewOut=null;v.driver=true;v.dismountT=0;const map=regionOf(v.pos.x,v.pos.z);
  if(map==='porto'){setCivRoute(v);if(v.mode==='parked'){/* a viatura para torta na abordagem; sem isso ficava largada na avenida */setCivRoute(v,true);
    const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);if(v.mode==='civ'&&!trafficCanMove(v,v.pos.x+fx*3,v.pos.z+fz*3,v.heading))v.recRev=3;/* de frente para o meio-fio: dá ré antes de sair */}}else{v.mode='route';v.route=MAPS[map].route;v.ri=0;v.routeSpeed=10;}}
// ---------- comportamento ----------
function copHostile(p){const c=p.cop;return c.map===curMap&&!indoor&&player.hp>0&&player.down<=0&&uiMode!=='cutscene'&&(wanted>0||T<policeAlertUntil||c.provoked>T);}
function copArmed(p){return wanted>=2||T<policeAlertUntil||p.cop.provoked>T;}
function copLOS(a,b){V1.set(a.x,a.y+1.5,a.z);V2.set(b.x,b.y+1.2,b.z);const l=V1.distanceTo(V2);if(l<0.5)return true;V3.copy(V2).sub(V1).normalize();rayC.set(V1,V3);rayC.far=l;return !rayC.intersectObjects(solid,false).length;}
function copMove(p,tx,tz,sp,dt){const dx=tx-p.pos.x,dz=tz-p.pos.z,d=Math.hypot(dx,dz);if(d<0.05)return d;const s=Math.min(d,sp*dt);
  p.pos.x+=dx/d*s;p.pos.z+=dz/d*s;pushOut(p,0.3);p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*8);return d;}
function copShoot(p,f,d){p.hand.getWorldPosition(V1);p.recoil=1;
  enemyShot(V1.clone(),{chance:0.2+wanted*0.035+(d<10?0.1:0),dmg:5+wanted,col:0xffc080,vol:0.14*clamp(1-d/40,0.3,1),skipNear:0.4});
  if(!policeWarned){policeWarned=true;showMsg('⚠ A polícia está atirando!');}}
// chamado por updatePeds; devolve true quando controlou o policial neste quadro
function updateCop(p,dt,near){const c=p.cop;c.sayT-=dt;p.recoil=Math.max(0,p.recoil-dt*6);
  const f=worldFocus(),dx=f.x-p.pos.x,dz=f.z-p.pos.z,d=Math.hypot(dx,dz)||0.01;let sp=0,pose='none',run=false;
  if(copHostile(p)&&(d<46||(c.state==='pursue'&&d<95))){
    if(c.state!=='pursue'){c.state='pursue';p.task=null;p.state='walk';}
    if(c.sayT<=0&&d<30){say(p,mpick(d<4?COP_LINES.stop:COP_LINES.chase));c.sayT=3.5+Math.random()*2;}
    const armed=copArmed(p);p.gun.visible=armed;pose=armed?'pistol':'none';
    const los=d<60&&copLOS(p.pos,f);if(los)c.seen=T;
    if(c.hold>0){c.hold-=dt;p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*10);}
    else{
      if(armed&&los&&d>4.5&&d<32){c.shootT-=dt;if(c.shootT<=0){c.shootT=1.0+Math.random()*1.0;c.hold=0.55;copShoot(p,f,d);}}
      const goal=player.car?2.6:1.1;if(d>goal){sp=d>7?4.7:3.0;run=sp>3;copMove(p,f.x,f.z,sp,dt);}
      else p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*10);}
    p.pos.y=groundY(p.pos.x,p.pos.z);if(near)animPerson(p,dt,{speed:sp,run,pose,recoil:p.recoil});return true;}
  p.gun.visible=false;
  if(c.state==='pursue'){c.state='return';if(c.sayT<=0){say(p,mpick(COP_LINES.back));c.sayT=8;}}
  if(c.state==='return'){const v=c.car;
    if(v&&vehicles.includes(v)&&!v.dead&&v.burn<=0&&v!==player.car&&v.crewOut){const {lx,lz}=carSides(v),side=p.cop.seatIndex||(v.crewOut.indexOf(p)===0?1:-1);
      const tx=v.pos.x+lx*1.5*side,tz=v.pos.z+lz*1.5*side,dd=copMove(p,tx,tz,2.4,dt);
      if(dd<0.6){if(side===1)assignDriverFromPed(v,p);else assignPartnerFromPed(v,p);v.crewOut=v.crewOut.filter(o=>o!==p);removePed(p);if(!v.crewOut.some(o=>peds.includes(o)))remountCar(v);return true;}
      sp=2.4;p.pos.y=groundY(p.pos.x,p.pos.z);if(near)animPerson(p,dt,{speed:sp});return true;}
    // sem viatura: vira patrulha a pé (ou some quando estiver longe)
    c.car=null;c.state='patrol';const r=copPatrolRoute(c.map);if(r){p.route=r;p.ri=0;p.tgt=r[0];}else if(c.map==='porto')assignPedPath(p);}
  // dupla: o segundo policial acompanha o parceiro
  if(c.lead){const L=c.lead;if(!peds.includes(L)||L.down>0||L.cop.state!=='patrol'){c.lead=null;const r=copPatrolRoute(c.map);if(r){p.route=r;p.ri=0;p.tgt=r[0];}else if(c.map==='porto')assignPedPath(p);return false;}
    const ry=L.group.rotation.y;let tx=L.pos.x+Math.cos(ry)*1.15,tz=L.pos.z-Math.sin(ry)*1.15;const dd=Math.hypot(tx-p.pos.x,tz-p.pos.z);
    // ficou para trás: segue o rastro do parceiro (contorna o que ele contornou) em vez de ir em linha reta
    const tr=L.cop.trail||[];if(dd>2.2&&tr.length){let bi=0,bd=1e9;tr.forEach((q,i)=>{const e=Math.hypot(q.x-p.pos.x,q.z-p.pos.z);if(e<bd){bd=e;bi=i;}});const q=tr[Math.min(tr.length-1,bd<0.8?bi+1:bi)];tx=q.x;tz=q.z;}
    if(dd>0.25){sp=dd>3?3.2:Math.min(L.speed*1.15,dd*3);copMove(p,tx,tz,sp,dt);}else p.group.rotation.y+=wrapAng(ry-p.group.rotation.y)*Math.min(1,dt*4);
    // empacou num obstáculo e ninguém está vendo: reaparece no rastro logo atrás do líder
    if(dd>2.5){if(c.lastDD!=null&&dd>c.lastDD-0.02)c.stuck=(c.stuck||0)+dt;else c.stuck=0;}else c.stuck=0;c.lastDD=dd;
    if(c.stuck>1&&tr.length>3&&(!p.group.visible||Math.hypot(p.pos.x-camera.position.x,p.pos.z-camera.position.z)>35)){const q=tr[tr.length-3];p.pos.x=q.x;p.pos.z=q.z;c.stuck=0;}
    p.pos.y=groundY(p.pos.x,p.pos.z);if(near)animPerson(p,dt,{speed:sp,run:sp>3});return true;}
  if(d<3.2&&!player.car&&c.sayT<=0&&!c.lead){say(p,mpick(COP_LINES.patrol));c.sayT=25;}
  // o líder da dupla deixa um rastro para o parceiro
  c.trailT=(c.trailT||0)-dt;if(c.trailT<=0){c.trailT=0.35;const tr=c.trail||(c.trail=[]);const last=tr[tr.length-1];if(!last||Math.hypot(last.x-p.pos.x,last.z-p.pos.z)>0.4){tr.push({x:p.pos.x,z:p.pos.z});if(tr.length>30)tr.shift();}}
  return false;}
// voz de prisão a pé: policial colado no jogador parado (ou ao lado do carro parado)
function footArrest(f){for(const p of peds){if(p.role!=='cop'||p.down>0||p.cop.state!=='pursue')continue;const d=Math.hypot(p.pos.x-f.x,p.pos.z-f.z);
    if(player.car?(d<3.3&&Math.abs(player.car.speed)<2):(d<1.8&&Math.hypot(player.vel.x,player.vel.z)<2.2)){if(p.cop.sayT<=1){say(p,mpick(COP_LINES.arrest));p.cop.sayT=3;}return true;}}return false;}
function copsChasing(f,r){return peds.some(p=>p.role==='cop'&&p.down<=0&&p.cop.state==='pursue'&&Math.hypot(p.pos.x-f.x,p.pos.z-f.z)<r);}
function activeCrews(){return vehicles.filter(v=>v.crewOut&&v.crewOut.some(p=>peds.includes(p)&&p.down<=0)).length;}
// ---------- atualização geral ----------
function updateCops(dt){const f=worldFocus();
  for(const v of vehicles){if(!v.police)continue;
    if(v.dismountT>0){v.dismountT-=dt;if(v.dismountT<=0&&v.driver&&!v.dead&&Math.abs(v.speed)<6)dismountPolice(v);else if(v.dismountT<=0&&v.driver)v.dismountT=0.15;}
    // perseguição: viatura que encosta perto do jogador a pé (ou do carro parado) desembarca a dupla
    if(wanted>0&&v.mode==='chase'&&!v.target&&v.driver&&!v.dead&&v.burn<=0){const d=Math.hypot(v.pos.x-f.x,v.pos.z-f.z);
      if(player.car){if(Math.abs(v.speed)<3.5&&Math.abs(player.car.speed)<1.5&&d<10)dismountPolice(v);v.footT=0;}
      else{// jogador a pé: a viatura encosta e a dupla desce, deixando o carro parado ali
        v.footT=d<45?(v.footT||0)+dt:0;
        if(d<26&&Math.abs(v.speed)<6||v.footT>4&&Math.abs(v.speed)<11)dismountPolice(v);}}
    // viatura de patrulha que passa perto do procurado a pé também para e desembarca
    if(wanted>0&&!player.car&&v.driver&&!v.dead&&v.burn<=0&&!v.dismountT&&(v.mode==='civ'||v.mode==='route')&&!v.rideCar&&v!==player.car){const d=Math.hypot(v.pos.x-f.x,v.pos.z-f.z);
      if(d<22){v.dismountT=0.5;v.mode='parked';}}
    // equipe que ficou muito longe ou noutra cidade volta para a viatura sem ninguém ver
    if(v.crewOut&&!v.dead&&v!==player.car&&wanted===0&&T>policeAlertUntil){const far=v.crewOut.every(p=>!peds.includes(p)||Math.hypot(p.pos.x-f.x,p.pos.z-f.z)>90||p.cop.map!==curMap);
      if(far&&focusDist(v.pos.x,v.pos.z)>70){v.crewOut.forEach(p=>{if(peds.includes(p))removePed(p);});remountCar(v);}}}
  // policiais sem viatura e sem patrulha atribuída somem longe do jogador; patrulhas a pé mantidas por cidade
  for(const p of copsAll()){const c=p.cop;if(c.foot||c.car||c.state==='pursue')continue;if(c.map!==curMap||Math.hypot(p.pos.x-f.x,p.pos.z-f.z)>80)removePed(p);}
  copMaintT-=dt;if(copMaintT>0)return;copMaintT=4;
  const map=curMap,have=copsAll().filter(p=>p.cop.foot&&p.cop.map===map).length;if(have>=COP_FOOT_TARGET[map])return;
  const spot=footPatrolSpot(map,f);if(!spot)return;
  const a=spawnCop(spot.x,spot.z,{state:'patrol',foot:true}),b=spawnCop(spot.x+0.9,spot.z,{state:'patrol',foot:true,lead:a});b.route=null;}
function footPatrolSpot(map,f){for(let k=0;k<12;k++){let x,z;
    if(map==='porto'){const bi=Math.floor(Math.random()*5),bj=Math.floor(Math.random()*5),c=cornerPos(bi,bj,Math.floor(Math.random()*4));x=c.x;z=c.z;}
    else{const r=copPatrolRoute(map);const q=mpick(r);x=q.x;z=q.z;}
    if(Math.hypot(x-f.x,z-f.z)>55)return{x,z};}return null;}
function installCops(){for(const m of['porto','vila','sertao']){const n=COP_FOOT_TARGET[m]/2;for(let i=0;i<n;i++){let x,z;
    if(m==='porto'){const c=cornerPos(1+i*2,1+(i%2)*2,i%4);x=c.x;z=c.z;}else{const q=copPatrolRoute(m)[0];x=q.x+i*20;z=q.z;}
    const a=spawnCop(x,z,{state:'patrol',foot:true});spawnCop(x+0.9,z,{state:'patrol',foot:true,lead:a}).route=null;}}}
