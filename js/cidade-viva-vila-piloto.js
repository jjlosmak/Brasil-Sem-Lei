'use strict';
// CV0-V2b: prévia isolada. A fachada mantém sua caixa sólida e a porta é uma transição.
const VilaCasaPiloto=(()=>{
  const enabled=new URLSearchParams(location.search).get('cv-vila')==='casa-piloto';
  const id='cv_vila_residencia', x=102.86706803087145;
  let access=null;
  function install(){
    if(!enabled||access||labMode)return;
    const front=VZ+28, same=(a,b)=>Math.abs(a-b)<1e-6;
    const lot=vilaRects.filter(([lx,lz,w,d,y])=>same(lx,x-3)&&lz===front&&w===6&&d===8&&y===0);
    const shell=colliders.filter(b=>same(b.minX,x-3)&&same(b.maxX,x+3)&&b.minZ===front&&b.maxZ===front+8);
    const roof=COVER_ITEMS.some(([cx,y,z,w,h,d])=>same(cx,x)&&y===3.1&&z===front+4&&w===6.3&&h===.2&&d===8.3);
    if(lot.length!==1||shell.length!==1||!roof)return;
    if(DOORS.some(d=>d.map==='vila'&&Math.hypot(d.x-x,d.z-front)<5))return;
    const z=front-1.05;
    if(trafficRoad(x,z)||colliders.some(b=>circleAABB(x,z,.35,b)))return;

    // 5,5 × 7,5 úteis; 6 × 8 externos. Piso .15 a teto 2.8, sem escala artificial.
    const width=5.5,depth=7.5,h=2.8;
    const canvas=canvasTex(32,32,g=>{
      g.fillStyle='#9b8066';g.fillRect(0,0,32,32);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        g.fillStyle=['#d2b69b','#ceb197','#c6ac91'][(i+2*j)%3];g.fillRect(i*8+1,j*8+1,7,7);
      }
    });
    canvas.minFilter=THREE.NearestMipmapLinearFilter;
    const floor=new THREE.MeshLambertMaterial({map:canvas});
    const wall=new THREE.MeshLambertMaterial({color:0xe9d9bd});
    const room=makeRoom(id,'CASA PILOTO',740,5.75,7.75,h,floor,wall,{thickness:.25,entry:[1.14,2.27,1.285,2.59]});
    const X=p=>p-width/2,Z=p=>depth/2-p;
    const wood=new THREE.MeshLambertMaterial({color:0x986a48}),linen=new THREE.MeshLambertMaterial({color:0x477585});
    const box=(x0,x1,z0,z1,y0,y1,mat,collide=false)=>{
      const xx=X((x0+x1)/2),zz=Z((z0+z1)/2);
      const piece=room.box(x1-x0,y1-y0,z1-z0,mat,xx,(y0+y1)/2,zz,false,false);
      if(collide)colliders.push({minX:room.ox+X(x0),maxX:room.ox+X(x1),minZ:room.oz+Z(z1),maxZ:room.oz+Z(z0)});
      return piece;
    };
    for(const [a,b] of [[0,1.1],[2.15,3.4],[4.4,width]])box(a,b,4,4.12,.15,h,wall,true);
    box(3.08,3.2,4.12,depth,.15,h,wall,true);
    for(const [a,b] of [[1.1,2.15],[3.4,4.4]]){
      box(a,b,4,4.12,2.32,h,wall);box(a,b,3.99,4.13,2.28,2.32,wood);
    }
    box(.18,.97,.9,2.7,.15,.62,M(0xaa795a),true);
    box(.18,.30,.9,2.7,.62,1.16,M(0xaf795c));
    box(4.9,5.5,.55,3.25,.15,1.04,wood,true);
    box(4.90,5.5,.55,3.25,1.04,1.105,M(0xb5a48f));
    box(.3,1.72,5.05,7.12,.15,.55,wood,true);
    const quilt=box(.32,1.70,5.06,7.11,.55,.70,linen);
    quilt.name='Vila piloto: colcha';
    if(new URLSearchParams(location.search).get('cv-arte')==='colcha-blender'){
      // Mantém a geometria, a colisão e o material anterior se a textura não carregar.
      new THREE.TextureLoader().load('assets/cidade-viva/vila-colcha.png',tex=>{
        tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestMipmapLinearFilter;
        quilt.material=new THREE.MeshLambertMaterial({map:tex});
        quilt.material.name='Vila piloto: algodão Blender';
      },undefined,()=>{});
    }
    box(.54,1.47,6.67,7.06,.70,.82,M(0xf0e7d0));
    box(4.48,5.2,6.54,7.30,.15,.57,M(0xf1eee4),true);
    box(4.52,5.16,7.12,7.30,.57,.92,M(0xf1eee4));
    box(4.60,5.5,4.86,5.44,.15,.83,M(0xb9c8c3),true);
    box(4.59,5.5,4.85,5.45,.83,.95,M(0xecebe1));
    for(const [xx,zz] of [[2.60,2],[1.52,5.4],[4.08,5.45]])
      room.box(.32,.045,.32,new THREE.MeshLambertMaterial({color:0xfff3d1,emissive:0xc4a96c}),X(xx),2.73,Z(zz),false,false);

    // Só este detalhe é acrescentado no exterior. Nenhum colisor que mude a rota.
    plane(mapGroups.vila,1.14,2.27,wood,x,1.135,front-.025,Math.PI);
    access={x,z,face:0};
  }
  function prompt(){
    if(!access||curMap!=='vila'||player.car||indoor)return null;
    const p=focusPos();
    if(Math.hypot(p.x-access.x,p.z-access.z)>.72||trafficRoad(p.x,p.z))return null;
    return {label:'E — Entrar: Casa piloto (Vila Aurora)',fn:()=>enterInterior(id,access.x,access.z,access.face)};
  }
  return {install,prompt};
})();
