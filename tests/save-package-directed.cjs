'use strict'
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f))}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const rows=[];
for(const seed of [20261215,20261216]){
 const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));await p.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;localStorage.setItem('bc_gfx','1')},seed);
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.__game&&document.querySelector('#btnNew').onclick!==null,null,{timeout:90000});await p.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});await p.locator('#btnNew').click();assert.equal(await p.evaluate(()=>started&&story===0),true);
 const original=await p.evaluate(fs.readFileSync(path.resolve(__dirname,'save-resilience.scenarios.js'),'utf8'));
 assert.equal(original.length,10);assert(original.every(x=>x.ok),JSON.stringify(original.filter(x=>!x.ok)));
 const additional=await p.evaluate(async()=>{
  const out=[],ok=(b,m)=>{if(!b)throw Error(m)},test=async(name,fn)=>{try{await fn();out.push({name,ok:true})}catch(e){out.push({name,ok:false,error:e.stack})}};
  const wait=async(fn,label,time=5000)=>{const end=performance.now()+time;while(!fn()){if(performance.now()>end)throw Error(label);await new Promise(r=>setTimeout(r,25));}};
  const get=k=>localStorage.getItem(k),put=(k,v)=>localStorage.setItem(k,v);
  await test('sleep reports quota failure without losing primary',async()=>{
   put(SAVE_KEY,JSON.stringify({story:5,money:33,tod:0,map:'porto'}));const a=get(SAVE_KEY),old=Storage.prototype.setItem;
   try{Storage.prototype.setItem=function(k,v){if(k===SAVE_KEY||k===SAVE_BACKUP)throw new DOMException('simulated quota','QuotaExceededError');return old.call(this,k,v)};wanted=0;uiMode=null;sleep(8);
     await wait(()=>document.querySelector('#fade').style.opacity==='0','sleep timeout');
     ok(document.querySelector('#msg').textContent.includes('não foi possível salvar'),'sleep promised success: '+document.querySelector('#msg').textContent);ok(get(SAVE_KEY)===a,'old primary overwritten');
   }finally{Storage.prototype.setItem=old;}
  });
  await test('healthy sleep saves midnight correctly and previous state',async()=>{
   const a=get(SAVE_KEY);sleep(0);await wait(()=>document.querySelector('#fade').style.opacity==='0','sleep timeout');
   ok(readSave().tod===0&&get(SAVE_BACKUP)===a,'sleep reset midnight or backup');
   ok(document.querySelector('#msg').textContent.includes('jogo salvo'),'save notice absent');
  });
  await test('travel safe menu retains primary until explicit save and roundtrips arriving map',async()=>{
   setMap('vila');mission=null;uiMode=null;gps.target=null;story=8;ST.chapter=4;money=1450;tod=0;
   const c=spawnVehicle({x:113,z:VZ+20,heading:-Math.PI/2,mode:'parked',type:'sedan'});enterCar(c);ok(player.car===c,'car entry');ok(saveGame(true),'initial save');const base=get(SAVE_KEY),prev=readSave();
   const it=travelInteraction();ok(it?.fn,'menu E absent');it.fn();const button=[...document.querySelectorAll('#shopList button')].find(b=>b.textContent.includes('Porto Dourado'));ok(button,'destination missing');button.click();await wait(()=>curMap==='porto'&&!uiMode,'travel arrival');
   ok(player.car===c&&c.speed===0&&trafficRoad(c.pos.x,c.pos.z)&&c.hp===c.maxHp,'unsafe arrival');
   ok(get(SAVE_KEY)===base&&story===8&&money===1450,'implicit write or story lost');
   ok(saveGame(true),'new save');const after=readSave();ok(after.map==='porto'&&after.story===prev.story&&after.money===prev.money&&after.tod===0&&after.st.chapter===4&&get(SAVE_BACKUP)===base,'travel save incomplete');
   setMap('vila');money=0;story=0;tod=12;ST.chapter=0;applySave(after);ok(curMap==='porto'&&money===1450&&story===8&&tod===0&&ST.chapter===4,'travel load failed');
  });
  return out;
 });
 assert(additional.every(x=>x.ok),JSON.stringify(additional.filter(x=>!x.ok)));assert.deepEqual(errors,[]);
 rows.push({seed,original,additional,errors});console.log(JSON.stringify(rows.at(-1),null,2));await p.close();
}
fs.writeFileSync(path.resolve(__dirname,'save-package-directed-result.json'),JSON.stringify(rows,null,2));
}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
