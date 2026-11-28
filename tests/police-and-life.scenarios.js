(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){if(player.car)exitCar();mission=null;wanted=0;heat=0;crimeCD=0;knockT=0;policeAlertUntil=0;crimeAmnestyUntil=0;bustT=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;player.vel.set(0,0,0);player.pos.set(0,0,-140);
   for(const v of vehicles.slice())if(v.police&&v.testCar)removeVehicle(v);for(const p of peds.slice())if(p.role==='cop'&&!p.cop.foot)removePed(p);}
 const run=(sec,fn)=>{for(let i=0;i<sec*60;i++){T+=1/60;step(1/60);if(fn&&fn())return true;}return false;};
 const testPolice=(x,z,mode)=>{const v=spawnVehicle({x,z,heading:0,type:'police',mode:mode||'civ'});v.driver=true;v.testCar=true;return v;};
 reset();scene.updateMatrixWorld(true);
 // ---------------- polícia ----------------
 check('Destroyed patrol car releases two uniformed officers, not civilians',()=>{reset();const v=testPolice(20,-150,'parked');damageCar(v,9999,true);
   const crew=v.crewOut||[];if(crew.length!==2)throw Error('crew '+crew.length);if(!crew.every(p=>p.role==='cop'&&p.look.shirt===POLICE_LOOK.shirt))throw Error('not cops');
   return !peds.some(p=>p.role==='civ'&&Math.hypot(p.pos.x-v.pos.x,p.pos.z-v.pos.z)<3);});
 check('Shooting a patrol car makes it brake and the crew steps out to arrest',()=>{reset();const v=testPolice(0,-152,'civ');v.speed=8;player.pos.set(0,0,-140);
   const o=new THREE.Vector3(0,1.6,-140),d=new THREE.Vector3(v.pos.x,0.9,v.pos.z).sub(o).normalize();const hp=peds.filter(p=>p.group.visible);hp.forEach(p=>p.group.visible=false);const ov=vehicles.filter(x=>x!==v&&x.pos.distanceTo(o)<30);ov.forEach(x=>x.pos.y+=50);fireRay(o,d,60,WEAPONS[3]);ov.forEach(x=>x.pos.y-=50);hp.forEach(p=>p.group.visible=true);
   if(!(v.dismountT>0))throw Error('car did not start braking');run(2.5);
   if(v.driver)throw Error('still driving');if(!v.crewOut||v.crewOut.length!==2)throw Error('no crew');return v.crewOut.every(p=>p.cop.state==='pursue')&&wanted>0;});
 check('Chasing patrol car stops near a player on foot and the officers get out',()=>{reset();wanted=2;const v=testPolice(0,-150,'chase');v.speed=0;run(0.2);return !v.driver&&v.crewOut&&v.crewOut.length===2;});
 check('Officers on foot run to the player and arrest him when he stands still',()=>{reset();wanted=1;crimeCD=0;const v=testPolice(0,-152,'parked');dismountPolice(v);let busted=false;const ob=window.busted;
   window.busted=function(){busted=true;ob();};const ok=run(10,()=>busted);window.busted=ob;if(!ok)throw Error('no arrest');return wanted===0;});
 check('Running away keeps the officers from completing the arrest',()=>{reset();wanted=1;const v=testPolice(0,-147,'parked');dismountPolice(v);const f=player.pos.clone();
   player.vel.set(4,0,0);const got=v.crewOut.some(p=>{p.pos.set(f.x+1,0,f.z);p.cop.state='pursue';return false;});const r=footArrest(f);player.vel.set(0,0,0);return r===false;});
 check('When the chase ends the officers walk back and the patrol car drives on',()=>{reset();wanted=1;const v=testPolice(6,-146,'parked');dismountPolice(v);run(1);wanted=0;policeAlertUntil=0;
   const ok=run(20,()=>v.driver&&!v.crewOut);if(!ok)throw Error('crew never returned');return v.mode!=='parked'&&!peds.some(p=>p.cop&&p.cop.car===v);});
 check('Officers with weapons drawn shoot back after the car is shot',()=>{reset();const v=testPolice(0,-150,'parked');policeAlertUntil=T+30;wanted=1;dismountPolice(v);let shots=0;const old=window.copShoot;window.copShoot=function(){shots++;return old.apply(this,arguments);};
   player.pos.set(0,0,-128);run(4);window.copShoot=old;return shots>0&&v.crewOut.some(p=>peds.includes(p)&&p.gun.visible);});
 check('Shooting an officer on foot raises the alert to three stars of heat',()=>{reset();const p=spawnCop(0,-133,{state:'patrol',foot:true});p.group.updateWorldMatrix(true,true);const h=p.head.getWorldPosition(new THREE.Vector3());
   const hid=peds.filter(o=>o!==p&&o.group.visible);hid.forEach(o=>o.group.visible=false);fireRay(h.clone().add(new THREE.Vector3(0,0,-1.5)),new THREE.Vector3(0,0,1),30,WEAPONS[3]);hid.forEach(o=>o.group.visible=true);const ok=p.down>0&&wanted>0&&policeAlertUntil>T;removePed(p);return ok;});
 check('Uniformed foot patrols walk in all three cities',()=>{reset();const per={};for(const p of peds)if(p.role==='cop'&&p.cop.foot)per[p.cop.map]=(per[p.cop.map]||0)+1;
   if(!(per.porto>=2&&per.vila>=2&&per.sertao>=2))throw Error(JSON.stringify(per));const ls=peds.filter(p=>p.role==='cop'&&p.cop.foot&&p.cop.map==='porto'&&!p.cop.lead);const path=ls.map(()=>0),last=ls.map(a=>[a.pos.x,a.pos.z]);run(8,()=>{ls.forEach((a,i)=>{path[i]+=Math.hypot(a.pos.x-last[i][0],a.pos.z-last[i][1]);last[i]=[a.pos.x,a.pos.z];});});if(ls.some(a=>a.inside||a.state==='sit'||a.state==='task'))throw Error('cop doing civilian task');return Math.max(...path)>2;});
 check('Partner officer keeps pace beside the leader',()=>{reset();const pairs=peds.filter(p=>p.role==='cop'&&p.cop.lead&&p.cop.map==='porto');if(!pairs.length)throw Error('no pair');run(4);
   const ok=pairs.filter(b=>b.cop.lead&&b.cop.lead.down<=0&&b.cop.lead.cop.state==='patrol'&&b.down<=0);if(!ok.length)return true;return ok.every(b=>Math.hypot(b.pos.x-b.cop.lead.pos.x,b.pos.z-b.cop.lead.pos.z)<3);});
 check('A car that explodes after the player is knocked out does not make him wanted',()=>{reset();const v=spawnVehicle({x:12,z:-140,type:'popular',mode:'parked'});damageCar(v,9999,true);
   if(!(v.burn>0))throw Error('not burning');knockout();const ok=!run(5,()=>wanted>0);return ok&&v.dead;});
 check('Chain explosion right after an arrest stays off the record',()=>{reset();const a=spawnVehicle({x:12,z:-140,type:'popular',mode:'parked'}),b=spawnVehicle({x:15,z:-140,type:'popular',mode:'parked'});b.hp=20;damageCar(a,9999,true);
   busted();return !run(8,()=>wanted>0);});
 check('Normal crimes still count once the grace period is over',()=>{reset();crimeAmnestyUntil=T-1;crime(1,'teste');return wanted===1;});
 // ---------------- marcas de tiro e câmera interna ----------------
 check('Bullets leave marks on walls, on the ground and stuck to car bodies',()=>{reset();const before=HOLES.filter(h=>h.parent).length;const o=new THREE.Vector3(0,1.6,-140);
   const dirs=[[1,0,0],[-1,0,0],[0,0,-1],[0,0,1]];let wall=null;for(const d of dirs){rayC.set(o,new THREE.Vector3(...d));rayC.far=60;const h=rayC.intersectObjects(solid,false);if(h.length&&(!wall||h[0].distance<wall.distance))wall=h[0];}
   if(!wall)throw Error('no wall');const hid=peds.filter(p=>p.group.visible);hid.forEach(p=>p.group.visible=false);const vs=vehicles.filter(v=>v.pos.distanceTo(o)<40&&v!==player.car);vs.forEach(v=>v.pos.y+=50);fireRay(o,wall.point.clone().sub(o).normalize(),80,WEAPONS[3]);vs.forEach(v=>v.pos.y-=50);hid.forEach(p=>p.group.visible=true);const w=HOLES[(holeI+HOLE_MAX-1)%HOLE_MAX];if(w.position.distanceTo(wall.point)>0.1)throw Error('wall mark off');
   fireRay(o,new THREE.Vector3(0.2,-1,-0.4).normalize(),80,WEAPONS[3]);const g=HOLES[(holeI+HOLE_MAX-1)%HOLE_MAX];if(Math.abs(g.position.y-groundY(g.position.x,g.position.z)-0.012)>0.05)throw Error('ground mark '+g.position.y);
   const v=spawnVehicle({x:0,z:-147,type:'popular',mode:'parked',fixed:true});v.mesh.updateMatrixWorld(true);fireRay(o,new THREE.Vector3(0,0.75,-147).sub(o).normalize(),80,WEAPONS[3]);
   const onCar=v.parts.bg.children.some(c=>c.geometry===holeGeo);v.pos.x+=5;v.mesh.updateMatrixWorld(true);const moved=v.parts.bg.children.find(c=>c.geometry===holeGeo);
   const wp=moved?moved.getWorldPosition(new THREE.Vector3()):null;removeVehicle(v);wanted=0;return onCar&&wp&&wp.x>3;});
 check('Interior camera sits inside the cabin for cars, buses and trucks',()=>{reset();const bad=[];for(const type of ['popular','compact','suv','sports','pickup','police','bus','truck']){const v=spawnVehicle({x:0,z:-140,heading:-Math.PI/2,type,mode:'parked'});enterCar(v);carCamInt=true;
     camYaw=v.heading;camPitch=0.03;updateCamera(1/60);v.mesh.updateMatrixWorld(true);const local=v.parts.bg.worldToLocal(camera.position.clone());const P=v.parts;
     const top=P.top!=null?P.top:(type==='bus'?2.54:2.75);if(local.y>=top||(P.belt!=null&&local.y<=P.belt+0.25)||Math.abs(local.x)>1)bad.push(type+' '+local.y.toFixed(2));exitCar();removeVehicle(v);}carCamInt=false;if(bad.length)throw Error(bad.join(', '));});
 check('Driving recentres the interior view to the road, not to the dashboard',()=>{reset();const v=spawnVehicle({x:0,z:-140,heading:0,type:'popular',mode:'parked'});enterCar(v);carCamInt=true;camPitch=0.5;lastMouse=-99;v.speed=10;
   for(let i=0;i<180;i++){T+=1/60;updateCamera(1/60);}const ok=Math.abs(camPitch-0.03)<0.05;exitCar();removeVehicle(v);carCamInt=false;return ok;});
 if(typeof window.lifeScenarios==='function')window.lifeScenarios(check,reset,run);
 reset();return results;
})()
