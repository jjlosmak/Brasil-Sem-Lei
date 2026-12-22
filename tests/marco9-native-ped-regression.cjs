'use strict';
// Teste pareado do contato observado quando Lucas está em Vila.
// Recebe JSON de auditoria sem a extensão e JSON do ensaio estrito.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const [referenceFile,testedFile]=process.argv.slice(2);
assert(referenceFile&&testedFile,'Informe os dois JSONs do ensaio de Vila');
const read=file=>{
  const {seed,cases,errors}=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.equal(seed,20261207);
  assert.deepEqual(errors,[]);
  assert.deepEqual(cases.map(c=>[c.map,c.weather,c.seconds]),[['vila',0,105],['vila',2,105]]);
  return cases;
};
const events=c=>c.rng.markers.flatMap(m=>m.vehicles.slice(1)
  .filter(x=>x[0]==='knockPed'&&x[1]==='sertao').map(hit=>({frame:m.frame,hit})));
const reference=read(referenceFile)[1],cases=read(testedFile),wet=cases[1],before=events(reference);
assert.equal(before.length,1);
const [{frame,hit}]=before;
assert.equal(hit[6].length,1,'Atribuição sem ambiguidade');
const [culprit]=hit[6];
assert.equal(frame,4200,'Reproduzir a falha anterior antes de comparar');
assert(culprit.local&&!culprit.guarded&&!culprit.ambient&&culprit.type==='pickup'&&culprit.legs.length>=3);
const matched=wet.rng.initialProtected.find(a=>a.id===culprit.id);
assert(matched?.guarded&&!matched.ambient);
assert.deepEqual(matched.legs,culprit.legs,'O circuito nativo não pode ser substituído');
for(const c of cases){
  assert.deepEqual(events(c),[]);
  assert(c.sameSave&&c.bica.allOriginalVehiclesPresent&&c.status.returned===c.status.acquired);
}
const samples=wet.rng.markers.flatMap(m=>(m.footprint??[]).filter(v=>v.id===culprit.id).map(v=>({...v,frame:m.frame})));
const stopped=samples.find(s=>s.frame>=frame-90&&s.frame<=frame&&s.speed===0);
const resumed=stopped&&samples.find(s=>s.frame>frame&&s.speed>2&&Math.hypot(s.x-stopped.x,s.z-stopped.z)>1);
assert(stopped&&resumed&&samples.every(s=>s.nearest>=1.45),'Precisa ceder e retomar sem invadir a travessia');
console.log(JSON.stringify({witness:culprit,referenceImpact:frame,stopped,resumed,
  minDist:Math.min(...samples.map(s=>s.nearest))},null,2));
