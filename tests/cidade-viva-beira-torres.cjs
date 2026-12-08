'use strict';
// Mede as torres e a calçada de Beira-Mar; o construtor não muda suas saídas.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seed=+(process.env.BSL_CV_SEED||20261207);
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const label=process.argv[3]||'beira-torres-'+seed;
function instrument(source){
  const at="inst(MAT.cornice,cx,0.15+gh,cz,d+0.4,0.35,w+0.4,false);colliders.push";
  assert.equal(source.split(at).length,2,'Âncora das torres mudou');
  return source.replace(at,"cvTorres.push({x0,x1,z,w,d,cx,cz,gh,th});"+at)
    .replace("const AVB=", "const cvTorres=[]; const AVB=");
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    try{const type={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
      res.setHeader('Content-Type',type[path.extname(file)]||'application/octet-stream');
      res.end(url.pathname==='/js/beiramar.js'?instrument(fs.readFileSync(file,'utf8')):fs.readFileSync(file));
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
      const limits={wall:AVB.XB,west:AVB.SB,start:AVB.ZS,end:AVB.ZE};
      const visual=(x,z,cx,cz)=>{
        const p=portoTraçado(cx,cz),n=portoTraçado(cx,cz+.1),h=Math.atan2(n.x-p.x,n.z-p.z);
        return portoOrigem(p.x+Math.cos(h)*(x-cx)+Math.sin(h)*(z-cz),
          p.z+Math.cos(h)*(z-cz)-Math.sin(h)*(x-cx));
      };
      const inspect=(t,part,rect,projected,step=.25)=>{
        const [x0,x1,z0,z1]=rect;
        const nx=Math.ceil((x1-x0)/step),nz=Math.ceil((z1-z0)/step);
        let samples=0,pista=0,lado=0,minGap=Infinity,witness=null;
        for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
          const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;
          const p=projected?visual(x,z,t.cx,t.cz):{x,z};
          samples++;
          if(trafficRoad(p.x,p.z))pista++;
          if(p.x>AVB.XB&&p.x<AVB.SB&&p.z>=AVB.ZS&&p.z<=AVB.ZE+6)lado++;
          if(p.z>=AVB.ZS&&p.z<AVB.ZE&&p.x<AVB.NE&&AVB.SB-p.x<minGap){
            minGap=AVB.SB-p.x; witness=p;
          }
        }
        return {part,rect,samples,pista,lado,minGap,witness};
      };
      const lots=cvTorres.map(t=>{
        const base=[t.x0,t.x1,t.z,t.z+t.w];
        const col=colliders.find(b=>b.minX===t.x0&&b.maxX===t.x1&&b.minZ===t.z&&b.maxZ===t.z+t.w);
        const declared=buildRects.some(r=>r[0]===t.x0&&r[1]===t.z&&r[2]===t.d&&r[3]===t.w);
        return {...t,col,declared,
          measurements:[
            inspect(t,'colisor',base,false),
            inspect(t,'face baixa',base,true),
            inspect(t,'torre', [t.x0,t.x1-1.5,t.z+.75,t.z+t.w-.75],true),
            inspect(t,'cornija',[t.x0-.2,t.x1+.2,t.z-.2,t.z+t.w+.2],true)
          ]};
      });
      // Uma linha dentro da calçada mede passagem física de um disco do Lucas, não acessos.
      const free=(x,z)=>!trafficRoad(x,z)&&!colliders.some(c=>circleAABB(x,z,.35,c));
      const laneProbe=[AVB.XB+1,AVB.XB+2,AVB.XB+3].map(x=>{
        let freeCount=0,total=0,first=null;
        for(let z=AVB.ZS+.5;z<=AVB.ZE-.5;z+=.25){
          total++;if(free(x,z))freeCount++;else first??={x,z,pista:trafficRoad(x,z),cols:colliders.filter(c=>circleAABB(x,z,.35,c))};
        }
        return {x,freeCount,total,first};
      });
      // BFS conservadora (0,10 u, movimentos cardinais) dentro da calçada.
      // Na segunda passagem, descarte também a frente visual aproximada por seção.
      const sidewalkPath=(projected)=>{
        const step=.1,x0=AVB.XB+.45,z0=AVB.ZS+.5,rows=Math.floor((AVB.ZE-.5-z0)/step)+1,
          cols=Math.floor((AVB.SB-.45-x0)/step)+1;
        const ok=new Uint8Array(rows*cols),seen=new Uint8Array(rows*cols),q=[];
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const x=x0+i*step,z=z0+j*step;
          const visualWall=projected&&lots.some(t=>{
            const p=portoTraçado(x,z),p0=portoTraçado(t.cx,t.cz),north=portoTraçado(t.cx,t.cz+.1);
            const h=Math.atan2(north.x-p0.x,north.z-p0.z),c=Math.cos(h),s=Math.sin(h);
            const dx=p.x-p0.x,dz=p.z-p0.z;
            return circleAABB(t.cx+c*dx-s*dz,t.cz+s*dx+c*dz,.35+.025,t.col);
          });
          ok[j*cols+i]=!visualWall&&free(x,z);
          if(j===0&&ok[i]){q.push(i);seen[i]=1;}
        }
        let furthest=-1;
        for(let k=0;k<q.length;k++){
          const at=q[k],i=at%cols,j=(at-i)/cols;
          furthest=Math.max(furthest,j);
          for(const [ni,nj] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
            if(ni<0||ni>=cols||nj<0||nj>=rows)continue;
            const next=nj*cols+ni;
            if(ok[next]&&!seen[next]){seen[next]=1;q.push(next);}
          }
        }
        const minSection=Array.from({length:rows},(_,j)=>{
          const freeCells=ok.slice(j*cols,(j+1)*cols).reduce((a,b)=>a+b,0);
          return {z:z0+j*step,freeCells};
        }).reduce((a,b)=>a.freeCells<=b.freeCells?a:b);
        return {projected,connects:furthest===rows-1,furthestZ:furthest<0?null:z0+furthest*step,minSection};
      };
      const paths=[sidewalkPath(false),sidewalkPath(true)];
      const t=lots.reduce((a,b)=>a.measurements[3].minGap<b.measurements[3].minGap?a:b);
      // Controle: a mesma cornija hipoteticamente estendida pela largura de toda a calçada.
      const control=inspect(t,'cornija alargada (apenas sonda)',
        [t.x0-.2,t.x1+5,t.z-.2,t.z+t.w+.2],true);
      const captures={};
      if(!noPics){
        renderer.setPixelRatio(1);renderer.setSize(1060,720,false);
        __game.setTime(13);__game.setWeather(0);
        for(const [name,x,y,z] of [
          ['folga',AVB.NE+5,5,t.cz+19],['trecho',AVB.NE+14,31,t.cz+23]
        ]){
          const cam=new THREE.PerspectiveCamera(56,1060/720,.1,450),p=portoTraçado(x,z),q=portoTraçado(AVB.XB+2,t.cz);
          sun.position.set(q.x+65,90,q.z-70);sun.target.position.set(q.x,0,q.z);
          cam.position.set(p.x,y,p.z);cam.lookAt(q.x,1.7,q.z);
          renderizarMundo(cam,true);
          captures[name]=renderer.domElement.toDataURL('image/png').split(',')[1];
        }
      }
      return {limits,lots,laneProbe,paths,control,captures,saveKeys:Object.keys(localStorage)};
    },Boolean(process.env.BSL_CV_NO_PICS));
    for(const [n,png] of Object.entries(result.captures))fs.writeFileSync(path.join(out,label+'-'+n+'.png'),Buffer.from(png,'base64'));
    delete result.captures;
    assert(result.lots.length>=5&&result.lots.every(l=>l.col&&l.declared),'Fileira real ou colisores ausentes');
    assert(result.control.pista>0,'Controle deveria detectar invasão da cornija hipotética');
    assert.deepEqual(result.saveKeys,[]);assert.deepEqual(errors,[]);
    const stats=result.lots[0].measurements.map(({part},i)=>{
      const samples=result.lots.map(l=>l.measurements[i]);
      return {part,samples:samples.reduce((n,m)=>n+m.samples,0),pista:samples.reduce((n,m)=>n+m.pista,0),
        lado:samples.reduce((n,m)=>n+m.lado,0),minGap:Math.min(...samples.map(m=>m.minGap))};
    });
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify({seed,stats,...result},null,2)+'\n');
    console.log(JSON.stringify({seed,lots:result.lots.length,stats,laneProbe:result.laneProbe,paths:result.paths,control:result.control.pista}));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
