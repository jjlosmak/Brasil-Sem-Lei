const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=path.resolve(__dirname,'..'),artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(req.url.split('?')[0]);const file=path.join(root,pathname==='/'?'index.html':pathname);if(!file.startsWith(root)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'text/plain');res.end(fs.readFileSync(file));}catch(e){res.writeHead(404).end();}}).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 const url='http://127.0.0.1:'+server.address().port;
 if(process.argv.includes('--lane-load')||process.argv.includes('--lane-corridor')||process.argv.includes('--lane-frame')){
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
 if(process.argv.includes('--city-player-controls')){
   try{await require('./city-player-controls.cjs')(page,url,artifacts);}
   finally{await browser.close();server.close();}
   return;
 }
 if(process.argv.includes('--laboratory')){
   try{await require('./laboratory.cjs')(page,url);}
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
 await page.addInitScript(seed=>{window.requestAnimationFrame=()=>0;let x=Number(seed)>>>0;Math.random=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};},Number(process.env.AUDIT_SEED||20261215));
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack);});
 await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
 try{
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle',timeout:60000});
 await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:30000,polling:100});
 console.log(await page.evaluate(()=>({ready:!started,vehicles:vehicles.length,peds:peds.length,hospital:!!SHOPS_AT.hospital})));
 await page.locator('#btnNew').click();await page.waitForFunction(()=>started&&document.querySelector('#title').style.display==='none',null,{polling:100,timeout:15000}); console.log('Novo Jogo real',await page.evaluate(()=>({started,story,sea:!!LIFE.sea,farm:!!LIFE.farm,phone:!!LIFE.phone})));await page.evaluate(()=>{ST.intro=true;});
 let result=[];const target=process.env.AUDIT_GROUP;if(!target||!/^([a-z0-9-]+)\.scenarios\.js$/.test(target))throw new Error('AUDIT_GROUP inválido');
 if(target==='police-and-life.scenarios.js')await page.evaluate(fs.readFileSync(__dirname+'/life.scenarios.js','utf8'));
 console.log('BEGIN',target);const probe=await page.evaluate(fs.readFileSync(__dirname+'/'+target,'utf8'));result=probe.results;fs.writeFileSync(artifacts+'/ride-trace-'+process.env.AUDIT_SEED+'.json',JSON.stringify(probe.trace,null,2));console.log('END',target,JSON.stringify(result));
 console.log(JSON.stringify(result.map(r=>r.ok?'ok   '+r.name:'FAIL '+r.name+'\n'+r.error),null,1));fs.writeFileSync(artifacts+'/results-real-'+process.env.AUDIT_GROUP+'-'+process.env.AUDIT_SEED+'.json',JSON.stringify({result,errors},null,2));
 
 if(process.argv.includes('--screenshots')){
  await page.evaluate(fs.readFileSync(__dirname+'/visuals.js','utf8'));
  for(const name of ['vehicles','driver','car-cockpit','bike-cockpit','shop-face','hospital','deliveries']){
    await page.evaluate(name=>window.captureCase(name),name);
    await page.screenshot({path:artifacts+'/'+name+'.png'});
  }
 }
 console.log('Page errors:',errors);
 if(errors.length||JSON.parse(fs.readFileSync(artifacts+'/results-real-'+process.env.AUDIT_GROUP+'-'+process.env.AUDIT_SEED+'.json','utf8')).result.some(r=>!r.ok))process.exitCode=1;
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
