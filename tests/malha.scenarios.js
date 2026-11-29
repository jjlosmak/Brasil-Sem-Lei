(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;setWeather(0);Wc.rain=0;if(player.car)exitCar();mission=null;story=42;wanted=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);tod=11;vehicles.slice().forEach(v=>{if(v!==player.car&&ladIn(v.pos.x,v.pos.z)&&!(typeof VIDA!=='undefined'&&VIDA.cars.includes(v)))removeVehicle(v);});BUS.buses.slice().forEach(b=>{if(ladIn(b.pos.x,b.pos.z)||b.bus&&BUS.stops[b.bus.next]&&BUS.stops[b.bus.next].special==='hill')removeVehicle(b);});BUS.t=999;/* ônibus no morro tem teste próprio */}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const ow=MALHA.oneway;
 check('Mão única: binário escolhido sem ponto de ônibus do lado proibido',()=>{if(ow.length<1)throw Error('nenhuma rua de mão única');
   for(const st of ow){for(const s of BUS.stops.map(b=>b.sh))if(malhaShelterConflict(st,s))throw Error('ponto de ônibus na contramão');
     NODES.forEach((nd,a)=>{if((st.ax==='z'?nd.z:nd.x)!==st.r)return;for(const b of nd.n){const o=NODES[b];if((st.ax==='z'?o.z:o.x)!==st.r)continue;if(Math.sign(st.ax==='z'?o.x-nd.x:o.z-nd.z)!==st.dir)throw Error('aresta proibida '+a+'>'+b);}});}
   // todo cruzamento continua com saída e com chegada
   return NODES.every((nd,i)=>nd.n.length>0&&NODES.some(o=>o.n.includes(i)));});
 check('GPS acha rota respeitando a mão única',()=>{const st=ow[0],P=(t)=>st.ax==='z'?{x:t,z:st.r}:{x:st.r,z:t};
   const from=P(st.dir>0?120:-120),to=P(st.dir>0?-120:120),A=nearestNode(from.x,from.z),B=nearestNode(to.x,to.z),path=roadPath(A,B);
   if(path[0]!==A||path[path.length-1]!==B)throw Error('rota não chegou');for(let i=1;i<path.length;i++)if(!malhaAllowed(path[i-1],path[i]))throw Error('passa pela contramão');
   return path.length>3;});
 check('IA nunca entra na contramão da rua de mão única',()=>{reset();const st=ow[0],cars=[];
   for(let k=0;k<8;k++){const v=spawnOnRoad('civ','sedan',0);if(v)cars.push(v);}
   // alguns carros nascem já na rua de mão única
   for(let i=0;i<ROADS.length-1;i++){const a=st.dir>0?i:i+1,b=st.dir>0?i+1:i,A=st.ax==='z'?NODES.findIndex(n=>n.z===st.r&&n.x===ROADS[a]):NODES.findIndex(n=>n.x===st.r&&n.z===ROADS[a]),
     B=st.ax==='z'?NODES.findIndex(n=>n.z===st.r&&n.x===ROADS[b]):NODES.findIndex(n=>n.x===st.r&&n.z===ROADS[b]),na=NODES[A],nb=NODES[B],dx=Math.sign(nb.x-na.x),dz=Math.sign(nb.z-na.z),x=(na.x+nb.x)/2-dz*LANE,z=(na.z+nb.z)/2+dx*LANE;
     if(freeSpot(x,z,9))cars.push(spawnVehicle({x,z,heading:Math.atan2(-dx,-dz),mode:'civ',type:'sedan',fixed:true,A,B,wp:[segPt(A,B,LANE,true)]}));}
   let bad=null;for(let f=0;f<30*45&&!bad;f++){T+=1/30;step(1/30);if(f%10)continue;
     for(const v of vehicles){if(v.mode!=='civ'||v.dead||v.panic>0||v===player.car)continue;const on=st.ax==='z'?Math.abs(v.pos.z-st.r)<HRW:Math.abs(v.pos.x-st.r)<HRW;if(!on||v.speed<2)continue;/* ré para desenroscar não é contramão */
       const t=st.ax==='z'?v.pos.x:v.pos.z;if(ROADS.some(R=>Math.abs(t-R)<HRW+3))continue;const mv=st.ax==='z'?-Math.sin(v.heading)*v.speed:-Math.cos(v.heading)*v.speed;
       if(Math.sign(mv)!==st.dir&&Math.abs(mv)>1.5)bad=v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1)+' mv '+mv.toFixed(1);}}
   cars.forEach(v=>{if(vehicles.includes(v))removeVehicle(v);});if(bad)throw Error('contramão em '+bad);return true;});
 check('IA sobe a ladeira, faz o retorno no balão da rua sem saída e volta para a cidade',()=>{reset();
   for(const [entry,exit] of[['ladeira','lavadeiras'],['lavadeiras','ladeira']]){const sx=entry==='ladeira'?-84:-140,G=malhaNode(sx,-140);
     const v=spawnVehicle({x:sx+LANE,z:-128,heading:0,mode:'civ',type:'sedan',fixed:true,A:malhaNode(sx,-84),B:G,wp:[]});malhaStartTrip(v,entry,exit);v.exitNodeFallback=v.hill.exitNode;
     let top=false,back=false,sink=0,ex=null;for(let f=0;f<30*150&&!back;f++){T+=1/30;step(1/30);if(Math.hypot(v.pos.x-LAD.balao.x,v.pos.z-LAD.balao.z)<LAD.balao.r)top=true;
       if(f>30&&ladIn(v.pos.x,v.pos.z)){const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),o=v.parts.L*0.34,gy=Math.min(groundY(v.pos.x,v.pos.z),groundY(v.pos.x+fx*o,v.pos.z+fz*o),groundY(v.pos.x-fx*o,v.pos.z-fz*o));sink=Math.max(sink,gy-v.pos.y);}
       if(top&&!v.hill&&!ex)ex={x:v.pos.x,z:v.pos.z};if(ex&&v.pos.z>-142)back=true;}
     const near=vehicles.filter(o=>o!==v&&Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z)<20).map(o=>o.type+'/'+o.mode+(o.hill?'/morro':'')+'@'+o.pos.x.toFixed(0)+','+o.pos.z.toFixed(0)+' v'+o.speed.toFixed(1)).join(' ')+' | pedestres '+peds.filter(p=>Math.hypot(p.pos.x-v.pos.x,p.pos.z-v.pos.z)<8).map(p=>p.pos.x.toFixed(0)+','+p.pos.z.toFixed(0)).join(' ')+' | espera '+(v.wait||0).toFixed(1)+' fantasma '+(v.ghost||0).toFixed(1)+' sp '+v.speed.toFixed(1);const info=near+' || '+entry+'>'+exit+' top '+top+' back '+back+' sink '+sink.toFixed(3)+' at '+v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1)+' wp '+(v.wp?v.wp.length:0);removeVehicle(v);
     if(!top||!back||sink>0.1)throw Error(info);
     if(!ex||Math.abs(ex.x-(exit==='ladeira'?-84:-140))>8)throw Error('saiu pela rua errada '+info+' saída '+(ex&&ex.x.toFixed(1)));}
   return true;});
 check('IA da cidade escolhe subir o morro sozinha ao chegar na entrada',()=>{reset();vehicles.slice().forEach(o=>{if(o!==player.car&&Math.hypot(o.pos.x-(-84),o.pos.z-(-125))<45)removeVehicle(o);});const p0=MALHA.prob;MALHA.prob=1;const G=malhaNode(-84,-140);
   const v=spawnVehicle({x:-84+LANE,z:-118,heading:0,mode:'civ',type:'sedan',fixed:true,A:malhaNode(-84,-84),B:G,wp:[{x:-84+LANE,z:-130}]});
   const ok=run(45,()=>!!v.hill&&v.pos.z<-152);MALHA.prob=p0;const info=v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1)+' B '+v.B+' wp '+(v.wp?v.wp.length:'-')+' hill '+!!v.hill+' sp '+v.speed.toFixed(1)+' panic '+(v.panic||0).toFixed(1)+' wait '+(v.wait||0).toFixed(1)+' luz '+lightState('NS')+' mode '+v.mode+' perto: '+vehicles.filter(o=>o!==v&&Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z)<14).map(o=>o.type+'/'+o.mode+'@'+o.pos.x.toFixed(0)+','+o.pos.z.toFixed(0)).join(' ');removeVehicle(v);if(!ok)throw Error(info);return true;});
 check('Carro devolvido à IA no morro e carro em pânico descem pela rua (não ficam presos)',()=>{reset();const S=LAD.road.S,p=S[200];
   const v=spawnVehicle({x:p.x,z:p.z,heading:Math.atan2(-p.tx,-p.tz),mode:'parked',type:'sedan',fixed:true});setCivRoute(v);
   const p2=S[60],w=spawnVehicle({x:p2.x,z:p2.z,heading:Math.atan2(-p2.tx,-p2.tz),mode:'civ',type:'sedan',fixed:true,A:0,B:0,wp:[]});malhaStartTrip(w,'ladeira','ladeira');malhaResume(w);panicNear(p2.x,p2.z,50);
   let o1=false,o2=false;for(let i=0;i<30*120&&!(o1&&o2);i++){T+=1/30;step(1/30);if(!v.hill&&v.pos.z>-145)o1=true;if(!w.hill&&w.pos.z>-145)o2=true;}
   const info=o1+' '+o2+' '+v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1)+' '+w.pos.x.toFixed(1)+','+w.pos.z.toFixed(1);removeVehicle(v);removeVehicle(w);if(!o1||!o2)throw Error(info);return true;});
 check('GPS até o Mirante da Saudade segue a ladeira, sem atravessar casa',()=>{const m=LAD.mirante,to={x:(m.minX+m.maxX)/2,z:m.minZ-1},pts=routePoints({x:30,z:-140},to);
   const inHill=pts.filter(p=>ladIn(p.x,p.z));if(inHill.length<20)throw Error('rota não sobe o morro '+inHill.length);
   for(const p of inHill.slice(1,-1)){const r=ladNear(p.x,p.z);if(!r||r.d>LAD.HW)throw Error('ponto fora da rua '+p.x.toFixed(1)+','+p.z.toFixed(1));}
   const back=routePoints(to,{x:30,z:-140});return back.filter(p=>ladIn(p.x,p.z)).length>=20&&Math.hypot(back[back.length-1].x-30,back[back.length-1].z+140)<1;});
 reset();BUS.t=0;
 return results;
})()
