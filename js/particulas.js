'use strict';
// ===================== PARTÍCULAS =====================
// Poeira, fumaça de pneu, fumaça de escapamento, respingo de chuva e folhas, todas em quadradinhos.
// Um grupo fixo, desenhado de uma vez: nada é criado durante o jogo. Quando enche, a mais velha dá lugar à nova.
const PART={maximo:420,limite:0,proxima:0,longe:55,vivas:0,arvores:null,perto:[],busca:0};
const partMaterial=new THREE.MeshLambertMaterial({transparent:true,opacity:.8,depthWrite:false});
const partMalha=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),partMaterial,PART.maximo);
partMalha.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(PART.maximo*3).fill(1),3);
partMalha.instanceMatrix.setUsage(THREE.DynamicDrawUsage);partMalha.instanceColor.setUsage(THREE.DynamicDrawUsage);
partMalha.frustumCulled=false;partMalha.visible=false;partMalha.raycast=()=>{};partMalha.count=0;scene.add(partMalha);
const PARTICULAS=Array.from({length:PART.maximo},()=>({vida:0,total:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,tamanho:0,cresce:0,queda:0,piso:0,giro:0,balanco:0,cor:new THREE.Color()}));
const TIPOS_DE_PARTICULA={
  // vida (s), tamanho, quanto cresce, queda (negativa sobe), cores
  poeira:    {vida:.9, tamanho:.12,cresce:.3, queda:.1, cores:[0xc98a5a,0xb9794c,0xd49a6a]},
  pneu:      {vida:.9, tamanho:.12,cresce:.32,queda:-.5,cores:[0xe8e8e8,0xd6d6d8,0xf4f4f4]},
  escapamento:{vida:1.2,tamanho:.16,cresce:.5,queda:-.6,cores:[0x34343a,0x44444a,0x28282c]},
  respingo:  {vida:.28,tamanho:.055,cresce:0, queda:9,  cores:[0xb8d4ea,0xd4e6f4]},
  folha:     {vida:6,  tamanho:.13,cresce:0,  queda:0,  cores:[0x4f8a34,0x6f9a3a,0xa8a040]}
};
const partObj=new THREE.Object3D(),partLugar=new THREE.Vector3(),partSorte=()=>Math.random()-.5;
function soltarParticula(tipo,x,y,z,vx,vy,vz,piso){
  const t=TIPOS_DE_PARTICULA[tipo],p=PARTICULAS[PART.proxima];PART.proxima=(PART.proxima+1)%PART.limite;
  p.vida=p.total=t.vida*(.75+Math.random()*.5);p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;
  p.tamanho=t.tamanho*(.75+Math.random()*.5);p.cresce=t.cresce;p.queda=t.queda;p.piso=piso;p.giro=Math.random()*6;p.balanco=tipo==='folha'?1:0;
  p.cor.setHex(t.cores[Math.random()*t.cores.length|0]);
}
// Quantas soltar neste quadro para uma taxa por segundo, qualquer que seja o FPS.
const quantasParticulas=(taxa,dt)=>{const n=taxa*dt;return Math.floor(n)+(Math.random()<n%1?1:0);};
function particulasDosCarros(dt,leve){
  const cx=camera.position.x,cz=camera.position.z,forca=leve?.5:1;
  for(const v of vehicles){
    const jogador=v===player.car,antes=v.partVel??v.speed;v.partVel=v.speed;
    if(v.dead||!v.mesh.visible||leve&&!jogador)continue;
    if(Math.abs(v.pos.x-cx)>PART.longe||Math.abs(v.pos.z-cz)>PART.longe)continue;
    const vel=Math.abs(v.speed),aceleracao=(vel-Math.abs(antes))/Math.max(dt,.001),s=Math.sin(v.heading),c=Math.cos(v.heading);
    if(isHeavy(v.type)&&aceleracao>.6&&vel>.2&&vel<9){
      for(let n=quantasParticulas(16*forca,dt);n>0;n--){v.parts.exhaust.getWorldPosition(partLugar);soltarParticula('escapamento',partLugar.x,partLugar.y+.1,partLugar.z,s*.8+partSorte()*.5,.7,c*.8+partSorte()*.5,-99);}
    }
    if(vel<3)continue;
    const terra=ruaSurface(v.pos.x,v.pos.z)==='terra',freio=jogador&&keys.Space&&vel>7||aceleracao<-9&&vel>5;
    if(terra?wet>.35:!freio)continue;// terra molhada não levanta poeira
    const taxa=(terra?Math.min(50,vel*3.5)*(freio?1.6:1):70)*(jogador?1:.5)*forca;
    for(let n=quantasParticulas(taxa,dt);n>0;n--){
      const {rear,side}=tireDustOffset(v),x=v.pos.x+s*rear+c*side,z=v.pos.z+c*rear-s*side,piso=groundY(x,z);
      soltarParticula(terra?'poeira':'pneu',x+partSorte()*.4,piso+.15,z+partSorte()*.4,s*vel*.08+partSorte(),.5+Math.random()*.7,c*vel*.08+partSorte(),piso);
    }
  }
}
function particulasDaChuva(dt){
  if(Wc.rain<.1||indoor)return;
  for(let n=quantasParticulas(PART.limite*.42*Wc.rain,dt);n>0;n--){
    // Mais perto da câmera e na frente dela, onde dá para ver.
    const a=camYaw+Math.PI+partSorte()*2.4,d=2+Math.random()*13,x=camera.position.x+Math.sin(a)*d,z=camera.position.z+Math.cos(a)*d;
    if(SHELTERS.some(sh=>underRoof(sh,x,z)))continue;
    const piso=groundY(x,z);
    for(let i=0;i<2;i++)soltarParticula('respingo',x,piso+.03,z,partSorte()*1.6,1+Math.random()*.8,partSorte()*1.6,piso);
  }
}
function procurarArvores(){
  PART.arvores=[];const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Vector3();scene.updateMatrixWorld();
  scene.traverse(o=>{
    if(!o.isInstancedMesh||o.material!==MAT.leaves)return;
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld).decompose(p,q,e);if(e.x>2&&e.y>1)PART.arvores.push([p.x,p.y-e.y/2,p.z,e.x/2]);}
  });
}
function particulasDasArvores(dt){
  if(indoor)return;if(!PART.arvores)procurarArvores();
  const vento=.35+Wc.cloud*.4+Wc.storm*1.6,cx=camera.position.x,cz=camera.position.z;
  PART.busca-=dt;if(PART.busca<=0){PART.busca=1;PART.perto=PART.arvores.filter(a=>Math.abs(a[0]-cx)<32&&Math.abs(a[2]-cz)<32);}
  if(!PART.perto.length)return;
  for(let n=quantasParticulas(Math.min(7,PART.perto.length)*vento,dt);n>0;n--){
    const [x,y,z,r]=PART.perto[Math.random()*PART.perto.length|0],fx=x+partSorte()*2*r,fz=z+partSorte()*2*r;
    soltarParticula('folha',fx,y,fz,.5*vento,-.75,.3*vento,groundY(fx,fz));
  }
}
function atualizarParticulas(dt){
  if(!efeitosAplicados.get('particulas'))return;
  const leve=QUALIDADE.nivel==='leve';PART.limite=leve?60:QUALIDADE.nivel==='medio'?220:PART.maximo;
  if(PART.proxima>=PART.limite)PART.proxima=0;
  particulasDosCarros(dt,leve);
  if(!leve){particulasDaChuva(dt);particulasDasArvores(dt);}
  let n=0;
  for(const p of PARTICULAS){
    if(p.vida<=0)continue;p.vida-=dt;if(p.vida<=0)continue;
    p.vy-=p.queda*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    if(p.balanco){p.x+=Math.sin(T*2.2+p.giro)*.5*dt;p.z+=Math.cos(T*1.8+p.giro)*.5*dt;}
    if(p.y<p.piso+.03){p.y=p.piso+.03;p.vx*=.5;p.vz*=.5;p.vy=0;p.balanco=0;}
    const t=1-p.vida/p.total,some=Math.min(1,(1-t)*(p.cresce?1.6:4));// cresce e depois encolhe até sumir, sem precisar de transparência própria
    partObj.position.set(p.x,p.y,p.z);partObj.rotation.set(p.balanco*(T*1.5+p.giro),p.giro,0);partObj.scale.setScalar(Math.max(.001,(p.tamanho+p.cresce*t)*some));
    partObj.updateMatrix();partMalha.setMatrixAt(n,partObj.matrix);partMalha.setColorAt(n++,p.cor);
  }
  PART.vivas=partMalha.count=n;partMalha.visible=n>0;
  if(n){partMalha.instanceMatrix.needsUpdate=true;partMalha.instanceColor.needsUpdate=true;}
}
registrarSistema('particulas',atualizarParticulas);
registrarEfeito('particulas',{titulo:'Poeira, fumaça e folhas',ajuda:'Poeira na terra, fumaça ao frear e no escapamento, respingo de chuva e folhas ao vento. No Leve, só o carro do Lucas.',
  padrao:{leve:false,medio:true,alto:true},
  aplicar:ligado=>{if(ligado)return;for(const p of PARTICULAS)p.vida=0;partMalha.visible=false;}});
