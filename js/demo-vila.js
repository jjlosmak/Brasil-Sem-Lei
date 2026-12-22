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
    $('big').classList.toggle('demoBadge',(id==='D03A'||id==='D03B')&&t===mission.def.name);
    return showBigOriginal(t,c);
  };
  STEP.demoEnd={start(m){
    if(mission!==m||m.kind!=='story')return;
    mission=null;m.def.cleanup?.(m,true);missionCD=4;destBeacon.visible=false;arrow.visible=false;
    ST.demoFinished=true;story=STORY.length;
    const saved=saveGame(true);demoFinishScreen();
    if(!saved)showMsg('Não foi possível salvar o término da demo.');
  },update(){return false;}};
}
