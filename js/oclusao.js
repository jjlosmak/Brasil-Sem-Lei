'use strict';
// ===================== OCLUSÃO DE AMBIENTE =====================
// 1. Cantos e pés de parede: a sombra é assada uma vez por mapa, numa textura vista de cima que guarda a
//    distância até a parede mais próxima. As casas são caixas grandes, sem vértices no meio: cor por vértice
//    escureceria a parede inteira em vez de só o canto. Nada é recalculado a cada quadro.
// 2. Sombra de contato: um borrão no chão embaixo de carros e pessoas, tudo em uma chamada de desenho.
//    Postes, bancos e árvores ficam parados, então já saem na textura assada.
const OCL={passo:.25,lado:3072,alcance:1,altura:.35,regioes:null,atual:null,obra:undefined};
const oclTextura=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);
oclTextura.magFilter=oclTextura.minFilter=THREE.LinearFilter;oclTextura.generateMipmaps=false;
oclTextura.clone=()=>oclTextura;// o Three clona uniforms por material; esta textura precisa ser uma só
const oclArea=new Float32Array(4),oclAltura=new Float32Array(2);// x0, z0, 1/largura, 1/profundidade; base e escala da altura
registrarTrecho('oclusao',{
  tipos:['lambert','phong'],
  uniforms:{oclMapa:{value:oclTextura},oclArea:{value:oclArea},oclAltura:{value:oclAltura}},
  verticeAntes:`
    #if defined(USE_FOG) && !defined(PORTO_RIGIDO)
      varying vec4 vOcl;
    #endif`,
  vertice:`
    #if defined(USE_FOG) && !defined(PORTO_RIGIDO)
      vec4 oclPonto=vec4(transformed,1.0);
      vec3 oclNormal=objectNormal;
      #ifdef USE_INSTANCING
        oclPonto=instanceMatrix*oclPonto;
        // A normal de uma caixa esticada divide pela escala, não multiplica.
        mat3 oclBase=mat3(instanceMatrix);
        oclNormal/=vec3(dot(oclBase[0],oclBase[0]),dot(oclBase[1],oclBase[1]),dot(oclBase[2],oclBase[2]));
        oclNormal=oclBase*oclNormal;
      #endif
      oclPonto=modelMatrix*oclPonto;
      oclNormal=normalize(mat3(modelMatrix)*oclNormal);
      vOcl=vec4(oclPonto.xz+oclNormal.xz*.5,oclPonto.y,oclNormal.y);
    #endif`,
  fragmentoAntes:`
    #if defined(USE_FOG) && !defined(PORTO_RIGIDO)
      varying vec4 vOcl;
      uniform sampler2D oclMapa;
      uniform vec4 oclArea;
      uniform vec2 oclAltura;
    #endif`,
  fragmento:`
    #if defined(USE_FOG) && !defined(PORTO_RIGIDO)
      vec2 oclUv=(vOcl.xy-oclArea.xy)*oclArea.zw;
      if(oclUv.x>0.0&&oclUv.y>0.0&&oclUv.x<1.0&&oclUv.y<1.0){
        vec4 ocl=texture2D(oclMapa,oclUv);
        float chao=oclAltura.x+ocl.g*oclAltura.y,topo=oclAltura.x+ocl.b*oclAltura.y;
        float subida=vOcl.z-chao;
        float parede=1.0-smoothstep(.3,.75,abs(vOcl.w));
        // Na parede, o ponto fica a meio metro dela: mais perto que isso é outra parede, ou seja, um canto.
        float canto=parede*(1.0-smoothstep(.08,.43,ocl.r))*(1.0-smoothstep(topo-.6,topo+.1,vOcl.z));
        float pe=parede*(1.0-smoothstep(0.0,.95,subida))*step(-.6,subida)*step(ocl.r,.9);
        float piso=step(.75,vOcl.w)*(1.0-smoothstep(0.0,.85,ocl.r))*(1.0-smoothstep(.35,.7,abs(subida)));
        gl_FragColor.rgb*=(1.0-.34*canto)*(1.0-.36*pe)*(1.0-.42*piso);
      }
    #endif`
});

// Risco de cada parede no chão: onde uma face em pé cruza a altura de .35 m.
function riscosDeParede(){
  const regioes={porto:[],vila:[],sertao:[],int:[]},a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3();
  const matriz=new THREE.Matrix4(),naInstancia=new THREE.Matrix4(),vivos=new Set([...vehicles.map(v=>v.mesh),...peds.map(p=>p.group),...props.map(p=>p.g),player.group]);
  const cantos=[a,b,c],mapas=new Set([portoGroup,mapGroups.vila,mapGroups.sertao,...Object.values(INTERIORS).map(r=>r.g)]);// ficam escondidos quando o Lucas está em outro lugar
  scene.updateMatrixWorld();
  const visitar=obj=>{
    if(vivos.has(obj)||!obj.visible&&!mapas.has(obj)||raízesRígidas.has(obj)&&!raízesRígidas.get(obj))return;// quem anda não deixa marca no cenário
    const mat=[].concat(obj.material||[]);
    if(obj.isMesh&&obj.geometry.attributes.position&&mat.some(m=>m.fog&&!m.transparent&&m.depthWrite!==false&&!m.isMeshBasicMaterial)){
      const pos=obj.geometry.attributes.position,indice=obj.geometry.index,total=indice?indice.count:pos.count;
      for(let k=0;k<(obj.isInstancedMesh?obj.count:1);k++){
        matriz.copy(obj.matrixWorld);if(obj.isInstancedMesh){obj.getMatrixAt(k,naInstancia);matriz.multiply(naInstancia);}
        for(let i=0;i<total;i+=3){
          for(let j=0;j<3;j++)cantos[j].fromBufferAttribute(pos,indice?indice.getX(i+j):i+j).applyMatrix4(matriz);
          const baixo=Math.min(a.y,b.y,c.y),alto=Math.max(a.y,b.y,c.y);
          if(alto-baixo<.4)continue;
          n.subVectors(b,a).cross(V1.subVectors(c,a));if(Math.abs(n.y)>.35*n.length())continue;
          const chao=groundY((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3),corte=chao+OCL.altura;
          if(baixo>=corte||alto<=corte)continue;
          const p=[];
          for(let j=0;j<3;j++){const u=cantos[j],w=cantos[(j+1)%3];if((u.y<corte)===(w.y<corte))continue;const t=(corte-u.y)/(w.y-u.y);p.push(lerp(u.x,w.x,t),lerp(u.z,w.z,t));}
          regioes[regionOf(p[0],p[1])].push([...p,chao,alto]);
        }
      }
    }
    for(const f of obj.children)visitar(f);
  };
  visitar(scene);return regioes;
}
function assarRegiao(riscos){
  const L=OCL.alcance;let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const [ax,az,bx,bz,chao] of riscos){x0=Math.min(x0,ax,bx);x1=Math.max(x1,ax,bx);z0=Math.min(z0,az,bz);z1=Math.max(z1,az,bz);y0=Math.min(y0,chao);y1=Math.max(y1,chao);}
  x0-=L;z0-=L;y1+=8;
  const passo=Math.max(OCL.passo,(Math.max(x1-x0,z1-z0)+L)/OCL.lado);// Porto Dourado é grande: ponto de 31 cm, para caber em 38 MB
  const w=Math.ceil((x1+L-x0)/passo),h=Math.ceil((z1+L-z0)/passo),dados=new Uint8Array(w*h*4),escala=255/(y1-y0);
  for(let i=0;i<dados.length;i+=4)dados[i]=255;
  for(const [ax,az,bx,bz,chao,alto] of riscos){
    const dx=bx-ax,dz=bz-az,comprimento=dx*dx+dz*dz||1e-6,g=Math.round((chao-y0)*escala),topo=clamp(Math.round((alto-y0)*escala),0,255);
    const i0=Math.max(0,Math.floor((Math.min(ax,bx)-L-x0)/passo)),i1=Math.min(w-1,Math.ceil((Math.max(ax,bx)+L-x0)/passo));
    const j0=Math.max(0,Math.floor((Math.min(az,bz)-L-z0)/passo)),j1=Math.min(h-1,Math.ceil((Math.max(az,bz)+L-z0)/passo));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const x=x0+(i+.5)*passo-ax,z=z0+(j+.5)*passo-az,t=clamp((x*dx+z*dz)/comprimento,0,1),d=Math.hypot(x-dx*t,z-dz*t);
      const v=Math.round(d/L*255),k=(j*w+i)*4;
      if(v<dados[k]){dados[k]=v;dados[k+1]=g;dados[k+2]=topo;}
    }
  }
  return {w,h,dados,area:[x0,z0,1/(w*passo),1/(h*passo)],altura:[y0,y1-y0]};
}
function usarOclusaoDoMapa(){
  const regiao=indoor?'int':curMap;
  if(OCL.obra!==obraG.cur){OCL.obra=obraG.cur;OCL.regioes=OCL.atual=null;}// a obra da Vila mudou de etapa: as paredes são outras
  if(regiao===OCL.atual)return;
  OCL.regioes=OCL.regioes||riscosDeParede();OCL.atual=regiao;
  const r=OCL.regioes[regiao];
  if(!r.length)oclArea[2]=oclArea[3]=0;
  else{
    const m=assarRegiao(r);
    oclTextura.image={data:m.dados,width:m.w,height:m.h};oclTextura.needsUpdate=true;
    oclArea.set(m.area);oclAltura.set(m.altura);
  }
}

// ---------- sombra de contato ----------
const CONTATO_MAX=160,contatoPose=new THREE.Object3D(),contatoGiro=new THREE.Quaternion();
const contatoMat=new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0x000000,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const contatoMalha=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),contatoMat,CONTATO_MAX);
contatoMalha.name='Sombra de contato';contatoMalha.frustumCulled=false;contatoMalha.visible=false;contatoMalha.count=0;contatoMalha.renderOrder=.5;scene.add(contatoMalha);
function porContato(x,y,z,largura,fundo,giro){
  if(contatoMalha.count>=CONTATO_MAX)return;
  contatoPose.position.set(x,y+.03,z);contatoPose.quaternion.copy(giro);contatoPose.scale.set(largura,1,fundo);contatoPose.updateMatrix();
  contatoMalha.setMatrixAt(contatoMalha.count++,contatoPose.matrix);
}
function atualizarContato(){
  const m=contatoMalha,cx=camera.position.x,cz=camera.position.z,perto=(p,r)=>Math.abs(p.x-cx)<r&&Math.abs(p.z-cz)<r;m.count=0;
  if(!player.car&&player.group.visible){
    const chao=groundY(player.pos.x,player.pos.z),k=clamp(1-(player.pos.y-chao)/2.5,0,1);
    if(k>0)porContato(player.pos.x,chao,player.pos.z,1.25*k,1.1*k,contatoGiro.setFromAxisAngle(V1.set(0,1,0),player.group.rotation.y));
  }
  for(const v of vehicles)if(v.mesh.visible&&perto(v.pos,70)){const p=v.parts;porContato(v.pos.x,v.pos.y,v.pos.z,p.moto?1.1:2.9,(p.L||4)*1.22,v.mesh.quaternion);}
  if(QUALIDADE.nivel!=='leve')for(const p of peds)if(p.group.visible&&!p.inside&&!p.inCar&&perto(p.pos,40))porContato(p.pos.x,p.pos.y,p.pos.z,1.2,1.05,p.group.quaternion);
  m.instanceMatrix.needsUpdate=true;
}
registrarEfeito('contato',{titulo:'Sombra de contato',ajuda:'Um escurinho no chão embaixo de carros e pessoas, para ninguém parecer flutuando.',
  padrao:{leve:false,medio:true,alto:true},aplicar:ligado=>{contatoMalha.visible=ligado;},quadro:atualizarContato});
registrarEfeito('oclusao',{titulo:'Sombra nos cantos',ajuda:'Escurece de leve os cantos das casas e o pé das paredes.',
  padrao:{medio:true,alto:true},aplicar:ligado=>ligarTrecho('oclusao',ligado),quadro:usarOclusaoDoMapa});
