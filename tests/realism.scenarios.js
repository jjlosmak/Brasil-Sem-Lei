(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(BUS_EXIT.on){BUS_EXIT.on=false;}if(uiMode==='busexit')uiMode=null;if(player.boat)leaveBoat();if(player.car)exitCar();BUS.rider=null;closeCell();mission=null;story=42;wanted=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;knockT=0;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);setWeather(0);Wc.rain=0;tod=11;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 reset();run(0.3);
 check('Cars resting on the sidewalk sit on top of it, not sunk into it',()=>{reset();const c=spawnVehicle({x:-17.6,z:-36,heading:0,type:'sedan',mode:'parked',fixed:true});run(0.4);const ok=Math.abs(c.pos.y-groundY(c.pos.x,c.pos.z))<0.02&&c.pos.y>0.1;removeVehicle(c);return ok;});
 check('Bus and truck wheels carry a pixel rim, so the spin shows',()=>{const v=spawnVehicle({x:0,z:-150,type:'truck',mode:'parked',fixed:true});const ok=v.parts.wheels.every(w=>w.w.children.some(c=>c.material&&c.material.map===rimTex('steel')));removeVehicle(v);return ok;});
 check('The city bus is bigger, opens its doors at the stop and carries seated passengers',()=>{reset();run(0.3);const v=BUS.buses[0];const st=BUS.stops[v.bus.si];v.pos.set(st.x,0,st.z);v.heading=st.heading;v.speed=0;v.mode='parked';Object.assign(v.bus,{state:'dwell',t:6,board:[],alight:0});
   run(1);if(!(v.doorK>0.9))throw Error('doors '+v.doorK);if(v.mesh.scale.y<1.1)throw Error('not bigger');const seated=v.parts.pax.filter(p=>p.group.visible).length;return seated>0&&seated===Math.min(v.paxCount,v.parts.pax.length);});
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
 reset();return results;
})()
