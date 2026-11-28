'use strict';
// =====================================================================================
//  OFICINA DO SEU ANTÔNIO (Vila) por dentro: galpão aberto com 3 boxes e elevadores
//  automotivos. Os carros da missão do conserto ficam erguidos nos elevadores, dentro da
//  oficina (antes ficavam no meio da calçada); consertado, o elevador desce o carro.
// =====================================================================================
const SHOP={x0:14,x1:32,z0:-14,z1:-2,bays:[17,23,29],liftZ:-7.5,liftUp:1.15,lifts:[]};
function rebuildWorkshop(){const g=mapGroups.vila,O=VZ;
  // tira o bloco maciço antigo (e a "porta" desenhada)
  for(const m of g.children.slice()){const p=m.position;if(Math.abs(p.x-23)<0.01&&(Math.abs(p.z-(O-8))<0.01&&Math.abs(p.y-2.5)<0.01||Math.abs(p.z-(O-1.97))<0.01&&Math.abs(p.y-2)<0.01)){g.remove(m);const i=solid.indexOf(m);if(i>=0)solid.splice(i,1);}}
  for(let i=colliders.length-1;i>=0;i--){const c=colliders[i];if(c.minX===14&&c.maxX===32&&Math.abs(c.minZ-(O-14))<0.01&&Math.abs(c.maxZ-(O-2))<0.01)colliders.splice(i,1);}
  const wall=M(0xb8b4ac,'stone'),dark=M(0x3a3d42),floor=M(0x8e9196,'stone'),yel=M(0xf2c230,'paint'),red=M(0xc0392b,'paint');
  const W=(w,h,d,m,x,y,z,sol)=>{const me=addMesh(G(w,h,d),m,x,y,O+z,true,true,g);if(sol)solid.push(me);return me;};
  W(18,0.08,12,floor,23,0.04,-8);W(18,5,0.4,wall,23,2.5,-13.8,true);W(0.4,5,12,wall,14.2,2.5,-8,true);W(0.4,5,12,wall,31.8,2.5,-8,true);W(18.6,0.35,12.6,M(0x8a8e92),23,5.15,-8);
  for(const x of[20,26])W(0.4,5,0.4,wall,x,2.5,-2.2,true);W(18,1.1,0.4,wall,23,4.45,-2.2,true);
  signPlane(g,'OFICINA DO ANTÔNIO',12,1.1,23,4.45,O-1.97,0,'#e67e22','#111');
  colliders.push({minX:14,maxX:32,minZ:O-14,maxZ:O-13.6},{minX:14,maxX:14.4,minZ:O-14,maxZ:O-2},{minX:31.6,maxX:32,minZ:O-14,maxZ:O-2},{minX:19.8,maxX:20.2,minZ:O-2.4,maxZ:O-2},{minX:25.8,maxX:26.2,minZ:O-2.4,maxZ:O-2});
  // faixas amarelas dos boxes, bancada, painel de ferramentas, pneus, tambores, compressor e luminárias
  for(const x of[20,26])W(0.12,0.02,11,yel,x,0.09,-8);for(const x of SHOP.bays)W(4.4,0.02,0.12,yel,x,0.09,-12.9);
  W(4,0.9,0.8,M(0x5a3a22,'trunk'),17.5,0.45,-13.1);W(4.2,0.08,0.9,M(0x7f8c8d),17.5,0.94,-13.1);W(3.6,1.6,0.06,M(0x2c3e50),17.5,2.2,-13.55);
  for(let i=0;i<9;i++)W(0.08,0.3+(i%3)*0.12,0.04,M(i%2?0xc0392b:0x9aa0a6),16+i*0.38,2.2,-13.5);
  for(let i=0;i<4;i++)W(0.9,0.38,0.9,M(0x1a1a1a),30.6,0.2+i*0.4,-12.6);for(let i=0;i<3;i++)W(0.9,0.38,0.9,M(0x1a1a1a),30.6,0.2+i*0.4,-11.4);
  for(const [x,z,c] of[[15.2,-12.8,0x2e86de],[15.2,-11.9,0xc0392b],[16.1,-12.8,0x27ae60]]){const d=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,0.95,10),M(c,'paint'));d.position.set(x,0.48,O+z);g.add(d);}
  W(0.7,0.9,0.6,red,24.8,0.45,-13.2);W(0.5,0.5,0.5,M(0x2a2a2a),24.8,1.15,-13.2);
  for(const x of SHOP.bays){W(2.4,0.08,0.3,M(0xf4f4f4,'paint',{emissive:0xffffe0,emissiveIntensity:0.6}),x,4.9,-8);}
  // elevadores automotivos (2 colunas + braços), um por box
  SHOP.lifts=SHOP.bays.map(x=>{const L={x,z:SHOP.liftZ,y:0,target:0,arms:new THREE.Group()};
    for(const s of[-1,1]){W(0.35,2.9,0.35,M(0x2e86de,'paint'),x+s*1.75,1.45,SHOP.liftZ);W(0.6,0.06,0.6,dark,x+s*1.75,0.1,SHOP.liftZ);colliders.push(aabb(x+s*1.75,O+SHOP.liftZ,0.22));}
    W(0.3,0.4,0.25,M(0x333333),x-1.75,1.2,SHOP.liftZ+0.3);L.arms.position.set(x,0,O+SHOP.liftZ);g.add(L.arms);
    for(const s of[-1,1])for(const dz of[-1.1,1.1]){const a=new THREE.Mesh(G(1.4,0.1,0.18),yel);a.position.set(s*1.05,0.15,dz);L.arms.add(a);const pad=new THREE.Mesh(G(0.22,0.08,0.22),M(0x111111));pad.position.set(s*0.4,0.24,dz);L.arms.add(pad);}
    return L;});}
function updateLifts(dt){for(const L of SHOP.lifts){L.y+=clamp(L.target-L.y,-dt*0.6,dt*0.6);L.arms.position.y=L.y;if(L.car&&vehicles.includes(L.car)){L.car.liftY=L.y;L.car.pos.y=L.y;}}}
// a missão de conserto na Vila usa os boxes
const _repairStartW=STEP.repair.start;
STEP.repair.start=function(m,s){if(s.at!=='oficina'||!SHOP.lifts.length)return _repairStartW(m,s);m.data.rep=[];
  for(let i=0;i<Math.min(s.n,SHOP.lifts.length);i++){const L=SHOP.lifts[i],x=L.x,z=VZ+L.z;for(const o of vehicles.slice())if(o!==player.car&&Math.hypot(o.pos.x-x,o.pos.z-z)<3)removeVehicle(o);
    const v=spawnVehicle({x,z,heading:Math.PI,mode:'parked',type:pick(['sedan','fusca','kombi','pickup']),fixed:true});v.hp=v.maxHp*0.2;v.driver=false;v.onLift=L;L.car=v;L.y=L.target=SHOP.liftUp;v.liftY=SHOP.liftUp;v.pos.y=SHOP.liftUp;
    m.data.rep.push({v,p:0,lift:L});m.data.cars['rep'+i]=v;}};
// consertado: o elevador desce o carro
const _rmgCloseW=rmgClose;
rmgClose=function(done){const r=RMG.r;_rmgCloseW(done);if(done&&r&&r.lift){r.lift.target=0;}};
// soltar os elevadores quando a missão acaba
function releaseLifts(){for(const L of SHOP.lifts){if(L.car&&!vehicles.includes(L.car)){L.car=null;L.target=0;}}}
let shopReady=false;
const _updatePhoneW=updatePhone;
updatePhone=function(dt){_updatePhoneW(dt);if(!started)return;if(!shopReady&&mapGroups.vila){shopReady=true;rebuildWorkshop();}updateLifts(dt);releaseLifts();};
