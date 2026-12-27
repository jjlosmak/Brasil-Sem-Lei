// elenco dentro do jogo: praça da Vila, andar, conversa, custo. node arte/fotos/elenco-no-jogo.cjs prefixo nivel cinema
const fs=require('fs');let s=fs.readFileSync(__dirname+'/lucas.cjs','utf8');const a=s.indexOf(" agir({});corpo('corpo')"),z=s.indexOf(' return out;});');
s=s.slice(0,a)+` const grava=n=>{const rc=atualizarCameraTraçada();for(let i=0;i<3;i++)renderizarMundo(rc);out.fotos[n]=renderer.domElement.toDataURL('image/jpeg',.9);};
 const nomes=['helena','rafael','marta','lucia','cida','moura','antonio','vitoria'],gente=[];
 nomes.forEach((id,i)=>{const p=spawnPed(X-3+i*.85,Z+(i%2)*.9,{look:(CAST[id]||NPCS[id]).look,role:'npc'});p.npcId=id;p.name=(CAST[id]||NPCS[id]).name;gente.push(p);});
 player.group.visible=true;player.group.position.set(X,.15,Z-3);
 const cena=(n,o,k)=>{gente.forEach((p,i)=>{p.pos.set(X-3+i*.85,.15,Z+(i%2)*.9);p.group.position.copy(p.pos);p.group.rotation.y=p.prevYaw=o.lado?-1.2:0;p.phase=i*.8;});camera.fov=62;camera.position.set(X-.9,1.75,Z-3.9);camera.lookAt(X-.1,1.1,Z);camera.updateProjectionMatrix();for(let t=0;t<k;t++){T+=.033;for(const p of gente)animPerson(p,.033,{speed:o.v||0,run:o.v>4,pose:'none'});}player.group.visible=false;placeSky();grava(n);};
 cena('grupo',{},8);cena('andar',{v:1.6,lado:1},17);cena('correr',{v:5.5,lado:1},14);
 const gl=renderer.getContext(),px=new Uint8Array(4),q=()=>{renderizarMundo(atualizarCameraTraçada());gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);};out.info.ms={sem:[],com:[]};out.info.calls={};
 for(let k=0;k<4;k++)for(const l of[false,true]){escolherEfeito('elenco',l);for(const p of gente)animPerson(p,.033,{speed:0,pose:'none'});for(let i=0;i<15;i++)q();const t=performance.now();for(let i=0;i<50;i++)q();out.info.ms[l?'com':'sem'].push(+((performance.now()-t)/50).toFixed(2));out.info.calls[l?'com':'sem']=[renderer.info.render.calls,renderer.info.render.triangles,gente.filter(p=>p.vestido).length,renderer.info.memory.geometries,renderer.info.memory.textures];}
 // de longe tira, de perto põe, removido solta
 camera.position.set(X,2,Z-60);camera.updateMatrixWorld();renderizarMundo(atualizarCameraTraçada());out.info.longe=gente.filter(p=>p.vestido).length;
 camera.position.set(X,2,Z-6);for(const p of gente)animPerson(p,.033,{speed:0,pose:'none'});renderizarMundo(atualizarCameraTraçada());out.info.perto=gente.filter(p=>p.vestido).length;const antes=vestidos.size;
 // conversa de verdade
 player.group.visible=true;player.pos.set(X,.15,Z-2.2);const h=gente[0];h.pos.set(X,.15,Z);gente.slice(1).forEach(p=>removePed(p));for(let i=0;i<5;i++)__game.tick(33);out.info.solta=[antes,vestidos.size];
 openDialog(h,[['helena','Eu não preciso que você seja perfeito, Lucas. Preciso que pare de mentir para mim.','sad'],['lucas','Tá bom. Eu conto.','shame']],null,{helena:h});for(let i=0;i<40;i++)__game.tick(33);grava('conversa');out.info.dlg=[!!dlg,!!h.vestido,h.emo];closeDialog(null);
`+s.slice(z);const t=__dirname+'/_tmp_j.cjs';fs.writeFileSync(t,s);require(t);fs.unlinkSync(t);
