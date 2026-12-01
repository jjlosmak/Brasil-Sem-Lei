(() => {
  const results=[];
  const check=(name,fn)=>{
    try{fn();results.push({name,ok:true});}
    catch(e){results.push({name,ok:false,error:e.stack});}
  };
  const assert=(value,msg)=>{if(!value)throw Error(msg);};
  const previousMap=curMap;
  setMap('porto');

  check('WebGL mantém os objetos retangulares e conserva a deformação das superfícies das vias',()=>{
    const x=28,z=-30,width=16,length=72,size=256;
    const center=portoTraçado(x,z),yaw=direçãoTraçada('porto',x,z,0);
    const cos=Math.cos(yaw),sin=Math.sin(yaw);
    const layout=new THREE.Scene();
    layout.background=new THREE.Color(0x000000);
    layout.fog=new THREE.Fog(0x000000,200,400);
    const view=new THREE.OrthographicCamera(-55,55,55,-55,.1,200);
    view.position.set(center.x,80,center.z);view.up.set(0,0,-1);view.lookAt(center.x,0,center.z);view.updateMatrixWorld();
    const mat=new THREE.MeshBasicMaterial({color:0xff0000});
    const flat=new THREE.PlaneGeometry(width,length,16,24).rotateX(-Math.PI/2);
    const surface=superficiePorto(new THREE.Mesh(flat,mat));
    surface.position.set(x,0,z);
    const standalone=new THREE.Mesh(flat,mat);
    standalone.position.set(x,0,z);
    const instancesGeo=flat.clone();
    instancesGeo.setAttribute('portoAnchor',new THREE.InstancedBufferAttribute(new Float32Array([x,z]),2));
    const instance=malhaComAncorasPorto(new THREE.InstancedMesh(instancesGeo,mat,1));
    instance.setMatrixAt(0,new THREE.Matrix4().makeTranslation(x,0,z));instance.frustumCulled=false;
    const merged=malhaComAncorasPorto(new THREE.Mesh(mergeBoxes([{geo:worldBox(width,.5,length,2),x,y:0,z}],true),[mat,mat]));
    const target=new THREE.WebGLRenderTarget(size,size);
    const pixels=new Uint8Array(size*size*4);
    const sample=(x,z)=>{
      const point=new THREE.Vector3(x,0,z).project(view);
      const u=Math.floor((point.x+1)*size/2),v=Math.floor((point.y+1)*size/2);
      return pixels[(v*size+u)*4]>100;
    };
    const oldTarget=renderer.getRenderTarget();
    try{
      for(const mesh of [standalone,instance,merged,surface]){
        layout.add(mesh);
        renderer.setRenderTarget(target);renderer.render(layout,view);
        renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
        let distinct=0;
        for(const dx of [-11,-6,-2,2,6,11])for(const dz of [-30,-15,0,15,30]){
          const inside=Math.abs(dx)<width/2;
          const rigid={x:center.x+cos*dx+sin*dz,z:center.z-sin*dx+cos*dz};
          if(mesh!==surface)assert(sample(rigid.x,rigid.z)===inside,'objeto perdeu sua forma');
          else{
            const warped=portoTraçado(x+dx,z+dz);
            assert(sample(warped.x,warped.z)===inside,'superfície saiu do traçado');
            if(sample(rigid.x,rigid.z)!==inside)distinct++;
          }
        }
        if(mesh===surface)assert(distinct>0,'as duas projeções produziram a mesma forma');
        layout.remove(mesh);
      }
    }finally{
      renderer.setRenderTarget(oldTarget);target.dispose();flat.dispose();instancesGeo.dispose();merged.geometry.dispose();mat.dispose();
    }
  });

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

  check('A câmera do motorista preserva seu rumo visual ao cruzar a dobra sem esterçar',()=>{
    const saved={playerCar:player.car,position:player.pos.clone(),carCamInt,camYaw,camPitch,camInit,lastMouse,uiMode,T,started,w:keys.KeyW};
    const car=spawnVehicle({x:28,z:16,heading:0,type:'fusca',mode:'player',fixed:true});
    const forward=new THREE.Vector3();
    const readYaw=()=>{
      atualizarCameraTraçada().getWorldDirection(forward);
      return Math.atan2(-forward.x,-forward.z);
    };
    try{
      player.car=car;carCamInt=true;camYaw=car.heading;camPitch=.03;lastMouse=T-2;uiMode=null;started=true;keys.KeyW=true;
      car.speed=16;player.pos.copy(car.pos);
      updateCamera(1/60);
      const yaw=readYaw();
      for(let i=0;i<120;i++){
        T+=1/60;
        updatePlayer(1/60);
        car.mesh.rotation.y=car.heading;
        updateCamera(1/60);
        const error=wrapAng(readYaw()-yaw);
        assert(Math.abs(error)<1e-8,'câmera puxou '+(error*180/Math.PI).toFixed(4)+'°');
      }
    }finally{
      player.car=saved.playerCar;player.pos.copy(saved.position);carCamInt=saved.carCamInt;camYaw=saved.camYaw;camPitch=saved.camPitch;
      camInit=saved.camInit;lastMouse=saved.lastMouse;uiMode=saved.uiMode;T=saved.T;started=saved.started;keys.KeyW=saved.w;removeVehicle(car);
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
