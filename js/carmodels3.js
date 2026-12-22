'use strict';
// =====================================================================================
//  CARROS ESTILO BLOCO (pedido do Jerônimo, com fotos de referência de mods de carro
//  feitos em blocos): carroceria montada só com caixas de cantos vivos, capô em degraus,
//  caixas de roda retas, para-lamas em bloco e todos os detalhes (faróis, grade, lanternas,
//  rodas, pneus) desenhados em TEXTURA DE PIXEL. Marcas e nomes continuam fictícios.
//  Devolve as mesmas peças do modelo anterior (porta, volante, setas, limpadores...).
// =====================================================================================
// L comprimento, W largura, R raio do pneu, tw largura do pneu, fa/ra eixos (z; frente é negativo), clr soleira,
// nose topo da frente, belt linha da janela, ws/wt base e topo do para-brisa, top teto, rr fim do teto, rw base do
// vidro traseiro, deck tampa do porta-malas; kind: hatch | sedan | coupe | suv | pick
// head/grille/tail/rim: estilos desenhados em pixel; bump: para-choque 'trim' (plástico) ou 'body' (cor do carro)
const BLK={
  popular:{L:3.72,W:1.64,R:0.31,tw:0.2,fa:-1.2,ra:1.17,clr:0.2,nose:0.72,belt:0.93,ws:-0.66,wt:0.02,top:1.47,rr:1.62,rw:1.8,kind:'hatch',head:'rect',grille:'uno',tail:'block',rim:'steel',bump:'trim',doors:2},
  mini:{L:3.58,W:1.63,R:0.3,tw:0.2,fa:-1.13,ra:1.18,clr:0.22,nose:0.76,belt:0.96,ws:-0.78,wt:-0.06,top:1.53,rr:1.47,rw:1.72,kind:'hatch',head:'round',grille:'smile',tail:'round',rim:'spoke5',bump:'body',flares:1},
  hatch:{L:4.0,W:1.72,R:0.32,tw:0.21,fa:-1.26,ra:1.28,clr:0.21,nose:0.7,belt:0.95,ws:-0.78,wt:0.14,top:1.47,rr:1.42,rw:1.86,kind:'hatch',head:'slim',grille:'mesh',tail:'block',rim:'spoke5',bump:'body'},
  compact:{L:4.45,W:1.74,R:0.32,tw:0.21,fa:-1.36,ra:1.26,clr:0.21,nose:0.7,belt:0.95,ws:-0.84,wt:0.04,top:1.45,rr:0.98,rw:1.56,deck:0.99,kind:'sedan',head:'rect',grille:'bars',tail:'block',rim:'steel',bump:'trim'},
  sedan:{L:4.66,W:1.8,R:0.33,tw:0.22,fa:-1.42,ra:1.32,clr:0.2,nose:0.7,belt:0.96,ws:-0.92,wt:0.04,top:1.44,rr:1.02,rw:1.66,deck:1.01,kind:'sedan',head:'slim',grille:'bars',tail:'block',rim:'spoke5',bump:'body'},
  police:{L:4.66,W:1.8,R:0.33,tw:0.22,fa:-1.42,ra:1.32,clr:0.2,nose:0.72,belt:0.96,ws:-0.92,wt:0.04,top:1.44,rr:1.02,rw:1.66,deck:1.01,kind:'sedan',head:'rect',grille:'bars',tail:'block',rim:'steel',rimCol:0x2a2a2c,bump:'trim',push:1},
  ev:{L:4.8,W:1.88,R:0.34,tw:0.23,fa:-1.46,ra:1.46,clr:0.18,nose:0.62,belt:0.92,ws:-0.98,wt:0.1,top:1.42,rr:0.82,rw:2.02,deck:0.97,kind:'sedan',head:'led',grille:'closed',tail:'bar',rim:'aero',rimCol:0x34363a,bump:'body',ev:1},
  ev_hatch:{L:4.15,W:1.77,R:0.32,tw:0.22,fa:-1.3,ra:1.4,clr:0.2,nose:0.7,belt:0.98,ws:-0.86,wt:0.1,top:1.57,rr:1.55,rw:1.93,kind:'hatch',head:'led',grille:'closed',tail:'bar',rim:'aero',rimCol:0x34363a,bump:'body',ev:1,two:0x2a2c30},
  suv:{L:4.8,W:1.9,R:0.4,tw:0.27,fa:-1.42,ra:1.42,clr:0.36,nose:1.06,belt:1.27,ws:-1.0,wt:-0.36,top:1.95,rr:2.18,rw:2.3,kind:'suv',head:'twin',grille:'mesh',tail:'tall',rim:'offroad',bump:'body',flares:1,rails:1,step:1},
  pickup:{L:5.3,W:1.86,R:0.39,tw:0.27,fa:-1.78,ra:1.34,clr:0.35,nose:1.06,belt:1.23,ws:-1.16,wt:-0.46,top:1.85,rr:0.52,rw:0.6,kind:'pick',head:'rect',grille:'big',tail:'tall',rim:'offroad',bump:'trim',flares:1},
  utility:{L:4.45,W:1.73,R:0.32,tw:0.21,fa:-1.36,ra:1.38,clr:0.24,nose:0.8,belt:1.0,ws:-0.86,wt:-0.12,top:1.5,rr:0.44,rw:0.5,kind:'pick',head:'rect',grille:'bars',tail:'block',rim:'steel',bump:'trim',doors:2},
  sports:{L:4.5,W:1.96,R:0.34,tw:0.26,fa:-1.38,ra:1.33,clr:0.16,nose:0.54,belt:0.8,ws:-0.6,wt:0.2,top:1.28,rr:0.95,rw:1.82,deck:0.88,kind:'coupe',head:'slim',grille:'mesh',tail:'round',rim:'bbs',rimCol:0xd4af37,bump:'body',wing:1,scoop:1,doors:2},
  muscle:{L:4.75,W:1.96,R:0.35,tw:0.26,fa:-1.5,ra:1.4,clr:0.2,nose:0.76,belt:0.93,ws:-0.34,wt:0.3,top:1.32,rr:1.05,rw:1.55,deck:0.96,kind:'sedan',head:'quad',grille:'black',tail:'wide',rim:'spoke5',bump:'trim',scoop:1,stripes:1,doors:2},
};
BLK.taxi=BLK.sedan;
Object.assign(BLK,{
  fusca:{L:4.05,W:1.58,R:0.33,tw:0.18,fa:-1.2,ra:1.2,clr:0.3,nose:0.7,belt:0.95,ws:-0.6,wt:-0.08,top:1.5,rr:0.72,rw:1.36,deck:0.84,kind:'sedan',head:'round',grille:'closed',tail:'round',rim:'steel',rimCol:0xdfe2e5,bump:'chrome',beetle:1,step:1,doors:2},
  kombi:{L:4.5,W:1.86,R:0.33,tw:0.2,fa:-1.25,ra:1.2,clr:0.3,nose:1.02,belt:1.12,ws:-2.02,wt:-1.92,top:1.98,rr:2.12,rw:2.2,kind:'hatch',head:'round',grille:'closed',tail:'round',rim:'steel',rimCol:0xdfe2e5,bump:'chrome',two:0xf4f2ec,van:1,doors:2},
  van:{L:5.3,W:2.0,R:0.36,tw:0.24,fa:-1.75,ra:1.6,clr:0.32,nose:0.95,belt:1.15,ws:-1.85,wt:-1.28,top:2.3,rr:2.56,rw:2.62,kind:'hatch',head:'rect',grille:'bars',tail:'tall',rim:'steel',bump:'trim',van:1,cargo:1,doors:2}});
BLK.ambulance=Object.assign({},BLK.van,{grille:'mesh'});
// ---------------------------------------------------------------- texturas em pixel
const PXT={};
function pxTex(key,w,h,draw){return PXT[key]||(PXT[key]=canvasTex(w,h,draw));}
const pr=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
function pcirc(g,cx,cy,r,c){g.fillStyle=c;for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(Math.hypot(x+0.5-cx,y+0.5-cy)<=r)g.fillRect(x,y,1,1);}
const HEAD_ART={
  rect:g=>{pr(g,'#9ea4aa',0,0,16,8);pr(g,'#eef2f6',1,1,14,6);for(let x=2;x<10;x+=3)pr(g,'#d2dbe6',x,2,2,4);pr(g,'#ffffff',10,2,3,4);pr(g,'#e89a1a',13,1,2,6);},
  slim:g=>{pr(g,'#15161a',0,0,16,8);pr(g,'#ffffff',1,1,14,1);pr(g,'#4a4f56',2,3,5,4);pr(g,'#eaf2ff',3,4,3,2);pr(g,'#dfe5ec',8,3,5,3);pr(g,'#e89a1a',13,5,2,2);},
  twin:g=>{pr(g,'#1d1f23',0,0,16,8);pcirc(g,4.5,4,3.4,'#ffffff');pcirc(g,4.5,4,2.4,'#aeb6c0');pcirc(g,4.5,4,1.3,'#f4f8ff');pcirc(g,11.5,4,3,'#c4cad0');pcirc(g,11.5,4,1.8,'#f4f8ff');pr(g,'#e89a1a',14,6,2,2);},
  round:g=>{pr(g,'#2a2c30',0,0,16,8);pcirc(g,8,4,3.8,'#c8ced4');pcirc(g,8,4,2.8,'#f2f6fa');pcirc(g,8,4,1.2,'#ffffff');},
  quad:g=>{pr(g,'#b8bec4',0,0,16,8);pr(g,'#2a2c30',0,1,16,6);pcirc(g,4,4,2.8,'#f2f6fa');pcirc(g,12,4,2.8,'#f2f6fa');pcirc(g,4,4,1,'#fff');pcirc(g,12,4,1,'#fff');},
  led:g=>{pr(g,'#121316',0,0,16,8);pr(g,'#ffffff',0,2,16,2);pr(g,'#cfe0ff',3,5,6,2);}
};
const GRILLE_ART={
  bars:g=>{pr(g,'#141416',0,0,32,12);pr(g,'#8e949a',0,0,32,1);pr(g,'#8e949a',0,11,32,1);for(const y of[3,6,9])pr(g,'#c4c9ce',1,y,30,1);},
  mesh:g=>{pr(g,'#0e0f11',0,0,32,12);for(let y=1;y<11;y+=2)for(let x=(y%4===1?1:2);x<31;x+=2)pr(g,'#3c4046',x,y,1,1);pr(g,'#9aa0a6',0,0,32,1);pr(g,'#9aa0a6',0,11,32,1);},
  big:g=>{pr(g,'#c8cdd2',0,0,32,12);pr(g,'#141518',2,2,28,8);for(const y of[4,7])pr(g,'#d4d9de',2,y,28,2);pr(g,'#d4d9de',15,2,2,8);},
  uno:g=>{pr(g,'#1a1b1d',0,0,32,12);for(const y of[2,5,8])pr(g,'#3a3c40',2,y,28,2);pr(g,'#b0b6bc',0,5,32,2);},
  black:g=>{pr(g,'#0a0a0b',0,0,32,12);for(let x=1;x<32;x+=2)pr(g,'#25262a',x,1,1,10);pr(g,'#55595e',0,0,32,1);},
  smile:g=>{pr(g,'#101114',0,0,32,12);for(let y=2;y<10;y+=2)for(let x=(y%4?3:2);x<30;x+=2)pr(g,'#34383e',x,y,1,1);g.clearRect(0,0,2,12);g.clearRect(30,0,2,12);g.clearRect(0,0,4,2);g.clearRect(28,0,4,2);g.clearRect(0,10,4,2);g.clearRect(28,10,4,2);},
  intake:g=>{pr(g,'#121315',0,0,32,6);for(let y=1;y<5;y+=2)for(let x=(y%4===1?1:2);x<31;x+=2)pr(g,'#2e3136',x,y,1,1);}
};
const TAIL_ART={
  block:g=>{pr(g,'#4a0808',0,0,16,8);pr(g,'#c81c18',1,1,14,6);pr(g,'#ff4a3a',2,2,8,2);pr(g,'#eeeeee',10,2,4,3);pr(g,'#e8901a',2,5,5,2);},
  round:g=>{pr(g,'#1a1a1c',0,0,16,8);pcirc(g,4,4,3.2,'#d01e1a');pcirc(g,12,4,3.2,'#d01e1a');pcirc(g,4,4,1.4,'#ff6050');pcirc(g,12,4,1.4,'#ff6050');},
  bar:g=>{pr(g,'#3a0606',0,0,16,8);pr(g,'#ff2a20',0,3,16,2);pr(g,'#ff8070',0,3,16,1);},
  tall:g=>{pr(g,'#3a0606',0,0,16,8);pr(g,'#c81c18',1,1,14,6);pr(g,'#ff5040',2,1,12,2);pr(g,'#eeeeee',2,4,12,1);pr(g,'#e8901a',2,6,12,1);},
  wide:g=>{pr(g,'#1a1a1c',0,0,16,8);for(let x=1;x<16;x+=5)pr(g,'#c81c18',x,2,4,4);pr(g,'#ff6050',1,2,14,1);}
};
const RIM_DRAW={   // devolve a cor do pixel na zona entre a calota e o aro (r de 3.2 a 12.8 em 32px)
  steel:(r,a)=>{for(let k=0;k<6;k++){const ha=k*Math.PI/3,hx=Math.cos(ha)*8.3,hy=Math.sin(ha)*8.3;if(Math.hypot(Math.cos(a)*r-hx,Math.sin(a)*r-hy)<1.9)return'#121212';}
    return r<4.6&&r>3.9?'#8a9096':r>11.5?'#aeb3b8':'#cdd1d5';},
  spoke5:(r,a)=>{const d=Math.abs(Math.sin(((a+Math.PI*2)%(Math.PI*2/5))-Math.PI/5))*r;return Math.abs(((a+20)%(Math.PI*2/5))-Math.PI/5)*r<1.7+(12.8-r)*0.13?'#e2e4e6':'#111111';},
  bbs:(r,a)=>{if(r>11.6)return'#d8dadc';const n=10,t=((a+20)%(Math.PI*2/n))/(Math.PI*2/n),u=((a+20+r*0.09)%(Math.PI*2/n))/(Math.PI*2/n),v=((a+20-r*0.09)%(Math.PI*2/n))/(Math.PI*2/n);
    return t<0.18||u<0.12||v<0.12?'#e4e6e8':'#141414';},
  offroad:(r,a)=>{if(r>10.8)return'#c6cacd';if(r<5)return Math.round(a*3/Math.PI*2)%2?'#babec2':'#9ea3a8';return Math.abs(((a+20)%(Math.PI/3))-Math.PI/6)*r<2.6?'#d6d9dc':'#101010';},
  aero:(r,a)=>{const f=((a/(Math.PI*2))*5+r*0.045+10)%1;return r>6&&r<12.2&&f<0.22?'#121314':'#cfd3d7';}
};
function rimTex(style){return pxTex('rim:'+style,32,32,g=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++){const dx=x+0.5-16,dy=y+0.5-16,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);let c=null;
  if(r>15.6)continue;if(r>13.8)c='#eef0f2';else if(r>12.8)c='#8e949a';else if(r<1.6)c='#7a8086';else if(r<3.2)c='#c8ccd0';else c=RIM_DRAW[style](r,a);g.fillStyle=c;g.fillRect(x,y,1,1);}});}
const TREAD_TEX=pxTex('tread',8,8,g=>{pr(g,'#1b1b1c',0,0,8,8);for(let y=0;y<8;y+=2)pr(g,'#0d0d0e',(y%4)?1:4,y,3,1);pr(g,'#0d0d0e',0,0,1,8);pr(g,'#0d0d0e',7,0,1,8);});
const SIDEWALL_TEX=pxTex('sidewall',32,32,g=>{pr(g,'#18181a',0,0,32,32);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const r=Math.hypot(x+0.5-16,y+0.5-16),a=Math.atan2(y-16,x-16);
  if(r>13&&r<14.6&&Math.floor((a+4)*5)%3===0)pr(g,'#3a3a3d',x,y,1,1);else if(r>15)pr(g,'#101011',x,y,1,1);}});
const TREAD_MAT=new THREE.MeshLambertMaterial({map:TREAD_TEX}),SIDEWALL_MAT=new THREE.MeshLambertMaterial({map:SIDEWALL_TEX});
const BUMP_MAT=M(0x232426),SKIRT_MAT=M(0x18191b);
const BLK_HEAD_MATS=[],BLK_TAIL_MATS=[],pxMatCache={};
function lightMat(kind,style){const k=kind+':'+style;if(pxMatCache[k])return pxMatCache[k];
  const t=kind==='h'?pxTex('h:'+style,16,8,HEAD_ART[style]):pxTex('t:'+style,16,8,TAIL_ART[style]);
  const m=new THREE.MeshLambertMaterial({map:t,emissive:kind==='h'?0xfff4dc:0xff3020,emissiveMap:t,emissiveIntensity:kind==='h'?0.5:0.8});(kind==='h'?BLK_HEAD_MATS:BLK_TAIL_MATS).push(m);return pxMatCache[k]=m;}
function grilleMat(style){const k='g:'+style;return pxMatCache[k]||(pxMatCache[k]=new THREE.MeshLambertMaterial({map:pxTex(k,32,style==='intake'?6:12,GRILLE_ART[style]),transparent:style==='smile',alphaTest:style==='smile'?0.5:0}));}
function rimMat(style,color){const k='r:'+style+':'+color;return pxMatCache[k]||(pxMatCache[k]=new THREE.MeshLambertMaterial({map:rimTex(style),color,alphaTest:0.5}));}
// ---------------------------------------------------------------- montagem
const blkGeo={};
// Piloto de renderização: agrupa apenas a lataria rígida e opaca com o
// mesmo material e flags. Não altera os triângulos, UVs, portas ou peças
// deformáveis. O modo off conserva a implementação original para QA/rollback.
const blocosLatariaBatch=new Map();
const blocoBatchAtivo=new URLSearchParams(location.search).get('car-batch')!=='off';
function agruparLatariaBloco(type,bg,det,bodyMeshes,dm){
  if(!blocoBatchAtivo)return [];
  // Three r128 usa Math.random para UUIDs. As malhas novas não podem
  // consumir PRNG da simulação (rotas, população, missões). Escopo síncrono.
  const simRandom=Math.random,uuidRandom=new Uint32Array(1);
  Math.random=()=>{crypto.getRandomValues(uuidRandom);return uuidRandom[0]/4294967296;};
  try{return agruparLatariaBlocoInterno(type,bg,det,bodyMeshes,dm);}
  finally{Math.random=simRandom;}
}
function agruparLatariaBlocoInterno(type,bg,det,bodyMeshes,dm){
  const movable=new Set([dm.hood,dm.bf,dm.br,...dm.heads,...dm.tails]),baked=[];
  for(const parent of [bg,det]){
    const buckets=new Map();
    for(const mesh of bodyMeshes){
      if(mesh.parent!==parent||movable.has(mesh)||mesh.children.length||!mesh.visible||
         mesh.geometry.type!=='BoxGeometry'||Array.isArray(mesh.material)||mesh.material.transparent||
         mesh.scale.x<=0||mesh.scale.y<=0||mesh.scale.z<=0||mesh.renderOrder!==0)continue;
      const k=mesh.material.id+'|'+mesh.castShadow+'|'+mesh.receiveShadow;
      const list=buckets.get(k)||[];list.push(mesh);buckets.set(k,list);
    }
    for(const list of buckets.values()){
      if(list.length<2)continue;
      // G() compartilha as geometrias; a chave não depende de cor ou pintura.
      list.forEach(m=>m.updateMatrix());
      const key=type+'|'+list.map(m=>m.geometry.id+':'+m.matrix.elements.join(',')).join(';');
      let geo=blocosLatariaBatch.get(key);
      if(!geo){
        let pos=[],norm=[],uv=[],idx=[],offset=0;
        for(const m of list){
          const part=m.geometry.clone().applyMatrix4(m.matrix);
          pos.push(...part.attributes.position.array);norm.push(...part.attributes.normal.array);uv.push(...part.attributes.uv.array);
          if(part.index)for(const i of part.index.array)idx.push(offset+i);
          else for(let i=0;i<part.attributes.position.count;i++)idx.push(offset+i);
          offset+=part.attributes.position.count;part.dispose();
        }
        geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geo.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geo.setIndex(idx);geo.computeBoundingBox();geo.computeBoundingSphere();
        blocosLatariaBatch.set(key,geo);
      }
      const batch=new THREE.Mesh(geo,list[0].material);batch.castShadow=list[0].castShadow;batch.receiveShadow=list[0].receiveShadow;
      batch.userData.latariaBatch=list.length;
      // As peças originais continuam com coordenadas/referências exatas para
      // raycast e cobertura; apenas deixam de ser renderizadas em separado.
      for(const m of list)m.visible=false;
      parent.add(batch);baked.push(batch);
    }
  }
  return baked;
}
function unirTampasPneuBloco(geo){
  if(!blocoBatchAtivo)return geo;
  const a=geo.groups[1],b=geo.groups[2];
  // As duas tampas do cilindro usam SIDEWALL_MAT e são contíguas.
  if(a&&b&&a.start+a.count===b.start){a.count+=b.count;geo.groups.splice(2,1);}
  return geo;
}

function makeBlock(type,color){const S=BLK[type],cat=CATALOG[type]||CATALOG.sedan;
  const g=new THREE.Group(),bg=new THREE.Group(),det=new THREE.Group();g.add(bg);bg.add(det);const body=M(color),bodyMeshes=[];
  const {L,W,R,tw,fa,ra,clr,nose,belt,ws,wt,top,rr,rw}=S,hw=W/2,f=-L/2,r=L/2,Wg=W-(S.kind==='suv'?0.12:0.18);
  const rearTop=S.kind==='sedan'||S.kind==='coupe'?S.deck:belt,ar=R+0.07,archY=R+ar*0.92,bumpM=S.bump==='body'?body:S.bump==='chrome'?CHROME:BUMP_MAT;
  const add=(w,h,d,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(G(+w.toFixed(3),+h.toFixed(3),+d.toFixed(3)),m);me.position.set(x,y,z);me.castShadow=!!cast;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  const mesh=(geo,m,x,y,z,par,cast)=>{const me=new THREE.Mesh(geo,m);me.position.set(x||0,y||0,z||0);me.castShadow=!!cast;(par||bg).add(me);if(m===body)bodyMeshes.push(me);return me;};
  const slab=(z1,y1,z2,y2,w,t,m,par,x)=>{const dz=z2-z1,dy=y2-y1,len=Math.hypot(dz,dy);const me=add(w,t,len,m,x||0,(y1+y2)/2,(z1+z2)/2,par,m===body);me.rotation.x=Math.atan2(-dy,dz);return me;};
  const plane=(w,h,m,x,y,z,ry,par)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);me.position.set(x,y,z);me.rotation.y=ry||0;(par||det).add(me);rememberVehicleRender(g,me.geometry);return me;};
  let G0=blkGeo[type];
  if(!G0){const bz0=wt+(rr-wt)*(S.kind==='pick'?0.98:S.doors===2?0.7:0.46),cz=S.cargo?ws+1.25:0;
    const side=S.cargo?[[ws+0.1,belt+0.03],[wt+0.04,top-0.05],[cz,top-0.05],[cz,belt+0.03]]:[[ws+0.1,belt+0.03],[wt+0.04,top-0.05],[rr-0.04,top-0.05],[rw-0.08,rearTop+0.03]];
    const bz=S.cargo?cz+0.02:S.van?ws+1.2:wt+(rr-wt)*(S.kind==='pick'?0.98:S.doors===2?0.7:0.46),doorZ0=ws+0.08,doorZ1=S.kind==='pick'?rw-0.04:bz;
    G0=blkGeo[type]={side:sideGeo(side,0.02),bz,bz0,doorZ0,doorZ1,
      doorGlass:sideGeo([[ws+0.1-doorZ0,belt+0.03],[wt+0.04-doorZ0,top-0.05],[Math.min(bz,doorZ1)-doorZ0-0.03,top-0.05],[Math.min(bz,doorZ1)-doorZ0-0.03,belt+0.03]],0.025),
      tire:unirTampasPneuBloco(new THREE.CylinderGeometry(R,R,tw,12).rotateZ(Math.PI/2)),rimP:new THREE.PlaneGeometry(R*1.46,R*1.46).rotateY(Math.PI/2),rimN:new THREE.PlaneGeometry(R*1.46,R*1.46).rotateY(-Math.PI/2)};}
  // ---- carroceria de baixo em blocos, com as caixas de roda recortadas em retângulo ----
  const arches=[[fa-ar,fa+ar],[ra-ar,ra+ar]];
  const zone=(z0,z1,yTop,w)=>{let cur=z0;const cuts=arches.filter(a=>a[1]>z0&&a[0]<z1).sort((a,b)=>a[0]-b[0]);
    const piece=(a,b,y0)=>{if(b-a>0.01&&yTop-y0>0.01)add(w||W,yTop-y0,b-a,body,0,(y0+yTop)/2,(a+b)/2,bg,true);};
    for(const c of cuts){piece(cur,Math.max(cur,c[0]),clr);piece(Math.max(cur,c[0]),Math.min(z1,c[1]),archY);cur=Math.min(z1,c[1]);}piece(cur,z1,clr);};
  zone(f+0.02,ws,nose);
  if(S.kind==='sedan'||S.kind==='coupe'){zone(ws,rw,belt);zone(rw,r-0.02,rearTop);}else zone(ws,r-0.02,belt);
  // capô: bloco inclinado (como as peças giradas dos mods) apoiado na frente reta
  const hz0=f+0.1,hoodY=z=>nose+(belt-nose)*clamp((z-hz0)/(ws-hz0),0,1),ht=belt-nose+0.06;
  const dm={heads:[],tails:[]};{const me=slab(hz0,nose-ht/2,ws,belt-ht/2,W-0.02,ht,body);me.castShadow=true;dm.hood=me;}
  if(S.scoop)add(0.5,0.08,0.6,S.kind==='coupe'?TRIM:body,0,hoodY(ws-0.55)+0.03,ws-0.55,bg,true);
  // tampa traseira do hatch em degrau (caimento do vidro em bloco)
  if(S.kind==='hatch'||S.kind==='suv')add(W-0.04,0.05,0.18,body,0,belt+0.025,r-0.11,bg,true);
  // ---- estufa: para-brisa, vidro traseiro, teto, colunas e vidros laterais ----
  const roofM=S.two?M(S.two):body,rearGlassTo=S.kind==='pick'?belt:rearTop;
  slab(ws+0.02,belt+0.01,wt,top-0.02,Wg-0.08,0.04,GLASS_MAT);if(!S.cargo)slab(rr,top-0.02,rw,rearGlassTo+0.02,Wg-0.1,0.04,S.kind==='suv'?GLASS_DARK:GLASS_MAT);
  if(S.cargo)add(Wg+0.01,top-belt-0.02,r-0.04-(G0.bz+0.06),body,0,(belt+top)/2,(G0.bz+0.06+r-0.04)/2,bg,true);
  if(S.van&&!S.cargo)for(let z=G0.bz+0.75;z<rr-0.3;z+=0.75)for(const s2 of[-1,1])add(0.07,top-belt-0.02,0.08,S.two?M(S.two):body,s2*(Wg/2-0.02),(belt+top)/2,z);
  const roof=add(Wg,0.08,rr-wt+0.06,roofM,0,top+0.01,(wt+rr)/2,bg,true);if(roofM!==body)bodyMeshes.splice(bodyMeshes.indexOf(roof),1);
  for(const s of[-1,1]){const x=s*(Wg/2-0.02);slab(ws+0.02,belt,wt,top,0.08,0.08,roofM,bg,x);slab(rr,top,rw,rearGlassTo,0.1,0.08,roofM,bg,x);
    add(0.09,top-belt-0.02,0.1,roofM,x,(belt+top)/2,G0.bz);add(0.06,0.06,rr-wt,roofM,x,top-0.02,(wt+rr)/2);}
  if(S.beetle){add(Wg-0.3,0.07,rr-wt-0.28,roofM,0,top+0.08,(wt+rr)/2,bg,true);add(Wg-0.7,0.05,rr-wt-0.6,roofM,0,top+0.13,(wt+rr)/2,bg,true);}
  mesh(G0.side,GLASS_MAT,Wg/2+0.005,0,0);const sideL=mesh(G0.side,GLASS_MAT,-Wg/2-0.005,0,0);
  add(Wg+0.02,0.04,rw-ws,TRIM,0,belt+0.012,(ws+rw)/2,det);
  // ---- porta do motorista (abre) com o vidro ----
  const door=new THREE.Group();door.position.set(-hw-0.012,0,G0.doorZ0);bg.add(door);const dl=G0.doorZ1-G0.doorZ0-0.02;
  add(0.035,belt-clr-0.08,dl,body,0,(belt+clr+0.08)/2,dl/2,door);mesh(G0.doorGlass,GLASS_MAT,hw-Wg/2+0.01,0,0,door);
  add(0.03,0.035,0.17,CHROME,-0.025,belt-0.13,dl-0.22,door);
  // ---- caçamba (picapes) com capota preta e laterais ----
  if(S.kind==='pick'){add(Wg-0.04,0.03,r-rw-0.16,M(0x1a1a1a),0,belt+0.02,(rw+r)/2-0.04,bg,true);for(const s of[-1,1])add(0.06,0.1,r-rw-0.1,TRIM,s*(hw-0.05),belt+0.03,(rw+r)/2,det);}
  // ---- para-lamas em bloco, soleiras, bagageiro, estepe ----
  for(const s of[-1,1]){const x=s*(hw+0.012);
    add(0.025,0.08,ra-ar-(fa+ar)-0.02,SKIRT_MAT,x,clr+0.04,(fa+ra)/2,det);
    if(S.flares)for(const z of[fa,ra]){add(0.06,0.08,ar*2+0.1,TRIM,s*(hw+0.025),archY+0.03,z,det);for(const e of[-1,1])add(0.06,archY-clr,0.07,TRIM,s*(hw+0.025),(archY+clr)/2,z+e*(ar+0.02),det);}
    if(S.beetle)for(const z of[fa,ra]){add(0.14,0.2,ar*2+0.22,body,s*(hw+0.06),archY+0.05,z,bg,true);add(0.12,0.12,ar*2+0.05,body,s*(hw+0.05),archY+0.2,z,bg,true);for(const e of[-1,1])add(0.14,archY-clr-0.12,0.12,body,s*(hw+0.06),(archY+clr+0.12)/2,z+e*(ar+0.05),bg,true);}}
  if(S.rails)for(const s of[-1,1]){add(0.05,0.07,rr-wt-0.3,M(0x2a2a2a),s*(Wg/2-0.12),top+0.1,(wt+rr)/2,det);for(const z of[wt+0.2,rr-0.2])add(0.05,0.09,0.05,M(0x2a2a2a),s*(Wg/2-0.12),top+0.07,z,det);}
  if(S.step)for(const s of[-1,1])add(0.12,0.05,ra-ar-(fa+ar)-0.1,M(0x2e2f31),s*(hw+0.06),clr+0.02,(fa+ra)/2,det);
  // ---- rodas: pneu de 12 faces com banda de rodagem em pixel e roda desenhada ----
  const rimM=rimMat(S.rim,S.rimCol||0xc8ccd0),wheels=[],wx=hw-tw/2-0.02;
  [[-wx,fa],[wx,fa],[-wx,ra],[wx,ra]].forEach(p=>{const pv=new THREE.Group();pv.position.set(p[0],R,p[1]);g.add(pv);
    const w=new THREE.Mesh(G0.tire,[TREAD_MAT,SIDEWALL_MAT,SIDEWALL_MAT]);w.castShadow=true;pv.add(w);
    const out=new THREE.Mesh(p[0]>0?G0.rimP:G0.rimN,rimM);out.position.x=(p[0]>0?1:-1)*(tw/2+0.004);w.add(out);
    const inn=new THREE.Mesh(p[0]>0?G0.rimN:G0.rimP,rimM);inn.position.x=(p[0]>0?-1:1)*(tw/2+0.004);w.add(inn);wheels.push({pv,w});});
  // ---- frente: para-choque, grade, faróis, entradas de ar e faróis de neblina (texturas) ----
  const fz=f+0.02-0.006,bumpTop=clr+0.26,faceH=nose-bumpTop;
  dm.bf=add(W+0.02,0.24,0.16,bumpM,0,clr+0.14,f+0.04,bg,true);
  const hh=clamp(faceH*0.42,0.1,0.2),hy=nose-hh/2-0.05,hlw={rect:0.42,slim:0.44,twin:0.46,round:0.24,quad:0.4,led:0.3}[S.head];
  const HM=lightMat('h',S.head);for(const s of[-1,1]){const hl=plane(hlw,hh,HM,s*(hw-hlw/2-0.07),hy,fz,Math.PI);hl.scale.x=s;dm.heads.push(hl);}
  if(S.head==='led')plane(W-0.5,0.035,lightMat('h','led'),0,nose-0.04,fz-0.001,Math.PI);
  if(S.grille!=='closed'){const gw=S.grille==='black'?W-0.14:S.grille==='big'?W-2*hlw-0.2:W-2*hlw-0.26,gh=S.grille==='big'?Math.min(faceH-0.06,0.38):S.grille==='smile'?0.13:Math.min(0.17,faceH*0.55);
    plane(gw,gh,grilleMat(S.grille),0,S.grille==='big'?bumpTop+faceH/2-0.02:hy-0.01,fz+(S.grille==='black'?0.003:0),Math.PI);}
  for(const s of[-1,1]){plane(0.36,0.09,grilleMat('intake'),s*(hw-0.38),clr+0.13,f-0.041,Math.PI);
    const fog=plane(0.1,0.06,lightMat('h','round'),s*(hw-0.38),clr+0.13,f-0.043,Math.PI);fog.visible=S.kind==='suv'||S.kind==='pick'||S.head==='slim';}
  if(S.push){for(const s of[-1,1])add(0.06,0.42,0.06,TRIM,s*0.42,clr+0.32,f-0.14,det);add(0.96,0.06,0.06,TRIM,0,clr+0.46,f-0.14,det);add(0.96,0.06,0.06,TRIM,0,clr+0.24,f-0.14,det);}
  // ---- traseira ----
  const rz=r-0.02+0.006,tY=rearTop-0.16,TM=lightMat('t',S.tail);
  dm.br=add(W+0.02,0.24,0.16,bumpM,0,clr+0.16,r-0.04,bg,true);
  if(S.tail==='bar')dm.tails.push(plane(W-0.12,0.1,TM,0,tY+0.04,rz,0));
  else if(S.tail==='tall')for(const s of[-1,1]){const t=plane(0.16,0.44,TM,s*(hw-0.1),belt-0.2,rz,0);dm.tails.push(t);}
  else if(S.tail==='wide')dm.tails.push(plane(W-0.3,0.14,TM,0,tY,rz,0));
  else for(const s of[-1,1]){const t=plane(0.42,0.17,TM,s*(hw-0.26),tY,rz,0);t.scale.x=-s;dm.tails.push(t);}
  const indMatL=M(0x553300,'paint',{emissive:AMBER,emissiveIntensity:0}),indMatR=M(0x553300,'paint',{emissive:AMBER,emissiveIntensity:0});
  for(const z of[f+0.01,r-0.01]){add(0.09,0.06,0.04,indMatL,-hw+0.08,(z<0?clr+0.3:tY-0.12),z,det);add(0.09,0.06,0.04,indMatR,hw-0.08,(z<0?clr+0.3:tY-0.12),z,det);}
  const plate=new THREE.MeshBasicMaterial({map:PLATES[Math.floor(Math.random()*PLATES.length)]});
  const pf=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.16),plate);pf.position.set(0,clr+0.15,f-0.045);pf.rotation.y=Math.PI;det.add(pf);
  const prr=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.16),plate);prr.position.set(0,S.kind==='pick'?clr+0.16:clr+0.44,S.kind==='pick'?r+0.045:rz+0.002);det.add(prr);
  const em=new THREE.Mesh(new THREE.PlaneGeometry(0.13,0.13),EMBLEMS[cat.maker]||EMBLEMS.uniao);em.position.set(0,S.grille==='big'?bumpTop+faceH/2:hy,fz-0.004);em.rotation.y=Math.PI;det.add(em);
  rememberVehicleRender(g,pf.geometry,prr.geometry,em.geometry,plate);
  const em2=em.clone();em2.position.set(0,tY+0.13,rz+0.003);em2.rotation.y=0;det.add(em2);
  // ---- laterais: frisos das portas, maçanetas, retrovisores, seta lateral, faixas ----
  const dz2=S.doors===2||S.kind==='pick'?null:Math.min(rw-0.25,G0.bz+1.0);
  for(const s of[-1,1]){const x=s*(hw+0.004);
    add(0.2,0.12,0.1,body,s*(hw+0.08),belt+0.07,ws+0.16,det);add(0.02,0.09,0.08,M(0x9ab0c0,'paint'),s*(hw+0.08),belt+0.07,ws+0.1,det);
    for(const z of[G0.doorZ0,G0.bz+0.02].concat(dz2?[dz2]:[]))add(0.012,belt-clr-0.14,0.018,TRIM,x,(belt+clr)/2+0.02,z,det);
    if(dz2)add(0.025,0.035,0.15,CHROME,x+s*0.006,belt-0.13,dz2-0.22,det);
    if(s>0)add(0.025,0.035,0.17,CHROME,x+s*0.006,belt-0.13,G0.doorZ1-0.24,det);
    add(0.012,0.04,0.09,M(0x553300,'paint',{emissive:AMBER,emissiveIntensity:0.25}),x,clr+0.36,fa+ar+0.12,det);
    if(S.stripes)add(0.012,0.1,L-0.6,M(0x111111),x,belt-0.18,0.05,det);}
  if(S.stripes)for(const sx of[-0.18,0.18])add(0.16,0.012,ws-f-0.2,M(0x111111),sx,belt+0.004+0.0,(f+ws)/2+0.05,det);
  const wipers=[];for(const x of[-0.45,0.15]){const wp=new THREE.Group();wp.position.set(x,belt+0.04,ws+0.06);det.add(wp);add(0.55,0.02,0.03,TRIM,0.27,0,0,wp);wipers.push(wp);}
  add(0.015,0.3,0.015,TRIM,0.3,top+0.15,rr-0.2,det);
  if(S.wing){for(const s of[-1,1])add(0.06,0.2,0.08,TRIM,s*0.55,rearTop+0.1,r-0.25,det);add(W-0.2,0.05,0.3,body,0,rearTop+0.22,r-0.23,bg,true);}
  // ---- interior ----
  const seatZ=S.van?ws+0.75:wt+(rr-wt)*(S.kind==='pick'?0.18:0.3),dashZ=ws+0.24,cw=Wg;
  add(W-0.3,0.22,0.32,DASH,0,belt-0.02,dashZ,det);
  add(cw-0.12,0.02,Math.max(0.2,rr-wt-0.06),HEADLINER,0,top-0.035,(wt+rr)/2,det);add(cw-0.12,0.02,Math.max(0.2,rw-dashZ-0.15),CABIN,0,belt+0.012,(dashZ+0.15+rw)/2,det);
  for(const sd of[-1,1])add(0.03,0.16,Math.max(0.2,rw-ws-0.12),CABIN,sd*(cw/2-0.06),belt+0.06,(ws+rw)/2,det);
  add(0.06,0.025,0.13,M(0x2a2a2e),0.04,top-0.06,wt+0.1,det);
  const sFloor=clr+0.22;for(const x of[-0.42,0.42]){add(0.46,0.14,0.48,SEAT,x,sFloor+0.2,seatZ,det);add(0.46,0.6,0.12,SEAT,x,sFloor+0.55,seatZ+0.26,det);add(0.24,0.14,0.08,SEAT,x,sFloor+0.92,seatZ+0.28,det);}
  if(S.van&&!S.cargo)for(const z of[seatZ+1.1,seatZ+2.1]){add(W-0.4,0.14,0.45,SEAT,0,sFloor+0.2,z,det);add(W-0.4,0.55,0.12,SEAT,0,sFloor+0.52,z+0.25,det);}
  if(cat.seats>2&&S.kind!=='pick'&&!S.van&&rr-wt>1.2){add(W-0.5,0.14,0.45,SEAT,0,sFloor+0.2,seatZ+0.95,det);add(W-0.5,0.55,0.12,SEAT,0,sFloor+0.52,seatZ+1.2,det);}
  const sw=new THREE.Group();sw.position.set(-0.42,belt+0.06,dashZ+0.3);sw.rotation.x=-0.45;det.add(sw);sw.add(new THREE.Mesh(wheelTorus,TRIM));add(0.3,0.03,0.03,TRIM,0,0,0,sw);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(S.ev?0.42:0.26,S.ev?0.24:0.14),S.ev||cat.price>150000?SCREEN_MAT:GAUGE_MAT);scr.position.set(S.ev?0.05:-0.42,belt+0.14,dashZ+0.17);scr.rotation.x=-0.35;scr.rotation.y=Math.PI;det.add(scr);rememberVehicleRender(g,scr.geometry);
  // ---- luzes, fumaça, aerofólio, neon, táxi e viatura ----
  const beam=new THREE.Mesh(beamGeo,beamMat);beam.position.set(0,0.06,-L/2-5);beam.renderOrder=1;g.add(beam);
  const hood=new THREE.Object3D();hood.position.set(0,nose+0.1,-L/2+0.8);bg.add(hood);
  const exhaust=new THREE.Object3D();exhaust.position.set(0.55,clr+0.1,L/2+0.2);bg.add(exhaust);if(!S.ev)add(0.08,0.08,0.1,M(0x55585c,'paint'),0.55,clr+0.12,r+0.03,det);
  if(type==='taxi'){add(0.7,0.22,0.3,M(0xffe680,'paint',{emissive:0xffcc33,emissiveIntensity:0.6}),0,top+0.16,(wt+rr)/2);for(const s of[-1,1])add(0.012,0.08,L-1.4,M(0x111111),s*(hw+0.006),belt-0.2,0.05,det);}
  if(type==='police'){const cz=(wt+rr)/2;add(1.3,0.08,0.32,TRIM,0,top+0.09,cz);add(0.55,0.14,0.28,MAT_RED,-0.35,top+0.19,cz);add(0.55,0.14,0.28,MAT_BLUE,0.35,top+0.19,cz);
    for(const s of[-1,1]){add(0.016,0.18,L-1.0,M(0x1a3a8a),s*(hw+0.008),clr+(belt-clr)*0.55,0.05,det);add(0.017,0.04,L-1.0,M(0xffffff),s*(hw+0.009),clr+(belt-clr)*0.55+0.12,0.05,det);}}
  const spoiler=new THREE.Group();addMesh(G(W-0.15,0.06,0.36),TRIM,0,(S.kind==='sedan'||S.kind==='coupe'?rearTop:top)+0.12,(S.kind==='sedan'||S.kind==='coupe'?r-0.25:rr-0.05),true,false,spoiler);spoiler.visible=false;bg.add(spoiler);
  const neon=new THREE.Mesh(new THREE.PlaneGeometry(3.2,L+1.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0x00e5ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.95}));
  neon.position.y=0.06;neon.visible=false;neon.renderOrder=1;g.add(neon);rememberVehicleRender(g,neon.geometry,neon.material);
  const batchedBodyMeshes=agruparLatariaBloco(type,bg,det,bodyMeshes,dm);
  return {group:g,bg,det,wheels,L,beam,hood,exhaust,spoiler,neon,bodyMeshes,batchedBodyMeshes,door,doorT:0,steerW:sw,wipers,indL:indMatL,indR:indMatR,seat:{x:-0.42,y:top-0.27,z:seatZ+0.05},belt,top,real:true,blk:true,dm,rimStyle:S.rim,rimCol:S.rimCol||0xc8ccd0,sideL};}
const _makeCarReal=makeCar;
makeCar=function(type,color){return BLK[type]?makeBlock(type,color):_makeCarReal(type,color);};
// rodas da oficina: cada cor tem seu desenho em pixel
const RIM_UP_STYLE=[null,null,'bbs','spoke5','offroad','spoke5'];
const _applyVisualsB=applyVisuals;
applyVisuals=function(v){_applyVisualsB(v);const P=v.parts;if(!P||!P.blk)return;const i=v.up.wheels||0,st=RIM_UP_STYLE[i]||P.rimStyle,col=i?RIM_STYLES[i].c:P.rimCol;
  const m=rimMat(st,col);P.wheels.forEach(w=>w.w.children.forEach(c=>{c.material=m;}));};
// faróis e lanternas em pixel acendem junto com os outros à noite
const _updateCarsExtraB=updateCarsExtra;
updateCarsExtra=function(dt){_updateCarsExtraB(dt);const h=MAT_HEAD.emissiveIntensity*0.55,t=MAT_TAIL.emissiveIntensity*0.85;for(const m of BLK_HEAD_MATS)m.emissiveIntensity=h;for(const m of BLK_TAIL_MATS)m.emissiveIntensity=t;};
