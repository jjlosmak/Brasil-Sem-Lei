'use strict';
// ===================== CINEMATECA: ASSISTIR AS CENAS DA HISTÓRIA =====================
// Pedido do fundador (01/12/2026): uma opção no menu para ver as cutscenes sem jogar missão por missão.
// · Menu de pausa → "🎬 Cenas da história" → lista por capítulo.
// · A prévia roda só a parte encenada da missão (cutscene, chegada, diálogos com escolhas); deslocamentos e
//   viagens viram teletransporte e a parte jogável (perseguição, briga, entrega...) é pulada.
// · No fim (ou em "Encerrar prévia"), tudo volta como estava: lugar, história, dinheiro, escolhas e procurado.
//   Nada é salvo durante a prévia.
const CINE={snap:null,box:null};
const CINE_KEEP={env:1,arrivalBus:1,arriveFriend:1,cut:1,scene:1,drop_actor:1,phone:1};
STEP.cenaTp={start(m,s){const p=P(s.at?s:s.pos||s);if(!p)return;if(p.map==='int'){return;}if(indoor)leaveInteriorNow();if(p.map!==curMap)setMap(p.map);
    player.pos.set(p.x,groundY(p.x,p.z),p.z);player.vel.set(0,0,0);camInit=false;},update(){return true;}};
STEP.cenaMap={start(m,s){if(indoor)leaveInteriorNow();if(curMap!==s.map){setMap(s.map);const a=MAPS[s.map].arriveFoot||MAPS[s.map].respawn;if(a){player.pos.set(a.x,groundY(a.x,a.z),a.z);}camInit=false;}},update(){return true;}};
STEP.cenaInt={start(m,s){if(indoor===s.id){m.data.inside=true;return;}const d=DOORS.find(o=>o.id===s.id);if(!d)return;if(curMap!==d.map)setMap(d.map);player.pos.set(d.x,groundY(d.x,d.z),d.z);enterInterior(s.id,d.x,d.z,d.face||0);},
  update(m,s){return indoor===s.id;}};
function cineSteps(src){const out=[];for(const s of src.steps){
    if(CINE_KEEP[s.t])out.push(s);
    else if(s.t==='goto')out.push(Object.assign({},s,{t:'cenaTp'}));
    else if(s.t==='travel')out.push({t:'cenaMap',map:s.map});
    else if(s.t==='interior')out.push({t:'cenaInt',id:s.id});}
  return out;}
function cineHasScenes(src){return src.steps.some(s=>s.t==='scene'||s.t==='cut'||s.t==='arrivalBus');}
function cinePlay(i){if(demoMode)return;const def0=STORY[i];if(!def0||!def0.src)return;if(mission){showMsg('Termine ou saia da missão atual antes de assistir.');return;}
  CINE.snap={story,ST:JSON.stringify(ST),money,wanted,heat,map:curMap,pos:player.pos.clone(),face:player.group.rotation.y,indoor,tod,ret:indoor?Object.assign({},indoorReturn):null};
  if(player.car)exitCar();if(indoor)leaveInteriorNow();wanted=0;heat=0;
  const src=def0.src,at=loc(src.at);if(at){if(at.map!==curMap)setMap(at.map);player.pos.set(at.x,groundY(at.x,at.z),at.z+1.5);}
  const def=storyDef(Object.assign({},src,{steps:cineSteps(src),reward:0,keep:[],keepCars:false,outro:null}));def.name='🎬 '+def.name;
  missionCD=0;startMission(def,'preview');}
function cineRestore(){const s=CINE.snap;CINE.snap=null;if(!s)return;if(dlg)closeDialog(null);if(cut){cut.onEnd=null;endCutscene();}
  if(player.car)exitCar();if(indoor)leaveInteriorNow();player.storyMotion=false;
  story=s.story;try{ST=JSON.parse(s.ST);}catch(e){}money=s.money;wanted=s.wanted;heat=s.heat;tod=s.tod;
  if(curMap!==s.map)setMap(s.map);if(s.indoor&&INTERIORS[s.indoor]){indoor=s.indoor;indoorReturn=s.ret;INTERIORS[s.indoor].g.visible=true;}
  player.pos.copy(s.pos);player.group.rotation.y=s.face;player.vel.set(0,0,0);camInit=false;showMsg('🎬 Fim da prévia');}
// a prévia não paga, não salva e não avança a história
{const em0=endMission;endMission=function(ok){if(mission&&mission.kind==='preview'){const m=mission;mission=null;if(m.def.cleanup)m.def.cleanup(m,false);missionCD=1.5;
      if(typeof destBeacon!=='undefined')destBeacon.visible=false;if(typeof arrow!=='undefined')arrow.visible=false;cineRestore();return;}
    return em0.apply(this,arguments);};}
{const sg0=saveGame;saveGame=function(){if(mission&&mission.kind==='preview')return false;return sg0.apply(this,arguments);};}
// ---------- tela da cinemateca ----------
function cineBuild(){if(CINE.box)return;const css=document.createElement('style');css.textContent=`
  #cinemateca{position:fixed;inset:0;z-index:61;background:rgba(6,8,14,.92);display:none;flex-direction:column;align-items:center;font-family:'Segoe UI',Arial,sans-serif;color:#eee}
  #cinemateca.on{display:flex}#cinemateca h2{margin:22px 0 4px;color:#ffd000;font:900 26px 'Segoe UI'}#cinemateca .sub{color:#8a96a3;font-size:13px;margin-bottom:12px}
  #cinemateca .ls{overflow:auto;width:min(720px,94vw);flex:1;padding:4px 10px 18px}#cinemateca .cap{color:#ffb347;font:800 13px Arial;text-transform:uppercase;margin:14px 4px 6px;letter-spacing:.6px}
  #cinemateca button.it{display:flex;width:100%;text-align:left;gap:10px;align-items:center;background:#161a22;border:1px solid #2a2f38;color:#eee;padding:9px 12px;margin:4px 0;border-radius:7px;font:600 14px 'Segoe UI';cursor:pointer}
  #cinemateca button.it:hover{background:#232935;border-color:#ffd000}#cinemateca button.it small{margin-left:auto;color:#7d8a96;font-weight:400}
  #cinemateca .bar{display:flex;gap:10px;margin:10px 0 18px}#cinemateca .bar button{font:800 15px 'Segoe UI';background:#3a7bd5;color:#fff;border:3px solid #000;padding:7px 16px;cursor:pointer}`;
  document.head.appendChild(css);const box=document.createElement('div');box.id='cinemateca';
  box.innerHTML='<h2>🎬 Cenas da história</h2><div class="sub">Assista às cutscenes e diálogos sem jogar a missão. Nada é salvo e tudo volta como estava no fim.</div><div class="ls"></div><div class="bar"><button id="cineClose">Voltar</button></div>';
  document.body.appendChild(box);CINE.box=box;box.addEventListener('click',e=>e.stopPropagation());box.querySelector('#cineClose').onclick=e=>{e.stopPropagation();cineHide();};}
function cineShow(){if(demoMode){showMsg('Cenas completas disponíveis na campanha.');return;}cineBuild();const ls=CINE.box.querySelector('.ls');ls.innerHTML='';let ch=-1;
  STORY.forEach((d,i)=>{const src=d.src;if(!src||!cineHasScenes(src))return;if(src.ch!==ch){ch=src.ch;const h=document.createElement('div');h.className='cap';h.textContent='Capítulo '+ch;ls.appendChild(h);}
    const b=document.createElement('button');b.className='it';const n=src.steps.filter(s=>s.t==='scene').length+src.steps.filter(s=>s.t==='cut'||s.t==='arrivalBus').length;
    b.innerHTML='<span>'+d.name+'</span><small>'+n+(n===1?' cena':' cenas')+'</small>';b.onclick=e=>{e.stopPropagation();cineHide();$('pause').style.display='none';paused=false;if(typeof requestLock==='function')requestLock();cinePlay(i);};ls.appendChild(b);});
  CINE.box.classList.add('on');}
function cineHide(){if(CINE.box)CINE.box.classList.remove('on');}
addEventListener('DOMContentLoaded',()=>{const pz=$('abaJogo');if(!pz)return;
  const b=document.createElement('button');b.id='btnCenas';b.textContent='🎬 Cenas da história';b.addEventListener('click',e=>{e.stopPropagation();cineShow();});pz.appendChild(b);
  const s=document.createElement('button');s.id='btnCenaStop';s.textContent='⏹ Encerrar prévia';s.style.display='none';s.addEventListener('click',e=>{e.stopPropagation();if(mission&&mission.kind==='preview')endMission(false);s.style.display='none';});pz.appendChild(s);
  setInterval(()=>{s.style.display=mission&&mission.kind==='preview'?'inline-block':'none';b.style.display=mission?'none':'inline-block';},300);});
