'use strict';
// ===================== MUNDO: cidade, ruas, semáforos, lojas, objetos =====================
const BH=20,RW=16,HRW=8;
const BLOCKC=[-112,-56,0,56,112],ROADS=[-140,-84,-28,28,84,140];
const CITY=148,OUTER=154,SHORE=170;
const BOUND={minX:-153.5,maxX:168.8,minZ:-153.5,maxZ:153.5};
const LANE=2.2,PLANE=6.6;
const colliders=[],solid=[],buildRects=[],bdRects=[],lampPos=[],props=[],POIS=[],HOTDOGS=[],BENCHES=[],parkRects=[],shopRects=[];
const PARKS={'2,3':1,'1,1':1};
const SPECIAL={'0,0':{type:'hospital',side:'S',name:'HOSPITAL MUNICIPAL',col:0x278b87},'4,2':{type:'house',side:'E',name:'APÊ DO LUCAS',col:0xc8925a},'3,2':{type:'clothes',side:'S',name:'BLOCO WEAR',col:0xe84393},
  '2,1':{type:'barber',side:'N',name:'BARBEARIA NAVALHA',col:0x2e86de},'1,3':{type:'guns',side:'W',name:'ARSENAL',col:0x444448},'0,1':{type:'mechanic',side:'E',name:'OFICINA TURBO',col:0xe67e22},
  '3,4':{type:'market',side:'N',name:'MERCADINHO 24H',col:0x27ae60},'0,3':{type:'apart',side:'E',name:'EDIFÍCIO AURORA',col:0x8e7cc3},'4,4':{type:'mansion',side:'N',name:'MANSÃO',col:0xf0ece2},
  '2,0':{type:'ferraz',side:'S',name:'GRUPO FERRAZ',col:0x1a2a4a},'1,0':{type:'police',side:'S',name:'DELEGACIA DE POLÍCIA',col:0x2a4a8a},'3,0':{type:'club',side:'S',name:'NOITE DOURADA',col:0x6a1b9a},
  '4,0':{type:'penthouse',side:'W',name:'EDIFÍCIO MIRANTE',col:0x8a8a90},'0,4':{type:'rodoviaria',side:'N',name:'RODOVIÁRIA',col:0x1a5fd0}};
const SHOPS_AT={};
const aabb=(x,z,r)=>({minX:x-r,maxX:x+r,minZ:z-r,maxZ:z+r});
function isRoad(x,z){if(Math.abs(x)<=CITY&&Math.abs(z)<=CITY){for(const r of ROADS){if(Math.abs(x-r)<HRW||Math.abs(z-r)<HRW)return true;}}return false;}
function groundY(x,z){const r=regionOf(x,z);if(r==='vila')return vilaHeight(x,z);if(r==='sertao')return 0;return isRoad(x,z)?0:0.15;}
function cornerPos(bi,bj,k){const cx=BLOCKC[bi],cz=BLOCKC[bj],o=17.6;return{x:cx+(k===1||k===2?o:-o),z:cz+(k>=2?o:-o)};}

// ---------- fachadas ----------
function win(g,ge,x,y,w,h,glass,lit,frame){
  if(frame){g.fillStyle=frame;g.fillRect(x-1,y-1,w+2,h+2);}
  if(lit){noiseRect(g,x,y,w,h,[255,212,140],0.12);ge.fillStyle='rgb(215,160,85)';ge.fillRect(x,y,w,h);}
  else{noiseRect(g,x,y,w,h,glass,0.15);g.fillStyle='rgba(255,255,255,0.22)';g.fillRect(x,y,w,1);g.fillRect(x,y,1,h);}}
const STYLES=[
  {wall:[214,200,172],lit:.25,ledge:'rgba(120,105,85,0.6)',draw:(g,ge,x,y,l)=>win(g,ge,x+3,y+3,10,8,[70,100,135],l,'#8a7c66')},
  {wall:[156,72,54],wv:.18,mortar:true,lit:.25,draw:(g,ge,x,y,l)=>win(g,ge,x+4,y+3,8,9,[45,55,75],l,'#e6e0d4')},
  {wall:[70,100,135],wv:.08,lit:.18,draw:(g,ge,x,y,l)=>{for(let i=0;i<4;i++)win(g,ge,x+i*4,y,3,13,[(85+Math.random()*30)|0,(125+Math.random()*30)|0,170],l&&Math.random()<.5,null);g.fillStyle='#cfd8e0';g.fillRect(x,y+13,16,1);}},
  {wall:[234,230,222],wv:.06,lit:.2,draw:(g,ge,x,y,l)=>{win(g,ge,x,y+4,16,7,[86,116,146],l,null);g.fillStyle='#9aa0a6';g.fillRect(x+7,y+4,1,7);}},
  {wall:[72,74,84],wv:.1,lit:.3,draw:(g,ge,x,y,l)=>{win(g,ge,x+2,y+2,5,10,[110,140,172],l,null);win(g,ge,x+9,y+2,5,10,[110,140,172],l&&Math.random()<.6,null);}},
  {wall:[206,172,122],lit:.25,ledge:'rgba(150,120,80,0.8)',draw:(g,ge,x,y,l)=>{win(g,ge,x+4,y+3,8,8,[60,80,105],l,'#7a5c3c');g.fillStyle='#5a4a3a';g.fillRect(x+3,y+11,10,1);}},
  {wall:[236,186,196],wv:.06,lit:.25,draw:(g,ge,x,y,l)=>{win(g,ge,x+4,y+2,8,8,[70,95,125],l,'#fff');g.fillStyle='#f6f6f6';g.fillRect(x+2,y+10,12,2);g.fillStyle='#9a9a9a';for(let i=x+2;i<x+14;i+=2)g.fillRect(i,y+8,1,2);}},
  {wall:[60,120,100],wv:.06,lit:.2,draw:(g,ge,x,y,l)=>{for(let i=0;i<2;i++)win(g,ge,x+1+i*8,y+1,6,12,[(110+Math.random()*30)|0,(190+Math.random()*30)|0,170],l&&Math.random()<.6,null);g.fillStyle='#d8efe6';g.fillRect(x,y+13,16,1);}},
  {wall:[200,190,170],wv:.05,lit:.25,ledge:'rgba(190,150,60,0.9)',draw:(g,ge,x,y,l)=>{win(g,ge,x+5,y+2,6,10,[50,60,80],l,'#b8902e');g.fillStyle='#b8902e';g.fillRect(x+1,y,1,14);g.fillRect(x+14,y,1,14);}},
];
function facadeMat(st){const W=128,H=112,c=makeCanvas(W,H),g=c.getContext('2d'),e=makeCanvas(W,H),ge=e.getContext('2d');
  ge.fillStyle='#000';ge.fillRect(0,0,W,H);noiseRect(g,0,0,W,H,st.wall,st.wv||0.1);
  if(st.mortar){g.fillStyle='rgba(60,40,30,0.35)';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1);}
  for(let f=0;f<8;f++)for(let b=0;b<8;b++)st.draw(g,ge,b*16,f*14,Math.random()<st.lit);
  if(st.ledge){g.fillStyle=st.ledge;for(let f=0;f<8;f++)g.fillRect(0,f*14+13,W,1);}
  return new THREE.MeshLambertMaterial({map:toTex(c),emissiveMap:toTex(e),emissive:0xffffff,emissiveIntensity:0.85});}
const FACADES=STYLES.map(facadeMat);
function shopMat(wall,sign){const c=makeCanvas(16,16),g=c.getContext('2d'),e=makeCanvas(16,16),ge=e.getContext('2d');
  ge.fillStyle='#000';ge.fillRect(0,0,16,16);noiseRect(g,0,0,16,16,wall,0.1);noiseRect(g,1,1,14,2,sign,0.1);
  noiseRect(g,1,5,14,11,[150,170,180],0.15);noiseRect(g,6,7,4,9,[70,80,90],0.1);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(1,5,14,1);
  ge.fillStyle='rgb(110,85,50)';ge.fillRect(1,5,5,11);ge.fillRect(10,5,5,11);ge.fillStyle='rgb(120,100,60)';ge.fillRect(1,1,14,2);
  return new THREE.MeshLambertMaterial({map:toTex(c),emissiveMap:toTex(e),emissive:0xffffff,emissiveIntensity:0.8});}
const SHOPMATS=[shopMat([200,190,170],[200,50,40]),shopMat([90,90,98],[40,120,200]),shopMat([180,110,80],[60,160,70]),shopMat([230,226,218],[230,150,30])];
const towerParts=STYLES.map(()=>[]),shopParts=SHOPMATS.map(()=>[]),bdParts=STYLES.map(()=>[]);
const glowMat=new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0xffb860,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0});

// ---------- semáforos ----------
const TL={t:0};
const mkTL=c=>new THREE.MeshLambertMaterial({color:0x222222,emissive:c,emissiveIntensity:0});
const TLM={NS:{R:mkTL(0xff2020),Y:mkTL(0xffb000),G:mkTL(0x20ff50)},EW:{R:mkTL(0xff2020),Y:mkTL(0xffb000),G:mkTL(0x20ff50)}};
// NS = trânsito que anda no eixo Z; EW = no eixo X. Ciclo de 20 s.
function lightState(axis){const t=TL.t%20;if(axis==='NS')return t<8?'G':t<10?'Y':'R';return t>=10&&t<18?'G':t>=18?'Y':'R';}
// pedestre atravessando ao longo de X cruza trânsito NS: pode quando NS está vermelho e ainda falta tempo
function pedCanCross(alongX){const t=TL.t%20;return alongX?(t>=10&&t<16.5):(t<6.5);}
function updateTrafficLights(dt){TL.t+=dt;for(const ax of['NS','EW']){const s=lightState(ax);for(const k of['R','Y','G'])TLM[ax][k].emissiveIntensity=s===k?1.6:0;}}
function trafficPole(px,pz){inst(MAT.post,px,2.4,pz,0.22,4.8,0.22);inst(MAT.post,px,4.9,pz,0.62,1.55,0.62);
  [[0,0.32,'NS'],[0,-0.32,'NS'],[0.32,0,'EW'],[-0.32,0,'EW']].forEach(([ox,oz,ax])=>{
    [['R',5.35],['Y',4.9],['G',4.45]].forEach(([k,y])=>inst(TLM[ax][k],px+ox,y,pz+oz,ox?0.06:0.32,0.3,ox?0.32:0.06,false));});
  colliders.push(aabb(px,pz,0.2));}

// ---------- prédios ----------
const AWN=[0xc0392b,0x2e86de,0x27ae60,0xe67e22,0x8e44ad,0x16a085];
function addBuilding(x0,z0,w,d,floors,style,exposed){
  const cx=x0+w/2,cz=z0+d/2,base=0.15,gh=4,th=floors*3.5,si=Math.floor(rnd()*SHOPMATS.length);
  shopParts[si].push({geo:worldBox(w,gh,d,4,4),x:cx,y:base+gh/2,z:cz});
  towerParts[style].push({geo:worldBox(w,th,d,32,28),x:cx,y:base+gh+th/2,z:cz});
  const top=base+gh+th;
  inst(MAT.cornice,cx,base+gh,cz,w+0.4,0.35,d+0.4,false);
  inst(MAT.cornice,cx,top+0.3,z0+0.15,w,0.6,0.3);inst(MAT.cornice,cx,top+0.3,z0+d-0.15,w,0.6,0.3);
  inst(MAT.cornice,x0+0.15,top+0.3,cz,0.3,0.6,d);inst(MAT.cornice,x0+w-0.15,top+0.3,cz,0.3,0.6,d);
  const n=ri(1,3);for(let i=0;i<n;i++)inst(MAT.ac,x0+rr(2.5,w-2.5),top+0.6,z0+rr(2.5,d-2.5),rr(1.5,3),1.2,rr(1.5,3));
  if(rnd()<0.35&&w>8&&d>8){const tx=x0+rr(3,w-3),tz=z0+rr(3,d-3);inst(MAT.tank,tx,top+2,tz,2.4,2.6,2.4);inst(MAT.post,tx,top+0.4,tz,1.8,0.8,1.8);}
  const am=M(pick(AWN));
  exposed.forEach(s=>{if(s==='N')inst(am,cx,3.4,z0-0.7,w-1,0.18,1.4);if(s==='S')inst(am,cx,3.4,z0+d+0.7,w-1,0.18,1.4);
    if(s==='W')inst(am,x0-0.7,3.4,cz,1.4,0.18,d-1);if(s==='E')inst(am,x0+w+0.7,3.4,cz,1.4,0.18,d-1);});
  if(exposed.length&&rnd()<0.3){const s=pick(exposed);faceQuad(graffitiParts[ri(0,GRAFFITI.length-1)],s,x0,z0,w,d,2.0,Math.min(w-2,6.5),2.4,0.06);}
  if(floors>=9&&exposed.length&&rnd()<0.32){const s=pick(exposed),[dx,dz]=SIDE_DIR[s],cx2=x0+w/2+dx*(w/2-1.2),cz2=z0+d/2+dz*(d/2-1.2),tx=-dz,tz=dx;
    faceQuadAt(adParts[ri(0,ADS.length-1)],cx2,top+4.4,cz2,8,3,SIDE_ROT[s]);
    inst(MAT.post,cx2-dx*0.12,top+4.4,cz2-dz*0.12,dx?0.15:8.2,3.2,dx?8.2:0.15);inst(MAT.post,cx2+tx*3-dx*0.4,top+1.6,cz2+tz*3-dz*0.4,0.25,3.2,0.25);inst(MAT.post,cx2-tx*3-dx*0.4,top+1.6,cz2-tz*3-dz*0.4,0.25,3.2,0.25);}
  if(exposed.length&&rnd()<0.35){const s=pick(exposed),[dx,dz]=SIDE_DIR[s],px=x0+w/2+dx*(w/2+0.55),pz=z0+d/2+dz*(d/2+0.55),L=Math.min(w,d)-3;
    inst(M(0x6b4423,'trunk'),px,0.4,pz,dx?0.6:L,0.5,dx?L:0.6);const fc=pick([0xff4f8a,0xffe14d,0xff7a2e,0xb05cff,0xffffff]);
    for(let i=-L/2+0.4;i<L/2;i+=0.8)inst(M(i%1.6<0.8?fc:0x3a9a3a),px+(dx?0:i),0.75,pz+(dx?i:0),0.4,0.3,0.4,false);}
  colliders.push({minX:x0,maxX:x0+w,minZ:z0,maxZ:z0+d});buildRects.push([x0,z0,w,d]);}
// adesivos planos (grafite/outdoor) agrupados por textura numa malha só
const graffitiParts=GRAFFITI.map(()=>[]),adParts=ADS.map(()=>[]);
function faceQuadAt(list,x,y,z,w,h,ry){const g=new THREE.PlaneGeometry(w,h);g.rotateY(ry);g.translate(x,y,z);list.push(g);}
function faceQuad(list,side,x0,z0,w,d,y,qw,qh,off){const [dx,dz]=SIDE_DIR[side];faceQuadAt(list,x0+w/2+dx*(w/2+off),y,z0+d/2+dz*(d/2+off),qw,qh,SIDE_ROT[side]);}
function mergePlanes(list){const P=[],N=[],U=[];for(const g of list){const n=g.index?g.toNonIndexed():g,p=n.attributes.position.array,nn=n.attributes.normal.array,u=n.attributes.uv.array;
    for(let i=0;i<p.length;i++)P.push(p[i]);for(let i=0;i<nn.length;i++)N.push(nn[i]);for(let i=0;i<u.length;i++)U.push(u[i]);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.computeBoundingSphere();return geo;}
const adMats=ADS.map(t=>new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.25}));
function exposedOf(p){const ex=[];if(p[1]===0)ex.push('N');if(p[1]+p[3]===32)ex.push('S');if(p[0]===0)ex.push('W');if(p[0]+p[2]===32)ex.push('E');return ex;}
function placeParts(X,Z,parts){parts.forEach(p=>{const area=p[2]*p[3];const floors=area>=1024?ri(16,30):area>=512?ri(7,20):ri(3,14);
  const style=floors>16?pick([2,3,4,7,8]):ri(0,STYLES.length-1);addBuilding(X+p[0],Z+p[1],p[2],p[3],floors,style,exposedOf(p));});}
function layoutBlock(cx,cz){const r=rnd();let parts;
  if(r<0.16)parts=[[0,0,32,32]];
  else if(r<0.42)parts=rnd()<.5?[[0,0,16,32],[16,0,16,32]]:[[0,0,32,16],[0,16,32,16]];
  else if(r<0.74)parts=[[0,0,16,16],[16,0,16,16],[0,16,16,16],[16,16,16,16]];
  else{parts=[[0,0,16,32],[16,0,16,16],[16,16,16,16]];if(rnd()<.5)parts=parts.map(p=>[32-p[0]-p[2],p[1],p[2],p[3]]);}
  placeParts(cx-16,cz-16,parts);}

// ---------- lojas / casa ----------
const SPECIAL_LAYOUT={E:{s:[16,8,16,16],o:[[0,0,16,32],[16,0,16,8],[16,24,16,8]]},W:{s:[0,8,16,16],o:[[16,0,16,32],[0,0,16,8],[0,24,16,8]]},
  S:{s:[8,16,16,16],o:[[0,0,32,16],[0,16,8,16],[24,16,8,16]]},N:{s:[8,0,16,16],o:[[0,16,32,16],[0,0,8,16],[24,0,8,16]]}};
const SIDE_ROT={E:Math.PI/2,W:-Math.PI/2,S:0,N:Math.PI},SIDE_DIR={E:[1,0],W:[-1,0],S:[0,1],N:[0,-1]};
function facePlane(w,h,mat,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m;}
function addSpecial(sp,cx,cz){
  const L=SPECIAL_LAYOUT[sp.side],X=cx-16,Z=cz-16;placeParts(X,Z,L.o);
  const [sx,sz,w,d]=L.s,x0=X+sx,z0=Z+sz,bx=x0+w/2,bz=z0+d/2,[dx,dz]=SIDE_DIR[sp.side],ry=SIDE_ROT[sp.side],tx=dz,tz=dx;
  const h=sp.type==='house'?8:sp.type==='mechanic'?7.5:sp.type==='apart'?24.6:sp.type==='ferraz'?62:sp.type==='penthouse'?44:sp.type==='police'?8:sp.type==='club'?8:9.5,low=M(sp.col,'stone'),up=sp.type==='house'?FACADES[5]:sp.type==='apart'?FACADES[6]:sp.type==='ferraz'?FACADES[2]:sp.type==='penthouse'?FACADES[7]:sp.type==='club'?FACADES[4]:FACADES[3];
  solid.push(addMesh(worldBox(w,4.6,d,4,4),[low,low,MAT.roof,MAT.roof,low,low],bx,0.15+2.3,bz));
  solid.push(addMesh(worldBox(w,h-4.6,d,32,28),[up,up,MAT.roof,MAT.roof,up,up],bx,0.15+4.6+(h-4.6)/2,bz));
  inst(MAT.cornice,bx,h+0.45,z0+0.15,w,0.6,0.3);inst(MAT.cornice,bx,h+0.45,z0+d-0.15,w,0.6,0.3);inst(MAT.cornice,x0+0.15,h+0.45,bz,0.3,0.6,d);inst(MAT.cornice,x0+w-0.15,h+0.45,bz,0.3,0.6,d);
  const fx=bx+dx*(w/2)+dx*0.03,fz=bz+dz*(d/2)+dz*0.03;
  const glass=M(0x9cc4dc,'paint',{emissive:0x5a4a30,emissiveIntensity:0.7});
  if(sp.type==='mechanic'){facePlane(9,4.2,M(0x15181c),fx,0.15+2.1,fz,ry);for(let i=0;i<4;i++)inst(M(0x1a1a1a),fx+dx*1.5+tx*(6.5+i*0.1),0.4+i*0.5,fz+dz*1.5+tz*(6.5),0.9,0.45,0.9);}
  else{facePlane(2.4,3.2,M(0x1a2230),fx,0.15+1.6,fz,ry);
    if(sp.type!=='house'){facePlane(4,2.6,glass,fx+tx*3.6,0.15+1.9,fz+tz*3.6,ry);facePlane(4,2.6,glass,fx-tx*3.6,0.15+1.9,fz-tz*3.6,ry);}
    else{facePlane(2.2,1.6,glass,fx+tx*4,0.15+2.2,fz+tz*4,ry);facePlane(2.2,1.6,glass,fx-tx*4,0.15+2.2,fz-tz*4,ry);
      inst(M(0x3a5a8c),fx+dx*2.2+tx*2.6,0.75,fz+dz*2.2+tz*2.6,0.4,0.5,0.4);inst(M(0x666666),fx+dx*2.2+tx*2.6,0.3,fz+dz*2.2+tz*2.6,0.1,0.6,0.1);}}
  const sc='#'+sp.col.toString(16).padStart(6,'0'),st=textTex(sp.name,640,96,sc,'#ffffff',{border:'#ffffff',bw:6,font:'900 46px "Arial Black", Arial'});
  facePlane(sp.type==='house'?6:12,sp.type==='house'?1:1.8,new THREE.MeshLambertMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0.35}),fx+dx*0.05,sp.type==='house'?4.1:5.6,fz+dz*0.05,ry);
  inst(M(sp.col),fx+dx*0.7,3.95,fz+dz*0.7,dx?1.4:w-2,0.16,dz?1.4:w-2);
  colliders.push({minX:x0,maxX:x0+w,minZ:z0,maxZ:z0+d});shopRects.push([x0,z0,w,d,sp.col,sp.type]);
  SHOPS_AT[sp.type]={type:sp.type,name:sp.name,x:bx+dx*(w/2+1.8),z:bz+dz*(d/2+1.8),face:Math.atan2(-dx,-dz),clerk:{x:bx+dx*(w/2+0.7)+tx*2.4,z:bz+dz*(d/2+0.7)+tz*2.4},col:sp.col};
  if(!['house','apart','ferraz','police','penthouse'].includes(sp.type))POIS.push({type:'shop',x:bx+dx*(w/2+0.5),z:bz+dz*(d/2+0.5),shop:sp.type});}
// mansão: jardim, sebes, colunas, chafariz
function addMansion(sp,cx,cz){
  addMesh(worldBox(32,0.1,32,2),MAT.grass,cx,0.2,cz,false);addMesh(worldBox(3,0.12,15,2),MAT.stone,cx,0.22,cz-12.5,false);
  const hedge=M(0x2f6b2a,'leaves');
  [[-9.75,-16.4,13.5,0.9],[9.75,-16.4,13.5,0.9],[0,16.4,33,0.9],[-16.4,0,0.9,33],[16.4,0,0.9,33]].forEach(([x,z,w,d])=>{inst(hedge,cx+x,0.9,cz+z,w,1.5,d);colliders.push({minX:cx+x-w/2,maxX:cx+x+w/2,minZ:cz+z-d/2,maxZ:cz+z+d/2});});
  inst(MAT.cornice,cx-3.2,1.4,cz-16.4,0.9,2.5,0.9);inst(MAT.cornice,cx+3.2,1.4,cz-16.4,0.9,2.5,0.9);
  const wall=M(0xf0ece2,'stone'),bz=cz+3,w=22,d=16,h=9.5;
  solid.push(addMesh(worldBox(w,h,d,4,4),[wall,wall,MAT.roof,MAT.roof,wall,wall],cx,0.15+h/2,bz));
  for(let f=0;f<2;f++)for(let i=-4;i<=4;i++){if(f===0&&Math.abs(i)<1)continue;facePlane(1.4,2.2,M(0x7fa8c8,'paint',{emissive:0x5a4a30,emissiveIntensity:0.6}),cx+i*2.3,2.4+f*4,bz-d/2-0.03,Math.PI);}
  facePlane(2.6,3.6,M(0x5a3418,'trunk'),cx,2,bz-d/2-0.03,Math.PI);
  inst(MAT.cornice,cx,h+0.5,bz,w+0.6,0.6,d+0.6);inst(MAT.cornice,cx,6.6,bz-d/2-1.6,17,0.5,3.4);
  for(let i=-3;i<=3;i++){if(i===0)continue;inst(M(0xfaf8f2,'stone'),cx+i*2.6,3.3,bz-d/2-2.8,0.6,6.4,0.6);colliders.push(aabb(cx+i*2.6,bz-d/2-2.8,0.35));}
  inst(MAT.cornice,cx,0.35,bz-d/2-1,6,0.4,2);
  [[0,-2.8,6,0.6],[0,2.8,6,0.6],[-2.8,0,0.6,6],[2.8,0,0.6,6]].forEach(b=>inst(MAT.cornice,cx+b[0]+6,0.6,cz-11+b[1],b[2],0.9,b[3]));inst(MAT.fountainWater,cx+6,0.75,cz-11,5,0.1,5,false);inst(M(0xd4af37),cx+6,1.6,cz-11,0.7,2.2,0.7);
  colliders.push(aabb(cx+6,cz-11,3.2));colliders.push({minX:cx-w/2,maxX:cx+w/2,minZ:bz-d/2,maxZ:bz+d/2});shopRects.push([cx-w/2,bz-d/2,w,d,0xf0ece2,'mansion']);
  for(let i=0;i<6;i++)palm(cx+pick([-13,-11,11,13]),cz+rr(-12,12));
  SHOPS_AT.mansion={type:'mansion',name:'Mansão do Barão',x:cx,z:bz-d/2-1.2,face:0,clerk:null,col:0xf0ece2};}
const SHELTERS=[];   // abrigos de chuva (pontos de ônibus, toldos)
function busStop(cx,cz,side){const [dx,dz]=SIDE_DIR[side],tx=-dz,tz=dx,x=cx+dx*19+tx*-3,z=cz+dz*19+tz*-3,glass=M(0x9cc4dc,'paint',{emissive:0x101820});SHELTERS.push({x:x-dx*0.2,z:z-dz*0.2,n:0,map:'porto'});
  inst(MAT.post,x,2.6,z,tx?3.4:1.6,0.12,tx?1.6:3.4);inst(glass,x-dx*0.7,1.4,z-dz*0.7,tx?3.2:0.08,2.2,tx?0.08:3.2,false);
  inst(MAT.post,x+tx*1.6-dx*0.7,1.3,z+tz*1.6-dz*0.7,0.12,2.6,0.12);inst(MAT.post,x-tx*1.6-dx*0.7,1.3,z-tz*1.6-dz*0.7,0.12,2.6,0.12);
  inst(M(0x1a5fd0),x+tx*2.3,2.4,z+tz*2.3,tx?0.7:0.08,0.5,tx?0.08:0.7);inst(MAT.post,x+tx*2.3,1.2,z+tz*2.3,0.08,2.4,0.08);
  bench(x,z,dx!==0,Math.atan2(-dx,-dz));}

// ---------- vegetação / mobiliário ----------
function lamp(x,z){lampPos.push([x,z]);inst(MAT.post,x,0.3,z,0.42,0.6,0.42);inst(MAT.post,x,2.7,z,0.22,5.2,0.22);inst(MAT.post,x,5.45,z,0.75,0.14,0.75);inst(MAT.lamp,x,5.1,z,0.58,0.55,0.58,false);colliders.push(aabb(x,z,0.25));}
function tree(x,z){inst(MAT.trunk,x,1.6,z,0.45,3.2,0.45);inst(MAT.leaves,x,3.9,z,2.8,2.2,2.8);inst(MAT.leaves,x,5.4,z,1.8,1.0,1.8);colliders.push(aabb(x,z,0.3));}
function palm(x,z){const lean=rnd()*Math.PI*2;let tx=x,tz=z;const n=ri(6,8);
  for(let i=0;i<n;i++){tx=x+Math.sin(lean)*i*i*0.02;tz=z+Math.cos(lean)*i*i*0.02;inst(MAT.trunk,tx,i+0.65,tz,0.5-i*0.02,1.02,0.5-i*0.02);}
  const top=n+0.2;inst(MAT.palm,tx,top+0.2,tz,1,0.6,1);
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+rnd()*0.3,L=rr(2.6,3.4);inst(MAT.palm,tx+Math.sin(a)*L*0.45,top-0.25,tz+Math.cos(a)*L*0.45,0.7,0.16,L,true,a,0.45);}
  colliders.push(aabb(x,z,0.3));}
function bench(x,z,alongZ,face){const fx=-Math.sin(face),fz=-Math.cos(face);inst(MAT.bench,x,0.65,z,alongZ?0.7:2.2,0.18,alongZ?2.2:0.7);
  inst(MAT.bench,x-fx*0.32,0.98,z-fz*0.32,alongZ?0.12:2.2,0.5,alongZ?2.2:0.12);
  for(const o of[-0.9,0.9])inst(MAT.post,x+(alongZ?0:o),0.35,z+(alongZ?o:0),alongZ?0.6:0.12,0.5,alongZ?0.12:0.6);
  const b={x,z,face,used:null};BENCHES.push(b);POIS.push({type:'bench',x,z,bench:b});colliders.push(aabb(x,z,0.5));}
function addHotdog(x,z,ry,vendor){const g=new THREE.Group();g.position.set(x,0.15,z);g.rotation.y=ry;
  addMesh(G(2.2,1,1.1),M(0xf4f4f4),0,0.75,0,true,true,g);addMesh(G(2.22,0.25,1.12),M(0xd0302a),0,1.12,0,false,false,g);
  addMesh(G(0.15,0.5,0.5),M(0x1a1a1a),-0.9,0.25,0,false,false,g);addMesh(G(0.15,0.5,0.5),M(0x1a1a1a),0.9,0.25,0,false,false,g);
  addMesh(G(0.08,1.6,0.08),M(0x888888),0,2.0,0,false,false,g);addMesh(G(2.8,0.12,2.8),M(0xf2c230),0,2.8,0,true,false,g);addMesh(G(1.6,0.14,1.6),M(0xd0302a),0,2.9,0,false,false,g);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.45),new THREE.MeshLambertMaterial({map:textTex('HOT DOG',256,64,'#d0302a','#fff'),emissive:0x441111}));sg.position.set(0,0.75,-0.56);sg.rotation.y=Math.PI;g.add(sg);
  scene.add(g);colliders.push(aabb(x,z,1.0));
  const fx=-Math.sin(ry),fz=-Math.cos(ry),hd={x,z,ry,cust:{x:x+fx*1.7,z:z+fz*1.7},vend:{x:x-fx*1.2,z:z-fz*1.2},vendor:vendor||null,ent:null,busy:null};
  HOTDOGS.push(hd);POIS.push({type:'hotdog',x:hd.cust.x,z:hd.cust.z,hd});}

// ---------- objetos derrubáveis ----------
const SIGN_TEX={v50:(()=>{const c=makeCanvas(64,64),g=c.getContext('2d');g.fillStyle='#ccc';g.fillRect(0,0,64,64);g.fillStyle='#d01010';g.beginPath();g.arc(32,32,30,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(32,32,22,0,7);g.fill();g.fillStyle='#111';g.font='900 26px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('50',32,34);return new THREE.CanvasTexture(c);})(),
  noPark:(()=>{const c=makeCanvas(64,64),g=c.getContext('2d');g.fillStyle='#ccc';g.fillRect(0,0,64,64);g.fillStyle='#d01010';g.beginPath();g.arc(32,32,30,0,7);g.fill();g.fillStyle='#1a5fd0';g.beginPath();g.arc(32,32,22,0,7);g.fill();g.strokeStyle='#d01010';g.lineWidth=7;g.beginPath();g.moveTo(16,16);g.lineTo(48,48);g.stroke();return new THREE.CanvasTexture(c);})()};
function makeProp(type){const g=new THREE.Group();
  if(type==='hydrant'){const r=M(0xd62828);addMesh(G(0.36,0.62,0.36),r,0,0.31,0,true,false,g);addMesh(G(0.26,0.14,0.26),r,0,0.69,0,false,false,g);addMesh(G(0.6,0.12,0.12),M(0xb51f1f),0,0.42,0,false,false,g);}
  else if(type==='bin'){addMesh(G(0.6,0.9,0.6),M(0x2f7d32),0,0.45,0,true,false,g);addMesh(G(0.66,0.08,0.66),M(0x1f5a22),0,0.94,0,false,false,g);}
  else{addMesh(G(0.1,2.6,0.1),M(0x8a8f96),0,1.3,0,true,false,g);const gr=M(0xbbbbbb);
    const f=new THREE.Mesh(G(0.85,0.85,0.06),[gr,gr,gr,gr,new THREE.MeshLambertMaterial({map:type==='sign50'?SIGN_TEX.v50:SIGN_TEX.noPark}),gr]);f.position.y=2.45;f.castShadow=true;g.add(f);}
  return g;}
function addProp(type,x,z,ry){const g=makeProp(type);g.position.set(x,0.15,z);g.rotation.y=ry||0;scene.add(g);
  props.push({g,type,home:{x,z,ry:ry||0},vel:new THREE.Vector3(),spin:new THREE.Vector3(),state:'idle',t:0,r:type==='bin'?0.45:type==='hydrant'?0.3:0.2,spray:0});}
function knockProp(p,vx,vz,sp){if(p.state!=='idle')return;p.state='fly';p.t=0;p.vel.set(vx,3+sp*0.25,vz);p.spin.set((Math.random()-0.5)*10,(Math.random()-0.5)*8,(Math.random()-0.5)*10);
  if(p.type==='hydrant'){p.spray=14;}noiseHit(0,0.25,900,0.25,1.6);beep(220,0.06,'square',0.06);}
function updateProps(dt){const cx=camera.position.x,cz=camera.position.z;
  for(const p of props){const g=p.g,near=Math.abs(g.position.x-cx)<95&&Math.abs(g.position.z-cz)<95;g.visible=near;
    if(p.state==='fly'){p.t+=dt;p.vel.y-=20*dt;g.position.addScaledVector(p.vel,dt);g.rotation.x+=p.spin.x*dt;g.rotation.y+=p.spin.y*dt;g.rotation.z+=p.spin.z*dt;
      const gy=groundY(g.position.x,g.position.z);if(g.position.y<=gy){g.position.y=gy;p.vel.y*=-0.3;p.vel.x*=0.6;p.vel.z*=0.6;p.spin.multiplyScalar(0.5);
        if(Math.abs(p.vel.y)<1.2&&p.t>0.3){p.state='down';p.t=0;g.rotation.set(Math.PI/2,g.rotation.y,0);g.position.y=gy+0.2;}}}
    else if(p.state==='down'){p.t+=dt;if(p.t>50&&!near){p.state='idle';g.position.set(p.home.x,0.15,p.home.z);g.rotation.set(0,p.home.ry,0);}}
    if(p.spray>0){p.spray-=dt;if(near&&Math.random()<0.85)spawnFx('water',p.home.x+(Math.random()-0.5)*0.3,0.6,p.home.z+(Math.random()-0.5)*0.3,(Math.random()-0.5)*1.4,7+Math.random()*3,(Math.random()-0.5)*1.4,1.3,0.18,0.1,12);}}}

// ---------- marcações das ruas ----------
function markings(){const W=MAT.white,Y=MAT.yellow;
  for(const r of ROADS)for(let i=0;i<ROADS.length-1;i++){const a=ROADS[i]+HRW,b=ROADS[i+1]-HRW,mid=(a+b)/2,L=b-a-7;
    inst(Y,mid,0.02,r-0.18,L,0.04,0.14,false);inst(Y,mid,0.02,r+0.18,L,0.04,0.14,false);inst(Y,r-0.18,0.02,mid,0.14,0.04,L,false);inst(Y,r+0.18,0.02,mid,0.14,0.04,L,false);
    for(let x=a+5;x<b-6;x+=4){inst(W,x+1,0.02,r-4,2,0.04,0.14,false);inst(W,x+1,0.02,r+4,2,0.04,0.14,false);inst(W,r-4,0.02,x+1,0.14,0.04,2,false);inst(W,r+4,0.02,x+1,0.14,0.04,2,false);}
    for(let k=-7;k<=7;k++){inst(W,a+1.5,0.02,r+k,2.6,0.04,0.5,false);inst(W,b-1.5,0.02,r+k,2.6,0.04,0.5,false);inst(W,r+k,0.02,a+1.5,0.5,0.04,2.6,false);inst(W,r+k,0.02,b-1.5,0.5,0.04,2.6,false);}
    if(rnd()<0.6){const mh=M(0xffffff,'manhole'),o=rr(-14,14),l=pick([-6,-2.2,2.2,6]);inst(mh,mid+o,0.025,r+l,1.1,0.04,1.1,false);inst(mh,r+l,0.025,mid-o,1.1,0.04,1.1,false);}
    inst(W,b-3.3,0.02,r+4,0.45,0.04,7.6,false);inst(W,a+3.3,0.02,r-4,0.45,0.04,7.6,false);inst(W,r-4,0.02,b-3.3,7.6,0.04,0.45,false);inst(W,r+4,0.02,a+3.3,7.6,0.04,0.45,false);}}

function addPark(cx,cz){addMesh(worldBox(32,0.1,32,2),MAT.grass,cx,0.2,cz,false);addMesh(worldBox(32,0.12,3,2),MAT.sidewalk,cx,0.21,cz,false);addMesh(worldBox(3,0.12,32,2),MAT.sidewalk,cx,0.215,cz,false);
  [[0,-2.8,6,0.6],[0,2.8,6,0.6],[-2.8,0,0.6,6],[2.8,0,0.6,6]].forEach(b=>inst(MAT.cornice,cx+b[0],0.6,cz+b[1],b[2],0.9,b[3]));
  inst(MAT.fountainWater,cx,0.75,cz,5,0.1,5,false);inst(MAT.cornice,cx,1.3,cz,0.8,2.2,0.8);inst(MAT.cornice,cx,2.4,cz,2.2,0.3,2.2);inst(MAT.fountainWater,cx,2.6,cz,1.8,0.12,1.8,false);
  colliders.push(aabb(cx,cz,3.2));
  for(let i=0;i<10;i++){let x,z;do{x=rr(-14,14);z=rr(-14,14);}while(Math.abs(x)<4||Math.abs(z)<4);tree(cx+x,cz+z);}
  bench(cx-7,cz-2.6,false,Math.PI);bench(cx+7,cz-2.6,false,Math.PI);bench(cx-7,cz+2.6,false,0);bench(cx+7,cz+2.6,false,0);
  parkRects.push([cx-16,cz-16,32,32]);}

function blockFurniture(cx,cz,bi,sp){
  const E=[{n:'N',f:t=>[cx+t,cz-19.2]},{n:'S',f:t=>[cx+t,cz+19.2]},{n:'W',f:t=>[cx-19.2,cz+t]},{n:'E',f:t=>[cx+19.2,cz+t]}];
  E.forEach(e=>{for(const t of[-12,0,12]){if(sp&&sp.side===e.n&&t===0)continue;const [x,z]=e.f(t);lamp(x,z);}
    for(const t of[-6,6]){if(sp&&sp.side===e.n)continue;if(rnd()<.45){const [x,z]=e.f(t);if(bi===4&&e.n==='E')palm(x,z);else tree(x,z);}}});
  const eh=pick(E),[hx,hz]=eh.f(pick([-15,15]));addProp('hydrant',hx,hz,0);
  for(let i=0;i<2;i++){const e=pick(E);if(sp&&sp.side===e.n)continue;const [x,z]=e.f(pick([-9,9]));addProp('bin',x,z,0);}
  const es=pick(E);if(es!==eh){const [x,z]=es.f(pick([-15.6,15.6]));addProp(rnd()<.5?'sign50':'signP',x,z,SIDE_ROT[es.n]);}}

function backdrop(x0,z0,w,d,h,style){bdParts[style].push({geo:worldBox(w,h,d,32,28),x:x0+w/2,y:h/2,z:z0+d/2});bdRects.push([x0,z0,w,d]);}

let boat=null,water=null;
function buildWorld(){
  // chão e calçadas
  addMesh(worldBox(CITY*2,0.3,CITY*2,4),MAT.asphalt,0,-0.15,0,false);
  addMesh(new THREE.BoxGeometry(1400,0.1,1400),M(0x77736c),-560,-0.4,0,false);
  BLOCKC.forEach(cx=>BLOCKC.forEach(cz=>addMesh(worldBox(40,0.15,40,2),rnd()<0.3?MAT.paver:MAT.sidewalk,cx,0.075,cz,false)));
  addMesh(worldBox(302,0.15,6,2),MAT.sidewalk,-3,0.075,-151,false);addMesh(worldBox(302,0.15,6,2),MAT.sidewalk,-3,0.075,151,false);
  addMesh(worldBox(6,0.15,296,2),MAT.sidewalk,-151,0.075,0,false);
  addMesh(worldBox(22,1,700,4),new THREE.MeshLambertMaterial({map:TEX.calcadao}),159,-0.35,0,false);
  markings();
  BLOCKC.forEach((cx,bi)=>BLOCKC.forEach((cz,bj)=>{const key=bi+','+bj,sp=SPECIAL[key];
    if(PARKS[key])addPark(cx,cz);else if(sp&&sp.type==='mansion')addMansion(sp,cx,cz);else if(sp&&sp.type==='rodoviaria')addRodoviaria(sp,cx,cz);else if(sp)addSpecial(sp,cx,cz);else layoutBlock(cx,cz);
    blockFurniture(cx,cz,bi,sp);
    if(rnd()<0.4){const sides=['N','S','E','W'].filter(s=>!sp||s!==sp.side);busStop(cx,cz,pick(sides));}}));
  // calçadão da praia
  for(let z=-340;z<=340;z+=16)lamp(149.2,z);
  for(let z=-336;z<=340;z+=12)palm(167.2,z);
  for(let z=-144;z<=144;z+=24)if(rnd()<.6&&Math.abs(z+6-70)>5&&Math.abs(z+6)>8)palm(150.8,z+6);
  for(let z=-345;z<=345;z+=2.5)if(Math.abs(z-100)>1.7)inst(MAT.stone,169.6,0.65,z,0.22,1.0,0.22);
  // guarda-corpo com passagem para o trapiche (z≈100)
  for(const [z0,z1] of[[-350,98.6],[101.4,350]]){inst(MAT.stone,169.6,1.2,(z0+z1)/2,0.3,0.14,z1-z0);inst(MAT.stone,169.6,0.7,(z0+z1)/2,0.12,0.1,z1-z0);}
  for(let z=-130;z<=130;z+=40){bench(165.2,z,true,-Math.PI/2);addProp('bin',165.2,z+3,0);}
  for(let z=-140;z<=140;z+=70)addProp('hydrant',150.3,z+20,0);
  for(let x=-140;x<=140;x+=28){lamp(x,-149.2);lamp(x,149.2);}for(let z=-112;z<=112;z+=28)lamp(-149.2,z);
  // semáforos em todos os cruzamentos
  for(const x of ROADS)for(const z of ROADS){trafficPole(x+HRW+0.9,z-HRW-0.9);trafficPole(x-HRW-0.9,z+HRW+0.9);}
  // carrinhos de cachorro-quente
  addHotdog(130.2,-8,Math.PI/2,'ze');addHotdog(12.5,51.5,0,null);addHotdog(151.6,70,-Math.PI/2,null);addHotdog(-48,74.8,0,null);addHotdog(-56+8,-56+18.8,0,null);
  // horizonte ao redor
  for(let x=-158;x>-275;x-=28)for(let z=-300;z<300;z+=28){if(rnd()<.12)continue;const w=4*ri(3,6),d=4*ri(3,6),fl=ri(5,16)+Math.floor((-x-150)/10);backdrop(x-28+(28-w)*rnd(),z+(28-d)*rnd(),w,d,fl*3.5,ri(0,5));}
  for(let z=-158;z>-275;z-=28)for(let x=-158;x+28<=148;x+=28){if(rnd()<.12)continue;const w=4*ri(3,6),d=4*ri(3,6),fl=ri(5,16)+Math.floor((-z-150)/10);backdrop(x+(28-w)*rnd(),z-28+(28-d)*rnd(),w,d,fl*3.5,ri(0,5));}
  for(let z=158;z<275;z+=28)for(let x=-158;x+28<=148;x+=28){if(rnd()<.12)continue;const w=4*ri(3,6),d=4*ri(3,6),fl=ri(5,16)+Math.floor((z-150)/10);backdrop(x+(28-w)*rnd(),z+(28-d)*rnd(),w,d,fl*3.5,ri(0,5));}
  backdrop(-40,-300,32,32,130,2);backdrop(-36,-296,24,24,158,2);backdrop(-31,-291,14,14,180,3);inst(MAT.post,-24,206,-284,1.4,50,1.4,false);
  for(let i=0;i<34;i++){const w=4*ri(5,9);backdrop(rr(460,640),rr(-480,440),w,w,3.5*ri(12,46),pick([2,3,4,0,2]));}
  // água, ponte e barco
  TEX.water.repeat.set(400,400);
  water=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),new THREE.MeshPhongMaterial({map:TEX.water,shininess:90,specular:0x7a5530}));
  water.rotation.x=-Math.PI/2;water.position.set(SHORE+800,-0.6,0);water.receiveShadow=true;scene.add(water);
  (function(){const z=-240;addMesh(worldBox(300,1.4,13,2),MAT.stone,320,13,z,false,false);
    inst(MAT.stone,320,14.3,z-6.2,300,1.2,0.3,false);inst(MAT.stone,320,14.3,z+6.2,300,1.2,0.3,false);
    for(let x=185;x<470;x+=30){inst(MAT.stone,x,6,z-4.5,2.4,13.2,2.4,false);inst(MAT.stone,x,6,z+4.5,2.4,13.2,2.4,false);}
    for(let x=172;x<470;x+=10){inst(MAT.lamp,x,15.4,z-6.2,0.4,0.4,0.4,false);inst(MAT.lamp,x,15.4,z+6.2,0.4,0.4,0.4,false);}})();
  boat=new THREE.Group();
  [[0,0.3,0,5,1.8,16,0xf4f4f4],[0,0.3,-9.3,3.4,1.8,2.6,0xf4f4f4],[0,1.9,1,4,1.4,10,0xf8f8f8],[0,1.9,1,4.05,0.5,9.6,0x24344a],[0,3.1,2,3,1.1,5.5,0xf8f8f8],[0,3.1,2,3.05,0.4,5,0x24344a],[0,-0.3,0,5.05,0.4,16.05,0x1a3a6a]].forEach(b=>addMesh(G(b[3],b[4],b[5]),M(b[6]),b[0],b[1],b[2],true,false,boat));
  boat.position.set(230,-0.3,120);scene.add(boat);
  // malhas unificadas
  STYLES.forEach((s,i)=>{if(towerParts[i].length){const m=new THREE.Mesh(mergeBoxes(towerParts[i]),[FACADES[i],MAT.roof]);m.castShadow=m.receiveShadow=true;scene.add(m);solid.push(m);}
    if(bdParts[i].length){const m=new THREE.Mesh(mergeBoxes(bdParts[i]),[FACADES[i],MAT.roof]);scene.add(m);}});
  graffitiParts.forEach((l,i)=>{if(l.length){const m=new THREE.Mesh(mergePlanes(l),new THREE.MeshLambertMaterial({map:GRAFFITI[i],transparent:true,alphaTest:0.25}));scene.add(m);}});
  adParts.forEach((l,i)=>{if(l.length){const m=new THREE.Mesh(mergePlanes(l),adMats[i]);scene.add(m);}});
  SHOPMATS.forEach((sm,i)=>{if(shopParts[i].length){const m=new THREE.Mesh(mergeBoxes(shopParts[i]),[sm,MAT.roof]);m.castShadow=m.receiveShadow=true;scene.add(m);solid.push(m);}});
  flushInst(portoGroup);
  lampGlowIM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),glowMat,lampPos.length);
  lampGlowIM.frustumCulled=false;lampGlowIM.renderOrder=1;lampGlowIM.count=0;scene.add(lampGlowIM);
}
// brilho dos postes: só desenha os que estão perto da câmera e só quando acesos (economiza muito na placa de vídeo)
let lampGlowIM=null,glowT=0;const glowD=new THREE.Object3D();
function updateLampGlow(dt){if(!lampGlowIM)return;lampGlowIM.visible=glowMat.opacity>0.02;if(!lampGlowIM.visible)return;glowT-=dt;if(glowT>0)return;glowT=0.4;
  const cx=camera.position.x,cz=camera.position.z;let n=0;
  for(const p of lampPos){if(Math.abs(p[0]-cx)>75||Math.abs(p[1]-cz)>75)continue;glowD.position.set(p[0],0.17,p[1]);glowD.scale.set(10,1,10);glowD.updateMatrix();lampGlowIM.setMatrixAt(n++,glowD.matrix);}
  lampGlowIM.count=n;lampGlowIM.instanceMatrix.needsUpdate=true;}
