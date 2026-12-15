'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function rollback(first,url,artifacts){
  const seed=Number(process.env.BSL_QA_SEED??20261203);
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}';
  const browser=first.context().browser(),errors=[],runs={};
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  for(const mode of ['standard','unarmed','disarmed']){
    const page=mode==='standard'?first:await browser.newPage({viewport:{width:1280,height:800}});
    page.on('pageerror',err=>errors.push(err.message));
    try{
      await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
        r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
      await page.addInitScript(({seed,save})=>{
        let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
        requestAnimationFrame=()=>0;localStorage.setItem('santaesperanca_save_v1',save);
      },{seed,save});
      await page.goto(mode==='standard'?url+'/?marco9=legado':url+'/?marco9=campanha',{waitUntil:'domcontentloaded',timeout:80000});
      await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
      await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
      if(mode==='disarmed'){
        const on=page.getByRole('button',{name:'Ativar piloto de campanha'});
        const off=page.getByRole('button',{name:'Desligar piloto de campanha'});
        await on.click();await off.click();await on.waitFor();
      }
      runs[mode]=await page.evaluate(async()=>{
        const state=()=>typeof Marco9Campaign==='undefined'?null:Marco9Campaign.report();
        const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),
          b=>b.toString(16).padStart(2,'0')).join('');
        const record=()=>JSON.stringify([curMap,T,wet,TL.t,story,money,player.pos.toArray(),
          vehicles.map(v=>[v.type,v.mode,v.driver,v.pos.toArray(),v.heading,v.steer,v.speed,v.A,v.B,v.ri,v.route,
            v.wp,v.wait,v.stuckT,v.recStage,v.atLight,v.hp,v.dead]),
          localStorage.getItem('santaesperanca_save_v1')]);
        const tests=[];
        T=0;TL.t=0;
        for(const map of ['porto','vila','sertao'])for(const weather of [0,2]){
          setMap(map);setWeather(weather,true);
          const arrival=MAPS[map].arriveFoot;
          player.pos.set(arrival.x,groundY(arrival.x,arrival.z),arrival.z);
          const slots=[record()],first=vehicles.map(v=>v.pos.clone());
          let ownerFrames=0,controlRequests=0;
          for(let f=1;f<=360;f++){
            const dt=1/60;T+=dt;updateTrafficLights(dt);updateVehicles(dt);
            const s=state();
            if(s?.owner)ownerFrames++;
            if(s?.wanted)controlRequests++;
            if(f%60===0)slots.push(record());
          }
          tests.push({map,weather,wet,total:vehicles.length,
            localMoved:vehicles.filter((v,i)=>first[i]&&regionOf(first[i].x,first[i].z)===map&&v.pos.distanceTo(first[i])>.2).length,
            ownerFrames,controlRequests,fingerprints:await Promise.all(slots.map(digest))});
        }
        const r=state();
        return {campaign:!!r,loaded:typeof LaneExpansion!=='undefined',stats:r&&[r.wanted,r.acquired,r.returned,r.withdrawn,r.released],
          tests,save:localStorage.getItem('santaesperanca_save_v1')};
      });
    }finally{await page.close();}
  }
  await fs.writeFile(path.join(artifacts,`marco9-rollback-${seed}.json`),JSON.stringify({seed,runs,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  for(const mode of Object.keys(runs)){
    const r=runs[mode];
    assert.equal(r.campaign,mode!=='standard');
    assert.equal(r.loaded,mode==='disarmed');
    assert.deepEqual(r.stats,mode==='standard'?null:[false,0,0,0,0]);
    assert.equal(r.save,save);
    assert.equal(r.tests.length,6);
    for(const s of r.tests){
      assert(s.total>20&&s.localMoved>0&&s.ownerFrames===0&&s.controlRequests===0,JSON.stringify(s));
      assert(s.weather?s.wet>.05:s.wet===0);
      assert.notEqual(s.fingerprints[0],s.fingerprints[6]);
    }
    assert.deepEqual(r.tests,runs.standard.tests);
  }
  console.log(JSON.stringify({seed,matched:12,vehicles:runs.standard.tests.map(s=>[s.map,s.weather,s.total,s.localMoved])}));
};
