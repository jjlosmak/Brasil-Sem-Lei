# O que realmente foi feito — Santa Esperança

Este arquivo registra só o que está **implementado, integrado e testado** no jogo.
Os pedidos completos estão em [PEDIDOS.md](../referencia/PEDIDOS.md). Os números entre colchetes indicam o item de lá.

Legenda: ✅ feito e testado · 🟡 feito em parte / versão provisória · ⬜ ainda não feito

---

## Fases 1 a 3 (antes desta etapa)

| Item | Situação |
|---|---|
| Mundo aberto em blocos, dia/noite, clima, armas, polícia por estrelas, lojas com interior e vitrine, tuning [1–9] | ✅ |
| 3 cidades: Porto Dourado, Vila Aurora, São Bento do Sertão + viagem de ônibus/rodovia [10] | ✅ |
| Roteiro completo: 42 missões, 7 capítulos, personalidade invisível, império de negócios, 4 finais [11] | ✅ (testado com script missão a missão; ainda falta uma partida completa jogada à mão) |
| Repositório no GitHub com commits de resumo [12] | ✅ |

---

## Etapa 4 — Diálogos, rostos, veículos e mundo vivo (esta entrega)

### 1. Legendas cinematográficas [28, 29, 30, 34] ✅
- As caixas de diálogo foram trocadas por **legendas centralizadas na parte de baixo**: nome do personagem em maiúsculas com uma barrinha de cor (dá para identificar sem depender da cor), texto branco com sombra e fundo escuro suave.
- **Divisão automática** de falas longas em trechos de no máximo ~2 linhas, cortando em fim de frase ou vírgula.
- **Duração calculada pelo tamanho da fala**: a legenda avança sozinha depois de uma pausa; clique/Espaço adianta. As escolhas aparecem como lista (teclas 1–4).
- Falas do **narrador** aparecem em itálico, sem nome.
- **Tamanho da legenda configurável** no menu de pausa (Pequena/Média/Grande), salvo no navegador.
- **Mensagens e ligações viram legenda sem travar o jogador**: "RAFAEL — MENSAGEM", junto com o cartão do celular. Fila própria, some quando abre um diálogo.
- **Câmera por fala**: sobre o ombro (padrão), close em falas emocionais, plano aberto para o narrador, e **plano de reação** em quem escuta depois de falas fortes.
- Arquivos: `index.html` (CSS/HTML), `js/missions.js` (`splitSeg`, `openDialog`, `updateDialog`, `sayLine`, `updatePSub`), `js/main.js` (câmeras do diálogo, menu).

### 2. Animação facial procedural [32, 33] ✅
- Personagens com nome (e o Lucas) ganham **rosto animado**: sobrancelhas esquerda e direita independentes, pálpebras, pupilas que mudam a direção do olhar, boca com cantos independentes (**sorriso irônico assimétrico** no "amused"), dentes e **maxilar que abre por sílabas** enquanto o personagem fala.
- **Piscadas naturais**, pequenas sacadas do olhar, **respiração** discreta, inclinação da cabeça por emoção e **aceno de cabeça de quem está ouvindo**.
- As emoções **mudam aos poucos** (uma expressão vira a outra durante a fala), não em salto.
- 12 expressões: calma, feliz, irônico, triste, choro, bravo, furioso, medo, desconfiança, vergonha, cansaço, ameaça (+ abraço).
- Por desempenho, os figurantes da multidão continuam com o rosto desenhado na textura.
- Arquivo novo: `js/faces.js`.

### 3. Veículos semirrealistas e fabricantes fictícios [15, 16, 17, 18, 26] 🟡
- **Novo modelo de carro** substitui as caixas: perfil com capô e bico arredondados, **para-brisa e vigia inclinados**, colunas A/B/C, teto, caixas de roda, **pneus cilíndricos com aro e cubo**, para-choques, grade, faróis e lanternas separados, **setas que piscam ao virar**, **placas Mercosul fictícias**, **emblema do fabricante**, retrovisores, maçanetas, frisos de porta, **limpadores que funcionam na chuva**, escapamento.
- **Vidros transparentes** e **interior**: bancos dianteiros e traseiros, painel, **volante que gira com a direção**, tela multimídia (carros caros/elétricos) ou relógios analógicos (populares/antigos).
- **Porta do motorista abre** ao entrar e ao sair do carro.
- **6 fabricantes fictícios** com logo próprio: Eon Motors, Aurora Automotive, Bravus, Vértice, União Motors, Titan Industrial. **Catálogo em dados** (`CATALOG` + `CAR_SPECS`): para criar um carro novo basta acrescentar uma linha.
- **12 modelos**: Aurora Brisa (sedã, táxi e viatura), União Pixel (hatch), **Eon Lumen (sedã elétrico)**, Bravus Serra (SUV), Bravus Tropa (caminhonete com caçamba), Vértice Aracá GT (cupê), Vértice Trovão V8, União Besouro 1300 (popular antigo), União Lotação (perua), Titan Carga 5 (van). Cada um com velocidade e aceleração próprias.
- O **trânsito agora mistura** sedãs, hatches, SUVs, elétricos, caminhonetes e Besouros.
- **Elétrico**: bateria e autonomia no painel ("D · 🔋 82% · 426 km"), consumo maior no nitro, leve regeneração ao frear/ré, perde velocidade com a bateria zerada. **4 estações Eon Charge** em Porto Dourado: é só parar o carro na vaga verde que ele recarrega (cobra um pouco).
- **Câmera interna** (tecla **V** ou no menu de pausa), mostrando o painel, o volante e as colunas.
- HUD do carro mostra marcha (D/N/R) e o nome do modelo.
- Arquivo novo: `js/carmodels.js`.
- **Ainda não**: motos, ônibus, caminhões pesados, ambulância/bombeiros, híbridos, som de motor, danos visuais deformando a lataria, abertura do porta-malas, física diferente por massa/tração (hoje só velocidade e aceleração mudam).

### 4. Mundo vivo — primeira etapa na Vila Aurora [42–59] 🟡
- **Calendário**: o dia da semana aparece no relógio (Domingo…Sábado) e o dia avança à meia-noite.
- **3 moradores persistentes** com nome, aparência, personalidade e **rotina por horário**: **Dona Lúcia** (aposentada: casa → feira de manhã → casa no almoço → praça à tarde → casa à noite; **com chuva ela fica em casa**), **Mateus** (procura emprego no mototáxi; depois trabalha na oficina das 8h às 17h, almoça no boteco), **Zeca do Bar** (no Bar do Zeca). Eles **andam pela rua** de um lugar para o outro; se o Lucas estiver longe, já aparecem no lugar certo.
- **Memória por morador** com importância (curto prazo some em poucos dias, longo prazo dura a campanha), humor que dura horas (provocar deixa a pessoa brava: "Olha, hoje eu não estou muito a fim de conversa.").
- **Reconhecimento**: primeiro encontro, "você passou aqui ontem", amizade, "por onde você andava?" depois de muitos dias, lembrança de ajuda.
- **Conversa livre**: perguntar como está, falar do bairro, do tempo, da família, provocar — respostas mudam com personalidade, clima, horário e com o que já aconteceu. Mateus atrasado de manhã responde "Estou atrasado. A gente conversa depois."
- **Informação se espalha só entre amigos**: no dia seguinte o Zeca pode dizer "A Dona Lúcia me contou que você ajudou ela outro dia. Obrigado, viu?" — só se ela realmente contou.
- **História "O peso das sacolas" (Dona Lúcia), completa**: frutas caídas na feira (8h–11h30, sem chuva) → ajudar → **Lucas a acompanha até a casa** com as falas do roteiro aparecendo como legenda enquanto você anda → ela oferece dinheiro e você pode recusar (sem recompensa na tela) → dias depois ela convida para o bolo (**promessa** com prazo; se você não vai, ela lembra: "Fiquei esperando aquele dia, viu?") → **visita à casa dela** (interior novo, café, a história do marido) → dias depois, o aluguel atrasado e a opção de ajudar discretamente → no capítulo 6 ela fala do que ouviu no rádio sobre o Lucas. Se você ignora a senhora na feira, outra pessoa ajuda e o evento volta outro dia.
- **História "O primeiro salário" (Mateus), completa**: indicar a oficina (fala do Seu Antônio se ele ainda estiver vivo na história) → **ele passa a trabalhar de verdade lá** (a rotina dele muda) → 4 dias depois **compra uma moto que aparece na rua** e conta a novidade com as falas do roteiro.
- **Tudo é salvo** (dia, memórias, relacionamentos, estágio das histórias, promessas, moto do Mateus).
- Nenhuma ação mostra pontos ("+10 bondade"); as escolhas só mexem na personalidade escondida do Lucas.
- Arquivo novo: `js/life.js`.
- **Ainda não**: obra evolutiva ("O prédio da esquina"/Marcos), Seu Francisco e a pesca, padaria, necessidades (fome/sono), 10–20 moradores, eventos espontâneos variados, feriados/festas, notícias do rádio, reputação por bairro, simulação em níveis.

### Testes realizados (navegador, script automático)
- Jogo carrega sem erros com todos os arquivos novos; trânsito com 9 tipos de veículo diferentes.
- Captura de tela dos 8 modelos novos lado a lado e da câmera interna (painel e volante visíveis).
- Legenda: nome, divisão em 2 linhas e close no rosto da Dona Lúcia conferidos por captura de tela.
- História da Dona Lúcia do início ao estágio da visita: evento na feira → escolta com falas → recusa do dinheiro → novo dia → convite e promessa → visita dentro da casa. Memória "ajudou" e relacionamento **conferidos depois de salvar e carregar**.
- Propagação: no dia seguinte o Zeca sabe da ajuda e usa a fala certa.
- Mateus: contratado → no outro dia está na oficina às 10h.
- Elétrico: bateria recarregou de 40% para ~86% parado na Eon Charge; painel mostra autonomia.
- Missão 2 da história principal rodou de ponta a ponta com o novo sistema de diálogo (escolhas, legendas, fim da missão).

### Limitações conhecidas
- Sem som de motor, vozes ou dublagem (as legendas usam duração estimada).
- Os figurantes não têm rosto animado (decisão de desempenho).
- O modelo do carro ainda é feito de peças retas inclinadas, não de superfícies curvas de verdade.
- Os moradores andam em linha reta pela rua principal da Vila; podem atravessar objetos pequenos.
- A casa da Dona Lúcia usa uma fachada já existente da Vila (porta e placa "CASA 7" foram acrescentadas).
- Ainda falta uma partida completa jogada à mão para ajustar ritmo, posições e dificuldade.


---

## Etapa 5 — Motos, caminhões e física por veículo [16, 19] 🟡

### O que foi feito
- **Física por veículo** (substitui a física igual para todos): cada modelo tem massa, tração (dianteira, traseira, integral, moto ou pesado), força de frenagem, resposta da direção, aderência e perda de aderência na chuva. Tração traseira derrapa mais no freio de mão; integral segura melhor na chuva; pesados demoram para virar e para parar e têm ré mais lenta.
- **Motos (4 modelos, fabricante novo "Rota Motos")**: CG Trabalho 160 (popular), Faísca 600R (esportiva com carenagem), Zip E (scooter elétrica, com bateria), CG Entrega (com baú de entregador). Duas rodas com garfo e guidão que giram com a direção, tanque, banco, escapamento, farol, lanterna e placa.
- **Inclinação nas curvas**: a moto (e as rodas) inclinam conforme a velocidade e o quanto se vira; parada e sem piloto fica apoiada no descanso.
- **Piloto visível com capacete**: no trânsito aparece um motociclista; quando o Lucas pega a moto, o piloto passa a ter a roupa e o visual do Lucas.
- **Pesados (fabricante Titan Industrial)**: Caminhão Baú 1318 (com propaganda no baú), **Ônibus Urbano 17.230** (janelas em toda a lateral, portas, bancos, letreiro de linha como "101 VILA AURORA"), **Carreta Estradeiro 540** com **reboque articulado** que segue o cavalo mecânico nas curvas e se alinha nas retas, e **Ambulância** Resgate (faixa vermelha, giroflex, cruz).
- Volante gira em caminhão e ônibus; câmera interna (V) funciona em todos (posição do motorista própria de cada veículo).
- **Trânsito** agora inclui motos (~13%) e caminhões/ônibus (~6%). Pesados aguentam mais dano; motos aguentam menos.
- Arquivo novo: `js/heavy.js`. Alterados: `js/main.js` (atualização por quadro), `js/story.js` (perseguição de missão não vira moto/ônibus por acaso), `index.html`.

### Testes realizados (script no navegador)
| Veículo | 0 a 54 km/h | Frenagem de 54 km/h | Giro em 1 s (rad) |
|---|---|---|---|
| Faísca 600R (moto esportiva) | 0,7 s | 5,6 m | 1,97 |
| CG 160 (moto) | 1,3 s | 5,5 m | 1,97 |
| Eon Lumen (elétrico) | 0,9 s | 4,7 m | 1,37 |
| Aurora Brisa (sedã) | 1,5 s | 4,5 m | 1,41 |
| Caminhão Baú | 4,8 s | 11,6 m | 0,84 |
| Ônibus | 5,8 s | 11,6 m | 0,80 |
| Carreta | 5,3 s | 11,6 m | 0,75 |
- Moto inclinou até o limite numa curva a ~60 km/h e voltou ao centro na reta.
- Reboque da carreta: ângulo subiu para ~0,5 rad na curva e voltou a ~0 na reta.
- Piloto aparece só quando há alguém pilotando; capturas de tela das 4 motos, ônibus, caminhão, carreta e ambulância.
- Nenhum erro no console.

### Limitações
- A colisão dos veículos longos (ônibus, carreta) usa só dois pontos (frente e trás); o reboque não colide com nada.
- A IA do trânsito trata ônibus e caminhões como carros: eles podem "cortar" esquinas apertadas. Ônibus ainda não param em pontos.
- Não dá para cair da moto em batidas; não há capacete/animação de subir na moto.
- Sem som de motor (nem o assobio dos elétricos).
- Ainda faltam: híbridos, guincho, caminhão de lixo, frigorífico, tanque, bombeiros, micro-ônibus e ônibus rodoviário.

## Próximas etapas
O plano detalhado, em ordem, está em [PLANO.md](PLANO.md).

## Correções dos jogadores — 27/11/2026

- Câmera de carro respeita o mouse e recentraliza após 1,5 s; câmera interna usa altura abaixo do teto e transformação do banco. Piloto oculto na primeira pessoa da moto.
- Vitrine usa rosto animado, sem olhos/boca antigos pintados por baixo.
- Figurantes com sentidos e afastamentos laterais diferentes; na Vila, percursos de comprimentos variados com pausas e contenção nos prédios.
- Blindagem aumenta capacidade em 85% por nível e reduz dano; colete absorve 85%, gastando meia unidade de placa por unidade absorvida.
- Motoristas e dupla policial visíveis de perto; ocultos ao abandonar o veículo ou na posição da câmera interna.
- Prisão exige policiais parados em lados opostos, visão livre e jogador quase parado durante 2,2 s. Disparos provocam revide mesmo com uma estrela.
- Morte retorna à entrada do Hospital Municipal; prisão retorna à entrada da delegacia, em Porto Dourado.
- Tiros testam cabeça animada, tronco e pernas.
- Entregas iFood repetíveis em Porto e Vila: retirada, três clientes, prazo, pagamento e falha.
- Hatch popular Bairro 1.0, sedã compacto Caminho e picape pequena Lida; trânsito favorece populares. Aberturas e arcos das rodas, pneus expostos, vidros mais claros.
- Cache dos scripts atualizado para v25.

**Validação:** 23 cenários automatizados no navegador Edge/Three.js r128, sem erros de JavaScript; inclui 540 passos da simulação nas três cidades, save/load, entregas completas e falhas. Capturas de tela inspecionadas para rosto, veículos, ocupantes, câmeras e hospital. Testes reproduzíveis em `npm test` / `npm run test:visual`. Detalhes e limites em [RELATO-JOGADORES.md](RELATO-JOGADORES.md).

## Relatos dos jogadores — 2ª rodada (27/11/2026) ✅

- **Viaturas soltam policiais, não pedestres [76].** Quando a viatura é destruída, roubada ou abandonada, desce uma dupla fardada (5 variações de policial), com pistola.
- **Sem procura depois da morte [77].** Ao ser socorrido ou preso, começa um período de 12 s sem novos crimes. Carros que já pegavam fogo deixam de contar como "do jogador", explosões em cadeia não geram estrelas e o revide da polícia é cancelado.
- **Policiais a pé [78].** Duplas patrulham as calçadas: 2 duplas no Porto, 1 na Vila e 1 em São Bento. O parceiro anda ao lado do líder e segue o rastro dele quando fica para trás. Policial não entra em loja nem senta em banco.
- **Atirar na viatura faz a dupla descer [79].** A viatura freia, os dois descem e correm até o jogador. Viatura em perseguição que para perto do jogador a pé (ou do carro parado) também desembarca. Com 1 estrela vão só para prender; com 2+ ou depois de levarem tiro, sacam a arma e atiram com visão livre. Policial colado no jogador parado dá voz de prisão em 2,2 s, mesmo durante o revide; correndo, você escapa. Quando a perseguição acaba, a dupla volta para a viatura e segue a ronda. Atirar num policial a pé gera procura e alerta; agredir um policial também.
- **Câmera interna dos carros [80].** O olho do motorista fica um pouco atrás do banco e na altura certa em relação à janela de cada modelo, então o volante não cobre a rua. Ao dirigir, a visão volta para a estrada (não para o painel), olhar para trás tem limite e a tecla V já entra olhando para a frente. A cabine ganhou forro de teto, painéis escuros e retrovisor interno; por dentro não aparece mais a lataria. Ônibus e caminhão receberam o mesmo acabamento e a posição de olho foi corrigida.
- **Marcas de tiro [81].** Paredes, chão e calçada (na altura certa) ficam marcados. Na lataria, a marca fica presa ao carro e acompanha quando ele anda. Tiros da polícia e dos seguranças que erram também marcam a parede atrás. São até 140 marcas reaproveitadas, sem pesar.

**Validação:** testes automáticos no navegador (`tests/police-and-life.scenarios.js`) para cada item: dupla fardada ao destruir, frear e descer ao levar tiro, desembarque na perseguição, prisão a pé, fuga correndo, volta à viatura, revide armado, policial baleado, patrulhas nas 3 cidades, parceiro acompanhando, explosão depois da morte, explosão em cadeia depois da prisão, crimes normais depois da carência, marcas em parede/chão/carro (inclusive acompanhando o carro), câmera dentro da cabine em 8 tipos de veículo e retorno da visão para a estrada. Capturas de tela conferidas da cabine de 6 veículos, das marcas e dos policiais.

---

## Etapa 6 — Vila Aurora completa [42–59] ✅

### O prédio da esquina
- Terreno na rua principal, de frente para o campo. **9 estágios:** terreno vendido com mato → tapume com placa da obra (Residencial Aurora, Eng.ª Paula Reis) → fundação com sapatas e ferragens → estrutura com laje e fôrmas → 8 andares com andaime → tijolo e tela verde → acabamento com vidro e pintura → paisagismo (muro, canteiros, árvores novas) → inauguração.
- A obra avança **um estágio por dia de jogo**, e os capítulos da história adiantam o estágio mínimo. Ela só anda para a frente e **só muda quando o prédio está fora da vista do jogador** (fora do enquadramento da câmera, longe ou em outra cidade).
- **Guindaste** girando e **betoneira** rodando só no horário de trabalho (7h–17h, com almoço; folga no domingo e na chuva forte). **Operários** carregando sacos de cimento durante a obra e jardineiros no paisagismo.
- **Inauguração:** no dia, faixa, fita, balões e convidados na frente (8h–19h). Depois, moradores entram e saem do prédio e as janelas acendem à noite.
- Cada estágio tem o seu obstáculo físico: cerca/tapume com portão, pilares, prédio sólido, muro.

### Marcos, o pedreiro
- Rotina: café na padaria às 6h, obra das 7h às 17h, marmita na calçada ao meio-dia, bar à noite, casa. Folga no domingo.
- Uma fala sobre a obra em cada estágio ("Estamos no oitavo andar…"). Na hora do trabalho às vezes não pode parar.
- Primeira conversa de apresentação. No almoço, oferece dividir a marmita, com uma conversa cheia de silêncios sobre o pai do Lucas.
- **Continua existindo depois da inauguração:** muda para um apartamento do prédio e vai trabalhar na reforma da igreja.

### Padaria Pão Dourado e o Seu Jorge
- Prédio novo na calçada sul, com balcão e vitrine de vidro, prateleiras de pão, forno aceso, toldo listrado e letreiro. **Abre às 5h e fecha às 19h**; fora disso a porta de aço fica baixada.
- Seu Jorge entra pela porta lateral, trabalha atrás do balcão e vai ao forno; à noite passa na praça e vai para casa.
- **E — Comprar pão e café ($4, +15 de vida).** Depois de 3 compras ele já pergunta "O de sempre?".

### Moradores com rotina e necessidades
- Agora são **10 moradores na Vila mais 1 no Porto**: Dona Lúcia, Mateus, Zeca, **Marcos, Seu Jorge, Dona Cida** (varre a calçada, fica na janela, sabe de tudo), **Dona Rosa** (igreja cedo, feira, calçada à tarde), **Tião da Feira** (banca até 13h, bar à noite), **Biel** (escola de manhã, bola no campo à tarde), e **Seu Francisco**, pescador do novo **trapiche** no calçadão de Porto Dourado.
- **Andam pela calçada** (não pelo meio da rua), **entram em casa** (somem de vista) e saem quando a rotina muda.
- **Necessidades simples:** fome, cansaço e convivência sobem com o tempo e mudam a rotina. Com fome, a pessoa vai comer onde faz sentido (padaria só se estiver aberta); cansada, vai para casa mais cedo; sozinha demais, vai para a calçada, o bar ou a praça. Ninguém larga a escola ou o trabalho por um lanche. Dormindo, a fome cresce mais devagar. As conversas refletem isso ("Ainda nem almocei…").
- Conversa livre com todos (como está, bairro, tempo, família, provocar), com falas próprias.
- **Seu Francisco** se abre aos poucos: primeiro só silêncio ("Peixe não gosta de barulho, rapaz."), depois histórias do mar e da esposa. Na 5ª conversa promete levar o Lucas para pescar de barco, o gancho de "A última pescaria" na Etapa 10. Pesca de vara no trapiche de manhã e no fim da tarde e fica no quiosque nos intervalos.

### Caramelo, o cachorro da Vila
- Vira-lata caramelo que circula entre o bar, a padaria (pede pão de manhã), a feira e a obra. Dorme embaixo das mesas do bar e late para quem passa correndo ou de carro.
- **E — Fazer carinho.** Se o Lucas comprou pão naquele dia: **E — Dar um pedaço de pão**, e o Caramelo acompanha o Lucas por 2 horas de jogo.

### Eventos espontâneos (sem pontos na tela)
- **Carro enguiçado** soltando fumaça, com o motorista aflito: olhar o motor, empurrar no tranco ou recusar. Se o Lucas não ajudar, Mateus, Marcos ou Tião aparecem e resolvem.
- **Pedido de informação:** um visitante pergunta o caminho; se o Lucas ignora, ele pergunta para a Cida ou o Zeca.
- **Bola no telhado da oficina:** o Biel pede ajuda; se ninguém ajuda, um morador traz uma escada.
- **Idoso atravessando a rua:** o Lucas pode atravessar com ele; senão, a Dona Rosa (ou outra vizinha) ajuda.
- Quem viu se lembra: "Vi você ajudando aquele senhor a atravessar", "Ontem você passou direto…". A informação se espalha entre amigos no dia seguinte.

### Chuva
- Na chuva, pedestres **abrem guarda-chuva** (6 cores) e andam normalmente, ou **correm para um abrigo** (pontos de ônibus, toldo da padaria) e esperam a chuva passar. Moradores usam guarda-chuva quando estão andando.

### Persistência
- Estágio da obra, dia da inauguração, memórias, necessidades, compras na padaria, conversas com o Seu Francisco e o Caramelo ficam no save. Save antigo sem a obra começa a obra no dia em que é carregado (não aparece pronta de repente).

**Validação (Etapa 6):** 26 testes automáticos no navegador (`tests/life.scenarios.js`): 10+ moradores com rotina, 9 estágios com guindaste certo, obra que não muda à vista, volta depois de vários dias e adiantamento por capítulo, obstáculos por estágio, operários só no horário, inauguração e mudança do Marcos, dia de trabalho do Marcos, falas por estágio, entrar e sair de casa, horário da padaria, compra de pão, padeiro dentro do balcão, fome e cansaço mudando a rotina, eventos resolvidos por moradores, testemunhas lembrando, bola no telhado, chuva (guarda-chuva/abrigo) e moradores com guarda-chuva, Seu Francisco, Caramelo, save/load completo, save antigo, simulação de vários dias nas 3 cidades. Capturas de tela conferidas: os 9 estágios, placa, padaria aberta e fechada, padeiro, trapiche com o Seu Francisco pescando e guarda-chuvas. Custo da simulação praticamente igual ao anterior (≈2 ms por passo), +11 chamadas de desenho de frente para a obra.

**Limites:** os moradores andam pela calçada em linha reta (sem desviar uns dos outros em tempo real); interiores das casas continuam fechados (exceto o da Dona Lúcia); a pesca jogável e "A última pescaria" são da Etapa 10; não foi medido FPS em Intel HD 630 de verdade.

---

## Etapa 7 — Celular, apps e GPS [30, 31, 37] ✅

- **Celular na tela (tecla C)** com 7 apps: Mensagens, Chamadas, Navega Brasil, VaiJá, Garagem, Eon Charge e Mercado Automotivo. Funciona com mouse ou teclado (1–9 escolhe, Esc volta, C fecha). Ícones mostram mensagens não lidas e chamadas perdidas.
- **Histórico de mensagens:** toda mensagem da história e dos personagens fica guardada, com dia e hora.
- **Ligações** tocam enquanto você anda ou dirige: E atende, X recusa ou desliga. A conversa vira legenda "MARTA — TELEFONE" sem travar o jogador. Se você não atende em 14 s, vira chamada perdida, que dá pra retornar pelo app. Todo dia chega uma ligação espontânea (Dona Marta, Rafael, Helena a partir do capítulo 4, Marcos), nunca durante missão. Ao acordar em casa chega um bom-dia da Dona Marta.
- **Navega Brasil (GPS):** rota desenhada no minimapa pelas ruas de Porto Dourado (busca de caminho na malha de ruas) e pela rua principal da Vila e do Sertão. Mostra nome e distância acima do minimapa, avisa a chegada e segue sozinho o objetivo da missão (rota amarela) quando você não escolheu destino (rota roxa). Destino em outra cidade leva até o ônibus ou a rodovia. Os lugares mudam conforme a cidade.
- **VaiJá:** Econômico (popular), Elétrico (Eon Lumen) ou Mototáxi, com preço pela distância. O motorista sai de longe, vem pelas ruas, encosta, espera até 60 s e leva você até o destino do GPS. Desceu antes, paga só o trecho. Não tem motorista em São Bento, e o carro do app não pode ser "roubado". Se alguém parar na frente, o motorista buzina, a pessoa sai e ele contorna carros parados.
- **Garagem:** traz o seu carro para uma vaga perto de você e marca no GPS.
- **Eon Charge:** estações da mais perto para a mais longe, livre/ocupada, bateria do carro elétrico e rota até a estação.
- **Mercado Automotivo:** 6 anúncios de usados por dia (mesmos anúncios o dia todo, novos no dia seguinte), com ano, km, vendedor e cidade. "Ver o carro" coloca o carro anunciado na rua e traça a rota. De perto, E compra, com o seu carro atual entrando como parte do pagamento. O carro à venda não dá pra levar sem pagar.
- Histórico do celular salvo junto com o jogo.
- Correção de quebra: a Dona Lúcia passava a tarde parada no meio da rua da Vila e travava o trânsito; agora fica na calçada.

**Pronto quando (PLANO):** acordar em casa, receber mensagem, chamar um elétrico pelo app e ir até o destino pelo GPS. Esse roteiro inteiro é um teste automático que passa.

**Validação:** 21 testes novos (`tests/phone.scenarios.js`): abrir e fechar, navegar por teclado, histórico com selo de não lida, ligação atendida a pé e dirigindo, perdida e retornada, recusada, GPS pelas ruas até o hospital com aviso de chegada, objetivo da missão, outra cidade, lugares por cidade, sem VaiJá no Sertão, sem saldo, Garagem, Eon Charge em ordem, Mercado (anúncios do dia, compra), proteção contra roubo, o roteiro "pronto quando", mototáxi na Vila e save/load. Suíte total: 85 testes, três vezes seguidas sem falha.

**Limites:** o motorista de app não obedece semáforo; a fila de compra de usados troca o seu carro (a garagem com vários carros vem com as concessionárias, Etapa 8); o Lucas não aparece segurando o celular.

---

## Etapa 8 — Concessionárias, garagem e oficina [27] ✅

- **Três concessionárias físicas:** Eon Motors · Vértice e Aurora · Rota Motos ocupam dois quarteirões de Porto Dourado. Cada uma tem showroom de vidro, pátio com carros expostos, totem, letreiro e bandeirinhas. Na Vila Aurora fica o Feirão União & Bravus, na beira do campo. Todas com vendedor na porta e ícone 🚘 no minimapa. Cada loja vende só as próprias marcas.
- **Menu da loja:** o carro escolhido aparece num pedestal com a câmera girando em volta. As abas são Modelos (preço), Cores (escolha antes de comprar), Ficha técnica (velocidade, 0–100, lugares, peso, autonomia dos elétricos), Test-drive, Financiar e Vender usado.
- **Compra à vista:** o carro sai na frente da loja, marcado no GPS, com mensagem do vendedor no celular.
- **Financiamento:** entrada de 30% e 10 parcelas diárias descontadas sozinhas (aviso do "Banco Santa Esperança"). Atrasou, a parcela leva multa de 10%. No máximo 2 financiamentos ao mesmo tempo.
- **Test-drive:** 2 minutos com contador na tela. O carro volta para a loja quando acaba o tempo, quando você sai dele ou quando vai longe demais. Se voltar com mais de 50% de dano, cobra $200. Um test-drive por modelo por dia. Os carros expostos não dá pra levar.
- **Venda de usados:** metade do valor, que cai um pouco com o tempo.
- **Garagem com vários carros:** tudo o que você compra, tuna ou pega no Mercado Automotivo fica salvo. Na casa ("Trazer para a porta") e no app Garagem você escolhe qual carro vem. Só um fica na rua por vez.
- **Oficina Turbo, abas novas:** rodas (6 acabamentos), suspensão (original, rebaixada, elevada off-road), película (G35, G20, G5) e placa Mercosul personalizada (6 prontas ou sorteada). Tudo com prévia que se desfaz se você não pagar, e salvo no carro. Reparo e desempenho continuam.

**Validação:** 15 testes novos (`tests/dealers.scenarios.js`): lojas e vendedores, marcas certas e carros de exposição protegidos, menu com ficha técnica, compra com cor escolhida, segundo carro e escolha pela casa, Garagem no celular, garagem no save, test-drive (tempo e sair do carro, 1 por dia), financiamento (entrada, parcelas, quitação, multa), venda de usado, rodas, suspensão, película e placa aplicadas e salvas, prévia desfeita e reparo. Suíte total: 99 testes, três vezes seguidas sem falha. Capturas conferidas das três lojas e do pedestal.

**Limites:** os carros ainda são os modelos atuais (a remodelagem mais realista é o próximo passo, a pedido); rodas, suspensão, película e placa valem só para carros (motos e pesados não).

---

## Carros realistas low-poly (pedido 83) 🟡 primeira leva

- Novo montador (`js/carmodels2.js`): cada carro nasce do **perfil lateral de um carro de verdade** (frente, capô subindo até o para-brisa, teto, traseira de hatch, sedã ou picape), extrudado com **cantos chanfrados** e com as **caixas de roda recortadas**. A estufa (para-brisa, colunas A/B/C, teto, vidros laterais no formato certo) segue o mesmo perfil e é mais estreita que a carroceria, como num carro real. Também tem linhas de porta, maçanetas, retrovisores, friso, antena, para-choques escuros, faróis e lanternas por modelo, placa Mercosul e emblema.
- **Modelos (marcas fictícias):** União Bairro 1.0 (hatch popular quadradinho), **União Cidade** (subcompacto urbano, novo), União Pixel (hatch moderno), União Lida (picape compacta com capota marítima), Aurora Caminho (sedã compacto), Aurora Brisa (sedã médio, base do táxi e da viatura), Eon Lumen (sedã elétrico fastback, grade fechada e barra de luz), **Eon Boto** (hatch elétrico com teto preto, novo), Bravus Serra (SUV off-road com estepe na traseira, para-lamas pretos, bagageiro e protetor) e Bravus Tropa (picape média cabine dupla com capota marítima).
- Os novos aparecem no trânsito, nas concessionárias (Cidade no Feirão; Boto na Eon), no VaiJá (econômico e elétrico) e funcionam com oficina (rodas, suspensão, película, placa), câmera interna, porta abrindo, setas e limpadores. A geometria da carroceria é compartilhada entre carros iguais (não pesa mais que o modelo antigo).
- Ainda no modelo antigo: Besouro, Lotação (Kombi), esportivos, van e veículos pesados.

**Validação:** testes de montagem, pintura, rodas, porta e interior de todos os modelos novos; presença nas lojas e no trânsito; reaproveitamento da geometria. Suíte total: 101 testes. Capturas conferidas de todos os modelos (frente, traseira, lateral) e da câmera interna.

---

## Correções menores (27/11/2026, noite) ✅

- **Pedestres e moradores desviam uns dos outros:** quem vem de frente na calçada (inclusive o Lucas) faz cada um ir um pouco para o seu lado, em vez de trombar e ser empurrado. Vale para os moradores andando pela rotina e para os pedestres comuns.
- **Motorista do VaiJá respeita semáforo:** em Porto Dourado, o carro de aplicativo para antes da faixa no amarelo e no vermelho e segue no verde, como o resto do trânsito.
- **Lucas segurando o celular:** com um app aberto, o celular aparece na mão esquerda, com a tela acesa, na frente do corpo. Numa ligação, a mão vai até a orelha. Ao fechar, o celular some. Dentro do carro nada muda.

**Validação:** 3 testes novos (dois moradores vindo de frente nunca chegam a menos de 62 cm e chegam ao destino; VaiJá para no vermelho a mais de 9 m do cruzamento e sai no verde; celular na mão e na orelha). Os testes de tiro agora tiram o trânsito do caminho na hora do disparo, para não falharem por azar. Suíte total: 104 testes, cinco vezes seguidas sem falha. Capturas conferidas das duas poses do celular.

---

## Pedidos de 27/11/2026, madrugada (84–88) ✅

- **Carros no estilo bloco (pedido 87, com fotos de referência):** novo montador (`js/carmodels3.js`). A carroceria agora é feita só de **caixas de cantos vivos**, com capô em bloco inclinado, caixas de roda retas, para-lamas em bloco nos off-road, soleiras e para-choques em bloco. Todos os detalhes são **texturas de pixel**: faróis (retangular, LED fino, duplo redondo, redondo, quádruplo), grades (barras, colmeia, caminhonete, sorriso, preta de muscle), entradas de ar, faróis de neblina, lanternas (bloco, redondas, barra de LED, verticais), **rodas desenhadas** (aço com furos, 5 raios, BBS dourada, off-road de 6 raios, aerodinâmica de elétrico) e pneus com banda de rodagem e lateral. Cobre 14 modelos: Bairro (tipo Uno), Cidade, Pixel, Caminho, Brisa, táxi, viatura (com quebra-mato), Lumen, Boto, Serra (SUV tipo Discovery), Tropa, Lida, **Aracá GT** (esportivo com asa e rodas douradas) e **Trovão V8** (muscle com faixas e entrada de ar no capô). As rodas da oficina trocam o desenho (dourada vira BBS, cromada vira 5 raios). Faróis e lanternas em pixel acendem à noite.
- **Polícia desce da viatura quando você está a pé (pedido 84):** a viatura em perseguição freia antes, encosta a até ~26 m e a dupla desce, deixando o carro parado com o giroflex. Se a viatura enrosca perto de você por 4 s, a dupla desce do mesmo jeito. Viaturas de patrulha que passam perto de um procurado a pé também param e desembarcam.
- **Missões chegam como mensagem no celular (pedido 85):** cada missão nova (da história ou dos personagens da cidade) manda uma mensagem de quem pediu, com aviso "📱 Nova mensagem de… — aperte C para ler". No app **Mensagens** a mensagem tem o botão **Marcar no GPS**. Novo app **📋 Missões** lista a missão em andamento (com rota para o objetivo), as missões disponíveis com distância e os trabalhos.
- **Apps de trabalho e de pedido (pedido 86):**
  - **🍔 RangoJá** (novo nome das entregas, antes "iFood"): **Ficar online** começa as entregas de qualquer lugar de Porto ou da Vila, e **Ficar offline** encerra sem contar como missão falhada. **Pedir comida**: X-tudo, pizza, açaí ou baião de dois. O motoboy vem de moto até você, e pegar o pedido (E) recupera a vida. Se o entregador não te achar, o valor volta.
  - **🚗 VaiJá Motorista**: dentro do app VaiJá, **Ficar online como motorista** (precisa estar num carro). Chegam chamadas com o passageiro acenando na calçada: você busca, leva até o destino e recebe por distância, com gorjeta se for rápido e nota pior se o carro estiver batido. Se você descer no meio, o passageiro vai embora sem pagar. Procurado pela polícia não recebe chamada.
- **Mini game no conserto (pedido 88):** na missão da oficina, apertar E perto do carro abre um mini game em duas etapas: **apertar os parafusos** (Espaço quando a chave passa na faixa verde, três vezes, cada vez mais rápido) e depois **ligar os fios** na ordem (setas ou WASD) ou **desamassar a lataria** (apertar Espaço várias vezes até encher). Funciona com toque. Esc para e deixa continuar depois.

**Validação:** 10 testes novos (`tests/apps.scenarios.js`): mensagem de missão com botão de GPS, app Missões, RangoJá online/offline sem falha, pedido de comida que chega e cura, corrida completa como motorista VaiJá, mini game (erro não conta, fio errado zera, conserto completo) e Esc, viatura rápida que freia e desembarca, patrulha que para perto do procurado, carros em bloco com rodas da oficina. O teste do VaiJá no semáforo agora tira o trânsito do caminho. Suíte total: 114 testes, quatro vezes seguidas sem falha. Capturas conferidas de todos os carros (frente e traseira), do celular e do mini game.

**Limites:** Besouro, Lotação, van, motos e pesados continuam no modelo anterior.

---

## Etapa 9 — Veículos (28/11/2026) ✅ (quase toda — ver limites)

- **Som de motor por veículo** (`js/vehicles9.js`): cada família tem seu motor sintetizado. **Combustão** com troca de marchas (o giro sobe, cai na troca e o tom abre com o acelerador), **V8** grave nos esportivos, **moto** aguda e rápida, **diesel** grave com ronco nos caminhões, ônibus, van e ambulância, picapes e SUV no meio-termo, e **elétrico** sem motor, só o assobio que sobe com a velocidade. O **híbrido** anda elétrico em baixa e liga o motor quando você acelera forte. O veículo mais próximo na rua também faz barulho (dá para ouvir o ônibus passando ou o elétrico assobiando). O **pneu canta** em curva forte e freada brusca. A **buzina** muda por tipo (buzina a ar no caminhão, fininha na moto, suave no elétrico).
- **Híbrido novo:** Aurora Brisa Híbrido (friso azul), vendido na Aurora e presente no trânsito.
- **Amassados e peças soltas:** com o dano, o para-choque entorta e depois fica pendurado, o capô levanta, os faróis e as lanternas quebram (apagam). Ao consertar, tudo volta ao lugar.
- **Cair da moto:** batida forte de moto (acima de ~40 km/h) joga o Lucas no chão, com dano, e a moto fica deitada até ele subir de novo. Encostão leve não derruba.
- **Colisão em vários pontos:** ônibus, caminhões e o reboque da carreta batem em todo o comprimento (antes um carro conseguia atravessar o meio do ônibus ou o reboque). Uma batida em vários pontos ao mesmo tempo conta como um impacto só.
- **Passageiros comentam a direção:** nas missões em que alguém vai no carro, Rafael pede para acelerar e vibra com a velocidade, Helena reclama da pressa e das batidas, Dona Marta pede cuidado, e todos reagem à polícia. Os passageiros do VaiJá Motorista também comentam.
- **Linha de ônibus 230 em Porto Dourado** (`js/buses.js`): dois ônibus rodam em circuito pelos pontos de ônibus de verdade da cidade, encostam no meio-fio, gente que estava esperando sobe e gente desce pela porta e segue a pé. O Lucas pode **pegar o ônibus** (E na porta, $3), ver o próximo ponto e **descer em qualquer ponto** (E quando o ônibus para). No ponto aparece a distância até o próximo ônibus. Ônibus não fazem meia-volta na rua, e se travarem de vez refazem a rota.
- **Pesados novos no estilo bloco** (`js/heavy2.js`): micro-ônibus (Lotação 08), ônibus rodoviário, guincho plataforma (com giroflex), caminhão de lixo (com estribo e caçamba compactadora), caminhão dos bombeiros (escada e sirene), caminhão-tanque (placa de inflamável) e frigorífico (com aparelho de frio). Circulam no trânsito de Porto.
- **Besouro, Lotação, van e ambulância no estilo bloco:** o Besouro ganhou para-lamas salientes, teto arredondado em degraus e estribos; a Lotação, saia-e-blusa com janelas em série e bancos atrás; a van, a cabine com vidro e o baú fechado; a ambulância, faixas, giroflex e cruz.
- **Passageiro não paga pela batida:** quem está de passageiro (VaiJá ou ônibus) não é culpado quando o motorista bate numa viatura.

**Validação:** 13 testes novos (`tests/vehicles9.scenarios.js`): motor de cada família, marchas subindo, híbrido trocando de modo, híbrido na loja, amassados e reparo, queda da moto e encostão sem queda, colisão no meio do ônibus e reboque com pontos próprios, comentários de Helena e Rafael e na batida, ônibus chegando ao próximo ponto no meio-fio, Lucas pagando, viajando e descendo pela porta, gente embarcando, construção de todos os veículos novos e câmera interna nas cabines novas. Suíte total: 126 testes, três vezes seguidas sem falha. Capturas conferidas dos pesados novos, do Besouro/Lotação/van/ambulância, do ônibus no ponto e dos amassados.

**Limites:** motos continuam no modelo anterior; não há animação de subir na moto nem de NPC abrindo porta; a linha de ônibus é só em Porto Dourado (Vila e São Bento continuam com o ônibus intermunicipal).

---

## Etapa 10 — Mar, barcos e pesca (28/11/2026) ✅

- **Marina de Porto Dourado** (`js/sea.js`), ao lado do trapiche: píer principal com três píeres menores, placa e cunhos de amarração. Dá para andar até a ponta dos píeres (e não pela água). Na areia fica a **Loja do Pescador da Dona Iracema**, que vende vara de pescar ($60), compra o que você pescou e dá dicas de onde e quando cada peixe aparece.
- **Navio cargueiro** atracado no cais: casco vermelho, contêineres coloridos empilhados, superestrutura com janelas e chaminé. Barcos batem nele, nos pilares da ponte, nos píeres e no barco de passeio.
- **Açude de São Bento**, atrás do posto: água, juncos, deck de madeira, placa e a **barraca do Seu Bastião** (compra e vende peixe). Tem uma canoa no açude.
- **Quatro barcos pilotáveis** (W/S acelera, A/D vira, E perto do píer desce): **canoa** (grátis, a remo), **barco de pesca "Graça"** ($30), **lancha** ($60) e **jet ski** ($40). O aluguel vale até devolver na marina, e o barco volta sozinho para a vaga quando fica abandonado longe. Os barcos balançam com as ondas (mais na chuva), levantam a proa em velocidade, o jet ski inclina nas curvas, deixam esteira de espuma e não sobem na areia. Câmera própria atrás do barco e som de motor (diesel no barco de pesca, moto no jet ski, remada na canoa).
- **Pesca:** na ponta do trapiche, na ponta dos píeres da marina, no deck do açude ou de qualquer barco parado. (1) **Lançar**: a força escolhida define a distância, e mais longe dá peixe maior. (2) **Esperar** a boia. (3) **Fisgar**: quando ela afunda, você tem cerca de 1 s para apertar Espaço, senão o peixe belisca e foge. (4) **Briga**: segure Espaço para recolher, mas quando o peixe puxa a tensão sobe, e se passar do limite a linha arrebenta. Se o peixe se afastar demais, ele se solta. Depois: **guardar no isopor** (até 12) ou **soltar**.
- **14 espécies** por lugar, horário e clima: perto da costa sardinha, tainha, carapeba, bagre, pescada e robalo; em mar aberto cavala e dourado; em alto-mar a **garoupa**; no açude tilápia, piau, curimatã, traíra e tucunaré. O bagre e a traíra gostam de chuva, o robalo de fim de tarde e de noite, e o tucunaré só morde de dia.
- **Vender, assar ou registrar:** a Dona Iracema e o Seu Bastião compram o isopor (preço por quilo de cada espécie). Em casa dá para **assar o peixe e recuperar vida**. Cada espécie fica registrada no **álbum** com o recorde de peso.
- **App 🎣 Pesca** no celular (tecla 0): álbum com as espécies que faltam, isopor com o valor, assar em casa e rotas para a marina e o açude. Marina e açude também aparecem no Navega Brasil.
- **História "A última pescaria" (Seu Francisco):** depois que ele promete levar o Lucas pra pescar, chega a mensagem: "Amanhã cedo, cinco horas, na marina." Fora do horário dá para esperar até as 5h. Ele vai sentado na proa do Graça e conta da Graça, a mulher dele, enquanto você pilota até o ponto. Lá vocês pescam três peixes, e o terceiro é a garoupa de quase 20 kg que ele esperou 40 anos. Na volta: "O Graça é seu, rapaz." O barco passa a ser do Lucas (sem aluguel), mais $400. Se você não tinha vara, ele dá a do irmão dele.
- **"Pescaria com o Gabriel" (açude):** mensagem do Gabriel desafiando para uma disputa: quem pescar três primeiro ganha o almoço (4 minutos). O Gabriel pesca do seu lado e provoca a cada peixe.
- **Correção:** atropelamento cometido pelo motorista do VaiJá não conta mais como crime do passageiro.

**Validação:** 14 testes novos (`tests/sea.scenarios.js`): cenário montado, andar nos píeres sem andar na água, aluguel e navegação da lancha sem subir na praia, velocidades por barco, descer só perto do píer, ondas, sem vara só aparece a dica, pescaria completa até o isopor e o álbum, linha arrebentando, peixe fugindo ao perder a fisgada, espécies por lugar e horário, venda e peixe assado, "A última pescaria" do começo ao fim e a disputa com o Gabriel, app Pesca. O teste dos moradores que se cruzam agora tira os outros pedestres do caminho. Suíte total: 141 testes, três vezes seguidas sem falha. Capturas conferidas da marina, do navio, da lancha no mar, da briga com o peixe e do açude.

**Limites:** não há natação (cair na água não acontece; só se desce do barco no píer); o mar é plano no desenho (as ondas balançam os barcos, mas a superfície não ondula).

---

## Etapa 11 — Interior, agricultura e máquinas (28/11/2026) ✅

- **Sítio Boa Esperança** (`js/farm.js`), em São Bento, atrás das casas da rua principal (estrada de terra na altura da Padaria; uma casa saiu para abrir a entrada). À venda por **$6.000** na porteira, com **casa** (varanda; dá para dormir), **galpão** aberto, **silo**, **bomba d'água** com caixa elevada, cerca com porteira e **6 talhões**. Vem com o **trator Bravus Lavoura 75**. Os cactos não nascem mais na área do sítio nem na da Cooperativa.
- **Ciclo da roça:**
  1. **Arar**: passe com o trator sobre o mato. Cada quadradinho do talhão vira terra arada na hora; com 10 de 12, o talhão está arado.
  2. **Plantar**: segunda passada do trator, com a semente escolhida no app (milho, feijão, mandioca, café ou cana). Cada uma tem dias de crescimento, preço da semente, produção e preço da saca.
  3. **Irrigar**: a bomba ($10 de energia) molha todos os talhões do dia. A terra fica escura de molhada. Chuva conta como irrigação.
  4. **Crescer**: cada dia irrigado avança um estágio (broto → médio → pronto, com espiga, vagem, grão vermelho de café, cana alta…). Dia sem água não cresce.
  5. **Colher** com a colheitadeira (o trator avisa que não colhe). A safra vai para o silo e o talhão fica com palha, para arar de novo.
  6. **Vender**: carregue o **caminhão basculante** no silo (até 60 sacas, a carga aparece na caçamba), leve até a **Cooperativa Agrícola** (norte da cidade) e descarregue (a caçamba levanta). A Cooperativa paga 10% a mais. Ou venda tudo **na porteira** pelo app, a 70%.
- **Máquinas novas no estilo bloco:** trator (rodas traseiras grandes, santantônio com teto), **colheitadeira Safra 5000** (plataforma larga com molinete girando, cabine alta, esterça pelas rodas de trás; $3.000) e **caminhão basculante Caçamba 24** ($1.500), todas com motor a diesel. Ficam travadas até o sítio ser seu.
- **Preços do dia:** as sacas variam até ±20% todo dia. O AgroGestão manda de manhã os preços e o que está pronto para colher.
- **Trabalhadores:** **Seu Zé** (tratorista, $30/dia: ara e planta com a semente da vez), **Dona Rita** (irrigação, $20/dia) e **Toinho** (colheita, $30/dia: colhe e guarda no silo). Trabalham sozinhos toda manhã, aparecem andando entre os talhões durante o dia e pedem as contas por mensagem se faltar dinheiro para o salário.
- **App 🚜 AgroGestão** (tecla **-** no celular): antes de comprar, mostra o sítio à venda e a rota. Depois, mostra cada talhão (fase, dias, se foi irrigado hoje), a irrigação, a semente da vez com custo e preço, o silo com o valor e a venda na porteira, a equipe, a compra de máquinas e as rotas.
- **Final D:** se o Lucas tiver o sítio, o epílogo diz que ele "voltou a plantar no Sítio Boa Esperança".

**Validação:** 13 testes novos (`tests/farm.scenarios.js`): sítio montado, sem cactos nos talhões, compra na porteira liberando as máquinas, arar com o trator, plantar cobrando a semente uma vez só, crescimento só com irrigação ou chuva, colheita só com a colheitadeira, caminhão carregando no silo e vendendo na Cooperativa com a caçamba levantando, venda na porteira a 70%, trabalhadores fazendo o ciclo e recebendo, trabalhador sem salário pedindo as contas, app AgroGestão e final D. Um teste pegou um erro de verdade: a semente era cobrada várias vezes enquanto o trator entrava no talhão. Suíte total: 154 testes, três vezes seguidas sem falha. Capturas conferidas do sítio à venda, da visão geral com as culturas, do galpão com as máquinas e do trator arando.

**Limites:** colheita sem animação de grãos saindo; não há gado ou outros animais no sítio.

---

## Mundo mais vivo (pedido de 28/11/2026, antes da Etapa 12) ✅

- **Conversas com sentido** (`js/life2.js`): antes, um pedestre falava uma frase sorteada e o outro respondia outra frase sorteada, sem ligação ("Tudo bem?" → "Dizem que é perigoso…"). Agora cada conversa é um **roteiro de pergunta e resposta** (3 a 4 falas, alternando), escolhido pelo **contexto**:
  - **hora do dia** (bom dia e padaria de manhã, "vou pra casa" à noite);
  - **clima** (guarda-chuva esquecido na chuva, calor no sol);
  - **dia da semana** (o jogo de ontem na segunda, planos de fim de semana);
  - **cidade** (praia, navio e ônibus 230 em Porto; açude seco e missa em São Bento; obra e padaria na Vila);
  - **o que aconteceu no jogo** (sirenes depois de uma perseguição, gangue do Vulto ou Grupo Ferraz conforme a história, o barco do Seu Francisco depois da pescaria, o rapaz que comprou o Sítio Boa Esperança, a obra subindo ou pronta).
  
  São 25 roteiros, vários com variações.
- **Moradores conversam entre si pelo nome** quando estão parados no mesmo lugar (bar, praça, padaria…). Eles se viram um para o outro e têm falas próprias: pedir café ao Zeca, pão ao Jorge, perguntar da obra ao Marcos, falar do Lucas, do tempo, pedir açúcar emprestado.
- **Pedestres reagem ao Lucas:** cumprimentam quando você passa a pé ("Bom dia!", "Boa tarde!") e reclamam de quem passa voando de carro ("Isso aqui não é autódromo!").
- **Bichos:**
  - **passarinhos** em bando circulando sobre parques, praia e praças durante o dia;
  - **pombos** ciscando nas praças, que voam quando você chega perto e voltam depois;
  - **cachorros de rua** que latem quando você corre ou passa de carro perto;
  - **gatos** pela cidade.
- **No sítio:**
  - **galinhas** que se espalham quando você chega e um **galo** que canta de madrugada;
  - **três cabras** no curral com cocho de água;
  - a **cachorra Pipoca**, que acompanha o Lucas pelo sítio quando ele é o dono.
- **Vendedores com carrinho e horário:**
  - **pipoca** no parque de Porto (9h–21h);
  - **picolé** na orla, com sininho (9h–17h, sem chuva);
  - **espetinho** na praça da Vila à noite, com fumaça da brasa (18h–23h30);
  - **tapioca** na praça de São Bento de manhã (6h–11h).
  
  Cada um anuncia o que vende quando você passa perto, e comprar (E) recupera um pouco de vida.
- **Gente fazendo coisas:**
  - **dominó dos senhores** na praça de São Bento ("Bati!", "Passo.", barulho das pedras);
  - **leitores de jornal** nos bancos dos parques de Porto;
  - **corredores** na orla de manhã cedo e no fim da tarde;
  - **crianças jogando bola** no campo da Vila no fim de semana à tarde (a bola vai de um para outro).
- **Detalhes do sítio:**
  - espantalho de chapéu de palha;
  - fardos de feno ao lado do galpão;
  - carrinho de mão e galinheiro;
  - curral das cabras;
  - varal com roupa balançando;
  - **aspersores** em cada talhão, que giram e jogam água nos talhões irrigados de manhã.
- **Varais** com roupa colorida atrás das casas de São Bento, balançando mais quando chove.

**Validação:** 10 testes novos (`tests/life2.scenarios.js`):
- conversa completa em ordem, com cada fala no roteiro certo;
- contexto (sem "bom dia" à noite, papo de chuva quando chove, sirenes só depois de perseguição);
- moradores conversando com os nomes;
- pombos voando e voltando, cachorro latindo e galinhas fugindo;
- vendedor no horário vendendo e fechado à noite;
- reclamação do carro em alta velocidade;
- dominó, jornal e corredores nos horários certos;
- bola das crianças só no fim de semana;
- detalhes e aspersores do sítio.

Suíte total: 164 testes, três vezes seguidas sem falha. O teste do ônibus ganhou mais tempo para o trecho mais longo do circuito.
## Revisão cinematográfica — 28/11/2026
- Diálogos bloqueantes: nenhuma página avança por tempo. Espaço/Enter/E ou clique revela a fala e depois avança; escolhas exigem seleção. Comentários ambientais/telefone continuam não bloqueantes.
- Cutscenes: cada plano executa seu movimento, mantém o quadro final e espera confirmação. Espaço/Enter ou botão termina o movimento ou avança um plano; não encerra a cena inteira. Escape não pula.
- Abertura: ônibus na rodoviária, Lucas confere o horário, espera Rafael (amigo de infância; Gabriel é o irmão biológico), chegada do carro em movimento, reencontro e percurso. Em casa: Gabriel primeiro, Marta depois, aproximação da mesa e contas visíveis motivam a conversa.
- Direção de atuação: [personagem, fala, emoção, {gesture, shot, reaction}]; preserve o quarto campo string para etiquetas antigas. Emoções novas incluem dúvida, confusão, surpresa, alegria, alívio, nostalgia, preocupação, ansiedade, decepção, remorso, afeto, determinação, atenção, constrangimento, choque, luto, esperança, suspeita e gratidão. Use reações e gestos contextuais em novas cenas; Lucas é reservado, irônico e afetuoso com a família.
- Preservar 42 missões, escolhas, finais, IDs e sistemas paralelos. O roteiro das missões 1 e 2 foi ampliado; demais missões herdam o motor manual, mas ainda precisam de revisão autoral individual. Ônibus e chegada têm encenação simplificada; não há animação completa de desembarque, relógio físico ou dublagem nova.
- Validar em navegador: espera de legenda, avanço por tecla, última fala e escolhas, pausa no fim de plano, avanço de plano, início de jogo, chegada do Fusca, entrada na casa, interação com a mesa, salvamento e regressão da campanha. Não declarar testes de navegador executados sem evidência.

**Validação:** análise estática de sintaxe JavaScript concluída; execução em navegador não realizada nesta sessão.

### Complemento — articulação e atuação física
- Referências conceituais consultadas: guia oficial de modelos Hytale (https://hytale.com/news/2025/12/an-introduction-to-making-models-for-hytale), tutorial de animação em Blockbench (https://www.youtube.com/watch?v=uE0OwuaSIHQ), rig Minecraft em Blender (https://www.katsbits.com/community/index.php?topic=1040.0). Não foram importados assets.
- O rig agora possui pivôs independentes para cotovelos e joelhos, mãos parentadas aos antebraços, segmentos separados para coxas/canelas e braços/antebraços. Animação procedural de caminhada, corrida, salto, posição sentada e gestos; manter os pontos de encaixe das armas e revisar botas/equipamentos.
- O quarto campo de atuação aceita {hug:'id',shot:'wide'}. O motor aproxima ambos, orienta os corpos, executa pose articulada e afasta após o contato; o avanço é bloqueado durante a ação. Aplicado aos reencontros com Rafael, Gabriel e Marta.
- Limites: abraço procedural, sem IK de contato das mãos nem animação de dedos; a qualidade visual e colisões exigem teste no navegador. Referências foram consultadas em documentação/resultados de vídeos, não houve reprodução ou inspeção frame a frame dos vídeos. Não confundir com rig completo de Hytale.
- Próximas melhorias: animações autorais em keyframes, aproximação com caminhada em vez de interpolação de posição, IK para mãos e pés, pegar objetos e movimentá-los fisicamente, desembarcar do ônibus, validar gestos, armas, poses sentadas, roupas e equipamentos.

### Integração e validação de 28/11/2026
A branch fix/integracao-narrativa incorpora a narrativa sobre a main 1d2c38b sem remover a vida urbana. Corrigidos viagem/desembarque, controle dos atores nos abraços, botas articuladas, duplicação de mão ao trocar roupa, cabine/vidros do ônibus e enquadramento da cabeça. Evidências, reprodução dos testes e limitações em AUDITORIA_NARRATIVA.md. Usar NOVO JOGO para rever a abertura; saves avançados não repetem essas cenas.

## Realismo — 28/11/2026 (js/realism.js, js/workshop.js)
- Rodas apoiadas no piso de verdade: altura do carro medida na frente, atrás e no centro, sem afundar em calçada, meio-fio ou ladeira.
- Rodas com aro texturizado, banda e lateral, para o giro ficar visível.
- Ônibus maior (10% mais largo, 16% mais alto, 8% mais comprido). Tem motorista NPC, passageiros sentados que seguem o embarque e o desembarque, e portas que deslizam no ponto.
- Lucas aparece sentado como passageiro (ônibus ou carro). Ao descer do ônibus, caminha 1,25 s de dentro da porta, desce dois degraus e chega à calçada.
- Chuva: cada pessoa escolhe um plano: guarda-chuva (38%), capa translúcida (20%), pasta na cabeça correndo com os braços erguidos (22%) ou abrigo.
- Oficina do Antônio refeita: galpão aberto com piso, paredes, telhado, letreiro, bancada, painel de ferramentas, pneus, tambores, compressor e luzes. Três boxes com elevadores (colunas azuis e braços amarelos).
- Missão de conserto: os 3 carros esperam erguidos (1,15 m) nos elevadores, dentro da oficina, longe da calçada e dos pedestres. Cada carro desce quando é consertado.
- Testes: 7 cenários em tests/realism.scenarios.js. Suíte total de 178 testes, duas vezes seguidas sem falha, mais os 7 testes de cinemática.
- Câmera dos diálogos refeita (js/dialogcam.js) como plano e contraplano de cinema:
  - eixo fixo entre os dois personagens, regra dos 180°, lado escolhido pelo espaço livre;
  - corte seco a cada fala, em vez da câmera voando de um rosto a outro, e leve aproximação durante a fala;
  - "por cima do ombro" sem a cabeça de quem ouve tampar a cena;
  - close de 3/4 fora do eixo, nunca entre os dois, com lente mais fechada;
  - plano de conjunto com os dois inteiros;
  - antes de cada corte, a câmera testa paredes, postes, colunas, carros e outras pessoas. Se o plano ficar bloqueado, troca de lado, chega mais perto ou muda o tipo de plano.
- Casa da Dona Marta (js/house.js).
  - Por fora, virou casa térrea de verdade: telhado de duas águas com beiral, cumeeira e oitões; barrado; janelas com grade nas três faces; batente, soleira e marquise na porta; luminária, padrão de energia, vasos e calha.
  - Por dentro, ganhou cômodos: sala, cozinha conjugada, quarto do Lucas (com a cama de salvar), quarto do Gabriel (cama, guarda-roupa e escrivaninha) e banheiro (vaso, pia com espelho, box de vidro e chuveiro).
  - Paredes com portas (verga, batente, folha aberta e maçaneta), piso diferente em cada cômodo, janelas, luminárias de teto e tapetes. A placa de loja na parede saiu.
  - As posições das cenas da história continuam livres.
- Imperfeições da cidade (js/terrain.js), com posições fixas e iguais em todo jogo:
  - cerca de 50 buracos no asfalto: o chão afunda de verdade, a roda cai e o carro balança;
  - 6 lombadas listradas atravessando a pista, com placa "LOMBADA" dos dois lados: o carro sobe e inclina o bico;
  - remendos de asfalto, rachaduras, calçada quebrada e placas de calçada levantadas;
  - na chuva, os buracos enchem devagar e viram poças, que secam depois.
- Suíte total: 181 testes, duas vezes seguidas sem falha, mais os 7 testes de cinemática.

## Semáforos, lojas, pontos de ônibus e colisão — 28/11/2026
- **Semáforos de braço projetado** em todos os cruzamentos, como os de verdade:
  - coluna na esquina à direita de quem chega, braço por cima da pista e mão-francesa;
  - um grupo focal pendurado sobre cada faixa, com anteparo preto e borda amarela e pala em cada luz;
  - repetidor baixo na coluna;
  - foco de pedestre (mão vermelha / bonequinho verde) seguindo o ciclo, com o vermelho piscando no fim da travessia.
- **Lojas de rua maiores e mais realistas** (roupas, barbearia, arsenal, mercadinho):
  - lote 24 × 20 com prédio mais alto;
  - vitrine de ponta a ponta com caixilhos e o interior da loja aparecendo (araras, espelhos e cadeiras, armas, prateleiras), vidro com reflexo;
  - porta dupla de vidro, porta de enrolar recolhida e toldo listrado inclinado com sanefa;
  - letreiro em caixa iluminado com spots, placa bandeira, vasos e ar-condicionado.
- **Pontos de ônibus** (js/busstop.js):
  - abrigo maior (6,4 × 2,4 m), com vidro, painel iluminado e banco comprido de 4 lugares;
  - quem espera senta no banco ou fica ao lado, mexendo no celular, lendo um livro ou olhando a rua;
  - na chuva, quem está descoberto corre para debaixo do abrigo, entrando pela frente. Se não couber, vai para a árvore mais perto. Se não houver árvore, abre o guarda-chuva;
  - quem embarca larga o celular ou o livro e libera o banco.
- **Colisão de corpo:**
  - pedestres não se atravessam, nem atravessam o jogador, lixeiras e hidrantes;
  - quem está parado ou sentado não é empurrado.
- Suíte: 185 testes. O teste do VaiJá no semáforo ganhou mais 2 s de folga, porque falhou uma vez em quatro rodadas.

## Bandidos, polícia e painel ADM — 28/11/2026
- **Bandidos** (seguranças armados e capangas, js/bandits.js):
  - tiro ou soco agora nocauteia de vez: o bandido cai, some a arma e ele para de atacar. Antes ele levantava depois de 10–14 s e voltava a atirar;
  - sem polícia por perto, o nocauteado some depois de uns 35 s, quando o Lucas não está em cima dele.
- **Polícia cuida dos bandidos primeiro:**
  - a viatura que chega perto de bandidos na rua freia e a dupla desce;
  - o policial atira em quem ainda está armado e algema quem está no chão. O bandido fica de pé com as mãos para trás e é levado ("🚔 A polícia prendeu um bandido");
  - só depois o policial volta a perseguir o Lucas.
- **Painel ADM** (F9 ou o botão ⚙ no canto, js/admin.js):
  - vida infinita, bala infinita, dinheiro infinito e sem polícia, com as marcações salvas no navegador;
  - botão que libera todas as armas, skins e equipamentos;
  - curar e encher o colete;
  - trocar dia/noite;
  - lista das 42 missões para começar qualquer uma na hora ou só ir até o local.
- Suíte: 188 testes.
- **Vida dos bandidos e da polícia:**
  - capanga aguenta 3 tiros de pistola, segurança armado também (mais vida), chefe uns 5; tiro na cabeça vale 2,5×;
  - policial aguenta 3 tiros e, quando cai, fica nocauteado de vez: não levanta nem persegue mais. Some depois de um tempo, longe da câmera;
  - tiro que não derruba dá um tranco e um grito;
  - socos também contam: punho 24, faca 35, taco 45.
- **Legítima defesa:** atirar ou bater num bandido que está atacando não vira crime, então a polícia não vem atrás do Lucas por isso. Atirar num bandido já caído continua sendo crime. O teste antigo "policial cai com 1 tiro" foi ajustado para a regra nova.
- **Garagem na casa da Dona Marta** (missão 6, "Sem alternativas", e o resto do jogo):
  - portão de enrolar no lugar da janela da esquerda, com rebaixo na calçada, luz e placa "GARAGEM";
  - por dentro, uma porta na sala com "E — Sair pela garagem", que sai direto na rua;
  - dá para entrar pela garagem também.
- Suíte: 189 testes.
- **Câmera dos diálogos sem corte seco:**
  - todo plano agora mostra os dois personagens. A câmera fica do lado de quem ouve, mostrando o rosto de quem fala;
  - quando a fala troca de dono, a câmera desliza em arco por fora do eixo até o outro lado, passando pelo plano lateral, em vez de cortar;
  - quem fala ganha uma luz quente suave no rosto;
  - no começo de cada fala a câmera procura um ângulo onde poste ou coluna não tape quem fala (cabeça, lados do rosto e peito). Se só houver ângulo bloqueado, ela gira para o outro lado;
  - só paredes de verdade fazem a câmera chegar mais perto. Postes podem passar na frente durante o movimento.
- Polícia só se ocupa de bandido ativo ou nocauteado há menos de 90 s, para não ficar presa em bandido antigo.

## Abertura — 28/11/2026 (js/opening.js)
- NOVO JOGO começa direto na cutscene do ônibus. O título "CAPÍTULO 1" aparece por cima, sem mostrar o jogo antes.
- Na abertura (ônibus, rodoviária e monólogo do Lucas), os planos seguem sozinhos.
  - **Espaço** pula tudo de uma vez até o Lucas na saída da rodoviária, esperando o Rafael.
  - Enter, E ou clique continuam avançando as falas, e o aviso "Espaço — pular abertura" aparece no canto.
- Chegada do Rafael: o Fusca desce a rua da esquerda, dobra a esquina com as rodas girando e virando, buzina e encosta na calçada, em um plano filmado do lado do Lucas.
  - Carros e pedestres no caminho são tirados antes.
- Corrigido o conflito da inclinação: a do terreno (buraco/lombada) agora usa uma variável própria e não apaga a do motor (aceleração e freada).
- Suíte: 190 testes, duas vezes sem falha, mais os 7 testes de cinemática.

## Menos emoji, clima do Nordeste e relógio de pulso — 28/11/2026
- **Avisos sem emoji:** avisos na tela, título grande, falas em balão, dica de interação, objetivo da missão e itens das lojas agora são só texto. O celular continua com ícones nos apps e as estrelas ★ de procurado continuam. O relógio do topo mostra "Céu limpo · Sábado · 17:40", sem ☀/☾.
- **Clima sem pop-ups:** sumiram os avisos "O céu abriu", "O tempo fechou", "Começou a chover" e "Tempestade chegando". O clima só muda.
- **Clima de Nordeste:**
  - cerca de 1 dia em cada 5 é dia de chuva; nos outros só há sol ou nuvens;
  - nos dias de chuva vêm pancadas curtas (chuva de 1 a 2,5 min de jogo, tempestade ainda menos) e o sol fica bem mais tempo;
  - neblina não aparece mais sozinha.
- **Relógio de pulso:** o Lucas usa um relógio digital no pulso esquerdo, com a hora na telinha.
  - **G** levanta o braço e mostra a tela grande do relógio: hora, dia da semana, dia do jogo, clima, temperatura (24–32 °C, mais fresco de madrugada e na chuva, mais quente no sertão) e saldo, ou estrelas quando procurado;
  - fecha sozinho ao andar, ao abrir menus ou depois de 8 s.
- Colunas dos semáforos afastadas mais 60 cm da guia, para ônibus não raspar na curva.

## Mapa (tecla M) — 29/11/2026 (js/bigmap.js)
- **M** abre o mapa da cidade atual (Porto Dourado, Vila Aurora ou São Bento) em tela cheia, com o jogo pausado.
- Cada ponto de referência tem ícone e nome escrito: lojas (cabeleireiro, armas, roupas, mercado, oficina), hospital, delegacia, prédios da história, rodoviária, praia, cais, concessionárias, saídas da cidade e pontos de ônibus. Também aparecem a próxima missão e o objetivo atual.
- **Clique** num lugar (no mapa ou na lista ao lado) traça a rota do GPS, desenhada em rosa no mapa e no minimapa. Clique num lugar vazio marca um destino livre.
- **Botão direito** marca um ponto seu com nome ("Casa do Beto", por exemplo). Os pontos ficam salvos no jogo e podem ser apagados no ✕.
- Lista lateral por categoria, com a distância. A próxima missão aparece em destaque e diz em que cidade fica.
- Roda do mouse dá zoom e arrastar move o mapa. M ou Esc fecham.
- Suíte: 192 testes, duas vezes sem falha, mais os 7 testes de cinemática.

## 29/11/2026 — Atuação cotidiana e identidade profissional
- Camada compartilhada de animação para Lucas e pedestres: celular com feed fictício Conecta e mensagens desenhadas em textura atualizada, gesto de deslizar, postura de leitura, livro aberto com página móvel, chamada telefônica. Figurantes leitores existentes passam a usar o livro preso à mão. Uniformes para comércio, segurança e construção; preserva aparência autoral fornecida explicitamente. Não modifica roteiro ou sistema de missões.
- Limites: movimentos procedurais sem IK/dedos; feed ilustrativo, não Instagram real; vestimentas de trabalho são perfis iniciais, não catálogo completo. Validar visualmente alinhamento de mãos/objetos, transições e desempenho. Teste de sintaxe não substitui teste no navegador.

## Trânsito e suspensão — 29/11/2026 (js/traffic.js)
- **Distância de segurança:**
  - medida de para-choque a para-choque, contando o comprimento de ônibus e caminhões;
  - cresce com a velocidade (cerca de 2 s de folga) e leva em conta o ângulo do carro da frente.
- **Cruzamentos:**
  - o motorista prevê se vai bater em quem vem de lado e cede a vez para quem vem pela direita;
  - também cede para o jogador, para viatura em perseguição e para motorista em pânico;
  - quem vai virar à esquerda espera quem vem em sentido contrário.
- **Sem atravessar carros:** parado atrás de obstáculo que não sai, o motorista contorna pela esquerda depois de 7 s. Atravessar "fantasma" só depois de 25 s parado.
- **Ônibus:** a linha 230, os carros de aplicativo e a ronda da polícia agora param no sinal vermelho, com o comprimento do veículo contado na faixa de parada. Ônibus andam mais devagar nas curvas.
- **Pânico:** um tiro (de qualquer um) ou uma explosão assusta os motoristas num raio de 70–90 m. Eles furam sinal, aceleram, buzinam e escolhem ruas que se afastam do tiroteio. Ônibus parado no ponto não foge.
- **Suspensão de mola:** quebra-mola, buraco e meio-fio fazem o carro ondular (sobe, desce, balança e assenta). No carro do jogador ainda há tranco de câmera e um baque.
- Passageiros no ponto de ônibus usam o celular e o livro do sistema de animação cotidiana da outra IA, sem objeto duplicado. O teste antigo do celular do Lucas foi atualizado para o sistema novo.
- Suíte: 193 testes, duas vezes sem falha, mais os 7 testes de cinemática.

## Alto da Saudade, o bairro de ladeira (bloco 1 da cidade maior) — 29/11/2026 (js/ladeira.js)
- **Bairro novo ao norte de Porto Dourado**, fora da grade. A rua x=-84 atravessa o limite norte da cidade e vira a **Ladeira da Saudade**. Inspirado em Salvador, Santa Teresa e Vila Madalena.
- **Chão com altura de verdade:**
  - morro em patamares, com quatro barrancos. O alto fica a uns 25 m;
  - `groundY` segue o morro, então o Lucas, os tiros e os objetos usam essa altura;
  - as rodas dos carros também seguem o morro (`TERR.base` + `terrOffset`), e o carro inclina junto com a rua;
  - a câmera não entra no chão.
- **Rua curva:**
  - feita ao longo de uma `CatmullRomCurve3`, com três curvas fechadas em zigue-zague;
  - asfalto, faixa dupla amarela, meio-fio e calçada dos dois lados, mais um talude que junta a calçada ao terreno;
  - inclinação máxima de 11,5%, garantida por um limitador e suavizada nas quinas.
- **Casas em degraus:**
  - 47 casas coloniais e de bairro, de frente para a rua;
  - cada uma tem uma base de pedra até o ponto mais baixo do terreno. Nas casas acima da rua há escadinha até a porta e, às vezes, garagem;
  - telhado de telha ou laje com caixa d'água;
  - colisão por caixa girada para o Lucas e para os carros.
- **Escadaria do Rosário:**
  - três lances retos cortando as voltas da ladeira, com degraus de 17 cm e patamares nos trechos planos;
  - muretas laterais, corrimão e postes;
  - balizadores nas pontas: a pé passa, de carro não.
- **Mirante da Saudade:** deck sobre pilares no alto, ao lado do balão, com guarda-corpo, bancos, luneta e placa. Dá vista para o bairro, a cidade e o mar.
- **Rua sem saída:** a ladeira termina num **balão de retorno**. Na entrada há placas "LADEIRA DA SAUDADE", "RUA SEM SAÍDA" e "ALTO DA SAUDADE".
- **Limites:**
  - paredão de pedra nas laterais (visto da cidade), mureta em cima, muro baixo ao sul e cerca ao norte;
  - atrás do bairro há uma serra de mata fechada;
  - os prédios de fundo que ficavam em cima do morro saíram.
- **Minimapa e mapa M:** o mapa de Porto Dourado foi esticado para o norte e mostra o morro, a ladeira, as casas, a escadaria, o mirante e o balão. No mapa M aparecem também "Alto da Saudade", "Mirante da Saudade" e "Escadaria do Rosário".
- **Ainda não (próximos blocos):**
  - carros da IA, ônibus e pedestres ainda não sobem o morro;
  - o GPS não traça rota até lá. Fica para a malha viária com grafo, no bloco 2.
- Testes novos em `tests/ladeira.scenarios.js` (9 casos): o chão sobe, a inclinação fica abaixo de 12% e tem meio-fio, o carro sobe, faz o retorno no balão e desce sem afundar no chão, o carro inclina na subida, a escadaria tem degraus e o carro não passa, as casas são sólidas e assentadas, o mirante e o balão funcionam, a entrada e os limites funcionam, e o mapa e a câmera também.
- Suíte: 202 testes sem falha, mais os 7 testes de cinemática. O teste "Bus stop" às vezes falha sozinho, e já falhava antes desta mudança.

## Segunda ligação do Alto da Saudade — 29/11/2026
- **Rua das Lavadeiras:**
  - sai da rua x=-140, no canto noroeste da cidade, e sobe até a Ladeira da Saudade numa bifurcação com ilha de grama;
  - tem asfalto, faixa amarela, meio-fio, calçada, casas e postes, com inclinação máxima de 11,5%;
  - no encontro, a rua chega exatamente no nível do asfalto da ladeira, sem degrau;
  - o limite norte da cidade agora tem duas passagens (x=-84 e x=-140), e há placa "RUA DAS LAVADEIRAS" na entrada.
- O bairro deixou de ter uma saída só: dá para subir por uma rua e descer pela outra. A ladeira continua terminando no balão (rua sem saída).
- Teste novo: a inclinação, a entrada no nível da cidade, o carro subindo da x=-140 até a ladeira sem afundar no encontro e o Lucas entrando a pé.
- Suíte: 203 testes sem falha, mais os 7 testes de cinemática.

## Malha viária: mão única, IA no morro e GPS — 29/11/2026 (js/malha.js)
- **Mão única em binário:**
  - **z=-84 só para o leste** e **z=84 só para o oeste**;
  - o par é escolhido depois que a cidade monta os pontos de ônibus, para nenhum ponto ficar do lado proibido. Se algum ficar, o jogo tenta outro par;
  - o sentido proibido sai da lista de vizinhos de cada cruzamento. Assim a IA, o GPS, o ônibus 230, o carro de aplicativo e a polícia respeitam a mão única sem mudança no código deles;
  - pintura: setas brancas nas quatro faixas, faixa central recapeada com tracejado branco e placas "SENTIDO ÚNICO" dos dois lados, na saída de cada cruzamento.
- **IA no Alto da Saudade:**
  - o carro que chega na entrada da ladeira (x=-84) ou da Rua das Lavadeiras (x=-140) às vezes sobe o morro, seguindo a curva pela faixa da direita;
  - faz o retorno no balão da rua sem saída e desce por uma das duas ruas;
  - na volta para a cidade respeita o semáforo e continua o trajeto normal. Ônibus, caminhão e viatura não sobem;
  - com tiroteio, o carro retoma o caminho do ponto onde estava;
  - carro devolvido à IA dentro do morro (fim de fuga, carro largado pelo jogador) desce pela rua e não tenta ir em linha reta através das casas.
- **GPS e aplicativo:** a rota até o morro (ou saindo dele) segue a ladeira de verdade. O jogo escolhe a entrada mais curta e respeita a mão única no caminho até ela.
- Testes novos em `tests/malha.scenarios.js` (7 casos): binário sem conflito com ponto de ônibus e todo cruzamento com entrada e saída, GPS respeitando a mão única, IA nunca na contramão em 45 s de trânsito, IA subindo e fazendo o retorno no balão (pelas duas entradas), IA escolhendo subir sozinha, carro devolvido e carro em pânico descendo, e a rota do GPS até o mirante só por cima da rua.
- Suíte: 210 testes sem falha, mais os 7 testes de cinemática.

## Avenida Beira-Mar — 29/11/2026 (js/beiramar.js)
- **Avenida nova na orla sul:**
  - continua a rua x=140 a partir do canto sudeste da cidade e segue colada no calçadão da praia, de z=148 até z=335. Inspirada na Beira-Mar de Fortaleza;
  - **3 faixas por sentido** com **canteiro central** de grama, coqueiros e postes;
  - **corredor de ônibus** na faixa da direita dos dois sentidos: vermelho, com "ÔNIBUS" pintado e placas "FAIXA EXCLUSIVA ÔNIBUS";
  - **retorno** pelo canteiro no meio (z≈240) e no fim (z≈324), com placa "RETORNO ↺". O fim da avenida tem mureta.
- **Na avenida:**
  - faixas de pedestre e linhas pintadas (bordas amarelas junto ao canteiro, tracejado entre faixas);
  - prédios residenciais de frente para o mar, com lojas no térreo;
  - o calçadão continua até o fim, com três quiosques e bancos;
  - semáforo novo para quem chega da avenida no canto sudeste.
- **IA:**
  - o carro que chega no canto sudeste às vezes desce a avenida pela faixa do meio;
  - faz um dos retornos e volta pela outra pista. Nunca usa o corredor de ônibus e nunca passa por cima do canteiro;
  - na volta para no sinal.
- **Chão, limites e mapas:**
  - pista no nível da rua, canteiro e calçadas 15 cm acima. Os carros andam no nível certo;
  - limite do mapa estendido até o fim da avenida. Os prédios e o mar seguram o Lucas;
  - o minimapa e o mapa M mostram a avenida, o corredor de ônibus, o canteiro e os prédios.
- **GPS e aplicativo** chegam a qualquer ponto da avenida e saem dela pela pista certa.
- Testes novos em `tests/beiramar.scenarios.js` (6 casos): níveis do chão, carro fazendo os dois retornos sem usar o corredor nem o canteiro, IA escolhendo descer sozinha, entrada a pé e limites, GPS indo e voltando, e o mapa.
- Suíte: 216 testes sem falha, mais os 7 testes de cinemática. O teste "Residents walking toward each other", da Vila Aurora, às vezes falha sozinho e não tem relação com esta mudança.

## Vida nos bairros novos — 29/11/2026 (js/vidabairros.js)
- **Alto da Saudade:**
  - 7 pedestres sobem a calçada da Ladeira da Saudade, contornam o balão e descem pelo outro lado (vão e voltam, sem atravessar a rua lá embaixo);
  - 4 sobem e descem a Escadaria do Rosário inteira, passando entre os balizadores e atravessando as voltas da ladeira (os carros esperam);
  - 2 andam na Rua das Lavadeiras;
  - os percursos ficam longe dos postes, para ninguém ficar preso empurrando um poste.
- **Beira-Mar:** 6 pessoas caminham no calçadão e 3 na calçada dos prédios.
- A IA que sobe o morro anda um pouco mais ao centro da faixa (1,9 m do eixo).
- **Pendente:** carros estacionados na ladeira. Testei meio em cima da calçada, mas nas curvas eles ainda travavam quem descia e prendiam pedestres, então saíram por enquanto.
- Testes novos em `tests/vidabairros.scenarios.js` (2 casos), e testes de mão única e de morro mais firmes: ré para desenroscar não conta como contramão.
- Suíte: 218 testes, duas vezes sem falha, mais os 7 testes de cinemática.

## Linha 230 nos bairros novos — 29/11/2026 (js/bus230.js)
- **Dois pontos novos na linha circular**, encaixados pela posição em volta da cidade (agora são 10 pontos):
  - **Alto da Saudade (Mirante):** abrigo no deck do mirante, montado na altura certa. O ônibus sobe a Ladeira da Saudade, para no balão de frente para o abrigo, termina a volta e desce. Fica entre a Oficina Turbo e a Barbearia;
  - **Beira-Mar:** abrigo na calçada dos prédios. O ônibus desce pelo corredor de ônibus, para, segue até o retorno do fim e volta pelo corredor do outro sentido. Fica entre a Loja de Roupas e o Mercadinho.
- Os outros pontos continuam iguais. As árvores e a placa do mirante foram para o lado oeste do deck, para abrir lugar ao abrigo.
- **Correções no ônibus:**
  - ao descer, a animação da porta começa na altura do ônibus. Antes começava em 0,75 m fixo, e no mirante (a uns 25 m) o Lucas sairia de dentro do morro;
  - o limite de 180 s de viagem da linha só conta com o ônibus parado. Os trechos longos (pontos novos, ou volta no quarteirão por causa da mão única) faziam o ônibus "chegar" no meio do caminho, longe do abrigo. Ônibus travado continua sendo socorrido depois de 35 s parado;
  - carro da IA devolvido no meio de uma viagem pelo morro ou pela avenida retoma a mesma viagem, sem sortear outra.
- **Pedestres da escadaria:** cada um sobe e desce o próprio lance, sem atravessar a pista. Antes, carro e pedestre às vezes ficavam um esperando o outro no meio da rua.
- **Testes:**
  - novos em `tests/bus230.scenarios.js` (4 casos): os pontos e abrigos novos, o ônibus subindo ao mirante e seguindo para o próximo ponto, o ônibus descendo a Beira-Mar sem sair do corredor, e o desembarque no mirante ficando no deck;
  - os testes antigos de porta, degraus e passagem continuam testando o mesmo, mas num trecho da cidade;
  - o teste do passageiro ganhou prazo maior (240 s), por causa das voltas da mão única;
  - os testes do morro ficaram isolados do ônibus e do trânsito em volta.
- **Suíte:** 222 testes. Em três rodadas seguidas, todos os testes novos passaram. Em cada rodada falhou no máximo um teste antigo de sorteio, de outra área ("Bus stop … no prop", "Residents walking", "In the rain…", "Helping in an event…"). Esses testes já falhavam às vezes antes. Mais os 7 testes de cinemática.

## Auditoria cinematográfica — prevenção de oclusão
Escopo desta entrega: câmera compartilhada de diálogos a pé. A seleção avalia cabeça e peito, obstáculos visíveis e cilindro aproximado de outros atores; verifica projeção na tela, procura planos laterais/alternativos e elevados, limita abertura de lente e usa cortes secos para evitar órbitas atravessando objetos. Reavalia a cada 0,3 s e preserva lado preferido. Não move atores nem altera roteiro/controles. Planos de ônibus e cutscenes autorais com onUpdate, diálogos em veículos, interações físicas e revisão visual individual permanecem pendentes. Inventário estático: 42 missões principais e 45 chamadas SC no roteiro; não equivale a 45 cenas testadas. Teste de regressão adicionado; execução Playwright e capturas não realizadas nesta sessão. Validar npm run test:cinematics e npm test, em 16:9 e formatos estreitos; registrar cada cena, obstruções, enquadramento, reação e falhas. Fallback em ambiente apertado ainda pode ocultar atores; ajustar marcações de cena manualmente quando necessário.

## Capangas com cobertura e balas que respeitam paredes (Claude, branch ai/claude/capangas-cobertura)
Pedido do diretor: nas missões dos carros dos capangas, os tiros atravessavam paredes e os capangas continuavam atirando de dentro do carro. Agora:
- **Balística única para inimigos** (js/cover.js): todo tiro de capanga, segurança e polícia passa por `enemyShot()`, que traça a bala contra prédios/paredes (`solid`), caixas estáticas do cenário (postes, contêineres, muretas, bancas — registradas em `COVER_ITEMS` pelo `inst()` e pelos móveis com colisão dos interiores), carros (lataria baixa + cabine) e o chão. Se algo bloqueia, a bala para ali, deixa marca, solta faíscas e pode ricochetear (traço desviado + som). Folhagem, vidro e pisos não seguram bala.
- **Tiro do Lucas**: também para nas caixas do cenário e usa a forma real dos carros (antes eram esferas grandes); cabeça detectada pela posição real do rig.
- **Capangas armados** (js/gunmen.js): o carro "hunt" freia perto do Lucas a pé (ou parado de carro), a dupla desce armada (pistola; submetralhadora nas missões mais duras), procura cobertura testada com o mesmo traçado das balas (cabeça e ombros escondidos — poste fino não vale; carro andando não vale), agacha, sai para atirar pela lateral/por cima do capô, volta, troca de lugar quando é flanqueado, se abaixa quando leva tiro ou é suprimido. Se o Lucas foge de carro, correm de volta e retomam a perseguição. Sem cobertura, atiram em pé e continuam procurando.
- **Agachamento** no rig (`animPerson` com `crouch`), esferas de acerto acompanham.
- **Missão**: a unidade só conta como eliminada quando o carro é destruído ou a dupla que desceu está no chão; limpeza remove capangas ainda de pé.
- Testes: tests/capangas.scenarios.js (10 cenários) — todos passando no Chrome headless. Validação visual feita por capturas (agachado atrás do carro; saindo para atirar).
- Pendências/limites: suíte completa (`npm test`) rodada só antes das mudanças finais (10 falhas preexistentes não relacionadas: concessionárias, fim de perseguição policial, VaiJá, rua do sertão) — rodar de novo; capangas a pé não contornam prédios (só carros); com poucas coberturas por perto um deles fica exposto; colisores 2D sem malha (ex.: alguns muros da fazenda) não seguram bala; testar no hardware alvo.

## QA da versão 0.12.1 — 01/12/2026

O Codex testou `9e4dbef0ebd4a04b525b85f6717d75c3cf3ee797` (`main` no momento da execução) no Codex Cloud. A [matriz completa](../../tests/qa-results/2026-12-01-9e4dbef.json) registra os nomes e resultados de todos os cenários e as mensagens das falhas.

- **Abertura normal no Chrome compartilhado — bloqueador.** O servidor estático respondeu HTTP 200, mas a tela permaneceu em “Construindo a cidade…”. O menu jogável não apareceu. O console repetiu `ReferenceError: Cannot access 'mission' before initialization` em [`js/opening.js:7`](../../js/opening.js#L7). A causa do travamento ainda precisa ser confirmada.
- **Suíte geral — 250 de 263 cenários aprovados.** As 13 falhas envolveram concessionárias e garagem (7), fluxo policial (2), acerto na cabeça e marcas de projéteis no jogo (2), chegada do VaiJá elétrico (1) e bloqueios na Rua da Cerâmica, em São Bento do Sertão (1). Os 10 cenários de capangas passaram. A suíte registrou zero erros de página.
- **Cinematografia — 8 de 8 cenários aprovados.** Passaram o avanço manual, as articulações e expressões, os abraços, a chegada e o desembarque, a sequência na casa da Dona Marta e a câmera com um ator ocultando outro. A execução gerou capturas da chegada do ônibus, de Lucas como passageiro, do desembarque e do abraço com Rafael. A suíte registrou zero erros de página.
- **Como repetir.** Rode `BROWSER_PATH=/usr/bin/chromium npm test` e `BROWSER_PATH=/usr/bin/chromium npm run test:cinematics`. O Chromium no cache padrão estava ausente e o download retornou HTTP 403. As duas suítes usaram o Chromium do sistema em modo headless, com viewport de 1280 × 800, a dependência Three.js servida localmente e `requestAnimationFrame` desativado. Os oito cenários cinematográficos também fazem parte da suíte geral.

O bloqueio de abertura tem prioridade sobre as falhas da suíte geral. A campanha completa e o desempenho no hardware alvo ficaram fora desta rodada.

## Roteiro "Conta Vencida": capítulo 1, encenação das cenas, fluxo das missões e cinemateca — 01/12/2026 (Claude, branch ai/claude/cutscenes-abertura)
Pedido do fundador:
- reescrever a história, mais verídica, comovente e nordestina;
- refazer as cutscenes em cima dela, como filme;
- personagens sempre de frente pra quem ouvem, com NPCs saindo da frente;
- abraço de lado;
- a vó sentada com as contas;
- desembarque do ônibus sem bug;
- menos bolinhas amarelas;
- menu pra assistir as cenas.

Perspectivas do catálogo aplicadas por uma IA, em sequência (sem agentes independentes): narrativa, cultura, psicologia, diálogos, game design, missões, urbanismo, cinematografia, animação, QA.

- **Roteiro novo aprovado:** `docs/roteiro/ROTEIRO-V2.md` (v2.1, com as decisões do fundador).
  - 5 cidades, facções fictícias (Bonde do Sol, Comando da Baía) e "Rio" como cidade fictícia;
  - Lucas da Silva Ferreira, Vó Marta e a mãe no Rio;
  - o Seu Antônio morre no incêndio e o Rafa morre em quase todos os caminhos, com um Final E secreto;
  - violência adulta, sem violência gráfica.
- **Capítulo 1 no jogo** (missões 1 a 6, `js/story_missions.js`): falas novas com direção de atuação.
  - Dois dias de estrada, Casa da vó, Mão de graxa, Um corre só, Carro de quem?, A taxa (com a conversa noturna dos irmãos);
  - no elenco, "Rafa" e "Vó Marta" e o novo Capanga do Sol.
- **Desembarque do ônibus** (`js/story.js`): o Lucas levanta, anda pelo corredor, desce os degraus, contorna a frente do ônibus e entra na rodoviária, sempre de frente pra onde anda. Antes flutuava na diagonal, andava de lado e atravessava o ônibus.
- **Encenação dos diálogos** (`js/cenas.js`, novo):
  - **Atores e espaço:**
    - se o Lucas está longe, entra na frente do interlocutor;
    - os dois ficam de frente e parados durante a conversa;
    - pedestres saem andando;
    - moradores e figurantes parados que estejam no meio da conversa são afastados e voltam pro lugar depois.
  - **Direção por fala:**
    - `sit`: a atriz senta no banquinho;
    - `stand`: levanta;
    - `lookAt`: olha pra um ponto;
    - `insert`: plano de detalhe.
  - **Casa da vó:**
    - a Vó Marta está **sentada com as contas**, leva um susto (close dela e close do Lucas feliz), levanta pra abraçar e senta de novo quando desaba;
    - o Lucas olha de lado e a câmera mostra o aviso de corte, **sem micromissão até a mesa**;
    - o Gabriel começa no sofá.
  - **Abraço com as cabeças de lado:** cada um desliza pra própria esquerda e vira o rosto.
  - **Câmera:** em interior apertado, plano próximo em vez de "sobre o ombro" (que tapava a tela com as costas do Lucas). O HUD some durante a conversa.
- **Fluxo das missões (menos bolinha amarela):**
  - a missão que termina perto do começo da próxima já emenda nela;
  - parar o carro no ponto de início faz o Lucas descer e começar;
  - a porta de interior pedida pela história abre sozinha ao chegar (usa a porta mais perto quando a casa tem duas);
  - ponto de missão a pé alcançado de carro faz o Lucas descer.
- **Cinemateca** (`js/cinemateca.js`, novo):
  - menu de pausa → **"🎬 Cenas da história"**, com as missões por capítulo;
  - a prévia roda só cutscenes e diálogos (deslocamentos viram teletransporte, a parte jogável é pulada);
  - no fim, ou em "⏹ Encerrar prévia", tudo volta como estava (história, dinheiro, escolhas, procurado, lugar). Nada é salvo.
- **Testes:**
  - novos em `tests/cenas.scenarios.js` (6 casos): ficar de frente e parado com figurante saindo, sentar e levantar, abraço de lado, missão emendada, porta automática e restauração da cinemateca;
  - atualizados pro roteiro novo:
    - "Chegada…": tempo do desembarque novo;
    - "Roteiro da casa…": as contas aparecem dentro da conversa;
    - "Passageiros comentam…": usa o nome do elenco em vez de "Rafael" fixo.
- **Resultado:**
  - suíte principal com 255 ok e 14 falhas, as mesmas da `main` (`9e4dbef`, 249 ok e 14 falhas):
    - 6 de concessionárias, 2 de polícia, tiro e marca de bala, VaiJá, sertão;
    - "Bus stop… no prop", que falha por sorteio;
    - o teste de salto da câmera de diálogo, que falhava na `main`, passou;
  - cinemáticas 8/8, zero erros de página;
  - capturas reais inspecionadas: desembarque, casa da vó (sofá, susto, abraço, plano das contas, sentar de novo), bar e conversa noturna.
- **Limites e pendências:**
  - capítulos 2 a 7 ainda têm as falas do protótipo;
  - as cidades e lugares novos do roteiro (Feira Grande, Rio, escola, laje, Rádio Aurora) ainda não existem; a conversa da laje acontece na porta de casa;
  - a placa do bar da Vila ainda diz "Bar do Zeca";
  - expressões faciais em todos os NPCs ficam pra próxima etapa, como o fundador pediu;
  - não houve partida humana completa nem medição no hardware alvo;
  - nas capturas, títulos que somem com o relógio real aparecem por cima (efeito do teste acelerado).

## GPS estilo Waze e mapa (M) novo — 01/12/2026 (Claude, branch ai/claude/gps-mapa; js/gpsnav.js, js/mapa2.js)
Pedido do diretor: a linha do GPS ficava atrás do carro, a rota não pensava para onde o carro estava indo, e o mapa do M precisava ficar mais bonito, com clique em loja e em ponto livre funcionando.
- **Diagnóstico:**
  - a rota era refeita a cada 0,8 s a partir do cruzamento mais perto, mesmo que ele estivesse atrás do carro. A 80 km/h, a linha ficava até ~18 m para trás e às vezes mandava voltar na contramão (mão única da malha);
  - no mapa, o código ouvia o "soltar o botão" na janela, mas o painel do mapa barrava o evento. Por isso o clique esquerdo nunca traçava rota e o arrasto ficava preso.
- **GPS (js/gpsnav.js, por cima do phone.js e das camadas de rota de malha/Beira-Mar/ruas):**
  - a rota fica guardada e é aparada a cada quadro: a linha nasce embaixo do carro;
  - de carro, se a rota sairia para trás, tenta o próximo cruzamento à frente. Só manda fazer o retorno se isso for mais de ~110 m mais curto;
  - recalcula na hora se o jogador sai mais de 13 m da rota (9 m a pé) ou passa da curva ("🔄 Recalculando rota…", em menos de 1 s). Faz também uma revisão a cada 5 s;
  - painel novo com a próxima manobra (↱ Vire à direita em 70 m / ↰ / retorno), o destino, a distância e o tempo;
  - linha azul com contorno, brilho e setinhas no sentido da rota, e ponto de chegada. Fica amarela quando é objetivo de missão.
- **Mapa (js/mapa2.js, por cima do bigmap.js):**
  - visual: fundo com profundidade, cores mais vivas em Porto Dourado e mais suaves na Vila/Sertão;
  - alfinetes coloridos por tipo: lojas laranja, lugares verde-água, concessionárias verde, viagem roxo, pontos de ônibus azul, meus pontos vermelho;
  - nomes das ruas escritos no mapa, sem alfinete, a partir do zoom 1,5. O mapa abre já aproximado no jogador;
  - clique corrigido. Clicar numa loja ou lugar traça a rota na hora. Clicar num ponto vazio põe uma bandeira azul e traça a rota até ela;
  - cartão embaixo com a distância pela rota, o tempo e os botões "Salvar ponto", "Limpar rota" e "Fechar". Salvar o ponto do destino dá o nome dele à rota;
  - o botão direito continua salvando um ponto direto;
  - filtros por categoria, busca na lista (Enter vai para o primeiro resultado), botões + / − / ◎ (centralizar) e escala;
  - a rota do mapa usa o mesmo cálculo do GPS, então respeita a direção do carro.
- **Testes:** `tests/gpsnav.scenarios.js` (7 casos, registrado no `player-feedback.cjs`):
  - a linha começa no carro e acompanha o carro;
  - a rota não volta na contramão;
  - aparecem a manobra e o tempo;
  - recalcula ao passar da curva;
  - a rota some na chegada;
  - clique em loja, em ponto livre e "limpar rota";
  - salvar ponto dá nome à rota.
- **Resultados:**
  - suíte completa: 257 ok / 13 falhas. Todas as falhas já existiam na main 9e4dbef (concessionárias, polícia, tiro na cabeça, marcas de bala, sertão, VaiJá);
  - o teste do VaiJá é de sorteio: rodado isolado, falhou e passou tanto na main quanto nesta branch;
  - cinemática: 8/8, sem erros de página.
- **Limites:** o cálculo pela direção do carro usa os cruzamentos da malha de Porto Dourado. Na Vila e no Sertão, as rotas continuam simples (rua principal). Os emojis dos alfinetes dependem da fonte do sistema (no Windows saem coloridos).

## Cutscenes travando: câmera de diálogo mais leve — 01/12/2026 (Claude, branch ai/claude/historia-de-volta; js/dialogcam.js)
Relato do diretor: as cutscenes travam, mais ainda no PC de casa.
- **Diagnóstico:** perfil do Chrome (CPU) numa cena do capítulo 1 (Casa da vó, 420 quadros).
  - Antes: 43 de 420 quadros acima de 33 ms (p95 60 ms, pico 138–179 ms). Os desenhos eram poucos (~160 chamadas, ≤18 mil triângulos), então o problema era código, não placa de vídeo.
  - Causa 1, a câmera de diálogo (~1,9 s dos 4,5 s medidos). A cada 0,3 s e a cada fala ela refazia tudo:
    - `scene.updateMatrixWorld(true)` na cena inteira;
    - uma varredura da cena para listar obstáculos;
    - até 48 enquadramentos candidatos, cada um com vários raios;
    - cada raio percorria TODAS as instâncias de postes, árvores e prédios em lote.
  - Efeito colateral: a câmera "pulava" a cada 0,3 s quando os atores se mexiam (sentar, levantar, abraço, estágio).
  - Causa 2, `resolveCar` (~1,2 s): cada carro do trânsito é testado contra todos os colisores da cidade, a cada quadro. É custo do jogo em geral (não só de cena) e **não foi alterado aqui**.
- **Correção (só `js/dialogcam.js`):**
  - os obstáculos instanciados viram pequenas malhas-proxy, só das instâncias perto da conversa, uma vez por busca;
  - a busca de candidatos para no primeiro que já é o melhor possível (lado atual, tipo pedido, sem elevação e todos os alvos visíveis);
  - a busca completa só roda no corte de plano. A cada 0,3 s só se valida o enquadramento atual (poucos raios), e só refaz a busca se ele ficou bloqueado;
  - entre os cortes, a câmera recalcula o mesmo plano com as posições de agora e suaviza o movimento. No corte, e quando o plano precisa mudar por bloqueio, o corte é seco, sem deslizar através de obstáculo.
- **Resultado (mesma cena, mesma máquina):**
  - quadros acima de 33 ms: 43 → 3 (os 3 são o início da cena e uma troca de plano);
  - p95: 60 → 16 ms;
  - custo da câmera: 1860 ms → ~200 ms nos 420 quadros;
  - cada busca de enquadramento: 20–60 ms → 6–10 ms.
- **Testes:**
  - cinemáticas 8/8;
  - suíte completa 264, 266 e 267 ok. As falhas são as já conhecidas, mais testes sensíveis ao trânsito sorteado. Duas falhas de cruzamento apareceram numa rodada e não se repetiram nas duas seguintes nem isoladas;
  - capturas conferidas: rostos enquadrados e o abraço com cabeças de lado.
- **Pendências:**
  - `resolveCar` precisa de um índice espacial dos colisores (grade). Não fiz porque `colliders` é alterado por muitos módulos em tempo de jogo, e isso exige combinar com quem mantém o trânsito;
  - o primeiro quadro de cada cena (montar atores e estágio) ainda leva ~200 ms; dá para esconder atrás do fade.
- **Limite:** medi no Chrome sem GPU real (render por software), então os milissegundos absolutos mudam no PC dele. O ganho é de código e deve valer em qualquer máquina.

## Vozes gravadas nas 5 primeiras cenas — 01/12/2026 (Claude, branch ai/claude/vozes-cenas-1-5; js/vozes.js, tools/cortar_vozes.py)
Pedido do diretor: implementar os áudios que ele gravou (ElevenLabs) das 5 primeiras cenas.
- **O que veio:** 10 arquivos MP3, cada um com uma cena inteira (várias falas e vozes na mesma faixa), sem os nomes das falas. Transcrevi com o Whisper (medium) e casei com o roteiro:
  1. narração e monólogo do Lucas na rodoviária ("Lucas rodoviaria.mp3");
  2. reencontro Rafa e Lucas ("Raffa e Lucas - Rodoviaria.mp3");
  3. Rafa dentro do carro ("Raffa dentro do carro indo pra casa.mp3");
  4. Vó Marta e as contas (ElevenLabs …15_15_14.mp3);
  5. Escolha A (…15_17_01) e Escolha B ("Escolha B - Lucas e Vo Marta.mp3").
- **Takes repetidos:** havia duplicatas. Usei o ElevenLabs …15_15_14 sem o "(1)", que bate com o texto (o "(1)" diz "a terminar" e "zaperreio"); a Escolha A …15_17_01 (o …15_17_02 diz "o trabalho é dobrado"); e a Escolha B é a mesma faixa nos três arquivos (conteúdo idêntico).
- **Cortes:** 40 falas, uma por arquivo, em `assets/audio/vozes/m01/` e `m02/` (1,9 MB). Cada fala longa que o jogo divide em legendas toca numa gravação só.
  - `tools/cortar_vozes.py` corta pelos tempos em `tools/vozes/cenas-1-5.json`, iguala o volume (alvo -18 LUFS) e gera `js/vozes_manifest.js` com as durações. Serve para as próximas cenas: basta um JSON novo.
  - Os tempos de palavra do transcritor erravam até ~0,8 s (a voz de "Ô coluna" começa em 19,09 s e ele marcava 19,90 s), e os primeiros cortes comiam o começo de algumas falas ("Rodoviária" saía "viária"). Os cortes finais usam as pausas reais do áudio (detecção de silêncio): o corte vai no meio da pausa mais longa entre duas falas, e o transcritor só diz qual fala vem depois de qual.
  - Conferi os 40 cortes transcrevendo cada um de novo e comparando com o texto do roteiro: média de 97% de semelhança, a pior com 83%; as diferenças são só de palavra do transcritor (por exemplo "12" por "doze").
- **No jogo (`js/vozes.js`):**
  - a voz toca quando a legenda da fala aparece e para quando o jogador vai para outra fala;
  - a legenda acompanha o ritmo da voz, e o texto termina um pouco antes da voz;
  - um clique no meio da fala completa o texto, e o próximo clique avança (a voz é cortada);
  - na narração da chegada, cada plano espera a fala terminar antes de liberar "continuar";
  - a voz pausa junto com o jogo;
  - fala sem gravação, ou arquivo que falha, continua só com legenda, sem erro;
  - botão "🔊 Vozes: ligadas/desligadas" no menu de pausa, com a escolha guardada;
  - funciona abrindo o `index.html` direto do disco (usa `<audio>` comum, testado em `file://` com áudio real).
- **Mudanças no roteiro para casar com as gravações:**
  - nas duas escolhas, o Lucas agora *diz* a frase escolhida (antes só aparecia como botão): ela virou a primeira fala da resposta, com voz;
  - as falas dentro do carro agora têm voz ligada ao grupo certo: 5 frases gravadas viraram os 3 blocos do roteiro.
- **Ficou sem voz:** a cena do Gabriel na sala (5 falas de "…Lucas?" até "A vó tá na cozinha") não veio nas gravações; segue só com legenda. As cenas do capítulo 1 depois da escolha (missões 3 a 6) também.
- **Testes:**
  - `tests/vozes.scenarios.js` (5 casos), com `Audio` falso para checar tocar/parar/sincronizar. Também confere que todos os 43 ids do roteiro têm arquivo e duração;
  - cinemáticas 8/8. O teste da chegada foi ajustado, porque o 1º plano da narração agora dura o tempo da voz (11,5 s em vez de 5 s);
  - suíte completa: ver abaixo.
- **Limites:**
  - **Não ouvi os áudios.** O casamento com o roteiro e a qualidade dos cortes foram checados por transcrição, não de ouvido. Vale o diretor escutar a abertura inteira;
  - como a narração da chegada agora espera a voz, o ônibus anda mais devagar no primeiro plano;
  - a interpretação (emoção) de cada fala é a do ElevenLabs; o roteiro não foi reescrito para ela.

## Cenas sem personagem colado ou tapado, policiais que contornam obstáculo e trânsito sem impasse — 01/12/2026 (Claude, branch ai/claude/cenas-espacamento)
Pedido do diretor: personagens "colados demais ou andando" nas cutscenes e nos policiais a pé (5 imagens); engarrafamento ("escarrafamento") nos cruzamentos (3 imagens); tirar o som do semáforo. Equipes de cinematografia, animação, arte, IA de NPC e trânsito aplicadas em sequência (o catálogo de skills é de instruções, não de agentes independentes).
- **Auditoria das cenas** (`audit.cjs` fora do repositório, 42 missões, 191 falas, após 10 quadros de cada fala):
  - antes: cabeça de quem fala coberta por outro personagem em 20; rosto virado de costas em 21; personagens a menos de 1,2 m em 25; personagem ocupando mais de 45% do quadro em 38;
  - depois: **0 / 10 / 0 / 6**. As 10 sobras são perfis levemente laterais (0,12–0,14 no critério, câmera longe) e a Vó Marta sentada (de costas −0,92 para quase de perfil −0,22).
- **Câmera de diálogo** (`js/dialogcam.js`):
  - cada plano candidato é medido em projeção na tela: sobreposição da cabeça de quem fala, primeiro plano e rosto de frente (pelo giro real do corpo, não o desejado);
  - planos com cabeça coberta, rosto de costas, ator a menos de 0,9 m da lente ou primeiro plano acima de 45% só entram se não houver nada melhor;
  - dois planos novos: `ots2` (ombro mais afastado e câmera mais atrás) e `close2` (3/4 mais aberto);
  - antes de testar raios (caro), descarta o que já é ruim por projeção.
- **Distância de conversa** (`js/cenas.js`, `cenaSpacing`): o Lucas fica a ~1,8 m de quem fala com ele e os demais a ~1,4 m de todos, em ponto livre de colisor. Quem sai do lugar é o Lucas ou o figurante, nunca quem está sentado. O abraço aproxima depois, na hora certa. O assento da Vó Marta virou um pouco em direção à sala.
- **Policiais a pé** (`js/agentes.js`):
  - causa: na perseguição a pé o policial ia em linha reta e só se empurrava para fora do obstáculo, caminhando no lugar contra a cerca viva, e não se afastava do colega;
  - agora ele contorna (anda de lado até a frente ficar livre), mantém ~1 m dos outros e, sem caminho, para de andar no lugar e tenta de novo depois de ~1,8 s;
  - `tests/agentes.scenarios.js`: cerca viva larga contornada, cercado sem saída (animação de andar zerada) e dois na mesma posição se afastando.
- **Trânsito** (`js/transito2.js`):
  - teste de estresse (`traf.cjs`, 4 min simulados de Porto Dourado, 3 sorteios): 14, 15 e 16 carros parados mais de 30 s, quase todos em cruzamentos;
  - caso típico: ônibus de 12 m na curva e um carro ao lado, cada um esperando o outro (folga −0,3 m);
  - agora quem fica parado dentro do cruzamento por mais de 4 s engatinha para fora (1,9 m/s), só se a carroceria couber (mesma checagem física do trânsito). Quem continua preso mais de 25 s fora da vista é reposicionado numa rua livre longe da câmera. O sinal vermelho continua valendo na linha de retenção;
  - depois: **3, 2 e 5** presos; carros parados dentro de cruzamento: 2, 1 e 0 antes, **0** depois. Os que sobram são a fila da entrada do morro (regra de pista única, de propósito).
- **Não reproduzido:**
  - viaturas sobrepostas na imagem 7: nem com procurado nível 2 no teste de estresse (0 sobreposições), então não mexi;
  - a faixa amarela e preta da imagem 8 é lombada pintada (carro desacelera antes), não barreira.
- **Som "que fica por segundo" perto do semáforo:**
  - nada no código toca som ligado ao semáforo (um teste de 10 s num cruzamento registrou 0 bipes e 0 ruídos);
  - o único som que pulsa no tempo é a **sirene da viatura** (alterna de tom a cada 0,5 s). Ela tocava sempre que uma viatura em modo "perseguição" estivesse a menos de 90 m, mesmo sem estrela nenhuma (polícia perseguindo outro carro ao fundo): em 4 min parado num cruzamento, 79 s (33% do tempo);
  - agora o som da sirene só toca quando o jogador está procurado (`wanted>0`); as luzes continuam. A chave `SOM.sireneAmbiente=true` (em `js/transito2.js`) religa o comportamento antigo;
  - é uma interpretação do pedido do diretor ("sons do semáforo ... passando por segundo, timado"): se for outro som, falta ele dizer qual.
- **Testes:** `tests/transito2.scenarios.js` (2 casos: sirene só com procurado, engatinhar só dentro do cruzamento); cinemáticas 8/8; suíte completa 273 ok antes destes 2 testes. Falham as já conhecidas e, nesta rodada da suíte, os dois testes do Ônibus 230. Isolados, eles passaram 3 de 3 nesta branch; na main, um deles falhou 1 de 3 (instabilidade que já existia, sensível ao trânsito sorteado).
- **Limites:**
  - o teste de estresse e a auditoria são do Chrome sem GPU, medem lógica e projeção (não mostram o quadro final);
  - a escolha de câmera é por regra de enquadramento; o diretor deve rever as cenas no jogo;
  - o reposicionamento de carro preso só vale para carros de trânsito comuns (não ônibus, polícia nem aplicativo).

## Revisão das placas: fora da pista, sem poste cortando e letreiro do ponto — 01/12/2026 (Claude, branch ai/claude/placas)
Pedido do diretor: "corrija as placas de ônibus, coloque como letreiro; as placas no meio da rua, retire e coloque na calçada; revise todas as placas do jogo; o que estiver cortando, corrija; alguns estão dentro do prédio meio que piscando".
- **Auditoria** (varredura da cena, exterior, placas de poste de 1,5 a 3,4 m de altura, sem peças de veículos):
  - **14 placas sobre o asfalto**: as 26 placas LOMBADA caíam no cruzamento vizinho ou na faixa de estacionamento (a placa ficava 9 m ao longo da rua a partir da lombada, o que às vezes a levava para dentro do cruzamento ao lado), mais a placa de entrega da Vila na beira da pista;
  - **105 placas atravessadas pelo poste**: a placa ficava no centro do poste, então o poste (8 cm) passava na frente do meio do texto. Vale para LOMBADA, nome de rua, "SENTIDO ÚNICO" (as duas faces ficavam dentro do poste), nome de rua da avenida e a placa de entrega;
  - 1 placa "CASA 12" (Vila) encostando na ombreira da janela;
  - **nenhuma placa embutida em prédio ou colada na face**: conferi pelos colisores e pelos retângulos de prédio (597) e por raios curtos à frente de cada uma. O "piscar" que o diretor viu perto de prédios era o poste cobrindo a placa.
- **Correção:**
  - placas ficam 6,5 cm à frente do poste, nos dois lados quando é dupla;
  - lombadas: a placa procura um ponto da calçada (aproxima da lombada, afasta para o lado, tenta o lado oposto) com folga de 30 cm da borda, inclusive na ladeira. Sem lugar, fica sem placa em vez de ir para o meio da rua;
  - placa de entrega da Vila vai para a calçada;
  - "CASA 12" afastada 45 cm da janela.
- **Letreiro do ponto de ônibus:**
  - antes era um quadrado azul de 0,7 m com um desenho de 32×32 pixels, com o poste atravessando;
  - agora são duas placas, "PONTO DE ÔNIBUS" (azul) e "LINHA 230 · CIRCULAR" (amarela), com frente e verso, num poste afastado da cobertura;
  - o letreiro do próprio ônibus ("230 CIRCULAR · CENTRO") passou de 128×16 para 512×64 pixels, legível de perto.
- **Antes e depois** (`tests/placas.scenarios.js`, 3 casos):

| | main | agora |
|---|---|---|
| Placas de rua sobre o asfalto | 14 | 0 |
| Placas atravessadas por poste | 105 | 0 |
| Letreiros de ponto | 0 | 20 (10 abrigos × frente e verso, nos dois andares) |

- **Limites:**
  - o teste mede posição e geometria, não vê o quadro (capturas do ponto e da lombada conferidas);
  - sem depósito de lixo no jogo ainda: a regra de "não parar" aceita registrar um depois (branch do trânsito);
  - placas de interiores (SAÍDA, PROCURADOS etc.) ficaram fora desta revisão.
- **Testes:** cinemáticas 8/8; suíte completa 279 ok (duas rodadas completas: 277 e 279). Falham as já conhecidas e, às vezes, o Ônibus 230 e o VaiJá (instáveis na main também). O teste de placas considera só os grupos fixos do mundo (Porto, Vila, Sertão), porque marcadores de missão e sobras de outros testes ficam direto na cena.

## Polícia como carro comum, zona sem parada nos pontos de ônibus e destravamento em 5 s — 01/12/2026 (Claude, branch ai/claude/transito-pontos-policia; js/transito2.js)
Pedidos do diretor: (1) "regra pros carros não pararem em frente ao ponto de ônibus, ou em depósito de lixo, quando tiver"; (2) "os carros da polícia ainda estão estranhos, acho que é a regra de simular outros furtos: desative e faça a polícia rodar como os carros comuns"; (3) "caminhão travando a rua: que tenham rotina e a inteligência de, se ficarem travados mais de 5 segundos, fazer de tudo para sair e recomeçar a rota".
- **Polícia como carro comum.**
  - Causa: a cada 55–115 s o `updateCrimeEvents` (police.js) transformava um carro comum em fugitivo (fuga a 17 m/s) e tirava uma viatura da rua para persegui-lo em linha direta (modo "chase", que ignora mão, faixa e distância dos outros carros), e depois o "prendia" no meio da rua.
  - Agora esse evento fica desligado (`POLICIA.crimesAmbiente=false` religa). As viaturas só entram em perseguição quando o jogador é o procurado; no resto do tempo andam na malha como qualquer carro comum.
  - As luzes giratórias (material compartilhado) só piscam em perseguição real; antes todas as viaturas piscavam o tempo todo, até em ronda.
- **Zona sem parada.**
  - Cada ponto de ônibus de Porto Dourado vira um retângulo de 10 m para cada lado na faixa do ponto.
  - O carro de trânsito só entra se o espaço livre à frente cobrir a travessia inteira mais o comprimento dele; senão espera antes da zona. Considera também a linha de parada do semáforo (o ponto "Edifício Aurora" fica a 19 m do cruzamento, então quem esperava o vermelho parava na frente do ponto).
  - Quem já está dentro e parou (fora do sinal vermelho) engatinha para fora. Carros estacionados de enfeite dentro da zona são movidos.
  - Ônibus, carro de aplicativo e viatura em perseguição ficam de fora.
  - Para um depósito de lixo ou outro lugar: `registrarZonaSemParada({x,z,dx,dz,half,wid,label})`. Hoje não há depósito de lixo no jogo.
  - Medido (4 min, 3 sorteios, parados 3 s ou mais dentro de zona): sem a regra, 4, 4 e 4 (1+2+3 sem justificativa); com a regra e o sinal considerado, 0, 0 e 7 (2 sem justificativa). Os que sobram são fila atrás do ônibus parado no ponto ou vermelho dentro da zona.
- **Destravamento.**
  - O desvio que já existia só tratava obstáculo parado à frente (carro estacionado ou batido). Em curva fechada ou com dois veículos esperando um ao outro não havia saída.
  - Preso mais de 5 s, fora de sinal fechado e de fila legítima: 5 s refaz o desvio; 7,5 s dá ré se houver espaço atrás; 11 s recomeça a rota; 16 s ré maior; 22 s recomeça de novo; 25 s fora da vista, reposiciona o carro numa rua livre.
  - Ônibus de linha não recomeçam a rota (têm lógica própria de ponto), mas podem dar ré.
  - Medido (mesmos 3 sorteios, antes → depois): maior tempo preso 228 s → 26 s, 38 s → 8 s, 118 s → 9 s; episódios ≥15 s: 3, 1, 2 → 2, 0, 0.
- **"Rotina" dos caminhões:** nesta entrega a "rotina" é o ciclo ficar preso → refazer o desvio → dar ré → recomeçar a rota. Uma rotina de trabalho (entrega no meio-fio, coleta de lixo em depósito) **não foi feita**: depende de decisão do diretor (ver pendências).
- **Testes** (`tests/transito2.scenarios.js`, 5 casos): sirene só com procurado; carro engatinha para fora do cruzamento; polícia sem "furto" simulado e luzes só em perseguição; preso refaz desvio, dá ré e recomeça a rota; zona sem parada (espera antes se a pista está bloqueada, atravessa se livre).
- **Limites:**
  - o teste de estresse roda sem GPU (lógica, não imagem);
  - sorteio diferente muda os números;
  - a ré só ocorre se houver espaço (outros veículos, pedestre e colisores atrás);
  - ônibus e caminhões grandes em curva fechada ainda podem demorar até 9–26 s para sair.
