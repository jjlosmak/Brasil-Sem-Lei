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
    function scenario({ cars, phase = 3, priority = [], blocker = false, hold = 0, duration = 50 }) {
      TL.t = phase;
      const control = LaneJunction.create(network, junction, {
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
        return { car, driver: LaneDriving.create(car, network, ids, 7.6, true, control), guide };
      });
      let overlaps = 0, offRoad = 0, maxOffset = 0, maxStopOvershoot = 0;
      let firstCross = [], departed = [], clearAt = null;
      const dt = 1 / 60;
      for (let frame = 0; frame < 60 * duration; frame++) {
        if (hold && frame === 60 * hold) { if (obstacle) { removeVehicle(obstacle); obstacle = null; } TL.t = priority.length ? TL.t : 13; clearAt = frame * dt; }
        T += dt;
        if (!hold && !priority.length) TL.t += dt;
        for (const { car, driver, guide } of actors) {
          driver.step(dt); resolveCar(car); updateCarSuspension(car, dt);
          const route = stationAt(guide, car.pos), gate = driver.crossings[0];
          maxOffset = Math.max(maxOffset, route.offset);
          offRoad += Number(trafficOffRoad(car, car.pos.x, car.pos.z, car.heading) > 0);
          if (!firstCross.includes(car) && route.station > gate.entry + 1) firstCross.push(car);
          if (!departed.includes(car) && route.station > gate.exit + 6) departed.push(car);
          if (hold && frame < 60 * hold) maxStopOvershoot = Math.max(maxStopOvershoot,
            route.station - (gate.entry - vLen(car) / 2 - 1));
        }
        for (let i = 0; i < actors.length; i++) for (const other of [...actors.slice(i + 1).map(a => a.car), obstacle]) {
          if (other) overlaps = Math.max(overlaps, trafficOverlap(actors[i].car, actors[i].car.pos.x,
            actors[i].car.pos.z, actors[i].car.heading, other));
        }
      }
      const result = { grants: control.metrics.grants, ...control.metrics, overlaps, offRoad, maxOffset,
        maxStopOvershoot, crossed: firstCross.length, departed: departed.length,
        crossingOrder: firstCross.map(car => actors.indexOf(actors.find(actor => actor.car === car))), clearAt };
      actors.forEach(({ car }) => removeVehicle(car));
      if (obstacle) removeVehicle(obstacle);
      return result;
    }
    const signal = scenario({ cars: [{ ids: westIds, station: 0 }], phase: 3, hold: 17, duration: 58 });
    const blockedExit = scenario({ cars: [{ ids: westIds, station: 26 }], phase: 13, blocker: true, hold: 15, duration: 54 });
    const priority = scenario({ cars: [{ ids: westIds, station: 35 }, { ids: southIds, station: 5 }],
      priority: [west.roadId], duration: 48 });
    const mixed = scenario({ cars: [{ ids: southIds, station: 10 }, { ids: southIds, station: 0 },
      { ids: westIds, station: 14 }, { ids: westIds, station: 2 }], phase: 3, duration: 65 });
    return { signal, blockedExit, priority, mixed };
  });

  console.log(JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(artifacts, 'lane-junction.json'), JSON.stringify(report, null, 2) + '\n');
  assert.deepEqual(errors, []);
  for (const result of Object.values(report)) {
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
  assert(report.mixed.crossed === 4 && report.mixed.departed === 4 && report.mixed.signalStops > 0,
    'fluxos alternados retomam após o sinal');
};
