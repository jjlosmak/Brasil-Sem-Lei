'use strict';
// Atribui caixas do estreitamento na calçada a seus construtores reais.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'beira-calcada-'+seed;
function instrument(source){
  const line='const colliders=[],solid=[],buildRects=[]';
  assert.equal(source.split(line).length,2,'Âncora dos colisores mudou');
  const end=source.indexOf(';',source.indexOf(line))+1;
  return source.slice(0,end)+`
const cvOrigins=new WeakMap();
const cvPush=colliders.push;
Object.defineProperty(colliders,'push',{value:function(...items){
  for(const c of items)if(c?.minZ<247&&c.maxZ>246&&c.minX<128.6&&c.maxX>124.4)
    cvOrigins.set(c,new Error().stack.split('\\n').slice(2,7));
  return cvPush.apply(this,items);
}});
`+source.slice(end);
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{const type={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
      res.setHeader('Content-Type',type[path.extname(file)]||'application/octet-stream');
      res.end(url.pathname==='/js/world.js'?instrument(fs.readFileSync(file,'utf8')):fs.readFileSync(file));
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
    const result=await page.evaluate(noPics=>{
      setMap('porto');
      const targets=[[125.175,126.425,246.75,246.85],[127.31,127.45,246.73,246.87]];
      const match=(c,t)=>[c.minX,c.maxX,c.minZ,c.maxZ].every((v,i)=>Math.abs(v-t[i])<1e-6);
      const hits=targets.map(t=>colliders.filter(c=>match(c,t)));
      if(hits.some(h=>h.length!==1))throw Error('Alvo ausente ou duplicado: '+hits.map(h=>h.length));
      const [a,b]=hits.map(h=>h[0]);
      const blocks=[a,b].map(c=>({box:c,stack:cvOrigins.get(c)?.map(l=>l.trim().replace(/https?:\/\/127\.0\.0\.1:\d+/g,''))}));
      const original=JSON.stringify(colliders);
      const analyze=(omit,rad)=>{
        const step=.05,x0=AVB.XB+rad+.1,x1=AVB.SB-rad-.1,z0=245.55,z1=248.05,
          cols=Math.round((x1-x0)/step)+1,rows=Math.round((z1-z0)/step)+1;
        const others=colliders.filter(c=>!omit.includes(c)&&c.maxX>=x0-rad&&c.minX<=x1+rad&&c.maxZ>=z0-rad&&c.minZ<=z1+rad);
        const available=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>{
          const x=x0+i*step,z=z0+j*step;
          return !trafficRoad(x,z)&&!others.some(c=>circleAABB(x,z,rad,c));
        }));
        const q=[],seen=new Uint8Array(rows*cols);
        for(let i=0;i<cols;i++)if(available[0][i]){q.push(i);seen[i]=1;}
        let connects=false;
        for(let k=0;k<q.length;k++){
          const t=q[k],i=t%cols,j=(t-i)/cols;
          if(j===rows-1)connects=true;
          for(const [u,v] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]])if(available[v]?.[u]&&!seen[v*cols+u]){
            seen[v*cols+u]=1;q.push(v*cols+u);
          }
        }
        const weakest=available.map((row,j)=>({z:z0+j*step,cells:row.filter(Boolean).length}))
          .reduce((m,p)=>p.cells<m.cells?p:m);
        return {rad,connects,weakest,cols};
      };
      const scenarios=[['ambos',[]],['sem A',[a]],['sem B',[b]],['sem ambos',[a,b]]]
        .map(([name,omit])=>({name,result:[.35,.50,.65].map(rad=>analyze(omit,rad))}));
      const captures={};
      if(!noPics){
        renderer.setPixelRatio(1);renderer.setSize(1060,720,false);
        __game.setTime(13);__game.setWeather(0);
        for(const [name,x,y,z,tx,tz] of [
          ['olhos',127.7,2.2,242.2,127,247.5],['diagonal',130,3.2,249.9,125.8,246.5]
        ]){
          const camera=new THREE.PerspectiveCamera(58,1060/720,.1,150),p=portoTraçado(x,z),t=portoTraçado(tx,tz);
          sun.position.set(t.x+54,70,t.z-47);sun.target.position.set(t.x,0,t.z);
          camera.position.set(p.x,y,p.z);camera.lookAt(t.x,1.25,t.z);
          renderizarMundo(camera,true);
          captures[name]=renderer.domElement.toDataURL('image/png').split(',')[1];
        }
      }
      return {blocks,scenarios,captures,sameColliders:JSON.stringify(colliders)===original,saveKeys:Object.keys(localStorage)};
    },Boolean(process.env.BSL_CV_NO_PICS));
    for(const [n,png] of Object.entries(result.captures))fs.writeFileSync(path.join(out,label+'-'+n+'.png'),Buffer.from(png,'base64'));
    delete result.captures;
    assert(result.blocks.every(l=>l.stack?.length&&l.stack[0].includes('/js/')),'Origem de caixa ausente');
    assert.equal(result.sameColliders,true);
    assert.deepEqual(result.saveKeys,[]);assert.deepEqual(errors,[]);
    assert(result.scenarios[0].result[0].connects);
    assert(result.scenarios[3].result[0].weakest.cells>result.scenarios[0].result[0].weakest.cells);
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
