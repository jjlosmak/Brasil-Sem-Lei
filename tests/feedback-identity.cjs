const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=path.resolve(process.env.BASE_DIR||path.join(__dirname,'..')),artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{let file=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(req.url==='/')file=path.join(root,'index.html');if(!file.startsWith(root)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'text/plain');res.end(fs.readFileSync(file));}catch(e){res.writeHead(404).end();}}).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 await page.addInitScript(seed=>{window.requestAnimationFrame=()=>0;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);},Number(process.env.SEED||20261203));
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack);});
 await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 try{
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle',timeout:60000});
 await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:30000,polling:100});
 console.log(await page.evaluate(()=>({ready:!started,vehicles:vehicles.length,peds:peds.length,hospital:!!SHOPS_AT.hospital})));
 await page.evaluate(()=>{started=true;paused=true;uiMode=null;ST.intro=true;document.querySelector('#title').style.display='none';});
 const loaded=await page.evaluate(()=>[...document.scripts].map(s=>s.src).filter(Boolean));fs.writeFileSync(artifacts+'/loaded-scripts.json',JSON.stringify(loaded,null,2));
 const data={seed:Number(process.env.SEED||20261203),before:process.env.BASELINE==='1',checks:{}};
 const capture=async(name,subject)=>{await page.evaluate(subject=>{let m=subject==='helpPed'?window.testEv.d.group:subject==='helpSeat'?window.testEv.v.occupant.group:subject==='policeSeat'?window.pv.occupant.group:subject==='policePed'?window.crew[0].group:window.cv.occupant.group;m.updateWorldMatrix(true,false);const p=m.getWorldPosition(new THREE.Vector3()),root=subject.endsWith('Seat')?m.parent:null;
  const dir=new THREE.Vector3(.8,.25,-1).normalize();if(root)dir.applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
  camera.position.copy(p.clone().addScaledVector(dir,2.7));camera.position.y+=1.5;lookCur.copy(p).y+=subject.endsWith('Seat')?.8:1.45;olharCidade(lookCur);camera.fov=40;camera.updateProjectionMatrix();placeSky();renderizarMundo(atualizarCameraTraçada());},subject);await page.screenshot({path:artifacts+'/'+process.env.PREFIX+'-'+name+'.png'});};
 await page.evaluate(()=>{window.identitySnapshot=(p)=>({id:p.npcIdentity?.id||null,look:Object.fromEntries(Object.entries(p.look).sort()),role:p.role||null});setMap('vila');player.pos.set(0,groundY(0,OV+15.6),OV+15.6);started=true;paused=false;uiMode=null;wanted=0;story=0;window.base={money,story,emp:ST.emp,save:JSON.stringify(localStorage),events:LIFE.evDone.carro||0};let testEvent=null;for(let n=0;n<20&&!testEvent;n++)testEvent=EVENTS.carro.start();window.testEv=testEvent;if(!testEvent)throw Error('evento não surgiu '+JSON.stringify({f:focusPos().toArray(),OV,car:!!player.car,spot:evSpot(18,45),x:rr(-100,100)}));VEV={kind:'carro',e:testEvent};player.pos.copy(testEvent.d.pos);player.pos.x+=.8;});
 data.checks.helpBefore=await page.evaluate(()=>({ped:identitySnapshot(testEv.d),peds:peds.length,vehicles:vehicles.length,base}));
 await capture('help-before','helpPed');
 await page.evaluate(()=>{const i=eventInteraction(focusPos());if(!i)throw Error('evento indisponível');i.fn();if(!dlg?.choices?.length)throw Error('sem escolha');closeDialog(dlg.choices[0].fn);});
 await page.waitForFunction(()=>testEv.fixed,null,{polling:100,timeout:8000});
 data.checks.helpAfter=await page.evaluate(()=>{updateEvents(3.1);updateOccupants(1/60);if(!testEv.v.occupant)throw Error('sem motorista sentado');return {ped:identitySnapshot(testEv.d),seat:identitySnapshot(testEv.v.occupant),removed:!peds.includes(testEv.d),peds:peds.length,vehicles:vehicles.length,driver:testEv.v.driver,mode:testEv.v.mode,emp:ST.emp,events:LIFE.evDone.carro,money,story,save:JSON.stringify(localStorage)};});
 await capture('help-after','helpSeat');
 await page.evaluate(()=>{const v=testEv.v;window.cv=v;window.ejected=ejectDriver(v,{flee:0});updateOccupants(1/60);});
 data.checks.civilEjection=await page.evaluate(()=>({foot:identitySnapshot(ejected),hidden:!cv.occupant.group.visible,active:peds.includes(ejected),peds:peds.length}));
 await page.evaluate(()=>{removePed(ejected);removeVehicle(cv);const x=0,z=OV+15.6;player.pos.set(x,groundY(x,z),z);window.pv=spawnVehicle({x:x+8,z,heading:Math.PI/2,type:'police',mode:'route',fixed:true});updateOccupants(1/60);});
 data.checks.policeBefore=await page.evaluate(()=>({driver:identitySnapshot(pv.occupant),partner:identitySnapshot(pv.partner),peds:peds.length,vehicles:vehicles.length}));
 await capture('police-before','policeSeat');
 await page.evaluate(()=>{dismountPolice(pv);window.crew=pv.crewOut.slice();updateOccupants(1/60);});
 data.checks.policeFoot=await page.evaluate(()=>({crew:crew.map(identitySnapshot),hidden:!pv.occupant.group.visible&&!pv.partner.group.visible,peds:peds.length}));
 await capture('police-foot','policePed');
 await page.evaluate(()=>{for(let i=0;i<2;i++){const p=crew[i],side=p.cop.seatIndex||(pv.crewOut.indexOf(p)===0?1:-1),{lx,lz}=carSides(pv);p.pos.set(pv.pos.x+lx*1.5*side,0.15,pv.pos.z+lz*1.5*side);p.cop.state='return';updateCop(p,1/60,true);}updateOccupants(1/60);});
 data.checks.policeReturn=await page.evaluate(()=>({driver:pv.driver,mode:pv.mode,driverLook:identitySnapshot(pv.occupant),partnerLook:identitySnapshot(pv.partner),peds:peds.length,removed:crew.every(p=>!peds.includes(p)),visible:pv.occupant.group.visible&&pv.partner.group.visible}));
 await capture('police-return','policeSeat');
 await page.evaluate(()=>{if(!pv.driver)throw Error('viatura não voltou');dismountPolice(pv);window.crew2=pv.crewOut.slice();updateOccupants(1/60);});
 data.checks.policeAgain=await page.evaluate(()=>({crew:crew2.map(identitySnapshot),peds:peds.length,hidden:!pv.occupant.group.visible&&!pv.partner.group.visible,money,story,emp:ST.emp,save:JSON.stringify(localStorage)}));
 data.errors=errors;fs.writeFileSync(artifacts+'/'+process.env.PREFIX+'-results.json',JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));
 if(!data.before){const assert=require('node:assert/strict'),c=data.checks,same=(a,b)=>{assert(a.id&&a.id===b.id);assert.deepEqual(a.look,b.look);};
 same(c.helpBefore.ped,c.helpAfter.seat);same(c.helpBefore.ped,c.civilEjection.foot);assert(c.helpAfter.removed&&c.helpAfter.driver&&c.helpAfter.mode==='route');assert(c.helpAfter.peds===c.helpBefore.peds-1&&c.helpAfter.vehicles===c.helpBefore.vehicles);assert(c.helpAfter.emp===c.helpBefore.base.emp+2&&c.helpAfter.events===c.helpBefore.base.events+1);assert(c.civilEjection.hidden&&c.civilEjection.active);
 same(c.policeBefore.driver,c.policeFoot.crew[0]);same(c.policeBefore.partner,c.policeFoot.crew[1]);assert(c.policeBefore.driver.id!==c.policeBefore.partner.id);assert(c.policeFoot.hidden&&c.policeFoot.peds===c.policeBefore.peds+2);
 same(c.policeBefore.driver,c.policeReturn.driverLook);same(c.policeBefore.partner,c.policeReturn.partnerLook);assert(c.policeReturn.removed&&c.policeReturn.driver&&c.policeReturn.visible&&c.policeReturn.peds===c.policeBefore.peds);
 same(c.policeBefore.driver,c.policeAgain.crew[0]);same(c.policeBefore.partner,c.policeAgain.crew[1]);assert(c.policeAgain.hidden&&c.policeAgain.peds===c.policeBefore.peds+2);assert(c.policeAgain.story===c.helpBefore.base.story&&c.policeAgain.money===c.helpBefore.base.money&&c.policeAgain.save===c.helpBefore.base.save&&c.policeAgain.emp===c.helpBefore.base.emp+2);assert.deepEqual(errors,[]);}
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
