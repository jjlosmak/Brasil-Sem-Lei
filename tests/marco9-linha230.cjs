'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function auditLine230(first,url,artifacts){
  const browser=first.context().browser(), errors=[], runs=[];
  let page=first;
  const focus=process.argv.includes('--marco9-linha230-foco');
  const beira=process.argv.includes('--marco9-beira-aceite');
  const mirante=process.argv.includes('--marco9-mirante-aceite');
  const detour=process.argv.includes('--marco9-desvio-real');
  assert(!(beira&&mirante)&&(!detour||mirante),'Escolha um recorte por execução');
  const seedValue=Number(process.env.BSL_QA_SEED??20261204);
  const climate=process.env.BSL_QA_CLIMATE;
  const extraTraffic=Number(process.env.BSL_QA_TRAFFIC??0);
  assert(Number.isInteger(extraTraffic)&&extraTraffic>=0&&extraTraffic<=16,'Carga adicional inválida');
  const maxSeconds=beira||mirante?540:400;
  assert(Number.isInteger(seedValue)&&seedValue>=0&&seedValue<=0xffffffff,'Semente inválida');
  assert(!climate||['seco','chuva'].includes(climate),'Clima deve ser seco ou chuva');
  for(const kind of ['hill','av'])for(const rainy of [false,true]){
    if((beira||mirante)&&(kind!==(beira?'av':'hill')||climate&&rainy!==(climate==='chuva')))continue;
    if(!beira&&!mirante&&focus&&!(kind==='av'&&rainy))continue;
    if(runs.length){await page.close();page=await browser.newPage({viewport:{width:1280,height:800}});}
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', r=>
      r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(seedValue=>{
      let seed=seedValue;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;
    },seedValue);
    await page.goto(url,{waitUntil:'networkidle',timeout:80000});
    await page.waitForFunction(()=>document.querySelector('#loading').style.display==='none',null,{timeout:60000,polling:100});
    const row=await page.evaluate(({kind,rainy,focus,beira,mirante,maxSeconds,extraTraffic,detour})=>{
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
      const added=Array.from({length:extraTraffic},(_,i)=>spawnOnRoad('civ',i%2?'taxi':'sedan',35)).filter(Boolean).length;
      const dt=1/30, half=vLen(v)/2, side=vHalfW(v);
      const names=['fL','fM','fR','midL','midM','midR','rL','rM','rR'];
      // Malha de 297 amostras cobre também o interior do retângulo,
      // onde um vão entre curvas poderia escapar aos nove pontos básicos.
      const grid=mirante?Array.from({length:33},(_,i)=>-half+2*half*i/32)
        .flatMap(l=>Array.from({length:9},(_,i)=>[l,-side+2*side*i/8])):null;
      let passenger=null,walkStart=null,walkTime=null;
      const deck=mirante?LAD.mirante:null;
      const inDeck=(x,z)=>deck&&x>deck.minX&&x<deck.maxX&&z>deck.minZ&&z<deck.maxZ;
      const footOnRoad=(x,z)=>trafficRoad(x,z)||Array.from({length:32},(_,i)=>i*Math.PI/16)
        .some(a=>trafficRoad(x+.35*Math.cos(a),z+.35*Math.sin(a)));
      // Teste independente do detector de tráfego: o retângulo da
      // carroceria não pode atravessar o meio-fio ou o canteiro entre
      // as sondas. Teste de eixos separadores para os trechos da avenida.
      const median=[];
      if(beira){
        let edge=AVB.ZS;
        for(const cut of AVB.RET){median.push([edge,cut-AVB.GAP]);edge=avGapEnd(cut);}
        median.push([edge,AVB.ZE]);
      }
      function bodyOutside(x,z,fx,fz,pad=0){
        const a=half+pad,b=side+pad,ax=Math.abs(fx),az=Math.abs(fz);
        const rx=a*ax+b*az,rz=a*az+b*ax;
        if(x-rx<=AVB.SB||x+rx>=AVB.NE||z+rz>=AVB.ZE)return 'meio-fio';
        for(const [first,last] of median){
          const X=x-(AVB.CW+AVB.CE)*.5,Z=z-(first+last)*.5;
          const w=(AVB.CE-AVB.CW)*.5,d=(last-first)*.5;
          if(Math.abs(X)>=w+rx||Math.abs(Z)>=d+rz)continue;
          if(Math.abs(X*fx+Z*fz)>=a+w*ax+d*az||Math.abs(-X*fz+Z*fx)>=b+w*az+d*ax)continue;
          return 'canteiro';
        }
        return null;
      }
      const stages={};let ticks=0, arriving=null,departing=null,next=null,leftAvenue=null;
      let longestStill=0,still=0,seenNpcs=vehicles.length,wetMin=wet,wetMax=wet,stall=null;
      const point=(x,z)=>({x,z});
      function sample(phase,time) {
        const x=v.pos.x,y=v.pos.y,z=v.pos.z,h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h);
        const p=stages[phase]??={n:0,outsideEnvelopeFrames:0,engineOffFrames:0,miss:Object.fromEntries(names.map(n=>[n,0])),first:null,last:null,contactFrames:0,maxGroundAboveCenter:0,maxLaneOffset:null};
        p.n++;
        if(grid){
          let mask=0;
          for(const [l,a] of grid){
            const xx=x+l*fx-a*fz,zz=z+l*fz+a*fx;
            if(!trafficRoad(xx,zz))mask|=1;
            if(ladApronAt(xx,zz))mask|=2;
          }
          p.bodyChecks=(p.bodyChecks??0)+1;
          if(mask&1){p.bodyOutside=(p.bodyOutside??0)+1;p.bodyFirst??={time,x,z,h};}
          if(mask&2)p.bodyOnApron=(p.bodyOnApron??0)+1;
        }
        if(beira&&v.bus.state==='drive'&&z>170&&z<312
          &&Math.abs(x-130.25)>1.6&&Math.abs(x-149.75)>1.6){
          p.busLaneOutside=(p.busLaneOutside??0)+1;p.laneFirst??={time,x,z,h};p.laneLast={time,x,z,h};
        }
        if(beira&&z>162){
          p.bodyChecks=(p.bodyChecks??0)+1;
          const cause=bodyOutside(x,z,fx,fz),tight=bodyOutside(x,z,fx,fz,.10);
          if(cause){p.bodyOutside=(p.bodyOutside??0)+1;p.bodyFirst??={time,x,z,h,cause};}
          if(tight){p.bodyTight=(p.bodyTight??0)+1;p.tightFirst??={time,x,z,h,cause:tight};}
        }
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
      for(let f=0;f<30*maxSeconds;f++){
        T+=dt;step(dt);ticks++;
        const time=ticks*dt;
        const x=v.pos.x,z=v.pos.z;
        const inSpecial=kind==='hill'?z<-151&&ladIn(x,z):z>154&&avIn(x,z);
        if(inSpecial){
          const phase=arriving ? v.bus.si===k&&v.bus.state==='dwell' ? 'stop' : 'departure' : 'approach';
          if(beira||mirante||f%3===0)sample(phase,time);
          if(v.bus.state==='drive'&&Math.abs(v.speed)<.15){still+=dt;longestStill=Math.max(still,longestStill);}else still=0;
        }else{
          still=0;
          if(detour&&departing&&v.cityRejoinChoice){
            const n=NODES[v.cityRejoinChoice.node];
            if(Math.hypot(x-n.x,z-n.z)<22)sample('cityExit',time);
          }
          if(beira&&departing&&!leftAvenue&&z<=154)leftAvenue={time,x,z};
        }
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
        if(mirante&&arriving&&time>=arriving.time+.7&&!passenger){
          const door=busDoor(v,1.4),bx=door.x,bz=door.z+.4;
          passenger={boarded:false,exitAnim:false,barrierHits:0,roadWalkFrames:0};
          passenger.safeBoard=ladApronAt(bx,bz)&&!trafficRoad(bx,bz);
          player.pos.set(bx,groundY(bx,bz),bz);money=Math.max(money,3);
          const it=busInteraction();it?.fn?.();passenger.boarded=BUS.rider===v&&player.car===v;
          if(passenger.boarded){busInteraction()?.fn?.();passenger.exitAnim=BUS_EXIT.on;}
        }
        if(passenger?.exitAnim&&!BUS_EXIT.on&&!passenger.exit){
          const p=player.pos;
          passenger.exit={x:p.x,y:p.y,z:p.z,out:!player.car&&!BUS.rider,
            clearFootprint:!footOnRoad(p.x,p.z),
            apron:ladApronAt(p.x,p.z),groundError:Math.abs(p.y-groundY(p.x,p.z))};
          walkStart=p.clone();walkTime=time;camYaw=Math.PI;keys.KeyW=true;
        }
        if(walkStart&&!passenger.walked){
          const p=player.pos;
          if(footOnRoad(p.x,p.z))passenger.roadWalkFrames++;
          if(colliders.some(c=>circleAABB(p.x,p.z,.35,c)?.pen>.02))passenger.barrierHits++;
          if(p.z>=deck.minZ+.55||time-walkTime>=5){
            keys.KeyW=false;passenger.walked={meters:p.distanceTo(walkStart),seconds:time-walkTime,
              reached:inDeck(p.x,p.z),groundError:Math.abs(p.y-groundY(p.x,p.z))};
          }
        }
        if(arriving&&!departing&&v.bus.state==='drive')departing={time,x,z};
        if(arriving&&v.bus.si===nextK&&v.bus.state==='dwell'){
          next={time,name:BUS.stops[nextK].name??'ponto seguinte',x,z};break;
        }
      }
      const layout=!beira?null:{
        lowerGap:avGapEnd(AVB.RET.at(-1)),sameUpperGap:!avRoad(140,246.5),
        clearanceHere:avRoad(140,331)&&!avRoad(140,332),
        lampRetained:colliders.some(c=>Math.abs(c.minX-152.45)<.01&&Math.abs(c.minZ-317.75)<.01),
      };
      return {kind,rainy,wetMin,wetMax,layout,passenger,rejoin:v.cityRejoinChoice??null,addedTraffic:added,vehicleLength:half*2,vehicleWidth:side*2,seenNpcs,arriving,departing,next,
        stillSeconds:longestStill,stall,leftAvenue,lastPose:next?null:{x:v.pos.x,z:v.pos.z,routeIndex:v.ri,speed:v.speed},stages,saveSame:localStorage.getItem(saveKey)===save,simulatedSeconds:ticks*dt};
    },{kind,rainy,focus,beira,mirante,maxSeconds,extraTraffic,detour});
    runs.push(row);console.log(JSON.stringify(row));
    await fs.writeFile(path.join(artifacts,(beira||mirante)?'marco9-linha230-'+(beira?'beira':'mirante')+'-'+seedValue+(climate?'-'+climate:'')+(extraTraffic?'-carga'+extraTraffic:'')+'.json':focus?'marco9-linha230-foco.json':'marco9-linha230.json'),JSON.stringify({runs,errors},null,2)+'\n');
  }
  assert.deepEqual(errors,[]);
  for(const r of runs){
    assert(r.stages.approach?.n>5&&r.stages.departure?.n>5,JSON.stringify(r));
    assert(r.rainy?r.wetMin>.5:r.wetMax<.02,JSON.stringify(r));
    assert(r.saveSame&&r.addedTraffic===extraTraffic,JSON.stringify(r));
    if(detour)assert(r.rejoin&&r.stages.cityExit?.n>5,'O desvio precisa acontecer e ser medido');
    if(mirante){
      const phases=Object.values(r.stages),p=r.passenger;
      assert(r.arriving&&r.departing&&r.next&&r.stillSeconds<45,JSON.stringify(r));
      assert(phases.every(s=>s.bodyChecks>0&&!s.bodyOutside&&!s.outsideEnvelopeFrames&&!s.bodyOnApron&&!s.contactFrames),JSON.stringify(r));
      assert(p?.safeBoard&&p.boarded&&p.exitAnim&&p.exit?.out&&p.exit?.clearFootprint&&p.exit?.apron&&p.exit.groundError<.045,JSON.stringify(r));
      assert(p.walked?.reached&&!p.barrierHits&&!p.roadWalkFrames&&p.walked.groundError<.045,JSON.stringify(r));
    }
    if(beira){
      const phases=Object.values(r.stages);
      assert(r.arriving&&r.departing&&r.leftAvenue&&r.next&&r.stillSeconds<45,JSON.stringify(r));
      assert(r.layout?.lowerGap===331.5&&r.layout.sameUpperGap&&r.layout.clearanceHere&&r.layout.lampRetained,JSON.stringify(r));
      assert(phases.every(p=>p.bodyChecks>0&&!p.bodyOutside&&!p.busLaneOutside&&!p.outsideEnvelopeFrames&&!p.contactFrames),JSON.stringify(r));
    }
  }
};
