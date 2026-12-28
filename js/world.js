'use strict';
// ===================== MUNDO: cidade, ruas, semáforos, lojas, objetos =====================
const BH=20,RW=16,HRW=8;
const BLOCKC=[-112,-56,0,56,112],ROADS=[-140,-84,-28,28,84,140];
const CITY=148,OUTER=154,SHORE=170;
const PRAÇA_PORTO={x:-28,start:28,end:84,name:'Praça dos Navegantes'};
function praçaOcupaRua(x,z){
  return Math.abs(x-PRAÇA_PORTO.x)<HRW&&z>PRAÇA_PORTO.start+HRW&&z<PRAÇA_PORTO.end-HRW;
}
function praçaFechaAresta(a,b){
  return a.x===PRAÇA_PORTO.x&&b.x===a.x&&Math.min(a.z,b.z)===PRAÇA_PORTO.start&&Math.max(a.z,b.z)===PRAÇA_PORTO.end;
}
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
function isRoad(x,z){if(praçaOcupaRua(x,z))return false;if(Math.abs(x)<=CITY&&Math.abs(z)<=CITY){for(const r of ROADS){if(Math.abs(x-r)<HRW||Math.abs(z-r)<HRW)return true;}}return false;}
function groundY(x,z){const r=regionOf(x,z);if(r==='vila')return vilaHeight(x,z);if(r==='sertao')return 0;return isRoad(x,z)?0:0.15;}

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
function updateTrafficLights(dt){TL.t+=dt;updatePedSignals();for(const ax of['NS','EW']){const s=lightState(ax);for(const k of['R','Y','G'])TLM[ax][k].emissiveIntensity=s===k?1.6:0;}}
function trafficPole(px,pz){inst(MAT.post,px,2.4,pz,0.22,4.8,0.22);inst(MAT.post,px,4.9,pz,0.62,1.55,0.62);
  [[0,0.32,'NS'],[0,-0.32,'NS'],[0.32,0,'EW'],[-0.32,0,'EW']].forEach(([ox,oz,ax])=>{
    [['R',5.35],['Y',4.9],['G',4.45]].forEach(([k,y])=>inst(TLM[ax][k],px+ox,y,pz+oz,ox?0.06:0.32,0.3,ox?0.32:0.06,false));});
  colliders.push(aabb(px,pz,0.2));}

// semáforo de braço projetado (como os de verdade): coluna na esquina à direita de quem chega, braço por cima da pista,
// um grupo focal sobre cada faixa virado para os carros, repetidor baixo na coluna e foco de pedestre para a faixa.
const PEDT={stop:canvasTex(16,16,g=>{g.fillStyle='#120606';g.fillRect(0,0,16,16);g.fillStyle='#ff3a2a';g.fillRect(5,3,6,8);g.fillRect(4,6,1,4);g.fillRect(11,5,1,5);g.fillRect(6,11,4,2);}),
  walk:canvasTex(16,16,g=>{g.fillStyle='#04120a';g.fillRect(0,0,16,16);g.fillStyle='#3dff7a';g.fillRect(7,2,2,2);g.fillRect(6,5,3,5);g.fillRect(5,10,2,4);g.fillRect(9,10,2,4);g.fillRect(4,6,2,1);g.fillRect(9,6,2,3);})};
const PEDM={X:{stop:new THREE.MeshBasicMaterial({map:PEDT.stop}),walk:new THREE.MeshBasicMaterial({map:PEDT.walk})},Z:{stop:new THREE.MeshBasicMaterial({map:PEDT.stop}),walk:new THREE.MeshBasicMaterial({map:PEDT.walk})}};
const TLHOUSE=M(0x1c1c1c),TLBACK=M(0x111111),TLSTRIPE=M(0xf2c200);
function signalHead(ax,x,y,z,fx,fz,big){// fx,fz = para onde o foco olha
  const s=big?1:0.72,along=Math.abs(fx)>0.5;// along: cabeçote "olha" em x
  inst(TLBACK,x-fx*0.03,y,z-fz*0.03,along?0.04:0.62*s,1.42*s,along?0.62*s:0.04);
  inst(TLSTRIPE,x-fx*0.025,y,z-fz*0.025,along?0.045:0.66*s,1.46*s,along?0.66*s:0.045,false);
  inst(TLHOUSE,x,y,z,along?0.3*s:0.42*s,1.18*s,along?0.42*s:0.3*s);
  [['R',0.36],['Y',0],['G',-0.36]].forEach(([k,dy])=>{inst(TLM[ax][k],x+fx*0.16*s,y+dy*s,z+fz*0.16*s,along?0.03:0.27*s,0.27*s,along?0.27*s:0.03,false);
    inst(TLHOUSE,x+fx*0.26*s,y+dy*s+0.16*s,z+fz*0.26*s,along?0.22*s:0.32*s,0.03,along?0.32*s:0.22*s,false);});}
function trafficMasts(X,Z){
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){// sentido de quem chega
    const fromX=X-dx*30,fromZ=Z-dz*30;if(Math.abs(fromX)>CITY||Math.abs(fromZ)>CITY||praçaOcupaRua(fromX,fromZ))continue;// não há rua chegando de fora
    const rx=-dz,rz=dx,ax=dx?'EW':'NS',c=HRW+1.5,px=X-dx*c+rx*c,pz=Z-dz*c+rz*c,H=5.9;
    comAncoraPorto(px,pz,()=>{
    inst(MAT.post,px,H/2,pz,0.26,H,0.26);inst(MAT.post,px,0.25,pz,0.5,0.5,0.5);// coluna e base
    const L=c-0.6,mx=px-rx*L/2,mz=pz-rz*L/2;inst(MAT.post,mx,H-0.12,mz,Math.abs(rx)?L:0.16,0.16,Math.abs(rz)?L:0.16);// braço sobre a pista
    inst(MAT.post,px-rx*1.6,H-0.7,pz-rz*1.6,Math.abs(rx)?2.2:0.07,0.07,Math.abs(rz)?2.2:0.07,true,0,0);// mão-francesa
    for(const off of[6,2.2]){const hx=X-dx*c+rx*off,hz=Z-dz*c+rz*off;inst(MAT.post,hx,H-0.4,hz,0.06,0.5,0.06,false);signalHead(ax,hx,H-1.3,hz,-dx,-dz,true);}
    signalHead(ax,px-dx*0.25,3.0,pz-dz*0.25,-dx,-dz,false);// repetidor na coluna
    // foco de pedestre: atravessa a rua de quem chega (perpendicular a ela), olhando para a esquina do outro lado
    const crossAlongX=!dx,ped=PEDM[crossAlongX?'X':'Z'],ffx=crossAlongX?-rx:0,ffz=crossAlongX?0:-rz,ox=px+ffx*0.22,oz=pz+ffz*0.22;
    inst(TLHOUSE,ox,2.35,oz,ffx?0.22:0.36,0.8,ffx?0.36:0.22);inst(ped.stop,ox+ffx*0.12,2.55,oz+ffz*0.12,ffx?0.02:0.28,0.28,ffx?0.28:0.02,false);inst(ped.walk,ox+ffx*0.12,2.17,oz+ffz*0.12,ffx?0.02:0.28,0.28,ffx?0.28:0.02,false);
    colliders.push(aabb(px,pz,0.25));});}}
function updatePedSignals(){const t=TL.t%20;for(const k of['X','Z']){const can=pedCanCross(k==='X'),carRed=lightState(k==='X'?'NS':'EW')==='R',blink=!can&&carRed&&(t*2.5%2)<1;
  PEDM[k].walk.color.setScalar(can?1:0.12);PEDM[k].stop.color.setScalar(can?0.12:(carRed?(blink?1:0.25):1));}}

// ---------- prédios ----------
const AWN=[0xc0392b,0x2e86de,0x27ae60,0xe67e22,0x8e44ad,0x16a085];
// Fachadas verticais se mantêm rígidas. Nos lotes de esquina, seu canto
// girado pode cortar a rua que foi curvada, embora a antiga caixa física
// esteja fora dela. Recuamos só o necessário, no lote original, e usamos
// as mesmas dimensões para a decoração e as colisões.
function loteLivreDaRuaPorto(x,z,w,d,exposed=[],toldo=0){
  const cx=x+w/2,cz=z+d/2,p=portoTraçado(cx,cz),n=portoTraçado(cx,cz+.1);
  const h=Math.atan2(n.x-p.x,n.z-p.z),c=Math.cos(h),s=Math.sin(h);
  const pad=k=>exposed.includes(k)?toldo:.22;
  // Distância do centro da quadra até o canto desenhado mais avançado: diz quanta calçada sobra na frente dele.
  const qx=quadraPerto(cx),qz=quadraPerto(cz);
  const avanço=(mx,mz)=>{let v=0;for(let t=-1;t<=1;t+=.25)for(const [a,b] of [[t,-1],[t,1],[-1,t],[1,t]]){
    const u=a*(w/2-mx),k=b*(d/2-mz),o=portoOrigem(p.x+c*u+s*k,p.z+c*k-s*u);v=Math.max(v,Math.abs(o.x-qx),Math.abs(o.z-qz));}return v;};
  function livre(mx,mz){
    const left=-w/2+mx-pad('W'),right=w/2-mx+pad('E');
    const back=-d/2+mz-pad('N'),front=d/2-mz+pad('S');
    const road=(u,v)=>{
      const a=portoOrigem(p.x+c*u+s*v,p.z+c*v-s*u);
      return trafficRoad(a.x,a.z);
    };
    // Cobertura submétrica das bordas do volume, incluindo a projeção do toldo.
    const nx=Math.ceil((right-left)/.4),nz=Math.ceil((front-back)/.4);
    for(let i=0;i<=nx;i++)if(road(lerp(left,right,i/nx),back)||road(lerp(left,right,i/nx),front))return false;
    for(let i=1;i<nz;i++)if(road(left,lerp(back,front,i/nz))||road(right,lerp(back,front,i/nz)))return false;
    return !road(0,0);
  }
  // Do menor corte para o maior; se nenhum deixar a calçada pedida, aceita um pouco menos.
  const cortes=[],até=v=>Math.max(0,Math.min(4,(v-5)/2));
  for(let a=0;a<=até(w);a+=.5)for(let b=0;b<=até(d);b+=.5)cortes.push([a,b,avanço(a,b)]);
  cortes.sort((a,b)=>(w-2*b[0])*(d-2*b[1])-(w-2*a[0])*(d-2*a[1]));
  for(const calçada of [CALCADA.PIOR,CALCADA.PIOR-.5,CALCADA.LIVRE,-20])for(const [a,b,v] of cortes)
    if(20-v>=calçada&&livre(a,b))return [x+a,z+b,w-2*a,d-2*b];
  return [x,z,w,d]; // não mover um marco ou apagar a fachada se não couber
}
function addBuilding(x0,z0,w,d,floors,style,exposed){
  [x0,z0,w,d]=loteLivreDaRuaPorto(x0,z0,w,d,exposed,1.55);
  const cx=x0+w/2,cz=z0+d/2,base=0.15,gh=4,th=floors*3.5,si=Math.floor(rnd()*SHOPMATS.length);
  comAncoraPorto(cx,cz,()=>{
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
  ocuparLote(x0,z0,w,d);buildRects.push([x0,z0,w,d]);});}
// adesivos planos (grafite/outdoor) agrupados por textura numa malha só
const graffitiParts=GRAFFITI.map(()=>[]),adParts=ADS.map(()=>[]);
function faceQuadAt(list,x,y,z,w,h,ry){const g=new THREE.PlaneGeometry(w,h);g.rotateY(ry);g.translate(x,y,z);g.userData.portoAnchor=ancoraCenarioPorto??{x,z};list.push(g);}
function faceQuad(list,side,x0,z0,w,d,y,qw,qh,off){const [dx,dz]=SIDE_DIR[side];faceQuadAt(list,x0+w/2+dx*(w/2+off),y,z0+d/2+dz*(d/2+off),qw,qh,SIDE_ROT[side]);}
function mergePlanes(list,porto=false){const P=[],N=[],U=[],A=[];for(const g of list){const n=g.index?g.toNonIndexed():g,p=n.attributes.position.array,nn=n.attributes.normal.array,u=n.attributes.uv.array;
    for(let i=0;i<p.length;i++)P.push(p[i]);for(let i=0;i<nn.length;i++)N.push(nn[i]);for(let i=0;i<u.length;i++)U.push(u[i]);
    if(porto){const anchor=g.userData.portoAnchor;for(let i=0;i<p.length;i+=3)A.push(anchor.x,anchor.z);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(porto)geo.setAttribute('portoAnchor',new THREE.Float32BufferAttribute(A,2));geo.computeBoundingSphere();return geo;}
const adMats=ADS.map(t=>new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.25}));
function exposedOf(p){const ex=[];if(p[1]===0)ex.push('N');if(p[1]+p[3]===32)ex.push('S');if(p[0]===0)ex.push('W');if(p[0]+p[2]===32)ex.push('E');return ex;}
function placeParts(X,Z,parts){parts.forEach(p=>{const area=p[2]*p[3];const floors=area>=1024?ri(16,30):area>=512?ri(7,20):ri(3,14);
  const style=floors>16?pick([2,3,4,7,8]):ri(0,STYLES.length-1);const l=loteRecuado(p);addBuilding(X+l[0],Z+l[1],l[2],l[3],floors,style,exposedOf(p));});}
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
function facePlane(w,h,mat,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return objetoComAncoraPorto(m);}
// lojas de rua maiores (lote 24 x 20) com fachada de verdade: vitrine inteira com caixilhos e o interior aparecendo,
// porta dupla de vidro, porta de enrolar, toldo listrado com sanefa, letreiro em caixa, placa bandeira, vasos e ar-condicionado.
const SHOP_TYPES=new Set(['clothes','barber','guns','market']);
const BIG_LAYOUT={S:{s:[4,12,24,20],o:[[0,0,32,12]]},N:{s:[4,0,24,20],o:[[0,20,32,12]]},E:{s:[12,4,20,24],o:[[0,0,12,32]]},W:{s:[0,4,20,24],o:[[20,0,12,32]]}};
function shopInteriorTex(type,col){return canvasTex(256,128,g=>{const c='#'+col.toString(16).padStart(6,'0');
  const wall={clothes:'#f3e6ee',barber:'#eef3f5',guns:'#2b2d30',market:'#f4f1e6'}[type]||'#eee';g.fillStyle=wall;g.fillRect(0,0,256,128);
  g.fillStyle='rgba(255,250,220,.9)';for(let x=20;x<256;x+=58)g.fillRect(x,4,30,4);// luminárias
  g.fillStyle='#8a8478';g.fillRect(0,112,256,16);g.fillStyle='rgba(0,0,0,.12)';for(let x=0;x<256;x+=16)g.fillRect(x,112,1,16);// piso
  const R=k=>{let a=k*9301+49297;return()=>{a=(a*9301+49297)%233280;return a/233280;};},r=R(type.length*31);
  if(type==='clothes'){for(let k=0;k<4;k++){const x0=10+k*62;g.fillStyle='#777';g.fillRect(x0,40,50,2);for(let i=0;i<8;i++){g.fillStyle=['#e84393','#2e86de','#f1c40f','#27ae60','#111','#fff','#e67e22','#8e44ad'][(i+k)%8];g.fillRect(x0+2+i*6,42,5,26);}}
    for(const x of[60,190]){g.fillStyle='#e8e8e8';g.fillRect(x,48,10,8);g.fillStyle=c;g.fillRect(x-4,56,18,26);g.fillStyle='#333';g.fillRect(x-2,82,6,26);g.fillRect(x+6,82,6,26);}}
  else if(type==='barber'){for(let k=0;k<3;k++){const x0=24+k*80;g.fillStyle='#9fd0e8';g.fillRect(x0,22,48,36);g.fillStyle='#fff';g.fillRect(x0+4,26,6,28);g.fillStyle='#b3001b';g.fillRect(x0+10,70,28,22);g.fillRect(x0+12,58,24,14);g.fillStyle='#333';g.fillRect(x0+20,92,8,20);}
    g.fillStyle='#d01010';for(let y=10;y<100;y+=12)g.fillRect(4,y,8,6);}
  else if(type==='guns'){for(let row=0;row<3;row++)for(let i=0;i<7;i++){g.fillStyle='#111';g.fillRect(14+i*34,18+row*24,26,5);g.fillRect(14+i*34,23+row*24,6,8);}
    g.fillStyle='#5a3a22';g.fillRect(0,88,256,24);g.fillStyle='#9ab';g.fillRect(0,86,256,3);g.fillStyle='#c0392b';g.fillRect(100,8,56,10);}
  else{for(let k=0;k<4;k++){const x0=6+k*62;g.fillStyle='#bbb';for(let y=30;y<108;y+=19)g.fillRect(x0,y+14,54,3);for(let y=30;y<108;y+=19)for(let i=0;i<9;i++){g.fillStyle=['#e74c3c','#f1c40f','#3498db','#2ecc71','#e67e22','#9b59b6','#ecf0f1'][Math.floor(r()*7)];g.fillRect(x0+1+i*6,y+2,5,12);}}
    g.fillStyle='#e8f4ff';g.fillRect(232,26,22,86);g.fillStyle='#d01010';g.fillRect(88,8,80,14);g.fillStyle='#fff';g.font='bold 11px Arial';g.fillText('OFERTAS',104,19);}});}
function shopFront(sp,fx,fz,dx,dz,tx,tz,ry,F){
  const P=(u,n)=>[fx+tx*u+dx*n,fz+tz*u+dz*n],box=(m,u,v,n,su,sv,sn,cast)=>{const [x,z]=P(u,n);inst(m,x,v,z,Math.abs(tx)*su+Math.abs(dx)*sn,sv,Math.abs(tz)*su+Math.abs(dz)*sn,cast);};
  const plane=(w,h,m,u,v,n,rot)=>{const [x,z]=P(u,n);return facePlane(w,h,m,x,v,z,rot===undefined?ry:rot);};
  const col=sp.col,dark=M(0x26292c),metal=M(0x9aa0a6),granite=M(0x3b3836,'stone'),trimC=M(new THREE.Color(col).multiplyScalar(0.55).getHex()),G0=0.15,W=F-1.4;
  // pilastras e embasamento
  box(trimC,-(F/2-0.3),G0+2.25,0.1,0.6,4.5,0.24);box(trimC,F/2-0.3,G0+2.25,0.1,0.6,4.5,0.24);box(granite,0,G0+0.25,0.07,W,0.5,0.14);
  // vitrine: interior iluminado + vidro com reflexo + caixilhos
  const it=shopInteriorTex(sp.type,col);plane(W,3.15,new THREE.MeshLambertMaterial({map:it,emissive:0xffffff,emissiveMap:it,emissiveIntensity:0.28,color:0xd8d8d8}),0,G0+0.5+1.58,0.03);
  const refl=canvasTex(64,32,g=>{const gr=g.createLinearGradient(0,0,64,32);gr.addColorStop(0,'rgba(255,255,255,0.35)');gr.addColorStop(0.35,'rgba(255,255,255,0.05)');gr.addColorStop(0.55,'rgba(255,255,255,0.25)');gr.addColorStop(0.7,'rgba(255,255,255,0.02)');gr.addColorStop(1,'rgba(200,230,255,0.15)');g.fillStyle=gr;g.fillRect(0,0,64,32);},true);
  plane(W,3.15,new THREE.MeshBasicMaterial({map:refl,transparent:true,depthWrite:false}),0,G0+0.5+1.58,0.07);
  for(let u=-W/2;u<=W/2+0.01;u+=W/6)if(Math.abs(u)>1.3||Math.abs(u)>W/2-0.1)box(dark,u,G0+2.07,0.1,0.1,3.15,0.1,false);
  box(dark,0,G0+0.55,0.1,W,0.1,0.12,false);box(dark,0,G0+3.1,0.1,W,0.08,0.12,false);box(dark,0,G0+3.67,0.1,W,0.12,0.14,false);
  // porta dupla de vidro no centro
  plane(2.2,2.75,new THREE.MeshLambertMaterial({color:0x2a3a44,emissive:0x1a2228,transparent:true,opacity:0.85}),0,G0+1.4,0.09);
  box(dark,-1.15,G0+1.4,0.11,0.12,2.8,0.14,false);box(dark,1.15,G0+1.4,0.11,0.12,2.8,0.14,false);box(dark,0,G0+1.4,0.11,0.06,2.8,0.12,false);box(dark,0,G0+2.82,0.11,2.42,0.12,0.14,false);
  box(metal,-0.2,G0+1.3,0.2,0.05,0.7,0.05,false);box(metal,0.2,G0+1.3,0.2,0.05,0.7,0.05,false);box(M(0x888888,'stone'),0,G0+0.05,0.35,2.8,0.1,0.6,false);
  // porta de enrolar recolhida + toldo listrado inclinado com sanefa e braços
  box(metal,0,G0+4.0,0.17,W+0.2,0.42,0.34);
  const cs='#'+col.toString(16).padStart(6,'0'),stripe=canvasTex(32,8,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#f6f2e8':cs;g.fillRect(i*4,0,4,8);}});stripe.wrapS=THREE.RepeatWrapping;stripe.repeat.set(Math.round(W/1.2),1);
  const awM=new THREE.MeshLambertMaterial({map:stripe}),a=0.3,proj=1.8;{const [x,z]=P(0,proj/2);const m=addMesh(new THREE.BoxGeometry(W-0.2,0.05,proj/Math.cos(a)),awM,x,G0+3.85-proj/2*Math.tan(a),z,true,true);m.rotation.order='YXZ';m.rotation.y=ry;m.rotation.x=a;}
  {const val=canvasTex(64,16,g=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#f6f2e8':cs;g.fillRect(i*4,0,4,11);}g.clearRect(0,11,64,5);g.fillStyle=cs;for(let i=0;i<8;i++){g.beginPath();g.arc(i*8+4,11,4,0,Math.PI);g.fill();}});val.wrapS=THREE.RepeatWrapping;val.repeat.set(Math.round(W/2.4),1);
   plane(W-0.2,0.38,new THREE.MeshLambertMaterial({map:val,transparent:true,side:THREE.DoubleSide}),0,G0+3.85-proj*Math.tan(a)-0.17,proj+0.02);}
  for(const u of[-W/2+0.4,W/2-0.4])box(dark,u,G0+3.4,proj/2,0.05,0.05,proj,false);
  // letreiro em caixa iluminado + spots
  box(M(0x1a1a1a),0,G0+5.35,0.2,F-3,1.75,0.4);const st=textTex(sp.name,768,96,cs,'#ffffff',{border:'#ffffff',bw:5,font:'900 52px "Arial Black", Arial'});
  plane(F-3.4,1.45,new THREE.MeshLambertMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0.5}),0,G0+5.35,0.41);
  for(const u of[-(F-3)/3,0,(F-3)/3]){box(dark,u,G0+6.45,0.45,0.05,0.05,0.9,false);box(M(0x222222,'',{emissive:0x664400}),u,G0+6.4,0.9,0.25,0.15,0.25,false);}
  // placa bandeira (perpendicular) para quem vem pela calçada
  {const word=sp.name.split(' ')[0],bt=textTex(word,256,128,'#ffffff',cs,{border:cs,bw:8,font:'900 60px "Arial Black", Arial'});const [x,z]=P(F/2-1.0,1.0);
   const bm=new THREE.MeshLambertMaterial({map:bt,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:0.35});facePlane(1.5,0.75,bm,x,G0+4.95,z,ry+Math.PI/2);facePlane(1.5,0.75,bm,x,G0+4.95,z,ry-Math.PI/2);box(dark,F/2-1.0,G0+5.38,0.5,0.05,0.05,1.0,false);}
  // vasos, número e ar-condicionado no andar de cima
  for(const u of[-(F/2-1.25),F/2-1.25]){box(M(0x7a7a7a,'stone'),u,G0+0.4,0.5,0.75,0.8,0.75);box(M(0xffffff,'leaves'),u,G0+1.15,0.5,0.85,0.75,0.85,false);}
  for(const u of[-F/3,F/4])box(M(0xe6e6e6),u,G0+7.2,0.25,0.9,0.6,0.5);}
function addSpecial(sp,cx,cz){
  const big=SHOP_TYPES.has(sp.type),L=(big?BIG_LAYOUT:SPECIAL_LAYOUT)[sp.side],X=cx-16,Z=cz-16;placeParts(X,Z,L.o);
  const [sx,sz,lw,ld]=loteRecuado(L.s),[x0,z0,w,d]=loteLivreDaRuaPorto(X+sx,Z+sz,lw,ld,[sp.side],big?1.1:1.55);
  const bx=x0+w/2,bz=z0+d/2,[dx,dz]=SIDE_DIR[sp.side],ry=SIDE_ROT[sp.side],tx=dz,tz=dx;
  comAncoraPorto(bx,bz,()=>{
  const h=sp.type==='house'?8:sp.type==='mechanic'?7.5:sp.type==='apart'?24.6:sp.type==='ferraz'?62:sp.type==='penthouse'?44:sp.type==='police'?8:sp.type==='club'?8:big?11:9.5,low=M(sp.col,'stone'),up=sp.type==='house'?FACADES[5]:sp.type==='apart'?FACADES[6]:sp.type==='ferraz'?FACADES[2]:sp.type==='penthouse'?FACADES[7]:sp.type==='club'?FACADES[4]:FACADES[3];
  solid.push(addMesh(worldBox(w,4.6,d,4,4),[low,low,MAT.roof,MAT.roof,low,low],bx,0.15+2.3,bz));
  solid.push(addMesh(worldBox(w,h-4.6,d,32,28),[up,up,MAT.roof,MAT.roof,up,up],bx,0.15+4.6+(h-4.6)/2,bz));
  inst(MAT.cornice,bx,h+0.45,z0+0.15,w,0.6,0.3);inst(MAT.cornice,bx,h+0.45,z0+d-0.15,w,0.6,0.3);inst(MAT.cornice,x0+0.15,h+0.45,bz,0.3,0.6,d);inst(MAT.cornice,x0+w-0.15,h+0.45,bz,0.3,0.6,d);
  const fx=bx+dx*(w/2)+dx*0.03,fz=bz+dz*(d/2)+dz*0.03;
  const glass=M(0x9cc4dc,'paint',{emissive:0x5a4a30,emissiveIntensity:0.7});
  if(sp.type==='mechanic'){facePlane(9,4.2,M(0x15181c),fx,0.15+2.1,fz,ry);for(let i=0;i<4;i++)inst(M(0x1a1a1a),fx+dx*1.5+tx*(6.5+i*0.1),0.4+i*0.5,fz+dz*1.5+tz*(6.5),0.9,0.45,0.9);}
  else if(big){shopFront(sp,fx,fz,dx,dz,tx,tz,ry,dx?d:w);}
  else{facePlane(2.4,3.2,M(0x1a2230),fx,0.15+1.6,fz,ry);
    if(sp.type!=='house'){facePlane(4,2.6,glass,fx+tx*3.6,0.15+1.9,fz+tz*3.6,ry);facePlane(4,2.6,glass,fx-tx*3.6,0.15+1.9,fz-tz*3.6,ry);}
    else{facePlane(2.2,1.6,glass,fx+tx*4,0.15+2.2,fz+tz*4,ry);facePlane(2.2,1.6,glass,fx-tx*4,0.15+2.2,fz-tz*4,ry);
      inst(M(0x3a5a8c),fx+dx*2.2+tx*2.6,0.75,fz+dz*2.2+tz*2.6,0.4,0.5,0.4);inst(M(0x666666),fx+dx*2.2+tx*2.6,0.3,fz+dz*2.2+tz*2.6,0.1,0.6,0.1);}}
  const sc='#'+sp.col.toString(16).padStart(6,'0'),st=textTex(sp.name,640,96,sc,'#ffffff',{border:'#ffffff',bw:6,font:'900 46px "Arial Black", Arial'});
  if(!big)facePlane(sp.type==='house'?6:12,sp.type==='house'?1:1.8,new THREE.MeshLambertMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0.35}),fx+dx*0.05,sp.type==='house'?4.1:5.6,fz+dz*0.05,ry);
  if(!big)inst(M(sp.col),fx+dx*0.7,3.95,fz+dz*0.7,dx?1.4:w-2,0.16,dz?1.4:w-2);
  ocuparLote(x0,z0,w,d);shopRects.push([x0,z0,w,d,sp.col,sp.type]);
  SHOPS_AT[sp.type]={type:sp.type,name:sp.name,x:bx+dx*(lw/2+1.8),z:bz+dz*(ld/2+1.8),face:Math.atan2(-dx,-dz),clerk:{x:bx+dx*(w/2+0.7)+tx*2.4,z:bz+dz*(d/2+0.7)+tz*2.4},col:sp.col};
  if(!['house','apart','ferraz','police','penthouse'].includes(sp.type))POIS.push({type:'shop',x:bx+dx*(w/2+0.5),z:bz+dz*(d/2+0.5),shop:sp.type});});}
// mansão: jardim, sebes, colunas, chafariz
function addMansion(sp,cx,cz){const B=LOTE-.45;// linha das sebes
  addSurface(worldBox(2*LOTE,0.1,2*LOTE,2),MAT.grass,cx,0.2,cz,false);addSurface(worldBox(3,0.12,LOTE-5,2),MAT.stone,cx,0.22,cz-(LOTE+5)/2,false);
  const hedge=M(0x2f6b2a,'leaves');
  [[-(B+3.1)/2,-B,B-3.1,0.9],[(B+3.1)/2,-B,B-3.1,0.9],[0,B,2*B,0.9],[-B,0,0.9,2*B],[B,0,0.9,2*B]].forEach(([x,z,w,d])=>{inst(hedge,cx+x,0.9,cz+z,w,1.5,d);colliders.push({minX:cx+x-w/2,maxX:cx+x+w/2,minZ:cz+z-d/2,maxZ:cz+z+d/2});});
  inst(MAT.cornice,cx-3.2,1.4,cz-B,0.9,2.5,0.9);inst(MAT.cornice,cx+3.2,1.4,cz-B,0.9,2.5,0.9);
  const wall=M(0xf0ece2,'stone'),bz=cz+4,w=22,d=16,h=9.5;
  comAncoraPorto(cx,bz,()=>{
  solid.push(addMesh(worldBox(w,h,d,4,4),[wall,wall,MAT.roof,MAT.roof,wall,wall],cx,0.15+h/2,bz));
  for(let f=0;f<2;f++)for(let i=-4;i<=4;i++){if(f===0&&Math.abs(i)<1)continue;facePlane(1.4,2.2,M(0x7fa8c8,'paint',{emissive:0x5a4a30,emissiveIntensity:0.6}),cx+i*2.3,2.4+f*4,bz-d/2-0.03,Math.PI);}
  facePlane(2.6,3.6,M(0x5a3418,'trunk'),cx,2,bz-d/2-0.03,Math.PI);
  inst(MAT.cornice,cx,h+0.5,bz,w+0.6,0.6,d+0.6);inst(MAT.cornice,cx,6.6,bz-d/2-1.6,17,0.5,3.4);
  for(let i=-3;i<=3;i++){if(i===0)continue;inst(M(0xfaf8f2,'stone'),cx+i*2.6,3.3,bz-d/2-2.8,0.6,6.4,0.6);colliders.push(aabb(cx+i*2.6,bz-d/2-2.8,0.35));}
  inst(MAT.cornice,cx,0.35,bz-d/2-1,6,0.4,2);
  [[0,-2.8,6,0.6],[0,2.8,6,0.6],[-2.8,0,0.6,6],[2.8,0,0.6,6]].forEach(b=>inst(MAT.cornice,cx+b[0]+6,0.6,cz-9.9+b[1],b[2],0.9,b[3]));inst(MAT.fountainWater,cx+6,0.75,cz-9.9,5,0.1,5,false);inst(M(0xd4af37),cx+6,1.6,cz-9.9,0.7,2.2,0.7);
  });
  colliders.push(aabb(cx+6,cz-9.9,3.2));ocuparLote(cx-w/2,bz-d/2,w,d);shopRects.push([cx-w/2,bz-d/2,w,d,0xf0ece2,'mansion']);
  for(let i=0;i<6;i++)palm(cx+pick([-12.4,-11.8,11.8,12.4]),cz+rr(-12,12));
  SHOPS_AT.mansion={type:'mansion',name:'Mansão do Barão',x:cx,z:bz-d/2-1.2,face:0,clerk:null,col:0xf0ece2};}
const SHELTERS=[];   // abrigos de chuva (pontos de ônibus, toldos)
function busStop(cx,cz,side){// abrigo grande: 6,4 m de frente, 2,4 m de fundo, banco comprido com 4 lugares, vidro atrás e dos lados, painel iluminado
  const [dx,dz]=SIDE_DIR[side],tx=-dz,tz=dx,x=cx+dx*18.55+tx*-3,z=cz+dz*18.55+tz*-3,glass=M(0x9cc4dc,'paint',{emissive:0x101820}),L=6.4,D=2.4,face=Math.atan2(-dx,-dz);
  return comAncoraPorto(x,z,()=>{
  const P=(u,n)=>[x+tx*u+dx*n,z+tz*u+dz*n],B=(m,u,v,n,su,sv,sn,cast)=>{const [px,pz]=P(u,n);inst(m,px,v,pz,Math.abs(tx)*su+Math.abs(dx)*sn,sv,Math.abs(tz)*su+Math.abs(dz)*sn,cast);};
  const col=(u,n,su,sn)=>{const [px,pz]=P(u,n),hx=(Math.abs(tx)*su+Math.abs(dx)*sn)/2,hz=(Math.abs(tz)*su+Math.abs(dz)*sn)/2;colliders.push({minX:px-hx,maxX:px+hx,minZ:pz-hz,maxZ:pz+hz});};
  const sh={x,z,n:0,map:'porto',dx,dz,tx,tz,L,D,face,seats:[],spots:[]};SHELTERS.push(sh);
  B(MAT.post,0,2.78,0,L+0.3,0.14,D+0.3);B(M(0x1a5fd0),0,2.66,D/2+0.12,L+0.3,0.32,0.06);B(M(0x1a5fd0),0,2.66,-D/2-0.12,L+0.3,0.32,0.06);// cobertura e testeira
  for(const u of[-L/2,L/2])for(const n of[-D/2+0.06,D/2-0.12]){B(MAT.post,u,1.4,n,0.12,2.8,0.12);col(u,n,0.14,0.14);}
  B(glass,0,1.4,-D/2+0.06,L-0.15,2.1,0.06,false);col(0,-D/2+0.06,L,0.1);// vidro do fundo
  for(const u of[-L/2,L/2]){B(glass,u,1.4,-D/2+0.7,0.06,2.1,1.25,false);col(u,-D/2+0.7,0.1,1.25);}
  const ad=canvasTex(32,48,g=>{g.fillStyle='#f6f6f6';g.fillRect(0,0,32,48);g.fillStyle='#e84393';g.fillRect(2,2,28,22);g.fillStyle='#fff';g.fillRect(6,8,20,3);g.fillRect(6,14,14,3);g.fillStyle='#222';g.fillRect(4,30,24,2);g.fillRect(4,35,18,2);g.fillStyle='#1a5fd0';g.fillRect(4,41,24,5);});
  B(new THREE.MeshLambertMaterial({map:ad,emissive:0xffffff,emissiveMap:ad,emissiveIntensity:0.5}),L/2-0.95,1.45,-D/2+0.1,1.3,1.8,0.08,false);
  // banco comprido (assento na altura do sentar dos bonecos) com encosto e pés
  B(MAT.bench,-0.75,0.6,-D/2+0.5,4.3,0.1,0.55);B(MAT.bench,-0.75,0.95,-D/2+0.2,4.3,0.45,0.08);for(const u of[-2.7,-0.75,1.2])B(MAT.post,u,0.3,-D/2+0.5,0.1,0.6,0.45);
  col(-0.75,-D/2+0.45,4.3,0.5);
  for(const u of[-2.35,-1.27,-0.2,0.87]){const [sx,sz]=P(u,-D/2+0.5);sh.seats.push({x:sx,z:sz,face,used:null});}
  for(const u of[-2.4,-1.2,0,1.2,2.4])for(const n of[0.35,0.95]){const [sx,sz]=P(u,n);sh.spots.push({x:sx,z:sz,used:null});}
  // placa do ponto com a linha
  // letreiro do ponto: poste afastado da cobertura e placa em dois andares (título e linha), com frente e verso, sem o poste cortando as letras
  B(MAT.post,L/2+1.35,1.4,D/2-0.25,0.08,2.8,0.08);col(L/2+1.35,D/2-0.25,0.1,0.1);
  {const [px,pz]=P(L/2+1.35,D/2-0.25),ry=Math.atan2(dx,dz),fx=Math.sin(ry),fz=Math.cos(ry);
    for(const f of[1,-1]){const yy=f>0?ry:ry+Math.PI,qx=px+fx*0.065*f,qz=pz+fz*0.065*f;
      signPlane(portoGroup,'PONTO DE ÔNIBUS',1.6,0.36,qx,2.86,qz,yy,'#1a5fd0','#fff');
      signPlane(portoGroup,'LINHA 230 · CIRCULAR',1.6,0.3,qx,2.54,qz,yy,'#f2c230','#1a1a1a');}}
  sh.roofMin={x:Math.min(...[P(-L/2,-D/2),P(L/2,D/2)].map(p=>p[0])),z:Math.min(...[P(-L/2,-D/2),P(L/2,D/2)].map(p=>p[1]))};sh.roofMax={x:Math.max(...[P(-L/2,-D/2),P(L/2,D/2)].map(p=>p[0])),z:Math.max(...[P(-L/2,-D/2),P(L/2,D/2)].map(p=>p[1]))};});}

// ---------- vegetação / mobiliário ----------
function lamp(x,z){lampPos.push([x,z]);inst(MAT.post,x,0.3,z,0.42,0.6,0.42);inst(MAT.post,x,2.7,z,0.22,5.2,0.22);inst(MAT.post,x,5.45,z,0.75,0.14,0.75);inst(MAT.lamp,x,5.1,z,0.58,0.55,0.58,false);colliders.push(aabb(x,z,0.25));}
function tree(x,z){inst(MAT.trunk,x,1.6,z,0.45,3.2,0.45);inst(MAT.leaves,x,3.9,z,2.8,2.2,2.8);inst(MAT.leaves,x,5.4,z,1.8,1.0,1.8);colliders.push(aabb(x,z,0.3));}
function palm(x,z){return comAncoraPorto(x,z,()=>{const lean=rnd()*Math.PI*2;let tx=x,tz=z;const n=ri(6,8);
  for(let i=0;i<n;i++){tx=x+Math.sin(lean)*i*i*0.02;tz=z+Math.cos(lean)*i*i*0.02;inst(MAT.trunk,tx,i+0.65,tz,0.5-i*0.02,1.02,0.5-i*0.02);}
  const top=n+0.2;inst(MAT.palm,tx,top+0.2,tz,1,0.6,1);
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+rnd()*0.3,L=rr(2.6,3.4);inst(MAT.palm,tx+Math.sin(a)*L*0.45,top-0.25,tz+Math.cos(a)*L*0.45,0.7,0.16,L,true,a,0.45);}
  colliders.push(aabb(x,z,0.3));});}
function bench(x,z,alongZ,face){return comAncoraPorto(x,z,()=>{const fx=-Math.sin(face),fz=-Math.cos(face);inst(MAT.bench,x,0.65,z,alongZ?0.7:2.2,0.18,alongZ?2.2:0.7);
  inst(MAT.bench,x-fx*0.32,0.98,z-fz*0.32,alongZ?0.12:2.2,0.5,alongZ?2.2:0.12);
  for(const o of[-0.9,0.9])inst(MAT.post,x+(alongZ?0:o),0.35,z+(alongZ?o:0),alongZ?0.6:0.12,0.5,alongZ?0.12:0.6);
  const b={x,z,face,used:null};BENCHES.push(b);POIS.push({type:'bench',x,z,bench:b});colliders.push(aabb(x,z,0.5));});}
function addHotdog(x,z,ry,vendor,cliente=1.35,dono=1.1){const g=new THREE.Group();registrarModeloRígido(g);g.position.set(x,0.15,z);g.rotation.y=ry;
  addMesh(G(2.2,1,1.1),M(0xf4f4f4),0,0.75,0,true,true,g);addMesh(G(2.22,0.25,1.12),M(0xd0302a),0,1.12,0,false,false,g);
  addMesh(G(0.15,0.5,0.5),M(0x1a1a1a),-0.9,0.25,0,false,false,g);addMesh(G(0.15,0.5,0.5),M(0x1a1a1a),0.9,0.25,0,false,false,g);
  addMesh(G(0.08,1.6,0.08),M(0x888888),0,2.0,0,false,false,g);addMesh(G(2.8,0.12,2.8),M(0xf2c230),0,2.8,0,true,false,g);addMesh(G(1.6,0.14,1.6),M(0xd0302a),0,2.9,0,false,false,g);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.45),new THREE.MeshLambertMaterial({map:textTex('HOT DOG',256,64,'#d0302a','#fff'),emissive:0x441111}));sg.position.set(0,0.75,-0.56);sg.rotation.y=Math.PI;g.add(sg);
  // dois banquinhos de plástico na lateral, fora do caminho de quem passa
  for(const lx of[1.65,2.2]){const lz=.4;addMesh(G(.36,.05,.36),M(0xd62828),lx,.46,lz,true,true,g);
    for(const a of[-.14,.14])for(const b of[-.14,.14])addMesh(G(.05,.44,.05),M(0xb51f1f),lx+a,.22,lz+b,false,false,g);
    colliders.push(aabb(x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry),.18));}
  scene.add(g);const s=Math.abs(Math.sin(ry)),c=Math.abs(Math.cos(ry)),hx=1.1*c+.56*s,hz=1.1*s+.56*c;colliders.push({minX:x-hx,maxX:x+hx,minZ:z-hz,maxZ:z+hz});
  const fx=-Math.sin(ry),fz=-Math.cos(ry),hd={x,z,ry,cust:{x:x+fx*cliente,z:z+fz*cliente},vend:{x:x-fx*dono,z:z-fz*dono},vendor:vendor||null,ent:null,busy:null,mesh:g};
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
function addProp(type,x,z,ry){const g=makeProp(type);g.position.set(x,0.15,z);g.rotation.y=ry||0;scene.add(g);registrarModeloRígido(g);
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
    instSurface(Y,mid,0.02,r-0.18,L,0.04,0.14,false);instSurface(Y,mid,0.02,r+0.18,L,0.04,0.14,false);instSurface(Y,r-0.18,0.02,mid,0.14,0.04,L,false);instSurface(Y,r+0.18,0.02,mid,0.14,0.04,L,false);
    for(let x=a+5;x<b-6;x+=4){instSurface(W,x+1,0.02,r-4,2,0.04,0.14,false);instSurface(W,x+1,0.02,r+4,2,0.04,0.14,false);instSurface(W,r-4,0.02,x+1,0.14,0.04,2,false);instSurface(W,r+4,0.02,x+1,0.14,0.04,2,false);}
    for(let k=-7;k<=7;k++){instSurface(W,a+1.5,0.02,r+k,2.6,0.04,0.5,false);instSurface(W,b-1.5,0.02,r+k,2.6,0.04,0.5,false);instSurface(W,r+k,0.02,a+1.5,0.5,0.04,2.6,false);instSurface(W,r+k,0.02,b-1.5,0.5,0.04,2.6,false);}
    if(rnd()<0.6){const mh=M(0xffffff,'manhole'),o=rr(-14,14),l=pick([-6,-2.2,2.2,6]);instSurface(mh,mid+o,0.025,r+l,1.1,0.04,1.1,false);if(!praçaOcupaRua(r+l,mid-o))instSurface(mh,r+l,0.025,mid-o,1.1,0.04,1.1,false);}
    instSurface(W,b-3.3,0.02,r+4,0.45,0.04,7.6,false);instSurface(W,a+3.3,0.02,r-4,0.45,0.04,7.6,false);instSurface(W,r-4,0.02,b-3.3,7.6,0.04,0.45,false);instSurface(W,r+4,0.02,a+3.3,7.6,0.04,0.45,false);}}

function faixasCruzamentos(){
  for(const [x,z] of [[28,28],[84,-84],[140,84]]){
    const half=6.7,paint=M(0xd5a622);
    for(const end of [-half,half]){
      instSurface(paint,x+end,.024,z,.13,.022,2*half,false);
      instSurface(paint,x,.024,z+end,2*half,.022,.13,false);
    }
    for(const offset of [-10,-5,0,5,10]){
      const a=Math.max(-half,-half-offset),b=Math.min(half,half-offset),mid=(a+b)/2;
      for(const side of [-1,1]){
        instSurface(paint,x+mid,.024,z+side*(mid+offset),.11,.022,(b-a)*Math.SQRT2,false,side*Math.PI/4);
      }
    }
  }
}

function construirPraçaPorto(){
  const {x,start,end,name}=PRAÇA_PORTO;
  const a=start+HRW,b=end-HRW,mid=(a+b)/2,L=b-a;
  addSurface(worldBox(16,.155,L,2),MAT.paver,x,.0775,mid,false);
  parkRects.push([x-8,a,16,L]);
  registrarPisoPorto(x-8,x+8,a,b,()=>.155);
  for(const z of [a+.9,b-.9]){
    for(let i=-7.2;i<=7.3;i+=1.45){
      inst(MAT.stone,x+i,.48,z,.27,.69,.27);
      colliders.push(aabb(x+i,z,.13));
    }
  }
  for(const side of [-1,1]){
    addSurface(worldBox(3.2,.19,L-8,2),MAT.grass,x+5*side,.095,mid,false,true);
    for(const z of [a+9,mid,b-9])tree(x+5*side,z);
    bench(x+2.9*side,mid,false,side*Math.PI/2);
  }
  signPlane(portoGroup,name,3.7,.62,x+5.7,2.65,a+2-.065,Math.PI,'#1e5368','#fff');
  inst(MAT.post,x+5.7,1.35,a+2,.08,2.7,.08);
}

function addPark(cx,cz){addSurface(worldBox(32,0.1,32,2),MAT.grass,cx,0.2,cz,false);addSurface(worldBox(32,0.12,3,2),MAT.sidewalk,cx,0.21,cz,false);addSurface(worldBox(3,0.12,32,2),MAT.sidewalk,cx,0.215,cz,false);
  [[0,-2.8,6,0.6],[0,2.8,6,0.6],[-2.8,0,0.6,6],[2.8,0,0.6,6]].forEach(b=>inst(MAT.cornice,cx+b[0],0.6,cz+b[1],b[2],0.9,b[3]));
  inst(MAT.fountainWater,cx,0.75,cz,5,0.1,5,false);inst(MAT.cornice,cx,1.3,cz,0.8,2.2,0.8);inst(MAT.cornice,cx,2.4,cz,2.2,0.3,2.2);inst(MAT.fountainWater,cx,2.6,cz,1.8,0.12,1.8,false);
  colliders.push(aabb(cx,cz,3.2));
  for(let i=0;i<10;i++){let x,z;do{x=rr(-14,14);z=rr(-14,14);}while(Math.abs(x)<4||Math.abs(z)<4);tree(cx+x,cz+z);}
  bench(cx-7,cz-2.6,false,Math.PI);bench(cx+7,cz-2.6,false,Math.PI);bench(cx-7,cz+2.6,false,0);bench(cx+7,cz+2.6,false,0);
  parkRects.push([cx-16,cz-16,32,32]);
  registrarPisoPorto(cx-16,cx+16,cz-16,cz+16,()=>.27);
  registrarPisoPorto(cx-1.5,cx+1.5,cz-16,cz+16,()=>.275);}

function blockFurniture(cx,cz,bi,sp){
  const E=[{n:'N',f:t=>[cx+t,cz-19.2]},{n:'S',f:t=>[cx+t,cz+19.2]},{n:'W',f:t=>[cx-19.2,cz+t]},{n:'E',f:t=>[cx+19.2,cz+t]}];
  E.forEach(e=>{for(const t of[-12,0,12]){if(sp&&sp.side===e.n&&t===0)continue;const [x,z]=e.f(t);if(!ruaReserva(x,z,1.4))lamp(x,z);}
    for(const t of[-6,6]){if(sp&&sp.side===e.n)continue;if(rnd()<.45){const [x,z]=e.f(t);if(ruaReserva(x,z,1.8))continue;if(bi===4&&e.n==='E')palm(x,z);else tree(x,z);}}});
  const eh=pick(E),[hx,hz]=eh.f(pick([-15,15]));if(!ruaReserva(hx,hz,1.3))addProp('hydrant',hx,hz,0);
  for(let i=0;i<2;i++){const e=pick(E);if(sp&&sp.side===e.n)continue;const [x,z]=e.f(pick([-9,9]));if(!ruaReserva(x,z,1.3))addProp('bin',x,z,0);}
  const es=pick(E);if(es!==eh){const [x,z]=es.f(pick([-15.6,15.6]));if(!ruaReserva(x,z,1.3))addProp(rnd()<.5?'sign50':'signP',x,z,SIDE_ROT[es.n]);}}

function backdrop(x0,z0,w,d,h,style){bdParts[style].push({geo:worldBox(w,h,d,32,28),x:x0+w/2,y:h/2,z:z0+d/2});bdRects.push([x0,z0,w,d]);}

let boat=null,water=null;
function buildWorld(){
  // chão e calçadas
  addSurface(worldBox(CITY*2,0.3,CITY*2,4),MAT.asphalt,0,-0.15,0,false);
  addSurface(new THREE.BoxGeometry(1400,0.1,1400,46,1,58),M(0x77736c),-560,-0.4,0,false);
  BLOCKC.forEach(cx=>BLOCKC.forEach(cz=>{
    const mat=rnd()<0.3?MAT.paver:MAT.sidewalk;
    if(!RUAS_LOTES.has(cx+','+cz))addSurface(worldBox(40,0.15,40,2),mat,cx,0.075,cz,false);
    else addSurface(worldBox(40,0.026,40,2),M(0xc4b99a,'chaoVila'),cx,-.002,cz,false);
  }));
  addSurface(worldBox(302,0.15,6,2),MAT.sidewalk,-3,0.075,-151,false);addSurface(worldBox(302,0.15,6,2),MAT.sidewalk,-3,0.075,151,false);
  addSurface(worldBox(6,0.15,296,2),MAT.sidewalk,-151,0.075,0,false);
  addSurface(worldBox(22,1,700,4),new THREE.MeshLambertMaterial({map:TEX.calcadao}),159,-0.35,0,false);
  markings();faixasCruzamentos();construirPraçaPorto();
  BLOCKC.forEach((cx,bi)=>BLOCKC.forEach((cz,bj)=>{const key=bi+','+bj,sp=SPECIAL[key];
    if(PARKS[key])addPark(cx,cz);else if(sp&&sp.type==='mansion')addMansion(sp,cx,cz);else if(sp&&sp.type==='rodoviaria')addRodoviaria(sp,cx,cz);else if(sp)addSpecial(sp,cx,cz);else if(!RUAS_LOTES.has(cx+','+cz))layoutBlock(cx,cz);
    if(sp&&!RUAS_LOTES.has(cx+','+cz))fecharVaos(buildRects.concat(shopRects).filter(r=>Math.abs(r[0]+r[2]/2-cx)<16&&Math.abs(r[1]+r[3]/2-cz)<16));
    blockFurniture(cx,cz,bi,sp);
    if(rnd()<0.4&&!RUAS_LOTES.has(cx+','+cz)){const sides=['N','S','E','W'].filter(s=>{
      const [dx,dz]=SIDE_DIR[s];
      return (!sp||s!==sp.side)&&!praçaOcupaRua(cx+dx*28,cz+dz*28);
    });
    busStop(cx,cz,pick(sides));}}));
  for(const [cx,cz,side] of [[-56,0,'E'],[0,0,'N'],[56,-56,'N'],[112,56,'S']]){
    if(SHELTERS.filter(s=>Math.abs(s.x)<135&&Math.abs(s.z)<135).length>=8)break;
    const [dx,dz]=SIDE_DIR[side],x=cx+dx*18.55+dz*3,z=cz+dz*18.55-dx*3;
    if(!ruaReserva(x,z,4.5)&&!SHELTERS.some(s=>Math.hypot(s.x-x,s.z-z)<12))busStop(cx,cz,side);
  }
  // calçadão da praia
  for(let z=-340;z<=340;z+=16)lamp(149.2,z);
  for(let z=-336;z<=340;z+=12)palm(167.2,z);
  for(let z=-144;z<=144;z+=24)if(rnd()<.6&&Math.abs(z+6-70)>5&&Math.abs(z+6)>8)palm(150.8,z+6);
  for(let z=-345;z<=345;z+=2.5)if(Math.abs(z-100)>1.7)inst(MAT.stone,169.6,0.65,z,0.22,1.0,0.22);
  // guarda-corpo com passagem para o trapiche (z≈100)
  for(const [z0,z1] of[[-350,98.6],[101.4,350]]){instSurface(MAT.stone,169.6,1.2,(z0+z1)/2,0.3,0.14,z1-z0);instSurface(MAT.stone,169.6,0.7,(z0+z1)/2,0.12,0.1,z1-z0);}
  for(let z=-130;z<=130;z+=40){bench(165.2,z,true,-Math.PI/2);addProp('bin',165.2,z+3,0);}
  for(let z=-140;z<=140;z+=70)addProp('hydrant',150.3,z+20,0);
  for(let x=-140;x<=140;x+=28){lamp(x,-149.2);lamp(x,149.2);}for(let z=-112;z<=112;z+=28)lamp(-149.2,z);
  // semáforos em todos os cruzamentos
  for(const x of ROADS)for(const z of ROADS)trafficMasts(x,z);
  // carrinhos de cachorro-quente
  // O vendedor fica de costas para o prédio (ou para a praça, ou para a praia) e vende para quem passa na calçada.
  // A passagem fica livre entre o freguês e a guia.
  addHotdog(127.8,-8,-Math.PI/2,'ze');addHotdog(14.9,50,-Math.PI/2,null);addHotdog(153,70,Math.PI/2,null);addHotdog(-46,72.2,Math.PI,null);addHotdog(-48,-40.4,Math.PI,null);
  // horizonte ao redor
  for(let x=-158;x>-275;x-=28)for(let z=-300;z<300;z+=28){if(rnd()<.12)continue;const w=4*ri(3,6),d=4*ri(3,6),fl=ri(5,16)+Math.floor((-x-150)/10);backdrop(x-28+(28-w)*rnd(),z+(28-d)*rnd(),w,d,fl*3.5,ri(0,5));}
  for(let z=-158;z>-275;z-=28)for(let x=-158;x+28<=148;x+=28){if(rnd()<.12)continue;const w=4*ri(3,6),d=4*ri(3,6),fl=ri(5,16)+Math.floor((-z-150)/10);backdrop(x+(28-w)*rnd(),z-28+(28-d)*rnd(),w,d,fl*3.5,ri(0,5));}
  for(let z=158;z<275;z+=28)for(let x=-158;x+28<=148;x+=28){if(rnd()<.12)continue;const w=4*ri(3,6),d=4*ri(3,6),fl=ri(5,16)+Math.floor((z-150)/10);backdrop(x+(28-w)*rnd(),z+(28-d)*rnd(),w,d,fl*3.5,ri(0,5));}
  backdrop(-40,-300,32,32,130,2);backdrop(-36,-296,24,24,158,2);backdrop(-31,-291,14,14,180,3);inst(MAT.post,-24,206,-284,1.4,50,1.4,false);
  for(let i=0;i<34;i++){const w=4*ri(5,9);backdrop(rr(460,640),rr(-480,440),w,w,3.5*ri(12,46),pick([2,3,4,0,2]));}
  // água, ponte e barco
  TEX.water.repeat.set(400,400);
  const waterGeo=new THREE.PlaneGeometry(1600,1600,26,100);
  const waterPos=waterGeo.attributes.position,waterUV=waterGeo.attributes.uv;
  // Concentra os vértices perto da costa, onde a água precisa acompanhar a curva da orla.
  for(let i=0;i<waterPos.count;i++){
    const column=i%27;
    const x=column<=20?lerp(-800,-440,column/20):lerp(-440,800,(column-20)/6);
    waterPos.setX(i,x);waterUV.setX(i,(x+800)/1600);
  }
  water=new THREE.Mesh(waterGeo,new THREE.MeshPhongMaterial({map:TEX.water,shininess:90,specular:0x7a5530}));
  water.rotation.x=-Math.PI/2;water.position.set(SHORE+800,-0.6,0);water.receiveShadow=true;superficiePorto(water);scene.add(water);
  (function(){const z=-240;addSurface(worldBox(300,1.4,13,2),MAT.stone,320,13,z,false,false);
    instSurface(MAT.stone,320,14.3,z-6.2,300,1.2,0.3,false);instSurface(MAT.stone,320,14.3,z+6.2,300,1.2,0.3,false);
    for(let x=185;x<470;x+=30){inst(MAT.stone,x,6,z-4.5,2.4,13.2,2.4,false);inst(MAT.stone,x,6,z+4.5,2.4,13.2,2.4,false);}
    for(let x=172;x<470;x+=10){inst(MAT.lamp,x,15.4,z-6.2,0.4,0.4,0.4,false);inst(MAT.lamp,x,15.4,z+6.2,0.4,0.4,0.4,false);}})();
  boat=new THREE.Group();
  [[0,0.3,0,5,1.8,16,0xf4f4f4],[0,0.3,-9.3,3.4,1.8,2.6,0xf4f4f4],[0,1.9,1,4,1.4,10,0xf8f8f8],[0,1.9,1,4.05,0.5,9.6,0x24344a],[0,3.1,2,3,1.1,5.5,0xf8f8f8],[0,3.1,2,3.05,0.4,5,0x24344a],[0,-0.3,0,5.05,0.4,16.05,0x1a3a6a]].forEach(b=>addMesh(G(b[3],b[4],b[5]),M(b[6]),b[0],b[1],b[2],true,false,boat));
  boat.position.set(230,-0.3,120);scene.add(boat);registrarModeloRígido(boat);
  // malhas unificadas
  STYLES.forEach((s,i)=>{if(towerParts[i].length){const m=malhaComAncorasPorto(new THREE.Mesh(mergeBoxes(towerParts[i],true),[FACADES[i],MAT.roof]));m.castShadow=m.receiveShadow=true;scene.add(m);solid.push(m);}
    if(bdParts[i].length){const m=malhaComAncorasPorto(new THREE.Mesh(mergeBoxes(bdParts[i],true),[FACADES[i],MAT.roof]));scene.add(m);}});
  graffitiParts.forEach((l,i)=>{if(l.length){const m=malhaComAncorasPorto(new THREE.Mesh(mergePlanes(l,true),new THREE.MeshLambertMaterial({map:GRAFFITI[i],transparent:true,alphaTest:0.25})));scene.add(m);}});
  adParts.forEach((l,i)=>{if(l.length){const m=malhaComAncorasPorto(new THREE.Mesh(mergePlanes(l,true),adMats[i]));scene.add(m);}});
  SHOPMATS.forEach((sm,i)=>{if(shopParts[i].length){const m=malhaComAncorasPorto(new THREE.Mesh(mergeBoxes(shopParts[i],true),[sm,MAT.roof]));m.castShadow=m.receiveShadow=true;scene.add(m);solid.push(m);}});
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
