'use strict';
// ===================== ROTEIRO: a cena escrita como história =====================
// Uma cena é uma lista de passos, na ordem em que acontecem. Quem escreve diz quem faz o quê;
// este arquivo cuida de andar, dirigir, enquadrar e devolver o controle ao jogador.
//
//   encenar({
//     elenco:{policial:ator, carro:veiculo},          // o Lucas já está sempre em cena
//     marcas:{calcada:{x,z}},                          // lugares com nome
//     passos:[
//       {grita:'policial',texto:'Encosta!'},           // legenda curta, a cena continua
//       {dirige:'carro',ate:{x,z,h},plano:{de:'policial',para:'carro'}},
//       {desce:'lucas'},                               // sai do carro
//       {anda:'policial',ate:'lucas',dist:1.7},        // corre:true para correr
//       {vira:'lucas',para:'policial'},
//       {pose:'lucas',como:'confront',tempo:1},        // qualquer pose de animPerson
//       ['policial','Esse carro é teu?','confront'],   // fala: igual às missões; falas seguidas viram um diálogo só
//       {entra:'policial',em:'viatura'},               // entra no carro e assume o volante (ande até a porta antes)
//       {dirige:'viatura',ate:{x,z,h},ritmo:'arranca'},// 'arranca' sai acelerando, 'segue' mantém o ritmo; sem ritmo, o carro para no fim
//       {some:'policial'},                             // sai de cena (pessoa ou carro)
//       {faz:()=>{ ... }},                             // qualquer outra coisa
//     ],
//     fim:()=>{ ... }
//   });
//
// plano:{de,para} filma "para" por cima do ombro de "de"; plano:{segue:'x'} acompanha x; plano:{junta:['a','b']} mostra os dois.
// rosto:'relief' em qualquer passo muda a expressão de quem age (nomes em faces.js). Na fala, {reaction:'fear'} no fim é o rosto de quem escuta.
// Sem plano, a câmera acompanha quem está agindo. Espaço ou clique adianta o passo.
const ROT={cena:null,i:-1,t:0,passo:null,cam:null,fila:0};
const roteiroAtivo=()=>!!ROT.cena;
function rotQuem(n){return n==='lucas'?player:ROT.cena.elenco[n]||null;}
function rotLugar(p){if(typeof p!=='string')return p;const e=rotQuem(p);return e?e.pos:ROT.cena.marcas[p];}
function encenar(cena){
  if(ROT.cena||uiMode)return false;
  ROT.cena=Object.assign({elenco:{},marcas:{},fim:null},cena);ROT.i=-1;ROT.passo=null;ROT.cam=null;
  for(const e of Object.values(ROT.cena.elenco))if(e.group)ensureFace(e);
  exitLock();mouseL=mouseR=false;rotModo(true);rotProximo();return true;}
// entre uma fala e outra o modo é 'cena'; durante a fala, é o diálogo de sempre
function rotModo(on){uiMode=on?'cena':null;player.storyMotion=on;player.vel.set(0,0,0);document.body.classList.toggle('cena',on);letterbox(on);
  for(const e of Object.values(ROT.cena.elenco))if(e.group){e.storyMotion=on;if(!on)e.home={x:e.pos.x,z:e.pos.z,face:e.group.rotation.y};}}
function rotEncerrar(){const c=ROT.cena;if(!c)return null;rotModo(false);for(const e of Object.values(c.elenco))if(e.group){e.emo=null;e.talking=false;}ROT.cena=ROT.passo=ROT.cam=null;camInit=false;requestLock();return c;}
// Missão falhou no meio: fecha a cena sem chamar o fim.
function roteiroCancelar(){if(!ROT.cena)return;if(dlg){const c=ROT.cena;c.cancelada=true;closeDialog(null);}rotEncerrar();}
function rotProximo(){
  const c=ROT.cena;if(!c)return;ROT.i++;ROT.t=0;const p=ROT.passo=c.passos[ROT.i];
  if(!p){rotEncerrar();if(c.fim)c.fim();return;}
  if(Array.isArray(p)){// junta as falas seguidas num diálogo só
    const falas=[];while(Array.isArray(c.passos[ROT.i]))falas.push(c.passos[ROT.i++]);ROT.i--;
    const outro=falas.map(f=>rotQuem(f[0])).find(e=>e&&e!==player)||player;
    rotModo(false);const atores={};for(const n in c.elenco)if(c.elenco[n].group&&c.elenco[n].group.visible)atores[n]=c.elenco[n];
    openDialog(outro,falas,null,atores);c.dialogo=dlg;return;}
  const e=ROT.ator=rotQuem(p.anda||p.dirige||p.vira||p.pose||p.desce||p.some||p.grita||p.entra);
  if(p.rosto&&e.group)e.emo=p.rosto;
  if(p.desce){const v=e.car;if(v){v.speed=0;player.storyMotion=false;exitCar();player.storyMotion=true;player.vel.set(0,0,0);player.group.position.copy(player.pos);}}
  if(p.some){if(e.group)removePed(e);else{e.giroflex=false;removeVehicle(e);}delete c.elenco[p.some];}
  if(p.entra){const v=rotQuem(p.em);v.sozinho=true;assignDriverFromPed(v,e);v.driver=true;removePed(e);delete c.elenco[p.entra];}
  if(p.grita)sayLine(e.name||'',null,p.texto,'#8fb4ff');
  if(p.faz)p.faz();
  if(p.dirige){const v=e,a=p.ate;ROT.curva={x0:v.pos.x,z0:v.pos.z,h0:v.heading,d:Math.max(1,Math.hypot(a.x-v.pos.x,a.z-v.pos.z)),ate:a};ROT.dur=p.ritmo==='arranca'?clamp(ROT.curva.d/6,1.2,5):p.ritmo?ROT.curva.d/Math.max(6,v.speed):clamp(ROT.curva.d/4.2,1.2,6);}
  else if(p.anda){const a=rotLugar(p.ate),d=Math.max(0,Math.hypot(a.x-e.pos.x,a.z-e.pos.z)-(p.dist||0));ROT.vel=p.vel||(p.corre?5:1.5);ROT.dur=d/ROT.vel+4;ROT.preso=0;}
  else ROT.dur=p.tempo!=null?p.tempo:p.grita?1.4:p.vira?.45:p.pose?1:p.desce?.5:p.entra?.6:0;
  if(p.plano||p.anda||p.dirige||p.desce)rotFilmar(p.plano||{segue:p.anda||p.dirige||p.desce});
  if(!ROT.dur&&!p.anda)rotProximo();}
const rotVirar=(e,ry,dt,v)=>{e.group.rotation.y+=wrapAng(ry-e.group.rotation.y)*Math.min(1,dt*(v||8));};
// Passo a passo de quem anda: desvia de parede e, se ficar preso, vai direto para a marca.
function rotAndar(e,a,dist,vel,dt,corre){
  const dx=a.x-e.pos.x,dz=a.z-e.pos.z,d=Math.hypot(dx,dz);if(d<=(dist||0)+.06)return true;
  let ux=dx/d,uz=dz/d;const anda=Math.min(vel*dt,d-(dist||0));
  if(!cenaFree(e.pos.x+ux*.5,e.pos.z+uz*.5,.3))for(const g of [.5,-.5,1,-1,1.5,-1.5]){const c=Math.cos(g),s=Math.sin(g),vx=ux*c-uz*s,vz=ux*s+uz*c;if(cenaFree(e.pos.x+vx*.6,e.pos.z+vz*.6,.3)){ux=vx;uz=vz;break;}}
  e.pos.x+=ux*anda;e.pos.z+=uz*anda;e.pos.y=groundY(e.pos.x,e.pos.z);rotVirar(e,Math.atan2(-ux,-uz),dt);e.group.position.copy(e.pos);
  animPerson(e,dt,{speed:vel,run:!!corre});return false;}
function rotDirigir(v,dt){const c=ROT.curva,a=c.ate,t=Math.min(1,ROT.t/ROT.dur),ritmo=ROT.passo.ritmo,k=ritmo==='arranca'?t*t:ritmo?t:1-(1-t)*(1-t),L=c.d*.9,f0=[-Math.sin(c.h0),-Math.cos(c.h0)],f1=[-Math.sin(a.h),-Math.cos(a.h)];
  const h1=2*k*k*k-3*k*k+1,h2=k*k*k-2*k*k+k,h3=-2*k*k*k+3*k*k,h4=k*k*k-k*k,x=h1*c.x0+h2*L*f0[0]+h3*a.x+h4*L*f1[0],z=h1*c.z0+h2*L*f0[1]+h3*a.z+h4*L*f1[1];
  const dx=x-v.pos.x,dz=z-v.pos.z,d=Math.hypot(dx,dz);if(d>.004)v.heading+=wrapAng(Math.atan2(-dx,-dz)-v.heading)*Math.min(1,dt*10);if(t>.85)v.heading+=wrapAng(a.h-v.heading)*Math.min(1,dt*8);
  v.speed=t<1||ritmo?d/Math.max(dt,1e-3):0;v.pos.set(x,groundY(x,z),z);if(t>=1)v.heading=a.h;v.mesh.rotation.y=v.heading;if(player.car===v)player.pos.copy(v.pos);return t>=1;}
function rotAtualizar(dt){
  const c=ROT.cena;if(!c)return;
  if(c.dialogo){if(dlg===c.dialogo)return;c.dialogo=null;if(uiMode)return;rotModo(true);ROT.cam=null;rotProximo();return;}
  const p=ROT.passo;if(!p)return;ROT.t+=dt;const e=ROT.ator;let fim=ROT.t>=ROT.dur;
  if(p.dirige)fim=rotDirigir(e,dt);
  else if(p.anda){fim=rotAndar(e,rotLugar(p.ate),p.dist,ROT.vel,dt,p.corre);if(!fim&&ROT.t>ROT.dur){rotChegar();fim=true;}}
  else if(p.vira){const a=rotLugar(p.para);rotVirar(e,Math.atan2(-(a.x-e.pos.x),-(a.z-e.pos.z)),dt,10);}
  // todo mundo que não está agindo continua vivo: respira e segura a pose do momento
  for(const o of [player,...Object.values(c.elenco)]){if(!o.group||!o.group.visible||o===player&&player.car)continue;if(p.pose&&o===e)o.rotPose=p.como;if((p.anda)&&o===e){o.rotPose=null;continue;}animPerson(o,dt,{speed:0,pose:o.rotPose||'none'});}
  if(p.grita)e.rotPose=p.como||e.rotPose||null;
  if(fim)rotProximo();}
function rotChegar(){const p=ROT.passo,e=ROT.ator,a=rotLugar(p.ate),dx=e.pos.x-a.x,dz=e.pos.z-a.z,l=Math.hypot(dx,dz)||1,d=Math.min(l,p.dist||0);
  e.pos.set(a.x+dx/l*d,0,a.z+dz/l*d);e.pos.y=groundY(e.pos.x,e.pos.z);e.group.position.copy(e.pos);}
function roteiroAdiantar(){const p=ROT.passo;if(!ROT.cena||dlg||!p||ROT.t<.35)return;if(p.anda)rotChegar();else ROT.t=Math.max(ROT.t,ROT.dur);if(p.anda)rotProximo();}
registrarSistema('roteiro',rotAtualizar);

// ---------- câmera ----------
// Procura, em volta do assunto, o primeiro ângulo em que ninguém fica tapado, e acompanha a partir dele.
function rotFilmar(pl){ROT.cam={pl,desc:null,idade:9};}
const rotAltura=e=>e.group?1.55*(e.group.scale.y||1):.9;
function rotAssunto(pl){const q=n=>rotQuem(n)||{pos:ROT.cena.marcas[n]};return pl.junta?pl.junta.map(q):pl.para?[q(pl.para),q(pl.de)]:[q(pl.segue)];}
function rotPlano(pl,as,ang,k){const A=as[0],y=A.pos.y||0;
  if(pl.para){const D=as[1],dx=D.pos.x-A.pos.x,dz=D.pos.z-A.pos.z,b=Math.atan2(dz,dx)+ang,r=(pl.dist||2.6)*k;
    return{pos:new THREE.Vector3(D.pos.x+Math.cos(b)*r,(D.pos.y||0)+2.05,D.pos.z+Math.sin(b)*r),look:new THREE.Vector3(lerp(A.pos.x,D.pos.x,.25),y+1.15,lerp(A.pos.z,D.pos.z,.25)),fov:46};}
  if(as[1]){const B=as[1],mx=(A.pos.x+B.pos.x)/2,mz=(A.pos.z+B.pos.z)/2,d=Math.hypot(A.pos.x-B.pos.x,A.pos.z-B.pos.z),b=Math.atan2(B.pos.z-A.pos.z,B.pos.x-A.pos.x)+Math.PI/2+ang,r=(d*.95+3.2)*k;
    return{pos:new THREE.Vector3(mx+Math.cos(b)*r,y+1.8,mz+Math.sin(b)*r),look:new THREE.Vector3(mx,y+1.05,mz),fov:44};}
  const h=A.group?A.group.rotation.y:A.heading||0,b=h+ang,r=(A.group?3.9:7.5)*k;
  return{pos:new THREE.Vector3(A.pos.x-Math.sin(b)*r,y+(A.group?1.75:2.4),A.pos.z-Math.cos(b)*r),look:new THREE.Vector3(A.pos.x,y+(A.group?1.15:.8),A.pos.z),fov:44};}
function rotServe(sh,as){for(const e of as){if(!e.group&&!e.mesh)continue;const h=new THREE.Vector3(e.pos.x,(e.pos.y||0)+rotAltura(e),e.pos.z);
    if(dcamClear(h,sh.pos)!==Infinity)return false;const p=h.clone().project(cineProj(sh));if(p.z>1||Math.abs(p.x)>.9||Math.abs(p.y)>.85)return false;}
  return true;}
function rotReunir(as){const g=e=>e&&(e.group?e:{pos:e.pos,group:e.mesh});dcamGather(g(as[0]),g(as[1]));}
function cenaCamera(dt){const c=ROT.cam;if(!c)return;const as=rotAssunto(c.pl);c.idade+=dt;
  if(!c.desc||c.idade>.4){c.idade=0;scene.updateMatrixWorld(true);rotReunir(as);const cur=c.desc&&rotPlano(c.pl,as,c.desc.ang,c.desc.k);
    if(!cur||!rotServe(cur,as)){let achou=null;const angs=c.pl.para?[.42,-.42,.75,-.75,1.1,-1.1]:as[1]?[0,Math.PI,.4,-.4,Math.PI+.4,Math.PI-.4,.8,-.8]:[.6,-.6,1,-1,1.5,-1.5,2.2,-2.2,.2];
      busca:for(const k of [1,1.25,.8])for(const ang of angs)if(rotServe(rotPlano(c.pl,as,ang,k),as)){achou={ang,k};break busca;}
      c.falhou=!achou;if(achou||!c.desc){c.desc=achou||{ang:angs[0],k:1};c.sh=null;}}}
  const alvo=rotPlano(c.pl,as,c.desc.ang,c.desc.k);
  if(!c.sh)c.sh=alvo;else{const k=1-Math.exp(-dt*7);c.sh.pos.lerp(alvo.pos,c.pl.fixo?0:k);c.sh.look.lerp(alvo.look,k);}
  camera.position.copy(c.sh.pos);lookCur.copy(c.sh.look);olharCidade(lookCur);if(Math.abs(camera.fov-c.sh.fov)>.05){camera.fov=c.sh.fov;camera.updateProjectionMatrix();}cineOn=true;camInit=false;}
