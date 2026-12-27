'use strict';
// ===================== CALÇADAS: medidas da vida real =====================
// 1 unidade do jogo = 1 metro. Da rua para o prédio, a calçada nova tem três faixas:
//   serviço (poste, árvore, lixeira, carrinho de rua) · livre (só gente andando) · acesso (porta, toldo, vaso).
// A largura sai do lote dos prédios, nunca da pista: trânsito, GPS e missões de carro não mudam.
const CALCADA={
  ANTIGA:4,NOVA:6,
  LIVRE:1.8,     // passagem mínima ao lado de carrinho, banca ou ponto: duas pessoas se cruzam
  GUIA:19.3,FAIXA:17.8,// onde o pedestre espera na guia e a linha da faixa de travessia, a partir do centro da quadra
  QUADRAS:new Set(['4,2'])// quadras já refeitas ("coluna,linha" de BLOCKC). Amostra: quadra do Tio Zé.
};
const recuoQuadra=(bi,bj)=>CALCADA.QUADRAS.has(bi+','+bj)?CALCADA.NOVA-CALCADA.ANTIGA:0;
const recuoDoCentro=(cx,cz)=>recuoQuadra(BLOCKC.indexOf(cx),BLOCKC.indexOf(cz));
// Recorta um lote [x,z,largura,fundo] da quadra de 32 m: só a borda virada para a rua recua.
function loteRecuado([x,z,w,d],recuo){
  const x0=Math.max(x,recuo),z0=Math.max(z,recuo);
  return [x0,z0,Math.min(x+w,32-recuo)-x0,Math.min(z+d,32-recuo)-z0];
}
// Esquina por onde os pedestres contornam a quadra (0 noroeste, 1 nordeste, 2 sudeste, 3 sudoeste).
function pontoDaQuadra(bi,bj,k,u,v){return{x:BLOCKC[bi]+(k===1||k===2?u:-u),z:BLOCKC[bj]+(k>=2?v:-v)};}
// Nos lados leste e oeste passa entre a parede e o carrinho; ao norte e ao sul, longe das quinas dos prédios girados.
function cornerPos(bi,bj,k){return pontoDaQuadra(bi,bj,k,recuoQuadra(bi,bj)?15.7:17.6,17.6);}
// Na calçada larga o caminho passa longe da guia. Para atravessar, a pessoa vai até a faixa, espera e só depois segue.
function prepararTravessia(p){
  const c=p.cross;if(!recuoQuadra(p.bi,p.bj)&&!recuoQuadra(c.bi,c.bj))return false;
  const guia=(bi,bj,k)=>c.alongX?pontoDaQuadra(bi,bj,k,CALCADA.GUIA,CALCADA.FAIXA):pontoDaQuadra(bi,bj,k,CALCADA.FAIXA,CALCADA.GUIA);
  c.passos=[Object.assign(guia(c.bi,c.bj,c.k),{espera:true}),cornerPos(c.bi,c.bj,c.k)];
  p.tgt=guia(p.bi,p.bj,p.k);return true;
}

// Isopor, banco e cavalete ficam nas pontas do carrinho: o freguês chega e sai pela beira da guia, por fora deles.
function rodearCarrinho(p,hd,destino){
  if(!recuoDoCentro(quadraPerto(hd.x),quadraPerto(hd.z)))return;
  const fx=-Math.sin(hd.ry),fz=-Math.cos(hd.ry),lado=(p.pos.x-hd.x+destino.x-hd.cust.x)*-fz+(p.pos.z-hd.z+destino.z-hd.cust.z)*fx<0?-1:1;
  p.desvio=destino;p.tgt={x:hd.cust.x-fx*.55-fz*lado*3,z:hd.cust.z-fz*.55+fx*lado*3};
}
// Quem anda e não sai do lugar por 2,5 s (empurrado para trás de uma quina, por exemplo) volta à esquina e dá meia-volta.
function pedestrePreso(p,dt){
  if(p.route||p.line||p.cross||p.state!=='walk'){p.parado=null;return false;}
  const m=p.parado;
  if(!m||Math.hypot(p.pos.x-m.x,p.pos.z-m.z)>.6){p.parado={x:p.pos.x,z:p.pos.z,t:0};return false;}
  if((m.t+=dt)<2.5)return false;
  p.parado=null;p.dir*=-1;assignPedPath(p);return true;
}
const quadraPerto=v=>BLOCKC.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
// O prédio é desenhado reto e girado, mas a rua é curva: a caixa de colisão simples deixava a quina
// desenhada sem parede e criava parede invisível do outro lado. Aqui a colisão segue o que se vê,
// em fatias finas no espaço do traçado original.
function ocuparLote(x0,z0,w,d){
  const cx=x0+w/2,cz=z0+d/2,caixa={minX:x0,maxX:x0+w,minZ:z0,maxZ:z0+d};
  if(!recuoDoCentro(quadraPerto(cx),quadraPerto(cz))){colliders.push(caixa);return;}
  const base=baseDirecionalPorto(cx,cz),h=rumoVisualPorto(base,0),c=Math.cos(h),s=Math.sin(h),borda=[];
  const cantos=[[-1,-1],[1,-1],[1,1],[-1,1]];
  cantos.forEach(([a,b],i)=>{const [a2,b2]=cantos[(i+1)%4];
    for(let t=0;t<1;t+=1/16){const u=lerp(a,a2,t)*w/2,v=lerp(b,b2,t)*d/2;borda.push(portoOrigem(base.origin.x+c*u+s*v,base.origin.z+c*v-s*u));}});
  const PASSO=.25,z1=Math.min(...borda.map(p=>p.z)),z2=Math.max(...borda.map(p=>p.z));let faixa=null;
  for(let z=z1;z<z2;z+=PASSO){
    const m=Math.min(z+PASSO/2,(z+z2)/2);let a=Infinity,b=-Infinity;
    borda.forEach((p,i)=>{const q=borda[(i+1)%borda.length];if((p.z>m)===(q.z>m))return;const x=p.x+(m-p.z)/(q.z-p.z)*(q.x-p.x);a=Math.min(a,x);b=Math.max(b,x);});
    if(a>b)continue;
    if(faixa&&Math.abs(faixa.minX-a)<.1&&Math.abs(faixa.maxX-b)<.1)faixa.maxZ=Math.min(z+PASSO,z2);
    else colliders.push(faixa={minX:a,maxX:b,minZ:z,maxZ:Math.min(z+PASSO,z2),predio:true});
  }
}
// Prédios vizinhos giram cada um no seu eixo e abrem uma cunha entre si, onde o Lucas entrava e ficava apertado.
// Um muro recuado 1 m da fachada, com as pontas dentro dos dois prédios, fecha o vão no desenho e na colisão.
const MUROS=[];
function fecharVaos(lotes){
  const muro=(x,z,w,d)=>{if(w<=0||d<=0)return;comAncoraPorto(x+w/2,z+d/2,()=>{inst(MAT.stone,x+w/2,1.65,z+d/2,w,3,d);ocuparLote(x,z,w,d);});MUROS.push([x,z,w,d]);};
  for(const [ax,az,aw,ad] of lotes)for(const [bx,bz,bw,bd] of lotes){
    const vx=bx-ax-aw,vz=bz-az-ad,x0=Math.max(ax,bx)+1,x1=Math.min(ax+aw,bx+bw)-1,z0=Math.max(az,bz)+1,z1=Math.min(az+ad,bz+bd)-1;
    if(vx>-.1&&vx<8&&z1>z0)muro(ax+aw-2,z0,vx+4,z1-z0);
    if(vz>-.1&&vz<8&&x1>x0)muro(x0,az+ad-2,x1-x0,vz+4);
  }
}
