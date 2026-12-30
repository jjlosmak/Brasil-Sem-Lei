'use strict';
// ===================== BONECO DETALHADO: peças do Blender presas ao esqueleto comum =====================
// O esqueleto, os movimentos e as expressões continuam os de characters.js e faces.js. Aqui só se troca o que é
// desenhado: cada peça nova é presa à junta antiga, e a peça antiga fica no lugar, sem aparecer.
// Fontes: arte/boneco e arte/tio-ze. Para vestir mais gente, basta chamar vestirMorador(p); as fichas dos personagens estão em elenco.js.
const bonecoInvisivel=new THREE.MeshBasicMaterial({visible:false});

// ---------- modelo ----------
function abrirModelo(M){
  // A textura abre logo no começo; até ela chegar, fica o modelo de sempre.
  const modelo={pronto:false,partes:{},textura:new THREE.TextureLoader().load(M.atlas,()=>{modelo.pronto=true;})};
  modelo.textura.magFilter=THREE.NearestFilter;modelo.textura.minFilter=THREE.LinearMipmapLinearFilter;
  let b=null;
  modelo.parte=nome=>{
    if(modelo.partes[nome])return modelo.partes[nome];
    if(!b){const bruto=atob(M.dados);b=new Uint8Array(bruto.length);for(let i=0;i<b.length;i++)b[i]=bruto.charCodeAt(i);}
    return modelo.partes[nome]=Object.entries(M.partes[nome]).map(([tipo,[ini,n,ii,ni]])=>{
      const geo=new THREE.BufferGeometry(),pos=Float32Array.from(new Int16Array(b.buffer,ini,n*3),v=>v/1e4),cor=new Uint8Array(n*3);
      const ao=new Uint8Array(b.buffer,ini+n*13,n);for(let i=0;i<n;i++)cor[i*3]=cor[i*3+1]=cor[i*3+2]=ao[i];
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      geo.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b.buffer,ini+n*6,n*2),2,true));
      geo.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b.buffer,ini+n*10,n*3),3,true));
      geo.setAttribute('color',new THREE.BufferAttribute(cor,3,true));
      geo.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(b.buffer,ii,ni):new Uint16Array(b.buffer,ii,ni),1));
      return{geo,tipo};
    });
  };
  return modelo;
}
function montarPeca(modelo,nome,materiais,pai,x=0,y=0,z=0){
  const g=new THREE.Group();g.position.set(x,y,z);g.userData.rigHand=true;   // applyLook não leva a peça para o corpo novo
  for(const {geo,tipo} of modelo.parte(nome)){const mat=materiais[tipo],m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=!mat.userData.semSombra;g.add(m);}
  pai.add(g);return g;
}

// ---------- vestir e despir ----------
const vestidos=new Set();
// montar(por) cria as peças; por(nome,junta,x,y,z) prende uma peça e devolve o grupo dela.
function vestirCorpo(p,modelo,materiais,montar){
  if(p.vestido)despirCorpo(p);
  const v=p.vestido={body:p.body,trocadas:[],novas:[]};vestidos.add(p);
  p.capaceteMoto?.traverse(m=>{v.trocadas.push([m,m.material]);m.material=bonecoInvisivel;});
  // Tiros, câmera e efeitos ainda perguntam pelas peças antigas. Arma, celular, relógio e colete não são do corpo e ficam.
  const esconder=m=>{if(m.isMesh&&m.material!==bonecoInvisivel){v.trocadas.push([m,m.material]);m.material=bonecoInvisivel;}};
  p.body.traverse(m=>{if(m.userData.corpo)esconder(m);});
  tirarRosto(p);
  const por=(nome,junta,...onde)=>{const g=montarPeca(modelo,nome,materiais,junta,...onde);v.novas.push(g);return g;};
  por.suporte=(junta,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);junta.add(g);v.novas.push(g);return g;};
  montar(por);
  // Quem está sentado num veículo não projeta sombra no boneco antigo; aqui também não.
  if(!v.trocadas.some(([m])=>m.castShadow))for(const g of v.novas)g.traverse(m=>{m.castShadow=false;});
  return v;
}
function despirCorpo(p){
  const v=p.vestido;if(!v)return;
  for(const [m,mat] of v.trocadas)m.material=mat;
  for(const g of v.novas)g.parent?.remove(g);
  tirarRosto(p);p.vestido=null;vestidos.delete(p);
}
const LADOS=[['L','E'],['R','D']];
function vestirMembros(p,por){
  for(const [l,lado] of LADOS){por('coxa'+lado,p['leg'+l]);por('canela'+lado,p['knee'+l]);por('braco'+lado,p['arm'+l]);por('antebraco'+lado,p['elbow'+l]);}
}
// O rosto é o do jogo (faces.js), com todas as expressões: aqui ele só é encaixado na cabeça nova, com a pele, a pupila e a sobrancelha do modelo.
function montarRosto(p,modelo,materiais,por,{pele,olhos,boca,larguraBoca}){
  ensureFace(p);const R=p.faceRig,rosto=por.suporte(p.neck,0,.25+olhos[0],olhos[1]);
  for(const m of R.pecas)rosto.add(m);
  for(const e of R.eyes){
    const troca=(antiga,nome)=>{const g=montarPeca(modelo,nome,materiais,rosto);g.position.copy(antiga.position);rosto.remove(antiga);return g;};
    e.pup=troca(e.pup,'pupila');e.brow=troca(e.brow,'sobrancelha');e.pele.material=e.sob.material=pele;
  }
  const b=por.suporte(p.neck,0,.25+boca[0]+.152*larguraBoca,boca[1]-(F_Z-.004)*larguraBoca);b.scale.setScalar(larguraBoca);b.add(R.mc);
  // Quem não passa por atualizarRosto (dentro do carro) fica na expressão de repouso.
  const n=p.neck.rotation.clone(),y=p.upper.scale.y;updateFace(p,0);p.neck.rotation.copy(n);p.upper.scale.y=y;
}
function tirarRosto(p){const R=p.faceRig;if(!R)return;for(const m of R.pecas)m.parent?.remove(m);R.mc.geometry.dispose();p.faceRig=null;}

// ---------- moradores: o boneco comum, pintado com as cores do visual de cada um ----------
const BONECO=abrirModelo(MODELO_BONECO),bonecoTintas=new Map();
let bonecoLigado=false;
function tintaBoneco(cor){
  // As peças vêm em cinza claro (0xe6); a conta devolve a cor escolhida na loja.
  let m=bonecoTintas.get(cor);if(!m){m=new THREE.MeshLambertMaterial({map:BONECO.textura,vertexColors:true});if(cor!=='fixo')m.color.set(cor).multiplyScalar(255/230);bonecoTintas.set(cor,m);}
  return m;
}
// pálpebras são caixas do jogo, sem a textura do modelo
function peleLisa(cor){const k='lisa'+cor;let m=bonecoTintas.get(k);if(!m){m=new THREE.MeshLambertMaterial({color:cor});m.color.multiplyScalar(.95);bonecoTintas.set(k,m);}return m;}
const bonecoPanos=new Map();
function panoBoneco(pat,cor,frente){
  const k=pat+'|'+cor+'|'+frente;let m=bonecoPanos.get(k);
  if(!m){m=new THREE.MeshLambertMaterial({map:clothMat(pat,cor,frente).map,vertexColors:true});bonecoPanos.set(k,m);}
  return m;
}
const FOLGA={c:{avental:-.052,pano:-.02,gravata:-.03},f:{avental:-.018,terco:-.014}};   // o que veste por cima da barriga e do busto
// f é a ficha do personagem (elenco.js); sem ela, sai o boneco comum com o visual da pessoa.
function vestirMorador(p,f=null){
  const capacete=!!p.gear?.helmet,v0=p.vestido;
  if(!BONECO.pronto||v0&&v0.body===p.body&&v0.capacete===capacete&&v0.ficha===f)return;
  const L=p.look,F=f||{},pat=L.shirtPat||'liso',chapeu=L.hat&&(F.chapeu||L.hat),coberto=!!L.hat||capacete,st=L.hairStyle,liso=F.camisa!=null;
  const pano=frente=>liso?panoBoneco('liso',F.camisa,false):panoBoneco(pat,L.shirt,frente);
  const mats={fixo:tintaBoneco('fixo'),pele:tintaBoneco(L.skin),calca:tintaBoneco(L.pants),sapato:tintaBoneco(L.shoes||0x262626),
    cabelo:tintaBoneco(L.hair),chapeu:tintaBoneco(p.capaceteMoto?0x2f5fa8:L.hatColor||0xc0392b),camisa:pano(false),estampa:pano(!!FRONT_PRINTS[pat]),
    detalhe:tintaBoneco(F.paleto??F.detalhe??0xe6e6e6),detalhe2:tintaBoneco(F.detalhe2??0xe6e6e6)};
  const v=vestirCorpo(p,BONECO,mats,por=>{
    const corpo=F.corpo?'_'+F.corpo:'',canela=F.saia?'canelaNua':F.pes==='social'?'canelaSocial':F.pes==='bota'?'canelaBota':'canela';
    por('tronco'+corpo,p.upper);
    if(F.queixo){por('cranio',p.neck);por('queixo_'+F.queixo,p.neck);por('nariz_'+F.nariz,p.neck);if(F.rugas)por('rugas',p.neck);}else por('cabeca',p.neck);
    // o paletó pinta também os braços
    const mc=mats.camisa,longas=F.paleto!=null||F.mangas||pat==='moletom';if(F.paleto!=null)mats.camisa=panoBoneco('liso',F.paleto,false);
    for(const [l,lado] of LADOS){
      por('coxa'+lado,p['leg'+l]);por(canela+lado,p['knee'+l]);por('braco'+lado,p['arm'+l]);por('antebraco'+lado,p['elbow'+l]);
      if(longas){por('bracoLongo'+lado,p['arm'+l]);por('manga'+lado,p['elbow'+l]);}
      if(F.saia)por('saia'+lado,p['leg'+l]);if(F.saia==='longa')por('saiaBarra'+lado,p['knee'+l]);if(F.abas)por('aba'+lado,p['leg'+l]);
    }
    mats.camisa=mc;
    if(F.paleto!=null)por(F.corpo==='c'?'paleto_c':'paleto',p.upper);else if(pat==='moletom')por('capuz',p.upper);
    for(const n of F.peito||[])por(n,p.upper,0,0,(FOLGA[F.corpo]||{})[n]||0);
    for(const n of F.cabeca||[])por(n,p.neck);
    p.maos=[[p.handL,por('maoE',p.handL),por('punhoE',p.handL)],[p.hand,por('maoD',p.hand),por('punhoD',p.hand)]];
    if(F.cabelo){for(const n of F.cabelo)por('cab_'+n,p.neck);}
    else if(st!=='careca'){
      if(st==='afro'&&!coberto)por('cab_afro',p.neck);
      else if(st==='moicano'&&!coberto)por('cab_moicano',p.neck);
      else{por('cab_lados',p.neck);if(!coberto)por('cab_topo',p.neck);}
      if(st==='longo')por('cab_longo',p.neck);
      if(st==='rabo')por('cab_rabo',p.neck);
    }
    const barba=F.barba||L.beard;if(barba)por('barba_'+barba,p.neck);
    if(p.capaceteMoto)por('chap_moto',p.neck);else if(chapeu&&!capacete)por('chap_'+chapeu,p.neck);
    montarRosto(p,BONECO,mats,por,{pele:peleLisa(L.skin),olhos:[.047,.026],boca:[-.156,-.245],larguraBoca:1.05});
    if(F.sobr)for(const e of p.faceRig.eyes)e.brow.scale.y=F.sobr;
  });
  v.capacete=capacete;v.ficha=f;fecharMaos(p,false);
}
// A mão fecha quando segura alguma coisa ou dá um soco.
function fecharMaos(p,soco){
  if(!p.vestido||!p.maos)return;
  const w=p.wModels?.[p.weapon],duas=!!(w?.visible&&WEAPONS[p.weapon].clipSize);
  p.maos.forEach(([junta,aberta,punho],i)=>{const segura=soco||i===0&&duas||junta.children.some(c=>c.visible&&!c.userData.rigHand&&!c.userData.corpo);
    aberta.visible=!segura;punho.visible=!!segura;});
}

// ---------- Lucas ----------
function vestirLucas(p,o){if(anotarRegata(p,o))return;if(bonecoLigado)vestirMorador(p);fecharMaos(p,o?.pose==='punch'||o?.pose==='bat');}
const lucasVestido=p=>p.npcId!=='ze'&&!p.vestido.ficha;
// Na moto quem aparece é parts.rider; o capacete da moto dá lugar ao do modelo.
function lucasNoVeiculo(){const v=player.car;if(v?.parts.moto){v.parts.rider.capaceteMoto=v.parts.helmet;return [v.parts.rider];}return [v?.occupant,typeof busRiderModel!=='undefined'?busRiderModel:null].filter(p=>p&&v&&(p!==v.occupant||v.occupantKey?.startsWith('player:')));}
registrarEfeito('boneco',{titulo:'Lucas detalhado',ajuda:'O modelo novo do Lucas, com as roupas, os cabelos e os acessórios das lojas.',
  padrao:{medio:true,alto:true},
  aplicar:ligado=>{bonecoLigado=ligado;if(!ligado)for(const p of [...vestidos])if(lucasVestido(p))despirCorpo(p);if(typeof WATCH!=='undefined'&&WATCH.mesh)WATCH.mesh.scale.set(1,1,1);},
  quadro:()=>{
    const dentro=lucasNoVeiculo();dentro.forEach(p=>vestirMorador(p));
    // Quem deixou de ser o Lucas (o dono do carro voltou ao volante) volta ao boneco comum.
    for(const p of vestidos)if(lucasVestido(p)&&p!==player&&!(stage.active&&p===stage.person)&&!dentro.includes(p))despirCorpo(p);
    if(player.vestido&&typeof WATCH!=='undefined'&&WATCH.mesh)WATCH.mesh.scale.set(.86,1,.86);   // o pulso novo é mais fino
  }});
