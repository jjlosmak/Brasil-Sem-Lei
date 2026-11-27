'use strict';
// ===================== TEXTURAS EXTRAS: estampas, skins desenhadas, pinturas, interiores =====================
function canvasTex(w,h,draw,smooth){const c=makeCanvas(w,h),g=c.getContext('2d');draw(g,w,h);const t=smooth?new THREE.CanvasTexture(c):toTex(c);if(smooth)t.anisotropy=4;return t;}
// desenha arte em pixels a partir de linhas de texto; cada letra é uma cor
function pixArt(g,rows,x0,y0,pal){rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const ch=r[x];if(ch!=='.'&&pal[ch]){g.fillStyle=pal[ch];g.fillRect(x0+x,y0+y,1,1);}}});}
const shade=(C,k)=>[C[0]*k,C[1]*k,C[2]*k];

// ---------- estampas de roupa (geradas com a cor da camisa) ----------
const PATTERNS={liso:'Lisa',listras:'Listrada',xadrez:'Xadrez',camuflado:'Camuflada',bolinhas:'Bolinhas',flores:'Florida',moletom:'Moletom',caveira:'Caveira',raio:'Raio',coracao:'Coração',dez:'Camisa 10',bloco:'Logo Bloco'};
const FRONT_PRINTS={caveira:1,raio:1,coracao:1,dez:1,bloco:1,moletom:1};
const PRINT_ART={
  caveira:{rows:['..KKKK..','.KKKKKK.','KK.KK.KK','KK.KK.KK','KKKKKKKK','.KKKKKK.','..K.K.K.','..KKKKK.'],pal:{K:'#f2f2f2'}},
  raio:{rows:['....YY..','...YY...','..YY....','.YYYYY..','...YY...','..YY....','.YY.....','YY......'],pal:{Y:'#ffd21a'}},
  coracao:{rows:['........','.RR..RR.','RRRRRRRR','RRRRRRRR','.RRRRRR.','..RRRR..','...RR...','........'],pal:{R:'#e0222a'}},
  dez:{rows:['.W..WWW.','WW..W.W.','.W..W.W.','.W..W.W.','.W..W.W.','.W..W.W.','WWW.WWW.','........'],pal:{W:'#ffffff'}},
  bloco:{rows:['OOOOOOOO','O.OO.OOO','OO..OO.O','OOOOOOOO','KKKKKKKK','K.K.K.KK','KKKKKKKK','........'],pal:{O:'#ffb347',K:'#222'}},
};
const clothCache={};
function clothMat(pat,col,front){pat=pat||'liso';const key=pat+'|'+col+'|'+(front?1:0);if(clothCache[key])return clothCache[key];
  const c=makeCanvas(16,16),g=c.getContext('2d'),C=hex2rgb(col);noiseRect(g,0,0,16,16,C,0.06);
  if(pat==='listras')for(let y=0;y<16;y+=4)noiseRect(g,0,y,16,2,shade(C,0.45),0.08);
  else if(pat==='xadrez'){for(let i=0;i<16;i+=8){noiseRect(g,i,0,3,16,shade(C,0.55),0.05);noiseRect(g,0,i,16,3,shade(C,0.55),0.05);}for(let i=0;i<16;i+=8)for(let j=0;j<16;j+=8)noiseRect(g,i,j,3,3,shade(C,0.3),0.05);for(let i=5;i<16;i+=8){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(i,0,1,16);g.fillRect(0,i,16,1);}}
  else if(pat==='camuflado'){for(let i=0;i<14;i++)noiseRect(g,Math.random()*14|0,Math.random()*14|0,3,2,shade(C,[0.5,0.75,1.3][i%3]),0.08);}
  else if(pat==='bolinhas'){g.fillStyle='rgba(255,255,255,.9)';for(let y=1;y<16;y+=4)for(let x=(y%8===1?1:3);x<16;x+=4)g.fillRect(x,y,2,2);}
  else if(pat==='flores'){const fl=['#ff5aa5','#ffe14d','#ff7a2e','#ffffff'];for(let i=0;i<7;i++){const x=Math.random()*13|0,y=Math.random()*13|0,f=fl[i%4];g.fillStyle=f;g.fillRect(x+1,y,1,1);g.fillRect(x,y+1,3,1);g.fillRect(x+1,y+2,1,1);g.fillStyle='#ffd21a';g.fillRect(x+1,y+1,1,1);g.fillStyle='#2e8b3a';g.fillRect(x+3,y+2,1,1);}}
  else if(pat==='moletom'){noiseRect(g,0,13,16,3,shade(C,0.75),0.05);if(front){noiseRect(g,4,9,8,4,shade(C,0.8),0.05);g.fillStyle='#eee';g.fillRect(6,1,1,4);g.fillRect(9,1,1,4);}}
  if(front&&PRINT_ART[pat]){const a=PRINT_ART[pat];pixArt(g,a.rows,4,4,a.pal);}
  return clothCache[key]=new THREE.MeshLambertMaterial({map:toTex(c)});}

// ---------- skins desenhadas para armas ----------
TEX.sk_chamas=canvasTex(16,16,(g)=>{noiseRect(g,0,0,16,16,[25,20,20],0.2);for(let x=0;x<16;x++){const h=4+Math.floor(Math.abs(Math.sin(x*1.3))*8);noiseRect(g,x,16-h,1,h,[255,120,20],0.15);noiseRect(g,x,16-Math.floor(h*0.55),1,Math.floor(h*0.55),[255,220,60],0.1);}});
TEX.sk_tigre=canvasTex(16,16,(g)=>{noiseRect(g,0,0,16,16,[235,130,30],0.12);for(let i=0;i<16;i+=4){for(let y=0;y<16;y++){const x=(i+Math.floor(Math.sin(y*0.7+i)*2)+16)%16;noiseRect(g,x,y,2,1,[25,20,15],0.2);}}});
TEX.sk_onca=canvasTex(16,16,(g)=>{noiseRect(g,0,0,16,16,[225,180,80],0.1);for(let i=0;i<9;i++){const x=Math.random()*13|0,y=Math.random()*13|0;g.fillStyle='#3a2410';g.fillRect(x,y,3,1);g.fillRect(x,y+2,3,1);g.fillRect(x,y,1,3);g.fillRect(x+2,y,1,3);g.fillStyle='#8a5a20';g.fillRect(x+1,y+1,1,1);}});
TEX.sk_galaxia=canvasTex(16,16,(g)=>{noiseRect(g,0,0,16,16,[40,20,70],0.35);for(let i=0;i<6;i++)noiseRect(g,Math.random()*12|0,Math.random()*12|0,4,2,[120,40,160],0.3);for(let i=0;i<14;i++){g.fillStyle=Math.random()<.5?'#fff':'#9ff';g.fillRect(Math.random()*16|0,Math.random()*16|0,1,1);}});
TEX.sk_grafite=canvasTex(16,16,(g)=>{noiseRect(g,0,0,16,16,[30,30,34],0.1);const cs=['#ff3e8a','#2ef0ff','#ffe600','#7cff3a','#ff7a1a'];for(let i=0;i<9;i++){g.fillStyle=cs[i%5];const x=Math.random()*14|0,y=Math.random()*14|0;g.fillRect(x,y,3,1);g.fillRect(x+1,y+1,2,1);g.fillRect(x+2,y+2,1,2);}});
TEX.sk_carbono=canvasTex(8,8,(g)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const a=((x>>1)+(y>>1))%2;px(g,x,y,a?[55,55,60]:[25,25,28],0.1);}});
TEX.sk_arcoiris=canvasTex(16,16,(g)=>{const cs=['#ff3b3b','#ff9a1f','#ffe81a','#3bdc4a','#2aa8ff','#8a4bff'];for(let x=0;x<16;x++){g.fillStyle=cs[Math.floor(x/16*6)];g.fillRect(x,0,1,16);}g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,2,16,1);});
TEX.sk_dinheiro=canvasTex(16,16,(g)=>{noiseRect(g,0,0,16,16,[90,160,80],0.1);g.fillStyle='#2f5a28';for(let i=0;i<16;i+=8){g.fillRect(i+2,3,2,1);g.fillRect(i+1,4,1,2);g.fillRect(i+2,6,2,1);g.fillRect(i+4,7,1,2);g.fillRect(i+2,9,2,1);g.fillRect(i+3,2,1,9);}});

// ---------- pinturas desenhadas para carros (geradas com a cor do carro) ----------
const LIVERIES={null:'Sem desenho',listras:'Listras de corrida',chamas:'Chamas',xadrez:'Bandeira quadriculada',camo:'Camuflado',bolinhas:'Bolinhas',raios:'Raios'};
const liveryCache={};
function liveryMat(col,liv){if(!liv||liv==='null')return M(col);const key=col+'|'+liv;if(liveryCache[key])return liveryCache[key];
  const c=makeCanvas(16,16),g=c.getContext('2d'),C=hex2rgb(col);noiseRect(g,0,0,16,16,C,0.08);
  if(liv==='listras'){noiseRect(g,5,0,2,16,[245,245,245],0.03);noiseRect(g,9,0,2,16,[245,245,245],0.03);}
  else if(liv==='chamas'){for(let y=0;y<16;y++){const w=4+Math.floor(Math.abs(Math.sin(y*0.9))*7);noiseRect(g,0,y,w,1,[255,120,20],0.12);noiseRect(g,0,y,Math.floor(w*0.5),1,[255,220,60],0.1);}}
  else if(liv==='xadrez'){for(let y=0;y<16;y+=2)for(let x=0;x<16;x+=2)if(((x+y)/2)%2===0)noiseRect(g,x,y,2,2,[25,25,25],0.05);else noiseRect(g,x,y,2,2,[240,240,240],0.03);}
  else if(liv==='camo'){for(let i=0;i<16;i++)noiseRect(g,Math.random()*14|0,Math.random()*14|0,3,2,mpick([[60,70,40],[110,100,70],[40,45,30],[140,130,90]]),0.08);}
  else if(liv==='bolinhas'){g.fillStyle='#fff';for(let y=1;y<16;y+=5)for(let x=(y%10===1?1:3);x<16;x+=5)g.fillRect(x,y,2,2);}
  else if(liv==='raios'){g.fillStyle='#ffe600';pixArt(g,['...Y....','..YY....','.YYYYY..','...YY...','..YY....','.Y......'],2,4,{Y:'#ffe600'});pixArt(g,['...Y....','..YY....','.YYYYY..','...YY...','..YY....','.Y......'],9,6,{Y:'#ffe600'});}
  return liveryCache[key]=new THREE.MeshLambertMaterial({map:toTex(c)});}

// ---------- interiores ----------
TEX.f_wood=noiseTex(16,[150,100,60],0.12,(g,n)=>{g.fillStyle='rgba(60,35,15,.5)';for(let y=0;y<n;y+=4)g.fillRect(0,y,n,1);for(let y=0;y<n;y+=4)g.fillRect((y*5)%n,y,1,4);});
TEX.f_tiles=noiseTex(16,[240,240,240],0.04,(g,n)=>{for(let y=0;y<n;y+=8)for(let x=0;x<n;x+=8)if(((x+y)/8)%2)noiseRect(g,x,y,8,8,[30,30,34],0.08);});
TEX.f_carpet=noiseTex(16,[150,25,35],0.12,(g,n)=>{g.fillStyle='rgba(230,190,90,.7)';g.fillRect(0,0,n,1);g.fillRect(0,0,1,n);g.fillRect(7,7,2,2);});
TEX.f_marble=noiseTex(16,[232,228,220],0.05,(g,n)=>{g.fillStyle='rgba(150,140,130,.4)';for(let i=0;i<5;i++){let x=Math.random()*n|0,y=0;while(y<n){g.fillRect(x,y,1,1);x=(x+(Math.random()<.5?1:-1)+n)%n;y++;}}g.fillStyle='rgba(90,80,70,.25)';g.fillRect(0,0,n,1);g.fillRect(0,0,1,n);});
TEX.f_concrete=noiseTex(16,[120,120,124],0.18);
TEX.w_paper=noiseTex(16,[214,196,160],0.05,(g,n)=>{g.fillStyle='rgba(150,90,60,.35)';for(let x=0;x<n;x+=4)g.fillRect(x,0,1,n);});
TEX.w_paper2=noiseTex(16,[120,160,150],0.05,(g,n)=>{g.fillStyle='rgba(255,255,255,.25)';for(let y=2;y<n;y+=6)for(let x=2;x<n;x+=6){g.fillRect(x,y,2,1);g.fillRect(x+1,y-1,1,3);}});
TEX.w_brick=noiseTex(16,[150,72,54],0.18,(g,n)=>{g.fillStyle='rgba(220,210,190,.6)';for(let y=0;y<n;y+=4){g.fillRect(0,y,n,1);for(let x=(y%8?0:4);x<n;x+=8)g.fillRect(x,y,1,4);}});
TEX.w_white=noiseTex(16,[236,234,228],0.04);
TEX.w_kitchen=noiseTex(16,[240,240,236],0.03,(g,n)=>{g.fillStyle='rgba(120,160,190,.5)';for(let i=0;i<n;i+=4){g.fillRect(i,0,1,n);g.fillRect(0,i,n,1);}});
TEX.w_panel=noiseTex(16,[110,70,40],0.1,(g,n)=>{g.fillStyle='rgba(40,20,5,.5)';for(let x=0;x<n;x+=8)g.fillRect(x,0,1,n);g.fillStyle='rgba(255,220,160,.15)';g.fillRect(0,0,n,1);});
TEX.w_gold=noiseTex(16,[242,236,222],0.04,(g,n)=>{g.fillStyle='rgba(200,160,60,.7)';g.fillRect(0,12,n,1);g.fillRect(0,14,n,1);for(let x=2;x<n;x+=8){g.fillRect(x,3,4,1);g.fillRect(x,3,1,6);g.fillRect(x+3,3,1,6);g.fillRect(x,8,4,1);}});
TEX.paver=noiseTex(16,[168,92,70],0.12,(g,n)=>{g.fillStyle='rgba(60,30,20,.45)';for(let y=0;y<n;y+=4){g.fillRect(0,y,n,1);for(let x=(y%8?2:6);x<n;x+=8)g.fillRect(x,y,1,4);}});
MAT.paver=new THREE.MeshLambertMaterial({map:TEX.paver});
TEX.manhole=noiseTex(16,[50,50,54],0.15,(g,n)=>{g.fillStyle='rgba(120,120,120,.6)';for(let i=3;i<13;i+=3){g.fillRect(3,i,10,1);g.fillRect(i,3,1,10);}g.strokeStyle='rgba(20,20,20,.9)';g.strokeRect(1.5,1.5,13,13);});

// ---------- grafites e propagandas (texturas suaves, com texto) ----------
function graffitiTex(word,seedCol){return canvasTex(128,64,(g,w,h)=>{g.clearRect(0,0,w,h);const cs=['#ff3e8a','#2ef0ff','#ffe600','#7cff3a','#ff7a1a','#a45cff'],c1=cs[seedCol%6],c2=cs[(seedCol+2)%6];
  g.font='900 40px "Arial Black", Impact';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.lineWidth=12;g.strokeStyle='#111';g.strokeText(word,w/2,h/2);g.lineWidth=5;g.strokeStyle=c2;g.strokeText(word,w/2,h/2);g.fillStyle=c1;g.fillText(word,w/2,h/2);
  g.fillStyle=c2;for(let i=0;i<14;i++)g.fillRect(Math.random()*w,h/2+12+Math.random()*16,2,3+Math.random()*8);},true);}
const GRAFFITI=['BLOCO','LEO','ZÉ!','VULTO','R4F4','NAVALHA','CITY'].map((w,i)=>graffitiTex(w,i));
function adTex(title,sub,bg,fg){return canvasTex(256,96,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<w;i+=16)g.fillRect(i,0,8,h);
  g.fillStyle=fg;g.font='900 40px "Arial Black", Impact';g.textAlign='center';g.fillText(title,w/2,48);g.font='700 18px Arial';g.fillText(sub,w/2,78);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);},true);}
const ADS=[adTex('BLOCO COLA','O sabor quadrado!','#d0222a','#fff'),adTex('PIZZA DO ZÉ','Entrega em 30 min','#f2c230','#5a1a00'),adTex('RÁDIO 98','A rádio da cidade','#2a3a9a','#ffe600'),
  adTex('OFICINA TURBO','Seu carro voando','#e67e22','#111'),adTex('SUPER BURGER','Duplo bacon!','#2e8b3a','#fff'),adTex('BLOCO WEAR','Coleção nova','#e84393','#fff')];
