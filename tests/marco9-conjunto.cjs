'use strict';

// Executar as sondas do relatório no MESMO checkout, em diretório de
// artefatos limpo. Este gate não executa o jogo nem aprova a liberação.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dir=process.argv[2]??path.join(__dirname,'artifacts');
const seeds=[20261203,20261207],climates=[0,2];
const read=(file,seed)=>{
  const data=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
  assert.equal(data.seed,seed,file);
  assert.deepEqual(data.errors,[],file);
  return data;
};

function checkCase(c,seed,mode,expected){
  const {status,events}=c,failures=[],returns=[];
  const need=(condition,description)=>{if(!condition)failures.push(description);};
  // A sonda lê os contadores ao fim do quadro e imprime a nova
  // posse antes da devolução anterior, se ambas ocorreram no mesmo step.
  // Só invertemos esse par, no mesmo instante; posses sobrepostas em
  // quadros diferentes continuam sendo erro.
  const ordered=events.slice();
  for(let i=0;i+1<ordered.length;i++){
    const a=ordered[i],b=ordered[i+1];
    if(a.event==='acquired'&&b.event==='returned'&&a.t===b.t){
      [ordered[i],ordered[i+1]]=[b,a];
      i++;
    }
  }
  let pending=null,acquisitions=0;
  for(const event of ordered){
    if(event.event==='acquired'){
      need(!pending,'duas posses simultâneas');
      need(event.region===c.map,'posse fora da cidade');
      pending=event;acquisitions++;
    }else{
      const returned=event.event==='returned';
      need(pending&&event.t>pending.t,'devolução sem posse anterior');
      need(returned&&event.noJump===true&&event.sameRoute===true,
        'fim antecipado, salto ou mudança de itinerário');
      if(pending&&returned&&event.noJump===true&&event.sameRoute===true)
        returns.push({profile:pending.type,at:event.t});
      pending=null;
    }
  }
  const missing=expected.filter(type=>!returns.some(r=>r.profile===type));
  need(status.wanted&&c.ownerFrames>=returns.length&&Boolean(c.ownerFrames)===Boolean(acquisitions),'piloto não demonstrado');
  need(status.acquired===acquisitions&&status.returned===returns.length&&
    status.acquired===status.returned+Number(status.pending)&&
    status.pending===Boolean(pending)&&status.released===0&&status.withdrawn===0,
    'contagem de posse/devolução inconsistente');
  need(c.sameSave===true,'save alterado');
  need(c.localMoved>0&&c.globalFinalCount>=c.globalInitialCount,'população não circulou ou diminuiu');
  need(c.weather?c.wet>.05:c.wet===0,'clima não aplicado');
  need([c.off,c.contacts,c.staticHit,c.poseJump].every(n=>n===0),
    'invasão, contato, colisão estática ou salto amostrado');
  if(c.map==='vila'){
    const [a]=c.bica?.actors??[];
    need(c.bica?.allOriginalVehiclesPresent&&a?.sameRoute&&a?.control?.leases.length>0&&
      a.control.leases.every(l=>l.postFrames===150&&l.curveFrames>0)&&
      [a.control.off,a.control.contacts,a.control.staticHit].every(n=>n===0),
      'Bica sem aferição do estoque e do pós-devolução');
  }
  if(mode==='ambiente'){
    const neighbors=c.neighbors.filter(a=>a.proof==='sertao-acude-acesso-v1');
    need(c.mapRouteUnchanged&&neighbors.some(a=>a.type==='popular')&&
      c.circuits.some(a=>a.type==='fusca'&&a.proof==='sertao-acude-acesso-v1')&&
      [...neighbors,...c.circuits].every(a=>a.wraps>=1&&[a.off,a.contacts,a.staticHit].every(n=>n===0)),
      'rotas ambiente sem cobertura segura observada');
  }
  return {seed,map:c.map,weather:c.weather,mode,passed:failures.length===0&&!missing.length,
    returns,missing,unfinished:pending?.type??null,ownerFrames:c.ownerFrames,
    faults:{off:c.off,contacts:c.contacts,staticHit:c.staticHit,poseJump:c.poseJump},
    population:[c.globalInitialCount,c.globalFinalCount],admissionChecks:c.count,failures};
}

const results=[],rollbacks=[];
for(const seed of seeds){
  for(const [suffix,maps,mode] of [
    ['60s-porto-sertao',['porto','sertao'],'piloto'],
    ['105s-vila-bica-ativa',['vila'],'piloto'],
    ['60s-sertao-ciclo-vizinhos-nativo',['sertao'],'ambiente'],
  ]){
    const file='marco9-natural-'+seed+'-'+suffix+'.json';
    const {cases}=read(file,seed);
    assert.deepEqual(cases.map(c=>[c.map,c.weather]),maps.flatMap(m=>climates.map(w=>[m,w])),file);
    for(const c of cases){
      const expected={porto:['popular'],vila:['pickup','popular'],sertao:['pickup']}[c.map];
      results.push(checkCase(c,seed,mode,expected));
    }
  }

  const {runs}=read('marco9-rollback-'+seed+'.json',seed);
  assert.deepEqual(Object.keys(runs),['standard','unarmed','disarmed']);
  const labels=['porto','vila','sertao'].flatMap(m=>climates.map(w=>[m,w]));
  for(const [mode,r] of Object.entries(runs)){
    assert.equal(r.campaign,mode!=='standard');
    assert.equal(r.loaded,mode==='disarmed');
    assert.deepEqual(r.stats,mode==='standard'?null:[false,0,0,0,0]);
    assert.equal(r.save,runs.standard.save);
    assert.deepEqual(r.tests.map(x=>[x.map,x.weather]),labels);
    assert(r.tests.every(x=>x.localMoved>0&&x.ownerFrames===0&&x.controlRequests===0&&
      x.fingerprints.length===7&&x.fingerprints[0]!==x.fingerprints[6]));
    assert.deepEqual(r.tests,runs.standard.tests);
  }
  rollbacks.push({seed,comparisons:2*labels.length});
}
const unqualified=results.filter(r=>!r.passed).length;
console.log(JSON.stringify({results,rollbacks,unqualified},null,2));
if(unqualified)process.exitCode=1;
