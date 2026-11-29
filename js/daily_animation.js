'use strict';
// Shared everyday acting layer. Props are created lazily and reused.
const JOB_LOOKS={
 vendor:{shirt:0xf1e7d3,pants:0x34495e,hat:'bone',hatColor:0xa83c32,uniform:'apron'},
 clerk:{shirt:0x6e9ab5,pants:0x293746,hat:null,uniform:'badge'},
 construction:{shirt:0xf39832,pants:0x34495e,hat:null,uniform:'helmet'},
 guard:{shirt:0x252932,pants:0x242832,uniform:'badge'},
 cop:{uniform:'badge'}
};
function professionalLook(role,look){return Object.assign({},randomLook(),JOB_LOOKS[role]||{},look||{});}
function dailyBox(parent,w,h,d,col,x,y,z){const m=new THREE.Mesh(G(w,h,d),M(col));m.position.set(x,y,z);parent.add(m);return m;}
function dailyUniform(p){if(!p.upper||!p.look||!p.look.uniform||p._uniformBody===p.body)return;p._uniformBody=p.body;const u=p.look.uniform;
 if(u==='apron'){dailyBox(p.upper,.43,.49,.025,0x822f2a,0,.28,-.155);dailyBox(p.upper,.24,.14,.03,0xa84b40,0,.16,-.18);}
 if(u==='badge')dailyBox(p.upper,.11,.075,.025,0xded8b5,.15,.52,-.155);
 if(u==='helmet'){dailyBox(p.neck,.58,.19,.58,0xf4bf24,0,.54,0);dailyBox(p.neck,.65,.045,.68,0xe2a71d,0,.46,-.025);dailyBox(p.upper,.48,.055,.035,0xe7e6c6,0,.38,-.16);}
}
const DAILY_PAGE=()=>canvasTex(128,160,(g,w,h)=>{g.fillStyle='#f6efdc';g.fillRect(0,0,w,h);g.fillStyle='#534634';g.font='bold 12px Arial';g.fillText('CAPÍTULO',10,18);for(let y=29;y<148;y+=8)g.fillRect(10,y,y%3?106:70,2);},true);
function dailyProps(p){if(p._daily&&p._daily.body===p.body)return p._daily;
 const d={body:p.body,kind:null,t:0,last:-1};p._daily=d;
 d.phone=new THREE.Group();p.handL.add(d.phone);d.phone.position.set(0,-.035,-.075);dailyBox(d.phone,.125,.225,.026,0x171a21,0,0,0);
 d.canvas=makeCanvas(128,224);d.ctx=d.canvas.getContext('2d');d.tex=new THREE.CanvasTexture(d.canvas);const scr=new THREE.Mesh(new THREE.PlaneGeometry(.109,.202),new THREE.MeshBasicMaterial({map:d.tex}));scr.position.z=.014;d.phone.add(scr);
 d.book=new THREE.Group();p.handL.add(d.book);d.book.position.set(.12,-.05,-.10);dailyBox(d.book,.42,.28,.034,0x345568,0,0,0);
 const mat=new THREE.MeshBasicMaterial({map:DAILY_PAGE(),side:THREE.DoubleSide});for(const x of[-.104,.104]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.201,.26),mat);m.position.set(x,0,.022);d.book.add(m);}
 d.page=new THREE.Group();d.page.position.z=.025;d.book.add(d.page);const page=new THREE.Mesh(new THREE.PlaneGeometry(.20,.26),mat);page.position.x=.10;d.page.add(page);
 d.phone.visible=d.book.visible=false;return d;}
function dailyFeed(d,t,kind){const tick=Math.floor(t*12);if(tick===d.last&&kind===d.lastKind)return;d.last=tick;d.lastKind=kind;const g=d.ctx;g.fillStyle='#f8f8f6';g.fillRect(0,0,128,224);g.save();g.beginPath();g.rect(0,25,128,176);g.clip();
 if(kind==='text'){for(let i=0;i<6;i++){g.fillStyle=i%2?'#b9dfc4':'#e4e5e8';g.fillRect(i%2?30:8,34+i*26,i%2?90:84,18);g.fillStyle='#596669';g.fillRect(i%2?37:14,41+i*26,55,3);}}
 else{const off=Math.floor(t/3)*86+Math.min(1,Math.max(0,(t%3-1.9)/.6))*86;for(let i=0;i<4;i++){const y=25+i*86-(off%86);g.fillStyle='#444';g.fillRect(9,y+5,53,4);g.fillStyle=['#6a9d8f','#d4a677','#7199bd','#b98a9a'][(i+Math.floor(off/86))%4];g.fillRect(8,y+15,112,52);g.fillStyle='#eee3bf';g.beginPath();g.arc(87,y+30,9,0,Math.PI*2);g.fill();g.fillStyle='#677f65';g.fillRect(8,y+48,112,19);g.fillStyle='#444';g.fillRect(9,y+72,35,3);}}
 g.restore();g.fillStyle='#fff';g.fillRect(0,0,128,25);g.fillRect(0,201,128,23);g.fillStyle='#222';g.font='bold 15px Arial';g.fillText(kind==='text'?'Mensagens':kind==='call'?'Ligação':'Conecta',8,18);g.fillText('⌂   ♡   ◉',12,218);d.tex.needsUpdate=true;}
function dailyPedActivity(p,dt,sp,pose){if(p.role!=='civ'&&p.role!=='npc'||p.worker||p.farmW||p.down>0||p.flee>0||p.talking||p.emo||p.storyMotion||p.eventBusy||p.bag.visible||p.inside||p.inCar||sp>.15||!['none','sit'].includes(pose)||!['sit','waitCross','static','walk'].includes(p.state)){p._dailyWait=0;return null;}
 // Only use phones at a safe stationary activity, not while crossing.
 if(p.state==='waitCross')return null;
 if(p._dailyKind&&p._dailyLeft>0){p._dailyLeft-=dt;return p._dailyKind;}
 p._dailyWait=(p._dailyWait||0)+dt;if(p._dailyWait<1.4)return null;p._dailyWait=0;p._dailyKind=p.state==='sit'&&Math.random()<.45?'book':'phone';p._dailyLeft=5+Math.random()*7;return p._dailyKind;}
function animateDailyAction(p,dt,o){dailyUniform(p);let kind=o.daily||null;
 if(!o.phoneOverride&&typeof player!=='undefined'&&p===player)return;
 if(o.phoneOverride&&p.car)kind=null;
 if(!kind){if(p._daily){p._daily.phone.visible=p._daily.book.visible=false;p._daily.kind=null;}return;}
 if(!p.elbowL||!p.elbowR)return;const d=dailyProps(p);if(d.kind!==kind){d.kind=kind;d.t=0;}d.t+=dt;const t=d.t,k=Math.min(1,dt*12),read=kind==='book',ear=kind==='call';
 d.phone.visible=!read;d.book.visible=read;if(!read)dailyFeed(d,t,kind);
 const swipe=kind==='text'?Math.sin(t*11)*.08:Math.sin(Math.PI*Math.min(1,Math.max(0,(t%3-1.9)/.6)))*.22;
 const turn=Math.sin(Math.PI*Math.min(1,Math.max(0,(t%7-5.7)/.9)));
 // Upper arms and forearms independently flex toward the object; wrists orient its face.
 p.armL.rotation.x=ear?1.65:read?.68:.63;p.armL.rotation.z=ear?-.18:.24;p.elbowL.rotation.x=ear?1.05:read?1.02:1.12;
 p.armR.rotation.x=read?.72:.58+swipe;p.armR.rotation.z=read?-.25:-.48;p.elbowR.rotation.x=read?1.08+turn*.28:ear?0:1.21+swipe;
 if(ear){p.armR.rotation.x=.05;p.armR.rotation.z=.05;}
 p.neck.rotation.x=ear?.06:.34+Math.sin(t*1.5)*.035;p.neck.rotation.y=read?Math.sin(t*1.1)*.07:0;
 d.phone.rotation.x=ear?.2:-1.12;d.phone.rotation.y=ear?1.3:0;d.book.rotation.x=-1.0;d.page.rotation.y=-Math.PI*turn;
}
