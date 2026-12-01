(async () => {
 const results=[];const check=async(name,fn)=>{try{const v=await fn();if(v===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}};
 const RealAudio=window.Audio,FA={list:[]};
 class FakeAudio{constructor(src){this.src=src;this.currentTime=0;this.paused=true;this.volume=1;this.ev={};FA.list.push(this);}
  play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}load(){}removeAttribute(){this.src='';}addEventListener(e,f){this.ev[e]=f;}}
 const ids=new Set();const scan=o=>{if(!o||typeof o!=='object')return;if(typeof o.voz==='string')ids.add(o.voz);for(const k in o)if(typeof o[k]==='object')scan(o[k]);};
 STORY.forEach(d=>scan(d.src));
 const upd=(n)=>{for(let i=0;i<n;i++)updateDialog(1/30);};
 const reset=()=>{if(dlg)closeDialog(null);if(cut){cut.onEnd=null;endCutscene();}vozStop();FA.list.length=0;paused=false;uiMode=null;};
 await check('Vozes: todas as falas do capítulo 1 com gravação apontam para um arquivo que existe e está no manifesto',async()=>{
   const esperado=['m01/lucas_1','m01/lucas_2','m01/lucas_3','m01/lucas_4','m02/escA_0','m02/escA_1','m02/escA_2','m02/escB_0','m02/escB_1','m02/escB_2','m02/escB_3'];
   for(let i=1;i<=9;i++)esperado.push('m01/reuniao_0'+i);for(let i=1;i<=14;i++)esperado.push('m02/marta_'+String(i).padStart(2,'0'));
   const falta=esperado.filter(i=>!ids.has(i));if(falta.length)throw Error('sem voz no roteiro: '+falta.join(','));
   const talk=JSON.stringify(STORY[0].src.steps);for(const i of ['m01/carro_1','m01/carro_2','m01/carro_3'])if(!talk.includes(i))throw Error('talk sem '+i);
   const todos=[...new Set([...ids,'m01/intro_1','m01/intro_2','m01/intro_3','m01/carro_1','m01/carro_2','m01/carro_3'])];
   for(const id of todos){if(!(vozDur(id)>0.5))throw Error('sem duração no manifesto: '+id);const r=await fetch(VOZ.base+id+'.mp3',{method:'HEAD'});if(!r.ok)throw Error('arquivo ausente: '+id);}
   return todos.length>=40;});
 await check('Vozes: a narração da chegada tem as 3 vozes e cada plano espera a fala terminar',async()=>{
   window.Audio=FakeAudio;try{reset();const m={data:{},def:{},kind:'story'};
     const shots=[{dur:5,from:[0,3,0],look:[0,1,0],text:'a',voz:'m01/intro_1'},{dur:4,from:[0,3,0],look:[0,1,0],text:'b',voz:'m01/intro_2'},{dur:3,from:[0,3,0],look:[0,1,0],text:'c'}];
     playCutscene(shots,null);if(!VOZ.cur||VOZ.cur.id!=='m01/intro_1')throw Error('não tocou a primeira voz');
     if(!(cut.shots[0].dur>=vozDur('m01/intro_1')+0.4))throw Error('plano curto demais '+cut.shots[0].dur);
     const a1=FA.list[0];cut.ready=true;advanceCutscene();if(!a1.paused)throw Error('voz anterior não parou');if(!VOZ.cur||VOZ.cur.id!=='m01/intro_2')throw Error('segunda voz');
     cut.ready=true;advanceCutscene();if(VOZ.cur)throw Error('plano sem voz deveria calar a anterior');
     playCutscene(shots,null);endCutscene();if(VOZ.cur)throw Error('fim da cutscene não calou');return true;
   }finally{window.Audio=RealAudio;reset();}});
 await check('Vozes: diálogo toca a voz da fala, a legenda acompanha o áudio e o próximo clique corta',async()=>{
   window.Audio=FakeAudio;try{reset();
     openDialog(null,[['lucas','Vim antes, vó. Tava com saudade da senhora.','joy',{voz:'m02/marta_02'}],['lucas','Por que a senhora não me ligou?','calm',{voz:'m02/marta_10'}],['lucas','Sem gravação nesta.','calm']],null,null);
     upd(3);if(!VOZ.cur||VOZ.cur.id!=='m02/marta_02')throw Error('não tocou');const a=FA.list[0];
     if(dlg.shown>0.01)throw Error('legenda adiantada antes da voz entrar: '+dlg.shown);
     const L=dlg.pages[0].text.length,D=vozDur('m02/marta_02');a.currentTime=D*0.47;upd(40);
     if(!(dlg.shown>L*0.35&&dlg.shown<L*0.6))throw Error('legenda fora do ritmo '+dlg.shown+'/'+L);
     a.currentTime=D*0.97;upd(40);if(dlg.shown<L)throw Error('texto devia estar completo no fim da voz');
     dialogAdvance();upd(1);if(!a.paused)throw Error('voz antiga continuou');if(!VOZ.cur||VOZ.cur.id!=='m02/marta_10')throw Error('segunda voz');
     const b=FA.list[1];b.currentTime=0.3;upd(1);const L2=dlg.pages[1].text.length;dialogAdvance();upd(2);if(dlg.shown<L2)throw Error('clique devia completar a legenda mesmo com a voz no meio');if(b.paused)throw Error('voz devia continuar até o próximo clique');
     dialogAdvance();upd(1);if(VOZ.cur)throw Error('fala sem gravação devia calar a voz');
     closeDialog(null);return true;}finally{window.Audio=RealAudio;reset();}});
 await check('Vozes: fala longa dividida em várias legendas toca uma única vez, sem reiniciar',async()=>{
   window.Audio=FakeAudio;try{reset();const T=STORY[1].src.steps.find(s=>s.t==='scene'&&s.pages&&s.pages.some(p=>p[3]&&p[3].voz==='m02/marta_09')).pages.find(p=>p[3]&&p[3].voz==='m02/marta_09')[1];
     openDialog(null,[['marta',T,'sad',{voz:'m02/marta_09'}]],null,null);const n=dlg.pages.length;if(n<2)throw Error('esperava legenda dividida, veio '+n);
     upd(2);const a=FA.list[0],D=vozDur('m02/marta_09');a.currentTime=D*0.9;upd(2);const antes=FA.list.length;dialogAdvance();dialogAdvance();upd(2);
     if(dlg.i<1)throw Error('não avançou para a segunda legenda');if(FA.list.length!==antes)throw Error('voz reiniciou entre legendas');if(a.paused)throw Error('voz parou entre legendas');
     const tot=dlg.pages.reduce((s,p)=>s+p.text.length,0),off=dlg.pages[0].text.length;a.currentTime=D*0.5;dlg.shown=0;dlg.voxFull=-1;upd(60);
     const esperado=Math.min(dlg.pages[1].text.length,Math.max(0,0.5/0.94*tot-off));if(Math.abs(dlg.shown-esperado)>3)throw Error('ritmo da 2ª legenda '+dlg.shown+' vs '+esperado);
     closeDialog(null);if(VOZ.cur)throw Error('fechar o diálogo devia calar');return true;}finally{window.Audio=RealAudio;reset();}});
 await check('Vozes: pausar o jogo pausa a voz; arquivo que falha não trava a legenda; botão desliga as vozes',async()=>{
   window.Audio=FakeAudio;try{reset();
     openDialog(null,[['lucas','Texto com voz que não carrega.','calm',{voz:'m02/marta_02'}]],null,null);upd(2);const a=FA.list[0];a.currentTime=1;
     paused=true;upd(1);if(!a.paused)throw Error('voz não pausou');paused=false;upd(1);if(a.paused)throw Error('voz não retomou');
     a.ev.error&&a.ev.error();dlg.shown=0;dlg.voxFull=-1;upd(30);if(dlg.shown<10)throw Error('legenda travou com áudio falho '+dlg.shown);closeDialog(null);reset();
     VOZ.on=false;openDialog(null,[['lucas','Sem voz ligada.','calm',{voz:'m02/marta_02'}]],null,null);upd(2);if(VOZ.cur||FA.list.length)throw Error('tocou com vozes desligadas');closeDialog(null);
     VOZ.on=true;return !!document.getElementById('btnVozes');}finally{VOZ.on=true;window.Audio=RealAudio;reset();}});
 return results;
})()
