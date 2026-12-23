'use strict';

// Recorte visual à frente do comércio de Vila Aurora.
const VILA_PISO_TRECHOS = [[-48,-5.9],[5.9,48]];
function noPisoPilotoVila(x,z) {
  return z>=VZ+14 && z<=VZ+26 && VILA_PISO_TRECHOS.some(([a,b])=>x>=a&&x<=b);
}

function buildVilaPiso(g,originZ,poles){
  const makeTile=(paint)=>{
    const c=makeCanvas(64,64),ctx=c.getContext('2d');
    let n=0x1f23;
    const random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    paint(ctx,random);return toTex(c);
  };
  const asphalt=makeTile((ctx,R)=>{
    ctx.fillStyle='#424247';ctx.fillRect(0,0,64,64);
    for(let i=0;i<490;i++){
      ctx.fillStyle=['#414146','#47474a','#515052','#3d3d40','#47464a'][i%5];
      ctx.fillRect(R()*64|0,R()*64|0,1+(R()*3|0),1+(R()*2|0));
    }
  });
  const pavers=makeTile((ctx,R)=>{
    ctx.fillStyle='#8b857e';ctx.fillRect(0,0,64,64);
    const t=['#9d978b','#a59d90','#a0998c','#a39a8d','#9d9589','#a6a093'];
    for(let row=0;row<8;row++){
      const y=row*8;
      for(let col=-1;col<4;col++){
        const x=col*16+(row%2)*8;
        ctx.fillStyle=t[(row*5+col+6)%t.length];ctx.fillRect(x+1,y+1,15,7);
        ctx.fillStyle='#aba295';ctx.fillRect(x+1,y+1,14,1);
      }
    }
    for(let i=0;i<180;i++){
      const x=R()*64|0,y=R()*64|0;
      if(y%8>2&&(x+(y>>3)%2*8)%16>1){
        ctx.fillStyle=i%2?'rgba(95,84,69,.18)':'rgba(200,193,178,.16)';
        ctx.fillRect(x,y,2,1);
      }
    }
  });
  const floor=(name,mat,rects)=>{
    const p=[],uv=[],n=[];
    for(const [a,b,c,d,y,u,v] of rects){
      for(const [x,z] of [[a,c],[a,d],[b,d],[a,c],[b,d],[b,c]]){
        p.push(x,y,z);uv.push(x/u,z/v);n.push(0,1,0);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;mesh.position.z=originZ;mesh.receiveShadow=true;g.add(mesh);
  };
  // Fica 3 mm acima do asfalto antigo: de longe a placa de vídeo empata os dois. O desvio garante que este ganha.
  const frente={polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1};
  const asp=new THREE.MeshPhongMaterial({map:asphalt,shininess:MAT.asphalt.shininess,...frente});
  asp.color=MAT.asphalt.color;asp.specular=MAT.asphalt.specular;
  const walk=new THREE.MeshLambertMaterial({map:pavers,...frente});
  walk.color=MAT.sidewalk.color;
  floor('Vila piso: asfalto',asp,VILA_PISO_TRECHOS.map(([a,b])=>[a,b,14,26,.043,2.7,2.7]));
  floor('Vila piso: calçadas',walk,[[-116,-5.9],[5.9,116]].flatMap(([a,b])=>[[a,b,12,14,.032,1.9,1.4],[a,b,26,28,.032,1.9,1.4]]));

  const p=[],n=[],c=[],color=new THREE.Color();
  const cube=(x,y,z,w,h,d,hex)=>{
    const b=G(1,1,1),bp=b.attributes.position,bn=b.attributes.normal;
    color.setHex(hex);
    for(const i of b.index.array){
      p.push(x+w*bp.getX(i),y+h*bp.getY(i),z+d*bp.getZ(i));
      n.push(bn.getX(i),bn.getY(i),bn.getZ(i));c.push(color.r,color.g,color.b);
    }
  };
  const flat=(x,y,z,w,d,hex)=>{
    color.setHex(hex);
    const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2;
    for(const [px,pz] of [[a,e],[a,f],[b,f],[a,e],[b,f],[b,e]]){
      p.push(px,y,pz);n.push(0,1,0);c.push(color.r,color.g,color.b);
    }
  };
  for(const [start,end] of VILA_PISO_TRECHOS)for(const [z,face] of [[13.90,1],[26.10,-1]]){
    // Juntas discretas, sem elo de colisão. O chanfro é cor, não degrau jogável.
    cube((start+end)/2,.028,z,end-start,.038,.18,0xa29987);
    cube((start+end)/2,.048,z-face*.014,end-start,.009,.118,0xbeb29e);
    for(let x=start+1.7;x<end-.10;x+=1.75)flat(x,.053,z,.019,.17,0x8d8475);
  }
  // A forração só envolve o poste original. Posição da lâmpada, sombras,
  // colisores e registro de cobertura continuam no construtor antigo.
  for(const [x,worldZ] of poles){
    const z=worldZ-originZ;
    cube(x,2.97,z,.268,5.94,.268,0x8a8780);
    cube(x,.21,z,.326,.42,.326,0x817973);
    cube(x,.65,z,.279,.56,.278,0x9c968b);
    cube(x,2.95,z+.144,.096,.27,.027,0x666966);
    cube(x,3.04,z+.160,.069,.044,.008,0xa57b3c);
    cube(x,5.905,z,.29,.102,.29,0x737977);
    cube(x+.28,5.936,z,.75,.104,.116,0x626967);
    cube(x+.50,5.818,z,.43,.103,.34,0x575d5a);
  }
  for(const [x,z] of [[-23.5,26.05],[27.4,13.95]]){
    cube(x,.054,z,.60,.011,.28,0x4f5251);
    for(let i=-3;i<=3;i++)flat(x+i*.073,.061,z,.023,.25,0x686c66);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));
  mesh.name='Vila piso: guias e postes';mesh.position.z=originZ;mesh.receiveShadow=true;g.add(mesh);
}

// Mesmo princípio de altura/tonalidade do setor E do treino, sem aro grosso,
// pedras soltas ou uma textura preta no fundo. É só o desenho do buraco.
function vilaPocoMaterial(surface=MAT.asphalt,dirt=false){
  const n=64,c=makeCanvas(n,n),ctx=c.getContext('2d'),pix=ctx.createImageData(n,n);
  for(let i=0;i<n*n;i++){
    const x=(i%n+.5-n/2)/(n/2),z=(Math.floor(i/n)+.5-n/2)/(n/2);
    const a=Math.atan2(z,x),edge=.84+.073*Math.cos(a*3+.55)+.042*Math.sin(a*5);
    const q=(x*x+z*z)/(edge*edge);
    if(q>=1)continue;
    const depth=(1-q)**2;
    const lit=(.55*z-.24*x)*Math.min(.35,(1-q)*2);
    const noise=((Math.imul(i+53,49999)>>>8)&3)-1.5;
    const tone=67-26*depth+27*lit+noise;
    // Terra: depressão e borda difusa na paleta da própria estrada (sem aro preto).
    const soil=150-54*depth+32*lit+noise;
    pix.data.set(dirt?[soil,soil*.575,soil*.35,Math.min(255,(1-q)*950)]:
      [tone,tone+1,tone+3,Math.min(255,(1-q)*1260)],i*4);
  }
  ctx.putImageData(pix,0,0);
  const tex=toTex(c);tex.minFilter=THREE.LinearFilter;
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  const opts={map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
  const mat=surface.isMeshPhongMaterial
    ?new THREE.MeshPhongMaterial({...opts,shininess:surface.shininess})
    :new THREE.MeshLambertMaterial(opts);
  mat.color=surface.color;
  if(surface.isMeshPhongMaterial)mat.specular=surface.specular;
  return mat;
}
