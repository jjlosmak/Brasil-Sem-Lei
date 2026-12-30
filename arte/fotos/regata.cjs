// fotos do Lucas de regata no jogo, jogando de verdade (teclas). node arte/fotos/regata.cjs prefixo nivel [regata=1] [cinema=0]
const navegador=process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'msedge'};
const fs=require('fs'),path=require('path'),http=require('http'),saida=path.join(__dirname,'saida');fs.mkdirSync(saida,{recursive:true});const {chromium}=require('playwright');const root=path.resolve(__dirname,'../..');
const server=http.createServer((q,r)=>{try{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);r.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript'}[path.extname(p)]||'text/html');r.end(fs.readFileSync(path.resolve(root,'.'+(p==='/'?'/index.html':p))));}catch{r.writeHead(404).end();}});
(async()=>{const [,,pre='reg',nivel='alto',reg='1',cin='0']=process.argv;await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({headless:true,...navegador,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
try{const p=await b.newPage({viewport:{width:640,height:720}});p.on('pageerror',e=>console.log('ERRO',e.stack||String(e)));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))console.log('console',m.text().slice(0,600));});
await p.addInitScript(([n,r,c])=>{requestAnimationFrame=()=>0;localStorage.setItem('bsl_qualidade',JSON.stringify({nivel:n,escolhas:{leve:{},medio:{lucasRegata:!!+r},alto:{cinema:!!+c,lucasRegata:!!+r}}}));localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'porto',story:20,money:1234,tod:8,st:{intro:true}}));},[nivel,reg,cin]);
await p.goto('http://127.0.0.1:'+server.address().port+'/',{timeout:90000});await p.waitForFunction(()=>window.__game&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});await p.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});await p.locator('#btnCont').click();
if(+reg&&nivel!=='leve')await p.waitForFunction(()=>REGATA.pronto,null,{timeout:30000});
const r=await p.evaluate(async()=>{const out={fotos:{},info:{}},achar=()=>{let m=[0];for(let x=134;x<176;x+=.5){let c=0,ini=0;for(let z=60;z>-90;z-=.5){const y=groundY(x,z),livre=Math.abs(y-groundY(x,z-.5))<.02&&!colliders.some(b=>x>b.minX-2.2&&x<b.maxX+2.2&&z>b.minZ-1&&z<b.maxZ+1)&&!props.some(q=>Math.hypot(q.home.x-x,q.home.z-z)<2.2);if(livre){if(!c)ini=z;c+=.5;if(c>m[0])m=[c,x,ini,y];}else c=0;}}return m;},[LIVRE,X,Z0]=achar(),Z=Z0-1;out.info.pista=[LIVRE,X,Z0];__game.setWeather(0);
 const tick=n=>{for(let i=0;i<n;i++){lastMouse=1e9;__game.setTime(8.6);__game.tick(2);}};
 const volta=()=>{player.pos.set(X,groundY(X,Z),Z);player.vel.set(0,0,0);player.group.rotation.y=camYaw=0;};volta();tick(60);volta();
 const foto=(n,lado=[-3.1,1.35,-.2],alvo=[0,1.02,0],f=40)=>{const q=player.pos;peds.forEach(e=>{if(e.group)e.group.visible=false;});camera.fov=f;camera.position.set(q.x+lado[0],q.y+lado[1],q.z+lado[2]);camera.lookAt(q.x+alvo[0],q.y+alvo[1],q.z+alvo[2]);camera.updateProjectionMatrix();placeSky();const rc=atualizarCameraTraçada();for(let i=0;i<2;i++)renderizarMundo(rc);out.fotos[n]=renderer.domElement.toDataURL('image/jpeg',.9);};
 const canto=[-1.7,1.6,-2.9];
 volta();tick(12);foto('parado',canto);foto('parado_costas',[1.6,1.7,2.9]);foto('rosto',[-.62,1.8,-1.5],[0,1.68,0],36);
 const passeio=(nome,n,prep,cams=[[ 'l'],['c',canto]])=>{volta();prep();tick(24);for(let i=0;i<n;i++){tick(1);for(const [s,c] of cams)foto(nome+'_'+s+i,c);tick(1);}for(const k in keys)keys[k]=false;};
 passeio('w',5,()=>{keys.KeyW=true;});
 passeio('corre',5,()=>{keys.KeyW=keys.ShiftLeft=true;});
 // fugindo da polícia: o pique inclinado
 wanted=2;passeio('fuga',6,()=>{keys.KeyW=keys.ShiftLeft=true;tick(10);});out.info.fuga=REGATA.wFuga;wanted=0;heat=0;if(typeof clearPursuit==='function')clearPursuit();
 // andar devagar: o ritmo das cenas da história
 volta();{const agir=n=>{for(let i=0;i<n;i++){T+=.033;player.pos.z-=1.4*.033;player.group.rotation.y=0;animPerson(player,.033,{speed:1.4,pose:'none'});quadroDosEfeitos(camera);}};agir(30);for(let i=0;i<5;i++){agir(4);foto('anda_l'+i);foto('anda_c'+i,canto);}}
 const pist=WEAPONS.findIndex(w=>w.pose==='pistol');player.owned[pist]=true;player.clip[pist]=9;player.ammo[pist]=60;player.weapon=pist;
 volta();tick(20);foto('arma_solta',canto);
 passeio('mira',4,()=>{mouseR=true;camPitch=.12;keys.KeyW=true;});mouseR=true;volta();tick(20);foto('mira_parado',canto);foto('mira_parado_l');mouseR=false;
 const smg=WEAPONS.findIndex(w=>w.pose==='smg');player.owned[smg]=true;player.weapon=smg;mouseR=true;volta();tick(20);foto('smg',canto);mouseR=false;player.weapon=0;tick(12);
 volta();keys.Space=true;tick(9);keys.Space=false;foto('pulo',canto);tick(40);
 const pose=(n,o)=>{volta();for(let i=0;i<24;i++){T+=.033;animPerson(player,.033,Object.assign({speed:0,pose:'none'},o));quadroDosEfeitos(camera);}foto(n,canto);};
 pose('agachado',{crouch:1});pose('conversa',{pose:'talk'});pose('sentado',{pose:'sit'});pose('soco',{pose:'punch',act:.5});pose('maosalto',{pose:'handsup'});

 // o pé apoiado fica parado no chão? mede a ponta do pé mais baixa, quadro a quadro
 if(REGATA.pronto){const q=new THREE.Vector3(),mede=(nome,prep,passo,lim=.072)=>{volta();prep();for(let i=0;i<40;i++)passo();let soma=0,n=0,pior=0,min=9,ant=null,giros=REGATA.fase,ciclos=0;for(let i=0;i<60;i++){const f0=REGATA.fase;passo();ciclos+=(REGATA.fase-f0+1)%1;player.group.updateMatrixWorld(true);const P=['dedos_d','dedos_e'].map(b=>REGATA.ossos[REGATA.nome[b]].getWorldPosition(new THREE.Vector3()));
   const chao=player.pos.y;P.forEach(v=>min=Math.min(min,v.y-chao));if(ant)P.forEach((v,j)=>{if(v.y-chao<lim&&ant[j].y-chao<lim){const d=Math.hypot(v.x-ant[j].x,v.z-ant[j].z);soma+=d;n++;pior=Math.max(pior,d);}});ant=P;}
   for(const k in keys)keys[k]=false;out.info[nome]={cm_por_quadro:+(soma/Math.max(1,n)*100).toFixed(2),pior_cm:+(pior*100).toFixed(2),apoios:n,altura_min_cm:+(min*100).toFixed(1),ciclos_s:+(ciclos/(60/60)).toFixed(2),vel:+Math.hypot(player.vel.x,player.vel.z).toFixed(2)};};
  const joga=()=>__game.tick(1);mede('W',()=>{keys.KeyW=true;},joga);mede('Shift',()=>{keys.KeyW=keys.ShiftLeft=true;},joga);wanted=2;mede('fuga',()=>{keys.KeyW=keys.ShiftLeft=true;},joga,.085);wanted=0;
  let v=1.4;const agir=()=>{T+=1/60;player.pos.z-=v/60;player.group.rotation.y=0;animPerson(player,1/60,{speed:v,pose:'none'});quadroDosEfeitos(camera);};mede('andar1.4',()=>{},agir);v=.9;mede('andar0.9',()=>{},agir);
  const t0=performance.now();for(let i=0;i<2000;i++)posarRegata(player);out.info.ms_por_quadro=+((performance.now()-t0)/2000).toFixed(4);out.info.tri=REGATA.malha.geometry.index.count/3;}
 return out;});
for(const n in r.fotos)fs.writeFileSync(path.join(saida,`${pre}-${n}.jpg`),Buffer.from(r.fotos[n].split(',')[1],'base64'));console.log(pre,Object.keys(r.fotos).length,JSON.stringify(r.info));}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
