'use strict';
// =====================================================================================
//  CARROS REALISTAS LOW-POLY (pedido do Jerônimo)
//  Cada modelo nasce do PERFIL LATERAL de um carro de verdade (capô, para-brisa, teto,
//  traseira, caixas de roda recortadas), extrudado com cantos chanfrados. A estufa
//  (colunas, teto e vidros) segue o mesmo perfil. Marcas e nomes são fictícios.
//  Devolve as mesmas peças do modelo antigo (porta, volante, setas, limpadores...).
// =====================================================================================
// perfis: L comprimento, W largura, R raio do pneu, fa/ra eixos (z; frente é negativo), clr altura da soleira,
// nose altura da frente, belt linha da janela, ws/wt base e topo do para-brisa (z), top teto, rr fim do teto (z),
// rw base do vidro traseiro (z), deck altura da tampa traseira (sedã), kind: hatch | sedan | pick | suv
const REAL={
  popular:{L:3.72,W:1.64,R:0.31,fa:-1.2,ra:1.17,clr:0.21,nose:0.74,belt:0.93,ws:-0.62,wt:0.06,top:1.47,rr:1.6,rw:1.8,kind:'hatch',grille:'bar',boxy:1},
  mini:{L:3.58,W:1.63,R:0.3,fa:-1.13,ra:1.18,clr:0.22,nose:0.76,belt:0.96,ws:-0.78,wt:-0.06,top:1.53,rr:1.47,rw:1.72,kind:'hatch',grille:'smile',flares:1},
  hatch:{L:4.0,W:1.72,R:0.32,fa:-1.26,ra:1.28,clr:0.21,nose:0.7,belt:0.95,ws:-0.78,wt:0.14,top:1.47,rr:1.42,rw:1.86,kind:'hatch',grille:'wide'},
  compact:{L:4.45,W:1.74,R:0.32,fa:-1.36,ra:1.26,clr:0.21,nose:0.7,belt:0.95,ws:-0.84,wt:0.04,top:1.45,rr:0.98,rw:1.56,deck:0.99,kind:'sedan',grille:'wide'},
  sedan:{L:4.66,W:1.8,R:0.33,fa:-1.42,ra:1.32,clr:0.2,nose:0.7,belt:0.96,ws:-0.92,wt:0.04,top:1.44,rr:1.02,rw:1.66,deck:1.01,kind:'sedan',grille:'wide'},
  ev:{L:4.8,W:1.88,R:0.34,fa:-1.46,ra:1.46,clr:0.18,nose:0.62,belt:0.92,ws:-0.98,wt:0.1,top:1.42,rr:0.82,rw:2.02,deck:0.97,kind:'sedan',grille:'closed',ev:1},
  ev_hatch:{L:4.15,W:1.77,R:0.32,fa:-1.3,ra:1.4,clr:0.2,nose:0.7,belt:0.98,ws:-0.86,wt:0.1,top:1.57,rr:1.55,rw:1.93,kind:'hatch',grille:'closed',ev:1,two:0x2a2c30},
  suv:{L:4.8,W:1.9,R:0.4,fa:-1.42,ra:1.42,clr:0.36,nose:1.06,belt:1.27,ws:-0.96,wt:-0.26,top:1.9,rr:2.16,rw:2.28,kind:'suv',grille:'big',flares:1,rails:1,spare:1},
  pickup:{L:5.3,W:1.86,R:0.39,fa:-1.78,ra:1.34,clr:0.35,nose:1.06,belt:1.23,ws:-1.16,wt:-0.46,top:1.85,rr:0.52,rw:0.6,kind:'pick',grille:'big',flares:1},
  utility:{L:4.45,W:1.73,R:0.32,fa:-1.36,ra:1.38,clr:0.24,nose:0.8,belt:1.0,ws:-0.86,wt:-0.12,top:1.5,rr:0.44,rw:0.5,kind:'pick',grille:'wide'},
};
REAL.taxi=REAL.police=REAL.sedan;
Object.assign(CATALOG,{
  mini:{maker:'uniao',model:'Cidade 1.0',cat:'Subcompacto urbano',price:46000,speed:24,accel:0.85,mass:920,seats:4},
  ev_hatch:{maker:'eon',model:'Boto',cat:'Hatch elétrico',price:149000,speed:32,accel:1.35,mass:1650,seats:5,ev:true,range:405}});
CATALOG.ev.range=CATALOG.ev.range||520;BASE_SPEED.mini=CATALOG.mini.speed;BASE_SPEED.ev_hatch=CATALOG.ev_hatch.speed;
for(const t in REAL)if(!CAR_SPECS[t]){const r=REAL[t];CAR_SPECS[t]={L:r.L,W:r.W,clr:r.clr,bh:r.belt-r.clr,top:r.top-r.belt,wf:r.ws,zf:r.wt,zr:r.rr,wr:r.rw,nose:0.25,tail:0.1};}
const realGeo={};   // geometrias por modelo (todas as instâncias compartilham)
function shapeOf(pts){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();return s;}
// placa no plano lateral (z,y) com espessura t, centrada em x
function sideGeo(pts,t){return new THREE.ExtrudeGeometry(shapeOf(pts),{depth:t,bevelEnabled:false}).rotateY(-Math.PI/2).translate(t/2,0,0);}
function bodyGeo(pts,w,bev){const g=new THREE.ExtrudeGeometry(shapeOf(pts),{depth:w-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*0.8,bevelOffset:-bev*0.8,bevelSegments:1,curveSegments:4});
  g.rotateY(-Math.PI/2);g.translate((w-2*bev)/2,0,0);g.computeVertexNormals();return g;}
function archPts(zc,R,clr,dir){const ra=R+0.07,out=[];for(let i=0;i<=6;i++){const a=dir>0?(i/6)*Math.PI:Math.PI-(i/6)*Math.PI;out.push([zc+Math.cos(a)*ra,R*0.95+Math.sin(a)*ra]);}
  return[[zc+(dir>0?ra:-ra),clr]].concat(out,[[zc+(dir>0?-ra:ra),clr]]);}
function realProfile(S){const {L,R,fa,ra,clr,nose,belt,ws}=S,f=-L/2,r=L/2,deck=S.deck||belt;let top=[];
  // frente: para-choque, grade, capô subindo até a base do para-brisa
  top.push([f,clr+0.14],[f,nose-0.1],[f+0.08,nose],[f+0.45,nose+(belt-nose)*0.45],[ws,belt]);
  // traseira por tipo
  if(S.kind==='sedan')top.push([S.rw,deck],[r-0.18,deck],[r-0.02,deck-0.1],[r,deck-0.2],[r,clr+0.18]);
  else if(S.kind==='pick')top.push([r-0.04,belt],[r,belt-0.08],[r,clr+0.2]);
  else top.push([r-0.08,belt+0.02],[r,belt-0.1],[r,clr+0.18]);
  // fundo da carroceria rodando de trás para a frente, com as caixas de roda recortadas
  const bot=[[r-0.16,clr+0.02]].concat(archPts(ra,R,clr+0.02,1),archPts(fa,R,clr+0.02,1),[[f+0.16,clr+0.02]]);
  return top.concat(bot);}
function makeReal(type,color){const S=REAL[type],cat=CATALOG[type]||CATALOG.sedan;
  const g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const body=M(color),bodyMeshes=[];
  const {L,W,R,fa,ra,clr,belt,ws,wt,top,rr,rw}=S,hw=W/2,Wg=W-(S.kind==='suv'?0.14:0.2),deckR=S.kind==='sedan'?S.deck:belt;
  let G0=realGeo[type];
  if(!G0){const side=[[ws+0.1,belt+0.03],[wt+0.04,top-0.05],[rr-0.04,top-0.05],[rw-(S.kind==='sedan'?0.1:0.08),deckR+0.03]];
    const bz=wt+(rr-wt)*(S.kind==='pick'?0.98:0.46),doorZ0=ws+0.08,doorZ1=S.kind==='pick'?rw-0.04:bz;
    G0=realGeo[type]={body:bodyGeo(realProfile(S),W,0.07),side:sideGeo(side,0.02),bz,doorZ0,doorZ1,
      door:sideGeo([[0,clr+0.06],[doorZ1-doorZ0-0.02,clr+0.06],[doorZ1-doorZ0-0.02,belt],[0.02,belt]],0.035),
      doorGlass:sideGeo([[ws+0.1-doorZ0,belt+0.03],[wt+0.04-doorZ0,top-0.05],[Math.min(bz,doorZ1)-doorZ0-0.03,top-0.05],[Math.min(bz,doorZ1)-doorZ0-0.03,belt+0.03]],0.025),
      tire:new THREE.CylinderGeometry(R,R,0.24,18).rotateZ(Math.PI/2),rim:new THREE.CylinderGeometry(R*0.64,R*0.64,0.26,12).rotateZ(Math.PI/2),hub:new THREE.CylinderGeometry(R*0.2,R*0.2,0.28,6).rotateZ(Math.PI/2)};}
  const add=(w,h,d,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(G(w,h,d),m);me.position.set(x,y,z);me.castShadow=!!cast;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  const mesh=(geo,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(geo,m);me.position.set(x||0,y||0,z||0);me.castShadow=!!cast;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  const slab=(z1,y1,z2,y2,w,t,m,par,x)=>{const dz=z2-z1,dy=y2-y1,len=Math.hypot(dz,dy);const me=add(w,t,len,m,x||0,(y1+y2)/2,(z1+z2)/2,par,m===body);me.rotation.x=Math.atan2(-dy,dz);return me;};
  // ---- carroceria extrudada a partir do perfil ----
  mesh(G0.body,body,0,0,0,bg,true);
  for(const z of[fa,ra])add(W-0.5,0.62,(R+0.07)*2-0.08,TRIM,0,R+0.2,z,bg);           // caixa de roda por dentro (não dá para ver através)
  add(W-0.06,0.06,L-0.5,TRIM,0,clr+0.06,0);                                            // soleira escura
  // ---- estufa: para-brisa, vidro traseiro, teto, colunas e vidros laterais ----
  const roofM=S.two?M(S.two):body;
  slab(ws+0.02,belt+0.01,wt,top-0.02,Wg-0.08,0.04,GLASS_MAT);slab(rr,top-0.02,rw,deckR+0.02,Wg-0.1,0.04,S.kind==='suv'?GLASS_DARK:GLASS_MAT);
  const roof=add(Wg,0.08,rr-wt+0.06,roofM,0,top+0.01,(wt+rr)/2,bg,true);if(roofM!==body)bodyMeshes.splice(bodyMeshes.indexOf(roof),1);
  for(const s of[-1,1]){const x=s*(Wg/2-0.02);slab(ws+0.02,belt,wt,top,0.08,0.08,roofM,bg,x);slab(rr,top,rw,deckR,0.1,0.08,roofM,bg,x);
    add(0.08,top-belt-0.02,0.1,roofM,x,(belt+top)/2,G0.bz);add(0.06,0.06,rr-wt,roofM,x,top-0.02,(wt+rr)/2);}
  mesh(G0.side,GLASS_MAT,Wg/2+0.005,0,0);   // vidros do lado direito (inteiros)
  const sideL=mesh(G0.side,GLASS_MAT,-Wg/2-0.005,0,0);
  add(Wg+0.02,0.05,rw-ws,TRIM,0,belt+0.015,(ws+rw)/2,det);   // friso da linha da janela
  // ---- porta do motorista (abre) com o vidro da frente ----
  const door=new THREE.Group();door.position.set(-hw-0.012,0,G0.doorZ0);bg.add(door);mesh(G0.door,body,0,0,0,door);mesh(G0.doorGlass,GLASS_MAT,hw-Wg/2+0.01,0,0,door);
  add(0.035,0.035,0.16,CHROME,-0.03,belt-0.12,G0.doorZ1-G0.doorZ0-0.22,door);
  // ---- caçamba com capota marítima (picapes) ----
  if(S.kind==='pick'){add(Wg-0.04,0.03,L/2-rw-0.14,M(0x1a1a1a),0,belt+0.02,(rw+L/2)/2-0.04,bg,true);add(0.05,0.12,L/2-rw-0.1,TRIM,-hw+0.06,belt+0.02,(rw+L/2)/2,det);add(0.05,0.12,L/2-rw-0.1,TRIM,hw-0.06,belt+0.02,(rw+L/2)/2,det);}
  // ---- off-road: para-lamas pretos, bagageiro, estepe, protetor ----
  if(S.flares)for(const z of[fa,ra])for(const s of[-1,1]){const fl=new THREE.Mesh(new THREE.TorusGeometry(R+0.1,0.06,4,10,Math.PI),TRIM);fl.rotation.y=Math.PI/2;fl.position.set(s*(hw+0.015),R*0.95,z);bg.add(fl);}
  if(S.rails)for(const s of[-1,1])add(0.05,0.07,rr-wt-0.3,M(0x2a2a2a),s*(Wg/2-0.12),top+0.1,(wt+rr)/2,det);
  if(S.spare){const sp=new THREE.Mesh(G0.tire,TIRE_MAT);sp.rotation.y=Math.PI/2;sp.position.set(0,belt-0.02,L/2+0.12);bg.add(sp);add(0.5,0.5,0.06,M(0x2a2a2a),0,belt-0.02,L/2+0.25,det);}
  if(S.kind==='suv'||S.kind==='pick')add(W*0.6,0.06,0.5,M(0x6a6e72),0,clr+0.04,-L/2+0.35,det);
  // ---- rodas ----
  const wheels=[];[[-hw+0.13,fa],[hw-0.13,fa],[-hw+0.13,ra],[hw-0.13,ra]].forEach(p=>{const pv=new THREE.Group();pv.position.set(p[0],R,p[1]);g.add(pv);
    const w=new THREE.Mesh(G0.tire,TIRE_MAT);w.castShadow=true;pv.add(w);w.add(new THREE.Mesh(G0.rim,S.ev?M(0x2a2c30,'paint'):RIM_MAT));w.add(new THREE.Mesh(G0.hub,TRIM));wheels.push({pv,w});});
  // ---- frente ----
  const f=-L/2,r=L/2,lightY=S.nose-0.16;
  add(W+0.02,0.2,0.14,TRIM,0,clr+0.2,f+0.05);                                                        // para-choque inferior
  if(S.grille==='closed'){add(W*0.62,0.035,0.05,MAT_HEAD,0,lightY+0.08,f+0.02);add(W*0.34,0.1,0.04,TRIM,0,clr+0.34,f+0.03);}
  else if(S.grille==='big'){add(W*0.5,0.3,0.06,TRIM,0,lightY-0.02,f+0.02);for(let i=0;i<3;i++)add(W*0.5,0.03,0.07,CHROME,0,lightY-0.12+i*0.1,f+0.01,det);}
  else if(S.grille==='smile'){add(W*0.44,0.12,0.05,TRIM,0,lightY-0.08,f+0.02);add(W*0.3,0.08,0.05,TRIM,0,clr+0.33,f+0.03);}
  else{add(W*(S.grille==='bar'?0.34:0.46),S.grille==='bar'?0.1:0.16,0.05,TRIM,0,lightY-0.02,f+0.02);if(S.grille==='bar')add(W*0.34,0.025,0.06,CHROME,0,lightY,f+0.01,det);}
  for(const s of[-1,1]){const hl=add(S.boxy?0.36:0.44,S.boxy?0.16:0.12,0.08,MAT_HEAD,s*(hw-(S.boxy?0.28:0.3)),lightY+(S.boxy?0:0.03),f+0.03);if(!S.boxy)hl.rotation.z=s*0.1;
    add(0.18,0.07,0.05,M(0xdddddd,'paint',{emissive:0xfff8e0,emissiveIntensity:0.6}),s*(hw-0.32),clr+0.32,f+0.06,det);}
  // ---- traseira ----
  const tY=(S.kind==='sedan'?deckR:belt)-0.17;add(W+0.02,0.2,0.14,TRIM,0,clr+0.22,r-0.05);
  for(const s of[-1,1]){add(S.kind==='suv'?0.14:0.4,S.kind==='suv'?0.42:0.14,0.06,MAT_TAIL,s*(hw-(S.kind==='suv'?0.12:0.26)),S.kind==='suv'?belt-0.12:tY,r+0.01);if(S.kind!=='suv')add(0.05,0.14,0.22,MAT_TAIL,s*(hw-0.02),tY,r-0.12);}
  if(S.ev&&S.kind==='hatch')add(W-0.4,0.04,0.04,MAT_TAIL,0,tY+0.07,r+0.015);
  const indMatL=M(0x553300,'paint',{emissive:AMBER,emissiveIntensity:0}),indMatR=M(0x553300,'paint',{emissive:AMBER,emissiveIntensity:0});
  for(const z of[f+0.03,r-0.01]){add(0.1,0.07,0.05,indMatL,-hw+0.1,(z<0?lightY-0.11:tY-0.1),z,det);add(0.1,0.07,0.05,indMatR,hw-0.1,(z<0?lightY-0.11:tY-0.1),z,det);}
  const plate=new THREE.MeshBasicMaterial({map:PLATES[Math.floor(Math.random()*PLATES.length)]});
  const pf=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.16),plate);pf.position.set(0,clr+0.22,f-0.03);pf.rotation.y=Math.PI;det.add(pf);
  const pr=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.16),plate);pr.position.set(0,clr+0.42,r+0.02);det.add(pr);
  const em=new THREE.Mesh(new THREE.PlaneGeometry(0.15,0.15),EMBLEMS[cat.maker]||EMBLEMS.uniao);em.position.set(0,lightY+0.02,f-0.005);em.rotation.y=Math.PI;det.add(em);
  const em2=em.clone();em2.position.set(0,tY+0.12,r+0.02);em2.rotation.y=0;det.add(em2);
  // ---- detalhes: retrovisores, maçanetas, linhas das portas, limpadores, antena ----
  for(const s of[-1,1]){add(0.2,0.12,0.12,body,s*(hw+0.07),belt+0.06,ws+0.18,det);add(0.03,0.09,0.09,M(0x9ab0c0,'paint'),s*(hw+0.16),belt+0.06,ws+0.18,det);
    add(0.02,0.03,0.15,CHROME,s*(hw+0.005),belt-0.12,G0.bz+0.45,det);add(0.012,belt-clr-0.15,0.015,TRIM,s*(hw+0.003),(belt+clr)/2+0.03,G0.bz+0.02,det);
    add(0.012,belt-clr-0.15,0.015,TRIM,s*(hw+0.003),(belt+clr)/2+0.03,G0.doorZ0,det);if(S.kind!=='pick')add(0.012,belt-clr-0.2,0.015,TRIM,s*(hw+0.003),(belt+clr)/2+0.05,Math.min(rw-0.25,G0.bz+1.0),det);}
  const wipers=[];for(const x of[-0.45,0.15]){const wp=new THREE.Group();wp.position.set(x,belt+0.04,ws+0.06);det.add(wp);add(0.55,0.02,0.03,TRIM,0.27,0,0,wp);wipers.push(wp);}
  add(0.015,0.3,0.015,TRIM,0.3,top+0.15,rr-0.2,det);
  // ---- interior (mesma lógica do modelo antigo) ----
  const seatZ=wt+(rr-wt)*(S.kind==='pick'?0.18:0.3),dashZ=ws+0.24,cw=Wg;
  add(W-0.3,0.22,0.32,DASH,0,belt-0.02,dashZ,det);
  add(cw-0.12,0.02,Math.max(0.2,rr-wt-0.06),HEADLINER,0,top-0.035,(wt+rr)/2,det);add(cw-0.12,0.02,Math.max(0.2,rw-dashZ-0.15),CABIN,0,belt+0.012,(dashZ+0.15+rw)/2,det);
  for(const sd of[-1,1])add(0.03,0.16,Math.max(0.2,rw-ws-0.12),CABIN,sd*(cw/2-0.06),belt+0.06,(ws+rw)/2,det);
  add(0.06,0.025,0.13,M(0x2a2a2e),0.04,top-0.06,wt+0.1,det);
  const sFloor=clr+0.22;for(const x of[-0.42,0.42]){add(0.46,0.14,0.48,SEAT,x,sFloor+0.2,seatZ,det);add(0.46,0.6,0.12,SEAT,x,sFloor+0.55,seatZ+0.26,det);add(0.24,0.14,0.08,SEAT,x,sFloor+0.92,seatZ+0.28,det);}
  if(cat.seats>2&&S.kind!=='pick'&&rr-wt>1.2){add(W-0.5,0.14,0.45,SEAT,0,sFloor+0.2,seatZ+0.95,det);add(W-0.5,0.55,0.12,SEAT,0,sFloor+0.52,seatZ+1.2,det);}
  const sw=new THREE.Group();sw.position.set(-0.42,belt+0.06,dashZ+0.3);sw.rotation.x=-0.45;det.add(sw);sw.add(new THREE.Mesh(wheelTorus,TRIM));add(0.3,0.03,0.03,TRIM,0,0,0,sw);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(S.ev?0.42:0.26,S.ev?0.24:0.14),S.ev||cat.price>150000?SCREEN_MAT:GAUGE_MAT);scr.position.set(S.ev?0.05:-0.42,belt+0.14,dashZ+0.17);scr.rotation.x=-0.35;scr.rotation.y=Math.PI;det.add(scr);
  // ---- luzes, fumaça, aerofólio, neon, táxi e viatura ----
  const beam=new THREE.Mesh(beamGeo,beamMat);beam.position.set(0,0.06,-L/2-5);beam.renderOrder=1;g.add(beam);
  const hood=new THREE.Object3D();hood.position.set(0,S.nose+0.1,-L/2+0.8);bg.add(hood);
  const exhaust=new THREE.Object3D();exhaust.position.set(0.55,clr+0.1,L/2+0.2);bg.add(exhaust);if(!S.ev)add(0.08,0.08,0.12,CHROME,0.55,clr+0.1,r-0.02,det);
  if(type==='taxi')add(0.7,0.22,0.3,M(0xffe680,'paint',{emissive:0xffcc33,emissiveIntensity:0.6}),0,top+0.16,(wt+rr)/2);
  if(type==='police'){const cz=(wt+rr)/2;add(1.3,0.08,0.32,TRIM,0,top+0.09,cz);add(0.55,0.14,0.28,MAT_RED,-0.35,top+0.19,cz);add(0.55,0.14,0.28,MAT_BLUE,0.35,top+0.19,cz);
    for(const s of[-1,1])add(0.02,0.16,L-1.2,M(0x1a3a8a),s*(hw+0.012),clr+(belt-clr)*0.55,0.1,det);}
  const spoiler=new THREE.Group();addMesh(G(W-0.15,0.06,0.36),TRIM,0,(S.kind==='sedan'?deckR:top)+0.12,(S.kind==='sedan'?r-0.25:rr-0.05),true,false,spoiler);spoiler.visible=false;bg.add(spoiler);
  const neon=new THREE.Mesh(new THREE.PlaneGeometry(3.2,L+1.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0x00e5ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.95}));
  neon.position.y=0.06;neon.visible=false;neon.renderOrder=1;g.add(neon);
  return {group:g,bg,det,wheels,L,beam,hood,exhaust,spoiler,neon,bodyMeshes,door,doorT:0,steerW:sw,wipers,indL:indMatL,indR:indMatR,seat:{x:-0.42,y:top-0.27,z:seatZ+0.05},belt,top,real:true,sideL};}
const _makeCarPrev=makeCar;
makeCar=function(type,color){return REAL[type]?makeReal(type,color):_makeCarPrev(type,color);};
// mais variedade no trânsito com os modelos novos
const _spawnVehicleR=spawnVehicle;
spawnVehicle=function(o){if(o.mode==='civ'&&!o.fixed&&o.type){if(o.type==='popular'&&Math.random()<0.35)o.type='mini';else if(o.type==='ev'&&Math.random()<0.5)o.type='ev_hatch';}const v=_spawnVehicleR(o);
  return v;};
if(typeof RIDE_KINDS!=='undefined'){RIDE_KINDS.eco.types.push('mini');RIDE_KINDS.ev.types.push('ev_hatch');}
