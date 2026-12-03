'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneBusStability(page, url, artifacts, pilotType = 'bus') {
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

  if (pilotType !== 'bus') await page.addScriptTag({ url: `${url}/js/lane-road-pilot.js` });
  const report = await page.evaluate(pilotType => {
    setMap('porto'); player.car = null; player.pos.set(0, 0, 0); uiMode = null; wet = 0;
    for (const car of vehicles.slice()) removeVehicle(car);
    peds.length = 0;
    const network = marketLaneNetwork();
    const market = network.lanes.find(lane => network.roads.some(road => road.pilot && road.id === lane.roadId));
    const west = network.lanes.find(lane => lane.to === market.from && lane.id !== market.id && Math.abs(lane.points[0].z + 71) < 1);
    const south = network.lanes.find(lane => lane.to === market.from && lane.direction === 1 && lane.id !== west.id);
    const north = network.lanes.find(lane => lane.to === market.from && lane.direction === -1 && lane.id !== south.id);
    const unsafe = network.connections.find(link => link.from === market.id && link.points.at(-1).z > -51).to;
    const control = LaneJunction.create(network, market.from, { signalState: axis => lightState(axis) });
    const pointAt = (points, station) => points.find(point => point.station >= station) || points.at(-1);
    const stationAt = (points, pos) => {
      let best = Infinity, station = 0;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
        const t = ruaProject(pos.x, pos.z, a, dx, dz, dx * dx + dz * dz);
        const distance = Math.hypot(pos.x - a.x - t * dx, pos.z - a.z - t * dz);
        if (distance < best) { best = distance; station = lerp(a.station, b.station, t); }
      }
      return station;
    };
    function spawn(type, ids, station, stopStation = null) {
      const lane = network.lanes.find(item => item.id === ids[0]);
      const a = lane.points[0], b = lane.points[1];
      const v = spawnVehicle({ ...a, heading: Math.atan2(a.x - b.x, a.z - b.z), type,
        mode: 'route', fixed: true, color: 0x1a5fd0 });
      v.ruaLocal = true; v.routeSpeed = type === 'bus' ? 3.5 : 7.6;
      if (type === 'bus') v.busLine = true;
      const guide = LaneDriving.create(v, network, ids, v.routeSpeed, true).points;
      const p = pointAt(guide, station), q = pointAt(guide, station + 1);
      v.pos.set(p.x, 0, p.z); v.heading = Math.atan2(p.x - q.x, p.z - q.z);
      return { v, guide, stopStation };
    }
    const actors = [
      spawn(pilotType === 'mixed' ? 'truck' : pilotType, [west.id, market.id], 35, 85),
      spawn(pilotType === 'mixed' ? 'moto' : pilotType, [west.id, market.id], 0, 85),
      spawn('popular', [south.id, market.id], 12),
      spawn('popular', [south.id, market.id], 0),
      spawn('popular', [north.id, market.id], 0),
    ];
    const pilot = pilotType === 'bus' ? LaneBus : LaneRoadPilot;
    const invalidRoute = actors[1].v.type === 'moto' ? [west.id, market.id, west.id] : [west.id, market.id, unsafe];
    const rejected = pilot.create(actors[1].v, network, invalidRoute, control) === null;
    const manualCar = player.car; player.car = actors[0].v;
    const manualRefused = pilot.create(actors[0].v, network, [west.id, market.id], control) === null;
    player.car = manualCar;
    for (const [index, actor] of actors.entries()) {
      actor.isPilot = index < 2;
      const ids = actor.isPilot ? [west.id, market.id] :
        actor === actors[4] ? [north.id, market.id] : [south.id, market.id];
      actor.driver = actor.isPilot
        ? pilot.create(actor.v, network, ids, control, { stopStation: actor.stopStation, dwellSeconds: 8 })
        : LaneDriving.create(actor.v, network, ids, 7.6, true, control);
      actor.crossTime = null; actor.dwellStart = null; actor.dwellEnd = null; actor.completeTime = null;
      actor.lastStation = stationAt(actor.driver.points, actor.v.pos);
    }
    TL.t = 3;
    let overlap = 0, offRoad = 0, footprintOffRoad = 0;
    let clock = 0;
    for (let frame = 0; frame < 60 * 210; frame++) {
      const dt = 1 / 60; clock = frame * dt; T += dt; TL.t += dt;
      for (const actor of actors) {
        if (actor.completeTime !== null) continue;
        actor.driver.step(dt); resolveCar(actor.v); updateCarSuspension(actor.v, dt);
        const station = stationAt(actor.driver.points, actor.v.pos);
        actor.lastStation = station;
        if (actor.crossTime === null && station > actor.driver.crossings[0].exit + vLen(actor.v) / 2 + 1)
          actor.crossTime = clock;
        if (actor.v.type === 'bus') {
          if (actor.driver.service.state === 'dwell' && actor.dwellStart === null) actor.dwellStart = clock;
          if (actor.driver.service.state === 'departed' && actor.dwellEnd === null) actor.dwellEnd = clock;
        }
        if (actor.isPilot) {
          const fx = -Math.sin(actor.v.heading), fz = -Math.cos(actor.v.heading);
          for (const along of [-vLen(actor.v) / 2, 0, vLen(actor.v) / 2])
            for (const side of [-vHalfW(actor.v), vHalfW(actor.v)])
              footprintOffRoad += Number(!trafficRoad(actor.v.pos.x + fx * along - fz * side,
                actor.v.pos.z + fz * along + fx * side));
        }
        offRoad += Number(trafficOffRoad(actor.v, actor.v.pos.x, actor.v.pos.z, actor.v.heading) > 0);
      }
      for (let i = 0; i < actors.length; i++) for (let j = i + 1; j < actors.length; j++) {
        const a = actors[i], b = actors[j];
        if (a.completeTime === null && b.completeTime === null) overlap = Math.max(overlap,
          trafficOverlap(a.v, a.v.pos.x, a.v.pos.z, a.v.heading, b.v));
      }
      for (const actor of actors) {
        if (actor.completeTime === null && actor.lastStation > actor.driver.points.at(-1).station - .5 && actor.v.speed < .2) {
          actor.completeTime = clock; removeVehicle(actor.v);
        }
      }
      if (actors.every(actor => actor.completeTime !== null)) break;
    }
    const outcome = { rejected, manualRefused, overlap, offRoad, footprintOffRoad,
      metrics: control.metrics, ownerClear: control.owner === null,
      actors: actors.map(({ v, guide, crossTime, dwellStart, dwellEnd, completeTime, lastStation }) =>
        ({ type: v.type, crossTime, dwellStart, dwellEnd, completeTime, lastStation,
          length: guide.at(-1).station })) };
    for (const actor of actors) if (vehicles.includes(actor.v)) removeVehicle(actor.v);
    return outcome;
  }, pilotType);
  console.log(JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(artifacts, `lane-${pilotType}-stability.json`), JSON.stringify(report, null, 2) + '\n');
  assert.deepEqual(errors, []);
  assert(report.rejected && report.manualRefused, 'rota incompatível e controle manual devem ser recusados');
  assert(report.overlap === 0 && report.offRoad === 0 && report.footprintOffRoad === 0,
    'veículos devem permanecer sem contato e dentro da via');
  assert(report.ownerClear && report.actors.every(actor => actor.crossTime !== null && actor.completeTime !== null),
    'todos devem cruzar, concluir e liberar a reserva');
  if (pilotType === 'bus') assert(report.actors.slice(0, 2).every(actor => actor.dwellStart !== null &&
    actor.dwellEnd - actor.dwellStart >= 8), 'ambos os ônibus devem cumprir a parada e retomar');
};
