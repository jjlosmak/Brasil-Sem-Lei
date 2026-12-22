'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneExpansion(page, url, artifacts) {
  const errors=[];
  const climate=process.argv.includes('--marco9-chuva-malha');
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;let seed=20261201;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>
    route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
  await page.locator('#btnNew').waitFor();
  for(const name of ['lane-driving','lane-junction','lane-expansion']) await page.addScriptTag({url:`${url}/js/${name}.js`});
  const report=await page.evaluate(climate=>{
    const reports={};
    player.car=null; peds.slice().forEach(p=>removePed(p));
    // Sem código por cidade: mesma admissão, física e auditoria, sobre a
    // malha real. Este recorte isola a condução; não liga tráfego ambiente.
    function drive(graph,d,weather){
      setWeather(weather,true);
      const i=d.entry.points.findIndex(p=>Math.hypot(p.x-d.entry.points[0].x,p.z-d.entry.points[0].z)>=4);
      const p=d.entry.points[i],q=d.entry.points[i+1];
      const v=spawnVehicle({...p,heading:Math.atan2(p.x-q.x,p.z-q.z),type:'popular',mode:'route',fixed:true});
      v.ruaLocal=true;
      const control=LaneJunction.create(graph,d.junction);
      const driver=LaneDriving.create(v,graph,d.laneIds,5,true,control,null,{adaptiveWeather:true,queueOnGuide:true});
      const finish=driver.crossings[0].exit+Math.min(10,d.exit.length-5);
      let arrived=false, outside=0, staticContacts=0, seconds=0, maxSpeed=0;
      for(let f=0;f<60*68;f++){
        const dt=1/60;T+=dt;driver.step(dt);
        const a=vLen(v)/2,b=vHalfW(v),fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
        let over=false;
        for(let i=0;i<=12&&!over;i++)for(let j=0;j<=6;j++){
          const l=-a+i*a/6,s=-b+j*b/3;
          if (!trafficRoad(v.pos.x+fx*l-fz*s,v.pos.z+fz*l+fx*s)){over=true;break;}
        }
        if(over)outside++;
        if(carCircles(v).some(p=>colliders.some(c=>circleAABB(p.x,p.z,1.05,c))))staticContacts++;
        resolveCar(v);updateCarSuspension(v,dt);
        maxSpeed=Math.max(maxSpeed,v.speed);
        seconds=f*dt;
        if(driver.telemetry.station>=finish){arrived=true;break;}
      }
      control.unregister(v);removeVehicle(v);
      return {weather,arrived,outside,staticContacts,seconds,maxSpeed};
    }
    for(const map of ['porto','vila','sertao']){
      setMap(map); vehicles.slice().forEach(v=>removeVehicle(v));
      const graph=LaneExpansion.live(map);
      const demos=LaneExpansion.demonstrations(graph);
      const planner=LaneExpansion.routes(graph);
      const verified=demos.filter(d=>{
        const v={type:'popular',mode:'route',ruaLocal:true,driver:true, pos:d.entry.points[0]};
        const driver=LaneDriving.create(v,graph,d.laneIds);
        return driver && LaneDriving.routeFits(v,driver.points,1) && !!planner.find(...d.laneIds);
      });
      reports[map]={roads:graph.roads.length,lanes:graph.lanes.length,links:graph.connections.length,
        rejected:graph.issues.length, demos:verified.slice(0,5).map(d=>({
          entry:graph.roads.find(r=>r.id===d.entry.roadId).name, exit:graph.roads.find(r=>r.id===d.exit.roadId).name,
          approach:d.entry.length,departure:d.exit.length, from:d.entry.from,to:d.exit.to,
        }))};
      if(climate) {
        // A seleção se baseia no grafo e envelope validado, nunca no nome.
        reports[map].climate=verified.slice(0,3).map(d=>({
          entry:graph.roads.find(r=>r.id===d.entry.roadId).name,
          exit:graph.roads.find(r=>r.id===d.exit.roadId).name,
          junction:d.junction, runs:[0,2,3].map(w=>drive(graph,d,w)),
        }));
        setWeather(0,true);
      }
    }
    setMap('vila');vehicles.slice().forEach(v=>removeVehicle(v));
    const before=LaneExpansion.live('vila');
    ruaAdd('vila','QA - extensão nova','asfalto',9,[[126,20],[143,20],[164,20]],{oneway:true,lanePolicy:{speedLimitKmh:25}});
    const after=LaneExpansion.live('vila');
    const street=after.roads.find(r=>r.name==='QA - extensão nova');
    const lanes=after.lanes.filter(l=>l.roadId===street.id);
    const links=after.connections.filter(l=>lanes.some(a=>a.id===l.to));
    const router=LaneExpansion.routes(after);
    let physical = null;
    for (const link of links) {
      const route=router.find(link.from,link.to);
      if (!route) continue;
      const lane=after.lanes.find(l=>l.id===link.from);
      const start=lane.points[Math.max(0,lane.points.length-42)], q=lane.points[Math.max(1,lane.points.length-41)];
      const vehicle=spawnVehicle({...start, heading:Math.atan2(start.x-q.x,start.z-q.z),type:'popular',mode:'route',fixed:true});
      vehicle.ruaLocal=true;
      const control=LaneJunction.create(after,link.junction);
      const guide=LaneDriving.create(vehicle,after,route.laneIds);
      if (!guide || !LaneDriving.routeFits(vehicle,guide.points,1)) { removeVehicle(vehicle); continue; }
      const driver=LaneDriving.create(vehicle,after,route.laneIds,7.6,true,control);
      const target=driver.points.at(-1);
      let outside=0, arrived=false, seconds=0;
      for(let f=0;f<60*95;f++){
        const dt=1/60;T+=dt;driver.step(dt);resolveCar(vehicle);updateCarSuspension(vehicle,dt);
        outside+=Number(trafficOffRoad(vehicle,vehicle.pos.x,vehicle.pos.z,vehicle.heading)>0);
        seconds=f*dt;
        if(Math.hypot(vehicle.pos.x-target.x,vehicle.pos.z-target.z)<.7 && Math.abs(vehicle.speed)<.25){arrived=true;break;}
      }
      physical={arrived,outside,seconds,exit:target.x};
      removeVehicle(vehicle);
      if(arrived&&!outside) break;
    }
    reports.newRoad={before:before.roads.length,after:after.roads.length,lanes:lanes.map(l=>[l.direction,l.speedLimitKmh]),
      integrations:links.length, paths:links.filter(l=>router.find(l.from,l.to)).length, physical,
      issues:after.issues.filter(i=>i.id.includes('QA - extensão nova'))};
    return reports;
  },climate);
  console.log(JSON.stringify(report,null,2));
  await fs.writeFile(path.join(artifacts,climate?'marco9-chuva-malha.json':'lane-expansion.json'),JSON.stringify(report,null,2)+'\n');
  assert.deepEqual(errors,[]);
  for(const map of ['porto','vila','sertao']) assert(report[map].lanes>0&&report[map].links>0&&report[map].demos.length>0,map);
  if(climate)for(const map of ['porto','vila','sertao']){
    const rows=report[map].climate;
    assert(rows.length&&rows.every(d=>d.runs.every(r=>r.arrived&&!r.outside&&!r.staticContacts)),JSON.stringify({map,rows}));
    assert(rows.every(d=>d.runs[0].maxSpeed>d.runs[1].maxSpeed&&d.runs[1].maxSpeed>d.runs[2].maxSpeed),map);
  }
  assert.equal(report.newRoad.after,report.newRoad.before+1);
  assert.deepEqual(report.newRoad.lanes,[[1,25]]);
  assert(report.newRoad.physical?.arrived && report.newRoad.physical.outside===0, JSON.stringify(report.newRoad));
  assert(report.newRoad.integrations>0&&report.newRoad.paths>0,'a via nova precisa ganhar conexão e rota sem cadastro extra');
};
