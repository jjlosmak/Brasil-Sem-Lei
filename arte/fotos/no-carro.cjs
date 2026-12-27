// Lucas ao volante e depois de sair. node arte/fotos/no-carro.cjs prefixo nivel cinema
const fs=require('fs');let s=fs.readFileSync(__dirname+'/lucas.cjs','utf8');const a=s.indexOf(" agir({});corpo('corpo')"),z=s.indexOf(' return out;});');
s=s.slice(0,a)+` out.info.carros=[];
 for(const v of vehicles.filter(v=>!v.parts.moto&&!v.police&&v.type!=='bus'&&!v.dead).slice(0,12)){if(player.car)exitCar();player.pos.set(v.pos.x+2,.15,v.pos.z);enterCar(v);if(player.car!==v){out.info.carros.push([v.type,'recusou']);continue;}carCamInt=false;
  for(let i=0;i<3;i++)__game.tick(33);updateOccupants(.03);const h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h),c=v.pos;camera.fov=34;camera.position.set(c.x+fx*4.2+fz*1.5,2.1,c.z+fz*4.2-fx*1.5);camera.lookAt(c.x,1.15,c.z);camera.updateProjectionMatrix();const rc=atualizarCameraTraçada();for(let i=0;i<3;i++)renderizarMundo(rc);
  out.info.carros.push([v.type,v.occupantKey?.slice(0,7),!!v.occupant?.vestido,v.occupant?.group.visible]);if(!out.fotos.carro&&v.occupant?.vestido)out.fotos.carro=renderer.domElement.toDataURL('image/jpeg',.92);
  exitCar();for(let i=0;i<3;i++)__game.tick(33);updateOccupants(.03);renderizarMundo(atualizarCameraTraçada());out.info.carros[out.info.carros.length-1].push('saiu',!!v.occupant?.vestido);}
`+s.slice(z);const t=__dirname+'/_tmp_c.cjs';fs.writeFileSync(t,s);require(t);fs.unlinkSync(t);
