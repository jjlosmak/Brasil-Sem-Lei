'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const monitor = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/lane-stall-monitor.js'), 'utf8')
  + '\nLaneStallMonitor.create()');
const car = {}, bus = {}, other = {};
const sample = (vehicle, extra = {}) => monitor.observe(vehicle, { station: 10, remaining: 45, reason: null, speed: 0, dt: .1, ...extra });
for (const reason of ['fila','embarque','signalStops','exitStops','occupiedStops','priorityStops','emergencyYields','destino']) {
  for(let i=0;i<120;i++) assert.equal(sample(bus,{reason}),false,reason);
}
for(let i=0;i<79;i++) assert.equal(sample(car),false);
assert.equal(sample(car),true);
for(let i=0;i<100;i++) assert.equal(sample(car),true);
assert.equal(monitor.snapshot().total,1);
assert.equal(sample(car,{station:10.7}),false);
assert.equal(monitor.snapshot().active,0);
for(let i=1;i<=240;i++) assert.equal(sample(other,{station:40+i*.018,speed:.18}),false);
for(let i=0;i<120;i++) assert.equal(sample(bus,{remaining:1}),false);
for(let i=0;i<80;i++) sample(car,{station:10.7});
assert.equal(monitor.snapshot().total,2);
monitor.remove(car);
assert.equal(monitor.snapshot().active,0);
assert.equal(sample(other,{eligible:false}),false);
console.log('Marco 6: paradas legítimas, avanço lento, travamento, retomada e remoção passaram.');
