(() => {
  const results=[];
  const check=(name,fn)=>{
    try{fn();results.push({name,ok:true});}
    catch(e){results.push({name,ok:false,error:e.stack});}
  };
  const assert=(value,msg)=>{if(!value)throw Error(msg);};
  check('Porto Dourado: inversão do traçado mantém veículos, destinos e pinos alinhados',()=>{
    let error=0;
    for(let z=-640;z<=640;z+=17)for(let x=-490;x<=490;x+=17){
      const p=portoTraçado(x,z),q=portoOrigem(p.x,p.z);
      error=Math.max(error,Math.hypot(q.x-x,q.z-z));
    }
    assert(error<.015,'erro de ida e volta: '+error);
    const original=posiçãoTraçada('vila',45,VZ+12);
    assert(original.x===45&&original.z===VZ+12,'a Vila teve o traçado alterado');
    const sertão=posiçãoTraçada('sertao',30,SZ-20);
    assert(sertão.x===30&&sertão.z===SZ-20,'o Sertão teve o traçado alterado');
  });
  check('Entre bairros, as ruas mudam de ângulo, e o traçado da Beira-Mar acompanha a costa',()=>{
    const heading=(x,z)=>direçãoTraçada('porto',x,z,-Math.PI/2);
    assert(Math.abs(heading(-105,0)-heading(46,0))>.30,'ruas de bairros paralelas');
    const get=(x,z)=>portoTraçado(x,z);
    const from=get(SHORE,155),middle=get(SHORE,245),end=get(SHORE,327);
    assert(Math.abs(middle.x-(from.x+end.x)*.5)>6,'orla continua em linha reta');
  });
  check('A praça interrompe a via para carros, e o GPS contorna o quarteirão',()=>{
    const {x,start,end}=PRAÇA_PORTO;
    const a=malhaNode(x,start),b=malhaNode(x,end),path=roadPath(a,b);
    assert(!NODES[a].n.includes(b)&&!NODES[b].n.includes(a)&&path.length>2,'rota ainda cruza a praça');
    assert(!isRoad(x,(start+end)/2)&&groundY(x,(start+end)/2)>.14,'piso da praça não acompanha a geometria');
    assert(colliders.some(c=>Math.abs(c.minZ-(start+HRW+.77))<.03&&c.minX<x+5),'balizadores sem colisão');
  });
  check('O mapa de Porto aceita clicar em destinos e mantém o local correto no GPS',()=>{
    const old=curMap;setMap('porto');
    try{
      bmOpen();
      const start={x:140,z:256};
      const s=bmToScreen(start.x,start.z),returnPoint=bmToWorld(s.x,s.y);
      assert(Math.hypot(start.x-returnPoint.x,start.z-returnPoint.z)<.01,'clique fora da posição');
      const p=bmPlaces().find(p=>p.name===PRAÇA_PORTO.name);
      assert(p,'praça ausente no mapa');bmRoute(p);
      assert(gps.target.x===p.x&&gps.target.z===p.z,'destino do GPS deslocado');
    }finally{bmClose();gps.target=null;gps.path=[];setMap(old);}
  });
  check('Travessias da Beira-Mar elevam a pista sem tampar o canteiro',()=>{
    const x=AVB.LANES.S[1],z=200;
    assert(groundY(x,z)>.045&&groundY(x,z-4)<.01,'travessia sem altura física');
    assert(Math.abs(groundY(140,z)-avH(140,z))<.001,'canteiro foi alterado');
  });
  return results;
})()
