'use strict';
// ===================== GPS "estilo Waze" =====================
// Por cima do GPS do celular (phone.js) e de todas as camadas de rota (malha, Beira-Mar, ruas):
//  - a rota nasce no carro e anda com ele (a linha é aparada a cada quadro, nunca fica para trás);
//  - leva em conta para onde o carro está apontando: se a rota mandaria voltar de ré pela contramão,
//    tenta sair pelo próximo cruzamento à frente e só manda dar a volta quando isso for mesmo mais curto;
//  - se o jogador sai da rota, recalcula na hora ("Recalculando…");
//  - mostra a próxima manobra (vire à direita/esquerda em X m), a distância e o tempo estimado;
//  - linha azul com contorno e setas no minimapa (amarela quando é objetivo de missão).
const GPSN={full:[],key:'',reT:0,offT:0,recalc:0,turn:null,eta:0,dest:null};
function gpsnHeading(){return player.car?player.car.heading:player.group.rotation.y;}
function gpsnLen(P){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);return L;}
// projeta o ponto no trecho a–b: devolve t (0..1), ponto e distância
function gpsnProj(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz;let t=l2?((p.x-a.x)*dx+(p.z-a.z)*dz)/l2:0;t=Math.max(0,Math.min(1,t));const x=a.x+dx*t,z=a.z+dz*t;return{t,x,z,d:Math.hypot(p.x-x,p.z-z)};}
// trecho da rota mais perto do jogador (procura só no começo, para não "pular" para uma volta lá na frente)
function gpsnNearest(P,p,look){let best=null;const n=Math.min(P.length-1,look||12);for(let i=0;i<n;i++){const q=gpsnProj(p,P[i],P[i+1]);if(!best||q.d<best.d-0.01)best=Object.assign(q,{i});}return best;}
// direção inicial da rota (primeiro ponto a pelo menos 6 m)
function gpsnStartDir(P,from){for(let i=1;i<P.length;i++){const dx=P[i].x-from.x,dz=P[i].z-from.z,l=Math.hypot(dx,dz);if(l>6)return{x:dx/l,z:dz/l};}return null;}
// próximo cruzamento da malha à frente do carro, na mesma rua (só em Porto Dourado)
function gpsnNodeAhead(f,fx,fz){if(typeof NODES==='undefined'||regionOf(f.x,f.z)!=='porto')return -1;let bi=-1,bd=1e9;
  for(let i=0;i<NODES.length;i++){const n=NODES[i],dx=n.x-f.x,dz=n.z-f.z,ahead=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(ahead<3||ahead>140||side>9)continue;if(ahead<bd){bd=ahead;bi=i;}}return bi;}
const GPSN_UTURN=110;   // "custo" em metros de dar a volta no meio da rua
function gpsnRoute(f,T_){const base=routePoints({x:f.x,z:f.z},{x:T_.x,z:T_.z});if(!player.car||!base||base.length<2)return base;
  const h=gpsnHeading(),fx=-Math.sin(h),fz=-Math.cos(h),d0=gpsnStartDir(base,f);
  if(!d0||d0.x*fx+d0.z*fz>-0.35)return base;   // a rota já sai para a frente (ou de lado): segue
  const k=gpsnNodeAhead(f,fx,fz);if(k<0)return base;
  const N=NODES[k],alt=[{x:f.x,z:f.z}].concat(routePoints({x:N.x,z:N.z},{x:T_.x,z:T_.z}));
  return gpsnLen(alt)<gpsnLen(base)+GPSN_UTURN?alt:base;}
// apara a rota no ponto em que o jogador está: a linha começa sempre embaixo do carro
function gpsnTrim(P,f){if(!P||P.length<2)return{path:P||[],off:0};const q=gpsnNearest(P,f,24);const out=[{x:f.x,z:f.z}];
  if(q.d>1.5)out.push({x:q.x,z:q.z});for(let i=q.i+1;i<P.length;i++)out.push(P[i]);return{path:out,off:q.d,seg:q.i};}
// próxima manobra: primeira curva de mais de 35° ao longo da rota
function gpsnClean(P){const o=[];for(const p of P){const q=o[o.length-1];if(!q||Math.hypot(p.x-q.x,p.z-q.z)>1.2)o.push(p);}return o;}
function gpsnTurn(P){P=gpsnClean(P);let acc=0;for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1];const l1=Math.hypot(b.x-a.x,b.z-a.z),l2=Math.hypot(c.x-b.x,c.z-b.z);acc+=l1;if(l1<0.5||l2<0.5)continue;
    const ux=(b.x-a.x)/l1,uz=(b.z-a.z)/l1,vx=(c.x-b.x)/l2,vz=(c.z-b.z)/l2,dot=ux*vx+uz*vz,cr=ux*vz-uz*vx;
    if(dot<0.82){if(acc<4)continue;const sharp=dot<-0.5;return{dist:acc,dir:sharp?'u':cr>0?'r':'l'};}}return null;}
function gpsnFmt(L){return L>950?(L/1000).toFixed(1).replace('.',',')+' km':Math.max(10,Math.round(L/10)*10)+' m';}
const GPSN_ARROW={r:'↱',l:'↰',u:'⤸',s:'↑'},GPSN_TXT={r:'Vire à direita',l:'Vire à esquerda',u:'Faça o retorno',s:'Siga em frente'};
function gpsnHud(T_){const el=$('gpsHud');if(!el)return;if(!gps.label||indoor){el.style.display='none';return;}
  const t=GPSN.turn,min=Math.max(1,Math.round(GPSN.eta/60)),rec=GPSN.recalc>0;
  el.classList.toggle('auto',!!gps.auto);
  el.innerHTML=(rec?'<div class="gn-rec">🔄 Recalculando rota…</div>':'')+
    '<div class="gn-row"><span class="gn-ar">'+(t&&t.dist<260?GPSN_ARROW[t.dir]:GPSN_ARROW.s)+'</span><span class="gn-tx">'+
    (t&&t.dist<260?GPSN_TXT[t.dir]+' em <b>'+gpsnFmt(t.dist)+'</b>':'Siga em frente'+(t?' por <b>'+gpsnFmt(t.dist)+'</b>':''))+'</span></div>'+
    '<div class="gn-dest">'+(T_.via?'🛣 '+T_.via+' → ':'')+(gps.auto?'◎ ':'🏁 ')+T_.name+' · '+gpsnFmt(gps.dist)+' · '+min+' min</div>';
  el.style.display='block';}
document.addEventListener('DOMContentLoaded',()=>{
  const css=document.createElement('style');css.textContent=`
   #gpsHud{border-left:none!important;border-radius:12px!important;padding:8px 12px!important;background:rgba(14,22,38,.92)!important;box-shadow:0 4px 14px rgba(0,0,0,.45);min-width:210px}
   #gpsHud .gn-row{display:flex;align-items:center;gap:10px}#gpsHud .gn-ar{font-size:30px;line-height:1;color:#33c3ff;width:30px;text-align:center}
   #gpsHud.auto .gn-ar{color:#ffd000}#gpsHud .gn-tx{font:600 15px 'Segoe UI',Arial}#gpsHud .gn-tx b{color:#9fe4ff}#gpsHud.auto .gn-tx b{color:#ffe680}
   #gpsHud .gn-dest{font:500 12px 'Segoe UI',Arial;color:#b9c6d6;margin-top:4px;border-top:1px solid rgba(255,255,255,.12);padding-top:4px}
   #gpsHud .gn-rec{font:700 12px 'Segoe UI',Arial;color:#ffb347;margin-bottom:4px}`;document.head.appendChild(css);});

// o updateGps original continua decidindo o destino (alvo do jogador, missão, viagem); aqui só trocamos o cálculo da linha
updateGps=function(dt){const auto=missionTargetPos()||storyTargetPos();
  const T_=gps.target&&gps.target.map===curMap?gps.target:gps.target?travelFor(gps.target):auto?{x:auto.x,z:auto.z,name:'Objetivo',auto:true}:null;
  const el=$('gpsHud');
  if(!T_){gps.path=[];gps.label='';GPSN.full=[];GPSN.key='';if(el)el.style.display='none';return;}
  const f=focusPos();
  if(gps.target&&gps.target.map===curMap&&Math.hypot(f.x-gps.target.x,f.z-gps.target.z)<7){showMsg('🧭 Você chegou: '+gps.target.name);beep(880,0.08,'sine',0.06);gps.target=null;gps.path=[];gps.label='';GPSN.full=[];GPSN.key='';if(el)el.style.display='none';return;}
  const key=curMap+'|'+Math.round(T_.x)+'|'+Math.round(T_.z);
  GPSN.reT-=dt;GPSN.recalc=Math.max(0,GPSN.recalc-dt);
  let fresh=key!==GPSN.key||GPSN.full.length<2;
  let tr=fresh?null:gpsnTrim(GPSN.full,f);
  // saiu da rota: recalcula (no máximo a cada 1,2 s)
  const lim=player.car?13:9;
  // passou da curva (a linha mandaria voltar para trás do carro): também conta como sair da rota
  let back=false;if(tr&&player.car&&Math.abs(player.car.speed||0)>3&&tr.off>3.5){const h=gpsnHeading(),d=gpsnStartDir(tr.path,f);back=!!d&&d.x*-Math.sin(h)+d.z*-Math.cos(h)<-0.2;}
  if(back)GPSN.recalc=Math.max(GPSN.recalc,0.4);
  if(tr&&(tr.off>lim||back)){GPSN.offT+=dt;if(GPSN.offT>(back?0.2:0.35)&&GPSN.reT<(back?4.5:3.8)){fresh=true;GPSN.recalc=2.2;beep(520,0.06,'sine',0.05);}}else GPSN.offT=0;
  if(!fresh&&GPSN.reT<=0)fresh=true;   // revisão de rotina: pega um caminho melhor se apareceu
  if(fresh){GPSN.full=gpsnRoute(f,T_)||[];GPSN.key=key;GPSN.reT=5;GPSN.offT=0;tr=gpsnTrim(GPSN.full,f);
    // não "esquecer" o trecho já aparado: guarda a rota a partir do jogador
    GPSN.full=tr.path.slice();}
  else if(tr.seg>0){GPSN.full=GPSN.full.slice(tr.seg);}   // descarta o que já ficou para trás
  gps.path=tr.path;gps.dist=gpsnLen(gps.path);gps.auto=!!T_.auto;GPSN.dest=T_;
  GPSN.turn=gpsnTurn(gps.path);
  const v=player.car?Math.max(9,Math.abs(player.car.speed||0)):(typeof BUS!=='undefined'&&BUS.rider?9:1.6);
  GPSN.eta=gps.dist/v;
  gps.label=(T_.via?'🛣 '+T_.via+' → ':'🧭 ')+T_.name+' · '+gpsnFmt(gps.dist);
  gpsnHud(T_);};

// linha no minimapa: contorno escuro, miolo azul (amarelo para missão) e setinhas no sentido da rota
drawGpsRoute=function(){if(!gps.path.length||indoor)return;const g=mmc;g.save();g.lineCap='round';g.lineJoin='round';
  const pts=[];caminhoTraçado(gps.path,curMap,p=>pts.push({x:mx(p.x),y:mz(p.z)}));if(pts.length<2){g.restore();return;}
  const line=()=>{g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);};
  const core=gps.auto?'#ffd000':'#2fb8ff',edge=gps.auto?'#5a4300':'#0b3b66';
  line();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=15;g.stroke();
  g.strokeStyle=edge;g.lineWidth=12;g.stroke();g.strokeStyle=core;g.lineWidth=8;g.stroke();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2.5;g.stroke();
  // setas a cada ~34 px de caminho
  g.fillStyle='#fff';let acc=14;
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<0.01)continue;const ang=Math.atan2(b.y-a.y,b.x-a.x);
    while(acc<l){const x=a.x+(b.x-a.x)*acc/l,y=a.y+(b.y-a.y)*acc/l;g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(3.5,0);g.lineTo(-2.5,-3);g.lineTo(-1,0);g.lineTo(-2.5,3);g.closePath();g.fill();g.restore();acc+=34;}
    acc-=l;}
  // bandeira no destino
  const e=pts[pts.length-1];g.fillStyle=edge;g.beginPath();g.arc(e.x,e.y,8,0,7);g.fill();g.fillStyle=core;g.beginPath();g.arc(e.x,e.y,5.5,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(e.x,e.y,2.2,0,7);g.fill();
  g.restore();};

// destino novo (celular, mapa, missão): rota nova na hora
{const sg0=setGps;setGps=function(){GPSN.key='';GPSN.full=[];return sg0.apply(this,arguments);};}
