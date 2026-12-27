'use strict';
// ===================== LUZ VOLUMÉTRICA =====================
// Cones translúcidos nos postes, fachos nos faróis e faixas de sol pelas janelas, com poeirinha.
// São malhas instanciadas que somam luz à imagem: quatro chamadas de desenho no total, e nenhuma sombra nova.
const FEIXE={perto:75,espera:0,postes:null,lista:[]};
// Tronco de pirâmide em três camadas, uma dentro da outra: o meio soma as três e a borda sai suave, em degraus.
// claro(t) diz o brilho do começo (t=0) ao fim (t=1) do feixe.
function geometriaFeixe(anel,claro,partes=4){
  const p=[],c=[];
  for(const camada of [1,.7,.4])for(let i=0;i<partes;i++){
    const a=anel(i/partes,camada),b=anel((i+1)/partes,camada),ca=claro(i/partes),cb=claro((i+1)/partes);
    for(let k=0;k<4;k++){const n=(k+1)%4;
      for(const [v,luz] of [[a[k],ca],[b[k],cb],[b[n],cb],[a[k],ca],[b[n],cb],[a[n],ca]]){p.push(...v);c.push(luz,luz,luz);}}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;
}
function materialFeixe(cor){
  const m=new THREE.MeshBasicMaterial({color:cor,vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  // Luz somada não pode receber a cor da neblina, senão o cone vira uma caixa cinza: ela só enfraquece com a distância.
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace(/\}\s*$/,`
    #ifdef USE_FOG
      gl_FragColor=vec4(diffuseColor.rgb*(1.0-smoothstep(fogNear,fogFar,fogDepth)),diffuseColor.a);
    #endif
  }`);};
  return m;
}
const quadrado=(x,y)=>[[-x,-y],[x,-y],[x,y],[-x,y]];
const posteFeixeMat=materialFeixe(0xffc878),farolFeixeMat=materialFeixe(0xfff0c8),solFeixeMat=materialFeixe(0xffe2ac);
const poeiraSolMat=new THREE.MeshBasicMaterial({color:0xfff0cc,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
function malhaFeixe(geometria,material,limite){
  const m=new THREE.InstancedMesh(geometria,material,limite);
  m.frustumCulled=false;m.count=0;m.visible=false;m.renderOrder=2;m.raycast=()=>{};scene.add(m);return m;
}
// Poste: 1 de altura (a escala dá o tamanho), da lâmpada até a calçada.
const posteFeixes=malhaFeixe(geometriaFeixe((t,k)=>quadrado(lerp(.3,3,t)*k,lerp(.3,3,t)*k).map(([x,z])=>[x,-t,z]),t=>Math.pow(1-t,1.4)),posteFeixeMat,96);
// Farol: sai da origem para a frente do carro (-z).
const farolFeixes=malhaFeixe(geometriaFeixe((t,k)=>quadrado(lerp(.75,2.3,t)*k,lerp(.14,.62,t)*k).map(([x,y])=>[x,y+.72-.25*t,-t*9]),t=>Math.pow(1-t,1.7)),farolFeixeMat,40);
const feixeObj=new THREE.Object3D();
// Todas as lâmpadas de poste já estão nas malhas de MAT.lamp, em qualquer mapa.
function procurarPostes(){
  FEIXE.postes=[];const m=new THREE.Matrix4(),p=new THREE.Vector3();scene.updateMatrixWorld();
  scene.traverse(o=>{
    if(!o.isInstancedMesh||o.material!==MAT.lamp)return;
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);p.setFromMatrixPosition(m.premultiply(o.matrixWorld));
      const altura=p.y-groundY(p.x,p.z);if(altura>2.5&&altura<9)FEIXE.postes.push([p.x,p.y-.25,p.z,altura-.3]);
    }
  });
}
const forcaDaNoite=()=>indoor?0:glowMat.opacity/.85*(.055+.1*Wc.rain+.12*Wc.fog);
function atualizarFeixesDeRua(){
  const forca=forcaDaNoite(),aceso=forca>.004,cx=camera.position.x,cz=camera.position.z;
  posteFeixes.visible=aceso;farolFeixes.visible=aceso&&QUALIDADE.nivel!=='leve';
  if(!aceso)return;
  posteFeixeMat.opacity=forca;farolFeixeMat.opacity=forca*1.15;
  const agora=performance.now();
  if(agora>FEIXE.espera){
    FEIXE.espera=agora+400;if(!FEIXE.postes)procurarPostes();
    let n=0;
    for(const [x,y,z,h] of FEIXE.postes){
      if(n>=96)break;if(Math.abs(x-cx)>FEIXE.perto||Math.abs(z-cz)>FEIXE.perto)continue;
      feixeObj.position.set(x,y,z);feixeObj.rotation.set(0,0,0);feixeObj.scale.set(h/4.8,h,h/4.8);feixeObj.updateMatrix();posteFeixes.setMatrixAt(n++,feixeObj.matrix);
    }
    posteFeixes.count=n;posteFeixes.instanceMatrix.needsUpdate=true;
  }
  if(!farolFeixes.visible)return;
  let n=0;feixeObj.scale.set(1,1,1);
  for(const v of vehicles){
    if(n>=40)break;
    if(!v.mesh.visible||!v.parts.beam.visible)continue;// mesma regra do clarão no asfalto
    const frente=v.parts.beam.position.z+5;
    feixeObj.position.copy(v.mesh.position);feixeObj.rotation.copy(v.mesh.rotation);feixeObj.translateZ(frente);feixeObj.updateMatrix();
    farolFeixes.setMatrixAt(n++,feixeObj.matrix);
  }
  farolFeixes.count=n;farolFeixes.instanceMatrix.needsUpdate=true;
}
// ---------- sol pelas janelas ----------
// Cada interior lista as janelas dele em R.janelas: {x,y,z,ry,w,h}, com ry virado para dentro.
const SOL={sala:null,malha:null,poeira:null,grãos:[]};
function montarSolDaSala(){
  if(SOL.malha){scene.remove(SOL.malha,SOL.poeira);SOL.malha.geometry.dispose();SOL.poeira.geometry.dispose();SOL.malha=SOL.poeira=null;}
  SOL.sala=indoor;const R=INTERIORS[indoor];if(!R?.janelas?.length)return;
  const p=[],c=[],m=new THREE.Matrix4(),v=new THREE.Vector3();SOL.grãos=[];
  for(const j of R.janelas){
    const alcance=j.y+j.h/2-.17;// a faixa desce a 40 graus até o piso (y .15)
    const g=geometriaFeixe((t,k)=>quadrado(j.w/2*k,j.h/2*k).map(([x,y])=>{const d=t*(j.y+y-.17);return [x+d*.35,y-d,d*1.2+.03];}),t=>.25+.75*(1-t));
    m.makeRotationY(j.ry).setPosition(R.ox+j.x,j.y,R.oz+j.z);g.applyMatrix4(m);
    p.push(...g.attributes.position.array);c.push(...g.attributes.color.array);g.dispose();
    for(let i=0;i<16;i++){const s=i/16,a=i*2.399;SOL.grãos.push({m:m.clone(),s,a,w:j.w,h:j.h,alcance});}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  SOL.malha=new THREE.Mesh(g,solFeixeMat);SOL.malha.renderOrder=2;SOL.malha.raycast=()=>{};scene.add(SOL.malha);
  SOL.poeira=new THREE.InstancedMesh(new THREE.BoxGeometry(.018,.018,.018),poeiraSolMat,SOL.grãos.length);SOL.poeira.frustumCulled=false;SOL.poeira.renderOrder=3;SOL.poeira.raycast=()=>{};scene.add(SOL.poeira);
}
function atualizarSolDaSala(){
  if(SOL.sala!==indoor)montarSolDaSala();
  if(!SOL.malha)return;
  const sol=ss(.02,.35,sunDir.y)*(1-Wc.cloud*.85)*(1-Wc.fog*.7);
  SOL.malha.visible=SOL.poeira.visible=sol>.02;if(sol<=.02)return;
  solFeixeMat.opacity=.055*sol;poeiraSolMat.opacity=.55*sol;
  SOL.grãos.forEach((g,i)=>{
    const t=(g.s+T*.012)%1,x=Math.sin(g.a+T*.13)*.42*g.w,y=Math.cos(g.a*1.7+T*.09)*.4*g.h,d=t*g.alcance*.8;
    feixeObj.position.set(x+d*.35,y-d,d*1.2+.05).applyMatrix4(g.m);feixeObj.rotation.set(0,g.a+T*.2,0);feixeObj.scale.setScalar(Math.sin(t*Math.PI));feixeObj.updateMatrix();
    SOL.poeira.setMatrixAt(i,feixeObj.matrix);
  });
  SOL.poeira.instanceMatrix.needsUpdate=true;
}
registrarEfeito('feixes',{titulo:'Fachos de luz',ajuda:'Cone de luz nos postes, facho nos faróis e sol entrando pela janela. Aparece mais na chuva e na neblina.',
  padrao:{leve:false,medio:true,alto:true},
  aplicar:ligado=>{
    FEIXE.espera=0;if(ligado)return;
    posteFeixes.visible=farolFeixes.visible=false;if(SOL.malha)SOL.malha.visible=SOL.poeira.visible=false;
  },
  quadro:()=>{atualizarFeixesDeRua();if(QUALIDADE.nivel!=='leve')atualizarSolDaSala();else if(SOL.malha)SOL.malha.visible=SOL.poeira.visible=false;}});

// ---------- raios de sol (só no Alto) ----------
const raiosSol=new Float32Array(3),solNaTela=new THREE.Vector3(),frenteDaCamera=new THREE.Vector3();
registrarPasse('raios',{
  uniforms:{raiosSol:{value:raiosSol},raiosProporcao:{value:1}},
  funcoes:'uniform vec3 raiosSol;uniform float raiosProporcao;',
  // Soma o céu claro no caminho até o sol. Prédio e árvore são mais escuros que o céu, então cortam o raio.
  codigo:`
    if(raiosSol.z>0.0){
      vec2 passo=(raiosSol.xy-vUv)/20.0,ponto=vUv;float soma=0.0,peso=1.0;
      for(int i=0;i<20;i++){
        ponto+=passo;vec3 c=texture2D(tela,ponto).rgb;
        vec2 longe=(ponto-raiosSol.xy)*vec2(raiosProporcao,1.0);
        soma+=smoothstep(.62,.95,dot(c,vec3(.299,.587,.114)))*(1.0-smoothstep(.05,.38,length(longe)))*peso;peso*=.97;
      }
      cor+=vec3(1.0,.82,.55)*soma/20.0*raiosSol.z;
    }`
});
registrarEfeito('raios',{titulo:'Raios de sol',ajuda:'Raios saindo do sol por trás dos prédios. É o efeito mais pesado, por isso começa desligado.',
  padrao:{alto:false},aplicar:ligado=>ligarPasse('raios',ligado),
  quadro:cam=>{
    solNaTela.copy(sunDir).multiplyScalar(900).add(cam.position).project(cam);
    const naFrente=cam.getWorldDirection(frenteDaCamera).dot(sunDir);
    const borda=1-ss(.9,1.5,Math.max(Math.abs(solNaTela.x),Math.abs(solNaTela.y)));
    raiosSol[0]=solNaTela.x*.5+.5;raiosSol[1]=solNaTela.y*.5+.5;
    raiosSol[2]=indoor||naFrente<=0?0:.38*borda*ss(-.03,.06,sunDir.y)*(1-Math.max(Wc.cloud*.95,Wc.fog));
    PASSES.get('raios').uniforms.raiosProporcao.value=cam.aspect;
  }});
