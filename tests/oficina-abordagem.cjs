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
    const origin='http://127.0.0.1:'+server.address().port,save={map:'vila',story:4,money:100,tod:13,st:{intro:true,chapter:1}};
    const context=await browser.newContext({viewport:{width:960,height:540}});
    await context.route('**/*',route=>{
      const url=route.request().url();
      if(url==='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')return route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'});
      return url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:')?route.continue():route.abort();
    });
    const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
    p.on('console',m=>{if(m.type()==='warning')console.log('BROWSER',m.text());});
    await p.addInitScript(({save,seed})=>{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;
      localStorage.setItem('bc_gfx','1');localStorage.setItem('bsl_demo_v1_save',JSON.stringify(save));
    },{save,seed:Number(process.env.BSL_SEED||20261222)});
    await p.goto(origin+'/?mode=demo',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});
    await p.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});
    await p.locator('#btnCont').click();
    if(process.env.BSL_BEAT_CAPTURE)await p.exposeFunction('captureBeat',async()=>p.screenshot({path:process.env.BSL_BEAT_CAPTURE}));
    const result=await p.evaluate(async ({accept,retry,missing,skip,capture})=>{
      __game.tick(2);mission=null;uiMode=null;player.pos.set(23,groundY(23,VZ+7),VZ+7);
      const advance=n=>{for(let i=0;i<n;i++){T+=1/60;step(1/60);updateDialog(1/60);}};
      const ok=(v,t)=>{if(!v)throw Error(t+' / '+JSON.stringify({phase:mission?.data.dw?.phase,step:mission?.data.i,uiMode,player:player.pos.toArray()}));};
      const dialogue=(choice=0)=>{for(let i=0;i<200&&dlg;i++){if(dlg.choiceOn)document.querySelectorAll('#dchoices button')[choice].click();else dialogAdvance();advance(1);}advance(2);};
      if(missing){
        advance(8);const lifts=SHOP.lifts,slot=localStorage.getItem(SAVE_KEY),count=vehicles.length;
        SHOP.lifts=[];
        if(!mission)startMission(STORY[story],'story');
        advance(2);dialogue();advance(2);
        const failed={mission:!!mission,story,money,slotUnchanged:slot===localStorage.getItem(SAVE_KEY),vehicleDelta:vehicles.length-count,liveLifts:lifts.filter(l=>l.car).length,notice:$('msg').textContent};
        ok(!failed.mission&&failed.story===4&&failed.money===100&&failed.slotUnchanged&&failed.vehicleDelta===0&&failed.liveLifts===0&&failed.notice.includes('Elevadores indisponíveis'),'missing lifts fail closed');
        SHOP.lifts=lifts;return failed;
      }
      // Start through the normal beacon when ready; wait until display.
      advance(8);if(!mission)startMission(STORY[story],'story');ok($('big').classList.contains('demoBadge'),'office title badge');advance(2);dialogue();advance(2);
      if(!mission)throw Error('mission absent: '+$('msg').textContent+' story '+story+' ui '+uiMode+' lift '+SHOP.lifts.length);let m=mission,d=m.data.dw;ok(d?.rep.length===3,'garage state');
      const plans=d.rep.map(r=>({n:r.path.length,faults:r.path.filter(p=>p.kind==='fault').length,grades:r.path.filter(p=>p.kind==='fault').map(p=>({i:p.index,y:p.grade})),type:r.v.type}));ok(plans.map(x=>x.faults).join(',')==='1,2,4'&&plans.every(r=>r.grades.every(g=>g.y<=.35)),'fault counts/slope');
      // Use existing minigame inputs, never assign progress/green zone.
      const solve=()=>{let tries=0;while(RMG.on&&tries++<100){
        const s=RMG.st;
        if(s.k==='bolt'){
          let n=0;while((s.pos<s.z0+s.zone*.15||s.pos>s.z0+s.zone*.85)&&n++<240)advance(1);
          ok(n<240,'bolt timed');rmgInput('Space');
        }else if(s.k==='wires')rmgInput(s.seq[s.n]);else rmgInput('Space');
        advance(1);
      }ok(!RMG.on,'minigame close');};
      const pressE=()=>{keys.KeyE=false;advance(1);keys.KeyE=true;advance(1);keys.KeyE=false;advance(1);};
      let retryProof=null;
      if(retry){
        const old=d.rep.map(r=>r.v),before=localStorage.getItem(SAVE_KEY);
        const r=d.rep[0],v=r.v,side=[-2.55,2.55].map(dx=>({x:v.pos.x+dx,z:v.pos.z+.25})).find(p=>dwClear(p.x,p.z,.35));
        ok(!!side,'retry access');player.pos.set(side.x,groundY(side.x,side.z),side.z);pressE();ok(RMG.on,'retry repair opened');
        missionFail('QA: interromper serviço');
        retryProof={slotUnchanged:localStorage.getItem(SAVE_KEY)===before,story,money,lifts:SHOP.lifts.filter(l=>l.car).length,removed:old.every(v=>!vehicles.includes(v)),rmg:RMG.on};
        ok(retryProof.slotUnchanged&&story===4&&money===100&&retryProof.removed&&!RMG.on&&retryProof.lifts===0,'failure cleanup');
        player.pos.set(23,groundY(23,VZ+7),VZ+7);startMission(STORY[story],'story');advance(2);dialogue();advance(3);
        m=mission;d=m?.data.dw;ok(d?.rep.length===3&&d.rep.every(r=>!old.includes(r.v)),'retry rebuilt fresh');
      }
      const rows=[],hintProof=[],gpsProof=[],beatProof=[];const beat=d.policeBeat;ok(!!beat,'safe narrative site missing');
      const skipProof=[];
      if(skip){
        // Procurado de verdade: a cena espera. Policial fora de combate: a cena não acontece e o serviço segue.
        const horaOriginal=dwHoraDaAbordagem;
        dwHoraDaAbordagem=function(d,v){
          if(d.i!==2||d.point<beat.point-1||beat.attempted||skipProof.length)return horaOriginal(d,v);
          const prior=wanted,slot=localStorage.getItem(SAVE_KEY);
          if(skip==='wanted'){wanted=1;const r=horaOriginal(d,v);ok(!r&&!beat.attempted&&!roteiroAtivo()&&wanted===1,'wanted waits');wanted=prior;}
          else{beat.actor.down=5;const r=horaOriginal(d,v);ok(!r&&beat.attempted&&!beat.played,'officer down skips');}
          ok(localStorage.getItem(SAVE_KEY)===slot,'save untouched');
          skipProof.push({skip,attempted:beat.attempted,played:beat.played,wanted,phase:d.phase});
          return horaOriginal(d,v);
        };
      }
      for(let j=0;j<3;j++){
        const r=d.rep[j],v=r.v;
        // directed approach for each existing lift, real E and real RMG inputs.
        // Vehicle nose can push long models beyond the 3m E radius;
        // use the same accessible side approach as the existing beta.
        const side=[-2.55,2.55].map(dx=>({x:v.pos.x+dx,z:v.pos.z+.25})).find(p=>dwClear(p.x,p.z,.35)&&!vehicles.some(o=>o!==v&&carCircles(o).some(c=>dwDist(c,p)<1.5)));
        ok(!!side,'repair side available');
        player.pos.set(side.x,groundY(side.x,side.z),side.z);
        enterCar(v);ok(!player.car,'elevated vehicle blocked');
        pressE();ok(RMG.on&&RMG.r===r,'initial repair start');solve();advance(145);
        ok(!v.onLift&&!r.lift.car&&d.phase==='drive','detachment');
        player.pos.set(side.x,groundY(side.x,side.z),side.z);enterCar(v);ok(player.car===v,'same car');
        const origin=v.pos.clone();
        // Drive the first exit leg with W and normal physics. No position assignment.
        let frames=0;while(d.point===0&&frames++<300){keys.KeyW=true;advance(1);}keys.KeyW=false;
        ok(d.point>=1&&v.pos.distanceTo(origin)>5,'physical exit');v.speed=0;
        updateGps(1/60);ok(gps.path.length>0&&$('gpsHud').style.display==='block','driving GPS restored');
        let faults=0,loops=0;
        // Directed checkpoints after the driven exit: validate safe parking
        // and state gates, NOT a continuous route/traffic test.
        while(d.i===j&&loops++<100){
          const q=r.path[d.point];
          if(d.phase==='drive'){
            if(q.approach){
              v.pos.set(q.x,groundY(q.x,q.z+q.r+1),q.z+q.r+1);
              const point=d.point;STEP.demoWorkshop.update(m,m.def.src.steps[m.data.i],0);
              ok(d.point===point&&m.obj.includes('no pátio')&&m.target.r===q.r,'approach guide');
            }
            if(j===0&&q.kind!=='drive'){
              v.pos.set(q.x,groundY(q.x,q.z),q.z);v.speed=0;
              v.heading=(q.kind==='fault'?q.h:0)+Math.PI/2;player.pos.copy(v.pos);advance(1);
              ok(d.phase==='drive'&&m.obj.includes('alinhe o carro'),'misaligned parking hint '+q.kind);
              if(q.kind==='return')ok(m.obj.includes('recue ao pátio')&&m.target.r===q.r,'return guide and precise beacon');
              const misaligned=m.obj;
              v.heading=q.kind==='fault'?q.h:0;v.speed=0;
              v.pos.set(q.x+q.r+.25,groundY(q.x+q.r+.25,q.z),q.z);
              STEP.demoWorkshop.update(m,m.def.src.steps[m.data.i],0);
              ok(d.phase==='drive'&&m.obj.includes('centralize o carro'),'parking position hint '+q.kind);
              const position=m.obj;
              v.pos.set(q.x,groundY(q.x,q.z),q.z);v.speed=1.5;
              STEP.demoWorkshop.update(m,m.def.src.steps[m.data.i],0);
              ok(d.phase==='drive'&&m.obj.includes('pare completamente'),'parking speed hint '+q.kind);
              hintProof.push({kind:q.kind,misaligned,position,speed:m.obj});
            }
            v.pos.set(q.x,groundY(q.x,q.z),q.z);v.speed=0;
            if(q.kind==='fault')v.heading=q.h;else if(q.kind==='return')v.heading=0;
            player.pos.copy(v.pos);advance(1);
            if(roteiroAtivo()){
              const moneyBefore=money,saveBefore=localStorage.getItem(SAVE_KEY),actor=beat.actor,viatura=beat.viatura,falas=[],semAngulo=[];let perto=9,foto=!capture;
              ok(d.i===2&&wanted===0&&!m.target&&actor.role==='npc'&&actor.group.visible,'narrative scope');
              ok(v.type==='sports'&&vehicles.includes(viatura)&&viatura.police&&dwEntryBlocked(d,viatura),'luxury car and locked patrol car');let correu=false,dirigiu=0;const vaga=viatura.pos.clone();
              for(let n=0;roteiroAtivo()&&n<4000;n++){
                if(dlg){const f=dlg.pages[dlg.i];if(falas[falas.length-1]!==f.text)falas.push(f.text);perto=Math.min(perto,Math.hypot(actor.pos.x-player.pos.x,actor.pos.z-player.pos.z));
                  if(!foto&&falas.length===3){foto=true;dlg.shown=f.text.length;__game.tick(8);await window.captureBeat();}dialogAdvance();}
                advance(1);updateCamera(1/60);if(viatura.driver&&!peds.includes(actor))correu=true;if(correu&&vehicles.includes(viatura))dirigiu=Math.max(dirigiu,Math.hypot(viatura.pos.x-vaga.x,viatura.pos.z-vaga.z));if(ROT.cam?.falhou)semAngulo.push(ROT.i);
              }
              ok(!roteiroAtivo()&&!dlg&&!uiMode&&!player.storyMotion&&!document.body.classList.contains('cena'),'control returned');
              ok(falas.some(t=>t.includes('COPOM informa'))&&falas.some(t=>t.includes('Da próxima, eu te pego')),'radio and threat');
              ok(falas[falas.length-1]==='Eu só tava trabalhando.','last line');ok(perto>1&&perto<2.6,'talking distance '+perto);
              ok(!peds.includes(actor),'officer left');ok(correu&&dirigiu>35&&!vehicles.includes(viatura),'officer drove away '+dirigiu);ok(!semAngulo.length,'camera without angle at '+semAngulo);
              ok(d.phase==='faultFix'&&d.point===beat.point&&d.ticket.v===v&&wanted===0&&money===moneyBefore&&localStorage.getItem(SAVE_KEY)===saveBefore,'narrative continuity');
              ok(dwParked(v,r.path[beat.point])&&!player.car&&dwDist(player.pos,v.pos)<3.5&&dwClear(player.pos.x,player.pos.z,.3),'car parked and Lucas beside it');
              beatProof.push({point:d.point,actor:actor.name,falas:falas.length,perto,wanted});continue;
            }
            if(q.kind==='drive')continue;
            ok(d.phase==='faultExit'||d.phase==='returnExit','park gate '+q.kind);
          }else if(d.phase==='faultExit'||d.phase==='returnExit'){
            const parkingPhase=d.phase;
            updateGps(1/60);ok(!gps.path.length&&!gps.label&&$('gpsHud').style.display==='none','parked GPS hidden');
            exitCar();advance(1);ok(!player.car,'exit safe');
            updateGps(1/60);updateHUD(0);
            ok(!gps.path.length&&$('gpsHud').style.display==='none','foot GPS hidden');
            if(dwEntryBlocked(d,v)&&nearestCar(3.8)===v)ok(!$('prompt').textContent.startsWith('F — Entrar'),'blocked entry prompt hidden');
            gpsProof.push(parkingPhase);
          }else if(d.phase==='faultFix'){
            const hp=v.hp;pressE();ok(RMG.on&&RMG.r===d.ticket,'fault starts');solve();advance(2);
            ok(d.phase==='faultReenter'&&v.hp===hp,'fault not heal');faults++;
          }else if(d.phase==='faultReenter'){
            updateGps(1/60);ok(!gps.path.length&&$('gpsHud').style.display==='none','reentry GPS hidden');
            enterCar(v);advance(2);ok(player.car===v,'reenter same');
            updateGps(1/60);ok(gps.path.length>0&&$('gpsHud').style.display==='block','reentry GPS restored');
          }
          else throw Error('unexpected phase '+d.phase);
        }
        ok(d.i===j+1&&d.done===j+1,'car complete');
        rows.push({j,physicalExitFrames:frames,faults,returned:true,hp:v.hp});
      }
      ok(d.phase==='offerWalk'&&d.done===3&&money===100,'before offer/reward');
      ok(skip==='wanted'?skipProof.length===1&&beatProof.length===1:skip?skipProof.length===1&&beatProof.length===0:beatProof.length===1&&beat.attempted&&beat.played,'exactly one attempt or skipped');
      const a=m.data.actors.antonio;
      player.pos.set(a.pos.x-4,groundY(a.pos.x-4,a.pos.z),a.pos.z);advance(2);
      ok(d.phase==='offerWalk'&&m.target?.r===2&&destBeacon.visible,'offer walking beacon');
      player.pos.set(a.pos.x-1.2,groundY(a.pos.x-1.2,a.pos.z),a.pos.z);advance(2);
      ok(d.phase==='offer'&&dlg&&m.target===null&&!destBeacon.visible,'offer dialogue no beacon');
      dialogue(accept?0:1);
      player.pos.set(a.pos.x-4,groundY(a.pos.x-4,a.pos.z),a.pos.z);advance(2);
      if(accept){
        ok(d.phase==='wash'&&m.target?.car===d.rep[2].v&&!destBeacon.visible,'accept wash objective');
        const v=d.rep[2].v,side=[-2.55,2.55].map(dx=>({x:v.pos.x+dx,z:v.pos.z+.25})).find(p=>dwClear(p.x,p.z,.35)&&!vehicles.some(o=>o!==v&&carCircles(o).some(c=>dwDist(c,p)<1.5)));
        ok(!!side,'wash side available');player.pos.set(side.x,groundY(side.x,side.z),side.z);pressE();
        ok(RMG.on&&RMG.st.k==='wash','wash minigame');solve();advance(2);
        ok(d.phase==='finalWalk'&&d.washed&&money===100,'wash completion no early reward');
      }else ok(d.phase==='finalWalk'&&!d.washed&&money===100,'decline no penalty');
      player.pos.set(a.pos.x-4,groundY(a.pos.x-4,a.pos.z),a.pos.z);advance(2);
      ok(d.phase==='finalWalk'&&m.target?.r===2&&destBeacon.visible,'final walking beacon restored');
      player.pos.set(a.pos.x-1.2,groundY(a.pos.x-1.2,a.pos.z),a.pos.z);advance(2);
      ok(d.phase==='finalDialog'&&dlg&&m.target===null&&!destBeacon.visible,'final dialogue no beacon');
      dialogue();advance(4);
      const expected=accept?600:400;
      ok(story===5&&money===expected&&readSave().money===expected&&ST.demoWashed===accept&&!$('big').classList.contains('demoBadge'),'payment/save and completion standard title');
      ok(SHOP.lifts.every(l=>!l.car)&&d.rep.every(r=>!vehicles.includes(r.v))&&!peds.includes(beat.actor),'cleanup including story actor');ok(!vehicles.includes(beat.viatura),'patrol car cleaned');
      // No second payout at the bar, and the actual conditional line is present.
      player.pos.set(-28,groundY(-28,VZ+13.6),VZ+13.6);startMission(STORY[story],'story');advance(2);
      const bar=dlg.pages.map(p=>p.text).join(' ');
      ok(accept?bar.includes('mais duzentos lavando'):bar.includes('paga trezentos'),'bar line');
      return {plans,rows,beatProof,skipProof,hintProof,gpsProof,beaconProof:'walk visible; offer/final dialogue hidden; wash/return objectives restored',story,money,washed:ST.demoWashed,save:readSave().money,lifts:SHOP.lifts.filter(l=>l.car).length,bar:accept?'bonus':'normal',retryProof,errors:[]};
    },{accept:process.env.BSL_WASH!=='0',retry:process.env.BSL_RETRY==='1',missing:process.env.BSL_MISSING_LIFTS==='1',skip:process.env.BSL_BEAT_SKIP||'',capture:!!process.env.BSL_BEAT_CAPTURE});
    assert.deepEqual(errors,[]);console.log('PASS oficina directed',JSON.stringify(result,null,2));
    await context.close();
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
