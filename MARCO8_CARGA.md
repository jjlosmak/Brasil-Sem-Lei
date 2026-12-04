# Marco 8 · checkpoint de carga em Porto Dourado

**Base validada:** main `b80c7f144f3635853ad35f7e47539a6d91506dd6`, árvore
`84ea5f2f29d80dcda3f3d210375583a622df6304`.
A branch `ai/dot/marco8-validacao-carga` acrescenta ensaios e este registro,
sem trocar a condução da campanha, o mapa ou o formato de save.

## Linha de base e aceite

Usar os laboratórios existentes em vez de simular mais carros artificialmente
ou refazer a malha. No corredor misto, exigir 100% das passagens previstas nas
duas junções, seis categorias completas, sem contatos, saída da pista, rota
recusada, reserva pendente ou erro de página. Manter o pico simultâneo distinto
do volume total e separar CPU de simulação, quadros e heap JS.

O encerramento ainda exige uma sessão renderizada sustentada e validação de
densidade e estabilidade além deste corredor. Comparar cada máquina com sua
própria linha de base, usando a mesma cena, resolução, navegador, aderência,
preset e frota. Para candidatos comparáveis, investigar medições repetidas com
queda >10% de FPS médio ou aumento >15% do p95 de quadros; estes são gatilhos
de investigação, não garantias de qualidade nem medidas já observadas.
Não misturar com a validação das duas curvas opcionais da campanha.

## Evidência de 04/12/2026

Chrome for Testing 151.0.7922.34 na nuvem, viewport 1280 × 800, preset Leve,
semente 20261201 e passo de 1/60 s, sem desenhar quadros:

| Ensaio | Chegadas | Pico simultâneo | Tempo simulado | p95 CPU |
|---|---:|---:|---:|---:|
| Corredor seco, 6 previstos | 6 | 5 | 123 s | 1,0 ms |
| Corredor molhado, 12 previstos | 12 | 6 | 224 s | 0,8 ms |
| Corredor seco, 24 previstos | 24 | 6 | 423 s | 0,7 ms |
| Resistência: seco 1, molhado 2, seco 3, molhado 4 | 96 | 6 | 1.654 s somados | 0,8–1,0 ms |

No ensaio de resistência, as quatro rodadas ocorreram na mesma aba, reiniciando
só o cenário entre elas. Cada rodada concluiu 24/24 em ambas as junções,
com quatro representantes de cada classe. Zero contatos, saídas da pista,
rotas recusadas ou reservas remanescentes nos sete ensaios.
Ordem, liberação de junção pela cauda, recuperação (inclui respeito ao
semáforo), detector de travamentos e pilotos de caminhão/moto também passaram.

O **Simulador de Cidade** de Porto ficou seis minutos simulados na mesma
sessão, sem reiniciar. As três zonas completaram 19/19/18 viagens (56 no
total) e seus seis cruzamentos registraram 21/19/20/19/20/18 passagens.
Todos continuaram escoando na segunda metade. Pico de nove NPCs do
controlador, até dez veículos no mundo contando o do jogador e nenhum
pedestre no laboratório. Sem contatos, saídas, rotas recusadas ou travamentos
ativos nas seis amostras. Heap JS pós-coleta variou de 28,89 a 29,84 MiB. A suíte do laboratório
urbano também passou: preservação de câmera/controle do jogador, troca de
física, saída bloqueada e retomada, e rede automática nas três cidades.

No teste separado com **Popular a cidade com tráfego**, o fluxo adicional
alcançou 16 carros simultâneos e 63 viagens em 112 s simulados. As quatro
direções estavam presentes, sem contatos, saídas ou recusas monitoradas.
É outra configuração de Porto, não 16 carros no corredor misto nem validação
da campanha.

Heap JS retido após coleta no corredor, rodada a rodada: 26,79 → 27,00 → 27,12 → 27,18 MiB;
um documento e 134 ouvintes em todas as leituras. Nós de DOM foram de 1.781
a 1.837. O aumento pequeno desacelerou, mas não demonstra estabilidade
indefinida, nem mede memória gráfica ou RSS do processo. Monitorar sessão
renderizada maior antes de concluir que não há retenção relevante.

## PC do trabalho: sessão renderizada

Edge headless no Windows, GPU Intel HD Graphics 630 via D3D11 (sem
SwiftShader), preset Leve, viewport 1280 × 800 e render interno 960 × 600.
Sonda do commit `9bf4813`, mais de 5.600 quadros medidos por condição,
uma amostra de aproximadamente 120 segundos para cada piso.

| Piso | FPS médio | FPS mínimo | 1% low | p95 quadro | p95 simulação | Heap JS pós-coleta |
|---|---:|---:|---:|---:|---:|---:|
| Seco | 47,3 | 5,0 | 14,4 | 39,8 ms | 3,3 ms | 31,26 → 35,43 MiB |
| Molhado | 47,8 | 4,2 | 13,7 | 39,9 ms | 2,9 ms | 31,17 → 34,83 MiB |

Pico de seis veículos, cinco chegadas em cada janela e zero contatos,
saídas ou rotas recusadas. As demais viagens ainda estavam em andamento:
a validação de 24/24 é a do passo fixo, não deste recorte de dois minutos.
Na sessão inteira houve quadros isolados com ~200–240 ms; os últimos 240
quadros tiveram p95 perto de 27 ms, mas isso não representa a amostra inteira.
Não atribuir os picos a CPU, GPU ou chuva a partir de uma rodada por piso.
O heap partiu com pouca frota ativa, portanto a diferença inclui o
carregamento do cenário e não prova vazamento. A carga mais longa e a
repetição com a cena aquecida na JJ permanecem pendentes.

## Repetição com a cena aquecida

No mesmo PC do trabalho, Edge 158.0.4370.45 com Intel HD Graphics 630
via D3D11, Leve, viewport 1280 × 800 e render interno 960 × 600.
Sonda do commit `1335309`: 40 s simulados de aquecimento e 75 s
renderizados por piso, sem reiniciar a cena dentro de cada rodada.

| Piso | FPS médio | 1% low | p95 quadro | Quadros >50 / >100 ms | Pior quadro | Heap JS pós-coleta |
|---|---:|---:|---:|---:|---:|---:|
| Seco | 45,9 | 16,8 | 39,3 ms | 36 / 1 | 120,0 ms | 34,16 → 34,83 MiB |
| Molhado | 49,9 | 22,5 | 27,0 ms | 9 / 0 | 67,0 ms | 34,03 → 34,92 MiB |

Pico de seis NPCs, quatro viagens adicionais por janela e nenhuma
saída, recusa ou contato. A simulação teve p95 de 2,9 ms por passo
nas duas rodadas. Pulso mais lento no seco: a última janela teve
37,3 FPS contra 49,2 na primeira; no molhado foram 52,0 contra 49,0.
Logo, os picos não se restringem à partida, mas um par de rodadas
não permite atribuí-los à chuva ou a um único componente.
As contagens do renderizador cresceram durante a circulação; isso
motivou uma reprodução isolada do ciclo de entrada e saída do ônibus,
separada das métricas de FPS.

## Reprodução isolada e correção de renderização

O teste `npm run test:vehicle-render-retirement` usa a mesma cena e
enquadra um ônibus por vez, renderiza e retira o ônibus, voltando sempre
à frota inicial de um veículo. Na referência, depois da primeira até a
nona retirada, as geometrias contabilizadas subiram de 238 para 278
(+40), as texturas totais de 71 para 79. Quatro artes de letreiro
ocuparam nove objetos de textura. A checagem falhou na versão antiga.

A primeira tentativa reaproveitava os aros e letreiros. Ela reduziu o
acúmulo isolado, mas foi **rejeitada**: o ônibus da Linha 230 parou no
Mirante e não chegou ao ponto seguinte dentro do teste (9/10 no conjunto,
contra 10/10 na referência). Não integrar o commit `6514656` sozinho.
Uma hipótese é o consumo diferente da sequência aleatória do jogo:
a criação de recursos no Three.js também usa `Math.random`.

O candidato substituto conserva a criação e a ordem originais; libera
somente o plano do aro e a geometria, o material e a textura do letreiro
que pertenciam àquele ônibus, depois de retirá-lo da cena. Nenhum
recurso compartilhado é liberado. Material, posição, regras de tráfego,
calçadas e formato de save ficam como na referência.

Na reprodução isolada com o candidato substituto, os contadores do
renderizador permaneceram em 233 geometrias, 70 texturas e 24 programas
nas três leituras. Retirou 9 letreiros (textura e material) e 45 planos
particulares; zero eventos de liberação da geometria compartilhada dos
pneus. Resultado em Chromium 151 com renderização por software, não um
ganho medido de FPS. A suíte de campanha voltou a **10/10** sem erros
de página no candidato substituto (`db3d0c9`), inclusive parada e
continuação da Linha 230 após o Mirante. Essa é a versão a comparar em
hardware alvo com a referência `1335309` antes de fechar o Marco 8.

## Antes e depois no PC do trabalho

Referência `1335309` e correção `db3d0c9` (cópia de teste `9b54d33`),
na mesma Intel HD Graphics 630/D3D11, Edge 158.0.4370.45, modo Leve,
viewport 1280 × 800 e render 960 × 600. Cada condição teve 40 s
simulados de aquecimento e 75 s renderizados de medição. As rodadas
de referência e candidata foram em horários diferentes e sem alternar
a ordem; são observações, não uma estimativa causal do FPS.

| Piso | FPS médio | p95 de quadro | 1% low | Quadros acima de 50 ms | Geometrias no fim |
|---|---:|---:|---:|---:|---:|
| Seco | 45,9 → 53,3 | 39,3 → 26,9 ms | 16,8 → 15,1 | 36 → 46 | 621 → 611 |
| Molhado | 49,9 → 30,1 | 27,0 → 53,1 ms | 22,5 → 17,4 | 9 → 118 | 633 → 623 |

Nos dois pisos, o pico foi seis NPCs, cinco chegadas até o fim da cena
(uma antes da janela), sem contatos, saídas da via, recusas ou erros
de página. A correção terminou com dez geometrias a menos em cada
condição. Para o FPS, o resultado foi misto: no seco, a média subiu,
mas as quedas pontuais persistiram; no molhado, a média caiu cerca
de 40% e o p95 de quadro quase dobrou. Também piorou o tempo de
simulação monitorado no molhado (2,9 → 4,8 ms por passo).
Não atribuir essa diferença à correção sem repetição comparável,
mas ela ultrapassa os limites de investigação. **Marco 8 permanece
aberto e o piloto segue sem expansão.** Repetir alternando A/B e
priorizando o piso molhado, com sessão prolongada na JJ disponível.

## Repetição alternada no molhado · PC do trabalho

Em 04/12/2026, quatro sessões isoladas consecutivas A/B/B/A no Edge,
GPU Intel HD Graphics 630/D3D11, Leve, 1280 × 800 (960 × 600 internos),
com o mesmo corredor misto de 24 veículos agendados. A = `1335309`;
B = `db3d0c9` exato. Mesmo script em ambas as cópias, com apenas o piso
molhado selecionado: 40 s simulados de aquecimento e 75 s renderizados
por rodada. A sessão não usou saves reais.

| Ordem | FPS médio | p95 de quadro | 1% low | Quadros > 50 ms | Tarefas JS longas | p95 simulação | Geometrias início → fim |
|---|---:|---:|---:|---:|---:|---:|---:|
| A1 | 18,2 | 93,9 ms | 5,5 | 752 | 643 | 7,5 ms | 565 → 627 |
| B1 | 41,4 | 40,1 ms | 11,8 | 101 | 77 | 3,8 ms | 560 → 623 |
| B2 | 30,9 | 54,6 ms | 7,1 | 279 | 213 | 5,0 ms | 560 → 621 |
| A2 | 15,5 | 133,4 ms | 5,8 | 659 | 618 | 8,3 ms | 565 → 623 |

Pico de 6 veículos simultâneos por rodada, 4/5/5/3 chegadas
(incluindo 1 durante o aquecimento), zero contatos, saídas da via,
recusas de rota e erros de página. A queda anterior com a correção
não se repetiu: B ficou acima de A nos dois pares, mas são só duas
amostras por versão e não houve registro de carga concorrente da
máquina. A própria referência variou de 49,9 FPS na coleta anterior
para 15,5–18,2 nesta. O progresso simulado também variou entre rodadas;
não usar a contagem final de geometrias para quantificar ganho de
memória nesta repetição. **Não concluir ganho sustentado nem liberar
a main.** Validar com a JJ em condições equivalentes e uma sessão
urbana renderizada prolongada antes do aceite.

## Como reproduzir

- `npm run test:lane-corridor`: matriz curta; `npm run test:lane-endurance`:
  quatro rodadas e heap JS via CDP. Resultados em `tests/artifacts/`.
- `npm run test:lane-city-endurance`: seis minutos simulados no Simulador
  de Cidade, em três zonas, sem reiniciar o cenário.
- `npm run test:lane-native`: sonda renderizada em processo isolado do
  navegador. Por padrão, roda 120 s por condição (seco/molhado) e grava FPS
  médio, mínimo (pior quadro), 1% low (inverso da média do 1% mais lento),
  p95 de quadro, simulação e heap. Pode ajustar `TRAFFIC_RENDER_SECONDS`;
  no Windows, o padrão é Edge headless/D3D11. Conferir o renderer registrado:
  SwiftShader e similares não valem como desempenho do PC do jogador.
  Para um smoke de software controlado, `TRAFFIC_SOFTWARE=1`. Não usa save real.
  Para excluir o começo da cena, use `TRAFFIC_WARMUP_SECONDS=40` (segundos
  *simulados*, com desenho ligado). A saída discrimina janelas de 30 s e
  quadros acima de 50/100 ms, registra tarefas JavaScript longas quando
  suportadas e conta geometrias/texturas/programas do Three.js no começo
  e no fim. Esses contadores não representam bytes de VRAM nem provam a
  causa de um pico.
- No jogo: **Laboratório de Trânsito → Corredor misto · 2 cruzamentos**.
  Escolher **24**, alternar **Pista molhada** entre as rodadas e manter
  a mesma vista e configuração. A corrida prolongada em tempo real é distinta
  dos 27,6 minutos *simulados* acima.

## Limites e próximo corte

O corredor é unidirecional e a aderência molhada é a do cenário de laboratório.
O Simulador cobre seis junções, não tráfego denso em todo o mapa. Nenhum destes
ensaios verifica chuva renderizada na campanha, Linha 230 ou as três cidades.
O passo fixo não substitui o jogo renderizado no hardware do jogador. Estes dados não sustentam habilitar o piloto por padrão,
declarar o Marco 8 encerrado ou iniciar a auditoria estrutural. Próximo:
validação renderizada prolongada em hardware alvo com tráfego urbano simultâneo; só então decidir sobre o primeiro recorte seguinte de campanha.
