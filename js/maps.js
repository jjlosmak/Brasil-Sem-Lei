'use strict';
// ===================== MAPAS: regiões, Vila Aurora, São Bento do Sertão, viagens =====================
// Porto Dourado fica no centro (0,0). Vila Aurora em z=+6000 e São Bento do Sertão em z=-6000:
// longe o bastante para uma cidade nunca aparecer na outra. Viaja-se pela rodoviária (a pé) ou pela rodovia (de carro).
const VZ=6000,SZ=-6000;
const MAPS={porto:{name:'Porto Dourado',oz:0},vila:{name:'Vila Aurora',oz:VZ},sertao:{name:'São Bento do Sertão',oz:SZ}};
let curMap='porto';
const portoGroup=new THREE.Group();scene.add(portoGroup);
const mapGroups={vila:new THREE.Group(),sertao:new THREE.Group()};scene.add(mapGroups.vila);scene.add(mapGroups.sertao);mapGroups.vila.visible=mapGroups.sertao.visible=false;
const DOORS=[],TRAVEL=[],vilaRects=[],sertRects=[],mapLines={vila:[],sertao:[]};
// Saídas do jogador (sem registrar estas extensões no grafo de tráfego).
// Os pontos de cruzamento ficam DEPOIS das junções Campo/Baixada e Cruzeiro.
const VILA_ROAD_CONNECTIONS=[
  {map:'porto',dir:1,edge:164,menuX:146,menuZ:VZ+22.2,minZ:VZ+21.5,maxZ:VZ+24.5},
  {map:'sertao',dir:-1,edge:-198,menuX:-172,menuZ:VZ+17.8,minZ:VZ+15.5,maxZ:VZ+18.5}
];

function regionOf(x,z){return z>4000?'vila':z<-4000?'sertao':x>2500?'int':'porto';}
// morro da Vila Aurora: terraços de 2 m a cada 10 m, com escadaria no meio (|x|<3)
function vilaHeight(x,z){const lz=z-VZ;if(lz>=-40||Math.abs(x)>120)return 0;if(Math.abs(x)<3)return clamp((-40-lz)*0.2,0,12);return Math.min(6,Math.floor((-40-lz)/10)+1)*2;}
const BOUNDS={vila:{minX:-204,maxX:170,minZ:VZ-104,maxZ:VZ+104},sertao:{minX:-148,maxX:148,minZ:SZ-98,maxZ:SZ+78}};
function boundFor(x,z){const r=regionOf(x,z);return r==='porto'?BOUND:BOUNDS[r]||null;}

// ---------- texturas brasileiras ----------
TEX.calcadao=canvasTex(32,32,(g)=>{g.fillStyle='#f2f0ea';g.fillRect(0,0,32,32);g.fillStyle='#1e1e22';
  for(let x=0;x<32;x++){const y=Math.round(8+Math.sin(x/32*Math.PI*2)*5);g.fillRect(x,y,1,6);g.fillRect(x,(y+16)%32,1,6);}});
TEX.chaoVila=noiseTex(16,[128,124,118],0.2,(g,n)=>{g.fillStyle='rgba(60,55,50,.35)';for(let i=0;i<5;i++){let x=Math.random()*n|0,y=Math.random()*n|0;for(let k=0;k<5;k++){g.fillRect(x,y,1,1);x+=Math.random()<.5?1:0;y++;}}});
TEX.terra=noiseTex(16,[176,98,58],0.18);TEX.terra2=noiseTex(16,[150,86,52],0.15,(g,n)=>{g.fillStyle='rgba(90,50,30,.35)';for(let y=0;y<n;y+=5)g.fillRect(0,y,n,1);});
TEX.campo=noiseTex(16,[168,120,72],0.2,(g,n)=>{for(let i=0;i<8;i++)px(g,Math.random()*n|0,Math.random()*n|0,[90,130,60],0.3);});
TEX.morro=noiseTex(16,[150,140,128],0.2,(g,n)=>{g.fillStyle='rgba(70,110,50,.35)';for(let i=0;i<10;i++)g.fillRect(Math.random()*n|0,n-1-(Math.random()*4|0),1,2);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,0,n,1);});
TEX.telha=noiseTex(16,[176,82,52],0.12,(g,n)=>{g.fillStyle='rgba(90,30,15,.45)';for(let y=0;y<n;y+=3)g.fillRect(0,y,n,1);for(let x=0;x<n;x+=4)g.fillRect(x,0,1,n);});
TEX.adobe=noiseTex(16,[176,128,86],0.15,(g,n)=>{g.fillStyle='rgba(110,70,40,.4)';for(let i=0;i<6;i++)g.fillRect(Math.random()*n|0,Math.random()*n|0,3,1);});
TEX.secoGrama=noiseTex(16,[176,160,90],0.25);
function favMat(rgb,brick){const c=makeCanvas(16,12),g=c.getContext('2d');noiseRect(g,0,0,16,12,rgb,brick?0.18:0.08);
  if(brick){g.fillStyle='rgba(90,40,20,.45)';for(let y=0;y<12;y+=3){g.fillRect(0,y,16,1);for(let x=(y%6?0:4);x<16;x+=8)g.fillRect(x,y,1,3);}}
  noiseRect(g,5,3,6,5,[40,55,75],0.15);g.fillStyle='#e8e8e8';for(let x=5;x<12;x+=2)g.fillRect(x,3,1,5);g.fillRect(5,3,6,1);g.fillRect(5,7,6,1);
  g.fillStyle='rgba(0,0,0,.13)';g.fillRect(0,10,16,2);return new THREE.MeshLambertMaterial({map:toTex(c)});}
const FAV_COLS=[[236,120,150],[250,210,90],[120,190,230],[140,210,140],[245,160,80],[240,240,235],[200,150,220],[225,90,80]];
const FAVMATS=FAV_COLS.map(c=>favMat(c,false)).concat([favMat([200,105,70],true),favMat([190,95,60],true)]);
// Recuperação AR0/AR1b: só a família colonial compartilhada, sem modificar FAVMATS nem a arte nova de Vila.
function rebocoColonial(ctx,rgb,estado,seed,livre=()=>true){
  let n=seed>>>0;
  const next=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)>>>16);
  const tinta=(delta,alpha)=>'rgba('+rgb.map((v,i)=>Math.max(0,Math.min(255,v+delta[i]))).join(',')+','+alpha+')';
  const ponto=(cor,x,y,w,h)=>{if(livre(x,y,w,h)){ctx.fillStyle=cor;ctx.fillRect(x,y,w,h);}};
  const antiga=estado==='antiga', repintada=estado==='repintada';
  for(let i=0;i<(antiga?210:110);i++){
    const x=next()%61,y=next()%62,w=1+next()%3;
    ponto(i%2?tinta([25,23,16],.34):tinta([-22,-23,-27],.33),x,y,w,1);
  }
  if(antiga){
    for(let i=0;i<42;i++){
      const x=next()%60,y=45+next()%16;
      ponto(tinta([-31,-24,-18],.38),x,y,2+next()%3,1+next()%2);
    }
    for(let i=0;i<5;i++){
      const x=next()%61;
      ponto(tinta([20,14,4],.36),x,8,1,5+next()%12);
    }
  }
  if(repintada){
    // Marca de rolo: a cor de outra lata cobre as marcas; só a emenda fica aparente.
    for(let y=21;y<38;y++){
      const x=1+(y%7===0?1:0),w=12+(y%5===0?1:0)-x;
      ponto(tinta([-16,-28,-34],.67),x,y,w,1);
    }
    for(let i=0;i<22;i++){
      ponto(tinta([12,-10,-14],.48),2+next()%8,22+next()%15,2,1);
    }
  }
}
const ESTADOS_TINTA_COLONIAL=['recente','antiga','repintada'];
function tracosRebocoColonial(g,pontos){
  for(const [x,y] of pontos){
    g.fillStyle='rgba(255,242,210,.35)';g.fillRect(x,y,3,1);
    g.fillStyle='rgba(114,64,42,.20)';g.fillRect(x+1,y+1,2,1);
  }
}
function texturaFachadaColonial(canvas){
  const tex=toTex(canvas);tex.minFilter=THREE.NearestMipmapLinearFilter;tex.anisotropy=1;return tex;
}
function colonialMat(rgb,idx){
  // Reusar a granulação e a sequência aleatória da base, sem mudar a geração da cidade.
  const grain=makeCanvas(16,12),src=grain.getContext('2d');
  noiseRect(src,0,0,16,12,rgb,.06);
  const c=makeCanvas(64,64),g=c.getContext('2d');
  const R=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  g.imageSmoothingEnabled=false;
  g.drawImage(grain,0,0,64,64);
  noiseRect(src,5,3,6,7,[40,90,160],.12); // preserva os sorteios do vidro anterior
  rebocoColonial(g,rgb,ESTADOS_TINTA_COLONIAL[idx%3],84+idx);
  // Reboco pintado em camada, barra de pedra e peças de madeira desenhadas em pixels inteiros.
  R('rgba(110,74,53,.14)',0,50,64,14);
  R('#dacbb1',0,51,64,2);R('#ac9884',0,54,64,10);
  R('#8b796b',0,57,64,1);R('#8b796b',0,62,64,1);
  for(const x of [0,16,32,48]){R('#8b796b',x,54,1,4);R('#8b796b',x+8,58,1,4);}
  R('#e9d8be',0,5,64,2);R('rgba(87,49,34,.22)',0,7,64,2);
  R('rgba(76,44,34,.24)',15,16,36,32);
  R('#f1dfc1',14,14,36,33);R('#b8a28a',14,45,36,2);
  R('#633829',18,18,28,24);
  R('#386169',20,20,24,20);
  for(const y of [23,27,31,35]){R('#28474d',21,y,22,1);R('#51767a',21,y+1,22,1);}
  R('#dec6a2',31,19,2,22);R('#29474b',32,20,1,20);
  R('#c9a87b',31,31,1,2);R('#c9a87b',33,31,1,2);
  R('#efdfc4',12,44,40,2);R('#926747',12,46,40,2);
  tracosRebocoColonial(g,[[5,15],[54,29],[9,39],[55,11],[3,47]]);
  return new THREE.MeshLambertMaterial({map:texturaFachadaColonial(c)});
}

const COL_COLS=[[244,214,120],[160,210,200],[240,170,170],[190,200,240],[250,240,220],[200,230,160]];
const COLMATS=COL_COLS.map(colonialMat);
const LAJE=new THREE.MeshLambertMaterial({map:TEX.roof});
const favParts=FAVMATS.map(()=>[]),colParts=COLMATS.map(()=>[]);
const CAIXA=M(0x2a6fd6),CAIXA2=M(0x1e58b0);
const casarioVila=[];

// ---------- peças ----------
function vHouse(x,z,w,d,floors,mi,base,face=1){const h=floors*3,y=base||0;favParts[mi].push({geo:worldBox(w,h,d,4,3),x,y:y+h/2,z});
  casarioVila.push({x,z,w,d,h,y,mi,floors,face});
  inst(MAT.cornice,x,y+h+0.1,z,w+0.3,0.2,d+0.3);
  if(rnd()<0.6){const cx=x+(rnd()-0.5)*(w-2),cz=z+(rnd()-0.5)*(d-2);inst(CAIXA,cx,y+h+0.75,cz,1.3,1.1,1.3);inst(CAIXA2,cx,y+h+1.36,cz,1.38,0.12,1.38);}
  if(rnd()<0.25)inst(MAT.post,x+w/2-0.6,y+h+1.2,z-d/2+0.6,0.06,2.2,0.06);
  if(rnd()<0.2&&floors<3){favParts[8].push({geo:worldBox(w*0.6,2.7,d*0.6,4,3),x:x-w*0.15,y:y+h+1.45,z:z+d*0.1});
    casarioVila.push({x:x-w*0.15,z:z+d*0.1,w:w*.6,d:d*.6,h:2.7,y:y+h+.10,mi:8,floors:1,face,annex:true});}
  colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});vilaRects.push([x-w/2,z-d/2,w,d,y]);}
function cHouse(x,z,w,d,mi){const h=3.6;colParts[mi].push({geo:worldBox(w,h,d,4,3),x,y:h/2,z});
  inst(M(0xffffff,'telha'),x,h+0.25,z,w+0.6,0.5,d+0.6);inst(M(0xffffff,'telha'),x,h+0.7,z,w-1.2,0.4,d-1.6);
  colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});sertRects.push([x-w/2,z-d/2,w,d,0]);}
function signPlane(g,text,w,h,x,y,z,ry,bg,fg){const t=textTex(text,512,Math.max(24,Math.round(512*h/w)),bg||'#222',fg||'#fff',{border:fg||'#fff',bw:5,fit:Math.round(512*h/w*0.68)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.3}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return ancoraCenarioPorto?objetoComAncoraPorto(m):m;}
function plane(g,w,h,mat,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;}

let zecaLighting;
function buildZecaFacade(parent, x, z) {
  const width = 12, height = 3.6, depth = 8;
  const shell = new THREE.Mesh(
    mergeBoxes([{geo: worldBox(width,height,depth,4,3), x, y: height/2, z: z-depth/2-VZ}]),
    [M(0xe0c6a2,'paint'), LAJE]
  );
  // A geometria precisa de origem regional: o shader do traçado só deforma Porto.
  shell.position.z = VZ;
  shell.name = "Bar do Zeca: casca sólida";
  shell.castShadow = shell.receiveShadow = true;
  parent.add(shell);
  solid.push(shell);

  const facade = makeCanvas(256,128), g = facade.getContext('2d');
  const emission = makeCanvas(256,128), e = emission.getContext('2d');
  const paint = (color,x,y,w,h) => {g.fillStyle = color;g.fillRect(x,y,w,h);};
  let noise = 0x2011;
  paint('#dec7a2',0,0,256,128);
  paint('#346964',0,86,256,42);
  paint('#a78c6e',0,0,256,4);
  paint('#284f4c',0,122,256,6);
  for (let i=0;i<950;i++) {
    noise = (Math.imul(noise,1664525)+1013904223) >>> 0;
    const px = (noise >>> 24), py = (noise >>> 13) & 127;
    const tone = py >= 86 ? ['#3d736b','#305f5a','#48766b'] : ['#dbc19a','#e5cda9','#d4ba93'];
    paint(tone[i%tone.length],px,py,2+((noise>>>21)&3),1+((noise>>>19)&1));
  }
  for (const [bx,by,span] of [[8,64,3],[21,106,4],[200,72,2],[217,110,3],[235,45,2]]) {
    for (let row=0;row<3;row++) {
      for (let brick=0;brick<span-(row%2);brick++) {
        const tx=bx+brick*8+(row%2)*4, ty=by+row*4;
        paint('#a77856',tx,ty,8,4);
        paint((row+brick)%2 ? '#b76645' : '#a95038',tx,ty,7,3);
      }
    }
  }

  paint('#7d5f4d',42,43,80,54);
  paint('#382722',46,48,72,45);
  paint('#6a4935',49,51,66,38);
  paint('#604535',142,43,49,85);
  paint('#342621',146,48,41,80);
  paint('#5d3e30',150,51,33,77);
  paint('#73513e',152,100,29,28);
  paint('#513528',150,117,33,11);
  for (const shelf of [63,77]) {
    paint('#422c22',51,shelf+8,61,3);
    for (let bottle=0;bottle<9;bottle++) {
      paint(['#7a7040','#8e6743','#9a724c'][bottle%3],53+bottle*6,shelf+(bottle%2),3,8-(bottle%2));
    }
  }
  paint('#bca084',41,92,82,5);
  paint('#594033',41,97,82,2);
  paint('#e8cd91',204,52,21,26);
  paint('#547d72',206,54,17,11);
  paint('#a7553a',206,68,17,2);
  paint('#a7553a',206,72,11,2);

  g.save();
  g.translate(128,34);
  g.scale(1.07,1.3);
  g.font = '900 17px Arial';
  g.textAlign = 'center';
  g.fillStyle = '#873928';
  g.fillText('BAR DO ZECA',0,0);
  g.restore();
  paint('#9a4730',76,37,104,2);

  // Luz pintada na fachada e nos vãos, limitada à textura do estabelecimento.
  e.fillStyle = '#000';
  e.fillRect(0,0,256,128);
  const halo = e.createRadialGradient(128,18,2,128,18,91);
  halo.addColorStop(0,'#bf7d42');
  halo.addColorStop(1,'#000');
  e.save();
  e.scale(1,0.75);
  e.fillStyle = halo;
  e.fillRect(37,5,182,114);
  e.restore();
  for (const [x,y,w,h,color] of [[49,51,66,38,'#9c683b'],[150,51,33,77,'#b47742']]) {
    e.drawImage(facade,x,y,w,h,x,y,w,h);
    e.save();
    e.globalCompositeOperation = 'multiply';
    e.fillStyle = color;
    e.fillRect(x,y,w,h);
    e.restore();
  }
  e.save();
  e.globalCompositeOperation = 'multiply';
  e.drawImage(facade,28,10,200,26,28,10,200,26);
  e.restore();
  e.fillStyle = '#ffc67c';
  e.fillRect(160,55,9,4);

  const material = new THREE.MeshLambertMaterial({map:toTex(facade),emissiveMap:toTex(emission),emissive:0xffdbaf,emissiveIntensity:0});
  plane(parent,width,height,material,x,height/2,z+0.018,0).receiveShadow = true;
  const awning = addMesh(G(3.9,0.12,0.65),M(0x777671),x-2.2,2.43,z+0.29,true,true,parent);
  awning.rotation.x = 0.16;
  const lamp = new THREE.MeshLambertMaterial({color:0xb18757,emissive:0xffb655,emissiveIntensity:0});
  addMesh(G(0.27,0.15,0.18),lamp,x,3.5,z+0.16,false,false,parent);
  const light = new THREE.PointLight(0xffac62,0,10,2);
  light.position.set(x,3.17,z+0.9);
  parent.add(light);
  zecaLighting = {material,lamp,light};
  paintZecaShell(shell,x,z-depth/2-VZ,width,height,depth);
}

function updateZecaLighting(lightsOn) {
  if (!zecaLighting) return;
  zecaLighting.material.emissiveIntensity = 0.7*lightsOn;
  zecaLighting.lamp.emissiveIntensity = 1.3*lightsOn;
  zecaLighting.light.intensity = 1.7*lightsOn;
}
function moto(x,z,ry,col){const c=Math.cos(ry),s=Math.sin(ry),body=M(col);inst(body,x,0.6,z,0.4,0.45,1.5,true,ry);inst(M(0x1a1a1a),x+s*0.65,0.32,z+c*0.65,0.15,0.6,0.6,true,ry);
  inst(M(0x1a1a1a),x-s*0.65,0.32,z-c*0.65,0.15,0.6,0.6,true,ry);inst(MAT.post,x-s*0.55,1.0,z-c*0.55,0.6,0.06,0.06,true,ry);colliders.push(aabb(x,z,0.5));}
// Decoração determinística independente da sequência de atores/trânsito.
function vilaDetailRandom(seed,build){const original=Math.random;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);try{return build();}finally{Math.random=original;}}
let vilaTaxiWaiter;
function buildVilaMotoTaxi(g,O){vilaDetailRandom(26012,()=>{
  const lot=new THREE.Group();lot.name='Ponto de mototáxi: abrigo e frota';g.add(lot);
  const box=(w,h,d,m,x,y,z)=>addMesh(G(w,h,d),m,x,y,O+z,false,true,lot);
  const metal=M(0x34433c),roof=M(0xdbc558,'telha'),yellow=M(0xe3b722),bench=M(0x91704c,'trunk');
  // Cobertura atrás da linha de motos, sem pilares na faixa de rodagem.
  box(9.9,0.16,3.4,roof,40,2.9,10.95);
  box(9.9,0.31,0.14,yellow,40,2.72,12.55);
  box(9.9,0.10,0.14,metal,40,2.62,9.35);
  for(const x of[35.25,44.75])for(const z of[9.6,12.3]){
    box(.12,2.7,.12,metal,x,1.35,z);
    colliders.push(aabb(x,O+z,.08));
  }
  box(5.4,.17,.62,bench,40,0.55,9.82);box(5.4,.55,.10,bench,40,.91,9.56);
  for(const x of[37.7,42.3])box(.12,.45,.5,metal,x,.25,9.82);
  colliders.push({minX:37.3,maxX:42.7,minZ:O+9.5,maxZ:O+10.13});
  box(.48,.72,.50,M(0x253c33),44.3,.36,10.03);
  signPlane(lot,'MOTOTÁXI  •  FIQUE À VONTADE',8.8,.68,40,2.34,O+12.29,0,'#1d3028','#ffdf4d');
  // Usa os mesmos componentes de veículo do jogo, sem spawnVehicle/atores de trânsito.
  // Agrupa partes iguais em instâncias para reduzir draw calls; exclui faróis projetados,
  // piloto escondido e acessórios de iluminação.
  const batchesMoto=new Map();
  for(const [x,c,type] of[[37,0xd62828,'moto'],[39.5,0x2e86de,'moto'],[42,0x242729,'moto_ent']]){
    const model=makeMoto(type,c),root=model.group;
    root.position.set(x,0,O+13);root.rotation.y=Math.PI;
    model.fork.rotation.y=.13;model.beam.visible=false;
    root.updateMatrixWorld(true);
    const visit=(obj)=>{
      if(!obj.visible)return;
      if(obj.isMesh){
        const key=obj.geometry.uuid+':'+obj.material.uuid;
        let b=batchesMoto.get(key);
        if(!b){b={geo:obj.geometry,mat:obj.material,matrices:[]};batchesMoto.set(key,b);}
        b.matrices.push(obj.matrixWorld.clone());
      }
      for(const child of obj.children)visit(child);
    };
    visit(root);
  }
  for(const b of batchesMoto.values()){
    const mesh=new THREE.InstancedMesh(b.geo,b.mat,b.matrices.length);
    b.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=true;
    lot.add(mesh);
  }
  vilaTaxiWaiter=makePerson({skin:0x8d5a3b,shirt:0xeac135,pants:0x354b56,shoes:0x292929,hair:0x272420,hairStyle:'curto',hat:'bone',hatColor:0x243833,shirtPat:'liso'});
  vilaTaxiWaiter.group.name='Mototaxista aguardando';vilaTaxiWaiter.group.position.set(36,0,O+11);vilaTaxiWaiter.group.rotation.y=Math.PI*.82;
  lot.add(vilaTaxiWaiter.group);vilaTaxiWaiter.group.visible=false;
  vilaVisualOnly(()=>agruparArteEstaticaVila(lot,lot.children.slice(),new THREE.Vector3(40,0,O+11),'Ponto de mototáxi: lote estático'));
});}
function updateVilaMotoTaxi(dt){if(!vilaTaxiWaiter)return;const g=vilaTaxiWaiter.group;g.visible=curMap==='vila'&&!indoor&&tod>=7&&tod<20&&focusDist(40,VZ+12)<95;
  if(g.visible)animPerson(vilaTaxiWaiter,dt,{speed:0,pose:'none',daily:'phone'});
}
function streetPoles(g,list,y){const pts=[];for(const p of list){inst(M(0x8a7a66),p[0],y/2,p[1],0.25,y,0.25);inst(MAT.post,p[0],y-0.3,p[1],1.2,0.1,0.1);inst(MAT.lamp,p[0]+0.5,y-0.5,p[1],0.4,0.3,0.4,false);lampPos.push([p[0]+0.5,p[1]]);colliders.push(aabb(p[0],p[1],0.2));}
  return pts;}
function wires(g,segs,col){const P=[];for(const s of segs)P.push(s[0],s[1],s[2],s[3],s[4],s[5]);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  const l=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:col||0x111111}));l.frustumCulled=false;superficiePorto(l);g.add(l);}
function cactus(x,z,h){const gm=M(0x4f8a3a,'leaves');inst(gm,x,h/2,z,0.5,h,0.5);inst(gm,x+0.5,h*0.55,z,0.5,0.3,0.4);inst(gm,x+0.75,h*0.7,z,0.35,h*0.4,0.35);inst(gm,x-0.45,h*0.45,z,0.4,0.3,0.4);inst(gm,x-0.65,h*0.6,z,0.35,h*0.35,0.35);colliders.push(aabb(x,z,0.35));}
function dryTree(x,z){const tr=M(0x8a8478,'trunk');inst(tr,x,1.4,z,0.35,2.8,0.35);inst(tr,x+0.5,2.6,z,1.1,0.2,0.2);inst(tr,x-0.3,3.0,z+0.3,0.2,0.2,1.0);inst(tr,x+0.9,3.1,z,0.2,0.9,0.2);inst(M(0x9a9070,'leaves'),x,3.6,z,1.4,0.6,1.4);colliders.push(aabb(x,z,0.3));}
function ipe(x,z){inst(MAT.trunk,x,1.6,z,0.45,3.2,0.45);inst(M(0xffd84a),x,4,z,3,2.2,3);inst(M(0xffe066),x,5.4,z,1.9,1,1.9);colliders.push(aabb(x,z,0.3));}
function cow(g,x,z,ry){const c=new THREE.Group();const w=M(0xf4f0e6),b=M(0x2a2420);addMesh(G(0.9,0.8,1.8),w,0,1.1,0,true,false,c);addMesh(G(0.92,0.5,0.6),b,0,1.25,0.3,false,false,c);
  const head=addMesh(G(0.55,0.55,0.6),w,0,1.35,-1.1,true,false,c);addMesh(G(0.3,0.25,0.12),M(0xe8a0a0),0,1.2,-1.42,false,false,c);
  for(const lx of[-0.3,0.3])for(const lz of[-0.6,0.6])addMesh(G(0.2,0.7,0.2),w,lx,0.35,lz,false,false,c);
  c.position.set(x,0,z);c.rotation.y=ry;g.add(c);colliders.push(aabb(x,z,0.8));return {g:c,head,t:Math.random()*6};}

// ---------- VILA AURORA ----------
function buildVila(){const g=mapGroups.vila,O=VZ;
  addMesh(worldBox(390,0.2,220,4),M(0xffffff,'chaoVila'),-18,-0.1,O,false,true,g);
  // Só fora dos trechos do piso pintado (vila-piso.js), que ficaria 3 mm acima deste asfalto e piscaria de longe.
  // Entra 20 cm por baixo dele, para a emenda não mostrar o chão.
  let ini=-125;for(const [a,b] of [...VILA_PISO_TRECHOS,[125,125]]){const fim=Math.min(a+.2,125);addMesh(worldBox(fim-ini,0.04,12,4),MAT.asphalt,(ini+fim)/2,0.02,O+20,false,true,g);ini=b-.2;}
  addMesh(worldBox(10,0.04,108,4),MAT.asphalt,0,0.022,O+16,false,true,g);
  for(let x=-116;x<116;x+=6)inst(MAT.yellow,x,0.045,O+20,2.6,0.02,0.15,false);
  // morro em terraços + escadaria
  const wallM=M(0xffffff,'morro'),grafP=GRAFFITI.map(()=>[]);
  for(let n=1;n<=6;n++){const L=O-40-10*(n-1),h=2*n,zc=L-5;
    for(const [x0,x1] of[[-120,-3],[3,120]]){addMesh(worldBox(x1-x0,h,10,4),wallM,(x0+x1)/2,h/2,zc,false,true,g);
      colliders.push({minX:x0,maxX:x1,minZ:L-0.5,maxZ:L});}
    for(let k=0;k<3;k++){if(rnd()<0.7){const gx=pick([-1,1])*rr(10,100);const gp=new THREE.PlaneGeometry(6,Math.min(2.2,2*n-0.2));gp.translate(gx,h-1.3,L+0.04);grafP[ri(0,GRAFFITI.length-1)].push(gp);}}}
  grafP.forEach((l,i)=>{if(l.length){const m=new THREE.Mesh(mergePlanes(l),new THREE.MeshLambertMaterial({map:GRAFFITI[i],transparent:true,alphaTest:0.25}));g.add(m);}});
  for(let i=0;i<60;i++){const lz=-40-i-0.5,hh=clamp((i+1)*0.2,0,12);inst(MAT.stone,0,hh/2,O+lz,6,hh,1.02);}
  // Reaproveita o lote dos antigos blocos laterais, agora corrimão delgado inclinado.
  for(let n=1;n<=6;n++){const L=O-40-10*(n-1);for(const x of [-2.98,2.98])
    inst(MAT.post,x,2*n+.1,L-5,.1,.075,Math.hypot(10,2),true,0,Math.atan2(2,10));}
  buildVilaEscadariaAcabamento(g,O);
  for(let n=1;n<=6;n++){const north=O-40-10*n,base=2*n;let x=-114;
    while(x<112){const w=ri(5,8),d=ri(4,6);const cx=x+w/2;if(Math.abs(cx)>5+w/2)vHouse(cx,north+d/2+0.3,w,d,ri(1,2),ri(0,9),base);x+=w+rr(0.2,1.5);}}
  // fileira sul (casas na frente da rua) e fundos
  const fachadas=[];
  for(const zs of[28,46]){let x=-116;while(x<114){const w=ri(6,9),d=ri(8,12),cx=x+w/2;x+=w+rr(0,1);
    if(Math.abs(cx)<6+w/2)continue;if(zs===28&&cx>-74&&cx<-36)continue;if(zs===28&&cx>9&&cx<25)continue;
    if(zs===28&&cx+w/2>-35&&cx-w/2<-17)continue;if(zs===28&&cx+w/2>48.5&&cx-w/2<71.5)continue;
    const floors=ri(1,3),mi=ri(0,9);
    vHouse(cx,O+zs+d/2,w,d,floors,mi,0,-1);
    if(zs===28&&cx>-49&&cx<48)fachadas.push({x:cx,z:zs,w,d,floors,face:-1});
  }}

  // casa da Dona Marta
  martaHouseExterior(g,O);plane(g,1.4,2.4,M(0x6b4423,'trunk'),17,1.2,O+27.97,Math.PI);
  DOORS.push({id:'marta_house',x:17,z:O+26.6,face:0,label:'Casa da Dona Marta',map:'vila'});MAPS.vila.respawn={x:17,z:O+25.5};
  // fileira norte
  const skipN=[[-106,-84],[-36,-20],[12,34],[34,46],[46,114]];
  {let x=-116;while(x<112){const w=ri(6,9),d=ri(8,10),cx=x+w/2;x+=w+rr(0,1);if(skipN.some(([a,b])=>cx+w/2>a&&cx-w/2<b)||Math.abs(cx)<6+w/2)continue;
    const floors=ri(1,3),mi=ri(0,9);
    vHouse(cx,O+12-d/2,w,d,floors,mi,0);
    if(cx>-49&&cx<48)fachadas.push({x:cx,z:12,w,d,floors,face:1});
  }}
  {let x=-116;while(x<44){const w=ri(6,9),d=8,cx=x+w/2;x+=w+rr(0,1);if(Math.abs(cx)<6+w/2||(cx>-106&&cx<-84)||(cx>12&&cx<34))continue;vHouse(cx,O-14,w,d,ri(1,3),ri(0,9),0);}}
  // Bar do Zeca
  if (new URLSearchParams(location.search).get('arte-zeca') === 'original') {
    favParts[1].push({geo:worldBox(12,3.6,8,4,3),x:-28,y:1.8,z:O+8});
    plane(g,8,2.4,M(0x1a1410),-28,1.2,O+12.03,0);
    signPlane(g,'BAR DO ZECA',8,1.1,-28,3.3,O+12.08,0,'#c0392b','#ffe600');
  } else {
    buildZecaFacade(g,-28,O+12);
  }
  colliders.push({minX:-34,maxX:-22,minZ:O+4,maxZ:O+12});
  for(const tx of[-32,-28,-24]){inst(M(0xd62828),tx,0.75,O+13.2,0.8,0.06,0.8);inst(M(0xd62828),tx,0.37,O+13.2,0.08,0.74,0.08);inst(M(0xd62828),tx-0.6,0.25,O+13.2,0.4,0.5,0.4);inst(M(0xd62828),tx+0.6,0.25,O+13.2,0.4,0.5,0.4);}
  MAPS.vila.boteco={x:-28,z:O+13.6};
  // Oficina do Seu Antônio
  solidAdd(g,worldBox(18,5,12,4),M(0xb8b4ac,'stone'),23,2.5,O-8);plane(g,12,4,M(0x15181c),23,2,O-1.97,0);signPlane(g,'OFICINA DO ANTÔNIO',12,1.2,23,4.5,O-1.93,0,'#e67e22','#111');
  colliders.push({minX:14,maxX:32,minZ:O-14,maxZ:O-2});addMesh(worldBox(18,0.06,13,2),MAT.stone,23,0.03,O+5,false,true,g);
  for(let i=0;i<5;i++)inst(M(0x1a1a1a),15.2,0.25+i*0.42,O+0.5,0.9,0.4,0.9);MAPS.vila.oficina={x:23,z:O+7};
  // igreja
  const white=M(0xf4f2ec,'stone');solidAdd(g,worldBox(16,7,12,4),white,-95,3.5,O+4);inst(white,-95,7.6,O+9.4,10,1.2,1.2);inst(white,-95,8.6,O+9.4,6,1,1.2);
  inst(white,-89,6,O+8.5,3,12,3);inst(M(0xd4af37),-89,13,O+8.5,0.3,2,0.3);inst(M(0xd4af37),-89,13.4,O+8.5,1.2,0.3,0.3);
  plane(g,2.4,3.4,M(0x6b4423,'trunk'),-95,1.7,O+10.03,0);signPlane(g,'IGREJA DA VILA',6,0.9,-95,5,O+10.06,0,'#2a4a8a');colliders.push({minX:-103,maxX:-87,minZ:O-2,maxZ:O+10});
  // campo de futebol abandonado
  addMesh(worldBox(60,0.04,38,4),M(0xffffff,'campo'),79,0.02,O-15,false,true,g);
  for(const [x,z,w,d] of[[79,O+3.6,58,0.15],[79,O-33.6,58,0.15],[50.2,O-15,0.15,37],[107.8,O-15,0.15,37],[79,O-15,0.15,37]])inst(MAT.white,x,0.05,z,w,0.02,d,false);
  for(const gx of[50.6,107.4]){inst(MAT.white,gx,1.1,O-18.5,0.15,2.2,0.15);inst(MAT.white,gx,1.1,O-11.5,0.15,2.2,0.15);inst(MAT.white,gx,2.2,O-15,0.15,0.15,7.2);}
  for(let s=0;s<3;s++){inst(MAT.stone,79,0.4+s*0.8,O-35-s*1.1,40,0.8+s*1.6,1.1);}colliders.push({minX:59,maxX:99,minZ:O-38.5,maxZ:O-34.4});
  for(let x=49;x<=109;x+=4){inst(MAT.post,x,1,O+4.5,0.08,2,0.08);}MAPS.vila.campo={x:79,z:O-31.6};
  // feira
  [[-68,0xd62828],[-60,0x2e86de],[-52,0xf1c40f],[-44,0x27ae60]].forEach(([x,c])=>{inst(M(0x8a6a3a,'trunk'),x,0.45,O+34,3,0.9,1.6);inst(M(c),x,2.5,O+34,3.4,0.1,2.4);
    for(const dx of[-1.5,1.5])for(const dz of[-1,1])inst(MAT.post,x+dx,1.25,O+34+dz,0.08,2.5,0.08);
    for(let i=0;i<4;i++)inst(M(pick([0xff7a1a,0xe0222a,0x7cc23a,0xffd21a])),x-1+i*0.7,1.05,O+34,0.5,0.25,0.9);colliders.push({minX:x-1.6,maxX:x+1.6,minZ:O+33,maxZ:O+35});});
  // mototáxi
  // Mesmas três vagas e colisores; modelos completos montados após o mapa.
  for(const x of[37,39.5,42])colliders.push(aabb(x,O+13,0.5));
  // postes, fios e bandeirinhas
  const poles=[];for(let x=-112;x<=112;x+=16)for(const z of [O+13.2,O+26.8]){
    if(posteForaPista(x,z,.30))poles.push([x,z]);
  }streetPoles(g,poles,6.2);
  const segs=[];for(const z of [O+13.2,O+26.8]){
    const row=poles.filter(p=>p[1]===z);
    for(let i=1;i<row.length;i++){const a=row[i-1][0],b=row[i][0],mid=(a+b)/2;
      segs.push([a,6,z,mid,5.6,z],[mid,5.6,z,b,6,z]);
      if(z===O+13.2)segs.push([a,5.8,z,b,6.1,z]);}
  }wires(g,segs);
  const flagC=[0xe0222a,0xffd21a,0x2e86de,0x27ae60,0xff7a1a,0xffffff];for(const fx of[-40,0,40])for(let i=0;i<16;i++){const t=i/15;inst(M(flagC[i%6]),fx,5.4-Math.sin(t*Math.PI)*0.6,O+13.4+t*13.2,0.04,0.35,0.35,false,0,0);}
  // ponto de ônibus (viagem a pé) e saída para a rodovia (de carro)
  inst(MAT.post,-56,2.6,O+12.6,3.4,0.12,1.6);inst(M(0x9cc4dc),-56,1.4,O+11.9,3.2,2.2,0.08,false);signPlane(g,'ÔNIBUS',1.6,0.5,-53.6,2.4,O+12.9,0,'#1a5fd0');
  TRAVEL.push({map:'vila',x:-56,z:O+13.2,r:2.4,car:false});MAPS.vila.arriveFoot={x:-56,z:O+14.6,face:Math.PI};
  inst(MAT.post,111,3.5,O+13.5,0.3,7,0.3);inst(MAT.post,111,3.5,O+26.5,0.3,7,0.3);signPlane(g,'RODOVIA → PORTO DOURADO • SÃO BENTO',13,1.6,111,6.4,O+20,-Math.PI/2,'#1e7a3a');
  TRAVEL.push({map:'vila',x:113,z:O+20,r:5,car:true});MAPS.vila.arriveCar={x:100,z:O+22.2,h:Math.PI/2};
  MAPS.vila.police=[{x:-110,z:O+17.8,h:-Math.PI/2},{x:110,z:O+22.2,h:Math.PI/2}];
  MAPS.vila.route=[{x:100,z:O+22.2},{x:110,z:O+20},{x:100,z:O+17.8},{x:-100,z:O+17.8},{x:-110,z:O+20},{x:-100,z:O+22.2}];
  // Casario agregado usa a âncora regional já testada no piloto de arte;
  // apenas geometria de Vila, sem editar rotas, portas ou limites dos colisores.
  favParts.forEach((boxes,i)=>{
    if(!boxes.length)return;
    const geometry=mergeBoxes(boxes).translate(0,0,-O);
    const mesh=new THREE.Mesh(geometry,[FAVMATS[i],LAJE]);
    mesh.position.z=O;
    mesh.castShadow=mesh.receiveShadow=true;
    g.add(mesh);solid.push(mesh);
  });
  buildVilaPiso(g,O,poles);
  buildVilaHorizonte(g,O);
  renderFachadasVila(g,O,fachadas);
  flushInst(g);
  renderCasarioVila(g,O,casarioVila,fachadas);
  buildVilaMotoTaxi(g,O);
}
function solidAdd(g,geo,mat,x,y,z){const m=addMesh(geo,mat,x,y,z,true,true,g);solid.push(m);return m;}

// ---------- vida nas cidades novas ----------
function aiRoute(v,dt){const r=v.route,t=r[v.ri%r.length],dx=t.x-v.pos.x,dz=t.z-v.pos.z,d=Math.hypot(dx,dz);
  if(d<4){v.ri=(v.ri+1)%r.length;return;}const diff=wrapAng(Math.atan2(-dx,-dz)-v.heading);let ts=Math.abs(diff)>0.6?5:(v.routeSpeed||10);
  const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);let block=1e9;const chk=(x,z,w)=>{const rx=x-v.pos.x,rz=z-v.pos.z,ah=rx*fx+rz*fz;if(ah>0&&ah<10&&Math.abs(rx*fz-rz*fx)<w)block=Math.min(block,ah);};
  if(!player.car)chk(player.pos.x,player.pos.z,1.6);if(!(v.passT>T))for(const o of vehicles)if(o!==v&&Math.abs(o.pos.z-v.pos.z)<12&&Math.abs(o.pos.x-v.pos.x)<12)chk(o.pos.x,o.pos.z,2.2);   // passT: contornando um carro parado
  for(const p of peds)if(p.down<=0&&Math.abs(p.pos.z-v.pos.z)<10&&Math.abs(p.pos.x-v.pos.x)<10)chk(p.pos.x,p.pos.z,1.4);
  if(block<1e9)ts=Math.min(ts,Math.max(0,(block-4.5)*1.3));
  // carro de aplicativo em Porto Dourado: para antes da faixa quando o sinal do seu eixo não está verde
  if(v.rideCar&&regionOf(v.pos.x,v.pos.z)==='porto'){const ew=Math.abs(fx)>Math.abs(fz),st=lightState(ew?'EW':'NS');v.atLight=false;
    if(st!=='G')for(const n of NODES){const rx=n.x-v.pos.x,rz=n.z-v.pos.z,s=rx*fx+rz*fz;if(s<13||s>36||Math.abs(rx*fz-rz*fx)>6)continue;if(st==='R'||s>19){ts=Math.min(ts,Math.max(0,(s-15)*1.1));v.atLight=s<20;}break;}}
  driveCar(v,clamp((ts-v.speed)*0.5,-1,1),clamp(diff*2.5,-1,1),false,dt);}
function spawnPoliceMap(minD,mode){const M2=MAPS[curMap];if(!M2||!M2.police)return null;const f=focusPos();const c=M2.police.filter(p=>Math.hypot(p.x-f.x,p.z-f.z)>minD*0.6);if(!c.length)return null;
  const p=mpick(c);if(!freeSpot(p.x,p.z,6))return null;const v=spawnVehicle({x:p.x,z:p.z,heading:p.h,mode:mode==='civ'?'route':mode,type:'police'});v.driver=true;if(mode==='civ'){v.route=M2.route;v.ri=0;}return v;}
function spawnMapLife(){
  const O=VZ;
  for(let i=0;i<3;i++){const p=MAPS.vila.route[i*2];const v=spawnVehicle({x:p.x+(i*30),z:p.z,heading:Math.PI/2,mode:'route',type:pick(['popular','compact','utility','fusca','kombi'])});v.route=MAPS.vila.route;v.ri=(i*2+1)%6;v.routeSpeed=8;}
  [[60,O+25.6,'fusca'],[-20,O+25.6,'kombi'],[-80,O+14.4,'sedan']].forEach(([x,z,t])=>spawnVehicle({x,z,heading:Math.PI/2,mode:'parked',type:t}));
  for(let i=0;i<16;i++){const z=O+(i%2?12.4:26.5)+rr(-0.55,0.55),x=rr(-100,100),left=Math.max(-108,x-rr(12,45)),right=Math.min(108,x+rr(12,45));
    const route=[{x:left,z},{x:(left+right)/2,z:z+rr(-0.3,0.3)},{x:right,z}];if(Math.random()<0.5)route.reverse();spawnPed(x,z,{route});}
  for(let i=0;i<5;i++){const z=O-15+rr(-12,12);spawnPed(rr(60,98),z,{route:[{x:rr(55,70),z:O+rr(-28,-2)},{x:rr(88,104),z:O+rr(-28,-2)}]});}
  [[-68,O+35.6],[-52,O+35.6],[-44,O+35.6]].forEach(([x,z])=>spawnPed(x,z,{role:'vendor',home:{x,z,face:0}}));   // a banca de -60 é do Tião (morador)
  [[-30,O+14.4,Math.PI],[-26.5,O+14.6,Math.PI*0.8],[-24,O+12.9,-Math.PI/2]].forEach(([x,z,f])=>spawnPed(x,z,{role:'vendor',home:{x,z,face:f}}));
  if(typeof spawnSertaoLife==='function')spawnSertaoLife();}

// ---------- viagens ----------
function setMap(m){const dz=(MAPS[m].oz||0)-(MAPS[curMap].oz||0);curMap=m;portoGroup.visible=m==='porto';mapGroups.vila.visible=m==='vila';mapGroups.sertao.visible=m==='sertao';
  if(water)water.visible=m==='porto';if(boat)boat.visible=m==='porto';clouds.forEach(c=>c.position.z+=dz);}
function openTravel(byCar){if(demoMode&&!demoTravelAllowed('vila')){showMsg('A viagem para outras cidades estará disponível na campanha completa.');return;}openShop('travel');if(menu){menu.byCar=byCar;renderShop();}}
// Testa posições na faixa de chegada já utilizada pelo menu. O carro e
// os demais atores não são deslocados para abrir espaço; cancela se lotado.
function freeRoadArrival(map,c){
  const a=MAPS[map]?.arriveCar;if(!a||!c)return null;
  const fx=-Math.sin(a.h),fz=-Math.cos(a.h),half=vLen(c)/2,wide=Math.max(vHalfW(c),c.parts.heavy?1.4:1.05);
  const trailer=c.parts.trailer,ty=a.h+(c.parts.trailerYaw||0),tx=Math.sin(ty),tz=Math.cos(ty);
  for(const d of [0,6,-6,12,-12,18,-18,24,-24]){
    const x=a.x+fx*d,z=a.z+fz*d,B=boundFor(x,z);if(!B||regionOf(x,z)!==map)continue;
    const samples=[];
    const segment=(ox,oz,vx,vz,from,to)=>{const n=Math.max(1,Math.ceil(to-from));
      for(let i=0;i<=n;i++){const t=from+(to-from)*i/n;samples.push({x:ox+vx*t,z:oz+vz*t,rx:-vz,rz:vx});}};
    segment(x,z,fx,fz,-half,half);
    if(trailer)segment(x-fx*trailer.position.z,z-fz*trailer.position.z,tx,tz,-.8,(trailer.userData.len||11)-.8);
    if(samples.some(p=>p.x-wide<B.minX||p.x+wide>B.maxX||p.z-wide<B.minZ||p.z+wide>B.maxZ||
      !trafficRoad(p.x+p.rx*wide,p.z+p.rz*wide)||!trafficRoad(p.x-p.rx*wide,p.z-p.rz*wide)||
      colliders.some(b=>circleAABB(p.x,p.z,wide,b))))continue;
    const others=vehicles.filter(v=>v!==c&&Math.hypot(v.pos.x-x,v.pos.z-z)<44).map(v=>({
      points:carCircles(v),r:Math.max(vHalfW(v),v.parts.heavy?1.4:1.05)+wide+.7
    }));
    if(others.some(o=>o.points.some(q=>samples.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<o.r)))||
      peds.some(p=>!p.inside&&!p.inCar&&samples.some(q=>Math.hypot(p.pos.x-q.x,p.pos.z-q.z)<wide+.8)))continue;
    return {x,z,h:a.h};
  }
  return null;
}
function vilaRoadMissionAllows(map){
  if(mission){
    const s=mission.kind==='story'&&mission.def.src?.steps?.[mission.data.i];
    // Nem uma missão de outra natureza nem uma etapa local pode ser
    // interrompida automaticamente. O menu E continua sempre disponível.
    if(!s||s.t!=='travel'||s.map!==map)return false;
  }
  return !gps.target||gps.target.map===map;
}
function vilaRoadStart(){
  if(demoMode)return null;
  const c=player.car;
  if(!started||paused||labMode||indoor||uiMode||curMap!=='vila'||player.storyMotion||!c||c.mode!=='player'||c.autopilot||c.dead||c.hp<=0||c.burn>0||
    !(keys.KeyW||keys.ArrowUp)||keys.KeyS||keys.ArrowDown)return null;
  const p=VILA_ROAD_CONNECTIONS.find(a=>Math.abs(c.pos.x-a.edge)<8&&c.pos.z>=a.minZ&&c.pos.z<=a.maxZ);
  return p?{c,p,x:c.pos.x,z:c.pos.z}:null;
}
function vilaRoadFinish(from,dt){
  if(!from)return;
  const {c,p,x,z}=from;
  if(player.car!==c||curMap!=='vila'||uiMode||indoor||paused||c.mode!=='player'||c.autopilot||c.dead||c.hp<=0||c.burn>0||
    c.speed<1||c.pos.z<p.minZ||c.pos.z>p.maxZ||-Math.sin(c.heading)*p.dir<.9)return;
  const speed=c.speed,dx=(c.pos.x-x)*p.dir;
  // Cruzamento real entre dois frames consecutivos, nunca só presença
  // no limite. Recusa salto/empurrão que não corresponda à condução.
  if((x-p.edge)*p.dir>=0||(c.pos.x-p.edge)*p.dir<0||dx<=0||dx>speed*dt*1.5+.15||Math.abs(c.pos.z-z)>speed*dt*.5+.15)return;
  if(!vilaRoadMissionAllows(p.map)){showMsg('Seu objetivo aponta para outro local. Use E para escolher a viagem.');return;}
  if(!freeRoadArrival(p.map,c)){showMsg('A chegada está ocupada. Volte e tente novamente, ou escolha E.');return;}
  c.speed=0;c.steer=0;travelTo(p.map,true,true);
}
function demoTravelAllowed(map){return !demoMode||(map==='vila'&&curMap==='porto'&&mission?.def.src?.n===1&&mission?.def.src?.steps[mission.data.i]?.t==='travel');}
function travelTo(map,byCar,safeChoice=false){if(uiMode)return;if(!demoTravelAllowed(map)){showMsg('A próxima cidade fica para a campanha completa.');return;}
  const safe=safeChoice&&byCar&&!!player.car&&(curMap==='vila'||map==='vila');
  if(safe&&!freeRoadArrival(map,player.car)){showMsg('A chegada está ocupada. Tente novamente.');return;}
  uiMode='fade';const f=$('fade');f.style.opacity=1;const tt=$('travelTxt');
  tt.innerHTML=(byCar?'🚗 Pegando a estrada para':'🚌 Viajando de ônibus para')+'<br><b>'+MAPS[map].name+'</b>';tt.style.opacity=1;beep(220,0.3,'triangle',0.06);
  setTimeout(()=>{const arrival=safe?freeRoadArrival(map,player.car):null;
    if(safe&&!arrival){f.style.opacity=0;tt.style.opacity=0;uiMode=null;showMsg('A chegada ficou ocupada. Tente novamente.');requestLock();return;}
    setMap(map);const A=MAPS[map];
    if(byCar&&player.car){const c=player.car,a=arrival||A.arriveCar;c.pos.set(a.x,0,a.z);c.heading=a.h;c.prevHeading=a.h;c.speed=0;player.pos.copy(c.pos);camYaw=a.h;}
    else{const a=A.arriveFoot;player.pos.set(a.x,groundY(a.x,a.z),a.z);player.vel.set(0,0,0);player.group.rotation.set(0,a.face||0,0);camYaw=a.face||0;}
    if(wanted>0){wanted=0;heat=0;evade=0;showMsg('A polícia perdeu você na estrada');}vehicles.forEach(v=>{if(v.mode==='chase')setCivRoute(v);});camInit=false;
    setTimeout(()=>{f.style.opacity=0;tt.style.opacity=0;uiMode=null;showBig(MAPS[map].name,'#ffd000');requestLock();},350);},2300);}
function travelInteraction(){const f=focusPos();for(const t of TRAVEL){if(t.map!==curMap||Math.hypot(t.x-f.x,t.z-f.z)>t.r)continue;
    if(t.car&&player.car)return{label:'E — Pegar a rodovia (viajar de carro)',fn:()=>openTravel(true)};if(!t.car&&!player.car)return{label:'E — Comprar passagem de ônibus',fn:()=>openTravel(false)};}
  if(curMap==='vila'&&player.car)for(const p of VILA_ROAD_CONNECTIONS)
    if(Math.hypot(p.menuX-f.x,p.menuZ-f.z)<=5)return{label:'E — Escolher destino da rodovia',fn:()=>openTravel(true)};
  if(!player.car)for(const d of DOORS){if(d.map!==curMap||Math.hypot(d.x-f.x,d.z-f.z)>2.2)continue;if(d.locked&&d.locked())return{label:'🔒 '+d.label,fn:null};
    return{label:'E — Entrar: '+d.label,fn:()=>enterInterior(d.id,d.x,d.z,d.face)};}
  return null;}
function updateMaps(dt){updateVilaMotoTaxi(dt);for(const c of mapCows){c.t+=dt;c.head.rotation.x=Math.sin(c.t*0.8)*0.25;}if(windmill)windmill.rotation.z+=dt*1.5;}
const mapCows=[];let windmill=null;
// ---------- minimapa das cidades novas ----------
const MAPC={};
function buildMapCanvases(){
  {const c=makeCanvas(582,330),g=c.getContext('2d'),S=1.5,x0=-210,z0=VZ-110,X=x=>(x-x0)*S,Z=z=>(z-z0)*S;g.fillStyle='#7a766e';g.fillRect(0,0,c.width,c.height);
    for(let n=1;n<=6;n++){g.fillStyle='rgb('+(110-n*8)+','+(118-n*6)+','+(96-n*6)+')';g.fillRect(X(-120),Z(VZ-40-10*n),240*S,10*S);}
    g.fillStyle='#2b2b30';g.fillRect(X(-125),Z(VZ+14),250*S,12*S);g.fillRect(X(126),Z(VZ+20),42*S,6*S);g.fillRect(X(-202),Z(VZ+14),54*S,6*S);g.fillRect(X(-5),Z(VZ-38),10*S,108*S);g.fillStyle='#b8b0a0';g.fillRect(X(-3),Z(VZ-100),6*S,60*S);
    g.fillStyle='#a8784a';g.fillRect(X(49),Z(VZ-34),60*S,38*S);
    vilaRects.forEach(r=>{g.fillStyle=r[4]>0?'#c98a6a':'#e0a080';g.fillRect(X(r[0]),Z(r[1]),r[2]*S,r[3]*S);});
    MAPC.vila={c,x0,z0};}
  {const c=makeCanvas(460,280),g=c.getContext('2d'),S=1.5,x0=-155,z0=SZ-105,X=x=>(x-x0)*S,Z=z=>(z-z0)*S;g.fillStyle='#b06a40';g.fillRect(0,0,460,280);
    g.fillStyle='#8a5234';g.fillRect(X(-150),Z(SZ-5),300*S,10*S);g.fillRect(X(55),Z(SZ-90),10*S,90*S);g.fillRect(X(-65),Z(SZ),10*S,70*S);g.fillRect(X(-150),Z(SZ-45),35*S,10*S);
    g.fillStyle='#9aa860';g.fillRect(X(-17),Z(SZ-43),34*S,26*S);g.fillStyle='#d8c890';sertRects.forEach(r=>g.fillRect(X(r[0]),Z(r[1]),r[2]*S,r[3]*S));
    MAPC.sertao={c,x0,z0};}}
// ---------- pontos de viagem em Porto Dourado ----------
function buildPortoTravel(){const g=portoGroup;
  inst(MAT.post,152,2.6,-20,1.6,0.12,3.4);inst(M(0x9cc4dc),151.3,1.4,-20,0.08,2.2,3.2,false);signPlane(g,'ÔNIBUS • VIAGENS',2.6,0.5,152.9,2.9,-21.9,-Math.PI/2,'#1a5fd0');
  TRAVEL.push({map:'porto',x:152.5,z:-20,r:2.4,car:false});MAPS.porto.arriveFoot={x:153.5,z:-17,face:-Math.PI/2};
  inst(MAT.post,-148.5,3.5,-66,0.3,7,0.3);inst(MAT.post,-148.5,3.5,-54,0.3,7,0.3);signPlane(g,'BR-101 • VILA AURORA • SÃO BENTO',12,1.6,-148.4,6.4,-60,Math.PI/2,'#1e7a3a');
  TRAVEL.push({map:'porto',x:-146.6,z:-60,r:5,car:true});MAPS.porto.arriveCar={x:-142.2,z:40,h:Math.PI};
  flushInst(g);}
