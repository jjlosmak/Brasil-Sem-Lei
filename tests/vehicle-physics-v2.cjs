'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({
  THREE: require('three'),
  driveCar() { return 'legacy'; },
  wrapAng: angle => Math.atan2(Math.sin(angle), Math.cos(angle)),
  clamp: (value, min, max) => Math.max(min, Math.min(max, value)),
  ss(min, max, value) { const t = Math.min(1, Math.max(0, (value-min)/(max-min))); return t*t*(3-2*t); },
  labMode: true, cityTrafficLabMode: true, player: {}, curMap: 'porto', indoor: false,
  ruaSurface: () => 'asfalto', wet: 0,
});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/tracado.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/vehicle-physics-v2.js'), 'utf8'), context);
const {driveVehicleV2: drive} = context;
const models = {fusca: 25, ev: 36, bus: 20, popular: 25};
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
function urban(fps, turns = false, gear = 1) {
  const car = Object.assign(make('popular'), { mode: 'player', heading: -.35, pos: {x:35,z:112}, gripMul: 1 });
  context.player.car = car;
  context.setCityVehiclePhysics(true);
  const start = context.portoTraçado(car.pos.x, car.pos.z);
  const initialYaw = context.direçãoTraçada('porto',car.pos.x,car.pos.z,car.heading);
  let correction = 0;
  for (let i=0;i<fps*5;i++) correction += context.driveCar(car, gear, turns && i>=fps*2 ? .4 : 0, false, 1/fps);
  const end = context.portoTraçado(car.pos.x, car.pos.z);
  const lateral = Math.cos(initialYaw)*(end.x-start.x) - Math.sin(initialYaw)*(end.z-start.z);
  return {car,end,lateral,initialYaw,correction};
}
for (const gear of [-1,1]) {
  const {car,lateral,initialYaw,correction} = urban(60,false,gear);
  assert(gear*car.speed > 2);
  assert(Math.abs(lateral)<.005, 'a trajetória reta não acompanha a distorção do traçado');
  assert(Math.abs(context.wrapAng(context.direçãoTraçada('porto',car.pos.x,car.pos.z,car.heading)-initialYaw))<.001);
  assert.equal(car.turnRate,0);
  assert(Math.abs(correction)>.001, 'a câmera recebe a correção de coordenadas, não a direção do jogador');
}
for (const fps of [30,120]) {
  const a=urban(60,true), b=urban(fps,true);
  assert(Math.abs(a.lateral)>1, 'a direção intencional não deve ser suprimida');
  assert(Math.hypot(a.end.x-b.end.x,a.end.z-b.end.z)<.01);
}
const active = context.player.car;
const npc = Object.assign(make('popular'), { mode:'route', gripMul:1 });
assert.equal(context.driveCar(npc,1,0,false,1/60),'legacy');
assert(!npc.physicsV2);
context.setCityVehiclePhysics(false);
assert.equal(active.physicsV2,null);
assert.equal(active.turnRate,0);
assert.equal(context.driveCar(active,1,0,false,1/60),'legacy');
context.labMode = context.cityTrafficLabMode = false;
context.setCityVehiclePhysics(true);
assert.equal(context.cityVehiclePhysicsEnabled(),false);
assert.equal(context.driveCar(active,1,0,false,1/60),'legacy');
console.log('Física nova: quatro perfis, marcha a ré, frenagem, deriva, estabilidade a 30/60/120 FPS, isolamento e traçado visual de Porto.');
