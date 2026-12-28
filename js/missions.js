'use strict';
// ===================== HISTÓRIA, NPCs, DIÁLOGOS, CUTSCENES, MISSÕES =====================
function makeBeacon(c,r,h){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.4,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const cyl=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16,1,true),m);cyl.position.y=h/2;g.add(cyl);
  const ring=new THREE.Mesh(new THREE.RingGeometry(r*0.75,r,24).rotateX(-Math.PI/2),m);ring.position.y=0.25;g.add(ring);g.renderOrder=2;scene.add(g);g.userData.mat=m;return g;}
const destBeacon=makeBeacon(0xffd000,4,7);destBeacon.visible=false;
const arrow=new THREE.Mesh(new THREE.ConeGeometry(0.7,1.4,4).rotateX(Math.PI),new THREE.MeshBasicMaterial({color:0xffd000}));arrow.visible=false;scene.add(arrow);
let mission=null,missionCD=0;
function inZone(x,z,r){const f=focusPos();return Math.hypot(f.x-x,f.z-z)<r;}
function farRoadSpot(minD){for(let t=0;t<80;t++){const A=Math.floor(Math.random()*NODES.length),B=mpick(NODES[A].n),a=NODES[A],b=NODES[B];const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),tt=0.3+Math.random()*0.4;
    const x=lerp(a.x,b.x,tt)-dz*PLANE,z=lerp(a.z,b.z,tt)+dx*PLANE;if(focusDist(x,z)>minD&&freeSpot(x,z,7))return{x,z,heading:Math.atan2(-dx,-dz)};}
  return{x:-56,z:-84+PLANE,heading:Math.PI/2};}
function curbSpot(minD){for(let t=0;t<80;t++){const bi=Math.floor(Math.random()*5),bj=Math.floor(Math.random()*5);if(PARKS[bi+','+bj])continue;const e=Math.floor(Math.random()*4),cx=BLOCKC[bi],cz=BLOCKC[bj],o=18.6,s=(Math.random()-0.5)*20;
    const p=e===0?{x:cx+s,z:cz-o}:e===1?{x:cx+o,z:cz+s}:e===2?{x:cx+s,z:cz+o}:{x:cx-o,z:cz+s};if(focusDist(p.x,p.z)>minD)return p;}return{x:0,z:-38};}

// ---------- NPCs com nome ----------
const NPCS={
  ze:{name:'Tio Zé',col:'#f39c12',look:{skin:0xb98058,shirt:0xffffff,pants:0x2c3e50,shoes:0x262626,hair:0x777777,hairStyle:'curto',hat:'bone',hatColor:0xd0302a,beard:'cheia'},
    home:()=>{const hd=HOTDOGS.find(h=>h.vendor==='ze');return{x:hd.vend.x,z:hd.vend.z,face:hd.ry};},chat:['Essa cidade já foi tranquila, sabia?','Cuidado com a polícia, sobrinho.','Meu molho especial é segredo de família!']},
  jorge:{name:'Jorginho',col:'#e67e22',look:{skin:0xf1c9a5,shirt:0x2980b9,pants:0x1e1e1e,shoes:0x262626,hair:0x8a4b2a,hairStyle:'rabo',hat:null,beard:null},
    home:()=>({x:SHOPS_AT.mechanic.x+0.6,z:SHOPS_AT.mechanic.z+4.5,face:-Math.PI/2}),chat:['Traz o carro aqui na oficina que eu deixo ele um foguete.','Nitro, neon, motor... é só pagar!','Lataria amassada? Eu conserto.']},
  kiko:{name:'Kiko',col:'#27ae60',look:{skin:0xd9a77c,shirt:0x27ae60,pants:0x2c3e50,shoes:0xf1c40f,hair:0xc9a35b,hairStyle:'moicano',hat:null,beard:null},
    home:()=>({x:56,z:-73.6,face:0}),chat:['Velocidade é tudo!','Já tunou seu carro na Marta?']},
  bia:{name:'Bia',col:'#a45cff',look:{skin:0xf1c9a5,shirt:0x1e1e1e,pants:0x34558a,shoes:0xe84393,hair:0xa45cff,hairStyle:'rabo',hat:'gorro',hatColor:0x111111,beard:null,shirtPat:'raio'},
    home:()=>({x:0,z:17.6,face:Math.PI}),chat:['Tô sempre de olho na cidade.','Precisando de informação, é comigo.']},
  cida:{name:'Dona Cida',col:'#e84393',look:{skin:0x8d5a3b,shirt:0xe84393,pants:0x6b4f3a,shoes:0x262626,hair:0xdddddd,hairStyle:'afro',hat:null,beard:null},
    home:()=>({x:-56,z:17.6,face:Math.PI}),chat:['Meus taxistas vivem sumindo!','Querido, você parece um bom motorista.']},
};
const npcEnt={};const npcMarks={};
function spawnNPCs(){for(const id in NPCS){if(id==='dante'&&campaignProgress()>=5)continue;const d=NPCS[id],h=d.home();const p=spawnPed(h.x,h.z,{look:d.look,role:'npc',home:h});p.npcId=id;p.name=d.name;npcEnt[id]=p;
    if(id==='ze'){const hd=HOTDOGS.find(x=>x.vendor==='ze');if(hd)hd.ent=p;}
    const g=new THREE.Group(),mm=new THREE.MeshBasicMaterial({color:0xffd000});addMesh(G(0.3,0.7,0.3),mm,0,0.5,0,false,false,g);addMesh(G(0.3,0.3,0.3),mm,0,-0.15,0,false,false,g);g.userData.mat=mm;scene.add(g);npcMarks[id]=g;}}
function npcHasJob(id){if(mission)return null;const st=STORY[story];if(st&&st.giver===id)return 'story';if(sideFor(id))return 'side';return null;}
function updateNPCs(){for(const id in npcMarks){const p=npcEnt[id],g=npcMarks[id];if(!p||!peds.includes(p)){g.visible=false;continue;}const job=npcHasJob(id);
  g.visible=!!job&&p.group.visible;if(!g.visible)continue;g.position.set(p.pos.x,p.pos.y+3+Math.sin(T*3)*0.15,p.pos.z);g.rotation.y+=0.04;g.userData.mat.color.set(job==='story'?0xffd000:0x40b0ff);
  p.wave=focusDist(p.pos.x,p.pos.z)<14&&!player.car;}}

// ---------- diálogo ----------
let dlg=null;
function letterbox(on){$('lbTop').classList.toggle('on',on);$('lbBot').classList.toggle('on',on);}
function exitLock(){try{if(document.pointerLockElement)document.exitPointerLock();}catch(e){}}
function dlgEnt(who){if(who==='player'||who==='lucas')return player;if(who==='npc')return dlg.npc;return (dlg.actors&&dlg.actors[who])||dlg.npc;}
function dlgInfo(who){if(who==='player'||who==='lucas')return{name:'Lucas',col:'#3a7bd5'};const e=dlgEnt(who),id=who==='npc'?(e&&e.npcId):who;
  return (typeof CAST!=='undefined'&&CAST[id])||NPCS[id]||(e&&NPCS[e.npcId])||{name:(e&&e.name)||'???',col:'#888'};}
function dlgEnts(){return [dlg.npc].concat(dlg.actors?Object.values(dlg.actors):[]).filter((e,i,a)=>e&&e!==player&&a.indexOf(e)===i);}
const faceTo=(e,t)=>Math.atan2(-(t.x-e.pos.x),-(t.z-e.pos.z));
// legendas: divide falas longas em trechos de até ~2 linhas, respeitando frases e vírgulas
function splitSeg(t,max){max=max||88;if(t.length<=max)return [t];const out=[];let cur='';
  const parts=t.match(/[^.!?…]+[.!?…]+["”]?\s*|[^.!?…]+$/g)||[t];
  const push=x=>{x=x.trim();if(!x)return;if(x.length<=max){out.push(x);return;}let mid=x.lastIndexOf(', ',Math.floor(x.length*0.6));if(mid<x.length*0.3)mid=x.lastIndexOf(' ',Math.floor(x.length/2));out.push(x.slice(0,mid+1).trim());push(x.slice(mid+1));};
  for(const pt of parts){if((cur+pt).length<=max)cur+=pt;else{push(cur);cur=pt;}}push(cur);return out;}
const STRONG_EMO={sad:1,cry:1,angry:1,furious:1,scared:1,fear:1,shame:1,guilt:1,hug:1,threat:1,
  grief:1,holdback:1,panic:1,shock:1,pain:1,grit:1,laugh:1,pleading:1};
function openDialog(npc,pages,choices,actors){if(uiMode)return;uiMode='dialog';exitLock();mouseL=mouseR=false;
  const segs=[];pages.forEach(p=>{const txt=typeof resolveLine==='function'?resolveLine(p[1]):p[1];splitSeg(String(txt)).forEach((t,k)=>segs.push({who:p[0],text:t,emo:p[2]||null,tag:typeof p[3]==='string'?p[3]:null,acting:typeof p[3]==='object'&&p[3]?p[3]:null,cont:k>0}));});
  dlg={npc,actors:actors||null,pages:segs,i:0,shown:0,hold:0,choices:choices||null,choiceOn:false,last:npc,shot:'ots'};
  if(!player.car)player.vel.set(0,0,0);
  dlgEnts().forEach(e=>{e.faceOverride=faceTo(e,focusPos());if(typeof ensureFace==='function')ensureFace(e);});if(typeof ensureFace==='function')ensureFace(player);
  if(!player.car&&npc&&npc!==player)player.group.rotation.y=faceTo(player,npc.pos);
  $('dialog').classList.add('on');letterbox(true);$('dchoices').innerHTML='';pickShot();beep(500,0.04,'square',0.05);}
function segDur(pg){return 1.0+pg.text.length*0.042+(/[.!?…]$/.test(pg.text)?0.35:0);}
function pickShot(){if(!dlg)return;const pg=dlg.pages[dlg.i];dlg.shot=pg.acting&&pg.acting.shot?pg.acting.shot:pg.who==='narrador'?'wide':STRONG_EMO[pg.emo]?'close':(dlg.i%3===2?'close':'ots');}
function dialogAdvance(){if(!dlg)return;if(dlg.hugBeat&&dlg.hugBeat.t<1.8)return;const pg=dlg.pages[dlg.i];if(dlg.choiceOn)return;if(dlg.shown<pg.text.length){dlg.shown=pg.text.length;return;}
  if(dlg.i<dlg.pages.length-1){dlg.i++;dlg.shown=0;dlg.hold=0;pickShot();return;}
  if(dlg.choices&&!dlg.choiceOn){showChoices();return;}if(!dlg.choices)closeDialog(null);}
function showChoices(){dlg.choiceOn=true;const box=$('dchoices');box.innerHTML='';dlg.choices.forEach((c,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'.  '+c.label;b.onclick=e=>{e.stopPropagation();closeDialog(c.fn);};box.appendChild(b);});}
function closeDialog(fn){if(!dlg)return;finishHug();dlgEnts().forEach(e=>{e.talking=false;e.faceOverride=null;e.emo=null;e.acting=null;});player.talking=false;player.emo=null;player.acting=null;
  dlg=null;uiMode=null;$('dialog').classList.remove('on');letterbox(false);requestLock();if(fn)fn();}
function finishHug(){if(!dlg||!dlg.hugBeat)return;const h=dlg.hugBeat;for(const e of [h.a,h.b])e.storyMotion=false;h.a.pos.x=h.ax;h.a.pos.z=h.az;h.b.pos.x=h.bx;h.b.pos.z=h.bz;h.a.emo=h.b.emo=null;h.a.acting=h.b.acting=null;h.a.faceOverride=h.b.faceOverride=null;dlg.hugBeat=null;}
function updateHug(pg,dt){if(!pg.acting||!pg.acting.hug){finishHug();return false;}const a=player,b=dlgEnt(pg.acting.hug);if(!b||b===a||a.car)return false;
  if(dlg.hugBeat&&dlg.hugBeat.b!==b)finishHug();
  if(!dlg.hugBeat){a.storyMotion=b.storyMotion=true;const d=Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)||1;dlg.hugBeat={a,b,t:0,ax:a.pos.x,az:a.pos.z,bx:b.pos.x,bz:b.pos.z,ux:(b.pos.x-a.pos.x)/d,uz:(b.pos.z-a.pos.z)/d};}
  const h=dlg.hugBeat;h.t+=dt;const midX=(h.ax+h.bx)/2,midZ=(h.az+h.bz)/2;const q=ss2(Math.min(1,h.t/0.65));const spread=h.t>1.5?ss2(Math.min(1,(h.t-1.5)/0.3)):0;const mix=q*(1-spread);
  a.pos.x=lerp(h.ax,midX-h.ux*0.29,mix);a.pos.z=lerp(h.az,midZ-h.uz*0.29,mix);b.pos.x=lerp(h.bx,midX+h.ux*0.29,mix);b.pos.z=lerp(h.bz,midZ+h.uz*0.29,mix);a.vel.set(0,0,0);
  a.group.rotation.y=faceTo(a,b.pos);b.group.rotation.y=faceTo(b,a.pos);b.faceOverride=b.group.rotation.y;
  const pose=h.t<0.55?'none':h.t<1.5?'hug':'none';for(const e of [a,b])animPerson(e,dt,{speed:h.t<0.55||h.t>1.5&&h.t<1.8?1.6:0,pose});
  if(h.t<1.5){a.emo=b.emo='hug';a.acting=b.acting=null;}else{a.emo=b.emo='affection';}return true;}
function updateDialog(dt){if(!dlg)return;const pg=dlg.pages[dlg.i];dlg.shown=Math.min(pg.text.length,dlg.shown+dt*55);
  const sp=pg.who==='narrador'?null:(dlgEnt(pg.who)||player),info=dlgInfo(pg.who),isP=sp===player;
  const nm=$('dname');if(pg.who==='narrador'){nm.innerHTML='';}else{nm.style.setProperty('--dcol',info.col);nm.innerHTML='<i></i>'+info.name+(pg.tag?' <small>— '+pg.tag+'</small>':'');}
  const tx=$('dtext');tx.className=pg.who==='narrador'?'nar':'';tx.textContent=pg.text.slice(0,Math.floor(dlg.shown));
  const done=dlg.shown>=pg.text.length;if(done&&!dlg.choiceOn)dlg.hold+=dt;
  $('dhint').textContent=dlg.choiceOn?'ESCOLHA UMA RESPOSTA  ·  1-4':(done?'clique / espaço ▸':'');
  const ents=dlgEnts();ents.forEach(e=>{e.talking=false;});player.talking=false;
  if(sp){sp.talking=!done;sp.emo=pg.emo||'calm';sp.acting=pg.acting||null;if(!isP)dlg.last=sp;}
  const listener=sp?(isP?(dlg.last||dlg.npc):player):null;dlg.listener=listener;
  if(listener&&listener!==sp){listener.emo=(pg.acting&&pg.acting.reaction)||'attentive';listener.acting=null;}
  if(sp)ents.forEach(e=>{e.faceOverride=e===sp?faceTo(e,(listener||player).pos):faceTo(e,sp.pos);});
  if(sp&&!player.car&&listener&&listener!==player)player.group.rotation.y=faceTo(player,(isP?listener:sp).pos);
  // A legenda permanece com quem fala até o avanço manual. Contraplano de reação só por direção explícita (shot:'react').
  if(updateHug(pg,dt))dlg.shot='wide';
  const last=dlg.i===dlg.pages.length-1;
  if(dlg.choices&&last&&done&&!dlg.choiceOn)showChoices();
  // A leitura nunca avança por tempo; o jogador confirma cada segmento.
  }
function dlgFocus(){if(!dlg)return null;const pg=dlg.pages[dlg.i],s=pg.who==='narrador'?(dlg.last||dlg.npc||player):(dlgEnt(pg.who)||player),l=s===player?(dlg.last||dlg.npc||player):player;
  return{s:s.pos,l:l.pos,se:s,le:l,shot:dlg.shot,holdWide:pg.acting?.holdWide&&dlg.hugBeat};}
// fala curta sem travar o jogador (telefone, mensagem, comentário): legenda na parte de baixo
const psubQ=[];let psubCur=null;
function sayLine(name,tag,text,col){splitSeg(text,90).forEach(t=>psubQ.push({name,tag,text:t,col}));}
function updatePSub(dt){const el=$('psub');if(!psubCur&&psubQ.length&&!dlg){psubCur=psubQ.shift();psubCur.t=0;psubCur.d=1.6+psubCur.text.length*0.05;
    el.querySelector('.n').innerHTML='<span style="border-left:4px solid '+(psubCur.col||'#7fb3ff')+';padding-left:6px">'+psubCur.name+'</span>'+(psubCur.tag?' <small>— '+psubCur.tag+'</small>':'');el.querySelector('.t').textContent=psubCur.text;el.classList.add('on');}
  if(psubCur){if(dlg){el.classList.remove('on');return;}psubCur.t+=dt;if(psubCur.t>psubCur.d){psubCur=null;el.classList.remove('on');}}}
function phoneMsg(name,text,dur,tag){sayLine(name,tag||'MENSAGEM',text,(typeof CAST!=='undefined'&&Object.values(CAST).find(c=>c.name===name)||{}).col);const el=$('phone');el.innerHTML='<b>📱 '+name+'</b><br>'+text;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),(dur||5)*1000);beep(880,0.06,'sine',0.08);setTimeout(()=>beep(1100,0.08,'sine',0.08),90);}

// ---------- cutscenes ----------
let cut=null;
function playCutscene(shots,onEnd){uiMode='cutscene';exitLock();cut={shots,i:-1,t:0,onEnd,ready:false};letterbox(true);$('skip').style.display='block';nextShot();}
function nextShot(){cut.i++;cut.t=0;cut.ready=false;$('skip').textContent='Espaço — continuar';if(cut.i>=cut.shots.length){endCutscene();return;}const s=cut.shots[cut.i];if(s.onStart)s.onStart();
  const sub=$('sub');if(s.text){sub.innerHTML=s.title?'<span class="ct">'+s.title+'</span><br>'+s.text:s.text;sub.style.opacity=1;}else sub.style.opacity=0;}
function updateCutscene(dt){if(!cut)return;const s=cut.shots[cut.i];if(cut.ready)return;cut.t=Math.min(s.dur,cut.t+dt);const k=ss2(Math.min(1,cut.t/s.dur));
  const a=s.from,b=s.to||s.from,la=s.look,lb=s.look2||s.look;camera.position.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));
  olharCidade(lookGoal.set(lerp(la[0],lb[0],k),lerp(la[1],lb[1],k),lerp(la[2],lb[2],k)));if(camera.fov!==60){camera.fov=60;camera.updateProjectionMatrix();}
  if(s.onUpdate)s.onUpdate(dt,k);if(cut.t>=s.dur){cut.ready=true;$('skip').textContent='Continuar ▸ (Espaço)';}}
function advanceCutscene(){if(!cut)return;if(!cut.ready){updateCutscene(Math.max(0,cut.shots[cut.i].dur-cut.t));return;}nextShot();}
function endCutscene(){if(!cut)return;const fn=cut.onEnd;cut=null;uiMode=null;letterbox(false);$('sub').style.opacity=0;$('skip').style.display='none';camInit=false;if(fn)fn();else requestLock();}

// ---------- motor de missões ----------
function startMission(def,kind){if(demoMode&&kind!=='story'){showMsg('Missões opcionais estarão na campanha completa.');return;}mission={def,kind,timer:0,timed:false,data:{},obj:'',target:null};showBig(def.name,'#ffd000');
  beep(523,0.12,'square',0.1);setTimeout(()=>beep(784,0.2,'square',0.1),150);def.start(mission);}
function endMission(ok,reward,outro){if(!mission)return;const m=mission;mission=null;if(m.def.cleanup)m.def.cleanup(m,ok);missionCD=4;destBeacon.visible=false;arrow.visible=false;
  if(ok){money+=reward;showBig('MISSÃO CUMPRIDA','#4cff5a');if(!demoMode||reward!==0||!['D03A','D03B'].includes(m.def.src?.n))showMsg('Recompensa: +$'+reward);beep(523,0.1,'square',0.1);setTimeout(()=>beep(659,0.1,'square',0.1),120);setTimeout(()=>beep(784,0.25,'square',0.1),240);
    if(m.def.key)sideDone[m.def.key]=true;
    if(m.kind==='story'&&STORY[story]===m.def){story++;if(!demoMode&&story===5&&npcEnt.dante){removePed(npcEnt.dante);delete npcEnt.dante;}}
    if(outro)setTimeout(()=>phoneMsg(outro[0],outro[1],6),1600);saveGame(true);}
  else{showBig('MISSÃO FALHOU','#ff4b3a');if(reward)showMsg(reward);beep(200,0.4,'sawtooth',0.1);}}
function missionFail(r){if(mission)endMission(false,r||'');}
function stealUpdate(m,dest,destName){const v=m.data.car;if(v.dead||v.burn>0){missionFail('O carro foi destruído');return;}
  if(player.car!==v){m.target={car:v};m.obj=m.data.got?'Volte para o esportivo!':'Roube o esportivo roxo (seta amarela)';return;}
  if(!m.data.got){m.data.got=true;crime(1,'O alarme disparou!');}
  m.target={x:dest.x,z:dest.z,r:4,color:0xffd000};m.obj=wanted>0?'Despiste a polícia e leve o carro '+destName:'Leve o esportivo '+destName+' (lataria '+Math.max(0,Math.round(v.hp))+'%)';
  if(inZone(dest.x,dest.z,4.5)&&Math.abs(v.speed)<7){if(wanted>0)m.obj='A polícia está te seguindo! Despiste-a primeiro.';else{m.data.done=true;exitCar();return true;}}}
function vansStart(m,n){m.data.vans=[];for(let i=0;i<n;i++){const s=farRoadSpot(50);m.data.vans.push(spawnVehicle({x:s.x,z:s.z,heading:s.heading,mode:'parked',type:'van',color:0x2f6b2a}));}m.timed=true;m.timer=240;}
function vansUpdate(m){const alive=m.data.vans.filter(v=>!v.dead&&v.burn<=0);m.obj='Destrua as vans do Vulto ('+(m.data.vans.length-alive.length)+'/'+m.data.vans.length+')';
  if(!alive.length){m.target=null;return m.data.vans.every(v=>v.dead);}let best=alive[0],bd=1e9;alive.forEach(v=>{const d=focusDist(v.pos.x,v.pos.z);if(d<bd){bd=d;best=v;}});m.target={car:best};}
const STORY=[]; // preenchido por story.js (Santa Esperança: O Preço do Poder)
const SIDE={
 kiko:[{key:'race',req:()=>story>=4,name:'Corrida de Rua',intro:[['npc','E aí, acha que é rápido?'],['npc','Passa pelos 12 pontos azuis antes do tempo acabar. Ganhou, levou!']],
  start(m){m.data.cps=[[28,-28],[28,-84],[-28,-84],[-84,-84],[-84,-28],[-84,28],[-28,28],[-28,84],[28,84],[84,84],[84,28],[28,28]];m.data.i=0;},
  update(m){const d=m.data;if(!d.go){if(player.car){d.go=true;m.timed=true;m.timer=100;showMsg('VALENDO!');beep(880,0.2,'square',0.12);}else{m.obj='Entre em qualquer carro para começar';m.target=null;return;}}
    const c=d.cps[d.i];m.target={x:c[0],z:c[1],r:7,color:0x30a0ff};m.obj=player.car?'Ponto '+(d.i+1)+' de '+d.cps.length:'Volte para um carro, rápido!';
    if(player.car&&inZone(c[0],c[1],7.5)){d.i++;beep(880+d.i*40,0.08,'square',0.1);if(d.i>=d.cps.length)endMission(true,1000+Math.round(m.timer)*25,['Kiko','Caramba, você voa! Volta quando quiser outra corrida.']);}}}],
 cida:[{key:'taxi',req:()=>story>=4,name:'Táxi Pirata',intro:[['npc','Querido, meus taxistas sumiram todos.'],['npc','Pega um carro e leva três passageiros pra mim? Eu pago bem!']],
  start(m){m.data.n=0;m.data.stage='car';},
  update(m){const d=m.data;
    if(!player.car){if(d.stage==='drive'){missionFail('Você abandonou o passageiro');return;}m.obj='Entre em um carro';m.target=d.ped?{ped:d.ped}:null;return;}
    if(d.stage==='car'){const s=curbSpot(45);d.ped=spawnPed(s.x,s.z);d.ped.hold=true;d.ped.state='static';d.ped.home={x:s.x,z:s.z,face:0};d.ped.wave=true;d.stage='pickup';m.timed=true;m.timer=60;showMsg('Passageiro '+(d.n+1)+'/3 acenando');}
    if(d.stage==='pickup'){const p=d.ped;if(p.down>0){missionFail('Você atropelou o passageiro!');return;}m.target={ped:p,x:p.pos.x,z:p.pos.z,r:4.5,color:0x40ff70};m.obj='Pegue o passageiro '+(d.n+1)+'/3 (pare perto dele)';
      if(inZone(p.pos.x,p.pos.z,6.5)&&Math.abs(player.car.speed)<3){p.inCar=true;p.group.visible=false;d.stage='drive';d.dest=curbSpot(70);m.timer=Math.round(Math.max(40,focusDist(d.dest.x,d.dest.z)/8+18));beep(660,0.08,'square',0.1);say(player.car,'"Rápido, estou atrasado!"',3);}}
    if(d.stage==='drive'){m.target={x:d.dest.x,z:d.dest.z,r:4.5,color:0x40ff70};m.obj='Leve o passageiro ao destino';
      if(inZone(d.dest.x,d.dest.z,6.5)&&Math.abs(player.car.speed)<3){const p=d.ped,c=player.car;p.inCar=false;p.hold=false;p.wave=false;p.home=null;p.state='walk';p.group.visible=true;
        p.pos.set(c.pos.x-Math.cos(c.heading)*2,0.15,c.pos.z+Math.sin(c.heading)*2);assignPedPath(p);say(p,'Valeu, motorista!');
        const pay=250+Math.round(m.timer)*8;money+=pay;showMsg('Corrida paga: +$'+pay);beep(880,0.1,'square',0.1);d.ped=null;d.n++;if(d.n>=3)endMission(true,600,['Dona Cida','Você salvou meu dia, querido!']);else d.stage='car';}}},
  cleanup(m){const p=m.data.ped;if(p){if(p.inCar)removePed(p);else{p.hold=false;p.home=null;p.wave=false;p.state='walk';assignPedPath(p);}}}}],
 // ---------- missões dentro de ambientes ----------
 bia:[
  {key:'robbery',once:true,req:()=>story>=4,name:'Assalto ao Mercadinho',intro:[['npc','Ei, você é o Lucas, né? Eu sou a Bia. Hacker, informante... essas coisas.'],['npc','O Mercadinho 24H guarda uma grana boa no caixa. Entra, aponta uma arma pro caixa e pega tudo.'],['npc','Depois some da polícia. Fechado?']],
   start(m){m.data.stage='go';m.data.prog=0;},
   update(m,dt){const d=m.data,c=INTERIORS.market.clerk;
     if(d.stage==='go'){if(indoor==='market')d.stage='rob';else{m.target=doorTarget('market');m.obj='Entre no Mercadinho 24H (E na porta)';return;}}
     if(d.stage==='rob'){if(!c||c.down>0){missionFail('O caixa desmaiou… sem grana');return;}
       if(!indoor){m.obj='Volte para dentro do mercadinho';m.target=doorTarget('market');return;}m.target={ped:c};
       if(!hasGun()){m.obj='Você precisa de uma arma de fogo com munição (Arsenal 🔫)';return;}
       camera.getWorldDirection(V5);const dx=c.pos.x-camera.position.x,dz=c.pos.z-camera.position.z,dy=c.pos.y+1.2-camera.position.y,l=Math.hypot(dx,dy,dz);
       const aimed=aiming&&(dx*V5.x+dy*V5.y+dz*V5.z)/l>0.95&&Math.hypot(c.pos.x-player.pos.x,c.pos.z-player.pos.z)<10;
       if(aimed){if(d.prog===0)say(c,'Calma! Calma! Pode levar!',3);d.prog+=dt;c.handsup=true;}else d.prog=Math.max(0,d.prog-dt*0.5);
       m.obj=d.prog>0?'Assaltando… '+Math.min(100,Math.round(d.prog/4*100))+'% (continue mirando)':'Mire no caixa (botão direito) e segure';
       if(d.prog>=4){c.handsup=false;money+=1500;showBig('+$1500','#4cff5a');say(c,'Leva! Leva tudo!');wanted=Math.max(wanted,2);heat=0;evade=-6;crimeCD=0;showMsg('🚨 O alarme disparou! ★★');d.stage='escape';}return;}
     m.target=null;m.obj=indoor?'Saia do mercadinho e fuja!':'Despiste a polícia! ('+wanted+' ★)';
     if(!indoor&&wanted===0)endMission(true,500,['Bia','Mandou bem! Tenho um serviço MUITO maior pra você. Fala comigo.']);},
   cleanup(m){const c=INTERIORS.market.clerk;if(c)c.handsup=false;}},
  {key:'mansion',once:true,req:()=>!!sideDone.robbery,name:'Golpe na Mansão',intro:[['npc','O Barão comprou metade da cidade com o dinheiro sujo do Vulto.'],['npc','No escritório da mansão dele tem um cofre cheio de joias. Os seguranças andam armados.'],['npc','Eu desligo as câmeras. Você abre o cofre e traz as joias pra mim.']],
   start(m){m.data.stage='go';m.data.crack=0;const R=INTERIORS.mansion;
     m.data.guards=[[-6,2,Math.PI],[6,2,Math.PI],[-8,-3.5,Math.PI/2],[0,-3,0],[8.5,-6,Math.PI],[-9,7,Math.PI]].map(([x,z,f])=>spawnHostile(R,x,z,'guard',f));},
   update(m,dt){const d=m.data,R=INTERIORS.mansion;
     if(d.stage==='go'){if(indoor==='mansion')d.stage='inside';else{m.target=doorTarget('mansion');m.obj='Invada a Mansão do Barão (sudeste da cidade)';return;}}
     if(d.stage==='inside'){if(!indoor){m.target=doorTarget('mansion');m.obj='Volte para dentro da mansão';return;}
       const ds=Math.hypot(player.pos.x-R.safe.x,player.pos.z-R.safe.z),left=d.guards.filter(g=>!g.neutral).length;m.target={x:R.safe.x,z:R.safe.z,r:1.2,color:0xffd000};
       if(ds<1.8&&keys.KeyE){d.crack+=dt;if(Math.random()<0.15)beep(1200+Math.random()*400,0.03,'square',0.04);}
       m.obj=ds<1.8?(d.crack>0?'Abrindo o cofre… '+Math.min(100,Math.round(d.crack/3.5*100))+'% (segure E)':'Segure E para abrir o cofre'):'Abra o cofre no escritório (fundo, à esquerda) — seguranças de pé: '+left;
       if(d.crack>=3.5){d.stage='out';showBig('JOIAS!','#ffd000');beep(880,0.1,'square',0.1);d.guards.forEach(g=>g.alert=true);showMsg('🚨 Alarme silencioso! Saia daí!');}return;}
     if(indoor){m.target={x:R.exit.x,z:R.exit.z,r:1.2,color:0x40ff70};m.obj='Saia da mansão com as joias!';return;}
     if(!d.alarm){d.alarm=true;wanted=Math.max(wanted,3);heat=0;evade=-8;crimeCD=0;showMsg('🚨 A polícia cercou a mansão! ★★★');}
     const b=npcEnt.bia;if(!b){endMission(true,5000);return;}m.target={x:b.pos.x,z:b.pos.z,r:3,color:0x40ff70};m.obj='Leve as joias até a Bia'+(wanted?' — despiste a polícia antes!':'');
     if(wanted===0&&inZone(b.pos.x,b.pos.z,3.5))endMission(true,5000,['Bia','Joias de verdade! Você é uma lenda, Lucas.']);},
   cleanup(m){(m.data.guards||[]).forEach(g=>removePed(g));}}],
 ze:[{key:'agiota',once:true,req:()=>story>=4,name:'Visita Indesejada',intro:[['npc','Lucas, tenho até vergonha... peguei dinheiro com um agiota, o Neto.'],['npc','Paguei tudo e ele ainda levou o caixa do carrinho! Ele fica no Edifício Aurora, apartamento 302.'],['npc','Traz meu dinheiro de volta? Cuidado com os capangas dele.']],
   start(m){const R=INTERIORS.apart;m.data.stage='go';
     m.data.foes=[spawnHostile(R,3.5,0.3,'thug',Math.PI,{skin:0xf1c9a5,shirt:0xffffff,pants:0x1e1e1e,shoes:0x262626,hair:0x111111,hairStyle:'careca',hat:'chapeu',hatColor:0x111111,beard:'cav',shirtPat:'listras'}),
       spawnHostile(R,-3,-2.6,'thug',0),spawnHostile(R,-1,2.4,'thug',Math.PI)];
     const env=new THREE.Group();addMesh(G(0.5,0.08,0.3),M(0xc8a060),0,0,0,true,false,env);addMesh(G(0.2,0.09,0.31),M(0xb03030),0,0,0,false,false,env);env.position.set(R.envelope.x,1.05,R.envelope.z);env.visible=false;R.g.add(env);m.data.env=env;},
   update(m,dt){const d=m.data,R=INTERIORS.apart;
     if(d.stage==='go'){if(indoor==='apart'){d.stage='fight';say(d.foes[0],'O Zé mandou você? Que piada!',3);d.foes.forEach(f=>f.alert=true);}else{m.target=doorTarget('apart');m.obj='Vá ao Edifício Aurora cobrar o agiota Neto';return;}}
     if(d.stage==='fight'){if(!indoor){m.target=doorTarget('apart');m.obj='Volte ao apartamento';return;}const left=d.foes.filter(f=>!f.neutral).length;m.target=null;m.obj='Derrube o agiota e os capangas ('+(3-left)+'/3)';
       if(!left){d.stage='grab';d.env.visible=true;showMsg('O envelope com o dinheiro está na mesa!');}return;}
     if(d.stage==='grab'){d.env.rotation.y+=dt*2;m.target={x:R.envelope.x,z:R.envelope.z,r:1.2,color:0xffd000};m.obj='Pegue o envelope de dinheiro na mesa';
       if(Math.hypot(player.pos.x-R.envelope.x,player.pos.z-R.envelope.z)<2){d.env.visible=false;d.stage='back';beep(880,0.1,'square',0.1);showMsg('💰 Dinheiro recuperado!');}return;}
     const z=npcEnt.ze;m.obj=indoor?'Saia do prédio':'Devolva o dinheiro ao Tio Zé';m.target=indoor?{x:R.exit.x,z:R.exit.z,r:1.2,color:0x40ff70}:{x:z.pos.x,z:z.pos.z,r:3,color:0x40ff70};
     if(!indoor&&inZone(z.pos.x,z.pos.z,3.5))endMission(true,1200,['Tio Zé','Você é demais, sobrinho! Cachorro-quente por conta da casa!']);},
   cleanup(m){(m.data.foes||[]).forEach(f=>removePed(f));if(m.data.env)INTERIORS.apart.g.remove(m.data.env);}}],
};
let sideDone={};
function sideFor(id){if(demoMode)return null;const l=[].concat(SIDE[id]||[]);return l.find(d=>(!d.once||!sideDone[d.key])&&(!d.req||d.req()))||null;}
function hasGun(){return WEAPONS.some((w,i)=>i>=3&&i<=6&&player.owned[i]&&(player.ammo[i]+player.clip[i])>0);}
function doorTarget(t){const s=SHOPS_AT[t];return{x:s.x,z:s.z,r:2,color:0xffd000};}
function talkTo(id){const n=npcEnt[id],d=NPCS[id];if(!n)return;
  if(mission){openDialog(n,[['npc',mission.def.giver===id||[].concat(SIDE[id]||[]).includes(mission.def)?'Vai lá, tô contando com você!':'Resolve o que você tá fazendo primeiro.']]);return;}
  const job=npcHasJob(id);
  if(job==='story'){const st=STORY[story];openDialog(n,st.intro,[{label:'Bora! (aceitar missão)',fn:()=>startMission(st,'story')},{label:'Agora não',fn:null}]);return;}
  if(job==='side'){const sd=sideFor(id);openDialog(n,sd.intro,[{label:'Aceitar',fn:()=>startMission(sd,'side')},{label:'Agora não',fn:null}]);return;}
  if(id==='ze'){openDialog(n,[['npc',mpick(d.chat)],['npc','Vai um cachorro-quente? Só $5.']],[{label:'Comprar cachorro-quente ($5)',fn:buyHotdog},{label:'Agora não',fn:null}]);return;}
  openDialog(n,[['npc',mpick(d.chat)]]);}
function updateMission(dt){
  if(!mission){if(missionCD>0)missionCD-=dt;arrow.visible=false;destBeacon.visible=false;return;}
  if(mission.timed){mission.timer-=dt;if(mission.timer<=0){missionFail('O tempo acabou');return;}}
  mission.def.update(mission,dt);if(!mission)return;const tg=mission.target;
  if(tg&&(tg.car||tg.ped)){const p=(tg.car||tg.ped).pos;arrow.visible=!(tg.ped&&tg.ped.inCar);arrow.position.set(p.x,(tg.car?3.6:3.2)+Math.sin(T*4)*0.3,p.z);arrow.rotation.y+=dt*3;}else arrow.visible=false;
  if(tg&&tg.r){destBeacon.visible=true;destBeacon.position.set(tg.x,0.05,tg.z);destBeacon.scale.set(tg.r/4,1,tg.r/4);destBeacon.userData.mat.color.set(tg.color||0xffd000);destBeacon.userData.mat.opacity=0.32+Math.sin(T*4)*0.1;}
  else destBeacon.visible=false;}
function missionTargetPos(){if(!mission||!mission.target)return null;const t=mission.target;return t.car?t.car.pos:t.ped?t.ped.pos:t;}
function nextStoryHint(){return storyTargetPos();}

// ---------- abertura e final ----------
function playIntro(){const h=SHOPS_AT.house,ze=npcEnt.ze;
  playCutscene([
    {dur:5.5,from:[330,70,-170],to:[250,48,-60],look:[120,10,0],look2:[130,6,0],title:'BLOCO CITY',text:'Uma cidade de blocos à beira-mar...'},
    {dur:4.5,from:[60,40,60],to:[110,22,30],look:[40,8,0],look2:[125,3,0],text:'Depois de anos longe, Lucas está de volta.'},
    {dur:4,from:[140,2.6,4],to:[136,2.2,0],look:[129,1.6,-6],look2:[128,1.7,-8],text:'Tio Zé, o dono do carrinho de cachorro-quente, está esperando.',onStart(){player.pos.set(h.x+1.2,0.15,h.z-3);player.group.rotation.y=Math.PI;camYaw=Math.PI;}},
  ],()=>{camYaw=Math.PI;openDialog(ze,STORY[0].intro,[{label:'Ver a casa nova',fn:()=>startMission(STORY[0],'story')}]);});}
function finale(){playCutscene([
  {dur:5,from:[200,90,140],to:[120,70,40],look:[0,10,0],title:'FIM DA HISTÓRIA',text:'Com o Vulto fora do caminho, Bloco City finalmente respira.'},
  {dur:5,from:[-60,50,-200],to:[60,40,-160],look:[0,8,0],text:'Mas a cidade nunca dorme. Continue explorando, fazendo bicos e tunando seu carro!'}],null);}
