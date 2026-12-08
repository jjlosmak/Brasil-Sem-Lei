'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const [x,y]=process.argv.slice(2);
const [a,b]=[x,y].map(p=>JSON.parse(fs.readFileSync(p+'.json','utf8')));
for(const k of Object.keys(a).filter(k=>k!=='surfaces')) assert.deepEqual(b[k],a[k],k);
assert.deepEqual(b.errors,[]);assert(b.narrative.accepted&&b.save.restored);
const changed=b.surfaces.filter((o,i)=>o.pixelMip&&!a.surfaces[i].pixelMip);
assert(changed.length>=25);
assert(changed.every(o=>o.size===64&&o.nearest));
assert.equal(changed.filter(o=>o.type==='PlaneGeometry'&&o.at[1]>=1.7&&o.at[1]<=1.9).length,3);
assert(changed.some(o=>o.at[1]<.19));
assert(changed.some(o=>o.at[1]>1&&o.at[1]<1.34));
if(Object.keys(b.calls).length)for(const k of Object.keys(b.calls)){
  assert.notDeepEqual(fs.readFileSync(x+'-'+k+'.png'),fs.readFileSync(y+'-'+k+'.png'));
}
console.log(JSON.stringify({surfaces:changed.length,draws:b.calls,geometry:b.worldState.geometry.length,colliders:b.colliders.length,points:Object.keys(b.accessible).length,story:b.narrative.accepted,save:b.save.restored}));
