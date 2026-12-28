'use strict';
// ===================== MALHA VIÁRIA: MÃO ÚNICA, IA NO MORRO E GPS ATÉ O ALTO DA SAUDADE =====================
// · Mão única: um par de ruas paralelas em sentidos opostos (binário). A aresta proibida sai de NODES[i].n,
//   então tudo que usa a malha (IA, GPS, ônibus, aplicativo, polícia) respeita o sentido sem mudar nada.
//   O par é escolhido depois que a cidade monta os pontos de ônibus, para nenhum ponto ficar do lado proibido.
// · Morro: o carro da IA que chega na entrada da Ladeira da Saudade (x=-84) ou da Rua das Lavadeiras (x=-140)
//   às vezes sobe, faz o retorno no balão da rua sem saída e desce por uma das duas ruas, seguindo a curva.
// · GPS e carro de aplicativo: rota até o morro (ou saindo dele) segue a ladeira de verdade.
const MALHA={oneway:[],trips:0,prob:0.35};
const malhaNode=(x,z)=>NODES.findIndex(n=>Math.abs(n.x-x)<0.5&&Math.abs(n.z-z)<0.5);
// ---------- mão única ----------
// rua: {ax:'z',r:-84,dir:1} = rua horizontal z=-84 só no sentido +x (leste); {ax:'x',r:28,dir:1} = rua vertical x=28 só no sentido +z (sul)
function malhaShelterConflict(st,sh){const ix=ROADS.reduce((b,R,i)=>Math.abs(sh.x-R)<Math.abs(sh.x-ROADS[b])?i:b,0),jz=ROADS.reduce((b,R,j)=>Math.abs(sh.z-R)<Math.abs(sh.z-ROADS[b])?j:b,0);
  const ddx=Math.abs(sh.x-ROADS[ix]),ddz=Math.abs(sh.z-ROADS[jz]);
  if(ddx<ddz){if(st.ax!=='x'||ROADS[ix]!==st.r)return false;const d=-(Math.sign(sh.x-ROADS[ix])||1);return d!==st.dir;}
  if(st.ax!=='z'||ROADS[jz]!==st.r)return false;const d=Math.sign(sh.z-ROADS[jz])||1;return d!==st.dir;}
function malhaPick(){const shs=(typeof SHELTERS!=='undefined'?SHELTERS:[]).filter(s=>s.map==='porto'&&Math.abs(s.x)<135&&Math.abs(s.z)<135);
  const pairs=[[{ax:'z',r:-84,dir:1},{ax:'z',r:84,dir:-1}],[{ax:'z',r:-28,dir:1},{ax:'z',r:28,dir:-1}],[{ax:'x',r:-28,dir:-1},{ax:'x',r:28,dir:1}],[{ax:'x',r:84,dir:-1},{ax:'x',r:28,dir:1}],
    [{ax:'z',r:84,dir:1},{ax:'z',r:-84,dir:-1}],[{ax:'z',r:28,dir:1},{ax:'z',r:-28,dir:-1}],[{ax:'x',r:-28,dir:1},{ax:'x',r:28,dir:-1}]];
  const ok=st=>!shs.some(sh=>malhaShelterConflict(st,sh));
  for(const p of pairs)if(p.every(ok))return p;
  const singles=[].concat(...pairs).filter(ok);return singles.length?[singles[0]]:[];}
function malhaApplyOneway(list){MALHA.oneway=list;
  for(const st of list)NODES.forEach(nd=>{if((st.ax==='z'?nd.z:nd.x)!==st.r)return;
    nd.n=nd.n.filter(m=>{const o=NODES[m];if((st.ax==='z'?o.z:o.x)!==st.r)return true;const d=Math.sign(st.ax==='z'?o.x-nd.x:o.z-nd.z);return d===st.dir;});});}
function malhaAllowed(a,b){return NODES[a].n.includes(b);}
// pintura: setas brancas em todas as faixas, faixa central recapeada com tracejado branco e placas SENTIDO ÚNICO
function malhaPaint(){const PG=portoGroup;if(!MALHA.oneway.length)return;
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#f4f4f0';g.beginPath();g.moveTo(32,2);g.lineTo(54,26);g.lineTo(40,26);g.lineTo(40,62);g.lineTo(24,62);g.lineTo(24,26);g.lineTo(10,26);g.closePath();g.fill();
  const tex=new THREE.CanvasTexture(c),mat=new THREE.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),geo=new THREE.PlaneGeometry(1.4,3.2).rotateX(-Math.PI/2);
  const cover=M(0x4a4a4f),W=MAT.white;
  for(const st of MALHA.oneway){const along=st.ax==='z',ry=along?(st.dir>0?-Math.PI/2:Math.PI/2):(st.dir>0?Math.PI:0);
    const P=(t,o)=>along?[t,st.r+o]:[st.r+o,t];
    for(let i=0;i<ROADS.length-1;i++){const a=ROADS[i]+HRW,b=ROADS[i+1]-HRW,mid=(a+b)/2,L=b-a-7;
      if(!along&&praçaOcupaRua(st.r,mid))continue;
      {const [x,z]=P(mid,0);instSurface(cover,x,0.024,z,along?L:0.7,0.04,along?0.7:L,false);}
      for(let t=a+5;t<b-6;t+=4){const [x,z]=P(t+1,0);instSurface(W,x,0.03,z,along?2:0.14,0.04,along?0.14:2,false);}
      for(const t of[a+9,mid,b-12])for(const o of[-6,-2.2,2.2,6]){const [x,z]=P(t,o);const m=new THREE.Mesh(geo,mat);m.position.set(x,0.035,z);m.rotation.y=ry;m.renderOrder=2;superficiePorto(m);PG.add(m);}}
    // placas na saída de cada cruzamento, dos dois lados da rua
    const arrow=st.dir>0?(along?'→':'↓'):(along?'←':'↑');
    for(let i=0;i<ROADS.length-1;i++){const t=st.dir>0?ROADS[i]+13:ROADS[i+1]-13;if(!along&&praçaOcupaRua(st.r,t))continue;for(const s of[-1,1]){const [x,z]=P(t,s*8.8);
      inst(MAT.post,x,1.3,z,0.09,2.6,0.09,true);colliders.push(aabb(x,z,0.12));
      for(const f of[-1,1]){const ry2=along?(f>0?0:Math.PI):(f>0?Math.PI/2:-Math.PI/2),ox=along?0:f*0.065,oz=along?f*0.065:0;signPlane(PG,(st.dir>0?'SENTIDO ÚNICO '+arrow:arrow+' SENTIDO ÚNICO'),1.6,0.42,x+ox,2.45,z+oz,ry2,'#111','#fff');}}}}
  flushInst(PG);}
// ---------- IA no morro ----------
// pontos da faixa da direita ao longo das amostras S, do índice i0 até i1 (em qualquer sentido), a cada ~4 m
function malhaLane(S,i0,i1,off){const out=[],st=i1>=i0?1:-1;for(let i=i0;st>0?i<=i1:i>=i1;i+=st*4){const p=S[i],tx=p.tx*st,tz=p.tz*st;out.push({x:p.x-tz*off,z:p.z+tx*off});}
  const p=S[i1],tx=p.tx*st,tz=p.tz*st;out.push({x:p.x-tz*off,z:p.z+tx*off});return out;}
function malhaBalaoLoop(r){const S=LAD.road.S,B=LAD.balao,e=S[S.length-12],a0=Math.atan2(e.z-B.z,e.x-B.x),out=[];for(let k=0;k<=8;k++){const a=a0-0.6-k*(Math.PI*2-1.2)/8;out.push({x:B.x+Math.cos(a)*r,z:B.z+Math.sin(a)*r});}return out;}
// percurso completo: entra por 'ladeira' (x=-84) ou 'lavadeiras' (x=-140), vai até o balão e sai por uma das duas
function malhaHillPath(entry,exit){const S=LAD.road.S,Q=LAD.road2.S,j=LAD.road2.joinIdx,E=S.length-1,l=1.9;/* faixa um pouco mais ao centro: carro estacionado na beira não fecha a passagem */let pts=[];
  if(entry==='ladeira'){pts.push({x:-84+l,z:-144});pts=pts.concat(malhaLane(S,0,E-12,l));}
  else{pts.push({x:-140+l,z:-144});pts=pts.concat(malhaLane(Q,0,Q.length-4,l),malhaLane(S,j+3,E-12,l));}
  pts=pts.concat(malhaBalaoLoop(5.5));
  if(exit==='ladeira'){pts=pts.concat(malhaLane(S,E-14,0,l));pts.push({x:-84-l,z:-144});}
  else{pts=pts.concat(malhaLane(S,E-14,j+3,l),malhaLane(Q,Q.length-4,0,l));pts.push({x:-140-l,z:-144});}
  return pts;}
function malhaStartTrip(v,entry,exit){const G=malhaNode(exit==='ladeira'?-84:-140,-140);if(G<0)return false;
  v.hill={pts:malhaHillPath(entry,exit),exitNode:G,entry,exit,t:0,idx:0};v.wp=v.hill.pts.slice();v.A=G;v.B=G;v.hillTop=false;MALHA.trips++;return true;}
// direção: igual à IA normal (distância de segurança, preferência, contorno), mais devagar nas curvas fechadas do morro
// rota apagada (pânico com tiroteio, por exemplo): retoma do ponto do percurso mais perto, sem voltar
function malhaResume(v){const P=v.hill.pts;let bi=v.hill.idx,bd=1e9;for(let i=v.hill.idx;i<P.length;i++){const d=Math.hypot(P[i].x-v.pos.x,P[i].z-v.pos.z);if(d<bd){bd=d;bi=i;}if(d>bd+40)break;}v.hill.idx=bi;v.wp=P.slice(bi+1);}
function malhaDrive(v,dt){if(!v.wp)malhaResume(v);if(!v.wp.length){v.hill=null;v.hillCD=T+90;v.A=-1;v.B=v.exitNodeFallback!=null?v.exitNodeFallback:v.B;v.wp=null;return false;}
  const t=v.wp[0],dx=t.x-v.pos.x,dz=t.z-v.pos.z,dist=Math.hypot(dx,dz);
  if(dist<3.4){v.wp.shift();v.hill.idx++;if(Math.hypot(v.pos.x-LAD.balao.x,v.pos.z-LAD.balao.z)<LAD.balao.r)v.hillTop=true;return malhaDrive(v,dt);}
  const diff=wrapAng(Math.atan2(-dx,-dz)-v.heading);let ts=v.wp.length<3?6.5:(v.hill.speed||9.5);if(Math.abs(diff)>0.5)ts=Math.min(ts,4.5);
  const panic=v.panic>0||v.fleeing;if(v.panic>0)v.panic-=dt;if(panic)ts=Math.abs(diff)>0.5?7:14;
  // chegada na cidade: respeita o semáforo do cruzamento (rua vertical = eixo NS)
  // (o percurso termina numa rua vertical: chega pelo norte no morro, pelo sul na Beira-Mar)
  const G=NODES[v.hill.exitNode],P=v.hill.pts,sd=Math.sign(P[P.length-1].z-G.z)||-1,s=(v.pos.z-G.z)*sd;
  if(!panic&&s>12&&s<34&&Math.abs(v.pos.x-G.x)<12&&v.wp.length<10){const st=lightState('NS');if(st!=='G'&&(st==='R'||s>19))ts=Math.min(ts,Math.max(0,(s-15)*1.1));v.atLight=st!=='G'&&s<20;}else v.atLight=false;
  if(v.ghost>0)v.ghost-=dt;else{const gap=trafficGap(v,panic);if(gap<1e9)ts=Math.min(ts,Math.max(0,(gap-(panic?1.2:2.6))*(panic?1.5:0.95)));
    if(!panic&&ts>0.5&&trafficYield(v))ts=Math.min(ts,Math.max(0,Math.abs(v.speed)-3));unstick(v,dt,ts);}
  ts=Math.min(ts,terrBumpAhead(v));driveTraffic(v,ts,diff,dt);return true;}
{const ai0=aiCiv;aiCiv=function(v,dt){
    if(v.hill){if(v.mode!=='civ'){v.hill=null;v.wp=null;}else if(malhaDrive(v,dt))return;else{v.A=-1;v.B=v.hill?v.hill.exitNode:v.B;}}
    // chegou num cruzamento de entrada do morro e vai escolher a próxima rua: às vezes sobe
    if((!v.wp||!v.wp.length)&&!v.fleeing&&!(v.panic>0)&&curMap==='porto'&&typeof LAD!=='undefined'&&LAD.road2&&vHalfW(v)<1.2&&!v.police&&!(v.hillCD>T)&&Math.random()<MALHA.prob){
      const nd=NODES[v.B];if(nd&&nd.z===-140&&(nd.x===-84||nd.x===-140)&&!hillHasTraffic(v)&&!b230VaiSubir()){const entry=nd.x===-84?'ladeira':'lavadeiras',exit=Math.random()<0.5?'ladeira':'lavadeiras';
        if(malhaStartTrip(v,entry,exit)){v.exitNodeFallback=v.hill.exitNode;if(malhaDrive(v,dt))return;}}}
    return ai0.apply(this,arguments);};}
// ---------- GPS / aplicativo até o morro ----------
// trecho dentro do morro, do cruzamento de entrada até o ponto da rua mais perto do destino (pela ladeira ou pela Rua das Lavadeiras)
function malhaHillLeg(entry,to){const S=LAD.road.S,Q=LAD.road2.S,j=LAD.road2.joinIdx;let bm=1e9,bi=0,bq=1e9,qi=0;
  S.forEach((p,i)=>{const d=Math.hypot(p.x-to.x,p.z-to.z);if(d<bm){bm=d;bi=i;}});Q.forEach((p,i)=>{const d=Math.hypot(p.x-to.x,p.z-to.z);if(d<bq){bq=d;qi=i;}});
  const seq=(A,i0,i1)=>{const out=[],st=i1>=i0?1:-1;for(let i=i0;st>0?i<=i1:i>=i1;i+=st*5)out.push({x:A[i].x,z:A[i].z});out.push({x:A[i1].x,z:A[i1].z});return out;};
  const onQ=bq<bm;let pts;
  if(entry==='ladeira')pts=onQ?seq(S,0,j).concat(seq(Q,Q.length-1,qi)):seq(S,0,bi);
  else pts=onQ?seq(Q,0,qi):seq(Q,0,Q.length-1).concat(seq(S,j,bi));
  let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);return{pts,len};}
function malhaGridPath(A,B){const p=roadPath(A,B);let len=0;for(let i=1;i<p.length;i++)len+=Math.abs(NODES[p[i]].x-NODES[p[i-1]].x)+Math.abs(NODES[p[i]].z-NODES[p[i-1]].z);return{p,len};}
{const rp0=routePoints;routePoints=function(from,to){const fin=typeof ladIn==='function'&&ladIn(from.x,from.z),tin=typeof ladIn==='function'&&ladIn(to.x,to.z);
    if(regionOf(from.x,from.z)!=='porto'||regionOf(to.x,to.z)!=='porto'||(!fin&&!tin)||!LAD.road2)return rp0.apply(this,arguments);
    const ent={ladeira:malhaNode(-84,-140),lavadeiras:malhaNode(-140,-140)};
    if(fin&&tin){// dentro do morro: desce até a entrada mais perto e sobe de novo só se precisar (simples: segue as ruas do morro)
      const a=malhaHillLeg('ladeira',from),b=malhaHillLeg('ladeira',to);return[{x:from.x,z:from.z}].concat(a.pts.slice().reverse(),b.pts,[{x:to.x,z:to.z}]);}
    if(tin){const A=nearestNode(from.x,from.z);let best=null;for(const e in ent){const g=malhaGridPath(A,ent[e]),h=malhaHillLeg(e,to),L=g.len+h.len;if(!best||L<best.L)best={L,g,h};}
      return[{x:from.x,z:from.z}].concat(best.g.p.map(i=>({x:NODES[i].x,z:NODES[i].z})),best.h.pts,[{x:to.x,z:to.z}]);}
    const B=nearestNode(to.x,to.z);let best=null;for(const e in ent){const g=malhaGridPath(ent[e],B),h=malhaHillLeg(e,from),L=g.len+h.len;if(!best||L<best.L)best={L,g,h};}
    return[{x:from.x,z:from.z}].concat(best.h.pts.slice().reverse(),best.g.p.map(i=>({x:NODES[i].x,z:NODES[i].z})),[{x:to.x,z:to.z}]);};}
// carro devolvido à IA dentro do morro (fim de fuga, jogador largou o carro...): segue pela rua até a cidade, nunca em linha reta
{const sc0=setCivRoute;setCivRoute=function(v){if(v.hill&&v.hill.pts){v.mode='civ';v.target=null;v.fleeing=false;v.wp=null;malhaResume(v);return;}/* já estava num percurso (morro ou Beira-Mar): só retoma */
  if(typeof ladIn==='function'&&LAD.road2&&ladIn(v.pos.x,v.pos.z)&&v.pos.z<-149){const r=ladNear(v.pos.x,v.pos.z),entry=r&&r.seg&&r.seg.road===1?'lavadeiras':'ladeira';
    v.mode='civ';v.target=null;v.fleeing=false;malhaStartTrip(v,entry,Math.random()<0.5?'ladeira':'lavadeiras');v.exitNodeFallback=v.hill.exitNode;
    const P=v.hill.pts;let bi=0,bd=1e9;P.forEach((p,i)=>{const d=Math.hypot(p.x-v.pos.x,p.z-v.pos.z);if(d<bd){bd=d;bi=i;}});v.hill.idx=bi;v.wp=P.slice(bi+1);return;}
  return sc0.apply(this,arguments);};}
// mão única entra depois de a cidade montar os pontos de ônibus e antes de nascerem os carros
{const bp0=buildPortoBrasil;buildPortoBrasil=function(){const r=bp0.apply(this,arguments);malhaApplyOneway(malhaPick());malhaPaint();return r;};}
