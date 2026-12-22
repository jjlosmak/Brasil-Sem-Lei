'use strict';
// ===================== IMPERFEIÇÕES DA CIDADE =====================
// Buracos (com poça quando chove), lombadas com placa, remendos de asfalto, rachaduras e calçada quebrada.
// Buracos e lombadas mexem de verdade na altura do chão (groundY): rodas caem no buraco e sobem na lombada.
const TERR={feats:[],cells:{},holes:[],patches:[],cracks:[],walks:[],bumps:[],wet:0,puddleMat:null,built:false};
function terrRand(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function terrAdd(f){TERR.feats.push(f);const e=f.ext;for(let cx=Math.floor((f.x-e)/16);cx<=Math.floor((f.x+e)/16);cx++)for(let cz=Math.floor((f.z-e)/16);cz<=Math.floor((f.z+e)/16);cz++){const k=cx+','+cz;(TERR.cells[k]||(TERR.cells[k]=[])).push(f);}}
function terrOffset(x,z){
  const cell=TERR.cells[Math.floor(x/16)+','+Math.floor(z/16)];
  if(!cell)return 0;
  let height=0;
  for(const f of cell){
    const dx=x-f.x,dz=z-f.z;
    const along=dx*f.tx+dz*f.tz,across=dz*f.tx-dx*f.tz;
    if(f.t==='bump'){
      if(Math.abs(across)<f.half&&Math.abs(along)<f.w){
        const c=Math.cos(Math.PI*along/(2*f.w));
        height+=f.h*c*c;
      }
    }else{
      const shape=(along/f.length)**2+(across/f.r)**2;
      if(shape<1)height-=f.d*(1-shape)**2;
    }
  }
  return height;
}
function terrBumpAhead(v){
  const x=v.pos.x,z=v.pos.z,tx=-Math.sin(v.heading),tz=-Math.cos(v.heading);
  const reach=9+Math.max(0,v.speed)*.6,ax=x+tx*reach,az=z+tz*reach;
  for(let i=Math.floor(Math.min(x,ax)/16);i<=Math.floor(Math.max(x,ax)/16);i++)
    for(let j=Math.floor(Math.min(z,az)/16);j<=Math.floor(Math.max(z,az)/16);j++){
      const cell=TERR.cells[i+','+j];if(!cell)continue;
      for(const f of cell){
        if(f.t!=='bump'||Math.abs(tx*f.tx+tz*f.tz)<.6)continue;
        const dx=f.x-x,dz=f.z-z,ahead=dx*tx+dz*tz;
        if(ahead>-v.parts.L/2&&ahead<reach&&Math.abs(dx*tz-dz*tx)<f.half)
          return 3.6+Math.max(0,ahead-v.parts.L/2-2)*.45;
      }
    }
  return Infinity;
}
// planeja tudo de forma determinística (mesma cidade em todo jogo)
function terrPlan(){const R=terrRand(20261128),rr2=(a,b)=>a+R()*(b-a);
  const lanes=[-6,-2.2,2.2,6];
  for(const r of ROADS)for(let i=0;i<ROADS.length-1;i++){const a=ROADS[i]+HRW,b=ROADS[i+1]-HRW;
    for(const ax of['x','z']){// ax = direção em que a rua corre
      if(ax==='z'&&praçaOcupaRua(r,(a+b)/2))continue;
      const P=(t,s)=>ax==='x'?{x:t,z:r+s}:{x:r+s,z:t};
      const nh=R()<0.55?1+(R()<0.35?1:0):0;for(let k=0;k<nh;k++){const p=P(rr2(a+7,b-7),lanes[R()*4|0]+rr2(-0.8,0.8)),rad=rr2(0.42,0.8);
        const f={t:'hole',x:p.x,z:p.z,r:rad,length:rad*1.08,tx:ax==='x'?1:0,tz:ax==='z'?1:0,d:rr2(0.1,0.19),ext:rad*1.08};terrAdd(f);TERR.holes.push(f);}
      if(R()<0.6){const p=P(rr2(a+6,b-6),rr2(-6.5,6.5));TERR.patches.push({x:p.x,z:p.z,w:rr2(1.4,3.8),d:rr2(1.0,2.4),rot:(R()-0.5)*0.3+(ax==='z'?Math.PI/2:0)});}
      if(R()<0.7){const p=P(rr2(a+5,b-5),rr2(-7,7));TERR.cracks.push({x:p.x,z:p.z,s:rr2(1.2,3.2),rot:R()*Math.PI});}
      for(const side of[-1,1])if(R()<0.45){const p=P(rr2(a+3,b-3),side*(HRW+rr2(0.9,2.2)));TERR.walks.push({x:p.x,z:p.z,s:rr2(0.6,1.3),rot:R()*Math.PI,raise:R()<0.35});}}}
  // lombadas: algumas ruas mais calmas (perto de praça/escola), atravessando a pista toda
  const spots=[[ROADS[1],0,'x'],[ROADS[4],1,'z'],[ROADS[2],3,'x'],[ROADS[3],1,'z'],[ROADS[0],2,'z'],[ROADS[5],3,'x']];
  for(const [r,i,ax] of spots){const a=ROADS[i]+HRW,b=ROADS[i+1]-HRW,t=(a+b)/2+12,f={t:'bump',ax,x:ax==='x'?t:r,z:ax==='x'?r:t,tx:ax==='x'?1:0,tz:ax==='z'?1:0,half:HRW,w:1.05,h:0.16,ext:HRW+1};terrAdd(f);TERR.bumps.push(f);}
  // buraco não pode ficar em cima de lombada
  TERR.holes=TERR.holes.filter(h=>!TERR.bumps.some(b=>Math.abs((b.ax==='x'?h.x-b.x:h.z-b.z))<3&&Math.abs(b.ax==='x'?h.z-b.z:h.x-b.x)<HRW));
  TERR.feats=TERR.feats.filter(f=>f.t==='bump'||TERR.holes.includes(f));TERR.cells={};const fs=TERR.feats;TERR.feats=[];fs.forEach(terrAdd);}
function terrAlong(x,z,tx,tz,span,dirt,seed){
  const random=terrRand(seed);
  const addHole=(side,along,r,length,depth)=>{
    const f={t:'hole',x:x+tx*along-tz*side,z:z+tz*along+tx*side,tx,tz,r,length,d:depth,ext:Math.hypot(r,length)};
    terrAdd(f);TERR.holes.push(f);
  };
  const lane=Math.min(span*.59,1.7);
  addHole(lane,0,.55+random()*.26,dirt?1.5+random()*.45:.9,.13+random()*.09);
  if(dirt)addHole(-lane,3,.48,1.6,.14);
  else{
    addHole(-lane,-3,.62,1.02,.14);
    TERR.patches.push({x:x-tz*lane,z:z+tx*lane,w:2.8,d:1.7,rot:Math.atan2(-tz,tx)});
    TERR.cracks.push({x:x+tx*2,z:z+tz*2,s:2.4,rot:Math.atan2(-tz,tx)});
  }
}
function terrAddBump(x,z,tx,tz,half){
  const f={t:'bump',x,z,tx,tz,half,w:1.06,h:.16,ext:half+1.2};
  terrAdd(f);TERR.bumps.push(f);
}
function terrPlanLocal(){
  for(const roads of Object.values(RUAS))for(const road of roads){
    if(road.backbone)continue;
    const dirt=road.kind==='terra',half=road.width/2;
    for(let i=13;i<road.points.length-9;i+=dirt?15:24){
      const {p,tx,tz}=ruaFrame(road,i);
      terrAlong(p.x,p.z,tx,tz,half,dirt,road.seed*567+i);
    }
    if(!dirt){
      const {p,tx,tz}=ruaFrame(road,road.points.length>48?34:8);
      terrAddBump(p.x,p.z,tx,tz,half);
    }
  }
  for(const [z,half,isDirt,spots,bumps] of [
    [VZ+20,6,false,[-103,-41,31,91],[-73,48]],
    [SZ,5,true,[-124,-96,-36,7,83,119],[-19,47]]
  ]){
    for(const x of spots)terrAlong(x,z,1,0,half,isDirt,10091+x);
    for(const x of bumps)terrAddBump(x,z,1,0,half);
  }
  for(const [road,positions] of [[LAD.road,[65,104,210,272]],[LAD.road2,[18,38]]]){
    for(const i of positions){
      const p=road.S[i];if(p)terrAlong(p.x,p.z,p.tx,p.tz,LAD.HW,false,803+i);
    }
  }
  const p=LAD.road.S[39];terrAddBump(p.x,p.z,p.tx,p.tz,LAD.HW);
}
// ---------- texturas ----------
function terrTex(draw,n){const c=document.createElement('canvas');c.width=c.height=n||64;const g=c.getContext('2d');draw(g,c.width,terrRand(n*7+draw.length));const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;return t;}
function blob(g,cx,cy,r,R,k){g.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,rr=r*(1-k+R()*k*2);i?g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):g.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.closePath();g.fill();}
function terrDecalPiso(root,list,mat,scale,order,clearance){
  if(!list.length)return null;
  const grid=new THREE.PlaneGeometry(1,1,4,4).rotateX(-Math.PI/2);
  const points=grid.attributes.position,tex=grid.attributes.uv;
  const pos=[],uv=[],index=[];
  for(const f of list){
    const [w,d,rot]=scale(f),co=Math.cos(rot),si=Math.sin(rot),offset=pos.length/3;
    for(let i=0;i<points.count;i++){
      const u=points.getX(i)*w,v=points.getZ(i)*d,x=f.x+u*co+v*si,z=f.z-u*si+v*co;
      pos.push(x,TERR.base(x,z)+clearance(f),z);
      uv.push(tex.getX(i),tex.getY(i));
    }
    for(const i of grid.index.array)index.push(i+offset);
  }
  grid.dispose();
  const geo=new THREE.BufferGeometry();
  geo.setIndex(index);geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,mat);mesh.renderOrder=order;mesh.receiveShadow=true;superficiePorto(mesh);root.add(mesh);return mesh;
}
// Sinais comunitários raros: improviso observado em ruas brasileiras.
// Somente marcadores baixos e placa fora da faixa; não contaminam física,
// tráfego, navegação ou o RNG da população. Não sinalizar cruzamentos.
function terrMarkCommunityHoles(root,holes,region){
  const selected=[];
  if(region!=='vila')return selected; // Cenário de bairro primeiro, antes de expandir.
  const clear=(x,z,r)=>!colliders.some(b=>circleAABB(x,z,r,b));
  const onRoad=(x,z,r=.32)=>[[0,0],[-r,-r],[-r,r],[r,-r],[r,r]].some(([dx,dz])=>trafficRoad(x+dx,z+dz));
  const candidates=holes.slice().sort((a,b)=>Math.abs(a.z-(VZ+22))-Math.abs(b.z-(VZ+22)));
  for(const h of candidates){
    if(selected.length>=1)break;
    if(region==='vila'&&(Math.abs(h.x)>116||Math.abs(h.x)<8))continue;
    if(region==='porto'&&(ladIn(h.x,h.z)||avIn(h.x,h.z)))continue;
    if(!onRoad(h.x,h.z,0)||TERR.bumps.some(b=>Math.hypot(b.x-h.x,b.z-h.z)<10))continue;
    for(const side of [-1,1]){
      const nx=-h.tz*side,nz=h.tx*side;
      let edge=0;
      for(let d=.6;d<=4;d+=.25){if(!onRoad(h.x+nx*d,h.z+nz*d,0)){edge=d;break;}}
      // Priorize buracos próximos ao bordo, não obstáculos no meio da faixa.
      if(!edge||edge>2.8)continue;
      const x=h.x+nx*(edge+1.3)-h.tx*1.5,z=h.z+nz*(edge+1.3)-h.tz*1.5;
      const b=boundFor(x,z);
      if(!b||x<b.minX+1||x>b.maxX-1||z<b.minZ+1||z>b.maxZ-1||
        onRoad(x,z,.55)||!clear(x,z,.85)||!clear(h.x,h.z,.25)||
        TRAVEL.some(t=>t.map===region&&Math.hypot(t.x-x,t.z-z)<t.r+2)||
        DOORS.some(t=>t.map===region&&Math.hypot(t.x-x,t.z-z)<3))continue;
      vilaDetailRandom(891+Math.round(h.x*10),()=>{
        const g=new THREE.Group();g.name='Sinalização comunitária de buraco';g.userData={hole:{x:h.x,z:h.z},sign:{x,z},region,along:{x:h.tx,z:h.tz}};
        root.add(g);
        const box=(w,hg,d,m,px,y,pz)=>addMesh(G(w,hg,d),m,px,y,pz,false,true,g);
        const paint=M(0xe2a830),wood=M(0x8b6543),metal=M(0xc1c6b9);
        const sy=TERR.base(x,z)+.12,rot=Math.atan2(-h.tx,-h.tz);
        const board=(w,hh,d,mat,dy)=>{const m=box(w,hh,d,mat,x,sy+dy,z);m.rotation.y=rot;return m;};
        board(.085,.64,.085,wood,.32);board(.85,.39,.06,paint,.82);
        for(const face of [rot,rot+Math.PI]){const s=signPlane(g,'CUIDADO BURACO',.81,.34,x+Math.sin(face)*.041,sy+.82,z+Math.cos(face)*.041,face,'#dc9a25','#242018');s.name='Placa artesanal de cuidado';}
        // Um pedaço de tubo ou galho baixo marca a borda imediata.
        // Tubo baixo de sinalização, sem novo obstáculo físico na faixa.
        const hy=TERR.base(h.x,h.z);
        if(region==='sertao'){
          const m=box(.055,.28,.055,wood,h.x,hy+.085,h.z);m.rotation.z=.24;
          const t=box(.10,.045,.055,wood,h.x+.045,hy+.15,h.z);t.rotation.z=.45;
        }else{
          const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.078,.078,.38,8,1,true),metal);
          pipe.position.set(h.x,hy+.055,h.z);pipe.rotation.z=.20;g.add(pipe);
        }
        selected.push(g);
      });
      break;
    }
  }
  return selected;
}

function terrBuild(){if(TERR.built||typeof ROADS==='undefined')return;TERR.built=true;const PG=(typeof portoGroup!=='undefined'&&portoGroup)||scene;
  const pudT=terrTex((g,n,R)=>{g.fillStyle='rgba(120,150,175,0.95)';blob(g,32,32,20,R,0.22);g.fillStyle='rgba(220,235,250,0.5)';g.fillRect(22,24,12,2);g.fillRect(30,34,8,2);});
  const patchT=terrTex((g,n,R)=>{g.fillStyle='rgba(38,38,40,1)';g.fillRect(3,3,58,58);for(let i=0;i<300;i++){const v=30+R()*30|0;g.fillStyle=`rgba(${v},${v},${v+2},1)`;g.fillRect(3+R()*57,3+R()*57,1,1);}
    g.fillStyle='rgba(20,20,22,1)';g.fillRect(3,3,58,2);g.fillRect(3,59,58,2);g.fillRect(3,3,2,58);g.fillRect(59,3,2,58);});
  const crackT=terrTex((g,n,R)=>{g.strokeStyle='rgba(18,18,18,0.95)';g.lineWidth=1.4;for(let k=0;k<3;k++){let x=4+R()*10,y=8+R()*48;g.beginPath();g.moveTo(x,y);while(x<60){x+=3+R()*5;y+=(R()-0.5)*9;g.lineTo(x,y);if(R()<0.2){g.moveTo(x,y);g.lineTo(x+4,y+(R()-0.5)*14);g.moveTo(x,y);}}g.stroke();}});
  const walkT=terrTex((g,n,R)=>{g.strokeStyle='rgba(60,58,55,0.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(32,4);g.lineTo(28,22);g.lineTo(36,34);g.lineTo(30,60);g.moveTo(28,22);g.lineTo(6,28);g.moveTo(36,34);g.lineTo(60,40);g.stroke();
    g.fillStyle='rgba(75,72,66,0.85)';blob(g,40,18,7,R,0.4);g.fillStyle='rgba(90,85,78,0.6)';for(let i=0;i<10;i++)g.fillRect(10+R()*44,10+R()*44,2,2);});
  const bumpT=terrTex((g,n)=>{g.fillStyle='#1d1d1d';g.fillRect(0,0,n,n);g.fillStyle='#f2c200';for(let x=-n;x<n*2;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x+8+n,n);g.lineTo(x+n,n);g.closePath();g.fill();}});
  bumpT.wrapS=bumpT.wrapT=THREE.RepeatWrapping;bumpT.repeat.set(6,1);
  const dec=(tex,op)=>new THREE.MeshLambertMaterial({map:tex,transparent:true,opacity:op||1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),D=new THREE.Object3D();
  const group=f=>mapGroups[regionOf(f.x,f.z)]||PG;
  const matPatch=dec(patchT),matCrack=dec(crackT),matWalk=dec(walkT);
  const bumpMat=new THREE.MeshLambertMaterial({map:bumpT});
  TERR.puddleMat=dec(pudT);TERR.puddleMat.opacity=0;
  TERR.puddleMat.emissive=new THREE.Color(0x1a2430);TERR.puddles=[];
  const height=f=>TERR.base(f.x,f.z);
  const many=(root,list,mat,yOf,scale,order)=>{
    if(!list.length)return null;
    const mesh=new THREE.InstancedMesh(flat,mat,list.length);
    list.forEach((f,i)=>{
      const [w,d,rot]=scale(f),cos=Math.cos(rot),sin=Math.sin(rot);
      const dx=(TERR.base(f.x+cos*.5,f.z-sin*.5)-TERR.base(f.x-cos*.5,f.z+sin*.5));
      const dz=(TERR.base(f.x+sin*.5,f.z+cos*.5)-TERR.base(f.x-sin*.5,f.z-cos*.5));
      D.rotation.set(Math.atan(dz),rot,-Math.atan(-dx),'YXZ');
      D.position.set(f.x,yOf(f),f.z);D.scale.set(w,1,d);
      D.updateMatrix();mesh.setMatrixAt(i,D.matrix);
    });
    mesh.renderOrder=order;mesh.receiveShadow=true;superficiePorto(mesh);root.add(mesh);return mesh;
  };
  for(const root of [PG,mapGroups.vila,mapGroups.sertao]){
    const own=features=>features.filter(f=>group(f)===root);
    const legacy=features=>own(features).filter(f=>root!==mapGroups.vila||!noPisoPilotoVila(f.x,f.z));
    const holes=own(TERR.holes);
    // terrAlong gera um remendo retangular escuro no mesmo centro de um buraco.
    // A sobreposição simula um aro quadrado; omite somente remendos que cobrem
    // diretamente um buraco, mantendo os remendos independentes e rachaduras.
    const patches=legacy(TERR.patches).filter(p=>!holes.some(h=>{
      const dx=h.x-p.x,dz=h.z-p.z,c=Math.cos(p.rot),s=Math.sin(p.rot);
      return Math.abs(dx*c-dz*s)<p.w/2&&Math.abs(dx*s+dz*c)<p.d/2;
    }));
    many(root,patches,matPatch,f=>height(f)+.044,f=>[f.w,f.d,f.rot],1);
    many(root,legacy(TERR.cracks),matCrack,f=>height(f)+.046,f=>[f.s,f.s*.6,f.rot],2);
    const holeScale=(f,k)=>[f.length*k,f.r*k,Math.atan2(-f.tz,f.tx)];
    // Um acabamento para cada superfície real. O trecho aprovado preserva exatamente
    // o material original, as ruas de terra recebem uma paleta terrosa, e as ruas
    // curvas reutilizam a cor do próprio material da fita. Nenhuma mudança em TERR.
    const ribbon=f=>{const r=ruaNear(f.x,f.z);return r&&r.dist<r.road.width/2+.5&&!r.road.hidden?r.road:null;};
    const clearance=f=>root===PG&&!ladIn(f.x,f.z)&&!ribbon(f)?.011:.047;
    const profiles=new Map();
    for(const h of holes){
      const road=ribbon(h),piloto=root===mapGroups.vila&&noPisoPilotoVila(h.x,h.z);
      const dirt=!piloto&&ruaSurface(h.x,h.z)==='terra';
      const surface=piloto?MAT.asphalt:dirt?(road?M(0xe6d1b6,'terra2'):M(0xffffff,'terra2')):road?M(0xd1d1d4,'asphalt'):MAT.asphalt;
      if(!profiles.has(surface))profiles.set(surface,{surface,dirt,list:[]});
      profiles.get(surface).list.push(h);
    }
    for(const {surface,dirt,list} of profiles.values()){
      const mesh=terrDecalPiso(root,list,vilaPocoMaterial(surface,dirt),f=>holeScale(f,2.12),3,clearance);
      mesh.name=root===mapGroups.vila&&surface===MAT.asphalt?'Vila piso: buracos rasos':'Piso: buracos '+(dirt?'terra':'asfalto');
      mesh.userData.holeCount=list.length;
      mesh.userData.holeSurface=dirt?'terra':'asfalto';
      // Geometria regional: a transformação não muda a altura ou a física.
      const origin=root===mapGroups.vila?VZ:root===mapGroups.sertao?SZ:0;
      if(origin){mesh.geometry.translate(0,0,-origin);mesh.position.z=origin;}
    }
    const puddles=terrDecalPiso(root,holes,TERR.puddleMat,f=>holeScale(f,1.5),4,f=>clearance(f)+.002);
    if(puddles){puddles.visible=false;TERR.puddles.push(puddles);}
    many(root,own(TERR.walks.filter(w=>!w.raise)),matWalk,()=>.158,f=>[f.s,f.s,f.rot],2);
    terrMarkCommunityHoles(root,holes,root===PG?'porto':root===mapGroups.vila?'vila':'sertao');
  }
  const slabM=M(0xd9d4ca,'w_white');
  TERR.walks.filter(w=>w.raise).forEach(f=>{
    const m=addSurface(G(f.s,.06,f.s*.8),slabM,f.x,.17,f.z,false,true,PG);
    m.rotation.set(.06,f.rot,.05);
  });
  for(const f of TERR.bumps){
    const root=group(f);
    const geo=new THREE.PlaneGeometry(f.half*2,f.w*2,8,12).rotateX(-Math.PI/2);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const side=p.getX(i),along=p.getZ(i),x=f.x+f.tx*along-f.tz*side,z=f.z+f.tz*along+f.tx*side;
      const c=Math.cos(Math.PI*along/(2*f.w));
      p.setXYZ(i,x,TERR.base(x,z)+f.h*c*c+.033,z);
    }
    // A normal do plano conserva a orientação após aplicar o eixo da rua.
    const faces=geo.index.array;
    for(let i=0;i<faces.length;i+=3){const a=faces[i];faces[i]=faces[i+1];faces[i+1]=a;}
    geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,bumpMat);m.receiveShadow=true;superficiePorto(m);root.add(m);
    for(const side of [-1,1]){
      let along=-side*(f.ax?9:5.2),across=side*(f.half+.65);
      const at=(al,ac)=>[f.x+f.tx*al-f.tz*ac,f.z+f.tz*al+f.tx*ac];
      // a placa fica na calçada: se a posição cair no asfalto (da própria rua ou do cruzamento vizinho), afasta para o lado e depois aproxima da lombada
      // folga de 30 cm da borda do asfalto (a placa avança 6,5 cm à frente do poste); na ladeira vale a largura da rua dela
      const naPista=(px,pz)=>{try{if(typeof trafficRoad!=='function')return false;
        if([-.5,0,.5].some(o=>trafficRoad(px+f.tx*o,pz+f.tz*o)))return true;
        return trafficRoad(px+side*f.tz*.3,pz-side*f.tx*.3);}catch(e){return false;}};
      if(typeof ladIn==='function'&&typeof LAD!=='undefined'&&LAD.HW&&ladIn(f.x,f.z))across=side*(LAD.HW+(LAD.SW||2)+.1);
      // tenta primeiro chegar mais perto da lombada (a rua local costuma desembocar na avenida) e, em cada distância, afastar para o lado
      let [x,z]=at(along,across);const along0=along,across0=across;
      let achou=false;
      search:for(const dir of [1,-1])for(const km of [1,.85,.7,.55,.45,.38])for(let j=0;j<=10;j++){const p=at(dir*along0*km,across0+side*.5*j);if(!naPista(p[0],p[1])){[x,z]=p;along=dir*along0*km;across=across0+side*.5*j;achou=true;break search;}}
      if(!achou&&naPista(x,z))continue;// sem lugar na calçada para esta placa: melhor sem placa do que no meio da rua
      const y=TERR.base(x,z),yaw=Math.atan2(-f.tx*side,-f.tz*side);
      addMesh(G(.075,2.05,.075),MAT.post,x,y+1.025,z,false,true,root);
      signPlane(root,'LOMBADA',1.03,.47,x+Math.sin(yaw)*.065,y+2,z+Math.cos(yaw)*.065,yaw,'#946708','#fff');// 6,5 cm à frente do poste
    }
  }
}
// chuva enche os buracos devagar e o sol seca devagar
function terrWeather(dt){if(!TERR.puddleMat)return;const rain=typeof Wc!=='undefined'?Wc.rain||0:0;TERR.wet=clamp(TERR.wet+(rain>0.15?dt*0.04*rain:-dt*0.01),0,1);
  TERR.puddleMat.opacity=Math.min(0.85,TERR.wet*1.2);
  for(const mesh of TERR.puddles)mesh.visible=TERR.wet>.02;
}
terrPlan();
TERR.original=groundY;
TERR.base=groundY;
groundY=function(x,z){return TERR.base(x,z)+terrOffset(x,z);};
