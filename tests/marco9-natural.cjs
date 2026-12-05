'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function natural(first,url,artifacts){
  const seed=Number(process.env.BSL_QA_SEED??20261203),seconds=Number(process.env.BSL_QA_SECONDS??30);
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  assert(Number.isInteger(seconds)&&seconds>=10&&seconds<=120);
  const browser=first.context().browser(),cases=[],errors=[];
  for(const map of ['porto','vila','sertao'])for(const weather of [0,2]){
    const page=cases.length?await browser.newPage({viewport:{width:1280,height:800}}):first;
    page.on('pageerror',err=>errors.push(err.message));
    const save=JSON.stringify({story:5,money:1234,st:{intro:true},map});
    try{
      await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
        r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
      await page.addInitScript(({seed,save})=>{
        let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
        requestAnimationFrame=()=>0;localStorage.setItem('santaesperanca_save_v1',save);
      },{seed,save});
      await page.goto(url+'/?marco9=campanha',{waitUntil:'domcontentloaded',timeout:80000});
      await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
      await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
      await page.getByRole('button',{name:'Ativar piloto de campanha'}).click();
      await page.waitForFunction(()=>Marco9Campaign.report().wanted,null,{polling:50,timeout:12000});
      const result=await page.evaluate(({map,weather,seconds,save})=>{
        if(curMap!==map)throw Error('Continuar não abriu a cidade do save de teste');
        setWeather(weather,true);T=0;TL.t=0;
        const local=v=>regionOf(v.pos.x,v.pos.z)===map;
        const initial=vehicles.filter(local),stock=initial.filter(v=>v.ruaLocal&&v.mode==='route'&&v.driver);
        const origin=new Map(initial.map(v=>[v,v.pos.clone()])),initialCount=vehicles.length;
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
        const count={attempts:0,noBinding:0,unlistedEdge:0,unlistedProfile:0,exactRejected:0,qualified:0,bindRejected:0};
        const observed=new Map(),detail=new Map(),events=[];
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
          const dt=1/60;T+=dt;step(dt);
          const r=Marco9Campaign.report(),v=r.owner?.v;
          if(r.acquired>acquired){
            acquired=r.acquired;
            events.push({event:'acquired',t:T,type:v?.type,region:v&&regionOf(v.pos.x,v.pos.z)});
          }
          const done=r.released+r.returned+r.withdrawn;
          if(done>ended){ended=done;events.push({event:r.last.kind,t:T,noJump:r.last.noJump,sameRoute:r.last.sameRoute});}
          if(v)ownerFrames++;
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
          lastOwner=v;
        }
        const r=Marco9Campaign.report();
        return {map,weather,wet,seconds,initialTotal:origin.size,localMoved:vehicles.filter(v=>origin.get(v)?.distanceTo(v.pos)>.5).length,
          stock:inventory,globalInitialCount:initialCount,globalFinalCount:vehicles.length,
          boundNativeProfiles:new Set(inventory.flatMap(s=>s.bound.map(b=>b.edge+' / '+b.profile))).size,
          edgeStock:inventory.filter(s=>s.edgeMatches.length>0).map(s=>s.type),qualifiedStock:inventory.filter(s=>s.profileMatches.length>0).map(s=>s.type),
          count,observed:[...observed.values()],listedAttempts:[...detail.values()],events,
          status:{wanted:r.wanted,acquired:r.acquired,returned:r.returned,released:r.released,withdrawn:r.withdrawn,pending:!!r.owner},
          ownerFrames,off,contacts,staticHit,poseJump,sameSave:save===localStorage.getItem('santaesperanca_save_v1')};
      },{map,weather,seconds,save});
      cases.push(result);
      const {stock,observed,...summary}=result;
      console.log(JSON.stringify(summary));
    }finally{await page.close();}
  }
  await fs.writeFile(path.join(artifacts,`marco9-natural-${seed}-${seconds}s.json`),JSON.stringify({seed,cases,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  assert.equal(cases.length,6);
  for(const c of cases){
    assert(c.status.wanted&&c.initialTotal>0&&c.localMoved>0&&c.stock.length>0&&c.count.attempts>0&&c.sameSave,JSON.stringify(c));
    assert(c.weather?c.wet>.05:c.wet===0,JSON.stringify(c));
    assert.equal(c.count.attempts,c.count.noBinding+c.count.unlistedEdge+c.count.unlistedProfile+c.count.exactRejected+c.count.qualified);
  }
  // O resultado é diagnóstico: zero admissões ou amostras inseguras
  // devem aparecer no artefato, não virar aceitação da cobertura.
};
