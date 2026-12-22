'use strict';
(function(){
// =====================================================================================
//  SANTA ESPERANÇA — as 42 missões (dados). Formato de fala: [quem, texto, emoção]
//  texto pode ser {def,emp,amb,agr}: muda conforme a personalidade dominante de Lucas.
// =====================================================================================
const A=(id,at,dx,dz,face)=>({id,at,dx:dx||0,dz:dz||0,face:face||0});
const RA=(id,room,x,z,face)=>({id,room,x,z,face:face||0});
const SC=(actors,pages,o)=>Object.assign({t:'scene',actors,pages},o||{});
const GO=(at,obj,o)=>Object.assign({t:'goto',at,obj},o||{});
const IN=(id,obj)=>({t:'interior',id,obj});
const CH=(n,title)=>({t:'chapter',n,title});
const PH=(from,text)=>({t:'phone',from,text});
const FX=fx=>({t:'fx',fx});
const C=(label,fx,reply,o)=>Object.assign({label,fx,reply},o||{});
STEP.giveProp={start(m,s){ST.props[s.id]={mode:s.mode||'legal'};showMsg('💼 '+PROPS.find(p=>p.id===s.id).name+' agora é seu!');},update(){return true;}};
STEP.freeze={start(m,s){if(s.on){ST.frozen={money,props:ST.props};ST.props={};money=Math.floor(money*0.25);showMsg('🔒 Seus bens foram bloqueados pela justiça');}
  else if(ST.frozen){money+=Math.floor(ST.frozen.money*0.75);ST.props=Object.assign(ST.frozen.props,ST.props);ST.frozen=null;showMsg('🔓 Bens recuperados!');}},update(){return true;}};
STEP.clearWanted={start(){wanted=0;heat=0;},update(){return true;}};

const MDEFS=[
// ================= CAPÍTULO 1 — DE VOLTA PARA CASA =================
// ================= CAPÍTULO 1 — CONTA VENCIDA (roteiro v2.1, docs/roteiro/ROTEIRO-V2.md) =================
{n:1,ch:1,name:'Dois dias de estrada',at:'rodov',auto:true,steps:[
  {t:'env',time:17.67,weather:0},CH(1,'Conta vencida'),
  {t:'arrivalBus',at:'rodov'},
  {t:'cut',at:'rodov',shots:[[5,[160,60,160],[90,40,90],[0,8,-40],[0,4,0],'Quatro anos longe de casa.','CONTA VENCIDA'],[4,[10,4,15],[5,3,8],[-1,1.6,7],[0,1.6,0],'Rodoviária de Porto Dourado — 17h40.']]},
  SC([],[['lucas','Ô coluna… dois dias sentado nesse ônibus.','tired',{voz:'m01/lucas_1'}],['lucas','O cheiro do mar. Quatro anos e continua igualzinho.','nostalgic',{voz:'m01/lucas_2'}],
    ['lucas','Cinco e quarenta e um. O Rafa disse cinco e meia… o Rafa sempre diz cinco e meia.','amused',{voz:'m01/lucas_3',gesture:'watch',shot:'close'}],['lucas','Vou esperar lá na saída, que ele nunca acha ninguém aqui dentro.','calm',{voz:'m01/lucas_4'}]],{tp:{at:'rodov',dx:0,dz:0,face:Math.PI}}),
  GO('rodov','Espere o Rafa na saída da rodoviária',{dx:2.6,dz:-2.2,r:1.6,foot:true}),
  {t:'arriveFriend',at:'rodov'},
  SC([A('rafael','rodov',4.1,-2.2,-Math.PI/2)],[['rafael','Ô misera! Achei que tu tinha virado carioca de vez!','joy',{voz:'m01/reuniao_01'}],['lucas','Tu tá atrasado doze minutos, macho.','amused',{voz:'m01/reuniao_02'}],
    ['rafael','Doze minutos de Patrimônio valem uma hora de carro novo.','amused',{voz:'m01/reuniao_03'}],['lucas','Tu ainda chama essa lata de Patrimônio?','amused',{voz:'m01/reuniao_04'}],['rafael','Respeita. Esse Fusca é mais velho que nós dois juntos.','point',{voz:'m01/reuniao_05'}],
    ['rafael','Vem cá, bicho.','affection',{voz:'m01/reuniao_06',hug:'rafael',shot:'wide',holdWide:true}],['rafael','Tá magro, visse? O Rio te comeu.','concern',{voz:'m01/reuniao_07'}],['lucas','O Rio come todo mundo. E lá em casa?','concern',{voz:'m01/reuniao_08'}],
    ['rafael','A vó tá… tá na luta. Tu vai ver. Dirige aí, que eu tô moído de rodar o dia todo.','sad',{voz:'m01/reuniao_09',reaction:'concern'}]],{tp:{at:'rodov',dx:2.6,dz:-2.2,face:-Math.PI/2}}),
  {t:'enterCar',car:'rafa',obj:'Entre no Fusca do Rafa',passenger:'rafael'},
  GO('exitP','Pegue a rodovia para a Vila Aurora',{car:true,talk:[['rafael','A Vila mudou, visse? Agora tem dono. Os do Sol mandam em tudo.','m01/carro_1'],['rafael','O Seu Zé ainda vende fiado. Só pra tua vó, que é gente boa.','m01/carro_2'],['rafael','Ela não sabe que tu chega hoje. Vai ser surpresa.','m01/carro_3']]}),
  {t:'travel',map:'vila',auto:true,obj:'Siga pela rodovia até a Vila Aurora'},
  GO('martaDoor','Vá até a casa da sua vó',{r:3})],keepCars:true,reward:100},
{n:2,ch:1,name:'Casa da vó',at:'martaDoor',steps:[
  IN('marta_house','Entre na casa da Vó Marta'),
  SC([RA('gabriel','marta_house',-3.45,-0.35,-Math.PI/2)],[
    ['gabriel','…Lucas?','surprise',{shot:'close'}],['lucas','Cresceu, foi? Tá maior que eu, rapaz.','joy',{shot:'close'}],
    ['gabriel','Tu nem avisou, mah!','joy',{stand:'gabriel'}],['lucas','Vem cá, Biel.','affection',{hug:'gabriel',shot:'wide'}],
    ['gabriel','A vó tá na cozinha. Vai devagar, que ela é cardíaca.','calm',{reaction:'amused'}]],{tp:{room:'marta_house',x:-1.55,z:-0.7,face:Math.PI/2}}),
  SC([Object.assign(RA('marta','marta_house',3.55,-2,-Math.PI/2),{sit:{x:2.7,z:-2,y:-0.17,face:-Math.PI/2}}),RA('gabriel','marta_house',4.15,-0.65,Math.PI)],[
    ['marta','Oxe… Lucas?! Tu não vinha só no fim do mês?','surprise',{voz:'m02/marta_01',shot:'close'}],
    ['lucas','Vim antes, vó. Tava com saudade da senhora.','joy',{voz:'m02/marta_02',shot:'close'}],
    ['marta','Deixa eu olhar pra tu…','joy',{voz:'m02/marta_03',stand:'marta',shot:'wide'}],
    ['marta','Ai, meu Deus. Vem cá, meu filho.','cry',{voz:'m02/marta_04',hug:'marta',shot:'wide'}],
    ['marta','Tá magro que só. Já comeu? Senta aí que eu esquento o feijão.','joy',{voz:'m02/marta_05'}],
    ['lucas','Vó… que papel é esse aqui?','doubt',{voz:'m02/marta_06',lookAt:{x:1.5,z:-1.95},insert:{pos:[1.75,1.75,-0.85],look:[1.5,0.9,-1.95]}}],
    ['marta','Nada não. Deixa aí que eu resolvo.','embarrassment',{voz:'m02/marta_07'}],
    ['lucas','Aviso de corte. Sexta-feira, vó. A senhora ia me contar quando? Depois de ficar no escuro?','concern',{voz:'m02/marta_08',gesture:'inspect'}],
    ['marta','A aposentadoria não dá mais, meu filho. O remédio da pressão subiu… e o Zé do mercadinho já tem três páginas no caderno com meu nome.','sad',{voz:'m02/marta_09',sit:'marta'}],
    ['lucas','Por que a senhora não me ligou?','disappointment',{voz:'m02/marta_10'}],
    ['marta','Pra quê? Pra tu largar tua vida lá? Tu já tinha teus aperreio.','shame',{voz:'m02/marta_11'}],
    ['gabriel','Eu vou fazer entrega de moto. O Juninho tira cem conto por dia.','anxious',{voz:'m02/marta_12'}],
    ['lucas','Tu vai é terminar a escola. Tá doido, é?','shock',{voz:'m02/marta_13'}],
    ['gabriel','E tu terminou?','angry',{voz:'m02/marta_14'}],
    ['narrador','Ninguém responde. A vó olha de um neto para o outro.','']],
    {tp:{room:'marta_house',x:5.2,z:-2.25,face:Math.PI/2},
     choices:[C('"Ninguém nessa casa larga a escola. Nem que eu trabalhe dobrado."',{emp:6},[['lucas','Ninguém nessa casa larga a escola. Nem que eu trabalhe dobrado.','determined',{voz:'m02/escA_0',shot:'close'}],['gabriel','Tá bom… eu só queria ajudar.','sad',{voz:'m02/escA_1'}],['lucas','Tu ajuda passando nessa federal, Biel.','hope',{voz:'m02/escA_2'}]]),
       C('"Deixa comigo. Até sexta eu arrumo esse dinheiro."',{amb:6},[['lucas','Deixa comigo. Até sexta eu arrumo esse dinheiro.','determined',{voz:'m02/escB_0',shot:'close'}],['marta','Teu pai falava assim. "Deixa comigo."','nostalgic',{voz:'m02/escB_1'}],['lucas','E ele dava jeito, não dava?','determined',{voz:'m02/escB_2'}],['marta','Dava. Até o dia que não deu.','sad',{voz:'m02/escB_3'}]])]})],reward:0,keep:[]},
{n:3,ch:1,name:'Mão de graxa',at:'oficina',steps:[
  SC([A('antonio','oficina',-2,0,0)],[['antonio','Olha só quem voltou. O filho do Zé Carlos. Ainda sabe segurar uma chave de roda?','amused'],['lucas','Melhor que o senhor, provavelmente.','amused'],
    ['antonio','Tem a mão dele, isso tem. Três carros no pátio. Conserta, e o dinheiro é teu. Honesto e suado.','calm']]),
  {t:'repair',at:'oficina',dz:6,n:3,obj:'Conserte os carros do pátio'},
  SC([A('antonio','oficina',-2,0,0)],[['antonio','Serviço bonito. Trezentos reais. Não é muito, mas tu dorme tranquilo.','happy'],['lucas','Dormir tranquilo não paga conta de luz, Seu Antônio.','tired'],
    ['antonio','Teu pai dizia a mesma coisa. E mesmo assim nunca pegou o dinheiro fácil.','nostalgic']])],reward:300},
{n:4,ch:1,name:'Um corre só',at:'boteco',steps:[
  SC([A('rafael','boteco',1.6,0.5,-Math.PI/2),A('beto','boteco',3.3,-0.7,-Math.PI/2)],[['rafael','Macho, tu tá com uma cara de quem viu a conta de luz.','amused'],
    ['lucas','Vi. Corte na sexta. E o Seu Antônio paga trezentos.','tired'],
    ['rafael','Então escuta. Tem um carro parado na Costa Imperial, lá em Porto Dourado. O dono deve uma grana e não paga. A gente pega, entrega no cais. Mil e quinhentos.','calm'],
    ['beto','Eu não tô ouvindo nada, viu? Mas mil e quinhentos paga muita luz.','amused'],
    ['lucas','Isso é roubo, Rafa.','distrust'],['rafael','É cobrança, macho. Só que sem boleto.','amused']],
    {choices:[C('"Um corre só. Depois acabou."',{amb:5},[['rafael','Um só. Palavra de Patrimônio.','happy']]),C('"Me diz a verdade: de quem é esse carro?"',{emp:4},[['rafael','De um cara que deve. É só isso que tu precisa saber.','shame']])]}),
  {t:'travel',map:'porto',obj:'Vá para Porto Dourado'},
  {t:'spawnCar',id:'alvo',at:'mansion',dx:8,dz:4,h:0,type:'sports',color:0xd4af37},
  {t:'enterCar',car:'alvo',obj:'Pegue o carro dourado na Costa Imperial',alarm:true},
  {t:'escape',stars:1,obj:'O alarme disparou! Despiste a polícia'},
  {t:'drop',car:'alvo',at:'cais',obj:'Leve o carro até o cais',exit:true}],reward:1500},
{n:5,ch:1,name:'Carro de quem?',at:'cais',steps:[
  SC([A('rafael','cais',2,1,0)],[['rafael','Viu? Moleza. Agora é só esperar o comprador.','happy'],['narrador','Faróis se acendem entre os contêineres.',''],
    ['lucas','Rafa… por que tem três carros vindo pra cá?','scared'],['rafael','Então… o carro era de um gerente do Sol. Eu ia te contar.','shame']]),
  {t:'hunters',n:3,type:'muscle',hp:90,obj:'Fuja ou destrua os carros do Bonde do Sol'},
  SC([A('rafael','cais',2,1,0)],[['lucas',{def:'Tu sabia. Tu sabia e me botou nisso.',agr:'Tu me usou, Rafa. Da próxima vez quem te entrega sou eu.'},'angry'],
    ['rafael','Eu tô devendo três meses de aluguel, Lucas! A Duda tem cinco anos! Eu não tinha pra onde correr.','cry'],
    ['lucas','E agora quem tá devendo sou eu.','tired']],{drop:['rafael']})],reward:600},
{n:6,ch:1,name:'A taxa',at:'oficina',steps:[
  PH('antonio','Lucas, vem pra oficina. Tem uns caras aqui… por favor.'),
  {t:'fight',foes:[{at:'oficina',dx:3,dz:4,role:'thug'},{at:'oficina',dx:-3,dz:5,role:'thug'},{at:'oficina',dx:0,dz:7,role:'guard'}],obj:'Expulse os cobradores do Sol da oficina'},
  SC([A('capanga','oficina',2.5,3,Math.PI),A('antonio','oficina',-2,0,0)],[['capanga','Tu é corajoso, hein. O Dedé mandou um recado: tu tá devendo um carro.','threat'],
    ['capanga','E carro do Sol se paga trabalhando. A gente se vê, mecânico.','amused']],{drop:['capanga']}),
  SC([A('antonio','oficina',-2,0,0)],[['antonio','Eles voltam. Sempre voltam. Cobram "taxa" de toda a rua.','scared'],['lucas','E o senhor paga?','distrust'],
    ['antonio','Pago, Lucas. Quem não paga, perde a oficina. Ou coisa pior.','fear'],['antonio','Toma. É o que eu tinha guardado. Tu ganhou hoje.','sad']],
    {choices:[C('Aceitar o dinheiro',{amb:4},[['antonio','Paga a luz da tua vó. É pra isso que serve.','sad']]),C('Recusar: "Guarda pra oficina, Seu Antônio."',{emp:6},[['antonio','Teimoso. Igualzinho ao pai.','happy']])]}),
  {t:'env',time:21},
  GO('martaDoor','Volte pra casa da sua vó',{r:3,foot:true}),
  SC([A('gabriel','martaDoor',1.3,1.2,-Math.PI/2)],[['gabriel','Lá no Rio tu ganhava bem, né? Tu mandava foto de prédio.','calm'],
    ['lucas','Eu tirava foto do prédio que eu tava levantando, Biel. Não do que eu morava.','sad'],['gabriel','Como assim?','doubt'],
    ['lucas','Morava num quarto com mais cinco. Mandava pra vó o que sobrava. Tinha mês que não sobrava.','shame'],
    ['gabriel','E por que tu não voltou antes?','sad'],['lucas','Vergonha pesa mais que mochila.','sad'],
    ['gabriel','Eu quero fazer Engenharia. Fazer prédio que não cai em ninguém.','hope'],
    ['narrador','Lucas lembra do pai.',''],['gabriel','E o dinheiro da luz… veio de onde?','distrust']],
    {tp:{at:'martaDoor',dx:0,dz:1.2,face:Math.PI/2},
     choices:[C('Mentir: "Hora extra na oficina."',{amb:3},[['gabriel','…Tá bom.','sad']]),
       C('"Fiz uma besteira. Não vai se repetir."',{emp:5},[['gabriel','Promete?','anxious'],['lucas','Prometo. Tu estuda, eu resolvo.','determined']]),
       C('"Não pergunta o que tu não quer saber, Biel."',{agr:3},[['gabriel','Tu tá igual aos caras da esquina.','angry']])]})],reward:0},
// ================= CAPÍTULO 2 — DINHEIRO FÁCIL =================
{n:7,ch:2,name:'O intermediário',at:'boteco',steps:[CH(2,'Dinheiro fácil'),
  SC([A('beto','boteco',1.6,0.3,-Math.PI/2),A('rafael','boteco',1.2,2,-Math.PI/2)],[['beto','Então você é o garoto que tirou os capangas do cais. Sente. Cerveja?','calm'],['rafael','Lucas, esse é o Beto. Ele conhece todo mundo que importa.','happy'],
    ['beto','Regra número um: nunca negocie com fome. Regra dois: quem fala primeiro, perde.','point'],['lucas','E a regra três?','amused'],['beto','A regra três você aprende quando quebrar as outras duas.','amused']],
    {choices:[C('"Me ensina."',{amb:5},[['beto','Gostei. Vamos começar com uma entrega.','happy']]),C('"Só quero pagar as contas, Beto."',{emp:4},[['beto','Todo mundo começa assim, garoto.','calm']])]}),
  {t:'travel',map:'porto',obj:'Vá para Porto Dourado'},
  {t:'deliver',car:true,time:150,pts:[{at:'quiosque'},{at:'oficinaP',dz:3},{at:'rodov',dz:-6}],obj:'Entregue as encomendas do Beto'}],reward:1200},
{n:8,ch:2,name:'Passageiro indesejado',at:'quiosque',steps:[
  {t:'spawnCar',id:'taxi',at:'quiosque',dx:-6,dz:2,h:0,type:'taxi'},
  {t:'enterCar',car:'taxi',obj:'Entre no táxi do Beto'},
  SC([],[['narrador','Um homem de terno entra no banco de trás, suando.',''],['lucas','Destino?','calm'],['narrador','— Qualquer lugar longe daqui. Rápido!','']]),
  {t:'hunters',n:2,type:'sedan',hp:100,obj:'Estão seguindo o passageiro! Livre-se deles'},
  {t:'drop',car:'taxi',at:'police',dz:6,obj:'Deixe o passageiro em frente à delegacia',noWanted:true},
  PH('beto','O passageiro era contador do Ferraz querendo delatar. Você acabou de colocar ele na porta do Moura... que é do Ferraz. Bem-vindo ao jogo.'),FX({amb:2})],reward:1400},
{n:9,ch:2,name:'Noite dourada',at:'club',steps:[{t:'env',time:22.5},
  IN('club','Entre na casa noturna Noite Dourada'),
  SC([RA('vitoria','club',-6.5,4.4,Math.PI),RA('augusto','club',8,0.5,-Math.PI/2)],[['vitoria','Você é o mecânico que o Beto recomendou? Achei que seria mais... sujo.','amused'],['lucas','Lavei as mãos pra vir. Só as mãos.','amused'],
    ['vitoria','Meu pai quer te conhecer. Não faça ele esperar.','calm'],['augusto','Lucas. Sente-se. Uísque? Não? Um homem que não bebe em serviço. Raro.','calm'],
    ['augusto','Você rouba um carro e vai preso. Eu compro a empresa que fabrica o carro, demito mil pessoas e recebo uma homenagem. Entende a diferença?','amused'],
    ['lucas','Engraçado. Quando a gente não tem dinheiro, tudo é crime. Quando tem demais, vira negócio.','calm'],['augusto','Exatamente. Você aprende rápido.','happy']],
    {choices:[C('"O que o senhor quer de mim?"',{amb:5},[['augusto','Por enquanto? Que você exista. Eu chamo quando precisar.','calm']]),C('"Eu não trabalho pra gente como você."',{emp:5,agr:2},[['augusto','Ainda não. Mas a vida é longa, Lucas. E cara.','amused']])]})],reward:500},
{n:10,ch:2,name:'Dois lados da moeda',at:'quiosque',steps:[{t:'env',time:10},
  SC([A('helena','quiosque',2.5,1.5,Math.PI/2),A('moura','quiosque',-4,3,0)],[['narrador','Helena fotografa uma discussão entre policiais e comerciantes.',''],['lucas','Você tem algum problema com a sua expectativa de vida?','amused'],
    ['helena','Tenho. Acho ela curta demais para fingir que não vejo as coisas.','calm'],['lucas','Tem gente que não gosta de câmera.','calm'],['helena','Normalmente é a mesma gente que tem alguma coisa para esconder.','distrust'],
    ['lucas','Justo.','amused'],['helena','E você? Tem alguma coisa para esconder?','calm']],{choices:[C('"Todo mundo tem."',{emp:2},[['helena','Pelo menos é honesto sobre ser desonesto. Helena. Jornal Esperança.','amused']],{fx:{trust:1}}),C('"Nada que seja da sua conta."',{agr:3},[['helena','Aí é que você se engana. Tudo nessa cidade é da minha conta.','cross']])]}),
  {t:'chase',at:'quiosque',dx:-10,dz:-30,type:'sedan',color:0x1e1e1e,hp:160,speed:20,obj:'Um capanga roubou a câmera da Helena! Destrua o carro dele'},
  {t:'collect',items:[{at:'quiosque',dx:-10,dz:-30,label:'Câmera da Helena recuperada',col:0x3a3a3a}],obj:'Recupere a câmera dos destroços'},
  PH('helena','Você recuperou o cartão de memória. Obrigada... eu acho. Ainda não sei de que lado você está.'),FX({trust:1,emp:3})],reward:300},
{n:11,ch:2,name:'Favor de autoridade',at:'police',steps:[
  IN('police','O Delegado Moura "convidou" você para a delegacia'),
  SC([RA('moura','police',0,-2.2,0)],[['moura','Senta aí, garoto. Fusca roubado no cais, táxi com delator, capangas do Ferraz no chão... você é ocupado.','threat'],
    ['moura','A diferença entre você e eu, garoto, é que quando eu faço alguma coisa errada, alguém carimba um papel dizendo que estava certo.','point'],
    ['moura','Você vai me fazer uns favores. E esse papel aqui some.','calm']],{tp:{room:'police',x:0,z:0.2,face:Math.PI},choices:[C('"Que favores?"',{amb:3},[['moura','Bom menino.','amused']],{fx:{set:{moura:'deal'}}}),C('"Isso é chantagem."',{agr:3,emp:2},[['moura','Chantagem é palavra de quem tem escolha.','threat']],{fx:{set:{moura:'hate'}}})]}),
  {t:'travel',map:'porto'},{t:'vans',n:3,obj:'Moura quer as vans de um rival destruídas'},
  {t:'escape',stars:2,obj:'"Ninguém pode saber que foi a pedido da polícia." Fuja!'}],reward:1600},
{n:12,ch:2,name:'A primeira conquista',at:'quiosque',steps:[
  SC([A('beto','quiosque',2,1.5,Math.PI/2)],[['beto','Dinheiro parado é dinheiro morto. O dono do quiosque quer vender. Um estacionamento também está à venda no centro.','calm'],
    ['beto','Você escolhe: tocar honesto ou usar de fachada. Fachada rende mais... e cobra mais.','point']]),
  {t:'buy',count:1,obj:'Compre seu primeiro negócio (marcadores verdes)'},
  PH('marta','Gabriel disse que você agora é "empresário". Desde quando, meu filho?')],reward:500},
// ================= CAPÍTULO 3 — O PREÇO DA LEALDADE =================
{n:13,ch:3,name:'Homens de confiança',at:'ferraz',steps:[CH(3,'O preço da lealdade'),
  IN('ferraz','Suba até a presidência do Grupo Ferraz'),
  SC([RA('augusto','ferraz',0,-3.4,Math.PI),RA('vitoria','ferraz',-3,-2,Math.PI/2)],[['augusto','Chegou a hora, Lucas. Um caminhão com documentos da prefeitura precisa sumir antes da auditoria.','calm'],
    ['vitoria','Papai, ele ainda é um amador.','cross'],['augusto','Amadores não têm ficha. Por isso são úteis.','amused']],{tp:{room:'ferraz',x:0,z:0.6,face:0}}),
  {t:'travel',map:'porto'},
  {t:'spawnCar',id:'caminhao',at:'police',dx:10,dz:10,h:0,type:'van',color:0xffffff},
  {t:'enterCar',car:'caminhao',obj:'Pegue o caminhão da auditoria',alarm:true},
  {t:'escape',stars:2},
  {t:'drop',car:'caminhao',at:'cais',dx:-6,obj:'Leve o caminhão ao cais para ser destruído',exit:true},
  {t:'collect',items:[{at:'cais',dx:-8,dz:2,label:'Você guardou uma cópia de um documento',col:0xffffff}],evidence:1,obj:'Antes que destruam tudo, guarde uma pasta para você'}],reward:3000},
{n:14,ch:3,name:'Sangue e dinheiro',at:'boteco',steps:[
  SC([A('beto','boteco',1.6,0.3,-Math.PI/2)],[['beto','A facção do Morro quer a Vila de volta. Hoje à noite eles vêm. E o Ferraz quer que a gente segure.','scared'],['lucas','A gente? Desde quando eu sou "a gente"?','distrust'],['beto','Desde que aceitou o primeiro centavo.','sad']]),
  {t:'defend',at:'boteco',waves:[3,4,4],guns:true,obj:'Defenda o boteco'},
  FX({agr:4})],reward:2500},
{n:15,ch:3,name:'Um passado enterrado',at:'costa',steps:[
  SC([A('helena','costa',2,0,-Math.PI/2)],[['helena','Achei uma coisa. Um processo arquivado de 2009. Acidente na Mineradora Ferraz, em São Bento.','calm'],['helena','A vítima se chamava José Carlos. O seu pai, Lucas.','sad'],
    ['lucas','Meu pai morreu num acidente de estrada.','angry'],['helena','É o que diz o atestado. O laudo da perícia sumiu. Me ajuda a achar o resto no arquivo do cais.','calm']],{tp:{at:'costa',dx:0,dz:0,face:Math.PI/2}}),
  {t:'collect',items:[{at:'cais',dx:4,dz:-6,label:'Laudo pericial'},{at:'cais',dx:-4,dz:-14,label:'Fotos do acidente'},{at:'cais',dx:10,dz:-20,label:'Contrato da mineradora'}],evidence:1,obj:'Encontre os documentos no cais'},
  PH('helena','Lucas... o laudo fala em "sabotagem do freio". Isso não foi acidente.'),FX({trust:1})],reward:0},
{n:16,ch:3,name:'Amigos de infância',at:'campo',steps:[
  SC([A('rafael','campo',2,0,-Math.PI/2)],[['rafael','O Ferraz agora te chama pelo nome. Pra mim ele nem olha.','cross'],['lucas','Você queria isso? Ser capacho do Ferraz?','distrust'],
    ['rafael','Eu queria que fosse NÓS dois, Lucas! Fui eu que te trouxe pra isso!','angry'],['lucas','E eu devia te agradecer?','angry']],
    {choices:[C('"Desculpa. Você tem razão, a gente começou junto."',{emp:6},[['rafael','...Esquece. Tô de cabeça quente.','sad']],{fx:{set:{rafa:1}}}),C('"Se não aguenta, sai fora."',{agr:6},[['rafael','Beleza. Vou lembrar disso.','furious']],{fx:{set:{rafa:-1}}})]})],reward:0},
{n:17,ch:3,name:'A última noite',at:'oficina',steps:[{t:'env',time:23,weather:2},
  PH('antonio','Lucas... vem rápido... eles...'),
  GO('oficina','Corra para a oficina',{r:4}),
  SC([A('antonio','oficina',-2,0,0)],[['lucas','Antônio! Olha para mim. Eu vou chamar ajuda.','scared'],['antonio','Você precisa... sair daqui.','tired'],['lucas','Cala a boca. Eu não vou deixar você aqui.','cry'],
    ['antonio','Seu pai também achava que podia consertar tudo sozinho.','tired'],['lucas','Meu pai? O que você está falando?','scared'],['antonio','Procura o Samuel... em São Bento.','tired'],
    ['narrador','Antônio morre. Lucas permanece imóvel, olhando para as próprias mãos.','']],{tp:{at:'oficina',dx:-2,dz:1.4,face:Math.PI},actorsLying:true}),
  {t:'drop_actor',ids:['antonio']},FX({emp:3,agr:4})],reward:0},
{n:18,ch:3,name:'O bode expiatório',at:'oficina',auto:true,steps:[
  PH('helena','LIGA A RÁDIO. Estão dizendo que VOCÊ matou o Antônio. O Moura emitiu mandado. Some da cidade!'),
  {t:'freeze',on:true},{t:'escape',stars:4,obj:'Você foi incriminado! Despiste a polícia'},
  PH('beto','O Ferraz limpou a mesa e te deixou com a conta. Vai pro interior. Lá ninguém procura.')],reward:0},
// ================= CAPÍTULO 4 — TERRA DE NINGUÉM =================
{n:19,ch:4,name:'Estrada sem destino',at:'vilaExit',steps:[CH(4,'Terra de ninguém'),{t:'env',time:6.2,weather:0},
  {t:'spawnCar',id:'velho',at:'vilaExit',dx:-8,dz:4,h:-Math.PI/2,type:'pickup',color:0x7a5a3a},
  {t:'enterCar',car:'velho',obj:'Pegue a picape velha do Seu Antônio'},
  {t:'travel',map:'sertao',auto:true,obj:'Siga para São Bento do Sertão pela rodovia'},
  GO('posto','Pare no posto da entrada da cidade',{car:true}),
  SC([A('frentista','posto',2,1,Math.PI)],[['frentista','Completa? Cê tá com cara de quem tá fugindo de alguma coisa, moço.','distrust'],['lucas','Só de mim mesmo.','tired'],['frentista','Aqui todo mundo foge de algo. Procura o Samuel? Casa amarela, depois da praça.','calm']])],keepCars:true,reward:0},
{n:20,ch:4,name:'Um velho conhecido',at:'samuelDoor',steps:[
  IN('samuel_house','Entre na casa do Samuel'),
  SC([RA('samuel','samuel_house',0,-2.4,0)],[['samuel','Lucas. Cê tem os olhos do Zé Carlos. Eu sabia que um dia vinha.','sad'],['lucas','O Antônio morreu falando seu nome.','cry'],
    ['samuel','O Antônio era um bom homem. Medroso, mas bom. Fica aqui. Primeiro trabalha, depois conversa. Aqui as coisas têm seu tempo.','calm']],{tp:{room:'samuel_house',x:0,z:1.2,face:Math.PI}})],reward:0},
{n:21,ch:4,name:'Poeira e silêncio',at:'fazenda',steps:[
  SC([A('samuel','fazenda',3,0,-Math.PI/2)],[['samuel','O pessoal da fazenda precisa de entrega no posto e na praça. Paga pouco, mas paga limpo.','calm']]),
  {t:'deliver',car:true,time:160,pts:[{at:'posto'},{at:'praca',dz:6},{at:'mina',dz:16}],obj:'Faça as entregas da fazenda'},
  {t:'hunters',n:2,type:'pickup',hp:90,obj:'Jagunços da mineradora te reconheceram!'},FX({emp:3})],reward:900},
{n:22,ch:4,name:'O nome do meu pai',at:'samuelDoor',steps:[{t:'env',time:19.5},
  IN('samuel_house','Volte para a casa do Samuel'),
  SC([RA('samuel','samuel_house',0,-2.4,0)],[['narrador','Samuel entrega uma caixa com fotografias, documentos e uma gravação antiga.',''],['samuel','Seu pai podia ter aceitado o dinheiro. Todo mundo teria entendido.','sad'],
    ['lucas','Por que ele não aceitou?','sad'],['samuel','Porque achava que algumas coisas não estavam à venda.','calm'],['lucas','E morreu por isso.','cry'],
    ['samuel','Morreu por uma escolha. Não quer dizer que a escolha estivesse errada.','calm'],['narrador','Lucas fecha a caixa lentamente.','']],{tp:{room:'samuel_house',x:0,z:-0.4,face:Math.PI},
    choices:[C('"Vou terminar o que ele começou."',{emp:8},null,{fx:{evidence:1}}),C('"Vou fazer o Ferraz pagar. Do meu jeito."',{agr:8},null,{fx:{evidence:1}}),C('"Isso vale muito dinheiro nas mãos certas."',{amb:8},null,{fx:{evidence:1}})]})],reward:0},
{n:23,ch:4,name:'O que restou',at:'praca',steps:[
  SC([A('helena','praca',2,0,-Math.PI/2)],[['helena','Dirigi seis horas por estrada de terra. Você podia ter mandado uma mensagem.','cross'],['lucas','Estou morto pra todo mundo. É mais seguro.','tired'],
    ['helena','Não pra mim.','calm'],['helena','Eu não preciso que você seja perfeito, Lucas. Preciso que pare de mentir para mim.','calm']],
    {choices:[C('Contar tudo: o cais, o Ferraz, o Moura',{emp:6,amb:-3},[['helena','...Obrigada. Agora a gente pode trabalhar junto.','happy']],{fx:{trust:2,evidence:1}}),C('Contar só o necessário',{amb:3},[['helena','Meia verdade ainda é mentira, Lucas.','sad']]),C('"Volta pra cidade, Helena."',{agr:3},[['helena','Não é você que decide isso.','cross']],{fx:{trust:-1}})]})],reward:0},
{n:24,ch:4,name:'De volta ao inferno',at:'posto',steps:[
  PH('beto','O mandado foi derrubado. Alguém pagou um juiz. Adivinha quem? O Ferraz quer você de volta, garoto. Vivo.'),
  {t:'clearWanted'},{t:'travel',map:'porto',auto:true,obj:'Volte para Porto Dourado'},
  GO('rodov','Vá até a rodoviária, onde tudo começou',{r:4}),
  SC([],[['lucas',{def:'Cinco anos fora, três meses de volta... e eu já sou outra pessoa.',emp:'Eu não voltei pra virar ele. Voltei pra terminar a história do meu pai.',agr:'Agora eu sei quem são. E eles vão saber quem eu sou.',amb:'Se a cidade está à venda, eu vou comprar.'},'calm']])],reward:0},
// ================= CAPÍTULO 5 — O IMPÉRIO =================
{n:25,ch:5,name:'De pé novamente',at:'ferraz',steps:[CH(5,'O império'),
  IN('ferraz','Atenda ao chamado de Augusto'),
  SC([RA('augusto','ferraz',0,-3.4,Math.PI)],[['augusto','Lucas. Lamento pelo Antônio. Uma confusão lamentável da polícia.','calm'],['lucas',{def:'Lamentável.',agr:'Uma confusão. Claro.'},'cross'],
    ['augusto','Seus bens estão liberados. E a cobertura do Edifício Mirante é sua. Um presente.','amused']],{tp:{room:'ferraz',x:0,z:0.6,face:0},
    choices:[C('Aceitar a cobertura',{amb:6},null,{fx:{set:{accepted:true}}}),C('Aceitar, fingindo lealdade',{emp:2,amb:2},[['narrador','Lucas sorri. Pela primeira vez, ele está mentindo para o Ferraz.','']],{fx:{set:{accepted:false}}})]}),
  {t:'freeze',on:false},{t:'travel',map:'porto'},GO('penthouse','Vá até sua nova cobertura'),IN('penthouse','Entre na cobertura'),
  {t:'giveProp',id:'oficina'},PH('gabriel','Mano, a oficina do Antônio tá no seu nome agora? Ele deixou pra você no testamento!')],reward:2000},
{n:26,ch:5,name:'Velhas amizades',at:'boteco',steps:[
  SC([A('rafael','boteco',1.6,0.5,-Math.PI/2)],[['rafael','Lucas! Achei que tinha morrido de verdade, irmão!','hug'],['lucas',{def:'Quase.',agr:'Onde você estava quando me incriminaram?'},'distrust'],
    ['rafael','Eu... me escondi. Fiquei com medo. Mas agora tô aqui! Tem uns caras roubando carga do porto. Bora juntos, igual antes?','scared']]),
  {t:'travel',map:'porto'},{t:'chase',at:'cais',dx:-30,dz:10,type:'van',color:0x3a3a3a,hp:220,speed:20,obj:'Pare a van dos ladrões de carga'},
  PH('rafael','Igual antigamente, hein? ...Lucas, eu sinto muito por tudo. Sério.')],reward:2500},
{n:27,ch:5,name:'A cidade à venda',at:'club',steps:[
  SC([A('beto','club',-3,1.5,Math.PI/2)],[['beto','O Posto Sertão, a Noite Dourada, o estacionamento... tudo à venda. Quem tem negócio, tem voz.','calm'],['beto','Mas lembra: cada fachada é um rastro. E cada rastro é uma prova.','point']]),
  {t:'buy',count:3,obj:'Tenha 3 negócios (o império cresce)'}],reward:1000},
{n:28,ch:5,name:'Costa Imperial',at:'mansion',steps:[{t:'env',time:21},
  SC([A('vitoria','mansion',3,2,-Math.PI/2),A('vasconcelos','mansion',-3,2,Math.PI/2)],[['vasconcelos','Então esse é o jovem empresário! O povo gosta de gente que veio de baixo. Ótimo para a foto.','happy'],
    ['vitoria','O prefeito acha que tudo é foto. Meu pai acha que tudo é preço.','cross'],['vasconcelos','E a senhorita acha que tudo é sermão. Com licença.','amused']]),
  IN('mansion','Entre na festa da mansão'),
  {t:'collect',items:[{room:'mansion',x:-4,z:-3,label:'Planilha de doações da campanha'},{room:'mansion',x:5,z:-4,label:'Fotos do prefeito com o Ferraz'}],evidence:1,obj:'Infiltre-se e fotografe os documentos'},
  PH('helena','Isso é ouro, Lucas. Caixa dois do prefeito pago pelo Ferraz.'),FX({trust:1})],reward:1500},
{n:29,ch:5,name:'O rei sem coroa',at:'costa',steps:[
  SC([A('beto','costa',2,0,-Math.PI/2)],[['beto','Rádio Esperança está falando de você, garoto. "O empresário da Vila." Os moleques te imitam.','happy'],['beto','Mas os russos do porto não gostaram. Eles vêm pra cima.','scared']]),
  {t:'hunters',n:3,type:'muscle',hp:120,obj:'Elimine os rivais que vieram cobrar território'},
  SC([A('beto','costa',2,0,-Math.PI/2)],[['beto','Agora não tem mais volta. Você é alguém nessa cidade.','calm']],{choices:[C('"Eu sempre fui alguém."',{amb:6}),C('"Eu só queria pagar umas contas, Beto."',{emp:5},[['beto','Todo rei diz isso no começo.','sad']])]})],reward:4000},
{n:30,ch:5,name:'Tudo tem um preço',at:'penthouse',steps:[{t:'env',time:22},
  IN('penthouse','Volte para a cobertura'),
  SC([RA('helena','penthouse',0,-6.2,0)],[['helena','Bonito aqui.','calm'],['lucas','Finalmente consegui alguma coisa.','happy'],['helena','Alguma coisa ou tudo aquilo que você dizia odiar?','distrust'],
    ['lucas','Você não sabe o que eu precisei fazer para chegar aqui.','cross'],['helena','Esse é exatamente o problema.','sad'],['lucas','Eu fiz isso pela minha família.','calm'],
    ['helena','Então por que sua mãe não sabe de nada?','calm']],{tp:{room:'penthouse',x:0,z:-3,face:Math.PI},
    choices:[C('"Porque tenho vergonha do que fiz."',{emp:8},[['helena','...Essa é a primeira coisa verdadeira que você me diz em semanas.','sad']],{fx:{trust:1}}),
      C('"Porque estou tentando proteger vocês."',{amb:3},[['helena','Proteger. Todo mundo nessa cidade "protege" alguém.','sad']]),
      C('"Minha vida não é da sua conta."',{agr:6},[['helena','Então eu vou embora da sua vida.','cross']],{fx:{trust:-2}})]})],reward:0},
// ================= CAPÍTULO 6 — O DONO DA CIDADE =================
{n:31,ch:6,name:'O amigo do inimigo',at:'police',steps:[CH(6,'O dono da cidade'),
  SC([A('davi','police',10,4,-Math.PI/2)],[['davi','O-oi. Sou o Davi. A Helena disse que você precisava de alguém pra... invadir umas coisas.','scared'],
    ['davi','O computador do Moura tem as gravações das "colaborações". Mas preciso estar perto do prédio pra puxar.','fear']]),
  {t:'wait',s:2},{t:'defend',at:'police',dx:10,dz:4,waves:[2,3],obj:'Proteja o Davi enquanto ele invade o sistema'},
  SC([A('davi','police',10,4,-Math.PI/2)],[['davi','Achei... Lucas, tem uma gravação do Rafael. Ele entregou onde você estava escondido. Pro Moura.','sad'],['lucas','...','cry']],{fx:{evidence:1}})],reward:1000},
{n:32,ch:6,name:'Irmãos ou estranhos',at:'campo',steps:[{t:'env',time:18.2},
  SC([A('rafael','campo',0,-6,0)],[['narrador','Rafael está sentado sozinho, no campo onde brincavam na infância.',''],['lucas','Quanto?','calm'],['rafael','O quê?','scared'],['lucas','Quanto pagaram pela nossa amizade?','calm'],
    ['rafael','Você não entende.','shame'],['lucas','Então explica.','cross'],['rafael','Eu estava cansado, Lucas! Cansado de ser o cara engraçado, o motorista, o idiota que resolve suas coisas! A gente começou junto!','furious'],
    ['lucas','Eu nunca te tratei assim.','sad'],['rafael','Não precisava. Todo mundo tratava.','sad'],['narrador','Lucas fecha os punhos, mas não se aproxima.',''],['rafael','Eu só queria ser alguém.','cry'],
    ['lucas','Você já era alguém, seu imbecil. Era meu irmão.','cry'],['narrador','Rafael começa a chorar.','']],{tp:{at:'campo',dx:0,dz:-2.5,face:Math.PI},
    choices:[C('Perdoar Rafael',{emp:12},[['rafael','Eu não mereço isso... obrigado, irmão. Vou consertar.','cry']],{fx:{set:{rafael:'forgive'},trust:1}}),
      C('Abandonar: "Some da minha vida."',{agr:4,amb:3},[['rafael','...Tá. Tchau, Lucas.','sad']],{fx:{set:{rafael:'leave'}}}),
      C('Executar Rafael',{agr:18,emp:-12},[['narrador','Um disparo ecoa pelo campo vazio. Lucas não olha para trás.','']],{fx:{set:{rafael:'kill'}}})]})],reward:0},
{n:33,ch:6,name:'Estado de corrupção',at:'police',steps:[
  PH('helena','O Moura tem um cofre na delegacia: registros de propina de dez anos. Se você pegar, a gente derruba ele.'),
  {t:'wait',s:1},IN('police','Entre na delegacia à noite'),
  {t:'collect',items:[{room:'police',x:-6.5,z:-5.4,label:'Livro-caixa do Moura'},{room:'police',x:6,z:-5.5,label:'Fichas apagadas'}],evidence:1,obj:'Pegue os registros do cofre'},
  {t:'escape',stars:3,obj:'Você foi visto! Fuja'}],reward:1500},
{n:34,ch:6,name:'A herdeira',at:'mansion',steps:[
  SC([A('vitoria','mansion',2,1,-Math.PI/2)],[['vitoria','Eu sei o que você está fazendo, Lucas. E sei o que meu pai fez com o seu.','sad'],['vitoria','Ele me criou para herdar isso tudo. Eu não quero herdar um cemitério.','cry'],
    ['vitoria','Os contratos da mineradora estão no meu nome. Se eu te der, eu caio junto.','fear']],
    {choices:[C('"Então caímos juntos. Mas de pé."',{emp:6},[['vitoria','...Tome. Antes que eu me arrependa.','sad']],{fx:{evidence:2,trust:1}}),C('"Me dá ou eu tomo."',{agr:8},[['vitoria','Você é igual a ele. Tome. E nunca mais me procure.','cross']],{fx:{evidence:1}}),C('"Juntos podemos ficar com tudo dele."',{amb:8},[['vitoria','Interessante... quem sabe um dia.','amused']])]})],reward:0},
{n:35,ch:6,name:'Cidade em chamas',at:'cais',steps:[{t:'env',time:0.5},
  PH('beto','O Ferraz soltou todo mundo pra cima de você. Morro, russos, polícia. A cidade está em chamas, garoto.'),
  {t:'defend',at:'cais',waves:[3,4,5],guns:true,obj:'Sobreviva ao ataque no cais'},
  {t:'hunters',n:3,type:'muscle',hp:120,stars:2,obj:'Os carros do Ferraz estão chegando'}],reward:5000},
{n:36,ch:6,name:'O último acordo',at:'ferraz',steps:[
  IN('ferraz','Augusto quer conversar. A sós.'),
  SC([RA('augusto','ferraz',-6,1.4,Math.PI/2)],[['narrador','Augusto serve café enquanto Lucas permanece em pé.',''],['augusto','Seu pai sentou exatamente onde você está.','calm'],['lucas','Não fala dele.','furious'],
    ['augusto','Um homem admirável. Infelizmente, confundia princípios com poder.','calm'],['lucas','Foi você que mandou matar ele?','angry'],['augusto','Seu pai fez uma escolha. Eu fiz outra.','calm'],
    ['augusto','Mas você é diferente. Construiu tudo isso em tão pouco tempo. Imagine o que poderíamos fazer juntos.','amused'],['lucas','Você acha que pode comprar qualquer pessoa?','distrust'],
    ['augusto','Não. Algumas precisam de dinheiro. Outras precisam de medo. E as mais interessantes precisam acreditar que estão fazendo o bem.','amused'],['narrador','Augusto oferece a mão. Lucas não responde... ainda.','']],{tp:{room:'ferraz',x:-3.8,z:1.4,face:-Math.PI/2}})],reward:0},
// ================= CAPÍTULO 7 — O PREÇO DA LIBERDADE =================
{n:37,ch:7,name:'Inimigo público',at:'penthouse',steps:[CH(7,'O preço da liberdade'),
  PH('helena','A reportagem saiu. O Ferraz caiu na bolsa... e seu nome está em tudo também. A polícia está indo aí AGORA.'),
  {t:'escape',stars:5,obj:'Inimigo público! Fuja da polícia'}],reward:0},
{n:38,ch:7,name:'Os intocáveis',at:'cais',steps:[
  SC([A('beto','cais',2,1,0)],[['beto','Os últimos homens do Ferraz guardam os arquivos originais num galpão do cais. Sem eles, é sua palavra contra a dele.','calm']]),
  {t:'fight',foes:[{at:'cais',dx:-6,dz:-4,role:'guard'},{at:'cais',dx:4,dz:-8,role:'guard'},{at:'cais',dx:-2,dz:-16,role:'guard'},{at:'cais',dx:8,dz:-20,role:'guard'},{at:'cais',dx:0,dz:-24,role:'guard'}],obj:'Derrube os seguranças do galpão'},
  {t:'collect',items:[{at:'cais',dx:2,dz:-22,label:'Arquivos originais do Grupo Ferraz'}],evidence:1,obj:'Pegue os arquivos originais'}],reward:3000},
{n:39,ch:7,name:'Sem distintivo',at:'police',steps:[
  SC([A('moura','police',4,6,Math.PI)],[['moura','Afastado. Trinta anos de serviço e me tiram o distintivo por causa de um mecânico.','furious'],['lucas','Trinta anos de carimbo no papel errado.','calm'],
    ['moura','Você acha que é melhor que eu?','threat']],{choices:[C('Entregar Moura à corregedoria',{emp:8},[['moura','Você vai se arrepender, garoto.','threat']],{fx:{set:{moura:'jail'},evidence:1}}),C('Deixar Moura fugir',{amb:4},[['moura','Um dia eu te pago esse favor. Ou não.','amused']],{fx:{set:{moura:'fled'}}}),C('Acabar com Moura',{agr:12,emp:-6},[['narrador','O delegado nunca mais carimbou papel nenhum.','']],{fx:{set:{moura:'dead'}}})]}),
  {t:'escape',stars:2}],reward:0},
{n:40,ch:7,name:'A última família',at:'martaDoor',steps:[
  PH('gabriel','LUCAS! Tem uns carros pretos parados na frente de casa! A mãe tá lá dentro!'),
  {t:'defend',at:'martaDoor',dz:4,waves:[3,4],guns:true,obj:'Proteja a casa da sua mãe'},
  {t:'hunters',n:2,type:'muscle',hp:110,obj:'Afaste os últimos carros do Ferraz'},
  SC([A('gabriel','martaDoor',2,2,Math.PI)],[['gabriel','Você salvou a gente... mas foi você que trouxe eles pra cá, né?','sad'],['lucas','Foi.','shame'],['gabriel','Eu queria ser igual a você. Agora eu não sei mais.','cry']],
    {choices:[C('"Não seja. Termina a escola. Seja melhor."',{emp:8}),C('"Um dia você entende."',{amb:4})]})],reward:0},
{n:41,ch:7,name:'O homem no espelho',at:'martaDoor',steps:[{t:'env',time:19},
  IN('marta_house','Visite sua mãe'),
  SC([RA('marta','marta_house',1.5,-0.9,Math.PI)],[['marta','Você está cansado.','calm'],['lucas','Um pouco.','tired'],['marta','Não estou falando de sono.','sad'],['narrador','Lucas se senta.',''],
    ['lucas','Acho que fiz muita coisa errada, mãe.','shame'],['marta','Eu sei.','calm'],['marta','Você acha que uma mãe não percebe quando o filho muda?','sad'],
    ['lucas','Eu só queria que a senhora tivesse uma vida melhor.','cry'],['marta','Eu queria que você tivesse uma vida melhor também. Não que tivesse uma vida mais cara.','sad'],
    ['lucas','E se não der mais para voltar?','cry'],['marta','Então começa de onde está.','hug']],{tp:{room:'marta_house',x:1.5,z:1.2,face:Math.PI},
    choices:[C('Abraçar sua mãe',{emp:8}),C('"Primeiro eu termino o que comecei."',{agr:4,amb:2})]}),
  PH('helena',{def:'Tenho tudo. Mas as provas também te derrubam, Lucas. A escolha é sua.'}.def)],reward:0},
{n:42,ch:7,name:'O preço da liberdade',at:'ferraz',steps:[{t:'env',time:21},
  IN('ferraz','Suba até a presidência do Grupo Ferraz pela última vez'),
  {t:'fight',foes:[{room:'ferraz',x:-8,z:-5,role:'guard',face:0},{room:'ferraz',x:8,z:-3,role:'guard',face:0},{room:'ferraz',x:9,z:5,role:'guard',face:Math.PI/2}],obj:'Passe pelos seguranças'},
  {t:'final'}],reward:0},
];
const DEMO_A={n:'D03A',ch:1,name:'A casa da tia',at:'martaDoor',steps:[
  SC([A('marta','martaDoor',.9,.2,-Math.PI/2)],[['marta','Antes de ir à oficina, passa na casa da tua tia. Ela perguntou de ti ontem.','calm'],['lucas','Passo sim, vó.','calm']]),
  GO('demoTia','Visite sua tia',{foot:true,r:1.3}),
  SC([A('tia','demoTia',1.15,0,-Math.PI/2)],[['tia','Oxe, Lucas! Tu chegou? Tua vó me contou da conta dela. Aqui também tá apertado.','concern'],['lucas','Eu queria poder ajudar as duas.','sad'],['tia','Não precisa me dar dinheiro. O Seu Jorge separou um saco de pão pra mim. Tu pode buscar?','calm']]),
  {t:'collect',items:[{at:'demoAjuda',label:'Pedido da tia recolhido',col:0xb89b6d}],obj:'Busque o pão já separado na padaria'},
  // A confirmação do collect já avisa que pegou o pão; não abrir
  // diálogo aqui, pois o palco reutiliza a tia que está em outra rua.
  GO('demoTia','Leve o pão à sua tia',{foot:true,r:1.3}),
  SC([A('tia','demoTia',1.15,0,-Math.PI/2)],[['tia','Obrigada, meu filho. Uma preocupação a menos.','happy'],['tia','O Antônio tá procurando ajuda na oficina. Pergunta pra ele.','calm'],['lucas','Vou passar lá.','calm']])],reward:0};
const DEMO_B={n:'D03B',ch:1,name:'Confusão na esquina',at:'demoEsquina',steps:[
  SC([A('vizinhoDemo','demoEsquina',1.15,0,-Math.PI/2)],[['vizinhoDemo','Olha quem apareceu. Quatro anos longe e agora lembra que tem família aqui?','confront'],['lucas','Tu não sabe o que aconteceu comigo lá.','concern'],['vizinhoDemo','Só sei que tua vó ficou aqui se virando.','confront']],
    {choices:[C('Manter a calma: “Eu voltei pra ajudar.”',{},[['lucas','Eu voltei pra ajudar. Não vim discutir.','calm'],['vizinhoDemo','Tá. Tomara que dessa vez tu fique.','calm']]),C('Impor-se: “Não fala da minha família desse jeito.”',{},[['lucas','Não fala da minha família desse jeito.','angry'],['vizinhoDemo','Calma, macho. Não quero confusão.','scared']])] }),
  GO('oficina','Siga para a oficina do Seu Antônio',{foot:true,r:2.6})],reward:0};
if(demoMode){
  CAST.tia={name:'Tia',col:'#ad7058',look:{skin:0xaa7251,shirt:0x686fa2,pants:0x454b50,shoes:0x393027,hair:0x33211b,hairStyle:'longo',hat:null,hatColor:0xc0392b,beard:null,shirtPat:'flores'}};
  CAST.vizinhoDemo={name:'Vizinho',col:'#aa744b',look:{skin:0x8d5a3b,shirt:0x748b63,pants:0x3a4754,shoes:0x302d30,hair:0x251d19,hairStyle:'curto',hat:null,hatColor:0xc0392b,beard:null,shirtPat:'liso'}};
  const offer=MDEFS[3],cut=offer.steps.findIndex(s=>s.t==='travel');
  const ending={...offer,n:'D-FIM',name:'Um corre só — gancho',steps:[{...offer.steps[0],t:'demoBarOffer'},...offer.steps.slice(1,cut),{t:'demoEnd'}],reward:0};
  const original=MDEFS[2],office={...original,steps:[original.steps[0],{t:'demoWorkshop',at:'oficina',dz:6,n:3},{t:'demoWorkshopPay'}]};
  [MDEFS[0],MDEFS[1],DEMO_A,DEMO_B,office,ending].forEach(d=>{
    const def=storyDef(d);
    if(d===office){const cleanup=def.cleanup,start=def.start;def.start=m=>{if(!STEP.demoWorkshop||!STEP.demoWorkshopPay||!STEP.demoBarOffer){missionFail('Oficina não carregou. Reabra a demo.');return;}start(m);};def.cleanup=(m,ok)=>{if(typeof demoWorkshopCleanup==='function')demoWorkshopCleanup(m);cleanup(m,ok);};}
    STORY.push(def);
  });
}else{
  MDEFS.forEach(d=>{d.steps.forEach(s=>{if(s.actorsLying&&s.actors)s.actors.forEach(a=>a.lying=true);});STORY.push(storyDef(d));});
}
})();
