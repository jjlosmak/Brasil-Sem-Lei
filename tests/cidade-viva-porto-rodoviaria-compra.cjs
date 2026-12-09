'use strict';
// Rodoviária: exercita tecla E, menu, débito e transição reais, em save descartável.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207),saveKey='santaesperanca_save_v1';
(async()=>{
 const server=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(p==='/'?'/index.html':decodeURIComponent(p)));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png'}[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}
  catch(e){res.writeHead(404).end();}
 }).listen(0,'127.0.0.1');
 await new Promise(r=>server.on('listening',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),
   args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  for(const c of [{target:'vila',budget:14},{target:'vila',budget:30},{target:'sertao',budget:30}]){
   const page=await browser.newPage({viewport:{width:900,height:540}}),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   const save=JSON.stringify({map:'porto',story:20,money:c.budget,tod:13,sideDone:{}});
   try{
    await page.addInitScript(({key,save,seed})=>{
     let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
     localStorage.setItem(key,save);
     Object.defineProperty(HTMLCanvasElement.prototype,'requestPointerLock',{configurable:true,value:()=>Promise.resolve()});
    },{key:saveKey,save,seed});
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await page.locator('#btnCont').click({timeout:90000});
    const initial=await page.evaluate(target=>{
     const B=MAPS.porto.rodov,A=MAPS[target].arriveFoot;
     const t=TRAVEL.find(t=>t.map==='porto'&&!t.car&&Math.hypot(t.x-B.x,t.z-B.z)<2);
     if(!t)throw new Error('Rodoviária principal não encontrada');
     const place=(x,z)=>{player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);player.onGround=true;};
     const roadZ=Array.from({length:100},(_,i)=>t.z-(i+1)*.08).find(z=>trafficRoad(t.x,z));
     if(roadZ===undefined)throw new Error('Controle de centro de pista não encontrado');
     window.placeAtBus=(inside)=>place(t.x,inside?t.z:roadZ);
     window.busSnapshot=()=>({ui:uiMode,map:curMap,story,money,x:player.pos.x,y:player.pos.y,z:player.pos.z,
      ground:groundY(player.pos.x,player.pos.z),angle:camYaw,car:Boolean(player.car),inside:indoor,
      road:Boolean(trafficRoad(player.pos.x,player.pos.z)),prompt:getInteraction()?.label??null});
     window.placeAtBus(false);return {t,expect:[A.x,A.z,A.face||0],control:window.busSnapshot()};
    },c.target);
    assert(initial.control.road,JSON.stringify(initial));
    assert(!initial.control.prompt?.includes('Comprar passagem de ônibus'));
    await page.keyboard.press('KeyE');
    assert.equal(await page.evaluate(()=>uiMode),null);
    const atStop=await page.evaluate(()=>{window.placeAtBus(true);return window.busSnapshot();});
    assert(!atStop.road);assert.match(atStop.prompt,/Comprar passagem de ônibus/);
    await page.keyboard.press('KeyE');
    await page.locator('#shop.on').waitFor();
    const label=c.target==='vila'?/Vila Aurora/:/São Bento/;
    const choice=page.locator('#shopList button').filter({hasText:label});
    assert.match(await choice.innerText(),/\$15/);
    await choice.click();
    let final;
    if(c.budget<15){
     await page.waitForFunction(()=>$('msg').textContent.includes('Dinheiro insuficiente'),null,{timeout:15000});
     await page.waitForFunction(()=>uiMode==='menu'&&curMap==='porto'&&money===14,null,{timeout:15000});
     await page.locator('#shop.on').waitFor();
     final=await page.evaluate(()=>window.busSnapshot());
     assert.deepEqual([final.ui,final.map,final.money],['menu','porto',14]);
    }else{
     await page.waitForFunction(target=>curMap===target&&uiMode===null,c.target,{timeout:25000});
     final=await page.evaluate(()=>window.busSnapshot());
     assert.deepEqual([final.x,final.z,final.angle],initial.expect);
     assert.equal(final.money,c.budget-15);assert.equal(final.y,final.ground);
     assert.equal(final.car,false);assert.equal(final.inside,null);
    }
    assert.equal(final.story,20);assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),save);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({seed,...c,atStop,initial,final}));
   }finally{await page.close();}
  }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
