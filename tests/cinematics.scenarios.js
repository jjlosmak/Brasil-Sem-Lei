(()=>{const results=[];const check=(name,fn)=>{try{fn();results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e.stack||e)});}};const assert=(v,m)=>{if(!v)throw Error(m);};
check('Legenda espera confirmação',()=>{try{openDialog(player,[['lucas','Primeira fala','doubt'],['lucas','Segunda fala','joy']]);updateDialog(30);assert(dlg&&dlg.i===0,'avançou sozinha');dialogAdvance();assert(dlg.i===1,'não avançou');updateDialog(30);assert(dlg&&dlg.i===1,'fechou sozinha');dialogAdvance();assert(!dlg,'não fechou após confirmação');}finally{if(dlg)closeDialog(null);}});
check('Cutscene espera confirmação por plano',()=>{let ended=0;try{const shot={dur:1,from:[1,2,3],to:[2,2,3],look:[0,1,0]};playCutscene([shot,shot],()=>ended++);updateCutscene(5);assert(cut&&cut.i===0&&cut.ready,'primeiro plano não esperou');advanceCutscene();assert(cut&&cut.i===1&&!cut.ready,'não avançou um plano');updateCutscene(5);assert(cut&&ended===0,'terminou sozinha');advanceCutscene();assert(!cut&&ended===1,'não terminou após confirmar');}finally{if(cut)endCutscene();}});
check('Botão de continuar não cobre a legenda, nem quando ela quebra em várias linhas',()=>{
 try{for(const text of ['Tomara que ela esteja bem.','Ninguém sabe que eu tô chegando. Tomara que ela esteja bem. '.repeat(4)]){
  playCutscene([{dur:1,from:[1,2,3],to:[2,2,3],look:[0,1,0],text}],()=>{});
  const legenda=$('sub').getBoundingClientRect(),botao=$('skip').getBoundingClientRect();
  assert(botao.height>0,'botão escondido');assert(legenda.bottom<=botao.top,'legenda até '+legenda.bottom+', botão desde '+botao.top);
  endCutscene();}}finally{cut=null;uiMode=null;letterbox(false);$('skip').style.display='none';}
});
check('A mesma emoção não repete o mesmo rosto em falas seguidas',()=>{const p=spawnPed(player.pos.x+3,player.pos.z,{role:'npc',look:CAST.rafael.look});p.npcId='rafael';ensureFace(p);const antes=dlg;try{p.emo='calm';const vistos=[];for(let i=0;i<4;i++){dlg={i};const alvo=rostoAlvo(p,p.faceRig);assert(alvo===rostoAlvo(p,p.faceRig),'trocou no meio da fala');assert(alvo!==vistos[vistos.length-1],'repetiu o rosto');vistos.push(alvo);}assert(new Set(vistos).size===4,'poucas variações');}finally{dlg=antes;removePed(p);}});
check('Rig e expressões expandidos',()=>{assert(player.elbowL&&player.elbowR&&player.kneeL&&player.kneeR,'rig incompleto');assert(player.hand.parent===player.elbowR,'mão sem encaixe');for(const e of ['doubt','joy','grief','surprise','concern','affection'])assert(EXPR[e]&&EXPR[e].length===CANAIS.length,'expressão ausente: '+e);});
check('Todos os humanos usam joelhos e cotovelos, inclusive depois de trocar roupa',()=>{
 for(const p of [player,...peds]){assert(p.elbowL&&p.elbowR&&p.kneeL&&p.kneeR,'rig incompleto');assert(p.hand.parent===p.elbowR,'mão fora do antebraço');}
 const p=makePerson({...LOOK_DEFAULT});const held=new THREE.Group();p.hand.add(held);applyLook(p,{...LOOK_DEFAULT});applyLook(p,{...LOOK_DEFAULT});assert(p.hand.children.length===2&&held.parent===p.hand,'trocar roupa duplicou mão ou perdeu item');
 applyGear(p,{boots:true});assert(p.gearMeshes.every(x=>x.parent===p.kneeL||x.parent===p.kneeR),'botas não acompanham canela');
 for(let i=0;i<20;i++)animPerson(p,1/60,{speed:4.5});assert(Math.abs(p.kneeL.rotation.x)+Math.abs(p.kneeR.rotation.x)>0.15,'joelhos não dobram');
});
check('Abraços com Rafael, Gabriel e Marta resistem ao movimento normal dos NPCs',()=>{
 const saved=player.pos.clone();if(player.car)exitCar();uiMode=null;
 try{for(const id of ['rafael','gabriel','marta']){const p=spawnPed(player.pos.x+1.8,player.pos.z,{role:'npc',home:{x:player.pos.x+1.8,z:player.pos.z,face:0},look:CAST[id].look});
  try{openDialog(p,[['lucas','Saudade.','affection',{hug:id}],['lucas','Vamos conversar.','calm']],null,{[id]:p});
   for(let i=0;i<65;i++){T+=1/60;updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);}
   assert(Math.abs(player.pos.distanceTo(p.pos)-0.58)<0.08,'sem contato: '+id);assert(p.elbowL.rotation.z>0.8&&player.elbowL.rotation.z>0.8,'pose sobrescrita: '+id);
   dialogAdvance();assert(dlg.i===0,'abraço interrompido cedo');
   for(let i=0;i<55;i++){updatePlayer(1/60);updatePeds(1/60);updateDialog(1/60);}dialogAdvance();updateDialog(1/60);
   assert(!player.storyMotion&&!p.storyMotion,'controle não liberado');
  }finally{if(dlg)closeDialog(null);removePed(p);}}
 }finally{player.pos.copy(saved);}
});
check('Chegada encena viagem, espera manual e desembarque sem perder controle',()=>{
 const saved=player.pos.clone(),m={data:{}};uiMode=null;
 try{STEP.arrivalBus.start(m,{at:'rodov'});const start=m.data.bus.pos.x,n1=Math.ceil(cut.shots[0].dur*60)+1;/* o 1º plano dura o tempo da voz gravada */for(let i=0;i<n1;i++)updateCutscene(1/60);assert(m.data.bus.pos.x>start+10,'ônibus não percorreu trajeto');assert(player.storyMotion&&player.kneeL.rotation.x< -1,'Lucas não está sentado');
  player.group.updateMatrixWorld(true);assert(new THREE.Box3().setFromObject(player.head).max.y<m.data.bus.parts.top-0.08,'cabeça atravessa teto');
  updateCutscene(30);assert(cut.i===0,'plano não esperou');advanceCutscene();updateCutscene(30);/* o 2º plano também dura o tempo da voz */advanceCutscene();for(let i=0;i<420;i++)updateCutscene(1/60);assert(player.pos.y<0.95,'não desceu');updateCutscene(4);advanceCutscene();/* desembarque novo: corredor, degraus e volta pela frente do ônibus (9 s) */
  assert(!cut&&!player.storyMotion&&STEP.arrivalBus.update(m),'chegada não terminou');assert(player.pos.distanceTo(new THREE.Vector3(loc('rodov').x,groundY(loc('rodov').x,loc('rodov').z),loc('rodov').z))<0.01,'fora da rodoviária');
 }finally{if(cut)endCutscene();if(m.data.bus)removeVehicle(m.data.bus);player.storyMotion=false;player.pos.copy(saved);}
});

check('Roteiro da casa executa reencontros antes de liberar a descoberta das contas',()=>{/* roteiro v2.1: as contas aparecem dentro da conversa com a vó (plano de detalhe), sem micromissão até a mesa */
 const saved=player.pos.clone(),oldIndoor=indoor,m={data:{actors:{},cars:{}}};uiMode=null;indoor='marta_house';
 const events=[];
 try{for(const s of STORY[1].src.steps){if(s.t==='interior')continue;
  if(s.t==='goto'){STEP.goto.start(m,s);player.pos.set(INTERIORS.marta_house.ox-5,0.15,INTERIORS.marta_house.oz+5);assert(!STEP.goto.update(m,s,1/60),'contas descobertas de longe');const p=P(s.pos);player.pos.set(p.x,groundY(p.x,p.z),p.z);assert(STEP.goto.update(m,s,1/60),'mesa inacessível');events.push('mesa');continue;}
  assert(s.t==='scene','passo inesperado');STEP.scene.start(m,s);STEP.scene.update(m,s);assert(dlg,'cena não abriu');
  for(let guard=0;dlg&&guard<100;guard++){const pg=dlg.pages[dlg.i];if(pg.acting&&pg.acting.hug)events.push(pg.acting.hug);if(pg.acting&&pg.acting.insert&&!events.includes('mesa'))events.push('mesa');updateDialog(2);if(dlg.choiceOn){closeDialog(dlg.choices[0].fn);break;}dialogAdvance();}
  assert(!dlg,'diálogo preso');STEP.scene.update(m,s);if(dlg){while(dlg){updateDialog(2);dialogAdvance();}STEP.scene.update(m,s);}
 }
 assert(events.indexOf('gabriel')<events.indexOf('marta')&&events.indexOf('marta')<events.indexOf('mesa'),'ordem incorreta: '+events);
 }finally{if(dlg)closeDialog(null);Object.values(m.data.actors).forEach(removePed);indoor=oldIndoor;player.pos.copy(saved);}
});

check('Câmera detecta ator ocultando outro e preserva enquadramento lateral',()=>{
 const a={pos:new THREE.Vector3(0,0,0),group:{visible:true}},b={pos:new THREE.Vector3(0,0,1),group:{visible:true}};
 assert(cineActorBlocked(a,new THREE.Vector3(0,1.5,0),new THREE.Vector3(0,1.5,4),[a,b]),'ator frontal ignorado');
 assert(!cineActorBlocked(a,new THREE.Vector3(0,1.5,0),new THREE.Vector3(4,1.5,0),[a,b]),'falso positivo lateral');
 const sh={pos:new THREE.Vector3(4,1.6,0.5),look:new THREE.Vector3(0,1.05,0.5),fov:46};
 assert(cineFramed(a,sh,true)&&cineFramed(b,sh,true),'plano lateral cortou atores');
});
return results;})()
