'use strict';

// Compara repetições do mesmo modo com artefatos não instrumentados e
// localiza a primeira diferença A/B sem alterar a exigência de paridade.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const previous=process.argv[2],current=process.argv[3]??path.join(__dirname,'artifacts');
assert(previous,'Informe a pasta original do ensaio sem observador');
const seed=20261207,report=[];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const [map,seconds,extra] of [['porto',60,''],['vila',105,'-bica-ativa']]){
  function read(dir,mode,trace){
    const file=path.join(dir,`marco9-natural-${seed}-${seconds}s-${map}${mode}-abertura${trace?'-rng':''}${extra}.json`);
    const a=JSON.parse(fs.readFileSync(file,'utf8'));
    assert.equal(a.seed,seed,file);
    assert.deepEqual(a.errors,[],file);
    assert.deepEqual(a.cases.map(c=>[c.map,c.seconds,c.weather]),[[map,seconds,0],[map,seconds,2]],file);
    return a.cases;
  }
  const baseline=['','-completa'].map(mode=>read(previous,mode,false));
  const repeated=['','-completa'].map(mode=>read(current,mode,true));
  for(let k=0;k<2;k++){
    const [a,b]=repeated.map(c=>c[k].rng);
    for(const q of [a,b])assert.equal(q.markers.length,seconds*60);
    const sameMode=repeated.map((list,i)=>{
      const {rng,...caseData}=list[k];
      return Object.keys(caseData).filter(key=>!equal(baseline[i][k][key],caseData[key]));
    });
    function first(key){
      const i=a.markers.findIndex((x,j)=>!equal(x[key],b.markers[j][key]));
      if(i<0)return null;
      return {frame:i+1,t:(i+1)/60,simple:a.markers[i][key],complete:b.markers[i][key]};
    }
    const firstDifferences=Object.fromEntries(
      ['pre','post','vehicles','peds','life','localPeds','localVehicles','added'].map(key=>[key,first(key)])
    );
    const start=[a.start,b.start];
    const departure=firstDifferences.post?.frame;
    const causeWindow=departure?[a,b].map(q=>q.markers.slice(Math.max(0,departure-2),departure+1)):null;
    report.push({map,weather:k?2:0,sameMode,start,firstDifferences,causeWindow});
  }
}
const unequalRepetitions=report.flatMap(row=>row.sameMode).filter(x=>x.length).length;
console.log(JSON.stringify({unequalRepetitions,report},null,2));
if(unequalRepetitions)process.exitCode=1;
