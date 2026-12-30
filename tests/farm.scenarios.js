(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(typeof FISH!=='undefined'&&FISH.on)stopFishing();if(player.boat)leaveBoat();if(player.car)exitCar();closeCell();mission=null;missionCD=0;story=42;wanted=0;uiMode=null;indoor=null;setMap('sertao');player.hp=100;player.down=0;knockT=0;player.vel.set(0,0,0);player.pos.set(FARM.road,0.15,SZ+10);keys.KeyW=false;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const fresh=()=>{LIFE.farm=JSON.parse(JSON.stringify(LIFE0.farm));farmState();refreshFarm();for(const t in FV.veh){if(FV.veh[t])removeVehicle(FV.veh[t]);FV.veh[t]=null;}};
 reset();run(0.2);
 check('The farm is built in São Bento with house, shed, silo, pump, six plots, fences and the Cooperativa',()=>farmReady&&FV.meshes.length===6&&FV.meshes.every(c=>c.length===12)&&colliders.some(c=>Math.abs(c.minX-(FARM.coop.x-6))<0.01));
 check('No cactus grows inside the farm fields',()=>!colliders.some(c=>c.maxX-c.minX<0.8&&c.maxZ-c.minZ<0.8&&c.minX>44&&c.maxX<96&&c.minZ>SZ+30&&c.maxZ<SZ+66));
 check('The farm is for sale: machines are locked until Lucas buys it at the gate',()=>{reset();fresh();money=FARM_PRICE+100;player.pos.set(FARM.sign.x,0.15,SZ+FARM.sign.z-1.5);
   const it=farmInteraction();if(!it||!/Comprar/.test(it.label))throw Error('no buy option '+(it&&it.label));it.fn();const F=farmState();
   return F.owned&&money===100&&FV.veh.trator&&vehicles.includes(FV.veh.trator)&&!FARM.saleSign.visible;});
 check('Tractor, harvester and dump truck drive from the street to the farm lane and back through the gate',()=>{reset();const F=farmState();F.owned=true;F.machines.colheitadeira=F.machines.basculante=true;farmSpawnMachines();const ida=[[31,2.5],[31,12],[31.5,21],[39,27],[40,40]];
   for(const t of['trator','colheitadeira','basculante'])for(const rota of[ida,ida.slice().reverse()]){const v=FV.veh[t],a=rota[0],b=rota[1];enterCar(v);v.pos.set(a[0],0,SZ+a[1]);v.heading=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));v.speed=0;let i=1;
     const ok=run(30,()=>{const q=rota[i],e=wrapAng(Math.atan2(-(q[0]-v.pos.x),-(SZ+q[1]-v.pos.z))-v.heading);keys.KeyW=v.speed<4;keys.KeyA=e>.05;keys.KeyD=e<-.05;if(Math.hypot(q[0]-v.pos.x,SZ+q[1]-v.pos.z)<2.5)i++;return i===rota.length;});
     keys.KeyW=keys.KeyA=keys.KeyD=false;v.speed=0;const onde=v.pos.x.toFixed(1)+','+(v.pos.z-SZ).toFixed(1);exitCar();if(!ok)throw Error(t+' parou em '+onde);}return true;});
 check('Driving the tractor over a weedy plot plows it, cell by cell',()=>{reset();const F=farmState();F.owned=true;farmSpawnMachines();const v=FV.veh.trator;enterCar(v);const c=FARM.plotC[0];
   for(const zz of[-3.3,0,3.3]){v.pos.set(c[0]-8,0,SZ+c[1]+zz);v.heading=-Math.PI/2;keys.KeyW=true;run(3.2,()=>F.plots[0].st!=='mato');keys.KeyW=false;v.speed=0;if(F.plots[0].st!=='mato')break;}
   const ok=F.plots[0].st==='arado';exitCar();return ok;});
 check('A second pass with the tractor plants the chosen seed and charges for it',()=>{reset();const F=farmState();F.crop='feijao';const v=FV.veh.trator;enterCar(v);const c=FARM.plotC[0];money=500;
   for(const zz of[-3.3,0,3.3]){v.pos.set(c[0]-8,0,SZ+c[1]+zz);v.heading=-Math.PI/2;keys.KeyW=true;run(3.2,()=>F.plots[0].st==='plantado');keys.KeyW=false;v.speed=0;if(F.plots[0].st==='plantado')break;}
   const ok=F.plots[0].st==='plantado'&&F.plots[0].crop==='feijao'&&money===500-CROPS.feijao.seed;exitCar();if(!ok)throw Error(F.plots[0].st+' '+F.plots[0].crop+' '+money+' cells '+F.plots[0].cells.join(''));return ok;});
 check('Crops only grow on days they were irrigated (or rained); the pump waters all plots',()=>{reset();const F=farmState();const p=F.plots[0];p.grow=0;p.wet=false;Wc.rain=0;
   LIFE.day++;run(0.1);if(p.grow!==0)throw Error('grew dry');money=100;player.pos.set(FARM.pump.x,0.15,SZ+FARM.pump.z-2.2);const it=farmInteraction();if(!it||!/irriga/.test(it.label))throw Error('no pump: '+(it&&it.label));it.fn();
   if(!p.wet||money!==90)throw Error('not watered');LIFE.day++;run(0.1);if(p.grow!==1)throw Error('grow '+p.grow);irrigate(true);LIFE.day++;run(0.1);return p.grow===2&&plotStage(p)===2;});
 check('The tractor cannot harvest; the combine harvests the ready plot into the silo',()=>{reset();const F=farmState();F.machines.colheitadeira=true;farmSpawnMachines();const t0=F.stock.feijao;const v=FV.veh.colheitadeira;enterCar(v);const c=FARM.plotC[0];
   for(const zz of[-3.3,0,3.3,-1.5,1.5]){v.pos.set(c[0]-10,0,SZ+c[1]+zz);v.heading=-Math.PI/2;keys.KeyW=true;run(5,()=>F.plots[0].st==='mato');keys.KeyW=false;v.speed=0;if(F.plots[0].st==='mato')break;}
   const ok=F.plots[0].st==='mato'&&F.plots[0].stubble&&F.stock.feijao>t0;exitCar();return ok;});
 check('Dump truck: load at the silo, drive to the Cooperativa, unload with the bed tipping, paid 10% more',()=>{reset();const F=farmState();F.machines.basculante=true;farmSpawnMachines();for(const k in CROPS)F.stock[k]=0;F.stock.milho=30;F.prices.milho=6;
   const v=FV.veh.basculante;enterCar(v);v.pos.set(FARM.silo.x+4,0,SZ+FARM.silo.z);v.speed=0;let it=farmInteraction();if(!it||!/Carregar/.test(it.label))throw Error('no load: '+(it&&it.label));it.fn();
   if(v.cargoN!==30||F.stock.milho!==0||!v.parts.load.visible)throw Error('not loaded');v.pos.set(FARM.coop.x,0,SZ+FARM.coop.z+7);const m0=money;it=farmInteraction();if(!it||!/Descarregar/.test(it.label))throw Error('no unload');it.fn();
   run(1);const tipping=v.parts.bed.rotation.x>0.3;run(3);const ok=money===m0+Math.round(30*6*1.1)&&tipping&&v.parts.bed.rotation.x===0&&!v.parts.load.visible;exitCar();return ok;});
 check('Selling at the gate through the app pays 70%',()=>{reset();const F=farmState();for(const k in CROPS)F.stock[k]=0;F.stock.cafe=10;F.prices.cafe=20;const m0=money;sellAtGate();return money===m0+140&&F.stock.cafe===0;});
 check('Hired workers plow, plant, water and harvest by themselves each morning, and get paid',()=>{reset();const F=farmState();F.plots.forEach(p=>{p.st='mato';p.crop=null;p.grow=0;p.cells.fill(0);});F.crop='milho';money=2000;F.workers={tratorista:true,irrigador:true,colhedor:true};
   LIFE.day++;run(0.1);if(!F.plots.every(p=>p.st==='plantado'&&p.wet))throw Error('not planted/watered '+F.plots.map(p=>p.st));const paid=2000-80-6*CROPS.milho.seed;if(money!==paid)throw Error('money '+money+' vs '+paid);
   for(let d=0;d<3;d++){LIFE.day++;run(0.05);}const ok=F.stock.milho>0&&F.plots.some(p=>p.st!=='mato'||p.stubble);F.workers={};return ok;});
 check('Workers without pay quit with a message',()=>{reset();const F=farmState();F.workers={tratorista:true};money=5;LIFE.day++;run(0.1);return !F.workers.tratorista&&LIFE.phone.msgs.some(m=>m.from==='Seu Zé');});
 check('AgroGestão app (key -) shows the plots, seeds, silo, team and machines',()=>{reset();openCell();dispatchEvent(new KeyboardEvent('keydown',{code:'Minus'}));const t=$('cellScreen').textContent;closeCell();
   return /Talhão 1/.test(t)&&/Semente da vez/.test(t)&&/Silo/.test(t)&&/Seu Zé/.test(t)&&/Colheitadeira|colheitadeira/.test(t);});
 check('Ending D mentions the farm when Lucas owns it',()=>{farmState().owned=true;const a=endingDLine();farmState().owned=false;const b=endingDLine();farmState().owned=true;return /Sítio Boa Esperança/.test(a)&&!/Sítio/.test(b);});
 reset();setMap('porto');player.pos.set(0,0,-140);return results;
})()
