'use strict';
// NODE_PATH=... BROWSER_PATH=... node tests/cidade-viva-vila-fachadas.cjs <base> [piloto]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const roots=[path.resolve(process.argv[2]),path.resolve(process.argv[3]||path.join(__dirname,'..'))];
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const parts=decodeURIComponent(new URL(req.url,'http://localhost').pathname).split('/');
    const root=roots[Number(parts[1])],file=root&&path.resolve(root,parts.slice(2).join('/')||'index.html');
    if(!file?.startsWith(root+path.sep))return res.writeHead(403).end();
    try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.glb':'model/gltf-binary'}[path.extname(file)]||'application/octet-stream');
      res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
  }).listen(0,'127.0.0.1');
  await new Promise(r=>server.on('listening',r));let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    const summary=[];
    for(const seed of [20261210,4193]){
      const results=[];
      for(const k of [0,1]){
        const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
        page.on('pageerror',e=>errors.push(String(e)));
        try{
          await page.addInitScript(({s,save})=>{
            localStorage.setItem('santaesperanca_save_v1',JSON.stringify(save));
            Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
            window.requestAnimationFrame=()=>0;
          },{s:seed,save:{map:'vila',story:20,money:147,tod:13,sideDone:{}}});
          await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
          await page.goto('http://127.0.0.1:'+server.address().port+'/'+k+'/',{waitUntil:'domcontentloaded',timeout:90000});
          await page.waitForFunction(()=>window.__game,null,{timeout:90000});
          const key=await page.evaluate(()=>{
            HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();
            return localStorage.getItem(SAVE_KEY);
          });
          await page.locator('#btnCont').click();
          const data=await page.evaluate(()=>{
            const g=mapGroups.vila,mesh=g.getObjectByName('Vila: fachadas pintadas'),detail=g.getObjectByName('Vila: peitoris e coroamentos');
            const lots=mesh?.userData.lots||[];
            const valid=lots.every(l=>colliders.some(c=>Math.abs(c.minX-(l.x-l.w/2))<1e-8&&Math.abs(c.maxX-(l.x+l.w/2))<1e-8&&
              Math.abs((l.face===-1?c.minZ:c.maxZ)-(VZ+l.z))<1e-8&&Math.abs(c.maxZ-c.minZ-l.d)<1e-8));
            const geometryInfo=[mesh,detail].filter(Boolean).map(m=>({z:m.position.z,local:m.geometry.boundingBox.min.z>=1&&m.geometry.boundingBox.max.z<=41,cosmetic:!solid.includes(m),triangles:m.geometry.attributes.position.count/3}));
            const original=player.pos.clone();
            const position=[curMap,original.x,original.y,original.z,story,money];
            // A mesma caminhada do jogador, em passos normais de update.
            camYaw=Math.PI/2;lastMouse=T;keys.KeyW=true;
            for(let i=0;i<35;i++){T+=1/60;updatePlayer(1/60);}
            keys.KeyW=false;
            const walk=player.pos.toArray();
            player.pos.copy(original);
            const doors=DOORS.map(d=>[d.id,d.x,d.z]);
            const layout=colliders.map(c=>[c.minX,c.maxX,c.minZ,c.maxZ]);
            return {lots,valid,geometryInfo,game:{layout,doors,travel:TRAVEL,position,walk,cover:COVER_ITEMS.length,saved:localStorage.getItem(SAVE_KEY)}};
          });
          assert.equal(data.game.position[0],'vila','Continuar deve carregar Vila Aurora');
          assert.equal(data.game.saved,key,'O save sintético não pode ser modificado pelo piloto');
          assert(data.valid&&data.geometryInfo.every(g=>g.z===6000&&g.local&&g.cosmetic));
          if(k)assert(data.lots.length>=5&&new Set(data.lots.map(l=>l.h)).size>=2&&new Set(data.lots.map(l=>l.face)).size===2);
          else assert.equal(data.lots.length,0);
          data.views=[];
          for(const [label,sx,sy,sz,tx,ty,tz] of [
            ['avenida',24,3.8,14.2,33.4,2.5,29],['casa-e-predio',34.2,2.05,15.3,29.5,2.8,28],['lado-do-zeca',-17,2.4,25,-15,2.7,12]
          ]){
            const view=await page.evaluate(([sx,sy,sz,tx,ty,tz])=>{
              __game.setTime(13);__game.setWeather(0);padShutter.visible=false;
              for(const v of vehicles)if(v.group)v.group.visible=false;
              for(const el of document.querySelectorAll('body > *'))if(el!==renderer.domElement)el.style.display='none';
              renderer.setPixelRatio(1);renderer.setSize(1280,720,false);camera.aspect=1280/720;camera.updateProjectionMatrix();
              camera.position.set(sx,sy,VZ+sz);camera.lookAt(tx,ty,VZ+tz);
              renderer.render(scene,camera);
              const stat=()=>[renderer.info.render.calls,renderer.info.render.triangles];
              const rendered=stat(),art=mapGroups.vila.children.filter(m=>m.name.startsWith('Vila: '));
              for(const m of art)m.visible=false;
              renderer.render(scene,camera);
              const without=stat();
              for(const m of art)m.visible=true;
              renderer.render(scene,camera);
              return {calls:rendered[0],triangles:rendered[1],artDelta:rendered.map((n,i)=>n-without[i])};
            },[sx,sy,sz,tx,ty,tz]);
            data.views.push({label,...view});
            if(seed===20261210)await page.screenshot({path:path.join(out,(k?'depois-':'antes-')+label+'.png')});
          }
          assert.deepEqual(errors,[]);results.push(data);
        }finally{await page.close();}
      }
      const [base,pilot]=results;
      assert.deepEqual(base.game,pilot.game,'A arte não pode alterar colisão, cobertura, portas, deslocamento, viagens ou save');
      const views=pilot.views.map((v,i)=>({label:v.label,before:base.views[i],after:v,delta:[v.calls-base.views[i].calls,v.triangles-base.views[i].triangles,v.artDelta]}));
      const row={seed,lots:pilot.lots,geometryInfo:pilot.geometryInfo,views,colliders:pilot.game.layout.length,doors:pilot.game.doors.length};
      summary.push(row);console.log(JSON.stringify(row));
    }
    fs.writeFileSync(path.join(out,'fachadas-vila.json'),JSON.stringify(summary,null,2));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
