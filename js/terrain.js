'use strict';
// ===================== IMPERFEIÇÕES DA CIDADE =====================
// Buracos (com poça quando chove), lombadas com placa, remendos de asfalto, rachaduras e calçada quebrada.
// Buracos e lombadas mexem de verdade na altura do chão (groundY): rodas caem no buraco e sobem na lombada.
const TERR={feats:[],cells:{},holes:[],patches:[],cracks:[],walks:[],bumps:[],wet:0,puddleMat:null,built:false};
function terrRand(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function terrAdd(f){TERR.feats.push(f);const e=f.ext;for(let cx=Math.floor((f.x-e)/16);cx<=Math.floor((f.x+e)/16);cx++)for(let cz=Math.floor((f.z-e)/16);cz<=Math.floor((f.z+e)/16);cz++){const k=cx+','+cz;(TERR.cells[k]||(TERR.cells[k]=[])).push(f);}}
function terrOffset(x,z){const c=TERR.cells[Math.floor(x/16)+','+Math.floor(z/16)];if(!c)return 0;let y=0;
  for(const f of c){if(f.t==='hole'){const d2=((x-f.x)*(x-f.x)+(z-f.z)*(z-f.z))/(f.r*f.r);if(d2<1)y-=f.d*(1-d2);}
    else{const along=f.ax==='x'?x-f.x:z-f.z,across=f.ax==='x'?z-f.z:x-f.x;if(Math.abs(across)<f.half&&Math.abs(along)<f.w){const c2=Math.cos(Math.PI*along/(2*f.w));y+=f.h*c2*c2;}}}
  return y;}
// planeja tudo de forma determinística (mesma cidade em todo jogo)
function terrPlan(){const R=terrRand(20261128),rr2=(a,b)=>a+R()*(b-a);
  const lanes=[-6,-2.2,2.2,6];
  for(const r of ROADS)for(let i=0;i<ROADS.length-1;i++){const a=ROADS[i]+HRW,b=ROADS[i+1]-HRW;
    for(const ax of['x','z']){// ax = direção em que a rua corre
      const P=(t,s)=>ax==='x'?{x:t,z:r+s}:{x:r+s,z:t};
      const nh=R()<0.55?1+(R()<0.35?1:0):0;for(let k=0;k<nh;k++){const p=P(rr2(a+7,b-7),lanes[R()*4|0]+rr2(-0.8,0.8)),rad=rr2(0.42,0.8);
        const f={t:'hole',x:p.x,z:p.z,r:rad,d:rr2(0.05,0.09),ext:rad};terrAdd(f);TERR.holes.push(f);}
      if(R()<0.6){const p=P(rr2(a+6,b-6),rr2(-6.5,6.5));TERR.patches.push({x:p.x,z:p.z,w:rr2(1.4,3.8),d:rr2(1.0,2.4),rot:(R()-0.5)*0.3+(ax==='z'?Math.PI/2:0)});}
      if(R()<0.7){const p=P(rr2(a+5,b-5),rr2(-7,7));TERR.cracks.push({x:p.x,z:p.z,s:rr2(1.2,3.2),rot:R()*Math.PI});}
      for(const side of[-1,1])if(R()<0.45){const p=P(rr2(a+3,b-3),side*(HRW+rr2(0.9,2.2)));TERR.walks.push({x:p.x,z:p.z,s:rr2(0.6,1.3),rot:R()*Math.PI,raise:R()<0.35});}}}
  // lombadas: algumas ruas mais calmas (perto de praça/escola), atravessando a pista toda
  const spots=[[ROADS[1],0,'x'],[ROADS[4],1,'z'],[ROADS[2],3,'x'],[ROADS[3],1,'z'],[ROADS[0],2,'z'],[ROADS[5],3,'x']];
  for(const [r,i,ax] of spots){const a=ROADS[i]+HRW,b=ROADS[i+1]-HRW,t=(a+b)/2+12,f={t:'bump',ax,x:ax==='x'?t:r,z:ax==='x'?r:t,half:HRW,w:0.75,h:0.12,ext:HRW+1};terrAdd(f);TERR.bumps.push(f);}
  // buraco não pode ficar em cima de lombada
  TERR.holes=TERR.holes.filter(h=>!TERR.bumps.some(b=>Math.abs((b.ax==='x'?h.x-b.x:h.z-b.z))<3&&Math.abs(b.ax==='x'?h.z-b.z:h.x-b.x)<HRW));
  TERR.feats=TERR.feats.filter(f=>f.t==='bump'||TERR.holes.includes(f));TERR.cells={};const fs=TERR.feats;TERR.feats=[];fs.forEach(terrAdd);}
// ---------- texturas ----------
function terrTex(draw,n){const c=document.createElement('canvas');c.width=c.height=n||64;const g=c.getContext('2d');draw(g,c.width,terrRand(n*7+draw.length));const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;return t;}
function blob(g,cx,cy,r,R,k){g.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,rr=r*(1-k+R()*k*2);i?g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):g.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.closePath();g.fill();}
function terrBuild(){if(TERR.built||typeof ROADS==='undefined')return;TERR.built=true;const PG=(typeof portoGroup!=='undefined'&&portoGroup)||scene;
  const holeT=terrTex((g,n,R)=>{g.fillStyle='rgba(70,66,60,0.9)';blob(g,32,32,30,R,0.18);g.fillStyle='rgba(28,26,24,1)';blob(g,32,32,22,R,0.22);g.fillStyle='rgba(12,11,10,1)';blob(g,33,33,13,R,0.3);
    g.fillStyle='rgba(110,104,92,0.9)';for(let i=0;i<14;i++){g.fillRect(8+R()*48,8+R()*48,2,2);}});
  const pudT=terrTex((g,n,R)=>{g.fillStyle='rgba(120,150,175,0.95)';blob(g,32,32,20,R,0.22);g.fillStyle='rgba(220,235,250,0.5)';g.fillRect(22,24,12,2);g.fillRect(30,34,8,2);});
  const patchT=terrTex((g,n,R)=>{g.fillStyle='rgba(38,38,40,1)';g.fillRect(3,3,58,58);for(let i=0;i<300;i++){const v=30+R()*30|0;g.fillStyle=`rgba(${v},${v},${v+2},1)`;g.fillRect(3+R()*57,3+R()*57,1,1);}
    g.fillStyle='rgba(20,20,22,1)';g.fillRect(3,3,58,2);g.fillRect(3,59,58,2);g.fillRect(3,3,2,58);g.fillRect(59,3,2,58);});
  const crackT=terrTex((g,n,R)=>{g.strokeStyle='rgba(18,18,18,0.95)';g.lineWidth=1.4;for(let k=0;k<3;k++){let x=4+R()*10,y=8+R()*48;g.beginPath();g.moveTo(x,y);while(x<60){x+=3+R()*5;y+=(R()-0.5)*9;g.lineTo(x,y);if(R()<0.2){g.moveTo(x,y);g.lineTo(x+4,y+(R()-0.5)*14);g.moveTo(x,y);}}g.stroke();}});
  const walkT=terrTex((g,n,R)=>{g.strokeStyle='rgba(60,58,55,0.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(32,4);g.lineTo(28,22);g.lineTo(36,34);g.lineTo(30,60);g.moveTo(28,22);g.lineTo(6,28);g.moveTo(36,34);g.lineTo(60,40);g.stroke();
    g.fillStyle='rgba(75,72,66,0.85)';blob(g,40,18,7,R,0.4);g.fillStyle='rgba(90,85,78,0.6)';for(let i=0;i<10;i++)g.fillRect(10+R()*44,10+R()*44,2,2);});
  const bumpT=terrTex((g,n)=>{g.fillStyle='#1d1d1d';g.fillRect(0,0,n,n);g.fillStyle='#f2c200';for(let x=-n;x<n*2;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x+8+n,n);g.lineTo(x+n,n);g.closePath();g.fill();}});
  bumpT.wrapS=bumpT.wrapT=THREE.RepeatWrapping;bumpT.repeat.set(6,1);
  const dec=(tex,op)=>new THREE.MeshLambertMaterial({map:tex,transparent:true,opacity:op||1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),D=new THREE.Object3D();
  const many=(list,mat,yOf,set,order)=>{if(!list.length)return null;const m=new THREE.InstancedMesh(flat,mat,list.length);list.forEach((f,i)=>{set(f);D.position.y=yOf(f);D.updateMatrix();m.setMatrixAt(i,D.matrix);});m.renderOrder=order||1;m.receiveShadow=true;PG.add(m);return m;};
  many(TERR.patches,dec(patchT),()=>0.041,f=>{D.position.set(f.x,0,f.z);D.rotation.set(0,f.rot,0);D.scale.set(f.w,1,f.d);},1);
  many(TERR.cracks,dec(crackT),()=>0.043,f=>{D.position.set(f.x,0,f.z);D.rotation.set(0,f.rot,0);D.scale.set(f.s,1,f.s*0.6);},2);
  many(TERR.holes,dec(holeT),()=>0.045,f=>{D.position.set(f.x,0,f.z);D.rotation.set(0,f.x*1.7,0);D.scale.set(f.r*2.3,1,f.r*2.1);},3);
  TERR.puddleMat=dec(pudT,0);TERR.puddleMat.emissive=new THREE.Color(0x1a2430);
  TERR.puddles=many(TERR.holes,TERR.puddleMat,()=>0.047,f=>{D.position.set(f.x,0,f.z);D.rotation.set(0,f.z*1.3,0);D.scale.set(f.r*1.7,1,f.r*1.5);},4);if(TERR.puddles)TERR.puddles.visible=false;
  many(TERR.walks.filter(w=>!w.raise),dec(walkT),()=>0.158,f=>{D.position.set(f.x,0,f.z);D.rotation.set(0,f.rot,0);D.scale.set(f.s,1,f.s);},2);
  // placas da calçada levantadas (raiz de árvore): placa inclinada que sobe uns 5 cm
  const slabM=M(0xd9d4ca,'w_white');TERR.walks.filter(w=>w.raise).forEach(f=>{const m=addMesh(G(f.s,0.06,f.s*0.8),slabM,f.x,0.17,f.z,false,true,PG);m.rotation.set(0.06,f.rot,0.05);});
  // lombadas: corcova de verdade (malha deformada) + faixas amarelas + placa antes de cada lado
  TERR.bumps.forEach(f=>{const gq=new THREE.BoxGeometry(f.half*2,0.12,f.w*2,1,1,8),p=gq.attributes.position;
    for(let i=0;i<p.count;i++){const z=p.getZ(i),c=Math.cos(Math.PI*z/(2*f.w)),top=p.getY(i)>0;p.setY(i,top?f.h*c*c+0.004:0);}gq.computeVertexNormals();
    const m=new THREE.Mesh(gq,new THREE.MeshLambertMaterial({map:bumpT}));m.position.set(f.x,0,f.z);m.rotation.y=f.ax==='x'?Math.PI/2:0;m.receiveShadow=true;PG.add(m);
    const signT=terrTex((g,n)=>{g.fillStyle='#222';g.fillRect(0,0,n,n);g.save();g.translate(32,32);g.rotate(Math.PI/4);g.fillStyle='#f2c200';g.fillRect(-20,-20,40,40);g.restore();g.fillStyle='#111';g.font='bold 9px Arial';g.textAlign='center';g.fillText('LOMBADA',32,35);});
    const sm=new THREE.MeshLambertMaterial({map:signT,transparent:true});
    for(const s of[-1,1]){const t=s*14,sx=f.ax==='x'?f.x+t:f.x-s*(HRW+0.9),sz=f.ax==='x'?f.z+s*(HRW+0.9):f.z+t;
      addMesh(G(0.08,2.3,0.08),MAT.post,sx,1.15,sz,true,true,PG);const pl=new THREE.Mesh(new THREE.PlaneGeometry(0.75,0.75),sm);pl.position.set(sx,2.2,sz);pl.rotation.y=f.ax==='x'?(s>0?Math.PI/2:-Math.PI/2):(s>0?0:Math.PI);PG.add(pl);}});}
// chuva enche os buracos devagar e o sol seca devagar
function terrWeather(dt){if(!TERR.puddleMat)return;const rain=typeof Wc!=='undefined'?Wc.rain||0:0;TERR.wet=clamp(TERR.wet+(rain>0.15?dt*0.04*rain:-dt*0.01),0,1);
  TERR.puddleMat.opacity=Math.min(0.85,TERR.wet*1.2);if(TERR.puddles)TERR.puddles.visible=TERR.wet>0.02;}
terrPlan();
{const baseGround=groundY;TERR.base=baseGround;groundY=function(x,z){const y=baseGround(x,z);if(z<4000&&z>-4000&&x<2500&&y===0)return y+terrOffset(x,z);return y;};}
addEventListener('DOMContentLoaded',()=>{const up=updatePhone;updatePhone=function(dt){if(!TERR.built)terrBuild();terrWeather(dt);return up.apply(this,arguments);};});
