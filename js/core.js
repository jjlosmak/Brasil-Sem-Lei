'use strict';
// ===================== NÚCLEO: utilidades, renderizador, texturas, áudio =====================
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const wrapAng=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const ss2=t=>t*t*(3-2*t);
let seed=20261127;
function rnd(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const rr=(a,b)=>a+rnd()*(b-a),ri=(a,b)=>Math.floor(rr(a,b+1)),pick=a=>a[Math.floor(rnd()*a.length)];
const mpick=a=>a[Math.floor(Math.random()*a.length)];
const hex2rgb=h=>[(h>>16)&255,(h>>8)&255,h&255];
const V1=new THREE.Vector3(),V2=new THREE.Vector3(),V3=new THREE.Vector3(),V4=new THREE.Vector3(),V5=new THREE.Vector3();

// ---------- estado global ----------
let T=0,money=0,shownMoney=0,started=false,paused=false,locked=false,uiMode=null;
let wanted=0,heat=0,evade=0,bustT=0,crimeCD=0,shake=0,story=0;
let camYaw=0,camPitch=0.18,lastMouse=-10,aiming=false,mouseL=false,mouseR=false,hurtFade=0,knockT=0;
const keys={};

// ---------- renderizador ----------
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(1);
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xf1bf8e);scene.fog=new THREE.Fog(0xf1bf8e,90,560);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,0.2,1700);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
const sunDir=new THREE.Vector3(0.8,0.42,-0.5).normalize(),moonDir=new THREE.Vector3(),lightDir=new THREE.Vector3().copy(sunDir);
const hemi=new THREE.HemisphereLight(0xa9c2f0,0x9a7454,0.62);scene.add(hemi);
const amb=new THREE.AmbientLight(0xffe2c4,0.18);scene.add(amb);
const sun=new THREE.DirectionalLight(0xffd1a0,1.05);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:420});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.04;
scene.add(sun);scene.add(sun.target);

// ---------- mensagens ----------
// tira emoji dos avisos (fica só texto; estrelas ★ de procurado continuam)
function stripEmoji(t){return String(t).replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu,'').replace(/\s{2,}/g,' ').replace(/^[\s·:—-]+/,'').trim();}
let msgT=0;function showMsg(t){if(!t)return;t=stripEmoji(t);if(!t)return;const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=2.8;}
let bigT=0;function showBig(t,c){const b=$('big');b.textContent=stripEmoji(t);b.style.color=c||'#ff4b3a';b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');b.style.opacity=1;bigT=2.5;}

// ---------- áudio ----------
let AC=null,engOsc,engGain,sirOsc,sirGain,rainGain=null,noiseBuf=null;
function initAudio(){try{AC=new (window.AudioContext||window.webkitAudioContext)();
  engOsc=AC.createOscillator();engOsc.type='sawtooth';const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;engGain=AC.createGain();engGain.gain.value=0;
  engOsc.connect(lp);lp.connect(engGain);engGain.connect(AC.destination);engOsc.start();
  sirOsc=AC.createOscillator();sirOsc.type='square';const lp2=AC.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=1800;sirGain=AC.createGain();sirGain.gain.value=0;
  sirOsc.connect(lp2);lp2.connect(sirGain);sirGain.connect(AC.destination);sirOsc.start();
  const len=AC.sampleRate*2;noiseBuf=AC.createBuffer(1,len,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1400;f.Q.value=0.6;
  rainGain=AC.createGain();rainGain.gain.value=0;src.connect(f);f.connect(rainGain);rainGain.connect(AC.destination);src.start();}catch(e){AC=null;}}
function beep(f,d,type,vol){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.value=f;g.gain.setValueAtTime(vol||0.1,AC.currentTime);g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d+0.02);}
function noiseHit(delay,vol,freq,dur,rate){if(!AC||!noiseBuf)return;const t=AC.currentTime+delay;const src=AC.createBufferSource();src.buffer=noiseBuf;src.playbackRate.value=rate||1;
  const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f);f.connect(g);g.connect(AC.destination);src.start(t,Math.random()*1.2);src.stop(t+dur+0.05);}
function thunder(delay,vol){noiseHit(delay,vol,180,2.4);}

// ---------- texturas ----------
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function toTex(c){const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
function px(g,x,y,rgb,v){const k=1+(Math.random()-0.5)*v;g.fillStyle='rgb('+(clamp(rgb[0]*k,0,255)|0)+','+(clamp(rgb[1]*k,0,255)|0)+','+(clamp(rgb[2]*k,0,255)|0)+')';g.fillRect(x,y,1,1);}
function noiseRect(g,x,y,w,h,rgb,v){for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(g,x+i,y+j,rgb,v);}
function noiseTex(n,rgb,v,extra){const c=makeCanvas(n,n),g=c.getContext('2d');noiseRect(g,0,0,n,n,rgb,v);if(extra)extra(g,n);return toTex(c);}
// Reduz a fonte inteira, nunca deforma/corta um letreiro. Usa a caixa de tinta
// real (acentos e descendentes), preservando a margem e o aspecto das letras.
function fitSignText(g,text,w,h,maxSize,padX=4,padY=2,weight='900',family='"Arial Black", Arial'){
  let size=Math.max(1,Math.floor(maxSize)),m;
  g.textAlign='center';g.textBaseline='alphabetic';
  do {
    g.font=weight+' '+size+'px '+family;
    m=g.measureText(text);
    if(Math.max(m.width,2*m.actualBoundingBoxLeft,2*m.actualBoundingBoxRight)<=w-2*padX &&
       m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=h-2*padY)break;
  } while(--size>0);
  const y=(h+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  g.fillText(text,w/2,y);
  return {size,width:m.width,left:w/2-m.actualBoundingBoxLeft,right:w/2+m.actualBoundingBoxRight,
    top:y-m.actualBoundingBoxAscent,bottom:y+m.actualBoundingBoxDescent};
}
function textTex(text,w,h,bg,fg,opt){opt=opt||{};const c=makeCanvas(w,h),g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);
  if(opt.border){g.strokeStyle=opt.border;g.lineWidth=opt.bw||8;g.strokeRect(4,4,w-8,h-8);}
  g.fillStyle=fg;g.font=opt.font||('900 '+Math.floor(h*0.52)+'px "Arial Black", Arial');g.textAlign='center';g.textBaseline='middle';if(opt.fit)fitSignText(g,text,w,h,opt.fit,opt.bw+9,Math.min(12,h*.15));else g.fillText(text,w/2,h/2+2);
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
function glowTex(w,h,beam){const c=makeCanvas(w,h),g=c.getContext('2d');
  if(beam){const gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
    const side=g.createLinearGradient(0,0,w,0);side.addColorStop(0,'rgba(0,0,0,1)');side.addColorStop(0.3,'rgba(0,0,0,0)');side.addColorStop(0.7,'rgba(0,0,0,0)');side.addColorStop(1,'rgba(0,0,0,1)');
    g.globalCompositeOperation='destination-out';g.fillStyle=side;g.fillRect(0,0,w,h);}
  else{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(255,255,255,0.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}
  return new THREE.CanvasTexture(c);}
const GLOW_TEX=glowTex(64,64,false);
const TEX={
  paint:noiseTex(8,[242,242,242],0.12),
  asphalt:noiseTex(32,[64,64,68],0.22),
  sidewalk:noiseTex(16,[198,193,184],0.08,(g,n)=>{g.fillStyle='rgba(90,85,80,0.45)';g.fillRect(0,0,n,1);g.fillRect(0,0,1,n);}),
  grass:noiseTex(16,[92,158,62],0.35),
  leaves:noiseTex(16,[64,136,44],0.5,(g,n)=>{for(let i=0;i<14;i++)px(g,Math.random()*n|0,Math.random()*n|0,[30,70,25],0.3);}),
  trunk:noiseTex(16,[118,86,54],0.25,(g,n)=>{g.fillStyle='rgba(60,40,20,0.35)';for(let y=0;y<n;y+=4)g.fillRect(0,y,n,1);}),
  water:noiseTex(32,[46,98,150],0.16,(g,n)=>{for(let i=0;i<30;i++){g.fillStyle='rgba(255,225,180,0.35)';g.fillRect(Math.random()*n|0,Math.random()*n|0,2+Math.random()*3|0,1);}}),
  stone:noiseTex(16,[180,176,166],0.12,(g,n)=>{g.fillStyle='rgba(80,80,80,0.3)';g.fillRect(0,n/2,n,1);g.fillRect(0,0,n,1);g.fillRect(n/2,0,1,n/2);g.fillRect(0,n/2,1,n/2);}),
  roof:noiseTex(16,[124,120,116],0.2),
  camo:noiseTex(8,[90,110,60],0.1,(g,n)=>{for(let i=0;i<10;i++)noiseRect(g,Math.random()*n|0,Math.random()*n|0,2,2,mpick([[60,70,40],[140,130,90],[40,50,30]]),0.1);}),
};
const matCache={};
function M(color,tex,o){tex=tex||'paint';const key=color+'|'+tex+'|'+JSON.stringify(o||{});if(matCache[key])return matCache[key];
  return matCache[key]=new THREE.MeshLambertMaterial(Object.assign({color,map:TEX[tex]||null},o||{}));}
const MAT={
  asphalt:new THREE.MeshPhongMaterial({map:TEX.asphalt,shininess:45,specular:0x000000}),
  sidewalk:new THREE.MeshLambertMaterial({map:TEX.sidewalk}),
  grass:new THREE.MeshLambertMaterial({map:TEX.grass}),
  stone:new THREE.MeshLambertMaterial({map:TEX.stone}),
  roof:new THREE.MeshLambertMaterial({map:TEX.roof}),
  white:M(0xf4f4f4),yellow:M(0xf2c230),
  cornice:M(0xb0a99e,'stone'),ac:M(0xbdbdbd),tank:M(0xffffff,'trunk'),
  post:M(0x2a2c30),lamp:M(0xfff4d0,'paint',{emissive:0xffc860,emissiveIntensity:1}),
  trunk:M(0xffffff,'trunk'),leaves:M(0xffffff,'leaves'),palm:M(0xc8ff9a,'leaves'),
  fountainWater:M(0x5aa8e0,'paint',{emissive:0x1a4a7a,emissiveIntensity:0.6}),
  bench:M(0x8a5a32,'trunk'),
};

// ---------- geometria ----------
const geoCache={};
function G(w,h,d){const k=w+','+h+','+d;return geoCache[k]||(geoCache[k]=new THREE.BoxGeometry(w,h,d));}
function worldBox(sx,sy,sz,su,sv){su=su||1;sv=sv||su;
  const nx=Math.max(1,Math.ceil(sx/9)),nz=Math.max(1,Math.ceil(sz/9));
  const g=new THREE.BoxGeometry(sx,sy,sz,nx,1,nz),uv=g.attributes.uv;
  const faces=[[sz,sy,nz,1],[sz,sy,nz,1],[sx,sz,nx,nz],[sx,sz,nx,nz],[sx,sy,nx,1],[sx,sy,nx,1]];
  let k=0;
  for(const [w,h,u,v] of faces)for(let i=0;i<(u+1)*(v+1);i++,k++)uv.setXY(k,uv.getX(k)*w/su,uv.getY(k)*h/sv);
  return g;
}
let ancoraCenarioPorto=null;
function comAncoraPorto(x,z,build){
  const previous=ancoraCenarioPorto;
  ancoraCenarioPorto={x,z};
  try{return build();}
  finally{ancoraCenarioPorto=previous;}
}
function addMesh(geo,mat,x,y,z,cast,recv,parent){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast!==false;m.receiveShadow=recv!==false;(parent||scene).add(m);return ancoraCenarioPorto?objetoComAncoraPorto(m):m;}
function addSurface(...args){return superficiePorto(addMesh(...args));}
const unitBox=new THREE.BoxGeometry(1,1,1);
const unitBoxes=new Map([['1,1',unitBox]]);
const batches={};
// caixas estáticas também viram cobertura física para as balas (lidas por cover.js)
const COVER_ITEMS=[];
function inst(mat,x,y,z,sx,sy,sz,cast,ry,rx,surface=false){const nx=Math.max(1,Math.ceil(sx/9)),nz=Math.max(1,Math.ceil(sz/9)),size=nx+','+nz;
  COVER_ITEMS.push([x,y,z,sx,sy,sz,ry||0,mat]);
  if(!unitBoxes.has(size))unitBoxes.set(size,new THREE.BoxGeometry(1,1,1,nx,1,nz));
  const k=mat.uuid+(cast===false?'0':'1')+(surface?'S':'O')+size;
  const batch=batches[k]||(batches[k]={mat,geo:unitBoxes.get(size),cast:cast!==false,surface,items:[]});
  batch.items.push([x,y,z,sx,sy,sz,ry||0,rx||0,surface?null:ancoraCenarioPorto]);}
function instSurface(mat,x,y,z,sx,sy,sz,cast,ry,rx){inst(mat,x,y,z,sx,sy,sz,cast,ry,rx,true);}
function flushInst(parent){parent=parent||scene;const d=new THREE.Object3D();d.rotation.order='YXZ';
  for(const k in batches){const b=batches[k];if(!b.items.length)continue;
    const customAnchors=b.items.some(it=>it[8]);
    const geometry=customAnchors?b.geo.clone():b.geo;
    if(customAnchors){
      const anchors=new Float32Array(b.items.length*2);
      b.items.forEach(([x,,z,,,,,,anchor],i)=>{anchors[2*i]=anchor?.x??x;anchors[2*i+1]=anchor?.z??z;});
      geometry.setAttribute('portoAnchor',new THREE.InstancedBufferAttribute(anchors,2));
    }
    const im=new THREE.InstancedMesh(geometry,b.mat,b.items.length);
    if(b.surface)superficiePorto(im);
    else if(customAnchors)malhaComAncorasPorto(im);
    b.items.forEach((it,i)=>{d.position.set(it[0],it[1],it[2]);d.rotation.set(it[7],it[6],0);d.scale.set(it[3],it[4],it[5]);d.updateMatrix();im.setMatrixAt(i,d.matrix);});
    im.instanceMatrix.needsUpdate=true;im.castShadow=b.cast;im.receiveShadow=true;im.frustumCulled=false;
    // Only static regional batches without Porto deformation. r128 cannot
    // infer the real instance bounds. Preserve RNG and shared G geometry.
    if(!b.surface&&!customAnchors&&(parent===mapGroups.vila||parent===mapGroups.sertao))
      vilaVisualOnly(()=>cullingInstanciasEstaticasVila(im));
    parent.add(im);b.items=[];}}
// junta muitas caixas em uma única malha (2 materiais: fachada e telhado) = muito menos chamadas de desenho
function mergeBoxes(list,porto=false){const fa={p:[],n:[],u:[],a:[]},ro={p:[],n:[],u:[],a:[]};
  for(const it of list){const g=it.geo.toNonIndexed(),P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array;
    for(const gr of g.groups){const dst=(gr.materialIndex===2||gr.materialIndex===3)?ro:fa;
      for(let v=gr.start;v<gr.start+gr.count;v++){dst.p.push(P[v*3]+it.x,P[v*3+1]+it.y,P[v*3+2]+it.z);dst.n.push(N[v*3],N[v*3+1],N[v*3+2]);dst.u.push(U[v*2],U[v*2+1]);if(porto)dst.a.push(it.anchor?.x??it.x,it.anchor?.z??it.z);}}
    g.dispose();it.geo.dispose();}
  const geo=new THREE.BufferGeometry(),nF=fa.p.length/3,nR=ro.p.length/3;
  geo.setAttribute('position',new THREE.Float32BufferAttribute(fa.p.concat(ro.p),3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(fa.n.concat(ro.n),3));
  if(porto)geo.setAttribute('portoAnchor',new THREE.Float32BufferAttribute(fa.a.concat(ro.a),2));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(fa.u.concat(ro.u),2));geo.addGroup(0,nF,0);geo.addGroup(nF,nR,1);geo.computeBoundingSphere();geo.computeBoundingBox();return geo;}
