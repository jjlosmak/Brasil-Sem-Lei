'use strict';
// uso: node arte/fotos/cenario.cjs saida.png '{"cam":[x,y,z],"look":[x,y,z],"fov":40,"hora":16.8,"js":"..."}'   (posições relativas ao carrinho do Tio Zé)
const navegador=process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'msedge'};
const fs=require('fs'),path=require('path'),http=require('http');const {chromium}=require('playwright');const root=path.resolve(__dirname,'../..');
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((q,r)=>{try{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.resolve(root,'.'+(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep))return r.writeHead(403).end();r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}catch{r.writeHead(404).end();}});
(async()=>{const o=JSON.parse(fs.existsSync(process.argv[3])?fs.readFileSync(process.argv[3],'utf8'):process.argv[3]);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({headless:true,...navegador,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
 try{const origin='http://127.0.0.1:'+server.address().port;const c=await b.newContext({viewport:{width:1600,height:1000}});const p=await c.newPage();
 p.on('pageerror',e=>console.log('ERRO',String(e)));p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,300));});
 await p.addInitScript(c=>{window.__cin=c;requestAnimationFrame=()=>0;localStorage.setItem('bsl_qualidade',JSON.stringify({nivel:'alto',escolhas:{leve:{},medio:{},alto:{cinema:!!window.__cin}}}));localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'porto',story:20,money:1234,tod:16,st:{intro:true}}));},!!o.cinema);
 await p.goto(origin+'/',{timeout:90000});await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});
 await p.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});await p.locator('#btnCont').click();
 const info=await p.evaluate(async o=>{
  const hd=o.praia?HOTDOGS.find(h=>h.x>150):HOTDOGS.find(h=>h.vendor==='ze');player.pos.set(hd.x+(o.praia?8:-14),.15,hd.z+(o.playerZ??-9));__game.setWeather(0);__game.setTime(o.hora??16.8);
  for(let i=0;i<4;i++)__game.tick(30);
  for(const x of peds)if(x!==hd.ent&&Math.hypot(x.pos.x-hd.x,x.pos.z-hd.z)<14)x.group.visible=false;player.group&&(player.group.visible=false);
  for(const id in npcMarks)npcMarks[id].visible=false;
  const ext={};if(o.js)ext.r=await (new (Object.getPrototypeOf(async function(){}).constructor)('hd',o.js))(hd);
  __game.setTime(o.hora??16.8);
  const cart=scene.children.find(g=>g.isGroup&&g!==hd.ent.group&&Math.abs(g.position.x-hd.x)<.01&&Math.abs(g.position.z-hd.z)<.01&&g.children.length>5)||window.__cart;
  const M=matrizModeloRígido(cart);camera.fov=o.fov||40;camera.updateProjectionMatrix();
  player.pos.set(hd.x+(o.praia?3:-3),.15,hd.z);player.group.position.copy(player.pos);
  placeSky();sun.position.set(hd.x+lightDir.x*160,Math.max(lightDir.y,.05)*160,hd.z+lightDir.z*160);sun.target.position.set(hd.x,0,hd.z);sun.target.updateMatrixWorld();
  if(o.cinema)CIN.forca=1;if(o.ajuste)Object.assign(CIN.ajuste,o.ajuste);if(o.solLivre){scene.updateMatrixWorld(true);const d=lightDir.clone().normalize();ext.tirados=0;
   for(const y of[.3,1,2,3])for(const z of[-3,-1.5,0,1.5,3])for(const x of[-3,-1.6,0]){const r=new THREE.Raycaster(new THREE.Vector3(hd.x+x,y,hd.z+z),d,.01,90);
    for(const h of r.intersectObjects(scene.children,true)){let p=h.object,meu=false;while(p){if(p===window.__novo)meu=true;p=p.parent;}if(!meu&&h.object.castShadow){h.object.castShadow=false;ext.tirados++;}}}}
  const rc=atualizarCameraTraçada();const v=a=>new THREE.Vector3(hd.x+a[0],a[1],hd.z+a[2]).applyMatrix4(M);
  rc.fov=o.fov||40;rc.position.copy(v(o.cam));rc.lookAt(v(o.look));rc.updateProjectionMatrix();rc.updateMatrixWorld(true);
  const t0=performance.now();for(let i=0;i<(o.cinema?40:3);i++)renderizarMundo(rc);
  window.__url=renderer.domElement.toDataURL('image/png');const gl=renderer.getContext(),d=gl.getExtension('WEBGL_debug_renderer_info');
  if(o.medir){const novo=g=>{if(g!==CIN.ligado){escolherEfeito('cinema',g);for(let i=0;i<20;i++)renderizarMundo(rc);}},px=new Uint8Array(4),r={antes:[],cinema:[]};
   for(let k=0;k<4;k++)for(const q of['antes','cinema']){novo(q==='cinema');renderizarMundo(rc);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let i=0;i<60;i++){renderizarMundo(rc);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}r[q].push(+((performance.now()-t)/60).toFixed(2));}
   novo(true);renderizarMundo(rc);window.__url=renderer.domElement.toDataURL('image/png');ext.ms=r;}
  return{gpu:d&&gl.getParameter(d.UNMASKED_RENDERER_WEBGL),calls:renderer.info.render.calls,tri:renderer.info.render.triangles,ze:hd.ent&&hd.ent.pos.toArray(),hd:[hd.x,hd.z,hd.ry],light:lightDir.toArray(),sun:[sun.color.getHexString(),sun.intensity],ext,nivel:QUALIDADE.nivel};},o);
 fs.writeFileSync(process.argv[2],Buffer.from((await p.evaluate(()=>window.__url)).split(',')[1],'base64'));console.log(JSON.stringify(info));
 }finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
