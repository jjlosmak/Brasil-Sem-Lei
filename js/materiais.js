'use strict';
// ===================== MATERIAIS EM BLOCOS =====================
// O pacote de texturas do jogo, no padrão do Bar do Zeca: pixel visível, relevo pintado e desgaste.
// Cada material é desenhado uma vez, por código, e serve para qualquer mapa.
//
// Para texturizar um mapa: texturizarGrupo(grupoDoMapa). Ele troca as texturas antigas pelas novas da
// tabela MATERIAL_NOVO, sem mexer em geometria, colisão, rotas ou save.
// Para criar um material: ponha o desenho em MATERIAIS e, se ele substitui uma textura, o par em MATERIAL_NOVO.
//
// A textura é encaixada pela posição no mundo. Por isso o pixel tem o mesmo tamanho numa casa, num muro ou
// num poste, e nada fica esticado. Não use em peça que se move: marque o grupo com userData.movel=true.
const PASSO_REGIAO=6000; // distância entre os mapas; tirar isso mantém a textura precisa longe da origem

// Sorteio próprio de cada desenho: o jogo não perde nem ganha números na sequência dele.
function sorteioMaterial(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
// Ruído que emenda nas bordas. n é o tamanho da textura, passo o tamanho da mancha.
function ruidoMaterial(R,n,passo){
  const k=Math.max(1,Math.round(n/passo)),v=Array.from({length:k*k},R);
  return (x,y)=>{
    const u=x/n*k,w=y/n*k,i=Math.floor(u),j=Math.floor(w),a=ss2(u-i),b=ss2(w-j),at=(p,q)=>v[((q%k+k)%k)*k+(p%k+k)%k];
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b);
  };
}
// Pedras irregulares que emendam nas bordas: devolve a pedra e a distância até o rejunte.
function pedrasMaterial(R,n,colunas,linhas){
  const p=[];
  for(let j=0;j<linhas;j++)for(let i=0;i<colunas;i++)
    p.push([(i+(j%2)*.5+.2+R()*.6)*n/colunas,(j+.2+R()*.6)*n/linhas,R()]);
  return (x,y)=>{
    let a=1e9,b=1e9,id=0;
    for(const [px,py,t] of p){
      let dx=Math.abs(x-px),dy=Math.abs(y-py);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);
      const d=Math.hypot(dx,dy*1.25);
      if(d<a){b=a;a=d;id=t;}else if(d<b)b=d;
    }
    return {id,borda:b-a};
  };
}
// Desenha a partir de cor e altura por pixel. A luz vem de cima, à esquerda, e fica pintada no relevo.
function texturaRelevo(n,forca,ponto){
  const c=makeCanvas(n,n),g=c.getContext('2d'),img=g.createImageData(n,n),cor=[],alt=new Float32Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const [r,v,b,h]=ponto(x,y);cor.push([r,v,b]);alt[y*n+x]=h||0;}
  const em=(x,y)=>alt[((y+n)%n)*n+(x+n)%n];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,luz=1+clamp((em(x,y)-em(x-1,y)+em(x,y)-em(x,y-1)-(em(x+1,y)-em(x,y))*.4-(em(x,y+1)-em(x,y))*.4)*forca,-.42,.34);
    for(let k=0;k<3;k++)img.data[i*4+k]=clamp(Math.round(cor[i][k]*luz/5)*5,0,255);
    img.data[i*4+3]=255;
  }
  g.putImageData(img,0,0);
  const t=toTex(c);t.anisotropy=8;return t;
}
const tomMaterial=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const mesclaMaterial=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

// metros: quanto do mundo a textura cobre. mancha: força da variação de cor em áreas grandes.
// mistura: outro material que aparece em ilhas, como mato no terreno.
const MATERIAIS={
  asfalto:{metros:2,mancha:.34,desenho(R){
    const g=ruidoMaterial(R,64,9),f=ruidoMaterial(R,64,2.2),graos=Array.from({length:4096},R);
    return texturaRelevo(64,.2,(x,y)=>{
      const q=graos[y*64+x],b=.9+g(x,y)*.16+(f(x,y)-.5)*.2;
      const pedra=q>.975?1.3:q>.88?1.1:q<.09?.86:1;
      return [...tomMaterial([68,68,72],b*pedra),pedra>1.2?.5:0];
    });}},
  calcada:{metros:2,mancha:.26,desenho(R){
    const tons=Array.from({length:40},R),f=ruidoMaterial(R,64,3),g=ruidoMaterial(R,64,14),graos=Array.from({length:4096},R);
    return texturaRelevo(64,.34,(x,y)=>{
      const l=Math.floor(y/8),X=(x+(l%2)*8)%64,c=Math.floor(X/16),px=X%16,py=y%8,junta=px===0||py===0;
      if(junta)return g(x,y)>.68?[104,112,74,-.5]:[116,108,97,-.6];
      const t=.9+tons[l*4+c]*.2+(f(x,y)-.5)*.12-(graos[y*64+x]>.95?.16:0);
      const quina=(px===1||px===15)&&(py===1||py===7);
      return [...tomMaterial([190,181,166],quina?t*.86:t),quina?-.1:.25];
    });}},
  chaoBatido:{metros:2.6,mancha:.42,mistura:{com:'grama',limiar:.61},desenho(R){
    const g=ruidoMaterial(R,64,13),f=ruidoMaterial(R,64,3),graos=Array.from({length:4096},R),p=pedrasMaterial(R,64,13,13);
    return texturaRelevo(64,.36,(x,y)=>{
      const q=p(x,y),pedra=q.id>.92&&q.borda>1.6;
      if(pedra)return [...tomMaterial([160,144,122],.84+q.id*.16),.6];
      const t=.84+g(x,y)*.24+(f(x,y)-.5)*.2+(graos[y*64+x]>.93?.12:graos[y*64+x]<.06?-.17:0);
      return [...tomMaterial([157,134,107],t),g(x,y)*.5];
    });}},
  terra:{metros:2.6,mancha:.42,desenho(R){
    const g=ruidoMaterial(R,64,12),f=ruidoMaterial(R,64,3.2),graos=Array.from({length:4096},R),p=pedrasMaterial(R,64,10,10);
    return texturaRelevo(64,.5,(x,y)=>{
      const q=p(x,y);
      if(q.id>.88&&q.borda>2.8)return [...tomMaterial([190,132,96],.85+q.id*.2),1];
      const t=.82+g(x,y)*.26+(f(x,y)-.5)*.24+(graos[y*64+x]>.94?.12:graos[y*64+x]<.07?-.18:0);
      return [...tomMaterial([172,103,64],t),g(x,y)*.7];
    });}},
  estradaTerra:{metros:2.6,mancha:.38,desenho(R){
    const g=ruidoMaterial(R,64,16),f=ruidoMaterial(R,64,2.6),graos=Array.from({length:4096},R),p=pedrasMaterial(R,64,12,12);
    return texturaRelevo(64,.44,(x,y)=>{
      const q=p(x,y);
      if(q.id>.84&&q.borda>2.4)return [...tomMaterial([171,131,97],.82+q.id*.24),.9];
      const t=.86+g(x,y)*.2+(f(x,y)-.5)*.22+(graos[y*64+x]>.95?.14:graos[y*64+x]<.05?-.16:0);
      return [...tomMaterial([151,95,60],t),g(x,y)*.5];
    });}},
  campo:{metros:2.6,mancha:.4,mistura:{com:'grama',limiar:.5},desenho(R){
    const g=ruidoMaterial(R,64,12),f=ruidoMaterial(R,64,3),graos=Array.from({length:4096},R);
    return texturaRelevo(64,.4,(x,y)=>{
      const t=.86+g(x,y)*.22+(f(x,y)-.5)*.2+(graos[y*64+x]>.95?.13:graos[y*64+x]<.05?-.16:0);
      return [...tomMaterial([176,130,84],t),g(x,y)*.5];
    });}},
  grama:{metros:2,mancha:.36,desenho(R){
    const g=ruidoMaterial(R,64,10),fio=Array.from({length:4096},()=>0);
    for(let i=0;i<620;i++){const x=R()*64|0,y=R()*64|0,h=2+R()*4|0,t=.55+R()*.75;for(let k=0;k<h;k++)fio[((y+k)%64)*64+x]=t*(1-k*.09);}
    return texturaRelevo(64,.3,(x,y)=>{
      const q=fio[y*64+x],t=q?.72+q*.42:.66+g(x,y)*.16;
      return [...mesclaMaterial(tomMaterial([86,128,52],t),tomMaterial([146,146,74],t),clamp(g(x,y)*1.5-.72,0,.6)),q];
    });}},
  folhas:{metros:1.6,mancha:.24,desenho(R){
    const p=pedrasMaterial(R,64,11,11),g=ruidoMaterial(R,64,14),buraco=ruidoMaterial(R,64,5);
    return texturaRelevo(64,.6,(x,y)=>{
      const q=p(x,y);if(q.borda<1||buraco(x,y)<.2)return [30,66,26,-.8];
      return [...tomMaterial([68,136,46],.72+q.id*.44+g(x,y)*.18),Math.min(1,q.borda*.25)];
    });}},
  madeira:{metros:1.6,mancha:.16,desenho(R){
    const tons=Array.from({length:4},R),veio=ruidoMaterial(R,64,2.1),onda=ruidoMaterial(R,64,16),nos=Array.from({length:5},()=>[R()*64,R()*64]);
    return texturaRelevo(64,.34,(x,y)=>{
      const c=Math.floor(x/16),px=x%16;if(px===0)return [54,37,22,-1];
      const no=nos.some(([a,b])=>Math.hypot(x-a,(y-b)*.7)<2.2);
      const t=.86+tons[c]*.24+(veio(x+onda(x,y)*3,y*.16)-.5)*.42-(no?.3:0);
      const prego=(y===3||y===60)&&(px===3||px===13);
      return [...tomMaterial([126,92,58],prego?.5:t),px===15?-.25:.2];
    });}},
  laje:{metros:3,mancha:.44,desenho(R){
    const g=ruidoMaterial(R,64,18),f=ruidoMaterial(R,64,3),limo=ruidoMaterial(R,64,8),graos=Array.from({length:4096},R);
    return texturaRelevo(64,.32,(x,y)=>{
      const junta=x===0||y===0,t=.86+g(x,y)*.26+(f(x,y)-.5)*.14-(graos[y*64+x]>.96?.2:0)-(junta?.26:0);
      return [...mesclaMaterial(tomMaterial([136,131,124],t),[92,98,76],clamp(limo(x,y)*2-1.3,0,.5)),junta?-.8:g(x,y)*.3];
    });}},
  telha:{metros:2,mancha:.3,desenho(R){
    const tons=Array.from({length:64},R),g=ruidoMaterial(R,64,12),f=ruidoMaterial(R,64,2.4);
    return texturaRelevo(64,.2,(x,y)=>{
      const l=Math.floor(y/16),c=Math.floor(x/8),px=x%8,py=y%16;
      const curva=[.6,.84,1.02,1.14,1.12,1,.84,.62][px],aba=py<2?1.16:py>13?.66:1;
      const t=(.84+tons[l*8+c]*.32)*curva*aba+(f(x,y)-.5)*.14;
      return [...mesclaMaterial(tomMaterial([186,92,58],t),tomMaterial([104,96,72],curva),clamp(g(x,y)*1.7-1.12,0,.5)),py<2?.5:0];
    });}},
  muroPedra:{metros:2.6,mancha:.3,desenho(R){
    const p=pedrasMaterial(R,64,6,7),f=ruidoMaterial(R,64,2.6),limo=ruidoMaterial(R,64,11);
    return texturaRelevo(64,.36,(x,y)=>{
      const q=p(x,y),verde=clamp(limo(x,y)*2-1.2,0,.55);
      if(q.borda<1.7)return [...mesclaMaterial([88,80,70],[70,84,48],verde),-.9];
      const t=.74+q.id*.42+(f(x,y)-.5)*.2;
      return [...mesclaMaterial(tomMaterial(q.id>.6?[168,154,134]:[150,142,132],t),[94,112,62],verde*.7),Math.min(1,q.borda*.22)];
    });}},
  pedra:{metros:1.8,mancha:.24,desenho(R){
    const tons=Array.from({length:16},R),f=ruidoMaterial(R,64,2.6),graos=Array.from({length:4096},R);
    return texturaRelevo(64,.34,(x,y)=>{
      const l=Math.floor(y/16),X=(x+(l%2)*16)%64,c=Math.floor(X/32),px=X%32,py=y%16;
      if(px===0||py===0)return [112,107,98,-.8];
      const t=.88+tons[l*2+c]*.2+(f(x,y)-.5)*.16-(graos[y*64+x]>.96?.18:0);
      return [...tomMaterial([184,179,167],t),px===1||py===1?.45:.3];
    });}},
  blocoConcreto:{metros:1.6,mancha:.22,desenho(R){
    const tons=Array.from({length:24},R),f=ruidoMaterial(R,48,2),graos=Array.from({length:2304},R);
    return texturaRelevo(48,.3,(x,y)=>{
      const l=Math.floor(y/8),X=(x+(l%2)*8)%48,c=Math.floor(X/16),px=X%16,py=y%8;
      if(px===0||py===0)return [158,153,143,-.45];
      const t=.92+tons[l*3+c]*.14+(f(x,y)-.5)*.12-(graos[y*48+x]>.93?.14:0);
      return [...tomMaterial([188,184,174],t),.25];
    });}},
  concreto:{metros:2.4,mancha:.28,desenho(R){
    const g=ruidoMaterial(R,64,14),f=ruidoMaterial(R,64,2.4),graos=Array.from({length:4096},R);
    return texturaRelevo(64,.3,(x,y)=>{
      const q=graos[y*64+x],forma=y%32===0,t=.88+g(x,y)*.2+(f(x,y)-.5)*.14-(q>.97?.26:0)-(forma?.12:0);
      return [...tomMaterial([142,140,135],t),q>.97?-.8:forma?-.4:0];
    });}},
  tijolo:{metros:1.5,mancha:.3,desenho(R){
    const tons=Array.from({length:32},R),f=ruidoMaterial(R,48,2.2),graos=Array.from({length:2304},R);
    return texturaRelevo(48,.28,(x,y)=>{
      const l=Math.floor(y/6),X=(x+(l%2)*6)%48,c=Math.floor(X/12),px=X%12,py=y%6;
      if(px===0||py===0)return [...tomMaterial([176,158,136],.9+f(x,y)*.16),-.55];
      const k=tons[l*4+c],t=.82+k*.34+(f(x,y)-.5)*.2-(graos[y*48+x]>.95?.2:0);
      return [...tomMaterial(k>.72?[206,134,98]:[190,112,80],t),py===1?.5:.3];
    });}},
  // Piso de tijolinho vermelho das praças e calçadas de Porto Dourado.
  paralelepipedo:{metros:2,mancha:.3,desenho(R){
    const tons=Array.from({length:64},R),f=ruidoMaterial(R,64,2.6),g=ruidoMaterial(R,64,13),graos=Array.from({length:4096},R);
    return texturaRelevo(64,.34,(x,y)=>{
      // blocos de 25 x 12,5 cm em espinha: duas deitadas, duas em pé
      const q=(Math.floor(x/8)+Math.floor(y/8))%2,a=q?x%8:y%8,m=a%4,b=q?y%8:x%8,id=(Math.floor(x/8)*8+Math.floor(y/8))%32*2+(a>3?1:0);
      if(m===0||b===0)return g(x,y)>.7?[78,84,50,-.6]:[98,62,50,-.7];
      return [...tomMaterial([172,84,62],.78+tons[id]*.38+(f(x,y)-.5)*.16-(graos[y*64+x]>.95?.18:0)),.3];
    });}},
  // Pedra portuguesa do calçadão: as ondas são feitas de pedrinhas.
  pedraPortuguesa:{metros:4,mancha:.2,desenho(R){
    const p=pedrasMaterial(R,128,32,32),f=ruidoMaterial(R,128,16);
    return texturaRelevo(128,.3,(x,y)=>{
      const q=p(x,y),u=(y+18*Math.sin(x/128*Math.PI*2)+256)%64,preta=u<24;
      if(q.borda<.75)return preta?[34,33,34,-.5]:[158,150,136,-.6];
      return [...tomMaterial(preta?[56,55,60]:[222,215,200],.84+q.id*.26+(f(x,y)-.5)*.12),.3];
    });}},
  // Chapa ondulada dos contêineres do porto.
  chapa:{metros:2,mancha:.26,desenho(R){
    const f=ruidoMaterial(R,64,3),g=ruidoMaterial(R,64,11);
    return texturaRelevo(64,.2,(x,y)=>{
      const onda=[.7,.94,1.1,1.14,1.12,1,.84,.66][x%8],t=onda*(.94+f(x,y)*.12);
      return [...mesclaMaterial(tomMaterial([222,222,218],t),tomMaterial([150,92,60],onda),g(x,y)>.74&&f(x,y)>.45?.75:0),0];
    });}},
  reboco:{metros:2.4,mancha:.2,desenho(R){
    const g=ruidoMaterial(R,64,15),f=ruidoMaterial(R,64,3),risco=Array.from({length:4096},()=>0),graos=Array.from({length:4096},R);
    // Passadas de desempenadeira, como no Bar do Zeca.
    for(let i=0;i<230;i++){const x=R()*64|0,y=R()*64|0,w=2+R()*6|0,t=R()<.5?-.075:.06;for(let k=0;k<w;k++)risco[y*64+(x+k)%64]=t;}
    return texturaRelevo(64,.16,(x,y)=>{
      const t=.93+g(x,y)*.08+(f(x,y)-.5)*.05+risco[y*64+x]-(graos[y*64+x]>.985?.13:0);
      return [...tomMaterial([240,237,229],t),risco[y*64+x]*5];
    });}}
};
// Textura antiga (nome em TEX) -> material novo.
const MATERIAL_NOVO={asphalt:'asfalto',sidewalk:'calcada',paver:'calcada',chaoVila:'chaoBatido',terra:'terra',terra2:'estradaTerra',campo:'campo',
  grass:'grama',leaves:'folhas',trunk:'madeira',roof:'laje',telha:'telha',morro:'muroPedra',stone:'blocoConcreto',f_concrete:'concreto',w_brick:'tijolo',w_white:'reboco',container:'chapa'};

const texturasMateriais=new Map(),materiaisProntos=new Map();
let manchaMateriais=null;
function texturaMaterial(nome){
  if(!texturasMateriais.has(nome)){
    if(!MATERIAIS[nome])throw Error('Material sem desenho: '+nome);
    const semente=[...nome].reduce((s,l)=>Math.imul(s,31)+l.charCodeAt(0)|0,7919)>>>0;
    texturasMateriais.set(nome,vilaVisualOnly(()=>MATERIAIS[nome].desenho(sorteioMaterial(semente))));
  }
  return texturasMateriais.get(nome);
}
// Nuvem suave usada para clarear e escurecer áreas grandes: é ela que esconde a repetição.
function texturaMancha(){
  if(manchaMateriais)return manchaMateriais;
  return manchaMateriais=vilaVisualOnly(()=>{
    const R=sorteioMaterial(0x51ab7),n=128,a=ruidoMaterial(R,n,32),b=ruidoMaterial(R,n,13),c=ruidoMaterial(R,n,5);
    const t=canvasTex(n,n,g=>{const img=g.createImageData(n,n);
      for(let i=0;i<n*n;i++){const x=i%n,y=Math.floor(i/n),v=clamp((a(x,y)*.5+b(x,y)*.33+c(x,y)*.17-.5)*1.5+.5,0,1)*255;img.data.set([v,v,v,255],i*4);}
      g.putImageData(img,0,0);});
    t.magFilter=THREE.LinearFilter;return t;
  });
}
const POSICAO_NO_MUNDO=`
  #if defined( USE_MAP )
  {
    vec4 mundoP=vec4(transformed,1.0);vec3 mundoN=objectNormal;
    #ifdef USE_INSTANCING
      mundoP=instanceMatrix*mundoP;mundoN=mat3(instanceMatrix)*mundoN;
    #endif
    mundoP=modelMatrix*mundoP;mundoN=abs(mat3(modelMatrix)*mundoN);
    mundoP.z-=sign(mundoP.z)*step(4000.0,abs(mundoP.z))*${PASSO_REGIAO.toFixed(1)};
    vUv=(mundoN.y>=max(mundoN.x,mundoN.z)?vec2(mundoP.x,-mundoP.z):mundoN.x>mundoN.z?vec2(mundoP.z,mundoP.y):vec2(mundoP.x,mundoP.y))*porMetro;
  }
  #endif
`;
// origem: material antigo, do qual saem cor, transparência e brilho. A cor é o MESMO objeto, então
// quem escurece o asfalto na chuva continua mandando no asfalto novo.
// uvEmMetros: a peça já traz a posição na parede, em metros. Serve para casa girada, que a posição no mundo esticaria.
function materialEmBlocos(nome,origem,uvEmMetros){
  const chave=nome+'|'+(origem?origem.uuid:'')+(uvEmMetros?'|uv':'');
  if(materiaisProntos.has(chave))return materiaisProntos.get(chave);
  const def=MATERIAIS[nome],mapa=texturaMaterial(nome);
  const mat=vilaVisualOnly(()=>{
    const o={map:mapa};
    if(origem)for(const k of ['side','transparent','opacity','alphaTest','vertexColors','depthWrite','polygonOffset','polygonOffsetFactor','polygonOffsetUnits'])o[k]=origem[k];
    const m=origem&&origem.isMeshPhongMaterial?new THREE.MeshPhongMaterial({...o,shininess:origem.shininess}):new THREE.MeshLambertMaterial(o);
    if(origem){m.color=origem.color;if(origem.specular)m.specular=origem.specular;if(origem.emissive){m.emissive=origem.emissive;m.emissiveIntensity=origem.emissiveIntensity;}}
    return m;
  });
  mat.name='Bloco: '+nome;
  const mistura=def.mistura,outro=mistura?texturaMaterial(mistura.com):null,porMetro=1/def.metros;
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{porMetro:{value:porMetro},mancha:{value:texturaMancha()},forcaMancha:{value:def.mancha||0}});
    if(mistura)Object.assign(shader.uniforms,{mapaMistura:{value:outro},limiarMistura:{value:mistura.limiar}});
    // Entra no fim do programa: js/tracado.js já troca os trechos do meio.
    shader.vertexShader='uniform float porMetro;\n'+shader.vertexShader.replace(/}\s*$/,(uvEmMetros?'vUv=uv*porMetro;':POSICAO_NO_MUNDO)+'}');
    shader.fragmentShader='uniform float porMetro;uniform sampler2D mancha;uniform float forcaMancha;\n'+
      (mistura?'uniform sampler2D mapaMistura;uniform float limiarMistura;\n':'')+
      shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 metrosP=vUv/porMetro;
      float nuvem=texture2D(mancha,metrosP*0.021).r;
      vec4 texelColor=mapTexelToLinear(texture2D(map,vUv));
      ${mistura?`
      vec2 emPixels=floor(metrosP*16.0)/16.0;
      float ilha=texture2D(mancha,emPixels*0.034+0.37).r+(texture2D(mancha,emPixels*0.31).r-0.5)*0.42;
      texelColor=mix(texelColor,mapTexelToLinear(texture2D(mapaMistura,metrosP*0.5)),step(limiarMistura,ilha));
      texelColor.rgb*=1.0-0.22*step(limiarMistura-0.035,ilha)*(1.0-step(limiarMistura,ilha));
      `:''}
      texelColor.rgb*=1.0+(nuvem-0.5)*forcaMancha;
      diffuseColor*=texelColor;`);
  };
  // Os efeitos do menu Gráficos (js/trechos-shader.js) mudam o programa: a chave precisa mudar junto.
  mat.customProgramCacheKey=()=>'bloco'+(mistura?'-mistura':'')+(uvEmMetros?'-uv':'')+chaveTrechos;
  materiaisProntos.set(chave,mat);
  return mat;
}
let nomesPorTextura=null;
// proprios: {textura antiga: material}, para um mapa usar outro desenho no lugar do padrão.
function materialNovoDe(m,proprios){
  if(!m||!m.map||m.name.startsWith('Bloco: '))return m;
  // Porto Dourado desenha com uma cópia do material, que carrega a curva das ruas (js/tracado.js).
  const base=origemTraçado.get(m);
  if(base){const novo=materialNovoDe(base,proprios);return novo===base?m:vilaVisualOnly(()=>materialComTraçado(novo,Object.keys(materiaisTraçado).find(d=>m.defines[d])));}
  for(const k in proprios)if(TEX[k]===m.map)return materialEmBlocos(proprios[k],m);
  if(!nomesPorTextura){nomesPorTextura=new Map();for(const k in MATERIAL_NOVO)if(TEX[k])nomesPorTextura.set(TEX[k],MATERIAL_NOVO[k]);}
  // A pedra solta (escada, arquibancada, balizas) não é parede de bloco.
  // As lajes e coroamentos usavam a mesma textura do bloco: viram cimento.
  const nome=m===MAT.stone?'pedra':m===MAT.cornice?'laje':nomesPorTextura.get(m.map);
  return nome?materialEmBlocos(nome,m):m;
}
// Troca as texturas antigas de tudo que está parado no grupo. Pode ser chamada de novo quando algo é construído depois.
function texturizarGrupo(grupo,proprios){
  const visitar=o=>{
    if(o.userData.movel)return;
    if(o.isMesh){
      const novo=Array.isArray(o.material)?o.material.map(m=>materialNovoDe(m,proprios)):materialNovoDe(o.material,proprios);
      if(Array.isArray(novo)?novo.some((m,i)=>m!==o.material[i]):novo!==o.material){
        if(!o.userData.materialDeOrigem)o.userData.materialDeOrigem=o.material;
        o.material=novo;
      }
    }
    for(const f of o.children)visitar(f);
  };
  visitar(grupo);
}
