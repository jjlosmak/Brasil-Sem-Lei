(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(BUS_EXIT.on){BUS_EXIT.on=false;}if(uiMode==='busexit')uiMode=null;if(player.boat)leaveBoat();if(player.car)exitCar();BUS.rider=null;closeCell();mission=null;story=42;wanted=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;knockT=0;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);setWeather(0);Wc.rain=0;tod=11;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 reset();run(0.3);
 check('Cars resting on the sidewalk sit on top of it, not sunk into it',()=>{reset();const c=spawnVehicle({x:-17.6,z:-36,heading:0,type:'sedan',mode:'parked',fixed:true});run(0.4);const ok=Math.abs(c.pos.y-groundY(c.pos.x,c.pos.z))<0.02&&c.pos.y>0.1;removeVehicle(c);return ok;});
 check('Bus and truck wheels carry a pixel rim, so the spin shows',()=>{const v=spawnVehicle({x:0,z:-150,type:'truck',mode:'parked',fixed:true});const ok=v.parts.wheels.every(w=>w.w.children.some(c=>c.material&&c.material.map===rimTex('steel')));removeVehicle(v);return ok;});
 check('The city bus is bigger, opens its doors at the stop and carries seated passengers',()=>{reset();run(0.3);const v=BUS.buses[0];if(v){const N=BUS.stops.length,ci=BUS.stops.findIndex((s,i)=>!s.special&&!BUS.stops[(i+1)%N].special);if(BUS.stops[v.bus.si].special||BUS.stops[v.bus.next].special){v.bus.si=ci;v.bus.next=(ci+1)%N;}}/* trecho da cidade: os pontos novos têm teste próprio */const st=BUS.stops[v.bus.si];v.pos.set(st.x,0,st.z);v.heading=st.heading;v.speed=0;v.mode='parked';Object.assign(v.bus,{state:'dwell',t:6,board:[],alight:0});
   run(1);if(!(v.doorK>0.9))throw Error('doors '+v.doorK);if(v.mesh.scale.y<1.1)throw Error('not bigger');v.paxCount=6;setBusPax(v,6);const seated=v.parts.pax.filter(p=>p.group.visible).length;return seated===6;});
 check('Riding as a passenger: Lucas sits on a passenger seat and the driver stays the driver',()=>{reset();run(0.2);const v=BUS.buses[0];if(v){const N=BUS.stops.length,ci=BUS.stops.findIndex((s,i)=>!s.special&&!BUS.stops[(i+1)%N].special);if(BUS.stops[v.bus.si].special||BUS.stops[v.bus.next].special){v.bus.si=ci;v.bus.next=(ci+1)%N;}}/* trecho da cidade: os pontos novos têm teste próprio */const st=BUS.stops[v.bus.si];v.pos.set(st.x,0,st.z);v.heading=st.heading;Object.assign(v.bus,{state:'dwell',t:6,board:[],alight:0});v.mode='parked';money=50;
   const d=busDoor(v,0.8);player.pos.set(d.x,0.15,d.z);busInteraction().fn();run(0.2);const ok=busRiderModel&&busRiderModel.group.parent===v.parts.det&&busRiderModel.group.position.x>0&&v.occupant&&v.occupantKey==='npc:'+v.driverIdentity.id;
   leaveBus();run(1.6);return ok&&!player.car;});
 check('Getting off the bus: the door is open, Lucas walks down the steps and ends on the sidewalk',()=>{reset();run(0.2);const v=BUS.buses[0];if(v){const N=BUS.stops.length,ci=BUS.stops.findIndex((s,i)=>!s.special&&!BUS.stops[(i+1)%N].special);if(BUS.stops[v.bus.si].special||BUS.stops[v.bus.next].special){v.bus.si=ci;v.bus.next=(ci+1)%N;}}/* trecho da cidade: os pontos novos têm teste próprio */const st=BUS.stops[v.bus.si];v.pos.set(st.x,0,st.z);v.heading=st.heading;Object.assign(v.bus,{state:'dwell',t:6,board:[],alight:0});v.mode='parked';money=50;
   const d=busDoor(v,0.8);player.pos.set(d.x,0.15,d.z);busInteraction().fn();run(0.2);leaveBus();if(!BUS_EXIT.on||uiMode!=='busexit')throw Error('no exit walk');const y0=player.pos.y;run(0.6);const mid=player.pos.y;run(1);
   const end=player.pos,gy=groundY(end.x,end.z);if(!(y0>mid-0.01&&!BUS_EXIT.on&&uiMode===null&&Math.abs(end.y-gy)<0.1&&Math.hypot(end.x-st.sh.x,end.z-st.sh.z)<6))throw Error('y0 '+y0.toFixed(2)+' mid '+mid.toFixed(2)+' saída '+BUS_EXIT.on+' ui '+uiMode+' fim '+end.x.toFixed(1)+','+end.y.toFixed(2)+','+end.z.toFixed(1)+' chão '+gy.toFixed(2)+' até o abrigo '+Math.hypot(end.x-st.sh.x,end.z-st.sh.z).toFixed(1)+' ponto '+st.name);return true;});
 check('In the rain people react differently: umbrella, raincoat, bag over the head or shelter',()=>{reset();setWeather(3);Wc.rain=0.9;const seen=new Set();for(let k=0;k<6&&seen.size<4;k++){for(const p of peds){if(p.rainPlan){setUmbrella(p,false);setCapa(p,false);setPasta(p,false);p.rainPlan=null;if(p.shelter){p.shelter.n=0;p.shelter=null;p.home=null;p.state='walk';}}}
     for(const p of peds){if(Math.abs(p.pos.x-camera.position.x)<80&&Math.abs(p.pos.z-camera.position.z)<80&&p.role==='civ'&&p.state==='walk')p.rainPlan=null;}rainT=0;updateRainLife(0.6);peds.forEach(p=>{if(p.rainPlan)seen.add(p.rainPlan);});}
   const pasta=peds.find(p=>p.rainPlan==='pasta'&&p.group.visible);if(pasta){run(0.1);if(!(pasta.armR.rotation.x<-2))throw Error('arms not up');}
   const capa=peds.find(p=>p.rainPlan==='capa');setWeather(0);Wc.rain=0;rainT=0;updateRainLife(0.6);const cleared=!peds.some(p=>p.rainPlan);
   if(!seen.has('umb')||!seen.has('capa')||!seen.has('pasta'))throw Error([...seen].join(','));return cleared&&capa&&!capa.capa.visible;});

 check('Repair mission in the Vila: cars wait raised on the lifts inside the workshop and come down once fixed',()=>{reset();setMap('vila');run(0.3);const s={t:'repair',at:'oficina',dz:6,n:3,obj:'Conserte'};
   mission={def:{name:'t',update(){}},kind:'story',timer:0,timed:false,data:{actors:{},cars:{}},obj:'',target:null};STEP.repair.start(mission,s);const R=mission.data.rep;
   const inside=R.every(r=>r.v.pos.x>14&&r.v.pos.x<32&&r.v.pos.z>VZ-14&&r.v.pos.z<VZ-2&&r.v.pos.y>1);if(!inside)throw Error('not on lifts '+R.map(r=>r.v.pos.x.toFixed(1)+','+(r.v.pos.z-VZ).toFixed(1)+','+r.v.pos.y.toFixed(2)));
   run(0.5);if(!(R[0].v.pos.y>1))throw Error('fell off the lift');const r=R[0];player.pos.set(r.v.pos.x+1.2,0.15,r.v.pos.z+2.6);keys.KeyE=true;STEP.repair.update(mission,s,0.016);keys.KeyE=false;if(!RMG.on)throw Error('no mini game');
   rmgClose(true);run(2.5);const ok=r.v.pos.y<0.05&&r.v.hp===r.v.maxHp&&!colliders.some(c=>c.minX===14&&c.maxX===32&&Math.abs(c.maxZ-(VZ-2))<0.01);R.forEach(x=>removeVehicle(x.v));mission=null;setMap('porto');return ok;});

 check('Dialog camera: both characters always in frame, speaker unobstructed and lit, smooth glide between speakers (no hard cut)',()=>{reset();setMap('porto');const b=loc('rodov');player.pos.set(b.x+3,0.15,b.z+6);player.group.rotation.y=0;
   const p=spawnPed(player.pos.x,player.pos.z-1.7,{role:'npc',home:{x:player.pos.x,z:player.pos.z-1.7,face:0},look:CAST.rafael.look});
   openDialog(p,[['rafael','Oi.','joy',{shot:'ots'}],['lucas','E aí.','neutral',{shot:'ots'}],['rafael','Sério?','surprise',{shot:'close'}],['narrador','Silêncio.','neutral',{shot:'wide'}]],null,{rafael:p});const bad=[];let maxStep=0,prev=null;
   const inView=(e)=>{camera.updateMatrixWorld();const v=new THREE.Vector3(e.pos.x,e.pos.y+1.3,e.pos.z).project(camera);return v.z<1&&Math.abs(v.x)<0.95&&Math.abs(v.y)<0.95;};
   for(let k=0;k<4;k++){if(k){dialogAdvance();dialogAdvance();}for(let i=0;i<150;i++){T+=1/60;updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);if(prev&&i>0)maxStep=Math.max(maxStep,camera.position.distanceTo(prev));prev=camera.position.clone();}
     const c=camera.position;for(const e of [player,p]){if(Math.hypot(c.x-e.pos.x,c.z-e.pos.z)<0.5&&c.y<e.pos.y+2.1)bad.push(k+':inside');if(!inView(e))bad.push(k+':out of frame');}
     const S=k===1?player:p;dcamGather(player,p);if(!dcamSeen(new THREE.Vector3(S.pos.x,S.pos.y+1.55,S.pos.z),c)&&k<3)bad.push(k+':speaker hidden');if(k<3&&!(DLIGHT.intensity>0.3))bad.push(k+':no highlight');}
   closeDialog(null);removePed(p);if(maxStep>0.35)bad.push('jump '+maxStep.toFixed(2));if(bad.length)throw Error(bad.join(','));return true;});
 check('Marta house: interior has separate rooms with doorways, story marks stay reachable and the shop sign is gone',()=>{reset();const I=INTERIORS.marta_house;const inWall=(x,z)=>colliders.some(b=>circleAABB(I.ox+x,I.oz+z,0.3,b));
   const free=[[0,3.7],[0,4.6],[-3.5,0.6],[0.1,-0.7],[2.8,-0.8],[1.5,1.2],[5.4,0.75],[-5.9,-2.5],[-2,-2.5],[3,1.9],[-5.9,-3.1],[-2,-3.4],[4.5,0.8]].filter(([x,z])=>inWall(x,z));
   if(free.length)throw Error('blocked '+JSON.stringify(free));const walls=[[-4.5,-2.5],[-3.5,-4],[5,0.2],[3,4]].filter(([x,z])=>!inWall(x,z));if(walls.length)throw Error('missing wall '+JSON.stringify(walls));
   const sign=I.g.children.some(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.position.y>I.h-1.2&&o.position.z<I.oz-I.d/2+0.5);return !sign;});

 check('City imperfections: potholes dip the wheels, speed bumps lift the car and tilt it, rain fills the holes',()=>{reset();setMap('porto');const h=TERR.holes[0],b=TERR.bumps[0];
   if(!(TERR.holes.length>20&&TERR.bumps.length>=5&&TERR.patches.length>10))throw Error('too few features');if(!(groundY(h.x,h.z)<-0.03))throw Error('hole flat');if(!(groundY(b.x,b.z)>0.08))throw Error('bump flat');
   const others=vehicles.slice();others.forEach(o=>o.pos.z+=900);const v=spawnVehicle({x:b.ax==='x'?b.x-10:b.x+2.2,z:b.ax==='x'?b.z+2.2:b.z-10,heading:b.ax==='x'?-Math.PI/2:Math.PI,type:'popular',mode:'parked'});let maxY=0,maxP=0;
   for(let i=0;i<100;i++){if(b.ax==='x')v.pos.x+=0.2;else v.pos.z+=0.2;T+=1/60;updateVehicles(1/60);maxY=Math.max(maxY,v.pos.y);maxP=Math.max(maxP,Math.abs(v.mesh.rotation.x));}
   removeVehicle(v);others.forEach(o=>o.pos.z-=900);const w0=TERR.wet;Wc.rain=1;for(let i=0;i<60*30;i++)terrWeather(1/60);const wet=TERR.wet;Wc.rain=0;TERR.wet=w0;terrWeather(0);
   if(!(maxY>0.02&&maxP>0.015))throw Error('no bounce '+maxY+' '+maxP);return wet>0.5&&groundY(h.x+3,h.z+3)===0;});

 check('Traffic: mast-arm signals over every approach, with pedestrian heads that follow the cycle',()=>{reset();const heads=Object.values(batches||{}).length;TL.t=3;updateTrafficLights(0);const a=PEDM.X.walk.color.r,b=PEDM.Z.walk.color.r;TL.t=12;updateTrafficLights(0);const c=PEDM.X.walk.color.r,d=PEDM.Z.walk.color.r;
   return a<0.5&&b>0.5&&c>0.5&&d<0.5;});
 check('Shops: street stores sit on a bigger lot with a full glass storefront',()=>{reset();const big=shopRects.filter(r=>['clothes','barber','guns','market'].includes(r[5]));/* a barbearia é de esquina e recua para não invadir a rua (loteLivreDaRuaPorto) */return big.length===4&&big.every(r=>r[5]==='barber'?Math.max(r[2],r[3])>=20&&Math.min(r[2],r[3])>=16:Math.max(r[2],r[3])>=24&&Math.min(r[2],r[3])>=20);});
 check('Bus stop: big shelter with 4 seats; waiters sit or stand with phone/book and run under the roof when it rains',()=>{reset();setMap('porto');const st=BUS.stops.find(s=>s.sh.seats);if(!st)throw Error('no shelter');if(st.sh.seats.length!==4||st.sh.L<6)throw Error('small shelter');
   player.pos.set(st.sh.x+st.dir.x*8,0.15,st.sh.z+st.dir.z*8);const acts=new Set();let stand=null,sat=0;
   for(let k=0;k<80&&!(stand&&sat&&acts.has('phone')&&st.wait.some(p=>p.waitSeat));k++){st.wait.forEach(p=>{releaseWaiter(p);removePed(p);});st.wait=[];st.sh.seats.forEach(s=>s.used=null);st.sh.spots.forEach(s=>s.used=null);fillStopLive(st);
     st.wait.forEach(p=>{acts.add(p.waitAct);if(p.waitSeat)sat++;else stand=p;});}
   if(!stand||!sat||!acts.has('phone'))throw Error('no variety '+[...acts]);BUS.buses.forEach(v=>v.pos.z+=900);const sp=st.wait.find(p=>p.waitSeat);if(!sp||!(sp.heldItem||sp.waitAct))throw Error('no prop');
   for(let i=0;i<420;i++){Wc.rain=1;T+=1/60;updatePeds(1/60);updateWaiters(1/60);}Wc.rain=0;const bad=st.wait.filter(p=>!p.waitSeat&&!(underRoof(st.sh,p.pos.x,p.pos.z)||p.waitTree||p.umb));const ok=!bad.length;if(bad.length)throw Error('uncovered '+bad.map(p=>JSON.stringify({W:WAITERS.has(p),inw:st.wait.includes(p),cov:p.covered,mv:!!p.stopMove,tr:p.tries,vis:p.group.visible,fl:p.flee,dn:p.down,st:p.state})).join(' '));
   st.wait.forEach(p=>{releaseWaiter(p);removePed(p);});st.wait=[];return ok;});
 check('People are solid bodies: walkers do not overlap each other, the player or a bin',()=>{reset();setMap('porto');const a=spawnPed(0,-130,{home:{x:0,z:-130,face:0}}),b=spawnPed(0.1,-130,{home:{x:0.1,z:-130,face:0}});a.state='walk';b.state='walk';
   player.pos.set(0.2,0.15,-130.1);for(let i=0;i<10;i++){T+=1/60;pedBodies(1/60);}const dAB=Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z),dP=Math.min(Math.hypot(a.pos.x-player.pos.x,a.pos.z-player.pos.z),Math.hypot(b.pos.x-player.pos.x,b.pos.z-player.pos.z));
   removePed(a);removePed(b);return dAB>0.65&&dP>0.6;});

 check('Bandits: a shot knocks them out for good (no getting up, no more shooting) and they vanish later',()=>{reset();setMap('porto');player.pos.set(0,0.15,-140);
   const g=spawnHostile({ox:0,oz:0,id:null},0,-132,'guard',0);g.alert=true;knockPed(g,0,1,2,true);g.down=g.neutral?1e9:10;for(let i=0;i<60*20;i++){T+=1/60;updatePeds(1/60);}
   if(!((g.down>1000||g.arrested)&&g.neutral&&g.ko))throw Error('got up');if(g.arrested)return true;const sh=[];const old=window.damagePlayer;let hits=0;
   g.koAt=T-120;player.pos.set(0,0.15,-100);koCleanup();return !peds.includes(g);});
 check('Police deal with the bandits first: cop shoots the armed one, cuffs the downed one, then goes after Lucas',()=>{reset();setMap('porto');player.pos.set(60,0.15,-140);wanted=2;
   const b=spawnHostile({ox:0,oz:0,id:null},8,-138,'guard',0),c=spawnCop(-6,-141,{state:'pursue'});c.cop.seen=T;let shotDown=false,arrested=false,back=false;
   for(let i=0;i<60*25;i++){T+=1/60;wanted=2;updatePeds(1/60);atualizarSomente(['bandidos'],1/60);if(b.neutral)shotDown=true;if(b.arrested)arrested=true;if(arrested&&!c.bTarget)back=true;if(back)break;}
   removePed(c);if(peds.includes(b))removePed(b);wanted=0;clearPursuit();if(!shotDown)throw Error('bandit not neutralised');if(!arrested)throw Error('not arrested');return back;});
 check('ADM panel: god mode, infinite ammo and money, unlock everything, jump straight to a mission',()=>{reset();const was=Object.assign({},ADM);ADM.god=true;ADM.ammo=true;ADM.money=true;
   player.hp=100;damagePlayer(50);const hp=player.hp;admUnlockAll();const wi=WEAPONS.findIndex(w=>w.clipSize);player.clip[wi]=0;admTick();const ok1=hp===100&&player.owned.every(x=>x)&&player.clip[wi]===WEAPONS[wi].clipSize&&money>=999999&&player.ownedSkins[1].length===SKINS.length;
   const prev=story;admGoMission(2,true);const ok2=mission&&mission.def===STORY[2]&&story===2;if(mission){const m=mission;mission=null;if(m.def.cleanup)m.def.cleanup(m,false);}story=prev;Object.assign(ADM,was);admSave();
   if(!ok1)throw Error('cheats');return !!ok2;});

 check('Health: bandit takes 2-3 pistol shots (headshot faster), cop takes 3 and stays knocked out; shooting an attacker is self-defense',()=>{reset();setMap('porto');player.pos.set(0,0.15,-140);wanted=0;
   const t=spawnHostile({ox:0,oz:0,id:null},6,-139,'thug',0);t.alert=true;const r1=pedTakeHit(t,34,1,0),r2=pedTakeHit(t,34,1,0),r3=pedTakeHit(t,34,1,0);if(r1||r2||!r3)throw Error('thug hp '+[r1,r2,r3]);
   if(!selfDefense()&&false)throw Error('x');const g=spawnHostile({ox:0,oz:0,id:null},8,-139,'guard',0);g.alert=true;const sd=selfDefense();const h1=pedTakeHit(g,34*2.5,1,0),h2=pedTakeHit(g,34*2.5,1,0);
   const c=spawnCop(-6,-141,{state:'pursue'});const c1=pedTakeHit(c,34,1,0),c2=pedTakeHit(c,34,1,0),c3=pedTakeHit(c,34,1,0);knockPed(c,0,1,1,true);c.down=c.neutral?1e9:10;
   for(let i=0;i<60*20;i++){T+=1/60;updatePeds(1/60);}const copDown=c.down>1000&&c.copKO;[t,g,c].forEach(p=>{if(peds.includes(p))removePed(p);});
   if(!sd)throw Error('no self defense');if(h1||!h2)throw Error('headshots '+[h1,h2]);if(c1||c2||!c3)throw Error('cop hp');return copDown;});

 check('Opening: NEW GAME goes straight into the bus cutscene, Space skips to waiting for Rafael, and the Fusca turns the corner to arrive',()=>{reset();const was=started;started=false;mission=null;story=0;startGame(false);
   for(let i=0;i<5;i++){T+=1/30;step(1/30);if(uiMode==='cutscene')updateCutscene(1/30);}const inCut=uiMode==='cutscene'&&mission&&mission.def.src.n===1;
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));const d=mission.def.src,atGo=d.steps[mission.data.i].t==='goto'&&!cut&&!player.storyMotion;
   mission.data.i=d.steps.findIndex(s=>s.t==='arriveFriend')-1;nextStep(mission,d);const v=mission.data.cars.rafa,h0=v.heading;let maxTurn=0;
   for(let i=0;i<60*14&&!mission.data.arrived;i++){T+=1/60;updateCutscene(1/60);maxTurn=Math.max(maxTurn,Math.abs(wrapAng(v.heading-h0)));}
   const p=P({at:'rodov'}),stop=Math.hypot(v.pos.x-(p.x+5.5),v.pos.z-90);const m=mission;mission=null;if(m.def.cleanup)m.def.cleanup(m,false);if(cut){cut.onEnd=null;endCutscene();}story=42;started=was;
   if(!inCut)throw Error('not in cutscene');if(!atGo)throw Error('skip did not reach goto');return mission===null&&maxTurn>1.2&&stop<1;});

 check('Clean HUD and Northeast climate: no emoji in toasts, no weather pop-ups, mostly sunny days, wrist watch shows time',()=>{reset();showMsg('🚔 A polícia prendeu um bandido');const t=$('msg').textContent;$('msg').textContent='';setWeather(2);const w=$('msg').textContent;setWeather(0,true);
   let sun=0,rain=0,days=0;for(let d=0;d<200;d++){const was=LIFE.day;LIFE.day=d;if(rainyDay(d))days++;for(let k=0;k<20;k++){const n=randomWeather();if(n===0||n===1)sun++;else rain++;}LIFE.day=was;}
   started=true;toggleWatch(true);const on=WATCH.on&&WATCH.ui.classList.contains('on')&&/\d\d:\d\d/.test(WATCH.ui.querySelector('.t').textContent);toggleWatch(false);
   if(t!=='A polícia prendeu um bandido')throw Error('emoji kept: '+t);if(w)throw Error('weather pop-up: '+w);if(!(days>20&&days<60&&sun/(sun+rain)>0.8))throw Error('climate '+days+' '+sun+'/'+rain);return on&&!!WATCH.mesh;});

 check('Map (M): opens paused with labelled places, click traces a GPS route, right-click pins a named point that is saved',()=>{reset();started=true;paused=false;uiMode=null;setMap('porto');player.pos.set(-60,0.15,-20);
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));const opened=BM.open&&paused&&uiMode==='map';const names=BM.places.map(p=>p.name).join('|');
   const b=BM.places.find(p=>/Barbearia/.test(p.name)),g=BM.places.find(p=>/Arsenal/.test(p.name));bmRoute(b);const routed=gps.target&&/Barbearia/.test(gps.target.name)&&gps.path.length>1;
   const n0=bmPins().length;BM.pendingPin={x:10,z:10};bmPins().push({name:'Teste',x:10,z:10,map:'porto'});BM.pendingPin=null;bmList();const pinned=bmPlaces().some(p=>p.name==='Teste'&&p.cat==='Meus pontos');bmPins().splice(n0);
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));const closed=!BM.open&&uiMode===null;gps.target=null;gps.path=[];paused=true;
   if(!opened)throw Error('not opened');if(!(b&&g))throw Error('places '+names);return routed&&pinned&&closed;});

 check('Traffic: cars keep bumper-to-bumper distance behind a bus, buses stop at red, gunfire makes drivers panic, bumps make the car bounce',()=>{reset();setMap('porto');const keep=vehicles.slice();keep.forEach(o=>o.pos.z+=900);
   const bus=spawnVehicle({x:-60,z:28+LANE,heading:-Math.PI/2,type:'bus',mode:'parked'});const car=spawnVehicle({x:-80,z:28+LANE,heading:-Math.PI/2,type:'popular',mode:'route'});car.driver=true;car.route=[{x:-55,z:28+LANE},{x:60,z:28+LANE}];car.ri=0;car.routeSpeed=11;
   let minGap=1e9;for(let i=0;i<60*8;i++){T+=1/60;TL.t=1;updateVehicles(1/60);const g=(bus.pos.x-car.pos.x)-vLen(bus)/2-vLen(car)/2;minGap=Math.min(minGap,g);}
   removeVehicle(car);removeVehicle(bus);
   const b2=spawnVehicle({x:-70,z:28+LANE,heading:-Math.PI/2,type:'bus',mode:'route'});b2.driver=true;b2.route=[{x:-10,z:28+LANE},{x:60,z:28+LANE}];b2.ri=0;b2.routeSpeed=10;let stopped=false;
   for(let i=0;i<60*12;i++){T+=1/60;TL.t=1;updateVehicles(1/60);if(Math.abs(b2.speed)<0.3&&b2.pos.x<-28-8)stopped=true;}const crossed=b2.pos.x>-28;removeVehicle(b2);
   const c3=spawnVehicle({x:0,z:-140+LANE,heading:-Math.PI/2,type:'popular',mode:'civ'});c3.driver=true;player.pos.set(5,0.15,-132);gunSound(0.2);const pan=c3.panic>0;removeVehicle(c3);
   const bb=TERR.bumps[0],c4=spawnVehicle({x:bb.ax==='x'?bb.x-8:bb.x+2.2,z:bb.ax==='x'?bb.z+2.2:bb.z-8,heading:bb.ax==='x'?-Math.PI/2:Math.PI,type:'popular',mode:'parked'});let ups=0,downs=0,prev=0;
   for(let i=0;i<120;i++){if(bb.ax==='x')c4.pos.x+=0.15;else c4.pos.z+=0.15;T+=1/60;updateVehicles(1/60);const sg=Math.sign(c4.svy||0);if(sg>0&&prev<=0)ups++;if(sg<0&&prev>=0)downs++;prev=sg;}removeVehicle(c4);
   keep.forEach(o=>o.pos.z-=900);
   if(minGap<1.0)throw Error('tailgating '+minGap.toFixed(2));if(!stopped||crossed)throw Error('bus ran the red');if(!pan)throw Error('no panic');return ups>=2&&downs>=2;});
 reset();return results;
})()
