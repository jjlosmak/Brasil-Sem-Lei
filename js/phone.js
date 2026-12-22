'use strict';
// =====================================================================================
//  ETAPA 7 — CELULAR, APPS E GPS
//  · Celular na tela (tecla C): Mensagens, Chamadas, Navega Brasil (GPS), VaiJá,
//    Garagem, Eon Charge e Mercado Automotivo
//  · Ligações que tocam enquanto anda ou dirige: E atende, X recusa; perdidas ficam
//    no histórico e podem ser retornadas. Fala vira legenda "MARTA — TELEFONE".
//  · GPS: rota desenhada no minimapa até o objetivo da missão ou um lugar escolhido
//  · VaiJá: corrida de carro econômico, elétrico ou mototáxi, com motorista que busca
//    e leva até o destino
// =====================================================================================
Object.assign(LIFE0,{phone:{msgs:[],calls:[],lastCallDay:0,nextCallH:0,wakeDay:0}});
LIFE=Object.assign(JSON.parse(JSON.stringify(LIFE0)),LIFE);
const PH_MAX=40;
const nowLabel=()=>DIAS[LIFE.day%7].slice(0,3)+' '+String(Math.floor(tod)).padStart(2,'0')+':'+String(Math.floor((tod%1)*60)).padStart(2,'0');
const castOf=n=>Object.keys(CAST).find(k=>CAST[k].name===n);
// ---------- mensagens: todo phoneMsg do jogo vai para o histórico ----------
const _phoneMsg=phoneMsg;
phoneMsg=function(name,text,dur,tag){_phoneMsg(name,text,dur,tag);const P=LIFE.phone;P.msgs.unshift({from:name,text,at:nowLabel(),read:cell.open&&cell.app==='msgs'});if(P.msgs.length>PH_MAX)P.msgs.length=PH_MAX;};
// ---------- ligações ----------
let call=null;   // {id,name,lines,back,state:'ring'|'talk',t,i}
function callerName(id){return id==='lucas'?'Lucas':(CAST[id]&&CAST[id].name)||(RES[id]&&RES[id].name)||id;}
function callerCol(id){return(CAST[id]&&CAST[id].col)||(RES[id]&&RES[id].col)||'#7fb3ff';}
function incomingCall(id,lines,back){if(call||uiMode==='cutscene')return false;call={id,name:callerName(id),lines,back:back||null,state:'ring',t:0,i:0};
  const el=$('callCard');el.innerHTML='<div class="cc-n">📞 '+call.name+'</div><div class="cc-s">ligando...</div><div class="cc-k"><b>E</b> atender &nbsp; <b>X</b> recusar</div>';el.classList.add('on');ringT=0;return true;}
let ringT=0;
function answerCall(){if(!call||call.state!=='ring')return;call.state='talk';call.t=0;call.i=0;$('callCard').querySelector('.cc-s').textContent='em ligação';$('callCard').querySelector('.cc-k').innerHTML='<b>X</b> desligar';
  logCall(call.id,'atendida');}
function endCall(missed){if(!call)return;if(call.state==='ring')logCall(call.id,missed?'perdida':'recusada',call.back);$('callCard').classList.remove('on');call=null;}
function logCall(id,kind,back){const P=LIFE.phone;P.calls.unshift({id,name:callerName(id),kind,at:nowLabel(),back:back||null});if(P.calls.length>PH_MAX)P.calls.length=PH_MAX;}
function returnCall(i){const c=LIFE.phone.calls[i];if(!c||call)return;closeCell();const lines=c.back||(CALL_BACK[c.id]?CALL_BACK[c.id]():[[c.id,'Alô? Ah, oi! Tava tentando falar contigo. Nada urgente, só queria saber como você tá.'],['lucas','Tô bem. Depois a gente se fala.']]);
  call={id:c.id,name:c.name,lines,back:null,state:'talk',t:0,i:0};const el=$('callCard');el.innerHTML='<div class="cc-n">📞 '+c.name+'</div><div class="cc-s">em ligação</div><div class="cc-k"><b>X</b> desligar</div>';el.classList.add('on');
  c.kind=c.kind==='perdida'?'retornada':c.kind;logCall(c.id,'feita');}
function updateCall(dt){if(!call)return;call.t+=dt;
  if(call.state==='ring'){ringT-=dt;if(ringT<=0){ringT=1.6;beep(988,0.12,'sine',0.07);setTimeout(()=>beep(784,0.12,'sine',0.07),160);}if(call.t>14)endCall(true);return;}
  if(dlg||uiMode==='cutscene')return;   // conversa ao vivo tem prioridade; a ligação espera
  if(call.i<call.lines.length&&!psubCur&&!psubQ.length){const [w,t]=call.lines[call.i++];sayLine(callerName(w),'TELEFONE',t,callerCol(w));}
  if(call.i>=call.lines.length&&!psubCur&&!psubQ.length)endCall(false);}
const CALL_BACK={
  marta:()=>[['marta','Filho! Vi que você me ligou... ah, fui eu que liguei? Tô ficando velha. Tá tudo bem aí?'],['lucas','Tudo certo, mãe. Tô me virando.'],['marta','Se cuida. E come direito, viu?']],
  rafael:()=>[['rafael','E aí, irmão! Mal aí, tava no meio de um rolo. Depois te conto.'],['lucas','Que rolo, Rafael?'],['rafael','Nada de mais. Confia em mim.']]};
// ligações espontâneas do dia (uma por dia, em hora razoável, nunca durante missão)
function ambientCall(){const ch=ST.chapter||0,pool=[];
  pool.push({id:'marta',lines:[['marta',mpick(['Oi, filho. Só liguei pra ouvir sua voz.','Lucas, você almoçou? Não me venha com salgado de rodoviária.','Filho, a Dona Lúcia perguntou de você na feira.'])],['lucas',mpick(['Tô bem, mãe. Prometo que como direito.','Manda um abraço pra ela, mãe.','Tô na correria, mas tá tudo bem.'])],['marta','Deus te acompanhe, meu filho.']]});
  if(ch>=1&&ch<5)pool.push({id:'rafael',lines:[['rafael',mpick(['Irmão, tem uma parada boa surgindo. Depois te falo.','Lucas! Tu viu o jogo ontem? Que vergonha do nosso time.','Passa no boteco hoje? Tô pagando a primeira.'])],['lucas',mpick(['Se for coisa errada, nem me chama.','Vi. Nem me fala.','Vou ver se dá.'])],['rafael','Fechou. Tamo junto.']]});
  if(ch>=4)pool.push({id:'helena',lines:[['helena','Lucas, sou eu. Não posso falar muito. Só confirma que você tá seguro.'],['lucas','Tô. E você?'],['helena','Ainda de pé. A gente se fala pessoalmente.']]});
  if(LIFE.obra&&LIFE.obra.met)pool.push({id:'marcos',lines:[['marcos','Ô Lucas, é o Marcos! Passa na obra quando der, tem novidade.'],['lucas','Passo sim!']]});
  const c=mpick(pool);return incomingCall(c.id,c.lines);}
// ---------- celular na tela ----------
const cell={open:false,app:'home',sel:null};
const APPS=[{id:'msgs',name:'Mensagens',icon:'💬'},{id:'calls',name:'Chamadas',icon:'📞'},{id:'gps',name:'Navega Brasil',icon:'🧭'},{id:'vaija',name:'VaiJá',icon:'🚕'},
  {id:'garage',name:'Garagem',icon:'🚗'},{id:'eon',name:'Eon Charge',icon:'⚡'},{id:'market',name:'Mercado Automotivo',icon:'🏷'}];
function openCell(){if(uiMode||!started||indoor&&false)return;cell.open=true;cell.app='home';uiMode='phone';exitLock();renderCell();$('cell').classList.add('on');beep(660,0.04,'sine',0.05);}
function closeCell(){if(!cell.open)return;cell.open=false;$('cell').classList.remove('on');if(uiMode==='phone')uiMode=null;requestLock();}
function cellGo(app){cell.app=app;if(app==='msgs')LIFE.phone.msgs.forEach(m=>m.read=true);renderCell();}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
let cellActions=[];
function act(label,fn,cls){cellActions.push(fn);return '<button class="ph-b '+(cls||'')+'" data-a="'+(cellActions.length-1)+'">'+label+'</button>';}
function renderCell(){cellActions=[];const el=$('cellScreen'),P=LIFE.phone;let h='';const top='<div class="ph-top"><span>'+String(Math.floor(tod)).padStart(2,'0')+':'+String(Math.floor((tod%1)*60)).padStart(2,'0')+'</span><span>📶 '+(curMap==='sertao'?'1':'4')+'G  🔋</span></div>';
  const back=()=>act('‹ Voltar',()=>cellGo('home'),'ph-back');
  if(cell.app==='home'){const unread=P.msgs.filter(m=>!m.read).length,missed=P.calls.filter(c=>c.kind==='perdida').length;
    h+='<div class="ph-title">Santa Esperança</div><div class="ph-grid">'+APPS.map((a,i)=>{const badge=a.id==='msgs'&&unread?'<i>'+unread+'</i>':a.id==='calls'&&missed?'<i>'+missed+'</i>':'';
      return act('<span class="ph-ic">'+a.icon+badge+'</span><span>'+(i+1)+'. '+a.name+'</span>',()=>cellGo(a.id),'ph-app');}).join('')+'</div>';
    if(gps.target)h+='<div class="ph-note">🧭 Rota ativa: '+esc(gps.target.name)+'</div>';if(ride)h+='<div class="ph-note">🚕 '+esc(rideStatus())+'</div>';}
  else if(cell.app==='msgs'){h+=back()+'<div class="ph-title">💬 Mensagens</div>';if(!P.msgs.length)h+='<div class="ph-empty">Nenhuma mensagem.</div>';
    P.msgs.slice(0,20).forEach(m=>{h+='<div class="ph-msg"><b style="color:'+callerCol(castOf(m.from)||'')+'">'+esc(m.from)+'</b> <small>'+m.at+'</small><br>'+esc(m.text)+'</div>';});}
  else if(cell.app==='calls'){h+=back()+'<div class="ph-title">📞 Chamadas</div>';if(!P.calls.length)h+='<div class="ph-empty">Nenhuma chamada.</div>';
    P.calls.slice(0,14).forEach((c,i)=>{const ic={perdida:'🔴',recusada:'⛔',atendida:'🟢',feita:'↗️',retornada:'↩️'}[c.kind]||'•';
      h+='<div class="ph-row"><span>'+ic+' <b>'+esc(c.name)+'</b><br><small>'+c.kind+' · '+c.at+'</small></span>'+(c.kind==='perdida'?act('Retornar',()=>returnCall(i),'ph-s'):'')+'</div>';});}
  else if(cell.app==='gps'){h+=back()+'<div class="ph-title">🧭 Navega Brasil</div>';if(gps.target)h+=act('✖ Cancelar rota ('+esc(gps.target.name)+')',()=>{gps.target=null;renderCell();},'ph-warn');
    const mt=missionTargetPos()||storyTargetPos();if(mt)h+=act('⭐ Objetivo da missão',()=>{setGps({x:mt.x,z:mt.z,name:'Objetivo',map:curMap});closeCell();});
    gpsPlaces().forEach(p=>{h+=act(p.icon+' '+esc(p.name)+' <small>'+Math.round(focusDist(p.x,p.z))+' m</small>',()=>{setGps(p);closeCell();});});
    for(const m in MAPS)if(m!==curMap)h+=act('🛣 '+MAPS[m].name+' <small>outra cidade</small>',()=>{setGps(Object.assign({name:MAPS[m].name,map:m},MAPS[m].arriveFoot));closeCell();});}
  else if(cell.app==='vaija'){h+=back()+'<div class="ph-title">🚕 VaiJá</div>';
    if(ride){h+='<div class="ph-note">'+esc(rideStatus())+'</div>'+act('Cancelar corrida',()=>{cancelRide('Corrida cancelada.');renderCell();},'ph-warn');}
    else if(curMap==='sertao')h+='<div class="ph-empty">Nenhum motorista disponível em São Bento do Sertão. 😕<br><small>Use o ônibus na praça.</small></div>';
    else{const dest=gps.target&&gps.target.map===curMap?gps.target:null;
      h+='<div class="ph-note">Destino: <b>'+(dest?esc(dest.name):'escolha no Navega Brasil')+'</b></div>';
      if(!dest)h+=act('🧭 Escolher destino',()=>cellGo('gps'));
      else for(const k of Object.keys(RIDE_KINDS)){const K=RIDE_KINDS[k];if(k==='moto'&&curMap!=='vila'&&curMap!=='porto')continue;const price=rideFare(k,dest);
        h+=act(K.icon+' '+K.name+' <small>'+K.desc+'</small> <b>$'+price+'</b>',()=>{requestRide(k,dest);renderCell();},money<price?'ph-dis':'');}}}
  else if(cell.app==='garage'){h+=back()+'<div class="ph-title">🚗 Garagem</div>';if(typeof syncGarage==='function')syncGarage();const G=LIFE.garage||[];
    if(!G.length)h+='<div class="ph-empty">Você ainda não tem carro.<br><small>Compre numa concessionária, no Mercado Automotivo ou tune um carro na Oficina Turbo.</small></div>';
    G.forEach(e=>{const out=myCar&&myCar.garageId===e.id&&vehicles.includes(myCar);h+='<div class="ph-row"><span><b>'+esc(carName(e.type))+'</b>'+(e.id===LIFE.garageActive?' ★':'')+'<br><small>'+(out?Math.round(focusDist(myCar.pos.x,myCar.pos.z))+' m daqui':'na garagem')+'</small></span></div>';
      h+=act('📍 Trazer '+esc(carName(e.type))+' até aqui',()=>{garageToHere(e);closeCell();});if(out)h+=act('🧭 Mostrar no mapa',()=>{setGps({x:myCar.pos.x,z:myCar.pos.z,name:'Seu carro',map:regionOf(myCar.pos.x,myCar.pos.z)});closeCell();});});}
  else if(cell.app==='eon'){h+=back()+'<div class="ph-title">⚡ Eon Charge</div>';const c=player.car;if(c&&c.ev)h+='<div class="ph-note">🔋 '+esc(carName(c.type))+': <b>'+Math.round(c.bat)+'%</b></div>';
    if(curMap!=='porto')h+='<div class="ph-empty">Sem estações nesta cidade.<br><small>A rede Eon Charge está em Porto Dourado.</small></div>';
    CHARGERS.map((s,i)=>({s,i,d:focusDist(s.x,s.z)})).filter(o=>curMap==='porto').sort((a,b)=>a.d-b.d).forEach(o=>{const busy=vehicles.some(v=>v!==player.car&&Math.hypot(v.pos.x-o.s.x,v.pos.z-o.s.z)<3);
      h+=act('⚡ Estação '+(o.i+1)+' <small>'+Math.round(o.d)+' m · '+(busy?'ocupada':'livre')+'</small>',()=>{setGps({x:o.s.x,z:o.s.z,name:'Eon Charge '+(o.i+1),map:'porto'});closeCell();});});}
  else if(cell.app==='market'){h+=back()+'<div class="ph-title">🏷 Mercado Automotivo</div><div class="ph-empty"><small>Anúncios de hoje · '+DIAS[LIFE.day%7]+'</small></div>';
    marketAds().forEach(a=>{h+='<div class="ph-ad"><b>'+esc(carName(a.type))+'</b> '+a.year+' · '+a.km.toLocaleString('pt-BR')+' km<br><small>'+esc(a.seller)+' · '+MAPS[a.map].name+'</small><br><b class="ph-price">$'+a.price+'</b> '+
      act('🧭 Ver o carro',()=>{showAdCar(a);closeCell();},'ph-s')+'</div>';});}
  el.innerHTML=top+h;el.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();const f=cellActions[+b.dataset.a];if(f)f();});}
// ---------- teclado ----------
addEventListener('keydown',e=>{if(!started||e.repeat)return;
  if(call&&!uiMode){if(e.code==='KeyE'&&call.state==='ring'){answerCall();e.stopImmediatePropagation();return;}if(e.code==='KeyX'){endCall(false);e.stopImmediatePropagation();return;}}
  if(e.code==='KeyC'&&!paused){if(cell.open)closeCell();else if(!uiMode)openCell();e.stopImmediatePropagation();return;}
  if(cell.open){if(e.code==='Escape'||e.code==='Backspace'){if(cell.app==='home')closeCell();else cellGo('home');e.stopImmediatePropagation();e.preventDefault();return;}
    const n=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9'].indexOf(e.code);if(n>=0){const btns=[...$('cellScreen').querySelectorAll('[data-a]')].filter(b=>!b.classList.contains('ph-back'));
      if(btns[n])btns[n].click();e.stopImmediatePropagation();return;}}},true);

// =====================================================================================
//  GPS — Navega Brasil
// =====================================================================================
const gps={target:null,path:[],t:0,dist:0,label:''};
function gpsPlaces(){const out=[],seen={};const add=(name,x,z,icon)=>{if(seen[name])return;seen[name]=1;out.push({name,x,z,icon:icon||'📍',map:regionOf(x,z)});};
  if(curMap==='porto'){const N={house:'Casa',hospital:'Hospital Municipal',police:'Delegacia',mechanic:'Oficina Turbo',guns:'Arsenal',clothes:'Loja de roupas',barber:'Barbearia',market:'Mercadinho 24H',club:'Boate'};
    for(const t in N)if(SHOPS_AT[t])add(N[t],SHOPS_AT[t].x,SHOPS_AT[t].z,SHOP_ICON[t]);
    add('Rodoviária',MAPS.porto.rodov.x,MAPS.porto.rodov.z,'🚌');add('Trapiche',168,100,'🎣');if(MAPS.porto.quiosque)add('Quiosque da praia',MAPS.porto.quiosque.x,MAPS.porto.quiosque.z,'🥥');if(MAPS.porto.cais)add('Cais do Porto',MAPS.porto.cais.x,MAPS.porto.cais.z,'⚓');}
  if(curMap==='vila'){const O=VZ;add('Padaria Pão Dourado',-26,O+27.2,'🥖');add('Bar do Zeca',-28,O+13.6,'🍺');add('Oficina do Seu Antônio',23,O+6,'🔧');add('Igreja da Vila',-95,O+11.4,'⛪');
    add('Feira',-56,O+31.6,'🍉');add('Residencial Aurora',60,O+27.3,'🏗');add('Casa da Dona Marta',17,O+26,'🏠');add('Ponto de ônibus',-56,O+13.6,'🚌');add('Campo de futebol',79,O-30,'⚽');}
  for(const d of DOORS)if(d.map===curMap&&d.label)add(d.label,d.x,d.z,'🚪');
  for(const t of TRAVEL)if(t.map===curMap)add(t.car?'Saída da cidade (carro)':'Ônibus intermunicipal',t.x,t.z,t.car?'🛣':'🚌');
  return out.sort((a,b)=>focusDist(a.x,a.z)-focusDist(b.x,b.z)).slice(0,14);}
function setGps(p){gps.target=Object.assign({map:regionOf(p.x,p.z)},p);gps.t=0;showMsg('🧭 Rota para '+p.name);beep(740,0.05,'sine',0.06);}
// A* na malha de ruas de Porto Dourado
function roadPath(A,B){if(A===B)return[A];const open=[A],came={},g={[A]:0},h=i=>Math.abs(NODES[i].x-NODES[B].x)+Math.abs(NODES[i].z-NODES[B].z),f={[A]:h(A)};
  while(open.length){open.sort((a,b)=>f[a]-f[b]);const c=open.shift();if(c===B){const p=[c];let k=c;while(came[k]!=null){k=came[k];p.unshift(k);}return p;}
    for(const n of NODES[c].n){const ng=g[c]+Math.abs(NODES[n].x-NODES[c].x)+Math.abs(NODES[n].z-NODES[c].z);if(g[n]==null||ng<g[n]){came[n]=c;g[n]=ng;f[n]=ng+h(n);if(!open.includes(n))open.push(n);}}}return[A,B];}
const MAIN_Z={vila:VZ+20,sertao:SZ};
function routePoints(from,to){const map=regionOf(from.x,from.z);
  if(map==='porto'){const A=nearestNode(from.x,from.z),B=nearestNode(to.x,to.z);return[{x:from.x,z:from.z}].concat(roadPath(A,B).map(i=>({x:NODES[i].x,z:NODES[i].z})),[{x:to.x,z:to.z}]);}
  const mz=MAIN_Z[map];if(mz==null)return[from,to];if(Math.abs(from.z-mz)<4&&Math.abs(to.z-mz)<4)return[from,to];return[{x:from.x,z:from.z},{x:from.x,z:mz},{x:to.x,z:mz},{x:to.x,z:to.z}];}
function updateGps(dt){gps.t-=dt;const auto=missionTargetPos()||storyTargetPos();const T_=gps.target&&gps.target.map===curMap?gps.target:gps.target?travelFor(gps.target):auto?{x:auto.x,z:auto.z,name:'Objetivo',auto:true}:null;
  if(!T_){gps.path=[];gps.label='';return;}const f=focusPos();
  if(gps.target&&gps.target.map===curMap&&Math.hypot(f.x-gps.target.x,f.z-gps.target.z)<7){showMsg('🧭 Você chegou: '+gps.target.name);gps.target=null;gps.path=[];gps.label='';return;}
  if(gps.t<=0){gps.t=0.8;gps.path=routePoints(f,T_);let L=0;for(let i=1;i<gps.path.length;i++)L+=Math.hypot(gps.path[i].x-gps.path[i-1].x,gps.path[i].z-gps.path[i-1].z);gps.dist=L;gps.auto=!!T_.auto;
    gps.label=(T_.via?'🛣 '+T_.via+' → ':'🧭 ')+T_.name+' · '+(L>950?(L/1000).toFixed(1)+' km':Math.round(L/10)*10+' m');}
  const el=$('gpsHud');el.textContent=gps.label;el.style.display=gps.label&&!indoor?'block':'none';}
function travelFor(t){const car=!!player.car,tr=TRAVEL.find(q=>q.map===curMap&&q.car===car)||TRAVEL.find(q=>q.map===curMap);return tr?{x:tr.x,z:tr.z,name:car?'Rodovia':'Ônibus',via:'Viaje para '+MAPS[t.map].name}:null;}
function drawGpsRoute(){if(!gps.path.length||indoor)return;mmc.save();mmc.lineCap='round';mmc.lineJoin='round';
  mmc.strokeStyle='rgba(0,0,0,.55)';mmc.lineWidth=9;mmc.beginPath();caminhoTraçado(gps.path,curMap,(p,i)=>i?mmc.lineTo(mx(p.x),mz(p.z)):mmc.moveTo(mx(p.x),mz(p.z)));mmc.stroke();
  mmc.strokeStyle=gps.auto?'#ffd000':'#b45cff';mmc.lineWidth=5;mmc.stroke();mmc.restore();}

// =====================================================================================
//  VaiJá — corridas por aplicativo
// =====================================================================================
const RIDE_KINDS={eco:{name:'VaiJá Econômico',icon:'🚗',desc:'carro popular',mult:1,types:['popular','compact','hatch']},ev:{name:'VaiJá Elétrico',icon:'⚡',desc:'Eon Lumen, silencioso',mult:1.35,types:['ev']},
  moto:{name:'Mototáxi',icon:'🏍',desc:'chega rápido',mult:0.7,types:['moto']}};
let ride=null;   // {kind,dest,v,state:'coming'|'waiting'|'riding',fare,t}
const DRIVER_NAMES=['Cícero','Josiane','Wellington','Patrícia','Edvaldo','Luana','Raimundo','Kelly'];
function rideFare(k,dest){const d=dest?Math.hypot(dest.x-focusPos().x,dest.z-focusPos().z):500;return Math.max(6,Math.round((6+d*0.045)*RIDE_KINDS[k].mult));}
function rideStatus(){if(!ride)return'';const n=ride.driver;return ride.state==='coming'?n+' está a caminho ('+Math.round(focusDist(ride.v.pos.x,ride.v.pos.z))+' m)':ride.state==='waiting'?n+' chegou! Entre no carro (E)':'Em viagem para '+ride.dest.name;}
// Porto: a rota de um serviço que já está em uma faixa deve sair na direção
// em que está orientado, sem tentar retornar à interseção que acabou de deixar.
function portoServiceRoute(from,heading,to){
  const fx=-Math.sin(heading),fz=-Math.cos(heading),edges=[],byFrom=new Map();
  for(let A=0;A<NODES.length;A++)for(const B of NODES[A].n){
    const a=NODES[A],b=NODES[B],len=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
    if(len<=2*SEG_OFF+4)continue;
    const e={A,B,len,dx,dz,x:a.x-dz*LANE,z:a.z+dx*LANE,key:A+':'+B};edges.push(e);
    if(!byFrom.has(A))byFrom.set(A,[]);byFrom.get(A).push(e);
  }
  const along=(e,p)=>(p.x-e.x)*e.dx+(p.z-e.z)*e.dz;
  const side=(e,p)=>Math.abs((p.x-e.x)*e.dz-(p.z-e.z)*e.dx);
  const start=edges.map(e=>({e,t:along(e,from),l:side(e,from),dir:e.dx*fx+e.dz*fz}))
    .filter(a=>a.dir>.8&&a.t>=-2&&a.t<=a.e.len+2&&a.l<4.5)
    .sort((a,b)=>(a.l+4*(1-a.dir))-(b.l+4*(1-b.dir)))[0];
  if(!start)return null; // chamadas fora de faixa ainda usam a rota legada
  // Dijkstra sobre arestas direcionadas: nenhuma inversão de marcha no cruzamento;
  // se o destino fica para trás, o motorista contorna pelo grafo de ruas.
  const dist=new Map([[start.e.key,0]]),prev=new Map(),open=[start.e],done=new Set();
  while(open.length){open.sort((a,b)=>dist.get(a.key)-dist.get(b.key));const e=open.shift();if(done.has(e.key))continue;done.add(e.key);
    for(const n of byFrom.get(e.B)||[]){if(n.B===e.A)continue;const d=dist.get(e.key)+(e===start.e?Math.max(0,e.len-start.t):e.len);
      if(!dist.has(n.key)||d<dist.get(n.key)){dist.set(n.key,d);prev.set(n.key,e);open.push(n);}}
  }
  let goal=null;
  for(const e of edges){if(!dist.has(e.key))continue;const t=clamp(along(e,to),SEG_OFF+2,e.len-SEG_OFF-2);
    if(e===start.e&&t<start.t-2)continue;
    const x=e.x+e.dx*t,z=e.z+e.dz*t,off=Math.hypot(to.x-x,to.z-z),cost=dist.get(e.key)+(e===start.e?Math.max(0,t-start.t):t);
    if(!goal||off<goal.off-1e-6||Math.abs(off-goal.off)<1e-6&&cost<goal.cost)goal={e,t,x,z,off,cost};
  }
  if(!goal)return null;
  const route=[goal.e];while(route[0]!==start.e){const p=prev.get(route[0].key);if(!p)return null;route.unshift(p);}
  const pts=[];
  for(let i=0;i<route.length;i++){const e=route[i],last=i===route.length-1;
    if(i>0)pts.push(segPt(e.A,e.B,LANE,false));
    if(last){pts.push({x:goal.x,z:goal.z,stop:true});break;}
    if(i>0||start.t<e.len-SEG_OFF-1)pts.push(segPt(e.A,e.B,LANE,true));
  }
  return pts;
}
// rota de carro pelas ruas (pontos na faixa da direita)
function laneRoute(fromPt,heading,to){const map=regionOf(fromPt.x,fromPt.z);
  if(map==='porto'){const directed=portoServiceRoute(fromPt,heading,to);if(directed)return directed;const fx=-Math.sin(heading),fz=-Math.cos(heading);let A=nearestNode(fromPt.x+fx*12,fromPt.z+fz*12);const B=nearestNode(to.x,to.z),nodes=roadPath(A,B),pts=[];
    for(let i=0;i<nodes.length-1;i++){pts.push(segPt(nodes[i],nodes[i+1],LANE,false),segPt(nodes[i],nodes[i+1],LANE,true));}
    const last=nodes[nodes.length-1];let nb=NODES[last].n.reduce((b,n)=>{const d=distToSeg(to,NODES[last],NODES[n]);return d<b.d?{n,d}:b;},{n:NODES[last].n[0],d:1e9}).n;
    const a=NODES[last],b=NODES[nb],dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),t=clamp(((to.x-a.x)*dx+(to.z-a.z)*dz),SEG_OFF+2,Math.hypot(b.x-a.x,b.z-a.z)-SEG_OFF-2);
    pts.push(segPt(last,nb,LANE,false));pts.push({x:a.x+dx*t-dz*LANE,z:a.z+dz*t+dx*LANE,stop:true});return pts;}
  const O=MAPS[map].oz,east=to.x>fromPt.x,lz=map==='vila'?O+(east?22.2:17.8):O+(east?2.2:-2.2);return[{x:fromPt.x+(east?6:-6),z:lz},{x:clamp(to.x,-108,108),z:lz,stop:true}];}
function distToSeg(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/l2,0,1);return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);}
function requestRide(k,dest){if(ride||curMap==='sertao')return;const fare=rideFare(k,dest);if(money<fare){showMsg('Saldo insuficiente para a corrida ($'+fare+').');return;}
  const f=focusPos(),K=RIDE_KINDS[k];let sp=null,heading=0;
  if(curMap==='porto'){const cands=NODES.map((n,i)=>({i,d:Math.hypot(n.x-f.x,n.z-f.z)})).filter(o=>o.d>55&&o.d<120);for(let tries=0;tries<20&&!sp;tries++){const o=mpick(cands),B=mpick(NODES[o.i].n),p=segPt(o.i,B,LANE,false);
      if(freeSpot(p.x,p.z,6)){sp=p;heading=Math.atan2(-(NODES[B].x-NODES[o.i].x),-(NODES[B].z-NODES[o.i].z));}}}
  else{const O=MAPS[curMap].oz,west=f.x>0;for(const x0 of[100,88,76,64]){const x=west?-x0:x0,z=O+(west?22.2:17.8);if(freeSpot(x,z,6)&&Math.abs(x-f.x)>30){sp={x,z};break;}}heading=west?-Math.PI/2:Math.PI/2;}
  if(!sp){showMsg('Nenhum motorista por perto. Tente de novo.');return;}
  const v=spawnVehicle({x:sp.x,z:sp.z,heading,type:mpick(K.types),mode:'route',fixed:true,color:k==='ev'?0xe8eef2:undefined});v.driver=true;v.rideCar=true;v.routeSpeed=11;
  const pick=pickupPoint(f);v.route=laneRoute(sp,heading,pick);v.ri=0;
  ride={kind:k,dest:Object.assign({},dest),v,state:'coming',fare,t:0,driver:mpick(DRIVER_NAMES),pick};
  phoneMsg('VaiJá',ride.driver+' aceitou sua corrida ('+K.name+'). Chega em instantes.',5,'APP');}
function pickupPoint(f){if(curMap==='porto'){const A=nearestNode(f.x,f.z);return{x:f.x,z:f.z,node:A};}return{x:f.x,z:f.z};}
function cancelRide(msg){if(!ride)return;const v=ride.v;if(player.car===v){exitCar();}v.autopilot=false;if(vehicles.includes(v)){v.mode=regionOf(v.pos.x,v.pos.z)==='porto'?'civ':'route';if(v.mode==='civ')setCivRoute(v);else{v.route=MAPS[curMap].route;v.ri=0;}
    setTimeout(()=>{if(vehicles.includes(v)&&player.car!==v&&focusDist(v.pos.x,v.pos.z)>40)removeVehicle(v);},40000);}ride=null;if(msg)showMsg('🚕 '+msg);}
function routeDone(v){const r=v.route,last=r[r.length-1];return Math.hypot(last.x-v.pos.x,last.z-v.pos.z)<4.5;}
// motorista travado por alguém parado na faixa: buzina e a pessoa sai da frente
function unblockRide(v,dt){if(v.mode!=='route'||routeDone(v)){v.blockT=0;v.farT=0;return;}if(Math.abs(v.speed)>0.6){v.blockT=0;v.farT=0;return;}v.blockT=(v.blockT||0)+dt;v.farT=(v.farT||0)+dt;
  // preso longe da vista do jogador: avança pela rota sem ninguém ver
  if(!usesTrafficLanes(v)&&v.farT>6&&player.car!==v&&focusDist(v.pos.x,v.pos.z)>45){v.farT=0;const t=v.route[Math.min(v.ri,v.route.length-1)],dx=t.x-v.pos.x,dz=t.z-v.pos.z,d=Math.hypot(dx,dz);if(d>3){const s=Math.min(d-2,14);v.pos.x+=dx/d*s;v.pos.z+=dz/d*s;v.heading=Math.atan2(-dx,-dz);v.prevHeading=v.heading;}return;}
  if(v.blockT<3.5)return;v.blockT=0;
  const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);beep(330,0.25,'square',0.08);
  for(const p of peds){if(p.down>0||p.inside)continue;const rx=p.pos.x-v.pos.x,rz=p.pos.z-v.pos.z,ah=rx*fx+rz*fz;if(ah<0||ah>11||Math.abs(rx*fz-rz*fx)>1.8)continue;
    const side=(rx*fz-rz*fx)>=0?1:-1,nx=-fz*side,nz=fx*side;p.pos.x+=nx*2.6;p.pos.z+=nz*2.6;if(p.home){p.home={x:p.home.x+nx*2.6,z:p.home.z+nz*2.6,face:p.home.face};}say(p,mpick(['Opa, desculpa!','Calma, motorista!','Já vou, já vou!']),2);}
}
function updateRide(dt){if(!ride)return;const R=ride,v=R.v;R.t+=dt;unblockRide(v,dt);
  if(!vehicles.includes(v)||v.dead||v.burn>0){cancelRide('O motorista teve um problema. Corrida cancelada.');return;}
  if(regionOf(v.pos.x,v.pos.z)!==curMap&&player.car!==v){cancelRide('Você saiu da área da corrida.');return;}
  if(R.state==='coming'){if(R.t>150){cancelRide('O motorista não encontrou você. Corrida cancelada.');return;}
    if(routeDone(v)||focusDist(v.pos.x,v.pos.z)<7&&Math.abs(v.speed)<6){v.mode='parked';R.state='waiting';R.wt=0;beep(880,0.08,'square',0.06);setTimeout(()=>beep(880,0.08,'square',0.06),180);showMsg('🚕 '+R.driver+' chegou! Entre no carro (E)');}
    if(v.route&&v.ri>=v.route.length-1&&!routeDone(v)&&v.route.length)v.ri=v.route.length-1;return;}
  if(R.state==='waiting'){R.wt+=dt;if(R.wt>60){cancelRide(R.driver+' cansou de esperar.');}return;}
  if(R.state==='riding'){if(player.car!==v){const paid=Math.max(4,Math.round(R.fare*clamp(R.t/Math.max(20,R.eta),0.3,1)));money-=Math.min(money,paid);showMsg('🚕 Você desceu antes. Cobrado $'+paid+'.');cancelRide();return;}
    if(v.ri>=v.route.length-1&&!routeDone(v))v.ri=v.route.length-1;
    if(routeDone(v)){v.mode='parked';v.speed*=0.5;if(Math.abs(v.speed)<1){money-=Math.min(money,R.fare);showMsg('🚕 Chegamos: '+R.dest.name+'. Corrida: $'+R.fare);phoneMsg('VaiJá','Obrigado por viajar com '+R.driver+'! Avalie a corrida: ⭐⭐⭐⭐⭐',5,'APP');
      const d=R.dest;cancelRide();exitCar();if(gps.target&&d&&Math.hypot(gps.target.x-d.x,gps.target.z-d.z)<1)gps.target=null;}}}}
function boardRide(){const R=ride,v=R.v;player.car=v;v.autopilot=true;player.group.visible=false;camYaw=v.heading;camPitch=carCamInt?0.03:0.22;camInit=false;lastMouse=-10;
  v.route=laneRoute(v.pos,v.heading,R.dest);v.ri=0;v.mode='route';v.routeSpeed=R.kind==='moto'?13:12;R.state='riding';R.t=0;R.eta=Math.max(25,Math.hypot(R.dest.x-v.pos.x,R.dest.z-v.pos.z)/9);
  if(!gps.target)gps.target=Object.assign({},R.dest);say(player,'',0.1);sayLine(R.driver,'MOTORISTA',mpick(['Boa tarde! Pode ficar à vontade.','Opa! Já tô vendo a rota aqui no app.','Quer que eu ligue o ar?']),'#f2c230');}
function rideInteraction(f){if(!ride||ride.state!=='waiting'||player.car)return null;const v=ride.v;if(Math.hypot(v.pos.x-f.x,v.pos.z-f.z)>4.2)return null;return{label:'E — Entrar no VaiJá ('+ride.driver+')',fn:boardRide};}
// ---------- garagem: carro entregue perto do jogador ----------
function curbNear(f){if(curMap==='porto'){const A=nearestNode(f.x,f.z);let best=null,bd=1e9;for(const B of NODES[A].n){const a=NODES[A],b=NODES[B],dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z);
      for(let t=SEG_OFF+3;t<Math.hypot(b.x-a.x,b.z-a.z)-SEG_OFF-3;t+=4){const x=a.x+dx*t-dz*PLANE,z=a.z+dz*t+dx*PLANE,d=Math.hypot(x-f.x,z-f.z);if(d>8&&d<bd&&freeSpot(x,z,4.5)){bd=d;best={x,z,h:Math.atan2(-dx,-dz)};}}}return best;}
  const O=MAPS[curMap].oz,north=curMap==='vila'?f.z<O+20:f.z<O;for(let k=0;k<12;k++){const x=clamp(f.x+(k%2?1:-1)*(8+k*3),-105,105),z=curMap==='vila'?O+(north?15.6:24.4):O+(north?-3.6:3.6);if(freeSpot(x,z,4.5))return{x,z,h:north?Math.PI/2:-Math.PI/2};}return null;}
function deliverMyCar(){const spec=myCar&&!myCar.dead?myCar:myCarSpec;if(!spec)return;if(player.car&&player.car===myCar){showMsg('Você já está no seu carro.');return;}const s=curbNear(focusPos());if(!s){showMsg('Sem vaga por perto. Tente em outra rua.');return;}
  if(myCar&&!myCar.dead&&vehicles.includes(myCar)){myCar.pos.set(s.x,0,s.z);myCar.heading=s.h;myCar.prevHeading=s.h;myCar.speed=0;myCar.mode='parked';}
  else{const sp=myCarSpec,v=spawnVehicle({x:s.x,z:s.z,heading:s.h,mode:'parked',type:sp.type,color:sp.color,livery:sp.livery||undefined});v.up=Object.assign({},sp.up);applyUpgrades(v);v.hp=v.maxHp;v.nitro=v.nitroMax;v.owned=true;myCar=v;}
  showMsg('🚗 Seu carro foi deixado a '+Math.round(focusDist(s.x,s.z))+' m (marcado no GPS)');setGps({x:s.x,z:s.z,name:'Seu carro',map:curMap});}
// ---------- Mercado Automotivo: anúncios do dia ----------
const SELLERS=['Seu Valdir','Dona Neide','Jefferson','Carla','Seu Osmar','Tatiane','Paulo Roberto','Irmãos Silva Veículos'];
function seeded(n){let s=(LIFE.day*9301+n*49297)%233280;return()=>{s=(s*9301+49297)%233280;return s/233280;};}
function marketAds(){const R=seeded(7),types=Object.keys(CATALOG).filter(t=>CATALOG[t].price>0&&t!=='police'&&t!=='taxi'),ads=[];
  for(let i=0;i<6;i++){const type=types[Math.floor(R()*types.length)],age=1+Math.floor(R()*14),c=CATALOG[type],map=R()<0.7?'porto':'vila';
    ads.push({id:LIFE.day+'-'+i,type,year:2026-age,km:Math.round((age*11000+R()*20000)/100)*100,price:Math.max(250,Math.round(c.price/40*clamp(1-age*0.05,0.35,0.9)/10)*10),seller:SELLERS[Math.floor(R()*SELLERS.length)],map,
      color:mpickSeed(R,[0xc7cbd0,0xf1f1ed,0x1a1a1a,0xb52b2b,0x2a4a8a,0x6a6a6a]),slot:Math.floor(R()*100)});}return ads;}
function mpickSeed(R,a){return a[Math.floor(R()*a.length)];}
let adCar=null;
function adSpot(a){if(a.map==='vila'){const x=-90+(a.slot%9)*20;return{x,z:VZ+24.4,h:-Math.PI/2};}const A=a.slot%NODES.length,B=NODES[A].n[a.slot%NODES[A].n.length],na=NODES[A],nb=NODES[B],dx=Math.sign(nb.x-na.x),dz=Math.sign(nb.z-na.z);
  return{x:(na.x+nb.x)/2-dz*PLANE,z:(na.z+nb.z)/2+dx*PLANE,h:Math.atan2(-dx,-dz)};}
function showAdCar(a){if(adCar&&vehicles.includes(adCar)&&player.car!==adCar&&!adCar.owned)removeVehicle(adCar);const s=adSpot(a);
  if(a.map===curMap){adCar=spawnVehicle({x:s.x,z:s.z,heading:s.h,mode:'parked',type:a.type,color:a.color,fixed:true});adCar.forSale=a;adCar.driver=false;}
  setGps({x:s.x,z:s.z,name:carName(a.type)+' à venda',map:a.map});}
function adInteraction(f){if(!adCar||!adCar.forSale||!vehicles.includes(adCar)||player.car)return null;if(Math.hypot(adCar.pos.x-f.x,adCar.pos.z-f.z)>3.5)return null;const a=adCar.forSale,old=myCar&&!myCar.dead?myCar:myCarSpec;
  const trade=old?Math.round(((CATALOG[old.type]||{price:40000}).price/40)*0.35/10)*10:0,net=Math.max(0,a.price-trade);
  return{label:'E — Comprar '+carName(a.type)+' por $'+net+(trade?' (seu carro entra por $'+trade+')':''),fn:()=>{if(!pay(net))return;const v=adCar;if(myCar&&myCar!==v&&vehicles.includes(myCar)&&player.car!==myCar)removeVehicle(myCar);
    v.forSale=null;v.owned=true;v.up=v.up||{engine:0,tires:0,armor:0,nitro:0,neon:null,spoiler:false};myCar=v;myCarSpec={type:v.type,color:v.color,livery:v.livery||null,up:Object.assign({},v.up)};adCar=null;
    phoneMsg(a.seller,'Negócio fechado! Pode levar. A papelada eu mando depois.',5);saveGame(true);gps.target=null;}};}
// ---------- integração ----------
const _lifeInteractionP=lifeInteraction;
lifeInteraction=function(){const f=focusPos();return rideInteraction(f)||adInteraction(f)||_lifeInteractionP();};
const _sleepP=sleep;
sleep=function(h){_sleepP(h);if(h===8)setTimeout(phoneWake,2600);};
function phoneWake(){{const P=LIFE.phone;if(P.wakeDay===LIFE.day)return;P.wakeDay=LIFE.day;const ch=ST.chapter||0;
  phoneMsg(CAST.marta.name,mpick(ch>=5?['Filho, rezei por você essa noite. Me liga quando puder.','Bom dia, Lucas. Por favor, toma cuidado lá fora.']:['Bom dia, filho! Já tomou café? Tem cuscuz aqui se quiser passar.','Bom dia! Não esquece o guarda-chuva, que o rádio falou em chuva.','Acordou, dorminhoco? Me manda notícia.']),7);}}
function updatePhone(dt){updateCall(dt);updateGps(dt);updateRide(dt);
  if(cell.open){cell.rt=(cell.rt||0)-dt;if(cell.rt<=0){cell.rt=1;if(['home','vaija','eon','garage'].includes(cell.app))renderCell();}}
  const P=LIFE.phone,h=gameHours();if(!P.nextCallH||P.nextCallH<h-30)P.nextCallH=h+3+Math.random()*6;
  if(h>=P.nextCallH&&tod>=8.5&&tod<21&&!mission&&!uiMode&&!call&&!indoor){if(P.lastCallDay!==LIFE.day&&ambientCall())P.lastCallDay=LIFE.day;P.nextCallH=h+10+Math.random()*10;}}

registrarSistema('celular',updatePhone);

// ---------- Lucas segurando o celular: olhando a tela (app aberto) ou no ouvido (ligação) ----------
function phoneArm(dt){if(typeof animateDailyAction!=='function')return;const mode=player.car||player.down>0?null:call&&call.state==='talk'?'call':cell.open?(cell.app==='msgs'?'text':'phone'):null;animateDailyAction(player,dt,{daily:mode,phoneOverride:true});}
