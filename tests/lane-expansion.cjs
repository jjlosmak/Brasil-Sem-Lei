'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneExpansion(page, url, artifacts) {
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;let seed=20261201;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>
    route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
  await page.locator('#btnNew').waitFor();
  for(const name of ['lane-driving','lane-junction','lane-expansion']) await page.addScriptTag({url:`${url}/js/${name}.js`});
  const report=await page.evaluate(()=>{
    const reports={};
    player.car=null; peds.slice().forEach(p=>removePed(p));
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
  });
  console.log(JSON.stringify(report,null,2));
  await fs.writeFile(path.join(artifacts,'lane-expansion.json'),JSON.stringify(report,null,2)+'\n');
  assert.deepEqual(errors,[]);
  for(const map of ['porto','vila','sertao']) assert(report[map].lanes>0&&report[map].links>0&&report[map].demos.length>0,map);
  assert.equal(report.newRoad.after,report.newRoad.before+1);
  assert.deepEqual(report.newRoad.lanes,[[1,25]]);
  assert(report.newRoad.physical?.arrived && report.newRoad.physical.outside===0, JSON.stringify(report.newRoad));
  assert(report.newRoad.integrations>0&&report.newRoad.paths>0,'a via nova precisa ganhar conexão e rota sem cadastro extra');
};
