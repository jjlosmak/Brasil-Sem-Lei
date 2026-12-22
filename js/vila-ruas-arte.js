'use strict';

// Distância de segurança avaliada contra todas as pistas (inclusive eixo oculto
// e cruzamentos do mapa principal); não depende do RNG nem muda as rotas.
function posteForaPista(x,z,r=.30){
  for(const [dx,dz] of [[0,0],[-r,-r],[-r,r],[r,-r],[r,r],[-r,0],[r,0],[0,-r],[0,r]]){
    if(trafficRoad(x+dx,z+dz))return false;
  }
  return true;
}

// Three r128 gera UUIDs com Math.random. Não deixe detalhes puramente
// gráficos trocar a próxima escolha da população/trânsito.
let vilaVisualSeed=0x3130c5a;
function vilaVisualOnly(build){
  const original=Math.random;
  try{
    Math.random=()=>((vilaVisualSeed=(Math.imul(vilaVisualSeed,1664525)+1013904223)>>>0)/4294967296);
    return build();
  }finally{Math.random=original;}
}
function buildVilaEscadariaAcabamento(g,O){return vilaVisualOnly(()=>{
  // Referência local: Morro Santa Terezinha (Fortaleza), concreto, corrimão
  // metálico, pintura comunitária e pequenos canteiros. Arte própria e não
  // reprodução de mural. Nada abaixo altera vilaHeight, colliders ou rotas.
  const concreteTile=makeCanvas(64,64),ctx=concreteTile.getContext('2d');
  ctx.fillStyle='#84837d';ctx.fillRect(0,0,64,64);
  // Pedras e poros de concreto: pontos curtos, nunca veios de madeira.
  let grit=0x34e201;
  for(let i=0;i<980;i++){
    grit=(Math.imul(grit,1664525)+1013904223)>>>0;
    ctx.fillStyle=['#7f7f77','#888780','#929187','#83827b','#8b8a81'][i%5];
    ctx.fillRect(grit&63,(grit>>>8)&63,1+((grit>>>17)&1),1+((grit>>>24)&1));
  }
  const texture=toTex(concreteTile);texture.repeat.set(6,1);
  const concrete=new THREE.MeshLambertMaterial({map:texture,color:0xe3e3df}),
    cement=new THREE.MeshLambertMaterial({map:texture,color:0xc7c7bf}),
    iron=M(0x72827b),paint=M(0xffffff,'paint');
  const sets=new Map();
  const detail=(mat,x,y,z,w,h,d,rx=0,color=0xffffff)=>{
    if(!sets.has(mat))sets.set(mat,[]);
    sets.get(mat).push([x,y,z,w,h,d,rx,color]);
  };
  const treadColors=[0xffffff,0xf0f1ef,0xf6f5f2,0xf9f8f6,0xf0eeeb];
  const palette=[0x728e88,0xb38d57,0x8399a1,0xba886c,0x83927a,0xb7a48a];
  // Topo original de pedra era muito claro. Revestimento de concreto de
  // baixa espessura cobre o piso sem elevar a altura física dos 60 degraus.
  // Faixa clara é curta e fica só no nariz, não vira uma faixa branca inteira.
  for(let i=0;i<60;i++){
    const z=O-40-i-.5,y=(i+1)*.2,k=Math.floor(i/10);
    detail(concrete,0,y+.007,z,5.98,.02,1.019,0,treadColors[(i*7+k)%treadColors.length]);
    detail(cement,0,y+.018,z+.448,5.96,.012,.094,0,0xe2d8c4);
    detail(cement,0,y-.11,z+.517,5.94,.17,.014,0,0xcac0ae);
    // Pintura discreta no espelho; duas bandas nas laterais, sem cor no
    // piso pisável. Variam com o patamar; acabamento desigual do concreto.
    for(const x of [-2.41,2.41])detail(paint,x,y-.107,z+.528,.94,.14,.014,0,palette[k]);
    if(i%3!==0)continue;
    for(const x of [-2.98,2.98])detail(iron,x,y+.55,z,.075,1.1,.08);
  }
  // Correm acima da linha da mureta e não parecem blocos pretos:
  // frisos e pintura geométrica original nas faces de contenção, com
  // pequenas jardineiras no corredor lateral livre (casas começam além x=5).
  for(let n=1;n<=6;n++)for(const side of [-1,1]){
    const L=O-40-10*(n-1),y=n*2;
    detail(concrete,side*6.5,y-.12,L+.052,6.8,.16,.075,0,0xd8cdb8);
    const motif=n%3;
    if(motif===0){
      for(let j=0;j<7;j++){
        const bx=side*(3.6+j*.87),h=.14+((j+n)%4)*.11;
        detail(paint,bx,y-.82+h/2,L+.08,.77,h,.014,0,palette[(n+j+1)%6]);
      }
    }else if(motif===1){
      detail(paint,side*6.5,y-.60,L+.056,6.5,.44,.035,0,palette[n-1]);
      for(let j=0;j<4;j++){
        const bx=side*(4.1+j*1.55),h=.13+(j%2)*.18;
        detail(paint,bx,y-.63+h/2,L+.08,1.15,h,.014,0,palette[(n+j+2)%6]);
      }
    }else{
      for(let j=0;j<5;j++){
        const bx=side*(3.9+j*1.36),h=.23+(j===2?.20:.06);
        detail(paint,bx,y-.65+h/2,L+.08,1.02,h,.014,0,palette[(n+j)%6]);
      }
    }
    // faixa no lado da escada, estreita o suficiente para deixar o concreto
    // aparente. Remate claro evita que a face vire um borrão escuro.
    detail(concrete,side*2.984,y-.14,L-5,.032,.18,9.92,0,0xddcfb8);
    detail(paint,side*2.983,y-.48,L-5,.025,.32,9.88,0,palette[n-1]);
    // Passeio lateral em concreto gasto, acesso às casas mantido. As
    // jardineiras ficam na borda exterior, não no eixo de circulação.
    for(let j=0;j<5;j++)detail(paint,side*4.02,y+.012,L-1-2*j,1.82,.022,1.985,0,
      [0x898981,0x929087,0x98968c][(j+n)%3]);
    for(const z of ((n+(side>0?1:0))%2?[L-2.7]:[L-7.1])){
      const x=side*4.64;
      detail(paint,x,y+.013,z,.67,.026,.85,0,0x7d8662);
      detail(paint,x,y+.23,z,.52,.46,.52,0,(n%2)?0xba825e:0x8e765f);
      detail(paint,x,y+.47,z,.40,.09,.40,0,0x716650);
      detail(paint,x-.11,y+.66,z-.08,.35,.33,.30,0,0x7b925c);
      detail(paint,x+.09,y+.78,z+.05,.30,.37,.34,0,0x647d4e);
      detail(paint,x-.04,y+.89,z-.03,.18,.16,.20,0,n%2?0xc49a65:0xb6a86f);
    }
  }
  const d=new THREE.Object3D(),col=new THREE.Color();
  for(const [mat,items] of sets){
    if(mat===paint){
      // Alguns shaders de voxel omitem instanceColor. Para a pintura
      // comunitária o RGB fica na própria malha, como o horizonte.
      const verts=[],norms=[],colors=[],box=G(1,1,1),v=box.attributes.position,n=box.attributes.normal;
      for(const [x,y,z,w,h,depth,rx,color] of items){
        col.setHex(color);
        for(const i of box.index.array){
          verts.push(x+w*v.getX(i),y+h*v.getY(i),z-O+depth*v.getZ(i));
          norms.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(col.r,col.g,col.b);
        }
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(norms,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));
      m.name='Vila escadaria: pintura e canteiros';m.position.z=O;m.receiveShadow=true;g.add(m);
      continue;
    }
    const m=new THREE.InstancedMesh(G(1,1,1),mat,items.length);
    items.forEach(([x,y,z,w,h,depth,rx,color],i)=>{
      d.position.set(x,y,z-O);d.scale.set(w,h,depth);d.rotation.set(rx,0,0);
      d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,col.setHex(color));
    });
    m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
    m.name='Vila escadaria: acabamento';m.position.z=O;
    m.receiveShadow=true;cullingInstanciasEstaticasVila(m);g.add(m);
  }
});}

function buildVilaHorizonte(g,O){return vilaVisualOnly(()=>{
  // Silhuetas com poucos materiais, sem sombras, física, lojas, IA nem POIs:
  // apenas continuidade visual depois do terreno real. O limite jogável,
  // TRAVEL e os destinos/retornos continuam os mesmos.
  const B=BOUNDS.vila;
  const pts=[],colors=[],col=new THREE.Color();
  const box=G(1,1,1),p=box.attributes.position;
  const cube=(x,y,z,w,h,d,hex)=>{
    col.setHex(hex);
    for(const i of box.index.array){
      pts.push(x+w*p.getX(i),y+h*p.getY(i),z+d*p.getZ(i));
      colors.push(col.r,col.g,col.b);
    }
  };
  // Two triangles per window, not a twelve-triangle box. The face points
  // toward the playable city, so a second face is unnecessary.
  const windowFace=(x,y,z,w,h,axis,inward,hex)=>{
    col.setHex(hex);
    const corners=axis==='x'
      ? [[x,y-h/2,z-w/2],[x,y+h/2,z-w/2],[x,y+h/2,z+w/2],[x,y-h/2,z+w/2]]
      : [[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]];
    const ids=inward>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];
    for(const i of ids){pts.push(...corners[i]);colors.push(col.r,col.g,col.b);}
  };
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  // abaixo do piso jogável, com bordas fora das áreas de colisão
  const terrain=new THREE.Mesh(new THREE.BoxGeometry(820,.25,680),M(0xffffff,'chaoVila'));
  // As mesmas cores e aspecto granular do solo de Vila, sem faixa clara.
  terrain.geometry.attributes.uv.array.forEach((v,i,a)=>{a[i]=v*105;});
  terrain.geometry.attributes.uv.needsUpdate=true;
  terrain.name='Vila horizonte: solo';terrain.position.set(-18,-.30,O);g.add(terrain);
  // Conexões rodoviárias aprovadas pelo recorte de programação: após as
  // junções de Rua do Campo e Ladeira do Cruzeiro, os 2 eixos visuais
  // seguem até o horizonte. Dentro dos limites, o gatilho de viagem é o
  // módulo de circulação (não esta malha decorativa).
  for(const [start,end,gateX,label,yaw,signZ,side] of [
    [126,310,146,'↑ PORTO DOURADO',-Math.PI/2,O+29.8,1],
    [-148,-325,-172,'↑ SÃO BENTO DO SERTÃO',Math.PI/2,O+10.2,-1]
  ]){
    // Afunilamento nas primeiras quatro unidades após a junção: metade
    // direita da pista, evitando a casa entre x136 e x142 na saída leste.
    const positions=[],uv=[],idx=[];
    const length=Math.abs(end-start),count=Math.ceil(length/2);
    for(let i=0;i<=count;i++){
      const t=length*i/count,x=start+side*t,blend=Math.min(1,t/4);
      const zs=side>0?[14+6*blend,26]:[14,26-6*blend];
      for(const z of zs){
        const y=TERR.base(x,O+z)+.07;
        positions.push(x,y,z);uv.push(x/4,z/4);
        if(t>5&&i%2===0)cube(x,y+.006,z+(z===zs[0]?.12:-.12),2.02,.014,.09,0xdfd8c4);
      }
      if(i){const a=i*2-2;
        if(side>0)idx.push(a,a+1,a+2,a+2,a+1,a+3);
        else idx.push(a,a+2,a+1,a+2,a+3,a+1);
      }
    }
    const pavementGeo=new THREE.BufferGeometry();
    pavementGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    pavementGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    pavementGeo.setIndex(idx);pavementGeo.computeVertexNormals();
    const pavement=new THREE.Mesh(pavementGeo,MAT.asphalt);
    pavement.position.z=O;pavement.name='Vila saída: pavimento';g.add(pavement);
    // Poste e signboard laterais; não avançam sobre a pista nem a junção.
    const post=new THREE.Mesh(G(.12,2.6,.12),MAT.post);
    post.position.set(gateX,1.3,signZ);g.add(post);
    signPlane(g,label,5.6,.82,gateX+Math.sin(yaw)*.08,2.65,signZ,yaw,'#1e7a3a','#fff');
  }
  for(const x of [-320,-275,275,320])for(const z of [-75,80]){
    const h=8+Math.abs(x+z)%7;
    cube(x,h*.28,z,66,h*.56,78,0x869178);
    cube(x-3,h*.74,z+5,49,h*.36,57,0x77866b);
    cube(x+4,h*.98,z-4,26,h*.15,32,0x7c8b70);
  }
  const shades=[0xb89979,0xc0aa91,0xa88972,0x9aaa99,0x98adb0,0xbb997e];
  for(let ring=0;ring<2;ring++){
    const north=B.minZ-O-16-65*ring,south=B.maxZ-O+16+65*ring;
    for(let x=-256;x<244;x+=ring?30:16){
      const i=Math.floor((x+256)/16),h=3+((i*5+ring*11)%7)*2+ring*4;
      for(const z of [north,south]){
        const sh=shades[(i*3+ring+(z>0?1:0))%shades.length];
        cube(x,h/2,z,11,h,12,sh);
        cube(x,h+.2,z,11.7,.4,12.7,0x776e63);
        if(!ring)for(const dx of [-3,3])windowFace(x+dx,h*.61,z+(z>0?-6.02:6.02),1.8,Math.min(2,h*.28),'z',z>0?-1:1,0x676660);
      }
    }
    for(const x of [B.minX-22-ring*65,B.maxX+22+ring*65]){
      for(let z=-104;z<104;z+=ring?30:18){
        if(Math.abs(z-20)<18)continue;
        const i=Math.floor((z+104)/18),h=4+((i*5+ring*3)%6)*2;
        cube(x,h/2,z,14,h,12,shades[(i+ring)%shades.length]);
        cube(x,h+.2,z,14.6,.4,12.6,0x786e60);
        // Face voltada para a cidade: recorte de janelas e moldura contrastante.
        const faceX=x+(x>0?-7.02:7.02);
        if(!ring)for(const dz of [-3,3])for(let p=2.2;p<h-.55;p+=3){
          windowFace(faceX,p,z+dz,1.82,1.42,'x',x>0?-1:1,0xd3c7b4);
          windowFace(faceX+(x>0?-.006:.006),p,z+dz,1.52,1.16,'x',x>0?-1:1,0x596369);
        }
      }
    }
  }
  // Vegetação simplificada encobre a borda distante nos extremos da vista.
  for(const x of [-245,-220,191,216])for(const z of [-87,-59,-31,8,31,48,78]){
    const h=3.2+((Math.abs(x)+Math.abs(z))%5)*.43;
    cube(x,h*.29,z,.42,h*.58,.42,0x796649);
    cube(x,h*.72,z,4.2,h*.76,3.6,0x647749);
    cube(x+.7,h*1.04,z-.5,2.5,h*.38,2.7,0x7a8557);
  }
  repartirHorizonteVila(g,O,pts,colors,mat);
});}
