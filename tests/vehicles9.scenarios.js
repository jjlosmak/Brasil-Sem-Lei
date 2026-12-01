(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(player.car)exitCar();if(BUS.rider)BUS.rider=null;closeCell();mission=null;missionCD=0;story=42;wanted=0;crimeCD=0;policeAlertUntil=0;crimeAmnestyUntil=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;knockT=0;player.vel.set(0,0,0);player.pos.set(0,0,-140);psubQ.length=0;psubCur=null;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const isolate=(keep,fn)=>{const moved=[];for(const o of vehicles.concat(peds))if(!keep.includes(o)&&o!==player.car){o.pos.z+=900;moved.push(o);}try{return fn();}finally{moved.forEach(o=>o.pos.z-=900);}};
 reset();
 check('Each vehicle family has its own engine: gears for combustion, electric whine, moto, diesel and hybrid switching',()=>{reset();
   const kinds={popular:'car',ev:'ev',moto:'moto',truck:'diesel',bus:'diesel',pickup:'dl',sports:'v8',hybrid:'hybrid',lixo:'diesel',scooter:'ev'};
   for(const t in kinds){const v=spawnVehicle({x:0,z:-150,type:t,mode:'parked',fixed:true});const k=engineKind(v);removeVehicle(v);if(k!==kinds[t])throw Error(t+' '+k);}
   const v=spawnVehicle({x:0,z:-150,type:'popular',mode:'parked',fixed:true});const gears=[];for(const sp of[3,12,20,28,38]){v.speed=sp;engineState(v,0.1);engineState(v,0.1);gears.push(ENG.gear);}
   if(!gears.every((g,i)=>!i||g>gears[i-1]))throw Error('gears '+gears);removeVehicle(v);
   const h=spawnVehicle({x:0,z:-150,type:'hybrid',mode:'parked',fixed:true});h.speed=5;h._esp=5;ENG.thr=0;engineState(h,0.1);const evLow=ENG.ev;h.speed=22;h._esp=22;engineState(h,0.1);const fuelHigh=!ENG.ev;removeVehicle(h);
   return evLow&&fuelHigh;});
 check('Hybrid sedan is sold by Aurora and shows up in traffic',()=>dealerModels('dealer_aurora').includes('hybrid')&&CATALOG.hybrid.hybrid&&!!makeCar('hybrid',0xffffff).blk);
 check('Damage dents the body: bumper hangs, hood lifts, lights break, and repair puts everything back',()=>{reset();const v=spawnVehicle({x:0,z:-150,type:'sedan',mode:'parked',fixed:true});v.mesh.visible=true;const D=v.parts.dm;
   const y0=D.bf.position.y,m0=D.heads[0].material;v.hp=v.maxHp*0.15;updateCarsExtra(0.016);if(v._dl!==3)throw Error('level '+v._dl);
   if(!(D.bf.position.y<y0)||D.heads.some(h=>h.material===m0)||Math.abs(D.br.rotation.x)<0.2)throw Error('no visible damage');
   v.hp=v.maxHp;updateCarsExtra(0.016);const ok=v._dl===0&&Math.abs(D.bf.position.y-y0)<1e-6&&D.heads[0].material===m0&&D.br.rotation.x===0;removeVehicle(v);return ok;});
 check('Crashing a motorcycle at speed throws Lucas off and he falls',()=>{reset();const v=spawnVehicle({x:0,z:-140,heading:0,type:'moto',mode:'parked'});enterCar(v);
   return isolate([v],()=>{v.speed=20;updateCarsExtra(0.016);v.speed=2;updateCarsExtra(0.016);const ok=!player.car&&player.down>0&&player.hp<100&&v.fallen;
     run(0.2);const lying=Math.abs(v.parts.bg.rotation.z)>1;enterCar(v);updateCarsExtra(0.016);const up=!v.fallen&&v.parts.bg.position.y===0;exitCar();removeVehicle(v);return ok&&lying&&up;});});
 check('A small bump on the motorcycle does not throw Lucas off',()=>{reset();const v=spawnVehicle({x:0,z:-140,heading:0,type:'moto',mode:'parked'});enterCar(v);v.speed=9;updateCarsExtra(0.016);v.speed=4;updateCarsExtra(0.016);const ok=player.car===v;exitCar();removeVehicle(v);return ok;});
 check('Long vehicles collide along their whole length, and so does the carreta trailer',()=>{reset();const b=spawnVehicle({x:0,z:-150,heading:Math.PI/2,type:'bus',mode:'parked',fixed:true});
   const pts=carCircles(b);if(pts.length<5)throw Error('bus points '+pts.length);const c=spawnVehicle({x:0,z:-150,heading:0,type:'popular',mode:'parked',fixed:true});
   const ok1=isolate([b,c],()=>{run(0.3);return Math.hypot(c.pos.x-b.pos.x,c.pos.z-b.pos.z)>1.5;});
   const k=spawnVehicle({x:40,z:-150,heading:0,type:'carreta',mode:'parked',fixed:true});const tp=carCircles(k).filter(p=>p.tr);removeVehicle(b);removeVehicle(c);removeVehicle(k);
   if(!ok1)throw Error('car stayed inside the middle of the bus');return tp.length>=3&&tp.every(p=>p.z>-150);});
 check('Passengers comment on the driving: Helena complains about speed, Rafael about going slow',()=>{reset();const v=spawnVehicle({x:0,z:-140,heading:0,type:'sedan',mode:'parked'});enterCar(v);
   mission={def:{name:'t',update(){}},kind:'story',data:{rider:'helena'},timer:0,timed:false,obj:'',target:null};RIDER.cd=0;let said=[];const o=sayLine;window.sayLine=(n,t,x)=>{said.push(n+'|'+x);};
   try{for(let i=0;i<120;i++){v.speed=27;v._ps=27;updateRider(1/30,false);}if(!said.some(s=>s.startsWith('Helena|')&&RIDE_LINES.helena.fast.includes(s.slice(7))))throw Error('helena silent '+said);
     said=[];mission.data.rider='rafael';RIDER.cd=0;for(let i=0;i<400;i++){v.speed=4;updateRider(1/30,false);}if(!said.some(s=>s.startsWith(CAST.rafael.name+'|')))throw Error('rafael silent');
     said=[];RIDER.cd=0;updateRider(0.016,true);if(!said.length)throw Error('no crash line');}finally{window.sayLine=o;mission=null;exitCar();removeVehicle(v);}return true;});
 check('Line 230 buses drive the stop circuit and stop at the curb of the next stop',()=>{reset();run(0.5);if(BUS.stops.length<4)throw Error('stops '+BUS.stops.length);if(!BUS.buses.length)throw Error('no bus');
   const v=BUS.buses[0];if(v){const N=BUS.stops.length,ci=BUS.stops.findIndex((s,i)=>!s.special&&!BUS.stops[(i+1)%N].special);if(BUS.stops[v.bus.si].special||BUS.stops[v.bus.next].special){v.bus.si=ci;v.bus.next=(ci+1)%N;}}/* trecho da cidade: os pontos novos têm teste próprio */const si=v.bus.si,s0=BUS.stops[si];v.pos.set(s0.x,0,s0.z);v.heading=v.prevHeading=s0.heading;v.speed=0;v.mode='parked';Object.assign(v.bus,{state:'dwell',t:1,board:[],alight:0});let ok=false;for(let i=0;i<30*260&&!ok;i++){T+=1/30;player.pos.set(v.pos.x+9,0,v.pos.z+9);step(1/30);ok=v.bus.si!==si&&v.bus.state==='dwell';}
   if(!ok)throw Error('never reached next stop');const st=BUS.stops[v.bus.si];return Math.hypot(v.pos.x-st.x,v.pos.z-st.z)<7;});
 check('Lucas pays the fare, rides the bus and gets off at the next stop by the door',()=>{reset();run(0.3);const v=BUS.buses[0];if(!v)throw Error('no bus');if(v){const N=BUS.stops.length,ci=BUS.stops.findIndex((s,i)=>!s.special&&!BUS.stops[(i+1)%N].special);if(BUS.stops[v.bus.si].special||BUS.stops[v.bus.next].special){v.bus.si=ci;v.bus.next=(ci+1)%N;}}/* trecho da cidade: os pontos novos têm teste próprio */
   {const s0=BUS.stops[v.bus.si];v.pos.set(s0.x,0,s0.z);v.heading=v.prevHeading=s0.heading;}v.bus.state='dwell';v.bus.t=5;v.bus.board=[];v.bus.alight=0;v.mode='parked';v.speed=0;const d=busDoor(v,0.8);player.pos.set(d.x,0,d.z);const m0=money;money=Math.max(money,10);const mm=money;
   const it=busInteraction();if(!it||!it.fn)throw Error('no board option: '+(it&&it.label));it.fn();if(player.car!==v||money!==mm-BUS_FARE)throw Error('not boarded');
   const si=v.bus.si;const ok=run(240,()=>{player.pos.copy(v.pos);/* 240 s: com a mão única alguns trechos dão a volta no quarteirão */return v.bus.si!==si&&v.bus.state==='dwell';});if(!ok)throw Error('bus did not arrive');
   const it2=busInteraction();if(!it2||!/Descer/.test(it2.label))throw Error('no leave option');it2.fn();const st=BUS.stops[v.bus.si];
   return !player.car&&BUS.rider===null&&Math.hypot(player.pos.x-st.sh.x,player.pos.z-st.sh.z)<6;});
 check('People wait at bus stops and board when the bus arrives',()=>{reset();run(0.3);const v=BUS.buses[0];const st=BUS.stops[(v.bus.si+1)%BUS.stops.length];st.wait.forEach(p=>removePed(p));st.wait=[];
   for(let i=0;i<2;i++){const p=spawnPed(st.sh.x,st.sh.z);p.hold=true;p.state='static';p.home={x:st.sh.x,z:st.sh.z,face:0};st.wait.push(p);}const waiting=st.wait.slice();v.bus.si=st.k;v.pos.set(st.x,0,st.z);v.heading=st.heading;busArrive(v);v.bus.state='dwell';v.bus.t=8;v.mode='parked';
   run(4);return waiting.every(p=>!peds.includes(p));});
 check('New heavy vehicles and the old cars build in the block style',()=>{reset();const bad=[];for(const t of Object.keys(HEAVY2).concat(['fusca','kombi','van','ambulance'])){const v=spawnVehicle({x:0,z:-150,type:t,mode:'parked',fixed:true});const P=v.parts;
     if(t in HEAVY2?(!P.heavy||P.wheels.length<4||!P.steerW||!P.seat):(!P.blk||!P.door||P.wheels.length!==4))bad.push(t);if(!isHeavy(t)&&t in HEAVY2)bad.push(t+' drive');removeVehicle(v);}
   if(bad.length)throw Error(bad.join(','));return true;});
 check('Interior camera stays inside the cab of the new trucks and buses',()=>{reset();const bad=[];for(const type of ['micro','rodoviario','lixo','fusca','kombi','van']){const v=spawnVehicle({x:0,z:-140,heading:-Math.PI/2,type,mode:'parked'});enterCar(v);carCamInt=true;
     camYaw=v.heading;camPitch=0.03;updateCamera(1/60);v.mesh.updateMatrixWorld(true);const local=v.parts.bg.worldToLocal(camera.position.clone());const P=v.parts;const top=P.top!=null?P.top:3;
     if(local.y>=top||Math.abs(local.x)>1.1||local.y<0.8)bad.push(type+' '+local.y.toFixed(2)+'/'+top);exitCar();removeVehicle(v);}carCamInt=false;if(bad.length)throw Error(bad.join(', '));});
 reset();return results;
})()
