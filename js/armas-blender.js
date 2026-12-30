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
  const A=ARMAS3D,D=A.ligado&&A.pronto&&(A.geo[i+'_'+variant]||A.geo[i+'_0']);if(!D){tirarClarao(g);return false;}
  for(const parte of ['fixa','pinta']){if(!D[parte])continue;const m=addMesh(D[parte],A.mat,0,0,0,true,true,g);
    if(parte==='pinta'){m.userData.def=A.mat;m.userData.geoCor=D.pinta;m.userData.geoSkin=D.skin;parts.push(m);}}
  // ponta do cano: de onde saem a bala e o fogo
  g.userData.tip.position.copy(pontaDoCano(D));porClarao(g);
  return true;
}
// centro da boca do cano, medido na própria malha (cano em -Y)
function pontaDoCano(D){
  if(D.boca)return D.boca;const pecas=['fixa','pinta'].filter(k=>D[k]).map(k=>D[k].attributes.position),m=[9,-9,9,-9];let y=9;
  for(const p of pecas)for(let i=0;i<p.count;i++)y=Math.min(y,p.getY(i));
  for(const p of pecas)for(let i=0;i<p.count;i++)if(p.getY(i)<y+.004){m[0]=Math.min(m[0],p.getX(i));m[1]=Math.max(m[1],p.getX(i));m[2]=Math.min(m[2],p.getZ(i));m[3]=Math.max(m[3],p.getZ(i));}
  return D.boca=new THREE.Vector3((m[0]+m[1])/2,y,(m[2]+m[3])/2);
}
// ---------- fogo do tiro ----------
// duas lâminas de chama ao longo do cano e uma estrela de frente; cada tiro gira e muda de tamanho
const FOGO={geo:null,mat:null};
function montarFogo(){
  const c=makeCanvas(128,64),x=c.getContext('2d'),luz=(cx,cy,r)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);[[0,'rgba(255,255,235,1)'],[.32,'rgba(255,222,110,1)'],[.68,'rgba(255,140,30,.85)'],[1,'rgba(255,80,10,0)']].forEach(([t,k])=>g.addColorStop(t,k));x.fillStyle=g;};
  // à esquerda, língua de fogo de lado, com a boca do cano embaixo; à direita, estrela de frente
  luz(32,52,54);x.beginPath();x.moveTo(26,63);[[13,40],[22,43],[20,20],[29,32],[33,2],[38,31],[46,17],[43,42],[52,38],[38,63]].forEach(q=>x.lineTo(...q));x.fill();
  luz(96,32,33);x.beginPath();for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=i%2?12:i%4?31:23;x.lineTo(96+Math.cos(a)*r,32+Math.sin(a)*r);}x.fill();
  const P=[],U=[],I=[],w=.12,l=.36,e=.14,face=(q,u0,u1)=>{const k=P.length/3;q.forEach(v=>P.push(...v));U.push(u0,0,u1,0,u1,1,u0,1);I.push(k,k+1,k+2,k,k+2,k+3);};
  face([[-w,.01,0],[w,.01,0],[w,-l,0],[-w,-l,0]],0,.5);face([[0,.01,-w],[0,.01,w],[0,-l,w],[0,-l,-w]],0,.5);face([[-e,-.04,-e],[e,-.04,-e],[e,-.04,e],[-e,-.04,e]],.5,1);
  const g=FOGO.geo=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  FOGO.mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false});
}
function porClarao(g){const f=g.userData.flash;if(!f||!ARMAS3D.ligado||!ARMAS3D.pronto)return;if(!FOGO.geo)montarFogo();
  if(!f.userData.antes)f.userData.antes=[f.geometry,f.material];f.geometry=FOGO.geo;f.material=FOGO.mat;f.position.copy(g.userData.tip.position);}
function tirarClarao(g){const f=g.userData.flash,a=f?.userData.antes;if(!a)return;[f.geometry,f.material]=a;f.userData.antes=null;f.position.copy(g.userData.tip.position);f.position.y-=.07;f.rotation.y=0;f.scale.setScalar(1);}
function sortearClarao(g,forte){const f=g.userData.flash;if(f?.userData.antes){f.rotation.y=Math.random()*Math.PI;f.scale.setScalar((forte?1.45:1)*(.8+Math.random()*.45));}}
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
