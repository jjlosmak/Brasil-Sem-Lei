'use strict';
// ===================== COMBATE: armas, skins, efeitos, explosões, dano =====================
const WEAPONS=[
  {name:'Punhos',icon:'✊',melee:true,range:1.7,rate:0.42,dur:0.32,force:5,pose:'punch',price:0},
  {name:'Taco',icon:'🏏',melee:true,range:2.4,rate:0.62,dur:0.45,force:9,pose:'bat',carDmg:14,price:150},
  {name:'Faca',icon:'🔪',melee:true,range:1.9,rate:0.28,dur:0.22,force:6,pose:'punch',carDmg:4,price:120},
  {name:'Pistola',icon:'🔫',rate:0.28,dmg:34,spread:0.012,clipSize:12,pose:'pistol',pickupAmmo:48,snd:1,price:500,ammoPrice:60,ammoPack:24},
  {name:'Escopeta',icon:'💥',rate:0.85,dmg:13,pellets:8,spread:0.07,clipSize:6,pose:'smg',pickupAmmo:18,snd:1.7,price:1400,ammoPrice:90,ammoPack:12,range:45},
  {name:'Submetralhadora',icon:'🔫',rate:0.085,dmg:16,spread:0.035,clipSize:30,pose:'smg',auto:true,pickupAmmo:120,snd:0.75,price:2200,ammoPrice:120,ammoPack:60},
  {name:'Fuzil',icon:'🎯',rate:0.12,dmg:30,spread:0.014,clipSize:30,pose:'smg',auto:true,pickupAmmo:90,snd:1.2,price:3800,ammoPrice:160,ammoPack:60},
  {name:'Granada',icon:'🧨',throw:true,rate:0.9,dur:0.55,pose:'throw',pickupAmmo:4,price:900,ammoPrice:300,ammoPack:3},
  {name:'Spray de tinta',icon:'🎨',spray:true,auto:true,rate:0.065,price:65,pose:'spray'},
];
const SKINS=[{name:'Padrão',price:0},{name:'Dourada',color:0xd4af37,emis:0x4a3500,price:1500},{name:'Camuflada',color:0xffffff,tex:'camo',price:600},
  {name:'Neon',color:0x00e5ff,emis:0x0090b0,price:1200},{name:'Rosa Choque',color:0xff4fa3,price:500},{name:'Carmesim',color:0xb3001b,price:500},{name:'Gelo',color:0xbfe9ff,emis:0x203848,price:800},
  {name:'Chamas',color:0xffffff,tex:'sk_chamas',price:1800,art:1},{name:'Tigre',color:0xffffff,tex:'sk_tigre',price:1600,art:1},{name:'Onça',color:0xffffff,tex:'sk_onca',price:1600,art:1},
  {name:'Galáxia',color:0xffffff,tex:'sk_galaxia',emis:0x220a33,price:2400,art:1},{name:'Grafite',color:0xffffff,tex:'sk_grafite',price:2000,art:1},{name:'Fibra de carbono',color:0xffffff,tex:'sk_carbono',price:1400,art:1},
  {name:'Arco-íris',color:0xffffff,tex:'sk_arcoiris',price:2200,art:1},{name:'Dinheiro',color:0xffffff,tex:'sk_dinheiro',price:3000,art:1}];
function skinMat(i){const s=SKINS[i];return M(s.color,s.tex||'paint',s.emis?{emissive:s.emis,emissiveIntensity:0.9}:undefined);}
// Modelos autorais em blocos. Avanço em -Y local, com a empunhadura na origem.
const WEAPON_FORMS={
  3:[['Curta',.27,0],['Prata',.34,1],['Alongada',.43,2]],
  4:[['Serrana',.63,0],['Madeira',.82,1],['Reforçada',.74,2]],
  5:[['Micro Lisa',.39,0],['Micro Aramada',.43,1],['Micro Caixa',.46,2],
    ['Compacta Vazado',.50,3],['Compacta Curva',.55,4],['Compacta Bloco',.59,5]],
  6:[['Madeira Curto',.65,0],['Madeira Clássico',.76,1],['Madeira Longo',.83,2],
    ['Polímero Leve',.66,3],['Polímero com Alça',.75,4],['Polímero Reforçado',.81,5],
    ['Precisão Oliva',.89,6],['Precisão Madeira',.96,7],['Precisão Grafite',1.02,8]],
};
function weaponForm(i,variant){
  return WEAPON_FORMS[i]?.[variant]||WEAPON_FORMS[i]?.[0];
}
function buildVoxelWeapon(i,variant,box,tip){
  const [,end,style]=weaponForm(i,variant);
  const graphite=0x30383c,steel=0x596466,black=0x202629,wood=0xa85d2b,olive=0x545e38;
  const pistol=i===3,shotgun=i===4,compact=i===5,precision=i===6&&style>=6;
  const accent=pistol?(style===1?steel:graphite):shotgun?(style===2?graphite:wood):
    compact?(style%3===2?steel:graphite):style<3||style===7?wood:style===6?olive:graphite;
  const front=end*.68;
  const bodyDepth=pistol?.13:compact?.17:.15;
  box(pistol?.12:.15,end*(pistol?.86:.55),bodyDepth,0,-end*(pistol?.43:.28),-.115,accent,true);
  box(.105,.16,.15,0,.02,0,black);
  box(.025,.10,.025,0,-.14,-.01,steel);
  box(.025,.025,.105,0,-.09,.03,black);
  if(!pistol){
    box(shotgun?.16:.14,end*.32,.14,0,-front,-.105,accent,true);
    box(.065,end*.48,.075,0,-end*.76,-.14,black);
    if(shotgun)box(.075,end*.27,.05,0,-front,-.025,steel);
    if(compact||i===6&&!precision){
      const mag=box(.095,.13,compact?.23:.24,0,-.23,.035,style%3===1?graphite:black);
      mag.rotation.x=style<3&&i===6?-.30:style%3===1?-.19:0;
    }
    if(shotgun||i===6||style!==0){
      const open=compact&&style%3===1||compact&&style===3||i===6&&style===3;
      const length=compact?.24:precision?.32:.27;
      box(open?.055:.13,length,open?.05:.14,0,length*.53,-.09,accent,true);
      box(.12,.05,open?.18:.16,0,length,-.04,black);
      if(open)box(.045,length*.75,.04,0,length*.57,.01,steel);
    }
    if(precision||i===6&&style===4){
      box(.055,.055,.10,0,-.13,-.22,black);
      box(.055,.055,.10,0,-.34,-.22,black);
      box(precision?.085:.05,.26,precision?.085:.04,0,-.235,-.275,steel);
    }
  }
  if(pistol&&style===2)box(.105,.10,.11,0,-end*.90,-.115,black);
  if(shotgun&&style===2)box(.17,.13,.11,0,-front,-.08,black);
  if(compact&&(style===2||style===5))box(.175,.18,.08,0,-end*.48,-.19,steel);
  if(i===6&&style===5)box(.16,.15,.15,0,-front,-.095,steel);
  box(.034,.034,.044,0,-end*.86,-.205,steel);
  tip.position.set(0,-end,pistol?-.115:-.14);
}
function makeWeaponModel(i,variant=0){const g=new THREE.Group(),tip=new THREE.Object3D();g.userData.arma=[i,variant];g.userData.tip=tip;g.add(tip);encherArma(g);return g;}
// Põe (ou troca) as peças da arma sem mexer na ponta, no clarão e na skin. As do Blender vêm de armas-blender.js, quando ligadas.
function encherArma(g){
  const [i,variant]=g.userData.arma,tip=g.userData.tip,antes=new Set(g.children.filter(c=>!c.userData.pecaArma)),parts=[];
  g.children.filter(c=>c.userData.pecaArma).forEach(c=>g.remove(c));
  montarArmaEmBlocos(g,i,variant,tip,parts,typeof armaDoBlender==='function'&&armaDoBlender(g,i,variant,parts));
  const f=g.userData.flash;if(f&&!f.userData.antes){f.position.copy(tip.position);f.position.y-=.07;}
  g.children.forEach(c=>{if(!antes.has(c))c.userData.pecaArma=true;});g.userData.parts=parts;if(g.userData.skinArma)applySkin(g,g.userData.skinArma);
}
function montarArmaEmBlocos(g,i,variant,tip,parts,pronta){const dark=M(0x2a2a2e);
  if(pronta)return;
  const sk=(geo,mat,x,y,z)=>{const m=addMesh(geo,mat,x,y,z,true,false,g);m.userData.def=mat;parts.push(m);return m;};
  if(i===1){addMesh(G(0.07,0.42,0.07),M(0x3a2a1a),0,-0.08,0,true,false,g);sk(G(0.12,0.62,0.12),M(0xc89a5a,'trunk'),0,-0.58,0);tip.position.set(0,-0.9,0);}
  else if(i===2){addMesh(G(0.06,0.16,0.08),M(0x222222),0,-0.05,0,true,false,g);sk(G(0.03,0.34,0.1),M(0xd8dde2),0,-0.3,0.01);tip.position.set(0,-0.47,0);}
  else if(WEAPON_FORMS[i]){buildVoxelWeapon(i,variant,(w,h,d,x,y,z,color,paintable=false)=>{
    const geo=G(w,h,d),mat=M(color);
    return paintable?sk(geo,mat,x,y,z):addMesh(geo,mat,x,y,z,true,false,g);
  },tip);}
  else if(i===7){sk(G(0.17,0.2,0.17),M(0x3e5a2a),0,-0.08,0);addMesh(G(0.06,0.08,0.06),M(0x888888),0,0.06,0,true,false,g);tip.position.set(0,-0.1,0);}
  else if(WEAPONS[i]?.spray){
    sk(G(.15,.16,.29),M(0x268782),0,0,.015);
    addMesh(G(.157,.167,.14),M(0xf5c750),0,0,.02,true,false,g);
    addMesh(G(.10,.10,.038),M(0x9da2a2),0,0,-.145,true,false,g);
    addMesh(G(.064,.062,.050),dark,0,-.018,-.18,true,false,g);
    tip.position.set(0,-.055,-.18);
  }
}
function applySkin(model,si){model.userData.skinArma=si;model.userData.parts.forEach(m=>{m.material=si?skinMat(si):m.userData.def;if(m.userData.geoSkin)m.geometry=si?m.userData.geoSkin:m.userData.geoCor;});}

// ---------- efeitos ----------
const FX=[],FXM={spark:new THREE.MeshBasicMaterial({color:0xffe070}),fire:new THREE.MeshBasicMaterial({color:0xff7a20}),fire2:new THREE.MeshBasicMaterial({color:0xffc030}),
  smoke:new THREE.MeshBasicMaterial({color:0x5a5a5a,transparent:true,opacity:0.7,depthWrite:false}),dark:new THREE.MeshLambertMaterial({color:0x222222}),
  dust:new THREE.MeshBasicMaterial({color:0xc8c2b6,transparent:true,opacity:0.6,depthWrite:false}),water:new THREE.MeshBasicMaterial({color:0x9fd8ff,transparent:true,opacity:0.75,depthWrite:false}),
  paintMist:new THREE.MeshBasicMaterial({color:0xf5c750,transparent:true,opacity:0.65,depthWrite:false}),
  nitro:new THREE.MeshBasicMaterial({color:0x5ad8ff})};
for(let i=0;i<240;i++){const m=new THREE.Mesh(unitBox,FXM.spark);m.visible=false;m.frustumCulled=false;scene.add(m);FX.push({m,vel:new THREE.Vector3(),life:0,max:1,size:0.1,grow:0,grav:0});}
let fxI=0;
function spawnFx(type,x,y,z,vx,vy,vz,life,size,grow,grav){const p=FX[fxI];fxI=(fxI+1)%FX.length;p.m.material=FXM[type];p.m.position.set(x,y,z);p.vel.set(vx,vy,vz);
  p.life=p.max=life;p.size=size;p.grow=grow;p.grav=grav;p.m.visible=true;p.m.scale.setScalar(size);p.m.rotation.set(Math.random()*3,Math.random()*3,0);}
const tracers=[];for(let i=0;i<16;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
  const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xfff2a0,transparent:true,opacity:0.9}));l.visible=false;l.frustumCulled=false;scene.add(l);tracers.push({l,t:0});}
let trI=0;function tracer(a,b,col){const t=tracers[trI];trI=(trI+1)%tracers.length;const p=t.l.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true;t.l.material.color.set(col||0xfff2a0);t.l.visible=true;t.t=0.06;t.arma=null;return t;}
const V6=new THREE.Vector3(),V7=new THREE.Vector3();
// ---------- marcas de tiro (decalques reaproveitados; nos carros ficam presas à lataria) ----------
const HOLE_TEX=(()=>{const c=makeCanvas(32,32),g=c.getContext('2d');g.clearRect(0,0,32,32);
  const rg=g.createRadialGradient(16,16,1,16,16,15);rg.addColorStop(0,'rgba(8,8,8,1)');rg.addColorStop(0.28,'rgba(20,18,16,0.95)');rg.addColorStop(0.42,'rgba(70,64,58,0.55)');rg.addColorStop(1,'rgba(90,85,80,0)');
  g.fillStyle=rg;g.beginPath();g.arc(16,16,15,0,7);g.fill();g.strokeStyle='rgba(30,28,26,0.6)';g.lineWidth=1;
  for(let i=0;i<6;i++){const a=Math.random()*6.28,l=6+Math.random()*7;g.beginPath();g.moveTo(16+Math.cos(a)*4,16+Math.sin(a)*4);g.lineTo(16+Math.cos(a+0.2)*l,16+Math.sin(a+0.2)*l);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.LinearFilter;return t;})();
const holeMat=new THREE.MeshLambertMaterial({map:HOLE_TEX,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const holeGeo=new THREE.PlaneGeometry(1,1),HOLES=[];let holeI=0;const HOLE_MAX=140,_hn=new THREE.Vector3(),_hp=new THREE.Vector3();
function bulletHole(point,normal,attachTo,size){let h=HOLES[holeI];if(!h){h=new THREE.Mesh(holeGeo,holeMat);h.renderOrder=2;HOLES[holeI]=h;}holeI=(holeI+1)%HOLE_MAX;
  scene.add(h);_hn.copy(normal).normalize();h.position.copy(point).addScaledVector(_hn,0.012);_hp.copy(point).add(_hn);h.lookAt(_hp);h.rotateZ(Math.random()*6.28);
  h.scale.setScalar((size||0.13)*(0.8+Math.random()*0.4));h.visible=true;if(attachTo)attachTo.attach(h);return h;}
// marca no que o raio realmente acertou (parede, chão ou lataria)
function holeFromHit(hit){if(!hit||!hit.face)return;_hn.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);bulletHole(hit.point,_hn);}
function holeOnCar(v,o,dir){const ms=v.parts.bodyMeshes;if(!ms||!ms.length)return;rayC.set(o,dir);rayC.far=200;const hs=rayC.intersectObjects(ms,false);
  if(hs.length&&hs[0].face){_hn.copy(hs[0].face.normal).transformDirection(hs[0].object.matrixWorld);bulletHole(hs[0].point,_hn,v.parts.bg,0.1);}}
function updateFX(dt){for(const p of FX){if(!p.m.visible)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue;}p.vel.y-=p.grav*dt;p.m.position.addScaledVector(p.vel,dt);
    if(p.m.position.y<0.05&&p.grav>0){p.m.position.y=0.05;p.vel.multiplyScalar(0.4);}const t=p.life/p.max;p.m.scale.setScalar(Math.max(0.01,p.grow>0?p.size+p.grow*(1-t):p.size*t));}
  for(const t of tracers){if(t.t>0){t.t-=dt;if(t.t<=0)t.l.visible=false;}}}
function sparks(x,y,z,n){for(let i=0;i<n;i++)spawnFx('spark',x,y,z,(Math.random()-0.5)*6,Math.random()*5,(Math.random()-0.5)*6,0.25+Math.random()*0.2,0.08,0,15);}
function smokePuff(x,y,z,s){spawnFx('smoke',x,y,z,(Math.random()-0.5)*0.6,1.2+Math.random(),(Math.random()-0.5)*0.6,1.6,s||0.4,1.4,-0.2);}
function shakeAt(x,z,s){shake=Math.max(shake,s*clamp(1-focusDist(x,z)/70,0,1));}
function gunSound(vol,low){noiseHit(0,vol,low?1200:2400,0.2,1.3);beep(low?70:110,0.08,'square',vol*0.4);}
function explode(x,z,byPlayer){if(T<crimeAmnestyUntil)byPlayer=false;shakeAt(x,z,1.3);thunder(0,0.7);beep(48,0.6,'sawtooth',0.28);
  for(let i=0;i<30;i++){const a=Math.random()*6.28,s=2+Math.random()*6;spawnFx(Math.random()<.5?'fire':'fire2',x,1+Math.random(),z,Math.cos(a)*s,3+Math.random()*6,Math.sin(a)*s,0.5+Math.random()*0.5,0.5,1.3,-1);}
  for(let i=0;i<12;i++)spawnFx('smoke',x+(Math.random()-0.5)*3,1.5+Math.random()*2,z+(Math.random()-0.5)*3,(Math.random()-0.5)*2,2+Math.random()*2,(Math.random()-0.5)*2,2.4,1,2.6,-0.3);
  for(let i=0;i<10;i++){const a=Math.random()*6.28;spawnFx('dark',x,1.2,z,Math.cos(a)*8,6+Math.random()*6,Math.sin(a)*8,1.6,0.35,0,20);}
  for(const p of peds){if(p.down>0||p.inCar||p.inside)continue;const dx=p.pos.x-x,dz=p.pos.z-z,d=Math.hypot(dx,dz);if(d<7){const f=(7-d)*1.6/Math.max(d,0.3);knockPed(p,dx*f,dz*f,6+(7-d),byPlayer);}}
  for(const pr of props){if(pr.state!=='idle')continue;const dx=pr.home.x-x,dz=pr.home.z-z,d=Math.hypot(dx,dz);if(d<8&&d>0.1)knockProp(pr,dx/d*10,dz/d*10,10);}
  if(!player.car){const dx=player.pos.x-x,dz=player.pos.z-z,d=Math.hypot(dx,dz);if(d<7.5){damagePlayer(55*(1-d/7.5)+8);if(player.hp>0){player.down=1.6;player.vel.set(dx/Math.max(d,0.3)*8,6,dz/Math.max(d,0.3)*8);player.onGround=false;}}}
  if(T<crimeAmnestyUntil)byPlayer=false;
  for(const v of vehicles){if(v.dead)continue;const d=Math.hypot(v.pos.x-x,v.pos.z-z);if(d<7&&d>0.5)damageCar(v,70*(1-d/7),byPlayer);}
  scare(x,z,45);if(byPlayer)crime(2,'Explosão!');}

// ---------- dano ----------
function damageCar(v,n,byPlayer){if(v.dead||n<=0)return;v.hp-=n/(1+0.35*(v.up.armor||0));if(byPlayer)v.byPlayer=true;
  if(v.mode==='civ'&&byPlayer&&v.driver)v.panic=8;
  if(v.hp<=0&&v.burn<=0){v.burn=3.5;if(v===player.car)showMsg('🔥 O carro vai explodir! Saia já (F)!');else if(v.driver){ejectDriver(v);v.mode='parked';}}}
function ejectDriver(v,opt){const lx=-Math.cos(v.heading),lz=Math.sin(v.heading);const p=spawnPed(v.pos.x+lx*2,v.pos.z+lz*2,Object.assign({flee:8,nextCorner:true},opt||{},{identity:vehicleDriverIdentity(v)}));v.driver=false;return p;}
function damagePlayer(n){if(labMode||n<=0||knockT>0||uiMode==='cutscene')return;if(player.car){damageCar(player.car,n*0.9,false);n*=isMoto(player.car.type)?0.8:0.25/(1+0.6*(player.car.up.armor||0));}
  else{if(player.gear.helmet)n*=0.85;if(player.gear.vest&&player.armor>0){const a=Math.min(player.armor*2,n*0.85);player.armor-=a/2;n-=a;if(a>0)sparks(player.pos.x,player.pos.y+1.2,player.pos.z,3);}}
  player.hp-=n;player.lastHit=T;$('hurt').style.opacity=Math.min(1,0.35+n/25);hurtFade=0.5;if(player.hp<=0)knockout();}
function knockout(){missionFail();showBig('NOCAUTE!','#ff4b3a');const lost=Math.floor(money*0.1);money-=lost;showMsg('Você recebeu alta no Hospital Municipal. Atendimento: $'+lost);
  wanted=0;heat=0;evade=0;bustT=0;clearPursuit();if(player.car)exitCar();vehicles.forEach(v=>{if(v.mode==='chase'&&!v.target)setCivRoute(v);});respawnService('hospital');knockT=1.5;}
function policeShoot(v,tg,dist,dt){v.shootT-=dt;if(v.shootT>0)return;v.shootT=0.7+Math.random()*0.7;
  V1.set(v.pos.x,1.5,v.pos.z);V2.set(tg.x,player.car?1:tg.y+1.2,tg.z);
  // sem linha de visão: só de vez em quando atira na cobertura (a bala para nela e ricocheteia)
  if(typeof bulletBlocked==='function'&&bulletBlocked(V1,V2,{ignoreCar:v})&&Math.random()<0.7)return;
  if(typeof enemyShot==='function')enemyShot(V1.clone(),{chance:0.3+wanted*0.03,dmg:5+wanted,col:0xffc080,vol:0.12*clamp(1-dist/40,0.25,1),ignoreCar:v,skipNear:0.3});
  if(!policeWarned){policeWarned=true;showMsg('⚠ A polícia está atirando!');}}

// tiro que erra continua até bater numa parede próxima e deixa a marca
function missHole(a,b){V7.copy(b).sub(a).normalize();rayC.set(a,V7);rayC.far=a.distanceTo(b)+14;const hs=rayC.intersectObjects(solid,false);if(hs.length)holeFromHit(hs[0]);}
// ---------- ataque ----------
const rayC=new THREE.Raycaster();let policeWarned=false;
function raySphere(o,d,c,r){const ox=o.x-c.x,oy=o.y-c.y,oz=o.z-c.z,b=ox*d.x+oy*d.y+oz*d.z,cc=ox*ox+oy*oy+oz*oz-r*r,h=b*b-cc;return h<0?-1:-b-Math.sqrt(h);}
// Head follows the actual animated rig; overlapping body volumes cover legs and torso.
function pedRayHit(o,dir,p){
  p.group.updateWorldMatrix(true,true);
  const center=new THREE.Vector3();let best=Infinity;
  const test=(c,r)=>{const t=raySphere(o,dir,c,r);if(t>=0)best=Math.min(best,t);};
  p.head.getWorldPosition(center);test(center,0.32);
  if(p.down>0){p.upper.getWorldPosition(center);test(center,0.55);}
  else{const k=1-0.35*(p.crouchAmt||0);for(const y of[0.28,0.65,1.02,1.35]){center.set(p.pos.x,p.pos.y+y*k,p.pos.z);test(center,y<0.8?0.3:0.37);}}
  return best===Infinity?-1:best;
}
function startReload(){const i=player.weapon,w=WEAPONS[i];if(!w.clipSize||player.reload>0||player.car)return;if(player.clip[i]>=w.clipSize||player.ammo[i]<=0)return;player.reload=1.3;beep(420,0.05,'square',0.06);}
function fireRay(o,dir,maxRange,w){let maxT=maxRange,surf=null,ground=false,boxN=null;rayC.set(o,dir);rayC.far=maxRange;const hs=rayC.intersectObjects(solid,false);if(hs.length){maxT=hs[0].distance;surf=hs[0];}
  if(dir.y<-0.001){const t0=-o.y/dir.y,gy=groundY(o.x+dir.x*t0,o.z+dir.z*t0),tg=(gy-o.y)/dir.y;if(tg>0&&tg<maxT){maxT=tg;surf=null;ground=true;}}
  // postes, contêineres, muretas…: o que fica entre a câmera e o Lucas não conta (a bala sai da arma)
  if(typeof coverBoxHit==='function'){const pre=Math.max(0,(player.pos.x-o.x)*dir.x+(player.pos.y+1.3-o.y)*dir.y+(player.pos.z-o.z)*dir.z-0.2);const cb=coverBoxHit(o,dir,maxT,pre);if(cb){maxT=cb.t;surf=null;ground=false;boxN=cb.normal;}}
  const minT=0.05;let best=null,bt=maxT,kind=null;
  for(const p of peds){if(p.inCar||p.inside||!p.group.visible)continue;const t=pedRayHit(o,dir,p);if(t>minT&&t<bt){bt=t;best=p;kind='ped';}}
  for(const v of vehicles){if(v===player.car)continue;if(typeof carRayHit==='function'&&!v.parts.moto){if(Math.abs(v.pos.x-o.x)>bt+8||Math.abs(v.pos.z-o.z)>bt+8)continue;const t=carRayHit(v,o,dir,minT,bt);if(t>minT&&t<bt){bt=t;best=v;kind='car';}continue;}
    for(const c of carCircles(v)){V2.set(c.x,0.9,c.z);const t=raySphere(o,dir,V2,1.2);if(t>minT&&t<bt){bt=t;best=v;kind='car';}}}
  const hit=V3.copy(o).addScaledVector(dir,bt);player.wModels[player.weapon].userData.tip.getWorldPosition(V4);tracer(V4,hit).arma=player.wModels[player.weapon];
  if(kind==='ped'){const wasN=best.neutral,hostile=best.role==='guard'||best.role==='thug',head=best.down<=0&&hit.y>best.head.getWorldPosition(V6).y-0.22;
    const ko=typeof pedTakeHit==='function'?pedTakeHit(best,(w.dmg||20)*(head?2.5:1),dir.x,dir.z):true;
    if(ko){knockPed(best,dir.x*4,dir.z*4,2.5,true);best.down=best.neutral?1e9:10+Math.random()*4;}
    if(best.role==='cop'){policeAlertUntil=T+30;crime(3,'Policial baleado!');}else if(hostile&&!wasN){/* legítima defesa: bandido armado/atacando */}else crime(best.role==='npc'?2:1,'Tiro em pedestre!');}
  else if(kind==='car'){const o2=o.clone(),d2=dir.clone();damageCar(best,w.dmg*0.55,true);sparks(hit.x,hit.y,hit.z,5);holeOnCar(best,o2,d2);if(best.police){policeAlertUntil=T+30;crime(2,'Atirou na polícia!');if(typeof policeCarShot==='function')policeCarShot(best);}}
  else{sparks(hit.x,hit.y,hit.z,3);if(surf)holeFromHit(surf);else if(boxN)bulletHole(hit,boxN);else if(ground)bulletHole(hit,V6.set(0,1,0));}}
function shoot(){const i=player.weapon,w=WEAPONS[i];
  if(player.clip[i]<=0){if(player.ammo[i]>0)startReload();else{beep(180,0.05,'square',0.08);showMsg('Sem munição! Compre no Arsenal');}player.fireCD=0.3;return;}
  if(vehicles.some(v=>v.police&&!v.dead&&v.driver&&focusDist(v.pos.x,v.pos.z)<80)){
    policeAlertUntil=T+30;crime(2,'Disparos perto de uma patrulha!');
  }
  player.clip[i]--;player.fireCD=w.rate;player.recoil=w.pellets?1.6:1;player.faceT=1.5;player.flashT=0.05;
  camera.getWorldDirection(V5);const base=V5.clone(),moveSp=Math.hypot(player.vel.x,player.vel.z)>3?0.02:0;
  for(let k=0;k<(w.pellets||1);k++){const sp=w.spread*(aiming?0.6:1.5)+moveSp;V5.copy(base);V5.x+=(Math.random()-0.5)*2*sp;V5.y+=(Math.random()-0.5)*2*sp;V5.z+=(Math.random()-0.5)*2*sp;V5.normalize();fireRay(camera.position,V5,w.range||140,w);}
  if(typeof sortearClarao==='function')sortearClarao(player.wModels[i],!!w.pellets);
  gunSound(0.22*w.snd,!!w.pellets);if(w.pellets)shake=Math.max(shake,0.25);
  if(indoor)for(const o of peds)if(o.interior===indoor&&(o.role==='guard'||o.role==='thug'))o.alert=true;
  scare(player.pos.x,player.pos.z,35);if(wanted===0&&!(typeof selfDefense==='function'&&selfDefense()))for(const p of peds)if(p.role==='civ'&&!p.inside&&p.down<=0&&Math.hypot(p.pos.x-player.pos.x,p.pos.z-player.pos.z)<22){crime(1,'Disparos na cidade!');break;}}
function meleeHit(){const w=WEAPONS[player.weapon];if(!w.melee)return;const a=player.group.rotation.y,hx=-Math.sin(a),hz=-Math.cos(a);let hitAny=false;
  for(const p of peds){if(p.down>0||p.inCar||p.inside)continue;const rx=p.pos.x-player.pos.x,rz=p.pos.z-player.pos.z,d=Math.hypot(rx,rz);
    if(d<w.range&&(rx*hx+rz*hz)/Math.max(d,0.01)>0.25){const wasN=p.neutral,hostile=p.role==='guard'||p.role==='thug',ko=typeof pedTakeHit==='function'?pedTakeHit(p,player.weapon===1?45:player.weapon===2?35:24,hx,hz):true;
      if(ko)knockPed(p,hx*w.force,hz*w.force,2.5+w.force*0.2,true);hitAny=true;if(p.role==='cop'){p.cop.provoked=T+25;crime(2,'Agrediu um policial!');}else if(!(hostile&&!wasN))crime(1,'Agressão!');scare(p.pos.x,p.pos.z,18);if(player.weapon!==1)break;}}
  if(w.carDmg)for(const v of vehicles){if(v===player.car||v.dead)continue;if(carCircles(v).some(c=>Math.hypot(c.x-player.pos.x-hx*1.2,c.z-player.pos.z-hz*1.2)<1.7)){
    damageCar(v,w.carDmg,true);sparks(player.pos.x+hx*1.3,1,player.pos.z+hz*1.3,5);hitAny=true;if(v.police)crime(1,'Vandalismo na viatura!');}}
  for(const pr of props){if(pr.state!=='idle')continue;if(Math.hypot(pr.home.x-player.pos.x-hx*1.1,pr.home.z-player.pos.z-hz*1.1)<1.2){knockProp(pr,hx*6,hz*6,4);hitAny=true;}}
  if(hitAny){beep(110,0.08,'square',0.15);shake=Math.max(shake,0.15);}}
const grenades=[];const grenadeGeo=G(0.2,0.24,0.2);
function throwGrenade(){const i=7;if(player.ammo[i]<=0){showMsg('Sem granadas! Compre no Arsenal');player.fireCD=0.4;return;}
  player.ammo[i]--;player.act=1;player.actDur=WEAPONS[i].dur;player.fireCD=WEAPONS[i].rate;player.faceT=1;
  setTimeout(()=>{player.hand.getWorldPosition(V1);camera.getWorldDirection(V2);const m=new THREE.Mesh(grenadeGeo,M(0x3e5a2a));m.position.copy(V1);m.castShadow=true;scene.add(m);
    grenades.push({m,vel:new THREE.Vector3(V2.x*17+player.vel.x,V2.y*17+6,V2.z*17+player.vel.z),t:0});beep(300,0.05,'triangle',0.06);},230);}
function updateGrenades(dt){for(let i=grenades.length-1;i>=0;i--){const g=grenades[i];g.t+=dt;g.vel.y-=20*dt;g.m.position.addScaledVector(g.vel,dt);g.m.rotation.x+=dt*8;g.m.rotation.z+=dt*5;
    const gy=groundY(g.m.position.x,g.m.position.z)+0.12;if(g.m.position.y<gy){g.m.position.y=gy;g.vel.y*=-0.4;g.vel.x*=0.65;g.vel.z*=0.65;}
    for(const b of colliders){if(g.m.position.y>12)break;const h=circleAABB(g.m.position.x,g.m.position.z,0.15,b);if(h){g.m.position.x+=h.nx*h.pen;g.m.position.z+=h.nz*h.pen;const dn=g.vel.x*h.nx+g.vel.z*h.nz;if(dn<0){g.vel.x-=1.6*dn*h.nx;g.vel.z-=1.6*dn*h.nz;}}}
    if(g.t>2.3){explode(g.m.position.x,g.m.position.z,true);scene.remove(g.m);grenades.splice(i,1);}}}
function attack(){if(!started||paused||uiMode||player.car||player.down>0||player.getup>0||player.fireCD>0||player.reload>0)return;const w=WEAPONS[player.weapon];
  if(w.melee){let best=null,bd=w.range+1.3;const a=player.group.rotation.y,cx=-Math.sin(a),cz=-Math.cos(a);
    for(const p of peds){if(p.down>0||p.inCar||p.inside)continue;const rx=p.pos.x-player.pos.x,rz=p.pos.z-player.pos.z,d=Math.hypot(rx,rz);if(d<bd&&(rx*cx+rz*cz)/Math.max(d,0.01)>0.2){bd=d;best=p;}}
    if(best)player.group.rotation.y=Math.atan2(-(best.pos.x-player.pos.x),-(best.pos.z-player.pos.z));
    player.act=1;player.actDur=w.dur;player.fireCD=w.rate;player.hitPending=w.dur*0.45;beep(160,0.05,'triangle',0.06);}
  else if(w.throw)throwGrenade();
  else if(w.spray){player.fireCD=w.rate;player.paintPending=true;player.faceT=0.24;}
  else shoot();}
function selectWeapon(i){if(i<0||i>=WEAPONS.length||!player.owned[i]||i===player.weapon)return;player.weapon=i;player.reload=0;player.act=0;beep(600,0.03,'square',0.05);}
function cycleWeapon(d){let i=player.weapon;for(let k=0;k<WEAPONS.length;k++){i=(i+d+WEAPONS.length)%WEAPONS.length;if(player.owned[i]){selectWeapon(i);return;}}}
function giveWeapon(i,ammo){const w=WEAPONS[i];ammo=ammo||0;if(!player.owned[i]){player.owned[i]=true;if(w.clipSize){const c=Math.min(w.clipSize,ammo);player.clip[i]=c;ammo-=c;}player.weapon=i;player.reload=0;player.act=0;}
  if(w.clipSize||w.throw)player.ammo[i]+=ammo;}
function updateWeaponModels(){player.wModels.forEach((m,i)=>{if(!m)return;m.visible=i===player.weapon&&!player.car&&!(i===7&&player.ammo[7]<=0);if(m.userData.flash)m.userData.flash.visible=m.visible&&player.flashT>0;});}
