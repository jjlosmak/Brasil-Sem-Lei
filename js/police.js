'use strict';
// ===================== POLÍCIA: estrelas por tempo de perseguição, patrulhas, outros criminosos =====================
// segundos de perseguição ativa necessários para subir de N para N+1 estrelas
const STAR_TIME=[0,45,60,75,95];
let polTimer=0,patrolT=5,evT=40,ev=null;
function crime(sev,text){if(crimeCD>0&&wanted>0)return;crimeCD=1.0;
  if(wanted===0){wanted=1;heat=0;evade=-8;showMsg('🚨 '+(text||'Crime!')+' Procurado ★');beep(660,0.1,'square',0.08);}
  else{heat+=sev*5;evade=Math.min(evade,0);if(text)showMsg('🚨 '+text);}}
function spawnPoliceFar(minD,mode){if(curMap!=='porto')return spawnPoliceMap(minD,mode);const f=worldFocus();const far=NODES.map((n,i)=>({i,d:Math.hypot(n.x-f.x,n.z-f.z)})).filter(o=>o.d>minD&&o.d<minD+110);
  if(!far.length)return null;const o=mpick(far),A=o.i,B=mpick(NODES[A].n),a=NODES[A];if(!freeSpot(a.x,a.z,7))return null;
  const v=spawnVehicle({x:a.x,z:a.z,heading:Math.atan2(-(NODES[B].x-a.x),-(NODES[B].z-a.z)),mode,type:'police',A,B,wp:[segPt(A,B,LANE,true)]});v.driver=true;return v;}
function updateWanted(dt){
  if(crimeCD>0)crimeCD-=dt;
  const chase=vehicles.filter(v=>v.mode==='chase'&&!v.target),want=wanted;
  polTimer-=dt;
  if(chase.length<want&&polTimer<=0){polTimer=2.5;const patrol=vehicles.find(v=>v.police&&v.mode==='civ'&&!v.dead&&v.driver);
    if(patrol){patrol.mode='chase';patrol.target=null;patrol.B=null;}else spawnPoliceFar(70,'chase');}
  if(chase.length>want)chase.slice(want).forEach(setCivRoute);
  if(wanted>0){const f=worldFocus();let near=false,close=false;
    for(const v of chase){const d=Math.hypot(v.pos.x-f.x,v.pos.z-f.z);if(d<70)near=true;
      if(player.car){if(d<8.5&&Math.abs(player.car.speed)<2.5)close=true;}else if(d<6&&Math.abs(v.speed)<6)close=true;}
    if(near){evade=Math.min(evade,0);heat+=dt;
      if(wanted<5&&heat>=STAR_TIME[wanted]){wanted++;heat=0;showMsg('🚨 A perseguição esquentou! '+'★'.repeat(wanted));beep(520,0.15,'square',0.1);setTimeout(()=>beep(780,0.2,'square',0.1),160);}}
    else{evade+=dt;if(evade>10+wanted*3){wanted=0;heat=0;evade=0;showMsg('😎 Você despistou a polícia!');}}
    bustT=close?bustT+dt:Math.max(0,bustT-dt);if(bustT>2.2)busted();}
  else{bustT=0;heat=0;}
  patrolT-=dt;if(patrolT<=0){patrolT=15;if(vehicles.filter(v=>v.police&&!v.dead).length<3)spawnPoliceFar(90,'civ');}
  updateCrimeEvents(dt);}
function busted(){missionFail();showBig('PRESO!','#4aa3ff');const lost=Math.floor(money*0.2);money-=lost;showMsg('A polícia te pegou. Multa de $'+lost);
  wanted=0;heat=0;evade=0;bustT=0;if(player.car)exitCar();vehicles.forEach(v=>{if(v.mode==='chase'&&!v.target)setCivRoute(v);});respawnHome();}
// ---------- polícia x outros criminosos ----------
function updateCrimeEvents(dt){
  if(ev){ev.t+=dt;const f=ev.fug,c=ev.cop;
    if(!vehicles.includes(f)||f.dead||!vehicles.includes(c)||c.dead||f===player.car||c===player.car){if(vehicles.includes(c)&&c.target)setCivRoute(c);if(vehicles.includes(f)&&f.fleeing&&f!==player.car)setCivRoute(f);ev=null;return;}
    if(ev.arrested){ev.arrestT-=dt;if(ev.arrestT<=0){setCivRoute(c);ev=null;}return;}
    const d=Math.hypot(f.pos.x-c.pos.x,f.pos.z-c.pos.z);ev.close=d<7?ev.close+dt:Math.max(0,ev.close-dt*0.5);
    if(ev.close>1.2||(d<9&&Math.abs(f.speed)<3)){f.fleeing=false;f.mode='parked';f.speed*=0.3;c.target=null;c.mode='parked';c.speed*=0.3;ev.arrested=true;ev.arrestT=7;
      if(f.driver){const p=ejectDriver(f,{flee:0});p.state='handsup';p.timer=6.5;say(p,'Tá bom! Eu me rendo!');setTimeout(()=>{if(peds.includes(p)&&p.down<=0){smokePuff(p.pos.x,1,p.pos.z,0.4);removePed(p);}},7000);}
      say(c,'Polícia! Mãos pra cima!');}
    else if(ev.t>75){setCivRoute(f);setCivRoute(c);ev=null;}
    return;}
  if(wanted>0||mission)return;evT-=dt;if(evT>0)return;evT=55+Math.random()*60;
  const cands=vehicles.filter(v=>v.mode==='civ'&&!v.police&&v.driver&&!v.dead&&!v.isBoss);
  const near=cands.filter(v=>{const d=focusDist(v.pos.x,v.pos.z);return d>35&&d<130;});if(!near.length)return;
  const f=mpick(near);f.fleeing=true;f.fleeSpeed=17;f.panic=0;
  let c=vehicles.find(v=>v.police&&v.mode==='civ'&&!v.dead&&v.driver);if(!c){const n=nearestNode(f.pos.x,f.pos.z),a=NODES[n];if(freeSpot(a.x,a.z,7)){c=spawnVehicle({x:a.x,z:a.z,heading:0,mode:'civ',type:'police'});}}
  if(!c){f.fleeing=false;return;}
  c.mode='chase';c.target=f;c.B=null;c.direct=false;ev={fug:f,cop:c,t:0,close:0,arrested:false};
  showMsg('📻 Rádio: a polícia está perseguindo um suspeito por perto!');}
