'use strict';
// Aplica a mesma malha de passagem e a mesma margem a dois lotes de Vila Aurora.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const worldSeed=process.env.BSL_CV_VILA_SEED===undefined?null:Number(process.env.BSL_CV_VILA_SEED);
assert(worldSeed===null||Number.isSafeInteger(worldSeed));
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'vila-acesso-comparacao-'+seed;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{const type={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
      res.setHeader('Content-Type',type[path.extname(file)]||'application/octet-stream');
      res.end(url.pathname==="/js/maps.js"&&worldSeed!==null ? fs.readFileSync(file,"utf8").replace("function buildVila(){","function buildVila(){seed="+worldSeed+";") : fs.readFileSync(file));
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
    const r=await page.evaluate(()=>{
      setMap('vila');started=true;$('title').style.display='none';
      const z0=VZ+26.05, step=.025, H=79, W=321;
      const choices=[
        {id:'leste',x:109.887,w:7,d:9,poleX:112,ax:0},
        {id:'oeste',x:-80.481,w:8,d:10,poleX:-80,ax:-1}
      ];
      function test(c){
        const lot=vilaRects.filter(([l,z,w,d,b])=>Math.abs(l+w/2-c.x)<.002&&z===VZ+28&&w===c.w&&d===c.d&&b===0);
        if(!lot.length)return {id:c.id,present:false};
        if(lot.length!==1)throw Error('Lote ambíguo');
        const [l,,w]=lot[0], x=l+w/2, u0=c.poleX-4;
        const near=colliders.filter(b=>b.minX<=u0+8.6&&b.maxX>=u0-.6&&b.minZ<=z0+2.6&&b.maxZ>=z0-.6);
        const box=({minX,maxX,minZ,maxZ})=>[minX,maxX,minZ,maxZ].map(v=>+v.toFixed(5));
        const radial=Array.from({length:16},(_,j)=>[Math.cos(j*Math.PI/8),Math.sin(j*Math.PI/8)]);
        const clear=(px,pz,rad)=>!near.some(b=>circleAABB(px,pz,rad,b))&&!trafficRoad(px,pz)&&
          !radial.some(([dx,dz])=>trafficRoad(px+dx*rad,pz+dz*rad));
        function scan(rad){
          const valid=new Uint8Array(W*H), seen=new Uint8Array(W*H);
          const ix=(v,b)=>Math.round((v-b)/step);
          for(let i=0;i<W;i++)for(let j=0;j<H;j++)
            valid[i*H+j]=clear(u0+i*step,z0+j*step,rad);
          const i0=ix(x+c.ax,u0), j0=ix(VZ+26.95,z0), start=i0*H+j0;
          const q=valid[start]?[start]:[]; if(q.length)seen[start]=1;
          for(let k=0;k<q.length;k++){
            const n=q[k],i=Math.floor(n/H),j=n%H;
            for(const [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
              const next=a*H+b;
              if(a>=0&&a<W&&b>=0&&b<H&&valid[next]&&!seen[next]){seen[next]=1;q.push(next);}
            }
          }
          const column=px=>Array.from({length:H},(_,j)=>seen[ix(px,u0)*H+j]?+(z0+j*step).toFixed(3):null).filter(v=>v!==null);
          return {rad, center:clear(x,VZ+26.95,rad), axis:clear(x+c.ax,VZ+26.95,rad),
            left:column(c.poleX-3.5).length,right:column(c.poleX+1.3).length,cross:column(c.poleX),
            straight:clear(c.poleX,VZ+26.95,rad)};
        }
        return {id:c.id,present:true,x,axisOffset:c.ax,boxes:near.map(box),
          axisBlockers:near.filter(b=>circleAABB(x,VZ+26.95,.35,b)).map(box),
          scenarios:[.35,.45,.5,.55].map(scan)};
      }
      return {lots:choices.map(test),saveKeys:Object.keys(localStorage)};
    });
    assert.deepEqual(errors,[]);assert.deepEqual(r.saveKeys,[]);
    if(worldSeed!==null)assert(r.lots.every(v=>!v.present));
    else {
      const [east,west]=r.lots;
      assert(east.present&&west.present);
      assert.equal(east.axisBlockers.length,0);assert.equal(west.axisBlockers.length,1);
      assert.deepEqual(west.axisBlockers[0],[-80.2,-79.8,6026.6,6027]);
      for(const v of [east,west]){
        assert(v.scenarios[0].axis&&v.scenarios[0].left>0&&v.scenarios[0].right>0&&v.scenarios[0].cross.length>0);
        assert(v.scenarios.every(s=>!s.straight));
        assert.equal(v.scenarios[3].cross.length,0);
      }
    }
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,worldSeed,...r},null,2)+'\n');
    console.log(JSON.stringify({seed,worldSeed,...r}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
