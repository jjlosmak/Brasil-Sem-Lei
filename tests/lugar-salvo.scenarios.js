(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 const assert=(c,m)=>{if(!c)throw Error(m);};
 const criados=[],carroAntes=myCar;
 function reset(m){paused=false;uiMode=null;if(player.car)exitCar();if(player.boat)leaveBoat();if(indoor)leaveInteriorNow();mission=null;story=42;wanted=0;heat=0;player.down=0;crimeAmnestyUntil=T+1e6;setMap(m);respawnHome();money=500;}
 const carro=(type,dx,h)=>{const v=spawnVehicle({x:player.pos.x+dx,z:player.pos.z,heading:h,mode:'parked',type,fixed:true});criados.push(v);return v;};
 // O mesmo caminho de "Continuar": lê o save, volta para casa e só então vai ao lugar guardado.
 const continua=mexe=>{assert(saveGame(true),'não salvou');const d=readSave();if(player.car)exitCar();if(player.boat)leaveBoat();for(const v of criados.splice(0))if(vehicles.includes(v)&&v!==player.car)removeVehicle(v);
   if(mexe)mexe(d);mission=null;wanted=0;applySave(d);respawnHome();const ok=voltarAoLugar(d.lugar);if(player.car)criados.push(player.car);return ok;};
 const perto=(p,m,q=player.pos)=>Math.hypot(p.x-q.x,p.z-q.z)<=m;
 check('Continuar a pé devolve lugar, vida e polícia, nas três cidades',()=>{for(const m of['porto','vila','sertao']){reset(m);player.pos.x+=9;player.hp=42;wanted=2;const p=player.pos.clone();assert(continua(),m+': foi para casa');
   assert(perto(p,2)&&player.hp===42&&wanted===2&&!player.car,m+': '+[player.pos.x,player.pos.z,player.hp,wanted]);}return true;});
 check('Continuar dirigindo devolve o mesmo carro, e entrar nele não vira crime',()=>{for(const [m,t] of [['porto','police'],['vila','moto'],['sertao','sedan']]){reset(m);crimeAmnestyUntil=0;const v=carro(t,4,.7);v.mode='parked';v.police=t==='police';player.car=v;v.mode='player';player.group.visible=false;v.hp=37;const p=v.pos.clone();
   assert(continua(),m+': foi para casa');const c=player.car;assert(c&&c!==v&&c.type===t&&c.hp===37&&Math.abs(c.heading-.7)<.02&&perto(p,6),m+': carro errado');assert(wanted===0,m+': virou crime');assert(c.police===(t==='police'),m+': viatura');}return true;});
 check('O carro próprio parado continua onde ficou, com o estado dele',()=>{reset('vila');if(myCar&&vehicles.includes(myCar))removeVehicle(myCar);myCar=null;myCarSpec={type:'ev',color:0x3366ff,up:{engine:0,tires:0,armor:0,nitro:0,neon:null,spoiler:false}};spawnMyCar(false);
   myCar.pos.set(player.pos.x-14,0,VZ+24.4);myCar.heading=-Math.PI/2;myCar.hp=61;myCar.bat=20;const p=myCar.pos.clone(),antes=myCar;assert(saveGame(true),'não salvou');const d=readSave();removeVehicle(antes);myCar=null;applySave(d);respawnHome();voltarAoLugar(d.lugar);
   const ok=myCar&&myCar!==antes&&perto(p,6,myCar.pos)&&myCar.hp===61&&myCar.bat===20;criados.push(myCar);myCar=null;myCarSpec=null;return ok;});
 check('Dentro de casa continua dentro, e a saída leva à mesma porta; em missão, continua na porta',()=>{reset('vila');const entra=()=>{indoor='marta_house';indoorReturn={x:17,z:VZ+25.5,face:0};const R=INTERIORS.marta_house;R.g.visible=true;player.pos.set(R.spawn.x,.15,R.spawn.z);};
   entra();assert(continua()&&indoor==='marta_house'&&perto(indoorReturn,2,{x:17,z:VZ+25.5})&&player.pos.x>2500,'não ficou dentro');
   entra();mission={def:{name:'teste'},kind:'story',data:{}};assert(continua()&&!indoor&&perto(player.pos,3,{x:17,z:VZ+25.5}),'missão: '+indoor);return true;});
 check('Passageiro continua a pé ali perto; quem salvou no mar volta para casa',()=>{reset('vila');const v=carro('sedan',6,0);v.rideCar=v.autopilot=true;v.mode='route';player.car=v;const p=v.pos.clone();assert(continua()&&!player.car&&perto(p,5),'passageiro');
   reset('porto');installSea();const b=spawnBoat('canoa',215,MARINA.z,0);player.pos.set(b.pos.x,.15,b.pos.z);player.boat=b;const h=spawnPoint();const foi=continua();scene.remove(b.mesh);boats.splice(boats.indexOf(b),1);assert(!foi&&perto(h,1)&&!player.boat,'barco');return true;});
 check('Quem salvou no píer da marina continua no píer',()=>{reset('porto');installSea();player.pos.set(MARINA.fingers[1],.15,MARINA.z+6);const p=player.pos.clone();return continua()&&perto(p,1.2);});
 check('O lugar pendente é usado uma vez só, no quadro seguinte ao continuar',()=>{reset('vila');const h=spawnPoint();lugarPendente={x:h.x+9,z:h.z,h:0,hp:50,wanted:0};assert(lugarAtual().hp===50,'salvar antes perderia o lugar');atualizarSomente(['lugar-salvo'],1/60);const foi=perto({x:h.x+9,z:h.z},2)&&player.hp===50;respawnHome();atualizarSomente(['lugar-salvo'],1/60);return foi&&perto(h,.1);});
 check('Salvamento antigo, estragado ou com o lugar ocupado não prende o Lucas',()=>{const h0=()=>spawnPoint();
   for(const estraga of[d=>{delete d.lugar;},d=>{d.lugar='x';},d=>{d.lugar.x=null;},d=>{d.lugar.x=9999;},d=>{d.lugar.z=0;}]){reset('vila');player.pos.x+=12;assert(!continua(estraga)&&perto(h0(),1)&&player.hp===100,'não voltou para casa: '+estraga);}
   for(const estraga of[d=>{d.lugar.carro={x:1};},d=>{d.lugar.carro={x:d.lugar.x,z:d.lugar.z,h:0,type:'constructor'};},d=>{d.lugar.dentro={id:'nada'};}]){reset('vila');assert(continua(estraga)&&!player.car&&!indoor,'estragou: '+estraga);}
   reset('vila');player.pos.x+=12;const p=player.pos.clone(),c={minX:p.x-2,maxX:p.x+2,minZ:p.z-2,maxZ:p.z+2};colliders.push(c);try{assert(continua()&&perto(p,8)&&!circleAABB(player.pos.x,player.pos.z,.35,c),'ficou na parede');}finally{colliders.splice(colliders.indexOf(c),1);}return true;});
 if(player.car)exitCar();if(indoor)leaveInteriorNow();for(const v of criados)if(v&&vehicles.includes(v)&&v!==carroAntes)removeVehicle(v);myCar=carroAntes&&vehicles.includes(carroAntes)?carroAntes:null;reset('porto');crimeAmnestyUntil=0;
 return results;
})()
