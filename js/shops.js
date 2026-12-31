'use strict';
// ===================== LOJAS (com pré-visualização), CASA, CACHORRO-QUENTE, SALVAR =====================
let menu=null,myCar=null,myCarSpec=null;
const HAIR_NAMES={curto:'Curto',careca:'Careca',moicano:'Moicano',afro:'Black power',longo:'Longo',rabo:'Rabo de cavalo'};
const GREET={clothes:['Bem-vindo à Bloco Wear!','Temos novidades!'],barber:['Senta aí, vamos dar um trato!','Corte novo, vida nova!'],guns:['Olha só quem chegou...','Tudo legalizado, juro.'],
  mechanic:['Bora deixar esse carro um foguete?','Coloca ali no elevador!'],market:['Boa noite! Vai levar o quê?','Promoção de Bloco Cola hoje!']};
const GEAR={vest:{name:'🦺 Colete tático',desc:'absorve 85% do dano; placas com durabilidade dobrada',price:1500},helmet:{name:'⛑ Capacete balístico',desc:'-15% de dano',price:800},boots:{name:'🥾 Bota tática',desc:'corre 12% mais rápido',price:600}};
function mprice(p){return Math.round(p*(campaignProgress()>=3?0.8:1));}
function pay(n){if(money<n){showMsg('Dinheiro insuficiente!');beep(150,0.2,'sawtooth',0.08);return false;}money-=n;beep(880,0.06,'square',0.08);setTimeout(()=>beep(1320,0.06,'square',0.06),60);return true;}
function setLook(ch){applyLook(player,Object.assign({},player.look,ch));}
function setGear(ch){applyGear(player,Object.assign({},player.gear,ch));}
// ---------- pré-visualização: guarda o estado ao abrir e desfaz o que não foi comprado ----------
function capture(){const v=player.car;return{look:Object.assign({},player.look),skin:player.skin.slice(),variant:player.variant.slice(),weapon:player.weapon,gear:Object.assign({},player.gear),
  car:v?{color:v.color,livery:v.livery||null,neon:v.up.neon,spoiler:v.up.spoiler}:null};}
function revertPreview(){if(!menu)return;const s=menu.snap;
  if(JSON.stringify(player.look)!==JSON.stringify(s.look))applyLook(player,s.look);
  s.skin.forEach((si,i)=>{if(player.skin[i]!==si){player.skin[i]=si;if(player.wModels[i])applySkin(player.wModels[i],si);}});
  s.variant.forEach((variant,i)=>setWeaponVariant(i,variant));
  player.weapon=s.weapon;if(JSON.stringify(player.gear)!==JSON.stringify(s.gear))applyGear(player,s.gear);
  const v=player.car;if(v&&s.car){if(v.color!==s.car.color||(v.livery||null)!==s.car.livery)paintCar(v,s.car.color,s.car.livery);if(v.up.neon!==s.car.neon||v.up.spoiler!==s.car.spoiler){v.up.neon=s.car.neon;v.up.spoiler=s.car.spoiler;applyUpgrades(v);}}
  menu.sel=-1;}
function commitSnap(){menu.snap=capture();menu.sel=-1;}
// item: {label, price|null, tag, swatch, preview()  (mostra), onBuy() (efeito extra ao comprar), buy() (ação direta sem prévia), disabled}
const SL=()=>menu?menu.snap.look:player.look;
function colorItem(name,c,key,price){const on=SL()[key]===c;return{label:name,swatch:c,price:on?null:price,tag:on?'USANDO':null,preview:()=>setLook({[key]:c})};}
function upItem(name,lvl,max,prices,fn){return{label:name+'  '+'▮'.repeat(lvl)+'▯'.repeat(max-lvl),price:lvl<max?mprice(prices[lvl]):null,tag:lvl>=max?'MÁX':null,buy:()=>{if(lvl<max&&pay(mprice(prices[lvl]))){fn();finishUp(player.car);}}};}
function finishUp(v){applyUpgrades(v);v.owned=true;myCar=v;myCarSpec={type:v.type,color:v.color,livery:v.livery||null,up:Object.assign({},v.up)};showMsg('🔧 Feito! Este agora é o SEU carro (salvo na casa).');
  for(let i=0;i<6;i++)setTimeout(()=>{if(v.pos)sparks(v.pos.x+(Math.random()-0.5)*2,0.8,v.pos.z+(Math.random()-0.5)*3,5);},i*120);}
const NEON_COLS=[0x00e5ff,0xff2bd6,0x39ff14,0xffe600,0xff3030,0x8a5cff];
const noCar=()=>[{label:'Traga um carro até a oficina',disabled:true}];
function arsenalItem(i,variant,name){
  const w=WEAPONS[i],owned=player.owned[i];
  const selected=menu.snap.weapon===i&&(variant==null||menu.snap.variant[i]===variant);
  return {
    label:w.icon+' '+w.name+(name?' · '+name:'')+'  (tecla '+(i+1)+')',
    price:owned?null:w.price,
    tag:owned?(selected?'NA MÃO':'EQUIPAR'):null,
    preview:()=>{player.weapon=i;if(variant!=null)setWeaponVariant(i,variant);},
    onBuy:()=>{giveWeapon(i,w.pickupAmmo||0);showMsg(w.icon+' '+w.name+' comprada!');}
  };
}
const SHOP_DEFS={
  clothes:{title:'👕 Bloco Wear',tabs:[
    {name:'Camisas',items:()=>SHIRTS.map(c=>colorItem('Camisa',c,'shirt',60))},
    {name:'Estampas',items:()=>Object.keys(PATTERNS).map(p=>{const on=(SL().shirtPat||'liso')===p;return{label:'Estampa: '+PATTERNS[p],price:on?null:120,tag:on?'USANDO':null,preview:()=>setLook({shirtPat:p})};})},
    {name:'Calças',items:()=>PANTS.map(c=>colorItem('Calça',c,'pants',50))},
    {name:'Tênis',items:()=>SHOE_COLS.map(c=>colorItem('Tênis',c,'shoes',40))},
    {name:'Chapéus',items:()=>[{label:'Sem chapéu',price:null,tag:SL().hat?'TIRAR':'USANDO',preview:()=>setLook({hat:null})}].concat(
      ['bone','chapeu','gorro'].flatMap(h=>[0xc0392b,0x111111,0x2980b9,0xf1c40f,0xffffff,0x6a1b9a].map(c=>{const on=SL().hat===h&&SL().hatColor===c;
        return{label:{bone:'Boné',chapeu:'Chapéu',gorro:'Gorro'}[h],swatch:c,price:on?null:80,tag:on?'USANDO':null,preview:()=>setLook({hat:h,hatColor:c})};})))}]},
  barber:{title:'💈 Barbearia Navalha',tabs:[
    {name:'Cortes',items:()=>HAIR_STYLES.map(s=>{const on=SL().hairStyle===s;return{label:HAIR_NAMES[s],price:on?null:40,tag:on?'ATUAL':null,preview:()=>setLook({hairStyle:s})};})},
    {name:'Cor',items:()=>[0x111111,0x4a2f1c,0x8a4b2a,0xc9a35b,0xe0e0e0,0xd62828,0x2e86de,0xe84393,0x27ae60].map(c=>colorItem('Tinta',c,'hair',35))},
    {name:'Barba',items:()=>[[null,'Sem barba'],['cav','Cavanhaque'],['cheia','Barba cheia']].map(([b,n])=>{const on=SL().beard===b;return{label:n,price:on?null:25,tag:on?'ATUAL':null,preview:()=>setLook({beard:b})};})}]},
  guns:{title:'🔫 Arsenal',tabs:[
    {name:'Armas',items:()=>WEAPONS.flatMap((_,i)=>{
      if(i===0)return [];
      const forms=WEAPON_FORMS[i];
      return forms?forms.map(([name],variant)=>arsenalItem(i,variant,name)):[arsenalItem(i)];
    })},
    {name:'Equipamento',items:()=>{const l=Object.keys(GEAR).map(k=>{const G2=GEAR[k],own=player.gearOwned[k],on=menu.snap.gear[k];
        return{label:G2.name+' — '+G2.desc,price:own?null:G2.price,tag:own?(on?'TIRAR':'VESTIR'):null,preview:()=>setGear({[k]:own?!on:true}),onBuy:()=>{player.gearOwned[k]=true;if(k==='vest')player.armor=100;showMsg(G2.name+' comprado!');}};});
      l.push({label:'🛡 Placas novas para o colete (proteção cheia)',price:player.gearOwned.vest&&player.armor<100?150:null,tag:player.gearOwned.vest?(player.armor>=100?'CHEIO':null):'compre o colete',disabled:!player.gearOwned.vest,
        buy:()=>{if(player.armor<100&&pay(150)){player.armor=100;showMsg('🛡 Colete recarregado!');}}});return l;}},
    {name:'Munição',items:()=>{const l=WEAPONS.map((w,i)=>w.ammoPrice&&player.owned[i]?{label:w.icon+' '+w.name+'  +'+w.ammoPack,price:w.ammoPrice,tag:'tem '+(player.ammo[i]+(player.clip[i]||0)),buy:()=>{if(pay(w.ammoPrice))player.ammo[i]+=w.ammoPack;}}:null).filter(Boolean);
      return l.length?l:[{label:'Compre uma arma de fogo primeiro',disabled:true}];}},
    {name:'Modelos',items:()=>{const items=Object.keys(WEAPON_FORMS).flatMap(key=>{
      const i=Number(key);
      if(!player.owned[i])return [];
      return WEAPON_FORMS[i].map(([name],variant)=>arsenalItem(i,variant,name));
    });return items.length?items:[{label:'Adquira uma arma de fogo para escolher seu modelo',disabled:true}];}},
    {name:'Skins',items:()=>{const ow=WEAPONS.map((w,i)=>i).filter(i=>i>0&&player.owned[i]);if(!ow.length)return[{label:'Compre uma arma primeiro',disabled:true}];
      if(!ow.includes(menu.skinW))menu.skinW=ow.includes(menu.snap.weapon)?menu.snap.weapon:ow[0];const wi=menu.skinW;
      const items=[{label:'◀ '+WEAPONS[wi].icon+' '+WEAPONS[wi].name+' ▶  (clique p/ trocar de arma)',price:null,tag:'',buy:()=>{revertPreview();menu.skinW=ow[(ow.indexOf(wi)+1)%ow.length];player.weapon=menu.skinW;}}];
      SKINS.forEach((s,si)=>{const has=player.ownedSkins[wi].includes(si),on=menu.snap.skin[wi]===si;items.push({label:(s.art?'🎨 ':'')+'Skin '+s.name,swatch:s.color||0x2a2a2e,price:has?null:s.price,tag:on?'EM USO':has?'USAR':null,
        preview:()=>{player.skin[wi]=si;applySkin(player.wModels[wi],si);player.weapon=wi;},onBuy:()=>{player.ownedSkins[wi].push(si);}});});return items;}}]},
  mechanic:{title:'🔧 Oficina Turbo',tabs:[
    {name:'Serviços',items:()=>{const v=player.car;if(!v)return noCar();const dmg=Math.round(v.maxHp-v.hp),cost=mprice(Math.max(20,dmg*3));
      return[{label:'Consertar lataria ('+Math.max(0,Math.round(v.hp/v.maxHp*100))+'%)',price:dmg>0?cost:null,tag:dmg>0?null:'OK',buy:()=>{if(dmg>0&&pay(cost)){v.hp=v.maxHp;showMsg('Carro consertado!');}}},
        {label:'Recarregar nitro',price:v.nitroMax&&v.nitro<v.nitroMax?60:null,tag:v.nitroMax?(v.nitro>=v.nitroMax?'CHEIO':null):'sem nitro',buy:()=>{if(v.nitroMax&&v.nitro<v.nitroMax&&pay(60))v.nitro=v.nitroMax;}},
        {label:'Guardar como meu carro',price:null,tag:v.owned?'JÁ É SEU':'GRÁTIS',buy:()=>finishUp(v)}];}},
    {name:'Desempenho',items:()=>{const v=player.car;if(!v)return noCar();const u=v.up;return[
      upItem('Motor',u.engine,3,[800,1600,3000],()=>u.engine++),upItem('Pneus esportivos',u.tires,3,[400,800,1400],()=>u.tires++),
      upItem('Blindagem',u.armor,3,[700,1400,2600],()=>u.armor++),upItem('Nitro (Shift)',u.nitro,3,[1200,2000,3200],()=>u.nitro++),
      {label:'Aerofólio',price:menu.snap.car&&menu.snap.car.spoiler?null:mprice(900),tag:menu.snap.car&&menu.snap.car.spoiler?'INSTALADO':null,preview:()=>{u.spoiler=true;applyUpgrades(v);},onBuy:()=>finishUp(v)}];}},
    {name:'Pintura',items:()=>{const v=player.car;if(!v)return noCar();const sc=menu.snap.car;
      return CAR_COLORS.concat([0xf1c40f,0xff6fb5,0x00bcd4]).map(c=>({label:'Pintura',swatch:c,price:sc.color===c?null:mprice(250),tag:sc.color===c?'ATUAL':null,preview:()=>paintCar(v,c),onBuy:()=>finishUp(v)}))
        .concat(Object.keys(LIVERIES).map(l=>{const cur=String(sc.livery||null)===l;return{label:'Desenho: '+LIVERIES[l],price:cur||l==='null'?null:mprice(450),tag:cur?'ATUAL':null,preview:()=>paintCar(v,v.color,l==='null'?null:l),onBuy:()=>finishUp(v)};}));}},
    {name:'Neon',items:()=>{const v=player.car;if(!v)return noCar();const sc=menu.snap.car;
      return[{label:'Neon: nenhum',price:null,tag:sc.neon?'REMOVER':'ATUAL',preview:()=>{v.up.neon=null;applyUpgrades(v);}}]
        .concat(NEON_COLS.map(c=>({label:'Neon',swatch:c,price:sc.neon===c?null:mprice(600),tag:sc.neon===c?'ATUAL':null,preview:()=>{v.up.neon=c;applyUpgrades(v);},onBuy:()=>finishUp(v)})));}}]},
  travel:{title:'🚌 Viagem',tabs:[{name:'Destinos',items:()=>Object.keys(MAPS).filter(m=>m!==curMap&&(!demoMode||demoTravelAllowed(m))).map(m=>({label:(menu.byCar?'🚗 ':'🚌 ')+MAPS[m].name,price:menu.byCar?null:15,tag:menu.byCar?'DIRIGIR':null,
    buy:()=>{if(!menu.byCar&&!pay(15))return;const bc=menu.byCar;closeShop();setTimeout(()=>travelTo(m,bc,true),50);}}))}]},
  market:{title:'🛒 Mercadinho 24H',tabs:[{name:'Lanches',items:()=>[
    {label:'🥤 Bloco Cola (+15 de vida)',price:3,buy:()=>{if(pay(3))healP(15);}},{label:'🍫 Chocolate (+10 de vida)',price:2,buy:()=>{if(pay(2))healP(10);}},
    {label:'🥪 Sanduíche (+40 de vida)',price:8,buy:()=>{if(pay(8))healP(40);}},{label:'🩹 Kit de primeiros socorros (vida cheia)',price:50,buy:()=>{if(pay(50))healP(100);}},
    {label:'🎟 Raspadinha — tente a sorte!',price:10,buy:()=>{if(pay(10)){const r=Math.random(),w=r<0.03?1000:r<0.15?50:r<0.4?10:0;money+=w;showMsg(w?'🎉 Raspadinha premiada: $'+w+'!':'Não foi dessa vez…');}}}]}]},
  house:{title:'🏠 Apê do Lucas',tabs:[{name:'Casa',items:()=>[
    {label:'😴 Dormir até as 8h (recupera a vida)',price:null,tag:'',buy:()=>sleep(8)},
    {label:'🌙 Dormir até as 20h',price:null,tag:'',buy:()=>sleep(20)},
    {label:'💾 Salvar o jogo',price:null,tag:'',buy:()=>saveGame()},
    {label:'🚗 Trazer meu carro para a porta',price:null,tag:myCarSpec||myCar?'':'tune um carro na oficina',disabled:!(myCarSpec||myCar),buy:()=>{spawnMyCar(true);closeShop();}}]}]},
};
function openShop(type){if(uiMode)return;uiMode='menu';exitLock();mouseL=mouseR=false;menu={type,tab:0,def:SHOP_DEFS[type],skinW:-1,sel:-1,snap:null};menu.snap=capture();
  if(!player.car)player.vel.set(0,0,0);if(player.car)player.car.speed=0;$('shop').classList.add('on');
  const s=SHOPS_AT[type];if(s&&s.clerkEnt){say(s.clerkEnt,mpick(GREET[type]||['Olá!']),3);s.clerkEnt.talking=true;}if(['clothes','barber','guns'].includes(type))enableStage();renderShop();}
function closeShop(){if(!menu)return;revertPreview();disableStage();const s=SHOPS_AT[menu.type];if(s&&s.clerkEnt)s.clerkEnt.talking=false;menu=null;uiMode=null;$('shop').classList.remove('on');requestLock();}
function shopItems(){return menu.def.tabs[menu.tab].items();}
function renderShop(){if(!menu)return;const d=menu.def;$('shopTitle').textContent=d.title;$('shopMoney').textContent='$'+money.toLocaleString('pt-BR');
  const tabs=$('shopTabs');tabs.innerHTML='';d.tabs.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t.name;b.className=i===menu.tab?'on':'';
    b.onclick=e=>{e.stopPropagation();revertPreview();menu.tab=i;renderShop();};tabs.appendChild(b);});
  const list=$('shopList');list.innerHTML='';const items=shopItems();
  items.forEach((it,idx)=>{const b=document.createElement('button');b.className='item'+(it.disabled?' dis':'')+(idx===menu.sel?' sel':'');
    const sw=it.swatch!=null?'<span class="sw" style="background:#'+it.swatch.toString(16).padStart(6,'0')+'"></span>':'';
    const right=it.price!=null?'<span class="pr'+(money<it.price?' no':'')+'">$'+it.price+'</span>':(it.tag?'<span class="tg">'+it.tag+'</span>':'');
    b.innerHTML=(it.preview&&it.price!=null?'<span class="eye">👁</span>':'')+sw+'<span class="lbl">'+stripEmoji(it.label)+'</span>'+right;
    b.onclick=e=>{e.stopPropagation();if(it.disabled)return;
      if(it.preview){revertPreview();it.preview();if(it.price==null){commitSnap();beep(600,0.04,'square',0.05);}else{menu.sel=idx;beep(500,0.03,'square',0.04);}}
      else if(it.buy)it.buy();renderShop();};list.appendChild(b);});
  const bar=$('shopBuy'),sel=menu.sel>=0?items[menu.sel]:null;bar.style.display=sel?'flex':'none';
  if(sel){$('shopSel').textContent='Experimentando: '+stripEmoji(sel.label);const bb=$('shopBuyBtn');bb.textContent='Comprar  $'+sel.price;bb.className=money<sel.price?'no':'';}refreshStage();}
function buySelected(){if(!menu||menu.sel<0)return;const it=shopItems()[menu.sel];if(!it||it.price==null)return;if(money<it.price){showMsg('Dinheiro insuficiente!');beep(150,0.2,'sawtooth',0.08);return;}
  revertPreview();if(!pay(it.price))return;it.preview();if(it.onBuy)it.onBuy();commitSnap();renderShop();}
function undoPreview(){revertPreview();renderShop();}
function healP(n){player.hp=Math.min(100,player.hp+n);showMsg('❤ +'+n+' de vida');}
function buyHotdog(){if(pay(5)){player.hp=Math.min(100,player.hp+30);showMsg('🌭 Delícia! +30 de vida');}}
function sleep(h){if(wanted>0){showMsg('Não dá pra dormir com a polícia atrás de você!');return;}closeShop();const f=$('fade');f.style.opacity=1;
  setTimeout(()=>{tod=h;player.hp=100;updateEnv();const saved=saveGame(true);showMsg((h===8?'☀ Bom dia, Lucas!':'🌙 Boa noite!')+(saved?' (jogo salvo)':' (não foi possível salvar)'));f.style.opacity=0;},900);}
// ---------- salvar / carregar ----------
const SAVE_KEY=demoMode?'bsl_demo_v1_save':'santaesperanca_save_v1';
const SAVE_BACKUP=SAVE_KEY+'_backup',SAVE_DAMAGED=SAVE_KEY+'_damaged';
const saveRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
// Verifica tipos dos recipientes usados pelo carregador, tolerando campos ausentes
// em saves anteriores. Não transforma nem grava o objeto ao consultar.
function saveContainers(v,defaults){
  if(!saveRecord(v))return false;
  for(const [k,shape] of Object.entries(defaults)){
    if(!Object.prototype.hasOwnProperty.call(v,k))continue;
    if(Array.isArray(shape)){if(!Array.isArray(v[k]))return false;}
    else if(saveRecord(shape)&&!saveContainers(v[k],shape))return false;
  }
  return true;
}
function parseCampaignSave(raw){
  if(typeof raw!=='string')return null;
  try{
    const d=JSON.parse(raw);
    if(!saveRecord(d)||(!('story' in d)&&!('money' in d)))return null;
    if(d.story!=null&&(!Number.isInteger(d.story)||d.story<0))return null;
    if(demoMode){
      if(!Number.isInteger(d.story)||d.story>STORY.length||d.map!==(d.story===0?'porto':'vila'))return null;
      // Antes do fim, saves antigos podem omitir a marca de conclusão.
      const finished=d.st?.demoFinished;
      if(d.story===STORY.length ? finished!==true : finished!==undefined&&finished!==false)return null;
    }
    for(const k of ['money','tod','armor'])if(d[k]!=null&&!Number.isFinite(d[k]))return null;
    for(const k of ['owned','ammo','clip','skin','variant','ownedSkins'])if(d[k]!=null&&!Array.isArray(d[k]))return null;
    if(d.ownedSkins?.some(v=>v!=null&&!Array.isArray(v)))return null;
    for(const k of ['look','sideDone','gear','gearOwned','car'])if(d[k]!=null&&!saveRecord(d[k]))return null;
    if(d.car&&typeof d.car.type!=='string')return null;
    if(d.st!=null&&!saveContainers(d.st,ST0))return null;
    if(d.life!=null&&!saveContainers(d.life,LIFE0))return null;
    if(d.map!=null&&typeof d.map!=='string')return null;
    return d;
  }catch(e){return null;}
}
function readSaveSlot(){
  if(labMode)return {data:null,source:null,problem:false};
  try{
    const primary=localStorage.getItem(SAVE_KEY),d=parseCampaignSave(primary);
    if(d)return {data:d,source:'primary',problem:false};
    const backup=localStorage.getItem(SAVE_BACKUP),b=parseCampaignSave(backup);
    return {data:b,source:b?'backup':null,problem:primary!==null||backup!==null};
  }catch(e){return {data:null,source:null,problem:true};}
}
function readSave(){return readSaveSlot().data;}
function saveGame(silent){if(labMode||uiMode==='cutscene'||!started)return false;if(demoMode&&mission){if(!silent)showMsg('Na demo, o progresso é salvo ao concluir cada etapa.');return false;}if(myCar&&!myCar.dead)myCarSpec={type:myCar.type,color:myCar.color,livery:myCar.livery||null,up:Object.assign({},myCar.up)};
  const look=menu?menu.snap.look:player.look;
  const d={money,story,tod,look,owned:player.owned,ammo:player.ammo,clip:player.clip,skin:player.skin,variant:menu?menu.snap.variant:player.variant,ownedSkins:player.ownedSkins,car:myCarSpec,sideDone,gear:player.gear,gearOwned:player.gearOwned,armor:player.armor,st:ST,map:curMap,life:LIFE,lugar:lugarAtual()};
  try{
    const raw=JSON.stringify(d);
    if(!parseCampaignSave(raw))throw Error('save inválido');
    const old=localStorage.getItem(SAVE_KEY);
    if(old!==null&&old!==raw){
      const slot=parseCampaignSave(old)?SAVE_BACKUP:SAVE_DAMAGED;
      // Se o navegador não comportar a cópia, preserve o save anterior e avise.
      if(localStorage.getItem(slot)!==old)localStorage.setItem(slot,old);
    }
    localStorage.setItem(SAVE_KEY,raw);
    if(!silent)showMsg('💾 Jogo salvo!'+(mission?' Ao continuar, esta missão recomeça do início.':''));return true;
  }catch(e){showMsg('Não foi possível salvar neste navegador. Progresso anterior preservado.');return false;}
}
function applySave(d){money=d.money||0;story=d.story||0;sideDone=d.sideDone||{};tod=d.tod??12;if(d.life)LIFE=Object.assign(JSON.parse(JSON.stringify(LIFE0)),d.life);if(d.st)ST=Object.assign(JSON.parse(JSON.stringify(ST0)),d.st);if(d.map&&d.map!==curMap&&MAPS[d.map])setMap(d.map);
  if(d.gearOwned)Object.assign(player.gearOwned,d.gearOwned);player.armor=d.armor||0;player.gear=Object.assign({vest:false,helmet:false,boots:false},d.gear||{});
  applyLook(player,Object.assign({},LOOK_DEFAULT,d.look||{}));
  ['owned','ammo','clip','skin'].forEach(k=>{if(d[k])d[k].forEach((v,i)=>{if(i<player[k].length)player[k][i]=v;});});
  if(d.ownedSkins)player.ownedSkins=WEAPONS.map((w,i)=>(d.ownedSkins[i]||[0]).slice());player.wModels.forEach((m,i)=>{if(m)applySkin(m,player.skin[i]||0);});
  player.variant.forEach((_,i)=>setWeaponVariant(i,d.variant?.[i]??0));
  myCarSpec=d.car||null;if(myCarSpec)spawnMyCar(false);}
function spawnMyCar(call){const spec=myCar&&!myCar.dead?{type:myCar.type,color:myCar.color,livery:myCar.livery,up:myCar.up}:myCarSpec;if(!spec)return;
  const spots=[[146.6,10],[146.6,22],[146.6,-20],[146.6,34]];let s=spots.find(p=>freeSpot(p[0],p[1],5))||spots[0];
  // Fora de Porto, a vaga é na cidade onde o jogador continua, perto da casa de lá; antes o carro voltava sozinho para Porto.
  let rumo=0;if(curMap!=='porto'){const vaga=curbNear(spawnPoint());if(vaga){s=[vaga.x,vaga.z];rumo=vaga.h;}}
  if(myCar&&!myCar.dead&&vehicles.includes(myCar)){if(call){if(player.car===myCar)return;myCar.pos.set(s[0],0,s[1]);myCar.heading=rumo;myCar.speed=0;myCar.mode='parked';showMsg('🚗 Seu carro está na porta!');}return;}
  const v=spawnVehicle({x:s[0],z:s[1],heading:rumo,mode:'parked',type:spec.type,color:spec.color,livery:spec.livery||undefined});v.up=Object.assign({},spec.up);applyUpgrades(v);v.hp=v.maxHp;v.nitro=v.nitroMax;v.owned=true;myCar=v;if(call)showMsg('🚗 Seu carro está na porta!');}
