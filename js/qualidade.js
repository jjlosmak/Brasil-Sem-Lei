'use strict';
// ===================== QUALIDADE GRÁFICA =====================
// Três níveis (Leve, Médio e Alto) e um liga/desliga por efeito visual, guardados no navegador.
// O Leve é o jogo de sempre: nenhum efeito começa ligado nele.
//
// Para criar um efeito, no arquivo dele:
//   registrarEfeito('nome',{
//     titulo:'Como aparece no menu',ajuda:'Uma frase simples',
//     padrao:{leve:false,medio:true,alto:true},  // nível que não aparece aqui não oferece o efeito
//     aplicar:ligado=>{ ... },                   // opcional: roda só quando o efeito liga ou desliga
//     quadro:camera=>{ ... }                     // opcional: roda antes de cada desenho do mundo, só com o efeito ligado
//   });
// Durante o jogo, pergunte efeitoLigado('nome').
const NIVEIS_GRAFICOS=Object.freeze({leve:'Leve',medio:'Médio',alto:'Alto'});
const CHAVE_QUALIDADE='bsl_qualidade';
const EFEITOS_GRAFICOS=new Map(),efeitosAplicados=new Map();
let mundoPronto=false;
const QUALIDADE=(()=>{
  const q={nivel:'leve',escolhas:{leve:{},medio:{},alto:{}}};
  try{
    const salvo=JSON.parse(localStorage.getItem(CHAVE_QUALIDADE)||'null');
    if(salvo&&Object.hasOwn(NIVEIS_GRAFICOS,salvo.nivel))q.nivel=salvo.nivel;
    for(const n in q.escolhas)for(const [id,v] of Object.entries(salvo?.escolhas?.[n]||{}))if(typeof v==='boolean')q.escolhas[n][id]=v;
  }catch(e){}
  return q;
})();
function guardarQualidade(){try{localStorage.setItem(CHAVE_QUALIDADE,JSON.stringify(QUALIDADE));}catch(e){}}
function registrarEfeito(id,efeito){
  if(EFEITOS_GRAFICOS.has(id))throw Error('Efeito gráfico registrado duas vezes: '+id);
  EFEITOS_GRAFICOS.set(id,efeito);efeitosAplicados.set(id,false);
}
function efeitoLigado(id){
  const efeito=EFEITOS_GRAFICOS.get(id),padrao=efeito?.padrao[QUALIDADE.nivel];
  return padrao===undefined?false:QUALIDADE.escolhas[QUALIDADE.nivel][id]??padrao;
}
// Só depois que a cidade está montada: alguns efeitos precisam dela para se preparar.
function aplicarQualidade(){
  if(!mundoPronto)return;
  for(const [id,efeito] of EFEITOS_GRAFICOS){
    const ligado=efeitoLigado(id);
    if(ligado===efeitosAplicados.get(id))continue;
    efeitosAplicados.set(id,ligado);efeito.aplicar?.(ligado);esquecerMapasProntos();
  }
}
function quadroDosEfeitos(camera){
  for(const [id,ligado] of efeitosAplicados)if(ligado)EFEITOS_GRAFICOS.get(id).quadro?.(camera);
}
function iniciarQualidade(){mundoPronto=true;aplicarQualidade();}
function escolherNivel(nivel){
  if(!Object.hasOwn(NIVEIS_GRAFICOS,nivel))return;
  QUALIDADE.nivel=nivel;guardarQualidade();aplicarQualidade();desenharAbaGraficos();
}
function escolherEfeito(id,ligado){
  if(EFEITOS_GRAFICOS.get(id)?.padrao[QUALIDADE.nivel]===undefined)return;
  QUALIDADE.escolhas[QUALIDADE.nivel][id]=!!ligado;guardarQualidade();aplicarQualidade();desenharAbaGraficos();
}

// ---------- menu de pausa: abas Jogo e Gráficos ----------
function abrirAbaPausa(aba){
  for(const b of document.querySelectorAll('#pauseAbas button'))b.setAttribute('aria-selected',String(b.dataset.aba===aba));
  $('abaJogo').hidden=aba!=='jogo';$('abaGraficos').hidden=aba!=='graficos';
  if(aba==='graficos')desenharAbaGraficos();
}
function desenharAbaGraficos(){
  for(const b of document.querySelectorAll('#niveisGraficos button'))b.setAttribute('aria-pressed',String(b.dataset.nivel===QUALIDADE.nivel));
  const lista=$('listaEfeitos'),linhas=[];
  for(const [id,efeito] of EFEITOS_GRAFICOS){
    if(efeito.padrao[QUALIDADE.nivel]===undefined)continue;
    const linha=document.createElement('label'),caixa=document.createElement('input'),texto=document.createElement('span'),ajuda=document.createElement('small');
    caixa.type='checkbox';caixa.checked=efeitoLigado(id);caixa.dataset.efeito=id;
    caixa.addEventListener('change',()=>{escolherEfeito(id,caixa.checked);document.querySelector('#listaEfeitos [data-efeito="'+id+'"]')?.focus();});
    texto.textContent=efeito.titulo;ajuda.textContent=efeito.ajuda;texto.append(ajuda);linha.append(caixa,texto);linhas.push(linha);
  }
  if(!linhas.length){const p=document.createElement('p');p.textContent='Nenhum efeito extra neste nível.';linhas.push(p);}
  lista.replaceChildren(...linhas);
}
$('pauseAbas').addEventListener('click',e=>{e.stopPropagation();if(e.target.dataset.aba)abrirAbaPausa(e.target.dataset.aba);});
$('abaGraficos').addEventListener('click',e=>{e.stopPropagation();if(e.target.dataset.nivel)escolherNivel(e.target.dataset.nivel);});
abrirAbaPausa('jogo');

// ---------- contador de FPS (F3) ----------
const contadorFPS={ligado:false,anterior:0,soma:0,quadros:0,pior:0};
function contarQuadro(agora){
  const c=contadorFPS;if(!c.ligado)return;requestAnimationFrame(contarQuadro);
  if(c.anterior){const ms=agora-c.anterior;c.soma+=ms;c.quadros++;c.pior=Math.max(c.pior,ms);}
  c.anterior=agora;
  if(c.soma<500)return;
  const media=c.soma/c.quadros;
  $('fps').textContent=Math.round(1000/media)+' FPS · '+media.toFixed(1).replace('.',',')+' ms · pior '+Math.round(c.pior)+' ms · '+NIVEIS_GRAFICOS[QUALIDADE.nivel];
  c.soma=c.quadros=c.pior=0;
}
function alternarFPS(){
  const c=contadorFPS;c.ligado=!c.ligado;c.anterior=c.soma=c.quadros=c.pior=0;
  $('fps').hidden=!c.ligado;$('fps').textContent='Medindo…';
  if(c.ligado)requestAnimationFrame(contarQuadro);
}
addEventListener('keydown',e=>{if(e.code!=='F3')return;e.preventDefault();if(!e.repeat)alternarFPS();});
