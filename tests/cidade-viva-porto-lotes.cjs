'use strict';
// Audita chamadas reais do construtor de Porto, sem mudar o retorno da função.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'porto-lotes-'+seed;
function instrument(source){
  const replace=(from,to)=>{
    assert.equal(source.split(from).length,2,'Âncora do teste mudou: '+from);
    source=source.replace(from,to);
  };
  replace('function loteLivreDaRuaPorto(x,z,w,d,exposed=[],toldo=0){',
    'const cvLotes=[];\nfunction loteLivreDaRuaPorto(x,z,w,d,exposed=[],toldo=0,local=null){\n'+
    '  const note=(outcome,x0,z0,w0,d0)=>{cvLotes.push({input:[x,z,w,d],output:[x0,z0,w0,d0],exposed,toldo,outcome,local});return [x0,z0,w0,d0];};');
  replace('if(livre(m))return [x+m,z+m,w-2*m,d-2*m];',
    'if(livre(m))return note(m?"recuado":"livre",x+m,z+m,w-2*m,d-2*m);');
  replace('return [x,z,w,d]; // não mover','return note("sem encaixe",x,z,w,d); // não mover');
  replace('loteLivreDaRuaPorto(X+sx,Z+sz,lw,ld,[sp.side],big?1.1:1.55)',
    'loteLivreDaRuaPorto(X+sx,Z+sz,lw,ld,[sp.side],big?1.1:1.55,sp.name)');
  replace('function addBuilding(x0,z0,w,d,floors,style,exposed){',
    'let cvCommon=0;\nfunction addBuilding(x0,z0,w,d,floors,style,exposed){cvCommon++;');
  replace('function addSpecial(sp,cx,cz){',
    'let cvSpecial=0;\nfunction addSpecial(sp,cx,cz){cvSpecial++;');
  return source;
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
      const sample=(l,space,step)=>{
        const [x,z,w,d]=l.output,cx=x+w/2,cz=z+d/2;
        const p=portoTraçado(cx,cz),n=portoTraçado(cx,cz+.1);
        const h=Math.atan2(n.x-p.x,n.z-p.z),c=Math.cos(h),s=Math.sin(h);
        const nx=Math.ceil(w/step),nz=Math.ceil(d/step);
        let hits=0,witness=null;
        for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
          const u=w*(i/nx-.5),v=d*(j/nz-.5);
          const q=space==='projected'?portoOrigem(p.x+c*u+s*v,p.z+c*v-s*u):{x:cx+u,z:cz+v};
          if(trafficRoad(q.x,q.z)){
            hits++;
            if(!witness){const r=ruaNear(q.x,q.z);witness={...q,rua:r&&r.dist<=r.road.width/2?r.road.name:null};}
          }
        }
        return {hits,witness,samples:(nx+1)*(nz+1)};
      };
      const lots=cvLotes.map(l=>{
        const [x,z,w,d]=l.output;
        const collides=colliders.some(b=>b.minX===x&&b.maxX===x+w&&b.minZ===z&&b.maxZ===z+d);
        const projected=sample(l,'projected',.5),logical=sample(l,'logical',.5);
        const original=l.outcome==='recuado'?sample({...l,output:l.input},'projected',.5):null;
        return {...l,projected,logical,original,collides};
      });
      const captures={};
      const candidates=lots.filter(l=>l.projected.hits||l.logical.hits)
        .sort((a,b)=>b.projected.hits+b.logical.hits-a.projected.hits-a.logical.hits).slice(0,2);
      if(!noPics){
        renderer.setPixelRatio(1);renderer.setSize(1060,720,false);
        __game.setTime(13);__game.setWeather(0);
        const inspect=candidates.length?candidates:lots.filter(l=>l.original?.hits).sort((a,b)=>b.original.hits-a.original.hits).slice(0,1);
        for(const [i,l] of inspect.entries()){
          const [x,z,w,d]=l.output, p=portoTraçado(x+w/2,z+d/2);
          const witness=l.projected.witness||l.logical.witness||l.original.witness;
          const q=portoTraçado(witness.x,witness.z);
          const cam=new THREE.PerspectiveCamera(58,1060/720,.1,650);
          sun.position.set(p.x+65,90,p.z-70);sun.target.position.set(p.x,0,p.z);
          cam.position.set(q.x+25,71,q.z-23);cam.lookAt((q.x+p.x)/2,0,(q.z+p.z)/2);
          renderizarMundo(cam,true);
          captures[i]=renderer.domElement.toDataURL('image/png').split(',')[1];
        }
      }
      return {lots,candidates,captures,calls:[cvCommon,cvSpecial],saveKeys:Object.keys(localStorage)};
    },Boolean(process.env.BSL_CV_NO_PICS));
    for(const [n,png] of Object.entries(result.captures))fs.writeFileSync(path.join(out,label+'-'+n+'.png'),Buffer.from(png,'base64'));
    delete result.captures;
    assert(result.calls.every(n=>n>0),'Construtor real não observado');
    assert.deepEqual([result.lots.filter(l=>l.local===null).length,result.lots.filter(l=>l.local!==null).length],result.calls);
    assert(result.lots.every(l=>l.collides),'Espera-se a correspondência com colisores reais');
    assert.deepEqual(result.saveKeys,[]);assert.deepEqual(errors,[]);
    const stats=Object.fromEntries(['livre','recuado','sem encaixe'].map(k=>[k,result.lots.filter(l=>l.outcome===k).length]));
    stats.projected=result.lots.filter(l=>l.projected.hits>0).length;
    stats.logical=result.lots.filter(l=>l.logical.hits>0).length;
    stats.projectedOriginal=result.lots.filter(l=>l.original?.hits>0).length;
    assert(stats.projectedOriginal>0,'Controle: ao desfazer recuo, o medidor deve detectar interferência');
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,stats,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,stats,candidates:result.candidates}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
