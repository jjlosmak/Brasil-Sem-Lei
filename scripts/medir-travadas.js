'use strict';
// Procura travadinhas: anda sozinho pelo mapa e anota cada quadro lento e o que aconteceu nele.
// Roda dentro da página do jogo, com a campanha aberta: await medirTravadas({nivel:'alto',mapa:'porto'})
// Use a sincronização normal do monitor, janela visível e nada pesado aberto junto.
async function medirTravadas({nivel=null,mapa='porto',segundos=60}={}){
  if(nivel&&typeof escolherNivel==='function')escolherNivel(nivel);
  if(curMap!==mapa)setMap(mapa);
  const agora=()=>performance.now(),espera=ms=>new Promise(r=>setTimeout(r,ms));
  let gl={},sistemas={},js=0;
  const desfazer=[],P=Object.getPrototypeOf(renderer.getContext());
  for(const nome of ['linkProgram','getProgramParameter','texImage2D','texSubImage2D','generateMipmap','bufferData','bufferSubData','readPixels']){
    const o=P[nome];P[nome]=function(...a){const t=agora(),r=o.apply(this,a);const g=gl[nome]=gl[nome]||[0,0];g[0]++;g[1]+=agora()-t;return r;};desfazer.push(()=>{P[nome]=o;});
  }
  atualizarSistemas(0);const nomes=ORDEM_DOS_SISTEMAS.filter(n=>SISTEMAS.has(n)),ordem=sistemasEmOrdem;
  sistemasEmOrdem=ordem.map((f,i)=>dt=>{const t=agora();f(dt);sistemas[nomes[i]]=agora()-t;});desfazer.push(()=>{sistemasEmOrdem=ordem;});
  const laco=loop,z0=mapa==='vila'?6000:mapa==='sertao'?-6000:0,raio=mapa==='porto'?120:60,inicio=agora();
  loop=function(t){// eslint-disable-line no-global-assign
    const a=(agora()-inicio)/1000*6/raio,x=Math.sin(a)*raio,z=z0+Math.cos(a)*raio;
    player.hp=100;player.pos.set(x,groundY(x,z)+.1,z);camYaw=a*3;lastMouse=1e9;
    const t0=agora();laco(t);js=agora()-t0;
  };
  desfazer.push(()=>{loop=laco;});
  await espera(6000);// deixa carregar o que aparece logo no começo
  const quadros=[];let antes=0,memoria=performance.memory?.usedJSHeapSize||0,programas=renderer.info.programs.length;
  await new Promise(fim=>{
    const limite=agora()+segundos*1000;
    const olhar=t=>{
      if(antes){
        const m=performance.memory?.usedJSHeapSize||0,p=renderer.info.programs.length;
        quadros.push({s:+((t-inicio)/1000).toFixed(1),ms:t-antes,js,programas:p-programas,lixoMB:Math.max(0,Math.round((memoria-m)/1e6)),gl,sistemas});memoria=m;programas=p;
      }
      antes=t;gl={};sistemas={};
      if(agora()<limite)requestAnimationFrame(olhar);else fim();
    };
    requestAnimationFrame(olhar);
  });
  desfazer.forEach(f=>f());
  const ms=quadros.map(q=>q.ms).sort((a,b)=>a-b),mediana=ms[ms.length>>1],lentos=quadros.filter(q=>q.ms>mediana*1.8);
  const maiores=o=>Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?v[1]:v,Array.isArray(v)?v[0]:undefined]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v,n])=>k+(n?'×'+n:'')+' '+v.toFixed(1)).join(', ');
  const r={nivel:typeof QUALIDADE==='undefined'?'main':QUALIDADE.nivel,mapa,quadros:quadros.length,mediana:+mediana.toFixed(1),p99:+ms[Math.floor(ms.length*.99)].toFixed(1),pior:+ms.at(-1).toFixed(1),lentos:lentos.length,
    piores:lentos.sort((a,b)=>b.ms-a.ms).slice(0,15).map(q=>({s:q.s,ms:+q.ms.toFixed(1),js:+q.js.toFixed(1),programas:q.programas,lixoMB:q.lixoMB,gl:maiores(q.gl),sistemas:maiores(q.sistemas)}))};
  console.log(JSON.stringify(r));return r;
}
