'use strict';
// ===================== REGISTRO DE SISTEMAS =====================
// O que roda a cada quadro do jogo, na ordem em que roda. Este é o único lugar que decide a ordem.
//
// Para criar um sistema:
//   1. ponha o nome dele em ORDEM_DOS_SISTEMAS, no ponto certo;
//   2. no arquivo do sistema, chame registrarSistema('nome',dt=>{ ... }).
// Não guarde a função de outro sistema para chamar por dentro da sua.
const ORDEM_DOS_SISTEMAS=Object.freeze([
  'interiores','mapas','semaforos',
  'jogador-e-veiculos',// juntos: a passagem entre cidades compara onde o jogador estava antes e depois
  'pessoas','objetos','granadas','coletaveis',
  'procurado','policiais',
  'relogio','adm','bandidos','pontos-de-onibus',
  'celular','aplicativos','onibus','mar','fazenda','vida-de-bairro','passageiros','elevadores-da-oficina',
  'lugar-salvo',// depois de quem constrói a marina, o sítio e a oficina no primeiro quadro
  'traficantes','missao','roteiro','historia','legendas','detalhes-dos-carros','veiculos-pesados','vida','personagens','efeitos','particulas'
]);
// Só existem em alguns modos do jogo; a falta deles não é erro.
const SISTEMAS_OPCIONAIS=Object.freeze(['adm']);
const SISTEMAS=new Map();
let sistemasEmOrdem=null;
function registrarSistema(nome,atualizar){
  if(!ORDEM_DOS_SISTEMAS.includes(nome))throw Error('Sistema fora da ordem: '+nome+'. Inclua o nome em ORDEM_DOS_SISTEMAS.');
  if(SISTEMAS.has(nome))throw Error('Sistema registrado duas vezes: '+nome);
  if(typeof atualizar!=='function')throw Error('Sistema sem função de atualização: '+nome);
  SISTEMAS.set(nome,atualizar);sistemasEmOrdem=null;
}
function sistemasFaltando(){return ORDEM_DOS_SISTEMAS.filter(n=>!SISTEMAS.has(n)&&!SISTEMAS_OPCIONAIS.includes(n));}
function atualizarSistemas(dt){
  if(!sistemasEmOrdem){
    const faltam=sistemasFaltando();if(faltam.length)throw Error('Sistemas sem registro: '+faltam.join(', '));
    sistemasEmOrdem=ORDEM_DOS_SISTEMAS.filter(n=>SISTEMAS.has(n)).map(n=>SISTEMAS.get(n));
  }
  for(let i=0;i<sistemasEmOrdem.length;i++)sistemasEmOrdem[i](dt);
}
// Para testes: roda só os sistemas pedidos, na ordem oficial.
function atualizarSomente(nomes,dt){
  for(const n of nomes)if(!SISTEMAS.has(n))throw Error('Sistema não registrado: '+n);
  for(const n of ORDEM_DOS_SISTEMAS)if(nomes.includes(n))SISTEMAS.get(n)(dt);
}
