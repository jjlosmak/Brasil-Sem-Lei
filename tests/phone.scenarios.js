(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){if(player.car)exitCar();if(ride)cancelRide();if(call)endCall(false);closeCell();mission=null;story=42;wanted=0;crimeCD=0;policeAlertUntil=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.vel.set(0,0,0);player.pos.set(0,0,-140);gps.target=null;psubQ.length=0;psubCur=null;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const key=code=>dispatchEvent(new KeyboardEvent('keydown',{code}));
 reset();
 check('C opens the phone with the seven apps and closes it again',()=>{reset();key('KeyC');if(!cell.open||uiMode!=='phone')throw Error('not open');const apps=$('cellScreen').querySelectorAll('.ph-app').length;key('KeyC');return apps===7&&!cell.open&&uiMode===null;});
 check('Number keys open apps and Escape goes back home',()=>{reset();openCell();key('Digit3');if(cell.app!=='gps')throw Error(cell.app);key('Escape');const home=cell.app==='home';closeCell();return home;});
 check('Every story message is kept in the Messages history with unread badge',()=>{reset();const n=LIFE.phone.msgs.length;phoneMsg('Rafael','Teste de mensagem',2);if(LIFE.phone.msgs.length!==n+1||LIFE.phone.msgs[0].read)throw Error('not stored');
   openCell();const badge=!!$('cellScreen').querySelector('.ph-ic i');cellGo('msgs');const shown=$('cellScreen').textContent.includes('Teste de mensagem');closeCell();return badge&&shown&&LIFE.phone.msgs[0].read;});
 check('Incoming call rings; E answers and it plays as "TELEFONE" subtitles while walking',()=>{reset();incomingCall('marta',[['marta','Oi filho'],['lucas','Oi mãe']]);if(!$('callCard').classList.contains('on'))throw Error('no card');
   key('KeyE');if(call.state!=='talk')throw Error('not answered');let tags=[];const ok=run(12,()=>{if(psubCur&&!tags.includes(psubCur.text))tags.push(psubCur.tag+'|'+psubCur.text);return !call;});
   return ok&&tags.some(t=>t.startsWith('TELEFONE|Oi filho'))&&LIFE.phone.calls[0].kind==='atendida';});
 check('Calls can be answered while driving and the car keeps control',()=>{reset();for(const o of vehicles.slice())if(o.pos.distanceTo(new THREE.Vector3(10,0,-140))<25&&o!==myCar&&!o.display)o.pos.y+=0,o.pos.z+=60;const v=spawnVehicle({x:0,z:-140,heading:-Math.PI/2,type:'popular',mode:'parked'});enterCar(v);incomingCall('rafael',[['rafael','E aí']]);key('KeyE');keys.KeyW=true;run(1);keys.KeyW=false;const moving=Math.abs(v.speed)>2;exitCar();removeVehicle(v);endCall(false);return moving;});
 check('Ignored call becomes a missed call that can be returned',()=>{reset();incomingCall('marta',[['marta','Alô?']]);run(16,()=>!call);const c=LIFE.phone.calls[0];if(c.kind!=='perdida')throw Error(c.kind);
   returnCall(0);if(!call||call.state!=='talk')throw Error('no callback');run(12,()=>!call);return LIFE.phone.calls[0].kind==='feita';});
 check('X declines a ringing call',()=>{reset();incomingCall('rafael',[['rafael','Fala']]);key('KeyX');return !call&&LIFE.phone.calls[0].kind==='recusada';});
 check('Navega Brasil draws a street route to the hospital and announces the arrival',()=>{reset();const h=SHOPS_AT.hospital;setGps({x:h.x,z:h.z,name:'Hospital Municipal'});gps.t=0;updateGps(0.1);
   if(gps.path.length<3)throw Error('route '+gps.path.length);const onStreets=gps.path.slice(1,-1).every(p=>ROADS.includes(p.x)&&ROADS.includes(p.z));if(!onStreets)throw Error('route off streets');
   if(!/Hospital/.test($('gpsHud').textContent))throw Error('no hud');player.pos.set(h.x,0,h.z);updateGps(0.1);return gps.target===null;});
 check('Without a chosen place, the GPS follows the mission objective',()=>{reset();mission={target:{x:40,z:-60},data:{},def:{}};gps.t=0;updateGps(0.1);const ok=gps.path.length>=2&&gps.auto;mission=null;return ok;});
 check('Destination in another city routes to the bus or the highway',()=>{reset();setGps(Object.assign({name:'Vila Aurora',map:'vila'},MAPS.vila.arriveFoot));gps.t=0;updateGps(0.1);return /Viaje para Vila Aurora/.test(gps.label);});
 check('GPS places list differs per city and includes the bakery in the Vila',()=>{reset();setMap('vila');const v=gpsPlaces().map(p=>p.name);setMap('porto');const p=gpsPlaces().map(p=>p.name);return v.includes('Padaria Pão Dourado')&&p.includes('Hospital Municipal');});
 check('VaiJá is not available in São Bento do Sertão',()=>{reset();setMap('sertao');requestRide('eco',{x:0,z:SZ,name:'x',map:'sertao'});const ok=!ride;setMap('porto');return ok;});
 check('Not enough money: the ride is refused',()=>{reset();money=0;requestRide('eco',{x:100,z:100,name:'x',map:'porto'});money=500;return !ride;});
 check('Garage brings Lucas own car to a curb nearby and marks it on the GPS',()=>{reset();myCarSpec={type:'compact',color:0xffffff,up:{engine:0,tires:0,armor:0,nitro:0,neon:null,spoiler:false}};if(myCar&&vehicles.includes(myCar))removeVehicle(myCar);myCar=null;
   deliverMyCar();const d=myCar&&focusDist(myCar.pos.x,myCar.pos.z);return myCar&&d>6&&d<60&&gps.target&&gps.target.name==='Seu carro';});
 check('Eon Charge lists stations nearest first',()=>{reset();openCell();cellGo('eon');const t=[...$('cellScreen').querySelectorAll('[data-a]')].filter(b=>/Estação/.test(b.textContent)).map(b=>+b.textContent.match(/(\d+) m/)[1]);closeCell();return t.length>0&&t.every((x,i)=>!i||x>=t[i-1]);});
 check('Used car market: same ads all day, new ads the next day, and the car can be bought',()=>{reset();money=99999;const a1=JSON.stringify(marketAds());if(JSON.stringify(marketAds())!==a1)throw Error('ads changed');LIFE.day++;const a2=JSON.stringify(marketAds());LIFE.day--;if(a1===a2)throw Error('no new ads');
   const ad=marketAds().find(a=>a.map==='porto');showAdCar(ad);if(!adCar)throw Error('no car');player.pos.set(adCar.pos.x+1.5,0,adCar.pos.z);const it=adInteraction(player.pos);it.fn();return myCar&&myCar.owned&&myCar.type===ad.type&&!adCar;});
 check('Ride car cannot be stolen and a for-sale car cannot be driven away',()=>{reset();const v=spawnVehicle({x:5,z:-140,type:'popular',mode:'parked',fixed:true});v.rideCar=true;enterCar(v);const a=player.car!==v;v.rideCar=false;v.forSale={};enterCar(v);const b=player.car!==v;removeVehicle(v);return a&&b&&wanted===0;});
 check('PRONTO QUANDO: wake up at home, get a message, call an electric VaiJá and reach the GPS destination',()=>{reset();money=500;LIFE.phone.wakeDay=0;const h=SHOPS_AT.house;player.pos.set(h.x+1.2,0,h.z+2.5);tod=8;phoneWake();
   if(!LIFE.phone.msgs[0]||LIFE.phone.msgs[0].from!==CAST.marta.name)throw Error('no wake-up message');
   const dest=gpsPlaces().find(p=>p.name==='Hospital Municipal');setGps(dest);requestRide('ev',gps.target);if(!ride||!CATALOG[ride.v.type].ev)throw Error('no electric ride');const m0=money;
   if(!run(150,()=>ride&&ride.state==='waiting'))throw Error('driver never arrived: '+rideStatus());player.pos.set(ride.v.pos.x-2,0,ride.v.pos.z);rideInteraction(player.pos).fn();
   if(!player.car||!player.car.autopilot)throw Error('not riding');if(!run(200,()=>!ride))throw Error('never arrived: '+rideStatus()+' at '+Math.round(focusDist(dest.x,dest.z))+'m');
   const d=focusDist(dest.x,dest.z);if(!(!player.car&&d<30&&money<m0))throw Error('car='+!!player.car+' d='+Math.round(d)+' money '+m0+'->'+money);return true;});
 check('VaiJá also works in Vila Aurora (mototáxi)',()=>{reset();setMap('vila');money=500;player.pos.set(-60,0,VZ+13.4);const dest={x:40,z:VZ+26.9,name:'Mototáxi teste',map:'vila'};gps.target=dest;requestRide('moto',dest);
   if(!run(120,()=>ride&&ride.state==='waiting'))throw Error('no pickup: '+rideStatus());player.pos.set(ride.v.pos.x,0,ride.v.pos.z+1.5);boardRide();const ok=run(120,()=>!ride);const info=ride?rideStatus()+' v='+[ride.v.pos.x|0,(ride.v.pos.z-VZ)|0,ride.v.ri,ride.v.mode,ride.v.speed.toFixed(1)]+' route='+JSON.stringify(ride.v.route.map(p=>[p.x|0,(p.z-VZ)|0])):'';const d=focusDist(dest.x,dest.z);setMap('porto');if(!ok||d>=25)throw Error('ok='+ok+' d='+(d|0)+' '+info);return true;});
 check('Phone history survives save and load',()=>{reset();phoneMsg('Helena','Guarda isso',2);saveGame(true);LIFE.phone.msgs=[];applySave(readSave());return LIFE.phone.msgs.some(m=>m.text==='Guarda isso');});
 reset();return results;
})()
