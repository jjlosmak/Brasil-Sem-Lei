'use strict';

// Sonda de QA: mede cortes sobre as faixas existentes, não sobre o eixo
// da via. Sem candidato espacialmente dirigível, conserva a rota anterior.
function qaAmbientWindows(arcs,defaults,withMargin=false){
  const fits=window.qaAmbientWindowsReport??=new Map();
  const starts=[],ends=[],turns=[];
  const at=(arc,i,j)=>ruaSlice(arc.road,i,j,ruaTrafficOffset(arc.road));
  const unit=(x,z)=>{const r=Math.hypot(x,z);return r>1e-7?{x:x/r,z:z/r}:null;};
  function cuts(arc,fromStart,other){
    const n=arc.road.points.length-1,sign=arc.dir;
    const table=[];
    for(let k=0;k<=n;k++){
      const i=sign===1?k:n-k;
      // ruaSlice usa a direção do par para aplicar o offset do lado correto.
      const p=k===n?at(arc,i-sign,i)[1]:at(arc,i,i+sign)[0];
      const q=table.at(-1);
      table.push({i,...p,m:q?q.m+Math.hypot(p.x-q.x,p.z-q.z):0});
    }
    const total=table.at(-1).m;
    const where=d=>{
      const k=table.findIndex(p=>p.m>=d);
      if(k===0)return table[0].i;
      if(k<0)return table.at(-1).i;
      const a=table[k-1],b=table[k];
      return lerp(a.i,b.i,(d-a.m)/(b.m-a.m));
    };
    const viaDistance=table.findIndex(p=>sign*(p.i-other)>=0);
    const j=Math.max(1,viaDistance),u=table[j-1],v=table[j];
    const opposite=lerp(u.m,v.m,(other-u.i)/(v.i-u.i));
    const limit=(fromStart?opposite:total-opposite)-8;
    return [5.5,7,9,11,14,17].filter(m=>m<=limit).map(m=>{
      const d=fromStart?m:total-m,i=where(d);
      const [p,q]=fromStart?at(arc,i,where(d+.4)):at(arc,where(d-.4),i);
      return {i,m,p:fromStart?p:q,dir:unit(q.x-p.x,q.z-p.z)};
    });
  }
  function canFit(x,z,t,margin=0){
    for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
      const l=(i-6)*.4,w=(j-3)*(1.05+margin)/3;
      if(!trafficRoad(x+l*t.x-w*t.z,z+l*t.z+w*t.x))return false;
    }
    return ![-1.5,1.5].some(l=>colliders.some(c=>circleAABB(x+l*t.x,z+l*t.z,1.05,c)));
  }
  function search(inArc,outArc,oppositeIn,oppositeOut){
    const aa=cuts(inArc,false,oppositeIn),dd=cuts(outArc,true,oppositeOut);
    const minRadius=4; // Triagem conservadora, não aprovação dinâmica.
    const lateralMargin=.25;
    let attempted=0,inside=0,radiusOK=0,best=null,bestInside=null,baseBest=null;
    let paddedAttempted=0,paddedAccepted=0;
    const windows=[];
    for(const a of aa)for(const d of dd){
      let spatial=0,practical=0;
      if(!a.dir||!d.dir)continue;
      const chord=Math.hypot(a.p.x-d.p.x,a.p.z-d.p.z);
      for(const f of [.15,.25,.35,.45,.55,.70,.85,1])for(const g of [.15,.25,.35,.45,.55,.70,.85,1]){
        attempted++;
        const b={x:a.p.x+a.dir.x*chord*f,z:a.p.z+a.dir.z*chord*f};
        const c={x:d.p.x-d.dir.x*chord*g,z:d.p.z-d.dir.z*chord*g};
        const n=Math.max(48,Math.ceil((chord+2*chord*(f+g))/.25));
        const measure=(bias,margin)=>{
          const samples=[];
          let length=0,curvature=0;
          // Sinal positivo move a guia do lado da faixa em direção
          // ao eixo. A janela quartica conserva as duas tangentes.
          const bx=d.dir.z*bias,bz=-d.dir.x*bias;
          for(let i=0;i<=n;i++){
            const t=i/n,s=1-t,A=a.p,D=d.p;
            const u=16*t*t*s*s,du=32*t*s*(1-2*t),ddu=32*(1-6*t+6*t*t);
            const x=s*s*s*A.x+3*s*s*t*b.x+3*s*t*t*c.x+t*t*t*D.x+bx*u;
            const z=s*s*s*A.z+3*s*s*t*b.z+3*s*t*t*c.z+t*t*t*D.z+bz*u;
            const vx=3*(s*s*(b.x-A.x)+2*s*t*(c.x-b.x)+t*t*(D.x-c.x))+bx*du;
            const vz=3*(s*s*(b.z-A.z)+2*s*t*(c.z-b.z)+t*t*(D.z-c.z))+bz*du;
            const ax=6*(s*(c.x-2*b.x+A.x)+t*(D.x-2*c.x+b.x))+bx*ddu;
            const az=6*(s*(c.z-2*b.z+A.z)+t*(D.z-2*c.z+b.z))+bz*ddu;
            const dir=unit(vx,vz);
            if(!dir||!canFit(x,z,dir,margin))return null;
            if(bias){
              // Não cruzar o eixo da via de saída, mesmo durante a
              // aproximação ao ponto de tangência. Sem regra por rua.
              const towardAxis=(x-D.x)*d.dir.z-(z-D.z)*d.dir.x;
              if(towardAxis>=ruaTrafficOffset(outArc.road))return null;
            }
            const p=samples.at(-1);
            if(p)length+=Math.hypot(x-p.x,z-p.z);
            curvature=Math.max(curvature,Math.abs(vx*az-vz*ax)/Math.hypot(vx,vz)**3);
            samples.push({x,z,length});
          }
          return {radius:curvature?1/curvature:Infinity,length,a,d,f,g,samples,bias,margin};
        };
        const base=measure(0,0);
        if(!base)continue;
        spatial++;inside++;
        const {radius,length}=base;
        if(!bestInside||radius>bestInside.radius)bestInside={radius,length,cuts:[a.m,d.m],handles:[f,g]};
        if(radius<minRadius)continue;
        practical++;radiusOK++;
        if(!baseBest||radius>baseBest.radius)baseBest=base;
        if(!withMargin)continue;
        for(const bias of [0,.15,.30,.45,.60,.75]){
          paddedAttempted++;
          const padded=measure(bias,lateralMargin);
          if(!padded||padded.radius<minRadius)continue;
          paddedAccepted++;
          // Com a mesma proteção espacial, prefira a guia que mais
          // se afasta da borda externa do Acesso; raio desempata.
          if(!best||bias>best.bias||bias===best.bias&&padded.radius>best.radius)best=padded;
        }
      }
      windows.push({entry:a.m,exit:d.m,spatial,practical});
    }
    if(!withMargin)best=baseBest;
    let selected=null,choice=null;
    if(best){
      const {a,d,radius,length,f,g,samples,bias,margin}=best;
      const n=Math.max(3,Math.ceil(length/1.3)),turn=[];
      for(let j=1,k=1;j<=n;j++){
        const m=length*j/n;
        while(k<samples.length-1&&samples[k].length<m)k++;
        const p=samples[k-1],q=samples[k],t=(m-p.length)/(q.length-p.length);
        turn.push({x:lerp(p.x,q.x,t),z:lerp(p.z,q.z,t),turn:true});
      }
      selected={entryAt:a.i,exitAt:d.i,turn};
      choice={radius,length,cuts:[a.m,d.m],handles:[f,g],targets:n,...(withMargin?{bias,margin}:{})};
    }
    return {selected,report:{from:inArc.road.name,to:outArc.road.name,minRadius,attempted,inside,radiusOK,bestInside,choice,windows,...(withMargin?{paddedAttempted,paddedAccepted,lateralMargin}:{})}};
  }
  for(let i=0;i<arcs.length;i++){
    const j=(i+1)%arcs.length,a=arcs[i],b=arcs[j];
    if(a.road.map!=='sertao'||!a.road.oneway||b.road.oneway)continue;
    const from=starts[i]??defaults[i][0],to=ends[j]??defaults[j][1];
    const key=[a.road.from,a.road.to,a.dir,b.road.from,b.road.to,b.dir,from,to].join('|');
    if(!fits.has(key))fits.set(key,search(a,b,from,to));
    const {selected}=fits.get(key);
    if(selected){
      ends[i]=selected.entryAt;
      starts[j]=selected.exitAt;
      turns[i]=selected.turn;
    }
  }
  return {starts,ends,turns};
}
module.exports=qaAmbientWindows;
