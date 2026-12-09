'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2];
const read=n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'),'utf8'));
const [base,changed,fallback]=['antes','depois','falha'].map(read);
const geometryKeys=['points','narrative','save','surfaces','worldState','accessible','walked','scenePoints','interiorBoxes','ceiling','hasWall','bound','nearby','overlap','samples','anchors','access','colliders','stored','errors'];
for(const v of [changed,fallback])for(const k of geometryKeys)assert.deepEqual(v[k],base[k],k);
assert(changed.pilot.loaded); assert(!base.pilot.loaded&&!fallback.pilot.loaded);
for(const room of ['sala','cozinha','gabriel','banheiro','lucas']){
 assert(!fs.readFileSync(path.join(dir,'antes-'+room+'.png')).equals(fs.readFileSync(path.join(dir,'depois-'+room+'.png'))),room+' precisa mudar no render');
 assert(fs.readFileSync(path.join(dir,'antes-'+room+'.png')).equals(fs.readFileSync(path.join(dir,'falha-'+room+'.png'))),room+' precisa manter fallback');
 assert(changed.calls[room]-base.calls[room]<=5,room+' excedeu o teto de cinco chamadas extras');
}
assert(Object.values(changed.accessible).every(a=>a.clear&&a.reachable));
assert(changed.save.restored&&changed.narrative.accepted);
console.log(JSON.stringify({access:Object.keys(changed.accessible).length,colliders:changed.colliders.length,calls:{base:base.calls,changed:changed.calls},geometryUnchanged:true,story:true,save:true}));
