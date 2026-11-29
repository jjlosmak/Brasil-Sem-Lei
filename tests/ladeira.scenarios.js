(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 function reset(){paused=false;setWeather(0);Wc.rain=0;if(player.car)exitCar();mission=null;story=42;wanted=0;uiMode=null;indoor=null;setMap('porto');player.hp=100;player.down=0;player.vel.set(0,0,0);player.pos.set(0,0.15,-140);tod=11;vehicles.slice().forEach(v=>{if(v!==player.car&&ladIn(v.pos.x,v.pos.z)&&!(typeof VIDA!=='undefined'&&VIDA.cars.includes(v)))removeVehicle(v);});BUS.buses.slice().forEach(b=>{if(ladIn(b.pos.x,b.pos.z)||b.bus&&BUS.stops[b.bus.next]&&BUS.stops[b.bus.next].special==='hill')removeVehicle(b);});BUS.t=999;/* ônibus no morro tem teste próprio */}
 const run=(sec,fn,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);if(fn&&fn())return true;}return false;};
 const S=LAD.road.S;
 check('Alto da Saudade: chão sobe de verdade (entrada no nível da cidade, alto acima de 20 m)',()=>{
   const a=groundY(LAD.EX,-150),top=groundY(LAD.balao.x,LAD.balao.z);if(Math.abs(a)>0.02)throw Error('entrada '+a);if(top<20)throw Error('alto '+top);
   // fora do bairro nada muda
   return groundY(0,-140)===0&&Math.abs(groundY(-17.6,-36)-0.15)<0.01;});
 check('Ladeira curva com meio-fio e inclinação máxima de 12%',()=>{let mg=0;for(let i=1;i<S.length;i++){const g=Math.abs(S[i].h-S[i-1].h)/Math.hypot(S[i].x-S[i-1].x,S[i].z-S[i-1].z);mg=Math.max(mg,g);}
   if(mg>0.12)throw Error('inclinação '+mg);const p=S[150],nx=-p.tz,nz=p.tx;
   const road=groundY(p.x+nx*2,p.z+nz*2),walk=groundY(p.x+nx*(LAD.HW+1),p.z+nz*(LAD.HW+1));if(Math.abs(walk-road-LAD.CURB)>0.01)throw Error('meio-fio '+road+' '+walk);
   let turn=0;for(let i=10;i<S.length;i+=10)turn+=Math.abs(wrapAng(Math.atan2(S[i].tx,S[i].tz)-Math.atan2(S[i-10].tx,S[i-10].tz)));return turn>6;});
 check('Carro sobe a ladeira, faz o retorno no balão e desce sem atravessar o chão',()=>{reset();
   const up=[],down=[];for(let i=6;i<S.length-14;i+=4){const p=S[i];up.push({x:p.x-p.tz*2.1,z:p.z+p.tx*2.1});}
   const B=LAD.balao,a0=Math.atan2(S[S.length-12].z-B.z,S[S.length-12].x-B.x);for(let k=0;k<=8;k++){const a=a0-0.6-k*(Math.PI*2-1.2)/8;up.push({x:B.x+Math.cos(a)*5.5,z:B.z+Math.sin(a)*5.5});}
   for(let i=S.length-14;i>=6;i-=4){const p=S[i];down.push({x:p.x+p.tz*2.1,z:p.z-p.tx*2.1});}
   const v=spawnVehicle({x:S[6].x-S[6].tz*2.1,z:S[6].z+S[6].tx*2.1,heading:Math.atan2(-S[6].tx,-S[6].tz),type:'sedan',mode:'route',fixed:true});
   v.route=up.concat(down);v.ri=0;v.routeSpeed=10;let worst=0,sink=0,maxY=0,reachedTop=false,back=false,frames=0;
   for(let i=0;i<30*260&&!back;i++){T+=1/30;step(1/30);frames++;
     const gy=groundY(v.pos.x,v.pos.z);if(frames>20){worst=Math.max(worst,Math.abs(v.pos.y-gy));const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),o=v.parts.L*0.34,low=Math.min(gy,groundY(v.pos.x+fx*o,v.pos.z+fz*o),groundY(v.pos.x-fx*o,v.pos.z-fz*o));sink=Math.max(sink,low-v.pos.y);}maxY=Math.max(maxY,v.pos.y);
     if(Math.hypot(v.pos.x-B.x,v.pos.z-B.z)<B.r)reachedTop=true;if(reachedTop&&v.ri>=up.length&&v.pos.z>-175)back=true;}
   const ok=reachedTop&&back&&sink<0.08&&worst<0.35&&maxY>20;const info='top '+reachedTop+' back '+back+' sink '+sink.toFixed(3)+' worst '+worst.toFixed(3)+' maxY '+maxY.toFixed(1)+' ri '+v.ri+'/'+v.route.length+' at '+v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1);
   removeVehicle(v);if(!ok)throw Error(info);return true;});
 check('Carro na ladeira inclina junto com a rua',()=>{reset();const p=S[60],v=spawnVehicle({x:p.x,z:p.z,heading:Math.atan2(-p.tx,-p.tz),type:'sedan',mode:'parked',fixed:true});
   player.pos.set(p.x+8,groundY(p.x+8,p.z),p.z);run(0.6);const g=(S[64].h-S[56].h)/Math.hypot(S[64].x-S[56].x,S[64].z-S[56].z),pitch=v.mesh.rotation.x;removeVehicle(v);
   if(Math.abs(g)<0.03)throw Error('trecho plano '+g);return Math.sign(pitch)===Math.sign(g)&&Math.abs(Math.tan(pitch)-g)<0.04;});
 check('Escadaria: degraus de verdade e balizadores barram o carro',()=>{const st=LAD.stairs[0];if(!st)throw Error('sem escadaria');
   let steps=0,last=ladStairAt(st.x,st.zs);for(let z=st.zs;z>=st.ze;z-=0.05){const y=groundY(st.x,z);if(Math.abs(y-last)>0.01){if(Math.abs(Math.abs(y-last)-LAD.STEP)>0.01)throw Error('degrau '+(y-last));steps++;last=y;}}
   if(steps<20)throw Error('poucos degraus '+steps);
   reset();const v=spawnVehicle({x:st.x,z:st.zA+3.5,heading:0,type:'sedan',mode:'parked',fixed:true});player.pos.set(st.x+8,groundY(st.x+8,st.zA+4),st.zA+4);
   for(let i=0;i<60;i++){driveCar(v,1,0,false,1/30);T+=1/30;step(1/30);}const z=v.pos.z;removeVehicle(v);if(z<st.zA-1)throw Error('carro subiu a escada '+z);
   // a pé passa entre os balizadores e sobe
   reset();player.pos.set(st.x+0.5,groundY(st.x+0.5,st.zA+2),st.zA+2);player.group.rotation.y=0;camYaw=0;keys.KeyW=true;run(4);keys.KeyW=false;
   return player.pos.z<st.zA-4&&Math.abs(player.pos.y-groundY(player.pos.x,player.pos.z))<0.3;});
 check('Casas em degraus assentadas no terreno e sólidas',()=>{if(LAD.houses.length<25)throw Error('casas '+LAD.houses.length);
   for(const h of LAD.houses){if(h.floorY<h.minY)throw Error('piso abaixo do chão');const c=Math.cos(h.ry),s=Math.sin(h.ry);
     for(const a of[-1,1])for(const b of[-1,1]){const x=h.x+a*h.hw*c+b*h.hd*s,z=h.z-a*h.hw*s+b*h.hd*c,r=ladNear(x,z);if(r&&r.d<LAD.HW+LAD.SW)throw Error('casa na rua');if(groundY(x,z)>h.floorY+0.01)throw Error('casa enterrada');}}
   const stepped=LAD.houses.filter(h=>h.floorY-h.minY>1.5).length;if(stepped<8)throw Error('poucas em degrau '+stepped);
   reset();const h=LAD.houses[5],fx=Math.sin(h.ry),fz=Math.cos(h.ry);player.pos.set(h.x-fx*(h.hd+1.2),groundY(h.x-fx*(h.hd+1.2),h.z-fz*(h.hd+1.2)),h.z-fz*(h.hd+1.2));
   const yaw=Math.atan2(-fx,-fz);player.group.rotation.y=yaw+Math.PI;camYaw=yaw+Math.PI;keys.KeyW=true;run(2);keys.KeyW=false;
   const dx=player.pos.x-h.x,dz=player.pos.z-h.z,lx=dx*Math.cos(h.ry)-dz*Math.sin(h.ry),lz=dx*Math.sin(h.ry)+dz*Math.cos(h.ry);return !(Math.abs(lx)<h.hw&&Math.abs(lz)<h.hd);});
 check('Mirante plano no alto com guarda-corpo e balão de retorno',()=>{const m=LAD.mirante,B=LAD.balao;
   if(Math.abs(groundY((m.minX+m.maxX)/2,(m.minZ+m.maxZ)/2)-m.h)>0.01)throw Error('mirante');if(m.h<20)throw Error('mirante baixo');
   if(Math.abs(groundY(B.x+3,B.z-3)-B.h)>0.01)throw Error('balão');
   reset();player.pos.set((m.minX+m.maxX)/2,m.h,m.maxZ-3);player.group.rotation.y=Math.PI;camYaw=Math.PI;keys.KeyW=true;run(3);keys.KeyW=false;return player.pos.z<m.maxZ&&Math.abs(player.pos.y-m.h)<0.05;});
 check('Entrada aberta pela rua x=-84 e limites do bairro seguram o jogador',()=>{reset();player.pos.set(LAD.EX+1,0,-145);player.group.rotation.y=0;camYaw=0;keys.KeyW=true;run(3);keys.KeyW=false;if(player.pos.z>-158)throw Error('não entrou '+player.pos.z);
   reset();player.pos.set(-110,groundY(-110,-157),-157);player.group.rotation.y=Math.PI;camYaw=Math.PI;keys.KeyW=true;run(2);keys.KeyW=false;if(player.pos.z>LAD.ZS)throw Error('passou o muro sul '+player.pos.z);
   reset();player.pos.set(-30,0.15,-150);player.group.rotation.y=0;camYaw=0;keys.KeyW=true;run(2);keys.KeyW=false;return player.pos.z>=BOUND.minZ-0.01;});
 check('Segunda ligação: Rua das Lavadeiras sai da rua x=-140 e chega na ladeira de carro',()=>{const Q=LAD.road2.S;if(!Q)throw Error('sem rua');
   let mg=0;for(let i=1;i<Q.length;i++)mg=Math.max(mg,Math.abs(Q[i].h-Q[i-1].h)/Math.hypot(Q[i].x-Q[i-1].x,Q[i].z-Q[i-1].z));if(mg>0.12)throw Error('inclinação '+mg);
   if(Math.abs(groundY(-140,-150))>0.02)throw Error('entrada '+groundY(-140,-150));reset();vehicles.slice().forEach(o=>{if(o!==player.car&&Math.hypot(o.pos.x-(-140),o.pos.z-(-135))<40)removeVehicle(o);});
   const pts=[{x:-138,z:-138}];for(let i=4;i<Q.length-6;i+=3){const p=Q[i];pts.push({x:p.x-p.tz*2.1,z:p.z+p.tx*2.1});}const MS=LAD.road.S,J=MS[LAD.road2.joinIdx+18];for(let i=LAD.road2.joinIdx+4;i<=LAD.road2.joinIdx+18;i+=4){const p=MS[i];pts.push({x:p.x-p.tz*2.1,z:p.z+p.tx*2.1});}
   const v=spawnVehicle({x:-138,z:-132,heading:0,type:'sedan',mode:'route',fixed:true});v.route=pts;v.ri=0;v.routeSpeed=8;let sink=0,ok=false;
   for(let i=0;i<30*40&&!ok;i++){T+=1/30;step(1/30);const fx=-Math.sin(v.heading),fz=-Math.cos(v.heading),o=v.parts.L*0.34,gy=Math.min(groundY(v.pos.x,v.pos.z),groundY(v.pos.x+fx*o,v.pos.z+fz*o),groundY(v.pos.x-fx*o,v.pos.z-fz*o));if(i>20)sink=Math.max(sink,gy-v.pos.y);if(Math.hypot(v.pos.x-J.x,v.pos.z-J.z)<5)ok=true;}
   const info=v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1)+' sink '+sink.toFixed(3);removeVehicle(v);if(!ok||sink>0.08)throw Error(info);
   reset();player.pos.set(-140,0,-145);player.group.rotation.y=0;camYaw=0;keys.KeyW=true;run(2.5);keys.KeyW=false;return player.pos.z<-155;});
 check('Mapa de Porto Dourado mostra o morro e a câmera não entra no chão',()=>{if(!MAPC.porto||MAPC.porto.z0>LAD.Z0)throw Error('mapa');reset();
   const p=S[200];player.pos.set(p.x,groundY(p.x,p.z),p.z);camInit=false;camPitch=-0.6;for(let i=0;i<20;i++)updateCamera(1/30);camPitch=0.12;
   return camera.position.y>=ladMeshH(camera.position.x,camera.position.z)+0.5||!ladIn(camera.position.x,camera.position.z);});
 reset();BUS.t=0;
 return results;
})()
