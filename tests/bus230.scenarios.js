(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 paused=false;story=42;setWeather(0);Wc.rain=0;if(player.car)exitCar();mission=null;wanted=0;uiMode=null;indoor=null;setMap('porto');player.pos.set(0,0.15,-140);
 for(let i=0;i<10&&!BUS.ready;i++){T+=1/30;step(1/30);}
 check('Linha 230 ganhou os pontos Beira-Mar e Alto da Saudade, com abrigo e banco',()=>{const sp=BUS.stops.filter(s=>s.special);if(sp.length!==2)throw Error('pontos novos '+sp.length);
   for(const s of sp){if(!s.sh||s.sh.seats.length!==4)throw Error('abrigo '+s.name);if(BUS.stops.indexOf(s)!==s.k)throw Error('ordem');}
   const h=sp.find(s=>s.special==='hill');if(Math.abs(groundY(h.sh.seats[0].x,h.sh.seats[0].z)-LAD.mirante.h)>0.05)throw Error('abrigo do mirante fora do deck');
   return BUS.stops.length>=9;});
 function ride(kind){const k=BUS.stops.findIndex(s=>s.special===kind),prevK=(k-1+BUS.stops.length)%BUS.stops.length,st=BUS.stops[k];
   BUS.buses.slice().forEach(b=>{removeVehicle(b);});BUS.buses.length=0;BUS.t=999;
   const pv=BUS.stops[prevK];const v=spawnVehicle({x:pv.x,z:pv.z,heading:pv.heading,type:'bus',mode:'parked',fixed:true,color:0x1a5fd0});v.driver=true;v.rideCar=true;v.busLine=true;v.routeSpeed=9;
   v.bus={si:prevK,state:'dwell',t:0,next:k,board:[],alight:0,pt:1};BUS.buses.push(v);let arrived=false,back=false,wrong=null,sink=0;
   // Lucas observa da orla sem bloquear a pista à frente do ônibus durante todo o teste.
   player.pos.set(161,0.15,34);
   for(let f=0;f<30*400&&!back;f++){T+=1/30;step(1/30);
     if(kind==='av'&&v.pos.z>170&&v.pos.z<312&&v.bus.state==='drive'&&Math.abs(v.pos.x-130.25)>1.6&&Math.abs(v.pos.x-149.75)>1.6)wrong=v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1);
     if(f>30&&(ladIn(v.pos.x,v.pos.z)||avIn(v.pos.x,v.pos.z)))sink=Math.max(sink,groundY(v.pos.x,v.pos.z)-0.35-v.pos.y);
     if(v.bus.si===k&&v.bus.state==='dwell'&&!arrived){arrived=Math.hypot(v.pos.x-st.x,v.pos.z-st.z);}
     if(arrived&&v.bus.si===(k+1)%BUS.stops.length&&v.bus.state==='dwell')back=true;}
   const info=kind+' arrived '+arrived+' back '+back+' at '+v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1)+' si '+v.bus.si+' state '+v.bus.state;removeVehicle(v);BUS.buses.length=0;BUS.t=0;
   if(!arrived||arrived>7)throw Error('não chegou no ponto: '+info);if(!back)throw Error('não seguiu para o próximo: '+info);if(wrong)throw Error('saiu do corredor de ônibus em '+wrong);if(sink>0.2)throw Error('afundou '+sink);return true;}
 check('Ônibus 230 sobe a ladeira, para no Mirante, faz a volta no balão e desce para o próximo ponto',()=>ride('hill'));
 check('Ônibus 230 desce a Beira-Mar pelo corredor, para, faz o retorno e volta pelo corredor',()=>ride('av'));
 function onibus(x,z,heading,bus){BUS.buses.slice().forEach(b=>removeVehicle(b));BUS.buses.length=0;BUS.t=999;
   const v=spawnVehicle({x,z,heading,type:'bus',mode:'parked',fixed:true,color:0x1a5fd0});v.driver=true;v.rideCar=true;v.busLine=true;v.routeSpeed=9;v.bus=bus;BUS.buses.push(v);return v;}
 check('Ônibus parado bem na frente do abrigo do Mirante sai do balão sem ficar rodando',()=>{const k=BUS.stops.findIndex(s=>s.special==='hill'),st=BUS.stops[k];
   const v=onibus(st.x,st.z,st.heading,{si:k,state:'dwell',t:0,next:(k+1)%BUS.stops.length,board:[],alight:0,pt:1});player.pos.set(161,0.15,34);
   let saiu=false;for(let f=0;f<30*40&&!saiu;f++){T+=1/30;step(1/30);saiu=Math.hypot(v.pos.x-LAD.balao.x,v.pos.z-LAD.balao.z)>20;}
   const info='ri '+v.ri+' em '+v.pos.x.toFixed(1)+','+v.pos.z.toFixed(1);removeVehicle(v);BUS.buses.length=0;if(!saiu)throw Error('preso no balão: '+info);return true;});
 check('Ônibus saindo da curva passa pelo carro parado na outra faixa',()=>{const k=BUS.stops.findIndex(s=>s.special==='av'),h=-2.89;
   vehicles.filter(o=>Math.hypot(o.pos.x-137,o.pos.z+10)<45).forEach(o=>removeVehicle(o));
   const v=onibus(137.1,-20.9,h,{si:(k-1+BUS.stops.length)%BUS.stops.length,state:'drive',next:k,board:[],alight:0,pt:1,dt:0});
   v.mode='route';v.route=[{x:137.1-Math.sin(h)*12,z:-20.9-Math.cos(h)*12},{x:140,z:20}];v.ri=0;
   const fx=-Math.sin(h),fz=-Math.cos(h),carro=spawnVehicle({x:137.1+fx*9.1+fz*2.9,z:-20.9+fz*9.1-fx*2.9,heading:h+2.88,type:'taxi',mode:'parked',fixed:true,color:0xffcc00});
   const gap=trafficGap(v,false);let andou=0;for(let f=0;f<30*20&&andou<8;f++){T+=1/30;aiRoute(v,1/30);andou=Math.hypot(v.pos.x-137.1,v.pos.z+20.9);}
   removeVehicle(carro);removeVehicle(v);BUS.buses.length=0;if(!(gap<2.6))throw Error('cenário não montou a fila: '+gap);if(andou<8)throw Error('andou só '+andou.toFixed(1)+' m');return true;});
 check('Descer do ônibus no Mirante: Lucas desce os degraus e fica no deck, não dentro do morro',()=>{const k=BUS.stops.findIndex(s=>s.special==='hill'),st=BUS.stops[k];
   BUS.buses.slice().forEach(b=>removeVehicle(b));BUS.buses.length=0;BUS.t=999;const v=spawnVehicle({x:st.x,z:st.z,heading:st.heading,type:'bus',mode:'parked',fixed:true,color:0x1a5fd0});v.driver=true;v.rideCar=true;v.busLine=true;
   v.bus={si:k,state:'dwell',t:6,next:(k+1)%BUS.stops.length,board:[],alight:0,pt:1};BUS.buses.push(v);for(let i=0;i<20;i++){T+=1/30;step(1/30);}money=Math.max(money,10);
   const d=busDoor(v,0.8);player.pos.set(d.x,groundY(d.x,d.z),d.z);const it=busInteraction();if(!it||!it.fn)throw Error('não deu para pegar o ônibus');it.fn();for(let i=0;i<6;i++){T+=1/30;step(1/30);}
   leaveBus();const y0=player.pos.y;for(let i=0;i<75;i++){T+=1/30;step(1/30);}if(uiMode==='busexit')uiMode=null;BUS_EXIT.on=false;
   const gy=groundY(player.pos.x,player.pos.z),py=player.pos.y,info='y0 '+y0.toFixed(2)+' y '+py.toFixed(2)+' chão '+gy.toFixed(2);removeVehicle(v);BUS.buses.length=0;BUS.t=0;player.pos.set(0,0.15,-140);
   if(y0<v.pos.y-0.2)throw Error('começou dentro do morro '+info);if(!(Math.abs(py-gy)<0.3&&gy>20))throw Error(info);return true;});
 return results;
})()
