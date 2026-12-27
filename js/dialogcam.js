// ---------- câmera de diálogo: plano e contraplano de cinema ----------
// Regras: eixo fixo entre Lucas e o interlocutor (a câmera não pula para o outro lado — regra dos 180°),
// corte seco entre falas (sem a câmera "voar" de um rosto ao outro), leve aproximação durante a fala,
// lente mais fechada nos closes, e teste de parede/poste para nunca filmar atrás de um obstáculo.
const DCAM={key:'',t:0,side:1,pos:new THREE.Vector3(),look:new THREE.Vector3(),fov:50,ray:new THREE.Raycaster(),v:new THREE.Vector3(),w:new THREE.Vector3()};
function dcamHead(e,h){return new THREE.Vector3(e.pos.x,(e.pos.y||0)+h,e.pos.z);}
let DCAM_OCC=[];
// Malhas instanciadas (postes, árvores, prédios em lote) têm milhares de instâncias, e o raio do Three percorre TODAS a cada teste.
// Aqui, uma vez por busca, só as instâncias perto da conversa viram pequenas malhas-proxy (com a mesma geometria e material) para os raios.
const DCAM_IM=new THREE.Matrix4(),DCAM_IW=new THREE.Matrix4(),DCAM_IC=new THREE.Vector3();
function dcamNearInstances(o,mx,mz){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(!bs||!o.instanceMatrix)return;
  o.updateWorldMatrix(true,false);const W=o.matrixWorld,arr=o.instanceMatrix.array,n=o.count;
  for(let i=0;i<n;i++){DCAM_IM.fromArray(arr,i*16);DCAM_IW.multiplyMatrices(W,DCAM_IM);DCAM_IC.copy(bs.center).applyMatrix4(DCAM_IW);
    const r=bs.radius*DCAM_IW.getMaxScaleOnAxis();if(r>400)continue;
    if(Math.hypot(DCAM_IC.x-mx,DCAM_IC.z-mz)-r<16){const p=new THREE.Mesh(g,o.material);p.matrixAutoUpdate=false;p.matrixWorld.copy(DCAM_IW);p.isInstancedMesh=true;DCAM_OCC.push(p);}}}
function dcamGather(a,b){// tudo que é visível e está perto da conversa (paredes, postes, colunas, carros, outras pessoas), menos os dois atores
  DCAM_OCC=[];DGRADE.feita=false;const mx=a.pos.x,mz=a.pos.z,skip=new Set();[a,b].forEach(e=>{if(e&&e.group)e.group.traverse(o=>skip.add(o));});
  if(typeof busRiderModel!=='undefined'&&busRiderModel&&busRiderModel.group)busRiderModel.group.traverse(o=>skip.add(o));
  const c=DCAM.w;scene.traverseVisible(o=>{if(!(o.isMesh)||skip.has(o))return;const g=o.geometry;if(!g)return;if(o.isInstancedMesh){dcamNearInstances(o,mx,mz);return;}const m=o.material;if(m&&(Array.isArray(m)?false:(m.transparent&&m.opacity<0.6)))return;
    if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(!bs)return;c.copy(bs.center).applyMatrix4(o.matrixWorld);const sc=o.matrixWorld.getMaxScaleOnAxis(),r=bs.radius*sc;
    if(r>400)return;// céu, chão inteiro, mar
    if(Math.hypot(c.x-mx,c.z-mz)-r<14)DCAM_OCC.push(o);});}
// Cada plano testa centenas de linhas de visão. Conferir todos os triângulos da rua em cada uma travava o jogo
// no começo de toda fala. Aqui os triângulos perto da conversa são separados uma vez por busca em quadrados de
// 1 m vistos de cima, e cada linha só confere os quadrados por onde passa. O resultado é o mesmo do Raycaster.
const DGRADE={raio:24,lado:48,feita:false,x0:0,z0:0,tri:[],info:[],celas:Array.from({length:48*48},()=>[]),usadas:[],vista:new Uint32Array(0),passada:0};
function dcamMontarGrade(){
  const G=DGRADE,v=new THREE.Vector3(),c=new Float64Array(9);
  for(const k of G.usadas)G.celas[k].length=0;G.usadas.length=0;G.tri.length=0;G.info.length=0;G.feita=true;
  G.x0=Math.floor(player.pos.x)-G.raio;G.z0=Math.floor(player.pos.z)-G.raio;
  for(const o of DCAM_OCC){
    const g=o.geometry,pos=g.attributes.position,indice=g.index,lista=Array.isArray(o.material)?g.groups.map(k=>[k,o.material[k.materialIndex]]):[[null,o.material]];
    if(!pos||o.raycast!==THREE.Mesh.prototype.raycast)continue;
    const total=indice?indice.count:pos.count,dr=g.drawRange;
    for(const [grupo,m] of lista){
      if(!m)continue;
      const de=Math.max(grupo?grupo.start:0,dr.start),ate=Math.min(grupo?grupo.start+grupo.count:total,dr.start+dr.count,total);
      const lado=m.side===THREE.DoubleSide?0:m.side===THREE.BackSide?-1:1,tipo=lado+1+(o.isInstancedMesh?4:0);
      for(let i=de;i+2<ate;i+=3){
        for(let j=0;j<3;j++){v.fromBufferAttribute(pos,indice?indice.getX(i+j):i+j).applyMatrix4(o.matrixWorld);c[j*3]=v.x;c[j*3+1]=v.y;c[j*3+2]=v.z;}
        const i0=Math.max(0,Math.floor(Math.min(c[0],c[3],c[6])-G.x0)),i1=Math.min(G.lado-1,Math.floor(Math.max(c[0],c[3],c[6])-G.x0));
        const k0=Math.max(0,Math.floor(Math.min(c[2],c[5],c[8])-G.z0)),k1=Math.min(G.lado-1,Math.floor(Math.max(c[2],c[5],c[8])-G.z0));
        if(i0>i1||k0>k1)continue;
        const n=G.info.length;G.info.push(tipo);G.tri.push(c[0],c[1],c[2],c[3],c[4],c[5],c[6],c[7],c[8]);
        for(let k=k0;k<=k1;k++)for(let q=i0;q<=i1;q++){const cela=G.celas[k*G.lado+q];if(!cela.length)G.usadas.push(k*G.lado+q);cela.push(n);}
      }
    }
  }
  if(G.vista.length<G.info.length)G.vista=new Uint32Array(G.info.length*2);
}
// Distância do raio (origem o, direção unitária d) até o triângulo n, ou Infinity. Mesma conta de Ray.intersectTriangle.
function dcamTriangulo(n,o,d){
  const t=DGRADE.tri,k=n*9,ax=t[k],ay=t[k+1],az=t[k+2],e1x=t[k+3]-ax,e1y=t[k+4]-ay,e1z=t[k+5]-az,e2x=t[k+6]-ax,e2y=t[k+7]-ay,e2z=t[k+8]-az;
  const nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x,lado=(DGRADE.info[n]&3)-1;
  let dn=d.x*nx+d.y*ny+d.z*nz,sinal;
  if(dn>0){if(lado===1)return Infinity;sinal=1;}else if(dn<0){if(lado===-1)return Infinity;sinal=-1;dn=-dn;}else return Infinity;
  const qx=o.x-ax,qy=o.y-ay,qz=o.z-az;
  const u=sinal*(d.x*(qy*e2z-qz*e2y)+d.y*(qz*e2x-qx*e2z)+d.z*(qx*e2y-qy*e2x));if(u<0)return Infinity;
  const w=sinal*(d.x*(e1y*qz-e1z*qy)+d.y*(e1z*qx-e1x*qz)+d.z*(e1x*qy-e1y*qx));if(w<0||u+w>dn)return Infinity;
  const q=-sinal*(qx*nx+qy*ny+qz*nz);return q<0?Infinity:q/dn;
}
function dcamPrimeiro(from,to,soParedes){// distância livre de 'from' até 'to' (Infinity se nada no caminho)
  const d=DCAM.v.copy(to).sub(from),len=d.length();if(len<0.01)return Infinity;d.divideScalar(len);
  const G=DGRADE,dentro=p=>p.x>G.x0&&p.z>G.z0&&p.x<G.x0+G.lado&&p.z<G.z0+G.lado;
  if(DCAM_OCC.length&&!G.feita)dcamMontarGrade();
  if(!DCAM_OCC.length||!dentro(from)||!dentro(to)){// longe demais da grade: caminho antigo
    DCAM.ray.set(from,d);DCAM.ray.near=0.045;DCAM.ray.far=len;
    const h=DCAM.ray.intersectObjects(DCAM_OCC.length?DCAM_OCC:solid,false).filter(x=>!soParedes||!x.object.isInstancedMesh);return h.length?h[0].distance:Infinity;
  }
  let perto=Infinity,x=Math.floor(from.x-G.x0),z=Math.floor(from.z-G.z0);
  const fx=Math.floor(to.x-G.x0),fz=Math.floor(to.z-G.z0),sx=d.x>0?1:-1,sz=d.z>0?1:-1,px=Math.abs(1/d.x),pz=Math.abs(1/d.z);
  let tx=d.x?((sx>0?x+1:x)+G.x0-from.x)/d.x:Infinity,tz=d.z?((sz>0?z+1:z)+G.z0-from.z)/d.z:Infinity;
  const passada=++G.passada;
  for(let volta=0;volta<=G.lado*2;volta++){
    for(const n of G.celas[z*G.lado+x]){
      if(G.vista[n]===passada)continue;G.vista[n]=passada;if(soParedes&&G.info[n]>=4)continue;
      const t=dcamTriangulo(n,from,d);if(t>=0.045&&t<=len&&t<perto)perto=t;
    }
    const sai=Math.min(tx,tz);if(x===fx&&z===fz||perto<=sai||sai>len)break;
    if(tx<tz){x+=sx;tx+=px;}else{z+=sz;tz+=pz;}
    if(x<0||z<0||x>=G.lado||z>=G.lado)break;
  }
  return perto;
}
function dcamClear(from,to){return dcamPrimeiro(from,to,false);}
function dcamClearWalls(from,to){return dcamPrimeiro(from,to,true);}// só paredes de verdade (malhas grandes); postes, colunas e árvores (instanciados) podem passar na frente
function dcamPair(){// a = Lucas, b = interlocutor (ou o próprio Lucas se for monólogo)
  const fc=dlgFocus();const other=fc.se===player?fc.le:fc.se;return{fc,a:player,b:other&&other!==player?other:null};}
function dcamPickSide(a,b){// lado do eixo com mais espaço livre
  const m=new THREE.Vector3((a.pos.x+b.pos.x)/2,(a.pos.y||0)+1.5,(a.pos.z+b.pos.z)/2),ux=b.pos.x-a.pos.x,uz=b.pos.z-a.pos.z,l=Math.hypot(ux,uz)||1;
  const free=s=>{const t=m.clone().add(new THREE.Vector3(-uz/l*s*4.5,0.2,ux/l*s*4.5));return Math.min(4.5,dcamClear(m,t));};
  const r=free(1),lft=free(-1);return lft>r+0.4?-1:1;}
// monta o plano: devolve {pos,look,fov} para um lado do eixo e um fator de distância
function dcamShot(kind,fc,a,b,side,k){
  if(!b){// monólogo: meio primeiro plano de 3/4 na frente do Lucas
    const ry=a.group.rotation.y,fx=-Math.sin(ry),fz=-Math.cos(ry),c=Math.cos(0.6*side),s=Math.sin(0.6*side),dx=fx*c-fz*s,dz=fz*c+fx*s;
    return{pos:new THREE.Vector3(a.pos.x+dx*2.4*k,(a.pos.y||0)+1.72,a.pos.z+dz*2.6*k),look:dcamHead(a,1.56),fov:43};}
  const ux0=b.pos.x-a.pos.x,uz0=b.pos.z-a.pos.z,l=Math.hypot(ux0,uz0)||1,ux=ux0/l,uz=uz0/l,nx=-uz*side,nz=ux*side;// n = lado da câmera
  if(kind==='wide'){// plano de conjunto: perpendicular ao eixo, os dois inteiros no quadro
    const mx=(a.pos.x+b.pos.x)/2,mz=(a.pos.z+b.pos.z)/2,y=(a.pos.y||0);
    // Recuperação semântica do 8417fa2: conserva a escala do plano durante a aproximação do abraço dirigido.
    const h=fc.holdWide,spread=h?Math.max(l,Math.hypot(h.bx-h.ax,h.bz-h.az)):l;
    const D=(spread*0.9+3.4)*k;
    return{pos:new THREE.Vector3(mx+nx*D,y+1.75,mz+nz*D),look:new THREE.Vector3(mx,y+1.15,mz),fov:46};}
  const S=kind==='react'?fc.le:fc.se,F=S===a?b:a;// S = quem está no quadro, F = quem está de costas/fora
  const sx=F.pos.x-S.pos.x,sz=F.pos.z-S.pos.z,sl=Math.hypot(sx,sz)||1,dx=sx/sl,dz=sz/sl;// direção S→F
  if(kind==='ots'||kind==='ots2'){// por cima do ombro de F, no lado da câmera; S no terço oposto (ots2: câmera mais atrás e mais para o lado, a cabeça de F não cobre o rosto de S)
    const back=(kind==='ots2'?2.3:1.9)*k,sh=kind==='ots2'?2.1:1.3;
    return{pos:new THREE.Vector3(F.pos.x+dx*back+nx*sh,(F.pos.y||0)+1.98,F.pos.z+dz*back+nz*sh),look:new THREE.Vector3(S.pos.x-nx*0.25,(S.pos.y||0)+1.63,S.pos.z-nz*0.25),fov:44};}
  // close / react: meio primeiro plano de 3/4, girado ~40° para fora do eixo no lado da câmera, lente fechada
  const ang=kind==='close2'?1.08:kind==='close3'?0.48:0.72,c=Math.cos(ang),s=Math.sin(ang),px=dx*c+nx*s,pz=dz*c+nz*s,D=2.8*k;
  return{pos:new THREE.Vector3(S.pos.x+px*D,(S.pos.y||0)+1.72,S.pos.z+pz*D),look:new THREE.Vector3(S.pos.x,(S.pos.y||0)+1.58,S.pos.z),fov:43};}
function dcamFits(sh){// visão livre do alvo até a câmera e um respiro de 0,45 m atrás dela (lente não encosta em parede/poste)
  const ext=DCAM.w.copy(sh.pos).sub(sh.look);ext.setLength(ext.length()+0.45).add(sh.look);return dcamClear(sh.look,ext.clone())===Infinity;}
function dcamSolve(kind,fc,a,b){// escolhe lado e distância uma vez por plano (no corte)
  dcamGather(a,b);
  for(const side of [DCAM.side,-DCAM.side])for(const k of [1,0.85,0.7]){const sh=dcamShot(kind,fc,a,b,side,k);if(dcamFits(sh))return{kind,side,k,pull:0};}
  for(const alt of kind==='wide'?['ots','close']:['wide'])for(const side of [DCAM.side,-DCAM.side]){const sh=dcamShot(alt,fc,a,b,side,1);if(dcamFits(sh))return{kind:alt,side,k:1,pull:0};}
  const sh=dcamShot(kind,fc,a,b,DCAM.side,1),free=dcamClear(sh.look,sh.pos);// quarto apertado: encosta antes do obstáculo
  return{kind,side:DCAM.side,k:1,pull:free===Infinity?0:Math.max(0.7,free-0.3)};}
function dcamBuild(ch,fc,a,b){const sh=dcamShot(ch.kind,fc,a,b,ch.side,ch.k);if(ch.k<1)sh.fov=2*Math.atan(Math.tan(sh.fov*Math.PI/360)/ch.k)*180/Math.PI;// mais perto = lente mais aberta, mesmo enquadramento
  if(ch.pull){sh.pos.sub(sh.look).setLength(ch.pull).add(sh.look);sh.fov=Math.min(62,sh.fov+12);}return sh;}
// ---------- plano a dois em órbita (sem corte seco) ----------
// Os dois personagens ficam sempre no quadro. A câmera fica do lado de quem ouve, mostrando o rosto de quem fala,
// e quando a fala troca de dono ela desliza em arco por fora do eixo (passando pelo plano lateral) até o outro lado.
// Quem fala ganha uma luz quente suave no rosto.
const DLIGHT=new THREE.PointLight(0xffe2b8,0,4.5,2);scene.add(DLIGHT);
function dorbitTarget(fc,a,b,kind){// ângulo (em volta do meio dos dois), raio, altura, viés do olhar e lente
  const mx=(a.pos.x+b.pos.x)/2,mz=(a.pos.z+b.pos.z)/2,ux=b.pos.x-a.pos.x,uz=b.pos.z-a.pos.z,l=Math.hypot(ux,uz)||1,side=DCAM.side;
  const nAng=Math.atan2(ux/l*side,-uz/l*side);// direção perpendicular ao eixo, do lado da câmera
  if(kind==='wide'||!fc.se||fc.se===fc.le)return{mx,mz,ang:nAng,r:l*0.9+3.6,h:1.8,bias:0.5,fov:46,l};
  const S=fc.se,F=S===a?b:a,toF=Math.atan2(F.pos.z-mz,F.pos.x-mx);// a câmera vai para o lado de quem ouve...
  const off=kind==='close'||kind==='react'?0.62:0.78;// ...girada para fora do eixo (no lado escolhido)
  let d=wrapAng(nAng-toF);const ang=toF+Math.sign(d||1)*off;
  return{mx,mz,ang,r:l*0.5+(kind==='close'||kind==='react'?2.3:2.9),h:1.72,bias:kind==='react'?0.38:0.66,fov:kind==='close'||kind==='react'?40:44,l,S,F};}
function dcamSeen(h,p){// cabeça, os dois lados do rosto e o peito livres (poste fino não pode esconder metade do personagem)
  const vx=p.x-h.x,vz=p.z-h.z,l=Math.hypot(vx,vz)||1,sx=-vz/l*0.32,sz=vx/l*0.32;
  for(const [ox,oy,oz] of[[0,0,0],[sx,0,sz],[-sx,0,-sz],[0,-0.55,0]]){if(dcamClear(new THREE.Vector3(h.x+ox,h.y+oy,h.z+oz),p)!==Infinity)return false;}return true;}
function dorbitAdjust(o,fc,a,b,y0){// escolhe, no começo da fala, um ângulo onde poste/coluna não tape quem fala (e, se der, quem ouve)
  const S=fc.se&&fc.se!==fc.le?fc.se:a,F=S===a?b:a,hs=new THREE.Vector3(S.pos.x,(S.pos.y||0)+1.55,S.pos.z),hf=new THREE.Vector3(F.pos.x,(F.pos.y||0)+1.55,F.pos.z);let fallback=null;
  for(const dOff of[0,0.28,-0.28,0.55,-0.55,0.85,-0.85,Math.PI,Math.PI+0.3,Math.PI-0.3,Math.PI+0.6,Math.PI-0.6])for(const rs of[1,0.82,1.2]){const p=dorbitPos(o,o.ang+dOff,o.r*rs,o.h,y0);
    if(!dcamSeen(hs,p))continue;const c={dOff,rs};if(dcamSeen(hf,p))return c;if(!fallback)fallback=c;}
  return fallback||{dOff:0,rs:1};}
function dorbitPos(o,ang,r,h,y0){return new THREE.Vector3(o.mx+Math.cos(ang)*r,y0+h,o.mz+Math.sin(ang)*r);}
// Enquadramento com visibilidade individual e eixo estável. Não altera posições dos atores.
function cineActorBlocked(target,from,to,actors){
  const d=to.clone().sub(from),len=d.length();if(len<0.02)return false;d.divideScalar(len);
  for(const e of actors){if(e===target||!e||!e.group||!e.group.visible)continue;
    const p=e.pos,t=clamp((p.x-from.x)*d.x+(p.y+1.15-from.y)*d.y+(p.z-from.z)*d.z,0,len);
    if(t<0.12||t>len-0.12)continue;
    const q=from.clone().addScaledVector(d,t);
    if(q.y>p.y+0.15&&q.y<p.y+2.05&&Math.hypot(q.x-p.x,q.z-p.z)<0.38)return true;
  }return false;
}
function cineVisible(e,pos,actors){
  const h=dcamHead(e,1.76);
  // testa testa, queixo, laterais e peito: uma verga, balcão ou marco de porta não pode cobrir o rosto.
  const vx=pos.x-h.x,vz=pos.z-h.z,l=Math.hypot(vx,vz)||1,sx=-vz/l*0.23,sz=vx/l*0.23;
  for(const [ox,oy,oz] of [[0,0,0],[sx,0,sz],[-sx,0,-sz],[0,.23,0],[0,-.23,0],[0,-.60,0]]){
    const p=new THREE.Vector3(h.x+ox,h.y+oy,h.z+oz);
    if(dcamClear(p,pos)!==Infinity||cineActorBlocked(e,p,pos,actors))return false;
  }return true;
}
function cineFramed(e,sh,full){
  const c=new THREE.PerspectiveCamera(sh.fov,Math.max(0.3,camera.aspect),0.05,1000);
  c.position.copy(sh.pos);c.lookAt(sh.look);c.updateMatrixWorld(true);
  for(const y of full?[0.05,1.05,2.08]:[1.05,2.08]){
    const p=dcamHead(e,y).project(c);
    if(!Number.isFinite(p.x)||Math.abs(p.x)>0.88||Math.abs(p.y)>0.72||p.z< -1||p.z>1)return false;
  }return true;
}
// Um enquadramento é descrito por {type,side,k,up}; cineShotFor monta o plano atual a partir dele (acompanha os atores se mexerem).
function cineShotFor(c,fc,a,b){
  let sh;
  if(c.type==='face'){
    const e=c.react?(fc.le||a):(fc.se||a),ry=e.group.rotation.y+c.angle;
    const d=c.k*2.45;
    sh={pos:new THREE.Vector3(e.pos.x-Math.sin(ry)*d,(e.pos.y||0)+1.73,e.pos.z-Math.cos(ry)*d),look:dcamHead(e,1.55),fov:Math.min(65,44/c.k)};
  }else sh=dcamShot(c.type,fc,a,b,c.side,c.k);
  if(b&&c.type==='wide')sh.look.y=(a.pos.y+b.pos.y)/2+1.05;
  if(c.k<1)sh.fov=Math.min(55,sh.fov+5);
  if(c.up)sh.pos.y+=0.65;
  return sh;
}
// ---------- qualidade do enquadramento: cabeça coberta, primeiro plano enorme e rosto de costas ----------
// (pedido do diretor: personagem "colado" e nuca do Lucas tapando quem fala). Tudo em projeção na tela, sem raios.
const CINE_CAM=new THREE.PerspectiveCamera(50,1.6,0.05,1000),CINE_V=new THREE.Vector3();
function cineProj(sh){CINE_CAM.fov=sh.fov;CINE_CAM.aspect=Math.max(0.3,camera.aspect);CINE_CAM.updateProjectionMatrix();CINE_CAM.position.copy(sh.pos);CINE_CAM.lookAt(sh.look);CINE_CAM.updateMatrixWorld(true);return CINE_CAM;}
function cineRect(c,e,hw,y0,y1){let x0=9,x1=-9,ya=9,yb=-9;const by=e.pos.y||0;
  for(const sx of[-hw,hw])for(const sz of[-hw,hw])for(const yy of[y0,y1]){CINE_V.set(e.pos.x+sx,by+yy,e.pos.z+sz).project(c);x0=Math.min(x0,CINE_V.x);x1=Math.max(x1,CINE_V.x);ya=Math.min(ya,CINE_V.y);yb=Math.max(yb,CINE_V.y);}
  return{x0:x0*c.aspect,x1:x1*c.aspect,y0:ya,y1:yb};}
function cineQuality(S,sh,actors){// {occ: fração da cabeça de S coberta por quem está mais perto, fore: maior área de primeiro plano, face: S de frente para a câmera (-1..1)}
  const c=cineProj(sh),Rs=cineRect(c,S,0.26,1.50,2.04),aS=Math.max(1e-6,(Rs.x1-Rs.x0)*(Rs.y1-Rs.y0)),dS=sh.pos.distanceTo(CINE_V.set(S.pos.x,(S.pos.y||0)+1.55,S.pos.z));
  let occ=0,fore=0,near=9;
  for(const O of actors){if(O===S||!O||!O.group||!O.group.visible)continue;near=Math.min(near,Math.hypot(sh.pos.x-O.pos.x,sh.pos.z-O.pos.z));const dO=sh.pos.distanceTo(CINE_V.set(O.pos.x,(O.pos.y||0)+1.5,O.pos.z));if(dO>=dS-0.2)continue;
    const Ro=cineRect(c,O,0.3,0.7,2.08),w=Math.max(0,Math.min(Rs.x1,Ro.x1)-Math.max(Rs.x0,Ro.x0)),h=Math.max(0,Math.min(Rs.y1,Ro.y1)-Math.max(Rs.y0,Ro.y0));
    occ=Math.max(occ,w*h/aS);fore=Math.max(fore,(Ro.x1-Ro.x0)*(Ro.y1-Ro.y0)/(4*c.aspect));}
  const ry=S.group.rotation.y,vx=sh.pos.x-S.pos.x,vz=sh.pos.z-S.pos.z,vl=Math.hypot(vx,vz)||1;// para onde o corpo está virado de verdade (sentado, o giro é limitado)
  return{occ,fore,near,face:(-Math.sin(ry)*vx-Math.cos(ry)*vz)/vl};}
function cineCandidates(fc,a,b,kind,actors){
  const S=kind==='react'?(fc.le||a):(fc.se||a);
  const focus=b?(kind==='wide'?[a,b]:[S,b===S?a:b]):[a];
  const base=t=>t.replace(/[23]$/,'');
  const extra=kind==='ots'?['ots2','close','close3','close2']:kind==='close'||kind==='react'?['close3','close2']:[];
  const types=[...new Set([kind,...extra,'wide','close'])].filter(t=>b||t!=='wide');
  let best=null;const ruins=[];
  // Ordem de preferência: lado atual, depois o outro; distância 1 primeiro; o tipo pedido primeiro; sem elevação antes de elevado.
  for(const side of [DCAM.side,-DCAM.side])for(const k of [1,1.2,0.85,1.45])for(const type of types)for(const up of [false,true]){
    const c={type,side,k,up},sh=cineShotFor(c,fc,a,b);
    if(sh.pos.distanceTo(sh.look)<1.15)continue;
    const q=cineQuality(focus[0],sh,actors);
    if(q.occ>0.14||q.near<0.9||q.fore>0.45||(kind!=='wide'&&q.face<0.28)){ruins.push({c,sh,q});continue;}// cabeça de quem fala coberta ou rosto de costas: só se não houver nada melhor
    if(!dcamFits(sh))continue;
    const seen=focus.filter(e=>cineVisible(e,sh.pos,actors)&&cineFramed(e,sh,type==='wide'));
    if(!seen.includes(focus[0]))continue;
    const score=seen.length*20+(side===DCAM.side?5:0)+(base(type)===kind?3:0)-Math.abs(sh.fov-42)*0.025-q.occ*40-Math.max(0,q.fore-0.24)*60+q.face*3;
    if(!best||score>best.score)best={...c,sh,score,face:q.face};
    if(seen.length===focus.length&&side===DCAM.side&&base(type)===kind&&!up&&k===1&&q.occ<0.04&&q.fore<0.2)break;
  }
  if((!best||best.face<0.6)&&kind!=='wide'){
    // Em cômodos apertados o eixo OTS pode passar por uma cadeira/parede. Corte para o rosto no espaço livre.
    let front=null;
    for(const side of [DCAM.side,-DCAM.side])for(const k of [1,.85,.7,.55])for(const angle of [.35,-.35,.65,-.65,0]){
      const c={type:'face',side,k,angle,react:kind==='react'},sh=cineShotFor(c,fc,a,b),q=cineQuality(focus[0],sh,actors);
      if(q.occ>.08||q.near<.8||q.face<.60||!dcamFits(sh)||!cineVisible(focus[0],sh.pos,actors)||!cineFramed(focus[0],sh,false))continue;
      const visibleOther=focus.length===2&&cineVisible(focus[1],sh.pos,actors)&&cineFramed(focus[1],sh,false);
      if(b){const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z;const cross=dx*(sh.pos.z-a.pos.z)-dz*(sh.pos.x-a.pos.x);if(Math.abs(cross)>0.1&&Math.sign(cross)!==side)continue;}
      const score=(visibleOther?20:0)+(side===DCAM.side?5:0)+q.face*4+k*4-Math.abs(Math.abs(angle)-.48)*2;
      if(!front||score>front.score)front={...c,sh,score,face:q.face};
    }
    if(front)best=front;
  }
  if(!best){// nenhum plano limpo: o menos pior (menos cobertura primeiro), ainda respeitando parede e visão
    ruins.sort((x,y)=>(x.q.occ+Math.max(0,x.q.fore-0.3)+(x.q.near<0.9?1:0)-x.q.face*0.1)-(y.q.occ+Math.max(0,y.q.fore-0.3)+(y.q.near<0.9?1:0)-y.q.face*0.1));
    for(const r of ruins){if(r.q.face<0.28&&kind!=='wide'||!dcamFits(r.sh))continue;if(!cineVisible(focus[0],r.sh.pos,actors)||!cineFramed(focus[0],r.sh,r.c.type==='wide'))continue;best={...r.c,sh:r.sh,score:0};break;}
  }
  return best;
}
function dialogCamera(dt){
  const {fc,a,b}=dcamPair(),kind=fc.shot||'ots',actors=[...new Set([a,...dlgEnts()])].filter(e=>e&&e.group&&e.group.visible);
  if(DCAM.dlg!==dlg){DCAM.dlg=dlg;DCAM.cutKey='';DCAM.key='';DCAM.safe=null;DCAM.desc=null;DCAM.side=1;DCAM.refresh=0;DCAM.gatherAge=0;}
  DCAM.refresh=(DCAM.refresh||0)+dt;DCAM.gatherAge=(DCAM.gatherAge||0)+dt;
  const key=dlg.i+'|'+kind;
  const solve=cut=>{// busca completa (cara): só no corte de plano ou quando o enquadramento atual deixou de servir
    scene.updateMatrixWorld(true);dcamGather(a,b);DCAM.gatherAge=0;
    if(!DCAM.key&&b)DCAM.side=dcamPickSide(a,b);
    const best=cineCandidates(fc,a,b,kind,actors);
    if(best){DCAM.desc=best;DCAM.safe=best.sh;DCAM.side=best.side;DCAM.safeKey=key;}
    DCAM.key=key;DCAM.refresh=0;if(!cut)DCAM.cutKey='';};// re-solve por bloqueio: corte seco, nunca desliza através de obstáculo
  if(key!==DCAM.key)solve(true);
  else if(DCAM.refresh>=0.3){// validação barata do plano atual (alguns raios); a lista de obstáculos só é refeita de tempos em tempos
    DCAM.refresh=0;
    if(DCAM.desc){const tgt=cineShotFor(DCAM.desc,fc,a,b),S=kind==='react'?(fc.le||a):(fc.se||a),f0=b?(kind==='wide'?a:S):a;
      if(DCAM.gatherAge>1.2){scene.updateMatrixWorld(true);dcamGather(a,b);DCAM.gatherAge=0;}
      if(!dcamFits(tgt)||!cineVisible(f0,tgt.pos,actors)||!cineFramed(f0,tgt,DCAM.desc.type==='wide'))solve(false);}
    else solve(false);}
  // enquadramento atual: o mesmo plano escolhido, recalculado com as posições de agora e suavizado (a câmera acompanha quem anda, sem pular)
  if(DCAM.desc&&DCAM.safeKey===key){
    const tgt=cineShotFor(DCAM.desc,fc,a,b);
    if(DCAM.cutKey!==key){DCAM.cutKey=key;DCAM.safe=tgt;}// corte seco: vai direto
    else{const k=1-Math.exp(-dt*9),cur=DCAM.safe;cur.pos.lerp(tgt.pos,k);cur.look.lerp(tgt.look,k);cur.fov+=(tgt.fov-cur.fov)*k;}
  }
  // Corte seco entre planos: evita atravessar atores/paredes durante uma órbita.
  let sh=DCAM.safe;
  if(!sh||DCAM.safeKey!==key){
    const raw=dcamShot('close',fc,a,b,DCAM.side,1);
    const free=dcamClear(raw.look,raw.pos);
    if(free!==Infinity&&free>0.85)raw.pos.sub(raw.look).setLength(free-0.25).add(raw.look);
    sh=raw;
  }
  camera.position.copy(sh.pos);lookCur.copy(sh.look);olharCidade(lookCur);
  if(Math.abs(camera.fov-sh.fov)>0.05){camera.fov=sh.fov;camera.updateProjectionMatrix();}
  const spk=dlg.pages[dlg.i].who==='narrador'?null:fc.se;
  if(spk){const d=sh.pos.clone().sub(spk.pos);d.y=0;d.normalize();DLIGHT.position.set(spk.pos.x+d.x*0.9,spk.pos.y+1.9,spk.pos.z+d.z*0.9);DLIGHT.intensity=indoor?0.9:0.7;}else DLIGHT.intensity=0;
  cineOn=true;camInit=false;
}
addEventListener('DOMContentLoaded',()=>{
  const base=updateCamera;
  updateCamera=function(dt){
    if(uiMode==='dialog'&&dlg&&!player.car&&typeof dlgFocus==='function'){dialogCamera(dt);return;}
    if(DCAM.dlg){DCAM.dlg=null;DCAM.key='';}if(DLIGHT.intensity>0)DLIGHT.intensity=Math.max(0,DLIGHT.intensity-dt*3);
    return base.apply(this,arguments);};
});
