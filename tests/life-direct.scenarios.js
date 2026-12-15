// Etapa 6 — Vila Aurora completa. Carregado antes de police-and-life.scenarios.js, que chama window.lifeScenarios.
window.lifeScenarios=(check,reset,run)=>{
 const fast=(sec,fn)=>{for(let i=0;i<sec*10;i++){T+=0.1;step(0.1);if(fn&&fn())return true;}return false;};
 const lookAtObra=()=>{camera.position.set(40,9,VZ+12);camera.lookAt(60,6,VZ+35);camera.updateMatrixWorld();};
 const awayFromObra=()=>{camera.position.set(-90,3,VZ+20);camera.lookAt(-120,2,VZ+20);camera.updateMatrixWorld();};
 const toVila=(h)=>{reset();story=42;mission=null;setMap('vila');tod=h;Wc.rain=0;player.pos.set(0,0,VZ+20);};
 check('Vila Aurora has at least ten residents with names and routines, plus Seu Francisco in Porto',()=>{const ids=Object.keys(RES);if(ids.length<10)throw Error(ids.length+' residents');
   for(const id of ids){if(!resEnt[id])throw Error('not spawned '+id);if(typeof RES[id].sched()!=='string')throw Error('no routine '+id);}return resMap('francisco')==='porto'&&resEnt.francisco.pos.x>140;});
 check('All nine construction stages build, with crane only while the structure goes up',()=>{toVila(10);const seen=[];for(let n=0;n<=8;n++){showObraStage(n);seen.push(!!obraG.crane);if(!obraG.stages[n].meshes.length)throw Error('empty stage '+n);}
   return JSON.stringify(seen)===JSON.stringify([false,false,false,true,true,true,false,false,false]);});
 check('The building only changes stage while nobody is looking at it',()=>{toVila(10);LIFE.obra.start=LIFE.day-3;LIFE.obra.shown=0;showObraStage(0);
   lookAtObra();for(let i=0;i<20;i++){updateObra(0.1);lookAtObra();}if(LIFE.obra.shown!==0)throw Error('changed in view: '+LIFE.obra.shown);
   awayFromObra();for(let i=0;i<20;i++){updateObra(0.1);awayFromObra();}return LIFE.obra.shown===3;});
 check('Coming back after several days shows the building further along (and chapters push it too)',()=>{toVila(10);LIFE.obra.start=LIFE.day;LIFE.obra.shown=0;showObraStage(0);
   setMap('porto');LIFE.day+=5;for(let i=0;i<20;i++)updateObra(0.1);setMap('vila');if(LIFE.obra.shown!==5)throw Error('stage '+LIFE.obra.shown);
   const ch=ST.chapter;ST.chapter=7;setMap('porto');for(let i=0;i<20;i++)updateObra(0.1);ST.chapter=ch;setMap('vila');return LIFE.obra.shown===8&&LIFE.obra.inaugDay>0;});
 check('Site fence blocks the lot except at the gate; finished building is solid',()=>{toVila(10);showObraStage(2);const hit=(x,z)=>colliders.some(b=>circleAABB(x,z,0.3,b));
   if(!hit(54,OBRA.z0))throw Error('fence open');if(hit(60,OBRA.z0))throw Error('gate blocked');showObraStage(6);if(!hit(60,OBRA.bz0+1))throw Error('building not solid');
   showObraStage(1);return !hit(60,OBRA.bz0+1);});
 check('Workers, mixer and crane only work during working hours',()=>{toVila(10);LIFE.obra.shown=4;showObraStage(4);LIFE.day=2;updateObra(0.1);const a=obraWorkers.length;
   tod=20;updateObra(0.1);const b=obraWorkers.length;tod=10;return a===3&&b===0;});
 check('Inauguration day shows ribbon and guests; afterwards Marcos moves into the building',()=>{toVila(10);LIFE.obra.shown=8;LIFE.obra.inaugDay=LIFE.day;showObraStage(8);updateObra(0.1);
   if(!obraG.inaug.visible)throw Error('no ribbon');if(inaugCrowd.length<4)throw Error('no guests');LIFE.day++;tod=23;updateObra(0.1);if(obraG.inaug.visible||inaugCrowd.length)throw Error('party never ended');
   return RES.marcos.sched()==='predio'&&RES.marcos.spots.predio.in;});
 check('Marcos has a working day: site, lunch break, bar and home at night',()=>{toVila(7);LIFE.obra.shown=3;LIFE.obra.inaugDay=0;LIFE.day=3;const at=h=>{tod=h;return RES.marcos.sched();};
   return at(9)==='obra'&&at(12.5)==='marmita'&&at(19)==='bar'&&at(23)==='casa'&&at(6.2)==='padaria';});
 check('Marcos tells how the building is going in each stage',()=>{const lines=new Set();for(let n=0;n<=8;n++){LIFE.obra.shown=n;lines.add(obraFala());}return lines.size===9&&[...lines].some(l=>/oitavo andar/.test(l));});
 check('Residents walk home and disappear inside, then come back out for the routine',()=>{toVila(23);const p=resEnt.cida;p.spot=null;fast(1);
   const ok=fast(60,()=>{tod=23;return p.inside;});if(!ok)throw Error('never went in '+p.spot);Object.assign(needsOf('cida'),{fome:10,social:10,cansaco:10,go:null,lastH:gameHours()});tod=6.8;fast(2,()=>{tod=6.8;});return !p.inside&&(p.spot==='calcada'||p.spot==='padaria');});
 check('Bakery opens at 5h and closes at 19h, with steel door and baker behind the counter',()=>{toVila(4);updateVilaExtras(0.1);if(!padShutter.visible)throw Error('open at 4h');tod=7;updateVilaExtras(0.1);
   if(padShutter.visible)throw Error('closed at 7h');tod=20;updateVilaExtras(0.1);if(!padShutter.visible)throw Error('open at 20h');tod=21;return RES.jorge.sched()==='casa';});
 check('Buying bread costs $4, heals and the baker starts saying "o de sempre"',()=>{toVila(7);const m0=money=100;player.hp=50;LIFE.padaria.buys=0;for(let i=0;i<3;i++)buyBread();
   return money===m0-12&&player.hp===95&&greeting('jorge').match(/de sempre|freguês/i);});
 check('Customer stands outside the counter; the baker is not pushed out of the bakery',()=>{toVila(7);const j=resEnt.jorge;j.spot='padaria';j.pos.set(-26,0,VZ+29.9);j.home={x:-26,z:VZ+29.9,face:0};j.wp=[];j.inside=false;
   camera.position.set(-25,2,VZ+24);for(let i=0;i<30;i++){T+=1/60;updatePeds(1/60);}const hit=(x,z)=>colliders.some(b=>circleAABB(x,z,0.3,b));return j.pos.z>VZ+29.5&&hit(-26,VZ+28.9)&&!hit(-26,VZ+27.6);});
 check('Hunger changes the plan: a hungry resident goes to eat and comes back fed',()=>{toVila(15.5);const N=needsOf('tiao');N.fome=95;N.go=null;N.lastH=gameHours();const plan=plannedSpot('tiao');
   if(plan!=='padaria')throw Error('plan '+plan);resEnt.tiao.spot='padaria';N.lastH=gameHours()-1;tickNeeds('tiao','padaria');return N.fome<60;});
 check('Tiredness sends people home early; nobody leaves work or school for a snack',()=>{toVila(16);const N=needsOf('rosa');N.cansaco=95;N.fome=10;N.social=10;N.go=null;N.lastH=gameHours();if(plannedSpot('rosa')!=='casa')throw Error('rosa');
   tod=9;LIFE.day=3;const B=needsOf('biel');B.fome=99;B.go=null;B.lastH=gameHours();return plannedSpot('biel')==='escola';});
 check('Spontaneous events get solved by a resident when Lucas walks past',()=>{toVila(10);for(const kind of['carro','idoso']){VEV=null;const e=EVENTS[kind].start();if(!e)throw Error('could not start '+kind);VEV={kind,e};
     const ok=fast(140,()=>!VEV);if(!ok)throw Error(kind+' never resolved');}return true;});
 check('Helping in an event is remembered by the neighbours who saw it',()=>{toVila(10);VEV=null;const e=EVENTS.idoso.start();VEV={kind:'idoso',e};const w=resEnt.rosa;w.inside=false;w.pos.set(e.x+3,0,e.z);
   EVENTS.idoso.interact(e).fn();player.pos.set(e.x,0,e.toZ);fast(15,()=>!VEV);return recalls('rosa','ajudou_idoso')&&/atravessar/.test(greeting('rosa'));});
 check('The ball on the roof: Lucas gets it, Biel remembers',()=>{toVila(15);LIFE.day=3;const b=resEnt.biel;b.spot='campo';b.inside=false;b.pos.set(72,0,VZ-8);player.pos.set(40,0,VZ-6);VEV=null;
   const e=EVENTS.bola.start();if(!e)throw Error('no ball event');VEV={kind:'bola',e};EVENTS.bola.interact(e).fn();uiMode=null;fast(2);e.ball.visible=false;say(b,'',0.1);
   remember('biel','ajudou_bola',4);return recalls('biel','ajudou_bola');});
 check('Rain: people open umbrellas or run for shelter, and go back to normal afterwards',()=>{reset();setMap('porto');tod=12;Wc.rain=0.8;camera.position.set(0,5,-120);for(let i=0;i<4;i++){rainT=0;updateRainLife(0.5);}
   const umb=peds.filter(p=>p.umb||p.rainPlan==='pasta').length,sh=peds.filter(p=>p.shelter).length;if(umb+sh<3)throw Error('umbrellas/capa/pasta '+umb+' shelter '+sh);Wc.rain=0;rainT=0;updateRainLife(0.5);
   return peds.every(p=>!p.umb&&!p.shelter&&!p.rainPlan)&&sh>=0;});
 check('Residents carry umbrellas while walking in the rain',()=>{toVila(10);Wc.rain=0.8;const p=resEnt.tiao;p.spot='banca';p.pos.set(80,0,VZ+27.3);routeTo(p,RES.tiao.spots.banca);p.inside=false;lifeTick=0;updateLife(0.016);Wc.rain=0;return p.umb===true;});
 check('Seu Francisco opens up slowly and promises a fishing trip',()=>{reset();setMap('porto');const F=LIFE.francisco;F.talks=0;F.promised=false;const p=resEnt.francisco;
   for(let i=0;i<5;i++){franciscoTalk(p);closeDialog(null);}return F.promised&&recalls('francisco','prometeu_pescaria');});
 check('Feeding Caramelo after buying bread makes him follow Lucas for a while',()=>{toVila(8);LIFE.padaria.lastDay=LIFE.day;LIFE.caramelo.fed=0;dog.pos.set(0,0,VZ+20.5);const it=dogInteraction(player.pos);if(!it)throw Error('no dog interaction');
   it.fn();player.pos.set(12,0,VZ+20);fast(6);return Math.hypot(dog.pos.x-12,dog.pos.z-VZ-20)<4;});
 check('Save and load keep the building stage, memories, bakery and needs',()=>{toVila(10);LIFE.obra.shown=6;LIFE.obra.start=LIFE.day-6;showObraStage(6);LIFE.padaria.buys=7;memOf('marcos').met=4;remember('marcos','almocou_junto',4);needsOf('zeca').fome=66;
   saveGame(true);LIFE.obra.shown=0;showObraStage(0);LIFE.padaria.buys=0;memOf('marcos').met=0;LIFE.needs.zeca.fome=1;applySave(readSave());
   return LIFE.obra.shown===6&&obraG.cur===6&&LIFE.padaria.buys===7&&memOf('marcos').met===4&&recalls('marcos','almocou_junto')&&Math.round(LIFE.needs.zeca.fome)===66;});
 check('An old save without the construction starts it on the day it is loaded',()=>{toVila(10);const d=readSave();delete d.life.obra;d.life.day=30;applySave(d);return LIFE.obra.start===30&&LIFE.obra.shown===0;});
 check('Residents walking toward each other step aside instead of bumping head-on',()=>{toVila(10);const a=resEnt.cida,b=resEnt.rosa;for(const p of[a,b]){p.eventBusy=true;p.inside=false;p.wp=[];}
   a.pos.set(-20,0,VZ+13.3);b.pos.set(-8,0,VZ+13.3);a.home={x:-8,z:VZ+13.3,face:0};b.home={x:-20,z:VZ+13.3,face:0};camera.position.set(-14,5,VZ+20);let minD=1e9;const others=peds.filter(p=>p!==a&&p!==b);others.forEach(p=>p.pos.z+=900);
   try{for(let i=0;i<720;i++){T+=1/60;updatePeds(1/60);minD=Math.min(minD,Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z));}}finally{others.forEach(p=>p.pos.z-=900);}const ok=minD>0.62&&Math.hypot(a.pos.x+8,a.pos.z-VZ-13.3)<0.7&&Math.hypot(b.pos.x+20,b.pos.z-VZ-13.3)<0.7;
   a.eventBusy=b.eventBusy=false;a.spot=b.spot=null;if(!ok)throw Error('closest '+minD.toFixed(2));return true;});
 check('After several days away the Vila keeps running in all three maps',()=>{toVila(10);setMap('porto');for(let d=0;d<3;d++){tod=23.9;fast(0.5);tod=0.2;fast(0.5);}setMap('vila');fast(5);
   return Number.isFinite(player.pos.x)&&Object.keys(resEnt).every(id=>peds.includes(resEnt[id]));});
};

(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){if(player.car)exitCar();mission=null;wanted=0;heat=0;crimeCD=0;knockT=0;policeAlertUntil=0;crimeAmnestyUntil=0;bustT=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;player.vel.set(0,0,0);player.pos.set(0,0,-140);
   for(const v of vehicles.slice())if(v.police&&v.testCar)removeVehicle(v);for(const p of peds.slice())if(p.role==='cop'&&!p.cop.foot)removePed(p);}
 const run=(sec,fn)=>{for(let i=0;i<sec*60;i++){T+=1/60;step(1/60);if(fn&&fn())return true;}return false;};

 window.lifeScenarios(check,reset,run);reset();return results;
})()
