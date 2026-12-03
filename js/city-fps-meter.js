'use strict';

const CityFpsMeter = (() => {
  // Use wall-clock animation frame intervals, including slow frames. The
  // simulation's fixed dt and its capped catch-up are not an FPS clock.
  function create({durationMs=20000,warmupMs=1000}={}) {
    let state='idle', first=null, previous=null, elapsed=0, peak=0, frames=[];
    const start=()=>{state='warming';first=previous=null;elapsed=peak=0;frames=[];};
    const cancel=()=>{state='idle';frames=[];};
    const running=()=>state==='warming'||state==='measuring';
    function record(now,vehicleCount) {
      if(!running() || !Number.isFinite(now)) return null;
      if(state==='warming') {
        first??=now;
        if(now-first>=warmupMs){state='measuring';previous=now;}
        return null;
      }
      const interval=now-previous;
      if(interval<=0)return null;
      frames.push(interval);elapsed+=interval;previous=now;
      peak=Math.max(peak,vehicleCount);
      if(elapsed<durationMs)return null;
      state='done';
      frames.sort((a,b)=>a-b);
      const p95=frames[Math.ceil(frames.length*.95)-1];
      return {fps:1000*frames.length/elapsed,p95,elapsed,frames:frames.length,peak};
    }
    return {start,cancel,running,record,remaining:()=>Math.max(0,durationMs-elapsed),state:()=>state};
  }
  return {create};
})();

if(typeof module!=='undefined'&&module.exports)module.exports=CityFpsMeter;
