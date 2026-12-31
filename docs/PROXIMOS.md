# Próximos passos

A ordem de produção do jogo, como num estúdio: **primeiro o jogo funciona, depois fica bonito.** Uma etapa termina quando o critério dela é cumprido, não quando o código fica pronto.

| Etapa | O que entra | Só avança quando |
| --- | --- | --- |
| 1. Base (concluída em 22/12/2026) | Projeto arrumado, código montado por partes, testes automáticos | O jogo se comporta igual a antes, com os mesmos testes passando |
| **2. Jogar bem** (agora) | Física, controles, câmera, salvar e desempenho | O Je anda, dirige e salva nas três cidades por 20 minutos sem travar nem perder o controle, e o PC de referência aguenta |
| 3. Rua viva | Moradores, trânsito, polícia e ônibus | Num dia inteiro simulado em cada cidade, ninguém fica preso e toda calçada tem passagem |
| 4. Cenas e missões | Cena, conferência automática, missão e ações do dia a dia | A missão da oficina, com a abordagem policial, roda inteira na engine e passa na conferência automática |
| 5. Visual e som | Personagens novos, luz, texturas, sons e vozes. **Primeiro só a Vila Aurora** | A Vila Aurora inteira usa o padrão novo, com desempenho medido no PC de referência |
| 6. Demo | Menu limpo, acabamento e teste com gente de fora | Três pessoas completam a demo sem ajuda |
| 7. Produção | As outras cidades no padrão da Vila, histórias, negócios e regiões novas | Definido depois da demo |

**Por que o visual vem na etapa 5.** Quando a física ou uma cena muda, a arte feita em cima dela precisa ser refeita. O estúdio aprova cedo uma **amostra** do visual, para todos saberem o alvo, e só produz o resto quando o jogo está firme. As amostras já existem: as texturas da Vila e o carrinho do Tio Zé.

**Pedido do Je em 28/12/2026:** seguir a lógica das empresas de jogos, com física, principais mecânicas e lógica dos moradores antes da estética. Esta ordem substitui a escada de 22/12/2026. A engine aprovada naquele dia continua valendo, dividida entre as etapas 2, 3 e 4. Correspondência com o [método de produção](../METODO_PRODUCAO.md): etapas 1 a 4 são a Fundação (M0), 5 e 6 são o recorte jogável e o teste com jogadores (M1), e 7 é a Produção (M2).

## O que falta em cada etapa

Levantado no código e nos testes em 28/12/2026. O que o Je achar jogando entra aqui.

**2. Jogar bem**
- Ajustar a física nova depois que o Je jogar. Escolha dele em 28/12/2026: realista, com ajuda ao jogador. Ela vale para tudo que o jogador dirige, e os ajustes ficam em `DIREÇÃO`, no começo de js/vehicle-physics-v2.js. Os carros da rua continuam na física antiga, de js/heavy.js.
- Jogar com os controles de verdade nas três cidades. Hoje quase tudo foi conferido por teste automático.
- Medir o desempenho na Intel HD 630, no Leve e no Médio.
- Continuar no lugar onde salvou (escolha do Je em 29/12/2026). Feito em [js/lugar-salvo.js](../js/lugar-salvo.js), na versão principal desde 31/12/2026. O Lucas volta para a mesma rua ou para dentro da mesma casa, com a mesma vida, no carro que dirigia ou com o carro dele parado onde ficou, e com a polícia atrás, se ela estava. As viaturas chegam de longe, como no começo de uma perseguição. Exceções: missão em andamento recomeça do início; passageiro continua a pé ali perto; quem salvou num barco e os salvamentos antigos voltam para casa.

**3. Rua viva**
- Conversa livre e memória dos moradores só funcionam na Vila Aurora (js/life.js). Falta decidir quanto disso Porto Dourado e São Bento precisam.
- A corrida de aplicativo às vezes não chega.
- Garantir 1,8 m de passagem em pontos de ônibus, bancos e praças. O aperto conhecido na Vila é num ponto de ônibus.
- Teste de um dia inteiro que avisa quando alguém fica preso.

**4. Cenas e missões**
- Só a abordagem policial usa o roteiro novo. As outras cenas estão no formato antigo.
- A conferência automática ainda não existe.
- O save guarda a posição da missão na lista. Tirar ou acrescentar uma missão hoje pode quebrar o save.
- Sentar ainda é instantâneo.

**5. Visual e som**
- Ok do Je para o Lucas, os personagens da história e a Luz de cinema.
- Motor, sirene e avisos são sons gerados pelo computador. Faltam gravações de verdade.
- Só as missões 1 e 2 têm pasta de vozes gravadas.

**6. Demo**
- Esconder o botão ADM e os laboratórios do menu inicial.
- Escolher o nome definitivo do jogo.
- Alguém jogar do começo ao fim com os controles reais.

## Quando aparece uma ideia nova

Regra do Je em 28/12/2026: ele dá ideias enquanto joga, e **ideia não é ordem para fazer agora**. Vale para toda IA.

1. **Mostre o plano** em poucas linhas: o que o jogador vai ver, como seria feito, o que precisa vir antes e em que etapa entra.
2. **Anote** na lista abaixo, com a etapa e o motivo.
3. **Só faça quando chegar a etapa**, ou se o Je disser "faz agora".

Duas exceções, e nas duas avise o Je na hora:

- **Impede de jogar**, trava ou perde o save: conserte agora.
- **Muda a base**, como o tamanho das ruas ou do corpo: decida cedo com ele, para não refazer depois.

## Ideias guardadas

| Ideia | Etapa | O que precisa vir antes |
| --- | --- | --- |
| Pegar cachorro-quente, brincar de bola, jogar bila, dirigir moto com movimento próprio | 4 | O padrão único de interação. Lucas e moradores usam o mesmo movimento, cada um com seu jeito |
| Animação de sentar | 4 | A peça Cena, que leva o corpo até o assento |
| Lucas, personagens da história e povo da rua no estilo novo | 5 | Ok do Je nos modelos e no movimento deles andando, dirigindo e em cena |
| Carrinho do Tio Zé novo e Luz de cinema | 5 | Ok do Je jogando e medição em PC fraco |
| Texturas de São Bento | 5 | Texturas da Vila e de Porto Dourado, já em andamento |
| Outros efeitos do [guia de realismo](https://claude.ai/artifact/GVNzavJs5LvCjg2cYNts7r) | 5 | Desempenho medido na Intel HD 630 |
| Gravar as vozes que faltam: cena do Gabriel e missões 3 a 6 | 5 | Falas fechadas na etapa 4, para não gravar duas vezes |
| Todos os modelos à venda no Arsenal (PR 11) | 7 | Demo |
| Rotina de coleta do caminhão de lixo | 7 | Trânsito firme na etapa 3 e um lugar de depósito no mapa |
| Carreira, negócios próprios e pizzaria: [trajetórias pós-demo](referencia/PROGRESSAO_TRAJETORIAS_POS_DEMO.md) | 7 | Demo aprovada |
| Calendário, festas, futebol, aviação e novas regiões: [plano antigo](arquivo/PLANO.md) | 7 | Demo aprovada |

## Direção já aprovada

### A engine do jogo

Aprovada pelo Je em 22/12/2026. É a linha de produção do jogo, montada sobre a tecnologia que já existe: ele escreve a história, e a engine cuida para ninguém ficar preso na janela, bater em parede invisível ou faltar na cena. Histórias novas só entram depois dela.

1. **Personagem:** movimentos comuns a todos, trejeito de cada um e rosto separado do corpo.
2. **Cena:** a cutscene é escrita como roteiro, com quem está, onde fica, o que fala e o que sente.
3. **Conferência:** um teste automático olha cada cena e avisa se alguém está preso, tapado, fora da câmera ou ausente.
4. **Missão:** peças de missão com identificador fixo, fáceis de trocar sem quebrar o save.
5. **Interação:** pegar, usar, conversar, brincar e dirigir seguem o mesmo padrão.
6. **Mundo:** celular, carros, moradores, polícia e trânsito, cada um no seu lugar.

Personagem está pronta. Mundo entra nas etapas 2 e 3. Cena, Conferência, Missão e Interação ficam na etapa 4.

### Direção para as animações

Em 22/12/2026 o Je reforçou que quer personagens com mais vida: blocos mais modelados e com mais movimento, na linha de Hytale. Isso orienta os movimentos da etapa 4 e o visual da etapa 5.

No mesmo dia ele confirmou a referência e detalhou:

- **Dentro do jogo:** movimentação fluida como a de Hytale, sem combate de espada. O foco são ações simples do dia a dia: pegar um cachorro-quente, brincar de bola, jogar bila, dirigir uma moto.
- **Cutscenes:** podem lembrar as antigas intros de YouTube com boneco de Minecraft articulado, que se mexia, pulava e tinha expressões. Podem ser gravadas fora do jogo.
- **Vale para todo mundo:** Lucas, personagens próximos e moradores usam a mesma biblioteca de movimentos. Se o Lucas joga bila de um jeito, o morador que está jogando bila faz o mesmo movimento.
- **Mas cada um com seu trejeito:** o Je não quer o efeito de GTA San Andreas, em que poucos movimentos se repetem em todos os moradores. A criança joga bila como o Lucas, só que com jeito de criança. As pessoas andam parecido, nunca igual.
- **O que isso pede da base:** o sistema de animação não pode depender de quem é o personagem. A proposta tem duas camadas: a **animação base**, escrita uma vez sobre um esqueleto comum, e o **perfil de movimento** de cada personagem, com ritmo, amplitude, postura, idade e uma pequena variação própria. Clipe exclusivo só entra onde o perfil não bastar, como no jeito de uma criança agachar. Personagens distantes usam uma versão mais leve, para não pesar.
- **Sugestão técnica, a confirmar no piloto:** usar o mesmo personagem do Blender no jogo e nas cutscenes. Assim o rosto e a roupa não mudam de um para o outro, e cada animação serve aos dois.

### Direção para as missões

Em 22/12/2026 o Je avisou que as missões vão mudar conforme ele achar necessário.

- **O que isso pede da base:** trocar, acrescentar ou tirar uma missão não pode quebrar as outras nem o save. Hoje o save guarda a posição da missão na lista, então a peça Missão, na etapa 4, precisa passar a usar um identificador fixo.
- **A abordagem do policial na oficina é intencional.** Ela nasceu de um bug, em que a polícia parava o personagem no meio da missão, e o Je decidiu manter como situação da vida real. Não "corrigir" ao reorganizar.
- **Versão oficial da abordagem, contada pelo Je em 22/12/2026:** no terceiro carro, a polícia para o Lucas no meio da volta e o questiona. A cena mostra o preconceito contra quem é de favela. Ele só não vai preso porque o rádio chama o policial para um criminoso mais perigoso, e o policial deixa claro que foi isso que o salvou e que da próxima o pega. Lucas volta e termina o serviço.
- **Como ficou na engine:** o policial manda parar, o carro encosta sozinho no recuo, Lucas desce, põe as mãos no capô, o rádio chama e o policial corre até a viatura parada no recuo e sai dirigindo. O terceiro carro é sempre de luxo (`DW_CARRO_DE_LUXO`), porque é ele que faz o policial desconfiar. Se o Lucas estiver procurado, a cena espera ele despistar a polícia. O roteiro está em `dwAbordagem`, em js/demo-oficina.js.
