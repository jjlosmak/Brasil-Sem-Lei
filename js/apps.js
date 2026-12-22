'use strict';
// =====================================================================================
//  CELULAR 2 — MISSÕES POR MENSAGEM, VAIJÁ MOTORISTA, RANGOJÁ (trabalhar e pedir)
//  e o MINI GAME DO CONSERTO de carros (no lugar de só segurar E).
// =====================================================================================
APPS.splice(1,0,{id:'missoes',name:'Missões',icon:'📋'});
APPS.splice(APPS.findIndex(a=>a.id==='vaija')+1,0,{id:'rango',name:'RangoJá',icon:'🍔'});
const PLACE_NAMES={rodov:'a Rodoviária',quiosque:'o Quiosque da praia',cais:'o Cais do Porto',club:'a Boate',ferraz:'a Torre Ferraz',police:'a Delegacia',penthouse:'a cobertura',
  mansion:'a Mansão do Barão',house:'a sua casa',oficinaP:'a Oficina Turbo',costa:'a orla',exitP:'a saída da cidade',martaDoor:'a casa da Dona Marta',oficina:'a oficina do Seu Antônio',
  boteco:'o Bar do Zeca',campo:'o campinho',vilaExit:'a saída da Vila',posto:'o posto da estrada',praca:'a praça de São Bento',samuelDoor:'a casa do Samuel',mina:'a mina',fazenda:'a fazenda'};
const ST_MSG=['Lucas, preciso de você. Me encontra em {p}.','Ô Lucas, tem uma parada importante. Cola em {p} quando puder.','Lucas, aparece em {p}. Não dá pra falar por aqui.',
  'Preciso de uma mão sua. Te espero em {p}.','Lucas! Corre pra {p}, é sério.','Tô em {p}. Vem logo, que o assunto é contigo.'];
function storyFrom(st){const d=st.src;if(d)for(const s of d.steps){if(s.t!=='scene'||!s.pages)continue;for(const pg of s.pages){const who=pg[0];if(who&&who!=='lucas'&&who!=='narrador'&&CAST[who]&&CAST[who].name)return CAST[who].name;}}return'Número desconhecido';}
function missionOffers(){const out=[];
  const st=STORY[story];if(st&&!st.auto&&!(mission&&mission.def===st)){const p=loc(st.at),pn=(typeof st.at==='string'&&PLACE_NAMES[st.at])||MAPS[p.map].name;
    out.push({key:'st'+story,kind:'story',from:storyFrom(st),title:st.name,text:ST_MSG[story%ST_MSG.length].replace('{p}',pn+(p.map!==curMap?' ('+MAPS[p.map].name+')':'')),x:p.x,z:p.z,map:p.map,place:pn});}
  for(const id in NPCS){const sd=sideFor(id);if(!sd||mission&&mission.def===sd)continue;const n=npcEnt[id],h=NPCS[id].home(),x=n?n.pos.x:h.x,z=n?n.pos.z:h.z;
    out.push({key:'sd:'+sd.key+(sd.once?'':':'+(sideDone[sd.key]?1:0)),kind:'side',from:NPCS[id].name,title:sd.name,text:sd.intro.map(l=>l[1]).join(' ')+' (Me procura que eu explico.)',x,z,map:regionOf(x,z),npc:id});}
  return out;}
let offerT=1,offerFirst=true;
function scanOffers(dt){offerT-=dt;if(offerT>0)return;offerT=1.5;if(!started||uiMode==='cutscene')return;const P=LIFE.phone,mk=P.mk||(P.mk={});let fresh=null;
  for(const o of missionOffers()){if(mk[o.key])continue;mk[o.key]=1;P.msgs.unshift({from:o.from,text:o.text,at:nowLabel(),read:false,mk:o.key,title:o.title});if(P.msgs.length>PH_MAX)P.msgs.length=PH_MAX;fresh=o;}
  if(fresh&&!offerFirst){beep(988,0.06,'sine',0.07);setTimeout(()=>beep(988,0.06,'sine',0.07),140);showMsg('📱 Nova mensagem de '+fresh.from+' — aperte C para ler');}
  offerFirst=false;}
function offerByKey(k){return missionOffers().find(o=>o.key===k)||null;}
function gpsOffer(o){setGps({x:o.x,z:o.z,name:o.kind==='side'?o.from:o.title,map:o.map});closeCell();}
// ---------- desenho das telas novas ----------
function cellTop(){return'<div class="ph-top"><span>'+String(Math.floor(tod)).padStart(2,'0')+':'+String(Math.floor((tod%1)*60)).padStart(2,'0')+'</span><span>📶 '+(curMap==='sertao'?'1':'4')+'G  🔋</span></div>';}
function bindCell(el){el.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();const f=cellActions[+b.dataset.a];if(f)f();});}
function cellPage(build){cellActions=[];const el=$('cellScreen');el.innerHTML=cellTop()+act('‹ Voltar',()=>cellGo('home'),'ph-back')+build();bindCell(el);}
function cellAppend(html){const el=$('cellScreen'),d=document.createElement('div');d.innerHTML=html;el.appendChild(d);bindCell(d);}
function missionsPage(){let h='<div class="ph-title">📋 Missões</div>';
  if(mission){const t=missionTargetPos();h+='<div class="ph-msg"><b>▶ '+esc(mission.def.name)+'</b><br><small>'+esc(mission.obj||'')+'</small></div>';
    if(t)h+=act('⭐ Rota para o objetivo',()=>{gps.target=null;closeCell();showMsg('🧭 Seguindo o objetivo da missão');});
    if(mission.def.job)h+=act('⏹ Encerrar o trabalho ('+esc(mission.def.name)+')',()=>{jobEnd('Você ficou offline.');renderCell();},'ph-warn');}
  const offers=missionOffers();if(!offers.length&&!mission)h+='<div class="ph-empty">Nenhuma missão nova agora.<br><small>Quando alguém precisar de você, chega mensagem aqui.</small></div>';
  offers.forEach(o=>{const far=o.map!==curMap?' · '+MAPS[o.map].name:' · '+Math.round(focusDist(o.x,o.z))+' m';
    h+='<div class="ph-msg"><b>'+(o.kind==='story'?'📖 ':'⭐ ')+esc(o.title)+'</b><br><small>'+esc(o.from)+far+'</small></div>'+act('🧭 Marcar no GPS',()=>gpsOffer(o),'ph-s');});
  h+='<div class="ph-title" style="margin-top:8px">💼 Trabalhos</div>';
  h+=act('🍔 Entregas RangoJá <small>moto, carro ou a pé</small>',()=>cellGo('rango'));
  h+=act('🚗 Motorista VaiJá <small>leve passageiros</small>',()=>cellGo('vaija'));
  return h;}
function msgsPage(){const P=LIFE.phone;let h='<div class="ph-title">💬 Mensagens</div>';if(!P.msgs.length)h+='<div class="ph-empty">Nenhuma mensagem.</div>';
  const live={};missionOffers().forEach(o=>live[o.key]=o);
  P.msgs.slice(0,20).forEach(m=>{h+='<div class="ph-msg"><b style="color:'+callerCol(castOf(m.from)||'')+'">'+esc(m.from)+'</b> <small>'+m.at+'</small><br>'+(m.title?'<small>📋 '+esc(m.title)+'</small><br>':'')+esc(m.text)+'</div>';
    const o=m.mk&&live[m.mk];if(o)h+=act('🧭 Marcar no GPS — '+esc(o.kind==='side'?o.from:o.place||o.title),()=>gpsOffer(o),'ph-s');});
  return h;}
// ---------- RangoJá: trabalhar (entregas) e pedir comida ----------
const FOOD_MENU=[{n:'X-tudo da Dona Neném',ic:'🍔',p:12,hp:35},{n:'Pizza grande',ic:'🍕',p:18,hp:60},{n:'Açaí 500 ml',ic:'🥤',p:9,hp:20},{n:'Baião de dois',ic:'🍛',p:15,hp:50}];
let food=null;   // {v,it,state:'coming'|'waiting',t,driver}
function rangoPage(){let h='<div class="ph-title">🍔 RangoJá</div>';
  if(curMap==='sertao')return h+'<div class="ph-empty">O RangoJá ainda não chegou em São Bento do Sertão. 😕<br><small>Tem lanche no posto da estrada.</small></div>';
  h+='<div class="ph-note"><b>Trabalhar</b> — entregador parceiro</div>';
  if(mission&&mission.def===FOOD_MISSION)h+='<div class="ph-msg">🛵 Você está online. <small>'+esc(mission.obj||'')+'</small></div>'+act('⏹ Ficar offline',()=>{jobEnd('Você ficou offline no RangoJá.');renderCell();},'ph-warn');
  else h+=act('🛵 Ficar online e pegar pedidos <small>3 entregas · ~$180+</small>',()=>{
    if(mission){showMsg('Termine o que está fazendo antes.');return;}if(wanted>0){showMsg('Despiste a polícia antes de ficar online.');return;}
    startMission(FOOD_MISSION,'side');FOOD_MISSION.update(mission);phoneMsg('RangoJá','Pedido novo! Retire no '+FOOD_JOBS[curMap].name+'. O GPS já está marcando.',5,'APP');closeCell();},mission?'ph-dis':'');
  h+='<div class="ph-note" style="margin-top:6px"><b>Pedir comida</b> — chega onde você estiver</div>';
  if(food)h+='<div class="ph-msg">'+food.it.ic+' '+esc(foodStatus())+'</div>'+act('Cancelar pedido',()=>{foodRelease();food=null;showMsg('Pedido cancelado (sem reembolso da taxa).');renderCell();},'ph-warn');
  else FOOD_MENU.forEach(it=>{h+=act(it.ic+' '+esc(it.n)+' <small>+'+it.hp+' vida</small> <b>$'+it.p+'</b>',()=>{orderFood(it);renderCell();},money<it.p?'ph-dis':'');});
  return h;}
function foodStatus(){if(!food)return'';return food.state==='coming'?food.driver+' está a caminho com seu pedido ('+Math.round(focusDist(food.v.pos.x,food.v.pos.z))+' m)':food.driver+' chegou! Pegue o pedido (E)';}
// motorista/entregador surgindo longe e vindo pela faixa até o jogador (mesma lógica do VaiJá)
function appSpawnCar(type){const f=focusPos();let sp=null,heading=0;
  if(curMap==='porto'){const cands=NODES.map((n,i)=>({i,d:Math.hypot(n.x-f.x,n.z-f.z)})).filter(o=>o.d>55&&o.d<120);for(let tries=0;tries<20&&!sp;tries++){const o=mpick(cands),B=mpick(NODES[o.i].n),p=segPt(o.i,B,LANE,false);
      if(freeSpot(p.x,p.z,6)){sp=p;heading=Math.atan2(-(NODES[B].x-NODES[o.i].x),-(NODES[B].z-NODES[o.i].z));}}}
  else{const O=MAPS[curMap].oz,west=f.x>0;for(const x0 of[100,88,76,64]){const x=west?-x0:x0,z=O+(west?22.2:17.8);if(freeSpot(x,z,6)&&Math.abs(x-f.x)>30){sp={x,z};break;}}heading=west?-Math.PI/2:Math.PI/2;}
  if(!sp)return null;const v=spawnVehicle({x:sp.x,z:sp.z,heading,type,mode:'route',fixed:true});v.driver=true;v.rideCar=true;v.routeSpeed=12;v.route=laneRoute(sp,heading,pickupPoint(f));v.ri=0;return v;}
function orderFood(it){if(food||curMap==='sertao')return;if(money<it.p){showMsg('Saldo insuficiente ($'+it.p+').');return;}
  const v=appSpawnCar('moto');if(!v){showMsg('Nenhum entregador por perto. Tente de novo.');return;}money-=it.p;
  food={v,it,state:'coming',t:0,driver:mpick(DRIVER_NAMES)};phoneMsg('RangoJá',food.driver+' saiu para entregar seu '+it.n+'.',5,'APP');}
function foodRelease(){if(!food)return;const v=food.v;v.autopilot=false;if(vehicles.includes(v)){v.mode=regionOf(v.pos.x,v.pos.z)==='porto'?'civ':'route';if(v.mode==='civ')setCivRoute(v);else{v.route=MAPS[curMap].route;v.ri=0;}
    setTimeout(()=>{if(vehicles.includes(v)&&player.car!==v&&focusDist(v.pos.x,v.pos.z)>40)removeVehicle(v);},40000);}}
function updateFood(dt){if(!food)return;const F=food,v=F.v;F.t+=dt;if(F.state==='coming')unblockRide(v,dt);
  if(!vehicles.includes(v)||v.dead||v.burn>0){money+=F.it.p;showMsg('🍔 O entregador teve um problema. Valor devolvido.');food=null;return;}
  if(regionOf(v.pos.x,v.pos.z)!==curMap){foodRelease();food=null;return;}
  if(F.state==='coming'){if(F.t>150){money+=F.it.p;foodRelease();food=null;showMsg('🍔 O entregador não achou você. Valor devolvido.');return;}
    if(v.route&&v.ri>=v.route.length-1&&!routeDone(v)&&v.route.length)v.ri=v.route.length-1;
    if(routeDone(v)||focusDist(v.pos.x,v.pos.z)<7&&Math.abs(v.speed)<6){v.mode='parked';F.state='waiting';F.wt=0;beep(880,0.08,'square',0.06);setTimeout(()=>beep(1100,0.08,'square',0.06),160);showMsg('🍔 '+F.driver+' chegou com seu pedido! Vá até a moto (E)');say(v,'RangoJá! Pedido do Lucas?',3);}return;}
  F.wt+=dt;if(F.wt>70){foodRelease();food=null;showMsg('🍔 O entregador cansou de esperar e foi embora.');}}
function foodInteraction(){if(!food||food.state!=='waiting'||player.car||indoor)return null;const f=focusPos(),v=food.v;if(Math.hypot(v.pos.x-f.x,v.pos.z-f.z)>4.2)return null;
  return{label:'E — Pegar pedido RangoJá ('+food.it.n+')',fn:()=>{if(!food)return;const it=food.it;healP(it.hp);beep(660,0.08,'square',0.08);say(food.v,mpick(['Bom apetite!','Valeu, chefe!','Avalia lá no app!']),2.5);foodRelease();food=null;showMsg(it.ic+' '+it.n+' entregue: +'+it.hp+' de vida');}};}
const _deliveryInteractionA=deliveryInteraction;
deliveryInteraction=function(){return foodInteraction()||_deliveryInteractionA();};
// ---------- encerrar trabalho sem "missão falhou" ----------
function jobEnd(msg){if(!mission||!mission.def.job&&mission.def!==FOOD_MISSION)return;const m=mission;mission=null;if(m.def.cleanup)m.def.cleanup(m,false);missionCD=2;destBeacon.visible=false;arrow.visible=false;
  showBig('OFFLINE','#9aa4b0');showMsg(msg||'Trabalho encerrado.');}
FOOD_MISSION.job=true;
// ---------- VaiJá Motorista: passageiros chamando pelo app ----------
const PAX_NAMES=['Seu Raimundo','Dona Fátima','Júlia','Carlos','Mariana','Pedro','Dona Socorro','Thiago','Ana Clara','Seu Osmar'];
function vaijaSpot(minD){if(curMap==='porto')return curbSpot(minD);const O=MAPS[curMap].oz,f=focusPos();
  for(let t=0;t<30;t++){const z=O+(Math.random()<0.5?12.4:26.5),x=-95+Math.random()*190;if(Math.hypot(x-f.x,z-f.z)>minD)return{x,z};}return{x:-80,z:O+12.4};}
const VAIJA_DRIVER={name:'VaiJá Motorista',job:true,
  start(m){m.data={map:curMap,stage:'wait',t:4,n:0,earned:0,ped:null};phoneMsg('VaiJá','Você está online como motorista parceiro. Aguarde as chamadas.',5,'APP');},
  update(m,dt){const d=m.data;
    if(curMap!==d.map){jobEnd('Você saiu da cidade e ficou offline no VaiJá.');return;}
    const tail=' · ganhos: $'+d.earned+' ('+d.n+' corrida'+(d.n===1?'':'s')+')';
    if(d.stage==='wait'){m.target=null;if(!player.car){m.obj='VaiJá: entre num carro para receber chamadas'+tail;return;}
      if(wanted>0){m.obj='VaiJá: ninguém chama motorista procurado pela polícia'+tail;return;}
      d.t-=dt;m.obj='VaiJá: aguardando chamada…'+tail;if(d.t>0)return;
      const s=vaijaSpot(35),p=spawnPed(s.x,s.z);p.hold=true;p.state='static';p.home={x:s.x,z:s.z,face:0};p.wave=true;
      d.ped=p;d.pax=mpick(PAX_NAMES);d.stage='pickup';d.pt=0;beep(880,0.06,'square',0.07);setTimeout(()=>beep(1175,0.08,'square',0.07),130);
      phoneMsg('VaiJá','Nova corrida! '+d.pax+' está a '+Math.round(focusDist(s.x,s.z))+' m. Siga o marcador verde.',5,'APP');return;}
    if(d.stage==='pickup'){const p=d.ped;d.pt+=dt;
      if(!p||p.down>0||!peds.includes(p)){phoneMsg('VaiJá','A corrida foi cancelada.',4,'APP');VAIJA_DRIVER.cleanup(m);d.stage='wait';d.t=6;return;}
      if(d.pt>150||wanted>0){say(p,wanted>0?'Ih, polícia? Tô fora!':'Cansei de esperar!',3);phoneMsg('VaiJá',d.pax+' cancelou a corrida.',4,'APP');VAIJA_DRIVER.cleanup(m);d.stage='wait';d.t=8;return;}
      m.target={ped:p,x:p.pos.x,z:p.pos.z,r:4.5,color:0x40ff70};m.obj='Busque '+d.pax+' (pare perto)'+(player.car?'':' — volte para o carro')+tail;
      if(player.car&&inZone(p.pos.x,p.pos.z,6.5)&&Math.abs(player.car.speed)<3){p.inCar=true;p.group.visible=false;d.dest=vaijaSpot(curMap==='porto'?70:60);
        const dist=focusDist(d.dest.x,d.dest.z);d.fare=Math.round(10+dist*0.07);d.eta=Math.max(25,dist/8+12);d.rt=0;d.stage='drive';beep(660,0.08,'square',0.1);
        sayLine(d.pax,'PASSAGEIRO',mpick(['Boa tarde! Pode seguir pelo app.','Oi! Tô meio atrasado, viu?','E aí, motorista. Bora?']),'#7ad0a0');}return;}
    if(d.stage==='drive'){const p=d.ped;d.rt+=dt;
      if(!player.car){p.inCar=false;p.group.visible=true;p.hold=false;p.wave=false;p.home=null;p.state='walk';p.pos.set(player.pos.x+1.2,0,player.pos.z);if(curMap==='porto')assignPedPath(p);say(p,'Que motorista é esse?!',3);
        phoneMsg('VaiJá',d.pax+' desceu no meio da viagem. Sem pagamento.',5,'APP');d.ped=null;d.stage='wait';d.t=8;return;}
      m.target={x:d.dest.x,z:d.dest.z,r:4.5,color:0x40ff70};m.obj='Leve '+d.pax+' ao destino ($'+d.fare+')'+tail;
      if(inZone(d.dest.x,d.dest.z,6.5)&&Math.abs(player.car.speed)<3){const c=player.car;p.inCar=false;p.hold=false;p.wave=false;p.home=null;p.state='walk';p.group.visible=true;
        p.pos.set(c.pos.x-Math.cos(c.heading)*2,0.15,c.pos.z+Math.sin(c.heading)*2);if(curMap==='porto')assignPedPath(p);
        const tip=d.rt<d.eta?Math.round(d.fare*0.25):0,dmg=c.hp<c.maxHp*0.5;const pay=d.fare+tip;money+=pay;d.earned+=pay;d.n++;d.ped=null;
        say(p,dmg?'Chegamos... vivo, pelo menos.':tip?'Rapidinho! Toma uma gorjeta.':'Valeu, motorista!',3);showMsg('🚗 Corrida paga: +$'+pay+(tip?' (gorjeta $'+tip+')':''));beep(880,0.1,'square',0.1);
        phoneMsg('VaiJá','Corrida concluída: $'+pay+'. Avaliação: '+(dmg?'⭐⭐⭐':tip?'⭐⭐⭐⭐⭐':'⭐⭐⭐⭐'),4,'APP');d.stage='wait';d.t=6+Math.random()*6;}}},
  cleanup(m){const p=m.data.ped;if(p){if(p.inCar)removePed(p);else{p.hold=false;p.home=null;p.wave=false;p.state='walk';if(curMap==='porto')assignPedPath(p);}}m.data.ped=null;}};
function vaijaDriverHtml(){if(curMap==='sertao')return'';let h='<div class="ph-note" style="margin-top:8px"><b>💼 Dirigir pelo VaiJá</b> — ganhe por corrida</div>';
  if(mission&&mission.def===VAIJA_DRIVER)return h+'<div class="ph-msg">🟢 Online · '+esc(mission.obj||'')+'</div>'+act('⏹ Ficar offline',()=>{jobEnd('Você ficou offline no VaiJá.');renderCell();},'ph-warn');
  return h+act('🚗 Ficar online como motorista <small>precisa estar num carro</small>',()=>{
    if(mission){showMsg('Termine o que está fazendo antes.');return;}if(ride){showMsg('Você está numa corrida como passageiro.');return;}
    if(!player.car||isMoto(player.car.type)||player.car.rideCar){showMsg('Entre num carro para trabalhar no VaiJá.');return;}if(wanted>0){showMsg('Despiste a polícia antes.');return;}
    startMission(VAIJA_DRIVER,'side');closeCell();},mission||!player.car?'ph-dis':'');}
// ---------- telas ----------
const _renderCellA=renderCell;
renderCell=function(){if(cell.app==='missoes'){LIFE.phone.msgs.forEach(m=>{if(m.mk)m.read=true;});cellPage(missionsPage);return;}
  if(cell.app==='rango'){cellPage(rangoPage);return;}if(cell.app==='msgs'){cellPage(msgsPage);return;}
  _renderCellA();if(cell.app==='vaija')cellAppend(vaijaDriverHtml());
  if(cell.app==='home'){const n=missionOffers().length;const b=$('cellScreen').querySelectorAll('.ph-app')[1];if(b&&n&&!b.querySelector('i')){const ic=b.querySelector('.ph-ic');if(ic)ic.insertAdjacentHTML('beforeend','<i>'+n+'</i>');}
    if(food)cellAppend('<div class="ph-note">🍔 '+esc(foodStatus())+'</div>');}};
const _updatePhoneA=updatePhone;
updatePhone=function(dt){_updatePhoneA(dt);scanOffers(dt);updateFood(dt);if(RMG.on&&(!mission||!mission.data.rep))rmgClose(false);};

// =====================================================================================
//  MINI GAME DO CONSERTO: apertar parafusos no tempo certo, ligar os fios na ordem
//  e martelar a lataria. Cada carro pede duas etapas.
// =====================================================================================
const RMG={on:false,r:null,phases:[],i:0,st:null};
const ARW={ArrowUp:'⬆',ArrowDown:'⬇',ArrowLeft:'⬅',ArrowRight:'➡'},WASD={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
function rmgEl(){let el=$('repairMG');if(!el){el=document.createElement('div');el.id='repairMG';document.body.appendChild(el);el.addEventListener('pointerdown',e=>{const a=e.target.closest('[data-k]');rmgInput(a?a.dataset.k:'tap');e.preventDefault();});}return el;}
function rmgOpen(r){RMG.on=true;RMG.r=r;RMG.i=0;RMG.phases=r.phases||['bolt',Math.random()<0.5?'wires':'hammer'];uiMode='repair';exitLock();mouseL=mouseR=false;rmgPhase();rmgEl().classList.add('on');if(!r.demoTask)beep(520,0.05,'square',0.06);}
function rmgClose(done){RMG.on=false;$('repairMG')&&$('repairMG').classList.remove('on');if(uiMode==='repair')uiMode=null;requestLock();
  if(done){const r=RMG.r;r.p=2.5;if(r.demoTask){showMsg(r.demoTask==='wash'?'Lavagem concluída!':'Ajuste concluído.');RMG.r=null;return;}r.v.hp=r.v.maxHp;sparks(r.v.pos.x,1,r.v.pos.z,6);beep(880,0.1,'square',0.08);setTimeout(()=>beep(1175,0.12,'square',0.08),120);showMsg('🔧 Carro consertado!');}RMG.r=null;}
function rmgPhase(){const k=RMG.phases[RMG.i];
  RMG.st=k==='bolt'?{k,pos:0,dir:1,speed:0.9,hits:0,need:RMG.r?.boltHits||3,zone:0.22,z0:0.2+Math.random()*0.5,flash:0}:
    k==='wires'?{k,seq:Array.from({length:4},()=>mpick(Object.keys(ARW))),n:0,flash:0}:{k,fill:0,taps:0,flash:0};rmgDraw();}
function rmgInput(k){if(!RMG.on)return;const s=RMG.st;
  if(k==='Escape'){rmgClose(false);showMsg('Conserto interrompido. Aperte E perto do carro para continuar.');return;}
  if(s.k==='bolt'&&(k==='tap'||k==='Space'||k==='KeyE')){if(s.pos>=s.z0&&s.pos<=s.z0+s.zone){s.hits++;s.flash=0.25;beep(700+s.hits*120,0.06,'square',0.07);sparks(RMG.r.v.pos.x,1,RMG.r.v.pos.z,2);
      s.speed*=1.25;s.zone=Math.max(0.12,s.zone*0.85);s.z0=0.08+Math.random()*(0.84-s.zone);if(s.hits>=s.need)return rmgNext();}else{s.flash=-0.3;beep(180,0.12,'sawtooth',0.06);s.hits=Math.max(0,s.hits-1);}}
  if(s.k==='wires'){const a=ARW[k]?k:WASD[k];if(!a)return;if(a===s.seq[s.n]){s.n++;beep(600+s.n*90,0.05,'square',0.06);if(s.n>=s.seq.length)return rmgNext();}
    else{s.n=0;s.flash=-0.3;beep(160,0.15,'sawtooth',0.06);sparks(RMG.r.v.pos.x,1,RMG.r.v.pos.z,3);}}
  if((s.k==='hammer'||s.k==='wash')&&(k==='tap'||k==='Space'||k==='KeyE')){s.fill=Math.min(1,s.fill+0.085);s.taps++;if(s.k==='hammer')beep(240+Math.random()*60,0.04,'square',0.07);if(s.fill>=1)return rmgNext();}
  rmgDraw();}
function rmgNext(){RMG.i++;if(RMG.i>=RMG.phases.length){rmgClose(true);return;}beep(980,0.08,'sine',0.07);rmgPhase();}
function rmgUpdate(dt){if(!RMG.on)return;const s=RMG.st;if(!RMG.r||!vehicles.includes(RMG.r.v)){rmgClose(false);return;}
  if(s.k==='bolt'){s.pos+=s.dir*s.speed*dt;if(s.pos>1){s.pos=1;s.dir=-1;}if(s.pos<0){s.pos=0;s.dir=1;}}
  if(s.k==='hammer')s.fill=Math.max(0,s.fill-dt*0.22);
  if(s.flash>0)s.flash=Math.max(0,s.flash-dt);else if(s.flash<0)s.flash=Math.min(0,s.flash+dt);rmgDraw();}
function rmgDraw(){const s=RMG.st,el=rmgEl();const step='<div class="rmg-step">Etapa '+(RMG.i+1)+' de '+RMG.phases.length+'</div>';let h='';
  if(s.k==='bolt')h='<div class="rmg-t">🔩 '+(RMG.r?.demoLabel||'Aperte os parafusos')+'</div><div class="rmg-s">Aperte <b>ESPAÇO</b> (ou toque) quando a chave estiver na faixa verde · '+s.hits+'/'+s.need+'</div>'+
    '<div class="rmg-bar" data-k="tap"><div class="rmg-zone" style="left:'+(s.z0*100)+'%;width:'+(s.zone*100)+'%"></div><div class="rmg-needle" style="left:'+(s.pos*100)+'%">🔧</div></div>';
  if(s.k==='wires')h='<div class="rmg-t">🔌 Ligue os fios na ordem</div><div class="rmg-s">Use as <b>setas</b> ou <b>W A S D</b> (ou toque nas setas)</div><div class="rmg-seq">'+
    s.seq.map((a,i)=>'<span class="'+(i<s.n?'ok':i===s.n?'cur':'')+'" data-k="'+a+'">'+ARW[a]+'</span>').join('')+'</div>';
  if(s.k==='wash')h='<div class="rmg-t">Lave a lataria</div><div class="rmg-s">Aperte <b>ESPAÇO</b> (ou toque) várias vezes para esfregar até completar</div><div class="rmg-bar" data-k="tap"><div class="rmg-fill" style="width:'+(s.fill*100)+'%"></div></div>';
  if(s.k==='hammer')h='<div class="rmg-t">🔨 Desamasse a lataria</div><div class="rmg-s">Aperte <b>ESPAÇO</b> várias vezes (ou toque rápido) até encher</div><div class="rmg-bar" data-k="tap"><div class="rmg-fill" style="width:'+(s.fill*100)+'%"></div></div>';
  el.innerHTML='<div class="rmg-box'+(s.flash>0?' good':s.flash<0?' bad':'')+'">'+step+h+'<div class="rmg-esc">Esc — parar</div></div>';}
addEventListener('keydown',e=>{if(!RMG.on)return;if(e.repeat&&RMG.st.k!=='hammer')return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)rmgInput(e.code);},true);
STEP.repair.update=function(m,s,dt){rmgUpdate(dt);const left=m.data.rep.filter(r=>r.p<2.5);m.obj=s.obj+' ('+(s.n-left.length)+'/'+s.n+')';if(!left.length&&!RMG.on)return true;
  if(RMG.on){m.obj='Consertando o carro… (mini game)';return false;}
  let best=left[0],bd=1e9;for(const r of left){const d=Math.hypot(r.v.pos.x-player.pos.x,r.v.pos.z-player.pos.z);if(d<bd){bd=d;best=r;}}m.target={car:best.v};
  if(bd<3&&!player.car){m.obj=s.obj+' — aperte E perto do carro para consertar ('+(s.n-left.length)+'/'+s.n+')';
    if(keys.KeyE&&!m.data.eHeld&&!uiMode)rmgOpen(best);}
  m.data.eHeld=!!keys.KeyE;return false;};
