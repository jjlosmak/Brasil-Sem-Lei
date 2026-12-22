'use strict';
// NODE_PATH=... BROWSER_PATH=... node tests/cidade-viva-vila-piso.cjs <base> [piloto]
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
            const g=mapGroups.vila,geometryInfo=g.children.filter(m=>m.name.startsWith('Vila piso:')).map(m=>({name:m.name,z:m.position.z,
              cosmetic:!solid.includes(m),triangles:(m.geometry.index?.count||m.geometry.attributes.position.count)/3}));
            const local=TERR.holes.filter(f=>f.z>=VZ+14&&f.z<=VZ+26&&Math.abs(f.x)>=5.9&&Math.abs(f.x)<=48);
            const surface=local.map(f=>[f.x,f.z,terrOffset(f.x,f.z),groundY(f.x,f.z),ruaSurface(f.x,f.z),trafficRoad(f.x,f.z),[13.98,14.02,25.98,26.02].map(d=>trafficRoad(f.x,VZ+d))]);
            const valid=local.length===4 && surface.every(p=>p[2]<0&&p[4]==='asfalto'&&p[5]===true&&p[6].join(',')==='false,true,true,false');
            __game.setWeather(2);terrWeather(36);
            const wetCase={puddles:TERR.puddles.filter(m=>m.visible).length,opacity:TERR.puddleMat.opacity,
              pavement:MAT.asphalt.color.r,lamp:MAT.lamp.emissiveIntensity};
            const sharedWet=geometryInfo.length===0||['Vila piso: asfalto','Vila piso: buracos rasos']
              .every(name=>g.getObjectByName(name).material.color===MAT.asphalt.color);
            __game.setWeather(0);terrWeather(120);
            if(!sharedWet||wetCase.puddles===0||wetCase.opacity<=0||TERR.puddles.some(m=>m.visible))throw Error('Piso e poças devem manter o ciclo de chuva.');
            const lighting=lampPos.map(a=>[...a]);
            const imperfeicoes=TERR.feats.map(f=>[f.t,f.x,f.z,f.d,f.h]);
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
            return {valid,geometryInfo,game:{layout,doors,travel:TRAVEL,position,walk,lighting,wetCase,imperfeicoes,surface,cover:COVER_ITEMS.length,saved:localStorage.getItem(SAVE_KEY)}};
          });
          assert.equal(data.game.position[0],'vila','Continuar deve carregar Vila Aurora');
          assert.equal(data.game.saved,key,'O save sintético não pode ser modificado pelo piloto');
          assert(data.valid&&data.geometryInfo.every(g=>g.z===6000&&g.cosmetic),JSON.stringify(data.game.surface));
          assert.equal(data.geometryInfo.length,k?4:0);
          data.views=[];
          for(const [label,sx,sy,sz,tx,ty,tz] of [
            ['padaria',-13,3.3,15.3,-29,2,25.7],['calçada',27,2.45,19.8,39,1.9,27],['buracos',34.6,2.15,21.5,29.4,.02,20.4]
          ]){
            const view=await page.evaluate(([sx,sy,sz,tx,ty,tz])=>{
              __game.setTime(13);__game.setWeather(0);padShutter.visible=false;
              for(const v of vehicles)if(v.group)v.group.visible=false;
              for(const el of document.querySelectorAll('body > *'))if(el!==renderer.domElement)el.style.display='none';
              renderer.setPixelRatio(1);renderer.setSize(1280,720,false);camera.aspect=1280/720;camera.updateProjectionMatrix();
              camera.position.set(sx,sy,VZ+sz);camera.lookAt(tx,ty,VZ+tz);
              renderer.render(scene,camera);
              const stat=()=>[renderer.info.render.calls,renderer.info.render.triangles];
              const rendered=stat(),art=mapGroups.vila.children.filter(m=>m.name.startsWith('Vila piso:'));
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
      const row={seed,holes:pilot.game.surface,geometryInfo:pilot.geometryInfo,views,colliders:pilot.game.layout.length,doors:pilot.game.doors.length};
      summary.push(row);console.log(JSON.stringify(row));
    }
    fs.writeFileSync(path.join(out,'piso-vila.json'),JSON.stringify(summary,null,2));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
