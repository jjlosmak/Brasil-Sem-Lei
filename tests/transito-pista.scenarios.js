(() => {
  const results=[];
  const check=(name,fn)=>{
    try{fn();results.push({name,ok:true});}
    catch(e){results.push({name,ok:false,error:e.stack});}
  };
  const assert=(condition,message)=>{if(!condition)throw Error(message);};

  check('O carro do Lucas mantém a direção ao soltar o volante',()=>{
    const original=player.car,wasWet=wet;
    const v=spawnVehicle({x:0,z:-28,heading:-Math.PI/2,type:'pickup',mode:'player',fixed:true});
    try{
      player.car=v;wet=.65;v.speed=14;
      for(const steering of [-1,1]){
        for(let i=0;i<8;i++)driveCar(v,1,steering,false,1/60);
        const heading=v.heading;
        for(let i=0;i<30;i++)driveCar(v,1,0,false,1/60);
        assert(v.heading===heading&&v.turnRate===0,'volante continuou virando depois de soltar a tecla');
      }
    }finally{player.car=original;wet=wasWet;removeVehicle(v);}
  });

  check('A moto NPC freia antes do passeio e o jogador pode dirigir por lá',()=>{
    const original=player.car;
    const v=spawnVehicle({x:84,z:-47,heading:-Math.PI/2,type:'moto',mode:'civ',fixed:true});
    try{
      v.speed=9;
      for(let i=0;i<90;i++)driveCar(v,1,0,false,1/60);
      assert(v.pos.x<92&&trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)===0,'moto saiu da rua');
      player.car=v;
      for(let i=0;i<80;i++)driveCar(v,1,0,false,1/60);
      assert(v.pos.x>92,'limite também bloqueou o jogador');
    }finally{player.car=original;removeVehicle(v);}
  });

  check('Dois carros em vias diferentes não ocupam o cruzamento ao mesmo tempo',()=>{
    const n=malhaNode(28,28),s=malhaNode(28,-28),w=malhaNode(-28,28);
    const a=spawnVehicle({x:25.8,z:12,heading:Math.PI,type:'taxi',mode:'civ',fixed:true,A:s,B:n});
    const b=spawnVehicle({x:12,z:30.2,heading:-Math.PI/2,type:'popular',mode:'civ',fixed:true,A:w,B:n});
    try{
      assert(!giveWayAtGrid(a)&&giveWayAtGrid(b),'os dois carros receberam passagem');
      a.pos.z=55;
      assert(!giveWayAtGrid(b),'cruzamento não liberou após a saída');
    }finally{removeVehicle(a);removeVehicle(b);}
  });

  check('Carro NPC freia em vez de aprofundar contato com outro carro',()=>{
    const a=spawnVehicle({x:28,z:52,heading:0,type:'popular',mode:'civ',fixed:true});
    const b=spawnVehicle({x:28,z:46,heading:0,type:'taxi',mode:'parked',fixed:true});
    try{
      a.speed=12;
      for(let i=0;i<90;i++)driveCar(a,1,0,false,1/60);
      assert(a.pos.z>b.pos.z&&trafficOverlap(a,a.pos.x,a.pos.z,a.heading,b)<.02,'carro entrou na carroceria da frente');
      assert(a.speed===0,'carro ainda tenta atravessar o bloqueio');
    }finally{removeVehicle(a);removeVehicle(b);}
  });

  check('Cruzamento espera a saída desocupar e volta a liberar a passagem',()=>{
    const n=malhaNode(28,28),s=malhaNode(28,-28);
    const v=spawnVehicle({x:25.8,z:12,heading:Math.PI,type:'taxi',mode:'civ',fixed:true,A:s,B:n});
    const blockers=NODES[n].n.filter(i=>i!==s).map(i=>{
      const p=segPt(n,i,LANE,false);
      return spawnVehicle({...p,type:'sedan',mode:'parked',fixed:true});
    });
    try{
      assert(blockers.length>0&&giveWayAtGrid(v),'carro entrou com todas as saídas ocupadas');
      removeVehicle(blockers[0]);
      assert(!giveWayAtGrid(v),'cruzamento ficou travado após uma saída abrir');
    }finally{
      removeVehicle(v);
      for(const o of blockers)removeVehicle(o);
      cruzamentosOcupados.delete(NODES[n]);
    }
  });
  return results;
})()
