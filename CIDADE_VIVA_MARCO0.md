# Operação Cidade Viva • Marco 0

Base de auditoria: `b80c7f1` (`main`). Coordenação: [Issue #18](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18#issuecomment-7491835349). Candidata do trânsito: `3750314`, em branch própria, congelada. O primeiro checkpoint foi diagnóstico. Para o estado atual dos pilotos e os critérios pendentes, veja a [matriz de validação](CIDADE_VIVA_MATRIZ_VALIDACAO.md). Revisão sequencial pelas perspectivas de urbanismo, colisão/trânsito e QA; sem revisão independente.

## Primeiro recorte: estruturas e limites

Executar `node tests/cidade-estrutura-auditoria.cjs`. A sonda usa funções e trechos do código do jogo com dependências substituídas, sem renderizar, simular colisão ou alterar saves. Neste checkpoint, foi executado o corpo da sonda em JavaScript, com os arquivos da base lidos do GitHub e IO substituído. Os valores são relativos aos eixos lógicos do mapa; não são medidas de distância renderizada.

| ID de recorte (#18) | Local | Evidência | Estado / próximo passo |
| --- | --- | --- | --- |
| CV0-P | Porto Dourado, lote à margem da rua | No cenário sintético, há recuo de 1 m quando ele resolve a interferência. Sem solução no intervalo permitido, a função devolve o lote original mesmo com a sonda marcando invasão. | CV0-P1: 40 lotes regulares/especiais medidos em runtime, 13 recuados e nenhum retorno sem encaixe. Falta Beira-Mar e lotes fora desse construtor. Não alterar o traçado nem disputar o [PR #4](https://github.com/jjlosmak/Brasil-Sem-Lei/pull/4). |
| CV0-V | Vila Aurora, fileira sul de casas | Na casa amostral, parede/colisor começa em z=6028, cornija em 6027,85 e pista-base termina em 6026. A diferença de 0,15 m é visual e não invade a pista-base nesse exemplo. | CV0-V1: fileira real medida em duas implantações (13 e 14 lotes), sem amostras de pista na casca ou cornija. Faixa lateral contínua em cada lado da via transversal; portas e acessibilidade não aprovadas pelo ensaio. |
| CV0-S | São Bento, casario colonial ao sul | A placa da padaria está dentro da face prevista do casario. Para a placa do Bar do Sertão, o gerador exclui o lote próximo de x=40; nenhuma casa dessa fileira sustenta toda a largura da placa em x=41. | Primeiro candidato a piloto: procurar fachada criada por outro módulo e verificar em jogo antes de corrigir. Se confirmada placa solta, corrigir suporte ou fixação, sem inventar outro comércio nem mudar o endereço sem revisão. |

Alternativa descartada no Marco 0: reescrever geradores de ruas ou casas antes de localizar interseções reais. A sonda não distingue ornamentação intencional de invasão de área circulável num cenário real; cada ocorrência precisa de captura, coordenada, fonte e classificação visual/física.

## Fila compartilhada enquanto o Studio Control é local

| Tarefa | Estado real | Dependências e critério de avanço |
| --- | --- | --- |
| #18 · Marco 9 / FPS | Bloqueada pela JJ offline | Prioridade ao teste nativo quando ficar ociosa; gates técnico e de reversão antes da main. Não alterar a candidata durante o A/B. |
| #18 · Cidade Viva / Marco 0 | Em andamento, sonda executada no escopo acima | O piloto CV0-S exige inspeção in-game, antes/depois e checagem de acesso/colisão. Mudança viária exige comparação do novo trânsito, incluindo chuva e envelopes. Sem merge da estrutura. |
| #18 · Revisão visual e direção artística | Planejada, depois do primeiro recorte estrutural | Uma ficha piloto com antes/depois, origem das imagens, dependências, SHA, evidência e aprovação visual independente do aceite técnico. Sem refazer UI do Studio. |
| [Studio #1](https://github.com/jjlosmak/Brasil-Sem-Lei-Studio/pull/1) · Kanban | Em revisão; armazenamento local, não presumir sincronização | Issues e documentação versionada são a fonte compartilhada até o incremento do Studio. Não duplicar este PR. |

Critérios transversais: preservar lugares, identidade urbana, missões, saves, controles e colisores; se a geometria viária mudar, ensaiar as alterações com a candidata de trânsito numa variante descartável sem alterar a branch do A/B. Comparar fluxo de tráfego, pedestres/acessos e desempenho de acordo com o impacto. Nenhuma aprovação visual ou funcional ampla nesta entrega.


## CV0-S · Piloto: placa com suporte em São Bento

Em r128/Chromium com SwiftShader, câmera de inspeção renderizou a cena carregada do jogo. Semente `20261207`, céu seco às 13h, câmera e enquadramentos iguais. Antes: em x=41 o raio a 2,98 m encontrou só a placa em z local 5,97; nenhum módulo montou fachada ou suporte nesse ponto. A Padaria retornou a própria placa e a parede do casario a z local 6, como controle. Depois: placa mantida em 5,97, com painel a 5,99 e dois postes de madeira. Não se inventou fachada, comércio ou interior. Um painel com dois apoios preserva a posição original e mantém o lote aberto, em vez de transferir a placa para uma casa vizinha ou fechar a passagem com uma construção nova.

A diferença de colisores foi exatamente dois apoios de 18 × 18 cm, em x=38,90 e x=43,10, z local 6,04–6,22. O eixo da rua e os pontos amostrados dentro da pista permanecem iguais; a pista-base termina em z local 5. O centro entre os postes não ganhou um colisor. Os 1.991 colisores pré-existentes permaneceram idênticos e na mesma ordem, assim como a chegada, a rota de São Bento, o acesso à casa de Samuel, os dados da padaria e o armazenamento vazio do perfil de teste. Nenhum erro JS percebido em ambas as páginas. Este teste não comprova jogo dirigido, persistência de um save real nem FPS. Nenhuma regra da malha, altura de via ou modelo de campanha foi alterado.

Reprodução: com duas cópias isoladas, dependências instaladas (`npm ci`) e Chromium disponível, execute a partir da candidata:
- `node tests/cidade-estrutura-cv0s.cjs ../base antes`
- `node tests/cidade-estrutura-cv0s.cjs . depois`

`BROWSER_PATH` opcional aponta para executável Chromium. JSON e imagens saem em `tests/artifacts/` por padrão. Comparar `bar.hits`, `bakery`, `access`, `footprint`, `other` (JSON de colisores) e `errors`; as imagens são renders do jogo, não conceitos. O ensaio inicial estático segue reproduzível em `node tests/cidade-estrutura-auditoria.cjs`; sua procura por casa da fileira continua corretamente negativa para o bar, pois o piloto instalou um suporte independente.

**Achado separado para o próximo recorte (CV0-S2, reprodução renderizada; sem correção ainda):** há telhados aparentando flutuar porque algumas paredes do casario, inclusive a da padaria, não aparecem na captura, embora as malhas tenham sido atingidas pelo raio. Hipótese técnica para testar: nas paredes agregadas de Vila/Sertão, o shader global do traçado de Porto decide pela âncora na origem do objeto agregado apesar de seus vértices estarem em outra cidade; telhados instanciados usam âncoras individuais. Reproduzir também em Vila, isolar o efeito e preservar o visual de Porto, colisores e chamadas de desenho. Não confundir o conserto da placa com esse problema.

**Estado:** piloto da placa testado no escopo visual/geométrico local, em revisão, não integrado. O Marco 0 continua em andamento; `main` e candidata de trânsito `3750314` intactas.


### CV0-S · Ajuste após revisão da captura

O objeto escuro marcado entre os suportes era o poste da sinalização de uma lombada, não parte da placa do bar. Apenas o conjunto de aviso do lado sul da lombada em x=47 foi afastado da frente do bar, de x=41,8 para x=35,75, na mesma margem da pista (z local 5,65) e preservando o aviso de aproximação. A placa do bar, os dois apoios de madeira e a lombada não foram alterados. O parâmetro opcional de antecedência é visual; outras lombadas mantêm o padrão.

Comparação do piloto `91b8497` com o ajuste no Chromium/Three r128, mesma semente e câmera: 42 postes de aviso, 21 lombadas, 1.993 colisores idênticos, nenhuma alteração nos pontos de acesso amostrados e nenhum erro de página. Entre todos os postes só aquele mudou de posição; no novo ponto continua fora da pista. A foto no mesmo enquadramento confirma que ficou fora dos dois apoios do bar.

A sonda `tests/cidade-estrutura-cv0s.cjs` registra os postes e a física das lombadas. Depois de capturar base e ajuste conforme acima, rode `node tests/cidade-estrutura-cv0s-sinal.cjs tests/artifacts/antes.json tests/artifacts/depois.json` para comparar. `main` e candidata do trânsito não foram modificadas.

## Escala humana e ambientes interagíveis

[Baseline de proporções e fila de pilotos CV0-E1/E2/E3](CIDADE_VIVA_ESCALA_INTERIORES.md). Nenhuma rotina de NPC ou geometria nova neste checkpoint.


## CV0-S2 · Paredes de Vila Aurora e São Bento restauradas no render

Os prédios amostrados existiam em 3D e atingiam os raios da sonda, mas suas paredes não apareciam na imagem. A malha agregava vértices já em coordenadas mundiais com origem do objeto em (0,0,0); o shader usava essa origem como âncora e tratava as paredes das duas cidades como se fossem de Porto. Telhados instanciados usavam âncoras individuais e continuavam no lugar.

A correção mantém o agrupamento, os materiais existentes e as coordenadas finais dos vértices: só guarda os vértices do casario localmente e coloca a malha na origem da sua cidade (z=±6000). O shader global não mudou. Descartado o primeiro experimento com cópias de materiais: restaurava paredes, mas o quadro de controle de Porto não manteve paridade. A solução local evita criar materiais adicionais.

Validação em Chromium/Three r128, SwiftShader (sem medição de FPS), seed 20261207, comparação com `96888cd`: a visibilidade medida num recorte da fachada saiu de zero para **28.620 pixels em São Bento** e **24.406 em Vila**, com sombras desativadas apenas na medição para não confundir parede com sombra. A fachada atingida por raycast, hash de vértices em coordenadas mundiais e grupos de material foram iguais nas duas amostras. O hash dos 1.993 colisores foi idêntico. Chamadas de desenho no quadro continuaram em 102 (São Bento), 149 (Vila) e 1.644 (Porto); o quadro de controle de Porto foi idêntico por hash. Perfis vazios, sem erros de página. Capturas frontais e oblíquas mostram as paredes reais; materiais e proporções existentes ainda não foram redesenhados.

Reprodução com Chromium e dependências instaladas:
- `node tests/cidade-estrutura-paredes.cjs ../base paredes-antes`
- `node tests/cidade-estrutura-paredes.cjs . paredes-depois`
- `node tests/cidade-estrutura-paredes-compara.cjs tests/artifacts/paredes-antes.json tests/artifacts/paredes-depois.json`

A sonda estática `node tests/cidade-estrutura-auditoria.cjs` voltou a rodar após reconhecer os apoios independentes do bar. Sintaxe dos arquivos JS passou. Nenhum merge. Limites: duas fachadas, um quadro de controle de Porto; não cobre todos os lados de cada edifício, campanha, persistência ou FPS nativo. O **Bar do Sertão ainda não ganhou corpo de edifício**: isso é o piloto CV0-E1 separado, conforme [escala e interiores](CIDADE_VIVA_ESCALA_INTERIORES.md).


## CV0-E1 · Bar do Sertão em volume, configuração piloto

Base `269c492`; sem reconstruir o bairro nem misturar a branch artística. Na sonda inicial, os vizinhos ocupam x=27,25–34,75 e x=45,25–52,75, com beirais até x=35,05 e a partir de x=44,95. Na área amostrada ao sul de z local=5, não há pista. Só os dois apoios antigos da placa estavam no lote entre as casas; o aviso de lombada deslocado continua fora do bar.

Conjunto em L com salão de 7,80 × 8,20 u, entrada útil de 1,74 × 2,58 u, anexo mais baixo de serviço/banheiro, balcão, fachada com molduras, laterais, fundos, dois níveis de cobertura e letreiro reaproveitado na parede. A soleira de pedras e o vaso ficaram no lote. O banheiro tem área definida em planta; não tem louça ou interação. Nenhum cadastro de loja, rotina de NPC, missão, spawn ou câmera alterado. A alternativa de só encostar uma placa num cubo foi descartada; também não se abriu uma nova mecânica para passar no recorte.

AABB máxima do render no recorte: x=36,23–44,47, z local=5,38–19,43, topo=4,17. Navegação real com input sintético: Lucas atravessou o portal e foi a z local 9,209; um trajeto paralelo fora do vão parou em 6,895. Chegou ao anexo em 17,376; a parede lateral limitou x a 35,995. Retirados só os dois apoios do letreiro anterior e adicionados 15 colisores locais de paredes/móveis/vaso. Os 1.991 colisores antigos remanescentes são idênticos na mesma ordem. Rota do Sertão, chegada, casa do Samuel e armazenamento vazio preservados; nenhuma amostra de pista na ocupação em grade de 0,25 u. Capturas do jogo: frente com rig do Lucas, dois lados e fundos, Chromium/Three r128, seed 20261207, sem pageerrors.

Agrupamento por material para não desenhar cada parte separadamente. Chamadas totais face leste/oeste/fundo etc. dependem do enquadramento e das sombras: **frente 118 → 141**, **leste 492 → 519**, **oeste 136 → 159**, **fundos 333 → 352**; variante sem agrupar deu 193/531/255/404 na primeira medição. FPS nativo, chuva com gameplay, interiores completos, NPCs e save existente ainda pendentes. Não houve mudança de rua nem de controladores. Sem merge à main.

Reproduzir com Chromium, perfil isolado:
- `node tests/cidade-viva-bar.cjs ../base bar-antes`
- `node tests/cidade-viva-bar.cjs . bar-depois`
- `node tests/cidade-viva-bar-compara.cjs tests/artifacts/bar-antes.json tests/artifacts/bar-depois.json`

**Próximo:** revisar o fluxo e a ambientação internos sem prender a passagem; avaliar acabamento nítido em variante com arte antes de integrar qualquer frente; depois alinhar a casa da Dona Marta a partir das dimensões e do interior já existentes.


### CV0-E1 · Primeiro recorte interno do Bar do Sertão

Base `711280d`. Salão com banco, mesa e balcão; serviço com cuba, fogão e prateleira; banheiro distinguível pelo piso, pia, espelho e vaso. Sinalização interna discreta. Aproximações nomeadas para assento, balcão, bancada, pia e vaso; são dados de posição/rumo no objeto, **não interações habilitadas** nem rotinas de NPC. Não há compra, consumo, uso de banheiro ou salvamento novo. Agrupamento de malhas continua por material. Optamos por móveis junto às paredes e corredor contínuo em vez de espalhar mesas por todo o salão.

Comparação com Chromium/Three r128 (seed 20261207, luz diurna, perfil isolado): cinco pontos livres para o raio real do jogador de 0,35 u e alcançáveis em malha de 0,10 u a partir da entrada. A primeira medição rejeitou a posição da pia, com apenas 0,345 u da divisória; recuamos o ponto de aproximação, sem mover a parede ou reduzir raio. Com input sintético em `updatePlayer`, Lucas entra, alcança serviço e banheiro (z local 18,095), sai para o passeio (z 5,824), e a frente e lateral continuam sólidos fora dos vãos. Volume externo, pista amostrada, rota, chegada de viagem e acesso à casa do Samuel idênticos. Os 2.006 colisores da base permanecem idênticos e na mesma ordem; só 5 novos, todos dentro do bar. Sem erros de página. Capturas internas reais foram inspecionadas; não representam aprovação artística. Este teste não mede FPS, campanha longa, save real, chuva ou rotinas de NPC.

Reprodução, de duas cópias isoladas com Chromium/dependências:
- `node tests/cidade-viva-bar-interior.cjs ../base bar-interior-antes`
- `node tests/cidade-viva-bar-interior.cjs . bar-interior-depois`
- `node tests/cidade-viva-bar-interior-compara.cjs tests/artifacts/bar-interior-antes.json tests/artifacts/bar-interior-depois.json`

Próximo: **CV0-E2 Casa da Dona Marta**, medir e localizar descompassos externos/internos, alinhar planta e aberturas preservando porta, garagem, spawn da Vila e cenas. A camada de interação e os usos NPC continuam em CV0-E3, não antecipar. Branch de arte e candidata do trânsito intocadas, sem merge à main.


### 07/12, 20h Fortaleza · CV0-E2 — Casca da Casa da Dona Marta
**Base:** `5ec539e`, branch `ai/dot/cidade-estrutura-marco-0`. A casa de Vila Aurora tinha corpo 10×10×3,4 u para um interior 14×11×3,8 u. Descartamos comprimir o interior (moveria móveis, falas e câmeras) ou alterar o rig do Lucas. As medidas úteis agora têm uma fonte comum; o exterior passa a 14,4×11,4×4,2 u antes do telhado, cresce para o lado livre e para o fundo, mantém o eixo da porta/garagem, move o padrão de energia 0,20 u em direção à porta para afastá-lo da quina e dá leitura ao quintal com janelas traseiras. Mantivemos o telhado de duas águas com inclinação ligeiramente menor e agrupamos as peças das janelas por material em cada vão. O interior continua em outra cena; não é navegação contínua pela própria casca, não há alinhamento físico de cada janela nem uso novo de NPC.

**Prova em Chromium/Three r128, seed 20261207, seco:** somente 1 dos 2.011 colisores mudou (o próprio volume); vizinhos idênticos, sem sobreposição com os demais nem amostras na área viária. A borda do corpo fica 1,20 u da parede vizinha mais próxima e 2 u da borda da avenida em z. Quatro vistas de inspeção comparadas. Draw calls nos quadros frente/direita/esquerda/fundos 400/618/1.655/736 → 322/570/1.615/632; não é medição de FPS. Porta e garagem acessadas pelo fluxo real; retorno dos dois vãos e respawn idênticos, raio 0,35 u livre. O gatilho automático de entrada da missão 2 prosseguiu após abrir a porta; pontos e roteiro das cenas da casa ficaram iguais, não foi replay completo das cutscenes. Save sintético no perfil descartável restaurou Vila Aurora com mesma chave e dados de esquema. Rota e chegada inalteradas; nenhuma mudança viária, no veículo ou na candidata do trânsito. Sem erro de página. Sem integração à main.

**Reproduzir** com as duas árvores isoladas, Three r128/Playwright instalados (Chromium opcional por `BROWSER_PATH`) e o resultado `tests/artifacts`:
```sh
node tests/cidade-viva-marta.cjs ../base marta-antes
node tests/cidade-viva-marta.cjs . marta-depois
node tests/cidade-viva-marta-compara.cjs tests/artifacts/marta-antes.json tests/artifacts/marta-depois.json
```

**Próximo:** CV0-E3, provar uso de um ponto interno pelo jogador e um NPC, começando no Bar do Sertão. Não ampliar a rotina de toda a cidade. Se JJ conectada e ociosa, priorizar o A/B nativo do trânsito. A escala artística final, replay completo de cenas e FPS continuam verificações separadas.


### 07/12, 21h Fortaleza · CV0-E3a — Aproximação ao banco, sem ligar a interação
**Base:** `550b22f`, branch `ai/dot/cidade-estrutura-marco-0`. Objetivo: provar que NPC e Lucas chegam ao banco pelo vão e voltam, e verificar se a pose já usada nos bancos externos serve ao móvel. O código legado em `peds.js` aponta diretamente ao banco e fixa a origem em y=0,02 u: não serve diretamente a este interior.

**Ensaio:** `tests/cidade-viva-bar-uso.cjs` usou o caminhar real de `updatePlayer` e `updatePeds`, com um pedestre ambiente já existente da rota do passeio (z local 6,6), reposicionado apenas na largada do ensaio. A ida em linha reta cruza a parede (folga zero); a rota de teste entra pelo vão e contorna a mesa, com folga geométrica mínima de 0,4554 u em amostras de 0,04 u; raio do Lucas 0,35 u. Duas sementes (20261207 e 20261208), NPC chega e volta 2/2, folga observada ≥0,5312 u no passo final de simulação; Lucas entra e volta 2/2, ≥0,5402 u. A rota original do pedestre foi restaurada na sonda; população 162 e colisores 2.011, sem escrita de save e sem erros de página. Não é navegação autônoma de produção: os destinos foram fornecidos pelo teste. Renderizador em nuvem, não mede FPS.

**Pose de referência (30 passos):** aplicar a pose externa diretamente resulta em quadril a 0,80 u para um banco de 0,53 u de altura, com pernas sobrepostas à mesa no teste de caixas do rig. Deslocar a pose para a extremidade livre e ajustar sua origem alinha o quadril e evita sobreposição no mesmo teste. O pé mais baixo fica a 0,0788 u do chão para piso de 0,06 u. A aproximação em pé (z local 12,93) não é o apoio sentado; tentar ficar colado ao banco (x=37,27, z local 11,18) deixa só 0,07 u de folga. Não remover o colisor para disfarçar.

**Decisão:** manter só o teste nesta rodada, sem registrar em `BENCHES`/`POIS`, alterar NPCs ou mudar controles do jogo. Próximo CV0-E3b: ponto único com aproximação/pose/saída distintas e reserva compartilhada; recusar atalho, assento ocupado e saída impedida. Validar passo de sentar/levantar, interrupções (mapa, missão, entrada de controle) e que o NPC retorna à sua rotina. Só habilitar quando a animação real e a segurança do controle forem comprovadas. Runtime, main, arte e candidata do trânsito intocados; JJ ainda indisponível.

```sh
node tests/cidade-viva-bar-uso.cjs . bar-uso-07
BSL_CV_SEED=20261208 node tests/cidade-viva-bar-uso.cjs . bar-uso-08
```


### 07/12, 22h Fortaleza · CV0-E3b — Reserva de um assento e saída bloqueada
Base `1405792`, branch `ai/dot/cidade-estrutura-marco-0`. Criamos uma reserva local e reutilizável em `js/interaction-slot.js`, separada do registro global de bancos e dos comandos de câmera. Cada reserva usa seu próprio identificador: uma chamada atrasada não solta o uso de outro ator. Só entra ao chegar à aproximação; cancelar no caminho libera imediatamente. Se a saída estiver ocupada, conserva a reserva e reavalia na tentativa seguinte; terminar exige posição de saída confirmada e passagem livre. A reserva não move personagens, não desliga colisores e não pressupõe que uma animação terminou bem. Remoção/transferência externa só pode soltar após o motor confirmar que o ator saiu de cena.

**Teste de unidade:** concorrência, entrada antes da aproximação, cancelamento, identificador antigo, saída bloqueada/reocupada, término antes de chegar e remoção. **Chromium, 2 sementes:** o módulo entra só pela sonda. Um pedestre já existente reserva; Lucas não consegue tomar o mesmo assento. Com Lucas colocado na saída, o teste verifica que o NPC mantém a reserva. Depois de desobstruir, o motor movimenta o NPC pela trajetória do ensaio e libera no ponto de saída; Lucas repete chegada e saída com teclado sintético. Mesmos 2.011 colisores, população 162, nenhuma escrita em save, sem erros de página. A verificação de ocupação da sonda usa Lucas na saída; ainda não é bloqueio dinâmico de todos os segmentos do jogo.

```sh
node tests/cidade-viva-reserva.cjs
BSL_CV_SLOT=1 node tests/cidade-viva-bar-uso.cjs . bar-slot-07
BSL_CV_SLOT=1 BSL_CV_SEED=20261208 node tests/cidade-viva-bar-uso.cjs . bar-slot-08
```

**Limite/próximo:** o módulo ainda não é carregado pelo `index.html`, não há prompt de sentar nem NPC usando o banco em jogo. Próximo, ligar uma versão opcional no bar: primeiro controle do Lucas pelo botão real e ajuste visual sobre o centro físico seguro, depois NPC com sua rotina restaurada. Antes de habilitar, validar colisão, saída ocupada por pedestre em movimento, interrupções reais de mapa/missão, pose no assento e retorno do controle. Nenhuma alteração na main, arte ou candidata do trânsito.


### 07/12, 23h Fortaleza · CV0-E3c — Lucas senta e levanta na prévia
Base `9a3cb65`, branch `ai/dot/cidade-estrutura-marco-0`. Em São Bento do Sertão, abrir a versão da branch com **`?cv-bar=assento`**, entrar no salão e chegar à ponta livre do banco, depois da mesa. O prompt **E — Sentar no banco do bar** só aparece perto da aproximação. **E — Levantar** devolve o controle; pedido de movimento também tenta levantar. Sem o parâmetro não há prompt nem ação. Não registramos no catálogo global de bancos existentes.

**Escolha:** assento visual e posição de colisão separados. Lucas não é teleportado através do móvel: o corpo visual usa o deslocamento verificado em CV0-E3a, e o centro físico permanece do lado livre. Suspende movimento/ataque enquanto sentado, mas permanece no ciclo físico e de cooldown. Se houver outro pedestre na área de levantar, a reserva continua e o comando reavalia. Troca de mapa, missão, içamento por cena e estados incompatíveis desfazem o deslocamento visual sem reposicioná-lo. Não adiciona estados no save nem muda geometria, tráfego, porta ou mobiliário. A transição visual é instantânea neste piloto, não uma animação final de levantar/sentar.

**Chromium/Three r128:** E pelo evento real, quadril na altura 0,53 u com centro físico idêntico, captura do jogo inspecionada, cooldown continua, clique não ataca nem solta o assento, pedestre existente colocado na área impede levantar; depois de liberar, E devolve o controle e W move 0,68 u na amostra. Verificamos cancelamento após troca real de mapa e mudança de estado de missão (fixture, sem replay de guarda completa), flag desligada, regressão da reserva com jogador/NPC pela sonda. Mesmos 2.011 colisores/162 pedestres, sem escrita em save ou erro de página. Ainda não há NPC sentando no jogo normal; nenhuma validação de FPS nativo ou aprovação artística neste recorte.

```sh
node tests/cidade-viva-bar-lucas.cjs . bar-lucas
BSL_CV_PILOT=off node tests/cidade-viva-bar-lucas.cjs . bar-desligado
BSL_CV_SLOT=1 node tests/cidade-viva-bar-uso.cjs . bar-slot
```

**Próximo:** prototipar um único pedestre existente usando a mesma reserva e passagem, sob a mesma flag. Só retirar o piloto quando houver disputa, retomada da rota, reocupação e segurança testadas na partida, além de revisão de pose/câmera. Não integrar à main. Candidata de trânsito e arte preservadas.


### 08/12, 0h Fortaleza · CV0-E3d — Um morador usa o mesmo banco do Lucas

Base `5f5f2d5`, branch `ai/dot/cidade-estrutura-marco-0`. **Escopo:** com `?cv-bar=assento`, um morador que já passa na calçada de São Bento pode entrar no Bar do Sertão, usar o banco e voltar à sua caminhada. Apenas uma visita por sessão nesta prévia; o assento ainda é compartilhado com Lucas. Jogar sem a flag não ativa nenhuma interação nova.

**Diagnóstico e escolha:** a rota ambiente sozinha não dá ao morador um caminho interno; dirigir o alvo direto ao banco cruza parede ou mesa. Não alteramos a rota global, não criamos NPC, nem registramos o assento em `POIS`. `js/cidade-viva-seat.js` intercepta somente um morador no trecho contíguo da calçada, reserva o mesmo assento de Lucas e reutiliza a sequência local porta/salão/banco. Os passos são limitados e rechecados pelo disco de 0,35 u e ocupação próxima; sem espaço, o morador espera. A saída refaz os segmentos em ordem inversa. O alvo e índice originais voltam a valer na calçada, não no interior. `js/peds.js` evita que a separação ou conversas genéricas empurrem para fora do trajeto enquanto o morador está no piloto; a física de queda/levantada continua no motor. `index.html` atualiza as versões dos scripts.

**Provas (Chromium/Three r128, sementes 20261207 e 20261208):** o motor selecionou dois moradores já existentes a partir de suas posições originais, em sentidos opostos, sem injetar ponto inicial no NPC. Chegaram ao banco em 9,52 s e 7,93 s de simulação, com folga amostrada mínima de **0,4554 u** e passo máximo de **0,0225 u**. Confirmamos pose e captura do render em jogo. Ida a Vila Aurora e retorno não mudaram a posição do NPC enquanto o bar estava fora do contexto. Com Lucas à frente do banco, o NPC conservou a reserva e E não a tomou. Com o corredor depois reocupado, esperou no trecho e retomou a saída após desobstrução. A rota/índice/alvo originais voltaram no passeio; andou mais 1,22/1,39 u na direção original em 55 quadros. Depois Lucas usou E para sentar e levantar no mesmo objeto. Os 2.011 colisores e 162 pedestres não mudaram, nenhuma escrita em save nem erro de página. Controle sem a flag compara quatro moradores e o estado do assento com a base após 600 quadros. Passaram também o ensaio anterior do Lucas e a unidade de reserva.

```sh
BSL_CV_SEED=20261207 node tests/cidade-viva-bar-npc.cjs . bar-npc-07
BSL_CV_SEED=20261208 node tests/cidade-viva-bar-npc.cjs . bar-npc-08
BSL_CV_PILOT=off node tests/cidade-viva-bar-npc.cjs . bar-npc-off
node tests/cidade-viva-bar-lucas.cjs . bar-lucas-regressao
node tests/cidade-viva-reserva.cjs
```

**Limites e próximo:** o teste dirige o relógio da simulação num navegador e usa fixtures para ocupar o corredor, não reproduz uma campanha inteira. Moradores que não alcançam o trecho pela rota legada não aparecem por decreto. Não validamos horários, lotação, chuva, perturbações severas, guarda/recarga, animação contínua de sentar/levantar nem FPS nativo. O percurso é um piloto local, não um navegador universal para móveis. Próximo recorte na falta da JJ: testar interrupção causada por missão e ocupações mais longas sem mover ninguém através da parede, antes de ampliar a rotina a outros cômodos ou repetir o piloto residencial. Main, arte e candidata de trânsito intactas. Se a JJ voltar, o A/B nativo do Marco 9 continua prioritário.


### 08/12, 1h Fortaleza · CV0-E3e — Interrupções e espera no bar

Base `a1522b3`, branch `ai/dot/cidade-estrutura-marco-0`. **Escopo:** piloto `?cv-bar=assento`; interrupções do único morador, sem mudar missões, mobiliário, rotas globais ou a versão padrão.

**Diagnóstico:** na base, bloquear a ida por tempo indefinido prendia a reserva. Iniciar uma missão com o morador sentado tentava liberar a saída, mas se a missão acabasse enquanto ainda restavam segundos da pausa normal, o morador voltava a esperar a pausa antiga mesmo após desobstrução. **Escolha:** depois de 5 s contínuos sem avanço na ida, abandonar a visita e caminhar de volta pelos segmentos já percorridos. Início de missão durante a ida também faz retornar. Já sentado, o pedido de saída não volta atrás, mas saída ocupada continua esperando, sem prazo que permita atravessar alguém ou liberar antes da calçada. Assim o mesmo morador retoma índice/alvo originais sem reaparecer do lado de fora. Mudanças em `js/cidade-viva-seat.js`, versão no `index.html` e sonda `tests/cidade-viva-bar-npc.cjs`; nada alterado no motor de missões.

**Prova no Chromium/Three r128:** três cenários, duas sementes. (1) Abertura de uma missão sintética pelo motor real durante a ida: retorna pela porta mantendo missão em curso. (2) Abertura sentado, fim da missão e liberação antes dos 4 s da pausa: começa a saída assim que pode; um segundo bloqueio no corredor por mais de 5 s conserva a posição e a reserva. (3) Ocupação prolongada à frente na ida: espera antes do limite e recua depois, enquanto o bloqueador permanece. Nos seis cenários, a reserva só sai na calçada, o mesmo pedestre retoma a rota, folga geométrica ≥ 0,4554 u, nenhum passo acima de 0,0225 u (arredondado), nem alteração dos 2.011 colisores, dos 162 pedestres ou do save. Contraprovas na base para os dois defeitos; reexecução do ciclo normal nas duas sementes.

```sh
for seed in 20261207 20261208; do
  for scenario in mission seat timeout; do
    BSL_CV_SEED=$seed BSL_CV_INTERRUPT=$scenario node tests/cidade-viva-bar-npc.cjs . qa-$seed-$scenario
  done
  BSL_CV_SEED=$seed node tests/cidade-viva-bar-npc.cjs . qa-$seed-normal
done
```

**Limites:** usa `startMission` e `missionFail` reais com definição de teste, não completa uma missão narrativa ou seu save. Tráfego carregado, quedas por choques fortes, novas interações, uso autônomo fora da prévia, revisão artística e FPS nativo não foram validados. Candidata do trânsito, arte e main preservadas. Próximo, com JJ ociosa: A/B de trânsito; sem JJ: voltar ao escopo estrutural do Marco 0 e medir a Casa do Samuel contra sua planta real antes de mexer na casca / no acesso. Não abrir vários móveis, lotes ou sistemas juntos.


### 08/12, 2h Fortaleza · CV0-E4a — Lote da Casa do Samuel e curva da Rua do Açude

Base `b0ad38d`, branch `ai/dot/cidade-estrutura-marco-0`. **Diagnóstico:** a casa tem laterais, fundos e cobertura, mas a casca mede **8 × 7 u**, contra piso interno **11 × 9 u** e pé-direito **3,4 u**. O interior tem cerca de 77% mais área que a casca. O lote tem cerca a oeste (`x=-131`), curva registrada da Rua do Açude ao norte/leste e uma faixa antiga de terra desenhada sob toda a casa (`x=-149,5…−114,5`, `z local=-45…−35`). Não é correto tratar toda a faixa visual como via registrada; na casca atual o motor não aceita nenhuma das amostras como pista. Já a projeção do beiral cruza a faixa reconhecida da Rua do Açude em 70 amostras, sem que o colisor atual da casa entre na pista. A captura aérea localiza a curva, a borda da faixa de terra e a cerca; não mede altura de veículos ou risco real de batida no beiral.

**Alternativas:** sonda no navegador, usando `ruaNear`, `trafficRoad` e colisores reais, passo 0,05 u, duas sementes com os mesmos resultados:

| Envelope no terreno | Amostras de pista no envelope | Folga mínima à margem registrada |
| --- | ---: | ---: |
| Casca atual 8 × 7 | 0 | 0,330 u |
| Beiral atual 9 × 8 (projeção) | 70 | −0,353 u |
| Crescer para 11,4 × 9,4 mantendo a face da porta | 47 | −0,285 u |
| Girar no mesmo eixo para 9,4 × 11,4 | 322 | −0,814 u |
| Girar e deslocar a casca (x −130,4…−121; z −48,1…−36,7) | 0 | 0,431 u |
| Mesma casca deslocada com beiral uniforme de 0,25 | 0 | 0,089 u |

Expandir reto ainda ultrapassa a cerca; girar sem deslocar também sobrepõe um colisor pequeno. Casca deslocada é promissora, mas o beiral proposto deixa só 0,089 u de margem de planta (meta conservadora desta vistoria: 0,35 u); não demonstramos implantação, passeio contínuo ou aparência final. A curva registrada e a faixa antiga perto da casa têm a mesma definição na candidata congelada `3750314` nos trechos lidos; não é teste de execução dessa candidata. O diálogo chama o lugar de “casa amarela”; tonalidade e leitura do alpendre ficam no trabalho visual posterior.

**Decisão:** sem alteração de runtime. Preservamos a porta `(-119,6; -40)`, o retorno regional `(-118,5; -38)`, o marcador narrativo `(-118; -40)`, cena interna, cerca e vias. No Chromium r131, Lucas andou 0,896 u do retorno até a área de interação, entrou pelo comando do jogo, saiu e voltou à porta. Os oito pontos verificados têm passagem livre para raio 0,35 u; as etapas de entrada dos capítulos 20 e 22 apontaram à porta correta e aceitaram a entrada, sem rodar a cena completa. Nenhuma escrita em save ou erro. A sonda e relatório são o único diff.

```sh
BSL_CV_SEED=20261207 node tests/cidade-viva-samuel-auditoria.cjs . samuel-07
BSL_CV_SEED=20261208 BSL_CV_NO_PICS=1 node tests/cidade-viva-samuel-auditoria.cjs . samuel-08
```

**Próximo:** com JJ offline, simular uma casca girada/deslocada com beiral recortado e soleira no mesmo lugar em variante isolada. Conferir margem externa, cerca, passeio, altura e as cenas existentes antes de mudar o jogo; se for preciso tocar a faixa de terra ou a rua, comparar candidato de trânsito em variante separada, sem mexer no ramo congelado. Não fazer reforma se o espaço não fechar; manter o diagnóstico e auditar o próximo imóvel. Com JJ ociosa, testar desempenho nativo do trânsito primeiro.

### 08/12, 3h Fortaleza · CV0-E4b — Casca da Casa do Samuel em escala

Base `8cd4c88`, mesma branch estrutural. Mantive o interior, a posição e o vão da porta. Parti dos envelopes recusados na vistoria, recuei o corpo 0,60 u em direção oposta à curva e removi a projeção do beiral no lado voltado à curva. A casca de **9,4 × 11,4 u** comporta em planta o piso de **9 × 11 u** rotacionado, sem exigir que o interior separado seja reformado. Parede de 3,8 u e cobertura em dois níveis, no máximo 4,70 u. O único colisor modificado coincide com a casca. Cerca, faixa antiga de terra, asfalto, calçada e entorno preservados.

| Malha real (projeção horizontal) | Amostras na rua / pista de trânsito | Menor folga da Rua do Açude |
| --- | ---: | ---: |
| Parede nova | 0 / 0 em 43.281 pontos | 0,732 u |
| Beiral novo | 0 / 0 em 46.964 pontos | 0,515 u |
| Topo da cobertura | 0 / 0 em 16.261 pontos | 3,575 u |

**Validação:** Chromium/Three, sementes 20261207 e 20261208. O cálculo lê caixas das três malhas efetivamente desenhadas; não só o desenho proposto. Mesmos hashes para malha viária e todos os demais colisores, mesma caminhada de 0,896 u a partir do retorno, mesmos oito pontos livres, entrada/saída e etapas de entrada nas missões 20 e 22. Nenhuma escrita em save e nenhum erro de página. A amostragem não é prova de direção da campanha. A prova exigindo a casca nova rejeitou a cópia-base, como esperado. Paridade dos arquivos viários por ausência de diff, não reexecução da candidata congelada. Capturas locais de frente, dos dois lados, fundos e topo; uma lateral em ângulo baixo tem o telhado vizinho em primeiro plano, sem interseção física detectada.

```sh
BSL_CV_EXPECT_ENVELOPE=1 BSL_CV_SEED=20261207 node tests/cidade-viva-samuel-auditoria.cjs . samuel-e4b-07
BSL_CV_EXPECT_ENVELOPE=1 BSL_CV_SEED=20261208 BSL_CV_NO_PICS=1 node tests/cidade-viva-samuel-auditoria.cjs . samuel-e4b-08
```

**Limites:** a folga de 0,525 u entre parede posterior e cerca não é corredor de pedestres. A entrada continua pela frente, na soleira original. A faixa de terra visual antiga sob parte do lote permanece. Não houve acabamento artístico, revisão de fenestração, percurso completo das missões ou medição de FPS. Duas malhas de cobertura substituem as instâncias antigas só nesse lote. Não fundir na main. Se JJ offline, avançar para o próximo imóvel com descompasso já identificado no inventário; acabamento do Samuel em recorte separado. Com JJ conectada/ociosa, priorizar o A/B nativo do trânsito.


### 08/12, 4h Fortaleza · CV0-P1 — Lotes centrais de Porto Dourado

Base `ea7958a`, branch estrutural. O primeiro ensaio previsto havia provado, numa rua sintética, que o construtor pode manter o lote original quando não cabe. Agora interceptei as chamadas e a decisão de retorno do construtor real exclusivamente na página de teste, sem mudar suas saídas. A sonda distingue a caixa de colisão lógica da projeção do prédio pelo traçado, invertida para consultar `trafficRoad` na mesma base. Mede o retângulo inteiro, com passo de até 0,5 u, e confirma que cada retângulo resultante tem o colisor correspondente. A projeção usa a transformação de âncora do jogo em CPU, não uma leitura de pixel.

- **40 chamadas**: 28 volumes comuns e 12 de locais nomeados. **27** livres sem recuo, **13** recuados, **0** voltas ao lote original por falta de encaixe. **0** amostras em via nas 44.266 amostras por espaço, tanto lógico quanto projetado, em cada execução. Dois navegadores com sementes de `Math.random` distintas produziram a mesma implantação; não são dois mapas diferentes.
- Controle: voltando ao retângulo original apenas para medir, ocorreram interferências em **4** lotes recuados. Maior amostra: x=40, z=−128, 32 × 16 u antes do recuo, 49 pontos. Após recuo de 3,75 u nas bordas, ficam 24,5 × 8,5 u e zero pontos de via. Entre os locais nomeados, a Barbearia Navalha teria 6 pontos no envelope original e não teve nenhum após o recuo. A captura mostra o prédio após o recuo, não uma intervenção ou reconstrução renderizada da alternativa.
- Não rodei tráfego novo, FPS ou missões. Não foram auditados toldos, fachadas suspensas, acessos, somente projeção do volume térreo e sua caixa de colisão. Torres específicas da **Beira-Mar**, rodoviária, mansão e outros volumes construídos por caminhos diferentes não entram na contagem. Não é evidência de que todos os prédios da cidade estejam fora das ruas.

```sh
BSL_CV_SEED=20261207 node tests/cidade-viva-porto-lotes.cjs
BSL_CV_SEED=20261208 BSL_CV_NO_PICS=1 node tests/cidade-viva-porto-lotes.cjs
```

**Decisão:** não mudar a rotina de recuo nem envolver o PR #4 com base no retorno sintético. Sonda, relatório e PNG de inspeção local, sem alterações de runtime. Próximo se JJ offline: vistoriar a fileira de torres da Beira-Mar criada em `js/beiramar.js`, que não chama `loteLivreDaRuaPorto`. Medir calçada e carroceria depois, separando geometria visual do limite físico. Na JJ conectada e ociosa, priorizar o A/B nativo do trânsito no SHA congelado.


### 08/12, 5h Fortaleza · CV0-P2 — Sete torres e calçada da Beira-Mar

Base `207093d`, branch estrutural. A fileira de `avBuild` é independente do recuo dos lotes centrais. Registrei as sete construções no construtor real, confirmei a caixa de colisão de cada uma e medi a face baixa, o volume superior e a cornija com a mesma âncora de projeção que o render usa. Na calçada oeste (x lógico 124,5…128,5), a medição é transversal em coordenadas lógicas, não distância euclidiana em pixels. Nas duas aberturas do Chromium, sementes de `Math.random` diferentes reproduziram a mesma geometria.

| Parte | Pontos em pista | Projeções na faixa de calçada | Menor folga até a borda oeste da pista |
| --- | ---: | ---: | ---: |
| Colisor lógico | 0 / 69.675 | 0 | 4,000 u |
| Face baixa projetada | 0 / 69.675 | 628 | 2,786 u |
| Torre superior projetada | 0 / 61.407 | 0 | 4,384 u |
| Cornija projetada | 0 / 72.050 | 875 | 2,561 u |

Logo, a frente **parece avançar sobre parte da calçada**, mas nem a face, nem a cornija, nem o colisor entraram na pista amostrada a cada ≤0,25 u. A cornija não é obstáculo ao nível do chão. O controle com uma cornija hipoteticamente estendida para além da calçada marcou 772 pontos de pista; não houve essa alteração no jogo. Capturas locais ao nível da rua e mais acima mostram o trecho real de dia.

**Circulação a pé:** nenhuma das três retas de teste está livre de ponta a ponta. Em z=246,7, a seção com menos folga tem cinco posições candidatas em grade de 0,10 u para disco de raio 0,35 u (isso não significa uma calçada de 0,5 u de largura). No entorno z=246,5, as sondas centrais/laterais são bloqueadas por dois pequenos colisores distintos, não pelo colisor das torres. A busca em grade encontrou percurso contínuo de z=154,5 a 334,5, tanto considerando colisores quanto acrescentando a face visual projetada. É uma aproximação de circulação: não testa NPC em movimento, obstáculos dinâmicos, embarque nem acessibilidade. Sem erros de página ou saves escritos.

```sh
BSL_CV_SEED=20261207 node tests/cidade-viva-beira-torres.cjs
BSL_CV_SEED=20261208 BSL_CV_NO_PICS=1 node tests/cidade-viva-beira-torres.cjs
```

**Decisão:** manter as torres e a rua como estão. Só sonda e relatório. Se JJ offline, investigar a estreiteza pontual sem mover mobiliário ligado ao trânsito ou ao ônibus até confirmar a origem e o efeito do ajuste. Pode avançar em paralelo lógico, mas em outra rodada, para a prova equivalente da fileira sul da Vila Aurora (CV0-V). Na JJ conectada/ociosa, primeiro A/B nativo do trânsito. Nenhuma integração à main.


### 08/12, 6h Fortaleza · CV0-V1 — Fileira sul de Vila Aurora

Base `dc487a0`, branch estrutural. A amostra sintética anterior dava 2 u entre parede e pista-base. Agora registrei as chamadas reais de `vHouse` com frente em z local 28, verifiquei a cornija instanciada e o colisor de cada casa e consultei `trafficRoad` para incluir também vias cadastradas, não só o retângulo da avenida. Três raios à altura de 1,50 u por casa encontraram a parede na posição esperada, com a mesma tolerância de 0,003 u. Há capturas reais dos lados oeste e leste na implantação original.

| Cenário | Casas | Amostras de casca / cornija | Amostras de pista | Controle hipotético de parede avançada |
| --- | ---: | ---: | ---: | ---: |
| Mapa padrão | 13 | 16.373 / 18.285 | 0 / 0 | 125 pontos de pista |
| Outra semente procedural dentro de `buildVila` | 14 | 17.238 / 19.286 | 0 / 0 | 145 pontos de pista |

A mudança de semente só ocorre no script servido no teste. Os 0,15 u da cornija avançam em relação à fachada, não à pista-base (z local 26). Em ambos os cenários a busca em grade de 0,10 u para raio 0,35 u conectou os segmentos x −114…−6 e x 6…113 da margem sul, separadamente. Ela não inclui a travessia do cruzamento central ou NPCs/veículos em movimento. Afastamento de 0,45 u da borda da pista-base e proteção contra colisores existentes. Conferência pontual da porta de Dona Marta em x=13,95, z=6026,6: livre nos dois cenários; respawn permaneceu em (17; 6025,5); sem testar diálogos ou entrada novamente. O gerador não atribui entradas jogáveis a cada casa. Esta sonda não as aprova, nem mede acessibilidade ou continuidade fora da fileira. Zero erros de página e zero escrita em save.

```sh
BSL_CV_SEED=20261207 node tests/cidade-viva-vila-sul.cjs
BSL_CV_VILA_SEED=20261208 BSL_CV_SEED=20261208 BSL_CV_NO_PICS=1 node tests/cidade-viva-vila-sul.cjs
```

**Decisão:** manter as casas e o traçado. Qualquer casa modelo com futuro interior precisa de prova própria, em lote selecionado fora da rua e dos lugares narrativos; não transformar toda a fileira. Só teste e relatório, sem integração. Próximo: consolidar critérios e pontos ainda não vistoriados por cidade, ou diagnosticar por fonte o estreitamento pontual da Beira-Mar antes de qualquer mudança. Na JJ disponível e ociosa, prioridade ao A/B congelado.


### 08/12, 8h Fortaleza · CV0-P3 — Qual peça estreita a passagem na Beira-Mar

Base `1c851f3`. A sonda observou a criação das caixas no Chromium, mantendo a lista e as funções do jogo intactas. As duas caixas exatas da vistoria anterior vieram de `busStop` em `js/world.js`, chamado por `b230Shelter` em `js/bus230.js`: **A é o vidro lateral do abrigo** (x125,175…126,425) e **B é o pilar avançado** (x127,31…127,45). Ambos no mesmo extremo, z≈246,8. Capturas ao nível do pedestre mostram os elementos existentes; não houve troca de modelo.

Na grade de 0,05 u em z245,55…248,05, dentro da faixa oeste e com margem adicional de 0,10 u, o disco de raio 0,35 u conectou as extremidades, com mínimo de 9 centros livres na secção mais apertada. Raios 0,50 e 0,65 (sondas de espaço maior, não modelos de cadeira nem medidas de acessibilidade) não conectaram. Na contraprova, desconsiderar A ou B **somente no predicado do teste** reabriu a passagem para os raios maiores: os demais colisores, a rota do ônibus e a cena renderizada ficaram intocados. Isso atribui o gargalo à combinação de vidro e pilar, não às torres. Compressão da coluna de centros não mede por si a largura da calçada.

Duas sementes no ramo estrutural repetiram origens e resultados. Repeti também no checkout isolado da candidata `3750314` (blobs de `world.js`, `bus230.js`, `beiramar.js`, `main.js` e `index.html` conferidos): mesmas caixas e resultado. Essa execução de geometria não é playtest com o controlador novo. Nenhum erro de página, escrita de save ou alteração na lista de colisores.

```sh
BSL_CV_SEED=20261207 node tests/cidade-viva-beira-calcada.cjs
BSL_CV_SEED=20261208 BSL_CV_NO_PICS=1 node tests/cidade-viva-beira-calcada.cjs
BSL_CV_NO_PICS=1 node tests/cidade-viva-beira-calcada.cjs /caminho/checkout-isolado-da-candidata beira-calcada-candidata
```

**Decisão:** preservar a Linha 230, as torres e a rua. Para tratar ergonomia depois, escolher uma variante geométrica específica do abrigo (sem apagar proteção física sem mudar a peça) e repetir percurso a pé, espera, fila, embarque, desembarque, envelopes e circulação seca/molhada. Não editar globalmente `busStop` com base neste ponto. Próximo recorte independente: seleção de um lote de baixo risco em Vila Aurora para piloto de casa em escala. Se a JJ estiver ociosa e conectada, priorizar o A/B nativo.


### 08/12, 13h Fortaleza · CV0-V2a — Lote residencial em Vila Aurora

Selecionado lote térreo da fileira sul ao redor de x102,867, sem porta ou ponto narrativo registrado no entorno amostrado. Casca, pista, aproximação e planta em escala medidas em dois contextos Chromium; controle regional alternativo descarta o lote em vez de anexar a planta a outro imóvel. [Ficha e reprodução](CIDADE_VIVA_VILA_PILOTO.md). Nenhuma mudança de runtime ou liberação.
