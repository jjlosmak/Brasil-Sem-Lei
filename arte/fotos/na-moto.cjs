// Lucas na moto e depois de descer. node arte/fotos/na-moto.cjs prefixo nivel cinema
const fs=require('fs');let s=fs.readFileSync(__dirname+'/lucas.cjs','utf8');const a=s.indexOf(" agir({});corpo('corpo')"),z=s.indexOf(' return out;});');
s=s.slice(0,a)+` out.info.motos=[];const feitas=new Set();
 for(const tipo of Object.keys(CATALOG)){let v;try{v=spawnVehicle({x:X-3,z:Z+3,heading:0,mode:'parked',type:tipo});}catch{continue;}if(!v?.parts.moto){if(v)removeVehicle(v);continue;}
  if(player.car)exitCar();player.pos.set(X-1.5,.15,Z+3);enterCar(v);carCamInt=false;for(let i=0;i<4;i++)__game.tick(33);const r=v.parts.rider,c=v.pos;
  const f=(n,x,y,zz)=>{camera.fov=n.endsWith('_r')?34:56;camera.position.set(c.x+x,y,c.z+zz);camera.lookAt(c.x,n.endsWith('_r')?1.75:1.35,c.z);camera.updateProjectionMatrix();placeSky();const rc=atualizarCameraTraçada();for(let i=0;i<3;i++)renderizarMundo(rc);out.fotos[n]=renderer.domElement.toDataURL('image/jpeg',.9);};
  const linha=[tipo,player.car===v,!!r.vestido,r.group.visible];if(out.info.motos.length<3){f(tipo+'_f',-1.7,1.6,-2.6);f(tipo+'_t',2,1.7,2.4);f(tipo+'_r',-1,1.9,-2);}
  exitCar();for(let i=0;i<3;i++)__game.tick(33);renderizarMundo(atualizarCameraTraçada());linha.push('desceu',!!r.vestido,!!player.vestido);out.info.motos.push(linha);removeVehicle(v);}
 // andando numa rua livre: reta e curva leve
 {const v=spawnOnRoad('civ','moto',60);vehicles.slice().forEach(o=>{if(o!==v&&Math.hypot(o.pos.x-v.pos.x,o.pos.z-v.pos.z)<120)removeVehicle(o);});peds.slice().forEach(q=>{if(q!==player&&Math.hypot(q.pos.x-v.pos.x,q.pos.z-v.pos.z)<60)q.group.visible=false;});
  player.pos.set(v.pos.x+1.5,.15,v.pos.z);enterCar(v);carCamInt=false;const r=v.parts.rider,de=v.pos.clone();let mx=0,inc=0,faltou=0,i=0;keys.KeyW=true;
  for(;i<170&&player.car===v;i++){keys.KeyA=i>100&&i<135;__game.tick(1);renderizarMundo(atualizarCameraTraçada());mx=Math.max(mx,Math.abs(v.speed));inc=Math.max(inc,Math.abs(v.lean||0));if(i>1&&!r.vestido)faltou++;
   if(i===70||i===122){const h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h),c=v.pos;camera.fov=50;camera.position.set(c.x+fx*3.2+fz*2.2,1.7,c.z+fz*3.2-fx*2.2);camera.lookAt(c.x,1.2,c.z);camera.updateProjectionMatrix();placeSky();const rc=atualizarCameraTraçada();for(let k=0;k<3;k++)renderizarMundo(rc);out.fotos[i===70?'reta':'curva']=renderer.domElement.toDataURL('image/jpeg',.9);}}
  keys.KeyW=keys.KeyA=false;out.info.andando={quadros:i,andou:+v.pos.distanceTo(de).toFixed(1),velocidade:+mx.toFixed(1),inclinou:+inc.toFixed(2),semVestir:faltou};}
`+s.slice(z);const t=__dirname+'/_tmp_m.cjs';fs.writeFileSync(t,s);require(t);fs.unlinkSync(t);
