'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function launch(page,url,artifacts){
  const seed=Number(process.env.BSL_QA_SEED??20261203);
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"sertao"}';
  const key='santaesperanca_save_v1',errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.addInitScript(({seed,save,key})=>{
    let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    requestAnimationFrame=()=>0;
    // Não reescrever o valor nas navegações sob teste.
    if(!sessionStorage.getItem('marco9LaunchFixture')){
      sessionStorage.setItem('marco9LaunchFixture','1');
      localStorage.setItem(key,save);
    }
  },{seed,save,key});
  const title=page.getByRole('button',{name:/CONTINUAR/});
  const open=page.getByRole('button',{name:'Abrir prévia completa do trânsito'});
  const back=page.getByRole('button',{name:'Voltar à prévia simples'});
  const on=page.getByRole('button',{name:'Ativar piloto de campanha'});
  const off=page.getByRole('button',{name:'Desligar piloto de campanha'});
  const load=async variant=>{
    await page.goto(url+'/'+variant,{waitUntil:'domcontentloaded',timeout:80000});await title.waitFor({timeout:80000});
  };
  const read=async()=>page.evaluate(key=>{
    const s=typeof Marco9Campaign==='undefined'?null:Marco9Campaign.report();
    return {enabled:Marco9Ambient.enabled,campaign:Marco9Ambient.campaign,wanted:s?.wanted??null,
      started,save:localStorage.getItem(key),mapRoute:MAPS.sertao.route,peds:peds.length,
      roles:vehicles.map(v=>[v.type,v.mode,!!v.driver]),
      poses:vehicles.map(v=>[v.type,v.ri,v.pos.x,v.pos.z,v.heading,v.speed,v.route?.map(p=>[p.x,p.z,!!p.turn])]),
      circuits:Marco9Ambient.report().map(([v,meta])=>[v.type,v.pos.x,v.pos.z,v.heading,v.ri,meta]),
      status:document.querySelector('#marco9Campaign p')?.textContent??null};
  },key);
  await load('?marco9=legado');
  assert.equal(await open.count(),0);assert.equal(await back.count(),0);
  const standard=await read();
  assert(!standard.enabled&&!standard.campaign&&standard.wanted===null);

  await load('?marco9=campanha');
  await open.waitFor();
  const simple=await read();
  assert(!simple.enabled&&simple.campaign&&simple.wanted===false);
  assert.deepEqual(simple.poses,standard.poses);
  assert.deepEqual(simple.roles,standard.roles);

  await Promise.all([page.waitForURL('**/?marco9=campanha-completa'),open.click()]);
  await back.waitFor();
  const full=await read();
  assert(full.enabled&&full.campaign&&!full.started&&full.wanted===false);
  assert.equal(full.circuits.length,2);
  assert.deepEqual(full.roles,simple.roles);
  assert.equal(full.peds,simple.peds);
  assert.deepEqual(full.mapRoute,simple.mapRoute);

  await Promise.all([page.waitForURL('**/?marco9=campanha'),back.click()]);
  await open.waitFor();
  assert.deepEqual(await read(),simple,'Voltar no menu abre o mesmo jogo simples');

  await load('?marco9=campanha&ambient=sertao');await back.waitFor();
  const alias=await read();
  assert.deepEqual(alias,full,'A mesma compilação faz o mesmo nascimento no modo completo');

  await load('?marco9=campanha-completa');await back.waitFor();
  await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};window.qaSameWorld=true;});
  await title.click();
  const playing=await read();assert(playing.started&&playing.enabled);
  // Uma chamada atrasada no menu escondido não pode recarregar o mundo.
  await page.evaluate(()=>document.querySelector('#marco9LaunchMode button').click());
  await on.click();await off.click();await on.waitFor();
  assert(await page.evaluate(()=>window.qaSameWorld===true&&started));
  assert(page.url().endsWith('/?marco9=campanha-completa'));
  const disarmed=await read();
  assert.deepEqual(disarmed,playing,'Desarmar o piloto não recria os carros nem troca suas rotas');
  assert(disarmed.status.includes('rotas da prévia continuam'));
  assert([standard,simple,full,alias,playing,disarmed].every(x=>x.save===save));
  assert.deepEqual(errors,[]);
  const outcome={seed,mode:'campanha-completa',preservedSave:true,roundTripMenu:true,
    guardDuringPlay:true,rootActors:full.roles.length,rootWalkers:full.peds,
    circuits:full.circuits.map(x=>x[0]),sameAmbientBirth:true,disarmKeepsRoutes:true,errors};
  await fs.writeFile(path.join(artifacts,`marco9-launch-${seed}.json`),JSON.stringify(outcome,null,2)+'\n');
  console.log(JSON.stringify(outcome));
};
