window.captureCase=(name)=>{
  if(player.car)exitCar();if(menu)closeShop();uiMode=null;mission=null;wanted=0;story=42;paused=true;started=true;
  for(const v of window.visualVehicles||[])removeVehicle(v);window.visualVehicles=[];
  document.querySelectorAll('#big,#bigmsg,#msg,#hurt,#phone,#psub,#dialog,#title,#pause,#hud').forEach(e=>e.style.visibility='hidden');
  document.querySelectorAll('#bigmsg,#msg,#hurt,#phone,#psub,#dialog,#title,#pause').forEach(e=>e.style.display='none');
  if(name==='vehicles'||name==='driver'){
    const sc=new THREE.Scene();sc.background=new THREE.Color(0xb6c9d6);sc.add(new THREE.HemisphereLight(0xffffff,0x4e5259,1));const light=new THREE.DirectionalLight(0xffffff,0.8);light.position.set(4,8,-5);sc.add(light);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(40,40).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x777e86}));sc.add(ground);
    const types=name==='driver'?['police']:['popular','compact','utility'];
    types.forEach((type,i)=>{const v=spawnVehicle({x:(i-(types.length-1)/2)*4,z:0,type,mode:'parked',fixed:true,color:[0xc7cbd0,0xf1f1ed,0xb52b2b][i]});v.driver=true;window.visualVehicles.push(v);v.mesh.visible=true;player.pos.copy(v.pos);updateOccupants(0.016);sc.add(v.mesh);v.parts.det.visible=true;});
    camera.position.set(name==='driver'?-3.2:-8,name==='driver'?1.9:5.8,name==='driver'?-3.1:-9);camera.fov=48;camera.updateProjectionMatrix();camera.lookAt(0,0.9,0);renderer.render(sc,camera);return;
  }
  setMap('porto');player.pos.set(0,0,-140);tod=12;updateEnv();
  if(name==='car-cockpit'||name==='bike-cockpit'){
    const v=spawnVehicle({x:0,z:-140,heading:-Math.PI/2,type:name==='car-cockpit'?'popular':'moto',mode:'parked'});window.visualVehicles.push(v);enterCar(v);v.mesh.visible=true;v.parts.det.visible=true;carCamInt=true;updateHeavyExtra(0.016);updateCamera(0.016);placeSky();renderer.render(scene,camera);return;
  }
  carCamInt=false;
  if(name==='shop-face'){openShop('barber');stage.rotY=Math.PI;stage.lastDrag=T;updateStage(0.016);renderer.render(stage.scene,stage.cam);return;}
  if(name==='hospital'){respawnService('hospital');const p=player.pos;camera.position.set(p.x-7,p.y+5,p.z+10);camera.lookAt(p.x,3,p.z-3);renderer.render(scene,camera);return;}
  if(name==='deliveries'){setMap('vila');const p=FOOD_JOBS.vila.pickup();player.pos.set(p.x,0,p.z);startMission(FOOD_MISSION,'side');FOOD_MISSION.update(mission);camInit=false;camYaw=Math.PI;updateCamera(0.016);updateHUD(0.016);drawMinimap();renderer.render(scene,camera);}
};
