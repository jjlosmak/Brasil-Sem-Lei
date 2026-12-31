'use strict';
// ===================== LUCAS DE REGATA (experimento): malha única com esqueleto de 19 ossos =====================
// O corpo antigo continua fazendo as contas do jogo (pose, mão, arma, tiro) e só deixa de aparecer.
// Andando ou correndo, valem os movimentos do Tripo, endireitados no Blender, e o nosso andar mirando; nas outras poses, os ossos copiam as juntas antigas.
// Fonte: arte/lucas-novo (movimentos em arte/amostra-regata/andar.py). Só o Lucas a pé; nos veículos e nas lojas segue o modelo de antes.
const REGATA={ligado:false,pronto:false,p:null,raiz:null,body:null,trocadas:[],fase:0,v:0,T:0,o:{},chamado:-9,wAndar:0,wBracos:[0,0],wIK:[0,0]};
const _rq=()=>new THREE.Quaternion(),_rv=()=>new THREE.Vector3();
function montarRegata(){
  const M=MODELO_LUCAS_REGATA,bruto=atob(M.dados),b=new Uint8Array(bruto.length);for(let i=0;i<b.length;i++)b[i]=bruto.charCodeAt(i);
  const le=(n,Tipo)=>new Tipo(b.buffer,M.onde[n][0],M.onde[n][1]),geo=new THREE.BufferGeometry(),por=(n,arr,k,norm)=>geo.setAttribute(n,new THREE.BufferAttribute(arr,k,norm));
  por('position',Float32Array.from(le('pos',Int16Array),v=>v/1e4),3);por('normal',le('nor',Int8Array),3,true);por('uv',le('uv',Uint16Array),2,true);
  por('skinIndex',le('osso',Uint8Array),4);por('skinWeight',le('peso',Uint8Array),4,true);geo.setIndex(new THREE.BufferAttribute(le('idx',Uint16Array),1));
  const tex=new THREE.TextureLoader().load(M.atlas,()=>{REGATA.pronto=true;});tex.anisotropy=4;
  const mat=new THREE.MeshPhongMaterial({map:tex,skinning:true,specular:0x000000,shininess:1}),raiz=new THREE.Group(),malha=new THREE.SkinnedMesh(geo,mat);
  // malha arredondada pega listras da própria sombra no lado escuro: a consulta da sombra parte um pouco para fora da pele
  mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <shadowmap_vertex>',THREE.ShaderChunk.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias','max(directionalLightShadows[ i ].shadowNormalBias,.09)'));};
  const R=REGATA;R.nome={};R.pai=[];R.rep=[];R.ossos=M.ossos.map(([n,pai,pos],i)=>{const o=new THREE.Bone();R.nome[n]=i;R.pai[i]=pai;R.rep[i]=new THREE.Vector3(...pos);
    o.position.copy(R.rep[i]);if(pai>=0)o.position.sub(R.rep[pai]);return o;});
  R.ossos.forEach((o,i)=>(R.pai[i]<0?raiz:R.ossos[R.pai[i]]).add(o));raiz.add(malha);raiz.updateMatrixWorld(true);
  const rosto=montarRostoRegata(M.rosto,mat);raiz.updateMatrixWorld(true);
  malha.bind(new THREE.Skeleton(R.ossos.concat(rosto)));malha.frustumCulled=false;malha.castShadow=malha.receiveShadow=true;raiz.userData.rigHand=true;
  // G = giro de cada osso em relação à pose parada, no espaço do personagem; P = posição de cada junta
  R.G=R.ossos.map(_rq);R.A=R.ossos.map(_rq);R.P=R.ossos.map(_rv);R.quadros=M.quadros;
  R.clipes=M.clipes.map((c,i)=>({...c,q:le('q'+i,Int16Array),b:le('b'+i,Int16Array)}));R.raiz=raiz;R.malha=malha;
}

// ---------- rosto ----------
// Sobrancelha, íris, pupila, pálpebras e cílio são peças da própria malha, cada uma com seu osso. A boca é uma malha à parte, com curva livre.
// Quem manda são as emoções de faces.js (EXPR); aqui só muda o desenho. Medidas em metros da amostra, no plano do rosto.
const BOCA_RN=16,BOCA_RY=1.3735,BOCA_RX=-.004;
function montarRostoRegata(D,mat,R=REGATA){
  const F=new THREE.Group(),cab=R.nome.cabeca,osso={};
  F.position.set(...D.origem).sub(R.rep[cab]);F.rotation.x=Math.atan2(D.alto[2],D.alto[1]);F.scale.set(D.escala,D.escala*Math.hypot(...D.alto),D.escala);R.ossos[cab].add(F);
  const lista=D.ossos.map(([n,x,y])=>{const o=new THREE.Bone();o.position.set(x,y,0);o.userData.base=[x,y];osso[n]=o;F.add(o);return o;});
  // boca: fundo, língua, dentes de cima, dentes de baixo, lábio de cima, lábio de baixo
  const q=BOCA_RN*6,g=new THREE.BufferGeometry(),nor=new Float32Array(q*12),cor=new Float32Array(q*12),idx=[],tons=[[.20,.05,.04],[.55,.24,.20],[.95,.92,.86],[.80,.77,.71],...(D.labio||[[.44,.19,.10],[.60,.28,.16]])],[bx,by,be]=D.boca||[BOCA_RX,BOCA_RY,1],ny=[0,.3,0,0,.55,-.35];
  for(let i=0;i<q;i++){const k=Math.floor(i/BOCA_RN);for(let v=0;v<4;v++){nor.set([0,ny[k],-Math.sqrt(1-ny[k]*ny[k])],i*12+v*3);cor.set(tons[k],i*12+v*3);}idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(q*12),3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(cor,3));g.setIndex(idx);
  const mb=new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1,side:THREE.DoubleSide}),boca=new THREE.Mesh(g,mb);boca.frustumCulled=false;boca.receiveShadow=true;boca.position.set(bx,by,0);boca.scale.setScalar(be);F.add(boca);
  const gota=(x,y)=>{const m=new THREE.Mesh(G(.014,.024,.006),F_LAGRIMA);m.position.set(x,y,-.006);m.visible=false;F.add(m);return m;};
  R.rosto={F,osso,boca,bx,calmo:R===REGATA?[.42,0]:[.36,.36],lagrima:[gota(-.088,1.40),gota(.088,1.40)],suor:gota(.143,1.55)};return lista;
}
function desenharBoca(cE,cD,abre,larg,dentes,Q=REGATA.rosto){
  const B=Q.boca.geometry.attributes.position,p=B.array,N=BOCA_RN,W=.084*(1+larg*.28),ab=Math.max(abre,dentes*.72);
  // uma boca que fala fica mais alta que larga; um sorriso abre mais para baixo
  const ponto=u=>{const c=u<0?cE:cD,m=Math.abs(u),y=c*.036*Math.pow(m,1.7)-(cE+cD)*.5*.010,k=Math.pow(Math.max(0,1-m*m),.45);
    return[u*W,y+.0013+ab*.014*k,y-.0013-ab*.050*k];};
  const quad=(i,x0,x1,b0,t0,b1,t1,z0,z1=z0)=>p.set([x0,b0,z0,x0,t0,z1,x1,t1,z1,x1,b1,z0],i*12);
  let a=ponto(-1);
  for(let i=0;i<N;i++){const b=ponto(-1+2*(i+1)/N),[x0,t0,b0]=a,[x1,t1,b1]=b,h0=t0-b0,h1=t1-b1,abB=ab*.064;
    quad(i,x0,x1,b0,t0,b1,t1,-.0010);
    const lin=clamp((abre-.35)*.7,0,.3);quad(N+i,x0,x1,b0,b0+h0*lin,b1,b1+h1*lin,-.0014);
    const d=Math.min(1,dentes*1.6)*.021;                       // altura dos dentes: some quando a boca fecha
    const f0=dentes>.05?Math.min(h0*.94,d):0,f1=dentes>.05?Math.min(h1*.94,d):0;quad(N*2+i,x0,x1,t0-f0,t0,t1-f1,t1,-.0022);
    const e=dentes>.7?(dentes-.7)*.05:0;quad(N*3+i,x0,x1,b0,b0+Math.min(h0*.3,e),b1,b1+Math.min(h1*.3,e),-.0020);
    const u=Math.abs((x0+x1)/2/W),g=.0052*(1-.55*u*u),j=.0082*(1-.7*u*u);
    quad(N*4+i,x0,x1,t0-.0006,t0+g,t1-.0006,t1+g,-.0036,-.0008);quad(N*5+i,x0,x1,b0-j,b0+.0006,b1-j,b1+.0006,-.0008,-.0040);a=b;}
  B.needsUpdate=true;
}
// Fora das falas, a cara acompanha o que ele está fazendo.
function animoDoLucas(p){
  const w=WEAPONS[p.weapon],o=REGATA.o;
  if(p.down>0||T-p.lastHit<.9)return'pain';
  if(o.air&&p.vel&&p.vel.y<-6)return'scared';
  if(p.act>0||p.recoil>.25)return'grit';
  if((p.propAim||0)>.5&&!w?.spray)return'determined';
  if(p.hp<30)return'tired';
  if(typeof wanted!=='undefined'&&wanted>=2)return'anxious';
  if((o.speed||0)>6)return'determined';
  return null;
}
function posarRostoRegata(p,Q=REGATA.rosto){
  const f=p.faceRig;if(!f||!Q)return;
  const [sobE,sobD,ang,palp,baixo,olho,cantoE,cantoD,boca,larg,dentes,,,olhaX,olhaY,treme,lagrima]=f.cur,pisca=f.pisca||0,sil=f.silaba||0;
  for(const [s,l,sb] of [['_e',-1,sobE],['_d',1,sobD]]){
    const b=n=>Q.osso[n+s],poe=(o,x,y)=>o.position.set(o.userData.base[0]+x,o.userData.base[1]+y,0);
    const sob=sb+(f.marca||0),so=b('sobr');poe(so,-l*Math.max(0,-ang)*.004,sob*(sob>0?.019:.010)+Math.max(0,olho)*.010+Math.max(0,ang)*.005);so.rotation.z=-l*(ang>0?ang*.42:ang*.16);
    const gx=clamp(olhaX+f.gx*.6,-1,1)*.0125,gy=clamp(olhaY+f.gy*.5,-1,1)*.0055;poe(b('iris'),gx,0);b('iris').scale.setScalar(1-Math.max(0,olho)*.42);poe(b('pupila'),gx,gy);b('pupila').scale.setScalar(1-Math.max(0,olho)*.42);
    // pálpebra: a parada cobre o alto do olho; arregalar recolhe, piscar fecha
    const fecha=clamp(Math.max(.10+palp*.72-Math.max(0,olho)*.1,pisca),.02,1),giro=-l*ang*.20*(1-pisca)*(1-fecha*.5),pa=b('palp'),ci=b('cilio');
    pa.scale.y=fecha;pa.rotation.z=giro;ci.position.set(ci.userData.base[0],pa.userData.base[1]-.074*fecha,0);ci.rotation.z=giro;
    b('baixo').scale.y=Math.max(.05,.12-Math.max(0,olho)*.12+clamp(baixo,0,1)*.62*(1-pisca*.4));}
  // descansado, ele guarda o meio sorriso de lado
  const meio=Math.max(0,1-Math.abs(cantoE)*1.6)*Math.max(0,1-Math.max(0,-ang)*1.5)*(p.emo==='calm'||!p.emo&&!p.animo?1:0);
  desenharBoca(cantoE+meio*Q.calmo[0],cantoD+meio*Q.calmo[1],clamp(boca+sil*.6,0,1.1),larg-sil*.3,Math.max(dentes,sil*.3),Q);
  Q.boca.position.x=Q.bx+treme*Math.sin(T*43)*.0012;
  Q.lagrima.forEach((m,i)=>{const v=(T*.42+i*.47)%1;m.visible=lagrima>.7||lagrima>.25&&i===0;m.position.y=lagrima>.7?1.418-v*.075:1.418;});
  Q.suor.visible=f.suor.visible;if(Q.suor.visible)Q.suor.position.y=1.56-((T*.3)%1)*.05;
}

// ---------- vestir e despir ----------
function esconderCorpoAntigo(p){
  const R=REGATA;if(R.body===p.body)return;
  mostrarCorpoAntigo();R.body=p.body;p.body.traverse(m=>{if(m.isMesh&&m.userData.corpo&&m.material!==bonecoInvisivel){R.trocadas.push([m,m.material]);m.material=bonecoInvisivel;}});
}
function mostrarCorpoAntigo(){const R=REGATA;for(const [m,mat] of R.trocadas)m.material=mat;R.trocadas=[];R.body=null;}
// ---------- relógio ----------
// O relógio de watch.js foi feito para o braço quadrado de antes: caixa na quina e duas telas. Aqui ele vira um só, nas costas do pulso,
// com a pulseira no contorno medido do braço novo. A tela (hora e temperatura) continua sendo a de watch.js.
const PULSO={x:.0055,z:.029,a:.074,b:.104,canto:.030};   // centro e meia-largura do antebraço perto da mão, em metros
function contornoDoPulso(folga){const {a,b,canto:c}=PULSO,r=c+folga,L=[];
  for(const [sx,sz,g] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let k=0;k<=5;k++){const t=(g+k/5)*Math.PI/2;L.push([sx*(a-c)+Math.cos(t)*r,sz*(b-c)+Math.sin(t)*r]);}return L;}
function retanguloRedondo(w,h,r){const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(r-x,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,r-y);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(r-x,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,r-y);s.quadraticCurveTo(-x,-y,r-x,-y);return s;}
function montarRelogio(){
  const g=new THREE.Group(),aneis=[[-.006,.029],[.006,.028],[.009,.023],[.009,-.023],[.006,-.028],[-.006,-.029]],pos=[],idx=[],n=24;
  for(const [f,y] of aneis)for(const [x,z] of contornoDoPulso(f))pos.push(x,y,z);
  for(let i=0;i<aneis.length-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;idx.push(a,b,a+n,b,b+n,a+n);}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));pg.setIndex(idx);pg.computeVertexNormals();
  const preto=new THREE.MeshPhongMaterial({color:0x1b1d22,specular:0x222222,shininess:12}),aro=new THREE.MeshPhongMaterial({color:0x3b4048,specular:0x666a70,shininess:40});
  g.add(new THREE.Mesh(pg,preto));
  // caixa: o desenho nasce de frente (+z) e gira para as costas do pulso, com a hora lida ao longo do braço
  const c=new THREE.Group(),caixa=new THREE.Mesh(new THREE.ExtrudeGeometry(retanguloRedondo(.094,.088,.018),{depth:.018,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:5}),aro);c.add(caixa);
  const vidro=new THREE.Mesh(new THREE.ShapeGeometry(retanguloRedondo(.086,.080,.014),5),new THREE.MeshBasicMaterial({color:0x05080c}));vidro.position.z=.0225;c.add(vidro);
  const tela=new THREE.Mesh(new THREE.PlaneGeometry(.074,.065),new THREE.MeshBasicMaterial({map:WATCH.tex}));tela.position.z=.0230;c.add(tela);
  for(const x of [-.022,.022]){const b=new THREE.Mesh(new THREE.BoxGeometry(.014,.008,.008),aro);b.position.set(x,-.050,.010);c.add(b);}
  c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0)));c.position.x=-PULSO.a-.003;g.add(c);
  g.position.set(PULSO.x,0,PULSO.z);g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true;});return g;
}
function trocarRelogio(novo){const m=WATCH.mesh,R=REGATA;if(novo&&!R.relogio)R.relogio=montarRelogio();if(novo&&R.relogio.parent!==m)m.add(R.relogio);for(const c of m.children)c.visible=(c===R.relogio)===novo;}
function relogioNoLugar(){const m=typeof WATCH!=='undefined'&&WATCH.mesh;if(!m)return;trocarRelogio(false);m.position.set(0,-.23,0);m.quaternion.identity();m.scale.set(1,1,1);}
// olhando a hora (tecla G): antebraço na frente do peito e as costas do pulso viradas para o rosto
const _hx=_rv(),_hy=_rv(),_hz=_rv();
function olharAHora(p,dt){
  const R=REGATA,{G,rep,nome:n}=R,ib=n.braco_e,ia=n.antebraco_e,im=n.mao_e;R.wHora=lerp(R.wHora||0,p.watchPose&&!p.car?1:0,1-Math.exp(-dt*9));if(R.wHora<.004)return;
  _hy.subVectors(rep[ia],rep[ib]).normalize();_rc.setFromUnitVectors(_hy,_hx.set(-.16,-.80,-.58).normalize()).premultiply(G[n.peito]);G[ib].slerp(_rc,R.wHora);
  // eixos do pulso: x aponta para a palma, y volta para o cotovelo
  _hy.set(-.90,-.22,.36).normalize();_hx.set(0,-.80,-.60);_hx.addScaledVector(_hy,-_hx.dot(_hy)).normalize();_hz.crossVectors(_hx,_hy);
  _rc.setFromRotationMatrix(_rm.makeBasis(_hx,_hy,_hz)).multiply(_ra.setFromUnitVectors(RETO,_hx.subVectors(rep[im],rep[ia]).normalize()).invert()).premultiply(G[n.peito]);G[ia].slerp(_rc,R.wHora);G[im].slerp(_rc,R.wHora);
  // o rosto desce para o relógio e o outro braço, se estiver livre, descansa
  _rc.setFromAxisAngle(_hx.set(1,0,0),-.42).multiply(_ra.setFromAxisAngle(_hy.set(0,1,0),.10)).premultiply(G[n.peito]);G[n.cabeca].slerp(_rc,R.wHora);G[n.pescoco].slerp(_ra.copy(G[n.peito]).slerp(_rc,.5),R.wHora);
  const solto=R.wHora*(1-R.wIK[0]);if(solto>.01){_rc.setFromAxisAngle(_hx.set(0,0,1),.10).premultiply(G[n.peito]);G[n.braco_d].slerp(_rc,solto);_rc.multiply(_ra.setFromAxisAngle(_hx.set(1,0,0),.18));G[n.antebraco_d].slerp(_rc,solto);G[n.mao_d].slerp(_rc,solto);}
}

// ---------- pose ----------
const _ra=_rq(),_rb=_rq(),_rc=_rq(),_rd=_rq(),_r1=_rv(),_r2=_rv(),_r3=_rv(),_r4=_rv(),_rp=_rv(),_rm=new THREE.Matrix4(),_rn=new THREE.Matrix4(),_rs=_rv(),RETO=new THREE.Vector3(0,-1,0);
const giroDoClipe=(c,f,i,out)=>out.fromArray(c.q,(f*REGATA.ossos.length+i)*4).normalize();
// lê um osso num ponto qualquer do ciclo, entre dois quadros e entre os dois movimentos de velocidade mais próxima
function lerClipe(c,fase,i,out){const N=REGATA.quadros,x=fase*N,f=Math.floor(x)%N;giroDoClipe(c,f,i,out);return out.slerp(giroDoClipe(c,(f+1)%N,i,_rd),x-Math.floor(x));}
function lerBacia(c,fase,out){const N=REGATA.quadros,x=fase*N,f=Math.floor(x)%N,g=(f+1)%N,t=x-Math.floor(x);return out.set(...[0,1,2].map(k=>lerp(c.b[f*3+k],c.b[g*3+k],t)/1e4));}
function par(grupo,v){const L=REGATA.clipes.filter(c=>c.grupo===grupo);let i=0;while(i<L.length-2&&v>L[i+1].vel)i++;const a=L[i],b=L[i+1];return [a,b,ss2(clamp((v-a.vel)/(b.vel-a.vel),0,1))];}
function segurando(junta){return junta.children.some(c=>c.visible&&!c.userData.rigHand&&!c.userData.corpo);}
function copiarJuntas(p,R=REGATA){
  const {A,nome:n}=R,corpo=p.body.quaternion,tronco=_ra.copy(corpo).multiply(p.upper.quaternion),cab=_rb.copy(tronco).multiply(p.neck.quaternion);
  A[n.bacia].copy(corpo);A[n.coluna].copy(corpo).slerp(tronco,.5);A[n.peito].copy(tronco);A[n.pescoco].copy(tronco).slerp(cab,.5);A[n.cabeca].copy(cab);
  for(const [l,s] of [['L','_e'],['R','_d']]){
    A[n['braco'+s]].copy(tronco).multiply(p['arm'+l].quaternion);A[n['antebraco'+s]].copy(A[n['braco'+s]]).multiply(p['elbow'+l].quaternion);A[n['mao'+s]].copy(A[n['antebraco'+s]]);
    A[n['coxa'+s]].copy(corpo).multiply(p['leg'+l].quaternion);A[n['canela'+s]].copy(A[n['coxa'+s]]).multiply(p['knee'+l].quaternion);
    A[n['pe'+s]].copy(A[n['canela'+s]]).slerp(corpo,.6);A[n['dedos'+s]].copy(A[n['pe'+s]]);}   // o boneco antigo não tem tornozelo: o pé tende a ficar deitado
}
function posicoes(){const {P,G,rep,pai}=REGATA;for(let i=1;i<P.length;i++)P[i].copy(rep[i]).sub(rep[pai[i]]).applyQuaternion(G[pai[i]]).add(P[pai[i]]);}
// leva a mão nova até onde a mão antiga está: arma, celular e ferramentas continuam presos nela
function bracoAteAMao(p,l,s,w,cot,pulso){
  const {P,G,rep,nome:n}=REGATA,ib=n['braco'+s],ia=n['antebraco'+s],im=n['mao'+s],mao=l==='R'?p.hand:p.handL,lado=l==='R'?1:-1;
  _rm.multiplyMatrices(_rn,mao.matrixWorld).decompose(_r1,_rc,_rs);
  _r1.add((pulso?_r2.copy(pulso):_r2.set(0,.06,0)).applyQuaternion(_rc));   // punho = palma + um palmo curto para trás
  const o=P[ib],L1=rep[ia].distanceTo(rep[ib]),L2=rep[im].distanceTo(rep[ia]);_r1.sub(o);const d=clamp(_r1.length(),.05,(L1+L2)*.998);_r1.normalize();
  const x=(L1*L1-L2*L2+d*d)/(2*d);if(cot)_r2.fromArray(cot);else _r2.set(lado*.6,-1,.12);_r2.addScaledVector(_r1,-_r2.dot(_r1)).normalize();
  _r3.copy(_r1).multiplyScalar(x).addScaledVector(_r2,Math.sqrt(Math.max(0,L1*L1-x*x)));_r4.copy(_r1).multiplyScalar(d).sub(_r3).normalize();_r3.normalize();
  G[ib].slerp(_ra.setFromUnitVectors(_r1.subVectors(rep[ia],rep[ib]).normalize(),_r3),w);G[ia].slerp(_ra.setFromUnitVectors(_r1.subVectors(rep[im],rep[ia]).normalize(),_r4),w);G[im].slerp(_rc,w);
}
function posarRegata(p){
  const R=REGATA,{G,A,P,nome:n}=R,dt=clamp(T-R.T,0,.1);R.T=T;
  const o=T-R.chamado<.2?R.o:{},livre=p.down<=0&&p.getup<=0&&!o.air&&!(o.crouch>0)&&o.pose!=='sit'&&(!p.car),vel=livre?o.speed||0:0,k=1-Math.exp(-dt*12);
  R.v=lerp(R.v,vel,k);R.wAndar=lerp(R.wAndar,livre?ss2(clamp((R.v-.12)/.5,0,1))*(1-.8*p.land):0,k);[0,1].forEach(i=>R.wBracos[i]=lerp(R.wBracos[i],(o.pose||'none')==='none'?1:PEG.livre[i],k));
  copiarJuntas(p);const peg=prepararPegada(p,dt);if(peg)pernasNaDirecao(p,dt);
  const wa=ss2(p.propAim||0),v=Math.max(R.v,.3),[a,b,t]=par('livre',v),[c,d,u]=par('arma',v);
  const passada=lerp(lerp(a.passada,b.passada,t),lerp(c.passada,d.passada,u),wa);
  // a passada cresce com a velocidade; fora da faixa dos movimentos, muda só o ritmo
  R.fase=((R.fase+(o.back||peg&&PEG.sentido<0?-1:1)*R.v*dt/passada)%1+1)%1;
  for(let i=0;i<G.length;i++){
    lerClipe(a,R.fase,i,G[i]).slerp(lerClipe(b,R.fase,i,_rc),t);if(wa>.001)G[i].slerp(lerClipe(c,R.fase,i,_rc).slerp(lerClipe(d,R.fase,i,_rb),u),wa);
    const braco=i>=n.braco_d&&i<=n.mao_d?R.wBracos[0]:i>=n.braco_e&&i<=n.mao_e?R.wBracos[1]:1;G[i].slerp(A[i],1-R.wAndar*braco);}
  lerBacia(a,R.fase,P[0]).lerp(lerBacia(b,R.fase,_r1),t);if(wa>.001)P[0].lerp(lerBacia(c,R.fase,_r1).lerp(lerBacia(d,R.fase,_r2),u),wa);
  P[0].lerp(_r1.copy(R.rep[0]).applyQuaternion(p.body.quaternion).add(p.body.position),1-R.wAndar);
  if(peg)virarPernas();
  if(peg){G[n.coluna].premultiply(_ra.identity().slerp(PEG.tronco,.5));G[n.peito].premultiply(PEG.tronco);for(const s of ['_d','_e'])G[n['braco'+s]].premultiply(PEG.tronco);
    G[n.pescoco].premultiply(_ra.identity().slerp(PEG.cabeca,.5));G[n.cabeca].premultiply(PEG.cabeca);
    // com as pernas abertas o quadril desce até a sola encostar de novo
    if(baseDaMira()){const y=()=>{posicoes();return Math.min(P[n.pe_d].y-rep_(n.pe_d),P[n.pe_e].y-rep_(n.pe_e));},rep_=i=>R.rep[i].y;P[0].y-=y();}}
  posicoes();
  p.group.updateMatrixWorld(true);_rn.copy(p.group.matrixWorld).invert();if(peg)porArmaNaMao(p);
  const w=p.wModels?.[p.weapon],duas=peg?PEG.duas:!!(w?.visible&&WEAPONS[p.weapon].clipSize);
  [['R','_d',peg&&PEG.livre[0]>0?false:segurando(p.hand)],['L','_e',duas||segurando(p.handL)]].forEach(([l,s,tem],i)=>{R.wIK[i]=lerp(R.wIK[i],tem?1:0,1-Math.exp(-dt*20));if(R.wIK[i]>.98)R.wIK[i]=1;if(peg&&i===0&&PEG.livre[0]>0)R.wIK[0]=1-PEG.livre[0];if(R.wIK[i]>.002)bracoAteAMao(p,l,s,R.wIK[i],peg?PEG.cot[i]:null,peg?PEG.pulso[i]:null);});
  olharAHora(p,dt);
  R.ossos.forEach((osso,i)=>{const pai=R.pai[i];osso.quaternion.copy(G[i]);if(pai>=0)osso.quaternion.premultiply(_ra.copy(G[pai]).invert());});R.ossos[0].position.copy(P[0]);
  // relógio: no pulso novo
  const m=typeof WATCH!=='undefined'&&WATCH.mesh;
  if(m?.parent===p.elbowL){trocarRelogio(true);posicoes();const ia=n.antebraco_e;_r1.subVectors(R.rep[n.mao_e],R.rep[ia]).normalize();_ra.setFromUnitVectors(RETO,_r1).premultiply(G[ia]);
    _rm.compose(_r2.copy(P[ia]).lerp(P[n.mao_e],.80),_ra,_rs.set(1,1,1));_rm.premultiply(_rn.multiplyMatrices(_rn,p.elbowL.matrixWorld).invert());_rm.decompose(m.position,m.quaternion,m.scale);}
}
// chamado por vestirLucas (boneco.js) a cada animPerson do jogador
function anotarRegata(p,o){if(p===player)devolverMaos(p);if(!REGATA.ligado||!REGATA.pronto||p!==player)return false;REGATA.o=o||{};REGATA.chamado=T;if(p.vestido)despirCorpo(p);return true;}
// a pistola sobe para a altura dos olhos, com os braços quase esticados, como na animação aprovada; a pegada de cada arma está em pegada.js
function miraRegata(w,a,alvo){if(!REGATA.ligado||!REGATA.pronto)return;pediuPegada(w);if(w.pose==='pistol')alvo.lerp(_rp.set(.026,.67,-.40),a);}
registrarEfeito('lucasRegata',{titulo:'Lucas de regata (teste)',ajuda:'O Lucas novo do Blender, com movimentos novos, rosto com expressões, armas mais reais e um jeito de segurar para cada arma. Só a pé.',
  padrao:{medio:false,alto:false},
  aplicar:ligado=>{const R=REGATA;if(ligado&&!R.raiz)montarRegata();R.ligado=ligado;ARMAS3D.comLucas=ligado;ligarArmas();if(!ligado){devolverMaos(player);vestirMaos(player,null,null);porAlca(null);R.raiz?.parent?.remove(R.raiz);mostrarCorpoAntigo();tirarRosto(player);relogioNoLugar();player.animo=null;}},
  quadro:()=>{const R=REGATA,p=player;if(!R.pronto||!p.group.visible)return;
    if(p.vestido)despirCorpo(p);if(R.raiz.parent!==p.group)p.group.add(R.raiz);esconderCorpoAntigo(p);posarRostoRegata(p);if(p.faceRig)for(const m of p.faceRig.pecas)m.visible=false;
    posarRegata(p);p.animo=animoDoLucas(p);}});
