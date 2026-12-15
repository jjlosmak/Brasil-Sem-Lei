'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
module.exports=async function detour(first,url,artifacts){
  const browser=first.context().browser(),runs=[];
  for(const layout of ['livre','picape','sem-saida','passageiro']){
    const p=runs.length?await browser.newPage({viewport:{width:1280,height:800}}):first,errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await p.addInitScript(()=>{let seed=20261205;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;});
    await p.goto(url,{waitUntil:'networkidle',timeout:80000});
    await p.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:60000,polling:100});
    const run=await p.evaluate(({layout})=>{
      const key='santaesperanca_save_v1',save=localStorage.getItem(key);
      started=true;paused=false;story=42;ST.intro=true;uiMode=null;mission=null;wanted=0;indoor=null;
      document.querySelector('#title').style.display='none';
      setMap('porto');setWeather(2,true);wTimer=9999;player.pos.set(0,.15,-120);
      const dt=1/30;for(let i=0;i<10&&!BUS.ready;i++){T+=dt;step(dt);}
      for(const b of BUS.buses.slice())removeVehicle(b);BUS.buses.length=0;BUS.t=999;
      const k=BUS.stops.findIndex(s=>s.special==='hill'),following=(k+1)%BUS.stops.length,st=BUS.stops[k];
      const i=st.after.findIndex(p=>p.z>-164),start=st.after[i],ahead=st.after[i+1];
      const park=(x,z,heading)=>spawnVehicle({x,z,heading,type:'pickup',mode:'parked',fixed:true,color:0xb87959});
      const pickups=layout==='livre'?[]:[park(-82.68281187683152,-135.21443737967866,-6.154792339567775)];
      if(layout==='sem-saida')pickups.push(park(-86.2,-128,Math.PI),park(-101,-142.2,Math.PI/2));
      const before=pickups.map(o=>[o.pos.x,o.pos.z,o.heading]);
      const v=spawnVehicle({x:start.x,z:start.z,heading:Math.atan2(start.x-ahead.x,start.z-ahead.z),type:'bus',mode:'parked',fixed:true,color:0x2a518f});
      v.driver=true;v.rideCar=true;v.busLine=true;v.routeSpeed=9;
      v.bus={si:k,next:following,state:'dwell',t:0,board:[],alight:0,pt:1};BUS.buses.push(v);
      if(layout==='passageiro'){money=Math.max(money,3);boardBus(v);}
      const decisions=[],choose0=RouteClearance.choose.bind(RouteClearance),half=vLen(v)/2,width=vHalfW(v);
      RouteClearance.choose=(actor,plan,options,map)=>{
        const r=choose0(actor,plan,options,map);
        if(decisions.at(-1)?.action!==r.action){
          const alternatives=options.map(o=>{const z=RouteClearance.sweep(actor,o.points,map);return {id:o.id,safe:z.safe,onRoad:z.onRoad,feasible:z.feasible,hits:z.hits.length};});
          decisions.push({actor,action:r.action,id:r.id,initial:r.initial.hits.length,alternatives});
        }
        return r;
      };
      const grid=Array.from({length:29},(_,i)=>-half+2*half*i/28)
        .flatMap(l=>Array.from({length:9},(_,i)=>[l,-width+2*width*i/8]));
      const trace=[];let reached=null,contact=0,outside=0,maxStill=0,still=0,minZ=Infinity,maxZ=-Infinity;
      for(let n=0;n<30*145;n++){
        T+=dt;step(dt);const t=(n+1)*dt;
        if(pickups.some(o=>trafficOverlap(v,v.pos.x,v.pos.z,v.heading,o)>.035))contact++;
        const x=v.pos.x,z=v.pos.z;minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);
        if(z<-125&&z>-165&&x>-111&&x<-58){
          const h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h);
          let out=false;
          for(const [l,s] of grid)if(!trafficRoad(x+l*fx-s*fz,z+l*fz+s*fx)){out=true;break;}
          if(out)outside++;
        }
        if(Math.abs(v.speed)<.15){still+=dt;maxStill=Math.max(maxStill,still);}else still=0;
        if(n%30===0)trace.push({t,x,z,heading:v.heading,ri:v.ri,waiting:!!v.cityJoin?.waiting,choice:v.cityRejoinChoice??null,goal:v.route?.[v.ri]});
        if(v.bus.si===following&&v.bus.state==='dwell'){reached=t;break;}
        if(layout==='sem-saida'&&still>45)break;
      }
      return {layout,reached,contact,outside,choice:v.cityRejoinChoice??null,maxStill,minZ,maxZ,
        before,decisions,riderKept:BUS.rider===v&&player.car===v&&v.autopilot,after:pickups.map(o=>[o.pos.x,o.pos.z,o.heading]),saveSame:localStorage.getItem(key)===save,trace};
    },{layout});
    assert.deepEqual(errors,[]);runs.push(run);await p.close();
  }
  await fs.writeFile(path.join(artifacts,'marco9-desvio.json'),JSON.stringify(runs,null,2)+'\n');
  const [livre,picape,semSaida,passageiro]=runs;
  for(const r of runs){
    assert(r.saveSame&&r.contact===0&&r.outside===0,JSON.stringify({layout:r.layout,contact:r.contact,outside:r.outside}));
    assert.deepEqual(r.after,r.before,'Os obstáculos não podem mudar de lugar');
  }
  assert(livre.reached&&livre.choice===null,'Pista livre deve conservar a rota');
  assert(picape.reached&&picape.choice,'Com alternativa segura, deve chegar ao mesmo ponto');
  assert(semSaida.reached===null&&semSaida.choice===null&&semSaida.maxZ<-151&&semSaida.trace.some(t=>t.waiting),
    'Sem alternativa segura, esperar antes de fechar a passagem');
  assert(passageiro.reached&&passageiro.choice&&passageiro.riderKept,'Passageiro não dirige nem perde a viagem no desvio');
  console.log(JSON.stringify(runs.map(({trace,...r})=>({...r,last:trace.at(-1)}))));
};
