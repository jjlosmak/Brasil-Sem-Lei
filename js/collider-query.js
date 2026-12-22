'use strict';
// Broadphase 2D dos obstáculos estáticos. As listas guardam índices na
// ordem original: o resolvedor sequencial continua recebendo os mesmos
// obstáculos e reconsulta se uma colisão mover o centro.
const COLLIDER_CELL=16;
let colliderCells=null,colliderCount=-1,colliderFallback=null;
function invalidateColliderQuery(){colliderCells=null;colliderCount=-1;colliderFallback=null;}
// O mundo cria/remove caixas via mutadores de Array, inclusive prédios,
// interiores e Vila. Esses métodos preservam retorno/semântica nativos.
// Se no futuro uma caixa mudar campos in-place, chamar invalidateColliderQuery.
for(const method of ['push','pop','splice','shift','unshift','sort','reverse','copyWithin','fill']){
  const original=Array.prototype[method];
  Object.defineProperty(colliders,method,{configurable:true,writable:true,value:function(...args){
    const result=original.apply(this,args);
    if(this===colliders)invalidateColliderQuery();
    return result;
  }});
}
function buildColliderQuery(){
  const cells=new Map(),fallback=[];
  for(let i=0;i<colliders.length;i++){
    const c=colliders[i];
    const x0=Math.floor(c.minX/COLLIDER_CELL),x1=Math.floor(c.maxX/COLLIDER_CELL),
      z0=Math.floor(c.minZ/COLLIDER_CELL),z1=Math.floor(c.maxZ/COLLIDER_CELL);
    // Caixas não convencionais não podem ser excluídas pela broadphase.
    if(![x0,x1,z0,z1].every(Number.isFinite)||x0>x1||z0>z1||(x1-x0+1)*(z1-z0+1)>4096){fallback.push(i);continue;}
    for(let cx=x0;cx<=x1;cx++){
      let column=cells.get(cx);if(!column){column=new Map();cells.set(cx,column);}
      for(let cz=z0;cz<=z1;cz++){
        let cell=column.get(cz);if(!cell){cell=[];column.set(cz,cell);}
        cell.push(i);
      }
    }
  }
  colliderCells=cells;colliderCount=colliders.length;colliderFallback=fallback;
}
function colliderCandidateIndices(x,z,rx,rz){
  if(!colliderCells||colliderCount!==colliders.length)buildColliderQuery();
  const x0=Math.floor((x-rx)/COLLIDER_CELL),x1=Math.floor((x+rx)/COLLIDER_CELL),
    z0=Math.floor((z-rz)/COLLIDER_CELL),z1=Math.floor((z+rz)/COLLIDER_CELL);
  if(![x0,x1,z0,z1].every(Number.isFinite)||x0>x1||z0>z1||(x1-x0+1)*(z1-z0+1)>4096)
    return Array.from(colliders,(_,i)=>i);
  if(x0===x1&&z0===z1&&!colliderFallback.length)return colliderCells.get(x0)?.get(z0)||[];
  const hit=new Set(colliderFallback);
  for(let cx=x0;cx<=x1;cx++){
    const column=colliderCells.get(cx);if(!column)continue;
    for(let cz=z0;cz<=z1;cz++)for(const i of column.get(cz)||[])hit.add(i);
  }
  return [...hit].sort((a,b)=>a-b);
}
