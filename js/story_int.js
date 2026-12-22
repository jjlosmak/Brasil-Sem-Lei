'use strict';
// ===================== INTERIORES DA HISTÓRIA =====================
function buildStoryInteriors(){
  // casa da Dona Marta (Vila Aurora): cozinha com a mesa das contas
  {const {larguraUtil,profundidadeUtil,peDireito}=MARTA_CASA_MEDIDAS;
    const R=makeRoom('marta_house','CASA DA DONA MARTA',230,larguraUtil,profundidadeUtil,peDireito,'f_tiles','w_paper');
    R.box(2,0.08,1.2,M(0x8a5a32,'trunk'),1.5,0.85,-2,true);R.box(0.08,0.8,0.08,M(0x6b4423),0.6,0.45,-2.5);R.box(0.08,0.8,0.08,M(0x6b4423),2.4,0.45,-1.5);
    for(const [x,z] of[[0.3,-2],[2.7,-2],[1.5,-3.1],[1.5,-0.9]])R.box(0.5,0.5,0.5,M(0x6b4423,'trunk'),x,0.3,z,true);
    for(let i=0;i<4;i++){const tex=canvasTex(128,160,g=>{g.fillStyle='#f5f0df';g.fillRect(0,0,128,160);g.fillStyle='#283949';g.font='bold 15px Arial';g.fillText(['ENERGIA','ÁGUA','COBRANÇA','FARMÁCIA'][i],7,22);g.fillStyle='#555';for(let y=38;y<100;y+=12)g.fillRect(8,y,105,2);g.fillStyle=i===0||i===2?'#aa2929':'#333';g.font='bold 14px Arial';g.fillText(i===0||i===2?'VENCIDO':'TOTAL',8,119);for(let x=9;x<115;x+=4)g.fillRect(x,130,2,18);});const paper=R.box(0.3,0.02,0.4,M(0xffffff),1.0+i*0.35,0.9,-2+(i%2)*0.2);const tile=new THREE.Mesh(new THREE.PlaneGeometry(0.29,0.39),new THREE.MeshLambertMaterial({map:tex}));tile.rotation.x=-Math.PI/2;tile.position.set(R.ox+1.0+i*0.35,0.912,R.oz-2+(i%2)*0.2);scene.add(tile);}
    R.box(3,1,0.7,M(0xf4f4f4,'w_kitchen'),4.8,0.55,-4.9,true).name='Marta: gabinete da pia';R.box(0.9,2,0.8,M(0xe8e8e8),6.4,1,-4.9,true).name='Marta: geladeira';R.box(0.8,0.9,0.7,M(0x333333),3,0.5,-4.9,true).name='Marta: fogão';
    sofa(R,-3.5,1.6,Math.PI,0x7a4a2a);R.box(1.8,0.9,0.4,M(0x3a2414,'trunk'),-3.5,0.5,-1.6,true);R.box(1.4,0.8,0.1,M(0x111111),-3.5,1.35,-1.6);
    R.box(1.6,0.75,0.8,M(0xffffff,'f_wood'),-5.8,0.4,-4.2,true);R.box(0.5,0.4,0.3,M(0xffffff,'books'),-5.6,1,-4.4);
    R.plane(0.8,1,new THREE.MeshLambertMaterial({map:ART[0]}),-6.79,1.8,-1,Math.PI/2);plant(R,5.6,4.9);
    R.box(2,0.5,2.6,M(0x6b4423,'trunk'),5.4,0.35,2.6,true);R.box(1.8,0.25,2.4,M(0xf4f4f4),5.4,0.7,2.6);
    R.spot(5.4,0.85,1.2,'E — Cama (dormir / salvar)',()=>openShop('house'));martaHouseInterior(R);}
  // casa do Samuel (São Bento): rústica, com a caixa de lembranças
  {const R=makeRoom('samuel_house','CASA DO SAMUEL',290,11,9,3.4,'f_wood','w_brick');
    R.box(1.8,0.08,1,M(0x6b4423,'trunk'),0,0.85,-1.5,true);R.box(0.08,0.8,0.08,M(0x5a3418),-0.8,0.45,-1.5);R.box(0.08,0.8,0.08,M(0x5a3418),0.8,0.45,-1.5);
    R.box(0.6,0.35,0.45,M(0x5a3418,'trunk'),0,1.07,-1.5);R.box(3.5,0.08,0.08,M(0xd62828),-3,1.4,1.5);R.box(3.2,0.3,0.9,M(0xd62828),-3,1.0,1.5);
    R.box(0.5,2.2,2,M(0xffffff,'books'),-5.1,1.2,-2,true);R.box(1.2,0.5,1.2,M(0x5a3418,'trunk'),4,0.35,-3,true);R.box(0.4,0.5,0.4,M(0x6b8a9a),4,0.85,-3);
    R.plane(0.9,0.7,new THREE.MeshLambertMaterial({map:ART[3]}),5.29,1.8,0,-Math.PI/2);}
  // escritório do Grupo Ferraz (último andar)
  {const R=makeRoom('ferraz','GRUPO FERRAZ — PRESIDÊNCIA',360,22,16,4.6,'f_marble','w_panel');
    R.plane(18,3.6,new THREE.MeshLambertMaterial({map:TEX.skyline,emissive:0xffffff,emissiveMap:TEX.skyline,emissiveIntensity:0.7}),0,2.2,-7.79,0);
    R.box(4.4,0.9,1.8,M(0x3a2414,'trunk'),0,0.6,-4.5,true);R.box(1,1.4,1,M(0x1a1a1a),0,0.8,-5.8);R.box(0.7,0.04,0.5,M(0xffffff),0.6,1.07,-4.4);
    R.box(2,0.4,1.2,M(0x3a2414,'trunk'),-6,0.35,1,true);R.box(0.15,0.12,0.15,M(0xffffff),-6.3,0.6,1);R.box(0.15,0.12,0.15,M(0xffffff),-5.7,0.6,1);
    sofa(R,-6,3,Math.PI,0x2a1a10);for(const x of[-8,-4])R.box(1,0.9,1,M(0x2a1a10),x,0.5,1,true);
    R.box(3,2,0.7,M(0x3a2414,'trunk'),8,1,-6.8,true);for(let i=0;i<6;i++)R.box(0.15,0.35,0.15,M(pick([0xd4af37,0x7a1020,0x2a6a3a])),7+i*0.4,1.6,-6.5);
    R.box(1.2,1,1.2,M(0xd4af37),9.5,0.5,4,true);plant(R,-10,-6.5);plant(R,10,6.5);R.box(4,0.03,2.6,M(0xffffff,'f_carpet'),-6,0.17,1);}
  // delegacia
  {const R=makeRoom('police','DELEGACIA DE POLÍCIA',440,18,13,4,'f_concrete','w_white');
    for(const x of[-5,0])R.box(2,0.85,1,M(0x6b6b70),x,0.5,-1,true);R.box(0.6,0.4,0.05,M(0x2a6aff,'paint',{emissive:0x2050c0}),0,1.15,-1.2);
    for(let i=0;i<4;i++)R.box(0.8,1.8,0.6,M(0x5a6070),-8+i*0.9,0.95,-6,true);
    R.box(5,3.6,0.1,M(0x333333),5.5,1.8,-3);for(let x=3.2;x<8;x+=0.4)R.box(0.06,3.6,0.06,M(0x777777),x,1.8,-3.05);R.box(0.08,3.6,3,M(0x777777),3,1.8,-4.5,true);
    colliders.push({minX:R.ox+3,maxX:R.ox+8.5,minZ:R.oz-3.1,maxZ:R.oz-2.9});R.box(1.6,0.5,0.8,M(0x5a5a5a),6,0.3,-5.5);
    R.plane(1.2,0.9,new THREE.MeshLambertMaterial({map:textTex('PROCURADOS',128,96,'#f4f0e6','#c0392b')}),-8.99,2,1,Math.PI/2);R.safe={x:R.ox-6.5,z:R.oz-5.4};}
  // casa noturna Noite Dourada
  {const R=makeRoom('club','NOITE DOURADA',520,22,18,5,'f_tiles','w_panel');
    const neon=[0xff2bd6,0x00e5ff,0xffe600,0x39ff14];for(let x=-4;x<=4;x+=2)for(let z=-4;z<=2;z+=2)R.box(1.9,0.04,1.9,M(neon[(x+z+20)%4],'paint',{emissive:neon[(x+z+20)%4],emissiveIntensity:0.9}),x,0.17,z,false,false);
    R.box(4,1.2,1.4,M(0x111111),0,0.6,-7.4,true);R.box(1,0.3,0.6,M(0x333333),0,1.35,-7.4);for(const x of[-1.6,1.6])R.box(0.8,1.2,0.8,M(0x1a1a1a),x,1.8,-7.6);
    R.box(8,1.1,1,M(0x2a1a10,'trunk'),-6.5,0.6,5.5,true);for(let i=0;i<8;i++)R.box(0.12,0.35,0.12,M(pick([0x39ff14,0xff2bd6,0xffe600])),-9.5+i*0.85,1.35,5.7);
    sofa(R,8,-2,-Math.PI/2,0x6a1b9a);sofa(R,8,3,-Math.PI/2,0x6a1b9a);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;R.box(0.3,0.3,0.3,M(neon[i%4],'paint',{emissive:neon[i%4],emissiveIntensity:1.4}),Math.cos(a)*3,4.6,-1+Math.sin(a)*3,false,false);}
    R.spot(-6.5,4.4,1.3,'E — Pedir uma bebida no bar ($10)',()=>{if(pay(10)){showMsg('🍹 Um drinque da casa. A noite está só começando.');}});}
  // cobertura do Lucas (Edifício Mirante)
  {const R=makeRoom('penthouse','COBERTURA — EDIFÍCIO MIRANTE',600,20,15,4.4,'f_marble','w_white');
    R.plane(18,3.4,new THREE.MeshLambertMaterial({map:TEX.skyline,emissive:0xffffff,emissiveMap:TEX.skyline,emissiveIntensity:0.7}),0,2.1,-7.29,0);
    sofa(R,-3,0,Math.PI,0x2a2a30);R.box(1.6,0.4,0.9,M(0x111111),-3,0.35,-1.8,true);R.box(4,1.1,0.8,M(0x1a1a1a),6,0.6,4.5,true);
    R.box(2.4,0.5,3,M(0x2a2a30),6,0.35,-4.5,true);R.box(2.2,0.25,2.8,M(0xf4f4f4),6,0.7,-4.5);plant(R,-8.5,-6);plant(R,8.5,6);
    R.spot(6,-2.6,1.3,'E — Cama (dormir / salvar)',()=>openShop('house'));}
}

// portas controladas pela história (o motor de história substitui storyDoorCheck)
function storyDoorOpen(t){return typeof storyDoorCheck==='function'?storyDoorCheck(t):false;}
