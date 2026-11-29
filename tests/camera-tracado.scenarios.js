(() => {
  const results=[];
  const check=(name,fn)=>{
    try{fn();results.push({name,ok:true});}
    catch(e){results.push({name,ok:false,error:e.stack});}
  };
  const assert=(value,msg)=>{if(!value)throw Error(msg);};
  const previousMap=curMap;
  setMap('porto');

  check('Câmera de Porto Dourado mantém o horizonte nivelado e o alvo no centro',()=>{
    const right=new THREE.Vector3(),oldPlayer=player.pos.clone();
    for(const [x,z] of [[-120,-145],[-30,71],[132,208]]){
      for(const heading of [0,0.7,1.7,3.1]){
        const target=new THREE.Vector3(x+Math.sin(heading)*8,1.6,z+Math.cos(heading)*8);
        player.pos.set(x,1,z);
        camera.position.set(x,4,z);olharCidade(target);
        const view=atualizarCameraTraçada();
        assert(Math.abs(right.setFromMatrixColumn(view.matrixWorld,0).y)<1e-7,'horizonte inclinado');
        const p=projetarEntidade(target.clone(),player.group);
        assert(Math.abs(p.x)<1e-5&&Math.abs(p.y)<1e-5,'alvo saiu do centro');
      }
    }
    player.pos.copy(oldPlayer);
  });

  check('Rosto animado criado durante o jogo aparece com a cabeça na tomada',()=>{
    const x=134,z=231;
    const npc=spawnPed(x,z);npc.group.position.set(x,groundY(x,z),z);
    npc.group.rotation.y=0.52;ensureFace(npc);
    const oldPlayer=player.pos.clone();player.pos.set(x-2,0,z-4);
    try{
      const head=npc.head,features=[head,...npc.faceRig.eyes.map(e=>e.pup),npc.faceRig.mc];
      const drew=new Set();
      for(const m of features){
        m.castShadow=false;m.onBeforeRender=(_r,_s,_c,_g,mat)=>{if(mat.defines?.PORTO_RIGIDO)drew.add(m);};
      }
      npc.group.updateMatrixWorld(true);
      const look=head.getWorldPosition(new THREE.Vector3());
      camera.position.set(look.x-2,look.y+.25,look.z-3.5);olharCidade(look);
      const base=THREE.Frustum.prototype.setFromProjectionMatrix;
      renderizarMundo(atualizarCameraTraçada());
      assert(features.every(f=>drew.has(f)),'alguma parte do rosto sumiu');
      assert(head.geometry.boundingSphere.radius<1,'a malha recebeu uma margem de visibilidade global');
      assert(THREE.Frustum.prototype.setFromProjectionMatrix===base,'visibilidade personalizada vazou do render');
    }finally{player.pos.copy(oldPlayer);removePed(npc);}
  });

  check('Câmera do motorista fica nivelada e o carro cria seu motorista uma vez',()=>{
    const oldLook=applyLook,oldMode=uiMode,oldCarCam=carCamInt;
    const v=spawnVehicle({x:132,z:214,heading:Math.PI,mode:'route',type:'popular',fixed:true});
    try{
      player.pos.set(132,0,210);v.mesh.visible=true;
      let rebuilt=0;
      applyLook=function(p,...args){if(p===v.occupant)rebuilt++;return oldLook(p,...args);};
      updateOccupants(1/60);
      assert(v.occupant&&v.occupant.group.visible&&rebuilt===0,'motorista reconstruído ao aparecer');
      const model=v.occupant.body;updateOccupants(1/60);
      assert(v.occupant.body===model&&rebuilt===0,'motorista reinicializado no quadro seguinte');
      uiMode=null;enterCar(v);carCamInt=true;camYaw=v.heading;camPitch=.12;
      for(let i=0;i<5;i++){
        v.mesh.rotation.x=(i-2)*.03;
        v.mesh.rotation.z=(i-2)*.035;
        updateCamera(1/60);
        const view=atualizarCameraTraçada();
        assert(Math.abs(new THREE.Vector3().setFromMatrixColumn(view.matrixWorld,0).y)<1e-7,'câmera interna inclinou');
      }
    }finally{
      applyLook=oldLook;if(player.car===v)exitCar();
      carCamInt=oldCarCam;uiMode=oldMode;removeVehicle(v);
    }
  });

  check('Lucas mantém as proporções e a perspectiva do modelo em Porto Dourado',()=>{
    const oldPlayer=player.pos.clone();
    try{
      player.pos.set(-95,0,-54);player.group.updateWorldMatrix(true,true);
      const center=player.head.getWorldPosition(new THREE.Vector3());
      camera.position.copy(center).add(new THREE.Vector3(-2,1,-3));olharCidade(center);
      atualizarCameraTraçada();
      const corners=[new THREE.Vector3(-.25,.25,-.25),new THREE.Vector3(.25,-.25,-.25)];
      for(const corner of corners){
        const world=player.head.localToWorld(corner);
        const original=world.clone().project(camera);
        const visual=projetarEntidade(world.clone(),player.group);
        assert(original.distanceTo(visual)<1e-6,'a projeção alterou o tamanho do rosto');
      }
    }finally{player.pos.copy(oldPlayer);}
  });

  setMap(previousMap);
  return results;
})()
