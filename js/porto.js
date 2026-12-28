'use strict';
// ===================== PORTO DOURADO COM CARA DE BRASIL + PRÉDIOS DA HISTÓRIA =====================
TEX.container=noiseTex(16,[200,200,200],0.08,(g,n)=>{g.fillStyle='rgba(0,0,0,.25)';for(let x=0;x<n;x+=2)g.fillRect(x,0,1,n);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,n,1);g.fillRect(0,n-1,n,1);});
TEX.skyline=canvasTex(64,32,(g)=>{const gr=g.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#203060');gr.addColorStop(1,'#f0a060');g.fillStyle=gr;g.fillRect(0,0,64,32);
  for(let x=0;x<64;x+=3){const h=6+Math.random()*20;g.fillStyle='#1a1e2a';g.fillRect(x,32-h,3,h);g.fillStyle='#ffd27a';for(let i=0;i<h;i+=3)if(Math.random()<.4)g.fillRect(x+1,32-h+i,1,1);}});
// propagandas satíricas brasileiras
ADS.length=0;[adTex('GRUPO FERRAZ','Construindo o amanhã','#1a2a4a','#d4af37'),adTex('PREFEITO VASCONCELOS','Trabalho e futuro!','#2e7a3a','#ffe600'),
  adTex('RÁDIO ESPERANÇA FM','98,7 — a voz do povo','#d0222a','#fff'),adTex('PLANTÃO 190','Todo dia às 18h','#111','#ff3030'),
  adTex('PASTEL DA FEIRA','Caldo de cana grátis*','#f2c230','#5a1a00'),adTex('BLOCO COLA','O sabor quadrado!','#c0392b','#fff')].forEach(t=>ADS.push(t));
adMats.length=0;ADS.forEach(t=>adMats.push(new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.25})));
// rodoviária (quarteirão inteiro)
function addRodoviaria(sp,cx,cz){const g=portoGroup;addSurface(worldBox(32,0.1,32,2),MAT.stone,cx,0.2,cz,false,true,g);
  comAncoraPorto(cx,cz,()=>{
  inst(M(0xf4f4f4),cx,6.2,cz-4,30,0.4,16);inst(M(0x1a5fd0),cx,5.9,cz-4,30.2,0.2,16.2);
  for(const x of[-13,-4.5,4.5,13])for(const z of[-11,3]){inst(M(0xd8d8d8),cx+x,3,cz+z,0.6,6,0.6);colliders.push(aabb(cx+x,cz+z,0.35));}
  for(const [x,c] of[[-8,0x2e86de],[0,0xd62828],[8,0x27ae60]]){const bz=cz+9;inst(M(c),cx+x,1.6,bz,2.6,2.6,11);inst(M(0x2a3a4c),cx+x,2.1,bz,2.65,0.9,10);inst(M(0xf4f4f4),cx+x,3,bz,2.6,0.2,11);
    for(const dz of[-3.8,3.8])inst(M(0x1a1a1a),cx+x,0.45,bz+dz,2.7,0.9,0.9);colliders.push({minX:cx+x-1.3,maxX:cx+x+1.3,minZ:bz-5.5,maxZ:bz+5.5});}
  for(const x of[-10,-3,3,10])bench(cx+x,cz-8,false,0);
  signPlane(g,'RODOVIÁRIA DE PORTO DOURADO',18,1.6,cx,7.4,cz-12.1,Math.PI,'#1a5fd0','#fff');
  TRAVEL.push({map:'porto',x:cx,z:cz-17.6,r:2.6,car:false});MAPS.porto.arriveFoot={x:cx,z:cz-16,face:0};MAPS.porto.rodov={x:cx,z:cz-16.4};
  shopRects.push([cx-16,cz-16,32,32,0x1a5fd0,'rodoviaria']);});}
function buildPortoBrasil(){const g=portoGroup;
  // cais com contêineres e guindaste (Distrito Industrial)
  const cc=[0xd62828,0x2e86de,0x27ae60,0xf39c12,0x8e44ad,0x16a085];
  for(let i=0;i<10;i++){const x=152+(i%2)*6.5,z=-118-Math.floor(i/2)*6.2,h=1+Math.floor(rnd()*3);
    for(let k=0;k<h;k++)inst(M(cc[(i+k)%6],'container'),x,1.4+k*2.6,z,6,2.6,2.6);colliders.push({minX:x-3,maxX:x+3,minZ:z-1.3,maxZ:z+1.3});}
  const yl=M(0xf2c230);for(const dx of[-2,2])for(const dz of[-2,2])inst(yl,165+dx,12,-140+dz,0.6,24,0.6);inst(yl,165,24.5,-140,5,1,5);inst(yl,178,25.5,-140,30,1.2,1.4);inst(yl,154,25.5,-140,8,1.2,1.4);
  inst(M(0x333333),186,18,-140,0.1,14,0.1);inst(M(0x444444),186,11,-140,2,1,2);colliders.push(aabb(165,-140,2.5));signPlane(g,'CAIS DO PORTO',8,1,165,5,-137.6,0,'#333','#f2c230');
  MAPS.porto.cais={x:158,z:-126};
  // quiosque de praia (lanchonete do porto)
  inst(M(0x8a6a3a,'trunk'),158,1.1,40,3,1.1,1.6);for(const dx of[-1.6,1.6])for(const dz of[-1.2,1.2])inst(M(0x6b4423,'trunk'),158+dx,1.6,40+dz,0.15,3.2,0.15);
  inst(M(0xc8a060,'leaves'),158,3.3,40,4.4,0.3,3.4);inst(M(0xb08a50,'leaves'),158,3.6,40,3,0.3,2.2);signPlane(g,'QUIOSQUE DO PORTO',3,0.5,158,2.6,41.75,0,'#16a085','#fff');
  for(const dx of[-1,0,1]){inst(M(0xd62828),158+dx,0.45,42.2,0.4,0.9,0.4);}colliders.push(aabb(158,40,1.6));MAPS.porto.quiosque={x:158,z:43.4};
  // orelhões e bancas de jornal
  const orelhoes=[[-18.6,-36],[37.4,18.6],[93.4,-74.6],[-74.6,37.4],[18.6,-93.4],[130.6,-18.6],[-130.6,74.6]];
  for(const [x,z] of orelhoes){inst(MAT.post,x,1.1,z,0.12,2.2,0.12);inst(M(0xf39c12),x,2.1,z,0.9,0.9,0.7);inst(M(0x1a5fd0),x,1.7,z+0.2,0.25,0.35,0.12);colliders.push(aabb(x,z,0.3));}
  // A banca fica no meio da quadra, perto da guia: na esquina ela tapava a chegada da faixa de pedestres.
  for(const [cx,z] of[[-56,-18.6],[56,37.4],[-112,-74.6]]){const x=cx+([-9,9,-3,3].find(t=>!ruaReserva(cx+t,z,1.5)&&!colliders.some(b=>cx+t+1.6>b.minX&&cx+t-1.6<b.maxX&&z+1.2>b.minZ&&z-1.2<b.maxZ)&&!props.some(q=>Math.hypot(q.home.x-cx-t,q.home.z-z)<1.9))??-9);
    inst(M(0x2e7a3a),x,1.3,z,2.2,2.6,1.4);inst(M(0x1e5a2a),x,2.7,z,2.6,0.2,1.8);
    for(let i=0;i<5;i++)inst(M(pick([0xe74c3c,0xf1c40f,0x3498db,0xffffff])),x-0.8+i*0.4,1.3,z+0.71,0.3,0.4,0.02,false);colliders.push(aabb(x,z,1.2));}
  flushInst(g);}
