'use strict';
// ===================== PEDESTRES: rotina, interações, balões de fala =====================
const peds=[];
const LINES={
  bump:['Ei! Olha por onde anda!','Tá maluco?!','Ô, cuidado!','Meu Deus, que pressa!','Ai! Grosso!'],
  excuse:['Com licença...','Opa, desculpa.','Passa aí.','Ei, devagar.'],
  angry:['Seu maluco!','Vou chamar a polícia!','Você vai ver!','Que absurdo!'],
  aim:['Não atira!','Calma, calma!','Pega o que quiser!','Socorro!'],
  hotdogAsk:['Um cachorro-quente, por favor!','Me vê um com tudo!','Um completo, caprichado!'],
  hotdogVendor:['Saindo!','Tá na mão!','Bom apetite!'],
  chatA:['E aí, tudo bem?','Viu o jogo ontem?','Que calor hoje, hein?','Soube da gangue do Vulto?','Bora tomar um café?'],
  chatB:['Tudo certo, e você?','Nem me fala!','Pois é!','Dizem que é perigoso...','Bora!'],
  shopOut:['Comprei umas coisinhas!','Tava tudo em promoção!','Gastei demais...'],
  rain:['Que chuva!','Esqueci o guarda-chuva!'],
};
// ---------- balões de fala ----------
const bubbles=[];
function say(ent,text,dur){if(!ent||!text)return;text=stripEmoji(text);if(!text)return;let b=bubbles.find(x=>x.ent===ent);
  if(!b){b=bubbles.find(x=>x.t<=0);if(!b){if(bubbles.length>=10)return;const el=document.createElement('div');el.className='bubble';$('bubbles').appendChild(el);b={el,ent:null,t:0};bubbles.push(b);}}
  b.ent=ent;b.el.textContent=text;b.t=dur||2.6;b.el.style.display='block';}
function updateBubbles(dt){for(const b of bubbles){if(b.t<=0)continue;b.t-=dt;const e=b.ent,p=e.pos||(e.group&&e.group.position);
    if(b.t<=0||!p||(e.group&&!e.group.visible&&!e.mesh)){b.t=0;b.el.style.display='none';continue;}
    V1.set(p.x,p.y+(e.mesh?2.6:2.45),p.z);const d=V1.distanceTo(camera.position);projetarEntidade(V1,e.group||e.mesh);
    if(V1.z>1||d>45){b.el.style.display='none';continue;}
    b.el.style.display='block';b.el.style.left=((V1.x*0.5+0.5)*innerWidth)+'px';b.el.style.top=((-V1.y*0.5+0.5)*innerHeight)+'px';b.el.style.opacity=Math.min(1,b.t*3)*(d>30?0.7:1);}}

// ---------- criação ----------
const bagGeo=G(0.3,0.36,0.14);
function spawnPed(x,z,opt){opt=opt||{};
  const generated=typeof professionalLook==='function'?professionalLook(opt.role,opt.look):opt.look||randomLook();
  // O sorteio original permanece, mas uma identidade transferida tem aparência exata,
  // sem mesclar roupa/cabelo aleatórios com o descritor.
  const identity=opt.identity||newNpcIdentity(generated),p=makePerson({...identity.look});p.npcIdentity=identity;scene.add(p.group);
  // desempenho: nos pedestres só o tronco projeta sombra
  p.group.traverse(m=>{if(m.isMesh)m.castShadow=false;});p.upper.children[0].castShadow=true;p.group.position.set(x,groundY(x,z),z);
  const ped=Object.assign(p,{pos:p.group.position,speed:1.2+Math.random()*0.6,down:0,getup:0,vel:new THREE.Vector3(),flee:0,cross:null,dir:Math.random()<.5?1:-1,
    laneOffset:(Math.random()-0.5)*1.4,line:null,state:'walk',task:null,talkT:0,bumpCD:0,inside:false,inCar:false,hold:false,role:opt.role||'civ',home:opt.home||null,angry:false,timer:0,pose:'none'});
  const bag=new THREE.Mesh(bagGeo,M(mpick([0xf1c40f,0xe84393,0x2980b9,0xffffff])));bag.position.set(0,-0.15,0.05);bag.visible=false;p.handL.add(bag);ped.bag=bag;
  if(ped.home){ped.state='static';p.group.rotation.y=ped.home.face;}
  else if(opt.route){ped.route=opt.route;ped.ri=0;ped.tgt=opt.route[0];}
  else if(opt.line){ped.line=opt.line;ped.tgt={x:opt.line.x,z:Math.random()<.5?opt.line.z1:opt.line.z2};}
  else{assignPedPath(ped);if(opt.nextCorner){ped.k=(ped.k+ped.dir+4)%4;ped.tgt=cornerPos(ped.bi,ped.bj,ped.k);}}
  if(opt.flee)ped.flee=opt.flee;peds.push(ped);return ped;}
function pedCorner(p,bi,bj,k){const t=cornerPos(bi,bj,k),off=p.laneOffset||0;
  return{x:t.x+(k===1||k===2?off:-off),z:t.z+(k>=2?off:-off)};}
function assignPedPath(p){let bi=0,bj=0;BLOCKC.forEach((c,i)=>{if(Math.abs(c-p.pos.x)<Math.abs(BLOCKC[bi]-p.pos.x))bi=i;if(Math.abs(c-p.pos.z)<Math.abs(BLOCKC[bj]-p.pos.z))bj=i;});
  p.bi=bi;p.bj=bj;p.cross=null;p.desvio=null;p.line=null;let bk=0,bd=1e9;for(let k=0;k<4;k++){const c=cornerPos(bi,bj,k),d=(c.x-p.pos.x)**2+(c.z-p.pos.z)**2;if(d<bd){bd=d;bk=k;}}
  p.k=bk;p.tgt=pedCorner(p,bi,bj,bk);if(p.state!=='static')p.state='walk';}
function removePed(p){scene.remove(p.group);const i=peds.indexOf(p);if(i>=0)peds.splice(i,1);}
function knockPed(p,vx,vz,up,byPlayer){if(p.state==='sit'&&p.task&&p.task.poi.bench)p.task.poi.bench.used=null;
  p.down=6+Math.random()*2;p.getup=0;p.hold=false;p.vel.set(vx,up,vz);p.group.rotation.y=Math.atan2(vx,vz);p.task=null;p.inside=false;p.group.visible=true;
  if(byPlayer)p.angry=true;beep(90,0.12,'square',0.15);
  if(p.role==='guard'||p.role==='thug'){p.neutral=true;p.down=1e9;p.angry=false;}}
// ---------- inimigos dentro dos ambientes (seguranças atiram, capangas batem) ----------
function spawnHostile(R,x,z,role,face,look){const p=spawnPed(R.ox+x,R.oz+z,{role,home:{x:R.ox+x,z:R.oz+z,face},look:look||(role==='guard'?
    {skin:mpick(SKIN_TONES),shirt:0x1e1e1e,pants:0x1e1e1e,shoes:0x111111,hair:0x111111,hairStyle:'careca',hat:null,beard:null,shirtPat:'liso'}:undefined)});
  p.interior=R.id;p.alert=false;p.neutral=false;p.shootT=1+Math.random();p.atkT=0;p.act=0;p.recoil=0;
  if(role==='guard'){const m=makeWeaponModel(3);p.hand.add(m);}return p;}
function updateHostile(p,dt,near){
  const dx=player.pos.x-p.pos.x,dz=player.pos.z-p.pos.z,d=Math.hypot(dx,dz)||0.01,here=indoor===p.interior&&!player.car&&uiMode!=='cutscene';
  if(!p.alert&&here&&d<7.5){p.alert=true;say(p,mpick(p.role==='guard'?['Intruso!','Ei! Parado aí!','Alarme!']:['Quem deixou você entrar?!','Pega ele!','Vai apanhar!']));}
  if(p.alert)for(const o of peds)if(o!==p&&!o.alert&&o.interior===p.interior&&(o.role==='guard'||o.role==='thug')&&Math.hypot(o.pos.x-p.pos.x,o.pos.z-p.pos.z)<12)o.alert=true;
  let sp=0,pose=p.role==='guard'?'none':'none';p.recoil=Math.max(0,p.recoil-dt*6);if(p.act>0)p.act=Math.max(0,p.act-dt/0.32);
  if(p.alert&&here&&player.down<=0&&player.hp>0){
    p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*8);
    if(p.role==='guard'){pose='pistol';if(d>6)sp=2.6;p.shootT-=dt;
      if(p.shootT<=0&&d<20){p.shootT=0.9+Math.random()*0.8;p.hand.getWorldPosition(V1);p.recoil=1;
        // a bala respeita paredes, móveis e carros (cover.js)
        enemyShot(V1.clone(),{chance:0.32,dmg:6,col:0xffc080,vol:0.14,skipNear:0.4});}}
    else{pose=p.act>0?'punch':'none';if(d>1.3)sp=3.4;else{p.atkT-=dt;if(p.atkT<=0){p.atkT=1.0;p.act=1;
      setTimeout(()=>{if(p.down<=0&&Math.hypot(player.pos.x-p.pos.x,player.pos.z-p.pos.z)<1.8){damagePlayer(9);player.vel.x+=dx/d*4;player.vel.z+=dz/d*4;beep(110,0.08,'square',0.12);}},170);}}}
    if(sp>0){p.pos.x+=dx/d*sp*dt;p.pos.z+=dz/d*sp*dt;for(const b of colliders){if(p.pos.x<b.minX-1||p.pos.x>b.maxX+1||p.pos.z<b.minZ-1||p.pos.z>b.maxZ+1)continue;const h=circleAABB(p.pos.x,p.pos.z,0.3,b);if(h){p.pos.x+=h.nx*h.pen;p.pos.z+=h.nz*h.pen;}}}}
  else p.group.rotation.y+=wrapAng(p.home.face-p.group.rotation.y)*Math.min(1,dt*3);
  p.pos.y=0.15;if(near)animPerson(p,dt,{speed:sp,run:sp>3,pose,act:p.act,recoil:p.recoil});}
function scare(x,z,r){for(const p of peds)if(p.down<=0&&!p.inside&&p.role==='civ'&&Math.hypot(p.pos.x-x,p.pos.z-z)<r){p.flee=6;if(p.state==='chat'||p.state==='task'||p.state==='sit'||p.state==='waitCross')leaveTask(p);}}
function leaveTask(p){if(p.task&&p.task.poi.bench&&p.task.poi.bench.used===p)p.task.poi.bench.used=null;if(p.task&&p.task.poi.hd&&p.task.poi.hd.busy===p)p.task.poi.hd.busy=null;
  p.task=null;p.inside=false;p.group.visible=true;p.chat=null;if(p.state!=='static'){p.group.position.y=groundY(p.pos.x,p.pos.z);if(p.route){p.state='walk';p.tgt=p.route[p.ri];}else if(!p.line)assignPedPath(p);else p.state='walk';}}

// ---------- rotas ----------
function pedArrive(p){if(p.cross?.passos?.length){p.tgt=p.cross.passos.shift();if(p.tgt.espera)p.state='waitCross';return;}
  if(p.route){p.ri=(p.ri+1)%p.route.length;p.tgt=p.route[p.ri];p.walkPause=Math.random()<0.35?1+Math.random()*3:0;return;}
  if(p.line){p.tgt={x:p.line.x+(Math.random()-0.5),z:p.tgt.z===p.line.z1?p.line.z2:p.line.z1};if(p.role!=='cop'&&Math.random()<0.25)tryTask(p);return;}
  if(p.cross){p.bi=p.cross.bi;p.bj=p.cross.bj;p.k=p.cross.k;p.cross=null;}
  if(p.role!=='cop'&&Math.random()<0.2&&tryTask(p))return;
  if(Math.random()<0.28){const k=p.k,opts=[],sx=(k===1||k===2)?1:-1,sz=k>=2?1:-1;
    if(p.bi+sx>=0&&p.bi+sx<BLOCKC.length)opts.push({bi:p.bi+sx,bj:p.bj,k:[1,0,3,2][k],alongX:true});
    if(p.bj+sz>=0&&p.bj+sz<BLOCKC.length)opts.push({bi:p.bi,bj:p.bj+sz,k:[3,2,1,0][k],alongX:false});
    if(opts.length){p.cross=mpick(opts);prepararTravessia(p);return;}}
  p.k=(p.k+p.dir+4)%4;p.tgt=pedCorner(p,p.bi,p.bj,p.k);}
function tryTask(p){const cand=[];
  for(const poi of POIS){const dx=poi.x-p.pos.x,dz=poi.z-p.pos.z;if(dx*dx+dz*dz>26*26)continue;
    if(!p.line&&(Math.abs(poi.x-BLOCKC[p.bi])>21||Math.abs(poi.z-BLOCKC[p.bj])>21))continue;
    if(poi.type==='bench'&&poi.bench.used)continue;if(poi.type==='hotdog'&&(poi.hd.busy||!poi.hd.ent))continue;cand.push(poi);}
  if(!cand.length)return false;const poi=mpick(cand);
  if(poi.type==='bench')poi.bench.used=p;if(poi.type==='hotdog')poi.hd.busy=p;
  p.task={poi,phase:'go',t:0};p.state='task';p.tgt={x:poi.x,z:poi.z};if(poi.type==='hotdog')rodearCarrinho(p,poi.hd,p.tgt);return true;}

// ---------- desvio: quem vem de frente na calçada faz cada um ir para um lado ----------
const _av={x:0,z:0};
function pedAvoid(p,ux,uz){let ax=0,az=0;const chk=(ox,oz,w)=>{const rx=ox-p.pos.x,rz=oz-p.pos.z;if(Math.abs(rx)>2||Math.abs(rz)>2)return;const ah=rx*ux+rz*uz;if(ah<=0.05||ah>1.9)return;
    const lat=rx*uz-rz*ux;if(Math.abs(lat)>0.75)return;const side=lat>=0?-1:1,k=(1-ah/1.9)*w;ax+=uz*side*k;az+=-ux*side*k;};
  for(const o of peds){if(o===p||o.inside||o.inCar||o.down>0||!o.group.visible)continue;chk(o.pos.x,o.pos.z,1.3);}
  if(!player.car)chk(player.pos.x,player.pos.z,1.5);
  const nx=ux+ax,nz=uz+az,l=Math.hypot(nx,nz)||1;_av.x=nx/l;_av.z=nz/l;return _av;}
// ---------- atualização ----------
let chatTimer=1;
function updatePeds(dt){
  const f=focusPos(),cx=camera.position.x,cz=camera.position.z;
  const aimDir=aiming?camera.getWorldDirection(V5):null;
  for(const p of peds){
    if(p.inCar||p.storyMotion)continue;
    const near=Math.abs(p.pos.x-cx)<65&&Math.abs(p.pos.z-cz)<65;p.group.visible=near&&!p.inside;
    if(near){const close=Math.abs(p.pos.x-cx)<30&&Math.abs(p.pos.z-cz)<30;if(close!==p.lodOn){p.lodOn=close;p.lod.forEach(m=>m.visible=close);}}
    if(p.bumpCD>0)p.bumpCD-=dt;
    if(p.down>0){p.down-=dt;
      if(p.vel.lengthSq()>0.01||p.pos.y>groundY(p.pos.x,p.pos.z)+0.16){p.vel.y-=20*dt;p.pos.addScaledVector(p.vel,dt);
        for(const b of colliders){if(Math.abs(b.minX-p.pos.x)>20&&Math.abs(b.maxX-p.pos.x)>20)continue;const h=circleAABB(p.pos.x,p.pos.z,0.3,b);if(h){p.pos.x+=h.nx*h.pen;p.pos.z+=h.nz*h.pen;p.vel.x*=-0.3;p.vel.z*=-0.3;}}
        const gy=groundY(p.pos.x,p.pos.z)+0.15;if(p.pos.y<=gy){p.pos.y=gy;p.vel.set(p.vel.x*0.5,0,p.vel.z*0.5);if(Math.hypot(p.vel.x,p.vel.z)<0.3)p.vel.set(0,0,0);}
        p.group.rotation.x-=dt*6*Math.min(1,p.vel.length()/6);}
      p.group.rotation.x=lerp(p.group.rotation.x,-Math.PI/2,Math.min(1,dt*6));
      if(near)animPerson(p,dt,{speed:0,air:true});if(p.down<=0)p.getup=0.7;continue;}
    if(p.role==='guard'||p.role==='thug'){updateHostile(p,dt,near);continue;}
    if(p.getup>0){p.getup-=dt;p.group.rotation.x=lerp(p.group.rotation.x,0,Math.min(1,dt*7));p.pos.y=groundY(p.pos.x,p.pos.z);
      if(p.getup<=0){p.group.rotation.x=0;if(p.angry){p.angry=false;say(p,mpick(LINES.angry));}if(p.role==='civ'){p.flee=5;leaveTask(p);}}continue;}
    if(p.role==='cop'&&updateCop(p,dt,near))continue;
    // reage a arma apontada
    if(aimDir&&p.role==='civ'&&p.state!=='handsup'&&!p.inside){const dx=p.pos.x-player.pos.x,dz=p.pos.z-player.pos.z,d=Math.hypot(dx,dz);
      if(d<25&&d>1&&(dx*aimDir.x+dz*aimDir.z)/d>0.96){leaveTask(p);p.state='handsup';p.timer=2.5;say(p,mpick(LINES.aim));}}
    let sp=0,pose='none';
    if(p.state==='handsup'){p.timer-=dt;pose='handsup';if(p.timer<=0){p.state='walk';p.flee=7;if(!p.line)assignPedPath(p);}}
    else if(p.state==='static'){const h=p.home,dx=h.x-p.pos.x,dz=h.z-p.pos.z,d=Math.hypot(dx,dz);
      if(d>0.4){sp=p.velCasa||1.6;const av=d>1.2&&near?pedAvoid(p,dx/d,dz/d):{x:dx/d,z:dz/d};p.pos.x+=av.x*sp*dt;p.pos.z+=av.z*sp*dt;p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*8);}
      else{p.group.rotation.y+=wrapAng((p.faceOverride!=null?p.faceOverride:h.face)-p.group.rotation.y)*Math.min(1,dt*5);pose=p.handsup?'handsup':p.emo?emoPose(p.emo,p.talking):p.talking?'talk':(p.wave?'wave':'none');}}
    else if(p.state==='waitCross'){if(podeAtravessar(p.cross))p.state='walk';else{const dx=p.tgt.x-p.pos.x,dz=p.tgt.z-p.pos.z;p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*5);}}
    else if(p.state==='chat'){p.talkT-=dt;pose='talk';if(p.chat){const o=p.chat;p.group.rotation.y+=wrapAng(Math.atan2(-(o.pos.x-p.pos.x),-(o.pos.z-p.pos.z))-p.group.rotation.y)*Math.min(1,dt*6);}
      if(p.talkT<=0){p.chat=null;p.state='walk';}}
    else if(p.state==='sit'){p.timer-=dt;pose='sit';const b=p.task.poi.bench;p.pos.set(b.x,0.02,b.z);p.group.rotation.y=b.face;
      if(p.timer<=0){b.used=null;p.pos.set(b.x-Math.sin(b.face)*0.9,0.15,b.z-Math.cos(b.face)*0.9);leaveTask(p);}}
    else if(p.state==='task'&&p.task.phase!=='go'){const tk=p.task;tk.t+=dt;
      if(tk.poi.type==='hotdog'){p.group.rotation.y+=wrapAng(tk.poi.hd.ry+Math.PI-p.group.rotation.y)*Math.min(1,dt*6);
        if(tk.t>1.6&&!tk.said){tk.said=true;say(tk.poi.hd.ent,mpick(LINES.hotdogVendor));if(tk.poi.hd.ent)tk.poi.hd.ent.talking=true;}
        if(tk.t>4){if(tk.poi.hd.ent)tk.poi.hd.ent.talking=false;tk.poi.hd.busy=null;leaveTask(p);rodearCarrinho(p,tk.poi.hd,p.tgt);}}
      else if(tk.poi.type==='shop'){if(tk.t>tk.dur){p.inside=false;p.group.visible=near;p.bag.visible=true;if(Math.random()<0.35)say(p,mpick(LINES.shopOut));leaveTask(p);}}}
    else if(p.walkPause>0&&p.flee<=0){p.walkPause-=dt;}
    else{ // andando
      if(p.flee>0)p.flee-=dt;
      const dx=p.tgt.x-p.pos.x,dz=p.tgt.z-p.pos.z,d=Math.hypot(dx,dz);
      if(d<0.4&&p.desvio){p.tgt=p.desvio;p.desvio=null;}
      else if(d<0.4){if(p.state==='task'){const tk=p.task;tk.phase='do';tk.t=0;
          if(tk.poi.type==='bench'){p.state='sit';p.timer=8+Math.random()*12;}
          else if(tk.poi.type==='hotdog'){say(p,mpick(LINES.hotdogAsk));}
          else{p.inside=true;p.group.visible=false;tk.dur=5+Math.random()*6;}}
        else pedArrive(p);}
      else if(!pedestrePreso(p,dt)){sp=p.flee>0?4.8:p.speed*(Wc.rain>0.4&&!p.umb?1.8:1)*(p.cross?1.3:1);const av=near&&!p.cross?pedAvoid(p,dx/d,dz/d):{x:dx/d,z:dz/d};p.pos.x+=av.x*sp*dt;p.pos.z+=av.z*sp*dt;
        p.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-p.group.rotation.y)*Math.min(1,dt*8);}}
    if(p.state!=='sit')p.pos.y=groundY(p.pos.x,p.pos.z);
    // esbarrão com o jogador
    if(!player.car&&!p.inside&&player.down<=0){const dx=p.pos.x-player.pos.x,dz=p.pos.z-player.pos.z,d=Math.hypot(dx,dz);
      if(d<0.75&&d>0.001){const ps=Math.hypot(player.vel.x,player.vel.z),push=(0.75-d);p.pos.x+=dx/d*push;p.pos.z+=dz/d*push;
        if(ps>5.6&&p.state!=='sit'){knockPed(p,player.vel.x*0.5,player.vel.z*0.5,2,true);say(p,mpick(LINES.bump));p.bumpCD=4;}
        else if(p.bumpCD<=0&&ps>1){say(p,mpick(LINES.excuse),1.8);p.bumpCD=5;}}}
    if(near)animPerson(p,dt,{speed:sp,run:sp>4,pose,carry:p.bag.visible,daily:typeof dailyPedActivity==='function'?dailyPedActivity(p,dt,sp,pose):null});}
  // separação entre pedestres próximos
  for(let i=0;i<peds.length;i++){const a=peds[i];if(a.storyMotion||a.down>0||a.inside||a.inCar||a.state==='sit'||!a.group.visible)continue;
    for(let j=i+1;j<peds.length;j++){const b=peds[j];if(b.storyMotion||b.down>0||b.inside||b.inCar||b.state==='sit')continue;const dx=a.pos.x-b.pos.x,dz=a.pos.z-b.pos.z;
      if(Math.abs(dx)>0.6||Math.abs(dz)>0.6)continue;const d=Math.hypot(dx,dz)||0.01,pen=(0.6-d)*0.5;if(pen>0){a.pos.x+=dx/d*pen;a.pos.z+=dz/d*pen;b.pos.x-=dx/d*pen;b.pos.z-=dz/d*pen;}}}
  for(const p of peds){if(p.storyMotion||!p.group.visible||p.inside||p.inCar||p.down>0||p.state==='sit')continue;
    for(const b of colliders){if(p.pos.x<b.minX-0.4||p.pos.x>b.maxX+0.4||p.pos.z<b.minZ-0.4||p.pos.z>b.maxZ+0.4)continue;
      const h=circleAABB(p.pos.x,p.pos.z,0.28,b);if(h){p.pos.x+=h.nx*h.pen;p.pos.z+=h.nz*h.pen;}}
  }
  // conversas aleatórias (nunca no meio da travessia: dois amigos parados na faixa seguravam os carros)
  chatTimer-=dt;if(chatTimer<=0){chatTimer=1.2;const a=mpick(peds);
    if(a&&a.state==='walk'&&!a.cross&&a.role==='civ'&&a.flee<=0&&a.group.visible){const b=peds.find(o=>o!==a&&o.state==='walk'&&!o.cross&&o.role==='civ'&&o.flee<=0&&Math.hypot(o.pos.x-a.pos.x,o.pos.z-a.pos.z)<3);
      if(b){if(typeof startPedChat==='function')startPedChat(a,b);else{const tm=5+Math.random()*3;a.state=b.state='chat';a.chat=b;b.chat=a;a.talkT=b.talkT=tm;say(a,mpick(LINES.chatA));setTimeout(()=>say(b,mpick(LINES.chatB)),1400);}}}
    if(Wc.rain>0.5&&Math.random()<0.1){const r=mpick(peds);if(r&&r.group.visible&&r.role==='civ')say(r,mpick(LINES.rain));}}
  updateBubbles(dt);}
