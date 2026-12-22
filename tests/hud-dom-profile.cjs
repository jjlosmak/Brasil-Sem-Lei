'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const roots={original:path.resolve(process.argv[2]||'../candidate'),otimizado:path.resolve(__dirname,'..')};
const saveKey='santaesperanca_save_v1',save=JSON.stringify({story:5,money:1234,st:{intro:true},tod:14,map:'porto'});
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost'),[,mode,...parts]=u.pathname.split('/'),root=roots[mode];
  if(!root){res.writeHead(404).end();return;}
  const f=path.resolve(root,parts.join('/')||'index.html');
  if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  try{res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(f));}catch(e){res.writeHead(404).end();}
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
  browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const results={};
  for(const mode of ['original','otimizado']){
    const c=await browser.newContext({viewport:{width:1280,height:800}}),p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await p.addInitScript(({save,saveKey})=>{
      let s=20261222;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;
      localStorage.setItem(saveKey,save);localStorage.setItem('bc_gfx','1');
    },{save,saveKey});
    await p.goto('http://127.0.0.1:'+server.address().port+'/'+mode+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont').onclick!==null,null,{timeout:90000});
    await p.evaluate(()=>{initAudio=()=>{};requestLock=()=>{};});
    await p.locator('#btnCont').click();
    const r=await p.evaluate(({saveKey,save})=>{
      const guard=(ok,msg)=>{if(!ok)throw Error(msg)};
      guard(started&&story===5&&curMap==='porto','menu real Continuar não iniciou fixture');
      const ids=['clock','money','armbar','armfill','hpfill','stars','heat','heatfill','weapon','cross','mission','mt','mo','mtm','speed','kmh','nitro','carinfo','nitrofill','prompt','hud','minimap','bubbles','msg','big','shopMoney'];
      const sample=()=>ids.map(id=>{const n=$(id);return [id,n.textContent,n.getAttribute('style'),n.getAttribute('class'),n.getAttribute('data-v'),id==='stars'?n.innerHTML:null]});
      const car=vehicles.find(v=>v.mode==='parked'&&v.parts&&typeof carInfoText(v)==='string');guard(car,'carro estacionado ausente');
      const initial={actors:vehicles.length,peds:peds.length,save:localStorage.getItem(saveKey)};
      guard(initial.save===save,'save inicial alterado');
      // Somente o cenário de QA altera estados, a simulação fica parada; o HUD real roda a cada frame.
      msgT=0;bigT=0;shownMoney=money;player.car=null;mission=null;menu=null;uiMode=null;
      updateHUD(1/60);
      const obs=new MutationObserver(()=>{});obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});
      const frames=[],byPhase={},timing={},attrs={};
      for(let n=0;n<360;n++){
        const phase=Math.floor(n/60),i=n%60;
        if(phase===0){ // estável a pé
          tod=14;keys.KeyT=false;player.car=null;mission=null;menu=null;uiMode=null;
        }else if(phase===1){ // hora, dinheiro, energia e procurado variam
          tod=14+i*.02;keys.KeyT=i>30;money=1234+Math.floor(i/15)*10;player.hp=100-i;player.gear.vest=true;player.armor=30+i*.5;wanted=i>30?1:0;heat=i;evade=i>40?2:0;
        }else if(phase===2){ // missão e contagem de tempo
          if(i===0)mission={def:{key:'hudQA',name:'Teste de HUD'},timed:true,timer:12,obj:'Vá até o destino',data:{}};
          mission.timer=12-i*.1;mission.obj=i>30?'Volte ao ponto de partida':'Vá até o destino';mission.timed=i<55;
        }else if(phase===3){ // informação de carro e nitro
          mission=null;player.car=car;car.speed=i>20?6+i*.1:0;car.nitroMax=4;car.nitro=4-i/20;
        }else if(phase===4){ // HUD quando loja está aberta
          uiMode='menu';menu={};money=1300+Math.floor(i/10);player.car=null;
        }else{ // fechar menu e corte de cena
          menu=null;uiMode=i<30?'cutscene':null;keys.KeyT=false;wanted=0;
        }
        aiming=phase===1&&i>=25&&i<40;obs.takeRecords();const begin=performance.now();updateHUD(1/60);(timing[phase]??=[]).push(performance.now()-begin);
        const mutations=obs.takeRecords();const summary=byPhase[phase]??={childList:0,characterData:0,attributes:0};
        for(const m of mutations){summary[m.type]++;if(m.type==='attributes'){const k=m.target.id+':'+m.attributeName;attrs[k]=(attrs[k]??0)+1;}}
        frames.push(sample());
      }
      obs.disconnect();
      return {initial,frames,byPhase,attrs,timing,finalSave:localStorage.getItem(saveKey),version:[...document.scripts].map(x=>x.src).find(x=>x.includes('/js/main.js'))};
    },{saveKey,save});
    r.errors=errors;assert.deepEqual(errors,[]);assert.equal(r.initial.save,save);assert.equal(r.finalSave,save);results[mode]=r;
    await c.close();
    console.log(mode,JSON.stringify({actors:r.initial.actors,peds:r.initial.peds,byPhase:r.byPhase,version:r.version,errors}));
  }
  const before=results.original,after=results.otimizado;
  assert.deepEqual(before.initial,after.initial);assert.deepEqual(before.frames,after.frames,'HUD difere');
  assert.match(after.version,/consolidacao-hud-1$/);
  const sum=(r,key)=>Object.values(r.byPhase).reduce((a,x)=>a+x[key],0);
  const a=sum(before,'attributes'),b=sum(after,'attributes');
  assert(a>0&&b<=a*.5,'redução de mutações inferior a 50%');
  assert.equal(sum(before,'childList'),sum(after,'childList'));
  assert.equal(before.attrs['cross:class'],360);assert.equal(after.attrs['cross:class'],2);
  const report={frames:360,actorCounts:{vehicles:before.initial.actors,peds:before.initial.peds},attributes:{antes:a,depois:b,reducaoPercentual:100*(1-b/a),alvos:{antes:before.attrs,depois:after.attrs}},childList:{antes:sum(before,'childList'),depois:sum(after,'childList')},byPhase:{antes:before.byPhase,depois:after.byPhase},htmlEquivalent:true,savePreserved:true,errors:0,hardware:'Chromium/SwiftShader, sem medição de FPS'};
  fs.writeFileSync(path.resolve(__dirname,'hud-dom-profile-result.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
