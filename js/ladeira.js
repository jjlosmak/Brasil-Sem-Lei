'use strict';
// ===================== ALTO DA SAUDADE — bairro de ladeira ao norte de Porto Dourado =====================
// Inspirado nas ladeiras de Salvador, de Santa Teresa (Rio) e da Vila Madalena (SP). Fica fora da grade da cidade:
// a rua x=-84 sai do limite norte (z=-148) e vira a Ladeira da Saudade, que sobe o morro em zigue-zague.
// - Chão com altura de verdade (ladH): morro em patamares; groundY, rodas dos carros e câmera seguem essa altura.
// - Rua curva gerada ao longo de uma THREE.CatmullRomCurve3, com meio-fio e calçada dos dois lados, inclinação máxima ~11,5%.
// - Casas em degraus assentadas no terreno (base de pedra até o ponto mais baixo); colisão por caixa girada (OBB).
// - Escadaria para pedestres (com balizadores, carro não passa), mirante no alto e balão de retorno no fim da rua sem saída.
const LAD={GAPS:[-84,-140],roads:[],X0:-157,X1:-49,Z0:-333,ZS:-154,ZE:-148,ZN:-385,EX:-84,GAP:6.9,HW:4.4,SW:2.2,BAND:7,CURB:0.15,MAXG:0.115,STEP:0.17,CELL:8,
  road:null,segs:[],cells:{},balao:null,stairs:[],mirante:null,houses:[],casario:[],hcells:{},trees:[],lamps:[],built:false,glow:null,B:null,BG:null};
// pontos da Ladeira da Saudade (x,z): três curvas fechadas (oeste, leste, oeste), patamar do alto e balão no fim
const LAD_PTS=[[-84,-146],[-84,-153],[-87,-159],[-96,-164],[-112,-172],[-128,-182],[-139,-191],[-145.4,-193.6],[-148,-200],[-145.4,-206.4],[-139,-209],
  [-120,-212],[-100,-219],[-82,-227],[-66,-232],[-58.9,-234.9],[-56,-242],[-58.9,-249.1],[-66,-252],[-84,-256],[-104,-263],[-122,-270],
  [-139,-276],[-145.4,-278.6],[-148,-285],[-145.4,-291.4],[-139,-294],[-120,-296],[-100,-296],[-84,-295.5],[-72,-295]];
const LAD_PTS2=[[-140,-146],[-140,-152],[-136,-157.5],[-128,-160.5],[-119,-162.5],[-113.5,-165.5]],LAD_JOIN=[-109,-171];
function ladSS(t){t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
function ladRand(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
// relevo natural: quatro barrancos (subidas fortes) separados por patamares quase planos, e a serra além do bairro
function ladT(x,z){const d=LAD.ZE-z;let h=0.15+Math.max(0,d)*0.012;
  for(const c of[30,72,116,158])h+=7.2*ladSS((d-c+12)/24);
  h+=ladSS(d/40)*(1.1*Math.sin(x*0.071+z*0.023)+0.7*Math.sin(x*0.031-z*0.057));
  if(d>192)h+=(d-192)*0.42+Math.sin(x*0.09)*ladSS((d-192)/20)*2;
  return h;}
// passagens abertas no limite norte da cidade: Ladeira da Saudade (x=-84) e Rua das Lavadeiras (x=-140)
function ladGap(x){for(const g of LAD.GAPS)if(Math.abs(x-g)<LAD.GAP)return true;return false;}
function ladIn(x,z){return z<LAD.ZE&&z>LAD.ZN-2&&x>LAD.X0-0.5&&x<LAD.X1+0.5&&(z<LAD.ZS||ladGap(x));}
const ladCK=(x,z)=>Math.floor(x/LAD.CELL)+','+Math.floor(z/LAD.CELL);
function ladCellAdd(map,minX,maxX,minZ,maxZ,item){const C=LAD.CELL;for(let cx=Math.floor(minX/C);cx<=Math.floor(maxX/C);cx++)for(let cz=Math.floor(minZ/C);cz<=Math.floor(maxZ/C);cz++){const k=cx+','+cz;(map[k]||(map[k]=[])).push(item);}}
// rua mais próxima: distância ao eixo e altura do asfalto naquele ponto
// O abrigo e o deck permanecem na planta original. A reentrância no
// meio-fio abre espaço para os pés do passageiro, sem ampliar o balão inteiro.
function ladDockRadius(b,a){return b.r<11?b.r:b.r-.45*(1-ladSS((Math.abs(a-1.17)-.035)/.075));}
function ladApronEdge(x){const b=LAD.balao,dx=x-b.x;let a=.6,c=1.55;
  for(let i=0;i<30;i++){const t=(a+c)*.5;if(Math.cos(t)*ladDockRadius(b,t)>dx)a=t;else c=t;}
  const m=(a+c)*.5;return b.z+Math.sin(m)*ladDockRadius(b,m)+.035;
}
function ladApronAt(x,z){const b=LAD.balao,m=LAD.mirante;
  return !!b&&!!m&&x>b.x+2&&x<b.x+8&&z>ladApronEdge(x)&&z<m.minZ+.12;
}
function ladNear(x,z){const L=LAD.cells[ladCK(x,z)];if(!L)return null;let b2=1e18,bh=0,bt=null;
  for(const s of L){if(s.disc){const d=Math.max(0,Math.hypot(x-s.x,z-s.z)-ladDockRadius(s,Math.atan2(z-s.z,x-s.x))+LAD.HW);if(d*d<b2){b2=d*d;bh=s.h;bt=s;}continue;}
    const vx=s.bx-s.ax,vz=s.bz-s.az;let t=((x-s.ax)*vx+(z-s.az)*vz)/s.l2;t=t<0?0:t>1?1:t;const px=s.ax+vx*t-x,pz=s.az+vz*t-z,d2=px*px+pz*pz;
    if(d2<b2){b2=d2;bh=s.ha+(s.hb-s.ha)*t;bt=s;}}
  return{d:Math.sqrt(b2),h:bh,seg:bt};}
// altura sem escadaria/mirante: asfalto, calçada (+15 cm), talude que junta a calçada ao terreno, terreno natural
function ladBase(x,z){const T=ladT(x,z),r=ladNear(x,z);if(!r)return T;const o=r.d,A=LAD.HW,S=A+LAD.SW;
  if(o<A)return r.h;if(o<S)return r.h+LAD.CURB;if(o<S+LAD.BAND)return r.h+LAD.CURB+(T-r.h-LAD.CURB)*ladSS((o-S)/LAD.BAND);return T;}
function ladStairAt(x,z){for(const st of LAD.stairs){if(Math.abs(x-st.x)<st.hw&&z<=st.zs&&z>=st.ze){const i=Math.round((st.zs-z)/0.1);return st.prof[Math.min(st.prof.length-1,Math.max(0,i))];}}return null;}
function ladH(x,z){if(ladApronAt(x,z))return LAD.mirante.h;const s=ladStairAt(x,z);if(s!=null)return s;const m=LAD.mirante;if(m&&x>m.minX&&x<m.maxX&&z>m.minZ&&z<m.maxZ)return m.h;return ladBase(x,z);}
// ---------- planejamento (determinístico: o mesmo bairro em todo jogo) ----------
function ladPlan(){
  const curve=new THREE.CatmullRomCurve3(LAD_PTS.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
  const len=curve.getLength(),n=Math.max(2,Math.round(len)),P=curve.getSpacedPoints(n),ds=len/n,g=LAD.MAXG;
  const S=P.map((p,i)=>({x:p.x,z:p.z,s:i*ds,h:0}));
  const last=S[S.length-1];LAD.balao={disc:true,x:last.x,z:last.z,r:9.5,h:0};
  S.forEach(p=>{p.h=Math.max(0,ladT(p.x,p.z)-0.15);});
  const fix=()=>{S.forEach(p=>{if(p.z>-152)p.h=0;});const hb=S[S.length-1].h;S.forEach(p=>{if(Math.hypot(p.x-last.x,p.z-last.z)<LAD.balao.r)p.h=hb;});};
  const dd=S.map((p,i)=>i?Math.hypot(p.x-S[i-1].x,p.z-S[i-1].z):0);// distância real entre amostras (na curva é menor que ds)
  const limit=()=>{for(let i=1;i<S.length;i++)S[i].h=clamp(S[i].h,S[i-1].h-g*dd[i],S[i-1].h+g*dd[i]);for(let i=S.length-2;i>=0;i--)S[i].h=clamp(S[i].h,S[i+1].h-g*dd[i+1],S[i+1].h+g*dd[i+1]);};
  const smooth=()=>{const H=S.map(p=>p.h);for(let i=0;i<S.length;i++){let a=0,c=0;for(let k=-5;k<=5;k++){const j=i+k;if(j<0||j>=S.length)continue;a+=H[j];c++;}S[i].h=a/c;}};
  fix();limit();for(let pass=0;pass<3;pass++){smooth();fix();limit();}
  // última passada sem achatar o balão de novo: a chegada no alto fica arredondada (sem quina onde o carro afunda)
  smooth();S.forEach(p=>{if(p.z>-152)p.h=0;});limit();LAD.balao.h=S[S.length-1].h;
  for(let i=0;i<S.length;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;S[i].tx=dx/l;S[i].tz=dz/l;}
  LAD.road={name:'Ladeira da Saudade',curve,len,S,ds};
  // segunda ligação com a cidade: Rua das Lavadeiras, da rua x=-140 até a primeira volta da ladeira (encontro em T)
  {let j=0,bd=1e9;S.forEach((p,i)=>{const d=Math.hypot(p.x-LAD_JOIN[0],p.z-LAD_JOIN[1]);if(d<bd){bd=d;j=i;}});const J=S[j];
    const cv=new THREE.CatmullRomCurve3(LAD_PTS2.concat([[J.x,J.z]]).map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
    const l2=cv.getLength(),n2=Math.max(2,Math.round(l2)),Q=cv.getSpacedPoints(n2).map((p,i)=>({x:p.x,z:p.z,s:i*l2/n2,h:0}));
    const mainAt=(x,z)=>{let b=1e9,h=0;for(const q of S){const d=Math.hypot(q.x-x,q.z-z);if(d<b){b=d;h=q.h;}}return{d:b,h};};
    Q.forEach(p=>{const m=mainAt(p.x,p.z);if(m.d<LAD.HW+0.6)p.pinH=m.h;});// dentro do asfalto da ladeira vale o nível dela (sem degrau no encontro)
    const qd=Q.map((p,i)=>i?Math.hypot(p.x-Q[i-1].x,p.z-Q[i-1].z):0),pin=()=>{Q.forEach(p=>{if(p.z>-152)p.h=0;if(p.pinH!=null)p.h=p.pinH;});};
    const lim=()=>{for(let it=0;it<3;it++){pin();const fx=i=>Q[i].pinH!=null||Q[i].z>-152;for(let i=1;i<Q.length;i++)if(!fx(i))Q[i].h=clamp(Q[i].h,Q[i-1].h-g*qd[i],Q[i-1].h+g*qd[i]);for(let i=Q.length-2;i>0;i--)if(!fx(i))Q[i].h=clamp(Q[i].h,Q[i+1].h-g*qd[i+1],Q[i+1].h+g*qd[i+1]);}pin();};// pontas presas: nível da cidade e nível da ladeira no encontro
    Q.forEach(p=>{p.h=Math.max(0,ladT(p.x,p.z)-0.15);});pin();lim();
    for(let pass=0;pass<3;pass++){const H=Q.map(p=>p.h);Q.forEach((p,i)=>{let a=0,c=0;for(let k=-4;k<=4;k++){const m=i+k;if(m<0||m>=Q.length)continue;a+=H[m];c++;}p.h=a/c;});pin();lim();}
    for(let i=0;i<Q.length;i++){const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;Q[i].tx=dx/l;Q[i].tz=dz/l;}
    LAD.road2={name:'Rua das Lavadeiras',curve:cv,len:l2,S:Q,ds:l2/n2,joinIdx:j};}
  LAD.roads=[LAD.road,LAD.road2];
  const R=LAD.HW+LAD.SW+LAD.BAND+0.6;LAD.segs=[];LAD.cells={};
  LAD.roads.forEach((rd,ri)=>{const S=rd.S;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],s={ax:a.x,az:a.z,bx:b.x,bz:b.z,ha:a.h,hb:b.h,l2:Math.max(1e-6,(b.x-a.x)**2+(b.z-a.z)**2),i,road:ri};LAD.segs.push(s);
    ladCellAdd(LAD.cells,Math.min(a.x,b.x)-R,Math.max(a.x,b.x)+R,Math.min(a.z,b.z)-R,Math.max(a.z,b.z)+R,s);}});
  const B=LAD.balao;ladCellAdd(LAD.cells,B.x-B.r-R,B.x+B.r+R,B.z-B.r-R,B.z+B.r+R,B);
  // mirante: plataforma ao sul do balão, olhando o bairro, a cidade e o mar
  LAD.mirante={minX:B.x-12,maxX:B.x+12,minZ:B.z+B.r+LAD.SW-0.6,maxZ:B.z+B.r+13.5,h:B.h+LAD.CURB};
  // escadaria: atravessa as voltas da ladeira em linha reta (x fixo), da calçada de uma volta até a calçada da volta de cima
  LAD.stairs=[];const sx=-104,edge=LAD.HW+LAD.SW;let inR=true,zA=null;
  for(let z=LAD.ZS-0.5;z>LAD.Z0+1;z-=0.1){const r=ladNear(sx,z),on=!!r&&r.d<edge;
    if(inR&&!on){zA=z;}else if(!inR&&on&&zA!=null&&zA-z>12){LAD.stairs.push({x:sx,hw:1.6,zA,zB:z,zs:zA+0.8,ze:z-0.8});zA=null;}
    inR=on;}
  for(const st of LAD.stairs){const prof=[];let L=ladBase(st.x,st.zs);for(let z=st.zs;z>=st.ze-0.001;z-=0.1){const b=ladBase(st.x,z);
      while(b>L+LAD.STEP*0.6)L+=LAD.STEP;while(b<L-LAD.STEP*0.6)L-=LAD.STEP;prof.push(L);}
    st.prof=prof;}
  // casas de frente para a rua, dos dois lados, em degraus
  const rnd=ladRand(20261129),rr=(a,b)=>a+rnd()*(b-a);LAD.houses=[];LAD.hcells={};
  const inRect=(x,z,m)=>x>LAD.X0+m&&x<LAD.X1-m&&z<LAD.ZS-m&&z>LAD.Z0+m;
  const freeOf=(x,z,m)=>{for(const st of LAD.stairs)if(Math.abs(x-st.x)<st.hw+0.6+m&&z<st.zs+m&&z>st.ze-m)return false;const M2=LAD.mirante;
    if(x>M2.minX-m&&x<M2.maxX+m&&z>M2.minZ-m&&z<M2.maxZ+m)return false;if(Math.hypot(x-B.x,z-B.z)<B.r+LAD.SW+m)return false;return true;};
  const roadClear=(x,z,m)=>{const r=ladNear(x,z);return !r||r.d>=LAD.HW+LAD.SW+m;};
  for(const rd of LAD.roads){const S=rd.S,len=rd.len,ds=rd.ds;for(const side of[1,-1]){let s=7;while(s<len-(rd===LAD.road?4:12)){const w=rr(5,8.5),d=rr(7,10.5),gap=rr(0.3,1.8),i=Math.min(S.length-1,Math.round((s+w/2)/ds)),c=S[i];
      const vx=-c.tz*side,vz=c.tx*side,fo=LAD.HW+LAD.SW+rr(0.4,1.2),cx=c.x+vx*(fo+d/2),cz=c.z+vz*(fo+d/2),ry=Math.atan2(vx,vz);
      const h={x:cx,z:cz,ry,hw:w/2,hd:d/2,w,d,side};const co=Math.cos(ry),si=Math.sin(ry),pts=[];
      for(const a of[-1,1])for(const b of[-1,1]){pts.push([cx+a*h.hw*co+b*h.hd*si,cz-a*h.hw*si+b*h.hd*co]);}
      pts.push([cx,cz]);for(const a of[-1,1])pts.push([cx+a*h.hw*co-h.hd*si,cz-a*h.hw*si-h.hd*co]);
      let ok=pts.every(p=>inRect(p[0],p[1],1.2)&&roadClear(p[0],p[1],0.25)&&freeOf(p[0],p[1],0.8));
      if(ok)for(const o of LAD.houses)if(Math.hypot(o.x-cx,o.z-cz)<o.hw+o.hd+h.hw+h.hd&&ladOBBOverlap(o,h,0.35)){ok=false;break;}
      if(ok){let mn=1e9,mx=-1e9;for(const p of pts){const y=ladBase(p[0],p[1]);mn=Math.min(mn,y);mx=Math.max(mx,y);}
        if(mx-mn>6.5)ok=false;else{h.minY=mn;h.floorY=mx+0.06;const fr=ladBase(c.x+vx*(fo-0.2),c.z+vz*(fo-0.2));h.frontY=fr;h.floors=rnd()<0.2?3:rnd()<0.55?2:1;
          h.mat=rnd();h.roof=rnd()<0.55?'telha':'laje';h.caixa=rnd()<0.7;h.door=rnd();LAD.houses.push(h);const e=h.hw+h.hd+1.2;ladCellAdd(LAD.hcells,cx-e,cx+e,cz-e,cz+e,h);}}
      s+=ok?w+gap:1.5;}}}
  // árvores nos barrancos (longe da rua, das casas, da escadaria e do mirante)
  LAD.trees=[];for(let k=0;k<420&&LAD.trees.length<70;k++){const x=rr(LAD.X0+2,LAD.X1-2),z=rr(LAD.Z0+2,LAD.ZS-6);
    if(!roadClear(x,z,1.3)||!freeOf(x,z,2)||ladOBBHit(x,z,1.6))continue;if(LAD.trees.some(t=>Math.hypot(t.x-x,t.z-z)<4.5))continue;LAD.trees.push({x,z,s:rr(0.8,1.3),k:rnd()});}
  // postes ao longo da ladeira, alternando os lados, em cima da calçada
  LAD.lamps=[];let side=1;for(const rd of LAD.roads)for(let s=10;s<rd.len-8;s+=22){const c=rd.S[Math.round(s/rd.ds)],o=LAD.HW+LAD.SW-0.45,x=c.x-c.tz*side*o,z=c.z+c.tx*side*o;side=-side;
    if(!freeOf(x,z,0.5)||ladOBBHit(x,z,0.6)||(ladNear(x,z)||{d:9}).d<LAD.HW+0.3)continue;LAD.lamps.push({x,z});}
  for(const st of LAD.stairs)for(let z=st.zs-6;z>st.ze+3;z-=11)LAD.lamps.push({x:st.x+st.hw+0.9,z});
  const M3=LAD.mirante;LAD.lamps.push({x:M3.minX+1,z:M3.maxZ-1},{x:M3.maxX-1,z:M3.maxZ-1});
  LAD.B={minX:LAD.X0+0.3,maxX:LAD.X1-0.3,minZ:LAD.Z0+0.3,maxZ:153.5};LAD.BG={minX:-153.5,maxX:168.8,minZ:LAD.Z0+0.3,maxZ:153.5};}
// ---------- caixas giradas (colisão das casas) ----------
function ladOBBOverlap(a,b,m){const ax=[[Math.cos(a.ry),-Math.sin(a.ry)],[Math.sin(a.ry),Math.cos(a.ry)],[Math.cos(b.ry),-Math.sin(b.ry)],[Math.sin(b.ry),Math.cos(b.ry)]];
  const proj=(o,u)=>{const c=Math.cos(o.ry),s=Math.sin(o.ry);return Math.abs(o.hw*(c*u[0]-s*u[1]))+Math.abs(o.hd*(s*u[0]+c*u[1]));};
  for(const u of ax){const d=Math.abs((b.x-a.x)*u[0]+(b.z-a.z)*u[1]);if(d>proj(a,u)+proj(b,u)+m)return false;}return true;}
function ladPushOBB(px,pz,r,o){const c=Math.cos(o.ry),s=Math.sin(o.ry),dx=px-o.x,dz=pz-o.z,lx=dx*c-dz*s,lz=dx*s+dz*c;
  const qx=clamp(lx,-o.hw,o.hw),qz=clamp(lz,-o.hd,o.hd),ex=lx-qx,ez=lz-qz,d2=ex*ex+ez*ez;if(d2>r*r)return null;let nx,nz,pen;
  if(d2>1e-8){const d=Math.sqrt(d2);nx=ex/d;nz=ez/d;pen=r-d;}
  else{const ax=o.hw-Math.abs(lx),az=o.hd-Math.abs(lz);if(ax<az){nx=Math.sign(lx)||1;nz=0;pen=ax+r;}else{nx=0;nz=Math.sign(lz)||1;pen=az+r;}}
  return{nx:nx*c+nz*s,nz:-nx*s+nz*c,pen};}
function ladOBBHit(x,z,r){const L=LAD.hcells[ladCK(x,z)];if(!L)return false;for(const o of L)if(ladPushOBB(x,z,r,o))return true;return false;}
// empurra um círculo para fora das casas; devolve a última normal de contato
function ladPush(pos,r){const L=LAD.hcells[ladCK(pos.x,pos.z)];if(!L)return null;let hit=null;
  for(const o of L){const h=ladPushOBB(pos.x,pos.z,r,o);if(h){pos.x+=h.nx*h.pen;pos.z+=h.nz*h.pen;hit=h;}}return hit;}
ladPlan();
// A ampliação é aplicada depois da geração original do bairro: o raio
// de planejamento continua 9,5 m para não trocar a sequência de casas,
// árvores, postes, escadas, alturas da ladeira e posição do mirante.
{const b=LAD.balao;b.r=11;const c=LAD.CELL,r=b.r+LAD.HW+LAD.SW+LAD.BAND+.6;
  for(let ix=Math.floor((b.x-r)/c);ix<=Math.floor((b.x+r)/c);ix++)
    for(let iz=Math.floor((b.z-r)/c);iz<=Math.floor((b.z+r)/c);iz++){
      const L=LAD.cells[ix+','+iz]??=[];if(!L.includes(b))L.push(b);
    }}


// Reconciliar apenas os lotes que perderam a folga depois de ampliar o balão.
// O traçado, o raio de 11 m, o mirante e a sequência original permanecem.
function ladReconcileBalaoLots(){
  const B=LAD.balao,edge=LAD.HW+LAD.SW;
  const samples=h=>{const c=Math.cos(h.ry),s=Math.sin(h.ry),out=[];
    const nw=Math.ceil(h.w/.5),nd=Math.ceil(h.d/.5);
    for(let i=0;i<=nw;i++)for(let j=0;j<=nd;j++){
      const a=-h.hw+h.w*i/nw,b=-h.hd+h.d*j/nd;out.push([h.x+a*c+b*s,h.z-a*s+b*c]);}
    return out;};
  const nearConflict=h=>samples(h).some(([x,z])=>{const r=ladNear(x,z);return r?.seg===B&&r.d<edge;});
  const safe=(o,h,ps)=>ps.every(([x,z])=>{
    if(x<=LAD.X0+1.2||x>=LAD.X1-1.2||z>=LAD.ZS-1.2||z<=LAD.Z0+1.2)return false;
    const r=ladNear(x,z),m=LAD.mirante;
    return (!r||r.d>=edge+.25)&&!LAD.stairs.some(st=>Math.abs(x-st.x)<st.hw+1.4&&z<st.zs+.8&&z>st.ze-.8)&&
      !(x>m.minX-.8&&x<m.maxX+.8&&z>m.minZ-.8&&z<m.maxZ+.8);
  })&&!LAD.houses.some(q=>q!==h&&ladOBBOverlap(o,q,.35))&&
      !LAD.trees.some(t=>ladPushOBB(t.x,t.z,1.6,o))&&!LAD.lamps.some(t=>ladPushOBB(t.x,t.z,.6,o));
  for(const h of LAD.houses){
    if(!nearConflict(h))continue;const d=Math.hypot(h.x-B.x,h.z-B.z);if(d<.01)continue;
    const dx=(h.x-B.x)/d,dz=(h.z-B.z)/d;
    for(let i=1;i<=20;i++){const shift=i*.1,o={...h,x:h.x+dx*shift,z:h.z+dz*shift},ps=samples(o);
      if(!safe(o,h,ps))continue;const ys=ps.map(([x,z])=>ladH(x,z)),mn=Math.min(...ys),mx=Math.max(...ys);if(mx-mn>6.5)continue;
      Object.assign(h,{x:o.x,z:o.z,minY:mn,floorY:mx+.06,frontY:ladH(o.x-Math.sin(o.ry)*(o.hd+.2),o.z-Math.cos(o.ry)*(o.hd+.2))});break;}
  }
  // Atualizar índice de colisão exatamente com os lotes finais.
  LAD.hcells={};for(const h of LAD.houses){const e=h.hw+h.hd+1.2;ladCellAdd(LAD.hcells,h.x-e,h.x+e,h.z-e,h.z+e,h);}
}
ladReconcileBalaoLots();


// ---------- construção da malha ----------
const LAD_DS={};function ladDS(mat){return LAD_DS[mat.uuid]||(LAD_DS[mat.uuid]=Object.assign(mat.clone(),{side:THREE.DoubleSide}));}
function ladStrip(rows,mat,parent,uvS){// rows: lista de linhas de pontos [x,y,z]; liga linha i com i+1
  const P=[],U=[],I=[];const nr=rows.length,nc=rows[0].length;let along=0;
  for(let i=0;i<nr;i++){if(i){const a=rows[i][0],b=rows[i-1][0];along+=Math.hypot(a[0]-b[0],a[2]-b[2]);}
    let across=0;for(let j=0;j<nc;j++){const p=rows[i][j];if(j){const q=rows[i][j-1];across+=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);}P.push(p[0],p[1],p[2]);U.push(across/uvS,along/uvS);}}
  for(let i=0;i<nr-1;i++){if(rows[i].skip)continue;for(let j=0;j<nc-1;j++){const a=i*nc+j,b=a+1,c=a+nc,d=c+1;I.push(a,c,b,b,c,d);}}
  if(!I.length)return null;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  geo.setIndex(I);geo.computeVertexNormals();const m=new THREE.Mesh(geo,ladDS(mat));m.receiveShadow=true;superficiePorto(m);parent.add(m);return m;}
function ladMeshH(x,z){let h=ladBase(x,z);const r=ladNear(x,z);if(r&&r.d<LAD.HW+LAD.SW+0.3)h=Math.min(h,r.h)-0.45;
  for(const st of LAD.stairs)if(Math.abs(x-st.x)<st.hw+0.6&&z<=st.zs+0.4&&z>=st.ze-0.4)h=Math.min(h,ladBase(st.x,z))-0.7;
  const m=LAD.mirante;if(ladApronAt(x,z))h=Math.min(h,m.h-0.6);if(x>m.minX-0.3&&x<m.maxX+0.3&&z>m.minZ-0.3&&z<m.maxZ+0.3)h=Math.min(h,m.h-0.6);return h;}
// trechos entre as passagens (para calçada e muro do limite norte)
function ladSpans(a,b){const out=[];let x=a;for(const g of LAD.GAPS.slice().sort((p,q)=>p-q)){out.push([x,g-LAD.GAP]);x=g+LAD.GAP;}out.push([x,b]);return out;}
function ladBuild(){if(LAD.built)return;LAD.built=true;const PG=portoGroup,rnd=ladRand(777),S=LAD.road.S,A=LAD.HW,SW=LAD.SW,C=LAD.CURB;
  // calçada do limite norte da cidade: abre a passagem para a ladeira
  scene.children.slice().forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===302&&Math.abs(o.position.z+151)<0.01){o.visible=false;
    ladSpans(-154,148).forEach(([a,b])=>addSurface(worldBox(b-a,0.15,6,2),MAT.sidewalk,(a+b)/2,0.075,-151,false,true,PG));}});
  // terreno em pedaços (para a câmera e os tiros testarem só o pedaço perto)
  const tMat=new THREE.MeshLambertMaterial({map:TEX.grass,vertexColors:true}),SX=27,SZ=33;
  for(let x0=LAD.X0;x0<LAD.X1-0.01;x0+=SX)for(let z1=LAD.ZS;z1>LAD.ZN+0.01;z1-=SZ){const x1=Math.min(LAD.X1,x0+SX),z0=Math.max(LAD.ZN,z1-SZ),nx=Math.round(x1-x0),nz=Math.round(z1-z0);
    const P=[],Cc=[],U=[],I=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz,y=ladMeshH(x,z);P.push(x,y,z);U.push(x/4,z/4);
      const sl=Math.hypot(ladT(x+1,z)-ladT(x-1,z),ladT(x,z+1)-ladT(x,z-1))/2,k=ladSS((sl-0.12)/0.25),r=ladNear(x,z),nearR=r&&r.d<A+SW+2.5;
      Cc.push(nearR?0.86:1-0.1*k,nearR?0.82:1-0.32*k,nearR?0.74:1-0.45*k);}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I.push(a,c,b,b,c,d);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setIndex(I);geo.computeVertexNormals();const m=new THREE.Mesh(geo,tMat);m.receiveShadow=true;superficiePorto(m);PG.add(m);solid.push(m);}
  // asfalto, faixa dupla amarela, meio-fio e calçada dos dois lados
  const onBalao=(x,z)=>Math.hypot(x-LAD.balao.x,z-LAD.balao.z)<LAD.balao.r+0.2;
  const mainS=LAD.road.S,nearMain=(x,z)=>{let b=1e9;for(const q of mainS){const d=(q.x-x)**2+(q.z-z)**2;if(d<b)b=d;}return Math.sqrt(b);};
  const yMat=new THREE.MeshLambertMaterial({color:0xf2c230,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  for(const rd of LAD.roads){const S=rd.S,main=rd===LAD.road,yo=main?0.006:0.003;
  const rowsRoad=S.map(p=>{const nx=-p.tz,nz=p.tx;return[[p.x+nx*A,p.h+yo,p.z+nz*A],[p.x-nx*A,p.h+yo,p.z-nz*A]];});
  ladStrip(rowsRoad,MAT.asphalt,PG,4);
  for(const o of[-0.14,0.14]){const rows=[];S.forEach(p=>{if(p.z>-149||onBalao(p.x,p.z)||(!main&&nearMain(p.x,p.z)<A+1.5))return;const nx=-p.tz,nz=p.tx;rows.push([[p.x+nx*(o-0.06),p.h+0.02,p.z+nz*(o-0.06)],[p.x+nx*(o+0.06),p.h+0.02,p.z+nz*(o+0.06)]]);});if(rows.length>1)ladStrip(rows,yMat,PG,1);}
  for(const side of[1,-1]){const top=[],curb=[],skirt=[];
    let po=null;S.forEach(p=>{const nx=-p.tz*side,nz=p.tx*side,ix=p.x+nx*A,iz=p.z+nz*A,ox=p.x+nx*(A+SW),oz=p.z+nz*(A+SW),y=p.h+C;
      const fold=po&&((ox-po[0])*p.tx+(oz-po[1])*p.tz)<0.05;po=[ox,oz];
      const bad=fold||iz>LAD.ZE||onBalao(ix,iz)||onBalao(ox,oz)||ladNear((ix+ox)/2,(iz+oz)/2).d<A-0.05;
      const t=[[ix,y,iz],[ox,y,oz]],c=[[ix,p.h,iz],[ix,y,iz]],k=[[ox,y,oz],[ox,p.h-0.8,oz]];t.skip=c.skip=k.skip=bad;top.push(t);curb.push(c);skirt.push(k);});
    const bad0=top.map(r=>r.skip);for(let i=0;i<top.length-1;i++)if(bad0[i+1])top[i].skip=curb[i].skip=skirt[i].skip=true;
    ladStrip(top,MAT.sidewalk,PG,2);ladStrip(curb,MAT.cornice,PG,1);ladStrip(skirt,MAT.cornice,PG,1);}}
  // balão de retorno: disco de asfalto e anel de calçada (aberto onde a rua chega)
  {const B=LAD.balao,N=160,rows=[],ring=[],curb=[],skirt=[];
    const mesh=new THREE.CircleGeometry(B.r,N).rotateX(-Math.PI/2),pos=mesh.attributes.position;
    for(let i=1;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),scale=ladDockRadius(B,Math.atan2(z,x))/B.r;pos.setXYZ(i,x*scale,0,z*scale);}
    const disc=new THREE.Mesh(mesh,MAT.asphalt);disc.position.set(B.x,B.h+0.007,B.z);disc.receiveShadow=true;superficiePorto(disc);PG.add(disc);
    for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,cx=Math.cos(a),cz=Math.sin(a),rr=ladDockRadius(B,a),ix=B.x+cx*rr,iz=B.z+cz*rr,ox=B.x+cx*(B.r+SW),oz=B.z+cz*(B.r+SW),y=B.h+C;
      let open=false;for(const sg of LAD.segs.filter(q=>q.road===0).slice(-24)){const vx=sg.bx-sg.ax,vz=sg.bz-sg.az;let t=((ix-sg.ax)*vx+(iz-sg.az)*vz)/sg.l2;t=clamp(t,0,1);if(Math.hypot(sg.ax+vx*t-ix,sg.az+vz*t-iz)<A+0.6){open=true;break;}}
      const t2=[[ix,y,iz],[ox,y,oz]],c2=[[ix,B.h,iz],[ix,y,iz]],k2=[[ox,y,oz],[ox,B.h-0.8,oz]];t2.skip=c2.skip=k2.skip=open;ring.push(t2);curb.push(c2);skirt.push(k2);}
    ladStrip(ring,MAT.sidewalk,PG,2);ladStrip(curb,MAT.cornice,PG,1);ladStrip(skirt,MAT.cornice,PG,1);}
  // casas em degraus
  const parts={},addPart=(fm,rm,geo,x,y,z)=>{const k=fm.uuid+'|'+rm.uuid;(parts[k]||(parts[k]={fm,rm,list:[]})).list.push({geo,x,y,z});};
  const stoneM=MAT.stone,telha=M(0xffffff,'telha'),door=M(0x5a3a22,'trunk'),garage=M(0x6c6f74),beiral=M(0xf2ede2),lw=(h,lx,lz)=>[h.x+lx*Math.cos(h.ry)+lz*Math.sin(h.ry),h.z-lx*Math.sin(h.ry)+lz*Math.cos(h.ry)];
  for(const h of LAD.houses)comAncoraPorto(h.x,h.z,()=>{const mi=h.mat<0.55?Math.floor(h.mat/0.55*COLMATS.length)%COLMATS.length:Math.floor((h.mat-0.55)/0.45*8)%8,H=h.floors*3,top=h.floorY+H;
    const base=h.floorY-(h.minY-0.5);addPart(stoneM,stoneM,worldBox(h.w,base,h.d,2,2).rotateY(h.ry),h.x,h.minY-0.5+base/2,h.z);
    LAD.casario.push({x:h.x,z:h.z,w:h.w,d:h.d,y:h.floorY,h:H,floors:h.floors,mi,frente:[0,-1],ry:h.ry,portaReal:true,portaEm:-(h.door-0.5)*(h.w-2.4)});
    addPart(PAREDE_COBERTA,LAJE,worldBox(h.w,H,h.d,4,3).rotateY(h.ry),h.x,h.floorY+H/2,h.z);
    inst(MAT.cornice,h.x,top+0.1,h.z,h.w+0.25,0.2,h.d+0.25,true,h.ry);
    const [dx,dz]=lw(h,(h.door-0.5)*(h.w-2.4),-h.hd-0.03);inst(door,dx,h.floorY+1.05,dz,1.0,2.1,0.08,true,h.ry);
    const rise=h.floorY-h.frontY,dxl=(h.door-0.5)*(h.w-2.4);
    if(rise>0.35&&rise<=3.2){// casa acima da rua: escadinha encostada na fachada, subindo de lado até a porta
      const n=Math.ceil(rise/0.2),dir=dxl<0?1:-1;for(let k=0;k<n;k++){const yt=h.frontY+(k+1)*rise/n,lx=clamp(dxl+dir*(n-k)*0.28,-h.hw+0.3,h.hw-0.3),[sx,sz]=lw(h,lx,-h.hd-0.4);
        inst(stoneM,sx,(h.frontY-0.2+yt)/2,sz,0.3,yt-h.frontY+0.2,0.8,true,h.ry);}}
    if(rise>2.6&&h.w>6.4){const [gx,gz]=lw(h,(dxl<0?1:-1)*(h.w/2-1.7),-h.hd-0.04);inst(garage,gx,h.frontY+1.1,gz,2.6,2.2,0.08,true,h.ry);}
    if(h.roof==='telha'){const a=0.42,rise=h.hd*Math.tan(a),L=(h.hd+0.5)/Math.cos(a);
      for(const k of[-1,1]){const [rx,rz]=lw(h,0,k*h.hd/2);inst(telha,rx,top+0.2+rise/2,rz,h.w+0.6,0.16,L,true,h.ry,k*a);}
      inst(beiral,h.x,top+0.2+rise*0.3,h.z,h.w-0.1,rise*0.6,h.d*0.55,true,h.ry);}
    else{inst(beiral,h.x,top+0.45,h.z,h.w+0.1,0.5,0.12,true,h.ry);if(h.caixa){const [cx,cz]=lw(h,(h.door-0.5)*(h.w-2.5),h.hd*0.3);inst(CAIXA,cx,top+0.85,cz,1.3,1.1,1.3,true,h.ry);inst(CAIXA2,cx,top+1.46,cz,1.38,0.12,1.38,true,h.ry);}}});
  for(const k in parts){const p=parts[k],m=malhaComAncorasPorto(new THREE.Mesh(mergeBoxes(p.list,true),[p.fm,p.rm]));m.castShadow=m.receiveShadow=true;PG.add(m);solid.push(m);}
  // escadaria: degraus de pedra, muretas laterais (com colisão), corrimão no meio e balizadores nas pontas
  for(const st of LAD.stairs){let i0=0;const zAt=i=>st.zs-i*0.1;
    for(let i=1;i<=st.prof.length;i++){if(i<st.prof.length&&Math.abs(st.prof[i]-st.prof[i0])<1e-4)continue;const za=zAt(i0)+0.05,zb=zAt(i-1)-0.05,L=st.prof[i0],zc=(za+zb)/2,dl=za-zb;
      instSurface(stoneM,st.x,L-0.6,zc,st.hw*2,1.2,dl,true);
      if(zc<st.zA-0.2&&zc>st.zB+0.2)for(const s of[-1,1]){const side=Math.max(ladBase(st.x+s*(st.hw+0.9),za),ladBase(st.x+s*(st.hw+0.9),zb)),t=Math.max(L+0.45,side+0.15),b=L-1.9;instSurface(MAT.cornice,st.x+s*(st.hw+0.15),(t+b)/2,zc,0.3,t-b,dl+0.02,true);}
      i0=i;}
    for(const s of[-1,1])colliders.push({minX:Math.min(st.x+s*st.hw,st.x+s*(st.hw+0.3)),maxX:Math.max(st.x+s*st.hw,st.x+s*(st.hw+0.3)),minZ:st.zB+0.2,maxZ:st.zA-0.2});
    for(let z=st.zA-1;z>st.zB+1;z-=2){const y=ladStairAt(st.x,z);inst(MAT.post,st.x,y+0.5,z,0.06,1.0,0.06,true);}
    {const rows=[];for(let z=st.zA-1;z>=st.zB+1;z-=0.5){const y=ladStairAt(st.x,z);rows.push([[st.x-0.04,y+1.0,z],[st.x+0.04,y+1.0,z]]);}if(rows.length>1)ladStrip(rows,MAT.post,PG,1);}
    for(const zb of[st.zA+0.35,st.zB-0.35])for(const bx of[-1.05,0,1.05]){const y=ladH(st.x+bx,zb);inst(MAT.post,st.x+bx,y+0.45,zb,0.22,0.9,0.22,true);inst(MAT.yellow,st.x+bx,y+0.8,zb,0.24,0.1,0.24,false);colliders.push(aabb(st.x+bx,zb,0.14));}
    const yb=ladH(st.x+st.hw+0.9,st.zA+0.6);signPlane(PG,'ESCADARIA DO ROSÁRIO',3.4,0.55,st.x+st.hw+0.9,yb+2.6,st.zA+0.6,0,'#1e5a8a','#fff');inst(MAT.post,st.x+st.hw+0.9,yb+1.15,st.zA+0.68,0.08,2.3,0.08,true);}
  // mirante: deck de pedra sobre pilares, guarda-corpo nos três lados abertos, bancos, luneta e placa
  {const m=LAD.mirante,w=m.maxX-m.minX,d=m.maxZ-m.minZ,cx=(m.minX+m.maxX)/2,cz=(m.minZ+m.maxZ)/2;
    addSurface(worldBox(w,0.4,d,2),MAT.paver,cx,m.h-0.2,cz,true,true,PG);
    const seam=[];for(let x=LAD.balao.x+2;x<=LAD.balao.x+8.01;x+=.25)seam.push([[x,m.h+.012,ladApronEdge(x)],[x,m.h+.012,m.minZ]]);
    ladStrip(seam,MAT.paver,PG,2);
    for(let x=m.minX+1.5;x<m.maxX;x+=5)for(const z of[m.maxZ-0.8,cz]){const g=Math.min(ladBase(x,z),m.h)-1;inst(stoneM,x,(g+m.h-0.4)/2,z,0.7,m.h-0.4-g,0.7,true);}
    const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),ax=x1!==x0;inst(MAT.cornice,(x0+x1)/2,m.h+0.5,(z0+z1)/2,ax?L:0.3,1.0,ax?0.3:L,true);inst(MAT.white,(x0+x1)/2,m.h+1.03,(z0+z1)/2,ax?L+0.1:0.38,0.06,ax?0.38:L+0.1,true);
      colliders.push({minX:Math.min(x0,x1)-0.15,maxX:Math.max(x0,x1)+0.15,minZ:Math.min(z0,z1)-0.15,maxZ:Math.max(z0,z1)+0.15});};
    rail(m.minX,m.maxZ-0.15,m.maxX,m.maxZ-0.15);rail(m.minX+0.15,m.minZ+1.4,m.minX+0.15,m.maxZ);rail(m.maxX-0.15,m.minZ+1.4,m.maxX-0.15,m.maxZ);
    for(const x of[cx-6,cx+6]){inst(MAT.bench,x,m.h+0.5,m.maxZ-2.2,2.2,0.18,0.7);inst(MAT.bench,x,m.h+0.83,m.maxZ-1.88,2.2,0.5,0.12);for(const o of[-0.9,0.9])inst(MAT.post,x+o,m.h+0.2,m.maxZ-2.2,0.12,0.5,0.6);colliders.push({minX:x-1.1,maxX:x+1.1,minZ:m.maxZ-2.6,maxZ:m.maxZ-1.8});}
    inst(MAT.post,cx,m.h+0.6,m.maxZ-1.2,0.12,1.2,0.12);inst(M(0x3a4a5a),cx,m.h+1.3,m.maxZ-1.2,0.3,0.3,0.7,true,0,-0.2);colliders.push(aabb(cx,m.maxZ-1.2,0.2));
    for(const x of[cx-9.5,cx-2.5]){inst(MAT.trunk,x,m.h+1.4,m.minZ+3,0.4,2.8,0.4);inst(MAT.leaves,x,m.h+3.4,m.minZ+3,2.6,2,2.6);colliders.push(aabb(x,m.minZ+3,0.3));}
    signPlane(PG,'MIRANTE DA SAUDADE',5,0.8,cx-6,m.h+2.7,m.minZ+0.4,0,'#2e7a3a','#fff');for(const x of[cx-8.3,cx-3.7])inst(MAT.post,x,m.h+1.15,m.minZ+0.45,0.1,2.3,0.1,true);}
  // árvores e postes (na altura do terreno)
  for(const t of LAD.trees){const y=ladH(t.x,t.z),s=t.s;inst(MAT.trunk,t.x,y+1.6*s,t.z,0.45*s,3.2*s,0.45*s);
    if(t.k<0.3){inst(MAT.leaves,t.x,y+3.6*s,t.z,4.2*s,1.8*s,4.2*s,true,t.k*9);inst(MAT.leaves,t.x,y+4.7*s,t.z,2.8*s,1.0*s,2.8*s,true,t.k*9+0.5);}
    else{inst(MAT.leaves,t.x,y+3.9*s,t.z,2.8*s,2.2*s,2.8*s);inst(MAT.leaves,t.x,y+5.4*s,t.z,1.8*s,1.0*s,1.8*s);}colliders.push(aabb(t.x,t.z,0.3));}
  const glowAt=[];for(const p of LAD.lamps){const y=ladH(p.x,p.z);inst(MAT.post,p.x,y+0.3,p.z,0.42,0.6,0.42);inst(MAT.post,p.x,y+2.7,p.z,0.22,5.2,0.22);inst(MAT.post,p.x,y+5.45,p.z,0.75,0.14,0.75);
    inst(MAT.lamp,p.x,y+5.1,p.z,0.58,0.55,0.58,false);colliders.push(aabb(p.x,p.z,0.25));glowAt.push([p.x,y+0.19,p.z]);}
  // serra atrás do bairro: mata fechada (não dá para ir até lá)
  for(let k=0;k<140;k++){const x=LAD.X0+3+rnd()*(LAD.X1-LAD.X0-6),z=LAD.Z0-4-rnd()*(LAD.Z0-LAD.ZN-6),y=ladT(x,z),s=0.9+rnd()*0.8;
    inst(MAT.trunk,x,y+1.6*s,z,0.45*s,3.2*s,0.45*s,false);inst(MAT.leaves,x,y+3.9*s,z,3.2*s,2.6*s,3.2*s,false);inst(MAT.leaves,x,y+5.6*s,z,2*s,1.2*s,2*s,false);}
  // limites: muro de arrimo de pedra nas laterais (paredão visto da cidade), mureta em cima, muro baixo ao sul e cerca ao norte
  const skirt=(pts)=>{const rows=pts.map(p=>[[p[0],ladMeshH(p[0],p[1])+0.02,p[1]],[p[0],-0.5,p[1]]]);ladStrip(rows,MAT.stone,PG,3);};
  const edgeW=[],edgeE=[],edgeN=[];for(let z=LAD.ZS;z>=LAD.ZN;z-=1){edgeW.push([LAD.X0,z]);edgeE.push([LAD.X1,z]);}for(let x=LAD.X0;x<=LAD.X1;x+=1)edgeN.push([x,LAD.ZN]);
  skirt(edgeW.slice().reverse());skirt(edgeE);skirt(edgeN.slice().reverse());
  for(const [ex,s] of[[LAD.X0,1],[LAD.X1,-1]])for(let z=LAD.ZS-2;z>LAD.Z0;z-=4){const y=ladBase(ex+s*0.5,z);if(y<0.9)continue;inst(stoneM,ex+s*0.2,y+0.35,z,0.4,0.9+0.4,4.02,true);}
  for(let x=LAD.X0+2;x<LAD.X1-1;x+=4){const y=ladBase(x,LAD.Z0+0.4);inst(MAT.post,x,y+0.7,LAD.Z0+0.4,0.08,1.4,0.08,true);inst(MAT.post,x+2,y+1.2,LAD.Z0+0.4,4,0.05,0.05,false);inst(MAT.post,x+2,y+0.5,LAD.Z0+0.4,4,0.05,0.05,false);}
  for(const [a,b] of ladSpans(LAD.X0,LAD.X1)){inst(M(0xe8dcc0,'paint'),(a+b)/2,0.75,LAD.ZS-0.4,b-a,1.2,0.3,true);inst(MAT.cornice,(a+b)/2,1.4,LAD.ZS-0.4,b-a,0.1,0.42,true);}
  colliders.push({minX:LAD.X0-3,maxX:LAD.X0,minZ:LAD.Z0-3,maxZ:LAD.ZS},{minX:LAD.X1,maxX:LAD.X1+3,minZ:LAD.Z0-3,maxZ:LAD.ZS},{minX:LAD.X0-3,maxX:LAD.X1+3,minZ:LAD.Z0-3,maxZ:LAD.Z0},
    ...ladSpans(LAD.X0-3,LAD.X1+3).map(([a,b])=>({minX:a,maxX:b,minZ:LAD.ZS-1.2,maxZ:LAD.ZS+0.05})));
  // placas: nome da rua, bairro e "RUA SEM SAÍDA" na entrada
  {const x=LAD.EX+LAD.HW+LAD.SW-0.5,z=-151.5;inst(MAT.post,x,1.5,z,0.1,3,0.1,true);signPlane(PG,'LADEIRA DA SAUDADE',2.6,0.45,x,2.85,z+0.06,0,'#1e4f9a','#fff');signPlane(PG,'RUA SEM SAÍDA',2.6,0.45,x,2.3,z+0.06,0,'#f4f4f4','#c0201a');
    const x2=LAD.EX-LAD.HW-LAD.SW+0.5;inst(MAT.post,x2,1.7,z,0.1,3.4,0.1,true);signPlane(PG,'ALTO DA SAUDADE',3.2,0.6,x2,3.2,z+0.06,0,'#8a3a1a','#ffe9b0');colliders.push(aabb(x,z,0.12),aabb(x2,z,0.12));
    const x3=-140+LAD.HW+LAD.SW-0.5;inst(MAT.post,x3,1.5,z,0.1,3,0.1,true);signPlane(PG,'RUA DAS LAVADEIRAS',2.6,0.45,x3,2.85,z+0.06,0,'#1e4f9a','#fff');colliders.push(aabb(x3,z,0.12));}
  flushInst(PG);
  if(glowAt.length&&typeof glowMat!=='undefined'){const g=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),glowMat,glowAt.length),D=new THREE.Object3D();
    glowAt.forEach((p,i)=>{D.position.set(p[0],p[1],p[2]);D.scale.set(10,1,10);D.updateMatrix();g.setMatrixAt(i,D.matrix);});g.renderOrder=1;g.frustumCulled=false;PG.add(g);LAD.glow=g;}}
// ---------- minimapa e mapa (M): o mapa de Porto Dourado ganha o morro ao norte ----------
function ladMapCanvas(){if(typeof mapC==='undefined')return;const S=1.5,x0=-180,z0=LAD.ZN,c=makeCanvas(mapC.width,Math.round((345-z0)*S)),g=c.getContext('2d'),X=x=>(x-x0)*S,Z=z=>(z-z0)*S;
  g.fillStyle='#3a3a3f';g.fillRect(0,0,c.width,c.height);g.fillStyle='#55555c';bdRects.forEach(r=>g.fillRect(X(r[0]),Z(r[1]),r[2]*S,r[3]*S));g.drawImage(mapC,0,Z(-180));
  for(let z=LAD.ZN;z<LAD.ZS;z+=2)for(let x=LAD.X0;x<LAD.X1;x+=2){const h=ladT(x,z),k=clamp(h/34,0,1);g.fillStyle='rgb('+(96+50*k|0)+','+(128+28*k|0)+','+(78+12*k|0)+')';g.fillRect(X(x),Z(z),2*S+0.5,2*S+0.5);}
  g.lineCap=g.lineJoin='round';const path=S2=>{g.beginPath();S2.forEach((p,i)=>i?g.lineTo(X(p.x),Z(p.z)):g.moveTo(X(p.x),Z(p.z)));};
  for(const [col,w] of[['#b9b2a6',(LAD.HW+LAD.SW)*2*S],['#2b2b30',LAD.HW*2*S],['#d9b23a',1.5]])for(const rd of LAD.roads){g.strokeStyle=col;g.lineWidth=w;path(rd.S);g.stroke();}
  const B=LAD.balao;g.fillStyle='#b9b2a6';g.beginPath();g.arc(X(B.x),Z(B.z),(B.r+LAD.SW)*S,0,7);g.fill();g.fillStyle='#2b2b30';g.beginPath();for(let i=0;i<=160;i++){const a=i/160*Math.PI*2,r=ladDockRadius(B,a),
    x=X(B.x+Math.cos(a)*r),z=Z(B.z+Math.sin(a)*r);if(i===0)g.moveTo(x,z);else g.lineTo(x,z);}g.closePath();g.fill();
  g.fillStyle='#c9b48a';g.beginPath();
  for(let i=0;i<=24;i++){const x=B.x+2+i/4;if(i===0)g.moveTo(X(x),Z(ladApronEdge(x)));else g.lineTo(X(x),Z(ladApronEdge(x)));}
  g.lineTo(X(B.x+8),Z(LAD.mirante.minZ));g.lineTo(X(B.x+2),Z(LAD.mirante.minZ));g.closePath();g.fill();
  const m=LAD.mirante;g.fillStyle='#c9b48a';g.fillRect(X(m.minX),Z(m.minZ),(m.maxX-m.minX)*S,(m.maxZ-m.minZ)*S);
  g.fillStyle='#d8d2c4';for(const st of LAD.stairs)g.fillRect(X(st.x-st.hw),Z(st.ze),st.hw*2*S,(st.zs-st.ze)*S);
  g.strokeStyle='#8a7a5a';g.lineWidth=1;for(const h of LAD.houses){g.save();g.translate(X(h.x),Z(h.z));g.rotate(-h.ry);g.fillStyle=h.mat<0.55?'#e0b884':'#d89a7a';g.fillRect(-h.hw*S,-h.hd*S,h.w*S,h.d*S);g.strokeRect(-h.hw*S,-h.hd*S,h.w*S,h.d*S);g.restore();}
  g.fillStyle='#2f5a2a';for(const t of LAD.trees){g.beginPath();g.arc(X(t.x),Z(t.z),2.2,0,7);g.fill();}
  MAPC.porto={c,x0,z0};}

// ---------- ganchos nas funções do jogo ----------
// horizonte: não desenhar prédios de fundo em cima do morro; poste do meio da entrada sai
{const bd0=backdrop;backdrop=function(x0,z0,w,d){if(x0<LAD.X1+3&&x0+w>LAD.X0-1&&z0<LAD.ZS+4&&z0+d>LAD.ZN-40)return;return bd0.apply(this,arguments);};}
{const lp0=lamp;lamp=function(x,z){if(z<LAD.ZE&&(ladGap(x-0.5)||ladGap(x+0.5)))return;return lp0.apply(this,arguments);};}
{const bp0=buildPortoBrasil;buildPortoBrasil=function(){const r=bp0.apply(this,arguments);ladBuild();return r;};}
{const mc0=buildMapCanvases;buildMapCanvases=function(){const r=mc0.apply(this,arguments);ladMapCanvas();return r;};}
// Chão da ladeira, antes dos pequenos desníveis de cada pista.
{const b0=TERR.base;TERR.base=function(x,z){return ladIn(x,z)?ladH(x,z):b0(x,z);};}
// limite do mapa: dentro do morro vale o retângulo do bairro; na entrada, a passagem fica aberta
{const bf0=boundFor;boundFor=function(x,z){const r=bf0(x,z);if(r!==BOUND)return r;if(z<LAD.ZS+0.5&&x>LAD.X0-3&&x<LAD.X1+3)return LAD.B;if(z<LAD.ZE+2&&ladGap(x))return LAD.BG;return r;};}
// carros batem nas casas (caixas giradas)
{const rc0=resolveCar;resolveCar=function(v){const r=rc0.apply(this,arguments);if(v.pos.z<LAD.ZE+3&&v.pos.z>LAD.ZN&&v.pos.x>LAD.X0-3&&v.pos.x<LAD.X1+3){
    const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),o=v.parts.L/2-0.9;let hit=null;
    for(const s of[o,-o]){const p={x:v.pos.x+fx*s,z:v.pos.z+fz*s},h=ladPush(p,1.05);if(h){v.pos.x+=p.x-(v.pos.x+fx*s);v.pos.z+=p.z-(v.pos.z+fz*s);hit=h;}}
    if(hit&&(fx*hit.nx+fz*hit.nz)*Math.sign(v.speed)<-0.3)v.speed*=0.5;}return r;};}
{const lg0=updateLampGlow;updateLampGlow=function(dt){const r=lg0.apply(this,arguments);if(LAD.glow)LAD.glow.visible=glowMat.opacity>0.02&&curMap==='porto';return r;};}
addEventListener('DOMContentLoaded',()=>{
  // a pé: o Lucas não atravessa as casas
  const up0=updatePlayer;updatePlayer=function(dt){const r=up0.apply(this,arguments);if(!indoor&&!player.car&&ladIn(player.pos.x,player.pos.z)){if(ladPush(player.pos,0.35)){const gy=groundY(player.pos.x,player.pos.z);if(player.pos.y<gy)player.pos.y=gy;}}return r;};
  // câmera não entra no morro
  const uc0=updateCamera;updateCamera=function(dt){const r=uc0.apply(this,arguments);const c=camera.position;if(!(player.car&&carCamInt)&&ladIn(c.x,c.z)){const y=ladMeshH(c.x,c.z)+0.6;if(c.y<y)c.y=y;}return r;};
  // mapa (M): lugares do bairro
  if(typeof bmPlaces==='function'){const bp=bmPlaces;bmPlaces=function(){const out=bp.apply(this,arguments);if(curMap==='porto'){const m=LAD.mirante,st=LAD.stairs[0];
    out.push({name:'Alto da Saudade (ladeira)',x:LAD.EX,z:-160,icon:'⛰',cat:'Lugares'},{name:'Mirante da Saudade',x:(m.minX+m.maxX)/2,z:(m.minZ+m.maxZ)/2,icon:'🔭',cat:'Lugares'});
    if(st)out.push({name:'Escadaria do Rosário',x:st.x,z:st.zA,icon:'🚶',cat:'Lugares'});}return out;};}
});
