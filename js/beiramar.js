'use strict';
// ===================== AVENIDA BEIRA-MAR — orla sul de Porto Dourado =====================
// Continua a rua x=140 a partir do canto sudeste da cidade e segue colada no calçadão da praia, como a Beira-Mar de Fortaleza.
// · Canteiro central com coqueiros e postes; 3 faixas por sentido; a faixa da direita é corredor de ônibus (vermelha, "ÔNIBUS").
// · Retorno no meio (z≈240) e no fim (z≈324); faixas de pedestre; prédios de frente para o mar do outro lado.
// · A IA que chega no canto sudeste às vezes desce a avenida, faz o retorno e volta pela outra pista (nunca no corredor de ônibus).
// · GPS e aplicativo chegam a qualquer ponto da avenida.
const AVB={ZC:148,ZS:154,ZE:335,XB:124.5,WS:128.5,SB:128.5,CW:139,CE:141,NE:151.5,ES:154,BUSW:132,BUSE:148,
  RET:[240,324],GAP:6,endGap:7.5,LANES:{S:[137.25,133.75,130.25],N:[142.75,146.25,149.75]},prob:0.35,trips:0,built:false};
function avIn(x,z){return z>AVB.ZC&&z<AVB.ZE+6&&x>AVB.XB-0.5&&x<171&&(z>AVB.ZS||(x>AVB.SB&&x<AVB.NE));}
// Folga para a dianteira da Linha 230: só a ponta sul da última
// abertura recua 1,5 m. Piso, malha visual e minimapa usam o mesmo limite.
function avGapEnd(r){return r+(r===AVB.RET[AVB.RET.length-1]?AVB.endGap:AVB.GAP);}
function avGap(z){for(const r of AVB.RET)if(z>r-AVB.GAP&&z<avGapEnd(r))return true;return false;}
function avRoad(x,z){return x>AVB.SB&&x<AVB.NE&&z<AVB.ZE&&!(x>AVB.CW&&x<AVB.CE&&z>AVB.ZS&&!avGap(z));}
function avH(x,z){return avRoad(x,z)?0:0.15;}
// ---------- construção ----------
function avBuild(){if(AVB.built)return;AVB.built=true;const PG=portoGroup,rnd=ladRand(2026113),rr=(a,b)=>a+rnd()*(b-a),ri=(a,b)=>Math.floor(rr(a,b+1));
  // calçadão e calçada sul da cidade: abre espaço para a avenida
  scene.children.slice().forEach(o=>{if(!o.isMesh||!o.geometry||!o.geometry.parameters)return;const P=o.geometry.parameters;
    if(P.width===22&&P.depth===700&&Math.abs(o.position.x-159)<0.01){o.visible=false;
      addSurface(worldBox(22,1,498,4),o.material,159,-0.35,-101,false,true,PG);const w=170-AVB.NE;addSurface(worldBox(w,1,202,4),o.material,AVB.NE+w/2,-0.35,249,false,true,PG);}
    if(P.width===302&&Math.abs(o.position.z-151)<0.01){o.visible=false;const L=AVB.SB+154;addSurface(worldBox(L,0.15,6,2),MAT.sidewalk,-154+L/2,0.075,151,false,true,PG);}});
  // pista, calçada do lado dos prédios e canteiro central
  const len=AVB.ZE-AVB.ZC;addSurface(worldBox(AVB.NE-AVB.SB,0.3,len,4),MAT.asphalt,(AVB.SB+AVB.NE)/2,-0.15,AVB.ZC+len/2,false,true,PG);
  addSurface(worldBox(AVB.WS-AVB.XB,0.15,AVB.ZE+6-AVB.ZS,2),MAT.sidewalk,(AVB.XB+AVB.WS)/2,0.075,(AVB.ZS+AVB.ZE+6)/2,false,true,PG);
  addSurface(worldBox(AVB.NE-AVB.XB,0.15,6,2),MAT.sidewalk,(AVB.XB+AVB.NE)/2,0.075,AVB.ZE+3,false,true,PG);
  const segs=[];let z0=AVB.ZS;for(const r of AVB.RET){segs.push([z0,r-AVB.GAP]);z0=avGapEnd(r);}if(z0<AVB.ZE)segs.push([z0,AVB.ZE]);
  for(const [a,b] of segs){const L=b-a,cz=(a+b)/2;addSurface(worldBox(AVB.CE-AVB.CW,0.15,L,1),MAT.cornice,140,0.075,cz,false,true,PG);addSurface(worldBox(AVB.CE-AVB.CW-0.3,0.06,L-0.3,2),MAT.grass,140,0.18,cz,false,true,PG);
    for(let z=a+5;z<b-3;z+=12)palm(140,z);for(let z=a+11;z<b-3;z+=24)lamp(140,z);}
  // pintura: corredor de ônibus vermelho, linhas de faixa, bordas amarelas junto ao canteiro, faixas de pedestre
  const W=MAT.white,Y=MAT.yellow,red=M(0xff6a58,'roof');
  const bus=c=>{const c2=document.createElement('canvas');c2.width=128;c2.height=64;const g=c2.getContext('2d');g.fillStyle='#fff';g.font='900 34px Arial';g.textAlign='center';g.fillText('ÔNIBUS',64,44);return new THREE.CanvasTexture(c2);};
  const busMat=new THREE.MeshLambertMaterial({map:bus(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),busGeo=new THREE.PlaneGeometry(3.2,1.6).rotateX(-Math.PI/2);
  for(const [x0,x1,face] of[[AVB.SB,AVB.BUSW,Math.PI],[AVB.BUSE,AVB.NE,0]]){instSurface(red,(x0+x1)/2,0.012,AVB.ZS+len/2-3,x1-x0,0.02,AVB.ZE-AVB.ZS,false);
    for(let z=AVB.ZS+12;z<AVB.ZE-6;z+=45){if(avGap(z))continue;const m=new THREE.Mesh(busGeo,busMat);m.position.set((x0+x1)/2,0.03,z);m.rotation.y=face;m.renderOrder=2;superficiePorto(m);PG.add(m);}}
  for(const x of[AVB.BUSW,AVB.BUSE])instSurface(W,x,0.025,(AVB.ZS+AVB.ZE)/2,0.2,0.04,AVB.ZE-AVB.ZS,false);
  for(const x of[135.5,144.5])for(let z=AVB.ZS+2;z<AVB.ZE-2;z+=6)instSurface(W,x,0.025,z,0.14,0.04,3,false);
  for(const [a,b] of segs)for(const x of[AVB.CW-0.25,AVB.CE+0.25])instSurface(Y,x,0.025,(a+b)/2,0.14,0.04,b-a,false);
  const intertravado=M(0xb08478,'paver');
  for(const zc of [200,290]){
    for(const [left,right] of [[AVB.SB,AVB.CW],[AVB.CE,AVB.NE]]){
      const w=right-left,center=(left+right)/2;
      const crossing={t:'bump',x:center,z:zc,tx:0,tz:1,half:w/2,w:3.15,h:.065,ext:w/2+3.15};
      terrAdd(crossing);
      const deck=new THREE.PlaneGeometry(w,6.3,3,14).rotateX(-Math.PI/2),pos=deck.attributes.position;
      for(let i=0;i<pos.count;i++){
        const along=pos.getZ(i),rise=.065*Math.cos(Math.PI*along/6.3)**2;
        pos.setY(i,.024+rise);
      }
      deck.computeVertexNormals();addSurface(deck,intertravado,center,0,zc,false,true,PG);
      for(let x=left+.45;x<right-.35;x+=1)for(let i=-2;i<=2;i++){
        const z=zc+i*.6,y=.026+.065*Math.cos(Math.PI*i*.6/6.3)**2;
        instSurface(W,x,y,z,.50,.017,.605,false);
      }
      const x=left===AVB.SB?left-.52:right+.52;
      for(const side of [-2.9,-2.1,2.1,2.9]){
        inst(MAT.post,x,.48,zc+side,.15,.66,.15);
        inst(M(0xe57842),x,.67,zc+side,.154,.085,.154,false);
        colliders.push(aabb(x,zc+side,.08));
      }
    }
  }
  // prédios de frente para o mar
  const towers=STYLES.map(()=>[]),shops=SHOPMATS.map(()=>[]);let z=AVB.ZS+3;
  while(z<AVB.ZE-8){const w=rr(16,26),d=rr(24,32),fl=ri(8,22),st=ri(0,STYLES.length-1),si=ri(0,SHOPMATS.length-1),x1=AVB.XB,x0=x1-d,cx=(x0+x1)/2,cz=z+w/2,gh=4.5,th=fl*3.2;
    shops[si].push({geo:caixaComVaos(d,gh,w,4,4,Math.round(cz)),x:cx,y:0.15+gh/2,z:cz});towers[st].push({geo:caixaComVaos(d-1.5,th,w-1.5,32,28,Math.round(cz)),x:cx-0.75,y:0.15+gh+th/2,z:cz,anchor:{x:cx,z:cz}});
    inst(MAT.cornice,cx,0.15+gh,cz,d+0.4,0.35,w+0.4,false);colliders.push({minX:x0,maxX:x1,minZ:z,maxZ:z+w});buildRects.push([x0,z,d,w]);z+=w+rr(2.5,5);}
  towers.forEach((l,i)=>{if(l.length){const m=malhaComAncorasPorto(new THREE.Mesh(mergeBoxes(l,true),[FACADES[i],MAT.roof]));m.castShadow=m.receiveShadow=true;PG.add(m);solid.push(m);}});
  shops.forEach((l,i)=>{if(l.length){const m=malhaComAncorasPorto(new THREE.Mesh(mergeBoxes(l,true),[SHOPMATS[i],MAT.roof]));m.castShadow=m.receiveShadow=true;PG.add(m);solid.push(m);}});
  // calçada: postes do lado dos prédios e do calçadão
  for(let z=AVB.ZS+8;z<AVB.ZE;z+=24){lamp(AVB.XB+1.2,z);lamp(AVB.NE+1.2,z+12);}
  // quiosques na orla
  for(const zq of[188,262,316]){const x=161;inst(M(0x8a6a3a,'trunk'),x,1.1,zq,3,1.1,1.6);for(const dx of[-1.6,1.6])for(const dz of[-1.2,1.2])inst(M(0x6b4423,'trunk'),x+dx,1.6,zq+dz,0.15,3.2,0.15);
    inst(M(0xc8a060,'leaves'),x,3.3,zq,4.4,0.3,3.4);inst(M(0xb08a50,'leaves'),x,3.6,zq,3,0.3,2.2);colliders.push(aabb(x,zq,1.6));for(const dz of[-4,4])bench(x-3.4,zq+dz,true,Math.PI/2);}
  // fim da avenida: mureta, retorno e placas
  inst(MAT.cornice,(AVB.SB+AVB.NE)/2,0.5,AVB.ZE+0.4,AVB.NE-AVB.SB,1,0.6);for(let x=AVB.SB+1;x<AVB.NE;x+=2.2){inst(MAT.white,x,1.02,AVB.ZE+0.4,1.1,0.06,0.62,false);}
  colliders.push({minX:AVB.SB,maxX:AVB.NE,minZ:AVB.ZE+0.1,maxZ:AVB.ZE+0.7});
  {const z=AVB.ZS+3;inst(MAT.post,AVB.XB+1.4,1.6,z,0.1,3.2,0.1,true);signPlane(PG,'AVENIDA BEIRA-MAR',3,0.5,AVB.XB+1.4,3,z-0.06,Math.PI,'#1e4f9a','#fff');colliders.push(aabb(AVB.XB+1.4,z,0.12));
    for(const [x,zz,ry,t] of[[AVB.XB+1.4,AVB.ZS+20,Math.PI,'FAIXA EXCLUSIVA ÔNIBUS'],[AVB.NE+1.2,AVB.ZE-24,0,'FAIXA EXCLUSIVA ÔNIBUS']]){inst(MAT.post,x,1.5,zz,0.1,3,0.1,true);signPlane(PG,t,2.8,0.5,x,2.8,zz+(ry?-0.06:0.06),ry,'#c0201a','#fff');colliders.push(aabb(x,zz,0.12));}
    for(const r of AVB.RET){inst(MAT.post,AVB.CW+0.4,1.4,r-AVB.GAP-14,0.08,2.8,0.08,true);signPlane(PG,'RETORNO ↺',1.6,0.45,AVB.CW+0.4,2.7,r-AVB.GAP-14-0.06,Math.PI,'#1e4f9a','#fff');}}
  // semáforo para quem chega da avenida no canto sudeste (eixo NS)
  {const X=140,Z=140,c=HRW+1.5,px=X+c,pz=Z+c,H=5.9;inst(MAT.post,px,H/2,pz,0.26,H,0.26);inst(MAT.post,px-(c-0.6)/2,H-0.12,pz,c-0.6,0.16,0.16);
    for(const off of[6,2.2]){inst(MAT.post,X+off,H-0.4,pz,0.06,0.5,0.06,false);signalHead('NS',X+off,H-1.3,pz,0,1,true);}signalHead('NS',px,3,pz+0.25,0,1,false);colliders.push(aabb(px,pz,0.25));}
  flushInst(PG);}
// ---------- chão, limites e mapa ----------
if(typeof TERR!=='undefined'&&TERR.base){const b0=TERR.base;TERR.base=function(x,z){if(avIn(x,z))return avH(x,z);return b0(x,z);};}
AVB.B={minX:AVB.XB+0.3,maxX:168.8,minZ:-153.5,maxZ:AVB.ZE+5};
{const bf0=boundFor;boundFor=function(x,z){const r=bf0(x,z);if(r!==BOUND)return r;if(z>AVB.ZS-0.5&&x>AVB.XB-3)return AVB.B;if(z>AVB.ZC-2&&x>AVB.SB&&x<AVB.NE)return Object.assign({},BOUND,{maxZ:AVB.ZE+5});return r;};}
{const bd0=backdrop;backdrop=function(x0,z0,w,d){if(x0+w>84&&z0+d>150&&x0<175)return;return bd0.apply(this,arguments);};}
{const lp0=lamp;lamp=function(x,z){if(Math.abs(x-149.2)<0.01&&z>AVB.ZC)return;return lp0.apply(this,arguments);};}
{const bp0=buildPortoBrasil;buildPortoBrasil=function(){const r=bp0.apply(this,arguments);avBuild();return r;};}
{const mc0=buildMapCanvases;buildMapCanvases=function(){const r=mc0.apply(this,arguments);const MC=MAPC.porto;if(!MC)return r;const g=MC.c.getContext('2d'),S=1.5,X=x=>(x-MC.x0)*S,Z=z=>(z-MC.z0)*S;
    g.fillStyle='#3d7cb8';g.fillRect(X(170),Z(180),MC.c.width,MC.c.height);g.fillStyle='#a8a399';g.fillRect(X(AVB.XB),Z(AVB.ZC),(170-AVB.XB)*S,(AVB.ZE+6-AVB.ZC)*S);
    g.fillStyle='#2b2b30';g.fillRect(X(AVB.SB),Z(AVB.ZC),(AVB.NE-AVB.SB)*S,(AVB.ZE-AVB.ZC)*S);g.fillStyle='#8e3a30';g.fillRect(X(AVB.SB),Z(AVB.ZS),(AVB.BUSW-AVB.SB)*S,(AVB.ZE-AVB.ZS)*S);g.fillRect(X(AVB.BUSE),Z(AVB.ZS),(AVB.NE-AVB.BUSE)*S,(AVB.ZE-AVB.ZS)*S);
    g.fillStyle='#5fa04e';let z0=AVB.ZS;for(const rt of AVB.RET.concat([AVB.ZE+AVB.GAP])){g.fillRect(X(AVB.CW),Z(z0),(AVB.CE-AVB.CW)*S,(Math.min(rt-AVB.GAP,AVB.ZE)-z0)*S);z0=avGapEnd(rt);}
    g.fillStyle='#d8c59b';g.strokeStyle='#8a7a5a';buildRects.forEach(r=>{if(r[1]>AVB.ZC){g.fillRect(X(r[0]),Z(r[1]),r[2]*S,r[3]*S);g.strokeRect(X(r[0])+.5,Z(r[1])+.5,r[2]*S-1,r[3]*S-1);}});return r;};}
// ---------- IA: desce a avenida, faz o retorno e volta ----------
function avPath(ret){const S=AVB.LANES.S[1],N=AVB.LANES.N[1],pts=[{x:137.8,z:150},{x:135.5,z:158}];
  for(let z=166;z<ret-12;z+=8)pts.push({x:S,z});
  pts.push({x:136.6,z:ret-9},{x:138.6,z:ret-3},{x:140.2,z:ret+2},{x:142.6,z:ret+4},{x:145.4,z:ret+2.4},{x:146.6,z:ret-3},{x:N,z:ret-10});
  for(let z=ret-18;z>166;z-=8)pts.push({x:N,z});pts.push({x:144.6,z:158},{x:142.2,z:150},{x:142.2,z:146});return pts;}
function avStartTrip(v,ret){const G=malhaNode(140,140);if(G<0)return false;v.hill={pts:avPath(ret),exitNode:G,t:0,idx:0,speed:12.5,av:true};v.wp=v.hill.pts.slice();v.A=G;v.B=G;v.exitNodeFallback=G;AVB.trips++;return true;}
{const ai0=aiCiv;aiCiv=function(v,dt){
    if(!v.hill&&(!v.wp||!v.wp.length)&&!v.fleeing&&!(v.panic>0)&&curMap==='porto'&&vHalfW(v)<1.2&&!v.police&&!(v.hillCD>T)&&Math.random()<AVB.prob){
      const nd=NODES[v.B];if(nd&&nd.x===140&&nd.z===140&&avStartTrip(v,Math.random()<0.5?AVB.RET[0]:AVB.RET[1])){if(malhaDrive(v,dt))return;}}
    return ai0.apply(this,arguments);};}
{const sc0=setCivRoute;setCivRoute=function(v){if(avIn(v.pos.x,v.pos.z)&&v.pos.z>152){v.mode='civ';v.target=null;v.fleeing=false;avStartTrip(v,AVB.RET[1]);
    const P=v.hill.pts;let bi=0,bd=1e9;P.forEach((p,i)=>{const d=Math.hypot(p.x-v.pos.x,p.z-v.pos.z);if(d<bd){bd=d;bi=i;}});v.hill.idx=bi;v.wp=P.slice(bi+1);return;}return sc0.apply(this,arguments);};}
// ---------- GPS / aplicativo ----------
{const rp0=routePoints;routePoints=function(from,to){const fin=avIn(from.x,from.z)&&from.z>150,tin=avIn(to.x,to.z)&&to.z>150;
    if(regionOf(from.x,from.z)!=='porto'||regionOf(to.x,to.z)!=='porto'||(!fin&&!tin)||(fin&&tin))return rp0.apply(this,arguments);const G={x:140,z:140};
    const leg=(z,x)=>{const out=[];for(let zz=152;zz<z;zz+=8)out.push({x,z:zz});out.push({x,z});return out;};
    if(tin){const p=rp0({x:from.x,z:from.z},G);p.pop();return p.concat(leg(to.z,AVB.LANES.S[1]),[{x:to.x,z:to.z}]);}
    const p=rp0(G,{x:to.x,z:to.z});p.shift();return[{x:from.x,z:from.z}].concat(leg(from.z,AVB.LANES.N[1]).reverse(),p);};}
