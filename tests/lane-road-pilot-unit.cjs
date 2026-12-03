'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const player = { car: null };
let roadHalfWidth = 2;
let registrations = 0;
const ctx = vm.createContext({
  player, isMoto: type => type === 'moto',
  vLen: v => v.type === 'truck' ? 7.4 : 2.16,
  vHalfW: v => v.type === 'truck' ? 1.45 : 1.05,
  trafficRoad: (_x, z) => Math.abs(z) <= roadHalfWidth,
  lerp: (a, b, t) => a + (b - a) * t,
});
for (const name of ['lane-driving', 'lane-road-pilot']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', name + '.js'), 'utf8'), ctx);
}
const { create } = vm.runInContext('LaneRoadPilot', ctx);
const points = Array.from({ length: 81 }, (_, x) => ({ x, z: 0 }));
const network = { lanes: [{ id: 'pilot', allowed: ['car'], speedLimitKmh: 36, points }], connections: [] };
const control = { register() { registrations++; } };
const vehicle = type => ({ type, mode: 'route', driver: true, ruaLocal: true, pos: { x: 0, z: 0 } });
const truck = vehicle('truck'), moto = vehicle('moto');
for (const [actor, cruise, brake] of [[truck, 3.5, 1.35], [moto, 6, 1.8]]) {
  const pilot = create(actor, network, ['pilot'], control);
  assert(pilot, actor.type + ' deve aceitar uma faixa compatível');
  assert.equal(pilot.points[0].speed, cruise);
  assert.equal(pilot.points.at(-1).speed, 0);
  assert(Math.abs(pilot.points.at(-2).speed - Math.sqrt(2 * brake)) < 1e-10);
}
assert.equal(registrations, 2);
player.car = truck;
assert.equal(create(truck, network, ['pilot'], control), null);
player.car = null;
assert.equal(create(moto, network, ['pilot', 'missing'], control), null);
assert.equal(create(vehicle('carreta'), network, ['pilot'], control), null);
roadHalfWidth = 1.25;
assert.equal(create(truck, network, ['pilot'], control), null);
assert(create(moto, network, ['pilot'], control));
assert.equal(registrations, 3, 'rotas rejeitadas não reservam o cruzamento');
console.log('Caminhão e moto: perfis, limites, rota, registro e proteção do jogador aprovados.');
