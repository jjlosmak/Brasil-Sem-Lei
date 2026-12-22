# Plano dos próximos passos — Santa Esperança

Este é o mapa para continuar o projeto (em casa ou em outra sessão).
- **Todos os pedidos:** [PEDIDOS.md](../referencia/PEDIDOS.md)
- **O que já está pronto e testado:** [FEITO.md](FEITO.md)
- **Este arquivo:** o que fazer a seguir, em que ordem, onde mexer e como saber que ficou pronto.

Última atualização: 27/11/2026 · Etapa 6 concluída + 2ª rodada de relatos dos jogadores (ver RELATO-JOGADORES.md).

---

## Como retomar

1. Baixar/atualizar o projeto: `git clone https://github.com/jjlosmak/Brasil-Sem-Lei.git` (ou `git pull` se já tiver a pasta).
2. Rodar: `python -m http.server 8765` dentro da pasta e abrir http://localhost:8765 (precisa de internet para o Three.js).
3. Ao mudar arquivos `.js`, aumentar o número `?v=` nas tags `<script>` do `index.html` (hoje `v=30`), senão o navegador usa a versão antiga.
4. Para pedir ao Claude que continue: "Leia PEDIDOS.md, FEITO.md e PLANO.md e faça a próxima etapa".

### Mapa rápido do código
| Quero mexer em… | Arquivo |
|---|---|
| Missões da história (falas e passos) | `js/story_missions.js` |
| Motor das missões, negócios, finais | `js/story.js` |
| Diálogos, legendas, cutscenes | `js/missions.js` |
| Rostos | `js/faces.js` |
| Carros (modelos e catálogo) | `js/carmodels.js` |
| Motos, caminhões, física | `js/heavy.js` |
| Moradores, memória, histórias secundárias | `js/life.js` (base) + `js/vila6.js` (Etapa 6: obra, padaria, moradores novos, eventos, chuva) |
| Policiais a pé, desembarque das viaturas | `js/cops.js` |
| Celular, ligações, GPS, VaiJá, Garagem, Eon Charge, Mercado | `js/phone.js` |
| Concessionárias, garagem com vários carros, oficina visual | `js/dealers.js` |
| Carros realistas (perfil extrudado) | `js/carmodels2.js` (tabela `REAL`: para mexer na forma, mude os números do perfil) |
| Marcas de tiro | `js/combat.js` (`bulletHole`) |
| Testes automáticos | `npm test` → `tests/*.scenarios.js` |
| Vila Aurora / São Bento / Porto | `js/maps.js` / `js/sertao.js` / `js/world.js` + `js/porto.js` |
| Interiores | `js/interiors.js`, `js/story_int.js` |
| Save | `js/shops.js` (`saveGame`, `applySave`) |
| Jogador, câmera, HUD, loop principal | `js/main.js` |

### Regras que estamos seguindo
- Só marcar algo como pronto no FEITO.md depois de testar de verdade (script no navegador + captura de tela).
- Tudo novo entra **em dados** (catálogos, listas de moradores, missões) para crescer sem reescrever o motor.
- Desempenho primeiro (o PC de referência tem Intel HD 630): rosto animado só para personagens com nome, detalhes dos carros só de perto.
- Ao fim de cada etapa: atualizar FEITO.md e este plano, fazer commit e push.

---

## Etapas planejadas (na ordem recomendada)

### Etapa 6 — Vila Aurora completa ✅ (concluída em 27/11/2026)
Obra evolutiva com Marcos, padaria com o Seu Jorge, 10 moradores na Vila + Seu Francisco no Porto, necessidades, Caramelo, eventos espontâneos, chuva e persistência. Detalhes em FEITO.md.
- Pendências que ficaram para depois: moradores desviando uns dos outros em tempo real; interiores das casas novas; mais histórias secundárias da tabela (há 11 ideias no PEDIDOS.md, item 51).

### Etapa 7 — Celular, apps e GPS ✅ (concluída em 27/11/2026 — ver FEITO.md)
- [ ] Celular abrindo na tela (tecla) com histórico de mensagens e chamadas (aceitar, recusar, perdidas, retornar).
- [ ] Ligações com legenda "MARTA — TELEFONE" enquanto anda ou dirige.
- [ ] **GPS**: rota desenhada no minimapa até o objetivo ou um lugar escolhido.
- [ ] **VaiJá** (pedir corrida: carro econômico, elétrico ou mototáxi, com motorista que vem buscar e leva até o destino).
- [ ] **Garagem** (chamar seus veículos comprados).
- [ ] **Eon Charge** (mapa das estações de recarga).
- [ ] **Mercado Automotivo** (anúncios de carros usados).
- **Pronto quando:** dá para acordar em casa, receber mensagem, chamar um carro elétrico pelo app e ir até um destino pelo GPS.

### Etapa 8 — Concessionárias e oficinas ✅ (concluída em 27/11/2026 — ver FEITO.md)
- [ ] Concessionária física (Eon/Aurora em Porto Dourado; União/Bravus na Vila) com carros expostos, preço e ficha técnica.
- [ ] Test-drive com tempo e retorno automático.
- [ ] Escolher cor, comprar, vender usado e pedir entrega na garagem.
- [ ] Veículos comprados ficam salvos na propriedade do Lucas (hoje só um "meu carro" é salvo).
- [ ] Oficina com rodas, suspensão, película, placa personalizada e reparo.

### Etapa 8.5 — Remodelagem dos carros ✅ (estilo bloco com detalhes em pixel — ver FEITO.md)
- Falta: motos no estilo bloco (Besouro, Lotação, van, ambulância e pesados novos já estão).
- Carros com silhueta de carro de verdade, low-poly, marcas fictícias: hatch popular quadrado, subcompacto urbano, elétrico moderno, sedã médio, SUV off-road, picape média.

### Etapa 9 — Veículos ✅ (concluída em 28/11/2026 — ver FEITO.md)
- [x] Som de motor diferente por veículo (combustão com marchas, elétrico com assobio, moto, diesel, híbrido) e buzina por tipo.
- [x] Híbrido; guincho, caminhão de lixo, bombeiros, micro-ônibus, ônibus rodoviário, caminhão-tanque e frigorífico.
- [x] Ônibus parando nos pontos e levando passageiros; o Lucas podendo pegar o ônibus dentro da cidade.
- [x] Colisão com vários pontos para os veículos longos e para o reboque da carreta.
- [x] Cair da moto em batidas. Falta: animação de subir na moto e porta abrindo para NPCs.
- [x] Amassados e peças soltas com o dano.
- [x] Passageiros comentando a direção (Rafael pedindo para acelerar, Helena reclamando, Dona Marta pedindo cuidado).
- Falta também: motos no estilo bloco; linha de ônibus na Vila.

### Etapa 10 — Mar, barcos e pesca ✅ (concluída em 28/11/2026 — ver FEITO.md)
- [x] Píer e marina em Porto Dourado; açude em São Bento.
- [x] Canoa, barco de pesca, lancha e jet ski pilotáveis (balanço nas ondas, esteira).
- [x] Navio cargueiro como cenário no cais.
- [x] **Pesca**: lançar, esperar, fisgar e controlar a tensão da linha; 14 espécies por lugar, horário e clima; vender, assar, registrar ou soltar.
- [x] História "A última pescaria" com o Seu Francisco; pescaria com o Gabriel.
- Falta: nadar; superfície do mar ondulando de verdade.

### Etapa 11 — Interior, agricultura e máquinas ✅ (concluída em 28/11/2026 — ver FEITO.md)
- [x] Sítio comprável em São Bento; trator, colheitadeira e caminhão basculante.
- [x] Ciclo: arar, plantar, irrigar, colher e vender (milho, feijão, mandioca, café, cana), com Cooperativa e venda na porteira.
- [x] App AgroGestão; trabalhadores contratados (tratorista, irrigação, colheita).
- [x] Liga com o final D (oficina/vida no interior).
- Falta: animais no sítio; animação de grãos na colheita.

### Etapa 12 — Calendário, notícias e eventos
- [ ] Feriados e festas: festa junina na praça da Vila (bandeirinhas, barracas, música), carnaval, jogo de futebol no domingo.
- [ ] Rádio e jornal falando do que realmente aconteceu no jogo (missões, inaugurações, chuvas); moradores comentando depois.
- [ ] Lojas com horário de funcionamento e mudanças de fachada ao longo da campanha.
- [ ] Reputação por bairro (bem-visto na Vila, desconhecido na Costa Imperial).

### Etapa 13 — Atividades
- [ ] Futebol no campo da Vila, sinuca no boteco, academia, corridas de rua, fotografia, restaurantes.
- [ ] Integração com a história (corrida com o Rafael, passeio na praia com a Helena).

### Etapa 14 — Aviação
- [ ] Heliponto no Grupo Ferraz, helicóptero pilotável, pista de terra em São Bento, avião agrícola, drone.

### Etapa 15 — Otimização e expansão
- [ ] Simulação em níveis (perto / médio / longe) para os moradores.
- [ ] Mais bairros e regiões (Distrito Industrial maior, Costa Imperial com marina e iates).
- [ ] Opção para desligar bateria/combustível nas configurações.

---

## Pendências e ajustes conhecidos (fazer quando passar por perto)
- Jogar a campanha inteira à mão e ajustar posições, ritmo e dificuldade das 42 missões.
- Figurantes sem rosto animado (decisão de desempenho; reavaliar se o PC aguentar).
- Conversas dos figurantes: 25 roteiros por contexto (ver FEITO.md, "Mundo mais vivo"); dá para ampliar com as notícias da Etapa 12.
- Circulação de figurantes ganhou sentidos, faixas, pausas e trechos variados; navegação completa dos moradores persistentes continua na Etapa 6.
- Trânsito com ônibus/caminhões pode cortar esquinas.
- Trilha sonora e dublagem inexistentes (legendas usam tempo estimado).
- Título da tela inicial: "SANTA ESPERANÇA — O PREÇO DO PODER" (nome provisório "Brasil: Sem Lei" registrado no README).

## Histórico de etapas
| Etapa | Commit | Conteúdo |
|---|---|---|
| 1–2 | antigos | Protótipo Bloco City, lojas, interiores, vitrine |
| 3 | `b1e6277`, `73eab24`, `0af1b26`, `f72b474` | Vila Aurora, São Bento, Porto brasileiro, história completa (42 missões, 4 finais) |
| 4 | `d37de23` | Legendas cinematográficas, rostos animados, carros semirrealistas, Eon Charge, mundo vivo (Dona Lúcia, Mateus, Zeca) |
| 5 | `5a79ddb` | Motos, caminhões, ônibus, carreta, ambulância e física por veículo |
| relatos 1 | `63feef1` | Câmera, blindagem, prisão por cerco, hospital/delegacia, iFood, populares |
| relatos 2 + 6 | `cbe4333` | Policiais a pé e desembarque, sem procura após a morte, câmera interna, marcas de tiro; Etapa 6 completa |

| 7 | `55609be` | Celular com 7 apps, ligações, GPS no minimapa, VaiJá, Garagem, Eon Charge, Mercado Automotivo |
| 8 | `9fc5d21` | Concessionárias (3), test-drive, financiamento, venda, garagem múltipla, rodas/suspensão/película/placa |
| 8.5 | (este commit) | Carros realistas low-poly: 10 modelos com perfil de carro de verdade |
| correções | (este commit) | Desvio entre pedestres, VaiJá no semáforo, Lucas segurando o celular |
| pedidos 84–88 | (este commit) | Carros estilo bloco, polícia desce perto do jogador a pé, missões por mensagem, RangoJá e VaiJá Motorista, mini game do conserto |
| 9 | (este commit) | Som de motor por veículo, híbrido, amassados, queda da moto, colisão de longos, passageiros comentando, linha de ônibus 230, 7 pesados novos, Besouro/Lotação/van em bloco |
| 10 | (este commit) | Marina, navio, açude, 4 barcos pilotáveis, pesca com 14 espécies, app Pesca, "A última pescaria" e pescaria com o Gabriel |
| 11 | (este commit) | Sítio Boa Esperança, trator/colheitadeira/basculante, 5 culturas com irrigação e dias, Cooperativa, AgroGestão, trabalhadores, final D |
| mundo vivo | (este commit) | Conversas com pergunta e resposta por contexto, moradores conversando pelo nome, bichos, vendedores, dominó, corredores, crianças com bola, detalhes e aspersores do sítio |
| realismo | `0065f9b` `6122d32` `9bbb971` `c5afb3b` `b7f1043` `1bf579f` | Rodas no piso, ônibus maior com motorista/passageiros/portas, descida do ônibus, chuva com capa/guarda-chuva/pasta, oficina com elevadores, câmera de diálogo, casa da Dona Marta com cômodos, buracos/lombadas/remendos |

### Pendente do pedido de realismo (para a próxima IA)
1. **Ladeiras de verdade no Porto.** O chão da cidade é plano (`groundY` em world.js devolve 0 na rua e 0,15 na calçada).
   - Para ter inclinação é preciso deformar a malha do chão, das ruas e das calçadas, e assentar prédios, postes e semáforos na nova altura.
   - Sugestão: escolher 1 ou 2 quarteirões na borda (perto de `OUTER`) e criar uma rampa suave (no máximo 4 a 6%). A altura deve vir de uma função `hillY(x,z)` somada em `groundY`, usada também na geometria.
   - O Vila já tem a ladeira da escadaria.
2. **Cutscenes roteirizadas** (`playCutscene` com `from`/`to`/`look` em story*.js): os planos são posições fixas escritas à mão e não foram revisados.
   - Os diálogos já usam a câmera nova (js/dialogcam.js).
   - Revisar cada cutscene com captura de tela e evitar câmera atravessando parede.
   - Rodar `npm run test:cinematics`.
3. **Proporções gerais da cidade** (largura de calçada, altura de porta, tamanho de casas das fileiras genéricas `vHouse`): só a casa da Dona Marta e a oficina foram refeitas. As outras casas continuam caixas com textura de fachada.
4. **Carros da IA não reduzem antes da lombada.** Hoje eles só sacodem ao passar. Falta limitar a velocidade de `aiCiv` quando houver lombada a menos de 12 m (lista em `TERR.bumps`).

### Pendente — cidade maior e ruas de verdade (pedido de 29/11/2026)
Já feito neste pedido: trânsito (distância, preferência, ônibus no sinal, pânico com tiroteio) e suspensão de mola em buraco e quebra-mola.

Falta. É uma reforma grande do gerador do mundo; fazer em blocos e commitar cada um.

1. ✅ **Feito em 29/11/2026: Alto da Saudade** (js/ladeira.js, ver FEITO.md). Bairro novo de ladeira, inspirado em Salvador, Santa Teresa no Rio e Vila Madalena em SP, fora da grade atual, ao norte (entrada pela rua x=-84).
   - Chão com altura: função `hillY(x,z)` somada em `groundY` (world.js). A malha do chão, as ruas e as calçadas devem ser geradas seguindo essa altura.
   - Ruas curvas: faixas geradas ao longo de uma `CatmullRomCurve3`, com meio-fio dos dois lados. Inclinação máxima de uns 12%.
   - Casas e prédios em degraus, assentados na altura do terreno; o collider continua retangular.
   - Uma escadaria para pedestres, um mirante e uma rua sem saída com balão de retorno.
   - Para os próximos blocos: a ladeira está em `LAD.road.S` (pontos a cada ~1 m com `x,z,h,tx,tz`). O balão está em `LAD.balao`. `ladNear(x,z)` dá a distância até o eixo da rua. O teste "carro sobe e desce a ladeira" já existe e usa `mode:'route'`.
**Decisões do Jerônimo (29/11/2026):**
- a avenida é a **Beira-Mar**, na borda leste, ao lado do calçadão;
- as ruas de mão única ficam por minha conta;
- o Alto da Saudade ganha uma segunda ligação com a cidade. ✅ Feita: Rua das Lavadeiras, saindo da x=-140.
- Ordem: segunda ligação → malha em grafo (mão única, IA no morro, GPS) → Beira-Mar → vida no bairro (ônibus 230, pedestres, carros estacionados).
- Cada passo vai para a main só com os testes passando, para o jogo ficar sempre num estado bom se a sessão parar.

2. ✅ **Feito em 29/11/2026** (js/malha.js, ver FEITO.md). Foi feito sem trocar `NODES` por um grafo novo: a mão única tira a aresta proibida de `NODES[i].n`, e o morro roda num percurso próprio (`v.hill`). Item original:
   **Malha viária com mão única e sem saída:**
   - Hoje `NODES` é uma grade e `segPt` assume segmentos alinhados ao eixo.
   - Proposta: grafo dirigido `EDGES[{a,b,oneway,lanes,curve}]`. A IA de carro (`aiCiv` em js/traffic.js) passa a seguir pontos da curva da aresta, em vez de `segPt`.
   - Mão única: a aresta b→a não existe. Pintar setas no asfalto e pôr a placa "SENTIDO ÚNICO".
   - Sem saída: um nó com um vizinho só e um balão. A IA faz o retorno no balão.
   - `roadPath` do GPS (phone.js) precisa usar o grafo dirigido.
3. ✅ **Feito em 29/11/2026: Avenida Beira-Mar** (js/beiramar.js, ver FEITO.md), na orla sul, continuando a x=140. Falta só colocar o ônibus 230 no corredor (bloco 4). Item original:
   **Avenidas:** pelo menos uma avenida com canteiro central, 3 faixas por sentido e retorno, como a Beira-Mar de Fortaleza ou a Paulista. Corredor de ônibus na faixa da direita.
4. 🟡 **Em parte (29/11/2026):** minimapa/mapa M com morro e avenida ✅, pedestres no Alto da Saudade e na Beira-Mar ✅, IA nas duas áreas ✅. ônibus 230 no morro (ponto do Mirante) e no corredor da Beira-Mar ✅. **Falta:** carros estacionados na ladeira (tentativa travava as curvas); semáforo só nos cruzamentos grandes. **Também vale olhar:** os testes antigos que falham por sorteio (Bus stop, Residents walking, In the rain, Helping in an event). Item original:
   **Integração:**
   - minimapa e mapa M: desenhar ruas curvas em `MAPC.porto`;
   - linha de ônibus 230: incluir o bairro novo;
   - spawns de pedestres e carros no bairro novo;
   - semáforos só nos cruzamentos grandes, com preferência pela direita nos pequenos (a IA já cede a vez).
5. **Testes a escrever:**
   - ✅ carro sobe e desce a ladeira sem atravessar o chão (`v.pos.y ≈ groundY`), feito em tests/ladeira.scenarios.js;
   - ✅ IA nunca entra na contramão da rua de mão única;
   - ✅ IA faz o retorno na rua sem saída;
   - ✅ GPS acha rota respeitando a mão única.

## Sistema universal de trânsito — Marco 0 (01/12/2026)

**Objetivo.** Estabelecer o ponto de partida para migrar o trânsito para uma rede de faixas compartilhada entre cidades. Este marco registra diagnóstico, testes e desempenho. O próximo marco é a infraestrutura viária em modo de validação, com a condução atual ainda como fonte de execução.

**Checkpoint.** O trabalho foi isolado em `ai/codex/transito-marco-0`. A investigação começou em `78435545f490e76bcaf9a8b5182b21df60a567bf` e foi repetida em `ad53309bd0b478e6537c240f71bbf18c99a1289e` após a atualização da `main`. A referência do laboratório é `36a0b936b3781c6eba20896f235f8b25567f51d9`, já ancestral dessas revisões. A `main` também tem a camada de impasses de `247294c` e as verificações de `74359e5`. Preserve esses comportamentos e a integração da história, do GPS e das correções visuais.

### Arquitetura observada

| Responsabilidade | O que já existe | Lacuna para a migração |
|---|---|---|
| Ruas e terreno | `ruas.js` amostra curvas 3D e compartilha os eixos entre geometria, mapa e navegação local. `RUAS_CELULAS` indexa segmentos. `PISOS_PORTO` registra a altura de pisos por células e triângulos. `ladeira.js` e `beiramar.js` modelam trechos especiais. | `ruaAdd` não entrega faixas completas, limites, regras e conexões atualizadas automaticamente. A malha base e os trechos especiais ainda têm representações diferentes. |
| Grafos e rotas | `NODES` em `vehicles.js` representa a grade. `RUAS_GRAFOS` é direcional e cobre as três cidades. `roadPath` e `ruaGraphPath` calculam caminhos. `busPath` evita retornos imediatos. | O grafo local usa chaves X/Z e não distingue vias sobrepostas por nível. `ruaSlice` entrega pontos X/Z e a altura é resolvida pelo terreno. GPS, ônibus e tráfego não consomem um único contrato de rota por faixa. |
| Motoristas e controle | `aiCiv` e `aiRoute` calculam direção e velocidade, com fila, frenagem antecipada e desvio validado em trechos existentes. `driveTraffic` delega a `driveCar` em `heavy.js`. | Decisão, percepção e recuperação dividem globais e wrappers. As rotas locais de NPCs ainda nascem de listas de ruas escolhidas por cidade. A física experimental é isolada no laboratório, com três perfis. |
| Sinalização e preferência | `trafficYield` prevê conflito e dá preferência à Linha 230 em movimento perante tráfego comum. `lightStop` limita velocidade no vermelho. `giveWayAtGrid` reserva aproximações de carros comuns e procura uma saída livre. | A preferência reativa do ônibus e a reserva de cruzamento civil são mecanismos distintos. Falta um modelo comum de conflitos, saída, prioridades e sinalização independente do eixo da grade. |
| Ônibus e recuperação | `buses.js` e `bus230.js` têm embarque, desembarque, pontos, itinerários e trechos dedicados. `transito2.js` permite sair devagar de um impasse se a carroceria couber. Reposicionamento de último recurso só vale para civis elegíveis longe do jogador. | A Linha 230 ainda falha em alguns percursos completos. Faltam restrições generalizadas por comprimento, raio de curva e faixa, mais diagnóstico seguro da causa da parada. |
| Física, colisões e custo | `vehicles9.js` usa múltiplos pontos de contato contra AABBs. `traffic.js` verifica espaço para carrocerias. `updateVehicles` percorre veículos e testa pares; visibilidade reduz detalhes. | Colisões estáticas ainda fazem varredura global. Distância à câmera por si só não reduz o número de veículos resolvidos. O índice de colisão precisa acompanhar inserções e remoções durante o jogo. |
| Jogador e laboratório | `usesTrafficLanes` separa direção manual de IA. O laboratório existente isola física, setores, save e telemetria. O traçado visual usa `portoTraçado` e sua inversa. | Faltam cenários específicos de interseção, faixa, recuperação, semente procedural e expansão dinâmica, além de um validador próprio. |

### Verificação inicial

- A verificação dirigida de `trafficYield` passou com a Linha 230 vindo pela esquerda, em comparação com o mesmo veículo sem a identificação da linha. `lightStop` também parou o ônibus no vermelho e o liberou no verde. Os dois testes passaram em `36a0b93`, `7843554` e `ad53309`. A preferência é reativa e não antecipa o verde nem reserva a saída do ponto.
- Em `7843554` e `ad53309`, com semente `20261201`, passaram `transito2` (2/2), `beiramar` (6/6), `transito-pista` (9/9) e `camera-tracado` (6/6), sem erros de página. A suíte `bus230` passou em **3 de 4** casos em `ad53309`, incluindo o percurso completo do Mirante. O ônibus da Beira-Mar ficou em `x ≈ 64,6`, `z ≈ -81,9` ao fim de 400 segundos simulados. Em `7843554`, a suíte teve **2 de 4** aprovações. As viagens terminaram em `x ≈ -82,1`, `z ≈ -151,0` para o Mirante e `x ≈ 138,4`, `z ≈ 9,8` para a Beira-Mar sem atingir as paradas. A sequência anterior aos percursos diferiu entre as duas rodadas. Repetições com estado inicial idêntico são necessárias para atribuir a diferença do Mirante a uma revisão.
- Em ensaios isolados em `7843554` e `ad53309`, o ônibus começou dentro do corredor, em `x = 130,25`, `z = 165`, com carros e pedestres afastados. Atingiu a parada, fez o retorno e percorreu a faixa oposta até `z ≈ 172`. Nos trechos retos monitorados, a posição ficou a até 1,6 m de um dos eixos das duas faixas. Esse cenário valida o trecho interno. A viagem integrada inclui a aproximação pela malha e a saída da avenida.
- No laboratório (`36a0b93`), `beiramar` e `transito-pista` também passaram e `bus230` teve **2 de 4** aprovações em uma execução com tráfego. O ônibus parou no Mirante e não atingiu o ponto seguinte no prazo. O outro ficou a caminho da Beira-Mar, em `x ≈ 137,6`, `z ≈ -76,0`. Os ensaios reproduzem o sintoma, com a causa de cada parada ainda em aberto.
- A `main` já contém uma recuperação de veículos comuns em `transito2.js`. O ensaio histórico de quatro minutos em três sorteios está em [FEITO.md](FEITO.md). Seus números são evidência anterior da equipe, com protocolo diferente da medição abaixo.

### Medição de desempenho

[traffic-baseline.cjs](../../tests/traffic-baseline.cjs) executa uma sessão com semente `20261201`, nas três cidades, à luz do dia e sem chuva. Usa 60 passos de aquecimento e 240 amostras por cidade a `dt = 1/30 s`, com posição inicial no ponto de chegada. O navegador é Chromium 156 headless com Three.js local, em Xeon Platinum 8573C com três CPUs lógicas disponíveis. Os valores medem CPU da simulação, inclusive a instrumentação de tempo. A renderização fica fora da medição. Cada revisão tem uma execução, com ganhos entre revisões ainda por medir.

| Revisão | Cidade | Veículos locais / totais | Simulação média / p95 (ms) | Veículos média / p95 (ms) | Colisão estática média (ms) |
|---|---|---:|---:|---:|---:|
| `ad53309` | Porto Dourado | 40 / 59 | 11,607 / 37,4 | 8,867 / 34,1 | 5,054 |
| `ad53309` | Vila Aurora | 13 / 59 | 11,332 / 39,4 | 9,082 / 37,4 | 5,038 |
| `ad53309` | São Bento do Sertão | 6 / 59 | 5,468 / 9,5 | 4,377 / 7,4 | 2,691 |
| `7843554` | Porto Dourado | 40 / 59 | 10,980 / 37,5 | 8,180 / 31,4 | 4,814 |
| `7843554` | Vila Aurora | 13 / 59 | 7,840 / 35,1 | 6,113 / 7,6 | 4,222 |
| `7843554` | São Bento do Sertão | 6 / 59 | 4,646 / 6,3 | 3,713 / 5,4 | 2,223 |
| `36a0b93` | Porto Dourado | 40 / 59 | 10,593 / 36,5 | 8,176 / 33,4 | 4,609 |
| `36a0b93` | Vila Aurora | 13 / 59 | 10,013 / 36,7 | 7,880 / 34,5 | 4,628 |
| `36a0b93` | São Bento do Sertão | 6 / 59 | 5,237 / 9,2 | 4,149 / 7,3 | 2,604 |

As três execuções registraram **2.028 colisores** e aproximadamente **59 chamadas de colisão por passo**, inclusive quando só seis veículos estavam na cidade ativa. Porto tem **53 nós e 148 arcos**, Vila tem **12 nós e 24 arcos** e Sertão tem **14 nós e 29 arcos** na rede de ruas. O grafo de grade separado soma **36 nós e 108 arcos**. Os ensaios curtos da `main` registraram zero ativações da recuperação. Ensaios prolongados, FPS gráfico, memória e hardware de referência ficam pendentes.

Para repetir, instale as dependências do projeto e rode `BROWSER_PATH=/usr/bin/chromium node tests/traffic-baseline.cjs`. Um caminho absoluto de outro checkout como argumento repete o protocolo nesse checkout. No Windows, o runner usa Edge quando `BROWSER_PATH` está vazio.

### Decisão e ordem de migração

Considerei substituir todos os grafos e controladores juntos ou ampliar os caminhos ad hoc. Escolhi introduzir um adaptador de faixas em paralelo a `RUAS` e `NODES`. Ele permite comparar as rotas, reutilizar o terreno, os sensores e o controle existentes, ativar consumidores separadamente e voltar à rotina anterior quando a rota nova for inválida. Os controles manuais e o traçado visual permanecem fora do adaptador.

| Marco | Estado | Entrega e critério para avançar |
|---|---|---|
| 0 · Diagnóstico e proteção | Aprovado nos critérios técnicos de diagnóstico | Base identificada, medições reproduzíveis, riscos e verificações registrados. |
| 1 · Infraestrutura | Aprovado no piloto | A Travessa do Mercado e suas ligações passaram na validação de faixas, sentidos, piso, largura útil, obstáculos e separação vertical. A inspeção visual usa o mapa do jogo. |
| 2 · Condução | Aprovado no ensaio individual | Um NPC percorreu a Travessa e a saída sul a 30 e 60 Hz. A comparação mediu aceleração, freio, desvio, elevação e estabilidade. O teste confirmou a independência da direção manual. |
| 3 · Circulação | Em desenvolvimento | Fila controlada na Travessa passou com um, dois e quatro NPCs atrás de um carro parado. Ainda faltam vias variadas, tráfego cruzado e estresse prolongado. |
| 4 · Cruzamentos | Pendente | Coordenar reservas, sinalização, conflitos, espaço de saída e preferência. Verificar vermelho, empate, emergência e ausência de bloqueios persistentes com sementes fixas. |
| 5 · Veículos especiais | Pendente | Reproduzir os bloqueios de Mirante e Beira-Mar com telemetria de faixa, motivo de parada e envelope da carroceria. Validar os percursos completos e a saída do ponto da Linha 230 antes de expandir para os demais perfis. |
| 6 · Recuperação | Pendente | Distinguir fila normal, falta de espaço, rota inválida e acidente. Testar espera, recálculo, manobra física e recuperação excepcional fora de vista. |
| 7 · Expansão automática | Pendente | Atualizar conexões afetadas ao inserir uma rua. Integrar Vila e Sertão e gerar uma cidade de teste em duas sementes sem código novo na IA. |
| 8 · Realismo e desempenho | Pendente | Introduzir perfis de condutor e variar demanda. Repetir o benchmark e o estresse com densidade comparável e medir p95, FPS no hardware alvo, bloqueios, recuperações e colisões evitáveis por veículo-quilômetro. |
| 9 · Integração | Pendente | Validar missões, câmera, personagens, direção manual, salvamento e desenho das ruas. Publicar após validação e autorização do diretor. |

**Riscos e proteção.** Uma mudança na ordem dos scripts pode trocar o controlador efetivo. Mudanças nas origens das coordenadas podem desalinhar GPS, colisões, paradas e saves. Um índice estático sem invalidação pode deixar colisores obsoletos. Preservar a fonte de coordenadas existente e testar o adaptador em paralelo reduz esses riscos. A rua de teste inicial deve poder ser desativada sem migração de save.

## Sistema universal de trânsito — Marco 1 (01/12/2026)

**Objetivo e base.** Validar uma rede dirigida de faixas sobre o acesso da Rua das Oficinas, a Travessa do Mercado e os quatro trechos adjacentes da malha de Porto Dourado. Branch `ai/codex/transito-marco-1`, a partir de `b5f046e` com as alterações da `main` até `c04d3d4`. O Codex aplicou em sequência os guias de arquitetura, trânsito, ferramentas e QA.

**Decisão.** Considerei cadastrar o piloto à mão e converter toda a malha de uma vez. Escolhi derivar os seis trechos das ruas existentes. Assim, o validador usa os mesmos pontos de `ruaFrame`, a altura de `groundY` e os obstáculos do jogo. A seleção da Travessa é específica do diagnóstico. `LaneNetwork.build(roads, { surfaceAt, obstacles })` recebe dados de qualquer mapa, com o piso resolvido pelo nível informado.

- [`js/lane-network.js`](../../js/lane-network.js) cria trajetórias 3D dirigidas, com largura, superfície, nível, extensão, inclinação máxima, limite de velocidade e classes permitidas. Conecta extremos compartilhados no mesmo mapa e nível, com diferença nominal de altura de até 0,35 m. As curvas de ligação partem da tangente das faixas. O validador verifica o centro e a largura de 2,10 m de um carro de referência em amostras com até 0,50 m de intervalo e testa os segmentos contra caixas de obstáculos.
- [`js/lane-network-debug.js`](../../js/lane-network-debug.js) exibe a rede com `?lane-debug=1`. O painel desenha as setas e conexões sobre o mesmo mapa projetado usado no jogo. [`index.html`](../../index.html) carrega os módulos. O piloto só é construído ao abrir o diagnóstico e serve como fonte de validação para o próximo marco.
- [`tests/lane-network.cjs`](../../tests/lane-network.cjs) testa o painel e a rede com a semente `20261201`. `npm run test:lane-network` reutiliza o servidor e o navegador de `tests/player-feedback.cjs`.

**Evidências do piloto.** Foram validados 6 trechos, 10 faixas, 11 conexões e 2 interseções, com zero alertas. A faixa da Travessa tem 6,20 m de largura cadastrada e 0,56 m de variação de altura. Foi confirmada a ligação que vem da Rua das Oficinas e a saída sul, em `x = 137,8`, voltada para o sentido correto. A construção da rede levou cerca de 25 ms em uma execução no Chromium headless. O ensaio cobriu a largura útil, a contramão, a continuidade da ligação, um obstáculo fino entre amostras e a rejeição de conexões entre mapas e níveis distintos. As capturas do painel em desktop e celular estão em `tests/artifacts/` no ambiente de teste.

**Regressões.** Passaram 48 de 49 cenários de ruas, piso, trânsito em pista, câmera, Beira-Mar, GPS, recuperação e placas. A falha de ré na fila reproduziu na `main` `c04d3d4` sem o piloto. O teste automatizado de navegação pelo menu até o laboratório atingiu o limite de espera nas duas branches. Num ensaio direto no setor A, o carro manteve o rumo e a posição lateral por 180 passos tanto na física atual quanto na experimental. A prévia também abriu e fechou no Chromium com animação ativa, usando o Three.js instalado no ambiente para contornar a falha de carregamento do CDN nesse navegador.

**Limites e próximo marco.** A malha registra as faixas internas de circulação geral nas vias principais do piloto. As velocidades de 30 e 40 km/h são dados iniciais de teste. A validação cobre uma seção transversal de carro leve e obstáculos fixos. Raio de giro por veículo, envelope de carroceria, prioridades e inserção incremental de ruas serão avaliados nos marcos correspondentes. O Marco 2 começa com um NPC acompanhando uma faixa em ambiente isolado, com comparação de suavidade, altura e frenagem contra o controle atual. O GPS e os ônibus seguem usando suas rotas existentes durante o piloto.

## Sistema universal de trânsito — Marco 2 (01/12/2026)

**Objetivo.** Um veículo NPC segue a rede publicada em `fb82a40`, da Rua das Oficinas pela Travessa do Mercado até a conversão sul. O percurso mede 136,75 m no plano da pista. O Codex aplicou em sequência os guias de trânsito, física e QA na branch local `ai/codex/transito-marco-2`.

**Decisão.** Considerei reutilizar `aiRoute` com pontos da rede e usar seguimento por um alvo à frente. Escolhi a segunda opção para antecipar a frenagem pelas curvas e fazer o esterçamento passar pela física comum de `driveCar`. O controlador `LaneDriving` monta a rota pelas conexões dirigidas já validadas. A velocidade é limitada pela curvatura, pela aproximação da parada e pelas lombadas. Em baixa velocidade, o carro para fisicamente com o pedal solto. As coordenadas e o rumo são calculados pela física existente. O módulo é carregado apenas com `npm run test:lane-driving`.

**Método.** Chromium headless, semente `20261201`, piso seco e passos fixos de 1/30 s e 1/60 s. Um Popular por rodada, partindo parado com a mesma posição e orientação, sem tráfego móvel ou pedestres na simulação. Colisores fixos, suspensão e verificação de pista de Porto Dourado ativos. A referência roda o `aiRoute` publicado com pontos da mesma geometria espaçados em aproximadamente 2,6 m e a marca de parada do jogo. Ambos têm velocidade nominal de 7,6 m/s. O tempo é medido até a primeira parada que se mantém por um segundo.

| Medida | Anterior a 60 Hz | Experimental a 60 Hz | Anterior a 30 Hz | Experimental a 30 Hz |
|---|---:|---:|---:|---:|
| Tempo até parar (s) | 23,90 | 26,90 | 24,73 | 26,93 |
| Distância ao alvo após parar (m) | 1,13 | 0,21 | 1,14 | 0,21 |
| Tempo até 5 m/s (s) | 0,48 | 4,63 | 0,50 | 4,63 |
| Pico de aceleração (m/s²) | 11,90 | 2,86 | 11,90 | 2,86 |
| Pico de desaceleração (m/s²) | 29,07 | 4,86 | 28,57 | 4,00 |
| Maior velocidade na conversão sul (m/s) | 5,15 | 4,91 | 5,15 | 4,92 |
| Desvio máximo do eixo (m) | 0,94 | 0,66 | 0,92 | 0,67 |
| Erro lateral RMS (m) | 0,117 | 0,096 | 0,112 | 0,099 |
| Pico de rotação da carroceria (°/s) | 63,03 | 62,88 | 63,03 | 62,84 |
| Pico do ângulo entre carroceria e deslocamento (°) | 62,43 | < 0,01 | 62,07 | < 0,01 |
| Inversões de esterço com comando acima da faixa neutra | 2 | 3 | 2 | 3 |
| Quadros fora da pista ou em ré | 0 | 0 | 0 | 0 |

O pico de desaceleração da referência inclui o quadro em que o controlador anterior zera a velocidade na parada. O experimental demorou cerca de três segundos a mais a 60 Hz, acelerou e freou de forma mais gradual e manteve o rumo alinhado ao movimento. A carroceria acompanhou uma variação vertical de 0,65 m, com diferença máxima de 0,17 m em relação à altura do chão sob o centro. O teste repetiu 180 passos de `updatePlayer` com os mesmos comandos e obteve a mesma posição, velocidade, orientação e correção de câmera. Alternar as teclas durante o ensaio do NPC também preservou o resultado.

**Arquivos e reprodução.** `js/lane-driving.js` contém o controlador experimental. `tests/lane-driving.cjs` usa o servidor de testes de `tests/player-feedback.cjs`. `npm run test:lane-driving` gera `tests/artifacts/lane-driving.json` com os resultados. Em Linux, indique `BROWSER_PATH` para usar o Chromium do sistema. O cenário verifica as duas frequências, a faixa, a aproximação e a independência dos comandos manuais.

**Regressões.** `npm run test:lane-network` passou. Passaram 27 de 28 cenários de ruas, piso, trânsito em pista e traçado da câmera. A falha de ré na fila foi reproduzida na `main` `fb82a40` com a mesma semente e ordem dos cenários. As execuções não registraram erros de página.

**Limites e checkpoint.** A validação cobre um carro leve, pista seca e uma rota da Travessa. Outros perfis de veículo, condições de aderência e controle de vários veículos exigem ensaios próprios. O checkpoint de implementação é `5f87989` na branch `ai/codex/transito-marco-2`. A revisão será apresentada em pull request de rascunho. A integração à `main` depende de autorização do diretor.

## Sistema universal de trânsito — Marco 3, ensaio inicial (01/12/2026)

A integração do Marco 2 foi autorizada e publicada na `main` em `ff89ef9` pelo PR #14. O desenvolvimento do Marco 3 começou na branch isolada `ai/codex/transito-marco-3` sobre esse commit.

O ensaio inicial habilita a percepção de espaço à frente do NPC no controlador experimental. Ele aproveita `trafficGap` e a física de `driveCar`, com 2,6 m de folga nominal e limite de velocidade calculado pela distância de frenagem. A ativação é explícita no teste. A circulação normal do jogo segue no controlador publicado.

`npm run test:lane-driving` passou com a semente `20261201`. Em três cenários, um, dois e quatro NPCs aguardaram atrás de um carro estacionado e retomaram o trajeto após sua retirada. A menor distância entre centros foi respectivamente 6,05 m, 6,05 m e 6,23 m. O maior desvio lateral foi de 0,66 m nos três cenários, com zero quadros fora da pista. Os ensaios anteriores do Marco 2, a 30 e 60 Hz, também passaram na mesma execução. As posições e demais métricas estão em `tests/artifacts/lane-driving.json` após o teste.

O Marco 3 permanece em desenvolvimento. O teste cobre uma rota, piso seco e um tipo de carro. É preciso verificar fluxo com ruas e cruzamentos variados, veículos de comprimentos diferentes, pedestres e bloqueios persistentes antes de aceitar circulação coletiva no jogo. A medição de desempenho inicial dos Marcos 0 e 1 ainda não foi repetida com esse tráfego. Não há publicação desta branch na `main`.

### Ensaio ampliado e checkpoint de revisão

O controlador experimental considera a menor distância entre a detecção de tráfego existente e a projeção dos outros veículos sobre a rota à frente. Nas curvas, isso antecipa a frenagem quando a distância direta entre carrocerias ainda parece suficiente. A folga de frenagem no ensaio passou a 4 m. Os veículos não foram reposicionados durante a simulação; somente o obstáculo temporário foi retirado.

`npm run test:lane-driving` passou localmente no Chromium headless com a semente `20261201`. Os carros começaram em posições sucessivas da mesma faixa. Após 35 s simulados, foi conferida a parada de todos; o obstáculo foi removido e todos percorreram mais 5 m. O cenário de 10 NPCs prosseguiu por outros 600 s simulados (635 s no total). A instrumentação mediu sobreposição entre carrocerias, distância entre centros, saída da pista, desvio lateral e parada prolongada sem carro a menos de 25 m. Resultado:

| NPCs | Distância mínima entre centros | Sobreposição máxima | Saídas da pista | Travamentos após liberação | Desvio lateral máximo | Tempo simulado | Média por passo* |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 7,69 m | 0 | 0 | 0 | 0,66 m | 110 s | 0,08 ms |
| 2 | 7,69 m | 0 | 0 | 0 | 0,66 m | 110 s | 0,17 ms |
| 4 | 6,77 m | 0 | 0 | 0 | 0,66 m | 110 s | 0,24 ms |
| 6 | 5,68 m | 0 | 0 | 0 | 0,66 m | 110 s | 0,32 ms |
| 10 | 5,67 m | 0 | 0 | 0 | 0,66 m | 635 s | 0,42 ms |

\* Média local por passo de simulação, incluindo controlador, física, suspensão e verificações do teste; não equivale ao tempo de quadro do jogo completo. Os valores exatos e as posições finais são gerados em `tests/artifacts/lane-driving.json` por essa execução.

Uma entrada alternativa da rede experimental, com conversão pela Travessa e saída por outra via compatível, também passou: zero quadros fora da pista, 0,39 m de desvio lateral máximo e parada a 0,21 m do destino. Os testes do Marco 2 a 30/60 Hz e os controles do jogador passaram sem nova regressão. Na comparação a 60 Hz, o novo controlador manteve erro final de 0,21 m contra 1,13 m do anterior e desvio lateral máximo de 0,66 m contra 0,94 m.

O ensaio confirma os critérios de aceitação **nesses cenários controlados**: zero colisões entre NPCs, zero invasões de calçada, retomada de todos após a retirada do obstáculo e nenhuma nova regressão observada. A falha preexistente de marcha à ré em fila não interferiu: nenhum veículo precisou inverter o sentido para concluir a rota. Permanecem fora da evidência o jogo completo com tráfego ativo, outros perfis de veículo, aderência adversa, pedestres, cruzamentos concorrentes e obstáculo que não pode ser removido. Checkpoint no PR #15, na branch `ai/codex/transito-marco-3`; Marco 4 e integração à `main` aguardam autorização.

### Fechamento do Marco 3 — regressão final e integração pendente

Após o checkpoint `a667549`, foram repetidos somente os testes finais de rede, condução experimental e regressão geral. `npm run test:lane-network` e `npm run test:lane-driving` passaram. O painel da rede mostrou 10 faixas, 11 conexões, 2 junções e zero alerta. A circulação de 10 NPCs manteve os resultados do ensaio ampliado, inclusive 600 s simulados após a retirada do obstáculo, zero sobreposições de carrocerias, zero saídas da pista e zero travamentos sem veículo próximo.

| Suíte geral (`npm test`) | Cenários | Aprovados | Falhas | Erros de página |
| --- | ---: | ---: | ---: | ---: |
| PR #15 | 295 | 283 | 12 | 0 |
| `main` `ff89ef9`, cópia isolada | 295 | 282 | 13 | 0 |

As 12 falhas do PR ocorreram também na `main`. Quatro são de tiro/polícia, sete de concessionárias/garagem e uma da Rua da Cerâmica no Sertão; nenhuma é exclusiva da branch. Na execução da `main`, falhou ainda o cenário de acordar, receber mensagem e chamar o VaiJá elétrico, que passou na branch. Como a suíte geral não está integralmente verde na base, o resultado demonstra ausência de falha nova observada nessa comparação, não aprovação total do jogo. O código do PR não é carregado pela circulação normal; a ativação permanece restrita ao ensaio experimental.

`git fetch` confirmou a `main` remota em `ff89ef9`. A branch contém apenas as alterações do Marco 3 em `js/lane-driving.js`, `tests/lane-driving.cjs` e estes documentos. `git merge-tree` não apontou conflito com a `main`, e o PR #15 permaneceu em rascunho e mesclável. O Marco 3 está finalizado para revisão do piloto. A integração à `main` exige autorização do diretor. Após essa autorização e integração, o Marco 4 deve começar na branch isolada `ai/codex/transito-marco-4`, com um cruzamento piloto e aumento progressivo de fluxos; sem avanço ao Marco 5 antes de revisão.

### Encerramento do piloto e publicação

Com autorização do diretor, o PR #15 foi integrado à `main` no commit `e4a6d69353110c0a7616dfc0d93558ce1741be57`. O Marco 3 está encerrado no escopo do ensaio piloto. Os resultados, as 12 falhas também observadas na `main` anterior e os limites descritos acima permanecem válidos. A circulação coletiva não foi ativada no jogo completo. O próximo marco começa em branch isolada, por um cruzamento piloto; a implementação não foi iniciada nesta sessão.

## Sistema universal de trânsito — Marco 4, cruzamento piloto

Base `main` `5193404`, branch `ai/codex/transito-marco-4`. O piloto é a junção da Rua das Oficinas com a Travessa do Mercado. A solução experimental reutiliza `LaneNetwork` para localizar as conexões, `LaneDriving` para frear e a função `lightState` do jogo para ler o sinal por eixo. Quando não há sinal, a via preferencial é configurada pela estrada de entrada. Antes da linha de retenção, o controlador impede a entrada se a saída estiver ocupada ou se outra passagem tiver a reserva da junção. A reserva é liberada quando a traseira do carro sai da conexão ou se o veículo deixa de ser elegível. A física move os carros; o teste remove somente o obstáculo temporário.

`npm run test:lane-junction` passou localmente no Chromium headless com semente `20261201`. Os cenários foram ampliados de um para dois e quatro NPCs:

| Cenário | NPCs | Duração simulada | Cruzaram e saíram | Sobreposição | Quadros fora da pista | Maior desvio lateral | Maior avanço durante retenção |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Vermelho por 17 s, depois verde | 1 | 58 s | 1/1 | 0 | 0 | 0,38 m | 0,013 m |
| Saída bloqueada por 15 s | 1 | 54 s | 1/1 | 0 | 0 | 0,38 m | 0,012 m |
| Preferência sem sinal | 2 | 48 s | 2/2, preferencial primeiro | 0 | 0 | 0,38 m | 0 m |
| Dois fluxos alternados | 4 | 65 s | 4/4 | 0 | 0 | 0,39 m | 0 m |

As restrições por sinal, saída ocupada, preferência e reserva foram observadas no relatório `tests/artifacts/lane-junction.json` gerado pelo teste. Os valores de retenção representam quadros em que a regra limitou a velocidade, não tempo de espera contínuo. A regressão específica `npm run test:lane-driving` passou, preservando o ensaio dos Marcos 2 e 3, inclusive os comandos do jogador; a suíte geral de 295 cenários não foi repetida por não haver alteração no tráfego normal.

**Limites.** O ensaio cobre uma junção e carros leves em piso seco, com o controlador adicionado somente na página de teste. A luz usa a função real de estado do semáforo, mas o piloto ainda não foi integrado à circulação normal, aos sinais visuais de um cruzamento específico nem a fluxos de pedestres. Faltam testes com mais chegadas simultâneas, tipos de veículo e carga prolongada. Checkpoint funcional `3daaf1d`, publicado no PR #16 em rascunho para revisão; não integrar à `main` nem avançar ao Marco 5 sem revisão.

### Ensaio ampliado do piloto

Ao ampliar o fluxo, houve bloqueio entre um carro em conversão dentro da junção e outro retido perto demais da conexão. O afastamento da linha de retenção para 3,5 m e a projeção inicial da rota no ponto mais próximo do carro eliminaram o bloqueio nos cenários reproduzidos. A verificação da conexão considera a carroceria presente mesmo quando a reserva é liberada por mudança de estado. Nenhum carro foi teletransportado durante os percursos; os carros novos da simulação longa surgiram apenas nas entradas de faixa disponíveis.

`npm run test:lane-junction` passou no Chromium headless, semente `20261201`. Na primeira junção, 6/6 e 10/10 carros em múltiplos fluxos cruzaram e saíram após vários ciclos de semáforo; um obstáculo na saída do cenário de seis foi retirado após 24 s. No segundo cruzamento, dois veículos completaram a conversão e a saída. A preferência sem sinal foi testada nos dois sentidos: com preferência oeste, oeste passou primeiro; com preferência sul, sul passou primeiro. Na mudança de estado para `parked` dentro da junção, a reserva foi solta, a ocupação física reteve o próximo carro por 12 s e ele avançou depois da retirada do veículo parado.

| Cenário | Tempo simulado | Cruzaram / concluíram | Sobreposições | Quadros fora da pista | Desvio lateral máximo |
| --- | ---: | ---: | ---: | ---: | ---: |
| 6 NPCs, saída bloqueada por 24 s | 140 s | 6/6 | 0 | 0 | 0,65 m |
| 10 NPCs, três entradas | 180 s | 10/10 | 0 | 0 | 0,65 m |
| Segunda junção e conversão | 80 s | 2/2 | 0 | 0 | 0,65 m |
| Fluxo prolongado, obstáculo por 45 s | 600 s | 30/30 | 0 | 0 | 0,66 m |

No fluxo prolongado houve 30 ciclos completos de semáforo e 30 veículos admitidos: 15 do oeste, 8 do sul e 7 do norte. Todos cruzaram e chegaram ao destino; nenhum permaneceu pendente após 600 s. Maior espera até atravessar: 51,98 s. Média local por passo: 0,051 ms, incluindo física e instrumentação de teste; não é o tempo de quadro do jogo. `npm run test:lane-driving` passou, preservando os resultados dos Marcos 2 e 3 e a independência dos controles do jogador. Na regressão geral, 282/295 cenários passaram, com 13 falhas e zero erros de página. Essas 13 falhas coincidem com a linha de base documentada da `main` anterior ao Marco 4: nenhuma falha exclusiva foi observada. A execução de base não foi repetida.

O piloto agora cobre duas junções da rede experimental, configurações opostas de preferência, conversões e vários fluxos, ainda com carros leves em piso seco. Não há ativação do gestor na circulação normal, associação visual a sinais específicos, pedestres ou outros tipos de veículo. PR #16 permanece para revisão técnica; não integrar à `main` nem iniciar o Marco 5 sem autorização.

### Encerramento e publicação do Marco 4 no piloto

Após autorização do diretor e conferência de que o checkpoint `3af21ba` não mudou, o PR #16 foi integrado à `main` em `c37528c0e4dcb60c509ad9af17a4f5ceaec8e7f7`, sem conflitos. O Marco 4 está encerrado no escopo piloto, com as métricas de 6/6 e 10/10 NPCs, 30/30 veículos em 600 s, 30 ciclos, espera máxima de 51,98 s e zero sobreposições, invasões de calçada ou bloqueios persistentes. A gestão experimental ainda não opera na circulação normal do jogo; demais limites constam acima.

Na regressão geral do PR, 282 de 295 cenários passaram. As 13 falhas coincidem com uma linha de base anterior documentada, incluindo a falha do percurso VaiJá elétrico que ocorreu na `main` da época; não foi feita uma nova execução comparativa na `main` atual. O próximo marco parte da `main` após este registro, em branch isolada. Não há implementação do Marco 5 nesta sessão.

## Sistema universal de trânsito — Marco 5.1, ônibus piloto

Branch `ai/codex/transito-marco-5` sobre a `main` `ab8e4ae`. O estudo preserva a Linha 230 existente. Ela já tem `BUS.stops`, embarque e desembarque, espera de oito segundos, `busRouteTo` e os trechos de `bus230.js` pelo Mirante e pela Beira-Mar. A documentação anterior registra resultados variáveis nesses percursos completos: 3/4 casos em uma execução e 2/4 em outras. As causas por trecho ainda não foram isoladas; o piloto experimental abaixo não substitui a rota da Linha 230.

**Adaptação.** O ônibus de `heavy.js` tem 11,5 m antes da escala visual de 1,08 em `realism.js`, resultando em 12,42 m, contra cerca de 4 m de um carro leve; a meia largura usada pelo trânsito é 1,45 m. Sua física usa menor capacidade de direção e frenagem. No piloto, `LaneDriving` aplica 3,5 m/s, acelerador máximo menor e frenagem planejada de 1,35 m/s² para o tipo `bus`. `LaneBus` valida a rota amostrando a carroceria e limitando a mudança angular local a 0,8 rad em uma janela de 12 amostras. Reutiliza o gestor de cruzamentos, o estado de parada de oito segundos e `busPassengers`. A rota compatível usa Rua das Oficinas → Travessa do Mercado; a saída seguinte para a via norte foi recusada, pois a curva de 1,46 rad gerou três amostras de invasão pela traseira no diagnóstico. Isso é uma restrição registrada, sem desvio ou teletransporte.

`npm run test:lane-bus` passou no Chromium headless com semente `20261201`:

| Cenário | Resultado medido |
| --- | --- |
| Ônibus + carro leve, 110 s | Zero sobreposição e zero saída da pista; ônibus parou 8,02 s, embarcou, desembarcou, retomou e chegou ao terminal; carro concluiu após liberação do terminal. |
| Geometria e dinâmica | 12,42 m de comprimento, meia largura de 1,45 m, desvio lateral máximo de 0,07 m, velocidade máxima de 3,5 m/s, aceleração máxima de 0,57 m/s², frenagem máxima de 2,40 m/s²; zero amostras da carroceria fora da pista. |
| Semáforo | Ônibus aguardou 20 s no vermelho e cruzou no verde; avanço máximo além da linha de retenção durante o vermelho: 0,19 m, ainda antes da conexão. |
| Preferência | Ônibus cruzou em 12,43 s e carro em 21,97 s; zero sobreposição e zero quadros fora da pista. |
| Controle do jogador | O adaptador recusou assumir o ônibus quando ele era o veículo do jogador. |

**Limites.** A parada é um ponto de serviço experimental na faixa, com passageiro de teste; não é um abrigo integrado à Linha 230. A retirada do ônibus ocorre somente depois de ele concluir o percurso piloto, para liberar o terminal no ensaio. Ainda faltam integração ao itinerário, validação dos percursos completos do Mirante e Beira-Mar, outros modelos de ônibus, lotação e condições de pista. A aceitação geométrica não garante segurança em rotas ainda não dirigidas; cada uma requer ensaio físico. O tráfego normal do jogo não carrega `LaneBus`. Checkpoint em branch isolada para revisão, sem caminhões, motocicletas ou Marco 6.

**Regressão e evidências.** `npm run test:lane-driving` e `npm run test:lane-junction` passaram. `npm test` aprovou 281/295 cenários, sem erro de página. As mesmas 13 falhas da linha de base anterior (282/295) persistiram; houve uma falha adicional no cenário de um carro que se afasta de um ônibus encostado. Esse cenário passou numa execução focal em página nova: sobreposição inicial 0,337, `trafficCanMove` verdadeiro, zero amostras fora da pista. A causa da divergência na sequência geral está indeterminada. Os módulos experimentais não são carregados por `npm test`, portanto não foi identificada regressão causada por esta adaptação; a falha adicional segue aberta para revisão. Os cenários completos da Linha 230 no Mirante e Beira-Mar passaram nesta execução, sem eliminar seu histórico de intermitência. Evidência detalhada do piloto: `tests/artifacts/lane-bus.json` local (artefato ignorado pelo Git); métricas resumidas nesta seção e no `HANDOFF.md`.

### Estabilização do Marco 5.1 para revisão do PR #17

Comparação dirigida da falha lateral: `main` `ab8e4ae` e branch `fddab91` com a mesma semente `20261201`, página e cenário inicial. Em ambas, `trafficCanMove=true`, sobreposição inicial `0,3367798483`, sobreposição ao mover 0,02 m `0,3403917737` e zero amostras fora da via. O cenário também passou nas duas após os demais casos do arquivo `transito-pista.scenarios.js`. Na branch, a execução semeada dos arquivos anteriores àquele teste manteve a aprovação até o ponto original da suíte. A falha observada na regressão geral não semeada anterior não se reproduziu: **não se demonstrou regressão entre `main` e branch**. Suspeita-se de variação de estado entre testes ou aleatoriedade, sem causa exata comprovada. A suíte geral não foi repetida nesta etapa.

`npm run test:lane-bus-stability` passou com dois ônibus e três carros leves, cinco concessões de cruzamento sinalizado e zero sobreposição ou invasão de calçada. Os ônibus cumpriram paradas sucessivas de 8,02 s e concluíram em 45,22 s e 82,73 s; os três carros concluíram em 14,95 s, 49,90 s e 53,12 s. A primeira rota do segundo ônibus foi recusada por curva incompatível; ele recebeu uma rota compatível e concluiu, sem bloqueio persistente. A reserva do cruzamento ficou livre ao final. O controle manual foi preservado pela recusa do adaptador. A evidência bruta local está em `tests/artifacts/lane-bus-stability.json`, ignorado pelo Git. O ensaio termina no terminal com retirada dos veículos concluídos; não prova operação contínua da Linha 230 nem elimina a intermitência histórica de Mirante/Beira-Mar. Manter revisão no PR #17 antes de outras categorias.

### Marco 5.2 e 5.3 — ampliação experimental dos tipos de veículo

- 5.2: caminhão rígido na rede piloto. 5.3: moto popular na mesma rede, sem corredor entre faixas.
- Cenários de aceite: `npm run test:lane-truck`, `npm run test:lane-moto`, `npm run test:lane-mixed` e `npm run test:lane-road-pilot-unit`. Sem mudanças nas rotas do jogo normal.
- Antes de concluir o Marco 5: validar carreta articulada e ambulância separadamente e revisar compatibilidade, percurso jogável e regressões contra a main.

### Marco 5.4 — carreta articulada no cruzamento piloto

Adicionar uma carreta e dois carros no laboratório da Travessa do Mercado. O piloto só aceita uma entrada onde as duas partes caibam; a reserva considera o reboque, não só a cabine. Aceite no Chromium: saída bloqueada por 20 s, retomada sem contato, zero amostras fora da pista, 3/3 veículos concluíram e reserva liberada. Não habilitar no jogo normal. Pendentes para fechar o Marco 5: ambulância, validação jogável e regressão geral.

### Marco 5.5 — ambulância no cruzamento piloto

Ambulância comum segue a ordem do tráfego; atendimento ativo só ganha preferência na próxima reserva livre e com acesso permitido. Testar prioridade ativa e inativa, vermelho, saída bloqueada, reserva anterior e seguimento na mesma faixa (`npm run test:lane-ambulance`). Não ligar ao tráfego normal até validar o conjunto da etapa 5.

### Laboratório jogável do Marco 5

No menu, **Laboratório de Testes** continua individual. **Laboratório de Trânsito** abre Porto Dourado com fluxo misto, saída bloqueada e ambulância, câmera de observação e carro manual. O cenário não cruza o save da campanha. Aceite: comparação do bloqueio e da retomada, carros fora da pista, contatos, chegada e isolamento do save. O Marco 6 usará esse ambiente para reproduzir bloqueios reais antes de corrigir o controlador.

### Marco 6.1 — primeiro diagnosticar, depois recuperar

Painel do laboratório conta suspeitas de travamento separadas das paradas normais. Primeiro verificar se volta a andar quando a causa desaparece; registrar a ocorrência sem teletransporte. Próximo recorte: reproduzir bloqueios persistentes e aplicar a menor correção segura para cada causa.

### Marco 6.2 — recuperação sem teletransporte

Concluído no escopo do laboratório de Porto Dourado: diagnosticar, refazer a referência sobre a própria faixa e testar desvio por uma conversão validada sem remover a obstrução. Comportamento da campanha inalterado. Marco 7 começa em rodada separada: expansão automática da malha e validação em novas ruas e cidades.

### Marco 7 — rede automática no laboratório

**Laboratório de Trânsito → Rede automática → Cidade.** Gera faixas e caminhos a partir da malha existente, sem itinerários escritos à mão; valida sentidos, largura, superfície, altura e obstáculos. Uma rua nova se conecta pelo nó compartilhado do traçado. As três cidades e uma rua nova temporária passaram nos testes dirigidos. Não ativado na campanha. Próximo marco: realismo e desempenho sob carga.

### Marco 8.1 — carga no cruzamento piloto

**Laboratório de Trânsito → Carga de trânsito.** Ensaios de 6, 12 e 24 veículos previstos, com pico simultâneo medido e teste de pista molhada. Corrigida a reserva concedida ao seguidor antes do líder. Logs em `tests/artifacts/lane-load.json`. Antes do Marco 9, medir carga em cruzamentos múltiplos, veículos mistos e FPS no hardware alvo.

### Marco 8.2 — corredor misto

**Laboratório de Trânsito → Corredor misto · 2 cruzamentos.** Mistura seis tipos de veículo, mede tempo de simulação e taxa de quadros do navegador, e mantém as reservas das duas junções em sequência. Ensaios seco e molhado no Chromium; falta validar FPS no hardware alvo antes da decisão de integrar. A campanha continua usando o sistema atual.
