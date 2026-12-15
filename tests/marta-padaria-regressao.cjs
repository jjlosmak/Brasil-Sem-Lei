'use strict';
// BSL_CV_OUT=... BROWSER_PATH=... node tests/cidade-viva-padaria-dourada.cjs <base> [piloto]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const roots=[path.resolve(process.argv[2]),path.resolve(process.argv[3]||path.join(__dirname,'..'))];
const out=process.env.BSL_CV_OUT||path.join(__dirname,'artifacts');
const seeds=[20261210,4193];
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const {pathname}=new URL(req.url,'http://localhost');
    const parts=decodeURIComponent(pathname).split('/'),root=roots[Number(parts[1])],file=root&&path.resolve(root,parts.slice(2).join('/')||'index.html');
    if(!file?.startsWith(root+path.sep))return res.writeHead(403).end();
    try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.glb':'model/gltf-binary'}[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}
    catch{res.writeHead(404).end();}
  }).listen(0,'127.0.0.1');
  await new Promise(r=>server.on('listening',r));let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    for(let i=0;i<seeds.length;i++){
      const seed=seeds[i],pair=[];
      for(const [kind,k] of [['antes',0],['depois',1]]){
        const page=await browser.newPage({viewport:{width:1440,height:810}}),errors=[];
        page.on('pageerror',e=>errors.push(String(e)));
        try{
          await page.addInitScript(s=>{Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;},seed);
          await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
          await page.goto('http://127.0.0.1:'+server.address().port+'/'+k+'/',{waitUntil:'domcontentloaded',timeout:90000});
          await page.waitForFunction(()=>window.__game,null,{timeout:90000});
          const result=await page.evaluate(()=>{
            setMap('vila');started=true;paused=false;uiMode=null;$('title').style.display='none';
            const spot=RES.jorge.spots.padaria;
            const blocked=(x,z,r)=>colliders.some(c=>circleAABB(x,z,r,c));
            const via=[...spot.via,spot], samples=[];
            for(let j=1;j<via.length;j++)for(let t=0;t<=10;t++){
              const a=via[j-1],b=via[j],f=t/10;
              samples.push(blocked(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,.33));
            }
            const j=resEnt.jorge, x=PADARIA.cx,z=OV+27.4;
            j.spot='padaria';j.inside=false;j.pos.set(spot.x,0,spot.z);
            player.pos.set(x,groundY(x,z),z);player.hp=54;money=50;tod=8;
            const action=getInteraction(), previous=LIFE.padaria.buys;
            action?.fn?.();
            const buy={label:action?.label, hp:player.hp,money,buys:LIFE.padaria.buys-previous};
            tod=20;
            const closed=getInteraction()?.label;
            return {samples,buy,closed,door:blocked(-19,OV+30.9,.33),counter:blocked(x,PADARIA.z0+.75,.33),
              path:via.map(p=>[p.x,p.z]),layout:colliders.map(q=>[q.minX,q.maxX,q.minZ,q.maxZ]),
              routes:DOORS.map(d=>[d.id,d.x,d.z]),saves:Object.keys(localStorage)};
          });
          assert.equal(result.buy.label,'E — Comprar pão e café ($4)');
          assert.deepEqual(result.buy,{label:'E — Comprar pão e café ($4)',hp:69,money:46,buys:1});
          assert.equal(result.closed,"🔒 Padaria fechada — abre às 5h");
          if(k===1) await page.evaluate(()=>{
            const m=mapGroups.vila.getObjectByName("Padaria Pão Dourado: paredes");
            if(!m||m.position.z!==OV||m.geometry.boundingBox.max.z>40||!solid.includes(m))throw Error("Paredes agrupadas perderam a âncora regional");
          });
          assert(result.counter&&!result.door&&!result.samples.some(Boolean),'O vão lateral e o trajeto precisam estar livres; o balcão continua barrando o jogador');
          if(i===0){
            for(const [name,px,py,pz,tx,ty,tz] of [['rua',-18,4.2,18,-24,2.3,30],['balcao',-24,1.73,23.9,-26,1.72,32]]){
              await page.evaluate(({px,py,pz,tx,ty,tz})=>{
                tod=11;padShutter.visible=false;updateEnv();
                for(const v of vehicles)if(v.group)v.group.visible=false;
                for(const el of document.querySelectorAll('body > *'))if(el!==renderer.domElement)el.style.display='none';
                renderer.setSize(1440,810,false);camera.aspect=1440/810;camera.updateProjectionMatrix();
                camera.position.set(px,py,OV+pz);camera.lookAt(tx,ty,OV+tz);
                renderer.render(scene,camera);
              },{px,py,pz,tx,ty,tz});
              await page.screenshot({path:path.join(out,kind+'-'+name+'.png')});
            }
          }
          assert.deepEqual(errors,[]);pair.push(result);
        }finally{await page.close();}
      }
      // Nesta integração só duas diferenças autorizadas do colisor da Casa 12 podem existir:
      // casca externa alinhada a 14 × 11 + paredes e retorno interno da cozinha.
      const [before,after]=pair,delta=(a,b)=>{const counts=new Map();for(const q of b){const k=JSON.stringify(q);counts.set(k,(counts.get(k)||0)+1);}return a.filter(q=>{const k=JSON.stringify(q),n=counts.get(k)||0;if(n){counts.set(k,n-1);return false;}return true;});};
      assert.deepEqual(delta(before.layout,after.layout),[[12,22,6028,6038]]);
      assert.deepEqual(delta(after.layout,before.layout),[[7.249999999999999,21.65,6028,6039.4],[2998.9500000000003,3000.15,230.125,230.27499999999998]]);
      assert.deepEqual({...before,layout:null},{...after,layout:null},'A integração da Casa 12 não pode mudar a padaria, suas portas, acesso, compras ou saves');
      console.log(JSON.stringify({seed,colliders:pair[1].layout.length,doors:pair[1].routes.length,jorgeSamples:pair[1].samples.length,buy:pair[1].buy,closed:pair[1].closed,saveKeys:pair[1].saves}));
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
