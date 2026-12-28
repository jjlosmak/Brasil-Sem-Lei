'use strict';
// Efeitos visuais: Leve sem nada ligado, Alto com tudo ligado em cada região, e volta ao Leve sem sobras.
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
    const p=await browser.newPage({viewport:{width:480,height:270}}),erros=[];
    p.on('pageerror',e=>erros.push(String(e)));p.on('console',m=>{if(/THREE\.WebGL|shader/i.test(m.text())&&m.type()==='error')erros.push(m.text().slice(0,400));});
    await p.addInitScript(()=>{
      let seed=20261222;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      window.requestAnimationFrame=()=>0;HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();
      localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'vila',story:20,money:1234,tod:13,st:{intro:true}}));
    });
    await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});
    await p.evaluate(()=>document.querySelector('#btnCont').click());
    const r=await p.evaluate(()=>{
      const sobras=()=>({trechos:trechosLigados.size,passes:passesLigados.size,visiveis:[contatoMalha,posteFeixes,farolFeixes,partMalha].filter(m=>m.visible).length,ligados:[...efeitosAplicados].filter(([,v])=>v).map(([k])=>k)});
      __game.tick(1);const inicio={nivel:QUALIDADE.nivel,...sobras()};
      escolherNivel('alto');for(const id of EFEITOS_GRAFICOS.keys())escolherEfeito(id,true);
      const alto={};
      for(const [mapa,x,z,hora,clima] of [['porto',30,20,21,3],['vila',20,6010,17.2,0],['sertao',10,-5985,12,0]]){
        __game.setTime(hora);__game.setWeather(clima);setMap(mapa);player.pos.set(x,groundY(x,z)+.1,z);camInit=false;__game.tick(12);
        alto[mapa]={calls:renderer.info.render.calls,erroGL:renderer.getContext().getError(),particulas:PART.vivas,postes:posteFeixes.visible?posteFeixes.count:0};
      }
      const gl=renderer.getContext(),tela=gl.getParameter(gl.DEPTH_BITS);renderer.setRenderTarget(POS.alvo);const profundidade=[tela,gl.getParameter(gl.DEPTH_BITS)];renderer.setRenderTarget(null);
      const ligados=sobras();escolherNivel('leve');__game.tick(1);
      return {inicio,alto,profundidade,ligados,fim:{nivel:QUALIDADE.nivel,...sobras()},total:EFEITOS_GRAFICOS.size,alvo:!!POS.alvo};
    });
    const vazio={nivel:'leve',trechos:0,passes:0,visiveis:0,ligados:[]};
    assert.deepEqual(r.inicio,vazio,'o Leve deve começar sem efeito');
    assert.equal(r.ligados.ligados.length,r.total,'todos os efeitos devem ligar no Alto');
    for(const [mapa,m] of Object.entries(r.alto)){assert(m.calls>50,mapa+' não desenhou o mundo');assert.equal(m.erroGL,0,mapa+' com erro de WebGL');}
    assert(r.alto.porto.particulas>0,'chuva sem respingo');assert(r.alto.porto.postes>0,'postes sem cone à noite');
    assert(r.profundidade[1]>=r.profundidade[0],'a tela intermediária perdeu precisão de profundidade: '+r.profundidade);
    assert.deepEqual(r.fim,vazio,'voltar ao Leve deve desligar tudo');assert.equal(r.alvo,false,'a tela intermediária deve ser liberada');
    assert.deepEqual(erros,[]);console.log('PASS qualidade visual',JSON.stringify(r.alto));
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
