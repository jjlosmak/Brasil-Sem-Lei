(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;if(dlg)closeDialog(null);if(cut){cut.onEnd=null;endCutscene();}if(player.car)exitCar();if(indoor)leaveInteriorNow();mission=null;wanted=0;uiMode=null;setMap('porto');player.storyMotion=false;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);tod=11;}
 const run=(n)=>{for(let i=0;i<n;i++){T+=1/30;step(1/30);updateDialog(1/30);}};
 const angDiff=(a,b)=>Math.abs(wrapAng(a-b));
 check('Conversa encenada: Lucas longe vai pra frente do interlocutor, os dois de frente e parados',()=>{reset();const p0={x:20,z:-120};
   const a=spawnPed(p0.x,p0.z,{role:'npc',home:{x:p0.x,z:p0.z,face:0}});a.npcId='rafael';a.name='Rafa';player.pos.set(p0.x+9,0.15,p0.z+6);
   const fig=spawnPed(p0.x+2,p0.z-2);fig.state='walk';
   openDialog(a,[['rafael','Fala, macho.','joy'],['lucas','E aí.','calm']],null,{rafael:a});
   const d=Math.hypot(player.pos.x-a.pos.x,player.pos.z-a.pos.z);if(d>2.2)throw Error('Lucas longe: '+d);
   run(40);const d2=Math.hypot(a.pos.x-p0.x,a.pos.z-p0.z);if(d2>0.05)throw Error('ator saiu andando '+d2);
   if(angDiff(player.group.rotation.y,faceTo(player,a.pos))>0.25)throw Error('Lucas não está de frente');if(angDiff(a.group.rotation.y,faceTo(a,player.pos))>0.25)throw Error('ator não está de frente');
   const longe=Math.hypot(fig.tgt.x-(player.pos.x+a.pos.x)/2,fig.tgt.z-(player.pos.z+a.pos.z)/2);if(!CENA.away.has(fig)||longe<8)throw Error('figurante não liberou o espaço');
   if(!document.body.classList.contains('cena'))throw Error('HUD não sumiu');closeDialog(null);removePed(a);removePed(fig);return !document.body.classList.contains('cena');});
 check('Atriz sentada fica no banquinho, levanta quando a fala pede e senta de novo',()=>{reset();indoor=null;const m={data:{actors:{},cars:{}}};
   const a=actor(m,'marta',Object.assign({id:'marta',x:20,z:-120,face:0},{sit:{x:20.4,z:-120.6,y:-0.17,face:Math.PI/2}}));player.pos.set(21.5,0.15,-119.2);
   openDialog(a,[['marta','Oxe…','surprise'],['marta','Deixa eu olhar pra tu…','joy',{stand:'marta'}],['marta','Senta.','sad',{sit:'marta'}]],null,{marta:a});run(10);
   if(Math.abs(a.pos.y-(-0.17))>0.01||a.kneeL.rotation.x>-1)throw Error('não sentou');const next=()=>{dlg.shown=999;dialogAdvance();run(10);};next();
   if(!a.seatOff||a.pos.y<0)throw Error('não levantou');next();const ok=!a.seatOff&&Math.abs(a.pos.y+0.17)<0.01;closeDialog(null);removePed(a);return ok;});
 check('Abraço com as cabeças de lado (não de frente)',()=>{reset();const b=spawnPed(22,-120,{role:'npc',home:{x:22,z:-120,face:0}});b.npcId='gabriel';player.pos.set(22,0.15,-118.6);
   openDialog(b,[['lucas','Vem cá.','affection',{hug:'gabriel',shot:'wide'}]],null,{gabriel:b});let lat=0;
   for(let i=0;i<40;i++){updateDialog(1/30);const h=dlg.hugBeat;if(h&&h.t>0.7&&h.t<1.4){const dx=b.pos.x-player.pos.x,dz=b.pos.z-player.pos.z;lat=Math.max(lat,Math.abs(dx*h.uz-dz*h.ux));}}
   closeDialog(null);removePed(b);if(lat<0.15)throw Error('cabeças de frente: deslocamento lateral '+lat.toFixed(3));return true;});
 check('Fluxo: missão que termina no começo da próxima já emenda, sem sair e entrar na bolinha',()=>{reset();const s0=story;story=0;setMap('vila');const d=loc('martaDoor');player.pos.set(d.x+2.5,groundY(d.x+2.5,d.z),d.z+1.5);
   const fake=STORY[0];mission={def:fake,kind:'story',timer:0,timed:false,data:{i:99,actors:{},cars:{},foes:[]},obj:'',target:null};endMission(true,0,null);
   for(let i=0;i<90&&!mission;i++){T+=1/30;updateStory(1/30);}const ok=mission&&mission.def===STORY[1];if(mission)endMission(false,'');story=s0;setMap('porto');if(!ok)throw Error('próxima missão não começou');return true;});
 check('Porta da casa da vó abre sozinha quando a missão pede para entrar',()=>{reset();setMap('vila');const door=DOORS.find(o=>o.id==='marta_house'&&o.label==='Casa da Dona Marta')||DOORS.find(o=>o.id==='marta_house');
   player.pos.set(door.x,groundY(door.x,door.z),door.z+1);const m={kind:'story',data:{},def:{}};const s={t:'interior',id:'marta_house'};const prev=uiMode;
   /* a porta de verdade agenda a entrada com relógio real (setTimeout), que dispararia depois, no meio de outros testes */const ei=enterInterior;let called=null;enterInterior=function(id){called=id;};
   try{STEP.interior.update(m,s,1/30);}finally{enterInterior=ei;}const ok=!!m.data.autoDoor&&called==='marta_house';setMap('porto');if(!ok)throw Error('porta não abriu');return true;});
 check('Cinemateca: assiste a "Casa da vó" e devolve tudo como estava (sem pagar, salvar nem avançar a história)',()=>{reset();const s0=story,m0=money;story=9;money=4321;const before=JSON.stringify(ST);
   // a porta de verdade usa um esmaecimento com relógio real (setTimeout); no teste a entrada é instantânea
   const ei=enterInterior;enterInterior=function(id){const R=INTERIORS[id];indoor=id;R.g.visible=true;player.pos.set(R.spawn.x,0.15,R.spawn.z);};
   try{indoor=null;cinePlay(1);if(!mission||mission.kind!=='preview')throw Error('prévia não começou');
     for(let g=0;g<400&&mission;g++){T+=1/30;step(1/30);updateDialog(1/30);if(dlg){dlg.shown=999;if(dlg.hugBeat)dlg.hugBeat.t=2;if(dlg.choiceOn)closeDialog(dlg.choices[0].fn);else dialogAdvance();}}
     if(mission)throw Error('prévia não terminou '+mission.data.i);}finally{enterInterior=ei;}
   const ok=story===9&&money===4321&&JSON.stringify(ST)===before&&!indoor&&curMap==='porto';story=s0;money=m0;if(!ok)throw Error('não restaurou');return true;});
 reset();
 return results;
})()
