# Estado atual

Onde o projeto está hoje. **Este arquivo é reescrito, não acumulado**, e cabe em uma página. O histórico fica no Git e em [arquivo/](arquivo/).

Atualizado em 27/12/2026.

## Foco

**Etapa 2 de 7: jogar bem.** Física, controles, câmera, salvar e desempenho vêm antes de mais visual, por pedido do Je em 28/12/2026. O que falta está em [PROXIMOS.md](PROXIMOS.md).

Da engine, já estão prontas a peça Personagem e o começo da Cena. O andar, a troca de poses e o jeito de cada pessoa ficam em js/movimento.js e valem para todos os personagens. Para mudar o jeito de alguém, basta mudar os números dele em `PERFIS`. O rosto fica em js/faces.js: uma tabela de expressões, com variações da mesma emoção para ninguém repetir a mesma cara, e `FORCA_DO_ROSTO` para subir ou descer tudo de uma vez. A cena é escrita como roteiro em js/roteiro.js: uma lista de passos que diz quem anda, dirige, fala ou sai. A primeira feita assim é a abordagem policial no terceiro carro da oficina. As outras cenas ainda usam o formato antigo e mudam na etapa 4, junto com a conferência.

A base do código foi concluída em 22/12/2026. O jogo já abre sem internet, a ordem dos sistemas fica num arquivo só (js/sistemas.js) e há comandos para montar, conferir e comparar versões ([README](../README.md)). Ainda restam 155 funções substituídas por outros arquivos; elas saem junto com cada peça da engine, e a conferência automática não deixa entrar nenhuma nova. A demo da Vila Aurora é a etapa 6.

## Na versão principal (`main`)

- Últimos integrados, em 27/12/2026, com ok do Je depois de jogar: o conserto da travada nas falas (#38), o terreno da obra da Vila (#36) e o menu Gráficos com os efeitos visuais (#37). O jogo abre no Leve, que mantém a imagem de antes. **Falta medir os níveis Médio e Alto na Intel HD 630.**
- Desempenho registrado na Intel HD 630, modo Leve, **antes** de entrar a demo: entre 34,89 e 65,03 quadros por segundo em quatro cenas, uma medição por cena.
- A sequência inicial (ônibus, Rafa, Vila, missão 2 e oficina) foi percorrida com controles reais, mas parte do monólogo de abertura foi pulada.

## Aprovado e em teste

Como fazer cada coisa: [GUIA_IA.md](GUIA_IA.md). Só o que está em "Aprovado" serve de base para trabalho novo.

| Trabalho | Situação em 27/12/2026 | Onde |
| --- | --- | --- |
| Andar, rosto e cena da polícia | Aprovado pelo Je | `main` (#32 e #33) |
| Chão da Vila sem piscar | Aprovado pelo Je | `main` (#34) |
| Menu Gráficos e efeitos | Aprovado pelo Je | `main` (#37) |
| Tio Zé e carrinho | O Je gostou do resultado. Falta entrar na `main` | `claude/project-thread-1iugpz` |
| Luz de cinema | O Je pediu a cor do render no jogo. Falta ele jogar com ela ligada e aprovar | `claude/project-thread-1iugpz` |
| Lucas e personagens da história no estilo novo | Em teste, sem ok do Je | `claude/project-thread-1iugpz` |
| Calçadas largas em Porto Dourado (6 m) e São Bento (4 m), vendedores do lado dos prédios e portas das casas de rua | Aprovado pelo Je. Falta medir na Intel HD 630 | `main` (#40, #42, #44 e #47) |
| Texturas da Vila Aurora | Em teste, sem ok do Je | PR #35 |

## Demo da Vila Aurora

Abre pelo botão **DEMO — VILA AURORA** no menu inicial e tem save separado da campanha. Traz a casa da tia, a confusão na esquina, a oficina com três carros, test-drive e lavagem, e a proposta do Rafa como final.

Foi validada por testes automáticos, que colocam o jogador nos pontos certos. **Ainda falta:**

- Alguém jogar do começo ao fim com os controles reais, principalmente o terceiro carro.
- Medir o desempenho no PC de referência com a demo.
- Revisão visual do Je.

PRs antigos e branches: [BRANCHES.md](BRANCHES.md). Especificação aprovada da demo: [HANDOFF_DEMO_20261222.md](referencia/HANDOFF_DEMO_20261222.md).

## Problemas com causa conhecida

Como anotar: [AGENTS.md](../AGENTS.md), seção "Como anotar erro, pedido e feedback".

- **Falta calçada para andar em Porto Dourado.** Exemplo: na rua ao norte da quadra do Edifício Aurora (coluna 0, linha 3), a quina do prédio chegava a 1,5 m da guia, encostada no ponto de ônibus. A calçada tinha 4 m no mapa, mas `portoTraçado`, em js/tracado.js, curva a rua, e o prédio é desenhado reto: a quina avança e a colisão não acompanha. Corrigido em toda a cidade (`CALCADA`, em js/calcadas.js): 6 m, nunca menos de 3,4 m na quina.
- **Falta calçada na Rua da Matriz, em São Bento.** Exemplo: em metade da rua a parede ficava a 1 m da pista, dos dois lados, porque `buildSertao`, em js/sertao.js, punha as casas a 9 m do meio da rua, com 6 m de fundo. Corrigido: 4 m de calçada (`CALCADA_SB`, em js/calcadas.js), com casas, padaria e Bar do Sertão recuados. Na Vila Aurora a menor passagem medida foi 2,25 m, na Rua principal.
- **Casa dentro da Estrada da Mina, em São Bento.** A casa em x -65, z 38 avançava 3,1 m sobre a pista. `ruaHouses`, em js/ruas.js, só conferia as ruas novas, e as antigas não estão em `ruaReserva`. Corrigido no mesmo PR.
- **O Bar do Sertão tapa a porteira do sítio.** A porteira fica em x 35,6 a 44,4, z 18 (`farmBuild`, em js/farm.js), e o bar, criado em 22/12/2026 por `buildBarSertao`, ocupa x 36,45 a 44,25 até z 19,2. A pé dá para entrar pela lateral; nenhum carro ou trator passa da rua para o sítio. Exemplo: levar a colheita de caminhão até a cooperativa. Sem correção ainda; proposta: mudar a porteira e o caminho de terra para o lado do bar.
- **O carro do jogador ia para Porto Dourado ao continuar em outra cidade.** Exemplo: salvar em São Bento com o carro ao lado e continuar; o Lucas aparece em São Bento e o carro, em Porto. `spawnMyCar`, em js/shops.js, só conhecia as vagas da casa de Porto. Corrigido: fora de Porto o carro aparece na rua, perto da casa daquela cidade.
- **Sentar ainda é instantâneo.** Exemplo: no ponto de ônibus, a pessoa aparece sentada num quadro só. As outras poses já trocam aos poucos, mas quem senta é colocado no assento de uma vez pelo jogo (js/cenas.js e js/busstop.js), então `suavizarPose`, em js/movimento.js, assume a pose direto. Falta uma animação de sentar que leve o corpo até o assento, na peça Cena.
- **O título da missão mostra o código interno**, como "D03B · Confusão no caminho". O código faz parte do próprio nome da missão, em js/story.js, e a tela mostra o nome inteiro. Correção proposta: separar código e título na peça Missão.
- **O botão ADM aparece para o jogador** e cobre parte do quadro da missão. js/admin.js cria o botão sempre, sem conferir se é teste. Correção proposta: mostrar só em modo de teste, na etapa 6.
- **O menu inicial mostra laboratórios de teste** ao lado de Novo Jogo. Os botões estão fixos no index.html. Mesma correção do botão ADM.

## Resolvido em 22/12/2026: o corpo dos personagens

- **O pé patinava ao andar.** Exemplo: andando a 1,4 m/s, o pé de apoio escorregava 60% do caminho. `animPerson`, em js/characters.js, girava as pernas num ritmo que não combinava com a distância percorrida. Agora o ritmo sai do tamanho do passo, e o escorregão caiu para 4%.
- **Os dois pés saíam do chão.** A altura do corpo subia com as pernas abertas, quando deveria descer. Agora ela sai da perna que está apoiada.
- **A pose mudava num quadro só.** `animPerson` escrevia o ângulo final direto no corpo. Agora a diferença para a pose anterior se desfaz em um quarto de segundo.
- **Braços cruzados tapavam o rosto.** Ombro a 1,25 e cotovelo a 1,25 radiano somavam 143 graus, e o antebraço subia até a face. Agora o antebraço deita no peito.

Conferido por tests/movimento.scenarios.js.

## Resolvido em 22/12/2026: os 9 testes que falhavam

Três eram erro do jogo e foram corrigidos:

- **A viatura ficava largada na avenida.** Exemplo: a polícia para atravessada, desiste do Lucas, os dois policiais entram no carro e ele nunca mais anda. `setCivRoute`, em js/vehicles.js, só aceitava faixa na mesma direção do carro; torto, ele virava "estacionado". Agora `remountCar`, em js/cops.js, escolhe a faixa mais próxima e dá ré se estiver de frente para o meio-fio.
- **A Rua da Cerâmica, em São Bento, passava por dentro do açude.** O carro batia na borda da água, e duas casas ficavam dentro do lago. `ruasPlan`, em js/ruas.js, desenha as ruas antes de `buildAcude`, em js/sea.js, criar o lago, e ninguém conferia. A rua agora termina antes dele, e casas não são colocadas ali.
- **A placa "Casa 12" da Dona Marta era cortada pela lateral do portão da garagem.** A garagem entrou depois da placa, no mesmo pedaço de parede (js/house.js). A placa foi para o outro lado da porta.

Seis eram teste desatualizado, com o jogo certo:

- **Tiro na cabeça, tiro na viatura e marca na parede (3 testes).** O jogo passou a parar bala em poste e mureta (`coverBoxHit`, usado por `fireRay`), e os testes atiravam com um poste no meio. Agora atiram de um ponto livre.
- **Crianças com a bola.** O teste esperava jogo só no fim de semana e com o Lucas longe. A demo mudou para todo dia, das 8h às 18h, visível de perto.
- **Lucas de passageiro no ônibus.** O teste procurava o motorista pelo nome genérico "npc", mas cada motorista agora tem identidade própria.
- **Tamanho das lojas.** A barbearia, de esquina, foi reduzida para 21 por 17 m para não invadir a rua (`loteLivreDaRuaPorto`, em js/world.js), e o teste ainda exigia 24 por 20.

Outro teste falhava só de vez em quando: a **dupla de policiais a pé**. O segundo policial fica até 1,2 s para trás na esquina e alcança o parceiro, mas o teste media um instante só. Agora ele dá 2 s para alcançar.

## Resolvido em 22/12/2026: o chão piscando na Vila Aurora

Relato do Je: "no chão eu vi que tava flicando a imagem". O chão é feito de camadas sobrepostas, e em quatro situações duas delas ficavam quase na mesma altura. A placa de vídeo troca de camada a cada quadro, e o chão pisca.

- **A rua afundava sob a laje do bairro.** Exemplo: na Rua do Campo, perto do cruzamento com a Rua principal, o asfalto ficava 2,6 cm abaixo da laje. A curva suave de `ruaAdd`, em js/ruas.js, passava do ponto mais baixo. Agora ela nunca desce além dele.
- **Duas ruas se cruzavam na mesma altura**, e o acostamento de uma atravessava o asfalto da outra. Cada tipo de rua ganhou sua altura, e o acostamento passa por baixo.
- **Havia uma fresta de 1,8 cm entre a pista e o acostamento.** As duas bordas agora se encostam.
- **O asfalto antigo da avenida passava 3 mm abaixo do piso pintado.** Ele agora só existe fora dos trechos pintados. A primeira tentativa, puxar o piso para a frente com `polygonOffset`, escondia as faixas amarelas entre x = -48 e x = 48.

Falta conferir Porto Dourado, que monta o chão de outro jeito.

## Em investigação

Relatos que ainda não têm causa confirmada.

- **Na primeira fala do vizinho, a cabeça do Lucas tapa parte do rosto dele.** Visto nas capturas da demo em 22/12/2026. Falta descobrir por que a câmera aceita esse enquadramento.
- **A corrida de aplicativo às vezes não chega** no teste automático. Falhou em algumas execuções e passou em outras, na versão antiga e na nova. Na última falha, em 22/12/2026, o motorista Raimundo parou a 124 m do Lucas. Falta descobrir onde ele fica preso.

- **O teste "Zona sem parada" falha às vezes** no `npm test`. O teste sorteia onde põe o carro. Em 150 repetições na main, em 27/12/2026, o carro parou antes de cruzar a zona em 14. Falta descobrir o que o faz parar nesses pontos.

## Ainda não verificado

- Ninguém de fora jogou a demo inteira.
