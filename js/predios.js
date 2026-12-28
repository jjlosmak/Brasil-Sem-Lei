'use strict';
// ===================== PRÉDIOS =====================
// O desenho das fachadas e das lojas de Porto Dourado, no padrão do Bar do Zeca: 32 pixels por metro, relevo pintado e desgaste.
// Só desenha. Tamanho, posição, colisão e sorteio dos prédios continuam em js/world.js e js/beiramar.js.
//
// Uma janela ocupa 4 m x 3,5 m. Cada estilo desenha 4 x 4 janelas diferentes e o desenho se repete pela parede.
// Quais janelas acendem à noite, e o tom de cada prédio, saem da posição dele: dois prédios iguais não ficam iguais.
// Para mudar um estilo, edite a linha dele em ESTILOS_PREDIO.
const PREDIO={vaoX:128,vaoY:112,vaos:4,lojaX:128,lojaY:128};

// Pincel com relevo: luz de cima e da esquerda, como nos outros materiais.
function pincelPredio(g,e,R){
  const r=(x,y,w,h,cor)=>{g.fillStyle=cor;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const luz=(x,y,w,h,cor)=>{e.fillStyle=cor;e.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const tom=(c,k)=>'rgb('+c.map(v=>clamp(Math.round(v*k/4)*4,0,255)).join(',')+')';
  // Peça saliente: face, quina clara, quina escura e a sombra que ela joga na parede.
  const peca=(x,y,w,h,c,sombra=4)=>{
    if(sombra)r(x+2,y+h,w,sombra,'rgba(22,16,20,.42)');
    r(x,y,w,h,tom(c,1));
    for(let i=0;i<w*h/90;i++)r(x+R()*(w-3),y+R()*(h-1),2+R()*4,1,R()<.5?'rgba(255,255,255,.09)':'rgba(0,0,0,.11)');
    r(x,y,w,2,tom(c,1.2));r(x,y,1,h,tom(c,1.12));r(x,y+h-2,w,2,tom(c,.68));r(x+w-1,y,1,h,tom(c,.74));
  };
  // Vidro: fundo escuro, reflexo do céu em degraus e, às vezes, cortina ou persiana.
  const vidro=(x,y,w,h,c=[52,80,100],enfeite=true)=>{
    r(x,y,w,h,tom(c,.62));
    for(let j=0;j<h;j+=4)r(x,y+j,w,4,tom(c,1.18-.62*j/h));
    luz(x,y,w,h,'#c98f4e');luz(x,y,w,Math.min(4,h),'#8a5a30');
    const de=-h*.5+R()*w*.6,lg=4+w*.16;
    for(let j=0;j<h;j+=2){const a=x+de+(h-j)*.7,b=a+lg,p=Math.max(x,a),q=Math.min(x+w,b);if(q>p)r(p,y+j,q-p,2,'rgba(196,222,232,.24)');const p2=Math.max(x,b+3),q2=Math.min(x+w,b+6);if(q2>p2)r(p2,y+j,q2-p2,2,'rgba(196,222,232,.2)');}
    const k=enfeite?R():1;
    if(k<.3){const cw=Math.round(w*(.16+R()*.14)),cor=[[214,196,164],[176,190,196],[190,140,120]][R()*3|0];
      for(const s of [0,1])for(let i=0;i<cw;i++){const X=s?x+w-1-i:x+i;r(X,y+1,1,h-2,tom(cor,i%4===3?.66:.94));luz(X,y+1,1,h-2,i%4===3?'#a5652f':'#f0b566');}}
    else if(k<.48){const ph=Math.round(h*(.25+R()*.5));for(let j=0;j<ph;j+=3){r(x,y+j,w,2,'#c4c0b4');r(x,y+j+2,w,1,'#6d6c68');luz(x,y+j,w,2,'#e7b46c');luz(x,y+j+2,w,1,'#7d5328');}}
    else if(k<.6){luz(x+w*.3,y+h*.45,w*.34,h*.55,'#7a4d28');luz(x+w*.42,y+h*.25,w*.12,h*.2,'#ffe3a4');}
    r(x,y,w,2,'rgba(8,12,18,.6)');r(x,y,2,h,'rgba(8,12,18,.45)');r(x,y+h-1,w,1,'rgba(210,228,232,.3)');
  };
  const caixilho=(x,y,w,h,c,folhas=2,alto=0)=>{// moldura metálica com montantes
    r(x,y,w,3,tom(c,1.15));r(x,y+h-3,w,3,tom(c,.7));r(x,y,3,h,tom(c,1.05));r(x+w-3,y,3,h,tom(c,.8));
    for(let i=1;i<folhas;i++){const X=x+w*i/folhas-1;r(X,y,3,h,tom(c,.95));r(X+2,y+3,1,h-6,tom(c,.6));}
    if(alto){r(x,y+alto,w,3,tom(c,1));r(x,y+alto+2,w,1,tom(c,.6));}
  };
  // Sujeira que a chuva deixa embaixo de peitoril e laje.
  const escorrido=(x,y,w,alt)=>{for(let i=0;i<w/6;i++){const X=x+R()*w,h=alt*(.25+R()*.75);r(X,y,1+R()*2,h,'rgba(50,40,34,.13)');r(X,y,1,h*.6,'rgba(50,40,34,.12)');}};
  const ar=(x,y)=>{// caixa de ar-condicionado
    peca(x,y,26,18,[214,212,202],5);for(let i=0;i<5;i++)r(x+4,y+4+i*2.4,13,1,'#85868a');r(x+19,y+5,4,4,'#77787c');r(x+20,y+18,1,16,'rgba(60,50,44,.35)');
  };
  const plantas=(x,y,w)=>{for(let i=0;i<w/2;i++){const X=x+R()*w,h=3+R()*8;r(X,y-h,2+R()*3,h,['#3f7a34','#5a9a40','#2f5f2c'][R()*3|0]);}for(let i=0;i<w/9;i++)r(x+R()*w,y-3-R()*8,3,3,['#e0567a','#f2c14a','#efe9df'][R()*3|0]);};
  return {R,g,r,luz,tom,peca,vidro,caixilho,escorrido,ar,plantas};
}
// Parede pronta: a textura do material, tingida.
function paredePredio(g,W,H,nome,cor){
  if(nome==='tijolinho'){
    const R=sorteioMaterial(0x71b05);
    g.fillStyle='rgb('+cor.map(v=>Math.round(v*.62+58)).join(',')+')';g.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=7)for(let x=-8;x<W;x+=16){
      const X=x+(y/7%2)*8,k=.8+Math.floor(R()*6)*.075,t=v=>'rgb('+cor.map(c=>clamp(Math.round(c*v),0,255)).join(',')+')';
      g.fillStyle=t(k);g.fillRect(X+1,y+1,15,6);g.fillStyle=t(k*1.2);g.fillRect(X+1,y+1,15,1);g.fillStyle=t(k*.74);g.fillRect(X+1,y+6,15,1);
      if(x<0){g.fillStyle=t(k);g.fillRect(X+W+1,y+1,15,6);}
    }
    return;
  }
  g.fillStyle=g.createPattern(texturaMaterial(nome).image,'repeat');g.fillRect(0,0,W,H);
  g.globalCompositeOperation='multiply';g.fillStyle='rgb('+cor.join(',')+')';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
}
// Pele de vidro, usada pelos dois prédios espelhados.
function peleDeVidro(p,x,y,c,caixa){
  for(let i=0;i<4;i++){
    const X=x+i*32,k=.84+p.R()*.34;
    p.vidro(X,y,32,84,c.map(v=>v*k),p.R()<.4);
    p.r(X,y+84,32,28,p.tom(c,.44*k));p.r(X,y+84,32,2,'rgba(255,255,255,.2)');for(let j=0;j<3;j++)p.r(X+4,y+91+j*6,24,2,'rgba(0,0,0,.2)');
    p.r(X,y,2,112,p.tom(caixa,1.12));p.r(X+2,y,1,112,p.tom(caixa,.5));
  }
  p.r(x,y+82,128,3,p.tom(caixa,1.08));p.r(x,y+85,128,2,'rgba(8,14,20,.5)');p.r(x,y+109,128,3,p.tom(caixa,.86));p.r(x,y,128,3,'rgba(8,14,20,.4)');
  p.r(x,y+38,128,2,p.tom(caixa,.8));
}
// parede, cor; acesas: quantas janelas acendem à noite; colunas: janelas por vão; desenho(pincel,x,y): um vão, de cima para baixo.
const ESTILOS_PREDIO=[
  {nome:'residencial bege',parede:'reboco',cor:[222,202,166],acesas:.34,colunas:1,desenho(p,x,y){
    p.peca(x,y+100,128,12,[190,166,128],0);p.r(x,y,128,5,'rgba(30,20,20,.3)');p.escorrido(x,y+3,128,34);
    p.peca(x+22,y+16,84,60,[242,230,204],5);p.vidro(x+28,y+22,72,48);p.caixilho(x+27,y+21,74,50,[116,102,82],3);
    p.peca(x+18,y+74,92,7,[206,188,156],5);p.escorrido(x+22,y+86,80,14);if(p.R()<.38)p.ar(x+(p.R()<.5?26:76),y+81);}},
  {nome:'tijolinho',parede:'tijolinho',cor:[164,74,54],acesas:.3,colunas:1,desenho(p,x,y){
    p.r(x,y+104,128,8,p.tom([206,190,166],1));p.r(x,y+104,128,2,'#efe2cb');p.r(x,y+110,128,2,'#6d5a4c');p.r(x,y,128,4,'rgba(25,12,12,.36)');
    p.peca(x+30,y+10,68,11,[222,208,184],0);p.r(x+58,y+8,12,14,p.tom([236,224,202],1));
    p.vidro(x+34,y+21,60,64,[46,66,88]);p.caixilho(x+33,y+20,62,66,[236,230,216],2,30);p.r(x+34,y+21,60,4,'rgba(10,8,12,.5)');
    p.peca(x+28,y+84,72,8,[222,208,184],5);if(p.R()<.4)p.plantas(x+34,y+85,58);}},
  {nome:'espelhado azul',parede:'concreto',cor:[92,120,146],acesas:.3,colunas:4,desenho(p,x,y){peleDeVidro(p,x,y,[86,136,176],[200,212,220]);}},
  {nome:'faixas brancas',parede:'reboco',cor:[240,236,226],acesas:.28,colunas:2,desenho(p,x,y){
    p.escorrido(x,y+88,128,22);p.r(x,y+26,128,62,'#4d555c');
    for(let i=0;i<2;i++){p.vidro(x+i*64+3,y+31,58,52,[78,110,138]);p.r(x+i*64,y+29,3,56,'#c9ced2');p.r(x+i*64+61,y+29,3,56,'#7f878d');}
    p.peca(x,y+20,128,10,[250,247,240],7);p.peca(x,y+84,128,8,[212,206,194],5);
    for(let i=0;i<3;i++)p.r(x,y+39+i*6,128,2,i%2?'rgba(226,230,232,.55)':'rgba(238,240,240,.7)');
    if(p.R()<.25)p.ar(x+20+p.R()*70,y+90);}},
  {nome:'grafite',parede:'concreto',cor:[106,110,128],acesas:.36,colunas:2,desenho(p,x,y){
    p.r(x,y+102,128,10,p.tom([52,54,64],1));p.r(x,y+102,128,2,'#8a8f9e');
    for(let i=0;i<2;i++){const X=x+i*64;p.r(X+8,y+10,46,86,'#24272f');p.vidro(X+11,y+13,40,80,[88,122,152]);p.caixilho(X+10,y+12,42,82,[62,66,78],1,56);
      p.peca(X+56,y,9,112,[132,136,152],0);p.r(X+65,y,4,112,'rgba(10,10,18,.35)');}
    if(p.R()<.3){p.r(x+12,y+72,38,3,'#c9a24e');p.plantas(x+13,y+72,34);}}},
  {nome:'areia com venezianas',parede:'reboco',cor:[214,168,108],acesas:.34,colunas:1,desenho(p,x,y){
    p.peca(x,y+102,128,10,[238,216,172],0);p.r(x,y,128,5,'rgba(40,20,14,.3)');p.escorrido(x,y+4,128,30);
    const v=[[64,110,92],[122,76,46],[64,110,92],[70,96,124]][p.R()*4|0];
    p.vidro(x+40,y+20,48,58,[56,76,94]);p.caixilho(x+39,y+19,50,60,[236,222,192],2);
    for(const X of [x+15,x+89]){p.peca(X,y+18,24,62,v,4);for(let j=24;j<76;j+=5){p.r(X+4,y+j,16,2,p.tom(v,1.26));p.r(X+4,y+j+2,16,2,p.tom(v,.56));}}
    p.peca(x+12,y+79,104,8,[238,216,172],5);
    if(p.R()<.45){p.peca(x+38,y+71,52,10,[150,84,56],3);p.plantas(x+40,y+72,46);}}},
  {nome:'varandas rosa',parede:'reboco',cor:[250,176,180],acesas:.36,colunas:1,desenho(p,x,y){
    p.r(x,y,128,7,'rgba(50,20,30,.34)');p.r(x+14,y+7,100,93,'#c08088');p.r(x+14,y+7,100,8,'rgba(20,8,16,.45)');
    p.vidro(x+32,y+20,64,80,[74,100,122]);p.caixilho(x+31,y+19,66,82,[246,242,232],2);
    const k=p.R();if(k<.3)for(let i=0;i<5;i++)p.r(x+20+i*17,y+34,12,16+p.R()*12,['#e9e4d6','#4f86b8','#d0574c','#e6b84a','#5d9a6a'][i]);// roupa no varal
    p.peca(x+4,y+60,120,5,[250,246,238],0);
    for(let X=x+7;X<x+122;X+=7){p.r(X,y+65,2,34,'#f2ede2');p.r(X+2,y+65,1,34,'#7c5f66');}
    if(k>.55)p.plantas(x+12+p.R()*60,y+98,34);
    p.peca(x,y+98,128,14,[250,240,232],0);}},
  {nome:'espelhado verde',parede:'concreto',cor:[70,120,104],acesas:.3,colunas:4,desenho(p,x,y){peleDeVidro(p,x,y,[78,156,134],[206,226,214]);}},
  {nome:'dourado',parede:'pedra',cor:[232,218,186],acesas:.34,colunas:1,desenho(p,x,y){
    p.r(x,y,128,4,'rgba(40,30,20,.34)');
    for(const X of [x+4,x+108]){p.peca(X,y,16,112,[198,154,72],0);p.r(X+6,y,2,112,'#6e4c1c');p.r(X+8,y,2,112,'#f0cf86');}
    p.peca(x+32,y+10,64,88,[150,112,48],5);p.vidro(x+37,y+15,54,78,[60,76,96]);p.caixilho(x+36,y+14,56,80,[214,172,88],2,24);
    p.peca(x+28,y+96,72,9,[214,172,88],4);for(let i=0;i<4;i++)p.r(x+50+i*7,y+99,4,4,'#7a5620');}}
];
// Lojas do térreo: quatro a cada 16 m de parede. O toldo de verdade fica a 3,2 m do chão, e o letreiro logo abaixo dele.
const LOJAS_PREDIO=[
  {parede:'reboco',cor:[224,210,180],lojas:[['PADARIA',[178,62,44],'pao'],['FARMÁCIA',[40,120,176],'vitrine'],['CHAVEIRO',[206,150,40],'porta'],['FLORES',[70,130,78],'verde']]},
  {parede:'concreto',cor:[150,154,168],lojas:[['CELULARES',[44,96,170],'vitrine'],['ÓTICA',[34,132,136],'vitrine'],['LAVANDERIA',[70,100,150],'maquinas'],['GRÁFICA',[196,72,60],'porta']]},
  {parede:'tijolinho',cor:[176,98,68],lojas:[['LANCHES',[190,52,40],'pao'],['PET SHOP',[72,142,80],'vitrine'],['BAZAR',[214,120,40],'porta'],['LIVROS',[92,66,120],'livros']]},
  {parede:'reboco',cor:[240,234,222],lojas:[['AÇAÍ',[96,50,128],'pao'],['MODAS',[196,72,110],'roupa'],['FRUTAS',[84,138,52],'verde'],['CAFÉ',[116,74,46],'pao']]}
];
function desenharLoja(p,x,[nome,cor,tipo],escura){
  const H=PREDIO.lojaY,moldura=escura?[62,64,74]:[96,72,54];
  p.r(x,H-14,128,14,p.tom([112,104,98],1));p.r(x,H-14,128,2,p.tom([164,154,144],1));for(let i=0;i<30;i++)p.r(x+p.R()*126,H-12+p.R()*10,2+p.R()*3,1,'rgba(20,16,14,.25)');
  // letreiro
  p.r(x,20,128,11,'rgba(20,14,16,.32)');
  p.peca(x+5,31,118,19,cor,3);p.r(x+7,33,114,1,'rgba(255,255,255,.35)');p.luz(x+5,31,118,19,'rgb('+cor.map(v=>Math.round(v*.34)).join(',')+')');
  p.letra(nome,x+64,41);
  if(tipo==='porta'){// de enrolar, fechada pela metade
    p.peca(x+8,53,112,75,moldura,0);p.r(x+12,57,104,71,'#241f1e');
    const alto=p.R()<.5?71:20;if(alto<71){p.luz(x+12,77,104,51,'#a66e36');for(let i=0;i<4;i++){p.r(x+16,87+i*11,96,2,'#7a5a3c');for(let k=0;k<13;k++){const h=4+p.R()*4;p.r(x+17+k*7,87+i*11-h,5,h,['#c44a3c','#e0b04a','#4b86a8','#7aa055','#d8d2c2'][p.R()*5|0]);}}}
    for(let j=0;j<alto;j+=5){p.r(x+12,57+j,104,3,p.tom([164,166,166],1.04));p.r(x+12,57+j,104,1,'#dadcd8');p.r(x+12,60+j,104,2,'#6b6d70');}
    for(let i=0;i<26;i++)p.r(x+14+p.R()*98,57+alto-3-p.R()*Math.min(26,alto-6),1+p.R()*3,1+p.R()*3,'rgba(122,74,42,.4)');
    p.r(x+56,53+alto,16,4,'#33343a');return;
  }
  // porta de vidro de um lado, vitrine do outro
  const px=x+(p.R()<.5?8:84),vx=px===x+8?x+48:x+8;
  p.peca(px,53,36,75,moldura,0);p.vidro(px+4,57,28,67,[64,86,96],false);p.r(px+4,72,28,3,p.tom(moldura,1.1));p.r(px+26,88,3,14,'#e0c884');p.r(px+7,79,16,8,'#efe8d6');p.r(px+9,82,12,2,'#b8443a');
  p.peca(vx,53,72,61,moldura,3);p.vidro(vx+4,57,64,53,[92,104,100],false);p.r(vx+4,57,64,53,'rgba(236,190,120,.3)');
  p.luz(vx+4,57,64,53,'#d39a55');p.luz(vx+4,57,64,4,'#ffe2a6');
  const coisa=(X,Y,w,h,c)=>{p.r(X,Y,w,h,c);p.r(X,Y,w,1,'rgba(255,255,255,.35)');p.r(X,Y+h-1,w,1,'rgba(0,0,0,.35)');p.luz(X,Y,w,h,c);};
  const cores=['#c8483c','#e8b648','#3f7fae','#6d9f50','#e9e2d0','#8b5aa0','#d9783a'],sorte=()=>cores[p.R()*cores.length|0];
  if(tipo==='roupa')for(let i=0;i<4;i++){const X=vx+8+i*15,c=sorte();coisa(X+3,62,5,5,'#d9b28c');coisa(X,67,11,18,c);coisa(X+1,85,4,20,'#39445c');coisa(X+6,85,4,20,'#39445c');}
  else if(tipo==='maquinas')for(let i=0;i<3;i++)for(let j=0;j<2;j++){const X=vx+7+i*20,Y=60+j*25;coisa(X,Y,18,23,'#dfe4e4');p.r(X+4,Y+8,10,10,'#39505e');p.r(X+6,Y+10,4,4,'#9cc0cc');p.r(X+3,Y+3,4,2,'#d05040');}
  else for(let j=0;j<3;j++){
    const Y=73+j*17;p.r(vx+4,Y,64,3,'#73502f');p.r(vx+4,Y,64,1,'#b98a56');
    for(let X=vx+6;X<vx+62;){const w=tipo==='livros'?3+p.R()*2|0:tipo==='pao'?8+p.R()*5|0:5+p.R()*6|0,h=tipo==='livros'?10+p.R()*5|0:tipo==='pao'?5+p.R()*3|0:6+p.R()*8|0;
      coisa(X,Y-h,w,h,tipo==='pao'?['#c98a45','#e0ae62','#a9652f','#e9d3a2'][p.R()*4|0]:tipo==='verde'?['#6aa03c','#e08a32','#cf4a3a','#e8c545','#3f7a38'][p.R()*5|0]:sorte());X+=w+(tipo==='livros'?1:3);}
  }
  p.r(vx+4,57,64,53,'rgba(170,200,206,.12)');for(let j=0;j<53;j+=2)p.r(vx+10+(53-j)*.6,57+j,7,2,'rgba(230,244,246,.16)');
  if(tipo==='verde')p.plantas(vx+2,114,68);
}
function texturasPredio(W,H,pintar,semente){
  const c=makeCanvas(W,H),g=c.getContext('2d'),l=makeCanvas(W,H),e=l.getContext('2d');
  e.fillStyle='#000';e.fillRect(0,0,W,H);
  const p=pincelPredio(g,e,sorteioMaterial(semente));
  p.letra=(t,x,y)=>{for(const [q,cor] of [[g,'#fff6e2'],[e,'#ffe9bd']]){q.fillStyle=cor;q.font='900 15px "Arial Black", Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(t,x,y,108);}};
  pintar(g,p);
  // A luz das janelas não precisa da resolução da parede.
  const m=makeCanvas(W/2,H/2);m.getContext('2d').drawImage(l,0,0,W/2,H/2);
  const t=toTex(c),lt=toTex(m);t.anisotropy=8;return [t,lt];
}
// acesas: fração de janelas acesas. colunas e linhas: quantas janelas cabem no desenho, para sortear cada uma.
function materialPredio([map,emissiveMap],{acesas=1,colunas=1,linhas=1,intensidade}){
  const m=new THREE.MeshLambertMaterial({map,emissiveMap,emissive:0xffffff,emissiveIntensity:intensidade});
  m.name='Bloco: prédio';
  const uniforms={manchaPredio:{value:null},janelasPredio:{value:new THREE.Vector3(colunas,linhas,acesas)}};
  m.onBeforeCompile=shader=>{
    uniforms.manchaPredio.value=texturaMancha();Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying float vPredio;\n'+shader.vertexShader.replace(/}\s*$/,`
      #ifdef PORTO_ANCORA
        vec2 lugarPredio=portoAnchor;
      #else
        vec2 lugarPredio=modelMatrix[3].xz;
      #endif
      vPredio=floor(mod(lugarPredio.x*1.37+lugarPredio.y*2.11,64.0));}`);
    shader.fragmentShader='varying float vPredio;uniform sampler2D manchaPredio;uniform vec3 janelasPredio;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
      float predio=floor(vPredio+0.5);
      diffuseColor.rgb*=1.1+(texture2D(manchaPredio,vUv*0.17+predio*0.071).r-0.5)*0.34;
      diffuseColor.rgb*=vec3(1.0)+(vec3(fract(predio*0.37),fract(predio*0.61),fract(predio*0.83))-0.5)*0.13+(fract(predio*0.29)-0.5)*0.14;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float sorteJanela=fract(sin(dot(floor(vUv*janelasPredio.xy)+predio*vec2(3.0,7.0),vec2(12.9898,78.233)))*43758.5453);
      totalEmissiveRadiance*=step(sorteJanela,janelasPredio.z)*(0.6+0.6*fract(sorteJanela*37.0));`);
  };
  m.customProgramCacheKey=()=>'predio'+chaveTrechos;
  return m;
}
function fachadaPredio(estilo,i){return vilaVisualOnly(()=>{
  const n=PREDIO.vaos,W=n*PREDIO.vaoX,H=n*PREDIO.vaoY;
  const t=texturasPredio(W,H,(g,p)=>{
    paredePredio(g,W,H,estilo.parede,estilo.cor);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)estilo.desenho(p,x*PREDIO.vaoX,y*PREDIO.vaoY);
  },0x3f10+i*977);
  for(const x of t)x.repeat.set(2,2);// a parede de 32 m x 28 m recebe o desenho duas vezes em cada sentido
  return materialPredio(t,{acesas:estilo.acesas,colunas:n*estilo.colunas,linhas:n,intensidade:.85});
});}
function fachadaLoja(def,i){return vilaVisualOnly(()=>{
  const W=4*PREDIO.lojaX,H=PREDIO.lojaY;
  const t=texturasPredio(W,H,(g,p)=>{paredePredio(g,W,H,def.parede,def.cor);def.lojas.forEach((l,k)=>desenharLoja(p,k*PREDIO.lojaX,l,def.parede==='concreto'));},0x91c5+i*1301);
  for(const x of t){x.repeat.set(.25,1);x.wrapT=THREE.ClampToEdgeWrapping;}
  return materialPredio(t,{intensidade:.8});
});}

// ---------- lojas com letreiro próprio, hospital e mansão ----------
// Vidraça de prédio especial, com caixilho, em metros.
const vidracasPredio=new Map();
function vidracaPredio(w,h){
  const k=w+'x'+h;
  if(!vidracasPredio.has(k))vidracasPredio.set(k,vilaVisualOnly(()=>{
    const W=Math.round(w*32),H=Math.round(h*32);
    const [map,emissiveMap]=texturasPredio(W,H,(g,p)=>{
      p.r(0,0,W,H,'#d8d4c8');p.vidro(4,4,W-8,H-8,[92,130,150],false);
      const f=Math.max(2,Math.round(w/1.1));p.caixilho(1,1,W-2,H-2,[226,222,210],f,h>2?Math.round(H*.3):0);
      for(let i=0;i<8;i++)p.r(5,H*.45+i*3,W-10,1,'rgba(232,238,236,.28)');
    },0x5d11+W*7+H);
    const m=new THREE.MeshLambertMaterial({map,emissiveMap,emissive:0xffffff,emissiveIntensity:.35});m.name='Bloco: vidraça';return m;
  }));
  return vidracasPredio.get(k);
}
// Interior que aparece atrás da vitrine das lojas grandes, na largura real dela.
function interiorDaLoja(tipo,cor,largura){return vilaVisualOnly(()=>{
  const W=Math.round(largura*32),H=100,c=[cor>>16,cor>>8&255,cor&255];
  const [mapa]=texturasPredio(W,H,(g,p)=>{
    const R=p.R,parede={clothes:[240,222,228],barber:[222,232,234],guns:[70,72,78],market:[238,232,212]}[tipo]||[232,226,214];
    paredePredio(g,W,H,'reboco',parede);
    for(let x=0;x<W;x+=16){const k=(x/16)%2;p.r(x,86,16,14,k?'#a39a8a':'#8d8474');p.r(x,86,16,1,'#c4baa8');p.r(x,86,1,14,'#6e6658');}
    p.r(0,0,W,6,'rgba(30,24,24,.35)');for(let x=18;x<W;x+=76){p.r(x,5,42,4,'#fffbe6');p.r(x-3,9,48,3,'rgba(255,244,200,.4)');}
    const cores=['#d9487e','#3b82b8','#ecc044','#4a9d62','#2c2c34','#f3efe4','#dd7d34','#8156a0'],sorte=()=>cores[R()*cores.length|0];
    const peca=(x,y,w,h,q)=>{p.r(x,y,w,h,q);p.r(x,y,w,1,'rgba(255,255,255,.35)');p.r(x,y,1,h,'rgba(255,255,255,.18)');p.r(x+w-1,y,1,h,'rgba(0,0,0,.28)');p.r(x,y+h-1,w,1,'rgba(0,0,0,.35)');};
    const estante=(x,w,linhas,cheia)=>{p.r(x-2,18,w+4,70,'#5f452f');p.r(x,20,w,66,'#7c5b3d');
      for(let j=0;j<linhas;j++){const y=20+(j+1)*Math.floor(66/linhas);cheia(x,y,w,Math.floor(66/linhas)-4);p.r(x-1,y-2,w+2,3,'#b98c5c');p.r(x-1,y+1,w+2,1,'#3f2c1d');}};
    for(let x=10,i=0;x<W-50;x+=tipo==='clothes'?66:74,i++){
      if(tipo==='clothes'){
        if(i%3===2){for(const s of [0,26]){const q=s?p.tom(c,1):sorte();peca(x+s+7,26,9,9,'#d8b08c');peca(x+s+3,35,17,26,q);peca(x+s,36,4,18,q);peca(x+s+19,36,4,18,q);peca(x+s+4,61,7,24,'#35425c');peca(x+s+12,61,7,24,'#35425c');p.r(x+s+2,85,19,3,'#4a4038');}}
        else for(const y of [22,56]){p.r(x,y,54,2,'#8d8f94');p.r(x,y+1,54,1,'#4b4d52');for(let k=0;k<8;k++){const h=18+R()*8|0;peca(x+2+k*6.4,y+3,6,h,sorte());p.r(x+4+k*6.4,y,1,3,'#55575c');}}
      }else if(tipo==='barber'){
        peca(x+4,18,52,34,'#8a6a48');p.vidro(x+7,21,46,28,[146,186,200],false);p.r(x+2,54,56,4,'#e8e2d6');for(let k=0;k<6;k++)peca(x+8+k*8,46,4,8,sorte());
        peca(x+18,56,26,16,'#a8242c');peca(x+20,44,22,14,'#bf3038');peca(x+14,66,34,6,'#7c1a22');p.r(x+28,72,6,12,'#9aa0a6');p.r(x+20,84,22,3,'#6b7076');
        for(let j=0;j<44;j+=6){p.r(x+62,20+j,6,3,'#e9e6dc');p.r(x+62,23+j,6,3,j%12?'#c8323a':'#2f5fa8');}
      }else if(tipo==='guns'){
        p.r(x,16,62,46,'#4a3626');for(let j=0;j<3;j++){const y=22+j*14;p.r(x+4,y,50,3,'#16181c');p.r(x+4,y,50,1,'#5c626c');p.r(x+4,y+2,14,6,'#6d4528');p.r(x+26,y+3,4,6,'#16181c');}
        peca(x-4,66,72,22,'#6b4a30');p.vidro(x,68,62,10,[120,150,160],false);for(let k=0;k<5;k++)peca(x+4+k*12,73,8,4,'#24262c');
      }else if(i%4===3){peca(x,18,56,70,'#dfe6e8');for(const s of [2,29]){p.vidro(x+s,24,25,58,[150,196,206],false);for(let j=0;j<4;j++)for(let k=0;k<4;k++)peca(x+s+2+k*6,30+j*14,5,9,sorte());}}
      else estante(x,58,4,(X,y,w,h)=>{for(let q=X+1;q<X+w-6;){const l=4+R()*5|0;peca(q,y-2-Math.min(h,7+R()*6|0),l,Math.min(h,7+R()*6|0),sorte());q+=l+1;}});
    }
    if(tipo==='market'){peca(W/2-52,2,104,15,'#c8302c');p.letra('OFERTAS',W/2,10);}
  },0x2b7+tipo.length*31+W);
  return mapa;
});}

// Caixa de prédio com um número inteiro de vãos (4 m) em cada lado: nenhuma janela e nenhum letreiro fica cortado na quina.
// larguraDoDesenho e alturaDoDesenho são as de worldBox. O tamanho da caixa não muda.
function caixaComVaos(w,h,d,larguraDoDesenho,alturaDoDesenho,comeco=0){
  const g=worldBox(w,h,d,larguraDoDesenho,alturaDoDesenho),uv=g.attributes.uv;
  for(const [k,{start,count,materialIndex}] of g.groups.entries()){
    if(materialIndex===2||materialIndex===3)continue;
    const lado=k<2?d:w,escala=Math.max(1,Math.round(lado/4))*4/lado,vistos=new Set();
    for(let i=start;i<start+count;i++){const v=g.index.getX(i);if(vistos.has(v))continue;vistos.add(v);uv.setX(v,uv.getX(v)*escala+(comeco+k)*4/larguraDoDesenho);}
  }
  return g;
}
