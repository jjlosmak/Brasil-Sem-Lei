'use strict';
// ===================== PRIMEIRO DESENHO DE CADA MAPA =====================
// A placa de vídeo só prepara um material ou uma textura quando ele aparece pela primeira vez, e isso para o jogo
// por um quadro: era o que travava a primeira conversa, quando a câmera virava para um lado ainda não visto.
// Aqui o mapa inteiro é desenhado uma vez, na chegada, por baixo do quadro normal. A imagem não muda.
let mapaAquecido=null;
function aquecerMapa(renderCam){
  if(mapaAquecido===curMap)return;mapaAquecido=curMap;
  const foraDoQuadro=[];scene.traverseVisible(o=>{if(o.frustumCulled&&(o.isMesh||o.isLine||o.isPoints)){o.frustumCulled=false;foraDoQuadro.push(o);}});
  try{renderizarMundo(renderCam);}finally{for(const o of foraDoQuadro)o.frustumCulled=true;}
}
