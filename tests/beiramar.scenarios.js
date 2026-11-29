(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;setWeather(0);Wc.rain=0;if(player.car)exitCar();mission=null;story=42;wanted=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);tod=11;
   vehicles.slice().forEach(v=>{if(v!==player.car&&avIn(v.pos.x,v.pos.z))removeVehicle(v);});}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 check('Beira-Mar: pista no nível da rua fora das travessias, canteiro e calçadas 15 cm acima, retornos abertos',()=>{
   const road=[groundY(133.75,194),groundY(146.25,300),groundY(140,151)],side=[groundY(140,200),groundY(126,200),groundY(160,200)],gap=groundY(140,AVB.RET[0]);
   if(road.some(y=>Math.abs(y)>0.01))throw Error('pista '+road);if(side.some(y=>Math.abs(y-0.15)>0.01))throw Error('canteiro/calçada '+side);return Math.abs(gap)<0.01;});
 check('Beira-Mar: carro desce, faz o retorno pelo canteiro e volta, sem usar o corredor de ônibus',()=>{reset();
   for(const ret of AVB.RET){const G=malhaNode(140,140),v=spawnVehicle({x:140-LANE,z:128,heading:Math.PI,mode:'civ',type:'sedan',fixed:true,A:malhaNode(140,84),B:G,wp:[]});avStartTrip(v,ret);
     let far=0,bus=null,canteiro=null,ex=null;for(let f=0;f<30*120&&!ex;f++){T+=1/30;step(1/30);far=Math.max(far,v.pos.z);
       if(v.pos.z>168&&v.pos.z<AVB.ZE-2){if(Math.abs(v.pos.x-130.25)<1.0||Math.abs(v.pos.x-149.75)<1.0)bus=v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1);if(v.pos.x>139.2&&v.pos.x<140.8&&!avGap(v.pos.z))canteiro=v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1);}
       if(!v.hill&&far>ret-14)ex={x:v.pos.x,z:v.pos.z};}
     const info='ret '+ret+' far '+far.toFixed(1)+' ex '+(ex&&ex.x.toFixed(1)+','+ex.z.toFixed(1))+' at '+v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1);removeVehicle(v);
     if(!ex||far<ret-10||ex.z>150)throw Error('não voltou '+info);if(bus)throw Error('usou o corredor de ônibus '+bus);if(canteiro)throw Error('passou por cima do canteiro '+canteiro);}
   return true;});
 check('Beira-Mar: IA da cidade escolhe descer a avenida sozinha',()=>{reset();vehicles.slice().forEach(o=>{if(o!==player.car&&Math.hypot(o.pos.x-140,o.pos.z-135)<45)removeVehicle(o);});const p0=AVB.prob;AVB.prob=1;const G=malhaNode(140,140);
   const v=spawnVehicle({x:140-LANE,z:112,heading:Math.PI,mode:'civ',type:'sedan',fixed:true,A:malhaNode(140,84),B:G,wp:[{x:140-LANE,z:128}]});
   const ok=run(45,()=>!!v.hill&&v.hill.av&&v.pos.z>165);AVB.prob=p0;removeVehicle(v);return ok;});
 check('Beira-Mar: a pé entra pela esquina, os prédios e o mar seguram o Lucas',()=>{reset();vehicles.slice().forEach(o=>{if(o!==player.car&&Math.hypot(o.pos.x-127,o.pos.z-150)<45)removeVehicle(o);});player.pos.set(126.5,0,146);player.group.rotation.y=Math.PI;camYaw=Math.PI;keys.KeyW=true;run(3);keys.KeyW=false;if(player.pos.z<158)throw Error('não entrou '+player.pos.z);
   reset();player.pos.set(127,0.15,220);player.group.rotation.y=-Math.PI/2;camYaw=-Math.PI/2;keys.KeyA=true;run(1.5);keys.KeyA=false;if(player.pos.x<AVB.XB)throw Error('entrou no prédio '+player.pos.x);
   reset();player.pos.set(166,0.15,220);player.group.rotation.y=-Math.PI/2;camYaw=-Math.PI/2;keys.KeyD=true;run(1.5);keys.KeyD=false;return player.pos.x<=168.81;});
 check('GPS até a Beira-Mar e de volta segue a avenida',()=>{const to={x:146,z:300},pts=routePoints({x:0,z:-140},to);const av=pts.filter(p=>p.z>152);
   if(av.length<10)throw Error('rota não desce a avenida '+av.length);if(av.some(p=>p.x<AVB.SB||p.x>AVB.NE))throw Error('rota fora da pista');
   const back=routePoints(to,{x:0,z:-140});return back.filter(p=>p.z>152).length>=10&&Math.hypot(back[back.length-1].x,back[back.length-1].z+140)<1;});
 check('Mapa mostra a avenida na orla',()=>MAPC.porto.c.height>=Math.round((AVB.ZE-MAPC.porto.z0)*1.5));
 reset();
 return results;
})()
