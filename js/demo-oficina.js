'use strict';
// Piloto exclusivo da demo. Os carros/lifts e minigame são os mesmos da
// oficina; checkpoints só orientam, não deslocam carro, jogador ou trânsito.
// Grupos de recuos comprovados na Baixada, prioridade por ritmo.
// O terceiro carro é sempre de luxo: é ele que faz o policial desconfiar do Lucas.
const DW_CARRO_DE_LUXO={type:'sports',color:0x7a1220};
const DW_FAULTS=[[[101,110,34]],[[34,32,30],[110,111,101]],[[8,9,10],[34,33,32],[101,22,20],[110,111]]];
const DW_FAULT_TEXT=[
  ['Uma braçadeira vibrou. Pare no recuo.','Reaperte a braçadeira'],
  ['A mangueira soltou no encaixe. Pare no recuo.','Reaperte o encaixe da mangueira'],
  ['Ainda tem folga na fixação. Pare no recuo.','Ajuste a fixação'],
  ['Um suporte ficou frouxo. Pare no recuo.','Ajuste o suporte']
];
const dwDist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function dwClear(x,z,r){return !colliders.some(b=>circleAABB(x,z,r,b));}
function dwStop(pts,i,v){
  const p=pts[i],a=pts[i-1],b=pts[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),fx=dx/l,fz=dz/l,rx=-fz,rz=fx;
  const heading=Math.atan2(-fx,-fz),wide=Math.max(1.2,vHalfW(v)+.15),half=Math.max(3,vLen(v)/2+.35);
  for(const off of [6.3,7.1,8,9,10,11]){
    const x=p.x+rx*off,z=p.z+rz*off,exit={x:x-rx*2.1,z:z-rz*2.1};
    if(!dwClear(exit.x,exit.z,.5)||trafficRoad(exit.x,exit.z))continue;
    let safe=true;const ys=[];
    for(let q=-half;q<=half+.01;q+=.5){
      const xx=x+fx*q,zz=z+fz*q;
      if(!dwClear(xx,zz,wide))safe=false;
      for(const w of [-wide,0,wide]){
        const u=xx+rx*w,vz=zz+rz*w;
        if(trafficRoad(u,vz))safe=false;ys.push(groundY(u,vz));
      }
    }
    if(Math.max(...ys)-Math.min(...ys)>.35)safe=false;
    for(let d=1.5;d<=off;d+=.3)for(const t of [-half,0,half])if(!dwClear(p.x+rx*d+fx*t,p.z+rz*d+fz*t,wide))safe=false;
    if(safe)return {kind:'fault',x,z,h:heading,r:.9,index:i,grade:Math.max(...ys)-Math.min(...ys)};
  }
  return null;
}
function dwPlan(r,i){
  const road=RUAS.vila.find(x=>x.name==='Baixada da Feira');
  if(!road)return null;const pts=road.points.slice().reverse(),faults=new Map();
  for(const candidates of DW_FAULTS[i]){
    const stop=candidates.filter(j=>!faults.has(j)).map(j=>dwStop(pts,j,r.v)).find(Boolean);
    if(!stop){console.warn('demoWorkshop stop unavailable',i,candidates.join(','),r.v.type);return null;}
    faults.set(stop.index,stop);
  }
  const bay=r.lift.x,apron=bay===17?19:bay;
  const p=(x,z,r=5)=>({kind:'drive',x,z:VZ+z,r});
  const path=[p(bay,3,2),p(apron,10,2),p(45,22.2),p(85,22.2),p(119,22.2),p(126,25.5,3)];
  for(let j=4;j<pts.length;j++){
    const fault=faults.has(j);
    if(j%12!==0&&!fault&&j!==pts.length-1)continue;
    path.push({kind:'drive',x:pts[j].x,z:pts[j].z,r:3.4});
    if(fault)path.push(faults.get(j));
  }
  path.push(p(0,55,3.4),p(0,40,3.4),p(0,23,3.4),p(apron-6,22.2,3.4),p(apron,17.8,2.5),p(apron,10,2),{...p(bay,3,2),approach:true},{kind:'return',x:bay,z:VZ+r.lift.z+1,r:.55});
  return path;
}
function dwDetach(r){
  const L=r.lift,v=r.v;L.y=L.target=0;L.car=null;L.arms.position.y=0;
  delete v.onLift;delete v.liftY;v.pos.y=groundY(v.pos.x,v.pos.z);v.sy=null;v.svy=0;
}
function dwExitSafe(v,offroad){
  const x=v.pos.x-Math.cos(v.heading)*2.1,z=v.pos.z+Math.sin(v.heading)*2.1;
  if(!dwClear(x,z,.42)||offroad&&[[0,0],[-.35,0],[.35,0],[0,-.35],[0,.35]].some(([dx,dz])=>trafficRoad(x+dx,z+dz)))return false;
  if(peds.some(p=>!p.inside&&!p.inCar&&p.down<=0&&dwDist(p.pos,{x,z})<.75))return false;
  return !vehicles.some(o=>o!==v&&carCircles(o).some(c=>dwDist(c,{x,z})<1.65));
}
function dwParked(v,node){
  if(dwDist(v.pos,node)>node.r||Math.abs(v.speed)>.55)return false;
  if(node.kind==='fault'&&Math.abs(wrapAng(v.heading-node.h))>.52)return false;
  if(node.kind==='return'&&(Math.abs(Math.sin(v.heading))>.15||!carCircles(v).every(c=>dwClear(c.x,c.z,vHalfW(v)+.04))))return false;
  if(!dwExitSafe(v,node.kind==='fault'))return false;
  if(node.kind==='fault'&&(!carCircles(v).every(c=>dwClear(c.x,c.z,vHalfW(v)+.04)&&!trafficRoad(c.x,c.z))))return false;
  return true;
}
// Participação narrativa: um ator imóvel, criado fora da área carregada
// dos pedestres, não é parte de uma patrulha nem modifica a polícia real.
function dwBeatFree(p,ignorePed,ignoreCar){
  return !trafficRoad(p.x,p.z)&&dwClear(p.x,p.z,.4)&&
    !peds.some(a=>a!==ignorePed&&!a.inside&&!a.inCar&&dwDist(a.pos,p)<1.05)&&
    !vehicles.some(v=>v!==ignoreCar&&carCircles(v).some(c=>dwDist(c,p)<1.65));
}
// A viatura cabe inteira no recuo, fora da pista e sem encostar em nada?
function dwVagaLivre(x,z,h){const fx=-Math.sin(h),fz=-Math.cos(h);
  for(let u=-2.7;u<=2.7;u+=.9)for(const w of [-1.1,0,1.1])if(!dwBeatFree({x:x+fx*u-fz*w,z:z+fz*u+fx*w}))return false;
  return true;}
function dwPrepareBeat(m){
  const d=m.data.dw,r=d.rep[2];
  for(const [point,q] of r.path.entries()){
    if(q.kind!=='fault'||focusDist(q.x,q.z)<82)continue;
    const fx=-Math.sin(q.h),fz=-Math.cos(q.h),lx=-Math.cos(q.h),lz=Math.sin(q.h);
    const vaga=[11,12,13,14,15].find(k=>dwVagaLivre(q.x+fx*k,q.z+fz*k,q.h)&&Math.abs(groundY(q.x+fx*k,q.z+fz*k)-groundY(q.x,q.z))<.45);if(!vaga)continue;
    for(const along of [3.4,-3.4,3.8,-3.8]){
      const p={x:q.x+lx*2.1+fx*along,z:q.z+lz*2.1+fz*along};
      if(!dwBeatFree(p)||Math.abs(groundY(p.x,p.z)-groundY(q.x,q.z))>.45||
        focusDist(p.x,p.z)<82||Math.max(Math.abs(p.x-camera.position.x),Math.abs(p.z-camera.position.z))<75)continue;
      const face=Math.atan2(-(q.x-p.x),-(q.z-p.z));
      const a=spawnPed(p.x,p.z,{role:'npc',look:{...POLICE_LOOK,shirtPat:'liso'},home:{...p,face}});
      a.npcId='demoOficinaPolicial';a.name='Policial';a.group.visible=false;
      m.data.actors.demoOficinaPolicial=a;
      const viatura=spawnVehicle({x:q.x+fx*vaga,z:q.z+fz*vaga,heading:q.h,mode:'parked',type:'police'});viatura.pos.y=groundY(viatura.pos.x,viatura.pos.z);
      d.policeBeat={actor:a,viatura,vaga,point,attempted:false,dialog:false,played:false};return;
    }
  }
}
// A abordagem no terceiro carro, versão oficial em docs/PROXIMOS.md. Para mudar a cena, mude os passos.
function dwAbordagem(m){
  const d=m.data.dw,b=d.policeBeat,a=b.actor,viatura=b.viatura,r=d.rep[2],v=r.v,q=r.path[b.point],fx=-Math.sin(q.h),fz=-Math.cos(q.h),lx=-Math.cos(q.h),lz=Math.sin(q.h);
  const em=(frente,lado)=>({x:q.x+fx*frente+lx*lado,z:q.z+fz*frente+lz*lado,h:q.h});
  const capo=em(1.35,1.35),porta={x:viatura.pos.x+lx*1.45,z:viatura.pos.z+lz*1.45};
  b.attempted=true;m.target=null;arrow.visible=false;destBeacon.visible=false;a.group.visible=true;
  b.dialog=b.played=encenar({elenco:{policial:a,carro:v,viatura},marcas:{capo,porta,frente:{x:q.x,z:q.z,y:groundY(q.x,q.z)}},passos:[
    {vira:'policial',para:'carro',tempo:.2,rosto:'suspicion',plano:{de:'policial',para:'carro'}},
    {grita:'policial',texto:'Ei! Para o carro!',como:'pare',tempo:1},
    {dirige:'carro',ate:q,plano:{de:'policial',para:'carro'}},
    {pose:'policial',como:'none',tempo:.2},
    {desce:'lucas',rosto:'anxious',plano:{junta:['lucas','policial']}},
    {anda:'policial',ate:'lucas',dist:1.8,rosto:'confront',plano:{junta:['lucas','policial']}},
    ['policial','Encosta aí. Esse carro é teu?','confront',{reaction:'anxious'}],
    ['lucas','É de cliente. Trabalho na oficina do Seu Antônio, tô fazendo o teste que ele pediu.','calm',{reaction:'distrust'}],
    ['policial','E tu mora onde?','suspicion',{reaction:'confused'}],
    ['lucas','Aqui mesmo, em Vila Aurora.','calm',{reaction:'contempt'}],
    ['policial','Vila Aurora… Um cara daqui, num carro desse. Quer que eu acredite?','contempt',{reaction:'disappointment'}],
    ['lucas','Tenho a ordem de serviço aqui. Pode ligar pro Seu Antônio.','concern',{reaction:'smug'}],
    ['policial','Papel qualquer um faz. Mão no capô. Tu vai comigo.','threat',{reaction:'shock'}],
    {anda:'lucas',ate:'capo',vel:1.1,rosto:'holdback',plano:{junta:['lucas','policial']}},
    {vira:'lucas',para:'frente',tempo:.5},
    {pose:'lucas',como:'capo',tempo:1.4},
    ['narrador','[Rádio] Atenção, viaturas. COPOM informa: assalto à mão armada em andamento, suspeito armado na área. Apoio imediato.',''],
    ['policial','O COPOM chamou. Foi isso que te salvou, não foi esse papel. Da próxima, eu te pego.','threat',{reaction:'fear'}],
    {pose:'lucas',como:'none',tempo:.1,rosto:'holdback'},
    {anda:'policial',ate:'porta',corre:true,rosto:'determined',plano:{junta:['policial','viatura']}},
    {faz:()=>{viatura.giroflex=true;}},
    {entra:'policial',em:'viatura',plano:{segue:'viatura'}},
    {dirige:'viatura',ate:em(b.vaga+16,4.9),ritmo:'arranca',plano:{de:'lucas',para:'viatura'}},
    {dirige:'viatura',ate:em(b.vaga+44,4.9),ritmo:'segue',plano:{de:'lucas',para:'viatura'}},
    {some:'viatura'},
    ['lucas','Eu só tava trabalhando.','holdback']
  ],fim:()=>{delete m.data.actors.demoOficinaPolicial;b.dialog=false;d.point=b.point;dwAbrirAjuste(d,r);}});
}
// Terceiro carro chegando ao recuo onde o policial espera. Procurado de verdade, a polícia real tem prioridade.
function dwHoraDaAbordagem(d,v){const b=d.policeBeat,a=b?.actor;if(d.i!==2||!b||b.attempted||d.point<b.point-1)return false;
  if(!peds.includes(a)||a.down>0||a.getup>0||!vehicles.includes(b.viatura)||b.viatura.dead){b.attempted=true;return false;}
  return wanted===0&&!uiMode&&dwDist(v.pos,d.rep[2].path[b.point])<24;}
function dwAbrirAjuste(d,r){const n=r.path.slice(0,d.point).filter(p=>p.kind==='fault').length;
  d.ticket={v:r.v,p:0,phases:['bolt'],boltHits:1,demoTask:'fault',demoLabel:DW_FAULT_TEXT[n%4][1]};d.phase='faultFix';}
function dwReleaseAll(m){
  const d=m.data.dw;if(!d)return;
  if(d.policeBeat?.dialog)roteiroCancelar();
  if(vehicles.includes(d.policeBeat?.viatura))removeVehicle(d.policeBeat.viatura);
  if(RMG.on&&d.rep.some(r=>RMG.r?.v===r.v))rmgClose(false);
  for(const r of d.rep){
    if(player.car===r.v)exitCar();
    if(r.lift&&(r.lift.car===r.v||r.v.onLift))dwDetach(r);
    if(vehicles.includes(r.v))removeVehicle(r.v);
  }
}
function demoWorkshopCleanup(m){dwReleaseAll(m);}
function dwHint(m,text,target){m.obj=text;m.target=target;}
function dwNear(p,r=3){return dwDist(player.pos,p)<r;}
function dwKeyE(d){const rising=!!keys.KeyE&&!d.e;d.e=!!keys.KeyE;return rising;}
function dwEntryBlocked(d,v){
  if(d&&v&&v===d.policeBeat?.viatura)return true;
  return !!(d&&v&&d.rep.some(r=>r.v===v)&&(v!==d.rep[d.i]?.v||v.onLift||!['drive','faultReenter'].includes(d.phase)));
}
if(demoMode){
  // Suspender somente a apresentação da rota durante as etapas a pé ou
  // estacionamento aceito. Não apagar o destino manual salvo pelo jogador.
  const gpsOriginal=updateGps;
  updateGps=function(dt){
    const d=mission?.data.dw;
    if(d&&(d.phase!=='drive'||player.car!==d.rep[d.i]?.v)){
      gps.path.length=0;gps.label='';GPSN.full.length=0;GPSN.key='';GPSN.turn=null;
      $('gpsHud').style.display='none';return;
    }
    return gpsOriginal.apply(this,arguments);
  };
  // O hint F deve respeitar a mesma regra do botão, sem filtrar carros do mundo.
  const hudOriginal=updateHUD;
  updateHUD=function(dt){
    hudOriginal.apply(this,arguments);
    const d=mission?.data.dw,pr=$('prompt');
    if(d&&!player.car&&pr.textContent.startsWith('F — Entrar')&&dwEntryBlocked(d,nearestCar(3.8))){
      pr.textContent='';pr.style.display='none';
    }
  };
  // Não deixar F entrar em carro elevado ou outro box antes da vez.
  const enterOriginal=enterCar;
  enterCar=function(v){
    const d=mission?.data.dw;
    if(dwEntryBlocked(d,v)){
      showMsg('Aguarde a liberação do carro correto.');return;
    }
    return enterOriginal.apply(this,arguments);
  };
  const exitOriginal=exitCar;
  exitCar=function(){
    const d=mission?.data.dw,v=player.car;
    if(d&&v&&v===d.rep[d.i]?.v&&['faultExit','returnExit'].includes(d.phase)&&!dwExitSafe(v,d.phase==='faultExit')){
      showMsg('O lado da porta está ocupado. Reposicione o carro com cuidado.');return;
    }
    return exitOriginal.apply(this,arguments);
  };
  STEP.demoWorkshop={start(m,s){
    if(!shopReady||SHOP.lifts.length!==3){missionFail('Elevadores indisponíveis. Tente novamente.');return;}
    STEP.repair.start(m,{...s,carros:{2:DW_CARRO_DE_LUXO}});const rep=m.data.rep||[];
    m.data.dw={rep,i:0,phase:'repair',point:0,ticket:null,e:false,thought:false,washed:false,choice:null,done:0};
    if(rep.length!==3||rep.some((r,i)=>!r.lift||!(r.path=dwPlan(r,i)))){missionFail('O percurso de teste não está disponível. Tente novamente.');return;}
    dwPrepareBeat(m);
  },update(m,s,dt){
    const d=m.data.dw;if(!d)return false;rmgUpdate(dt);
    if(d.policeBeat?.dialog){m.target=null;return false;}
    const edge=dwKeyE(d),r=d.rep[Math.min(d.i,2)],v=r.v,base='Carro '+(Math.min(d.i,2)+1)+'/3 — ';
    if(!r||!vehicles.includes(v)||v.dead||v.burn>0){missionFail('Carro danificado. Recomece o serviço.');return false;}
    if(d.phase==='repair'){
      dwHint(m,base+'conserte no elevador (E)',{car:v});
      if(r.p>=2.5&&!RMG.on){d.phase='lower';return false;}
      if(edge&&dwNear(v.pos)&&!player.car&&!uiMode&&!RMG.on)rmgOpen(r);
    }else if(d.phase==='lower'){
      dwHint(m,'Aguarde o elevador baixar',{car:v});
      if(r.lift.y<=.025){dwDetach(r);d.phase='drive';d.point=0;showMsg('Carro liberado. Entre com F e faça a volta de teste.');}
    }else if(d.phase==='drive'){
      const q=r.path[d.point];
      if(player.car!==v){dwHint(m,base+'entre no carro correto (F)',{car:v});return false;}
      if(dwHoraDaAbordagem(d,v)){dwAbordagem(m);return false;}
      if(q.kind==='fault'&&d.i===2&&d.policeBeat&&!d.policeBeat.attempted&&wanted>0){dwHint(m,base+'despiste a polícia antes de parar',null);return false;}
      let instruction=q.approach?'alinhe o carro no pátio e avance reto':q.kind==='fault'?'pare no recuo marcado':q.kind==='return'?'avance reto até o centro do box':'siga o percurso de teste';
      if(q.kind!=='drive'&&dwDist(v.pos,q)<4&&!dwParked(v,q)){
        if(q.kind==='return'&&Math.abs(Math.sin(v.heading))>.15)instruction='recue ao pátio e alinhe o carro';
        else if(dwDist(v.pos,q)>q.r)instruction='centralize o carro no marcador';
        else if(q.kind==='fault'?Math.abs(wrapAng(v.heading-q.h))>.52:Math.abs(Math.sin(v.heading))>.15)instruction='alinhe o carro à rua, na direção do percurso';
        else if(Math.abs(v.speed)>.55)instruction='pare completamente no marcador';
        else instruction='alinhe o carro e deixe a porta livre para sair';
      }
      dwHint(m,base+instruction,{x:q.x,z:q.z,r:q.kind==='fault'?1.6:q.r,color:0xffd000});
      if(q.kind==='drive'&&dwDist(v.pos,q)<=q.r){d.point++;return false;}
      if(q.kind==='fault'){
        if(!q.notified){q.notified=true;const text=DW_FAULT_TEXT[r.path.slice(0,d.point).filter(p=>p.kind==='fault').length%4][0];showMsg((!d.thought?'Lucas (pensamento): Que merda que eu fui me meter… ':'')+text);d.thought=true;}
        if(dwParked(v,q)){d.phase='faultExit';}
      }else if(q.kind==='return'&&dwParked(v,q)){d.phase='returnExit';}
    }else if(d.phase==='faultExit'||d.phase==='returnExit'){
      const q=r.path[d.point],isFault=d.phase==='faultExit';
      dwHint(m,(isFault?'Saia do carro com F para ajustar':'Saia do carro com F para entregar'),{car:v});
      if(player.car===v){if(!dwParked(v,q))d.phase='drive';return false;}
      if(!dwParked(v,q)){d.phase='drive';return false;}
      if(isFault){
        dwAbrirAjuste(d,r);
      }else{
        d.done++;d.i++;d.point=0;d.phase=d.done===3?'offerWalk':'repair';
      }
    }else if(d.phase==='faultFix'){
      dwHint(m,base+'faça o ajuste (E)',{car:v});
      if(d.ticket.p>=2.5&&!RMG.on){d.phase='faultReenter';return false;}
      if(edge&&!player.car&&dwNear(v.pos)&&!uiMode&&!RMG.on)rmgOpen(d.ticket);
    }else if(d.phase==='faultReenter'){
      dwHint(m,base+'entre novamente (F)',{car:v});
      if(player.car===v){d.point++;d.ticket=null;d.phase='drive';}
    }else if(d.phase==='offerWalk'||d.phase==='finalWalk'){
      const a=m.data.actors.antonio;
      if(!a){missionFail('Seu Antônio não está disponível.');return false;}
      dwHint(m,'Fale com Seu Antônio',{x:a.pos.x,z:a.pos.z,r:2});
      if(!player.car&&dwNear(a.pos,1.7)&&!uiMode){
        m.target=null;destBeacon.visible=false;
        if(d.phase==='offerWalk'){
          d.phase='offer';
          openDialog(a,[['antonio','Os três carros voltaram bons. Trezentos, como combinado.','happy'],['antonio','Se tu lavar o último, eu te dou mais duzentos. Quer fazer?','calm']],
            [{label:'Aceitar a lavagem',fn:()=>{d.choice=true;}},{label:'Recusar: estou com pressa',fn:()=>{d.choice=false;}}],{antonio:a});
        }else{
          d.phase='finalDialog';
          openDialog(a,[['antonio',d.washed?'Trezentos pelo conserto e mais duzentos pela lavagem. Aqui tá teu dinheiro.':'Trezentos reais. Não é muito, mas tu dorme tranquilo.','happy'],['lucas','Ainda não fecha as contas, Seu Antônio.','tired'],['antonio','Teu pai dizia a mesma coisa. E mesmo assim nunca pegou o dinheiro fácil.','nostalgic']],null,{antonio:a});
        }
      }
    }else if(d.phase==='offer'){
      if(!dlg&&!uiMode&&d.choice!==null){
        if(d.choice){d.ticket={v,p:0,phases:['wash'],demoTask:'wash'};d.phase='wash';}
        else d.phase='finalWalk';
      }
    }else if(d.phase==='wash'){
      dwHint(m,'Lave o último carro (E)',{car:v});
      if(d.ticket.p>=2.5&&!RMG.on){d.washed=true;d.phase='finalWalk';return false;}
      if(edge&&dwNear(v.pos)&&!player.car&&!uiMode&&!RMG.on)rmgOpen(d.ticket);
    }else if(d.phase==='finalDialog'){
      if(!dlg&&!uiMode)return true;
    }
    return false;
  }};
  STEP.demoWorkshopPay={start(m){if(m.data.dw?.done!==3){missionFail('Serviço incompleto.');return;}
    ST.demoWashed=!!m.data.dw.washed;endMission(true,300+(ST.demoWashed?200:0));},update(){return false;}};
  STEP.demoBarOffer={start(m,s){const copy={...s,pages:s.pages.map(p=>ST.demoWashed&&p[0]==='lucas'&&p[1]==='Vi. Corte na sexta. E o Seu Antônio paga trezentos.'?[p[0],'O conserto rende trezentos; fiz mais duzentos lavando, mas ainda não fecha as contas.',...p.slice(2)]:p)};
    m.data.demoBarScene=copy;STEP.scene.start(m,copy);},update(m,s,dt){return STEP.scene.update(m,m.data.demoBarScene,dt);}};
}
