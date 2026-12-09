'use strict';
// ===================== INTERIORES: lojas, casa, mercadinho, mansão, apartamento =====================
// Cada ambiente é uma sala construída longe da cidade (x=3000). Ao entrar pela porta, o jogador é teleportado com um fade.
const INT_X=3000,INTERIORS={};let indoor=null,indoorReturn=null,fridgeCD=0;
TEX.products=canvasTex(32,16,(g)=>{const cs=['#e74c3c','#f1c40f','#3498db','#2ecc71','#e67e22','#9b59b6','#ecf0f1','#1abc9c'];g.fillStyle='#777';g.fillRect(0,0,32,16);
  for(let x=0;x<32;x+=4){g.fillStyle=cs[(x/4)%8];g.fillRect(x,2,3,11);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x+1,5,1,4);}g.fillStyle='#555';g.fillRect(0,13,32,3);});
TEX.books=canvasTex(16,16,(g)=>{noiseRect(g,0,0,16,16,[90,60,35],0.1);const cs=['#c0392b','#2980b9','#27ae60','#f39c12','#8e44ad','#ecf0f1'];for(let r=0;r<16;r+=8)for(let x=0;x<16;x+=2){g.fillStyle=cs[Math.random()*6|0];g.fillRect(x,r+1,2,6);}});
TEX.tvnews=canvasTex(32,18,(g)=>{g.fillStyle='#1a3a7a';g.fillRect(0,0,32,18);g.fillStyle='#d0222a';g.fillRect(0,13,32,5);g.fillStyle='#fff';g.fillRect(2,14,18,1);g.fillRect(2,16,12,1);g.fillStyle='#f1c9a5';g.fillRect(12,3,8,8);g.fillStyle='#222';g.fillRect(11,9,10,4);});
TEX.target=canvasTex(16,16,(g)=>{g.fillStyle='#eee';g.fillRect(0,0,16,16);g.fillStyle='#111';for(let r=7;r>0;r-=2){g.beginPath();g.arc(8,8,r,0,7);g.fillStyle=r%4===3?'#111':'#eee';g.fill();}g.fillStyle='#d01010';g.fillRect(7,7,2,2);});
const ART=[0,1,2,3].map(i=>canvasTex(24,18,(g)=>{noiseRect(g,0,0,24,18,[[60,90,140],[140,60,50],[50,110,70],[180,150,60]][i],0.3);
  for(let k=0;k<6;k++){g.fillStyle=mpick(['rgba(255,255,255,.3)','rgba(0,0,0,.3)','rgba(255,215,0,.5)','rgba(231,76,60,.5)']);g.fillRect(Math.random()*20|0,Math.random()*14|0,4+Math.random()*6|0,2+Math.random()*5|0);}
  g.strokeStyle='#b8902e';g.lineWidth=2;g.strokeRect(1,1,22,16);}));
const spotMat=new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0xffd000,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.7});
const exitMat=new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0x40ff70,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.85});
const discGeo=new THREE.PlaneGeometry(1.9,1.9).rotateX(-Math.PI/2);
function makeRoom(id,name,oz,w,d,h,floor,wall,{thickness=0.4,entry=null}={}){
  const ox=INT_X,g=new THREE.Group();g.visible=false;scene.add(g);
  const R={id,name,g,ox,oz,w,d,h,spots:[],spawn:{x:ox,z:oz+d/2-1.8},exit:{x:ox,z:oz+d/2-0.9},clerk:null};
  addMesh(worldBox(w,0.15,d,2),typeof floor==='string'?M(0xffffff,floor):floor,ox,0.075,oz,false,true,g);
  const ceil=addMesh(worldBox(w,0.2,d,2),M(0xf4f2ee,'w_white'),ox,h+0.1,oz,false,false,g);solid.push(ceil);
  const wm=typeof wall==='string'?M(0xffffff,wall):wall;
  [[0,-d/2,w+thickness,thickness],[0,d/2,w+thickness,thickness],[-w/2,0,thickness,d],[w/2,0,thickness,d]].forEach(([x,z,ww,dd])=>{const m=addMesh(worldBox(ww,h,dd,2),wm,ox+x,h/2,oz+z,false,true,g);solid.push(m);
    colliders.push({minX:ox+x-ww/2,maxX:ox+x+ww/2,minZ:oz+z-dd/2,maxZ:oz+z+dd/2});});
  R.box=(bw,bh,bd,mat,x,y,z,collide,cast)=>{const m=addMesh(G(bw,bh,bd),mat,ox+x,y,oz+z,cast!==false,true,g);if(collide){colliders.push({minX:ox+x-bw/2,maxX:ox+x+bw/2,minZ:oz+z-bd/2,maxZ:oz+z+bd/2});COVER_ITEMS.push([ox+x,y,oz+z,bw,bh,bd,0,mat]);}return m;};
  R.plane=(pw,ph,mat,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),mat);m.position.set(ox+x,y,oz+z);m.rotation.y=ry||0;g.add(m);return m;};
  R.spot=(x,z,r,label,fn)=>{R.spots.push({x:ox+x,z:oz+z,r,label,fn});const m=new THREE.Mesh(discGeo,spotMat);m.position.set(ox+x,0.17,oz+z);m.renderOrder=1;g.add(m);};
  const [dw,dh,dy,sy]=entry||[2.2,3,1.5,3.3];
  R.plane(dw,dh,M(0x3a2414,'trunk'),0,dy,d/2-0.21,Math.PI);
  R.plane(Math.min(1.6,dw),entry ? .26 : .4,new THREE.MeshLambertMaterial({map:textTex('SAÍDA',128,32,'#1e8a3a','#fff'),emissive:0x0a3a14}),0,sy,d/2-0.21,Math.PI);
  const ex=new THREE.Mesh(discGeo,exitMat);ex.position.set(R.exit.x,0.17,R.exit.z);ex.renderOrder=1;g.add(ex);
  if(!entry)R.plane(Math.min(8,w-2),1,new THREE.MeshLambertMaterial({map:textTex(name,512,64,'#222','#ffd000'),emissive:0x332a00}),0,h-0.8,-d/2+0.21,0);
  INTERIORS[id]=R;return R;}
function clerkAt(R,x,z,face,look){const p=spawnPed(R.ox+x,R.oz+z,{role:'clerk',home:{x:R.ox+x,z:R.oz+z,face},look:look||undefined});p.interior=R.id;R.clerk=p;return p;}
function mannequin(R,x,z,face){const L=randomLook();L.skin=0xeeeeee;L.hairStyle='careca';L.hair=0xeeeeee;L.beard=null;const p=makePerson(L);p.group.position.set(R.ox+x,0.45,R.oz+z);p.group.rotation.y=face;
  p.armL.rotation.z=-0.25;p.armR.rotation.z=0.25;R.g.add(p.group);R.box(0.9,0.3,0.9,M(0xffffff),x,0.3,z,true);}
function sofa(R,x,z,face,col){const c=M(col||0x8e2b2b),fx=-Math.sin(face),fz=-Math.cos(face),along=Math.abs(fz)>0.5;
  R.box(along?3:1,0.45,along?1:3,c,x,0.45,z,true);R.box(along?3:0.25,0.8,along?0.25:3,c,x-fx*0.45,0.85,z-fz*0.45);R.box(along?0.25:1,0.65,along?1:0.25,c,x+(along?1.4:0),0.6,z+(along?0:1.4));R.box(along?0.25:1,0.65,along?1:0.25,c,x-(along?1.4:0),0.6,z-(along?0:1.4));}
function plant(R,x,z){R.box(0.5,0.5,0.5,M(0x8a4b2a,'trunk'),x,0.4,z,true);R.box(0.8,0.8,0.8,M(0xffffff,'leaves'),x,1.1,z);R.box(0.5,0.5,0.5,M(0xffffff,'leaves'),x,1.7,z);}
function buildInteriors(){
  // ---- loja de roupas ----
  {const R=makeRoom('clothes','BLOCO WEAR',-240,16,12,4.6,'f_wood','w_paper2');
    for(const x of[-5,0,5]){R.box(0.1,1.7,0.1,MAT.post,x-1.6,0.95,0);R.box(0.1,1.7,0.1,MAT.post,x+1.6,0.95,0);R.box(3.4,0.08,0.08,M(0xcccccc),x,1.75,0,true);
      for(let i=-1.4;i<=1.4;i+=0.45)R.box(0.5,0.8,0.08,clothMat(mpick(Object.keys(PATTERNS)),mpick(SHIRTS),true),x+i,1.25,0);}
    mannequin(R,-5,-4.6,Math.PI);mannequin(R,0,-4.6,Math.PI);mannequin(R,5,-4.6,Math.PI);
    R.plane(1.4,2.3,M(0xcfe8ff,'paint',{emissive:0x334455}),-7.79,1.5,-1,Math.PI/2);R.plane(1.4,2.3,M(0xcfe8ff,'paint',{emissive:0x334455}),-7.79,1.5,2.2,Math.PI/2);
    R.box(1,1.1,3.4,M(0xf4f4f4),5.9,0.65,2.4,true);R.box(1.1,0.08,3.5,M(0xffffff,'f_wood'),5.9,1.24,2.4);R.box(0.4,0.3,0.3,M(0x222222),5.9,1.42,1.6);
    R.box(1.6,2.6,0.08,M(0xc0392b),-6.6,1.45,-3.2);R.box(0.08,2.6,1.6,M(0xc0392b),-5.8,1.45,-4);
    plant(R,7,-5);plant(R,-7,5);clerkAt(R,7,2.4,Math.PI/2,{skin:0xf1c9a5,shirt:0xe84393,pants:0x1e1e1e,shoes:0xffffff,hair:0x111111,hairStyle:'longo',hat:null,beard:null,shirtPat:'bloco'});
    R.spot(4.9,2.4,1.5,'E — Comprar roupas (balcão)',()=>openShop('clothes'));}
  // ---- barbearia ----
  {const R=makeRoom('barber','BARBEARIA NAVALHA',-180,12,10,4.2,'f_tiles','w_white');
    for(const x of[-3,0,3]){R.plane(1.6,1.4,M(0xd8ecff,'paint',{emissive:0x334455}),x,1.8,-4.79,0);
      R.box(0.4,0.5,0.4,M(0x333333),x,0.4,-3,true);R.box(0.85,0.25,0.85,M(0xb3001b),x,0.78,-3);R.box(0.85,0.95,0.15,M(0xb3001b),x,1.25,-2.6);R.box(0.12,0.3,0.7,M(0x222222),x-0.45,1,-3);R.box(0.12,0.3,0.7,M(0x222222),x+0.45,1,-3);}
    R.box(9.5,0.1,0.5,M(0xffffff,'f_wood'),0,1.0,-4.55,true);for(let i=0;i<10;i++)R.box(0.12,0.3,0.12,M(mpick([0x2e86de,0x27ae60,0xe84393,0xf1c40f])),-4.4+i*0.95,1.2,-4.55);
    for(let i=0;i<6;i++)R.box(0.25,0.4,0.25,M(i%2?0xd01010:0xffffff),-5.4,0.5+i*0.4,3.6);
    R.box(0.8,0.45,4,M(0x6b4423,'trunk'),5.4,0.45,1,true);R.box(0.3,0.04,0.4,M(0xf1c40f),5.4,0.7,0.2);R.box(0.3,0.04,0.4,M(0x2980b9),5.4,0.7,1.6);
    clerkAt(R,1.4,-2.2,Math.PI,{skin:0x8d5a3b,shirt:0xffffff,pants:0x2c3e50,shoes:0x262626,hair:0x111111,hairStyle:'moicano',hat:null,beard:'cheia',shirtPat:'listras'});
    R.spot(0,-1.9,1.3,'E — Sentar na cadeira do barbeiro',()=>openShop('barber'));plant(R,-5.2,-4.2);}
  // ---- arsenal ----
  {const R=makeRoom('guns','ARSENAL',-120,14,10,4.4,'f_concrete','w_brick');
    R.plane(11,2.6,M(0x2a2a2e),0,2.3,-4.79,0);
    [1,2,3,4,5,6].forEach((wi,k)=>{const m=makeWeaponModel(wi);m.scale.setScalar(1.7);m.rotation.z=Math.PI/2;m.position.set(R.ox-4.6+k*1.85,1.7+(k%2)*1.1,R.oz-4.7);applySkin(m,k===0?0:8+(k%8));R.g.add(m);});
    R.box(8,1.0,1,M(0x9cc4dc,'paint',{emissive:0x10202a}),0,0.6,-1.6,true);R.box(8.1,0.06,1.1,M(0x333333),0,1.12,-1.6);
    for(let i=0;i<6;i++)R.box(0.35,0.2,0.25,M(mpick([0x3a3a3a,0x6b5a2a,0x445533])),-3+i*1.2,0.85,-1.6);
    R.plane(1.4,1.4,M(0xffffff,'target'),-6.79,2,1,Math.PI/2);R.plane(1.4,1.4,M(0xffffff,'target'),6.79,2,-1,-Math.PI/2);
    for(let i=0;i<4;i++)R.box(1,0.6,0.7,M(0x6b5a2a,'trunk'),5.6,0.45+i%2*0.6,2.6-Math.floor(i/2)*0.8,i<2);
    clerkAt(R,0,-3.2,Math.PI,{skin:0xd9a77c,shirt:0x34495e,pants:0x555555,shoes:0x262626,hair:0x777777,hairStyle:'careca',hat:'bone',hatColor:0x2c3e50,beard:'cheia',shirtPat:'camuflado'});
    R.spot(0,-0.4,1.5,'E — Falar com o vendedor de armas',()=>openShop('guns'));}
  // ---- casa do Léo ----
  {const R=makeRoom('house','APÊ DO LUCAS',-60,16,12,4.4,'f_wood','w_paper');
    R.box(5,0.03,3.6,M(0xffffff,'f_carpet'),-3,0.17,-1.5);
    R.box(2.6,0.6,0.6,M(0x3a2414,'trunk'),-3,0.45,-5.4,true);R.box(2.3,1.3,0.12,M(0x111111),-3,1.45,-5.5);R.plane(2.1,1.15,new THREE.MeshLambertMaterial({map:TEX.tvnews,emissive:0xffffff,emissiveMap:TEX.tvnews,emissiveIntensity:0.6}),-3,1.45,-5.43,0);
    sofa(R,-3,0.6,Math.PI,0x2e5a88);R.box(1.6,0.4,0.8,M(0x6b4423,'trunk'),-3,0.35,-1.6,true);
    R.box(2.2,0.45,3.2,M(0x6b4423,'trunk'),5.6,0.35,-3.6,true);R.box(2,0.25,3,M(0xf4f4f4),5.6,0.7,-3.6);R.box(2.05,0.12,2,M(0xc0392b),5.6,0.86,-3.1);R.box(1.4,0.2,0.5,M(0xffffff),5.6,0.92,-4.8);
    R.box(3.6,1,0.8,M(0xf4f4f4,'w_kitchen'),5.9,0.6,3.6,true);R.box(3.7,0.08,0.9,M(0x333333),5.9,1.12,3.6);R.box(1,2.1,0.9,M(0xe8e8e8),7.3,1.1,1.6,true);R.box(0.08,0.6,0.06,M(0x999999),6.75,1.4,1.6);
    R.box(0.5,2.4,2.6,M(0xffffff,'books'),-7.5,1.25,2.8,true);R.box(1.6,0.8,0.8,M(0x6b4423,'trunk'),1.6,0.5,-5.2,true);R.box(0.7,0.5,0.1,M(0x111111),1.6,1.2,-5.4);R.box(0.6,0.4,0.05,M(0x2a6aff,'paint',{emissive:0x2050c0}),1.6,1.2,-5.34);
    R.plane(1.5,1.1,new THREE.MeshLambertMaterial({map:ART[0]}),-7.79,2.4,-2,Math.PI/2);R.plane(1.2,0.9,new THREE.MeshLambertMaterial({map:ART[2]}),7.79,2.4,-0.5,-Math.PI/2);plant(R,-7,-5);
    R.spot(4,-3.6,1.4,'E — Cama (dormir / salvar / carro)',()=>openShop('house'));
    R.spot(6.3,1.6,1.2,'E — Abrir a geladeira',()=>{if(fridgeCD>0){showMsg('A geladeira está vazia… volte mais tarde');return;}fridgeCD=60;player.hp=Math.min(100,player.hp+35);showMsg('🥪 Lanche caseiro! +35 de vida');beep(660,0.1,'sine',0.1);});
    R.spot(-3,-3.2,1.2,'E — Ligar a TV',()=>{showMsg(mpick(['📺 Jornal: "Polícia procura o misterioso Vulto…"','📺 Previsão: chuva forte no fim de semana','📺 Comercial: Bloco Cola, o sabor quadrado!','📺 Novela: "Você não é meu pai, Roberto!"','📺 Futebol: Bloco City 3 x 1 Vila Pixel']));beep(400,0.08,'square',0.05);});
    R.spot(1.6,-4.2,1.1,'E — Computador (salvar jogo)',()=>saveGame());}
  // ---- mercadinho ----
  {const R=makeRoom('market','MERCADINHO 24H',0,16,12,4.4,'f_tiles','w_white');
    for(const z of[-2.8,0.4])R.box(7.5,1.8,0.9,M(0xffffff,'products'),-2.6,0.95,z,true);
    R.box(13,2.2,0.8,M(0xbfe9ff,'products',{emissive:0x335566,emissiveIntensity:0.7}),-1,1.25,-5.4,true);
    R.box(1,1.1,3.2,M(0xffffff),5.4,0.65,1.6,true);R.box(1.1,0.08,3.3,M(0x333333),5.4,1.24,1.6);R.box(0.5,0.35,0.45,M(0x222222),5.4,1.45,1.0);R.box(0.3,0.2,0.05,M(0x40ff70,'paint',{emissive:0x20a040}),5.4,1.6,0.8);
    for(let i=0;i<3;i++)R.box(0.5,0.5,0.5,M(mpick([0xd0302a,0x2980b9,0xf1c40f]),'paint'),-7,0.4,3+i*0.8,true);
    clerkAt(R,6.6,1.6,Math.PI/2,{skin:0xb98058,shirt:0x27ae60,pants:0x2c3e50,shoes:0x262626,hair:0x2b1d14,hairStyle:'curto',hat:'bone',hatColor:0x27ae60,beard:null,shirtPat:'liso'});
    R.spot(4.3,1.6,1.4,'E — Comprar no caixa',()=>openShop('market'));}
  // ---- mansão do Barão ----
  {const R=makeRoom('mansion','MANSÃO DO BARÃO',70,26,20,7,'f_marble','w_gold');
    R.box(3,0.03,15,M(0xffffff,'f_carpet'),0,0.17,0.5);
    for(let i=0;i<6;i++)R.box(7,0.5,1,M(0xf4f0e6,'stone'),0,0.25+i*0.5,-6.4-i*0.6,true);R.box(7,0.3,2.5,M(0xf4f0e6,'stone'),0,3.15,-9.6,true);
    for(const x of[-5,5])for(const z of[-4,1,6]){R.box(0.9,7,0.9,M(0xfaf8f2,'stone'),x,3.5,z,true);R.box(1.2,0.3,1.2,M(0xd4af37),x,0.15,z);R.box(1.2,0.3,1.2,M(0xd4af37),x,6.85,z);}
    R.box(2.6,0.3,2.6,M(0xd4af37,'paint',{emissive:0x806010}),0,6.2,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;R.box(0.25,0.4,0.25,M(0xfff4d0,'paint',{emissive:0xffd070,emissiveIntensity:1.2}),Math.cos(a)*1.3,5.8,Math.sin(a)*1.3,false,false);}
    ART.forEach((t,i)=>R.plane(2.4,1.8,new THREE.MeshLambertMaterial({map:t}),i<2?-12.79:12.79,3.2,-4+i%2*7,i<2?Math.PI/2:-Math.PI/2));
    sofa(R,-9.5,4,Math.PI/2,0x7a1020);sofa(R,9.5,4,-Math.PI/2,0x7a1020);
    R.box(1.2,1,1.2,M(0xd4af37),9.5,0.5,-1,true);R.box(0.6,1.4,0.6,M(0xd4af37,'paint',{emissive:0x4a3500}),9.5,1.7,-1);R.box(0.7,0.7,0.7,M(0xd4af37,'paint',{emissive:0x4a3500}),9.5,2.75,-1);
    R.box(3,0.9,1.4,M(0x5a3418,'trunk'),-9.5,0.6,-6.5,true);R.box(0.7,1.1,0.7,M(0x222222),-9.5,0.6,-5.3);R.box(0.6,3,2.6,M(0xffffff,'books'),-12.4,1.6,-6.5,true);
    R.box(1.1,1.3,1,M(0x3a3d42,'paint'),-12.2,0.8,-8.9,true);R.box(0.3,0.3,0.05,M(0xd4af37,'paint',{emissive:0x6a5000}),-12.2,0.9,-8.38);R.safe={x:R.ox-12.2,z:R.oz-8.0};
    plant(R,-11.5,8.5);plant(R,11.5,8.5);plant(R,-11.5,-2);}
  // ---- apartamento (Edifício Aurora) ----
  {const R=makeRoom('apart','APARTAMENTO 302',150,14,10,4,'f_wood','w_paper2');
    sofa(R,-3,1.2,Math.PI,0x5a5a5a);R.box(1.4,0.4,0.8,M(0x6b4423,'trunk'),-3,0.35,-1,true);
    R.box(2.4,0.6,0.6,M(0x3a2414,'trunk'),-3,0.45,-4.4,true);R.box(2,1.1,0.1,M(0x111111),-3,1.35,-4.5);
    R.box(2.4,0.8,1.4,M(0x6b4423,'trunk'),3.5,0.55,-1.5,true);for(let i=0;i<5;i++)R.box(0.4,0.12,0.2,M(0x3fbf3f),2.8+i*0.3,1.0,-1.5);
    R.box(3,1,0.8,M(0xf4f4f4,'w_kitchen'),4.8,0.6,-4.4,true);for(let i=0;i<5;i++)R.box(0.5,0.4,0.5,M(0x8a6a3a,'trunk'),-5.6+(i%3)*0.6,0.35+Math.floor(i/3)*0.45,3.4,i<3);
    R.plane(1.2,0.9,new THREE.MeshLambertMaterial({map:ART[1]}),-6.79,2.2,-1,Math.PI/2);R.envelope={x:R.ox+3.5,z:R.oz-1.5};}
}
// ---------- entrar / sair ----------
function fadeThen(fn){if(uiMode)return;uiMode='fade';const f=$('fade');f.style.opacity=1;player.vel.set(0,0,0);beep(300,0.1,'triangle',0.06);
  setTimeout(()=>{fn();camInit=false;setTimeout(()=>{f.style.opacity=0;uiMode=null;},120);},420);}
function enterInterior(id,fx,fz,face){const R=INTERIORS[id];if(!R||player.car)return;
  // A porta continua sendo a referência externa para a câmera, NPCs e missões.
  const exitPoint=DOORS.find(d=>d.exitPoint&&d.map===curMap&&d.id===id&&d.x===fx&&d.z===fz)?.exitPoint;
  fadeThen(()=>{indoor=id;indoorReturn={x:fx,z:fz,face,exitPoint};R.g.visible=true;player.pos.set(R.spawn.x,0.15,R.spawn.z);player.group.rotation.set(0,0,0);camYaw=0;camPitch=0.22;
    if(id==='marta_house')carregarDetalhesMarta(R);
    if(R.clerk)setTimeout(()=>say(R.clerk,mpick(['Bem-vindo!','Olá! Fique à vontade.','Boa tarde!','Pode entrar!']),2.6),500);onEnterInterior(id);});}
function exitInterior(){if(!indoor)return;const R=INTERIORS[indoor],r=indoorReturn;
  fadeThen(()=>{R.g.visible=false;indoor=null;const p=r.exitPoint||r;
    player.pos.set(p.x,r.exitPoint?groundY(p.x,p.z):0.15,p.z);
    player.group.rotation.set(0,r.face,0);camYaw=r.face;camPitch=0.18;});}
function leaveInteriorNow(){if(!indoor)return;INTERIORS[indoor].g.visible=false;indoor=null;}
function worldFocus(){return indoor&&indoorReturn?{x:indoorReturn.x,y:0.15,z:indoorReturn.z}:focusPos();}
function interiorInteraction(){const R=INTERIORS[indoor];if(!R)return null;const p=player.pos;
  if(Math.hypot(p.x-R.exit.x,p.z-R.exit.z)<1.5)return{label:'E — Sair',fn:exitInterior};
  for(const s of R.spots)if(Math.hypot(p.x-s.x,p.z-s.z)<s.r)return{label:s.label,fn:s.fn};return null;}
// permite que as missões reajam ao entrar num ambiente
function onEnterInterior(id){if(mission&&mission.def.onEnter)mission.def.onEnter(mission,id);}
function updateInteriors(dt){if(fridgeCD>0)fridgeCD-=dt;}
