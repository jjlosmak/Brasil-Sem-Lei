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
  const X=x+pesoTracado(x,TRACADO_LIM_X)*pesoTracado(z,TRACADO_LIM_Z)*curvaTracado(z,TRACADO_X);
  return {x:X,z:z+pesoTracado(z,TRACADO_LIM_Z)*pesoTracado(X,TRACADO_LIM_X)*curvaTracado(X,TRACADO_Z)};
}
function portoOrigem(X,Z){
  // As duas etapas são cisalhamentos monotônicos amortecidos nas bordas.
  // Dentro da cidade o peso é 1, então cada etapa se inverte diretamente.
  const dz=pesoTracado(X,TRACADO_LIM_X)*curvaTracado(X,TRACADO_Z);
  let z=Z-dz*pesoTracado(Z,TRACADO_LIM_Z);
  if(Math.abs(Z)+Math.abs(dz)>TRACADO_LIM_Z[0]){
    for(let i=0;i<18;i++)z=Z-dz*pesoTracado(z,TRACADO_LIM_Z);
  }
  const dx=pesoTracado(z,TRACADO_LIM_Z)*curvaTracado(z,TRACADO_X);
  let x=X-dx*pesoTracado(X,TRACADO_LIM_X);
  if(Math.abs(X)+Math.abs(dx)>TRACADO_LIM_X[0]){
    for(let i=0;i<18;i++)x=X-dx*pesoTracado(x,TRACADO_LIM_X);
  }
  return {x,z};
}
function posiçãoTraçada(map,x,z){return map==='porto'?portoTraçado(x,z):{x,z};}
function direçãoTraçada(map,x,z,heading){
  if(map!=='porto')return heading;
  const a=portoTraçado(x,z),b=portoTraçado(x-Math.sin(heading),z-Math.cos(heading));
  return Math.atan2(a.x-b.x,a.z-b.z);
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
    #endif
  `;
  const project=`
    #include <project_vertex>
    #ifdef USE_FOG
      vec4 cityPosition=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        cityPosition=instanceMatrix*cityPosition;
      #endif
      cityPosition=modelMatrix*cityPosition;
      cityPosition.xz=portoLayout(cityPosition.xz);
      gl_Position=projectionMatrix*viewMatrix*cityPosition;
    #endif
  `;
  const seen=new Set();
  for(const type of ['basic','lambert','phong','standard','physical','points','dashed']){
    const shader=THREE.ShaderLib[type];
    if(!shader||seen.has(shader))continue;
    seen.add(shader);
    shader.vertexShader=fn+shader.vertexShader.replace('#include <project_vertex>',project);
  }
}

const cameraTraçada=new THREE.PerspectiveCamera(),visãoTraçada=new THREE.Vector3(),focoTraçado=new THREE.Vector3();
function atualizarCameraTraçada(){
  camera.updateMatrixWorld();
  if(curMap!=='porto'||indoor)return camera;
  cameraTraçada.copy(camera,false);
  const p=camera.position;
  camera.getWorldDirection(visãoTraçada);
  focoTraçado.copy(p).addScaledVector(visãoTraçada,aiming?22:12);
  const eye=portoTraçado(p.x,p.z),target=portoTraçado(focoTraçado.x,focoTraçado.z);
  // O vetor vertical da câmera original conserva a inclinação nas batidas.
  cameraTraçada.up.setFromMatrixColumn(camera.matrixWorld,1);
  cameraTraçada.position.set(eye.x,p.y,eye.z);
  cameraTraçada.lookAt(target.x,focoTraçado.y,target.z);
  cameraTraçada.updateMatrixWorld();
  return cameraTraçada;
}
function projetarEntidade(p){
  if(curMap==='porto'&&!indoor){
    const q=portoTraçado(p.x,p.z);
    p.x=q.x;p.z=q.z;
    return p.project(cameraTraçada);
  }
  return p.project(camera);
}
// O Three.js testa a visibilidade da malha antes de aplicar a projeção da cidade.
function prepararLimitesTraçado(){
  scene.updateMatrixWorld(true);
  const p=new THREE.Vector3(),scale=new THREE.Vector3(),bounds=new Map();
  scene.traverse(o=>{
    if(!o.isMesh||!o.frustumCulled||o.isInstancedMesh)return;
    if(Array.isArray(o.material)?o.material.every(m=>!m.fog):!o.material.fog)return;
    o.getWorldPosition(p);
    if(Math.abs(p.x)>510||Math.abs(p.z)>655)return;
    o.getWorldScale(scale);
    const unit=Math.max(Math.abs(scale.x),Math.abs(scale.y),Math.abs(scale.z));
    if(unit>.01)bounds.set(o.geometry,Math.max(bounds.get(o.geometry)||0,95/unit));
  });
  for(const [geo,margin] of bounds){
    if(!geo.boundingSphere)geo.computeBoundingSphere();
    geo.boundingSphere.radius+=margin;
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
