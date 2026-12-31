'use strict';
// ===================== GABRIELA (experimento) =====================
// Namorada do Lucas. Por enquanto ela só passeia na calçada perto da casa dele, para testar corpo, andar e rosto; a entrada dela na história vem depois.
const GABI={corpo:null,ped:null,pontos:null,vez:0,espera:0,oi:0};
// Ela anda com o andar feminino que o Je escolheu (assets/modelos/andar-feminino.js), no ritmo em que ele foi gravado.
// O jeito abaixo vale para a corrida, que ainda é a do Lucas ajustada. Ele segue o que os estudos do andar medem nas mulheres (Bruening 2015 e 2020): passo mais curto e mais rápido, bacia que sobe,
// desce e gira mais, braço mais solto, empurrão maior da ponta do pé, e tronco e cabeça mais firmes que os do homem.
const JEITO_GABRIELA={passo:.92,quadril:.092,giro:.095,desloca:.022,linha:.055,braco:1,cotovelo:.14,abre:.05,balanco:.075,ombros:.035,firme:.5,ponta:.13,postura:-.035,parado:gabrielaParada,andar:ANDAR_FEMININO,abrePes:.014,ergue:.13};
const _gab1=new THREE.Vector3(),_gab2=new THREE.Vector3();
// Parada, ela joga o peso numa perna, apoia a mão na cintura e de vez em quando ajeita o cabelo.
function gabrielaParada(p,R,w,dt){
  const {G,P,rep,nome:n,corpo:C}=R,k=C.tam;R.t=(R.t||0)+dt;
  const ciclo=R.t%17,mao=ss2(clamp((ciclo-1)/1,0,1))*(1-ss2(clamp((ciclo-8.6)/1,0,1))),cab=ss2(clamp((ciclo-10.4)/.9,0,1))*(1-ss2(clamp((ciclo-13.4)/.9,0,1)));
  const q=ss2(clamp((ciclo-.2)/1.4,0,1))*(1-ss2(clamp((ciclo-8.8)/1.6,0,1)))*2-1,resp=Math.sin(R.t*1.9);   // +1: peso na perna direita
  P[0].x+=.019*k*q*w;P[0].y-=.0015*k*w;P[0].z+=.004*k*w;
  girar(G[n.bacia],EIXO_Z,.085*q*w);girar(G[n.coluna],EIXO_Z,-.02*q*w);girar(girar(G[n.peito],EIXO_Z,-.055*q*w),EIXO_X,(.02+.010*resp)*w);
  girar(G[n.cabeca],EIXO_Z,.05*q*w);juntasDaGente(R);
  // os pés ficam no chão; a perna solta dobra um pouco para a frente
  for(const [s,l] of [['_d',1],['_e',-1]]){const solta=clamp(-l*q,0,1),pe=n['pe'+s];_gab1.copy(rep[pe]);_gab1.x-=l*.012*k;_gab1.z-=.055*k*solta;_gab1.x+=l*.010*k*solta;_gab1.y+=.004*k*solta;
    dobrarAte(R,n['coxa'+s],n['canela'+s],pe,_gab1,_gab2.set(l*(.10+.35*solta),0,-1).normalize(),w);
    G[pe].slerp(_ge_q.setFromAxisAngle(EIXO_Y,-l*(.12+.22*solta)).multiply(_ge_q2.setFromAxisAngle(EIXO_X,-.14*solta)),w);G[n['dedos'+s]].slerp(_ge_q.setFromAxisAngle(EIXO_Y,-l*(.12+.22*solta)),w);}
  juntasDaGente(R);
  // mão esquerda na cintura
  if(mao*w>.002){_gab1.copy(P[n.bacia]).add(_gab2.set(-.158,.060,-.012).multiplyScalar(k).applyQuaternion(G[n.bacia]));dobrarAte(R,n.braco_e,n.antebraco_e,n.mao_e,_gab1,_gab2.set(-1,.1,.55).normalize(),mao*w);
    G[n.mao_e].slerp(_ge_q.copy(G[n.antebraco_e]),mao*w);}
  // mão direita ajeita o cabelo
  if(cab*w>.002){const mexe=Math.sin(R.t*3.2)*.012;_gab1.copy(P[n.cabeca]).add(_gab2.set(.150,.055+mexe,-.040+mexe).multiplyScalar(k).applyQuaternion(G[n.cabeca]));
    dobrarAte(R,n.braco_d,n.antebraco_d,n.mao_d,_gab1,_gab2.set(1,-.7,-.35).normalize(),cab*w);G[n.mao_d].slerp(_ge_q.copy(G[n.antebraco_d]),cab*w);
    girar(G[n.cabeca],EIXO_Z,-.10*cab*w);girar(G[n.cabeca],EIXO_X,-.05*cab*w);}
}
// um pedaço de calçada livre perto da casa do Lucas: o trecho reto mais comprido em volta
function calcadaLivre(cx,cz,raio){
  const livre=(x,z)=>groundY(x,z)>.1&&!colliders.some(b=>x>b.minX-.7&&x<b.maxX+.7&&z>b.minZ-.7&&z<b.maxZ+.7)&&!props.some(q=>Math.hypot(q.home.x-x,q.home.z-z)<.9);let m=null;
  for(const eixo of ['x','z'])for(let u=-raio;u<=raio;u+=.5){let ini=null;for(let t=-raio;t<=raio+.5;t+=.5){const x=eixo==='x'?cx+t:cx+u,z=eixo==='x'?cz+u:cz+t,ok=t<=raio&&livre(x,z);
    if(ok&&ini===null)ini=t;if(!ok&&ini!==null){const c=Math.min(t-.5-ini,12),nota=c-Math.abs(u)*.25-Math.abs(ini+c/2)*.1;if(c>=5&&(!m||nota>m.nota)){const g=d=>eixo==='x'?{x:cx+d,z:cz+u}:{x:cx+u,z:cz+d};m={nota,pontos:[g(ini+.3),g(ini+c-.3)]};}ini=null;}}}
  return m&&m.pontos;
}
function aplicarGabriela(ligado){
  if(ligado){if(!GABI.corpo)GABI.corpo=abrirGente(MODELO_GABRIELA);return;}
  if(GABI.ped){despirGente(GABI.ped);removePed(GABI.ped);GABI.ped=null;}
}
function cuidarDaGabriela(){
  if(!GABI.corpo.pronto||!started)return;
  if(curMap!=='porto'){if(GABI.ped){despirGente(GABI.ped);removePed(GABI.ped);GABI.ped=null;}return;}
  if(!GABI.ped){
    const c=SHOPS_AT.house;GABI.pontos=GABI.pontos||calcadaLivre(c.x,c.z,24);if(!GABI.pontos)return;const [a,b]=GABI.pontos;
    const p=GABI.ped=spawnPed(a.x,a.z,{role:'npc',home:{x:a.x,z:a.z,face:Math.atan2(-(b.x-a.x),-(b.z-a.z))},look:{skin:0xc98a5e,shirt:0xffffff,pants:0x34558a,shoes:0x2e8b57,hair:0x2a1712,hairStyle:'longo',hat:null,beard:null,shirtPat:'liso'}});
    p.npcId='gabriela';p.name='Gabriela';p.velCasa=1.2;GABI.vez=0;GABI.espera=6;
  }
  const p=GABI.ped,dt=clamp(T-(GABI.T||T),0,.1);GABI.T=T;if(!peds.includes(p)){despirGente(p);GABI.ped=null;return;}
  vestirGente(p,GABI.corpo,JEITO_GABRIELA);
  // vai e volta; com o Lucas por perto, ela para, olha para ele e sorri
  const d=player.car?99:Math.hypot(player.pos.x-p.pos.x,player.pos.z-p.pos.z),perto=d<4.5,chegou=Math.hypot(p.home.x-p.pos.x,p.home.z-p.pos.z)<.45;
  if(perto){if(!GABI.oi&&!chegou){p.home.x=p.pos.x;p.home.z=p.pos.z;}if(GABI.oi===0)GABI.oi=.01;GABI.oi+=dt;p.faceOverride=Math.atan2(-(player.pos.x-p.pos.x),-(player.pos.z-p.pos.z));p.wave=GABI.oi<1.8;p.animo='happy';GABI.espera=Math.max(GABI.espera,3);}
  else{p.faceOverride=null;p.wave=false;p.animo=null;if(d>9)GABI.oi=0;if(chegou&&(GABI.espera-=dt)<0){GABI.vez^=1;const g=GABI.pontos[GABI.vez],o=GABI.pontos[GABI.vez^1];p.home={x:g.x,z:g.z,face:Math.atan2(-(o.x-g.x),-(o.z-g.z))};GABI.espera=9+Math.random()*9;}}
}
