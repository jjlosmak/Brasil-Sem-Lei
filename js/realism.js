'use strict';
// =====================================================================================
//  REALISMO (pedido de 28/11/2026, tarde)
//  · Ônibus: maior, rodas com desenho (dá para ver girando), portas que abrem no ponto,
//    passageiros sentados lá dentro, Lucas sentado como passageiro (não no lugar do
//    motorista) e desembarque andando pelos degraus até a calçada.
//  · Chuva: cada pedestre reage de um jeito — guarda-chuva, capa de chuva, pasta ou
//    bolsa na cabeça correndo, ou abrigo.
// =====================================================================================
// ---------- rodas dos pesados com desenho em pixel (o giro aparece) ----------
const _mkWheelR=mkWheel;
mkWheel=function(g,x,y,z,r,w){const W=_mkWheelR(g,x,y,z,r,w),t=W.w;t.material=[TREAD_MAT,SIDEWALL_MAT,SIDEWALL_MAT];
  if(t.children[0])t.children[0].visible=false;const s=1/t.scale.y,pl=new THREE.Mesh(new THREE.PlaneGeometry(0.62*s,0.62*s).rotateY(x>0?Math.PI/2:-Math.PI/2),rimMat('steel',0xd8dcdf));
  pl.position.x=(x>0?1:-1)*(0.27/2+0.006);t.add(pl);W.renderRimGeometry=pl.geometry;return W;};
// ---------- ônibus maior, portas e passageiros ----------
const BUS_SCALE={x:1.1,y:1.16,z:1.08};
const _makeCarR=makeCar;
makeCar=function(type,color){const p=_makeCarR(type,color);if(type==='bus'){p.group.scale.set(BUS_SCALE.x,BUS_SCALE.y,BUS_SCALE.z);p.L*=BUS_SCALE.z;
    // Somente o plano particular registrado por mkWheel é do ônibus.
    // Pneu, aro interno e material do desenho continuam compartilhados.
    rememberVehicleRender(p.group,...p.wheels.map(w=>w.renderRimGeometry));
    p.doors=p.det.children.filter(m=>m.geometry&&m.geometry.parameters&&m.geometry.parameters.width===0.05&&m.geometry.parameters.height===2.1);p.doors.forEach(d=>{d.userData.z0=d.position.z;});
    // passageiros sentados (aparecem conforme a lotação)
    p.pax=[];const z0=-11.5/2;for(let z=z0+2.2;z<11.5/2-1;z+=1.1)for(const x of[-0.75,0.75]){const pp=makePerson(Object.assign(randomLook(),{hat:null}));pp.group.position.set(x,0.86,z+0.05);pp.group.scale.setScalar(0.8);pp.legL.rotation.x=pp.legR.rotation.x=1.45;pp.armL.rotation.x=pp.armR.rotation.x=0.35;pp.group.traverse(m=>{if(m.isMesh)m.castShadow=false;});pp.group.visible=false;p.det.add(pp.group);p.pax.push(pp);}
    p.paxN=0;}return p;};
function setBusPax(v,n){const P=v.parts;if(!P.pax)return;P.paxN=clamp(n,0,P.pax.length);const order=v.paxOrder||(v.paxOrder=P.pax.map((_,i)=>i).sort(()=>Math.random()-0.5));P.pax.forEach((pp,i)=>{pp.group.visible=order.indexOf(i)<P.paxN;});}
function setBusDoors(v,open,dt){const P=v.parts;if(!P.doors)return;v.doorK=clamp((v.doorK||0)+(open?dt:-dt)*2.2,0,1);P.doors.forEach(d=>{d.position.z=d.userData.z0+0.5*v.doorK;d.position.x=2.45/2+0.01+0.06*v.doorK;});}
// lotação dos ônibus da linha: começa com gente e muda em cada ponto
const _busArriveR=busArrive;
busArrive=function(v){_busArriveR(v);if(v.paxCount==null)v.paxCount=4+Math.floor(Math.random()*6);};
const _busPassengersR=busPassengers;
busPassengers=function(v,dt){const b=v.bus,beforeA=b.alight,beforeB=b.board.length;_busPassengersR(v,dt);if(v.paxCount==null)v.paxCount=5;
  if(b.alight<beforeA)v.paxCount=Math.max(0,v.paxCount-1);if(b.board.length<beforeB)v.paxCount++;setBusPax(v,v.paxCount);};
// motorista continua sendo o motorista quando o Lucas é passageiro (ônibus e VaiJá)
addEventListener('DOMContentLoaded',()=>{const _uo=updateOccupants;updateOccupants=function(dt){const pc=player.car;if(pc&&pc.autopilot){player.car=null;try{_uo(dt);}finally{player.car=pc;}}else _uo(dt);};});
// Lucas sentado no banco do passageiro
let busRiderModel=null,busRiderLook='';
function updateRiderSeat(){const v=player.car;if(!v||!v.autopilot){if(busRiderModel&&busRiderModel.group.parent)busRiderModel.group.parent.remove(busRiderModel.group);return;}
  const key=JSON.stringify(player.look);if(!busRiderModel||busRiderLook!==key){if(busRiderModel&&busRiderModel.group.parent)busRiderModel.group.parent.remove(busRiderModel.group);busRiderModel=makePerson(player.look);busRiderLook=key;}
  const P=v.parts,par=v.type==='bus'?P.det:P.bg;if(busRiderModel.group.parent!==par){par.add(busRiderModel.group);busRiderModel.legL.rotation.x=busRiderModel.legR.rotation.x=1.45;busRiderModel.armL.rotation.x=busRiderModel.armR.rotation.x=0.6;busRiderModel.group.traverse(m=>{if(m.isMesh)m.castShadow=false;});}
  if(v.type==='bus'){busRiderModel.group.scale.setScalar(0.8);busRiderModel.group.position.set(0.75,0.86,-11.5/2+2.25);}else{const S=P.seat||{x:-0.42,y:1.48,z:0.2};busRiderModel.group.scale.setScalar(0.72);busRiderModel.group.position.set(-S.x,S.y-1.24,S.z+0.06);}
  busRiderModel.group.rotation.y=0;}
// desembarque: porta abre, Lucas desce os degraus e chega à calçada
const BUS_EXIT={on:false,t:0,a:null,b:null,h:0};
const _leaveBusR=leaveBus;
leaveBus=function(){const v=BUS.rider;if(!v)return;const inD=busDoor(v,-0.9),outD=busDoor(v,1.4);_leaveBusR();BUS_EXIT.on=true;BUS_EXIT.t=0;BUS_EXIT.a={x:inD.x,z:inD.z,y:0.75};BUS_EXIT.b={x:outD.x,z:outD.z,y:groundY(outD.x,outD.z)+0.02};
  BUS_EXIT.h=Math.atan2(-(outD.x-inD.x),-(outD.z-inD.z));player.pos.set(inD.x,0.75,inD.z);player.group.rotation.y=BUS_EXIT.h;if(!uiMode)uiMode='busexit';};
function updateBusExit(dt){if(!BUS_EXIT.on)return;BUS_EXIT.t+=dt;const k=Math.min(1,BUS_EXIT.t/1.25),A=BUS_EXIT.a,B=BUS_EXIT.b;
  const step=k<0.35?0:k<0.7?0.5:1,y=A.y+(B.y-A.y)*step;player.pos.set(A.x+(B.x-A.x)*k,y,A.z+(B.z-A.z)*k);player.group.rotation.y=BUS_EXIT.h;player.vel.set(0,0,0);animPerson(player,dt,{speed:1.6});
  if(k>=1){BUS_EXIT.on=false;if(uiMode==='busexit')uiMode=null;player.onGround=true;}}
// ---------- chuva: guarda-chuva, capa, pasta na cabeça ou abrigo ----------
const CAPA_MATS=[new THREE.MeshLambertMaterial({color:0xf2d230,transparent:true,opacity:0.88}),new THREE.MeshLambertMaterial({color:0x2e86de,transparent:true,opacity:0.85}),new THREE.MeshLambertMaterial({color:0xe8eef2,transparent:true,opacity:0.55})];
function setCapa(p,on){if(on&&!p.capa){const m=mpick(CAPA_MATS),c=new THREE.Group();const b=new THREE.Mesh(G(0.66,0.95,0.44),m);b.position.set(0,1.18,0);c.add(b);const h=new THREE.Mesh(G(0.56,0.42,0.56),m);h.position.set(0,1.98,0.02);c.add(h);
    const s=new THREE.Mesh(G(0.7,0.5,0.46),m);s.position.set(0,0.55,0);c.add(s);p.group.add(c);p.capa=c;}if(p.capa)p.capa.visible=on;}
function setPasta(p,on){if(on&&!p.pasta){const c=new THREE.Group();const m=mpick([M(0x3a2a1a),M(0x1c1c1e),M(0x8a5a33,'trunk'),M(0x2e86de)]);const b=new THREE.Mesh(G(0.62,0.12,0.42),m);c.add(b);c.position.set(0,2.18,-0.02);p.group.add(c);p.pasta=c;}
  if(p.pasta)p.pasta.visible=on;}
updateRainLife=function(dt){rainT-=dt;if(rainT>0)return;rainT=0.5;const raining=Wc.rain>0.35,cx=camera.position.x,cz=camera.position.z;
  for(const p of peds){if(p.role!=='civ'||p.worker||p.down>0||p.inside)continue;if(Math.abs(p.pos.x-cx)>80||Math.abs(p.pos.z-cz)>80)continue;
    if(raining){if(!p.rainPlan&&(p.state==='walk'||p.state==='waitCross')){const r=Math.random();p.rainPlan=r<0.38?'umb':r<0.58?'capa':r<0.8?'pasta':'shelter';
        if(p.rainPlan==='shelter'){let best=null,bd=50;for(const s of SHELTERS){if(regionOf(s.x,s.z)!==regionOf(p.pos.x,p.pos.z)||s.n>=4)continue;const d=Math.hypot(s.x-p.pos.x,s.z-p.pos.z);if(d<bd){bd=d;best=s;}}
          if(best){best.n++;p.shelter=best;const k=best.n;p.state='static';p.home={x:best.x+((k%2)?0.6:-0.6)*Math.ceil(k/2)*0.7,z:best.z+(k>2?0.5:0),face:Math.random()*6};}else p.rainPlan='pasta';}}
      if(p.rainPlan==='umb')setUmbrella(p,true);if(p.rainPlan==='capa'){setCapa(p,true);p.umb=true;}if(p.rainPlan==='pasta')setPasta(p,true);}
    else if(p.rainPlan){if(p.shelter){p.shelter.n=Math.max(0,p.shelter.n-1);p.shelter=null;p.home=null;p.state='walk';leaveTask(p);}setUmbrella(p,false);setCapa(p,false);setPasta(p,false);p.umb=false;p.rainPlan=null;}}};
// braços levantados segurando a pasta (depois da animação normal)
function holdPastaArms(){for(const p of peds){if(!p.pasta||!p.pasta.visible||!p.group.visible)continue;for(const a of[p.armL,p.armR])if(a){a.rotation.x=-2.75;a.rotation.z=0;}if(p.armL)p.armL.rotation.z=-0.25;if(p.armR)p.armR.rotation.z=0.25;
    for(const f of[p.elbowL,p.elbowR])if(f){f.rotation.x=-0.5;f.rotation.z=0;}}}
// ---------- atualização ----------
const _updatePhoneR=updatePhone;
updatePhone=function(dt){_updatePhoneR(dt);if(!started)return;for(const v of BUS.buses){setBusDoors(v,v.bus&&v.bus.state==='dwell'&&Math.abs(v.speed)<0.5,dt);if(v.paxCount==null){v.paxCount=3+Math.floor(Math.random()*6);setBusPax(v,v.paxCount);}}
  updateRiderSeat();updateBusExit(dt);holdPastaArms();};
