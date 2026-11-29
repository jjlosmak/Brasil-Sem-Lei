'use strict';
// ===================== MAPA (tecla M) =====================
// Mapa da cidade atual com os pontos de referência escritos (lojas, serviços, missões, viagens e os pontos que o jogador marcar).
// Clique num lugar (no mapa ou na lista) = traçar rota pelo GPS. Botão direito no mapa = marcar um ponto seu, com nome.
// Roda do mouse = zoom, arrastar = mover. M ou Esc fecha. O jogo fica pausado enquanto o mapa está aberto.
const BM={open:false,zoom:1,cx:0,cz:0,drag:null,moved:false,hover:null,pendingPin:null,wasPaused:false,cv:null,g:null,list:null};
const BM_NAMES={house:'Apê do Lucas',hospital:'Hospital Municipal',police:'Delegacia',mechanic:'Oficina Turbo',guns:'Arsenal (loja de armas)',clothes:'Bloco Wear (roupas)',barber:'Barbearia Navalha (cabeleireiro)',
  market:'Mercadinho 24H',club:'Boate Noite Dourada',ferraz:'Grupo Ferraz',penthouse:'Edifício Mirante',apart:'Edifício Aurora',mansion:'Mansão do Barão',rodoviaria:'Rodoviária'};
const BM_ICON=Object.assign({},typeof SHOP_ICON!=='undefined'?SHOP_ICON:{},{dealer:'🚗',door:'🚪',travel:'🛣',bus:'🚌',pin:'📌',story:'!',mission:'◎'});
function bmPins(){if(!LIFE.pins)LIFE.pins=[];return LIFE.pins;}
function bmPlaces(){const out=[],seen={},map=curMap;const add=(name,x,z,icon,cat)=>{const k=name+'|'+Math.round(x)+'|'+Math.round(z);if(seen[k]||regionOf(x,z)!==map)return;seen[k]=1;out.push({name,x,z,icon:icon||'📍',cat:cat||'Lugares'});};
  for(const t in SHOPS_AT){const s=SHOPS_AT[t];const dealer=typeof DEALERS!=='undefined'&&DEALERS[t];add(BM_NAMES[t]||s.name||t,s.x,s.z,dealer?BM_ICON.dealer:(SHOP_ICON[t]||'📍'),dealer?'Concessionárias':['clothes','barber','guns','market','mechanic'].includes(t)||dealer?'Lojas e serviços':'Lugares');}
  if(map==='porto'){add(PRAÇA_PORTO.name,PRAÇA_PORTO.x,(PRAÇA_PORTO.start+PRAÇA_PORTO.end)/2,'🌳','Lugares');add('Rodoviária',MAPS.porto.rodov.x,MAPS.porto.rodov.z,'🚌','Lugares');add('Trapiche (pesca)',168,100,'🎣','Lugares');if(MAPS.porto.quiosque)add('Quiosque da praia',MAPS.porto.quiosque.x,MAPS.porto.quiosque.z,'🥥','Lugares');if(MAPS.porto.cais)add('Cais do Porto',MAPS.porto.cais.x,MAPS.porto.cais.z,'⚓','Lugares');}
  if(map==='vila'){const O=VZ;add('Padaria Pão Dourado',-26,O+27.2,'🥖','Lojas e serviços');add('Bar do Zeca',-28,O+13.6,'🍺','Lojas e serviços');add('Oficina do Seu Antônio',23,O+6,'🔧','Lojas e serviços');add('Igreja da Vila',-95,O+11.4,'⛪','Lugares');
    add('Feira',-56,O+31.6,'🍉','Lojas e serviços');add('Residencial Aurora (obra)',60,O+27.3,'🏗','Lugares');add('Casa da Dona Marta',17,O+26,'🏠','Lugares');add('Campo de futebol',79,O-30,'⚽','Lugares');}
  for(const d of DOORS)if(d.map===map&&d.label)add(d.label,d.x,d.z,BM_ICON.door,'Lugares');
  for(const t of TRAVEL)if(t.map===map)add(t.car?'Saída da cidade (carro)':'Ônibus intermunicipal',t.x,t.z,t.car?'🛣':'🚌','Viagem');
  if(typeof BUS!=='undefined'&&map==='porto')BUS.stops.forEach(s=>add('Ponto de ônibus — '+s.name,s.sh.x,s.sh.z,'🚏','Pontos de ônibus'));
  bmPins().forEach((p,i)=>{if(p.map===map)out.push({name:p.name,x:p.x,z:p.z,icon:'📌',cat:'Meus pontos',pin:i});});
  return out;}
function bmCanvasInfo(){const MC=(typeof MAPC!=='undefined'&&MAPC[curMap])||{c:mapC,x0:MAP_X0,z0:MAP_Z0};return MC;}
function bmBuild(){if(BM.cv)return;const css=document.createElement('style');css.textContent=`
  #bigmap{position:fixed;inset:0;z-index:58;background:#080a0e;display:none;font-family:'Segoe UI',Arial,sans-serif;color:#eee}
  #bigmap.on{display:flex}#bigmap .mp{flex:1;position:relative}#bigmap canvas{width:100%;height:100%;display:block;cursor:crosshair}
  #bigmap .side{width:300px;background:#12151b;border-left:2px solid #2a2f38;display:flex;flex-direction:column}
  #bigmap .hd{padding:12px 14px;border-bottom:1px solid #2a2f38}#bigmap .hd b{color:#ffd000;font-size:18px}#bigmap .hd small{display:block;color:#8a96a3;margin-top:4px;line-height:1.35}
  #bigmap .ls{overflow:auto;flex:1;padding:6px 8px 12px}#bigmap .cat{color:#ffd000;font:700 12px Arial;text-transform:uppercase;margin:12px 6px 4px;letter-spacing:.5px}
  #bigmap .it{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:6px;cursor:pointer;font-size:13px}#bigmap .it:hover,#bigmap .it.hl{background:#232935}
  #bigmap .it .ic{width:22px;text-align:center}#bigmap .it .nm{flex:1}#bigmap .it .ds{color:#7d8a96;font-size:11px}#bigmap .it .x{color:#c66;padding:0 4px}
  #bigmap .pin{padding:10px 12px;border-top:1px solid #2a2f38;display:none}#bigmap .pin.on{display:block}#bigmap .pin input{width:100%;box-sizing:border-box;background:#0b0d11;color:#fff;border:1px solid #ffd000;border-radius:5px;padding:6px;font:13px Arial}
  #bigmap .pin .row{display:flex;gap:6px;margin-top:6px}#bigmap button{background:#2a2e36;color:#fff;border:1px solid #555;border-radius:5px;padding:5px 9px;cursor:pointer;font:12px Arial}
  #bigmap .route{padding:8px 12px;border-top:1px solid #2a2f38;font-size:13px;color:#9fe0ff}`;document.head.appendChild(css);
  const d=document.createElement('div');d.id='bigmap';d.innerHTML=`<div class="mp"><canvas></canvas></div><div class="side"><div class="hd"><b class="ti">Mapa</b><small>Clique: traçar rota · Botão direito: marcar ponto · Roda: zoom · Arrastar: mover · M/Esc: fechar</small></div>
    <div class="route"></div><div class="ls"></div><div class="pin"><div style="font-size:12px;color:#ffd000;margin-bottom:4px">Nome do ponto</div><input maxlength="40"><div class="row"><button data-a="save">Salvar ponto</button><button data-a="cancel">Cancelar</button></div></div></div>`;
  document.body.appendChild(d);BM.el=d;BM.cv=d.querySelector('canvas');BM.g=BM.cv.getContext('2d');BM.list=d.querySelector('.ls');
  ['mousedown','mouseup','click','contextmenu','wheel','keydown'].forEach(ev=>d.addEventListener(ev,e=>e.stopPropagation()));
  const cv=BM.cv;cv.addEventListener('wheel',e=>{e.preventDefault();const w=bmMapPoint(e.offsetX,e.offsetY),k=e.deltaY<0?1.2:1/1.2;BM.zoom=clamp(BM.zoom*k,0.5,7);const w2=bmMapPoint(e.offsetX,e.offsetY);BM.cx+=w.x-w2.x;BM.cz+=w.z-w2.z;bmDraw();},{passive:false});
  cv.addEventListener('mousedown',e=>{if(e.button!==0)return;BM.drag={x:e.clientX,y:e.clientY,cx:BM.cx,cz:BM.cz};BM.moved=false;});
  addEventListener('mousemove',e=>{if(!BM.open)return;if(BM.drag){const s=bmScale(),dx=e.clientX-BM.drag.x,dy=e.clientY-BM.drag.y;if(Math.abs(dx)+Math.abs(dy)>4)BM.moved=true;BM.cx=BM.drag.cx-dx/s;BM.cz=BM.drag.cz-dy/s;bmDraw();}
    else if(e.target===cv){const h=bmHit(e.offsetX,e.offsetY);if(h!==BM.hover){BM.hover=h;bmDraw();}}});
  addEventListener('mouseup',e=>{if(!BM.open||!BM.drag)return;const wasDrag=BM.moved;BM.drag=null;if(wasDrag||e.target!==cv)return;const h=bmHit(e.offsetX,e.offsetY);
    if(h)bmRoute(h);else{const w=bmToWorld(e.offsetX,e.offsetY);bmRoute({name:'Ponto no mapa',x:w.x,z:w.z});}});
  cv.addEventListener('contextmenu',e=>{e.preventDefault();const w=bmToWorld(e.offsetX,e.offsetY);BM.pendingPin={x:w.x,z:w.z};const box=d.querySelector('.pin'),inp=box.querySelector('input');box.classList.add('on');inp.value='Ponto '+(bmPins().length+1);inp.focus();inp.select();bmDraw();});
  const pinBox=d.querySelector('.pin'),inp=pinBox.querySelector('input');
  const savePin=()=>{if(!BM.pendingPin)return;const name=(inp.value||'').trim()||('Ponto '+(bmPins().length+1));bmPins().push({name,x:BM.pendingPin.x,z:BM.pendingPin.z,map:curMap});BM.pendingPin=null;pinBox.classList.remove('on');showMsg('Ponto marcado: '+name);bmList();bmDraw();};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')savePin();else if(e.key==='Escape'){BM.pendingPin=null;pinBox.classList.remove('on');bmDraw();}});
  pinBox.querySelector('[data-a=save]').onclick=savePin;pinBox.querySelector('[data-a=cancel]').onclick=()=>{BM.pendingPin=null;pinBox.classList.remove('on');bmDraw();};}
function bmScale(){return BM.zoom*MAP_S*BM.fit;}
function bmMapPoint(px,py){const s=bmScale();return{x:BM.cx+(px-BM.cv.clientWidth/2)/s,z:BM.cz+(py-BM.cv.clientHeight/2)/s};}
function bmToWorld(px,py){const p=bmMapPoint(px,py);return curMap==='porto'?portoOrigem(p.x,p.z):p;}
function bmMapScreen(x,z){const s=bmScale();return{x:BM.cv.clientWidth/2+(x-BM.cx)*s,y:BM.cv.clientHeight/2+(z-BM.cz)*s};}
function bmToScreen(x,z){const p=posiçãoTraçada(curMap,x,z);return bmMapScreen(p.x,p.z);}
function bmHit(px,py){let best=null,bd=14;for(const p of BM.places){const q=bmToScreen(p.x,p.z),d=Math.hypot(q.x-px,q.y-py);if(d<bd){bd=d;best=p;}}return best;}
function bmRoute(p){if(typeof setGps==='function')setGps({name:p.name,x:p.x,z:p.z,icon:p.icon});if(typeof routePoints==='function'){const f=bmFocus();gps.path=routePoints({x:f.x,z:f.z},{x:p.x,z:p.z});}BM.routeName=p.name;bmList();bmDraw();}
function bmFocus(){if(indoor&&indoorReturn)return{x:indoorReturn.x,z:indoorReturn.z,h:indoorReturn.face||0};const f=focusPos();return{x:f.x,z:f.z,h:player.car?player.car.heading:player.group.rotation.y};}
function bmOpen(){if(BM.open||!started||(uiMode&&uiMode!=='map'))return;bmBuild();BM.open=true;BM.wasPaused=paused;paused=true;uiMode='map';if(typeof exitLock==='function')exitLock();BM.el.classList.add('on');
  const MC=bmCanvasInfo(),W=BM.cv.parentElement.clientWidth,H=BM.cv.parentElement.clientHeight;BM.cv.width=W*devicePixelRatio;BM.cv.height=H*devicePixelRatio;BM.g.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
  BM.fit=Math.min(W/MC.c.width,H/MC.c.height);const f=bmFocus(),p=posiçãoTraçada(curMap,f.x,f.z);BM.cx=p.x;BM.cz=p.z;if(BM.zoom<1)BM.zoom=1;BM.places=bmPlaces();
  BM.el.querySelector('.ti').textContent='Mapa — '+((MAPS[curMap]&&MAPS[curMap].name)||curMap);bmList();bmDraw();}
function bmClose(){if(!BM.open)return;BM.open=false;BM.el.classList.remove('on');BM.el.querySelector('.pin').classList.remove('on');BM.pendingPin=null;paused=BM.wasPaused;if(uiMode==='map')uiMode=null;if(typeof requestLock==='function')requestLock();}
function bmList(){if(!BM.list)return;BM.places=bmPlaces();const f=bmFocus(),cats={};BM.places.forEach(p=>{(cats[p.cat]||(cats[p.cat]=[])).push(p);});
  const order=['Meus pontos','Lojas e serviços','Lugares','Concessionárias','Viagem','Pontos de ônibus'];let h='';
  const next=typeof STORY!=='undefined'&&STORY[story]&&!mission?STORY[story]:null;if(next){const p=loc(next.at);h+='<div class="cat">Próxima missão</div><div class="it" data-k="story"><span class="ic">!</span><span class="nm">'+String(next.name).replace(/^\d+\s*·\s*/,'')+(p.map!==curMap?' <span class="ds">— em '+MAPS[p.map].name+'</span>':'')+'</span></div>';}
  order.forEach(c=>{if(!cats[c])return;h+='<div class="cat">'+c+'</div>';cats[c].sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z)).forEach(p=>{const i=BM.places.indexOf(p),d=Math.round(Math.hypot(p.x-f.x,p.z-f.z));
    h+='<div class="it'+(BM.routeName===p.name?' hl':'')+'" data-i="'+i+'"><span class="ic">'+p.icon+'</span><span class="nm">'+p.name+'</span><span class="ds">'+(d>950?(d/1000).toFixed(1)+' km':d+' m')+'</span>'+(p.pin!=null?'<span class="x" data-del="'+p.pin+'" title="Apagar">✕</span>':'')+'</div>';});});
  BM.list.innerHTML=h;BM.el.querySelector('.route').textContent=gps.target?'Rota ativa: '+gps.target.name+'  (clique em outro lugar para trocar)':'Nenhuma rota. Clique num lugar para traçar.';
  BM.list.querySelectorAll('.it').forEach(el=>el.onclick=e=>{const del=e.target.getAttribute('data-del');if(del!=null){bmPins().splice(+del,1);bmList();bmDraw();return;}
    if(el.dataset.k==='story'){const p=loc(STORY[story].at);if(p.map===curMap)bmRoute({name:'Próxima missão',x:p.x,z:p.z});else showMsg('A próxima missão é em '+MAPS[p.map].name+' — vá até a rodoviária ou a saída da cidade');return;}
    const p=BM.places[+el.dataset.i];if(p){bmRoute(p);const q=posiçãoTraçada(curMap,p.x,p.z);BM.cx=q.x;BM.cz=q.z;bmDraw();}});
  BM.list.querySelectorAll('.it').forEach(el=>el.onmouseenter=()=>{const p=BM.places[+el.dataset.i];BM.hover=p||null;bmDraw();});}
function bmDraw(){const g=BM.g,W=BM.cv.clientWidth,H=BM.cv.clientHeight,MC=bmCanvasInfo(),s=bmScale();g.fillStyle='#0d1116';g.fillRect(0,0,W,H);
  const o=bmMapScreen(MC.x0,MC.z0);g.imageSmoothingEnabled=BM.zoom<2.5;g.drawImage(MC.c,o.x,o.y,MC.c.width/MAP_S*s,MC.c.height/MAP_S*s);
  // rota
  if(gps.path&&gps.path.length>1&&!indoor){g.strokeStyle='#ff4fd8';g.lineWidth=Math.max(3,s*1.2);g.lineCap='round';g.lineJoin='round';g.beginPath();caminhoTraçado(gps.path,curMap,(p,i)=>{const q=bmMapScreen(p.x,p.z);i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y);});g.stroke();}
  // lugares
  const showLabels=BM.zoom>=1.25;g.textBaseline='middle';
  for(const p of BM.places){const q=bmToScreen(p.x,p.z);if(q.x<-30||q.y<-30||q.x>W+30||q.y>H+30)continue;const hl=BM.hover===p||BM.routeName===p.name,small=p.cat==='Pontos de ônibus';
    const r=small?7:hl?13:10;g.fillStyle=p.cat==='Meus pontos'?'#b8143c':hl?'#ffd000':'rgba(10,12,16,.85)';g.beginPath();g.arc(q.x,q.y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();
    g.font=(small?9:12)+'px "Segoe UI Emoji",Arial';g.textAlign='center';g.fillStyle='#fff';g.fillText(p.icon,q.x,q.y+1);
    if((showLabels&&!small)||hl||p.cat==='Meus pontos'){g.font='600 12px Arial';g.textAlign='left';const tw=g.measureText(p.name).width;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(q.x+r+3,q.y-9,tw+8,18);g.fillStyle=hl?'#ffd000':'#fff';g.fillText(p.name,q.x+r+7,q.y+1);}}
  // ponto pendente
  if(BM.pendingPin){const q=bmToScreen(BM.pendingPin.x,BM.pendingPin.z);g.fillStyle='#b8143c';g.beginPath();g.arc(q.x,q.y,10,0,7);g.fill();g.font='12px "Segoe UI Emoji"';g.textAlign='center';g.fillStyle='#fff';g.fillText('📌',q.x,q.y+1);}
  // missão e próxima missão
  const mk=(x,z,col,txt)=>{const q=bmToScreen(x,z);g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(q.x,q.y,11+Math.sin(performance.now()/180)*1.5,0,7);g.fill();g.stroke();g.fillStyle='#000';g.font='bold 13px Arial';g.textAlign='center';g.fillText(txt,q.x,q.y+1);};
  const sp=typeof storyTargetPos==='function'&&storyTargetPos();if(sp)mk(sp.x,sp.z,'#d4a000','!');const tp=typeof missionTargetPos==='function'&&missionTargetPos();if(tp)mk(tp.x,tp.z,'#ffd000','◎');
  // jogador
  const f=bmFocus(),q=bmToScreen(f.x,f.z);g.save();g.translate(q.x,q.y);g.rotate(-direçãoTraçada(curMap,f.x,f.z,f.h));g.beginPath();g.moveTo(0,-12);g.lineTo(9,9);g.lineTo(0,4);g.lineTo(-9,9);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#000';g.lineWidth=2;g.stroke();g.restore();
  g.font='600 12px Arial';g.textAlign='center';g.fillStyle='rgba(0,0,0,.7)';g.fillRect(q.x-22,q.y+14,44,16);g.fillStyle='#fff';g.fillText('Você',q.x,q.y+22);
  // escala
  const m50=50*s;g.fillStyle='#fff';g.fillRect(20,H-24,m50,3);g.textAlign='left';g.fillText('50 m',20,H-34);}
addEventListener('keydown',e=>{if(BM.open){if(e.code==='KeyM'||e.code==='Escape'){if(document.activeElement&&document.activeElement.tagName==='INPUT'&&e.code==='KeyM')return;e.preventDefault();e.stopImmediatePropagation();bmClose();}return;}
  if(e.code==='KeyM'&&!e.repeat&&started&&!uiMode){e.preventDefault();bmOpen();}},true);
setInterval(()=>{if(BM.open&&(storyTargetPos()||missionTargetPos()))bmDraw();},120);
