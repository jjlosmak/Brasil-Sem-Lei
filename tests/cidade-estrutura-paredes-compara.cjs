'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs');
const load=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const [base,fix]=process.argv.slice(2).map(load);
assert.deepEqual(base.errors,[]);
assert.deepEqual(fix.errors,[]);
assert.deepEqual(fix.colliders,base.colliders);
assert.deepEqual(fix.porto,base.porto);
assert.deepEqual(fix.stored,base.stored);
for(const [city,z] of [['sertao',-6000],['vila',6000]]){
 const a=base.samples[city], b=fix.samples[city];
 for(const k of ['x','z','faceZ','calls','vertices','groups','geomHash'])assert.deepEqual(b[k],a[k],city+': '+k);
 assert.equal(a.roi,0,city+' baseline: a amostra não aparece');
 assert.ok(b.roi>10000,city+' candidato: a parede aparece');
 assert.equal(b.anchorZ,z);
}
console.log('São Bento e Vila renderizados; posição, colisores e controle de Porto intactos no recorte.');
