'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const [base,next]=process.argv.slice(2);
const [a,b]=[base,next].map(p=>JSON.parse(fs.readFileSync(p+'.json','utf8')));
for(const k of Object.keys(a).filter(k=>!['surfaces','worldState','calls','materialStudy'].includes(k)))assert.deepEqual(b[k],a[k],k);
const {geometry:ga,...wa}=a.worldState,{geometry:gb,...wb}=b.worldState;
assert.deepEqual(wb,wa,'world state outside local cosmetics');
assert.deepEqual(gb.slice(0,-2),ga,'existing furniture and architecture geometry');
assert.equal(gb.length,ga.length+2);
assert(gb.slice(-2).every(g=>g[0]==='BufferGeometry'));
assert(a.narrative.accepted&&b.narrative.accepted&&b.save.restored);
assert.deepEqual(b.errors,[]);
assert(Object.values(b.accessible).every(p=>p.clear&&p.reachable));
const {fridge,stove,cabinet,filter,fitted}=b.materialStudy;
for(const p of [fridge,stove,cabinet]){
  assert(p.w===128&&p.h===64&&p.smooth===1&&p.front>=5);
  assert(p.frontUV.every(u=>u<.5)&&p.sideUV.every(u=>u>.8));
}
assert(stove.topUV.every(u=>u>=.5&&u<.8));
assert(fridge.topUV.every(u=>u>.8));
assert(filter.w===64&&filter.textureColors>fridge.textureColors);
assert.deepEqual(fitted,[true,true]);
const delta={};
for(const k of Object.keys(a.calls)){
  assert(Number.isInteger(b.calls[k]));
  delta[k]=b.calls[k]-a.calls[k];
  assert(delta[k]>=0&&delta[k]<=2);
}
if(a.calls.cozinha)for(const k of ['cozinha','detalhe']){
  assert.notDeepEqual(fs.readFileSync(base+'-'+k+'.png'),fs.readFileSync(next+'-'+k+'.png'));
}
console.log(JSON.stringify({colliders:b.colliders.length,existingMeshes:ga.length,decorativeMeshes:2,drawDelta:delta,
  uniqueColorSamples:{fridgeSide:fridge.smooth,fridgeFront:fridge.front,clay:filter.textureColors},
  routePoints:Object.keys(b.accessible).length,story:b.narrative.accepted,save:b.save.restored}));
