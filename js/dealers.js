'use strict';
// =====================================================================================
//  ETAPA 8 — CONCESSIONÁRIAS, GARAGEM COM VÁRIOS CARROS E OFICINA COMPLETA
//  · Concessionárias físicas: Eon Motors · Vértice e Aurora · Rota Motos em Porto
//    Dourado; Feirão União & Bravus na Vila Aurora. Carros expostos, ficha técnica,
//    preço, cor, compra à vista ou financiada, venda de usados e test-drive com tempo.
//  · Garagem: todos os carros comprados ficam salvos; chame qualquer um pela casa ou
//    pelo celular.
//  · Oficina: rodas, suspensão, película, placa personalizada (além de reparo e
//    desempenho que já existiam).
// =====================================================================================
Object.assign(LIFE0,{garage:[],garageNext:1,garageActive:0,loans:[],loanDay:0,tdUsed:{}});
LIFE=Object.assign(JSON.parse(JSON.stringify(LIFE0)),LIFE);
const UP0={engine:0,tires:0,armor:0,nitro:0,neon:null,spoiler:false,wheels:0,susp:0,tint:0,plate:null};
const gamePrice=t=>Math.max(150,Math.round((CATALOG[t]?CATALOG[t].price:40000)/40/10)*10);
const DEALERS={
  dealer_eon:{name:'EON MOTORS · VÉRTICE',short:'Eon Motors · Vértice',makers:['eon','vertice'],col:0x19c3a6,block:'3,3'},
  dealer_aurora:{name:'AURORA · ROTA MOTOS',short:'Aurora · Rota Motos',makers:['aurora','rota','titan'],col:0xe8b04a,block:'1,4'},
  dealer_vila:{name:'FEIRÃO UNIÃO & BRAVUS',short:'Feirão União & Bravus',makers:['uniao','bravus'],col:0x2e86de,vila:true}};
const dealerModels=id=>Object.keys(CATALOG).filter(t=>DEALERS[id].makers.includes(CATALOG[t].maker)&&CATALOG[t].price>0&&!['bus','carreta','ambulance','police','taxi'].includes(t));
// ---------- garagem ----------
function garageEntry(id){return LIFE.garage.find(g=>g.id===id)||null;}
function addToGarage(spec){const e={id:LIFE.garageNext++,type:spec.type,color:spec.color,livery:spec.livery||null,up:Object.assign({},UP0,spec.up||{}),bought:LIFE.day};LIFE.garage.push(e);return e;}
function syncGarage(){if(myCar&&!myCar.dead&&myCar.garageId){const e=garageEntry(myCar.garageId);if(e){e.color=myCar.color;e.livery=myCar.livery||null;e.up=Object.assign({},UP0,myCar.up);}}
  if(!LIFE.garage.length&&(myCar&&!myCar.dead||myCarSpec)){const src=myCar&&!myCar.dead?myCar:myCarSpec,e=addToGarage(src);if(myCar)myCar.garageId=e.id;LIFE.garageActive=e.id;}}
function spawnGarageCar(e,s){const v=spawnVehicle({x:s.x,z:s.z,heading:s.h||0,mode:'parked',type:e.type,color:e.color,livery:e.livery||undefined,fixed:true});v.up=Object.assign({},UP0,e.up);applyUpgrades(v);v.hp=v.maxHp;v.nitro=v.nitroMax;
  v.owned=true;v.garageId=e.id;return v;}
// troca o carro ativo (o que fica na rua): guarda o atual na garagem e entrega o escolhido na vaga indicada
function setActiveCar(e,s){syncGarage();if(!e||!s)return null;if(player.car&&player.car===myCar){showMsg('Saia do carro antes de trocar.');return null;}
  if(myCar&&vehicles.includes(myCar))removeVehicle(myCar);const v=spawnGarageCar(e,s);myCar=v;myCarSpec={type:e.type,color:e.color,livery:e.livery,up:Object.assign({},e.up)};LIFE.garageActive=e.id;return v;}
function houseSpot(){const spots=[[146.6,10],[146.6,22],[146.6,-20],[146.6,34]];const s=spots.find(p=>freeSpot(p[0],p[1],5))||spots[0];return{x:s[0],z:s[1],h:0};}
// a oficina "Guardar como meu carro" e qualquer carro tunado entram na garagem
const _finishUp=finishUp;
finishUp=function(v){_finishUp(v);if(!v.garageId){const e=addToGarage(v);v.garageId=e.id;LIFE.garageActive=e.id;}else syncGarage();};
const _saveGameD=saveGame;saveGame=function(silent){if(labMode||uiMode==='cutscene'||!started)return false;syncGarage();return _saveGameD(silent);};
const _applySaveD=applySave;
applySave=function(d){_applySaveD(d);for(const k of['garage','loans'])if(!Array.isArray(LIFE[k]))LIFE[k]=[];if(!LIFE.tdUsed)LIFE.tdUsed={};
  if(myCar&&!myCar.garageId){const e=garageEntry(LIFE.garageActive)||(LIFE.garage.length?null:addToGarage(myCar));if(e){myCar.garageId=e.id;LIFE.garageActive=e.id;}}};
function garageLabel(e){const c=e.color!=null?'#'+e.color.toString(16).padStart(6,'0'):'#888';return carName(e.type)+(e.id===LIFE.garageActive?' ★':'');}
// ---------- visual: rodas, suspensão, película, placa ----------
const RIM_STYLES=[{n:'Prata',c:0xb8bcc2},{n:'Preta fosca',c:0x1c1c1e},{n:'Dourada',c:0xd4af37},{n:'Cromada',c:0xf2f4f6},{n:'Branca',c:0xf4f4f4},{n:'Vermelha',c:0xc0392b}];
const SUSP=[{n:'Original',y:0},{n:'Rebaixada',y:-0.07},{n:'Elevada (off-road)',y:0.11}];
const TINTS=[{n:'Sem película',m:null},{n:'Película leve (G35)',m:new THREE.MeshLambertMaterial({color:0x101820,transparent:true,opacity:0.45,depthWrite:false})},
  {n:'Película média (G20)',m:new THREE.MeshLambertMaterial({color:0x0a0f15,transparent:true,opacity:0.62,depthWrite:false})},{n:'Película escura (G5)',m:new THREE.MeshLambertMaterial({color:0x05080b,transparent:true,opacity:0.8,depthWrite:false})}];
const PLATE_PRESETS=['LUC4S00','SNT1E00','VIL4A00','BRA2S26','FRZ0N00','M4RT400'];
const plateCache={};
function plateTex(txt){return plateCache[txt]||(plateCache[txt]=canvasTex(64,20,g=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,64,20);g.fillStyle='#1d3f9c';g.fillRect(0,0,64,5);g.fillStyle='#fff';g.font='bold 4px Arial';g.fillText('BRASIL',24,4.3);
  g.fillStyle='#111';g.font='bold 12px Arial';g.textAlign='center';g.fillText(txt,32,17.5);g.strokeStyle='#111';g.strokeRect(0.5,0.5,63,19);},true));}
function applyVisuals(v){const P=v.parts,u=v.up;if(!P||P.belt==null)return;   // só carros (motos e pesados ficam como estão)
  const rim=RIM_STYLES[u.wheels||0]||RIM_STYLES[0];P.wheels.forEach(w=>{const r=w.w.children[0];if(r)r.material=M(rim.c,'paint');});
  P.bg.position.y=u.susp<0?SUSP[1].y:u.susp>0?SUSP[2].y:0;
  v.mesh.traverse(m=>{if(!m.isMesh)return;if(m.userData.glass0===undefined&&(m.material===GLASS_MAT||m.material===GLASS_DARK))m.userData.glass0=m.material;
    if(m.userData.glass0){const t=TINTS[u.tint||0];m.material=t.m||m.userData.glass0;}
    if(m.userData.plate0===undefined&&m.material&&m.material.map&&PLATES.includes(m.material.map))m.userData.plate0=m.material;
    if(m.userData.plate0)m.material=u.plate?(m.userData.plateMat||(m.userData.plateMat=new THREE.MeshBasicMaterial())):m.userData.plate0;
    if(m.userData.plate0&&u.plate){m.material.map=plateTex(u.plate);m.material.needsUpdate=true;}});}
const _applyUpgradesD=applyUpgrades;
applyUpgrades=function(v){_applyUpgradesD(v);for(const k in UP0)if(v.up[k]===undefined)v.up[k]=UP0[k];applyVisuals(v);};
// a prévia da oficina também desfaz rodas/suspensão/película/placa não compradas
const VIS_KEYS=['wheels','susp','tint','plate'];
const _capture=capture;capture=function(){const s=_capture();const v=player.car;s.vis=v?VIS_KEYS.reduce((o,k)=>(o[k]=v.up[k],o),{}):null;return s;};
const _revertPreview=revertPreview;revertPreview=function(){const v=player.car,s=menu&&menu.snap;_revertPreview();
  if(v&&s&&s.vis&&VIS_KEYS.some(k=>v.up[k]!==s.vis[k])){VIS_KEYS.forEach(k=>v.up[k]=s.vis[k]);applyVisuals(v);}};
const visItem=(label,key,val,price)=>{const v=player.car,cur=menu.snap.vis&&menu.snap.vis[key]===val;return{label,price:cur?null:mprice(price),tag:cur?'ATUAL':null,preview:()=>{v.up[key]=val;applyVisuals(v);},onBuy:()=>finishUp(v)};};
SHOP_DEFS.mechanic.tabs.push(
  {name:'Rodas e suspensão',items:()=>{const v=player.car;if(!v)return noCar();if(v.parts.belt==null)return[{label:'Esse veículo não aceita rodas e suspensão daqui',disabled:true}];
    return RIM_STYLES.map((r,i)=>Object.assign(visItem('Rodas: '+r.n,'wheels',i,350),{swatch:r.c})).concat(SUSP.map((s,i)=>visItem('Suspensão: '+s.n,'susp',i===2?1:i===1?-1:0,500)));}},
  {name:'Película e placa',items:()=>{const v=player.car;if(!v)return noCar();if(v.parts.belt==null)return[{label:'Esse veículo não aceita película e placa daqui',disabled:true}];
    const plates=PLATE_PRESETS.map(p=>visItem('Placa personalizada: '+p,'plate',p,180));plates.unshift(visItem('Placa original','plate',null,0));
    const rnd='LUC'+Math.floor(Math.random()*10)+String.fromCharCode(65+Math.floor(Math.random()*26))+Math.floor(10+Math.random()*90);
    return TINTS.map((t,i)=>visItem(t.n,'tint',i,i?220:0)).concat(plates,[visItem('Placa: '+rnd+' (sorteada)','plate',rnd,180)]);}});
// ---------- construção das lojas ----------
const dealerShow={car:null,type:null,color:0xc7cbd0,spot:null};
function dealerAtBlock(cx,cz){for(const id in DEALERS){const d=DEALERS[id];if(!d.block)continue;const [bi,bj]=d.block.split(',').map(Number);if(BLOCKC[bi]===cx&&BLOCKC[bj]===cz)return id;}return null;}
function dealerSign(g,text,w,h,x,y,z,ry,col){const t=textTex(text,640,110,'#'+col.toString(16).padStart(6,'0'),'#fff',{border:'#fff',bw:6,font:'900 '+Math.min(52,Math.floor(1100/text.length))+'px "Arial Black", Arial'});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.35}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;}
function addPortoDealer(id,cx,cz){const d=DEALERS[id],g=portoGroup,glass=new THREE.MeshPhongMaterial({color:0xbfe0f0,transparent:true,opacity:0.32,shininess:90,depthWrite:false});
  addMesh(worldBox(32,0.1,32,2),M(0xd8d4cc,'f_concrete'),cx,0.2,cz,false);const f=M(0x2a2c30),z0=cz+2,z1=cz+14,x0=cx-12,x1=cx+12,H=6;
  addMesh(worldBox(24,0.06,12,2),M(0xffffff,'f_marble'),cx,0.26,(z0+z1)/2,false,true,g);
  for(const x of[x0,cx-4,cx+4,x1])for(const z of[z0,z1])inst(f,x,H/2,z,0.3,H,0.3);inst(M(0xf4f4f4),cx,H+0.2,(z0+z1)/2,24.6,0.4,12.6);
  inst(M(0xe8e4dc,'stone'),cx,H/2,z1,24,H,0.3);for(const x of[x0,x1])inst(glass,x,H/2,(z0+z1)/2,0.08,H,12,false);
  inst(glass,cx-7.5,H/2,z0,9,H,0.08,false);inst(glass,cx+7.5,H/2,z0,9,H,0.08,false);inst(glass,cx,H-1.3,z0,6,2.6,0.08,false);   // vitrine com porta no meio
  inst(M(d.col),cx,H+0.6,z0-0.1,24.6,0.5,0.3);dealerSign(g,d.name,14,1.5,cx,H+1.6,z0-0.25,Math.PI,d.col);
  inst(M(0x333333),cx-14.5,3.5,cz-14.5,0.5,7,0.5);dealerSign(g,d.short.split(' · ')[0].toUpperCase(),3.6,1.2,cx-14.5,6.4,cz-14.2,Math.PI,d.col);
  for(let i=0;i<6;i++){const x=cx-15+i*6;inst(MAT.post,x,1.6,cz-15.6,0.06,3.2,0.06);inst(M([d.col,0xffffff,0xf2c230][i%3]),x+0.35,2.9,cz-15.6,0.7,0.45,0.03);}
  colliders.push({minX:x0-0.2,maxX:x1+0.2,minZ:z0-0.2,maxZ:z1+0.2});shopRects.push([cx-16,cz-16,32,32,d.col,id]);
  SHOPS_AT[id]={type:id,name:d.short,x:cx,z:z0-1.6,face:0,clerk:{x:cx+2.2,z:z0-1.1},col:d.col};
  d.display=[0,1,2,3].map(i=>({x:cx-12+i*8,z:cz-8,h:0}));d.podium={x:cx,z:(z0+z1)/2,h:Math.PI*0.75};d.exit={x:cx+6,z:cz-28+PLANE,h:-Math.PI/2};
  d.center={x:cx,z:cz};}
// Lojas de Porto em frentes compactas após a construção das ruas locais. O terreno [x,z,frente,fundo] fica reservado antes das casas.
const TERRENOS_LOJA=[[56,56],[-56,112]],terrenoLoja=(cx,cz)=>[cx+LOTE-14,cz-LOTE,14,8];
function frentesConcessionarias(){return TERRENOS_LOJA.filter(([x,z])=>dealerAtBlock(x,z)&&RUAS_LOTES.has(x+','+z)).map(([x,z])=>terrenoLoja(x,z));}
function addCompactPortoDealers(){
  const g=portoGroup,glass=new THREE.MeshPhongMaterial({color:0xbfe0f0,transparent:true,opacity:.32,shininess:90,depthWrite:false});
  for(const [cx,cz] of TERRENOS_LOJA){
    const id=dealerAtBlock(cx,cz),d=DEALERS[id];
    if(!d||SHOPS_AT[id]||!RUAS_LOTES.has(cx+','+cz))continue;
    const [x0,front,w,depth]=terrenoLoja(cx,cz),x=x0+w/2,z=front+depth/2,H=4.6;
    addMesh(worldBox(w,.12,depth,2),M(0xf2eee8,'f_concrete'),x,.085,z,false,true,g);
    addMesh(worldBox(13,.08,3.8,1),M(0xd8d4cc,'f_concrete'),x,.06,front-2,false,true,g);
    inst(M(0xf0ece1),x,H+.15,z,w+.24,.3,depth+.24);
    inst(M(0xe8e4dc,'stone'),x,H/2,z+4,w,H,.18);
    for(const side of [-1,1]){
      inst(glass,x+side*7,H/2,z,.10,H,depth,false);
      inst(glass,x+side*4.45,H/2,front,5.1,H,.10,false);
      for(const e of [-4,4])inst(M(0x303943),x+side*7,H/2,z+e,.18,H,.18);
    }
    inst(glass,x,H-1,front,3.8,2,.12,false);
    inst(M(d.col),x,H-.2,front-.12,w,.52,.18);
    dealerSign(g,d.name,11,1.25,x,H+.83,front-.19,Math.PI,d.col);
    colliders.push({minX:x-7.1,maxX:x+7.1,minZ:front-.1,maxZ:z+4.1});
    shopRects.push([x-7,front,w,depth,d.col,id]);
    SHOPS_AT[id]={type:id,name:d.short,x,z:front-1.35,face:0,clerk:{x:x+2.25,z:front-.85},col:d.col};
    d.display=[{x:x-4.2,z,h:0},{x:x+4.2,z,h:0}];
    d.podium={x,z,h:Math.PI*.8};
    d.exit={x:cx+3,z:cz-17.5,h:0};
    d.center={x,z};
  }
  flushInst(g);
}
function addVilaDealer(){const id='dealer_vila',d=DEALERS[id],g=mapGroups.vila,O=VZ;
  addMesh(worldBox(50,0.06,6.8,2),M(0xcfc8bb,'f_concrete'),80,0.03,O+8.6,false,true,g);
  const off=[];off.push([4.4,2.7,2.6,55.2,1.35,O+8.3]);v6boxes(off,M(0xf0f0f0,'w_panel'),g);v6boxes([[4.8,0.15,3,55.2,2.78,O+8.3]],M(d.col),g);
  colliders.push({minX:53,maxX:57.4,minZ:O+7,maxZ:O+9.6});
  for(const x of[58,104])v6boxes([[0.15,4.2,0.15,x,2.1,O+5.6]],MAT.post,g);dealerSign(g,d.name,12,1.2,81,3.9,O+5.62,Math.PI,d.col);v6boxes([[46,0.25,0.12,81,3.25,O+5.6]],MAT.post,g,false);
  const flags=[];for(let i=0;i<14;i++)flags.push([0.6,0.4,0.03,59.5+i*3.3,3.0,O+5.65]);v6boxes(flags,M(0xf2c230),g,false);
  SHOPS_AT[id]={type:id,name:d.short,x:57.6,z:O+11.2,face:Math.PI,clerk:{x:57.2,z:O+10.2},col:d.col};
  d.display=[0,1,2,3,4].map(i=>({x:70+i*8,z:O+8.6,h:Math.PI}));d.podium={x:62.5,z:O+8.6,h:Math.PI*0.8};d.exit={x:70,z:O+15.6,h:Math.PI/2};d.center={x:80,z:O+8.6};}
const _layoutBlockD=layoutBlock;layoutBlock=function(cx,cz){const id=dealerAtBlock(cx,cz);if(id)return addPortoDealer(id,cx,cz);return _layoutBlockD(cx,cz);};
const _buildVilaD=buildVila;buildVila=function(){_buildVilaD();addVilaDealer();};
// Vitrine recuperada: compacta apenas acabamentos fixos de carros bloco
// expostos em Porto. Preserva as peças originais e suas referências; não
// toca a lataria pintável, rodas, vidros, placa, faróis, partes móveis,
// avarias, ou o carro que é criado quando o cliente abre a prévia.
function compactarAcabamentosVitrine(v){
  if(!v.parts.blk||!['dealer_eon','dealer_aurora'].includes(v.display))return;
  const p=v.parts,materials=new Set([TRIM,CHROME,SKIRT_MAT,SEAT,CABIN,DASH,HEADLINER]);
  const excluded=new Set([p.hood,p.beam,p.exhaust,p.spoiler,p.neon,p.sideL,p.door,p.steerW,
    p.dm?.hood,p.dm?.bf,p.dm?.br,...(p.dm?.heads||[]),...(p.dm?.tails||[]),
    ...(p.bodyMeshes||[]),...(p.batchedBodyMeshes||[])]);
  vilaDetailRandom(0x5a91+v.type.length,()=>{
    for(const parent of [p.bg,p.det]){
      const bins=new Map();
      for(const obj of parent.children){
        if(!obj.isMesh||!obj.visible||obj.children.length||excluded.has(obj)||
           !materials.has(obj.material)||obj.material.transparent||obj.geometry.type!=='BoxGeometry'||
           obj.renderOrder!==0||obj.scale.x<=0||obj.scale.y<=0||obj.scale.z<=0)continue;
        const key=[obj.material.id,obj.castShadow,obj.receiveShadow,obj.layers.mask].join('|');
        if(!bins.has(key))bins.set(key,[]);bins.get(key).push(obj);
      }
      for(const list of bins.values()){
        if(list.length<2)continue;
        let positions=[],normals=[],uv=[],indices=[],offset=0;
        for(const mesh of list){
          mesh.updateMatrix();
          const geo=mesh.geometry.clone().applyMatrix4(mesh.matrix);
          positions.push(...geo.attributes.position.array);normals.push(...geo.attributes.normal.array);uv.push(...geo.attributes.uv.array);
          if(geo.index)for(const idx of geo.index.array)indices.push(offset+idx);
          else for(let j=0;j<geo.attributes.position.count;j++)indices.push(offset+j);
          offset+=geo.attributes.position.count;geo.dispose();
        }
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
        geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geo.setIndex(indices);geo.computeBoundingBox();geo.computeBoundingSphere();
        const mesh=new THREE.Mesh(geo,list[0].material);
        mesh.name='Vitrine: acabamentos agrupados';mesh.castShadow=list[0].castShadow;
        mesh.receiveShadow=list[0].receiveShadow;mesh.layers.mask=list[0].layers.mask;
        // A mesma hierarquia bg/det conserva suspensão, inclinação,
        // ocultação dos detalhes por distância e transformação rígida Porto.
        parent.add(mesh);list.forEach(obj=>obj.visible=false);
        rememberVehicleRender(v.mesh,geo);
      }
    }
  });
}
// carros de exposição (não dá para sair dirigindo: peça um test-drive)
function placeDisplayCars(){for(const id in DEALERS){const d=DEALERS[id];if(!d.display)continue;const ms=dealerModels(id);
  d.display.forEach((s,i)=>{const t=ms[i%ms.length];const v=spawnVehicle({x:s.x,z:s.z,heading:s.h,mode:'parked',type:t,color:CAR_COLORS[(i*3+id.length)%CAR_COLORS.length],fixed:true});v.display=id;v.driver=false;compactarAcabamentosVitrine(v);});}}
// ---------- menu da concessionária ----------
function showModel(type,color){const id=menu&&menu.type,d=DEALERS[id];if(!d)return;if(dealerShow.car&&vehicles.includes(dealerShow.car))removeVehicle(dealerShow.car);
  dealerShow.type=type;if(color!=null)dealerShow.color=color;const s=d.podium;const v=spawnVehicle({x:s.x,z:s.z,heading:s.h,mode:'parked',type,color:dealerShow.color,fixed:true});v.display=id;v.driver=false;v.parts.det.visible=true;
  dealerShow.car=v;dealerShow.spot=s;}
function specLines(t){const c=CATALOG[t],ev=c.ev,acc=c.accel||1,z100=Math.max(3,(12.5/acc)).toFixed(1);
  return[MAKERS[c.maker]?MAKERS[c.maker].name+' '+c.model:carName(t),c.cat,'Velocidade máx.: '+Math.round(c.speed*3.6*1.55)+' km/h','0–100 km/h: '+z100+' s','Lugares: '+c.seats,'Peso: '+c.mass+' kg',
    ev?'Elétrico · autonomia '+(c.range||420)+' km · recarga Eon Charge':'Motor a combustão','Preço: $'+gamePrice(t).toLocaleString('pt-BR')];}
function loanTerms(t){const p=gamePrice(t),down=Math.round(p*0.3/10)*10,per=Math.round((p-down)*1.12/10/10)*10;return{down,per,n:10};}
function buyCar(id,type,color,financed){const d=DEALERS[id];const e=addToGarage({type,color,up:{}});const v=setActiveCar(e,d.exit);if(v){v.heading=d.exit.h;}
  if(financed){const L=loanTerms(type);LIFE.loans.push({model:carName(type),left:L.n,per:L.per});}
  phoneMsg(d.short,'Parabéns pelo '+carName(type)+'! '+(financed?'Primeira parcela amanhã. ':'')+'Ele já está na frente da loja.',6);showMsg('🚗 Seu '+carName(type)+' está esperando na frente da loja! (marcado no GPS)');
  if(typeof setGps==='function')setGps({x:d.exit.x,z:d.exit.z,name:'Seu '+carName(type),map:regionOf(d.exit.x,d.exit.z)});saveGame(true);if(!financed)setTimeout(()=>{if(menu&&DEALERS[menu.type])closeShop();},60);}
function carValue(e){return Math.round(gamePrice(e.type)*0.5*(1-Math.min(0.3,(LIFE.day-(e.bought||LIFE.day))*0.01))/10)*10;}
function sellCar(e){if(player.car&&player.car.garageId===e.id){showMsg('Saia do carro antes de vender.');return;}const val=carValue(e);money+=val;LIFE.garage=LIFE.garage.filter(g=>g!==e);
  if(myCar&&myCar.garageId===e.id){if(vehicles.includes(myCar))removeVehicle(myCar);myCar=null;myCarSpec=null;const nx=LIFE.garage[0];LIFE.garageActive=nx?nx.id:0;if(nx)myCarSpec={type:nx.type,color:nx.color,livery:nx.livery,up:Object.assign({},nx.up)};}
  showMsg('💰 Vendido: '+carName(e.type)+' por $'+val);beep(880,0.06,'square',0.08);saveGame(true);}
function dealerDef(id){return{title:'🚘 '+DEALERS[id].short,tabs:[
  {name:'Modelos',items:()=>dealerModels(id).map(t=>{const has=LIFE.garage.some(g=>g.type===t);return{label:carName(t)+' · '+CATALOG[t].cat,price:gamePrice(t),tag:has?'VOCÊ TEM':null,swatch:dealerShow.type===t?dealerShow.color:undefined,
    preview:()=>showModel(t),onBuy:()=>buyCar(id,t,dealerShow.color,false)};})},
  {name:'Cores',items:()=>{const t=dealerShow.type;if(!t)return[{label:'Escolha um modelo primeiro',disabled:true}];return CAR_COLORS.concat([0xc7cbd0,0xf1c40f,0x00bcd4]).map(c=>({label:'Cor para o '+carName(t),swatch:c,price:null,tag:dealerShow.color===c?'ESCOLHIDA':null,preview:()=>{dealerShow.color=c;if(dealerShow.car)paintCar(dealerShow.car,c);}}));}},
  {name:'Ficha técnica',items:()=>{const t=dealerShow.type;if(!t)return[{label:'Escolha um modelo primeiro',disabled:true}];return specLines(t).map(l=>({label:l,disabled:true}));}},
  {name:'Test-drive',items:()=>{const t=dealerShow.type;if(!t)return[{label:'Escolha um modelo primeiro',disabled:true}];const used=LIFE.tdUsed[t]===LIFE.day;
    return[{label:'🏁 Test-drive do '+carName(t)+' (2 minutos)',price:null,tag:used?'AMANHÃ':'GRÁTIS',disabled:used,buy:()=>startTestDrive(id,t,dealerShow.color)},{label:'Volte em 2 minutos ou o carro é recolhido. Danos acima de 50% custam $200.',disabled:true}];}},
  {name:'Financiar',items:()=>{const t=dealerShow.type;if(!t)return[{label:'Escolha um modelo primeiro',disabled:true}];const L=loanTerms(t),busy=LIFE.loans.length>=2;
    return[{label:'💳 '+carName(t)+': entrada $'+L.down+' + '+L.n+' parcelas diárias de $'+L.per,price:busy?null:L.down,tag:busy?'LIMITE: 2 FINANCIAMENTOS':null,disabled:busy,buy:()=>{if(pay(L.down)){closeShop();buyCar(id,t,dealerShow.color,true);}}},
      {label:'Parcelas descontadas automaticamente todo dia. Atraso gera multa de 10%.',disabled:true}].concat(LIFE.loans.map(l=>({label:'Em aberto: '+l.model+' · '+l.left+'× $'+l.per,disabled:true})));}},
  {name:'Vender usado',items:()=>LIFE.garage.length?LIFE.garage.map(e=>({label:'Vender '+garageLabel(e),price:null,tag:'$'+carValue(e),buy:()=>{sellCar(e);}})):[{label:'Você não tem carro para vender',disabled:true}]}]};}
for(const id in DEALERS){SHOP_DEFS[id]=dealerDef(id);GREET[id]=['Seja bem-vindo! Fique à vontade.','Hoje tem condição especial!','Quer fazer um test-drive?'];}
const _openShopD=openShop;openShop=function(type){_openShopD(type);if(DEALERS[type]&&menu){const ms=dealerModels(type);showModel(dealerShow.type&&ms.includes(dealerShow.type)?dealerShow.type:ms[0]);renderShop();}};
const _closeShopD=closeShop;closeShop=function(){const t=menu&&menu.type;_closeShopD();if(DEALERS[t]&&dealerShow.car){if(vehicles.includes(dealerShow.car))removeVehicle(dealerShow.car);dealerShow.car=null;}};
// ---------- test-drive ----------
let testDrive=null;
function startTestDrive(id,type,color){const d=DEALERS[id];closeShop();if(player.car)exitCar();LIFE.tdUsed[type]=LIFE.day;
  const v=spawnVehicle({x:d.exit.x,z:d.exit.z,heading:d.exit.h,mode:'parked',type,color,fixed:true});v.testDrive=true;v.driver=false;enterCar(v);
  testDrive={id,v,t:120,start:{x:d.exit.x,z:d.exit.z}};showMsg('🏁 Test-drive: 2 minutos. Aproveite!');$('tdHud').style.display='block';}
function endTestDrive(reason){if(!testDrive)return;const d=DEALERS[testDrive.id],v=testDrive.v,dmg=v.dead||v.hp<v.maxHp*0.5;testDrive=null;$('tdHud').style.display='none';
  const f=$('fade');f.style.opacity=1;setTimeout(()=>{f.style.opacity=0;},700);
  if(player.car===v)exitCar();if(vehicles.includes(v))removeVehicle(v);const s=SHOPS_AT[Object.keys(DEALERS).find(k=>DEALERS[k]===d)];
  if(s){if(regionOf(s.x,s.z)!==curMap)setMap(regionOf(s.x,s.z));player.pos.set(s.x,groundY(s.x,s.z),s.z-(d.vila?-1:1)*1.2);player.vel.set(0,0,0);camInit=false;}
  if(dmg){money-=Math.min(money,200);showMsg('🏁 '+reason+' O carro voltou danificado: taxa de $200.');}else showMsg('🏁 '+reason+' Gostou? Fale com o vendedor.');}
function updateTestDrive(dt){if(!testDrive)return;const T_=testDrive,v=T_.v;T_.t-=dt;const m=Math.floor(Math.max(0,T_.t)/60),s=Math.floor(Math.max(0,T_.t)%60);
  $('tdHud').textContent='🏁 TEST-DRIVE '+carName(v.type)+' · '+m+':'+String(s).padStart(2,'0');
  if(!vehicles.includes(v)||v.dead||v.burn>0)endTestDrive('O carro do test-drive foi destruído.');else if(player.car!==v)endTestDrive('Você saiu do carro.');
  else if(T_.t<=0)endTestDrive('Tempo esgotado: o carro voltou para a loja.');else if(Math.hypot(v.pos.x-T_.start.x,v.pos.z-T_.start.z)>420||regionOf(v.pos.x,v.pos.z)!==regionOf(T_.start.x,T_.start.z))endTestDrive('Você foi longe demais.');}
// ---------- financiamento: parcelas diárias ----------
function updateLoans(){if(!LIFE.loans.length){LIFE.loanDay=LIFE.day;return;}if(LIFE.loanDay===LIFE.day)return;if(!LIFE.loanDay){LIFE.loanDay=LIFE.day;return;}LIFE.loanDay=LIFE.day;
  for(const l of LIFE.loans.slice()){if(money>=l.per){money-=l.per;l.left--;phoneMsg('Banco Santa Esperança','Parcela do '+l.model+' paga: $'+l.per+'. Faltam '+l.left+'.',5,'BANCO');}
    else{l.per=Math.round(l.per*1.1);phoneMsg('Banco Santa Esperança','Parcela do '+l.model+' em atraso! Nova parcela com multa: $'+l.per+'.',6,'BANCO');}
    if(l.left<=0){LIFE.loans=LIFE.loans.filter(x=>x!==l);phoneMsg('Banco Santa Esperança','Financiamento do '+l.model+' quitado. Parabéns!',6,'BANCO');}}}
// ---------- casa e celular: escolher qual carro trazer ----------
const _houseItems=SHOP_DEFS.house.tabs[0].items;
SHOP_DEFS.house.tabs[0].items=()=>{syncGarage();const base=_houseItems().filter(it=>!/Trazer meu carro/.test(it.label));
  return base.concat(LIFE.garage.length?LIFE.garage.map(e=>({label:'🚗 Trazer para a porta: '+garageLabel(e),price:null,tag:e.id===LIFE.garageActive&&myCar&&vehicles.includes(myCar)?'NA RUA':'',buy:()=>{if(setActiveCar(e,houseSpot())){showMsg('🚗 '+carName(e.type)+' na porta!');closeShop();}}})):[{label:'🚗 Sua garagem está vazia',disabled:true}]);};
function garageToHere(e){const s=typeof curbNear==='function'?curbNear(focusPos()):null;if(!s){showMsg('Sem vaga por perto.');return;}if(setActiveCar(e,s)){showMsg('🚗 '+carName(e.type)+' entregue a '+Math.round(focusDist(s.x,s.z))+' m');if(typeof setGps==='function')setGps({x:s.x,z:s.z,name:'Seu '+carName(e.type),map:curMap});}}
// ---------- integração ----------
function updateDealers(dt){updateTestDrive(dt);updateLoans();}
const _installLifeD=installLife;installLife=function(){_installLifeD();placeDisplayCars();for(const id in DEALERS)SHOP_ICON[id]='🚘';};
