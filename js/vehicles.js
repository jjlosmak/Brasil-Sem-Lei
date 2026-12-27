'use strict';
// ===================== VEÍCULOS: modelos, física, IA de trânsito =====================
const CAR_COLORS=[0xc0392b,0xf1f1f1,0x2c3e50,0x2e6fd8,0x8d9499,0x1e1e1e,0x27ae60,0xd35400,0x8e44ad,0xb03030];
const MAT_HEAD=M(0xffffff,'paint',{emissive:0xfff0c0,emissiveIntensity:1});
const MAT_TAIL=M(0x880000,'paint',{emissive:0xff2020,emissiveIntensity:0.9});
const MAT_RED=new THREE.MeshLambertMaterial({color:0xff0000,emissive:0xff0000,emissiveIntensity:1});
const MAT_BLUE=new THREE.MeshLambertMaterial({color:0x0044ff,emissive:0x0050ff,emissiveIntensity:1});
const beamMat=new THREE.MeshBasicMaterial({map:glowTex(32,64,true),color:0xfff0c8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0});
const beamGeo=new THREE.PlaneGeometry(3.6,10).rotateX(-Math.PI/2),wheelGeo=G(0.36,0.76,0.76);
const BURNT=M(0x1c1a18);
const BASE_SPEED={fusca:25,kombi:22,sedan:30,taxi:30,pickup:28,police:35,sports:40,van:24,muscle:37};
function makeCar(type,color){
  const g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const body=M(color),glass=M(0x2a3a4c),black=M(0x1a1a1a),grey=M(0x9a9a9a),bodyMeshes=[];
  const add=(w,h,d,m,x,y,z,cast,isDet)=>{const me=addMesh(G(w,h,d),m,x,y,z,!!cast,false,isDet?det:bg);if(m===body)bodyMeshes.push(me);return me;};
  let L=4.4;
  if(type==='sports'||type==='muscle'){L=4.5;add(2.1,0.55,4.5,body,0,0.6,0,true);add(1.8,0.45,1.8,glass,0,1.1,0.4,true);add(1.84,0.08,1.6,body,0,1.36,0.45);
    add(2.12,0.12,1.2,M(0x111111),0,0.95,-1.2);
    if(type==='sports'){add(2.0,0.08,0.5,body,0,1.25,2.05);add(0.1,0.35,0.1,M(0x222222),-0.8,1.05,2.05);add(0.1,0.35,0.1,M(0x222222),0.8,1.05,2.05);add(0.2,0.06,4.52,M(0xffffff),-0.35,0.885,0);add(0.2,0.06,4.52,M(0xffffff),0.35,0.885,0);}
    else{add(0.6,0.25,1.0,M(0x222222),0,0.98,-1.2);add(0.3,0.15,0.3,M(0x999999),-0.6,0.42,2.3);add(0.3,0.15,0.3,M(0x999999),0.6,0.42,2.3);}}
  else if(type==='fusca'){L=4.0;add(1.8,0.6,4,body,0,0.62,0,true);add(1.6,0.55,2.0,body,0,1.15,0.15,true);add(1.62,0.4,1.6,glass,0,1.18,0.15);add(1.4,0.2,1.2,body,0,1.48,0.2);add(1.7,0.35,1.0,body,0,0.85,-1.4);add(1.7,0.3,0.9,body,0,0.85,1.5);}
  else if(type==='kombi'){L=4.6;add(2,1.0,4.6,body,0,0.85,0,true);add(2.02,0.9,4.4,M(0xf4f2ec),0,1.8,0.1,true);add(2.04,0.55,4.0,glass,0,1.85,0.2);add(1.9,0.1,4.3,M(0xf4f2ec),0,2.3,0.1);add(1.2,0.4,0.06,M(0xf4f2ec),0,1.0,-2.32);}
  else if(type==='van'){L=5;add(2.1,1.9,5,body,0,1.3,0,true);add(2.0,0.6,0.9,glass,0,1.65,-2.1);add(2.12,0.5,2.6,M(0xf0e030),0,1.4,0.6);}
  else if(type==='pickup'){L=4.8;add(2,0.75,4.8,body,0,0.75,0,true);add(1.9,0.75,1.9,glass,0,1.5,-0.4,true);add(1.96,0.12,1.96,body,0,1.9,-0.4);
    add(0.12,0.4,2.1,body,-0.94,1.32,1.3);add(0.12,0.4,2.1,body,0.94,1.32,1.3);add(2,0.4,0.12,body,0,1.32,2.34);add(1.76,0.05,2.1,M(0x333333),0,1.14,1.3);}
  else{add(2,0.7,4.4,body,0,0.72,0,true);add(1.8,0.6,2.2,glass,0,1.37,0.25,true);add(1.84,0.12,2.0,body,0,1.72,0.25);if(type==='police')add(2.02,0.3,1.2,M(0x111111),0,0.85,-0.2);}
  add(2.04,0.22,0.2,grey,0,0.45,-L/2,false,true);add(2.04,0.22,0.2,grey,0,0.45,L/2,false,true);
  add(1.65,0.22,0.06,MAT_HEAD,0,0.86,-L/2-0.01);add(1.7,0.2,0.06,MAT_TAIL,0,0.86,L/2+0.01);add(0.6,0.2,0.04,M(0xeeeeee),0,0.55,L/2+0.11,false,true);
  const beam=new THREE.Mesh(beamGeo,beamMat);beam.position.set(0,0.06,-L/2-5);beam.renderOrder=1;g.add(beam);
  const hood=new THREE.Object3D();hood.position.set(0,1.1,-L/2+0.8);bg.add(hood);
  const exhaust=new THREE.Object3D();exhaust.position.set(0.55,0.4,L/2+0.2);bg.add(exhaust);
  if(type==='taxi')add(0.7,0.25,0.3,M(0xffe680,'paint',{emissive:0xffcc33,emissiveIntensity:0.6}),0,1.9,0.25);
  if(type==='police'){add(1.4,0.1,0.35,M(0x222222),0,1.83,0.25);add(0.6,0.2,0.32,MAT_RED,-0.38,1.95,0.25);add(0.6,0.2,0.32,MAT_BLUE,0.38,1.95,0.25);}
  const spoiler=new THREE.Group();addMesh(G(1.95,0.08,0.5),M(0x111111),0,1.5,L/2-0.35,true,false,spoiler);addMesh(G(0.1,0.4,0.1),M(0x111111),-0.75,1.25,L/2-0.35,false,false,spoiler);addMesh(G(0.1,0.4,0.1),M(0x111111),0.75,1.25,L/2-0.35,false,false,spoiler);
  spoiler.visible=false;bg.add(spoiler);
  const neon=new THREE.Mesh(new THREE.PlaneGeometry(3.2,L+1.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0x00e5ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.95}));
  neon.position.y=0.06;neon.visible=false;neon.renderOrder=1;g.add(neon);
  const wz=L/2-0.95,wheels=[];
  [[-0.95,-wz],[0.95,-wz],[-0.95,wz],[0.95,wz]].forEach(p=>{const pv=new THREE.Group();pv.position.set(p[0],0.38,p[1]);g.add(pv);
    const w=new THREE.Mesh(wheelGeo,black);pv.add(w);wheels.push({pv,w});});
  return {group:g,bg,det,wheels,L,beam,hood,exhaust,spoiler,neon,bodyMeshes};}
function burnCar(parts){parts.bg.traverse(m=>{if(m.isMesh)m.material=BURNT;});parts.wheels.forEach(w=>{w.w.material=BURNT;});parts.beam.visible=false;parts.neon.visible=false;}
function paintCar(v,color,livery){v.color=color;if(livery!==undefined)v.livery=livery;const mat=liveryMat(color,v.livery);v.parts.bodyMeshes.forEach(m=>m.material=mat);for(const m of v.parts.batchedBodyMeshes||[])m.material=mat;}

// ---------- malha viária ----------
const NODES=[];for(let j=0;j<ROADS.length;j++)for(let i=0;i<ROADS.length;i++)NODES.push({x:ROADS[i],z:ROADS[j],n:[]});
const NR=ROADS.length;
NODES.forEach((nd,idx)=>{const i=idx%NR,j=Math.floor(idx/NR);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const I=i+a,J=j+b;if(I>=0&&I<NR&&J>=0&&J<NR&&!praçaFechaAresta(nd,NODES[I+NR*J]))nd.n.push(I+NR*J);});});
const SEG_OFF=10;
function segPt(A,B,lane,back){const a=NODES[A],b=NODES[B],dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z);
  return back?{x:b.x-dz*lane-dx*SEG_OFF,z:b.z+dx*lane-dz*SEG_OFF}:{x:a.x-dz*lane+dx*SEG_OFF,z:a.z+dx*lane+dz*SEG_OFF};}
function nearestNode(x,z){let bi=0,bd=1e9;NODES.forEach((n,i)=>{const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;bi=i;}});return bi;}
const vehicles=[];
function spawnVehicle(o){
  const type=o.type||'sedan',color=type==='taxi'?0xf5c518:type==='police'?0xf2f2f2:(o.color||mpick(CAR_COLORS));
  const parts=makeCar(type,color);registrarModeloRígido(parts.group);scene.add(parts.group);parts.group.position.set(o.x,0,o.z);
  const v={mesh:parts.group,pos:parts.group.position,heading:o.heading||0,speed:0,steer:0,parts,type,color,mode:o.mode,driver:o.mode!=='parked',
    police:type==='police',A:o.A,B:o.B,wp:o.wp||null,lane:LANE,wait:0,ghost:0,stuck:0,rev:0,direct:false,baseSpeed:BASE_SPEED[type]||30,maxSpeed:BASE_SPEED[type]||30,
    hp:100,maxHp:100,dead:false,burn:0,deadT:0,smokeT:0,shootT:1,pitch:0,roll:0,prevSpeed:0,prevHeading:o.heading||0,
    accelMul:1,gripMul:1,nitro:0,nitroMax:0,up:{engine:0,tires:0,armor:0,nitro:0,neon:null,spoiler:false},target:null,fleeing:false,panic:0};
  v.mesh.rotation.order='YXZ';v.mesh.rotation.y=v.heading;applyUpgrades(v);v.hp=v.maxHp;
  if(o.livery)paintCar(v,color,o.livery);else if((type==='sedan'||type==='sports'||type==='muscle')&&o.mode!=='parked'&&Math.random()<0.14)paintCar(v,color,mpick(['listras','chamas','xadrez','bolinhas','raios']));
  vehicles.push(v);return v;}
function applyUpgrades(v){const u=v.up,base=isMoto(v.type)?60:isHeavy(v.type)?260:v.type==='police'?130:v.type==='van'?140:100;
  v.maxSpeed=v.baseSpeed*(1+0.12*u.engine);v.accelMul=1+0.25*u.engine;v.gripMul=1+0.15*u.tires+(u.spoiler?0.08:0);
  const oldMax=v.maxHp||base;v.maxHp=base*(1+0.85*u.armor);v.hp=Math.min(v.maxHp,(v.hp||base)+(v.maxHp-oldMax));
  v.nitroMax=u.nitro?2.5+u.nitro*1.5:0;v.nitro=Math.min(v.nitro,v.nitroMax)||v.nitroMax;
  v.parts.spoiler.visible=!!u.spoiler;v.parts.neon.visible=!!u.neon;if(u.neon)v.parts.neon.material.color.set(u.neon);}
function freeSpot(x,z,r){for(const v of vehicles)if((v.pos.x-x)**2+(v.pos.z-z)**2<r*r)return false;return true;}
function spawnOnRoad(mode,type,minDist){
  for(let tries=0;tries<50;tries++){const A=Math.floor(Math.random()*NODES.length),B=mpick(NODES[A].n),a=NODES[A],b=NODES[B];
    const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),t=0.3+Math.random()*0.4,lane=mode==='parked'?PLANE:LANE;
    const x=lerp(a.x,b.x,t)-dz*lane,z=lerp(a.z,b.z,t)+dx*lane;
    if(!freeSpot(x,z,9))continue;if(focusDist(x,z)<(minDist||14))continue;
    return spawnVehicle({x,z,heading:Math.atan2(-dx,-dz),mode,type,A,B,wp:[segPt(A,B,LANE,true)]});}
  return null;}
// atravessado: aceita a via mesmo com o carro parado de lado ou de frente para a contramão
function setCivRoute(v,atravessado){
  v.target=null;v.fleeing=false;v.saídaGrid=null;v.desvioTrânsito=null;
  if(regionOf(v.pos.x,v.pos.z)!=='porto'){v.mode=v.route?'route':'parked';return;}
  if(!trafficRoad(v.pos.x,v.pos.z)){v.mode='parked';v.speed=0;return;}
  const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
  let best=Infinity,edge=null;
  for(let A=0;A<NODES.length;A++)for(const B of NODES[A].n){
    const a=NODES[A],b=NODES[B],dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z);
    if(!atravessado&&dx*fx+dz*fz<.25)continue;
    const origin=segPt(A,B,LANE,false),end=segPt(A,B,LANE,true);
    const progress=(v.pos.x-origin.x)*dx+(v.pos.z-origin.z)*dz;
    const side=Math.abs((v.pos.x-origin.x)*dz-(v.pos.z-origin.z)*dx);
    if(progress>Math.hypot(end.x-origin.x,end.z-origin.z)+2||progress< -14||side>5.5)continue;
    const cost=side*2+Math.max(0,-progress)+(1-dx*fx-dz*fz)*7;
    if(cost<best){best=cost;edge={A,B,end};}
  }
  if(!edge){v.mode='parked';v.speed=0;return;}
  v.A=edge.A;v.B=edge.B;v.wp=[edge.end];v.mode='civ';
}
// Somente recursos particulares, registrados na criação. Nunca descartar
// materiais, geometrias ou texturas dos catálogos compartilhados.
const ownedVehicleRender=new WeakMap();
function rememberVehicleRender(mesh,...resources){
  const owned=ownedVehicleRender.get(mesh)??new Set();
  for(const asset of resources)owned.add(asset);
  ownedVehicleRender.set(mesh,owned);
}
function removeVehicle(v){
  if(player.car===v)return;
  scene.remove(v.mesh);
  const owned=ownedVehicleRender.get(v.mesh);
  if(owned){
    ownedVehicleRender.delete(v.mesh);
    for(const asset of owned)asset.dispose();
  }
  const i=vehicles.indexOf(v);
  if(i>=0)vehicles.splice(i,1);
}

// ---------- colisão / física ----------
function circleAABB(px,pz,r,b){const cx=clamp(px,b.minX,b.maxX),cz=clamp(pz,b.minZ,b.maxZ);const dx=px-cx,dz=pz-cz,d2=dx*dx+dz*dz;
  if(d2>=r*r)return null;
  if(d2<1e-8){const l=px-b.minX,r2=b.maxX-px,t=pz-b.minZ,bt=b.maxZ-pz,m=Math.min(l,r2,t,bt);
    if(m===l)return{nx:-1,nz:0,pen:l+r};if(m===r2)return{nx:1,nz:0,pen:r2+r};if(m===t)return{nx:0,nz:-1,pen:t+r};return{nx:0,nz:1,pen:bt+r};}
  const d=Math.sqrt(d2);return{nx:dx/d,nz:dz/d,pen:r-d};}
function carCircles(v){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),o=v.parts.L/2-0.9;return[{x:v.pos.x+fx*o,z:v.pos.z+fz*o},{x:v.pos.x-fx*o,z:v.pos.z-fz*o}];}
function resolveCar(v){let hitN=null;const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),o=v.parts.L/2-0.9;
  for(const s of[o,-o])for(const b of colliders){const cx=v.pos.x+fx*s,cz=v.pos.z+fz*s;if(cx<b.minX-2||cx>b.maxX+2||cz<b.minZ-2||cz>b.maxZ+2)continue;const h=circleAABB(cx,cz,1.05,b);if(h){const x=v.pos.x+h.nx*h.pen,z=v.pos.z+h.nz*h.pen;
    if(!usesTrafficLanes(v)||trafficOffRoad(v,x,z,v.heading)<=trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)){v.pos.x=x;v.pos.z=z;}
    hitN=h;}}
  const B=boundFor(v.pos.x,v.pos.z)||BOUND,bx=clamp(v.pos.x,B.minX+1,B.maxX-1),bz=clamp(v.pos.z,B.minZ+1,B.maxZ-1);
  if(bx!==v.pos.x||bz!==v.pos.z){hitN={nx:Math.sign(bx-v.pos.x),nz:Math.sign(bz-v.pos.z)};v.pos.x=bx;v.pos.z=bz;}
  if(hitN){const dot=(fx*hitN.nx+fz*hitN.nz)*Math.sign(v.speed),imp=Math.abs(v.speed);
    if(dot<-0.3){if(v===player.car&&imp>6){shake=Math.max(shake,Math.min(1,imp/25));beep(60,0.2,'sawtooth',0.2);sparks(v.pos.x+fx*o*Math.sign(v.speed),0.8,v.pos.z+fz*o*Math.sign(v.speed),6);}
      if(imp>7)damageCar(v,(imp-7)*2.5,false);v.speed*=-0.25;}else v.speed*=0.985;}}
function driveCar(c,thr,steer,hb,dt,boost){
  const grip=(1-0.35*wet)*Math.min(1.25,c.gripMul||1),acc=14*(c.accelMul||1);let maxF=c.maxSpeed,a=acc;
  if(boost&&c.nitro>0&&thr>0){a*=2.3;maxF+=14;c.nitro=Math.max(0,c.nitro-dt);c.boosting=true;}else c.boosting=false;
  if(!c.boosting&&c.nitroMax>0)c.nitro=Math.min(c.nitroMax,c.nitro+dt*0.12);
  if(thr>0){if(c.speed<0)c.speed+=26*grip*dt;else c.speed+=a*grip*thr*dt*Math.max(0,1-c.speed/maxF);}
  else if(thr<0){if(c.speed>0.5)c.speed-=26*grip*dt*(-thr);else{c.speed+=9*thr*dt;if(c.speed<-10)c.speed=-10;}}
  else c.speed-=Math.sign(c.speed)*Math.min(Math.abs(c.speed),4*dt);
  if(c.speed>maxF+0.5)c.speed-=8*dt;
  if(hb)c.speed-=Math.sign(c.speed)*Math.min(Math.abs(c.speed),15*grip*dt);
  c.steer+=(steer-c.steer)*Math.min(1,dt*7*(1-0.4*wet));
  const sp=Math.abs(c.speed),turn=c.steer*2.3*Math.min(1,sp/5)/(1+sp/(28*grip))*(hb?1.7+wet*0.6:1)*(1-0.12*wet)*(c.speed>=0?1:-1);
  c.heading+=turn*dt;c.pos.x+=-Math.sin(c.heading)*c.speed*dt;c.pos.z+=-Math.cos(c.heading)*c.speed*dt;}

// ---------- IA ----------
function aiCiv(v,dt){
  if(!v.wp||!v.wp.length){const prev=v.A;v.A=v.B;const opts=NODES[v.A].n.filter(n=>n!==prev);v.B=mpick(opts.length?opts:NODES[v.A].n);v.wp=[segPt(v.A,v.B,v.lane,false),segPt(v.A,v.B,v.lane,true)];}
  const t=v.wp[0],dx=t.x-v.pos.x,dz=t.z-v.pos.z,dist=Math.hypot(dx,dz);
  if(dist<3.2){v.wp.shift();return aiCiv(v,dt);}
  const diff=wrapAng(Math.atan2(-dx,-dz)-v.heading);
  let ts=v.wp.length===2?6.5:11.5;if(Math.abs(diff)>0.6)ts=Math.min(ts,5);
  if(v.fleeing)ts=Math.abs(diff)>0.6?9:(v.fleeSpeed||19);
  else if(v.panic>0){v.panic-=dt;ts=Math.abs(diff)>0.6?9:18;}
  else{
    // semáforo: para antes da faixa quando o sinal do seu eixo não está verde
    const a=NODES[v.A],b=NODES[v.B];if(a&&b){const sx=Math.sign(b.x-a.x),sz=Math.sign(b.z-a.z),s=(b.x-v.pos.x)*sx+(b.z-v.pos.z)*sz,st=lightState(sz!==0?'NS':'EW');
      if(st!=='G'&&s>13&&s<36&&(st==='R'||s>19))ts=Math.min(ts,Math.max(0,(s-15)*1.1));v.atLight=st!=='G'&&s>13&&s<20;}
    if(v.ghost>0)v.ghost-=dt;else{
      const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);let block=1e9;
      const chk=(x,z,w)=>{const rx=x-v.pos.x,rz=z-v.pos.z,ah=rx*fx+rz*fz;if(ah>0&&ah<11){const lat=Math.abs(rx*fz-rz*fx);if(lat<w)block=Math.min(block,ah);}};
      for(const o of vehicles)if(o!==v&&Math.abs(o.pos.x-v.pos.x)<12&&Math.abs(o.pos.z-v.pos.z)<12)chk(o.pos.x,o.pos.z,2.3);
      if(!player.car)chk(player.pos.x,player.pos.z,1.6);
      for(const p of peds)if(p.down<=0&&!p.inside&&Math.abs(p.pos.x-v.pos.x)<12&&Math.abs(p.pos.z-v.pos.z)<12)chk(p.pos.x,p.pos.z,1.5);
      if(block<1e9)ts=Math.min(ts,Math.max(0,(block-4.5)*1.3));
      if(ts<0.5&&Math.abs(v.speed)<0.6&&!v.atLight){v.wait+=dt;if(v.wait>5){v.ghost=2;v.wait=0;}}else v.wait=0;}}
  driveCar(v,clamp((ts-v.speed)*0.5,-1,1),clamp(diff*2.5,-1,1),false,dt);}
function chaseTargetPos(v){return v.target?v.target.pos:worldFocus();}
function aiChase(v,dt){
  const tg=chaseTargetPos(v),dx=tg.x-v.pos.x,dz=tg.z-v.pos.z,dist=Math.hypot(dx,dz);let aim;
  if(dist<34||regionOf(v.pos.x,v.pos.z)!=='porto'){aim=tg;v.direct=true;}
  else{if(v.direct||v.B==null){v.B=nearestNode(v.pos.x,v.pos.z);v.direct=false;}
    const b=NODES[v.B];if(Math.hypot(b.x-v.pos.x,b.z-v.pos.z)<8){let best=v.B,bd=1e9;b.n.forEach(n=>{const d=Math.hypot(NODES[n].x-tg.x,NODES[n].z-tg.z);if(d<bd){bd=d;best=n;}});v.B=best;}
    aim=NODES[v.B];}
  const diff=wrapAng(Math.atan2(-(aim.x-v.pos.x),-(aim.z-v.pos.z))-v.heading);
  if(v.rev>0){v.rev-=dt;driveCar(v,-1,-clamp(diff*2,-1,1),false,dt);return;}
  let ts=27;if(Math.abs(diff)>1.2)ts=9;
  if(!v.direct&&Math.hypot(aim.x-v.pos.x,aim.z-v.pos.z)<18)ts=Math.min(ts,11);
  const tgtSpeed=v.target?Math.abs(v.target.speed):player.car?Math.abs(player.car.speed):0,onFoot=!v.target&&!player.car;
  if(dist<12)ts=Math.min(ts,tgtSpeed>3?tgtSpeed+7:Math.max(0,dist-(onFoot?3.5:6))*1.5);
  if(onFoot&&v.police&&dist<34)ts=Math.min(ts,Math.max(0,(dist-8)*1.15));   // a pé: freia antes e encosta para a dupla descer
  driveCar(v,clamp((ts-v.speed)*0.4,-1,1),clamp(diff*2.2,-1,1),Math.abs(diff)>1.4&&v.speed>12,dt);
  if(ts>3&&Math.abs(v.speed)<1.2)v.stuck+=dt;else v.stuck=0;
  if(v.stuck>1.1){v.rev=1.1;v.stuck=0;}
  if(!v.target&&(wanted>=3||T<policeAlertUntil)&&dist<45&&v.burn<=0)policeShoot(v,tg,dist,dt);}

// ---------- atualização ----------
function updateCarSuspension(v,dt){
  const parts=v.parts;
  if(!v.roadWheels){
    v.roadWheels=parts.wheels.filter(w=>w.pv.parent===v.mesh);
    for(const w of v.roadWheels)w.roadRest=w.pv.position.y;
  }
  if(v.onLift){
    v.pos.y=v.liftY||0;v.sy=null;v.svy=0;
    v.mesh.rotation.x=v.mesh.rotation.z=0;
    for(const w of v.roadWheels)w.pv.position.y=w.roadRest;
    v.roadContact=null;
    return;
  }
  const c=Math.cos(v.heading),s=Math.sin(v.heading);
  const previous=v.roadContact;
  const moving=previous&&Math.hypot(previous.x-v.pos.x,previous.z-v.pos.z)<4;
  v.roadContact={x:v.pos.x,z:v.pos.z};
  let front=0,rear=0,left=0,right=0,frontN=0,rearN=0,leftN=0,rightN=0;
  let wheelbase=0,track=0,impact=0,total=0,peakBase=-Infinity;
  for(const w of v.roadWheels){
    const {x,z}=w.pv.position;
    const wx=v.pos.x+c*x+s*z,wz=v.pos.z-s*x+c*z;
    const base=TERR.base(wx,wz);
    const offset=terrOffset(wx,wz);
    w.roadHeight=base+offset;
    if(moving&&Number.isFinite(w.roadOffset)){
      const mid=terrOffset(wx+(previous.x-v.pos.x)*.5,wz+(previous.z-v.pos.z)*.5);
      impact=Math.max(impact,Math.abs(w.roadOffset-offset),Math.abs(w.roadOffset-mid),Math.abs(offset-mid));
    }
    w.roadOffset=offset;
    const h=w.roadHeight;
    peakBase=Math.max(peakBase,base);total+=h;
    if(z<0){front+=h;frontN++;}else{rear+=h;rearN++;}
    if(x<0){left+=h;leftN++;}else if(x>0){right+=h;rightN++;}
    wheelbase=Math.max(wheelbase,Math.abs(z));track=Math.max(track,Math.abs(x));
  }
  const n=v.roadWheels.length,center=groundY(v.pos.x,v.pos.z);
  const onCurb=regionOf(v.pos.x,v.pos.z)==='porto'&&!isRoad(v.pos.x,v.pos.z)
    &&!ruaReserva(v.pos.x,v.pos.z,1)&&!ladIn(v.pos.x,v.pos.z)&&!avIn(v.pos.x,v.pos.z)
    &&center>.125&&center<.175;
  const limit=onCurb?center:ladIn(v.pos.x,v.pos.z)?center-.045:peakBase-.24;
  const target=n?Math.max(limit,total/n):center;
  if(labMode&&v===player.car&&stepLaboratoryFlight(v,target,moving,dt))return;
  const pitch=frontN&&rearN?Math.atan2(front/frontN-rear/rearN,2*wheelbase):0;
  const roll=leftN&&rightN?Math.atan2(right/rightN-left/leftN,2*track):0;
  const weight=isHeavy(v.type)?1.28:1;
  if(v.sy==null||Math.abs(v.sy-target)>1.5||!moving){v.sy=target;v.svy=0;}
  else{
    const steps=Math.ceil(dt/(1/120));
    for(let i=0;i<steps;i++){
      const h=dt/steps;
      v.svy+=((target-v.sy)*186/weight-v.svy*13)*h;
      v.sy+=v.svy*h;
    }
    v.sy=Math.max(v.sy,target-.1);
  }
  v.pos.y=v.sy;
  v.mesh.rotation.x=lerp(v.mesh.rotation.x,clamp(pitch,-.32,.32),Math.min(1,dt*13));
  v.mesh.rotation.z=lerp(v.mesh.rotation.z,clamp(roll,-.26,.26),Math.min(1,dt*14));
  for(const w of v.roadWheels){
    const {x,z}=w.pv.position;
    const bodyAtWheel=v.sy-z*Math.sin(v.mesh.rotation.x)+x*Math.sin(v.mesh.rotation.z);
    w.pv.position.y=w.roadRest+clamp(w.roadHeight-bodyAtWheel,-.19,.19);
  }
  const speed=Math.abs(v.speed);
  const strike=impact/(60*Math.max(1/240,dt));
  if(strike>.025&&speed>4.5&&!(v.bumpT>T)){
    const j=clamp(strike*(speed-3),0,3.6);
    v.bumpT=T+.22;
    v.svy+=j*(.36+.39/weight);
    v.speed*=1-Math.min(.16,.055*j/weight);
    if(v===player.car){
      shake=Math.max(shake,Math.min(.44,j*.19));
      if(typeof noiseHit==='function')noiseHit(0,Math.min(.27,j*.14),195,.14,.6);
    }
  }
  if(v===player.car&&speed>6&&ruaSurface(v.pos.x,v.pos.z)==='terra'&&wet<.35&&!(v.dustT>T)&&!efeitoLigado('particulas')){// o efeito tem a poeira dele
    v.dustT=T+.09;
    const bx=v.pos.x+s*parts.L*.37,bz=v.pos.z+c*parts.L*.37;
    spawnFx('dust',bx,v.pos.y+.22,bz,s*.8,.7,c*.8,.55,.5,.5,0);
  }
}
function separarCarro(v,dx,dz){
  const x=v.pos.x+dx,z=v.pos.z+dz;
  if(usesTrafficLanes(v)&&!trafficCanMove(v,x,z,v.heading))return;
  v.pos.x=x;v.pos.z=z;
}
function tireDustOffset(v){
  return v.parts.moto
    ? {rear:v.parts.wheels[1].pv.position.z, side:v.parts.wheels[1].pv.position.x}
    : {rear:v.parts.L/2-0.6, side:Math.random()<.5?1:-1};
}
function updateVehicles(dt){
  for(const v of vehicles){
    if(v.mode==='civ')aiCiv(v,dt);else if(v.mode==='chase')aiChase(v,dt);else if(v.mode==='parked')driveCar(v,0,0,true,dt);else if(v.mode==='wreck')v.speed=0;else if(v.mode==='route')aiRoute(v,dt);else if(v.mode==='hunt'){aiChase(v,dt);if(v.burn<=0&&v.driver){const tg=worldFocus(),hd=Math.hypot(tg.x-v.pos.x,tg.z-v.pos.z);if(hd<32)policeShoot(v,tg,hd,dt);}}
    resolveCar(v);
    updateCarSuspension(v,dt);
  }
  for(let i=0;i<vehicles.length;i++)for(let j=i+1;j<vehicles.length;j++){const a=vehicles[i],b=vehicles[j];
    const R7=a.parts.L>6.5||a.parts.trailer||b.parts.L>6.5||b.parts.trailer?20:7;if(Math.abs(a.pos.x-b.pos.x)>R7||Math.abs(a.pos.z-b.pos.z)>R7)continue;const ca=carCircles(a),cb=carCircles(b);let hitAB=false;   // vários pontos podem encostar ao mesmo tempo: o impacto conta uma vez só
    for(const p of ca)for(const q of cb){const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d<2.1&&d>0.001){const nx=dx/d,nz=dz/d,pen=(2.1-d)/2;
      separarCarro(a,nx*pen,nz*pen);separarCarro(b,-nx*pen,-nz*pen);
      const rel=(-Math.sin(a.heading)*a.speed+Math.sin(b.heading)*b.speed)*nx+(-Math.cos(a.heading)*a.speed+Math.cos(b.heading)*b.speed)*nz;
      if(rel<-0.5&&!hitAB){hitAB=true;const imp=Math.abs(rel);a.speed*=0.55;b.speed*=0.55;
        const pc=player.car&&!player.car.autopilot?player.car:null;   // passageiro de app/ônibus não responde pela batida
        if(imp>6){damageCar(a,(imp-6)*2.2,b===pc);damageCar(b,(imp-6)*2.2,a===pc);}
        if(a===player.car||b===player.car){if(imp>5){shake=Math.max(shake,Math.min(1,imp/20));beep(70,0.18,'sawtooth',0.18);sparks((p.x+q.x)/2,0.8,(p.z+q.z)/2,6);}
          const o=a===player.car?b:a;if(o.police&&imp>4&&pc)crime(1,'Bateu na viatura!');}}}}}
  const cx=camera.position.x,cz=camera.position.z;
  for(const v of vehicles){
    const sp=Math.abs(v.speed);v.mesh.visible=v===player.car||Math.abs(v.pos.x-cx)<160&&Math.abs(v.pos.z-cz)<160;
    if(sp>3&&!v.dead){const cs=carCircles(v),hx=-Math.sin(v.heading)*Math.sign(v.speed),hz=-Math.cos(v.heading)*Math.sign(v.speed);
      for(const p of peds){if(p.down>0||p.inside||p.inCar||Math.abs(p.pos.x-v.pos.x)>5||Math.abs(p.pos.z-v.pos.z)>5)continue;if(sp>3.5&&cs.some(c=>Math.hypot(p.pos.x-c.x,p.pos.z-c.z)<1.45)){
        knockPed(p,hx*sp*0.6,hz*sp*0.6,3+sp*0.15);v.speed*=0.85;if(v===player.car&&!v.autopilot){crime(1,'Atropelamento!');scare(p.pos.x,p.pos.z,20);}}}
      for(const pr of props){if(pr.state!=='idle'||Math.abs(pr.home.x-v.pos.x)>4||Math.abs(pr.home.z-v.pos.z)>4)continue;
        if(cs.some(c=>Math.hypot(pr.home.x-c.x,pr.home.z-c.z)<1.1+pr.r)){knockProp(pr,hx*sp*0.8+(Math.random()-0.5)*3,hz*sp*0.8+(Math.random()-0.5)*3,sp);v.speed*=0.93;if(v===player.car)shake=Math.max(shake,0.15);}}
      if(!player.car&&player.down<=0&&sp>5&&cs.some(c=>Math.hypot(player.pos.x-c.x,player.pos.z-c.z)<1.5)){
        damagePlayer(10+sp*0.8);if(player.hp>0){player.down=1.6;player.vel.set(hx*sp*0.5,4,hz*sp*0.5);player.onGround=false;beep(90,0.15,'square',0.15);}}}
    if(v.mesh.visible){const c70=Math.abs(v.pos.x-cx)<70&&Math.abs(v.pos.z-cz)<70;v.parts.det.visible=c70;v.parts.beam.visible=c70&&!v.dead&&beamMat.opacity>0.02;
      const idt=1/Math.max(dt,1e-3),acc=(v.speed-v.prevSpeed)*idt,yr=wrapAng(v.heading-v.prevHeading)*idt,kk=Math.min(1,dt*6);
      v.pitch=lerp(v.pitch,clamp(acc*0.006,-0.07,0.07),kk);v.roll=lerp(v.roll,clamp(-yr*v.speed*0.006,-0.09,0.09),kk);
      v.parts.bg.rotation.x=v.pitch;v.parts.bg.rotation.z=v.roll;
      v.parts.wheels.forEach((w,i)=>{
        w.w.rotation.x-=v.speed*dt/(w.radius||0.38);
        const steerRatio=w.steerRatio??(i<2?1:0);
        w.pv.rotation.y=v.steer*0.45*steerRatio;
      });}
    v.prevSpeed=v.speed;v.prevHeading=v.heading;v.mesh.rotation.y=v.heading;
    if(v.burn>0){v.burn-=dt;v.parts.hood.getWorldPosition(V1);
      if(Math.random()<0.7)spawnFx(Math.random()<.5?'fire':'fire2',V1.x+(Math.random()-0.5),V1.y,V1.z+(Math.random()-0.5),0,2+Math.random()*2,0,0.5,0.35,0.5,-1);
      if(Math.random()<0.25)smokePuff(V1.x,V1.y+0.5,V1.z,0.5);
      if(v.burn<=0){v.dead=true;v.mode='wreck';v.speed=0;v.driver=false;burnCar(v.parts);if(player.car===v)exitCar();explode(v.pos.x,v.pos.z,!!v.byPlayer);}}
    else if(!v.dead&&v.hp<v.maxHp*0.4){v.smokeT-=dt;if(v.smokeT<=0){v.smokeT=v.hp<v.maxHp*0.2?0.08:0.2;v.parts.hood.getWorldPosition(V1);smokePuff(V1.x,V1.y,V1.z,0.3);}}
    if(v.dead){v.deadT+=dt;if(v.deadT<15&&Math.random()<0.12)smokePuff(v.pos.x,1.2,v.pos.z,0.6);}
    if(v===player.car){
      if(keys.Space&&sp>9&&Math.random()<0.6&&!efeitoLigado('particulas')){
        const {rear,side}=tireDustOffset(v);
        const x=v.pos.x+Math.sin(v.heading)*rear+Math.cos(v.heading)*side;
        const z=v.pos.z+Math.cos(v.heading)*rear-Math.sin(v.heading)*side;
        const spread=v.parts.moto?0.25:1;
        spawnFx('dust',x,groundY(x,z)+0.3,z,(Math.random()-0.5)*spread,0.8,(Math.random()-0.5)*spread,0.8,v.parts.moto?0.24:0.4,1,-0.1);
      }
      if(v.boosting){v.parts.exhaust.getWorldPosition(V1);for(let i=0;i<2;i++)spawnFx(Math.random()<.5?'fire':'nitro',V1.x,V1.y,V1.z,Math.sin(v.heading)*6+(Math.random()-0.5),0.3,Math.cos(v.heading)*6+(Math.random()-0.5),0.18,0.3,0.1,0);}}}
  for(let i=vehicles.length-1;i>=0;i--){const v=vehicles[i];
    const abandoned=v.towAt&&T>=v.towAt&&v.mode==='parked'&&!v.driver&&!v.owned&&v!==myCar;
    if(abandoned?focusDist(v.pos.x,v.pos.z)>65:v.dead&&v.deadT>40&&focusDist(v.pos.x,v.pos.z)>45){removeVehicle(v);
    if(!labMode&&vehicles.filter(o=>o.mode==='civ').length<22)spawnOnRoad('civ',Math.random()<.2?'taxi':'sedan',60);}}
  const fl=Math.floor(T*6)%2===0;MAT_RED.emissiveIntensity=fl?1.6:0.1;MAT_BLUE.emissiveIntensity=fl?0.1:1.6;}
