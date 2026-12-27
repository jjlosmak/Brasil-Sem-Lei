'use strict';
// ===================== VOZES DAS FALAS =====================
// Cada fala pode ter uma gravação: `voz:'m01/lucas_1'` no objeto de atuação da fala (4º item), em `voz:` nos planos de cutscene
// ou como 3º item das falas dentro do carro (`talk`). Os arquivos ficam em assets/audio/vozes/<id>.mp3 e as durações em
// js/vozes_manifest.js (gerado por tools/cortar_vozes.py).
//  · a voz toca quando a legenda da fala aparece e para quando o jogador avança para outra fala;
//  · a legenda aparece no ritmo da voz (a fala longa que vira várias legendas continua tocando sem reiniciar);
//  · um clique/espaço no meio da fala completa o texto, e o próximo avança (a voz é cortada);
//  · a voz pausa junto com o jogo; fala sem gravação continua só com legenda, sem erro.
// Usa <audio> comum (funciona abrindo o index.html direto do disco). Botão "Vozes" no menu de pausa liga e desliga.
const VOZ={base:'assets/audio/vozes/',on:true,vol:1,cur:null};
try{if(localStorage.getItem('bsl_vozes')==='0')VOZ.on=false;}catch(e){}
function vozDur(id){return (typeof VOZ_DUR!=='undefined'&&VOZ_DUR[id])||0;}
function vozStop(owner){const c=VOZ.cur;if(!c||(owner&&c.owner!==owner))return;VOZ.cur=null;try{c.audio.pause();c.audio.removeAttribute('src');c.audio.load();}catch(e){}}
function vozPlay(id,owner,ctx){if(!VOZ.on||!id)return null;vozStop();
  const a=new Audio(VOZ.base+id+'.mp3');a.volume=VOZ.vol;a.preload='auto';
  const c=VOZ.cur={id,owner:owner||'fala',audio:a,dur:vozDur(id),ctx:ctx||null,t0:performance.now(),ended:false,failed:false,held:false};
  a.addEventListener('ended',()=>{c.ended=true;});a.addEventListener('error',()=>{c.failed=true;});
  try{const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{c.failed=true;});}catch(e){c.failed=true;}
  return c;}
function vozGrupo(pg){let i0=dlg.i,i1=dlg.i;while(i0>0&&dlg.pages[i0-1].acting===pg.acting)i0--;while(i1<dlg.pages.length-1&&dlg.pages[i1+1].acting===pg.acting)i1++;
  let tot=0,off=0;for(let k=i0;k<=i1;k++){const L=dlg.pages[k].text.length;if(k<dlg.i)off+=L;tot+=L;}return{tot,off};}
function vozDialogTick(){const pg=dlg.pages[dlg.i],id=pg&&pg.acting&&pg.acting.voz,c=VOZ.cur;
  if(id){if(!(c&&c.id===id&&c.ctx===dlg))vozPlay(id,'dialog',dlg);}
  else if(c&&c.owner==='dialog')vozStop('dialog');}
// a legenda não passa do ponto em que a voz está (o texto termina um pouco antes do fim da voz)
function vozDialogClamp(){const c=VOZ.cur;if(!c||c.owner!=='dialog'||c.ctx!==dlg||c.failed||!c.dur)return;
  const pg=dlg.pages[dlg.i];if(!pg||!pg.acting||pg.acting.voz!==c.id||dlg.voxFull===dlg.i)return;
  const a=c.audio,started=a.currentTime>0.02||c.ended;
  if(!started){if(performance.now()-c.t0>1800){c.failed=true;return;}dlg.shown=0;return;}
  const f=c.ended?1:Math.min(1,a.currentTime/(c.dur*0.94)),g=vozGrupo(pg),alvo=f*g.tot-g.off;
  dlg.shown=Math.min(dlg.shown,Math.max(0,Math.min(pg.text.length,alvo)));}
function vozPausa(){const c=VOZ.cur;if(!c||c.failed)return;const a=c.audio;
  if(paused&&!a.paused&&!c.ended){a.pause();c.held=true;}else if(!paused&&c.held){c.held=false;try{a.play().catch(()=>{});}catch(e){}}}
{const ud0=updateDialog;updateDialog=function(dt){if(dlg)vozDialogTick();const r=ud0.apply(this,arguments);if(dlg)vozDialogClamp();vozPausa();return r;};}
{const da0=dialogAdvance;dialogAdvance=function(){if(dlg){const pg=dlg.pages[dlg.i];if(VOZ.cur&&pg&&pg.acting&&pg.acting.voz===VOZ.cur.id&&dlg.shown<pg.text.length)dlg.voxFull=dlg.i;}return da0.apply(this,arguments);};}
{const cd0=closeDialog;closeDialog=function(){vozStop('dialog');return cd0.apply(this,arguments);};}
// planos de cutscene com voz: o plano só libera "continuar" depois que a fala termina
{const ns0=nextShot;nextShot=function(){const r=ns0.apply(this,arguments);const s=cut&&cut.shots[cut.i];
    if(s&&s.voz){if(vozPlay(s.voz,'cut',cut)){const d=vozDur(s.voz);if(d)s.dur=Math.max(s.dur,d+0.5);}}else vozStop('cut');return r;};}
{const ec0=endCutscene;endCutscene=function(){vozStop('cut');return ec0.apply(this,arguments);};}
addEventListener('DOMContentLoaded',()=>{const pz=$('abaJogo');if(!pz)return;
  const b=document.createElement('button');b.id='btnVozes';const txt=()=>{b.textContent=VOZ.on?'🔊 Vozes: ligadas':'🔇 Vozes: desligadas';};txt();
  b.addEventListener('click',e=>{e.stopPropagation();VOZ.on=!VOZ.on;if(!VOZ.on)vozStop();try{localStorage.setItem('bsl_vozes',VOZ.on?'1':'0');}catch(err){}txt();});pz.appendChild(b);});
