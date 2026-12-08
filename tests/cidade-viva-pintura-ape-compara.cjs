'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const [x,y]=process.argv.slice(2),[a,b]=[x,y].map(p=>JSON.parse(fs.readFileSync(p+'.json','utf8')));
for(const k of ['errors','lot','neighbors','up','lowShape','upShape','colliders','access','calls','population','prompt','exit','snapshots','save'])
  assert.deepEqual(b[k],a[k],k);
assert.deepEqual(b.errors,[]);
assert.match(b.prompt,/Entrar em casa/);
assert.equal(b.snapshots[0].room,'house');
assert.equal(b.snapshots[1].room,null);
assert.deepEqual(b.snapshots[2],b.snapshots[1]);
assert.deepEqual(b.save.keys,['santaesperanca_save_v1']);
assert.equal(b.save.map,'porto');
for(const i of [0,1,4,5]){
  assert.deepEqual(a.low[i].slice(1,3),[16,16]);
  assert.deepEqual(b.low[i].slice(1),[64,64,1003,1005]);
}
for(const i of [2,3])assert.deepEqual(b.low[i],a.low[i]);
for(const k of ['frente','lado','fundos'])assert.notDeepEqual(fs.readFileSync(x+'-'+k+'.png'),fs.readFileSync(y+'-'+k+'.png'));
console.log('AR3: três vistas do térreo, andar superior e vizinhos intactos, geometria/UV/colisores/conteúdo do save e chamadas iguais, entrada/saída aprovadas.');
