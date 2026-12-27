'use strict';
// ===================== PERSONAGENS: visual, cabelo, roupas, animações =====================
const SKIN_TONES=[0xf1c9a5,0xd9a77c,0xb98058,0x8d5a3b,0x5e3b26];
const SHIRTS=[0xc0392b,0x2980b9,0x27ae60,0xf39c12,0x8e44ad,0xecf0f1,0x34495e,0xe84393,0x16a085,0xd35400,0x26262b,0xf1c40f];
const PANTS=[0x2c3e50,0x3a5a8c,0x1e1e1e,0x7f6a50,0x555555,0x6b4f3a,0xbfb39a,0x8e1c1c];
const HAIRS=[0x2b1d14,0x5a3a22,0x111111,0xc9a35b,0x8a4b2a,0x777777];
const SHOE_COLS=[0x262626,0xf0f0f0,0x8a4b2a,0xc0392b,0x2980b9,0xf1c40f];
const HAIR_STYLES=['curto','careca','moicano','afro','longo','rabo'];
const LOOK_DEFAULT={skin:0xd9a77c,shirt:0x26262b,pants:0x34558a,shoes:0x262626,hair:0x4a2f1c,hairStyle:'curto',hat:null,hatColor:0xc0392b,beard:null};
function faceTex(L,kind){const c=makeCanvas(8,8),g=c.getContext('2d'),S=hex2rgb(L.skin),H=hex2rgb(L.hair),bald=L.hairStyle==='careca',long=L.hairStyle==='longo'||L.hairStyle==='afro';
  noiseRect(g,0,0,8,8,S,0.06);
  if(kind==='front'){
    if(!bald){noiseRect(g,0,0,8,2,H,.15);px(g,0,2,H,.1);px(g,7,2,H,.1);if(long){noiseRect(g,0,2,1,4,H,.15);noiseRect(g,7,2,1,4,H,.15);}}
    if(!L.animatedFace){g.fillStyle='#fff';g.fillRect(1,4,2,1);g.fillRect(5,4,2,1);g.fillStyle='#2a1e14';g.fillRect(2,4,1,1);g.fillRect(5,4,1,1);}
    if(L.beard==='cheia'){noiseRect(g,1,5,6,1,H,.15);noiseRect(g,0,6,3,2,H,.15);noiseRect(g,5,6,3,2,H,.15);noiseRect(g,3,7,2,1,H,.15);}
    else if(L.beard==='cav'){noiseRect(g,2,5,4,1,H,.15);noiseRect(g,3,7,2,1,H,.15);}
    if(!L.animatedFace){g.fillStyle='rgba(90,40,30,0.6)';g.fillRect(3,6,2,1);}}
  else if(kind==='side'){if(!bald)noiseRect(g,0,0,8,long?6:3,H,.15);if(L.beard==='cheia')noiseRect(g,0,5,8,3,H,.15);}
  else if(kind==='back'){if(!bald)noiseRect(g,0,0,8,long?8:6,H,.15);}
  else if(!bald)noiseRect(g,0,0,8,8,H,.15);
  return toTex(c);}
const legGeo=G(0.25,0.75,0.25).clone().translate(0,-0.375,0);
const armGeo=G(0.22,0.72,0.22).clone().translate(0,-0.3,0);
const sleeveGeo=G(0.245,0.3,0.245).clone().translate(0,-0.05,0);
function makeRig(L){
  const pat=L.shirtPat||'liso',body=new THREE.Group(),skin=M(L.skin),shirt=clothMat(pat,L.shirt,false),shirtF=FRONT_PRINTS[pat]?clothMat(pat,L.shirt,true):shirt,pants=M(L.pants),shoes=M(L.shoes||0x262626),hm=M(L.hair);
  const mk=(geo,mat,parent,x,y,z,cast)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=!!cast;parent.add(m);return m;};
  const pivot=(parent,x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);parent.add(p);return p;};
  const lod=[];
  const legL=pivot(body,-0.13,0.78,0),legR=pivot(body,0.13,0.78,0);
  const knees=[legL,legR].map(l=>{mk(G(0.25,0.39,0.25),pants,l,0,-0.19,0,true);const k=pivot(l,0,-0.375,0);mk(G(0.25,0.39,0.25),pants,k,0,-0.19,0,true);lod.push(mk(G(0.27,0.14,0.3),shoes,k,0,-0.325,-0.02));return k;});
  const upper=pivot(body,0,0.78,0);mk(G(0.52,0.72,0.28),[shirt,shirt,shirt,shirt,shirt,shirtF],upper,0,0.36,0,true);
  const armL=pivot(upper,-0.38,0.66,0),armR=pivot(upper,0.38,0.66,0);
  const elbows=[armL,armR].map(a=>{mk(G(0.22,0.38,0.22),skin,a,0,-0.12,0,true);lod.push(mk(sleeveGeo,shirt,a,0,0,0));const el=pivot(a,0,-0.3,0);mk(G(0.21,0.32,0.21),skin,el,0,-0.15,0,true);return el;});
  const hand=pivot(elbows[1],0,-0.32,0),handL=pivot(elbows[0],0,-0.32,0);mk(G(0.21,0.14,0.21),skin,hand,0,0.02,0,true).userData.rigHand=true;mk(G(0.21,0.14,0.21),skin,handL,0,0.02,0,true);
  const fr=new THREE.MeshLambertMaterial({map:faceTex(L,'front')}),sd=new THREE.MeshLambertMaterial({map:faceTex(L,'side')}),
        bk=new THREE.MeshLambertMaterial({map:faceTex(L,'back')}),tp=new THREE.MeshLambertMaterial({map:faceTex(L,'top')});
  const neck=pivot(upper,0,0.73,0),head=mk(G(0.5,0.5,0.5),[sd,sd,tp,skin,bk,fr],neck,0,0.25,0,true);
  const st=L.hairStyle;
  if(st==='curto'||st==='longo'||st==='rabo')mk(G(0.54,0.08,0.54),hm,neck,0,0.52,0.01);
  if(st==='moicano')mk(G(0.12,0.24,0.52),hm,neck,0,0.6,0.02);
  if(st==='afro')mk(G(0.68,0.38,0.64),hm,neck,0,0.6,0.05,true);
  if(st==='longo')mk(G(0.54,0.6,0.1),hm,neck,0,0.22,0.29);
  if(st==='rabo')mk(G(0.16,0.34,0.16),hm,neck,0,0.32,0.33);
  if(L.hat){const cm=M(L.hatColor||0xc0392b);
    if(L.hat==='bone'){mk(G(0.55,0.14,0.55),cm,neck,0,0.55,0);mk(G(0.5,0.06,0.26),cm,neck,0,0.49,-0.37);}
    else if(L.hat==='chapeu'){mk(G(0.84,0.06,0.84),cm,neck,0,0.51,0);mk(G(0.52,0.26,0.52),cm,neck,0,0.66,0);mk(G(0.53,0.06,0.53),M(0x111111),neck,0,0.56,0);}
    else if(L.hat==='gorro'){mk(G(0.56,0.24,0.56),cm,neck,0,0.56,0);mk(G(0.14,0.12,0.14),M(0xffffff),neck,0,0.74,0);}}
  body.traverse(m=>{if(m.isMesh)m.userData.corpo=true;});   // o que o boneco detalhado troca (boneco.js)
  compactarRigVisualVila({group:body});
  const ownFaceRender=[fr,sd,bk,tp,fr.map,sd.map,bk.map,tp.map];
  return {body,ownFaceRender,upper,legL,legR,armL,armR,elbowL:elbows[0],elbowR:elbows[1],kneeL:knees[0],kneeR:knees[1],hand,handL,neck,head,lod,lodOn:true};}
// Identidade de sessão, independente da malha/instância e da profissão. Não usa RNG,
 // não adiciona pedestres e não altera o npcId narrativo dos moradores.
let npcIdentitySeq=0;
function newNpcIdentity(look){return {id:'npc-'+(++npcIdentitySeq),look:{...look}};}
function npcIdentityOf(p){if(!p.npcIdentity)p.npcIdentity=newNpcIdentity(p.look);else p.npcIdentity.look={...p.look};return p.npcIdentity;}
function makePerson(L){const g=new THREE.Group(),r=makeRig(L);g.add(r.body);
  if(typeof registrarModeloRígido==='function')registrarModeloRígido(g);
  return Object.assign({group:g,look:L,phase:Math.random()*6,amp:0,lean:0,roll:0,land:0,prevYaw:0},r);}
function applyLook(p,L){const oldHand=p.hand;p.group.remove(p.body);const r=makeRig(L);p.group.add(r.body);
  for(const child of [...oldHand.children])if(!child.userData.rigHand)r.hand.add(child);Object.assign(p,r);p.look=Object.assign({},L);if(p.gear)applyGear(p,p.gear);}
// equipamento tático visível no personagem: colete, capacete e bota
function applyGear(p,gear){if(p.gearMeshes)p.gearMeshes.forEach(m=>{if(m.parent)m.parent.remove(m);});p.gearMeshes=[];p.gear=Object.assign({},gear);
  const add=(geo,mat,parent,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);p.gearMeshes.push(m);return m;};
  const camo=M(0x8a9a70,'camo'),dark=M(0x1e1f22);
  if(gear.vest){add(G(0.6,0.62,0.38),M(0x2e3328),p.upper,0,0.4,0);add(G(0.17,0.15,0.06),camo,p.upper,-0.14,0.32,-0.2);add(G(0.17,0.15,0.06),camo,p.upper,0.14,0.32,-0.2);
    add(G(0.38,0.09,0.05),M(0xe8e8e8),p.upper,0,0.58,-0.2);add(G(0.62,0.08,0.4),M(0x1a1c18),p.upper,0,0.1,0);}
  if(gear.helmet){add(G(0.58,0.26,0.58),camo,p.neck,0,0.56,0.01);add(G(0.62,0.06,0.64),M(0x2a2f24),p.neck,0,0.44,0);add(G(0.08,0.12,0.06),M(0x111111),p.neck,0.22,0.5,-0.3);}
  if(gear.boots)[p.kneeL,p.kneeR].forEach(l=>{add(G(0.31,0.36,0.35),dark,l,0,-0.225,-0.03);add(G(0.32,0.06,0.36),M(0x5a4a30),l,0,-0.365,-0.03);});}
function randomLook(){const st=Math.random();return{skin:mpick(SKIN_TONES),shirt:mpick(SHIRTS),pants:mpick(PANTS),shoes:mpick(SHOE_COLS),hair:mpick(HAIRS),
  hairStyle:st<.45?'curto':st<.55?'careca':st<.65?'afro':st<.85?'longo':st<.93?'rabo':'moicano',
  hat:Math.random()<.22?mpick(['bone','chapeu','gorro']):null,hatColor:mpick(SHIRTS),beard:Math.random()<.18?mpick(['cav','cheia']):null,
  shirtPat:Math.random()<.45?mpick(Object.keys(PATTERNS)):'liso'};}
// o = {speed, air, run, back, pose, act(1→0), aimPitch, recoil}
function animPerson(p,dt,o){
  if(typeof agAnimOpts==='function')o=agAnimOpts(p,o);   // quem está preso não anda no lugar (agentes.js)
  const sp=o.speed||0,k=Math.min(1,dt*10),pose=o.pose||'none',f=perfilDe(p),g=passo(p,dt,sp,o,f),mira=pose==='pistol'||pose==='smg'?0:1;
  p.amp=lerp(p.amp,o.air?0:clamp(sp/4.5,0,1.25),k);
  // s: +1 com a perna esquerda na frente · lado: +1 com o peso na perna esquerda
  const s=Math.cos(p.phase),lado=Math.sin(p.phase),a=p.amp,cor=g.corrida,anda=clamp(g.A/.4,0,1),yaw=p.group.rotation.y,yr=wrapAng(yaw-p.prevYaw)/Math.max(dt,1e-3);p.prevYaw=yaw;
  p.roll=lerp(p.roll,clamp(-yr*0.03*a,-0.18,0.18),k);p.lean=lerp(p.lean,o.air?0.05:.05*anda+.2*cor,k);p.land=Math.max(0,p.land-dt*5);
  const idle=1-clamp(a*2,0,1),br=Math.sin(T*2.1*f.ritmo+(f.fase||0)),peso=idle*Math.sin(T*.5*f.ritmo+(f.fase||0)*3)*(pose==='none'?1:0);
  const post=(p.lean+f.postura*(1-.5*cor))*mira,gira=s*.11*anda*mira,ging=(lado*.028*f.gingado*anda*(1-.4*cor)+peso*.022)*mira;
  p.body.rotation.z=p.roll;p.upper.rotation.set(-post,gira,ging);p.neck.rotation.set(post*.6-f.cabeca*mira,-gira*.7+peso*.1,-ging*.7);
  if(pose==='sit'){p.legL.rotation.x=1.45;p.legR.rotation.x=1.45;}
  else if(o.air){p.legL.rotation.x=0.7;p.legR.rotation.x=-0.35;}
  else{p.legL.rotation.x=g.E.coxa;p.legR.rotation.x=g.D.coxa;}
  // braço contrário à perna; na corrida o cotovelo fecha e o braço puxa mais para trás
  const ba=lerp(.42,.8,cor)*anda*f.braco,ab=.06+f.abertura+cor*.1+(o.air?.9:0);
  let lx=-s*ba+idle*br*0.02-cor*.1,lz=-ab,rx=s*ba-idle*br*0.02-cor*.1,rz=ab;
  const act=o.act||0,ap=o.aimPitch||0,rc=o.recoil||0;
  if(pose==='punch'){const c=Math.sin(Math.min(1,act)*Math.PI);rx=1.55*c+rx*(1-c);rz=0.05;p.upper.rotation.y-=0.35*c;lx=lx*(1-c)+0.6*c;}
  else if(pose==='bat'){if(act>0){const t=1-act;rx=1.3;rz=0;p.upper.rotation.y+=lerp(-1.0,1.1,ss2(t));lx=1.1;lz=0.5;}else{rx=0.25+rx*0.3;rz=0.12;}}
  else if(pose==='pistol'){rx=Math.PI/2-ap-rc*0.5;rz=-0.05;p.upper.rotation.y+=0.2;}
  else if(pose==='smg'){rx=Math.PI/2-ap-rc*0.3;rz=-0.1;lx=Math.PI/2-ap-rc*0.3;lz=0.6;p.upper.rotation.y+=0.3;}
  else if(pose==='throw'){const t=1-act;rx=act>0?lerp(-2.4,1.5,ss2(clamp(t*1.4,0,1))):0.2;rz=0.1;p.upper.rotation.y+=act>0?lerp(-0.5,0.4,t):0;}
  else if(pose==='talk'){const t=T*f.ritmo+(f.fase||0);rx=0.5+Math.sin(t*5.2)*0.35*f.gesto;lx=0.35+Math.sin(t*4.1+1)*0.3*f.gesto;rz=0.15;lz=-0.15;p.neck.rotation.x+=Math.sin(t*6)*0.06;}
  else if(pose==='handsup'){rx=2.9;lx=2.9;rz=0.25;lz=-0.25;}
  else if(pose==='wave'){rx=2.7;rz=0.35+Math.sin(T*9)*0.35;}
  else if(pose==='sit'){rx=0.45;lx=0.45;rz=0.05;lz=-0.05;}
  else if(pose==='sad'){rx=0.05;lx=0.05;rz=0.04;lz=-0.04;p.upper.rotation.x-=0.12;p.neck.rotation.x+=0.45;}
  else if(pose==='assertive'){rx=0.48+Math.sin(T*3)*0.12;lx=0.12;rz=0.26;lz=-0.16;p.upper.rotation.x-=0.08;p.neck.rotation.x-=0.05;}
  else if(pose==='angry'){rx=0.35+Math.sin(T*3)*0.05;lx=0.35;rz=-0.05;lz=0.05;p.upper.rotation.x-=0.14;p.neck.rotation.x-=0.12;}
  // Confronto verbal da demo: mão expressiva na altura da cintura/peito, sem cobrir o rosto.
  else if(pose==='confront'){rx=0.55+Math.sin(T*3.2)*0.11;lx=0.13;rz=0.25;lz=-0.15;p.upper.rotation.x-=0.10;p.neck.rotation.x-=0.04;}
  else if(pose==='cross'){rx=.62;lx=.5;rz=.02;lz=-.02;p.neck.rotation.z=0.08;}   // antebraços deitados no peito (ver cotovelos)
  else if(pose==='pare'){rx=1.62;rz=.05;lx=.12;}   // braço esticado, palma para a frente: mandando parar
  else if(pose==='capo'){rx=1.02;lx=1.02;rz=.16;lz=-.16;p.upper.rotation.x-=.42;p.neck.rotation.x+=.1;}   // mãos no capô do carro
  else if(pose==='point'){rx=1.5;rz=0;lx=0.1;}
  else if(pose==='scared'){rx=1.1;lx=1.1;rz=0.3;lz=-0.3;p.upper.rotation.x+=0.16;p.neck.rotation.y=Math.sin(T*7)*0.25;}
  else if(pose==='watch'){lx=1.15;lz=-0.45;rx=0.5;rz=0.2;p.neck.rotation.x+=0.42;}
  else if(pose==='inspect'){lx=0.65;rx=0.9;rz=0.18;p.neck.rotation.x+=0.4;}
  else if(pose==='doubt'){rx=0.65;rz=0.45;lx=0.25;p.neck.rotation.z=0.13;}
  else if(pose==='relief'){rx=0.12;lx=0.12;p.neck.rotation.x-=0.07;}
  else if(pose==='hug'){rx=1.3;lx=1.3;rz=-0.5;lz=0.5;}
  if(p.acting&&p.acting.gesture==='watch'){lx=1.15;lz=-0.45;rx=0.5;p.neck.rotation.x+=0.42;}
  if(p.acting&&p.acting.gesture==='inspect'){rx=0.9;rz=0.18;p.neck.rotation.x+=0.4;}
  if(o.carry)lx=Math.max(lx,0.25);
  // agachado atrás de cobertura (capangas): quadril desce, tronco inclina, arma continua nivelada
  // e a chegada de um pulo, que dobra as pernas do mesmo jeito
  const cr=pose==='sit'||o.air?0:Math.max(o.crouch||0,p.land*.5);if(cr>0){p.upper.rotation.x-=0.55*cr;p.neck.rotation.x+=0.42*cr;
    p.legL.rotation.x=lerp(p.legL.rotation.x,1.95,cr);p.legR.rotation.x=lerp(p.legR.rotation.x,1.88,cr);
    if(pose==='pistol'||pose==='smg'){rx+=0.55*cr;if(pose==='smg')lx+=0.55*cr;}else{rx=lerp(rx,0.9,cr);lx=lerp(lx,0.7,cr);}}
  p.armL.rotation.set(lx,0,lz);p.armR.rotation.set(rx,0,rz);
  {let el=0,er=0,kl=0,kr=0,ez=0;
    if(pose==='sit'){kl=-1.35;kr=-1.35;el=er=0.3;}
    else if(o.air){kl=-0.7;kr=-0.4;el=er=0.35;}
    else{kl=g.E.joelho;kr=g.D.joelho;const eb=.1+f.cotovelo+.1*anda;el=lerp(eb+Math.max(0,-s)*.3*anda,1.35,cor);er=lerp(eb+Math.max(0,s)*.3*anda,1.35,cor);}
    if(cr>0){kl=lerp(kl,-2.25,cr);kr=lerp(kr,-2.2,cr);}
    if(pose==='talk'){const t=T*f.ritmo+(f.fase||0);el=0.55+Math.sin(t*4.1)*0.15*f.gesto;er=0.6+Math.sin(t*5.2)*0.18*f.gesto;}
    if(pose==='doubt'||pose==='watch'||(p.acting&&p.acting.gesture==='watch')){el=1.1;er=0.75;}
    if(pose==='inspect'||(p.acting&&p.acting.gesture==='inspect')){el=0.6;er=0.8;}
    if(pose==='cross'){el=.75;er=.75;ez=1.25;}
    if(pose==='confront'){el=0.08;er=0.34+Math.sin(T*3.2)*0.08;}
    if(pose==='assertive'){el=0.22;er=0.40;}
    if(pose==='hug'){el=er=0.2;p.armL.rotation.x=1.25;p.armR.rotation.x=1.25;p.armL.rotation.z=-0.1;p.armR.rotation.z=0.1;}
    if(pose==='hug')ez=1;
    if(pose==='pistol'||pose==='smg'||pose==='bat'||pose==='throw'||pose==='handsup'||pose==='pare'||pose==='capo'||pose==='point'||pose==='punch'){el=er=0;}
    p.elbowL.rotation.set(el,0,ez);p.elbowR.rotation.set(er,0,-ez);p.kneeL.rotation.x=kl;p.kneeR.rotation.x=kr;
  }
  // altura do corpo: a sola mais baixa encosta no chão; na corrida há um pequeno voo entre um pé e outro
  p.body.position.y=pose==='sit'||o.air?0:Math.max(alcanceDaPerna(p.legL.rotation.x,p.kneeL.rotation.x)-g.E.folga,alcanceDaPerna(p.legR.rotation.x,p.kneeR.rotation.x)-g.D.folga)-QUADRIL+g.voo;
  if(typeof animateDailyAction==='function')animateDailyAction(p,dt,o);
  suavizarPose(p,pose+(o.air?'|ar':'')+(o.crouch>0?'|abaixado':'')+(o.daily||'')+(p.acting&&p.acting.gesture||''),dt);
  if(typeof atualizarRosto==='function')atualizarRosto(p,dt,o);   // rosto separado do corpo (faces.js)
}

// emoções das falas -> poses (usadas nos diálogos da história)
const EMO_POSE={sad:'sad',guilt:'sad',shame:'sad',cry:'sad',tired:'sad',angry:'angry',confront:'confront',furious:'angry',cross:'cross',distrust:'cross',point:'point',threat:'point',scared:'scared',fear:'scared',hug:'hug',doubt:'doubt',confused:'doubt',concern:'inspect',remorse:'sad',grief:'sad',disappointment:'sad',anxious:'scared',shock:'scared',relief:'relief',determined:'assertive',suspicion:'cross',
  holdback:'sad',pain:'sad',contempt:'cross',smug:'cross',proud:'assertive',grit:'angry',panic:'scared',thinking:'doubt',pleading:'inspect'};
function emoPose(emo,talking){return EMO_POSE[emo]||(talking?'talk':'none');}
