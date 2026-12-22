# Handoff multi-IA

> **Checkpoint mais recente — 22/12/2026:** leia primeiro [HANDOFF_DEMO_20261222.md](../referencia/HANDOFF_DEMO_20261222.md), que consolida todas as solicitações desta rodada, decisões, PRs #20–22, provas, pendências e foco da demo. Consulte os heads remotos antes de continuar.

Tarefa/issue; responsável; SHA base; branch; arquivos reservados; objetivo e critérios de aceite; decisões e alternativas; mudanças; testes executados e pendentes; evidências; riscos e conflitos; commit/PR; status de main; próximos passos. Nunca invente resultados. Consulte o estado remoto antes de retomar.

## Dot em 04/12/2026 — checkpoint da missão de trânsito

Base de campanha `b80c7f1`, branch `ai/dot/marco8-validacao-carga`.
Os ensaios do corredor em dois cruzamentos tiveram 96 chegadas na rodada
de resistência (24 por repetição, pico de seis), 27,6 minutos simulados
e nenhum contato ou saída da pista. [Matriz, memória, limites e sonda
renderizada](MARCO8_CARGA.md). Sem mudança no jogo ou nos saves. Encerrar
o Marco 8 e abrir o próximo recorte somente após a validação restante;
não misturar o PR de traçado com esta branch.

## Dot em 03/12/2026 — direção e câmera da demonstração urbana

Base `d31a620`, branch `ai/dot/transito-demonstracao-visual`. O mapa do laboratório já vem do mesmo construtor da cidade, mas a física manual deixava esse modo fora da compensação do traçado de Porto Dourado. Em trecho curvo, acelerar sem esterçar desviava 6,22 m no espaço exibido e o rumo visual mudava 20,71°. Não era o planejador dos NPCs tomando o volante. A vista aérea também enquadrava nós no espaço anterior à projeção.

Reutilizamos a compensação da campanha somente no Laboratório de Trânsito para o carro manual do jogador em Porto, e enquadramos o centro dos cruzamentos nas coordenadas desenhadas. Não trocamos geometria, modelos, rota, colisões, faixas, saves ou física do laboratório individual. Descartamos trocar o mapa ou dar assistência de faixa: isso esconderia o erro de coordenadas ou tiraria o controle do jogador.

Validação Chromium: o novo teste falhou na base por desvio de 6,22 m. Com a correção, a trajetória manteve a reta e o rumo dentro da tolerância de 0,0000001 m/rad ao acelerar e ao soltar a direção; esterçar ainda vira. Fluxo misto 6/6, saída liberada 3/3, emergência 3/3, recuperação 2/2 e rede automática 2/2 nas três cidades, sem contato nem saída de via nos ensaios. Testados também grupo de junções, expansão e física V2. A campanha segue fora da mudança; medir FPS no PC de jogo permanece pendente.

## Dot em 03/12/2026 — Marco 8.2, corredor misto e medição local

Base `5be5c8c` na branch experimental do Marco 8. Objetivo: atravessar duas junções de Porto Dourado com carros, motos, ônibus, caminhões, carretas e ambulâncias no mesmo ensaio. O cenário **Corredor misto · 2 cruzamentos**, dentro do Laboratório de Trânsito, escolhe um corredor válido da malha. As reservas continuam separadas: só solicita a próxima junção depois que a cauda saiu da primeira. O usuário pode escolher 6, 12 ou 24 veículos e aderência molhada. O painel mostra passagens nas duas junções, p95 da simulação e, com renderização ativa, FPS e p95 dos quadros deste navegador.

O ensaio molhado revelou que um ônibus cruzava o destino virtual, mas parava cerca de 0,8 m depois e não era contabilizado, prendendo a fila. A correção é restrita ao destino do cenário molhado: só aceita a chegada quando o controlador confirma o fim, o veículo está praticamente parado e ainda dentro da via. Não remove veículos no caminho nem antecipa a passagem da cauda.

Aceite via `npm run test:lane-corridor`: 6 seco, 12 molhado e 24 seco; todas as seis categorias concluem e passam pelas duas junções, sem contato, saída da pista, rota recusada ou reserva presa. Pico de 6 veículos simultâneos nos ensaios de 12 e 24, não 24 simultâneos. `npm run test:lane-junction-group` verifica ordem das reservas; `npm run test:lane-frame` verifica FPS no navegador renderizado. Passaram as regressões anteriores de carga individual, laboratório urbano, ordem e recuperação.

Limites: uma direção de um corredor com duas junções, execução representativa no Chromium da nuvem; não mede FPS no PC de Jerônimo, não simula a cidade inteira ao mesmo tempo e não ativa o sistema na campanha. Preservar a main enquanto faltar o ensaio no hardware de jogo e/ou escopo maior.

## Dot em 03/12/2026 — Marco 8.1, carga e estabilidade de fila

Base `10c3ec7`, branch experimental `ai/dot/transito-marco-8`. Objetivo: testar densidade crescente e medir o custo da simulação sem misturar com FPS. **Laboratório de Trânsito → Carga de trânsito** oferece 6, 12 ou 24 veículos por ensaio, entradas alternadas, velocidades diferentes e aderência de pista molhada. O painel distingue total previsto, pico simultâneo e p95 da simulação por passo, sem renderização.

O primeiro ensaio reproduziu um travamento: com carga de seis, só quatro chegavam. Um seguidor recebeu a reserva enquanto o carro à frente esperava, e o seguidor não podia alcançá-la. A concessão agora preserva a ordem na mesma faixa, inclusive se o seguidor for processado primeiro; uma reserva não é liberada à força com o veículo dentro do cruzamento. Também evitamos construir modelos antes de ter espaço para inserir um carro, reutilizamos amostras geométricas imutáveis e removemos registros de veículos concluídos. Alternativa descartada: aumentar a densidade ou remover os veículos presos para esconder o travamento.

Chromium, semente 20261201: 6/6 seco, 12/12 seco, 12/12 molhado, 24/24 seco. Zero contato ou saída da via; pico simultâneo no ensaio maior: 8, não 24. O caso de 24 concluiu em aproximadamente 218 s simulados. p95 observados de 0,3 a 0,5 ms/passo de simulação, sem desenho, nesta máquina. Replay comparativo com e sem cache teve mesmo resultado de tráfego, mas oscilações de tempo nos casos menores/molhados: não inferir aumento de FPS. Microensaio sintético isolado com os mesmos pontos mostrou redução de reprojeções repetidas (216.000 para 40 em 300 concessões), não tempo de jogo. Comandos: `npm run test:lane-order`, `npm run test:lane-load`. Não alterar a campanha.

Próximo teste antes de considerar o Marco 8 todo encerrado: carga por mais de um cruzamento, tráfego misto sob pressão e medição de FPS no hardware de jogo. A ativação normal continua reservada ao Marco 9.

## Dot em 03/12/2026 — Marco 7, expansão automática da malha

Base `fae9032`. Objetivo: ao definir uma via no cadastro geométrico, obter faixas e rotas sem escrever itinerários, abrangendo as três cidades. Em vez de cadastrar cada rua no piloto ou ligar o sistema ao tráfego de campanha, o laboratório lê a malha da cidade escolhida. Cada faixa deriva largura, mão, piso e limite; conexões atravessam somente nós compartilhados no mesmo nível com geometria validada. O planejador escolhe a rota pela estimativa de tempo e nunca inventa retorno na contramão. `lanePolicy` é opcional: `speedLimitKmh`, `closed` e `level`; não é uma lista de rotas. A aba **Rede automática** reconstrói a malha ao selecionar a cidade ou reiniciar. O teste visual roda num cruzamento por vez para permitir observação e não interfere na campanha.

Aceite no Chromium: Porto Dourado 148 faixas / 306 conexões (0 rejeições); Vila Aurora 24 / 35 (1 rejeição); São Bento do Sertão 27 / 39 (2 rejeições). Nas três cidades, 2/2 carros completaram a rota automática sem contato, saída da via ou travamento. Uma via temporária de teste em Vila Aurora, cadastrada só por sua geometria, mão única e velocidade de 25 km/h, gerou uma faixa, três conexões de entrada e uma passagem dirigível até seu fim em 12,25 s, sem sair da pista. A via não foi adicionada ao jogo. Ensaios de unidade cobrem trajeto de três faixas, contramão, níveis separados, restrição, obstáculo fixo e cidades isoladas. Passaram o teste da expansão, o cenário urbano jogável completo, laboratório antigo e regressões de rede e recuperação.

Limites: usa os nós do traçado; não junta qualquer sobreposição visual nem conecta pontes ao solo. Os casos recusados ficam fora da rede, não foram corrigidos à força. A demonstração visual usa carros comuns e uma junção por vez; não ativa o controlador na campanha nem pretende simular todas as faixas ao mesmo tempo. A suíte geral anterior ficou inconclusiva pela queda do navegador; não há nova alegação de aprovação integral. Próximo, no Marco 8: medir fluidez e custo com densidade crescente antes de aumentar o escopo ativo.

## Dot em 03/12/2026 — Marco 6.2, recuperação segura no laboratório urbano

Base do Marco 6: `88bc5e9` na main. Objetivo: recuperar referência de faixa perdida ou desviar uma fila com saída persistentemente ocupada, sem reposicionar fisicamente veículos. A relocalização reavalia os segmentos da rota que cabem na posição e no rumo atuais, preserva as regras de passagem e não move a carroceria. Até duas tentativas por episódio. Em **Recuperação de fila**, apenas carros comuns podem escolher uma conversão alternativa, após tempo acumulado efetivamente parado pela saída, com conexão existente, geometria validada, área livre e antes de tomar a reserva. Um desvio por veículo, sem mexer na rota do ônibus ou no controle manual do jogador. Restrições continuam valendo depois de recalcular. Se não houver alternativa segura, o carro espera.

Aceite no Chromium: os cenários anteriores mantiveram 0 falsos alarmes; o bloqueio simulado de um ônibus acionou a relocalização, e a indicação foi embora ao restabelecer o movimento. No cenário novo, 2/2 carros concluíram seguindo a saída alternativa, com o obstáculo no lugar, zero contato e zero saída de via. Passaram também os testes de unidade do monitor/recuperação, cruzamento, carreta, ônibus e ambulância. O teste unitário do controlador confirma relocalização de uma referência atrasada sem mudar posição e recusa no carro do jogador.

Limites: validação em Porto Dourado, no laboratório; a campanha não carrega os controladores experimentais. A suite geral já não foi concluída na comparação anterior por encerramento do navegador, não tratá-la como aprovada. Não houve expansão automática. Próximo: Marco 7, cadastrar e validar novas vias por regras da malha em vez de ajustar rota por rota.

## Dot em 03/12/2026 — Marco 6.1, diagnóstico de travamento no laboratório urbano

Base publicada: `88bc5e9` na main. Branch própria `ai/dot/transito-marco-6`. Objetivo: distinguir uma parada legítima de um veículo que deveria estar avançando. O controlador registra progresso e motivo observados sem alterar velocidade, direção, rota, prioridade ou reserva. O painel conta suspeitas ativas e ocorrências no cenário. Uma suspeita pode aparecer após oito segundos sem avanço relevante, com o veículo quase parado e sem motivo conhecido. Não contam fila, semáforo, saída ocupada, reserva, embarque e fim de rota; pausar o cenário não avança a observação. A suspeita desaparece ao retomar, e o histórico permanece na execução.

Alternativa descartada para este recorte: empurrar, remover ou teletransportar veículo automaticamente só pelo tempo parado. Antes de qualquer política de recuperação, reproduzir e identificar a causa. O ensaio unitário cobre sinais legítimos, avanço lento, disparo, retomada e remoção. No navegador, os três cenários normais ficaram sem falsos alarmes. Ao congelar um ônibus num trecho livre por mais de oito segundos, o painel registrou uma suspeita; ela cessou quando o ônibus retomou. Testes: `npm run test:lane-stall-monitor` e `npm run test:city-traffic-lab`. Escopo: diagnóstico experimental; a campanha não carrega o monitor, e recuperação ativa ainda não foi implementada.

## Dot em 03/12/2026 — fechamento do piloto do Marco 5: laboratório urbano jogável

Base do trabalho `c5b35c1` sobre o piloto experimental; main comparada `ab8e4ae`. Objetivo: conservar o laboratório individual e oferecer, pelo menu, um laboratório de trânsito na cidade real de Porto Dourado. A opção nova abre `?mode=laboratory&cenario=transito`, constrói a cidade e usa um trecho controlado da Travessa do Mercado. Em vez de mudar o fluxo da campanha, carrega os controladores do piloto apenas nesse modo. O jogador dirige manualmente o carro verde, pode alternar a câmera, pausar/reiniciar o tráfego, bloquear/liberar a saída e alternar o atendimento da ambulância. Não carrega ou grava o save da campanha.

Aceite no Chromium via `npm run test:city-traffic-lab`: entrar pelo menu, dirigir com teclado, trocar a câmera, manter o save intacto e voltar ao menu. Com a física do próprio modo, 6/6 concluem no fluxo misto; 0/3 enquanto a saída está bloqueada e 3/3 após liberar; 3/3 no cenário da ambulância com alternância do atendimento. Zero contatos, saídas da pista e rotas recusadas nessas execuções controladas. Passo de física de 1/60 s. Arquivos: `index.html`, `js/main.js`, `js/laboratory.js`, `js/city-traffic-lab.js`, runner, teste e documentação.

Limites: cidade real com tráfego de teste limitado ao cruzamento, sem pedestres, sem ativar o piloto em campanha. A suíte geral de 295 casos já fechou o navegador tanto no piloto anterior quanto na main; não tratá-la como aprovada. O Marco 6 deve partir deste laboratório para distinguir paradas legítimas de travamentos persistentes; não usar teletransporte como correção padrão.

## Dot em 03/12/2026 — Marco 5.5, ambulância no laboratório

Base publicada: `e104d39`, branch `ai/dot/transito-marco-5`. Objetivo: diferenciar atendimento ativo de circulação comum sem liberar vermelho, saída bloqueada ou reserva ocupada. Não há mudança no trânsito normal, no som, na sirene, no acionamento de missões, nem na main.

Escolha: passar uma regra opcional para `LaneJunction`, em vez de trocar semáforos ou abrir espaço artificialmente. O perfil experimental da ambulância valida a geometria da rota e reaproveita a física do jogo. Só `emergencyResponse === true` pede preferência, de perto, em rota válida para NPC; a preferência não tira a reserva de outro veículo, não ultrapassa o carro à frente na própria faixa e não se aplica se a aproximação está no vermelho. A reserva só é dada depois da checagem de espaço.

`npm run test:lane-ambulance`, Chromium headless, semente 20261201, pista seca na Travessa do Mercado. Passaram seis cenários: ambulância normal, atendimento ativo, vermelho seguido de saída bloqueada, carro com reserva prévia, vermelho só na aproximação da ambulância e carro à frente na mesma faixa. Todos concluíram; zero sobreposição, zero amostras fora da pista, zero entrada indevida e nenhuma reserva presa. Em fluxo livre, o carro passou primeiro com ambulância comum; em atendimento, a ambulância passou primeiro. Com bloqueio, a pista abriu aos 18 s e os dois concluíram. Testes de regressão: cruzamento, carreta, estabilidade do ônibus, cenário misto e unidade do piloto passaram.

Limites: um cruzamento, dois veículos em movimento por cenário, sem lógica de emergência em produção. Os sinais das aproximações foram controlados no teste para reproduzir disputas; não se cria novo tempo de semáforo. Arquivos: `js/lane-junction.js`, `js/lane-road-pilot.js`, `tests/lane-ambulance.cjs`, `tests/player-feedback.cjs`, `package.json` e documentação. Próximo passo: regressão geral comparativa e ensaio jogável em branch experimental; não iniciar Marco 6 ainda.

## Dot em 03/12/2026 — Marco 5.4, carreta articulada no laboratório

Base publicada: `3565375`, branch experimental `ai/dot/transito-marco-5`. Objetivo: uma carreta e dois carros no cruzamento da Travessa do Mercado, sem modificar o trânsito do jogo normal. Comparado com reaproveitar a caixa de um caminhão rígido, o novo controlador piloto verifica o cavalo e o corpo do reboque separadamente, a partir da pose real de entrada. Rejeita saída incompatível ou entrada com reboque fora da via. No cruzamento piloto, o comprimento da carreta afeta a distância de segurança e a reserva dura até depois da passagem do reboque. O cenário mede o movimento do reboque pelo atual `updateHeavyExtra` e não altera o modelo nem a física de produção.

Aceite: saída bloqueada por 20 s; com sinal verde, carreta espera sem invadir o cruzamento e retoma depois que o obstáculo sai; carreta e dois carros concluem a rota; carrocerias dentro da via, sem sobreposição e sem reserva pendurada. Chromium headless, semente 20261201: chegada em 46,53 s, 51,62 s e 59,50 s; zero quadros fora da via para cabine e reboque, zero sobreposição e reserva final livre. A articulação atingiu aproximadamente 0,29 rad; a reserva continuou ocupada após a passagem da cabine. Também foram recusadas uma conversão incompatível, a entrada curta demais e a intervenção no veículo do jogador.

Escopo: só um cruzamento, rota autorizada com espaço suficiente na entrada e pista seca. Não valida o tráfego de produção, outros reboques ou rotas completas de cidade. Comando: `npm run test:lane-trailer`; relatório em `tests/artifacts/lane-trailer.json`. Próximo recorte: ambulância, sem alterar a main ou começar o Marco 6.

## Dot em 03/12/2026 — Marcos 5.2 e 5.3, caminhão rígido e moto no laboratório

Base do piloto de ônibus: PR #17, `ad0a791`; main observada: `ab8e4ae`. Branch separada `ai/dot/transito-marco-5`. O objetivo é testar dois perfis sem mudar o comportamento em produção nem a Linha 230. Foi escolhido reutilizar o controlador e a verificação de carroceria, em vez de duplicar a lógica ou ativar tipos novos na cidade. Caminhão rígido tem condução mais lenta e frenagem conservadora; moto usa a física existente, sem ultrapassagem entre faixas. Os parâmetros são de laboratório, não calibração final.

Aceite: variante recusa o controle do jogador e uma rota incompatível; todos atravessam e chegam ao fim, sem contato, saída de pista ou reserva presa. O teste unitário também cobre limite de velocidade, frenagem, faixa estreita e não registrar uma rota rejeitada. Os cenários com dois caminhões + três carros, duas motos + três carros e caminhão + moto + três carros passaram no Chromium headless com semente fixa: 5/5 concluíram em cada cenário, sem sobreposição nem amostras fora da via, e com a reserva liberada. O ensaio de ônibus também passou. Arquivos: `js/lane-driving.js`, `js/lane-bus.js`, `js/lane-road-pilot.js`, `tests/lane-bus-stability.cjs`, `tests/lane-road-pilot-unit.cjs`, `tests/player-feedback.cjs`, `package.json` e documentação.

Limites: um cruzamento experimental, piso seco, semente única, moto popular, caminhão rígido. Não valida a partida normal, não roda no trânsito de produção e não cobre todos os veículos nem a suíte geral. Próximo recorte: carreta com checagem da trajetória do reboque; ambulância precisa de cenário próprio para eventual prioridade. Manter a main e o Marco 6 fora até validar o escopo restante.

## Codex em 02/12/2026 — estabilização do Marco 5.1 para o PR #17

Base remota `main` `ab8e4ae`, checkpoint revisado `fddab91`, branch `ai/codex/transito-marco-5`; não integrar. Escopo: comparar a falha lateral e ampliar somente o ensaio dos ônibus. Foi usada a perspectiva de QA de física e trânsito do estúdio em sequência, sem agentes independentes. Arquivos afetados: `tests/lane-bus-stability.cjs`, `tests/player-feedback.cjs`, `package.json`, `HANDOFF.md` e `PLANO.md`. Nenhum sistema de produção foi modificado.

**Contato lateral.** A `main` atual e o checkpoint `fddab91` têm os mesmos `js/traffic.js` e `tests/transito-pista.scenarios.js`. Em páginas novas com semente `20261201`, ambas produziram sobreposição inicial `0,3367798483`, sobreposição após afastamento de 0,02 m `0,3403917737`, `trafficCanMove=true`, zero amostras fora da pista e nenhum terceiro veículo próximo. Após a sequência dos cenários do próprio arquivo, ambas também passaram. Na branch, a reprodução semeada de todos os arquivos anteriores da suíte manteve o contato lateral aprovado em cada ponto de observação e no teste original. A falha extra vista na execução geral **sem semente fixa** do checkpoint anterior não foi reproduzida. Assim, não há regressão demonstrada; o resultado é intermitente ou dependente do estado anterior, mas a fonte exata de possível interferência não foi isolada. Não alegar correção definitiva nem repetir a suíte inteira sem evidência nova.

**Ensaio ampliado.** `npm run test:lane-bus-stability` passou com semente `20261201` em Chromium headless. Dois ônibus e três carros leves compartilharam o cruzamento sinalizado da Travessa. Zero sobreposições, zero amostras de saída da via, incluindo seis pontos de cada carroceria de ônibus, cinco reservas concedidas e reserva final liberada. Ambos os ônibus pararam por 8,02 s, retomaram e concluíram em 45,22 s e 82,73 s; os carros concluíram até 53,12 s. A rota de curva incompatível do segundo ônibus foi rejeitada e a rota compatível foi aceita e concluída, sem bloqueio persistente. O adaptador recusou o veículo do jogador. Os veículos foram retirados apenas após concluir o terminal isolado; não houve teletransporte para destravar movimento. Evidência local: `tests/artifacts/lane-bus-stability.json` (ignorado pelo Git); métricas no [plano](PLANO.md).

Limites: rota piloto e um cruzamento em pista seca; não integra abrigos nem itinerário completo da Linha 230, não valida outros ônibus, lotação ou simulação contínua fora deste ensaio. O teste expandido verifica semáforo, enquanto a preferência e o controle manual já passaram no teste individual anterior. Próximo passo: revisão técnica do PR #17 antes de avançar; caminhões, motocicletas, Marco 6 e `main` fora do escopo.

## Codex em 02/12/2026 — Marco 5.1, ônibus piloto experimental

Base `main` `ab8e4ae`, branch `ai/codex/transito-marco-5`. Escopo exclusivo de ônibus: novo adaptador experimental `js/lane-bus.js`, extensão pontual do controlador `js/lane-driving.js` para perfil de ônibus e parada intermediária, ensaio `tests/lane-bus.cjs`, script de teste e estes documentos. `buses.js`, `bus230.js` e o trânsito normal não foram alterados. Foram consultadas sequencialmente as diretrizes de trânsito, veículos e física do estúdio, sem delegação independente.

O ônibus do jogo mede 12,42 m e usa meia largura conservadora de 1,45 m na verificação da carroceria. O piloto limita sua velocidade a 3,5 m/s, a aceleração pelo acelerador menor e a frenagem planejada a 1,35 m/s². O adaptador reutiliza a rede de faixas, `LaneDriving`, `LaneJunction`, a física `driveCar`, `trafficRoad`, `busPassengers` e a duração `BUS_DWELL`. Antes de dirigir, verifica largura da carroceria e mudança de rumo da rota. O caminho da Rua das Oficinas para a Travessa foi aceito (curva máxima de 0,29 rad em janela de 12 amostras); a conversão seguinte foi rejeitada (1,46 rad), depois de a execução diagnóstica mostrar três amostras da traseira fora da pista. O desenho da rua não foi alterado.

`npm run test:lane-bus` passou localmente, semente `20261201`. No cenário controlado de 110 s, ônibus e carro leve percorreram a faixa sem sobreposição ou invasão de calçada, inclusive nos seis pontos amostrados da carroceria do ônibus. Desvio lateral máximo do ônibus 0,07 m, velocidade máxima 3,5 m/s, aceleração medida 0,57 m/s² e frenagem máxima 2,40 m/s². O ônibus parou por 8,02 s, embarcou e desembarcou pelo mecanismo existente, voltou ao movimento e concluiu a rota; o carro concluiu após a retirada do ônibus **no terminal do percurso experimental**. Em cenário separado, o ônibus esperou 20 s no vermelho, avançou no verde e liberou a reserva; em outro, a preferência da via fez o ônibus atravessar antes do carro, sem colisão. A criação do adaptador recusou o veículo do jogador e a curva incompatível. Métricas geradas em `tests/artifacts/lane-bus.json`.

Limites: teste isolado na Travessa, pista seca e um ônibus urbano com um carro; a parada usa o estado de serviço e passageiros existentes, mas ainda não integra um abrigo da Linha 230 ou seu itinerário completo. A compatibilidade geométrica é um filtro conservador do piloto, que precisa de validação dinâmica por rota. Os problemas históricos da Linha 230 permanecem: os percursos completos do Mirante e da Beira-Mar falharam intermitentemente nas execuções documentadas, embora os dois cenários tenham passado nesta execução geral. Não afirmar que o novo adaptador os corrigiu.

Regressão: `test:lane-driving` e `test:lane-junction` passaram. Na suíte geral, 281/295 passaram, zero erros de página. Treze falhas coincidem com a linha de base de 282/295 do Marco 4; surgiu uma falha adicional em “Carro consegue se afastar ao ficar encostado de lado a um ônibus”. O mesmo caso passou em verificação focal isolada (`trafficOverlap` 0,337; `trafficCanMove` verdadeiro; nenhuma amostra fora da via). `LaneBus` e `LaneDriving` não são carregados pela suíte geral, logo não há vínculo causal identificado com o piloto; a divergência da execução completa permanece aberta e não deve ser declarada resolvida. O [plano](PLANO.md) detalha resultados e limites. Não integrar à `main`, nem avançar a caminhões, motocicletas ou Marco 6 sem revisão.

## Codex em 02/12/2026 — ponto de partida do Marco 5

Branch isolada `ai/codex/transito-marco-5`, criada da `main` `ab8e4aebda4ffdbe6935579a936d2bb8536c8058`, após integração do PR #16 (`c37528c`) e registro oficial do encerramento do Marco 4 no escopo piloto. Nenhuma implementação do Marco 5 foi iniciada e nenhum arquivo de código está reservado nesta sessão.

Para retomar, consultar este handoff e o `PLANO.md`, conferir a `main` remota e alterações de outras IAs, e definir o escopo do Marco 5 antes de editar. Linha de base preservada: ensaio piloto do Marco 4 com 6/6 e 10/10 NPCs, 30/30 veículos em 600 s, zero sobreposições e saídas da pista; `npm run test:lane-driving` passou. A regressão geral do PR teve 282/295 aprovações e 13 falhas coincidentes com uma linha de base anterior, **sem nova execução comparativa na `main` atual**. A gestão de cruzamentos ainda não foi ativada no tráfego normal; permanecem os limites documentados de carros leves, piso seco, sinais visuais específicos, pedestres e jogo completo. Aguardar retomada e orientação do diretor.

## Codex em 02/12/2026 — Marco 4 encerrado no escopo piloto

O diretor autorizou a integração do PR #16 após revisão documental do checkpoint `3af21ba`. Antes do merge, o SHA revisado permaneceu inalterado, a `main` estava em `5193404` e o PR estava sem conflitos. O PR foi integrado à `main` pelo commit `c37528c0e4dcb60c509ad9af17a4f5ceaec8e7f7`, confirmado no remoto. O Marco 4 está encerrado **no escopo experimental**: duas junções da rede piloto, sem ativação da gestão de cruzamentos na circulação normal.

Evidência preservada: 6/6 e 10/10 NPCs atravessaram e saíram; na simulação de 600 s e 30 ciclos, 30/30 veículos admitidos atravessaram e concluíram (15 oeste, 8 sul, 7 norte). Espera máxima para atravessar: 51,98 s; zero sobreposições de carrocerias, invasões de calçada e veículos pendentes. Conversões, preferências opostas, saída bloqueada temporariamente e liberação da reserva após mudança de estado foram validadas. `npm run test:lane-driving` passou, inclusive a independência dos controles manuais. Na regressão geral, **282/295** cenários passaram, com 13 falhas e zero erros de página. As 13 falhas coincidem com uma linha de base anterior documentada; **não houve nova execução comparativa na `main` atual**. Permanecem limitações de carros leves, piso seco, associação apenas experimental aos semáforos e ausência de validação com pedestres e no jogo completo. Consulte o [plano](PLANO.md) e o registro do PR #16 abaixo.

Próximo passo: criar `ai/codex/transito-marco-5` da `main` já atualizada e registrar o ponto de partida. Nenhuma implementação do Marco 5 nesta sessão.

## Codex em 01/12/2026 — Marco 4, ensaio ampliado do PR #16

Branch `ai/codex/transito-marco-4`, base `main` `5193404`. O ensaio ampliado revelou bloqueio mútuo entre um carro fazendo a conversão e outro parado na linha de retenção; a linha foi afastada 3,5 m da entrada da conexão. A projeção inicial do controlador de faixa também passou a começar no ponto mais próximo do veículo, para que NPCs gerados em diferentes posições da faixa tenham estação correta. A junção agora verifica ocupação física da conexão mesmo após a liberação de uma reserva por mudança de estado. O código do trânsito normal continua sem ativar esses módulos experimentais.

`npm run test:lane-junction` passou localmente com a semente `20261201`: 6/6 e 10/10 NPCs de múltiplos fluxos atravessaram e saíram, sem sobreposição de carrocerias nem quadros fora da pista. O obstáculo na saída do cenário de seis foi removido após 24 s e a fila retomou. A prioridade configurada para a via oeste fez o veículo oeste passar primeiro; invertida para a via sul, a ordem também se inverteu. Uma conversão no segundo cruzamento da rede passou com dois veículos. Quando um veículo mudou para `parked` dentro da primeira junção, a reserva foi liberada, a ocupação física impediu a entrada do outro e ele seguiu após a remoção. O ensaio prolongado durou 600 s simulados, 30 ciclos de semáforo; 30 veículos foram admitidos, cruzaram e concluíram, distribuídos entre oeste/sul/norte em 15/8/7. Espera máxima até cruzar: 51,98 s; zero colisões, invasões de calçada e veículos pendentes. Maior desvio lateral: 0,66 m. A média local foi 0,051 ms por passo, incluindo as verificações do teste, não FPS do jogo.

`npm run test:lane-driving` passou novamente, incluindo os controles manuais do jogador. `npm test` executou 295 cenários: 282 passaram, 13 falharam e não houve erros de página. As 13 falhas coincidem com a execução da `main` `ff89ef9` usada como linha de base no fechamento do Marco 3: 12 também ocorreram na branch do Marco 3 e a décima terceira, do percurso com VaiJá elétrico, já havia falhado na `main`. Não se observou falha exclusiva deste checkpoint; a suíte geral permanece sem aprovação integral. A comparação reutilizou os resultados de base documentados, sem repetir a execução na `main`. Resultados do piloto em `tests/artifacts/lane-junction.json` após o teste e detalhes no [plano](PLANO.md). PR #16 permanece em rascunho; não integrar à `main` nem avançar ao Marco 5 sem revisão.

## Codex em 01/12/2026 — Marco 4, cruzamento piloto experimental

Base `main` `5193404`, branch `ai/codex/transito-marco-4`. Foram alterados apenas `js/lane-driving.js`, o novo `js/lane-junction.js`, `tests/lane-junction.cjs`, o seletor e script do teste, e estes documentos. A Travessa do Mercado com a Rua das Oficinas foi escolhida como único cruzamento piloto. `LaneJunction` usa as conexões da rede de faixas, a função existente `lightState` por eixo, preferência configurável quando não há sinal, espaço na faixa de saída e reserva única da junção. O controlador de faixa aplica a velocidade de retenção antes da conexão. Não há reposicionamento de veículos durante o ensaio nem ativação desse controle no tráfego normal.

`npm run test:lane-junction` passou no Chromium headless com a semente `20261201`: um carro aguardou 17 s simulados no vermelho e saiu após abertura; outro aguardou 15 s com a faixa de saída ocupada e saiu após a remoção do obstáculo; dois carros respeitaram a via preferencial; quatro carros em dois fluxos alternados cruzaram e saíram. Houve zero sobreposições de carrocerias e zero quadros fora da pista em todos os cenários. O maior desvio lateral foi 0,39 m e a maior passagem além da linha de retenção durante bloqueio foi 0,013 m. A regressão `npm run test:lane-driving` também passou, incluindo as filas do Marco 3 e a independência do controle manual. Métricas detalhadas e limites estão no [plano](PLANO.md).

Checkpoint funcional do **piloto isolado** publicado no commit `3daaf1d` e no PR #16 em rascunho. Ainda faltam integração explícita com semáforos e fluxos do jogo completo, mais cruzamentos, volumes e tipos de veículo, cruzamentos com pedestres, carga prolongada e validação de recuperação quando o veículo muda de modo dentro da junção. A suíte geral do Marco 3 já registrou 12 falhas preexistentes também observadas na `main`; não foi repetida nesta etapa. Não integrar à `main` sem revisão e não iniciar o Marco 5.

## Codex em 01/12/2026 — ponto de partida do Marco 4

Branch isolada `ai/codex/transito-marco-4`, criada da `main` `51934041c550fa1d6b20ddef27c2b7e5e9eef15c`. O PR #15 integrou o Marco 3 em `e4a6d69`; o commit seguinte da `main` registrou seu encerramento no escopo piloto. Não há implementação do Marco 4 nesta sessão, nem arquivos de código reservados.

Na retomada, começar por **um cruzamento piloto** usando a rede e o controlador experimentais existentes. Validar progressivamente sentidos, preferência e semáforos; impedir entrada sem espaço de saída; evitar colisões e bloqueios mútuos; confirmar retomada das filas após abertura do sinal. Depois ampliar os fluxos, mantendo os controles do jogador e os resultados dos Marcos 0–3. Registrar métricas e limites em `HANDOFF.md` e `PLANO.md`. Não avançar ao Marco 5 sem revisão.

Linha de base já documentada: testes de rede e condução do Marco 3 passaram, inclusive 10 NPCs por 635 s simulados; a regressão geral teve 283/295 aprovações no PR e 282/295 na `main` anterior. As 12 falhas do PR também ocorreram na base. Permanecem as falhas preexistentes e os limites do piloto descritos abaixo. Antes de implementar, conferir o SHA remoto e mudanças de outras IAs; não repetir testes sem necessidade.

## Codex em 01/12/2026 — Marco 3 encerrado no piloto

O diretor aprovou a integração do PR #15 após a revisão do checkpoint `9aa85ad`. O PR foi integrado à `main` pelo commit `e4a6d69353110c0a7616dfc0d93558ce1741be57`, confirmado no remoto. Antes da integração, a `main` permanecia em `ff89ef9`, o PR mantinha o SHA revisado e não havia conflitos de mesclagem. O escopo aprovado é a circulação coletiva **experimental** da Travessa do Mercado; ela não foi ativada na circulação normal do jogo.

Os testes finais de rede e direção experimental passaram. No ensaio de 10 NPCs, houve 635 s simulados, com 600 s após a retirada do obstáculo, sem colisão entre carrocerias, invasão de calçada ou travamento sem outro veículo próximo. A regressão geral registrou 283/295 aprovações no PR e 282/295 na `main` anterior; todas as 12 falhas do PR também ocorreram na base. Permanecem registradas as falhas de tiro/polícia, concessionárias/garagem e Rua da Cerâmica, além da falha preexistente de marcha à ré em fila, que não interferiu no piloto. Os limites incluem carros leves, pista seca, rede experimental e obstáculo removível; não houve validação de circulação coletiva no jogo completo.

Marco 3 oficialmente encerrado **no escopo piloto**. O próximo trabalho será o Marco 4 na branch `ai/codex/transito-marco-4`, criada da `main` após este registro. Ponto de partida: um único cruzamento piloto, com semáforos, preferência, sentido das vias e espaço de saída; ampliar os fluxos somente após validar o cenário inicial. Preservar controle manual e resultados dos Marcos 0–3. Nenhuma implementação do Marco 4 nesta sessão e nenhum avanço ao Marco 5 sem revisão.

## Codex em 01/12/2026 — trânsito universal, fechamento do Marco 3

Branch `ai/codex/transito-marco-3`, PR #15 em rascunho, base `main` `ff89ef9`; checkpoint anterior `a667549`. `git fetch` confirmou que a `main` remota ainda está nessa base. A comparação `origin/main...HEAD` mostrou somente `HANDOFF.md`, `PLANO.md`, `js/lane-driving.js` e `tests/lane-driving.cjs`; `git merge-tree` não mostrou conflitos e o PR estava `MERGEABLE`. Não foram alterados arquivos de outras IAs nesta etapa.

Testes finais locais: `npm run test:lane-network` passou (10 faixas, 11 conexões, 2 junções, zero alerta no painel); `npm run test:lane-driving` passou novamente (filas de 1/2/4/6/10 NPCs, 635 s simulados no cenário de 10, sem sobreposição de carrocerias, saída da pista ou veículo travado sem outro próximo, além de rota alternativa e controle manual independentes). `npm test` executou 295 cenários na branch: 283 passaram e 12 falharam, sem erros de página. Para estabelecer a linha de base, a mesma suíte foi executada em uma cópia isolada da `main` `ff89ef9`: 282 passaram e 13 falharam. Todas as 12 falhas da branch ocorreram também na `main`; a falha adicional da `main` foi no cenário de acordar em casa, receber mensagem e usar o VaiJá elétrico. Não há falha exclusiva do Marco 3 nessa comparação. As falhas compartilhadas envolvem tiro/polícia, concessionárias/garagem e bloqueios da Rua da Cerâmica no Sertão; não foram modificadas neste PR.

Conclusão: critérios do Marco 3 cumpridos no ambiente piloto controlado, sem nova regressão observada. A suíte geral permanece com falhas preexistentes e a circulação coletiva não foi ativada no jogo completo. Limites adicionais no [plano](PLANO.md#sistema-universal-de-trânsito--marco-3-ensaio-inicial-01122026). Atualizar o PR #15 com esta evidência e aguardar autorização do diretor para integrar à `main`. Somente depois da integração, iniciar o Marco 4 na branch `ai/codex/transito-marco-4`, começando por um cruzamento piloto. Não iniciar o Marco 5 sem revisão.

## Codex em 01/12/2026 — trânsito universal, checkpoint ampliado do Marco 3

Base: `main` em `ff89ef9` (Marco 2, PR #14). Branch isolada `ai/codex/transito-marco-3`; revisão no PR #15, sem integração à `main`. O controlador experimental agora considera também a distância ao longo da rota na antecipação de frenagem nas curvas; a circulação normal do jogo não foi ativada por esta alteração.

`npm run test:lane-driving` passou localmente. Com 1, 2, 4, 6 e 10 NPCs, todos pararam atrás do veículo temporariamente estacionado e avançaram mais de 5 m após sua retirada. A menor distância entre centros nos ensaios de 6 e 10 NPCs foi 5,68 m e 5,67 m; sobreposições de carrocerias, quadros fora da pista e travamentos sem veículo próximo após a liberação: zero. O maior desvio lateral foi 0,66 m. O cenário de 10 NPCs durou 635 s simulados, incluindo 600 s após a retirada do obstáculo. Uma rota alternativa de entrada e saída da Travessa completou a conversão com desvio máximo de 0,39 m e zero quadros fora da pista. Controle manual e independência das teclas do NPC passaram; a comparação do Marco 2 a 30/60 Hz continuou aprovada.

A média medida por passo no ensaio de 10 NPCs foi 0,42 ms no Chromium headless local, incluindo controle, física e verificações do teste; não representa FPS do jogo completo. O ensaio usa somente carros leves, pista seca, a rede experimental da Travessa e um obstáculo removível. A falha preexistente de marcha à ré em fila na circulação normal não interferiu nesses cenários, que não exigiram marcha à ré; permanece pendente para quando houver esse caso na rede experimental. O [plano](PLANO.md#sistema-universal-de-trânsito--marco-3-ensaio-inicial-01122026) contém a tabela e as limitações. Checkpoint para revisão técnica no PR #15; não iniciar o Marco 4 nem integrar à `main` sem autorização.

## Codex em 01/12/2026 — trânsito universal, Marco 2

Base publicada `fb82a40`, branch isolada `ai/codex/transito-marco-2`, checkpoint inicial `5f87989`. O ensaio individual da Travessa do Mercado passou a 30 e 60 Hz. A 60 Hz, o erro de parada caiu de 1,13 para 0,21 m e o desvio máximo do eixo caiu de 0,94 para 0,66 m. O novo controle parou em 26,90 s, ante 23,90 s do anterior, com pico de desaceleração de 4,86 ante 29,07 m/s². Não houve quadros fora da pista ou em ré, e os comandos do jogador foram independentes. Use `npm run test:lane-driving` para reproduzir a comparação com `aiRoute`.

`npm run test:lane-network` passou. Nos testes de regressão, 27 de 28 cenários passaram. A falha de ré na fila também se reproduziu na `main` `fb82a40` com a mesma semente. O módulo experimental é invocado no ensaio isolado. A validação cobre um carro leve, piso seco e uma rota. A revisão técnica em PR de rascunho e a autorização do diretor precedem qualquer integração à `main`. [Método, métricas e limites](PLANO.md#sistema-universal-de-trânsito--marco-2-01122026)

## Codex em 01/12/2026 — trânsito universal, Marco 1

Branch `ai/codex/transito-marco-1`, com Marco 0 em `b5f046e` e referência da `main` `c04d3d4`. Aprovado no piloto da Travessa do Mercado. Abra `?lane-debug=1` para inspecionar o mapa com 10 faixas e 11 conexões. Reproduza os testes com `npm run test:lane-network`. A falha de ré na fila também ocorre em `c04d3d4` sem o piloto. O próximo passo é fazer um NPC seguir uma faixa em ambiente isolado e comparar com o controlador atual. [Plano e evidências do Marco 1](PLANO.md#sistema-universal-de-trânsito--marco-1-01122026)

Validação para publicação na `main` sobre a base `b73ee4a`. Passaram 50 de 51 cenários dirigidos, incluindo as duas verificações de preferência e semáforo da Linha 230. A falha de ré na fila foi reproduzida na base sem o piloto, com a mesma semente `20261201`.

## Codex em 01/12/2026 — trânsito universal, Marco 0

Base `ad53309`, referência do laboratório `36a0b93` e branch isolada `ai/codex/transito-marco-0`. O [plano do Marco 0](PLANO.md#sistema-universal-de-trânsito--marco-0-01122026) registra arquitetura, testes, medições e critérios de migração. O [benchmark](../../tests/traffic-baseline.cjs) mede o custo da simulação e das colisões por cidade. Na próxima etapa, alinhar um adaptador de faixas da Travessa do Mercado com a geometria já carregada e validar as conexões em paralelo à rede atual.

A preferência da Linha 230 em cruzamento e a obediência ao semáforo passaram. O trecho interno do corredor da Beira-Mar passou em isolamento. A suíte da Linha 230 teve 3/4 aprovações em `ad53309`. Mirante passou nessa rodada e falhou em `7843554`. O percurso completo da Beira-Mar falhou nas duas revisões. As causas ainda precisam ser isoladas com telemetria.

## QA em 01/12/2026

Codex · versão 0.12.1 · base `9e4dbef` · branch de trabalho `ai/codex/relatorio-qa-2026-12-01`. Consulte os [resultados e comandos](FEITO.md#qa-da-versão-0121--01122026) e a [matriz por cenário](../../tests/qa-results/2026-12-01-9e4dbef.json). Prioridade para a próxima investigação é a abertura pelo Chrome sem as adaptações do runner; o aceite é chegar ao menu e iniciar um novo jogo no navegador normal.

## Claude em 01/12/2026: cutscenes do cap. 1, GPS e mapa na main

Claude · base `e69a4a6` · merges de `ai/claude/cutscenes-abertura` (PR #2) e `ai/claude/gps-mapa` (PR #3), autorizados pelo diretor · main `a4871d3`.

Detalhes nas seções "Roteiro 'Conta Vencida'" e "GPS estilo Waze" do FEITO.md.

Testes na main juntada:
- suíte geral: 262 ok / 14 falhas, todas já conhecidas;
- "Ônibus 230 desce a Beira-Mar" falha também isolado na main antiga;
- cinemática: 8/8;
- abertura com `requestAnimationFrame` real em Chromium: menu em 1 s, sem erros.

Sobre o bloqueador do QA (`mission` antes da inicialização em `opening.js:7`):
- em `js/missions.js`, as linhas 3–7 usam `THREE` e `scene` antes de `let mission` (linha 8);
- se o Three.js do CDN não carrega ou o WebGL falha, o script para ali e `mission` fica sem inicializar para sempre;
- isso gera o erro em cascata. Vale checar a rede/CDN e o WebGL desse navegador antes de mexer no código.

A física de veículos do Codex (`ai/codex/vehicle-physics-v2`) **não** entrou: aguarda decisão do diretor. Juntada localmente, passou nos testes dele e nos gerais.

Próximo passo: capítulos 2–7 do roteiro v2.1.

## Claude em 01/12/2026: correção do mapa do Codex + história/cutscenes + câmera leve na main

Claude · base `0541b67` · merge de `ai/claude/historia-de-volta` (PR #5), autorizado pelo diretor.

- Entrou a base `ai/codex/vehicle-physics-v2` (correção do traçado de Porto Dourado, física nova dos carros e laboratório) com a história "Conta Vencida", as cutscenes do cap. 1, a cinemateca, o GPS e o mapa (M) por cima. Nenhum arquivo de traçado/mundo foi alterado em relação à versão do Codex.
- `js/dialogcam.js`: câmera de diálogo mais leve (quadros acima de 33 ms numa cena do cap. 1: 43 → 3 de 420). Detalhes na seção "Cutscenes travando" do FEITO.md.
- Pendência de desempenho: `resolveCar` (vehicles9.js) testa cada carro contra todos os colisores, a cada quadro. Precisa de uma grade espacial, combinando com quem mantém o trânsito.
- A branch `ai/codex/corrige-desvio-porto-main` ficou como está.

Próximo passo: capítulos 2–7 do roteiro v2.1.

## Claude em 01/12/2026: vozes nas 5 primeiras cenas (branch ai/claude/vozes-cenas-1-5)

Claude · base `40ec9d7` · branch `ai/claude/vozes-cenas-1-5`.

- Novo: `js/vozes.js`, `js/vozes_manifest.js` (gerado), `assets/audio/vozes/`, `tools/cortar_vozes.py`, `tools/vozes/cenas-1-5.json`.
- Para colocar voz em outra fala: gravar, cortar com `tools/cortar_vozes.py` (JSON novo com id/arquivo/início/fim) e acrescentar `voz:'mNN/id'` no objeto de atuação da fala (4º item). Nos planos de cutscene, `voz:` no plano; nas falas do carro, o id como 3º item de `talk`.
- Detalhes e limites na seção "Vozes gravadas nas 5 primeiras cenas" do FEITO.md. Falta a cena do Gabriel (missão 2, 1ª cena) e as missões 3 a 6.

## Claude em 01/12/2026: cenas sem personagem colado, policiais que contornam, trânsito sem impasse, sirene só com procurado (na main)

Claude · base `8f238ba` · merge de `ai/claude/cenas-espacamento` (PR #7), autorizado pelo diretor.

- `js/dialogcam.js`: a câmera mede cabeça coberta, primeiro plano e rosto de frente; planos `ots2` e `close2`. `js/cenas.js`: `cenaSpacing` (Lucas a ~1,8 m de quem fala, demais a ~1,4 m).
- `js/agentes.js`: policial a pé contorna obstáculo, mantém distância e para de andar no lugar quando não há caminho.
- `js/transito2.js`: carro parado dentro do cruzamento engatinha para fora; preso mais de 25 s fora da vista é reposicionado; sirene só toca quando o jogador está procurado (`SOM.sireneAmbiente` religa).
- Medições e limites na seção "Cenas sem personagem colado ou tapado..." do FEITO.md.
- Pendências: o som que o diretor ouve perto do semáforo foi interpretado como a sirene (confirmar); viaturas sobrepostas (imagem 7 do diretor) não reproduzidas; `resolveCar` (vehicles9.js) ainda precisa de índice espacial; Ônibus 230 segue instável na suíte.
- Ferramentas de medição (fora do repositório): auditoria de cenas (191 falas) e teste de estresse de trânsito (4 min simulados); vale transformar em teste fixo se alguém retomar.

## Codex em 01/12/2026 · modelos voxel, pegada e spray

Base `7843554` · branch `ai/codex/armas-voxel`. A equipe de design revisou a referência e propôs sete estilos, com três modelos por estilo. A arte usa blocos em degraus, grafite, aço, madeira e verde-oliva. Os modelos são originais e gerados em `js/combat.js`.

- O Arsenal mostra as variações em **Modelos** e mantém as skins disponíveis. O estilo de precisão entra como variação visual do fuzil. O save guarda o modelo de cada arma e carrega o padrão em saves anteriores.
- Lucas mantém as mãos nos pontos de contato durante o porte e a mira. A animação ajusta cotovelos e pulsos usando o rig existente.
- A lata de spray fica no Arsenal, tecla 9. Segurar o botão de ação produz névoa no bico. A tinta é um efeito temporário.
- Aceite visual em jogo: comparar as silhuetas de lado na vitrine, andar e mirar com cada família, conferir a mão de apoio, trocar skin sobre a variante e observar onde nasce a névoa do spray.

## Claude em 01/12/2026: placas, polícia como carro comum, zona sem parada e destravamento (na main)

Claude · base `ad53309` (já com o arsenal voxel do Codex) · merges dos PRs #9 e #10, autorizados pelo diretor.

- PR #9 (`ai/claude/placas`): placas fora da pista, 6,5 cm à frente do poste, lombadas na calçada, letreiro do ponto de ônibus (dois andares) e do ônibus (512×64). `tests/placas.scenarios.js` audita o mundo fixo (Porto, Vila, Sertão).
- PR #10 (`ai/claude/transito-pontos-policia`, `js/transito2.js`):
  - `POLICIA.crimesAmbiente=false` desliga os "furtos" simulados; luzes da viatura só em perseguição;
  - zona sem parada nos pontos de ônibus (`registrarZonaSemParada` para depósito de lixo, quando existir);
  - destravamento em estágios (5 / 7,5 / 11 / 16 / 22 s).
- Medições e limites no FEITO.md (seções "Revisão das placas" e "Polícia como carro comum...").
- Pendências:
  - rotina de trabalho dos caminhões (entrega no meio-fio, coleta de lixo em depósito): só vale com decisão do diretor;
  - viaturas sobrepostas (imagem 7 do diretor) não reproduzidas;
  - o som que o diretor ouvia foi interpretado como a sirene (confirmar);
  - `resolveCar` (vehicles9.js) ainda sem índice espacial;
  - Ônibus 230 e VaiJá seguem instáveis na suíte.

## Codex em 01/12/2026 — piloto de arte no Bar do Zeca

Base `ad53309`. Branch `ai/codex/bar-do-zeca-voxel`. Objetivo: testar a combinação de voxel pintado com iluminação quente em uma fachada da Vila Aurora.

- `js/maps.js` desenha a fachada original do piloto em Canvas, com reboco creme, faixa verde-petróleo, tijolo exposto e letreiro pintado. A composição inclui um toldo curto e uma luminária. `js/env.js` sincroniza a luz com o ciclo ambiental. `index.html` atualiza as versões dos dois scripts.
- A opção `?arte-zeca=original` recupera a apresentação anterior na mesma build para comparação. O ponto do boteco e seu colisor são os mesmos nas duas versões.
- Comparação renderizada em Chrome de dia, à noite e à distância. Validação do colisor, posição, número total de colisores e intensidade da luz. Restam teste em hardware alvo e aprovação do visual antes de ampliar para outras fachadas.

## Dot em 15/12/2026 — consolidação anterior à Fundação

Diretor pediu consolidar entregas aprovadas antes da Fundação. Issue #18 analisada; base `b80c7f1`, rota `ca7039d`, candidato composto em validação. Ver [auditoria de consolidação](AUDITORIA_CONSOLIDACAO_MAIN.md), com evidências, escopo, limites e próximos passos. Decisão: continuar testes, manter main intacta até regressões e comparação nativa no alvo. Porto é o único piloto de ativação padrão.

14h18: auditoria comparativa ampla documentada; lote da Ladeira reconciliado (0,7 m, demais 42 imóveis intactos), teste original 10/10 e Linha 230 aprovados. Ré da fila é reproduzível na main sob o mesmo sinal verde, não resolvida; diagnóstico controlado e conflito de expectativa com recuperação por obstáculo documentados. Não importar o guard experimental, nem antecipar a Fundação. Candidata permanece em validação; falta RTX 5060 e revisão final do diretor.


## 22/12/2026 — piloto desempenho integrado (não mesclado)

Base 2546881 preservada. Leia PILOTO_DESEMPENHO_20261222.md. Renderização de carros agrupada sem alterar triângulos, raios ou capturas; física indexada conservadora sem alteração de trajetória; mira HUD sem mutação redundante. Validações integradas software passaram, incluindo Linha 230, viagens, transições e rollback. **Medição A/B nativa Intel/RTX pendente**; usar tests/performance-native-ab.cjs para candidata congelada versus piloto (não confundir com medição anterior main vs candidata), preservar main e candidata até revisão do gate. Não começar Fundação nem ampliar escopo; outros pilotos seguem separados.

## 22/12 — pacote de feedback e recuperações (candidato)
Leia FEEDBACK_DEMO_20261222.md. Base runtime 15ba58e; regras canônicas em a658deb. Recorte do diretor contempla cinematografia, casario, ruas e vida cotidiana da Vila, São Bento/Bar restaurados, concessionárias e save resiliente, mais otimização de rig e culling regional corrigida. Cada recorte tem prova dirigida; a árvore final está em gate beta/nativo. Não confundir prévia/aprovação visual com integração na main. Priorizar sustentabilidade da demo no Intel HD630, não ampliar escopo. Candidato b8068ac: beta GO 8/8 e Intel A/B 4 cenas (46,21/59,28/34,89/65,03 FPS candidato, nenhuma falha JS/inválido/save, ver FEEDBACK_DEMO). A próxima revisão de animação/iluminação é um recorte separado. O som da chamada de mototáxi e reação de frenagem dos motoristas diante de animais permanecem pendentes de prova/asset adequados.
