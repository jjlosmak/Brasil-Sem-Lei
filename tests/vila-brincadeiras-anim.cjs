'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),out=process.env.BSL_KID_OUT||path.join(__dirname,'artifacts');
(async()=>{
fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
 if(!f.startsWith(root+path.sep))return res.writeHead(403).end();
 try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.png':'image/png','.ogg':'audio/ogg','.glb':'model/gltf-binary'}[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}
}).listen(0,'127.0.0.1');
await new Promise(r=>server.on('listening',r));let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const reports=[];
 for(const seed of [20261210,4193]){
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.addInitScript(s=>{localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'vila',story:20,money:147,tod:13,sideDone:{}}));Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;},seed);
   await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
   await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>window.__game,null,{timeout:90000});
   await page.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});
   await page.locator('#btnCont').click();
   const data=await page.evaluate(capturePhases=>{
    __game.setTime(13);__game.setWeather(0);wanted=0;player.pos.set(69,0,VZ-23);
    camera.position.set(69,4,VZ-23);atualizarSomente(['fazenda','vida-de-bairro'],1/60);
    const s=VilaBrincadeiras.state;if(!life2Ready||!s.site||s.actors.length!==2||!s.roof)throw Error('Laje segura/figurantes não montados '+JSON.stringify(s.roofDebug));
    const save=localStorage.getItem(SAVE_KEY),population=[peds.length,vehicles.length,solid.length,colliders.length,COVER_ITEMS.length];
    const actors=()=>[...s.actors,...KIDBALL.kids],points=()=>actors().map(a=>[a.pos.x,a.pos.y,a.pos.z]);
    const noTarget=()=>[...actors(),s.roof.a].every(a=>!peds.includes(a)&&!peds.includes(a.p)&&!vehicles.includes(a)&&!solid.includes(a.group)&&!a.group.children.some(m=>solid.includes(m)));
    const childMeshes=new Set();[...actors(),s.roof.a].forEach(a=>a.group.traverse(o=>{childMeshes.add(o);}));
    const protectedMeshes=()=>[...childMeshes].every(o=>!solid.includes(o));
    const render=(label)=>{
      for(const p of peds)if(p.group)p.group.visible=false;player.group.visible=false;
      const c=new THREE.PerspectiveCamera(55,1280/720,.1,180);if(label==='piao-pipa'){c.position.set(s.site.x-5,4.8,s.site.z+9);c.lookAt(s.site.x+2,2.4,s.site.z+1);}else{c.position.set(s.site.x-3,3.3,s.site.z+5);c.lookAt(s.site.x+2,1,s.site.z);}
      __game.setWeather(0);renderer.setPixelRatio(1);renderer.setSize(1280,720,false);renderer.render(scene,c);
      const count=[renderer.info.render.calls,renderer.info.render.triangles],picture=renderer.domElement.toDataURL('image/png').split(',')[1];
      s.group.visible=false;renderer.render(scene,c);const base=[renderer.info.render.calls,renderer.info.render.triangles];s.group.visible=true;
      return {label,picture,calls:count[0]-base[0],triangles:count[1]-base[1]};
    };
    const step=(n)=>{for(let i=0;i<n;i++){T+=1/60;updateExtras(1/60);}};
    step(30);const a=points(),v1=render('brincadeiras');
    step(30);const b=points(),advanced=JSON.stringify(a)!==JSON.stringify(b)&&s.rope.visible&&s.hop.visible;
    const before=points(),dayVisible=s.group.visible&&KIDBALL.kids.every(k=>k.group.visible);
    scare(79,VZ-15,45);
    const safePaths=()=>[s.ball,s.play].every(q=>!q.flee||q.flee.every(route=>VilaBrincadeiras.clearPath(route.origin,route.target)||route.origin.x===route.target.x&&route.origin.z===route.target.z));
    let maxMove=0,past=before,unsafe=0;
    for(let i=0;i<540;i++){
      step(1);const now=points();for(let j=0;j<now.length;j++){maxMove=Math.max(maxMove,Math.hypot(now[j][0]-past[j][0],now[j][2]-past[j][2]));if(!VilaBrincadeiras.safe(now[j][0],now[j][2]))unsafe++;}
      past=now;if(!safePaths())throw Error('Rota de refúgio cruza obstáculo');
    }
    const fled=points(),evading=!!s.ball.flee&&!!s.play.flee&&!s.rope.visible;
    step(1200);const resumed=!s.ball.flee&&!s.play.flee&&s.rope.visible&&KIDBALL.ball.visible;
    const identities=s.actors.slice(),switchedFrom=points();
    let switchStep=0,transitionMax=0,previous=points();
    while(!s.marbles.visible&&switchStep++<1500){step(1);const now=points();for(let i=0;i<2;i++)transitionMax=Math.max(transitionMax,Math.hypot(now[i][0]-previous[i][0],now[i][2]-previous[i][2]));previous=now;}
    const alternate=s.top.visible&&s.marbles.visible&&!s.rope.visible&&!s.hop.visible&&s.actors.every((a,i)=>a===identities[i]);
    step(150);const topAngle=s.top.rotation.y,matrix=Array.from(s.marbles.instanceMatrix.array),v2=render('piao-pipa');
    step(30);const animation=topAngle!==s.top.rotation.y&&JSON.stringify(matrix)!==JSON.stringify(Array.from(s.marbles.instanceMatrix.array));
    scare(79,VZ-15,45);step(1);
    const alternateDanger=!!s.play.flee&&!s.top.visible&&!s.marbles.visible&&s.actors.every(a=>VilaBrincadeiras.safe(a.pos.x,a.pos.z));
    // Visita de inspeção da laje: câmera elevada no mesmo lote, sem teleportar o figurante.
    const roof=s.roof,L=roof.lot;
    player.pos.set(L.x,0,L.z+L.face*(L.d/2+2));camera.position.copy(player.pos);roof.alert=0;
    step(2);const roofStart={x:roof.a.pos.x,z:roof.a.pos.z},roofActive=roof.group.visible&&s.kite.visible&&s.kiteLine.visible&&roof.validated&&roof.points.length>8;
    const snapRoof=()=>{
      const c=new THREE.PerspectiveCamera(54,1280/720,.1,180);
      c.position.set(L.x+6,roof.y+5,L.z+L.face*(L.d/2+7));c.lookAt(L.x,roof.y+2,L.z);
      renderer.render(scene,c);return renderer.domElement.toDataURL('image/png').split(',')[1];
    };
    const roofPicture=snapRoof();
    // Capturas de fases para revisão da arte (sem acelerar animação no jogo).
    const phases=[];
    if(capturePhases){
      for(let i=0;i<3;i++){step(22);phases.push({label:'Pipa na laje',picture:snapRoof()});}
    }

    scare(L.x,L.z,35);let roofUnsafe=0,roofMove=0,prior=roof.a.pos.clone();
    for(let i=0;i<280;i++){step(1);const q=roof.a.pos;roofMove=Math.max(roofMove,Math.hypot(q.x-prior.x,q.z-prior.z));if(!roof.safe(q.x,q.z)||Math.abs(q.y-roof.y)>.001)roofUnsafe++;prior.copy(q);}
    const refuge=roof.progress>=roof.total-.02&&roof.group.visible&&roof.a.group.visible&&!s.kite.visible;
    roof.access.updateMatrixWorld(true);
    const origin=new THREE.Vector3(L.x,roof.y+.8,L.z+L.face*(L.d/2-.2)),target=roof.a.pos.clone().add(new THREE.Vector3(0,.8,0)),dir=target.clone().sub(origin),dist=dir.length();
    const rr=new THREE.Raycaster(origin,dir.normalize(),.01,dist-.05),blocked=rr.intersectObjects(roof.access.children,false).length>0;
    step(750);const roofReturned=roof.progress<.01&&s.kite.visible&&Math.hypot(roof.a.pos.x-roofStart.x,roof.a.pos.z-roofStart.z)<.02;
    const roofInfo={x:L.x,z:L.z,y:roof.y,points:roof.points.length,route:roof.total,roofActive,roofUnsafe,roofMove,refuge,blocked,roofReturned,picture:roofPicture};
    const same=JSON.stringify(population)===JSON.stringify([peds.length,vehicles.length,solid.length,colliders.length,COVER_ITEMS.length]);
    // Fotografias de fases reais: reposicionar APENAS câmera e fixture de tempo.
    player.pos.set(s.site.x,0,s.site.z+3);camera.position.copy(player.pos);s.play.alert=0;
    if(s.play.flee)step(750);
    const viewActivity=(label,t,cx,cz)=>{
      s.clock=t;step(1);
      const c=new THREE.PerspectiveCamera(50,1280/720,.1,180);c.position.set(cx-2.3,2.4,cz+4.6);c.lookAt(cx,1,cz);
      renderer.render(scene,c);return{label,picture:renderer.domElement.toDataURL('image/png').split(',')[1]};
    };
    if(capturePhases){phases.push(viewActivity('Corda e amarelinha — apoio',1.02,s.site.x+1.9,s.site.z));
    phases.push(viewActivity('Corda e amarelinha — salto',1.27,s.site.x+1.9,s.site.z));
    phases.push(viewActivity('Pião — enrolando',24.8,s.site.x,s.site.z));
    phases.push(viewActivity('Pião — lançamento',25.78,s.site.x,s.site.z));
    phases.push(viewActivity('Pião — giro',28.2,s.site.x,s.site.z));
    phases.push(viewActivity('Pião — recolhendo',31.55,s.site.x,s.site.z));
    phases.push(viewActivity('Bila — mira',25.45,s.site.x+4,s.site.z-1.65));
    phases.push(viewActivity('Bila — lançamento',26.24,s.site.x+4,s.site.z-1.65));
    phases.push(viewActivity('Bila — bolinhas rolando',27.41,s.site.x+4,s.site.z-1.65));}

    __game.setTime(23);updateExtras(1/60);const night=!s.group.visible&&KIDBALL.kids.every(k=>!k.group.visible);
    __game.setTime(13);__game.setWeather(0);setMap('porto');updateExtras(1/60);const otherMap=!s.group.visible&&KIDBALL.kids.every(k=>!k.group.visible);
    return {seed:0,a,b,before,fled,advanced,dayVisible,evading,resumed,maxMove,unsafe,noTarget:noTarget()&&protectedMeshes(),same,alternate,transitionMax,animation,alternateDanger,view2:v2,saveSame:localStorage.getItem(SAVE_KEY)===save,night,otherMap,site:s.site,population,view:v1,roof:roofInfo,phases};
   },seed===20261210);
   assert(data.advanced&&data.dayVisible&&data.evading&&data.resumed&&data.noTarget&&data.same&&data.saveSame&&data.night&&data.otherMap&&data.alternate&&data.animation&&data.alternateDanger&&data.roof.roofActive&&data.roof.refuge&&data.roof.blocked&&data.roof.roofReturned,JSON.stringify({...data,phases:data.phases.map(p=>p.label),roof:{...data.roof,picture:undefined},view:{calls:data.view.calls},view2:{calls:data.view2.calls}}));
   assert(data.maxMove<.13&&data.unsafe===0&&data.transitionMax<.13&&data.roof.roofUnsafe===0&&data.roof.roofMove<.06,JSON.stringify({maxMove:data.maxMove,unsafe:data.unsafe}));
   assert(data.fled.some((p,i)=>Math.hypot(p[0]-data.before[i][0],p[2]-data.before[i][2])>1));
   assert.deepEqual(errors,[]);
   if(seed===20261210){fs.writeFileSync(path.join(out,'brincadeiras.png'),Buffer.from(data.view.picture,'base64'));fs.writeFileSync(path.join(out,'piao-bila.png'),Buffer.from(data.view2.picture,'base64'));fs.writeFileSync(path.join(out,'pipa-laje.png'),Buffer.from(data.roof.picture,'base64'));data.phases.forEach((p,i)=>fs.writeFileSync(path.join(out,'phase-'+String(i).padStart(2,'0')+'.png'),Buffer.from(p.picture,'base64')));fs.writeFileSync(path.join(out,'phase-labels.json'),JSON.stringify(data.phases.map(p=>p.label)));}
   delete data.view.picture;delete data.view2.picture;delete data.roof.picture;delete data.phases;data.seed=seed;reports.push(data);console.log(JSON.stringify(data));
  }finally{await page.close();}
 }
 fs.writeFileSync(path.join(out,'brincadeiras-anim.json'),JSON.stringify(reports,null,2));
}finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
