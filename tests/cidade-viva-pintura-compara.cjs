'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs');
const [a,b]=process.argv.slice(2,4).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
const tracos=process.argv.includes('--tracos');
for(const k of ['errors','colliders','stored'])assert.deepEqual(b[k],a[k],k);
assert.deepEqual(b.errors,[]);
assert.equal(b.porto.calls,a.porto.calls);
for(const key of ['x','z','calls','geometria'])assert.deepEqual(b.ladeira[key],a.ladeira[key],key);
assert.deepEqual(a.ladeira.atlas,tracos?[64,64]:[16,12]);
assert.deepEqual(b.ladeira.atlas,[64,64]);
assert.notEqual(b.ladeira.hash,a.ladeira.hash);
for(const city of ['vila','sertao']){
  const x=a.samples[city],y=b.samples[city];
  for(const k of ['x','z','faceZ','calls','vertices','groups','geomHash','anchorZ'])assert.deepEqual(y[k],x[k],city+' '+k);
  assert.ok(y.roi>10000,city);
  assert.deepEqual(y.atlas,{w:64,h:64,mag:1003,min:1005,aniso:1});
  if(tracos&&city==='sertao')assert.deepEqual(y,x,'Padaria de referência intocada');
  else{
    assert.notEqual(y.frontHash,x.frontHash,city);
    assert.notEqual(y.frontageHash,x.frontageHash,city);
  }
}
console.log('Tinta validada em Vila, São Bento e Ladeira; chamadas de desenho, estado limpo do save, colisores e geometria amostral preservados.');
