'use strict';
// =====================================================================================
//  ETAPA 9 — PESADOS NOVOS NO ESTILO BLOCO: guincho, caminhão de lixo, bombeiros,
//  micro-ônibus, ônibus rodoviário, caminhão-tanque e frigorífico. Circulam no trânsito
//  de Porto Dourado (não estão à venda).
// =====================================================================================
const HEAVY2={
  micro:{name:'Micro 9.160',cat:'Micro-ônibus',L:8.4,col:0xf2f2f0,speed:24,mass:6500,seats:22},
  rodoviario:{name:'Estrela 420',cat:'Ônibus rodoviário',L:13,col:0xf4f4f4,speed:26,mass:15000,seats:46},
  guincho:{name:'Socorro 10',cat:'Guincho plataforma',L:7.8,col:0xf2c230,speed:24,mass:7500,seats:2},
  lixo:{name:'Coleta 17',cat:'Caminhão de lixo',L:8.2,col:0x2e8b57,speed:20,mass:14000,seats:3},
  bombeiros:{name:'ABT 14',cat:'Caminhão dos bombeiros',L:8.6,col:0xc0281e,speed:26,mass:13000,seats:6},
  tanque:{name:'Tanque 24',cat:'Caminhão-tanque',L:8.4,col:0xe8e8e8,speed:22,mass:16000,seats:2},
  frigorifico:{name:'Frio 13',cat:'Caminhão frigorífico',L:7.8,col:0xf6f6f6,speed:22,mass:9000,seats:2}};
for(const t in HEAVY2){const h=HEAVY2[t];CATALOG[t]={maker:'titan',model:h.name,cat:h.cat,price:0,speed:h.speed,accel:0.42,mass:h.mass,seats:h.seats,drive:'truck'};BASE_SPEED[t]=h.speed;}
function signTex(txt,bg,fg,w,h){return canvasTex(w||96,h||16,g=>{g.fillStyle=bg;g.fillRect(0,0,w||96,h||16);g.fillStyle=fg;g.font='bold '+Math.round((h||16)*0.68)+'px Arial';g.textAlign='center';g.fillText(txt,(w||96)/2,(h||16)*0.76);},true);}
function makeHeavy2(type,color){const H=HEAVY2[type],g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const body=M(color!=null&&type!=='bombeiros'&&type!=='lixo'?color:H.col),bodyMeshes=[];
  const add=(w,h,d,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(G(+w.toFixed(3),+h.toFixed(3),+d.toFixed(3)),m);me.position.set(x,y,z);me.castShadow=!!cast;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  const plane=(w,h,m,x,y,z,ry,par)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);me.position.set(x,y,z);me.rotation.y=ry||0;(par||det).add(me);return me;};
  const W=2.45,hw=W/2,L=H.L,f=-L/2,r=L/2,wheels=[],R=0.52,tw=0.34,rimM=rimMat('steel',0xd0d4d8);
  const tire=new THREE.CylinderGeometry(R,R,tw,12).rotateZ(Math.PI/2),rp=new THREE.PlaneGeometry(R*1.4,R*1.4).rotateY(Math.PI/2),rn=new THREE.PlaneGeometry(R*1.4,R*1.4).rotateY(-Math.PI/2);
  const wheel=(z,dual)=>{for(const s of[-1,1]){const pv=new THREE.Group();pv.position.set(s*(hw-0.22),R,z);g.add(pv);const w=new THREE.Mesh(tire,[TREAD_MAT,SIDEWALL_MAT,SIDEWALL_MAT]);w.castShadow=true;pv.add(w);
      const o=new THREE.Mesh(s>0?rp:rn,rimM);o.position.x=s*(tw/2+0.004);w.add(o);if(dual)w.scale.x=1.5;wheels.push({pv,w});}};
  // ---- cabine em bloco (frente chata de caminhão) ----
  const cab=(len,h,crew)=>{const z0=f,base=0.62;add(W,h*0.5,len,body,0,base+h*0.25,z0+len/2,bg,true);add(W-0.06,h*0.5,len-0.3,body,0,base+h*0.75,z0+len/2+0.15,bg,true);
    const ws=add(W-0.2,h*0.4,0.05,GLASS_MAT,0,base+h*0.72,z0+0.14);ws.rotation.x=0.12;for(const s of[-1,1]){add(0.04,h*0.34,Math.min(1,len*0.45),GLASS_MAT,s*(hw-0.01),base+h*0.72,z0+0.7);
      add(0.14,0.34,0.06,TRIM,s*(hw+0.18),base+h*0.68,z0+0.25,det);add(0.04,0.3,0.05,M(0x9ab0c0,'paint'),s*(hw+0.18),base+h*0.68,z0+0.21,det);}
    if(crew)for(const s of[-1,1])add(0.04,h*0.3,0.9,GLASS_MAT,s*(hw-0.01),base+h*0.72,z0+len-0.7);
    plane(W*0.62,h*0.24,grilleMat('big'),0,base+h*0.3,z0-0.006,Math.PI);for(const s of[-1,1]){const hl=plane(0.46,0.2,lightMat('h','rect'),s*(hw-0.32),base+0.22,z0-0.007,Math.PI);hl.scale.x=s;}
    add(W+0.04,0.32,0.22,BUMP_MAT,0,0.48,z0+0.05,bg,true);plane(0.4,0.16,grilleMat('intake'),0,0.48,z0-0.065,Math.PI);
    const em=new THREE.Mesh(new THREE.PlaneGeometry(0.28,0.28),EMBLEMS.titan);em.position.set(0,base+h*0.47,z0-0.01);em.rotation.y=Math.PI;det.add(em);
    add(W-0.3,0.25,0.35,DASH,0,base+h*0.56,z0+0.4,det);for(const x of[-0.55,0.55])add(0.5,0.6,0.15,SEAT,x,base+h*0.58,z0+1.35,det);
    add(W-0.2,0.02,len-0.2,CABIN,0,base+h*0.5+0.012,z0+len/2,det);add(W-0.3,0.02,len-0.5,HEADLINER,0,base+h*0.98,z0+len/2+0.15,det);
    const sw=new THREE.Group();sw.position.set(-0.55,base+h*0.62,z0+0.62);sw.rotation.x=-0.9;det.add(sw);const ring=new THREE.Mesh(wheelTorus,TRIM);ring.scale.setScalar(1.4);sw.add(ring);
    return{sw,seat:{x:-0.55,y:base+h*0.62+0.05,z:z0+1.3},top:base+h};};
  const tails=(y,z)=>{for(const s of[-1,1]){const t=plane(0.3,0.42,lightMat('t','tall'),s*(hw-0.22),y,z+0.006,0);}add(W,0.28,0.2,BUMP_MAT,0,0.5,z-0.08);};
  const chassis=(z0,z1)=>add(W-0.5,0.3,z1-z0,TRIM,0,0.72,(z0+z1)/2);
  let C,top;
  if(type==='micro'||type==='rodoviario'){const coach=type==='rodoviario',Ht=coach?3.55:2.95,wb=coach?1.15:0.75;
    add(W,wb,L-0.1,body,0,0.45+wb/2,0,bg,true);for(const side of [-1,1])add(0.025,coach?1.25:1.1,L-0.3,GLASS_DARK,side*(hw-0.015),0.45+wb+(coach?0.62:0.55),0.1);add(W-0.06,coach?1.25:1.1,0.025,GLASS_DARK,0,0.45+wb+(coach?0.62:0.55),r-0.06);add(W,Ht-(0.45+wb+(coach?1.25:1.1)),L-0.1,body,0,(Ht+0.45+wb+(coach?1.25:1.1))/2,0,bg,true);
    for(let z=f+1.6;z<r-0.6;z+=coach?1.6:1.25)for(const s of[-1,1])add(0.06,coach?1.25:1.1,0.09,body,s*hw,0.45+wb+(coach?0.62:0.55),z);
    const ws=add(W-0.1,coach?1.6:1.35,0.06,GLASS_MAT,0,coach?2.1:1.75,f+0.05);ws.rotation.x=coach?-0.08:0;
    add(W+0.02,0.14,L-0.2,M(coach?0x1d4fa0:0xf2c230),0,0.45+wb-0.1,0,det);for(const s of[-1,1]){const hl=plane(0.44,0.18,lightMat('h','slim'),s*(hw-0.34),0.85,f-0.006,Math.PI);hl.scale.x=s;}
    plane(W*0.5,0.22,grilleMat('mesh'),0,0.85,f-0.006,Math.PI);add(W+0.04,0.3,0.22,BUMP_MAT,0,0.45,f+0.05,bg,true);
    const sign=plane(1.9,0.3,new THREE.MeshBasicMaterial({map:signTex(coach?'SÃO BENTO · RODOVIÁRIA':'LOTAÇÃO 08 · VILA','#111','#ffb000',128,16)}),0,Ht-0.28,f-0.01,Math.PI);
    if(coach)for(let z=f+2.6;z<r-2.4;z+=1.9)for(const s of[-1,1])add(0.02,0.7,1.6,M(0xaab0b6),s*(hw+0.008),0.75,z,det);
    for(const z of[f+0.8])add(0.05,coach?2.4:2.0,0.9,M(0x223344),hw+0.01,coach?1.6:1.4,z,det);
    tails(1.2,r);add(W-0.4,0.3,0.4,DASH,0,1.5,f+0.5,det);add(W-0.1,0.02,L-0.4,CABIN,0,0.45+wb+0.012,0,det);add(W-0.1,0.02,L-0.4,HEADLINER,0,Ht-0.08,0,det);
    for(let z=f+2.2;z<r-1;z+=coach?1.0:1.05)for(const x of[-0.62,0.62])add(0.48,0.6,0.15,M(coach?0x5a2d82:0x2a5a9a),x,0.45+wb+0.35,z,det);
    const sw=new THREE.Group();sw.position.set(-0.6,1.75,f+0.9);sw.rotation.x=-1.0;det.add(sw);const rg=new THREE.Mesh(wheelTorus,TRIM);rg.scale.setScalar(1.5);sw.add(rg);
    C={sw,seat:{x:-0.6,y:coach?2.2:1.95,z:f+1.3}};top=Ht;wheel(f+(coach?2.6:1.9));wheel(r-(coach?3.2:2.2),true);if(coach)wheel(r-1.9,true);}
  else{const crew=type==='bombeiros',cl=crew?3.0:2.2;C=cab(cl,crew?2.3:2.15,crew);top=C.top;const bz0=f+cl+0.15;chassis(bz0-0.2,r-0.3);
    if(type==='frigorifico'){add(W+0.1,2.6,r-bz0-0.1,M(0xf6f6f6),0,2.05,(bz0+r)/2,bg,true);add(1.4,0.7,0.5,M(0xcfd3d7),0,top+0.05,bz0+0.1,bg,true);plane(1.1,0.5,grilleMat('mesh'),0,top+0.05,bz0-0.155,Math.PI);
      for(const s of[-1,1])plane(3.2,0.8,new THREE.MeshBasicMaterial({map:signTex('❄ FRIGORÍFICO SANTA','#ffffff','#1d4fa0',128,24)}),s*(hw+0.06),2.2,(bz0+r)/2,s*Math.PI/2);tails(0.95,r-0.05);}
    if(type==='tanque'){const tk=new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.08,r-bz0-0.3,12).rotateX(Math.PI/2),M(0xd8dadc,'paint'));tk.position.set(0,1.95,(bz0+r)/2);tk.castShadow=true;bg.add(tk);
      for(let z=bz0+0.6;z<r-0.4;z+=1.4)add(2.24,0.08,0.1,M(0x9aa0a6),0,1.95,z);add(0.8,0.12,0.5,M(0x9aa0a6),0,3.05,(bz0+r)/2);
      const pl=new THREE.MeshBasicMaterial({map:signTex('INFLAMÁVEL 1203','#ff8a00','#111',96,16)});for(const s of[-1,1])plane(1.4,0.24,pl,s*1.1,1.4,(bz0+r)/2,s*Math.PI/2);plane(0.6,0.4,pl,0,1.3,r-0.14,0);tails(0.95,r-0.15);}
    if(type==='lixo'){add(W+0.05,2.4,r-bz0-1.2,body,0,1.95,(bz0+r-1.2)/2,bg,true);add(W-0.1,1.9,1.2,M(0x3a3d42),0,1.85,r-0.65,bg,true);const hp=add(W-0.3,0.9,0.1,M(0x111214),0,1.3,r-0.04);
      for(const s of[-1,1]){add(0.4,0.06,0.3,M(0x9aa0a6),s*(hw-0.3),0.6,r+0.1,det);add(0.04,1.2,0.04,M(0x9aa0a6),s*(hw-0.1),1.4,r+0.02,det);}
      for(const s of[-1,1])plane(2.6,0.5,new THREE.MeshBasicMaterial({map:signTex('LIMPEZA URBANA','#ffffff','#2e8b57',96,18)}),s*(hw+0.035),2.0,(bz0+r-1.2)/2,s*Math.PI/2);tails(2.3,r-0.05);}
    if(type==='guincho'){add(W,0.18,r-bz0+0.4,M(0x2a2b2e),0,1.25,(bz0+r)/2+0.2,bg,true);for(const s of[-1,1])add(0.08,0.12,r-bz0+0.3,M(0xf2c230),s*(hw-0.05),1.4,(bz0+r)/2+0.2);
      add(0.3,1.2,0.3,M(0x2a2b2e),0,1.9,bz0+0.25);add(0.2,0.2,1.6,M(0xf2c230),0,2.45,bz0+0.95);add(0.02,1.0,0.02,M(0x111111),0,1.95,bz0+1.7);tails(0.95,r+0.35);
      add(1.2,0.1,0.3,TRIM,0,top+0.07,f+1.0);for(const s of[-1,1])add(0.5,0.13,0.26,M(0xffa000,'paint',{emissive:0xffa000,emissiveIntensity:0.7}),s*0.32,top+0.18,f+1.0);}
    if(type==='bombeiros'){add(W+0.05,2.2,r-bz0,body,0,1.85,(bz0+r)/2,bg,true);for(let z=bz0+0.3;z<r-0.5;z+=1.1)for(const s of[-1,1])add(0.02,1.4,0.95,M(0xbfc4c9,'paint'),s*(hw+0.035),1.65,z+0.45,det);
      for(const s of[-1,1])add(0.06,0.06,r-bz0+0.6,M(0xd8dadc,'paint'),s*0.5,3.05,(bz0+r)/2-0.2);for(let z=bz0-0.2;z<r+0.2;z+=0.4)add(1.0,0.04,0.05,M(0xd8dadc,'paint'),0,3.05,z);
      add(W+0.06,0.14,L-0.3,M(0xf2f2f0),0,1.0,0.1,det);add(1.4,0.1,0.32,TRIM,0,top+0.07,f+0.9);add(0.6,0.15,0.3,MAT_RED,-0.38,top+0.18,f+0.9);add(0.6,0.15,0.3,MAT_RED,0.38,top+0.18,f+0.9);
      for(const s of[-1,1])plane(1.6,0.34,new THREE.MeshBasicMaterial({map:signTex('BOMBEIROS 193','#c0281e','#ffffff',96,18)}),s*(hw+0.04),2.55,bz0+0.9,s*Math.PI/2);tails(1.1,r);}
    wheel(f+1.15);wheel(r-1.3,true);}
  const parts=baseParts(g,bg,det,L);parts.beam.position.z=f-5;parts.hood.position.set(0,1.2,f+0.6);parts.exhaust.position.set(0.5,0.4,r);
  return Object.assign(parts,{group:g,bg,det,wheels,L,bodyMeshes,door:null,steerW:C.sw,trailer:null,trailerYaw:0,seat:C.seat,heavy:true,top});}
const _makeCarH2=makeCar;
makeCar=function(type,color){return HEAVY2[type]?makeHeavy2(type,color):_makeCarH2(type,color);};
// no trânsito: de vez em quando um dos novos entra no lugar de um carro comum
const _spawnVehicleH2=spawnVehicle;
spawnVehicle=function(o){if(o.mode==='civ'&&!o.fixed&&(!o.type||o.type==='sedan')&&Math.random()<0.07)o.type=mpick(['micro','rodoviario','guincho','lixo','frigorifico','tanque','bombeiros','micro','lixo','frigorifico']);return _spawnVehicleH2(o);};
