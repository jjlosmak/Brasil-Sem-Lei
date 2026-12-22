'use strict';
// Final exclusivo: resolve o gancho, sem declarar a missão M04 concluída.
function demoFinishScreen(){
  if(!demoMode)return;
  let box=document.getElementById('demoFinish');
  if(!box){
    box=document.createElement('div');box.id='demoFinish';box.setAttribute('role','dialog');box.setAttribute('aria-label','Fim da demo');
    box.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(14,18,24,.97);color:#fff;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;padding:28px;font:18px Arial';
    box.innerHTML='<h1 style="color:#ffd000">FIM DA DEMO</h1><p>A proposta do Rafa fica no ar. O próximo passo é seu, na campanha completa.</p><p>Obrigado por conhecer Vila Aurora.</p><button id="demoExplore">Explorar Vila Aurora</button><button id="demoBack">Voltar à campanha</button>';
    document.body.appendChild(box);box.querySelector('#demoExplore').onclick=()=>{box.style.display='none';uiMode=null;requestLock();};
    box.querySelector('#demoBack').onclick=()=>navigateDemo(false);
  }
  box.style.display='flex';uiMode='demo-finished';if(typeof exitLock==='function')exitLock();
}
if(demoMode){
  // O nome da missão de diálogo não ocupa o centro da câmera; outras
  // mensagens (e a campanha inteira) mantêm exatamente o HUD original.
  const showBigOriginal=showBig;
  showBig=function(t,c){
    const id=mission?.def.src?.n;
    $('big').classList.toggle('demoBadge',(id==='D03A'||id==='D03B'||id===3)&&t===mission.def.name);
    return showBigOriginal(t,c);
  };
  // Piloto de moradores da demo: um rig por identidade, independente da missão.
  // Reconstrói a identidade declarativa ao continuar um checkpoint; não grava
  // malhas no save nem cria uma segunda instância para os diálogos.
  const demoResidents={
    tia:{site:'demoTia',done:3},
    vizinhoDemo:{site:'demoEsquina',done:4}
  };
  function demoResident(id){
    const spec=demoResidents[id],site=loc(spec.site),identityId='demo-resident:'+id;
    let p=peds.find(q=>q.npcIdentity?.id===identityId);
    if(!p){
      const c=CAST[id],x=site.x+1.15,z=site.z,face=-Math.PI/2;
      p=spawnPed(x,z,{role:'npc',home:{x,z,face},identity:{id:identityId,look:{...c.look}}});
      p.npcId=id;p.name=c.name;
    }
    return p;
  }
  const actorOriginal=actor;
  actor=function(m,id,pos){
    if(!demoResidents[id])return actorOriginal(m,id,pos);
    const a=demoResident(id),p=P(pos);
    // Antes da primeira missão a rotina fica ancorada no palco. Reutiliza
    // exatamente o morador, sem gerar rosto aleatório nem removê-lo.
    a.home={x:p.x,z:p.z,face:p.face};a.down=0;a.getup=0;a.group.rotation.x=0;
    m.data.actors[id]=a;
    return a;
  };
  for(const d of STORY.filter(d=>['D03A','D03B'].includes(d.src?.n))){
    const cleanup=d.cleanup;
    d.cleanup=function(m,ok){
      for(const id of Object.keys(demoResidents))delete m.data.actors[id];
      return cleanup.call(this,m,ok);
    };
  }
  const updateStoryOriginal=updateStory;
  updateStory=function(dt){
    if(started&&curMap==='vila'&&!indoor&&story>=2){
      for(const [id,spec] of Object.entries(demoResidents)){
        const p=demoResident(id);
        if(story<spec.done||mission?.data?.actors?.[id]===p||(dlg&&dlgEnts().includes(p)))continue;
        const site=loc(spec.site),x=site.x+1.15,z=site.z;
        // Após a conversa, deslocamento curto pela mesma calçada ao longo
        // do dia, sem cruzar rua, atravessar colisor ou desaparecer em visão.
        const offset=p.demoRoutineOffset??(p.demoRoutineOffset=[.9,-.9].find(d=>[0,.25,.5,.75,1].every(t=>{
          const xx=x+d*t;return !trafficRoad(xx,z)&&!colliders.some(b=>circleAABB(xx,z,.45,b));
        }))||0);
        const dx=tod>=12&&tod<18?offset:0;
        p.home={x:x+dx,z,face:dx?0:-Math.PI/2};
      }
    }
    return updateStoryOriginal(dt);
  };
  STEP.demoEnd={start(m){
    if(mission!==m||m.kind!=='story')return;
    mission=null;m.def.cleanup?.(m,true);missionCD=4;destBeacon.visible=false;arrow.visible=false;
    ST.demoFinished=true;story=STORY.length;
    const saved=saveGame(true);demoFinishScreen();
    if(!saved)showMsg('Não foi possível salvar o término da demo.');
  },update(){return false;}};
}
