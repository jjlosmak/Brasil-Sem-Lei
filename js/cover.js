'use strict';
// =====================================================================================
//  COBERTURA E BALÍSTICA — uma só regra para toda bala do jogo.
//  O tiro de qualquer inimigo (capanga, segurança, polícia) percorre o mesmo traçado:
//  paredes/prédios (malhas "solid"), caixas estáticas do cenário (postes, contêineres,
//  muretas, bancas… registradas em COVER_ITEMS pelo inst()), carros (lataria + cabine)
//  e o chão. Se algo estiver entre a arma e o Lucas, a bala para ali, deixa marca e
//  pode ricochetear — não atravessa mais parede.
// =====================================================================================
const COVER={cell:8,grid:new Map(),boxes:[],done:0,stamp:1};
const _cvO=new THREE.Vector3(),_cvD=new THREE.Vector3(),_cvN=new THREE.Vector3(),_cvP=new THREE.Vector3(),_cvR=new THREE.Vector3();
// o que não segura bala: folhagem, vidro/transparências, pisos e faixas, peças minúsculas, coisas muito altas
function coverSkip(it){const y=it[1],sx=it[3],sy=it[4],sz=it[5],mat=it[7];
  if(!mat||mat.transparent||mat.visible===false)return true;
  if(typeof TEX!=='undefined'&&mat.map&&mat.map===TEX.leaves)return true;
  if(sy<0.12||Math.max(sx,sz)<0.06)return true;
  if(y+sy/2<0.4||y-sy/2>7)return true;
  return false;}
function coverIndex(){if(typeof COVER_ITEMS==='undefined'||COVER.done>=COVER_ITEMS.length)return;
  for(let i=COVER.done;i<COVER_ITEMS.length;i++){const it=COVER_ITEMS[i];if(coverSkip(it))continue;
    const ry=it[6],c=Math.cos(ry),s=Math.sin(ry),hx=it[3]/2,hz=it[5]/2,ex=Math.abs(c)*hx+Math.abs(s)*hz,ez=Math.abs(s)*hx+Math.abs(c)*hz;
    const b={x:it[0],z:it[2],hx,hz,y0:it[1]-it[4]/2,y1:it[1]+it[4]/2,c,s,ex,ez,st:0};
    const i0=Math.floor((b.x-ex)/COVER.cell),i1=Math.floor((b.x+ex)/COVER.cell),j0=Math.floor((b.z-ez)/COVER.cell),j1=Math.floor((b.z+ez)/COVER.cell);
    if((i1-i0+1)*(j1-j0+1)>64)continue;// placas de chão gigantes não são cobertura
    COVER.boxes.push(b);for(let a=i0;a<=i1;a++)for(let k=j0;k<=j1;k++){const key=a*100003+k;let l=COVER.grid.get(key);if(!l)COVER.grid.set(key,l=[]);l.push(b);}}
  COVER.done=COVER_ITEMS.length;}
// raio contra caixa orientada (girada só em Y). Devolve distância de entrada ou -1; normal em _cvN.
// Se a origem já está dentro da caixa, ignora (é a própria cobertura de quem atira).
function rayOBB(o,d,cx,cz,hx,hz,y0,y1,c,s,near,far){
  const ox=o.x-cx,oz=o.z-cz,lox=ox*c-oz*s,loz=ox*s+oz*c,ldx=d.x*c-d.z*s,ldz=d.x*s+d.z*c;
  let tmin=-Infinity,tmax=Infinity,ax=0;
  const slab=(o0,d0,lo,hi,axis)=>{if(Math.abs(d0)<1e-9){if(o0<lo||o0>hi){tmin=Infinity;}return;}
    let t1=(lo-o0)/d0,t2=(hi-o0)/d0,sg=-1;if(t1>t2){const t=t1;t1=t2;t2=t;sg=1;}
    if(t1>tmin){tmin=t1;ax=axis*sg;}if(t2<tmax)tmax=t2;};
  slab(lox,ldx,-hx,hx,1);slab(o.y,d.y,y0,y1,2);slab(loz,ldz,-hz,hz,3);
  if(tmin>tmax||tmax<0||tmin<0||tmin<near||tmin>far)return -1;
  const a=Math.abs(ax),sg=Math.sign(ax);let nx=0,ny=0,nz=0;if(a===1)nx=sg;else if(a===2)ny=sg;else nz=sg;
  _cvN.set(nx*c+nz*s,ny,-nx*s+nz*c);return tmin;}
// caixas estáticas ao longo do raio (grade espacial)
function coverBoxHit(o,d,far,near){coverIndex();near=near||0;const ex=o.x+d.x*far,ez=o.z+d.z*far,C=COVER.cell;
  const i0=Math.floor(Math.min(o.x,ex)/C),i1=Math.floor(Math.max(o.x,ex)/C),j0=Math.floor(Math.min(o.z,ez)/C),j1=Math.floor(Math.max(o.z,ez)/C);
  if((i1-i0+1)*(j1-j0+1)>400)return null;
  const st=++COVER.stamp;let best=far,bn=null;
  for(let a=i0;a<=i1;a++)for(let k=j0;k<=j1;k++){const l=COVER.grid.get(a*100003+k);if(!l)continue;
    for(const b of l){if(b.st===st)continue;b.st=st;const t=rayOBB(o,d,b.x,b.z,b.hx,b.hz,b.y0,b.y1,b.c,b.s,near,best);if(t>=0&&t<best){best=t;bn=(bn||new THREE.Vector3()).copy(_cvN);}}}
  return bn?{t:best,normal:bn}:null;}
// ---------- forma dos carros: lataria baixa + cabine (dá para se esconder do lado da cabine e atirar por cima do capô) ----------
const _cvBox=new THREE.Box3(),_cvBox2=new THREE.Box3(),_cvM=new THREE.Matrix4(),_cvInv=new THREE.Matrix4();
function carShape(v){if(v._shape)return v._shape;const P=v.parts,sp=typeof CAR_SPECS!=='undefined'?CAR_SPECS[v.type]:null;let sh;
  if(sp&&!P.moto){const W=sp.W/2,L=sp.L/2,low=sp.clr+sp.bh,top=low+sp.top,z0=(sp.wf+sp.zf)/2,z1=(sp.zr+sp.wr)/2;
    sh=[{x:0,z:0,hx:W,hz:L,y0:Math.max(0.12,sp.clr*0.5),y1:low},{x:0,z:(z0+z1)/2,hx:W*0.9,hz:Math.max(0.3,(z1-z0)/2),y0:low-0.05,y1:top}];}
  else{// ônibus, caminhões, motos e modelos sem perfil: caixa da lataria medida no próprio modelo
    _cvBox.makeEmpty();const g=P.group;g.updateMatrixWorld(true);_cvInv.copy(g.matrixWorld).invert();
    for(const m of(P.bodyMeshes||[])){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();_cvBox2.copy(m.geometry.boundingBox).applyMatrix4(_cvM.multiplyMatrices(_cvInv,m.matrixWorld));_cvBox.union(_cvBox2);}
    if(_cvBox.isEmpty())_cvBox.set(new THREE.Vector3(-0.95,0.2,-(P.L||4.5)/2),new THREE.Vector3(0.95,1.5,(P.L||4.5)/2));
    const b=_cvBox;sh=[{x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2,hx:(b.max.x-b.min.x)/2,hz:(b.max.z-b.min.z)/2,y0:Math.max(0.12,b.min.y),y1:b.max.y}];if(P.moto)sh[0].thin=true;}
  v._shape=sh;return sh;}
// raio contra um carro; devolve distância ou -1 (normal em _cvN)
function carRayHit(v,o,d,near,far){const sh=carShape(v),c=Math.cos(v.heading),s=Math.sin(v.heading);let best=-1;const n=new THREE.Vector3();
  for(const b of sh){const cx=v.pos.x+b.x*c+b.z*s,cz=v.pos.z-b.x*s+b.z*c;const t=rayOBB(o,d,cx,cz,b.hx,b.hz,v.pos.y+b.y0,v.pos.y+b.y1,c,s,near,far);
    if(t>=0&&(best<0||t<best)){best=t;n.copy(_cvN);}}
  if(best>=0)_cvN.copy(n);return best;}
// ---------- traçado completo de uma bala ----------
// opt: ignoreCar (carro de quem atira), skipNear (metros iniciais ignorados), keepPlayerCar
function bulletTrace(o,d,maxT,opt){opt=opt||{};const near=opt.skipNear||0;let best=maxT,kind=null,obj=null,raw=null;const nrm=new THREE.Vector3();
  rayC.set(o,d);rayC.near=near;rayC.far=maxT;const hs=rayC.intersectObjects(solid,false);rayC.near=0;
  if(hs.length){best=hs[0].distance;kind='solid';raw=hs[0];if(raw.face)nrm.copy(raw.face.normal).transformDirection(raw.object.matrixWorld);else nrm.copy(d).negate();}
  if(d.y<-0.001){const t0=(0.15-o.y)/d.y;if(t0>near&&t0<best){const gx=o.x+d.x*t0,gz=o.z+d.z*t0,gy=groundY(gx,gz),tg=(gy-o.y)/d.y;if(tg>near&&tg<best){best=tg;kind='ground';nrm.set(0,1,0);obj=null;}}}
  const cb=coverBoxHit(o,d,best,near);if(cb){best=cb.t;kind='box';nrm.copy(cb.normal);}
  const ex=o.x+d.x*best,ez=o.z+d.z*best,mnx=Math.min(o.x,ex)-6,mxx=Math.max(o.x,ex)+6,mnz=Math.min(o.z,ez)-6,mxz=Math.max(o.z,ez)+6;
  for(const v of vehicles){if(v===opt.ignoreCar||(v===player.car&&!opt.keepPlayerCar)||!v.parts||v.pos.x<mnx||v.pos.x>mxx||v.pos.z<mnz||v.pos.z>mxz)continue;
    if(v.parts.moto)continue;// moto não protege ninguém
    const t=carRayHit(v,o,d,near,best);if(t>=0&&t<best){best=t;kind='car';obj=v;nrm.copy(_cvN);}}
  if(!kind)return null;return{t:best,kind,obj,raw,normal:nrm,point:new THREE.Vector3().copy(o).addScaledVector(d,best)};}
function bulletBlocked(a,b,opt){_cvD.copy(b).sub(a);const l=_cvD.length();if(l<0.3)return false;_cvD.divideScalar(l);const tr=bulletTrace(a,_cvD,l-0.3,opt);return !!tr;}
// ---------- impacto e ricochete ----------
function ricochetSound(x,z,vol){if(vol<=0.01)return;beep(2300+Math.random()*900,0.07,'sine',vol);setTimeout(()=>beep(1300+Math.random()*500,0.12,'sine',vol*0.6),45);}
function bulletImpact(tr,d,shooter){const p=tr.point,vol=0.07*clamp(1-focusDist(p.x,p.z)/45,0.15,1);
  if(tr.kind==='car'&&tr.obj){sparks(p.x,p.y,p.z,6);const v=tr.obj;if(!v.dead){damageCar(v,2.5,false);}holeOnCar(v,_cvO.copy(p).addScaledVector(d,-0.6),d);}
  else{sparks(p.x,p.y,p.z,4);spawnFx('dust',p.x,p.y,p.z,tr.normal.x*1.5,0.6+tr.normal.y,tr.normal.z*1.5,0.45,0.18,0.25,2);
    if(tr.kind==='solid'&&tr.raw)holeFromHit(tr.raw);else bulletHole(p,tr.normal);}
  // ricochete: a bala desvia na superfície (ângulos rasantes ricocheteiam mais)
  const graze=1-Math.abs(d.dot(tr.normal));if(Math.random()<0.35+graze*0.5){_cvR.copy(d).addScaledVector(tr.normal,-2*d.dot(tr.normal));
    _cvR.x+=(Math.random()-0.5)*0.5;_cvR.y+=Math.random()*0.35;_cvR.z+=(Math.random()-0.5)*0.5;_cvR.normalize();
    _cvP.copy(p).addScaledVector(_cvR,2+Math.random()*4);tracer(p,_cvP,0xffe6a0);ricochetSound(p.x,p.z,vol);}}
// ---------- tiro de inimigo no Lucas ----------
// o: chance (0-1), dmg, col, vol, ignoreCar, skipNear, aimY (altura do alvo; padrão: corpo inteiro aleatório)
let enemyShotStats={fired:0,blocked:0,hit:0};
function enemyShot(from,o){o=o||{};enemyShotStats.fired++;const pc=player.car;
  const aim=new THREE.Vector3();if(pc)aim.set(pc.pos.x,1.0,pc.pos.z);else aim.set(player.pos.x,player.pos.y+(o.aimY!=null?o.aimY:0.95+Math.random()*0.6),player.pos.z);
  const hit=Math.random()<(o.chance==null?0.3:o.chance);if(!hit){aim.x+=(Math.random()-0.5)*2.6;aim.y+=(Math.random()-0.3)*1.3;aim.z+=(Math.random()-0.5)*2.6;}
  _cvD.copy(aim).sub(from);const dist=_cvD.length();if(dist<0.05)return{hit:false};_cvD.divideScalar(dist);const d=_cvD.clone();
  const reach=hit?Math.max(0,dist-0.35):dist+16;
  const tr=bulletTrace(from,d,reach,{ignoreCar:o.ignoreCar,skipNear:o.skipNear||0.25,keepPlayerCar:false});
  gunSound(o.vol==null?0.12:o.vol);
  if(tr&&(!hit||tr.t<dist-0.35)){tracer(from,tr.point,o.col||0xffc080);bulletImpact(tr,d);if(hit)enemyShotStats.blocked++;return{hit:false,blocked:hit,tr};}
  tracer(from,aim,o.col||0xffc080);if(hit){enemyShotStats.hit++;damagePlayer(o.dmg||6);return{hit:true};}
  return{hit:false};}
