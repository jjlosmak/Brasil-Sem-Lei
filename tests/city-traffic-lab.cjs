'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function testCityTrafficLab(page, url, artifacts) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('404')) console.error(m.text()); });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', route =>
    route.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript' }));
  await page.addInitScript(() => {
    let seed = 20261201;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    if (!localStorage.getItem('santaesperanca_save_v1')) localStorage.setItem('santaesperanca_save_v1','{"story":17,"money":1234}');
    localStorage.setItem('bc_gfx', '1');
    if (!new URLSearchParams(location.search).has('cenario')) requestAnimationFrame = () => 0;
  });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 80000 });
  const button = page.getByRole('button', { name: 'LABORATÓRIO DE TRÂNSITO', exact: true });
  assert(await page.getByRole('button', { name: 'LABORATÓRIO DE TESTES', exact: true }).isVisible());
  assert(await page.evaluate(() => typeof LaneRoadPilot === 'undefined'));
  await button.click({timeout:80000});
  const panel = page.getByRole('region', { name: 'Laboratório de trânsito' });
  await panel.waitFor({timeout:80000});
  await page.waitForFunction(() => started && curMap==='porto' && player.car && typeof LaneRoadPilot!=='undefined',
    null,{timeout:80000});
  // The overview is a different Three.js camera, but must fit every mesh
  // of each vehicle with one rigid matrix, including multi-material wheels.
  const aerial=await page.evaluate(()=>new Promise(resolve=>{
    for(let i=0;i<120;i++) CityTrafficLab.advance(1/60);
    const original=renderer.render;
    renderer.render=function(scene,cam){
      renderer.render=original;
      const groups=vehicles.filter(v=>v.mesh.visible).map(v=>{
        const matrices=new Set(); let count=0, missing=0;
        v.mesh.traverseVisible(m=>{
          if(!m.isMesh)return; count++;
          const state=estadoRígido.get(m);
          if(state?.matrix && [].concat(m.material).every(mat=>mat.defines?.PORTO_RIGIDO))matrices.add(state.matrix);
          else missing++;
        });
        return {type:v.type,count,missing,transforms:matrices.size};
      });
      original.call(this,scene,cam);
      resolve({aerial:cam!==cameraTraçada,groups});
    };
  }));
  assert(aerial.aerial && aerial.groups.some(g=>g.type==='bus'),JSON.stringify(aerial));
  assert(aerial.groups.every(g=>g.count>10 && g.missing===0 && g.transforms===1),JSON.stringify(aerial));
  console.log('rigid overview vehicles',aerial);
  const clearance=await page.evaluate(()=>{
    const reds=[];
    const lots=[...buildRects,...shopRects.filter(r=>!['rodoviaria','mansion'].includes(r[5]))];
    for(const [x,z,w,d] of lots){
      const cx=x+w/2,cz=z+d/2,center=portoTraçado(cx,cz),n=portoTraçado(cx,cz+.1);
      const h=Math.atan2(n.x-center.x,n.z-center.z),c=Math.cos(h),s=Math.sin(h);
      const nx=Math.ceil(w/.35),nz=Math.ceil(d/.35);
      for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
        const u=w*(i/nx-.5),v=d*(j/nz-.5);
        const p=portoOrigem(center.x+c*u+s*v,center.z+c*v-s*u);
        if(trafficRoad(p.x,p.z)){reds.push({x,z,p});break;}
      }
    }
    return {lots:lots.length,reds};
  });
  assert(clearance.lots>70 && clearance.reds.length===0,JSON.stringify(clearance));
  console.log('clear projected storefront volumes',clearance.lots);

  // The city lab draws the same warped Porto map as the campaign. The green
  // car should keep its *visible* heading rather than follow the warp.
  const manual = await page.evaluate(() => {
    const previous=player.car, previousWet=wet;
    const car=spawnVehicle({x:28,z:16,heading:0,type:'popular',mode:'player',fixed:true});
    try {
      player.car=car; wet=.55; car.speed=14;
      const start=portoTraçado(car.pos.x,car.pos.z);
      const visualYaw=()=>direçãoTraçada(curMap,car.pos.x,car.pos.z,car.heading);
      const yaw=visualYaw();
      let maxSide=0;
      for(let i=0;i<180;i++){
        driveCar(car,1,0,false,1/60);
        const point=portoTraçado(car.pos.x,car.pos.z);
        maxSide=Math.max(maxSide,Math.abs((point.x-start.x)*Math.cos(yaw)-(point.z-start.z)*Math.sin(yaw)));
      }
      const neutralYaw=Math.abs(wrapAng(visualYaw()-yaw));
      for(let i=0;i<12;i++)driveCar(car,1,1,false,1/60);
      const steeredYaw=Math.abs(wrapAng(visualYaw()-yaw)), released=visualYaw();
      for(let i=0;i<30;i++)driveCar(car,1,0,false,1/60);
      return {maxSide, neutralYaw, steeredYaw, releasedYaw:Math.abs(wrapAng(visualYaw()-released)), turnRate:car.turnRate};
    } finally {player.car=previous; wet=previousWet; removeVehicle(car);}
  });
  console.log('manual driving, displayed coordinates',manual);
  assert(manual.maxSide<1e-7 && manual.neutralYaw<1e-7 && manual.steeredYaw>.02 &&
    manual.releasedYaw<1e-7 && manual.turnRate===0,JSON.stringify(manual));
  const bodyDetails=await page.evaluate(()=>{
    const car=player.car, {bg,det,wheels}=car.parts;
    const relative=new THREE.Matrix4(), initial=new THREE.Matrix4();
    car.mesh.updateMatrixWorld(true);
    initial.copy(bg.matrixWorld).invert().multiply(det.matrixWorld);
    const ox=bg.rotation.x, oz=bg.rotation.z;
    bg.rotation.x+=.08; bg.rotation.z-=.05; car.mesh.updateMatrixWorld(true);
    relative.copy(bg.matrixWorld).invert().multiply(det.matrixWorld);
    bg.rotation.x=ox; bg.rotation.z=oz; car.mesh.updateMatrixWorld(true);
    const delta=Math.max(...relative.elements.map((n,i)=>Math.abs(n-initial.elements[i])));
    return {delta,wheels:wheels.every(w=>w.pv.parent===car.mesh)};
  });
  assert(bodyDetails.delta<1e-9 && bodyDetails.wheels,JSON.stringify(bodyDetails));
  const before = await page.evaluate(() => ({ x:player.car.pos.x,z:player.car.pos.z, T }));
  await page.getByRole('button',{name:'Câmera do jogador'}).click();
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(p => Math.hypot(player.car.pos.x-p.x,player.car.pos.z-p.z)>1,
      before,{timeout:65000});
  } finally { await page.keyboard.up('w'); }
  const state = await page.evaluate(() => ({
    map:curMap, mode:player.car.mode, active:typeof LaneTrailer==='object', oldPanel:$('labPanel').hidden, readSave:readSave(),
  }));
  assert.deepEqual(state,{map:'porto',mode:'player',active:true,oldPanel:true,readSave:null});
  await page.getByRole('button',{name:'Câmera do cruzamento'}).click();
  await page.screenshot({path:path.join(artifacts,'city-traffic-lab.png'),timeout:60000});

  // The browser page still runs the gameplay loop. Advance the same physics
  // in batches to reduce dependence on the machine's rendering frame rate.
  const metrics=()=>page.locator('#cityTrafficMetrics').textContent();
  const advance=frames=>page.evaluate(frames=>{
    for(let i=0;i<frames;i++) CityTrafficLab.advance(1/60);
    CityTrafficLab.updateMetrics();
  },frames);
  const read=text=>Object.fromEntries([...text.matchAll(/(Em rota|Fila de entrada|Concluídos|Rotas recusadas|Contatos|Saídas da via|Suspeitas de travamento|Ocorrências no teste|Relocalizações|Desvios): (\d+)/g)].map(m=>[m[1],Number(m[2])]));
  const capture={};
  const select=page.getByLabel('Cenário');
  const reset=page.getByRole('button',{name:'Reiniciar',exact:true});
  // Regressão da entrada que o jogador já usava: Laboratório de trânsito
  // abre em Fluxo misto, não no atalho separado Simulador de Cidade.
  const physicsPicker=page.getByLabel('Física do carro verde');
  assert(await physicsPicker.isVisible());
  assert.equal(await physicsPicker.inputValue(),'current');
  await advance(100);
  await page.evaluate(()=>{window.trafficBeforePhysics=vehicles.find(v=>v!==player.car && v.mode==='route');});
  const beforePhysics=await page.evaluate(()=>CityTrafficLab.visualReport().clock);
  await physicsPicker.selectOption('experimental');
  const normalLabPhysics=await page.evaluate(()=>{
    const v=player.car;
    const x=v.pos.x,z=v.pos.z;
    for(let i=0;i<65;i++)driveCar(v,1,0,false,1/60);
    return { experimental:!!v.physicsV2, distance:Math.hypot(x-v.pos.x,z-v.pos.z),
      sameTraffic:!!window.trafficBeforePhysics && vehicles.includes(window.trafficBeforePhysics),
      clock:CityTrafficLab.visualReport().clock };
  });
  assert(normalLabPhysics.experimental && normalLabPhysics.distance>1 && normalLabPhysics.sameTraffic &&
    normalLabPhysics.clock>=beforePhysics,JSON.stringify(normalLabPhysics));
  await physicsPicker.selectOption('current');
  assert(await page.evaluate(()=>!cityVehiclePhysicsEnabled() && !player.car.physicsV2));
  let timeline = new Set();
  await reset.click();
  for(let i=0;i<12;i++){
    await advance(650);
    const value=await metrics();
    for(const label of ['Ônibus','Caminhão','Moto','Carreta','Ambulância']) if(value.includes(label)) timeline.add(label);
  }
  capture.mixed=read(await metrics());
  console.log('mixed',capture.mixed);
  assert.equal(timeline.size,5,JSON.stringify([...timeline]));
  await select.selectOption('blocked');
  await page.getByRole('button',{name:'Liberar saída'}).waitFor();
  await advance(1200);
  capture.blocked=read(await metrics());
  assert.equal(capture.blocked.Concluídos,0,JSON.stringify(capture.blocked));
  await page.getByRole('button',{name:'Liberar saída'}).click();
  await advance(6100);
  capture.released=read(await metrics());
  console.log('released',capture.released);
  await select.selectOption('emergency');
  const emergency=page.getByText('Atendimento ativo',{exact:true}).locator('input');
  assert(await emergency.isVisible());
  await emergency.uncheck();
  await advance(120);
  assert(await page.evaluate(()=> vehicles.some(v=>v.type==='ambulance'&&v.emergencyResponse===false)));
  await emergency.check();
  assert(await page.evaluate(()=> vehicles.some(v=>v.type==='ambulance'&&v.emergencyResponse===true)));
  const pause=page.getByRole('button',{name:'Pausar tráfego'});
  await pause.click();
  const paused=await metrics(); await advance(300); assert.equal(await metrics(),paused);
  await page.getByRole('button',{name:'Retomar tráfego'}).click();
  await advance(6200);
  capture.emergency=read(await metrics());
  console.log(JSON.stringify(capture,null,2));
  await fs.writeFile(path.join(artifacts,'city-traffic-lab.json'),JSON.stringify(capture,null,2)+'\n');
  assert.equal(capture.mixed.Concluídos,6,JSON.stringify(capture.mixed));
  assert.equal(capture.released.Concluídos,3,JSON.stringify(capture.released));
  assert.equal(capture.emergency.Concluídos,3,JSON.stringify(capture.emergency));
  for (const c of [capture.mixed,capture.released,capture.emergency]) {
    assert.equal(c['Rotas recusadas']+c['Saídas da via']+c.Contatos+c['Ocorrências no teste'],0,JSON.stringify(c));
  }
  await select.selectOption('mixed');
  await advance(2);
  const afterFreeze = await page.evaluate(() => {
    const bus = vehicles.find(v=>v.type==='bus');
    if (!bus) throw new Error('Ônibus não inicializado');
    const original = driveCar;
    driveCar = (v, ...args) => {
      if (v === bus) { v.speed=0; return; }
      return original(v,...args);
    };
    try { for(let i=0;i<545;i++) CityTrafficLab.advance(1/60); }
    finally { driveCar=original; }
    CityTrafficLab.updateMetrics();
    return $('cityTrafficMetrics').textContent;
  });
  assert.equal(read(afterFreeze)['Suspeitas de travamento'],1,afterFreeze);
  assert.equal(read(afterFreeze).Relocalizações,1,afterFreeze);
  await advance(3500);
  assert.equal(read(await metrics())['Suspeitas de travamento'],0);
  await select.selectOption('recovery');
  await page.getByRole('button',{name:'Liberar saída'}).waitFor();
  await advance(7800);
  const recovered = read(await metrics());
  console.log('recovery',recovered);
  assert.equal(recovered.Concluídos,2,JSON.stringify(recovered));
  assert.equal(recovered.Desvios,2,JSON.stringify(recovered));
  assert.equal(recovered.Contatos+recovered['Saídas da via'],0,JSON.stringify(recovered));
  assert(await page.getByRole('button',{name:'Liberar saída'}).isVisible(), 'obstáculo não foi retirado para forçar a retomada');
  await select.selectOption('network');
  const city=page.getByLabel('Cidade',{exact:true});
  assert(await city.isVisible());
  const cities={};
  for(const map of ['porto','vila','sertao']){
    await city.selectOption(map);
    await page.getByRole('button',{name:'Reiniciar',exact:true}).click();
    const info=await page.locator('#cityTrafficNetworkInfo').textContent();
    assert.match(info,/faixas.*conexões.*Rota:/);
    assert.equal(await page.evaluate(()=>curMap),map);
    assert.equal(await physicsPicker.isVisible(),map==='porto');
    if(map!=='porto') assert(await page.evaluate(()=>!cityVehiclePhysicsEnabled()));
    await advance(9400);
    const run=read(await metrics());
    cities[map]={info,run};
    console.log('automatic network',map,cities[map]);
    assert.equal(run.Concluídos,2,JSON.stringify(cities[map]));
    assert.equal(run.Contatos+run['Saídas da via']+run['Rotas recusadas'],0,JSON.stringify(cities[map]));
  }
  await select.selectOption('demo');
  assert(await physicsPicker.isVisible());
  assert.equal(await physicsPicker.inputValue(),'current');
  const zonePicker=page.getByLabel('Ponto de observação');
  const viewReport=()=>page.evaluate(()=>CityTrafficLab.visualReport());
  await advance(500);
  const initial=await viewReport();
  assert.equal(initial.zones.length,3,JSON.stringify(initial));
  assert(initial.zones.every(z=>z.actors.length>0),JSON.stringify(initial));
  const continued=(before,after)=>{for(let i=0;i<before.zones.length;i++){
    assert(after.zones[i].actors.some(a=>before.zones[i].actors.some(b=>a.id===b.id)),JSON.stringify({before,after}));
  }};
  const startingCar=await page.evaluate(()=>({x:player.car.pos.x,z:player.car.pos.z}));
  await page.keyboard.down('w');
  try {await advance(100);} finally {await page.keyboard.up('w');}
  assert.deepEqual(await page.evaluate(()=>({x:player.car.pos.x,z:player.car.pos.z})),startingCar);
  for (const i of [0,1,2]) {
    await zonePicker.selectOption(String(i));
    const current=await viewReport();
    assert.equal(current.inspected,i);
    assert(current.clock>=initial.clock);
    continued(initial,current);
    await page.screenshot({path:path.join(artifacts,'city-traffic-demo-zone-'+(i+1)+'.png'),timeout:60000});
  }
  const beforeDriving=await viewReport();
  await page.getByRole('button',{name:'Dirigir o carro verde'}).click();
  assert(await zonePicker.isDisabled());
  await page.keyboard.down('w');
  try {await advance(140);} finally {await page.keyboard.up('w');}
  const driving=await viewReport();
  assert.equal(driving.observing,false);
  assert(driving.clock>=beforeDriving.clock+2);
  continued(beforeDriving,driving);
  assert(driving.zones.some((z,i)=>z.finished>beforeDriving.zones[i].finished ||
    z.actors.some(a=>beforeDriving.zones[i].actors.some(b=>a.id===b.id && Math.hypot(a.x-b.x,a.z-b.z)>1))),
    JSON.stringify({beforeDriving,driving}));
  assert(await page.evaluate(p=>Math.hypot(player.car.pos.x-p.x,player.car.pos.z-p.z)>2,startingCar));
  await page.screenshot({path:path.join(artifacts,'city-traffic-demo-driving.png'),timeout:60000});
  await page.getByRole('button',{name:'Observar trânsito'}).click();
  const back=await viewReport();
  assert.equal(back.observing,true);
  assert.equal(back.inspected,2);
  assert(back.clock>=driving.clock);
  continued(driving,back);
  await advance(4300);
  const sustained=await viewReport();
  console.log('continuous city demo:',JSON.stringify(sustained));
  assert(sustained.zones.every(z=>z.finished>=3 && z.actors.length<=2),JSON.stringify(sustained));
  assert.equal(sustained.contacts+sustained.outside+sustained.rejected,0,JSON.stringify(sustained));
  await select.selectOption('mixed');
  assert.equal(await page.evaluate(()=>curMap),'porto');
  assert(!await city.isVisible());
  console.log(JSON.stringify(cities,null,2));
  await fs.writeFile(path.join(artifacts,'city-traffic-expansion.json'),JSON.stringify(cities,null,2)+'\n');
  await page.evaluate(()=>{saveGame(true);});
  await page.getByRole('button',{name:'Voltar ao menu'}).click();
  await button.waitFor();
  assert(await page.getByRole('button',{name:/CONTINUAR/}).isVisible());
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),'{"story":17,"money":1234}');
  await page.getByRole('button',{name:'SIMULADOR DE CIDADE',exact:true}).click({timeout:80000});
  await page.waitForFunction(()=>typeof CityTrafficLab!=='undefined' && !!player.car &&
    $('cityTrafficScenario').value==='citysim',null,{timeout:80000});
  const cityMode=page.getByLabel('Física do carro verde');
  assert.equal(await cityMode.inputValue(),'experimental');
  assert(await page.evaluate(()=>cityVehiclePhysicsEnabled()));
  await advance(650);
  const cityStart=await viewReport();
  assert.equal(cityStart.zones.length,3,JSON.stringify(cityStart));
  assert(cityStart.zones.every(z=>z.crossings===2 && z.actors.length>0),JSON.stringify(cityStart));
  await page.getByLabel('Ponto de observação').selectOption('2');
  const from=await viewReport();
  const sameTraffic=(a,b)=>{assert(b.clock>=a.clock);continued(a,b);};
  sameTraffic(cityStart,from);
  await page.getByRole('button',{name:'Dirigir o carro verde'}).click();
  const carStart=await page.evaluate(()=>({x:player.car.pos.x,z:player.car.pos.z,h:player.car.heading}));
  await page.keyboard.down('w');
  try {await advance(92);} finally {await page.keyboard.up('w');}
  const driven=await page.evaluate(start=>{
    const c=player.car,a=portoTraçado(start.x,start.z),b=portoTraçado(c.pos.x,c.pos.z);
    const heading=direçãoTraçada('porto',start.x,start.z,start.h);
    return {powered:!!c.physicsV2, npcPowered:vehicles.some(v=>v!==c&&v.physicsV2),
      distance:Math.hypot(b.x-a.x,b.z-a.z),
      lateral:Math.abs((b.x-a.x)*Math.cos(heading)-(b.z-a.z)*Math.sin(heading))};
  },carStart);
  console.log('city experimental player physics',driven);
  assert(driven.powered && !driven.npcPowered && driven.distance>1 && driven.lateral<.075,JSON.stringify(driven));
  sameTraffic(from,await viewReport());
  const beforeToggle=await viewReport();
  await cityMode.selectOption('current');
  assert(await page.evaluate(()=>!cityVehiclePhysicsEnabled() && !player.car.physicsV2));
  sameTraffic(beforeToggle,await viewReport());
  await cityMode.selectOption('experimental');
  await page.getByRole('button',{name:'Observar trânsito'}).click();
  const backToCity=await viewReport();
  assert(backToCity.observing && backToCity.inspected===2);
  sameTraffic(beforeToggle,backToCity);
  assert(await page.evaluate(()=>!player.car.physicsV2 && player.car.steer===0));
  for(let i=0;i<5;i++)await advance(1800);
  const cityFlow=await viewReport();
  console.log('city traffic flow',JSON.stringify(cityFlow));
  assert(cityFlow.cityPeak>=6 && cityFlow.cityPeak<=9,JSON.stringify(cityFlow));
  assert(cityFlow.zones.every(z=>z.finished>=4 && Object.keys(z.completedByType).length>=3),JSON.stringify(cityFlow));
  assert(cityFlow.passages.length===6 && cityFlow.passages.every(n=>n>=3),JSON.stringify(cityFlow));
  assert.equal(cityFlow.contacts+cityFlow.outside+cityFlow.rejected+cityFlow.waiting,0,JSON.stringify(cityFlow));
  await page.screenshot({path:path.join(artifacts,'city-simulator.png'),timeout:60000});
  await fs.writeFile(path.join(artifacts,'city-simulator.json'),JSON.stringify({cityFlow,driven},null,2)+'\n');
  await select.selectOption('mixed');
  assert(await page.evaluate(()=>!cityVehiclePhysicsEnabled()));
  assert(await cityMode.isVisible());
  assert.equal(await cityMode.inputValue(),'current');
  await page.evaluate(()=>saveGame(true));
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),'{"story":17,"money":1234}');
  assert.deepEqual(errors,[]);
};
