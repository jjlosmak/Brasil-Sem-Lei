'use strict';
// Assinatura do jogo: roda a mesma partida, com o mesmo sorteio e o mesmo relógio, e resume o estado de tudo.
// Serve para provar que uma reorganização não mudou nada: rode nas duas versões e compare as linhas.
//   node tests/assinatura.cjs                  assina esta pasta
//   node tests/assinatura.cjs /outra/pasta     assina outra cópia do projeto e compara com esta
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto');
const {chromium}=require('playwright');
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.glb':'model/gltf-binary'};
const AQUI=path.resolve(__dirname,'..'),SEGUNDOS=Number(process.env.SEGUNDOS)||12;
async function assinar(browser,root){
  const server=http.createServer((q,r)=>{try{const n=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.resolve(root,'.'+(n==='/'?'/index.html':n));
    if(!f.startsWith(root+path.sep))return r.writeHead(403).end();r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}catch{r.writeHead(404).end();}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const linhas={};
  try{
    for(const mapa of ['porto','vila','sertao']){
      const ctx=await browser.newContext({viewport:{width:640,height:360}}),p=await ctx.newPage(),erros=[];
      p.on('pageerror',e=>erros.push(String(e)));
      await p.addInitScript(mapa=>{
        let s=20261222,agora=1e6;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
        window.__sorteio=()=>s;performance.now=()=>agora;Date.now=()=>1766400000000;
        requestAnimationFrame=()=>0;setInterval=()=>0;setTimeout=(o=>(f,ms,...a)=>ms>0&&window.__game?0:o(f,ms,...a))(setTimeout);
        localStorage.setItem('bc_gfx','1');
        localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:mapa,story:20,money:1234,tod:13,st:{intro:true}}));
      },mapa);
      await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load',timeout:90000});
      await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000,polling:200});
      const estado=await p.evaluate(seg=>{
        document.querySelector('#btnCont').onclick();paused=false;
        const out=[],n=v=>Number.isFinite(v)?v.toFixed(5):String(v),foto=()=>out.push([curMap,story,money,wanted,tod,T,__sorteio(),
          ...player.pos.toArray(),...vehicles.flatMap(v=>[v.type,v.mode,...v.pos.toArray(),v.heading,v.speed]),
          ...peds.flatMap(b=>[b.role,b.state,...b.pos.toArray(),b.group.rotation.y,+b.group.visible]),scene.children.length,colliders.length]
          .map(v=>typeof v==='number'?n(v):String(v)).join(' '));
        for(let i=0;i<seg*30;i++){T+=1/30;step(1/30);if(i===seg*10)wanted=2;if(i===seg*20){wanted=0;keys.KeyW=true;}if(i%30===29)foto();}
        return {out,veiculos:vehicles.length,pessoas:peds.length};
      },SEGUNDOS);
      if(erros.length)throw Error(mapa+': '+erros.join(' | '));
      linhas[mapa]={hash:createHash('sha256').update(estado.out.join('\n')).digest('hex').slice(0,16),fotos:estado.out,veiculos:estado.veiculos,pessoas:estado.pessoas};
      await ctx.close();
    }
  }finally{server.close();}
  return linhas;
}
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const outra=process.argv[2]&&path.resolve(process.argv[2]);
    const [a,b]=await Promise.all([assinar(browser,AQUI),outra?assinar(browser,outra):null]);
    let igual=true;
    for(const m in a){
      const x=a[m],y=b&&b[m],i=y?x.fotos.findIndex((f,k)=>f!==y.fotos[k]):-1;
      console.log(m,x.hash,'veículos',x.veiculos,'pessoas',x.pessoas,y?(i<0?'IGUAL':'DIFERENTE a partir de '+(i+1)+' s'):'');
      if(i>=0){igual=false;const p=x.fotos[i].split(' '),q=y.fotos[i].split(' '),k=p.findIndex((v,j)=>v!==q[j]);console.log('  primeiro valor diferente: posição',k,'aqui',p[k],'lá',q[k]);}
    }
    if(!igual)process.exitCode=1;
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
