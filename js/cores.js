'use strict';
// ===================== CORREÇÃO DE COR =====================
// Cada região, hora e clima tem um tom. O tom é uma receita pequena de números, sem imagem de tabela:
// ganho por cor, cor da sombra, contraste e saturação. A troca é gradual.
//                 ganho (r,g,b)      sombra (r,g,b)      contraste saturação
const TONS={
  neutro:         [1,1,1,             1,1,1,              1,   1],
  sertaoMeioDia:  [1.05,.985,.9,      1.02,.98,.93,       1.13,1.04],
  sertaoDia:      [1.03,1.0,.93,      1.0,.98,.96,        1.06,1.03],
  portoDia:       [.99,1.0,1.03,      .98,1.0,1.04,       1.04,1.04],
  portoMar:       [.96,1.01,1.06,     .95,1.0,1.07,       1.05,1.09],
  vilaDia:        [1.02,1.0,.98,      1.0,1.0,1.0,        1.03,1.03],
  tarde:          [1.05,.99,.95,      1.0,.97,1.02,       1.04,1.05],
  vilaTarde:      [1.08,.97,.98,      1.04,.95,1.05,      1.05,1.08],
  noite:          [.94,.99,1.1,       .96,1.04,1.28,      1,   .95],
  tempestade:     [.94,.99,1.04,      .95,1.0,1.06,       .98, .68]
};
const COR={tom:[...TONS.neutro],alvo:[],quando:0};
const corGanho=new Float32Array(3),corSombra=new Float32Array(3),corAjuste=new Float32Array(2);
function misturarTom(tom,peso){for(let i=0;i<8;i++)COR.alvo[i]+=(tom[i]-COR.alvo[i])*peso;}
function escolherTom(){
  COR.alvo=[...TONS.neutro];
  if(indoor)return;
  const h=sunDir.y,dia=ss(-.05,.25,h),crepusculo=ss(-.2,.02,h)*(1-ss(.22,.55,h)),chuva=Math.max(Wc.rain*.45,Wc.storm);
  if(curMap==='sertao'){misturarTom(TONS.sertaoDia,dia);misturarTom(TONS.sertaoMeioDia,ss(.45,.85,h));}
  else if(curMap==='vila')misturarTom(TONS.vilaDia,dia);
  else{misturarTom(TONS.portoDia,dia);misturarTom(TONS.portoMar,dia*ss(SHORE-130,SHORE-10,camera.position.x));}
  misturarTom(curMap==='vila'&&tod>12?TONS.vilaTarde:TONS.tarde,crepusculo);
  misturarTom(TONS.noite,(1-dia)*(1-crepusculo));
  misturarTom(TONS.tempestade,Math.max(chuva,Wc.cloud*.3,Wc.fog*.35)*(.4+.6*dia));
}
// Uma vez por quadro, com a hora e o clima já escolhidos (fim da escolha do horizonte, em updateEnv).
function atualizarTom(){
  escolherTom();
  const agora=performance.now(),passo=clamp((agora-COR.quando)/1000,0,.1);COR.quando=agora;
  const perto=Math.min(1,passo*1.2);// uns dois segundos para trocar de tom
  for(let i=0;i<8;i++)COR.tom[i]+=(COR.alvo[i]-COR.tom[i])*perto;
}
// No Leve não há passe final: o mesmo tom, mais suave, tinge a neblina, o céu e as luzes.
const corDaLuz=new THREE.Color();
const tingirNoLeve=()=>efeitoLigado('cores')&&QUALIDADE.nivel==='leve'&&!indoor;
function tingirCeu(){
  if(!efeitoLigado('cores'))return;
  atualizarTom();if(!tingirNoLeve())return;
  corDaLuz.setRGB(...COR.tom.slice(0,3));hor.multiply(corDaLuz);zen.multiply(corDaLuz);
}
function tingirLuzes(){
  if(!tingirNoLeve())return;
  sun.color.multiply(corDaLuz);hemi.color.multiply(corDaLuz.setRGB(...COR.tom.slice(3,6)));
}
registrarPasse('cores',{
  uniforms:{corGanho:{value:corGanho},corSombra:{value:corSombra},corAjuste:{value:corAjuste}},
  funcoes:'uniform vec3 corGanho,corSombra;uniform vec2 corAjuste;',
  codigo:`
    float claro=dot(cor,vec3(.299,.587,.114));
    // Branco e preto puros quase não mudam: placas e letreiros continuam legíveis.
    vec3 tom=mix(corSombra,corGanho,smoothstep(.05,.6,claro));
    cor*=mix(tom,vec3(1.0),smoothstep(.8,1.0,claro)*.6);
    cor=mix(vec3(dot(cor,vec3(.299,.587,.114))),cor,corAjuste.y);
    // Curva em S: aumenta o contraste no meio sem estourar as pontas.
    vec3 curva=cor*cor*(3.0-2.0*cor);
    cor=clamp(mix(cor,curva,(corAjuste.x-1.0)*2.0),0.0,1.0);`
});
registrarEfeito('cores',{titulo:'Cores de cada lugar',ajuda:'Sertão quente, Porto azul, Vila rosada no fim da tarde, noite azulada e tempestade cinza.',
  padrao:{leve:false,medio:true,alto:true},
  aplicar:ligado=>{COR.quando=0;escolherTom();COR.tom=[...COR.alvo];ligarPasse('cores',ligado&&QUALIDADE.nivel!=='leve');},
  quadro:()=>{
    ligarPasse('cores',QUALIDADE.nivel!=='leve');
    corGanho.set(COR.tom.slice(0,3));corSombra.set(COR.tom.slice(3,6));corAjuste.set(COR.tom.slice(6));
  }});
