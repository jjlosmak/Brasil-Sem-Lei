'use strict';

// Continuação do estabelecimento aprovado: reboco, faixa verde e basculante
// nos lados/costas, com a própria casca sólida e sem novas chamadas de desenho.
function paintZecaShell(shell,x,z,width,height,depth){
  const random=Math.random;
  let state=0x98e73219;
  Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  try {
    const c=makeCanvas(256,128),ctx=c.getContext('2d');
    const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
    r(0,0,256,128,'#dec7a2');r(0,86,256,42,'#346964');
    r(0,0,256,4,'#a78c6e');r(0,122,256,6,'#284f4c');
    for(let i=0;i<450;i++){
      const x=Math.random()*256|0,y=Math.random()*128|0;
      r(x,y,2+(i%4),1+i%2,y>=86?['#3d736b','#305f5a','#48766b'][i%3]:['#dbc19a','#e5cda9','#d4ba93'][i%3]);
    }
    for(const [x,y] of [[15,98],[178,112],[224,58]])for(let row=0;row<3;row++)for(let t=0;t<3;t++){
      r(x+t*8+(row%2)*4,y+row*4,7,3,(row+t)%2?'#b76645':'#a95038');
    }
    r(126,37,52,24,'#ded0ae');r(129,40,46,18,'#514a40');r(132,43,40,12,'#65645c');
    for(let i=0;i<3;i++)r(133,45+i*4,38,1,'#292e2c');
    r(123,61,58,2,'#9f8a73');
    const p=shell.geometry.attributes.position,n=shell.geometry.attributes.normal,uv=shell.geometry.attributes.uv;
    // Grupo 0 corresponde às quatro elevações. Não reescrever UV do telhado.
    for(let i=0;i<shell.geometry.groups[0].count;i++){
      const u=Math.abs(n.getX(i))>.5?(p.getZ(i)-z)/depth+.5:(p.getX(i)-x)/width+.5;
      uv.setXY(i,u,p.getY(i)/height);
    }
    const tex=toTex(c);tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.needsUpdate=true;
    shell.material[0]=new THREE.MeshLambertMaterial({map:tex});
  }finally{Math.random=random;}
}
