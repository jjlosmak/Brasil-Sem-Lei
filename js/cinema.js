'use strict';
// ===================== LUZ DE CINEMA =====================
// Experimento: aproxima o jogo da luz de um render do Blender. Só existe no Alto e pode ser desligado.
// 1. A conta da luz passa a ser feita em cor linear, com sol e sombra separados (trecho de shader).
// 2. O mundo é desenhado em tela de alta faixa e no dobro da resolução; depois recebe sombra de canto pela
//    profundidade, brilho das lâmpadas, fundo levemente desfocado e a curva de filme AgX.
// O resto do código continua escrevendo cor como sempre: a conversão acontece só aqui.
const CIN={ligado:false,cena:null,ldr:null,meia:[],quarto:[],foco:6,forca:1,sombra:null,ajuste:{
  sol:2.35,sombra:.72,quente:1,exposicao:1.05,ao:1.1,raio:.55,rebate:6,alcance:1.3,brilho:.09,desfoque:1,saturacao:1.05,contraste:1.2}};
const cinSol=new Float32Array(3),cinSombra=new Float32Array(3);
registrarTrecho('cinema',{
  tipos:['lambert','phong','standard'],uniforms:{cinSol:{value:cinSol},cinSombra:{value:cinSombra}},
  fragmentoAntes:'uniform vec3 cinSol,cinSombra;',
  fragmento:`
    vec3 cinA=max(diffuseColor.rgb,vec3(.004));
    vec3 cinCor=pow(cinA,vec3(2.2))*(reflectedLight.directDiffuse/cinA*cinSol+reflectedLight.indirectDiffuse/cinA*cinSombra);
    cinCor+=pow(max(totalEmissiveRadiance,0.0),vec3(2.2))*1.6;
    #if defined(PHONG)||defined(STANDARD)
      cinCor+=(reflectedLight.directSpecular+reflectedLight.indirectSpecular)*1.2;
    #endif
    gl_FragColor.rgb=pow(max(cinCor,0.0),vec3(1.0/2.2));`
});
const CIN_COMUM=`
  varying vec2 vUv;
  uniform sampler2D tProf;uniform vec4 lente;// perto, longe, tangente vertical, proporção
  float fundo(vec2 uv){float d=texture2D(tProf,uv).x;return lente.x*lente.y/(lente.y-d*(lente.y-lente.x));}
  vec3 ponto(vec2 uv){float z=fundo(uv);return vec3((uv*2.0-1.0)*vec2(lente.z*lente.w,lente.z)*z,-z);}
  float giro(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
function passoCinema(uniforms,codigo){
  return new THREE.ShaderMaterial({uniforms:Object.assign({tProf:{value:null},lente:{value:new THREE.Vector4()}},uniforms),depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:CIN_COMUM+codigo});
}
const CIN_PASSOS={
  ao:passoCinema({px:{value:new THREE.Vector2()},raio:{value:.5}},`
    uniform vec2 px;uniform float raio;
    void main(){
      vec3 p=ponto(vUv);
      if(-p.z>90.0){gl_FragColor=vec4(1.0,-p.z,0.0,1.0);return;}
      vec3 dx1=ponto(vUv+vec2(px.x,0.0))-p,dx2=p-ponto(vUv-vec2(px.x,0.0)),dy1=ponto(vUv+vec2(0.0,px.y))-p,dy2=p-ponto(vUv-vec2(0.0,px.y));
      vec3 n=normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2));
      float na=raio/(-p.z*lente.z*2.0),a0=giro(gl_FragCoord.xy)*6.2832,soma=0.0;na=min(na,.18);
      for(int i=0;i<16;i++){
        float r=(float(i)+.5)/16.0,a=a0+float(i)*2.39996;
        vec3 v=ponto(vUv+vec2(cos(a)/lente.w,sin(a))*r*na)-p;
        float vv=dot(v,v);
        soma+=max(0.0,dot(v,n)-.012-.0012*-p.z)/(sqrt(vv)+.02)*max(0.0,1.0-vv/(raio*raio));
      }
      gl_FragColor=vec4(clamp(1.0-soma/16.0*2.4,0.0,1.0),-p.z,0.0,1.0);
    }`),
  borraAo:passoCinema({t:{value:null},passo:{value:new THREE.Vector2()}},`
    uniform sampler2D t;uniform vec2 passo;
    void main(){vec2 c=texture2D(t,vUv).xy;float s=0.0,w=0.0;
      for(int i=-3;i<=3;i++){vec2 q=texture2D(t,vUv+passo*float(i)).xy;float k=exp(-abs(q.y-c.y)*(8.0/(.3*c.y+1.0)));s+=q.x*k;w+=k;}
      gl_FragColor=vec4(s/w,c.y,0.0,1.0);}`),
  // Luz que rebate: cada ponto junta a cor dos vizinhos iluminados que estão de frente para ele.
  rebate:passoCinema({t:{value:null},px:{value:new THREE.Vector2()},raio:{value:1.3}},`
    uniform sampler2D t;uniform vec2 px;uniform float raio;
    vec3 normalDe(vec2 uv,vec3 p){
      vec3 dx1=ponto(uv+vec2(px.x,0.0))-p,dx2=p-ponto(uv-vec2(px.x,0.0)),dy1=ponto(uv+vec2(0.0,px.y))-p,dy2=p-ponto(uv-vec2(0.0,px.y));
      return normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2));
    }
    void main(){
      vec3 p=ponto(vUv);if(-p.z>45.0){gl_FragColor=vec4(0.0);return;}
      vec3 n=normalDe(vUv,p),soma=vec3(0.0);
      float na=min(raio/(-p.z*lente.z*2.0),.3),a0=giro(gl_FragCoord.xy)*6.2832;
      for(int i=0;i<24;i++){
        float r=(float(i)+.5)/24.0,a=a0+float(i)*2.39996;
        vec2 uv=vUv+vec2(cos(a)/lente.w,sin(a))*r*na;
        if(uv.x<0.0||uv.y<0.0||uv.x>1.0||uv.y>1.0)continue;
        vec3 q=ponto(uv),v=q-p;float d2=dot(v,v),d=sqrt(d2)+1e-4;v/=d;
        float aqui=max(dot(n,v)-.08,0.0);if(aqui<=0.0||d>raio)continue;
        // Peça fina (perna de banco) também joga cor para trás, onde a câmera não vê a face iluminada.
        vec3 nq=normalDe(uv,q);float la=max(dot(nq,-v),.3)/max(dot(nq,-normalize(q)),.35);
        // Área que cada amostra representa cresce com a distância do centro da espiral.
        float area=2.0*r*na*na*-q.z*-q.z*lente.z*lente.z*4.0;
        soma+=min(texture2D(t,uv).rgb,vec3(3.0))*aqui*la*area/(d2+.03)*(1.0-d/raio);
      }
      gl_FragColor=vec4(min(soma/24.0,vec3(4.0))*smoothstep(.8,2.5,-p.z),1.0);// colado na câmera falta vizinho na tela
    }`),
  borraRebate:passoCinema({t:{value:null},passo:{value:new THREE.Vector2()}},`
    uniform sampler2D t;uniform vec2 passo;
    void main(){float c=fundo(vUv);vec3 s=vec3(0.0);float w=0.0;
      for(int i=-5;i<=5;i++){vec2 uv=vUv+passo*float(i);float k=exp(-abs(fundo(uv)-c)*(7.0/(.3*c+1.0))-float(i*i)/22.0);s+=texture2D(t,uv).rgb*k;w+=k;}
      gl_FragColor=vec4(s/w,1.0);}`),
  // rgb em cor linear, a = quanto desfocar
  separa:passoCinema({t:{value:null},foco:{value:6},forca:{value:1}},`
    uniform sampler2D t;uniform float foco,forca;
    void main(){float z=fundo(vUv);vec3 c=pow(max(texture2D(t,vUv).rgb,0.0),vec3(2.2));
      gl_FragColor=vec4(min(c,vec3(12.0)),forca*smoothstep(foco*1.6,foco*9.0,z));}`),
  desfoca:passoCinema({t:{value:null},px:{value:new THREE.Vector2()}},`
    uniform sampler2D t;uniform vec2 px;
    void main(){vec4 c=texture2D(t,vUv);
      if(c.a<.01){gl_FragColor=c;return;}
      vec3 s=c.rgb;float w=1.0,a0=giro(gl_FragCoord.xy)*6.2832;
      for(int i=0;i<28;i++){float r=sqrt((float(i)+.5)/28.0),a=a0+float(i)*2.39996;
        vec4 q=texture2D(t,vUv+vec2(cos(a),sin(a))*r*px*4.5*c.a);float k=smoothstep(0.0,.6,q.a/max(c.a,.01));s+=q.rgb*k;w+=k;}
      gl_FragColor=vec4(s/w,c.a);}`),
  claros:passoCinema({t:{value:null}},`
    uniform sampler2D t;
    void main(){vec3 c=texture2D(t,vUv).rgb;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,2.2,m),1.0);}`),
  borra:passoCinema({t:{value:null},passo:{value:new THREE.Vector2()}},`
    uniform sampler2D t;uniform vec2 passo;
    void main(){vec3 s=vec3(0.0);float w=0.0;for(int i=-8;i<=8;i++){float k=exp(-float(i*i)/26.0);s+=texture2D(t,vUv+passo*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.0);}`),
  revela:passoCinema({t:{value:null},tAo:{value:null},tDes:{value:null},tBri:{value:null},tReb:{value:null},rebate:{value:1},px:{value:new THREE.Vector2()},aj:{value:new THREE.Vector4()},sat:{value:1}},`
    uniform sampler2D t,tAo,tDes,tBri,tReb;uniform float rebate;uniform vec2 px;uniform vec4 aj;uniform float sat;// exposição, ao, brilho, contraste
    vec3 agx(vec3 c){
      c=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*c;
      c=clamp((log2(max(c,vec3(1e-10)))+12.47393)/16.5,0.0,1.0);
      vec3 x2=c*c,x4=x2*x2;
      c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
      c=pow(max(c,0.0),vec3(aj.w));
      float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*sat;
      c=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*c;
      return clamp(c,0.0,1.0);// já na curva da tela
    }
    void main(){
      vec4 des=texture2D(tDes,vUv);float ao=mix(1.0,pow(texture2D(tAo,vUv).x,aj.y),1.0-des.a);
      vec3 reb=texture2D(tReb,vUv).rgb*rebate*(1.0-des.a)*mix(.45,1.0,ao),bri=texture2D(tBri,vUv).rgb*aj.z,s=vec3(0.0);
      // Reforça a cor que veio do vizinho e segura o excesso, para tingir sem parecer lâmpada.
      float lr=dot(reb,vec3(.2126,.7152,.0722));reb=max(vec3(lr)+(reb-lr)*1.5,0.0)/(1.0+lr*1.6);
      for(int i=0;i<4;i++){
        vec2 o=vec2(mod(float(i),2.0)-.5,floor(float(i)*.5)-.5)*.5;
        vec3 c=pow(max(texture2D(t,vUv+o*px).rgb,0.0),vec3(2.2));
        c=mix(c,des.rgb,smoothstep(.02,.2,des.a));
        // A sombra dos cantos é um pouco quente, como a luz que rebate no chão.
        c*=mix(vec3(1.0),vec3(ao)+vec3(.10,.035,0.0)*(1.0-ao),1.0);
        // A cor própria do objeto não fica guardada; a cor dele na tela dá uma boa estimativa.
        c+=reb*c/(max(c.r,max(c.g,c.b))+.22);
        s+=agx((c+bri)*aj.x);
      }
      gl_FragColor=vec4(s*.25+(giro(gl_FragCoord.xy)-.5)/255.0,1.0);
    }`)
};
function telasCinema(x,y){
  if(CIN.cena&&CIN.x===x&&CIN.y===y)return;
  largarCinema();CIN.x=x;CIN.y=y;
  const f=(w,h,tipo=THREE.HalfFloatType)=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:tipo,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:false,depthBuffer:false});
  // O dobro da resolução, com limite para telas 4K.
  const k=Math.min(2,Math.sqrt(8.4e6/(x*y)));
  CIN.cena=f(x*k,y*k);CIN.cena.depthBuffer=true;CIN.cena.depthTexture=new THREE.DepthTexture(CIN.cena.width,CIN.cena.height,THREE.UnsignedIntType);
  CIN.ao=[f(x/1.5,y/1.5),f(x/1.5,y/1.5)];CIN.meia=[f(x/2,y/2),f(x/2,y/2)];CIN.reb=[f(x/2,y/2),f(x/2,y/2)];CIN.quarto=[f(x/4,y/4),f(x/4,y/4)];CIN.ldr=f(x,y,THREE.UnsignedByteType);
}
function largarCinema(){
  for(const t of [CIN.cena,CIN.ldr,...(CIN.ao||[]),...(CIN.reb||[]),...CIN.meia,...CIN.quarto]){t?.depthTexture?.dispose();t?.dispose();}
  CIN.cena=CIN.ldr=null;CIN.ao=[];CIN.reb=[];CIN.meia=[];CIN.quarto=[];
}
function passarCinema(nome,alvo,valores){
  const m=CIN_PASSOS[nome],u=m.uniforms;u.tProf.value=CIN.cena.depthTexture;u.lente.value.copy(CIN.lente);
  for(const k in valores)if(u[k].value?.isVector2||u[k].value?.isVector4)u[k].value.set(...valores[k]);else u[k].value=valores[k];
  POS.malha.material=m;renderer.setRenderTarget(alvo);renderer.render(POS.cena,POS.camera);
}
CIN.lente=new THREE.Vector4();
function comecarCinema(){
  const {x,y}=renderer.getDrawingBufferSize(POS.tamanho);telasCinema(x,y);
  renderer.setRenderTarget(CIN.cena);
}
function terminarCinema(cam){
  const a=CIN.ajuste,guardado=POS.malha.material,contar=renderer.info.autoReset,sombras=renderer.shadowMap.autoUpdate;
  renderer.info.autoReset=false;renderer.shadowMap.autoUpdate=false;
  CIN.lente.set(cam.near,cam.far,Math.tan(cam.fov*Math.PI/360),cam.aspect);
  try{
    const [ao,ao2]=CIN.ao,[m,m2]=CIN.meia,[q,q2]=CIN.quarto;
    passarCinema('ao',ao,{px:[1/CIN.cena.width,1/CIN.cena.height],raio:a.raio});
    passarCinema('borraAo',ao2,{t:ao.texture,passo:[1/ao.width,0]});passarCinema('borraAo',ao,{t:ao2.texture,passo:[0,1/ao.height]});
    passarCinema('separa',m,{t:CIN.cena.texture,foco:CIN.foco,forca:a.desfoque*CIN.forca});
    const [b,b2]=CIN.reb;
    passarCinema('rebate',b,{t:m.texture,px:[1/CIN.cena.width,1/CIN.cena.height],raio:a.alcance});
    passarCinema('borraRebate',b2,{t:b.texture,passo:[1/b.width,0]});passarCinema('borraRebate',b,{t:b2.texture,passo:[0,1/b.height]});
    passarCinema('desfoca',m2,{t:m.texture,px:[1/m.width,1/m.height]});
    passarCinema('claros',q,{t:m.texture});passarCinema('borra',q2,{t:q.texture,passo:[1.5/q.width,0]});passarCinema('borra',q,{t:q2.texture,passo:[0,1.5/q.height]});
    const sobra=passesLigados.size>0;
    passarCinema('revela',sobra?CIN.ldr:null,{t:CIN.cena.texture,tAo:ao.texture,tDes:m2.texture,tBri:q.texture,tReb:b.texture,rebate:a.rebate,px:[1/CIN.x,1/CIN.y],aj:[a.exposicao,a.ao,a.brilho,a.contraste],sat:a.saturacao});
    POS.malha.material=guardado;renderer.setRenderTarget(null);
    if(sobra){guardado.uniforms.tela.value=CIN.ldr.texture;renderer.render(POS.cena,POS.camera);}
  }finally{POS.malha.material=guardado;renderer.setRenderTarget(null);renderer.info.autoReset=contar;renderer.shadowMap.autoUpdate=sombras;}
}
// No Windows, a filtragem anisotrópica borra o pixel de perto mesmo com NearestFilter. Aqui ela sai das texturas em pixel.
function pixelNitido(ligado){
  const vistas=new Set();
  scene.traverse(o=>{for(const m of [].concat(o.material||[])){const t=m.map;if(t&&t.magFilter===THREE.NearestFilter)vistas.add(t);}});
  for(const t of vistas){
    if(t.anisotropiaOriginal===undefined)t.anisotropiaOriginal=t.anisotropy;
    const quero=ligado?1:t.anisotropiaOriginal;if(t.anisotropy!==quero){t.anisotropy=quero;t.needsUpdate=true;}
  }
}
function ligarCinema(ligado){
  if(!ligado)sky.material.color.setRGB(1,1,1);
  CIN.ligado=ligado;ligarTrecho('cinema',ligado);
  if(!ligado)largarCinema();
  pixelNitido(ligado);
  // Sombra do sol mais fina e de borda macia.
  CIN.sombra=CIN.sombra||{tipo:renderer.shadowMap.type,lado:sun.shadow.mapSize.x};
  renderer.shadowMap.type=ligado?THREE.PCFSoftShadowMap:CIN.sombra.tipo;
  sun.shadow.mapSize.setScalar(ligado?4096:CIN.sombra.lado);sun.shadow.map?.dispose();sun.shadow.map=null;
}
registrarEfeito('cinema',{titulo:'Luz de cinema',ajuda:'Cor e luz de filme: sombras macias, brilho nas lâmpadas e fundo levemente desfocado. É o efeito mais pesado.',
  padrao:{alto:false},aplicar:ligarCinema,
  quadro:cam=>{
    const a=CIN.ajuste;// Sol mais dourado e sombra puxando para o azul do céu; dentro de casa, sem tinta.
    const q=indoor?0:a.quente*clamp(sunDir.y*6+.6,0,1);
    cinSol.set([a.sol*(1+.08*q),a.sol*(1-.03*q),a.sol*(1-.17*q)]);cinSombra.set([a.sombra*(1-.05*q),a.sombra,a.sombra*(1+.08*q)]);
    const dia=clamp(sunDir.y*5+.3,0,1);sky.material.color.setRGB(1-.16*dia,1+.02*dia,1+.16*dia);// a curva de filme lava o azul do céu de dia
    const alvo=uiMode==='cutscene'||uiMode==='dialog'?4:clamp(camera.position.distanceTo(player.pos),3,14);CIN.foco+=(alvo-CIN.foco)*.08;
    CIN.forca=uiMode==='cutscene'||uiMode==='dialog'?1:.3;// jogando, a cidade ao longe continua legível
  }});
