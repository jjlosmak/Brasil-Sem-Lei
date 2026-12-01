(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 // área aberta de 24x24 m (sem colisor) para montar o cenário
 function livre(){setMap('vila');const O=VZ;for(let dz=-60;dz<=60;dz+=6)for(let dx=-80;dx<=80;dx+=6){const cx=dx,cz=O+dz;let ok=true;
   for(const b of colliders){if(b.maxX<cx-14||b.minX>cx+14||b.maxZ<cz-14||b.minZ>cz+14)continue;ok=false;break;}if(ok)return{x:cx,z:cz};}return null;}
 const mk=(x,z)=>{const p=spawnCop(x,z,{state:'pursue'});p.cop.state='pursue';return p;};
 const run=(p,tx,tz,sec,dt)=>{dt=dt||1/30;const trace=[];for(let i=0;i<sec/dt;i++){copMove(p,tx,tz,3,dt);if(i%15===0)trace.push([p.pos.x,p.pos.z,p.agStuck||0]);}return trace;};
 const base=livre();if(!base)throw Error('sem área livre para o teste');
 check('Policial contorna uma cerca viva larga no caminho em vez de empurrar para sempre',()=>{
   const hedge={minX:base.x-5,maxX:base.x+5,minZ:base.z-0.4,maxZ:base.z+0.4};colliders.push(hedge);const p=mk(base.x,base.z-4);
   try{run(p,base.x,base.z+4,18);const d=Math.hypot(p.pos.x-base.x,p.pos.z-(base.z+4));if(d>1.6)throw Error('não chegou ao alvo: '+d.toFixed(1)+' m');return true;}
   finally{colliders.splice(colliders.indexOf(hedge),1);removePed(p);}});
 check('Alvo cercado sem saída: o policial para de caminhar no lugar (animação de andar zerada) e tenta de novo depois',()=>{
   const hs=[{minX:base.x-4,maxX:base.x+4,minZ:base.z+3.6,maxZ:base.z+4.4},{minX:base.x-4,maxX:base.x+4,minZ:base.z-4.4,maxZ:base.z-3.6},{minX:base.x-4.4,maxX:base.x-3.6,minZ:base.z-4,maxZ:base.z+4},{minX:base.x+3.6,maxX:base.x+4.4,minZ:base.z-4,maxZ:base.z+4}];
   hs.forEach(h=>colliders.push(h));const p=mk(base.x,base.z-7);let walkAnim=0,idle=0;const ap=animPerson;
   try{const seen=[];animPerson=function(q,dt,o){if(q===p)seen.push(o&&o.speed);return ap.apply(this,arguments);};
     for(let i=0;i<30*14;i++){copMove(p,base.x,base.z,3,1/30);if(p.agStuck>0){idle++;animPerson(p,1/30,{speed:3});}}
     const parados=seen.filter(s=>s===0).length;if(idle<20)throw Error('nunca ficou parado, idle='+idle);if(parados<20)throw Error('animação de andar continuou no lugar');
     return true;}finally{animPerson=ap;hs.forEach(h=>colliders.splice(colliders.indexOf(h),1));removePed(p);}});
 check('Dois policiais na mesma posição não ficam colados: se afastam enquanto vão ao mesmo alvo',()=>{
   const a=mk(base.x,base.z-8),b=mk(base.x+0.15,base.z-8);try{for(let i=0;i<30*3;i++){copMove(a,base.x,base.z,3,1/30);copMove(b,base.x,base.z,3,1/30);}
     const d=Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z);if(d<0.7)throw Error('ficaram a '+d.toFixed(2)+' m');return true;}finally{removePed(a);removePed(b);}});
 setMap('porto');player.pos.set(0,0.15,-140);
 return results;
})()
