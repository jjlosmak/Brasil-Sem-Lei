'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async function pair(first,url,artifacts){
  const browser=first.context().browser(),runs=[];
  {
    const p=runs.length?await browser.newPage({viewport:{width:1280,height:800}}):first, errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await p.addInitScript(()=>{let seed=20261206;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);requestAnimationFrame=()=>0;});
    await p.goto(url,{waitUntil:'networkidle',timeout:80000});
    await p.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:60000,polling:100});
    const row=await p.evaluate(()=>{
      const key='santaesperanca_save_v1',saved=localStorage.getItem(key);
      started=true;paused=false;story=42;ST.intro=true;uiMode=null;mission=null;wanted=0;indoor=null;
      document.querySelector('#title').style.display='none';
      setMap('porto');setWeather(2,true);wTimer=9999;player.pos.set(0,.15,-140);
      const dt=1/30;for(let i=0;i<10&&!BUS.ready;i++){T+=dt;step(dt);}
      for(const b of BUS.buses.slice())removeVehicle(b);BUS.buses.length=0;BUS.t=999;
      const k=BUS.stops.findIndex(s=>s.special==='hill'),prev=(k-1+BUS.stops.length)%BUS.stops.length,st=BUS.stops[k];
      const c=spawnVehicle({x:-88.46487712357616,z:-156.91410128979615,heading:3.829154274646061,type:'compact',mode:'parked',fixed:true,color:0x809a8b});
      c.driver=true;
      if(!malhaStartTrip(c,'ladeira','ladeira'))throw Error('Saída da ladeira não encontrada');
      // Same outbound position and upcoming points in both runs (the original
      // ambient record only gives position/heading; this is a controlled reconstruction).
      const tail=c.hill.pts.slice(-5);c.wp=tail.slice(tail.findIndex(p=>p.z>c.pos.z+1));
      c.hill.idx=c.hill.pts.length-c.wp.length;c.mode='parked';
      const b=spawnVehicle({x:-82.14664057948,z:-118,heading:.08018156174,type:'bus',mode:'parked',fixed:true,color:0x283eaa});
      b.driver=true;b.rideCar=true;b.busLine=true;b.routeSpeed=9;
      b.bus={si:prev,state:'drive',t:0,next:k,board:[],alight:0,pt:1,dt:0,lastRi:0};
      b.route=[{x:-82.1,z:-144},{x:-82.15,z:-151},...st.before.filter(p=>p.z<-151),{x:st.x,z:st.z,stop:true}];
      b.ri=0;b.mode='route';BUS.buses.push(b);

      const before={bus:[b.pos.x,b.pos.z,b.heading],car:[c.pos.x,c.pos.z,c.heading],wp:c.wp.slice(),shared:trafficOverlap(b,b.pos.x,b.pos.z,b.heading,c)};
      let contact=0,exited=null,entered=null;const trace=[];
      for(let i=0;i<30*85;i++){
        T+=dt;step(dt);const t=(i+1)*dt;
        if(trafficOverlap(b,b.pos.x,b.pos.z,b.heading,c)>.035)contact++;
        if(i===360)c.mode='civ';
        if(!exited&&c.pos.z>=-145)exited=t;

        if(!entered&&b.pos.z<-151.05)entered=t;
        if(i%30===0)trace.push({t,b:[b.pos.x,b.pos.z,b.speed],c:[c.pos.x,c.pos.z,c.speed],gate:hillHasTraffic(b),gap:trafficGap(c,false),ns:lightState('NS'),cwp:c.wp?.[0]??null});
        if(exited&&entered)break;
      }
      return {before,entered,exited,contact,trace,savePreserved:localStorage.getItem(key)===saved};
    });
    assert.deepEqual(errors,[]);runs.push(row);await p.close();
  }
  await fs.writeFile(path.join(artifacts,'marco9-mirante-porteira-runtime.json'),JSON.stringify({runs},null,2)+'\n');
  const [r]=runs,holding=r.trace.filter(x=>x.t>7&&x.t<12);
  assert(r.savePreserved&&r.before.shared<0&&r.exited&&r.entered>r.exited&&r.contact===0,JSON.stringify(r));
  assert(holding.length>2&&holding.every(x=>x.gate&&x.b[1]>-127&&x.b[2]<.15),JSON.stringify(r));
  console.log(JSON.stringify(runs.map(({trace,...r})=>({...r,first:trace[0],last:trace.at(-1)}))));
};
