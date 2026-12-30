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
// A carroceria longa precisa começar a curvar antes no cotovelo. A
// ocupação da ladeira continua protegida pelo controle de entrada existente.
function b230HillAccess(S,a,b){
  const spacing=2,shift=.48,dir=a<=b?1:-1,points=[];
  const add=i=>{const p=S[i];points.push({x:p.x-dir*p.tz*shift,z:p.z+dir*p.tx*shift});};
  for(let i=a;dir*(b-i)>0;i+=dir*spacing)add(i);
  add(b);
  const turns=new Set();
  for(let i=1;i<points.length-1;i++){
    const p=points[i-1],q=points[i],r=points[i+1];
    const angle=Math.abs(wrapAng(Math.atan2(q.x-p.x,q.z-p.z)-Math.atan2(r.x-q.x,r.z-q.z)));
    if(angle>.055*spacing)for(let k=Math.max(0,i-2);k<=Math.min(points.length-1,i+2);k++)turns.add(k);
  }
  return points.map((p,i)=>turns.has(i)?{...p,turn:true}:p);
}
// Ceder na boca da ladeira bloqueia o fluxo contrário: a dianteira
// do ônibus ainda atravessa o espaço de manobra do carro que está saindo.
// A espera começa antes do cruzamento, sem soltar a reserva de entrada.
// Quem acabou de descer já não conta como trânsito da ladeira, mas ainda ocupa a boca
// dela. Se o ônibus entra nesse momento, os dois encostam de lado e nenhum sai.
function b230BocaOcupada(v){
  return vehicles.some(o=>o!==v&&o.driver&&!o.dead&&o.pos.z>=-151&&o.pos.z<-138
    &&Math.abs(o.pos.x-LAD.EX)<6&&Math.cos(o.heading)<-.5);
}
function b230HillEntrySpeed(v,heading,target){
  if(!v.busLine||v.bus?.state!=='drive'||busNextStop(v)?.special!=='hill')return target;
  const {x,z}=v.pos;
  if(z<=-151||z>=-110||Math.abs(x-LAD.EX)>=5.8||Math.cos(heading)<=.65||!hillHasTraffic(v)&&!b230BocaOcupada(v))return target;
  return Math.min(target,Math.max(0,(z+126.5)*.62));
}
// A ladeira recebe um veículo por vez. Com o ônibus a caminho do Mirante, nenhum carro
// novo começa a subir; antes, eles entravam na frente e o ônibus esperava uma viagem atrás da outra.
function b230VaiSubir(){return BUS.buses.some(v=>v.bus.state==='drive'&&busNextStop(v)?.special==='hill');}
function b230MakeStops(){const S=LAD.road.S,E=S.length-1,Bc=LAD.balao,e=S[E-12],a0=(Math.atan2(e.z-Bc.z,e.x-Bc.x)+Math.PI*2)%(Math.PI*2),l=1.9;
  const av={special:'av',name:'Beira-Mar',sh:B230.shelters.av,x:AVB.LANES.S[2],z:250,heading:Math.PI,dir:{x:0,z:1},o:{x:-1,z:0},c:{x:AVB.LANES.S[2],z:250},wait:[],
    entryNode:malhaNode(140,140),exitNode:malhaNode(140,140)};
  // Aproximação gradual ao corredor exclusivo para não varrer a calçada.
  av.before=[{x:137.8,z:150},{x:134.8,z:156,turn:true},{x:132.35,z:162,turn:true},
    {x:131.65,z:167,turn:true},{x:131.45,z:178,turn:true},{x:131.14,z:188,turn:true},{x:130.9,z:198,turn:true},
    {x:130.55,z:206},{x:130.25,z:218},{x:130.25,z:234}];
  // Retorno interno. Só retomar a faixa externa após passar o poste a
  // leste; colisores, ponto de parada e rotas dos outros veículos não mudam.
  av.after=[];
  for(let z=258;z<=282;z+=8)av.after.push({x:130.25,z});
  av.after.push({x:130.45,z:290,turn:true},{x:131.05,z:298,turn:true},
    {x:131.6,z:306,turn:true},{x:131.8,z:313,turn:true});
  const cx=139.9,cz=318.7,r=8.1;
  for(let i=0;i<=14;i++){const a=i*Math.PI/14;
    const t=Math.max(0,(i-7)/7),inside=.38*t*t*(3-2*t);
    av.after.push({x:cx-r*Math.cos(a)-inside,z:cz+r*Math.sin(a),turn:true});}
  av.after.push({x:147.9,z:317,turn:true},{x:148.4,z:312.7,turn:true},{x:148.65,z:306,turn:true},{x:148.9,z:298,turn:true});
  for(let z=290;z>=186;z-=8)av.after.push({x:149.35,z});
  av.after.push({x:149.35,z:182},{x:149.02,z:174},{x:148.50,z:169},{x:146.80,z:162},
    {x:145.6,z:158},{x:142.2,z:150},{x:142.2,z:146});
  const hill={special:'hill',name:'Alto da Saudade (Mirante)',sh:B230.shelters.hill,x:-68.8,z:Bc.z+7,heading:-Math.PI/2,dir:{x:1,z:0},o:{x:0,z:1},c:{x:-68.8,z:Bc.z+7},wait:[],
    entryNode:malhaNode(-84,-140),exitNode:malhaNode(-84,-140)};
  hill.before=[{x:-84+l,z:-144}].concat(b230HillAccess(S,0,E-12),b230HillLoop(7,a0-0.6,Math.PI/2+0.55,5));
  hill.after=b230HillLoop(6,Math.PI/2-0.66,a0-Math.PI*2+0.6,9).map(p=>({...p,turn:true})).concat(b230HillAccess(S,E-14,0),[{x:-84-l,z:-144}]);
  return[hill,av];}
// pontos novos entram na sequência pela posição em volta da cidade (a linha é circular, ordenada pelo ângulo)
{const sb0=setupBusLine;setupBusLine=function(){const ok=sb0.apply(this,arguments);if(!ok||!B230.shelters.av)return ok;
    const ang=st=>Math.atan2(st.special?NODES[st.entryNode].z:st.z,st.special?NODES[st.entryNode].x:st.x);
    B230.stops=b230MakeStops();for(const sp of B230.stops){const a=ang(sp);let k=BUS.stops.findIndex(s=>ang(s)>a);if(k<0)k=BUS.stops.length;BUS.stops.splice(k,0,sp);}
    BUS.stops.forEach((s,i)=>s.k=i);return ok;};}
// rota: começa de onde o ônibus está (ponto comum, ponto novo, dentro do morro ou da avenida) e termina no próximo ponto
function b230Nearest(P,v){let bi=0,bd=1e9;P.forEach((p,i)=>{const d=Math.hypot(p.x-v.pos.x,p.z-v.pos.z);if(d<bd){bd=d;bi=i;}});return bi;}
// Encostado bem na frente do abrigo, o começo da volta fica ao lado do ônibus, dentro do
// círculo que ele consegue fazer. Mirando nele, o ônibus rodava sem parar no balão e fechava a ladeira.
const B230_RAIO=3.7;// 4 m/s virando 1,1 rad/s, os limites de aiRoute e driveCar
function b230Alcançáveis(v,points){
  const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
  const k=points.findIndex(p=>{const x=p.x-v.pos.x,z=p.z-v.pos.z;
    return Math.hypot(x*fx+z*fz,Math.abs(x*fz-z*fx)-B230_RAIO)>=B230_RAIO;});
  return points.slice(Math.max(0,k));
}
function b230Start(v){const from=BUS.stops[v.bus.si],next=BUS.stops[v.bus.next],pts=[];let A,prev=-1;
  if(from&&from.special&&Math.hypot(from.x-v.pos.x,from.z-v.pos.z)<10){pts.push(...b230Alcançáveis(v,from.after));A=from.exitNode;}
  else if(from&&!from.special&&Math.hypot(from.x-v.pos.x,from.z-v.pos.z)<6){A=from.Nb;prev=from.Na;pts.push({x:from.c.x+from.dir.x*14+from.o.x*LANE,z:from.c.z+from.dir.z*14+from.o.z*LANE},segPt(from.Na,from.Nb,LANE,true));}
  else if(ladIn(v.pos.x,v.pos.z)&&v.pos.z<-149||avIn(v.pos.x,v.pos.z)&&v.pos.z>151){
    const st=B230.stops.find(s=>s.special===(v.pos.z<0?'hill':'av'));
    const inBound=next===st;
    const points=inBound?st.before:st.after;
    const k=b230Nearest(points,v);
    pts.push(...points.slice(k+1));
    if(inBound)pts.push({x:st.x,z:st.z,stop:true});
    A=st.exitNode;
  }
  else{const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);A=nearestNode(v.pos.x+fx*12,v.pos.z+fz*12);prev=nearestNode(v.pos.x-fx*20,v.pos.z-fz*20);if(prev===A||!NODES[A].n.includes(prev))prev=-1;else pts.push(segPt(prev,A,LANE,true));}
  return{pts,A,prev};}
// Adaptador da malha dirigida de Porto. O preflight é compartilhável:
// outra cidade pode fornecer seus próprios arcos sem mudar a geometria.
function b230CityJoinPlan(v,join){
  const {node,goal,goalNext,branch}=join,center=NODES[node];
  const actor={x:v.pos.x,z:v.pos.z,h:v.heading,a:vLen(v)/2,b:vHalfW(v)};
  const near=(x,z)=>Math.hypot(x-center.x,z-center.z)<49,centerY=groundY(center.x,center.z);
  const obstacles=[];
  for(const o of vehicles){
    if(o===v||Math.abs(o.pos.y-centerY)>=2.4||!near(o.pos.x,o.pos.z))continue;
    const x=o.pos.x,z=o.pos.z,h=o.heading,ox=-Math.sin(h),oz=-Math.cos(h);
    const distance=Math.hypot(actor.x-x,actor.z-z);
    const closing=o.driver&&distance<33&&ox*-Math.sin(v.heading)+oz*-Math.cos(v.heading)<-.45
      &&(actor.x-x)*ox+(actor.z-z)*oz>4;
    const shape={x,z,h,a:vLen(o)/2,b:vHalfW(o),closing,
      stationary:(['parked','wreck'].includes(o.mode)||o===player.car&&o.mode==='player')&&Math.abs(o.speed)<.25};
    obstacles.push(shape);
    // Um carro em sentido oposto pode bloquear antes de estacionar por
    // recuperação. A projeção é limitada e não substitui a colisão real.
    if(closing&&o.speed>.25){
      const travel=Math.min(9,o.speed*2.4);
      for(let d=1.5;d<=travel;d+=1.5)obstacles.push({...shape,x:x+ox*d,z:z+oz*d});
    }
  }
  if(!obstacles.some(o=>o.stationary||o.closing))return {action:'keep'};
  for(const c of colliders){
    const x=(c.minX+c.maxX)/2,z=(c.minZ+c.maxZ)/2;
    if(near(x,z))obstacles.push({x,z,h:0,a:(c.maxZ-c.minZ)/2,b:(c.maxX-c.minX)/2});
  }
  for(const p of peds)if(!p.inside&&!p.inCar&&p.down<=0&&near(p.pos.x,p.pos.z))
    obstacles.push({x:p.pos.x,z:p.pos.z,h:0,a:.43,b:.43});
  if(!player.car&&!indoor&&near(player.pos.x,player.pos.z))
    obstacles.push({x:player.pos.x,z:player.pos.z,h:0,a:.45,b:.45});
  const prefix=v.route.slice(v.ri,branch),planned=v.route.slice(v.ri);
  const options=[];
  for(const next of center.n){
    if(next===join.originalNext)continue;
    const dest=NODES[next],dx=dest.x-center.x,dz=dest.z-center.z;
    const alignment=(-Math.sin(v.heading)*dx-Math.cos(v.heading)*dz)/Math.hypot(dx,dz);
    if(alignment<-.12)continue;
    const tail=busPath(node,next,goal,goalNext);
    const legal=tail[0]===next&&tail.at(-1)===goal&&!tail.includes(node)
      &&tail.slice(1).every((x,i)=>NODES[tail[i]].n.includes(x)&&x!==tail[i-1])
      &&NODES[goal].n.includes(goalNext)&&tail.at(-2)!==goalNext;
    if(!legal)continue;
    const alternative=[];
    busGridWaypoints(alternative,[node,...tail],-1,goalNext);
    alternative.push(...join.terminus);
    options.push({id:next,legal,alignment,points:prefix.concat(alternative),alternative});
  }
  options.sort((a,b)=>b.alignment-a.alignment||a.alternative.length-b.alternative.length||a.id-b.id);
  const plan=RouteClearance.choose(actor,planned,options,{road:trafficRoad,obstacles});
  return {...plan,route:options.find(o=>o.id===plan.id)?.alternative};
}
function b230CityJoinStop(v){
  const join=v.cityJoin;
  if(!join||v.ri<join.branch-10||v.ri>join.branch||v.panic>0)return false;
  // Passageiro da Linha 230 não é o motorista manual.
  if(v===player.car&&(BUS.rider!==v||!v.autopilot))return false;
  const center=NODES[join.node];
  if(Math.hypot(v.pos.x-center.x,v.pos.z-center.z)>24)return false;
  if((join.checked??-Infinity)+.5>T)return join.waiting===true;
  join.checked=T;
  const plan=b230CityJoinPlan(v,join);
  join.waiting=plan.action==='wait';
  if(plan.action==='detour'){
    v.route=v.route.slice(0,join.branch).concat(plan.route);
    v.cityRejoinChoice={node:join.node,target:plan.id,time:T};v.cityJoin=null;
  }
  return join.waiting||plan.action==='detour';
}
{const br0=busRouteTo;busRouteTo=function(v,st){const from=BUS.stops[v.bus.si];
    if(!B230.stops.length||(!st.special&&!(from&&from.special)&&!ladIn(v.pos.x,v.pos.z)&&!(avIn(v.pos.x,v.pos.z)&&v.pos.z>151)))return br0.apply(this,arguments);
    const s=b230Start(v),pts=s.pts;v.cityJoin=null;
    if(st.special&&!pts.at(-1)?.stop){
      busGridWaypoints(pts,busPath(s.prev,s.A,st.entryNode,-99),s.prev);
      pts.push(...st.before,{x:st.x,z:st.z,stop:true});}
    else if(!st.special){
      const nodes=busPath(s.prev,s.A,st.Na,st.Nb),branch=pts.length;
      const terminus=[{x:st.c.x-st.dir.x*11+st.o.x*LANE,z:st.c.z-st.dir.z*11+st.o.z*LANE},{x:st.x,z:st.z,stop:true}];
      busGridWaypoints(pts,nodes,s.prev,st.Nb);pts.push(...terminus);
      if(from?.special&&branch>0&&nodes.length>1)
        v.cityJoin={node:s.A,goal:st.Na,goalNext:st.Nb,originalNext:nodes[1],branch,terminus};}
    v.route=pts;v.ri=0;v.mode='route';if(v.bus.state!=='drive')v.bus.dt=0;v.bus.state='drive';v.bus.lastRi=0;};}
{const bp0=buildPortoBrasil;buildPortoBrasil=function(){const r=bp0.apply(this,arguments);b230Build();return r;};}
// desembarque na altura certa: a animação da porta começava em 0,75 m fixo (no mirante o ônibus está a ~25 m)
{const lb0=leaveBus;leaveBus=function(){const v=BUS.rider,dy=v?v.pos.y:0;const r=lb0.apply(this,arguments);if(dy&&typeof BUS_EXIT!=='undefined'&&BUS_EXIT.on&&BUS_EXIT.a){BUS_EXIT.a.y+=dy;player.pos.y+=dy;}return r;};}
// o limite de 180 s da linha só conta enquanto o ônibus está parado: trechos longos (pontos novos, volta no quarteirão
// por causa da mão única) faziam o ônibus "chegar" no meio do caminho. Ônibus travado continua sendo socorrido (35 s parado).
{const ub0=updateBuses;updateBuses=function(dt){for(const v of BUS.buses){const b=v.bus;if(b&&b.state==='drive'&&Math.abs(v.speed)>1.2)b.dt=Math.min(b.dt||0,120);}return ub0.apply(this,arguments);};}
