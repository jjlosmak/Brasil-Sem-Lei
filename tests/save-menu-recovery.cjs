'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),key='santaesperanca_save_v1',backup=key+'_backup';
const old=JSON.stringify({story:5,money:1234,st:{intro:true},tod:0,map:'vila'});
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f))}catch{res.writeHead(404).end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const cases=[{name:'valid primary',primary:old,backup:null,cont:true,notice:''},{name:'corrupt primary and valid backup',primary:'{"story":',backup:old,cont:true,notice:'cópia válida'},{name:'invalid primary no backup',primary:'true',backup:null,cont:false,notice:'Não foi possível'},{name:'fresh player',primary:null,backup:null,cont:false,notice:''}];
  const seed=Number(process.env.AUDIT_SEED||20261215);
  for(const row of cases){
   const c=await browser.newContext({viewport:{width:1280,height:800}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   try{
    await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await p.addInitScript(({key,backup,row,seed})=>{let s=seed;requestAnimationFrame=()=>0;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);if(row.primary!==null)localStorage.setItem(key,row.primary);if(row.backup!==null)localStorage.setItem(backup,row.backup);},{key,backup,row,seed});
    await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.__game&&document.querySelector('#btnNew').onclick!==null&&getComputedStyle(document.querySelector('#titleBtns')).display==='flex',null,{timeout:90000});
    assert.equal(await p.locator('#btnCont').isVisible(),row.cont);assert.match(await p.locator('#saveNotice').textContent(),new RegExp(row.notice));
    if(row.cont){
     await p.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});await p.locator('#btnCont').click();await p.waitForFunction(()=>started);
     const state=await p.evaluate(()=>({started,map:curMap,story,money,tod}));assert.equal(state.story,5);assert.equal(state.money,1234);assert.equal(state.map,'vila');assert(state.tod<1,'midnight not restored');
    }else{
     if(row.primary){
      // A storage change between menu and click cannot silently start an empty continuation.
      await p.evaluate(()=>startGame(true));assert.equal(await p.evaluate(()=>started),false);
     }
     await p.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});await p.locator('#btnNew').click();
     const state=await p.evaluate(()=>({started,map:curMap,story,money}));assert.equal(state.started,true);assert.equal(state.story,0);assert.equal(state.money,0);assert.equal(state.map,'porto');
    }
    const stored=await p.evaluate(({key,backup})=>[localStorage.getItem(key),localStorage.getItem(backup)],{key,backup});assert.deepEqual(stored,[row.primary,row.backup]);assert.deepEqual(errors,[]);
    console.log('PASS',row.name,stored.map(v=>v!==null));
   }finally{await c.close();}
  }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
