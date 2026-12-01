'use strict';
// =====================================================================================
//  ETAPA 10 — MAR, BARCOS E PESCA
//  · Marina de Porto Dourado (ao lado do trapiche) com a Loja do Pescador da Dona Iracema
//  · Navio cargueiro atracado no cais (cenário) · Açude de São Bento com deck e peixaria
//  · Canoa, barco de pesca (o "Graça"), lancha e jet ski pilotáveis: ondas, balanço, esteira
//  · Pesca: lançar com força, esperar, fisgar no tempo certo e controlar a tensão da linha;
//    espécies por lugar, horário e clima; isopor, álbum, vender, assar em casa ou soltar
//  · Histórias: "A última pescaria" (Seu Francisco) e "Pescaria com o Gabriel" (açude)
// =====================================================================================
Object.assign(LIFE0,{sea:{rod:false,album:{},cooler:[],own:{},lastDone:false,gabrielDone:false,caught:0}});
const MARINA={x:183,z:70,shop:{x:158.5,z:64.5},fingers:[178,186,194]};
const ACUDE={x:126,r:12};const ACZ=()=>SZ+52;
const SEA_X0=SHORE+1.2;
const DOCKS=[];        // retângulos onde dá para andar e de onde se desce do barco: {minX,maxX,minZ,maxZ,kind}
const BOAT_BLOCK=[];   // obstáculos para os barcos (AABB)
CAST.iracema={name:'Dona Iracema',col:'#2e86de'};CAST.chico={name:'Seu Francisco',col:'#5d6d7e'};
function seaWave(x,z){const r=typeof Wc!=='undefined'?Wc.rain:0;return(0.13*Math.sin(0.23*x+T*1.2)+0.08*Math.sin(0.31*z-T*0.9+1.3)+0.04*Math.sin(0.6*(x+z)+T*2.1))*(1+r*1.4);}
// ---------------------------------------------------------------- cenário
function buildMarina(){const g=portoGroup,z=MARINA.z,wood=M(0x9a7048,'trunk'),dark=M(0x6b4a2a,'trunk');
  const deck=[[28.6,0.2,2.4,183,0.05,z]],posts=[];for(const xf of MARINA.fingers)deck.push([1.4,0.2,7.8,xf,0.05,z+5.1]);
  for(let x=170;x<=197;x+=3)for(const s of[-1,1])posts.push([0.22,1.4,0.22,x,-0.55,z+s*1.1]);for(const xf of MARINA.fingers)for(let zz=z+2;zz<=z+8.8;zz+=2.2)posts.push([0.2,1.4,0.2,xf+0.62,-0.55,zz]);
  superficiePorto(v6boxes(deck,wood,g));v6boxes(posts,dark,g);
  const cleats=[];for(const xf of MARINA.fingers)for(let zz=z+3;zz<=z+8;zz+=2.5)cleats.push([0.16,0.12,0.3,xf+0.6,0.21,zz]);v6boxes(cleats,M(0x333333),g,false);
  signPlane(g,'MARINA PORTO DOURADO',4.4,0.6,169.2,2.6,z,-Math.PI/2,'#1d4fa0','#fff');v6boxes([[0.12,2.6,0.12,169.2,1.3,z-1.9],[0.12,2.6,0.12,169.2,1.3,z+1.9]],MAT.post,g,false);
  DOCKS.push({minX:168.6,maxX:197.2,minZ:z-1.15,maxZ:z+1.15,kind:'marina'});for(const xf of MARINA.fingers)DOCKS.push({minX:xf-0.65,maxX:xf+0.65,minZ:z+1,maxZ:z+8.9,kind:'marina'});
  DOCKS.push({minX:168.6,maxX:181.8,minZ:98.9,maxZ:101.1,kind:'trapiche'});
  BOAT_BLOCK.push({minX:160,maxX:197.6,minZ:z-1.3,maxZ:z+1.3});for(const xf of MARINA.fingers)BOAT_BLOCK.push({minX:xf-0.85,maxX:xf+0.85,minZ:z,maxZ:z+9.1});BOAT_BLOCK.push({minX:160,maxX:182.4,minZ:98.7,maxZ:101.3});
  // Loja do Pescador
  const S=MARINA.shop,sh=M(0x2e86de),wh=M(0xf4f4f0,'stone');
  comAncoraPorto(S.x,S.z,()=>{solidAdd(g,worldBox(3.4,2.6,2.4,2),wh,S.x,1.3,S.z);addMesh(G(3.9,0.18,3.2),sh,S.x,2.7,S.z+0.3,true,false,g);
  addMesh(G(3.4,0.9,0.5),M(0x9a7048,'trunk'),S.x,0.45,S.z+1.45,true,false,g);signPlane(g,'LOJA DO PESCADOR',3.4,0.5,S.x,3.15,S.z+1.25,0,'#2e86de','#fff');
  for(let i=0;i<4;i++)addMesh(G(0.05,2,0.05),M(0x6b4423,'trunk'),S.x-1.2+i*0.8,1.6,S.z+1.25,false,false,g);});colliders.push({minX:S.x-1.75,maxX:S.x+1.75,minZ:S.z-1.25,maxZ:S.z+1.75});
  // navio cargueiro no cais (cenário)
  const sx=196,szc=-122,hull=M(0x8a1f1f),blk=M(0x1c1d20),white=M(0xf2f2ee,'stone');const hb=[[12,6.5,58,sx,2.2,szc],[10,6.5,4,sx,2.2,szc-31],[7,6.5,3,sx,2.2,szc-34.5],[12.1,1.6,58.1,sx,-0.4,szc]];
  comAncoraPorto(sx,szc,()=>{
  v6boxes(hb.slice(0,3),hull,g);v6boxes([hb[3]],blk,g,false);v6boxes([[11,0.3,62,sx,5.5,szc-1]],M(0x5a5d62),g,false);
  v6boxes([[11,9,9,sx,10,szc+24],[8,3,7,sx,16,szc+23],[12.4,0.3,3,sx,17.6,szc+21]],white,g);const wins=[];for(let y=7.5;y<15;y+=2.4)wins.push([11.06,0.7,8,sx,y,szc+24]);v6boxes(wins,M(0x24344a),g,false);
  addMesh(G(1.3,5,1.3),M(0xd62828),sx,20,szc+26,true,false,g);addMesh(G(1.4,1,1.4),blk,sx,23,szc+26,true,false,g);
  const CC=[0xd62828,0x1d4fa0,0x27ae60,0xf2c230,0xe67e22,0x8e44ad,0x7f8c8d],ct=[];for(let row=0;row<7;row++)for(let col=0;col<4;col++)for(let lv=0;lv<1+((row*3+col)%3);lv++){
    const m=M(CC[(row*5+col*3+lv)%CC.length],'paint');addMesh(G(2.5,2.5,6),m,sx-3.9+col*2.6,6.9+lv*2.55,szc-24+row*6.5,true,false,g);}
  signPlane(g,'SANTA ESPERANÇA · PORTO DOURADO',10,0.9,sx-6.06,4,szc,-Math.PI/2,'#8a1f1f','#fff');});BOAT_BLOCK.push({minX:sx-6.6,maxX:sx+6.6,minZ:szc-37,maxZ:szc+30});
  for(let x=185;x<470;x+=30)for(const s of[-1,1])BOAT_BLOCK.push({minX:x-1.4,maxX:x+1.4,minZ:-240+s*4.5-1.4,maxZ:-240+s*4.5+1.4});
  BOAT_BLOCK.push({minX:227,maxX:233,minZ:111.5,maxZ:128.5});
  // caminhar no píer da marina
  const _bf=boundFor;boundFor=function(x,zz){const b=_bf(x,zz);if(regionOf(x,zz)!=='porto'||x<=168.6)return b;for(const d of DOCKS)if(x>=d.minX-0.05&&x<=d.maxX+0.05&&zz>=d.minZ-0.05&&zz<=d.maxZ+0.05)return{minX:Math.min(d.minX,b.minX),maxX:d.maxX-0.2,minZ:d.minZ+0.2,maxZ:d.maxZ-0.2};return b;};}
function buildAcude(){const g=mapGroups.sertao,cz=ACZ(),x=ACUDE.x,r=ACUDE.r;
  const wm=new THREE.MeshPhongMaterial({map:TEX.water,shininess:90,specular:0x6a5a30,color:0x6f8f7a});const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.1,20),wm);w.position.set(x,0.02,cz);g.add(w);
  addMesh(new THREE.CylinderGeometry(r+1.6,r+2.2,0.08,20),M(0x6b5136,'terra'),x,0.0,cz,false,true,g);
  const reeds=[];for(let i=0;i<26;i++){const a=i/26*Math.PI*2+0.3;if(Math.abs(Math.cos(a)+1)<0.25)continue;reeds.push([0.12,0.8+((i*7)%5)*0.15,0.12,x+Math.cos(a)*(r+0.6),0.45,cz+Math.sin(a)*(r+0.6)]);}v6boxes(reeds,M(0x5f7a2e),g,false);
  v6boxes([[6.2,0.18,1.6,x-r+2.6,0.2,cz]],M(0x9a7048,'trunk'),g);const pp=[];for(let xx=x-r;xx<=x-r+5;xx+=1.6)for(const s of[-1,1])pp.push([0.16,0.8,0.16,xx,-0.1,cz+s*0.75]);v6boxes(pp,M(0x6b4a2a,'trunk'),g);
  signPlane(g,'AÇUDE SÃO BENTO',3.6,0.6,x-r-3.2,2.2,cz-3,Math.PI/2,'#3a6b3a','#fff');v6boxes([[0.12,2.4,0.12,x-r-3.2,1.2,cz-4.6],[0.12,2.4,0.12,x-r-3.2,1.2,cz-1.4]],MAT.post,g,false);
  // barraca do Seu Bastião (vende e compra peixe)
  const bx=x-r-6,bz=cz+6;solidAdd(g,worldBox(2.6,1,1.6,2),M(0x9a7048,'trunk'),bx,0.5,bz);addMesh(G(3.2,0.12,2.4),M(0x3a6b3a),bx,2.4,bz,true,false,g);
  for(const s of[-1,1])for(const t of[-1,1])addMesh(G(0.08,2.4,0.08),M(0x6b4423,'trunk'),bx+s*1.5,1.2,bz+t*1.1,false,false,g);signPlane(g,'PEIXE DO BASTIÃO',2.8,0.45,bx+1.31,2.75,bz,Math.PI/2,'#3a6b3a','#ffe8b0');
  colliders.push({minX:bx-1.3,maxX:bx+1.3,minZ:bz-0.8,maxZ:bz+0.8});ACUDE.shop={x:bx+2.2,z:bz};
  // água não é chão: caixas aproximando o círculo, deixando a passagem do deck
  colliders.push({minX:x-r+0.9,maxX:x+r-0.5,minZ:cz-r+0.5,maxZ:cz-0.95},{minX:x-r+0.9,maxX:x+r-0.5,minZ:cz+0.95,maxZ:cz+r-0.5},{minX:x-r+6.0,maxX:x+r-0.5,minZ:cz-1,maxZ:cz+1});
  DOCKS.push({minX:x-r-0.5,maxX:x-r+5.7,minZ:cz-0.8,maxZ:cz+0.8,kind:'acude'});}
// ---------------------------------------------------------------- barcos
const BOAT_TYPES={
  canoa:{name:'Canoa',L:3.8,W:0.95,speed:4.8,acc:2.2,turn:1.1,rent:0,engine:null,seat:{x:0,y:0.18,z:0.6}},
  pesca:{name:'Barco de pesca "Graça"',L:6.4,W:2.2,speed:9.5,acc:2.6,turn:0.65,rent:30,engine:'diesel',seat:{x:0,y:0.5,z:0.6},bow:{x:0,y:0.45,z:-1.9}},
  lancha:{name:'Lancha Tubarão',L:6.6,W:2.25,speed:21,acc:6,turn:0.85,rent:60,engine:'car',seat:{x:-0.45,y:0.55,z:0.4}},
  jetski:{name:'Jet ski Raio',L:2.9,W:1.1,speed:24,acc:9,turn:1.6,rent:40,engine:'moto',seat:{x:0,y:0.6,z:0.25}}};
function bx(g,w,h,d,m,x,y,z,cast){const me=new THREE.Mesh(G(+w.toFixed(3),+h.toFixed(3),+d.toFixed(3)),m);me.position.set(x,y,z);me.castShadow=cast!==false;g.add(me);return me;}
function makeBoatMesh(type){const g=new THREE.Group(),B=BOAT_TYPES[type],L=B.L,W=B.W;
  if(type==='canoa'){const w=M(0x8a5a33,'trunk'),d=M(0x5a3a22,'trunk');bx(g,W,0.32,L-0.9,w,0,0.0,0);for(const s of[-1,1]){bx(g,W*0.7,0.3,0.4,w,0,0.02,s*(L/2-0.65));bx(g,W*0.4,0.26,0.3,w,0,0.06,s*(L/2-0.3));}
    bx(g,W-0.16,0.06,L-1.0,d,0,0.12,0);bx(g,W-0.1,0.05,0.25,w,0,0.2,0.6);bx(g,W-0.1,0.05,0.25,w,0,0.2,-0.9);const pd=new THREE.Group();bx(pd,0.05,0.05,1.6,M(0x6b4423,'trunk'),0,0,0);bx(pd,0.18,0.03,0.4,M(0x6b4423,'trunk'),0,0,0.85);pd.position.set(0.45,0.55,0.45);pd.rotation.x=0.3;g.add(pd);g.userData.paddle=pd;}
  if(type==='pesca'){const wh=M(0xf4f4f0,'paint'),bl=M(0x1d4fa0),rd=M(0xb03a2e);bx(g,W,0.9,L-1.2,wh,0,0.05,0.2);bx(g,W-0.5,0.9,0.8,wh,0,0.05,-L/2+0.6);bx(g,W-1.1,0.8,0.6,wh,0,0.1,-L/2+0.1);bx(g,W+0.02,0.18,L-1.1,bl,0,-0.25,0.2,false);bx(g,W+0.02,0.1,L-1.1,rd,0,0.42,0.2,false);
    bx(g,W-0.25,0.06,L-1.6,M(0x8a6a48,'trunk'),0,0.45,0.2,false);bx(g,1.6,1.3,1.6,wh,0,1.1,1.2);bx(g,1.62,0.5,1.1,GLASS_MAT,0,1.3,1.1,false);bx(g,1.8,0.1,1.9,bl,0,1.8,1.2);bx(g,0.06,1.4,0.06,M(0xdddddd),0.5,2.5,1.6);
    for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.3),new THREE.MeshBasicMaterial({map:signTex('GRAÇA','#f4f4f0','#1d4fa0',64,16)}));p.position.set(s*(W/2+0.012),0.2,-1.6);p.rotation.y=s*Math.PI/2;g.add(p);}
    const net=[];bx(g,0.9,0.25,0.7,M(0x3a7a5a),0.4,0.6,-0.6);bx(g,0.5,0.4,0.5,M(0xe8e2d0,'paint'),-0.5,0.7,-0.8);}
  if(type==='lancha'){const wh=M(0xf6f6f6,'paint'),rd=M(0xc0281e);bx(g,W,0.8,L-1.6,wh,0,0.05,0.4);bx(g,W-0.5,0.7,0.9,wh,0,0.1,-L/2+1.0);bx(g,W-1.2,0.6,0.7,wh,0,0.15,-L/2+0.35);bx(g,W+0.02,0.12,L-1.5,rd,0,0.3,0.4,false);
    bx(g,W-0.3,0.06,L-2.2,M(0xd8cfc0),0,0.46,0.6,false);const ws=bx(g,W-0.3,0.45,0.05,GLASS_MAT,0,0.75,-0.4,false);ws.rotation.x=-0.5;for(const x of[-0.45,0.45])bx(g,0.55,0.4,0.55,M(0xeae4d4),x,0.65,0.4);bx(g,W-0.4,0.35,0.55,M(0xeae4d4),0,0.62,1.8);
    bx(g,0.45,0.9,0.5,M(0x1c1d20),0,0.15,L/2-0.15);bx(g,0.3,0.25,0.3,M(0xc0281e),0,0.7,L/2-0.15,false);}
  if(type==='jetski'){const c=M(0xf2c230,'paint'),k=M(0x1c1d20);bx(g,W,0.45,L-0.6,c,0,0.1,0.1);bx(g,W*0.6,0.4,0.5,c,0,0.12,-L/2+0.1);bx(g,0.5,0.22,1.2,k,0,0.45,0.35);bx(g,0.5,0.4,0.35,c,0,0.5,-0.45);bx(g,0.8,0.05,0.05,k,0,0.78,-0.5,false);bx(g,W+0.02,0.1,L-0.6,k,0,-0.08,0.1,false);}
  return g;}
const boats=[];
function spawnBoat(type,x,z,h,moored){const b={type,B:BOAT_TYPES[type],mesh:makeBoatMesh(type),pos:new THREE.Vector3(x,-0.55,z),heading:h,speed:0,steer:0,turnRate:0,moor:moored?{x,z,h}:null,idleT:0,wakeT:0};scene.add(b.mesh);registrarModeloRígido(b.mesh);boats.push(b);placeBoat(b,0);return b;}
function placeBoat(b,dt){const w=seaWave(b.pos.x,b.pos.z),wf=seaWave(b.pos.x-Math.sin(b.heading)*1.5,b.pos.z-Math.cos(b.heading)*1.5),wr=seaWave(b.pos.x+Math.cos(b.heading)*0.8,b.pos.z-Math.sin(b.heading)*0.8);
  const sp=Math.abs(b.speed),plane=b.type==='lancha'||b.type==='jetski'?Math.min(0.12,sp*0.006):0.02*Math.min(1,sp/8),lake=b.lake?0.25:1;
  b.mesh.position.set(b.pos.x,(b.lake?0.03:-0.6)+0.22+w*lake+plane,b.pos.z);b.mesh.rotation.order='YXZ';b.mesh.rotation.y=b.heading;b.mesh.rotation.x=((wf-w)*0.5*lake)+plane*0.9;b.mesh.rotation.z=(wr-w)*0.6*lake-b.turnRate*Math.min(1,sp/10)*(b.type==='jetski'?0.35:0.12);}
function boatInWater(b,x,z){if(b.lake)return Math.hypot(x-ACUDE.x,z-ACZ())<ACUDE.r-0.8-b.B.W*0.3;return x>SEA_X0&&x<720&&z>-620&&z<620;}
function boatCollide(b){const pts=[-1,1].map(s=>({x:b.pos.x-Math.sin(b.heading)*s*(b.B.L/2-b.B.W/2),z:b.pos.z-Math.cos(b.heading)*s*(b.B.L/2-b.B.W/2)})),r=b.B.W/2+0.15;let hit=false;
  for(const p of pts){for(const o of BOAT_BLOCK){const h=circleAABB(p.x,p.z,r,o);if(h){b.pos.x+=h.nx*h.pen;b.pos.z+=h.nz*h.pen;hit=true;}}
    if(!b.lake&&p.x<SEA_X0+r){b.pos.x+=SEA_X0+r-p.x;hit=true;}
    for(const o of boats){if(o===b)continue;const dx=p.x-o.pos.x,dz=p.z-o.pos.z,d=Math.hypot(dx,dz),rr=r+o.B.W/2+0.2;if(d<rr&&d>0.01){b.pos.x+=dx/d*(rr-d)*0.6;b.pos.z+=dz/d*(rr-d)*0.6;hit=true;}}}
  if(b.lake){const dx=b.pos.x-ACUDE.x,dz=b.pos.z-ACZ(),d=Math.hypot(dx,dz),lim=ACUDE.r-1.2;if(d>lim){b.pos.x=ACUDE.x+dx/d*lim;b.pos.z=ACZ()+dz/d*lim;hit=true;}}
  if(hit&&Math.abs(b.speed)>3){if(b===player.boat){shake=Math.max(shake,0.4);beep(90,0.15,'sawtooth',0.12);}b.speed*=-0.3;}else if(hit)b.speed*=0.6;}
// ---------- espuma da esteira ----------
const foam=[];const FOAM_MAT=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.6,depthWrite:false});
for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),FOAM_MAT.clone());m.visible=false;scene.add(m);foam.push({m,t:0});}let foamI=0;
function spawnFoam(x,y,z,s){const f=foam[foamI];foamI=(foamI+1)%foam.length;f.m.position.set(x,y,z);f.m.scale.set(s,1,s);f.m.rotation.y=Math.random()*3;f.m.visible=true;f.t=1.6;f.m.material.opacity=0.4;}
function updateFoam(dt){for(const f of foam){if(f.t<=0)continue;f.t-=dt;f.m.scale.x+=dt*0.8;f.m.scale.z+=dt*0.8;f.m.material.opacity=Math.max(0,f.t/1.6*0.4);if(f.t<=0)f.m.visible=false;}}
// ---------- pilotar ----------
function boardBoat(b){if(player.car||player.boat)return;const own=LIFE.sea.own[b.type],price=own?0:b.B.rent;if(price&&!b.paid){if(money<price){showMsg('Aluguel: $'+price+'. Dinheiro insuficiente.');return;}money-=price;b.paid=true;showMsg('⚓ '+b.B.name+' alugado: -$'+price+' (vale até devolver na marina)');}
  player.boat=b;b.moorT=0;player.vel.set(0,0,0);camInit=false;camYaw=b.heading;beep(520,0.06,'sine',0.06);if(!price)showMsg('⚓ '+b.B.name+' — W/S acelera, A/D vira, E perto do píer desce');}
function nearestDock(x,z,maxD){let best=null,bd=maxD;for(const d of DOCKS){const cx=clamp(x,d.minX+0.3,d.maxX-0.3),cz=clamp(z,d.minZ+0.3,d.maxZ-0.3),dd=Math.hypot(cx-x,cz-z);if(dd<bd){bd=dd;best={x:cx,z:cz,d,dist:dd};}}return best;}
function leaveBoat(dock){const b=player.boat;if(!b)return;const p=dock||nearestDock(b.pos.x,b.pos.z,99);player.boat=null;b.speed=0;player.pos.set(p.x,0.15,p.z);player.vel.set(0,0,0);player.group.rotation.set(0,player.group.rotation.y,0);
  if(b.paid&&b.moor&&Math.hypot(b.pos.x-b.moor.x,b.pos.z-b.moor.z)<14){b.paid=false;showMsg('⚓ Barco devolvido na marina.');}camInit=false;}
function updatePlayerBoat(dt){const b=player.boat;if(player.hp<=0||indoor||uiMode==='cutscene'&&false){leaveBoat();return;}
  const free=!uiMode;let thr=free?(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0):0,st=free?(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0):0;
  if(b.auto){thr=b.auto.thr;st=b.auto.st;}
  const B=b.B;if(thr>0)b.speed+=B.acc*thr*dt*Math.max(0,1-b.speed/B.speed);else if(thr<0)b.speed=Math.max(-B.speed*0.35,b.speed-B.acc*0.9*dt);
  b.speed-=Math.sign(b.speed)*Math.min(Math.abs(b.speed),(0.6+Math.abs(b.speed)*0.05)*dt);
  b.steer+=(st-b.steer)*Math.min(1,dt*4);const sp=Math.abs(b.speed);b.turnRate=b.steer*B.turn*Math.min(1,0.25+sp/4)*(b.speed>=0?1:-1);b.heading+=b.turnRate*dt;
  b.pos.x+=-Math.sin(b.heading)*b.speed*dt;b.pos.z+=-Math.cos(b.heading)*b.speed*dt;boatCollide(b);
  if(b.mesh.userData.paddle&&thr)b.mesh.userData.paddle.rotation.z=Math.sin(T*5)*0.7;
  placeBoat(b,dt);b.mesh.updateMatrixWorld(true);V1.set(B.seat.x,B.seat.y,B.seat.z);b.mesh.localToWorld(V1);player.pos.copy(V1);player.group.rotation.set(b.mesh.rotation.x,b.heading,b.mesh.rotation.z);
  if(sp>2.5){b.wakeT-=dt;if(b.wakeT<=0){b.wakeT=Math.max(0.06,0.3-sp*0.012);const bx_=b.pos.x+Math.sin(b.heading)*B.L*0.5,bz_=b.pos.z+Math.cos(b.heading)*B.L*0.5;spawnFoam(bx_+(Math.random()-0.5)*0.6,(b.lake?0.1:-0.5),bz_+(Math.random()-0.5)*0.6,0.35+B.W*0.22);}}
  if(free&&mouseL===false){}}
function updateBoats(dt){updateFoam(dt);if(player.boat)return;for(const b of boats){placeBoat(b,dt);if(b.moor&&!b.locked&&!(MIS_BOAT===b)){const d=Math.hypot(b.pos.x-b.moor.x,b.pos.z-b.moor.z);
      if(d>2){b.moorT=(b.moorT||0)+dt;if(b.moorT>60&&focusDist(b.pos.x,b.pos.z)>60){b.pos.set(b.moor.x,-0.55,b.moor.z);b.heading=b.moor.h;b.paid=false;b.moorT=0;}}}}}
let MIS_BOAT=null;
// updatePlayer, interact e updateCamera ficam no main.js (carregado depois)
addEventListener('DOMContentLoaded',()=>{
const _updatePlayerS=updatePlayer;
updatePlayer=function(dt){if(player.boat){updatePlayerBoat(dt);if(player.boat)animPerson(player,dt,{pose:'sit'});return;}_updatePlayerS(dt);};
const _interactS=interact;
interact=function(){if(player.boat){if(!started||paused||uiMode)return;const b=player.boat,dk=nearestDock(b.pos.x,b.pos.z,4.2);if(dk&&Math.abs(b.speed)<2.5)leaveBoat(dk);else showMsg(dk?'Diminua a velocidade para descer.':'Encoste num píer para descer do barco.');return;}_interactS();};
// câmera atrás do barco
const _updateCameraS=updateCamera;
updateCamera=function(dt){if(!player.boat||uiMode==='cutscene'||uiMode==='dialog'||uiMode==='menu'){_updateCameraS(dt);return;}const b=player.boat;
  if(T-lastMouse>1.5&&Math.abs(b.speed)>1){camYaw+=wrapAng(b.heading-camYaw)*(1-Math.exp(-dt*2.5));camPitch=lerp(camPitch,0.2,1-Math.exp(-dt*2));}
  const dist=(b.type==='jetski'||b.type==='canoa'?5.5:8)+Math.min(3,Math.abs(b.speed)*0.1);tgtV.set(b.pos.x,b.mesh.position.y+1.5,b.pos.z);
  tmpV.set(Math.sin(camYaw)*Math.cos(camPitch),Math.sin(camPitch),Math.cos(camYaw)*Math.cos(camPitch));camera.position.copy(tgtV).addScaledVector(tmpV,dist);if(camera.position.y<0.3)camera.position.y=0.3;olharCidade(tgtV);
  if(Math.abs(camera.fov-60)>0.1){camera.fov=60;camera.updateProjectionMatrix();}camInit=false;};
});
// ---------------------------------------------------------------- pesca
const SPECIES={
  sardinha:{n:'Sardinha',w:['raso'],t:'any',kg:[0.1,0.3],pk:30,r:30,f:0.2},tainha:{n:'Tainha',w:['raso'],t:['dawn','day'],kg:[0.8,2.5],pk:18,r:22,f:0.5},
  carapeba:{n:'Carapeba',w:['raso'],t:'any',kg:[0.3,1],pk:20,r:18,f:0.4},bagre:{n:'Bagre',w:['raso','fundo'],t:['night','dusk'],rain:2,kg:[1,4],pk:9,r:12,f:0.6},
  pescada:{n:'Pescada',w:['raso','fundo'],t:'any',kg:[0.6,2.5],pk:20,r:18,f:0.5},robalo:{n:'Robalo',w:['raso'],t:['dawn','dusk','night'],kg:[2,8],pk:28,r:8,f:0.9},
  cavala:{n:'Cavala',w:['fundo'],t:['day','dawn'],kg:[2,6],pk:22,r:16,f:0.9},dourado:{n:'Dourado',w:['fundo'],t:['day'],kg:[4,14],pk:26,r:5,f:1.1},
  garoupa:{n:'Garoupa',w:['longe'],t:'any',kg:[6,25],pk:30,r:3,f:1.2},
  tilapia:{n:'Tilápia',w:['acude'],t:'any',kg:[0.4,2],pk:16,r:30,f:0.4},piau:{n:'Piau',w:['acude'],t:'any',kg:[0.3,1.2],pk:18,r:18,f:0.45},
  curimata:{n:'Curimatã',w:['acude'],t:'any',kg:[0.6,3],pk:14,r:16,f:0.55},traira:{n:'Traíra',w:['acude'],t:['night','dusk','dawn'],rain:3,kg:[0.5,3],pk:20,r:10,f:0.8},
  tucunare:{n:'Tucunaré',w:['acude'],t:['day','dawn'],kg:[1,5],pk:30,r:7,f:1.0}};
function dayPart(){return tod>=4.5&&tod<7?'dawn':tod>=7&&tod<17?'day':tod>=17&&tod<19.5?'dusk':'night';}
function pickFish(spot,power,force){if(force){const S=SPECIES[force.sp];return{sp:force.sp,kg:force.kg,S};}const dp=dayPart(),rain=typeof Wc!=='undefined'&&Wc.rain>0.3,c=[];let sum=0;
  for(const k in SPECIES){const S=SPECIES[k];const ok=S.w.includes(spot)||spot==='longe'&&S.w.includes('fundo');if(!ok)continue;if(S.t!=='any'&&!S.t.includes(dp))continue;let w=S.r*(S.r<10?1+power*1.5:1);if(rain&&S.rain)w*=S.rain;c.push([k,w]);sum+=w;}
  let r=Math.random()*sum,k=c[0][0];for(const [kk,w] of c){r-=w;if(r<=0){k=kk;break;}}const S=SPECIES[k],kg=+(S.kg[0]+(S.kg[1]-S.kg[0])*Math.pow(Math.random(),1.7-power*0.8)).toFixed(1);return{sp:k,kg,S};}
const fishPrice=f=>Math.max(3,Math.round(f.kg*f.S.pk));
const FISH={on:false,st:'idle',spot:null};
function fishSpot(){if(indoor||player.car)return null;const p=player.pos;
  if(player.boat){const b=player.boat;if(Math.abs(b.speed)>1.2)return null;return{kind:b.lake?'acude':b.pos.x>265?'longe':b.pos.x>215?'fundo':'raso',boat:b,dir:b.heading-Math.PI/2};}
  if(curMap==='porto'&&p.x>177&&Math.abs(p.z-100)<1.2)return{kind:'raso',dir:-Math.PI/2};
  if(curMap==='porto'&&(p.x>192&&Math.abs(p.z-MARINA.z)<1.3||MARINA.fingers.some(xf=>Math.abs(p.x-xf)<0.8&&p.z>MARINA.z+7)))return{kind:'raso',dir:p.z>MARINA.z+7?Math.PI:-Math.PI/2};
  if(curMap==='sertao'&&p.x>ACUDE.x-ACUDE.r+3&&Math.abs(p.z-ACZ())<1)return{kind:'acude',dir:-Math.PI/2};return null;}
let fishRod=null,fishLine=null,bobber=null;
function fishProps(on){if(!fishRod){fishRod=new THREE.Group();const m=M(0x6b4423,'trunk');bx(fishRod,0.05,0.05,2.4,m,0,0,-1.2,false);bx(fishRod,0.09,0.09,0.3,M(0x222222),0,0,0.05,false);bx(fishRod,0.12,0.12,0.12,M(0x888888),0.06,-0.05,-0.15,false);
    fishLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xeeeeee}));superficiePorto(fishLine);scene.add(fishLine);
    bobber=new THREE.Group();bx(bobber,0.16,0.12,0.16,M(0xffffff),0,0.06,0,false);bx(bobber,0.16,0.12,0.16,M(0xd62828,'paint',{emissive:0x661010}),0,-0.04,0,false);scene.add(bobber);}
  if(on){player.group.add(fishRod);fishRod.position.set(0.25,1.15,-0.25);fishRod.rotation.set(0.6,0,0);}else player.group.remove(fishRod);fishLine.visible=bobber.visible=false;}
function rodTip(out){fishRod.updateMatrixWorld(true);out.set(0,0,-2.4);fishRod.localToWorld(out);return out;}
function startFishing(){if(FISH.on)return;const sp=fishSpot();if(!sp)return;if(!LIFE.sea.rod){showMsg('Você precisa de uma vara de pescar (Loja do Pescador, na marina).');return;}
  FISH.on=true;FISH.spot=sp;FISH.st='cast';FISH.pow=0;FISH.pd=1;uiMode='fish';exitLock();mouseL=mouseR=false;player.group.rotation.y=sp.dir;fishProps(true);fishDraw();beep(500,0.05,'sine',0.05);}
function stopFishing(msg){FISH.on=false;FISH.st='idle';fishProps(false);if(uiMode==='fish')uiMode=null;const el=$('fishMG');if(el)el.classList.remove('on');requestLock();if(msg)showMsg(msg);}
function castNow(){const sp=FISH.spot,d=3+FISH.pow*12,a=sp.dir;let bx_=player.pos.x-Math.sin(a)*d,bz_=player.pos.z-Math.cos(a)*d;
  if(sp.kind==='acude'){const dx=bx_-ACUDE.x,dz=bz_-ACZ(),l=Math.hypot(dx,dz),lim=ACUDE.r-1;if(l>lim){bx_=ACUDE.x+dx/l*lim;bz_=ACZ()+dz/l*lim;}}
  FISH.bob={x:bx_,z:bz_,y0:sp.kind==='acude'?0.1:-0.5};FISH.st='wait';FISH.wait=4+Math.random()*9;if(dayPart()==='dawn'||dayPart()==='dusk')FISH.wait*=0.75;FISH.power=FISH.pow;FISH.dist0=d;
  bobber.visible=fishLine.visible=true;beep(320,0.08,'sine',0.06);setTimeout(()=>beep(900,0.03,'sine',0.04),300);}
function hookFish(){const force=FISH_FORCE&&FISH_FORCE();const f=pickFish(FISH.spot.kind,FISH.power,force);FISH.fish=f;FISH.st='fight';FISH.D=FISH.dist0;FISH.Dmax=FISH.dist0+12;FISH.ten=0.2;
  FISH.s=Math.min(1.6,f.S.f*0.55+f.kg/14);FISH.pull=true;FISH.pt=0.6+Math.random();beep(1100,0.06,'square',0.07);}
let FISH_FORCE=null;   // missões podem forçar o próximo peixe
function fishCaught(){const f=FISH.fish,A=LIFE.sea.album,rec=!A[f.sp]||f.kg>A[f.sp].best;A[f.sp]={n:(A[f.sp]?A[f.sp].n:0)+1,best:Math.max(f.kg,A[f.sp]?A[f.sp].best:0)};LIFE.sea.caught++;
  FISH.st='caught';FISH.rec=rec;beep(660,0.08,'square',0.08);setTimeout(()=>beep(880,0.1,'square',0.08),120);if(typeof onFishCaught==='function')onFishCaught(f);fishDraw();}
function fishKeep(keep){const f=FISH.fish;if(keep){if(LIFE.sea.cooler.length>=12){showMsg('Isopor cheio! Venda ou asse alguns peixes.');keep=false;}else{LIFE.sea.cooler.push({sp:f.sp,kg:f.kg});showMsg('🧊 '+f.S.n+' ('+f.kg+' kg) no isopor.');}}
  if(!keep){showMsg('🐟 Você soltou o '+f.S.n+'.');if(typeof applyFx==='function'&&Math.random()<0.5)applyFx({emp:1});}
  FISH.fish=null;FISH.st='cast';FISH.pow=0;bobber.visible=fishLine.visible=false;fishDraw();}
function fishInput(k){if(!FISH.on)return;const s=FISH.st,act=k==='Space'||k==='KeyE'||k==='tap';
  if(k==='Escape'){stopFishing(s==='fight'?'Você soltou a linha.':null);return;}
  if(s==='cast'&&act){castNow();}
  else if(s==='wait'&&act){FISH.st='cast';FISH.pow=0;bobber.visible=fishLine.visible=false;showMsg('Você recolheu a linha.');}
  else if(s==='bite'&&act){hookFish();}
  else if(s==='caught'){if(k==='Digit1'||k==='keep')fishKeep(true);else if(k==='Digit2'||k==='free')fishKeep(false);}
  fishDraw();}
function fishUpdate(dt){if(!FISH.on)return;const s=FISH.st;
  if(!fishSpot()&&!(player.boat&&s!=='cast')){stopFishing('Você saiu do lugar de pesca.');return;}
  if(s==='cast'){FISH.pow+=FISH.pd*dt*0.9;if(FISH.pow>1){FISH.pow=1;FISH.pd=-1;}if(FISH.pow<0){FISH.pow=0;FISH.pd=1;}}
  if(s==='wait'){FISH.wait-=dt;if(FISH.wait<=0){FISH.st='bite';FISH.bt=1.15;beep(240,0.12,'sine',0.08);spawnFoam(FISH.bob.x,FISH.bob.y0+0.02,FISH.bob.z,0.5);}}
  if(s==='bite'){FISH.bt-=dt;if(FISH.bt<=0){FISH.st='wait';FISH.wait=3+Math.random()*7;showMsg('Beliscou e fugiu! Fique atento à boia.');}}
  if(s==='fight'){const reel=!!(keys.Space||keys.KeyE||FISH.hold);FISH.pt-=dt;if(FISH.pt<=0){FISH.pull=!FISH.pull;FISH.pt=FISH.pull?0.9+Math.random()*1.6*FISH.s:0.8+Math.random()*1.4;}
    if(reel){FISH.D-=(2.3-(FISH.pull?1.2*FISH.s:0))*dt;FISH.ten+=(0.22+0.55*FISH.s)*(FISH.pull?2.1:0.7)*dt;}else{FISH.ten-=0.6*dt;if(FISH.pull)FISH.D+=(0.8+1.6*FISH.s)*dt;}
    FISH.ten=Math.max(0,FISH.ten);if(FISH.ten>=1){beep(140,0.25,'sawtooth',0.1);FISH.st='cast';FISH.pow=0;bobber.visible=fishLine.visible=false;showMsg('💥 A linha arrebentou! O '+FISH.fish.S.n+' foi embora.');FISH.fish=null;}
    else if(FISH.D>=FISH.Dmax){FISH.st='cast';FISH.pow=0;bobber.visible=fishLine.visible=false;showMsg('O peixe se soltou e fugiu.');FISH.fish=null;}
    else if(FISH.D<=0.5)fishCaught();
    if(FISH.bob&&FISH.st==='fight'){const a=FISH.spot.dir;FISH.bob.x=player.pos.x-Math.sin(a)*Math.max(0.8,FISH.D)+Math.sin(T*7)*0.3;FISH.bob.z=player.pos.z-Math.cos(a)*Math.max(0.8,FISH.D)+Math.cos(T*6)*0.3;}}
  if(bobber.visible){const y=FISH.bob.y0+(FISH.spot.kind==='acude'?0:seaWave(FISH.bob.x,FISH.bob.z))+(FISH.st==='bite'?-0.18:FISH.st==='fight'?-0.12+Math.sin(T*12)*0.06:Math.sin(T*2)*0.02);bobber.position.set(FISH.bob.x,y,FISH.bob.z);
    const p=fishLine.geometry.attributes.position;rodTip(V2);p.setXYZ(0,V2.x,V2.y,V2.z);p.setXYZ(1,FISH.bob.x,y+0.1,FISH.bob.z);p.needsUpdate=true;fishLine.geometry.computeBoundingSphere();}
  fishDraw();}
function fishEl(){let el=$('fishMG');if(!el){el=document.createElement('div');el.id='fishMG';document.body.appendChild(el);
    el.addEventListener('pointerdown',e=>{const a=e.target.closest('[data-k]');const k=a?a.dataset.k:'tap';if(k==='tap'&&FISH.st==='fight'){FISH.hold=true;}else fishInput(k);e.preventDefault();});
    addEventListener('pointerup',()=>{FISH.hold=false;});}return el;}
function fishDraw(){const el=fishEl();el.classList.add('on');const s=FISH.st;let h='';
  if(s==='cast')h='<b>🎣 Lançar</b><div class="fm-bar"><div class="fm-fill" style="width:'+Math.round(FISH.pow*100)+'%;background:linear-gradient(90deg,#3a8,#fd0)"></div></div><small>Aperte <b>ESPAÇO</b> na força que quiser (mais longe = peixe maior) · Esc para guardar a vara</small>';
  else if(s==='wait')h='<b>🎣 Esperando…</b><br><small>Fique de olho na boia. Quando ela afundar, aperte <b>ESPAÇO</b>. (Espaço agora recolhe a linha)</small>';
  else if(s==='bite')h='<b class="fm-alert">❗ BELISCOU! APERTE ESPAÇO!</b>';
  else if(s==='fight'){const t=FISH.ten,col=t<0.55?'#3c6':t<0.8?'#fc3':'#f43';h='<b>'+(FISH.pull?'🐟 Puxando forte! Solte um pouco':'🐟 Cansou — recolha!')+'</b><div class="fm-lab">Tensão da linha</div><div class="fm-bar"><div class="fm-fill" style="width:'+Math.round(Math.min(1,t)*100)+'%;background:'+col+'"></div></div>'+
    '<div class="fm-lab">Distância: '+FISH.D.toFixed(1)+' m</div><div class="fm-bar thin"><div class="fm-fill" style="width:'+Math.round((1-FISH.D/FISH.Dmax)*100)+'%;background:#6af"></div></div><small>Segure <b>ESPAÇO</b> para recolher; solte quando a tensão ficar vermelha</small>';}
  else if(s==='caught'){const f=FISH.fish;h='<b>🐟 '+f.S.n+' · '+f.kg.toString().replace('.',',')+' kg</b>'+(FISH.rec?' <span class="fm-rec">NOVO RECORDE</span>':'')+'<br><small>Vale uns $'+fishPrice(f)+'</small><div class="fm-btns"><button data-k="keep">1 · Guardar no isopor</button><button data-k="free">2 · Soltar</button></div>';}
  el.innerHTML='<div class="fm-box">'+h+'</div>';}
addEventListener('keydown',e=>{if(!FISH.on)return;if(e.repeat)return;if(['Space','KeyE','Escape','Digit1','Digit2'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();fishInput(e.code);}
  else if(['KeyC','KeyF','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.stopImmediatePropagation();}},true);
// ---------- vender, assar, comprar ----------
function coolerValue(){return LIFE.sea.cooler.reduce((s,f)=>s+fishPrice({kg:f.kg,S:SPECIES[f.sp]}),0);}
function sellFish(){const v=coolerValue(),n=LIFE.sea.cooler.length;if(!n){showMsg('Seu isopor está vazio.');return;}money+=v;LIFE.sea.cooler=[];beep(880,0.1,'square',0.08);showMsg('💰 Vendeu '+n+' peixe'+(n>1?'s':'')+' por $'+v);}
function cookFish(){const c=LIFE.sea.cooler;if(!c.length){showMsg('Não tem peixe no isopor.');return;}if(indoor!=='house'){showMsg('Dá para assar peixe na cozinha de casa.');return;}
  c.sort((a,b)=>b.kg-a.kg);const f=c.shift(),hp=Math.min(60,Math.round(15+f.kg*8));player.hp=Math.min(100,player.hp+hp);beep(600,0.08,'sine',0.06);showMsg('🍳 '+SPECIES[f.sp].n+' assado na brasa: +'+hp+' de vida');}
function shopDialog(who,seller){const items=[];if(!LIFE.sea.rod)items.push({label:'Comprar vara de pescar ($60)',fn:()=>{if(money<60){showMsg('Dinheiro insuficiente: $60');return;}money-=60;LIFE.sea.rod=true;showMsg('🎣 Vara de pescar comprada! Vá até a ponta do trapiche, da marina ou de barco.');}});
  items.push({label:'Vender o isopor ($'+coolerValue()+')',fn:sellFish});items.push({label:'Sair',fn:null});
  const tip=who==='iracema'?mpick(['Robalo gosta de fim de tarde.','De barco, lá pro fundo, sai cavala e dourado. Garoupa, só bem longe.','O Seu Francisco? Pesca aqui desde antes de eu nascer.','Chuva fina deixa o bagre doido.']):mpick(['Tucunaré só morde de dia.','Traíra é bicho da noite, e da chuva.','Tilápia aqui tem demais.']);
  openDialog(seller,[[who,(LIFE.sea.rod?'':'Vai pescar sem vara, é? ')+tip,'calm']],items,{[who]:seller});}
let iracemaP=null,bastiaoP=null;
function seaInteraction(){if(uiMode||!started)return null;const f=focusPos();
  if(player.boat){const b=player.boat,dk=nearestDock(b.pos.x,b.pos.z,4.2);if(dk&&Math.abs(b.speed)<2.5)return{label:'E — Descer no píer'+(b.paid?' (devolver o barco)':''),fn:()=>leaveBoat(dk)};
    if(fishSpot())return{label:'E — Pescar daqui ('+({raso:'perto da costa',fundo:'mar aberto',longe:'alto-mar',acude:'açude'}[fishSpot().kind])+')',fn:startFishing};return null;}
  if(player.car||indoor)return null;
  const ms=missionStartInteraction();if(ms)return ms;
  for(const b of boats){if(regionOf(b.pos.x,b.pos.z)!==curMap||b.locked)continue;const dk=Math.hypot(b.pos.x-f.x,b.pos.z-f.z);if(dk>b.B.L/2+1.6)continue;const own=LIFE.sea.own[b.type];
    return{label:'E — '+(own?'Pilotar o seu ':'Alugar ')+b.B.name+(own||b.paid?'':b.B.rent?' ($'+b.B.rent+')':' (grátis)'),fn:()=>boardBoat(b)};}
  if(curMap==='porto'&&iracemaP&&Math.hypot(iracemaP.pos.x-f.x,iracemaP.pos.z-f.z)<2.4)return{label:'E — Loja do Pescador (Dona Iracema)',fn:()=>shopDialog('iracema',iracemaP)};
  if(curMap==='sertao'&&bastiaoP&&Math.hypot(bastiaoP.pos.x-f.x,bastiaoP.pos.z-f.z)<2.4)return{label:'E — Peixe do Bastião (comprar e vender)',fn:()=>shopDialog('bastiao',bastiaoP)};
  const sp=fishSpot();if(sp)return{label:LIFE.sea.rod?'E — Pescar':'🎣 Bom lugar para pescar (precisa de vara — Loja do Pescador, na marina)',fn:LIFE.sea.rod?startFishing:null};
  return null;}
const _deliveryInteractionS=deliveryInteraction;
deliveryInteraction=function(){return seaInteraction()||_deliveryInteractionS();};
// ---------------------------------------------------------------- histórias
const FRAN_LINES={sail:[[8,'Vai devagar no começo. O mar conhece quem tem pressa.'],[22,'A Graça escolheu o nome do barco. Disse que era pra eu sempre voltar pra casa.'],[38,'Lá adiante, onde a água fica mais escura. Ali.']],
  fish:['Isso, rapaz. Paciência.','Sentiu? Ele tá só provando.','Bonito! A Graça ia rir de você agora.'],garoupa:['Essa é das grandes! Segura, segura!','Não briga com ela, cansa ela!','Quarenta anos esperando essa…']};
const FRAN_SPOT={x:320,z:48,r:13};
let franModel=null;
const LAST_FISH={name:'A última pescaria',key:'ultima_pescaria',once:true,
  start(m){m.data={stage:'sail',t:0,said:0,n:0};const b=boats.find(o=>o.type==='pesca');MIS_BOAT=b;b.locked=false;
    franModel=makePerson((typeof RES!=='undefined'&&RES.francisco&&RES.francisco.look)||{skin:0x8d5a3b,shirt:0xbfb39a,pants:0x6b4f3a,shoes:0x3a2a1a,hair:0xeeeeee,hairStyle:'careca',hat:'chapeu',hatColor:0xe8dcb0});
    franModel.group.position.set(b.B.bow.x,b.B.bow.y,b.B.bow.z);franModel.group.rotation.y=Math.PI;b.mesh.add(franModel.group);
    if(typeof resEnt!=='undefined'&&resEnt.francisco){resEnt.francisco.group.visible=false;resEnt.francisco.eventBusy=true;}
    if(!LIFE.sea.rod){LIFE.sea.rod=true;sayLine('Seu Francisco','',"Toma. Era do meu irmão. Agora é sua.",CAST.chico.col);}
    LIFE.sea.own.pesca=true;boardBoat(b);LIFE.sea.own.pesca=false;
    sayLine('Seu Francisco','','Cinco horas em ponto. Gostei. Leva a Graça pro mar aberto, que eu te mostro o caminho.',CAST.chico.col);},
  update(m,dt){const d=m.data;d.t+=dt;if(franModel)animPerson(franModel,dt,{pose:'sit'});const b=MIS_BOAT;
    if(d.stage==='sail'){m.target={x:FRAN_SPOT.x,z:FRAN_SPOT.z,r:FRAN_SPOT.r,color:0x40b0ff};m.obj=player.boat===b?'Pilote o Graça até o ponto do Seu Francisco':'Volte para o barco Graça';
      const L=FRAN_LINES.sail;if(d.said<L.length&&d.t>L[d.said][0]&&player.boat===b){sayLine('Seu Francisco','',L[d.said][1],CAST.chico.col);d.said++;}
      if(player.boat===b&&Math.hypot(b.pos.x-FRAN_SPOT.x,b.pos.z-FRAN_SPOT.z)<FRAN_SPOT.r){d.stage='fish';sayLine('Seu Francisco','','Aqui. Desliga o motor e joga a linha. Três peixes e a gente volta.',CAST.chico.col);}return;}
    if(d.stage==='fish'){m.target={x:FRAN_SPOT.x,z:FRAN_SPOT.z,r:FRAN_SPOT.r,color:0x40b0ff};m.obj='Pesque com o Seu Francisco ('+d.n+'/3)'+(FISH.on?'':' — pare o barco e aperte E');
      if(player.boat!==b||Math.hypot(b.pos.x-FRAN_SPOT.x,b.pos.z-FRAN_SPOT.z)>FRAN_SPOT.r+10)m.obj='Volte para o ponto de pesca com o Graça';return;}
    if(d.stage==='back'){m.target={x:MARINA.x+8,z:MARINA.z+4,r:6,color:0x40ff70};m.obj=player.boat===b?'Leve o Seu Francisco de volta à marina':'Desça na marina';
      if(!player.boat&&Math.hypot(player.pos.x-MARINA.x,player.pos.z-MARINA.z)<16){LIFE.sea.lastDone=true;LIFE.sea.own.pesca=true;b.moor={x:b.pos.x,z:b.pos.z,h:b.heading};
        endMission(true,400,['Seu Francisco','O Graça é seu, rapaz. Cuida dele. E de vez em quando… traz um café pro trapiche.']);}}},
  cleanup(m,ok){if(franModel&&franModel.group.parent)franModel.group.parent.remove(franModel.group);franModel=null;MIS_BOAT=null;FISH_FORCE=null;
    if(typeof resEnt!=='undefined'&&resEnt.francisco){resEnt.francisco.group.visible=true;resEnt.francisco.eventBusy=false;}
    if(ok)setTimeout(()=>sayLine('Seu Francisco','',"Foi minha última pescaria, Lucas. Amanhã vou morar com a minha filha em São Bento. Mas o mar… o mar fica com você.",CAST.chico.col),400);}};
const GAB_PESCA={name:'Pescaria com o Gabriel',key:'gabriel_pesca',once:true,
  start(m){const cz=ACZ(),p=spawnPed(ACUDE.x-ACUDE.r+4.6,cz+0.45,{look:CAST.gabriel&&CAST.gabriel.look});p.hold=true;p.state='static';p.home={x:ACUDE.x-ACUDE.r+4.6,z:cz+0.45,face:-Math.PI/2};giveRod(p);
    m.data={gab:p,g:0,n:0,t:0,next:40+Math.random()*25,end:240};m.timed=false;
    sayLine('Gabriel','','Bora ver quem é pescador de verdade! Três peixes. Quem perder paga o almoço.',CAST.gabriel?CAST.gabriel.col:'#16a085');},
  update(m,dt){const d=m.data;d.t+=dt;const left=Math.max(0,Math.round(d.end-d.t));m.target=null;m.obj='Pescaria com o Gabriel — você '+d.n+' × '+d.g+' Gabriel · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    if(curMap!=='sertao'){missionFail('Você foi embora da pescaria.');return;}
    if(d.t>d.next){d.g++;d.next=d.t+45+Math.random()*40;sayLine('Gabriel','',mpick(['Ó lá! Mais um pra mim!','Tilápia! Fácil demais.','Tá ficando pra trás, hein?']),CAST.gabriel?CAST.gabriel.col:'#16a085');beep(500,0.06,'sine',0.05);}
    if(d.n>=3||d.g>=3||d.t>=d.end){const win=d.n>d.g;LIFE.sea.gabrielDone=true;if(FISH.on)stopFishing();
      endMission(true,win?120:20,['Gabriel',win?'Tá bom, tá bom… o almoço é por minha conta. Mas semana que vem tem revanche!':d.n===d.g?'Empate! Cada um paga o seu, então.':'Hahaha! Hoje o almoço é seu, primo.']);}},
  cleanup(m){if(m.data.gab)removePed(m.data.gab);}};
function onFishCaught(f){if(!mission)return;const d=mission.data;
  if(mission.def===LAST_FISH&&d.stage==='fish'){d.n++;if(f.sp==='garoupa'&&d.n>=3){d.stage='back';sayLine('Seu Francisco','','…Vinte quilos. A Graça não ia acreditar. Bora pra casa, rapaz.',CAST.chico.col);FISH_FORCE=null;setTimeout(()=>{if(FISH.on)stopFishing();},2500);}
    else{sayLine('Seu Francisco','',mpick(FRAN_LINES.fish),CAST.chico.col);if(d.n>=2)FISH_FORCE=()=>({sp:'garoupa',kg:19.6});}}
  if(mission.def===GAB_PESCA)d.n++;}
const _hookFishS=hookFish;
hookFish=function(){_hookFishS();if(FISH.fish&&FISH.fish.sp==='garoupa'&&mission&&mission.def===LAST_FISH)sayLine('Seu Francisco','',mpick(FRAN_LINES.garoupa),CAST.chico.col);};
function seaOffers(){const out=[];if(LIFE.francisco&&LIFE.francisco.promised&&!LIFE.sea.lastDone&&!(mission&&mission.def===LAST_FISH))out.push({key:'sea:francisco',kind:'side',from:'Seu Francisco',title:'A última pescaria',
    text:'Rapaz. Amanhã cedo, cinco horas, na marina. O barco é o Graça. Traz paciência.',x:MARINA.x+5,z:MARINA.z+4,map:'porto',place:'a marina'});
  if(story>=10&&LIFE.sea.rod&&!LIFE.sea.gabrielDone&&!(mission&&mission.def===GAB_PESCA))out.push({key:'sea:gabriel',kind:'side',from:'Gabriel',title:'Pescaria com o Gabriel',
    text:'Bora pescar no açude de São Bento? Quem pegar menos paga o almoço. Te espero no deck.',x:ACUDE.x-ACUDE.r+2,z:ACZ(),map:'sertao',place:'o açude de São Bento'});return out;}
const _missionOffersS=missionOffers;
missionOffers=function(){return _missionOffersS().concat(seaOffers());};
function missionStartInteraction(){if(mission||missionCD>0)return null;const f=focusPos();const offs=seaOffers();
  const fr=offs.find(o=>o.key==='sea:francisco'),g=offs.find(o=>o.key==='sea:gabriel');
  if(fr&&curMap==='porto'){const b=boats.find(o=>o.type==='pesca');if(b&&Math.hypot(b.pos.x-f.x,b.pos.z-f.z)<b.B.L/2+2){
      if(tod>=4.5&&tod<10)return{label:'E — Sair com o Seu Francisco no Graça (A última pescaria)',fn:()=>startMission(LAST_FISH,'side')};
      return{label:'E — Esperar até as 5h (o Seu Francisco só sai de madrugada)',fn:waitDawn};}}
  if(g&&curMap==='sertao'&&Math.hypot(ACUDE.x-ACUDE.r+2-f.x,ACZ()-f.z)<4)return{label:'E — Pescaria com o Gabriel',fn:()=>{if(!LIFE.sea.rod){showMsg('Traga uma vara de pescar.');return;}startMission(GAB_PESCA,'side');}};
  return null;}
function waitDawn(){if(wanted>0){showMsg('Não dá para esperar com a polícia atrás de você.');return;}const fd=$('fade');fd.style.opacity=1;setTimeout(()=>{tod=5;updateEnv();fd.style.opacity=0;showMsg('🌅 Cinco da manhã. O Seu Francisco já está no Graça.');},900);}
// ---------------------------------------------------------------- celular: app Pesca e GPS
APPS.push({id:'pesca',name:'Pesca',icon:'🎣'});
function pescaPage(){const S=LIFE.sea;let h='<div class="ph-title">🎣 Pesca</div>';
  h+='<div class="ph-note">'+(S.rod?'Vara: ✔':'Sem vara — Loja do Pescador (marina)')+' · Isopor: '+S.cooler.length+'/12 (≈ $'+coolerValue()+')</div>';
  if(S.cooler.length)h+=act('🍳 Assar o maior peixe e comer'+(indoor==='house'?'':' <small>(em casa)</small>'),()=>{cookFish();renderCell();},indoor==='house'?'':'ph-dis');
  h+=act('🧭 Marina e Loja do Pescador',()=>{setGps({x:MARINA.shop.x,z:MARINA.shop.z+2,name:'Loja do Pescador',map:'porto'});closeCell();});
  h+=act('🧭 Açude de São Bento',()=>{setGps({x:ACUDE.x-ACUDE.r-2,z:ACZ(),name:'Açude de São Bento',map:'sertao'});closeCell();});
  const keys_=Object.keys(SPECIES),got=keys_.filter(k=>S.album[k]).length;h+='<div class="ph-title" style="margin-top:6px">Álbum '+got+'/'+keys_.length+'</div>';
  keys_.forEach(k=>{const a=S.album[k];h+='<div class="ph-row"><span>'+(a?'🐟 <b>'+SPECIES[k].n+'</b><br><small>'+a.n+'× · recorde '+String(a.best).replace('.',',')+' kg</small>':'❔ <b>???</b><br><small>'+({raso:'perto da costa',fundo:'mar aberto',longe:'alto-mar',acude:'açude'}[SPECIES[k].w[0]])+'</small>')+'</span></div>';});
  return h;}
const _renderCellS=renderCell;
renderCell=function(){if(cell.app==='pesca'){cellPage(pescaPage);return;}_renderCellS();};
addEventListener('keydown',e=>{if(!started||!cell.open||cell.app!=='home'||e.code!=='Digit0')return;cellGo('pesca');e.stopImmediatePropagation();},true);
const _gpsPlacesS=gpsPlaces;
gpsPlaces=function(){const out=_gpsPlacesS();if(curMap==='porto')out.push({name:'Marina e Loja do Pescador',x:MARINA.shop.x,z:MARINA.shop.z+2,icon:'⚓',map:'porto'});if(curMap==='sertao')out.push({name:'Açude de São Bento',x:ACUDE.x-ACUDE.r-2,z:ACZ(),icon:'🎣',map:'sertao'});return out;};
// ---------------------------------------------------------------- montagem e atualização
let seaReady=false;
function installSea(){if(seaReady)return;seaReady=true;if(!LIFE.sea)LIFE.sea=JSON.parse(JSON.stringify(LIFE0.sea));buildMarina();buildAcude();const z=MARINA.z,f=MARINA.fingers;
  spawnBoat('canoa',f[0]+1.6,z+5.6,Math.PI,true);spawnBoat('pesca',f[1]+2.1,z+5.4,Math.PI,true);spawnBoat('lancha',f[2]+2.1,z+5.4,Math.PI,true);spawnBoat('jetski',199.4,z,-Math.PI/2,true);
  const lc=spawnBoat('canoa',ACUDE.x-ACUDE.r+7.3,ACZ()+1.7,0,true);lc.lake=true;placeBoat(lc,0);
  iracemaP=spawnPed(MARINA.shop.x,MARINA.shop.z+1.95,{look:{skin:0x8d5a3b,shirt:0x2e86de,pants:0x34495e,shoes:0x262626,hair:0x222222,hairStyle:'rabo',hat:'chapeu',hatColor:0xf2e6c0,beard:null}});
  iracemaP.hold=true;iracemaP.state='static';iracemaP.home={x:MARINA.shop.x,z:MARINA.shop.z+1.95,face:Math.PI};iracemaP.name='Dona Iracema';
  bastiaoP=spawnPed(ACUDE.shop.x,ACUDE.shop.z,{look:{skin:0x5e3b26,shirt:0xe8dcb0,pants:0x6b4f3a,shoes:0x3a2a1a,hair:0xdddddd,hairStyle:'careca',hat:'chapeu',hatColor:0xc8a060,beard:'cheia'}});
  bastiaoP.hold=true;bastiaoP.state='static';bastiaoP.home={x:ACUDE.shop.x,z:ACUDE.shop.z,face:-Math.PI/2};bastiaoP.name='Seu Bastião';CAST.bastiao={name:'Seu Bastião',col:'#3a6b3a'};}
const _updatePhoneSea=updatePhone;
updatePhone=function(dt){_updatePhoneSea(dt);if(!LIFE.sea)LIFE.sea=JSON.parse(JSON.stringify(LIFE0.sea));if(!seaReady&&started)installSea();if(seaReady){updateBoats(dt);fishUpdate(dt);
  for(const p of[iracemaP,bastiaoP])if(p&&!peds.includes(p)){peds.push(p);scene.add(p.group);}}};
// som dos barcos (aproveita os osciladores do motor da Etapa 9)
addEventListener('DOMContentLoaded',()=>{const _ua=updateAudio;updateAudio=function(){_ua();const b=player.boat;if(!AC||!SND.on||!b||!started||paused)return;const t=AC.currentTime,S=(p,v,k)=>p.setTargetAtTime(v,t,k||0.06),sp=Math.abs(b.speed);
  if(!b.B.engine){S(SND.g.gain,0);S(SND.ng.gain,0.012*Math.min(1,sp/3));S(SND.nf.frequency,700);return;}const P=ENG_PROF[b.B.engine==='diesel'?'diesel':b.B.engine==='moto'?'moto':'car'],r=sp/b.B.speed;
  S(SND.a.frequency,P.idle+P.span*(0.25+r*0.9));S(SND.b.frequency,(P.idle+P.span*(0.25+r*0.9))*0.5);S(SND.lp.frequency,P.lp0+(P.lp1-P.lp0)*r);S(SND.g.gain,P.vol*(0.6+0.5*r));S(SND.ng.gain,0.02+0.03*r);S(SND.nf.frequency,500);};});
