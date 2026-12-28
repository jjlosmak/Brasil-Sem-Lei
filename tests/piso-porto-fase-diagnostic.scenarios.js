(() => {
  const results=[];
  const check=(name,fn)=>{
    try{fn();results.push({name,ok:true});}
    catch(e){results.push({name,ok:false,error:e.stack});}
  };
  const assert=(value,msg)=>{if(!value)throw Error(msg);};

  check('Altura do chão coincide com os triângulos da rua de terra e do retorno',()=>{
    scene.updateMatrixWorld(true);
    const groundMaterial=materialComTraçado(M(0xe6d1b6,'terra2'),'PORTO_SUPERFICIE');
    const meshes=portoGroup.children.filter(m=>m.isMesh&&(m.userData.materialDeOrigem||m.material)===groundMaterial);
    const road=RUAS.porto.find(r=>r.end&&r.kind==='terra');
    const ray=new THREE.Raycaster();
    for(const i of [5,9,13,road.points.length-1]){
      const {p,tx,tz}=ruaFrame(road,i);
      for(const offset of [-2.2,0,2.2]){
        const x=p.x-tz*offset,z=p.z+tx*offset;
        ray.set(new THREE.Vector3(x,4,z),new THREE.Vector3(0,-1,0));
        const hit=ray.intersectObjects(meshes)[0];
        assert(hit&&Math.abs(TERR.base(x,z)-hit.point.y)<.004,'altura diverge em '+x+','+z);
      }
    }
  });

  check('Andar para fora do meio-fio assenta Lucas sem uma queda visível',()=>{
    const oldPos=player.pos.clone(),oldVel=player.vel.clone(),oldGround=player.onGround,oldMode=uiMode,oldMap=curMap;
    try{
      setMap('porto');uiMode=null;
      player.pos.set(1,.15,-28);player.vel.set(0,0,0);player.onGround=true;
      updatePlayer(1/60);
      assert(Math.abs(player.pos.y-groundY(player.pos.x,player.pos.z))<.002&&player.onGround,'Lucas ficou suspenso acima do asfalto');
    }finally{
      player.pos.copy(oldPos);player.vel.copy(oldVel);player.onGround=oldGround;uiMode=oldMode;setMap(oldMap);
    }
  });

  check('Táxi faz a curva dentro da pista',()=>{
    const a=malhaNode(-84,-28),b=malhaNode(-84,28),c=malhaNode(-140,28);
    const path=pontosDeCurva(a,b,c,LANE);
    assert(path.length===2,'curva sem pontos de orientação');
    assert(path.every(p=>isRoad(p.x,p.z)),'ponto da curva sobre a calçada');
    const others=vehicles.slice().map(v=>[v,v.pos.z]);
    for(const [v,z] of others)v.pos.z=z+1400;
    const oldPos=player.pos.clone();
    player.pos.set(135,0,135);
    const car=spawnVehicle({x:-86.2,z:18,heading:Math.PI,mode:'civ',type:'taxi',fixed:true,A:b,B:c,
      wp:path.concat(segPt(b,c,LANE,false),segPt(b,c,LANE,true))});
    try{
      car.speed=5;
      for(let i=0;i<120&&car.wp.length>1;i++){
        aiCiv(car,1/60);resolveCar(car);
        assert(isRoad(car.pos.x,car.pos.z),'táxi avançou na calçada');
      }
      assert(car.wp.length<=2&&car.pos.x<-86.5,'táxi não completou a curva');
    }finally{removeVehicle(car);player.pos.copy(oldPos);for(const [v,z] of others)v.pos.z=z;}
  });

  // Subcasos diagnósticos: mesmas condições iniciais para os dois builds.
  for(const phase of [1,12]){
    const initial=TL.t,others=vehicles.slice().map(v=>[v,v.pos.z]);
    for(const [v,z] of others)v.pos.z=z+1400;
    const playerPos=player.pos.clone();player.pos.set(135,0,135);TL.t=phase;
    check('Fila estacionada: fase NS '+lightState('NS'),()=>{
      const a=malhaNode(-84,-84),b=malhaNode(-84,-28);
      const stopped=spawnVehicle({x:-86.2,z:-53,heading:Math.PI,mode:'parked',type:'sedan',fixed:true});
      const car=spawnVehicle({x:-86.2,z:-58.5,heading:Math.PI,mode:'civ',type:'taxi',fixed:true,A:a,B:b,wp:[segPt(a,b,LANE,true)]});
      try{
        for(let i=0;i<900;i++){
          T+=1/30;aiCiv(car,1/30);
          assert(isRoad(car.pos.x,car.pos.z)&&!car.ghost,'carro tentou passar por cima do trânsito');
          assert(car.speed>=-.001,'carro deu ré na fila, frame '+i+', fase '+lightState('NS'));
          assert(Math.hypot(car.pos.x-stopped.pos.x,car.pos.z-stopped.pos.z)>4,'carro invadiu o espaço do veículo da frente');
        }
      }finally{removeVehicle(stopped);removeVehicle(car);}
    });
    TL.t=initial;player.pos.copy(playerPos);for(const [v,z] of others)v.pos.z=z;
  }
  return results;
})()
