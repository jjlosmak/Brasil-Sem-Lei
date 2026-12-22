'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

// A instrumentação existe só na resposta HTTP local de QA. Os mesmos
// predicados continuam decidindo; não alteramos o arquivo servido no jogo.
function traceBind(source){
  const start=source.indexOf('  function bindExisting('),end=source.indexOf('  function nextTarget(',start);
  assert(start>=0&&end>start,'bindExisting mudou de forma; revise a sonda');
  let bind=source.slice(start,end);
  const replace=(needle,value)=>{
    assert.equal(bind.split(needle).length,2,'Predicado do encaixe mudou: '+needle);
    bind=bind.replace(needle,value);
  };
  replace('binding.route!==v.route || binding.index!==v.ri) return null;',
    "binding.route!==v.route || binding.index!==v.ri) {window.marco9BindRecord?.('ator_ou_itinerario',v);return null;}");
  replace('if(!crossing || !LaneDriving.routeFits(v,guide.points,.85)) return null;',
    "if(!crossing || !LaneDriving.routeFits(v,guide.points,.85)) {window.marco9BindRecord?.(crossing?'contorno_da_guia':'cruzamento',v);return null;}");
  replace('Math.abs(wrapAng(v.heading-approach.heading))>.22 || trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)) return null;', `
       Math.abs(wrapAng(v.heading-approach.heading))>.22 || trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)) {
      if(window.marco9BindRecord){
        const brakeRoom=Math.max(7,v.speed**2/(4*scale)+3);
        const yaw=approach&&Math.abs(wrapAng(v.heading-approach.heading));
        const offRoad=trafficOffRoad(v,v.pos.x,v.pos.z,v.heading);
        const gates={semProjecao:!approach||!target,poseLateral:approach?.error>.55,alvoLateral:target?.error>.40,
          alvoAtras:ahead<.25,alvoDistante:ahead>6,frenagem:remaining<brakeRoom,foraDaJanela:remaining>28,
          rumo:yaw>.22,foraDaPista:offRoad>0};
        window.marco9BindRecord('aproximacao',v,{gates,remaining,brakeRoom,scale,ahead,yaw,offRoad,
          approachError:approach?.error,targetError:target?.error,station:approach?.station,entry:crossing.entry});
      }
      return null;
    }`);
  replace('if(!aim)return null;', "if(!aim){window.marco9BindRecord?.('sem_tangente_saida',v);return null;}");
  replace('if(first<0 || endStraight-first<3 || along(route[endStraight-2])<vLen(v)/2+3) return null;',
    "if(first<0 || endStraight-first<3 || along(route[endStraight-2])<vLen(v)/2+3) {window.marco9BindRecord?.('janela_saida',v);return null;}");
  replace('if(straight.some(p=>Math.abs(across(p))>.25))return null;',
    "if(straight.some(p=>Math.abs(across(p))>.25)) {window.marco9BindRecord?.('reta_saida',v);return null;}");
  replace('return {plan,crossing,index,handoff:null};',
    `if(window.marco9BindRecord)window.marco9BindRecord('aceito',v,{remaining,brakeRoom:Math.max(7,v.speed**2/(4*scale)+3),
      scale,ahead,yaw:Math.abs(wrapAng(v.heading-approach.heading)),approachError:approach.error,targetError:target.error,
      station:approach.station,entry:crossing.entry});
    return {plan,crossing,index,handoff:null};`);
  return source.slice(0,start)+bind+source.slice(end);
}

function traceLegacy(source){
  const replace=(needle,value)=>{
    assert.equal(source.split(needle).length,2,'Cálculo da fila mudou: '+needle);
    source=source.replace(needle,value);
  };
  replace('if(lat<wo+wv+(panic?0:0.25))gap=Math.min(gap,ah-Lo*(1-da)-vHalfW(o)*da-Lv);',
    `if(lat<wo+wv+(panic?0:0.25)){
      const distance=ah-Lo*(1-da)-vHalfW(o)*da-Lv;
      if(distance<gap)window.marco9LegacyGap?.(v,'veiculo',o,ah,lat,distance);
      gap=Math.min(gap,distance);
    }`);
  replace('const ped=(x,z,r)=>{','const ped=(x,z,r,actor)=>{');
  replace('if(Math.abs(rx*fz-rz*fx)<wv+r)gap=Math.min(gap,ah-Lv-r);',
    `const lat=Math.abs(rx*fz-rz*fx);
    if(lat<wv+r){
      const distance=ah-Lv-r;
      if(distance<gap)window.marco9LegacyGap?.(v,actor===player?'jogador':'pedestre',actor,ah,lat,distance);
      gap=Math.min(gap,distance);
    }`);
  replace('ped(player.pos.x,player.pos.z,0.6);','ped(player.pos.x,player.pos.z,0.6,player);');
  replace('ped(p.pos.x,p.pos.z,0.5);','ped(p.pos.x,p.pos.z,0.5,p);');
  replace('if(z<-151&&v.pos.z>=-151&&ladIn(x,z)&&hillHasTraffic(v))return false;',
    "if(z<-151&&v.pos.z>=-151&&ladIn(x,z)&&hillHasTraffic(v)){window.marco9LegacyMove?.(v,'ladeira',x,z,h);return false;}");
  replace('if(outside&&outside>=trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))return false;',
    "if(outside&&outside>=trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)){window.marco9LegacyMove?.(v,'pista',x,z,h,{outside});return false;}");
  replace('if(next>=current-.0001)return false;',
    "if(next>=current-.0001){window.marco9LegacyMove?.(v,'colisor',x,z,h,{next,current});return false;}");
  replace('if(next>current+.001&&!separating)return false;',
    "if(next>current+.001&&!separating){window.marco9LegacyMove?.(v,'veiculo',x,z,h,{next,current},o);return false;}");
  return source;
}

// Contraprova de uma variável: conserva circuito, tipos, posições e alvo.
function alignLegacySpawn(source){
  const original="const v=spawnVehicle({x:p.x,z:p.z,heading:i<3?Math.PI/2:-Math.PI/2,mode:'route',type:t});";
  assert.equal(source.split(original).length,2,'spawnSertaoLife mudou; revise a contraprova');
  return source.replace(original,
    "const q=R[(i+1)%R.length];const v=spawnVehicle({x:p.x,z:p.z,heading:Math.atan2(p.x-q.x,p.z-q.z),mode:'route',type:t});");
}

module.exports=async function natural(first,url,artifacts){
  const seed=Number(process.env.BSL_QA_SEED??20261203),seconds=Number(process.env.BSL_QA_SECONDS??30);
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  const bicaBlocked=process.env.BSL_QA_BICA_BLOCKED==='1';
  const bicaRepeat=process.env.BSL_QA_BICA_REPEAT==='1';
  assert(Number.isInteger(seconds)&&seconds>=10&&seconds<=(bicaRepeat?150:120));
  const allMaps=['porto','vila','sertao'],maps=process.env.BSL_QA_MAPS?.split(',')??allMaps;
  assert(maps.length&&new Set(maps).size===maps.length&&maps.every(m=>allMaps.includes(m)));
  const trace=process.env.BSL_QA_BIND_TRACE==='1';
  const served=trace&&traceBind(await fs.readFile(path.join(__dirname,'../js/marco9-return.js'),'utf8'));
  const tangent=process.env.BSL_QA_AMBIENT_TANGENT==='1';
  const margin=process.env.BSL_QA_AMBIENT_MARGIN==='1';
  const windows=margin||process.env.BSL_QA_AMBIENT_WINDOWS==='1';
  assert(!(tangent&&windows),'Escolha apenas uma sonda de curva');
  const ambientNative=process.env.BSL_QA_AMBIENT_NATIVE==='1';
  const ambientComplete=process.env.BSL_QA_AMBIENT_COMPLETE==='1';
  const openingAudit=process.env.BSL_QA_OPENING_AUDIT==='1';
  const rngTrace=process.env.BSL_QA_OPENING_RNG==='1';
  const pedestrianGuard=process.env.BSL_QA_AMBIENT_PED==='1';
  const guidePed=process.env.BSL_QA_GUIDE_PED==='1';
  const pedestrianAudit=guidePed||pedestrianGuard||process.env.BSL_QA_AMBIENT_PED_AUDIT==='1';
  assert(!guidePed||pedestrianGuard&&ambientComplete,'Proteção da guia exige prévia completa e gate original');
  assert(!rngTrace||openingAudit||ambientNative,'RNG exige auditoria nativa, sem substituição');
  assert(!pedestrianAudit||rngTrace&&(ambientNative||ambientComplete),'Proteção exige a prévia e registro de efeitos');
  const installRng=rngTrace&&require('./marco9-rng-observer.cjs').toString();
  const ambientOff=process.env.BSL_QA_AMBIENT_OFF==='1';
  const dense=process.env.BSL_QA_AMBIENT_DENSE==='1';
  const cross=process.env.BSL_QA_AMBIENT_CROSS==='1';
  const crossAt=Number(process.env.BSL_QA_CROSS_RELEASE??5);
  assert(!cross||ambientNative&&!dense&&seconds>=60&&Number.isFinite(crossAt)&&crossAt>=0&&crossAt<=12,
    'Disputa exige prévia nativa sem outro cenário e ao menos 60 s');
  assert(!dense||ambientNative&&seconds>=70,'Carga exige prévia nativa e ao menos 70 s');
  const peers=ambientNative||tangent||windows||process.env.BSL_QA_AMBIENT_PEERS==='1';
  const connected=peers||process.env.BSL_QA_AMBIENT_CYCLE==='1';
  const aligned=process.env.BSL_QA_LEGACY_ALIGN==='1';
  assert(!(connected&&aligned),'Escolha uma variante por rodada');
  assert(!connected||maps.length===1&&maps[0]==='sertao','Use o circuito conectado apenas em São Bento');
  assert(!aligned||maps.length===1&&maps[0]==='sertao','Use a contraprova apenas em São Bento');
  const startup=connected&&!ambientNative||aligned||process.env.BSL_QA_LEGACY_STARTUP==='1';
  const sertaoSource=aligned&&alignLegacySpawn(await fs.readFile(path.join(__dirname,'../js/sertao.js'),'utf8'));
  const legacy=startup||process.env.BSL_QA_LEGACY_TRACE==='1';
  assert(!(ambientNative||ambientComplete||openingAudit)||!legacy&&!trace&&!windows&&!tangent&&!ambientOff&&(!connected||ambientNative),'Teste sem substituir JS do jogo');
  assert(!openingAudit||(!ambientNative&&maps.every(m=>m!=='sertao')),'Paridade de abertura fora das rotas adaptadas de São Bento');
  assert(!ambientOff||!connected&&!legacy&&!trace,'Referência desativada sem substituir JS');
  const bicaNatural=process.env.BSL_QA_BICA_NATURAL==='1';
  assert(!bicaNatural||maps.join(',')==='vila'&&!connected&&!legacy&&!trace&&!ambientOff,'Bica exige Vila e observação sem modificar o cenário');
  const bicaActive=process.env.BSL_QA_BICA_ACTIVE==='1';
  assert(!bicaActive||bicaNatural&&seconds>=50,'Auditoria da Bica com catálogo exige pelo menos 50 s');
  assert(!bicaBlocked||bicaActive&&!bicaRepeat&&seconds>=100,'Saída ocupada exige Bica ativa e 100 s');
  assert(!bicaRepeat||bicaActive&&seconds>=130,'Use ao menos 130 s para observar voltas completas com readmissão');
  const legacySource=legacy&&traceLegacy(await fs.readFile(path.join(__dirname,'../js/traffic.js'),'utf8'));
  const browser=first.context().browser(),cases=[],errors=[];
  for(const map of maps)for(const weather of [0,2]){
    const page=cases.length?await browser.newPage({viewport:{width:1280,height:800}}):first;
    page.on('pageerror',err=>errors.push(err.message));
    const save=JSON.stringify({story:5,money:1234,st:{intro:true},map});
    try{
      await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
        r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
      await page.addInitScript(({seed,save,rngTrace})=>{
        let s=seed;
        if(rngTrace){
          let n=0;
          Math.random=()=>{n++;return (s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;};
          window.qaMarco9Random={state:()=>[n,s]};
        }else Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
        requestAnimationFrame=()=>0;localStorage.setItem('santaesperanca_save_v1',save);
      },{seed,save,rngTrace});
      if(trace)await page.route(/\/js\/marco9-return\.js(?:\?|$)/,r=>
        r.fulfill({body:served,contentType:'text/javascript'}));
      if(legacy)await page.route(/\/js\/traffic\.js(?:\?|$)/,r=>
        r.fulfill({body:legacySource,contentType:'text/javascript'}));
      if(connected&&!ambientNative)await require('./marco9-ambient-cycle.cjs').install(page,{tangent,windows,margin});
      if(aligned)await page.route(/\/js\/sertao\.js(?:\?|$)/,r=>
        r.fulfill({body:sertaoSource,contentType:'text/javascript'}));
      await page.goto(url+(ambientComplete?'/?marco9=campanha-completa':'/?marco9=campanha'+(ambientNative?'&ambient=sertao':'')),{waitUntil:'domcontentloaded',timeout:80000});
      await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
      await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
      await page.getByRole('button',{name:'Ativar piloto de campanha'}).click();
      await page.waitForFunction(()=>Marco9Campaign.report().wanted,null,{polling:50,timeout:12000});
      const result=await page.evaluate(({map,weather,seconds,save,trace,legacy,startup,connected,peers,tangent,windows,margin,ambientNative,ambientComplete,openingAudit,installRng,pedestrianAudit,guidePed,ambientOff,dense,cross,crossAt,bicaNatural,bicaActive,bicaRepeat,bicaBlocked})=>{
        if(curMap!==map)throw Error('Continuar não abriu a cidade do save de teste');
        setWeather(weather,true);T=0;TL.t=0;
        const local=v=>regionOf(v.pos.x,v.pos.z)===map;
        const initial=vehicles.filter(local),stock=initial.filter(v=>v.ruaLocal&&v.mode==='route'&&v.driver);
        const origin=new Map(initial.map(v=>[v,v.pos.clone()])),initialCount=vehicles.length;
        const ambientSignature=()=>{
          const poses=vehicles.map(v=>[v.type,v.mode,v.pos.x,v.pos.z,v.heading,v.ri,v.routeSpeed,v.ruaLocal,
            !!v.driver,v.route===MAPS.sertao.route,v.route?.map(p=>[p.x,p.z,p.turn??false])]);
          const roads=Object.entries(RUAS).map(([city,list])=>[city,list.length]);
          return {poses,roads};
        };
        const offStart=ambientOff&&ambientSignature();
        const roster=vehicles.slice();
        const localSignature=()=>({
          roles:vehicles.map(v=>[v.type,v.mode,!!v.driver,regionOf(v.pos.x,v.pos.z)]),
          locals:ambientSignature().poses.filter((_,i)=>local(vehicles[i])),
          peds:peds.filter(local).map(p=>[p.pos.x,p.pos.z]),
          serviceRoute:MAPS.sertao.route
        });
        const opening=openingAudit?{enabled:Marco9Ambient.enabled,
          ambient:Marco9Ambient.report().map(([v])=>[v.type,regionOf(v.pos.x,v.pos.z)]),
          start:localSignature(),frames:[]}:null;
        const rng=installRng?new Function('return ('+installRng+')')()({map,rng:window.qaMarco9Random,measureFootprint:pedestrianAudit,measureGuide:guidePed}):null;
        const mapRoute=JSON.stringify(MAPS.sertao.route);
        const graph=LaneExpansion.live(map,{alignLegacy:true});
        const proofMap=new Map(Marco9CampaignProofs);
        const approvedEdges=new Set([...proofMap.keys()].map(k=>JSON.parse(k)).filter(k=>k[0]===map).map(k=>k[1]));
        const inventory=stock.map(v=>{
          const bound=[],edgeMatches=[],profileMatches=[];
          for(const leg of RUAS_LOOP_STEPS.get(v.route)??[]){
            // Sonda somente leitura: ri muda neste objeto de inspeção,
            // não no veículo que simula a rota.
            const candidate=Object.create(v);candidate.ri=leg.start+1;
            const b=LaneExpansion.binding(graph,candidate);
            if(!b)continue;
            const k=LaneExpansion.qualificationKey(graph,b,candidate);
            const item={entry:leg.inArc.road.name,exit:leg.outArc.road.name,edge:b.edge.id,profile:v.type};
            bound.push(item);
            if(approvedEdges.has(b.edge.id))edgeMatches.push(item);
            if(proofMap.has(k))profileMatches.push(item);
          }
          return {type:v.type,bound,edgeMatches,profileMatches,loop:RUAS_LOOP_STEPS.has(v.route)};
        });
        // Acompanha o NPC já presente. A decisão é sempre do catálogo
        // da campanha; a sonda não injeta prova nem substitui a guia.
        const bica=bicaNatural?(()=>{
          const board={junction:{x:-124,z:6020},initialWalkers:peds.length,actors:[]};
          const world={surfaceAt:({x,z})=>trafficRoad(x,z)?groundY(x,z):null,obstacles:colliders};
          const tracked=[];
          for(const v of stock){
            if(v.type!=='popular')continue;
            const route=v.route;
            for(const leg of RUAS_LOOP_STEPS.get(route)??[]){
              const end=leg.inArc.road.points.at(-1);
              if(leg.inArc.road.name!=='Descida da Bica'||leg.inArc.dir!==1||
                leg.outArc.road.name!=='Rua principal'||leg.outArc.dir!==-1||
                end.x!==board.junction.x||end.z!==board.junction.z)continue;
              const pose=()=>({t:T,ri:v.ri,x:v.pos.x,z:v.pos.z,speed:v.speed,heading:v.heading,mode:v.mode});
              const report={id:initial.indexOf(v),size:[vLen(v),2*vHalfW(v)],indices:[leg.start,leg.turn,leg.end],
                routeLength:route.length,initial:pose(),closest:null,firstApproach:null,firstCurve:null,firstPassed:null,
                sameRoute:true,frames:0,approachFrames:0,curveFrames:0,nearFrames:0,stopNearFrames:0,
                approachWithNeighbor:0,legacyCurveOutside:0,legacyCurveContacts:0,qaProbe:{bindingMissing:0,
                  geometryMissing:0,fitRejected:0,bindRejected:0,ready:0,firstReady:null,lastReject:null},samples:[]};
              board.actors.push(report);
              tracked.push({v,pose,leg,route,report,lastRi:v.ri,prepared:undefined});
            }
          }
          const roster=vehicles.slice();
          const signature=JSON.stringify(['vila','["vila","Descida da Bica:-174,5938:-124,6020"]/1/0 → ["vila","Rua principal:-148,6020:-124,6020"]/-1/-1.45',
            'popular',3720,2100,'c62a1159','c4c2f72f']);
          const catalogRecord=proofMap.get(signature);
          let blocker=null,wait=null,lastBlockPose=null;
          const obstruction=bicaBlocked?{deployAt:62,releaseAt:79,released:null,birth:null,held:0,
            minFrontGap:null,minCenterDistance:null,crossedBeforeRelease:0,continuedAt:null,clearAt:null,
            contacts:0,off:0,staticHit:0,maxStep:0,firstUnsafe:null}:null;
          function advance(){
            if(!obstruction||T<obstruction.deployAt)return;
            if(!blocker){
              const [{route,leg}]=tracked;
              const next=RUAS_LOOP_STEPS.get(route).find(s=>s.start===leg.end);
              if(!next||next.inArc.road!==leg.outArc.road||next.inArc.dir!==leg.outArc.dir)
                throw Error('A via da saída não é contínua');
              let k=leg.end;
              for(;k<next.turn-1;k++){
                const p=route[k],q=route[k+1],along=board.junction.x-p.x;
                if(along>=11&&along<=15&&q.x<p.x&&Math.abs(q.z-p.z)<.05&&freeSpot(p.x,p.z,6))break;
              }
              if(k>=next.turn-1)throw Error('Sem ponto livre na faixa oeste da saída da Bica');
              const p=route[k],copy=route.slice();
              copy[k]={...p,stop:true}; // A parada pertence apenas a este veículo adicional.
              const actor=spawnVehicle({x:p.x,z:p.z,heading:Math.PI/2,mode:'route',type:'compact',color:0x8430c8});
              actor.route=copy;actor.ri=k;actor.routeSpeed=6.3;actor.ruaLocal=true;
              blocker={actor,p,k,copy};lastBlockPose={x:p.x,z:p.z};
              obstruction.birth={x:p.x,z:p.z,t:T,index:k};
            }
            if(obstruction.released===null&&T>=obstruction.releaseAt){
              blocker.copy[blocker.k]=blocker.p; // Somente retirar o ponto de parada. Sem reposicionar ou remover.
              obstruction.released=T;
            }
          }
          function auditObstruction(owner){
            if(!blocker)return;
            const {actor,p}=blocker,o=obstruction;
            o.present=vehicles.includes(actor)&&actor.route===blocker.copy;
            const dx=actor.pos.x, dz=actor.pos.z;
            const step=Math.hypot(dx-lastBlockPose.x,dz-lastBlockPose.z);
            o.maxStep=Math.max(o.maxStep,step);lastBlockPose={x:dx,z:dz};
            if(o.released===null)o.holdDrift=Math.max(o.holdDrift??0,Math.hypot(dx-p.x,dz-p.z));
            if(o.released!==null&&dx<p.x-1)o.continuedAt??=T;
            if(o.released!==null&&dx<p.x-8)o.clearAt??=T;
            const a=vLen(actor)/2,b=vHalfW(actor),fx=-Math.sin(actor.heading),fz=-Math.cos(actor.heading);
            let outside=false;
            for(let i=0;i<=12&&!outside;i++)for(let j=0;j<=6;j++){
              const l=-a+i*a/6,w=-b+j*b/3;
              if(!trafficRoad(dx+fx*l-fz*w,dz+fz*l+fx*w)){outside=true;break;}
            }
            const fixed=carCircles(actor).some(q=>colliders.some(k=>circleAABB(q.x,q.z,1.05,k)));
            const hit=vehicles.some(q=>q!==actor&&trafficOverlap(actor,dx,dz,actor.heading,q)>.03);
            o.off+=Number(outside);o.staticHit+=Number(fixed);o.contacts+=Number(hit);
            if(outside||fixed||hit||step>.25)o.firstUnsafe??={t:T,x:dx,z:dz,ri:actor.ri,outside,fixed,hit,step};
            if(owner?.v!==tracked[0].v)return;
            const v=owner.v,dist=Math.hypot(v.pos.x-dx,v.pos.z-dz);
            o.minCenterDistance=Math.min(o.minCenterDistance??Infinity,dist);
            if(o.released===null){
              if(owner.station+vLen(v)/2>=owner.entry)o.crossedBeforeRelease++;
              if(owner.reason==='exitStops'&&Math.abs(v.speed)<.25){
                o.held++;o.firstHold??=T;o.lastHold=T;wait??=tracked[0].report.control.leases.at(-1);
                const gap=owner.entry-owner.station-vLen(v)/2;
                o.minFrontGap=Math.min(o.minFrontGap??Infinity,gap);
              }
            }
            if(o.released!==null&&o.held>0&&owner.station>=owner.entry)o.enteredAt??=T;
          }
          function audit(item,campaign){
            const {v,pose,report:q}=item, owner=campaign.owner;
            q.control??={leases:[],frames:0,curveFrames:0,postFrames:0,off:0,staticHit:0,contacts:0,maxStep:0,firstUnsafe:null};
            const c=q.control,owned=owner?.v===v;
            const now=pose(), prior=item.lastPose??q.initial;
            const current=c.leases.at(-1);
            if(owned&&!item.owned){
              c.leases.push({acquired:now,initialStation:owner.station,entry:owner.entry,exit:owner.exit,
                postFrames:0,curveFrames:0,lap:item.lap??0,returned:null,holdReasons:{},maxStation:owner.station});
            }else if(!owned&&item.owned){
              current.returned={...now,outcome:campaign.last};
            }
            const active=c.leases.at(-1);
            if(owned||active?.returned&&active.postFrames<150){
              if(owned){
                c.frames++;
                active.maxStation=Math.max(active.maxStation,owner.station);
                if(owner.station>=owner.entry&&owner.station<=owner.exit){c.curveFrames++;active.curveFrames++;}
                if(owner.reason)active.holdReasons[owner.reason]=(active.holdReasons[owner.reason]??0)+1;
              }else if(!item.owned){c.postFrames++;active.postFrames++;}
              const step=Math.hypot(now.x-prior.x,now.z-prior.z);
              c.maxStep=Math.max(c.maxStep,step);
              const a=vLen(v)/2,b=vHalfW(v),fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
              let outside=null;
              for(let i=0;i<=12&&!outside;i++)for(let j=0;j<=6;j++){
                const l=-a+i*a/6,w=-b+j*b/3,x=v.pos.x+fx*l-fz*w,z=v.pos.z+fz*l+fx*w;
                if(!trafficRoad(x,z)){outside={x,z};break;}
              }
              const fixed=carCircles(v).some(p=>colliders.some(k=>circleAABB(p.x,p.z,1.05,k)));
              const contact=vehicles.find(o=>o!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03);
              if(outside)c.off++;
              if(fixed)c.staticHit++;
              if(contact)c.contacts++;
              if(outside||fixed||contact||step>.25)c.firstUnsafe??={...now,owned,station:owned?owner.station:null,
                reason:owned?owner.reason:null,outside,fixed,contact:contact?.type??null,step};
            }
            item.owned=owned;item.lastPose=now;
          }
          function observe(frame,campaign){
            const owner=campaign.owner?.v;
            for(const item of tracked){
              const {v,pose,leg,route,report:q}=item;
              const d=Math.hypot(v.pos.x-board.junction.x,v.pos.z-board.junction.z);
              const approach=v.ri>=leg.start&&v.ri<leg.turn,curve=v.ri>=leg.turn&&v.ri<leg.end;
              const scope=d<=42&&(approach||curve);
              q.frames++;q.sameRoute&&=v.route===route;
              if(q.closest===null||d<q.closest.distance)q.closest={distance:d,...pose()};
              if(scope)q.nearFrames++;
              if(scope&&Math.abs(v.speed)<.2)q.stopNearFrames++;
              if(bicaActive){
                if(item.lastRi>=route.length-4&&v.ri<4)item.lap=(item.lap??0)+1;
                audit(item,campaign);
              }
              if(scope&&approach){
                q.approachFrames++;q.firstApproach??=pose();
                if(vehicles.some(o=>o!==v&&Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z)<=12))q.approachWithNeighbor++;
                if(!bicaActive||owner!==v){
                  const a=q.qaProbe,b=LaneExpansion.binding(graph,v);
                  if(b?.step!==leg)a.bindingMissing++;
                  else{
                    if(item.prepared===undefined)item.prepared=LaneNetwork.roundedConnection(graph,world,b.edge,1.5,-.3);
                    const candidate=item.prepared;
                    if(!candidate)a.geometryMissing++;
                    else{
                      const proposal={...b,entry:candidate.entry,exit:candidate.exit,edge:candidate.edge};
                      const guide=LaneDriving.create(v,candidate.network,[proposal.entry.id,proposal.exit.id],5,true);
                      const detail={};
                      if(!guide||!LaneDriving.routeFits(v,guide.points,.85,detail)){
                        a.fitRejected++;a.lastReject={kind:'guide',detail,...pose()};
                      }else if(!oldBind(v,guide,proposal)){
                        a.bindRejected++;a.lastReject={kind:'handoff',...pose()};
                      }else{
                        a.ready++;a.firstReady??=pose();
                        if(bicaActive){
                          a.windows??=[];
                          let w=a.windows.at(-1);
                          if(!w||T-w.end>.5){w={start:T,end:T,busy:0,free:0,owners:[]};a.windows.push(w);}
                          w.end=T;
                          if(owner){w.busy++;if(!w.owners.includes(owner.type))w.owners.push(owner.type);}
                          else w.free++;
                        }
                      }
                    }
                  }
                }
              }
              if(scope&&curve){
                q.curveFrames++;q.firstCurve??=pose();
                if(trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))q.legacyCurveOutside++;
                if(vehicles.some(other=>other!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,other)>.03))q.legacyCurveContacts++;
              }
              if(d<20&&item.lastRi===leg.end-1&&v.ri===leg.end)q.firstPassed??=pose();
              if(scope&&owner===v)q.campaignOwnerOnTarget=true;
              if(frame%300===0||frame===seconds*60-1)q.samples.push({distance:d,...pose()});
              item.lastRi=v.ri;
            }
            auditObstruction(campaign.owner);
          }
          return {observe,advance,summary:()=>({...board,catalogRecord,allOriginalVehiclesPresent:roster.every(v=>vehicles.includes(v)),
            finalWalkers:peds.length,...(obstruction?{obstruction:{...obstruction,returned:wait?.returned??null}}:{}),qualification:tracked.some(({report})=>report.campaignOwnerOnTarget)})};
        })():null;
        const count={attempts:0,noBinding:0,unlistedEdge:0,unlistedProfile:0,exactRejected:0,qualified:0,bindRejected:0};
        const observed=new Map(),detail=new Map(),events=[];
        const bindSamples=[],ownedSamples=[];
        const legacySamples=[],legacyOrigin=[];
        const watched=new Set(stock.filter((_,i)=>inventory[i].profileMatches.length));
        const classic=startup?initial.filter(v=>v.mode==='route'&&v.route===MAPS[map].route):[];
        for(const v of classic)watched.add(v);
        const circuits=new Map(),neighbors=new Map();
        const track=(map,v,plan)=>{
          watched.add(v);
          map.set(v,{...plan,type:v.type,frames:0,off:0,staticHit:0,contacts:0,
            maxJump:0,distance:0,wraps:0,maxStand:0,stand:0,lastRi:v.ri,x:v.pos.x,z:v.pos.z,samples:[]});
        };
        if(connected)for(const [v,plan] of (ambientNative?Marco9Ambient.report():window.marco9AmbientActors))track(circuits,v,plan);
        if(peers){
          const arcKey=({road,dir})=>JSON.stringify([road.name,dir===1?road.from:road.to,dir===1?road.to:road.from]);
          const turns=v=>new Set((RUAS_LOOP_STEPS.get(v.route)??[]).map(s=>[arcKey(s.inArc),arcKey(s.outArc)].join(' → ')));
          const derived=new Map([...circuits].map(([v])=>[v,turns(v)]));
          for(const other of stock){
            if(circuits.has(other))continue;
            const common=[...turns(other)].filter(k=>[...derived.values()].some(t=>t.has(k)));
            if(common.length)track(neighbors,other,{common,length:other.route.length,start:other.ri,proof:RUAS_LOOP_STEPS.get(other.route).find(s=>s.ambientProof)?.ambientProof??null});
          }
        }
        const added=new Map();
        const spawnFixture=(id,options)=>rng?rng.spawnFixture(id,()=>spawnVehicle(options)):spawnVehicle(options);
        let density=null,releaseDensity=null,updateDensity=null;
        if(dense){
          const [leader0]=[...neighbors].filter(([o,m])=>o.type==='popular'&&m.proof==='sertao-acude-acesso-v1');
          if(!leader0)throw Error('Não há popular nativo no circuito qualificado');
          const reference=leader0[0].route,steps=RUAS_LOOP_STEPS.get(reference);
          const turn=steps.find(s=>s.ambientProof===leader0[1].proof),next=steps.find(s=>s.start===turn?.end);
          if(!next||next.inArc.road!==turn.outArc.road||next.inArc.dir!==turn.outArc.dir)throw Error('Saída não contígua');
          const start=reference[turn.end-1],end=reference[next.turn-1];
          const norm=Math.hypot(end.x-start.x,end.z-start.z);
          const fx=(end.x-start.x)/norm,fz=(end.z-start.z)/norm;
          const along=p=>(p.x-start.x)*fx+(p.z-start.z)*fz;
          const lateral=p=>Math.abs((p.x-start.x)*fz-(p.z-start.z)*fx);
          const heading=Math.atan2(-fx,-fz);
          function legal(p){
            if(!freeSpot(p.x,p.z,6))return false;
            for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
              const l=(i-6)*.4,w=(j-3)*.35;
              if(!trafficRoad(p.x+fx*l-fz*w,p.z+fz*l+fx*w))return false;
            }
            return ![-1.5,1.5].some(d=>colliders.some(c=>circleAABB(p.x+d*fx,p.z+d*fz,1.05,c)));
          }
          function spawn(id,min,max,hold,type,speed){
            let k=turn.end;
            for(;k<next.turn-1;k++){
              const p=reference[k],d=along(p);
              if(d>=min&&d<=max&&lateral(p)<.1&&legal(p))break;
            }
            if(k>=next.turn-1)throw Error('Sem posição legal para '+id);
            const p=reference[k],route=reference.slice();
            if(hold)route[k]={...p,stop:true}; // Só este ator de teste recebe a parada.
            const actor=spawnFixture(id,{x:p.x,z:p.z,heading,mode:'route',type,color:0x8430c8});
            actor.route=route;actor.ri=hold?k:k+1;actor.routeSpeed=speed;actor.ruaLocal=true;
            track(added,actor,{id,length:route.length,start:actor.ri,birth:{...p,heading,along:along(p)}});
            return {actor,p,k,route};
          }
          const original=vehicles.slice();
          const lead=spawn('saída retida',2.5,6,true,'compact',7.6);
          const flowing=spawn('fluxo adicional',10,17,false,'utility',6.3);
          const west=[...circuits].filter(([,m])=>m.proof===leader0[1].proof).concat([leader0]);
          const waitBy=Object.fromEntries(west.map(([actor])=>[actor.type,{frames:0,maxStreak:0,streak:0,minGap:null,first:null,resumedAt:null}]));
          const releaseAt=16;
          density={releaseAt,released:null,originalStillHere:false,leadPassedAt:null,allPassedAt:null,leadMaxHoldSpeed:0,waitBy};
          releaseDensity=()=>{
            if(density.released!==null||T<releaseAt)return;
            lead.route[lead.k]=lead.p;
            density.released=T;
          };
          updateDensity=()=>{
            density.originalStillHere=original.every(v=>vehicles.includes(v));
            if(density.released===null)density.leadMaxHoldSpeed=Math.max(density.leadMaxHoldSpeed,Math.abs(lead.actor.speed));
            for(const [actor] of west){
              const w=waitBy[actor.type],sep=along(lead.actor.pos)-along(actor.pos);
              const gap=sep-(vLen(actor)+vLen(lead.actor))/2;
              const behind=sep>0&&sep<12&&lateral(actor.pos)<2.6&&
                -Math.sin(actor.heading)*fx-Math.cos(actor.heading)*fz>.75;
              if(density.released===null&&behind&&Math.abs(actor.speed)<.25){
                if(w.first===null)w.first=T;
                w.frames++;w.streak++;w.maxStreak=Math.max(w.maxStreak,w.streak);
                w.minGap=w.minGap===null?gap:Math.min(w.minGap,gap);
              }else w.streak=0;
              if(density.released!==null&&w.frames>0&&w.resumedAt===null&&along(actor.pos)>along(lead.p)+4&&lateral(actor.pos)<1.1)
                w.resumedAt=T;
            }
            if(density.released!==null&&density.leadPassedAt===null&&along(lead.actor.pos)>along(lead.p)+4&&lateral(lead.actor.pos)<1.1)
              density.leadPassedAt=T;
            if(density.allPassedAt===null&&[lead.actor,flowing.actor].every(v=>added.get(v).wraps>0))
              density.allPassedAt=T;
          };
        }
        let crossing=null,advanceCross=null,observeCross=null;
        if(cross){
          const native=[...neighbors].find(([o,p])=>o.type==='popular'&&p.proof==='sertao-acude-acesso-v1');
          if(!native)throw Error('Popular nativo ausente');
          const [subject]=native,ref=subject.route,steps=RUAS_LOOP_STEPS.get(ref);
          const qaTurn=steps.find(s=>s.ambientProof===native[1].proof),exit=steps.find(s=>s.start===qaTurn.end);
          if(!exit||exit.inArc.road!==qaTurn.outArc.road)throw Error('Sem encontro entre Acesso e Matriz');
          const node=exit.inArc.next,west=exit.outArc,turnEnd=exit.end%ref.length;
          const center=exit.inArc.road.points[exit.inArc.dir===1?exit.inArc.road.points.length-1:0];
          const directedX=arc=>(arc.road.points.at(-1).x-arc.road.points[0].x)*arc.dir;
          const graph=RUAS_GRAFOS[map];
          const east=graph.get(node).find(arc=>arc.road.name===west.road.name&&directedX(arc)>0);
          const approach=east&&graph.get(east.next).find(arc=>arc.road===east.road&&arc.next===node);
          if(!approach||directedX(west)>=0||west.road.name!==approach.road.name)throw Error('Matriz sem faixas contíguas');
          const road=approach.road,last=road.points.length-1,lane=ruaTrafficOffset(road);
          const samples=ruaSlice(road,approach.dir===1?0:last,approach.dir===1?last:0,lane);
          const start=samples.findIndex(q=>q.x-center.x>23&&q.x-center.x<29&&freeSpot(q.x,q.z,6));
          if(start<0||!ref[turnEnd]||Math.abs(ref[turnEnd].z-samples.at(-1).z)>.05)throw Error('Sem nascimento livre na Matriz');
          const prefix=samples.slice(start),birth=prefix[0],join=prefix.length;
          const heading=Math.atan2(birth.x-prefix[1].x,birth.z-prefix[1].z);
          for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
            if(!trafficRoad(birth.x+(i-6)*.4,birth.z+(j-3)*.35))throw Error('Nascimento na Matriz saiu da pista');
          }
          if([-1.5,1.5].some(l=>colliders.some(c=>circleAABB(birth.x+l,birth.z,1.05,c))))throw Error('Nascimento na Matriz toca colisor');
          const before=vehicles.slice(),actor=spawnFixture('Matriz oeste',{x:birth.x,z:birth.z,heading,mode:'route',type:'compact',color:0x8430c8});
          actor.route=[{...birth,stop:true},...prefix.slice(1),...ref.slice(turnEnd)];
          actor.ri=0;actor.routeSpeed=6.3;actor.ruaLocal=true;
          track(added,actor,{id:'Matriz oeste',length:actor.route.length,start:0,birth:{...birth,heading}});
          crossing={node,releaseAt:crossAt,released:null,handoff:null,bothFrames:0,projectedConflictFrames:0,
            subjectYield:0,crossYield:0,firstBoth:null,firstConflict:null,passes:{subject:null,cross:null},
            closest:null,subjectMinSpeed:null,crossMinSpeed:null,originalStillHere:false,stops:[]};
          const within=(p,e)=>Math.hypot(p.x-e.x,p.z-e.z);
          const updateMin=(key,v)=>{crossing[key]=crossing[key]===null?v:Math.min(crossing[key],v);};
          advanceCross=()=>{
            if(crossing.released===null&&T>=crossAt){
              actor.route[0]=birth;crossing.released=T;
            }
            if(crossing.handoff===null&&actor.ri===join){
              const old=actor.route[actor.ri],sameTarget=old===ref[turnEnd];
              if(!sameTarget)throw Error('O alvo ao concluir a travessia mudou');
              actor.route=ref;actor.ri=turnEnd;
              const sample=added.get(actor);
              sample.lastRi=turnEnd;sample.length=ref.length;
              crossing.handoff={t:T,sameTarget};
            }
          };
          observeCross=()=>{
            crossing.originalStillHere=before.every(v=>vehicles.includes(v));
            if(T>25||crossing.released===null)return;
            if(subject.pos.x<center.x-6&&Math.abs(subject.pos.z-ref[turnEnd].z)<1.4)crossing.passes.subject??=T;
            if(actor.pos.x<center.x-6&&Math.abs(actor.pos.z-ref[turnEnd].z)<1.4)crossing.passes.cross??=T;
            if(within(subject.pos,center)>12||within(actor.pos,center)>12||actor.pos.x<center.x-6)return;
            const sx=-Math.sin(subject.heading),sz=-Math.cos(subject.heading);
            const ax=-Math.sin(actor.heading),az=-Math.cos(actor.heading);
            if(sz<.65||ax>-.65)return;
            crossing.bothFrames++;crossing.firstBoth??=T;
            updateMin('closest',within(subject.pos,actor.pos));
            updateMin('subjectMinSpeed',Math.abs(subject.speed));
            updateMin('crossMinSpeed',Math.abs(actor.speed));
            const rx=actor.pos.x-subject.pos.x,rz=actor.pos.z-subject.pos.z;
            const dx=ax*actor.speed-sx*subject.speed,dz=az*actor.speed-sz*subject.speed;
            const square=dx*dx+dz*dz,at=square>.5?-(rx*dx+rz*dz)/square:-1;
            if(at>=0&&at<=2.6&&Math.hypot(rx+at*dx,rz+at*dz)<vHalfW(subject)+vHalfW(actor)+1.6){
              crossing.projectedConflictFrames++;crossing.firstConflict??=T;
              // Função de observação pura; a IA original já executou o quadro acima.
              if(trafficYield(subject))crossing.subjectYield++;
              if(trafficYield(actor))crossing.crossYield++;
            }
            if(Math.abs(subject.speed)<.25&&crossing.stops.length<8)crossing.stops.push({t:T,x:subject.pos.x,z:subject.pos.z});
          };
        }
        const allTracked=[...circuits,...neighbors,...added];
        const measured=new Map();
        if(windows||ambientNative)for(const [actor,c] of allTracked){
          const turn=RUAS_LOOP_STEPS.get(actor.route)?.find(s=>s.inArc.road.oneway&&!s.outArc.road.oneway);
          if(!turn)continue;
          measured.set(actor,turn);
          c.curveTrace={frames:0,absoluteError:0,min:0,max:0,firstOff:null,lastOff:null,westmost:null};
        }
        const state=v=>({x:v.pos.x,z:v.pos.z,speed:v.speed,heading:v.heading,ri:v.ri,wait:v.wait,mode:v.mode,
          target:v.route?.[v.ri%v.route.length]});
        let frame=null;
        const sample=v=>watched.has(v)&&T>=(startup?0:15)&&T<=(peers?seconds:32)&&Marco9Campaign.report().owner?.v!==v;
        if(legacy){
          const ids=new Map(vehicles.map((v,i)=>[v,i])),footIds=new Map(peds.map((p,i)=>[p,i]));
          if(startup)for(const v of watched){
            const q=state(v);
            legacyOrigin.push({id:ids.get(v),type:v.type,...q,classic:classic.includes(v),
              yaw:q.target&&wrapAng(Math.atan2(q.x-q.target.x,q.z-q.target.z)-q.heading),
              outside:trafficOffRoad(v,q.x,q.z,q.heading),neighbor:neighbors.has(v)});
          }
          window.marco9LegacyMove=(v,reason,x,z,heading,metrics={},o)=>{
            if(frame?.v===v&&(frame.inDrive||frame.inCreep))frame.row[frame.inCreep?'creepDenial':'denial']={reason,x,z,heading,...metrics,
              actor:o&&{id:ids.get(o),type:o.type,...state(o)}};
          };
          window.marco9LegacyGap=(v,kind,o,ahead,lateral,distance)=>{
            if(frame?.v===v&&frame.inQueue){
              frame.gapActor={kind,id:kind==='veiculo'?ids.get(o):footIds.get(o),type:o.type,
                ...state(o),ahead,lateral,distance};
            }
          };
          const q=trafficSpeedInQueue,y=trafficYield,l=lightStop,b=terrBumpAhead,d=driveTraffic,c=resolveCar,r=tr2Restart;
          const creep=faixaLivreÀFrente;
          if(peers)faixaLivreÀFrente=function(v,heading,reach,...rest){
            const tracing=frame?.v===v;
            if(tracing)frame.inCreep=true;
            const free=creep(v,heading,reach,...rest);
            if(tracing){frame.inCreep=false;frame.row.creep={heading,reach,free};}
            return free;
          };
          const h=typeof b230HillEntrySpeed==='function'?b230HillEntrySpeed:null;
          trafficSpeedInQueue=function(v,requested,...args){
            if(!sample(v))return q(v,requested,...args);
            const row={t:T,id:ids.get(v),before:state(v),requested};
            frame={v,row,inQueue:true};const allowed=q(v,requested,...args);
            row.queue=allowed;row.gapActor=frame.gapActor;frame.inQueue=false;
            legacySamples.push(row);
            return allowed;
          };
          trafficYield=function(v,...args){const out=y(v,...args);if(frame?.v===v)frame.row.yield=out;return out;};
          lightStop=function(v,target,...args){const out=l(v,target,...args);if(frame?.v===v)frame.row.light={target,out};return out;};
          if(h)b230HillEntrySpeed=function(v,heading,target,...args){const out=h(v,heading,target,...args);
            if(frame?.v===v)frame.row.hill={target,out};return out;};
          terrBumpAhead=function(v,...args){const out=b(v,...args);if(frame?.v===v)frame.row.terrain=Number.isFinite(out)?out:null;return out;};
          driveTraffic=function(v,target,angle,...args){
            const tracing=frame?.v===v;
            if(tracing)frame.inDrive=true;
            const out=d(v,target,angle,...args);
            if(tracing){frame.inDrive=false;frame.row.drive={target,angle};frame.row.afterDrive=state(v);}return out;
          };
          resolveCar=function(v,...args){const out=c(v,...args);if(frame?.v===v){frame.row.afterResolve=state(v);frame=null;}return out;};
          tr2Restart=function(v,...args){if(sample(v))legacySamples.push({t:T,id:ids.get(v),restart:state(v)});return r(v,...args);};
        }

        if(trace)window.marco9BindRecord=(reason,v,metrics={})=>bindSamples.push({
          t:T,reason,ri:v.ri,x:v.pos.x,z:v.pos.z,speed:v.speed,heading:v.heading,...metrics
        });
        const oldQualify=LaneExpansion.qualify,oldBind=Marco9Return.bindExisting;
        LaneExpansion.qualify=function(g,v,...rest){
          count.attempts++;
          const b=LaneExpansion.binding(g,v);
          const admitted=oldQualify(g,v,...rest);
          if(!b){count.noBinding++;return admitted;}
          const k=b.edge.id+' / '+v.type;
          if(!observed.has(k))observed.set(k,{approach:b.edge.id,profile:v.type,count:0,listed:approvedEdges.has(b.edge.id)});
          observed.get(k).count++;
          let reason='unlistedEdge';
          if(approvedEdges.has(b.edge.id)){
            reason=proofMap.has(LaneExpansion.qualificationKey(g,b,v))?
              admitted?'qualified':'exactRejected':'unlistedProfile';
            if(!detail.has(k))detail.set(k,{approach:b.edge.id,profile:v.type,counts:{}});
            const arr=detail.get(k).counts;arr[reason]=(arr[reason]??0)+1;
          }
          count[reason]++;
          return admitted;
        };
        Marco9Return.bindExisting=function(...args){
          const s=oldBind(...args);
          if(!s)count.bindRejected++;
          return s;
        };
        let acquired=0,ended=0,contacts=0,off=0,staticHit=0,poseJump=0,ownerFrames=0;
        let lastOwner=null;
        for(let f=0;f<seconds*60;f++){
          const prev=lastOwner?.pos.clone();
          rng?.mark(f+1);
          const dt=1/60;T+=dt;bica?.advance();releaseDensity?.();advanceCross?.();step(dt);
          rng?.finish();
          const r=Marco9Campaign.report(),v=r.owner?.v;
          bica?.observe(f,r);
          if(r.acquired>acquired){
            acquired=r.acquired;
            events.push({event:'acquired',t:T,type:v?.type,region:v&&regionOf(v.pos.x,v.pos.z)});
          }
          const done=r.released+r.returned+r.withdrawn;
          if(done>ended){ended=done;events.push({event:r.last.kind,t:T,noJump:r.last.noJump,sameRoute:r.last.sameRoute});}
          if(v)ownerFrames++;
          if(trace&&v&&(f%60===0||f===seconds*60-1))ownedSamples.push({t:T,station:r.owner.station,
            entry:r.owner.entry,exit:r.owner.exit,reason:r.owner.reason,x:v.pos.x,z:v.pos.z,speed:v.speed});
          for(const o of new Set([v,lastOwner].filter(Boolean))){
            const a=vLen(o)/2,b=vHalfW(o),fx=-Math.sin(o.heading),fz=-Math.cos(o.heading);
            let outside=false;
            for(let i=0;i<=12&&!outside;i++)for(let j=0;j<=6;j++){
              const l=-a+i*a/6,s=-b+j*b/3;
              if(!trafficRoad(o.pos.x+fx*l-fz*s,o.pos.z+fz*l+fx*s)){outside=true;break;}
            }
            if(outside)off++;
            if(vehicles.some(p=>p!==o&&trafficOverlap(o,o.pos.x,o.pos.z,o.heading,p)>.03))contacts++;
            if(carCircles(o).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))staticHit++;
            if(prev&&o===lastOwner&&Math.hypot(o.pos.x-prev.x,o.pos.z-prev.z)>.25)poseJump++;
          }
          for(const [actor,c] of allTracked){
            c.frames++;
            const jump=Math.hypot(actor.pos.x-c.x,actor.pos.z-c.z);
            c.distance+=jump;c.maxJump=Math.max(c.maxJump,jump);
            c.stand=jump<.002?c.stand+1:0;c.maxStand=Math.max(c.maxStand,c.stand);
            if(c.lastRi>c.length-3&&actor.ri<3)c.wraps++;
            c.lastRi=actor.ri;c.x=actor.pos.x;c.z=actor.pos.z;
            const a=vLen(actor)/2,b=vHalfW(actor),fx=-Math.sin(actor.heading),fz=-Math.cos(actor.heading);
            const turn=measured.get(actor);
            const onCurve=turn&&actor.ri>=turn.turn&&actor.ri<turn.end;
            let outside=false,west=null;
            for(let i=0;i<=12&&(!outside||windows||ambientNative);i++)for(let j=0;j<=6;j++){
              const l=-a+i*a/6,s=-b+j*b/3;
              const x=actor.pos.x+fx*l-fz*s,z=actor.pos.z+fz*l+fx*s;
              if(!trafficRoad(x,z)){
                outside=true;
                west=west===null?x:Math.min(west,x);
                if(!windows&&!ambientNative)break;
              }
            }
            if(outside)c.off++;
            if(turn){
              const trace=c.curveTrace;
              if(onCurve){
                const p=actor.route[actor.ri-1],q=actor.route[actor.ri],dx=q.x-p.x,dz=q.z-p.z;
                const n=Math.hypot(dx,dz);
                if(n>1e-7){
                  const error=((actor.pos.x-p.x)*dz-(actor.pos.z-p.z)*dx)/n;
                  trace.frames++;trace.absoluteError=Math.max(trace.absoluteError,Math.abs(error));
                  trace.min=Math.min(trace.min,error);trace.max=Math.max(trace.max,error);
                }
              }
              if(outside){
                const at={t:T,ri:actor.ri,x:actor.pos.x,z:actor.pos.z,onCurve};
                trace.firstOff??=at;trace.lastOff=at;trace.westmost=trace.westmost===null?west:Math.min(trace.westmost,west);
              }
            }
            if(vehicles.some(p=>p!==actor&&trafficOverlap(actor,actor.pos.x,actor.pos.z,actor.heading,p)>.03))c.contacts++;
            if(carCircles(actor).some(p=>colliders.some(q=>circleAABB(p.x,p.z,1.05,q))))c.staticHit++;
            if(f%60===0||f===seconds*60-1)c.samples.push({t:T,...state(actor)});
          }
          updateDensity?.();
          observeCross?.();
          lastOwner=v;
          if(opening&&(f%300===299||f===seconds*60-1))opening.frames.push(localSignature());
        }
        const r=Marco9Campaign.report();
        return {map,weather,wet,seconds,initialTotal:origin.size,localMoved:vehicles.filter(v=>origin.get(v)?.distanceTo(v.pos)>.5).length,
          stock:inventory,globalInitialCount:initialCount,globalFinalCount:vehicles.length,
          boundNativeProfiles:new Set(inventory.flatMap(s=>s.bound.map(b=>b.edge+' / '+b.profile))).size,
          edgeStock:inventory.filter(s=>s.edgeMatches.length>0).map(s=>s.type),qualifiedStock:inventory.filter(s=>s.profileMatches.length>0).map(s=>s.type),
          count,observed:[...observed.values()],listedAttempts:[...detail.values()],events,bindSamples,ownedSamples,legacySamples,legacyOrigin,circuits:[...circuits.values()],neighbors:[...neighbors.values()],fit:tangent?[...(window.qaAmbientTangents?.values()??[])]:windows?[...(window.qaAmbientWindowsReport?.values()??[])].map(v=>v.report):[],
          ...(rng?{rng:{start:rng.start,markers:rng.markers,initialProtected:rng.initialProtected,capped:rng.capped(),...(guidePed?{guide:rng.guide()}:{}),...(dense||cross?{fixtures:rng.fixtures()}:{})}}:{}),
          ...(opening?{opening:{...opening,originalVehicles:roster.every(v=>vehicles.includes(v))}}:{}),
          ...(ambientComplete&&!openingAudit&&!ambientNative?{completeEnabled:Marco9Ambient.enabled}:{}),
          ...(ambientOff?{ambientOffActive:typeof Marco9Ambient!=='undefined'&&Marco9Ambient.enabled,offStart,offEnd:ambientSignature()}:{}),
          ...(ambientNative?{mapRouteUnchanged:mapRoute===JSON.stringify(MAPS.sertao.route)}:{}),
          ...(bica?{bica:bica.summary()}:{}),
          ...(dense?{density:{...density,actors:[...added.values()]}}:{}),
          ...(cross?{crossing:{...crossing,actors:[...added.values()]}}:{}),
          status:{wanted:r.wanted,acquired:r.acquired,returned:r.returned,released:r.released,withdrawn:r.withdrawn,pending:!!r.owner,
            ...(bicaRepeat||bicaBlocked?{pendingType:r.owner?.v.type??null}:{})},
          ownerFrames,off,contacts,staticHit,poseJump,sameSave:save===localStorage.getItem('santaesperanca_save_v1')};
      },{map,weather,seconds,save,trace,legacy,startup,connected,peers,tangent,windows,margin,ambientNative,ambientComplete,openingAudit,installRng,pedestrianAudit,guidePed,ambientOff,dense,cross,crossAt,bicaNatural,bicaActive,bicaRepeat,bicaBlocked});
      cases.push(result);
      const {stock,observed,bindSamples,ownedSamples,legacySamples,legacyOrigin,circuits,neighbors,offStart,offEnd,opening,rng,...summary}=result;
      if(bicaNatural)summary.bica={...summary.bica,actors:summary.bica.actors.map(({samples,...a})=>a)};
      if(cross)summary.crossing={...summary.crossing,actors:summary.crossing.actors.map(({samples,...rest})=>rest)};
      if(dense)summary.density={...summary.density,actors:summary.density.actors.map(({samples,...rest})=>rest)};
      console.log(JSON.stringify({...summary,...(connected?{circuits:circuits.map(({samples,...rest})=>rest),neighbors:neighbors.map(({samples,...rest})=>rest)}:{})}));
    }finally{await page.close();}
  }
  await fs.writeFile(path.join(artifacts,`marco9-natural-${seed}-${seconds}s${maps.length===allMaps.length?'':'-'+maps.join('-')}${trace?'-encaixe':''}${legacy?'-legado':''}${startup?'-partida':''}${aligned?'-rumo':''}${connected?'-ciclo':''}${peers?'-vizinhos':''}${tangent?'-tangente':''}${windows?'-janelas':''}${margin?'-folga':''}${ambientNative?'-nativo':''}${ambientComplete?'-completa':''}${openingAudit?'-abertura':''}${rngTrace?'-rng':''}${pedestrianGuard?'-ped':pedestrianAudit?'-ped-audit':''}${guidePed?'-guia':''}${ambientOff?'-off':''}${dense?'-carga':''}${cross?'-transversal-'+crossAt:''}${bicaNatural?'-bica':''}${bicaActive?'-ativa':''}${bicaRepeat?'-voltas':''}${bicaBlocked?'-saida-ocupada':''}.json`),JSON.stringify({seed,cases,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  assert.equal(cases.length,maps.length*2);
  for(const c of cases){
    assert(c.status.wanted&&c.initialTotal>0&&c.localMoved>0&&c.stock.length>0&&c.count.attempts>0&&c.sameSave,JSON.stringify(c));
    assert(c.weather?c.wet>.05:c.wet===0,JSON.stringify(c));
    if(ambientComplete&&!ambientNative&&!openingAudit)assert(c.completeEnabled,'URL completa não ativou prévia');
    if(rngTrace){
      const {start,markers,fixtures=[]}=c.rng;
      let state=start;
      for(const {before,after} of fixtures){
        assert.deepEqual(before,state,'Sorteios não atribuídos antes de inserir o ator de QA');
        assert(after[0]>before[0],'A criação do ator precisa estar nas medições de RNG');
        state=after;
      }
      assert.equal(markers.length,seconds*60);
      for(const marker of markers){
        assert.deepEqual(marker.pre,state,'Sorteio fora do passo de simulação');
        assert(marker.post[0]>=marker.pre[0],'Contador regrediu no mesmo passo');
        state=marker.post;
      }
      assert(state[0]>(fixtures.at(-1)?.after??start)[0],'Contador não seguiu a simulação');
    }
    if(pedestrianGuard){
      const vehicleContacts=c.rng.markers.flatMap(row=>row.vehicles.slice(1))
        .filter(effect=>effect[0]==='knockPed'&&effect[1]==='sertao');
      // Qualquer impacto de São Bento reprova, mesmo não atribuído
      // ao conjunto da prévia anterior.
      assert.equal(vehicleContacts.length,0,
        JSON.stringify({map:c.map,weather:c.weather,vehicleContacts}));
      const protectedActors=c.rng.initialProtected;
      assert(c.sameSave&&protectedActors.length===4&&protectedActors.filter(v=>v.ambient).length===2&&
        protectedActors.every(v=>v.guarded&&v.local&&v.legs.length&&v.legs.every(l=>l.map==='sertao'))&&
        protectedActors.filter(v=>!v.ambient).every(v=>c.rng.capped.some(a=>a.id===v.id)),
        'Circuitos originais, rotas nativas ou save não preservados');
      if(dense||cross){
        const fixtures=c.rng.fixtures;
        assert.deepEqual(fixtures.map(v=>v.id),dense?['saída retida','fluxo adicional']:['Matriz oeste']);
        assert(fixtures.every(v=>v.frames===seconds*60),'A sonda não acompanhou cada ator adicional');
        if(cross)assert(fixtures[0].guardedFrames>0&&fixtures[0].guardedFrames<fixtures[0].frames,
          'O ator transversal não entrou na cobertura da rota nativa após a junção');
      }
      const footprints=c.rng.markers.flatMap(row=>row.footprint??[]);
      const encroached=footprints.filter(row=>row.nearest<1.45);
      assert(!encroached.length,JSON.stringify({map:c.map,weather:c.weather,encroached:encroached.slice(0,5)}));
      if(seed===20261207&&c.map==='porto'&&c.weather===2&&seconds===30)
        assert(footprints.some(v=>v.type==='pickup')&&c.rng.capped.some(v=>v.type==='pickup'&&v.limited>0&&v.resume),
          'Não observou a proteção, a folga física e a retomada no cenário original');
    }
    if(guidePed){
      const ownedHits=c.rng.markers.flatMap(row=>row.vehicles.slice(1)
        .filter(e=>e[0]==='knockPed'&&e[6].some(v=>v.owned)).map(e=>({frame:row.frame,e})));
      assert.deepEqual(ownedHits,[],JSON.stringify({map:c.map,weather:c.weather,ownedHits}));
      assert(c.rng.guide.length>0&&c.rng.guide.every(v=>v.frames>0)&&
        c.rng.guide.reduce((sum,v)=>sum+v.frames,0)>=c.ownerFrames,
        'A sonda deve observar todos os quadros de posse, inclusive a devolução');
      assert(!c.off&&!c.contacts&&!c.staticHit&&!c.poseJump,
        'A proteção não pode trocar travessia por saída da faixa, colisão ou salto');
      const encroached=c.rng.markers.flatMap(row=>(row.guideFootprint??[])
        .filter(v=>v.nearest<1.45).map(v=>({frame:row.frame,...v})));
      assert.deepEqual(encroached,[],JSON.stringify({map:c.map,weather:c.weather,encroached:encroached.slice(0,5)}));
    }
    if(openingAudit){
      assert.equal(c.opening.enabled,ambientComplete,'Modo de abertura incorreto');
      assert.deepEqual(c.opening.ambient,ambientComplete?[['pickup','sertao'],['fusca','sertao']]:[]);
      assert(c.opening.originalVehicles&&c.opening.start.locals.length>0&&
        c.opening.frames.length===Math.ceil(seconds/5),'População original ou amostras locais incompletas');
    }
    if(bicaNatural){
      // A simulação pode gerar outros atores durante os 120 s.
      assert(c.bica.allOriginalVehiclesPresent);
      assert(c.bica.actors.every(a=>a.sameRoute&&a.frames===seconds*60));
      if(bicaActive){
        const [a]=c.bica.actors,q=a?.control;
        assert.deepEqual(c.bica.catalogRecord,{trim:1.5,lateralOffset:-.3},'Geometria exata da Bica no catálogo');
        assert(c.listedAttempts.some(row=>row.profile==='popular'&&row.approach.includes('Descida da Bica')&&row.counts.qualified>0),
          'Nenhuma admissão pelo catálogo da campanha');
        assert(c.bica.actors.length===1&&c.bica.qualification&&
          (bicaRepeat?q?.leases.length>=2:q?.leases.length>=1),'O popular precisa completar as passagens esperadas');
        assert(q.leases.every((l,i)=>l.curveFrames>0&&l.postFrames===150&&l.returned?.outcome?.kind==='returned'&&
          l.returned.outcome.noJump&&l.returned.outcome.sameRoute&&l.returned.outcome.to>=a.indices[2]&&
          (!i||l.lap>q.leases[i-1].lap&&l.acquired.t>q.leases[i-1].returned.t)),
          'Devolução sem saída segura ou readmissão antes de completar a volta');
        assert(q.off+q.staticHit+q.contacts===0&&q.maxStep<.25,'Curva ativa ou devolução reprovada');
        const pickups=c.events.filter(e=>e.event==='acquired'&&e.type==='pickup').length;
        // A janela pode terminar com uma passagem EXTRA da picape.
        // O teste jamais aceita uma Bica incompleta ou falhas na carga já medida.
        const tail=(bicaRepeat||bicaBlocked)&&c.status.pendingType==='pickup'?1:0;
        assert(pickups-tail>=1&&c.status.acquired===pickups+q.leases.length&&
          c.status.returned===c.status.acquired-tail&&c.status.pending===Boolean(tail)&&
          !c.status.released&&!c.status.withdrawn&&c.off+c.contacts+c.staticHit+c.poseJump===0&&
          c.events.filter(e=>e.event==='returned').every(e=>e.noJump&&e.sameRoute),
          'O piloto anterior precisa completar uma passagem segura junto com a Bica');
        if(bicaBlocked){
          const o=c.bica.obstruction;
          assert(o.present&&o.birth&&o.holdDrift<.05&&o.held>=30&&o.minFrontGap>=3&&o.crossedBeforeRelease===0,
            'O popular precisa parar antes da entrada enquanto a saída está ocupada');
          assert(o.continuedAt>o.released&&o.clearAt>o.continuedAt&&o.enteredAt>o.released&&
            o.returned?.t>o.enteredAt&&o.returned.outcome.kind==='returned'&&o.returned.outcome.noJump,
            'O bloqueador precisa sair por conta própria e o mesmo lease precisa concluir');
          assert(o.off+o.staticHit+o.contacts===0&&o.maxStep<.25,'Veículo adicional saiu da faixa, tocou ou saltou');
        }
      }
    }
    if(connected){
      assert.deepEqual(c.circuits.map(v=>v.type),['pickup','fusca']);
      assert.equal(c.globalFinalCount,c.globalInitialCount+(dense?2:cross?1:0));
      for(const v of c.circuits){
        assert(v.arcs.length>=3&&v.arcs.every((arc,i)=>arc.to===v.arcs[(i+1)%v.arcs.length].from&&(!arc.oneway||arc.dir===1)));
        assert.equal(v.frames,seconds*60);
      }
    }
    if(margin)assert(c.fit.every(r=>r.paddedAttempted>0),'Varredura de folga não executada');
    if(tangent||windows)assert(c.fit.length>0&&c.fit.every(t=>t.attempted>0),'A sonda não avaliou a curva');
    if(ambientNative){
      const safe=v=>!v.off&&!v.contacts&&!v.staticHit&&v.wraps>=1;
      assert(c.mapRouteUnchanged&&!c.off&&!c.contacts&&!c.staticHit&&!c.poseJump);
      if((dense||cross)&&seconds>=75){
        const {acquired,returned,released,withdrawn,pending}=c.status;
        assert(returned>=2&&acquired===returned&&!released&&!withdrawn&&!pending&&c.events.length===2*acquired,
          'A janela longa deve completar pelo menos dois ciclos da picape sem deixar controle pendente');
        for(let i=0;i<c.events.length;i+=2){
          const [take,give]=c.events.slice(i,i+2);
          assert(take.event==='acquired'&&take.type==='pickup'&&take.region==='sertao'&&
            give.event==='returned'&&give.noJump&&give.sameRoute&&give.t>take.t&&(!i||take.t>c.events[i-1].t),
            'A janela longa observou tomada ou devolução sem continuidade comprovada');
        }
      }else assert.equal(c.status.returned,1);
      assert(c.circuits.every(safe)&&c.circuits[1].proof==='sertao-acude-acesso-v1');
      assert(c.neighbors.some(v=>v.type==='popular'&&v.proof==='sertao-acude-acesso-v1'&&safe(v)&&v.wraps>=(dense||cross?2:3)));
      assert(c.circuits[1].wraps>=(dense||cross?2:3));
    }
    if(dense){
      const d=c.density,wait=Object.values(d.waitBy).filter(w=>w.maxStreak>=30);
      assert(d.originalStillHere&&d.leadMaxHoldSpeed<.25&&d.released>=d.releaseAt&&d.leadPassedAt>d.released,
        'A saída não foi liberada em condução natural');
      assert(wait.length>0&&wait.every(w=>w.minGap>0&&w.resumedAt>d.released&&w.resumedAt-d.released<15),
        'Faltou evidência de espera com distância e retomada no Acesso');
      assert(d.actors.length===2&&d.allPassedAt>d.released&&d.actors.every(v=>v.frames===seconds*60&&!v.off&&!v.contacts&&!v.staticHit),
        'Os atores adicionais não completaram a circulação com a margem exigida');
    }
    if(cross){
      const k=c.crossing,[actor]=k.actors;
      assert(k.bothFrames>=15&&k.projectedConflictFrames>=3,
        'O cenário não produziu aproximação com conflito projetado');
      assert(k.originalStillHere&&k.handoff?.sameTarget&&k.passes.subject&&k.passes.cross,
        'Personagens não completaram a disputa e a retomada');
      assert(k.firstConflict>k.released&&k.crossYield===k.projectedConflictFrames&&k.subjectYield===0&&
        k.crossMinSpeed<.25&&k.passes.subject<k.passes.cross&&k.passes.cross-k.passes.subject<10,
        'Preferência observada e ordem de passagem discordam');
      assert(actor.frames===seconds*60&&!actor.off&&!actor.contacts&&!actor.staticHit,
        'Envelope do fluxo transversal reprovado');
    }
    if(ambientOff)assert(!c.ambientOffActive&&c.offStart.poses.filter(v=>v[9]&&['pickup','fusca'].includes(v[0])).length>=2);
    if(peers){
      assert(c.neighbors.length>0&&c.neighbors.every(v=>v.common.length>0&&v.frames===seconds*60));
      if(legacy)assert(c.legacyOrigin.filter(v=>v.neighbor).every(v=>c.legacySamples.some(s=>s.id===v.id&&s.afterResolve)));
    }
    if(startup&&!connected&&c.map==='sertao'){
      assert(c.legacyOrigin.some(o=>o.type==='pickup'&&o.classic),'Não rastreou a picape do circuito antigo');
      if(aligned)assert.equal(c.legacyOrigin.filter(o=>o.classic&&o.outside===0&&Math.abs(o.yaw)<1e-9).length,2,
        'Os dois atores precisam nascer alinhados e dentro da via na contraprova');
      for(const o of c.legacyOrigin.filter(o=>o.classic)){
        assert(c.legacySamples.some(e=>e.id===o.id&&e.t<1&&e.drive),'Não registrou a partida do ator legado');
      }
    }
    if(legacy&&c.qualifiedStock.length){
      assert(c.legacySamples.some(e=>e.drive&&e.afterResolve),'Sonda não capturou a execução de uma rota nativa');
      assert(c.legacySamples.every(e=>!e.gapActor||e.gapActor.distance<=e.gapActor.ahead),'Fonte do vão inválida');
    }
    if(trace){
      assert.equal(c.bindSamples.filter(e=>e.reason!=='aceito').length,c.count.bindRejected);
      assert(c.bindSamples.length<=c.count.qualified&&c.bindSamples.length-c.count.bindRejected>=c.status.acquired);
      assert(c.bindSamples.filter(e=>e.reason==='aproximacao').every(e=>Object.values(e.gates).some(Boolean)));
    }
    assert.equal(c.count.attempts,c.count.noBinding+c.count.unlistedEdge+c.count.unlistedProfile+c.count.exactRejected+c.count.qualified);
  }
  // O resultado é diagnóstico: zero admissões ou amostras inseguras
  // devem aparecer no artefato, não virar aceitação da cobertura.
};
