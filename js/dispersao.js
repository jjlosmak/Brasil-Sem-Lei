'use strict';
// ===================== DISPERSÃO DE LUZ =====================
// O ar pega a cor do sol: a neblina fica quente do lado dele e azulada do lado oposto, e mais densa perto do chão.
// A conta da cor é a mesma do céu (updateEnv, em js/env.js), para a neblina e o horizonte nunca descasarem.
const DISP={frio:new THREE.Color(),sertao:0,direcao:new THREE.Vector3(),ligada:false};
const dispSol=new Float32Array(3),dispCrepusculo=new Float32Array(4),dispBrilho=new Float32Array(4),dispFrio=new Float32Array(4),dispAltura=new Float32Array(4);
const DISP_CORES={frioTarde:C(0x7d86c0),frioDia:C(0x9cc0ea),calor:C(0xf6e3b4)};
registrarTrecho('dispersao',{
  tipos:['basic','lambert','phong','standard','physical','points','dashed','sprite'],substituiNeblina:true,
  uniforms:{dispSol:{value:dispSol},dispCrepusculo:{value:dispCrepusculo},dispBrilho:{value:dispBrilho},dispFrio:{value:dispFrio},dispAltura:{value:dispAltura}},
  verticeAntes:`
    #ifdef USE_FOG
      varying vec3 vDisp;
    #endif`,
  // mvPosition já passou pelo traçado de Porto Dourado: daqui sai a direção certa no espaço desenhado.
  vertice:`
    #ifdef USE_FOG
      vDisp=mvPosition.xyz*mat3(viewMatrix);
    #endif`,
  fragmentoAntes:`
    #ifdef USE_FOG
      varying vec3 vDisp;
      uniform vec3 dispSol;
      uniform vec4 dispCrepusculo,dispBrilho,dispFrio,dispAltura;
    #endif`,
  fragmento:`
    #ifdef USE_FOG
      float dispLado=dot(normalize(vDisp),dispSol);
      float dispS=max(dispLado,0.0),dispS2=dispS*dispS;
      vec3 dispCor=mix(fogColor,dispFrio.rgb,dispFrio.a*max(-dispLado,0.0));
      dispCor=mix(dispCor,dispCrepusculo.rgb,dispCrepusculo.a*dispS2);
      dispCor=mix(dispCor,dispBrilho.rgb,dispBrilho.a*dispS2*dispS2*dispS2);
      // dispAltura: altura da câmera sobre o chão, espessura da camada, densidade no alto, densidade no chão
      float dispBaixo=exp(-max(dispAltura.x+vDisp.y,0.0)/dispAltura.y);
      float dispFator=smoothstep(fogNear,fogFar,fogDepth*mix(dispAltura.z,dispAltura.w,dispBaixo));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,dispCor,dispFator);
    #endif`
});
// Cor do ar rente ao horizonte na direção d. Mesma conta do shader acima.
function corDoAr(d,saida){
  const lado=d.dot(sunDir),s=Math.max(0,lado);
  saida.copy(hor).lerp(DISP.frio,dispFrio[3]*Math.max(0,-lado)).lerp(PAL.horT,dispCrepusculo[3]*s*s);
  return saida.lerp(glow,dispBrilho[3]*Math.pow(s,6));
}
// Chamada por updateEnv depois de escolher a cor do horizonte da hora.
function prepararDispersao(alturaSol,crepusculo,dia,brilho,nuvens){
  DISP.ligada=efeitoLigado('dispersao')&&!indoor;
  if(!DISP.ligada)return false;
  // Ar quente do Sertão ao meio-dia; entra e sai aos poucos.
  DISP.sertao=lerp(DISP.sertao,curMap==='sertao'?1:0,.03);
  hor.lerp(DISP_CORES.calor,.6*DISP.sertao*ss(.45,.85,alturaSol)*(1-nuvens*.8)*(1-Wc.fog));
  DISP.frio.copy(DISP_CORES.frioDia).lerp(DISP_CORES.frioTarde,crepusculo);
  dispSol.set(sunDir.toArray());
  dispFrio.set([...DISP.frio.toArray(),(.35*dia+.35*crepusculo)*(1-nuvens*.7)*(1-Wc.fog*.7)]);
  dispCrepusculo.set([...PAL.horT.toArray(),.35*crepusculo]);
  dispBrilho.set([...glow.toArray(),brilho]);
  const manha=ss(4.5,5.5,tod)*(1-ss(7,9,tod)),denso=Math.max(Wc.fog,manha*.8);
  dispAltura[1]=lerp(26,9,denso);dispAltura[2]=lerp(.86,.6,denso);dispAltura[3]=lerp(1.06,1.45,denso);
  return true;
}
registrarEfeito('dispersao',{titulo:'Ar com a cor do sol',ajuda:'O fundo fica quente do lado do sol e azulado do outro, com neblina mais baixa de manhã.',
  padrao:{leve:false,medio:true,alto:true},
  aplicar:ligado=>ligarTrecho('dispersao',ligado&&QUALIDADE.nivel!=='leve'),
  quadro:cam=>{
    // No Leve não há shader novo: a neblina inteira pega a cor do lado para onde a câmera olha.
    ligarTrecho('dispersao',QUALIDADE.nivel!=='leve');
    if(!DISP.ligada)return;
    if(QUALIDADE.nivel==='leve')corDoAr(cam.getWorldDirection(DISP.direcao),scene.fog.color);
    dispAltura[0]=camera.position.y-groundY(camera.position.x,camera.position.z);
  }});
