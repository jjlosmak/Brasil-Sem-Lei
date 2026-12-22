'use strict';
// Smoke de entrada real, sem perfil pessoal, sem GPU nativa e sem CDN em execução.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
  }catch{return res.writeHead(404).end();}
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const origin='http://127.0.0.1:'+server.address().port,save={map:'vila',story:20,money:1234,tod:13,st:{intro:true}};
    const context=await browser.newContext({viewport:{width:960,height:540}});
    await context.route('**/*',route=>{
      const url=route.request().url();
      if(url==='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')return route.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'});
      return url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:')?route.continue():route.abort();
    });
    const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
    await p.addInitScript(save=>{
      let seed=20261222;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;
      localStorage.setItem('bc_gfx','1');localStorage.setItem('santaesperanca_save_v1',JSON.stringify(save));
    },save);
    await p.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});
    await p.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});
    await p.locator('#btnCont').click();
    const result=await p.evaluate(()=>{
      __game.tick(30);
      return {started,curMap,story,money,position:player.pos.toArray(),drawCalls:renderer.info.render.calls};
    });
    assert(result.started&&result.curMap==='vila'&&result.story===20&&result.money===1234);
    assert(result.position.every(Number.isFinite)&&result.drawCalls>0);
    assert.deepEqual(errors,[]);console.log('PASS smoke headless',result);
    await context.close();
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
