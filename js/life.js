'use strict';
// =====================================================================================
//  MUNDO VIVO (primeira etapa, Vila Aurora) — calendário, moradores persistentes com
//  rotina, memória (curto/longo prazo), reconhecimento do Lucas, conversa livre,
//  propagação de informação entre moradores e histórias secundárias sem recompensa.
// =====================================================================================
const DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
let LIFE={day:1,mem:{},lucia:{s:0,ignored:0,promise:null,next:0},mateus:{s:0,hiredDay:0,moto:false},log:[]};
const LIFE0=JSON.parse(JSON.stringify(LIFE));
function dayName(){return DIAS[LIFE.day%7];}
// ---------- memória ----------
function memOf(id){return LIFE.mem[id]||(LIFE.mem[id]={met:0,lastDay:0,rel:0,emo:null,emoUntil:0,ev:[],knows:{}});}
// imp: 1 = curto prazo (some em poucos dias), 3 = importante, 5 = marcante (dura a campanha)
function remember(id,k,imp,src){const m=memOf(id);m.ev.push({k,day:LIFE.day,imp,src:src||'viu'});if(m.ev.length>30)m.ev.shift();}
function recalls(id,k){const m=memOf(id);return m.ev.some(e=>e.k===k&&(LIFE.day-e.day)<e.imp*e.imp*4);}
function forget(){for(const id in LIFE.mem){const m=LIFE.mem[id];m.ev=m.ev.filter(e=>e.imp>=4||(LIFE.day-e.day)<e.imp*e.imp*4);}}
function moodSet(id,emo,hours){const m=memOf(id);m.emo=emo;m.emoUntil=LIFE.day*24+tod+hours;}
function mood(id){const m=memOf(id);return m.emo&&LIFE.day*24+tod<m.emoUntil?m.emo:null;}
// ---------- moradores ----------
const O_V=VZ;
const RES={
  lucia:{name:'Dona Lúcia',col:'#c2185b',friends:['zeca'],look:{skin:0xe0b090,shirt:0x6a8caf,pants:0x5a4a6a,shoes:0x2a2a2a,hair:0xd8d8d8,hairStyle:'rabo',hat:null,beard:null,shirtPat:'flores'},
    home:{x:-92,z:O_V+26.4},spots:{casa:{x:-92,z:O_V+26.4,face:Math.PI},feira:{x:-57,z:O_V+31.4,face:0},praca:{x:-8,z:O_V+21.6,face:Math.PI/2}},
    sched:d=>{const r=Wc.rain>0.3;if(tod<7.5||tod>=18.5)return'casa';if(tod<11.5)return r?'casa':'feira';if(tod<15)return'casa';return r?'casa':'praca';}},
  mateus:{name:'Mateus',col:'#00897b',friends:['zeca'],look:{skin:0x8d5a3b,shirt:0xf1f1f1,pants:0x34558a,shoes:0x111111,hair:0x111111,hairStyle:'curto',hat:'bone',hatColor:0x111111,beard:null,shirtPat:'liso'},
    spots:{mototaxi:{x:41,z:O_V+15.2,face:Math.PI},oficina:{x:21,z:O_V+9,face:Math.PI/2},moto:{x:26.5,z:O_V+13.8,face:Math.PI},boteco:{x:-26,z:O_V+15,face:Math.PI}},
    sched:d=>{const M=LIFE.mateus;if(M.s>=1&&LIFE.day>M.hiredDay){if(tod>=8&&tod<17)return tod>=12&&tod<13?'boteco':'oficina';return M.moto&&tod<20?'moto':'mototaxi';}return tod>=7&&tod<20?'mototaxi':'boteco';}},
  zeca:{name:'Zeca do Bar',col:'#6d4c41',friends:['lucia','mateus'],look:{skin:0xb98058,shirt:0xd62828,pants:0x2c3e50,shoes:0x262626,hair:0x333333,hairStyle:'careca',hat:null,beard:'cheia',shirtPat:'listras'},
    spots:{bar:{x:-28,z:O_V+12.2,face:0}},sched:()=> 'bar'},
};
const resEnt={};
function spawnResidents(){for(const id in RES){const r=RES[id],sp=r.spots[r.sched()]||Object.values(r.spots)[0];
  const p=spawnPed(sp.x,sp.z,{look:r.look,role:'npc',home:{x:sp.x,z:sp.z,face:sp.face}});p.npcId=id;p.name=r.name;p.resident=id;p.wp=[];p.spot=r.sched();resEnt[id]=p;}
  // porta e plaquinha da casa da Dona Lúcia + motinho do Mateus (aparece quando ele compra)
  const g=mapGroups.vila;plane(g,1.3,2.3,M(0x2e5c8a,'trunk'),-92,1.15,O_V+27.97,Math.PI);signPlane(g,'CASA 7',1.6,0.38,-92,2.6,O_V+27.95,Math.PI,'#c2185b');
  LIFE_MOTO=new THREE.Group();{const A=(w,h,d,c,x,y,z)=>addMesh(G(w,h,d),M(c),x,y,z,true,false,LIFE_MOTO);A(0.35,0.4,1.3,0xd62828,0,0.62,0);A(0.3,0.12,0.6,0x111111,0,0.9,0.2);A(0.12,0.62,0.62,0x111111,0,0.32,0.68);A(0.12,0.62,0.62,0x111111,0,0.32,-0.68);A(0.7,0.05,0.05,0x999999,0,1.1,-0.55);A(0.18,0.14,0.08,0xffffcc,0,0.95,-0.7);}LIFE_MOTO.position.set(27.6,0,O_V+12.6);LIFE_MOTO.visible=false;g.add(LIFE_MOTO);
  // queda das frutas (evento da feira)
  FRUITS=new THREE.Group();for(let i=0;i<6;i++){const f=new THREE.Mesh(G(0.18,0.18,0.18),M(pick([0xff7a1a,0xe0222a,0x7cc23a,0xffd21a])));f.position.set(-56+Math.random()*2.4,0.1,O_V+30.6+Math.random()*1.4);FRUITS.add(f);}
  FRUITS.visible=false;g.add(FRUITS);
  buildLuciaHouse();}
let LIFE_MOTO=null,FRUITS=null;
function buildLuciaHouse(){const R=makeRoom('lucia_house','CASA DA DONA LÚCIA',680,11,9,3.4,'f_tiles','w_paper');
  R.box(1.6,0.08,1,M(0x8a5a32,'trunk'),0,0.85,-1.6,true);R.box(0.45,0.25,0.45,M(0xf4e2c4),0,1.02,-1.6);R.box(0.47,0.06,0.47,M(0x6b3a1a),0,1.17,-1.6);
  for(const x of[-1,1])R.box(0.45,0.5,0.45,M(0x6b4423,'trunk'),x,0.3,-1.6,true);R.box(0.12,0.1,0.12,M(0xffffff),-0.3,0.95,-1.5);R.box(0.12,0.1,0.12,M(0xffffff),0.3,0.95,-1.5);
  sofa(R,-3.5,1.4,Math.PI,0x8a6a4a);R.plane(0.6,0.8,new THREE.MeshLambertMaterial({map:ART[2]}),-5.29,1.7,-1,Math.PI/2);plant(R,4.4,-3.4);
  R.box(2,1,0.6,M(0xf4f4f4,'w_kitchen'),3.5,0.55,-3.9,true);
  DOORS.push({id:'lucia_house',x:-92,z:O_V+26.6,face:0,label:'Casa da Dona Lúcia',map:'vila',locked:()=>LIFE.lucia.s<1||!(LIFE.lucia.s>=1&&tod>=13&&tod<20)});}
// rotina: troca de lugar caminhando pela rua (evita atravessar casas)
function routeTo(p,t){const sz=O_V+20;p.wp=[{x:p.pos.x,z:sz},{x:t.x,z:sz},{x:t.x,z:t.z,face:t.face}];p.home={x:p.wp[0].x,z:p.wp[0].z,face:t.face};p.wp.shift();}
let lastTodL=17,lifeT=0;
function updateLife(dt){if(!started)return;
  if(tod<lastTodL-12){LIFE.day++;forget();propagate();}lastTodL=tod;
  lifeT+=dt;
  for(const id in resEnt){const p=resEnt[id],r=RES[id];if(!peds.includes(p))continue;
    if(p.wp.length&&Math.hypot(p.home.x-p.pos.x,p.home.z-p.pos.z)<0.5){const n=p.wp.shift();p.home={x:n.x,z:n.z,face:n.face||0};}
    if(lifeT>1){const s=escort&&id==='lucia'?null:r.sched();if(s&&s!==p.spot){p.spot=s;const t=r.spots[s];
        if(curMap!=='vila'||focusDist(p.pos.x,p.pos.z)>60){p.pos.set(t.x,0,t.z);p.home={x:t.x,z:t.z,face:t.face};p.wp=[];}else routeTo(p,t);}}
    p.emo=dlg&&p.faceOverride!=null?p.emo:(mood(id)||null);}
  if(lifeT>1)lifeT=0;
  if(LIFE_MOTO)LIFE_MOTO.visible=LIFE.mateus.moto;
  updateLucia(dt);}
// informação se espalha entre amigos (não é onisciente: só quem ouviu sabe)
function propagate(){for(const id in RES){const m=memOf(id);for(const e of m.ev){if(e.imp<3||e.src!=='viu')continue;for(const f of RES[id].friends){const mf=memOf(f);
  if(!mf.knows[id+':'+e.k]&&Math.random()<0.7){mf.knows[id+':'+e.k]=LIFE.day;}}}}}
// ---------- reconhecimento ----------
function greeting(id){const m=memOf(id),gap=LIFE.day-m.lastDay,md=mood(id);
  if(md==='angry')return'Olha, hoje eu não estou muito a fim de conversa.';
  if(m.met===0)return mpick(['Boa tarde. Precisa de alguma coisa?','Pois não? Posso ajudar?','Oi. Você não é daqui, é?']);
  if(id==='lucia'&&recalls(id,'ajudou')&&m.met<4)return'Lucas! Eu ainda não esqueci o que você fez por mim aquele dia.';
  if(m.met>2&&gap>=6)return'Rapaz, por onde você andava? Faz tempo que não aparece.';
  if(m.rel>=3)return mpick(['Lucas! Estava justamente pensando em você.','Ô Lucas! Que bom te ver.']);
  if(m.met>=1&&gap<=1)return mpick(['Opa, rapaz! Você passou aqui ontem, não foi?','De novo por aqui? Gostou da Vila, hein.']);
  return mpick(['E aí, Lucas. Tudo certo?','Fala, Lucas.']);}
function met(id){const m=memOf(id);m.met++;m.lastDay=LIFE.day;}
// falas por personalidade/assunto
const TALK={
  lucia:{como:()=>LIFE.lucia.s>=3&&LIFE.lucia.paid?'Melhor agora, graças a Deus. Paguei o aluguel em dia.':LIFE.lucia.s===2?'Ah, levando... as contas é que não deixam a gente dormir direito.':'Vou bem, meu filho. A coluna é que reclama.',
    bairro:()=>'A Vila já foi mais calma. Mas a feira de sábado continua a mesma coisa boa.',
    clima:()=>Wc.rain>0.3?'Com essa chuva eu nem saio pra praça hoje.':tod>18?'Já está escurecendo. Daqui a pouco eu me recolho.':'Dia bonito pra estender roupa.',
    familia:()=>'Meus filhos moram em São Paulo. Ligam no domingo... quando lembram.',
    provocar:()=>'Que modos são esses, rapaz? Sua mãe não te deu educação?'},
  mateus:{como:()=>LIFE.mateus.moto?'Agora que tenho a moto, chego no horário todo dia!':LIFE.mateus.s>=1?'Cansado, mas feliz. Trabalho de verdade, sabe?':'Tô mandando currículo pra todo canto. Ninguém chama.',
    bairro:()=>'Aqui todo mundo se conhece. Isso é bom e ruim ao mesmo tempo.',clima:()=>Wc.rain>0.3?'Chuva assim alaga a rua de baixo toda vez.':'Calor da peste, hein.',
    familia:()=>'Moro com minha avó. Quero dar uma vida melhor pra ela.',provocar:()=>'Ih, qual foi? Tô na minha, irmão.'},
  zeca:{como:()=>'Aqui no bar tudo igual. O que muda é o assunto.',bairro:()=>{const k=memOf('zeca').knows;
      if(k['lucia:ajudou'])return'A Dona Lúcia me contou que você ajudou ela outro dia. Obrigado, viu? Ela é como uma mãe pra metade da Vila.';
      if(k['mateus:emprego'])return'O Mateus tá trabalhando na oficina! Disse que foi você que deu a dica. Bonito isso.';
      return ST.chapter>=3?'Andam falando de você por aí, Lucas. Nem tudo coisa boa.':'O povo só fala do campeonato e do preço do gás.';},
    clima:()=>Wc.rain>0.3?'Chuva é bom pro bar. Ninguém quer ir embora.':'Cerveja gelada nesse calor vende sozinha.',familia:()=>'Minha mulher que manda no bar. Eu só sirvo.',provocar:()=>'Quer arrumar confusão no meu bar? Aqui não.'},
};
function freeTalk(id){const p=resEnt[id],r=RES[id];if(!p)return;const md=mood(id),busy=id==='mateus'&&tod>=7.4&&tod<8&&LIFE.mateus.s>=1;
  if(busy){openDialog(p,[[id,'Desculpa, amigo. Estou atrasado. A gente conversa depois.','tired']],null,{[id]:p});met(id);return;}
  const g=greeting(id);met(id);const pages=[[id,g,md==='angry'?'cross':memOf(id).rel>=3?'happy':'calm']];
  if(md==='angry'){openDialog(p,pages,null,{[id]:p});return;}
  const T_=TALK[id],ask=(k,e)=>()=>{openDialog(p,[[id,T_[k](),e||'calm']],null,{[id]:p});};
  const ch=[{label:'Perguntar como está',fn:ask('como')},{label:'Conversar sobre o bairro',fn:ask('bairro')},{label:'Comentar o tempo',fn:ask('clima')},
    {label:'Perguntar da família',fn:()=>{memOf(id).rel+=0.3;ask('familia')();}},
    {label:'Provocar',fn:()=>{const m=memOf(id);m.rel-=1;remember(id,'provocou',2);moodSet(id,'angry',6);applyFx({agr:2});openDialog(p,[[id,T_.provocar(),'angry']],null,{[id]:p});}}];
  const special=storyOption(id);if(special){ch.splice(3,1);ch.unshift(special);}
  openDialog(p,pages,ch,{[id]:p});}
// ---------- história: O peso das sacolas (Dona Lúcia) ----------
let escort=false,escortT=0,escortLine=0,luciaSeen=0;
function luciaEventOn(){const L=LIFE.lucia;return L.s===0&&curMap==='vila'&&!mission&&tod>=8&&tod<11.5&&Wc.rain<0.3&&resEnt.lucia&&resEnt.lucia.spot==='feira'&&LIFE.day>=L.next;}
function updateLucia(dt){const L=LIFE.lucia,p=resEnt.lucia;if(!p)return;
  const ev=luciaEventOn();FRUITS.visible=ev;if(ev){p.emo='shame';const d=focusDist(p.pos.x,p.pos.z);if(d<15)luciaSeen=1;
    if(luciaSeen&&d>45){luciaSeen=0;L.next=LIFE.day+3;L.ignored++;FRUITS.visible=false;}}  // outra pessoa ajudou; o evento volta outro dia
  if(escort){escortT+=dt;const f=focusPos(),dx=f.x-p.pos.x,dz=f.z-p.pos.z,d=Math.hypot(dx,dz);if(d>1.8)p.home={x:f.x-dx/d*1.4,z:f.z-dz/d*1.4,face:0};p.wp=[];
    const lines=[['Antigamente meu marido vinha comigo. Depois que ele se foi, tive que aprender a fazer tudo sozinha.','lucia'],['Minha mãe também é assim. Não gosta de pedir ajuda.','lucas'],
      ['Às vezes a gente não quer incomodar ninguém.','lucia'],['Pois é. Mas não está incomodando, não.','lucas']];
    if(escortLine<lines.length&&escortT>4+escortLine*5.5){const [t,w]=lines[escortLine++];sayLine(w==='lucas'?'Lucas':'Dona Lúcia','',t,w==='lucas'?'#3a7bd5':'#c2185b');}
    if(Math.hypot(-92-f.x,O_V+26.4-f.z)<3.2&&d<4&&!uiMode){escort=false;
      openDialog(p,[['lucia','Toma aqui, meu filho. Pelo trabalho.','happy']],[
        {label:'"Guarde isso, dona. Compre alguma coisa pra senhora."',fn:()=>{applyFx({emp:6});openDialog(p,[['lucia','Mas eu não posso deixar você ir sem nada.','sad'],['lucas','Pode sim. A senhora já me agradeceu.','happy'],['lucia','Deus te abençoe, Lucas. Volte quando quiser.','happy']],null,{lucia:p});}},
        {label:'Aceitar o dinheiro',fn:()=>{money+=20;applyFx({amb:2});memOf('lucia').rel-=0.5;openDialog(p,[['lucia','Pouquinho, mas é de coração.','calm']],null,{lucia:p});}}],{lucia:p});
      L.s=1;L.next=LIFE.day+2;remember('lucia','ajudou',5);memOf('lucia').rel+=2;}
    if(curMap!=='vila'){escort=false;}}}
function storyOption(id){const L=LIFE.lucia,p=resEnt[id];
  if(id==='lucia'){
    if(luciaEventOn())return null;
    if(L.s===1&&LIFE.day>=L.next&&!L.promise)return{label:'(Ela parece animada em te ver)',fn:()=>{openDialog(p,[['lucia','Lucas! Ainda bem que encontrei você. Fiz um bolo ontem. Passe lá em casa quando puder.','happy']],
      [{label:'"Amanhã à tarde eu passo lá."',fn:()=>{L.promise=LIFE.day+1;remember('lucia','prometeu_visita',3);}},{label:'"Vou ver se consigo, dona."',fn:()=>{L.promise=LIFE.day+3;}}],{lucia:p});}};
    if(L.s===1&&L.promise&&LIFE.day>L.promise+1&&!recalls('lucia','bronca'))return{label:'(Ela lembra da visita que você não fez)',fn:()=>{remember('lucia','bronca',2);memOf('lucia').rel-=0.5;L.promise=LIFE.day+1;
      openDialog(p,[['lucia','Fiquei esperando aquele dia, viu? O bolo até murchou.','sad'],['lucas','Desculpa, dona. A vida tá corrida.','shame'],['lucia','Tudo bem, meu filho. A porta continua aberta. À tarde, tá?','calm']],null,{lucia:p});}};
    if(L.s===2&&LIFE.day>=L.next)return{label:'Perguntar o que está acontecendo',fn:()=>{const can=money>=300;
      openDialog(p,[['lucia','Ai, Lucas... o aluguel venceu e a aposentadoria só cai semana que vem.','sad'],['lucas','Quanto está faltando?','calm'],['lucia','Não, meu filho. Você já fez demais por mim.','shame'],['lucas','Minha mãe já precisou de ajuda também. Eu sei como é.','sad']],
        [can?{label:'Deixar R$ 300 discretamente',fn:()=>{money-=300;L.paid=1;L.s=3;remember('lucia','pagou_aluguel',5);memOf('lucia').rel+=3;applyFx({emp:8});openDialog(p,[['lucia','...Eu nem sei o que dizer.','cry'],['lucas','Não precisa dizer nada.','calm']],null,{lucia:p});}}:{label:'(Você não tem R$ 300)',fn:()=>{L.s=3;openDialog(p,[['lucas','Queria poder ajudar mais, dona.','shame'],['lucia','Só de perguntar já ajudou.','calm']],null,{lucia:p});}},
         {label:'"Se precisar de alguma coisa, me chama."',fn:()=>{L.s=3;memOf('lucia').rel+=0.5;}}],{lucia:p});}};
    if(L.s>=3&&ST.chapter>=6&&!recalls('lucia','preocupada'))return{label:'(Ela parece preocupada)',fn:()=>{remember('lucia','preocupada',4);
      openDialog(p,[['lucia','Lucas, ouvi seu nome no rádio. Não acreditei numa palavra. Mas toma cuidado, meu filho.','scared'],['lucia','E manda um abraço pra sua mãe. Ela deve estar aflita.','sad']],null,{lucia:p});}};}
  if(id==='mateus'){const M=LIFE.mateus;
    if(M.s===0)return{label:'"Tá procurando trabalho?"',fn:()=>{const antonio=story<17;openDialog(p,[['mateus','Tô sim. Entendo de motor, desmonto moto desde moleque. Mas sem experiência ninguém chama.','sad']],
      [{label:antonio?'"Fala com o Seu Antônio da oficina. Diz que fui eu que mandei."':'"Vai na oficina da Vila. Precisam de gente."',fn:()=>{M.s=1;M.hiredDay=LIFE.day;remember('mateus','emprego',4);memOf('mateus').rel+=2;applyFx({emp:4});
        openDialog(p,[['mateus','Sério? Valeu, Lucas! Vou lá agora mesmo!','happy']],null,{mateus:p});}},{label:'"Boa sorte aí."',fn:null}],{mateus:p});}};
    if(M.s===1&&!M.moto&&LIFE.day>=M.hiredDay+4)return{label:'(Ele tem uma novidade)',fn:()=>{M.moto=true;M.s=2;remember('mateus','moto',3);
      openDialog(p,[['mateus','Lucas! Olha só o que eu consegui comprar. Primeiro salário, mais uns bicos.','happy'],['lucas','Rapaz, agora ninguém te segura.','amused'],['mateus','Se não fosse aquela conversa, eu ainda estava mandando currículo pra todo canto.','happy'],['lucas','Foi você que trabalhou. Não fui eu.','calm']],null,{mateus:p});}};}
  return null;}
function lifeInteraction(){if(player.car||curMap!=='vila'||indoor)return null;const f=focusPos();
  const p=resEnt.lucia;if(p&&luciaEventOn()&&Math.hypot(p.pos.x-f.x,p.pos.z-f.z)<3)return{label:'E — Ajudar a senhora com as frutas',fn:startLuciaHelp};
  for(const id in resEnt){const q=resEnt[id];if(Math.hypot(q.pos.x-f.x,q.pos.z-f.z)<2.4)return{label:'E — Conversar com '+RES[id].name,fn:()=>freeTalk(id)};}return null;}
function startLuciaHelp(){const p=resEnt.lucia;met('lucia');FRUITS.visible=false;
  openDialog(p,[['lucia','Desculpa, meu filho. A idade vai chegando e a gente vai ficando desse jeito.','shame'],['lucas','A senhora mora longe daqui?','calm'],['lucia','Duas ruas depois da praça. Eu sempre venho sozinha, mas hoje exagerei.','tired']],
    [{label:'"Me dá essas outras aí. Eu levo para a senhora."',fn:()=>{escort=true;escortT=0;escortLine=0;p.spot='escolta';showMsg('Acompanhe a Dona Lúcia até a casa dela');}},
     {label:'"Desculpa, dona, tô com pressa."',fn:()=>{LIFE.lucia.next=LIFE.day+3;remember('lucia','pressa',1);}}],{lucia:p});}
// visita: entrar na casa dela à tarde
function onLuciaVisit(){const L=LIFE.lucia;if(L.s!==1)return;const R=INTERIORS.lucia_house;const p=spawnPed(R.ox+0.9,R.oz-1.6,{look:RES.lucia.look,role:'npc',home:{x:R.ox+0.9,z:R.oz-1.6,face:-Math.PI/2}});p.npcId='lucia';
  setTimeout(()=>{openDialog(p,[['lucia','Entra, entra! Senta aí que o café tá passando.','happy'],['lucia','Esse aqui era o lugar do meu Joaquim. Quarenta e um anos casados.','sad'],['lucia','Ele consertava rádio. A Vila inteira vinha aqui.','calm'],
    ['lucas','Meu pai também gostava de consertar as coisas.','sad'],['lucia','Então você sabe. A casa fica quieta demais depois.','sad'],['lucia','Come mais um pedaço. Leva um pra sua mãe.','happy']],null,{lucia:p});
    L.s=2;L.promise=null;L.next=LIFE.day+5;remember('lucia','visitou',4);memOf('lucia').rel+=2;applyFx({emp:4});setTimeout(()=>removePed(p),60000);},900);}
function installLife(){spawnResidents();const _oe=onEnterInterior;onEnterInterior=function(id){_oe(id);if(id==='lucia_house')onLuciaVisit();};}
