'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneAmbulance(page, url, artifacts) {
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
  for (const name of ['lane-driving', 'lane-junction', 'lane-road-pilot'])
    await page.addScriptTag({ url: `${url}/js/${name}.js` });

  const reports = await page.evaluate(() => {
    setMap('porto'); player.car = null; player.pos.set(0, 0, 0); uiMode = null; wet = 0;
    vehicles.slice().forEach(removeVehicle); peds.length = 0;
    const network = marketLaneNetwork();
    const market = network.lanes.find(lane => network.roads.some(road => road.pilot && road.id === lane.roadId));
    const west = network.lanes.find(lane => lane.to === market.from && lane.id !== market.id && Math.abs(lane.points[0].z + 71) < 1);
    const south = network.lanes.find(lane => lane.to === market.from && lane.id !== west.id && lane.direction === 1);
    const ids = [west.id, market.id], sideIds = [south.id, market.id];
    const pointAt = (points, station) => points.find(p => p.station >= station) || points.at(-1);
    const headingAt = (points, station) => {
      const a = pointAt(points, Math.max(0, station - .7)), b = pointAt(points, station + .7);
      return Math.atan2(a.x-b.x, a.z-b.z);
    };
    const stationAt = (points, pos) => {
      let best = Infinity, station = 0;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
        const t = ruaProject(pos.x, pos.z, a, dx, dz, dx * dx + dz * dz);
        const d = Math.hypot(pos.x-a.x-t*dx, pos.z-a.z-t*dz);
        if (d < best) { best = d; station = lerp(a.station, b.station, t); }
      }
      return station;
    };
    function spawn(type, laneIds, offset, fromExit = false) {
      const first = network.lanes.find(l => l.id === laneIds[0]).points;
      const v = spawnVehicle({ ...first[0], heading: 0, type, mode: 'route', fixed: true, color: 0x6699aa });
      v.ruaLocal = true;
      const guide = LaneDriving.create(v, network, laneIds);
      const gate = guide.crossings[0], s = (fromExit ? gate.exit : gate.entry) + offset;
      const p = pointAt(guide.points, s);
      v.pos.set(p.x, 0, p.z); v.heading = headingAt(guide.points, s);
      return { v, guide, gate, s, end: null };
    }
    function run({ active, hold = false, booked = false, redOnlyAmbulance = false, sameLane = false }) {
      let clock = 0;
      const control = LaneJunction.create(network, market.from, {
        signalState: axis => (hold && clock < 8 || redOnlyAmbulance && axis === 'EW' && clock < 10) ? 'R' : 'G',
        emergencyVehicle: LaneRoadPilot.isEmergency,
      });
      const carIds = sameLane ? ids : sideIds;
      const car = spawn('popular', carIds, -9);
      car.driver = LaneDriving.create(car.v, network, carIds, 7.6, true, control);
      if (booked) car.driver.step(1 / 60);
      const priorOwner = control.owner === car.v;
      const eIds = ids;
      const ambulance = spawn('ambulance', eIds, sameLane ? -25 : -9.5);
      ambulance.v.emergencyResponse = active;
      player.car = ambulance.v;
      const manualRefused = LaneRoadPilot.create(ambulance.v, network, eIds, control) === null;
      player.car = null;
      ambulance.driver = LaneRoadPilot.create(ambulance.v, network, eIds, control);
      if (!ambulance.driver) return { routeAccepted: false, active };
      const obstacle = hold ? spawn('popular', ids, 7, true).v : null;
      if (obstacle) { obstacle.mode = 'parked'; obstacle.driver = false; }
      const actors = [car, ambulance], order = [];
      let overlap = 0, outside = 0, redCross = false, blockedCross = false, maxStop = 0, illegalOwnerChange = false;
      const dt = 1 / 60;
      for (let frame = 0; frame < 60 * 105; frame++) {
        clock = frame * dt; T += dt;
        if (obstacle && frame === 18 * 60) removeVehicle(obstacle);
        for (const a of actors) {
          if (a.end !== null) continue;
          a.driver.step(dt); resolveCar(a.v); updateCarSuspension(a.v, dt);
          a.s = stationAt(a.guide.points, a.v.pos);
          const front = a.s + vLen(a.v) / 2;
          if (!order.includes(a.v.type) && front > a.gate.entry) order.push(a.v.type);
          if (a === ambulance) {
            if ((hold && clock < 8 || redOnlyAmbulance && clock < 10) && front > a.gate.entry) redCross = true;
            if (hold && clock < 18 && front > a.gate.entry) blockedCross = true;
            if (hold && clock >= 8 && clock < 18) maxStop = Math.max(maxStop, a.v.speed);
            if (booked && car.s <= car.gate.exit + vLen(car.v)/2 + 1 && control.owner === a.v)
              illegalOwnerChange = true;
          }
          outside += Number(trafficOffRoad(a.v, a.v.pos.x, a.v.pos.z, a.v.heading) > 0);
        }
        for (const a of actors) if (a.end === null) {
          for (const other of vehicles) if (other !== a.v) overlap = Math.max(overlap,
            trafficOverlap(a.v, a.v.pos.x, a.v.pos.z, a.v.heading, other));
          if (a.s > a.guide.points.at(-1).station - .5 && a.v.speed < .2) {
            a.end = clock; removeVehicle(a.v);
          }
        }
        if (actors.every(a => a.end !== null)) break;
      }
      const result = { routeAccepted: true, active, hold, booked, redOnlyAmbulance, sameLane, priorOwner, manualRefused,
        order, overlap, outside, redCross, blockedCross, maxStop, illegalOwnerChange, metrics: control.metrics,
        clear: control.owner === null, arrival: actors.map(a => a.end) };
      vehicles.slice().forEach(removeVehicle);
      return result;
    }
    return { normal: run({ active: false }), active: run({ active: true }), held: run({ active: true, hold: true }),
      booked: run({ active: true, booked: true }), redApproach: run({ active: true, redOnlyAmbulance: true }),
      following: run({ active: true, sameLane: true }) };
  });
  console.log(JSON.stringify(reports, null, 2));
  await fs.writeFile(path.join(artifacts, 'lane-ambulance.json'), JSON.stringify(reports, null, 2) + '\n');
  assert.deepEqual(errors, []);
  for (const [name, r] of Object.entries(reports)) {
    assert(r.routeAccepted && r.manualRefused && r.clear && r.arrival.every(t => t !== null), name);
    assert.equal(r.overlap + r.outside, 0, name + ': colisão ou saída da pista');
    assert(!r.redCross && !r.blockedCross && !r.illegalOwnerChange, name + ': entrada ou reserva indevida');
  }
  assert.deepEqual(reports.normal.order, ['popular', 'ambulance']);
  assert.equal(reports.normal.metrics.emergencyYields, 0);
  assert.deepEqual(reports.active.order, ['ambulance', 'popular']);
  assert(reports.active.metrics.emergencyYields > 0);
  assert(reports.held.metrics.signalStops > 0 && reports.held.metrics.exitStops > 0);
  assert(reports.booked.priorOwner && reports.booked.order[0] === 'popular');
  assert(reports.redApproach.order[0] === 'popular');
  assert(reports.following.order[0] === 'popular');
};
