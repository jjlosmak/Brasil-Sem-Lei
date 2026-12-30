'use strict';
// ===================== PEGADA: cada tipo de arma tem o seu jeito de segurar (só no Lucas de regata) =====================
// solta = arma na mão sem mirar, presa ao peito · mira = coronha no ombro (ou braços esticados na pistola), nivelada com a câmera.
// Medidas em metros no espaço do personagem parado: x para a direita, y para cima, -z para a frente. cano/alto = para onde apontam o cano e o topo da arma.
// base = pernas afastadas, a esquerda na frente · giro/curva = quanto o tronco vira de lado e se inclina na mira · tomba = cabeça na coronha · peso = demora para levantar · coice = [sobe, recua, tronco]
// cotD/cotE = para que lado cai cada cotovelo · balanco = quanto a mão acompanha o passo
const PEGADAS={
  // pistola e revólver: leve. Solta, vai numa mão só, ao lado da coxa; mirando, as duas mãos esticadas na altura dos olhos
  pistola:{solta:{mao:[.350,1.02,-.20],cano:[-.06,-.55,-.83],alto:[0,.83,-.55],cotD:[.45,-.2,1],duas:false},mira:{mao:[.026,1.45,-.40]},base:5,giro:0,curva:3,tomba:0,peso:15,coice:[.26,.02,.02],cotD:[.6,-1,.12],cotE:[-.6,-1,.12],balanco:.11},
  // escopeta: coronha no ombro direito e cano para baixo, à esquerda (foto de referência do Je); mirando, cotovelo aberto e o corpo para a frente para aguentar o coice
  escopeta:{solta:{mao:[.06,1.25,-.235],cano:[-.68,-.70,-.20],alto:[-.62,.70,-.20],duas:true},mira:{ombro:[-.035,.0,-.10]},base:15,giro:27,curva:9,tomba:7,peso:10,coice:[.24,.07,.10],cotD:[1,-.35,.25],cotE:[-.5,-1,.1],balanco:.02},
  // submetralhadora: curta, junto do corpo, cotovelos fechados
  sub:{solta:{mao:[.03,1.23,-.24],cano:[-.70,-.60,-.36],alto:[-.35,.85,-.3],duas:true},mira:{ombro:[-.075,.0,-.11]},base:9,giro:16,curva:6,tomba:4,peso:14,coice:[.05,.018,.02],cotD:[.25,-1,.15],cotE:[-.25,-1,.1],balanco:.03},
  // micro: cabe na mão, como a pistola, só que mais alta e à frente
  micro:{solta:{mao:[.330,1.10,-.25],cano:[-.10,-.36,-.93],alto:[0,.93,-.36],cotD:[.5,-.4,1],duas:false},mira:{ombro:[-.075,.0,-.11]},base:9,giro:10,curva:5,tomba:2,peso:15,coice:[.07,.02,.02],cotD:[.35,-1,.15],cotE:[-.4,-1,.1],balanco:.06},
  // fuzil: pesado. Solto, em diagonal na frente do corpo com o cano para baixo; mirando, coronha no ombro e o corpo de lado
  fuzil:{solta:{mao:[.01,1.23,-.235],cano:[-.80,-.46,-.22],alto:[-.45,.85,-.12],duas:true},mira:{ombro:[-.03,-.005,-.11]},base:14,giro:30,curva:9,tomba:7,peso:9,coice:[.07,.03,.035],cotD:[.75,-.8,.2],cotE:[-.3,-1,.1],balanco:.025},
  // precisão: a mais pesada. Sem mirar, vai presa nas costas (SAQUE, abaixo); mirando, corpo bem de lado, rosto colado na luneta e cotovelo embaixo da arma
  precisao:{solta:{mao:[.10,1.08,-.245],cano:[-.97,.10,-.20],alto:[0,1,-.12],duas:true},mira:{ombro:[-.02,.0,-.11]},base:19,giro:38,curva:12,tomba:12,peso:6,coice:[.17,.08,.10],cotD:[.8,-.7,.25],cotE:[.05,-1,.05],balanco:.02},
};
// da mão até o fim da coronha, em cada modelo (medido em assets/modelos/armas.js)
const CORONHA={4:[.31,.37,.319],5:[0,.267,.253,.30,.31,.30],6:[.363,.393,.393,.313,.31,.31,.357,.357,.357]};
// mão esquerda [distância até a telha, altura da telha] · alça [na telha, na coronha], só nas armas grandes
const TELHA={escopeta:[-.285,-.090],sub:[-.328,-.104],fuzil:[-.388,-.096],precisao:[-.300,-.096]};
const PRESA={escopeta:[[-.030,-.13,-.075],[.018,.24,-.09]],fuzil:[[-.030,-.14,-.075],[.018,.27,-.10]],precisao:[[-.024,-.42,-.12],[.018,.27,-.10]]};
const tipoDePegada=(i,v)=>i===3?'pistola':i===4?'escopeta':i===5?(v<3?'micro':'sub'):i===6?(v>5?'precisao':'fuzil'):null;
// a arma de precisão sai das costas por cima do ombro direito, passa pelo lado do corpo e sobe para a mira: [momento, lugar, cano, topo]
const SAQUE=[[.32,[.12,1.40,.292],[-.45,-.89,0],[-.89,.45,.05]],[.56,[.43,1.56,.17],[.12,-.52,.84],[.1,.85,.52]],[.78,[.42,1.30,-.16],[.25,-.80,-.42],[.1,.42,-.85]]];
const PEG={quadril:0,sentido:1,saque:0,livre:[0,0],quando:-9,a:0,tipo:null,desde:-9,antes:{p:_rv(),q:_rq()},soltas:false,forca:0,duas:false,pos:_rv(),q:_rq(),esq:_rv(),tronco:_rq(),cabeca:_rq(),cot:[null,null],pulso:[_rv(),_rv()]};
const _g1=_rv(),_g2=_rv(),_g3=_rv(),_g4=_rv(),_gq=_rq(),_gr=_rq(),_g0=_rq(),_gm=new THREE.Matrix4(),_ge=new THREE.Euler();
// arma: cano em -Y, topo em -Z
function giroDaArma(cano,alto,out){_g1.copy(cano).normalize().negate();_g2.copy(alto).negate();_g2.addScaledVector(_g1,-_g2.dot(_g1)).normalize();_g3.crossVectors(_g1,_g2);return out.setFromRotationMatrix(_gm.makeBasis(_g3,_g1,_g2));}
// chamado por posePlayerProp (main.js): diz que há uma arma de fogo na mão neste quadro
function pediuPegada(w){if(w.clipSize)PEG.quando=T;}
// 1º passo, antes de montar o corpo: quanto está mirando e quanto o tronco e a cabeça viram
function prepararPegada(p,dt){
  const v=p.variant?.[p.weapon]||0,tipo=T-PEG.quando<.1?tipoDePegada(p.weapon,v):null;PEG.forca=tipo?1:0;if(!tipo){PEG.tipo=null;PEG.a=0;PEG.saque=0;PEG.livre[0]=PEG.livre[1]=0;vestirMaos(p,null,null);porAlca(null);return false;}
  const chave=p.weapon+'_'+v,K=PEGADAS[tipo];if(PEG.tipo!==chave){PEG.antes.p.copy(PEG.pos);PEG.antes.q.copy(PEG.q);PEG.desde=PEG.tipo?T:-9;PEG.tipo=chave;}
  PEG.K=K;const quer=(p.propAim||0)>.5||aiming||p.faceT>0;
  if(tipo==='precisao'){PEG.saque=clamp(PEG.saque+(quer?dt/.62:-dt/.85),0,1);if(quer&&(p.recoil||0)>.3)PEG.saque=1;PEG.a=clamp((PEG.saque-.62)/.38,0,1);}   // tiro apressado não espera a animação
  else{PEG.saque=0;PEG.a=lerp(PEG.a,quer?1:0,1-Math.exp(-dt*K.peso));if(quer&&(p.recoil||0)>.3)PEG.a=Math.max(PEG.a,.85);if(PEG.a>.995)PEG.a=1;}
  // braço livre: o esquerdo quando a arma cabe numa mão; os dois quando ela está nas costas
  const costas=tipo==='precisao';PEG.livre[0]=costas?1-ss2(clamp(PEG.saque/.3,0,1)):0;PEG.livre[1]=costas?1-ss2(clamp((PEG.saque-.6)/.3,0,1)):K.solta.duas?0:1-ss2(PEG.a);
  const a=ss2(PEG.a),alvo=-(camPitch-.12)*.9,rc=p.recoil||0;PEG.alvo=alvo;
  // virar para a direita leva o ombro esquerdo para a frente; o coice empurra o tronco para trás
  PEG.tronco.setFromEuler(_ge.set((-K.curva*.01745+alvo*.35+K.coice[2]*rc)*a,-K.giro*.01745*a,0,'YXZ'));
  PEG.cabeca.setFromEuler(_ge.set((alvo*.6-K.tomba*.005)*a,0,-K.tomba*.01745*a,'YXZ'));
  // braço livre cai relaxado (o corpo antigo ainda segura com as duas)
  const {A,nome:n}=REGATA;[['_d',1],['_e',-1]].forEach(([l,lado],i)=>{const k=PEG.livre[i];if(k<=0)return;
    _gr.copy(A[n.peito]).multiply(_gq.setFromEuler(_ge.set(.03,0,.07*lado,'XYZ')));A[n['braco'+l]].slerp(_gr,k);_gr.multiply(_gq.setFromEuler(_ge.set(.16,0,0,'XYZ')));A[n['antebraco'+l]].slerp(_gr,k);A[n['mao'+l]].copy(A[n['antebraco'+l]]);});
  return true;
}
// 2º passo, com o tronco já no lugar: põe a arma e as duas mãos
function porArmaNaMao(p){
  const R=REGATA,{P,G,rep,nome:n}=R,K=PEG.K,i=p.weapon,v=p.variant[i]||0,a=ss2(PEG.a),rc=p.recoil||0,S=K.solta,passo=Math.cos(R.fase*Math.PI*2)*R.wAndar*clamp(R.v/3,.35,1);
  // solta: acompanha o peito
  const pt=n.peito,pos=_rv().fromArray(S.mao).sub(rep[pt]);pos.z+=K.balanco*passo;pos.y+=K.balanco*.25*Math.abs(passo);if(!S.duas&&R.v>3){const c=ss2(clamp((R.v-3)/2,0,1))*R.wAndar;pos.y+=.12*c;pos.z-=.06*c;}
  _gr.copy(G[pt]);pos.applyQuaternion(_gr).add(P[pt]);
  const q=giroDaArma(new THREE.Vector3(...S.cano),new THREE.Vector3(...S.alto),_rq())
    // correndo, o tronco se inclina mas a arma não aponta para o chão junto
    .premultiply(_gq.copy(_gr).slerp(_g0,.6*R.wAndar));
  // mira: o cano segue a câmera, com o coice por cima
  const costas=tipoDePegada(i,v)==='precisao';if(a>.001||costas){
    const sobe=PEG.alvo+K.coice[0]*rc,cano=new THREE.Vector3(0,Math.sin(sobe),-Math.cos(sobe)),alto=new THREE.Vector3(0,Math.cos(sobe),Math.sin(sobe)),m=_rv(),L=CORONHA[i]?.[v]||0;
    if(K.mira.ombro&&L)m.copy(P[n.braco_d]).add(_g1.fromArray(K.mira.ombro)).addScaledVector(cano,L);
    else if(K.mira.ombro)m.set(.05,1.40,-.42).sub(_g1.set(0,1.47,0)).applyAxisAngle(_g2.set(1,0,0),PEG.alvo).add(_g1).add(_g3.set(0,P[pt].y-rep[pt].y,P[pt].z-rep[pt].z));   // micro, sem coronha: as duas mãos na frente do peito
    else m.fromArray(K.mira.mao).sub(_g1.set(0,1.47,0)).applyAxisAngle(_g2.set(1,0,0),PEG.alvo).add(_g1).add(_g3.set(0,P[pt].y-rep[pt].y,P[pt].z-rep[pt].z));
    m.addScaledVector(cano,-K.coice[1]*rc);giroDaArma(cano,alto,_gq);
    if(!costas){pos.lerp(m,a);q.slerp(_gq,a);}
    else{const u=PEG.saque,k=u<SAQUE[1][0]?0:u<SAQUE[2][0]?1:2,lugar=(j,o,g)=>{o.fromArray(SAQUE[j][1]).sub(rep[pt]).applyQuaternion(_gr).add(P[pt]);giroDaArma(_g4.fromArray(SAQUE[j][2]).clone(),new THREE.Vector3(...SAQUE[j][3]),g).premultiply(_gr);},x=ss2(clamp((u-SAQUE[k][0])/((k<2?SAQUE[k+1][0]:1)-SAQUE[k][0]),0,1));
      const fim=_rq().copy(_gq),g=_rq();lugar(k,pos,q);if(k<2){const o=_rv();lugar(k+1,o,g);pos.lerp(o,x);q.slerp(g,x);}else{pos.lerp(m,x);q.slerp(fim,x);}}
  }
  const troca=T-PEG.desde;if(troca<.25){const u=ss2(clamp(troca/.25,0,1));pos.lerpVectors(PEG.antes.p,_g1.copy(pos),u);_gq.copy(q);q.copy(PEG.antes.q).slerp(_gq,u);}
  PEG.pos.copy(pos);PEG.q.copy(q);
  // mão esquerda: embaixo da telha; nas armas curtas, em concha por cima da direita
  PEG.duas=costas?PEG.saque>.72:S.duas||PEG.a>.35;const tipo=tipoDePegada(i,v),tl=TELHA[tipo],e=PEG.esq;e.set(0,tl?tl[0]:0,tl?tl[1]:0);
  PEG.pulso[0].fromArray(MAOS.PULSO_D);PEG.pulso[1].fromArray(MAOS.PULSO_E[tl?'apoio':'concha']);
  // se o braço esquerdo não chega, a arma vem um pouco para perto dele; mirando, é a mão que recua na telha
  const alcance=rep[n.antebraco_e].distanceTo(rep[n.braco_e])+rep[n.mao_e].distanceTo(rep[n.antebraco_e])-.012;PEG.falta=0;
  if(PEG.duas){const w=()=>_g3.copy(e).add(PEG.pulso[1]).applyQuaternion(q).add(pos).sub(P[n.braco_e]),f=()=>Math.max(0,w().length()-alcance);
    if(tl&&a>0){const y0=e.y;for(let t=0;t<4&&f()>0;t++)e.y+=.008*a;PEG.recuo=e.y-y0;}
    for(let t=0;t<3;t++){const d=f();if(d>0)pos.addScaledVector(_g3.normalize(),-d);}PEG.falta=f();}
  PEG.pos.copy(pos);e.applyQuaternion(q).add(pos);
  PEG.cot[0]=S.cotD?_g3.fromArray(S.cotD).lerp(_g1.fromArray(K.cotD),a).toArray():K.cotD;PEG.cot[1]=K.cotE;
  PEG.cot[0]=costas&&PEG.saque<.6?[.7,.7,-.35]:PEG.cot[0];vestirMaos(p,costas&&PEG.saque<.24?null:PEG.a>.5?'gatilho':'fora',PEG.duas&&R.wIK[1]>.9?(tl?'apoio':'concha'):null);const al=PRESA[tipo];porAlca(al&&al[0],al&&al[1],costas);
  porMao(p,p.hand,p.elbowR,pos,q);if(PEG.duas)porMao(p,p.handL,p.elbowL,e,q);PEG.soltas=true;
  // o risco da bala parte da ponta do cano já erguido, não de onde a arma estava no clique
  const w=p.wModels[i];for(const t of tracers)if(t.arma===w&&t.t>0){const l=t.l.geometry.attributes.position;w.userData.tip.getWorldPosition(_g1);l.setXYZ(0,_g1.x,_g1.y,_g1.z);l.needsUpdate=true;}
}
// a mão antiga carrega a arma: vai direto para o lugar certo. devolverMaos() desfaz antes de o jogo usar o braço antigo de novo
// mirando ou atirando, o Lucas anda devagar; com Shift, um passo mais apressado, mas sem correr. Vale até a arma baixar
function passoArmado(w,shift){return REGATA.ligado&&REGATA.pronto&&w.clipSize&&(aiming||player.faceT>0)?(shift?3.3:2):0;}
// de lado ou de costas com a arma erguida: o quadril e as pernas viram para onde ele anda, o tronco continua na mira. Devolve -1 andando para trás
function pernasNaDirecao(p,dt){
  const ry=p.group.rotation.y,vx=p.vel.x,vz=p.vel.z,v=Math.hypot(vx,vz);let alvo=0,sinal=1;
  if(v>.3&&PEG.a>.3){const frente=-Math.sin(ry)*vx-Math.cos(ry)*vz,lado=Math.cos(ry)*vx-Math.sin(ry)*vz;sinal=frente<-.25*v?-1:1;alvo=Math.atan2(-lado*sinal,Math.abs(frente));alvo=clamp(alvo,-1.05,1.05);}
  PEG.quadril=lerp(PEG.quadril,alvo,1-Math.exp(-dt*10));PEG.sentido=sinal;
}
function virarPernas(){
  const R=REGATA,{G,nome:n}=R,g=PEG.quadril*R.wAndar*ss2(PEG.a);if(Math.abs(g)<.01)return;_gq.setFromAxisAngle(_g1.set(0,1,0),g);
  for(const o of ['bacia','coxa_d','canela_d','pe_d','dedos_d','coxa_e','canela_e','pe_e','dedos_e'])G[n[o]].premultiply(_gq);
}
function baseDaMira(){   // parado mirando: pé esquerdo à frente, joelhos soltos
  const R=REGATA,{G,nome:n}=R,b=(PEG.K.base||0)*.01745*ss2(PEG.a)*(1-R.wAndar);if(b<.002||R.o.air||R.o.crouch>0)return 0;
  for(const [s,l] of [['_e',1],['_d',-1]]){G[n['coxa'+s]].premultiply(_gq.setFromAxisAngle(_g1.set(1,0,0),b*(l>0?1.25:-.75)));G[n['canela'+s]].premultiply(_gq.setFromAxisAngle(_g1,b*(l>0?-.35:-1.25)));}
  return b;
}
function porMao(p,mao,cotovelo,pos,q){
  _gm.multiplyMatrices(_rn,cotovelo.matrixWorld).decompose(_g1,_gq,_g2);_gq.invert();
  mao.position.copy(pos).sub(_g1).applyQuaternion(_gq);mao.quaternion.copy(_gq).multiply(q);mao.updateMatrixWorld(true);
}
function devolverMaos(p){if(!PEG.soltas)return;PEG.soltas=false;p.hand.position.set(0,-.32,0);p.handL.position.set(0,-.32,0);}
