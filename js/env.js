'use strict';
// ===================== AMBIENTE: céu, sol/lua, nuvens, dia/noite, clima =====================
const skyDirs=[];
const sky=(function(){const g=new THREE.SphereGeometry(1100,32,16);const pos=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).normalize();skyDirs.push(v.clone());}
  g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(pos.count*3),3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-3;scene.add(m);return m;})();
const sunSq=new THREE.Mesh(new THREE.PlaneGeometry(55,55),new THREE.MeshBasicMaterial({color:0xfff8dc,fog:false,depthWrite:false,transparent:true}));
const sunGlow=new THREE.Mesh(new THREE.PlaneGeometry(130,130),new THREE.MeshBasicMaterial({color:0xffb060,fog:false,transparent:true,opacity:0.28,depthWrite:false}));
sunSq.renderOrder=-1;sunGlow.renderOrder=-1;scene.add(sunGlow);scene.add(sunSq);
const moonSq=new THREE.Mesh(new THREE.PlaneGeometry(38,38),new THREE.MeshBasicMaterial({map:noiseTex(8,[225,228,240],0.12,(g)=>{[[2,2],[5,3],[3,5],[6,6]].forEach(p=>px(g,p[0],p[1],[160,165,185],0.1));}),fog:false,depthWrite:false,transparent:true}));
moonSq.renderOrder=-1;scene.add(moonSq);
const stars=(function(){const p=[];for(let i=0;i<900;i++){const a=Math.random()*Math.PI*2,y=0.05+Math.random()*0.95,r=Math.sqrt(1-y*y);p.push(Math.cos(a)*r*1000,y*1000,Math.sin(a)*r*1000);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  const s=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,fog:false,transparent:true,opacity:0,depthWrite:false}));s.renderOrder=-2;scene.add(s);return s;})();
const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xffcfa8,emissiveIntensity:0.5,fog:false});
const clouds=[];for(let i=0;i<18;i++){const c=new THREE.Group();const w=rr(30,70),d=rr(16,34);addMesh(G(w,5,d),cloudMat,0,0,0,false,false,c);
  for(let k=0;k<ri(2,4);k++)addMesh(G(rr(10,w*0.6),5,rr(8,d*0.7)),cloudMat,rr(-w/3,w/3),rr(2,5),rr(-d/4,d/4),false,false,c);
  c.position.set(rr(-700,800),rr(150,220),rr(-750,550));c.userData.y=c.position.y;scene.add(c);clouds.push(c);}

// ---------- clima ----------
const WEATHERS=[
  {name:'Céu limpo',icon:'☀',cloud:0.08,rain:0,storm:0,fog:0,w:35,msg:'O céu abriu'},
  {name:'Nublado',icon:'☁',cloud:0.75,rain:0,storm:0,fog:0,w:25,msg:'O tempo fechou…'},
  {name:'Chuva',icon:'🌧',cloud:0.92,rain:0.65,storm:0,fog:0,w:20,msg:'Começou a chover'},
  {name:'Tempestade',icon:'⛈',cloud:1,rain:1,storm:1,fog:0,w:10,msg:'Tempestade chegando!'},
  {name:'Neblina',icon:'🌫',cloud:0.6,rain:0,storm:0,fog:1,w:10,msg:'Neblina na cidade'},
];
let wIdx=0,wTimer=150,wForce=0,wet=0,flash=0,boltT=8;
const Wc={cloud:0.08,rain:0,storm:0,fog:0};
function setWeather(i,instant){wIdx=i;wTimer=typeof weatherSpan==='function'?weatherSpan(i):90+Math.random()*120;wForce=instant?0:6;// sem aviso na tela: o clima muda e pronto
  if(instant){const t=WEATHERS[i];Wc.cloud=t.cloud;Wc.rain=t.rain;Wc.storm=t.storm;Wc.fog=t.fog;wet=t.rain;}}
function randomWeatherOld(){let tot=0;WEATHERS.forEach(w=>tot+=w.w);let r=Math.random()*tot;for(let i=0;i<WEATHERS.length;i++){r-=WEATHERS[i].w;if(r<=0)return i;}return 0;}
const RAIN_N=6000,RB=30,RH=34,rainPos=new Float32Array(RAIN_N*6);
for(let i=0;i<RAIN_N;i++){const x=(Math.random()*2-1)*RB,y=Math.random()*RH,z=(Math.random()*2-1)*RB;rainPos.set([x,y,z,x,y-0.9,z],i*6);}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:0xb8c6d8,transparent:true,opacity:0.55,depthWrite:false});
const rainMesh=new THREE.LineSegments(rainGeo,rainMat);rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh);
function updateRain(dt){const n=indoor?0:Math.floor(RAIN_N*Wc.rain);rainMesh.visible=n>20;if(!rainMesh.visible)return;rainGeo.setDrawRange(0,n*2);
  const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,sp=32*dt,wx=Wc.storm*0.35;
  for(let i=0;i<n;i++){const o=i*6;let x=rainPos[o],y=rainPos[o+1]-sp,z=rainPos[o+2];
    if(y<cy-8||y<0){y+=RH;x=cx+(Math.random()*2-1)*RB;z=cz+(Math.random()*2-1)*RB;}
    if(x-cx>RB)x-=RB*2;else if(cx-x>RB)x+=RB*2;if(z-cz>RB)z-=RB*2;else if(cz-z>RB)z+=RB*2;if(y>cy+RH)y-=RH;
    rainPos[o]=x;rainPos[o+1]=y;rainPos[o+2]=z;rainPos[o+3]=x+wx;rainPos[o+4]=y-0.9-Wc.storm*0.3;rainPos[o+5]=z;}
  rainGeo.attributes.position.needsUpdate=true;}
// clima do Nordeste: maioria dos dias de sol; só alguns dias (~1 em 5) têm pancadas de chuva, que duram pouco
function rainyDay(d){const x=Math.sin(d*12.9898+78.233)*43758.5453;return x-Math.floor(x)<0.2;}
function randomWeather(){const d=typeof LIFE!=='undefined'?LIFE.day||0:0,rainy=rainyDay(d),r=Math.random();
  if(!rainy)return r<0.78?0:1;// sol (às vezes nublado)
  return r<0.3?0:r<0.55?1:r<0.9?2:3;}
function weatherSpan(i){return i===0?300+Math.random()*360:i===1?150+Math.random()*180:i===2?70+Math.random()*80:i===3?50+Math.random()*50:90;}
function updateWeather(dt,live){
  if(live){wTimer-=dt;if(wTimer<=0){const n=randomWeather();if(n===wIdx)wTimer=weatherSpan(n);else setWeather(n);}}
  const t=WEATHERS[wIdx],k=Math.min(1,dt*(wForce>0?0.5:0.07));if(wForce>0)wForce-=dt;
  Wc.cloud=lerp(Wc.cloud,t.cloud,k);Wc.rain=lerp(Wc.rain,t.rain,k);Wc.storm=lerp(Wc.storm,t.storm,k);Wc.fog=lerp(Wc.fog,t.fog,k);
  wet=Wc.rain>wet?lerp(wet,Wc.rain,Math.min(1,dt*0.15)):Math.max(Wc.rain,wet-dt*0.01);
  if(live&&Wc.storm>0.6){boltT-=dt;if(boltT<=0){boltT=5+Math.random()*10;flash=1;const near=Math.random();setTimeout(()=>{flash=Math.max(flash,0.8);},120);thunder(0.3+near*2,0.25+(1-near)*0.4);}}
  flash=Math.max(0,flash-dt*5);
  if(rainGain&&AC)rainGain.gain.setTargetAtTime(live?Wc.rain*(indoor?0.025:0.09):0,AC.currentTime,0.3);
  updateRain(dt);}

// ---------- dia / noite ----------
let tod=17.3;const DAY_LEN=600;
const C=h=>new THREE.Color(h);
const PAL={zenD:C(0x4a82d6),zenN:C(0x050a20),zenT:C(0x6a78b8),horD:C(0xc4dcf2),horT:C(0xffb47c),horN:C(0x111a3a),glowD:C(0xfff6dc),glowT:C(0xffc070),
  sunLo:C(0xffa060),sunHi:C(0xfff2e0),moon:C(0x8fa8e0),hemiD:C(0xa9c2f0),hemiN:C(0x2a3a6a),gndD:C(0x9a7454),gndN:C(0x14141e),
  greyD:C(0x9aa2ac),greyZ:C(0x7d8794),greyN:C(0x1c2028),fogD:C(0xc8ccd0),flash:C(0xe8ecff),rainD:C(0xdde6f2),rainN:C(0x7a88a8),
  cloudD:C(0xffffff),cloudN:C(0x3a4466),cEmD:C(0xfff4ea),cEmT:C(0xffb888),cEmN:C(0x141c34),sunDiscLo:C(0xff9a50),sunDiscHi:C(0xfff8dc)};
const hor=new THREE.Color(),zen=new THREE.Color(),glow=new THREE.Color(),col=new THREE.Color();
let envNight=0;
function updateEnv(){
  const th=(tod-6)/12*Math.PI;sunDir.set(-Math.cos(th),Math.sin(th),-0.45).normalize();moonDir.set(Math.cos(th),-Math.sin(th),-0.3).normalize();
  const h=sunDir.y,day=ss(-0.08,0.22,h),twi=ss(-0.22,0.02,h)*(1-ss(0.2,0.6,h)),night=1-day;envNight=night;
  hor.copy(PAL.horN).lerp(PAL.horD,day).lerp(PAL.horT,twi*0.9);zen.copy(PAL.zenN).lerp(PAL.zenD,day).lerp(PAL.zenT,twi*0.3);glow.copy(PAL.glowD).lerp(PAL.glowT,twi);
  const cl=Wc.cloud;
  hor.lerp(col.copy(PAL.greyN).lerp(PAL.greyD,day),cl*0.7);zen.lerp(col.copy(PAL.greyN).lerp(PAL.greyZ,day),cl*0.85);hor.lerp(col.copy(PAL.greyN).lerp(PAL.fogD,day),Wc.fog*0.8);
  tingirCeu();
  if(flash>0){hor.lerp(PAL.flash,flash*0.7);zen.lerp(PAL.flash,flash*0.6);}
  const ca=sky.geometry.attributes.color,gk=(0.85*day+0.6*twi)*(1-cl*0.8),ar=prepararDispersao(h,twi,day,gk,cl);
  for(let i=0;i<skyDirs.length;i++){const d=skyDirs[i];
    if(ar){corDoAr(d,col);if(d.y>0){col.lerp(zen,Math.pow(d.y,0.55));const s=Math.max(0,d.dot(sunDir));col.lerp(glow,Math.pow(s,6)*gk);}}
    else if(d.y<0)col.copy(hor);else{col.copy(hor).lerp(zen,Math.pow(d.y,0.55));const s=Math.max(0,d.dot(sunDir));col.lerp(PAL.horT,s*s*0.35*twi).lerp(glow,Math.pow(s,6)*gk);}
    ca.setXYZ(i,col.r,col.g,col.b);}
  ca.needsUpdate=true;scene.fog.color.copy(hor);scene.background.copy(hor);
  scene.fog.far=lerp(380,560,day)*lerp(1,0.32,Wc.rain)*lerp(1,0.17,Wc.fog);scene.fog.near=lerp(90,40,Math.max(Wc.rain*0.6,Wc.fog))*lerp(1,0.25,Wc.fog);
  if(h>-0.02){lightDir.copy(sunDir);sun.intensity=1.1*ss(-0.02,0.15,h)*lerp(1,0.78,ss(0.45,0.9,h));sun.color.copy(PAL.sunLo).lerp(PAL.sunHi,ss(0.05,0.6,h));}
  else{lightDir.copy(moonDir);sun.intensity=0.3*ss(0,0.2,moonDir.y);sun.color.copy(PAL.moon);}
  sun.intensity*=1-cl*0.72;
  hemi.intensity=lerp(0.22,0.62,day)*lerp(1,0.85,ss(0.45,0.9,h))*(1-cl*0.2)+flash*1.6;hemi.color.copy(PAL.hemiN).lerp(PAL.hemiD,day);hemi.groundColor.copy(PAL.gndN).lerp(PAL.gndD,day);
  tingirLuzes();
  amb.intensity=lerp(0.1,0.18,day)+cl*0.08*day;
  MAT.asphalt.color.setScalar(lerp(1,0.62,wet));MAT.asphalt.specular.setScalar(wet*0.45);MAT.sidewalk.color.setScalar(lerp(1,0.78,wet));
  rainMat.color.copy(PAL.rainN).lerp(PAL.rainD,day);rainMat.opacity=0.55+0.4*Wc.rain;
  const lightsOn=Math.max(1-ss(0.02,0.2,h),Wc.rain*0.75,Wc.fog*0.6);
  updateZecaLighting(lightsOn);acenderCasario(lightsOn);
  const winI=lerp(1.5,0.15,day)+twi*0.6;FACADES.forEach(m=>m.emissiveIntensity=winI);SHOPMATS.forEach(m=>m.emissiveIntensity=lerp(1.4,0.4,day)+twi*0.3);
  MAT.lamp.emissiveIntensity=lerp(0.25,1.8,lightsOn);MAT_HEAD.emissiveIntensity=lerp(0.6,1.6,lightsOn);MAT_TAIL.emissiveIntensity=lerp(0.9,1.5,lightsOn);
  glowMat.opacity=lightsOn*0.85;beamMat.opacity=lightsOn*0.55;
  const clear=1-Math.max(cl*0.95,Wc.fog);
  stars.material.opacity=(1-ss(-0.3,-0.02,h))*clear;
  sunSq.visible=sunGlow.visible=h>-0.07;sunSq.material.color.copy(PAL.sunDiscLo).lerp(PAL.sunDiscHi,ss(0,0.4,h));sunSq.material.opacity=clear;sunGlow.material.opacity=(0.3*twi+0.08*day)*clear;
  moonSq.visible=moonDir.y>-0.07;moonSq.material.opacity=lerp(0.35,1,night)*clear;
  cloudMat.color.copy(PAL.cloudN).lerp(PAL.cloudD,day).multiplyScalar(lerp(1,0.5,cl));cloudMat.emissive.copy(PAL.cEmN).lerp(PAL.cEmD,day).lerp(PAL.cEmT,twi*(1-cl)).multiplyScalar(lerp(1,0.45,cl));
  cloudMat.emissiveIntensity=lerp(0.6,0.35,day)+twi*0.25+flash*2;
  const cs=lerp(1,2.4,cl);clouds.forEach(c=>{c.scale.set(cs,lerp(1,1.6,cl),cs);c.position.y=lerp(c.userData.y,110,cl*0.6);});
  // dentro de um ambiente: luz de teto fixa e aconchegante
  if(indoor){hemi.intensity=0.72;hemi.color.set(0xfff4e6);hemi.groundColor.set(0x8a7060);amb.intensity=0.3;sun.intensity=0.5;sun.color.set(0xfff0dd);lightDir.set(0.25,1,0.35).normalize();}}
function clockText(){const hh=Math.floor(tod),mm=Math.floor((tod-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm-mm%5).padStart(2,'0');}
function placeSky(){sky.position.copy(camera.position);
  sunSq.position.copy(camera.position).addScaledVector(sunDir,900);sunSq.lookAt(camera.position);
  sunGlow.position.copy(camera.position).addScaledVector(sunDir,905);sunGlow.lookAt(camera.position);
  moonSq.position.copy(camera.position).addScaledVector(moonDir,900);moonSq.lookAt(camera.position);stars.position.copy(camera.position);}
