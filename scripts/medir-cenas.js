'use strict';
// Mede a travada nas cutscenes: passa as cenas da história sozinho (pela Cinemateca) e anota os piores quadros.
// Roda dentro da página do jogo, com a campanha aberta e sem missão em andamento: await medirCenas({cenas:[0,2,3]})
// Use a sincronização normal do monitor, janela visível e nada pesado aberto junto. Serve também na main.
async function medirCenas({cenas=[0,2,3],nivel=null}={}){
  if(nivel&&typeof escolherNivel==='function')escolherNivel(nivel);
  const agora=()=>performance.now(),resultado=[],buscaOriginal=cineCandidates;let busca=0;
  cineCandidates=function(...a){const t=agora(),r=buscaOriginal.apply(this,a);busca+=agora()-t;return r;};
  try{for(const i of cenas){
    const quadros=[];let antes=0,programas=renderer.info.programs.length,passo='',desde=agora();
    cinePlay(i);const limite=agora()+90000;
    await new Promise(fim=>{const olhar=t=>{
      if(antes){const p=renderer.info.programs.length;quadros.push({ms:t-antes,busca,programas:p-programas,onde:passo||'entrada'});programas=p;}
      antes=t;busca=0;
      const novo=cut?'corte '+cut.i:dlg?'fala '+dlg.i:'livre';if(novo!==passo){passo=novo;desde=agora();}
      if(agora()-desde>700){desde=agora();
        if(cut)advanceCutscene();
        else if(dlg){const ultima=dlg.i>=dlg.pages.length-1&&dlg.choices&&dlg.choices.length;if(ultima)closeDialog(dlg.choices[0].fn);else dialogAdvance();}}
      if(mission&&mission.kind==='preview'&&agora()<limite)requestAnimationFrame(olhar);else fim();
    };requestAnimationFrame(olhar);});
    const terminou=!mission;if(mission)endMission(false);
    const ms=quadros.map(q=>q.ms).sort((a,b)=>a-b),mediana=ms[ms.length>>1];
    resultado.push({cena:STORY[i].name,terminou,quadros:ms.length,mediana:+mediana.toFixed(1),acima50:ms.filter(v=>v>50).length,acima100:ms.filter(v=>v>100).length,
      piores:quadros.sort((a,b)=>b.ms-a.ms).slice(0,6).map(q=>({ms:+q.ms.toFixed(1),busca:+q.busca.toFixed(1),programas:q.programas,onde:q.onde}))});
    await new Promise(r=>setTimeout(r,1500));
  }}finally{cineCandidates=buscaOriginal;}
  console.log(JSON.stringify(resultado));return resultado;
}
