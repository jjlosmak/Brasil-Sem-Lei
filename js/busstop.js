'use strict';
// ===================== PONTO DE ÔNIBUS VIVO + COLISÃO ENTRE PESSOAS =====================
// Quem espera o ônibus senta no banco ou fica em pé, mexendo no celular, lendo um livro ou só olhando a rua.
// Com chuva, quem está descoberto corre para debaixo do abrigo ou da árvore mais perto (ou abre o guarda-chuva).
// Colisão: ninguém atravessa ninguém (inclusive o jogador), nem lixeira/hidrante, e quem está parado não é empurrado.
const TREE_POS=[];
{const _tree=tree;tree=function(x,z){TREE_POS.push({x,z,n:0});return _tree.apply(this,arguments);};}
const WAITERS=new Set(),HOLD={a:0.5,e:1.3};
function stopShelter(st){return st&&st.sh&&st.sh.seats?st.sh:null;}
function underRoof(sh,x,z){return sh&&sh.roofMin&&x>sh.roofMin.x+0.15&&x<sh.roofMax.x-0.15&&z>sh.roofMin.z+0.15&&z<sh.roofMax.z-0.15;}
function makeHeld(kind){const g=new THREE.Group();
  if(kind==='phone'){addMesh(G(0.1,0.18,0.03),M(0x15171c),0,0,0,false,false,g);addMesh(new THREE.PlaneGeometry(0.085,0.155),M(0x6aa8ff,'paint',{emissive:0x2a6ad0,emissiveIntensity:0.9}),0,0,0.017,false,false,g);g.position.set(0.02,-0.12,0.08);g.rotation.set(-1.1,0,0);}
  else{const cov=M([0x8e2b2b,0x1f4e79,0x2e7d32,0x6a1b9a][Math.random()*4|0]);for(const s of[-1,1]){const h=new THREE.Group();h.rotation.y=s*0.35;h.position.x=s*0.005;g.add(h);
      addMesh(G(0.15,0.21,0.015),cov,s*0.075,0,0,false,false,h);addMesh(G(0.14,0.2,0.02),M(0xf6f1e2),s*0.075,0,0.012,false,false,h);}
    g.position.set(-0.1,-0.14,0.1);g.rotation.set(-1.0,0,0);}
  return g;}
function waiterProps(p,act){if(p.heldItem){p.heldItem.parent&&p.heldItem.parent.remove(p.heldItem);p.heldItem=null;}p.waitAct=act;
  if((act==='phone'||act==='book')&&typeof animateDailyAction!=='function'){p.heldItem=makeHeld(act);(p.hand||p.handL).add(p.heldItem);}
  if(!act&&typeof animateDailyAction==='function'&&p._daily)animateDailyAction(p,0,{daily:null});}
function releaseWaiter(p){p.tries=0;p.badSpots=null;p.badTrees=null;if(p.waitSeat){p.waitSeat.used=null;p.waitSeat=null;}if(p.waitSpot){p.waitSpot.used=null;p.waitSpot=null;}if(p.waitTree){p.waitTree.n=Math.max(0,p.waitTree.n-1);p.waitTree=null;}
  waiterProps(p,null);p.stopMove=null;WAITERS.delete(p);}
// enche o ponto: banco primeiro (às vezes), depois em pé na calçada; cada um com uma atividade
function fillStopLive(st){if(st.wait.length||focusDist(st.sh.x,st.sh.z)>75||Math.random()<0.35)return;const sh=stopShelter(st),n=1+Math.floor(Math.random()*4);
  for(let i=0;i<n;i++){let x,z,face=Math.atan2(st.o.x,st.o.z),seat=null,spot=null;
    const free=sh?sh.seats.filter(s=>!s.used):[];
    if(sh&&free.length&&Math.random()<0.6){seat=free[Math.random()*free.length|0];x=seat.x;z=seat.z;face=seat.face;}
    else{const side=Math.random()<0.5?-1:1,al=side*(3.7+Math.random()*1.6),ofs=-(0.1+Math.random()*0.7);// em pé ao lado do abrigo, virado para a rua (-o é o lado da rua)
      x=st.sh.x+st.dir.x*al+st.o.x*ofs;z=st.sh.z+st.dir.z*al+st.o.z*ofs;
      face=Math.atan2(st.o.x,st.o.z)+(Math.random()-0.5)*1.2;}
    const p=spawnPed(x,z);p.hold=true;p.state='static';p.home={x,z,face};p.busWait=st.k;st.wait.push(p);
    if(seat){seat.used=p;p.waitSeat=seat;}p.waitStop=st;const r=Math.random();waiterProps(p,r<0.45?'phone':r<0.65?'book':'idle');WAITERS.add(p);}}
function seatPose(p,dt){const s=p.waitSeat;p.pos.set(s.x,0.02,s.z);p.group.position.copy(p.pos);p.group.rotation.y=s.face;animPerson(p,dt,{speed:0,pose:'sit'});}
function holdArms(p){if(!p.heldItem)return;const two=p.waitAct==='book';
  if(p.armR){p.armR.rotation.x=HOLD.a;p.armR.rotation.z=0.12;}if(p.elbowR){p.elbowR.rotation.x=HOLD.e;p.elbowR.rotation.z=0;}
  if(two){if(p.armL){p.armL.rotation.x=HOLD.a;p.armL.rotation.z=-0.12;}if(p.elbowL){p.elbowL.rotation.x=HOLD.e;p.elbowL.rotation.z=0;}}
  if(p.head)p.head.rotation.x=0.35;}
// chuva: quem está descoberto procura abrigo
function rainCover(p,st){if(p.waitSeat||p.stopMove||p.covered)return;const sh=stopShelter(st);
  if(sh&&underRoof(sh,p.pos.x,p.pos.z)){p.covered=true;return;}
  let tgt=null;const spots=sh?sh.spots.filter(s=>!s.used):[];
  if(spots.length){let bd=1e9;for(const s of spots){const d=Math.hypot(s.x-p.pos.x,s.z-p.pos.z);if(d<bd){bd=d;tgt=s;}}goSpot(p,tgt);}
  else{let best=null,bd=12;for(const t of TREE_POS){if(t.n>=3)continue;const d=Math.hypot(t.x-p.pos.x,t.z-p.pos.z);if(d<bd){bd=d;best=t;}}
    if(best){best.n++;p.waitTree=best;const a=best.n*2.1+Math.random(),r=0.75;p.stopMove={x:best.x+Math.cos(a)*r,z:best.z+Math.sin(a)*r,run:true};}
    else if(typeof setUmbrella==='function'){setUmbrella(p,true);p.umb=true;}}
  p.covered=true;}
function waiterStuck(p){// caminho bloqueado (poste, lixeira): tenta outro lugar coberto, depois árvore, depois guarda-chuva
  const st=p.waitStop,sh=stopShelter(st);p.stopMove=null;p.tries=(p.tries||0)+1;if(p.waitSpot){(p.badSpots||(p.badSpots=new Set())).add(p.waitSpot);p.waitSpot.used=null;p.waitSpot=null;}
  if(p.waitTree){p.waitTree.n=Math.max(0,p.waitTree.n-1);(p.badTrees||(p.badTrees=new Set())).add(p.waitTree);p.waitTree=null;}
  if(p.tries>4){if(typeof setUmbrella==='function'){setUmbrella(p,true);p.umb=true;}return;}
  const spots=sh?sh.spots.filter(s=>!s.used&&!(p.badSpots&&p.badSpots.has(s))):[];
  if(spots.length&&p.tries<3){let tgt=null,bd=1e9;for(const s of spots){const d=Math.hypot(s.x-p.pos.x,s.z-p.pos.z);if(d<bd){bd=d;tgt=s;}}goSpot(p,tgt);return;}
  let best=null,bd=12;for(const t of TREE_POS){if(t.n>=3||(p.badTrees&&p.badTrees.has(t)))continue;const d=Math.hypot(t.x-p.pos.x,t.z-p.pos.z);if(d<bd){bd=d;best=t;}}
  if(best){best.n++;p.waitTree=best;const a=best.n*2.1+Math.random(),r=0.75;p.stopMove={x:best.x+Math.cos(a)*r,z:best.z+Math.sin(a)*r,run:true};}
  else if(typeof setUmbrella==='function'){setUmbrella(p,true);p.umb=true;}}
function goSpot(p,s){const sh=stopShelter(p.waitStop);s.used=p;p.waitSpot=s;// entra pela frente aberta do abrigo
  const u=(s.x-sh.x)*sh.tx+(s.z-sh.z)*sh.tz,wx=sh.x+sh.tx*u+sh.dx*(sh.D/2+0.3),wz=sh.z+sh.tz*u+sh.dz*(sh.D/2+0.3);p.stopMove={x:wx,z:wz,run:true,then:{x:s.x,z:s.z,run:true}};}
function moveWaiter(p,dt){const m=p.stopMove,dx=m.x-p.pos.x,dz=m.z-p.pos.z,d=Math.hypot(dx,dz),sp=m.run?3.4:1.4;
  if(m.best===undefined||d<m.best-0.05){m.best=d;m.st=0;}else if((m.st+=dt)>0.6){waiterStuck(p);return;}
  if(d<0.12&&m.then){p.stopMove=m.then;return;}
  if(d<0.12){p.stopMove=null;const st=p.waitStop;p.home={x:m.x,z:m.z,face:st?Math.atan2(st.o.x,st.o.z):p.group.rotation.y};p.pos.x=m.x;p.pos.z=m.z;return;}
  const k=Math.min(d,sp*dt);p.pos.x+=dx/d*k;p.pos.z+=dz/d*k;p.group.position.copy(p.pos);p.group.rotation.y=Math.atan2(-dx,-dz);p.home={x:p.pos.x,z:p.pos.z,face:p.group.rotation.y};
  animPerson(p,dt,{speed:sp,run:m.run});}
function updateWaiters(dt){const raining=typeof Wc!=='undefined'&&(Wc.rain||0)>0.3;
  for(const p of WAITERS){const st=p.waitStop;
    if(!peds.includes(p)||!st||!st.wait.includes(p)||p.down>0||p.flee>0){releaseWaiter(p);continue;}// embarcou, fugiu ou caiu
    if(raining)rainCover(p,st);else{p.covered=false;p.tries=0;}
    if(p.stopMove&&!p.waitSeat)moveWaiter(p,dt);
    if(!p.group.visible)continue;// longe da câmera: só a lógica
    if(p.waitSeat)seatPose(p,dt);
    if(typeof animateDailyAction==='function'){if(p.waitAct==='phone'||p.waitAct==='book')animateDailyAction(p,dt,{daily:p.waitAct});}else holdArms(p);}}
// ---------- colisão: corpo de cada pessoa é um objeto ----------
function pedBodies(dt){const R=0.36,list=peds.filter(p=>p.group.visible&&!p.inside&&!p.inCar&&p.down<=0&&!p.storyMotion);
  const fixed=p=>p.state==='sit'||p.state==='static'||p.hold||p.waitSeat;
  for(let i=0;i<list.length;i++){const a=list[i];for(let j=i+1;j<list.length;j++){const b=list[j];const dx=a.pos.x-b.pos.x,dz=a.pos.z-b.pos.z;if(Math.abs(dx)>2*R||Math.abs(dz)>2*R)continue;
      if(a.state==='chat'&&b.state==='chat')continue;const d=Math.hypot(dx,dz)||0.01,pen=2*R-d;if(pen<=0)continue;const fa=fixed(a),fb=fixed(b);if(fa&&fb)continue;
      const ka=fa?0:fb?1:0.5,kb=fb?0:fa?1:0.5;a.pos.x+=dx/d*pen*ka;a.pos.z+=dz/d*pen*ka;b.pos.x-=dx/d*pen*kb;b.pos.z-=dz/d*pen*kb;}}
  if(!player.car&&player.group.visible&&!indoor)for(const p of list){if(fixed(p))continue;const dx=p.pos.x-player.pos.x,dz=p.pos.z-player.pos.z;if(Math.abs(dx)>0.8||Math.abs(dz)>0.8)continue;const d=Math.hypot(dx,dz)||0.01,pen=0.74-d;if(pen>0){p.pos.x+=dx/d*pen;p.pos.z+=dz/d*pen;}}
  for(const pr of props){if(pr.state!=='idle')continue;for(const p of list){if(fixed(p))continue;const dx=p.pos.x-pr.home.x,dz=p.pos.z-pr.home.z,r=pr.r+0.3;if(Math.abs(dx)>r||Math.abs(dz)>r)continue;const d=Math.hypot(dx,dz)||0.01;if(d<r){p.pos.x+=dx/d*(r-d);p.pos.z+=dz/d*(r-d);}}}
  for(const p of list)if(!fixed(p))p.group.position.x=p.pos.x,p.group.position.z=p.pos.z;}
addEventListener('DOMContentLoaded',()=>{
  if(typeof fillStop==='function')fillStop=fillStopLive;
  const up=updatePhone;updatePhone=function(dt){updateWaiters(dt);pedBodies(dt);return up.apply(this,arguments);};
});
