'use strict';
// Mede projeção e altura dos toldos de loja de Porto sem alterar o mapa.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {createHash} = require('node:crypto');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'porto-toldos-'+seed;
function instrument(source){
  const replace=(from,to)=>{
    assert.equal(source.split(from).length,2,'Âncora do teste mudou: '+from);
    source=source.replace(from,to);
  };
  replace('function shopFront(sp,fx,fz,dx,dz,tx,tz,ry,F){',
    'const cvToldos=[];\nfunction shopFront(sp,fx,fz,dx,dz,tx,tz,ry,F){');
  replace("m.rotation.x=a;}", "m.rotation.x=a;cvToldos.push({type:sp.type,name:sp.name,part:'cobertura',mesh:m});}");
  replace('   plane(W-0.2,0.38,', '   const sanefa=plane(W-0.2,0.38,');
  replace('proj+0.02);}',"proj+0.02);cvToldos.push({type:sp.type,name:sp.name,part:'sanefa',mesh:sanefa});}");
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
    const result=await page.evaluate(capture=>{
      setMap('porto');started=true;
      scene.updateMatrixWorld(true);
      const round=v=>+v.toFixed(5), radius=.35;
      const roadAt=(x,z)=>Boolean(trafficRoad(x,z));
      const diskRoad=(x,z)=>roadAt(x,z)||Array.from({length:16},(_,j)=>j*Math.PI/8)
        .some(a=>roadAt(x+radius*Math.cos(a),z+radius*Math.sin(a)));
      const parts=cvToldos.map(({type,name,part,mesh})=>{
        const m=new THREE.Matrix4().multiplyMatrices(matrizModeloRígido(mesh),mesh.matrixWorld);
        mesh.geometry.computeBoundingBox();
        const {min,max}=mesh.geometry.boundingBox;
        const nx=Math.max(1,Math.ceil((max.x-min.x)/.13)),nz=Math.max(1,Math.ceil((max.z-min.z)/.13));
        let hits=0,plusNorthHits=0,samples=0,lowest=Infinity,witness=null;
        for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)for(const y of [min.y,max.y]){
          const v=new THREE.Vector3(lerp(min.x,max.x,i/nx),y,lerp(min.z,max.z,j/nz)).applyMatrix4(m);
          const q=portoOrigem(v.x,v.z);
          lowest=Math.min(lowest,v.y-groundY(q.x,q.z));
          if(roadAt(q.x,q.z)){hits++;if(!witness)witness={x:round(q.x),z:round(q.z),y:round(v.y)};}
          if(type==='barber'&&roadAt(q.x,q.z-.1))plusNorthHits++;
          samples++;
        }
        return {type,name,part,lowest:round(lowest),samples,hits,plusNorthHits,witness};
      });
      const access=[...new Set(parts.map(p=>p.type))].map(type=>{
        const s=SHOPS_AT[type], points=[];
        const free=(x,z)=>!diskRoad(x,z)&&!colliders.some(b=>circleAABB(x,z,radius,b));
        for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
          if(i*i+j*j>=9.6*9.6)continue;
          const x=s.x+i*.25,z=s.z+j*.25;
          if(free(x,z))points.push({x,z,d:Math.hypot(i,j)});
        }
        points.sort((a,b)=>a.d-b.d);
        const old=player.pos.clone(), q=points[0];
        let prompt=null;
        if(q){player.pos.set(q.x,groundY(q.x,q.z),q.z);prompt=getInteraction()?.label??null;player.pos.copy(old);}
        return {type,name:s.name,at:[round(s.x),round(s.z)],centerOutside:!diskRoad(s.x,s.z),
          centerFree:free(s.x,s.z),samplesFree:points.length,witness:q&&[round(q.x),round(q.z)],prompt};
      });
      const staticState=JSON.stringify({colliders,shopRects,shops:SHOPS_AT,pois:POIS});
      let png=null;
      if(capture){
        renderer.setPixelRatio(1);renderer.setSize(1060,720,false);
        __game.setTime(13);__game.setWeather(0);
        const s=SHOPS_AT.barber,p=portoTraçado(s.x+11,s.z-13),t=portoTraçado(s.x,s.z+2);
        const cam=new THREE.PerspectiveCamera(52,1060/720,.1,180);
        sun.position.set(t.x+54,70,t.z-47);sun.target.position.set(t.x,0,t.z);
        cam.position.set(p.x,4.35,p.z);cam.lookAt(t.x,3.65,t.z);
        renderizarMundo(cam,true);
        png=renderer.domElement.toDataURL('image/png').split(',')[1];
      }
      return {parts,access,staticState,png,saveKeys:Object.keys(localStorage)};
    },process.env.BSL_CV_PICS==='1');
    if(result.png)fs.writeFileSync(path.join(out,label+'.png'),Buffer.from(result.png,'base64'));
    delete result.png;
    result.staticSha256=createHash('sha256').update(result.staticState).digest('hex');
    delete result.staticState;
    assert.deepEqual(result.saveKeys,[]);assert.deepEqual(errors,[]);
    assert(result.parts.length>=8&&result.parts.length%2===0);
    assert(result.parts.every(x=>x.samples>20&&Number.isFinite(x.lowest)));
    assert(result.access.length===4);
    assert(result.parts.some(x=>x.part==='sanefa')&&result.parts.some(x=>x.part==='cobertura'));
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,...result}));
    if(process.env.BSL_CV_EXPECT_NO_ROAD==='1')
      assert(result.parts.every(p=>p.hits===0),'Projeção de toldo na pista; veja as testemunhas no JSON');
    if(process.env.BSL_CV_EXPECT_NAVALHA_MARGIN==='1')
      assert(result.parts.filter(p=>p.type==='barber').every(p=>p.plusNorthHits===0),
        'Margem amostrada de 0,10 u da Barbearia não preservada');
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
