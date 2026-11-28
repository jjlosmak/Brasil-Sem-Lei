(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(BUS_EXIT.on){BUS_EXIT.on=false;}if(uiMode==='busexit')uiMode=null;if(player.boat)leaveBoat();if(player.car)exitCar();BUS.rider=null;closeCell();mission=null;story=42;wanted=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;knockT=0;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);setWeather(0);Wc.rain=0;tod=11;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 reset();run(0.3);
 check('Cars resting on the sidewalk sit on top of it, not sunk into it',()=>{reset();const c=spawnVehicle({x:-17.6,z:-36,heading:0,type:'sedan',mode:'parked',fixed:true});run(0.4);const ok=Math.abs(c.pos.y-groundY(c.pos.x,c.pos.z))<0.02&&c.pos.y>0.1;removeVehicle(c);return ok;});
 check('Bus and truck wheels carry a pixel rim, so the spin shows',()=>{const v=spawnVehicle({x:0,z:-150,type:'truck',mode:'parked',fixed:true});const ok=v.parts.wheels.every(w=>w.w.children.some(c=>c.material&&c.material.map===rimTex('steel')));removeVehicle(v);return ok;});
 check('The city bus is bigger, opens its doors at the stop and carries seated passengers',()=>{reset();run(0.3);const v=BUS.buses[0];const st=BUS.stops[v.bus.si];v.pos.set(st.x,0,st.z);v.heading=st.heading;v.speed=0;v.mode='parked';Object.assign(v.bus,{state:'dwell',t:6,board:[],alight:0});
   run(1);if(!(v.doorK>0.9))throw Error('doors '+v.doorK);if(v.mesh.scale.y<1.1)throw Error('not bigger');v.paxCount=6;setBusPax(v,6);const seated=v.parts.pax.filter(p=>p.group.visible).length;return seated===6;});
 check('Riding as a passenger: Lucas sits on a passenger seat and the driver stays the driver',()=>{reset();run(0.2);const v=BUS.buses[0];const st=BUS.stops[v.bus.si];v.pos.set(st.x,0,st.z);v.heading=st.heading;Object.assign(v.bus,{state:'dwell',t:6,board:[],alight:0});v.mode='parked';money=50;
   const d=busDoor(v,0.8);player.pos.set(d.x,0.15,d.z);busInteraction().fn();run(0.2);const ok=busRiderModel&&busRiderModel.group.parent===v.parts.det&&busRiderModel.group.position.x>0&&v.occupant&&v.occupantKey==='npc';
   leaveBus();run(1.6);return ok&&!player.car;});
 check('Getting off the bus: the door is open, Lucas walks down the steps and ends on the sidewalk',()=>{reset();run(0.2);const v=BUS.buses[0];const st=BUS.stops[v.bus.si];v.pos.set(st.x,0,st.z);v.heading=st.heading;Object.assign(v.bus,{state:'dwell',t:6,board:[],alight:0});v.mode='parked';money=50;
   const d=busDoor(v,0.8);player.pos.set(d.x,0.15,d.z);busInteraction().fn();run(0.2);leaveBus();if(!BUS_EXIT.on||uiMode!=='busexit')throw Error('no exit walk');const y0=player.pos.y;run(0.6);const mid=player.pos.y;run(1);
   const end=player.pos,gy=groundY(end.x,end.z);return y0>mid-0.01&&!BUS_EXIT.on&&uiMode===null&&Math.abs(end.y-gy)<0.1&&Math.hypot(end.x-st.sh.x,end.z-st.sh.z)<6;});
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

 check('Dialog camera: cut between lines, 3/4 close-up off the axis, never behind a wall or inside an actor',()=>{reset();setMap('porto');const b=loc('rodov');player.pos.set(b.x+3,0.15,b.z+6);player.group.rotation.y=0;
   const p=spawnPed(player.pos.x,player.pos.z-1.7,{role:'npc',home:{x:player.pos.x,z:player.pos.z-1.7,face:0},look:CAST.rafael.look});
   openDialog(p,[['rafael','Oi.','joy',{shot:'ots'}],['rafael','Sério?','surprise',{shot:'close'}],['narrador','Silêncio.','neutral',{shot:'wide'}]],null,{rafael:p});const bad=[];
   const up=()=>{for(let i=0;i<3;i++){T+=1/60;updatePeds(1/60);updateDialog(1/60);updateCamera(1/60);}};
   for(let k=0;k<3;k++){if(k){dialogAdvance();dialogAdvance();}up();const c=camera.position;scene.updateMatrixWorld(true);
     for(const e of [player,p]){if(Math.hypot(c.x-e.pos.x,c.z-e.pos.z)<0.5&&c.y<e.pos.y+2.1)bad.push(k+':inside actor');}
     const S=k===0||k===1?p:null;if(S){const h=new THREE.Vector3(S.pos.x,S.pos.y+1.6,S.pos.z);dcamGather(player,p);if(dcamClear(h,c)!==Infinity)bad.push(k+':blocked');}
     if(k===1){const ax=Math.atan2(player.pos.x-p.pos.x,player.pos.z-p.pos.z),cam=Math.atan2(c.x-p.pos.x,c.z-p.pos.z);const off=Math.abs(wrapAng(cam-ax));if(off<0.35||off>1.3)bad.push('close angle '+off.toFixed(2));}}
   const before=camera.position.clone();dialogAdvance();dialogAdvance();closeDialog(null);removePed(p);if(bad.length)throw Error(bad.join(','));return true;});

 check('Marta house: interior has separate rooms with doorways, story marks stay reachable and the shop sign is gone',()=>{reset();const I=INTERIORS.marta_house;const inWall=(x,z)=>colliders.some(b=>circleAABB(I.ox+x,I.oz+z,0.3,b));
   const free=[[0,3.7],[0,4.6],[-3.5,0.6],[0.1,-0.7],[2.8,-0.8],[1.5,1.2],[5.4,0.75],[-5.9,-2.5],[-2,-2.5],[3,1.9],[-5.9,-3.1],[-2,-3.4],[4.5,0.8]].filter(([x,z])=>inWall(x,z));
   if(free.length)throw Error('blocked '+JSON.stringify(free));const walls=[[-4.5,-2.5],[-3.5,-4],[5,0.2],[3,4]].filter(([x,z])=>!inWall(x,z));if(walls.length)throw Error('missing wall '+JSON.stringify(walls));
   const sign=I.g.children.some(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.position.y>I.h-1.2&&o.position.z<I.oz-I.d/2+0.5);return !sign;});

 check('City imperfections: potholes dip the wheels, speed bumps lift the car and tilt it, rain fills the holes',()=>{reset();setMap('porto');const h=TERR.holes[0],b=TERR.bumps[0];
   if(!(TERR.holes.length>20&&TERR.bumps.length>=5&&TERR.patches.length>10))throw Error('too few features');if(!(groundY(h.x,h.z)<-0.03))throw Error('hole flat');if(!(groundY(b.x,b.z)>0.08))throw Error('bump flat');
   const v=spawnVehicle({x:b.ax==='x'?b.x-10:b.x+2.2,z:b.ax==='x'?b.z+2.2:b.z-10,heading:b.ax==='x'?-Math.PI/2:Math.PI,type:'popular',mode:'parked'});let maxY=0,maxP=0;
   for(let i=0;i<100;i++){if(b.ax==='x')v.pos.x+=0.2;else v.pos.z+=0.2;T+=1/60;updateVehicles(1/60);maxY=Math.max(maxY,v.pos.y);maxP=Math.max(maxP,Math.abs(v.pitch||0));}
   removeVehicle(v);const w0=TERR.wet;Wc.rain=1;for(let i=0;i<60*30;i++)terrWeather(1/60);const wet=TERR.wet;Wc.rain=0;TERR.wet=w0;terrWeather(0);
   if(!(maxY>0.02&&maxP>0.015))throw Error('no bounce '+maxY+' '+maxP);return wet>0.5&&groundY(h.x+3,h.z+3)===0;});
 reset();return results;
})()
