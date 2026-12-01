(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 // placas de rua exteriores: painéis com texto (w>=0.9, de 1,5 a 3,4 m de altura), fora de interiores e fora de veículos
 function coletar(){setMap('porto');scene.updateMatrixWorld(true);const veh=new Set();vehicles.forEach(v=>v.mesh&&v.mesh.traverse(o=>veh.add(o)));
   const zi=Object.values(INTERIORS).map(R=>({x0:R.ox-R.w/2-3,x1:R.ox+R.w/2+3,z0:R.oz-R.d/2-3,z1:R.oz+R.d/2+3}));
   const V=new THREE.Vector3(),Q=new THREE.Quaternion(),N=new THREE.Vector3(),signs=[],poles=[],S=new THREE.Vector3(),M4=new THREE.Matrix4(),IM=new THREE.Matrix4();
   const grupos=[portoGroup,mapGroups.vila,mapGroups.sertao].filter(Boolean);// só o mundo fixo: sobras de outros testes e marcadores de missão ficam na cena e não contam
   const visit=fn=>grupos.forEach(g=>g.traverse(fn));
   visit(o=>{if(veh.has(o))return;
     if(o.isInstancedMesh&&o.geometry.type==='BoxGeometry'){const bp=o.geometry.parameters;for(let i=0;i<o.count;i++){o.getMatrixAt(i,IM);M4.multiplyMatrices(o.matrixWorld,IM).decompose(V,Q,S);const w=bp.width*S.x,h=bp.height*S.y,d=bp.depth*S.z;if(h>=1.2&&w<=0.25&&d<=0.25)poles.push({x:V.x,y:V.y,z:V.z,hw:w/2,hd:d/2,h});}return;}
     if(!o.isMesh||!o.geometry)return;
     if(o.geometry.type==='BoxGeometry'){o.getWorldPosition(V);o.getWorldScale(S);const bp=o.geometry.parameters,w=bp.width*S.x,h=bp.height*S.y,d=bp.depth*S.z;if(h>=1.2&&w<=0.25&&d<=0.25)poles.push({x:V.x,y:V.y,z:V.z,hw:w/2,hd:d/2,h});return;}
     if(o.geometry.type!=='PlaneGeometry')return;const m=o.material;if(!m||!m.map)return;const w=o.geometry.parameters.width,h=o.geometry.parameters.height;if(w<0.9||w>4||h<0.2)return;
     o.getWorldPosition(V);if(V.y<1.5||V.y>3.4)return;if(zi.some(z=>V.x>z.x0&&V.x<z.x1&&V.z>z.z0&&V.z<z.z1))return;
     o.getWorldQuaternion(Q);N.set(0,0,1).applyQuaternion(Q);signs.push({x:V.x,y:V.y,z:V.z,nx:N.x,nz:N.z,w,h,reg:regionOf(V.x,V.z)});});
   return{signs,poles};}
 const D=coletar();
 check('Nenhuma placa de rua fica em cima do asfalto (as de lombada vão para a calçada)',()=>{
   const bad=D.signs.filter(s=>{try{return trafficRoad(s.x,s.z);}catch(e){return false;}});
   if(bad.length)throw Error(bad.length+' placas na pista, por exemplo '+bad.slice(0,4).map(s=>s.reg+' '+s.x.toFixed(1)+','+s.z.toFixed(1)+' '+s.w.toFixed(2)+'x'+s.h.toFixed(2)).join(' | '));
   return D.signs.length>150;});
 check('Nenhum poste atravessa uma placa (o poste não corta as letras)',()=>{
   const bad=[];for(const s of D.signs){for(const p of D.poles){const dx=p.x-s.x,dz=p.z-s.z;if(Math.abs(dx)>3||Math.abs(dz)>3)continue;
       const nOff=dx*s.nx+dz*s.nz,u=dx*s.nz-dz*s.nx,half=p.hd*Math.abs(s.nz)+p.hw*Math.abs(s.nx);
       if(Math.abs(nOff)<half+0.004&&Math.abs(u)<s.w/2&&p.y-p.h/2<=s.y+s.h/2&&p.y+p.h/2>=s.y-s.h/2){bad.push([s.reg,+s.x.toFixed(1),+s.z.toFixed(1),+s.w.toFixed(2),+s.h.toFixed(2)]);break;}}}
   if(bad.length)throw Error(bad.length+' placas atravessadas por poste, por exemplo '+JSON.stringify(bad.slice(0,4)));return true;});
 check('Ponto de ônibus tem letreiro em dois andares (título e linha), frente e verso, em todos os abrigos de Porto Dourado',()=>{
   const abrigos=SHELTERS.filter(s=>s.map==='porto').length;const t=D.signs.filter(s=>s.reg==='porto'&&Math.abs(s.w-1.6)<0.01&&Math.abs(s.h-0.36)<0.01).length,l=D.signs.filter(s=>s.reg==='porto'&&Math.abs(s.w-1.6)<0.01&&Math.abs(s.h-0.3)<0.01).length;
   if(abrigos<3)throw Error('poucos abrigos '+abrigos);if(t<abrigos*2||l<abrigos*2)throw Error('letreiros '+t+'/'+l+' para '+abrigos+' abrigos (esperado ao menos '+abrigos*2+' de cada)');return true;});
 return results;
})()
