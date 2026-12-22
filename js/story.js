'use strict';
// =====================================================================================
//  SANTA ESPERANÇA: O PREÇO DO PODER — motor de história em dados
//  Cada missão é uma lista de passos ("steps"). Os diálogos ficam separados do motor,
//  como no formato JSON sugerido: [quem, fala, emoção]. Emoções viram poses (characters.js).
// =====================================================================================
const CAST={
  lucas:{name:'Lucas',col:'#3a7bd5'},narrador:{name:'',col:'#444'},
  rafael:{name:'Rafa',col:'#27ae60',look:{skin:0xb98058,shirt:0xf39c12,pants:0x2c3e50,shoes:0xffffff,hair:0x111111,hairStyle:'curto',hat:'bone',hatColor:0x27ae60,beard:'cav',shirtPat:'listras'}},
  helena:{name:'Helena',col:'#c0392b',look:{skin:0xf1c9a5,shirt:0x34495e,pants:0x1e1e1e,shoes:0x8a4b2a,hair:0x8a4b2a,hairStyle:'longo',hat:null,beard:null,shirtPat:'liso'}},
  augusto:{name:'Augusto Ferraz',col:'#b8902e',look:{skin:0xf1c9a5,shirt:0x1e1e1e,pants:0x1e1e1e,shoes:0x111111,hair:0xdddddd,hairStyle:'curto',hat:null,beard:'cav',shirtPat:'liso'}},
  moura:{name:'Delegado Moura',col:'#2a4a8a',look:{skin:0xd9a77c,shirt:0x2c3e50,pants:0x1e1e1e,shoes:0x111111,hair:0x2b1d14,hairStyle:'careca',hat:null,beard:'cheia',shirtPat:'liso'}},
  marta:{name:'Vó Marta',col:'#e84393',look:{skin:0x8d5a3b,shirt:0x8e44ad,pants:0x6b4f3a,shoes:0x262626,hair:0x777777,hairStyle:'rabo',hat:null,beard:null,shirtPat:'flores'}},
  gabriel:{name:'Gabriel',col:'#16a085',look:{skin:0x8d5a3b,shirt:0x2980b9,pants:0x2c3e50,shoes:0xffffff,hair:0x111111,hairStyle:'afro',hat:null,beard:null,shirtPat:'dez'}},
  antonio:{name:'Seu Antônio',col:'#e67e22',look:{skin:0x5e3b26,shirt:0x34495e,pants:0x3a5a8c,shoes:0x262626,hair:0xdddddd,hairStyle:'careca',hat:'bone',hatColor:0xe67e22,beard:'cheia',shirtPat:'liso'}},
  beto:{name:'Beto',col:'#8e44ad',look:{skin:0xd9a77c,shirt:0xecf0f1,pants:0x7f6a50,shoes:0x8a4b2a,hair:0x777777,hairStyle:'curto',hat:'chapeu',hatColor:0xffffff,beard:'cheia',shirtPat:'flores'}},
  vitoria:{name:'Vitória Ferraz',col:'#e84393',look:{skin:0xf1c9a5,shirt:0xc0392b,pants:0x1e1e1e,shoes:0x111111,hair:0xc9a35b,hairStyle:'longo',hat:null,beard:null,shirtPat:'liso'}},
  davi:{name:'Davi',col:'#2ecc71',look:{skin:0xd9a77c,shirt:0x111111,pants:0x34558a,shoes:0xffffff,hair:0x5a3a22,hairStyle:'curto',hat:'gorro',hatColor:0x2c3e50,beard:null,shirtPat:'bloco'}},
  samuel:{name:'Samuel',col:'#a0522d',look:{skin:0x5e3b26,shirt:0xbfb39a,pants:0x6b4f3a,shoes:0x8a4b2a,hair:0xdddddd,hairStyle:'curto',hat:'chapeu',hatColor:0xc8a060,beard:'cheia',shirtPat:'xadrez'}},
  vasconcelos:{name:'Prefeito Vasconcelos',col:'#2e7a3a',look:{skin:0xf1c9a5,shirt:0x2c3e50,pants:0x2c3e50,shoes:0x111111,hair:0x5a3a22,hairStyle:'curto',hat:null,beard:null,shirtPat:'liso'}},
  capanga:{name:'Capanga do Sol',col:'#d4a017',look:{skin:0xb98058,shirt:0xf2c230,pants:0x1e1e1e,shoes:0xffffff,hair:0x111111,hairStyle:'careca',hat:'bone',hatColor:0x111111,beard:'cav',shirtPat:'liso'}},
  doutor:{name:'Doutor',col:'#777',look:{skin:0xf1c9a5,shirt:0xffffff,pants:0x555555,shoes:0x111111,hair:0x777777,hairStyle:'careca',hat:null,beard:null,shirtPat:'liso'}},
  playboy:{name:'Playboy',col:'#999',look:{skin:0xf1c9a5,shirt:0xff6fb5,pants:0xffffff,shoes:0xffffff,hair:0xc9a35b,hairStyle:'moicano',hat:null,beard:null,shirtPat:'flores'}},
  frentista:{name:'Frentista',col:'#d62828',look:{skin:0xb98058,shirt:0xd62828,pants:0x2c3e50,shoes:0x262626,hair:0x111111,hairStyle:'curto',hat:'bone',hatColor:0xd62828,beard:null,shirtPat:'liso'}},
};
// atributos invisíveis de Lucas e marcas da história
let ST={emp:50,amb:30,agr:20,trust:0,evidence:0,rafael:null,accepted:null,moura:null,ending:null,chapter:0,props:{},dirty:0};
const ST0=JSON.parse(JSON.stringify(ST));
function applyFx(o){if(!o)return;for(const k of['emp','amb','agr'])if(o[k])ST[k]=clamp(ST[k]+o[k],0,100);if(o.trust)ST.trust+=o.trust;if(o.evidence){ST.evidence+=o.evidence;showMsg('📁 Prova coletada ('+ST.evidence+')');}if(o.set)Object.assign(ST,o.set);}
function dominant(){return ST.agr>=ST.emp&&ST.agr>=ST.amb?'agr':ST.amb>=ST.emp?'amb':'emp';}
function resolveLine(t){return typeof t==='string'?t:(t[dominant()]||t.def||'...');}

// ---------- lugares ----------
let LOCT=null;
function buildLocs(){const S=t=>({map:'porto',x:SHOPS_AT[t].x,z:SHOPS_AT[t].z});LOCT={
  rodov:{map:'porto',x:MAPS.porto.rodov.x,z:MAPS.porto.rodov.z},exitP:{map:'porto',x:-146.6,z:-60},quiosque:Object.assign({map:'porto'},MAPS.porto.quiosque),cais:Object.assign({map:'porto'},MAPS.porto.cais),
  club:S('club'),ferraz:S('ferraz'),police:S('police'),penthouse:S('penthouse'),mansion:S('mansion'),house:S('house'),oficinaP:S('mechanic'),costa:{map:'porto',x:100,z:90.6},
  martaDoor:{map:'vila',x:17,z:VZ+26.6},oficina:Object.assign({map:'vila'},MAPS.vila.oficina),boteco:Object.assign({map:'vila'},MAPS.vila.boteco),campo:Object.assign({map:'vila'},MAPS.vila.campo),vilaExit:{map:'vila',x:113,z:VZ+20},
  posto:Object.assign({map:'sertao'},MAPS.sertao.posto),praca:Object.assign({map:'sertao'},MAPS.sertao.praca),samuelDoor:{map:'sertao',x:-118,z:SZ-40},mina:Object.assign({map:'sertao'},MAPS.sertao.mina),fazenda:Object.assign({map:'sertao'},MAPS.sertao.fazenda)};}
function loc(k){if(!LOCT)buildLocs();if(demoMode&&!LOCT.demoTia)demoLocalSites(LOCT);return typeof k==='string'?LOCT[k]:k;}
function demoLocalSites(locs){
  const clear=(x,z)=>!trafficRoad(x,z)&&!colliders.some(b=>circleAABB(x,z,.42,b));
  // Escolha determinística de residência real com calçada ampla para dois atores.
  for(const l of casarioVila.filter(l=>!l.annex&&l.face===-1&&l.y===0&&l.x>25&&l.x<48&&Math.abs(l.z-l.d/2-(VZ+28))<.05)){
    for(const dx of [0,-1,1]){
      const x=l.x+dx,z=VZ+27.1;
      if(![-1.15,0,1.15,2.7,3.85].every(d=>clear(x+d,z))||!clear(-18.4,VZ+27.5))continue;
      locs.demoTia={map:'vila',x,z};
      // Esquina real da Rua principal com Rua da Escadaria: sair da
      // fachada da tia e caminhar até o encontro das vias pela calçada.
      const walkZ=VZ+27.5;
      const segmentClear=(a,b)=>{
        const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.2)||1;
        for(let i=0;i<=n;i++)if(!clear(lerp(a.x,b.x,i/n),lerp(a.z,b.z,i/n)))return false;
        return true;
      };
      const from={x,z},turn={x,z:walkZ};
      const corner=[7.4,8.4,9.4].map(xx=>({map:'vila',x:xx,z:walkZ})).find(c=>
        clear(c.x,c.z)&&clear(c.x+1.15,c.z)&&segmentClear(from,turn)&&segmentClear(turn,c)&&
        trafficRoad(0,c.z)&&trafficRoad(c.x,VZ+20));
      if(corner){
        locs.demoEsquina=corner;locs.demoEsquinaPath=[from,turn,corner];
      }else{
        // Não chamar de esquina um ponto que não pôde ser certificado.
        locs.demoEsquina={map:'vila',x:x+2.7,z};
        const def=STORY.find(d=>d.src?.n==='D03B');
        if(def){def.src.name='Confusão no caminho';def.name='D03B · Confusão no caminho';}
      }
      locs.demoAjuda={map:'vila',x:-18.4,z:VZ+27.5};
      return;
    }
  }
  // Não inventar casa nem teleporte se não existir geometria segura.
  throw Error('Demo: residência e calçada adequadas não encontradas');
}
// posição: {at,dx,dz,face} | {room,x,z,face} | {x,z}
function P(p){if(!p)return null;if(p.room){const R=INTERIORS[p.room];return{x:R.ox+p.x,z:R.oz+p.z,face:p.face||0,map:'int'};}
  if(p.at){const b=loc(p.at);return{x:b.x+(p.dx||0),z:b.z+(p.dz||0),face:p.face||0,map:b.map};}return{x:p.x,z:p.z,face:p.face||0,map:p.map||regionOf(p.x,p.z)};}
function sameRegion(p){if(p.map==='int')return !!indoor;return !indoor&&p.map===curMap;}
function doorPos(id){if(SHOPS_AT[id])return{x:SHOPS_AT[id].x,z:SHOPS_AT[id].z,map:regionOf(SHOPS_AT[id].x,SHOPS_AT[id].z)};const d=DOORS.find(d=>d.id===id);return d?{x:d.x,z:d.z,map:d.map}:null;}
function travelTargetFor(map){const f=focusPos();let best=null,bd=1e9;for(const t of TRAVEL){if(t.map!==curMap||t.car!==!!player.car)continue;const d=Math.hypot(t.x-f.x,t.z-f.z);if(d<bd){bd=d;best=t;}}return best;}

function away(m,p,obj){if(indoor&&p.map!=='int'){m.target=null;m.obj=obj+' — saia do prédio';return;}if(p.map==='int'){m.target=null;m.obj=obj;return;}const t=travelTargetFor(p.map);m.target=t?{x:t.x,z:t.z,r:t.r,color:0x40ff70}:null;m.obj=obj+' — viaje para '+MAPS[p.map].name;}
// ---------- atores ----------
function actor(m,id,pos){let a=m.data.actors[id];const p=P(pos);
  if(a&&peds.includes(a)){a.pos.set(p.x,groundY(p.x,p.z),p.z);a.home={x:p.x,z:p.z,face:p.face};a.down=0;a.group.rotation.x=0;return a;}
  const c=CAST[id]||{name:id,look:null};a=spawnPed(p.x,p.z,{look:c.look||randomLook(),role:'npc',home:{x:p.x,z:p.z,face:p.face}});a.npcId=id;a.name=c.name;m.data.actors[id]=a;return a;}
function dropActor(m,id){const a=m.data.actors[id];if(a){removePed(a);delete m.data.actors[id];}}
function itemMesh(col){const g=new THREE.Group();addMesh(G(0.5,0.35,0.35),M(col||0xd4af37,'paint',{emissive:col||0xd4af37,emissiveIntensity:0.5}),0,0,0,true,false,g);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:GLOW_TEX,color:0xffd000,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.8}));gl.position.y=-0.8;g.add(gl);return g;}
function spawnHunters(n,type,hp){const f=focusPos(),out=[];let pts;
  if(curMap==='porto')pts=NODES.filter(nd=>{const d=Math.hypot(nd.x-f.x,nd.z-f.z);return d>40&&d<120;}).map(nd=>({x:nd.x,z:nd.z}));else pts=(MAPS[curMap].police||[]).map(p=>({x:p.x,z:p.z}));
  for(let i=0;i<n;i++){const p=pts.length?pts[(i*3)%pts.length]:{x:f.x+40,z:f.z};const v=spawnVehicle({x:p.x+i*0.5,z:p.z+i*5,heading:0,mode:'hunt',type:type||'sedan',color:0x1e1e1e});v.driver=true;v.maxHp=v.hp=hp||110;out.push(v);}
  return out;}

// ---------- passos ----------
const STEP={
  arrivalBus:{start(m,s){
    const p=P(s);if(player.car)exitCar();player.vel.set(0,0,0);player.storyMotion=true;player.group.visible=true;m.data.arrivalDone=false;
    const v=m.data.bus=spawnVehicle({x:p.x-18,z:p.z+2,heading:-Math.PI/2,mode:'parked',type:'rodoviario',color:0x315c91});
    const seat=()=>{player.pos.set(v.pos.x+2,1.25,v.pos.z+0.62);player.group.rotation.y=v.heading;animPerson(player,0.1,{pose:'sit'});};seat();
    const world=(x,y,z)=>[p.x+x,y,p.z+z];
    playCutscene([
      {dur:5,from:world(10,5,-9),to:world(7,4,-7),look:world(-8,1.7,2),look2:world(-5,1.7,2),title:'PORTO DOURADO — 17h40',text:'Dois dias de estrada. Quatro anos de Rio. E eu voltando com uma mochila e uma vergonha.',voz:'m01/intro_1',onUpdate(dt,k){v.pos.x=lerp(p.x-18,p.x-5,k);seat();}},
      {dur:4,from:world(-1.5,3.05,2.1),look:world(-3,2.95,2.62),text:'A vó nem sabe que eu tô chegando. Tomara que ela esteja bem.',voz:'m01/intro_2',onUpdate(){seat();}},
      {dur:9,from:world(9,3.2,5.5),to:world(6.5,2.6,-3),look:world(-1,1.3,3.2),look2:world(1,1.2,-0.5),text:'Rodoviária de Porto Dourado. Hora de descer.',voz:'m01/intro_3',onUpdate(dt,k){
        // levanta, anda pelo corredor até a porta, desce os degraus, contorna a frente do ônibus e entra na rodoviária
        if(!m.data.exitPath){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),rx=Math.cos(v.heading),rz=-Math.sin(v.heading),L=v.parts.L,fl=0.95;
          const dIn=busDoor(v,-0.75),dOut=busDoor(v,0.75),front=v.pos.x+fx*(L/2+1.6),g=groundY(dOut.x,dOut.z);
          const pts=[[v.pos.x+2,fl,v.pos.z+0.2],[dIn.x-fx*0.6,fl,dIn.z],[dIn.x,fl,dIn.z],[dOut.x,g,dOut.z],[front,g,dOut.z+rz*0.6],[front,groundY(front,p.z),p.z-0.4],[p.x+0.6,groundY(p.x,p.z),p.z]];
          const seg=[];let tot=0;for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2]);seg.push(l);tot+=l;}m.data.exitPath={pts,seg,tot};}
        const E=m.data.exitPath,q=ss2(Math.min(1,k*1.08));let d=q*E.tot,i=0;while(i<E.seg.length-1&&d>E.seg[i]){d-=E.seg[i];i++;}
        const a=E.pts[i],b=E.pts[i+1],t=E.seg[i]>0?Math.min(1,d/E.seg[i]):1,stepY=i===2?(t<0.5?a[1]-(a[1]-b[1])*0.45:b[1]+(a[1]-b[1])*0.1*(1-t)):lerp(a[1],b[1],t);
        player.pos.set(lerp(a[0],b[0],t),stepY,lerp(a[2],b[2],t));
        const hy=Math.atan2(-(b[0]-a[0]),-(b[2]-a[2]));player.group.rotation.y+=wrapAng(hy-player.group.rotation.y)*Math.min(1,dt*9);
        animPerson(player,Math.min(dt,0.05),{speed:k<0.99?(i===2?0.9:1.6):0});}}
    ],()=>{player.storyMotion=false;player.pos.set(p.x,groundY(p.x,p.z),p.z);player.vel.set(0,0,0);m.data.arrivalDone=true;});
  },update(m){return m.data.arrivalDone;}},
  arriveFriend:{start(m,s){const p=P(s);m.data.arrivalT=0;m.data.cars.rafa=spawnVehicle({x:p.x+18,z:p.z-3,heading:Math.PI/2,mode:'parked',type:'fusca',color:0x8a6a3a});},update(m,s,dt){const p=P(s),v=m.data.cars.rafa;m.obj='Espere Rafael chegar';m.data.arrivalT+=dt;v.pos.x=lerp(p.x+18,p.x+6,ss2(Math.min(1,m.data.arrivalT/4)));return m.data.arrivalT>=4;}},
  chapter:{start(m,s){ST.chapter=s.n;m.data.t=0;showBig('CAPÍTULO '+s.n,'#ffb347');setTimeout(()=>showMsg(s.title),400);},update(m,s,dt){m.data.t+=dt;return m.data.t>3;}},
  env:{start(m,s){if(s.time!=null)tod=s.time;if(s.weather!=null)setWeather(s.weather,true);},update(){return true;}},
  cut:{start(m,s){m.data.cutDone=false;const b=loc(s.at);const r=a=>[b.x+a[0],a[1],b.z+a[2]];
    playCutscene(s.shots.map(sh=>({dur:sh[0],from:r(sh[1]),to:r(sh[2]),look:r(sh[3]),look2:r(sh[4]||sh[3]),text:sh[5]||'',title:sh[6]||''})),()=>{if(m.data.bus){removeVehicle(m.data.bus);m.data.bus=null;}m.data.cutDone=true;});},update(m){return m.data.cutDone;}},
  scene:{start(m,s){m.data.opened=false;m.data.reply=null;m.data.fadeAfter=null;},
    update(m,s){if(!m.data.opened){if(uiMode)return false;m.data.opened=true;
        if(s.tp){const p=P(s.tp);if(!player.car){player.pos.set(p.x,groundY(p.x,p.z),p.z);player.group.rotation.y=p.face;player.vel.set(0,0,0);}}
        const map={};(s.actors||[]).forEach(a=>{map[a.id]=actor(m,a.id,a);if(a.lying){map[a.id].group.rotation.x=-Math.PI/2;map[a.id].pos.y+=0.15;}});
        for(const k in m.data.actors)if(!map[k]&&peds.includes(m.data.actors[k]))map[k]=m.data.actors[k];
        const first=(s.actors&&s.actors[0]&&map[s.actors[0].id])||Object.values(map)[0]||player;m.data.sceneMap=map;m.data.sceneFirst=first;
        const ch=s.choices?s.choices.filter(c=>!c.cond||c.cond()).map(c=>({label:c.label,fn:()=>{applyFx(c.fx);if(c.reply)m.data.reply=c.reply;if(c.fade)m.data.fadeAfter=c.fade;}})):null;
        openDialog(first,s.pages,ch,map);return false;}
      if(dlg||uiMode==='dialog')return false;
      if(m.data.reply){const r=m.data.reply;m.data.reply=null;openDialog(m.data.sceneFirst,r,null,m.data.sceneMap);return false;}
      if(m.data.fadeAfter){const t=m.data.fadeAfter;m.data.fadeAfter=null;blackText(t,3);m.data.fading=3.4;return false;}
      if(m.data.fading>0){m.data.fading-=1/60;return false;}
      (s.drop||[]).forEach(id=>dropActor(m,id));return true;}},
  goto:{start(m,s){m.data.talkI=0;m.data.talkT=3;},update(m,s,dt){const p=P(s.at?s:s.pos||s);m.obj=s.obj;
      if(!sameRegion(p)){away(m,p,s.obj);return false;}
      m.target={x:p.x,z:p.z,r:s.r||3,color:s.color||0xffd000};
      if(s.talk&&m.data.talkI<s.talk.length){m.data.talkT-=dt;if(m.data.talkT<=0){const [w,t,vz]=s.talk[m.data.talkI++];phoneMsg(CAST[w].name,t,6);if(vz&&typeof vozPlay==='function')vozPlay(vz,'fala');m.data.talkT=8;}}
      if(s.car&&!player.car){m.obj=s.obj+' (de carro)';return false;}
      return inZone(p.x,p.z,(s.r||3)+0.5)&&(!s.foot||!player.car)&&(!player.car||Math.abs(player.car.speed)<(s.maxSpeed||40));}},
  travel:{start(m,s){m.data.trav=false;},update(m,s){if(curMap===s.map&&!uiMode&&!indoor)return true;m.obj=s.obj||('Viaje para '+MAPS[s.map].name);if(indoor){m.obj=curMap===s.map?'Saia do prédio':m.obj+' — saia do prédio';m.target=null;return false;}
      const t=travelTargetFor(s.map);m.target=t?{x:t.x,z:t.z,r:t.r,color:0x40ff70}:null;
      if(s.auto&&t&&!uiMode&&!m.data.trav&&inZone(t.x,t.z,t.r)){m.data.trav=true;travelTo(s.map,!!player.car);}return false;}},
  interior:{start(m,s){m.data.door=s.id;},update(m,s){if(indoor===s.id){m.data.door=null;return true;}m.obj=s.obj||'Entre (E na porta)';
      const d=doorPos(s.id);if(d&&d.map===curMap&&!indoor)m.target={x:d.x,z:d.z,r:2,color:0xffd000};else if(d&&!indoor){const t=travelTargetFor(d.map);m.target=t?{x:t.x,z:t.z,r:t.r,color:0x40ff70}:null;}else m.target=null;return false;}},
  spawnCar:{start(m,s){const p=P(s);const v=spawnVehicle({x:p.x,z:p.z,heading:s.h||0,mode:'parked',type:s.type||'sedan',color:s.color,livery:s.livery});if(s.hp)v.maxHp=v.hp=s.hp;v.driver=!!s.driver;m.data.cars[s.id]=v;},update(){return true;}},
  enterCar:{update(m,s){const v=m.data.cars[s.car];if(!v||v.dead){missionFail('O carro foi destruído');return false;}m.target={car:v};m.obj=s.obj;
      if(player.car===v){if(s.passenger)dropActor(m,s.passenger);if(s.alarm){crime(1,'O alarme disparou!');}return true;}return false;}},
  drop:{update(m,s){const v=m.data.cars[s.car],p=P(s);if(!v||v.dead){missionFail('O carro foi destruído');return false;}
      if(player.car!==v){m.target={car:v};m.obj='Volte para o carro';return false;}
      if(!sameRegion(p)){away(m,p,s.obj);return false;}
      m.target={x:p.x,z:p.z,r:4,color:0xffd000};m.obj=s.obj+(s.minHp?' (lataria '+Math.max(0,Math.round(v.hp/v.maxHp*100))+'%)':'');
      if(inZone(p.x,p.z,4.5)&&Math.abs(v.speed)<7){if(s.noWanted&&wanted>0){m.obj='Despiste a polícia antes!';return false;}
        if(s.minHp&&v.hp/v.maxHp*100<s.minHp){missionFail('O carro chegou amassado demais');return false;}if(s.exit){exitCar();}return true;}return false;}},
  repair:{start(m,s){const b=P(s);m.data.rep=[];for(let i=0;i<s.n;i++){const v=spawnVehicle({x:b.x-6+i*6,z:b.z,heading:Math.PI,mode:'parked',type:pick(['sedan','fusca','kombi','pickup'])});v.hp=v.maxHp*0.2;v.driver=false;m.data.rep.push({v,p:0});m.data.cars['rep'+i]=v;}},
    update(m,s,dt){const left=m.data.rep.filter(r=>r.p<2.5);m.obj=s.obj+' ('+(s.n-left.length)+'/'+s.n+')';if(!left.length)return true;
      let best=left[0],bd=1e9;for(const r of left){const d=Math.hypot(r.v.pos.x-player.pos.x,r.v.pos.z-player.pos.z);if(d<bd){bd=d;best=r;}}m.target={car:best.v};
      if(bd<3&&!player.car&&keys.KeyE){best.p+=dt;if(Math.random()<0.3)sparks(best.v.pos.x,1,best.v.pos.z,2);m.obj='Consertando… '+Math.round(best.p/2.5*100)+'%';if(best.p>=2.5){best.v.hp=best.v.maxHp;beep(880,0.1,'square',0.08);showMsg('🔧 Carro consertado!');}}
      else if(bd<3&&!player.car)m.obj='Segure E para consertar';return false;}},
  deliver:{start(m,s){m.data.di=0;if(s.time){m.timed=true;m.timer=s.time;}},update(m,s){const p=P(s.pts[m.data.di]);
      if(s.car&&!player.car){m.obj='Entre em um carro';m.target=null;return false;}
      if(!sameRegion(p)){away(m,p,s.obj);return false;}
      m.target={x:p.x,z:p.z,r:4.5,color:0xffa020};m.obj=s.obj+' ('+(m.data.di+1)+'/'+s.pts.length+')';
      if(inZone(p.x,p.z,5.5)&&(!player.car||Math.abs(player.car.speed)<9)){m.data.di++;beep(880,0.1,'square',0.1);if(m.data.di>=s.pts.length){m.timed=false;return true;}}return false;}},
  hunters:{start(m,s){m.data.hunt=spawnHunters(s.n,s.type,s.hp);m.data.farT=0;if(s.stars){wanted=Math.max(wanted,s.stars);heat=0;evade=-8;crimeCD=0;}},
    // a unidade só cai quando o carro é destruído ou quando a dupla que desceu (gunmen.js) está no chão
    update(m,s,dt){const ok=v=>typeof huntUnitAlive==='function'?huntUnitAlive(v):!v.dead&&v.burn<=0,at=v=>typeof huntUnitPos==='function'?huntUnitPos(v):v.pos;
      const alive=m.data.hunt.filter(ok);m.obj=s.obj+' ('+alive.length+')';m.target=null;if(!alive.length)return true;
      const f=focusPos();const far=alive.every(v=>{const p=at(v);return Math.hypot(p.x-f.x,p.z-f.z)>130;});m.data.farT=far?m.data.farT+dt:0;if(m.data.farT>6){alive.forEach(v=>{v.mode='parked';if(typeof gangRelease==='function')gangRelease(v);});return true;}return false;}},
  escape:{start(m,s){wanted=Math.max(wanted,s.stars);heat=0;evade=-8;crimeCD=0;showMsg('🚨 '+'★'.repeat(wanted));},update(m,s){m.target=null;m.obj=(s.obj||'Despiste a polícia')+' ('+wanted+' ★)';return wanted===0&&!uiMode;}},
  fight:{start(m,s){m.data.foes=(s.foes||[]).map(f=>{const p=P(f);const R=f.room?INTERIORS[f.room]:{ox:0,oz:0,id:null};
      const h=spawnHostile(R,f.room?f.x:p.x,f.room?f.z:p.z,f.role||'thug',f.face||0);if(s.alert!==false&&!f.room)h.alert=true;return h;});},
    update(m,s){const left=m.data.foes.filter(f=>!f.neutral).length;m.obj=s.obj+' ('+(m.data.foes.length-left)+'/'+m.data.foes.length+')';m.target=null;return left===0;}},
  defend:{start(m,s){m.data.wave=-1;m.data.foes=[];},update(m,s){const left=m.data.foes.filter(f=>!f.neutral).length;
      if(left===0){m.data.wave++;if(m.data.wave>=s.waves.length)return true;const b=P(s);const R={ox:0,oz:0,id:null};
        for(let i=0;i<s.waves[m.data.wave];i++){const a=Math.random()*6.28,r=10+Math.random()*6;const h=spawnHostile(R,b.x+Math.cos(a)*r,b.z+Math.sin(a)*r,(s.guns&&i%2)?'guard':'thug',0);h.alert=true;m.data.foes.push(h);}
        showMsg('⚠ Onda '+(m.data.wave+1)+' de '+s.waves.length);}
      m.obj=s.obj+' — onda '+(m.data.wave+1)+'/'+s.waves.length+' ('+m.data.foes.filter(f=>!f.neutral).length+' inimigos)';m.target=null;return false;}},
  chase:{start(m,s){const p=P(s);const v=spawnVehicle({x:p.x,z:p.z,heading:s.h||0,mode:'civ',fixed:true,type:s.type||'sedan',color:s.color||0x111111});v.maxHp=v.hp=s.hp||200;v.isBoss=true;
      if(curMap==='porto'){setCivRoute(v);v.fleeing=true;v.fleeSpeed=s.speed||22;}else{v.mode='route';v.route=MAPS[curMap].route;v.ri=0;v.routeSpeed=s.speed||18;}m.data.cars.chase=v;},
    update(m,s){const v=m.data.cars.chase;m.target={car:v};m.obj=s.obj+' ('+Math.max(0,Math.round(v.hp/v.maxHp*100))+'%)';if(v.mode!=='civ'&&v.mode!=='route'&&v.burn<=0&&!v.dead){if(curMap==='porto'){v.mode='civ';v.fleeing=true;}else v.mode='route';}return v.dead;}},
  vans:{start(m,s){m.data.vans=[];for(let i=0;i<s.n;i++){const sp=farRoadSpot(45);m.data.vans.push(spawnVehicle({x:sp.x,z:sp.z,heading:sp.heading,mode:'parked',type:'van',color:0x1a2a4a}));}},
    update(m,s){const alive=m.data.vans.filter(v=>!v.dead&&v.burn<=0);m.obj=s.obj+' ('+(s.n-alive.length)+'/'+s.n+')';if(!alive.length)return m.data.vans.every(v=>v.dead);
      let best=alive[0],bd=1e9;alive.forEach(v=>{const d=focusDist(v.pos.x,v.pos.z);if(d<bd){bd=d;best=v;}});m.target={car:best};return false;}},
  tail:{start(m,s){const p=P(s);const v=spawnVehicle({x:p.x,z:p.z,heading:s.h||0,mode:'route',type:s.type||'fusca',color:s.color||0x8a6a3a});const d=P(s.dest);
      v.route=[{x:d.x,z:d.z}];v.ri=0;v.routeSpeed=s.speed||11;v.driver=true;m.data.cars.tail=v;m.data.farT=0;m.data.nearT=0;},
    update(m,s,dt){const v=m.data.cars.tail,d=P(s.dest),f=focusPos(),dist=Math.hypot(v.pos.x-f.x,v.pos.z-f.z);m.target={car:v};
      m.obj=s.obj+(dist>70?' — você está perdendo ele!':dist<9?' — muito perto, ele vai te ver!':'');m.data.farT=dist>70?m.data.farT+dt:0;m.data.nearT=dist<9?m.data.nearT+dt:0;
      if(m.data.farT>9){missionFail('Você perdeu o carro de vista');return false;}if(m.data.nearT>5){missionFail('Ele percebeu que estava sendo seguido');return false;}
      if(Math.hypot(v.pos.x-d.x,v.pos.z-d.z)<7){v.mode='parked';v.speed=0;return true;}return false;}},
  collect:{start(m,s){m.data.items=s.items.map(it=>{const p=P(it);const g=itemMesh(it.col);g.position.set(p.x,1,p.z);(it.room?INTERIORS[it.room].g:scene).add(g);return{g,p,done:false,label:it.label};});},
    update(m,s,dt){const left=m.data.items.filter(i=>!i.done);m.obj=s.obj+' ('+(m.data.items.length-left.length)+'/'+m.data.items.length+')';if(!left.length){if(s.evidence)applyFx({evidence:s.evidence});if(s.money){money+=s.money;showMsg('+$'+s.money);}return true;}
      let best=null,bd=1e9;for(const i of left){i.g.rotation.y+=dt*2;i.g.position.y=1+Math.sin(T*3)*0.15;if(!sameRegion(i.p))continue;const d=Math.hypot(i.p.x-player.pos.x,i.p.z-player.pos.z);if(d<bd){bd=d;best=i;}}
      if(best){m.target={x:best.p.x,z:best.p.z,r:1.2,color:0xffd000};if(bd<1.7&&!player.car){best.done=true;best.g.parent.remove(best.g);beep(880,0.1,'square',0.1);showMsg('✔ '+(best.label||'Pego!'));}}
      else away(m,left[0].p,m.obj);return false;}},
  buy:{update(m,s){const n=Object.keys(ST.props).length;m.obj=s.obj+' ('+n+'/'+s.count+')';let best=null,bd=1e9;
      for(const pr of PROPS){if(ST.props[pr.id]||ST.chapter<pr.req)continue;const p=P(pr);if(p.map!==curMap)continue;const d=focusDist(p.x,p.z);if(d<bd){bd=d;best=p;}}
      m.target=best?{x:best.x,z:best.z,r:2.5,color:0x40ff70}:null;return n>=s.count;}},
  wait:{start(m,s){m.data.t=0;},update(m,s,dt){m.data.t+=dt;return m.data.t>=s.s;}},
  fade:{start(m,s){blackText(s.text,s.s||3);m.data.t=0;if(s.time!=null)setTimeout(()=>{tod=s.time;},900);},update(m,s,dt){m.data.t+=dt;return m.data.t>(s.s||3)+0.6;}},
  phone:{start(m,s){phoneMsg(CAST[s.from].name,s.text,s.dur||7);},update(){return true;}},
  fx:{start(m,s){applyFx(s.fx);},update(){return true;}},
  drop_actor:{start(m,s){(s.ids||[]).forEach(id=>dropActor(m,id));},update(){return true;}},
  final:{start(m,s){m.data.stage=0;},update(m,s){
    if(m.data.stage===0){if(uiMode)return false;m.data.stage=1;const a=actor(m,'augusto',{room:'ferraz',x:0,z:-3.4,face:Math.PI});
      if(!player.car){const R=INTERIORS.ferraz;player.pos.set(R.ox,0.15,R.oz+0.6);player.group.rotation.y=0;}
      const ch=[{label:'Aceitar a oferta e assumir o lugar dele',e:'A'},{label:'Acabar com Augusto aqui mesmo',e:'B'}];
      if(ST.evidence>=4)ch.push({label:'Entregar todas as provas à Helena — inclusive as minhas',e:'C'});
      if(ST.evidence>=6&&ST.trust>=3&&ST.rafael!=='kill'&&ST.emp>=55)ch.push({label:'Cooperar com a investigação e recomeçar do jeito certo',e:'D'});
      openDialog(a,[['augusto','Você voltou. Sabia que voltaria. Café?','calm'],['lucas','Vim terminar isso.','calm'],['augusto','Terminar? Lucas, nada termina. Só muda de dono.','amused'],
        ['augusto',ST.accepted?'Você apertou a minha mão uma vez. Aperte de novo e esta cidade é sua.':'Ainda dá tempo de aceitar. Esta cidade pode ser sua.','calm'],['narrador',{def:'Lucas pensa na mãe, no pai, no Antônio...',emp:'Lucas pensa na mãe, no Gabriel, na Helena...',amb:'Lucas olha pela janela. A cidade inteira cabe naquele vidro.',agr:'Lucas fecha os punhos. Seria tão fácil.'},'tired']],
        ch.map(c=>({label:c.label,fn:()=>{ST.ending=c.e;}})),{augusto:a});return false;}
    if(m.data.stage===1){if(dlg||uiMode==='dialog'||!ST.ending)return false;m.data.stage=2;playEnding(ST.ending,()=>{m.data.stage=3;});return false;}
    return m.data.stage===3;}},
};
function blackText(text,s){const f=$('fade'),tt=$('travelTxt');f.style.opacity=1;tt.innerHTML=text;tt.style.opacity=1;setTimeout(()=>{f.style.opacity=0;tt.style.opacity=0;},s*1000);}
function storyDoorCheck(t){return !!(mission&&mission.kind==='story'&&mission.data.door===t)||(t==='penthouse'&&ST.chapter>=5);}

// ---------- missões como definições do motor ----------
function storyDef(d){return{name:String(d.n).padStart(2,'0')+' · '+d.name,ch:d.ch,at:d.at,auto:d.auto,story:true,src:d,
  start(m){m.data={i:-1,actors:{},cars:{},foes:[]};nextStep(m,d);},
  update(m,dt){const s=d.steps[m.data.i];if(!s)return;const h=STEP[s.t];if(!h||!h.update||h.update(m,s,dt))nextStep(m,d);},
  cleanup(m,ok){const k=m.data;if(k.bus){player.storyMotion=false;removeVehicle(k.bus);}for(const id in k.actors)if(!(ok&&d.keep&&d.keep.includes(id)))removePed(k.actors[id]);
    for(const id in k.cars){const v=k.cars[id];if(v&&!v.dead&&player.car!==v&&!(ok&&d.keepCars))removeVehicle(v);}
    (k.hunt||[]).forEach(v=>{if(typeof gangRelease==='function')gangRelease(v);if(!v.dead)removeVehicle(v);});(k.foes||[]).forEach(f=>removePed(f));(k.vans||[]).forEach(v=>{if(!v.dead&&player.car!==v)removeVehicle(v);});
    (k.items||[]).forEach(i=>{if(i.g.parent)i.g.parent.remove(i.g);});if(k.rep)k.rep.forEach(r=>{if(player.car!==r.v)removeVehicle(r.v);});}};}
function nextStep(m,d){if(!mission||mission!==m)return;m.data.i++;const s=d.steps[m.data.i];if(!s){endMission(true,d.reward||0,d.outro||null);return;}
  m.target=null;const h=STEP[s.t];if(h&&h.start)h.start(m,s);}

// ---------- finais ----------
const ENDINGS={
  A:{title:'FINAL A — O NOVO REI',lines:['Lucas aceitou o acordo. Meses depois, assumiu o lugar de Augusto.','Helena publicou tudo — menos o nome dele. Nunca mais se falaram.','Dona Marta devolveu cada centavo que ele mandou.'],quote:'"Eu consegui tudo. Só não lembro mais para quem."',at:'ferraz'},
  B:{title:'FINAL B — A VINGANÇA',lines:['Augusto Ferraz nunca mais foi visto.','Lucas sumiu com as provas. Novos nomes ocuparam as mesmas cadeiras.','A corrupção continuou, com outros sorrisos.'],quote:'"Achei que ia me sentir diferente."',at:'ferraz'},
  C:{title:'FINAL C — A VERDADE',lines:['Lucas entregou tudo à Helena. As provas contra Augusto — e as provas contra ele mesmo.','O Grupo Ferraz desmoronou. Lucas foi condenado.','Na visita de domingo, Gabriel levou o boletim da faculdade.'],quote:'"Pela primeira vez, não preciso inventar uma história."',at:'police'},
  D:{title:'FINAL D — UM NOVO COMEÇO',lines:['Lucas cooperou com a investigação e respondeu por seus crimes.','Anos depois, abriu uma pequena oficina em São Bento do Sertão.','Numa tarde de domingo, um carro conhecido estacionou na porta. Era a Helena.'],quote:'"Dessa vez, vamos fazer direito."',at:'posto'},
};
function playEnding(e,done){const E=ENDINGS[e],b=loc(E.at),r=a=>[b.x+a[0],a[1],b.z+a[2]];
  const want=b.map;if(curMap!==want)setMap(want);if(player.car)exitCar();player.pos.set(b.x,groundY(b.x,b.z)+0.15,b.z+2);
  const shots=[[6,[80,70,80],[30,45,40],[0,5,0],[0,3,0],E.lines[0],E.title],[6,[-60,30,50],[-20,18,30],[0,4,0],[0,2,0],E.lines[1]],[6,[30,12,-30],[14,8,-14],[0,2,0],[0,1.6,0],E.lines[2]],[7,[10,4,10],[7,3,7],[0,1.6,0],[0,1.6,0],E.quote,'FIM']]
    .map(s=>({dur:s[0],from:r(s[1]),to:r(s[2]),look:r(s[3]),look2:r(s[4]),text:s[5],title:s[6]||''}));
  leaveInteriorNow();playCutscene(shots,()=>{showBig('SANTA ESPERANÇA','#ffb347');setTimeout(()=>showMsg('O Preço do Poder — obrigado por jogar! Continue explorando livremente.'),600);done();});}

// ---------- negócios do império ----------
const PROPS=[{id:'quiosque',name:'Quiosque do Porto',at:'quiosque',dz:1.5,price:3000,inc:250,req:2},{id:'estacionamento',name:'Estacionamento Central',x:94.4,z:56,price:5000,inc:400,req:2},
  {id:'posto',name:'Posto Sertão',at:'posto',dz:2,price:6000,inc:500,req:4},{id:'oficina',name:'Oficina do Antônio',at:'oficina',price:0,inc:300,req:5},{id:'boate',name:'Casa Noturna Noite Dourada',at:'club',dz:1.5,price:15000,inc:1200,req:5}];
const propBeacons={};let lastTod=0,storyAutoT=0;
function propInteraction(){if(mission||player.car)return null;for(const pr of PROPS){if(ST.props[pr.id]||ST.chapter<pr.req)continue;const p=P(pr);if(p.map!==curMap||indoor)continue;
    if(focusDist(p.x,p.z)<2.6)return{label:'E — Comprar negócio: '+pr.name+(pr.price?' ($'+pr.price+')':' (herança)'),fn:()=>buyProp(pr)};}return null;}
function buyProp(pr){if(money<pr.price){showMsg('Dinheiro insuficiente: $'+pr.price);return;}
  openDialog(player,[['lucas',pr.name+'. Rende uns $'+pr.inc+' por dia. Como eu vou tocar isso?','calm']],[
    {label:'Gerir honestamente (renda normal)',fn:()=>{if(pay(pr.price)){ST.props[pr.id]={mode:'legal'};applyFx({emp:5});showMsg('💼 '+pr.name+' agora é seu!');}}},
    {label:'Usar como fachada (renda em dobro, mais sujeira)',fn:()=>{if(pay(pr.price)){ST.props[pr.id]={mode:'fachada'};ST.dirty++;applyFx({amb:8});showMsg('💼 '+pr.name+' — fachada montada.');}}},
    {label:'Agora não',fn:null}],{});}
function updateStory(dt){if(!started)return;
  if(lastTod<8&&tod>=8){let s=0;for(const pr of PROPS){const o=ST.props[pr.id];if(o)s+=pr.inc*(o.mode==='fachada'?2:1);}if(s>0){money+=s;showMsg('💼 Seus negócios renderam $'+s+' hoje');}}lastTod=tod;
  for(const pr of PROPS){let b=propBeacons[pr.id];if(!b){b=makeBeacon(0x40ff70,1.1,2.5);propBeacons[pr.id]=b;}const p=P(pr);b.visible=!ST.props[pr.id]&&ST.chapter>=pr.req&&p.map===curMap&&!indoor;if(b.visible)b.position.set(p.x,0.1,p.z);}
  const next=STORY[story];if(mission||!next||uiMode){storyBeacon.visible=false;storyAutoT=0;return;}
  if(next.auto){storyAutoT+=dt;storyBeacon.visible=false;if(storyAutoT>2.5){storyAutoT=0;startMission(next,'story');}return;}
  const p=loc(next.at);storyBeacon.visible=p.map===curMap&&!indoor;if(storyBeacon.visible){storyBeacon.position.set(p.x,0.1,p.z);storyBeacon.userData.mat.opacity=0.35+Math.sin(T*4)*0.12;
    if(missionCD<=0&&inZone(p.x,p.z,2.6))startMission(next,'story');}}
const storyBeacon=makeBeacon(0xffd000,1.4,4.5);storyBeacon.visible=false;
function storyTargetPos(){const next=STORY[story];if(mission||!next||next.auto)return null;const p=loc(next.at);return p.map===curMap?p:null;}
function storyHint(){const next=STORY[story];if(mission||!next||next.auto)return '';const p=loc(next.at);return p.map!==curMap?'Próxima missão: '+next.name+' — em '+MAPS[p.map].name:'';}
