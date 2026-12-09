'use strict';
// Regressão do acesso a pé da rodoviária e do retorno do desembarque.
const assert = require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'porto-rodoviaria-'+seed;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{const type={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
      res.setHeader('Content-Type',type[path.extname(file)]||'application/octet-stream');
      res.end(fs.readFileSync(file));
    }catch(e){res.writeHead(404).end(String(e));}
  }).listen(0,'127.0.0.1');
  await new Promise(r=>server.on('listening',r));
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),
      args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    const page=await browser.newPage({viewport:{width:1060,height:720}}),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;},seed);
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await page.waitForFunction(()=>window.__game,null,{timeout:90000});
    const result=await page.evaluate(()=>{
      setMap('porto');started=true;$('title').style.display='none';
      const {arriveFoot:spawn,rodov:marker}=MAPS.porto;
      const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
      const candidates=TRAVEL.filter(t=>t.map==='porto'&&!t.car);
      const travel=candidates.find(t=>distance(t,marker)<2);
      const coastal=candidates.find(t=>distance(t,spawn)<4);
      if(!spawn||!marker||!travel||!coastal||travel===coastal)throw Error('Âncoras não encontradas');
      const staticState=JSON.stringify({colliders,travel:TRAVEL,spawn,marker});
      const blocked=(x,z,r=.349)=>colliders.some(b=>x>b.minX-r&&x<b.maxX+r&&
        z>b.minZ-r&&z<b.maxZ+r&&circleAABB(x,z,r,b));
      const road=(x,z,r=.35)=>Boolean(trafficRoad(x,z))||Array.from({length:16},(_,i)=>i*Math.PI/8)
        .some(a=>trafficRoad(x+r*Math.cos(a),z+r*Math.sin(a)));
      const position=()=>[+player.pos.x.toFixed(4),+player.pos.z.toFixed(4)];
      const prompt=()=>getInteraction()?.label??null;
      const place=(x,z)=>{player.pos.set(x,groundY(x,z),z);player.vel.set(0,0,0);player.onGround=true;};
      const sample=(x,z)=>{place(x,z);return {x,z,centerRoad:Boolean(trafficRoad(x,z)),road:road(x,z),blocked:blocked(x,z),label:prompt()};};
      function walk(from,to){
        place(...from);
        let lane=0,overlap=0,frames=0,maxStep=0,minDist=Infinity;
        const labels=new Set();
        keys.KeyW=true;
        try{
          for(;frames<400;frames++){
            const x=player.pos.x,z=player.pos.z,dx=to[0]-x,dz=to[1]-z;
            minDist=Math.min(minDist,Math.hypot(dx,dz));
            if(Math.hypot(dx,dz)<.10)break;
            camYaw=Math.atan2(-dx,-dz);lastMouse=T;
            updatePlayer(1/60);
            maxStep=Math.max(maxStep,Math.hypot(player.pos.x-x,player.pos.z-z));
            lane+=Number(road(player.pos.x,player.pos.z));
            overlap+=Number(blocked(player.pos.x,player.pos.z));
            labels.add(prompt());
          }
        }finally{keys.KeyW=false;}
        return {from,to,at:position(),arrived:minDist<.10,frames,lane,overlap,maxStep,labels:[...labels]};
      }
      const atTravel=sample(travel.x,travel.z),atSpawn=sample(spawn.x,spawn.z),atMarker=sample(marker.x,marker.z);
      const paths={
        west:walk([travel.x-6,travel.z],[travel.x,travel.z]),
        east:walk([travel.x+6,travel.z],[travel.x,travel.z]),
        travelToHall:walk([travel.x,travel.z],[marker.x,marker.z+7]),
        hallToTravel:walk([marker.x,marker.z+7],[travel.x,travel.z]),
        arrivedToCoastal:walk([spawn.x,spawn.z],[coastal.x,coastal.z]),
      };
      const roadControls=Array.from({length:9},(_,i)=>sample(travel.x,travel.z-1-i*.25))
        .filter(s=>s.road);
      // Varre uma janela fixa, que também cobre integralmente o raio anterior (2,6).
      // A margem extra de 5 cm testa o entorno entre as amostras, além do corpo de 35 cm.
      const footprint={samples:0,prompt:0,roadPrompt:0,bufferPrompt:0,firstRoad:null};
      for(let ix=-54;ix<=54;ix++)for(let iz=-54;iz<=54;iz++){
        const x=travel.x+ix*.05,z=travel.z+iz*.05;
        place(x,z);footprint.samples++;
        if(!prompt()?.includes('Comprar passagem de ônibus'))continue;
        footprint.prompt++;
        if(road(x,z)){
          footprint.roadPrompt++;
          footprint.firstRoad??={x,z};
        }
        if(road(x,z,.40))footprint.bufferPrompt++;
      }
      const spawnGap=+distance(spawn,marker).toFixed(3);
      const atCoastal=sample(coastal.x,coastal.z);
      return {spawn,marker,travel,coastal,atTravel,atSpawn,atMarker,atCoastal,spawnGap,paths,roadControls,footprint,
        staticBaseline:JSON.stringify({colliders,travel:TRAVEL.map(t=>t===travel?{...t,r:null}:t),spawn,marker}),
        preserved:staticState===JSON.stringify({colliders,travel:TRAVEL,spawn,marker}),saveKeys:Object.keys(localStorage)};
    });
    result.staticSignature=createHash('sha256').update(result.staticBaseline).digest('hex');
    delete result.staticBaseline;
    assert.deepEqual(errors,[]);assert.deepEqual(result.saveKeys,[]);assert.equal(result.preserved,true);
    const ticket='Comprar passagem de ônibus';
    for(const q of [result.atTravel,result.atMarker]){
      assert(!q.road&&!q.blocked&&q.label?.includes(ticket),JSON.stringify(q));
    }
    for(const name of ['west','east','travelToHall','hallToTravel']){
      const q=result.paths[name];assert(q.arrived&&q.lane+q.overlap===0&&q.labels.some(l=>l?.includes(ticket)),JSON.stringify(q));
    }
    assert(result.roadControls.some(q=>!q.label),'A contraprova precisa atravessar pista e sair do raio da passagem');
    const c=result.paths.arrivedToCoastal;assert(c.arrived&&c.lane+c.overlap===0&&c.labels.some(l=>l?.includes(ticket)),JSON.stringify(c));
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    assert(result.footprint.prompt>0,'A varredura precisa encontrar o prompt na calçada');
    if(process.env.BSL_CV_EXPECT_NO_ROAD_PROMPT!=='0'){
      assert(!result.roadControls.some(q=>q.road&&q.label?.includes(ticket)),'Prompt de passagem alcança a pista');
      assert.equal(result.footprint.roadPrompt,0,JSON.stringify(result.footprint));
      assert.equal(result.footprint.bufferPrompt,0,'Folga amostrada de 5 cm até a pista');
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
