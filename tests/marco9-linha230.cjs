'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function auditLine230(first,url,artifacts){
  const browser=first.context().browser(), errors=[], runs=[];
  let page=first;
  const focus=process.argv.includes('--marco9-linha230-foco');
  for(const kind of ['hill','av'])for(const rainy of [false,true]){
    if(focus&&!(kind==='av'&&rainy))continue;
    if(runs.length){await page.close();page=await browser.newPage({viewport:{width:1280,height:800}});}
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(()=>{
      let seed=20261204;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;
    });
    await page.goto(url,{waitUntil:'networkidle',timeout:80000});
    await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:60000,polling:100});
    const row=await page.evaluate(({kind,rainy,focus})=>{
      const saveKey='santaesperanca_save_v1',save=localStorage.getItem(saveKey);
      started=true;paused=false;story=42;ST.intro=true;uiMode=null;mission=null;wanted=0;indoor=null;
      document.querySelector('#title').style.display='none';
      setMap('porto');setWeather(rainy?2:0,true);wTimer=9999;
      player.pos.set(0,.15,-140);
      for(let i=0;i<10&&!BUS.ready;i++){T+=1/30;step(1/30);}
      const k=BUS.stops.findIndex(s=>s.special===kind);
      if(k<0)throw Error('Ponto especial não encontrado: '+kind);
      const prevK=(k-1+BUS.stops.length)%BUS.stops.length,nextK=(k+1)%BUS.stops.length;
      const start=BUS.stops[prevK],target=BUS.stops[k];
      for(const b of BUS.buses.slice())removeVehicle(b);
      BUS.buses.length=0;BUS.t=999;
      const v=spawnVehicle({x:start.x,z:start.z,heading:start.heading,type:'bus',mode:'parked',fixed:true,color:0x1a5fd0});
      v.driver=true;v.rideCar=true;v.busLine=true;v.routeSpeed=9;
      v.bus={si:prevK,state:'dwell',t:0,next:k,board:[],alight:0,pt:1};BUS.buses.push(v);
      player.pos.set(161,.15,34);
      const dt=1/30, half=vLen(v)/2, side=vHalfW(v);
      const names=['fL','fM','fR','midL','midM','midR','rL','rM','rR'];
      const stages={};let ticks=0, arriving=null,departing=null,next=null;
      let longestStill=0,still=0,seenNpcs=vehicles.length,wetMin=wet,wetMax=wet,stall=null;
      const point=(x,z)=>({x,z});
      function sample(phase,time) {
        const x=v.pos.x,y=v.pos.y,z=v.pos.z,h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h);
        const p=stages[phase]??={n:0,outsideEnvelopeFrames:0,engineOffFrames:0,miss:Object.fromEntries(names.map(n=>[n,0])),first:null,last:null,contactFrames:0,maxGroundAboveCenter:0,maxLaneOffset:null};
        p.n++;
        const outside=[];let n=0;
        for(const longitudinal of [half,0,-half])for(const across of [side,0,-side]){
          const xx=x+longitudinal*fx-across*fz,zz=z+longitudinal*fz+across*fx;
          if(!trafficRoad(xx,zz)){p.miss[names[n]]++;outside.push(names[n]);}
          n++;
        }
        if(trafficOffRoad(v,x,z,h))p.engineOffFrames++;
        if(outside.length){
          const m={time,...point(x,z),h,state:v.bus.state,routeIndex:v.ri,missing:outside};
          p.outsideEnvelopeFrames++;p.first??=m;p.last=m;
        }
        if(vehicles.some(o=>o!==v&&Math.abs(o.pos.y-y)<2&&trafficOverlap(v,x,z,h,o)>.035))p.contactFrames++;
        p.maxGroundAboveCenter=Math.max(p.maxGroundAboveCenter,groundY(x,z)-y);
        if(kind==='av'&&z>=173&&z<=308){
          const d=Math.min(Math.abs(x-130.25),Math.abs(x-149.75));
          p.maxLaneOffset=Math.max(p.maxLaneOffset??0,d);
        }
      }
      for(let f=0;f<30*400;f++){
        T+=dt;step(dt);ticks++;
        const time=ticks*dt;
        const x=v.pos.x,z=v.pos.z;
        const inSpecial=kind==='hill'?z<-151&&ladIn(x,z):z>154&&avIn(x,z);
        if(inSpecial){
          const phase=arriving ? v.bus.si===k&&v.bus.state==='dwell' ? 'stop' : 'departure' : 'approach';
          if(f%3===0)sample(phase,time);
          if(v.bus.state==='drive'&&Math.abs(v.speed)<.15){still+=dt;longestStill=Math.max(still,longestStill);}else still=0;
        }else still=0;
        if(still>=12&&!stall&&kind==='av'){
          const h=v.heading,to=v.route?.[v.ri],length=vLen(v),width=vHalfW(v)*.85,overhang=length/2-.9;
          const can=(heading,step)=>{
            const xx=x-Math.sin(heading)*step,zz=z-Math.cos(heading)*step;
            const ax=-Math.sin(h)*overhang,az=-Math.cos(h)*overhang;
            const hits=colliders.filter(c=>Math.max(circleAABB(xx+ax,zz+az,width,c)?.pen||0,circleAABB(xx-ax,zz-az,width,c)?.pen||0)>0);
            return {allowed:trafficCanMove(v,xx,zz,h),road:!!trafficRoad(xx,zz),hits:hits.slice(0,4)
              .map(c=>[c.minX,c.minZ,c.maxX,c.maxZ])};
          };
          const heading=to?Math.atan2(x-to.x,z-to.z):h;
          stall={time,x,z,h,desired:heading,routeIndex:v.ri,goal:to,
            before:v.route?.[v.ri-1],after:v.route?.[v.ri+1],headingError:wrapAng(heading-h),
            alongHeading:can(h,.1),towardGoal:can(heading,.1),
            traffic:vehicles.filter(o=>o!==v&&Math.hypot(o.pos.x-x,o.pos.z-z)<18).map(o=>({type:o.type,x:o.pos.x,z:o.pos.z,speed:o.speed})),
            speed:v.speed,routeHeading:v.routeHeading};
          if(focus)break;
        }
        seenNpcs=Math.max(seenNpcs,vehicles.length-1);wetMin=Math.min(wetMin,wet);wetMax=Math.max(wetMax,wet);
        if(v.bus.si===k&&v.bus.state==='dwell'&&!arriving)
          arriving={time,error:Math.hypot(x-target.x,z-target.z),x,z};
        if(arriving&&!departing&&v.bus.state==='drive')departing={time,x,z};
        if(arriving&&v.bus.si===nextK&&v.bus.state==='dwell'){
          next={time,name:BUS.stops[nextK].name??'ponto seguinte',x,z};break;
        }
      }
      return {kind,rainy,wetMin,wetMax,vehicleLength:half*2,vehicleWidth:side*2,seenNpcs,arriving,departing,next,
        stillSeconds:longestStill,stall,stages,saveSame:localStorage.getItem(saveKey)===save,simulatedSeconds:ticks*dt};
    },{kind,rainy,focus});
    runs.push(row);console.log(JSON.stringify(row));
    await fs.writeFile(path.join(artifacts,focus?'marco9-linha230-foco.json':'marco9-linha230.json'),JSON.stringify({runs,errors},null,2)+'\n');
  }
  assert.deepEqual(errors,[]);
  for(const r of runs){
    assert(r.stages.approach?.n>5&&r.stages.departure?.n>5,JSON.stringify(r));
    assert(r.rainy?r.wetMin>.5:r.wetMax<.02,JSON.stringify(r));
    assert(r.saveSame,JSON.stringify(r));
  }
};
