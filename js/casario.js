'use strict';
// ===================== CASARIO =====================
// Monta o lado de fora das casas com peças: parede com barrado, tijolo aparente, janelas, portas e relevo.
// Só desenha. Volume, colisão, portas de verdade e saves continuam com quem criou a casa.
//
//   montarCasario(grupo, origemZ, casas, nome)
//   casa: {x,z,w,d,y,h,floors,mi, frente:[fx,fz], annex, portaReal}
//     mi        paleta (0 a 7 pintadas, 8 e 9 de tijolo)
//     portaReal true quando já existe uma porta na frente, que as peças não podem tapar
//     portaEm   distância dessa porta até o meio da frente (0 se faltar)
//     ry        giro da casa em volta do próprio centro; frente é a de antes do giro
//   Em Porto Dourado passe porto=true: a casa acompanha a curva das ruas.
const PALETAS_CASA=[
  // parede, barrado, detalhe
  [0xd9909c,0x8f4a5c,0xf3dcd2],[0xe3bd62,0x9c5f34,0xf6e6bd],[0x86b3c6,0x2f6478,0xe4eeec],[0x93b585,0x3f6b52,0xe6ecd0],
  [0xdf9358,0x8a4530,0xf6dcb6],[0xe2d6bd,0x346964,0xf7efdd],[0xb39bc4,0x5f4a7c,0xebe0ee],[0xcd7a66,0x74382f,0xf2d2bd],
  [0xffffff,0x9a9186,0xc9c2b4],[0xf0dccb,0x8c8479,0xc4bbab]
];
// ---------- peças: janelas, portas, portões e falhas de reboco num desenho só ----------
const PECAS={px:32,mapa:null,luz:null,uv:{},material:null};// 32 pixels por metro, igual às paredes
const CORES_ESQUADRIA=[['#2f6f86','#1f4c5e','#5a9db2'],['#3f7a55','#28523a','#6fa980'],['#e8e2d2','#b3aa97','#fffaf0'],['#8a5a37','#5a3821','#b98150']];
function desenharPecas(){
  if(PECAS.material)return PECAS;
  const S=1024,c=makeCanvas(S,S/2),g=c.getContext('2d'),l=makeCanvas(S,S/2),e=l.getContext('2d'),R=sorteioMaterial(0x7a3e1);
  e.fillStyle='#000';e.fillRect(0,0,S,S/2);
  let cx=2,cy=2,linha=0;
  const peca=(nome,w,h,desenho)=>{
    if(cx+w+4>S){cx=2;cy+=linha+4;linha=0;}
    if(cy+h+2>S/2)throw Error('Faltou espaço no desenho das peças: '+nome);
    const ox=cx,oy=cy,r=(x,y,a,b,cor)=>{g.fillStyle=cor;g.fillRect(ox+x,oy+y,a,b);},acende=(x,y,a,b,cor)=>{e.fillStyle=cor;e.fillRect(ox+x,oy+y,a,b);};
    desenho(r,acende,w,h);
    PECAS.uv[nome]={u0:(ox+.02)/S,u1:(ox+w-.02)/S,v0:1-(oy+h-.02)/(S/2),v1:1-(oy+.02)/(S/2),w:w/PECAS.px,h:h/PECAS.px};
    cx+=w+4;linha=Math.max(linha,h);
  };
  const vidro=(r,a,x,y,w,h,aceso)=>{
    r(x,y,w,h,aceso?'#8c6a42':'#2f434c');r(x,y,w,1,'#1c2a30');r(x,y,1,h,'#1c2a30');
    if(aceso){r(x+1,y+1,w-1,h-1,'#b98f56');r(x+1,y+1,Math.ceil(w*.3),h-1,'#cfae7c');r(x+1,y+h-3,w-1,3,'#77522f');a(x+1,y+1,w-1,h-1,'#d89545');a(x+1,y+1,Math.ceil(w*.3),h-1,'#ffc777');}
    else{for(let i=0;i<w-2;i++){const b=Math.floor(h*.62-i*.8);if(b>1)r(x+1+i,y+1,1,Math.min(b,h-2),'#456069');}r(x+2,y+2,2,Math.max(1,Math.floor(h*.35)),'#8fb0b4');r(x+5,y+2,1,Math.max(1,Math.floor(h*.22)),'#8fb0b4');}
  };
  const madeirame=(r,x,y,w,h,[cor,esc,cla])=>{// folha de venezianas
    r(x,y,w,h,cor);r(x,y,w,1,cla);r(x,y,1,h,cla);r(x+w-1,y,1,h,esc);r(x,y+h-1,w,1,esc);
    for(let i=y+3;i<y+h-3;i+=3){r(x+2,i,w-4,1,cla);r(x+2,i+1,w-4,1,esc);}
  };
  for(let k=0;k<4;k++)for(const aceso of [0,1]){
    const cor=CORES_ESQUADRIA[k],[m,esc,cla]=cor,s=k+(aceso?'a':'');
    peca('aberta'+s,56,40,(r,a,w,h)=>{// folhas de madeira abertas, vidro no meio
      madeirame(r,0,0,13,h,cor);madeirame(r,w-13,0,13,h,cor);r(13,0,w-26,h,esc);vidro(r,a,15,2,12,h-4,aceso);vidro(r,a,29,2,12,h-4,aceso);
      r(13,0,w-26,2,cla);r(27,2,2,h-4,m);r(15,h>>1,w-30,1,m);r(13,h-2,w-26,2,m);});
    peca('grade'+s,44,38,(r,a,w,h)=>{// grade de ferro com desenho
      r(0,0,w,h,cla);r(1,1,w-2,h-2,m);vidro(r,a,3,3,w-6,h-6,aceso);r((w>>1)-1,3,2,h-6,m);
      for(let x=5;x<w-3;x+=5){r(x,2,1,h-4,'#20272a');r(x+1,2,1,h-4,'#59666a');}
      for(const y of [8,h-10]){r(2,y,w-4,1,'#20272a');r(2,y+1,w-4,1,'#59666a');}
      for(const [x,y] of [[w/2-1,h/2-5],[w/2-5,h/2-1],[w/2+3,h/2-1],[w/2-1,h/2+3]])r(x|0,y|0,3,3,'#20272a');});
    peca('correr'+s,50,36,(r,a,w,h)=>{// de correr, com cortina
      r(0,0,w,h,esc);r(0,0,w,2,cla);r(1,2,w-2,h-3,m);vidro(r,a,3,4,20,h-8,aceso);vidro(r,a,27,4,20,h-8,aceso);
      if(!aceso){r(4,5,6,h-10,'#c9b48f');r(6,5,1,h-10,'#a58f6b');r(41,5,6,h-10,'#c9b48f');r(43,5,1,h-10,'#a58f6b');}});
    peca('basculante'+s,28,20,(r,a,w,h)=>{r(0,0,w,h,m);r(0,0,w,1,cla);r(0,h-1,w,1,esc);for(let y=2;y<h-3;y+=6)for(const x of [2,15]){vidro(r,a,x,y,11,5,aceso);}});
  }
  for(let k=0;k<4;k++){
    const cor=CORES_ESQUADRIA[k],[m,esc,cla]=cor;
    peca('fechada'+k,40,40,(r,a,w,h)=>{r(0,0,w,h,esc);madeirame(r,1,1,19,h-2,cor);madeirame(r,20,1,19,h-2,cor);r(18,h>>1,1,3,'#d9c27a');r(21,h>>1,1,3,'#d9c27a');});
    peca('portaMadeira'+k,34,70,(r,a,w,h)=>{
      r(0,0,w,h,cla);r(2,2,w-4,h-2,esc);r(3,3,w-6,h-3,m);
      for(const [y,b] of [[7,16],[27,16],[47,18]])for(const x of [6,18]){r(x,y,10,b,esc);r(x+1,y+1,9,b-1,cla);r(x+1,y+1,8,b-2,m);}
      r(w-7,37,2,4,'#e2c56e');r(w-7,41,2,1,'#6e5626');r(3,h-3,w-6,3,'#4a4038');});
    peca('portaFerro'+k,34,70,(r,a,w,h)=>{
      r(0,0,w,h,'#c9c0ae');r(2,2,w-4,h-2,esc);r(3,3,w-6,h-3,m);vidro(r,a,7,7,w-14,26,0);
      for(let x=9;x<w-8;x+=4)r(x,6,1,28,esc);r(6,14,w-12,1,esc);r(6,25,w-12,1,esc);
      for(let y=38;y<h-8;y+=5){r(6,y,w-12,2,cla);r(6,y+2,w-12,1,esc);}r(w-7,35,2,5,'#d5d2c6');});
    peca('portao'+k,84,76,(r,a,w,h)=>{// garagem de enrolar
      r(0,0,w,h,'#c2b9a7');r(3,0,w-6,8,'#6c6a65');r(3,6,w-6,2,'#3f3e3b');r(3,8,w-6,h-8,m);
      for(let y=9;y<h-6;y+=4){r(3,y,w-6,1,cla);r(3,y+2,w-6,1,esc);}
      r(3,h-6,w-6,4,esc);r((w>>1)-5,h-14,10,3,'#3b3b39');for(let i=0;i<70;i++)r(3+R()*(w-8)|0,h-6-R()*18|0,1+R()*2|0,1,'#7a6a55');});
  }
  for(let k=0;k<4;k++)peca('falha'+k,44+(k%2)*14,28,(r,a,w,h)=>{// reboco caído, com o tijolo à mostra
    const li=Math.floor(h/6);
    for(let j=0;j<li;j++){const de=(R()*2|0)+(j===0||j===li-1?1:0),ate=Math.floor(w/12)-(R()*2|0)-(j===0?1:0);
      for(let i=de;i<ate;i++){const x=i*12+(j%2)*6;if(x+12>w)continue;r(x,j*6,12,6,'#b39a7c');r(x+1,j*6+1,11,5,['#b76645','#a95038','#c47a52','#9c4a34'][(i*3+j*5+k)%4]);r(x+1,j*6+1,11,1,'#d08a63');r(x+1,j*6+5,11,1,'#7f3b28');}}});
  const t=toTex(c),lt=toTex(l);for(const x of [t,lt]){x.wrapS=x.wrapT=THREE.ClampToEdgeWrapping;x.anisotropy=8;}
  PECAS.mapa=t;PECAS.luz=lt;
  PECAS.material=new THREE.MeshLambertMaterial({map:t,emissiveMap:lt,emissive:0xffffff,emissiveIntensity:0,alphaTest:.5,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  return PECAS;
}
// À noite, parte das janelas acende (chamado pelo ciclo do dia em js/env.js).
function acenderCasario(luzes){if(PECAS.material)PECAS.material.emissiveIntensity=.95*luzes;}

function montarCasario(grupo,origemZ,casas,nome,porto=false){return vilaVisualOnly(()=>{
  if(!casas.length)return;
  desenharPecas();
  const CEL=130,lotes=new Map(),cor=new THREE.Color(),caixa=G(1,1,1);
  const parede=origem=>materialEmBlocos(origem,BASE_CASARIO,porto);
  const mats={reboco:parede('reboco'),tijolo:parede('tijolo'),pecas:PECAS.material,relevo:parede('concreto')};
  const lote=(casa,tipo)=>{const k=Math.floor((casa.x+400)/CEL)+','+Math.floor((casa.z-origemZ+400)/CEL)+'|'+tipo;
    if(!lotes.has(k))lotes.set(k,{tipo,p:[],n:[],u:[],c:[],a:[]});return lotes.get(k);};
  const ponto=(b,casa,x,y,z,nx,ny,nz)=>{
    const k=Math.cos(casa.ry||0),j=Math.sin(casa.ry||0),dx=x-casa.x,dz=z-casa.z;
    b.p.push(casa.x+dx*k+dz*j,y,casa.z-dx*j+dz*k-origemZ);b.n.push(nx*k+nz*j,ny,nz*k-nx*j);
    if(porto)b.a.push(casa.x,casa.z);
  };
  // quadro na face da casa. s: ao longo da parede; y: altura; fora: distância da parede
  const quadro=(b,F,s0,s1,y0,y1,fora,uv,hex,claro0=1,claro1=1)=>{
    cor.setHex(hex);
    for(const [s,y,u,v,k] of [[s0,y0,0,0,claro0],[s1,y0,1,0,claro0],[s1,y1,1,1,claro1],[s0,y0,0,0,claro0],[s1,y1,1,1,claro1],[s0,y1,0,1,claro1]]){
      ponto(b,F.casa,F.x+F.tx*s+F.nx*fora,y,F.z+F.tz*s+F.nz*fora,F.nx,0,F.nz);b.c.push(cor.r*k,cor.g*k,cor.b*k);
      b.u.push(uv?lerp(uv.u0,uv.u1,u):s,uv?lerp(uv.v0,uv.v1,v):y);
    }
  };
  const bloco=(b,F,s,y,fora,w,h,d,hex)=>{
    const p=caixa.attributes.position,n=caixa.attributes.normal;cor.setHex(hex);
    for(const i of caixa.index.array){
      if(n.getZ(i)<0)continue;// face colada na parede
      const a=s+p.getX(i)*w,o=fora+p.getZ(i)*d,nx=n.getX(i),nz=n.getZ(i);
      ponto(b,F.casa,F.x+F.tx*a+F.nx*o,y+p.getY(i)*h,F.z+F.tz*a+F.nz*o,F.tx*nx+F.nx*nz,n.getY(i),F.tz*nx+F.nz*nz);b.c.push(cor.r,cor.g,cor.b);b.u.push(a,y+p.getY(i)*h);
    }
  };
  const portasReais=DOORS.filter(d=>Math.abs(d.z-origemZ)<300);
  for(const casa of casas){
    // Na parte baixa, uma das duas famílias de tijolo já foi rebocada.
    const {x,z,w,d,y,h,floors}=casa,mi=casa.mi===9&&casa.y===0?5:casa.mi,R=sorteioMaterial((Math.round(x*97)*31+Math.round((z-origemZ)*89)*17+floors*7)>>>0);R();
    const [pinta,barra,claro]=PALETAS_CASA[mi],deTijolo=mi>=8||casa.annex,[fx,fz]=casa.frente,andar=h/floors;
    const puxadinho=R()<.24;// o último andar de parte das casas ficou no tijolo
    const semReboco=l=>deTijolo||(floors>1&&l===floors-1&&puxadinho);
    const esq=(R()*4)|0,tipoJanela=['aberta','grade','correr','grade'][(R()*4)|0];
    const relevo=lote(casa,'relevo'),pecas=lote(casa,'pecas');
    // Quem tem vizinho encostado não mostra janela daquele lado.
    const tapado=(nx,nz)=>casas.some(o=>o!==casa&&o.y<y+h&&o.y+o.h>y&&(nx?Math.abs(o.z-z)<(o.d+d)/2-.2&&(o.x-x)*nx>0&&Math.abs(o.x-x)-(o.w+w)/2<1.4:Math.abs(o.x-x)<(o.w+w)/2-.2&&(o.z-z)*nz>0&&Math.abs(o.z-z)-(o.d+d)/2<1.4));
    for(const [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const larg=nx?d:w,m=larg/2,F={x:x+nx*w/2,z:z+nz*d/2,nx,nz,tx:nz,tz:-nx,casa},frente=nx===fx&&nz===fz,cego=!frente&&!casa.ry&&tapado(nx,nz);
      for(let l=0;l<floors;l++){
        const y0=y+l*andar,y1=y0+andar,cru=semReboco(l),b=lote(casa,cru?'tijolo':'reboco'),corP=cru?(deTijolo&&mi>=8?pinta:0xffffff):pinta;
        const topo=l===floors-1?.7:.86;
        if(l===0&&!cru&&!casa.annex){// barrado, a faixa escura de baixo
          quadro(b,F,-m,m,y0,y0+.35,0,null,barra,.66,.98);quadro(b,F,-m,m,y0+.35,y0+.95,0,null,barra);
          quadro(b,F,-m,m,y0+.95,y1-.55,0,null,corP);
        }else{quadro(b,F,-m,m,y0,y0+.5,0,null,corP,l?.94:.68,1);quadro(b,F,-m,m,y0+.5,y1-.55,0,null,corP);}
        quadro(b,F,-m,m,y1-.55,y1,0,null,corP,1,topo);
        if(cru)for(const s of [-m+.14,m-.14])bloco(relevo,F,s,(y0+y1)/2,.012,.28,andar,.05,0xb9b3a8);// pilares de concreto
        if(l)bloco(relevo,F,0,y0,.02,larg+.04,.18,.08,cru?0xb9b3a8:claro);// cinta entre os andares
        else if(!cru&&!casa.annex)bloco(relevo,F,0,y0+.97,.015,larg+.03,.06,.05,claro);
      }
      if(cego)continue;
      const livre=[];// trechos já ocupados desta face, por andar
      const cabe=(l,s,larguraPeca)=>{
        if(Math.abs(s)+larguraPeca/2>m-.3||livre.some(o=>o[0]===l&&Math.abs(o[1]-s)<(o[2]+larguraPeca)/2+.22))return false;
        if(l===0){
          if(casa.portaReal&&frente&&Math.abs(s-(casa.portaEm||0))<larguraPeca/2+.65)return false;
          const px=F.x+F.tx*s,pz=F.z+F.tz*s;
          if(portasReais.some(q=>Math.hypot(q.x-px,q.z-pz)<larguraPeca/2+1.7))return false;
        }
        livre.push([l,s,larguraPeca]);return true;
      };
      const por=(l,s,base,id)=>{
        const q=PECAS.uv[id];if(!cabe(l,s,q.w))return null;
        const y0=y+l*andar+base;quadro(pecas,F,s-q.w/2,s+q.w/2,y0,y0+q.h,.035,q,0xffffff);return {q,y0,s};
      };
      const janela=(l,s,tipo,cor2)=>{
        const id=tipo+(tipo==='fechada'?cor2:cor2+(R()<.42?'a':'')),r=por(l,s,tipo==='basculante'?1.55:.98,id);if(!r)return;
        bloco(relevo,F,s,r.y0-.045,.08,r.q.w+.16,.09,.2,semReboco(l)?0xc2bbae:claro);// peitoril
        bloco(relevo,F,s,r.y0+r.q.h+.045,.05,r.q.w+.12,.09,.12,semReboco(l)?0xc2bbae:claro);// verga
        if(l>0&&R()<.16)bloco(relevo,F,s+(R()<.5?-.1:.1),r.y0-.42,.24,.8,.5,.42,0xe9e6dd);// ar-condicionado
      };
      if(frente&&!casa.annex){
        const lado=R()<.5?-1:1,larga=larg>7.2&&!casa.portaReal&&R()<.34;
        if(!casa.portaReal){
          const p=por(0,lado*(m-(larga?1.25:1.15)),0,(R()<.5?'portaMadeira':'portaFerro')+esq);
          if(p){
            bloco(relevo,F,p.s,.05+y,.16,1.3,.1,.34,0xb0a99c);
            if(R()<.6)bloco(relevo,F,p.s,p.y0+p.q.h+.2,.32,1.55,.09,.66,claro);// marquise
          }
          if(larga){const g2=por(0,-lado*(m-1.75),0,'portao'+esq);if(g2)bloco(relevo,F,g2.s,g2.y0+g2.q.h+.06,.1,g2.q.w+.2,.14,.22,claro);}
        }
        for(const s of casa.portaReal?[-m*.62,m*.62]:[-lado*m*.38,-lado*m*.78,0])janela(0,s,tipoJanela==='aberta'&&R()<.3?'fechada':tipoJanela,esq);
        for(let l=1;l<floors;l++)for(const s of larg>7.4?[-m*.6,0,m*.6]:[-m*.5,m*.5])janela(l,s,R()<.18?'fechada':tipoJanela,esq);
      }else for(let l=0;l<floors;l++){
        if(casa.annex){if(frente)janela(l,0,'grade',esq);continue;}
        for(const s of larg>7?[-m*.5,m*.45]:[m*.1])if(R()<(l?.75:.55))janela(l,s,R()<.4?'basculante':tipoJanela==='aberta'?'fechada':tipoJanela,esq);
      }
      // reboco caído, sempre em cima de parede pintada
      for(let i=0;i<4;i++)if(R()<.55){
        const l=(R()*floors)|0;if(semReboco(l))continue;
        const q=PECAS.uv['falha'+((R()*4)|0)],s=(R()*2-1)*(m-1);if(!cabe(l,s,q.w))continue;
        const y0=y+l*andar+(l===0&&R()<.6?.18:andar-q.h-.35);quadro(pecas,F,s-q.w/2,s+q.w/2,y0,y0+q.h,.02,q,0xffffff);
      }
    }
  }
  for(const b of lotes.values()){
    if(!b.p.length)continue;
    const geo=new THREE.BufferGeometry();
    for(const [k,v,t] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])geo.setAttribute(k,new THREE.Float32BufferAttribute(v,t));
    if(porto)geo.setAttribute('portoAnchor',new THREE.Float32BufferAttribute(b.a,2));
    geo.computeBoundingBox();geo.computeBoundingSphere();
    const m=new THREE.Mesh(geo,mats[b.tipo]);m.name=nome+': '+b.tipo;m.position.z=origemZ;
    m.receiveShadow=true;m.castShadow=b.tipo==='reboco'||b.tipo==='tijolo';grupo.add(porto?malhaComAncorasPorto(m):m);
  }
});}
// Branca e com cor por vértice: a cor de cada casa vem da paleta.
const BASE_CASARIO=vilaVisualOnly(()=>new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true}));
// A caixa original da casa continua sólida e com telhado, mas quem aparece é o casario.
const PAREDE_COBERTA=vilaVisualOnly(()=>{const m=new THREE.MeshLambertMaterial();m.visible=false;m.name='Parede coberta pelo casario';return m;});

// ---------- Vila Aurora ----------
// Chamado no fim da montagem do jogo, quando portas e placas já existem.
function texturizarVila(){
  const g=mapGroups.vila;
  montarCasario(g,VZ,casarioVila.map(c=>({...c,frente:[0,c.face]})).concat(ruaVilaCasas),'Vila casario');
  // O piso da avenida tem desenho próprio; entra no mesmo pacote, com a cor que muda na chuva.
  for(const [malha,nome] of [['Vila piso: asfalto','asfalto'],['Vila piso: calçadas','calcada']]){
    const m=g.getObjectByName(malha);if(m)m.material=materialEmBlocos(nome,m.material);
  }
  texturizarGrupo(g);
}

// ---------- Porto Dourado ----------
// As torres e lojas nascem prontas, de js/predios.js. Aqui entram o chão, as casas e o resto do cenário parado.
const MATERIAL_PORTO={paver:'paralelepipedo',calcadao:'pedraPortuguesa'};
function texturizarPorto(){vilaVisualOnly(()=>{
  montarCasario(portoGroup,0,ruaPortoCasas,'Porto casario',true);
  montarCasario(portoGroup,0,LAD.casario,'Alto da Saudade casario',true);
  texturizarGrupo(portoGroup,MATERIAL_PORTO);
  // Parte da cidade foi montada solta na cena. Grupos soltos são carros, pessoas e objetos: ficam de fora.
  for(const o of scene.children)if(o.isMesh)texturizarGrupo(o,MATERIAL_PORTO);
});}
