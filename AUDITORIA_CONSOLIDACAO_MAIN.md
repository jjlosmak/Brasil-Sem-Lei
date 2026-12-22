# Auditoria da main — 15/12/2026

Solicitação: verificar as entregas já aprovadas antes de iniciar Fundação. A main observada é `b80c7f144f3635853ad35f7e47539a6d91506dd6` (tree `84ea5f2f29d80dcda3f3d210375583a622df6304`). Esta auditoria de ancestralidade não equivale a teste de gameplay: um commit ancestral pode ter sido alterado posteriormente, e um commit divergente pode conter patch equivalente.

49 refs remotas (inclui main): 31 atrás e 3 idênticas, 10 à frente e 5 divergentes. Excluindo main, 33 refs integralmente ancestrais/idênticas, 15 com commits próprios. Sem merge indiscriminado.

| Branch | SHA | Estado | Commits próprios | Main à frente |
|---|---|---|---:|---:|
| ai/claude/capangas-cobertura | `9e4dbef` | behind | 0 | 80 |
| ai/claude/cenas-espacamento | `74359e5` | behind | 0 | 57 |
| ai/claude/cutscenes-abertura | `eae52f3` | behind | 0 | 77 |
| ai/claude/gps-mapa | `74d5418` | behind | 0 | 79 |
| ai/claude/historia-de-volta | `c713cef` | behind | 0 | 63 |
| ai/claude/placas | `1cb3198` | behind | 0 | 54 |
| ai/claude/teste-jogavel | `4c97cbc` | diverged | 2 | 76 |
| ai/claude/transito-pontos-policia | `f7b4b57` | behind | 0 | 54 |
| ai/claude/vozes-cenas-1-5 | `8f238ba` | behind | 0 | 60 |
| ai/codex/armas-voxel | `6b777cf` | behind | 0 | 55 |
| ai/codex/bar-do-zeca-voxel | `66a4664` | behind | 0 | 45 |
| ai/codex/catalogo-arsenal | `333c2d7` | diverged | 1 | 54 |
| ai/codex/corrige-desvio-porto-main | `243fa50` | diverged | 2 | 72 |
| ai/codex/transito-marco-1 | `4d0e4b3` | behind | 0 | 40 |
| ai/codex/transito-marco-2 | `1f539f7` | behind | 0 | 37 |
| ai/codex/transito-marco-3 | `9aa85ad` | behind | 0 | 33 |
| ai/codex/transito-marco-4 | `3af21ba` | behind | 0 | 27 |
| ai/codex/transito-marco-5 | `ad0a791` | behind | 0 | 22 |
| ai/codex/vehicle-physics-v2 | `36a0b93` | behind | 0 | 74 |
| ai/dot/arte-blender-vila | `de16151` | ahead | 28 | 0 |
| ai/dot/arte-casario-piloto | `b61a54d` | ahead | 14 | 0 |
| ai/dot/camera-abertura | `8417fa2` | diverged | 2 | 8 |
| ai/dot/cidade-estrutura-marco-0 | `0232795` | ahead | 49 | 0 |
| ai/dot/marco8-validacao-carga | `ac54774` | ahead | 11 | 0 |
| ai/dot/marco9-duas-curvas | `31a3ba7` | ahead | 13 | 0 |
| ai/dot/marco9-expansao-campanha | `3750314` | ahead | 80 | 0 |
| ai/dot/marco9-linha230 | `bae18f0` | ahead | 24 | 0 |
| ai/dot/marco9-observador-mercado | `f27b930` | behind | 0 | 1 |
| ai/dot/marco9-segunda-curva | `b80c7f1` | identical | 0 | 0 |
| ai/dot/marta-cinco-comodos-blender | `b13510c` | ahead | 51 | 0 |
| ai/dot/medidor-fps-laboratorio | `10f1ac6` | diverged | 1 | 8 |
| ai/dot/metodo-producao | `884c074` | ahead | 1 | 0 |
| ai/dot/padaria-dourada-piloto | `d4cad8c` | ahead | 52 | 0 |
| ai/dot/porto-vias-e-renderizacao | `1a3f947` | behind | 0 | 11 |
| ai/dot/simulador-cidade-experimental | `5cec6a2` | behind | 0 | 8 |
| ai/dot/teste-pc-trabalho-marco9 | `b80c7f1` | identical | 0 | 0 |
| ai/dot/transito-demonstracao-visual | `08432d2` | behind | 0 | 12 |
| ai/dot/transito-marco-5 | `88bc5e9` | behind | 0 | 18 |
| ai/dot/transito-marco-6 | `fae9032` | behind | 0 | 17 |
| ai/dot/transito-marco-7 | `10c3ec7` | behind | 0 | 16 |
| ai/dot/transito-marco-8 | `d31a620` | behind | 0 | 14 |
| ccr-d9cdae53-u0rq5u | `9aeb6c1` | behind | 0 | 94 |
| feat/narrativa-cinematografica | `87548eb` | behind | 0 | 120 |
| feat/porto-dourado-orla | `f1b84d3` | behind | 0 | 90 |
| feat/ruas-brasileiras | `00fa3a4` | behind | 0 | 92 |
| fix/cinematografia-oclusao | `9f8499d` | behind | 0 | 81 |
| fix/integracao-narrativa | `853c328` | behind | 0 | 118 |
| fix/transito-na-pista | `a2f615c` | behind | 0 | 83 |
| main | `b80c7f1` | identical | 0 | 0 |

## Fila de verificação

- **Trânsito:** Marcos 1–8 estão na ancestralidade da main em branches anteriores; carga avançada, Linha 230 e expansão do Marco 9 não estão integralmente na main. `3750314` agrega muitos checkpoints; não confundir teste da prévia com ativação padrão. O piloto de ativação padrão Porto foi testado em cópia isolada, mas não está integrado. Validar transições na RTX e expansão por recorte antes de integrar.
- **Arte:** casario, interior da Dona Marta, padaria e novos pisos/postes/fachadas foram aprovados visualmente ou por testes de recortes; os branches remotos de arte acumulam mudanças estruturais. Não inserir dezenas de commits de uma vez. A versão local `4fe4372` (com `9bdc5c6`) tem resultado RTX, mas não está publicada remotamente. Recuperar e validar diffs individuais contra base de integração, mantendo colisores, entrada/saída e saves. Não atribuir ganho de FPS onde não medido.
- **Narrativa e câmera:** branches anteriores de história, cutscenes, GPS e vozes são ancestrais; `camera-abertura` e `teste-jogavel` têm commits próprios antigos. Verificar se mudanças persistem (testes e comparação semântica).
- **PRs #4 e #11** permanecem abertos e divergem da main; verificar se a especificação está atendida pela main ou necessita correção isolada. Não confundir armas voxel (ancestral) com catálogo completo.
- **Método de produção**: documento separado, sem risco funcional; registrar como docs-only após decisão sobre branch principal. O passo Fundação fica atrás da auditoria de integração, conforme pedido explícito de 15/12.


### Dependências confirmadas via comparação do GitHub

- `3750314` contém integralmente `ac54774`, `31a3ba7` e `bae18f0`; não há motivo para integrá-las separadamente ou duplicar patches.
- `d4cad8c` contém a branch estrutural `0232795` (49 commits próprios da main) e `b13510c` (Casa Dona Marta). Os pilotos antigos de casario/Blender divergem da padaria; não escolher apenas pela quantidade de commits.
- A PR #11 não está apenas sem merge: inspeção do `js/shops.js` da main confirma que a aba de compra ainda enumera famílias, e os modelos estão condicionados à posse prévia. A branch da PR exibe as variações na primeira compra. Trata-se de lacuna real a reconciliar e testar em nova cópia, sem promover o patch antigo cegamente.

## Baseline da versão principal (Chromium 131 / SwiftShader, nuvem)

- Árvore local do `b80c7f1` confirmou hash `84ea5f2f29d80dcda3f3d210375583a622df6304`. Cópia de trabalho isolada, nenhuma alteração de main ou saves pessoais.
- Sintaxe de todos os JS e sete suítes unitárias passaram (ordem de faixa, grupo de cruzamentos, expansão, recuperação, parada, perfis de veículos, física V2).
- `npm test` original não forneceu conclusão: sistema Chromium estava ausente e a repetição com executável QA atingiu timeout de 200 s. Instrumentação exclusiva de relatório, sem enfraquecer assertions, confirmou 69/73 cenários completos: 8/8 cinemáticas, 22/23 player feedback, 39/42 polícia/vida (inclui rotinas, construção, loja, eventos e save). Quatro falhas: resultado de hit em personagem, freio de viatura, retorno da patrulha e efeito visual de marca; a execução caiu no grupo celular, que permanece inconclusivo. Reproduzir isoladamente e separar defeito de jogo de falha de infraestrutura antes de corrigir. Não chamar a suíte integral de aprovada. Nenhuma métrica RTX nova.

## Primeiro recorte de consolidação: catálogo da loja (PR #11)

Patch exato de `js/shops.js` da PR #11 aplicado à cópia do SHA atual, sem conflito; cache de `shops.js` incrementado 38→39, sem outras mudanças no runtime. Sonda de navegador com DOM real e save sintético (Chromium 131) passou 25 opções, prévia de variante, desfazer, saldo insuficiente, compra, bloqueio de cobrança repetida e persistência. Sem erro de página. Teste `tests/arsenal-audit.cjs` anexado à candidata; executável Chromium via BROWSER_PATH. Hash de JS `82e98ac36b50530e16c18bb176e8aaecc0a303ad5e61fc09da3e13d1366ff380`, teste `706a73dcc091df819137d69b1eafd0998bd15a9c28870a05af9f2f76fcd4afc7`. Resultado comprova esse recorte, não a main completa.

Próximos: reproduzir 4 falhas de baseline e grupos não executados em sessões separadas, acompanhar equivalência da PR #4, incorporar trânsito/artes aprovadas de forma compatível com suas dependências e validar em candidato integrado. Não promover a main por enquanto; não começar Fundação antes de confirmar consolidação.

## 15/12, 11h30 — celular e padaria em integração

**Celular:** o runner de baseline isolado que atribuiu `LIFE.sea` indefinido forçou `started=true` e `story=42`, sem chamar o inicializador do Novo Jogo. Runner `groups-real-start-audit-v2.cjs` usa clique real em Novo Jogo (story 0, `sea`, `farm`, `phone` presentes) e semente determinística antes da carga; mantém os 22 cenários originais, sem enfraquecer asserts e sem FPS. Semente 20261215: 22/22, zero page errors. Semente 20261216: 21/22, zero page errors, serviço VaiJá elétrico não chegou em 150 s (96 m até o passageiro). Logo, os erros de inicialização do celular não reapareceram; a corrida mantém falha dependente de condição e precisa de diagnóstico. O mesmo grupo no piloto Porto `3750314` + 3 arquivos congelados (SHA256 verificados) carregou Novo Jogo, mas o Chromium caiu sem resultados; não considerar a comparação aprovada nem falha de produto. Próximo ensaio deve reproduzir isoladamente a viagem de seed problemática e registrar estado da rota, sem aumentar timeout arbitrariamente.

**Integração de arte em grupos:** teste de aplicação textual dos recortes separados mostrou conflitos no índice e `house`/`interiors` da Casa Dona Marta; fachadas/piso dependem das mudanças em `maps` do recorte anterior. Não puxar os 49 commits estruturais automaticamente. A Padaria Pão Dourado (`d4cad8c`) pôde ser portada isoladamente à candidata com catálogo, sem os demais commits de Cidade Viva: patch exato em `js/maps.js`, `js/vila6.js` e teste, cache do índice bump maps 40→42/vila6 38→39. Teste original A/B, duas sementes (20261210 e 4193), Chromium 131 / SwiftShader: 1991 colisores e 4 portas idênticos por par; 33 amostras de acesso; compra R$4 e +15 HP exatamente uma vez; aviso de fechamento preservado; zero page errors, nenhum save pessoal. Capturas antes/depois confirmam retorno das paredes e acabamento da padaria. Há telhados/elementos flutuantes do entorno nas duas versões (problema anterior, não resolvido pelo recorte). Não confundir este recorte com o piloto estrutural anterior de 2012 colisores ou desempenho nativo; art precisa teste de integração RTX. O próximo é portar só a alteração de fachadas e piso sobre este recorte, corrigindo os conflitos semanticamente e repetindo critérios; casa exige recorte próprio. Main intacta.

## 15/12, 11h35 — fachadas e ruas portadas na candidata

As fachadas (`9bdc5c6`) e o piso/postes (`4fe4372`) foram reconciliados em recortes isolados, sobre a padaria já aprovada, sem importar a branch estrutural inteira. A primeira parte do patch `maps.js` aplicou limpa; a última foi adaptada ao agregador já existente. Apenas o casario de Vila recebeu a mesma translação regional e âncora do piloto original (posição Z 6000), preservando geometria/colliders e sem mexer em Sertão, viagens ou portas. Piso/pavimento original portado com a chamada no mesmo ponto e o patch `terrain.js` aplicado sem conflito; scripts e versões carregados explicitamente. Nenhuma alteração da main.

- Fachadas A/B com script original: duas sementes 20261210/4193, seis lotes, alturas e faces diferentes, 1991 colisores iguais e 4 portas, deslocamento/viagens/cobertura/save iguais. Geometria decorativa 2 calls / 456 triângulos isolados; não é medida de FPS. Capturas mostraram recuperação das casas que antes tinham partes flutuantes.
- Piso A/B: duas sementes, 1991 colisores/4 portas, quatro buracos rasos com mesma profundidade e 84,2m de via em recorte, cruzamento preservado, postes e poças mantidos; 4 calls / 1632 triângulos de arte isolada. Capturas `antes/depois-calçada` confirmam alguns elementos flutuantes distantes já existentes em ambas, não causados por piso; ainda necessitam auditoria. Não declarar o mapa todo pronto.
- Padaria regressão acumulada: candidata com catálogo → candidata com padaria/fachadas/piso, duas sementes, 1991 colisores, 4 portas, 33 amostras de acesso e compra R$4/+15 HP/1 registro e fechamento iguais. Sem page errors. Testes realizados no Chromium 131 software, não prontos para promover sem validação de hardware. Não misturar medições antigas de recortes estruturais/RTX (2048 bounds nas medições nativas anteriores) com esta combinação independente.

Próximos recortes separados: Casa da Dona Marta (portar apenas alterações da casa/Story Interior, acabamento e loader GLB opt-in; verificar mudança de limites externos e caminhos dentro da casa, preservar portas e missão), caso elétrico VaiJá semente 20261216, restante integração do trânsito. Não iniciar Fundação até completar o checklist.

## 15/12, 12h29 — Casa 12 (Dona Marta), integração isolada

Portadas apenas as alterações aprovadas da Casa de Dona Marta de `0a7b3b2` e seus ancestrais específicos, sem copiar o resto da branch Cidade Viva: `house.js` e `story_int.js` (escala externa, cozinha, acabamento e carregador GLB); chamada `acabamentoCasaMarta()` no init, loader na entrada da casa sem mudar a regra geral de retorno dos outros interiores. Cache das quatro tags atualizado. Ativos GLB e Three GLTFLoader já existentes no repositório, com licença; mantido detalhe GLB opt-in (`?cv-marta=detalhe-glb`), não ativação global nem nativa presumida. O acabamento da casa funciona sem esse detalhe.

- Três execuções do teste original no candidato (sem detalhe, com detalhe e falha forçada do GLB), seed 20261207: todas passaram e comparador passou. Cinco meshes com vertex colors e 10 pontos internos claros/alcançáveis. Toda a geometria de jogo, pontos de entrada/saída, caminho do jogador, missão automática, save sintético e 1992 colisores iguais entre modos; sem page errors. Custo de detalhe por vista +4 sala, +1 cozinha, +4 Gabriel, +2 banheiro, +1 Lucas (calls, não FPS novo). Fallback sem GLB preserva capturas byte a byte; detalhe carregado somente ao visitar. As cinco imagens verificadas visualmente.
- Ensaio anterior vs novo (candidata sem Casa → candidata com Casa), mesmo seed: pontos, narrativa, save, acesso, colisor vizinho, âncoras e ausência de sobreposição/pista iguais. Mudou apenas a casca aprovada de 10 × 10 para 14,4 × 11,4 m e um colisor interior no retorno da cozinha. Nenhuma alteração das outras 1990 regiões/colisores. Entrada principal, garagem, saída correta, missão das contas automática e save/restauração em Vila passaram.
- Padaria regressão acumulada, duas sementes 20261210/4193, com assert específico de exatamente os dois limites de colisão da Casa: compra $4/+15 HP/1 registro, 33 amostras de acesso, quatro portas e fechamento iguais; passou 1992 colisores. Nenhuma regra flexibilizada fora da mudança intencional da casa. Novo teste `marta-padaria-regressao.cjs` conserva as asserts e comprova precisamente o delta permitido. Próximos: validação integrada RTX, comportamento VaiJá e trânsito; não promover main ainda.

## 15/12, 13h12 — rotas de serviço de Porto Dourado

A viagem elétrica VaiJá reproduziu falha em seed 20261216 (motorista parado a 96 m), mesmo sem obstáculos. A rota anterior iniciava atrás do carro. A correção isolada em phone.js usa direção e projeção sobre a faixa atual e Dijkstra em arestas dirigidas, sem reversão imediata; preserva fallback e rotas das outras cidades. A base e o piloto Porto passaram no caso dirigido anteriormente falho; a candidata arte/casa/rota passou 44/44 cenários de celular em duas sementes e 3.888 combinações de rota. O grupo apps original falhava na pizza tanto na main quanto na candidata por saldo inicial zero; a fixture adicional financiada com $500 passou 10/10 em ambas, sem alterar o jogo nem apagar o teste original. Sem erros de página. Testes Chromium/SwiftShader, não hardware nativo.

Candidata composta local com trânsito aprovado (Porto padrão, demais regiões sem ativação automática), arte/casa/catálogo/rota já passou os testes de transições do mundo (7 cenários), viagens de carro (2), controles, Laboratório A–I e Linha230. Resta validação completa de apps/celular dessa mesma composição, rollback e FPS no alvo. Main continua b80c7f1. Issue #18 revisada; decisão PROSSEGUIR com validação, BLOQUEAR INTEGRAÇÃO até gates. Não iniciar Fundação antes.

## 15/12, 13h14 — candidato integrado em validação

Após financiar a fixture de teste de entrega, RangoJá e demais nove casos de apps passaram também na candidata composta (10/10). Celular passou 22/22 em cada uma das sementes 20261215 e 20261216 na mesma composição, sem erros de página. O recorte de rota foi publicado separadamente em `ca7039d93c823eb52fac6ac92b4422d3a639db8a`, árvore `56f156561d6eb4bf868a8a8f46450585711ff15f`, sobre `59e7dd4`, com oito blobs verificados por SHA. Main b80c7f1 intacta. Cópia composta é a árvore congelada de trânsito 3750314 + piloto padrão Porto + recortes previamente aprovados, conciliados em index/main; não contém a branch estrutural paralela. Não alegar validação nativa nem promoção. O gate de FPS da composição exige JJ ociosa com a RTX 5060, mesma configuração e comparação pareada com a main atual. O objetivo é não degradar FPS, manter controles, saves e rollback; sem ampliação de ativação automática destas outras cidades.

## 15/12, 14h18 — regressões amplas, ladeira e fila

- Candidato congelado anterior: `1b5dc17c35fa9bf7cec98e8f2e93696c161f5cce` (árvore `6f7a0459`). Main `b80c7f1` ainda intacta. Comparação por 19 grupos e 209 casos no Chromium/SwiftShader (Novo Jogo real, semente 20261215): 199/209 base e 197/209 candidata, com dez falhas herdadas e dois desvios inicialmente detectados. A suíte cinematográfica oficial separada passou 8/8 na candidata, assim como o preflight dos seis ambientes de execução dos cenários FPS; este último não é benchmark.
- Ladeira: expansão do balão 9,5→11 m aplicada depois da geração deixou a casa de índice 41 a 6,2477 m do limite, inferior aos 6,6 m de pista/calçada. Reconciliar o lote, não reduzir o raio necessário ao ônibus. A casa foi deslocada apenas 0,7 m radialmente para fora; 42/43 casas, via, escadas, árvores, postes e mirante permanecem idênticos. Reindexação de colisão e verificação do terreno. QA geométrico `node tests/consolidacao-ladeira.cjs` passou; grupo ladeira original 10/10, Linha 230 chegou e completou (165,4 s, zero contatos ou desvios de pista). Sem alterações em outros lotes.
- Fila: no cenário original (sedan em modo parked e táxi atrás), a base passa na semente 20261215 e falha na 20261216; a composta falha nas duas. Traço: ré começa no frame 226/7,53 s, recStage 2, semáforo verde, folga 0,846 m, desvio nulo. As funções legadas trafficGap/tr2Recover/aiCiv não mudaram na consolidação. Diagnóstico adicional controlando o sinal e isolando tráfego incidental, mesmas duas sementes e mesmas asserções: **base e candidata com correção da ladeira falham identicamente no verde, frame 226; ambas passam no vermelho**. Reproduzir com `AUDIT_GROUP=piso-porto-fase-diagnostic.scenarios.js AUDIT_SEED=20261215 node tests/groups-real-start-audit-v2.cjs` (exit 1 esperado pela falha conhecida de fila no verde; não substituir teste original). Esse resultado prova comportamento legado sob condições iguais, sem alegar que o caso original foi corrigido.
- O teste de recuperação existente também exige marcha à ré após 7,5 s para um obstáculo estacionado. O primeiro guard experimental ainda falhou nos testes de fila e não foi incorporado. Sonda do táxi mostrou rota de desvio nula na posição inicial e possível após recuo de 1 m; não há justificativa para simplesmente bloquear toda ré, pois isso poderia deixar o trânsito preso. Na Fundação, separar fila temporária de obstrução permanente, usando desvio comprovadamente seguro e testar fila, retorno à marcha e recuperação de obstáculos. Não enfraquecer asserções nem confundir legado conhecido com aprovação de uma correção.
- Outros gates da composição anterior: 44/44 celular em 2 sementes, 10/10 apps com fixture financiada, transições e controles, laboratório, padaria em duas sementes (1992 colisores, quatro portas e 33 acessos), Casa da Dona Marta cinco meshes, rollback 12/12 e oito suites unitárias. Sem diagnóstico de FPS do conjunto na RTX 5060. Preservar os testes com falhas de baseline; não dizer que tudo está verde. A integração na main permanece bloqueada até medição nativa pareada da composição final e confirmação dos gates/concorrência. A Fundação começa depois da consolidação.
