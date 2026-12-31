// Prévia para o Je jogar: monta dist/ e abre já com o Lucas novo e todas as armas. node scripts/previa.cjs
// Só mexe em dist/ (fora do git). O jogo de verdade não muda.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const raiz=path.resolve(__dirname,'..'),dist=path.join(raiz,'dist');execFileSync(process.execPath,[path.join(__dirname,'montar.cjs')],{stdio:'inherit'});
const antes=`'use strict';
// a prévia guarda tudo com nome próprio: o jogo salvo de verdade, no mesmo navegador, fica intocado
for(const m of ['getItem','setItem','removeItem']){const f=Storage.prototype[m];Storage.prototype[m]=function(k,...r){return f.call(this,'previa_'+k,...r);};}
// começo da prévia: só na primeira vez neste navegador
try{
  if(localStorage.getItem('bsl_previa')!=='gabriela'){
    localStorage.setItem('bsl_qualidade',JSON.stringify({nivel:'medio',escolhas:{leve:{},medio:{lucasRegata:true,gente:true},alto:{lucasRegata:true,gente:true}}}));
    localStorage.setItem('bsl_adm',JSON.stringify({ammo:true,nocops:true}));
    localStorage.setItem('santaesperanca_save_v1',JSON.stringify({map:'porto',story:20,money:5000,tod:9,st:{intro:true},
      owned:[true,true,true,true,true,true,true,true,true],ammo:[0,0,0,96,48,240,240,8,200],clip:[0,0,0,12,6,30,30,0,0],variant:[0,0,0,1,0,3,1,0,0]}));
    localStorage.setItem('bsl_previa','gabriela');
  }
}catch(e){}
`;
const depois=`'use strict';
// painel da prévia: ajuda curta e troca de modelo na tecla N
{
  const css=document.createElement('style');css.textContent='#btnDemo,#btnLab,#btnCityTraffic,#btnCitySimulator{display:none!important}#previa{position:fixed;left:8px;top:44px;z-index:59;max-width:270px;background:rgba(0,0,0,.6);color:#fff;border-radius:8px;padding:8px 12px;font:14px/1.5 Arial;pointer-events:none}#previa b{color:#ffd000}';document.head.append(css);
  document.getElementById('btnCont').textContent='▶ JOGAR A PRÉVIA';
  const nomes={3:['Pistola curta','Pistola prata','Pistola longa'],4:['12 serrada','12 de madeira','12 reforçada'],5:['Submetralhadora pequena 1','Submetralhadora pequena 2','Submetralhadora pequena 3','Submetralhadora 4','Submetralhadora 5','Submetralhadora 6'],6:['Fuzil 1','Fuzil 2','Fuzil 3','Fuzil 4','Fuzil 5','Fuzil 6','Sniper 1','Sniper 2','Sniper 3']};
  const d=document.createElement('div');d.id='previa';d.hidden=true;document.body.append(d);
  const linha=(b,t)=>{const p=document.createElement('div'),n=document.createElement('b');n.textContent=b+' ';p.append(n,t);return p;};
  const desenha=()=>{const i=player.weapon;d.replaceChildren(linha('4, 5, 6, 7','pistola, 12, submetralhadora, fuzil e sniper'),linha('Gabriela','anda na calçada da casa do Lucas; chegue perto que ela acena'),linha('N','troca o modelo'),linha('Botão direito','mira'),linha('Clique','atira'),linha('W, A, S, D','anda, com Shift corre'),linha('G','olha a hora'),linha('H','esconde esta ajuda'));if(nomes[i])d.prepend(linha('Na mão:',nomes[i][player.variant[i]]));};
  // se o navegador não prender o mouse, a câmera segue o ponteiro mesmo sem segurar o botão
  let solto=false;document.addEventListener('pointerlockerror',()=>{solto=true;});
  document.addEventListener('mousemove',e=>{if(solto&&!locked&&!dragging&&started&&!paused)look(e.movementX||0,e.movementY||0);});
  let visivel=true,ultima='';
  addEventListener('keydown',e=>{if(!started||paused||uiMode||e.repeat)return;
    if(e.code==='KeyN'){const i=player.weapon,l=nomes[i];if(l){setWeaponVariant(i,(player.variant[i]+1)%l.length);player.reload=0;}}
    if(e.code==='KeyH'&&!player.car)visivel=!visivel;});
  setInterval(()=>{d.hidden=!visivel||!started||paused||!!uiMode;const k=player.weapon+'_'+player.variant[player.weapon];if(k!==ultima){ultima=k;desenha();}},200);
}
`;
fs.writeFileSync(path.join(dist,'js/previa-antes.js'),antes);fs.writeFileSync(path.join(dist,'js/previa-depois.js'),depois);
const arq=path.join(dist,'index.html');let h=fs.readFileSync(arq,'utf8');const um=/<script src="assets\/vendor\/three-r128\.min\.js/;if(!um.test(h)||!/<title>[^<]*<\/title>/.test(h))throw Error('index.html mudou; ajuste a prévia');
h=h.replace(um,m=>'<script src="js/previa-antes.js"></script>\n'+m).replace(/<title>[^<]*<\/title>/,'<title>Brasil Sem Lei: prévia</title>\n<meta name="claude:search" content="Prévia jogável, para computador, de um jogo 3D de mundo aberto em blocos numa cidade brasileira fictícia. O jogador anda, corre, dirige e testa várias armas com teclado e mouse.">');
const fim=h.lastIndexOf('</body>');h=h.slice(0,fim)+'<script src="js/previa-depois.js"></script>\n'+h.slice(fim);fs.writeFileSync(arq,h);console.log('Prévia pronta em dist/index.html');
