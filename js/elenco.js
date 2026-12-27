'use strict';
// ===================== ELENCO DETALHADO: cada personagem com nome tem a sua ficha =====================
// As peças são as de boneco.js (arte/boneco). As cores continuam vindo do visual de cada um (CAST, NPCS e RES);
// a ficha só diz o formato do rosto e do corpo e a roupa da profissão. Para mudar alguém, mude a linha dele.
// queixo: fino, quadrado, cheio, idoso · nariz: fino, largo, batata, adunco · corpo: f (feminino), c (barriga)
// cabelo, chapeu, barba: troca a peça do visual · peito e cabeca: peças a mais · pes: social, bota
// paleto e detalhe: cor da segunda roupa · detalhe2: gravata, pano e outros · saia: curta ou longa · sobr: grossura da sobrancelha
const ELENCO={
  rafael:{queixo:'quadrado',nariz:'largo',peito:['colete'],detalhe:0x1f6b3f},
  helena:{queixo:'fino',nariz:'fino',corpo:'f',cabelo:['ondas'],cabeca:['oculos','brinco'],peito:['gola','cordao'],detalhe2:0xc0392b,sobr:.6},
  augusto:{queixo:'idoso',nariz:'adunco',rugas:true,cabelo:['lateral'],camisa:0xf2f2f2,paleto:0x26262c,peito:['gravata'],detalhe2:0xb8902e,pes:'social'},
  moura:{queixo:'cheio',nariz:'batata',rugas:true,corpo:'c',cabelo:['coroa'],camisa:0x9db0c6,mangas:true,peito:['gola','gravata','coldre'],detalhe2:0x5a1f24,pes:'social',sobr:1.25},
  marta:{queixo:'idoso',nariz:'largo',rugas:true,corpo:'f',cabelo:['coque'],cabeca:['oculos','brinco'],peito:['avental'],detalhe:0xf1e6d0,saia:'longa',sobr:.7},
  gabriel:{queixo:'fino',nariz:'largo',cabelo:['cacho'],peito:['mochila'],detalhe:0x2f3b52},
  antonio:{queixo:'idoso',nariz:'batata',rugas:true,cabelo:['coroa'],peito:['macacao','pano'],detalhe2:0xb5532c,pes:'bota'},
  beto:{queixo:'quadrado',nariz:'adunco',rugas:true,corpo:'c',barba:'bigode',peito:['gola','corrente'],pes:'social'},
  vitoria:{queixo:'fino',nariz:'fino',corpo:'f',cabelo:['chanel'],camisa:0xf4f0ea,paleto:0xc0392b,peito:['perolas'],cabeca:['brinco'],detalhe2:0xf4f0ea,pes:'social',sobr:.55},
  davi:{queixo:'fino',nariz:'fino',cabeca:['oculos'],peito:['fone'],detalhe2:0x2ecc71},
  samuel:{queixo:'idoso',nariz:'adunco',rugas:true,chapeu:'couro',peito:['colete'],detalhe:0x7a4a26,pes:'bota'},
  vasconcelos:{queixo:'cheio',nariz:'batata',corpo:'c',cabelo:['lateral'],camisa:0xffffff,paleto:0x2c3e50,peito:['gravata'],detalhe2:0x2e7a3a,pes:'social'},
  capanga:{queixo:'quadrado',nariz:'largo',barba:'rala',peito:['corrente'],sobr:1.35},
  doutor:{queixo:'idoso',nariz:'fino',rugas:true,cabelo:['coroa'],camisa:0xbcd3e6,paleto:0xf7f7f7,abas:true,cabeca:['oculos_ouro'],peito:['gravata'],detalhe2:0x2b5f8f,pes:'social'},
  playboy:{queixo:'fino',nariz:'fino',peito:['gola','corrente'],pes:'social'},
  frentista:{queixo:'quadrado',nariz:'batata',peito:['gola'],pes:'bota'},
  tia:{queixo:'cheio',nariz:'largo',corpo:'f',cabelo:['ondas'],cabeca:['argola'],saia:'curta',sobr:.7},
  vizinhoDemo:{queixo:'quadrado',nariz:'largo',corpo:'c',barba:'rala',peito:['pano'],detalhe2:0xe6dcc4},
  jorge:{queixo:'quadrado',nariz:'fino',barba:'rala',peito:['macacao','pano'],detalhe2:0xd9d2c0,pes:'bota'},
  kiko:{queixo:'fino',nariz:'fino',barba:'rala',peito:['colete','corrente'],detalhe:0x1c1c20},
  bia:{queixo:'fino',nariz:'fino',corpo:'f',cabelo:['franja','rabo'],cabeca:['argola'],peito:['fone'],detalhe2:0xa45cff,sobr:.65},
  cida:{queixo:'cheio',nariz:'largo',rugas:true,corpo:'f',cabeca:['argola'],peito:['perolas'],saia:'curta',sobr:.7},
  iracema:{queixo:'cheio',nariz:'batata',corpo:'f',cabelo:['trancas'],chapeu:'palha',cabeca:['brinco'],peito:['avental'],detalhe:0xe9e2cf,sobr:.7},
  bastiao:{queixo:'idoso',nariz:'largo',rugas:true,corpo:'c',cabelo:['coroa'],chapeu:'palha',peito:['avental'],detalhe:0x3a6b3a,pes:'bota'}
};
// Moradores da Vila e do Porto (RES). Ficam à parte porque o Jorge e a Dona Cida de lá são outras pessoas.
const ELENCO_MORADORES={
  lucia:{queixo:'idoso',nariz:'fino',rugas:true,corpo:'f',cabelo:['coque'],cabeca:['oculos_ouro'],peito:['perolas'],saia:'longa',sobr:.6},
  mateus:{queixo:'fino',nariz:'largo',barba:'rala',peito:['colete'],detalhe:0xf39c12},
  zeca:{queixo:'cheio',nariz:'batata',corpo:'c',cabelo:['coroa'],peito:['avental','pano'],detalhe:0xf0ece2,detalhe2:0xd9d2c0},
  marcos:{queixo:'quadrado',nariz:'largo',chapeu:'obra',peito:['colete'],detalhe:0xd6e04a,pes:'bota'},
  jorge:{queixo:'cheio',nariz:'batata',rugas:true,corpo:'c',cabelo:['coroa'],chapeu:'padeiro',barba:'bigode',peito:['avental'],detalhe:0xffffff},
  cida:{queixo:'cheio',nariz:'batata',corpo:'f',cabelo:['trancas'],cabeca:['flor','brinco'],peito:['avental'],detalhe:0xf2d9a0,saia:'curta',sobr:.7},
  rosa:{queixo:'idoso',nariz:'largo',rugas:true,corpo:'f',cabeca:['brinco'],peito:['terco'],saia:'longa',sobr:.7},
  tiao:{queixo:'quadrado',nariz:'largo',chapeu:'palha',peito:['avental'],detalhe:0x2e5a3a},
  biel:{queixo:'fino',nariz:'largo',cabelo:['cacho']},
  francisco:{queixo:'idoso',nariz:'adunco',rugas:true,cabelo:['coroa'],chapeu:'palha',peito:['gola'],pes:'bota'}
};
const ELENCO_NOMES={'Dona Iracema':'iracema','Seu Bastião':'bastiao'};   // estes dois não têm npcId
const ELENCO_PERTO=30,ELENCO_LONGE=38;
let elencoLigado=false;
function fichaDe(p){
  const id=p.npcId||ELENCO_NOMES[p.name];if(!id)return null;
  return p.resident||p.name==='Seu Jorge'?ELENCO_MORADORES[id]:ELENCO[id]||ELENCO_MORADORES[id];
}
// De longe fica o boneco simples: a diferença não aparece e o jogo desenha menos.
function vestirElenco(p,o){
  if(!elencoLigado)return;
  if(!p.vestido){if(!p.group.visible||camera.position.distanceToSquared(p.group.position)>ELENCO_PERTO**2)return;const f=fichaDe(p);if(!f)return;vestirMorador(p,f);}
  else vestirMorador(p,p.vestido.ficha);
  fecharMaos(p,o?.pose==='punch'||o?.pose==='bat');
}
registrarEfeito('elenco',{titulo:'Personagens detalhados',ajuda:'O modelo novo das pessoas com nome na história e dos moradores conhecidos.',
  padrao:{medio:true,alto:true},
  aplicar:ligado=>{elencoLigado=ligado;if(!ligado)for(const p of [...vestidos])if(p.vestido.ficha)despirCorpo(p);},
  quadro:()=>{for(const p of [...vestidos])if(p.vestido.ficha&&(!p.group.parent||camera.position.distanceToSquared(p.group.position)>ELENCO_LONGE**2))despirCorpo(p);}});
