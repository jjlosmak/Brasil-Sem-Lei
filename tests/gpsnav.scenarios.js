(() => {
 const results=[];function check(name,fn){try{const value=fn();if(value===false)throw Error('false');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:e.stack});}}
 const run=(n,fn)=>{for(let i=0;i<n;i++){T+=1/30;if(fn)fn();step(1/30);}};
 function setup(){paused=false;story=42;setWeather(0);Wc.rain=0;if(typeof bmClose==='function')bmClose();if(player.car)exitCar();mission=null;wanted=0;uiMode=null;indoor=null;setMap('porto');
   const v=spawnVehicle({x:-60,z:-85.5,heading:-Math.PI/2,mode:'parked',type:'sedan'});enterCar(v);gps.target=null;gps.path=[];
   setGps({name:'Hospital',x:SHOPS_AT.hospital.x,z:SHOPS_AT.hospital.z});run(2);return v;}
 const drive=(v,n,sp)=>run(n,()=>{v.speed=sp;v.heading=-Math.PI/2;});
 const fwdDot=()=>{const P=gps.path,f=player.car.pos;for(let i=1;i<P.length;i++){const dx=P[i].x-f.x,dz=P[i].z-f.z,l=Math.hypot(dx,dz);if(l>6)return dx/l;}return 1;};
 let v=setup();
 check('GPS: a rota nasce embaixo do carro e anda com ele (não fica para trás)',()=>{const a=gps.path[0];if(Math.hypot(a.x-v.pos.x,a.z-v.pos.z)>0.6)throw Error('início '+JSON.stringify(a));
   drive(v,15,22);const b=gps.path[0];if(Math.hypot(b.x-v.pos.x,b.z-v.pos.z)>0.6)throw Error('depois de andar '+JSON.stringify(b)+' carro '+v.pos.x.toFixed(1));return true;});
 check('GPS: em mão única, apontando para o leste, a rota segue para a frente em vez de voltar na contramão',()=>{const d=fwdDot();if(d<0.5)throw Error('direção inicial '+d.toFixed(2)+' '+JSON.stringify(gps.path.slice(0,3)));return true;});
 check('GPS: mostra a próxima manobra, a distância e o tempo',()=>{const t=$('gpsHud').innerText;if(!/Vire à (direita|esquerda) em \d+ m/.test(t))throw Error(t);if(!/min/.test(t))throw Error(t);return $('gpsHud').style.display==='block';});
 check('GPS: passou da curva, recalcula a rota em menos de 1 s',()=>{drive(v,40,22);/* passa do cruzamento de x=-28 */let ok=false;run(30,()=>{v.speed=22;v.heading=-Math.PI/2;if(fwdDot()>0.5&&gps.path.length>1)ok=true;});
   if(!ok)throw Error('rota ainda manda voltar: '+JSON.stringify(gps.path.slice(0,3))+' carro '+v.pos.x.toFixed(1));return true;});
 check('GPS: ao chegar no destino a rota some',()=>{v.pos.set(gps.target.x+2,v.pos.y,gps.target.z);v.speed=0;run(3);return !gps.target&&!gps.path.length;});
 v=setup();
 check('Mapa (M): clicar numa loja traça a rota e mostra o cartão; clicar no vazio põe bandeira; dá para limpar',()=>{bmOpen();if(!BM.open)throw Error('não abriu');
   const cv=BM.cv,r=cv.getBoundingClientRect(),click=(x,y)=>{const o={bubbles:true,clientX:r.left+x,clientY:r.top+y,button:0};cv.dispatchEvent(new MouseEvent('mousedown',o));cv.dispatchEvent(new MouseEvent('mouseup',o));};
   const p=BM.places.find(q=>q.name.startsWith('Hospital'));const s=bmToScreen(p.x,p.z);click(s.x,s.y-18);
   if(!gps.target||!gps.target.name.startsWith('Hospital'))throw Error('loja: '+JSON.stringify(gps.target));if(!BM2.card.classList.contains('on'))throw Error('sem cartão');if(BM.drag)throw Error('arrasto preso');
   const e=bmToScreen(30,-30);click(e.x,e.y);if(!gps.target||gps.target.name!=='Ponto no mapa'||!BM2.flag)throw Error('ponto livre: '+JSON.stringify(gps.target));if(gps.path.length<2)throw Error('sem rota');
   BM2.card.querySelector('[data-a=clear]').click();if(gps.target||gps.path.length)throw Error('não limpou');bmClose();return !BM.open;});
 check('Mapa (M): salvar o ponto do destino dá nome à rota',()=>{bmOpen();bmRoute({name:'Ponto no mapa',x:30,z:-30});BM2.card.querySelector('[data-a=save]').click();
   const box=document.querySelector('#bigmap .pin');if(!box.classList.contains('on'))throw Error('sem caixa de nome');box.querySelector('input').value='Casa teste';box.querySelector('[data-a=save]').click();
   const ok=bmPins().some(q=>q.name==='Casa teste')&&gps.target&&gps.target.name==='Casa teste';bmPins().splice(bmPins().findIndex(q=>q.name==='Casa teste'),1);gps.target=null;gps.path=[];bmClose();return ok;});
 if(player.car)exitCar();player.pos.set(0,0.15,-140);
 return results;
})()
