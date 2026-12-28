'use strict';
// Ruas de bairro. Os mesmos eixos alimentam a geometria, o mapa e as rotas.
const RUAS={porto:[],vila:[],sertao:[]}, RUAS_LOTES=new Map(), RUAS_CELULAS=new Map();
const RUA_S=16;
const ruaCell=(x,z)=>Math.floor(x/RUA_S)+','+Math.floor(z/RUA_S);
const ruaKey=p=>p.x+','+p.z;

function ruaAdd(map,name,kind,width,coords,options={}){
  if (!RUAS[map]) RUAS[map]=[];
  const axis=coords.map(([x,z,y=0])=>new THREE.Vector3(x,y,z+MAPS[map].oz));
  const curve=axis.length>2
    ?new THREE.CatmullRomCurve3(axis,false,'centripetal')
    :new THREE.LineCurve3(axis[0],axis[1]);
  const size=curve.getLength();
  const points=curve.getSpacedPoints(Math.max(2,Math.ceil(size/1.4)));
  points[0].copy(axis[0]);points[points.length-1].copy(axis[axis.length-1]);
  // A curva suave passa um pouco do ponto mais baixo e afundava a rua sob a laje do bairro: as duas camadas brigavam e o chão piscava.
  const fundo=Math.min(...axis.map(p=>p.y));for(const p of points)p.y=Math.max(p.y,fundo);
  const road={map,name,kind,width,size,points,oneway:!!options.oneway,end:!!options.end,
    backbone:!!options.backbone,hidden:!!options.hidden,seed:RUAS[map].length+1};
  if (options.lanePolicy) road.lanePolicy={...options.lanePolicy};
  road.from=ruaKey(axis[0]);road.to=ruaKey(axis[axis.length-1]);
  RUAS[map].push(road);
  if(road.hidden)return road;
  points.forEach((a,i)=>{
    const b=points[i+1];if(!b)return;
    const r=width/2+8,dx=b.x-a.x,dz=b.z-a.z;
    const seg={road,a,b,dx,dz,len2:dx*dx+dz*dz};
    for(let x=Math.floor((Math.min(a.x,b.x)-r)/RUA_S);x<=Math.floor((Math.max(a.x,b.x)+r)/RUA_S);x++)
      for(let z=Math.floor((Math.min(a.z,b.z)-r)/RUA_S);z<=Math.floor((Math.max(a.z,b.z)+r)/RUA_S);z++){
        const k=x+','+z;if(!RUAS_CELULAS.has(k))RUAS_CELULAS.set(k,[]);
        RUAS_CELULAS.get(k).push(seg);
      }
  });
  return road;
}
function ruaProject(x,z,a,dx,dz,len2){
  return clamp(((x-a.x)*dx+(z-a.z)*dz)/len2,0,1);
}
function ruaNear(x,z){
  const cell=RUAS_CELULAS.get(ruaCell(x,z));if(!cell)return null;
  let best=null,dist=Infinity;
  for(const s of cell){
    const t=ruaProject(x,z,s.a,s.dx,s.dz,s.len2);
    const d=(x-s.a.x-t*s.dx)**2+(z-s.a.z-t*s.dz)**2;
    if(d<dist){dist=d;best={road:s.road,y:lerp(s.a.y,s.b.y,t),atEnd:s.b===s.road.points[s.road.points.length-1]&&t>.94};}
  }
  best.dist=Math.sqrt(dist);
  return best;
}
function ruaReserva(x,z,margin=0){
  const p=ruaNear(x,z);return p&&p.dist<p.road.width/2+margin;
}
const PISOS_PORTO=new Map(),PISO_CELULA=5;
function registrarPisoPorto(minX,maxX,minZ,maxZ,altura){
  const area={minX,maxX,minZ,maxZ,altura};
  for(let i=Math.floor(minX/PISO_CELULA);i<=Math.floor(maxX/PISO_CELULA);i++)
    for(let j=Math.floor(minZ/PISO_CELULA);j<=Math.floor(maxZ/PISO_CELULA);j++){
      const key=i+','+j;
      if(!PISOS_PORTO.has(key))PISOS_PORTO.set(key,[]);
      PISOS_PORTO.get(key).push(area);
    }
}
function registrarPisoPoligonal(geometry,ox=0,oy=0,oz=0){
  const points=geometry.attributes.position,index=geometry.index.array;
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2];
    const ax=points.getX(a)+ox,az=points.getZ(a)+oz,ay=points.getY(a)+oy;
    const bx=points.getX(b)+ox,bz=points.getZ(b)+oz,by=points.getY(b)+oy;
    const cx=points.getX(c)+ox,cz=points.getZ(c)+oz,cy=points.getY(c)+oy;
    const abx=bx-ax,abz=bz-az,acx=cx-ax,acz=cz-az,det=abx*acz-abz*acx;
    if(Math.abs(det)<1e-8)continue;
    registrarPisoPorto(Math.min(ax,bx,cx),Math.max(ax,bx,cx),Math.min(az,bz,cz),Math.max(az,bz,cz),(x,z)=>{
      const px=x-ax,pz=z-az,u=(px*acz-pz*acx)/det,v=(abx*pz-abz*px)/det;
      return u>=-1e-5&&v>=-1e-5&&u+v<=1.00001?ay+u*(by-ay)+v*(cy-ay):-Infinity;
    });
  }
}
function pisoPorto(x,z,base){
  const local=PISOS_PORTO.get(Math.floor(x/PISO_CELULA)+','+Math.floor(z/PISO_CELULA));
  if(!local)return base;
  let y=base;
  for(const p of local){
    if(x>=p.minX-1e-6&&x<=p.maxX+1e-6&&z>=p.minZ-1e-6&&z<=p.maxZ+1e-6)
      y=Math.max(y,p.altura(x,z));
  }
  return y;
}
function ruaNaturalBase(x,z,base){
  const cx=BLOCKC[Math.round((x+112)/56)],cz=BLOCKC[Math.round((z+112)/56)];
  const edge=Math.max(Math.abs(x-cx),Math.abs(z-cz));
  if(edge<=20&&RUAS_LOTES.has(cx+','+cz))return .011;
  if(x<-120&&x>-205&&z>VZ-107&&z<VZ+15){
    const west=clamp((x+205)/19,0,1),east=clamp((-120-x)/32,0,1);
    const rise=clamp((VZ+5-z)*.117,0,11.8);
    return Math.max(base,rise*west*east);
  }
  return base;
}
function ruaBase(x,z,base){
  base=ruaNaturalBase(x,z,base);
  if(z>-4000&&z<4000&&x<2500)return pisoPorto(x,z,base);
  const p=ruaNear(x,z);if(!p)return base;
  const half=p.road.width/2;
  if(p.dist<=half||(p.road.end&&p.dist<p.road.width*.72&&p.atEnd))return p.y;
  const verge=p.road.map==='porto'?1.75:6;
  const t=clamp((p.dist-half)/verge,0,1);
  const edge=p.road.kind==='asfalto'?0.075:0;
  return lerp(p.y+edge*Math.min(1,(p.dist-half)/.8),base,t*t*(3-2*t));
}

function ruasPlan(){
  // Quadras comuns em vários setores. Cada uma conserva os acessos às avenidas.
  const plans=[
    [112,-56,0,'Travessa do Mercado'],[56,-56,4,'Rua das Oficinas'],
    [-112,0,2,'Beco do Cajueiro'],[-56,0,3,'Travessa das Mangueiras'],
    [0,0,0,'Rua dos Azulejos'],[112,56,1,'Travessa do Pescador'],
    [-56,112,2,'Viela da Pedreira'],[0,112,3,'Rua da Caixa-d’Água'],
    [56,56,2,'Beco do Campinho']
  ];
  for(const [cx,cz,style,name] of plans){
    const key=BLOCKC.indexOf(cx)+','+BLOCKC.indexOf(cz);
    if(SPECIAL[key]||PARKS[key])continue;
    const flip=style%2?-1:1;
    const pt=([u,v,h])=>style%2?[cx+v,cz+u*flip,h]:[cx+u*flip,cz+v,h];
    const one=style<2||style===4,dead=style===2;
    const coords=style===4?[[-28,-15,0],[-17,-15,.14],[-7,-11,.38],[3,-7,.62],[15,-5,.46],[22,-5,.14],[28,-5,0]]:dead?[[-28,-5,0],[-17,-5,.14],[-6,-1,.32],[4,2,.43],[9,8,.47]]
      :[[-28,-5,0],[-17,-5,.14],[-7,-3,.38],[3,3,.62],[14,5,.46],[21,5,.14],[28,5,0]];
    const r=ruaAdd('porto',name,dead?'terra':'asfalto',dead?5.6:one?6.2:8,coords.map(pt),{oneway:one,end:dead});
    RUAS_LOTES.set(cx+','+cz,r);
  }

  const add=(map,name,kind,width,coords,options)=>ruaAdd(map,name,kind,width,coords,options);
  const hidden={hidden:true,backbone:true},main={backbone:true};
  const vilaMain=[-148,-124,-88,0,84,126];
  vilaMain.slice(1).forEach((x,i)=>add('vila','Rua principal','asfalto',12,[[vilaMain[i],20],[x,20]],i===0||i===4?main:hidden));
  add('vila','Rua da Escadaria','asfalto',10,[[0,-37],[0,20]],hidden);
  add('vila','Rua da Escadaria','asfalto',10,[[0,20],[0,66]],hidden);
  add('vila','Ladeira do Cruzeiro','asfalto',7,[[-148,20],[-151,1,.4],[-162,-13,2],[-177,-22,3.6],[-187,-36,5.3],[-184,-51,7],[-174,-62,8.5]],{oneway:true});
  add('vila','Descida da Bica','terra',7,[[-174,-62,8.5],[-165,-72,9.2],[-151,-66,7.6],[-144,-52,5.8],[-140,-33,3.4],[-129,-17,1.4],[-124,-4,.2],[-124,20]],{oneway:true});
  add('vila','Viela do Mirante','terra',6,[[-174,-62,8.5],[-183,-71,9.4],[-190,-82,10.6],[-184,-93,11.4]],{end:true});
  add('vila','Rua do Campo','asfalto',7,[[126,20],[131,4],[140,-10,.7],[143,-27,1.4],[136,-45,2.4],[150,-65,4.2],[154,-84,5.1]],{end:true});
  add('vila','Baixada da Feira','terra',7,[[0,66],[11,75,.45],[34,79,.6],[58,89,1.4],[84,81,.8],[111,75,.45],[125,58,.2],[126,37],[126,20]]);
  add('vila','Beco da Caixa-d’Água','terra',5.4,[[0,66],[-15,79,.6],[-42,83,.8],[-64,93,1.6],[-89,91,2.3]],{end:true});

  const sertMain=[-145,-138,-115,-60,60,135,147];
  sertMain.slice(1).forEach((x,i)=>add('sertao','Rua da Matriz','terra',10,[[sertMain[i],0],[x,0]],hidden));
  add('sertao','Acesso ao Cruzeiro','terra',10,[[-115,0],[-115,-39]],hidden);
  add('sertao','Estrada da Mina','terra',10,[[-60,0],[-60,53]],hidden);
  add('sertao','Estrada da Fazenda','terra',10,[[60,0],[60,-26]],hidden);
  add('sertao','Estrada da Fazenda','terra',10,[[60,-26],[60,-89]],hidden);
  add('sertao','Rua do Açude','asfalto',7,[[-138,0],[-142,-12,.25],[-134,-24,.7],[-122,-29,.45],[-115,-39]],{oneway:true});
  add('sertao','Subida do Cruzeiro','terra',7,[[-115,-39],[-110,-52,1.3],[-98,-63,2.8],[-88,-80,4.7],[-69,-86,5.8]],{end:true});
  add('sertao','Estrada do Riacho','terra',8,[[60,-26],[73,-30,.6],[94,-35,1],[113,-29,.85],[134,-26,.65],[144,-17,.3],[135,0]]);
  add('sertao','Estrada da Várzea','terra',8,[[-60,53],[-76,46,.5],[-94,53,1.1],[-111,67,1.7],[-137,64,2.8]],{end:true});
  add('sertao','Rua da Cerâmica','asfalto',7,[[135,0],[138,10,.15],[141,20,.35],[139,32,.6]],{end:true});
}

function ruaSurface(x,z){
  const p=ruaNear(x,z);
  if(p&&p.dist<p.road.width/2+0.5)return p.road.kind;
  if(regionOf(x,z)==='sertao'&&Math.abs(x)<148&&Math.abs(z-SZ)<98)return 'terra';
  return 'asfalto';
}
function ruaFrame(road,i){
  const p=road.points[i],a=road.points[Math.max(0,i-1)],b=road.points[Math.min(road.points.length-1,i+1)];
  const len=Math.hypot(b.x-a.x,b.z-a.z);
  return {p,tx:(b.x-a.x)/len,tz:(b.z-a.z)/len};
}
// Altura da pista de outra rua neste ponto, se houver: o acostamento mergulha por baixo dela em vez de atravessar o asfalto.
function ruaPistaDeOutra(road,x,z){
  let y=null;
  for(const r of RUAS[road.map]){
    if(r===road)continue;
    for(let i=1;i<r.points.length;i++){
      const a=r.points[i-1],b=r.points[i],dx=b.x-a.x,dz=b.z-a.z,t=ruaProject(x,z,a,dx,dz,dx*dx+dz*dz);
      if(Math.hypot(x-a.x-t*dx,z-a.z-t*dz)<r.width/2+.3){const h=lerp(a.y,b.y,t);y=y==null?h:Math.min(y,h);}
    }
  }
  return y;
}
function ruaRibbon(road,group,mat,side=0,shoulder){
  const vertices=[],uv=[],index=[],outer=[],half=road.width/2,steps=road.points.length;
  const band=road.map==='porto'?1.75:6;
  // Cada tipo de rua tem sua altura: num cruzamento, duas pistas na mesma altura piscam.
  const nivel=road.map==='porto'||road.backbone?.026:road.kind==='asfalto'?.022:.018;
  const offsets=side<0?[-half-band,-half-.8,-half]:side>0?[half,half+.8,half+band]:[-half,-half/3,half/3,half];
  for(let i=0;i<steps;i++){
    const {p,tx,tz}=ruaFrame(road,i);
    for(let j=0;j<offsets.length;j++){
      const offset=offsets[j],x=p.x-tz*offset,z=p.z+tx*offset;
      const edge=Math.abs(offset)-half;
      const base=ruaNaturalBase(x,z,TERR.original(x,z));
      const curb=road.kind==='asfalto'?.075:0;
      const blend=clamp(edge/band,0,1);
      let y=side?lerp(p.y+Math.min(1,edge/.8)*curb,base,blend*blend*(3-2*blend))+(edge<.01&&road.map!=='porto'?nivel:.008):p.y+nivel;   // o acostamento encosta na pista, sem fresta
      if(side&&road.map!=='porto'){const outra=ruaPistaDeOutra(road,x,z);if(outra!=null)y=Math.min(y,outra-.03);}
      vertices.push(x,y,z);uv.push(offset/4,i*road.size/(steps-1)/5);
      if(i&&j){
        const q=i*offsets.length+j,r=q-offsets.length;
        const faces=shoulder&&j===(side<0?1:2)?outer:index;
        faces.push(r-1,q,q-1,r-1,r,q);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setIndex(outer.length?index.concat(outer):index);
  if(shoulder){geo.addGroup(0,index.length,0);geo.addGroup(index.length,outer.length,1);}
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,shoulder?[mat,shoulder]:mat);mesh.receiveShadow=true;superficiePorto(mesh);group.add(mesh);
  if(road.map==='porto')registrarPisoPoligonal(geo);
}
function ruaSign(group,road,i,side,label,bg,reverse=false){
  const {p,tx,tz}=ruaFrame(road,i),offset=side*(road.width/2+0.95);
  const x=p.x-tz*offset,z=p.z+tx*offset,y=TERR.base(x,z);
  const yaw=Math.atan2(reverse?tx:-tx,reverse?tz:-tz);
  addMesh(G(.08,2.1,.08),MAT.post,x,y+1.05,z,true,true,group);
  signPlane(group,label,label.length>12?2.25:1.7,.55,x+Math.sin(yaw)*.065,y+2.05,z+Math.cos(yaw)*.065,yaw,bg,'#fff');// 6,5 cm à frente do poste: o poste não corta as letras
  colliders.push(aabb(x,z,.12));
}
function ruaSidewalks(group){
  for(const key of RUAS_LOTES.keys()){
    const [x,z]=key.split(',').map(Number);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const meio=20-CALCADA.LARGURA/2;
      for(let i=-19.5;i<=19.5;i+=1){
        if(dz&&Math.abs(i)>LOTE)continue;// a esquina já veio dos lados leste e oeste
        const u=x+dx*meio-dz*i,v=z+dz*meio+dx*i;
        if(ruaReserva(u,v,.8))continue;
        const w=Math.abs(dx)?CALCADA.LARGURA:1.01,d=Math.abs(dz)?CALCADA.LARGURA:1.01;
        instSurface(MAT.sidewalk,u,.078,v,w,.15,d,false);
        registrarPisoPorto(u-w/2,u+w/2,v-d/2,v+d/2,()=>.153);
      }
    }
  }
}
function ruaCircle(group,road,material){
  const p=road.points[road.points.length-1],radius=road.width*.72;
  const geo=new THREE.CircleGeometry(radius,24).rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo,material);m.position.set(p.x,p.y+.022,p.z);m.receiveShadow=true;superficiePorto(m);group.add(m);
  if(road.map==='porto')registrarPisoPoligonal(geo,p.x,m.position.y,p.z);
  const {tx,tz}=ruaFrame(road,road.points.length-1);
  for(const side of [-2.4,-1.2,0,1.2,2.4]){
    const x=p.x+tx*(radius+.55)-tz*side,z=p.z+tz*(radius+.55)+tx*side;
    const y=TERR.base(x,z);
    inst(MAT.stone,x,y+.37,z,.31,.74,.31);
    colliders.push(aabb(x,z,.17));
  }
}
// Casas das ruas locais de Vila usam um atlas de dois pavimentos/um pavimento
// por paleta. O acesso real (a placa de madeira já existente) não recebe janela
// nem porta falsa sobreposta. Mesma malha, mesmos vértices e um só material.
const ruaVilaPinturas=new Map();
function ruaVilaCasaArte(geo,mi,w,h,d,fx,fz){
  const two=h>3,key=mi+':'+Number(two);
  let mat=ruaVilaPinturas.get(key);
  if(!mat){
    const old=Math.random;let sr=(0x52d483+mi*1337+(two?47:0))>>>0;
    const R=()=>((sr=(Math.imul(sr,1664525)+1013904223)>>>0)/4294967296);
    Math.random=R;
    try {
      const C=64,H=128,canvas=makeCanvas(C*2,H),g=canvas.getContext('2d');
      const colors=[['#be9296','#835b60','#dfb4b1'],['#cbb575','#927645','#e4d1a1'],['#86a9b6','#516e79','#bed3d8'],['#8fa98a','#576e58','#c2d0ad'],['#ce9566','#935f43','#e6b78f'],['#cec8bb','#8e877b','#e3dac8'],['#ad95b5','#786b85','#ccb7ce'],['#be8171','#885349','#d9a590'],['#ac785b','#784b3c','#c89576'],['#a16e57','#73473d','#bd9074']];
      const [paint,dark,light]=colors[mi],floor=two?64:128;
      for(let side=0;side<2;side++){
        const ox=side*C,rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(ox+x,y,w,h);};
        g.save();g.beginPath();g.rect(ox,0,C,H);g.clip();rect(0,0,C,H,paint);
        for(let i=0;i<180;i++){g.globalAlpha=.15;rect(R()*C|0,R()*H|0,1+(R()*3|0),1+(R()*2|0),i%2?light:dark);}
        g.globalAlpha=1;
        if(mi>=8){g.globalAlpha=.38;for(let y=0;y<H;y+=two?6:12){rect(0,y,C,1,dark);for(let x=(y%(two?12:24)?0:5);x<C;x+=10)rect(x,y,1,two?6:12,dark);}g.globalAlpha=1;}
        rect(0,0,C,3,dark);rect(0,H-5,C,5,dark);if(two)rect(0,64,C,3,dark);
        const win=(x,y,width,height)=>{rect(x-1,y-1,width+2,height+2,light);rect(x,y,width,height,'#354646');rect(x+1,y+2,width-2,height-4,'#536b6e');rect(x+2,y+5,width-4,2,'#a4b9b6');rect(x+Math.floor(width/2),y+2,1,height-4,light);rect(x-2,y+height+1,width+4,2,dark);if(mi%3===0)for(let xx=x+4;xx<x+width-1;xx+=4)rect(xx,y+2,1,height-3,'#293a3c');};
        for(let j=0;j<(two?2:1);j++){
          const y=j*floor+Math.floor(floor*.27),height=Math.round(floor*.36);
          // A faixa central inferior na frente é reboco livre para a porta real.
          if(side===0&&j===(two?1:0)){win(5,y,16,height);win(43,y,16,height);}
          else if(side===0){win(8,y,19,height);win(37,y,19,height);}
          else {win(22,y,20,height);}
        }
        g.restore();
      }
      const tex=toTex(canvas);tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.minFilter=THREE.NearestMipmapLinearFilter;tex.anisotropy=1;
      mat=new THREE.MeshLambertMaterial({map:tex});ruaVilaPinturas.set(key,mat);
    }finally{Math.random=old;}
  }
  const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++){
    const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),front=nx*fx+nz*fz>.99;
    const u=Math.abs(nx)>.5?(p.getZ(i)/d+.5):p.getX(i)/w+.5,v=Math.abs(ny)>.5?(p.getZ(i)/d+.5):p.getY(i)/h+.5;
    // Meio pixel de margem evita amostrar a célula vizinha na borda.
    uv.setXY(i,((front?0:64)+.5+u*63)/128,(.5+v*127)/128);
  }
  return mat;
}
// O açude (js/sea.js) só é construído depois das ruas, então ainda não há colisão dele aqui.
function ruaNoAcude(box){
  const x=clamp(ACUDE.x,box.minX,box.maxX),z=clamp(ACZ(),box.minZ,box.maxZ);
  return Math.hypot(x-ACUDE.x,z-ACZ())<ACUDE.r+3;
}
function ruaHouses(road,group){
  if(road.backbone)return;
  const random=terrRand(8201+road.seed*41+MAPS[road.map].oz);
  const ruaRect=road.map==='porto'?buildRects:road.map==='vila'?vilaRects:sertRects;
  // Em Porto as casas ficam entre uma calçada e outra da quadra: quatro por lado, a cada 7 m.
  const porto=road.map==='porto';
  const lojas=porto?frentesConcessionarias():[];
  for(let i=porto?13:8;i<road.points.length-7;i+=porto?5:8){
    const {p,tx,tz}=ruaFrame(road,i);
    for(const side of [-1,1]){
      const w=4.2+random()*2.2,d=4.5+random()*2,offset=side*(road.width/2+4.1+d/2);
      let x=p.x-tz*offset,z=p.z+tx*offset;const b=boundFor(x,z);
      if(!b||x-w/2<b.minX||x+w/2>b.maxX||z-d/2<b.minZ||z+d/2>b.maxZ)continue;
      if(road.map==='porto'){
        const cx=BLOCKC[Math.round((x+112)/56)],cz=BLOCKC[Math.round((z+112)/56)];
        if(RUAS_LOTES.get(cx+','+cz)!==road||Math.abs(x-cx)+w/2>19||Math.abs(z-cz)+d/2>19)continue;
        x=clamp(x,cx-LOTE+w/2,cx+LOTE-w/2);z=clamp(z,cz-LOTE+d/2,cz+LOTE-d/2);// a casa da ponta entra no lote e deixa a calçada livre
      }
      const box={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2};
      if(colliders.some(c=>box.minX<c.maxX+.8&&box.maxX>c.minX-.8&&box.minZ<c.maxZ+.8&&box.maxZ>c.minZ-.8))continue;
      const corners=[[box.minX,box.minZ],[box.minX,box.maxZ],[box.maxX,box.minZ],[box.maxX,box.maxZ]];
      if(road.map==='sertao'&&ruaNoAcude(box))continue;
      // As ruas antigas de São Bento não estão em ruaReserva: sem isto a casa invadia a Estrada da Mina.
      if(road.map==='sertao'&&corners.some(([a,b])=>[-CALCADA.LIVRE,CALCADA.LIVRE].some(m=>trafficRoad(a+m,b)||trafficRoad(a,b+m))))continue;
      if(lojas.some(([a,b,c,e])=>box.minX<a+c+.8&&box.maxX>a-.8&&box.minZ<b+e+.8&&box.maxZ>b-2))continue;
      if(corners.some(([a,b])=>ruaReserva(a,b,1.8)||(road.map==='porto'&&isRoad(a,b))))continue;
      const levels=corners.map(([a,b])=>TERR.base(a,b)),floor=Math.max(...levels),foot=Math.min(...levels);
      if(floor-foot>2.5)continue;
      const height=2.8+(road.map!=='sertao'&&random()<.35?2.65:0);
      const mats=road.map==='sertao'?COLMATS:FAVMATS,mi=Math.floor(random()*mats.length);
      const geo=worldBox(w,height,d,3);
      const facing=Math.abs(tx)>Math.abs(tz)?[0,-Math.sign(tx)*side]:[Math.sign(tz)*side,0];
      const [fx,fz]=facing,yaw=Math.atan2(fx,fz);
      // A casa inteira gira em torno do mesmo ponto. Sem isso, a porta girava sozinha e ficava dentro da parede ou solta no ar.
      const montar=()=>{
        const wall=solidAdd(group,geo,road.map==='vila'?ruaVilaCasaArte(geo,mi,w,height,d,fx,fz):mats[mi],x,floor+height/2,z);
        if(road.map==='vila')wall.name='Vila: casa de rua pintada';
        if(floor-foot>.08)addMesh(G(w,floor-foot,d),MAT.stone,x,(floor+foot)/2,z,false,true,group);
        const roof=road.map==='vila'&&random()<.4?LAJE:M(0xa74e38,'telha');
        inst(roof,x,floor+height+.14,z,w+.38,.28,d+.38);
        if(road.map!=='sertao'&&random()<.6)inst(CAIXA,x+w*.22,floor+height+.62,z,1.05,.75,1.05);
        const porta=objetoComAncoraPorto(plane(group,.95,2.05,M(0x684c3a,'trunk'),x+fx*(w/2+.025),floor+1.025,z+fz*(d/2+.025),yaw));
        porta.name='Porta de casa de rua';porta.userData.parede=wall;
      };
      if(road.map==='porto')comAncoraPorto(x,z,montar);else montar();
      if(road.map==='porto')ocuparLote(box.minX,box.minZ,w,d);else colliders.push(box);ruaRect.push([box.minX,box.minZ,w,d,floor]);
    }
  }
}
function ruaArrows(road,group){
  const outline=[[-1.55,-.18],[.35,-.18],[.35,-.48],[1.35,0],[.35,.48],[.35,.18],[-1.55,.18]];
  const shape=outline.map(([x,z])=>new THREE.Vector2(x,z));
  const triangles=THREE.ShapeUtils.triangulateShape(shape,[]).flat().reverse();
  const positions=[],indices=[];
  for(let i=18;i<road.points.length-9;i+=23){
    const {p,tx,tz}=ruaFrame(road,i);
    const start=positions.length/3;
    for(const [forward,side] of outline){
      const x=p.x+tx*forward-tz*side,z=p.z+tz*forward+tx*side;
      positions.push(x,TERR.base(x,z)+.053,z);
    }
    indices.push(...triangles.map(j=>j+start));
  }
  if(!indices.length)return;
  const geo=new THREE.BufferGeometry();geo.setIndex(indices);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
  const markings=new THREE.Mesh(geo,MAT.white);markings.receiveShadow=true;superficiePorto(markings);group.add(markings);
}

function ruaDetails(road,group){
  const posts=[];
  for(let i=12;i<road.points.length-6;i+=road.map==='porto'?9:13){
    const {p,tx,tz}=ruaFrame(road,i),half=road.width/2;
    const x=p.x+tz*(half+1.95),z=p.z-tx*(half+1.95);
    if((road.map==='vila'&&!posteForaPista(x,z,.30))||ruaReserva(x,z,.9)||colliders.some(b=>x>b.minX-.3&&x<b.maxX+.3&&z>b.minZ-.3&&z<b.maxZ+.3))continue;
    const y=TERR.base(x,z),wood=road.kind==='terra';
    inst(wood?M(0x77634e,'trunk'):MAT.post,x,y+2.2,z,.13,4.4,.13);
    inst(MAT.post,x-tz*.45,y+4.23,z+tx*.45,.95,.075,.08,true,Math.atan2(-tx,-tz));
    inst(MAT.lamp,x-tz*.85,y+4.16,z+tx*.85,.27,.13,.31);
    posts.push([x,y+3.9,z]);
    colliders.push(aabb(x,z,.13));
    if(wood){
      const side=half-.2,u=p.x-tz*side,v=p.z+tx*side;
      inst(M(0x776a57,'stone'),u,TERR.base(u,v)+.056,v,.45,.13,.26,false);
    }
  }
  const segments=[];
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],b=posts[i];
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2-.42,(a[2]+b[2])/2];
    segments.push([...a,...mid],[...mid,...b]);
  }
  if(segments.length)wires(group,segments,0x292621);
}

function ruaVilaHillside(){
  const group=mapGroups.vila;
  const geo=new THREE.PlaneGeometry(86,125,76,108).rotateX(-Math.PI/2);
  const p=geo.attributes.position,colors=[];
  const grass=new THREE.Color(0x806d49),soil=new THREE.Color(0xbb9c76),col=new THREE.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)-163,z=p.getZ(i)+VZ-44;
    const road=ruaNear(x,z);
    const y=ruaBase(x,z,0)-(road&&road.dist<road.road.width/2+5.9?.15:.025);
    p.setXYZ(i,x,y,z);
    const blend=road&&road.dist<road.road.width/2+2?1:.3+Math.sin(x*.24+Math.cos(z*.16))*.19;
    col.copy(grass).lerp(soil,blend);colors.push(col.r,col.g,col.b);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const ground=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:TEX.terra2,vertexColors:true}));
  ground.receiveShadow=true;superficiePorto(ground);group.add(ground);
}

function ruasBuild(){
  ruaVilaHillside();
  ruaSidewalks(portoGroup);
  const asphalt=M(0xd1d1d4,'asphalt'),dirt=M(0xe6d1b6,'terra2');
  const verge=M(0xbdb5a9,'sidewalk');
  for(const map of Object.keys(RUAS)){
    const group=map==='porto'?portoGroup:mapGroups[map];
    for(const road of RUAS[map]){
      if(road.hidden)continue;
      const gravel=road.kind==='terra',mat=gravel?dirt:asphalt;
      for(const side of [-1,1])ruaRibbon(road,group,gravel?dirt:verge,side,!gravel&&road.map!=='porto'?dirt:null);
      ruaRibbon(road,group,mat);
      if(road.end)ruaCircle(group,road,mat);
      if(!road.backbone){
        const start=Math.min(7,road.points.length-4);
        ruaSign(group,road,start,1,road.oneway?'MÃO ÚNICA':road.end?'SEM SAÍDA':road.name,road.oneway?'#202020':'#1c5368');
        if(road.oneway){
          ruaSign(group,road,road.points.length-7,-1,'CONTRAMÃO','#a42527',true);
          if(!gravel)ruaArrows(road,group);
        }
        ruaHouses(road,group);
        ruaDetails(road,group);
      }
    }
    flushInst(group);
  }
}
function ruasMaps(){
  for(const map of Object.keys(RUAS)){
    const {c,x0,z0}=MAPC[map],g=c.getContext('2d');
    g.save();g.lineCap=g.lineJoin='round';
    for(const r of RUAS[map]){
      if(r.hidden)continue;
      g.beginPath();
      r.points.forEach((p,i)=>g[i?'lineTo':'moveTo']((p.x-x0)*MAP_S,(p.z-z0)*MAP_S));
      g.lineWidth=(r.width+2)*MAP_S;g.strokeStyle=r.kind==='terra'?'#87674e':'#b1aaa1';g.stroke();
      g.lineWidth=r.width*MAP_S;g.strokeStyle=r.kind==='terra'?'#c19468':'#313139';g.stroke();
      if(r.oneway){
        const {p,tx,tz}=ruaFrame(r,Math.floor(r.points.length/2));
        g.save();g.translate((p.x-x0)*MAP_S,(p.z-z0)*MAP_S);g.rotate(Math.atan2(tz,tx));
        g.fillStyle='#fff';g.beginPath();g.moveTo(4,0);g.lineTo(-3,-2.5);g.lineTo(-3,2.5);g.fill();g.restore();
      }
    }
    g.restore();
  }
}

const ruasDrawMap=buildMapCanvases;
buildMapCanvases=function(){ruasDrawMap();ruasMaps();};

const terrenoAnterior=TERR.base;
TERR.base=function(x,z){return ruaBase(x,z,terrenoAnterior(x,z));};

const RUAS_GRAFOS={};
function ruasGraph(){
  const entry=RUAS.porto.slice();
  const done=new Set();
  NODES.forEach((a,i)=>{
    for(const j of a.n){
      const b=NODES[j],key=[Math.min(i,j),Math.max(i,j)].join(',');
      if(done.has(key))continue;done.add(key);
      const stops=[a,b],along=a.x===b.x?'z':'x',cross=along==='z'?'x':'z';
      for(const local of entry){
        for(const p of [local.points[0],local.points[local.points.length-1]]){
          if(p[cross]===a[cross]&&(p[along]-a[along])*(p[along]-b[along])<0)stops.push(p);
        }
      }
      stops.sort((p,q)=>(p[along]-q[along])*Math.sign(b[along]-a[along]));
      for(let n=1;n<stops.length;n++){
        const p=stops[n-1],q=stops[n];
        if(ruaKey(p)===ruaKey(q))continue;
        ruaAdd('porto','Via principal','asfalto',RW,[[p.x,p.z],[q.x,q.z]],{hidden:true,backbone:true,oneway:!b.n.includes(i)});
      }
    }
  });
  for(const [map,roads] of Object.entries(RUAS)){
    const graph=new Map();RUAS_GRAFOS[map]=graph;
    const add=(a,b,road,dir)=>{
      if(!graph.has(a))graph.set(a,[]);
      if(!graph.has(b))graph.set(b,[]);
      graph.get(a).push({next:b,road,dir});
    };
    for(const r of roads){
      add(r.from,r.to,r,1);
      if(!r.oneway)add(r.to,r.from,r,-1);
    }
  }
}
function ruaSnap(point,roads){
  let best=null,dist=Infinity;
  for(const road of roads){
    const points=road.points;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z;
      const t=ruaProject(point.x,point.z,a,dx,dz,dx*dx+dz*dz);
      const x=a.x+t*dx,z=a.z+t*dz,d=(x-point.x)**2+(z-point.z)**2;
      if(d<dist){dist=d;best={road,at:i-1+t,x,z};}
    }
  }
  best.distance=Math.sqrt(dist);
  return best;
}
function ruaSlice(road,a,b,lane=0){
  const sign=b>=a?1:-1,points=road.points;
  function at(i){
    const lo=Math.floor(i),hi=Math.min(points.length-1,lo+1),t=i-lo;
    const A=ruaFrame(road,lo),B=ruaFrame(road,hi);
    return {x:lerp(A.p.x,B.p.x,t)-lerp(A.tz,B.tz,t)*lane*sign,
      z:lerp(A.p.z,B.p.z,t)+lerp(A.tx,B.tx,t)*lane*sign};
  }
  const out=[at(a)];
  for(let i=sign>0?Math.floor(a)+1:Math.ceil(a)-1;sign*(b-i)>0;i+=sign){
    if(i%2===0)out.push(at(i));
  }
  if(a!==b)out.push(at(b));
  return out;
}
function ruaGraphPath(graph,from,to,avoid){
  const todo=[[from,0]],best=new Map([[from,0]]),came=new Map();
  while(todo.length){
    todo.sort((a,b)=>b[1]-a[1]);
    const [node,cost]=todo.pop();
    if(cost!==best.get(node))continue;
    if(node===to){
      const path=[];let key=node;
      while(came.has(key)){const step=came.get(key);path.push(step.arc);key=step.prev;}
      return {cost,path:path.reverse()};
    }
    for(const arc of graph.get(node)||[]){
      if(arc.road===avoid)continue;
      const next=cost+arc.road.size*(arc.road.kind==='terra'?1.14:1);
      if(next>=(best.get(arc.next)??Infinity))continue;
      best.set(arc.next,next);came.set(arc.next,{prev:node,arc});todo.push([arc.next,next]);
    }
  }
  return null;
}
function ruaFinish(arc,lane=0){
  const end=arc.road.points.length-1;
  return ruaSlice(arc.road,arc.dir>0?0:end,arc.dir>0?end:0,lane);
}
function ruaConnect(a,b,graph){
  const A=a.road,B=b.road,E=A.points.length-1,F=B.points.length-1;
  if(A===B&&(!A.oneway||a.at<=b.at))return ruaSlice(A,a.at,b.at);
  const starts=[[A.to,E]],ends=[[B.from,0]];
  if(!A.oneway)starts.push([A.from,0]);
  if(!B.oneway)ends.push([B.to,F]);
  let best=null;
  for(const [from,i] of starts)for(const [to,j] of ends){
    const middle=ruaGraphPath(graph,from,to);
    if(!middle)continue;
    const cost=middle.cost+Math.abs(i-a.at)*A.size/E+Math.abs(j-b.at)*B.size/F;
    if(!best||cost<best.cost)best={cost,i,j,middle};
  }
  if(!best)return null;
  return ruaSlice(A,a.at,best.i).concat(best.middle.path.flatMap(arc=>ruaFinish(arc)),ruaSlice(B,best.j,b.at));
}
const routeBeforeRuas=routePoints;
routePoints=function(from,to){
  const map=regionOf(from.x,from.z);
  if(map!==regionOf(to.x,to.z)||!RUAS_GRAFOS[map])return routeBeforeRuas(from,to);
  if(map==='porto'&&(ladIn(from.x,from.z)||ladIn(to.x,to.z)||avIn(from.x,from.z)||avIn(to.x,to.z))){
    const startSpecial=ladIn(from.x,from.z)||avIn(from.x,from.z);
    const endSpecial=ladIn(to.x,to.z)||avIn(to.x,to.z);
    if(startSpecial&&endSpecial)return routeBeforeRuas(from,to);
    const outer=startSpecial?from:to,inner=startSpecial?to:from;
    const snap=ruaSnap(inner,RUAS.porto);
    if(snap.road.backbone)return routeBeforeRuas(from,to);
    const native=routeBeforeRuas(inner,outer),anchor=native.find(p=>NODES.some(n=>n.x===p.x&&n.z===p.z));
    if(!anchor)return routeBeforeRuas(from,to);
    return startSpecial?routeBeforeRuas(from,anchor).concat(routePoints(anchor,to))
      :routePoints(from,anchor).concat(routeBeforeRuas(anchor,to));
  }
  const a=ruaSnap(from,RUAS[map]),b=ruaSnap(to,RUAS[map]);
  if(map==='porto'&&a.road.backbone&&b.road.backbone)return routeBeforeRuas(from,to);
  const route=ruaConnect(a,b,RUAS_GRAFOS[map]);
  return route?[from,...route,to]:routeBeforeRuas(from,to);
};

// Proveniência efêmera: preserva o array, as poses e o esquema de save.
// Expira junto com a rota e distingue arcos iguais em locais diferentes.
const RUAS_LOOP_STEPS=new WeakMap();
function ruaTrafficOffset(road){return road.oneway?0:road.backbone&&road.map==='porto'?LANE:1.45;}
function ruaTrafficLoop(arcs){
  const ambientDefaults=typeof Marco9Ambient!=='undefined'&&Marco9Ambient.enabled&&arcs[0]?.road.map==='sertao'&&arcs.map(({road,dir})=>{
    const n=road.points.length-1,t=Math.min(n/4,5.5*n/road.size);
    return dir>0?[t,n-t]:[n-t,t];
  });
  const ambientPlans=ambientDefaults?Marco9Ambient.plans(arcs,ambientDefaults):null;
  const legs=arcs.map(({road,dir},i)=>{
    const last=road.points.length-1;
    const trim=Math.min(last/4,5.5*last/road.size);
    const lane=ruaTrafficOffset(road);
    return {
      full:ruaSlice(road,dir>0?0:last,dir>0?last:0,lane),
      trimmed:ruaSlice(road,ambientPlans?.starts[i]??(dir>0?trim:last-trim),ambientPlans?.ends[i]??(dir>0?last-trim:trim),lane)
    };
  });
  const steps=[];
  let offset=0;
  const route=legs.flatMap((leg,i)=>{
    const next=legs[(i+1)%legs.length];
    const a=leg.trimmed.at(-1),b=leg.full.at(-1),c=next.full[0],d=next.trimmed[0];
    // Une as duas faixas na direção de cada via, sem dirigir até o eixo e voltar.
    const ambientTurn=ambientPlans?.turns[i];
    const turn=ambientTurn??[];
    if(!ambientTurn)for(const t of [.25,.5,.75,1]){
      const u=1-t;
      turn.push({
        x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,
        z:u*u*u*a.z+3*u*u*t*b.z+3*u*t*t*c.z+t*t*t*d.z,
        turn:true
      });
    }
    const run=leg.trimmed.slice(1);
    steps.push({inArc:arcs[i],outArc:arcs[(i+1)%arcs.length],start:offset,turn:offset+run.length,end:offset+run.length+turn.length,
      ...(ambientTurn?{ambientProof:ambientPlans.ids[i]}:{})});
    offset+=run.length+turn.length;
    return run.concat(turn);
  });
  RUAS_LOOP_STEPS.set(route,steps);
  return route;
}

function ruasTraffic(){
  if(!(typeof Marco9Ambient!=='undefined'&&Marco9Ambient.enabled&&RUAS_GRAFOS.sertao))ruasGraph();
  const names={porto:['Travessa do Mercado','Rua das Oficinas','Travessa das Mangueiras'],
    vila:['Ladeira do Cruzeiro','Baixada da Feira'],sertao:['Rua do Açude','Estrada do Riacho']};
  for(const [map,choices] of Object.entries(names)){
    for(const name of choices){
      const road=RUAS[map].find(r=>r.name===name);if(!road)continue;
      const loop=ruaGraphPath(RUAS_GRAFOS[map],road.to,road.from,road);
      if(!loop)continue;
      const path=ruaTrafficLoop([{road,dir:1},...loop.path]);
      const at=4,a=path[at],b=path[at+1];
      if(!freeSpot(a.x,a.z,5))continue;
      const v=spawnVehicle({x:a.x,z:a.z,heading:Math.atan2(a.x-b.x,a.z-b.z),
        mode:'route',type:road.kind==='terra'?'pickup':'popular'});
      v.route=path;v.ri=at+1;v.routeSpeed=7.6;v.ruaLocal=true;
    }
  }
}
const ruasPlaces=bmPlaces;
bmPlaces=function(){
  const places=ruasPlaces();
  for(const r of RUAS[curMap]||[]){
    if(r.backbone)continue;
    const p=r.points[Math.floor(r.points.length*.68)];
    places.push({name:r.name,x:p.x,z:p.z,icon:r.end?'⛔':r.kind==='terra'?'🛤':'🛣',cat:'Lugares'});
  }
  return places;
};
