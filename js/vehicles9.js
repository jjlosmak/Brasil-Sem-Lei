'use strict';
// =====================================================================================
//  ETAPA 9 — VEÍCULOS: som de motor por tipo (marchas, elétrico, moto, diesel, híbrido),
//  carro vizinho, pneu cantando, buzinas; amassados e peças soltas; queda da moto;
//  colisão em vários pontos para veículos longos e reboque; passageiros comentando.
// =====================================================================================
// ---------- híbrido ----------
CATALOG.hybrid={maker:'aurora',model:'Brisa Híbrido',cat:'Sedã híbrido',price:139000,speed:31,accel:1.15,mass:1450,seats:5,hybrid:true};
BASE_SPEED.hybrid=31;CAR_SPECS.hybrid=CAR_SPECS.sedan;
BLK.hybrid=Object.assign({},BLK.sedan,{head:'led',grille:'mesh',rim:'aero',rimCol:0xc8ccd0,accent:0x2e86de});
const _spawnVehicle9=spawnVehicle;
spawnVehicle=function(o){if(o.mode==='civ'&&!o.fixed&&o.type==='sedan'&&Math.random()<0.15)o.type='hybrid';return _spawnVehicle9(o);};
// friso azul de híbrido
const _makeCar9=makeCar;
makeCar=function(type,color){const p=_makeCar9(type,color);if(type==='hybrid'){const S=BLK.hybrid,m=M(S.accent,'paint',{emissive:S.accent,emissiveIntensity:0.25});
    for(const s of[-1,1]){const me=new THREE.Mesh(G(0.012,0.035,S.L-1.2),m);me.position.set(s*(S.W/2+0.006),S.clr+0.3,0.05);p.det.add(me);}
    const b=new THREE.Mesh(G(0.3,0.06,0.012),m);b.position.set(0.55,S.deck-0.05,S.L/2+0.002);p.det.add(b);}
  if(type==='ambulance'&&p.blk){const S=BLK.ambulance,red=M(0xd62828),add=(w,h,d,mm,x,y,z)=>{const me=new THREE.Mesh(G(w,h,d),mm);me.position.set(x,y,z);p.det.add(me);return me;};
    for(const s of[-1,1]){add(0.014,0.22,S.L-0.7,red,s*(S.W/2+0.008),S.clr+0.62,0.1);add(0.015,0.05,S.L-0.7,M(0xf2c230),s*(S.W/2+0.009),S.clr+0.78,0.1);}
    add(1.3,0.08,0.3,TRIM,0,S.top+0.09,S.wt+0.5);add(0.55,0.14,0.28,MAT_RED,-0.35,S.top+0.19,S.wt+0.5);add(0.55,0.14,0.28,MAT_RED,0.35,S.top+0.19,S.wt+0.5);
    const cross=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.7),new THREE.MeshBasicMaterial({map:canvasTex(16,16,gg=>{gg.fillStyle='#fff';gg.fillRect(0,0,16,16);gg.fillStyle='#d62828';gg.fillRect(6,2,4,12);gg.fillRect(2,6,12,4);},true)}));
    cross.position.set(0,S.belt+0.45,S.L/2-0.02+0.008);p.det.add(cross);rememberVehicleRender(p.group,cross.geometry,cross.material,cross.material.map);const c2=cross.clone();c2.position.set(S.W/2+0.012,S.belt+0.55,0.6);c2.rotation.y=Math.PI/2;p.det.add(c2);const c3=c2.clone();c3.position.x=-S.W/2-0.012;c3.rotation.y=-Math.PI/2;p.det.add(c3);}
  return p;};
// ---------- som de motor ----------
const ENG_PROF={
  car:{idle:30,span:52,gears:[0,9,17,25,33,45,60],lp0:280,lp1:1150,vol:0.05,sub:0.5},
  v8:{idle:23,span:46,gears:[0,11,20,29,38,50,66],lp0:240,lp1:950,vol:0.07,sub:0.95},
  moto:{idle:48,span:125,gears:[0,7,13,19,26,34,46],lp0:700,lp1:2700,vol:0.045,sub:0.3},
  diesel:{idle:18,span:26,gears:[0,4,8,12,17,22,28,36],lp0:190,lp1:470,vol:0.07,sub:1,noise:0.05},
  dl:{idle:24,span:36,gears:[0,8,15,23,31,40,55],lp0:240,lp1:660,vol:0.055,sub:0.8,noise:0.022}};
function engineKind(v){const t=v.type,c=CATALOG[t]||{};if(c.ev)return'ev';if(c.diesel)return'diesel';if(c.hybrid)return'hybrid';if(isMoto(t))return'moto';
  if(isHeavy(t)||t==='ambulance'||t==='van'||typeof HEAVY2!=='undefined'&&HEAVY2[t])return'diesel';if(t==='pickup'||t==='suv')return'dl';if(t==='sports'||t==='muscle')return'v8';return'car';}
function engineRpm(v,P){const sp=Math.abs(v.speed),G_=P.gears;let g=0;while(g<G_.length-2&&sp>=G_[g+1])g++;const lo=G_[g],hi=G_[g+1],r=clamp((sp-lo)/(hi-lo),0,1);
  return{g,rpm:g===0?r*0.85:0.32+0.68*r};}
const SND={on:false,last:0};
function initEngine9(){if(!AC||SND.on||!noiseBuf)return;SND.on=true;try{engGain.disconnect();}catch(e){}
  const osc=t=>{const o=AC.createOscillator();o.type=t;o.start();return o;},gain=()=>{const g=AC.createGain();g.gain.value=0;return g;},noise=()=>{const n=AC.createBufferSource();n.buffer=noiseBuf;n.loop=true;n.start();return n;};
  const filt=(t,f,q)=>{const b=AC.createBiquadFilter();b.type=t;b.frequency.value=f;if(q)b.Q.value=q;return b;};
  SND.a=osc('sawtooth');SND.b=osc('square');SND.lp=filt('lowpass',300,2);SND.bg=AC.createGain();SND.bg.gain.value=0.5;SND.g=gain();
  SND.a.connect(SND.lp);SND.b.connect(SND.bg);SND.bg.connect(SND.lp);SND.lp.connect(SND.g);SND.g.connect(AC.destination);
  SND.nf=filt('lowpass',170);SND.ng=gain();noise().connect(SND.nf);SND.nf.connect(SND.ng);SND.ng.connect(AC.destination);
  SND.w=osc('sine');SND.wg=gain();SND.w.connect(SND.wg);SND.wg.connect(AC.destination);
  SND.sf=filt('bandpass',2100,4);SND.sg=gain();noise().connect(SND.sf);SND.sf.connect(SND.sg);SND.sg.connect(AC.destination);
  SND.na=osc('sawtooth');SND.nlp=filt('lowpass',300);SND.nvg=gain();SND.na.connect(SND.nlp);SND.nlp.connect(SND.nvg);SND.nvg.connect(AC.destination);
  SND.nw=osc('sine');SND.nwg=gain();SND.nw.connect(SND.nwg);SND.nwg.connect(AC.destination);}
const _initAudio9=initAudio;
initAudio=function(){_initAudio9();initEngine9();};
// estado calculado também sem áudio (os testes conferem marchas e modo do híbrido)
const ENG={kind:null,gear:0,rpm:0,thr:0,freq:0,ev:false,screech:0,shiftT:0};
function engineState(v,dt){const sp=Math.abs(v.speed),k=engineKind(v);const acc=(sp-(v._esp==null?sp:v._esp))/Math.max(dt,1e-3);v._esp=sp;
  ENG.thr+=(clamp(acc/6,0,1)-ENG.thr)*Math.min(1,dt*6);ENG.kind=k;
  ENG.ev=k==='ev'||k==='hybrid'&&sp<10&&ENG.thr<0.6&&!v.boosting;
  if(!ENG.ev){const P=ENG_PROF[k==='hybrid'?'car':k],r=engineRpm(v,P);if(r.g!==ENG.gear){ENG.shiftT=0.12;}ENG.gear=r.g;ENG.rpm=r.rpm;ENG.freq=P.idle+P.span*r.rpm+r.g*2+(v.boosting?20:0);}
  else{ENG.gear=0;ENG.rpm=0;ENG.freq=220+sp*30;}
  ENG.shiftT=Math.max(0,ENG.shiftT-dt);const slip=Math.abs(v.turnRate||0)*sp;ENG.screech=isMoto(v.type)?0:clamp((slip-8)/10,0,1)+(acc<-15&&sp>8?0.6:0);}
// updateAudio e horn ficam no main.js (carregado depois): os embrulhos entram quando a página termina de carregar
addEventListener('DOMContentLoaded',()=>{
const _updateAudio9=updateAudio;
updateAudio=function(){_updateAudio9();const now=T,dt=clamp(now-SND.last,0.001,0.1);SND.last=now;const c=player.car,on=started&&!paused&&!indoor;
  if(c&&on)engineState(c,dt);if(!AC||!SND.on)return;const t=AC.currentTime,S=(p,v,k)=>p.setTargetAtTime(v,t,k||0.05);
  if(c&&on&&!c.autopilot){const k=ENG.kind,sp=Math.abs(c.speed);
    if(ENG.ev){S(SND.g.gain,0);S(SND.ng.gain,0);S(SND.w.frequency,ENG.freq);S(SND.wg.gain,0.006+Math.min(sp/30,1)*0.022+ENG.thr*0.01,0.08);}
    else{const P=ENG_PROF[k==='hybrid'?'car':k];S(SND.wg.gain,k==='hybrid'?0.004:0);S(SND.a.frequency,ENG.freq,0.04);S(SND.b.frequency,ENG.freq*0.5,0.04);S(SND.bg.gain,P.sub);
      S(SND.lp.frequency,P.lp0+(P.lp1-P.lp0)*(ENG.rpm*0.7+ENG.thr*0.3));S(SND.g.gain,(ENG.shiftT>0?0.45:1)*P.vol*(0.65+0.35*ENG.thr+0.15*ENG.rpm),0.06);S(SND.ng.gain,(P.noise||0)*(0.6+ENG.rpm));}
    S(SND.sg.gain,ENG.screech*0.05,0.04);S(SND.sf.frequency,wet>0.3?1500:2100);}
  else{S(SND.g.gain,0,0.1);S(SND.wg.gain,0,0.1);S(SND.ng.gain,0,0.1);S(SND.sg.gain,0,0.05);}
  // o veículo mais próximo também faz barulho (ônibus a diesel, moto, elétrico só assobia)
  let best=null,bd=28;if(on){const f=focusPos();for(const v of vehicles){if(v===c||!v.driver&&!v.autopilot||v.dead)continue;const d=Math.hypot(v.pos.x-f.x,v.pos.z-f.z);if(d<bd){bd=d;best=v;}}}
  if(best){const k=engineKind(best),sp=Math.abs(best.speed),fall=Math.pow(1-bd/28,2);
    if(k==='ev'){S(SND.nvg.gain,0);S(SND.nw.frequency,220+sp*30);S(SND.nwg.gain,0.012*fall*Math.min(1,sp/6));}
    else{const P=ENG_PROF[k==='hybrid'?'car':k],r=engineRpm(best,P);S(SND.nwg.gain,0);S(SND.na.frequency,P.idle+P.span*r.rpm);S(SND.nlp.frequency,P.lp0+(P.lp1-P.lp0)*r.rpm*0.6);S(SND.nvg.gain,P.vol*0.6*fall,0.1);}}
  else{S(SND.nvg.gain,0,0.15);S(SND.nwg.gain,0,0.15);}};
// buzina com a cara de cada veículo
const _horn9=horn;
horn=function(){const c=player.car;if(!c)return;const k=engineKind(c);
  if(k==='diesel'){beep(155,0.65,'sawtooth',0.12);beep(185,0.65,'sawtooth',0.1);scare(player.pos.x,player.pos.z,16);}
  else if(k==='moto'){beep(520,0.22,'square',0.08);beep(620,0.22,'square',0.06);scare(player.pos.x,player.pos.z,8);}
  else if(k==='ev'){beep(440,0.28,'triangle',0.12);beep(554,0.28,'triangle',0.1);scare(player.pos.x,player.pos.z,10);}
  else _horn9();};
});
// ---------- amassados e peças soltas ----------
const BROKEN_LIGHT=new THREE.MeshLambertMaterial({color:0x26282b});
function dmgLevel(v){const k=v.hp/v.maxHp;return k>0.7?0:k>0.45?1:k>0.2?2:3;}
function applyDamageLook(v,lvl){const D=v.parts.dm;if(!D)return;v._dl=lvl;const s=v.dmgSide||(v.dmgSide=Math.random()<0.5?-1:1);
  const parts=[D.bf,D.br,D.hood].filter(Boolean);for(const m of parts){const u=m.userData;if(!u.o)u.o={p:m.position.clone(),r:m.rotation.clone()};m.position.copy(u.o.p);m.rotation.copy(u.o.r);}
  D.heads.concat(D.tails).forEach(m=>{if(!m.userData.m0)m.userData.m0=m.material;m.material=m.userData.m0;});
  if(lvl>=1){if(D.bf)D.bf.rotation.z=0.04*s;if(D.br)D.br.rotation.z=-0.03*s;if(D.hood)D.hood.rotation.x+=-0.025;}
  if(lvl>=2){if(D.bf){D.bf.rotation.x=0.22;D.bf.position.y-=0.05;}if(D.hood)D.hood.rotation.x+=-0.05;const h=D.heads[s>0?1:0];if(h)h.material=BROKEN_LIGHT;}
  if(lvl>=3){if(D.br){D.br.rotation.x=-0.3;D.br.position.y-=0.07;}if(D.bf){D.bf.rotation.z=0.12*s;D.bf.position.x+=0.1*s;}D.heads.forEach(h=>h.material=BROKEN_LIGHT);if(D.tails[0])D.tails[0].material=BROKEN_LIGHT;}}
// ---------- passageiros comentando a direção ----------
const RIDE_LINES={
  rafael:{fast:['Isso! Pisa fundo, irmão!','Agora sim, parece piloto!','Uhuul! Ninguém segura a gente!'],slow:['Tá dirigindo igual minha avó. Acelera!','Bora, Lucas, assim a gente chega amanhã.'],crash:['Eita! Mas foi estilo.','Calma, o carro não é nosso... ou é?'],police:['Os home! Despista eles, Lucas!']},
  helena:{fast:['Lucas, devagar! Eu quero chegar viva.','Isso não é corrida!','Você vai matar a gente desse jeito.'],crash:['Você tá maluco?!','Olha a rua, Lucas!'],slow:['Assim tá ótimo. Obrigada.'],police:['Ótimo. Agora a polícia. Era só o que faltava.']},
  marta:{fast:['Filho, cuidado! Vai devagar, pelo amor de Deus.','Ai, meu coração... mais devagar!'],crash:['Jesus amado! Você se machucou?','Lucas! Presta atenção!'],slow:['Isso, meu filho, com calma.'],police:['Lucas, o que foi que você aprontou?!']},
  def:{fast:['Eita, que pressa!','Moço, eu não tô com tanta pressa assim!'],crash:['Opa! Cuidado aí!','Tá louco, motorista?'],slow:[],police:['Polícia atrás da gente?!']}};
const RIDER={id:null,name:null,cd:6,fastT:0,slowT:0,wanted:0};
function currentRider(){if(!mission||!player.car)return null;const d=mission.data||{};if(mission.def===VAIJA_DRIVER&&d.stage==='drive'&&d.pax)return{id:'def',name:d.pax,col:'#7ad0a0'};
  if(d.rider&&CAST[d.rider])return{id:RIDE_LINES[d.rider]?d.rider:'def',name:CAST[d.rider].name,col:CAST[d.rider].col};return null;}
function riderSay(r,kind){const L=(RIDE_LINES[r.id]||RIDE_LINES.def)[kind];if(!L||!L.length)return false;sayLine(r.name,'PASSAGEIRO',mpick(L),r.col);RIDER.cd=12;return true;}
function updateRider(dt,crashed){const r=currentRider();if(!r){RIDER.fastT=RIDER.slowT=0;RIDER.wanted=wanted;return;}const sp=Math.abs(player.car.speed);RIDER.cd-=dt;
  RIDER.fastT=sp>24?RIDER.fastT+dt:0;RIDER.slowT=sp>1.5&&sp<8?RIDER.slowT+dt:0;
  if(crashed&&RIDER.cd<8){riderSay(r,'crash');return;}
  if(wanted>RIDER.wanted&&RIDER.cd<9){riderSay(r,'police');RIDER.wanted=wanted;return;}RIDER.wanted=wanted;
  if(RIDER.cd>0)return;if(RIDER.fastT>2.5){if(riderSay(r,'fast'))RIDER.fastT=0;}else if(RIDER.slowT>10){if(riderSay(r,'slow'))RIDER.slowT=0;}}
const _enterCarStep9=STEP.enterCar.update;
STEP.enterCar.update=function(m,s,dt){const ok=_enterCarStep9(m,s,dt);if(ok&&s.passenger)m.data.rider=s.passenger;return ok;};
// ---------- queda da moto ----------
function throwOffMoto(c,sp){const fx=-Math.sin(c.heading),fz=-Math.cos(c.heading);exitCar();c.speed=0;c.fallen=true;c.mode='parked';
  player.pos.set(c.pos.x+fx*1.6,0.4,c.pos.z+fz*1.6);damagePlayer(6+sp*0.7);if(player.hp>0){player.down=1.8;player.vel.set(fx*sp*0.45,4.5,fz*sp*0.45);player.onGround=false;}
  shake=Math.max(shake,0.8);beep(80,0.25,'sawtooth',0.18);sparks(c.pos.x,0.5,c.pos.z,8);showMsg('💥 Você caiu da moto!');}
const _updateCarsExtra9=updateCarsExtra;
updateCarsExtra=function(dt){_updateCarsExtra9(dt);const c=player.car;let crashed=false;
  if(c){const sp=Math.abs(c.speed),prev=c._ps==null?sp:c._ps;c._ps=sp;if(prev-sp>7&&prev>9)crashed=true;
    if(c.fallen){c.fallen=false;c.parts.bg.position.y=0;}if(crashed&&isMoto(c.type)&&prev>11&&!c.autopilot){throwOffMoto(c,prev);crashed=false;}}
  updateRider(dt,crashed);
  for(const v of vehicles){if(v.fallen&&v!==player.car){v.parts.bg.rotation.z=1.3;v.parts.bg.position.y=0.25;continue;}if(!v.mesh.visible)continue;if(v.parts.dm&&!v.dead){const l=dmgLevel(v);if(l!==v._dl)applyDamageLook(v,l);}}};
// ---------- colisão em vários pontos (ônibus, caminhões e o reboque da carreta) ----------
function vehPts(v,withTrailer){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),o=Math.max(0.1,v.parts.L/2-0.9),n=Math.max(2,Math.ceil(2*o/2.0)+1),out=[];
  for(let i=0;i<n;i++){const s=o-2*o*i/(n-1);out.push({x:v.pos.x+fx*s,z:v.pos.z+fz*s,s});}
  const tr=v.parts.trailer;if(withTrailer&&tr){const len=tr.userData.len||11,pz=tr.position.z,px=v.pos.x-fx*pz,pzz=v.pos.z-fz*pz,ty=v.heading+(v.parts.trailerYaw||0),bx=Math.sin(ty),bz=Math.cos(ty);
    for(let k=1.2;k<len-1;k+=2.1)out.push({x:px+bx*k,z:pzz+bz*k,s:-o-k,tr:true});}
  return out;}
carCircles=function(v){return vehPts(v,true);};
resolveCar=function(v){let hitN=null,hitS=0;const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
  for(const p of vehPts(v,false)){
    let after=-1,again=true;
    while(again){
      again=false;
      const xi=v.pos.x+fx*p.s,zi=v.pos.z+fz*p.s;
      for(const i of colliderCandidateIndices(xi,zi,2,2)){
        if(i<=after)continue;
        const b=colliders[i],cx=v.pos.x+fx*p.s,cz=v.pos.z+fz*p.s;
        if(cx<b.minX-2||cx>b.maxX+2||cz<b.minZ-2||cz>b.maxZ+2)continue;
        const h=circleAABB(cx,cz,1.05,b);
        if(h){v.pos.x+=h.nx*h.pen;v.pos.z+=h.nz*h.pen;hitN=h;hitS=p.s;after=i;again=true;break;}
      }
    }
  }
  const B=boundFor(v.pos.x,v.pos.z)||BOUND,bx=clamp(v.pos.x,B.minX+1,B.maxX-1),bz=clamp(v.pos.z,B.minZ+1,B.maxZ-1);
  if(bx!==v.pos.x||bz!==v.pos.z){hitN={nx:Math.sign(bx-v.pos.x),nz:Math.sign(bz-v.pos.z)};v.pos.x=bx;v.pos.z=bz;}
  if(hitN){const dot=(fx*hitN.nx+fz*hitN.nz)*Math.sign(v.speed),imp=Math.abs(v.speed);
    if(dot<-0.3){if(v===player.car&&imp>6){shake=Math.max(shake,Math.min(1,imp/25));beep(60,0.2,'sawtooth',0.2);sparks(v.pos.x+fx*hitS,0.8,v.pos.z+fz*hitS,6);}
      if(imp>7)damageCar(v,(imp-7)*2.5,false);v.speed*=-0.25;}else v.speed*=0.985;}};
