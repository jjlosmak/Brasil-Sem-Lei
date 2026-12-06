'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const [baselineFile,validatedFile]=process.argv.slice(2);
assert(baselineFile&&validatedFile,'Informe os JSONs do Mercado de referência (60 s) e da prova (75 s)');
function load(file,seconds){
  const {seed,cases,errors}=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.equal(seed,20261203);
  assert.deepEqual(errors,[]);
  assert.deepEqual(cases.map(c=>[c.map,c.weather,c.seconds]),[['porto',0,seconds],['porto',2,seconds]]);
  return cases;
}
const impacts=c=>c.rng.markers.flatMap(m=>m.vehicles.slice(1)
  .filter(e=>e[0]==='knockPed'&&e[6].some(v=>v.owned)).map(e=>({frame:m.frame,e})));
const [referenceDry,reference]=load(baselineFile,60),[dry,rain]=load(validatedFile,75);
assert.deepEqual(impacts(referenceDry),[]);
const known=impacts(reference);
assert.equal(known.length,1);
const [{frame,e}]=known;
assert.equal(frame,3209);
assert.equal(e[1],'porto');
assert.equal(e[6].length,1);
const [actor]=e[6];
assert(actor.owned&&actor.local&&!actor.guarded&&actor.type==='popular'&&Number.isFinite(actor.station));
for(const [before,after] of [[referenceDry,dry],[reference,rain]]){
  assert.deepEqual(after.opening.start,before.opening.start,'Não reposicionar a frota ou mudar a rota para evitar o problema');
  assert.deepEqual(after.rng.initialProtected,before.rng.initialProtected,'A malha nativa não foi ampliada');
  assert(after.opening.originalVehicles&&after.sameSave&&!after.off&&!after.contacts&&!after.staticHit&&!after.poseJump);
  assert.deepEqual(impacts(after),[]);
  const {acquired,returned,pending,released,withdrawn}=after.status;
  const tail=after===dry&&pending&&returned===2&&acquired===3?1:0;
  assert(returned>=2&&acquired===returned+tail&&pending===Boolean(tail)&&!released&&!withdrawn,
    'A espera precisa terminar com devolução; só a terceira volta seca pode ficar fora da janela');
  assert.equal(after.events.length,returned*2+tail);
  for(let i=0;i<returned*2;i+=2){
    const [take,give]=after.events.slice(i,i+2);
    assert(take.event==='acquired'&&take.type==='popular'&&take.region==='porto'&&
      give.event==='returned'&&give.sameRoute&&give.noJump&&give.t>take.t&&(!i||take.t>after.events[i-1].t));
  }
  if(tail)assert(after.events.at(-1).event==='acquired'&&after.events.at(-1).t>after.events.at(-2).t);
}
const matched=rain.rng.guide.find(v=>v.id===actor.id);
assert(matched?.limits>0&&matched.first.frame<frame&&matched.resume?.frame>frame,'O mesmo carro deve esperar e voltar a dirigir');
const samples=rain.rng.markers.flatMap(m=>(m.guideFootprint??[]).filter(v=>v.id===actor.id).map(v=>({frame:m.frame,...v})));
const stopped=samples.find(v=>v.frame>=frame-150&&v.frame<=frame+150&&v.speed===0);
assert(stopped&&samples.every(v=>v.nearest>=1.45),'A folga precisa ser real inclusive com o carro parado');
console.log(JSON.stringify({actor:actor.id,referenceImpact:frame,station:actor.station,stopped,
  resumed:matched.resume,minDistance:Math.min(...samples.map(v=>v.nearest)),
  returns:rain.events.filter(v=>v.event==='returned').map(v=>v.t)},null,2));
