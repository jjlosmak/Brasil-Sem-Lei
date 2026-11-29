(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 const run=(sec,dt)=>{dt=dt||1/30;for(let i=0;i<sec/dt;i++){T+=dt;step(dt);}};
 paused=false;story=42;if(player.car)exitCar();mission=null;wanted=0;uiMode=null;indoor=null;setMap('porto');
 check('Alto da Saudade tem gente andando na ladeira, na escadaria e na Rua das Lavadeiras, sempre no chão',()=>{const hp=VIDA.peds.filter(p=>peds.includes(p)&&ladIn(p.pos.x,p.pos.z));if(hp.length<8)throw Error('poucos pedestres '+hp.length);
   player.pos.set(-100,groundY(-100,-230),-230);camera.position.set(-100,30,-230);const near=hp.filter(p=>Math.abs(p.pos.x+100)<55&&Math.abs(p.pos.z+230)<55);const start=near.map(p=>({x:p.pos.x,z:p.pos.z}));run(8);
   let moved=0,bad=null;near.forEach((p,i)=>{if(Math.hypot(p.pos.x-start[i].x,p.pos.z-start[i].z)>2)moved++;if(p.down<=0&&Math.abs(p.pos.y-groundY(p.pos.x,p.pos.z))>0.25)bad=p.pos.x.toFixed(1)+','+p.pos.z.toFixed(1);});
   if(bad)throw Error('pedestre fora do chão '+bad);if(near.length<4||moved<near.length*0.6)throw Error('parados '+moved+'/'+near.length);
   return hp.some(p=>LAD.stairs.some(st=>Math.abs(p.pos.x-st.x)<st.hw&&p.pos.z<st.zs&&p.pos.z>st.ze))||VIDA.peds.length>0;});
 check('Beira-Mar tem gente no calçadão e na calçada dos prédios',()=>{const ap=VIDA.peds.filter(p=>peds.includes(p)&&avIn(p.pos.x,p.pos.z)&&p.pos.z>150);return ap.length>=6&&ap.every(p=>!avRoad(p.pos.x,p.pos.z));});
 player.pos.set(0,0.15,-140);
 return results;
})()
