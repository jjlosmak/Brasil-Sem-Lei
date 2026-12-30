'use strict';
// =====================================================================================
//  VEÍCULOS SEMIRREALISTAS ESTILIZADOS — fabricantes fictícios, catálogo e modelos
//  Substitui o makeCar antigo (caixas) por carrocerias com perfil (capô, para-brisa
//  inclinado, colunas, caixas de roda), vidros transparentes, interior com bancos,
//  painel e volante, porta do motorista que abre, setas, faróis, placas e emblema.
// =====================================================================================
const MAKERS={
  eon:{name:'Eon Motors',col:'#19c3a6',bg:'#0d1b24',letter:'E',desc:'Elétricos modernos'},
  aurora:{name:'Aurora Automotive',col:'#e8b04a',bg:'#1c1c2a',letter:'A',desc:'Sedãs e híbridos'},
  bravus:{name:'Bravus',col:'#d9541e',bg:'#222',letter:'B',desc:'Caminhonetes e SUVs'},
  vertice:{name:'Vértice',col:'#e8e8e8',bg:'#7a0f14',letter:'V',desc:'Esportivos e luxo'},
  uniao:{name:'União Motors',col:'#2e86de',bg:'#f4f4f4',letter:'U',desc:'Carros populares'},
  titan:{name:'Titan Industrial',col:'#f2c230',bg:'#1e1e1e',letter:'T',desc:'Caminhões e pesados'},
};
// catálogo: para criar um carro novo basta acrescentar uma linha aqui (e um perfil em CAR_SPECS)
const CATALOG={
  sedan:{maker:'aurora',model:'Brisa',cat:'Sedã médio',price:98000,speed:30,accel:1,mass:1300,seats:5},
  taxi:{maker:'aurora',model:'Brisa Táxi',cat:'Táxi',price:0,speed:30,accel:1,mass:1300,seats:5},
  police:{maker:'aurora',model:'Brisa Patrulha',cat:'Viatura',price:0,speed:35,accel:1.15,mass:1400,seats:4},
  hatch:{maker:'uniao',model:'Pixel',cat:'Hatch compacto',price:72000,speed:27,accel:0.9,mass:1050,seats:5},
  ev:{maker:'eon',model:'Lumen',cat:'Sedã elétrico',price:189000,speed:36,accel:1.5,mass:1800,seats:5,ev:true,range:520},
  suv:{maker:'bravus',model:'Serra',cat:'SUV familiar',price:165000,speed:29,accel:0.95,mass:1750,seats:7},
  pickup:{maker:'bravus',model:'Tropa',cat:'Caminhonete',price:210000,speed:28,accel:0.9,mass:2000,seats:5},
  sports:{maker:'vertice',model:'Aracá GT',cat:'Cupê esportivo',price:540000,speed:40,accel:1.6,mass:1400,seats:2},
  muscle:{maker:'vertice',model:'Trovão V8',cat:'Esportivo clássico',price:320000,speed:37,accel:1.4,mass:1600,seats:4},
  fusca:{maker:'uniao',model:'Besouro 1300',cat:'Popular antigo',price:25000,speed:25,accel:0.7,mass:800,seats:4},
  kombi:{maker:'uniao',model:'Lotação',cat:'Perua antiga',price:38000,speed:22,accel:0.6,mass:1200,seats:9},
  van:{maker:'titan',model:'Carga 5',cat:'Van de entregas',price:180000,speed:24,accel:0.7,mass:2600,seats:3},
};
Object.assign(CATALOG,{
  popular:{maker:'uniao',model:'Bairro 1.0',cat:'Hatch popular',price:42000,speed:25,accel:0.85,mass:950,seats:5},
  compact:{maker:'aurora',model:'Caminho',cat:'Sedã compacto',price:68000,speed:28,accel:0.95,mass:1120,seats:5},
  utility:{maker:'uniao',model:'Lida',cat:'Picape compacta',price:75000,speed:26,accel:0.9,mass:1150,seats:2}
});
Object.keys(CATALOG).forEach(k=>{BASE_SPEED[k]=CATALOG[k].speed;});
function carName(type){const c=CATALOG[type];return c?MAKERS[c.maker].name+' '+c.model:type;}
// perfis: L comprimento, W largura, clr vão livre, bh altura da carroceria, wf/zf/zr/wr = base do para-brisa,
// início do teto, fim do teto, base do vidro traseiro (z, frente = negativo), top = altura da cabine
const CAR_SPECS={
  sedan:{L:4.5,W:1.9,clr:0.3,bh:0.62,top:0.6,wf:-0.8,zf:-0.08,zr:0.95,wr:1.55,nose:0.3,tail:0.25},
  ev:{L:4.7,W:1.92,clr:0.28,bh:0.6,top:0.56,wf:-1.05,zf:-0.25,zr:0.85,wr:1.95,nose:0.42,tail:0.3,ev:1},
  hatch:{L:3.95,W:1.75,clr:0.3,bh:0.62,top:0.64,wf:-0.6,zf:0.02,zr:1.3,wr:1.62,nose:0.3,tail:0.12},
  suv:{L:4.75,W:2.0,clr:0.45,bh:0.78,top:0.7,wf:-0.95,zf:-0.4,zr:1.85,wr:2.12,nose:0.25,tail:0.1},
  pickup:{L:5.2,W:2.0,clr:0.48,bh:0.75,top:0.72,wf:-1.0,zf:-0.62,zr:0.42,wr:0.55,nose:0.22,tail:0.05,bed:1},
  sports:{L:4.5,W:2.0,clr:0.22,bh:0.5,top:0.46,wf:-0.45,zf:0.3,zr:0.85,wr:1.85,nose:0.45,tail:0.3},
  muscle:{L:4.75,W:2.0,clr:0.3,bh:0.6,top:0.5,wf:-0.2,zf:0.3,zr:1.05,wr:1.55,nose:0.18,tail:0.15},
  fusca:{L:4.05,W:1.76,clr:0.32,bh:0.56,top:0.66,wf:-0.55,zf:-0.1,zr:0.65,wr:1.65,nose:0.7,tail:0.55,round:1},
  kombi:{L:4.5,W:1.9,clr:0.32,bh:0.95,top:0.85,wf:-2.2,zf:-2.02,zr:2.1,wr:2.2,nose:0.1,tail:0.08,two:0xf4f2ec},
  van:{L:5.3,W:2.05,clr:0.35,bh:1.05,top:0.95,wf:-1.95,zf:-1.5,zr:2.6,wr:2.62,nose:0.25,tail:0.05,dark:1},
};
CAR_SPECS.popular={L:3.82,W:1.65,clr:0.26,bh:0.61,top:0.58,wf:-0.72,zf:-0.16,zr:1.15,wr:1.63,nose:0.22,tail:0.08};
CAR_SPECS.compact={L:4.32,W:1.72,clr:0.28,bh:0.61,top:0.58,wf:-0.92,zf:-0.22,zr:0.68,wr:1.23,nose:0.26,tail:0.25};
CAR_SPECS.utility={L:4.38,W:1.72,clr:0.34,bh:0.64,top:0.62,wf:-0.97,zf:-0.45,zr:0.25,wr:0.38,nose:0.24,tail:0.06,bed:1};
CAR_SPECS.taxi=CAR_SPECS.police=CAR_SPECS.sedan;
const GLASS_MAT=new THREE.MeshLambertMaterial({color:0x1d2c3a,transparent:true,opacity:0.28,depthWrite:false});
const GLASS_DARK=new THREE.MeshLambertMaterial({color:0x10161d});
const TIRE_MAT=M(0x161616),RIM_MAT=M(0xb8bcc2,'paint'),TRIM=M(0x1c1c1e),CHROME=M(0xd0d4d8,'paint'),SEAT=M(0x2a2622),DASH=M(0x18181a),CABIN=M(0x3a3734),HEADLINER=M(0x8c867c);
const AMBER=0xffa020;
const tireGeo=new THREE.CylinderGeometry(0.38,0.38,0.27,16).rotateZ(Math.PI/2),rimGeo=new THREE.CylinderGeometry(0.23,0.23,0.29,10).rotateZ(Math.PI/2),hubGeo=new THREE.CylinderGeometry(0.07,0.07,0.31,6).rotateZ(Math.PI/2);
const wheelTorus=new THREE.TorusGeometry(0.17,0.028,6,14);
// placas Mercosul fictícias e emblemas
const PLATES=[];for(let i=0;i<10;i++){const L='ABCDEFGHJKLMNPRSTUVWXYZ',r=()=>L[Math.floor(Math.random()*L.length)],d=()=>Math.floor(Math.random()*10);
  const txt=r()+r()+r()+d()+r()+d()+d();PLATES.push(canvasTex(64,20,g=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,64,20);g.fillStyle='#1d3f9c';g.fillRect(0,0,64,5);
    g.fillStyle='#fff';g.font='bold 4px Arial';g.fillText('BRASIL',24,4.3);g.fillStyle='#111';g.font='bold 12px Arial';g.textAlign='center';g.fillText(txt,32,17.5);g.strokeStyle='#111';g.strokeRect(0.5,0.5,63,19);},true));}
const EMBLEMS={};for(const k in MAKERS){const m=MAKERS[k];EMBLEMS[k]=new THREE.MeshBasicMaterial({map:canvasTex(16,16,g=>{g.fillStyle=m.bg;g.beginPath();g.arc(8,8,7.5,0,7);g.fill();g.strokeStyle=m.col;g.lineWidth=1.5;g.stroke();
  g.fillStyle=m.col;g.font='bold 10px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(m.letter,8,8.5);},true),transparent:true});}
const SCREEN_MAT=new THREE.MeshBasicMaterial({map:canvasTex(32,16,g=>{const gr=g.createLinearGradient(0,0,32,16);gr.addColorStop(0,'#0a2a4a');gr.addColorStop(1,'#1b6fa8');g.fillStyle=gr;g.fillRect(0,0,32,16);
  g.fillStyle='#7fe0ff';g.fillRect(2,2,10,1);g.fillRect(2,5,14,1);g.fillStyle='#19c3a6';g.fillRect(20,3,9,9);g.fillStyle='#fff';g.fillRect(23,6,3,3);},true)});
const GAUGE_MAT=new THREE.MeshBasicMaterial({map:canvasTex(32,16,g=>{g.fillStyle='#111';g.fillRect(0,0,32,16);g.strokeStyle='#ddd';g.lineWidth=1;for(const cx of[8,24]){g.beginPath();g.arc(cx,9,6,Math.PI*0.8,Math.PI*2.2);g.stroke();}
  g.strokeStyle='#f33';g.beginPath();g.moveTo(8,9);g.lineTo(5,5);g.moveTo(24,9);g.lineTo(27,6);g.stroke();},true)});

function makeCar(type,color){const S=CAR_SPECS[type]||CAR_SPECS.sedan,cat=CATALOG[type]||CATALOG.sedan;
  const g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const body=M(color),bodyMeshes=[];
  const L=S.L,W=S.W,hw=W/2,clr=S.clr,belt=clr+S.bh,top=belt+S.top;
  const add=(w,h,d,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(G(w,h,d),m);me.position.set(x,y,z);me.castShadow=!!cast;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  // placa inclinada entre dois pontos (perfil lateral y,z)
  const slab=(z1,y1,z2,y2,w,t,m,par,x)=>{const dz=z2-z1,dy=y2-y1,len=Math.hypot(dz,dy);const me=add(w,t,len,m,x||0,(y1+y2)/2,(z1+z2)/2,par,m===body);me.rotation.x=Math.atan2(-dy,dz);return me;};
  // ---- carroceria ----
  const lowH=S.bh*0.72,sh=S.bh-lowH;
  add(W-0.5,lowH,L-0.1,body,0,clr+lowH/2,0,bg,true);                               // chassis, behind wheel openings
  add(W-0.1,sh,L-S.nose-S.tail,body,0,clr+lowH+sh/2,(S.nose-S.tail)/2,bg,true);       // ombro/capô
  slab(-L/2+S.nose,belt,-L/2+0.02,belt-sh-0.08,W-0.1,0.16,body);                       // bico arredondado
  slab(L/2-S.tail,belt,L/2-0.02,belt-sh-0.05,W-0.1,0.16,body);                         // traseira arredondada
  if(S.round){for(const z of[-L/2+0.75,L/2-0.8])for(const s of[-1,1])add(0.32,0.42,1.05,body,s*(hw-0.12),clr+lowH+0.05,z,bg,true);} // paralamas do Besouro
  // caixas de roda e pneus
  const wz=L/2-(S.bed?1.05:0.9)-(S.round?0.05:0),wheels=[];
  for(const s of[-1,1]){
    for(const [a,b] of[[-L/2+0.05,-wz-0.43],[-wz+0.43,wz-0.43],[wz+0.43,L/2-0.05]])
      if(b>a)add(0.25,lowH,b-a,body,s*(hw-0.125),clr+lowH/2,(a+b)/2,bg,true);
    for(const z of[-wz,wz]){const arch=new THREE.Mesh(new THREE.TorusGeometry(0.43,0.045,5,12,Math.PI),TRIM);
      arch.rotation.y=Math.PI/2;arch.position.set(s*(hw+0.01),0.38,z);bg.add(arch);}
  }
  [[-hw+0.06,-wz],[hw-0.06,-wz],[-hw+0.06,wz],[hw-0.06,wz]].forEach(p=>{const pv=new THREE.Group();pv.position.set(p[0],0.38,p[1]);g.add(pv);
    const w=new THREE.Mesh(tireGeo,TIRE_MAT);w.castShadow=true;pv.add(w);const rim=new THREE.Mesh(rimGeo,RIM_MAT);w.add(rim);const hub=new THREE.Mesh(hubGeo,TRIM);w.add(hub);wheels.push({pv,w});});
  // ---- cabine: vidros inclinados, teto e colunas ----
  const gm=S.dark?GLASS_DARK:GLASS_MAT,cw=W-0.2,roofM=S.two?M(S.two):body;
  slab(S.wf,belt,S.zf,top,cw-0.04,0.05,GLASS_MAT);                                      // para-brisa
  slab(S.zr,top,S.wr,belt,cw-0.04,0.05,gm);                                             // vigia traseira
  add(cw,0.08,S.zr-S.zf+0.06,roofM,0,top+0.02,(S.zf+S.zr)/2,bg,true);                    // teto
  for(const s of[-1,1]){const x=s*(cw/2);
    add(0.04,top-belt,S.zr-S.zf,gm,x,(belt+top)/2,(S.zf+S.zr)/2);                        // janela lateral
    slab(S.wf,belt,S.zf,top,0.07,0.07,roofM,bg,x);slab(S.zr,top,S.wr,belt,0.07,0.07,roofM,bg,x); // colunas A e C
    add(0.07,top-belt,0.1,roofM,x,(belt+top)/2,S.zf+(S.zr-S.zf)*(S.bed?0.98:0.42));       // coluna B
    const fz=(S.wf+S.zf)/2,rz=(S.zr+S.wr)/2;
    if(S.zf-S.wf>0.15)add(0.04,(top-belt)*0.5,S.zf-S.wf,gm,x,belt+(top-belt)*0.25,fz);
    if(S.wr-S.zr>0.15)add(0.04,(top-belt)*0.5,S.wr-S.zr,gm,x,belt+(top-belt)*0.25,rz);}
  // caçamba
  if(S.bed){const bz=(S.wr+L/2)/2,bl=L/2-S.wr-0.1;for(const s of[-1,1])add(0.1,0.42,bl,body,s*(hw-0.05),belt+0.2,bz,bg,true);add(W,0.42,0.1,body,0,belt+0.2,L/2-0.06,bg,true);add(W-0.2,0.04,bl,TRIM,0,belt+0.01,bz);}
  // ---- porta do motorista (abre) ----
  const doorZ0=S.wf+0.05,doorLen=Math.min(1.15,(S.bed?S.wr:S.zf+(S.zr-S.zf)*0.42)-doorZ0-0.02),door=new THREE.Group();door.position.set(-hw-0.005,0,doorZ0);bg.add(door);
  add(0.05,S.bh-0.06,doorLen,body,0,clr+(S.bh-0.06)/2+0.03,doorLen/2,door);add(0.05,(top-belt)*0.92,doorLen-0.12,gm,0.02,belt+(top-belt)*0.46,doorLen/2+0.06,door);
  add(0.04,0.04,0.18,CHROME,-0.03,belt-0.12,doorLen-0.25,door);
  // ---- frente e traseira ----
  const fz=-L/2,rz=L/2,lightY=belt-sh*0.6-0.04;
  add(W+0.04,0.2,0.22,TRIM,0,clr+0.1,fz+0.06);add(W+0.04,0.2,0.22,TRIM,0,clr+0.1,rz-0.06);           // para-choques
  add(W*0.42,0.16,0.04,TRIM,0,lightY-0.02,fz-0.01);                                                 // grade
  for(const s of[-1,1]){add(0.44,0.13,0.06,MAT_HEAD,s*(hw-0.32),lightY,fz-0.005);add(0.4,0.12,0.05,MAT_TAIL,s*(hw-0.3),lightY+0.04,rz+0.005);}
  if(type==='popular'||type==='utility'){
    for(const s of[-1,1]){add(0.02,0.055,L-1,TRIM,s*(hw+0.008),clr+0.32,0,det);add(0.26,0.16,0.06,MAT_HEAD,s*(hw-0.26),lightY,fz-0.04);}
    for(let i=-2;i<=2;i++)add(W*0.38,0.018,0.045,CHROME,0,lightY+i*0.028,fz-0.04,det);
  }
  if(type==='compact')for(const s of[-1,1]){const lamp=add(0.5,0.11,0.06,MAT_HEAD,s*(hw-0.32),lightY+0.02,fz-0.03);lamp.rotation.z=s*0.14;}
  if(S.ev){add(W-0.3,0.035,0.05,MAT_HEAD,0,lightY+0.11,fz+0.01);add(W-0.2,0.05,0.05,MAT_TAIL,0,lightY+0.08,rz+0.01);}
  const indMatL=M(0x553300,'paint',{emissive:AMBER,emissiveIntensity:0}),indMatR=M(0x553300,'paint',{emissive:AMBER,emissiveIntensity:0});
  for(const z of[fz-0.01,rz+0.01]){add(0.1,0.08,0.05,indMatL,-hw+0.08,lightY,z,det);add(0.1,0.08,0.05,indMatR,hw-0.08,lightY,z,det);}
  // detalhes (só de perto): placas, emblema, retrovisores, maçanetas, frisos, limpadores
  const plate=new THREE.MeshBasicMaterial({map:PLATES[Math.floor(Math.random()*PLATES.length)]});
  const pf=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.16),plate);pf.position.set(0,clr+0.1,fz-0.18);pf.rotation.y=Math.PI;det.add(pf);
  const pr=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.16),plate);pr.position.set(0,clr+0.32,rz+0.02);det.add(pr);
  const em=new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.16),EMBLEMS[cat.maker]);em.position.set(0,lightY,fz-0.04);em.rotation.y=Math.PI;det.add(em);
  const em2=em.clone();em2.position.set(0,belt-0.1,rz+0.015);em2.rotation.y=0;det.add(em2);
  for(const s of[-1,1]){add(0.2,0.1,0.1,body,s*(hw+0.08),belt+0.08,S.wf+0.18,det);add(0.02,0.08,0.08,CHROME,s*(hw+0.18),belt+0.08,S.wf+0.18,det);
    add(0.02,0.03,0.16,CHROME,s*(hw+0.01),belt-0.12,S.zf+0.7,det);add(0.015,S.bh*0.6,0.02,TRIM,s*(hw+0.005),clr+S.bh*0.42,doorZ0+doorLen,det);}
  const wipers=[];for(const x of[-0.45,0.15]){const wp=new THREE.Group();wp.position.set(x,belt+0.04,S.wf+0.05);det.add(wp);add(0.55,0.02,0.03,TRIM,0.27,0,0,wp);wipers.push(wp);}
  // ---- interior ----
  const seatZ=S.zf+(S.zr-S.zf)*0.32,dashZ=S.wf+0.22;
  add(W-0.3,0.22,0.3,DASH,0,belt-0.02,dashZ,det);
  // acabamento interno: forro do teto e painéis escuros (por dentro não se vê a lataria)
  add(cw-0.1,0.02,S.zr-S.zf-0.04,HEADLINER,0,top-0.03,(S.zf+S.zr)/2,det);
  add(cw-0.1,0.02,Math.max(0.2,S.zr-dashZ-0.1),CABIN,0,belt+0.012,(dashZ+0.15+S.zr)/2,det);
  for(const sd of[-1,1])add(0.03,0.16,Math.max(0.2,S.zr-S.wf-0.1),CABIN,sd*(cw/2-0.06),belt+0.06,(S.wf+S.zr)/2,det);
  add(0.06,0.025,0.13,M(0x2a2a2e),0.04,top-0.06,S.zf+0.12,det);                           // retrovisor interno
  for(const x of[-0.42,0.42]){add(0.46,0.14,0.48,SEAT,x,clr+0.42,seatZ,det);add(0.46,0.55,0.12,SEAT,x,clr+0.72,seatZ+0.26,det);add(0.24,0.14,0.08,SEAT,x,clr+1.06,seatZ+0.28,det);}
  if(cat.seats>2&&S.zr-S.zf>0.8){add(W-0.5,0.14,0.45,SEAT,0,clr+0.42,seatZ+0.95,det);add(W-0.5,0.5,0.12,SEAT,0,clr+0.7,seatZ+1.2,det);}
  const sw=new THREE.Group();sw.position.set(-0.42,belt+0.06,dashZ+0.28);sw.rotation.x=-0.45;det.add(sw);const ring=new THREE.Mesh(wheelTorus,TRIM);sw.add(ring);add(0.3,0.03,0.03,TRIM,0,0,0,sw);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(S.ev?0.42:0.26,S.ev?0.24:0.14),S.ev||cat.price>150000?SCREEN_MAT:GAUGE_MAT);scr.position.set(S.ev?0.05:-0.42,belt+0.14,dashZ+0.16);scr.rotation.x=-0.35;scr.rotation.y=Math.PI;det.add(scr);
  // ---- luzes, fumaça, aerofólio, neon (compatível com o sistema antigo) ----
  const beam=new THREE.Mesh(beamGeo,beamMat);beam.position.set(0,0.06,-L/2-5);beam.renderOrder=1;g.add(beam);
  const hood=new THREE.Object3D();hood.position.set(0,belt,-L/2+0.8);bg.add(hood);
  const exhaust=new THREE.Object3D();exhaust.position.set(0.55,clr+0.1,L/2+0.2);bg.add(exhaust);add(0.09,0.09,0.12,CHROME,0.55,clr+0.08,rz-0.02,det);
  if(type==='taxi'){add(0.7,0.22,0.3,M(0xffe680,'paint',{emissive:0xffcc33,emissiveIntensity:0.6}),0,top+0.17,(S.zf+S.zr)/2);}
  if(type==='police'){const cz=(S.zf+S.zr)/2;add(1.3,0.08,0.32,TRIM,0,top+0.1,cz);add(0.55,0.14,0.28,MAT_RED,-0.35,top+0.2,cz);add(0.55,0.14,0.28,MAT_BLUE,0.35,top+0.2,cz);
    for(const s of[-1,1])add(0.02,0.18,doorLen,M(0x1a3a8a),s*(hw+0.012),clr+S.bh*0.5,doorZ0+doorLen/2+(s>0?0:0.04),det);}
  if(S.two)add(W+0.01,0.06,L-0.2,M(S.two),0,belt-0.02,0);
  const spoiler=new THREE.Group();addMesh(G(W-0.05,0.07,0.42),TRIM,0,top-0.05,L/2-0.3,true,false,spoiler);for(const s of[-1,1])addMesh(G(0.08,0.3,0.08),TRIM,s*(hw-0.3),top-0.25,L/2-0.3,false,false,spoiler);
  spoiler.visible=false;bg.add(spoiler);
  const neon=new THREE.Mesh(new THREE.PlaneGeometry(3.2,L+1.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0x00e5ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.95}));
  neon.position.y=0.06;neon.visible=false;neon.renderOrder=1;g.add(neon);
  return {group:g,bg,det,wheels,L,beam,hood,exhaust,spoiler,neon,bodyMeshes,door,doorT:0,steerW:sw,wipers,indL:indMatL,indR:indMatR,seat:{x:-0.42,y:top-0.25,z:seatZ+0.05},belt,top};}

// ---------- tráfego variado e nome do modelo ----------
const _spawnVehicle=spawnVehicle;
spawnVehicle=function(o){if(o.mode==='civ'&&(!o.type||o.type==='sedan')&&!o.fixed)o.type=mpick(['popular','popular','popular','hatch','hatch','compact','compact','utility','sedan','suv','ev','pickup','fusca','kombi']);
  const v=_spawnVehicle(o);const c=CATALOG[v.type];if(c){v.ev=!!c.ev;v.bat=c.ev?60+Math.random()*40:0;v.accelMul*=c.accel;}return v;};
function installCarHooks(){const _enterCar=enterCar;
  enterCar=function(v){_enterCar(v);if(player.car===v){v.parts.doorT=0.9;const c=CATALOG[v.type];if(c)showMsg('🚗 '+carName(v.type)+' · '+c.cat+(c.ev?' · elétrico':''));}};
  const _exitCar=exitCar;exitCar=function(){const c=player.car;_exitCar();if(c&&c.parts)c.parts.doorT=0.9;};}

// ---------- estações de recarga Eon Charge ----------
const CHARGERS=[];
// Totem na faixa de serviço da calçada e vaga pintada na beira da pista: [x, z, lado da pista].
function buildChargers(){const pts=[[-19.2,-46,'W'],[53,19.2,'S'],[110,-66.5,'E'],[-60,75.2,'S']];
  for(const [x,z,lado] of pts){const [dx,dz]=SIDE_DIR[lado],vx=x+dx*1.9,vz=z+dz*1.9,g=new THREE.Group();g.position.set(x,TERR.base(x,z)-.12,z);portoGroup.add(g);addMesh(G(0.5,1.7,0.35),M(0xf4f4f4),0,0.95,0,true,false,g);addMesh(G(0.42,0.5,0.05),SCREEN_MAT,0,1.35,-0.19,false,false,g);
    addMesh(G(0.54,0.12,0.4),M(0x19c3a6,'paint',{emissive:0x19c3a6,emissiveIntensity:0.8}),0,1.86,0,false,false,g);addMesh(G(dx?1.8:3.6,0.02,dx?3.6:1.8),M(0x19c3a6),vx,TERR.base(vx,vz)+.03,vz,false,true,portoGroup);
    colliders.push(aabb(x,z,0.35));CHARGERS.push({x:vx,z:vz});}
}
let chargeMsgT=0,indT=0;
function updateCarsExtra(dt){indT+=dt;const blink=Math.floor(indT*3)%2===0;const rain=typeof Wc!=='undefined'&&Wc.rain>0.15;
  for(const v of vehicles){const P=v.parts;if(!P.door||!v.mesh.visible)continue;
    if(P.doorT>0){P.doorT-=dt;const k=Math.sin(Math.min(1,(0.9-P.doorT)/0.9)*Math.PI);P.door.rotation.y=-k*1.05;}else P.door.rotation.y=0;
    if(!P.det.visible)continue;P.steerW.rotation.z=-(v.steer||0)*1.6;
    const turn=v.driver||v===player.car?(v.steer>0.28?'L':v.steer<-0.28?'R':null):null;P.indL.emissiveIntensity=turn==='L'&&blink?1.2:0;P.indR.emissiveIntensity=turn==='R'&&blink?1.2:0;
    if(rain&&(v===player.car||v.driver)){const a=Math.sin(T*5+v.pos.x)*0.9;P.wipers.forEach(w=>w.rotation.y=-Math.abs(a));}}
  const c=player.car;if(!c||!c.ev)return;
  c.bat=Math.max(0,c.bat-Math.abs(c.speed)*dt*0.0045*(c.boosting?3:1));if(c.speed<-0.5)c.bat=Math.min(100,c.bat+0.002);
  c.maxSpeed=c.bat<=0?6:c.baseSpeed*(1+0.12*c.up.engine);
  if(chargeMsgT>0)chargeMsgT-=dt;
  for(const ch of CHARGERS)if(curMap==='porto'&&Math.hypot(ch.x-c.pos.x,ch.z-c.pos.z)<3.5&&Math.abs(c.speed)<1){if(c.bat<100){c.bat=Math.min(100,c.bat+dt*9);if(chargeMsgT<=0){showMsg('⚡ Eon Charge: carregando... '+Math.round(c.bat)+'%');chargeMsgT=1.2;}if(Math.random()<dt*2&&money>0)money-=1;}}}
function carInfoText(c){const cat=CATALOG[c.type];const gear=c.speed<-0.5?'R':Math.abs(c.speed)<0.3?'N':'D';
  if(c.ev){const km=Math.round(cat.range*c.bat/100);return gear+' · 🔋 '+Math.round(c.bat)+'% · '+km+' km'+(c.bat<15?' · ⚠ recarregue (Eon Charge)':'');}
  return gear+' · '+(cat?carName(c.type):'');}
