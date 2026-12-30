'use strict';
// ===================== PASSE FINAL DE IMAGEM =====================
// Com algum efeito de imagem ligado, o mundo é desenhado numa tela intermediária e copiado para a tela
// de verdade com o ajuste. Sem nenhum ligado, o jogo desenha direto, como sempre, sem custo.
// Menus, mapa e textos são HTML por cima: nunca passam por aqui.
//
//   registrarPasse('nome',{uniforms,funcoes,codigo})  // codigo lê e escreve "vec3 cor"; vUv é a posição na tela
//   ligarPasse('nome',true)
const PASSES=new Map(),passesLigados=new Set();
const POS={alvo:null,cena:new THREE.Scene(),camera:new THREE.OrthographicCamera(-1,1,1,-1,0,1),malha:null,tamanho:new THREE.Vector2()};
POS.malha=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);POS.malha.frustumCulled=false;POS.cena.add(POS.malha);
function registrarPasse(nome,passe){
  if(PASSES.has(nome))throw Error('Passe de imagem registrado duas vezes: '+nome);
  PASSES.set(nome,passe);
}
function ligarPasse(nome,ligado){
  if(passesLigados.has(nome)===!!ligado)return;
  if(ligado)passesLigados.add(nome);else passesLigados.delete(nome);
  POS.malha.material?.dispose();POS.malha.material=null;
  if(!passesLigados.size){POS.alvo?.dispose();POS.alvo=null;return;}
  const ativos=[...PASSES].filter(([n])=>passesLigados.has(n)).map(([,p])=>p);
  POS.malha.material=new THREE.ShaderMaterial({
    uniforms:Object.assign({tela:{value:null}},...ativos.map(p=>p.uniforms)),depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader:'uniform sampler2D tela;varying vec2 vUv;\n'+ativos.map(p=>p.funcoes).join('\n')+
      '\nvoid main(){vec3 cor=texture2D(tela,vUv).rgb;\n'+ativos.map(p=>'{'+p.codigo+'}').join('\n')+'\ngl_FragColor=vec4(cor,1.0);}'
  });
}
function comecarPosprocesso(){
  if(!passesLigados.size)return false;
  const {x,y}=renderer.getDrawingBufferSize(POS.tamanho);
  if(!POS.alvo){
    // No WebGL 2 a tela intermediária mantém o serrilhado suavizado, como a tela normal.
    // stencilBuffer pede profundidade de 24 bits, igual à da tela. Sem ele o Three usa 16 e superfícies coladas piscam.
    const Alvo=renderer.capabilities.isWebGL2?THREE.WebGLMultisampleRenderTarget:THREE.WebGLRenderTarget;
    POS.alvo=new Alvo(x,y,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:true});
  }else if(POS.alvo.width!==x||POS.alvo.height!==y)POS.alvo.setSize(x,y);
  // O Three copia para a textura tudo o que a tela intermediária tiver. Só a cor é usada: a profundidade é criada
  // aqui e fica de fora da cópia, que no Windows custava alguns milissegundos por quadro.
  POS.alvo.depthBuffer=POS.alvo.stencilBuffer=true;renderer.setRenderTarget(POS.alvo);POS.alvo.depthBuffer=POS.alvo.stencilBuffer=false;return true;
}
function terminarPosprocesso(){
  renderer.setRenderTarget(null);
  POS.malha.material.uniforms.tela.value=POS.alvo.texture;
  // Os contadores de desenho continuam mostrando o mundo, não este retângulo.
  const contar=renderer.info.autoReset;renderer.info.autoReset=false;
  try{renderer.render(POS.cena,POS.camera);}finally{renderer.info.autoReset=contar;}
}
