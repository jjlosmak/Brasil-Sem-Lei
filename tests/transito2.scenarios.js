(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 check('Sirene só toca quando o jogador está procurado (polícia perseguindo outro carro ao fundo fica sem som)',()=>{
   if(!AC)initAudio();if(!AC)throw Error('sem áudio no teste');
   setMap('porto');if(player.car)exitCar();player.pos.set(28,0.15,-28);started=true;paused=false;
   const cop=spawnVehicle({x:player.pos.x+25,z:player.pos.z,heading:0,mode:'chase',type:'police'});
   const g=sirGain.gain,orig=g.setTargetAtTime;let last=null;g.setTargetAtTime=function(v){last=v;return orig.apply(this,arguments);};
   const w0=wanted;
   try{wanted=0;updateAudio();if(!(last===0))throw Error('sirene soou sem estrela: '+last);
     wanted=2;updateAudio();if(!(last>0))throw Error('sirene devia tocar com procurado, veio '+last);
     wanted=0;SOM.sireneAmbiente=true;updateAudio();if(!(last>0))throw Error('chave sireneAmbiente não religa a sirene');
     return true;}finally{g.setTargetAtTime=orig;SOM.sireneAmbiente=false;wanted=w0;removeVehicle(cop);}});
 check('Saída de impasse: carro parado dentro do cruzamento engatinha para fora quando cabe',()=>{
   setMap('porto');const n=NODES[Math.floor(NODES.length/2)];player.pos.set(n.x+60,0.15,n.z+60);
   const v=spawnVehicle({x:n.x-LANE,z:n.z+2,heading:Math.PI,mode:'civ',type:'sedan',A:0,B:0,wp:[{x:n.x-LANE,z:n.z-60}]});
   try{v.speed=0;let pico=0;
     // alvo 0 (parado) e dentro do nó, há mais de 4 s parado: o wrapper deve pedir velocidade de engatinhar
     for(let i=0;i<60;i++){v.tStill=TR2.creepAfter+1;driveTraffic(v,0,0,1/30);pico=Math.max(pico,Math.abs(v.speed));}
     if(!(pico>0.5))throw Error('não engatinhou, pico de velocidade '+pico.toFixed(2));
     // fora do cruzamento (e sem tempo parado) continua obedecendo o alvo 0
     v.tStill=0;v.speed=0;v.pos.set(n.x-LANE,v.pos.y,n.z+30);let pico2=0;for(let i=0;i<60;i++){driveTraffic(v,0,0,1/30);pico2=Math.max(pico2,Math.abs(v.speed));}
     if(pico2>0.4)throw Error('engatinhou fora do cruzamento: '+pico2.toFixed(2));
     return true;}finally{removeVehicle(v);}});
 check('Polícia roda como carro comum: não vira perseguição de "furto" simulado e as luzes só piscam em perseguição real',()=>{
   setMap('porto');wanted=0;mission=null;if(player.car)exitCar();player.pos.set(28,0.15,-28);
   const a=spawnOnRoad('civ','sedan',40),b=spawnOnRoad('civ','sedan',40),cop=spawnOnRoad('civ','police',40);if(!a||!b||!cop)throw Error('sem lugar para criar carros no teste');
   try{for(let i=0;i<6;i++){evT=0;updateCrimeEvents(1);}
     if(ev)throw Error('evento de furto simulado começou');if(cop.mode==='chase')throw Error('viatura entrou em perseguição sem o jogador ser procurado');
     if(vehicles.some(v=>v.fleeing&&!v.police))throw Error('carro comum virou fugitivo');
     updateVehicles(0.016);if(MAT_RED.emissiveIntensity>0.11||MAT_BLUE.emissiveIntensity>0.11)throw Error('luzes piscando em ronda');
     wanted=2;cop.mode='chase';let max=0;for(let i=0;i<10;i++){T+=0.1;updateVehicles(0.016);max=Math.max(max,MAT_RED.emissiveIntensity,MAT_BLUE.emissiveIntensity);}
     if(max<1)throw Error('luzes não piscam em perseguição real: '+max);
     return true;}finally{wanted=0;[a,b,cop].forEach(v=>v&&removeVehicle(v));}});
 check('Veículo preso mais de 5 s refaz o desvio, dá ré, recomeça a rota e volta a andar',()=>{
   setMap('porto');if(player.car)exitCar();player.pos.set(28,0.15,-28);
   const v=spawnOnRoad('civ','van',40);if(!v)throw Error('sem lugar para criar o caminhão');const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
   TL.t=Math.abs(fx)>Math.abs(fz)?12:1;// sinal aberto para ele: a espera não é de semáforo
   const L=vLen(v),blocker=spawnVehicle({x:v.pos.x+fx*(L/2+3.4),z:v.pos.z+fz*(L/2+3.4),heading:v.heading,mode:'parked',type:'sedan'});
   const p0={x:v.pos.x,z:v.pos.z},s0=TR2.stats.replan||0,r0=TR2.stats.restart||0;let back=0,stage=0;
   try{for(let i=0;i<30*20;i++){driveTraffic(v,0,0,1/30);back=Math.max(back,-((v.pos.x-p0.x)*fx+(v.pos.z-p0.z)*fz));stage=Math.max(stage,v.recStage||0);if(i===30*4.5&&(v.recStage||0)!==0)throw Error('agiu antes dos 5 s: estágio '+v.recStage);}
     if(!((TR2.stats.replan||0)>s0))throw Error('não refez o desvio aos 5 s');
     if(back<0.6)throw Error('não deu ré (recuou '+back.toFixed(2)+' m)');
     if(!((TR2.stats.restart||0)>r0))throw Error('não recomeçou a rota aos 11 s');
     if(stage<3)throw Error('estágio máximo '+stage);
     return true;}finally{removeVehicle(v);removeVehicle(blocker);}});
 check('Zona sem parada: carro espera ANTES da zona se não cabe atravessar, e atravessa quando a pista está livre',()=>{
   setMap('porto');if(player.car)exitCar();player.pos.set(28,0.15,-28);
   const mkTest=(withBlocker)=>{const v=spawnOnRoad('civ','sedan',40);if(!v)throw Error('sem lugar');const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);TL.t=Math.abs(fx)>Math.abs(fz)?12:1;
     vehicles.slice().forEach(o=>{if(o!==v&&o!==player.car&&Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z)<90)removeVehicle(o);});// isola o trecho: sem trânsito aleatório à frente
     const zx=v.pos.x+fx*30,zz=v.pos.z+fz*30;registrarZonaSemParada({x:zx,z:zz,dx:fx,dz:fz,half:9,wid:3.2,label:'teste'});
     const b=withBlocker?spawnVehicle({x:zx+fx*14,z:zz+fz*14,heading:v.heading,mode:'parked',type:'sedan'}):null;
     let front=-99;try{for(let i=0;i<30*10;i++){driveTraffic(v,10,0,1/30);const u=(v.pos.x-zx)*fx+(v.pos.z-zz)*fz;front=u+vLen(v)/2;}}finally{removeVehicle(v);if(b)removeVehicle(b);TR2.extra.pop();TR2.zKey='';}
     return front;};
   const bloqueado=mkTest(true);if(bloqueado>-9+0.3)throw Error('entrou na zona com a pista bloqueada à frente (frente em '+bloqueado.toFixed(1)+')');
   const livre=mkTest(false);if(!(livre>9))throw Error('não atravessou a zona com a pista livre (frente em '+livre.toFixed(1)+')');
   return true;});
 return results;
})()
