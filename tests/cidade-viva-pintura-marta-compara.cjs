'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const [a,b]=process.argv.slice(2);
const base=JSON.parse(fs.readFileSync(a+'.json','utf8')),after=JSON.parse(fs.readFileSync(b+'.json','utf8'));
for(const k of ['points','narrative','save','calls','geometry','bound','nearby','overlap','samples','anchors','access','colliders','stored','errors']){
  assert.deepEqual(after[k],base[k],k);
}
assert.deepEqual(base.atlas.slice(0,2),[16,16]);
assert.deepEqual(after.atlas,[64,64,1003,1005]);
assert.deepEqual(after.errors,[]);
assert.deepEqual(after.samples,[]);
assert.ok(Object.values(after.anchors).every(Boolean));
assert.match(after.points[0],/Entrar: Casa da Dona Marta/);
assert.match(after.points[3],/Entrar: Garagem da Dona Marta/);
assert.deepEqual(after.points.slice(1,3).map(p=>p.room),['marta_house',null]);
assert.deepEqual(after.points.slice(4,6).map(p=>p.room),['marta_house',null]);
assert.ok(after.points.filter(p=>typeof p==='object').every(p=>p.clear));
assert.ok(after.narrative.automatic&&after.narrative.accepted&&after.narrative.checkpoint.clear);
assert.ok(after.save.restored&&after.save.map==='vila');
assert.deepEqual(after.save.keys,['santaesperanca_save_v1']);
for(const p of ['frente','direita','esquerda','fundos']){
  assert.notDeepEqual(fs.readFileSync(b+'-'+p+'.png'),fs.readFileSync(a+'-'+p+'.png'),p+' deve mostrar a mudança');
}
console.log('AR2: quatro vistas mudaram, porta/garagem/entrada da missão/save funcionam; geometria funcional, colisores e chamadas de desenho preservados.');
