'use strict';
// Mede o FPS das cenas do guia de realismo. Roda dentro da página do jogo, já com a campanha aberta
// (cole no console do navegador e chame): await medirFPS()  → tabela por cena e nível.
// Janela visível e na frente. Para passar do limite do monitor, abra o navegador com
//   --disable-frame-rate-limit --disable-gpu-vsync
async function medirFPS({segundos=8,niveis=typeof escolherNivel==='function'?['leve','medio','alto']:['main']}={}){
  const cenas={
    'Porto de dia, praia':['porto',140,-20,-.6,10,0],'Vila, fim da tarde':['vila',20,6010,.5,17.2,0],
    'São Bento, meio-dia':['sertao',10,-5985,.4,12,0],'Porto à noite, chuva':['porto',30,20,.3,21,2]
  };
  const quadro=()=>new Promise(r=>requestAnimationFrame(r)),tabela=[];
  for(const nivel of niveis){
    if(nivel!=='main')escolherNivel(nivel);
    for(const [cena,[mapa,x,z,yaw,hora,clima]] of Object.entries(cenas)){
      if(curMap!==mapa)setMap(mapa);
      const fixar=()=>{player.pos.set(x,groundY(x,z)+.1,z);camYaw=yaw;camPitch=.12;lastMouse=1e9;tod=hora;wTimer=99;player.hp=100;};
      __game.setTime(hora);__game.setWeather(clima);fixar();camInit=false;
      for(const fim=performance.now()+4000;performance.now()<fim;){fixar();await quadro();}
      const ms=[];let antes=performance.now();
      for(const fim=antes+segundos*1000;performance.now()<fim;){fixar();const t=await quadro();if(ms.length||t>antes)ms.push(t-antes);antes=t;}
      ms.sort((a,b)=>a-b);const media=ms.reduce((a,b)=>a+b,0)/ms.length;
      tabela.push({nivel,cena,fps:Math.round(1000/media),ms:+media.toFixed(2),p95:+ms[Math.floor(ms.length*.95)].toFixed(2),desenhos:renderer.info.render.calls,visivel:document.visibilityState});
    }
  }
  console.table(tabela);return tabela;
}
