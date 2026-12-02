'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneJunction(page, url, artifacts) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let seed = 20261201;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', route =>
    route.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript' }));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('#btnNew').waitFor();
  await page.addScriptTag({ url: `${url}/js/lane-driving.js` });
  await page.addScriptTag({ url: `${url}/js/lane-junction.js` });

  const report = await page.evaluate(() => {
    setMap('porto'); player.car = null; player.pos.set(0, 0, 0); uiMode = null; wet = 0;
    for (const car of vehicles.slice()) removeVehicle(car);
    peds.length = 0;
    const network = marketLaneNetwork();
    const market = network.lanes.find(lane => network.roads.some(road => road.pilot && road.id === lane.roadId));
    const west = network.lanes.find(lane => lane.to === market.from && lane.id !== market.id && Math.abs(lane.points[0].z + 71) < 1);
    const south = network.lanes.find(lane => lane.to === market.from && lane.id !== west.id && lane.direction === 1);
    const northEntry = network.lanes.find(lane => lane.to === market.from && lane.direction === -1 && lane.id !== south.id);
    const northExit = network.connections.find(link => link.from === south.id && link.junction === market.from && link.to !== market.id).to;
    const north = network.connections.find(link => link.from === market.id && link.junction !== market.from).to;
    const junction = network.junctions.find(item => item.id === market.from).id;
    const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const spawn = (point, heading) => {
      const car = spawnVehicle({ ...point, heading, type: 'popular', color: 0x527ca8, mode: 'route', fixed: true });
      car.ruaLocal = true; car.routeSpeed = 7.6;
      return car;
    };
    const pointAt = (points, station) => points.find(point => point.station >= station) || points.at(-1);
    function routeGuide(ids) {
      const a = network.lanes.find(lane => lane.id === ids[0]).points;
      const car = spawn(a[0], Math.atan2(a[0].x - a[1].x, a[0].z - a[1].z));
      const guide = LaneDriving.create(car, network, ids).points;
      removeVehicle(car);
      return guide;
    }
    function stationAt(points, position) {
      let best = Infinity, station = 0;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
        const t = ruaProject(position.x, position.z, a, dx, dz, dx * dx + dz * dz);
        const d = Math.hypot(position.x - a.x - t * dx, position.z - a.z - t * dz);
        if (d < best) { best = d; station = lerp(a.station, b.station, t); }
      }
      return { station, offset: best };
    }
    const westIds = [west.id, market.id, north];
    const southIds = [south.id, market.id, north];
    const northIds = [northEntry.id, market.id, north];
    const westTurnIds = [west.id, northExit];
    const southStraightIds = [south.id, northExit];
    function scenario({ cars, phase = 3, priority = [], blocker = false, hold = 0, duration = 50,
      freezeSignal = true, junctionId = junction }) {
      TL.t = phase;
      const control = LaneJunction.create(network, junctionId, {
        signalState: priority.length ? null : axis => lightState(axis), priorityRoadIds: priority,
      });
      let obstacle = null;
      if (blocker) {
        const guide = routeGuide(westIds), crossing = LaneDriving.create(spawn(west.points[0], 0), network, westIds).crossings[0];
        removeVehicle(vehicles.at(-1));
        const location = pointAt(guide, crossing.exit + 7);
        obstacle = spawn(location, Math.atan2(location.x - pointAt(guide, crossing.exit + 8).x,
          location.z - pointAt(guide, crossing.exit + 8).z));
        obstacle.mode = 'parked'; obstacle.driver = false;
      }
      const actors = cars.map(({ ids, station }) => {
        const guide = routeGuide(ids), p = pointAt(guide, station), q = pointAt(guide, station + 1);
        const car = spawn(p, Math.atan2(p.x - q.x, p.z - q.z));
        return { car, driver: LaneDriving.create(car, network, ids, 7.6, true, control), guide, ids,
          start: stationAt(guide, car.pos).station };
      });
      let overlaps = 0, offRoad = 0, maxOffset = 0, maxStopOvershoot = 0;
      let firstCross = [], departed = [], clearAt = null;
      const dt = 1 / 60;
      for (let frame = 0; frame < 60 * duration; frame++) {
        if (hold && frame === 60 * hold) {
          if (obstacle) { removeVehicle(obstacle); obstacle = null; }
          if (freezeSignal && !priority.length) TL.t = 13;
          clearAt = frame * dt;
        }
        T += dt;
        if ((!hold || !freezeSignal) && !priority.length) TL.t += dt;
        for (const { car, driver, guide, ids } of actors) {
          driver.step(dt); resolveCar(car); updateCarSuspension(car, dt);
          const route = stationAt(guide, car.pos), gate = driver.crossings[0];
          maxOffset = Math.max(maxOffset, route.offset);
          offRoad += Number(trafficOffRoad(car, car.pos.x, car.pos.z, car.heading) > 0);
          if (!firstCross.includes(car) && route.station > gate.entry + 1) firstCross.push(car);
          if (!departed.includes(car) && route.station > gate.exit + 6) departed.push(car);
          if (hold && ids === westIds && frame < 60 * hold) maxStopOvershoot = Math.max(maxStopOvershoot,
            route.station - (gate.entry - vLen(car) / 2 - 3.5));
        }
        for (let i = 0; i < actors.length; i++) for (const other of [...actors.slice(i + 1).map(a => a.car), obstacle]) {
          if (other) overlaps = Math.max(overlaps, trafficOverlap(actors[i].car, actors[i].car.pos.x,
            actors[i].car.pos.z, actors[i].car.heading, other));
        }
      }
      const result = { grants: control.metrics.grants, ...control.metrics, overlaps, offRoad, maxOffset,
        maxStopOvershoot, crossed: firstCross.length, departed: departed.length,
        crossingOrder: firstCross.map(car => actors.indexOf(actors.find(actor => actor.car === car))), clearAt,
        owner: actors.findIndex(actor => actor.car === control.owner),
        final: actors.map(({ car, driver, guide, start }) => ({ start, station: stationAt(guide, car.pos).station,
          entry: driver.crossings[0].entry, exit: driver.crossings[0].exit, end: guide.at(-1).station,
          speed: car.speed, x: car.pos.x, z: car.pos.z })) };
      actors.forEach(({ car }) => removeVehicle(car));
      if (obstacle) removeVehicle(obstacle);
      return result;
    }
    const signal = scenario({ cars: [{ ids: westIds, station: 0 }], phase: 3, hold: 17, duration: 58 });
    const blockedExit = scenario({ cars: [{ ids: westIds, station: 26 }], phase: 13, blocker: true, hold: 15, duration: 54 });
    const priority = scenario({ cars: [{ ids: westIds, station: 35 }, { ids: southIds, station: 5 }],
      priority: [west.roadId], duration: 48 });
    const prioritySouth = scenario({ cars: [{ ids: westIds, station: 35 }, { ids: southIds, station: 0 }],
      priority: [south.roadId], duration: 55 });
    const mixed = scenario({ cars: [{ ids: southIds, station: 10 }, { ids: southIds, station: 0 },
      { ids: westIds, station: 14 }, { ids: westIds, station: 2 }], phase: 3, duration: 65 });
    const six = scenario({ cars: [{ ids: westTurnIds, station: 34 }, { ids: westIds, station: 23 },
      { ids: westIds, station: 12 }, { ids: westIds, station: 1 }, { ids: southStraightIds, station: 0 },
      { ids: northIds, station: 0 }], phase: 3, blocker: true, hold: 24, freezeSignal: false, duration: 140 });
    const ten = scenario({ cars: [{ ids: westTurnIds, station: 42 }, { ids: westIds, station: 34 },
      { ids: westIds, station: 26 }, { ids: westIds, station: 18 }, { ids: westIds, station: 10 },
      { ids: westIds, station: 2 }, { ids: southStraightIds, station: 9 }, { ids: southIds, station: 0 },
      { ids: northIds, station: 9 }, { ids: northIds, station: 0 }], phase: 3, duration: 180 });
    const secondSouth = network.lanes.find(lane => lane.to === market.to && lane.direction === 1);
    const secondNorth = network.connections.find(link => link.from === market.id &&
      link.junction === market.to && link.points.at(-1).z > -51).to;
    const second = scenario({ cars: [{ ids: [market.id, secondNorth], station: 28 },
      { ids: [secondSouth.id, secondNorth], station: 0 }], phase: 13, duration: 80,
      junctionId: market.to });
    function stateChange() {
      TL.t = 13;
      const control = LaneJunction.create(network, junction, { signalState: axis => lightState(axis) });
      const westGuide = routeGuide(westIds), southGuide = routeGuide(southIds);
      const p = pointAt(westGuide, 39), q = pointAt(westGuide, 40);
      const westCar = spawn(p, Math.atan2(p.x - q.x, p.z - q.z));
      const westDriver = LaneDriving.create(westCar, network, westIds, 7.6, true, control);
      const a = southGuide[0], b = southGuide[1];
      const southCar = spawn(a, Math.atan2(a.x - b.x, a.z - b.z));
      const southDriver = LaneDriving.create(southCar, network, southIds, 7.6, true, control);
      let parkedAt = null, released = false, occupiedStops = 0, removedAt = null;
      let overlap = 0, offRoad = 0, southCrossed = false;
      for (let frame = 0; frame < 60 * 60; frame++) {
        T += 1 / 60;
        if (!parkedAt) {
          westDriver.step(1 / 60); resolveCar(westCar); updateCarSuspension(westCar, 1 / 60);
          if (stationAt(westGuide, westCar.pos).station > westDriver.crossings[0].entry + 5) {
            parkedAt = frame / 60; westCar.mode = 'parked'; westCar.driver = false; TL.t = 3;
          }
        }
        if (parkedAt && !removedAt && frame / 60 >= parkedAt + 12) {
          removeVehicle(westCar); removedAt = frame / 60;
        }
        southDriver.step(1 / 60); resolveCar(southCar); updateCarSuspension(southCar, 1 / 60);
        if (parkedAt && !removedAt) {
          released ||= control.owner !== westCar;
          occupiedStops = control.metrics.occupiedStops;
          overlap = Math.max(overlap, trafficOverlap(southCar, southCar.pos.x, southCar.pos.z, southCar.heading, westCar));
        }
        offRoad += Number(trafficOffRoad(southCar, southCar.pos.x, southCar.pos.z, southCar.heading) > 0);
        southCrossed ||= stationAt(southGuide, southCar.pos).station > southDriver.crossings[0].exit + 6;
      }
      const result = { parkedAt, released, occupiedStops, removedAt, southCrossed, overlap, offRoad,
        ownerClear: control.owner === null };
      if (vehicles.includes(westCar)) removeVehicle(westCar);
      removeVehicle(southCar);
      return result;
    }
    const state = stateChange();
    function longRun() {
      TL.t = 3;
      const control = LaneJunction.create(network, junction, { signalState: axis => lightState(axis) });
      const guide = routeGuide(westIds);
      const gateCar = spawn(west.points[0], Math.atan2(west.points[0].x - west.points[1].x,
        west.points[0].z - west.points[1].z));
      const crossing = LaneDriving.create(gateCar, network, westIds).crossings[0];
      removeVehicle(gateCar);
      const block = pointAt(guide, crossing.exit + 7), blockNext = pointAt(guide, crossing.exit + 8);
      const obstacle = spawn(block, Math.atan2(block.x - blockNext.x, block.z - blockNext.z));
      obstacle.mode = 'parked'; obstacle.driver = false;
      const routes = [westIds, southIds, northIds, westTurnIds];
      const actors = [];
      let spawned = 0, crossed = 0, completed = 0, offRoad = 0, overlaps = 0, maxOffset = 0;
      let maxWait = 0, afterClear = 0, blockerGone = false;
      const perFlow = { west: 0, south: 0, north: 0 };
      const startTime = performance.now();
      for (let frame = 0; frame < 60 * 600; frame++) {
        const seconds = frame / 60;
        if (frame === 60 * 45) { removeVehicle(obstacle); blockerGone = true; }
        if (frame % (60 * 15) === 0 && seconds < 450 && actors.length < 10) {
          const ids = routes[(frame / (60 * 15)) % routes.length];
          const lane = network.lanes.find(item => item.id === ids[0]);
          const start = lane.points[0];
          if (vehicles.every(other => distance(start, other.pos) > 10)) {
            const points = routeGuide(ids), first = points[0], nextPoint = points[1];
            const car = spawn(first, Math.atan2(first.x - nextPoint.x, first.z - nextPoint.z));
            actors.push({ car, guide: points, driver: LaneDriving.create(car, network, ids, 7.6, true, control),
              born: seconds, crossed: false, flow: ids === westIds || ids === westTurnIds ? 'west' : ids === southIds ? 'south' : 'north' });
            spawned++;
          }
        }
        T += 1 / 60; TL.t += 1 / 60;
        for (const actor of actors) {
          const { car, guide, driver } = actor;
          driver.step(1 / 60); resolveCar(car); updateCarSuspension(car, 1 / 60);
          const route = stationAt(guide, car.pos);
          offRoad += Number(trafficOffRoad(car, car.pos.x, car.pos.z, car.heading) > 0);
          maxOffset = Math.max(maxOffset, route.offset);
          if (!actor.crossed && route.station > driver.crossings[0].exit + 1) {
            actor.crossed = true; crossed++; perFlow[actor.flow]++;
            maxWait = Math.max(maxWait, seconds - actor.born);
            if (blockerGone) afterClear++;
          }
          if (route.station >= guide.at(-1).station - .5 && car.speed < .2) actor.done = true;
        }
        for (let i = 0; i < actors.length; i++) for (let j = i + 1; j < actors.length; j++) {
          const car = actors[i].car, other = actors[j].car;
          overlaps = Math.max(overlaps, trafficOverlap(car, car.pos.x, car.pos.z, car.heading, other));
        }
        if (!blockerGone) for (const { car } of actors) {
          overlaps = Math.max(overlaps, trafficOverlap(car, car.pos.x, car.pos.z, car.heading, obstacle));
        }
        for (let i = actors.length - 1; i >= 0; i--) if (actors[i].done) {
          removeVehicle(actors[i].car); actors.splice(i, 1); completed++;
        }
      }
      const result = { simulatedSeconds: 600, cycles: 30, spawned, crossed, completed, pending: actors.length,
        afterClear, maxWait, perFlow, offRoad, overlaps, maxOffset, grants: control.metrics.grants,
        signalStops: control.metrics.signalStops, exitStops: control.metrics.exitStops,
        meanStepMs: (performance.now() - startTime) / (60 * 600) };
      actors.forEach(actor => removeVehicle(actor.car));
      if (vehicles.includes(obstacle)) removeVehicle(obstacle);
      return result;
    }
    const prolonged = longRun();
    return { signal, blockedExit, priority, prioritySouth, mixed, six, ten, second, state, prolonged };
  });

  console.log(JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(artifacts, 'lane-junction.json'), JSON.stringify(report, null, 2) + '\n');
  assert.deepEqual(errors, []);
  for (const result of [report.signal, report.blockedExit, report.priority, report.prioritySouth,
    report.mixed, report.six, report.ten, report.second]) {
    assert.equal(result.overlaps, 0, 'sem sobreposição de carrocerias');
    assert.equal(result.offRoad, 0, 'veículos dentro da pista');
    assert(result.departed > 0, 'ao menos um veículo saiu do cruzamento');
  }
  assert(report.signal.signalStops > 0 && report.signal.crossed === 1 && report.signal.maxStopOvershoot < .5,
    'sinal vermelho retém o carro e verde o libera');
  assert(report.blockedExit.exitStops > 0 && report.blockedExit.crossed === 1 && report.blockedExit.maxStopOvershoot < .5,
    'sem espaço de saída, aguarda antes do cruzamento e retoma');
  assert(report.priority.priorityStops > 0 && report.priority.crossingOrder[0] === 0 && report.priority.crossed === 2,
    'via preferencial passa antes da secundária');
  assert(report.prioritySouth.priorityStops > 0 && report.prioritySouth.crossingOrder[0] === 1 &&
    report.prioritySouth.crossed === 2, 'inversão da preferência deve mudar a ordem de passagem');
  assert(report.mixed.crossed === 4 && report.mixed.departed === 4 && report.mixed.signalStops > 0,
    'fluxos alternados retomam após o sinal');
  for (const [name, count] of [['six', 6], ['ten', 10]]) {
    const result = report[name];
    assert(result.crossed === count && result.departed === count && result.signalStops > 0 &&
      result.owner === -1,
      `${count} NPCs em vários ciclos devem atravessar e sair`);
  }
  assert(report.six.exitStops > 0 && report.six.clearAt === 24 && report.six.maxStopOvershoot < .5,
    'fila de seis NPCs deve retomar após obstáculo temporário');
  assert(report.second.crossed === 2 && report.second.departed === 2 && report.second.owner === -1,
    'conversão e sinal no segundo cruzamento devem liberar a reserva');
  assert(report.state.parkedAt !== null && report.state.released && report.state.occupiedStops > 0 &&
    report.state.southCrossed && report.state.overlap === 0 && report.state.offRoad === 0 && report.state.ownerClear,
  'reserva liberada em mudança de estado, sem invasão do cruzamento ocupado');
  assert(report.prolonged.simulatedSeconds >= 600 && report.prolonged.cycles >= 30 &&
    report.prolonged.spawned >= 15 && report.prolonged.spawned === report.prolonged.crossed &&
    report.prolonged.crossed === report.prolonged.completed && report.prolonged.afterClear > 0 &&
    Object.values(report.prolonged.perFlow).every(count => count > 0) && report.prolonged.maxWait < 120 &&
    report.prolonged.offRoad === 0 && report.prolonged.overlaps === 0,
  'dez minutos de ciclos sem colisão, bloqueio persistente ou fluxo sem passagem');
};
