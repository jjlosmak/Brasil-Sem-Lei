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
function dialogCamera(dt){
  const {fc,a,b}=dcamPair(),kind=fc.shot||'ots';
  if(DCAM.dlg!==dlg){DCAM.dlg=dlg;DCAM.key='';DCAM.side=b?dcamPickSide(a,b):1;}
  const key=dlg.i+'|'+kind;
  if(key!==DCAM.key)DCAM.ch=dcamSolve(kind,fc,a,b);
  const sh=dcamBuild(DCAM.ch,fc,a,b);
  if(key!==DCAM.key){// corte seco
    DCAM.key=key;DCAM.t=0;DCAM.pos.copy(sh.pos);DCAM.look.copy(sh.look);DCAM.fov=sh.fov;camera.position.copy(sh.pos);lookCur.copy(sh.look);}
  else{DCAM.t+=dt;const f=1-Math.exp(-dt*4);DCAM.pos.lerp(sh.pos,f);DCAM.look.lerp(sh.look,f);DCAM.fov=lerp(DCAM.fov,sh.fov,f);}
  // aproximação lenta durante a fala (até 6%), dá vida sem chamar atenção
  const push=Math.min(0.06,DCAM.t*0.012);camera.position.copy(DCAM.pos).lerp(DCAM.look,push);if(camera.position.y<0.4)camera.position.y=0.4;
  lookCur.copy(DCAM.look);camera.lookAt(lookCur);
  if(Math.abs(camera.fov-DCAM.fov)>0.05){camera.fov=DCAM.fov;camera.updateProjectionMatrix();}
  cineOn=true;camInit=false;}
addEventListener('DOMContentLoaded',()=>{
  const base=updateCamera;
  updateCamera=function(dt){
    if(uiMode==='dialog'&&dlg&&!player.car&&typeof dlgFocus==='function'){dialogCamera(dt);return;}
    if(DCAM.dlg){DCAM.dlg=null;DCAM.key='';}
    return base.apply(this,arguments);};
});
