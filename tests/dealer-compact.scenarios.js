(()=>{
 const out=[];
 function check(name,fn){try{const r=fn();if(!r)throw Error('verificação falhou');out.push({name,ok:true});}catch(e){out.push({name,ok:false,error:e.message});}}
 ST.intro=true;story=42;setMap('porto');
 for(const id of ['dealer_eon','dealer_aurora']){
  const d=DEALERS[id],s=SHOPS_AT[id],r=shopRects.find(r=>r[4]===d.col&&r[5]===id);
  check(id+' showroom sem sobreposição, preservando ruas e imóveis',()=>{
   const [x,z,w,h]=r,own=colliders.find(c=>c.minX===x-.1&&Math.abs(c.minZ-z+.1)<1e-6);
   if(!own)throw Error('sem colisão do edifício');
   for(const c of colliders){if(c!==own&&c.minX<=own.maxX&&c.maxX>=own.minX&&c.minZ<=own.maxZ&&c.maxZ>=own.minZ)throw Error(JSON.stringify(c));}
   for(let i=0;i<=w;i+=.5)for(let j=0;j<=h;j+=.5)if(ruaReserva(x+i,z+j,1.7)||isRoad(x+i,z+j))throw Error('sobreposição viária');
   return true;
  });
  check(id+' acesso a pé e interação',()=>{
   for(let z=s.z-4;z<=s.z+.01;z+=.25)if(colliders.some(c=>s.x+.45>c.minX&&s.x-.45<c.maxX&&z+.45>c.minZ&&z-.45<c.maxZ))throw Error('bloqueio na aproximação em '+z);
   uiMode=null;indoor=null;player.pos.set(s.x,groundY(s.x,s.z),s.z);const it=getInteraction();if(!it?.label?.includes(d.short))throw Error(it?.label);it.fn();const ok=menu?.type===id&&!!dealerShow.car;closeShop();return ok;
  });
  check(id+' saída dirigível do test-drive até a avenida',()=>{
   const type=dealerModels(id)[0];player.pos.set(s.x,groundY(s.x,s.z),s.z);
   const was=vehicles.filter(v=>!v.display&&Math.hypot(v.pos.x-d.exit.x,v.pos.z-d.exit.z)<26); // geometria estática; isola o trânsito
   const frozen=was.map(v=>[v,v.pos.clone(),v.speed]); for(const [v] of frozen){v.pos.x-=100;v.pos.z-=100;}
   startTestDrive(id,type,0xffffff);
   const v=testDrive.v,hp=v.hp,dist=()=>Math.hypot(v.pos.x-d.exit.x,v.pos.z-d.exit.z);
   const advance=(n)=>{for(let i=0;i<n;i++){T+=1/30;updatePlayer(1/30);updateVehicles(1/30);updateTestDrive(1/30);}};
   keys.KeyW=true;for(let i=0;i<70&&dist()<5;i++)advance(1);keys.KeyW=false;
   const ok=isRoad(v.pos.x,v.pos.z)&&dist()>4&&v.hp===hp;
   const error=JSON.stringify({x:v.pos.x,z:v.pos.z,hp:v.hp,before:hp,heading:v.heading,dist:dist(),speed:v.speed,mode:v.mode,uiMode,storyMotion:player.storyMotion,colliders:colliders.filter(c=>carCircles(v).some(q=>circleAABB(q.x,q.z,1.1,c))),manual:passoManualPorto(d.exit.x,d.exit.z,d.exit.h,0,1),road:isRoad(v.pos.x,v.pos.z)});
   endTestDrive('Fim do teste');for(const [other,pos,speed] of frozen){other.pos.copy(pos);other.speed=speed;}
   if(!ok)throw Error(error);return true;
  });
 }
 return out;
})()
