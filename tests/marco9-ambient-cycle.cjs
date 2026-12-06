'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

// Executado somente na inicialização da campanha servida pela sonda.
function ambientCircuit(map,type,start,to){
  const graph=RUAS_GRAFOS[map];
  const hint={x:(start.x+to.x)/2,z:(start.z+to.z)/2};
  const dx=to.x-start.x,dz=to.z-start.z;
  const road=ruaSnap(hint,RUAS[map]).road;
  const a=road.points[0],b=road.points.at(-1);
  const dir=(b.x-a.x)*dx+(b.z-a.z)*dz>0?1:-1;
  const from=dir===1?road.from:road.to,end=dir===1?road.to:road.from;
  const seed=graph.get(from)?.find(arc=>arc.road===road&&arc.dir===dir);
  const back=seed&&ruaGraphPath(graph,end,from,road);
  if(!back?.path.length)throw Error('Não há retorno conectado na direção pretendida');
  const arcs=[seed,...back.path],route=ruaTrafficLoop(arcs);
  const step=RUAS_LOOP_STEPS.get(route)[0],positions=[];
  for(let i=step.start;i<step.turn-1;i++){
    const p=route[i],q=route[i+1],x=q.x-p.x,z=q.z-p.z,l=x*x+z*z;
    const t=ruaProject(start.x,start.z,p,x,z,l);
    const spawn={x:p.x+t*x,z:p.z+t*z,heading:Math.atan2(-x,-z),ri:i+1};
    if(Math.hypot(q.x-spawn.x,q.z-spawn.z)<.9){
      const following=route[i+2];
      if(following?.turn)continue;
      spawn.ri++;
    }
    if(freeSpot(spawn.x,spawn.z,5))positions.push(spawn);
  }
  positions.sort((p,q)=>Math.hypot(p.x-start.x,p.z-start.z)-Math.hypot(q.x-start.x,q.z-start.z));
  const at=positions[0];
  if(!at||Math.hypot(at.x-start.x,at.z-start.z)>6)throw Error('Sem ponto livre perto do nascimento anterior');
  const {ri,...pose}=at,actor=spawnVehicle({...pose,mode:'route',type});
  actor.route=route;actor.ri=ri;actor.routeSpeed=9;actor.ruaLocal=true;
  window.marco9AmbientActors??=new Map();
  window.marco9AmbientActors.set(actor,{arcs:arcs.map(arc=>({name:arc.road.name,from:arc.dir===1?arc.road.from:arc.road.to,
    to:arc.next,dir:arc.dir,oneway:arc.road.oneway})),length:route.length,start:ri});
}

async function install(page,{tangent=false,windows=false,margin=false}={}){
  const source=async name=>fs.readFile(path.join(__dirname,'../js/'+name+'.js'),'utf8');
  const replace=(s,needle,value)=>{
    assert.equal(s.split(needle).length,2,'Ponto de inicialização mudou: '+needle);return s.replace(needle,value);
  };
  let ruas=replace(await source('ruas'),'function ruasTraffic(){\n  ruasGraph();',
    'function ruasTraffic(){\n  if(!RUAS_GRAFOS.sertao)ruasGraph();');
  if(tangent){
    const helper=require('./marco9-ambient-curve.cjs');
    ruas=replace(ruas,'    const turn=[];\n    for(const t of [.25,.5,.75,1]){',
      '    const fitted=qaAmbientTangent(leg,next,arcs[i],arcs[(i+1)%arcs.length]);\n    const turn=fitted??[];\n    if(!fitted)for(const t of [.25,.5,.75,1]){')+'\n'+helper.toString();
  }
  if(windows){
    const helper=require('./marco9-ambient-window.cjs');
    ruas=replace(ruas,'  const legs=arcs.map(({road,dir})=>{',`  const defaults=arcs.map(({road,dir})=>{
    const last=road.points.length-1,trim=Math.min(last/4,5.5*last/road.size);
    return dir>0?[trim,last-trim]:[last-trim,trim];
  });
  const {starts,ends,turns}=qaAmbientWindows(arcs,defaults,${margin});
  const legs=arcs.map(({road,dir},i)=>{`);
    ruas=replace(ruas,'    const trim=Math.min(last/4,5.5*last/road.size);\n    const lane=ruaTrafficOffset(road);','    const lane=ruaTrafficOffset(road);');
    ruas=replace(ruas,'trimmed:ruaSlice(road,dir>0?trim:last-trim,dir>0?last-trim:trim,lane)',
      'trimmed:ruaSlice(road,starts[i]??defaults[i][0],ends[i]??defaults[i][1],lane)');
    ruas=replace(ruas,'    const turn=[];\n    for(const t of [.25,.5,.75,1]){',
      '    const turn=turns[i]??[];\n    if(!turns[i])for(const t of [.25,.5,.75,1]){')+'\n'+helper.toString();
  }
  const old="[['pickup',0],['fusca',3]].forEach(([t,i])=>{const p=R[i];const v=spawnVehicle({x:p.x,z:p.z,heading:i<3?Math.PI/2:-Math.PI/2,mode:'route',type:t});v.route=R;v.ri=(i+1)%R.length;v.routeSpeed=9;});";
  const sertao=replace(await source('sertao'),old,
    "ruasGraph();[['pickup',0],['fusca',3]].forEach(([type,i])=>ambientCircuit('sertao',type,R[i],R[(i+1)%R.length]));");
  await page.route(/\/js\/ruas\.js(?:\?|$)/, r=>r.fulfill({body:ruas,contentType:'text/javascript'}));
  await page.route(/\/js\/sertao\.js(?:\?|$)/, r=>r.fulfill({body:sertao+'\n'+ambientCircuit.toString(),contentType:'text/javascript'}));
}

module.exports={install};
