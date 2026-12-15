'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function testDual(first,url,artifacts){
  const errors=[], save='{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}';
  const keys=['oficinas','mercado'];
  const activeWeather=process.argv.includes('--marco9-chuva');
  const seedValue=Number(process.env.BSL_QA_SEED??20261203);
  const weather=Number(process.env.BSL_QA_WEATHER??2);
  assert(Number.isInteger(seedValue)&&seedValue>=0&&seedValue<=0xffffffff);
  assert([2,3].includes(weather));
  const browser=first.context().browser();
  let page=first, initialized=false;
  async function boot(query=''){
    if(initialized){await page.close();page=await browser.newPage({viewport:{width:1280,height:800}});}
    initialized=true;
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(({save,seedValue})=>{
      let seed=seedValue;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;
      localStorage.setItem('bc_gfx','1');
      localStorage.setItem('santaesperanca_save_v1',save);
    },{save,seedValue});
    await page.goto(url+query,{waitUntil:'domcontentloaded',timeout:80000});
    await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
    await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
    await page.waitForFunction(()=>started&&curMap==='porto',null,{timeout:80000,polling:100});
    await page.evaluate(()=>{
      player.pos.set(110,groundY(110,-45),-45);player.vel.set(0,0,0);
      paused=false;uiMode=null;TL.t=0;T=0;
    });
  }
  const snapshot=()=>page.evaluate(()=>{
    const old=vehicles.map(v=>[v,v.route]);
    for(let i=0;i<1200;i++){T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);}
    return {vehicles:vehicles.map(v=>[v.type,v.mode,v.pos.x,v.pos.y,v.pos.z,v.heading,v.speed,v.ri]),
      untouched:old.every(([v,r],i)=>vehicles[i]===v&&v.route===r),save:localStorage.getItem('santaesperanca_save_v1')};
  });
  await boot();
  assert.equal(await page.evaluate(()=>typeof Marco9Pilot),'undefined');
  const standard=await snapshot(), dual='?marco9=piloto&curva=duas';
  await boot(dual);
  await page.locator('#marco9PilotStack').waitFor();
  assert.equal(await page.evaluate(()=>typeof LaneDriving),'undefined');
  assert.deepEqual(await snapshot(),standard);
  assert.equal(standard.save,save);assert(standard.untouched);

  async function arm(initialWeather=0){
    await boot(dual+(activeWeather?'&pista=adaptativa':''));
    assert.equal(await page.getByRole('button',{name:'Ativar piloto',exact:true}).count(),2);
    // Ativa no mesmo turno do DOM para também validar que o carregador
    // único não duplica dependências quando há dois cliques próximos.
    await page.evaluate(({keys,initialWeather})=>{
      if(initialWeather)setWeather(initialWeather,true);
      const originals=vehicles.map(v=>[v,v.route]);
      window.dualProbe={originals,actors:{},maxActive:0,contacts:0,outside:0,denseOutside:0,
        controlledWetFrames:0,maxStep:0,maxYaw:0,trace:[]};
      for(const key of keys)document.querySelector('#marco9Pilot-'+key+' button').click();
    },{keys,initialWeather});
    await page.waitForFunction(()=>{const s=Marco9Pilot.report();return s.oficinas.mode==='armed'&&s.mercado.mode==='armed';},
      null,{timeout:80000,polling:100});
  }
  async function play(checkpoint,target=null,frames=60*65){
    return page.evaluate(({keys,checkpoint,target,activeWeather,frames})=>{
      const t=window.dualProbe;
      let selected=null;
      for(let i=0;i<frames;i++){
        const old=Object.fromEntries(keys.map(key=>{
          const v=t.actors[key];return [key,v&&[v.pos.x,v.pos.z,v.heading]];
        }));
        T+=1/60;updateTrafficLights(1/60);if(player.car)updatePlayer(1/60);updateVehicles(1/60);
        const s=Marco9Pilot.report();
        t.maxActive=Math.max(t.maxActive,s.active);
        if(s.active!==keys.filter(key=>s[key].owner).length)throw Error('Controle duplicado ou não liberado');
        for(const key of keys){
          const r=s[key];
          if(r.owner&&!t.actors[key]){
            const v=vehicles.find(v=>v.ruaLocal&&v.type==='popular'&&Math.abs(v.pos.x-r.owner.x)<1e-6&&Math.abs(v.pos.z-r.owner.z)<1e-6);
            if(!v)throw Error('Carro piloto não encontrado: '+key);
            t.actors[key]=v;
            t.trace.push({key,route:v.route.length,time:T,wet});
          }
          const v=t.actors[key],last=old[key];
          if(v&&last&&(r.owner||r.returned===1&&t.previous?.[key]?.owner)){
            t.maxStep=Math.max(t.maxStep,Math.hypot(v.pos.x-last[0],v.pos.z-last[1]));
            t.maxYaw=Math.max(t.maxYaw,Math.abs(wrapAng(v.heading-last[2])));
            if(vehicles.some(o=>o!==v&&trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.03))t.contacts++;
            if(trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))t.outside++;
            if(activeWeather){
              if(wet>.05)t.controlledWetFrames++;
              const a=vLen(v)/2,b=vHalfW(v),fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
              let outside=false;
              for(let i=0;i<=12&&!outside;i++)for(let j=0;j<=6;j++){
                const l=-a+i*a/6,s=-b+j*b/3;
                if(!trafficRoad(v.pos.x+fx*l-fz*s,v.pos.z+fz*l+fx*s)){outside=true;break;}
              }
              if(outside)t.denseOutside++;
            }
          }
          if(checkpoint==='drain'&&key===target&&s.active===2&&r.owner?.station>r.owner?.entry)selected??=key;
        }
        if(t.actors.oficinas&&t.actors.oficinas===t.actors.mercado)throw Error('Mesmo carro nas duas curvas');
        t.previous=s;
        if(selected||keys.every(key=>s[key].returned))break;
      }
      return {state:Marco9Pilot.report(),selected,maxActive:t.maxActive,trace:t.trace,
        contacts:t.contacts,outside:t.outside,denseOutside:t.denseOutside,
        controlledWetFrames:t.controlledWetFrames,maxStep:t.maxStep,maxYaw:t.maxYaw,
        sameRoutes:t.originals.every(([v,route],i)=>vehicles[i]===v&&v.route===route),
        save:localStorage.getItem('santaesperanca_save_v1')};
    },{keys,checkpoint,target,activeWeather,frames});
  }
  function safe(r){
    assert.equal(r.maxActive,2,JSON.stringify(r));
    assert.equal(r.contacts+r.outside,0,JSON.stringify(r));
    assert.equal(r.denseOutside,0,JSON.stringify(r));
    assert(r.maxStep<.18&&r.maxYaw<.04,JSON.stringify(r));
    assert(r.sameRoutes);
    assert.equal(r.save,save);
    assert.equal(r.trace.find(x=>x.key==='oficinas')?.route,74);
    assert.equal(r.trace.find(x=>x.key==='mercado')?.route,66);
  }
  if(activeWeather){
    const full=async()=>{const c=await play('return'); safe(c);
      for(const k of keys){
        assert.equal(c.state[k].returned,1,JSON.stringify(c));
        assert.equal(c.state[k].withdrawn+c.state[k].timeouts,0,JSON.stringify(c));
      }
      assert(c.controlledWetFrames>60,JSON.stringify(c));
      assert.equal(c.state.active,0);
      return c;
    };
    await arm(weather);
    const wetStart=await full();
    assert(wetStart.trace.every(x=>x.wet>.05));
    await arm();
    const preRain=await play('drain','oficinas');
    assert.equal(preRain.selected,'oficinas');
    assert.equal(preRain.controlledWetFrames,0);
    await page.evaluate(weather=>setWeather(weather,true),weather);
    const transition=await full();
    assert(transition.trace.every(x=>x.wet===0));
    let blocked=null;
    if(process.argv.includes('--marco9-bloqueio')){
      await arm(weather);
      const marker=await page.evaluate(()=>{
        // A posição abaixo é da fixture de Oficinas, não uma regra do piloto.
        const v=spawnVehicle({x:81.75,z:-49,heading:Math.PI,type:'popular',mode:'parked',fixed:true});
        window.driverProbe=v;enterCar(v);
        return {x:v.pos.x,z:v.pos.z};
      });
      const waiting=await play('hold',null,600);
      assert(waiting.state.oficinas.exitWaits>60,JSON.stringify(waiting));
      assert(!waiting.state.oficinas.returned&&waiting.state.oficinas.owner.station<waiting.state.oficinas.owner.entry,JSON.stringify(waiting));
      assert.equal(waiting.contacts+waiting.outside+waiting.denseOutside,0);
      const controls=()=>page.evaluate(({x,z})=>{
        const v=window.driverProbe;
        return {preserved:v===player.car&&v.mode==='player'&&!v.autopilot,dist:Math.hypot(v.pos.x-x,v.pos.z-z),save:localStorage.getItem('santaesperanca_save_v1')};
      },marker);
      assert((await controls()).dist<.01);
      await page.keyboard.down('w');
      try{await play('drive',null,94);}finally{await page.keyboard.up('w');}
      await page.keyboard.down('s');
      try{await play('brake',null,40);}finally{await page.keyboard.up('s');}
      const moved=await controls();
      assert(moved.preserved&&moved.dist>11&&moved.save===save,JSON.stringify(moved));
      blocked={waiting,moved,resumed:await full()};
    }
    assert.deepEqual(errors,[]);
    const result={seedValue,weather,wetStart,transition,blocked,errors};
    console.log('Piloto ativo no molhado',JSON.stringify(result));
    await fs.writeFile(path.join(artifacts,`marco9-chuva-${seedValue}-${weather}.json`),JSON.stringify(result,null,2)+'\n');
    return;
  }
  await arm();
  const complete=await play('return');
  console.log('Duas curvas completas',JSON.stringify(complete));
  safe(complete);
  assert.equal(complete.state.oficinas.returned,1);
  assert.equal(complete.state.mercado.returned,1);
  assert.equal(complete.state.active,0);
  const shutdowns={};
  for(const target of keys){
    await arm();
    const within=await play('drain',target);
    console.log('Desligamento seletivo: antes',JSON.stringify(within));
    assert(within.selected===target&&within.state.active===2,JSON.stringify(within));
    const other=keys.find(key=>key!==within.selected);
    await page.locator('#marco9Pilot-'+within.selected+' button').click();
    const toggled=await page.evaluate(()=>Marco9Pilot.report());
    assert.equal(toggled[within.selected].mode,'draining');
    assert.equal(toggled[other].wanted,true);
    assert.equal(toggled.active,2);
    const drained=await play('return');
    console.log('Desligamento seletivo: depois',JSON.stringify(drained));
    safe(drained);
    assert.equal(drained.state[within.selected].mode,'off');
    assert.equal(drained.state[within.selected].returned,1);
    assert.equal(drained.state[other].wanted,true);
    assert.equal(drained.state[other].returned,1);
    assert.equal(drained.state.active,0);
    shutdowns[target]={within,toggled,drained};
  }

  // Uma semente/condição idêntica com o piloto indisponível deve manter
  // o tráfego legado ao tentar ligar as duas curvas em pista molhada.
  const setWet=()=>page.evaluate(()=>{setWeather(2,true);if(wet<=.05)throw Error('Pista não molhou');});
  await boot();
  await setWet();
  const wetLegacy=await snapshot();
  await boot(dual);
  await page.locator('#marco9PilotStack').waitFor();
  await setWet();
  for(const key of keys){
    await page.locator('#marco9Pilot-'+key+' button').click();
    assert.match(await page.locator('#marco9Pilot-'+key+' [role=status]').textContent(),/só foi validado em pista seca/);
  }
  const wetFallback=await page.evaluate(()=>Marco9Pilot.report());
  assert.equal(wetFallback.active,0);
  for(const key of keys){
    assert.equal(wetFallback[key].wanted,false);
    assert.equal(wetFallback[key].acquired,0);
  }
  assert.deepEqual(await snapshot(),wetLegacy);
  assert.equal(wetLegacy.save,save);
  assert.deepEqual(errors,[]);
  await fs.writeFile(path.join(artifacts,'marco9-duas-curvas.json'),JSON.stringify({complete,shutdowns,wetFallback,errors},null,2)+'\n');
};
