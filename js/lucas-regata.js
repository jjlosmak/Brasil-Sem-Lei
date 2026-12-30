'use strict';
// ===================== LUCAS DE REGATA (experimento): malha única com esqueleto de 19 ossos =====================
// O corpo antigo continua fazendo as contas do jogo (pose, mão, arma, tiro) e só deixa de aparecer.
// Andando ou correndo, valem os movimentos feitos no Blender; nas outras poses, os ossos copiam as juntas antigas.
// Fonte: arte/amostra-regata. Só o Lucas a pé; nos veículos e nas lojas segue o modelo de antes.
const REGATA={ligado:false,pronto:false,p:null,raiz:null,body:null,trocadas:[],fase:0,v:0,T:0,o:{},chamado:-9,wAndar:0,wBraco:0,wIK:[0,0]};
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
  malha.bind(new THREE.Skeleton(R.ossos));malha.frustumCulled=false;malha.castShadow=malha.receiveShadow=true;raiz.userData.rigHand=true;
  // G = giro de cada osso em relação à pose parada, no espaço do personagem; P = posição de cada junta
  R.G=R.ossos.map(_rq);R.A=R.ossos.map(_rq);R.P=R.ossos.map(_rv);R.quadros=M.quadros;
  R.clipes=M.clipes.map((c,i)=>({...c,q:le('q'+i,Int16Array),b:le('b'+i,Int16Array)}));R.raiz=raiz;R.malha=malha;
}

// ---------- vestir e despir ----------
function esconderCorpoAntigo(p){
  const R=REGATA;if(R.body===p.body)return;
  mostrarCorpoAntigo();R.body=p.body;p.body.traverse(m=>{if(m.isMesh&&m.userData.corpo&&m.material!==bonecoInvisivel){R.trocadas.push([m,m.material]);m.material=bonecoInvisivel;}});
}
function mostrarCorpoAntigo(){const R=REGATA;for(const [m,mat] of R.trocadas)m.material=mat;R.trocadas=[];R.body=null;}
function relogioNoLugar(){const m=typeof WATCH!=='undefined'&&WATCH.mesh;if(!m)return;m.position.set(0,-.23,0);m.quaternion.identity();m.scale.set(1,1,1);}

// ---------- pose ----------
const _ra=_rq(),_rb=_rq(),_rc=_rq(),_rd=_rq(),_r1=_rv(),_r2=_rv(),_r3=_rv(),_r4=_rv(),_rp=_rv(),_rm=new THREE.Matrix4(),_rn=new THREE.Matrix4(),_rs=_rv(),RETO=new THREE.Vector3(0,-1,0);
const giroDoClipe=(c,f,i,out)=>out.fromArray(c.q,(f*REGATA.ossos.length+i)*4).normalize();
// lê um osso num ponto qualquer do ciclo, entre dois quadros e entre os dois movimentos de velocidade mais próxima
function lerClipe(c,fase,i,out){const N=REGATA.quadros,x=fase*N,f=Math.floor(x)%N;giroDoClipe(c,f,i,out);return out.slerp(giroDoClipe(c,(f+1)%N,i,_rd),x-Math.floor(x));}
function lerBacia(c,fase,out){const N=REGATA.quadros,x=fase*N,f=Math.floor(x)%N,g=(f+1)%N,t=x-Math.floor(x);return out.set(...[0,1,2].map(k=>lerp(c.b[f*3+k],c.b[g*3+k],t)/1e4));}
function par(grupo,v){const L=REGATA.clipes.filter(c=>c.grupo===grupo);let i=0;while(i<L.length-2&&v>L[i+1].vel)i++;const a=L[i],b=L[i+1];return [a,b,ss2(clamp((v-a.vel)/(b.vel-a.vel),0,1))];}
function segurando(junta){return junta.children.some(c=>c.visible&&!c.userData.rigHand&&!c.userData.corpo);}
function copiarJuntas(p){
  const {A,nome:n}=REGATA,corpo=p.body.quaternion,tronco=_ra.copy(corpo).multiply(p.upper.quaternion),cab=_rb.copy(tronco).multiply(p.neck.quaternion);
  A[n.bacia].copy(corpo);A[n.coluna].copy(corpo).slerp(tronco,.5);A[n.peito].copy(tronco);A[n.pescoco].copy(tronco).slerp(cab,.5);A[n.cabeca].copy(cab);
  for(const [l,s] of [['L','_e'],['R','_d']]){
    A[n['braco'+s]].copy(tronco).multiply(p['arm'+l].quaternion);A[n['antebraco'+s]].copy(A[n['braco'+s]]).multiply(p['elbow'+l].quaternion);A[n['mao'+s]].copy(A[n['antebraco'+s]]);
    A[n['coxa'+s]].copy(corpo).multiply(p['leg'+l].quaternion);A[n['canela'+s]].copy(A[n['coxa'+s]]).multiply(p['knee'+l].quaternion);
    A[n['pe'+s]].copy(A[n['canela'+s]]).slerp(corpo,.6);A[n['dedos'+s]].copy(A[n['pe'+s]]);}   // o boneco antigo não tem tornozelo: o pé tende a ficar deitado
}
function posicoes(){const {P,G,rep,pai}=REGATA;for(let i=1;i<P.length;i++)P[i].copy(rep[i]).sub(rep[pai[i]]).applyQuaternion(G[pai[i]]).add(P[pai[i]]);}
// leva a mão nova até onde a mão antiga está: arma, celular e ferramentas continuam presos nela
function bracoAteAMao(p,l,s,w){
  const {P,G,rep,nome:n}=REGATA,ib=n['braco'+s],ia=n['antebraco'+s],im=n['mao'+s],mao=l==='R'?p.hand:p.handL,lado=l==='R'?1:-1;
  _rm.multiplyMatrices(_rn,mao.matrixWorld).decompose(_r1,_rc,_rs);
  _r1.add(_r2.set(0,.06,0).applyQuaternion(_rc));   // punho = palma + um palmo curto para trás
  const o=P[ib],L1=rep[ia].distanceTo(rep[ib]),L2=rep[im].distanceTo(rep[ia]);_r1.sub(o);const d=clamp(_r1.length(),.05,(L1+L2)*.998);_r1.normalize();
  const x=(L1*L1-L2*L2+d*d)/(2*d);_r2.set(lado*.6,-1,.12);_r2.addScaledVector(_r1,-_r2.dot(_r1)).normalize();
  _r3.copy(_r1).multiplyScalar(x).addScaledVector(_r2,Math.sqrt(Math.max(0,L1*L1-x*x)));_r4.copy(_r1).multiplyScalar(d).sub(_r3).normalize();_r3.normalize();
  G[ib].slerp(_ra.setFromUnitVectors(_r1.subVectors(rep[ia],rep[ib]).normalize(),_r3),w);G[ia].slerp(_ra.setFromUnitVectors(_r1.subVectors(rep[im],rep[ia]).normalize(),_r4),w);G[im].slerp(_rc,w);
}
function posarRegata(p){
  const R=REGATA,{G,A,P,nome:n}=R,dt=clamp(T-R.T,0,.1);R.T=T;
  const o=T-R.chamado<.2?R.o:{},livre=p.down<=0&&p.getup<=0&&!o.air&&!(o.crouch>0)&&o.pose!=='sit'&&(!p.car),vel=livre?o.speed||0:0,k=1-Math.exp(-dt*12);
  R.v=lerp(R.v,vel,k);R.wAndar=lerp(R.wAndar,livre?ss2(clamp((R.v-.12)/.5,0,1))*(1-.8*p.land):0,k);R.wBraco=lerp(R.wBraco,(o.pose||'none')==='none'?1:0,k);
  copiarJuntas(p);
  const wa=ss2(p.propAim||0),v=Math.max(R.v,.3),[a,b,t]=par('livre',v),[c,d,u]=par('arma',v),passada=lerp(lerp(a.passada,b.passada,t),lerp(c.passada,d.passada,u),wa);
  // a passada cresce com a velocidade; fora da faixa dos movimentos, muda só o ritmo
  R.fase=((R.fase+(o.back?-1:1)*R.v*dt/passada)%1+1)%1;
  for(let i=0;i<G.length;i++){
    lerClipe(a,R.fase,i,G[i]).slerp(lerClipe(b,R.fase,i,_rc),t);if(wa>.001)G[i].slerp(lerClipe(c,R.fase,i,_rc).slerp(lerClipe(d,R.fase,i,_rb),u),wa);
    const braco=i>=n.braco_d&&i<=n.mao_d||i>=n.braco_e&&i<=n.mao_e;G[i].slerp(A[i],1-R.wAndar*(braco?R.wBraco:1));}
  lerBacia(a,R.fase,P[0]).lerp(lerBacia(b,R.fase,_r1),t);if(wa>.001)P[0].lerp(lerBacia(c,R.fase,_r1).lerp(lerBacia(d,R.fase,_r2),u),wa);
  P[0].lerp(_r1.copy(R.rep[0]).applyQuaternion(p.body.quaternion).add(p.body.position),1-R.wAndar);
  posicoes();
  p.group.updateMatrixWorld(true);_rn.copy(p.group.matrixWorld).invert();
  const w=p.wModels?.[p.weapon],duas=!!(w?.visible&&WEAPONS[p.weapon].clipSize);
  [['R','_d',segurando(p.hand)],['L','_e',duas||segurando(p.handL)]].forEach(([l,s,tem],i)=>{R.wIK[i]=lerp(R.wIK[i],tem?1:0,1-Math.exp(-dt*20));if(R.wIK[i]>.98)R.wIK[i]=1;if(R.wIK[i]>.002)bracoAteAMao(p,l,s,R.wIK[i]);});
  R.ossos.forEach((osso,i)=>{const pai=R.pai[i];osso.quaternion.copy(G[i]);if(pai>=0)osso.quaternion.premultiply(_ra.copy(G[pai]).invert());});R.ossos[0].position.copy(P[0]);
  // relógio: no pulso novo
  const m=typeof WATCH!=='undefined'&&WATCH.mesh;
  if(m?.parent===p.elbowL){posicoes();const ia=n.antebraco_e;_r1.subVectors(R.rep[n.mao_e],R.rep[ia]).normalize();_ra.setFromUnitVectors(RETO,_r1).premultiply(G[ia]);
    _rm.compose(_r2.copy(P[ia]).lerp(P[n.mao_e],.84),_ra,_rs.set(.64,.85,.78));_rm.premultiply(_rn.multiplyMatrices(_rn,p.elbowL.matrixWorld).invert());_rm.decompose(m.position,m.quaternion,m.scale);}
}
// chamado por vestirLucas (boneco.js) a cada animPerson do jogador
function anotarRegata(p,o){if(!REGATA.ligado||!REGATA.pronto||p!==player)return false;REGATA.o=o||{};REGATA.chamado=T;if(p.vestido)despirCorpo(p);return true;}
// a pistola sobe para a altura dos olhos, com os braços quase esticados, como na animação aprovada
function miraRegata(w,a,alvo){if(REGATA.ligado&&REGATA.pronto&&w.pose==='pistol')alvo.lerp(_rp.set(.026,.67,-.40),a);}
registrarEfeito('lucasRegata',{titulo:'Lucas de regata (teste)',ajuda:'O Lucas novo do Blender, com os movimentos de andar, correr e andar com arma. Só a pé.',
  padrao:{medio:false,alto:false},
  aplicar:ligado=>{const R=REGATA;if(ligado&&!R.raiz)montarRegata();R.ligado=ligado;if(!ligado){R.raiz?.parent?.remove(R.raiz);mostrarCorpoAntigo();tirarRosto(player);relogioNoLugar();}},
  quadro:()=>{const R=REGATA,p=player;if(!R.pronto||!p.group.visible)return;
    if(p.vestido)despirCorpo(p);if(R.raiz.parent!==p.group)p.group.add(R.raiz);esconderCorpoAntigo(p);if(p.faceRig)for(const m of p.faceRig.pecas)m.visible=false;
    posarRegata(p);}});
