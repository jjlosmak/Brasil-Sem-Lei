'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneDriving(page, url, artifacts) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let seed = 20261201;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', route =>
    route.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript' }));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('#btnNew').waitFor();
  assert.equal(await page.evaluate(() => typeof LaneDriving), 'undefined');
  await page.addScriptTag({ url: `${url}/js/lane-driving.js` });

  const report = await page.evaluate(() => {
    setMap('porto');
    player.car = null;
    player.pos.set(0, 0, 0);
    uiMode = null;
    wet = 0;
    TL.t = 3;
    const timeStart = T;
    for (const car of vehicles.slice()) removeVehicle(car);
    peds.length = 0;

    const network = marketLaneNetwork();
    const approach = network.lanes.find(lane => lane.roadId === network.roads.find(road => road.name === 'Rua das Oficinas').id);
    const market = network.lanes.find(lane => lane.roadId === network.roads.find(road => road.pilot).id);
    const turn = network.connections.find(link => link.from === market.id && link.points.at(-1).x < 140 && link.points.at(-1).z > -51);
    const exit = network.lanes.find(lane => lane.id === turn.to);
    const laneIds = [approach.id, market.id, exit.id];
    const first = approach.points[0], next = approach.points[1], end = exit.points.at(-1);
    const controls = ['KeyW', 'KeyA', 'KeyD', 'KeyS'];
    const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
    const degrees = radians => radians * 180 / Math.PI;
    function spawn(start, heading) {
      const v = spawnVehicle({ ...start, heading, type: 'popular', color: 0x527ca8, mode: 'route', fixed: true });
      v.ruaLocal = true;
      v.routeSpeed = 7.6;
      return v;
    }

    function measureRoute(guide, position) {
      let offset = Infinity, station = 0;
      for (let i = 1; i < guide.length; i++) {
        const a = guide[i - 1], b = guide[i], dx = b.x - a.x, dz = b.z - a.z;
        const t = ruaProject(position.x, position.z, a, dx, dz, dx * dx + dz * dz);
        const distance = Math.hypot(position.x - a.x - t * dx, position.z - a.z - t * dz);
        if (distance < offset) {
          offset = distance;
          station = lerp(a.station, b.station, t);
        }
      }
      return { offset, station };
    }

    function run(legacy, hz, withKeys = false) {
      T = timeStart;
      const v = spawn(first, Math.atan2(first.x - next.x, first.z - next.z));
      if (vehicles.length !== 1) throw Error('o ensaio requer um único veículo');
      const driver = LaneDriving.create(v, network, laneIds);
      const guide = driver.points;
      const turnStart = guide.find(p => distance(p, turn.points[0]) < 1e-6).station;
      const turnEnd = guide.find(p => distance(p, turn.points.at(-1)) < 1e-6).station;
      const finalStation = guide.at(-1).station;
      // aiRoute usa pontos espaçados, como ruaTrafficLoop, e a marca de parada original.
      v.route = guide.reduce((route, p) => {
        if (!route.length || (p.station - route.at(-1).station >= 2.6 && p.station < finalStation - 1)) {
          route.push({ ...p, turn: p.station >= turnStart && p.station <= turnEnd });
        }
        return route;
      }, []);
      v.route.push({ ...end, stop: true });
      v.ri = 1;
      updateCarSuspension(v, 1 / hz);
      const heightStart = v.pos.y;
      let maxHeight = heightStart, minHeight = heightStart, maxHeightError = 0;
      let maxOffset = 0, squaredOffset = 0, maxYaw = 0, maxSlip = 0, maxSpeed = 0;
      let acceleration = 0, braking = 0, arrivalBrake = 0, timeToFive = null, fastestTurn = 0;
      let hold = 0, offRoad = 0, reverseFrames = 0, steerSign = 0, steerReversals = 0;
      let frame = 0, stopSeconds = null;
      const dt = 1 / hz;
      while (frame < 60 * hz) {
        controls.forEach((key, i) => { keys[key] = withKeys && Math.floor(frame / 15) % controls.length === i; });
        const before = v.pos.clone(), heading = v.heading, speed = v.speed;
        T += dt;
        if (legacy) aiRoute(v, dt);
        else if (!driver.step(dt)) throw Error('NPC perdeu o controlador');
        resolveCar(v);
        updateCarSuspension(v, dt);
        frame++;

        const { offset, station } = measureRoute(guide, v.pos), remaining = distance(v.pos, end);
        maxOffset = Math.max(maxOffset, offset);
        squaredOffset += offset ** 2;
        maxYaw = Math.max(maxYaw, degrees(Math.abs(wrapAng(v.heading - heading))) * hz);
        const moved = distance(v.pos, before);
        if (moved > .005) {
          const movement = Math.atan2(before.x - v.pos.x, before.z - v.pos.z);
          maxSlip = Math.max(maxSlip, degrees(Math.abs(wrapAng(movement - v.heading))));
          const sign = Math.abs(v.steer) > .12 ? Math.sign(v.steer) : 0;
          if (sign && steerSign && sign !== steerSign) steerReversals++;
          if (sign) steerSign = sign;
        }
        maxSpeed = Math.max(maxSpeed, v.speed);
        if (timeToFive === null && v.speed >= 5) timeToFive = frame / hz;
        const accel = (v.speed - speed) * hz;
        acceleration = Math.max(acceleration, accel);
        braking = Math.max(braking, -accel);
        if (remaining < 9) arrivalBrake = Math.max(arrivalBrake, -accel);
        if (station >= turnStart && station <= turnEnd) fastestTurn = Math.max(fastestTurn, v.speed);
        maxHeight = Math.max(maxHeight, v.pos.y);
        minHeight = Math.min(minHeight, v.pos.y);
        maxHeightError = Math.max(maxHeightError, Math.abs(v.pos.y - groundY(v.pos.x, v.pos.z)));
        if (trafficOffRoad(v, v.pos.x, v.pos.z, v.heading)) offRoad++;
        if (v.speed < -.001) reverseFrames++;
        hold = v.speed === 0 && remaining < 3.5 ? hold + 1 : 0;
        if (hold === hz) {
          stopSeconds = (frame - hold + 1) / hz;
          break;
        }
      }
      const metrics = { stopSeconds, stopError: distance(v.pos, end), speedAtEnd: v.speed, maxSpeed, timeToFive,
        acceleration, braking, arrivalBrake, fastestTurn, maxOffset, rmsOffset: Math.sqrt(squaredOffset / frame),
        maxYaw, maxSlip, steerReversals, offRoad, reverseFrames, verticalRange: maxHeight - minHeight, maxHeightError,
        routeLength: finalStation, x: v.pos.x, z: v.pos.z };
      removeVehicle(v);
      controls.forEach(key => { keys[key] = false; });
      return metrics;
    }

    function manual(withController) {
      const car = spawn({ x: 26, z: 16 }, 0);
      const driver = LaneDriving.create(car, network, laneIds);
      player.car = car;
      const refused = driver.step(1 / 60) === false && LaneDriving.create(car, network, laneIds) === null;
      car.mode = 'player';
      camYaw = 0;
      const states = [];
      for (let i = 0; i < 180; i++) {
        keys.KeyW = i < 150;
        keys.KeyA = i >= 30 && i < 56;
        keys.KeyD = i >= 80 && i < 100;
        keys.KeyS = i >= 150;
        if (withController && driver.step(1 / 60) !== false) throw Error('controlador assumiu o carro do jogador');
        updatePlayer(1 / 60);
        states.push([car.pos.x, car.pos.z, car.speed, car.heading, camYaw]);
      }
      player.car = null;
      removeVehicle(car);
      controls.forEach(key => { keys[key] = false; });
      return { refused, states };
    }

    const legacy60 = run(true, 60), new60 = run(false, 60);
    const legacy30 = run(true, 30), new30 = run(false, 30);
    const withKeys = run(false, 60, true);
    const baselineManual = manual(false), manualWithController = manual(true);
    function queue(count, duration = 75) {
      const guide = LaneDriving.create(spawn(first, Math.atan2(first.x-next.x,first.z-next.z)), network, laneIds).points;
      removeVehicle(vehicles[0]);
      const at = station => guide.findIndex(point => point.station >= station);
      const spawnAt = station => {
        const index = at(station), point = guide[index], nextPoint = guide[index + 1] || point;
        const previous = guide[index - 1] || point;
        return spawn(point, Math.atan2(previous.x - nextPoint.x, previous.z - nextPoint.z));
      };
      const blockerStation = count > 4 ? 125 : count > 2 ? 65 : 37;
      const blocker = spawnAt(blockerStation);
      blocker.mode = 'parked';
      blocker.driver = false;
      const cars = Array.from({length:count}, (_, i) => {
        const car = spawnAt(3 + i * (count > 4 ? 10.4 : 12));
        return {car, controller:LaneDriving.create(car, network, laneIds, 7.6, true)};
      }).reverse();
      let minSeparation = Infinity, maxOffset = 0, offRoad = 0, maxOverlap = 0;
      let updateMs = 0, samples = 0;
      function tick() {
        const start = performance.now();
        T += 1/60;
        for(const {car,controller} of cars){controller.step(1/60);resolveCar(car);updateCarSuspension(car,1/60);
          maxOffset = Math.max(maxOffset,measureRoute(guide,car.pos).offset);
          offRoad += Number(trafficOffRoad(car,car.pos.x,car.pos.z,car.heading)>0);}
        for(let i=0;i<cars.length;i++)for(const other of [blocker,...cars.slice(i+1).map(o=>o.car)]){
          const car=cars[i].car;
          if(vehicles.includes(other)){
            minSeparation=Math.min(minSeparation,distance(car.pos,other.pos));
            maxOverlap=Math.max(maxOverlap,trafficOverlap(car,car.pos.x,car.pos.z,car.heading,other));
          }
        }
        updateMs += performance.now()-start;
        samples++;
      }
      for(let f=0;f<60*35;f++)tick();
      const waiting = cars.every(({car})=>car.speed < .5);
      const before = cars.map(({car})=>measureRoute(guide,car.pos).station);
      removeVehicle(blocker);
      const stationary=Array(count).fill(0);
      let stuckAfterClear=0;
      for(let f=0;f<60*duration;f++){
        tick();
        cars.forEach(({car},i)=>{
          const station=measureRoute(guide,car.pos).station;
          const unblocked=vehicles.every(other=>other===car || distance(car.pos,other.pos)>25);
          stationary[i]=car.speed<.2 && station<guide.at(-1).station-10 && unblocked
            ?stationary[i]+1:0;
          if(stationary[i]===60*15)stuckAfterClear++;
        });
      }
      const resumed = cars.every(({car},i)=>measureRoute(guide,car.pos).station > before[i] + 5);
      const positions = cars.map(({car})=>({x:car.pos.x,z:car.pos.z,speed:car.speed}));
      for(const {car} of cars)removeVehicle(car);
      return {count,waiting,resumed,stuckAfterClear,minSeparation,maxOverlap,maxOffset,offRoad,
        simulatedSeconds:35+duration,meanUpdateMs:updateMs/samples,positions};
    }
    const sparseQueue=queue(1), denseQueue=queue(2), heavyQueue=queue(4);
    const sixQueue=queue(6), tenQueue=queue(10,600);
    function alternateRoute() {
      const entry=network.lanes.find(lane=>lane.to===market.from && lane.id!==approach.id && lane.direction===1);
      const north=network.connections.find(link=>link.from===market.id && link.to!==exit.id);
      const driverStart=entry.points[0], nextPoint=entry.points[1];
      const car=spawn(driverStart,Math.atan2(driverStart.x-nextPoint.x,driverStart.z-nextPoint.z));
      const driver=LaneDriving.create(car,network,[entry.id,market.id,north.to],7.6,true);
      let offRoad=0,maxOffset=0;
      for(let frame=0;frame<60*60;frame++){
        T+=1/60;driver.step(1/60);resolveCar(car);updateCarSuspension(car,1/60);
        offRoad+=Number(trafficOffRoad(car,car.pos.x,car.pos.z,car.heading)>0);
        maxOffset=Math.max(maxOffset,measureRoute(driver.points,car.pos).offset);
      }
      const endPoint=driver.points.at(-1);
      const result={offRoad,maxOffset,error:distance(car.pos,endPoint),speed:car.speed};
      removeVehicle(car);
      return result;
    }
    const alternate=alternateRoute();
    return { legacy60, new60, legacy30, new30,
      sparseQueue,denseQueue,heavyQueue,sixQueue,tenQueue,alternate,
      manualIndependent: manualWithController.refused && JSON.stringify(baselineManual.states) === JSON.stringify(manualWithController.states),
      npcIgnoresKeys: JSON.stringify(withKeys) === JSON.stringify(new60) };
  });

  console.log(JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(artifacts, 'lane-driving.json'), JSON.stringify(report, null, 2) + '\n');
  assert.deepEqual(errors, []);
  for (const [run, baseline] of [[report.new60, report.legacy60], [report.new30, report.legacy30]]) {
    assert(baseline.stopSeconds !== null && baseline.speedAtEnd === 0, 'referência completou o percurso');
    assert(run.stopSeconds !== null && run.stopError < .5 && run.speedAtEnd === 0, 'parada controlada no fim da faixa');
    assert(run.timeToFive !== null && run.acceleration > 1 && run.arrivalBrake > .5 && run.arrivalBrake < 5,
      'aceleração e frenagem medidas');
    assert(run.fastestTurn > 2 && run.fastestTurn < run.maxSpeed - .3, 'o carro reduziu para a conversão');
    assert(run.offRoad === 0 && run.reverseFrames === 0 && run.maxOffset < .8, 'carro dentro da faixa e sem ré');
    assert(run.maxSlip < 1 && run.maxYaw < 65 && run.steerReversals <= 10, 'direção contínua e alinhada ao deslocamento');
    assert(run.verticalRange > .4 && run.maxHeightError < .22, 'a carroceria acompanhou o perfil da pista');
    assert(run.maxOffset < baseline.maxOffset && run.rmsOffset < baseline.rmsOffset && run.braking < baseline.braking,
      'aderência ao eixo e frenagem comparadas com o controle anterior');
  }
  assert(report.manualIndependent && report.npcIgnoresKeys, 'os comandos manuais e o NPC são independentes');
  for(const result of [report.sparseQueue,report.denseQueue,report.heavyQueue,report.sixQueue,report.tenQueue]){
    assert(result.waiting && result.resumed, 'fila deve parar e retomar');
    assert(result.stuckAfterClear===0 && result.offRoad===0 && result.maxOverlap===0 && result.minSeparation>3.8 && result.maxOffset<1.2,
      'fila deve manter espaço e pista');
  }
  assert(report.alternate.offRoad===0 && report.alternate.maxOffset<.8 && report.alternate.error<.5 && report.alternate.speed===0,
    'a entrada alternativa e a conversão devem permanecer na pista');
};
