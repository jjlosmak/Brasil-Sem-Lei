'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({
  driveCar() {},
  wrapAng: angle => Math.atan2(Math.sin(angle), Math.cos(angle)),
  clamp: (value, min, max) => Math.max(min, Math.min(max, value)),
});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/vehicle-physics-v2.js'), 'utf8'), context);
const {driveVehicleV2: drive} = context;
const models = {fusca: 25, ev: 36, bus: 20};
const make = type => ({type, maxSpeed: models[type], speed: 0, heading: 0, steer: 0, nitro: 0, nitroMax: 0, pos: {x: 0, z: 0}});
function run(car, frames, dt, throttle, steer = 0, handbrake = false, grip = 1) {
  for (let i = 0; i < frames; i++) drive(car, throttle, steer, handbrake, dt, false, grip, false);
}
function trajectory(type, fps) {
  const car = make(type);
  const dt = 1 / fps;
  run(car, fps * 4, dt, 1);
  run(car, fps * 2, dt, 0.7, 0.75);
  return car;
}
for (const type of Object.keys(models)) {
  const car = trajectory(type, 60);
  assert(car.pos.x < -1 && car.heading > 0, type);
  assert(Math.abs(car.physicsV2.lateral) > 0.05 && Math.abs(car.turnRate) > 0.05, type);
  for (const fps of [30, 120]) {
    const other = trajectory(type, fps);
    assert(Math.hypot(car.pos.x - other.pos.x, car.pos.z - other.pos.z) < 0.01, type + ' ' + fps);
    assert(Math.abs(car.heading - other.heading) < 0.001, type + ' ' + fps);
  }
  const coast = make(type);
  run(coast, 180, 1/60, 1);
  run(coast, 480, 1/60, 0, 0, true);
  assert.equal(coast.speed, 0, type);
  assert.equal(coast.turnRate, 0, type);
  run(coast, 60, 1/60, -1, 0.8);
  assert(coast.speed < -1 && coast.heading < 0, type);
  const straight = make(type);
  run(straight, 120, 1/60, 0, 1);
  assert.equal(straight.heading, 0, type);
  run(straight, 120, 1/60, 0);
  straight.speed = 15;
  run(straight, 120, 1/60, 1, 0, false, 0.7);
  assert.equal(straight.pos.x, 0, type);
  assert.equal(straight.turnRate, 0, type);

  car.pos.x += 100;
  car.heading = 0;
  car.speed = 0;
  run(car, 1, 1/60, 0);
  assert.equal(car.physicsV2.lateral, 0, type);
  car.speed = NaN;
  run(car, 1, 1/60, 0);
  assert(Number.isFinite(car.speed));
  run(car, 2000, 1/30, 1, 1, false, 0.45);
  assert([car.pos.x, car.pos.z, car.speed, car.heading, car.physicsV2.lateral].every(Number.isFinite), type);
}
console.log('Física nova: três perfis, ré, frenagem, deriva e equivalência 30/60/120 FPS.');
