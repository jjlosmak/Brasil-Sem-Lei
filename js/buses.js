'use strict';
// =====================================================================================
//  ETAPA 9 — LINHA DE ÔNIBUS EM PORTO DOURADO: dois ônibus da linha 230 rodam em circuito
//  pelos pontos de verdade da cidade, encostam no meio-fio, gente desce e sobe, e o Lucas
//  pode pegar o ônibus ($3) e descer em qualquer ponto.
// =====================================================================================
const BUS_FARE=3,BUS_DWELL=8;
const BUS={stops:[],buses:[],ready:false,rider:null,t:0};
const STOP_NAMES={house:'Casa do Lucas',hospital:'Hospital',police:'Delegacia',mechanic:'Oficina Turbo',guns:'Arsenal',clothes:'Loja de Roupas',barber:'Barbearia',market:'Mercadinho 24H',club:'Boate',ferraz:'Grupo Ferraz',mansion:'Mansão',penthouse:'Torre Aurora',apart:'Edifício Aurora'};
const nodeIdx=(i,j)=>j*NR+i;
function stopInfo(sh,k){const ix=ROADS.reduce((b,R,i)=>Math.abs(sh.x-R)<Math.abs(sh.x-ROADS[b])?i:b,0),jz=ROADS.reduce((b,R,j)=>Math.abs(sh.z-R)<Math.abs(sh.z-ROADS[b])?j:b,0);
  const ddx=Math.abs(sh.x-ROADS[ix]),ddz=Math.abs(sh.z-ROADS[jz]);let st;
  if(ddx<ddz){const X=ROADS[ix],s=Math.sign(sh.x-X)||1,dir={x:0,z:-s};let j0=0;while(j0<ROADS.length-2&&ROADS[j0+1]<=sh.z)j0++;
    const a=nodeIdx(ix,j0),b=nodeIdx(ix,j0+1);st={dir,c:{x:X,z:sh.z},Na:dir.z>0?a:b,Nb:dir.z>0?b:a};}
  else{const Z=ROADS[jz],s=Math.sign(sh.z-Z)||1,dir={x:s,z:0};let i0=0;while(i0<ROADS.length-2&&ROADS[i0+1]<=sh.x)i0++;
    const a=nodeIdx(i0,jz),b=nodeIdx(i0+1,jz);st={dir,c:{x:sh.x,z:Z},Na:dir.x>0?a:b,Nb:dir.x>0?b:a};}
  st.o={x:-st.dir.z,z:st.dir.x};st.sh=sh;st.x=st.c.x+st.o.x*4.4;st.z=st.c.z+st.o.z*4.4;st.heading=Math.atan2(-st.dir.x,-st.dir.z);st.wait=[];st.k=k;
  let nm=null,bd=48;for(const t in STOP_NAMES)if(SHOPS_AT[t]){const d=Math.hypot(SHOPS_AT[t].x-sh.x,SHOPS_AT[t].z-sh.z);if(d<bd){bd=d;nm=STOP_NAMES[t];}}st.name=nm||'Quadra '+(k+1);return st;}
function setupBusLine(){const shs=SHELTERS.filter(s=>s.map==='porto'&&Math.abs(s.x)<135&&Math.abs(s.z)<135);if(shs.length<3)return false;
  shs.sort((a,b)=>Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x));BUS.stops=shs.slice(0,9).map(stopInfo);
  const seen={};BUS.stops.forEach(s=>{if(seen[s.name])s.name+=' '+(seen[s.name]+1);seen[s.name]=(seen[s.name]||0)+1;});return true;}
function busDoor(v,out){const h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h),L=v.parts.L;return{x:v.pos.x+rx*(1.4+(out||0))+fx*(L/2-1.4),z:v.pos.z+rz*(1.4+(out||0))+fz*(L/2-1.4)};}
function spawnLineBus(si0){const N=BUS.stops.length;let si=si0,st=null;for(let k=0;k<N;k++){const c=BUS.stops[(si0+k)%N];if(freeSpot(c.x,c.z,7)&&(k===0||focusDist(c.x,c.z)>45||!BUS.buses.length)){si=(si0+k)%N;st=c;break;}}if(!st)return null;const v=spawnVehicle({x:st.x,z:st.z,heading:st.heading,type:'bus',mode:'parked',fixed:true,color:0x1a5fd0});
  v.driver=true;v.rideCar=true;v.busLine=true;v.routeSpeed=9;const sg=v.parts.det.children.find(m=>m.geometry&&m.geometry.parameters&&m.geometry.parameters.width===1.9);if(sg)sg.material=new THREE.MeshBasicMaterial({map:signTex('230 CIRCULAR · CENTRO','#111','#ffb000',512,64)});v.bus={si,state:'dwell',t:2,next:(si+1)%BUS.stops.length,board:[],alight:0,pt:1};return v;}
function busGridWaypoints(points,nodes,prev,exit){
  for(let i=0;i<nodes.length;i++){
    const a=nodes[i],b=nodes[i+1]??exit;
    if(b==null)break;
    for(const p of pontosDeCurva(nodes[i-1]??prev,a,b,LANE))points.push({...p,turn:true});
    points.push(segPt(a,b,LANE,false));
    if(i<nodes.length-1)points.push(segPt(a,b,LANE,true));
  }
}
function busRouteTo(v,st){const from=BUS.stops[v.bus.si],pts=[];let A;
  let prev;if(from&&Math.hypot(from.x-v.pos.x,from.z-v.pos.z)<6){A=from.Nb;prev=from.Na;pts.push({x:from.c.x+from.dir.x*14+from.o.x*LANE,z:from.c.z+from.dir.z*14+from.o.z*LANE},segPt(from.Na,from.Nb,LANE,true));}
  else{const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);A=nearestNode(v.pos.x+fx*12,v.pos.z+fz*12);prev=nearestNode(v.pos.x-fx*20,v.pos.z-fz*20);if(prev===A||!NODES[A].n.includes(prev))prev=-1;else pts.push(segPt(prev,A,LANE,true));}
  busGridWaypoints(pts,busPath(prev,A,st.Na,st.Nb),prev,st.Nb);
  pts.push({x:st.c.x-st.dir.x*11+st.o.x*LANE,z:st.c.z-st.dir.z*11+st.o.z*LANE});pts.push({x:st.x,z:st.z,stop:true});
  v.route=pts;v.ri=0;v.mode='route';if(v.bus.state!=='drive')v.bus.dt=0;v.bus.state='drive';v.bus.lastRi=0;}
// caminho sem retorno (ônibus não faz meia-volta): busca em largura sobre (nó anterior, nó atual)
function busPath(prev,A,goal,goalNext){const key=(p,c)=>p+'>'+c,q=[[prev,A]],came={};came[key(prev,A)]=null;
  while(q.length){const [p,c]=q.shift();if(c===goal&&p!==goalNext){const out=[c];let k=key(p,c);while(came[k]){const [pp,cc]=came[k];out.unshift(cc);k=key(pp,cc);}return out;}
    for(const n of NODES[c].n){if(n===p)continue;const k=key(c,n);if(k in came)continue;came[k]=[p,c];q.push([c,n]);}}
  return roadPath(A,goal);}
function busNextStop(v){return BUS.stops[v.bus.next];}
// ---------- gente esperando no ponto ----------
function fillStop(st){if(st.wait.length||focusDist(st.sh.x,st.sh.z)>75||Math.random()<0.35)return;const n=1+Math.floor(Math.random()*3);
  for(let i=0;i<n;i++){const x=st.sh.x+(Math.random()-0.5)*2.4*Math.abs(st.dir.x||0.4)+st.o.x*0.4,z=st.sh.z+(Math.random()-0.5)*2.4*Math.abs(st.dir.z||0.4)+st.o.z*0.4;
    const p=spawnPed(x,z);p.hold=true;p.state='static';p.home={x,z,face:Math.atan2(st.o.x,st.o.z)};p.busWait=st.k;st.wait.push(p);}}
function busArrive(v){const st=BUS.stops[v.bus.si];v.bus.board=st.wait.slice();v.bus.alight=Math.random()<0.7?1+Math.floor(Math.random()*2):0;v.bus.pt=0.8;st.wait=[];beep(300,0.15,'sine',0.05);}
function busPassengers(v,dt){const b=v.bus;b.pt-=dt;if(b.pt>0)return;b.pt=0.9;const door=busDoor(v,0.6);
  if(b.alight>0){b.alight--;const p=spawnPed(door.x,door.z);p.group.rotation.y=v.heading-Math.PI/2;assignPedPath(p);if(Math.random()<0.3)say(p,mpick(['Valeu, motorista!','Brigado!','Até mais!']),2);return;}
  const p=b.board.shift();if(p){if(peds.includes(p)){if(Math.random()<0.4)say(p,mpick(['Bom dia, motorista!','Passa no Centro?','Ufa, chegou!']),2);removePed(p);}}}
// ---------- atualização ----------
function updateBuses(dt){if(!BUS.ready){if(!started||!SHELTERS.length)return;BUS.ready=setupBusLine();if(!BUS.ready)return;}
  if(curMap!=='porto'){return;}
  BUS.buses=BUS.buses.filter(v=>vehicles.includes(v)&&!v.dead&&v.burn<=0);
  BUS.t-=dt;if(BUS.t<=0){BUS.t=5;const N=BUS.stops.length;if(BUS.buses.length<2){const si=BUS.buses.length?(BUS.buses[0].bus.si+Math.floor(N/2))%N:Math.floor(Math.random()*N);
      if(focusDist(BUS.stops[si].x,BUS.stops[si].z)>45||!BUS.buses.length){const v=spawnLineBus(si);if(v)BUS.buses.push(v);}}
    BUS.stops.forEach(fillStop);}
  for(const v of BUS.buses){const b=v.bus;
    if(b.state==='dwell'){v.speed*=0.8;b.t-=dt;busPassengers(v,dt);if(b.t<=0&&!b.board.length&&b.alight<=0){const st=busNextStop(v);busRouteTo(v,st);if(BUS.rider===v)showMsg('🚌 Próximo ponto: '+st.name);}continue;}
    b.dt+=dt;unblockRide(v,dt);b.still=Math.abs(v.speed)<0.3?(b.still||0)+dt:0;
    if(b.still>35){
      b.still=0;
      const next=v.route[v.ri];
      const toward=next&&((v.pos.x-next.x)*Math.sin(v.heading)+(v.pos.z-next.z)*Math.cos(v.heading));
      if(!next||toward<0){busRouteTo(v,busNextStop(v));continue;}
    }
    const last=v.route[v.route.length-1],dl=Math.hypot(last.x-v.pos.x,last.z-v.pos.z);
    if(v.ri<(b.lastRi||0)||v.ri>=v.route.length-1)v.ri=v.route.length-1;b.lastRi=v.ri;if(dl<6)v.speed*=0.9;
    // No Mirante, a porta abre só depois de o ônibus terminar de encostar.
    const dockSpeed=busNextStop(v)?.special==='hill' ? .4 : 4;
    if(dl<6&&Math.abs(v.speed)<dockSpeed){v.mode='parked';b.si=b.next;b.next=(b.next+1)%BUS.stops.length;b.state='dwell';b.t=BUS_DWELL;b.board=[];b.alight=0;
      busArrive(v);if(BUS.rider===v){beep(660,0.08,'square',0.06);showMsg('🚌 Ponto '+BUS.stops[b.si].name+' — aperte E para descer');}}}
  if(BUS.rider&&player.car!==BUS.rider){BUS.rider.autopilot=false;BUS.rider=null;}}
function boardBus(v){if(money<BUS_FARE){showMsg('Passagem: $'+BUS_FARE+'. Você não tem dinheiro.');return;}money-=BUS_FARE;
  player.car=v;v.autopilot=true;player.group.visible=false;camYaw=v.heading;camPitch=0.22;camInit=false;lastMouse=-10;BUS.rider=v;
  beep(880,0.06,'square',0.06);showMsg('🚌 Linha 230 · passagem $'+BUS_FARE+'. Próximo ponto: '+busNextStop(v).name);}
function leaveBus(){const v=BUS.rider;if(!v)return;const door=busDoor(v,1.3);exitCar();v.autopilot=false;BUS.rider=null;player.pos.set(door.x,0.15,door.z);showMsg('🚌 Você desceu no ponto '+BUS.stops[v.bus.si].name);}
function busInteraction(){if(curMap!=='porto'||indoor)return null;
  if(BUS.rider){const v=BUS.rider;if(player.car!==v)return null;if(v.bus.state==='dwell')return{label:'E — Descer do ônibus (ponto '+BUS.stops[v.bus.si].name+')',fn:leaveBus};
    return{label:'🚌 Linha 230 — próximo ponto: '+busNextStop(v).name+' (F desce já, no meio do caminho)',fn:null};}
  if(player.car)return null;const f=focusPos();
  for(const v of BUS.buses){if(v.bus.state!=='dwell'||v.bus.t<1)continue;const d=busDoor(v,0.8);if(Math.hypot(d.x-f.x,d.z-f.z)<3.6)return{label:'E — Pegar o ônibus · Linha 230 ($'+BUS_FARE+')',fn:()=>boardBus(v)};}
  for(const st of BUS.stops){if(Math.hypot(st.sh.x-f.x,st.sh.z-f.z)>2.6)continue;let nd=1e9;for(const v of BUS.buses)nd=Math.min(nd,Math.hypot(v.pos.x-st.x,v.pos.z-st.z));
    return{label:'🚌 Ponto '+st.name+' · Linha 230'+(nd<1e8?' — ônibus a '+Math.round(nd)+' m':''),fn:null};}
  return null;}
const _deliveryInteractionB=deliveryInteraction;
deliveryInteraction=function(){return busInteraction()||_deliveryInteractionB();};
const _updatePhoneB=updatePhone;
updatePhone=function(dt){_updatePhoneB(dt);updateBuses(dt);};
