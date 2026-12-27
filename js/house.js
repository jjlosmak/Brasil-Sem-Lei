'use strict';
// ===================== CASA DA DONA MARTA: fachada de casa de verdade + interior com cômodos =====================
// Fachada: casa térrea com telhado de duas águas, barrado, janelas com grade, marquise na porta,
// padrão de energia, vasos e luminária. Interior: sala, cozinha, quarto do Lucas, quarto do Gabriel e banheiro,
// separados por paredes com portas (batente + folha aberta) e piso diferente em cada cômodo.
// Medidas do mesmo térreo; o interior continua em sua cena isolada.
const MARTA_CASA_MEDIDAS=Object.freeze({larguraUtil:14,profundidadeUtil:11,peDireito:3.8,parede:.2});
function martaHouseExterior(g,O){
  const A=17,X=14.45,Z0=O+28,m=MARTA_CASA_MEDIDAS,
    W=m.larguraUtil+2*m.parede,D=m.profundidadeUtil+2*m.parede,H=m.peDireito+2*m.parede,wall=M(0xe9c793,'w_white'),band=M(0x9a6440,'w_white'),trim=M(0xf6f2e8,'w_white'),grade=M(0x2b2b2b),wood=M(0x6b4423,'trunk'),telha=M(0xffffff,'telha'),glass=new THREE.MeshLambertMaterial({color:0x2c4a5e,emissive:0x0c1a24});
  const B=(w,h,d,m,x,y,z,cast)=>addMesh(G(w,h,d),m,x,y,z,cast!==false,true,g);
  const body=addMesh(worldBox(W,H,D,2),wall,X,H/2,Z0+D/2,true,true,g);solid.push(body);
  B(W+0.05,0.75,D+0.05,band,X,0.375,Z0+D/2,false);// barrado
  // telhado de duas águas com beiral (cumeeira paralela à rua)
  const a=0.32,R=(D/2)*Math.tan(a),ov=0.7,L=(D/2+ov)/Math.cos(a),cy=H+R-((D/2+ov)/2)*Math.tan(a);
  for(const s of[-1,1]){const m=addMesh(worldBox(W+1.0,0.16,L,2),telha,X,cy+0.1,Z0+D/2+s*((D/2+ov)/2),true,true,g);m.rotation.x=s*a;solid.push(m);}
  B(W+1.05,0.22,0.3,M(0x8a3a22,'telha'),X,H+R+0.12,Z0+D/2);// cumeeira
  const tri=new THREE.Shape();tri.moveTo(-D/2,0);tri.lineTo(D/2,0);tri.lineTo(0,R);tri.lineTo(-D/2,0);const tg=new THREE.ShapeGeometry(tri);
  for(const s of[-1,1]){const m=new THREE.Mesh(tg,new THREE.MeshLambertMaterial({color:0xe9c793,side:THREE.DoubleSide}));m.position.set(X+s*W/2,H,Z0+D/2);m.rotation.y=Math.PI/2;g.add(m);}// oitões
  // porta: batente, soleira, degrau e marquise
  B(0.14,2.55,0.1,trim,A-0.77,1.27,Z0-0.04);B(0.14,2.55,0.1,trim,A+0.77,1.27,Z0-0.04);B(1.68,0.14,0.1,trim,A,2.5,Z0-0.04);
  B(1.9,0.16,0.55,M(0x9a9a9a,'f_concrete'),A,0.08,Z0-0.27);
  B(2.8,0.12,1.2,trim,A,2.85,Z0-0.6);B(2.8,0.18,0.06,band,A,2.82,Z0-1.2);
  const lamp=B(0.18,0.26,0.14,new THREE.MeshLambertMaterial({color:0xfff2c0,emissive:0xffd27a}),A+1.05,2.15,Z0-0.08,false);lamp.userData.lampGlow=true;
  // janelas com grade (frente e laterais)
  const win=(x,y,z,ry)=>{const grp=new THREE.Group();grp.position.set(x,y,z);grp.rotation.y=ry;g.add(grp);
    const batches=new Map();
    const add=(w,h,d,m,x,y,z)=>{if(!batches.has(m))batches.set(m,[]);batches.get(m).push({geo:new THREE.BoxGeometry(w,h,d),x,y,z});};
    add(1.5,1.15,0.04,glass,0,0,0.0);add(1.7,0.1,0.12,trim,0,0.62,0.04);add(1.7,0.1,0.22,trim,0,-0.62,0.09);add(0.1,1.25,0.12,trim,-0.8,0,0.04);add(0.1,1.25,0.12,trim,0.8,0,0.04);
    add(0.05,1.15,0.05,trim,0,0,0.03);for(let i=-3;i<=3;i++)add(0.035,1.2,0.035,grade,i*0.2,0,0.14);add(1.5,0.035,0.035,grade,0,0.3,0.14);add(1.5,0.035,0.035,grade,0,-0.3,0.14);
    for(const [mat,parts] of batches){const geo=mergeBoxes(parts);geo.clearGroups();
      const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;grp.add(mesh);}};
  win(A+3,1.55,Z0-0.01,Math.PI);
  // garagem: portão de enrolar no lugar da janela da esquerda, com rebaixo na calçada e luz
  {const gx=A-3.05,gw=3.0,gh=2.55,roll=canvasTex(32,32,g=>{g.fillStyle='#8d9196';g.fillRect(0,0,32,32);g.fillStyle='#6d7176';for(let y=0;y<32;y+=3)g.fillRect(0,y,32,1);g.fillStyle='#b5b9be';for(let y=1;y<32;y+=3)g.fillRect(0,y,32,1);});
   roll.wrapS=roll.wrapT=THREE.RepeatWrapping;roll.repeat.set(2,3);const gm=new THREE.MeshLambertMaterial({map:roll});
   const gate=new THREE.Mesh(new THREE.PlaneGeometry(gw,gh),gm);gate.position.set(gx,0.15+gh/2,Z0-0.03);gate.rotation.y=Math.PI;g.add(gate);
   B(0.16,gh+0.1,0.14,trim,gx-gw/2-0.08,0.15+gh/2,Z0-0.05);B(0.16,gh+0.1,0.14,trim,gx+gw/2+0.08,0.15+gh/2,Z0-0.05);B(gw+0.32,0.3,0.3,M(0x777b80),gx,0.15+gh+0.12,Z0-0.12);
   B(0.4,0.05,0.04,M(0x333333),gx,0.55,Z0-0.06,false);B(gw+0.4,0.08,1.4,M(0xa5a5a5,'f_concrete'),gx,0.13,Z0-0.7,false);
   B(0.16,0.2,0.12,new THREE.MeshLambertMaterial({color:0xfff2c0,emissive:0xffd27a}),gx,0.15+gh+0.45,Z0-0.08,false);
   signPlane(g,'GARAGEM',1.0,0.24,gx,0.15+gh+0.45,Z0-0.32,Math.PI,'#333333');}
  win(X-W/2-0.01,1.55,Z0+3,-Math.PI/2);win(X-W/2-0.01,1.55,Z0+7,-Math.PI/2);win(X+W/2+0.01,1.55,Z0+3,Math.PI/2);win(X+W/2+0.01,1.55,Z0+7,Math.PI/2);
  win(A-7.15,1.55,Z0-0.01,Math.PI);win(X-3.5,1.65,Z0+D+0.01,0);win(X+4.0,1.65,Z0+D+0.01,0);
  // padrão de energia com medidor, vasos e calha
  B(0.12,2.6,0.12,M(0x8a8a8a),A+4.35,1.3,Z0-0.12);B(0.5,0.62,0.22,M(0xd8d8d8),A+4.35,1.55,Z0-0.24);B(0.3,0.2,0.04,M(0x223344),A+4.35,1.62,Z0-0.36,false);
  for(const s of[1]){B(0.5,0.45,0.5,M(0x9a4a2a,'trunk'),A+s*1.35,0.225,Z0-0.35);B(0.6,0.5,0.6,M(0xffffff,'leaves'),A+s*1.35,0.7,Z0-0.35);}
  B(W+1.0,0.1,0.12,M(0x777777),X,H+0.02-ov*Math.tan(a)+0.05,Z0-ov+0.02);
  colliders.push({minX:X-W/2,maxX:X+W/2,minZ:Z0,maxZ:Z0+D});if(typeof vilaRects!=='undefined')vilaRects.push([X-W/2,Z0,W,D,0]);
  signPlane(g,'CASA 12',0.9,0.3,A+1.67,2.15,Z0-0.03,Math.PI,'#2a5a8a');// entre a luminária da porta e a janela da direita; do outro lado o portão da garagem cortava a placa
  DOORS.push({id:'marta_house',x:A-3.05,z:Z0-1.4,face:0,label:'Garagem da Dona Marta',map:'vila'});}

function martaHouseInterior(R){
  const ox=R.ox,oz=R.oz,h=R.h,g=R.g,wm=M(0xffffff,'w_paper'),wb=M(0xdfe9ef,'w_kitchen'),wood=M(0x6b4423,'trunk'),trim=M(0xf6f2e8,'w_white');
  // tira a placa de loja da parede do fundo (casa não tem letreiro)
  g.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.material&&o.material.map&&o.position.y>h-1.2&&o.position.z<oz-R.d/2+0.5).forEach(o=>g.remove(o));
  const wallSeg=(x0,z0,x1,z1,mat)=>{const len=Math.hypot(x1-x0,z1-z0),alongX=Math.abs(z1-z0)<0.01,cx=(x0+x1)/2,cz=(z0+z1)/2,w=alongX?len:0.15,d=alongX?0.15:len;
    const m=addMesh(worldBox(w,h,d,2),mat||wm,ox+cx,h/2,oz+cz,false,true,g);solid.push(m);colliders.push({minX:ox+cx-w/2,maxX:ox+cx+w/2,minZ:oz+cz-d/2,maxZ:oz+cz+d/2});return m;};
  const DH=2.15;
  // parede com vãos de porta: gaps = [[a,b],...] ao longo do eixo; porta aberta encostada na parede
  const wallWithDoors=(axis,c,from,to,gaps,mat,openTo)=>{let p=from;const segs=[];gaps.sort((a,b)=>a[0]-b[0]).forEach(([a,b])=>{segs.push([p,a]);p=b;});segs.push([p,to]);
    segs.forEach(([a,b])=>{if(b-a<0.05)return;axis==='x'?wallSeg(a,c,b,c,mat):wallSeg(c,a,c,b,mat);});
    gaps.forEach(([a,b])=>{const mid=(a+b)/2,len=b-a;// verga, batentes e folha aberta
      const lw=axis==='x'?len:0.15,ld=axis==='x'?0.15:len;const v=addMesh(worldBox(lw,h-DH,ld,2),mat||wm,ox+(axis==='x'?mid:c),DH+(h-DH)/2,oz+(axis==='x'?c:mid),false,true,g);solid.push(v);
      for(const e of[a,b]){const px=axis==='x'?e:c,pz=axis==='x'?c:e;addMesh(G(axis==='x'?0.08:0.2,DH,axis==='x'?0.2:0.08),trim,ox+px,DH/2,oz+pz,false,true,g);}
      addMesh(G(axis==='x'?len+0.16:0.2,0.08,axis==='x'?0.2:len+0.16),trim,ox+(axis==='x'?mid:c),DH+0.04,oz+(axis==='x'?c:mid),false,true,g);
      const s=openTo||1,leafW=len-0.06;// folha aberta a 90°, encostada na parede do lado "s"
      if(axis==='x')addMesh(G(0.05,DH-0.05,leafW),wood,ox+a+0.03,DH/2,oz+c+s*(leafW/2+0.08),true,true,g);
      else addMesh(G(leafW,DH-0.05,0.05),wood,ox+c+s*(leafW/2+0.08),DH/2,oz+a+0.03,true,true,g);
      addMesh(G(0.06,0.06,0.12),M(0xd4b04a),axis==='x'?ox+a+0.03:ox+c+s*(leafW-0.05),1.05,axis==='x'?oz+c+s*(leafW-0.05):oz+a+0.03,false,false,g);});};
  // fundo-esquerda: quarto do Gabriel | banheiro, separados da sala por parede com duas portas
  wallWithDoors('x',-2.5,-7,-1.0,[[-6.4,-5.4],[-2.45,-1.55]],wm,1);
  wallSeg(-3.5,-5.5,-3.5,-2.5);wallSeg(-1.0,-5.5,-1.0,-2.5,wb);
  // frente-direita: quarto do Lucas
  wallSeg(3,0.2,7,0.2);wallWithDoors('z',3,0.2,5.5,[[1.4,2.4]],wm,-1);
  // Sala e cozinha: uma abertura larga enquadra a mesa sem cortar a passagem.
  // Reusar a parede do quarto à direita como apoio; viga acima da cabeça do jogador.
  wallSeg(-1.05,0.2,0.15,0.2,M(0xf1e3cf,'w_paper')).name='Marta: retorno da cozinha';
  const verga=addMesh(worldBox(2.85,h-2.6,0.15,1.2),wm,ox+1.575,(h+2.6)/2,oz+0.2,false,true,g);
  verga.name='Marta: verga da cozinha';solid.push(verga);
  R.box(2.99,0.11,0.22,wood,1.575,2.58,0.2).name='Marta: marco superior';
  for(const x of[0.17,2.98])R.box(0.055,2.45,0.20,wood,x,1.375,0.2);
  // A bancada já existia e colidia. Completar acima dela sem mover os móveis da missão.
  const bancada=M(0xa69379,'f_marble'),inox=M(0x879a9f,'f_concrete'),aco=M(0xcdd4d0);
  R.box(3.04,0.07,0.74,bancada,4.8,1.082,-4.9).name='Marta: tampo da cozinha';
  R.box(0.79,0.013,0.43,inox,4.45,1.124,-4.9).name='Marta: pia';
  R.box(0.64,0.008,0.30,M(0x5a696e),4.45,1.133,-4.9);
  R.box(0.035,0.21,0.035,aco,4.45,1.232,-5.12);
  R.box(0.035,0.03,0.16,aco,4.45,1.324,-5.05);
  R.box(2.72,0.74,0.33,M(0xe9d2ae,'f_wood'),4.69,2.57,-5.09);
  R.box(2.8,0.055,0.37,wood,4.69,2.23,-5.09);
  for(const x of[3.43,4.12,4.81,5.5])R.box(0.035,0.57,0.045,wood,x,2.58,-4.90);
  // pisos: madeira na sala/corredor/quartos, cerâmica na cozinha (piso original), azulejo miúdo no banheiro
  const floor=(x0,z0,x1,z1,mat)=>addMesh(worldBox(x1-x0,0.02,z1-z0,1.4),mat,ox+(x0+x1)/2,0.155,oz+(z0+z1)/2,false,true,g);
  const fw=M(0xc79a6a,'f_wood');floor(-7,0.2,7,5.5,fw);floor(-7,-2.5,-1,0.2,fw);floor(-7,-5.5,-3.5,-2.5,M(0xb88a5c,'f_wood'));floor(-3.5,-5.5,-1,-2.5,M(0xcfe0ea,'f_tiles'));
  // rodapé da sala e soleiras
  addMesh(G(6,0.12,0.03),wood,ox-4,0.22,oz-2.41,false,false,g);
  // banheiro: vaso, pia com espelho, box com vidro e chuveiro, azulejo até 1,6 m
  const bx=-2.25,bz=-4;
  addMesh(worldBox(2.35,1.6,0.02,1.4),wb,ox+bx,0.96,oz-5.28,false,true,g);addMesh(worldBox(0.02,1.6,2.85,1.4),wb,ox-3.41,0.96,oz+bz,false,true,g);
  R.box(0.42,0.42,0.6,M(0xf6f6f6),-1.45,0.36,-5.1,true);R.box(0.45,0.5,0.18,M(0xf6f6f6),-1.45,0.62,-5.38);
  R.box(0.55,0.15,0.42,M(0xf6f6f6),-3.1,0.95,-3.0,true);R.box(0.12,0.8,0.12,M(0xdddddd),-3.1,0.5,-3.0);R.plane(0.5,0.65,new THREE.MeshLambertMaterial({color:0xbfd7e2,emissive:0x203038}),-3.39,1.6,-3.0,Math.PI/2);
  R.box(0.9,0.06,0.04,new THREE.MeshLambertMaterial({color:0xcfe8ff,transparent:true,opacity:0.35}),-2.95,1.05,-4.45);R.box(0.04,2,0.04,M(0xaaaaaa),-2.5,1,-4.45);
  R.box(0.9,2.0,0.03,new THREE.MeshLambertMaterial({color:0xcfe8ff,transparent:true,opacity:0.3}),-2.95,1.15,-4.45);R.box(0.18,0.05,0.18,M(0xbbbbbb),-3.05,2.15,-5.1);
  // quarto do Gabriel: cama de solteiro, guarda-roupa (a escrivaninha com livros já existe)
  R.box(0.95,0.42,1.95,M(0x6b4423,'trunk'),-4.15,0.3,-4.45,true);R.box(0.88,0.18,1.88,M(0x3d6b9a),-4.15,0.6,-4.45);R.box(0.6,0.14,0.35,M(0xf4f4f4),-4.15,0.74,-5.15);
  R.box(1.2,2.1,0.55,M(0x8a5a32,'trunk'),-6.3,1.2,-5.15,true);
  // quarto do Lucas: guarda-roupa, mesinha, janela
  R.box(0.6,2.1,1.3,M(0x8a5a32,'trunk'),3.42,1.2,4.6,true);R.box(0.5,0.5,0.45,M(0x6b4423,'trunk'),6.62,0.4,4.3,true);
  const sky=new THREE.MeshLambertMaterial({color:0xbfe0ff,emissive:0x6a8aa8});
  R.janelas=[];// por onde o sol entra (js/luz-volumetrica.js)
  const window_=(x,y,z,ry,w)=>{R.janelas.push({x,y,z,ry,w,h:1.1});R.plane(w,1.1,sky,x,y,z,ry);const fx=Math.abs(Math.sin(ry))<0.5?1:0;R.box(fx?w+0.16:0.06,0.08,fx?0.06:w+0.16,trim,x,y+0.59,z);R.box(fx?w+0.16:0.12,0.08,fx?0.12:w+0.16,trim,x,y-0.59,z);
    for(let i=-1;i<=1;i++)R.box(fx?0.03:0.03,1.1,fx?0.03:0.03,M(0x2b2b2b),x+(fx?i*w/4:0),y,z+(fx?0:i*w/4));};
  window_(6.78,1.7,3.2,-Math.PI/2,1.4);window_(4.8,1.9,-5.28,0,1.4);window_(-6.78,1.7,-4.0,Math.PI/2,1.0);
  // porta para a garagem (sai direto no portão, do lado da rua)
  R.plane(1.1,2.15,wood,-5.4,1.22,5.28,Math.PI);R.box(1.3,0.08,0.12,trim,-5.4,2.33,5.24);R.box(0.08,2.2,0.12,trim,-6.0,1.2,5.24);R.box(0.08,2.2,0.12,trim,-4.8,1.2,5.24);
  R.plane(0.9,0.22,new THREE.MeshLambertMaterial({map:textTex('GARAGEM',128,32,'#333','#fff'),emissive:0x111111}),-5.4,2.55,5.27,Math.PI);
  R.spot(-5.4,4.55,1.0,'E — Sair pela garagem',()=>{indoorReturn={x:17-3.05,z:VZ+28-1.6,face:0};exitInterior();});
  // luminárias no teto de cada cômodo
  const lampM=new THREE.MeshLambertMaterial({color:0xfff6d8,emissive:0xfff0c0});
  for(const [x,z] of[[-4,0.6],[2.5,-2.4],[5,3.1],[-5.2,-4],[-2.25,-4],[0,3.5]])addMesh(G(0.45,0.06,0.45),lampM,ox+x,h-0.04,oz+z,false,false,g);
  // capacho na entrada e tapete na sala
  R.box(1.1,0.02,0.6,M(0x7a5a3a),0,0.18,4.6);R.box(2.4,0.02,1.6,M(0x8e3b2b),-3.5,0.18,-0.2);}

// Superfícies exclusivas da Casa da Dona Marta, instaladas depois da geração do mundo.
function acabamentoCasaMarta(){
  const room=INTERIORS.marta_house;if(!room)return;
  const material=(paint,glow=0)=>{
    const c=makeCanvas(64,64),g=c.getContext('2d');
    const rect=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h);};
    let n=71401;
    const next=()=>((n=Math.imul(n,1664525)+1013904223>>>0)>>>16);
    const grain=(count,colors)=>{
      for(let i=0;i<count;i++){
        const x=next()%64,y=next()%64,w=1+next()%4;
        rect(x,y,w,1,colors[i%colors.length]);
      }
    };
    paint(rect,grain,next);
    const tex=toTex(c);tex.minFilter=THREE.NearestMipmapLinearFilter;tex.anisotropy=1;
    return new THREE.MeshLambertMaterial({map:tex,emissive:glow});
  };
  const plaster=(base,shadow)=>material((r,grain)=>{
    r(0,0,64,64,base);grain(150,['#fff8e726','#8a704611','#c4a88320']);
    for(const [x,y] of [[4,12],[31,23],[47,49],[10,56],[20,7]]){
      r(x,y,3,1,'#fff3d852');r(x+1,y+1,2,1,shadow);
    }
  });
  const tile=(palette,joint,speck)=>material((r,grain)=>{
    r(0,0,64,64,joint);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=16*i,y=16*j;
      r(x+1,y+1,15,15,palette[(i+2*j)%palette.length]);
      r(x+1,y+1,15,1,'#fff9ef35');r(x+1,y+15,15,1,'#5f4b3b25');
    }
    grain(36,speck);
  });
  const wood=(palette)=>material((r,grain,next)=>{
    for(let j=0;j<4;j++){
      const y=j*16;r(0,y,64,16,palette[j%palette.length]);r(0,y,64,1,'#35231d60');
      const cut=(j*22+16)%64;r(cut,y,1,16,'#3d291c80');
      for(let i=0;i<17;i++)r(next()%64,y+2+next()%13,3+next()%9,1,'#f7d8a342');
    }
    grain(110,['#542f182a','#f6d6af43']);
  });
  const woven=(color,accent)=>material((r,grain)=>{
    r(0,0,64,64,color);
    for(let i=0;i<64;i+=4){r(0,i,64,1,'#fff2db31');r(i,0,1,64,'#38292935');}
    for(let i=0;i<64;i+=16){
      r(0,i,64,2,accent);
      for(let x=0;x<64;x+=8)r(x,i+3,2,2,'#f3d8aa75');
    }
    grain(150,['#fff4d52c','#281e1a22']);
  });
  const paintedEdge=(base,light,shade)=>material(r=>{
    r(0,0,64,64,base);r(1,1,62,1,light);r(62,2,2,62,shade);
  });
  // Frente pintada à mão, outras faces lisas. Um atlas, uma chamada por caixa.
  const finishBox=(mesh,kind)=>{
    if(!mesh||mesh.geometry.type!=='BoxGeometry')return;
    const c=makeCanvas(128,64),g=c.getContext('2d'),cold=kind==='fridge',stove=kind==='stove';
    const fill=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h);};
    const base=cold?'#dedfd7':stove?'#535657':'#bd9b75';
    fill(0,0,128,64,base);
    // Separação de portas, puxadores e adesivo, só voltados para o cômodo.
    if(cold){
      fill(4,3,55,1,'#f3f2e6');fill(4,23,56,2,'#a3a9a3');fill(4,25,56,1,'#f9f8ed');
      fill(8,13,4,7,'#848d86');fill(8,30,4,11,'#848d86');fill(9,13,2,7,'#bbc3b9');fill(9,30,2,11,'#bbc3b9');
      fill(46,10,8,6,'#b84e44');fill(49,11,4,2,'#f1c88d');fill(5,60,54,2,'#adb1a7');
    }else if(stove){
      fill(4,4,56,9,'#777c7b');
      for(let x=10;x<=50;x+=10){fill(x,6,5,5,'#292d30');fill(x+2,6,1,2,'#c4beb0');}
      fill(6,17,52,39,'#26292c');fill(10,23,44,28,'#393e41');
      fill(11,24,42,7,'#505759');fill(9,17,46,3,'#b8b8a9');
      fill(66,1,30,62,'#676c6b');
      for(const x of[73,88])for(const y of[16,45]){
        fill(x-4,y-8,9,17,'#373a3a');
        fill(x-2,y-4,5,9,'#222626');
        fill(x-5,y,11,2,'#272a2a');fill(x,y-10,1,20,'#272a2a');
      }
    }else{
      fill(2,4,60,51,'#c6a881');fill(2,55,60,7,'#78644e');
      for(const x of[4,19,34,49]){
        fill(x,7,12,43,'#cdb18a');fill(x,49,12,1,'#9d7f61');fill(x+7,13,4,3,'#73604e');
      }
    }
    const tex=toTex(c);tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
    tex.minFilter=THREE.NearestMipmapLinearFilter;tex.anisotropy=1;
    // G() recicla caixas em outras construções. Nunca escrever na UV compartilhada.
    const {width,height,depth,widthSegments,heightSegments,depthSegments}=mesh.geometry.parameters;
    const geo=new THREE.BoxGeometry(width,height,depth,widthSegments,heightSegments,depthSegments);
    const uv=geo.attributes.uv,n=geo.attributes.normal;
    for(let i=0;i<uv.count;i++){
      const front=n.getZ(i)>.99,hob=stove&&n.getY(i)>.99;
      uv.setXY(i,(front?2+60*uv.getX(i):hob?67+28*uv.getX(i):112)/128,
        front||hob?(1+62*uv.getY(i))/64:0.5);
    }
    mesh.geometry=geo;
    mesh.material=new THREE.MeshLambertMaterial({map:tex});
    mesh.material.name='Marta: '+kind;
  };
  const mats={
    wall:plaster('#f2e4cc','#b0946f67'),quiet:plaster('#e1dccb','#a79f7d55'),
    tile:tile(['#d7ab79','#dfb689','#cfa076','#e0bc90'],'#aa8768',['#f6e2be44','#9e77422f']),
    bath:tile(['#c9dbda','#dfe6dc','#bdcfca','#cfddd9'],'#9da9a6',['#fcf4e54b','#6f8f8328']),
    boards:wood(['#aa7451','#b27c54','#986649','#b37e59']),
    frame:wood(['#774d35','#895b42','#805539']),
    cabinet:wood(['#d6b585','#cfa97b','#dbb88a']),
    sofa:woven('#905a44','#744731'),rug:woven('#b2634a','#673d35'),
    bed:woven('#47718a','#34566b'),linen:woven('#e9debf','#d4c29d'),
    ceramic:paintedEdge('#e5e2d4','#f8f7ed','#aaa89c44'),
    metal:paintedEdge('#adbfc0','#e5eeee','#66838744'),
    counter:paintedEdge('#bca887','#cfb896','#89765d4a'),
    clay:material((r,grain)=>{
      r(0,0,64,64,'#a55b40');
      for(let y=6;y<64;y+=13){r(0,y,64,2,'#ca8261');r(0,y+2,64,1,'#854730');}
      grain(62,['#c786585a','#81463052']);
    }),
    leaves:material((r,grain,next)=>{
      r(0,0,64,64,'#547649');
      for(let i=0;i<210;i++){
        const x=next()%63,y=next()%63;
        r(x,y,2+(i%4),2,['#79915c','#305b43','#668b57'][i%3]);
        r(x+1,y,2,1,'#bad18a65');
      }
      grain(120,['#5e794c66','#223d2462']);
    }),
    glass:material(r=>{
      r(0,0,64,64,'#94afbb');r(0,36,64,28,'#9eb2ac');
      for(let y=0;y<49;y++)r(45-y*.68,y,4,1,'#e6eff078');
      r(0,0,2,64,'#ebf3df6e');
    },0x273039)
  };
  for(const o of room.g.children){
    if(!o.isMesh||!o.material?.isMeshLambertMaterial||o.material.transparent)continue;
    if(o.name==='Marta: geladeira'){finishBox(o,'fridge');continue;}
    if(o.name==='Marta: fogão'){finishBox(o,'stove');continue;}
    if(o.name==='Marta: gabinete da pia'){finishBox(o,'cabinet');continue;}
    const old=o.material,tex=old.map,color=old.color.getHex(),x=o.position.x-room.ox,z=o.position.z-room.oz,y=o.position.y;
    let k;
    if(tex===TEX.w_paper)k=z<-2.5?'quiet':'wall';
    else if(tex===TEX.w_kitchen)k=z<-4&&x>3&&y<1?'ceramic':'bath';
    else if(tex===TEX.f_tiles)k=y<.2&&x<0?'bath':'tile';
    else if(tex===TEX.f_wood)k=y<.2?'boards':'cabinet';
    else if(tex===TEX.f_marble)k='counter';
    else if(tex===TEX.f_concrete&&color===0x879a9f)k='metal';
    else if(tex===TEX.trunk)k='frame';
    else if(tex===TEX.leaves)k='leaves';
    else if(!tex||tex===TEX.paint){
      if(color===0xbfe0ff&&o.geometry.type==='PlaneGeometry')k='glass';
      else if(color===0x7a4a2a)k='sofa';
      else if(color===0x8e3b2b||color===0x7a5a3a)k='rug';
      else if(color===0x3d6b9a)k='bed';
      else if(color===0xf4f4f4&&y<.9)k='linen';
      else if(color===0xf6f6f6||color===0xe8e8e8)k='ceramic';
      else if(color===0xcdd4d0||color===0x5a696e)k='metal';
    }
    if(k)o.material=mats[k];
  }
  // Filtro de barro de bancada, decorativo; todo o volume fica sobre a caixa já sólida.
  const prop=(name,mat,boxes)=>{
    const geo=mergeBoxes(boxes.map(([w,h,d,x,y,z])=>({geo:new THREE.BoxGeometry(w,h,d),x,y,z})));
    geo.clearGroups();
    addMesh(geo,mat,room.ox+5.66,1.117,room.oz-4.93,false,true,room.g).name=name;
  };
  prop('Marta: filtro de barro',mats.clay,[
    [.33,.055,.32,0,.0275,0],[.38,.24,.36,0,.17,0],[.42,.04,.40,0,.31,0],
    [.38,.18,.36,0,.42,0],[.34,.035,.32,0,.5275,0],[.09,.05,.08,0,.568,0]
  ]);
  prop('Marta: torneira do filtro',new THREE.MeshLambertMaterial({color:0x3d5550}),[
    [.065,.055,.085,0,.19,.21],[.047,.065,.052,0,.165,.253],[.092,.023,.035,0,.227,.225]
  ]);
}

// Vitrine de arte opt-in: só pede a malha quando Lucas entra na Casa 12.
const martaDetalheAtivo=new URLSearchParams(location.search).get('cv-marta')==='detalhe-glb';
let martaDetalheCarga;
function carregarDetalhesMarta(room){
  if(!martaDetalheAtivo||room.id!=='marta_house')return Promise.resolve(false);
  if(martaDetalheCarga)return martaDetalheCarga;
  martaDetalheCarga=new Promise(resolve=>{
    const names=['Sala','Cozinha','Lucas','Gabriel','Banheiro'];
    const load=()=>new THREE.GLTFLoader().load('assets/cidade-viva/marta-detalhe.glb',({scene:model})=>{
      const parts=names.map(name=>model.getObjectByName(name));
      if(parts.some(m=>!m?.isMesh||!m.geometry.hasAttribute('color'))){resolve(false);return;}
      const material=new THREE.MeshLambertMaterial({vertexColors:true});
      for(const mesh of parts){mesh.material=material;mesh.receiveShadow=true;mesh.castShadow=false;}
      model.name='Marta: detalhes Blender';
      model.position.set(room.ox,0,room.oz);
      room.g.add(model);
      resolve(true);
    },undefined,()=>resolve(false));
    if(THREE.GLTFLoader)load();
    else{
      const script=document.createElement('script');script.src='assets/vendor/three-r128-GLTFLoader.js';
      script.onload=()=>THREE.GLTFLoader?load():resolve(false);
      script.onerror=()=>resolve(false);
      document.head.append(script);
    }
  });
  return martaDetalheCarga;
}
