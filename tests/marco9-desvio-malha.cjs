'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
module.exports=async function scouts(p,url,artifacts){
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{requestAnimationFrame=()=>0;});
  await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await p.goto(url,{waitUntil:'networkidle',timeout:80000});
  await p.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:60000,polling:100});
  await p.addScriptTag({url:url+'/js/lane-expansion.js'});
  const result=await p.evaluate(()=>{
    const out={};
    for(const mapName of ['porto','vila','sertao']){
      setMap(mapName);
      const g=LaneExpansion.live(mapName),routes=LaneExpansion.routes(g);
      const lanes=new Map(g.lanes.map(l=>[l.id,l])),roads=new Map(g.roads.map(r=>[r.id,r.name]));
      const tests={connections:g.connections.length,structuralRefusals:g.issues.length,possiblePairs:0,passed:0,examples:[]};
      for(const [from,all] of routes.outgoing){
        const lane=lanes.get(from);
        const edges=all.filter(e=>e.allowed.includes('car')&&e.level==='surface');
        if(edges.length<2||lane.length<13)continue;
        const j=lane.points.length-1;
        let i=j;
        for(let l=0;i>0&&l<11;i--)l+=Math.hypot(lane.points[i].x-lane.points[i-1].x,lane.points[i].z-lane.points[i-1].z);
        const start=lane.points[i],q=lane.points[i+1];
        if(!q)continue;
        const actor={x:start.x,z:start.z,h:Math.atan2(start.x-q.x,start.z-q.z),a:2.05,b:.9};
        const local=colliders.map(c=>({x:(c.minX+c.maxX)/2,z:(c.minZ+c.maxZ)/2,h:0,a:(c.maxZ-c.minZ)/2,b:(c.maxX-c.minX)/2}))
          .filter(o=>Math.hypot(o.x-actor.x,o.z-actor.z)<55+Math.hypot(o.a,o.b));
        const route=e=>lane.points.slice(i+1).concat(e.points.slice(1),lanes.get(e.to).points.slice(1));
        const possible=edges.map(e=>({edge:e,id:e.to,legal:lane.to===lanes.get(e.to).from,points:route(e)}));
        for(const opt of possible){
          const dest=lanes.get(opt.id);
          if(!opt.legal||dest.points.length<12)continue;
          const target=dest.points[Math.floor(11/dest.length*(dest.points.length-1))], next=dest.points[Math.floor(11/dest.length*(dest.points.length-1))+1];
          if(!target||!next)continue;
          const marker={x:target.x,z:target.z,h:Math.atan2(target.x-next.x,target.z-next.z),a:2.4,b:1,stationary:true};
          tests.possiblePairs++;
          const r=RouteClearance.choose(actor,opt.points,possible.filter(c=>c.id!==opt.id),{road:trafficRoad,obstacles:local.concat(marker)});
          if(r.action!=='detour')continue;
          tests.passed++;
          if(tests.examples.length<3)tests.examples.push({from:roads.get(lane.roadId),blocked:roads.get(dest.roadId),to:roads.get(lanes.get(r.id).roadId),checked:r.checked.walked,level:opt.edge.level});
        }
      }
      out[mapName]=tests;
    }
    return out;
  });
  assert.deepEqual(errors,[]);
  for(const [map,r] of Object.entries(result))
    assert(r.possiblePairs>0&&r.passed>0&&r.passed<=r.possiblePairs,'Nenhuma conexão alternativa verificada em '+map);
  await fs.writeFile(path.join(artifacts,'marco9-desvio-malha-reuso.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result));
};
