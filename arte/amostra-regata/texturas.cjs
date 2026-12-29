// node arte/amostra-regata/texturas.cjs  -> desenha as texturas da amostra em saida/ (tudo desenhado aqui, sem imagem de fora)
const nav=process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'msedge'};
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),S=path.join(__dirname,'saida');fs.mkdirSync(S,{recursive:true});
(async()=>{const b=await chromium.launch(nav),p=await b.newPage();await p.setContent('<body></body>');
const r=await p.evaluate(()=>{let s=9;const R=()=>(s=(s*16807)%2147483647)/2147483647,U=(a,b)=>a+(b-a)*R(),out={};
const T=(n,w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';f(g,w,h);out[n]=c.toDataURL('image/png');};
const ruido=(g,w,h,q)=>{const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const k=(R()-.5)*q;for(let j=0;j<3;j++)d.data[i+j]+=k;}g.putImageData(d,0,0);};
const mancha=(g,x,y,rx,ry,cor,a)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,`rgba(${cor},${a})`);q.addColorStop(1,`rgba(${cor},0)`);g.fillStyle=q;g.fillRect(-rx,-rx,2*rx,2*rx);g.restore();};
const L=(g,cor,w,pts)=>{g.strokeStyle=cor;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);for(const q of pts.slice(1))q.length==2?g.lineTo(...q):q.length==4?g.quadraticCurveTo(...q):g.bezierCurveTo(...q);g.stroke();};
// jeans: u cobre x de -.29 a .29, v cobre z de .36 a .72 (mesma escala nos lados). 2048x1272
const ppm=2048/.58,X=x=>(x+.29)*ppm,Z=z=>(.72-z)*ppm;
const pano=(g,w,h)=>{g.fillStyle='#15315d';g.fillRect(0,0,w,h);
 for(let i=0;i<26000;i++){const x=U(0,w),y=U(0,h),l=U(6,26);g.strokeStyle=R()>.5?'rgba(150,180,215,.13)':'rgba(8,20,48,.17)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*.45,y+l);g.stroke();}
 for(let i=0;i<70;i++)mancha(g,U(0,w),U(0,h),U(60,200),U(30,90),R()>.5?'120,155,200':'10,25,60',.13);};
const costura=(g,pts,off=0)=>{L(g,'rgba(8,16,38,.6)',9,pts);g.setLineDash([13,8]);L(g,'#c98a3c',4,pts);g.setLineDash([]);};
const barra=(g,w)=>{g.fillStyle='rgba(120,155,200,.16)';g.fillRect(0,Z(.445),w,Z(.38)-Z(.445));L(g,'rgba(6,14,36,.75)',10,[[0,Z(.447)],[w,Z(.447)]]);L(g,'rgba(175,200,228,.55)',5,[[0,Z(.4425)],[w,Z(.4425)]]);
 for(let i=0;i<240;i++){const x=U(0,w);L(g,`rgba(190,212,238,${U(.05,.3)})`,U(2,5),[[x,Z(.392)],[x+U(-6,6),Z(U(.40,.42))]]);}};
T('jeans_frente',2048,1272,(g,w,h)=>{pano(g,w,h);
 for(const l of[-1,1]){mancha(g,X(l*.112),Z(.55),230,360,'190,212,235',.85);mancha(g,X(l*.12),Z(.47),250,120,'175,200,228',.45);for(let i=0;i<150;i++){const x=X(l*U(.05,.18)),y=Z(U(.45,.66));L(g,`rgba(215,228,242,${U(.08,.3)})`,U(2,5),[[x,y],[x+U(-26,26),y+U(-6,10)]]);};
  for(let i=0;i<11;i++){const z=U(.60,.665),x0=l*U(.03,.06);L(g,`rgba(175,202,232,${U(.14,.34)})`,U(5,12),[[X(x0),Z(z)],[X(l*.1),Z(z-.012),X(l*U(.15,.19)),Z(z+U(-.005,.02))]]);}
  // bolso em curva
  L(g,'rgba(6,14,36,.6)',26,[[X(l*.075),Z(.70)],[X(l*.085),Z(.638),X(l*.21),Z(.642)]]);L(g,'rgba(165,190,220,.65)',9,[[X(l*.079),Z(.70)],[X(l*.09),Z(.645),X(l*.21),Z(.648)]]);
  costura(g,[[X(l*.068),Z(.70)],[X(l*.078),Z(.630),X(l*.21),Z(.634)]]);
  // rasgos: buraco com pele por baixo, fios brancos na horizontal
  for(const [cx,cz,rw,rh] of [[l*.134,.490,.034,.021],[l*.141,.540,.028,.0065],[l*.104,.462,.012,.004]]){g.save();g.beginPath();const n=26;for(let i=0;i<n;i++){const t=i/n*6.283,k=U(.84,1.12),c=Math.cos(t),q=Math.sin(t);const x=X(cx+rw*k*Math.sign(c)*Math.abs(c)**.5),y=Z(cz+rh*k*Math.sign(q)*Math.abs(q)**.6);i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();
   g.strokeStyle='rgba(214,228,243,.85)';g.lineWidth=20;g.stroke();g.fillStyle='#8a4f2c';g.fill();g.clip();mancha(g,X(cx),Z(cz+rh),rw*ppm,rh*ppm,'40,15,5',.6);
   for(let i=0;i<(rh>.01?15:5);i++){const y=Z(cz)+U(-rh,rh)*ppm;L(g,R()>.3?'#efe9de':'#cfc6b8',U(4,8),[[X(cx-rw*1.2),y],[X(cx),y+U(-9,12),X(cx+rw*1.2),y+U(-5,5)]]);}g.restore();
   for(let i=0;i<70;i++){const t=U(0,6.283),x=X(cx+rw*1.08*Math.cos(t)),y=Z(cz+rh*1.12*Math.sin(t));L(g,`rgba(232,240,248,${U(.4,.95)})`,U(2,4),[[x,y],[x+U(-20,20),y+U(4,26)]]);}}
  for(let i=0;i<9;i++)L(g,'rgba(205,222,240,.6)',U(4,9),[[X(l*U(.09,.19)),Z(U(.45,.475))],[X(l*U(.09,.19)),Z(U(.45,.475))]].map((q,k,a)=>k?[a[0][0]+U(-16,16),a[0][1]+U(-5,5)]:q));}
 // braguilha
 L(g,'rgba(5,12,32,.75)',9,[[X(0),0],[X(0),Z(.56)]]);costura(g,[[X(.031),0],[X(.031),Z(.625)],[X(.03),Z(.605),X(.002),Z(.598)]]);costura(g,[[X(-.008),0],[X(-.008),Z(.56)]]);
 for(const l of[-1,1])for(let i=0;i<4;i++)L(g,'rgba(8,18,44,.4)',U(10,18),[[X(l*.01),Z(.592-i*.006)],[X(l*.05),Z(.60+i*.006),X(l*.09),Z(.605+i*.012)]]);
 barra(g,w);ruido(g,w,h,16);});
T('jeans_tras',2048,1272,(g,w,h)=>{pano(g,w,h);for(const l of[-1,1]){mancha(g,X(l*.10),Z(.60),190,150,'150,180,215',.3);const q=[[X(l*.05),Z(.675)],[X(l*.052),Z(.60)],[X(l*.10),Z(.58)],[X(l*.148),Z(.60)],[X(l*.15),Z(.675)],[X(l*.05),Z(.675)]];g.fillStyle='rgba(120,155,200,.14)';g.beginPath();q.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.fill();costura(g,q);costura(g,[[X(l*.052),Z(.662)],[X(l*.149),Z(.662)]]);costura(g,[[X(l*.053),Z(.632)],[X(l*.1),Z(.618)],[X(l*.147),Z(.632)]]);}
 costura(g,[[X(0),0],[X(0),Z(.56)]]);barra(g,w);ruido(g,w,h,16);});
T('jeans_lado',2048,1272,(g,w,h)=>{pano(g,w,h);L(g,'rgba(5,12,32,.7)',10,[[X(0),0],[X(0),h]]);costura(g,[[X(.007),0],[X(.007),h]]);L(g,'rgba(170,196,226,.3)',14,[[X(-.012),0],[X(-.012),h]]);barra(g,w);ruido(g,w,h,16);});
// tatuagem: 768x1024, tinta preta sobre transparente
T('tatuagem',768,1024,(g,w,h)=>{const K='#17100e';g.fillStyle='rgba(22,14,12,.5)';g.beginPath();g.moveTo(90,420);g.bezierCurveTo(60,-20,708,-20,678,420);g.quadraticCurveTo(730,760,560,985);g.lineTo(208,985);g.quadraticCurveTo(38,760,90,420);g.fill();g.fillStyle=K;
 g.fillRect(352,70,66,300);g.fillRect(262,140,246,62);
 L(g,K,12,[[150,330],[110,60,384,24],[650,60,620,330]]);L(g,K,6,[[185,330],[160,95,384,56],[600,95,585,330]]);
 // pergaminho
 g.beginPath();g.moveTo(60,440);g.quadraticCurveTo(200,360,384,430);g.quadraticCurveTo(560,360,712,440);g.lineTo(680,520);g.quadraticCurveTo(540,450,384,515);g.quadraticCurveTo(220,450,92,520);g.fill();
 g.globalCompositeOperation='destination-out';for(let i=0;i<12;i++){const x=120+i*46;if(Math.abs(x-384)>40)L(g,'#000',7,[[x,455],[x+18,480]]);}g.globalCompositeOperation='source-over';
 // punhal
 g.fillRect(352,505,64,95);g.fillRect(250,590,268,40);g.beginPath();g.moveTo(340,630);g.lineTo(428,630);g.lineTo(414,890);g.lineTo(384,980);g.lineTo(354,890);g.fill();g.globalCompositeOperation='destination-out';L(g,'#000',9,[[384,650],[384,900]]);g.globalCompositeOperation='source-over';
 // asas em cima e folhagem embaixo, cheias, fechando o braço
 const folha=(x0,y0,a,c,e)=>{g.save();g.translate(x0,y0);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(c*.45,-e,c,0);g.quadraticCurveTo(c*.4,e*.55,0,0);g.fill();g.restore();};
 const rolo=(cx,cy,r0,voltas,d,a0,lw)=>{g.strokeStyle=K;for(let i=0;i<60;i++){const f=t=>{const a=a0+d*t*voltas*6.283,q=r0*(1-t*.88);return[cx+q*Math.cos(a),cy+q*Math.sin(a)];};g.lineWidth=lw*(1-i/75);g.beginPath();g.moveTo(...f(i/60));g.lineTo(...f((i+1)/60));g.stroke();}};
 for(const l of[-1,1]){const x=q=>384+l*q,A=a=>l>0?a:Math.PI-a;
  // raios em leque atrás da cruz
  for(let i=0;i<7;i++)folha(x(64),372-i*4,A(-.12-i*.21),[285,300,295,280,262,250,235][i],[30,30,28,26,22,18,14][i]);
  // arabescos em volta do punhal
  rolo(x(185),640,88,1.6,l,l>0?3.6:-.46,26);rolo(x(165),830,72,1.5,-l,l>0?2.6:.54,23);
  for(const [q,y,a,c,e] of [[90,560,-.35,215,34],[230,560,.55,90,26],[262,690,-.75,95,30],[250,700,.7,85,24],[90,742,-.05,205,30],[225,800,-.5,95,26],[215,850,.45,90,24],[75,915,.05,170,28],[80,960,.12,110,18],[120,480,.5,150,30],[240,470,.9,110,26],[70,640,.9,120,26],[95,700,.3,120,22],[270,610,-1.1,90,24],[150,920,-.5,130,24],[280,760,.2,60,18]])folha(x(q),y,A(a),c,e);}
 g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.globalAlpha=U(.1,.45);g.beginPath();g.arc(U(0,w),U(0,h),U(1,4),0,7);g.fill();}});
// lateral raspada: u = profundidade (frente à esquerda), v = altura da cabeça. alfa = cabelo curto
T('raspado',1024,1024,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,640);a.addColorStop(0,'rgba(38,20,18,.97)');a.addColorStop(.42,'rgba(45,24,21,.85)');a.addColorStop(.75,'rgba(55,30,26,.5)');a.addColorStop(1,'rgba(60,32,28,.28)');g.fillStyle=a;
 g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,700);g.lineTo(840,700);g.lineTo(810,600);g.lineTo(300,600);g.lineTo(250,500);g.lineTo(230,350);g.lineTo(0,330);g.fill();
 g.globalCompositeOperation='destination-out';L(g,'#000',17,[[330,322],[930,322]]);L(g,'#000',17,[[260,372],[880,372],[940,420]]);g.globalCompositeOperation='source-atop';
 for(let i=0;i<15000;i++){g.fillStyle=R()>.5?'rgba(15,6,6,.35)':'rgba(150,95,75,.25)';g.fillRect(U(0,w),U(0,h),3,U(3,9));}});
T('raspado_tras',1024,1024,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,520);a.addColorStop(0,'rgba(38,20,18,.97)');a.addColorStop(.6,'rgba(48,26,22,.75)');a.addColorStop(1,'rgba(60,32,28,.0)');g.fillStyle=a;g.fillRect(0,0,w,520);g.globalCompositeOperation='destination-out';L(g,'#000',17,[[70,322],[950,322]]);L(g,'#000',17,[[0,372],[620,372]]);g.globalCompositeOperation='source-atop';for(let i=0;i<9000;i++){g.fillStyle=R()>.5?'rgba(15,6,6,.35)':'rgba(150,95,75,.25)';g.fillRect(U(0,w),U(0,520),3,U(3,9));}});
// escudo inventado: sol nascendo atrás de um mandacaru
T('escudo',768,900,(g,w,h)=>{const f=(k,c)=>{g.save();g.translate(384,430);g.scale(k,k);g.beginPath();g.moveTo(-300,-350);g.quadraticCurveTo(0,-420,300,-350);g.lineTo(300,60);g.quadraticCurveTo(280,300,0,430);g.quadraticCurveTo(-280,300,-300,60);g.closePath();g.fillStyle=c;g.fill();g.restore();};
 f(1,'#0c5a2c');f(.92,'#f6e7b0');f(.86,'#0f6b37');g.save();g.beginPath();g.rect(0,240,w,h);g.clip();
 g.fillStyle='#f7a21b';for(let i=0;i<=8;i++){const a=Math.PI+i/8*Math.PI;g.save();g.translate(384,565);g.rotate(a);g.fillRect(205,-13,60,26);g.restore();}g.beginPath();g.arc(384,565,180,Math.PI,0);g.fill();g.restore();
 L(g,'#0a3b20',62,[[384,700],[384,360]]);L(g,'#0a3b20',46,[[384,590],[270,590],[270,460]]);L(g,'#0a3b20',46,[[384,540],[498,540],[498,420]]);
 g.save();g.translate(384,430);g.scale(.86,.86);g.beginPath();g.moveTo(-300,-350);g.quadraticCurveTo(0,-420,300,-350);g.lineTo(300,60);g.quadraticCurveTo(280,300,0,430);g.quadraticCurveTo(-280,300,-300,60);g.closePath();g.clip();g.fillStyle='#c4572a';g.fillRect(-400,235,800,400);g.restore();
 g.fillStyle='#f6e7b0';g.font='900 150px Arial Black, Arial';g.textAlign='center';g.fillText('BSL',384,218);});
T('bandeira',300,220,(g,w,h)=>{g.fillStyle='#0b7a35';g.fillRect(0,0,w,h);g.fillStyle='#f5c81a';g.beginPath();g.moveTo(150,18);g.lineTo(282,110);g.lineTo(150,202);g.lineTo(18,110);g.fill();g.fillStyle='#173a8c';g.beginPath();g.arc(150,110,50,0,7);g.fill();L(g,'#fff',9,[[104,104],[150,84,196,122]]);});
// olho esquerdo de quem vê: branco por fora, íris para dentro
T('olho',512,320,(g,w,h)=>{g.fillStyle='#f3f1ec';g.fillRect(0,0,w,h);g.fillStyle='#5a2f14';g.fillRect(190,0,235,h);g.fillStyle='#8a4a1c';g.fillRect(200,190,215,130);g.fillStyle='#120a07';g.fillRect(245,20,125,235);g.fillStyle='#fff';g.fillRect(350,52,58,62);const q=g.createLinearGradient(0,0,0,120);q.addColorStop(0,'rgba(20,8,4,.75)');q.addColorStop(1,'rgba(20,8,4,0)');g.fillStyle=q;g.fillRect(0,0,w,120);});
T('fios',512,512,(g,w,h)=>{g.fillStyle='#35170a';g.fillRect(0,0,w,h);for(let i=0;i<2200;i++){const x=U(0,w);L(g,['rgba(20,8,4,.5)','rgba(112,54,24,.5)','rgba(60,28,14,.5)'][i%3],U(1.5,6),[[x,-10],[x+U(-14,14),h/2,x+U(-6,6),h+10]]);}});
return out;});
for(const k in r)fs.writeFileSync(path.join(S,k+'.png'),Buffer.from(r[k].split(',')[1],'base64'));
await p.setViewportSize({width:1500,height:900});await p.setContent('<body style="margin:0;background:#c07a50">'+Object.values(r).map(u=>`<img src="${u}" height=290 style="margin:3px">`).join(''));await p.waitForTimeout(300);await p.screenshot({path:path.join(S,'todas.jpg'),type:'jpeg'});
await b.close();})();
