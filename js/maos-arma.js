'use strict';
// ===================== MÃOS NA ARMA E ALÇA (só no Lucas de regata) =====================
// O punho fechado do Lucas é um bloco só. Com arma de fogo ele encolhe para dentro destas mãos, que têm dedos dobrados em volta da empunhadura.
// Medidas em metros no espaço da arma: cano em -y, topo em -z, x para a direita. Pele do mesmo atlas do corpo.
const MAOS={pronto:false,d:{},e:{},alca:null,PULSO_D:[.012,.112,.042],PULSO_E:{apoio:[-.026,.088,.080],concha:[-.100,.095,.062]}};
// caixa de cantos redondos: centro, tamanho, raio e giro
function pecaRedonda(L,c,t,r=.014,g=[0,0,0]){
  const b=new THREE.BoxGeometry(1,1,1,4,4,4),p=b.attributes.position,n=b.attributes.normal,q=_rq().setFromEuler(new THREE.Euler(...g)),v=_rv(),k=_rv(),h=t.map(x=>x/2),R=Math.min(r,...h);
  const eixo=(u,m)=>{const a=Math.abs(u)*2;return Math.sign(u)*(a<.01?0:a<.6?m-R:a);};
  for(let i=0;i<p.count;i++){
    const u=[p.getX(i),p.getY(i),p.getZ(i)],face=u.map(x=>Math.abs(x)>.499);
    // pontos de dentro ficam na borda reta; os de fora desenham o arco
    k.set(...u.map((x,j)=>Math.sign(Math.round(x*4))*(h[j]-R)));v.set(...u.map((x,j)=>face[j]?Math.sign(x):Math.abs(x)>.499?Math.sign(x):0)).normalize();
    p.setXYZ(i,...k.clone().addScaledVector(v,R).applyQuaternion(q).add(_g1.set(...c)).toArray());v.applyQuaternion(q);n.setXYZ(i,v.x,v.y,v.z);}
  L.push(b);
}
function juntarPecas(L){
  const pos=[],nor=[],uv=[],idx=[],[u0,v0]=MAOS.pele;
  for(const b of L){const a=pos.length/3;pos.push(...b.attributes.position.array);nor.push(...b.attributes.normal.array);idx.push(...Array.from(b.index.array,i=>i+a));}
  for(let i=0;i<pos.length;i+=3)uv.push(u0,v0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;
}
const incl=z=>.036*clamp((z+.075)/.18,0,1);   // a empunhadura inclina para trás
function maoDireita(gatilho){
  const L=[];
  pecaRedonda(L,[.010,.062+incl(.03),.034],[.098,.052,.150],.022,[.16,0,0]);              // palma atrás
  pecaRedonda(L,[.046,.016+incl(.03),.030],[.036,.092,.140],.016,[.16,0,0]);              // palma do lado
  pecaRedonda(L,[.010,.108,.046],[.104,.074,.138],.030);                                   // começo do pulso
  for(let j=0;j<3;j++){const z=.004+j*.038,s=incl(z),c=1-j*.05;                            // médio, anelar e mindinho dão a volta
    pecaRedonda(L,[.045,-.022+s,z],[.034,.070,.036],.013);pecaRedonda(L,[.002,-.054+s,z],[.112*c,.034,.036],.014);pecaRedonda(L,[-.043,-.026+s,z],[.030,.066*c,.035],.013);}
  pecaRedonda(L,[-.020,.056,-.030],[.074,.046,.046],.020);pecaRedonda(L,[-.044,.006,-.036],[.032,.094,.036],.015,[.06,0,0]);   // polegar do outro lado
  if(gatilho){pecaRedonda(L,[.045,-.026,-.038],[.032,.092,.034],.014);pecaRedonda(L,[.022,-.066,-.038],[.062,.028,.030],.013,[0,0,.18]);}
  else pecaRedonda(L,[.047,-.050,-.046],[.030,.138,.033],.014,[-.06,0,0]);                 // sem mirar, o indicador fica esticado fora do gatilho
  return juntarPecas(L);
}
// palma embaixo da telha, dedos subindo do lado direito e polegar do esquerdo
function maoDeApoio(){
  const L=[],w=.031;
  pecaRedonda(L,[0,.002,.022],[.108,.134,.042],.018);
  for(let j=0;j<4;j++){const y=-.050+j*.0335;pecaRedonda(L,[w+.018,y,-.014],[.033,.032,.078],.014,[0,-.05,0]);pecaRedonda(L,[w+.010,y,-.050],[.030,.031,.032],.013,[0,-.5,0]);}
  pecaRedonda(L,[-w-.018,.012,-.012],[.034,.044,.074],.015,[.30,.05,0]);pecaRedonda(L,[-w-.013,-.012,-.050],[.030,.062,.034],.014,[.25,0,0]);
  pecaRedonda(L,[-.012,.056,.052],[.112,.092,.074],.030,[-.65,0,0]);
  return juntarPecas(L);
}
// na pistola, a esquerda fecha por cima dos dedos da direita
function maoEmConcha(){
  const L=[];
  pecaRedonda(L,[-.078,.018,.040],[.038,.108,.138],.018,[.16,0,0]);
  for(let j=0;j<3;j++){const z=.012+j*.038,s=incl(z);pecaRedonda(L,[-.014,-.086+s,z],[.140,.034,.036],.014);pecaRedonda(L,[.064,-.062+s,z],[.030,.070,.034],.013);pecaRedonda(L,[-.078,-.050+s,z],[.036,.080,.036],.014);}
  pecaRedonda(L,[-.074,-.010,-.034],[.032,.122,.036],.015,[.05,0,0]);
  pecaRedonda(L,[-.090,.076,.052],[.076,.092,.134],.030);
  return juntarPecas(L);
}
function prepararMaos(){
  if(MAOS.pronto)return;const R=REGATA,g=R.malha.geometry,si=g.attributes.skinIndex,uv=g.attributes.uv,tex=R.malha.material.map;
  // o tom mais comum da pele dos antebraços, tirado do próprio atlas
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.drawImage(tex.image,0,0,N,N);const d=x.getImageData(0,0,N,N).data,L=[];
  for(let i=0;i<si.count;i++)if(si.getX(i)===R.nome.antebraco_e||si.getX(i)===R.nome.antebraco_d){let u=uv.getX(i),v=uv.getY(i);if(u>1||v>1){u/=65535;v/=65535;}
    const o=(Math.min(N-1,Math.floor((tex.flipY?1-v:v)*N))*N+Math.min(N-1,Math.floor(u*N)))*4;if(d[o]>150&&d[o]>d[o+2]*1.4)L.push([d[o],d[o+1],d[o+2],u,v]);}
  const meio=k=>L.map(q=>q[k]).sort((a,b)=>a-b)[L.length>>1],tom=[meio(0),meio(1),meio(2)];L.sort((a,b)=>Math.hypot(...tom.map((q,k)=>a[k]-q))-Math.hypot(...tom.map((q,k)=>b[k]-q)));MAOS.pele=[L[0][3],L[0][4]];MAOS.tom=tom;
  MAOS.mat=new THREE.MeshPhongMaterial({map:R.malha.material.map,specular:0,shininess:1});
  const faz=geo=>{const o=new THREE.Mesh(geo,MAOS.mat);o.castShadow=o.receiveShadow=true;o.visible=false;o.userData.rigHand=true;return o;};
  MAOS.d={gatilho:faz(maoDireita(true)),fora:faz(maoDireita(false))};MAOS.e={apoio:faz(maoDeApoio()),concha:faz(maoEmConcha())};MAOS.pronto=true;
}
// mostra as mãos certas e encolhe o punho fechado; nome=null devolve o punho
function vestirMaos(p,direita,esquerda){
  if(!MAOS.pronto){if(!direita)return;prepararMaos();}
  const R=REGATA,n=R.nome;
  for(const k in MAOS.d){const o=MAOS.d[k];if(o.parent!==p.hand)p.hand.add(o);o.visible=k===direita;}
  for(const k in MAOS.e){const o=MAOS.e[k];if(o.parent!==p.handL)p.handL.add(o);o.visible=k===esquerda;}
  R.ossos[n.mao_d].scale.setScalar(direita?.42:1);R.ossos[n.mao_e].scale.setScalar(esquerda?.42:1);
}

// ---------- alça ----------
// Sai da telha, passa no ombro esquerdo, cruza as costas, sai debaixo do braço direito e prende na coronha.
const ALCA_N=44,ALCA={pts:Array.from({length:8},_rv),nor:Array.from({length:8},_rv),curva:null};
const ALCA_CORPO=[   // [ponto, para fora] no corpo parado, preso ao peito
  [[-.115,1.40,-.150],[0,.1,-1]],[[-.150,1.597,.060],[-.1,1,0]],[[-.085,1.455,.246],[-.1,.1,1]],[[.085,1.245,.226],[.2,0,1]],[[.236,1.155,.075],[1,0,.25]],[[.190,1.135,-.110],[.8,0,-.8]]];
function montarAlca(){
  const g=new THREE.BufferGeometry(),idx=[];for(let i=0;i<ALCA_N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((ALCA_N+1)*6),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((ALCA_N+1)*6),3));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:0x2c2f28,specular:0x111111,shininess:6,side:THREE.DoubleSide}));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;ALCA.malha=m;ALCA.curva=new THREE.CatmullRomCurve3(ALCA.pts,false,'centripetal');
}
// nas costas, a arma de precisão usa a alça do outro lado: ombro direito, peito em diagonal, cintura esquerda
const ALCA_COSTAS=[[[-.232,1.04,.10],[-1,0,.3]],[[-.196,1.06,-.10],[-.8,0,-.8]],[[-.05,1.20,-.158],[0,0,-1]],[[.085,1.375,-.152],[0,.1,-1]],[[.150,1.585,.02],[.1,1,-.2]],[[.150,1.575,.17],[.1,1,.5]]];
function porAlca(frente,tras,costas){
  if(!frente){if(ALCA.malha)ALCA.malha.visible=false;return;}
  if(!ALCA.malha)montarAlca();const R=REGATA,m=ALCA.malha,pt=R.nome.peito,{pts,nor}=ALCA,a=ss2(PEG.a);if(m.parent!==R.raiz)R.raiz.add(m);m.visible=true;
  pts[0].fromArray(frente).applyQuaternion(PEG.q).add(PEG.pos);pts[7].fromArray(tras).applyQuaternion(PEG.q).add(PEG.pos);
  nor[0].set(-1,0,0).applyQuaternion(PEG.q);nor[7].set(1,0,0).applyQuaternion(PEG.q);
  (costas?ALCA_COSTAS:ALCA_CORPO).forEach(([p,n],i)=>{pts[i+1].fromArray(p).sub(R.rep[pt]).applyQuaternion(R.G[pt]).add(R.P[pt]);nor[i+1].fromArray(n).applyQuaternion(R.G[pt]);});
  // com a arma erguida a alça desce frouxa do peito para a arma e da coronha para as costas
  if(costas){   // sacada, ela pende solta embaixo da arma
    const k=ss2(clamp((PEG.saque-.32)/.34,0,1));if(k>0)for(let i=1;i<7;i++){const u=i/7,b=.17*4*u*(1-u);_g1.copy(pts[0]).lerp(pts[7],u);_g1.y-=b;pts[i].lerp(_g1,k);nor[i].lerp(_g2.copy(nor[0]),k);}nor[7].lerp(nor[0],k);}
  else if(a>0){_g1.copy(pts[0]).lerp(pts[1],.6);_g1.y-=.07;pts[1].lerp(_g1,a);pts[6].lerp(_g1.copy(pts[7]).lerp(pts[5],.5),a);nor[1].lerp(nor[0],a);nor[6].lerp(nor[7],a);}
  const P=m.geometry.attributes.position,N=m.geometry.attributes.normal;
  for(let i=0;i<=ALCA_N;i++){const t=i/ALCA_N,x=t*7,k=Math.min(6,Math.floor(x));ALCA.curva.getPoint(t,_g1);ALCA.curva.getPoint(Math.min(1,t+.01),_g2).sub(ALCA.curva.getPoint(Math.max(0,t-.01),_g3)).normalize();
    _g3.copy(nor[k]).lerp(nor[k+1],x-k);_g3.addScaledVector(_g2,-_g3.dot(_g2)).normalize();_g4.crossVectors(_g2,_g3).multiplyScalar(.019);
    P.setXYZ(i*2,_g1.x+_g4.x,_g1.y+_g4.y,_g1.z+_g4.z);P.setXYZ(i*2+1,_g1.x-_g4.x,_g1.y-_g4.y,_g1.z-_g4.z);N.setXYZ(i*2,_g3.x,_g3.y,_g3.z);N.setXYZ(i*2+1,_g3.x,_g3.y,_g3.z);}
  P.needsUpdate=N.needsUpdate=true;
}
