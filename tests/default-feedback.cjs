const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=path.resolve(__dirname,'..'),artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(req.url.split('?')[0]);const file=path.join(root,pathname==='/'?'index.html':pathname);if(!file.startsWith(root)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'text/plain');res.end(fs.readFileSync(file));}catch(e){res.writeHead(404).end();}}).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 const nativeTraffic=process.argv.includes('--lane-native');
 const campaignFPS=process.argv.includes('--marco9-campaign-fps');
 const fpsSmoke=process.env.BSL_FPS_SMOKE==='1';
 const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:!campaignFPS||fpsSmoke,args:(nativeTraffic||campaignFPS&&!fpsSmoke) && process.env.TRAFFIC_SOFTWARE!=='1' ? (process.platform==='win32'?['--use-angle=d3d11']:[]) : ['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 const url='http://127.0.0.1:'+server.address().port;
 if(process.argv.includes('--default-world-transitions')){try{await require('./default-world-transitions.cjs')(page,url,artifacts);}finally{await browser.close();server.close();}return;}
 if(process.argv.includes('--default-car-travel')){try{await require('./default-car-travel.cjs')(page,url,artifacts);}finally{await browser.close();server.close();}return;}
 if(campaignFPS){
   try{await require('./marco9-campaign-fps.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(nativeTraffic){
   try{await require('./lane-native.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-load')||process.argv.includes('--lane-corridor')||process.argv.includes('--lane-endurance')||process.argv.includes('--lane-city-endurance')||process.argv.includes('--lane-frame')){
   try{await require('./lane-load.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-expansion')){
   try{await require('./lane-expansion.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--city-traffic-lab')){
   try{await require('./city-traffic-lab.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-cost') || process.argv.includes('--marco9-frames')){
   try{await require('./marco9-benchmark.cjs')(page,url,artifacts,process.argv.includes('--marco9-frames'));}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-workshop')){
   try{await require('./marco9-workshop.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if((process.argv.includes('--marco9-linha230-treino')||process.argv.includes('--default-linha230'))){
   try{await require('./default-linha230.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-mirante-porteira')){
   try{await require('./marco9-mirante-porteira.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-desvio-malha')){
   try{await require('./marco9-desvio-malha.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-desvio')){
   try{await require('./marco9-desvio.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-vinculo')){
   try{await require('./marco9-vinculo.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-launch')){
   try{await require('./marco9-default-launch.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-ambient-seam')){
   try{await require('./marco9-ambient-seam.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-natural')){
   try{await require('./marco9-natural.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-rollback')){
   try{await require('./marco9-default-rollback.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-entrega')){
   try{await require('./marco9-default-entrega.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-linha230')){
   try{await require('./marco9-linha230.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-duas')||process.argv.includes('--marco9-chuva')){
   try{await require('./marco9-duas-curvas.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-pilot')){
   try{await require('./marco9-pilot.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--marco9-shadow')){
   try{await require('./marco9-shadow.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if((process.argv.includes('--city-player-controls')||process.argv.includes('--default-city-player-controls'))){
   try{await require('./default-city-player-controls.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if((process.argv.includes('--laboratory')||process.argv.includes('--default-laboratory'))){
   try{await require('./default-laboratory.cjs')(page,url);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-network')){
   try{await require('./lane-network.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-driving')){
   try{await require('./lane-driving.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-junction')){
   try{await require('./lane-junction.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-bus')){
   try{await require('./lane-bus.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-ambulance')){
   try{await require('./lane-ambulance.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-trailer')){
   try{await require('./lane-trailer.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 const roadPilot = process.argv.includes('--lane-truck') ? 'truck' :
   process.argv.includes('--lane-moto') ? 'moto' :
   process.argv.includes('--lane-mixed') ? 'mixed' : null;
 if(roadPilot){
   try{await require('./lane-bus-stability.cjs')(page,url,artifacts,roadPilot);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--lane-bus-stability')){
   try{await require('./lane-bus-stability.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 const campaignBaseline=process.argv.includes('--marco9-campaign-baseline');
 await page.addInitScript(campaignBaseline=>{
   window.requestAnimationFrame=()=>0;
   if(campaignBaseline){
     let seed=20261204;
     Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   }
 },campaignBaseline);
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack);});
 await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 try{
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle',timeout:60000});
 await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:30000,polling:100});
 console.log(await page.evaluate(()=>({ready:!started,vehicles:vehicles.length,peds:peds.length,hospital:!!SHOPS_AT.hospital})));
 await page.evaluate(()=>{started=true;paused=true;uiMode=null;ST.intro=true;document.querySelector('#title').style.display='none';});
 if(campaignBaseline){
   const checks=[];
   // Baseline do jogo legado, antes de qualquer ampliação do piloto.
   for(const suite of ['bus230','beiramar']) {
     if(checks.length){
       await page.reload({waitUntil:'networkidle',timeout:60000});
       await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',
         null,{timeout:30000,polling:100});
       await page.evaluate(()=>{started=true;paused=true;uiMode=null;ST.intro=true;document.querySelector('#title').style.display='none';});
     }
     const results=await page.evaluate(fs.readFileSync(path.join(__dirname,suite+'.scenarios.js'),'utf8'));
     checks.push(...results.map(result=>({suite,...result})));
   }
   await fs.promises.writeFile(path.join(artifacts,'marco9-campaign-baseline.json'),
     JSON.stringify({checks,errors},null,2)+'\n');
   console.log(JSON.stringify({checks,errors},null,2));
   require('node:assert/strict').deepEqual({failures:checks.filter(x=>!x.ok),errors},{failures:[],errors:[]});
   return;
 }
 let result=[];
 if(fs.existsSync(__dirname+'/cinematics.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/cinematics.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/player-feedback.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/player-feedback.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/life.scenarios.js'))await page.evaluate(fs.readFileSync(__dirname+'/life.scenarios.js','utf8'));
 if(fs.existsSync(__dirname+'/police-and-life.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/police-and-life.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/phone.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/phone.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/dealers.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/dealers.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/apps.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/apps.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/vehicles9.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/vehicles9.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/sea.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/sea.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/farm.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/farm.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/life2.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/life2.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/realism.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/realism.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/ladeira.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/ladeira.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/malha.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/malha.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/beiramar.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/beiramar.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/vidabairros.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/vidabairros.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/bus230.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/bus230.scenarios.js','utf8')));
 if(fs.existsSync(__dirname+'/cenas.scenarios.js'))result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/cenas.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/ruas.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/tracado.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/camera-tracado.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/piso-porto.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/transito-pista.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/capangas.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/placas.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/gpsnav.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/vozes.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/agentes.scenarios.js','utf8')));
 result=result.concat(await page.evaluate(fs.readFileSync(__dirname+'/transito2.scenarios.js','utf8')));
 console.log(JSON.stringify(result.map(r=>r.ok?'ok   '+r.name:'FAIL '+r.name+'\n'+r.error),null,1));fs.writeFileSync(artifacts+'/results.json',JSON.stringify({result,errors},null,2));
 await page.screenshot({path:artifacts+'/overview.png'});
 if(process.argv.includes('--screenshots')){
  await page.evaluate(fs.readFileSync(__dirname+'/visuals.js','utf8'));
  for(const name of ['vehicles','driver','car-cockpit','bike-cockpit','shop-face','hospital','deliveries']){
    await page.evaluate(name=>window.captureCase(name),name);
    await page.screenshot({path:artifacts+'/'+name+'.png'});
  }
 }
 console.log('Page errors:',errors);
 if(errors.length||JSON.parse(fs.readFileSync(artifacts+'/results.json','utf8')).result.some(r=>!r.ok))process.exitCode=1;
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
