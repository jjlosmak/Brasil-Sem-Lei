'use strict';
// =====================================================================================
//  ANIMAÇÃO FACIAL PROCEDURAL — sobrancelhas (esq./dir.), pálpebras, pupilas com direção
//  do olhar, boca com cantos independentes (sorriso irônico assimétrico), maxilar que
//  abre com a fala, piscadas naturais, inclinação da cabeça e reação de quem escuta.
//  Só personagens com nome (e o Lucas) recebem rosto animado, para não pesar no desempenho.
// =====================================================================================
// [sobrancelha esq., sobr. dir., ângulo interno (+ triste / - bravo), pálpebra, canto esq., canto dir., boca aberta, cabeça (x), olhar (y)]
const EXPR={
  calm:[0,0,0,0.12,0.05,0.05,0,0,0], happy:[0.2,0.2,0,0.18,1,1,0.12,-0.04,0], amused:[0.3,-0.1,0,0.22,0.95,0.1,0,0.05,0],
  sad:[0.1,0.1,0.85,0.38,-0.8,-0.8,0,0.12,-0.6], cry:[0.15,0.15,1,0.5,-1,-1,0.15,0.18,-0.8],
  angry:[-0.55,-0.55,-0.95,0.28,-0.5,-0.5,0.05,-0.05,0], furious:[-0.7,-0.7,-1,0.2,-0.7,-0.7,0.25,-0.08,0],
  confront:[-0.36,-0.52,-0.75,0.32,-0.35,-0.42,0.04,-0.03,0],
  scared:[0.75,0.75,0.45,0,-0.35,-0.35,0.3,-0.06,0.2], distrust:[0.4,-0.35,-0.2,0.38,-0.2,0.15,0,0.04,0],
  shame:[0,0,0.55,0.45,-0.4,-0.4,0,0.25,-1], tired:[0,0,0.3,0.55,-0.2,-0.2,0,0.1,-0.3],
  threat:[-0.35,-0.35,-0.6,0.25,0.25,-0.3,0,-0.06,0], hug:[0.2,0.2,0.4,0.4,0.6,0.6,0,0.1,-0.3],
};
Object.assign(EXPR,{
  doubt:[0.6,-0.2,0.1,0.25,-0.15,0.15,0.03,0.04,0],
  confused:[0.5,0.15,0.35,0.15,-0.2,-0.1,0.12,0.06,0.1],
  surprise:[0.85,0.85,0,0,0,0,0.65,-0.08,0],
  joy:[0.35,0.35,0,0.28,1,1,0.35,-0.05,0],
  relief:[0.1,0.1,0.35,0.45,0.65,0.65,0.03,0.09,-0.2],
  nostalgic:[0.2,0.2,0.5,0.32,0.35,0.35,0,0.07,-0.4],
  concern:[0.25,0.25,0.7,0.18,-0.35,-0.35,0.04,0.03,-0.1],
  anxious:[0.4,0.2,0.5,0.12,-0.4,-0.25,0.15,0.09,-0.4],
  disappointment:[-0.05,-0.05,0.55,0.4,-0.6,-0.45,0,0.13,-0.3],
  remorse:[0.15,0.15,0.75,0.52,-0.65,-0.65,0.02,0.2,-0.8],
  affection:[0.25,0.25,0.3,0.25,0.8,0.8,0,0.06,0],
  determined:[-0.3,-0.3,-0.3,0.18,0,0,0,-0.04,0],
  attentive:[0.18,0.18,0.12,0.13,0.04,0.04,0,0.01,0],
  embarrassment:[0.1,0.45,0.3,0.4,0.35,-0.15,0,0.17,-0.7],
  shock:[0.7,0.7,0.65,0,-0.45,-0.45,0.5,-0.07,0],
  grief:[0.18,0.18,0.95,0.65,-0.95,-0.95,0.04,0.24,-0.9],
  hope:[0.4,0.4,0.25,0.15,0.45,0.45,0.06,-0.04,0],
  suspicion:[0.2,-0.5,-0.4,0.45,-0.15,-0.3,0,0.02,0],
  gratitude:[0.3,0.3,0.5,0.28,0.7,0.7,0,0.08,-0.1]
});
EXPR.fear=EXPR.scared;EXPR.cross=EXPR.distrust;EXPR.guilt=EXPR.shame;EXPR.point=EXPR.threat;EXPR.none=EXPR.calm;
const F_EYE=M(0xf4f1ea),F_PUP=M(0x1e140c),F_MOUTH=M(0x5a2420),F_TEETH=M(0xf0ece4);
function ensureFace(p){if(!p||!p.head||(p.faceRig&&p.faceRig.head===p.head))return;const L=p.look||{},hm=M(L.hairStyle==='careca'?0x2a1e14:(L.hair||0x2a1e14)),sk=M(L.skin||0xd9a77c);
  const h=p.head,Z=-0.263,mk=(w,hh,d,m,x,y,z,par)=>{const me=new THREE.Mesh(G(w,hh,d),m);me.position.set(x,y,z);(par||h).add(me);return me;};
  // Remove the painted eyes/mouth underneath the animated geometry (including shop previews).
  if(Array.isArray(h.material)){h.material=h.material.slice();h.material[5]=new THREE.MeshLambertMaterial({map:faceTex(Object.assign({},L,{animatedFace:true}),'front')});}
  const R={head:h,cur:EXPR.calm.slice(),blinkT:1+Math.random()*3,blink:0,gx:0,gy:0,gT:0,nod:0};
  R.eyes=[-1,1].map(s=>{mk(0.13,0.07,0.01,F_EYE,s*0.125,-0.03,Z);const pup=mk(0.055,0.06,0.012,F_PUP,s*0.125,-0.03,Z-0.004);
    const lid=new THREE.Group();lid.position.set(s*0.125,0.006,Z-0.008);h.add(lid);mk(0.14,0.075,0.012,sk,0,-0.0375,0,lid);lid.scale.y=0.01;
    const brow=mk(0.15,0.03,0.014,hm,s*0.125,0.04,Z-0.01);return{s,pup,lid,brow};});
  const mouth=new THREE.Group();mouth.position.set(0,-0.155,Z-0.006);h.add(mouth);
  R.mc=mk(0.1,0.028,0.012,F_MOUTH,0,0,0,mouth);R.teeth=mk(0.08,0.012,0.013,F_TEETH,0,0.008,-0.001,mouth);
  R.cl=mk(0.035,0.024,0.012,F_MOUTH,-0.06,0,0,mouth);R.cr=mk(0.035,0.024,0.012,F_MOUTH,0.06,0,0,mouth);
  p.faceRig=R;}
function updateFace(p,dt){const R=p.faceRig;if(!R)return;const tgt=EXPR[p.emo]||EXPR.calm,k=Math.min(1,dt*5);
  for(let i=0;i<9;i++)R.cur[i]+=(tgt[i]-R.cur[i])*k;const c=R.cur;
  // piscar
  R.blinkT-=dt;if(R.blinkT<=0){R.blink=0.14;R.blinkT=2+Math.random()*4;}if(R.blink>0)R.blink-=dt;
  const closed=R.blink>0?1:Math.min(0.95,c[3]);
  // olhar: pequenas sacadas + olhar para baixo na vergonha/tristeza
  R.gT-=dt;if(R.gT<=0){R.gT=0.8+Math.random()*1.8;R.gx=(Math.random()-0.5)*(p.talking?0.6:1);R.gy=(Math.random()-0.5)*0.4;}
  const gx=R.gx*0.022,gy=(R.gy*0.3+c[8])*0.016;
  R.eyes.forEach(e=>{e.pup.position.x=e.s*0.125+gx;e.pup.position.y=-0.03+gy;e.lid.scale.y=Math.max(0.01,closed);
    const raise=e.s<0?c[0]:c[1];e.brow.position.y=0.042+raise*0.022;e.brow.rotation.z=-e.s*c[2]*0.32;});
  // boca: maxilar procedural enquanto fala (sílabas), cantos sobem/descem separadamente
  let open=c[6];if(p.talking){const syl=Math.abs(Math.sin(T*15+p.phase))*(0.55+0.45*Math.sin(T*3.7+p.phase*2));open+=syl*0.9;}
  R.mc.scale.y=1+open*2.4;R.teeth.visible=open>0.35||c[4]+c[5]>1.4;
  R.cl.position.y=c[4]*0.02;R.cr.position.y=c[5]*0.02;R.cl.rotation.z=-c[4]*0.4;R.cr.rotation.z=c[5]*0.4;R.mc.scale.x=1+Math.max(0,(c[4]+c[5])*0.12);
  // cabeça: inclinação emocional + aceno ocasional de quem escuta
  if(!p.talking&&dlg&&p.faceOverride!=null){R.nod-=dt;if(R.nod<-2.5-Math.random()*3)R.nod=0.5;}
  const nod=R.nod>0?Math.sin((0.5-R.nod)*Math.PI*4)*0.08:0;p.neck.rotation.x+=c[7]+nod;
  // respiração discreta
  p.upper.scale.y=1+Math.sin(T*1.6+p.phase)*0.008;}
function curPlayer(){try{return player;}catch(e){return null;}}
const _animPerson=animPerson;
animPerson=function(p,dt,o){_animPerson(p,dt,o);
  if(p.faceRig&&p.faceRig.head!==p.head)p.faceRig=null;
  if(p.npcId==='ze')atuarTioZe(p,dt,o);
  else if(p===curPlayer()||p===stage.person)vestirLucas(p,o);
  if(!p.faceRig&&(p===curPlayer()||p.npcId))ensureFace(p);
  if(p.faceRig&&p.group.visible)updateFace(p,dt);};
