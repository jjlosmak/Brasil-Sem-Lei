'use strict';
// ===================== BONECO DETALHADO: peças do Blender presas ao esqueleto comum =====================
// O esqueleto, os movimentos e as expressões continuam os de characters.js e faces.js. Aqui só se troca o que é
// desenhado: cada peça nova é presa à junta antiga, e a peça antiga fica no lugar, sem aparecer.
// Fontes: arte/boneco e arte/tio-ze. Para vestir mais gente, basta chamar vestirMorador(p).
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
  // Tiros, câmera e efeitos ainda perguntam pelas peças antigas. Arma, celular, relógio e colete não são do corpo e ficam.
  const esconder=m=>{if(m.isMesh&&m.material!==bonecoInvisivel){v.trocadas.push([m,m.material]);m.material=bonecoInvisivel;}};
  p.body.traverse(m=>{if(m.userData.corpo)esconder(m);});
  if(p.faceRig&&p.faceRig.head===p.head)p.head.traverse(esconder);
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
  p.vestido=null;p.faceRig=null;vestidos.delete(p);
}
const LADOS=[['L','E'],['R','D']];
function vestirMembros(p,por){
  for(const [l,lado] of LADOS){por('coxa'+lado,p['leg'+l]);por('canela'+lado,p['knee'+l]);por('braco'+lado,p['arm'+l]);por('antebraco'+lado,p['elbow'+l]);}
}
// updateFace move as peças em torno dos pontos do rosto comum; os suportes levam esses pontos para os do modelo.
function montarRosto(p,modelo,materiais,por,{olho,palpebra,sobrancelha,boca,larguraBoca}){
  const olhos=[-1,1].map(s=>({s,pup:montarPeca(modelo,'pupila',materiais,por.suporte(p.neck,s*-.01,.31,olho)),
    lid:montarPeca(modelo,'palpebra',materiais,por.suporte(p.neck,s*.115,palpebra[0],palpebra[1])),
    brow:montarPeca(modelo,'sobrancelha',materiais,por.suporte(p.neck,s*.115,.33,sobrancelha))}));
  // expressão de repouso, para quem não passa por updateFace (dentro do carro)
  for(const e of olhos){e.pup.position.set(e.s*.125,-.03,0);e.lid.scale.y=.12;e.brow.position.y=.042;}
  const b=por.suporte(p.neck,0,boca[0],boca[1]);b.scale.setScalar(larguraBoca);
  const caixa=(w,h,d,m,x,y,z)=>{const c=new THREE.Mesh(G(w,h,d),m);c.position.set(x,y,z);b.add(c);return c;};
  const R=p.faceRig={head:p.head,cur:EXPR.calm.slice(),blinkT:2,blink:0,gx:0,gy:0,gT:0,nod:0,eyes:olhos,
    mc:caixa(.1,.028,.012,F_MOUTH,0,0,0),teeth:caixa(.08,.012,.013,F_TEETH,0,.008,-.001),
    cl:caixa(.035,.024,.012,F_MOUTH,-.06,0,0),cr:caixa(.035,.024,.012,F_MOUTH,.06,0,0)};
  R.teeth.visible=false;
}

// ---------- moradores: o boneco comum, pintado com as cores do visual de cada um ----------
const BONECO=abrirModelo(MODELO_BONECO),bonecoTintas=new Map();
let bonecoLigado=false;
function tintaBoneco(cor){
  // As peças vêm em cinza claro (0xe6); a conta devolve a cor escolhida na loja.
  let m=bonecoTintas.get(cor);if(!m){m=new THREE.MeshLambertMaterial({map:BONECO.textura,vertexColors:true});if(cor!=='fixo')m.color.set(cor).multiplyScalar(255/230);bonecoTintas.set(cor,m);}
  return m;
}
const bonecoPanos=new Map();
function panoBoneco(pat,cor,frente){
  const k=pat+'|'+cor+'|'+frente;let m=bonecoPanos.get(k);
  if(!m){m=new THREE.MeshLambertMaterial({map:clothMat(pat,cor,frente).map,vertexColors:true});bonecoPanos.set(k,m);}
  return m;
}
function vestirMorador(p){
  if(!bonecoLigado||!BONECO.pronto||p.vestido&&p.vestido.body===p.body&&p.vestido.capacete===!!p.gear?.helmet)return;
  const L=p.look,pat=L.shirtPat||'liso',capacete=!!p.gear?.helmet,coberto=!!L.hat||capacete,st=L.hairStyle;
  const mats={fixo:tintaBoneco('fixo'),pele:tintaBoneco(L.skin),calca:tintaBoneco(L.pants),sapato:tintaBoneco(L.shoes||0x262626),
    cabelo:tintaBoneco(L.hair),chapeu:tintaBoneco(L.hatColor||0xc0392b),camisa:panoBoneco(pat,L.shirt,false),estampa:panoBoneco(pat,L.shirt,!!FRONT_PRINTS[pat])};
  const v=vestirCorpo(p,BONECO,mats,por=>{
    por('tronco',p.upper);por('cabeca',p.neck);vestirMembros(p,por);
    if(pat==='moletom'){por('capuz',p.upper);for(const [l,lado] of LADOS){por('bracoLongo'+lado,p['arm'+l]);por('manga'+lado,p['elbow'+l]);}}
    p.maos=[[p.handL,por('maoE',p.handL),por('punhoE',p.handL)],[p.hand,por('maoD',p.hand),por('punhoD',p.hand)]];
    if(st!=='careca'){
      if(st==='afro'&&!coberto)por('cab_afro',p.neck);
      else if(st==='moicano'&&!coberto)por('cab_moicano',p.neck);
      else{por('cab_lados',p.neck);if(!coberto)por('cab_topo',p.neck);}
      if(st==='longo')por('cab_longo',p.neck);
      if(st==='rabo')por('cab_rabo',p.neck);
    }
    if(L.beard)por('barba_'+L.beard,p.neck);
    if(L.hat&&!capacete)por('chap_'+L.hat,p.neck);
    montarRosto(p,BONECO,mats,por,{olho:-.238,palpebra:[.334,-.24],sobrancelha:-.243,boca:[.095,-.236],larguraBoca:1.05});
  });
  v.capacete=capacete;fecharMaos(p,false);
}
// A mão fecha quando segura alguma coisa ou dá um soco.
function fecharMaos(p,soco){
  if(!p.vestido||!p.maos)return;
  const w=p.wModels?.[p.weapon],duas=!!(w?.visible&&WEAPONS[p.weapon].clipSize);
  p.maos.forEach(([junta,aberta,punho],i)=>{const segura=soco||i===0&&duas||junta.children.some(c=>c.visible&&!c.userData.rigHand&&!c.userData.corpo);
    aberta.visible=!segura;punho.visible=!!segura;});
}

// ---------- Lucas ----------
function vestirLucas(p,o){vestirMorador(p);fecharMaos(p,o?.pose==='punch'||o?.pose==='bat');}
function lucasNoVeiculo(){const v=player.car;return [v?.occupant,typeof busRiderModel!=='undefined'?busRiderModel:null].filter(p=>p&&v&&(p!==v.occupant||v.occupantKey?.startsWith('player:')));}
registrarEfeito('boneco',{titulo:'Lucas detalhado',ajuda:'O modelo novo do Lucas, com as roupas, os cabelos e os acessórios das lojas.',
  padrao:{medio:true,alto:true},
  aplicar:ligado=>{bonecoLigado=ligado;if(!ligado)for(const p of [...vestidos])if(p.npcId!=='ze'){despirCorpo(p);}if(typeof WATCH!=='undefined'&&WATCH.mesh)WATCH.mesh.scale.set(1,1,1);},
  quadro:()=>{
    const dentro=lucasNoVeiculo();dentro.forEach(vestirMorador);
    // Quem deixou de ser o Lucas (o dono do carro voltou ao volante) volta ao boneco comum.
    for(const p of vestidos)if(p.npcId!=='ze'&&p!==player&&!(stage.active&&p===stage.person)&&!dentro.includes(p))despirCorpo(p);
    if(player.vestido&&typeof WATCH!=='undefined'&&WATCH.mesh)WATCH.mesh.scale.set(.86,1,.86);   // o pulso novo é mais fino
  }});
