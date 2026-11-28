(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(FISH.on)stopFishing();if(player.boat)leaveBoat();if(player.car)exitCar();closeCell();mission=null;missionCD=0;story=42;wanted=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;knockT=0;player.vel.set(0,0,0);player.pos.set(0,0,-140);keys.Space=false;keys.KeyW=false;keys.KeyA=false;FISH_FORCE=null;}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const boat=t=>boats.find(b=>b.type===t&&!b.lake);
 reset();run(0.2);
 check('Marina with docks, Loja do Pescador, cargo ship and the São Bento açude are built',()=>{const k=DOCKS.map(d=>d.kind);
   return seaReady&&k.includes('marina')&&k.includes('trapiche')&&k.includes('acude')&&boats.length===5&&BOAT_BLOCK.length>10&&!!iracemaP&&!!bastiaoP;});
 check('Lucas can walk to the end of the marina dock and out on a finger pier, but not on the water',()=>{reset();player.pos.set(166,0.15,MARINA.z);keys.KeyW=false;
   const b1=boundFor(195,MARINA.z),b2=boundFor(MARINA.fingers[1],MARINA.z+6),b3=boundFor(190,MARINA.z+4);return b1.maxX>=194&&b2.maxZ>MARINA.z+7&&b3.maxX<170;});
 check('Renting the speedboat, it sails out to sea and cannot climb onto the beach',()=>{reset();money=500;const b=boat('lancha');player.pos.set(b.pos.x-1.6,0.15,b.pos.z);
   const it=seaInteraction();if(!it||!/Alugar/.test(it.label))throw Error('no rent option: '+(it&&it.label));it.fn();if(player.boat!==b||money!==440)throw Error('not rented');
   b.pos.set(230,-0.55,40);b.heading=-Math.PI/2;keys.KeyW=true;run(3);const x1=b.pos.x;b.heading=Math.PI/2;run(8);keys.KeyW=false;const ok=x1>238&&b.pos.x>SEA_X0;leaveBoat(nearestDock(MARINA.x,MARINA.z,99));
   b.pos.set(b.moor.x,-0.55,b.moor.z);b.paid=false;return ok;});
 check('Each boat has its own speed: the jet ski is the fastest and the canoe the slowest',()=>{const t=['canoa','pesca','lancha','jetski'].map(k=>BOAT_TYPES[k].speed);return t[0]<t[1]&&t[1]<t[2]&&t[2]<t[3];});
 check('You only get off the boat next to a pier',()=>{reset();LIFE.sea.own.canoa=true;const b=boat('canoa');player.pos.set(b.pos.x-1,0.15,b.pos.z);boardBoat(b);b.pos.set(240,-0.55,30);b.speed=0;
   interact();const still=player.boat===b;b.pos.set(MARINA.fingers[0]+1.6,-0.55,MARINA.z+5);interact();const off=!player.boat&&Math.abs(player.pos.x-MARINA.fingers[0])<0.8;b.pos.set(b.moor.x,-0.55,b.moor.z);return still&&off;});
 check('Waves rock the moored boats',()=>{reset();const b=boat('pesca');const ys=[];for(let i=0;i<20;i++){T+=0.15;placeBoat(b,0.15);ys.push(b.mesh.position.y);}return Math.max(...ys)-Math.min(...ys)>0.05;});
 check('Without a rod the trapiche only suggests buying one; with it, fishing starts',()=>{reset();LIFE.sea.rod=false;player.pos.set(180,0.15,100);const it=seaInteraction();if(!it||it.fn)throw Error('should only hint: '+(it&&it.label));
   LIFE.sea.rod=true;const it2=seaInteraction();if(!it2||!it2.fn)throw Error('no fish option');it2.fn();const ok=FISH.on&&FISH.st==='cast'&&uiMode==='fish';stopFishing();return ok;});
 check('Full catch: cast, wait, strike on the bite, manage the tension, keep it in the cooler and register it',()=>{reset();LIFE.sea.rod=true;LIFE.sea.cooler=[];player.pos.set(180,0.15,100);startFishing();FISH.pow=0.5;fishInput('Space');
   if(FISH.st!=='wait')throw Error('no cast');FISH.wait=0.05;run(0.2);if(FISH.st!=='bite')throw Error('no bite');fishInput('Space');if(FISH.st!=='fight')throw Error('no hook');
   const ok=run(60,()=>{keys.Space=FISH.ten<0.7;return FISH.st!=='fight';});keys.Space=false;if(FISH.st!=='caught')throw Error('lost the fish: '+FISH.st);
   const sp=FISH.fish.sp;fishInput('Digit1');const done=LIFE.sea.cooler.length===1&&LIFE.sea.album[sp]&&FISH.st==='cast';stopFishing();return done;});
 check('Reeling nonstop while the fish pulls breaks the line',()=>{reset();LIFE.sea.rod=true;player.pos.set(180,0.15,100);startFishing();FISH.pow=0.8;fishInput('Space');FISH.wait=0.01;run(0.1);FISH_FORCE=()=>({sp:'robalo',kg:7.5});fishInput('Space');
   keys.Space=true;run(10,()=>FISH.st!=='fight');keys.Space=false;const ok=FISH.st==='cast'&&!FISH.fish;stopFishing();FISH_FORCE=null;return ok;});
 check('Missing the bite lets the fish go and you keep waiting',()=>{reset();LIFE.sea.rod=true;player.pos.set(180,0.15,100);startFishing();fishInput('Space');FISH.wait=0.01;run(0.1);if(FISH.st!=='bite')throw Error(FISH.st);run(1.5);const ok=FISH.st==='wait';stopFishing();return ok;});
 check('Species depend on the place and the hour: açude fish in the açude, garoupa only far out at sea',()=>{const ac=new Set(),sea=new Set(),deep=new Set();tod=23;for(let i=0;i<300;i++){ac.add(pickFish('acude',0.5).sp);sea.add(pickFish('raso',0.5).sp);deep.add(pickFish('longe',1).sp);}tod=12;
   const acOnly=[...ac].every(k=>SPECIES[k].w.includes('acude')),noTil=!sea.has('tilapia')&&!sea.has('garoupa'),night=sea.has('bagre')||sea.has('robalo');const day=new Set();for(let i=0;i<300;i++)day.add(pickFish('acude',0.5).sp);
   return acOnly&&noTil&&night&&deep.has('garoupa')&&!ac.has('tucunare')&&day.has('tucunare');});
 check('Dona Iracema buys the cooler and fish can be grilled at home for health',()=>{reset();LIFE.sea.cooler=[{sp:'robalo',kg:4},{sp:'tainha',kg:1.5}];const m0=money,v=coolerValue();sellFish();if(money!==m0+v||LIFE.sea.cooler.length)throw Error('sell');
   LIFE.sea.cooler=[{sp:'pescada',kg:2}];player.hp=40;indoor='house';cookFish();const ok=player.hp>40&&!LIFE.sea.cooler.length;indoor=null;return ok;});
 check('"A última pescaria": message from Seu Francisco, wait for dawn, sail the Graça, three fish ending in the big garoupa, and the boat becomes yours',()=>{reset();LIFE.francisco.promised=true;LIFE.sea.lastDone=false;LIFE.sea.own.pesca=false;LIFE.phone.mk={};offerFirst=false;offerT=0;run(0.1);
   if(!LIFE.phone.msgs.some(m=>m.mk==='sea:francisco'))throw Error('no message');const b=boat('pesca');player.pos.set(b.pos.x-1.5,0.15,b.pos.z);tod=13;
   let it=seaInteraction();if(!it||!/Esperar/.test(it.label))throw Error('no wait option: '+(it&&it.label));tod=5;it=seaInteraction();if(!/Seu Francisco/.test(it.label))throw Error(it.label);it.fn();
   if(!mission||mission.def!==LAST_FISH||player.boat!==b||!franModel)throw Error('not started');b.pos.set(FRAN_SPOT.x,-0.55,FRAN_SPOT.z);b.speed=0;run(0.2);if(mission.data.stage!=='fish')throw Error('stage '+mission.data.stage);
   onFishCaught(pickFish('fundo',0.5,{sp:'cavala',kg:3}));onFishCaught(pickFish('fundo',0.5,{sp:'pescada',kg:2}));if(!FISH_FORCE||FISH_FORCE().sp!=='garoupa')throw Error('no garoupa');
   onFishCaught(pickFish('longe',1,FISH_FORCE()));if(mission.data.stage!=='back')throw Error('not heading back');b.pos.set(MARINA.fingers[1]+2.1,-0.55,MARINA.z+5);b.speed=0;leaveBoat(nearestDock(b.pos.x,b.pos.z,9));run(0.2);
   return !mission&&LIFE.sea.lastDone&&LIFE.sea.own.pesca&&!franModel;});
 check('"Pescaria com o Gabriel" at the açude: first to three fish wins lunch',()=>{reset();LIFE.sea.rod=true;LIFE.sea.gabrielDone=false;setMap('sertao');player.pos.set(ACUDE.x-ACUDE.r+2,0.15,ACZ());
   const it=seaInteraction();if(!it||!/Gabriel/.test(it.label))throw Error('no start: '+(it&&it.label));it.fn();if(mission.def!==GAB_PESCA)throw Error('not started');const m0=money;
   for(let i=0;i<3;i++)onFishCaught({sp:'tilapia',kg:1,S:SPECIES.tilapia});run(0.2);return !mission&&LIFE.sea.gabrielDone&&money===m0+120;});
 check('Phone has the Pesca app (key 0) with the album and the cooler',()=>{reset();openCell();dispatchEvent(new KeyboardEvent('keydown',{code:'Digit0'}));const t=$('cellScreen').textContent;const ok=cell.app==='pesca'&&/Álbum \d+\/14/.test(t)&&/Isopor/.test(t);closeCell();return ok;});
 reset();return results;
})()
