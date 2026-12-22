'use strict';
// Vida de bairro, apenas cenário: figuras infantis não entram no cadastro de
// pedestres, combate, colisão, trânsito, interação, economia ou save.
const VilaBrincadeiras=(()=>{
  const state={group:null,actors:[],site:null,clock:0,rope:null,hop:null,roof:null,marbles:null,
    ball:{alert:0,source:null,flee:null},play:{alert:0,source:null,flee:null}};
  const margin=.33;
  const safe=(x,z)=>{
    // Só a faixa plana do campo/borda norte, nunca a rua nem a arquibancada.
    if(x<49||x>109||z<VZ-33.4||z>VZ+2.5||regionOf(x,z)!=='vila'||Math.abs(groundY(x,z))>.12||trafficRoad(x,z))return false;
    return !colliders.some(c=>x>c.minX-margin&&x<c.maxX+margin&&z>c.minZ-margin&&z<c.maxZ+margin);
  };
  function clearPath(a,b){
    const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.45));
    for(let i=0;i<=steps;i++){const x=lerp(a.x,b.x,i/steps),z=lerp(a.z,b.z,i/steps);if(!safe(x,z))return false;}
    return true;
  }
  const sites=[61,66,88,95].map(x=>({x,z:VZ-28.4}));
  const refugePoints=[51.5,55,63,72,86,97,104,106.5].map(x=>({x,z:VZ-31.8}));
  const local=(x,z)=>({x,z});
  // Só uma laje residencial verdadeira, com cornija horizontal cadastrada.
  // A caixa da escada é uma saída visual coerente, não novo interior jogável.
  // A criança permanece fora dela e espera atrás do volume quando há perigo.
  function roofPlan(){
    const g=mapGroups.vila;
    const slabs=g.children.filter(m=>m.isInstancedMesh&&m.material===MAT.cornice);
    state.roofDebug={slabs:slabs.length,candidates:0,missingSlab:0,annex:0,blockedHut:0,unsafePath:0,rayFail:0};
    if(!slabs.length)return null;
    g.updateMatrixWorld(true);
    const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),instance=new THREE.Matrix4(),world=new THREE.Matrix4();
    function slabInstance(l,y){
      // r128 usa o boundingSphere da geometria para raycast por instância.
      // O batch otimizado tem bounds globais para culling. Reconstruir só
      // a esfera LOCAL numa cópia preserva o batch/render e testa os vértices
      // e a matriz reais da instância escolhida, não um piso inventado.
      for(const m of slabs)for(let i=0;i<m.count;i++){
        m.getMatrixAt(i,instance);world.multiplyMatrices(m.matrixWorld,instance);
        const a=world.elements;
        if(Math.abs(a[12]-l.x)>.02||Math.abs(a[14]-l.z)>.02||Math.abs(a[13]+Math.abs(a[5])*.5-y)>.02)continue;
        const geo=m.geometry.clone();geo.computeBoundingBox();geo.computeBoundingSphere();
        const proxy=new THREE.Mesh(geo,m.material);proxy.matrixAutoUpdate=false;proxy.matrixWorld.copy(world);return proxy;
      }
      return null;
    }
    const overlaps=(x,z,o,pad)=>x>o.x-o.w/2-pad&&x<o.x+o.w/2+pad&&z>o.z-o.d/2-pad&&z<o.z+o.d/2+pad;
    const candidates=casarioVila.filter(l=>!l.annex&&l.w>=6.8&&l.d>=8&&l.y===0&&Math.abs(l.x)>10&&Math.abs(l.x)<105)
      .sort((a,b)=>Math.abs(a.z-(VZ+33))-Math.abs(b.z-(VZ+33))||Math.abs(a.x)-Math.abs(b.x));
    state.roofDebug.candidates=candidates.length;for(const l of candidates){
      const y=l.y+l.h+.2,face=l.face;
      const slab=COVER_ITEMS.find(([x,sy,z,w,h,d,,mat])=>mat===MAT.cornice&&Math.abs(x-l.x)<.02&&Math.abs(z-l.z)<.02&&Math.abs(sy+h/2-y)<.02&&w>=l.w&&d>=l.d);
      // A cornija é a plataforma, não uma frente meramente pintada.
      if(!slab){state.roofDebug.missingSlab++;continue;}if(casarioVila.some(a=>a.annex&&Math.abs(a.y-(l.y+l.h+.1))<.02&&Math.abs(a.x-l.x)<l.w/2&&Math.abs(a.z-l.z)<l.d/2)){state.roofDebug.annex++;continue;}
      const blockers=COVER_ITEMS.filter(([x,yy,z,w,h,d])=>Math.abs(x-l.x)<l.w/2+w/2+.4&&Math.abs(z-l.z)<l.d/2+d/2+.4&&yy+h/2>y+.07&&yy-h/2<y+2.25).map(([x,yy,z,w,h,d])=>({x,z,w,d}));
      const hut={x:l.x,z:l.z-face*(l.d/2-3.0),w:2,d:1.6};
      if(blockers.some(b=>Math.abs(b.x-hut.x)<(b.w+hut.w)/2+.25&&Math.abs(b.z-hut.z)<(b.d+hut.d)/2+.25)){state.roofDebug.blockedHut++;continue;}
      for(const side of [1,-1]){
        const play={x:l.x,z:l.z+face*(l.d/2-1.85)};
        const path=[play,{x:l.x+side*1.65,z:l.z+face*.5},{x:l.x+side*1.65,z:hut.z-face*1.4},{x:l.x,z:hut.z-face*1.4}];
        const points=[];
        const safe=(x,z)=>Math.abs(x-l.x)<=l.w/2-1.15&&Math.abs(z-l.z)<=l.d/2-1.15&&!overlaps(x,z,hut,.33)&&!blockers.some(b=>overlaps(x,z,b,.33));
        for(let j=0;j<path.length-1;j++){const a=path[j],b=path[j+1],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.42);for(let i=0;i<=n;i++)points.push({x:lerp(a.x,b.x,i/n),z:lerp(a.z,b.z,i/n)});}
        if(!points.every(p=>safe(p.x,p.z))){state.roofDebug.unsafePath++;continue;}
        // Raycast no mesh instanciado real; cada amostra deve atingir o topo.
        const proxy=slabInstance(l,y);if(!proxy){state.roofDebug.rayFail++;continue;}
        const rayOk=points.every(p=>{ray.set(new THREE.Vector3(p.x,y+3,p.z),down);ray.far=3.2;const hit=ray.intersectObject(proxy,false)[0];return hit&&Math.abs(hit.point.y-y)<.025;});
        proxy.geometry.dispose();if(!rayOk){state.roofDebug.rayFail++;continue;}
        return {lot:l,y,face,hut,path,points,safe,blockers,validated:true};
      }
    }
    return null;
  }
  function roofBuild(child){
    const plan=roofPlan();if(!plan)return;
    const {hut,y,face,path}=plan,g=mapGroups.vila;
    const access=new THREE.Group();access.name='Vila: acesso visual da laje';access.position.set(hut.x,y,hut.z);g.add(access);
    const box=(w,h,d,x,yy,z,color,texture)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color,map:TEX[texture]||null}));m.position.set(x,yy,z);access.add(m);return m;};
    box(2,2.10,1.60,0,1.05,0,0xbca58a,'paint');
    box(2.16,.14,1.74,0,2.17,0,0x857c70,'roof');
    box(.82,1.82,.055,0,.91,face*.827,0x6a4e3d,'trunk');
    // Pequena soleira, dentro da plataforma. Não cria colisão para o jogador.
    box(.96,.07,.22,0,.035,face*.96,0xa99a84,'stone');
    const group=new THREE.Group();group.name='Vila: pipa na laje';group.visible=false;g.add(group);
    const a=child(path[0].x,path[0].z,{skin:0xb98058,shirt:0xf39c12,pants:0x34495e,shoes:0xf0f0f0,hair:0x111111,hairStyle:'curto'});
    a.pos.y=y;group.add(a.group);
    group.add(state.kite,state.kiteLine);
    const segments=path.slice(0,-1).map((p,i)=>Math.hypot(path[i+1].x-p.x,path[i+1].z-p.z));
    state.roof={...plan,group,a,access,segments,total:segments.reduce((a,b)=>a+b,0),progress:0,alert:0};
  }
  function build(){
    if(state.group)return;
    const site=sites.find(s=>{
      const points=[local(s.x,s.z),local(s.x+4,s.z-2),local(s.x+4,s.z+2)];
      return points.every(p=>safe(p.x,p.z))&&clearPath(points[1],points[2])&&refugePoints.some(r=>clearPath(points[0],r));
    });
    if(!site)return; // nenhuma implantação improvisada
    state.site=site;
    const prior=Math.random;let rng=0x4b819ff2;
    Math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
    try{
      const g=new THREE.Group();g.name='Vila: brincadeiras protegidas';g.visible=false;mapGroups.vila.add(g);state.group=g;
      const child=(x,z,L)=>{
        const p=makePerson(Object.assign({},LOOK_DEFAULT,L,{hat:null,beard:null,shirtPat:'liso'}));
        p.group.scale.setScalar(.69);p.group.position.set(x,groundY(x,z),z);p.group.name='Vila: figurante infantil';
        p.group.userData.protectedExtra=true;g.add(p.group);
        // Sem sombras próprias: preserva custo no hardware integrado.
        p.group.traverse(o=>{if(o.isMesh)o.castShadow=false;});
        return {p,pos:p.group.position,group:p.group};
      };
      const ropeKid=child(site.x,site.z,{skin:0x8d5a3b,shirt:0x8e44ad,pants:0x3a5a8c,shoes:0xf0f0f0,hair:0x111111,hairStyle:'afro'});
      const hopKid=child(site.x+4,site.z-1.65,{skin:0xd9a77c,shirt:0x27ae60,pants:0x6b4f3a,shoes:0xf1c40f,hair:0x5a3a22,hairStyle:'curto'});
      state.actors=[ropeKid,hopKid];
      const pos=new Float32Array(13*3),geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
      const rope=new THREE.Line(geom,new THREE.LineBasicMaterial({color:0xead5a2}));rope.position.z=VZ;rope.frustumCulled=false;g.add(rope);state.rope=rope;state.left=new THREE.Vector3();state.right=new THREE.Vector3();
      // Chalk grid: one geometry, no hitbox. Numbers stylized as short strokes.
      const lines=[],rowD=.68;
      const seg=(x1,z1,x2,z2)=>{const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz)||1,px=-dz/l*.022,pz=dx/l*.022;for(const [x,z] of [[x1+px,z1+pz],[x1-px,z1-pz],[x2-px,z2-pz],[x1+px,z1+pz],[x2-px,z2-pz],[x2+px,z2+pz]])lines.push(site.x+4+x,.055,site.z-VZ+z);};
      for(let i=0;i<5;i++){
        const z=-1.9+i*rowD,a=i===1||i===3?.64:.32;
        seg(-a,z,a,z);seg(a,z,a,z+rowD);seg(a,z+rowD,-a,z+rowD);seg(-a,z+rowD,-a,z);
        if(a>.4)seg(0,z,0,z+rowD);
      }
      const chalk=new THREE.BufferGeometry();chalk.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));
      const hop=new THREE.Mesh(chalk,new THREE.MeshBasicMaterial({color:0xf4e4b8,side:THREE.DoubleSide}));hop.position.z=VZ;g.add(hop);state.hop=hop;
      // Alternância sem novos personagens. Pião de madeira (corpo, haste e
      // ponta), pipa de papel e linha em espaço livre da borda do campo.
      const top=new THREE.Group();top.name='Vila: pião';top.visible=false;
      const wooden=new THREE.Mesh(new THREE.ConeGeometry(.135,.19,10).rotateX(Math.PI),new THREE.MeshLambertMaterial({color:0xc17d48}));
      wooden.position.y=.12;top.add(wooden);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.125,.135,.065,10),new THREE.MeshLambertMaterial({color:0x9f443b}));cap.position.y=.22;top.add(cap);
      const peg=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.09,6),new THREE.MeshLambertMaterial({color:0x714d36}));peg.position.y=.27;top.add(peg);g.add(top);state.top=top;
      const kite=new THREE.Group();kite.name='Vila: pipa no campo';kite.visible=false;
      const vertices=[0,.47,0,-.34,0,0,0,0,0, 0,.47,0,0,0,0,.34,0,0, -.34,0,0,0,-.6,0,0,0,0, 0,0,0,0,-.6,0,.34,0,0];
      const kc=new THREE.BufferGeometry();kc.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      const colors=[],palette=[new THREE.Color(0xf2c230),new THREE.Color(0xc23f46),new THREE.Color(0xc23f46),new THREE.Color(0x3c79af)];
      for(const c of palette)for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b);
      kc.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      const paper=new THREE.Mesh(kc,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));kite.add(paper);
      const tailGeo=new THREE.BufferGeometry();tailGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,-.6,0,.03,-.88,0,-.06,-1.16,0,.04,-1.48,0,-.02,-1.68,0],3));
      kite.add(new THREE.Line(tailGeo,new THREE.LineBasicMaterial({color:0xe8dfb2})));g.add(kite);state.kite=kite;
      const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*3),3).setUsage(THREE.DynamicDrawUsage));
      const line=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0xddd3b0}));line.position.z=VZ;line.frustumCulled=false;line.visible=false;g.add(line);state.kiteLine=line;
      const marbles=new THREE.InstancedMesh(new THREE.SphereGeometry(.073,7,5),new THREE.MeshLambertMaterial({color:0xffffff}),4);
      const c=new THREE.Color();[0x479eaa,0x5e80d0,0xd6a02e,0x9f416e].forEach((hex,i)=>marbles.setColorAt(i,c.setHex(hex)));
      marbles.frustumCulled=false;marbles.visible=false;g.add(marbles);state.marbles=marbles;state.bilaMatrix=new THREE.Matrix4();
      roofBuild(child);


    }finally{Math.random=prior;}
  }
  function alert(x,z,r){
    if(regionOf(x,z)!=='vila'||r<18)return; // buzinas comuns não encerram brincadeiras
    const t=T+9,point={x,z};
    if(Math.hypot(x-79,z-(VZ-15))<r+26){state.ball.alert=t;state.ball.source=point;}
    if(state.site&&Math.hypot(x-state.site.x,z-state.site.z)<r+5){state.play.alert=t;state.play.source=point;}
    if(state.roof&&Math.hypot(x-state.roof.lot.x,z-state.roof.lot.z)<r+5)state.roof.alert=t;
  }
  function go(a,b,dt,run){
    const dx=b.x-a.pos.x,dz=b.z-a.pos.z,d=Math.hypot(dx,dz),move=Math.min(d,dt*(run?3.3:2));
    if(d>.025){a.pos.x+=dx/d*move;a.pos.z+=dz/d*move;a.group.rotation.y+=wrapAng(Math.atan2(-dx,-dz)-a.group.rotation.y)*Math.min(1,dt*9);}
    a.pos.y=groundY(a.pos.x,a.pos.z);animPerson(a.p,dt,{speed:d>.025?(run?3.3:2):0,run:!!run&&d>.025,pose:d<=.025&&run?'scared':'none',crouch:d<=.025&&run?.4:0});
    return d<=move+.025;
  }
  function retreat(s,actors,dt){
    const danger=T<s.alert;
    if(danger&&!s.flee){
      // Afastamento contínuo e validado. Se não houver passagem livre, o
      // figurante permanece parado e agachado; nunca atravessa paredes.
      s.flee=actors.map((a,i)=>{
        const origin={x:a.pos.x,z:a.pos.z},source=s.source||origin;
        const target=refugePoints.map((r,j)=>({x:r.x+(i%2?.38:-.38),z:r.z-(i>1?.65:0),j}))
          .filter(r=>clearPath(origin,r)).sort((a,b)=>(Math.hypot(b.x-source.x,b.z-source.z)-.35*Math.hypot(b.x-origin.x,b.z-origin.z))-(Math.hypot(a.x-source.x,a.z-source.z)-.35*Math.hypot(a.x-origin.x,a.z-origin.z)))[0]||origin;
        return {origin,target};
      });
    }
    if(!s.flee)return false;
    let done=true;
    actors.forEach((a,i)=>{const route=s.flee[i];if(!go(a,danger?route.target:route.origin,Math.min(.1,dt),danger))done=false;});
    if(!danger&&done)s.flee=null; // só retomada após voltar ao ponto de pausa
    return true;
  }
  function visible(){
    return curMap==='vila'&&!indoor&&tod>=8&&tod<18&&!(typeof Wc!=='undefined'&&Wc.rain>.3)&&!labMode;
  }
  function dangerNearby(){
    if(!visible()||wanted<=0)return;
    const f=focusPos();
    if(Math.hypot(f.x-79,f.z-(VZ-15))<33||state.roof&&Math.hypot(f.x-state.roof.lot.x,f.z-state.roof.lot.z)<28)alert(f.x,f.z,25);
  }
  function updatePlay(dt){
    if(!state.group)return;
    const s=state.site,active=visible()&&focusDist(s.x,s.z)<65;
    state.group.visible=active;
    if(!active)return;
    for(const a of state.actors){const near=Math.hypot(a.pos.x-camera.position.x,a.pos.z-camera.position.z)<30;if(near!==a.p.lodOn){a.p.lodOn=near;a.p.lod.forEach(m=>m.visible=near);}}
    dangerNearby();
    const hiding=retreat(state.play,state.actors,dt);
    const alternate=(Math.floor(state.clock/24)%2)===1;
    state.rope.visible=state.hop.visible=!hiding&&!alternate;
    state.top.visible=state.marbles.visible=!hiding&&alternate;
    if(!state.roof)state.kite.visible=state.kiteLine.visible=!hiding&&alternate;
    if(hiding)return;
    state.clock+=dt;
    const [r,h]=state.actors,t=state.clock;
    if(alternate){
      const beat=(t%8),ground={x:s.x+.57,y:.05,z:s.z-.64};
      // Cada 8s: enrola, lança, gira, recolhe com movimento contínuo.
      r.pos.y=groundY(r.pos.x,r.pos.z);r.group.rotation.y=Math.PI;
      animPerson(r.p,dt,{speed:0,pose:'watch',crouch:.45});
      const hand=r.p.hand.getWorldPosition(state.right),top=state.top;
      if(beat<1.4){top.position.copy(hand);top.rotation.set(.32,beat*3,.12);}
      else if(beat<2.2){const u=(beat-1.4)/.8;top.position.set(lerp(hand.x,ground.x,u),lerp(hand.y,ground.y,u)+Math.sin(u*Math.PI)*.20,lerp(hand.z,ground.z,u));top.rotation.set(0,beat*15,.2*(1-u));}
      else if(beat<7.2){const k=beat-2.2,fade=Math.max(0,1-k/5);top.position.set(ground.x+Math.sin(k*5)*.055*fade,ground.y,ground.z+Math.cos(k*5)*.055*fade);top.rotation.set(.20*(1-fade),k*(22+fade*16),.10*(1-fade));}
      else{const u=(beat-7.2)/.8;top.position.set(lerp(ground.x,hand.x,u),lerp(ground.y,hand.y,u),lerp(ground.z,hand.z,u));top.rotation.set(u*.32,beat*3,u*.12);}
      // Bila: mesma criança da amarelinha, gesto agachado; quatro bolas
      // numa única InstancedMesh cosmética, nenhum colisor ou projétil.
      h.pos.set(s.x+4,groundY(s.x+4,s.z-1.65),s.z-1.65);h.group.rotation.y=Math.PI;
      animPerson(h.p,dt,{speed:0,pose:'watch',crouch:.75});
      const u=clamp((beat-2)/1.1,0,1),flight=beat>=2&&beat<3.1,hit=beat>=3.1&&beat<6.5;
      h.p.armR.rotation.x=.75+.35*Math.sin(beat*3);h.p.elbowR.rotation.x=.8;
      const baseX=h.pos.x,baseZ=h.pos.z+.8,travel=flight?u:hit?1:0;
      const balls=[[baseX-.22,baseZ+.45],[baseX+.19,baseZ+.49],[baseX+.03,baseZ+.75],[baseX+.10,baseZ-.38+travel*.82]];
      if(hit){const q=clamp((beat-3.1)*2,0,1);balls[0][0]-=.20*q;balls[1][0]+=.18*q;balls[2][1]+=.21*q;}
      balls.forEach(([x,z],i)=>{state.bilaMatrix.makeTranslation(x,.115,z);state.marbles.setMatrixAt(i,state.bilaMatrix);});state.marbles.instanceMatrix.needsUpdate=true;
      // Fallback: sem laje verificada, mantém a pipa do campo já aprovada.
      if(!state.roof){
        const kite=state.kite;kite.position.set(h.pos.x+.7*Math.sin(t*1.2),4.4+.30*Math.sin(t*1.4),h.pos.z+3.7+.34*Math.cos(t*.95));
        kite.rotation.set(-.16,.35*Math.sin(t*.6),.18*Math.sin(t*1.1));
        const from=h.p.hand.getWorldPosition(state.left),line=state.kiteLine.geometry.attributes.position;
        line.setXYZ(0,from.x,from.y,from.z-VZ);line.setXYZ(1,lerp(from.x,kite.position.x,.5),lerp(from.y,kite.position.y,.5)-.17,lerp(from.z,kite.position.z,.5)-VZ);line.setXYZ(2,kite.position.x,kite.position.y,kite.position.z-VZ);line.needsUpdate=true;
      }
      return;
    }
    const phase=t*2.15*Math.PI,air=Math.max(0,Math.sin(phase));
    r.pos.y=groundY(r.pos.x,r.pos.z)+air*.18;r.group.rotation.y=0;
    animPerson(r.p,dt,{speed:0,air:air>.08});r.p.armL.rotation.z=-.59;r.p.armR.rotation.z=.59;
    r.p.armL.rotation.x=r.p.armR.rotation.x=.24+.12*Math.cos(phase);
    r.p.elbowL.rotation.x=r.p.elbowR.rotation.x=.38;
    const points=state.rope.geometry.attributes.position,angle=phase+Math.PI*.5;
    const left=r.p.handL.getWorldPosition(state.left),right=r.p.hand.getWorldPosition(state.right);
    for(let i=0;i<=12;i++){
      const u=i/12,q=Math.sin(u*Math.PI);
      points.setXYZ(i,lerp(left.x,right.x,u),Math.max(.05,lerp(left.y,right.y,u)+Math.sin(angle)*q*.98),
        lerp(left.z,right.z,u)-VZ+Math.cos(angle)*q*.91);
    }
    points.needsUpdate=true;
    const period=t%8,progress=period<=4?period/4:(8-period)/4,steps=progress*5,hop=Math.sin((steps%1)*Math.PI);
    h.pos.z=s.z-1.65+progress*3.35;h.pos.x=s.x+4+.13*Math.sin(steps*Math.PI);h.pos.y=groundY(h.pos.x,h.pos.z)+hop*.23;
    h.group.rotation.y=period<=4?Math.PI:0;
    animPerson(h.p,dt,{speed:0,air:hop>.08});h.p.armL.rotation.z=-.69;h.p.armR.rotation.z=.69;
    h.p.kneeL.rotation.x=-.4*hop;h.p.kneeR.rotation.x=-.75*hop;
  }
  function updateRoof(dt){
    const r=state.roof;if(!r)return;
    const active=visible()&&focusDist(r.lot.x,r.lot.z)<65;
    r.group.visible=active;if(!active)return;
    dangerNearby();
    const danger=T<r.alert,step=Math.min(.1,dt)*2.05,old=r.progress;
    r.progress=clamp(r.progress+(danger?step:-step),0,r.total);
    let i=0,d=r.progress;while(i<r.segments.length-1&&d>r.segments[i]){d-=r.segments[i];i++;}
    const a=r.path[i],b=r.path[i+1],u=d/r.segments[i],p=r.a.p;
    r.a.pos.set(lerp(a.x,b.x,u),r.y,lerp(a.z,b.z,u));
    const fleeing=danger||r.progress>.005;
    state.kite.visible=state.kiteLine.visible=!fleeing;
    if(fleeing){const dir=r.progress>=old?1:-1;p.group.rotation.y+=wrapAng(Math.atan2(-(b.x-a.x)*dir,-(b.z-a.z)*dir)-p.group.rotation.y)*Math.min(1,dt*8);
      const move=Math.abs(r.progress-old)>.0001;animPerson(p,dt,{speed:move?2.05:0,run:move,pose:move?'none':'scared',crouch:move?0:.55});return;}
    p.group.rotation.y=r.face===1?Math.PI:0;animPerson(p,dt,{speed:0,pose:'point'});p.neck.rotation.x=-.43;p.armR.rotation.x=1.55;p.elbowR.rotation.x=.38;
    const t=T,kite=state.kite;kite.position.set(r.a.pos.x+.65*Math.sin(t*1.2),r.y+4.2+.26*Math.sin(t*1.4),r.a.pos.z+r.face*(.75+.25*Math.cos(t*.95)));kite.rotation.set(-.16,.34*Math.sin(t*.6),.18*Math.sin(t*1.1));
    const from=p.hand.getWorldPosition(state.left),line=state.kiteLine.geometry.attributes.position;
    line.setXYZ(0,from.x,from.y,from.z-VZ);line.setXYZ(1,lerp(from.x,kite.position.x,.5),lerp(from.y,kite.position.y,.5)-.16,lerp(from.z,kite.position.z,.5)-VZ);line.setXYZ(2,kite.position.x,kite.position.y,kite.position.z-VZ);line.needsUpdate=true;
  }
  const previousBuild=life2Build;
  life2Build=function(){const out=previousBuild.apply(this,arguments);build();return out;};
  const previousScare=scare;scare=function(x,z,r){const out=previousScare.apply(this,arguments);alert(x,z,r);return out;};
  if(typeof enemyShot==='function'){const previousEnemySignal=enemyShot;enemyShot=function(from){if(from&&Number.isFinite(from.x)&&Number.isFinite(from.z))alert(from.x,from.z,30);return previousEnemySignal.apply(this,arguments);};}
  const previousFootball=updateVilaFootball;
  updateVilaFootball=function(dt){
    dangerNearby();
    const active=visible()&&KIDBALL.kids.length&&focusDist(79,VZ-15)<110;
    if(active&&(T<state.ball.alert||state.ball.flee)){
      KIDBALL.ball.visible=true;KIDBALL.ball.position.y=.16;
      KIDBALL.kids.forEach(k=>k.group.visible=true);
      retreat(state.ball,KIDBALL.kids,dt);return;
    }
    return previousFootball.apply(this,arguments);
  };
  const previousExtras=updateExtras;
  updateExtras=function(dt){const out=previousExtras.apply(this,arguments);updatePlay(dt);updateRoof(dt);return out;};
  return {state,safe,clearPath,alert};
})();
