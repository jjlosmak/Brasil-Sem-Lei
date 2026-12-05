'use strict';

// Busca limitada de guias tangentes no piso já existente. Nunca é usada
// no jogo padrão; não substitui a prova dinâmica de carroceria.
function qaAmbientTangent(leg,next,inArc,outArc){
  if(inArc.road.map!=='sertao'||!inArc.road.oneway||outArc.road.oneway)return null;
  const a=leg.trimmed.at(-1),d=next.trimmed[0],p=leg.trimmed.at(-2),q=next.trimmed[1];
  const unit=(x,z)=>{const n=Math.hypot(x,z);return n>1e-6?{x:x/n,z:z/n}:null;};
  const u=unit(a.x-p.x,a.z-p.z),v=unit(q.x-d.x,q.z-d.z);
  if(!u||!v)return null;
  const key=[inArc.road.from,inArc.road.to,inArc.dir,outArc.road.from,outArc.road.to,outArc.dir].join('|');
  window.qaAmbientTangents??=new Map();
  const known=window.qaAmbientTangents.get(key);
  if(known)return known.turn;
  const fit=(x,z,dir)=>{
    for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
      const l=(i-6)*.4,w=(j-3)*.35;
      if(!trafficRoad(x+l*dir.x-w*dir.z,z+l*dir.z+w*dir.x))return false;
    }
    return ![-1.5,1.5].some(l=>colliders.some(c=>circleAABB(x+l*dir.x,z+l*dir.z,1.05,c)));
  };
  const radius=Math.hypot(d.x-a.x,d.z-a.z);
  let best=null,attempted=0,accepted=0;
  for(const f of [.15,.25,.35,.45,.55,.70,.85,1.0])for(const g of [.15,.25,.35,.45,.55,.70,.85,1.0]){
    attempted++;
    const b={x:a.x+u.x*radius*f,z:a.z+u.z*radius*f},c={x:d.x-v.x*radius*g,z:d.z-v.z*radius*g};
    const samples=[],n=48;
    let score=0,prev=null,total=0,valid=true;
    for(let i=0;i<=n;i++){
      const t=i/n,s=1-t;
      const x=s*s*s*a.x+3*s*s*t*b.x+3*s*t*t*c.x+t*t*t*d.x;
      const z=s*s*s*a.z+3*s*s*t*b.z+3*s*t*t*c.z+t*t*t*d.z;
      const dir=unit(s*s*(b.x-a.x)+2*s*t*(c.x-b.x)+t*t*(d.x-c.x),
        s*s*(b.z-a.z)+2*s*t*(c.z-b.z)+t*t*(d.z-c.z));
      if(!dir||!fit(x,z,dir)){valid=false;break;}
      if(prev){
        const ds=Math.hypot(x-prev.x,z-prev.z),yaw=Math.abs(Math.atan2(prev.dir.x*dir.z-prev.dir.z*dir.x,prev.dir.x*dir.x+prev.dir.z*dir.z));
        if(ds<1e-4){valid=false;break;}
        score=Math.max(score,yaw/ds);
        total+=ds;
      }
      samples.push({x,z,dir,total});prev=samples.at(-1);
    }
    if(!valid)continue;
    accepted++;
    if(!best||score<best.score)best={f,g,score,total,samples};
  }
  let turn=null;
  if(best){
    const count=Math.max(3,Math.ceil(best.total/1.3));
    let i=1;turn=[];
    for(let j=1;j<=count;j++){
      const at=best.total*j/count;
      while(i<best.samples.length-1&&best.samples[i].total<at)i++;
      const p0=best.samples[i-1],p1=best.samples[i],k=(at-p0.total)/(p1.total-p0.total);
      turn.push({x:lerp(p0.x,p1.x,k),z:lerp(p0.z,p1.z,k),turn:true});
    }
  }
  window.qaAmbientTangents.set(key,{from:inArc.road.name,to:outArc.road.name,attempted,accepted,turn,
    length:best?.total,curvature:best?.score,handles:best&&[best.f,best.g]});
  return turn;
}
module.exports=qaAmbientTangent;
