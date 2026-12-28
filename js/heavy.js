'use strict';
// =====================================================================================
//  MOTOS, CAMINHÕES, ÔNIBUS E CARRETA + FÍSICA POR VEÍCULO
//  - física: cada veículo tem massa, tração, frenagem, resposta de direção e aderência
//  - motos inclinam nas curvas e mostram o piloto (o próprio Lucas quando é ele)
//  - carreta com reboque articulado que segue o cavalo mecânico
// =====================================================================================
Object.assign(MAKERS,{
  rota:{name:'Rota Motos',col:'#ff3b30',bg:'#111',letter:'R',desc:'Motos populares e esportivas'},
});
Object.assign(CATALOG,{
  moto:{maker:'rota',model:'CG Trabalho 160',cat:'Moto popular',price:16000,speed:27,accel:1.25,mass:140,seats:2,drive:'moto'},
  moto_sport:{maker:'rota',model:'Faísca 600R',cat:'Moto esportiva',price:62000,speed:42,accel:2.0,mass:190,seats:2,drive:'moto'},
  scooter:{maker:'eon',model:'Zip E',cat:'Scooter elétrica',price:14000,speed:20,accel:1.3,mass:100,seats:1,drive:'moto',ev:true,range:90},
  moto_ent:{maker:'rota',model:'CG Entrega',cat:'Moto de entregador',price:17000,speed:25,accel:1.1,mass:160,seats:1,drive:'moto'},
  truck:{maker:'titan',model:'Baú 1318',cat:'Caminhão de entregas',price:320000,speed:22,accel:0.42,mass:9000,seats:2,drive:'truck'},
  bus:{maker:'titan',model:'Urbano 17.230',cat:'Ônibus urbano',price:650000,speed:20,accel:0.38,mass:12000,seats:40,drive:'truck'},
  carreta:{maker:'titan',model:'Estradeiro 540',cat:'Carreta (cavalo + reboque)',price:780000,speed:24,accel:0.35,mass:16000,seats:2,drive:'truck'},
  ambulance:{maker:'titan',model:'Resgate',cat:'Ambulância',price:0,speed:30,accel:0.8,mass:3200,seats:4,drive:'fwd'},
});
['moto','moto_sport','scooter','moto_ent','truck','bus','carreta','ambulance'].forEach(k=>{BASE_SPEED[k]=CATALOG[k].speed;});
CAR_SPECS.ambulance=Object.assign({},CAR_SPECS.van,{dark:0});
const DRIVE_DEFAULT={sedan:'fwd',taxi:'fwd',police:'rwd',hatch:'fwd',ev:'awd',suv:'awd',pickup:'rwd',sports:'rwd',muscle:'rwd',fusca:'rwd',kombi:'rwd',van:'rwd'};
const isMoto=t=>CATALOG[t]&&CATALOG[t].drive==='moto';
const isHeavy=t=>CATALOG[t]&&CATALOG[t].drive==='truck';
// parâmetros físicos derivados da massa e da tração
function physFor(type){const c=CATALOG[type]||CATALOG.sedan,m=c.mass||1300,drive=c.drive||DRIVE_DEFAULT[type]||'fwd',r=1300/m;
  if(drive==='moto')return{brake:0.85,turn:1.35,steer:1.5,grip:0.95,drift:1.0,coast:1.2,wetK:1.5,lean:1};
  if(drive==='truck')return{brake:0.42,turn:Math.max(0.42,Math.pow(r,0.18)),steer:0.55,grip:0.9,drift:1.05,coast:0.6,wetK:1.2,heavy:1};
  return{brake:clamp(Math.pow(r,0.3),0.7,1.15),turn:clamp(Math.pow(r,0.15),0.85,1.1),steer:1,grip:drive==='awd'?1.08:1,drift:drive==='rwd'?1.9:drive==='awd'?1.5:1.35,coast:1,wetK:drive==='awd'?0.7:1};}
// substitui a física única de antes: mesma interface, comportamento por veículo
driveCar=function(c,thr,steer,hb,dt,boost){const P=c.phys||(c.phys=physFor(c.type));
  const dirt=ruaSurface(c.pos.x,c.pos.z)==='terra',offroad=P.grip>1||c.type==='pickup';
  const traction=dirt?(offroad?.88:.76)*(1-.18*wet):1;
  const grip=(1-0.35*wet*P.wetK)*Math.min(1.25,c.gripMul||1)*P.grip*traction,acc=14*(c.accelMul||1);
  let maxF=c.maxSpeed*(dirt?(offroad?.88:.73):1),a=acc;
  if(boost&&c.nitro>0&&thr>0){a*=2.3;maxF+=14;c.nitro=Math.max(0,c.nitro-dt);c.boosting=true;}else c.boosting=false;
  if(!c.boosting&&c.nitroMax>0)c.nitro=Math.min(c.nitroMax,c.nitro+dt*0.12);
  const br=26*P.brake;
  if(thr>0){if(c.speed<0)c.speed+=br*grip*dt;else c.speed+=a*grip*thr*dt*Math.max(0,1-c.speed/maxF);}
  else if(thr<0){if(c.speed>0.5)c.speed-=br*grip*dt*(-thr);else{c.speed+=9*thr*dt*(P.heavy?0.5:1);if(c.speed<-(P.heavy?5:10))c.speed=-(P.heavy?5:10);}}
  else c.speed-=Math.sign(c.speed)*Math.min(Math.abs(c.speed),4*P.coast*dt);
  if(c.speed>maxF+0.5)c.speed-=8*dt;
  if(dirt)c.speed*=Math.exp(-dt*(offroad?.06:.11));
  if(hb)c.speed-=Math.sign(c.speed)*Math.min(Math.abs(c.speed),15*grip*dt*(P.heavy?0.6:1));
  if(c===player.car&&!c.autopilot&&steer===0)c.steer=0;
  else c.steer+=(steer-c.steer)*Math.min(1,dt*7*P.steer*(1-0.4*wet));
  const sp=Math.abs(c.speed),turn=c.steer*2.3*P.turn*Math.min(1,sp/5)/(1+sp/(28*grip))*(hb?P.drift+wet*0.6:1)*(1-0.12*wet)*(c.speed>=0?1:-1);
  const followsRoute=(c.busLine||c.ruaLocal)&&c.mode==='route'&&Number.isFinite(c.routeHeading)&&usesTrafficLanes(c)
    &&Math.abs(wrapAng(c.routeHeading-c.heading))<(c.ruaLocal?1.25:.9);
  let heading=followsRoute?c.heading+clamp(wrapAng(c.routeHeading-c.heading),-dt*1.1,dt*1.1):c.heading+turn*dt;
  const movement=followsRoute?c.routeHeading:heading;
  let x=c.pos.x-Math.sin(movement)*c.speed*dt,z=c.pos.z-Math.cos(movement)*c.speed*dt;
  const inPorto=c===player.car&&c.mode==='player'&&!c.autopilot&&curMap==='porto'&&!indoor
    // O laboratório urbano exibe Porto com o traçado da cidade, como a
    // campanha. O laboratório individual mantém a pista sintética/legada.
    &&(typeof labMode==='undefined'||!labMode
      ||(typeof cityTrafficLabMode!=='undefined'&&cityTrafficLabMode));
  let cameraCorrection=0;
  if(inPorto&&c.speed!==0){
    ({x,z,heading}=passoManualPorto(c.pos.x,c.pos.z,c.heading,turn*dt,c.speed*dt));
    cameraCorrection=wrapAng(heading-c.heading-turn*dt);
  }
  if((x!==c.pos.x||z!==c.pos.z)&&usesTrafficLanes(c)){
    const samples=Math.ceil(Math.hypot(x-c.pos.x,z-c.pos.z)/.6);
    for(let i=1;i<=samples;i++){
      const t=i/samples;
      if(trafficCanMove(c,lerp(c.pos.x,x,t),lerp(c.pos.z,z,t),lerp(c.heading,heading,t)))continue;
      c.speed=0;c.steer=0;c.turnRate=0;c.travado=true;return;
    }
  }
  c.travado=false;
  c.turnRate=turn;c.heading=heading;c.pos.x=x;c.pos.z=z;
  return cameraCorrection;};

// ---------- peças comuns ----------
function baseParts(g,bg,det,L){const beam=new THREE.Mesh(beamGeo,beamMat);beam.position.set(0,0.06,-L/2-5);beam.renderOrder=1;g.add(beam);
  const hood=new THREE.Object3D();hood.position.set(0,1,-L/2+0.6);bg.add(hood);const exhaust=new THREE.Object3D();exhaust.position.set(0.4,0.4,L/2);bg.add(exhaust);
  const spoiler=new THREE.Group();spoiler.visible=false;bg.add(spoiler);
  const neon=new THREE.Mesh(new THREE.PlaneGeometry(2,L+1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0x00e5ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.95}));
  neon.position.y=0.06;neon.visible=false;neon.renderOrder=1;g.add(neon);rememberVehicleRender(g,neon.geometry,neon.material);return{beam,hood,exhaust,spoiler,neon};}
function mkWheel(g,x,y,z,r,w){const pv=new THREE.Group();pv.position.set(x,y,z);g.add(pv);const s=r/0.38;
  const t=new THREE.Mesh(tireGeo,TIRE_MAT);t.scale.set(w/0.27,s,s);t.castShadow=true;pv.add(t);const rim=new THREE.Mesh(rimGeo,RIM_MAT);t.add(rim);return{pv,w:t};}

// ---------- MOTO ----------
const MOTO_STYLE={moto:{tank:1,L:2.16},moto_sport:{tank:1,fair:1,L:2.25},scooter:{step:1,L:1.98},moto_ent:{tank:1,box:1,L:2.16}};
function makeMoto(type,color){const S=MOTO_STYLE[type],g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const body=M(color),bodyMeshes=[];
  const add=(w,h,d,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(G(w,h,d),m);me.position.set(x,y,z);me.castShadow=cast!==false;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  const L=S.L,r=S.step?0.28:0.35,seatY=S.step?0.85:0.93;
  const front=mkWheel(g,0,r,-L/2+r,r,0.14),rear=mkWheel(g,0,r,L/2-r,r,S.fair?0.22:0.17);
  front.radius=rear.radius=r;
  front.steerRatio=1;
  rear.steerRatio=0;
  add(0.1,0.1,L-0.9,TRIM,0,0.5,0);                                   // quadro
  add(0.3,0.3,0.55,TRIM,0,0.42,0.05);                                // motor
  add(0.06,0.06,0.5,CHROME,0.14,0.32,0.4,det);                        // escapamento
  if(S.tank){
    add(0.42,0.2,0.54,body,0,0.82,-0.17).rotation.x=0.12;
    add(0.32,0.10,0.43,body,0,0.95,-0.22).rotation.x=0.08;
    add(0.12,0.025,0.1,CHROME,0,1,-0.21);
  }
  if(S.step){add(0.36,0.06,0.6,body,0,0.38,0);add(0.38,0.5,0.25,body,0,0.62,-0.45);}
  add(0.33,0.10,0.56,SEAT,0,seatY-0.05,0.30);
  add(0.28,0.22,0.5,body,0,0.7,0.6);                                   // rabeta
  if(S.fair){const f=add(0.42,0.38,0.4,body,0,0.92,-0.6);f.rotation.x=-0.35;add(0.34,0.16,0.04,GLASS_MAT,0,1.16,-0.74);}
  if(S.box)add(0.5,0.45,0.48,M(0xd62828),0,1.15,0.72,bg,true),add(0.52,0.12,0.5,M(0xffffff),0,1.15,0.72);
  // A roda gira no eixo; garfo, para-lama e guidão compartilham o pivô de direção.
  const fork=front.pv;
  const barY=(S.fair?1.13:1.23)-r,barZ=0.46;
  const grips=[],pegs=[];
  for(const side of [-1,1]){
    const tube=add(0.05,barY,0.055,CHROME,side*0.105,barY/2,0.12,fork);
    tube.rotation.x=0.30;
    const grip=add(0.16,0.06,0.065,TRIM,side*0.33,barY,barZ,fork);
    grips.push(grip);
    const mirror=add(0.13,0.09,0.04,GLASS_MAT,side*0.39,barY+0.19,barZ-0.07,fork);
    mirror.rotation.y=side*0.20;
    add(0.025,0.19,0.025,CHROME,side*0.34,barY+0.09,barZ-0.06,fork).rotation.z=side*-0.4;
    add(0.045,0.08,0.61,TRIM,side*0.115,0.39,0.52,bg).rotation.x=0.14;
    pegs.push(add(0.19,0.045,0.10,TRIM,side*0.25,S.step?0.43:0.38,S.step?-0.17:0.19));
  }
  add(0.57,0.045,0.045,CHROME,0,barY,barZ,fork);
  add(0.16,0.065,0.23,TRIM,0,barY-0.035,barZ-0.11,fork);
  add(0.21,0.07,0.45,body,0,r+0.035,0,fork);
  if(!S.fair)add(0.22,0.17,0.12,MAT_HEAD,0,barY-0.13,0.11,fork);
  else add(0.28,0.10,0.10,MAT_HEAD,0,0.94,-0.80);
  add(0.14,0.08,0.05,MAT_TAIL,0,0.78,L/2-0.1);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(0.26,0.12),new THREE.MeshBasicMaterial({map:PLATES[Math.floor(Math.random()*PLATES.length)]}));pl.position.set(0,0.62,L/2-0.12);pl.rotation.x=-0.3;det.add(pl);rememberVehicleRender(g,pl.geometry,pl.material);
  // piloto (aparece quando há alguém pilotando)
  const rider=makePerson({...randomLook(),hat:null,hairStyle:'careca'});
  rememberVehicleRender(g,...rider.ownFaceRender);
  rider.group.scale.setScalar(0.88);
  rider.group.position.set(0,seatY-0.78*0.88,0.25);
  bg.add(rider.group);
  rider.group.visible=false;
  const helmet=new THREE.Mesh(G(0.57,0.55,0.58),M(0x263744));
  helmet.position.set(0,0.02,0.01);
  const visor=new THREE.Mesh(G(0.49,0.18,0.025),GLASS_MAT);
  visor.position.set(0,0.02,-0.30);
  helmet.add(visor);
  rider.head.add(helmet);
  const b=baseParts(g,bg,det,L);b.beam.scale.set(0.6,1,0.8);
  return Object.assign(b,{group:g,bg,det,wheels:[front,rear],L,bodyMeshes,door:null,moto:true,fork,rider,helmet,grips,pegs,riderLean:S.fair?0.54:S.step?0.15:0.32,seat:{x:0,y:seatY+1.07,z:S.fair?-0.16:0.03}});}

const riderDown=new THREE.Vector3(0,-1,0),riderTarget=new THREE.Vector3(),riderAxis=new THREE.Vector3();
const riderBend=new THREE.Vector3(),riderJoint=new THREE.Vector3(),riderInverse=new THREE.Quaternion();
function poseRiderLimb(root,joint,target,upperLength,lowerLength,bendY,bendZ,offsetY=0){
  target.getWorldPosition(riderTarget);
  root.parent.worldToLocal(riderTarget);
  riderTarget.y+=offsetY;
  riderTarget.sub(root.position);
  const distance=clamp(riderTarget.length(),Math.abs(upperLength-lowerLength)+0.001,upperLength+lowerLength-0.001);
  riderAxis.copy(riderTarget).normalize();
  riderBend.set(0,bendY,bendZ).addScaledVector(riderAxis,-riderBend.dot(riderAxis)).normalize();
  const along=(upperLength**2+distance**2-lowerLength**2)/(2*distance);
  riderJoint.copy(riderAxis).multiplyScalar(along).addScaledVector(riderBend,Math.sqrt(Math.max(0,upperLength**2-along**2)));
  root.quaternion.setFromUnitVectors(riderDown,riderBend.copy(riderJoint).normalize());
  riderTarget.copy(riderAxis).multiplyScalar(distance).sub(riderJoint).normalize();
  riderTarget.applyQuaternion(riderInverse.copy(root.quaternion).invert());
  joint.quaternion.setFromUnitVectors(riderDown,riderTarget);
}

function poseMotorcycleRider(parts){
  const p=parts.rider;
  p.upper.rotation.x=-parts.riderLean;
  p.neck.rotation.x=parts.riderLean*0.65;
  p.upper.updateWorldMatrix(true,false);
  poseRiderLimb(p.armL,p.elbowL,parts.grips[0],0.3,0.32,-1,0);
  poseRiderLimb(p.armR,p.elbowR,parts.grips[1],0.3,0.32,-1,0);
  poseRiderLimb(p.legL,p.kneeL,parts.pegs[0],0.375,0.335,0,-1,0.09);
  poseRiderLimb(p.legR,p.kneeR,parts.pegs[1],0.375,0.335,0,-1,0.09);
}

// ---------- CAMINHÃO / ÔNIBUS / CARRETA ----------
function makeHeavy(type,color){const g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const body=M(color),bodyMeshes=[];
  const add=(w,h,d,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(G(w,h,d),m);me.position.set(x,y,z);me.castShadow=!!cast;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  const W=2.45,hw=W/2,wheels=[];let L;
  const cab=(z0,h,len)=>{// cabine com para-brisa inclinado
    add(W,h*0.55,len,body,0,0.55+h*0.275,z0+len/2,bg,true);add(W-0.1,h*0.45,len-0.35,body,0,0.55+h*0.775,z0+len/2+0.17,bg,true);
    const ws=add(W-0.2,h*0.42,0.06,GLASS_MAT,0,0.55+h*0.76,z0+0.12);ws.rotation.x=0.18;
    for(const s of[-1,1]){add(0.04,h*0.36,len*0.5,GLASS_MAT,s*(hw-0.02),0.55+h*0.75,z0+len*0.35);add(0.12,0.3,0.06,TRIM,s*(hw+0.15),0.55+h*0.7,z0+0.2,det);}
    add(W*0.7,0.5,0.06,TRIM,0,0.95,z0-0.01);for(const s of[-1,1])add(0.36,0.2,0.06,MAT_HEAD,s*(hw-0.32),0.85,z0-0.02);add(W+0.04,0.3,0.25,TRIM,0,0.5,z0+0.05);
    const em=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.3),EMBLEMS.titan);em.position.set(0,1.32,z0-0.04);em.rotation.y=Math.PI;det.add(em);rememberVehicleRender(g,em.geometry);
    // interior simples
    add(W-0.3,0.25,0.35,DASH,0,0.55+h*0.58,z0+0.35,det);for(const x of[-0.55,0.55])add(0.5,0.6,0.15,SEAT,x,0.55+h*0.6,z0+1.35,det);
    add(W-0.2,0.02,len-0.2,CABIN,0,0.55+h*0.55+0.012,z0+len/2,det);add(W-0.3,0.02,len-0.5,HEADLINER,0,0.55+h*0.99,z0+len/2+0.17,det);
    const sw=new THREE.Group();sw.position.set(-0.55,0.55+h*0.6,z0+0.6);sw.rotation.x=-0.9;det.add(sw);const ring=new THREE.Mesh(wheelTorus,TRIM);ring.scale.setScalar(1.4);sw.add(ring);return sw;};
  let steerW,trailer=null,seat;
  if(type==='bus'){L=11.5;const h=2.6,z0=-L/2;
    add(W,0.9,L,body,0,1.0,0,bg,true);add(W,1.1,L-0.2,GLASS_MAT,0,2.0,0.05);add(W,0.45,L,body,0,2.78,0,bg,true);add(W-0.2,0.15,L-0.6,M(0xdddddd),0,3.05,0.2);
    for(let z=z0+1.4;z<L/2-0.6;z+=1.25)for(const s of[-1,1])add(0.06,1.1,0.08,body,s*hw,2.0,z);
    const ws=add(W-0.1,1.3,0.06,GLASS_MAT,0,1.95,z0+0.02);for(const s of[-1,1])add(0.4,0.2,0.06,MAT_HEAD,s*(hw-0.35),0.8,z0-0.01);add(W+0.04,0.3,0.25,TRIM,0,0.45,z0+0.05);add(W+0.04,0.3,0.25,TRIM,0,0.45,L/2-0.05);
    for(const s of[-1,1])add(0.36,0.22,0.06,MAT_TAIL,s*(hw-0.3),1.0,L/2+0.01);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.9,0.3),new THREE.MeshBasicMaterial({map:canvasTex(96,16,gg=>{gg.fillStyle='#111';gg.fillRect(0,0,96,16);gg.fillStyle='#ffb000';gg.font='bold 11px Arial';gg.textAlign='center';gg.fillText(pick(['101 VILA AURORA','230 RODOVIÁRIA','045 CAIS DO PORTO','777 COSTA IMPERIAL']),48,12);},true)}));
    sign.position.set(0,2.75,z0-0.04);sign.rotation.y=Math.PI;det.add(sign);
    rememberVehicleRender(g,sign.geometry,sign.material,sign.material.map);
    for(const z of[z0+1.2,z0+5.5])add(0.05,2.1,1.0,M(0x223344),hw+0.01,1.6,z,det);  // portas (lado da calçada)
    add(W-0.4,0.3,0.4,DASH,0,1.55,z0+0.5,det);add(W-0.1,0.02,L-0.4,CABIN,0,1.462,0,det);add(W-0.1,0.02,L-0.4,HEADLINER,0,2.54,0,det);steerW=new THREE.Group();steerW.position.set(-0.6,1.75,z0+0.9);steerW.rotation.x=-1.0;det.add(steerW);const rg=new THREE.Mesh(wheelTorus,TRIM);rg.scale.setScalar(1.5);steerW.add(rg);
    for(let z=z0+2.2;z<L/2-1;z+=1.1)for(const x of[-0.75,0.75])add(0.5,0.55,0.15,M(0x2a5a9a),x,1.3,z,det);
    wheels.push(mkWheel(g,-hw+0.25,0.5,z0+2.2,0.5,0.3),mkWheel(g,hw-0.25,0.5,z0+2.2,0.5,0.3),mkWheel(g,-hw+0.25,0.5,L/2-2.6,0.5,0.45),mkWheel(g,hw-0.25,0.5,L/2-2.6,0.5,0.45));
    seat={x:-0.6,y:2.1,z:z0+1.3};}
  else if(type==='truck'){L=7.4;const z0=-L/2;steerW=cab(z0,2.2,2.1);
    const box=add(W+0.1,2.6,L-2.3,M(0xf4f4f4),0,2.0,z0+2.25+(L-2.3)/2,bg,true);
    const logo=new THREE.Mesh(new THREE.PlaneGeometry(3,0.9),new THREE.MeshBasicMaterial({map:canvasTex(96,28,gg=>{gg.fillStyle='#fff';gg.fillRect(0,0,96,28);gg.fillStyle='#d62828';gg.font='bold 13px Arial';gg.fillText(pick(['MERCADÃO SANTA','TRANSPORTES AURORA','ENTREGA JÁ']),4,18);},true)}));
    rememberVehicleRender(g,logo.geometry,logo.material,logo.material.map);
    for(const s of[-1,1]){const l=logo.clone();l.position.set(s*(hw+0.07),2.2,z0+2.25+(L-2.3)/2);l.rotation.y=s*Math.PI/2;det.add(l);}
    for(const s of[-1,1])add(0.36,0.22,0.06,MAT_TAIL,s*(hw-0.3),0.8,L/2+0.01);add(W,0.3,0.2,TRIM,0,0.55,L/2-0.05);
    wheels.push(mkWheel(g,-hw+0.25,0.5,z0+1.0,0.5,0.3),mkWheel(g,hw-0.25,0.5,z0+1.0,0.5,0.3),mkWheel(g,-hw+0.25,0.5,L/2-1.2,0.5,0.5),mkWheel(g,hw-0.25,0.5,L/2-1.2,0.5,0.5));
    seat={x:-0.55,y:2.15,z:z0+1.3};}
  else{// carreta: cavalo mecânico + reboque articulado
    L=6;const z0=-3;steerW=cab(z0,2.4,2.4);add(W-0.4,0.3,3.2,TRIM,0,0.75,z0+4.2);add(1.2,0.12,1.2,M(0x333333),0,0.95,z0+4.6);
    for(const s of[-1,1])add(0.18,1.6,0.18,CHROME,s*(hw-0.3),2.4,z0+2.5,det);
    wheels.push(mkWheel(g,-hw+0.25,0.5,z0+1.0,0.5,0.3),mkWheel(g,hw-0.25,0.5,z0+1.0,0.5,0.3),mkWheel(g,-hw+0.25,0.5,z0+4.6,0.5,0.5),mkWheel(g,hw-0.25,0.5,z0+4.6,0.5,0.5));
    trailer=new THREE.Group();trailer.position.set(0,0,z0+4.6);g.add(trailer);const TL=11;
    const tb=new THREE.Mesh(G(W+0.1,2.9,TL),M(pick([0xf4f4f4,0x1a5fd0,0xd62828,0x27ae60])));tb.position.set(0,2.35,TL/2-0.8);tb.castShadow=true;trailer.add(tb);
    const ch=new THREE.Mesh(G(W-0.3,0.3,TL),TRIM);ch.position.set(0,0.75,TL/2-0.8);trailer.add(ch);
    for(const z of[TL-3.2,TL-2.0])for(const s of[-1,1]){const w=mkWheel(trailer,s*(hw-0.25),0.5,z,0.5,0.5);wheels.push(w);}
    for(const s of[-1,1]){const t=new THREE.Mesh(G(0.36,0.22,0.06),MAT_TAIL);t.position.set(s*(hw-0.3),0.9,TL-0.79);trailer.add(t);}
    trailer.userData.len=TL;seat={x:-0.55,y:2.3,z:z0+1.4};}
  const b=baseParts(g,bg,det,L);
  return Object.assign(b,{group:g,bg,det,wheels,L,bodyMeshes,door:null,steerW,trailer,trailerYaw:0,seat,heavy:true});}

// ---------- integração ----------
const _makeCar2=makeCar;
makeCar=function(type,color){if(MOTO_STYLE[type])return makeMoto(type,color);if(type==='truck'||type==='bus'||type==='carreta')return makeHeavy(type,color);
  const p=_makeCar2(type,color);
  if(type==='ambulance'){const S=CAR_SPECS.van,W=S.W;const add=(w,h,d,m,x,y,z)=>{const me=new THREE.Mesh(G(w,h,d),m);me.position.set(x,y,z);p.bg.add(me);return me;};
    for(const s of[-1,1])add(0.02,0.25,S.L-0.6,M(0xd62828),s*(W/2+0.012),S.clr+0.75,0.2);add(1.3,0.08,0.3,TRIM,0,S.clr+S.bh+S.top+0.08,-1.4);
    add(0.55,0.14,0.28,MAT_RED,-0.35,S.clr+S.bh+S.top+0.18,-1.4);add(0.55,0.14,0.28,MAT_RED,0.35,S.clr+S.bh+S.top+0.18,-1.4);
    const cross=new THREE.Mesh(new THREE.PlaneGeometry(0.8,0.8),new THREE.MeshBasicMaterial({map:canvasTex(16,16,gg=>{gg.fillStyle='#fff';gg.fillRect(0,0,16,16);gg.fillStyle='#d62828';gg.fillRect(6,2,4,12);gg.fillRect(2,6,12,4);},true)}));
    cross.position.set(0,S.clr+1.2,S.L/2+0.02);p.det.add(cross);rememberVehicleRender(p.group,cross.geometry,cross.material,cross.material.map);}
  return p;};
const _spawnVehicle2=spawnVehicle;
spawnVehicle=function(o){if(o.mode==='civ'&&(!o.type||o.type==='sedan')&&!o.fixed){const r=Math.random();if(r<0.13)o.type=pick(['moto','moto','moto_ent','scooter','moto_sport']);else if(r<0.19)o.type=pick(['truck','truck','bus']);}
  if(o.type==='ambulance')o.color=0xf4f4f4;if(o.type==='bus'&&!o.color)o.color=pick([0x1a5fd0,0x27ae60,0xf2c230,0xd62828]);if(o.type==='truck'&&!o.color)o.color=pick([0xf4f4f4,0xd62828,0x1a5fd0]);
  const v=_spawnVehicle2(o);v.phys=physFor(v.type);if(isHeavy(v.type)){v.maxHp=v.hp=260;}if(isMoto(v.type)){v.maxHp=v.hp=60;}return v;};
function updateHeavyExtra(dt){updateOccupants(dt);for(const v of vehicles){const P=v.parts;if(!v.mesh.visible)continue;
    if(P.moto){const riding=(v.driver&&!v.dead)||player.car===v;P.rider.group.visible=riding&&!(player.car===v&&carCamInt);
      const tr=v.turnRate||0,target=clamp(tr*Math.abs(v.speed)*0.05,-0.6,0.6);
      v.lean=(v.lean||0)+(target-(v.lean||0))*Math.min(1,dt*6);
      const lean=v.fallen?1.3:!riding&&Math.abs(v.speed)<0.5?0.22:v.lean;
      P.bg.rotation.z=lean;
      for(const wheel of P.wheels){
        wheel.pv.rotation.order='ZXY';
        wheel.pv.rotation.z=lean;
        wheel.pv.position.x=-Math.sin(lean)*wheel.radius;
      }
      if(P.rider.group.visible&&focusDist(v.pos.x,v.pos.z)<65)poseMotorcycleRider(P);
    }
    if(P.steerW)P.steerW.rotation.z=-(v.steer||0)*1.8;
    if(P.trailer){// reboque segue o cavalo: o ângulo relativo se acomoda conforme a velocidade
      const len=P.trailer.userData.len*0.7;P.trailerYaw+=(-(v.turnRate||0)-(v.speed/len)*Math.sin(P.trailerYaw))*dt;
      P.trailerYaw=clamp(P.trailerYaw,-1.1,1.1);P.trailer.rotation.y=P.trailerYaw;}}}
const POLICE_LOOK={skin:0xb98058,shirt:0x263548,pants:0x263548,shoes:0x111111,hair:0x222222,hairStyle:'curto',hat:'bone',hatColor:0x263548,beard:null};
// O veículo retém os descritores de seus ocupantes quando a malha muda de representação.
function vehicleDriverIdentity(v){
  if(!v.driverIdentity){
    const look=v.driverLook||(v.parts.moto?v.parts.rider.look:v.police?{...COP_LOOKS[npcIdentitySeq%COP_LOOKS.length],uniform:'badge'}:Object.assign(randomLook(),{hat:null,hairStyle:'curto'}));
    v.driverIdentity=newNpcIdentity(look);v.driverLook=v.driverIdentity.look;
  }
  return v.driverIdentity;
}
function vehiclePartnerIdentity(v){
  if(!v.partnerIdentity)v.partnerIdentity=newNpcIdentity({...COP_LOOKS[npcIdentitySeq%COP_LOOKS.length],uniform:'badge'});
  return v.partnerIdentity;
}
function assignDriverFromPed(v,p){
  v.driverIdentity=npcIdentityOf(p);v.driverLook=v.driverIdentity.look;v.occupantKey=null;
}
function assignPartnerFromPed(v,p){
  v.partnerIdentity=npcIdentityOf(p);
  if(v.partner){applyLook(v.partner,v.partnerIdentity.look);v.partner.npcIdentity=v.partnerIdentity;if(typeof dailyUniform==='function')dailyUniform(v.partner);poseOccupant(v.partner);}
}
function poseOccupant(p){
  p.legL.rotation.x=p.legR.rotation.x=1.45;
  p.armL.rotation.x=p.armR.rotation.x=1.1;
  p.group.traverse(m=>{if(m.isMesh)m.castShadow=false;});
}
function seatedOccupant(v,passenger,look){
  const p=makePerson(look);p.group.scale.setScalar(0.72);
  if(typeof dailyUniform==='function')dailyUniform(p);poseOccupant(p);
  const s=v.parts.seat||{x:-0.42,y:1.48,z:0.2};
  p.group.position.set(passenger?-s.x:s.x,s.y-1.24,s.z+0.06);
  v.parts.bg.add(p.group);return p;
}
function updateOccupants(dt){for(const v of vehicles){
  if(v.parts.moto)continue;
  const own=player.car===v,occupied=!v.dead&&(v.driver||own);
  const near=own||v.mesh.visible&&focusDist(v.pos.x,v.pos.z)<55;
  const id=occupied&&near&&!own?vehicleDriverIdentity(v):v.driverIdentity;
  const key=own?'player:'+JSON.stringify(player.look):id?'npc:'+id.id:'npc';
  if(occupied&&near&&!v.occupant){
    const id=vehicleDriverIdentity(v);
    v.occupant=seatedOccupant(v,false,own?player.look:id.look);v.occupant.npcIdentity=own?null:id;
    v.occupantKey=key;
    if(v.police&&!v.sozinho){const partner=vehiclePartnerIdentity(v);v.partner=seatedOccupant(v,true,partner.look);v.partner.npcIdentity=partner;}
  }
  if(!v.occupant)continue;
  if(v.occupantKey!==key){
    v.occupantKey=key;
    applyLook(v.occupant,own?player.look:vehicleDriverIdentity(v).look);v.occupant.npcIdentity=own?null:vehicleDriverIdentity(v);if(typeof dailyUniform==='function')dailyUniform(v.occupant);poseOccupant(v.occupant);
  }
  v.occupant.group.visible=occupied&&near&&!(own&&carCamInt);
  if(v.partner)v.partner.group.visible=v.driver&&!v.dead&&near&&!own;
}}
function riderLook(v){if(v.parts.moto){vehicleDriverIdentity(v);applyLook(v.parts.rider,{...player.look,hat:null,hairStyle:'careca'});v.parts.rider.head.add(v.parts.helmet);}}
const _ich=installCarHooks;
installCarHooks=function(){_ich();const _ec=enterCar;enterCar=function(v){_ec(v);if(player.car===v&&v.parts.moto){riderLook(v);showMsg('🏍 '+carName(v.type)+' · '+CATALOG[v.type].cat);}};};
