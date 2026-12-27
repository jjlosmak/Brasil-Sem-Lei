'use strict';
// A visão rápida da câmera de conversa (js/dialogcam.js) precisa dar o mesmo resultado do Raycaster do Three.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{
  try{
    const nome=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+(nome==='/'?'/index.html':nome));
    if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
  }catch{return res.writeHead(404).end();}
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const p=await browser.newPage({viewport:{width:320,height:180}}),erros=[];p.on('pageerror',e=>erros.push(String(e)));
    await p.addInitScript(()=>{
      let seed=20261222;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      window.requestAnimationFrame=()=>0;HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();
      localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'vila',story:20,money:1234,tod:13,st:{intro:true}}));
    });
    await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});
    await p.evaluate(()=>document.querySelector('#btnCont').click());
    const r=await p.evaluate(()=>{
      const rapida=dcamPrimeiro,raio=new THREE.Raycaster(),soma={linhas:0,tapadas:0,diferentes:[],conversas:0};
      dcamPrimeiro=function(de,ate,soParedes){
        const n=rapida(de,ate,soParedes),d=ate.clone().sub(de),len=d.length();if(len<.01)return n;
        raio.set(de.clone(),d.divideScalar(len));raio.near=.045;raio.far=len;
        const h=raio.intersectObjects(DCAM_OCC.length?DCAM_OCC:solid,false).filter(x=>!soParedes||!x.object.isInstancedMesh),certo=h.length?h[0].distance:Infinity;
        soma.linhas++;if(certo<Infinity)soma.tapadas++;
        if(!(certo===n||Math.abs(certo-n)<1e-3))soma.diferentes.push([certo,n,len]);
        return n;
      };
      for(const mapa of ['vila','porto','sertao']){
        setMap(mapa);
        const gente=peds.filter(q=>!q.inside&&!q.inCar&&!q.interior&&regionOf(q.pos.x,q.pos.z)===mapa).filter((q,i)=>i%9===0).slice(0,3);
        for(const n of gente){
          player.pos.set(n.pos.x+1.6,groundY(n.pos.x+1.6,n.pos.z)+.05,n.pos.z);
          openDialog(n,[['npc','Oi, tudo certo por aqui?'],['lucas','Tudo.']]);
          dialogCamera(.016);dlg.i=1;dialogCamera(.016);dcamClearWalls(dcamHead(player,1.6),dcamHead(n,1.2));closeDialog();soma.conversas++;
        }
      }
      return soma;
    });
    assert.deepEqual(erros,[]);assert(r.conversas>=6&&r.linhas>300&&r.tapadas>20,'amostra pequena: '+JSON.stringify(r));
    assert.deepEqual(r.diferentes.slice(0,5),[],'linhas de visão diferentes do Raycaster');
    console.log('PASS visão da conversa',{conversas:r.conversas,linhas:r.linhas,tapadas:r.tapadas});
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
