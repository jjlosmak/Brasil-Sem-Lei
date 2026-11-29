'use strict';
// ===================== ABERTURA DO JOGO =====================
// NOVO JOGO começa direto na cutscene do ônibus (sem passar pelo jogo antes).
// Durante a abertura, ESPAÇO pula tudo de uma vez até o Lucas esperar o Rafael na saída (Enter/E/clique avançam as falas).
// Os planos da abertura seguem sozinhos. O Fusca do Rafael chega de fora da cena: desce a rua, dobra a esquina e encosta.
const OPEN={hint:null};
function openingMission(){const m=mission;return m&&m.def&&m.def.src&&m.def.src.n===1?m:null;}
function openingGoIdx(d){return d.steps.findIndex(s=>s.t==='goto');}
function inOpening(){const m=openingMission();if(!m)return false;const gi=openingGoIdx(m.def.src);return gi>0&&m.data.i<gi;}
function skipOpening(){const m=openingMission();if(!m)return;const d=m.def.src,gi=openingGoIdx(d);
  if(cut){cut.onEnd=null;endCutscene();}if(dlg)closeDialog(null);
  player.storyMotion=false;if(m.data.bus){removeVehicle(m.data.bus);m.data.bus=null;}
  tod=17.67;if(typeof ST!=='undefined')ST.chapter=1;const p=P({at:'rodov'});player.pos.set(p.x,groundY(p.x,p.z),p.z);player.vel.set(0,0,0);player.group.rotation.set(0,Math.PI,0);camYaw=Math.PI;camInit=false;
  m.data.i=gi-1;nextStep(m,d);showMsg('⏭ Abertura pulada');if(typeof requestLock==='function')requestLock();}
function openingHint(){if(!OPEN.hint){const h=document.createElement('div');h.id='openHint';h.style.cssText='position:fixed;right:18px;bottom:18px;z-index:40;color:#fff;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.35);border-radius:6px;padding:6px 10px;font:600 13px Arial;pointer-events:none;display:none';h.textContent='Espaço — pular abertura';document.body.appendChild(h);OPEN.hint=h;}
  const on=inOpening()&&(uiMode==='cutscene'||uiMode==='dialog');OPEN.hint.style.display=on?'block':'none';if(on&&$('skip'))$('skip').style.display='none';}
// ---------- o Fusca do Rafael dobrando a esquina ----------
function friendPath(p){// porto: desce a rua x=-140 (faixa de quem sobe em z), dobra à esquerda na rua z=84 e encosta na calçada da rodoviária
  const pts=[[-142.2,38],[-142.2,72],[-141.2,79.5],[-137.5,84.8],[-130,86.4],[-120,87.6],[-112,89.6],[p.x+5.5,90.0]].map(([x,z])=>new THREE.Vector3(x,0,z));
  const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal',0.5);return{curve,len:curve.getLength()};}
function placeOnPath(v,P,u){const pt=P.curve.getPointAt(u),tg=P.curve.getTangentAt(u);v.pos.x=pt.x;v.pos.z=pt.z;const h=Math.atan2(-tg.x,-tg.z);
  v.steer=clamp(wrapAng(h-v.heading)*8,-1,1);v.heading=h;v.mesh.rotation.y=h;}
addEventListener('DOMContentLoaded',()=>{
  // NOVO JOGO: já começa a missão 1 (a cutscene) sem esperar
  const sg=startGame;startGame=function(cont){const was=started;const r=sg.apply(this,arguments);if(!was&&!cont&&story===0&&!mission&&STORY[0]){storyAutoT=0;startMission(STORY[0],'story');}return r;};
  // título do capítulo da abertura não segura o jogo na tela
  const ch=STEP.chapter.update;STEP.chapter.update=function(m,s,dt){if(openingMission()&&m===mission)return true;return ch.apply(this,arguments);};
  // planos da abertura seguem sozinhos; planos marcados com auto também
  const uc=updateCutscene;updateCutscene=function(dt){const r=uc.apply(this,arguments);if(cut&&cut.ready){const s=cut.shots[cut.i];if(s.auto||inOpening()){cut.holdT=(cut.holdT||0)+dt;if(cut.holdT>0.6){cut.holdT=0;nextShot();}}}return r;};
  // chegada do Rafael
  STEP.arriveFriend={start(m,s){const p=P(s);m.data.arrivalT=0;const FP=friendPath(p);m.data.fpath=FP;m.data.fdur=Math.max(6,FP.len/10.5);
      for(const v of vehicles.slice()){if(v.police||v.busLine||v===player.car||!v.driver||v.mode!=='civ')continue;for(let u=0;u<=1;u+=0.1){const q=FP.curve.getPointAt(u);if(Math.hypot(q.x-v.pos.x,q.z-v.pos.z)<9){removeVehicle(v);break;}}}
      const v=m.data.cars.rafa=spawnVehicle({x:FP.curve.points[0].x,z:FP.curve.points[0].z,heading:Math.PI,mode:'parked',type:'fusca',color:0x8a6a3a});v.mode='scripted';v.driver=true;placeOnPath(v,FP,0);
      const cam=[p.x+6.2,2.7,p.z+2.2];for(const q of peds.slice())if(q.role==='civ'&&!q.storyMotion&&Math.hypot(q.pos.x-player.pos.x,q.pos.z-player.pos.z)<7)removePed(q);// ninguém parado na frente da chegada
      playCutscene([{dur:m.data.fdur,auto:true,from:cam,look:[p.x-20,1.2,p.z-8],text:'Um Fusca velho aparece na esquina, buzinando.',onUpdate(dt,k){
        m.data.arrivalT=Math.min(m.data.fdur,m.data.arrivalT+dt);const t=m.data.arrivalT/m.data.fdur,u=1-(1-t)*(1-t);
        const prev=v.pos.clone();placeOnPath(v,FP,Math.min(1,u));v.speed=prev.distanceTo(v.pos)/Math.max(dt,1e-3);if(t>=1)v.speed=0;
        camera.position.set(cam[0],cam[1],cam[2]);olharCidade(lookGoal.set(lerp(v.pos.x,player.pos.x,0.25),1.2,lerp(v.pos.z,player.pos.z,0.25)));
        if(!m.data.honk&&t>0.45){m.data.honk=true;beep(420,0.18,'square',0.07);setTimeout(()=>beep(380,0.22,'square',0.07),220);}}}],
        ()=>{v.speed=0;v.steer=0;v.mode='parked';v.driver=false;m.data.arrived=true;});},
    update(m,s,dt){m.obj='Espere Rafael chegar';return !!m.data.arrived;}};
  // ESPAÇO na abertura = pular (antes dos outros atalhos)
  addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||!inOpening())return;if(uiMode!=='cutscene'&&uiMode!=='dialog')return;e.preventDefault();e.stopImmediatePropagation();keys.Space=false;skipOpening();},true);
  setInterval(openingHint,150);
});
