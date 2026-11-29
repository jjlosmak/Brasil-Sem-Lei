'use strict';
// ===================== LINHA 230 NOS BAIRROS NOVOS =====================
// Dois pontos novos entram na linha circular, na ordem em volta da cidade:
// · Beira-Mar: abrigo na calçada dos prédios. O ônibus desce pelo corredor de ônibus, para, segue até o retorno do fim
//   e volta pelo corredor do outro sentido até o canto sudeste.
// · Alto da Saudade (Mirante): abrigo no deck do mirante. O ônibus sobe a Ladeira da Saudade, para no balão de frente para
//   o abrigo, termina a volta e desce.
// Os outros pontos continuam iguais; a rota entre eles segue a malha (com a mão única).
const B230={stops:[],shelters:{}};
// abrigo da cidade (busStop) montado na altura certa: desloca as peças só durante a montagem
function b230Shelter(cx,cz,side,dy){const i0=inst,c0=colliders.length;if(dy)inst=function(m,x,y,z,a,b,c,d,e,f){return i0(m,x,y+dy,z,a,b,c,d,e,f);};
  try{busStop(cx,cz,side);}finally{inst=i0;}return SHELTERS[SHELTERS.length-1];}
function b230Build(){if(typeof AVB==='undefined'||typeof LAD==='undefined'||!LAD.road2)return;const PG=portoGroup,B=LAD.balao,m=LAD.mirante;
  B230.shelters.av=b230Shelter(126.3-18.55,250+3,'E',0);
  B230.shelters.hill=b230Shelter(-66+3,(m.minZ+1.45)+18.55,'N',m.h-0.15);
  flushInst(PG);}
function b230HillLoop(r,a1,a2,n){const out=[];for(let k=0;k<=n;k++){const a=a1+(a2-a1)*k/n;out.push({x:LAD.balao.x+Math.cos(a)*r,z:LAD.balao.z+Math.sin(a)*r});}return out;}
function b230MakeStops(){const S=LAD.road.S,E=S.length-1,Bc=LAD.balao,e=S[E-12],a0=(Math.atan2(e.z-Bc.z,e.x-Bc.x)+Math.PI*2)%(Math.PI*2),l=1.9;
  const av={special:'av',name:'Beira-Mar',sh:B230.shelters.av,x:AVB.LANES.S[2],z:250,heading:Math.PI,dir:{x:0,z:1},o:{x:-1,z:0},c:{x:AVB.LANES.S[2],z:250},wait:[],
    entryNode:malhaNode(140,140),exitNode:malhaNode(140,140)};
  av.before=[{x:137.8,z:150},{x:133.5,z:157},{x:130.25,z:165}];for(let z=173;z<240;z+=8)av.before.push({x:130.25,z});
  av.after=[];for(let z=258;z<=310;z+=8)av.after.push({x:130.25,z});
  av.after.push({x:131.5,z:316},{x:134,z:321},{x:137.5,z:324.5},{x:141,z:326.5},{x:144.5,z:326},{x:147.5,z:322},{x:149.3,z:316},{x:149.75,z:308});
  for(let z=300;z>=166;z-=8)av.after.push({x:149.75,z});av.after.push({x:146,z:158},{x:142.2,z:150},{x:142.2,z:146});
  const hill={special:'hill',name:'Alto da Saudade (Mirante)',sh:B230.shelters.hill,x:-68,z:Bc.z+6.6,heading:-Math.PI/2,dir:{x:1,z:0},o:{x:0,z:1},c:{x:-68,z:Bc.z+6.6},wait:[],
    entryNode:malhaNode(-84,-140),exitNode:malhaNode(-84,-140)};
  hill.before=[{x:-84+l,z:-144}].concat(malhaLane(S,0,E-12,l),b230HillLoop(7,a0-0.6,Math.PI/2+0.55,5));
  hill.after=b230HillLoop(6.5,Math.PI/2-0.7,a0-Math.PI*2+0.6,7).concat(malhaLane(S,E-14,0,l),[{x:-84-l,z:-144}]);
  return[hill,av];}
// pontos novos entram na sequência pela posição em volta da cidade (a linha é circular, ordenada pelo ângulo)
{const sb0=setupBusLine;setupBusLine=function(){const ok=sb0.apply(this,arguments);if(!ok||!B230.shelters.av)return ok;
    const ang=st=>Math.atan2(st.special?NODES[st.entryNode].z:st.z,st.special?NODES[st.entryNode].x:st.x);
    B230.stops=b230MakeStops();for(const sp of B230.stops){const a=ang(sp);let k=BUS.stops.findIndex(s=>ang(s)>a);if(k<0)k=BUS.stops.length;BUS.stops.splice(k,0,sp);}
    BUS.stops.forEach((s,i)=>s.k=i);return ok;};}
// rota: começa de onde o ônibus está (ponto comum, ponto novo, dentro do morro ou da avenida) e termina no próximo ponto
function b230Nearest(P,v){let bi=0,bd=1e9;P.forEach((p,i)=>{const d=Math.hypot(p.x-v.pos.x,p.z-v.pos.z);if(d<bd){bd=d;bi=i;}});return bi;}
function b230Start(v){const from=BUS.stops[v.bus.si],pts=[];let A,prev=-1;
  if(from&&from.special&&Math.hypot(from.x-v.pos.x,from.z-v.pos.z)<10){pts.push(...from.after);A=from.exitNode;}
  else if(from&&!from.special&&Math.hypot(from.x-v.pos.x,from.z-v.pos.z)<6){A=from.Nb;prev=from.Na;pts.push({x:from.c.x+from.dir.x*14+from.o.x*LANE,z:from.c.z+from.dir.z*14+from.o.z*LANE},segPt(from.Na,from.Nb,LANE,true));}
  else if(ladIn(v.pos.x,v.pos.z)&&v.pos.z<-149){const h=B230.stops.find(s=>s.special==='hill'),P=h.before.concat(h.after),k=b230Nearest(P,v);pts.push(...P.slice(k+1));A=h.exitNode;}
  else if(avIn(v.pos.x,v.pos.z)&&v.pos.z>151){const s=B230.stops.find(s=>s.special==='av'),P=s.before.concat(s.after),k=b230Nearest(P,v);pts.push(...P.slice(k+1));A=s.exitNode;}
  else{const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);A=nearestNode(v.pos.x+fx*12,v.pos.z+fz*12);prev=nearestNode(v.pos.x-fx*20,v.pos.z-fz*20);if(prev===A||!NODES[A].n.includes(prev))prev=-1;else pts.push(segPt(prev,A,LANE,true));}
  return{pts,A,prev};}
{const br0=busRouteTo;busRouteTo=function(v,st){const from=BUS.stops[v.bus.si];
    if(!B230.stops.length||(!st.special&&!(from&&from.special)&&!ladIn(v.pos.x,v.pos.z)&&!(avIn(v.pos.x,v.pos.z)&&v.pos.z>151)))return br0.apply(this,arguments);
    const s=b230Start(v),pts=s.pts;
    if(st.special){const nodes=busPath(s.prev,s.A,st.entryNode,-99);for(let i=0;i<nodes.length-1;i++)pts.push(segPt(nodes[i],nodes[i+1],LANE,false),segPt(nodes[i],nodes[i+1],LANE,true));
      pts.push(...st.before,{x:st.x,z:st.z,stop:true});}
    else{const nodes=busPath(s.prev,s.A,st.Na,st.Nb);for(let i=0;i<nodes.length-1;i++)pts.push(segPt(nodes[i],nodes[i+1],LANE,false),segPt(nodes[i],nodes[i+1],LANE,true));
      pts.push(segPt(st.Na,st.Nb,LANE,false));pts.push({x:st.c.x-st.dir.x*11+st.o.x*LANE,z:st.c.z-st.dir.z*11+st.o.z*LANE});pts.push({x:st.x,z:st.z,stop:true});}
    v.route=pts;v.ri=0;v.mode='route';if(v.bus.state!=='drive')v.bus.dt=0;v.bus.state='drive';v.bus.lastRi=0;};}
{const bp0=buildPortoBrasil;buildPortoBrasil=function(){const r=bp0.apply(this,arguments);b230Build();return r;};}
// desembarque na altura certa: a animação da porta começava em 0,75 m fixo (no mirante o ônibus está a ~25 m)
{const lb0=leaveBus;leaveBus=function(){const v=BUS.rider,dy=v?v.pos.y:0;const r=lb0.apply(this,arguments);if(dy&&typeof BUS_EXIT!=='undefined'&&BUS_EXIT.on&&BUS_EXIT.a){BUS_EXIT.a.y+=dy;player.pos.y+=dy;}return r;};}
// o limite de 180 s da linha só conta enquanto o ônibus está parado: trechos longos (pontos novos, volta no quarteirão
// por causa da mão única) faziam o ônibus "chegar" no meio do caminho. Ônibus travado continua sendo socorrido (35 s parado).
{const ub0=updateBuses;updateBuses=function(dt){for(const v of BUS.buses){const b=v.bus;if(b&&b.state==='drive'&&Math.abs(v.speed)>1.2)b.dt=Math.min(b.dt||0,120);}return ub0.apply(this,arguments);};}
