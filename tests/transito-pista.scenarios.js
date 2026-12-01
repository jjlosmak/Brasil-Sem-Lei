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
        const heading=direçãoTraçada(curMap,v.pos.x,v.pos.z,v.heading);
        for(let i=0;i<30;i++)driveCar(v,1,0,false,1/60);
        const diff=wrapAng(direçãoTraçada(curMap,v.pos.x,v.pos.z,v.heading)-heading);
        assert(Math.abs(diff)<1e-9&&v.turnRate===0,'rumo mudou '+(diff*180/Math.PI).toFixed(2)+'° ao soltar a direção');
      }
    }finally{player.car=original;wet=wasWet;removeVehicle(v);}
  });

  check('Porto Dourado: acelerar sem esterçar mantém uma trajetória reta no espaço visível',()=>{
    const original=player.car;
    const v=spawnVehicle({x:28,z:16,heading:0,type:'fusca',mode:'player',fixed:true});
    try{
      player.car=v;
      for(const [x,z,heading,throttle=1] of [[28,16,0],[28,-48,Math.PI],[-61,84,-Math.PI/2],[-355,400,0],[28,-48,0,-1]]){
        v.pos.set(x,0,z);v.heading=heading;v.speed=12*throttle;
        const start=portoTraçado(x,z),yaw=direçãoTraçada('porto',x,z,heading);
        for(let i=0;i<300;i++){
          driveCar(v,throttle,0,false,1/60);
          const current=portoTraçado(v.pos.x,v.pos.z);
          const lateral=Math.abs((current.x-start.x)*Math.cos(yaw)-(current.z-start.z)*Math.sin(yaw));
          assert(lateral<1e-8,'deslocamento lateral de '+lateral.toExponential(3)+' m em '+x+', '+z);
        }
        const end=portoTraçado(v.pos.x,v.pos.z),finalYaw=direçãoTraçada('porto',v.pos.x,v.pos.z,v.heading);
        const dx=end.x-start.x,dz=end.z-start.z;
        assert(-(dx*Math.sin(yaw)+dz*Math.cos(yaw))*throttle>15,'carro não se moveu na direção comandada');
        assert(Math.abs(wrapAng(finalYaw-yaw))<1e-9,'rumo visual mudou durante a reta');
      }
    }finally{player.car=original;removeVehicle(v);}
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

  check('Carro consegue se afastar ao ficar encostado de lado a um ônibus',()=>{
    const car=spawnVehicle({x:26.2,z:-111.8,heading:Math.PI,type:'utility',mode:'civ',fixed:true});
    const bus=spawnVehicle({x:23.4,z:-113.9,heading:-2.96,type:'bus',mode:'parked',fixed:true});
    try{
      assert(trafficOverlap(car,car.pos.x,car.pos.z,car.heading,bus)>.1,'cenário sem contato');
      assert(trafficCanMove(car,car.pos.x,car.pos.z+.02,car.heading),'carro não conseguiu se afastar');
    }finally{removeVehicle(car);removeVehicle(bus);}
  });

  check('A saída da Travessa do Mercado libera a fila da Linha 230',()=>{
    const road=RUAS.porto.find(r=>r.name==='Travessa do Mercado');
    const loop=ruaGraphPath(RUAS_GRAFOS.porto,road.to,road.from,road);
    const path=ruaTrafficLoop([{road,dir:1},...loop.path]);
    const i=path.findIndex(p=>p.x>127&&Math.abs(p.z+51)<1);
    const a=path[i],b=path[i+1],time=T;
    const nearby=[...vehicles,...peds,player].filter(o=>Math.hypot(o.pos.x-136,o.pos.z+51)<26);
    for(const o of nearby)o.pos.x+=1800;
    const car=spawnVehicle({...a,heading:Math.atan2(a.x-b.x,a.z-b.z),type:'popular',mode:'route',fixed:true});
    const oncoming=spawnVehicle({x:142.2,z:-51,heading:0,type:'police',mode:'parked',fixed:true});
    car.ruaLocal=true;car.route=path;car.ri=i+1;car.routeSpeed=7.6;
    try{
      for(let f=0;f<30*20&&car.pos.z<-44;f++){
        T+=1/30;aiRoute(car,1/30);
        assert(trafficOffRoad(car,car.pos.x,car.pos.z,car.heading)===0,'carro saiu da pista na conversão');
        assert(trafficOverlap(car,car.pos.x,car.pos.z,car.heading,oncoming)<.02,'invadiu a faixa do sentido contrário');
      }
      assert(car.pos.z>=-44&&Math.abs(car.pos.x-137.8)<.8,'a curva permaneceu bloqueada com a faixa de saída livre');
    }finally{
      T=time;
      removeVehicle(car);removeVehicle(oncoming);
      for(const o of nearby)o.pos.x-=1800;
    }
  });

  check('O desvio de um carro parado usa a faixa ao lado e fica antes do cruzamento',()=>{
    const a=malhaNode(-84,-84),b=malhaNode(-84,-28);
    const moved=vehicles.filter(v=>Math.hypot(v.pos.x+84,v.pos.z+65)<30).map(v=>[v,v.pos.z]);
    for(const [v,z] of moved)v.pos.z=z+1800;
    const car=spawnVehicle({x:-86.2,z:-75,heading:Math.PI,type:'popular',mode:'civ',fixed:true,A:a,B:b});
    const obstacle=spawnVehicle({x:-86.2,z:-68,heading:Math.PI,type:'sedan',mode:'parked',fixed:true});
    try{
      const path=planejarDesvio(car);
      assert(path?.length===3&&path.every(p=>isRoad(p.x,p.z)&&p.z<-36),'desvio fora da faixa ou dentro do cruzamento');
      obstacle.pos.z=-42;
      car.pos.z=-50;
      assert(!planejarDesvio(car),'o desvio continuou disponível junto à faixa de pedestres');
    }finally{
      removeVehicle(car);removeVehicle(obstacle);
      for(const [v,z] of moved)v.pos.z=z;
    }
  });
  return results;
})()
