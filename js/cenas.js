'use strict';
// ===================== ENCENAÇÃO DAS CENAS E FLUXO DAS MISSÕES =====================
// Diálogos encenados como filme (pedido do fundador, 01/12/2026):
// · Quem conversa fica de frente para quem ouve, parado (a rotina do NPC não leva o ator embora no meio da fala).
//   Se o Lucas estiver longe do interlocutor, ele é colocado na frente dele, a uma distância de conversa.
// · Pedestres comuns perto da conversa saem andando e liberam o espaço.
// · Ator pode estar sentado (sit) e levantar (stand) no meio da cena; quem fala pode olhar para um ponto (lookAt).
// · Plano de detalhe num objeto (insert): a câmera mostra, por exemplo, as contas em cima da mesa.
// Fluxo das missões (menos bolinha amarela):
// · Missão que termina perto do começo da próxima já emenda na próxima.
// · Porta de interior pedida pela história abre sozinha quando o Lucas chega nela.
// · Chegar de carro num ponto de missão a pé: o Lucas desce sozinho.
const CENA={held:new Map(),away:new Set(),homeBack:new Map(),chainT:-1};
function cenaPt(room,p){if(!p)return null;if(room&&INTERIORS[room]){const R=INTERIORS[room];return{x:R.ox+p.x,y:p.y,z:R.oz+p.z,face:p.face||0};}return{x:p.x,y:p.y,z:p.z,face:p.face||0};}
function cenaFree(x,z,r){for(const b of colliders){if(x<b.minX-r||x>b.maxX+r||z<b.minZ-r||z>b.maxZ+r)continue;const cx=clamp(x,b.minX,b.maxX),cz=clamp(z,b.minZ,b.maxZ);if((x-cx)**2+(z-cz)**2<r*r)return false;}return true;}
// ---------- atores: sentar ----------
{const a0=actor;actor=function(m,id,pos){const a=a0.apply(this,arguments);a.seat=null;a.seatOff=false;
    if(pos&&pos.sit){const s=cenaPt(pos.room,pos.sit);a.seat={x:s.x,y:s.y!=null?s.y:-0.17,z:s.z,face:s.face};a.seatStand={x:a.pos.x,z:a.pos.z};}return a;};}
function cenaSeatPose(p,dt){const s=p.seat;p.pos.set(s.x,s.y,s.z);p.vel&&p.vel.set(0,0,0);
  let ry=s.face;if(p.faceOverride!=null){const d=wrapAng(p.faceOverride-s.face);ry=s.face+clamp(d,-1.1,1.1);}// sentado: gira o tronco, não o banquinho inteiro
  p.group.rotation.y=ry;p.group.position.copy(p.pos);animPerson(p,dt,{pose:'sit'});}
// ---------- distância de conversa: ninguém fica colado ----------
// Lucas a ~1,8 m de quem fala com ele e os demais a ~1,4 m de todo mundo (o abraço aproxima depois, na hora certa).
// Quem se afasta é o Lucas (ou o figurante da cena), nunca quem está sentado; sempre para um ponto livre.
function cenaSpacing(ents,main){const all=[player].concat(ents).filter(e=>e&&e.pos);
  const need=(a,b)=>((a===player&&b===main)||(a===main&&b===player))?1.8:1.4;
  const place=(e,ox,oz,d,mx,mz)=>{// põe e a d metros de (ox,oz), na direção (mx,mz), girando até achar lugar livre
    const base=Math.atan2(mx,mz);for(const off of [0,0.5,-0.5,1,-1,1.6,-1.6]){const x=ox+Math.sin(base+off)*d,z=oz+Math.cos(base+off)*d;
      if(cenaFree(x,z,0.4)){e.pos.set(x,groundY(x,z),z);if(e.group)e.group.position.copy(e.pos);if(e.vel&&e.vel.set)e.vel.set(0,0,0);return true;}}return false;};
  for(let it=0;it<4;it++){let moved=false;
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const A=all[i],B=all[j],n=need(A,B),dx=B.pos.x-A.pos.x,dz=B.pos.z-A.pos.z,d=Math.hypot(dx,dz);if(d>=n)continue;
      let mover,fixed;
      if(A.seat&&!A.seatOff&&B.seat&&!B.seatOff)continue;
      if(A.seat&&!A.seatOff){mover=B;fixed=A;}else if(B.seat&&!B.seatOff){mover=A;fixed=B;}
      else if(A===player||B===player){const o=A===player?B:A;mover=player;fixed=o;}   // com o Lucas na conversa, quem sai do lugar é o Lucas
      else{mover=B===main?A:B;fixed=mover===A?B:A;}
      if(mover.storyMotion)continue;
      const ux=(mover.pos.x-fixed.pos.x)||(-(fixed.pos.z-mover.pos.z)),uz=(mover.pos.z-fixed.pos.z)||(fixed.pos.x-mover.pos.x);
      if(place(mover,fixed.pos.x,fixed.pos.z,n,ux,uz))moved=true;}
    if(!moved)break;}
  player.group.rotation.y=faceTo(player,main.pos);}
// ---------- diálogo: posicionar, segurar e liberar espaço ----------
function cenaStage(){if(!dlg||player.car)return;const ents=dlgEnts().filter(e=>e&&e.pos&&e!==player);if(!ents.length)return;const main=dlg.npc&&dlg.npc!==player?dlg.npc:ents[0];
  // Lucas longe de quem vai falar com ele: entra na frente do interlocutor, a uma distância natural de conversa
  for(const e of ents){if(e.seat&&!e.seatOff)cenaSeatPose(e,1/60);else if(e.group)e.group.position.copy(e.pos);}
  const d=Math.hypot(player.pos.x-main.pos.x,player.pos.z-main.pos.z);
  if(d>2.6&&!main.seat){const base=main.home&&main.home.face!=null?main.home.face:main.group.rotation.y;
    for(const off of [0,0.5,-0.5,1,-1,1.6,-1.6,Math.PI]){const a=base+off,x=main.pos.x-Math.sin(a)*1.35,z=main.pos.z-Math.cos(a)*1.35;
      if(cenaFree(x,z,0.4)){player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);break;}}}
  player.group.rotation.y=faceTo(player,main.pos);
  // outros atores que ficaram longe: chegam para o lado de quem fala
  ents.forEach((e,i)=>{if(e===main||e.seat)return;if(Math.hypot(e.pos.x-player.pos.x,e.pos.z-player.pos.z)<3.6)return;
    const ux=main.pos.x-player.pos.x,uz=main.pos.z-player.pos.z,l=Math.hypot(ux,uz)||1,s=i%2?1:-1,x=main.pos.x+(-uz/l)*1.1*s,z=main.pos.z+(ux/l)*1.1*s;
    if(cenaFree(x,z,0.35))e.pos.set(x,groundY(x,z),z);});
  // Corrige marcações antigas de palco que passaram a intersectar móveis após redesign.
  for(const e of [player,...ents]){
    if(e.seat&&!e.seatOff||e.storyMotion||cenaFree(e.pos.x,e.pos.z,0.37))continue;
    const p=e.pos.clone();let placed=false;
    for(const radius of [0.45,0.8,1.2,1.7,2.2]){
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,x=p.x+radius*Math.cos(a),z=p.z+radius*Math.sin(a);
        if(!cenaFree(x,z,0.4)||[player,...ents].some(o=>o!==e&&Math.hypot(x-o.pos.x,z-o.pos.z)<1.1))continue;
        // Limites físicos do interior: nunca reposicionar para fora do quarto.
        if(indoor){const R=INTERIORS[indoor];if(R&&(Math.abs(x-R.ox)>R.w/2-0.45||Math.abs(z-R.oz)>R.d/2-0.45))continue;}
        e.pos.set(x,indoor?0.15:groundY(x,z),z);e.group.position.copy(e.pos);placed=true;break;
      }
      if(placed)break;
    }
  }
  cenaSpacing(ents,main);
  for(const e of ents){if(e.seat&&!e.seatOff)cenaSeatPose(e,1/60);else {e.group.position.copy(e.pos);e.faceOverride=faceTo(e,player.pos);e.group.rotation.y=e.faceOverride;}}
  player.group.position.copy(player.pos);
  // ninguém anda no meio da fala: guarda a posição de cada ator (o abraço continua controlando quando precisa)
  CENA.held.clear();ents.forEach(e=>{if(!e.seat||e.seatOff)CENA.held.set(e,{x:e.pos.x,z:e.pos.z});});
  // figurantes perto da conversa saem andando
  const mx=(player.pos.x+main.pos.x)/2,mz=(player.pos.z+main.pos.z)/2;
  for(const p of peds){if(ents.includes(p)||p.down>0||p.inCar||!p.group.visible||p.storyMotion)continue;const dx=p.pos.x-mx,dz=p.pos.z-mz,dd=Math.hypot(dx,dz);
    if(dd>7)continue;const k=(dd||1);
    if(!p.npcId&&p.state!=='static'&&!p.home){p.tgt={x:p.pos.x+dx/k*11,z:p.pos.z+dz/k*11};p.state='walk';p.cross=null;p.walkPause=0;CENA.away.add(p);continue;}
    // morador com rotina ou figurante parado: só sai se estiver no meio da conversa (entre os dois ou colado neles); depois volta sozinho
    const sx=main.pos.x-player.pos.x,sz=main.pos.z-player.pos.z,sl2=sx*sx+sz*sz||1,t=clamp(((p.pos.x-player.pos.x)*sx+(p.pos.z-player.pos.z)*sz)/sl2,-0.25,1.25),
      qx=player.pos.x+sx*t,qz=player.pos.z+sz*t,off=Math.hypot(p.pos.x-qx,p.pos.z-qz);
    if(off<1.6){const ox=(p.pos.x-qx)||(-sz),oz=(p.pos.z-qz)||sx,ol=Math.hypot(ox,oz)||1,nx=p.pos.x+ox/ol*(3.2-off),nz=p.pos.z+oz/ol*(3.2-off);
      if(cenaFree(nx,nz,0.35)){if(p.home&&!CENA.homeBack.has(p))CENA.homeBack.set(p,p.home);p.pos.set(nx,groundY(nx,nz),nz);p.group.position.copy(p.pos);if(p.home)p.home={x:nx,z:nz,face:p.home.face};CENA.away.add(p);}}}}
{const od0=openDialog;openDialog=function(){const r=od0.apply(this,arguments);try{cenaStage();}catch(e){console.warn('cenaStage',e);}return r;};}
{const cd0=closeDialog;closeDialog=function(){CENA.held.clear();CENA.away.clear();for(const [p,h] of CENA.homeBack)p.home=h;CENA.homeBack.clear();return cd0.apply(this,arguments);};}// quem foi afastado volta pro seu lugar (balconista, vendedor, morador)
{const up0=updatePeds;updatePeds=function(dt){const r=up0.apply(this,arguments);
    for(const [e,h] of CENA.held){if(!dlg){CENA.held.clear();break;}if(e.storyMotion||e.down>0||!peds.includes(e))continue;e.pos.x=h.x;e.pos.z=h.z;if(e.faceOverride!=null)e.group.rotation.y=e.faceOverride;}
    for(const p of peds){if(p.seat&&!p.seatOff&&!p.storyMotion&&p.down<=0)cenaSeatPose(p,dt);}
    if(dlg)for(const p of CENA.away){if(p.tgt&&Math.hypot(p.pos.x-p.tgt.x,p.pos.z-p.tgt.z)>1)p.state='walk';}
    return r;};}
// ---------- direção por fala: levantar, sentar, olhar para um ponto ----------
{const ud0=updateDialog;updateDialog=function(dt){if(!dlg)return ud0.apply(this,arguments);const pg=dlg.pages[dlg.i],a=pg&&pg.acting||{};
    const who=id=>id==='lucas'||id==='player'?player:dlgEnt(id);
    if(a.stand){const e=who(a.stand);if(e&&e.seat&&!e.seatOff){e.seatOff=true;e.pos.set(e.seatStand.x,groundY(e.seatStand.x,e.seatStand.z),e.seatStand.z);CENA.held.set(e,{x:e.pos.x,z:e.pos.z});}}
    if(a.sit){const e=who(a.sit);if(e&&e.seat&&e.seatOff&&!(dlg.hugBeat)){e.seatOff=false;CENA.held.delete(e);}}
    const r=ud0.apply(this,arguments);if(!dlg)return r;
    if(a.lookAt){const sp=who(pg.who);if(sp){const room=a.lookAt.room||(indoor||null),q=cenaPt(room,a.lookAt);const ry=Math.atan2(-(q.x-sp.pos.x),-(q.z-sp.pos.z));
        if(sp===player)player.group.rotation.y=ry;else sp.faceOverride=ry;}}
    // Não espere um frame de animação para atualizar a posição usada pela lente.
    // Abraços mantêm a própria coreografia e enquadramento.
    if(!player.car&&!dlg.hugBeat){
      for(const e of dlgEnts()){
        if(e.seat&&!e.seatOff)cenaSeatPose(e,dt);
        else if(e.faceOverride!=null){e.group.rotation.y=e.faceOverride;e.group.position.copy(e.pos);if(e._daily&&e._daily.kind){animPerson(e,dt,{pose:emoPose(e.emo,e.talking)});}}
      }
      player.group.position.copy(player.pos);
      if(dlg._posePage!==dlg.i){
        dlg._posePage=dlg.i;
        for(const e of [player,...dlgEnts()]){
          if(!e.seat||e.seatOff)animPerson(e,dt,{pose:emoPose(e.emo,e.talking)});
        }
      }
    }
    return r;};}
// ---------- plano de detalhe (insert) ----------
{const dc0=dialogCamera;dialogCamera=function(dt){const pg=dlg&&dlg.pages[dlg.i],ins=pg&&pg.acting&&pg.acting.insert;
    if(ins){const room=ins.room||indoor,p=cenaPt(room,{x:ins.pos[0],y:ins.pos[1],z:ins.pos[2]}),l=cenaPt(room,{x:ins.look[0],y:ins.look[1],z:ins.look[2]});
      camera.position.set(p.x,p.y,p.z);lookCur.set(l.x,l.y,l.z);olharCidade(lookCur);const fv=ins.fov||38;if(Math.abs(camera.fov-fv)>0.05){camera.fov=fv;camera.updateProjectionMatrix();}
      if(typeof DLIGHT!=='undefined')DLIGHT.intensity=0;cineOn=true;camInit=false;return;}
    return dc0.apply(this,arguments);};}
// ---------- abraço com as cabeças de lado ----------
// O motor de abraço junta os dois de frente; aqui cada um desliza um pouco para a própria esquerda e vira o rosto,
// então as cabeças passam uma ao lado da outra, como num abraço de verdade.
function cenaHugSide(){const h=dlg&&dlg.hugBeat;if(!h||h.t<0.25||h.t>1.75)return;const k=h.t<0.55?(h.t-0.25)/0.3:h.t>1.5?1-(h.t-1.5)/0.25:1,q=clamp(k,0,1);
  const lx=h.uz,lz=-h.ux,off=0.13*q;// esquerda de quem olha na direção (ux,uz)
  h.a.pos.x+=lx*off;h.a.pos.z+=lz*off;h.b.pos.x-=lx*off;h.b.pos.z-=lz*off;
  for(const e of [h.a,h.b]){e.group.position.copy(e.pos);if(e.neck){e.neck.rotation.y+=0.42*q;e.neck.rotation.z+=0.14*q;}}}
{const ud1=updateDialog;updateDialog=function(dt){const r=ud1.apply(this,arguments);cenaHugSide();return r;};}
// ---------- fluxo: emendar missões e cortar marcador redundante ----------
{const em0=endMission;endMission=function(ok){const m=mission,r=em0.apply(this,arguments);
    if(ok&&m&&m.kind==='story'){const nx=STORY[story];if(nx&&!nx.auto){const p=loc(nx.at);const f=focusPos();if(p&&p.map===curMap&&!indoor&&Math.hypot(f.x-p.x,f.z-p.z)<14)CENA.chainT=1.4;}}
    return r;};}
{const us0=updateStory;updateStory=function(dt){
    if(CENA.chainT>0&&!mission&&!uiMode){CENA.chainT-=dt;if(CENA.chainT<=0){CENA.chainT=-1;const nx=STORY[story];if(nx&&!nx.auto){if(player.car&&Math.abs(player.car.speed)<4)exitCar();missionCD=0;startMission(nx,'story');}}}
    // parou o carro em cima do começo da próxima missão: desce e começa
    if(!mission&&!uiMode&&player.car&&!player.car.autopilot&&Math.abs(player.car.speed)<2.5){const nx=STORY[story];if(nx&&!nx.auto&&missionCD<=0){const p=loc(nx.at);if(p&&p.map===curMap&&!indoor&&inZone(p.x,p.z,5.5)){exitCar();startMission(nx,'story');}}}
    return us0.apply(this,arguments);};}
// porta de interior pedida pela missão de história abre sozinha quando o Lucas chega
{const st=STEP.interior,u0=st.update;st.update=function(m,s,dt){const r=u0.apply(this,arguments);if(r||indoor||uiMode||m.kind!=='story'&&m.kind!=='preview')return r;
    // a mesma casa pode ter mais de uma porta (frente e garagem): vale a mais perto
    const f=focusPos();let door=null,bd=3.2;for(const o of DOORS){if(o.id!==s.id||o.map!==curMap)continue;const dd=Math.hypot(f.x-o.x,f.z-o.z);if(dd<bd){bd=dd;door=o;}}
    if(door&&(!player.car||Math.abs(player.car.speed)<2.5)&&!m.data.autoDoor){if(player.car)exitCar();m.data.autoDoor=true;enterInterior(s.id,door.x,door.z,door.face||0);}
    return r;};}
// objetivo "vá até X" de missão a pé: chegando de carro, o Lucas desce
{const st=STEP.goto,u0=st.update;st.update=function(m,s,dt){const r=u0.apply(this,arguments);if(!r&&s.foot&&player.car&&Math.abs(player.car.speed)<2.5){const p=P(s.at?s:s.pos||s);if(p&&sameRegion(p)&&inZone(p.x,p.z,(s.r||3)+3))exitCar();}return r;};}
// ---------- linguagem de câmera ----------
// Interior apertado: o "sobre o ombro" encosta nas costas de quem ouve e tapa metade da tela; vira plano próximo.
{const ps0=pickShot;pickShot=function(){const r=ps0.apply(this,arguments);if(dlg&&indoor&&dlg.shot==='ots'){const pg=dlg.pages[dlg.i];if(!(pg.acting&&pg.acting.shot))dlg.shot='close';}return r;};}
// Conversa encenada sem HUD (vida, estrelas, arma e minimapa somem e voltam no fim), como num filme.
{const css=document.createElement('style');css.textContent='body.cena #hud,body.cena #minimap,body.cena #wheel,body.cena #watchBig{opacity:0!important;transition:opacity .35s}#hud,#minimap{transition:opacity .35s}';document.head.appendChild(css);
  const od1=openDialog;openDialog=function(){const r=od1.apply(this,arguments);if(dlg)document.body.classList.add('cena');return r;};
  const cd1=closeDialog;closeDialog=function(){document.body.classList.remove('cena');return cd1.apply(this,arguments);};}
