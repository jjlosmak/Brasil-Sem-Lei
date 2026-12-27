// liga e desliga o modelo 8 vezes: nós, geometrias e pés têm de voltar ao mesmo valor. node arte/fotos/liga-desliga.cjs x alto 0
const fs=require('fs');let s=fs.readFileSync(__dirname+'/lucas.cjs','utf8');const a=s.indexOf(" agir({});corpo('corpo')"),z=s.indexOf(' return out;});');
s=s.slice(0,a)+` const pe=()=>{player.group.updateMatrixWorld(true);const b=new THREE.Box3();player.group.traverse(m=>{if(m.isMesh){let v=true;for(let q=m;q&&q!==player.group.parent;q=q.parent)v=v&&q.visible;if(v)b.expandByObject(m);}});return +b.min.y.toFixed(3);};
 const c=()=>{let n=0;player.group.traverse(()=>n++);return n;};out.info.passos=[];
 for(let i=0;i<8;i++){escolherEfeito('boneco',i%2===1);for(let k=0;k<5;k++)__game.tick(33);agir({},5);const rc=atualizarCameraTraçada();for(let k=0;k<2;k++)renderizarMundo(rc);
  out.info.passos.push([i%2?'liga':'desliga',!!player.vestido,!!player.faceRig,c(),renderer.info.memory.geometries,renderer.info.memory.textures,pe()]);}
 out.info.chao=player.group.position.y;
`+s.slice(z);const t=__dirname+'/_tmp_g.cjs';fs.writeFileSync(t,s);require(t);fs.unlinkSync(t);
