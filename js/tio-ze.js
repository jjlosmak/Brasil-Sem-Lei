'use strict';
// ===================== CARRINHO E TIO ZÉ DETALHADOS =====================
// Modelo feito no Blender (arte/tio-ze), só no Médio e no Alto. No Leve, e de longe, fica o carrinho de sempre.
// O Tio Zé continua no esqueleto comum: cada peça nova é presa à junta antiga, então andar, gesticular,
// abraçar, piscar e falar seguem pelas mesmas funções dos outros moradores.
const ZE={ligado:false,textura:false,pecas:null,carrinho:null,corpo:null,trocadas:[],novas:[],pegador:null,atende:0,aceno:0,DISTANCIA:55};
// A textura abre logo no começo; até ela chegar, fica o modelo de sempre.
const zeTextura=new THREE.TextureLoader().load(MODELO_TIO_ZE.atlas,()=>{ZE.textura=true;});
zeTextura.magFilter=THREE.NearestFilter;zeTextura.minFilter=THREE.LinearMipmapLinearFilter;
const zeInvisivel=new THREE.MeshBasicMaterial({visible:false});
function pecasTioZe(){
  if(ZE.pecas)return ZE.pecas;
  const bruto=atob(MODELO_TIO_ZE.dados),b=new Uint8Array(bruto.length);for(let i=0;i<b.length;i++)b[i]=bruto.charCodeAt(i);
  const materiais={
    fosco:new THREE.MeshLambertMaterial({map:zeTextura,vertexColors:true}),
    brilho:new THREE.MeshPhongMaterial({map:zeTextura,vertexColors:true,specular:0x3a3a3a,shininess:38}),
    vidro:new THREE.MeshPhongMaterial({color:0xdff2f5,transparent:true,opacity:.16,shininess:90,depthWrite:false}),
    luz:new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,1.42,.76)})
  };
  ZE.pecas={};
  for(const [nome,tipos] of Object.entries(MODELO_TIO_ZE.partes))ZE.pecas[nome]=Object.entries(tipos).map(([tipo,[ini,n,ii,ni]])=>{
    const geo=new THREE.BufferGeometry(),pos=Float32Array.from(new Int16Array(b.buffer,ini,n*3),v=>v/1e4),cor=new Uint8Array(n*3);
    const ao=new Uint8Array(b.buffer,ini+n*13,n);for(let i=0;i<n;i++)cor[i*3]=cor[i*3+1]=cor[i*3+2]=ao[i];
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b.buffer,ini+n*6,n*2),2,true));
    geo.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b.buffer,ini+n*10,n*3),3,true));
    geo.setAttribute('color',new THREE.BufferAttribute(cor,3,true));
    geo.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(b.buffer,ii,ni):new Uint16Array(b.buffer,ii,ni),1));
    return{geo,mat:materiais[tipo],sombra:tipo==='fosco'||tipo==='brilho'};
  });
  return ZE.pecas;
}
function pecaTioZe(nome,pai,x=0,y=0,z=0){
  const g=new THREE.Group();g.position.set(x,y,z);
  for(const {geo,mat,sombra} of pecasTioZe()[nome]){const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=sombra;g.add(m);}
  pai.add(g);return g;
}
function vestirTioZe(p){
  if(!ZE.ligado||!ZE.textura||ZE.corpo===p.body)return;
  despirTioZe();ZE.corpo=p.body;
  // A peça antiga fica no lugar, sem ser desenhada: tiros, câmera e efeitos ainda perguntam por ela.
  p.body.traverse(m=>{if(m.isMesh){ZE.trocadas.push([m,m.material]);m.material=zeInvisivel;}});
  const por=(nome,pai,...onde)=>{const g=pecaTioZe(nome,pai,...onde);ZE.novas.push(g);return g;};
  por('tronco',p.upper);por('cabeca',p.neck);
  for(const [l,lado] of[['L','E'],['R','D']]){
    por('coxa'+lado,p['leg'+l]);por('canela'+lado,p['knee'+l]);por('braco'+lado,p['arm'+l]);por('antebraco'+lado,p['elbow'+l]);
  }
  por('maoE',p.handL);por('maoD',p.hand);ZE.pegador=por('pegador',p.hand);
  // Rosto: updateFace move as peças em torno dos pontos do rosto comum; o suporte leva esses pontos para os deste modelo.
  const suporte=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.neck.add(g);ZE.novas.push(g);return g;};
  const olhos=[-1,1].map(s=>({s,pup:pecaTioZe('pupila',suporte(s*.115-s*.125,.31,-.247)),
    lid:pecaTioZe('palpebra',suporte(s*.115,.332,-.25)),brow:pecaTioZe('sobrancelha',suporte(s*.115,.33,-.252))}));
  const boca=suporte(0,.094,-.272);boca.scale.setScalar(1.55);
  const caixa=(w,h,d,m,x,y,z)=>{const c=new THREE.Mesh(G(w,h,d),m);c.position.set(x,y,z);boca.add(c);return c;};
  p.faceRig={head:p.head,cur:EXPR.calm.slice(),blinkT:2,blink:0,gx:0,gy:0,gT:0,nod:0,eyes:olhos,
    mc:caixa(.1,.028,.012,F_MOUTH,0,0,0),teeth:caixa(.08,.012,.013,F_TEETH,0,.008,-.001),
    cl:caixa(.035,.024,.012,F_MOUTH,-.06,0,0),cr:caixa(.035,.024,.012,F_MOUTH,.06,0,0)};
}
function despirTioZe(){
  for(const [m,mat] of ZE.trocadas)m.material=mat;
  for(const g of ZE.novas)g.parent?.remove(g);
  const p=npcEnt.ze;if(p&&ZE.corpo===p.body)p.faceRig=null;
  ZE.trocadas=[];ZE.novas=[];ZE.corpo=ZE.pegador=null;
}
// Parado no carrinho ele acena para quem chega e volta a virar as salsichas.
function atuarTioZe(p,dt,o){
  vestirTioZe(p);if(ZE.corpo!==p.body)return;
  const h=p.home,livre=!p.talking&&!p.emo&&!p.acting&&!p.handsup&&!(p.down>0)&&(o.speed||0)<.1&&(o.pose==='wave'||(o.pose||'none')==='none')&&h&&Math.hypot(p.pos.x-h.x,p.pos.z-h.z)<.6;
  ZE.aceno=p.wave?ZE.aceno+dt:0;
  const trabalha=livre&&!(p.wave&&ZE.aceno<2.6);
  ZE.atende=lerp(ZE.atende,trabalha?1:0,Math.min(1,dt*5));ZE.pegador.visible=ZE.atende>.5;
  const k=ZE.atende;if(k<.01)return;
  const vira=Math.sin(T*2.3),passa=Math.sin(T*.7);
  p.armR.rotation.x=lerp(p.armR.rotation.x,.82+vira*.07,k);p.armR.rotation.z=lerp(p.armR.rotation.z,-.12+passa*.16,k);
  p.elbowR.rotation.x=lerp(p.elbowR.rotation.x,.85-vira*.12,k);
  p.armL.rotation.x=lerp(p.armL.rotation.x,.62,k);p.armL.rotation.z=lerp(p.armL.rotation.z,.1,k);p.elbowL.rotation.x=lerp(p.elbowL.rotation.x,.98,k);
  p.neck.rotation.x-=.2*k*(passa>-.4?1:.2);p.neck.rotation.y+=passa*.14*k;
}
// Isopor, banco, engradado e cavalete só ocupam lugar quando o modelo novo está ligado.
const zeCaixas=[];
function ocuparCalcadaZe(ligado){
  for(const c of zeCaixas.splice(0)){const i=colliders.indexOf(c);if(i>=0)colliders.splice(i,1);}
  const hd=HOTDOGS.find(h=>h.vendor==='ze');if(!ligado||!hd)return;
  const c=Math.cos(hd.ry),s=Math.sin(hd.ry);
  for(const [x,z,r] of[[1.62,.2,.3],[2.13,-.2,.2],[-1.62,.12,.25],[-2.22,-.2,.25]])zeCaixas.push(aabb(hd.x+x*c+z*s,hd.z-x*s+z*c,r));
  colliders.push(...zeCaixas);
}
function mostrarCarrinhoZe(ligado){
  const hd=HOTDOGS.find(h=>h.vendor==='ze');if(!hd)return;
  if(ligado&&!ZE.carrinho){ZE.carrinho=pecaTioZe('carrinho',scene);ZE.carrinho.position.copy(hd.mesh.position);ZE.carrinho.rotation.copy(hd.mesh.rotation);registrarModeloRígido(ZE.carrinho);}
  if(ZE.carrinho)ZE.carrinho.visible=ligado;
  hd.mesh.visible=!ligado;
}
registrarEfeito('modelos',{titulo:'Tio Zé e carrinho detalhados',ajuda:'O modelo novo do carrinho de cachorro-quente e do Tio Zé.',
  padrao:{medio:true,alto:true},
  aplicar:ligado=>{ZE.ligado=ligado;ocuparCalcadaZe(ligado);if(!ligado){despirTioZe();mostrarCarrinhoZe(false);}},
  quadro:()=>{const hd=HOTDOGS.find(h=>h.vendor==='ze');mostrarCarrinhoZe(ZE.textura&&curMap==='porto'&&!indoor&&camera.position.distanceTo(hd.mesh.position)<ZE.DISTANCIA);}});
