'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function testHandoff(first,url,artifacts){
  let save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}',errors=[];
  const seed=Number(process.env.BSL_QA_SEED??20261203);
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  const ambient=process.argv.includes('--marco9-entrega-ambiente');
  const diagnostics=process.argv.includes('--marco9-entrega-diagnostico');
  const rounded=process.argv.includes('--marco9-entrega-arredondada');
  const sentinel=process.argv.includes('--marco9-entrega-bica-sentinela');
  const bicaTrace=process.argv.includes('--marco9-entrega-bica-rastro');
  const bicaAmbient=process.argv.includes('--marco9-entrega-bica-ambiente');
  assert(!bicaTrace||sentinel&&ambient===bicaAmbient,'Use o rastro com o modo Bica explícito');
  assert(!bicaAmbient||bicaTrace&&ambient,'O ensaio Bica com residentes exige ambiente e rastro');
  const bicaTrim=process.env.BSL_QA_BICA_TRIM===undefined?null:Number(process.env.BSL_QA_BICA_TRIM);
  assert(bicaTrim===null||bicaTrace&&[1.5,3,4.5,6,8].includes(bicaTrim),'Recorte alternativo exige rastro e valor da matriz');
  const bicaOffset=process.env.BSL_QA_BICA_OFFSET===undefined?null:Number(process.env.BSL_QA_BICA_OFFSET);
  assert(bicaOffset===null||bicaTrace&&bicaTrim===1.5&&[-.2,-.3,-.35,-.4,-.6].includes(bicaOffset),'Viés da Bica exige rastro e recuo de 1,5 m');
  assert(!bicaAmbient||bicaOffset===-.3,'Use a variante de 30 cm comprovada na sonda isolada');
  const campaign=process.argv.includes('--marco9-entrega-campanha');
  const full=process.env.BSL_QA_AMBIENT_COMPLETE==='1';
  assert(!full||campaign,'Prévia completa exige modo campanha');
  const launch='/';
  const withdraw=process.argv.includes('--marco9-entrega-retirada');
  const withdrawBefore=process.argv.includes('--marco9-entrega-retirada-antes');
  const withdrawTurn=process.argv.includes('--marco9-entrega-retirada-curva');
  const rearmBefore=process.argv.includes('--marco9-entrega-religar');
  assert(!rearmBefore||withdraw&&withdrawBefore&&campaign&&!ambient);
  assert(!(withdrawBefore&&withdrawTurn)&&(!(withdrawBefore||withdrawTurn)||withdraw));
  const dispute=process.argv.includes('--marco9-entrega-saida-ocupada');
  const trace=process.argv.includes('--marco9-entrega-rastro-legado');
  const downstream=process.argv.includes('--marco9-entrega-liberar-jusante');
  const priorityCase=process.argv.includes('--marco9-entrega-preferencia');
  const missionCase=process.argv.includes('--marco9-entrega-missao-save');
  if(missionCase)save=JSON.stringify({...JSON.parse(save),sideDone:{race:true},car:{type:'popular',color:0x23597a,up:{engine:1,tires:0,armor:0,nitro:0,neon:null,spoiler:false,susp:0,plate:null,tint:0,wheels:0}}});
  const keyboard=process.argv.includes('--marco9-entrega-teclado');
  const sameCar=process.argv.includes('--marco9-entrega-mesmo-carro');
  const transition=process.argv.includes('--marco9-entrega-transicao');
  const reentry=process.argv.includes('--marco9-entrega-readmissao');
  const naturalTravel=process.argv.includes('--marco9-entrega-viagem-natural');
  assert(!naturalTravel||reentry);
  const continuous=process.argv.includes('--marco9-entrega-preferencia-continua');
  const drainage=process.argv.includes('--marco9-entrega-escoamento');
  const qualified=campaign||process.argv.includes('--marco9-entrega-qualificada');
  const proof=qualified||sentinel ? require('./marco9-qualified-proofs.cjs') : [];
  assert(!missionCase||campaign&&!keyboard&&!transition&&!withdraw&&!dispute&&!priorityCase&&!ambient);
  assert(!sameCar||keyboard);
  assert(!keyboard||campaign&&!transition&&!withdraw&&!dispute&&!priorityCase&&!ambient);
  assert(!reentry||transition);
  assert(!transition||campaign&&!withdraw&&!dispute&&!priorityCase&&!ambient);
  assert((!priorityCase||campaign&&!withdraw&&!dispute)&&(!continuous||priorityCase));
  assert((!withdraw||campaign)&&(!dispute||campaign&&!withdraw)&&(!trace||(dispute||priorityCase)&&ambient)&&(!downstream||dispute&&ambient)&&(!drainage||downstream));
  assert((!sentinel||rounded&&!diagnostics)&&(!qualified||!sentinel&&!diagnostics));
  const browser=first.context().browser(),cases=[];
  let page=first;
  for(const map of (sentinel?['vila']:transition?['porto']:missionCase||keyboard||withdraw||dispute||priorityCase?['porto']:['porto','vila','sertao']))for(const weather of [0,2]){
    if(cases.length){await page.close();page=await browser.newPage({viewport:{width:1280,height:800}});}
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(({save,seed,missionCase})=>{
      let s=seed; Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
      window.qaRaf=[];requestAnimationFrame=f=>(window.qaRaf.push(f),window.qaRaf.length);
      if(!missionCase||localStorage.getItem('santaesperanca_save_v1')===null)localStorage.setItem('santaesperanca_save_v1',save);
    },{save,seed,missionCase});
    await page.goto(campaign?url+launch:url,{waitUntil:'domcontentloaded',timeout:80000});
    if(full)assert.deepEqual(await page.evaluate(()=>[Marco9Ambient.enabled,
      Marco9Ambient.report().map(([v])=>v.type)]),[true,['pickup','fusca']]);
    await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
    await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
    if(campaign){
      await page.waitForFunction(()=>typeof Marco9Campaign!=='undefined'&&window.qaRaf.some(f=>f.name==='autoStart'),null,{polling:50,timeout:12000});
      assert(await page.evaluate(()=>!Marco9Campaign.report().wanted&&!Marco9Campaign.report().acquired&&Marco9Campaign.report().autoMode));
      await page.evaluate(()=>{const f=window.qaRaf.find(f=>f.name==='autoStart');f();});
      await page.waitForFunction(()=>Marco9Campaign.report().wanted,null,{polling:50,timeout:12000});
    }else for(const name of ['lane-expansion','lane-driving','lane-junction','marco9-return'])
      await page.addScriptTag({url:url+'/js/'+name+'.js'});
    let result=await page.evaluate(async ({map,weather,ambient,rounded,sentinel,bicaTrace,bicaAmbient,bicaTrim,bicaOffset,qualified,proof,campaign,withdraw,withdrawBefore,withdrawTurn,rearmBefore,dispute,trace,downstream,drainage,priorityCase,continuous,transition,reentry,naturalTravel,keyboard,sameCar,missionCase})=>{
      setMap(map);setWeather(weather,true);TL.t=0;T=0;paused=false;uiMode=null;
      const original=aiRoute,graph=LaneExpansion.live(map,{alignLegacy:true});
      const locals=vehicles.filter(v=>v.ruaLocal&&regionOf(v.pos.x,v.pos.z)===map&&RUAS_LOOP_STEPS.has(v.route));
      const population=vehicles.length;
      const residents=bicaAmbient?new Map(vehicles.map(o=>[o,{
        x:o.pos.x,z:o.pos.z,heading:o.heading,speed:o.speed,mode:o.mode,route:o.route,ri:o.ri
      }])):null;
      const residentPeds=bicaAmbient?peds.slice():null;
      const records=new Map(proof);
      const world={surfaceAt:({x,z})=>trafficRoad(x,z)?groundY(x,z):null,obstacles:colliders};
      function auditBiasedGuide(v,guide){
        const half=vLen(v)/2,width=vHalfW(v)+.25,out={samples:0,off:0,solid:0,firstOff:null};
        const {entry,exit}=guide.crossings[0],near=guide.points;
        for(let i=1;i<near.length;i++){
          const a=near[i-1],b=near[i];
          if(b.station<entry-6||a.station>exit+6)continue;
          const length=b.station-a.station,fx=(b.x-a.x)/length,fz=(b.z-a.z)/length;
          const heading=Math.atan2(-fx,-fz),n=Math.ceil(length/.2);
          for(let j=0;j<=n;j++){
            const x=lerp(a.x,b.x,j/n),z=lerp(a.z,b.z,j/n);
            out.samples++;
            let off=false;
            for(let l=0;l<=12&&!off;l++)for(let m=0;m<=6;m++){
              const along=half*(l/6-1),side=width*(m/3-1);
              if(!trafficRoad(x+fx*along-fz*side,z+fz*along+fx*side)){off=true;break;}
            }
            if(off){out.off++;out.firstOff??={x,z,heading,station:a.station+length*j/n};}
            if(carCircles({pos:{x,z},heading,parts:v.parts}).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))out.solid++;
          }
        }
        return out;
      }
      const probes=[];
      const prepared=new Map();
      let selected=null;
      // Prioriza ligações já admissíveis; só sonda novos conectores se o
      // conjunto de rotas existentes não oferece uma opção neste recorte.
      for(const phase of qualified?[false]:sentinel?[true]:rounded?[false,true]:[false])for(const v of locals){
        if(selected)break;
        const p0=v.pos.clone(),h0=v.heading,s0=v.speed,ri0=v.ri;
        const priority=v.type==='pickup'&&map==='sertao';
        if(map==='sertao'&&!priority)continue;
        const steps=RUAS_LOOP_STEPS.get(v.route);
        for(const step of steps){
          if(selected)break;
          const label=[step.inArc.road.name,step.outArc.road.name];
          if(sentinel&&label.join('|')!=='Descida da Bica|Rua principal')continue;
          // Fixture em ponto já existente, antes da curva; não muda a
          // rota nem retira um bloqueio no teste com trânsito ambiente.
          for(let ri=step.start+2;ri<step.turn-5;ri++){
            const a=v.route[ri-1],b=v.route[ri];
            if(Math.hypot(a.x-b.x,a.z-b.z)<.5)continue;
            v.ri=ri; v.pos.set(a.x,groundY(a.x,a.z),a.z);v.heading=Math.atan2(a.x-b.x,a.z-b.z);v.speed=0;
            let binding=LaneExpansion.binding(graph,v);
            const proofKey=LaneExpansion.qualificationKey(graph,binding,v);
            let model=graph,trim=null;
            if(qualified){
              const admitted=LaneExpansion.qualify(graph,v,records,world,{enabled:true});
              if(!admitted)continue;
              binding=admitted.binding;model=admitted.network;trim=admitted.trim;
            }
            const guide=binding&&LaneDriving.create(v,model,[binding.entry.id,binding.exit.id],5,true);
            const detail={};
            const fit=!!guide&&LaneDriving.routeFits(v,guide.points,.85,detail);
            let state=bicaTrim===null&&fit&&Marco9Return.bindExisting(v,guide,binding);
            const alternates=[];
            if(phase&&binding&&(!fit||bicaTrim!==null)){
              const id=binding.edge.id;
              if(!prepared.has(id)){
                prepared.set(id,(bicaTrim===null?[1.5,3,4.5,6,8]:[bicaTrim]).map(t=>LaneNetwork.roundedConnection(graph,world,binding.edge,t,bicaOffset??0)).filter(Boolean));
              }
              for(const candidate of prepared.get(id)){
                const proposal={...binding,entry:candidate.entry,exit:candidate.exit,edge:candidate.edge};
                const sampled=LaneDriving.create(v,candidate.network,[proposal.entry.id,proposal.exit.id],5,true);
                const failure={};
                const fits=sampled&&LaneDriving.routeFits(v,sampled.points,.85,failure);
                const audit=bicaOffset!==null&&sampled?auditBiasedGuide(v,sampled):null;
                const marginOK=!audit||audit.samples>0&&audit.off===0&&audit.solid===0;
                const safe=fits&&marginOK&&Marco9Return.bindExisting(v,sampled,proposal);
                alternates.push({trim:candidate.trim,fits:!!fits,failure,...(audit?{audit}:{}),accepted:!!safe});
                if(safe){state=safe;model=candidate.network;binding=proposal;trim=candidate.trim;break;}
              }
            }
            probes.push({label,ri,bound:!!binding,fit,detail,alternates,accepted:!!state});
            if(state){selected={v,state,binding,label,model,trim,proofKey};break;}
          }
        }
        if(!selected){v.pos.copy(p0);v.heading=h0;v.speed=s0;v.ri=ri0;}
      }
      if(!selected)return {map,weather,ambient,population,probes,admitted:false};
      const {v,state,binding,label,model,trim,proofKey}=selected;
      const trafficAudit=residents?(()=>{
        const others=[...residents.keys()].filter(o=>o!==v);
        const present=()=>others.filter(o=>vehicles.includes(o)).length;
        const nearby=new Set(),moving=new Set();
        const report={vehiclesBefore:residents.size,vehiclesAtFixture:vehicles.length,walkersBefore:residentPeds.length,
          walkersAtFixture:peds.length,originalActorsPresent:present()===others.length&&residentPeds.every(p=>peds.includes(p)),
          othersUnmoved:others.every(o=>{
            const r=residents.get(o);
            return r.x===o.pos.x&&r.z===o.pos.z&&r.heading===o.heading&&r.speed===o.speed&&r.mode===o.mode&&r.route===o.route&&r.ri===o.ri;
          }),frames:0,nearFrames:0,movingNearFrames:0,nearCount:0,movingNearCount:0,closestM:null,
          firstOverlap:null,holdReasons:{},firstHold:null,longestHoldFrames:0,framesInCurve:0,returnedAt:null};
        let holdFrames=0;
        function observe(station,reason,handed){
          const near=vehicles.filter(o=>o!==v&&Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z)<=12);
          const info=o=>({id:others.indexOf(o),type:o.type,mode:o.mode,x:o.pos.x,z:o.pos.z,speed:o.speed,ri:o.ri});
          const overlaps=near.filter(o=>trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03);
          if(overlaps.length)report.firstOverlap??={t:T,station,handed,pilot:{x:v.pos.x,z:v.pos.z,heading:v.heading,speed:v.speed},others:overlaps.map(info)};
          if(!report.frames)report.initialOverlaps=overlaps.map(info);
          report.frames++;
          if(near.length)report.nearFrames++;
          if(near.some(o=>Math.abs(o.speed)>.65))report.movingNearFrames++;
          for(const o of near){
            if(residents.has(o)){nearby.add(o);if(Math.abs(o.speed)>.65)moving.add(o);}
            const d=Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z);
            report.closestM=Math.min(d,report.closestM??Infinity);
          }
          report.nearCount=nearby.size;
          report.movingNearCount=moving.size;
          if(handed)report.returnedAt??=T;
          if(!handed&&station>=state.crossing.entry&&station<=state.crossing.exit)report.framesInCurve++;
          if(!handed&&reason&&reason!=='destino'&&Math.abs(v.speed)<.2){
            report.holdReasons[reason]=(report.holdReasons[reason]??0)+1;
            report.longestHoldFrames=Math.max(report.longestHoldFrames,++holdFrames);
            report.firstHold??={t:T,station,reason,pilot:{x:v.pos.x,z:v.pos.z},near:near.map(info)};
          }else holdFrames=0;
          report.vehiclesAtLastSample=vehicles.length;
          report.walkersAtLastSample=peds.length;
        }
        return {observe,report};
      })():null;
      const gate=qualified||sentinel ? (() => {
        const verify=()=>LaneExpansion.qualify(graph,v,records,world,{enabled:true});
        const before=[v.pos.x,v.pos.z,v.ri,v.route,v.heading,v.speed];
        const enabled=!!verify();
        const off=!LaneExpansion.qualify(graph,v,records,world);
        const roleBefore=v.rideCar;v.rideCar=true;const service=!verify();v.rideCar=roleBefore;
        const savedCar=player.car;player.car=v;const manual=!verify();player.car=savedCar;
        const type=v.type;v.type='qualificacao-perfil-nao-testado';const unknown=!verify();v.type=type;
        const live=LaneExpansion.binding(graph,v);
        const changed={...graph,connections:graph.connections.map(e=>e!==live.edge?e:
          {...e,points:e.points.map((p,i)=>i===1?{...p,x:p.x+.02}:p)})};
        const drift=!LaneExpansion.qualify(changed,v,records,world,{enabled:true});
        return {enabled,off,service,manual,unknown,drift,noMutation:[v.pos.x,v.pos.z,v.ri,v.route,v.heading,v.speed].every((x,i)=>x===before[i])};
      })() : null;
      if(!ambient){
        for(const o of vehicles.slice())if(o!==v&&(!missionCase||o!==myCar)&&(!transition||regionOf(o.pos.x,o.pos.z)===map))removeVehicle(o);
        for(const p of peds.slice())removePed(p);
      }
      const snapshot=()=>[v.pos.x,v.pos.z,v.heading,v.speed];
      const beginning=snapshot(),originalRoute=v.route,originalIndex=v.ri,saved=localStorage.getItem('santaesperanca_save_v1');
      // As posições negativas não são “corrigidas” para admitir o ator.
      v.heading+=Math.PI;
      const wrongHeading=!Marco9Return.bindExisting(v,LaneDriving.create(v,model,[binding.entry.id,binding.exit.id],5,true),binding);
      v.heading=beginning[2];
      const prior=[];
      const control=LaneJunction.create(model,binding.edge.junction);
      const driver=LaneDriving.create(v,model,[binding.entry.id,binding.exit.id],5,true,control,null,{adaptiveWeather:true,queueOnGuide:true});
      const forensic=bicaTrace?(()=>{
        const a=vLen(v)/2,b=vHalfW(v);
        const rect=(x,z,heading,margin=0)=>{
          const fx=-Math.sin(heading),fz=-Math.cos(heading),outside=[];
          for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
            const l=-a+i*a/6,m=-b-margin+j*(b+margin)/3;
            const px=x+fx*l-fz*m,pz=z+fz*l+fx*m;
            if(!trafficRoad(px,pz))outside.push({x:px,z:pz,l,m});
          }
          return outside;
        };
        function at(station){
          const points=driver.points,k=Math.min(points.length-2,Math.max(0,points.findIndex(p=>p.station>=station)-1));
          const p=points[k],q=points[k+1],span=q.station-p.station;
          const u=span>1e-6?clamp((station-p.station)/span,0,1):0;
          const x=lerp(p.x,q.x,u),z=lerp(p.z,q.z,u),heading=Math.atan2(p.x-q.x,p.z-q.z);
          return {x,z,heading};
        }
        const slope=(x,z,h)=>{
          const dx=-Math.sin(h),dz=-Math.cos(h);
          const center=groundY(x,z),fore=groundY(x+dx*a,z+dz*a),rear=groundY(x-dx*a,z-dz*a);
          return {center,fore,rear,grade:(fore-rear)/(2*a)};
        };
        const crossing=driver.crossings[0],end=driver.points.at(-1).station,staticAudit={step:.2,margin:.25,samples:0,base:0,padded:0,firstBase:null,firstPadded:null};
        // Audita a guia precisamente no entorno da manobra, com a
        // mesma carroceria completa e sem mudar a admissão original.
        for(let m=Math.max(0,crossing.entry-6);m<=Math.min(end,crossing.exit+6);m+=staticAudit.step){
          const k=at(m),off=rect(k.x,k.z,k.heading),pad=rect(k.x,k.z,k.heading,.25);
          staticAudit.samples++;
          if(off.length){staticAudit.base++;staticAudit.firstBase??={station:m,pose:k,point:off[0]};}
          if(pad.length){staticAudit.padded++;staticAudit.firstPadded??={station:m,pose:k,point:pad[0]};}
        }
        const roadInfo=road=>({name:road.name,from:road.from,to:road.to,direction:road.direction,id:road.id});
        const lanes={entry:roadInfo(binding.entry),exit:roadInfo(binding.exit)};
        const violations=[];
        function record(){
          const station=driver.telemetry.station,q=at(station),p={x:v.pos.x,z:v.pos.z,heading:v.heading};
          const fx=-Math.sin(q.heading),fz=-Math.cos(q.heading),dx=p.x-q.x,dz=p.z-q.z;
          const out=rect(p.x,p.z,p.heading),guide=rect(q.x,q.z,q.heading),pad=rect(q.x,q.z,q.heading,.25);
          violations.push({t:T,station,phase:station<crossing.entry?'aproximacao':station<=crossing.exit?'conexao':'saida',
            control:driver.telemetry.reason,actual:{...p,speed:v.speed,ground:slope(p.x,p.z,p.heading)},
            guide:{...q,ground:slope(q.x,q.z,q.heading),baseOff:guide.length,marginOff:pad.length},
            delta:{along:dx*fx+dz*fz,lateral:-dx*fz+dz*fx,heading:wrapAng(p.heading-q.heading)},
            outside:out.map(p=>{const near=ruaNear(p.x,p.z);return {...p,road:near?.road.name,
              distance:near?.dist,edge:near?near.dist-near.road.width/2:null};})});
        }
        return {record,report:{lanes,wet,crossing:{entry:crossing.entry,exit:crossing.exit},staticAudit,violations}};
      })():null;
      const poseAt=(points,index)=>{
        const a=points[index],b=points[index+1];
        return {x:a.x,z:a.z,heading:Math.atan2(a.x-b.x,a.z-b.z)};
      };
      if(missionCase){
        const report=()=>Marco9Campaign.report();
        const car=myCar, def=sideFor('cida');
        if(!car?.owned||def?.key!=='taxi')throw Error('Save de preparo ou missão da Cida inválidos');
        const start={money,story,originalSave:saved};
        const tick=()=>{const dt=1/60;T+=dt;updateTrafficLights(dt);updatePlayer(dt);updateVehicles(dt);updateMission(dt);};
        const moveFixture=({x,z})=>{car.pos.set(x,groundY(x,z),z);car.speed=0;player.pos.copy(car.pos);};
        // Carro próprio usado pela missão; o veículo do piloto nunca é movido pela fixture após admissão.
        moveFixture({x:81.75,z:-49});
        enterCar(car);startMission(def,'side');const active=mission;
        let off=0,contacts=0,staticHit=0,maxStep=0,playerControl=true,route=true;
        const next=()=>{
          const previous=snapshot();tick();
          const d=Math.hypot(v.pos.x-previous[0],v.pos.z-previous[1]);maxStep=Math.max(d,maxStep);
          if(trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))off++;
          if(vehicles.some(o=>o!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03))contacts++;
          if(carCircles(v).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))staticHit++;
          playerControl&&=player.car===car&&car.mode==='player'&&!car.autopilot;
          route&&=v.route===originalRoute;
        };
        for(let i=0;i<2400;i++){
          next();const o=report().owner;
          if(o?.v===v&&o.station>o.entry+.75&&o.station<o.exit-.5)break;
        }
        const o=report().owner;
        if(o?.v!==v||o.station<=o.entry+.75||o.station>=o.exit-.5||mission!==active||mission.data.stage!=='pickup')
          return {map,weather,admitted:false,stage:mission?.data.stage,reason:'sem curva ativa e objetivo de embarque'};
        const waiting={time:mission.timer,timed:mission.timed,objective:mission.obj,beacons:destBeacon.visible&&arrow.visible,wet};
        const passenger=mission.data.ped;
        moveFixture(passenger.pos);next();
        const board={samePassenger:mission?.data.ped===passenger,inCar:passenger.inCar,hidden:!passenger.group.visible,
          stage:mission?.data.stage,time:mission?.timer,owner:report().owner?.v===v,objective:mission?.obj,arrow:arrow.visible};
        for(let i=0;i<12;i++)next();
        const countdown=board.time-mission?.timer;
        const expectedPay=250+Math.round(mission.timer-1/60)*8;
        moveFixture(mission.data.dest);next();
        const delivery={fare:money-start.money,expectedPay,count:mission?.data.n,stage:mission?.data.stage,
          left:!passenger.inCar&&passenger.group.visible&&peds.includes(passenger),owner:report().owner?.v===v};
        for(let i=0;i<900&&!report().returned;i++)next();
        const r=report();
        return {map,weather,admitted:true,waiting,board,countdown,delivery,playerControl,route,maxStep,off,contacts,staticHit,
          handoff:r.last,acquired:r.acquired,returned:r.returned,released:r.released,activeStill:mission===active&&mission.data.n===1,
          beforeManualSave:start.originalSave===localStorage.getItem('santaesperanca_save_v1'),money,story,sameStory:story===start.story};
      }
      if(keyboard){
        const report=()=>Marco9Campaign.report();
        const tick=()=>{const dt=1/60;T+=dt;updateTrafficLights(dt);updatePlayer(dt);updateVehicles(dt);};
        const saveState=[mission,story,money];
        // Ponto de teste afastado da curva do Mercado; o carro de apoio
        // nunca participa do piloto. A outra variante toma o NPC no meio da curva.
        const manual=sameCar?v:spawnVehicle({x:81.75,z:-49,heading:Math.PI,type:'popular',mode:'parked',fixed:true});
        player.pos.set(77,groundY(77,-49),-49);
        for(let i=0;i<2400;i++){
          tick();
          const o=report().owner;
          if(o?.v===v&&o.station>o.entry+.75&&o.station<o.exit-.5)break;
        }
        const live=report().owner;
        if(live?.v!==v||live.station<=live.entry+.75||live.station>=live.exit-.5)
          return {map,weather,admitted:false,probes:probes.length,reason:'sem posse confirmada na curva'};
        const committed={station:live.station,entry:live.entry,exit:live.exit,wet};
        // Posiciona Lucas ao lado do alvo. A partir daqui, só o teclado
        // entra no carro, aciona a física e devolve o jogador à rua.
        player.pos.set(manual.pos.x-2.8,groundY(manual.pos.x-2.8,manual.pos.z),manual.pos.z);
        const oldDrive=driveCar;
        let inputs=[],maxStep=0,contacts=0,staticHit=0,off=0,manualOwner=0,wrongOwner=0,keep=true;
        driveCar=(car,...args)=>{if(car===manual&&car===player.car)inputs.push([args[0],args[1],Number(!!args[2])]);return oldDrive(car,...args);};
        const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        const mp=()=>[manual.pos.x,manual.pos.z,manual.heading,manual.speed];
        const before=mp();
        window.marco9KeyboardQA={
          entry:()=>({car:player.car===manual,mode:manual.mode,auto:!!manual.autopilot,ownerStill:report().owner?.v===v,
            displacement:distance(before,mp())}),
          step:(count,afterExit=false)=>{
            inputs=[];
            const first=mp();
            for(let i=0;i<count;i++){
              const previous=mp(),npc=snapshot();
              tick();
              const o=report().owner?.v;
              if(o===manual)manualOwner++;
              if(o&&o!==v)wrongOwner++;
              if(!afterExit&&!(player.car===manual&&manual.mode==='player'&&!manual.autopilot))keep=false;
              maxStep=Math.max(maxStep,distance(previous,mp()),distance(npc,snapshot()));
              const checked=sameCar?[manual]:[v,manual];
              for(const actor of checked){
                if(vehicles.some(other=>other!==actor&&trafficOverlap(actor,actor.pos.x,actor.pos.z,actor.heading,other)>.03))contacts++;
                if(carCircles(actor).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))staticHit++;
                if(trafficOffRoad(actor,actor.pos.x,actor.pos.z,actor.heading))off++;
              }
              if(afterExit&&!o&&i>=119)break;
            }
            return {count:inputs.length,commands:[...new Set(inputs.map(x=>x.join(',')))],
              dist:distance(first,mp()),yaw:wrapAng(manual.heading-first[2]),speed:manual.speed,
              keys:['KeyW','KeyA','KeyS','Space'].map(k=>!!keys[k]),owner:report().owner?.v===v};
          },
          finish:()=>{
            const r=report();
            return {carExited:player.car===null&&manual.mode==='parked',sameSave:saved===localStorage.getItem('santaesperanca_save_v1'),
              sameState:saveState.every((s,i)=>s===[mission,story,money][i]),
              acquired:r.acquired,released:r.released,returned:r.returned,wanted:r.wanted,last:r.last,route:v.route===originalRoute,
              off,contacts,staticHit,manualOwner,wrongOwner,keep,maxStep,actorsPresent:vehicles.includes(v)&&vehicles.includes(manual)};
          }
        };
        return {map,weather,admitted:true,sameCar,committed};
      }
      if(transition){
        const to=map==='porto'?'vila':null;
        const door=!to&&DOORS.find(d=>d.map===map&&d.id==='marta_house');
        if(!to&&!door)throw Error('Porta real da campanha não encontrada');
        const m0=mission, story0=story, money0=money, car0=player.car;
        const target=to?TRAVEL.find(t=>t.map===map&&!t.car):door;
        player.pos.set(target.x,groundY(target.x,target.z),target.z);
        const at=()=>Marco9Campaign.report();
        const cycle=()=>{const dt=1/60;T+=dt;updateTrafficLights(dt);updateVehicles(dt);};
        for(let f=0;f<2400;f++){
          cycle();
          const o=at().owner;
          if(o?.v===v&&o.station>o.entry+.75&&o.station<o.exit-.5)break;
        }
        const committed=at().owner;
        if(committed?.v!==v||committed.station<=committed.entry+.75||committed.station>=committed.exit-.5)
          return {map,weather,transition:true,admitted:false,probes,reason:'não chegou ao meio da curva'};
        const wait=async test=>{
          const limit=performance.now()+5000;
          while(!test()){
            if(performance.now()>limit)throw Error('Transição de campanha não completou');
            await new Promise(resolve=>setTimeout(resolve,20));
          }
        };
        const initial={station:committed.station,entry:committed.entry,exit:committed.exit,pose:snapshot(),routeIndex:v.ri};
        const beforeReport=at();
        const destinationRoutes=naturalTravel&&to?new Map(vehicles.filter(o=>regionOf(o.pos.x,o.pos.z)===to)
          .map(o=>[o,{route:o.route}])):null;
        if(to)travelTo(to,false);
        else enterInterior(door.id,door.x,door.z,door.face);
        await wait(()=>!uiMode&&(to?curMap===to:indoor===door.id));
        const expected=to?MAPS[to].arriveFoot:INTERIORS[door.id].spawn;
        const arrived=Math.hypot(player.pos.x-expected.x,player.pos.z-expected.z)<.01&&player.car===car0;
        const transitionPose=snapshot();
        let fallbackDuringLease=0,earlyFallback=0,maxStep=0,off=0,contacts=0,
          foreignDuringInterior=0,oldCompletion=null,firstTick=null;
        const legacyDrive=driveTraffic;
        driveTraffic=function(actor,...args){
          const now=at();
          if(actor===v&&now.owner?.v===v)fallbackDuringLease++;
          if(actor===v&&!oldCompletion&&now.returned===beforeReport.returned)earlyFallback++;
          return legacyDrive.call(this,actor,...args);
        };
        try{
          for(let f=0;f<630;f++){
            const prev=snapshot();cycle();
            const now=at();
            if(f===0)firstTick={oldOwner:now.owner?.v===v,last:now.last,routeIndex:v.ri,pose:snapshot()};
            if(!to&&now.owner&&now.owner.v!==v)foreignDuringInterior++;
            if(!oldCompletion&&now.returned>beforeReport.returned)oldCompletion={
              noJump:now.last.noJump,sameRoute:now.last.sameRoute,to:now.last.to,frame:f
            };
            maxStep=Math.max(maxStep,Math.hypot(v.pos.x-prev[0],v.pos.z-prev[1]));
            if(trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))off++;
            if(vehicles.some(o=>o!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03))contacts++;
            if(oldCompletion&&f>oldCompletion.frame+119)break;
          }
        }finally{driveTraffic=legacyDrive;}
        const after=at();
        let back=null,readmission=null,next=null,interiorWitness=null;
        if(reentry&&oldCompletion){
          const reGraph=LaneExpansion.live(to||map,{alignLegacy:true});
          const qualifies=o=>!!LaneExpansion.qualify(reGraph,o,records,world,{enabled:true});
          if(destinationRoutes){
            // Seleciona pela rota existente, sem teleportar, reorientar,
            // baixar a velocidade ou escrever no índice de nenhum residente.
            next=[...destinationRoutes.keys()].find(o=>vehicles.includes(o)&&o.type==='popular'&&
              RUAS_LOOP_STEPS.get(o.route)?.some(s=>s.inArc.road.name==='Descida da Bica'&&
                s.outArc.road.name==='Rua principal'))??null;
          }
          if(to&&!destinationRoutes&&after.owner&&regionOf(after.owner.v.pos.x,after.owner.v.pos.z)===to)
            next=after.owner.v;
          if(!next&&door){
            // Um segundo carro do mesmo perfil na aproximação comprovada.
            // Não reposiciona nem reutiliza o carro que acabou a manobra.
            next=spawnVehicle({x:beginning[0],z:beginning[1],heading:beginning[2],type:v.type,mode:'route',fixed:true});
            Object.assign(next,{route:originalRoute,ri:originalIndex,ruaLocal:true,driver:true,routeSpeed:v.routeSpeed});
          }
          if(!next&&to&&!destinationRoutes&&!after.owner){
            // Mantém um NPC e a rota nativa de Vila; escolhe apenas um
            // ponto legal de partida da aproximação, como no teste inicial.
            for(const o of vehicles){
              if(!o.ruaLocal||regionOf(o.pos.x,o.pos.z)!==to||!RUAS_LOOP_STEPS.has(o.route))continue;
              const pos=o.pos.clone(),heading=o.heading,ri=o.ri,speed=o.speed;
              for(const step of RUAS_LOOP_STEPS.get(o.route)){
                for(let i=step.start+2;i<step.turn-5;i++){
                  const p=o.route[i-1],q=o.route[i];
                  o.pos.set(p.x,groundY(p.x,p.z),p.z);
                  o.heading=Math.atan2(p.x-q.x,p.z-q.z);o.ri=i;o.speed=0;
                  if(qualifies(o)&&!vehicles.some(a=>a!==o&&trafficOverlap(o,o.pos.x,o.pos.z,o.heading,a)>.03)){
                    next=o;break;
                  }
                }
                if(next)break;
              }
              if(next)break;
              o.pos.copy(pos);o.heading=heading;o.ri=ri;o.speed=speed;
            }
          }
          if(next&&door){
            const before=at(),eligibleBefore=qualifies(next);
            for(let f=0;f<8;f++)cycle();
            const current=at();
            interiorWitness={eligibleBefore,eligibleAfter:qualifies(next),noOwner:!current.owner,
              acquired:current.acquired-before.acquired};
          }
        }
        if(door){
          exitInterior();
          await wait(()=>!uiMode&&!indoor);
          back=Math.hypot(player.pos.x-door.x,player.pos.z-door.z)<.01&&!INTERIORS[door.id].g.visible;
        }
        if(reentry&&next){
          const before=at(),route=next.route;
          readmission={present:true,newActor:next!==v,map:curMap,initialOwner:before.owner?.v===next,
            stopInterior:interiorWitness,off:0,contacts:0,staticHit:0,maxStep:0,wrongOwner:0,
            ownerAt:null,finished:null,sameRoute:null,firstOff:null,acquiredDelta:null};
          // Uma disputa no destino não torna o outro NPC um erro por si só.
          // Mantém o veredito estrito antigo e adiciona a trilha por identidade.
          const observer=to?(()=>{
            const graph=LaneExpansion.live(to,{alignLegacy:true});
            const ids=new Map(vehicles.map((o,i)=>[o,i])),leases=[],live=new Map();
            const info=o=>({id:ids.get(o)??null,type:o.type,map:regionOf(o.pos.x,o.pos.z),routeIndex:o.ri,
              x:o.pos.x,z:o.pos.z,speed:o.speed});
            const proofFor=o=>{
              const p=LaneExpansion.qualify(graph,o,records,world,{enabled:true});
              const b=LaneExpansion.binding(graph,o);
              const key=LaneExpansion.qualificationKey(graph,b,o);
              const guide=p&&LaneDriving.create(o,p.network,[p.binding.entry.id,p.binding.exit.id],5,true);
              return {key,registered:records.has(key),qualified:!!p,
                attachable:!!(guide&&Marco9Return.bindExisting(o,guide,p.binding)),roads:b?[b.step.inArc.road.name,b.step.outArc.road.name]:null};
            };
            const describe=o=>({...info(o),...proofFor(o)});
            const metrics={selected:describe(next),samples:[],leases,unknownEvents:0,overlappingLeases:0,
              expectedActors:vehicles.length,trackedFrames:0};
            const tracker=destinationRoutes?{
              initialTarget:info(next),originReturnedAtFrame:oldCompletion.frame+1,
              afterOrigin:{acquired:before.acquired-beforeReport.acquired,returned:before.returned-beforeReport.returned},
              residents:destinationRoutes.size,residentRoutesChanged:0,residentsMissing:0,
              frameLimit:5400,windows:[],wraps:[],reasons:{}
            }:null;
            if(tracker)metrics.natural=tracker;
            let previousIndex=next.ri,lastWindow=null;
            function observeTarget(a){
              const {key,registered,qualified,attachable}=proofFor(next);
              const reason=!registered?'sem prova':!qualified?'qualificação recusada':!attachable?'encaixe recusado':
                a.owner?.v===next?'próprio':a.owner?'ocupada':'livre';
              tracker.reasons[reason]=(tracker.reasons[reason]??0)+1;
              if(next.ri<previousIndex)tracker.wraps.push({frame,from:previousIndex,to:next.ri});
              previousIndex=next.ri;
              if(!attachable){lastWindow=null;return;}
              const holder=a.owner?.v,ownerId=holder?ids.get(holder)??null:null;
              if(!lastWindow||lastWindow.reason!==reason||lastWindow.ownerId!==ownerId||lastWindow.key!==key){
                lastWindow={first:frame,last:frame,reason,ownerId,key,at:info(next)};
                tracker.windows.push(lastWindow);
              }
              lastWindow.last=frame;
              return lastWindow;
            }
            const touch=(o,origin,f,owns)=>{
              if(live.has(o)){metrics.overlappingLeases++;return;}
              const entry={actor:origin,started:f,initial:owns,steps:0,maxStep:0,off:0,contacts:0,staticHit:0,
                foreign:0,routeChanged:0,legacy:0,released:null};
              leases.push(entry);live.set(o,{entry,route:o.route});
            };
            if(before.owner)touch(before.owner.v,describe(before.owner.v),0,true);
            const legacy=driveTraffic,inner=aiRoute;
            let frame=0,positions=new Map(),closed=[];
            function begin(f){
              frame=f;closed=[];
              positions=new Map(vehicles.map(o=>[o,[o.pos.x,o.pos.z]]));
              if(f===1||f%120===0)metrics.samples.push({frame:f,selected:describe(next),
                holder:at().owner?info(at().owner.v):null});
            }
            aiRoute=function(o,...args){
              const a=at(),start=a.owner?.v===o?null:info(o);
              const window=tracker&&o===next?observeTarget(a):null;
              const result=inner.call(this,o,...args);
              const b=at();
              if(window&&b.acquired>a.acquired&&b.owner?.v===o)window.tookAt=frame;
              if(b.acquired===a.acquired+1&&b.owner?.v===o){
                // O índice/rota não são escritos na tomada. A assinatura
                // da ligação lida após tick identifica a mesma prova ativa.
                touch(o,{...start,...proofFor(o)},frame,false);
              }else if(b.acquired!==a.acquired)metrics.unknownEvents++;
              if(b.returned+b.withdrawn+b.released!==a.returned+a.withdrawn+a.released){
                const state=live.get(o);
                if(!state||a.owner?.v!==o||b.owner)metrics.unknownEvents++;
                else{
                  state.entry.released={frame,...b.last};
                  closed.push([o,state]);live.delete(o);
                }
              }
              return result;
            };
            driveTraffic=function(o,...args){
              const state=live.get(o);
              if(state&&at().owner?.v===o)state.entry.legacy++;
              return legacy.call(this,o,...args);
            };
            function end(){
              metrics.trackedFrames++;
              if(live.size>1||at().owner&&(!live.has(at().owner.v)||at().owner.v!==[...live.keys()][0]))metrics.overlappingLeases++;
              for(const [o,{entry,route}] of [...closed,...live]){
                const p=positions.get(o);
                entry.steps++;
                if(!p||!vehicles.includes(o)){entry.foreign++;continue;}
                entry.maxStep=Math.max(entry.maxStep,Math.hypot(o.pos.x-p[0],o.pos.z-p[1]));
                if(regionOf(o.pos.x,o.pos.z)!==to||o===v||o===player.car)entry.foreign++;
                if(o.route!==route)entry.routeChanged++;
                if(trafficOffRoad(o,o.pos.x,o.pos.z,o.heading))entry.off++;
                if(vehicles.some(a=>a!==o&&trafficOverlap(o,o.pos.x,o.pos.z,o.heading,a)>.03))entry.contacts++;
                if(carCircles(o).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))entry.staticHit++;
              }
            }
            function close(){
              aiRoute=inner;driveTraffic=legacy;
              metrics.final=describe(next);
              if(tracker){
                tracker.residentsMissing=[...destinationRoutes.keys()].filter(o=>!vehicles.includes(o)).length;
                tracker.residentRoutesChanged=[...destinationRoutes].filter(([o,d])=>o.route!==d.route).length;
              }
              const now=at();
              metrics.delta={acquired:now.acquired-before.acquired,returned:now.returned-before.returned,
                withdrawn:now.withdrawn-before.withdrawn,released:now.released-before.released};
              return metrics;
            }
            return {begin,end,close};
          })():null;
          if(before.owner?.v===next)readmission.ownerAt=0;
          try{
            for(let f=0;f<(destinationRoutes?5400:2100);f++){
              const px=next.pos.x,pz=next.pos.z,prior=at();
              observer?.begin(f+1);
              cycle();
              observer?.end();
              const now=at();
              if(now.owner&&now.owner.v!==next)readmission.wrongOwner++;
              if(now.owner?.v===next)readmission.ownerAt??=f+1;
              if(prior.owner?.v===next&&now.returned===prior.returned+1&&now.last?.kind==='returned'){
                readmission.finished={noJump:now.last.noJump,sameRoute:now.last.sameRoute,to:now.last.to};
              }
              readmission.maxStep=Math.max(readmission.maxStep,Math.hypot(next.pos.x-px,next.pos.z-pz));
              if(trafficOffRoad(next,next.pos.x,next.pos.z,next.heading)){
                readmission.off++;readmission.firstOff??={x:next.pos.x,z:next.pos.z,heading:next.heading,frame:f};
              }
              if(vehicles.some(o=>o!==next&&trafficOverlap(next,next.pos.x,next.pos.z,next.heading,o)>.03))readmission.contacts++;
              if(carCircles(next).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))readmission.staticHit++;
              if(readmission.finished&&!destinationRoutes)break;
            }
          }finally{if(observer)readmission.dispute=observer.close();}
          readmission.sameRoute=route===next.route;
          readmission.acquiredDelta=at().acquired-before.acquired;
          readmission.present=vehicles.includes(next);
          readmission.activeMap=regionOf(next.pos.x,next.pos.z)===curMap;
        }
        return {map,weather,transition:true,admitted:true,probes,kind:to?'viajar':'interior',destination:to||door.id,
          arrived,back,initial,transitionPose,firstTick,fallbackDuringLease,earlyFallback,maxStep,off,contacts,foreignDuringInterior,
          oldCompletion,readmission,remain:after.owner?.v===v,originalRoute:v.route===originalRoute,present:vehicles.includes(v),
          released:after.released-beforeReport.released,returned:after.returned-beforeReport.returned,
          sameSave:saved===localStorage.getItem('santaesperanca_save_v1'),
          sameState:mission===m0&&story===story0&&money===money0&&player.car===car0};
      }
      const crossingTraffic=priorityCase?(()=>{
        // A entrada vem de um eixo perpendicular ao piloto, mas é a
        // continuação da faixa em que o piloto pretende entrar.
        const {x,z}=binding.exit.points[0];
        const q=binding.exit.points[1], norm=Math.hypot(q.x-x,q.z-z);
        const fx=(q.x-x)/norm,fz=(q.z-z)/norm;
        const heading=Math.atan2(-fx,-fz);
        const crossingPoint=graph.junctions.find(j=>j.id===binding.edge.junction)?.point;
        if(!crossingPoint)throw Error('Junção sem ponto');
        const along=p=>(p.x-crossingPoint.x)*fx+(p.z-crossingPoint.z)*fz;
        const aligned=p=>Math.abs((p.x-x)*fz-(p.z-z)*fx)<.1;
        const incoming=graph.lanes.find(l=>l.to===binding.edge.junction&&aligned(l.end)&&along(l.start)<-14);
        const outgoing=graph.lanes.find(l=>l.id===binding.exit.id);
        const legal=graph.connections.some(c=>c.from===incoming?.id&&c.to===outgoing?.id&&c.junction===binding.edge.junction);
        if(!incoming||!outgoing||!legal)throw Error('Sem trajetória preferencial legal na faixa real');
        const start=incoming.points.find(p=>along(p)>=-21);
        const after=graph.lanes.find(l=>l.from===outgoing.to&&aligned(l.start)&&along(l.end)>33&&
          graph.connections.some(c=>c.from===outgoing.id&&c.to===l.id));
        const end=after?.points.find(p=>along(p)>=33);
        if(!start||!end||along(start)>-17)throw Error('Trecho preferencial sem aproximação ou saída livre');
        const rival=spawnVehicle({...start,heading,type:'pickup',mode:'parked',fixed:true});
        if(trafficOffRoad(rival,rival.pos.x,rival.pos.z,rival.heading))throw Error('Picape fora da via');
        const mid=incoming.end;
        const lanes=[incoming,outgoing];
        let route=[{...mid},{...end,stop:true}];
        let length=null;
        if(continuous){
          const seen=new Set(lanes.map(l=>l.id));
          let lane=outgoing;
          while(true){
            const next=graph.lanes.find(l=>l.from===lane.to&&!seen.has(l.id)&&aligned(l.start)&&aligned(l.end)&&
              along(l.end)>along(lane.end)&&graph.connections.some(c=>c.from===lane.id&&c.to===l.id&&
                c.allowed.includes('car')&&c.points.every(aligned)));
            if(!next)break;
            lanes.push(next);seen.add(next.id);lane=next;
          }
          // Sem parada e sem último ponto alcançável à velocidade de cruzeiro
          // no intervalo da prova. O índice ainda é vigiado por quadro.
          length=along(lane.end)-along(start);
          if(length<4.3*(48-2)+6)throw Error('Trajeto contínuo curto demais: '+length);
          route=[{...mid},{...lane.end}];
        }
        rival.driver=false;
        const approachIndex=driver.points.findIndex(p=>p.station>=state.crossing.entry);
        const approach=poseAt(driver.points,Math.max(0,approachIndex-4));
        const lateral=Math.abs(Math.sin(heading-approach.heading));
        return {rival,route,along,lateral,length,lanes:lanes.map(l=>l.id),indexRegressions:0,maxIndex:0,downstreamAt:null,incoming:incoming.id,outgoing:outgoing.id,launched:null,priorityFrames:0,
          waitingFrames:0,entryAt:null,rivalEnters:null,rivalClears:null,rivalOff:0,rivalStatic:0,rivalContacts:0,rivalMaxStep:0};
      })():null;
      const obstruction=dispute?(()=>{
        // Usa uma picape do jogo, no eixo da faixa de saída. Não remove
        // nem reposiciona a picape para destravar: ela dirige para sair.
        const j=driver.points.findIndex(p=>p.station>=state.crossing.exit+5.4);
        if(j<0||j+1>=driver.points.length)throw Error('Saída da fixture sem espaço');
        const target=poseAt(driver.points,j);
        const obstacle=spawnVehicle({...target,type:'pickup',mode:'parked',fixed:true});
        obstacle.driver=false;
        const ri=Array.from({length:Math.max(0,originalIndex-2)},(_,i)=>i+1).reverse().find(i=>{
          const p=originalRoute[i-1],r=Math.hypot(p.x-v.pos.x,p.z-v.pos.z);
          return r>=10&&r<=16&&(p.x-v.pos.x)*Math.sin(v.heading)+(p.z-v.pos.z)*Math.cos(v.heading)>0;
        });
        if(!ri)throw Error('Aproximação sem área para a fila da fixture');
        const behind=poseAt(originalRoute,ri-1);
        const follower=spawnVehicle({...behind,type:'pickup',mode:'route',fixed:true});
        Object.assign(follower,{route:originalRoute,ri,ruaLocal:true,driver:true,routeSpeed:5});
        if(trafficOffRoad(obstacle,obstacle.pos.x,obstacle.pos.z,obstacle.heading)||
           trafficOffRoad(follower,follower.pos.x,follower.pos.z,follower.heading))throw Error('Fixture fora da área de circulação');
        const fx=-Math.sin(target.heading),fz=-Math.cos(target.heading);
        const ahead=NODES.filter(n=>Math.abs((n.x-target.x)*fz-(n.z-target.z)*fx)<6)
          .map(n=>({x:n.x,z:n.z,s:(n.x-target.x)*fx+(n.z-target.z)*fz}))
          .filter(n=>n.s>0&&n.s<22).sort((a,b)=>a.s-b.s)[0]??null;
        if(downstream&&!ahead)throw Error('Não há cruzamento seguinte para liberar');
        // Não confundir sair da zona piloto com liberar a próxima
        // junção da malha antiga; a prova curta fica preservada.
        const clearAt=downstream?Math.max(14,ahead.s+20+vLen(obstacle)/2):14;
        return {obstacle,follower,target,behind,ahead,clearAt,hold:0,exitFrames:0,violation:0,creep:0,stopAt:null,
          followerWait:0,followerPass:0,obstacleContact:0,blockerOff:0,maxMove:0,
          stoppedWithBlocker:0,holdReasons:{},releasedAt:null};
      })():null;
      let handed=false,zeroJump=false,owned=false,contacts=0,off=0,staticHit=0,afterFrames=0,maxStep=0,overtake=0;
      const earlyWithdraw=withdrawBefore||(!withdrawTurn&&weather===0);
      let firstOff=null,campaignStats=null,disabled=false,atDisable=null,offTravel=0,handbackPose=null;
      let afterOffFrames=0;
      const rearm=rearmBefore?{eligible:0,samePassage:0,stillBlocked:0,at:null}:null;
      if(!campaign)aiRoute=function(actor,dt){
        if(actor!==v||handed)return original(actor,dt);
        if(actor===player.car)return original(actor,dt);
        owned=driver.step(dt);
        const at=snapshot();
        if(Marco9Return.commit(v,state,driver.telemetry.station,true)){
          zeroJump=snapshot().every((x,i)=>x===at[i]);
          handed=true;control.unregister(v);
        }
      };
      const dt=1/60;
      // Observa retornos reais dos decisores sem reexecutar os que
      // adquirem reservas e sem alterar a trajetória de nenhum ator.
      const readings=new WeakMap(), probe=o=>{
        if(!readings.has(o))readings.set(o,{});
        return readings.get(o);
      };
      const tracingPriority=trace&&priorityCase;
      let observedFrame=0;
      const identify=o=>vehicles.indexOf(o);
      const concise=o=>({id:identify(o),type:o.type,mode:o.mode,x:o.pos.x,z:o.pos.z,speed:o.speed});
      const sampleFrame=()=>tracingPriority&&observedFrame%120===0;
      const restarts=[];
      const legacy={aiCiv,driveTraffic,giveWayAtGrid,trafficYield,trafficSpeedInQueue,trafficGap,lightStop,tr2Restart};
      if(trace){
        aiCiv=function(o,...args){if(o.mode==='civ')readings.set(o,{});return legacy.aiCiv.call(this,o,...args);};
        driveTraffic=function(o,target,angle,...args){
          if(o.mode==='civ'||sampleFrame())Object.assign(probe(o),{target,angle,atLight:!!o.atLight});
          return legacy.driveTraffic.call(this,o,target,angle,...args);
        };
        giveWayAtGrid=function(o,...args){
          const node=NODES[o.B], existing=sampleFrame()&&node?cruzamentosOcupados.get(node):null;
          const x=legacy.giveWayAtGrid.call(this,o,...args);
          if(o.mode==='civ')probe(o).grid=x;
          if(sampleFrame()&&node&&x)probe(o).gridEvidence={
            node:{x:node.x,z:node.z},
            previous:existing?.until>T&&existing.v!==o?concise(existing.v):null,
            occupied:vehicles.filter(p=>p!==o&&Math.abs(p.pos.x-node.x)<8.5&&Math.abs(p.pos.z-node.z)<8.5).map(concise),
          };
          return x;
        };
        trafficYield=function(o,...args){
          const x=legacy.trafficYield.call(this,o,...args);
          if(o.mode==='civ'||sampleFrame())probe(o).yield=x;
          return x;
        };
        trafficSpeedInQueue=function(o,desired,...args){
          const x=legacy.trafficSpeedInQueue.call(this,o,desired,...args);
          if(o.mode==='civ'||sampleFrame())Object.assign(probe(o),{desired,queue:x});
          return x;
        };
      }
      if(tracingPriority){
        tr2Restart=function(o,...args){
          const relevant=o===crossingTraffic.rival||o===v;
          const prior=relevant?{...concise(o),index:o.ri,next:o.route?.[o.ri],stage:o.recStage,stuck:o.stuckT}:null;
          const r=legacy.tr2Restart.call(this,o,...args);
          if(prior)restarts.push({t:T,role:o===v?'pilot':'preferencial',previous:prior,index:o.ri,next:o.route?.[o.ri]});
          return r;
        };
        lightStop=function(o,desired,...args){
          const x=legacy.lightStop.call(this,o,desired,...args);
          if(sampleFrame())Object.assign(probe(o),{beforeLight:desired,afterLight:x});
          return x;
        };
        trafficGap=function(o,panic,heading=o.heading,filter=null){
          if(!sampleFrame())return legacy.trafficGap.call(this,o,panic,heading,filter);
          const fx=-Math.sin(heading),fz=-Math.cos(heading),half=vLen(o)/2,range=12+Math.abs(o.speed)*2.2,b=vHalfW(o);
          const matches=[];
          // O filtro continua retornando o mesmo resultado. Só registramos
          // candidatos que coincidam com a distância devolvida pelo jogo;
          // pedestres também podem ser a origem da distância.
          const x=legacy.trafficGap.call(this,o,panic,heading,candidate=>{
            if(filter&&!filter(candidate))return false;
            const rx=candidate.pos.x-o.pos.x,rz=candidate.pos.z-o.pos.z,along=rx*fx+rz*fz;
            const L=vLen(candidate)/2,W=vHalfW(candidate),da=Math.abs(Math.sin(wrapAng(candidate.heading-heading)));
            if(along>0&&along<=range+L+half&&Math.abs(rx*fz-rz*fx)<W*(1-da)+L*da+b+(panic?0:.25))
              matches.push({...concise(candidate),gap:along-L*(1-da)-W*da-half});
            return true;
          });
          Object.assign(probe(o),{gap:x,gapMatches:matches.filter(m=>Math.abs(x-m.gap)<.001)});
          return x;
        };
      }
      trafficAudit?.observe(null,null,false);
      try{
        for(let f=0;f<60*(drainage?90:48);f++){
          observedFrame=f;
          if(sampleFrame())for(const o of vehicles)readings.delete(o);
          const before=snapshot(),already=handed;
          const rival=crossingTraffic?.rival;
          const rivalBefore=rival?.pos.clone();
          if(rival&&crossingTraffic.launched===null&&T>=2){
            crossingTraffic.launched=T;
            Object.assign(rival,{mode:'route',driver:true,ruaLocal:true,route:crossingTraffic.route,ri:0,routeSpeed:4.3});
          }
          const obs=obstruction?.obstacle, old=obs?.pos.clone();
          if(obs&&obstruction.hold>=360){
            obstruction.releasedAt??=T;
            obs.mode='qa-traffic-manual'; // não é IA de rota nem posse do piloto
            const move=Math.hypot(obs.pos.x-obstruction.target.x,obs.pos.z-obstruction.target.z);
            if(move>=obstruction.clearAt)obstruction.clearT??=T;
            const trying=move<obstruction.clearAt;
            const dx=-Math.sin(obs.heading),dz=-Math.cos(obs.heading);
            const clear=!downstream||trafficCanMove(obs,obs.pos.x+dx*.8,obs.pos.z+dz*.8,obs.heading);
            const thr=trying&&clear?Math.min(1,Math.max(0,(4-obs.speed)*.4)):0;
            driveCar(obs,thr,0,!trying||!clear,dt);
          }
          T+=dt;updateTrafficLights(dt);updateVehicles(dt);
          if(campaign){
            campaignStats=Marco9Campaign.report();
            if(campaignStats.owner?.v===v)owned=true;
            if(crossingTraffic&&owned){
              const c=crossingTraffic, live=campaignStats.owner, s=c.along(rival.pos), h=vLen(rival)/2;
              if(s+h>=-2)c.rivalEnters??=T;
              if(s-h>=6)c.rivalClears??=T;
              if(s-h>=36)c.downstreamAt??=T;
              if(c.launched!==null){
                if(rival.ri<c.maxIndex)c.indexRegressions++;
                c.maxIndex=Math.max(c.maxIndex,rival.ri);
              }
              if(live?.v===v&&live.station+vLen(v)/2>=live.entry)c.entryAt??=T;
              if(live?.v===v&&live.reason==='priorityStops'&&rival.speed>.65&&s<0)c.priorityFrames++;
              if(live?.v===v&&c.rivalEnters!==null&&c.rivalClears===null&&c.entryAt===null&&Math.abs(v.speed)<.2)c.waitingFrames++;
              if(trafficOffRoad(rival,rival.pos.x,rival.pos.z,rival.heading)){
                c.rivalOff++;
                c.firstRivalOff??={t:T,x:rival.pos.x,z:rival.pos.z,heading:rival.heading,speed:rival.speed,
                  next:rival.route?.[rival.ri],pilotReason:live?.reason??null,
                  near:vehicles.filter(o=>o!==rival&&Math.hypot(o.pos.x-rival.pos.x,o.pos.z-rival.pos.z)<8)
                    .map(o=>({type:o.type,mode:o.mode,x:o.pos.x,z:o.pos.z,speed:o.speed}))};
              }
              if(carCircles(rival).some(p=>colliders.some(o=>circleAABB(p.x,p.z,1.05,o))))c.rivalStatic++;
              if(vehicles.some(o=>o!==rival&&trafficOverlap(rival,rival.pos.x,rival.pos.z,rival.heading,o)>.03))c.rivalContacts++;
              c.rivalMaxStep=Math.max(c.rivalMaxStep,Math.hypot(rival.pos.x-rivalBefore.x,rival.pos.z-rivalBefore.z));
            }
            if(obstruction&&owned){
              const live=campaignStats.owner;
              const stopped=live?.v===v&&Math.abs(v.speed)<.1&&live.reason==='exitStops';
              if(obstruction.hold<360){
                if(stopped)obstruction.exitFrames++;
                const beforeEntry=live?.v===v&&live.station+vLen(v)/2<live.entry;
                const {target}=obstruction;
                // Prova independente do motivo de arbitragem: avançar até
                // a pose na guia da saída encostaria na picape estacionada.
                const blockerOnGuide=drainage&&obs.mode==='parked'&&vehicles.includes(obs)&&
                  Math.abs(obs.speed)<.1&&trafficOverlap(v,target.x,target.z,target.heading,obs)>.03;
                // Faixa de observação da margem de 3,5 m, não tolerância de invasão.
                const stopWithBlocker=blockerOnGuide&&beforeEntry&&
                  live.entry-live.station-vLen(v)/2<=4.5&&Math.abs(v.speed)<.1&&!!live.reason;
                if((drainage&&stopWithBlocker)||(!drainage&&stopped))obstruction.stopAt??=snapshot();
                if(obstruction.stopAt){
                  if(stopWithBlocker){
                    obstruction.stoppedWithBlocker++;
                    obstruction.holdReasons[live.reason]=(obstruction.holdReasons[live.reason]??0)+1;
                  }
                  obstruction.hold++;
                  obstruction.creep=Math.max(obstruction.creep,Math.hypot(v.pos.x-obstruction.stopAt[0],v.pos.z-obstruction.stopAt[1]));
                }
                if(live?.v===v&&live.station+vLen(v)/2>=live.entry)obstruction.violation++;
                if(Math.abs(obstruction.follower.speed)<.23&&Math.hypot(obstruction.follower.pos.x-v.pos.x,obstruction.follower.pos.z-v.pos.z)<10)
                  obstruction.followerWait++;
                const f=obstruction.follower;
                if((f.pos.x-v.pos.x)*Math.sin(v.heading)+(f.pos.z-v.pos.z)*Math.cos(v.heading)<-.15)obstruction.followerPass++;
              }
              if(trafficOffRoad(obs,obs.pos.x,obs.pos.z,obs.heading))obstruction.blockerOff++;
              if(vehicles.some(o=>o!==obs&&trafficOverlap(obs,obs.pos.x,obs.pos.z,obs.heading,o)>.03))obstruction.obstacleContact++;
              obstruction.maxMove=Math.max(obstruction.maxMove,Math.hypot(obs.pos.x-old.x,obs.pos.z-old.z));
            }
            const live=campaignStats.owner;
            if(withdraw&&owned&&!disabled&&live?.v===v&&
               (earlyWithdraw||live.station>live.entry+.75&&live.station<live.exit-.5)){
              atDisable={station:live.station,entry:live.entry,exit:live.exit,pose:snapshot(),wet};
              document.querySelector('#marco9Campaign button').click();
              disabled=true;
            }
            if(rearm?.at&&already&&v.ri>=binding.step.start&&v.ri<binding.step.end){
              rearm.samePassage++;
              const q=LaneExpansion.qualify(graph,v,records,world,{enabled:true});
              const g=q&&LaneDriving.create(v,q.network,[q.binding.entry.id,q.binding.exit.id],5,true);
              if(q&&g&&q.binding.step===binding.step&&Marco9Return.bindExisting(v,g,q.binding)){
                rearm.eligible++;
                if(campaignStats.wanted&&!campaignStats.owner&&campaignStats.acquired===1)rearm.stillBlocked++;
              }
            }
            if(campaignStats.last?.kind===(withdraw&&earlyWithdraw?'withdrawn':'returned')&&owned){
              if(!handed){
                handbackPose=snapshot();
                if(rearm){
                  rearm.at={t:T,ri:v.ri};
                  document.querySelector('#marco9Campaign button').click();
                  await new Promise(resolve=>setTimeout(resolve,0));
                  campaignStats=Marco9Campaign.report();
                }
              }
              else if(withdraw){
                afterOffFrames++;
                offTravel=Math.hypot(v.pos.x-handbackPose[0],v.pos.z-handbackPose[1]);
              }
              if(!handed&&obstruction)obstruction.returnT=T;
              handed=true;zeroJump=campaignStats.last.noJump;
            }
          }
          trafficAudit?.observe(driver.telemetry.station,driver.telemetry.reason,handed);
          if(!owned)break;
          maxStep=Math.max(maxStep,Math.hypot(v.pos.x-before[0],v.pos.z-before[1]));
          if(already&&++afterFrames>(priorityCase?600:150))break;
          const a=vLen(v)/2,b=vHalfW(v),fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
          let outside=false;
          for(let i=0;i<=12&&!outside;i++)for(let j=0;j<=6;j++){
            const l=-a+i*a/6,s=-b+j*b/3;
            if(!trafficRoad(v.pos.x+fx*l-fz*s,v.pos.z+fz*l+fx*s)){outside=true;break;}
          }
          if(outside){off++;firstOff??={t:T,pose:snapshot(),handed};forensic?.record();}
          if(vehicles.some(o=>o!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03))contacts++;
          if(carCircles(v).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))staticHit++;
          if(v.route!==originalRoute||(!handed&&v.ri!==originalIndex))overtake++;
          if(f%120===0){
            const live=campaignStats?.owner;
            const local=(dispute||tracingPriority)?vehicles.filter(o=>o!==v&&(o===rival||Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z)<31||
              tracingPriority&&Math.hypot(o.pos.x-rival.pos.x,o.pos.z-rival.pos.z)<26))
              .map(o=>({type:o.type,id:identify(o),mode:o.mode,role:o===rival?'preferencial':o===obs?'saida':o===obstruction?.follower?'fila':'ambiente',
                x:o.pos.x,z:o.pos.z,speed:o.speed,yaw:o.heading,decision:trace?readings.get(o):undefined,
                a:trace?NODES[o.A]:undefined,b:trace?NODES[o.B]:undefined,wp:trace?(o.wp?.[0]??o.route?.[o.ri]):undefined,
                wait:trace?o.wait:undefined,signal:trace?TL.t%20:undefined,
                closest:trace?vehicles.filter(p=>p!==o&&Math.hypot(p.pos.x-o.pos.x,p.pos.z-o.pos.z)<12)
                  .map(p=>({id:vehicles.indexOf(p),dx:p.pos.x-o.pos.x,dz:p.pos.z-o.pos.z,type:p.type})):undefined})):undefined;
            prior.push({t:T,station:campaign?live?.station??null:driver.telemetry.station,
              reason:campaign?live?.reason??null:driver.telemetry.reason,pose:snapshot(),pilot:tracingPriority?{id:identify(v),...readings.get(v)}:undefined,local});
          }
        }
      }finally{
        if(!campaign)aiRoute=original;
        if(trace)({aiCiv,driveTraffic,giveWayAtGrid,trafficYield,trafficSpeedInQueue,trafficGap,lightStop,tr2Restart}=legacy);
        control.unregister(v);
      }
      return {map,weather,ambient,population,probes,admitted:true,label,type:v.type,trim,proofKey,gate,size:[vLen(v),2*vHalfW(v)],
        handed,zeroJump,owned,wrongHeading,contacts,off,firstOff,staticHit,maxStep,afterFrames,overtake,
        ...(forensic?{forensic:forensic.report}:{}),
        ...(trafficAudit?{trafficAudit:trafficAudit.report}:{}),
        sameSave:saved===localStorage.getItem('santaesperanca_save_v1'),
        routeKept:v.route===originalRoute,handoff:state.handoff,prior,restarts:tracingPriority?restarts:undefined,
        campaign:campaignStats&&{...campaignStats,owner:!!campaignStats.owner},disabled,atDisable,offTravel,afterOffFrames,earlyWithdraw,...(rearm?{rearm}:{}),
        crossingTraffic:crossingTraffic&&Object.fromEntries(Object.entries({...crossingTraffic,
          distance:crossingTraffic.along(crossingTraffic.rival.pos),
          present:vehicles.includes(crossingTraffic.rival),sameRivalRoute:crossingTraffic.rival.route===crossingTraffic.route,
        }).filter(([k])=>!['rival','route','along'].includes(k))),
        obstruction:obstruction&&Object.fromEntries(Object.entries({...obstruction,
          distance:Math.hypot(obstruction.obstacle.pos.x-obstruction.target.x,obstruction.obstacle.pos.z-obstruction.target.z),
          present:vehicles.includes(obstruction.obstacle)&&vehicles.includes(obstruction.follower),
          followerProgress:Math.hypot(obstruction.follower.pos.x-obstruction.behind.x,obstruction.follower.pos.z-obstruction.behind.z),
        }).filter(([k])=>k!=='obstacle'&&k!=='follower'))};
    },{map,weather,ambient,rounded,sentinel,bicaTrace,bicaAmbient,bicaTrim,bicaOffset,qualified,proof,campaign,withdraw,withdrawBefore,withdrawTurn,rearmBefore,dispute,trace,downstream,drainage,priorityCase,continuous,transition,reentry,naturalTravel,keyboard,sameCar,missionCase});
    if(keyboard&&result.admitted){
      await page.keyboard.press('f');
      const entry=await page.evaluate(()=>marco9KeyboardQA.entry());
      const stage=(frames,afterExit=false)=>page.evaluate(([frames,afterExit])=>marco9KeyboardQA.step(frames,afterExit),[frames,afterExit]);
      const withKeys=async (commands,frames)=>{
        for(const key of commands)await page.keyboard.down(key);
        try{return await stage(frames);}
        finally{for(const key of commands.slice().reverse())await page.keyboard.up(key);}
      };
      const accelerate=await withKeys(['w'],sameCar?22:44);
      const steer=await withKeys(['w','a'],9);
      const coast=await stage(12);
      const brake=await withKeys(['s','Space'],sameCar?8:14);
      const neutral=await stage(32);
      await page.keyboard.press('f');
      await stage(600,true);
      result={...result,entry,accelerate,steer,coast,brake,neutral,...await page.evaluate(()=>marco9KeyboardQA.finish())};
    }
    if(missionCase&&result.admitted){
      const state=()=>page.evaluate(full=>{
        const raw=localStorage.getItem('santaesperanca_save_v1'),d=JSON.parse(raw);
        const r=typeof Marco9Campaign==='undefined'?null:Marco9Campaign.report();
        return {raw,parsed:{money:d.money,story:d.story,map:d.map,sideDone:d.sideDone,car:d.car,
            missionStored:Object.hasOwn(d,'mission'),progress:d.st},
          actual:{money,story,map:curMap,sideDone,car:myCar&&{type:myCar.type,color:myCar.color,up:{...myCar.up}},
            progress:ST,mission:mission?.def.key??null,started,owned:myCar?.owned,present:vehicles.includes(myCar)},
          pilot:r&&{wanted:r.wanted,acquired:r.acquired},
          ...(full?{ambient:Marco9Ambient.enabled,circuits:Marco9Ambient.report().map(([v])=>v.type)}:{})};
      },full);
      // O evento do navegador usa o manipulador real de pausa. O clique abaixo é no botão visível.
      await page.evaluate(()=>{uiClosedAt=performance.now()-1000;document.dispatchEvent(new Event('pointerlockchange'));});
      await page.getByRole('button',{name:/Salvar jogo/}).click();
      const savedState=await state();
      const continueGame=async ()=>{
        await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
        await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
        return state();
      };
      await page.reload({waitUntil:'domcontentloaded',timeout:80000});
      const optInReload=await continueGame();
      await page.goto(url+'/?marco9=legado',{waitUntil:'domcontentloaded',timeout:80000});
      const standardReload=await continueGame();
      result={...result,savedState,optInReload,standardReload};
    }
    cases.push(result);
    if(missionCase)console.log(JSON.stringify({map,weather,admitted:result.admitted,waiting:result.waiting,board:result.board,
      delivery:result.delivery,off:result.off,contacts:result.contacts,staticHit:result.staticHit,handoff:result.handoff,
      afterReload:result.standardReload?.actual.mission,money:result.money}));
    else if(keyboard)console.log(JSON.stringify(result));
    else if(transition)console.log(JSON.stringify({...result,probes:result.probes.length}));
    else console.log(JSON.stringify({map,weather,ambient,admitted:result.admitted,label:result.label,type:result.type,
      off:result.off,contacts:result.contacts,handed:result.handed,trim:result.trim,probes:result.probes.length,obstruction:result.obstruction,crossingTraffic:result.crossingTraffic}));
  }
  await fs.writeFile(path.join(artifacts,`marco9-entrega-${seed}-${ambient?'ambiente':'dirigido'}${rounded?'-arredondada':''}${sentinel?'-sentinela':''}${bicaTrace?'-rastro-bica':''}${bicaTrim===null?'':'-recuo-'+bicaTrim}${bicaOffset===null?'':'-vies-'+Math.abs(bicaOffset)}${campaign?withdraw?'-retirada':dispute?'-saida-ocupada':priorityCase?'-preferencia':'-campanha':qualified?'-qualificada':''}${withdrawBefore?'-antes':''}${withdrawTurn?'-curva':''}${rearmBefore?'-religar':''}${full?'-completa':''}${missionCase?'-missao-save':''}${keyboard?(sameCar?'-teclado-mesmo-carro':'-teclado-outro-carro'):''}${transition?'-transicao':''}${reentry?'-readmissao':''}${naturalTravel?'-viagem-natural':''}${continuous?'-continua':''}${trace?'-rastro':''}${downstream?'-jusante-livre':''}${drainage?'-escoamento':''}.json`),
    JSON.stringify({seed,ambient,cases,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  if(missionCase){
    assert.equal(cases.length,2);
    for(const c of cases){
      assert(c.admitted&&c.waiting.timed&&c.waiting.beacons&&c.waiting.time>10&&c.waiting.time<60,JSON.stringify(c));
      assert(c.weather?c.waiting.wet>.05:c.waiting.wet===0);
      assert.match(c.waiting.objective,/Pegue o passageiro 1\/3/);
      assert(c.board.owner&&c.board.samePassenger&&c.board.inCar&&c.board.hidden&&c.board.stage==='drive'&&
        !c.board.arrow&&Math.abs(c.countdown-.2)<1e-7,JSON.stringify(c));
      assert.match(c.board.objective,/Leve o passageiro/);
      assert(c.delivery.owner&&c.delivery.left&&c.delivery.fare===c.delivery.expectedPay&&c.delivery.fare>250&&
        c.delivery.count===1&&c.delivery.stage==='car'&&c.activeStill,JSON.stringify(c));
      assert(c.beforeManualSave&&c.sameStory&&c.playerControl&&c.route&&c.off+c.contacts+c.staticHit===0&&c.maxStep<.25,JSON.stringify(c));
      assert(c.acquired===1&&c.returned===1&&c.released===0&&c.handoff.noJump&&c.handoff.sameRoute,JSON.stringify(c));
      const {savedState:s,optInReload:a,standardReload:b}=c;
      assert(s.raw!==save&&s.actual.mission==='taxi'&&!s.parsed.missionStored&&s.parsed.map==='porto',JSON.stringify(c));
      assert.equal(s.parsed.story,c.story);assert.equal(s.parsed.money,c.money);
      assert.deepEqual(s.parsed.sideDone,{race:true});
      assert.deepEqual(s.parsed.car,{...JSON.parse(save).car,livery:null});
      assert.deepEqual(s.parsed.progress,s.actual.progress);
      assert.deepEqual(a.pilot,{wanted:false,acquired:0});assert.equal(b.pilot,null);
      if(full){
        for(const t of [s,a]){assert.equal(t.ambient,true);assert.deepEqual(t.circuits,['pickup','fusca']);}
        assert.equal(b.ambient,false);assert.deepEqual(b.circuits,[]);
      }
      for(const t of [a,b]){
        assert.equal(t.raw,s.raw);assert.equal(t.actual.mission,null);
        assert(t.actual.started&&t.actual.owned&&t.actual.present,JSON.stringify(c));
        for(const key of ['money','story','map','sideDone','progress'])assert.deepEqual(t.actual[key],s.parsed[key]);
        const {livery,...car}=s.parsed.car;assert.deepEqual(t.actual.car,car);
      }
    }
    return;
  }
  if(keyboard){
    assert.equal(cases.length,2);
    for(const c of cases){
      const {entry,accelerate,steer,coast,brake,neutral}=c;
      assert(c.admitted&&entry.car&&entry.ownerStill&&entry.mode==='player'&&!entry.auto&&entry.displacement===0,JSON.stringify(c));
      assert(c.weather?c.committed.wet>.05:c.committed.wet===0);
      assert.deepEqual(accelerate.commands,['1,0,0']);assert(accelerate.dist>.7&&accelerate.speed>2);
      assert.equal(accelerate.count,sameCar?22:44);
      assert(accelerate.owner!==sameCar,JSON.stringify(c));
      assert.deepEqual(steer.commands,['1,1,0']);assert(steer.yaw>.045&&steer.count===9);
      assert.deepEqual(coast.commands,['0,0,0']);assert(coast.speed<steer.speed);
      assert.deepEqual(brake.commands,['-1,0,1']);assert(brake.speed<coast.speed-1);
      assert.deepEqual(neutral.commands,['0,0,0']);assert.deepEqual(neutral.keys,[false,false,false,false]);
      assert(neutral.speed<12&&c.carExited&&c.sameState&&c.sameSave&&c.keep&&c.route&&c.actorsPresent&&c.wanted,JSON.stringify(c));
      assert(c.manualOwner+c.wrongOwner+c.contacts+c.staticHit+c.off===0&&c.maxStep<.25,JSON.stringify(c));
      assert(c.acquired===1&&(sameCar?c.released===1&&c.returned===0:c.released===0&&c.returned===1&&c.last.noJump&&c.last.sameRoute),JSON.stringify(c));
    }
    return;
  }
  if(transition){
    assert(cases.length===2);
    for(const c of cases){
      assert(c.admitted&&c.arrived&&(c.kind!=='interior'||c.back)&&c.sameState&&c.sameSave&&c.present&&c.originalRoute,JSON.stringify(c));
      assert(c.oldCompletion?.noJump&&c.oldCompletion.sameRoute&&c.earlyFallback===0&&c.fallbackDuringLease===0&&
        !c.remain&&c.foreignDuringInterior===0&&c.off+c.contacts===0&&c.maxStep<.25,JSON.stringify(c));
      if(reentry){
        const q=c.readmission;
        if(naturalTravel&&c.kind==='viajar'){
          const d=q?.dispute,n=d?.natural;
          assert(q?.present&&q.newActor&&q.activeMap&&q.sameRoute&&q.map==='vila'&&n&&
            q.off+q.contacts+q.staticHit===0&&q.maxStep<.25&&n.residents>0&&
            n.residentsMissing+n.residentRoutesChanged===0&&d.unknownEvents+d.overlappingLeases===0,
            'Não foi possível acompanhar o popular e seus vizinhos sem interferência.');
          assert.deepEqual(n.afterOrigin,{acquired:0,returned:1},'A amostra deve começar antes da primeira posse em Vila.');
          assert(!q.initialOwner&&d.trackedFrames===n.frameLimit&&d.delta.acquired===d.leases.length&&
            d.delta.returned===d.leases.length&&d.delta.released+d.delta.withdrawn===0&&d.leases.length>=2);
          const targetLeases=d.leases.filter(l=>l.actor.id===n.initialTarget.id);
          assert(targetLeases.length>0&&targetLeases.every(l=>n.windows.some(w=>w.reason==='livre'&&w.tookAt===l.started)),
            'Toda tomada do popular deve vir de janela física livre e observada.');
          for(const lease of d.leases)assert(lease.actor.map==='vila'&&lease.actor.registered&&lease.actor.qualified&&
            lease.off+lease.contacts+lease.staticHit+lease.foreign+lease.routeChanged+lease.legacy===0&&lease.maxStep<.25&&
            lease.released?.kind==='returned'&&lease.released.noJump&&lease.released.sameRoute,
            JSON.stringify(lease));
          assert(q.ownerAt!==null&&q.finished?.noJump&&q.finished.sameRoute,
            'O popular residente não completou a readmissão natural; consultar disputa/voltas no JSON.');
          continue;
        }
        assert(q?.present&&q.newActor&&q.activeMap&&q.map==='vila'&&q.ownerAt!==null&&q.finished?.noJump&&
          q.finished.sameRoute&&q.sameRoute&&q.wrongOwner+q.off+q.contacts+q.staticHit===0&&q.maxStep<.25&&
          q.acquiredDelta===(q.initialOwner?0:1),JSON.stringify(c));
        if(c.kind==='interior')assert(q.stopInterior.eligibleBefore&&q.stopInterior.eligibleAfter&&
          q.stopInterior.noOwner&&q.stopInterior.acquired===0&&!q.initialOwner,JSON.stringify(c));
      }
    }
    return;
  }
  if(diagnostics||(trace&&!drainage&&!priorityCase))return;
  if(sentinel){
    // Contraprova: passar no esboço geométrico NÃO autoriza habilitar
    // essa ligação. O ensaio com a física acusa o erro.
    assert.equal(cases.length,2);
    if(bicaTrim===null)assert(cases.every(c=>c.admitted&&c.off>0&&c.firstOff&&c.sameSave&&!c.gate.enabled),JSON.stringify(cases));
    else assert(cases.every(c=>!c.admitted||c.trim===bicaTrim&&c.sameSave&&!c.gate.enabled),
      'A comparação forçada não pode habilitar a Bica ou modificar o save');
    if(bicaOffset!==null)for(const c of cases.filter(c=>c.admitted)){
      assert(c.probes.at(-1).alternates.some(a=>a.accepted&&a.audit.samples>0&&a.audit.off===0&&a.audit.solid===0));
    }
    if(bicaAmbient)for(const c of cases){
      const a=c.trafficAudit;
      assert(a?.originalActorsPresent&&a.othersUnmoved&&a.vehiclesBefore===a.vehiclesAtFixture&&
        a.walkersBefore===a.walkersAtFixture&&a.initialOverlaps.length===0,
        'Ensaio inválido: população alterada ou fixture inicialmente ocupada');
      assert(a.vehiclesBefore>1&&a.framesInCurve>0&&a.returnedAt>0,
        'É necessário completar a curva, não apenas estacionar entre residentes');
    }
    if(bicaOffset===-.3)for(const c of cases){
      assert(c.admitted&&c.type==='popular'&&c.handed&&c.zeroJump&&c.owned&&c.routeKept&&c.wrongHeading&&
        c.sameSave&&c.overtake===0&&c.off+c.contacts+c.staticHit===0&&c.maxStep<.25&&c.afterFrames>=150,
        'Regressão na entrega da variante de 30 cm');
      assert(c.forensic.lanes.entry.direction===1&&c.forensic.lanes.exit.direction===-1);
    }
    if(bicaTrace)for(const c of cases.filter(c=>c.admitted)){
      const f=c.forensic;
      assert(f.staticAudit.samples>0&&f.violations.length===c.off&&f.violations.every(v=>v.outside.length>0),
        'Rastro não explica todos os quadros reprovados');
    }
    return;
  }
  if(qualified){
    assert(cases.length===(withdraw||dispute||priorityCase?2:6)&&cases.every(c=>c.admitted&&Object.values(c.gate).every(Boolean)),
      'As três cidades devem passar seco/chuva e recusar candidato não qualificado');
  }
  assert(cases.some(c=>c.admitted),'É preciso testar entregas reais, não só recusas');
  if(rounded)assert(cases.every(c=>c.admitted)&&cases.filter(c=>c.map==='sertao').every(c=>c.type==='pickup'&&c.trim!==null),
    'Os recortes de Porto e da picape em São Bento precisam rodar, não só passar por exclusão');
  for(const c of cases.filter(c=>c.admitted)){
    if(campaign)assert(c.campaign.acquired===1&&(withdraw?
      c.disabled&&c.campaign.wanted===rearmBefore&&!c.campaign.owner&&(c.earlyWithdraw?c.campaign.withdrawn===1:c.campaign.returned===1):c.campaign.returned===1),JSON.stringify(c));
    if(rearmBefore){
      assert(c.rearm.at&&c.rearm.samePassage>0&&c.rearm.eligible>=10&&
        c.rearm.stillBlocked===c.rearm.eligible,'Retomou o mesmo trecho sem sair dele ou a janela não foi testada');
    }
    if(withdrawBefore||withdrawTurn){
      const d=c.atDisable;
      assert(d&&(withdrawBefore?d.station<d.entry:d.station>d.entry+.75&&d.station<d.exit-.5),JSON.stringify(c));
      assert((c.weather?d.wet>.05:d.wet===0)&&c.afterOffFrames>=150&&c.offTravel>.5&&c.campaign.released===0,JSON.stringify(c));
    }
    assert(c.handed&&c.zeroJump&&c.owned&&c.wrongHeading&&c.routeKept&&c.sameSave,JSON.stringify(c));
    if(priorityCase){
      const q=c.crossingTraffic;
      if(continuous)assert(q.indexRegressions===0&&q.downstreamAt>q.rivalClears&&q.length>200,JSON.stringify(c));
      assert(q.present&&q.sameRivalRoute&&q.lateral>.7&&q.priorityFrames>0&&q.waitingFrames>=60&&
        q.rivalEnters>q.launched&&q.rivalClears>q.rivalEnters&&q.entryAt>q.rivalClears&&
        q.rivalOff+q.rivalStatic+q.rivalContacts===0&&q.rivalMaxStep<.25&&q.distance>12,JSON.stringify(c));
    }
    if(dispute){
      const o=c.obstruction;
      if(drainage)assert(o.stoppedWithBlocker===360&&Number.isFinite(o.releasedAt)&&
        o.releasedAt<o.clearT&&o.clearT<o.returnT,JSON.stringify(c));
      else assert(o.exitFrames>=(ambient?1:360),JSON.stringify(c));
      assert(o.present&&o.hold===360&&o.distance>(downstream?o.clearAt-.5:12)&&o.maxMove<.15&&o.violation===0&&o.creep<.12&&
        o.followerWait>60&&o.followerPass===0&&o.followerProgress>5&&o.blockerOff+o.obstacleContact===0,JSON.stringify(c));
    }
    assert(c.contacts+c.off+c.staticHit+c.overtake===0&&c.afterFrames>=120&&c.maxStep<.25,JSON.stringify(c));
  }
};
