'use strict';
// ===================== SÃO BENTO DO SERTÃO =====================
function buildSertao(){const g=mapGroups.sertao,O=SZ;
  addMesh(worldBox(330,0.2,210,4),M(0xffffff,'terra'),0,-0.1,O-10,false,true,g);
  const road=M(0xffffff,'terra2');addMesh(worldBox(300,0.04,10,4),road,0,0.02,O,false,true,g);addMesh(worldBox(10,0.04,90,4),road,60,0.021,O-45,false,true,g);
  addMesh(worldBox(10,0.04,70,4),road,-60,0.021,O+35,false,true,g);addMesh(worldBox(35,0.04,10,4),road,-132,0.021,O-40,false,true,g);addMesh(worldBox(10,0.04,40,4),road,-115,0.021,O-20,false,true,g);
  // praça com coreto, bancos, ipês
  addMesh(worldBox(34,0.12,26,2),M(0xffffff,'secoGrama'),0,0.06,O-30,false,true,g);addMesh(worldBox(34,0.13,3,2),MAT.stone,0,0.065,O-30,false,true,g);addMesh(worldBox(3,0.135,26,2),MAT.stone,0,0.067,O-30,false,true,g);
  inst(MAT.stone,0,0.35,O-30,6.5,0.6,6.5);for(const dx of[-2.8,2.8])for(const dz of[-2.8,2.8])inst(M(0xfaf6ea),dx,2,O-30+dz,0.25,3.2,0.25);
  inst(M(0xc0392b,'telha'),0,3.75,O-30,7,0.4,7);inst(M(0xc0392b,'telha'),0,4.15,O-30,4.6,0.4,4.6);inst(M(0xc0392b,'telha'),0,4.5,O-30,2,0.4,2);colliders.push(aabb(0,O-30,3.3));
  bench(-8,O-32.6,false,Math.PI);bench(8,O-32.6,false,Math.PI);bench(-8,O-27.4,false,0);bench(8,O-27.4,false,0);
  ipe(-14,O-40);ipe(14,O-40);ipe(-14,O-20);ipe(14,O-20);streetPoles(g,[[-16,O-17.5],[16,O-17.5],[-16,O-42.5],[16,O-42.5]],4);
  // igreja matriz
  const wh=M(0xfaf6ea,'stone'),yl=M(0xf2c230);solidAdd(g,worldBox(14,9,10,4),wh,0,4.5,O-62);colliders.push({minX:-7,maxX:7,minZ:O-67,maxZ:O-57});
  for(const tx of[-5.5,5.5]){inst(wh,tx,7,O-57.5,3,14,3);inst(yl,tx,14.2,O-57.5,3.2,0.4,3.2);inst(wh,tx,15.2,O-57.5,2,1.6,2);inst(yl,tx,16.3,O-57.5,0.8,0.8,0.8);}
  inst(wh,0,9.8,O-57.3,8,1.6,0.6);inst(wh,0,11,O-57.3,4,1,0.6);inst(M(0xd4af37),0,12.6,O-57.3,0.3,2.2,0.3);inst(M(0xd4af37),0,13.1,O-57.3,1.3,0.3,0.3);
  for(const tx of[-7,7])inst(yl,tx,4.5,O-56.9,0.4,9,0.3);inst(yl,0,0.3,O-56.9,14,0.6,0.3);plane(g,2.6,4,M(0x5a3418,'trunk'),0,2,O-56.96,0);
  for(let i=0;i<3;i++)inst(MAT.stone,0,0.15+i*0.3,O-55.2-i*0.6,6,0.3,0.6);signPlane(g,'MATRIZ DE SÃO BENTO',6,0.8,0,6.5,O-56.9,0,'#2a4a8a');
  // casario colonial
  for(let i=0;i<4;i++){cHouse(-27,O-40.5+i*7,10,6,i%COLMATS.length);cHouse(27,O-40.5+i*7,10,6,(i+2)%COLMATS.length);}
  for(let x=-104;x<=104;x+=9){if(Math.abs(x)<22||Math.abs(x-60)<9)continue;cHouse(x,O-9,7.5,6,Math.abs(Math.round(x/9))%COLMATS.length);}
  for(let x=-104;x<=96;x+=9){if(Math.abs(x+60)<9||Math.abs(x+10)<6||Math.abs(x-40)<5)continue;cHouse(x,O+9,7.5,6,Math.abs(Math.round(x/9)+3)%COLMATS.length);}
  signPlane(g,'PADARIA SÃO BENTO',6,0.8,-41,3,O+5.97,Math.PI,'#8a4b2a','#ffe8b0');
  // O lote do bar é aberto. Apoiar a placa existente sem fechar o acesso ou mover o casario.
  const barX=41,barZ=O+5.97,barWood=M(0x6b4423,'trunk');
  inst(barWood,barX,3,barZ+0.11,5.12,0.92,0.18);
  for(const dx of[-2.10,2.10]){
    inst(barWood,barX+dx,1.5,barZ+0.16,0.18,3,0.18);
    colliders.push(aabb(barX+dx,barZ+0.16,0.09));
  }
  signPlane(g,'BAR DO SERTÃO',5,0.8,barX,3,barZ,Math.PI,'#c0392b','#ffe600');
  // posto de gasolina
  inst(M(0xf4f4f4),112,5.2,O+14,15,0.5,10);inst(M(0xd62828),112,4.8,O+14,15.2,0.3,10.2);
  for(const dx of[-6,6])for(const dz of[-4,4]){inst(M(0xf4f4f4),112+dx,2.5,O+14+dz,0.4,5,0.4);colliders.push(aabb(112+dx,O+14+dz,0.25));}
  for(const dx of[-2.5,2.5]){inst(M(0xd62828),112+dx,0.9,O+14,0.8,1.8,1.4);inst(M(0xffffff),112+dx,1.4,O+14.71,0.6,0.5,0.05);colliders.push(aabb(112+dx,O+14,0.8));}
  solidAdd(g,worldBox(8,4,8,4),M(0xf4f4f4,'stone'),124,2,O+15);colliders.push({minX:120,maxX:128,minZ:O+11,maxZ:O+19});signPlane(g,'POSTO SERTÃO',6,1,124,5.2,O+10.96,Math.PI,'#d62828','#fff');
  // casa do Samuel
  solidAdd(g,worldBox(8,3.5,7,4),M(0xffffff,'adobe'),-125,1.75,O-40);inst(M(0xffffff,'telha'),-125,3.75,O-40,9,0.5,8);inst(M(0xffffff,'telha'),-125,4.2,O-40,6,0.4,5);
  plane(g,1.4,2.4,M(0x5a3418,'trunk'),-120.97,1.2,O-40,Math.PI/2);colliders.push({minX:-129,maxX:-121,minZ:O-43.5,maxZ:O-36.5});
  for(let z=-47;z<=-33;z+=2)inst(M(0x6b4423,'trunk'),-131,0.6,O+z,0.15,1.2,0.15);inst(M(0x6b4423,'trunk'),-131,0.9,O-40,0.08,0.08,14);
  DOORS.push({id:'samuel_house',x:-119.6,z:O-40,face:-Math.PI/2,label:'Casa do Samuel',map:'sertao'});MAPS.sertao.respawn={x:-118.5,z:O-38};
  // fazenda: sede, curral com vacas, cata-vento, caixa d'água
  cHouse(110,O-80,12,8,4);const wd=M(0x6b4423,'trunk');
  for(let x=80;x<=100;x+=2){inst(wd,x,0.7,O-75,0.15,1.4,0.15);inst(wd,x,0.7,O-60,0.15,1.4,0.15);}
  for(let z=-75;z<=-60;z+=2){inst(wd,80,0.7,O+z,0.15,1.4,0.15);inst(wd,100,0.7,O+z,0.15,1.4,0.15);}
  for(const y of[0.5,1.1]){inst(wd,90,y,O-75,20,0.1,0.1);inst(wd,90,y,O-60,20,0.1,0.1);inst(wd,80,y,O-67.5,0.1,0.1,15);inst(wd,100,y,O-67.5,0.1,0.1,15);}
  colliders.push({minX:79.8,maxX:100.2,minZ:O-75.2,maxZ:O-74.8},{minX:79.8,maxX:100.2,minZ:O-60.2,maxZ:O-59.8},{minX:79.8,maxX:80.2,minZ:O-75,maxZ:O-60},{minX:99.8,maxX:100.2,minZ:O-75,maxZ:O-60});
  for(let i=0;i<6;i++)mapCows.push(cow(g,rr(83,97),O+rr(-72,-63),rr(0,6.28)));
  for(const dx of[-0.8,0.8])for(const dz of[-0.8,0.8])inst(MAT.post,125+dx,5,O-55+dz,0.12,10,0.12);
  windmill=new THREE.Group();windmill.position.set(125,10.2,O-55.9);
  for(let i=0;i<8;i++){const b=new THREE.Mesh(G(0.3,2.2,0.05),M(0xdddddd));b.position.y=1.1;const p=new THREE.Group();p.rotation.z=i/8*Math.PI*2;p.add(b);windmill.add(p);}g.add(windmill);
  inst(MAT.post,95,4,O-88,0.3,8,0.3);inst(M(0x9a9a9a),95,9,O-88,3,2.5,3);
  // mineradora abandonada do Grupo Ferraz
  solidAdd(g,worldBox(20,7,12,4),M(0x8a5a3a,'stone'),-60,3.5,O+64);colliders.push({minX:-70,maxX:-50,minZ:O+58,maxZ:O+70});plane(g,6,5,M(0x15181c),-60,2.5,O+57.96,Math.PI);
  signPlane(g,'MINERADORA FERRAZ',10,1.2,-60,6,O+57.94,Math.PI,'#5a4a3a','#c8b080');
  for(let i=0;i<8;i++)inst(M(0x8a8478,'stone'),-75+rr(-4,4),rr(0.3,1),O+rr(50,70),rr(1,2.5),rr(0.6,2),rr(1,2.5));
  MAPS.sertao.mina={x:-60,z:O+55};MAPS.sertao.praca={x:0,z:O-24};MAPS.sertao.posto={x:112,z:O+8};MAPS.sertao.fazenda={x:90,z:O-56};
  // vegetação seca
  const okSpot=(x,z)=>!ruaReserva(x,z,2)&&Math.abs(z-O)>8&&Math.abs(x-60)>8&&Math.abs(x+60)>8&&!(Math.abs(x)<40&&z<O-14&&z>O-70)&&!(x>75&&x<130&&z<O-50)&&!(x>100&&z>O)&&!(x<-110&&z<O-30)&&!(Math.abs(x)<108&&Math.abs(z-O)<14)&&!(x>10&&x<100&&z>O+12&&z<O+78)&&!(x>62&&x<82&&z<O-78);   // sítio e cooperativa (Etapa 11)
  for(let i=0,n=0;i<300&&n<38;i++){const x=rr(-148,148),z=O+rr(-96,76);if(okSpot(x,z)){cactus(x,z,rr(2,4));n++;}}
  for(let i=0,n=0;i<300&&n<20;i++){const x=rr(-148,148),z=O+rr(-96,76);if(okSpot(x,z)){dryTree(x,z);n++;}}
  for(let i=0;i<25;i++){const x=rr(-148,148),z=O+rr(-96,76);if(okSpot(x,z))inst(M(0x9a9286,'stone'),x,0.3,z,rr(0.6,1.6),rr(0.4,1),rr(0.6,1.6));}
  // viagem: ponto de ônibus e rodovia
  inst(MAT.post,-10,2.6,O+6.8,3.4,0.12,1.6);inst(M(0x9cc4dc),-10,1.4,O+7.5,3.2,2.2,0.08,false);signPlane(g,'ÔNIBUS',1.6,0.5,-7.6,2.4,O+6.4,Math.PI,'#1a5fd0');
  TRAVEL.push({map:'sertao',x:-10,z:O+6.4,r:2.4,car:false});MAPS.sertao.arriveFoot={x:-10,z:O+5,face:0};
  inst(MAT.post,144,3.5,O-6,0.3,7,0.3);inst(MAT.post,144,3.5,O+6,0.3,7,0.3);signPlane(g,'RODOVIA → PORTO DOURADO • VILA AURORA',12,1.6,144,6.4,O,-Math.PI/2,'#1e7a3a');
  TRAVEL.push({map:'sertao',x:144,z:O+2,r:5,car:true});MAPS.sertao.arriveCar={x:130,z:O+2.2,h:Math.PI/2};
  MAPS.sertao.police=[{x:-140,z:O-2.2,h:-Math.PI/2},{x:140,z:O+2.2,h:Math.PI/2}];
  MAPS.sertao.route=[{x:120,z:O+2.2},{x:135,z:O},{x:120,z:O-2.2},{x:-120,z:O-2.2},{x:-135,z:O},{x:-120,z:O+2.2}];
  colParts.forEach((l,i)=>{if(l.length){const m=new THREE.Mesh(mergeBoxes(l),[COLMATS[i],LAJE]);m.castShadow=m.receiveShadow=true;g.add(m);solid.push(m);}});
  flushInst(g);}
function spawnSertaoLife(){const O=SZ,R=MAPS.sertao.route;
  [['pickup',0],['fusca',3]].forEach(([t,i])=>{const p=R[i];const v=spawnVehicle({x:p.x,z:p.z,heading:i<3?Math.PI/2:-Math.PI/2,mode:'route',type:t});v.route=R;v.ri=(i+1)%R.length;v.routeSpeed=9;});
  spawnVehicle({x:108,z:O+14,heading:0,mode:'parked',type:'pickup'});spawnVehicle({x:-112,z:O-46,heading:0,mode:'parked',type:'fusca',color:0x2e86de});
  for(let i=0;i<8;i++){const z=O+(i%2?-6.6:6.6);spawnPed(rr(-90,90),z,{route:[{x:-95,z},{x:95,z}].sort(()=>Math.random()-0.5)});}
  for(let i=0;i<4;i++)spawnPed(rr(-12,12),O-30+rr(-10,10),{route:[{x:-15,z:O-41},{x:15,z:O-41},{x:15,z:O-19},{x:-15,z:O-19}]});
  const sertLook=()=>({skin:mpick(SKIN_TONES),shirt:mpick(SHIRTS),pants:0x6b4f3a,shoes:0x8a4b2a,hair:0xdddddd,hairStyle:'curto',hat:'chapeu',hatColor:0xc8a060,beard:null,shirtPat:'xadrez'});
  [[-3.6,O-33,0.6],[3.6,O-33.5,-0.5],[0,O-25.6,Math.PI]].forEach(([x,z,f])=>spawnPed(x,z,{role:'vendor',home:{x,z,face:f},look:sertLook()}));
  spawnPed(110,O+9.5,{role:'vendor',home:{x:110,z:O+9.5,face:0},look:{skin:0xb98058,shirt:0xd62828,pants:0x2c3e50,shoes:0x262626,hair:0x111111,hairStyle:'curto',hat:'bone',hatColor:0xd62828,beard:null,shirtPat:'liso'}});}
