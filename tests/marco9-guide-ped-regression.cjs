'use strict';

// Compara a versão anterior e a correção sem alterar a cena.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const [referenceFile,testedFile]=process.argv.slice(2);
assert(referenceFile&&testedFile,'Informe os JSONs de fila anterior (75 s) e corrigida (85 s)');
function load(file,seconds){
  const {cases,errors,seed}=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.equal(seed,20261207);
  assert.deepEqual(errors,[]);
  assert.deepEqual(cases.map(c=>[c.map,c.weather,c.seconds]),[['sertao',0,seconds],['sertao',2,seconds]]);
  return cases;
}
const hits=c=>c.rng.markers.flatMap(m=>m.vehicles.slice(1)
  .filter(x=>x[0]==='knockPed'&&x[1]==='sertao').map(hit=>({frame:m.frame,hit})));
const [beforeDry,before]=load(referenceFile,75);
const [afterDry,after]=load(testedFile,85);
assert.deepEqual(hits(beforeDry),[]);
const failure=hits(before);
assert.equal(failure.length,1);
const [{frame,hit}]=failure;
assert.equal(frame,1898);
assert.equal(hit[6].length,1,'Identificação da origem sem ambiguidade');
const [actor]=hit[6];
assert(actor.owned&&actor.guarded&&!actor.ambient&&actor.type==='pickup'&&Number.isFinite(actor.station),
  'Contraprova precisa mostrar o contato durante a posse da guia');
assert.deepEqual(before.rng.initialProtected,after.rng.initialProtected,'Não mexeu nos circuitos originais');
assert.deepEqual(before.rng.fixtures.map(v=>[v.id,v.before,v.after]),after.rng.fixtures.map(v=>[v.id,v.before,v.after]),
  'Mesma preparação, mesmos sorteios de criação');
for(const c of [afterDry,after]){
  assert.deepEqual(hits(c),[]);
  assert(c.sameSave&&c.mapRouteUnchanged&&c.density.originalStillHere);
  assert(!c.off&&!c.staticHit&&!c.contacts&&!c.poseJump&&!c.status.pending);
  assert(c.status.acquired===c.status.returned&&c.status.returned>=2);
  assert(c.events.filter(e=>e.event==='returned').every(e=>e.sameRoute&&e.noJump));
}
const track=after.rng.markers.flatMap(m=>(m.footprint??[]).filter(v=>v.id===actor.id).map(v=>({...v,frame:m.frame})));
const capped=after.rng.capped.find(v=>v.id===actor.id);
assert(capped?.limited>0&&capped.first.frame<frame&&capped.resume?.frame>frame);
const stopped=track.find(v=>v.frame>=frame-60&&v.frame<=frame+60&&v.speed===0);
const resumed=stopped&&track.find(v=>v.frame>stopped.frame&&v.speed>2&&Math.hypot(v.x-stopped.x,v.z-stopped.z)>1);
assert(stopped&&resumed&&track.every(v=>v.nearest>=1.45),'Precisa esperar e retomar sem invadir a travessia');
console.log(JSON.stringify({actor:actor.id,station:actor.station,referenceImpact:frame,stopped,resumed,
  minDistance:Math.min(...track.map(v=>v.nearest)),returns:after.events.filter(e=>e.event==='returned').map(e=>e.t)},null,2));
