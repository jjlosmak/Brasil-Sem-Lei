'use strict';
// ===================== PAINEL ADM (teste) =====================
// F9 ou o botão ⚙ no canto abre o painel: vida/bala/dinheiro infinitos, sem polícia, liberar todas as armas,
// skins e equipamentos, e pular direto para qualquer missão da história.
const ADM=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('bsl_adm')||'{}');}catch(e){}return Object.assign({god:false,ammo:false,money:false,nocops:false},s);})();
function admSave(){try{localStorage.setItem('bsl_adm',JSON.stringify({god:ADM.god,ammo:ADM.ammo,money:ADM.money,nocops:ADM.nocops}));}catch(e){}}
function admUnlockAll(){WEAPONS.forEach((w,i)=>{player.owned[i]=true;if(w.clipSize&&!player.clip[i])player.clip[i]=w.clipSize;player.ammo[i]=Math.max(player.ammo[i]||0,w.pickupAmmo*3||10);
    player.ownedSkins[i]=SKINS.map((k,si)=>si);});
  if(typeof GEAR!=='undefined')for(const k in GEAR)player.gearOwned[k]=true;player.armor=100;showMsg('🔓 Todas as armas, skins e equipamentos liberados');}
function admGoMission(i,start){const def=STORY[i];if(!def)return;admClose();
  if(typeof cut!=='undefined'&&cut)endCutscene();if(typeof dlg!=='undefined'&&dlg)closeDialog(null);if(menu&&typeof closeShop==='function')closeShop();
  if(mission){const m=mission;mission=null;try{if(m.def.cleanup)m.def.cleanup(m,false);}catch(e){}destBeacon.visible=false;arrow.visible=false;}
  if(player.car)try{exitCar();}catch(e){}leaveInteriorNow();uiMode=null;
  story=i;if(typeof ST!=='undefined'&&def.ch)ST.chapter=def.ch;wanted=0;heat=0;
  const p=loc(def.at);if(p){if(p.map&&p.map!==curMap)setMap(p.map);player.pos.set(p.x+1.2,groundY(p.x+1.2,p.z+1.2)+0.05,p.z+1.2);player.vel.set(0,0,0);camInit=false;}
  missionCD=0;if(start)startMission(def,'story');showMsg('⚙ Missão '+(i+1)+': '+String(def.name).replace(/^\d+\s*·\s*/,''));}
function admBuild(){if(document.getElementById('adm'))return;const css=document.createElement('style');css.textContent=`
  #admBtn{position:fixed;left:8px;top:8px;z-index:60;background:rgba(0,0,0,.55);color:#ffd000;border:1px solid #ffd000;border-radius:6px;font:700 12px Arial;padding:4px 8px;cursor:pointer;opacity:.6}
  #admBtn:hover{opacity:1}
  #adm{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:61;width:min(520px,92vw);max-height:86vh;overflow:auto;background:#15171c;color:#eee;border:2px solid #ffd000;border-radius:10px;font:14px Arial;padding:14px 16px;display:none;box-shadow:0 10px 40px rgba(0,0,0,.6)}
  #adm.on{display:block}#adm h3{margin:0 0 10px;color:#ffd000;font-size:17px}#adm label{display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer}
  #adm .row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}#adm button{background:#2a2e36;color:#fff;border:1px solid #555;border-radius:6px;padding:6px 10px;cursor:pointer;font:13px Arial}
  #adm button:hover{border-color:#ffd000}#adm select{width:100%;background:#0e1014;color:#fff;border:1px solid #555;border-radius:6px;padding:6px;font:13px Arial}
  #adm .hint{color:#999;font-size:12px;margin-top:8px}`;document.head.appendChild(css);
  const b=document.createElement('button');b.id='admBtn';b.textContent='⚙ ADM (F9)';b.onclick=e=>{e.stopPropagation();admToggle();};document.body.appendChild(b);
  const d=document.createElement('div');d.id='adm';d.innerHTML=`<h3>⚙ Painel ADM — modo de teste</h3>
   <label><input type="checkbox" data-k="god"> Vida infinita</label><label><input type="checkbox" data-k="ammo"> Bala infinita</label>
   <label><input type="checkbox" data-k="money"> Dinheiro infinito</label><label><input type="checkbox" data-k="nocops"> Sem polícia (zera as estrelas)</label>
   <div class="row"><button data-a="unlock">🔓 Liberar armas, skins e equipamentos</button><button data-a="heal">❤ Curar + colete cheio</button><button data-a="night">🌙/☀ Trocar dia/noite</button></div>
   <b>Pular para missão</b><select id="admMis"></select>
   <div class="row"><button data-a="go">▶ Começar a missão</button><button data-a="tp">📍 Só ir até o local</button><button data-a="close">Fechar</button></div>
   <div class="hint">As marcações ficam salvas neste navegador. Pular de missão não cumpre as anteriores — escolhas antigas podem ficar em branco.</div>`;
  document.body.appendChild(d);d.addEventListener('click',e=>e.stopPropagation());d.addEventListener('mousedown',e=>e.stopPropagation());
  d.querySelectorAll('input[data-k]').forEach(c=>{c.checked=!!ADM[c.dataset.k];c.onchange=()=>{ADM[c.dataset.k]=c.checked;admSave();};});
  d.querySelectorAll('button[data-a]').forEach(bt=>bt.onclick=()=>{const a=bt.dataset.a,i=+document.getElementById('admMis').value;
    if(a==='unlock')admUnlockAll();else if(a==='heal'){player.hp=100;player.armor=100;showMsg('❤ Vida e colete cheios');}
    else if(a==='night'){tod=(tod>=6&&tod<18)?22:10;if(typeof updateEnv==='function')updateEnv();}
    else if(a==='go')admGoMission(i,true);else if(a==='tp')admGoMission(i,false);else admClose();});}
function admFill(){const s=document.getElementById('admMis');if(!s)return;s.innerHTML=STORY.map((m,i)=>`<option value="${i}"${i===story?' selected':''}>${i+1}. ${String(m.name).replace(/^\d+\s*·\s*/,'')} — cap. ${m.ch||'?'}${i<story?' ✓':i===story?' (atual)':''}</option>`).join('');}
let admPrevUi=null;
function admToggle(){const d=document.getElementById('adm');if(!d)return;if(d.classList.contains('on'))admClose();else{admFill();d.classList.add('on');admPrevUi=uiMode;if(!uiMode)uiMode='adm';if(typeof exitLock==='function')exitLock();}}
function admClose(){const d=document.getElementById('adm');if(d)d.classList.remove('on');if(uiMode==='adm')uiMode=admPrevUi==='adm'?null:admPrevUi;admPrevUi=null;}
function admTick(){if(ADM.god){player.hp=100;if(player.car&&player.car.hp<player.car.maxHp*0.5)player.car.hp=player.car.maxHp;}
  if(ADM.ammo)WEAPONS.forEach((w,i)=>{if(!player.owned[i])return;if(w.clipSize)player.clip[i]=w.clipSize;player.ammo[i]=Math.max(player.ammo[i],99);});
  if(ADM.money&&money<999999)money=999999;if(ADM.nocops&&wanted>0){wanted=0;heat=0;if(typeof clearPursuit==='function')clearPursuit();}}
addEventListener('keydown',e=>{if(demoMode)return;if(e.code==='F9'){e.preventDefault();admToggle();}else if(e.code==='Escape'&&uiMode==='adm')admClose();});
addEventListener('DOMContentLoaded',()=>{if(labMode||demoMode)return;admBuild();const dp=damagePlayer;damagePlayer=function(n){if(ADM.god)return;return dp.apply(this,arguments);};
  const up=updatePhone;updatePhone=function(dt){admTick();return up.apply(this,arguments);};});
