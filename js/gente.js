'use strict';
// ===================== GENTE NOVA (experimento): corpos do Tripo para quem não é o Lucas =====================
// Cada corpo tem malha, esqueleto e rosto próprios; os movimentos de andar e correr são os do Lucas, ajustados às medidas de cada um.
// Por cima entra o JEITO: quadril, ombro, braço, passo e o que a pessoa faz parada. É ele que impede todo mundo de andar igual.
// O corpo antigo continua fazendo as contas do jogo (conversa, gesto, abraço) e só deixa de aparecer, como no Lucas novo.
// Para vestir mais alguém: exportar o corpo (arte/gabriela/exportar.py), abrirGente(MODELO) e vestirGente(p,corpo,JEITO).
const GENTE={ligado:false,base:null,vestidos:new Set(),LONGE:45};
const JEITO_BASE={
  passo:1,        // tamanho da passada
  quadril:.03,    // quanto a bacia cai para o lado da perna que está no ar
  giro:.05,       // quanto a bacia acompanha a perna da frente
  desloca:.010,   // quanto o corpo passa por cima do pé de apoio, em metros
  linha:0,        // pés mais perto da linha do meio
  braco:1,cotovelo:0,abre:0,   // balanço que vem do movimento, dobra e distância do corpo
  balanco:0,      // balanço a mais; o antebraço vem um pouco atrasado
  ombros:0,       // quanto o peito gira ao contrário da bacia
  firme:0,        // cabeça parada enquanto o corpo balança
  ponta:0,        // empurrão da ponta do pé no fim do passo
  postura:0,      // peito para a frente (+) ou para trás (-)
  parado:null,    // função que desenha a pose de quem está parado
  andar:null,     // andar próprio (arte/andares/exportar.py) no lugar do andar do Lucas; o jeito acima só entra quando a pessoa acelera
  abrePes:0,ergue:0   // acertos do andar próprio: pés mais separados, em metros, e queixo mais alto
};
const _ge_q=new THREE.Quaternion(),_ge_q2=new THREE.Quaternion(),_ge_v=new THREE.Vector3(),_ge_v2=new THREE.Vector3(),_ge_v3=new THREE.Vector3(),_ge_v4=new THREE.Vector3();
const EIXO_X=new THREE.Vector3(1,0,0),EIXO_Y=new THREE.Vector3(0,1,0),EIXO_Z=new THREE.Vector3(0,0,1);
const girar=(q,eixo,a)=>q.premultiply(_ge_q2.setFromAxisAngle(eixo,a));
function lerDados(M){const bruto=atob(M.dados),b=new Uint8Array(bruto.length);for(let i=0;i<b.length;i++)b[i]=bruto.charCodeAt(i);return(n,Tipo)=>new Tipo(b.buffer,M.onde[n][0],M.onde[n][1]);}
// para onde cada osso de braço e perna aponta na pose parada; os do pé, só no chão
function direcoes(rep,nome){const d={};for(const s of ['_d','_e'])for(const [a,b,c] of [['braco','braco','antebraco'],['antebraco','antebraco','mao'],['mao','antebraco','mao'],['coxa','coxa','canela'],['canela','canela','pe'],['pe','pe','dedos'],['dedos','pe','dedos']]){
  const v=rep[nome[c+s]].clone().sub(rep[nome[b+s]]);if(b==='pe')v.y=0;d[a+s]=v.normalize();}return d;}
function movimentosDeBase(){
  if(GENTE.base)return GENTE.base;
  const M=MODELO_LUCAS_REGATA,le=lerDados(M),nome={},rep=M.ossos.map(([n,,pos],i)=>{nome[n]=i;return new THREE.Vector3(...pos);});
  return GENTE.base={quadros:M.quadros,ossos:rep.length,rep,nome,dir:direcoes(rep,nome),perna:rep[nome.coxa_d].y,
    clipes:M.clipes.map((c,i)=>({...c,q:le('q'+i,Int16Array),b:le('b'+i,Int16Array)})).filter(c=>c.grupo==='livre')};
}
// Um andar próprio vira mais um clipe, com a direção dos ossos parados de quem gravou o movimento.
const ANDARES=new Map();
function abrirAndar(M){
  if(ANDARES.has(M))return ANDARES.get(M);const le=lerDados(M),nome={};M.ossos.forEach((n,i)=>nome[n]=i);
  const c={proprio:true,quadros:M.quadros,vel:M.vel,passada:M.passada,q:le('q',Int16Array),b:le('b',Int16Array),p:le('p',Int16Array),perna:M.perna,bacia:M.bacia,nome,dir:{}};
  for(const k in M.dir)c.dir[k]=new THREE.Vector3(...M.dir[k]);ANDARES.set(M,c);return c;
}
// os clipes que a pessoa usa: os do Lucas ou o andar próprio, seguido das corridas
function clipesDe(R){
  if(R.clipes)return R.clipes;const B=GENTE.base,C=R.corpo;if(!R.jeito.andar)return R.clipes=B.clipes;
  const m=abrirAndar(R.jeito.andar),a={...m,escala:C.perna/m.perna,de:[]};a.vel=m.vel*a.escala;
  const d=direcoes(C.rep,C.nome);for(const k in d)a.de[C.nome[k]]=new THREE.Quaternion().setFromUnitVectors(d[k],m.dir[k]);
  return R.clipes=[a,...B.clipes.filter(c=>c.vel>=2.4)];
}
function abrirGente(M){
  const c={M,pronto:false},B=movimentosDeBase(),le=lerDados(M),geo=c.geo=new THREE.BufferGeometry(),por=(n,arr,k,norm)=>geo.setAttribute(n,new THREE.BufferAttribute(arr,k,norm));
  por('position',Float32Array.from(le('pos',Int16Array),v=>v/1e4),3);por('normal',le('nor',Int8Array),3,true);por('uv',le('uv',Uint16Array),2,true);
  por('skinIndex',le('osso',Uint8Array),4);por('skinWeight',le('peso',Uint8Array),4,true);geo.setIndex(new THREE.BufferAttribute(le('idx',Uint16Array),1));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.6);
  const tex=new THREE.TextureLoader().load(M.atlas,()=>{c.pronto=true;});tex.anisotropy=4;
  c.mat=new THREE.MeshPhongMaterial({map:tex,skinning:true,specular:0x000000,shininess:1});
  c.mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <shadowmap_vertex>',THREE.ShaderChunk.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias','max(directionalLightShadows[ i ].shadowNormalBias,.09)'));};
  c.nome={};c.pai=[];c.rep=M.ossos.map(([n,pai,pos],i)=>{c.nome[n]=i;c.pai[i]=pai;return new THREE.Vector3(...pos);});
  const d=direcoes(c.rep,c.nome),n=c.nome;c.tam=c.rep[n.cabeca].y/.757;c.perna=c.rep[n.coxa_d].y;c.escala=c.perna/B.perna;
  // do corpo parado para a pose parada do Lucas (movimentos) e para o boneco antigo, de braço caído (gestos)
  c.deLucas=[];c.deAntigo=[];
  for(const k in d){const s=k.endsWith('_d')?1:-1,parte=k.slice(0,-2),alvo=/braco|mao/.test(parte)?_ge_v.set(s*.15,-1,0):/pe|dedos/.test(parte)?_ge_v.set(s*.12,0,-1):_ge_v.set(s*.02,-1,0);
    c.deLucas[n[k]]=new THREE.Quaternion().setFromUnitVectors(d[k],B.dir[k]);c.deAntigo[n[k]]=new THREE.Quaternion().setFromUnitVectors(d[k],alvo.normalize());}
  c.sola=[];for(const s of ['_d','_e']){const pe=c.rep[n['pe'+s]],de=c.rep[n['dedos'+s]];c.sola.push([n['pe'+s],new THREE.Vector3(0,-pe.y,.068*c.tam)],[n['pe'+s],new THREE.Vector3(0,-pe.y,de.z-pe.z)],[n['dedos'+s],new THREE.Vector3(0,-de.y,-.064*c.tam)]);}
  return c;
}
function vestirGente(p,corpo,jeito){
  const g=p.gente;if(g&&g.corpo===corpo&&g.body===p.body)return g;if(g)despirGente(p);if(p.vestido)despirCorpo(p);
  const R={corpo,body:p.body,jeito:{...JEITO_BASE,...jeito},nome:corpo.nome,pai:corpo.pai,rep:corpo.rep,trocadas:[],o:{},T:0,fase:0,v:0,wAndar:0,calmo:0,ombros:0,chamado:-9};
  R.raiz=new THREE.Group();R.raiz.userData.rigHand=true;R.ossos=R.rep.map((v,i)=>{const o=new THREE.Bone();o.position.copy(v);if(R.pai[i]>=0)o.position.sub(R.rep[R.pai[i]]);return o;});
  R.ossos.forEach((o,i)=>(R.pai[i]<0?R.raiz:R.ossos[R.pai[i]]).add(o));
  const malha=R.malha=new THREE.SkinnedMesh(corpo.geo,corpo.mat);R.raiz.add(malha);R.raiz.updateMatrixWorld(true);
  const rosto=montarRostoRegata(corpo.M.rosto,corpo.mat,R);R.raiz.updateMatrixWorld(true);malha.bind(new THREE.Skeleton(R.ossos.concat(rosto)));malha.castShadow=malha.receiveShadow=true;
  R.G=R.ossos.map(()=>new THREE.Quaternion());R.A=R.ossos.map(()=>new THREE.Quaternion());R.P=R.ossos.map(()=>new THREE.Vector3());
  p.body.traverse(m=>{if(m.isMesh&&m.userData.corpo&&m.material!==bonecoInvisivel){R.trocadas.push([m,m.material]);m.material=bonecoInvisivel;}});
  p.group.add(R.raiz);p.gente=R;GENTE.vestidos.add(p);return R;
}
function despirGente(p){const R=p.gente;if(!R)return;for(const [m,mat] of R.trocadas)m.material=mat;p.group.remove(R.raiz);R.malha.skeleton.dispose();tirarRosto(p);p.gente=null;GENTE.vestidos.delete(p);}

// ---------- pose ----------
function quadroDaBase(c,fase,i,out){const B=GENTE.base,N=c.quadros||B.quadros,x=fase*N,f=Math.floor(x)%N,g=(f+1)%N;out.fromArray(c.q,(f*B.ossos+i)*4).normalize();return out.slerp(_ge_q2.fromArray(c.q,(g*B.ossos+i)*4).normalize(),x-Math.floor(x));}
function baciaDaBase(c,fase,out){const N=c.quadros||GENTE.base.quadros,x=fase*N,f=Math.floor(x)%N,g=(f+1)%N,t=x-Math.floor(x);return out.set(...[0,1,2].map(k=>lerp(c.b[f*3+k],c.b[g*3+k],t)/1e4));}
function juntasDaGente(R){const {P,G,rep,pai}=R;for(let i=1;i<P.length;i++)P[i].copy(rep[i]).sub(rep[pai[i]]).applyQuaternion(G[pai[i]]).add(P[pai[i]]);}
// dobra o membro a-b-c até a ponta chegar no alvo; polo diz para que lado o cotovelo ou o joelho aponta
function dobrarAte(R,a,b,c,alvo,polo,w){
  const {P,G,rep}=R,L1=rep[b].distanceTo(rep[a]),L2=rep[c].distanceTo(rep[b]);_ge_v.copy(alvo).sub(P[a]);const d=clamp(_ge_v.length(),.05,(L1+L2)*.9995);_ge_v.normalize();
  const x=(L1*L1-L2*L2+d*d)/(2*d);_ge_v2.copy(polo).addScaledVector(_ge_v,-_ge_v.dot(polo)).normalize();_ge_v3.copy(_ge_v).multiplyScalar(x).addScaledVector(_ge_v2,Math.sqrt(Math.max(0,L1*L1-x*x)));
  _ge_v4.copy(_ge_v).multiplyScalar(d).sub(_ge_v3).normalize();_ge_v3.normalize();
  G[a].slerp(_ge_q.setFromUnitVectors(_ge_v.subVectors(rep[b],rep[a]).normalize(),_ge_v3),w);G[b].slerp(_ge_q.setFromUnitVectors(_ge_v.subVectors(rep[c],rep[b]).normalize(),_ge_v4),w);
}
function maisBaixo(R){let y=9;for(const [i,v] of R.corpo.sola)y=Math.min(y,_ge_v.copy(v).applyQuaternion(R.G[i]).y+R.P[i].y);return y;}
// a bacia do clipe, em metros do corpo da pessoa, contada a partir da pose parada
function baciaDoClipe(R,c,f,out){baciaDaBase(c,f,out);if(c.proprio){out.y-=c.bacia;return out.multiplyScalar(c.escala);}return out.sub(GENTE.base.rep[0]).multiplyScalar(R.corpo.escala);}
// um instante do passo, já com o jeito de andar da pessoa
function passoDaGente(R,a,b,t,f,corre){
  const {corpo:C,G,P,nome:n,jeito:J}=R,B=GENTE.base,q2=Math.PI*2,c1=Math.cos(q2*(f-.25)),c0=Math.cos(q2*f),pr=a.proprio?(b===a?1:1-t):0,nj=1-pr,j=(1-.6*corre)*nj;   // pr: quanto manda o andar próprio
  for(let i=0;i<B.ossos;i++){
    quadroDaBase(a,f,i,G[i]);const da=a.proprio?a.de:C.deLucas;if(da[i])G[i].multiply(da[i]);
    if(b!==a&&t>0){quadroDaBase(b,f,i,_ge_q);if(C.deLucas[i])_ge_q.multiply(C.deLucas[i]);G[i].slerp(_ge_q,t);}
    const perna=i>=n.coxa_d&&i<=n.dedos_d||i>=n.coxa_e,braco=!perna&&i>=n.braco_d;
    if(perna)G[i].slerp(C.deAntigo[i],(1-J.passo)*(1-corre)*nj);if(braco)G[i].slerp(C.deAntigo[i],clamp(1-J.braco,0,1)*(1-corre)*nj);}
  // o jeito de andar
  const cai=J.quadril*c1*j,yaw=J.giro*c0*j,leva=J.desloca*c1*j;
  girar(girar(G[n.bacia],EIXO_Y,yaw),EIXO_Z,cai);girar(girar(G[n.coluna],EIXO_Y,-yaw*.2),EIXO_Z,-cai*.45);
  for(const nome of ['peito','pescoco','cabeca'])girar(girar(G[n[nome]],EIXO_Z,nome==='peito'?-cai*.35:-cai*.1),EIXO_X,-J.postura*(nome==='peito'?1:.4)*(1-corre)*nj);
  for(const nome of ['peito','braco_d','antebraco_d','mao_d','braco_e','antebraco_e','mao_e'])girar(G[n[nome]],EIXO_Y,-J.ombros*c0*j);
  if(J.firme)G[n.cabeca].slerp(_ge_q.identity(),J.firme*(1-corre)*nj);
  if(J.ergue)girar(G[n.cabeca],EIXO_X,J.ergue*pr);
  for(const [s,l] of [['_d',1],['_e',-1]]){
    const u=l>0?f:(f+.5)%1,emp=J.ponta*j*Math.exp(-(((u-.56)/.075)**2));if(emp>.002)girar(G[n['pe'+s]],EIXO_X,-emp);
    const lado=-l*J.linha*j-leva/C.perna;girar(G[n['coxa'+s]],EIXO_Z,lado);girar(G[n['canela'+s]],EIXO_Z,lado);
    for(const m of ['braco','antebraco','mao']){girar(G[n[m+s]],EIXO_X,-l*J.balanco*j*(m==='braco'?c0:1.5*Math.cos(q2*(f-.045)))+(m==='braco'?0:J.cotovelo*(1-corre)*nj));girar(G[n[m+s]],EIXO_Z,l*J.abre*nj+(-cai*.4));}}
  baciaDoClipe(R,a,f,P[0]);if(b!==a&&t>0)P[0].lerp(baciaDoClipe(R,b,f,_ge_v2),t);P[0].add(R.rep[0]);P[0].x+=leva;
}
// altura do pé no ponto mais baixo de cada movimento: na corrida os dois pés saem do chão, mas têm de voltar a ele
function pisoDaGente(R,c){
  R.piso=R.piso||new Map();if(R.piso.has(c))return R.piso.get(c);
  const G=R.G.map(q=>q.clone()),P=R.P.map(v=>v.clone()),corre=ss2(clamp((c.vel-2.4)/1.4,0,1));let y=9;
  for(let i=0;i<24;i++){passoDaGente(R,c,c,0,i/24,corre);juntasDaGente(R);y=Math.min(y,maisBaixo(R));}
  G.forEach((q,i)=>R.G[i].copy(q));P.forEach((v,i)=>R.P[i].copy(v));R.piso.set(c,y);return y;
}
const _ge_alvo=new THREE.Vector3(),_ge_polo=new THREE.Vector3();
// Andando, quem manda na altura é o pé apoiado: ele fica colado no chão e o outro passa sem arrastar a ponta.
const apoioDoPe=u=>u>.8?ss2(clamp((u-.93)/.07,0,1)):1-ss2(clamp((u-.56)/.08,0,1));
function solaDaGente(R,s){let y=9;const o=s*3;for(let i=o;i<o+3;i++){const [q,v]=R.corpo.sola[i];y=Math.min(y,_ge_v.copy(v).applyQuaternion(R.G[q]).y+R.P[q].y);}return y;}
// No andar próprio o tornozelo segue o caminho gravado, na medida do corpo: assim o pé apoiado não escorrega.
function peDoClipe(R,c,fase,s,alvo,w){
  const N=c.quadros,x=fase*N,f=Math.floor(x)%N,g=(f+1)%N,u=x-Math.floor(x),o=s==='_d'?0:2,k=c.escala/1e4,l=o?-1:1;
  alvo.x=lerp(alvo.x,lerp(c.p[f*4+o],c.p[g*4+o],u)*k+l*R.jeito.abrePes,w);alvo.z=lerp(alvo.z,lerp(c.p[f*4+o+1],c.p[g*4+o+1],u)*k+R.rep[0].z,w);
}
function pisarNoChao(R,a,b,t,f,corre){
  const {P,G,nome:n,corpo:C}=R;juntasDaGente(R);
  let ya=solaDaGente(R,0),yb=solaDaGente(R,1);const pa=apoioDoPe(f),pb=apoioDoPe((f+.5)%1),y=(ya*pa+yb*pb)/(pa+pb),voo=corre>0?lerp(pisoDaGente(R,a),pisoDaGente(R,b),t):0;
  const sobe=-lerp(y,voo,corre),pr=a.proprio?1-t:0;for(let i=0;i<P.length;i++)P[i].y+=sobe;
  // a bacia desce o tanto que falta para a perna de apoio alcançar o chão
  if(pr){let falta=0;for(const [s,h0,p] of [['_d',ya,pa],['_e',yb,pb]]){const q=n['coxa'+s],j=n['canela'+s],e=n['pe'+s],L=(R.rep[q].distanceTo(R.rep[j])+R.rep[j].distanceTo(R.rep[e]))*.998;
      _ge_alvo.copy(P[e]);_ge_alvo.y-=h0+sobe;peDoClipe(R,a,f,s,_ge_alvo,pr);falta=Math.max(falta,p*(P[q].y-_ge_alvo.y-Math.sqrt(Math.max(0,L*L-(P[q].x-_ge_alvo.x)**2-(P[q].z-_ge_alvo.z)**2))));}
    if(falta>0){for(let i=0;i<P.length;i++)P[i].y-=falta;ya-=falta;yb-=falta;}}
  for(const [s,h0,p,u] of [['_d',ya,pa,f],['_e',yb,pb,(f+.5)%1]]){
    const h=h0+sobe,livre=Math.max(h,.022*C.tam*Math.sin(Math.PI*clamp((u-.6)/.38,0,1))),dy=(lerp(livre,0,p)-h)*(1-corre)+Math.max(0,-h)*corre;if(Math.abs(dy)<1e-4&&!pr)continue;
    const q=n['coxa'+s],j=n['canela'+s],e=n['pe'+s];_ge_alvo.copy(P[e]);_ge_alvo.y+=dy;if(pr)peDoClipe(R,a,f,s,_ge_alvo,pr);_ge_polo.copy(P[j]).addScaledVector(P[q],-.5).addScaledVector(P[e],-.5);_ge_polo.z-=.03;dobrarAte(R,q,j,e,_ge_alvo,_ge_polo.normalize(),1);}
}
const _ge_desl=new THREE.Vector3();
function posarGente(p){
  const R=p.gente,{corpo:C,G,A,P,nome:n,jeito:J}=R,B=GENTE.base,dt=clamp(T-R.T,0,.1);R.T=T;
  const o=T-R.chamado<.2?R.o:{},pose=o.pose||'none',livre=!(p.down>0)&&!(p.getup>0)&&!o.air&&!(o.crouch>0)&&pose!=='sit',k=1-Math.exp(-dt*10);
  R.v=lerp(R.v,livre?o.speed||0:0,k);R.wAndar=lerp(R.wAndar,livre?ss2(clamp((R.v-.12)/.5,0,1)):0,k);
  // gestos do boneco antigo (conversa, aceno, abraço) mandam nos braços; andando sem gesto, manda o movimento novo
  R.ombros=lerp(R.ombros,pose==='none'&&!o.carry&&!o.daily?1:0,k);R.calmo=lerp(R.calmo,livre&&pose==='none'&&!p.talking&&!p.acting&&!o.daily&&R.v<.15?1:0,1-Math.exp(-dt*3));
  copiarJuntas(p,R);for(let i=1;i<A.length;i++)if(C.deAntigo[i])A[i].multiply(C.deAntigo[i]);A[n.dedos_d].copy(A[n.pe_d]);A[n.dedos_e].copy(A[n.pe_e]);
  const L=clipesDe(R),v=Math.max(R.v,.3);let i0=0;while(i0<L.length-2&&v>L[i0+1].vel)i0++;const a=L[i0],b=L[i0+1],t=ss2(clamp((v-a.vel)/(b.vel-a.vel),0,1)),corre=ss2(clamp((v-2.4)/1.4,0,1)),w=R.wAndar;
  R.fase=((R.fase+(o.back?-1:1)*R.v*dt/(a.proprio?lerp(a.passada*a.escala,b.passada*C.escala,t):lerp(a.passada,b.passada,t)*C.escala*lerp(J.passo,1,corre)))%1+1)%1;
  const f=R.fase,q2=Math.PI*2;
  passoDaGente(R,a,b,t,f,corre);
  if(w>.001)pisarNoChao(R,a,b,t,f,corre);
  // parado e em gesto: os ossos copiam as juntas antigas
  for(let i=0;i<B.ossos;i++){const br=i>=n.braco_d&&i<=n.mao_d||i>=n.braco_e&&i<=n.mao_e;G[i].slerp(A[i],1-w*(br?R.ombros:1));}
  P[0].lerp(_ge_desl.copy(R.rep[0]).applyQuaternion(p.body.quaternion).add(p.body.position),1-w);
  if(J.parado&&R.calmo>.002)J.parado(p,R,R.calmo*(1-w),dt);
  if(n.cabelo!==undefined){const h=G[n.cabelo].copy(G[n.cabeca]).slerp(G[n.peito],.6);girar(h,EIXO_X,-(.03+.05*Math.min(R.v/4,1)+.16*corre)*w+Math.sin(q2*2*f)*.035*w);girar(h,EIXO_Z,Math.cos(q2*(f-.42))*.05*w+Math.sin(T*1.3+p.phase)*.008);}
  R.ossos.forEach((osso,i)=>{const pai=R.pai[i];osso.quaternion.copy(G[i]);if(pai>=0)osso.quaternion.premultiply(_ge_q.copy(G[pai]).invert());});R.ossos[0].position.copy(P[0]);
}
// chamado por atualizarRosto (faces.js) a cada animPerson
function anotarGente(p,o){const R=p.gente;R.o=o||{};R.chamado=T;}
registrarEfeito('gente',{titulo:'Personagens novos (teste)',ajuda:'A Gabriela com o corpo novo, andar próprio e rosto com expressões. Os próximos personagens entram aqui.',
  padrao:{medio:false,alto:false},
  aplicar:ligado=>{GENTE.ligado=ligado;aplicarGabriela(ligado);if(!ligado)for(const p of [...GENTE.vestidos])despirGente(p);},
  quadro:()=>{
    cuidarDaGabriela();
    for(const p of [...GENTE.vestidos]){const R=p.gente;if(!p.group.parent||R.body!==p.body){despirGente(p);continue;}
      const longe=camera.position.distanceToSquared(p.group.position)>GENTE.LONGE**2;R.malha.visible=!longe;if(!p.group.visible||longe)continue;
      if(p.faceRig){posarRostoRegata(p,R.rosto);for(const m of p.faceRig.pecas)m.visible=false;}posarGente(p);}
  }});
