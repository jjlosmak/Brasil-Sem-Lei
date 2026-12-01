'use strict';
// ===================== MAPA (M) — visual novo =====================
// Por cima de bigmap.js (e das camadas que acrescentam lugares: ladeira, ruas):
//  - cores mais vivas, fundo com profundidade, alfinetes coloridos por tipo de lugar;
//  - nomes de ruas escritos no mapa (sem alfinete) quando dá zoom;
//  - clicar num lugar já traça a rota; clicar num ponto vazio põe uma bandeira de destino e traça a rota;
//    o cartão embaixo mostra distância/tempo e deixa salvar o ponto ou limpar a rota;
//  - filtros por categoria, busca na lista, botões de zoom e de centralizar;
//  - linha da rota igual à do minimapa (azul com contorno e setas).
const BM2={hide:{},q:'',sel:null,flag:null,card:null,built:false};
const BM2_CAT={'Lojas e serviços':{c:'#ff8a1f',ic:'🛍'},'Lugares':{c:'#13b39b',ic:'📍'},'Concessionárias':{c:'#37c24a',ic:'🚗'},'Viagem':{c:'#8b5cf6',ic:'🛣'},
  'Pontos de ônibus':{c:'#2f8cff',ic:'🚏'},'Meus pontos':{c:'#e8244f',ic:'📌'},'Ruas':{c:'#cfd8e3',ic:'🛣'}};
// ruas viram rótulos (não alfinetes)
{const bp=bmPlaces;bmPlaces=function(){const out=bp.apply(this,arguments);for(const p of out)if(p.cat==='Lugares'&&(p.icon==='🛣'||p.icon==='🛤'||p.icon==='⛔'))p.cat='Ruas';return out;};}
function bm2Fmt(L){return L>950?(L/1000).toFixed(1).replace('.',',')+' km':Math.max(10,Math.round(L/10)*10)+' m';}
function bm2RouteLen(){let L=0;const P=gps.path||[];for(let i=1;i<P.length;i++)L+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);return L;}
function bm2Build(){if(BM2.built||!BM.el)return;BM2.built=true;const css=document.createElement('style');css.textContent=`
  #bigmap{background:radial-gradient(ellipse at 40% 45%,#13233b 0%,#0a1220 55%,#05080f 100%)!important}
  #bigmap .side{background:linear-gradient(180deg,#141b27,#0f141d)!important;border-left:1px solid #2b3647!important}
  #bigmap .hd b{color:#ffd23f!important}#bigmap .cat{color:#7fc8ff!important}
  #bigmap .it{border-radius:8px!important}#bigmap .it:hover,#bigmap .it.hl{background:#1f3048!important}
  #bigmap .it .ic{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;font-size:13px;color:#fff}
  #bigmap .srch{margin:8px 10px 2px;position:relative}#bigmap .srch input{width:100%;box-sizing:border-box;background:#0b1018;color:#fff;border:1px solid #33445c;border-radius:18px;padding:7px 12px 7px 30px;font:13px 'Segoe UI',Arial;outline:none}
  #bigmap .srch input:focus{border-color:#2fb8ff}#bigmap .srch:before{content:'🔎';position:absolute;left:10px;top:6px;font-size:13px;opacity:.7}
  #bigmap .chips{position:absolute;left:12px;top:46px;display:flex;flex-wrap:wrap;gap:6px;max-width:70%}
  #bigmap .chip{display:flex;align-items:center;gap:5px;background:rgba(10,16,26,.85);border:1px solid #2e3b4f;border-radius:16px;padding:4px 10px 4px 6px;font:600 12px 'Segoe UI',Arial;color:#dfe8f2;cursor:pointer;user-select:none}
  #bigmap .chip i{width:12px;height:12px;border-radius:50%;display:inline-block}#bigmap .chip.off{opacity:.42}#bigmap .chip.off i{background:#555!important}
  #bigmap .zoom{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:6px}
  #bigmap .zoom button{width:36px;height:36px;border-radius:10px;background:rgba(10,16,26,.88);border:1px solid #2e3b4f;color:#fff;font:700 18px Arial;padding:0}
  #bigmap .zoom button:hover{border-color:#2fb8ff}
  #bigmap .card{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);min-width:300px;max-width:440px;background:rgba(12,19,31,.95);border:1px solid #2e3b4f;border-radius:14px;
    padding:12px 14px;box-shadow:0 8px 26px rgba(0,0,0,.55);display:none;font-family:'Segoe UI',Arial}
  #bigmap .card.on{display:block}#bigmap .card .t{display:flex;align-items:center;gap:10px}#bigmap .card .ic{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;color:#fff;flex:none}
  #bigmap .card .nm{font:700 15px 'Segoe UI',Arial;color:#fff}#bigmap .card .ds{font:13px 'Segoe UI',Arial;color:#9fe4ff;margin-top:2px}
  #bigmap .card .row{display:flex;gap:8px;margin-top:10px}#bigmap .card button{flex:1;border-radius:9px;padding:7px 8px;font:600 13px 'Segoe UI',Arial;border:1px solid #3a4a62;background:#1b2636;color:#fff}
  #bigmap .card button.go{background:#1592e6;border-color:#36b0ff}#bigmap .card button:hover{filter:brightness(1.15)}
  #bigmap .hint{position:absolute;left:12px;bottom:14px;font:12px 'Segoe UI',Arial;color:#8ea2b8;background:rgba(5,8,15,.7);padding:4px 8px;border-radius:8px}`;document.head.appendChild(css);
  // o bigmap.js original escuta o "soltar o botão" na janela, mas o próprio painel do mapa barra a propagação,
  // então o clique esquerdo nunca chegava (e o arrasto ficava preso). Aqui o clique é tratado no próprio canvas.
  BM.cv.addEventListener('mouseup',e=>{if(e.button!==0||!BM.drag)return;const wasDrag=BM.moved;BM.drag=null;if(wasDrag)return;const h=bmHit(e.offsetX,e.offsetY);
    if(h)bmRoute(h);else{const w=bmToWorld(e.offsetX,e.offsetY);bmRoute({name:'Ponto no mapa',x:w.x,z:w.z});}});
  BM.el.addEventListener('mouseup',()=>{BM.drag=null;});
  BM.cv.addEventListener('mouseleave',()=>{if(BM.hover){BM.hover=null;bmDraw();}});
  // ponto salvo em cima do destino atual: a rota passa a usar o nome dado
  BM.el.querySelector('.pin [data-a=save]').addEventListener('click',()=>{const p=bmPins()[bmPins().length-1];if(p&&gps.target&&Math.abs(gps.target.x-p.x)<0.5&&Math.abs(gps.target.z-p.z)<0.5){gps.target.name=p.name;BM.routeName=p.name;bmList();bmDraw();}});
  const mp=BM.el.querySelector('.mp');
  const chips=document.createElement('div');chips.className='chips';mp.appendChild(chips);BM2.chips=chips;
  const zoom=document.createElement('div');zoom.className='zoom';zoom.innerHTML='<button data-z="in" title="Aproximar">+</button><button data-z="out" title="Afastar">−</button><button data-z="me" title="Centralizar em você">◎</button>';mp.appendChild(zoom);
  zoom.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();const z=b.dataset.z;if(z==='me'){const f=bmFocus(),p=posiçãoTraçada(curMap,f.x,f.z);BM.cx=p.x;BM.cz=p.z;}else BM.zoom=clamp(BM.zoom*(z==='in'?1.35:1/1.35),0.5,7);bmDraw();});
  ['mousedown','mouseup'].forEach(ev=>{zoom.addEventListener(ev,e=>e.stopPropagation());chips.addEventListener(ev,e=>e.stopPropagation());});
  const card=document.createElement('div');card.className='card';mp.appendChild(card);BM2.card=card;['mousedown','mouseup'].forEach(ev=>card.addEventListener(ev,e=>e.stopPropagation()));
  const hint=document.createElement('div');hint.className='hint';hint.textContent='Clique num lugar ou em qualquer ponto para ir · botão direito salva um ponto';mp.appendChild(hint);
  const srch=document.createElement('div');srch.className='srch';srch.innerHTML='<input placeholder="Buscar lugar…" maxlength="30">';BM.list.parentElement.insertBefore(srch,BM.list);
  const si=srch.querySelector('input');si.addEventListener('input',()=>{BM2.q=si.value.trim().toLowerCase();bm2Filter();});
  si.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){si.value='';BM2.q='';bm2Filter();si.blur();}else if(e.key==='Enter'){const el=BM.list.querySelector('.it:not([style*="none"])');if(el)el.click();}});
  BM.el.querySelector('.hd small').textContent='Clique: ir até lá · Botão direito: salvar ponto · Roda/+−: zoom · Arrastar: mover · M/Esc: fechar';}
function bm2Chips(){if(!BM2.chips)return;const cats={};for(const p of BM.places||[])cats[p.cat]=(cats[p.cat]||0)+1;let h='';
  for(const c in BM2_CAT)if(cats[c])h+='<div class="chip'+(BM2.hide[c]?' off':'')+'" data-c="'+c+'"><i style="background:'+BM2_CAT[c].c+'"></i>'+c+'</div>';
  BM2.chips.innerHTML=h;BM2.chips.querySelectorAll('.chip').forEach(el=>el.onclick=e=>{e.stopPropagation();const c=el.dataset.c;BM2.hide[c]=!BM2.hide[c];bm2Chips();bmDraw();});}
function bm2Filter(){if(!BM.list)return;const q=BM2.q;let cat=null,any=false;const flush=()=>{if(cat)cat.style.display=any?'':'none';};
  for(const el of BM.list.children){if(el.classList.contains('cat')){flush();cat=el;any=false;continue;}const ok=!q||el.textContent.toLowerCase().includes(q);el.style.display=ok?'':'none';if(ok)any=true;}flush();}
function bm2Card(){const c=BM2.card;if(!c)return;const s=BM2.sel;if(!s){c.classList.remove('on');return;}
  const col=(BM2_CAT[s.cat]||BM2_CAT['Lugares']).c,L=bm2RouteLen(),routed=gps.target&&Math.abs(gps.target.x-s.x)<0.5&&Math.abs(gps.target.z-s.z)<0.5;
  const f=bmFocus(),crow=Math.hypot(s.x-f.x,s.z-f.z),min=Math.max(1,Math.round((L||crow)/(player.car?11:1.6)/60));
  c.innerHTML='<div class="t"><div class="ic" style="background:'+col+'">'+(s.icon||'📍')+'</div><div><div class="nm">'+s.name+'</div><div class="ds">'+
    (routed&&L?'🧭 Rota traçada · '+bm2Fmt(L)+' · ~'+min+' min '+(player.car?'de carro':'a pé'):'A '+bm2Fmt(crow)+' em linha reta')+'</div></div></div><div class="row">'+
    (routed?'':'<button class="go" data-a="go">🧭 Ir até lá</button>')+(BM2.flag?'<button data-a="save">📌 Salvar ponto</button>':'')+
    (s.pin!=null?'<button data-a="del">🗑 Apagar ponto</button>':'')+(routed?'<button data-a="clear">✕ Limpar rota</button>':'')+'<button data-a="x">Fechar</button></div>';
  c.classList.add('on');
  c.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=b.dataset.a;
    if(a==='go')bmRoute(s);
    else if(a==='save'){BM.pendingPin={x:s.x,z:s.z};const box=BM.el.querySelector('.pin'),inp=box.querySelector('input');box.classList.add('on');inp.value='Ponto '+(bmPins().length+1);inp.focus();inp.select();BM2.flag=null;BM2.sel=null;bmDraw();}
    else if(a==='del'){bmPins().splice(s.pin,1);BM2.sel=null;bmList();bmDraw();}
    else if(a==='clear'){gps.target=null;gps.path=[];if(typeof GPSN!=='undefined'){GPSN.full=[];GPSN.key='';}BM.routeName=null;BM2.flag=null;bmList();bmDraw();}
    else{BM2.sel=null;bmDraw();}
    bm2Card();});}
// clicar = selecionar + traçar rota; ponto vazio ganha bandeira
{const br=bmRoute;bmRoute=function(p){const r=br.apply(this,arguments);if(typeof gpsnRoute==='function'&&!(indoor&&indoorReturn)){const f=focusPos();gps.path=gpsnRoute(f,{x:p.x,z:p.z})||gps.path;}const real=(BM.places||[]).find(q=>q.name===p.name&&Math.abs(q.x-p.x)<0.5&&Math.abs(q.z-p.z)<0.5);
  BM2.sel=real||Object.assign({icon:'🏁',cat:'Meus pontos'},p);BM2.flag=real?null:{x:p.x,z:p.z};if(BM.open){bm2Card();bmDraw();}return r;};}
// área de clique maior e respeitando os filtros; alfinete tem a cabeça acima do ponto
bmHit=function(px,py){let best=null,bd=20;for(const p of BM.places||[]){if(BM2.hide[p.cat])continue;if(p.cat==='Ruas'&&BM.zoom<1.5)continue;const q=bmToScreen(p.x,p.z),r=bm2PinR(p),hy=p.cat==='Ruas'||p.cat==='Pontos de ônibus'?q.y:q.y-r-7;
  const d=Math.min(Math.hypot(q.x-px,hy-py),Math.hypot(q.x-px,q.y-py));if(d<bd){bd=d;best=p;}}return best;};
function bm2PinR(p){return p.cat==='Pontos de ônibus'?6:BM.hover===p||BM2.sel===p?14:11;}
{const bl=bmList;bmList=function(){const r=bl.apply(this,arguments);if(BM.list){BM.list.querySelectorAll('.it .ic').forEach(ic=>{const el=ic.parentElement,p=BM.places[+el.dataset.i];const col=p?(BM2_CAT[p.cat]||BM2_CAT['Lugares']).c:'#d4a000';ic.style.background=col;});
  BM.list.querySelectorAll('.it').forEach(el=>{const p=BM.places[+el.dataset.i];if(p&&BM2.hide[p.cat])el.style.opacity=.5;});bm2Filter();}bm2Chips();return r;};}
{const bo=bmOpen;bmOpen=function(){const first=!BM.cv;const r=bo.apply(this,arguments);if(!BM.open)return r;bm2Build();if(first||BM.zoom<1.5)BM.zoom=Math.max(BM.zoom,1.6);
  if(gps.target&&gps.target.map===curMap){const p=(BM.places||[]).find(q=>Math.abs(q.x-gps.target.x)<0.5&&Math.abs(q.z-gps.target.z)<0.5);BM2.sel=p||Object.assign({icon:'🏁',cat:'Meus pontos'},gps.target);BM2.flag=p?null:{x:gps.target.x,z:gps.target.z};}else{BM2.sel=null;BM2.flag=null;}
  bmList();bm2Card();bmDraw();return r;};}
function bm2Pin(g,x,y,r,col,icon,hl){g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=6;g.shadowOffsetY=2;const hy=y-r-7;
  g.fillStyle=col;g.beginPath();g.arc(x,hy,r,Math.PI*0.82,Math.PI*0.18,false);g.lineTo(x,y);g.closePath();g.fill();g.restore();
  g.strokeStyle=hl?'#fff':'rgba(255,255,255,.85)';g.lineWidth=hl?2.5:1.5;g.beginPath();g.arc(x,hy,r,Math.PI*0.82,Math.PI*0.18,false);g.lineTo(x,y);g.closePath();g.stroke();
  g.font=(r>12?15:12)+'px "Segoe UI Emoji",Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(icon,x,hy+1);}
function bm2Label(g,x,y,txt,col,bold){g.font=(bold?'700 ':'600 ')+'12px "Segoe UI",Arial';const tw=g.measureText(txt).width;g.fillStyle='rgba(8,12,20,.82)';
  const bx=x-tw/2-6,by=y-9;g.beginPath();if(g.roundRect)g.roundRect(bx,by,tw+12,18,9);else g.rect(bx,by,tw+12,18);g.fill();g.fillStyle=col||'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+0.5);}
bmDraw=function(){if(!BM.g)return;const g=BM.g,W=BM.cv.clientWidth,H=BM.cv.clientHeight,MC=bmCanvasInfo(),s=bmScale();g.clearRect(0,0,W,H);
  // grade sutil no fundo
  g.strokeStyle='rgba(120,170,255,.05)';g.lineWidth=1;const step=Math.max(24,50*s);const o0=bmMapScreen(0,0);
  for(let x=((o0.x%step)+step)%step;x<W;x+=step){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}for(let y=((o0.y%step)+step)%step;y<H;y+=step){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
  // mapa com cores mais vivas e sombra
  const o=bmMapScreen(MC.x0,MC.z0),mw=MC.c.width/MAP_S*s,mh=MC.c.height/MAP_S*s;g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=30;g.fillStyle='#000';g.fillRect(o.x,o.y,mw,mh);g.restore();
  g.save();g.imageSmoothingEnabled=BM.zoom<2.5;g.filter=curMap==='porto'?'saturate(1.5) brightness(1.12) contrast(1.06)':'saturate(1.08) brightness(1.04) contrast(1.04)';g.drawImage(MC.c,o.x,o.y,mw,mh);g.restore();
  // nomes de ruas
  const lab=[];if(!BM2.hide['Ruas']&&BM.zoom>=1.5)for(const p of BM.places)if(p.cat==='Ruas'){const q=bmToScreen(p.x,p.z);if(q.x<-80||q.y<-20||q.x>W+80||q.y>H+20)continue;
    g.font='italic 600 11px "Segoe UI",Arial';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(5,8,15,.85)';g.strokeText(p.name,q.x,q.y);g.fillStyle=BM.hover===p?'#ffd23f':'#e6edf5';g.fillText(p.name,q.x,q.y);}
  // rota (azul com contorno e setas; amarela se for objetivo de missão)
  if(gps.path&&gps.path.length>1&&!indoor){const pts=[];caminhoTraçado(gps.path,curMap,p=>{const q=bmMapScreen(p.x,p.z);pts.push(q);});
    const core=gps.auto?'#ffd000':'#2fb8ff',edge=gps.auto?'#5a4300':'#0b3b66',w=Math.max(5,Math.min(14,s*1.6));
    const line=()=>{g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);};g.lineCap='round';g.lineJoin='round';
    line();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=w+6;g.stroke();g.strokeStyle=edge;g.lineWidth=w+3;g.stroke();g.strokeStyle=core;g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=Math.max(1.5,w*0.3);g.stroke();
    g.fillStyle='#fff';let acc=18;const gap=Math.max(26,w*4),a2=w*0.45;
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<0.01)continue;const ang=Math.atan2(b.y-a.y,b.x-a.x);
      while(acc<l){const x=a.x+(b.x-a.x)*acc/l,y=a.y+(b.y-a.y)*acc/l;g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(a2,0);g.lineTo(-a2*0.8,-a2*0.85);g.lineTo(-a2*0.35,0);g.lineTo(-a2*0.8,a2*0.85);g.closePath();g.fill();g.restore();acc+=gap;}acc-=l;}}
  // alfinetes
  const showLabels=BM.zoom>=2.1;const list=(BM.places||[]).filter(p=>p.cat!=='Ruas'&&!BM2.hide[p.cat]);
  list.sort((a,b)=>(a===BM.hover||a===BM2.sel)-(b===BM.hover||b===BM2.sel)||a.z-b.z);
  for(const p of list){const q=bmToScreen(p.x,p.z);if(q.x<-30||q.y<-40||q.x>W+30||q.y>H+30)continue;const hl=BM.hover===p||BM2.sel===p,col=(BM2_CAT[p.cat]||BM2_CAT['Lugares']).c,r=bm2PinR(p);
    if(p.cat==='Pontos de ônibus'){g.fillStyle=col;g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(q.x,q.y,hl?8:5,0,7);g.fill();g.stroke();if(hl)lab.push([q.x,q.y-16,p.name,'#ffd23f',true]);continue;}
    bm2Pin(g,q.x,q.y,r,col,p.icon,hl);if(hl)lab.push([q.x,q.y-2*r-20,p.name,'#ffd23f',true]);else if(showLabels||p.cat==='Meus pontos')lab.push([q.x,q.y+11,p.name,'#fff',false]);}
  // bandeira de destino (ponto livre) e ponto pendente
  const flag=(x,z,col)=>{const q=bmToScreen(x,z);g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=6;g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x,q.y-34);g.stroke();
    g.fillStyle=col;g.beginPath();g.moveTo(q.x,q.y-34);g.lineTo(q.x+22,q.y-27);g.lineTo(q.x,q.y-19);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();g.restore();g.fillStyle=col;g.beginPath();g.arc(q.x,q.y,4,0,7);g.fill();};
  if(BM2.flag)flag(BM2.flag.x,BM2.flag.z,'#2fb8ff');if(BM.pendingPin)flag(BM.pendingPin.x,BM.pendingPin.z,'#e8244f');
  // missão e próxima missão (pulsando)
  const mk=(x,z,col,txt)=>{const q=bmToScreen(x,z),k=Math.sin(performance.now()/180);g.fillStyle=col.replace(')',',.25)').replace('rgb','rgba');g.beginPath();g.arc(q.x,q.y,18+k*3,0,7);g.fill();
    g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(q.x,q.y,11,0,7);g.fill();g.stroke();g.fillStyle='#000';g.font='bold 13px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,q.x,q.y+1);};
  const sp=typeof storyTargetPos==='function'&&storyTargetPos();if(sp)mk(sp.x,sp.z,'rgb(212,160,0)','!');const tp=typeof missionTargetPos==='function'&&missionTargetPos();if(tp)mk(tp.x,tp.z,'rgb(255,208,0)','◎');
  // rótulos por cima de tudo
  for(const l of lab)bm2Label(g,l[0],l[1],l[2],l[3],l[4]);
  // jogador: bolinha azul com halo e seta
  const f=bmFocus(),q=bmToScreen(f.x,f.z),k=(Math.sin(performance.now()/300)+1)/2;g.fillStyle='rgba(47,184,255,'+(0.18+k*0.12)+')';g.beginPath();g.arc(q.x,q.y,22+k*5,0,7);g.fill();
  g.save();g.translate(q.x,q.y);g.rotate(-direçãoTraçada(curMap,f.x,f.z,f.h));g.fillStyle='#fff';g.beginPath();g.arc(0,0,12,0,7);g.fill();g.fillStyle='#1592e6';g.beginPath();g.arc(0,0,9.5,0,7);g.fill();
  g.beginPath();g.moveTo(0,-7);g.lineTo(5.5,5);g.lineTo(0,2.2);g.lineTo(-5.5,5);g.closePath();g.fillStyle='#fff';g.fill();g.restore();
  bm2Label(g,q.x,q.y+24,'Você','#9fe4ff',true);
  // escala
  const m50=50*s;g.fillStyle='rgba(5,8,15,.7)';g.fillRect(W-m50-34,H-40,m50+22,30);g.fillStyle='#fff';g.fillRect(W-m50-23,H-18,m50,3);g.fillRect(W-m50-23,H-22,2,7);g.fillRect(W-23-2,H-22,2,7);
  g.font='600 11px Arial';g.textAlign='center';g.textBaseline='alphabetic';g.fillText('50 m',W-23-m50/2,H-25);};
