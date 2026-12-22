'use strict';
// Smoke de entrada real, sem perfil pessoal, sem GPU nativa e sem CDN em execução.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
  }catch{return res.writeHead(404).end();}
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const origin='http://127.0.0.1:'+server.address().port,key='santaesperanca_save_v1';
    const campaigns={main:JSON.stringify({map:'porto',story:8,money:755}),backup:JSON.stringify({map:'porto',story:7,money:743}),damaged:'{invalid'};
    for(const seed of [20261222,4193]){
      const context=await browser.newContext({viewport:{width:960,height:540}});
      await context.route('**/*',route=>{
        const url=route.request().url();
        if(url==='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')return route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'});
        return url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:')?route.continue():route.abort();
      });
      let p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
      await context.addInitScript(({seed,key,campaigns})=>{
        let x=seed;Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
        requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1');
        if(!localStorage.getItem(key)){localStorage.setItem(key,campaigns.main);localStorage.setItem(key+'_backup',campaigns.backup);localStorage.setItem(key+'_damaged',campaigns.damaged);localStorage.setItem('bsl_adm',JSON.stringify({god:true,money:true}));}
        HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();
      },{seed,key,campaigns});
      const ready=()=>p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});
      await p.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:90000});await ready();
      const normal=await p.evaluate(()=>{
        // Mesmo título no modo normal não ganha classe nem perde tamanho central.
        showBig('D03A · A casa da tia','#ffd000');const el=$('big'),style=getComputedStyle(el);
        const out={mode:demoMode,key:SAVE_KEY,n:STORY.length,m4:STORY[3].src.steps.map(s=>s.t),reward:STORY[3].src.reward,badge:el.classList.contains('demoBadge'),font:style.fontSize,top:style.top};
        el.style.opacity=0;bigT=0;return out;
      });console.log('normal HUD',seed,normal.badge,normal.font,normal.top);
      assert(!normal.mode&&normal.key===key&&normal.n===42&&normal.m4.includes('travel')&&normal.reward===1500&&!normal.badge&&normal.font==='86px'&&normal.top==='216px');
      await p.locator('#btnDemo').click();await p.waitForURL('**/?mode=demo');await ready();
      const demo=await p.evaluate(()=>({mode:demoMode,key:SAVE_KEY,ids:STORY.map(d=>d.src.n),slot:readSaveSlot(),tia:loc('demoTia'),esquina:loc('demoEsquina'),ajuda:loc('demoAjuda')}));
      console.log('demo seed',seed,demo);
      assert(demo.mode&&demo.key!==key&&!demo.slot.data&&demo.ids.join(',')==='1,2,D03A,D03B,3,D-FIM');
      await p.locator('#btnNew').click();
      const fresh=await p.evaluate(()=>({started,story,mission:mission?.def.src.n,ui:uiMode,admin:!!document.getElementById('admBtn')}));
      assert(fresh.started&&fresh.story===0&&fresh.mission===1&&!fresh.admin);
      await p.evaluate(()=>{for(let i=0;i<4;i++){T+=1/60;updateMission(1/60);}});
      await p.keyboard.press('Space');
      assert.equal(await p.evaluate(()=>mission.def.src.steps[mission.data.i].t),'goto');
      // Simula a posição após viagem e aciona a derrota REAL, antes do
      // checkpoint M01. O retry deve voltar automaticamente a Porto.
      const retry=await p.evaluate(()=>{
        setMap('vila');player.pos.set(17,0,VZ+25.5);
        mission.data.i=mission.def.src.steps.findIndex(s=>s.t==='travel')+1;
        knockout();
        const after={map:curMap,story,active:!!mission,distance:Math.hypot(player.pos.x-MAPS.porto.rodov.x,player.pos.z-MAPS.porto.rodov.z),save:readSave()};
        for(let i=0;i<32;i++){T+=.1;updateStory(.1);}
        return {...after,restarted:mission?.def.src.n===1};
      });
      console.log('retry M01',seed,retry);
      assert.deepEqual(retry,{map:'porto',story:0,active:false,distance:0,save:null,restarted:true});
      // Directed fixture for checkpoint edges (not a full human traversal).
      const start=await p.evaluate(()=>{
        const prev=mission;mission=null;prev.def.cleanup(prev,false);if(cut){cut.onEnd=null;endCutscene();}if(dlg)closeDialog(null);player.storyMotion=false;
        setMap('vila');story=2;ST.chapter=1;money=100;player.pos.set(17,groundY(17,VZ+26.6),VZ+26.6);uiMode=null;
        const tick=(n)=>{for(let i=0;i<n;i++){T+=1/60;updateMission(1/60);updateDialog(1/60);}};
        window.demoTick=tick;
        const initial=saveGame(true);startMission(STORY[story],'story');tick(1);
        const el=$('big'),r=el.getBoundingClientRect(),style=getComputedStyle(el);
        return {initial,mission:mission?.def.src.n,slot:readSave().story,badge:{cls:el.classList.contains('demoBadge'),name:el.textContent,top:r.top,bottom:r.bottom,letterbox:innerHeight*.11,font:style.fontSize,dialog:!!dlg}};
      });console.log('D03A HUD',seed,start.badge);assert(start.initial&&start.mission==='D03A'&&start.slot===2&&start.badge.cls&&start.badge.dialog&&start.badge.bottom<=start.badge.letterbox);
      const results=await p.evaluate(seed=>{
        const tick=window.demoTick;
        const finish=(choice=0)=>{
          for(let i=0;i<200&&dlg;i++){if(dlg.choiceOn){document.querySelectorAll('#dchoices button')[choice].click();}else {if(dlg.hugBeat)dlg.hugBeat.t=2;dialogAdvance();}}
          tick(2);
        };
        const go=()=>{
          const st=mission.def.src.steps[mission.data.i],q=P(st.at?st:st.pos||st);
          if(st.t!=='goto')throw Error('not goto '+st.t);
          if(!sameRegion(q))throw Error('destination not same region');
          if(colliders.some(b=>circleAABB(q.x,q.z,.36,b)))throw Error('destination blocked '+JSON.stringify(q));
          player.pos.set(q.x,groundY(q.x,q.z),q.z);tick(2);
        };
        const trace=[];let collectProbe=null;
        while(mission?.def.src.n==='D03A'){
          const s=mission.def.src.steps[mission.data.i];trace.push(s.t);
          if(s.t==='scene'){tick(1);finish();}else if(s.t==='collect'){
            const q=P(s.items[0]); // posição de chegada observada no QA com input real
            const x=q.x+.93,z=q.z-1.12;
            player.pos.set(x,groundY(x,z),z);
            const before=player.pos.clone(),pickup=Math.hypot(x-q.x,z-q.z);tick(6);
            const next=mission.def.src.steps[mission.data.i],target=mission.target;
            collectProbe={before:before.toArray(),after:player.pos.toArray(),pickup,displacement:Math.hypot(player.pos.x-before.x,player.pos.z-before.z),
              next:next.t,returnDistance:target?Math.hypot(target.x-player.pos.x,target.z-player.pos.z):0,dialog:!!dlg,hasNotice:$('msg').textContent.includes('Pedido da tia recolhido')};
            if(collectProbe.displacement>=2||collectProbe.next!=='goto'||collectProbe.returnDistance<35||collectProbe.dialog||!collectProbe.hasNotice)throw Error('coleta reposicionou o jogador: '+JSON.stringify(collectProbe));
          }else go();
          if(trace.length>15)throw Error('A looping');
        }
        const A={story,money,save:readSave()?.story,finishedBadge:$('big').classList.contains('demoBadge'),emptyReward:$('msg').textContent.includes('Recompensa: +$0')};if(A.story!==3||A.money!==100||A.finishedBadge||A.emptyReward)throw Error('A not completed');
        // Caminha de fato da tia até a esquina nova com a física normal e W,
        // sem teleportar o jogador neste trajeto. A geometria deve unir as vias.
        const path=loc('demoEsquinaPath');if(!path)throw Error('esquina não certificada');
        const routeProbe={distance:Math.hypot(path[0].x-path[2].x,path[0].z-path[2].z),frames:0,blocked:0,onRoad:0};
        for(const pt of path.slice(1)){
          let n=0;
          while(Math.hypot(pt.x-player.pos.x,pt.z-player.pos.z)>.16&&n++<600){
            camYaw=Math.atan2(-(pt.x-player.pos.x),-(pt.z-player.pos.z));keys.KeyW=true;T+=1/60;updatePlayer(1/60);routeProbe.frames++;
            if(colliders.some(b=>circleAABB(player.pos.x,player.pos.z,.34,b)))routeProbe.blocked++;
            if(trafficRoad(player.pos.x,player.pos.z))routeProbe.onRoad++;
          }
          keys.KeyW=false;player.vel.set(0,0,0);
          if(n>=600)throw Error('trajeto bloqueado '+JSON.stringify({pt,at:player.pos.toArray()}));
        }
        routeProbe.end=player.pos.toArray();
        startMission(STORY[story],'story');tick(2);
        const badge=(()=>{const el=$('big'),r=el.getBoundingClientRect(),style=getComputedStyle(el),v=mission.data.actors.vizinhoDemo;
          return{cls:el.classList.contains('demoBadge'),name:el.textContent,y:r.y,bottom:r.bottom,letterbox:innerHeight*.11,font:style.fontSize,witness:!!v&&!colliders.some(b=>circleAABB(v.pos.x,v.pos.z,.28,b)),visible:!!dlg};})();
        const choice=seed===4193?1:0;
        finish(choice);const reply=dlg?.pages.find(p=>p.text.includes(choice?'Não fala':'Eu voltei'))?.text;
        finish();if(mission?.def.src.steps[mission.data.i].t==='goto')go();
        const B={story,money,save:readSave()?.story,reply,canon:campaignProgress(),discount:mprice(100),side:sideFor('cida'),routeProbe,badge,emptyReward:$('msg').textContent.includes('Recompensa: +$0')};
        // Skip only the previously existing M3 repair for this directed ending fixture.
        if(mission)throw Error('B not ended');story=5;player.pos.set(-28,0,VZ+13.6);startMission(STORY[story],'story');tick(1);
        finish();finish();tick(3);
        const terminal={story,money,mission:!!mission,done:ST.demoFinished,slot:readSave()?.story,visible:document.querySelector('#demoFinish')?.style.display,mode:uiMode};
        const before=curMap;document.querySelector('#demoExplore').click();travelTo('porto',false);const blocked=curMap===before&&!uiMode;
        const campaign=[localStorage.getItem('santaesperanca_save_v1'),localStorage.getItem('santaesperanca_save_v1_backup'),localStorage.getItem('santaesperanca_save_v1_damaged')];
        return {trace,A,B,terminal,blocked,campaign,collectProbe};
      },seed);
      console.log('result',seed,results);assert(results.collectProbe&&results.collectProbe.displacement<2&&results.collectProbe.returnDistance>35);
      assert(results.B.story===4&&results.B.money===100&&results.B.reply&&results.B.canon===2&&results.B.discount===100&&!results.B.side&&!results.B.emptyReward);assert(results.B.routeProbe.distance>15&&results.B.routeProbe.frames>100&&!results.B.routeProbe.blocked&&!results.B.routeProbe.onRoad);assert(results.B.badge.cls&&results.B.badge.visible&&results.B.badge.witness&&results.B.badge.bottom<=results.B.badge.letterbox);
      assert.deepEqual(results.terminal,{story:6,money:100,mission:false,done:true,slot:6,visible:'flex',mode:'demo-finished'});
      assert(results.blocked);assert.deepEqual(results.campaign,Object.values(campaigns));
      await p.reload({waitUntil:'domcontentloaded',timeout:90000});await ready();
      await p.locator('#btnCont').click();
      // NPCS não contém Dante neste build; não inventar presença de ator removido.
      // A prova verifica todos os NPCs efetivamente cadastrados e cursor canônico.
      const reload=await p.evaluate(()=>({done:ST.demoFinished,story,canon:campaignProgress(),npcs:Object.keys(npcEnt).sort(),expected:Object.keys(NPCS).sort(),visible:document.querySelector('#demoFinish')?.style.display}));
      console.log('reload',seed,reload);
      assert(reload.done&&reload.story===6&&reload.canon===3&&reload.visible==='flex');
      assert.deepEqual(reload.npcs,reload.expected);
      await p.goto(origin+'/?mode=laboratory',{waitUntil:'domcontentloaded',timeout:90000});
      await p.waitForFunction(()=>window.__game,null,{timeout:90000});
      const lab=await p.evaluate(()=>({lab:labMode,demo:demoMode,key:SAVE_KEY,n:STORY.length,slot:readSaveSlot().data}));
      assert.deepEqual(lab,{lab:true,demo:false,key,n:42,slot:null});
      console.log('laboratory',seed,lab);
      assert.deepEqual(errors,[]);await context.close();
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
