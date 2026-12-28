(() => {
  // Calçadas com medida da vida real: sobra passagem, a colisão segue o desenho e ninguém anda na pista.
  const results=[],check=(name,fn)=>{try{fn();results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}};
  const assert=(v,msg)=>{if(!v)throw Error(msg);};
  const quadras=BLOCKC.flatMap((_,i)=>BLOCKC.map((_,j)=>[i,j])),amostra=[[4,2],[1,3],[2,2],[0,3]];
  const desenhado=([x,z,w,d])=>{const b=baseDirecionalPorto(x+w/2,z+d/2),h=rumoVisualPorto(b,0);return{x:b.origin.x,z:b.origin.z,c:Math.cos(h),s:Math.sin(h),w:w/2,d:d/2};};
  // A rodoviária é um pátio aberto e as concessionárias são montadas peça a peça, acompanhando a curva da rua.
  const predios=buildRects.concat(shopRects.filter(r=>!/^rodoviaria|^dealer_/.test(r[5])),MUROS).filter(r=>Math.abs(r[1])<200).map(desenhado);
  // Distância até a parede que aparece na tela; negativa quando o ponto está dentro do prédio.
  const parede=(x,z)=>{const p=portoTraçado(x,z);return Math.min(...predios.map(q=>{const X=p.x-q.x,Z=p.z-q.z,a=Math.abs(X*q.c-Z*q.s)-q.w,b=Math.abs(X*q.s+Z*q.c)-q.d;
    return Math.max(a,b)>0?Math.hypot(Math.max(a,0),Math.max(b,0)):Math.max(a,b);}));};
  const ze=HOTDOGS.find(h=>h.vendor==='ze');

  check('Tio Zé fica encostado no prédio, vendendo para a calçada, com passagem livre entre o freguês e a guia',()=>{
    const costas=parede(ze.vend.x,ze.vend.z);assert(costas>.3&&costas<1.2,'Tio Zé a '+costas.toFixed(2)+' m da parede');
    const pista=ROADS.reduce((a,b)=>Math.abs(b-ze.x)<Math.abs(a-ze.x)?b:a);
    const livre=Math.abs(ze.cust.x-pista)-HRW-.28;assert(livre>=CALCADA.LIVRE,'passagem livre de '+livre.toFixed(2)+' m');
  });
  check('Todo carrinho da calçada tem o vendedor de costas para o lado de dentro e passagem livre na frente',()=>{
    for(const h of HOTDOGS){
      const pista=(x,z)=>Math.min(...ROADS.map(r=>Math.min(Math.abs(x-r),Math.abs(z-r))))-HRW,f=pista(h.cust.x,h.cust.z),v=pista(h.vend.x,h.vend.z);
      if(v>9)continue;// dentro do parque não há pista ao lado
      assert(f<v,'vendedor de costas para a pista em '+h.x+','+h.z);assert(f-.28>=CALCADA.LIVRE,'só '+(f-.28).toFixed(2)+' m livres em '+h.x+','+h.z);
      // quem caminha cruza a frente do carrinho sem esbarrar em poste, árvore, banquinho ou freguês
      const dx=h.cust.x-h.x,dz=h.cust.z-h.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
      const passa=o=>{for(let t=-3;t<=3;t+=.2){const x=h.cust.x+ux*o-uz*t,z=h.cust.z+uz*o+ux*t;if(isRoad(x,z)||colliders.some(b=>circleAABB(x,z,.5,b)))return false;}return true;};
      assert([.8,.9,1,1.1,1.2,1.3,1.4,1.6,1.8,2].some(passa),'frente tapada em '+h.x+','+h.z);}
  });
  check('Em toda a cidade sobra passagem para um pedestre em cada lado da quadra, ao lado de ponto, poste e carrinho',()=>{
    for(const [i,j] of quadras){const c=caminhoDaQuadra(i,j);for(const k of 'NSEW'){const [dx,dz]=SIDE_DIR[k];for(let t=-17.5;t<=17.5;t+=.25){
      const x=BLOCKC[i]+dx*c[k]+dz*t,z=BLOCKC[j]+dz*c[k]+dx*t,b=colliders.find(b=>circleAABB(x,z,.5,b));assert(!b,'passagem fechada no lado '+k+' da quadra '+i+','+j+' em '+x.toFixed(1)+','+z.toFixed(1));}}}
  });
  check('Ninguém sai da faixa de pedestres dando de cara com banca, poste ou árvore',()=>{
    for(const [i,j] of quadras)for(let k=0;k<4;k++)for(const [u,v] of [[CALCADA.GUIA,CALCADA.FAIXA],[CALCADA.FAIXA,CALCADA.GUIA]]){
      const q=pontoDaQuadra(i,j,k,u,v),b=colliders.find(b=>circleAABB(q.x,q.z,.28,b));assert(!b,'chegada tapada em '+q.x.toFixed(1)+','+q.z.toFixed(1));}
  });
  check('Em toda a cidade a calçada nunca passa de estreita',()=>{
    for(const [i,j] of quadras)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])for(let t=-17;t<=17;t+=.5){
      const w=parede(BLOCKC[i]+dx*20-dz*t,BLOCKC[j]+dz*20+dx*t);assert(w>=3.4,'só '+w.toFixed(2)+' m na quadra '+i+','+j);}
  });
  check('A colisão da calçada é a parede que se vê, sem quina atravessável nem parede invisível',()=>{
    for(const [i,j] of quadras)for(let u=-19.8;u<=19.8;u+=.3)for(let v=-19.8;v<=19.8;v+=.3){
      if(Math.max(Math.abs(u),Math.abs(v))<14)continue;
      const x=BLOCKC[i]+u,z=BLOCKC[j]+v,d=parede(x,z),bate=colliders.some(b=>b.predio&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
      if(d<-.3)assert(bate,'quina sem colisão em '+x.toFixed(1)+','+z.toFixed(1));
      if(d>.3)assert(!bate,'parede invisível em '+x.toFixed(1)+','+z.toFixed(1)+' a '+d.toFixed(2)+' m do prédio');
    }
  });
  check('Não há fresta entre prédios onde o Lucas entre e fique apertado',()=>{
    const P=.2,N=101,at=n=>-20+n*P;
    for(const [i,j] of quadras){
      if(RUAS_LOTES.has(BLOCKC[i]+','+BLOCKC[j]))continue;
      const X=BLOCKC[i],Z=BLOCKC[j],perto=colliders.filter(b=>b.predio&&b.maxX>X-22&&b.minX<X+22&&b.maxZ>Z-22&&b.minZ<Z+22);
      const total=2*N-1,cabe=(a,b,r)=>!perto.some(c=>circleAABB(X+at(a),Z+at(b),r,c)),visto=new Set([0]),fila=[0],folgados=[];
      while(fila.length){const q=fila.pop(),a=q%total,b=(q-a)/total;if(cabe(a,b,.9))folgados.push([a,b]);
        for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=a+da,v=b+db,k=v*total+u;if(u<0||v<0||u>=total||v>=total||visto.has(k)||!cabe(u,v,.35))continue;visto.add(k);fila.push(k);}}
      const largo=new Set(folgados.map(([a,b])=>b*total+a));
      for(const q of visto){const a=q%total,b=(q-a)/total;let ok=largo.has(q);
        for(let da=-11;da<=11&&!ok;da++)for(let db=-11;db<=11&&!ok;db++)ok=da*da+db*db<=121&&a+da>=0&&a+da<total&&largo.has((b+db)*total+a+da);
        assert(ok,'fresta em '+(X+at(a)).toFixed(1)+','+(Z+at(b)).toFixed(1));}}
  });
  check('Lucas passa andando pela frente do carrinho e compra ali',()=>{
    const antes={p:player.pos.clone(),v:player.vel.clone(),m:curMap,u:uiMode,yaw:camYaw,peds:peds.splice(0,peds.length)};
    try{
      setMap('porto');uiMode=null;peds.push(npcEnt.ze);
      const x=ze.cust.x+1.3;player.pos.set(x,.15,-1);let z=-1;
      for(let k=0;k<200&&z>-15;k++){z-=.08;player.pos.x+=(x-player.pos.x)*.2;player.pos.z=z;
        for(const b of colliders){const h=circleAABB(player.pos.x,player.pos.z,.35,b);if(h){player.pos.x+=h.nx*h.pen;player.pos.z+=h.nz*h.pen;}}
        assert(Math.abs(player.pos.z-z)<.12,'travou em '+player.pos.x.toFixed(1)+','+player.pos.z.toFixed(1));}
      player.pos.set(ze.cust.x,.15,ze.cust.z);const it=getInteraction();assert(it&&/Zé/.test(it.label),'sem conversa pela frente do carrinho: '+(it&&it.label));
    }finally{peds.length=0;peds.push(...antes.peds);player.pos.copy(antes.p);player.vel.copy(antes.v);if(curMap!==antes.m)setMap(antes.m);uiMode=antes.u;camYaw=antes.yaw;}
  });
  // Isopor, banco, engradado e cavalete do Tio Zé detalhado, mesmo quando o modelo não está ligado.
  const pontas=()=>{const caixas=[[1.62,.2,.3],[2.13,-.2,.2],[-1.62,.12,.25],[-2.22,-.2,.25]].map(([x,z,r])=>aabb(ze.x+x*Math.cos(ze.ry)+z*Math.sin(ze.ry),ze.z-x*Math.sin(ze.ry)+z*Math.cos(ze.ry),r));colliders.push(...caixas);return caixas;};
  check('Freguês chega e sai pelos dois lados do carrinho sem esbarrar no isopor, no banco ou no cavalete',()=>{
    const antes={p:player.pos.clone(),m:curMap,peds:peds.splice(0,peds.length),pois:POIS.splice(0,POIS.length),ocupado:ze.busy},tralha=pontas();
    ze.busy=null;// um pedestre do jogo pode estar comprando neste instante
    try{
      setMap('porto');player.pos.set(159,.15,0);peds.push(npcEnt.ze);POIS.push(antes.pois.find(q=>q.hd===ze));
      for(const k of [1,2])for(const faixa of [-.7,0,.7]){
        const [i,j]=[4,2],c=cornerPos(i,j,k),p=spawnPed(c.x,c.z,{});p.laneOffset=faixa;assert(tryTask(p),'não foi ao carrinho');
        let comprou=false,saiu=false,x=p.pos.x,z=p.pos.z,parado=0;
        for(let n=0;n<60*20&&!saiu;n++){updatePeds(.05);if(p.task?.phase==='do')comprou=true;
          const anda=p.state==='walk'||p.state==='task'&&p.task.phase==='go';
          if(!anda||Math.hypot(p.pos.x-x,p.pos.z-z)>.25){x=p.pos.x;z=p.pos.z;parado=0;}else assert((parado+=.05)<1,'preso em '+x.toFixed(1)+','+z.toFixed(1));
          saiu=comprou&&p.state==='walk'&&Math.abs(p.pos.z-ze.z)>6;}
        assert(saiu,'freguês não terminou a compra pelo lado '+k);removePed(p);ze.busy=null;}
    }finally{for(const t of tralha)colliders.splice(colliders.indexOf(t),1);POIS.length=0;POIS.push(...antes.pois);ze.busy=antes.ocupado;peds.length=0;peds.push(...antes.peds);player.pos.copy(antes.p);if(curMap!==antes.m)setMap(antes.m);}
  });
  check('Pedestres contornam a quadra pela calçada, atravessam na faixa e não ficam presos',()=>{
    const antes={p:player.pos.clone(),m:curMap,car:player.car,peds:peds.splice(0,peds.length)},turma=[];
    const tralha=pontas();
    // Só o carrinho como destino, para a calçada dele ficar movimentada.
    const ocupado=ze.busy;ze.busy=null;const lugares=POIS.splice(0,POIS.length);POIS.push(lugares.find(q=>q.hd===ze));
    try{
      setMap('porto');player.pos.set(159,.15,0);peds.push(npcEnt.ze);let cruzou=0;
      for(const [i,j] of amostra)for(let k=0;k<8;k++){const c=cornerPos(i,j,k%4),p=spawnPed(c.x,c.z,{});p.marca={x:c.x,z:c.z,t:0};turma.push(p);}
      for(let n=0;n<240*20;n++){T+=.05;if(typeof TL!=='undefined')TL.t+=.05;updatePeds(.05);
        for(const p of turma){if(p.inside||p.down>0||!amostra.some(([i,j])=>Math.max(Math.abs(p.pos.x-BLOCKC[i]),Math.abs(p.pos.z-BLOCKC[j]))<28))continue;
          if(isRoad(p.pos.x,p.pos.z)){assert(p.cross,'na pista sem atravessar em '+p.pos.x.toFixed(1)+','+p.pos.z.toFixed(1)+' estado '+p.state);const lado=p.cross.alongX?p.pos.z-BLOCKC[p.bj]:p.pos.x-BLOCKC[p.bi];assert(!p.cross.passos||Math.abs(lado)>17&&Math.abs(lado)<20,'fora da faixa, a '+lado.toFixed(1)+' m do centro da quadra');if(!p.nafaixa){p.nafaixa=true;cruzou++;}}else p.nafaixa=false;
          if(Math.hypot(p.pos.x-p.marca.x,p.pos.z-p.marca.z)>.8||!['walk','task'].includes(p.state)||p.walkPause>0||p.task&&p.task.phase!=='go')p.marca={x:p.pos.x,z:p.pos.z,t:0};
          else assert((p.marca.t+=.05)<12,'pedestre preso em '+p.pos.x.toFixed(1)+','+p.pos.z.toFixed(1)+' estado '+p.state);}}
      assert(cruzou>=3,'só '+cruzou+' travessias');
    }finally{POIS.length=0;POIS.push(...lugares);ze.busy=ocupado;for(const t of tralha)colliders.splice(colliders.indexOf(t),1);for(const p of turma)removePed(p);peds.length=0;peds.push(...antes.peds);player.pos.copy(antes.p);if(curMap!==antes.m)setMap(antes.m);}
  });
  check('São Bento: na Rua da Matriz sobram 4 m de calçada e quem anda não esbarra em nada',()=>{
    for(const lado of [-1,1])for(let x=-108;x<=100;x+=.25){
      const z=SZ+lado*CALCADA_SB.CAMINHO,b=colliders.find(b=>circleAABB(x,z,.8,b));assert(!b,'passagem fechada em '+x);
      for(let d=CALCADA_SB.GUIA+.1;d<CALCADA_SB.PAREDE;d+=.3)assert(!sertRects.some(r=>x>r[0]&&x<r[0]+r[2]&&SZ+lado*d>r[1]&&SZ+lado*d<r[1]+r[3]),'parede a '+(d-CALCADA_SB.GUIA).toFixed(1)+' m da pista em '+x);}
  });
  check('São Bento: nenhuma casa invade a rua, e o vendedor da praça não dá as costas para ela',()=>{
    for(const [x,z,w,d] of sertRects)for(let u=0;u<=1;u+=.25)for(let v=0;v<=1;v+=.25)assert(!trafficRoad(x+w*u,z+d*v),'casa na pista em '+(x+w*u).toFixed(1)+','+(z+d*v-SZ).toFixed(1));
    const t=VENDORS.find(v=>v.map==='sertao');assert(Math.abs(t.e.home?t.e.home.z-SZ:t.z+t.vz-SZ)>Math.abs(t.z-SZ),'tapioca de costas para a rua');
  });
  return results;
})()
