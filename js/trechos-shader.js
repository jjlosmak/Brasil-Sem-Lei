'use strict';
// ===================== TRECHOS DE SHADER =====================
// Liga e desliga pedaços de shader em todos os materiais do Three, sem material próprio.
// Assim a deformação de Porto Dourado (js/tracado.js) continua valendo, e um trecho desligado some do
// programa: não custa nada na placa de vídeo.
//
//   registrarTrecho('nome',{tipos:['lambert'],uniforms:{...},verticeAntes,vertice,fragmentoAntes,fragmento});
//   ligarTrecho('nome',true);
//
// "Antes" são declarações. "vertice" roda no fim do vértice (transformed, mvPosition e objectNormal prontos).
// "fragmento" roda com a cor já iluminada, antes da neblina; com substituiNeblina, roda no lugar dela.
const TRECHOS_SHADER=new Map(),trechosLigados=new Set(),shadersBase=new Map();
function registrarTrecho(nome,trecho){
  if(TRECHOS_SHADER.has(nome))throw Error('Trecho de shader registrado duas vezes: '+nome);
  TRECHOS_SHADER.set(nome,trecho);
  // O Three copia os uniforms por material. Vetor em Float32Array é copiado por referência, então um só valor serve a todos.
  for(const tipo of trecho.tipos)Object.assign(THREE.ShaderLib[tipo].uniforms,trecho.uniforms);
}
const chaveOriginalPrograma=THREE.Material.prototype.customProgramCacheKey;
let chaveTrechos='';
THREE.Material.prototype.customProgramCacheKey=function(){return chaveOriginalPrograma.call(this)+chaveTrechos;};
function ligarTrecho(nome,ligado){
  if(!TRECHOS_SHADER.has(nome))throw Error('Trecho de shader não registrado: '+nome);
  if(trechosLigados.has(nome)===ligado)return;
  if(ligado)trechosLigados.add(nome);else trechosLigados.delete(nome);
  const ativos=[...TRECHOS_SHADER].filter(([n])=>trechosLigados.has(n)).map(([,t])=>t);
  chaveTrechos=trechosLigados.size?'|'+[...trechosLigados].sort().join('+'):'';
  for(const tipo of new Set([...TRECHOS_SHADER.values()].flatMap(t=>t.tipos))){
    const shader=THREE.ShaderLib[tipo];
    if(!shadersBase.has(tipo))shadersBase.set(tipo,[shader.vertexShader,shader.fragmentShader]);
    const [vertice,fragmento]=shadersBase.get(tipo),meus=ativos.filter(t=>t.tipos.includes(tipo));
    const junta=campo=>meus.map(t=>t[campo]||'').join('\n');
    shader.vertexShader=vertice.replace('void main()',()=>junta('verticeAntes')+'\nvoid main()')
      .replace('#include <fog_vertex>',()=>'#include <fog_vertex>\n'+junta('vertice'));
    shader.fragmentShader=fragmento.replace('void main()',()=>junta('fragmentoAntes')+'\nvoid main()')
      .replace('#include <fog_fragment>',()=>junta('fragmento')+(meus.some(t=>t.substituiNeblina)?'':'\n#include <fog_fragment>'));
  }
  // O Three confere a neblina da cena a cada desenho: um objeto novo faz cada material refazer o programa.
  scene.fog=scene.fog.clone();
}
