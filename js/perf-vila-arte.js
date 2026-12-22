'use strict';
// Render-only optimization of the NEW static ambience. Never touch solids,
// collision lists, live actor meshes, lights or transparent ordering.
function agruparArteEstaticaVila(parent,objects,origin,name){
  const batches=new Map(),pos=new THREE.Vector3(),nor=new THREE.Vector3(),
    matrix=new THREE.Matrix4(),instance=new THREE.Matrix4(),normalMat=new THREE.Matrix3();
  for(const obj of objects){
    if(!obj.isMesh||obj.parent!==parent||!obj.visible||obj.isSkinnedMesh||Array.isArray(obj.material)||
       obj.material.transparent||obj.material.depthWrite===false||obj.instanceColor||
       obj.geometry.drawRange.start!==0||obj.geometry.drawRange.count!==Infinity)continue;
    const a=obj.geometry.attributes;
    if(!a.position||!a.normal||!a.uv||Object.keys(a).some(k=>!['position','normal','uv','color'].includes(k))||
       Object.keys(obj.geometry.morphAttributes).length||obj.material.vertexColors&&!a.color)continue;
    const key=[obj.material.uuid,obj.castShadow,obj.receiveShadow,obj.renderOrder,obj.layers.mask,!!a.color].join('|');
    const b=batches.get(key)||{mat:obj.material,cast:obj.castShadow,receive:obj.receiveShadow,order:obj.renderOrder,layers:obj.layers.mask,p:[],n:[],uv:[],c:[],objects:[]};
    b.objects.push(obj);batches.set(key,b);
  }
  for(const batch of batches.values()){
    if(batch.objects.length<2)continue; // no savings
    for(const obj of batch.objects){
      obj.updateMatrix();
      const g=obj.geometry,a=g.attributes,indices=g.index;
      for(let k=0;k<(obj.isInstancedMesh?obj.count:1);k++){
        matrix.copy(obj.matrix);
        if(obj.isInstancedMesh){obj.getMatrixAt(k,instance);matrix.multiply(instance);}
        normalMat.getNormalMatrix(matrix);
        for(let j=0;j<(indices?indices.count:a.position.count);j++){
          const i=indices?indices.getX(j):j;
          pos.fromBufferAttribute(a.position,i).applyMatrix4(matrix);
          nor.fromBufferAttribute(a.normal,i).applyMatrix3(normalMat).normalize();
          batch.p.push(pos.x-origin.x,pos.y-origin.y,pos.z-origin.z);batch.n.push(nor.x,nor.y,nor.z);
          batch.uv.push(a.uv.getX(i),a.uv.getY(i));
          if(a.color)batch.c.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(batch.p,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(batch.n,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    if(batch.c.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(batch.c,3));
    geo.computeBoundingBox();geo.computeBoundingSphere();
    const m=new THREE.Mesh(geo,batch.mat);m.position.copy(origin);m.name=name;
    m.castShadow=batch.cast;m.receiveShadow=batch.receive;m.renderOrder=batch.order;m.layers.mask=batch.layers;
    parent.add(m);for(const obj of batch.objects)parent.remove(obj);
  }
  for(const obj of parent.children)if(obj.isInstancedMesh&&objects.includes(obj))cullingInstanciasEstaticasVila(obj);
}
// Material arrays on rigs: cut only duplicate calls for identical materials.
 // Head keeps each original material index (faces.js swaps slot 5).
 // Cache compacted geometry by original geometry+group layout: all NPCs
 // reuse the same head variant, instead of duplicating its vertex buffers.
const geometriasRigCompactas=new WeakMap();
function compactarRigVisualVila(p){
  vilaVisualOnly(()=>p.group.traverse(obj=>{
    if(!obj.isMesh||!Array.isArray(obj.material)||!obj.geometry.groups.length)return;
    if(obj.material.every(m=>m===obj.material[0])){obj.material=obj.material[0];return;}
    const groups=[];
    for(const g of obj.geometry.groups){
      const prev=groups[groups.length-1];
      if(prev&&prev.start+prev.count===g.start&&obj.material[prev.materialIndex]===obj.material[g.materialIndex])
        prev.count+=g.count;
      else groups.push({...g});
    }
    if(groups.length===obj.geometry.groups.length)return;
    const original=obj.geometry,key=groups.map(g=>[g.start,g.count,g.materialIndex].join(':')).join('|');
    let cache=geometriasRigCompactas.get(original);
    if(!cache){cache=new Map();geometriasRigCompactas.set(original,cache);}
    let geo=cache.get(key);
    if(!geo){geo=original.clone();geo.clearGroups();
      for(const g of groups)geo.addGroup(g.start,g.count,g.materialIndex);
      cache.set(key,geo);
    }
    obj.geometry=geo;
  }));
}


// A esfera de geometria DEVE permanecer local: r128 reutiliza a mesma
// geometry em cada Mesh.raycast de InstancedMesh, e a câmera de diálogos
// também lê essa esfera por instância. Guarde a união separadamente.
const esferasInstanciasRenderVila=new WeakMap();
const esferaInstanciasRenderVila=new THREE.Sphere();
const intersectsObjectOriginalVila=THREE.Frustum.prototype.intersectsObject;
// API pública de Frustum. O caso padrão é integralmente delegado ao Three;
// somente malhas estáticas registradas neste WeakMap usam a esfera coletiva.
// Isso funciona em câmera e sombras, inclusive renderer.render direto, sem
// afetar raycast, proxies de oclusão ou a geometria compartilhada G().
THREE.Frustum.prototype.intersectsObject=function(object){
  const esfera=esferasInstanciasRenderVila.get(object);
  if(!esfera)return intersectsObjectOriginalVila.call(this,object);
  return this.intersectsSphere(esferaInstanciasRenderVila.copy(esfera).applyMatrix4(object.matrixWorld));
};
function cullingInstanciasEstaticasVila(mesh){
  if(!mesh.isInstancedMesh||!mesh.count)return;
  const geometry=mesh.geometry;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  const bound=new THREE.Box3(),one=new THREE.Box3(),mat=new THREE.Matrix4();
  for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,mat);one.copy(geometry.boundingBox).applyMatrix4(mat);bound.union(one);}
  esferasInstanciasRenderVila.set(mesh,bound.getBoundingSphere(new THREE.Sphere()));
  mesh.frustumCulled=true;
}
function repartirHorizonteVila(g,O,pts,colors,mat){
  const cells=new Map(),size=84;
  for(let i=0;i<pts.length;i+=9){
    const x=(pts[i]+pts[i+3]+pts[i+6])/3,z=(pts[i+2]+pts[i+5]+pts[i+8])/3;
    const key=Math.floor(x/size)+','+Math.floor(z/size);
    if(!cells.has(key))cells.set(key,{p:[],c:[]});
    const b=cells.get(key);
    for(let j=i;j<i+9;j++){b.p.push(pts[j]);b.c.push(colors[j]);}
  }
  let triangleCount=0;
  for(const [key,b] of cells){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name='Vila horizonte: casario distante '+key;mesh.position.z=O;g.add(mesh);
    triangleCount+=b.p.length/9;
  }
  return triangleCount;
}
