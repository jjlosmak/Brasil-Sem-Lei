'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');

const [basePath,simplePath,fullPath]=process.argv.slice(2);
assert(basePath&&simplePath&&fullPath,
  'Uso: node tests/marco9-travel-owner-regression.cjs baseline.json simples.json completa.json');
const read=p=>{
  const data=JSON.parse(fs.readFileSync(p,'utf8'));
  assert.equal(data.seed,20261207);
  assert.equal(data.ambient,false);
  assert.deepEqual(data.errors,[]);
  return data.cases;
};
const baseline=read(basePath),simple=read(simplePath),full=read(fullPath);
const original=data=>data.map(c=>{
  const {dispute,...readmission}=c.readmission;
  return {...c,readmission};
});
assert.equal(baseline.length,4);
assert.deepEqual(original(simple),baseline,'A observação não pode alterar o ensaio anterior.');
assert.deepEqual(original(full),baseline,'A prévia completa deve preservar essas transições.');
for(const [mode,data] of [['simples',simple],['completa',full]]){
  for(const c of data){
    const q=c.readmission;
    assert(c.originalRoute&&c.sameSave&&c.sameState&&c.oldCompletion.noJump&&c.oldCompletion.sameRoute);
    if(c.kind==='interior'){
      assert(c.back&&q.stopInterior.noOwner&&q.stopInterior.acquired===0&&q.finished?.noJump&&q.finished.sameRoute);
      continue;
    }
    const d=q.dispute;
    assert.equal(d.trackedFrames,2100);
    assert.equal(d.unknownEvents+d.overlappingLeases,0);
    assert.deepEqual(d.delta,{acquired:1,returned:1,withdrawn:0,released:0});
    assert.equal(d.leases.length,1);
    const [l]=d.leases;
    assert(l.actor.id!==d.selected.id&&l.actor.map===c.destination&&l.actor.registered&&l.actor.qualified);
    assert.equal(l.actor.type,'pickup');
    assert.deepEqual(l.actor.roads,['Baixada da Feira','Rua principal']);
    assert.equal(l.off+l.contacts+l.staticHit+l.foreign+l.routeChanged+l.legacy,0);
    assert(l.maxStep<.25&&l.steps===q.wrongOwner+1&&l.released.frame-l.started===q.wrongOwner);
    assert(l.released.kind==='returned'&&l.released.noJump&&l.released.sameRoute);
    assert(q.ownerAt===null&&q.finished===null&&q.sameRoute&&q.maxStep<.25&&q.off+q.contacts+q.staticHit===0,
      'A contraprova não substitui o ensaio de retomada do alvo.');
    if(c.weather===0)assert(d.samples.some(s=>s.selected.attachable&&s.holder?.id===l.actor.id));
    console.log(mode,c.weather===0?'seco':'chuva',l.actor.type,l.started,l.released.frame,l.maxStep.toFixed(4));
  }
}
