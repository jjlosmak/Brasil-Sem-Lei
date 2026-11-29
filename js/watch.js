'use strict';
// ===================== RELÓGIO DE PULSO DO LUCAS =====================
// O Lucas usa um relógio digital no pulso esquerdo. G levanta o braço e mostra a tela do relógio:
// hora, dia da semana, dia, clima e temperatura (clima de Nordeste: 24–32 °C, mais fresco na chuva e de madrugada).
const WATCH={on:false,t:0,mesh:null,tex:null,canvas:null,lastMin:-1,ui:null};
function watchTemp(){const base=27.5+3.8*Math.sin((tod-9)/24*Math.PI*2);let t=base-(Wc.rain||0)*3.5-(Wc.cloud||0)*1.2;if(typeof curMap!=='undefined'&&curMap==='sertao')t+=3;return Math.round(t);}
function watchTime(){const hh=Math.floor(tod),mm=Math.floor((tod-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');}
function drawWatchFace(){const g=WATCH.canvas.getContext('2d'),c=WATCH.canvas;g.fillStyle='#05080c';g.fillRect(0,0,c.width,c.height);g.fillStyle='#8ff0ff';g.font='bold 22px monospace';g.textAlign='center';g.fillText(watchTime(),32,30);
  g.fillStyle='#ffd27a';g.font='bold 11px monospace';g.fillText(watchTemp()+'°C',32,48);WATCH.tex.needsUpdate=true;}
function buildWatch(){if(WATCH.mesh||!player.elbowL)return;const grp=new THREE.Group();WATCH.canvas=document.createElement('canvas');WATCH.canvas.width=64;WATCH.canvas.height=56;
  WATCH.tex=new THREE.CanvasTexture(WATCH.canvas);WATCH.tex.minFilter=THREE.LinearFilter;
  const band=new THREE.Mesh(G(0.235,0.075,0.235),M(0x1b1d22));grp.add(band);
  const face=new THREE.Mesh(G(0.17,0.085,0.15),M(0x2a2e35));face.position.set(0,0,-0.07);grp.add(face);
  const scr=new THREE.MeshBasicMaterial({map:WATCH.tex});
  const s1=new THREE.Mesh(new THREE.PlaneGeometry(0.14,0.07),scr);s1.position.set(0,0,-0.146);s1.rotation.y=Math.PI;grp.add(s1);
  const s2=new THREE.Mesh(new THREE.PlaneGeometry(0.07,0.12),scr);s2.position.set(-0.119,0,-0.02);s2.rotation.y=-Math.PI/2;grp.add(s2);
  grp.position.set(0,-0.23,0);player.elbowL.add(grp);WATCH.mesh=grp;drawWatchFace();}
function buildWatchUI(){if(WATCH.ui)return;const css=document.createElement('style');css.textContent=`
  #watchUI{position:fixed;left:50%;bottom:9vh;transform:translate(-50%,30px) scale(.9);opacity:0;transition:opacity .25s,transform .25s;z-index:45;pointer-events:none}
  #watchUI.on{opacity:1;transform:translate(-50%,0) scale(1)}
  #watchUI .case{width:230px;height:250px;border-radius:46px;background:linear-gradient(145deg,#3a3f47,#15181d);padding:14px;box-shadow:0 12px 40px rgba(0,0,0,.6),inset 0 2px 3px rgba(255,255,255,.15)}
  #watchUI .scr{width:100%;height:100%;border-radius:34px;background:radial-gradient(circle at 30% 20%,#0c1a24,#03070a);color:#e8f7ff;font-family:'Segoe UI',Arial,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
  #watchUI .t{font:700 64px/1 'Segoe UI',Arial;letter-spacing:1px;color:#8ff0ff;text-shadow:0 0 12px rgba(80,220,255,.35)}
  #watchUI .d{font:600 15px Arial;color:#b9c7d2;text-transform:capitalize}#watchUI .w{font:600 15px Arial;color:#ffd27a}#watchUI .s{font:12px Arial;color:#7d8a96;margin-top:6px}
  #watchUI .strap{position:absolute;left:50%;transform:translateX(-50%);width:120px;height:60px;background:#1b1d22;z-index:-1}#watchUI .strap.a{top:-40px;border-radius:10px 10px 0 0}#watchUI .strap.b{bottom:-40px;border-radius:0 0 10px 10px}`;
  document.head.appendChild(css);const d=document.createElement('div');d.id='watchUI';d.innerHTML='<div class="strap a"></div><div class="case"><div class="scr"><div class="t">00:00</div><div class="d"></div><div class="w"></div><div class="s"></div></div></div><div class="strap b"></div>';
  document.body.appendChild(d);WATCH.ui=d;}
function updateWatchUI(){const u=WATCH.ui;if(!u)return;u.querySelector('.t').textContent=watchTime();u.querySelector('.d').textContent=dayName()+' · dia '+((LIFE.day||0)+1);
  u.querySelector('.w').textContent=WEATHERS[wIdx].name+' · '+watchTemp()+' °C';u.querySelector('.s').textContent=wanted>0?'Procurado: '+'★'.repeat(wanted):(money!=null?'Saldo: $'+money:'');}
function toggleWatch(on){if(on===undefined)on=!WATCH.on;if(on&&(uiMode||!started))return;WATCH.on=on;WATCH.t=0;buildWatchUI();WATCH.ui.classList.toggle('on',on);
  if(!player.car){if(on){player.acting={gesture:'watch'};player.watchPose=true;}else if(player.watchPose){player.acting=null;player.watchPose=false;}}}
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&started&&!uiMode){toggleWatch();}});
addEventListener('DOMContentLoaded',()=>{
  const up=updatePhone;updatePhone=function(dt){buildWatch();const mm=Math.floor(tod*60);if(WATCH.tex&&mm!==WATCH.lastMin){WATCH.lastMin=mm;drawWatchFace();}
    if(WATCH.on){WATCH.t+=dt;updateWatchUI();if(uiMode||player.down>0||(player.moving&&WATCH.t>1.2)||WATCH.t>8)toggleWatch(false);}
    return up.apply(this,arguments);};});
