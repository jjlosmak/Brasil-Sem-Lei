(() => {
  const results=[];
  function check(name,fn){
    try{fn();results.push({name,ok:true});}
    catch(e){results.push({name,ok:false,error:e.stack});}
  }
  const assert=(value,message)=>{if(!value)throw Error(message);};
  const total=route=>route.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-route[i].x,p.z-route[i].z),0);

  for(const map of ['porto','vila','sertao']){
    check(map+': ruas locais curvas, mão única, sem saída e piso irregular no mapa',()=>{
      const local=RUAS[map].filter(r=>!r.backbone);
      assert(local.length>=5&&local.some(r=>r.oneway)&&local.some(r=>r.end)&&local.some(r=>r.kind==='terra'),'falta diversidade de vias');
      assert(local.every(r=>r.points.length>12&&r.points.some(p=>Math.abs(p.y)>.1)),'rua sem curvas de nível');
      assert(TERR.holes.some(f=>regionOf(f.x,f.z)===map)&&TERR.bumps.some(f=>regionOf(f.x,f.z)===map),'piso sem desníveis');
      assert(MAPC[map].c.width>0,'minimapa ausente');
      for(const r of local){
        assert(ruaGraphPath(RUAS_GRAFOS[map],r.to,r.from),'rua desconectada: '+r.name);
        const blocked=[];
        for(const p of r.points){
          const b=colliders.find(b=>p.x>b.minX-.8&&p.x<b.maxX+.8&&p.z>b.minZ-.8&&p.z<b.maxZ+.8);
          if(b)blocked.push([p.x,p.z,b]);
        }
        assert(blocked.length===0,r.name+' tem bloqueios '+JSON.stringify(blocked.slice(0,3)));
      }
    });
    check(map+': GPS usa saída legal em uma rua de mão única',()=>{
      const road=RUAS[map].find(r=>!r.backbone&&r.oneway);
      const a=road.points[6],b=road.points[road.points.length-7];
      const allowed=routePoints(a,b),reverse=routePoints(b,a);
      assert(allowed.length>4,'GPS cortou a curva');
      assert(total(reverse)>total(allowed)+20,'GPS usou contramão');
    });
  }

  check('Buraco acerta uma roda, inclina a carroceria e reduz velocidade',()=>{
    for(const map of ['porto','vila','sertao']){
      const f=TERR.holes.find(h=>regionOf(h.x,h.z)===map&&h.tx===1&&h.length<1.15)||TERR.holes.find(h=>regionOf(h.x,h.z)===map);
      const v=spawnVehicle({x:f.x,z:f.z,mode:'player',type:'sedan'});
      try{
        const w=v.parts.wheels[0].pv.position;
        v.heading=Math.atan2(-f.tx,-f.tz);
        const c=Math.cos(v.heading),s=Math.sin(v.heading);
        v.pos.x-=c*w.x+s*w.z;v.pos.z-=c*w.z-s*w.x;
        v.pos.x-=f.tx*2.6;v.pos.z-=f.tz*2.6;
        v.speed=13;
        updateCarSuspension(v,1/60);
        let roll=0,wheelDrop=0;
        for(let i=0;i<24;i++){
          v.pos.x+=f.tx*.18;v.pos.z+=f.tz*.18;T+=1/60;
          updateCarSuspension(v,1/60);
          roll=Math.max(roll,Math.abs(v.mesh.rotation.z));
          wheelDrop=Math.max(wheelDrop,Math.abs(v.roadWheels[0].roadOffset));
        }
        assert(wheelDrop>.06&&roll>.008&&v.speed<13,map+': impacto não chegou à direção');
      }finally{removeVehicle(v);}
    }
  });

  check('Quebra-molas altera a altura e o carro perde tração em terra molhada',()=>{
    const f=TERR.bumps.find(b=>regionOf(b.x,b.z)==='vila'&&b.tx===1);
    const v=spawnVehicle({x:f.x-4,z:f.z,heading:-Math.PI/2,mode:'player',type:'sedan'});
    try{
      v.speed=11;updateCarSuspension(v,1/60);const base=v.pos.y;
      let high=base;
      for(let i=0;i<52;i++){
        v.pos.x+=.16;T+=1/60;updateCarSuspension(v,1/60);high=Math.max(high,v.pos.y);
      }
      assert(high>base+.055&&v.speed<11,'sem reação à lombada: '+JSON.stringify({base,high,speed:v.speed,bump:f,offset:terrOffset(f.x,f.z)}));
      const oldWet=wet;wet=.6;
      try{
        v.speed=10;v.pos.set(0,0,20);driveCar(v,1,0,false,.05);const asphalt=v.speed;
        v.speed=10;v.pos.set(0,0,SZ);driveCar(v,1,0,false,.05);
        assert(v.speed<asphalt,'terra mantém aderência de asfalto');
      }finally{wet=oldWet;}
    }finally{removeVehicle(v);}
  });
  check('Chuva enche as poças nos três mapas',()=>{
    const rain=Wc.rain,previous=TERR.wet;
    try{
      Wc.rain=1;TERR.wet=0;terrWeather(5);
      assert(TERR.puddles.length===3&&TERR.puddles.every(m=>m.visible)&&TERR.puddleMat.opacity>.1,'a chuva não aparece em todos os pisos');
    }finally{Wc.rain=rain;TERR.wet=previous;terrWeather(0);}
  });
  check('Pista não afunda sob a laje do bairro nem empata com outra rua no cruzamento',()=>{
    for(const map of ['vila','sertao'])for(const r of RUAS[map])assert(Math.min(...r.points.map(p=>p.y))>=-1e-6,r.name+' afunda '+Math.min(...r.points.map(p=>p.y)).toFixed(3)+' m');
    mapGroups.vila.updateMatrixWorld(true);
    const pisos=[],ray=new THREE.Raycaster(),baixo=new THREE.Vector3(0,-1,0);
    mapGroups.vila.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&o.geometry.index)pisos.push(o);});
    for(const [x,z] of [[125.3,16],[125.3,22],[126,8],[122,32]]){
      ray.set(new THREE.Vector3(x,1.5,VZ+z),baixo);ray.far=2;
      const h=ray.intersectObjects(pisos,false).filter((a,i,l)=>l.findIndex(b=>b.object===a.object)===i);// aresta comum conta uma vez só
      assert(h.length>1&&h[1].distance-h[0].distance>.003,'camadas empatadas em '+x+','+z+': '+h.slice(0,2).map(a=>a.point.y.toFixed(4)).join(' e '));
    }
  });
  check('Piso pintado da avenida não empata com o asfalto antigo e deixa ver as faixas',()=>{
    const pintado=[];mapGroups.vila.updateMatrixWorld(true);
    mapGroups.vila.traverse(o=>{if(o.isMesh&&o.name==='Vila piso: asfalto')pintado.push(o);});
    assert(pintado.length===1&&!pintado[0].material.polygonOffset,'desvio de profundidade no piso esconde as faixas amarelas');
    const lisos=[],ray=new THREE.Raycaster(),baixo=new THREE.Vector3(0,-1,0);
    mapGroups.vila.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material))lisos.push(o);});
    for(const [a,b] of VILA_PISO_TRECHOS)for(let x=a+1.3;x<b-1;x+=4.7)for(const z of [16,18.6,23]){
      ray.set(new THREE.Vector3(x,.3,VZ+z),baixo);ray.far=.6;
      const h=ray.intersectObjects(lisos,false),topo=h.findIndex(k=>k.object===pintado[0]);
      assert(topo>=0,'falta piso em '+x+','+z);
      assert(!h.some((k,i)=>k.object!==pintado[0]&&Math.abs(k.distance-h[topo].distance)<.008),'camadas empatadas em '+x.toFixed(1)+','+z);
    }
  });
  check('porto: a porta de cada casa fica encostada na fachada desenhada, no meio dela',()=>{
    const portas=[];portoGroup.updateMatrixWorld(true);portoGroup.traverse(o=>{if(o.name==='Porta de casa de rua')portas.push(o);});
    assert(portas.length>10,'faltam casas: '+portas.length);
    const naTela=o=>matrizModeloRígido(o).clone().multiply(o.matrixWorld);
    for(const p of portas){
      const parede=p.userData.parede,g=parede.geometry;g.computeBoundingBox();const {max}=g.boundingBox;
      const v=new THREE.Vector3().setFromMatrixPosition(naTela(parede).invert().multiply(naTela(p)));
      const fora=Math.max(Math.abs(v.x)-max.x,Math.abs(v.z)-max.z),lado=Math.min(Math.abs(v.x),Math.abs(v.z));
      assert(fora>.01&&fora<.05&&lado<.02,'porta a '+fora.toFixed(2)+' m da fachada e '+lado.toFixed(2)+' m do meio, em '+p.position.x.toFixed(1)+','+p.position.z.toFixed(1));
    }
  });
  return results;
})()
