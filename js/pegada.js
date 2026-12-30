'use strict';
// ===================== PEGADA: cada tipo de arma tem o seu jeito de segurar (só no Lucas de regata) =====================
// solta = arma na mão sem mirar, presa ao peito · mira = coronha no ombro (ou braços esticados na pistola), nivelada com a câmera.
// Medidas em metros no espaço do personagem parado: x para a direita, y para cima, -z para a frente. cano/alto = para onde apontam o cano e o topo da arma.
// base = pernas afastadas, a esquerda na frente · giro/curva = quanto o tronco vira de lado e se inclina na mira · tomba = cabeça na coronha · peso = demora para levantar · coice = [sobe, recua, tronco]
// cotD/cotE = para que lado cai cada cotovelo · balanco = quanto a mão acompanha o passo
const PEGADAS={
  // pistola e revólver: leve. Solta, vai numa mão só, ao lado da coxa; mirando, as duas mãos esticadas na altura dos olhos
  pistola:{solta:{mao:[.40,.97,-.10],cano:[-.05,-1,-.42],alto:[0,-.3,1],duas:false},mira:{mao:[.026,1.45,-.40]},base:5,giro:0,curva:3,tomba:0,peso:15,coice:[.26,.02,.02],cotD:[.6,-1,.12],cotE:[-.6,-1,.12],balanco:.11},
  // escopeta: atravessada no peito com o cano para cima; mirando, cotovelo aberto e o corpo para a frente para aguentar o coice
  escopeta:{solta:{mao:[.23,1.03,-.27],cano:[-.62,.72,-.18],alto:[-.1,.1,-1],duas:true},mira:{ombro:[-.035,.0,-.10]},base:15,giro:27,curva:9,tomba:7,peso:10,coice:[.24,.07,.10],cotD:[1,-.35,.25],cotE:[-.5,-1,.1],balanco:.02},
  // submetralhadora: curta, junto do corpo, cotovelos fechados
  sub:{solta:{mao:[.15,1.10,-.27],cano:[-.42,-.45,-.80],alto:[0,1,-.5],duas:true},mira:{ombro:[-.075,.0,-.11]},base:9,giro:16,curva:6,tomba:4,peso:14,coice:[.05,.018,.02],cotD:[.25,-1,.15],cotE:[-.25,-1,.1],balanco:.03},
  // fuzil: pesado. Solto, em diagonal na frente do corpo com o cano para baixo; mirando, coronha no ombro e o corpo de lado
  fuzil:{solta:{mao:[.25,1.05,-.25],cano:[-.76,-.34,-.50],alto:[-.1,1,-.35],duas:true},mira:{ombro:[-.03,-.005,-.11]},base:14,giro:30,curva:9,tomba:7,peso:9,coice:[.07,.03,.035],cotD:[.75,-.8,.2],cotE:[-.3,-1,.1],balanco:.025},
  // precisão: a mais pesada. Solta, vai deitada na altura da cintura, com os dois braços esticados pelo peso; mirando, corpo bem de lado, rosto colado na luneta e cotovelo embaixo da arma
  precisao:{solta:{mao:[.24,1.03,-.23],cano:[-.95,.06,-.28],alto:[0,1,-.35],duas:true},mira:{ombro:[-.02,.0,-.11]},base:19,giro:38,curva:12,tomba:12,peso:6,coice:[.17,.08,.10],cotD:[.8,-.7,.25],cotE:[.05,-1,.05],balanco:.02},
};
// da mão até o fim da coronha, em cada modelo (medido em assets/modelos/armas.js)
const CORONHA={4:[.31,.37,.319],5:[0,.267,.253,.30,.31,.30],6:[.363,.393,.393,.313,.31,.31,.357,.357,.357]};
const tipoDePegada=(i,v)=>i===3?'pistola':i===4?'escopeta':i===5?'sub':i===6?(v>5?'precisao':'fuzil'):null;
const PEG={quando:-9,a:0,tipo:null,desde:-9,antes:{p:_rv(),q:_rq()},soltas:false,forca:0,duas:false,pos:_rv(),q:_rq(),esq:_rv(),tronco:_rq(),cabeca:_rq(),cot:[null,null]};
const _g1=_rv(),_g2=_rv(),_g3=_rv(),_g4=_rv(),_gq=_rq(),_gr=_rq(),_gm=new THREE.Matrix4(),_ge=new THREE.Euler();
// arma: cano em -Y, topo em -Z
function giroDaArma(cano,alto,out){_g1.copy(cano).normalize().negate();_g2.copy(alto).negate();_g2.addScaledVector(_g1,-_g2.dot(_g1)).normalize();_g3.crossVectors(_g1,_g2);return out.setFromRotationMatrix(_gm.makeBasis(_g3,_g1,_g2));}
// chamado por posePlayerProp (main.js): diz que há uma arma de fogo na mão neste quadro
function pediuPegada(w){if(w.clipSize)PEG.quando=T;}
// 1º passo, antes de montar o corpo: quanto está mirando e quanto o tronco e a cabeça viram
function prepararPegada(p,dt){
  const v=p.variant?.[p.weapon]||0,tipo=T-PEG.quando<.1?tipoDePegada(p.weapon,v):null;PEG.forca=tipo?1:0;if(!tipo){PEG.tipo=null;PEG.a=0;return false;}
  const chave=p.weapon+'_'+v,K=PEGADAS[tipo];if(PEG.tipo!==chave){PEG.antes.p.copy(PEG.pos);PEG.antes.q.copy(PEG.q);PEG.desde=PEG.tipo?T:-9;PEG.tipo=chave;}
  PEG.K=K;PEG.a=lerp(PEG.a,(p.propAim||0)>.5||aiming||p.faceT>0?1:0,1-Math.exp(-dt*K.peso));if(PEG.a>.995)PEG.a=1;
  const a=ss2(PEG.a),alvo=-(camPitch-.12)*.9,rc=p.recoil||0;PEG.alvo=alvo;
  // virar para a direita leva o ombro esquerdo para a frente; o coice empurra o tronco para trás
  PEG.tronco.setFromEuler(_ge.set((-K.curva*.01745+alvo*.35+K.coice[2]*rc)*a,-K.giro*.01745*a,0,'YXZ'));
  PEG.cabeca.setFromEuler(_ge.set((alvo*.6-K.tomba*.005)*a,0,-K.tomba*.01745*a,'YXZ'));
  // com a pistola solta, o braço esquerdo cai relaxado (o corpo antigo ainda segura com as duas)
  if(!K.solta.duas&&a<1){const {A,nome:n}=REGATA;_gr.copy(A[n.peito]).multiply(_gq.setFromEuler(_ge.set(.03,0,-.07,'XYZ')));A[n.braco_e].slerp(_gr,1-a);_gr.multiply(_gq.setFromEuler(_ge.set(.16,0,0,'XYZ')));A[n.antebraco_e].slerp(_gr,1-a);A[n.mao_e].copy(A[n.antebraco_e]);}
  return true;
}
// 2º passo, com o tronco já no lugar: põe a arma e as duas mãos
function porArmaNaMao(p){
  const R=REGATA,{P,G,rep,nome:n}=R,K=PEG.K,i=p.weapon,v=p.variant[i]||0,a=ss2(PEG.a),rc=p.recoil||0,S=K.solta,passo=Math.cos(R.fase*Math.PI*2)*R.wAndar*clamp(R.v/3,.35,1);
  // solta: acompanha o peito
  const pt=n.peito,pos=_g4.fromArray(S.mao).sub(rep[pt]);pos.z+=K.balanco*passo;pos.y+=K.balanco*.25*Math.abs(passo);if(tipoDePegada(i,v)==='pistola'&&R.v>3){const c=ss2(clamp((R.v-3)/2,0,1))*R.wAndar;pos.y+=.16*c;pos.z-=.10*c;}
  _gr.copy(G[pt]);pos.applyQuaternion(_gr).add(P[pt]);
  const q=giroDaArma(new THREE.Vector3(...S.cano),new THREE.Vector3(...S.alto),_rq()).premultiply(_gr);
  // mira: o cano segue a câmera, com o coice por cima
  if(a>.001){
    const sobe=PEG.alvo+K.coice[0]*rc,cano=new THREE.Vector3(0,Math.sin(sobe),-Math.cos(sobe)),alto=new THREE.Vector3(0,Math.cos(sobe),Math.sin(sobe)),m=_rv(),L=CORONHA[i]?.[v]||0;
    if(K.mira.ombro&&L)m.copy(P[n.braco_d]).add(_g1.fromArray(K.mira.ombro)).addScaledVector(cano,L);
    else if(K.mira.ombro)m.set(.05,1.40,-.42).sub(_g1.set(0,1.47,0)).applyAxisAngle(_g2.set(1,0,0),PEG.alvo).add(_g1).add(_g3.set(0,P[pt].y-rep[pt].y,P[pt].z-rep[pt].z));   // micro, sem coronha: as duas mãos na frente do peito
    else m.fromArray(K.mira.mao).sub(_g1.set(0,1.47,0)).applyAxisAngle(_g2.set(1,0,0),PEG.alvo).add(_g1).add(_g3.set(0,P[pt].y-rep[pt].y,P[pt].z-rep[pt].z));
    m.addScaledVector(cano,-K.coice[1]*rc);pos.lerp(m,a);q.slerp(giroDaArma(cano,alto,_gq),a);
  }
  const troca=T-PEG.desde;if(troca<.25){const u=ss2(clamp(troca/.25,0,1));pos.lerpVectors(PEG.antes.p,_g1.copy(pos),u);_gq.copy(q);q.copy(PEG.antes.q).slerp(_gq,u);}
  PEG.pos.copy(pos);PEG.q.copy(q);
  // mão esquerda: embaixo da telha, e mais para trás se o braço não chegar
  PEG.duas=S.duas||PEG.a>.35;const form=weaponForm(i,v),e=PEG.esq;
  if(i===3)e.set(-.105,-.045,.035);else e.set(-.17,-Math.min(.235,form[1]*.52),.035);maoNaTelha(i,v,e);
  const alcance=rep[n.antebraco_e].distanceTo(rep[n.braco_e])+rep[n.mao_e].distanceTo(rep[n.antebraco_e])-.02,ombro=P[n.braco_e];_g3.copy(e);
  for(let t=0;t<12;t++){e.copy(_g3).applyQuaternion(q).add(pos);if(e.distanceTo(ombro)<alcance||_g3.y>-.13)break;_g3.y+=.02;}
  PEG.cot[0]=K.cotD;PEG.cot[1]=K.cotE;
  porMao(p,p.hand,p.elbowR,pos,q);if(PEG.duas)porMao(p,p.handL,p.elbowL,e,q);PEG.soltas=true;
}
// a mão antiga carrega a arma: vai direto para o lugar certo. devolverMaos() desfaz antes de o jogo usar o braço antigo de novo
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
