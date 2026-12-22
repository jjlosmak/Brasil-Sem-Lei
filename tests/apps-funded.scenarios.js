(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(RMG.on)rmgClose(false);if(player.car)exitCar();if(ride)cancelRide();if(food){foodRelease();food=null;}if(call)endCall(false);closeCell();mission=null;missionCD=0;story=42;wanted=0;crimeCD=0;policeAlertUntil=0;crimeAmnestyUntil=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;player.vel.set(0,0,0);player.pos.set(0,0,-140);gps.target=null;psubQ.length=0;psubCur=null;keys.KeyE=false;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const isolate=(keep,fn)=>{const moved=[];for(const o of vehicles.concat(peds))if(!keep.includes(o)&&o!==player.car){o.pos.z+=900;moved.push(o);}try{return fn();}finally{moved.forEach(o=>o.pos.z-=900);}};
 const testPolice=(x,z,mode,h)=>{const v=spawnVehicle({x,z,heading:h||0,type:'police',mode:mode||'civ'});v.driver=true;v.testCar=true;return v;};
 const btn=txt=>[...$('cellScreen').querySelectorAll('[data-a]')].find(b=>b.textContent.includes(txt));
 reset();
 check('A new story mission arrives as a phone message with a GPS button',()=>{reset();const i=STORY.findIndex((s,k)=>k>0&&!s.auto);story=i;LIFE.phone.mk={};offerFirst=false;offerT=0;run(0.1);
   const m=LIFE.phone.msgs.find(x=>x.mk==='st'+i);if(!m)throw Error('no mission message: '+JSON.stringify(m));if(!/Nova mensagem/.test($('msg').textContent))throw Error('no notification');
   openCell();cellGo('msgs');const b=btn('Marcar no GPS');if(!b)throw Error('no gps button');b.click();const ok=!!gps.target&&!cell.open;story=42;return ok;});
 check('Missions app lists the side jobs from the city with GPS and the two app jobs',()=>{reset();openCell();cellGo('missoes');const t=$('cellScreen').textContent;closeCell();
   return /Corrida de Rua|Táxi Pirata|Assalto/.test(t)&&t.includes('Entregas RangoJá')&&t.includes('Motorista VaiJá');});
 check('RangoJá: going online starts the deliveries and going offline is not a failed mission',()=>{reset();const m0=money;openCell();cellGo('rango');btn('Ficar online').click();if(!mission||mission.def!==FOOD_MISSION)throw Error('not started');
   openCell();cellGo('rango');btn('Ficar offline').click();closeCell();return !mission&&money===m0&&!/FALHOU/.test($('big').textContent);});
 check('RangoJá: ordered food comes by moto and picking it up heals Lucas',()=>{reset();player.hp=40;money=Math.max(money,500);const m0=money;orderFood(FOOD_MENU[1]);if(!food)throw Error('no courier');if(money!==m0-FOOD_MENU[1].p)throw Error('not charged');
   const ok=isolate([food.v],()=>run(120,()=>food&&food.state==='waiting'));if(!ok)throw Error('courier never arrived: '+(food&&Math.round(focusDist(food.v.pos.x,food.v.pos.z))));
   player.pos.set(food.v.pos.x+1.5,0,food.v.pos.z);const it=foodInteraction();if(!it)throw Error('no interaction');it.fn();return !food&&player.hp>=99;});
 check('VaiJá motorista: pick up a passenger, drive to the destination and get paid',()=>{reset();const v=spawnVehicle({x:0,z:-140,heading:0,type:'popular',mode:'parked'});enterCar(v);
   startMission(VAIJA_DRIVER,'side');const m0=money;if(!run(15,()=>mission.data.stage==='pickup'))throw Error('no call');const p=mission.data.ped;
   v.pos.set(p.pos.x+2,0,p.pos.z);v.speed=0;if(!run(1,()=>mission.data.stage==='drive'))throw Error('no pickup');const d=mission.data.dest;v.pos.set(d.x+2,0,d.z);v.speed=0;
   if(!run(1,()=>mission.data.n===1))throw Error('not paid');const ok=money>m0&&mission.data.stage==='wait';jobEnd();exitCar();removeVehicle(v);return ok;});
 check('Repair mission opens a mini game: bolts on time, then wires or hammer, then the car is fixed',()=>{reset();const s={t:'repair',at:'oficinaP',dx:0,dz:8,n:1,obj:'Conserte os carros'};
   mission={def:{name:'teste',update(){}},kind:'side',timer:0,timed:false,data:{actors:{},cars:{}},obj:'',target:null};STEP.repair.start(mission,s);const r=mission.data.rep[0];
   player.pos.set(r.v.pos.x+2,0,r.v.pos.z);keys.KeyE=true;STEP.repair.update(mission,s,0.016);keys.KeyE=false;if(!RMG.on||uiMode!=='repair')throw Error('mini game did not open');
   const st=RMG.st;st.pos=st.z0>0.5?0:1;rmgInput('Space');if(st.hits!==0)throw Error('miss counted');
   for(let i=0;i<3;i++){RMG.st.pos=RMG.st.z0+RMG.st.zone/2;rmgInput('Space');}if(RMG.st.k==='bolt')throw Error('bolts not done');
   if(RMG.st.k==='wires'){rmgInput(RMG.st.seq[0]==='ArrowUp'?'ArrowDown':'ArrowUp');if(RMG.st.n!==0)throw Error('wrong wire accepted');for(const a of RMG.st.seq.slice())rmgInput(a);}
   else for(let i=0;i<14&&RMG.on;i++)rmgInput('Space');
   const ok=!RMG.on&&r.p>=2.5&&r.v.hp===r.v.maxHp&&uiMode===null&&STEP.repair.update(mission,s,0.016)===true;removeVehicle(r.v);mission=null;return ok;});
 check('Escape stops the repair mini game without fixing the car',()=>{reset();const s={t:'repair',at:'oficinaP',dx:0,dz:8,n:1,obj:'Conserte'};
   mission={def:{name:'teste',update(){}},kind:'side',timer:0,timed:false,data:{actors:{},cars:{}},obj:'',target:null};STEP.repair.start(mission,s);const r=mission.data.rep[0];
   player.pos.set(r.v.pos.x+2,0,r.v.pos.z);keys.KeyE=true;STEP.repair.update(mission,s,0.016);keys.KeyE=false;dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));
   const ok=!RMG.on&&r.p<2.5&&uiMode===null;removeVehicle(r.v);mission=null;return ok;});
 check('Chasing patrol car coming fast brakes near a player on foot, parks and the crew gets out',()=>{reset();wanted=2;const v=testPolice(0,-172,'chase',Math.PI);v.speed=14;
   return isolate([v],()=>{const ok=run(8,()=>!v.driver);if(!ok)throw Error('never dismounted, dist '+Math.round(focusDist(v.pos.x,v.pos.z))+' speed '+v.speed.toFixed(1));
     return v.mode==='parked'&&v.crewOut.length===2&&focusDist(v.pos.x,v.pos.z)>3;});});
 check('A patrol car passing near a wanted player on foot stops and the officers step out',()=>{reset();wanted=1;const v=testPolice(-12,-137.8,'civ',-Math.PI/2);setCivRoute(v);v.speed=9;
   return isolate([v],()=>run(4,()=>!v.driver&&v.crewOut&&v.crewOut.length===2));});
 check('Cars are built in the block style with pixel-art wheels that follow the workshop rims',()=>{reset();const v=spawnVehicle({x:0,z:-150,type:'sedan',mode:'parked'});const P=v.parts;
   if(!P.blk||P.wheels.length!==4||P.wheels[0].w.children.length!==2||!P.wheels[0].w.children[0].material.map)throw Error('not block style');v.up.wheels=2;applyUpgrades(v);
   const ok=P.wheels.every(w=>w.w.children.every(c=>c.material.map===rimTex('bbs')))&&P.bodyMeshes.length>8;removeVehicle(v);return ok;});
 reset();return results;
})()
