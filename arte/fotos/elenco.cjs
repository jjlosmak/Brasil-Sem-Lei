// retratos do elenco. node arte/fotos/elenco.cjs prefixo nivel cinema [ids]
const fs=require('fs');let s=fs.readFileSync(__dirname+'/lucas.cjs','utf8');const a=s.indexOf(" agir({});corpo('corpo')"),z=s.indexOf(' return out;});');
s=s.slice(0,a)+` player.group.visible=false;const W=[...Object.keys(ELENCO).map(k=>[k,0]),...Object.keys(ELENCO_MORADORES).map(k=>[k,1])];
 out.info.faltam=[];
 for(const [id,m] of W){const L=(m?RES:Object.assign({},CAST,NPCS))[id]?.look||(id==='iracema'?iracemaP.look:id==='bastiao'?bastiaoP.look:id==='tia'?{skin:0xaa7251,shirt:0x686fa2,pants:0x454b50,shoes:0x393027,hair:0x33211b,hairStyle:'longo',shirtPat:'flores'}:{skin:0x8d5a3b,shirt:0x748b63,pants:0x3a4754,shoes:0x302d30,hair:0x251d19,hairStyle:'curto',shirtPat:'liso'});
  const p=spawnPed(X,Z,{look:L,role:'npc'});p.npcId=id;if(id==='jorge'&&!m)p.name='Jorginho';if(m)p.resident=id;p.pos.set(X,.15,Z);p.group.position.set(X,.15,Z);player.group.position.set(X,.15,Z);camera.position.set(X,2,Z-3);
  const foto=(n,c,l,f,ry)=>{p.group.rotation.y=p.prevYaw=ry;for(let i=0;i<8;i++){T+=.033;animPerson(p,.033,{speed:0,pose:'none'});}player.group.visible=false;camera.fov=f;camera.position.set(X+c[0],.15+c[1],Z+c[2]);camera.lookAt(X+l[0],.15+l[1],Z+l[2]);camera.updateProjectionMatrix();placeSky();const rc=atualizarCameraTraçada();for(let i=0;i<3;i++)renderizarMundo(rc);out.fotos[(m?'m_':'')+id+n]=renderer.domElement.toDataURL('image/jpeg',.9);};
  foto('',[0,1.45,-3.5],[0,1.08,0],40,-.42);foto('_r',[0,1.8,-1.7],[0,1.76,0],34,-.35);if(!p.vestido)out.info.faltam.push(id);if(${process.argv[5]==='costas'})foto('_c',[0,1.6,-3.5],[0,1.08,0],40,2.7);removePed(p);}
`+s.slice(z);const t=__dirname+'/_tmp_e.cjs';fs.writeFileSync(t,s);require(t);fs.unlinkSync(t);
