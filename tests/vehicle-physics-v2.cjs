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
  ruaSurface: () => 'asfalto', wet: 0, uiMode: null, DRIVE_DEFAULT: {}, CAR_SPECS: {},
  CATALOG: {popular: {accel:.85, mass:950}, moto: {accel:1.25, mass:140, drive:'moto'}, bus: {accel:.38, mass:12000, drive:'truck'}, ev: {accel:1.5, mass:1800, drive:'awd'}},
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
// No jogo, só quem o jogador dirige usa a física nova; estacionado, com menu aberto ou no trânsito, vale a outra.
context.curMap = 'vila';
const speeds = {popular:25, moto:27, bus:20, ev:36};
const jogo = (type,speed=0) => context.player.car = Object.assign(make('popular'), {type, maxSpeed:speeds[type], speed, mode:'player', gripMul:1});
const segue = (car,frames,throttle,steer=0,brake=false,fps=60) => { for(let i=0;i<frames;i++) context.driveCar(car,throttle,steer,brake,1/fps); };
for (const type of Object.keys(speeds)) {
  const car=jogo(type,13.9);
  segue(car,1,0); assert(car.physicsV2,type);
  let freada=jogo(type,13.9); segue(freada,300,-1); // para e engata a ré
  freada=jogo(type,13.9); let frames=0; while(freada.speed>.1&&frames++<600) segue(freada,1,-1);
  const metros=Math.abs(freada.pos.z), pesado=type==='bus';
  assert(metros>(pesado?13:9)&&metros<(pesado?19:14), type+' freou em '+metros);
  // Volante todo virado em alta: faz a curva, não roda e alivia a velocidade.
  const curva=jogo(type,speeds[type]*.95); segue(curva,180,1,1);
  assert(curva.heading>.5&&Math.abs(curva.physicsV2.lateral)<2.5&&curva.speed<speeds[type]*.95, type+' em curva');
  // Freio de mão solta mais a traseira do que a curva normal.
  const normal=jogo(type,12), solto=jogo(type,12); let a=0,b=0;
  for(let i=0;i<45;i++){ context.player.car=normal; segue(normal,1,0,1); a=Math.max(a,Math.abs(normal.physicsV2.lateral));
    context.player.car=solto; segue(solto,1,0,1,true); b=Math.max(b,Math.abs(solto.physicsV2.lateral)); }
  assert(b>a, type+' freio de mão');
  const r30=jogo(type); segue(r30,90,1,0,false,30); segue(r30,60,1,.6,false,30);
  const r120=jogo(type); segue(r120,360,1,0,false,120); segue(r120,240,1,.6,false,120);
  assert(Math.hypot(r30.pos.x-r120.pos.x,r30.pos.z-r120.pos.z)<.05, type+' muda com os quadros por segundo');
}
const parado=jogo('popular',5); segue(parado,1,0); context.uiMode='menu';
assert.equal(context.driveCar(parado,0,0,true,1/60),'legacy'); assert.equal(parado.physicsV2,null); context.uiMode=null;
assert.equal(context.driveCar(npc,1,0,false,1/60),'legacy');
console.log('Física nova: quatro perfis, marcha a ré, frenagem, deriva, estabilidade a 30/60/120 FPS, isolamento e traçado visual de Porto.');
