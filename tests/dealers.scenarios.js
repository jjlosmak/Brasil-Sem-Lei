(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){if(menu)closeShop();if(testDrive){testDrive=null;$('tdHud').style.display='none';}if(player.car)exitCar();if(ride)cancelRide();mission=null;story=42;wanted=0;crimeCD=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.vel.set(0,0,0);player.pos.set(0,0,-140);}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const atShop=id=>{const s=SHOPS_AT[id];if(regionOf(s.x,s.z)!==curMap)setMap(regionOf(s.x,s.z));player.pos.set(s.x,groundY(s.x,s.z),s.z);};
 const fresh=()=>{LIFE.garage=[];LIFE.garageActive=0;LIFE.loans=[];LIFE.tdUsed={};if(myCar&&vehicles.includes(myCar))removeVehicle(myCar);myCar=null;myCarSpec=null;};
 reset();
 check('Three physical dealerships (two in Porto, one in the Vila) with a salesperson at the door',()=>{const ids=Object.keys(DEALERS);if(ids.some(id=>!SHOPS_AT[id]||!SHOPS_AT[id].clerkEnt))throw Error('missing shop or clerk');
   return regionOf(SHOPS_AT.dealer_eon.x,SHOPS_AT.dealer_eon.z)==='porto'&&regionOf(SHOPS_AT.dealer_aurora.x,SHOPS_AT.dealer_aurora.z)==='porto'&&regionOf(SHOPS_AT.dealer_vila.x,SHOPS_AT.dealer_vila.z)==='vila';});
 check('Each dealership sells only its brands and has cars on display that cannot be driven off',()=>{for(const id in DEALERS){const ms=dealerModels(id);if(!ms.length)throw Error(id);if(ms.some(t=>!DEALERS[id].makers.includes(CATALOG[t].maker)))throw Error('wrong brand '+id);}
   const v=vehicles.find(v=>v.display);if(!v)throw Error('no display car');reset();player.pos.set(v.pos.x+2,0,v.pos.z);enterCar(v);return player.car!==v;});
 check('Walking up to the door offers to enter, and the menu shows the car on the podium with price and spec sheet',()=>{reset();atShop('dealer_eon');const it=getInteraction();if(!it||!/Eon/.test(it.label))throw Error('no prompt');it.fn();
   if(!menu||!dealerShow.car)throw Error('no podium car');menu.tab=2;const specs=shopItems().map(i=>i.label).join('|');menu.tab=0;const priced=shopItems().every(i=>i.price>0);closeShop();return /0–100/.test(specs)&&/Lugares/.test(specs)&&priced&&!dealerShow.car;});
 check('Pick a color, buy cash: the car is delivered outside, goes to the garage and money goes down',()=>{reset();fresh();money=50000;atShop('dealer_eon');openShop('dealer_eon');const t='ev';showModel(t);menu.tab=1;
   const col=shopItems().find(i=>i.swatch===0x27ae60);col.preview();menu.tab=0;const idx=shopItems().findIndex(i=>/Lumen/.test(i.label));menu.sel=idx;const m0=money;buySelected();
   const g=LIFE.garage[0];if(!g||g.type!=='ev'||g.color!==0x27ae60)throw Error('garage '+JSON.stringify(g));const d=DEALERS.dealer_eon.exit;return myCar&&myCar.type==='ev'&&Math.hypot(myCar.pos.x-d.x,myCar.pos.z-d.z)<1&&money===m0-gamePrice('ev');});
 check('Buying a second car keeps both in the garage; the house lets Lucas choose which one comes to the door',()=>{reset();money=50000;atShop('dealer_vila');openShop('dealer_vila');showModel('suv');menu.tab=0;menu.sel=shopItems().findIndex(i=>/Serra/.test(i.label));buySelected();
   if(LIFE.garage.length!==2)throw Error('garage '+LIFE.garage.length);closeShop();setMap('porto');openShop('house');const items=shopItems().filter(i=>/Trazer para a porta/.test(i.label));if(items.length!==2)throw Error('house '+items.length);
   items.find(i=>/Lumen/.test(i.label)).buy();return myCar.type==='ev'&&LIFE.garage.length===2&&vehicles.filter(v=>v.owned&&v.garageId).length===1;});
 check('Phone Garage lists every car and brings the chosen one nearby',()=>{reset();openCell();cellGo('garage');const n=[...$('cellScreen').querySelectorAll('[data-a]')].filter(b=>/Trazer/.test(b.textContent)).length;closeCell();
   const suv=LIFE.garage.find(e=>e.type==='suv');garageToHere(suv);return n===2&&myCar.type==='suv'&&focusDist(myCar.pos.x,myCar.pos.z)<60;});
 check('Garage survives save and load with the active car',()=>{reset();saveGame(true);const before=JSON.stringify(LIFE.garage.map(e=>e.type));LIFE.garage=[];applySave(readSave());return JSON.stringify(LIFE.garage.map(e=>e.type))===before&&myCar&&myCar.garageId===LIFE.garageActive;});
 check('Test-drive: drive the car, time runs out and it goes back to the store',()=>{reset();atShop('dealer_aurora');openShop('dealer_aurora');showModel('sedan');startTestDrive('dealer_aurora','sedan',0xc0392b);
   if(!player.car||!player.car.testDrive)throw Error('not driving');keys.KeyW=true;run(2);keys.KeyW=false;testDrive.t=0.05;run(0.2);if(testDrive)throw Error('still on');run(1.2);return !player.car&&!vehicles.some(v=>v.testDrive)&&focusDist(SHOPS_AT.dealer_aurora.x,SHOPS_AT.dealer_aurora.z)<4;});
 check('Only one test-drive per model per day, and leaving the car ends it',()=>{reset();atShop('dealer_aurora');openShop('dealer_aurora');showModel('sedan');menu.tab=3;const used=shopItems()[0].disabled;closeShop();
   startTestDrive('dealer_aurora','compact',0xffffff);exitCar();run(0.1);return used&&!testDrive;});
 check('Financing: 30% down, daily installments taken automatically, paid off at the end',()=>{reset();money=50000;atShop('dealer_vila');openShop('dealer_vila');showModel('popular');menu.tab=4;const L=loanTerms('popular');const m0=money;shopItems()[0].buy();
   if(money!==m0-L.down)throw Error('down payment');if(LIFE.loans.length!==1)throw Error('no loan');for(let d=0;d<L.n;d++){LIFE.day++;updateLoans();}return LIFE.loans.length===0&&money===m0-L.down-L.per*L.n;});
 check('Late installment gets a 10% fine instead of being skipped',()=>{reset();LIFE.loans=[{model:'Teste',left:3,per:100}];LIFE.loanDay=LIFE.day;money=10;LIFE.day++;updateLoans();const l=LIFE.loans[0];LIFE.loans=[];money=50000;return l.per===110&&l.left===3;});
 check('Selling a used car pays half its value and removes it from the garage',()=>{reset();const e=LIFE.garage.find(g=>g.type==='popular');const val=carValue(e),m0=money,n=LIFE.garage.length;sellCar(e);return money===m0+val&&LIFE.garage.length===n-1&&val>0;});
 check('Workshop: wheels, lowered suspension, window tint and custom plate are applied and saved',()=>{reset();const v=spawnVehicle({x:0,z:-140,type:'compact',mode:'parked'});enterCar(v);openShop('mechanic');
   const tabs=SHOP_DEFS.mechanic.tabs.map(t=>t.name);if(!tabs.includes('Rodas e suspensão')||!tabs.includes('Película e placa'))throw Error(tabs);
   menu.tab=tabs.indexOf('Rodas e suspensão');let it=shopItems().find(i=>/Dourada/.test(i.label));money=50000;it.preview();menu.sel=shopItems().findIndex(i=>/Dourada/.test(i.label));buySelected();
   it=shopItems().find(i=>/Rebaixada/.test(i.label));it.preview();menu.sel=shopItems().findIndex(i=>/Rebaixada/.test(i.label));buySelected();
   menu.tab=tabs.indexOf('Película e placa');it=shopItems().find(i=>/escura/.test(i.label));it.preview();menu.sel=shopItems().findIndex(i=>/escura/.test(i.label));buySelected();
   it=shopItems().find(i=>/LUC4S00/.test(i.label));it.preview();menu.sel=shopItems().findIndex(i=>/LUC4S00/.test(i.label));buySelected();closeShop();
   const rim=v.parts.wheels[0].w.children[0].material.color.getHex(),low=v.parts.bg.position.y<0;let tinted=false,plate=false;v.mesh.traverse(m=>{if(m.userData.glass0&&m.material===TINTS[3].m)tinted=true;if(m.userData.plate0&&m.material.map===plateTex('LUC4S00'))plate=true;});
   const e=garageEntry(v.garageId);exitCar();const r={rim:rim.toString(16),low,tinted,plate,e:e&&e.up};if(!(rim===0xd4af37&&low&&tinted&&plate&&e&&e.up.plate==='LUC4S00'&&e.up.susp===-1))throw Error(JSON.stringify(r));return true;});
 check('Leaving the workshop without paying undoes the visual preview',()=>{reset();const v=spawnVehicle({x:0,z:-140,type:'hatch',mode:'parked'});enterCar(v);openShop('mechanic');menu.tab=SHOP_DEFS.mechanic.tabs.findIndex(t=>t.name==='Película e placa');
   const it=shopItems().find(i=>/escura/.test(i.label));it.preview();closeShop();let tinted=false;v.mesh.traverse(m=>{if(m.userData.glass0&&m.material===TINTS[3].m)tinted=true;});exitCar();removeVehicle(v);return !tinted&&v.up.tint===0;});
 check('Repair still works in the workshop',()=>{reset();const v=spawnVehicle({x:0,z:-140,type:'popular',mode:'parked'});enterCar(v);v.hp=v.maxHp*0.4;openShop('mechanic');menu.tab=0;money=50000;shopItems()[0].buy();closeShop();const ok=v.hp===v.maxHp;exitCar();removeVehicle(v);return ok;});
 check('Realistic low-poly models: every new body builds with doors, wheels, interior and takes paint',()=>{reset();const bad=[];for(const t of Object.keys(REAL)){const v=spawnVehicle({x:0,z:-140,type:t,mode:'parked',fixed:true,color:0x27ae60});const P=v.parts;
     if(!P.real||P.wheels.length!==4||!P.door||!P.steerW||P.belt==null||P.top<=P.belt||!P.bodyMeshes.length)bad.push(t);paintCar(v,0xb52b2b);if(P.bodyMeshes.some(m=>m.material.color.getHex()!==0xb52b2b))bad.push(t+' paint');
     if(Math.abs(P.wheels[0].pv.position.y-REAL[t].R)>0.001)bad.push(t+' wheel');removeVehicle(v);}if(bad.length)throw Error(bad.join(','));
   return dealerModels('dealer_vila').includes('mini')&&dealerModels('dealer_eon').includes('ev_hatch');});
 check('New models show up in traffic and the same model reuses its body geometry',()=>{const a=spawnVehicle({x:0,z:-140,type:'mini',mode:'parked',fixed:true}),b=spawnVehicle({x:5,z:-140,type:'mini',mode:'parked',fixed:true});
   const same=a.parts.bodyMeshes[0].geometry===b.parts.bodyMeshes[0].geometry;removeVehicle(a);removeVehicle(b);let seen=new Set();for(let i=0;i<60;i++){const v=spawnVehicle({x:0,z:-140,mode:'civ',type:'popular'});seen.add(v.type);removeVehicle(v);}return same&&seen.has('mini');});
 reset();return results;
})()
