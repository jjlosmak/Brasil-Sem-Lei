'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneBus(page, url, artifacts) {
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
  await page.addScriptTag({ url: `${url}/js/lane-bus.js` });

  const report = await page.evaluate(() => {
    setMap('porto'); player.car = null; player.pos.set(0, 0, 0); uiMode = null; wet = 0;
    for (const car of vehicles.slice()) removeVehicle(car);
    peds.length = 0;
    const network = marketLaneNetwork();
    const market = network.lanes.find(lane => network.roads.some(road => road.pilot && road.id === lane.roadId));
    const west = network.lanes.find(lane => lane.to === market.from && lane.id !== market.id && Math.abs(lane.points[0].z + 71) < 1);
    const carIds = [west.id, market.id];
    const north = network.connections.find(link => link.from === market.id && link.points.at(-1).z > -51).to;
    const ids = carIds;
    function spawn(point, heading, type) {
      const car = spawnVehicle({ ...point, heading, type, mode: 'route', fixed: true, color: 0x1a5fd0 });
      car.ruaLocal = true; car.routeSpeed = type === 'bus' ? 3.5 : 7.6;
      if (type === 'bus') car.busLine = true;
      return car;
    }
    function stationAt(points, position) {
      let best = Infinity, station = 0, offset = 0;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
        const t = ruaProject(position.x, position.z, a, dx, dz, dx * dx + dz * dz);
        const d = Math.hypot(position.x - a.x - t * dx, position.z - a.z - t * dz);
        if (d < best) { best = d; station = lerp(a.station, b.station, t); offset = d; }
      }
      return { station, offset };
    }
    const a = west.points[0], b = west.points[1];
    const guideCar = spawn(a, Math.atan2(a.x - b.x, a.z - b.z), 'bus');
    const guide = LaneDriving.create(guideCar, network, ids, 3.5, true).points;
    const compatible = LaneBus.compatible(guideCar, guide);
    const unsafeGuide = LaneDriving.create(guideCar, network, [west.id, market.id, north], 3.5, true).points;
    const unsafeCompatible = LaneBus.compatible(guideCar, unsafeGuide);
    const maxBend = (points, n) => {
      let peak = 0;
      for (let i = n; i + n < points.length; i++) {
        const a = points[i - n], b = points[i], c = points[i + n];
        const ax = b.x - a.x, az = b.z - a.z, bx = c.x - b.x, bz = c.z - b.z;
        peak = Math.max(peak, Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz)));
      }
      return peak;
    };
    const bends = { pilot: maxBend(guide, 12), rejected: maxBend(unsafeGuide, 12) };
    removeVehicle(guideCar);
    const pointAt = station => guide.find(point => point.station >= station);
    const start = pointAt(20), ahead = pointAt(21);
    const bus = spawn(start, Math.atan2(start.x - ahead.x, start.z - ahead.z), 'bus');
    bus.bus = { state: 'drive', t: 0, board: [], alight: 1, pt: .8 };
    const controller = LaneJunction.create(network, market.from, { signalState: axis => lightState(axis) });
    player.car = bus;
    const manualRefused = LaneBus.create(bus, network, ids, controller) === null;
    player.car = null;
    const unsafeRejected = LaneBus.create(bus, network, [west.id, market.id, north], controller) === null;
    const driver = LaneBus.create(bus, network, ids, controller, { stopStation: 85, dwellSeconds: 8 });
    const car = spawn(a, Math.atan2(a.x - b.x, a.z - b.z), 'popular');
    const carDriver = LaneDriving.create(car, network, carIds, 7.6, true, controller);
    let offRoad = 0, footprintOffRoad = 0, maxOffset = 0, maxSpeed = 0, maxSlip = 0;
    const outsideSamples = [];
    let crossed = false, departed = false, stopped = false, carStopped = false, terminalRelease = null;
    let overlap = 0, dwellStart = null, dwellEnd = null, waiting = null, rejoined = false;
    let maxAcceleration = 0, maxBraking = 0, priorSpeed = 0;
    TL.t = 3;
    const half = vLen(bus) / 2, width = vHalfW(bus);
    for (let frame = 0; frame < 60 * 110; frame++) {
      T += 1 / 60; TL.t += 1 / 60;
      const before = bus.pos.clone();
      if (terminalRelease === null) {
        driver.step(1 / 60); resolveCar(bus); updateCarSuspension(bus, 1 / 60);
      }
      carDriver.step(1 / 60); resolveCar(car); updateCarSuspension(car, 1 / 60);
      updatePeds(1 / 60);
      const progress = stationAt(driver.points, bus.pos);
      if (driver.service.state === 'dwell' && dwellStart === null) {
        dwellStart = frame / 60;
        const stop = pointAt(85);
        waiting = spawnPed(stop.x + 9, stop.z + 9); waiting.hold = true;
        bus.bus.board.push(waiting);
      }
      if (driver.service.state === 'departed' && dwellEnd === null) dwellEnd = frame / 60;
      if (dwellEnd !== null && progress.station > 90) rejoined = true;
      maxOffset = Math.max(maxOffset, progress.offset); maxSpeed = Math.max(maxSpeed, bus.speed);
      maxAcceleration = Math.max(maxAcceleration, (bus.speed - priorSpeed) * 60);
      maxBraking = Math.max(maxBraking, (priorSpeed - bus.speed) * 60); priorSpeed = bus.speed;
      if (terminalRelease === null) offRoad += Number(trafficOffRoad(bus, bus.pos.x, bus.pos.z, bus.heading) > 0);
      offRoad += Number(trafficOffRoad(car, car.pos.x, car.pos.z, car.heading) > 0);
      if (terminalRelease === null) overlap = Math.max(overlap, trafficOverlap(bus, bus.pos.x, bus.pos.z, bus.heading, car));
      const fx = -Math.sin(bus.heading), fz = -Math.cos(bus.heading);
      if (terminalRelease === null) for (const along of [-half, 0, half]) for (const side of [-width, width]) {
        if (!trafficRoad(bus.pos.x + fx * along - fz * side, bus.pos.z + fz * along + fx * side)) {
          footprintOffRoad++;
          if (outsideSamples.length < 8) outsideSamples.push({ frame, station: progress.station,
            x: bus.pos.x, z: bus.pos.z, heading: bus.heading, along, side });
        }
      }
      if (Math.hypot(bus.pos.x - before.x, bus.pos.z - before.z) > .005) {
        const movement = Math.atan2(before.x - bus.pos.x, before.z - bus.pos.z);
        maxSlip = Math.max(maxSlip, Math.abs(wrapAng(movement - bus.heading)));
      }
      if (progress.station > driver.crossings[0].entry + 1) crossed = true;
      if (progress.station > driver.crossings[0].exit + half + 1) departed = true;
      if (progress.station > driver.points.at(-1).station - .5 && bus.speed < .2) stopped = true;
      if (stopped && terminalRelease === null) { terminalRelease = frame / 60; removeVehicle(bus); }
      if (stationAt(carDriver.points, car.pos).station > carDriver.points.at(-1).station - .5 && car.speed < .2) carStopped = true;
    }
    const end = stationAt(driver.points, bus.pos);
    const result = { length: vLen(bus), halfWidth: width, compatible, unsafeCompatible, unsafeRejected,
      manualRefused, bends, offRoad,
      footprintOffRoad, outsideSamples, maxOffset, maxSpeed, maxSlip, maxAcceleration, maxBraking,
      crossed, departed, stopped, carStopped, terminalRelease, overlap, dwellStart, dwellEnd, rejoined,
      boarded: waiting && !peds.includes(waiting), alighted: bus.bus.alight === 0,
      endStation: end.station, routeLength: driver.points.at(-1).station,
      junction: controller.metrics, ownerClear: controller.owner === null };
    if (vehicles.includes(bus)) removeVehicle(bus);
    removeVehicle(car);
    for (const ped of peds.slice()) removePed(ped);

    function signalScenario() {
      TL.t = 3;
      const p = pointAt(35), q = pointAt(36);
      const v = spawn(p, Math.atan2(p.x - q.x, p.z - q.z), 'bus');
      const gate = LaneJunction.create(network, market.from, { signalState: axis => lightState(axis) });
      const pilot = LaneBus.create(v, network, ids, gate);
      const stopLine = pilot.crossings[0].entry - vLen(v) / 2 - 3.5;
      let maxRedAdvance = 0, redStopped = false, crossed = false, offRoad = 0;
      for (let frame = 0; frame < 60 * 65; frame++) {
        if (frame === 60 * 20) TL.t = 13;
        T += 1 / 60;
        pilot.step(1 / 60); resolveCar(v); updateCarSuspension(v, 1 / 60);
        const station = stationAt(pilot.points, v.pos).station;
        if (frame < 60 * 20) {
          maxRedAdvance = Math.max(maxRedAdvance, station - stopLine);
          redStopped ||= v.speed < .2 && station > stopLine - 1;
        }
        crossed ||= station > pilot.crossings[0].exit + vLen(v) / 2 + 1;
        offRoad += Number(trafficOffRoad(v, v.pos.x, v.pos.z, v.heading) > 0);
      }
      const outcome = { maxRedAdvance, redStopped, crossed, offRoad, signalStops: gate.metrics.signalStops,
        ownerClear: gate.owner === null };
      removeVehicle(v);
      return outcome;
    }
    const signal = signalScenario();
    function priorityScenario() {
      const south = network.lanes.find(lane => lane.to === market.from && lane.direction === 1 && lane.id !== west.id);
      const gate = LaneJunction.create(network, market.from, { priorityRoadIds: [west.roadId] });
      const p = pointAt(32), q = pointAt(33);
      const v = spawn(p, Math.atan2(p.x - q.x, p.z - q.z), 'bus');
      const pilot = LaneBus.create(v, network, ids, gate);
      const s = south.points[0], t = south.points[1];
      const other = spawn(s, Math.atan2(s.x - t.x, s.z - t.z), 'popular');
      const otherDriver = LaneDriving.create(other, network, [south.id, market.id], 7.6, true, gate);
      let busCross = null, carCross = null, overlap = 0, offRoad = 0;
      for (let frame = 0; frame < 60 * 80; frame++) {
        T += 1 / 60;
        pilot.step(1 / 60); resolveCar(v); updateCarSuspension(v, 1 / 60);
        otherDriver.step(1 / 60); resolveCar(other); updateCarSuspension(other, 1 / 60);
        const a = stationAt(pilot.points, v.pos).station, b = stationAt(otherDriver.points, other.pos).station;
        if (busCross === null && a > pilot.crossings[0].exit + 1) busCross = frame / 60;
        if (carCross === null && b > otherDriver.crossings[0].exit + 1) carCross = frame / 60;
        overlap = Math.max(overlap, trafficOverlap(v, v.pos.x, v.pos.z, v.heading, other));
        offRoad += Number(trafficOffRoad(v, v.pos.x, v.pos.z, v.heading) > 0) +
          Number(trafficOffRoad(other, other.pos.x, other.pos.z, other.heading) > 0);
      }
      const outcome = { busCross, carCross, overlap, offRoad, priorityStops: gate.metrics.priorityStops,
        ownerClear: gate.owner === null };
      removeVehicle(v); removeVehicle(other);
      return outcome;
    }
    const priority = priorityScenario();
    return { pilot: result, signal, priority };
  });

  console.log(JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(artifacts, 'lane-bus.json'), JSON.stringify(report, null, 2) + '\n');
  assert.deepEqual(errors, []);
  const { pilot, signal, priority } = report;
  assert(pilot.compatible && !pilot.unsafeCompatible && pilot.unsafeRejected && pilot.manualRefused,
    'ônibus deve aceitar só rota compatível e preservar controle manual');
  assert(pilot.offRoad === 0 && pilot.footprintOffRoad === 0 && pilot.overlap === 0 &&
    pilot.crossed && pilot.departed && pilot.stopped && pilot.carStopped && pilot.ownerClear,
  'ônibus e carro devem seguir sem colisão ou calçada e liberar o caminho');
  assert(pilot.dwellStart !== null && pilot.dwellEnd - pilot.dwellStart >= 8 &&
    pilot.rejoined && pilot.boarded && pilot.alighted && pilot.maxOffset < 1.2,
  'parada deve embarcar, desembarcar e retornar à faixa');
  assert(signal.redStopped && signal.maxRedAdvance < .5 && signal.crossed && signal.offRoad === 0 &&
    signal.signalStops > 0 && signal.ownerClear, 'ônibus deve aguardar vermelho e avançar no verde');
  assert(priority.busCross !== null && priority.carCross !== null && priority.busCross < priority.carCross &&
    priority.priorityStops > 0 && priority.overlap === 0 && priority.offRoad === 0,
  'ônibus preferencial deve passar antes do carro sem colisão');
};
