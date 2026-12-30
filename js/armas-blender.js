'use strict';
// ===================== ARMAS DO BLENDER (experimento) =====================
// Desenhos próprios, sem marca. Fonte: arte/armas. Mesmo tamanho e mesma ponta das armas em blocos: tiro, mira e mãos não mudam.
// Todas dividem um atlas só. Cada arma tem uma peça fixa e uma que aceita as skins da loja. O spray continua o de antes.
const ARMAS3D={ligado:false,pedida:false,comLucas:false,pronto:false,mat:null,geo:{}};
function prepararArmas(){
  const D=MODELO_ARMAS,bruto=atob(D.dados),b=new Uint8Array(bruto.length);for(let i=0;i<b.length;i++)b[i]=bruto.charCodeAt(i);
  const le=([i,n],Tipo)=>new Tipo(b.buffer,i,n);
  for(const nome in D.armas){const par=ARMAS3D.geo[nome]={};
    for(const parte in D.armas[nome]){const d=D.armas[nome][parte],g=new THREE.BufferGeometry(),pos=Float32Array.from(le(d.pos,Int16Array),v=>v/2e4),nor=le(d.nor,Int8Array);
      g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3,true));g.setAttribute('uv',new THREE.BufferAttribute(le(d.uv,Uint16Array),2,true));g.setIndex(new THREE.BufferAttribute(le(d.idx,Uint16Array),1));par[parte]=g;
      if(parte==='pinta'){   // a skin cobre a arma como um tecido visto de lado
        const uv=new Float32Array(pos.length/3*2);for(let i=0;i<uv.length/2;i++){const lado=Math.abs(nor[i*3])>70;uv[i*2]=pos[i*3+1]*2.4;uv[i*2+1]=(lado?-pos[i*3+2]:pos[i*3])*2.4;}
        const s=par.skin=g.clone();s.setAttribute('uv',new THREE.BufferAttribute(uv,2));}}}
  const tex=new THREE.TextureLoader().load(D.atlas,()=>{ARMAS3D.pronto=true;if(ARMAS3D.ligado)trocarArmas();});tex.anisotropy=8;
  ARMAS3D.mat=new THREE.MeshPhongMaterial({map:tex,specular:0x3a3d42,shininess:32});
}
// chamada por encherArma (combat.js): devolve true quando a arma do Blender entrou no lugar da de blocos
function armaDoBlender(g,i,variant,parts){
  const A=ARMAS3D,D=A.ligado&&A.pronto&&(A.geo[i+'_'+variant]||A.geo[i+'_0']);if(!D)return false;
  for(const parte of ['fixa','pinta']){if(!D[parte])continue;const m=addMesh(D[parte],A.mat,0,0,0,true,true,g);
    if(parte==='pinta'){m.userData.def=A.mat;m.userData.geoCor=D.pinta;m.userData.geoSkin=D.skin;parts.push(m);}}
  return true;
}
// as armas novas são finas: a mão esquerda sai do lado e vai para baixo da telha, onde a arma é segurada
function maoNaTelha(i,variant,alvo){
  if(!ARMAS3D.ligado||!ARMAS3D.pronto||i<4||i>6)return;
  if(i===4)alvo.set(-.045,-.275,-.045);else if(i===5&&variant<3)alvo.set(-.035,-.200,-.045);else if(i===5)alvo.set(-.045,-.315,-.055);else alvo.set(-.045,variant>5?-.30:-.325,-.045);
}
// valem com o botão delas ou junto com o Lucas novo (lucas-regata.js)
function ligarArmas(){const A=ARMAS3D,antes=A.ligado;A.ligado=A.pedida||A.comLucas;if(A.ligado===antes)return;if(A.ligado&&!A.mat)prepararArmas();if(!A.ligado||A.pronto)trocarArmas();}
// troca na hora as armas que já existem: mão do Lucas, polícia, capangas, chão e parede da loja
function trocarArmas(){const L=[];scene.traverse(o=>{if(o.userData.arma)L.push(o);});L.forEach(encherArma);if(typeof stage!=='undefined')stage.key='';}
registrarEfeito('armasBlender',{titulo:'Armas mais reais (teste)',ajuda:'Pistolas, escopetas, submetralhadoras, fuzis, taco, faca e granada refeitos no Blender. As skins da loja continuam valendo.',
  padrao:{medio:false,alto:false},
  aplicar:ligado=>{ARMAS3D.pedida=ligado;ligarArmas();}});
