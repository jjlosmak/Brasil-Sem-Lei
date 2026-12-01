'use strict';
// ===================== VITRINE: mostra só o personagem ou só a arma, com rotação pelo mouse =====================
const stage={active:false,scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(32,1,0.05,100),pivot:new THREE.Group(),subj:null,key:'',mode:null,
  rotY:0.5,rotX:0,dist:1,drag:false,lastDrag:-10,lx:0,ly:0};
(function(){const c=makeCanvas(4,256),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#2a2d48');gr.addColorStop(0.6,'#4a3a5e');gr.addColorStop(1,'#1a1626');
  g.fillStyle=gr;g.fillRect(0,0,4,256);stage.scene.background=new THREE.CanvasTexture(c);
  stage.scene.add(new THREE.HemisphereLight(0xffffff,0x3a3450,0.85));
  const key=new THREE.DirectionalLight(0xfff4e8,0.95);key.position.set(3,5,6);stage.scene.add(key);
  const rim=new THREE.DirectionalLight(0x7fb8ff,0.6);rim.position.set(-4,3,-5);stage.scene.add(rim);
  stage.scene.add(new THREE.AmbientLight(0xffffff,0.15));stage.scene.add(stage.pivot);
  // palco redondo com anel luminoso (só no modo personagem)
  const plat=new THREE.Group();plat.name='plat';
  plat.add(new THREE.Mesh(new THREE.CylinderGeometry(0.95,1.05,0.16,24),new THREE.MeshLambertMaterial({color:0x2c2c38})));
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.92,1.08,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd000,transparent:true,opacity:0.8,side:THREE.DoubleSide}));ring.position.y=0.085;plat.add(ring);
  plat.position.y=-0.08;stage.scene.add(plat);stage.plat=plat;})();
// qual vitrine usar para cada loja/aba
function stageModeFor(){if(!menu)return null;const t=menu.type;if(t==='clothes')return 'person';if(t==='barber')return 'head';
  if(t==='guns'){const tab=menu.def.tabs[menu.tab].name;if(tab==='Equipamento')return 'person';return 'weapon';}return null;}
function enableStage(){stage.active=true;stage.mode=null;stage.rotX=0;stage.dist=1;stage.key='';$('stageHint').style.display='block';refreshStage();}
function disableStage(){stage.active=false;stage.key='';if(stage.subj){stage.pivot.remove(stage.subj);stage.subj=null;}$('stageHint').style.display='none';}
function refreshStage(){if(!stage.active)return;const mode=stageModeFor();if(!mode){disableStage();return;}
  let w=player.weapon;if(mode==='weapon'&&menu.def.tabs[menu.tab].name==='Skins'&&menu.skinW>0)w=menu.skinW;
  const key=mode+'|'+(mode==='weapon'?w+':'+player.skin[w]+':'+player.variant[w]:JSON.stringify(player.look)+JSON.stringify(player.gear));
  if(mode!==stage.mode){stage.rotY=mode==='weapon'?0.35:Math.PI+0.45;stage.rotX=mode==='weapon'?0.25:0;stage.dist=1;}
  stage.mode=mode;stage.plat.visible=mode!=='weapon';if(key===stage.key)return;stage.key=key;
  if(stage.subj)stage.pivot.remove(stage.subj);stage.subj=null;
  if(mode==='weapon'){if(w<=0){$('stageHint').textContent='✊ Punhos — escolha uma arma na lista';return;}
    const outer=new THREE.Group(),m=makeWeaponModel(w,player.variant[w]);applySkin(m,player.skin[w]||0);m.rotation.set(Math.PI/2,-Math.PI/2,0,'YXZ');m.scale.setScalar(w===7?6:w===1?2.6:3.4);outer.add(m);outer.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(outer),c=box.getCenter(new THREE.Vector3());m.position.sub(c);stage.subj=outer;stage.size=box.getSize(new THREE.Vector3()).length();
    $('stageHint').textContent='🖱 Arraste para girar a arma  •  Roda do mouse: zoom';}
  else{const p=makePerson(Object.assign({},player.look));applyGear(p,player.gear);ensureFace(p);stage.person=p;stage.subj=p.group;
    $('stageHint').textContent='🖱 Arraste para girar  •  Roda do mouse: zoom';}
  stage.pivot.add(stage.subj);}
function updateStage(dt){const W=innerWidth,H=innerHeight,P=Math.min(440,W*0.45)+30,cam=stage.cam;
  cam.aspect=(W+P)/H;cam.setViewOffset(W+P,H,P,0,W,H);
  if(!stage.drag&&T-stage.lastDrag>2.5)stage.rotY+=dt*(stage.mode==='weapon'?0.45:0.35);
  stage.pivot.rotation.set(stage.mode==='weapon'?stage.rotX:0,stage.rotY,0,'YXZ');
  if(stage.mode==='weapon'){const d=Math.max(1.4,(stage.size||1.5)*2.7)*stage.dist;cam.position.set(0,0.05,d);cam.lookAt(0,0,0);}
  else if(stage.mode==='head'){const d=1.7*stage.dist;cam.position.set(0,1.75,d);cam.lookAt(0,1.62,0);}
  else{const d=5.6*stage.dist;cam.position.set(0,1.4,d);cam.lookAt(0,1.0,0);}
  cam.updateProjectionMatrix();
  if(stage.person&&stage.subj===stage.person.group)animPerson(stage.person,dt,{speed:0,pose:'none'});}
function stageDragStart(x,y){stage.drag=true;stage.lx=x;stage.ly=y;stage.lastDrag=T;}
function stageDragMove(x,y){if(!stage.drag)return;stage.rotY+=(x-stage.lx)*0.012;stage.rotX=clamp(stage.rotX+(y-stage.ly)*0.01,-1.2,1.2);stage.lx=x;stage.ly=y;stage.lastDrag=T;}
function stageDragEnd(){stage.drag=false;stage.lastDrag=T;}
function stageZoom(dy){stage.dist=clamp(stage.dist*(dy>0?1.1:0.9),0.55,1.8);}
