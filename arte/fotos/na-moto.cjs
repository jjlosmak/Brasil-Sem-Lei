// Lucas na moto e depois de descer. node arte/fotos/na-moto.cjs prefixo nivel cinema
const fs=require('fs');let s=fs.readFileSync(__dirname+'/lucas.cjs','utf8');const a=s.indexOf(" agir({});corpo('corpo')"),z=s.indexOf(' return out;});');
s=s.slice(0,a)+` out.info.motos=[];const feitas=new Set();
 for(const tipo of Object.keys(CATALOG)){let v;try{v=spawnVehicle({x:X-3,z:Z+3,heading:0,mode:'parked',type:tipo});}catch{continue;}if(!v?.parts.moto){if(v)removeVehicle(v);continue;}
  if(player.car)exitCar();player.pos.set(X-1.5,.15,Z+3);enterCar(v);carCamInt=false;for(let i=0;i<4;i++)__game.tick(33);const r=v.parts.rider,c=v.pos;
  const f=(n,x,y,zz)=>{camera.fov=56;camera.position.set(c.x+x,y,c.z+zz);camera.lookAt(c.x,1.35,c.z);camera.updateProjectionMatrix();placeSky();const rc=atualizarCameraTraçada();for(let i=0;i<3;i++)renderizarMundo(rc);out.fotos[n]=renderer.domElement.toDataURL('image/jpeg',.9);};
  const linha=[tipo,player.car===v,!!r.vestido,r.group.visible];if(out.info.motos.length<3){f(tipo+'_f',-1.7,1.6,-2.6);f(tipo+'_t',2,1.7,2.4);}
  exitCar();for(let i=0;i<3;i++)__game.tick(33);renderizarMundo(atualizarCameraTraçada());linha.push('desceu',!!r.vestido,!!player.vestido);out.info.motos.push(linha);removeVehicle(v);}
`+s.slice(z);const t=__dirname+'/_tmp_m.cjs';fs.writeFileSync(t,s);require(t);fs.unlinkSync(t);
