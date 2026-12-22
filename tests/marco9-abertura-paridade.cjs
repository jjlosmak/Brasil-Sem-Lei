'use strict';

// Compara artefatos produzidos separadamente na mesma versão; não
// substitui o gate de campanha padrão nem mede FPS renderizado.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const directory=process.argv[2]??path.join(__dirname,'artifacts');
const results=[];
for(const seed of [20261203,20261207]){
  for(const [map,seconds,extra,expected] of [
    ['porto',60,'',['popular']],
    ['vila',105,'-bica-ativa',['pickup','popular']]
  ]){
    const read=mode=>{
      const file=path.join(directory,`marco9-natural-${seed}-${seconds}s-${map}${mode}-abertura${extra}.json`);
      const {seed:actual,cases,errors}=JSON.parse(fs.readFileSync(file,'utf8'));
      assert.equal(actual,seed,file);
      assert.deepEqual(errors,[],file);
      assert.deepEqual(cases.map(c=>[c.map,c.seconds,c.weather]),[[map,seconds,0],[map,seconds,2]],file);
      return cases;
    };
    const simple=read(''),full=read('-completa');
    for(let i=0;i<full.length;i++){
      const {opening:a,...simpleResult}=simple[i],{opening:b,...c}=full[i];
      const label=`${seed}/${map}/${c.weather}`;
      assert(!a.enabled&&b.enabled&&a.originalVehicles&&b.originalVehicles,label);
      assert.deepEqual(a.ambient,[],label);
      assert.deepEqual(b.ambient,[['pickup','sertao'],['fusca','sertao']],label);
      const equals=(left,right)=>JSON.stringify(left)===JSON.stringify(right);
      assert.equal(a.frames.length,Math.ceil(seconds/5),label);
      assert.equal(b.frames.length,a.frames.length,label);
      const firstDifference=Object.fromEntries(Object.keys(a.start).map(key=>{
        const frame=a.frames.findIndex((snap,j)=>!equals(snap[key],b.frames[j][key]));
        return [key,frame<0?null:Math.min(seconds,(frame+1)*5)];
      }));
      const differentMetrics=Object.keys(c).filter(key=>!equals(simpleResult[key],c[key]));
      const sameOpening=equals(a.start,b.start);
      const equalTrajectory=sameOpening&&differentMetrics.length===0&&
        Object.values(firstDifference).every(at=>at===null);
      function routeResult(r){
        const {status:s}=r;
        assert(r.sameSave&&s.wanted&&s.returned>0&&s.acquired===s.returned&&!s.pending&&!s.released&&!s.withdrawn,label);
        assert([r.off,r.contacts,r.staticHit,r.poseJump].every(n=>n===0),label);
        const acquired=r.events.filter(e=>e.event==='acquired'),returned=r.events.filter(e=>e.event==='returned');
        assert(acquired.length===s.acquired&&returned.length===s.returned&&
          acquired.every(e=>e.region===map)&&expected.every(type=>acquired.some(e=>e.type===type))&&
          returned.every(e=>e.noJump&&e.sameRoute),label);
        if(map==='vila'){
          const [actor]=r.bica.actors;
          assert(actor.sameRoute&&actor.control.leases.length>0&&actor.control.leases.every(l=>l.postFrames===150),label);
        }
        return {returns:s.returned,profiles:acquired.map(e=>e.type),at:returned.map(e=>Number(e.t.toFixed(2))),
          finalVehicles:r.globalFinalCount,bica:r.bica?.actors[0].control.leases.length??null};
      }
      results.push({seed,map,weather:c.weather,sameOpening,equalTrajectory,firstDifference,differentMetrics,
        samples:b.frames.length,vehicles:b.start.roles.length,locals:b.start.locals.length,walkers:b.start.peds.length,
        simple:routeResult(simpleResult),full:routeResult(c)});
    }
  }
}
const divergences=results.filter(r=>!r.equalTrajectory).length;
console.log(JSON.stringify({passages:results.length,parity:results.length-divergences,divergences,results},null,2));
if(divergences)process.exitCode=1;
