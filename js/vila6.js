'use strict';
// =====================================================================================
//  ETAPA 6 — VILA AURORA COMPLETA
//  · Obra evolutiva "O prédio da esquina" (9 estágios, muda só fora da vista do jogador)
//  · Marcos, o pedreiro, operários, betoneira e guindaste
//  · Padaria Pão Dourado com horário e o Seu Jorge, padeiro persistente
//  · Mais moradores com rotina e necessidades (fome, cansaço, convivência)
//  · Caramelo, o cachorro da Vila; Seu Francisco, pescador do trapiche (Porto Dourado)
//  · Eventos espontâneos resolvidos por outros moradores quando o Lucas não ajuda
//  · Guarda-chuvas e abrigo na chuva
//  Tudo o que precisa durar fica em LIFE (salvo junto com o jogo).
// =====================================================================================
const OV=VZ;
Object.assign(LIFE0,{obra:{start:1,shown:0,inaugDay:0,met:0,beat:0,sawInaug:false},needs:{},padaria:{buys:0,lastDay:0},francisco:{talks:0,promised:false},
  caramelo:{fed:0,petDay:0},evDone:{}});
LIFE=Object.assign(JSON.parse(JSON.stringify(LIFE0)),LIFE);
// ---------- utilidades ----------
function v6boxes(list,mat,parent,cast,regionZ=0){if(!list.length)return null;
  const porto=parent===portoGroup;
  const boxes=list.map(b=>({geo:worldBox(b[0],b[1],b[2],b[6]||2),x:b[3],y:b[4],z:b[5]-regionZ,anchor:ancoraCenarioPorto}));
  const m=new THREE.Mesh(mergeBoxes(boxes,porto),[mat,mat]);
  if(porto)malhaComAncorasPorto(m);
  m.position.z=regionZ;
  m.castShadow=cast!==false;m.receiveShadow=true;parent.add(m);return m;}
function v6addCol(list,minX,maxX,minZ,maxZ){const c={minX,maxX,minZ,maxZ};colliders.push(c);list.push(c);return c;}
function v6dropCols(list){for(const c of list){const i=colliders.indexOf(c);if(i>=0)colliders.splice(i,1);}list.length=0;}
function v6setSolid(meshes,on){for(const m of meshes){const i=solid.indexOf(m);if(on&&i<0)solid.push(m);if(!on&&i>=0)solid.splice(i,1);}}
const _frus=new THREE.Frustum(),_frM=new THREE.Matrix4();
function seenByPlayer(box,maxD){if(!started||indoor||regionOf(box.min.x,box.min.z)!==curMap)return false;const c=box.getCenter(V1);if(c.distanceTo(camera.position)>(maxD||150))return false;
  camera.updateMatrixWorld();_frM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_frus.setFromProjectionMatrix(_frM);return _frus.intersectsBox(box);}
const gameHours=()=>LIFE.day*24+tod;

// =====================================================================================
//  OBRA "O PRÉDIO DA ESQUINA"
// =====================================================================================
const OBRA={x0:49.5,x1:70.5,z0:OV+28.6,z1:OV+41,bx0:52,bx1:68,bz0:OV+31,bz1:OV+39,floors:8,fh:3,
  names:['Terreno','Tapume','Fundação','Estrutura','Andares','Paredes e janelas','Acabamento','Paisagismo','Inauguração']};
OBRA.box=new THREE.Box3(new THREE.Vector3(OBRA.x0-2,0,OBRA.z0-1),new THREE.Vector3(OBRA.x1+2,30,OBRA.z1+1));
const obraG={stages:[],cur:-1,cols:[],solids:[],crane:null,mixer:null,inaug:null,lights:null};
const OM={dirt:M(0xffffff,'terra'),conc:M(0xb4b0a8,'f_concrete'),conc2:M(0x9c988f,'f_concrete'),wood:M(0xb07a45,'trunk'),tap:M(0x3a78c8,'paint'),tapW:M(0xf4f4f4),
  brick:M(0xd08060,'w_brick'),paint:M(0xf2e6c8,'stone'),trim:M(0xc0603a,'stone'),glass:new THREE.MeshPhongMaterial({color:0x6aa0c8,shininess:80,specular:0x99bbdd}),
  pipe:M(0x9aa0a6),net:new THREE.MeshLambertMaterial({color:0x2e8b3e,transparent:true,opacity:0.55,side:THREE.DoubleSide,depthWrite:false}),
  grass:M(0x5aa040,'leaves'),orange:M(0xe67e22),yellow:M(0xf2c230),dark:M(0x2a2a2a),sand:M(0xd9c08a,'terra'),winLit:M(0xffe9a8,'paint',{emissive:0xffd070,emissiveIntensity:0.9}),
  winDark:M(0x334455)};
function obraSign(g,text,sub,x,y,z,ry,w){const c=makeCanvas(512,200),q=c.getContext('2d');q.fillStyle='#1e4a8a';q.fillRect(0,0,512,200);q.strokeStyle='#fff';q.lineWidth=6;q.strokeRect(4,4,504,192);
  q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';let fs=60;do{q.font='900 '+fs+'px "Arial Black", Arial';fs-=2;}while(q.measureText(text).width>470&&fs>16);q.fillText(text,256,sub.length>2?48:62);
  q.font='bold 26px Arial';q.fillStyle='#ffd34a';sub.forEach((t,i)=>q.fillText(t,256,(sub.length>2?100:118)+i*32));const t=new THREE.CanvasTexture(c);t.anisotropy=4;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w||5,(w||5)*0.39),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;}
// estrutura de concreto (pilares + lajes) até "levels" andares
function frameBoxes(levels,cb,sb){const {bx0,bx1,bz0,bz1,fh}=OBRA;const xs=[bx0+0.2,bx0+5.4,bx0+10.6,bx1-0.2],zs=[bz0+0.2,(bz0+bz1)/2,bz1-0.2];
  for(let l=0;l<levels;l++){for(const x of xs)for(const z of zs)cb.push([0.4,fh,0.4,x,l*fh+fh/2,z]);sb.push([bx1-bx0+0.3,0.25,bz1-bz0+0.3,(bx0+bx1)/2,(l+1)*fh,(bz0+bz1)/2,3]);}}
function buildObraStage(n){const g=new THREE.Group(),meshes=[],O=OV,{x0,x1,z0,z1,bx0,bx1,bz0,bz1,fh,floors}=OBRA,cx=(bx0+bx1)/2,cz=(bz0+bz1)/2;g.visible=false;mapGroups.vila.add(g);
  const box=(l,mat,cast)=>{const m=v6boxes(l,mat,g,cast);if(m)meshes.push(m);return m;};
  const finished=n>=7,tapume=n>=1&&n<=6;
  // chão do terreno
  box([[x1-x0,0.06,z1-z0,(x0+x1)/2,0.03,(z0+z1)/2]],finished?M(0xc8c2b6,'f_concrete'):OM.dirt,false);
  if(n===0){// terreno baldio: mato, entulho, cerca baixa e placa
    const mato=[];for(let i=0;i<40;i++)mato.push([0.3+Math.random()*0.4,0.25+Math.random()*0.5,0.3+Math.random()*0.4,x0+1+Math.random()*(x1-x0-2),0.2,z0+1+Math.random()*(z1-z0-2)]);box(mato,OM.grass,false);
    box([[1.4,0.5,1,56,0.25,O+36],[0.9,0.3,0.7,63,0.15,O+33],[0.6,0.6,0.6,66,0.3,O+38]],M(0x8a8478,'stone'));
    const cerca=[];for(let x=x0;x<=x1;x+=1.5)cerca.push([0.08,1.1,0.08,x,0.55,z0]);cerca.push([x1-x0,0.04,0.04,(x0+x1)/2,0.95,z0],[x1-x0,0.04,0.04,(x0+x1)/2,0.55,z0]);box(cerca,MAT.post,false);
    obraSign(g,'VENDIDO',['Em breve: Residencial Aurora','Construtora Vila Nova'],60,1.9,z0-0.08,Math.PI,3.6);box([[0.1,1.4,0.1,58.4,0.7,z0],[0.1,1.4,0.1,61.6,0.7,z0]],MAT.post,false);}
  if(tapume){// tapume azul e branco com portão, placa da obra, container e banheiro químico
    const tp=[],tw=[];const seg=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),along=Math.abs(bx-ax)>Math.abs(bz-az);tp.push([along?L:0.1,2.2,along?0.1:L,(ax+bx)/2,1.1,(az+bz)/2]);tw.push([along?L:0.12,0.3,along?0.12:L,(ax+bx)/2,1.9,(az+bz)/2]);};
    seg(x0,z0,58,z0);seg(62,z0,x1,z0);seg(x0,z0,x0,z1);seg(x1,z0,x1,z1);seg(x0,z1,x1,z1);box(tp,OM.tap);box(tw,OM.tapW,false);
    box([[0.08,2.2,2,58,1.1,z0+1],[0.08,2.2,2,62,1.1,z0+1]],M(0x3a78c8,'paint'));    // folhas do portão abertas
    obraSign(g,'RESIDENCIAL AURORA',['8 andares · 32 apartamentos','Construtora Vila Nova','Resp. técnica: Eng.ª Paula Reis'],53.5,3.4,z0-0.1,Math.PI,5);
    box([[0.12,3.6,0.12,51.2,1.8,z0-0.05],[0.12,3.6,0.12,55.8,1.8,z0-0.05]],MAT.post,false);
    box([[1.6,2.5,4,50.4,1.25,O+38.2]],M(0xf0f0f0,'w_panel'));box([[1.1,2.2,1.1,69.7,1.1,O+29.4]],M(0x1a5fd0));}
  if(n>=2&&n<=6){// canteiro: betoneira, areia, tijolos
    const mx=new THREE.Group();mx.position.set(51.6,0,O+30.4);g.add(mx);addMesh(G(0.9,0.5,1.2),OM.dark,0,0.3,0,true,false,mx);const drum=new THREE.Group();drum.position.set(0,1.15,0);drum.rotation.x=0.5;mx.add(drum);
    addMesh(G(1,1.1,1),OM.orange,0,0,0,true,false,drum);addMesh(G(0.6,0.4,0.6),OM.orange,0,0.7,0,true,false,drum);obraG.mixer=drum;
    const sand=[];for(let k=0;k<4;k++)sand.push([2.4-k*0.55,0.3,2.4-k*0.55,54.5,0.15+k*0.3,O+40]);box(sand,OM.sand,false);
    const bricks=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++)bricks.push([1.1,0.8,1.1,64.5+i*1.3,0.4,O+29.8+j*0.01]);box(bricks,OM.brick);}
  if(n===2){// fundação: vala escura, sapatas e ferragens
    box([[bx1-bx0,0.04,bz1-bz0,cx,0.07,cz]],M(0x5a3a22,'terra'),false);const sap=[],fer=[];
    for(const x of[bx0+0.2,bx0+5.4,bx0+10.6,bx1-0.2])for(const z of[bz0+0.2,cz,bz1-0.2]){sap.push([1.2,0.6,1.2,x,0.3,z]);for(const d of[-0.12,0.12])fer.push([0.04,1.6,0.04,x+d,1.4,z+d]);}
    box(sap,OM.conc);box(fer,M(0x6a4030),false);}
  if(n>=3&&n<=6){// estrutura
    const lv=n===3?2:floors,cb=[],sb=[];frameBoxes(lv,cb,sb);box(cb,OM.conc);box(sb,OM.conc2);
    if(n===3){const f=[];for(let x=bx0;x<bx1;x+=1.2)f.push([0.6,0.05,bz1-bz0,x+0.3,2*fh+0.18,cz]);box(f,OM.wood,false);for(const x of[bx0+2,bx0+8,bx1-2])box([[0.1,2.8,0.1,x,2*fh+1.5,cz]],OM.wood,false);}
    if(n<=5){// guindaste
      const cr=new THREE.Group();cr.position.set(69.6,0,O+40.3);g.add(cr);const tow=[];for(const dx of[-0.45,0.45])for(const dz of[-0.45,0.45])tow.push([0.12,32,0.12,dx,16,dz]);
      for(let y=1;y<32;y+=1.6)tow.push([1.0,0.08,0.08,0,y,-0.45],[1.0,0.08,0.08,0,y,0.45],[0.08,0.08,1.0,-0.45,y,0],[0.08,0.08,1.0,0.45,y,0]);v6boxes(tow,OM.yellow,cr);
      const jib=new THREE.Group();jib.userData.movel=true;jib.position.set(0,32.4,0);cr.add(jib);v6boxes([[22,0.7,0.7,-7,0,0],[1.6,1.6,1.6,0,0.8,0],[2.4,1.2,1.2,4.5,-0.2,0],[1.4,2,1.4,0,1.6,0]],OM.yellow,jib);
      v6boxes([[1.8,1.4,1.4,4.6,-1,0]],M(0x777777,'f_concrete'),jib);const cab=v6boxes([[0.04,10,0.04,-14,-5.3,0]],MAT.post,jib,false);v6boxes([[0.8,0.5,0.8,-14,-10.5,0]],OM.orange,jib);obraG.crane=jib;}
    if(n>=4){// andaime na fachada
      const sc=[];for(let x=bx0;x<=bx1+0.01;x+=2)sc.push([0.06,floors*fh,0.06,x,floors*fh/2,bz0-1.1],[0.06,floors*fh,0.06,x,floors*fh/2,bz0-0.3]);
      for(let y=1.5;y<floors*fh;y+=1.5)sc.push([bx1-bx0,0.06,0.06,cx,y,bz0-1.1],[bx1-bx0,0.06,0.06,cx,y,bz0-0.3]);for(let y=fh;y<floors*fh;y+=fh)sc.push([bx1-bx0,0.05,0.8,cx,y-0.05,bz0-0.7]);
      if(n===6)for(let i=sc.length-1;i>=0;i--)if(sc[i][3]<cx)sc.splice(i,1);box(sc,OM.pipe,false);
      if(n===5){const net=new THREE.Mesh(new THREE.PlaneGeometry(bx1-bx0+0.4,floors*fh),OM.net);net.position.set(cx,floors*fh/2,bz0-1.18);g.add(net);}}
    if(n>=5){// paredes com vãos de janela
      const wall=n===5?OM.brick:OM.paint,wl=[],wins=[];
      for(let l=0;l<floors;l++){const y0=l*fh;for(const z of[bz0,bz1]){for(let k=0;k<4;k++){const wx=bx0+2+k*4;wl.push([1.4,fh,0.25,wx-1.3,y0+fh/2,z],[1.4,fh,0.25,wx+1.3,y0+fh/2,z]);wl.push([1.2,0.9,0.25,wx,y0+0.45,z],[1.2,0.6,0.25,wx,y0+fh-0.3,z]);
            wins.push([1.2,1.5,0.1,wx,y0+1.65,z+(z===bz0?0.06:-0.06)]);}}
        for(const x of[bx0,bx1])wl.push([0.25,fh,bz1-bz0,x,y0+fh/2,cz]);}
      box(wl,wall);if(n>=6){const gm=box(wins,OM.glass,false);obraG.windows=gm;const tr=[];for(let l=1;l<=floors;l++)tr.push([bx1-bx0+0.5,0.18,0.35,cx,l*fh,bz0-0.1]);box(tr,OM.trim,false);}
      else box(wins,M(0x1a1a1a),false);}}
  if(finished){// prédio pronto
    const wl=[],wins=[],tr=[],bal=[];
    for(let l=0;l<floors;l++){const y0=l*fh;for(const z of[bz0,bz1]){for(let k=0;k<4;k++){const wx=bx0+2+k*4;wl.push([1.4,fh,0.3,wx-1.3,y0+fh/2,z],[1.4,fh,0.3,wx+1.3,y0+fh/2,z],[1.2,0.9,0.3,wx,y0+0.45,z],[1.2,0.6,0.3,wx,y0+fh-0.3,z]);
          wins.push([1.2,1.5,0.12,wx,y0+1.65,z+(z===bz0?0.04:-0.04)]);if(z===bz0&&l>0)bal.push([1.8,0.12,0.7,wx,y0+0.06,z-0.45],[1.8,0.8,0.05,wx,y0+0.45,z-0.8]);}}
      for(const x of[bx0,bx1])wl.push([0.3,fh,bz1-bz0,x,y0+fh/2,cz]);tr.push([bx1-bx0+0.5,0.2,bz1-bz0+0.5,cx,(l+1)*fh,cz]);}
    box(wl,OM.paint);box(tr,OM.trim);box(bal,M(0xdddddd),false);const wm=box(wins,OM.winDark,false);obraG.windows=wm;
    box([[bx1-bx0+0.6,1,bz1-bz0+0.6,cx,floors*fh+0.5,cz]],OM.paint);box([[2.4,1.6,2.4,bx1-2,floors*fh+1.8,bz1-2]],M(0x2a6fd6));
    box([[3,2.6,0.2,cx,1.3,bz0-0.05]],OM.glass,false);box([[3.6,0.3,1.6,cx,2.9,bz0-0.7]],OM.trim,false);
    signPlane(g,'RESIDENCIAL AURORA',9,1.1,cx,floors*fh+1.6,bz0-0.35,Math.PI,'#c0603a','#fff');
    // muro baixo, portão, canteiros e árvores novas
    const mu=[[58-x0,1,0.25,(x0+58)/2,0.5,z0],[x1-62,1,0.25,(62+x1)/2,0.5,z0],[0.25,1,z1-z0,x0,0.5,(z0+z1)/2],[0.25,1,z1-z0,x1,0.5,(z0+z1)/2],[x1-x0,1,0.25,(x0+x1)/2,0.5,z1]];box(mu,M(0xe8dcc0,'stone'));
    box([[3.6,0.25,1.4,54,0.15,O+29.7],[3.6,0.25,1.4,66,0.15,O+29.7],[1.2,0.25,7,50.6,0.15,O+35],[1.2,0.25,7,69.4,0.15,O+35]],OM.grass,false);
    for(const [tx,tz] of[[53,O+29.7],[55,O+29.7],[65,O+29.7],[67,O+29.7],[50.6,O+33],[69.4,O+37]]){box([[0.15,1.4,0.15,tx,0.8,tz]],MAT.trunk,false);box([[0.9,0.9,0.9,tx,1.8,tz]],M(0x4f9a3a,'leaves'),false);}
    if(n===7){box([[1.2,0.3,0.8,64.3,0.15,O+33.5],[0.5,0.6,0.5,65,0.3,O+34.4]],M(0x6b4423,'terra'));}
    if(n===8){const ig=new THREE.Group();g.add(ig);obraG.inaug=ig;// fita, balões e faixa (só no dia da inauguração)
      addMesh(G(4,0.12,0.04),M(0xd62828),60,1.1,z0-0.1,false,false,ig);for(let i=0;i<10;i++){const c=[0xd62828,0xf2c230,0x2e86de,0xffffff,0x27ae60][i%5];addMesh(G(0.45,0.55,0.45),M(c),56.4+(i%5)*0.3+(i<5?0:7.2),2.2+Math.random()*0.8,z0-0.2,false,false,ig);}
      signPlane(ig,'INAUGURAÇÃO — SEJAM BEM-VINDOS!',8,0.9,60,4.2,z0-0.15,Math.PI,'#d62828','#fff');}}
  texturizarGrupo(g);
  return {g,meshes};}
function obraColliders(n){v6dropCols(obraG.cols);const {x0,x1,z0,z1,bx0,bx1,bz0,bz1}=OBRA;
  if(n>=1&&n<=6){v6addCol(obraG.cols,x0-0.1,58,z0-0.15,z0+0.15);v6addCol(obraG.cols,62,x1+0.1,z0-0.15,z0+0.15);v6addCol(obraG.cols,x0-0.15,x0+0.15,z0,z1);v6addCol(obraG.cols,x1-0.15,x1+0.15,z0,z1);v6addCol(obraG.cols,x0,x1,z1-0.15,z1+0.15);
    v6addCol(obraG.cols,49.6,51.2,OV+36.2,OV+40.2);}
  if(n>=7){v6addCol(obraG.cols,x0-0.1,58,z0-0.15,z0+0.15);v6addCol(obraG.cols,62,x1+0.1,z0-0.15,z0+0.15);v6addCol(obraG.cols,x0-0.15,x0+0.15,z0,z1);v6addCol(obraG.cols,x1-0.15,x1+0.15,z0,z1);v6addCol(obraG.cols,x0,x1,z1-0.15,z1+0.15);}
  if(n>=5)v6addCol(obraG.cols,bx0-0.15,bx1+0.15,bz0-0.15,bz1+0.15);
  else if(n>=3)for(const x of[bx0+0.2,bx0+5.4,bx0+10.6,bx1-0.2])for(const z of[bz0+0.2,(bz0+bz1)/2,bz1-0.2])v6addCol(obraG.cols,x-0.25,x+0.25,z-0.25,z+0.25);}
function showObraStage(n){if(obraG.cur===n)return;const old=obraG.stages[obraG.cur];if(old){old.g.visible=false;v6setSolid(old.meshes,false);}
  obraG.crane=null;obraG.mixer=null;obraG.inaug=null;obraG.windows=null;
  if(obraG.stages[n]){obraG.stages[n].g.parent.remove(obraG.stages[n].g);}obraG.stages[n]=buildObraStage(n);   // reconstrói para religar guindaste/betoneira
  const s=obraG.stages[n];s.g.visible=true;v6setSolid(s.meshes,true);obraColliders(n);obraG.cur=n;LIFE.obra.shown=n;}
// estágio que a obra "deveria" ter: um por dia de jogo, adiantado pelos capítulos da história
function obraTarget(){const O=LIFE.obra,byDay=Math.floor((LIFE.day-O.start)/1),byChapter=Math.floor((ST.chapter||0)*1.15);return clamp(Math.max(byDay,byChapter),0,8);}
const obraWorkHours=()=>tod>=7&&tod<17&&!(tod>=12&&tod<13)&&Wc.rain<0.6&&LIFE.day%7!==0;
const obraWorkers=[];
function updateObra(dt){const O=LIFE.obra,tgt=obraTarget();
  if(O.shown<tgt&&obraG.cur===O.shown&&!seenByPlayer(OBRA.box,170)){const next=O.shown+1;   /* obra só anda para a frente */ if(next===8&&!O.inaugDay)O.inaugDay=LIFE.day+(tod>16?1:0);showObraStage(next);}
  else if(obraG.cur!==O.shown)showObraStage(O.shown);
  if(obraG.crane&&obraWorkHours())obraG.crane.rotation.y+=dt*0.08*Math.sin(T*0.05+1);
  if(obraG.mixer&&obraWorkHours())obraG.mixer.rotation.y+=dt*2.2;
  if(obraG.inaug)obraG.inaug.visible=O.inaugDay===LIFE.day&&tod>=8&&tod<19;
  if(obraG.windows&&O.shown>=7)obraG.windows.material=(tod>18.2||tod<5.8)?OM.winLit:OM.winDark;
  // operários: só nos estágios de obra e no horário de trabalho
  const want=O.shown>=1&&O.shown<=6&&obraWorkHours()&&curMap==='vila'?3:O.shown===7&&obraWorkHours()&&curMap==='vila'?2:0;
  while(obraWorkers.length>want){removePed(obraWorkers.pop());}
  while(obraWorkers.length<want){const i=obraWorkers.length,routes=[[{x:53,z:OV+30},{x:66,z:OV+30.2}],[{x:51,z:OV+31.5},{x:51,z:OV+35.5}],[{x:64,z:OV+40},{x:56.5,z:OV+40}]];
    const r=routes[i%3].map(q=>({x:q.x,z:q.z})),p=spawnPed(r[0].x,r[0].z,{route:r,role:'construction'});
    p.worker=true;p.speed=0.9;p.bag.visible=i!==2;p.bag.material=M(0xbdb7aa);obraWorkers.push(p);}
  updateInaugCrowd();}
// ---------- inauguração e moradores do prédio ----------
const inaugCrowd=[],bldgFolks=[];
function updateInaugCrowd(){const O=LIFE.obra,on=O.shown===8&&O.inaugDay===LIFE.day&&tod>=9&&tod<17&&curMap==='vila';
  if(on&&!inaugCrowd.length)for(let i=0;i<5;i++){const x=56.5+i*1.7,z=OV+27.3+(i%2)*0.6,p=spawnPed(x,z,{home:{x,z,face:Math.PI}});p.state='static';inaugCrowd.push(p);}
  if(!on)while(inaugCrowd.length)removePed(inaugCrowd.pop());
  const live=O.shown===8&&LIFE.day>O.inaugDay&&curMap==='vila';if(live&&!bldgFolks.length)for(let i=0;i<2;i++){const r=[{x:60,z:OV+30.6},{x:60,z:OV+27.4},{x:i?75:45,z:OV+27.2}];bldgFolks.push(spawnPed(r[i].x,r[i].z,{route:r}));}
  if(!live)while(bldgFolks.length)removePed(bldgFolks.pop());}

// =====================================================================================
//  PADARIA PÃO DOURADO
// =====================================================================================
const PADARIA={x0:-33,x1:-19,z0:OV+28.2,z1:OV+36.2,cx:-26,open:5,close:19};
let padShutter=null,padGlow=null;
const padariaOpen=()=>tod>=PADARIA.open&&tod<PADARIA.close;
function buildPadaria(){const g=mapGroups.vila,{x0,x1,z0,z1,cx}=PADARIA,H=4.2,wall=M(0xf7e2ba,'paint'),list=[];
  // A câmera regional exige que a malha esteja ancorada em Vila Aurora, não na origem.
  const box=(boxes,mat,cast)=>v6boxes(boxes,mat,g,cast,OV);
  const blue=new THREE.MeshLambertMaterial({color:0x326474}),cream=new THREE.MeshLambertMaterial({color:0xf7e2b8});
  list.push([0.2,H,z1-z0,x0+0.1,H/2,(z0+z1)/2],[0.2,H,2.2,x1-0.1,H/2,z0+1.1],[0.2,H,z1-z0-3.2,x1-0.1,H/2,(z0+3.2+z1)/2],[0.2,H-2.4,1,x1-0.1,2.4+(H-2.4)/2,z0+2.7],[x1-x0,H,0.2,(x0+x1)/2,H/2,z1-0.1],[2,H,0.2,x0+1,H/2,z0+0.1],[2,H,0.2,x1-1,H/2,z0+0.1],[x1-x0,H-3,0.2,cx,3+(H-3)/2,z0+0.1]);
  const walls=box(list,wall);walls.name="Padaria Pão Dourado: paredes";solid.push(walls);box([[x1-x0+0.4,0.25,z1-z0+0.4,cx,H+0.12,(z0+z1)/2]],M(0xb0a99e,'stone'));
  addMesh(worldBox(x1-x0-0.4,0.04,z1-z0-0.4,1),M(0xffffff,'f_tiles'),cx,0.17,(z0+z1)/2,false,true,g);
  // Vitrine para a rua: porcelana pintada, madeira e vidro são materiais distintos.
  const tile=canvasTex(256,32,(q,w,h)=>{
    q.fillStyle='#244957';q.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
      q.fillStyle=(x+y)%24===0?'#eec98e':'#4f8a94';q.fillRect(x+1,y+1,7,7);
      q.fillStyle=(x+y)%24===0?'#c99354':'#396b77';q.fillRect(x+1,y+7,7,1);
      if((x+y)%24===0){q.fillStyle='#fff1cb';q.fillRect(x+4,y+3,2,2);}
    }
  });
  box([[8,1,.6,cx,.5,z0+.75]],M(0x70492f,'trunk'));
  plane(g,7.96,.86,new THREE.MeshLambertMaterial({map:tile}),cx,.54,z0+.444,Math.PI);
  box([[8,.10,.68,cx,1,z0+.75],[8,.06,.56,cx,1.37,z0+.75],
    ...[-3.96,-1.32,1.32,3.96].map(dx=>[.055,.36,.055,cx+dx,1.2,z0+.473])],blue,false);
  plane(g,7.88,.33,new THREE.MeshPhongMaterial({color:0xb9dce8,transparent:true,opacity:.17,shininess:85,depthWrite:false}),cx,1.19,z0+.47,Math.PI);
  const crust=[],tops=[];
  for(let i=0;i<14;i++){
    const x=cx-3.6+i*.55,d=i%3===0?.29:.23;
    crust.push([.38,.14,d,x,1.11,z0+.76]);tops.push([.26,.055,d*.67,x,1.20,z0+.76]);
  }
  const rack=[];for(let i=0;i<3;i++){
    const y=1.3+i*.61;
    rack.push([7.45,.08,.58,cx+1.27,y,z1-.55]);
    for(let j=0;j<12;j++){
      const x=cx-2+j*.59,d=j%3===0?.47:.34;
      crust.push([.42,.16,d,x,y+.13,z1-.55]);tops.push([.30,.065,d*.71,x,y+.237,z1-.55]);
    }
  }
  for(const dx of[-2.46,1.27,4.99])rack.push([.11,1.64,.58,cx+dx,1.87,z1-.55]);
  box(rack,M(0x75472c,'trunk'),false);
  box(crust,new THREE.MeshLambertMaterial({color:0xb9652c}),false);
  box(tops,new THREE.MeshLambertMaterial({color:0xe3aa58}),false);
  box([[2.2,2.4,1.6,x0+1.4,1.2,z1-1.6]],M(0x6c5649,'w_brick'));
  box([[1.55,.96,.07,x0+1.4,1.11,z1-2.426]],new THREE.MeshLambertMaterial({color:0x322e2d}),false);
  padGlow=addMesh(G(1.2,.65,.05),M(0xff8a30,'paint',{emissive:0xff6a10,emissiveIntensity:1}),x0+1.4,1.1,z1-2.49,false,false,g);
  // Preserva o vão lateral do Jorge e não acrescenta obstáculos na calçada.
  box([[.24,2.86,.22,x0+1.92,1.43,z0+.07],[.24,2.86,.22,x1-1.92,1.43,z0+.07],
    [13.9,.15,.20,cx,4.12,z0+.075],[10.50,1.02,.10,cx,3.57,z0+.012]],blue,false);
  const stripe=canvasTex(128,16,(q,w,h)=>{for(let x=0;x<w;x+=8){
    q.fillStyle=x%16?'#f4dba9':'#477781';q.fillRect(x,0,8,h);
    q.fillStyle=x%16?'#e6c18b':'#376772';q.fillRect(x+7,0,1,h);
  }});
  const aw=new THREE.Mesh(new THREE.PlaneGeometry(14.4,1.6),new THREE.MeshLambertMaterial({map:stripe,side:THREE.DoubleSide}));
  aw.position.set(cx,3.05,z0-.70);aw.rotation.x=-Math.PI/2-.35;g.add(aw);
  box([[14.4,.12,.06,cx,2.76,z0-1.45]],cream,false);
  signPlane(g,'PADARIA PÃO DOURADO',10.12,.78,cx,3.58,z0-.045,Math.PI,'#274a56','#ffdda0');
  const menu=canvasTex(128,144,(q,w,h)=>{
    q.fillStyle='#263c3c';q.fillRect(0,0,w,h);q.strokeStyle='#b88e59';q.lineWidth=6;q.strokeRect(3,3,w-6,h-6);
    q.fillStyle='#fae3bb';q.textAlign='center';
    q.font='bold 24px Arial';q.fillText('DE HOJE',64,33);
    q.font='bold 18px Arial';q.fillText('PÃO + CAFÉ',64,71);
    q.font='bold 35px Arial';q.fillText('$4',64,114);
  });
  plane(g,1.13,1.27,new THREE.MeshLambertMaterial({map:menu}),x0+1.03,1.59,z0-.023,Math.PI);
  const rib=canvasTex(8,32,(gg)=>{gg.fillStyle='#9aa0a6';gg.fillRect(0,0,8,32);gg.fillStyle='#6d7276';for(let y=0;y<32;y+=3)gg.fillRect(0,y,8,1);});
  padShutter=new THREE.Mesh(new THREE.PlaneGeometry(10,3),new THREE.MeshLambertMaterial({map:rib}));padShutter.position.set(cx,1.5,z0-0.03);padShutter.rotation.y=Math.PI;g.add(padShutter);
  // obstáculos separados: o padeiro trabalha lá dentro; o freguês fica do lado de fora do balcão
  const C=(a,b,c,d)=>colliders.push({minX:a,maxX:b,minZ:c,maxZ:d});C(x0,x0+0.25,z0,z1);C(x1-0.25,x1,z0,z0+2.2);C(x1-0.25,x1,z0+3.2,z1);C(x0,x1,z1-0.25,z1);
  C(x0,x0+2,z0,z0+0.3);C(x1-2,x1,z0,z0+0.3);C(cx-5,cx+5,z0+0.45,z0+1.05);C(x0+0.3,x0+2.5,z1-2.4,z1-0.8);SHELTERS.push({x:cx-3,z:OV+27.3,n:0,map:'vila'},{x:cx+3,z:OV+27.3,n:0,map:'vila'});}
function buyBread(){const p=resEnt.jorge,P=LIFE.padaria;if(money<4){showMsg('Você não tem $4.');return;}money-=4;player.hp=Math.min(100,player.hp+15);P.buys++;P.lastDay=LIFE.day;
  needsOf('jorge').social=Math.max(0,needsOf('jorge').social-20);met('jorge');remember('jorge','comprou',2);beep(700,0.05,'triangle',0.06);
  const line=P.buys>=3?mpick(['O de sempre, Lucas? Pão na chapa e pingado.','Separei os mais moreninhos pra você.','Saindo! Esse aqui acabou de sair do forno.']):mpick(['Pãozinho quentinho! São quatro reais.','Leva um sonho também? Hoje tá caprichado.','Tá aqui, moço. Volte sempre!']);
  if(p)say(p,line,3);showMsg('🥖 Pão e café: +15 de vida ($4)');}

// =====================================================================================
//  TRAPICHE (Porto Dourado) — onde o Seu Francisco pesca
// =====================================================================================
function buildPier(){const g=portoGroup,z=100;superficiePorto(v6boxes([[12.4,0.2,2.4,176,0.05,z]],M(0x9a7048,'trunk'),g));const posts=[];for(let x=170.5;x<=182;x+=2.3)for(const s of[-1,1])posts.push([0.22,1.6,0.22,x,-0.6,z+s*1.1]);
  v6boxes(posts,M(0x6b4a2a,'trunk'),g);const rail=[];for(const s of[-1,1]){rail.push([12,0.08,0.08,176.2,0.95,z+s*1.15]);for(let x=170.6;x<=182;x+=1.6)rail.push([0.07,0.9,0.07,x,0.55,z+s*1.15]);}v6boxes(rail,M(0x6b4a2a,'trunk'),g,false);
  signPlane(g,'TRAPICHE',2.2,0.5,170.2,2.3,z,-Math.PI/2,'#6b4a2a','#fff');v6boxes([[0.1,2.4,0.1,170.2,1.2,z-1],[0.1,2.4,0.1,170.2,1.2,z+1]],MAT.post,g,false);
  const _bf=boundFor;boundFor=function(x,zz){const b=_bf(x,zz);if(b&&regionOf(x,zz)==='porto'&&Math.abs(zz-z)<0.95&&x>166)return Object.assign({},b,{maxX:181.6});return b;};}
function giveRod(p){const rod=new THREE.Group();addMesh(G(0.05,0.05,2.6),M(0x6b4423,'trunk'),0,0,-1.3,false,false,rod);addMesh(G(0.08,0.08,0.3),M(0x222222),0,0,0.05,false,false,rod);
  rod.position.set(0.22,1.12,-0.25);rod.rotation.x=0.55;p.group.add(rod);const tipY=1.12+2.6*Math.sin(0.55),tipZ=-0.25-2.6*Math.cos(0.55),len=tipY+0.75;
  addMesh(G(0.012,len,0.012),M(0xeeeeee),0.22,tipY-len/2,tipZ,false,false,p.group);p.rod=rod;}

// =====================================================================================
//  MORADORES NOVOS
// =====================================================================================
const IN=true;
Object.assign(RES,{
  marcos:{name:'Marcos',col:'#d35400',friends:['zeca','jorge','tiao'],look:{skin:0x8d5a3b,shirt:0xe67e22,pants:0x3a5a8c,shoes:0x3a2a1a,hair:0x111111,hairStyle:'curto',hat:'bone',hatColor:0xf2c230,beard:'cav',shirtPat:'liso'},
    spots:{casa:{x:36,z:OV+27.3,face:Math.PI,in:IN},obra:{x:57,z:OV+30.1,face:Math.PI},marmita:{x:63,z:OV+27.5,face:Math.PI},padaria:{x:-25,z:OV+27.4,face:Math.PI},bar:{x:-31,z:OV+13.9,face:0},
      predio:{x:60,z:OV+30.4,face:Math.PI,in:IN},igreja:{x:-92,z:OV+11.2,face:0}},
    eat:'padaria',social:'bar',
    sched:()=>{const n=LIFE.obra.shown,mov=n>=8&&LIFE.day>LIFE.obra.inaugDay,home=mov?'predio':'casa';if(tod<6||tod>=21.5)return home;
      if(LIFE.day%7===0)return tod>=16&&tod<21?'bar':home;   // domingo de folga
      if(tod<6.7)return 'padaria';
      if(mov)return tod>=8&&tod<16?(tod>=12&&tod<13?'bar':'igreja'):tod>=18&&tod<21?'bar':home;
      if(tod>=7&&tod<17)return tod>=12&&tod<13?'marmita':'obra';return tod>=18&&tod<21?'bar':home;}},
  jorge:{name:'Seu Jorge',col:'#b7950b',friends:['zeca','cida','marcos'],look:{skin:0xe0b090,shirt:0xf4f4f4,pants:0xf4f4f4,shoes:0x111111,hair:0x777777,hairStyle:'careca',hat:'gorro',hatColor:0xffffff,beard:'cav',shirtPat:'liso'},
    spots:{casa:{x:-100,z:OV+27.3,face:Math.PI,in:IN},padaria:{x:-26,z:OV+29.9,face:0,via:[{x:-18.4,z:OV+27.5},{x:-18.4,z:OV+30.9},{x:-20.2,z:OV+30.9}]},forno:{x:-29.4,z:OV+33.2,face:Math.PI/2,via:[{x:-18.4,z:OV+27.5},{x:-18.4,z:OV+30.9},{x:-20.2,z:OV+30.9}]},praca:{x:-12,z:OV+13.9,face:0}},
    eat:'padaria',social:'praca',
    sched:()=>{if(tod>=4.5&&tod<13)return tod<5||(tod>=9&&tod<9.5)?'forno':'padaria';if(tod>=15&&tod<19)return 'padaria';if(tod>=19&&tod<20.5&&Wc.rain<0.3)return 'praca';return 'casa';}},
  cida:{name:'Dona Cida',col:'#8e44ad',friends:['lucia','rosa','jorge'],look:{skin:0xc68e5e,shirt:0xd35d8e,pants:0x4a3a5a,shoes:0x2a2a2a,hair:0x3a2a1a,hairStyle:'longo',hat:null,beard:null,shirtPat:'flores'},
    spots:{casa:{x:-60,z:OV+12.7,face:0,in:IN},calcada:{x:-60,z:OV+13.4,face:Math.PI},janela:{x:-61.5,z:OV+12.5,face:Math.PI},feira:{x:-66,z:OV+32.6,face:0},padaria:{x:-27,z:OV+27.4,face:Math.PI},igreja:{x:-96,z:OV+11.4,face:0}},
    eat:'padaria',social:'janela',
    sched:()=>{if(tod<6.5||tod>=21)return 'casa';if(LIFE.day%7===0&&tod>=8&&tod<10.5)return 'igreja';if(tod<7.5)return Wc.rain>0.3?'casa':'calcada';if(tod<8.2)return 'padaria';
      if(tod>=9&&tod<11&&Wc.rain<0.3)return 'feira';if(tod>=15&&tod<19)return 'janela';return 'casa';}},
  rosa:{name:'Dona Rosa',col:'#c0392b',friends:['cida','lucia'],look:{skin:0x5e3b26,shirt:0x2e86de,pants:0x5a4a3a,shoes:0x2a2a2a,hair:0xdddddd,hairStyle:'afro',hat:null,beard:null,shirtPat:'liso'},
    spots:{casa:{x:-46,z:OV+12.7,face:0,in:IN},igreja:{x:-98,z:OV+11.4,face:0},feira:{x:-50,z:OV+32.6,face:0},ponto:{x:-57.5,z:OV+13.4,face:0},calcada:{x:-46,z:OV+13.6,face:Math.PI}},
    eat:'feira',social:'calcada',
    sched:()=>{if(tod<6||tod>=20.5)return 'casa';if(tod<7.5)return 'igreja';if(tod>=8&&tod<10&&Wc.rain<0.3)return 'feira';if(tod>=14&&tod<15)return 'ponto';if(tod>=16.5&&tod<19&&Wc.rain<0.3)return 'calcada';return 'casa';}},
  tiao:{name:'Tião da Feira',col:'#27ae60',friends:['zeca','marcos'],look:{skin:0xb98058,shirt:0x27ae60,pants:0x2c3e50,shoes:0x262626,hair:0x111111,hairStyle:'curto',hat:'chapeu',hatColor:0xc8a060,beard:'cheia',shirtPat:'xadrez'},
    spots:{casa:{x:90,z:OV+27.3,face:Math.PI,in:IN},banca:{x:-60,z:OV+35.6,face:0},bar:{x:-25,z:OV+13.9,face:0},padaria:{x:-24,z:OV+27.4,face:Math.PI}},
    eat:'padaria',social:'bar',
    sched:()=>{if(tod<5||tod>=22)return 'casa';if(tod<5.4)return 'padaria';if(tod<13&&LIFE.day%7!==1)return 'banca';if(tod>=17&&tod<22)return 'bar';return 'casa';}},
  biel:{name:'Biel',col:'#2980b9',friends:['tiao','cida'],kid:true,look:{skin:0x8d5a3b,shirt:0xf1c40f,pants:0x2e86de,shoes:0xffffff,hair:0x111111,hairStyle:'afro',hat:null,beard:null,shirtPat:'dez'},
    spots:{casa:{x:80,z:OV+27.3,face:Math.PI,in:IN},escola:{x:-56,z:OV+12.9,face:0,in:IN},campo:{x:72,z:OV-8,face:0},praca:{x:-8,z:OV+13.9,face:0},padaria:{x:-23,z:OV+27.4,face:Math.PI}},
    eat:'padaria',social:'campo',
    sched:()=>{const fds=LIFE.day%7===0||LIFE.day%7===6;if(tod<6.5||tod>=20)return 'casa';if(!fds&&tod>=6.8&&tod<12.5)return 'escola';if(tod>=14&&tod<18)return Wc.rain>0.3?'casa':'campo';
      if(tod>=18&&tod<19)return 'praca';return fds&&tod>=9&&tod<12&&Wc.rain<0.3?'campo':'casa';}},
  francisco:{name:'Seu Francisco',col:'#5d6d7e',friends:[],map:'porto',look:{skin:0x8d5a3b,shirt:0xbfb39a,pants:0x6b4f3a,shoes:0x3a2a1a,hair:0xeeeeee,hairStyle:'careca',hat:'chapeu',hatColor:0xe8dcb0,beard:'cheia',shirtPat:'xadrez'},
    spots:{casa:{x:151,z:92,face:0,in:IN},pier:{x:180.4,z:100,face:-Math.PI/2},quiosque:{x:159.5,z:43.7,face:0}},
    eat:'quiosque',social:'quiosque',
    sched:()=>{if(Wc.rain>0.45)return 'casa';if(tod>=5&&tod<10.5)return 'pier';if(tod>=10.5&&tod<12)return 'quiosque';if(tod>=15&&tod<18)return 'pier';if(tod>=18&&tod<19.5)return 'quiosque';return 'casa';}},
});
RES.lucia.spots.casa.in=IN;RES.lucia.spots.praca={x:-9.5,z:OV+13.8,face:0};   // antes ficava no meio da rua e travava o trânsito
RES.lucia.eat='feira';RES.lucia.social='praca';RES.mateus.eat='boteco';RES.mateus.social='boteco';RES.zeca.eat='bar';RES.zeca.social='bar';
for(const id in RES)if(!CAST[id])CAST[id]={name:RES[id].name,col:RES[id].col,look:RES[id].look};
const resMap=id=>RES[id].map||'vila';

// =====================================================================================
//  NECESSIDADES SIMPLES (fome, cansaço, convivência) — mudam a rotina sem aleatoriedade
// =====================================================================================
function needsOf(id){return LIFE.needs[id]||(LIFE.needs[id]={fome:20+((id.length*13)%30),cansaco:15,social:30,until:0,go:null,lastH:gameHours()});}
const EAT_SPOTS=['padaria','marmita','bar','boteco','quiosque','feira'],SOCIAL_SPOTS=['bar','praca','feira','janela','calcada','quiosque','boteco','campo'];
function tickNeeds(id,spot){const N=needsOf(id),h=gameHours(),dh=clamp(h-N.lastH,0,48);N.lastH=h;if(dh<=0)return;const r=RES[id],sp=r.spots[spot]||{};
  const asleep=sp.in&&(tod<6||tod>21);N.fome=clamp(N.fome+dh*(asleep?3:9),0,100);N.social=clamp(N.social+dh*(asleep?1:5),0,100);
  if(sp.in&&(tod<6||tod>21))N.cansaco=clamp(N.cansaco-dh*14,0,100);else N.cansaco=clamp(N.cansaco+dh*(spot==='obra'||spot==='banca'||spot==='igreja'?7:4),0,100);
  if(EAT_SPOTS.includes(spot))N.fome=clamp(N.fome-dh*45,0,100);if(SOCIAL_SPOTS.includes(spot)||spot===r.social)N.social=clamp(N.social-dh*30,0,100);}
// a rotina base decide; uma necessidade forte (e um lugar coerente para satisfazê-la) muda o plano por um tempo
function plannedSpot(id){const r=RES[id],base=r.sched(),N=needsOf(id),h=gameHours();
  if(N.go&&h<N.until&&r.spots[N.go])return N.go;N.go=null;
  const sleeping=(r.spots[base]||{}).in&&(tod<6||tod>21),busy=base==='escola'||base==='obra'&&!(tod>=11.5&&tod<12)||base==='padaria'&&id==='jorge'||base==='forno';
  if(sleeping||busy||escort&&id==='lucia')return base;
  if(N.fome>80&&r.eat&&r.spots[r.eat]&&base!==r.eat&&(r.eat!=='padaria'||padariaOpen())){N.go=r.eat;N.until=h+0.8;return N.go;}
  if(N.cansaco>88&&r.spots.casa&&base!=='casa'){N.go='casa';N.until=h+2;return 'casa';}
  if(N.social>85&&r.social&&r.spots[r.social]&&base==='casa'&&tod>8&&tod<20&&Wc.rain<0.3){N.go=r.social;N.until=h+1;return N.go;}
  return base;}
function needLine(id){const N=needsOf(id);if(N.fome>70)return mpick(['Tô com uma fome... daqui a pouco vou ali comer alguma coisa.','Ainda nem almocei, acredita?']);
  if(N.cansaco>75)return mpick(['Tô moído hoje. Só penso na minha cama.','Que cansaço, viu? Dia puxado.']);if(N.social>75)return mpick(['Que bom que alguém parou pra conversar. Tava precisando.','Dia inteiro sem prosear com ninguém, rapaz.']);return null;}

// =====================================================================================
//  ROTINA, ROTAS PELA CALÇADA, ENTRAR E SAIR DE CASA
// =====================================================================================
routeTo=function(p,t){const id=p.resident;if(resMap(id)!=='vila'){p.wp=(t.x>170||p.pos.x>170)?[{x:167.5,z:100},{x:t.x,z:t.z,face:t.face}]:[{x:t.x,z:t.z,face:t.face}];p.home={x:p.wp[0].x,z:p.wp[0].z,face:t.face};p.wp.shift();p.inside=false;return;}
  const lane=p.pos.z<OV+20?OV+13.2:OV+26.9,via=(t.via||[]).map(q=>({x:q.x,z:q.z,face:t.face}));
  const first=via.length?via[0]:t,laneT=first.z<OV+20?OV+13.2:OV+26.9;
  p.wp=[{x:p.pos.x,z:lane},{x:first.x,z:lane}];if(laneT!==lane)p.wp.push({x:first.x,z:laneT});p.wp=p.wp.concat(via,[{x:t.x,z:t.z,face:t.face}]);
  p.home={x:p.wp[0].x,z:p.wp[0].z,face:t.face};p.wp.shift();p.inside=false;};
let lifeTick=0;
updateLife=function(dt){if(!started)return;
  if(tod<lastTodL-12){LIFE.day++;forget();propagate();}lastTodL=tod;
  lifeTick+=dt;const tick=lifeTick>1;if(tick)lifeTick=0;
  for(const id in resEnt){const p=resEnt[id],r=RES[id];if(!peds.includes(p))continue;const map=resMap(id);
    if(p.wp.length&&Math.hypot(p.home.x-p.pos.x,p.home.z-p.pos.z)<0.5){const n=p.wp.shift();p.home={x:n.x,z:n.z,face:n.face||0};}
    if(tick){tickNeeds(id,p.spot);const s=escort&&id==='lucia'?null:(p.eventBusy?null:plannedSpot(id));
      if(s&&s!==p.spot&&r.spots[s]){p.spot=s;const t=r.spots[s];p.inside=false;
        if(curMap!==map||focusDist(p.pos.x,p.pos.z)>60){p.pos.set(t.x,groundY(t.x,t.z),t.z);p.home={x:t.x,z:t.z,face:t.face};p.wp=[];}else routeTo(p,t);}}
    // chegou num lugar "dentro de casa": some de vista (sai quando a rotina mudar)
    const t=r.spots[p.spot];if(t&&t.in&&!p.wp.length&&Math.hypot(t.x-p.pos.x,t.z-p.pos.z)<0.6&&!p.eventBusy&&!(dlg&&dlgEnts().includes(p)))p.inside=true;
    // guarda-chuva quando anda na chuva
    const walking=p.wp.length>0||Math.hypot(p.home.x-p.pos.x,p.home.z-p.pos.z)>0.6;setUmbrella(p,Wc.rain>0.35&&walking&&!p.inside);
    p.emo=dlg&&p.faceOverride!=null?p.emo:(mood(id)||null);}
  if(LIFE_MOTO)LIFE_MOTO.visible=LIFE.mateus.moto;
  updateLucia(dt);updateObra(dt);updateVilaExtras(dt);};
function updateVilaExtras(dt){if(padShutter)padShutter.visible=!padariaOpen();if(padGlow)padGlow.material.emissiveIntensity=padariaOpen()?0.8+Math.sin(T*3)*0.2:0.05;
  updateCaramelo(dt);updateEvents(dt);updateRainLife(dt);}

// =====================================================================================
//  CONVERSAS DOS MORADORES NOVOS
// =====================================================================================
const obraFala=()=>['Aqui vai subir um prédio, sabia? Oito andares. E eu vou estar aqui desde o primeiro tijolo.','Tapume levantado! Agora é esperar o engenheiro liberar a escavação.',
  'Fundação é a parte que ninguém vê e que segura tudo. Igual família, né?','Primeira laje concretada! A betoneira não parou um minuto ontem.',
  'Estamos no oitavo andar… Lá de cima dá pra ver o morro inteiro e até o mar, num dia limpo.','Agora é parede e janela. Cada tijolo desses passou pela minha mão.',
  'Acabamento é coisa fina. Tem que ter paciência pra pintar sem manchar.','Tão plantando as árvores. Sabe que eu nunca morei num lugar com jardim?',
  LIFE.day>LIFE.obra.inaugDay?'Agora tô na reforma da igreja. Mas toda vez que passo ali na frente, paro pra olhar. Fui eu que fiz.':'Inaugurou, Lucas! E sabe quem conseguiu um apartamento aqui? Euzinho. Financiado, mas é meu.'][LIFE.obra.shown];
Object.assign(TALK,{
  marcos:{como:()=>needLine('marcos')||(LIFE.obra.shown>=8?'Feliz da vida. Casa nova, emprego novo.':'Cansado, mas obra é assim. O corpo reclama e a gente segue.'),bairro:obraFala,
    clima:()=>Wc.rain>0.3?'Chuva atrasa tudo. Massa não seca, andaime fica liso.':'Sol bom pra concreto curar.',familia:()=>'Tenho uma filha de sete anos, a Júlia. Ela desenha o prédio toda semana, cada vez mais alto.',
    provocar:()=>'Ô rapaz, eu trabalho pesado o dia inteiro. Não vem com graça, não.'},
  jorge:{como:()=>needLine('jorge')||'Acordo às quatro da manhã há trinta anos. O corpo já nem pergunta.',bairro:()=>LIFE.obra.shown>=3&&LIFE.obra.shown<8?'Com essa obra aí, o pessoal da construção compra pão de saco! Melhorou meu movimento.':'Padaria é o coração do bairro. Todo mundo passa aqui, todo mundo conta alguma coisa.',
    clima:()=>Wc.rain>0.3?'Dia de chuva vende mais pão de queijo. Vai entender.':'Calor assim, o sonho derrete na vitrine.',familia:()=>'Minha mulher fazia os doces. Hoje é minha neta que vem no fim de semana ajudar.',
    provocar:()=>'Quer briga, vai pra outro lugar. Aqui é lugar de gente trabalhadora.'},
  cida:{como:()=>needLine('cida')||'Vou bem, graças a Deus. Varrendo minha calçada que ninguém mais varre.',bairro:()=>{const k=memOf('cida').knows;if(k['marcos:ajudou_obra'])return'Fiquei sabendo que você deu uma força pro Marcos. A Vila inteira já sabe, viu?';
      return mpick(['Você viu que o Tião brigou com o fornecedor? Eu não falo nada, mas vi.','Essa obra aí da esquina vai valorizar tudo. Ou encarecer o aluguel, né?','O filho da Rosa voltou de São Paulo. Dizem que foi demitido. Eu não sei de nada.']);},
    clima:()=>Wc.rain>0.3?'Choveu, a rua de baixo alaga. Toda vez.':'Bom dia pra estender roupa, mas o pó da obra suja tudo.',familia:()=>'Meu marido é caminhoneiro. Fica quinze dias fora. A gente se acostuma… mais ou menos.',
    provocar:()=>'Olha o respeito! Vou contar pra sua mãe, que eu conheço a Marta.'},
  rosa:{como:()=>needLine('rosa')||'Na luta, meu filho. A pressão é que anda alta.',bairro:()=>'Eu nasci aqui. Isso tudo era mato. A igreja foi a primeira coisa de tijolo da Vila.',
    clima:()=>Wc.rain>0.3?'Chuva assim lembra a enchente de 98. Ninguém esquece.':'Calor bom pra ficar na calçada vendo o movimento.',familia:()=>'Meu filho voltou pra casa. Tá procurando trabalho. Coração de mãe fica apertado.',
    provocar:()=>'Que coisa feia, menino. Deus tá vendo.'},
  tiao:{como:()=>needLine('tiao')||'Acordei às quatro pra pegar mercadoria no Ceasa. Agora é vender.',bairro:()=>'Feira é termômetro, rapaz. Quando o povo pechincha tomate, é que a coisa tá feia.',
    clima:()=>Wc.rain>0.3?'Chuva espanta freguês. Hoje vai sobrar fruta.':'Sol assim, a manga amadurece na banca.',familia:()=>'Três filhos, tudo na escola. Feira é que paga o caderno.',provocar:()=>'Quer levar uma melancia na cabeça? Respeita o trabalhador.'},
  biel:{como:()=>'De boa! Hoje fiz dois gols no recreio.',bairro:()=>'Quando o prédio ficar pronto, quero subir lá em cima e cuspir lá de cima. Brincadeira!',
    clima:()=>Wc.rain>0.3?'Chuva é ruim, minha mãe não deixa jogar bola.':'Tá sol! Bora uma pelada no campo?',familia:()=>'Moro com minha mãe e minha vó. Meu pai mora em Fortaleza.',provocar:()=>'Vou contar pra minha mãe!'},
  francisco:{como:()=>'...','bairro':()=>'O mar não tem bairro, rapaz.',clima:()=>Wc.rain>0.3?'Quando o vento vira assim, peixe some.':'Maré boa. Dá peixe.',familia:()=>'...Tinha uma mulher. Agora tenho o mar.',provocar:()=>'(Ele nem olha pra você.)'},
});
const _greeting=greeting;
greeting=function(id){const m=memOf(id);
  if(recalls(id,'ajudou_idoso'))return 'Vi você ajudando aquele senhor a atravessar. Gente boa, você.';
  if(recalls(id,'ajudou_carro'))return 'Foi você que ajudou com aquele carro enguiçado, não foi? Bonito.';
  if(recalls(id,'ajudou_bola'))return id==='biel'?'E aí, salvador da bola! Valeu aquele dia!':'O Biel não para de falar que você pegou a bola dele no telhado.';
  if(recalls(id,'omitiu_idoso')&&id!=='francisco')return 'Ontem vi aquele senhor esperando pra atravessar e você passou direto... Corre muito, né?';
  if(id==='jorge'&&LIFE.padaria.buys>=3)return mpick(['Lucas! O de sempre?','Bom dia, freguês! Hoje tem sonho.']);
  if(id==='francisco'&&m.met===0)return '...';
  return _greeting(id);};
const _freeTalk=freeTalk;
freeTalk=function(id){const p=resEnt[id];if(!p)return;const N=needsOf(id);N.social=Math.max(0,N.social-30);
  if(id==='marcos'&&p.spot==='obra'&&obraWorkHours()&&LIFE.obra.met>0&&Math.random()<0.5){met(id);openDialog(p,[[id,'Agora não dá, Lucas. O mestre de obras tá de olho. Passa na hora do almoço!','tired']],null,{[id]:p});return;}
  if(id==='biel'&&p.spot==='escola')return;
  if(id==='francisco')return franciscoTalk(p);
  if(id==='marcos'&&LIFE.obra.met===0){LIFE.obra.met=1;met(id);memOf(id).rel+=0.5;openDialog(p,[[id,'Opa! Você é filho da Dona Marta, né? Ela fala de você.','happy'],[id,obraFala(),'proud'],['lucas','Oito andares aqui na Vila? Quem diria.','amused'],[id,'Pois é. Vou ver isso subir. Passa aqui de vez em quando pra ver como tá.','happy']],null,{[id]:p});return;}
  if(id==='marcos'&&p.spot==='marmita'&&LIFE.obra.beat<1&&LIFE.obra.shown>=2)return marcosLunch(p);
  return _freeTalk(id);};
function marcosLunch(p){LIFE.obra.beat=1;met('marcos');openDialog(p,[['marcos','Hora sagrada, rapaz. Arroz, feijão e ovo. Tá servido? Divido a marmita.','happy']],[
  {label:'Sentar e comer junto',fn:()=>{player.hp=Math.min(100,player.hp+10);memOf('marcos').rel+=1.5;remember('marcos','almocou_junto',4);applyFx({emp:3});
    openDialog(p,[['marcos','Sabe por que eu gosto de obra? Porque no fim tem uma coisa de pé que antes não existia.','calm'],['narrador','Vocês comem em silêncio por um tempo. O guindaste gira devagar lá em cima.',''],
      ['lucas','Meu pai dizia uma coisa parecida. Que as coisas boas são as que ficam.','sad'],['marcos','Ele tinha razão. ...Bom, o intervalo acabou. Valeu pela companhia, Lucas.','happy']],null,{marcos:p});}},
  {label:'"Valeu, mas tô de saída."',fn:()=>{openDialog(p,[['marcos','Tranquilo. Fica pra próxima.','calm']],null,{marcos:p});}}],{marcos:p});}
function franciscoTalk(p){const F=LIFE.francisco,m=memOf('francisco');met('francisco');F.talks++;const fishing=p.spot==='pier';
  const pages=F.talks===1?[['narrador','Ele não tira os olhos da linha.',''],['francisco','...','calm'],['francisco','Peixe não gosta de barulho, rapaz.','calm']]
   :F.talks===2?[['francisco','Você de novo.','calm'],['narrador','Um longo silêncio. A linha balança.',''],['francisco','Senta aí, se for ficar. Mas fica quieto.','calm']]
   :F.talks===3?[['francisco','Quarenta anos nesse mar. Já tirei garoupa de vinte quilos daqui de onde você tá.','calm'],['lucas','E hoje?','amused'],['francisco','Hoje tiro sossego. Já é muita coisa.','calm']]
   :F.talks===4?[['francisco','Minha Graça trazia café aqui todo fim de tarde.','sad'],['narrador','Ele demora para continuar.',''],['francisco','Faz três anos. O café eu aprendi a fazer. O resto, ainda não.','sad']]
   :[['francisco',mpick(['Maré tá virando.','Hoje o robalo tá esperto.','Esse barulho da cidade… o mar não liga.','...']),'calm']];
  m.rel+=F.talks<=4?0.6:0.1;
  if(F.talks===5&&!F.promised){F.promised=true;remember('francisco','prometeu_pescaria',5);pages.push(['francisco','Você é teimoso. Gosto disso. Um dia te levo pra pescar de verdade, de barco. Quando você tiver paciência.','calm']);}
  if(!fishing&&F.talks>1)pages.unshift(['francisco','Aqui no quiosque eu falo mais. Lá no trapiche, o mar fala por mim.','calm']);
  openDialog(p,pages,null,{francisco:p});}

// =====================================================================================
//  CARAMELO, O CACHORRO DA VILA
// =====================================================================================
const dog={g:null,legs:[],tail:null,head:null,pos:new THREE.Vector3(),tgt:null,state:'wander',t:0,follow:0,barkT:0};
function buildCaramelo(){const g=new THREE.Group(),fur=M(0xc8893a),dark=M(0x6b4423);dog.g=g;
  addMesh(G(0.34,0.3,0.72),fur,0,0.42,0,true,false,g);const head=new THREE.Group();head.position.set(0,0.62,-0.42);g.add(head);dog.head=head;addMesh(G(0.3,0.28,0.3),fur,0,0,0,true,false,head);
  addMesh(G(0.16,0.13,0.18),M(0xe8c08a),0,-0.05,-0.2,false,false,head);addMesh(G(0.06,0.05,0.04),M(0x111111),0,-0.01,-0.3,false,false,head);for(const s of[-1,1]){addMesh(G(0.08,0.14,0.05),dark,s*0.11,0.17,0.02,false,false,head);addMesh(G(0.04,0.04,0.02),M(0x111111),s*0.08,0.04,-0.155,false,false,head);}
  for(const [x,z] of[[-0.11,-0.25],[0.11,-0.25],[-0.11,0.25],[0.11,0.25]]){const l=new THREE.Group();l.position.set(x,0.3,z);g.add(l);addMesh(G(0.09,0.3,0.09),fur,0,-0.15,0,false,false,l);dog.legs.push(l);}
  const tail=new THREE.Group();tail.position.set(0,0.52,0.36);g.add(tail);addMesh(G(0.06,0.06,0.3),fur,0,0.06,0.13,false,false,tail);tail.rotation.x=-0.6;dog.tail=tail;
  dog.pos.set(-30,0,OV+14.6);g.position.copy(dog.pos);mapGroups.vila.add(g);}
const DOG_SPOTS=[{x:-30,z:OV+14.6},{x:-26,z:OV+27.2},{x:-56,z:OV+31.6},{x:-8,z:OV+14},{x:60,z:OV+27.4},{x:-50,z:OV+14}];
function updateCaramelo(dt){if(!dog.g||curMap!=='vila')return;dog.t-=dt;dog.barkT-=dt;const f=focusPos(),pd=Math.hypot(f.x-dog.pos.x,f.z-dog.pos.z);let sp=0,tx=null,tz=null;
  const night=tod<5.5||tod>22;
  if(dog.follow>gameHours()&&!player.car&&pd<40){if(pd>2.2){tx=f.x;tz=f.z;sp=pd>6?4.2:2;}dog.state='follow';}
  else if(night){tx=-30;tz=OV+14.6;sp=1;dog.state='sleep';}
  else{if(padariaOpen()&&tod<9&&dog.state!=='beg'&&dog.t<=0&&Math.random()<0.5){dog.state='beg';dog.tgt=DOG_SPOTS[1];dog.t=30;}
    if(!dog.tgt||dog.t<=0){dog.tgt=mpick(DOG_SPOTS);dog.t=20+Math.random()*25;dog.state='wander';}
    if(pd<5&&!player.car&&Math.hypot(player.vel.x,player.vel.z)<1&&dog.state==='wander'){tx=f.x;tz=f.z;sp=pd>1.6?1.5:0;}
    else{tx=dog.tgt.x;tz=dog.tgt.z;const d=Math.hypot(tx-dog.pos.x,tz-dog.pos.z);sp=d>0.5?1.3:0;}}
  if(tx!=null&&sp>0){const dx=tx-dog.pos.x,dz=tz-dog.pos.z,d=Math.hypot(dx,dz);if(d>0.05){dog.pos.x+=dx/d*Math.min(d,sp*dt);dog.pos.z+=dz/d*Math.min(d,sp*dt);dog.g.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-dog.g.rotation.y)*Math.min(1,dt*6);}}
  for(const b of colliders){if(dog.pos.x<b.minX-1||dog.pos.x>b.maxX+1||dog.pos.z<b.minZ-1||dog.pos.z>b.maxZ+1)continue;const h=circleAABB(dog.pos.x,dog.pos.z,0.3,b);if(h){dog.pos.x+=h.nx*h.pen;dog.pos.z+=h.nz*h.pen;}}
  dog.pos.y=groundY(dog.pos.x,dog.pos.z);dog.g.position.copy(dog.pos);const ph=T*(sp>2?14:8);dog.legs.forEach((l,i)=>{l.rotation.x=sp>0?Math.sin(ph+(i%2?Math.PI:0)*(i<2?1:-1))*0.6:0;});
  const happy=pd<4||dog.state==='follow'||dog.state==='beg';dog.tail.rotation.y=Math.sin(T*(happy?16:4))*(happy?0.7:0.25);dog.g.position.y-=dog.state==='sleep'&&sp===0?0.18:0;
  dog.head.rotation.x=dog.state==='beg'&&sp===0?-0.3:0;
  if(Wc.rain<0.3&&pd<12&&dog.barkT<=0&&(Math.hypot(player.vel.x,player.vel.z)>5||player.car)){dog.barkT=6+Math.random()*6;beep(380,0.06,'square',0.05);setTimeout(()=>beep(340,0.06,'square',0.05),120);}}
function dogInteraction(f){if(!dog.g||curMap!=='vila'||Math.hypot(f.x-dog.pos.x,f.z-dog.pos.z)>1.8)return null;const C=LIFE.caramelo;
  if(LIFE.padaria.lastDay===LIFE.day&&C.fed!==LIFE.day)return{label:'E — Dar um pedaço de pão pro Caramelo',fn:()=>{C.fed=LIFE.day;dog.follow=gameHours()+2;showMsg('🐕 O Caramelo resolveu te acompanhar por um tempo');beep(500,0.06,'triangle',0.06);
    for(const id in resEnt){const q=resEnt[id];if(resMap(id)==='vila'&&!q.inside&&Math.hypot(q.pos.x-f.x,q.pos.z-f.z)<20)remember(id,'cuidou_caramelo',2);}}};
  return{label:'E — Fazer carinho no Caramelo',fn:()=>{C.petDay=LIFE.day;dog.state='wander';dog.t=8;dog.tgt={x:dog.pos.x,z:dog.pos.z};showMsg('🐕 O Caramelo abana o rabo');beep(620,0.05,'triangle',0.05);}};}

// =====================================================================================
//  EVENTOS ESPONTÂNEOS (sem pontos na tela; quem não for ajudado é ajudado por outro morador)
// =====================================================================================
let VEV=null,vevT=45;
const EV_OLD={skin:0xd9a77c,shirt:0x9a8a6a,pants:0x5a5a5a,shoes:0x2a2a2a,hair:0xffffff,hairStyle:'careca',hat:'chapeu',hatColor:0x8a7a5a,beard:'cav',shirtPat:'xadrez'};
function vilaResidentsNear(x,z,r){const out=[];for(const id in resEnt){const q=resEnt[id];if(resMap(id)!=='vila'||q.inside||!peds.includes(q))continue;if(Math.hypot(q.pos.x-x,q.pos.z-z)<r)out.push(id);}return out;}
function witness(kind,helped,x,z){for(const id of vilaResidentsNear(x,z,32)){if(helped){remember(id,'ajudou_'+kind,3,'viu');memOf(id).rel+=0.3;}else remember(id,'omitiu_'+kind,1,'viu');}
  if(helped)applyFx({emp:2});LIFE.evDone[kind]=(LIFE.evDone[kind]||0)+1;}
function helperFor(x,z,prefer){const cands=(prefer||[]).concat(Object.keys(resEnt)).filter((id,i,a)=>a.indexOf(id)===i&&resMap(id)==='vila'&&resEnt[id]&&!resEnt[id].inside&&!resEnt[id].eventBusy&&peds.includes(resEnt[id])&&id!=='biel'&&id!=='francisco');
  cands.sort((a,b)=>Math.hypot(resEnt[a].pos.x-x,resEnt[a].pos.z-z)-Math.hypot(resEnt[b].pos.x-x,resEnt[b].pos.z-z));return cands[0]||null;}
function sendHelper(id,x,z,face){const p=resEnt[id];p.eventBusy=true;p.wp=[];p.home={x,z,face:face||0};}
function releaseHelper(id){const p=resEnt[id];if(!p)return;p.eventBusy=false;p.spot=null;}
function evSpot(minD,maxD){const f=focusPos();for(let k=0;k<20;k++){const x=rr(-100,100),north=Math.random()<0.5,z=OV+(north?13.4:26.8);const d=Math.hypot(x-f.x,z-f.z);
    if(d>minD&&d<maxD&&!(x>-35&&x<-17&&!north)&&!(x>48&&x<72&&!north)&&Math.abs(x)>7)return{x,z,north};}return null;}
const EVENTS={
  carro:{start(){const s=evSpot(18,45);if(!s)return false;const cz=s.north?OV+15.6:OV+24.4;const v=spawnVehicle({x:s.x,z:cz,heading:s.north?Math.PI/2:-Math.PI/2,type:mpick(['popular','fusca','compact']),mode:'parked',fixed:true});
      const d=spawnPed(s.x+1.2,s.z,{home:{x:s.x+1.2,z:s.z,face:s.north?Math.PI:0}});d.state='static';d.emo='tired';say(d,'Ah, não… de novo não!',3);return{v,d,x:s.x,z:s.z,north:s.north,t:0,helper:null};},
    update(e,dt){e.smk=(e.smk||0)-dt;if(e.smk<=0&&!e.fixed){e.smk=0.35;e.v.parts.hood.getWorldPosition(V1);smokePuff(V1.x,V1.y+0.3,V1.z,0.35);}
      if(e.fixed){e.ft-=dt;if(e.ft<=0)return true;return false;}
      if(e.t>70&&!e.helper){const h=helperFor(e.x,e.z,['mateus','marcos','tiao']);if(h){e.helper=h;e.hT0=e.t;sendHelper(h,e.x-1.2,e.z,e.d.home.face);say(resEnt[h],'Deixa que eu dou uma olhada!',3);}}
      if(e.helper&&e.t>e.hT0+40&&!e.fixed){fixCar(e,false);return false;}   // não conseguiu chegar: resolve do mesmo jeito
      if(e.helper&&Math.hypot(resEnt[e.helper].pos.x-(e.x-1.2),resEnt[e.helper].pos.z-e.z)<0.8){e.ht=(e.ht||0)+dt;if(e.ht>6){say(resEnt[e.helper],'Era só o cabo da bateria. Pronto!',3);say(e.d,'Deus te pague!',3);fixCar(e,false);}}
      return false;},
    interact(e){return{label:'E — Ajudar com o carro enguiçado',fn:()=>{openDialog(e.d,[['npc','Moço, desculpa. Esse carro me deixa na mão toda semana. Será que é a bateria?','sad']],[
      {label:'Dar uma olhada no motor',fn:()=>{showMsg('🔧 Você aperta o cabo da bateria...');setTimeout(()=>{say(e.d,'Pegou! Muito obrigado, moço!',3);fixCar(e,true);},1800);}},
      {label:'Empurrar até pegar no tranco',fn:()=>{showMsg('💪 Um, dois, três... empurra!');setTimeout(()=>{say(e.d,'Pegou no tranco! Valeu demais!',3);fixCar(e,true);},2200);}},
      {label:'"Não entendo nada de carro, foi mal."',fn:()=>{e.t=Math.max(e.t,60);}}],{npc:e.d});}};},
    end(e){if(e.helper)releaseHelper(e.helper);if(vehicles.includes(e.v))assignDriverFromPed(e.v,e.d);removePed(e.d);if(vehicles.includes(e.v)){e.v.fixed=false;e.v.driver=true;e.v.mode='route';e.v.route=MAPS.vila.route;e.v.ri=e.north?3:0;e.v.routeSpeed=8;e.v.vev=true;setTimeout(()=>{if(vehicles.includes(e.v)&&focusDist(e.v.pos.x,e.v.pos.z)>50)removeVehicle(e.v);},45000);}}},
  info:{start(){const s=evSpot(10,28);if(!s)return false;const p=spawnPed(s.x,s.z,{look:Object.assign(randomLook(),{hat:'bone'})});p.state='static';p.home={x:s.x,z:s.z,face:0};p.bag.visible=true;
      const dest=mpick([{n:'a padaria',x:-26,z:OV+27.4},{n:'a igreja',x:-95,z:OV+11.2},{n:'o ponto de ônibus',x:-56,z:OV+13.4},{n:'a oficina do Seu Antônio',x:23,z:OV+6}]);return{p,dest,x:s.x,z:s.z,t:0};},
    update(e,dt){const f=focusPos(),d=Math.hypot(f.x-e.p.pos.x,f.z-e.p.pos.z);
      if(e.going){if(Math.hypot(e.p.pos.x-e.dest.x,e.p.pos.z-e.dest.z)<1.5||e.t>e.going+60)return true;return false;}
      if(!e.asked&&d<16&&!player.car){e.p.home={x:f.x+(e.p.pos.x-f.x)/d*1.6,z:f.z+(e.p.pos.z-f.z)/d*1.6,face:0};if(d<2.6){e.asked=true;e.askT=e.t;say(e.p,'Moço, com licença... sabe onde fica '+e.dest.n+'?',4);}}
      if(e.asked&&!e.done&&(d>18||e.t-e.askT>40)){e.done=true;const h=helperFor(e.p.pos.x,e.p.pos.z,['cida','zeca','rosa']);if(h){say(e.p,'Vou perguntar pra outra pessoa...',3);e.p.home={x:resEnt[h].pos.x+1,z:resEnt[h].pos.z,face:0};
          setTimeout(()=>{if(peds.includes(e.p)){say(resEnt[h],'É só seguir reto, filho. Não tem erro.',3);goDest(e);}},9000);}else goDest(e);witness('info',false,e.x,e.z);}
      return false;},
    interact(e){if(!e.asked||e.done)return null;return{label:'E — Responder ao moço',fn:()=>{e.done=true;openDialog(e.p,[['npc','Sou de fora, vim visitar minha tia. Ela disse que é perto de '+e.dest.n+'.','calm']],[
      {label:'Explicar o caminho direitinho',fn:()=>{say(e.p,'Ah, agora entendi! Obrigado!',3);witness('info',true,e.x,e.z);goDest(e);}},
      {label:'"Sou meio de fora também, foi mal."',fn:()=>{say(e.p,'Tudo bem, eu pergunto ali.',3);goDest(e);}}],{npc:e.p});}};},
    end(e){removePed(e.p);}},
  bola:{start(){const b=resEnt.biel;if(!b||b.inside||b.spot!=='campo'||curMap!=='vila')return false;const f=focusPos();if(Math.hypot(f.x-b.pos.x,f.z-b.pos.z)>70)return false;
      const ball=addMesh(G(0.28,0.28,0.28),M(0xffffff),31.5,5.15,OV-6,false,false,mapGroups.vila);addMesh(G(0.1,0.29,0.29),M(0x111111),0,0,0,false,false,ball);
      sendHelper('biel',33.6,OV-6.6,Math.PI/2);setTimeout(()=>{if(VEV&&VEV.kind==='bola')say(b,'Moço! Minha bola caiu no telhado da oficina!',4);},4000);return{ball,x:33.6,z:OV-6.6,t:0};},
    update(e,dt){if(e.back){e.bt-=dt;if(e.bt<=0)return true;return false;}
      if(e.t>90&&!e.helper){const h=helperFor(33.6,OV-6.6,['marcos','tiao','zeca']);if(h){e.helper=h;sendHelper(h,33.4,OV-5,Math.PI/2);e.ladder=addMesh(G(0.12,5.4,0.5),M(0x9a7048,'trunk'),32.3,2.7,OV-5.2,false,false,mapGroups.vila);e.ladder.rotation.z=0.1;}}
      if(e.helper&&Math.hypot(resEnt[e.helper].pos.x-33.4,resEnt[e.helper].pos.z-(OV-5))<0.8){e.ht=(e.ht||0)+dt;if(e.ht>5){say(resEnt[e.helper],'Pronto, moleque! Da próxima chuta pro outro lado!',3);say(resEnt.biel,'Valeu!',2);
        if(Math.hypot(focusPos().x-33.6,focusPos().z-(OV-6.6))<25)remember('biel','lucas_nao_ajudou',2);e.back=true;e.bt=4;}}
      return false;},
    interact(e){if(e.back)return null;return{label:'E — Subir pelo muro e pegar a bola',fn:()=>{uiMode='fade';$('fade').style.opacity=1;setTimeout(()=>{e.ball.visible=false;$('fade').style.opacity=0;uiMode=null;requestLock();
      say(resEnt.biel,'Aêêê! Valeu, tio Lucas!',3);remember('biel','ajudou_bola',4);memOf('biel').rel+=1;witness('bola',true,33.6,OV-6.6);e.back=true;e.bt=4;},900);}};},
    end(e){releaseHelper('biel');if(e.helper)releaseHelper(e.helper);mapGroups.vila.remove(e.ball);if(e.ladder)mapGroups.vila.remove(e.ladder);}},
  idoso:{start(){const s=evSpot(12,35);if(!s)return false;const p=spawnPed(s.x,s.z,{look:EV_OLD});p.state='static';p.home={x:s.x,z:s.z,face:s.north?Math.PI:0};p.speed=0.6;
      return{p,x:s.x,z:s.z,toZ:s.north?OV+26.8:OV+13.4,t:0};},
    update(e,dt){const f=focusPos(),d=Math.hypot(f.x-e.p.pos.x,f.z-e.p.pos.z);
      if(e.crossing&&e.escortP&&d>25){e.escortP=false;e.crossing=false;e.p.home={x:e.x,z:e.z,face:e.p.home.face};say(e.p,'Ué... foi embora?',3);}
      if(e.crossing){if(e.escortP){e.p.home={x:f.x+0.9,z:clamp(f.z,Math.min(e.z,e.toZ),Math.max(e.z,e.toZ)),face:e.p.home.face};if(Math.abs(e.p.pos.z-e.toZ)<1.2){e.escortP=false;say(e.p,'Deus te abençoe, meu filho. Hoje em dia ninguém para.',4);witness('idoso',true,e.x,e.z);e.done=true;e.dt=5;}}
        if(e.done){e.dt-=dt;if(e.dt<=0)return true;}return false;}
      if(!e.saidHi&&d<9){e.saidHi=true;e.near=true;say(e.p,'Ai, esses carros não param...',3);}
      if(e.t>40&&!e.helper){const h=helperFor(e.x,e.z,['rosa','cida','jorge','lucia']);if(h){e.helper=h;e.hT0=e.t;sendHelper(h,e.x+0.9,e.z,e.p.home.face);}}
      if(e.helper&&e.t>e.hT0+40&&!e.crossing){e.crossing=true;e.done=true;e.dt=6;e.p.home={x:e.x,z:e.toZ,face:e.p.home.face};}
      if(e.helper&&Math.hypot(resEnt[e.helper].pos.x-(e.x+0.9),resEnt[e.helper].pos.z-e.z)<0.8){e.crossing=true;e.done=true;e.dt=9;sendHelper(e.helper,e.x+0.9,e.toZ,e.p.home.face);e.p.home={x:e.x,z:e.toZ,face:e.p.home.face};
        say(resEnt[e.helper],'Vem, seu Benedito. Segura no meu braço.',3);if(e.near)witness('idoso',false,e.x,e.z);}
      return false;},
    interact(e){if(e.crossing)return null;return{label:'E — Ajudar o senhor a atravessar',fn:()=>{e.crossing=true;e.escortP=true;say(e.p,'Ah, obrigado, meu filho. Vamos devagarinho.',3);showMsg('Atravesse a rua com o senhor');}};},
    end(e){removePed(e.p);if(e.helper)releaseHelper(e.helper);}},
};
function fixCar(e,byLucas){e.fixed=true;e.ft=3;if(byLucas)witness('carro',true,e.x,e.z);}
function goDest(e){e.going=e.t;e.p.home={x:e.dest.x,z:e.dest.z,face:0};}
function updateEvents(dt){if(VEV){VEV.e.t+=dt;const gone=curMap!=='vila';if(gone||EVENTS[VEV.kind].update(VEV.e,dt)){EVENTS[VEV.kind].end(VEV.e);VEV=null;vevT=110+Math.random()*120;}return;}
  if(curMap!=='vila'||mission||uiMode||indoor||!started)return;vevT-=dt;if(vevT>0)return;vevT=20;
  const kinds=Object.keys(EVENTS).filter(k=>!(k==='bola'&&!(resEnt.biel&&resEnt.biel.spot==='campo'))),kind=mpick(kinds);const e=EVENTS[kind].start();if(e){VEV={kind,e};}}
function eventInteraction(f){if(!VEV||curMap!=='vila')return null;const e=VEV.e,k=VEV.kind;const anchor=k==='carro'?e.d:k==='info'?e.p:k==='idoso'?e.p:null;
  const near=anchor?Math.hypot(anchor.pos.x-f.x,anchor.pos.z-f.z)<2.6:k==='bola'?Math.hypot(33.6-f.x,OV-6.6-f.z)<3:false;return near?EVENTS[k].interact(e):null;}

// =====================================================================================
//  CHUVA: guarda-chuvas e procura por abrigo
// =====================================================================================
const UMB_MATS=[0x1a1a1a,0xd62828,0x2e86de,0x8e44ad,0x27ae60,0xf2c230].map(c=>M(c));
const UMB_GEO=new THREE.ConeGeometry(0.8,0.26,10);
function setUmbrella(p,on){if(!on&&!p.umbrella)return;if(on&&!p.umbrella){const u=new THREE.Group();addMesh(G(0.03,1.25,0.03),MAT.post,0,-0.62,0,false,false,u);
    addMesh(UMB_GEO,mpick(UMB_MATS),0,0.1,0,true,false,u);addMesh(G(0.04,0.14,0.04),MAT.post,0,0.28,0,false,false,u);u.position.set(0.26,2.32,0);p.group.add(u);p.umbrella=u;}
  if(p.umbrella)p.umbrella.visible=on;p.umb=on;}
let rainT=0;
function updateRainLife(dt){rainT-=dt;if(rainT>0)return;rainT=0.5;const raining=Wc.rain>0.35,cx=camera.position.x,cz=camera.position.z;
  for(const p of peds){if(p.role!=='civ'||p.worker||p.down>0||p.inside)continue;if(Math.abs(p.pos.x-cx)>80||Math.abs(p.pos.z-cz)>80)continue;
    if(raining){if(!p.rainPlan&&(p.state==='walk'||p.state==='waitCross')){p.rainPlan=Math.random()<0.6?'umb':'shelter';
        if(p.rainPlan==='shelter'){let best=null,bd=50;for(const s of SHELTERS){if(regionOf(s.x,s.z)!==regionOf(p.pos.x,p.pos.z)||s.n>=4)continue;const d=Math.hypot(s.x-p.pos.x,s.z-p.pos.z);if(d<bd){bd=d;best=s;}}
          if(best){best.n++;p.shelter=best;const k=best.n;p.state='static';p.home={x:best.x+((k%2)?0.6:-0.6)*Math.ceil(k/2)*0.7,z:best.z+(k>2?0.5:0),face:Math.random()*6};}else p.rainPlan='umb';}}
      if(p.rainPlan==='umb')setUmbrella(p,true);}
    else if(p.rainPlan){if(p.shelter){p.shelter.n=Math.max(0,p.shelter.n-1);p.shelter=null;p.home=null;p.state='walk';leaveTask(p);}setUmbrella(p,false);p.rainPlan=null;}}}

// =====================================================================================
//  INTERAÇÕES E INSTALAÇÃO
// =====================================================================================
lifeInteraction=function(){if(player.car||indoor)return null;const f=focusPos();
  const ev=eventInteraction(f);if(ev)return ev;
  if(curMap==='vila'){const L=resEnt.lucia;if(L&&luciaEventOn()&&Math.hypot(L.pos.x-f.x,L.pos.z-f.z)<3)return{label:'E — Ajudar a senhora com as frutas',fn:startLuciaHelp};
    const j=resEnt.jorge;if(padariaOpen()&&j&&j.spot==='padaria'&&!j.inside&&Math.abs(f.x-PADARIA.cx)<4.5&&f.z>OV+26.4&&f.z<OV+28.4)return{label:'E — Comprar pão e café ($4)',fn:buyBread};
    if(!padariaOpen()&&Math.abs(f.x-PADARIA.cx)<4.5&&f.z>OV+26.4&&f.z<OV+28.4)return{label:'🔒 Padaria fechada — abre às 5h',fn:null};
    const d=dogInteraction(f);if(d)return d;}
  for(const id in resEnt){const q=resEnt[id];if(q.inside||resMap(id)!==curMap||!peds.includes(q))continue;if(Math.hypot(q.pos.x-f.x,q.pos.z-f.z)<2.4)return{label:'E — Conversar com '+RES[id].name,fn:()=>freeTalk(id)};}
  return null;};
const _installLife=installLife;
installLife=function(){buildPadaria();buildPier();buildCaramelo();_installLife();
  if(resEnt.biel)resEnt.biel.group.scale.setScalar(0.72);if(resEnt.francisco)giveRod(resEnt.francisco);
  for(const id in resEnt){const t=RES[id].spots[resEnt[id].spot];if(t&&t.in)resEnt[id].inside=true;}
  showObraStage(LIFE.obra.shown||0);};
// salvar/carregar: LIFE já vai inteiro no save; garante campos novos em saves antigos e redesenha a obra
const _applySave=applySave;
applySave=function(d){const hadObra=!!(d&&d.life&&d.life.obra);_applySave(d);LIFE=Object.assign(JSON.parse(JSON.stringify(LIFE0)),LIFE);for(const k of['obra','padaria','francisco','caramelo'])LIFE[k]=Object.assign(JSON.parse(JSON.stringify(LIFE0[k])),LIFE[k]||{});
  if(!hadObra){LIFE.obra.start=LIFE.day;LIFE.obra.shown=0;}
  if(obraG.stages.length||obraG.cur>=0)showObraStage(LIFE.obra.shown||0);};
