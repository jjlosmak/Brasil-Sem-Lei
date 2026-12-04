'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function testExistingRouteBindings(page,url,artifacts){
  const errors=[],seedValue=Number(process.env.BSL_QA_SEED??20261203);
  assert(Number.isInteger(seedValue)&&seedValue>=0&&seedValue<=0xffffffff);
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}';
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
    r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.addInitScript(({save,seedValue})=>{
    let seed=seedValue;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    window.requestAnimationFrame=()=>0;
    localStorage.setItem('santaesperanca_save_v1',save);
  },{save,seedValue});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
  await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
  await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
  await page.addScriptTag({url:url+'/js/lane-expansion.js'});
  const result=await page.evaluate(()=>{
    const saved=localStorage.getItem('santaesperanca_save_v1'),maps={};
    const actors=vehicles.filter(v=>v.ruaLocal&&RUAS_LOOP_STEPS.has(v.route));
    const originals=actors.map(v=>({v,route:v.route,ri:v.ri,json:JSON.stringify(v.route),x:v.pos.x,z:v.pos.z,h:v.heading}));
    let positive=null;
    for(const map of ['porto','vila','sertao']){
      setMap(map);
      const graph=LaneExpansion.live(map);
      const rows=actors.filter(v=>regionOf(v.pos.x,v.pos.z)===map).map(v=>{
        const steps=RUAS_LOOP_STEPS.get(v.route);
        const matches=steps.flatMap(s=>{
          const ri=s.start+1,b=LaneExpansion.binding(graph,{route:v.route,ri});
          if(!b)return [];
          if(b.step!==s||b.entry.direction!==s.inArc.dir||b.exit.direction!==s.outArc.dir||b.route!==v.route||
             b.edge.from!==b.entry.id||b.edge.to!==b.exit.id)throw Error('Vínculo alterou rota ou direção');
          positive??={graph,route:b.route,ri,step:s,edge:b.edge};
          return [{from:s.inArc.road.name,to:s.outArc.road.name,edge:b.edge.id}];
        });
        return {type:v.type,legs:steps.length,matches};
      });
      maps[map]={actors:rows.length,legs:rows.reduce((n,r)=>n+r.legs,0),matches:rows.reduce((n,r)=>n+r.matches.length,0),rows};
    }
    const {graph,route,ri,step,edge}=positive;
    const guarded={route,ri};
    const blockedGraph={...graph,connections:graph.connections.filter(d=>d!==edge)};
    const scheduled=ruaTrafficLoop(RUAS_LOOP_STEPS.get(route).map(s=>s.inArc));
    scheduled[step.end].stop=true;
    const otherMap=LaneExpansion.live('sertao');
    const negative=[
      LaneExpansion.binding(graph,{...guarded,route:route.slice()}),
      LaneExpansion.binding(graph,{...guarded,ri:step.turn}),
      LaneExpansion.binding(graph,{...guarded,route:scheduled}),
      LaneExpansion.binding(blockedGraph,guarded),
      LaneExpansion.binding(graph,guarded,'bus'),
      LaneExpansion.binding(otherMap,guarded),
    ].every(x=>x===null);
    // Nova rua em uma sessão isolada, sem entrada no catálogo do piloto.
    setMap('vila');
    const added=ruaAdd('vila','QA - nova ligação','asfalto',9,[[126,20],[143,20],[164,20]],{oneway:true});
    const expanded=LaneExpansion.live('vila');
    const outgoing=expanded.lanes.find(l=>l.roadId===expanded.sourceIds.get(added));
    const incoming=expanded.lanes.find(l=>expanded.connections.some(e=>e.from===l.id&&e.to===outgoing?.id));
    const prior=[...expanded.sourceIds].find(([,id])=>id===incoming?.roadId)?.[0];
    let newRoad=false;
    if(prior&&incoming){
      const build=dir=>ruaTrafficLoop([{road:prior,dir:incoming.direction},{road:added,dir}]);
      const legal=LaneExpansion.binding(expanded,{route:build(1),ri:1});
      const reverse=LaneExpansion.binding(expanded,{route:build(-1),ri:1});
      newRoad=legal?.exit===outgoing&&reverse===null;
    }
    setMap('porto');
    return {maps,negative,newRoad,sameSave:localStorage.getItem('santaesperanca_save_v1')===saved,
      unchanged:originals.every(({v,route,ri,json,x,z,h})=>v.route===route&&v.ri===ri&&JSON.stringify(v.route)===json&&
        v.pos.x===x&&v.pos.z===z&&v.heading===h)};
  });
  const report={seedValue,...result,errors};
  await fs.writeFile(path.join(artifacts,`marco9-vinculo-${seedValue}.json`),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
  assert.deepEqual(errors,[]);
  assert(result.negative&&result.unchanged&&result.sameSave&&result.newRoad);
  for(const m of ['porto','vila','sertao'])assert(result.maps[m].actors&&result.maps[m].matches,m);
};
