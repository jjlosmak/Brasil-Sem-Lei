'use strict';
const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1'),f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
  if(!f.startsWith(root+path.sep))return res.writeHead(403).end();
  try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.glb':'model/gltf-binary','.ogg':'audio/ogg'}[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}
});
(async()=>{
 const {chromium}=require(process.env.BSL_PLAYWRIGHT||'playwright');
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); let browser;
 try {
  browser=await chromium.launch({headless:true,channel:'msedge',args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--ignore-gpu-blocklist']});
  const gpu=await (await browser.newBrowserCDPSession()).send('SystemInfo.getInfo');
  const browserGpu=gpu.gpu.auxAttributes?.glRenderer||'';
  console.log('GPU',browserGpu);
  assert(/RTX\s*5060/i.test(browserGpu)&&!/SwiftShader|WARP|Microsoft Basic Render/i.test(browserGpu),'A RTX 5060 nao aparece como renderer do navegador');
  const result=[];
  for(const enabled of [false,true,true,false]){
    const page=await browser.newPage({viewport:{width:1440,height:693},deviceScaleFactor:1}); const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    try {
      await page.addInitScript(()=>{let s=20261209; Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);});
      await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js',{paths:[root,__dirname]}),contentType:'text/javascript'}));
      await page.goto('http://127.0.0.1:'+server.address().port+'/?cv-casa=1'+(enabled?'&cv-marta=detalhe-glb':''),{waitUntil:'domcontentloaded',timeout:45000});
      await page.waitForFunction(()=>Boolean(window.__game),null,{timeout:35000,polling:100});
      await page.evaluate(()=>{
        started=true;paused=false;uiMode=null;setMap('vila');const d=DOORS.filter(d=>d.id==='marta_house')[1];player.pos.set(d.x,.15,d.z);player.vel.set(0,0,0);
      });
      await page.keyboard.press('e');
      await page.waitForFunction(()=>indoor==='marta_house'&&!uiMode,null,{timeout:5000,polling:50});
      if(enabled)await page.waitForFunction(()=>Boolean(INTERIORS.marta_house?.g.getObjectByName('Marta: detalhes Blender')),null,{timeout:15000,polling:100});
      const scene=await page.evaluate(()=>{
        const r=INTERIORS[indoor];
        player.pos.set(r.ox-2.2,.15,r.oz+.3);player.vel.set(0,0,0);player.onGround=true;
        __game.setCam(.2,.24);__game.setTime(13);__game.setWeather(0);
        const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
        return {gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,
          bounds:[renderer.domElement.width,renderer.domElement.height],
          imported:Boolean(r.g.getObjectByName('Marta: detalhes Blender'))};
      });
      assert.equal(scene.imported,enabled);
      assert(!scene.gpu||(/RTX\s*5060/i.test(scene.gpu)&&!/SwiftShader|WARP/i.test(scene.gpu)),'Contexto WebGL nao usa a RTX');
      console.log('CENA',JSON.stringify(scene));
      const sample=await page.evaluate(()=>new Promise(resolve=>{
        const room=INTERIORS[indoor];
        const route=[[-2.2,-.6,.2],[3.7,-.35,-.31],[4.05,.85,2.43],[-5.9,-3.10,-.46],[-2,-3.20,.12]];
        const start=performance.now(), frames=[];let last=null,angle=-1;

        function frame(now){
          const t=now-start,i=Math.min(route.length-1,Math.max(0,Math.floor((t-3000)/2000)));
          if(i!==angle){
            angle=i;const [x,z,yaw]=route[i];player.pos.set(room.ox+x,.15,room.oz+z);
            player.vel.set(0,0,0);camInit=false;__game.setCam(yaw,.25);
          }
          if(t>=3000){if(last!==null)frames.push(now-last);last=now;}

          if(now-start<13000)return requestAnimationFrame(frame);
          const sorted=[...frames].sort((a,b)=>a-b),total=frames.reduce((a,b)=>a+b,0);
          resolve({frames:frames.length,fps:1000*frames.length/total,p95:sorted[Math.ceil(.95*sorted.length)-1],drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
        }requestAnimationFrame(frame);
      }));
      assert(sample.frames>100);assert.deepEqual(errors,[]);
      result.push({enabled,...scene,...sample});console.log('AMOSTRA',JSON.stringify(result.at(-1)));
    } finally{await page.close();}
  }
  console.log('RESULTADO',JSON.stringify(result));fs.writeFileSync(path.join(root,'fps-marta-jj.json'),JSON.stringify({browserGpu,result},null,2));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
