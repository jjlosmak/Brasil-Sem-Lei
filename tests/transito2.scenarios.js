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
 return results;
})()
