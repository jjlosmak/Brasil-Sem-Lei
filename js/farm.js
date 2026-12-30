'use strict';
// =====================================================================================
//  ETAPA 11 — INTERIOR, AGRICULTURA E MÁQUINAS
//  Sítio Boa Esperança (São Bento), à venda: casa, galpão, silo, bomba d'água e 6 talhões.
//  Ciclo: preparar a terra com o trator → plantar (trator com a semente escolhida) →
//  irrigar todo dia (ou chuva) → colher com a colheitadeira → silo → caminhão basculante
//  até a Cooperativa (ou vender na porteira pelo app, mais barato).
//  App AgroGestão; trabalhadores contratados (tratorista, irrigação, colheita).
// =====================================================================================
const CROPS={
  milho:{n:'Milho',ic:'🌽',days:3,seed:40,yield:20,price:6},feijao:{n:'Feijão',ic:'🫘',days:2,seed:50,yield:12,price:11},
  mandioca:{n:'Mandioca',ic:'🥔',days:4,seed:30,yield:26,price:5},cafe:{n:'Café',ic:'☕',days:5,seed:90,yield:10,price:18},cana:{n:'Cana',ic:'🎋',days:4,seed:35,yield:30,price:4}};
const WORKERS={tratorista:{n:'Seu Zé',role:'Tratorista',wage:30,does:'prepara e planta os talhões'},irrigador:{n:'Dona Rita',role:'Irrigação',wage:20,does:'liga a irrigação todo dia'},colhedor:{n:'Toinho',role:'Colheita',wage:30,does:'colhe o que estiver pronto e leva pro silo'}};
const FARM_PRICE=6000,MACH_PRICE={colheitadeira:3000,basculante:1500};
Object.assign(LIFE0,{farm:{owned:false,plots:[],stock:{},crop:'milho',workers:{},machines:{},prices:{},day:0,wet:false}});
const OZs=()=>SZ;
// A porteira fica ao lado do Bar do Sertão; o caminho interno (road) continua atrás dele.
const FARM={road:40,gate:31,house:{x:24,z:30},shed:{x:24,z:54},silo:{x:36,z:68},pump:{x:44,z:26},sign:{x:31,z:15.5},coop:{x:72,z:-86},
  plotC:[[54,38],[70,38],[86,38],[54,58],[70,58],[86,58]],PW:12,PD:10,CX:4,CZ:3};
const FV={meshes:[],veh:{}};   // malhas dos talhões e máquinas
function farmState(){const F=LIFE.farm||(LIFE.farm=JSON.parse(JSON.stringify(LIFE0.farm)));
  if(!F.plots||F.plots.length!==6)F.plots=FARM.plotC.map(()=>({st:'mato',crop:null,grow:0,wet:false,cells:new Array(12).fill(0),stubble:false}));
  for(const k in CROPS){if(F.stock[k]==null)F.stock[k]=0;if(!F.prices[k])F.prices[k]=CROPS[k].price;}return F;}
// ---------------------------------------------------------------- cenário
function farmBuild(){const g=mapGroups.sertao,O=OZs();
  const dirt=M(0xffffff,'terra2'),wood=M(0x8a5a33,'trunk'),dark=M(0x5a3a22,'trunk'),wh=M(0xfaf6ea,'stone'),roof=M(0xffffff,'telha');
  addMesh(worldBox(7,0.04,54,4),dirt,FARM.road,0.022,O+47,false,true,g);addMesh(worldBox(7,0.04,15,4),dirt,FARM.gate,0.024,O+12.5,false,true,g);addMesh(worldBox(16,0.04,6,4),dirt,(FARM.gate+FARM.road)/2,0.021,O+23,false,true,g);addMesh(worldBox(52,0.04,6,4),dirt,70,0.023,O+48,false,true,g);addMesh(worldBox(22,0.04,7,4),dirt,30,0.022,O+42,false,true,g);
  // cerca com porteira
  const f=[];for(let x=12;x<=98;x+=3){if(Math.abs(x-FARM.gate)<4.5)continue;f.push([0.14,1.2,0.14,x,0.6,O+18]);}for(let z=18;z<=76;z+=3){f.push([0.14,1.2,0.14,12,0.6,O+z]);f.push([0.14,1.2,0.14,98,0.6,O+z]);}for(let x=12;x<=98;x+=3)f.push([0.14,1.2,0.14,x,0.6,O+76]);
  v6boxes(f,dark,g);const rails=[];for(const y of[0.45,0.95]){rails.push([FARM.gate-4.5-12,0.08,0.08,(12+FARM.gate-4.5)/2,y,O+18],[98-FARM.gate-4.5,0.08,0.08,(98+FARM.gate+4.5)/2,y,O+18],[0.08,0.08,58,12,y,O+47],[0.08,0.08,58,98,y,O+47],[86,0.08,0.08,55,y,O+76]);}v6boxes(rails,dark,g,false);
  colliders.push({minX:11.9,maxX:FARM.gate-4.4,minZ:O+17.9,maxZ:O+18.1},{minX:FARM.gate+4.4,maxX:98.1,minZ:O+17.9,maxZ:O+18.1},{minX:11.9,maxX:12.1,minZ:O+18,maxZ:O+76},{minX:97.9,maxX:98.1,minZ:O+18,maxZ:O+76},{minX:12,maxX:98,minZ:O+75.9,maxZ:O+76.1});
  // Placa em arco, alta o bastante para caminhão e colheitadeira passarem por baixo.
  FARM.signMesh=signPlane(g,'SÍTIO BOA ESPERANÇA',6,0.9,FARM.gate,5,O+17.85,Math.PI,'#3a6b3a','#ffe8b0');v6boxes([[0.22,5.4,0.22,FARM.gate-4.5,2.7,O+18],[0.22,5.4,0.22,FARM.gate+4.5,2.7,O+18],[9.4,0.2,0.2,FARM.gate,5.5,O+18]],dark,g,false);
  FARM.saleSign=new THREE.Mesh(new THREE.PlaneGeometry(2.6,0.6),new THREE.MeshBasicMaterial({map:signTex('VENDE-SE · $'+FARM_PRICE.toLocaleString('pt-BR'),'#d62828','#ffffff',96,20)}));FARM.saleSign.position.set(FARM.gate,4.2,O+17.85);FARM.saleSign.rotation.y=Math.PI;g.add(FARM.saleSign);
  // casa do sítio com varanda
  const H=FARM.house;solidAdd(g,worldBox(10,3.4,7,4),M(0xffffff,'adobe'),H.x,1.7,O+H.z);colliders.push({minX:H.x-5,maxX:H.x+5,minZ:O+H.z-3.5,maxZ:O+H.z+3.5});
  addMesh(G(11,0.4,8.6),roof,H.x,3.6,O+H.z-0.6,true,false,g);addMesh(G(8,0.4,6),roof,H.x,4,O+H.z-0.6,true,false,g);addMesh(G(10,0.12,2.4),M(0x9a7048,'trunk'),H.x,0.1,O+H.z-4.6,false,true,g);
  for(const dx of[-4.6,0,4.6])addMesh(G(0.18,3.2,0.18),wood,H.x+dx,1.6,O+H.z-5.6,true,false,g);addMesh(G(1.2,2.2,0.06),M(0x5a3418,'trunk'),H.x,1.1,O+H.z-3.53,false,false,g);
  for(const dx of[-3,3])addMesh(G(1.2,1,0.06),M(0x2b4a6b),H.x+dx,1.8,O+H.z-3.53,false,false,g);
  // galpão aberto (frente para o leste)
  const S=FARM.shed;const shedB=[[0.3,4,14,S.x-6,2,O+S.z],[12,4,0.3,S.x,2,O+S.z-7],[12,4,0.3,S.x,2,O+S.z+7]];v6boxes(shedB,M(0xb0b4b8,'stone'),g);addMesh(G(13,0.25,15),M(0x8a8e92),S.x,4.1,O+S.z,true,false,g);
  for(const z of[-7,7])addMesh(G(0.3,4,0.3),M(0x8a8e92),S.x+6,2,O+S.z+z,true,false,g);colliders.push({minX:S.x-6.3,maxX:S.x-5.7,minZ:O+S.z-7,maxZ:O+S.z+7},{minX:S.x-6,maxX:S.x+6,minZ:O+S.z-7.2,maxZ:O+S.z-6.8},{minX:S.x-6,maxX:S.x+6,minZ:O+S.z+6.8,maxZ:O+S.z+7.2});
  signPlane(g,'GALPÃO',3,0.6,S.x+6.2,3.4,O+S.z,Math.PI/2,'#5a5d62','#fff');
  // silo e bomba d'água com caixa
  const Si=FARM.silo,sil=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,7,12),M(0xc8ccd0,'paint'));sil.position.set(Si.x,3.5,O+Si.z);sil.castShadow=true;g.add(sil);solid.push(sil);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(2.8,1.6,12),M(0x9aa0a6,'paint'));cone.position.set(Si.x,7.8,O+Si.z);g.add(cone);colliders.push({minX:Si.x-2.6,maxX:Si.x+2.6,minZ:O+Si.z-2.6,maxZ:O+Si.z+2.6});
  signPlane(g,'SILO',1.6,0.5,Si.x,5,O+Si.z-2.62,Math.PI,'#3a6b3a','#fff');
  const P=FARM.pump;solidAdd(g,worldBox(2.4,2.2,2.4,2),wh,P.x,1.1,O+P.z);addMesh(G(2.8,0.2,2.8),roof,P.x,2.3,O+P.z,true,false,g);colliders.push({minX:P.x-1.2,maxX:P.x+1.2,minZ:O+P.z-1.2,maxZ:O+P.z+1.2});
  for(const dx of[-1,1])for(const dz of[-1,1])addMesh(G(0.15,4,0.15),dark,P.x+3+dx,2,O+P.z+dz,true,false,g);const tk=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,1.6,12),M(0x2e86de,'paint'));tk.position.set(P.x+3,4.8,O+P.z);g.add(tk);
  signPlane(g,'BOMBA D\'ÁGUA',2.2,0.4,P.x,1.9,O+P.z-1.22,Math.PI,'#2e86de','#fff');
  // Cooperativa Agrícola (compra a safra)
  const C=FARM.coop;solidAdd(g,worldBox(12,5,7,4),M(0xe8e2d0,'stone'),C.x,2.5,O+C.z);addMesh(G(13,0.3,8),M(0x3a6b3a),C.x,5.15,O+C.z,true,false,g);colliders.push({minX:C.x-6,maxX:C.x+6,minZ:O+C.z-3.5,maxZ:O+C.z+3.5});
  signPlane(g,'COOPERATIVA AGRÍCOLA SÃO BENTO',8,0.8,C.x,4.2,O+C.z+3.52,0,'#3a6b3a','#ffe8b0');addMesh(G(4,3,0.06),M(0x3a3d42),C.x-3,1.5,O+C.z+3.52,false,false,g);
  addMesh(worldBox(14,0.04,8,4),M(0xffffff,'terra2'),C.x,0.023,O+C.z+7.5,false,true,g);
  // talhões: 12 quadrados de terra por talhão (mudam de aparência um a um)
  FARM.plotC.forEach((c,i)=>{const cells=[];for(let j=0;j<FARM.CZ;j++)for(let k=0;k<FARM.CX;k++){const cx=c[0]-FARM.PW/2+(k+0.5)*(FARM.PW/FARM.CX),cz=O+c[1]-FARM.PD/2+(j+0.5)*(FARM.PD/FARM.CZ);
      const soil=new THREE.Mesh(G(FARM.PW/FARM.CX-0.05,0.08,FARM.PD/FARM.CZ-0.05),SOIL.mato);soil.position.set(cx,0.05,cz);soil.receiveShadow=true;g.add(soil);
      const plant=new THREE.Mesh(PLANT_GEO.empty,[PLANT_MAT.leaf,PLANT_MAT.leaf]);plant.position.set(cx,0.08,cz);g.add(plant);const acc=new THREE.Mesh(PLANT_GEO.empty,[PLANT_MAT.leaf,PLANT_MAT.leaf]);acc.position.set(cx,0.08,cz);g.add(acc);
      cells.push({soil,plant,acc,x:cx,z:cz});}FV.meshes[i]=cells;
    signPlane(g,'TALHÃO '+(i+1),1.6,0.4,c[0]-FARM.PW/2-0.4,0.9,O+c[1]-FARM.PD/2-0.2,Math.PI,'#5a3a22','#fff');});}
const SOIL={mato:M(0xa8b860,'secoGrama'),palha:M(0xd8c07a,'terra'),arado:M(0x6b4a2e,'terra'),molhado:M(0x4a3020,'terra')};
const PLANT_MAT={leaf:M(0x4e8a32,'leaves'),sprout:M(0x7fbf45),milho:M(0x6a9a3a,'leaves'),tassel:M(0xd8c070),feijao:M(0x3f7a2c,'leaves'),pod:M(0xb8a060),mandioca:M(0x5a8a3a,'leaves'),
  stem:M(0x8a5a3a),cafe:M(0x2f5a28,'leaves'),berry:M(0xb02020),cana:M(0x8ab04a,'leaves'),furrow:M(0x4a3020,'terra')};
const PLANT_GEO={empty:new THREE.BufferGeometry()};PLANT_GEO.empty.addGroup(0,0,0);
function plantGeo(key,build){if(PLANT_GEO[key])return PLANT_GEO[key];const L=[];build((w,h,d,x,y,z)=>L.push({geo:worldBox(w,h,d,1),x,y:y+h/2,z}));return PLANT_GEO[key]=L.length?mergeBoxes(L):PLANT_GEO.empty;}
const grid=(fn)=>{for(let a=-1;a<=1;a++)for(let b=-1.5;b<=1.5;b+=1)fn(b*0.7,a*0.9);};
function cellLook(cell,st,crop,stage,wet,stubble){cell.soil.material=st==='mato'?(stubble?SOIL.palha:SOIL.mato):wet?SOIL.molhado:SOIL.arado;
  let g=PLANT_GEO.empty,m=PLANT_MAT.leaf,ga=PLANT_GEO.empty,ma=PLANT_MAT.leaf;
  if(st==='arado'){g=plantGeo('furrow',add=>{for(let a=-1;a<=1;a++)add(2.8,0.06,0.18,0,0,a*0.9);});m=PLANT_MAT.furrow;}
  else if(st==='plantado'){const C=crop,S=stage;
    if(S===0){g=plantGeo('sprout',add=>grid((x,z)=>add(0.12,0.18,0.12,x,0,z)));m=PLANT_MAT.sprout;}
    else if(S===1){const h={milho:0.9,feijao:0.3,mandioca:0.6,cafe:0.5,cana:1.1}[C];g=plantGeo('mid_'+C,add=>grid((x,z)=>add(C==='feijao'||C==='cafe'?0.42:0.16,h,C==='feijao'||C==='cafe'?0.42:0.16,x,0,z)));m=PLANT_MAT[C];}
    else{const h={milho:1.9,feijao:0.45,mandioca:1.2,cafe:1.1,cana:2.5}[C];g=plantGeo('full_'+C,add=>grid((x,z)=>{if(C==='feijao'||C==='cafe')add(0.55,h,0.55,x,0,z);else{add(0.16,h,0.16,x,0,z);if(C!=='cana')add(0.5,0.12,0.5,x,h*0.6,z);}}));m=PLANT_MAT[C];
      ga=plantGeo('acc_'+C,add=>grid((x,z)=>{if(C==='milho'){add(0.1,0.3,0.1,x,h,z);add(0.12,0.25,0.12,x+0.12,h*0.55,z);}else if(C==='feijao')add(0.2,0.08,0.2,x+0.1,h,z+0.1);else if(C==='cafe'){add(0.08,0.08,0.08,x+0.28,h*0.6,z);add(0.08,0.08,0.08,x-0.2,h*0.4,z+0.28);}else if(C==='mandioca')add(0.12,0.4,0.12,x,0,z);else if(C==='cana')add(0.14,0.5,0.14,x,h*0.4,z);}));
      ma={milho:PLANT_MAT.tassel,feijao:PLANT_MAT.pod,cafe:PLANT_MAT.berry,mandioca:PLANT_MAT.stem,cana:PLANT_MAT.tassel}[C];}}
  cell.plant.geometry=g;cell.plant.material=[m,m];cell.acc.geometry=ga;cell.acc.material=[ma,ma];}
function plotStage(p){if(p.st!=='plantado')return-1;const D=CROPS[p.crop].days;return p.grow>=D?2:p.grow>=1?1:0;}
function refreshPlot(i){const F=farmState(),p=F.plots[i],cells=FV.meshes[i];if(!cells)return;const stg=plotStage(p);
  cells.forEach((c,k)=>{let st=p.st;if(p.st==='mato'&&p.cells[k])st='arado';else if(p.st==='arado'&&p.cells[k])st='plantado_now';else if(p.st==='plantado'&&stg===2&&p.cells[k])st='colhido';
    if(st==='plantado_now')cellLook(c,'plantado',F.cropOp||F.crop,0,false,false);else if(st==='colhido')cellLook(c,'mato',null,0,false,true);else cellLook(c,st,p.crop,stg,p.wet,p.stubble);});}
function refreshFarm(){for(let i=0;i<6;i++)refreshPlot(i);if(FARM.saleSign)FARM.saleSign.visible=!farmState().owned;}
// ---------------------------------------------------------------- máquinas
Object.assign(CATALOG,{trator:{maker:'bravus',model:'Lavoura 75',cat:'Trator',price:0,speed:9,accel:0.7,mass:2600,seats:1,drive:'awd',diesel:true},
  colheitadeira:{maker:'bravus',model:'Safra 5000',cat:'Colheitadeira',price:0,speed:7,accel:0.45,mass:9000,seats:1,drive:'truck',diesel:true},
  basculante:{maker:'titan',model:'Caçamba 24',cat:'Caminhão basculante',price:0,speed:21,accel:0.45,mass:11000,seats:2,drive:'truck',diesel:true}});
BASE_SPEED.trator=9;BASE_SPEED.colheitadeira=7;BASE_SPEED.basculante=21;
function farmWheel(g,wheels,x,y,z,R,tw,rim,steerRatio=0){const pv=new THREE.Group();pv.position.set(x,y,z);g.add(pv);const t=new THREE.Mesh(new THREE.CylinderGeometry(R,R,tw,12).rotateZ(Math.PI/2),[TREAD_MAT,SIDEWALL_MAT,SIDEWALL_MAT]);t.castShadow=true;pv.add(t);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(R*1.3,R*1.3).rotateY(x>0?Math.PI/2:-Math.PI/2),rimMat('offroad',rim));pl.position.x=(x>0?1:-1)*(tw/2+0.005);t.add(pl);wheels.push({pv,w:t,radius:R,steerRatio});}
function makeFarmMachine(type,color){const g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const bodyMeshes=[],wheels=[];
  const add=(w,h,d,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(G(+w.toFixed(3),+h.toFixed(3),+d.toFixed(3)),m);me.position.set(x,y,z);me.castShadow=cast!==false;(par||bg).add(me);return me;};
  const plane=(w,h,m,x,y,z,ry,par)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);me.position.set(x,y,z);me.rotation.y=ry||0;(par||det).add(me);return me;};
  let L,seat,sw,top,bed=null,load=null,reel=null;
  if(type==='trator'){const body=M(0x2e8b3a,'paint'),yl=M(0xf2c230,'paint');bodyMeshes.push(add(0.9,0.85,2.0,body,0,1.05,-0.55));add(1.0,0.12,2.1,yl,0,0.6,-0.55);add(0.7,0.5,0.2,TRIM,0,1.0,-1.62);plane(0.6,0.4,grilleMat('big'),0,1.05,-1.73,Math.PI);
    for(const s of[-1,1]){const hl=plane(0.22,0.14,lightMat('h','round'),s*0.3,1.35,-1.66,Math.PI);}add(0.12,1.0,0.12,M(0x333333),0.3,1.9,-1.1);add(0.9,0.5,0.7,M(0x2a2a2a),0,1.0,0.65);add(0.5,0.12,0.5,SEAT,0,1.35,0.75);add(0.5,0.5,0.12,SEAT,0,1.62,1.0);
    for(const s of[-1,1]){add(0.08,1.5,0.08,M(0x222222),s*0.65,2.05,1.15);add(0.08,1.5,0.08,M(0x222222),s*0.65,2.05,0.1);}add(1.5,0.08,1.25,yl,0,2.82,0.62);
    sw=new THREE.Group();sw.position.set(0,1.75,0.2);sw.rotation.x=-0.6;det.add(sw);sw.add(new THREE.Mesh(wheelTorus,TRIM));add(1.1,0.1,0.2,M(0x555555),0,0.55,1.45);
    farmWheel(g,wheels,-0.72,0.42,-1.15,0.42,0.3,0xf2c230,1);farmWheel(g,wheels,0.72,0.42,-1.15,0.42,0.3,0xf2c230,1);farmWheel(g,wheels,-0.78,0.78,0.6,0.78,0.48,0xf2c230);farmWheel(g,wheels,0.78,0.78,0.6,0.78,0.48,0xf2c230);
    L=3.6;seat={x:0,y:1.7,z:0.75};top=2.8;}
  else if(type==='colheitadeira'){const body=M(0x3a8a3a,'paint'),yl=M(0xf2c230,'paint');bodyMeshes.push(add(2.6,2.2,5.2,body,0,2.2,0.6));add(2.2,1.2,2.4,body,0,3.8,1.6);add(2.4,0.15,5.4,yl,0,1.15,0.6);
    add(2.0,1.5,1.6,M(0x2a2a2a),0,3.7,-1.2);add(2.02,1.1,1.62,GLASS_MAT,0,3.85,-1.22);add(2.3,0.12,1.9,body,0,4.5,-1.15);add(0.3,0.3,3.6,yl,1.6,4.2,1.8).rotation.y=0.25;
    const hd=add(4.6,0.5,1.2,yl,0,0.75,-2.9);add(4.6,0.8,0.12,yl,0,1.0,-2.3);for(const s of[-1,1])add(0.12,0.9,1.3,yl,s*2.3,1.0,-2.9);
    reel=new THREE.Group();reel.position.set(0,1.45,-3.2);det.add(reel);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(4.3,0.06,0.06,M(0xd62828),0,Math.sin(a)*0.45,Math.cos(a)*0.45,reel);}add(4.4,0.08,0.08,M(0x555555),0,0,0,reel);
    for(let x=-2;x<=2;x+=0.4)add(0.06,0.1,0.4,M(0x9aa0a6),x,0.55,-3.55);for(const s of[-1,1]){const hl=plane(0.3,0.16,lightMat('h','rect'),s*0.7,3.2,-2.01,Math.PI);}
    sw=new THREE.Group();sw.position.set(-0.3,3.45,-1.5);sw.rotation.x=-0.8;det.add(sw);sw.add(new THREE.Mesh(wheelTorus,TRIM));add(0.5,0.6,0.15,SEAT,-0.3,3.3,-0.75);
    farmWheel(g,wheels,-1.25,0.9,-1.0,0.9,0.6,0xf2c230);farmWheel(g,wheels,1.25,0.9,-1.0,0.9,0.6,0xf2c230);farmWheel(g,wheels,-1.15,0.55,2.4,0.55,0.4,0xf2c230,-1);farmWheel(g,wheels,1.15,0.55,2.4,0.55,0.4,0xf2c230,-1);
    L=7.2;seat={x:-0.3,y:3.6,z:-0.95};top=4.4;}
  else{const body=M(color||0xe67e22,'paint');L=7.4;const f=-L/2;bodyMeshes.push(add(2.4,1.25,2.1,body,0,1.3,f+1.05));add(2.36,1.1,1.8,body,0,2.45,f+1.2);const ws=add(2.2,0.85,0.05,GLASS_MAT,0,2.45,f+0.31);ws.rotation.x=0.1;
    for(const s of[-1,1]){add(0.04,0.7,0.9,GLASS_MAT,s*1.19,2.45,f+0.9);add(0.14,0.34,0.06,TRIM,s*1.38,2.3,f+0.35);}plane(1.4,0.55,grilleMat('big'),0,1.2,f-0.006,Math.PI);
    for(const s of[-1,1]){const hl=plane(0.44,0.2,lightMat('h','rect'),s*0.88,0.95,f-0.007,Math.PI);hl.scale.x=s;}add(2.48,0.3,0.22,BUMP_MAT,0,0.55,f+0.05);add(2.0,0.3,L-2.4,TRIM,0,0.75,1.0);
    const em=new THREE.Mesh(new THREE.PlaneGeometry(0.28,0.28),EMBLEMS.titan);em.position.set(0,1.75,f-0.01);em.rotation.y=Math.PI;det.add(em);
    bed=new THREE.Group();bed.position.set(0,1.0,L/2-0.2);bg.add(bed);const bm=M(0x7f8c8d,'paint');add(2.4,0.15,4.9,bm,0,0,-2.45,bed);for(const s of[-1,1])add(0.12,1.1,4.9,bm,s*1.14,0.6,-2.45,bed);add(2.4,1.1,0.12,bm,0,0.6,-4.85,bed);add(2.4,1.0,0.1,bm,0,0.55,-0.06,bed);
    load=add(2.1,0.8,4.6,M(0xd8b860,'terra'),0,0.5,-2.45,bed);load.visible=false;for(const s of[-1,1])plane(0.3,0.42,lightMat('t','tall'),s*1.0,1.0,L/2+0.01,0);
    sw=new THREE.Group();sw.position.set(-0.55,2.15,f+0.65);sw.rotation.x=-0.9;det.add(sw);const r=new THREE.Mesh(wheelTorus,TRIM);r.scale.setScalar(1.4);sw.add(r);add(0.5,0.6,0.15,SEAT,-0.55,2.05,f+1.4);
    farmWheel(g,wheels,-1.0,0.5,f+1.1,0.5,0.32,0xd0d4d8,1);farmWheel(g,wheels,1.0,0.5,f+1.1,0.5,0.32,0xd0d4d8,1);farmWheel(g,wheels,-1.0,0.5,L/2-1.3,0.5,0.5,0xd0d4d8);farmWheel(g,wheels,1.0,0.5,L/2-1.3,0.5,0.5,0xd0d4d8);
    seat={x:-0.55,y:2.3,z:f+1.25};top=3.0;}
  const parts=baseParts(g,bg,det,L);parts.hood.position.set(0,top*0.6,-L/2+0.6);parts.exhaust.position.set(0.3,top*0.8,-L/4);
  return Object.assign(parts,{group:g,bg,det,wheels,L,bodyMeshes,door:null,steerW:sw,trailer:null,trailerYaw:0,seat,heavy:true,top,bed,load,reel,farm:true});}
const _makeCarF=makeCar;
makeCar=function(type,color){return type==='trator'||type==='colheitadeira'||type==='basculante'?makeFarmMachine(type,color):_makeCarF(type,color);};
function farmSpawnMachines(){const F=farmState(),O=OZs(),S=FARM.shed;const want={trator:true,colheitadeira:!!F.machines.colheitadeira,basculante:!!F.machines.basculante};
  const spot={trator:[S.x+1,S.z-4],colheitadeira:[S.x-0.5,S.z+1.5],basculante:[S.x+12,S.z+12]};
  for(const t in want){if(!want[t])continue;const v=FV.veh[t];if(v&&vehicles.includes(v))continue;const sp=spot[t];
    const nv=spawnVehicle({x:sp[0],z:O+sp[1],heading:-Math.PI/2,type:t,mode:'parked',fixed:true,color:0xe67e22});nv.driver=false;nv.farmMachine=true;nv.cargo=0;FV.veh[t]=nv;}}
// ---------------------------------------------------------------- trabalho no campo
function plotAt(x,z){const O=OZs();for(let i=0;i<6;i++){const c=FARM.plotC[i];if(Math.abs(x-c[0])<=FARM.PW/2+0.3&&Math.abs(z-(O+c[1]))<=FARM.PD/2+0.3)return i;}return-1;}
function farmFieldWork(dt){const v=player.car;if(!v||!v.farmMachine||curMap!=='sertao')return;const F=farmState();if(!F.owned)return;
  if(v.parts.reel)v.parts.reel.rotation.x-=dt*4*Math.min(1,Math.abs(v.speed)/2+0.3);
  if(v.type==='basculante'||Math.abs(v.speed)<0.4)return;const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),reach=v.type==='colheitadeira'?3.3:1.2,rad=v.type==='colheitadeira'?2.4:1.6;
  const px=v.pos.x+fx*reach,pz=v.pos.z+fz*reach,i=plotAt(px,pz);if(i<0)return;const p=F.plots[i],cells=FV.meshes[i];
  let op=null;if(v.type==='trator'){if(p.st==='mato')op='arar';else if(p.st==='arado')op='plantar';else if(p.st==='plantado'&&plotStage(p)===2){farmHint('Use a colheitadeira para colher (compre no app AgroGestão).');return;}}
  else if(p.st==='plantado'&&plotStage(p)===2)op='colher';else{farmHint(p.st==='plantado'?'Ainda não está pronto para colher.':'A colheitadeira só colhe. Use o trator para arar e plantar.');return;}
  if(!op)return;if(op==='plantar'){const C=CROPS[F.crop];if(!p.seedPaid){p.seedPaid=true;if(money<C.seed){p.seedPaid=false;farmHint('Sem dinheiro para a semente de '+C.n+' ($'+C.seed+').');return;}money-=C.seed;F.cropOp=F.crop;showMsg(C.ic+' Plantando '+C.n+' no talhão '+(i+1)+' (semente -$'+C.seed+')');}}
  let ch=false;cells.forEach((c,k)=>{if(!p.cells[k]&&Math.hypot(c.x-px,c.z-pz)<rad){p.cells[k]=1;ch=true;if(Math.random()<0.6)spawnFx('smoke',c.x,0.4,c.z,(Math.random()-0.5),1.2,(Math.random()-0.5),1.2,0.8,1.5,0);}});
  if(!ch)return;const n=p.cells.filter(Boolean).length;refreshPlot(i);if(n>=10)completeOp(i,op);else if(n%3===0)beep(300+n*20,0.03,'square',0.03);}
let farmHintT=0;function farmHint(t){if(T-farmHintT<4)return;farmHintT=T;showMsg(t);}
function completeOp(i,op,quiet){const F=farmState(),p=F.plots[i];p.cells.fill(0);
  if(op==='arar'){p.st='arado';p.stubble=false;if(!quiet)showMsg('🚜 Talhão '+(i+1)+' arado. Agora passe de novo para plantar '+CROPS[F.crop].n+'.');}
  if(op==='plantar'){p.st='plantado';p.seedPaid=false;p.crop=F.cropOp||F.crop;p.grow=0;p.wet=false;F.cropOp=null;if(!quiet)showMsg(CROPS[p.crop].ic+' Talhão '+(i+1)+' plantado com '+CROPS[p.crop].n+'. Irrigue todo dia ('+CROPS[p.crop].days+' dias).');}
  if(op==='colher'){const C=CROPS[p.crop],y=Math.round(C.yield*(0.85+Math.random()*0.3));F.stock[p.crop]+=y;p.st='mato';p.stubble=true;const cr=p.crop;p.crop=null;p.grow=0;
    if(!quiet)showMsg('🌾 Colheu '+y+' sacas de '+C.n+' (no silo). Total: '+F.stock[cr]);}
  beep(660,0.08,'square',0.07);refreshPlot(i);}
function irrigate(paid){const F=farmState();if(!F.owned)return false;const any=F.plots.some(p=>p.st==='plantado'&&plotStage(p)<2&&!p.wet);
  if(!any){if(paid)showMsg('Nada para irrigar hoje.');return false;}if(paid&&money<10){showMsg('A bomba custa $10 de energia por dia.');return false;}if(paid)money-=10;
  F.plots.forEach((p,i)=>{if(p.st==='plantado'){p.wet=true;refreshPlot(i);}});if(paid)showMsg('💧 Irrigação ligada: talhões plantados molhados hoje (-$10).');return true;}
// virada do dia: cresce o que foi irrigado, salários, preços, trabalhadores
let farmLastDay=null;
function farmNewDay(){const F=farmState();if(!F.owned)return;
  F.plots.forEach((p,i)=>{if(p.st==='plantado'&&plotStage(p)<2&&p.wet)p.grow++;p.wet=false;refreshPlot(i);});
  for(const k in CROPS)F.prices[k]=Math.max(1,Math.round(CROPS[k].price*(0.8+Math.random()*0.45)));
  let wages=0;for(const w in F.workers){if(!F.workers[w])continue;if(money>=WORKERS[w].wage){money-=WORKERS[w].wage;wages+=WORKERS[w].wage;}else{F.workers[w]=false;phoneMsg(WORKERS[w].n,'Seu Lucas, sem pagamento eu não posso continuar. Até mais.',5,'AGRO');}}
  if(F.workers.colhedor)F.plots.forEach((p,i)=>{if(p.st==='plantado'&&plotStage(p)===2)completeOp(i,'colher',true);});
  if(F.workers.tratorista)F.plots.forEach((p,i)=>{if(p.st==='mato')completeOp(i,'arar',true);if(p.st==='arado'&&money>=CROPS[F.crop].seed){money-=CROPS[F.crop].seed;F.cropOp=F.crop;completeOp(i,'plantar',true);}});
  if(F.workers.irrigador)irrigate(false);
  const ready=F.plots.filter(p=>p.st==='plantado'&&plotStage(p)===2).length;
  phoneMsg('AgroGestão','Bom dia! '+(ready?ready+' talhão(ões) pronto(s) para colher. ':'')+(wages?'Salários pagos: $'+wages+'. ':'')+'Milho $'+F.prices.milho+' · Feijão $'+F.prices.feijao+' · Café $'+F.prices.cafe+' a saca.',6,'APP');}
function farmTick(dt){const F=farmState();if(farmLastDay===null)farmLastDay=LIFE.day;if(LIFE.day!==farmLastDay){const n=Math.min(5,LIFE.day-farmLastDay);farmLastDay=LIFE.day;for(let i=0;i<Math.max(1,n);i++)farmNewDay();}
  if(F.owned&&typeof Wc!=='undefined'&&Wc.rain>0.35&&curMap==='sertao')F.plots.forEach((p,i)=>{if(p.st==='plantado'&&!p.wet){p.wet=true;refreshPlot(i);}});
  farmFieldWork(dt);updateBedTilt(dt);updateFarmWorkers(dt);}
// ---------------------------------------------------------------- caminhão, silo, cooperativa
function stockTotal(){const F=farmState();let n=0,v=0;for(const k in CROPS){n+=F.stock[k];v+=F.stock[k]*F.prices[k];}return{n,v};}
function loadTruck(v){const F=farmState(),cap=60-(v.cargoN||0);if(cap<=0){showMsg('A caçamba está cheia (60 sacas).');return;}let moved=0;v.cargoList=v.cargoList||{};
  for(const k in CROPS){const q=Math.min(F.stock[k],cap-moved);if(q>0){F.stock[k]-=q;v.cargoList[k]=(v.cargoList[k]||0)+q;moved+=q;}}
  if(!moved){showMsg('O silo está vazio.');return;}v.cargoN=(v.cargoN||0)+moved;v.parts.load.visible=true;beep(400,0.2,'sawtooth',0.05);showMsg('🚛 Carregou '+moved+' sacas. Leve até a Cooperativa Agrícola.');}
function unloadTruck(v){const F=farmState();let val=0;for(const k in v.cargoList||{})val+=Math.round(v.cargoList[k]*F.prices[k]*1.1);const n=v.cargoN;v.cargoList={};v.cargoN=0;money+=val;v.tilt=2.8;
  beep(880,0.1,'square',0.08);showMsg('💰 Cooperativa comprou '+n+' sacas: +$'+val+' (10% a mais que na porteira)');}
function updateBedTilt(dt){const v=FV.veh.basculante;if(!v||!v.parts.bed)return;if(v.tilt>0){v.tilt-=dt;const k=v.tilt>2?(2.8-v.tilt)/0.8:v.tilt>0.8?1:v.tilt/0.8;v.parts.bed.rotation.x=k*0.75;if(v.tilt<1.6)v.parts.load.visible=false;}else v.parts.bed.rotation.x=0;}
function sellAtGate(){const F=farmState(),t=stockTotal();if(!t.n){showMsg('O silo está vazio.');return;}const val=Math.round(t.v*0.7);for(const k in CROPS)F.stock[k]=0;money+=val;showMsg('🤝 O atravessador levou '+t.n+' sacas na porteira: +$'+val);}
function buyFarm(){const F=farmState();if(F.owned)return;if(money<FARM_PRICE){showMsg('O sítio custa $'+FARM_PRICE.toLocaleString('pt-BR')+'.');return;}money-=FARM_PRICE;F.owned=true;farmSpawnMachines();refreshFarm();
  showBig('SÍTIO BOA ESPERANÇA','#9be37a');showMsg('🏡 O sítio é seu! O trator está no galpão. Abra o app AgroGestão (tecla -) para escolher a semente.');saveGame&&saveGame(true);}
function buyMachine(t){const F=farmState();if(F.machines[t])return;if(money<MACH_PRICE[t]){showMsg('Custa $'+MACH_PRICE[t]+'.');return;}money-=MACH_PRICE[t];F.machines[t]=true;farmSpawnMachines();showMsg((t==='colheitadeira'?'🌾 Colheitadeira':'🚛 Caminhão basculante')+' entregue no sítio.');}
function farmInteraction(){if(curMap!=='sertao'||indoor||uiMode)return null;const F=farmState(),f=focusPos(),O=OZs(),d=(x,z)=>Math.hypot(f.x-x,f.z-(O+z));
  if(player.car){const v=player.car;if(v===FV.veh.basculante&&Math.abs(v.speed)<1.5){if(d(FARM.silo.x+4,FARM.silo.z)<6.5)return{label:'E — Carregar a caçamba no silo ('+stockTotal().n+' sacas no silo)',fn:()=>loadTruck(v)};
      if(d(FARM.coop.x,FARM.coop.z+7)<8&&v.cargoN)return{label:'E — Descarregar na Cooperativa ('+v.cargoN+' sacas)',fn:()=>unloadTruck(v)};}return null;}
  if(!F.owned&&d(FARM.sign.x,FARM.sign.z)<3.5)return{label:'E — Comprar o Sítio Boa Esperança ($'+FARM_PRICE.toLocaleString('pt-BR')+', com trator)',fn:buyFarm};
  if(F.owned&&d(FARM.pump.x,FARM.pump.z-1.6)<2.6)return{label:'E — Ligar a irrigação de hoje ($10)',fn:()=>irrigate(true)};
  if(F.owned&&d(FARM.house.x,FARM.house.z-4.6)<2.5)return{label:'E — Dormir na casa do sítio',fn:()=>sleep(tod<8?8:tod<20?22:8)};
  if(F.owned&&d(FARM.silo.x,FARM.silo.z-3.2)<2.6){const t=stockTotal();return{label:'🌾 Silo: '+t.n+' sacas (≈ $'+t.v+'). Traga o basculante para carregar.',fn:null};}
  if(d(FARM.coop.x,FARM.coop.z+4.2)<3)return{label:'🌾 Cooperativa: compra a safra trazida de caminhão (10% a mais que na porteira)',fn:null};
  return null;}
const _deliveryInteractionF=deliveryInteraction;
deliveryInteraction=function(){return farmInteraction()||_deliveryInteractionF();};
addEventListener('DOMContentLoaded',()=>{const _ec=enterCar;enterCar=function(v){if(v&&v.farmMachine&&!farmState().owned){showMsg('Essa máquina é do Sítio Boa Esperança. Compre o sítio primeiro.');return;}return _ec(v);};});
// ---------- trabalhadores visíveis no campo ----------
const FW={};
function updateFarmWorkers(dt){const F=farmState(),O=OZs();for(const w in WORKERS){const want=F.owned&&F.workers[w]&&curMap==='sertao'&&tod>6&&tod<18;let p=FW[w];
    if(want&&(!p||!peds.includes(p))){const c=FARM.plotC[['tratorista','irrigador','colhedor'].indexOf(w)*2%6],route=FARM.plotC.map(c=>({x:c[0]-FARM.PW/2-0.8,z:O+c[1]})).concat(FARM.plotC.slice().reverse().map(c=>({x:c[0]+FARM.PW/2+0.8,z:O+c[1]})));p=FW[w]=spawnPed(c[0]-FARM.PW/2-1,O+c[1],{route,look:{skin:[0x8d5a3b,0xb98058,0x5e3b26][Object.keys(WORKERS).indexOf(w)],shirt:[0x2e86de,0xe84393,0xf2c230][Object.keys(WORKERS).indexOf(w)],pants:0x6b4f3a,shoes:0x3a2a1a,hair:0x222222,hairStyle:'curto',hat:'chapeu',hatColor:0xe8dcb0,beard:null}});
      p.farmW=w;p.name=WORKERS[w].n;}
    if(!want&&p&&peds.includes(p)){removePed(p);FW[w]=null;}}}
// ---------------------------------------------------------------- app AgroGestão
APPS.push({id:'agro',name:'AgroGestão',icon:'🚜'});
function agroPage(){const F=farmState();let h='<div class="ph-title">🚜 AgroGestão</div>';
  if(!F.owned)return h+'<div class="ph-note"><b>Sítio Boa Esperança</b> à venda em São Bento do Sertão: casa, galpão, silo, bomba d\'água, 6 talhões e um trator.<br><b>$'+FARM_PRICE.toLocaleString('pt-BR')+'</b></div>'+
    act('🧭 Ver o sítio (GPS)',()=>{setGps({x:FARM.sign.x,z:OZs()+FARM.sign.z-2,name:'Sítio Boa Esperança',map:'sertao'});closeCell();});
  F.plots.forEach((p,i)=>{const s=plotStage(p),C=p.crop?CROPS[p.crop]:null;const txt=p.st==='mato'?(p.stubble?'colhido — arar de novo':'mato — precisa arar'):p.st==='arado'?'arado — pronto para plantar':
      s===2?'<b>PRONTO PARA COLHER</b>':C.n+' · dia '+p.grow+'/'+C.days+(p.wet?' · 💧 irrigado hoje':' · <b>sem água hoje</b>');
    h+='<div class="ph-row"><span>'+(C?C.ic:p.st==='arado'?'🟫':'🌾')+' <b>Talhão '+(i+1)+'</b><br><small>'+txt+'</small></span></div>';});
  h+=act('💧 Ligar irrigação hoje ($10)',()=>{irrigate(true);renderCell();});
  h+='<div class="ph-note">Semente da vez: <b>'+CROPS[F.crop].ic+' '+CROPS[F.crop].n+'</b> (o trator planta essa)</div>';
  for(const k in CROPS){const C=CROPS[k];h+=act((F.crop===k?'✔ ':'')+C.ic+' '+C.n+' <small>'+C.days+' dias · semente $'+C.seed+' · ~'+C.yield+' sacas · $'+F.prices[k]+'/saca</small>',()=>{F.crop=k;renderCell();},F.crop===k?'':'ph-s');}
  const t=stockTotal();h+='<div class="ph-note">Silo: <b>'+t.n+' sacas</b> (≈ $'+t.v+' na Cooperativa +10%)</div>'+act('🤝 Vender tudo na porteira ($'+Math.round(t.v*0.7)+')',()=>{sellAtGate();renderCell();},t.n?'':'ph-dis');
  h+='<div class="ph-title" style="margin-top:6px">Equipe</div>';for(const w in WORKERS){const W=WORKERS[w],on=F.workers[w];h+=act((on?'✔ ':'➕ ')+W.n+' — '+W.role+' <small>$'+W.wage+'/dia · '+W.does+'</small>'+(on?' <small>(toque para dispensar)</small>':''),()=>{F.workers[w]=!on;showMsg(on?W.n+' foi dispensado(a).':W.n+' começa amanhã cedo.');renderCell();},on?'':'ph-s');}
  h+='<div class="ph-title" style="margin-top:6px">Máquinas</div>';for(const m in MACH_PRICE){h+=F.machines[m]?'<div class="ph-row"><span>✔ '+(m==='colheitadeira'?'Colheitadeira Safra 5000':'Basculante Caçamba 24')+'</span></div>':act('🛒 Comprar '+(m==='colheitadeira'?'colheitadeira':'caminhão basculante')+' ($'+MACH_PRICE[m]+')',()=>{buyMachine(m);renderCell();},money<MACH_PRICE[m]?'ph-dis':'');}
  h+=act('🧭 Sítio',()=>{setGps({x:FARM.road,z:OZs()+30,name:'Sítio Boa Esperança',map:'sertao'});closeCell();})+act('🧭 Cooperativa Agrícola',()=>{setGps({x:FARM.coop.x,z:OZs()+FARM.coop.z+7,name:'Cooperativa Agrícola',map:'sertao'});closeCell();});
  return h;}
const _renderCellF=renderCell;
renderCell=function(){if(cell.app==='agro'){cellPage(agroPage);return;}_renderCellF();};
addEventListener('keydown',e=>{if(!started||!cell.open||cell.app!=='home'||e.code!=='Minus')return;cellGo('agro');e.stopImmediatePropagation();},true);
const _gpsPlacesF=gpsPlaces;
gpsPlaces=function(){const out=_gpsPlacesF();if(curMap==='sertao'){out.push({name:'Sítio Boa Esperança',x:FARM.gate,z:OZs()+15,icon:'🚜',map:'sertao'});out.push({name:'Cooperativa Agrícola',x:FARM.coop.x,z:OZs()+FARM.coop.z+7,icon:'🌾',map:'sertao'});}return out;};
// final D: o sítio entra no epílogo
const ENDING_D_BASE=ENDINGS.D.lines[1];
function endingDLine(){return farmState().owned?'Anos depois, abriu uma pequena oficina em São Bento do Sertão — e voltou a plantar no Sítio Boa Esperança.':ENDING_D_BASE;}
addEventListener('DOMContentLoaded',()=>{if(typeof playEnding!=='function')return;const _pe=playEnding;playEnding=function(e,done){if(e==='D')ENDINGS.D.lines[1]=endingDLine();return _pe(e,done);};});
// ---------------------------------------------------------------- montagem
let farmReady=false;
registrarSistema('fazenda',dt=>{if(!started)return;farmState();if(!farmReady){farmReady=true;farmBuild();refreshFarm();if(LIFE.farm.owned)farmSpawnMachines();}farmTick(dt);});
// carregar o jogo: reconstrói visual e máquinas
addEventListener('DOMContentLoaded',()=>{if(typeof applySave!=='function')return;const _as=applySave;applySave=function(d){const r=_as(d);if(farmReady){farmLastDay=LIFE.day;refreshFarm();if(farmState().owned)farmSpawnMachines();}return r;};});
