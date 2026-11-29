// ---------- câmera de diálogo: plano e contraplano de cinema ----------
// Regras: eixo fixo entre Lucas e o interlocutor (a câmera não pula para o outro lado — regra dos 180°),
// corte seco entre falas (sem a câmera "voar" de um rosto ao outro), leve aproximação durante a fala,
// lente mais fechada nos closes, e teste de parede/poste para nunca filmar atrás de um obstáculo.
const DCAM={key:'',t:0,side:1,pos:new THREE.Vector3(),look:new THREE.Vector3(),fov:50,ray:new THREE.Raycaster(),v:new THREE.Vector3(),w:new THREE.Vector3()};
function dcamHead(e,h){return new THREE.Vector3(e.pos.x,(e.pos.y||0)+h,e.pos.z);}
let DCAM_OCC=[];
function dcamGather(a,b){// tudo que é visível e está perto da conversa (paredes, postes, colunas, carros, outras pessoas), menos os dois atores
  DCAM_OCC=[];const mx=a.pos.x,mz=a.pos.z,skip=new Set();[a,b].forEach(e=>{if(e&&e.group)e.group.traverse(o=>skip.add(o));});
  if(typeof busRiderModel!=='undefined'&&busRiderModel&&busRiderModel.group)busRiderModel.group.traverse(o=>skip.add(o));
  const c=DCAM.w;scene.traverseVisible(o=>{if(!(o.isMesh)||skip.has(o))return;const g=o.geometry;if(!g)return;if(o.isInstancedMesh){DCAM_OCC.push(o);return;}const m=o.material;if(m&&(Array.isArray(m)?false:(m.transparent&&m.opacity<0.6)))return;
    if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(!bs)return;c.copy(bs.center).applyMatrix4(o.matrixWorld);const sc=o.matrixWorld.getMaxScaleOnAxis(),r=bs.radius*sc;
    if(r>400)return;// céu, chão inteiro, mar
    if(Math.hypot(c.x-mx,c.z-mz)-r<14)DCAM_OCC.push(o);});}
function dcamClear(from,to){// distância livre de 'from' até 'to' (Infinity se nada no caminho)
  const d=DCAM.v.copy(to).sub(from),len=d.length();if(len<0.01)return Infinity;DCAM.ray.set(from,d.divideScalar(len));DCAM.ray.near=0.25;DCAM.ray.far=len;
  const h=DCAM.ray.intersectObjects(DCAM_OCC.length?DCAM_OCC:solid,false);return h.length?h[0].distance:Infinity;}
function dcamClearWalls(from,to){// só paredes de verdade (malhas grandes); postes, colunas e árvores (instanciados) podem passar na frente
  const d=DCAM.v.copy(to).sub(from),len=d.length();if(len<0.01)return Infinity;DCAM.ray.set(from,d.divideScalar(len));DCAM.ray.near=0.25;DCAM.ray.far=len;
  const h=DCAM.ray.intersectObjects(DCAM_OCC.length?DCAM_OCC:solid,false).filter(x=>!x.object.isInstancedMesh);return h.length?h[0].distance:Infinity;}
function dcamPair(){// a = Lucas, b = interlocutor (ou o próprio Lucas se for monólogo)
  const fc=dlgFocus();const other=fc.se===player?fc.le:fc.se;return{fc,a:player,b:other&&other!==player?other:null};}
function dcamPickSide(a,b){// lado do eixo com mais espaço livre
  const m=new THREE.Vector3((a.pos.x+b.pos.x)/2,(a.pos.y||0)+1.5,(a.pos.z+b.pos.z)/2),ux=b.pos.x-a.pos.x,uz=b.pos.z-a.pos.z,l=Math.hypot(ux,uz)||1;
  const free=s=>{const t=m.clone().add(new THREE.Vector3(-uz/l*s*4.5,0.2,ux/l*s*4.5));return Math.min(4.5,dcamClear(m,t));};
  const r=free(1),lft=free(-1);return lft>r+0.4?-1:1;}
// monta o plano: devolve {pos,look,fov} para um lado do eixo e um fator de distância
function dcamShot(kind,fc,a,b,side,k){
  if(!b){// monólogo: meio primeiro plano de 3/4 na frente do Lucas
    const ry=a.group.rotation.y,fx=-Math.sin(ry),fz=-Math.cos(ry),c=Math.cos(0.6*side),s=Math.sin(0.6*side),dx=fx*c-fz*s,dz=fz*c+fx*s;
    return{pos:new THREE.Vector3(a.pos.x+dx*2.4*k,(a.pos.y||0)+1.72,a.pos.z+dz*2.6*k),look:dcamHead(a,1.56),fov:40};}
  const ux0=b.pos.x-a.pos.x,uz0=b.pos.z-a.pos.z,l=Math.hypot(ux0,uz0)||1,ux=ux0/l,uz=uz0/l,nx=-uz*side,nz=ux*side;// n = lado da câmera
  if(kind==='wide'){// plano de conjunto: perpendicular ao eixo, os dois inteiros no quadro
    const mx=(a.pos.x+b.pos.x)/2,mz=(a.pos.z+b.pos.z)/2,D=(l*0.9+3.4)*k,y=(a.pos.y||0);
    return{pos:new THREE.Vector3(mx+nx*D,y+1.75,mz+nz*D),look:new THREE.Vector3(mx,y+1.15,mz),fov:46};}
  const S=kind==='react'?fc.le:fc.se,F=S===a?b:a;// S = quem está no quadro, F = quem está de costas/fora
  const sx=F.pos.x-S.pos.x,sz=F.pos.z-S.pos.z,sl=Math.hypot(sx,sz)||1,dx=sx/sl,dz=sz/sl;// direção S→F
  if(kind==='ots'){// por cima do ombro de F, no lado da câmera; S no terço oposto
    const back=1.9*k,sh=1.3;
    return{pos:new THREE.Vector3(F.pos.x+dx*back+nx*sh,(F.pos.y||0)+1.98,F.pos.z+dz*back+nz*sh),look:new THREE.Vector3(S.pos.x-nx*0.25,(S.pos.y||0)+1.62,S.pos.z-nz*0.25),fov:44};}
  // close / react: meio primeiro plano de 3/4, girado ~40° para fora do eixo no lado da câmera, lente fechada
  const ang=0.72,c=Math.cos(ang),s=Math.sin(ang),px=dx*c+nx*s,pz=dz*c+nz*s,D=2.7*k;
  return{pos:new THREE.Vector3(S.pos.x+px*D,(S.pos.y||0)+1.72,S.pos.z+pz*D),look:new THREE.Vector3(S.pos.x,(S.pos.y||0)+1.58,S.pos.z),fov:36};}
function dcamFits(sh){// visão livre do alvo até a câmera e um respiro de 0,45 m atrás dela (lente não encosta em parede/poste)
  const ext=DCAM.w.copy(sh.pos).sub(sh.look);ext.setLength(ext.length()+0.45).add(sh.look);return dcamClear(sh.look,ext.clone())===Infinity;}
function dcamSolve(kind,fc,a,b){// escolhe lado e distância uma vez por plano (no corte)
  dcamGather(a,b);
  for(const side of [DCAM.side,-DCAM.side])for(const k of [1,0.85,0.7]){const sh=dcamShot(kind,fc,a,b,side,k);if(dcamFits(sh))return{kind,side,k,pull:0};}
  for(const alt of kind==='wide'?['ots','close']:['wide'])for(const side of [DCAM.side,-DCAM.side]){const sh=dcamShot(alt,fc,a,b,side,1);if(dcamFits(sh))return{kind:alt,side,k:1,pull:0};}
  const sh=dcamShot(kind,fc,a,b,DCAM.side,1),free=dcamClear(sh.look,sh.pos);// quarto apertado: encosta antes do obstáculo
  return{kind,side:DCAM.side,k:1,pull:free===Infinity?0:Math.max(0.7,free-0.3)};}
function dcamBuild(ch,fc,a,b){const sh=dcamShot(ch.kind,fc,a,b,ch.side,ch.k);if(ch.k<1)sh.fov=2*Math.atan(Math.tan(sh.fov*Math.PI/360)/ch.k)*180/Math.PI;// mais perto = lente mais aberta, mesmo enquadramento
  if(ch.pull){sh.pos.sub(sh.look).setLength(ch.pull).add(sh.look);sh.fov=Math.min(62,sh.fov+12);}return sh;}
// ---------- plano a dois em órbita (sem corte seco) ----------
// Os dois personagens ficam sempre no quadro. A câmera fica do lado de quem ouve, mostrando o rosto de quem fala,
// e quando a fala troca de dono ela desliza em arco por fora do eixo (passando pelo plano lateral) até o outro lado.
// Quem fala ganha uma luz quente suave no rosto.
const DLIGHT=new THREE.PointLight(0xffe2b8,0,4.5,2);scene.add(DLIGHT);
function dorbitTarget(fc,a,b,kind){// ângulo (em volta do meio dos dois), raio, altura, viés do olhar e lente
  const mx=(a.pos.x+b.pos.x)/2,mz=(a.pos.z+b.pos.z)/2,ux=b.pos.x-a.pos.x,uz=b.pos.z-a.pos.z,l=Math.hypot(ux,uz)||1,side=DCAM.side;
  const nAng=Math.atan2(ux/l*side,-uz/l*side);// direção perpendicular ao eixo, do lado da câmera
  if(kind==='wide'||!fc.se||fc.se===fc.le)return{mx,mz,ang:nAng,r:l*0.9+3.6,h:1.8,bias:0.5,fov:46,l};
  const S=fc.se,F=S===a?b:a,toF=Math.atan2(F.pos.z-mz,F.pos.x-mx);// a câmera vai para o lado de quem ouve...
  const off=kind==='close'||kind==='react'?0.62:0.78;// ...girada para fora do eixo (no lado escolhido)
  let d=wrapAng(nAng-toF);const ang=toF+Math.sign(d||1)*off;
  return{mx,mz,ang,r:l*0.5+(kind==='close'||kind==='react'?2.3:2.9),h:1.72,bias:kind==='react'?0.38:0.66,fov:kind==='close'||kind==='react'?40:44,l,S,F};}
function dcamSeen(h,p){// cabeça, os dois lados do rosto e o peito livres (poste fino não pode esconder metade do personagem)
  const vx=p.x-h.x,vz=p.z-h.z,l=Math.hypot(vx,vz)||1,sx=-vz/l*0.32,sz=vx/l*0.32;
  for(const [ox,oy,oz] of[[0,0,0],[sx,0,sz],[-sx,0,-sz],[0,-0.55,0]]){if(dcamClear(new THREE.Vector3(h.x+ox,h.y+oy,h.z+oz),p)!==Infinity)return false;}return true;}
function dorbitAdjust(o,fc,a,b,y0){// escolhe, no começo da fala, um ângulo onde poste/coluna não tape quem fala (e, se der, quem ouve)
  const S=fc.se&&fc.se!==fc.le?fc.se:a,F=S===a?b:a,hs=new THREE.Vector3(S.pos.x,(S.pos.y||0)+1.55,S.pos.z),hf=new THREE.Vector3(F.pos.x,(F.pos.y||0)+1.55,F.pos.z);let fallback=null;
  for(const dOff of[0,0.28,-0.28,0.55,-0.55,0.85,-0.85,Math.PI,Math.PI+0.3,Math.PI-0.3,Math.PI+0.6,Math.PI-0.6])for(const rs of[1,0.82,1.2]){const p=dorbitPos(o,o.ang+dOff,o.r*rs,o.h,y0);
    if(!dcamSeen(hs,p))continue;const c={dOff,rs};if(dcamSeen(hf,p))return c;if(!fallback)fallback=c;}
  return fallback||{dOff:0,rs:1};}
function dorbitPos(o,ang,r,h,y0){return new THREE.Vector3(o.mx+Math.cos(ang)*r,y0+h,o.mz+Math.sin(ang)*r);}
function dialogCamera(dt){
  const {fc,a,b}=dcamPair(),kind=fc.shot||'ots';
  if(!b){// monólogo: meio primeiro plano suave
    const sh=dcamShot('close',fc,a,null,1,1);const f=1-Math.exp(-dt*3);if(DCAM.dlg!==dlg){DCAM.dlg=dlg;DCAM.pos.copy(sh.pos);DCAM.look.copy(sh.look);DCAM.fov=sh.fov;}
    DCAM.pos.lerp(sh.pos,f);DCAM.look.lerp(sh.look,f);DCAM.fov=lerp(DCAM.fov,sh.fov,f);camera.position.copy(DCAM.pos);lookCur.copy(DCAM.look);camera.lookAt(lookCur);
    if(Math.abs(camera.fov-DCAM.fov)>0.05){camera.fov=DCAM.fov;camera.updateProjectionMatrix();}DLIGHT.intensity=0;cineOn=true;camInit=false;return;}
  const y0=Math.min(a.pos.y||0,b.pos.y||0),o=dorbitTarget(fc,a,b,kind);
  if(DCAM.dlg!==dlg){DCAM.dlg=dlg;DCAM.side=dcamPickSide(a,b);const o2=dorbitTarget(fc,a,b,kind);DCAM.ang=o2.ang;DCAM.r=o2.r;DCAM.h=o2.h;DCAM.bias=o2.bias;DCAM.fov=o2.fov;DCAM.pull=0;dcamGather(a,b);DCAM.key='';}
  const key=dlg.i+'|'+kind;if(key!==DCAM.key){DCAM.key=key;DCAM.t=0;dcamGather(a,b);DCAM.adj=dorbitAdjust(o,fc,a,b,y0);}
  o.ang+=DCAM.adj.dOff;o.r*=DCAM.adj.rs;
  DCAM.t+=dt;
  // desliza: ângulo pelo caminho de fora (sem cruzar o eixo), raio/altura/lente amaciados
  const da=wrapAng(o.ang-DCAM.ang),k=1-Math.exp(-dt*2.6);DCAM.ang+=da*k;DCAM.r+=(o.r-DCAM.r)*k;DCAM.h+=(o.h-DCAM.h)*k;DCAM.bias+=(o.bias-DCAM.bias)*k;DCAM.fov+=(o.fov-DCAM.fov)*k;
  const S=o.S||fc.se||a,F=o.F||(S===a?b:a);
  const look=new THREE.Vector3(lerp(F.pos.x,S.pos.x,DCAM.bias),y0+1.45,lerp(F.pos.z,S.pos.z,DCAM.bias));
  let pos=dorbitPos(o,DCAM.ang,DCAM.r,DCAM.h,y0);
  // parede/poste no caminho: encosta a câmera antes do obstáculo (amaciado) e abre a lente
  const free=dcamClearWalls(look,pos.clone().sub(look).setLength(look.distanceTo(pos)+0.45).add(look)),want=free===Infinity?0:Math.max(1.2,free-0.5);
  DCAM.pull+=(want-DCAM.pull)*(1-Math.exp(-dt*(want&&(!DCAM.pull||want<DCAM.pull)?6:2.5)));
  let fov=DCAM.fov;if(DCAM.pull>0.05&&DCAM.pull<look.distanceTo(pos)){const full=look.distanceTo(pos);pos.sub(look).setLength(DCAM.pull).add(look);fov=Math.min(70,2*Math.atan(Math.tan(fov*Math.PI/360)*full/DCAM.pull)*180/Math.PI);}
  if(pos.y<0.4)pos.y=0.4;
  // leve aproximação durante a fala
  pos.lerp(look,Math.min(0.05,DCAM.t*0.01));
  camera.position.copy(pos);lookCur.copy(look);camera.lookAt(lookCur);if(Math.abs(camera.fov-fov)>0.05){camera.fov=fov;camera.updateProjectionMatrix();}
  // luz de destaque em quem fala (narrador: nenhuma)
  const pg=dlg.pages[dlg.i],spk=pg&&pg.who!=='narrador'?fc.se:null;
  if(spk){const fx=pos.x-spk.pos.x,fz=pos.z-spk.pos.z,fl=Math.hypot(fx,fz)||1;DLIGHT.position.set(spk.pos.x+fx/fl*0.9,(spk.pos.y||0)+1.9,spk.pos.z+fz/fl*0.9);DLIGHT.intensity+=((indoor?0.9:0.7)-DLIGHT.intensity)*Math.min(1,dt*6);}
  else DLIGHT.intensity+=(0-DLIGHT.intensity)*Math.min(1,dt*6);
  cineOn=true;camInit=false;}
addEventListener('DOMContentLoaded',()=>{
  const base=updateCamera;
  updateCamera=function(dt){
    if(uiMode==='dialog'&&dlg&&!player.car&&typeof dlgFocus==='function'){dialogCamera(dt);return;}
    if(DCAM.dlg){DCAM.dlg=null;DCAM.key='';}if(DLIGHT.intensity>0)DLIGHT.intensity=Math.max(0,DLIGHT.intensity-dt*3);
    return base.apply(this,arguments);};
});
