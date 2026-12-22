(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 const V=new THREE.Vector3(),T0=T,LOOK={skin:0xb98058,shirt:0x2980b9,pants:0x2c3e50,shoes:0xf0f0f0,hair:0x111111,hairStyle:'curto',shirtPat:'liso'};
 const boneco=(look,escala)=>{const p=makePerson(look||LOOK);p.phase=0;p.group.scale.setScalar(escala||1);return p;};
 const anda=(p,s,o,fn)=>{for(let i=0;i<s*60;i++){T+=1/60;p.group.position.z-=(o.speed||0)/60;animPerson(p,1/60,o);if(fn)fn(i);}};
 const cantos=p=>{p.group.updateMatrixWorld(true);const r=[];for(const k of [p.kneeL,p.kneeR])for(const z of [-.17,.13]){k.localToWorld(V.set(0,-.395,z));r.push([V.y,V.z]);}return r;};

 for(const [nome,escala,v] of [['adulto',1,1.4],['adulto apressado',1,2.2],['criança',.72,1.4]])check('Andar sem patinar: '+nome,()=>{
  const p=boneco(null,escala);anda(p,1,{speed:v});let ant=cantos(p),des=0,n=0,min=9,max=-9;
  anda(p,3,{speed:v},()=>{const c=cantos(p);let m=9;c.forEach((a,j)=>{if(a[0]<.02&&ant[j][0]<.02)m=Math.min(m,Math.abs(a[1]-ant[j][1])/(v/60));});if(m<9){des+=m;n++;}
   const y=Math.min(...c.map(a=>a[0]));min=Math.min(min,y);max=Math.max(max,y);ant=c;});
  if(n<170)throw Error('sem pé de apoio em '+(180-n)+' de 180 quadros');if(des/n>.15)throw Error('pé de apoio escorrega '+(des/n*100).toFixed(0)+'%');
  if(min<-.015||max>.02)throw Error('sola entre '+min.toFixed(3)+' e '+max.toFixed(3));});

 check('Troca de pose sem salto',()=>{
  const p=boneco();anda(p,1,{speed:0,pose:'none'});
  const j=['upper','neck','armL','armR','elbowL','elbowR','legL','legR','kneeL','kneeR'],foto=()=>j.flatMap(k=>[p[k].rotation.x,p[k].rotation.y,p[k].rotation.z]);
  for(const pose of ['cross','talk','none','watch','hug','sad','confront','none']){let a=foto(),maior=0;anda(p,.7,{speed:0,pose},()=>{const b=foto();b.forEach((x,i)=>maior=Math.max(maior,Math.abs(x-a[i])));a=b;});if(maior>.3)throw Error(pose+': '+maior.toFixed(2)+' rad num quadro');}
  anda(p,.7,{speed:1.4});anda(p,.7,{speed:0});});

 check('Sentar em lugar marcado vale na hora',()=>{const p=boneco();anda(p,.5,{speed:0});anda(p,1/60,{pose:'sit'});return p.kneeL.rotation.x<-1&&p.legL.rotation.x>1.4;});

 check('Braços cruzados não tapam o rosto',()=>{
  const p=boneco();anda(p,1,{speed:0,pose:'cross'});p.group.updateMatrixWorld(true);const queixo=p.neck.localToWorld(new THREE.Vector3(0,0,-.25)).y;
  for(const k of ['elbowL','elbowR'])p[k].traverse(m=>{if(!m.isMesh)return;const b=new THREE.Box3().setFromObject(m);if(b.max.y>queixo+.03)throw Error(k+' sobe a '+(b.max.y-queixo).toFixed(2)+' do queixo');});});

 check('Cada pessoa com seu jeito, sempre o mesmo',()=>{
  const a=boneco(),b=boneco(Object.assign({},LOOK)),c=boneco(Object.assign({},LOOK,{shirt:0xc0392b})),jeito=p=>JSON.stringify(perfilDe(p));
  if(jeito(a)!==jeito(b))throw Error('a mesma pessoa mudou de jeito');if(jeito(a)===jeito(c))throw Error('duas pessoas com o mesmo jeito');
  const antes=jeito(player);applyLook(player,player.look);if(jeito(player)!==antes)throw Error('Lucas mudou de jeito');
  const kid=boneco(null,.72);if(jeito(kid)===jeito(a))throw Error('criança anda como adulto');
  const vistos=new Set(peds.map(jeito));if(vistos.size<peds.length*.5)throw Error('só '+vistos.size+' jeitos para '+peds.length+' pessoas');});

 T=T0;return results;
})()
