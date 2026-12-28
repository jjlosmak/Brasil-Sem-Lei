'use strict';
// ===================== PRIMEIRO DESENHO DE CADA MAPA =====================
// A placa de vídeo só prepara um material ou uma textura quando ele aparece pela primeira vez, e isso para o jogo
// por um quadro: era o que travava a primeira conversa, quando a câmera virava para um lado ainda não visto.
// Aqui o mapa inteiro é desenhado uma vez, na chegada, com a tela preta por cima: a espera parece uma troca de
// lugar, e não uma travada. Trocar os efeitos gráficos muda os materiais, então prepara tudo de novo.
const AQUECER={mapa:null,prontos:new Set(),espera:0};
function esquecerMapasProntos(){AQUECER.prontos.clear();AQUECER.mapa=null;}
// Diz se o quadro pode ser desenhado. Na troca de mapa, dois quadros ficam pretos antes do trabalho pesado.
function mapaPreparado(renderCam){
  if(AQUECER.mapa!==curMap){AQUECER.mapa=curMap;AQUECER.espera=2;renderer.domElement.style.visibility='hidden';}
  if(AQUECER.espera>0&&--AQUECER.espera>0)return false;
  if(!AQUECER.prontos.has(curMap)){
    AQUECER.prontos.add(curMap);
    const foraDoQuadro=[];scene.traverseVisible(o=>{if(o.frustumCulled&&(o.isMesh||o.isLine||o.isPoints)){o.frustumCulled=false;foraDoQuadro.push(o);}});
    try{renderizarMundo(renderCam);}finally{for(const o of foraDoQuadro)o.frustumCulled=true;}
  }
  renderer.domElement.style.visibility='';
  return true;
}
