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

## JJ · corredor e cidade renderizada

Edge 158.0.4370.45, RTX 5060/D3D11, preset Leve, viewport 1280 × 800,
render 960 × 600. Referência `1335309`, correção `db3d0c9`, saves e
perfis de navegador isolados. No corredor de 24 veículos agendados,
quatro rodadas alternadas no molhado (40 s simulados de aquecimento
e 120 s renderizados), mais A/B seco (40 + 75 s). Todas ficaram em
74,99 FPS, p95 13,4 ms, sem quadros >50 ms, e pico de 6 NPCs. No
molhado, 7 chegadas por rodada e p95 de simulação 0,7 ms em ambas;
no seco, 5 chegadas e 0,6 → 0,7 ms. Zero contatos, saídas, recusas
ou erros. No fim do corredor, a correção tinha 10 geometrias a menos
nos dois pisos. O patamar de quadros nesta configuração não mede
folga de GPU nem implica melhora de FPS.

Cada versão rodou também **360 s renderizados sem reiniciar** no
Simulador de Cidade, após cerca de 42 s simulados de aquecimento.
Em ambas, 62 viagens terminaram durante a janela (64 com as duas
do aquecimento), em 3 zonas; pico de 9 NPCs, 10 veículos no mundo
contando o jogador. As seis junções avançaram na segunda metade.
Todos os 12 checkpoints por versão tiveram zero contatos, saídas,
recusas ou travamentos ativos. Sem erros de página.

| Cidade renderizada | FPS médio | p95 de quadro | 1% low | Máximo | Geometrias | Texturas | Heap JS após GC |
|---|---:|---:|---:|---:|---:|---:|---:|
| Referência | 74,99 | 13,4 ms | 74,05 | 13,8 ms | 459 → 724 | 138 → 515 | 34,55 → 36,35 MiB |
| Correção | 74,98 | 13,4 ms | 72,57 | 26,9 ms | 459 → 674 | 138 → 505 | 34,54 → 36,28 MiB |

O FPS ficou estável nesse hardware, mas o acúmulo gráfico não
estabilizou com a mesma frota. Na versão corrigida, aos 180 s havia
569 geometrias e 329 texturas; aos 360 s, 674 e 505. São contagens
do Three.js, não bytes de VRAM. Uma sonda isolada no candidato criou,
renderizou e retirou 7 veículos por tipo, preservando apenas o
veículo do jogador entre ciclos. Entre a 1ª e a 7ª retirada de cada
tipo, as geometrias subiram em 66 (popular), 36 (caminhão) e 18
(moto); com piloto da moto visível, as texturas subiram em 31.
No ônibus, geometrias e texturas ficaram estáveis. Esses números
atribuem parte da retenção ao ciclo dos modelos, não toda a retenção
a uma única classe. O caso estacionado e o caso em rota foram
medidos separadamente; não são contagens de FPS.

**Aceite do Marco 8 continua aberto por retenção gráfica, não por
regressão de FPS reproduzida na JJ.** Próximo corte: liberar só os
recursos privados comprovados dos demais modelos, manter a ordem
de criação e os recursos compartilhados, repetir a sonda mista e a
suíte de campanha, e verificar se a série urbana estabiliza. Os
pilotos da campanha não foram ampliados e a main não foi alterada.

## Correção da frota: validação isolada

A correção registra, na criação, as geometrias e os materiais privados
de faróis, placas, emblemas e acabamentos; aros e letreiros privados;
e texturas originais de rosto do motociclista e dos passageiros criados
junto do ônibus. Não muda a fabricação, a ordem de alocações, o
controlador, a malha nem o save. As texturas de placa e emblema,
pneus e outras peças dos caches continuam compartilhados e não são
descartados ao retirar um veículo.

- `node tests/mixed-retirement-qa.cjs`: sete retiradas por tipo
  (popular, caminhão, moto ativa, ônibus, carreta e ambulância);
  contadores de geometrias estáveis entre a 1ª e a 7ª de cada série,
  28 texturas privadas do motociclista descartadas, zero descartes de
  pneus compartilhados, sem resíduos na frota ou erros de página.
  As contagens de textura ainda sobem ao exibir pela primeira vez
  algumas placas do catálogo compartilhado; a série urbana aferirá
  se há retenção adicional.
- A sonda original do ônibus passou (9 sinais e 45 geometrias privadas
  liberados; 0 recursos compartilhados descartados).
- Campanha: **10/10**, incluindo Linha 230 no Mirante e Beira-Mar;
  Simulador de Cidade sem desenho: seis minutos, 56 chegadas e seis
  cruzamentos fluindo. Esses ensaios não substituem a medição de
  estabilidade gráfica com renderização contínua na JJ.

Próximo aceite: repetir a série de 360 s no Simulador de Cidade
em hardware nativo com o novo código e compará-la ao candidato
anterior. Não avançar o Marco 9 nem mexer na main antes disso.

## Aceite técnico do laboratório · 04/12/2026

O candidato `23a5976` repetiu os 360 s renderizados
na JJ, nas mesmas condições do comparativo urbano. Foram 62 viagens
na janela mais duas no aquecimento, nove NPCs simultâneos, seis
cruzamentos com novas passagens na metade final, zero contatos,
saídas, recusas, travamentos ativos ou erros. Foram 74,93 FPS
(p95 13,4 ms, 1% low 68,79 FPS, zero quadros >50 ms).
O FPS ficou na mesma faixa; não se reivindica aceleração gráfica.

| Versão | Geometrias início → fim | Texturas início → fim |
|---|---:|---:|
| Antes das correções | 459 → 724 | 138 → 515 |
| Só ônibus | 459 → 674 | 138 → 505 |
| Frota mista | 437 → 446 | 138 → 257 |

Nas 12 janelas da frota mista, as geometrias oscilaram entre
437 e 451, sem acumular. As texturas subiram durante a sessão,
mas a série final foi 246 → 261 → 258 → 257 e não manteve a tendência
de crescimento observada antes. Não é uma prova de estabilidade
indefinida: são contagens, um cenário e seis minutos. O heap JS
após GC foi de 34,54 a 35,78 MiB; programas 29 → 29.

**Marco 8 fechado tecnicamente para avançar ao primeiro recorte
experimental do Marco 9.** A main não foi alterada. Não se aprovou
a condução padrão da campanha, outras cidades, outros presets
ou sessões indefinidas. Próximo: Oficinas e Mercado no mesmo jogo
em uma branch opt-in, preservando o controlador legado e os saves.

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
o aceite técnico e as limitações do primeiro recorte autorizado estão na seção de 04/12 acima.
