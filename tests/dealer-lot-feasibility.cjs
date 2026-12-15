const fs=require('fs'),vm=require('vm'),path=require('path'),THREE=require('three');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'js/ruas.js'),'utf8');
const plan=source.slice(source.indexOf('function ruasPlan(){'),source.indexOf("  const add=(map,name,kind,width,coords,options)=>"));
const world=fs.readFileSync(path.join(root,'js/world.js'),'utf8');
const blocks=world.slice(world.indexOf('const BLOCKC='),world.indexOf(';',world.indexOf('const BLOCKC='))+1);
const zoning=world.slice(world.indexOf('const PARKS='),world.indexOf('const SHOPS_AT='));
const ctx={THREE,MAPS:{porto:{oz:0}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),lerp:(a,b,t)=>a+(b-a)*t};
vm.createContext(ctx);vm.runInContext(blocks+'\n'+zoning+'\n'+source.replace(/^'use strict';/,'').split('const PISOS_PORTO')[0]+'\n'+plan+'}\nruasPlan();',ctx);
const result=vm.runInContext(`(()=>{
 const out=[];for(const [cx,cz] of [[56,56],[-56,112]]){
  const road=RUAS_LOTES.get(cx+','+cz),a=road.points.at(-1),S=.5,N=64;
  // Lot interior 32m with sidewalk/tolerance. Mark cell safe only when its corners
  // and center clear the existing road plus 2.25m and the turning bulb.
  const safe=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>{
    const x=cx-16+i*S,z=cz-16+j*S;
    return [[0,0],[S,0],[0,S],[S,S],[S/2,S/2]].every(([dx,dz])=>!ruaReserva(x+dx,z+dz,2.25)&&Math.hypot(x+dx-a.x,z+dz-a.z)>=road.width*.72+2.25);
  }));
  const prefix=Array.from({length:N+1},()=>Array(N+1).fill(0));
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)prefix[i+1][j+1]=prefix[i][j+1]+prefix[i+1][j]-prefix[i][j]+(safe[i][j]?0:1);
  const rect=(i,j,w,d)=>prefix[i+w][j+d]-prefix[i][j+d]-prefix[i+w][j]+prefix[i][j];
  const candidates=[];
  for(const [W,D] of [[24,12],[18,10],[16,8],[14,7],[12,8]])for(const [w,d] of [[W/S,D/S],[D/S,W/S]]){
    let count=0,first=null;
    for(let i=0;i+w<=N;i++)for(let j=0;j+d<=N;j++)if(!rect(i,j,w,d)){
      count++;first??={minX:cx-16+i*S,minZ:cz-16+j*S,width:w*S,depth:d*S};
    }
    candidates.push({w:w*S,d:d*S,count,first});
  }
  out.push({lot:[cx,cz],name:road.name,roadWidth:road.width,roadEnd:[a.x,a.z],candidates});
 }
 return out;
})()`,ctx);
console.log(JSON.stringify(result,null,2));
