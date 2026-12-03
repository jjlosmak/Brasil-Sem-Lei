'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const owners=new Map();
const calls=[];
const LaneJunction={create(_network,id){
  return {
    register(){},
    speedLimit(v,station){
      calls.push([id,station]);
      if(station>(id==='a'?20:38)) owners.delete(id);
      else owners.set(id,v);
      return Infinity;
    },
    unregister(v){if(owners.get(id)===v) owners.delete(id);},
    holdReason:()=>null, metrics:{exitStops:0}, get owner(){return owners.get(id)},
  };
}};
const group=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/lane-junction-group.js'),'utf8')+
  '\nLaneJunctionGroup.create({},["a","b"],{rearReach:()=>4})',{LaneJunction,vLen:()=>8});
const vehicle={};
group.register(vehicle,[{junction:'a',entry:14,exit:20},{junction:'b',entry:32,exit:38}],[]);
group.speedLimit(vehicle,22,2); // a condição permanece no primeiro cruzamento até a cauda sair.
assert.deepEqual(calls,[['a',22]]);
group.speedLimit(vehicle,26,2);
assert.deepEqual(calls.slice(-2),[['a',26],['b',26]]);
assert.equal(owners.has('a'),false);
assert.equal(owners.get('b'),vehicle);
group.speedLimit(vehicle,44,2);
assert.deepEqual(Array.from(group.report().passed),[1,1]);
assert.equal(group.report().reservations,0);
group.unregister(vehicle);
assert.equal(group.speedLimit(vehicle,50,2),Infinity);
console.log('Grupo de duas junções não adianta a reserva enquanto a cauda está na primeira.');
