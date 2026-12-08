'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const base=path.resolve(process.argv[3]||root);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const origins=new Map();
function serve(dir,alternate=false){
  const server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://localhost'),f=path.resolve(dir,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
    if(!f.startsWith(dir+path.sep))return res.writeHead(403).end();
    try{
      const content=fs.readFileSync(f);
      res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg'}[path.extname(f)]||'application/octet-stream');
      if(alternate&&u.pathname==='/js/maps.js'){
        const source=content.toString(),tag='function buildVila(){';
        assert.equal(source.split(tag).length,2);
        res.end(source.replace(tag,tag+'seed=20261208;'));
      }else res.end(content);
    }catch(e){res.writeHead(404).end(String(e));}
  }).listen(0,'127.0.0.1');
  return new Promise(r=>server.once('listening',()=>{const url='http://127.0.0.1:'+server.address().port;origins.set(url,server);r(url);}));
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const url=await serve(root), ref=await serve(base),alt=await serve(root,true);
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),
      args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    async function run(origin,query,seed,shouldEnter,pics=false){
      const page=await browser.newPage({viewport:{width:1000,height:720}}),errors=[];
      page.on('pageerror',e=>errors.push(String(e)));
      try{
        await page.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;},seed);
        await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
        await page.goto(origin+query,{waitUntil:'domcontentloaded',timeout:90000});
        await page.waitForFunction(()=>window.__game,null,{timeout:90000});
        const start=await page.evaluate(()=>{
          started=true;paused=false;uiMode=null;setMap('vila');
          const x=102.86706803087145,z=VZ+28-1.05,id='cv_vila_residencia';
          const state={
            rooms:Object.keys(INTERIORS).filter(k=>k!==id),
            boxes:colliders.filter(b=>b.minX<2990||b.minZ<735||b.maxZ>745),
            peds:peds.map(p=>[p.pos.x,p.pos.z,p.role]),vehicles:vehicles.map(v=>[v.pos.x,v.pos.z,v.type]),
            doors:DOORS.map(d=>d.id),plots:vilaRects,map:MAPS.vila
          };
          player.pos.set(x,.15,z-2);const fromRoad=getInteraction()?.label??null;
          player.pos.set(x+1.5,.15,z);const atNeighbor=getInteraction()?.label??null;
          player.pos.set(x,.15,z);player.vel.set(0,0,0);
          const atDoor=getInteraction()?.label??null;
          const car=player.car;player.car={pos:player.pos};const inCar=getInteraction()?.label??null;player.car=car;
          return {state,fromRoad,atNeighbor,atDoor,inCar,room:Boolean(INTERIORS[id]),initialStorage:Object.keys(localStorage)};
        });
        assert.deepEqual(start.initialStorage,[]);assert(![start.fromRoad,start.atNeighbor,start.inCar].some(s=>s?.includes('Casa piloto')));
        assert.equal(start.room,shouldEnter);
        assert.equal(Boolean(start.atDoor?.includes('Casa piloto')),shouldEnter);
        await page.keyboard.press('e');
        if(shouldEnter)await page.waitForFunction(()=>indoor==='cv_vila_residencia'&&!uiMode,null,{timeout:3000,polling:40});
        const route=await page.evaluate(pics=>{
          if(!indoor)return null;
          const R=INTERIORS[indoor], x=102.86706803087145, roadZ=VZ+28-1.05;
          const local=(a,b)=>({x:R.ox+a-2.75,z:R.oz+3.75-b});
          const clear=({x,z})=>!colliders.some(o=>circleAABB(x,z,.35,o));
          const place=(a,b)=>{const p=local(a,b);player.pos.set(p.x,.15,p.z);player.vel.set(0,0,0);player.onGround=true;};
          const W=110,D=150,step=.05,r=.35;
          const queue=[],visited=new Set();
          const visit=(a,b)=>{
            const k=a*(D+1)+b;if(a*step<r||a*step>5.5-r||b*step<r||b*step>7.5-r||visited.has(k)||!clear(local(a*step,b*step)))return;
            visited.add(k);queue.push([a,b]);
          };
          visit(55,11);
          for(let i=0;i<queue.length;i++){const [a,b]=queue[i];for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])visit(a+u,b+v);}
          const points={entrada:[2.75,.55],sala:[1.45,2.1],cozinha:[4.4,1.7],quarto:[1.63,4.65],cama:[2.2,6.1],
            banheiro:[3.9,4.7],vaso:[4,6.5],pia:[4.15,5.15]};
          const reachable=Object.fromEntries(Object.entries(points).map(([k,[a,b]])=>[k,visited.has(Math.round(a/step)*(D+1)+Math.round(b/step))]));
          const walk=a=>{
            place(a,3.29);camYaw=0;keys.KeyW=true;
            for(let i=0;i<36;i++)updatePlayer(1/60);
            keys.KeyW=false;
            return +(R.oz+3.75-player.pos.z).toFixed(3);
          };
          const walked={quarto:walk(1.625),banheiro:walk(3.9),parede:walk(2.75)};
          const boxes=colliders.filter(b=>b.minX>2990&&b.minZ>735&&b.maxZ<745);
          const spawn=R.spawn, fit={wallU:Math.max(...boxes.map(b=>b.maxX))-Math.min(...boxes.map(b=>b.minX)),
            wallV:Math.max(...boxes.map(b=>b.maxZ))-Math.min(...boxes.map(b=>b.minZ)),ceiling:R.h-.15,doorHead:2.28-.15};
          const pictures={};
          if(pics){
            renderer.setPixelRatio(1);renderer.setSize(1000,720,false);__game.setTime(13);__game.setWeather(0);
            for(const [label,eye,aim] of [
              ['sala',[R.ox-1.45,2.13,R.oz+3.22],[R.ox+.75,1.29,R.oz-.55]],
              ['quarto',[R.ox+.1,2.11,R.oz-.98],[R.ox-1.45,.93,R.oz-2.90]]
            ]){
              const c=new THREE.PerspectiveCamera(65,1000/720,.04,30);
              c.position.set(...eye);c.lookAt(...aim);renderizarMundo(c,false);
              pictures[label]=renderer.domElement.toDataURL('image/png').split(',')[1];
            }
          }
          player.pos.set(R.exit.x,.15,R.exit.z);
          saveGame(true);const save=readSave(),saveKeys=Object.keys(localStorage);
          return {reachable,walked,fit,spawnClear:clear(spawn),returnPoint:[indoorReturn.x,indoorReturn.z],
            saveKeys,savedMap:save?.map,savesPilot:JSON.stringify(save).includes(R.id),pictures};
        },pics);
        if(shouldEnter){
          assert(route);assert(route.spawnClear);assert(Object.values(route.reachable).every(Boolean));
          assert(route.walked.quarto>4.47&&route.walked.banheiro>4.47&&route.walked.parede<3.67,JSON.stringify(route.walked));
          assert(Math.abs(route.fit.wallU-6)<1e-8&&Math.abs(route.fit.wallV-8)<1e-8);
          assert(route.fit.ceiling>=2.64&&route.fit.doorHead>2.07);
          assert.deepEqual(route.saveKeys,['santaesperanca_save_v1']);assert.equal(route.savedMap,'vila');assert(!route.savesPilot);
          await page.keyboard.press('e');
          await page.waitForFunction(()=>!indoor&&!uiMode,null,{timeout:3000,polling:40});
          const ret=await page.evaluate(()=>({at:[player.pos.x,player.pos.z],
            streetFree:!trafficRoad(player.pos.x,player.pos.z)&&!colliders.some(b=>circleAABB(player.pos.x,player.pos.z,.35,b))}));
          assert.deepEqual(ret,{at:route.returnPoint,streetFree:true});
          await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:90000});
          await page.waitForFunction(()=>window.__game,null,{timeout:90000});
          route.restoredWithoutFlag=await page.evaluate(()=>{
            const saved=readSave();if(!saved)return false;
            applySave(saved);
            return !indoor&&!INTERIORS.cv_vila_residencia&&curMap==='vila';
          });
          assert(route.restoredWithoutFlag,'save do piloto precisa carregar fora da prévia');
          for(const [k,v] of Object.entries(route.pictures))fs.writeFileSync(path.join(out,'cv0-v2b-'+k+'.png'),Buffer.from(v,'base64'));
          delete route.pictures;
        }else assert.equal(route,null);
        assert.deepEqual(errors,[]);
        return {start,route};
      }finally{await page.close();}
    }
    const [s07,base07,off07]=await Promise.all([
      run(url,'/?cv-vila=casa-piloto',20261207,true,true),run(ref,'/',20261207,false),run(url,'/',20261207,false)
    ]);
    assert.deepEqual(s07.start.state,base07.start.state);assert.deepEqual(off07.start,base07.start);
    const [s08,negative]=await Promise.all([run(url,'/?cv-vila=casa-piloto',20261208,true),
      run(alt,'/?cv-vila=casa-piloto',20261207,false)]);
    let art=null;
    if(process.env.BSL_CV_COLCHA==='1'){
      async function sampleArt(params,block=false,picture=false){
        const page=await browser.newPage({viewport:{width:1000,height:720}}),errors=[];
        page.on('pageerror',e=>errors.push(String(e)));
        try{
          await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
          await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
          const hits=[];
          page.on('request',r=>{if(r.url().endsWith('/vila-colcha.png'))hits.push(r.url());});
          if(block)await page.route('**/vila-colcha.png',r=>r.abort());
          await page.goto(url+'/?'+params,{waitUntil:'networkidle',timeout:90000});
          await page.waitForFunction(()=>Boolean(window.__game),null,{timeout:90000,polling:100});
          if(!block&&params.includes('cv-vila=')&&params.includes('cv-arte='))await page.waitForFunction(()=>
            INTERIORS.cv_vila_residencia?.g.getObjectByName('Vila piloto: colcha')?.material?.name?.includes('Blender'),
            null,{timeout:15000,polling:80});
          const snapshot=await page.evaluate(()=>{
            const R=INTERIORS.cv_vila_residencia,mesh=R?.g.getObjectByName('Vila piloto: colcha');
            return {room:!!R,material:mesh?.material?.name||'',size:mesh?.material?.map?.image?.width||0,
              nearest:mesh?.material?.map?.magFilter===THREE.NearestFilter,
              geo:mesh?[mesh.geometry.parameters,mesh.position.toArray()]:null,colliders:colliders.length};
          });
          if(picture){
            const png=await page.evaluate(()=>{
            const R=INTERIORS.cv_vila_residencia;
            R.g.visible=true;player.group.visible=false;
            renderer.setPixelRatio(1);renderer.setSize(1000,720,false);__game.setTime(13);__game.setWeather(0);
            const c=new THREE.PerspectiveCamera(57,1000/720,.04,30);
            c.position.set(R.ox+.12,2.08,R.oz-.98);c.lookAt(R.ox-1.63,.59,R.oz-2.43);renderizarMundo(c,false);
            return renderer.domElement.toDataURL('image/png').split(',')[1];
            });
            fs.writeFileSync(path.join(out,'vila-colcha-'+(snapshot.size===128?'depois':'antes')+'.png'),Buffer.from(png,'base64'));
          }
          assert.deepEqual(errors,[]);
          return {...snapshot,hits:hits.length};
        }finally{await page.close();}
      }
      const flag='cv-vila=casa-piloto&cv-arte=colcha-blender';
      // Não medir sob quatro contextos de renderização em disputa.
      const plain=await sampleArt('cv-vila=casa-piloto',false,true);
      const styled=await sampleArt(flag,false,true);
      const fallback=await sampleArt(flag,true);
      const off=await sampleArt('cv-arte=colcha-blender');
      assert(styled.size===128&&styled.nearest&&styled.material.includes('Blender'));
      assert.deepEqual(styled.geo,plain.geo);assert.equal(styled.colliders,plain.colliders);
      assert.deepEqual(fallback,{...plain,hits:1});assert.equal(styled.hits,1);
      assert(!off.room&&off.hits===0&&plain.hits===0);
      assert.notDeepEqual(fs.readFileSync(path.join(out,'vila-colcha-antes.png')),fs.readFileSync(path.join(out,'vila-colcha-depois.png')));
      art={plain,styled,fallback,off};
    }
    const report={seed07:s07.route,seed08:s08.route,baseOffEqual:true,regionalNegative:!negative.start.room,worldBoxes:s07.start.state.boxes.length,art};
    fs.writeFileSync(path.join(out,'cv0-v2b.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify(report));
  }finally{await browser?.close();for(const server of origins.values())server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
