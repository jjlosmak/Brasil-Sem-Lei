'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testLaneTrailer(page, url, artifacts) {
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
  for (const name of ['lane-driving', 'lane-junction', 'lane-trailer'])
    await page.addScriptTag({ url: `${url}/js/${name}.js` });

  const report = await page.evaluate(() => {
    setMap('porto'); player.car = null; player.pos.set(0, 0, 0); uiMode = null; wet = 0;
    vehicles.slice().forEach(removeVehicle); peds.length = 0;
    const network = marketLaneNetwork();
    const market = network.lanes.find(lane => network.roads.some(road => road.pilot && road.id === lane.roadId));
    const west = network.lanes.find(lane => lane.to === market.from && lane.id !== market.id && Math.abs(lane.points[0].z + 71) < 1);
    const south = network.lanes.find(lane => lane.to === market.from && lane.id !== west.id && lane.direction === 1);
    const unsafe = network.connections.find(link => link.from === market.id && link.points.at(-1).z > -51).to;
    const ids = [west.id, market.id], sideIds = [south.id, market.id];
    const control = LaneJunction.create(network, market.from, {
      signalState: () => 'G', footprint: LaneTrailer.footprint, rearReach: LaneTrailer.rearReach,
    });
    const pointAt = (points, station) => points.find(p => p.station >= station) || points.at(-1);
    const headingAt = (points, station) => {
      const a = pointAt(points, Math.max(0, station - .7)), b = pointAt(points, station + .7);
      return Math.atan2(a.x - b.x, a.z - b.z);
    };
    const spawn = (type, laneIds, station) => {
      const first = network.lanes.find(l => l.id === laneIds[0]).points;
      const v = spawnVehicle({ ...first[0], heading: Math.atan2(first[0].x-first[1].x, first[0].z-first[1].z),
        type, mode: 'route', fixed: true, color: 0x58778e });
      v.ruaLocal = true;
      const guide = LaneDriving.create(v, network, laneIds);
      const p = pointAt(guide.points, station);
      v.pos.set(p.x, 0, p.z); v.heading = headingAt(guide.points, station);
      return { v, guide, end: null, start: station };
    };
    const stationAt = (points, pos) => {
      let best = Infinity, station = 0;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
        const t = ruaProject(pos.x, pos.z, a, dx, dz, dx * dx + dz * dz);
        const distance = Math.hypot(pos.x-a.x-t*dx, pos.z-a.z-t*dz);
        if (distance < best) { best = distance; station = lerp(a.station, b.station, t); }
      }
      return station;
    };
    const lead = spawn('carreta', ids, 25), gate = lead.guide.crossings[0];
    const rejected = LaneTrailer.create(lead.v, network, [...ids, unsafe], control) === null;
    const edge = spawn('carreta', ids, 0);
    const unsafeStartRejected = LaneTrailer.create(edge.v, network, ids, control) === null;
    removeVehicle(edge.v);
    player.car = lead.v;
    const manualRefused = LaneTrailer.create(lead.v, network, ids, control) === null;
    player.car = null;
    lead.driver = LaneTrailer.create(lead.v, network, ids, control);
    if (!lead.driver) return { rejected, manualRefused, compatible: false, gate,
      total: lead.guide.points.at(-1).station,
      cabFits: LaneDriving.routeFits(lead.v, lead.guide.points),
      trailerFits: LaneTrailer.routeFits(lead.v, lead.guide.points) };
    const follower = spawn('popular', ids, 7);
    follower.driver = LaneDriving.create(follower.v, network, ids, 7.6, true, control);
    const lateral = spawn('popular', sideIds, 0);
    lateral.driver = LaneDriving.create(lateral.v, network, sideIds, 7.6, true, control);
    const actors = [lead, follower, lateral];
    const obstacle = spawn('popular', ids, gate.exit + 7).v;
    obstacle.mode = 'parked'; obstacle.driver = false;

    const carBox = v => ({ x: v.pos.x, z: v.pos.z, heading: v.heading,
      halfLength: vLen(v) * .47, halfWidth: v.type === 'carreta' ? 1.225 : vHalfW(v) * .94 });
    const angleSAT = (a, b) => {
      const fx = -Math.sin(a.heading), fz = -Math.cos(a.heading);
      const ox = -Math.sin(b.heading), oz = -Math.cos(b.heading);
      const dx = b.x - a.x, dz = b.z - a.z;
      const same = Math.abs(fx*ox+fz*oz), cross = Math.abs(fx*oz-fz*ox);
      return Math.min(a.halfLength+b.halfLength*same+b.halfWidth*cross-Math.abs(dx*fx+dz*fz),
        a.halfWidth+b.halfLength*cross+b.halfWidth*same-Math.abs(-dx*fz+dz*fx),
        b.halfLength+a.halfLength*same+a.halfWidth*cross-Math.abs(dx*ox+dz*oz),
        b.halfWidth+a.halfLength*cross+a.halfWidth*same-Math.abs(-dx*oz+dz*ox));
    };
    let maxBefore = -Infinity, cabOutside = 0, trailerOutside = 0, overlap = 0, maxYaw = 0,
      postCabHeld = false, crossedWhileBlocked = false, stoppedWhileBlocked = false;
    const dt = 1 / 60, release = 20;
    for (let f = 0; f < 60 * 150; f++) {
      const clock = f * dt; T += dt;
      if (f === release * 60) removeVehicle(obstacle);
      for (const actor of actors) {
        if (actor.end !== null) continue;
        actor.driver.step(dt); resolveCar(actor.v); updateCarSuspension(actor.v, dt);
        actor.station = stationAt(actor.guide.points, actor.v.pos);
      }
      updateHeavyExtra(dt);
      if (lead.end === null) {
        const trailer = LaneTrailer.body(lead.v);
        maxYaw = Math.max(maxYaw, Math.abs(lead.v.parts.trailerYaw));
        if (clock < release) {
          maxBefore = Math.max(maxBefore, lead.station);
          if (lead.station > gate.entry - vLen(lead.v) / 2) crossedWhileBlocked = true;
          if (lead.station > lead.start + 2 && lead.v.speed < .15) stoppedWhileBlocked = true;
        }
        if (lead.station > gate.exit + vLen(lead.v)/2 + 1 &&
          lead.station < gate.exit + LaneTrailer.rearReach(lead.v) && control.owner === lead.v) postCabHeld = true;
        cabOutside += Number(LaneTrailer.points(carBox(lead.v)).some(p => !trafficRoad(p.x, p.z)));
        trailerOutside += Number(LaneTrailer.points(trailer).some(p => !trafficRoad(p.x, p.z)));
        for (const v of vehicles) if (v !== lead.v) overlap = Math.max(overlap,
          angleSAT(trailer, carBox(v)));
      }
      const moving = actors.filter(a => a.end === null);
      for (let i = 0; i < moving.length; i++) {
        for (const v of [...moving.slice(i+1).map(a => a.v), ...(clock < release ? [obstacle] : [])])
          overlap = Math.max(overlap, angleSAT(carBox(moving[i].v), carBox(v)));
      }
      for (const actor of moving) if (actor.station > actor.guide.points.at(-1).station - .5 && actor.v.speed < .2) {
        actor.end = clock; removeVehicle(actor.v);
      }
      if (actors.every(a => a.end !== null)) break;
    }
    return { compatible: true, rejected, unsafeStartRejected, manualRefused, maxBefore, crossedWhileBlocked, stoppedWhileBlocked,
      cabOutside, trailerOutside, overlap, maxYaw, postCabHeld, reservationClear: control.owner === null,
      metrics: control.metrics, arrival: actors.map(a => a.end), stations: actors.map(a => a.station), gate };
  });
  console.log(JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(artifacts, 'lane-trailer.json'), JSON.stringify(report, null, 2) + '\n');
  assert.deepEqual(errors, []);
  assert(report.compatible && report.rejected && report.unsafeStartRejected && report.manualRefused, 'rotas compatível e incompatível, controle manual');
  assert(report.stoppedWhileBlocked && !report.crossedWhileBlocked && report.metrics.exitStops > 0, 'só entra depois de abrir a saída');
  assert.equal(report.cabOutside + report.trailerOutside + report.overlap, 0, 'cabine e reboque ficam na pista sem contato');
  assert(report.maxYaw > .04 && report.postCabHeld && report.reservationClear && report.arrival.every(t => t !== null),
    'faz curva articulada, segura a reserva pelo reboque e todos concluem');
};
