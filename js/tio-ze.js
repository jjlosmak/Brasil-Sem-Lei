'use strict';
// ===================== CARRINHO E TIO ZÉ DETALHADOS =====================
// Modelo feito no Blender (arte/tio-ze), só no Médio e no Alto. No Leve, e de longe, fica o carrinho de sempre.
// O Tio Zé continua no esqueleto comum (ver boneco.js): andar, gesticular, abraçar, piscar e falar são os de todo mundo.
const ZE={ligado:false,modelo:abrirModelo(MODELO_TIO_ZE),carrinho:null,pegador:null,atende:0,aceno:0,DISTANCIA:55};
ZE.materiais={
  fosco:new THREE.MeshLambertMaterial({map:ZE.modelo.textura,vertexColors:true}),
  brilho:new THREE.MeshPhongMaterial({map:ZE.modelo.textura,vertexColors:true,specular:0x3a3a3a,shininess:38}),
  vidro:new THREE.MeshPhongMaterial({color:0xdff2f5,transparent:true,opacity:.16,shininess:90,depthWrite:false}),
  luz:new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,1.42,.76)})
};
ZE.materiais.vidro.userData.semSombra=ZE.materiais.luz.userData.semSombra=true;
function vestirTioZe(p){
  if(!ZE.ligado||!ZE.modelo.pronto||p.vestido&&p.vestido.body===p.body)return;
  vestirCorpo(p,ZE.modelo,ZE.materiais,por=>{
    por('tronco',p.upper);por('cabeca',p.neck);vestirMembros(p,por);
    por('maoE',p.handL);por('maoD',p.hand);ZE.pegador=por('pegador',p.hand);
    montarRosto(p,ZE.modelo,ZE.materiais,por,{olho:-.247,palpebra:[.332,-.25],sobrancelha:-.252,boca:[.094,-.272],larguraBoca:1.55});
  });
}
// Parado no carrinho ele acena para quem chega e volta a virar as salsichas.
function atuarTioZe(p,dt,o){
  vestirTioZe(p);if(!p.vestido)return;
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
  if(ligado&&!ZE.carrinho){ZE.carrinho=montarPeca(ZE.modelo,'carrinho',ZE.materiais,scene);ZE.carrinho.position.copy(hd.mesh.position);ZE.carrinho.rotation.copy(hd.mesh.rotation);registrarModeloRígido(ZE.carrinho);}
  if(ZE.carrinho)ZE.carrinho.visible=ligado;
  hd.mesh.visible=!ligado;
}
registrarEfeito('modelos',{titulo:'Tio Zé e carrinho detalhados',ajuda:'O modelo novo do carrinho de cachorro-quente e do Tio Zé.',
  padrao:{medio:true,alto:true},
  aplicar:ligado=>{ZE.ligado=ligado;ocuparCalcadaZe(ligado);if(!ligado){if(npcEnt.ze)despirCorpo(npcEnt.ze);mostrarCarrinhoZe(false);}},
  quadro:()=>{const hd=HOTDOGS.find(h=>h.vendor==='ze');mostrarCarrinhoZe(ZE.modelo.pronto&&curMap==='porto'&&!indoor&&camera.position.distanceTo(hd.mesh.position)<ZE.DISTANCIA);}});
