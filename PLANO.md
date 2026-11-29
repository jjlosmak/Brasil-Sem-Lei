# Plano dos próximos passos — Santa Esperança

Este é o mapa para continuar o projeto (em casa ou em outra sessão).
- **Todos os pedidos:** [PEDIDOS.md](PEDIDOS.md)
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
