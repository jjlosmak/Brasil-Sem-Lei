// fotos do Lucas no jogo. node arte/fotos/lucas.cjs prefixo nivel cinema
const navegador=process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'msedge'};
const saida=require('path').join(__dirname,'saida');require('fs').mkdirSync(saida,{recursive:true});
const fs=require('fs'),path=require('path'),http=require('http');const {chromium}=require('playwright');const root=path.resolve(__dirname,'../..');
const server=http.createServer((q,r)=>{try{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);r.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript'}[path.extname(p)]||'text/html');r.end(fs.readFileSync(path.resolve(root,'.'+(p==='/'?'/index.html':p))));}catch{r.writeHead(404).end();}});
(async()=>{const [,,pre,nivel,cin]=process.argv;await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({headless:true,...navegador,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
try{const p=await b.newPage({viewport:{width:1000,height:1000}});p.on('pageerror',e=>console.log('ERRO',e.stack||String(e)));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))console.log('console',m.text().slice(0,400));});
await p.addInitScript(([n,c])=>{requestAnimationFrame=()=>0;localStorage.setItem('bsl_qualidade',JSON.stringify({nivel:n,escolhas:{leve:{},medio:{},alto:{cinema:!!+c}}}));localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'porto',story:20,money:1234,tod:8,st:{intro:true}}));},[nivel,cin]);
await p.goto('http://127.0.0.1:'+server.address().port+'/',{timeout:90000});await p.waitForFunction(()=>window.__game&&BONECO.pronto&&document.querySelector('#btnCont')?.onclick,null,{timeout:90000});await p.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.resolve();});await p.locator('#btnCont').click();
const r=await p.evaluate(async()=>{const out={fotos:{},info:{}},X=130.4,Z=-16;
 const base=Object.assign({},LOOK_DEFAULT);__game.setWeather(0);
 for(let i=0;i<120;i++){player.pos.set(X,.15,Z);lastMouse=1e9;__game.setTime(8.6);__game.tick(33);}
 peds.forEach(q=>{if(q.group)q.group.visible=false;});
 const foto=(n,c,l,f)=>{player.group.rotation.y=0;player.group.updateMatrixWorld(true);camera.fov=f;camera.position.set(X+c[0],.15+c[1],Z+c[2]);camera.lookAt(X+l[0],.15+l[1],Z+l[2]);camera.updateProjectionMatrix();placeSky();const rc=atualizarCameraTraçada();for(let i=0;i<3;i++)renderizarMundo(rc);out.fotos[n]=renderer.domElement.toDataURL('image/jpeg',.92);};
 const agir=(o,n=30)=>{player.group.visible=true;player.group.position.set(X,.15,Z);player.group.rotation.y=player.prevYaw=0;for(let i=0;i<n;i++){T+=.033;animPerson(player,.033,Object.assign({speed:0,pose:'none'},o));}};
 const corpo=n=>foto(n,[-1.35,1.55,-2.9],[0,1.0,0],42),costas=n=>foto(n,[1.35,1.7,2.9],[0,1.0,0],42),rosto=n=>foto(n,[-.62,1.8,-1.5],[0,1.72,0],36);
 agir({});corpo('corpo');costas('costas');rosto('rosto');
 for(const [n,e,t] of [['feliz','joy',true],['bravo','furious',true],['triste','cry',false],['medo','panic',false],['ironico','smug',false],['riso','laugh',false]]){player.emo=e;player.talking=t;agir({pose:emoPose(e,t)},24);rosto(n);}player.emo=null;player.talking=false;
 player.phase=0;agir({speed:2.2},11);corpo('andar');player.phase=0;agir({speed:6,run:true},13);corpo('correr');agir({pose:'punch',act:.5},8);corpo('soco');
 const L=ch=>{applyLook(player,Object.assign({},base,ch));agir({},4);};
 let i=0;for(const ch of [{hairStyle:'moicano',shirtPat:'raio',shirt:0xc0392b},{hairStyle:'afro',skin:0x5e3b26,hair:0x111111,shirtPat:'listras',shirt:0xecf0f1},{hairStyle:'longo',beard:'cheia',shirtPat:'xadrez',shirt:0x27ae60},{hairStyle:'rabo',beard:'cav',shirtPat:'flores',shirt:0x2980b9,hair:0xc9a35b},{hat:'bone',shirtPat:'moletom',shirt:0x8e44ad,shoes:0xf0f0f0},{hat:'chapeu',hatColor:0xc8a060,shirtPat:'dez',shirt:0xf1c40f,beard:'cheia'},{hat:'gorro',hatColor:0x16a085,skin:0xf1c9a5,hairStyle:'longo'},{hairStyle:'careca',shirtPat:'camuflado',shirt:0x556b2f}]){L(ch);if(i===3||i===2)foto('look'+i,[-1.6,1.9,2.2],[0,1.25,0],40);else foto('look'+i,[-1.1,1.75,-2.2],[0,1.25,0],40);i++;}
 L({hairStyle:'afro'});applyGear(player,{vest:true,helmet:true,boots:true});agir({},4);corpo('equipado');applyGear(player,{});L({});
 if(player.vestido)out.info.tri=player.vestido.novas.reduce((s,g)=>{g.traverse(m=>{if(m.geometry)s+=m.geometry.index.count/3;});return s;},0);
 return out;});
for(const n in r.fotos)fs.writeFileSync(path.join(saida,`${pre}-${n}.jpg`),Buffer.from(r.fotos[n].split(',')[1],'base64'));console.log(pre,JSON.stringify(r.info));}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
