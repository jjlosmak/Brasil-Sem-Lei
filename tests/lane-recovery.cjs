'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const make = vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/lane-recovery.js'),'utf8')+'\nLaneRecovery.create');
const policy = make(), car = {}, blocked = {};
let attempts = 0, detours = 0;
const step = (v, o = {}) => policy.update(v, { station:10, reason:null, speed:0, dt:.1,
  eligible:true, suspected:false, allowDetour:false, reanchor:()=>{attempts++;return true;},
  divert:()=>{detours++;return true;}, ...o });
for(let i=0;i<140;i++) step(car,{suspected:true,reason:'signalStops'});
assert.equal(attempts,0);
assert.equal(step(car,{suspected:true}),'reanchor');
for(let i=0;i<180;i++) step(car,{suspected:true});
assert.equal(attempts,2);
step(car,{station:12,speed:1});
assert.equal(step(car,{station:12,suspected:true}),"reanchor");
assert.equal(attempts,3);
for(let i=0;i<120;i++) step(blocked,{reason:'exitStops'});
assert.equal(detours,0);
for(let i=0;i<60;i++) step(blocked,{reason:'exitStops',allowDetour:true});
for(let i=0;i<120;i++) step(blocked,{reason:'signalStops',allowDetour:true});
assert.equal(detours,0);
for(let i=0;i<30;i++) step(blocked,{reason:'exitStops',allowDetour:true});
assert.equal(detours,1);
for(let i=0;i<180;i++) step(blocked,{reason:'exitStops',allowDetour:true});
assert.equal(detours,1);
assert.equal(policy.snapshot().relocalized,3);
assert.equal(policy.snapshot().diverted,1);
policy.remove(blocked);
assert.equal(step(blocked,{eligible:false,reason:'exitStops',allowDetour:true}),null);
console.log('Recuperação: semáforo respeitado, duas tentativas por bloqueio e um desvio por veículo.');

const move = { turns: [] };
const player = { car: null };
const world = vm.createContext({
  player, vehicles: [],
  lerp: (a,b,t)=>a+(b-a)*t,
  clamp: (n,a,b)=>Math.min(b,Math.max(a,n)),
  ruaProject: (x,z,a,dx,dz,len)=>Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/len)),
  terrBumpAhead: ()=>Infinity,
  wrapAng: a=>Math.atan2(Math.sin(a),Math.cos(a)),
  driveCar: (_v,_throttle,steer)=>move.turns.push(steer),
});
const driverAPI = vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/lane-driving.js'),'utf8')+'\nLaneDriving',world);
const model = { type:'popular', mode:'route', driver:true, ruaLocal:true, pos:{x:0,z:0}, heading:-Math.PI/2, speed:0 };
const lane = { id:'route', allowed:['car'], speedLimitKmh:30, points:
  [...Array.from({length:31},(_,x)=>({x,z:0})),...Array.from({length:30},(_,z)=>({x:30,z:z+1}))] };
const driver = driverAPI.create(model,{lanes:[lane],connections:[]},['route']);
model.pos.x=30; model.pos.z=22; model.heading=Math.PI;
driver.step(1/60);
assert(driver.telemetry.station<20,'a referência inicial ficou para trás');
assert(driver.reanchor());
assert.deepEqual(model.pos,{x:30,z:22},'a relocalização não teletransporta');
driver.step(1/60);
assert(driver.telemetry.station>49,'o controlador volta a seguir o trecho correto');
assert(Math.abs(move.turns.at(-1)) < .05);
player.car=model;
assert.equal(driver.reanchor(),false,'sem interferir no carro do jogador');
