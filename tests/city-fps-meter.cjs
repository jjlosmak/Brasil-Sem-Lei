'use strict';
const assert=require('node:assert/strict');
const {create}=require('../js/city-fps-meter.js');

const meter=create({durationMs:1000,warmupMs:50});
meter.start();
assert.equal(meter.record(0,99),null);
assert.equal(meter.record(50,99),null);
let result;
for(let i=1;i<=60;i++)result=meter.record(50+i*1000/60,7);
assert.equal(result.frames,60);
assert(Math.abs(result.fps-60)<.001 && Math.abs(result.p95-1000/60)<.001);
assert.equal(result.peak,7);
assert.equal(meter.running(),false);

meter.start();
meter.record(0,0);meter.record(50,0);
meter.record(150,1);meter.record(250,4);
assert.equal(meter.record(250,50),null,'duplicated timestamp is not a frame');
result=meter.record(1550,2);
assert.equal(result.frames,3);
assert.equal(result.p95,1300,'a long freeze must be counted');
assert.equal(result.fps,2);
assert.equal(result.peak,4);
meter.start();meter.cancel();
assert.equal(meter.record(2500,100),null);
assert(!meter.running());
console.log('Medição de FPS: relógio real, aquecimento, quadro lento, pico, reinício e cancelamento.');
