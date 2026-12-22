'use strict';

// Arte exterior da avenida da Vila Aurora. Não registra portas, sólidos,
// colisores, luzes ou decoração na rotina de simulação. Sem RNG do mundo.
function renderFachadasVila(group, originZ, lots) {
  if (!lots.length) return;
  // Uma textura do quarteirão, com 4 px de margem em cada célula.
  const W=160,H=196,P=4,C=6,R=Math.ceil(lots.length*2/C),CW=W+2*P,CH=H+2*P;
  const atlas=makeCanvas(CW*C,CH*R),ctx=atlas.getContext('2d');
  const colors=[
    ['#e1c49a','#a66944','#f5dcb4','#456c5a','#71604b',0x976746],
    ['#8faeaa','#577c74','#dce5d7','#304e52','#626b64',0x5c7a72],
    ['#d4a28a','#9b6655','#efc3a6','#4f625b','#816253',0xb77760],
    ['#d9cdaf','#847769','#f0e6cc','#42606a','#726557',0x8e7a65],
    ['#aeb8c0','#687f88','#d9dedb','#3a5357','#6a7776',0x64808b],
    ['#d4bd80','#9c744a','#ede0ad','#495e50','#786550',0xb57e54]
  ];
  const positions=[],normal=[],uv=[],detailPositions=[],detailNormals=[],detailColors=[],metadata=[];
  const trimColor=new THREE.Color();
  const relief=(x,y,z,w,h,d,color)=>{
    const geom=G(1,1,1),p=geom.attributes.position,n=geom.attributes.normal;
    trimColor.setHex(color);
    for(const i of geom.index.array){
      detailPositions.push(x+w*p.getX(i),y+h*p.getY(i),z+d*p.getZ(i));
      detailNormals.push(n.getX(i),n.getY(i),n.getZ(i));
      detailColors.push(trimColor.r,trimColor.g,trimColor.b);
    }
  };
  lots.sort((a,b)=>a.x-b.x||a.z-b.z).forEach(({x,z,w,d,floors,face},index)=>{
    const h=floors*3;
    const variant=(index+floors)%3;
    const [paint,dark,light,metal,base,cap]=colors[(index+Math.floor(index/3))%colors.length];
    const ox=index%C*CW+P,oy=Math.floor(index/C)*CH+P;
    const mx=u=>Math.round(u*W/w),my=v=>Math.round(H-v*H/h);
    const rect=(left,bottom,width,height,color)=>{
      ctx.fillStyle=color;
      const a=mx(left),b=my(bottom+height);
      ctx.fillRect(ox+a,oy+b,mx(left+width)-a,my(bottom)-b);
    };
    ctx.save();ctx.beginPath();ctx.rect(ox,oy,W,H);ctx.clip();
    rect(0,0,w,h,paint);
    // Reboco fosco, com pinceladas locais e descascados apenas no rodapé.
    let state=(3911+index*1619)>>>0;
    for(let i=0;i<134;i++){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      ctx.globalAlpha=i%3===0?.16:.23;
      rect((state&255)/255*w,(state>>>24)/255*h,.05+(state>>>19&7)*.034,.028+(state>>>16&3)*.026,i%2===0?light:dark);
    }
    ctx.globalAlpha=1;
    rect(0,0,w,.28,base);
    for(let k=0;k<7;k++){
      const bx=(k*.91+index*.36)%(w-.4);
      rect(bx,.09+(k%3)*.07,.16+(k%2)*.08,.035,dark);
    }
    const opening=(left,bottom,width,height,kind)=>{
      rect(left-.08,bottom-.075,width+.16,height+.15,light);
      rect(left,bottom,width,height,'#363b3b');
      rect(left+.055,bottom+.04,width-.11,height-.095,kind==='porta'?metal:'#556d73');
      if(kind==='grade'){
        for(let t=.14;t<width-.10;t+=.23)rect(left+t,bottom+.08,.037,height-.16,'#2b4042');
      }else if(kind==='vidro'){
        rect(left+.11,bottom+height*.61,width-.22,.055,'#a5b9b7');
        rect(left+.15,bottom+height*.66,width*.48,.115,'#839c9e');
        rect(left+width*.48,bottom+.07,.055,height-.14,light);
      }else{
        rect(left+.14,bottom+.18,width-.28,height-.38,dark);
        rect(left+width-.21,bottom+.98,.078,.042,light);
        rect(left+.21,bottom+height-.54,width-.42,.045,base);
      }
    };
    const doorLeft=variant===0?w*.69:w*.13,doorWidth=variant===2?1.18:1.03;
    opening(doorLeft,0,doorWidth,2.12,'porta');
    const front=(u)=>x+face*(u-w*.5);
    const localZ=z+face*.015;
    const interiorZ=z-face*.17;
    for(let level=0;level<floors;level++){
      const floor=level*3;
      if(level>0)rect(0,floor-.12,w,.14,variant===1?dark:light);
      if(level>0&&variant===1)rect(w*.32,floor+.02,w*.38,2.84,light);
      const windows=level===0?(variant===0?[[w*.18,1.46]]:[[w*.52,variant===1?2.02:1.62]]):
        variant===1?[[w*.34,1.14],[w*.62,1.12]]:[[w*.16,1.25],[w*.63,1.28]];
      for(const [left,width] of windows){
        opening(left,floor+1.04,width,1.17,variant===2?'grade':'vidro');
        relief(front(left+width*.5),floor+.995,localZ-face*.01,width+.25,.085,.10,cap);
      }
    }
    // 1 pavimento: beiral cerâmico escalonado. 2–3: platibanda
    // recuada ou coroamento assimétrico; nunca ocupa a faixa de pedestre.
    if(floors===1){
      relief(x,h+.29,interiorZ,w-.10,.20,.38,0xad6c49);
      relief(x+face*.16,h+.44,z-face*.33,w*.70,.14,.50,0xbb7950);
      if(variant!==1){
        relief(x+face*.18,h+.55,z-face*.66,w*.59,.12,.52,0xa96a49);
        relief(x+face*.19,h+.65,z-face*.92,w*.45,.10,.54,0xb77550);
      }
    }else if(variant===1){
      relief(x,h+.29,z-face*.22,w-.16,.24,.33,cap);
      relief(front(w*.52),h+.49,z-face*.25,w*.45,.16,.36,cap);
    }else{
      relief(front(w*.27),h+.30,z-face*.25,w*.48,.26,.39,cap);
      relief(front(w*.75),h+.23,z-face*.21,w*.45,.13,.32,cap);
    }
    rect(0,h-.15,w,.15,dark);
    ctx.fillStyle=light;ctx.font='bold 9px monospace';ctx.textAlign='left';ctx.textBaseline='bottom';
    ctx.fillText(String(18+2*index).padStart(2,'0'),ox+mx(doorLeft+.05),oy+my(2.30));
    ctx.restore();

    const u0=(ox+.5)/atlas.width,u1=(ox+W-.5)/atlas.width;
    const v0=1-(oy+H-.5)/atlas.height,v1=1-(oy+.5)/atlas.height;
    const a=front(0),b=front(w);
    const quad=(ax,az,bx,bz,nx,nz,s0,t0,s1,t1)=>{
      positions.push(ax,0,az,bx,0,bz,bx,h,bz,ax,0,az,bx,h,bz,ax,h,az);
      uv.push(s0,t0,s1,t0,s1,t1,s0,t0,s1,t1,s0,t1);
      for(let i=0;i<6;i++)normal.push(nx,0,nz);
    };
    quad(a,localZ,b,localZ,0,face,u0,v0,u1,v1);

    // Os três outros lados fecham o lote com o mesmo reboco. Janelas altas
    // são raras aqui, não uma cópia da frente repetida por toda a caixa.
    const si=index+lots.length,sx=si%C*CW+P,sy=Math.floor(si/C)*CH+P;
    const side=(a,b,c,e,color)=>{ctx.fillStyle=color;ctx.fillRect(sx+a,sy+b,c,e);};
    side(0,0,W,H,paint);
    side(0,H-5,W,5,base);
    for(let q=0;q<82;q++){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      ctx.globalAlpha=.20;
      side(state%158,(state>>>8)%192,2+(state>>>22&3),1+(state>>>19&1),q%2?dark:light);
    }
    ctx.globalAlpha=1;
    side(0,0,W,3,dark);
    if(floors>1)for(let j=1;j<floors;j++){
      const level=Math.round(H-j*3*H/h);
      side(0,level,W,2,dark);
      const a=variant===2?96:35,b=level-Math.round(2.16*H/h),height=Math.round(.68*H/h);
      side(a-1,b-1,22,height+2,light);side(a,b,20,height,metal);
      side(a+9,b,2,height,light);
    }
    const su0=(sx+.5)/atlas.width,su1=(sx+W-.5)/atlas.width;
    const sv0=1-(sy+H-.5)/atlas.height,sv1=1-(sy+.5)/atlas.height;
    const backZ=z-face*(d+.015),left=x-w/2-.015,right=x+w/2+.015;
    const near=Math.min(z,backZ),far=Math.max(z,backZ);
    quad(left,near,left,far,-1,0,su0,sv0,su1,sv1);
    quad(right,far,right,near,1,0,su0,sv0,su1,sv1);
    quad(b,backZ,a,backZ,0,-face,su0,sv0,su1,sv1);
    metadata.push({x,z,w,d,h,face,variant});
  });

  const add=(name,p,n,attributes,material)=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    for(const [key,array,arity] of attributes)g.setAttribute(key,new THREE.Float32BufferAttribute(array,arity));
    g.computeBoundingBox();
    const mesh=new THREE.Mesh(g,material);
    mesh.position.z=originZ;mesh.name=name;mesh.receiveShadow=true;
    group.add(mesh);return mesh;
  };
  const tex=toTex(atlas);
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  // NPOT sem mipmap no Three r128/WebGL1. A grade não sangra entre lotes.
  tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  add('Vila: fachadas pintadas',positions,normal,[['uv',uv,2]],new THREE.MeshLambertMaterial({map:tex})).userData.lots=metadata;
  add('Vila: peitoris e coroamentos',detailPositions,detailNormals,[['color',detailColors,3]],new THREE.MeshLambertMaterial({vertexColors:true}));
}

// Casario comum: novas superfícies sobre a volumetria original. O atlas é compartilhado
// por estilo/pavimentos; nenhuma alteração de colisores, lotes, portas ou RNG do jogo.
function renderCasarioVila(group,O,houses,approved) {
  const lots=houses.filter(l=>!approved.some(a=>l.y===0&&l.x===a.x&&Math.abs(l.z-(O+a.z-a.face*l.d/2))<1e-6));
  if(!lots.length)return;
  const originalRandom=Math.random;
  let uuidRandom=0x9ef132d1;
  Math.random=()=>((uuidRandom=(Math.imul(uuidRandom,1664525)+1013904223)>>>0)/4294967296);
  try {
    const palettes=[
      ['#be9296','#835b60','#dfb4b1','#716052'],
      ['#cbb575','#927645','#e4d1a1','#776849'],
      ['#86a9b6','#516e79','#bed3d8','#56676d'],
      ['#8fa98a','#576e58','#c2d0ad','#5e6857'],
      ['#ce9566','#935f43','#e6b78f','#7d6455'],
      ['#cec8bb','#8e877b','#e3dac8','#796c5d'],
      ['#ad95b5','#786b85','#ccb7ce','#715f79'],
      ['#be8171','#885349','#d9a590','#785e4c'],
      ['#ac785b','#784b3c','#c89576','#715740'],
      ['#a16e57','#73473d','#bd9074','#695646']
    ];
    const W=128,H=192,P=2,C=8,R=8,CW=W+P*2,CH=H+P*2;
    const atlas=makeCanvas(C*CW,R*CH),ctx=atlas.getContext('2d');
    // 3 alturas e 2 tipos de parede por paleta (60 células, 1,66 MP).
    const styles=new Map(),positions=[],normals=[],uv=[],dp=[],dn=[],dc=[];
    const color=new THREE.Color(),box=G(1,1,1);
    function relief(x,y,z,w,h,d,hex) {
      color.set(hex);
      const p=box.attributes.position,n=box.attributes.normal;
      for(const i of box.index.array){
        dp.push(x+p.getX(i)*w,y+p.getY(i)*h,z+p.getZ(i)*d);
        dn.push(n.getX(i),n.getY(i),n.getZ(i));
        dc.push(color.r,color.g,color.b);
      }
    }
    function getStyle(mi,floors,side){
      const key=mi*6+(floors-1)*2+Number(side);
      if(styles.has(key))return styles.get(key);
      const ox=key%C*CW+P,oy=Math.floor(key/C)*CH+P;
      const [paint,dark,light,base]=palettes[mi];
      const r=(u,v,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(ox+Math.round(u*W),oy+Math.round((1-v-h)*H),Math.max(1,Math.round(w*W)),Math.max(1,Math.round(h*H)));};
      ctx.save();ctx.beginPath();ctx.rect(ox,oy,W,H);ctx.clip();
      r(0,0,1,1,paint);
      let state=(0xc322+key*11939)>>>0;
      for(let i=0;i<220;i++){
        state=(Math.imul(state,1664525)+1013904223)>>>0;
        ctx.globalAlpha=i%3===0?.17:.12;
        r((state&255)/255,(state>>>24)/255,.012+(state>>>20&3)*.009,.006+(state>>>18&3)*.004,i%2?dark:light);
      }
      ctx.globalAlpha=1;
      // Tijolo aparente em lotes característicos, em escala de alvenaria.
      if(mi>=8){
        ctx.globalAlpha=.38;
        for(let row=0;row<floors*10;row++){
          const y=row/(floors*10);
          r(0,y,1,.005,dark);
          for(let col=0;col<=11;col++)r((col+(row%2)*.5)/11,y,.007,1/(floors*10),dark);
        }
        ctx.globalAlpha=1;
      }
      r(0,0,1,.085/floors,base);r(0,1-.06/floors,1,.06/floors,dark);
      const opening=(u,v,w,h,door=false,grille=false)=>{
        r(u-.018,v-.014/floors,w+.036,h+.028/floors,light);
        r(u,v,w,h,'#3b4948');
        r(u+.011,v+.012/floors,w-.022,h-.028/floors,door?dark:'#52666a');
        if(door){r(u+.027,v+.07/floors,w-.054,h-.14/floors,base);r(u+w-.033,v+.31/floors,.012,.02/floors,light);}
        else{
          r(u+.018,v+h*.73,w*.64,.035/floors,'#9ab0af');
          r(u+.016,v+h*.46,w-.032,.016/floors,light);
          if(grille){for(let b=.025;b<w-.012;b+=.041)r(u+b,v+.015/floors,.009,h-.03/floors,'#303d40');}
          else r(u+w*.5,v+.015/floors,.010,h-.03/floors,light);
        }
      };
      const door=mi%2?.70:.12;
      const windows=[];
      for(let level=0;level<floors;level++){
        const floor=level/floors;
        if(level>0)r(0,floor-.028/floors,1,.045/floors,dark);
        if(!side&&level===0){
          opening(door,0,.16,.71/floors,true);
          const u=mi%2?.20:.55;opening(u,.35/floors,.23,.40/floors,false,mi%3===0);
          windows.push([u+.115,(level+.335)/floors,.27]);
        } else if(!side){
          const arr=mi%3===1?[.18,.64]:[.12,.61];
          for(const u of arr){opening(u,floor+.35/floors,.21,.41/floors,false,mi%3===2);windows.push([u+.105,(level+.335)/floors,.25]);}
        } else if(level>0||mi%3===0){
          opening(.56,floor+.48/floors,.18,.25/floors,false,true);
        }
      }
      ctx.restore();
      // Margem de textura preenchida pela borda da própria célula.
      const s=(x,y,w,h,tx,ty,tw,th)=>ctx.drawImage(atlas,x,y,w,h,tx,ty,tw,th);
      s(ox,oy,1,H,ox-P,oy,P,H);s(ox+W-1,oy,1,H,ox+W,oy,P,H);
      s(ox-P,oy,W+P*2,1,ox-P,oy-P,W+P*2,P);s(ox-P,oy+H-1,W+P*2,1,ox-P,oy+H,W+P*2,P);
      const style={u0:(ox+.5)/atlas.width,u1:(ox+W-.5)/atlas.width,v0:1-(oy+H-.5)/atlas.height,v1:1-(oy+.5)/atlas.height,windows};
      styles.set(key,style);return style;
    }
    function quad(ax,az,bx,bz,y,h,nx,nz,s){
      positions.push(ax,y,az,bx,y,bz,bx,y+h,bz,ax,y,az,bx,y+h,bz,ax,y+h,az);
      uv.push(s.u0,s.v0,s.u1,s.v0,s.u1,s.v1,s.u0,s.v0,s.u1,s.v1,s.u0,s.v1);
      for(let i=0;i<6;i++)normals.push(nx,0,nz);
    }
    for(const l of lots){
      const {x,w,d,y,h,mi,floors,face}=l,z=l.z-O;
      const a=getStyle(mi,floors,false),b=getStyle(mi,floors,true);
      const left=x-w/2-.014,right=x+w/2+.014,near=z-d/2-.014,far=z+d/2+.014;
      quad(left,far,right,far,y,h,0,1,face===1?a:b);
      quad(right,near,left,near,y,h,0,-1,face===-1?a:b);
      quad(left,near,left,far,y,h,-1,0,b);quad(right,far,right,near,y,h,1,0,b);
      if(!l.annex)for(const [u,t,ww] of a.windows){
        // Relevo só nos peitoris da frente, raso e dentro do beiral existente.
        relief(x+face*(u-.5)*w,y+t*h,z+face*(d/2+.04),ww*w,.065,.10,palettes[mi][3]);
      }
    }
    const add=(name,p,n,attrs,mat)=>{
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      for(const [key,v,arity] of attrs)g.setAttribute(key,new THREE.Float32BufferAttribute(v,arity));
      g.computeBoundingBox();g.computeBoundingSphere();
      const mesh=new THREE.Mesh(g,mat);mesh.position.z=O;mesh.name=name;
      mesh.receiveShadow=true;group.add(mesh);return mesh;
    };
    const tex=toTex(atlas);tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
    tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
    add('Vila: casario comum pintado',positions,normals,[['uv',uv,2]],new THREE.MeshLambertMaterial({map:tex})).userData.lots=lots;
    if(dp.length)add('Vila: peitoris do casario',dp,dn,[['color',dc,3]],new THREE.MeshLambertMaterial({vertexColors:true}));
  } finally {Math.random=originalRandom;}
}

// Continuação do estabelecimento aprovado: reboco, faixa verde e basculante
// nos lados/costas, com a própria casca sólida e sem novas chamadas de desenho.
function paintZecaShell(shell,x,z,width,height,depth){
  const random=Math.random;
  let state=0x98e73219;
  Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  try {
    const c=makeCanvas(256,128),ctx=c.getContext('2d');
    const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
    r(0,0,256,128,'#dec7a2');r(0,86,256,42,'#346964');
    r(0,0,256,4,'#a78c6e');r(0,122,256,6,'#284f4c');
    for(let i=0;i<450;i++){
      const x=Math.random()*256|0,y=Math.random()*128|0;
      r(x,y,2+(i%4),1+i%2,y>=86?['#3d736b','#305f5a','#48766b'][i%3]:['#dbc19a','#e5cda9','#d4ba93'][i%3]);
    }
    for(const [x,y] of [[15,98],[178,112],[224,58]])for(let row=0;row<3;row++)for(let t=0;t<3;t++){
      r(x+t*8+(row%2)*4,y+row*4,7,3,(row+t)%2?'#b76645':'#a95038');
    }
    r(126,37,52,24,'#ded0ae');r(129,40,46,18,'#514a40');r(132,43,40,12,'#65645c');
    for(let i=0;i<3;i++)r(133,45+i*4,38,1,'#292e2c');
    r(123,61,58,2,'#9f8a73');
    const p=shell.geometry.attributes.position,n=shell.geometry.attributes.normal,uv=shell.geometry.attributes.uv;
    // Grupo 0 corresponde às quatro elevações. Não reescrever UV do telhado.
    for(let i=0;i<shell.geometry.groups[0].count;i++){
      const u=Math.abs(n.getX(i))>.5?(p.getZ(i)-z)/depth+.5:(p.getX(i)-x)/width+.5;
      uv.setXY(i,u,p.getY(i)/height);
    }
    const tex=toTex(c);tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.needsUpdate=true;
    shell.material[0]=new THREE.MeshLambertMaterial({map:tex});
  }finally{Math.random=random;}
}
