'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const origins=new Map();
function serve(dir){
  const server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://localhost'),f=path.resolve(dir,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
    if(!f.startsWith(dir+path.sep))return res.writeHead(403).end();
    try{
      const content=fs.readFileSync(f);
      res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg'}[path.extname(f)]||'application/octet-stream');
      res.end(content);
    }catch(e){res.writeHead(404).end(String(e));}
  }).listen(0,'127.0.0.1');
  return new Promise(r=>server.once('listening',()=>{const url='http://127.0.0.1:'+server.address().port;origins.set(url,server);r(url);}));
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const url=await serve(root);
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),
      args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    async function run(seed,enabled){
      const page=await browser.newPage({viewport:{width:1000,height:720}}),errors=[];
      page.on('pageerror',e=>errors.push(String(e)));
      try{
        await page.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;},seed);
        await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
        await page.goto(url+(enabled?'/?cv-vila=casa-piloto':'/'),{waitUntil:'domcontentloaded',timeout:90000});
        await page.waitForFunction(()=>window.__game,null,{timeout:90000});
        await page.evaluate(()=>{
          started=true;story=STORY.length;paused=false;uiMode=null;setMap('vila');$('title').style.display='none';
          const x=102.86706803087145,z=VZ+28-1.05;
          player.pos.set(x,.15,z-1.4);player.vel.set(0,0,0);player.onGround=true;
          player.group.rotation.y=Math.PI;camYaw=Math.PI;camPitch=.18;camInit=false;
          __game.setTime(13);__game.setWeather(0);renderer.setPixelRatio(1);renderer.setSize(1000,720,false);
        });
        const frame=async (count=1,pic=null)=>page.evaluate(([count,pic])=>{
          // Fixed clock and substeps only for determinism. Last frame uses the normal loop,
          // controller, occlusion raycast, minimap and HUD, not a replacement camera.
          for(let i=1;i<count;i++){T+=1/60;step(1/60);updateCamera(1/60);}
          loop(last+1000/60);
          const r=INTERIORS[indoor],p=player.pos,c=camera.position;
          const chest=new THREE.Vector3(p.x,p.y+1.45,p.z),projected=chest.clone().project(camera);
          const delta=chest.clone().sub(c),ray=new THREE.Raycaster(c,delta.clone().normalize(),.01,delta.length()-.04);
          const opaque=r?ray.intersectObjects(r.g.children,false).filter(h=>!h.object.material?.transparent&&!h.object.material?.isMeshBasicMaterial):[];
          const point=v=>v.toArray().map(n=>+n.toFixed(4));
          return {prompt:$('prompt').textContent,shown:getComputedStyle($('prompt')).display!=='none',hud:+getComputedStyle($('hud')).opacity,
            indoor,pos:point(p),cam:point(c),local:r?[+(p.x-r.ox+2.75).toFixed(3),+(r.oz+3.75-p.z).toFixed(3)]:null,
            ndc:point(projected),cameraInside:!r||Math.abs(c.x-r.ox)<2.75&&Math.abs(c.z-r.oz)<3.75&&c.y>.15&&c.y<2.8,
            blocked:opaque.map(h=>[...point(h.point),+h.distance.toFixed(3)]),
            image:pic?renderer.domElement.toDataURL('image/png').split(',')[1]:null};
        },[count,Boolean(pic)]).then(data=>{
          if(pic&&data.image)fs.writeFileSync(path.join(out,`cv0-v2c-${seed}-${pic}.png`),Buffer.from(data.image,'base64'));
          delete data.image;return data;
        });
        async function walk(key,n,label){await page.keyboard.down(key);try{return await frame(n,label);}finally{await page.keyboard.up(key);}}
        const before=await frame();
        const door=await walk('w',24,enabled?'calcada':null);
        assert(!before.prompt.includes('Casa piloto'));
        assert.equal(door.prompt.includes('Casa piloto'),enabled);
        await page.keyboard.press('e');
        if(!enabled){assert.equal((await frame()).indoor,null);assert.deepEqual(errors,[]);return {before,door};}
        await page.waitForFunction(()=>indoor==='cv_vila_residencia'&&!uiMode,null,{timeout:3000,polling:45});
        const entry=await frame(2,'entrada');
        const orient=async yaw=>page.evaluate(y=>{camYaw=y;lastMouse=T;player.vel.set(0,0,0);},yaw);
        // From the entry, move left to the bedroom door, then walk through it.
        const left=await walk('a',21);
        await orient(0);
        const room=await walk('w',48,'quarto');
        const orbit={};for(const [label,yaw] of [['diagonal',.75],['lateral',Math.PI/2],['retrospecto',-.75]]){
          await orient(yaw);orbit[label]=await frame(24,label);
        }
        // Walk back through the same opening to the living room, then to the exit disc.
        await orient(0);
        const back=await walk('s',48);
        await orient(0);
        const centered=await walk('d',21);
        await orient(0);
        const exit=await walk('s',12,'saida');
        assert.equal(entry.hud,1);assert(entry.shown&&entry.prompt.includes('Sair'));
        assert(room.local[1]>4.4&&room.local[0]<2.25,JSON.stringify({left,room}));
        assert(exit.shown&&exit.prompt.includes('Sair'),JSON.stringify({back,centered,exit}));
        await page.keyboard.press('e');
        await page.waitForFunction(()=>!indoor&&!uiMode,null,{timeout:3000,polling:45});
        const outside=await frame(2,'retorno');
        assert(outside.shown&&outside.prompt.includes('Casa piloto'));
        assert(Math.abs(outside.pos[0]-102.867068)<.001&&Math.abs(outside.pos[2]-6026.95)<.001);
        assert.deepEqual(errors,[]);
        return {before,door,entry,left,room,...orbit,back,centered,exit,outside};
      }finally{await page.close();}
    }
    const report={seed07:await run(20261207,true),seed08:await run(20261208,true),off:await run(20261207,false)};
    fs.writeFileSync(path.join(out,'cv0-v2c.json'),JSON.stringify(report,null,2)+'\n');
    for(const label of ['seed07','seed08'])console.log(label,JSON.stringify(Object.fromEntries(Object.entries(report[label]).map(([k,v])=>[k,[v.local,v.cameraInside,v.blocked.length,v.ndc]]))));
    if(process.env.BSL_CV_DIAG!=='1')for(const label of ['seed07','seed08'])for(const point of ['entry','left','room','diagonal','lateral','retrospecto','back','centered','exit']){
      const v=report[label][point];
      assert(v.cameraInside&&v.blocked.length===0&&v.ndc.slice(0,2).every(n=>Math.abs(n)<.98),`${label} ${point}: ${JSON.stringify(v)}`);
    }
  }finally{await browser?.close();for(const server of origins.values())server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
