'use strict';
// ===================== SÃO BENTO DO SERTÃO =====================
// Piloto de volumetria: lotes vizinhos começam em x=34.75 e 45.25.
// A montagem concentra paredes reais, vãos e volumes do telhado no mesmo lote.
function buildBarSertao(parent,O){
  const g=new THREE.Group();g.name='Bar do Sertão';parent.add(g);
  const x0=36.45,x1=44.25,z0=7.35,z1=15.55,xa=39.15,z2=19.2,H=3.65,A=3.05;
  const cream=M(0xe4bd85,'w_white'), base=M(0x895242,'stone'), wood=M(0x795033,'trunk'),
    jamb=M(0xead6a9,'stone'), tile=M(0xb45637,'telha'), sill=M(0xae8c68,'stone'),
    pane=M(0x4b756f), slab=M(0xc4aa85,'stone'), dark=M(0x4d352a,'trunk');
  const parts=new Map();
  const box=(l,r,a,b,bottom,top,mat,blocks=false)=>{
    const w=r-l,d=b-a,h=top-bottom;
    if(!parts.has(mat))parts.set(mat,[]);
    parts.get(mat).push({geo:worldBox(w,h,d,2),x:(l+r)/2,y:(bottom+top)/2,z:O+(a+b)/2});
    if(blocks)colliders.push({minX:l,maxX:r,minZ:O+a,maxZ:O+b});
  };
  const wall=(axis,at,from,to,h,mat=cream)=>{
    const q=.105;
    return axis==='x'?box(from,to,at-q,at+q,0,h,mat,true):box(at-q,at+q,from,to,0,h,mat,true);
  };
  const doorway=(axis,at,from,to,l,r,h,clear)=>{
    wall(axis,at,from,l,h);wall(axis,at,r,to,h);
    const q=.105;
    if(axis==='x')box(l,r,at-q,at+q,clear,h,cream);
    else box(at-q,at+q,l,r,clear,h,cream);
  };
  // Pisos e passeio no lote, sem descer até a pista ou criar obstáculo de navegação.
  box(x0,x1,z0,z1,0,.06,slab);
  box(xa,x1,z1,z2,0,.06,slab);
  box(39.28,42.72,5.38,z0,0,.05,slab);
  for(let i=0;i<6;i++)for(let j=0;j<3;j++)
    box(39.40+i*.53,39.88+i*.53,5.50+j*.58,6.01+j*.58,.05,.067+j%2*.003,sill);
  // Salão maior; entrada recuada na calçada e percurso livre até o anexo.
  doorway('x',z0,x0,x1,39.98,41.72,H,2.58);
  wall('z',x0,z0,z1,H);wall('z',x1,z0,z1,H);
  wall('x',z1,x0,xa,H);doorway('x',z1,xa,x1,40.08,41.56,H,2.47);
  // Anexo mais baixo: circulação para serviço e banheiro separados por divisória.
  wall('z',xa,z1,z2,A);wall('z',x1,z1,z2,A);wall('x',z2,xa,x1,A);
  doorway('x',17.48,xa,x1,40.05,41.36,A,2.43);
  // Janelas de madeira com molduras 3D, platibanda e portas sem colisores invisíveis nos vãos.
  for(const [l,r] of [[37.04,39.09],[42.43,43.69]]){
    box(l-.10,r+.10,z0-.14,z0-.095,.98,2.35,jamb);
    box(l,r,z0-.16,z0-.13,1.12,2.2,pane);
    box(l-.16,r+.16,z0-.22,z0-.11,.94,1.04,sill);
    const x=(l+r)/2;
    box(x-.035,x+.035,z0-.183,z0-.145,1.10,2.21,wood);
  }
  for(const y of [1.24,1.57,1.9,2.18]){
    box(x0-.17,x0-.095,9,12,y,y+.065,jamb);
    box(x1+.095,x1+.17,9.45,12.4,y,y+.065,jamb);
  }
  box(x0-.03,x1+.03,z0-.13,z0-.095,3.45,3.63,base);
  box(39.78,41.92,z0-.62,z0-.13,2.62,2.77,tile);
  signPlane(g,'BAR DO SERTÃO',5,0.72,41,3.10,O+z0-.127,Math.PI,'#c0392b','#ffe600');
  // Beirais com duas alturas evidenciam a planta em L de frente, dos lados e dos fundos.
  box(x0-.22,x1+.22,z0-.25,z1+.18,H,H+.27,tile);
  box(x0+.37,x1-.37,z0+.18,z1-.24,H+.27,H+.52,tile);
  box(xa-.18,x1+.18,z1+.12,z2+.23,A,A+.22,tile);
  box(xa+.35,x1-.35,z1+.32,z2-.14,A+.22,A+.41,tile);
  // Mobiliário junto às paredes: liberar o eixo das três portas e os espaços de aproximação.
  const ceramic=M(0xe7ece7,'stone'), metal=M(0x909e9c,'stone'), teal=M(0x527a71,'w_white');
  // Salão: banco e mesa em alturas coerentes com o rig de 2,07 u.
  box(36.74,37.20,9.70,12.48,.06,.53,wood,true);
  box(36.70,36.84,9.70,12.48,.48,1.04,dark);
  box(37.83,38.02,10.25,11.66,.06,.94,dark);
  box(37.48,38.55,10.17,11.75,.88,1.01,wood,true);
  box(37.76,38.18,10.69,11.02,1.01,1.08,ceramic);
  box(42.62,43.72,11.75,14.05,.06,1.07,wood,true);
  box(42.51,43.82,11.64,14.16,1.07,1.17,dark);
  // Serviço: bancada com cuba, torneira, armário e fogão, sem preencher o corredor.
  box(42.62,43.88,16.03,17.04,.06,1.04,teal,true);
  box(42.54,43.96,15.95,17.12,1.04,1.12,metal);
  box(42.74,43.37,16.25,16.89,1.121,1.135,pane);
  box(43.27,43.38,16.34,16.44,1.12,1.36,ceramic);
  box(43.45,43.84,16.03,16.93,1.12,1.20,dark);
  for(const z of [16.19,16.63])box(43.52,43.78,z,z+.19,1.2,1.23,metal);
  box(43.84,44.08,16.00,17.24,1.48,1.56,wood);
  box(43.70,44.05,16.11,16.45,1.56,1.81,ceramic);
  // Banheiro: peças baixas e um espelho, liberando um lado inteiro para chegar e virar.
  box(xa+.12,x1-.12,17.60,z2-.12,.06,.085,teal);
  box(43.34,43.98,17.86,18.39,.085,.91,ceramic,true);
  box(43.27,44.05,17.77,18.48,.88,.99,ceramic);
  box(43.38,43.86,17.92,18.32,.99,1.006,teal);
  box(43.88,43.97,18.10,18.19,1.0,1.24,metal);
  box(44.094,44.117,17.82,18.44,1.36,2.06,teal);
  box(42.46,42.96,18.66,19.06,.085,.77,ceramic,true);
  box(42.33,43.09,18.38,18.86,.085,.51,ceramic,true);
  box(42.46,42.96,18.44,18.75,.51,.54,metal);
  // Etiquetas locais; saída e futuros usos não alteram interações ou saves nesta fase.
  signPlane(g,'SERVIÇO',1.16,.18,40.82,2.66,O+z1-.12,Math.PI,'#5b4938','#f7e9c7');
  signPlane(g,'BANHEIRO',1.22,.18,40.70,2.64,O+17.48-.12,Math.PI,'#355851','#f7e9c7');
  g.userData.pontosDeUso={
    assento:{x:37.27,z:O+12.93,ry:Math.PI},
    balcao:{x:42.12,z:O+12.80,ry:-Math.PI/2},
    bancada:{x:42.15,z:O+16.53,ry:-Math.PI/2},
    piaBanheiro:{x:42.88,z:O+17.98,ry:-Math.PI/2},
    vasoSanitario:{x:41.94,z:O+18.62,ry:-Math.PI/2}
  };
  // Vaso de planta encostado no lado da fachada, fora do corredor da porta.
  box(37.02,37.44,6.63,7.05,.055,.48,base,true);
  box(36.93,37.53,6.54,7.14,.42,.71,M(0x57713e,'leaves'));
  // Uma malha por material, sem redesenhar cada pedrinha da soleira.
  // Ancorar na cidade local é essencial porque os vértices foram agregados.
  for(const [mat,entries] of parts){
    const geometry=mergeBoxes(entries).translate(0,0,-O);geometry.clearGroups();
    const m=new THREE.Mesh(geometry,mat);m.position.z=O;m.castShadow=m.receiveShadow=true;
    g.add(m);solid.push(m);
  }
}

// Uma fonte para os patamares desenhados e o apoio local do jogador a pé.
const MATRIZ_STEP={halfWidth:3,front:-54.9,depth:.6,rise:.3,count:3};
function matrizStairTop(x,z){
  if(curMap!=='sertao'||indoor||Math.abs(x)>MATRIZ_STEP.halfWidth)return null;
  const {front,depth,rise,count}=MATRIZ_STEP,dist=(SZ+front)-z;
  if(dist<0||dist>=count*depth)return null;
  return (1+Math.floor(dist/depth))*rise;
}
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
  const {halfWidth,front,depth,rise,count}=MATRIZ_STEP;
  for(let i=0;i<count;i++)inst(MAT.stone,0,(i+.5)*rise,O+front-(i+.5)*depth,2*halfWidth,rise,depth);
  signPlane(g,'MATRIZ DE SÃO BENTO',6,0.8,0,6.5,O-56.9,0,'#2a4a8a');
  // casario colonial
  for(let i=0;i<4;i++){cHouse(-27,O-40.5+i*7,10,6,i%COLMATS.length);cHouse(27,O-40.5+i*7,10,6,(i+2)%COLMATS.length);}
  for(let x=-104;x<=104;x+=9){if(Math.abs(x)<22||Math.abs(x-60)<9)continue;cHouse(x,O-9,7.5,6,Math.abs(Math.round(x/9))%COLMATS.length);}
  for(let x=-104;x<=96;x+=9){if(Math.abs(x+60)<9||Math.abs(x+10)<6||Math.abs(x-40)<5)continue;cHouse(x,O+9,7.5,6,Math.abs(Math.round(x/9)+3)%COLMATS.length);}
  signPlane(g,'PADARIA SÃO BENTO',6,0.8,-41,3,O+5.97,Math.PI,'#8a4b2a','#ffe8b0');
  buildBarSertao(g,O);
  // posto de gasolina
  inst(M(0xf4f4f4),112,5.2,O+14,15,0.5,10);inst(M(0xd62828),112,4.8,O+14,15.2,0.3,10.2);
  for(const dx of[-6,6])for(const dz of[-4,4]){inst(M(0xf4f4f4),112+dx,2.5,O+14+dz,0.4,5,0.4);colliders.push(aabb(112+dx,O+14+dz,0.25));}
  for(const dx of[-2.5,2.5]){inst(M(0xd62828),112+dx,0.9,O+14,0.8,1.8,1.4);inst(M(0xffffff),112+dx,1.4,O+14.71,0.6,0.5,0.05);colliders.push(aabb(112+dx,O+14,0.8));}
  solidAdd(g,worldBox(8,4,8,4),M(0xf4f4f4,'stone'),124,2,O+15);colliders.push({minX:120,maxX:128,minZ:O+11,maxZ:O+19});signPlane(g,'POSTO SERTÃO',6,1,124,5.2,O+10.96,Math.PI,'#d62828','#fff');
  // Casa do Samuel: casca 9,4 × 11,4 para a planta de 9 × 11 girada.
  // Porta no ponto original; beiral rente à parede no lado da curva do Açude.
  const samuel=solidAdd(g,worldBox(9.4,3.8,11.4,4),M(0xffffff,'adobe'),-125.7,1.9,O-43);
  samuel.name='samuel-shell';
  const telhaSamuel=M(0xffffff,'telha');
  addMesh(worldBox(9.9,0.5,11.75,4),telhaSamuel,-125.7,4.05,O-43.175,false,true,g).name='samuel-eave';
  addMesh(worldBox(5,0.4,8,4),telhaSamuel,-125.7,4.5,O-43.175,false,true,g).name='samuel-roof';
  plane(g,1.4,2.4,M(0x5a3418,'trunk'),-120.97,1.2,O-40,Math.PI/2);
  colliders.push({minX:-130.4,maxX:-121,minZ:O-48.7,maxZ:O-37.3});
  for(let z=-47;z<=-33;z+=2)inst(M(0x6b4423,'trunk'),-131,0.6,O+z,0.15,1.2,0.15);inst(M(0x6b4423,'trunk'),-131,0.9,O-40,0.08,0.08,14);
  DOORS.push({id:'samuel_house',x:-119.6,z:O-40,face:-Math.PI/2,exitPoint:{x:-119.8,z:O-41.5},label:'Casa do Samuel',map:'sertao'});MAPS.sertao.respawn={x:-118.5,z:O-42,snapToFloor:true};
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
  addRegionalCasario(g,colParts,COLMATS,O);
  flushInst(g);}
function spawnSertaoLife(){const O=SZ,R=MAPS.sertao.route;
  [['pickup',0],['fusca',3]].forEach(([t,i])=>{const p=R[i];const v=spawnVehicle({x:p.x,z:p.z,heading:i<3?Math.PI/2:-Math.PI/2,mode:'route',type:t});v.route=R;v.ri=(i+1)%R.length;v.routeSpeed=9;});
  spawnVehicle({x:108,z:O+14,heading:0,mode:'parked',type:'pickup'});spawnVehicle({x:-112,z:O-46,heading:0,mode:'parked',type:'fusca',color:0x2e86de});
  for(let i=0;i<8;i++){const z=O+(i%2?-6.6:6.6);spawnPed(rr(-90,90),z,{route:[{x:-95,z},{x:95,z}].sort(()=>Math.random()-0.5)});}
  for(let i=0;i<4;i++)spawnPed(rr(-12,12),O-30+rr(-10,10),{route:[{x:-15,z:O-41},{x:15,z:O-41},{x:15,z:O-19},{x:-15,z:O-19}]});
  const sertLook=()=>({skin:mpick(SKIN_TONES),shirt:mpick(SHIRTS),pants:0x6b4f3a,shoes:0x8a4b2a,hair:0xdddddd,hairStyle:'curto',hat:'chapeu',hatColor:0xc8a060,beard:null,shirtPat:'xadrez'});
  [[-3.6,O-33,0.6],[3.6,O-33.5,-0.5],[0,O-25.6,Math.PI]].forEach(([x,z,f])=>spawnPed(x,z,{role:'vendor',home:{x,z,face:f},look:sertLook()}));
  spawnPed(110,O+9.5,{role:'vendor',home:{x:110,z:O+9.5,face:0},look:{skin:0xb98058,shirt:0xd62828,pants:0x2c3e50,shoes:0x262626,hair:0x111111,hairStyle:'curto',hat:'bone',hatColor:0xd62828,beard:null,shirtPat:'liso'}});}
