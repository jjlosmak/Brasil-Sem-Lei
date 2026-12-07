'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const [base,after]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
const near=(a,b)=>Math.abs(a-b)<1e-8;
const [left,right,front,back]=after.bound;
const [w,d]=after.access.interior;
assert(near(right-left,w+.4)&&near(back-front,d+.4),'A casca deve conter os 14×11 u mais paredes, sem comprimir Lucas');
for(const res of [base,after]){
  assert.deepEqual(res.errors,[]);assert.deepEqual(res.overlap,[]);assert.deepEqual(res.samples,[]);
  assert(Object.values(res.anchors).every(Boolean),'Âncora obstruída (raio real do jogador)');
  assert.match(res.points[0],/Entrar: Casa da Dona Marta/);
  assert.match(res.points[3],/Entrar: Garagem da Dona Marta/);
  assert.deepEqual(res.points.slice(1,3).map(p=>p.room),['marta_house',null]);
  assert.deepEqual(res.points.slice(4,6).map(p=>p.room),['marta_house',null]);
  assert(res.points.filter(p=>typeof p==='object').every(p=>p.clear));
  assert(res.narrative.automatic&&res.narrative.accepted&&res.narrative.checkpoint.clear);
  assert(res.save.restored&&res.save.map==='vila');
  assert.deepEqual(res.save.keys,['santaesperanca_save_v1']);
}
for(const key of ['access','points','narrative','save','nearby','stored'])assert.deepEqual(after[key],base[key],key);
assert.equal(base.colliders.length,after.colliders.length);
const changed=after.colliders.flatMap((c,i)=>JSON.stringify(c)===JSON.stringify(base.colliders[i])?[]:[i]);
assert.equal(changed.length,1,'Somente o colisor da casca pode mudar');
assert.deepEqual(after.colliders[changed[0]],{minX:left,maxX:right,minZ:front+6000,maxZ:back+6000});
console.log('CV0-E2: envelope, acessos, entrada automática da missão, save sintético e colisores preservados.');
console.log('Draw calls (não FPS):',base.calls,'→',after.calls);
