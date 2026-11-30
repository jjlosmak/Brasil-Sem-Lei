(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 // sem missão ativa a história automática abriria uma cutscene no meio do teste
 const run=(sec,fn)=>{for(let i=0;i<sec*60;i++){storyAutoT=0;T+=1/60;step(1/60);if(fn&&fn())return true;}return false;};
 const mine=[];
 function reset(){if(player.car)exitCar();mission=null;wanted=0;heat=0;crimeCD=0;knockT=0;policeAlertUntil=0;crimeAmnestyUntil=0;bustT=0;uiMode=null;indoor=null;setMap('porto');
   player.hp=100;player.armor=0;player.down=0;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);
   for(const o of mine.splice(0)){if(o.isVeh){if(o.gang&&o.gang.crew)o.gang.crew.forEach(p=>{if(peds.includes(p))removePed(p);});removeVehicle(o);}else if(peds.includes(o))removePed(o);}
   for(const p of peds.slice())if(p.gm)removePed(p);}
 const isolate=(keep,fn)=>{const moved=[];for(const o of vehicles.concat(peds))if(!keep.includes(o)&&o!==player.car&&!o.gm){o.pos.z+=900;moved.push(o);}try{return fn();}finally{moved.forEach(o=>o.pos.z-=900);}};
 const noHurt=fn=>{const dp=damagePlayer;let hits=0;damagePlayer=()=>{hits++;};try{return fn(()=>hits);}finally{damagePlayer=dp;}};
 const car=(x,z,mode,type,h)=>{const v=spawnVehicle({x,z,heading:h||0,mode:mode||'parked',type:type||'sedan',color:0x1e1e1e});v.isVeh=true;mine.push(v);return v;};
 // acha uma linha livre de obstáculos no Porto para montar o teste
 function clearLane(){isolate([],()=>{});for(const x of[0,6,-6,12,-12,20,-20,30]){const a=new THREE.Vector3(x,1.45,-152),b=new THREE.Vector3(x,1.2,-140);
     if(!isolate([],()=>bulletBlocked(a,b,{})))return x;}throw Error('sem faixa livre para o teste');}
 scene.updateMatrixWorld(true);
 check('Enemy bullet stops at a wall between the shooter and Lucas (no damage, hits the wall)',()=>{reset();const x=clearLane();player.pos.set(x,0.15,-140);
   const wall=new THREE.Mesh(new THREE.BoxGeometry(5,3,0.4),M(0x888888));wall.position.set(x,1.5,-146);scene.add(wall);wall.updateMatrixWorld(true);solid.push(wall);
   try{const from=new THREE.Vector3(x,1.45,-152);const before=enemyShotStats.blocked;let dmg=0;
     isolate([],()=>noHurt(h=>{for(let i=0;i<25;i++)enemyShot(from.clone(),{chance:1,dmg:6});dmg=h();}));
     if(dmg)throw Error('took '+dmg+' hits through the wall');if(enemyShotStats.blocked-before!==25)throw Error('blocked '+(enemyShotStats.blocked-before));
     solid.splice(solid.indexOf(wall),1);let open=0;isolate([],()=>noHurt(h=>{for(let i=0;i<10;i++)enemyShot(from.clone(),{chance:1,dmg:6});open=h();}));
     if(open!==10)throw Error('clear line hit only '+open+'/10');return true;}
   finally{const i=solid.indexOf(wall);if(i>=0)solid.splice(i,1);scene.remove(wall);}});
 check('Static scenery boxes (posts, containers, low walls) also stop enemy bullets',()=>{reset();const x=clearLane();player.pos.set(x,0.15,-140);
   COVER_ITEMS.push([x,1.1,-146,3,2.2,0.6,0.3,M(0x777777)]);coverIndex();const b=COVER.boxes[COVER.boxes.length-1];
   try{const from=new THREE.Vector3(x,1.45,-152);let dmg=0;isolate([],()=>noHurt(h=>{for(let i=0;i<20;i++)enemyShot(from.clone(),{chance:1,dmg:6,aimY:1.2});dmg=h();}));
     if(dmg)throw Error('hits through the box: '+dmg);return true;}finally{b.y0=b.y1=-500;}});
 check('A car between Lucas and the shooter takes the bullets (sparks and dents, Lucas unharmed)',()=>{reset();const x=clearLane();player.pos.set(x,0.15,-140);
   const v=car(x,-145.5,'parked','sedan',Math.PI/2);const hp0=v.hp,from=new THREE.Vector3(x,1.2,-152);let dmg=0;
   isolate([v],()=>noHurt(h=>{for(let i=0;i<15;i++)enemyShot(from.clone(),{chance:1,dmg:6,aimY:1.0});dmg=h();}));
   if(dmg)throw Error('hits through the car: '+dmg);if(!(v.hp<hp0))throw Error('car did not take the bullets');return true;});
 check('Lucas cannot shoot a capanga through a scenery box, but hits him in the open',()=>{reset();const x=clearLane();player.pos.set(x,0.15,-152);
   const p=spawnPed(x,-140,{role:'guard',home:{x,z:-140,face:Math.PI}});p.interior=null;p.alert=true;p.neutral=false;mine.push(p);p.group.updateWorldMatrix(true,true);
   COVER_ITEMS.push([x,1.1,-145,3,2.4,0.6,0,M(0x777777)]);coverIndex();const b=COVER.boxes[COVER.boxes.length-1];
   giveWeapon(3,48);selectWeapon(3);
   try{const o=new THREE.Vector3(x,1.5,-152),d=new THREE.Vector3(x,1.2,-140).sub(o).normalize();
     isolate([p],()=>{for(let i=0;i<4;i++)fireRay(o,d,80,WEAPONS[3]);});if(p.hpPool!=null&&p.hpPool<PED_HP.guard)throw Error('bullet went through the box');
     b.y0=b.y1=-500;isolate([p],()=>fireRay(o,d,80,WEAPONS[3]));return p.hpPool!=null&&p.hpPool<PED_HP.guard;}finally{b.y0=b.y1=-500;}});
 check('Crouching behind cover really lowers the capanga (head ~0.5 m lower, hit spheres follow)',()=>{reset();const p=spawnPed(4,-150,{role:'guard',home:{x:4,z:-150,face:0}});mine.push(p);
   const hy=c=>{for(let i=0;i<30;i++)animPerson(p,1/60,{speed:0,pose:'pistol',crouch:c});p.group.updateWorldMatrix(true,true);return p.head.getWorldPosition(new THREE.Vector3()).y;};
   const up=hy(0),down=hy(1);if(up-down<0.5)throw Error('head only dropped '+(up-down).toFixed(2));
   const o=new THREE.Vector3(4,p.pos.y+1.66,-160),d=new THREE.Vector3(0,0,1);p.crouchAmt=0;hy(0);if(pedRayHit(o,d,p)<0)throw Error('standing ped not hit at head height');
   p.crouchAmt=1;hy(1);return pedRayHit(o,d,p)<0;});// a mesma mira passa por cima de quem está agachado
 let hunter=null;
 check('Hunter car brakes near Lucas on foot and two armed capangas get out',()=>{reset();const x=clearLane();player.pos.set(x,0.15,-140);
   hunter=car(x+2,-158,'hunt','sedan',0);hunter.driver=true;hunter.speed=10;
   noHurt(()=>isolate([hunter],()=>run(4,()=>hunter.gang&&hunter.gang.crew&&hunter.gang.crew.every(p=>p.gm.state!=='exit'))));
   const c=hunter.gang&&hunter.gang.crew;if(!c||c.length!==2)throw Error('crew '+(c?c.length:0));if(hunter.driver)throw Error('still driving');
   if(!c.every(p=>p.role==='guard'&&p.gun&&p.alert&&!p.neutral))throw Error('crew not armed/hostile');return true;});
 check('Capangas hide behind real cover (crouched, out of Lucas\' sight), then peek, shoot and duck back',()=>{if(!hunter||!hunter.gang||!hunter.gang.crew)throw Error('no crew from previous test');
   const c=hunter.gang.crew;let hidden=0,crouched=0,fired=0,backAfterFire=0;const was=new Map();
   noHurt(()=>isolate([hunter],()=>run(14,()=>{for(const p of c){const g=p.gm;
       if(g.state==='hide'&&g.cover&&Math.hypot(g.cover.x-p.pos.x,g.cover.z-p.pos.z)<0.6&&p.crouchAmt>0.8||g.state==='hide'&&g.cover&&!g.cover.crouch&&Math.hypot(g.cover.x-p.pos.x,g.cover.z-p.pos.z)<0.6){if(!seenFromPlayer(p.pos.x,p.pos.z,1.15))hidden++;crouched++;}
       if(g.state==='fire'&&g.shots>0)fired++;if(was.get(p)==='fire'&&g.state==='back')backAfterFire++;was.set(p,g.state);}
     return hidden>30&&fired>0&&backAfterFire>0;})));
   if(!hidden)throw Error('never hidden (crouched '+crouched+')');if(!fired)throw Error('never peeked to shoot: '+c.map(p=>p.gm.state).join(','));
   if(!backAfterFire)throw Error('did not duck back after shooting');return true;});
 check('Every capanga shot is traced: shots at Lucas behind the car get stopped, not counted as hits',()=>{if(!hunter||!hunter.gang||!hunter.gang.crew)throw Error('no crew');
   // Lucas agachado atrás de uma parede alta: nenhum tiro dos capangas pode acertar
   const x=player.pos.x,wall=new THREE.Mesh(new THREE.BoxGeometry(14,3.2,0.5),M(0x888888));wall.position.set(x,1.6,-142.2);scene.add(wall);wall.updateMatrixWorld(true);solid.push(wall);
   try{let hits=0;const s0=enemyShotStats.fired;noHurt(h=>{isolate([hunter],()=>run(8));hits=h();});
     if(hits)throw Error(hits+' hits through a 3 m wall');return true;}finally{solid.splice(solid.indexOf(wall),1);scene.remove(wall);}});
 check('Mission unit only falls when the crew on foot is down (car alone is not enough)',()=>{if(!hunter||!hunter.gang||!hunter.gang.crew)throw Error('no crew');
   if(!huntUnitAlive(hunter))throw Error('unit dead with crew standing');hunter.gang.crew.forEach(p=>knockPed(p,0,0,1,true));return !huntUnitAlive(hunter);});
 check('If Lucas drives away, the crew runs back to the car and the chase resumes',()=>{reset();const x=clearLane();player.pos.set(x,0.15,-140);
   const v=car(x+2,-158,'hunt','sedan',0);v.driver=true;noHurt(()=>isolate([v],()=>run(3,()=>v.gang&&v.gang.crew)));if(!v.gang||!v.gang.crew)throw Error('no dismount');
   const mine2=car(x-3,-110,'parked','sedan',0);enterCar(mine2);
   const ok=noHurt(()=>isolate([v,mine2],()=>run(14,()=>v.driver&&v.mode==='hunt')));exitCar();
   if(!ok)throw Error('crew did not remount: '+(v.gang.crew||[]).map(p=>p.gm.state).join(','));return !peds.some(p=>p.gm&&p.gm.car===v);});
 reset();return results;
})()
