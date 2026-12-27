'use strict';
// Uma transformação contínua liga as diferentes orientações da malha de Porto Dourado.
// Física e saves usam as coordenadas do traçado original. As mesmas funções colocam
// rua, ocupantes e destinos no espaço exibido, sem precisar migrar posições salvas.
const TRACADO_X={inclinação:.16,limites:[-380,395],trechos:[[-.53,-32,28],[.57,118,39],[-.48,219,50]]};
const TRACADO_Z={inclinação:-.17,limites:[-220,250],trechos:[[.48,-33,23],[-.52,91,26]]};
const TRACADO_LIM_X=[220,500],TRACADO_LIM_Z=[380,650];
const pesoTracado=(value,lim)=>1-ss(lim[0],lim[1],Math.abs(value));
function curvaTracado(value,perfil){
  const t=clamp(value,perfil.limites[0],perfil.limites[1]);
  let delta=t*perfil.inclinação;
  for(const [coef,center,width] of perfil.trechos){
    const d=t-center;
    const q=clamp(d+width,0,2*width);
    delta+=coef*(q*q/(4*width)+Math.max(0,d-width));
  }
  return delta;
}
function portoTraçado(x,z){
  if(Math.abs(x)>=TRACADO_LIM_X[1]||Math.abs(z)>=TRACADO_LIM_Z[1])return {x,z};
  const X=x+pesoTracado(x,TRACADO_LIM_X)*pesoTracado(z,TRACADO_LIM_Z)*curvaTracado(z,TRACADO_X);
  return {x:X,z:z+pesoTracado(z,TRACADO_LIM_Z)*pesoTracado(X,TRACADO_LIM_X)*curvaTracado(X,TRACADO_Z)};
}
function inverterEixoPorto(target,shift,limits){
  const [inner,outer]=limits;
  if(shift===0||Math.abs(target)>=outer)return target;
  if(Math.abs(target-shift)<=inner)return target-shift;

  // O cisalhamento é monotônico e o peso está entre zero e um.
  let low=target-Math.max(0,shift),high=target-Math.min(0,shift);
  let value=target-shift*pesoTracado(target,limits);
  for(let i=0;i<48;i++){
    const error=(value-target)+shift*pesoTracado(value,limits);
    if(Math.abs(error)<=1e-12)return value;
    if(error<0)low=value;
    else high=value;

    const t=clamp((Math.abs(value)-inner)/(outer-inner),0,1);
    const derivative=1-shift*6*t*(1-t)*Math.sign(value)/(outer-inner);
    const candidate=value-error/derivative;
    // Na borda, mantém o passo de Newton dentro do intervalo da solução.
    value=candidate>low&&candidate<high?candidate:(low+high)*.5;
  }
  return value;
}
function portoOrigem(X,Z){
  const dz=pesoTracado(X,TRACADO_LIM_X)*curvaTracado(X,TRACADO_Z);
  const z=inverterEixoPorto(Z,dz,TRACADO_LIM_Z);
  const dx=pesoTracado(z,TRACADO_LIM_Z)*curvaTracado(z,TRACADO_X);
  const x=inverterEixoPorto(X,dx,TRACADO_LIM_X);
  return {x,z};
}
function posiçãoTraçada(map,x,z){return map==='porto'?portoTraçado(x,z):{x,z};}
function baseDirecionalPorto(x,z){
  const step=.01,origin=portoTraçado(x,z);
  const alongX=portoTraçado(x+step,z),alongZ=portoTraçado(x,z+step);
  return {origin,xx:alongX.x-origin.x,xz:alongZ.x-origin.x,zx:alongX.z-origin.z,zz:alongZ.z-origin.z};
}
function rumoVisualPorto(base,heading){
  const x=Math.sin(heading),z=Math.cos(heading);
  return Math.atan2(base.xx*x+base.xz*z,base.zx*x+base.zz*z);
}
function direçãoTraçada(map,x,z,heading){
  return map==='porto'?rumoVisualPorto(baseDirecionalPorto(x,z),heading):heading;
}
function passoManualPorto(x,z,heading,turn,distance){
  const base=baseDirecionalPorto(x,z);
  const yaw=rumoVisualPorto(base,heading)+turn;
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const {origin}=base;
  const next=portoOrigem(origin.x-sin*distance,origin.z-cos*distance);
  const end=baseDirecionalPorto(next.x,next.z);
  // Inverte a base local para que o rumo desenhado continue sendo o comandado.
  next.heading=Math.atan2(end.zz*sin-end.xz*cos,end.xx*cos-end.zx*sin);
  return next;
}
function caminhoTraçado(points,map,visit){
  if(!points.length)return;
  visit(posiçãoTraçada(map,points[0].x,points[0].z),0);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    const count=map==='porto'?Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/8)):1;
    for(let j=1;j<=count;j++)visit(posiçãoTraçada(map,lerp(a.x,b.x,j/count),lerp(a.z,b.z,j/count)),i);
  }
}

// Three.js aplica o traçado na projeção das malhas do mundo. A luz e a sombra
// continuam usando o mesmo espaço da geometria de origem, inclusive nas instâncias.
function instalarTraçado(){
  const number=n=>Number(n).toFixed(4);
  const formula=(value,perfil)=>{
    const p=`clamp(${value},${perfil.limites.map(number).join(',')})`;
    const termos=perfil.trechos.map(([a,b,c])=>`(${number(a)} * portoDobra(${p} - (${number(b)}), ${number(c)}))`);
    return [`(${number(perfil.inclinação)} * ${p})`,...termos].join(' + ');
  };
  const weight=(value,[a,b])=>`(1.0 - smoothstep(${number(a)}, ${number(b)}, abs(${value})))`;
  const fn=`
    #ifdef PORTO_ANCORA
    attribute vec2 portoAnchor;
    #endif
    #ifdef USE_FOG
    float portoDobra(float d, float width){
      float q=clamp(d+width,0.0,2.0*width);
      return q*q/(4.0*width)+max(0.0,d-width);
    }
    vec2 portoLayout(vec2 p){
      float wx=${weight('p.x',TRACADO_LIM_X)};
      float wz=${weight('p.y',TRACADO_LIM_Z)};
      float x=p.x+wx*wz*(${formula('p.y',TRACADO_X)});
      return vec2(x,p.y+wz*${weight('x',TRACADO_LIM_X)}*(${formula('x',TRACADO_Z)}));
    }
    vec2 portoObject(vec2 point, vec2 anchor){
      vec2 center=portoLayout(anchor);
      vec2 north=normalize(portoLayout(anchor+vec2(0.0,0.1))-center);
      vec2 offset=point-anchor;
      return center+vec2(north.y*offset.x+north.x*offset.y,north.y*offset.y-north.x*offset.x);
    }
    #endif
  `;
  const project=`
    vec4 mvPosition=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
      mvPosition=instanceMatrix*mvPosition;
    #endif
    #if defined(USE_FOG) && !defined(PORTO_RIGIDO)
      vec4 cityPosition=modelMatrix*mvPosition;
      #ifdef PORTO_SUPERFICIE
        cityPosition.xz=portoLayout(cityPosition.xz);
      #else
        #ifdef PORTO_ANCORA
          vec4 anchor=vec4(portoAnchor.x,0.0,portoAnchor.y,1.0);
        #elif defined(USE_INSTANCING)
          vec4 anchor=instanceMatrix[3];
        #else
          vec4 anchor=vec4(0.0,0.0,0.0,1.0);
        #endif
        vec2 cityAnchor=(modelMatrix*anchor).xz;
        // Malha com vértices em coordenada de mundo tem âncora (0,0) mesmo na Vila (z=6000) ou em São Bento:
        // o ponto também precisa estar em Porto Dourado, senão a peça é jogada para longe.
        if(abs(cityPosition.z)<3000.0&&abs(cityAnchor.x)<${number(TRACADO_LIM_X[1])}&&abs(cityAnchor.y)<${number(TRACADO_LIM_Z[1])}){
          cityPosition.xz=portoObject(cityPosition.xz,cityAnchor);
        }
      #endif
      mvPosition=viewMatrix*cityPosition;
    #else
      mvPosition=modelViewMatrix*mvPosition;
    #endif
    gl_Position=projectionMatrix*mvPosition;
  `;
  const seen=new Set();
  for(const type of ['basic','lambert','phong','standard','physical','points','dashed']){
    const shader=THREE.ShaderLib[type];
    if(!shader||seen.has(shader))continue;
    seen.add(shader);
    const flexible=type==='points'||type==='dashed'?'#define PORTO_SUPERFICIE\n':'';
    shader.vertexShader=flexible+fn+shader.vertexShader.replace('#include <project_vertex>',project);
  }
}

const raízesRígidas=new WeakMap(),matrizesRígidas=new WeakMap(),estadoRígido=new WeakMap();
const materiaisTraçado={PORTO_RIGIDO:new WeakMap(),PORTO_SUPERFICIE:new WeakMap(),PORTO_ANCORA:new WeakMap()},listaRígida=[];
const origemRígida=new THREE.Vector3(),rotaçãoRígida=new THREE.Quaternion();
const cameraTraçada=new THREE.PerspectiveCamera();
function registrarModeloRígido(root,anchor=null){raízesRígidas.set(root,anchor);}
function matrizModeloRígido(root){
  let matrix=matrizesRígidas.get(root);
  if(!matrix){matrix=new THREE.Matrix4();matrizesRígidas.set(root,matrix);}
  const world=root.matrixWorld;
  const anchor=raízesRígidas.get(root);
  if(anchor)origemRígida.set(anchor.x,0,anchor.z);
  else origemRígida.setFromMatrixPosition(world);
  const heading=anchor?0:Math.atan2(world.elements[8],world.elements[10]);
  const {x,z}=origemRígida,p=portoTraçado(x,z);
  matrix.makeRotationY(direçãoTraçada('porto',x,z,heading)-heading);
  origemRígida.applyMatrix4(matrix);
  matrix.setPosition(p.x-origemRígida.x,0,p.z-origemRígida.z);
  return matrix;
}
function materialComTraçado(material,define){
  if(material.defines?.[define])return material;
  const cache=materiaisTraçado[define];
  let visual=cache.get(material);
  if(!visual){
    visual=material.clone();
    visual.defines={...material.defines,[define]:1};
    // A variante tem seu próprio programa e lê os valores do material original.
    // Luz de freio, cor, transparência e textura continuam respondendo à animação.
    for(const key of Object.keys(material)){
      if(['id','uuid','defines','type','_listeners'].includes(key))continue;
      Object.defineProperty(visual,key,{configurable:true,enumerable:true,get:()=>material[key]});
    }
    cache.set(material,visual);
  }
  return visual;
}
function materiaisComTraçado(material,define){
  return Array.isArray(material)?material.map(m=>materialComTraçado(m,define)):materialComTraçado(material,define);
}
function superficiePorto(mesh){
  mesh.material=materiaisComTraçado(mesh.material,'PORTO_SUPERFICIE');
  return mesh;
}
function objetoComAncoraPorto(mesh,anchor=ancoraCenarioPorto){
  if(anchor)registrarModeloRígido(mesh,anchor);
  return mesh;
}
function malhaComAncorasPorto(mesh){
  mesh.material=materiaisComTraçado(mesh.material,'PORTO_ANCORA');
  return mesh;
}
function antesDeDesenharRígido(...args){
  const state=estadoRígido.get(this);
  state.before.apply(this,args);
  if(CIN.ligado){
    // Só a posição na tela segue o traçado. A sombra é procurada no lugar de origem, onde ela foi desenhada.
    const matriz=state.matrix,visual=state.visual||(state.visual=new THREE.Matrix4());
    this.modelViewMatrix.multiplyMatrices=function(vista,mundo){return THREE.Matrix4.prototype.multiplyMatrices.call(this,vista,visual.multiplyMatrices(matriz,mundo));};
    return;
  }
  state.originalMatrix.copy(this.matrixWorld);
  this.matrixWorld.premultiply(state.matrix);
}
function depoisDeDesenharRígido(...args){
  const state=estadoRígido.get(this);
  if(Object.hasOwn(this.modelViewMatrix,'multiplyMatrices'))delete this.modelViewMatrix.multiplyMatrices;
  else this.matrixWorld.copy(state.originalMatrix);
  state.after.apply(this,args);
}
function prepararModelosRígidos(object){
  if(!object.visible)return;
  if(!raízesRígidas.has(object)){
    for(const child of object.children)prepararModelosRígidos(child);
    return;
  }
  const matrix=matrizModeloRígido(object);
  object.traverseVisible(mesh=>{
    if(!mesh.isMesh)return;
    let state=estadoRígido.get(mesh);
    if(!state){state={originalMatrix:new THREE.Matrix4()};estadoRígido.set(mesh,state);}
    state.matrix=matrix;state.material=mesh.material;
    state.before=mesh.onBeforeRender;state.after=mesh.onAfterRender;
    if(state.source!==mesh.material){
      state.source=mesh.material;
      state.variant=materiaisComTraçado(mesh.material,'PORTO_RIGIDO');
    }
    mesh.material=state.variant;
    mesh.onBeforeRender=antesDeDesenharRígido;mesh.onAfterRender=depoisDeDesenharRígido;
    listaRígida.push(mesh);
  });
}
function restaurarModelosRígidos(){
  for(const mesh of listaRígida){
    const state=estadoRígido.get(mesh);
    mesh.material=state.material;
    mesh.onBeforeRender=state.before;mesh.onAfterRender=state.after;
    state.matrix=null;
  }
  listaRígida.length=0;
}
function olharCidade(target){camera.lookAt(target);}
function atualizarCameraTraçada(){
  camera.updateMatrixWorld();
  if(curMap!=='porto'||indoor)return camera;
  // A rigidez da câmera preserva o ângulo, a lente e a distância ao personagem.
  // Só transportamos o conjunto para a posição e o rumo correspondentes à rua.
  const actor=player.car?.mesh||player.group;
  const close=started&&camera.position.distanceToSquared(actor.position)<26*26;
  const anchor=close?actor:camera;
  anchor.updateWorldMatrix(true,false);
  const matrix=matrizModeloRígido(anchor);
  cameraTraçada.near=camera.near;cameraTraçada.far=camera.far;
  cameraTraçada.fov=camera.fov;cameraTraçada.aspect=camera.aspect;
  cameraTraçada.layers.mask=camera.layers.mask;
  cameraTraçada.projectionMatrix.copy(camera.projectionMatrix);
  cameraTraçada.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  cameraTraçada.position.copy(camera.position).applyMatrix4(matrix);
  rotaçãoRígida.setFromRotationMatrix(matrix);
  cameraTraçada.quaternion.copy(camera.quaternion).premultiply(rotaçãoRígida);
  cameraTraçada.updateMatrixWorld();
  return cameraTraçada;
}
function projetarEntidade(p,root){
  if(curMap==='porto'&&!indoor){
    let actor=null;
    for(let node=root;node;node=node.parent)if(raízesRígidas.has(node))actor=node;
    if(actor){
      actor.updateWorldMatrix(true,false);
      p.applyMatrix4(matrizModeloRígido(actor));
    }else{
      const q=portoTraçado(p.x,p.z);
      p.x=q.x;p.z=q.z;
    }
    return p.project(cameraTraçada);
  }
  return p.project(camera);
}
const matrizVisívelPorto=new THREE.Matrix4(),esferaVisívelPorto=new THREE.Sphere();
function malhaNoQuadroPorto(frustum,object){
  const g=object.geometry;
  if(!g.boundingSphere)g.computeBoundingSphere();
  const sphere=esferaVisívelPorto.copy(g.boundingSphere).applyMatrix4(object.matrixWorld);
  const rigid=estadoRígido.get(object)?.matrix;
  if(rigid){sphere.applyMatrix4(rigid);return frustum.intersectsSphere(sphere);}
  const {x,z}=sphere.center;
  const fog=Array.isArray(object.material)?object.material.some(m=>m.fog):object.material.fog;
  if(fog&&Math.abs(x)-sphere.radius<TRACADO_LIM_X[1]&&Math.abs(z)-sphere.radius<TRACADO_LIM_Z[1]){
    const p=portoTraçado(x,z);
    sphere.center.x=p.x;sphere.center.z=p.z;
    // A folga acompanha o tamanho da malha e os limites do cisalhamento.
    sphere.radius*=2;
  }
  return frustum.intersectsSphere(sphere);
}
function renderizarMundo(renderCam,portoVisível=renderCam===cameraTraçada){
  quadroDosEfeitos(renderCam);
  const cinema=CIN.ligado;
  if(cinema)comecarCinema();
  const comPasseFinal=!cinema&&comecarPosprocesso();
  try{desenharMundo(renderCam,portoVisível);}finally{if(cinema)terminarCinema(renderCam);else if(comPasseFinal)terminarPosprocesso();}
}
function desenharMundo(renderCam,portoVisível){
  if(!portoVisível){renderer.render(scene,renderCam);return;}
  renderCam.updateMatrixWorld();
  const proto=THREE.Frustum.prototype,fromMatrix=proto.setFromProjectionMatrix;
  matrizVisívelPorto.multiplyMatrices(renderCam.projectionMatrix,renderCam.matrixWorldInverse);
  let viewFrustum;
  // Three r128 faz a seleção do quadro antes da passagem de sombras.
  // Só o frustum da câmera visível usa as coordenadas deformadas.
  proto.setFromProjectionMatrix=function(matrix){
    if(!viewFrustum&&matrix.equals(matrizVisívelPorto)){
      viewFrustum=this;
      this.intersectsObject=function(object){return malhaNoQuadroPorto(this,object);};
    }
    return fromMatrix.call(this,matrix);
  };
  const autoUpdate=scene.autoUpdate;
  try{
    scene.updateMatrixWorld();scene.autoUpdate=false;
    prepararModelosRígidos(scene);
    renderer.render(scene,renderCam);
  }
  finally{
    restaurarModelosRígidos();
    scene.autoUpdate=autoUpdate;
    proto.setFromProjectionMatrix=fromMatrix;
    if(viewFrustum)delete viewFrustum.intersectsObject;
  }
}
function construirMapaTraçado(){
  const origem=MAPC.porto;
  const x0=-248,z0=-450,c=makeCanvas(765,1242);
  const source=origem.c.getContext('2d').getImageData(0,0,origem.c.width,origem.c.height);
  const g=c.getContext('2d'),output=g.createImageData(c.width,c.height);
  const data=output.data,input=source.data;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
    const p=portoOrigem(x0+x/MAP_S,z0+y/MAP_S);
    const u=Math.round((p.x-origem.x0)*MAP_S),v=Math.round((p.z-origem.z0)*MAP_S);
    const index=(y*c.width+x)*4;
    if(p.x>=SHORE){
      data[index]=61;data[index+1]=124;data[index+2]=184;
    }else if(u>=0&&u<source.width&&v>=0&&v<source.height){
      const src=(v*source.width+u)*4;
      data[index]=input[src];data[index+1]=input[src+1];data[index+2]=input[src+2];
    }else{
      data[index]=58;data[index+1]=58;data[index+2]=63;
    }
    data[index+3]=255;
  }
  g.putImageData(output,0,0);
  MAPC.porto={c,x0,z0};
}
