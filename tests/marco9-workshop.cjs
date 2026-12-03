'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');

module.exports = async function workshop(page, url, artifacts) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().includes('404')) console.error(message.text()); });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', r =>
    r.fulfill({path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript'}));
  const save = '{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}';
  await page.addInitScript(save => {
    let seed = 20261203;
    Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    window.pendingFrame = null;
    requestAnimationFrame = callback => { window.pendingFrame = callback; return 0; };
    localStorage.setItem('bc_gfx','1');
    localStorage.setItem('santaesperanca_save_v1',save);
  }, save);
  await page.goto(url, {waitUntil:'domcontentloaded', timeout:80000});
  await page.getByRole('button', {name:'LABORATÓRIO DE TRÂNSITO', exact:true}).click({timeout:80000});
  await page.waitForFunction(() => typeof LaneDriving !== 'undefined' && started && player.car, null, {timeout:80000,polling:100});
  await page.getByLabel('Cenário').selectOption({label:'Marco 9 · Curva das Oficinas'},{timeout:15000});
  const toggle = page.getByRole('button',{name:'Liberar saída', exact:true});
  await toggle.waitFor({timeout:8000});

  const geometry = await page.evaluate(() => {
    const original = marketLaneNetwork();
    const turn = LaneNetwork.workshopTurn(original,marketLaneWorld());
    const start = original.lanes.find(l=>l.id===turn.laneIds[0]).points[0];
    const actor = {type:'popular',parts:{L:3.72},mode:'route',driver:true,ruaLocal:true,pos:start};
    const previous = LaneDriving.create(actor,original,turn.laneIds);
    const revised = LaneDriving.create(actor,turn.network,turn.laneIds);
    return {oldFits:LaneDriving.routeFits(actor,previous.points,.85),
      newFits:LaneDriving.routeFits(actor,revised.points,.85),
      crossing:revised.crossings[0], originalStillRejected:!LaneDriving.routeFits(actor,
        LaneDriving.create(actor,original,turn.laneIds).points,.85)};
  });
  assert(!geometry.oldFits && geometry.newFits && geometry.originalStillRejected,JSON.stringify(geometry));
  const advance = seconds => page.evaluate(s => {
    for(let i=0;i<s*60;i++) CityTrafficLab.advance(1/60);
    CityTrafficLab.updateMetrics();
    return CityTrafficLab.loadReport(true);
  }, seconds);
  const blocked = await advance(24);
  const waiting = await page.locator('#cityTrafficMetrics').textContent();
  console.log({geometry,blocked,waiting});
  assert.equal(blocked.pending.length,2);
  assert.equal(blocked.finished,0);
  assert.equal(blocked.rejected+blocked.outside+blocked.contacts,0);
  assert(blocked.pending.every(v=>v.station+1.86 < v.entry && Math.abs(v.speed)<.3),JSON.stringify(blocked));
  assert(blocked.pending.some(v=>v.reason==='exitStops'),JSON.stringify(blocked));
  assert(blocked.pending[0].station-blocked.pending[1].station>4,JSON.stringify(blocked));
  assert.match(waiting,/Esperas pela saída: [1-9]/);
  assert.match(waiting,/Relocalizações: 0 · Desvios: 0/);

  // Capture a real rendered frame in the actual lab while the cars wait.
  await page.evaluate(()=>pendingFrame(performance.now()));
  await page.screenshot({path:path.join(artifacts,'marco9-workshop-blocked.png'),timeout:80000});

  await toggle.click();
  const released = await advance(34);
  console.log({released});
  assert.equal(released.finished,2,JSON.stringify(released));
  assert.equal(released.rejected+released.outside+released.contacts+released.pending.length,0);
  assert.match(await page.locator('#cityTrafficMetrics').textContent(),
    /Suspeitas de travamento: 0 · Ocorrências no teste: 0 · Relocalizações: 0 · Desvios: 0/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),save);
  await page.getByLabel('Cenário').selectOption({label:'Marco 9 · Retomada da rota'},{timeout:15000});
  await toggle.waitFor({timeout:8000});
  const heldReturn = await advance(24);
  assert.equal(heldReturn.pending.length,1);
  assert.equal(heldReturn.pending[0].reason,'exitStops');
  assert.equal(await page.evaluate(()=>CityTrafficLab.workshopReturnReport().handoff),null);
  await toggle.click();
  const returned = await page.evaluate(() => {
    const v = vehicles.find(car=>car.ruaLocal && car.mode==='route');
    if (!v) throw Error('NPC de rota inexistente');
    const originalRoute = v.route, index = v.ri;
    const road = RUAS.porto.find(r => r.name==='Rua das Oficinas');
    const loop = ruaGraphPath(RUAS_GRAFOS.porto,road.to,road.from,road);
    const sameRoute = JSON.stringify(originalRoute)===JSON.stringify(ruaTrafficLoop([{road,dir:1},...loop.path]));
    const dt=1/60, snapshot=()=>[v.pos.x,v.pos.y,v.pos.z,v.heading,v.speed,v.routeHeading];
    let guards=null, seamless=null, maximumStep=0, maxYaw=0, maxSpeedChange=0, minSpeed=Infinity, samples=0;
    const touched = new Set(), commit=Marco9Return.commit;
    Marco9Return.commit=(car,state,station)=>{
      if (Marco9Return.nextTarget(car,state,station)!==null) {
        guards = {
          beforeExit:Marco9Return.nextTarget(car,state,state.crossing.exit)===null,
          stopped:Marco9Return.nextTarget({...car,speed:0},state,station)===null,
          opposite:Marco9Return.nextTarget({...car,heading:car.heading+Math.PI},state,station)===null,
          staleRoute:Marco9Return.nextTarget({...car,route:car.route.slice()},state,station)===null,
          changedIndex:Marco9Return.nextTarget({...car,ri:car.ri+1},state,station)===null,
          stopNotSkipped: (() => {
            const gate=state.plan.route[state.index], mark=gate.stop;
            gate.stop=true;
            try { return Marco9Return.nextTarget(car,state,station)===null; }
            finally { if (mark===undefined) delete gate.stop; else gate.stop=mark; }
          })(),
        };
      }
      const before=snapshot();
      const result=commit(car,state,station);
      if(result) seamless = snapshot().every((part,i)=>part===before[i]) && car.route===originalRoute;
      return result;
    };
    let report;
    try {
      for(let i=0;i<55*60;i++){
        const prev = snapshot(), before = CityTrafficLab.workshopReturnReport();
        CityTrafficLab.advance(dt);
        report = CityTrafficLab.workshopReturnReport();
        if (report.handoff && !before.advanced) {
          const next = snapshot();
          touched.add(v.ri); samples++;
          maximumStep=Math.max(maximumStep,Math.hypot(next[0]-prev[0],next[2]-prev[2]));
          maxYaw=Math.max(maxYaw,Math.abs(wrapAng(next[3]-prev[3])));
          maxSpeedChange=Math.max(maxSpeedChange,Math.abs(next[4]-prev[4]));
          minSpeed=Math.min(minSpeed,next[4]);
        }
        if(report.advanced || report.rejected) break;
      }
    } finally { Marco9Return.commit=commit; }
    CityTrafficLab.updateMetrics();
    return {report,sameRoute,sameArray:v.route===originalRoute,index,guards,seamless,maximumStep,maxYaw,maxSpeedChange,minSpeed,
      samples,nativeIndices:[...touched],position:{x:v.pos.x,z:v.pos.z}};
  });
  console.log({returned});
  assert(returned.sameRoute && returned.sameArray && returned.seamless,JSON.stringify(returned));
  assert(returned.guards && Object.values(returned.guards).every(Boolean),JSON.stringify(returned));
  assert.equal(returned.report.finished,1,JSON.stringify(returned));
  assert.equal(returned.report.outside+returned.report.contacts+returned.report.refused,0);
  const {from,to}=returned.report.handoff;
  assert.equal(from,returned.index);
  assert(to>from);
  assert.deepEqual(returned.nativeIndices,[to,to+1,to+2,to+3]);
  assert(returned.samples>30 && returned.maximumStep<.16 && returned.maxYaw<.03 && returned.maxSpeedChange<.2 &&
    returned.minSpeed>2,JSON.stringify(returned));
  assert.match(await page.locator('#cityTrafficNotice').textContent(),/Rota original retomada/);
  await page.evaluate(()=>pendingFrame(performance.now()));
  await page.screenshot({path:path.join(artifacts,'marco9-workshop-return.png'),timeout:80000});
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),save);
  await page.getByLabel('Cenário').selectOption({label:'Marco 9 · Preferência e fila'},{timeout:15000});
  await toggle.waitFor({timeout:8000});
  await advance(24);
  const flowHeld = await page.evaluate(()=>CityTrafficLab.workshopReturnReport());
  console.log('Marco 9 bloqueado com fluxo',JSON.stringify(flowHeld));
  assert.equal(flowHeld.actors.length,3,JSON.stringify(flowHeld));
  assert.deepEqual(flowHeld.passages,[]);
  assert.equal(flowHeld.handoff,null);
  assert.equal(flowHeld.contacts+flowHeld.outside+flowHeld.refused,0);
  assert(flowHeld.actors.every(v=>v.station+1.86<v.entry && Math.abs(v.speed)<.3),JSON.stringify(flowHeld));
  assert(flowHeld.waits.exitStops>0 && flowHeld.waits.queueStops>0,JSON.stringify(flowHeld));
  await toggle.click();
  const flowReleased = await page.evaluate(() => {
    let outsideTicks=0, contactTicks=0, report, firstNativeStep;
    let previous=null;
    for(let i=0;i<60*50;i++){
      CityTrafficLab.advance(1/60);
      report=CityTrafficLab.workshopReturnReport();
      const cars=vehicles.filter(v=>v.mode==='route' && v.ruaLocal);
      if(cars.some(v=>trafficOffRoad(v,v.pos.x,v.pos.z,v.heading)))outsideTicks++;
      for(const v of cars) {
        if(vehicles.some(o=>o!==v && trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03))contactTicks++;
      }
      const resumed=cars.find(v=>v.route?.length);
      if(report.handoff && !firstNativeStep && resumed && previous) {
        firstNativeStep={displacement:Math.hypot(resumed.pos.x-previous.x,resumed.pos.z-previous.z),
          yaw:Math.abs(wrapAng(resumed.heading-previous.heading)),speed:resumed.speed};
      }
      if(resumed)previous={x:resumed.pos.x,z:resumed.pos.z,heading:resumed.heading};
      if(report.finished===3||report.rejected)break;
    }
    CityTrafficLab.updateMetrics();
    return {report,outsideTicks,contactTicks,firstNativeStep};
  });
  console.log('Marco 9 liberado com fluxo',JSON.stringify(flowReleased));
  const flow=flowReleased.report;
  assert.deepEqual(flow.passages,['Via Principal','Via Principal','Rua das Oficinas']);
  assert(flow.waits.priorityStops > 0,JSON.stringify(flow));
  assert.equal(flow.finished,3,JSON.stringify(flow));
  assert(flow.handoff && flow.advanced >= flow.handoff.to+3,JSON.stringify(flow));
  assert.equal(flow.outside+flow.contacts+flow.refused+flowReleased.outsideTicks+flowReleased.contactTicks,0);
  assert(flowReleased.firstNativeStep?.displacement<.16 && flowReleased.firstNativeStep.yaw<.03);
  await page.evaluate(()=>pendingFrame(performance.now()));
  await page.screenshot({path:path.join(artifacts,'marco9-workshop-flow.png'),timeout:80000});
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),save);
  assert.deepEqual(errors,[]);
  await fs.writeFile(path.join(artifacts,'marco9-workshop.json'),JSON.stringify({geometry,blocked,released,heldReturn,returned,flowHeld,flowReleased},null,2)+'\n');
};
