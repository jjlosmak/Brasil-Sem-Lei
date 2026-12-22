# Marco 9 · Expansão da campanha em recortes opcionais

A base deste recorte é o checkpoint testado da Linha 230.
O novo controlador continua opt-in; a campanha normal, os
itinerários incompatíveis e os saves não mudam. Nenhuma
cidade é aprovada só porque a malha sugere um caminho.

## Ordem de trabalho

1. **Porto Dourado primeiro.** Repetir Oficinas e Mercado no
   checkpoint atual, incluindo devolução do veículo à IA
   legada, retirada da opção e jogador dirigindo. Aproveitar a
   sonda que encontrou uma reconexão de Oficinas para a Via
   Principal. Admitir um ator por vez em novo recorte; medir
   fila, faixa, saída, semáforo, conflitos e contorno antes de
   ampliar.
2. **Vila Aurora.** Sondar Rua Principal → Rua da Escadaria.
   Derivar o trecho da malha viva e respeitar mão única e
   desnível. Se a entrada, a curva ou a entrega não forem
   compatíveis com o veículo real, manter a rota legada.
3. **São Bento do Sertão.** Sondar Rua da Matriz → Estrada da
   Fazenda. Não presumir que a aderência e as regras sejam as
   mesmas de Porto; medir seco, chuva e diferença de piso.

## Prova exigida antes de cada ampliação

- Ensaio pareado, off/on, mesmo mapa e mesma sequência inicial;
  seco e chuva, várias sementes, saída desocupada e ocupada.
- Um controlador por veículo; espera no vermelho e prioridade,
  nenhuma carroceria na calçada, nenhum contato, nenhuma
  ultrapassagem improvisada, saída preservada.
- O jogador mantém volante e câmera. Validar entrada, travessia,
  retomada, retirada da opção, persistência (save sintético),
  continuidade de missões e descarregamento da região.
- Renderização nativa na JJ (ou máquina alvo autorizada),
  guardando FPS, cauda de quadros e estabilidade. Tempo de
  simulação sem render não é FPS.
- Rollback reversível e conferência de main e concorrência antes
  de qualquer publicação. Observar as checagens essenciais na
  main após o merge, só se todos os critérios forem cumpridos.

Não há ativação de Porto/Vila/São Bento neste documento. O Marco 0
de Cidade Viva é posterior ao aceite técnico de trânsito, em
branch separada.

## Ponto de partida verificado

- Base `bae18f03e0fd3a11e7b105137b6f59e5ab0c46c9` (Linha 230).
- Prova geométrica isolada da malha: Porto Dourado 197/231, Vila Aurora 25/28, São Bento do Sertão 17/22 cenários com alternativa. Não é teste de circulação real nas três cidades e não habilita o controlador nelas.

## Primeira revalidação em Porto Dourado

No checkpoint combinado, `node tests/player-feedback.cjs --marco9-duas`
passou com a semente 20261203. Em pista seca, Oficinas e Mercado
completaram em paralelo e devolveram os dois carros à IA anterior,
inclusive ao desligar uma curva por vez. Sem contato, invasão,
erros de página ou mudança no save sintético. O caso molhado
comparou duas execuções com o mesmo estado inicial e confirmou
que tentar habilitar as curvas não assume veículos nem muda a
simulação original ao longo de 20 segundos. Isso confirma a
permanência na IA anterior, não aprova o piloto na chuva.
A próxima validação testa a ligação de Oficinas à Via Principal
com o jogador dirigindo e a saída ocupada.

## Segundo recorte · controlador ativo no molhado

Base: `900b3b9`. Não basta recusar o piloto na chuva. O modo
experimental de Porto usa `/?marco9=piloto&curva=duas&pista=adaptativa`.
O jogador entra na campanha e liga cada cartão. Sem o parâmetro extra,
o piloto anterior continua restrito a pista seca. Nenhum padrão da
campanha ou da física do jogador foi alterado.

O mesmo plano de velocidade existente admite a aderência instantânea:
com piso molhado reduz a aceleração lateral planejada e a capacidade
presumida de frenagem, antecipa a admissão e reduz a aproximação de
fila, cruzamento e parada. A velocidade do plano usa a raiz quadrada
da escala de aderência. No seco, a escala é 1. Não há ajuste por rua,
nem alteração do asfalto ou das regras de prioridade. Uma mudança de
clima durante a curva atualiza o perfil sem reconstruir a malha.
A alternativa de simplesmente remover a trava de chuva foi descartada:
conservar a frenagem nominal teria assumido a aderência seca.

### Evidência e fronteiras

- `node tests/player-feedback.cjs --marco9-chuva`: Oficinas e Mercado
  assumiram e devolveram os carros à IA anterior na chuva, e novamente
  quando a chuva começou após a entrada na curva. A auditoria usa 91
  pontos da carroceria por quadro, além dos testes anteriores de
  contato, saída, continuidade de pose, rotas e save sintético.
- `BSL_QA_SEED=20261207 BSL_QA_WEATHER=3 node tests/player-feedback.cjs --marco9-chuva`:
  repetição com tempestade em uma segunda semente.
- `node tests/player-feedback.cjs --lane-expansion --marco9-chuva-malha`:
  27 travessias (três conexões por cidade, seco/chuva/tempestade),
  sem contato estático ou invasão, com velocidade menor no molhado.
  A escolha dos recortes veio das conexões validadas, sem nome de rua.
  Uma rua nova de mão única também manteve o ensaio de integração
  anterior. Este é um teste dirigido, sem trânsito ambiente, portanto
  não representa liberação da campanha em Vila ou São Bento.

- `node tests/player-feedback.cjs --marco9-chuva --marco9-bloqueio`:
  o carro do jogador ocupou a saída de Oficinas no molhado. O piloto
  esperou antes do cruzamento (173 quadros de espera por saída).
  O jogador desobstruiu com W/S, moveu o carro 11,78 m sem autopiloto;
  o NPC então retomou e concluiu sem contato ou invasão. Save intacto.
- Regressões: dois controles secos e desligamento seletivo mantidos;
  sem `pista=adaptativa`, as duas opções continuam recusando pista
  molhada sem alterar o tráfego legado. Baseline de campanha: 10/10.
  Passaram também os testes unitários de malha e de desvio.

Próximo: ligar o controlador a percursos **já usados** pelos NPCs por
compatibilidade entre a faixa e a rota existente, e manter a entrega
à IA anterior quando o alinhamento ou a regra não for comprovado.
O alinhamento de Vila e São Bento deve considerar a posição lateral
real da rota antiga; não duplicar o piloto de Porto por nome de rua.
Ainda faltam comparações com tráfego ambiente, missões e saves, além de
medição renderizada na JJ. A main e o Marco 0 de Cidade Viva continuam
aguardando o aceite técnico de trânsito.


## Terceiro recorte · vincular trajetos já usados pelos NPCs

Base: `946f681`. O piloto de Porto reconstruía seu próprio circuito
para confirmar o retorno. Replicar essa estratégia por cidade ou
por nome de rua exigiria exceções e poderia associar o NPC à faixa
errada. A criação do circuito legado agora registra, à parte, quais
arcos dirigidos correspondem a cada sequência de pontos. O vínculo
consulta somente a próxima conversão e exige origem, destino,
sentido e categoria da conexão no grafo ativo. A rota original, seus
pontos, poses, controlador e formato dos saves não mudam.

`node tests/player-feedback.cjs --marco9-vinculo`, sementes 20261203
e 20261207: carregou a campanha e inspecionou os circuitos de NPC
existentes no mapa. Em cada semente, 10/13 trechos de Porto Dourado,
5/7 de Vila Aurora e 2/6 de São Bento do Sertão têm associação
topológica admissível. Isso inclui Rua das Oficinas → Via Principal,
Rua Principal → Rua da Escadaria e Rua da Matriz → Estrada da
Fazenda. Em São Bento a última ligação pertence à rota de uma
picape; não aplicar nela o envelope do compacto.

Outros trechos permaneceram fora da seleção. Os casos negativos
recusaram rota copiada sem origem confirmada, carro já na curva,
parada à frente, conexão ausente, categoria proibida e grafo de
outra cidade. Uma rua nova de mão única passou sem cadastro no
piloto e sua direção inversa foi recusada. A inspeção não alterou
a referência/índice das rotas, posição, rumo ou save sintético.

**Não é ativação.** O vínculo é um pré-requisito topológico.
Para autorizar a tomada de controle, ainda é preciso conferir
encaixe físico na entrada e na devolução, pelo perfil e piso.
Por exemplo, o afastamento lateral do circuito antigo de Vila e
São Bento é 1,45 m em vias locais, e pode diferir daquele da faixa
do novo grafo. Se a transição não couber na mesma faixa, manter a
rota legada; não alargar tolerâncias cegamente. Em seguida testar
condução de campanha, chuva, veículos concorrentes, saves, missão,
retirada da opção e desempenho nativo. Sem alteração da main.

Regressão dirigida: `--marco9-chuva --marco9-bloqueio` voltou a
passar em Porto, com saída ocupada pelo jogador, espera e retomada
sem contato, invasão ou alteração do save. Passaram também os
testes unitários de expansão e de decisão de desvio.


## Quarto recorte · entrega física de controle na mesma faixa

Base: `644e8f9`. A sonda opt-in monta uma malha alinhada ao
deslocamento lateral que a rota legada usa. O mesmo cálculo atende
as três cidades; a faixa continua sujeita a largura, mão, piso,
continuidade e obstáculos da malha. A largura na malha alinhada é
limitada pelo meio-fio e pela separação central. Não muda a malha
padrão, as ruas, colisores, ponto de parada ou waypoint original.

O adaptador usa a proveniência do circuito existente: só prepara
a tomada de controle entre a distância mínima de frenagem e 28 m
da entrada, com rumo e alvo na mesma faixa, e com a checagem de
carroceria/curvatura já usada pelo piloto. Na saída precisa de uma
sequência reta orientada igual ao itinerário legado. A devolução
usa o teste de alinhamento e avanço existente; só atualiza o
próximo índice da mesma rota. Não toma direção manual nem transfere
ônibus, carros de aplicativo ou atores incompatíveis nesse modo.

`node tests/player-feedback.cjs --marco9-entrega` e
`node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-ambiente`:
testes em campanhas sintéticas, com o ator do próprio circuito na
aproximação. O segundo mantém os outros veículos, com a atualização
normal de tráfego. Testa seco e chuva nas três cidades. Confere
posição, orientação e velocidade idênticas no quadro de devolução,
e 150 quadros seguindo com o controlador legado. Audita a
carroceria em 91 pontos por quadro e verifica contatos e save.

A aprovação é de um recorte, não de liberação de campanha.
Em Porto continua a geometria opt-in de Oficinas/Mercado já
validada; a malha alinhada genérica não admite automaticamente os
conectores testados de Porto. Em São Bento, a picape real do
circuito de Estrada do Riacho/Rua da Matriz não passou pelo teste
de carroceria/curvatura do traçado para esta transferência, e
a IA antiga foi preservada. Não baixar limiares para aprovar.
Próximo: diagnosticar em quais poses ou mudanças de rumo esses
conectores ficam incompatíveis, derivar ajustes de traçado
reutilizáveis e comparar trânsito real antes de habilitar outros
recortes. Main permanece intacta.

Resultado: Baixada da Feira → Rua Principal em Vila Aurora aprovou
seco/molhado, isoladamente e com os 57 veículos de campanha
preservados (contagem global do jogo), nas sementes 20261203 e
20261207 no modo ambiente. A picape real devolveu o controle sem
salto de posição, rumo ou velocidade, sem sair da pista, sem
contatos ou mudança de save. O trecho genérico ficou desligado
nos outros casos; não é prova de desempenho renderizado.
Repetições de Porto (`--marco9-chuva --marco9-bloqueio`) e dos
testes unitários de expansão e desvio passaram.


## Quinto recorte · arredondar a trajetória sem alterar a cidade

Base: `ab4c685`. A sonda aponta a primeira pose recusada usando os
mesmos limites anteriores. No caminho Rua da Matriz → Estrada da
Fazenda, São Bento, a primeira reprovação foi de curvatura em
x≈62,01/z≈−6001,28: 0,945 rad no mesmo ensaio que limita a 0,85.
Também houve curvatura acima do limite no arco que precede a Matriz
e nas conversões legadas de Oficinas e Mercado em Porto.

O gerador de candidatas recua o início e o fim da conversão nas
duas faixas existentes e deriva a curva das tangentes locais.
Mantém o mesmo arco dirigido, nível e categorias. Não alarga ruas,
afasta colisor, muda waypoint nem reduz tolerâncias. A cópia do
recorte respeita a validação de piso e obstáculo do grafo, a
carroceria do veículo real e os critérios anteriores de devolução.
A sonda preserva primeiro o recorte já elegível; só tenta uma
alternativa geométrica quando não encontra uma opção existente
no ensaio. Não há ativação no jogo normal.

### Reprodução

- `node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-diagnostico`
  registra a primeira falha por trajeto sem confundir diagnóstico
  com aprovação.
- `node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-arredondada`
  e a variante `--marco9-entrega-ambiente` testam retomada, corpo,
  colisores, contato, save e pose, no seco e na chuva.
- A sentinela `--marco9-entrega --marco9-entrega-arredondada --marco9-entrega-bica-sentinela`
  registra uma **reprovação** em Descida da Bica → Rua Principal:
  o novo esboço passa na triagem estática, mas a carroceria invade
  o limite enquanto o piloto ainda dirige (17 quadros no seco e 9
  com chuva). Não habilitar. Vila mantém o recorte anterior pela
  Baixada da Feira, em vez de usar a candidata que falhou.
- `node tests/lane-expansion-unit.cjs` verifica que a curva é
  derivada de um arco já válido, não modifica a malha original e
  rejeita obstáculos e entradas fora do limite.

Resultado executado: 18 ensaios válidos, dos quais 12 com trânsito
ambiente (sementes 20261203 e 20261207). No seco e na chuva a
picape de São Bento (5,30 × 2,10 m) passou da Rua da Matriz para
a Estrada da Fazenda com recuo de 3 m, manteve o itinerário,
devolveu comando sem salto e rodou mais 150 quadros com IA
legada, sem contato, invasão ou mudança de save. Mercado → Via
Principal em Porto passou com 1,5 m de recuo. Vila manteve a
Baixada da Feira já validada. Também passou a regressão do
piloto de Porto com chuva e saída ocupada pelo jogador.

Esses ensaios são dirigidos, não aprovam ativação ampla nem
medem FPS nativo. Próximo: qualificar por conexão e perfil em
opção de campanha, exigir colisores, tráfego disputado e
retirada segura, e impedir admissão da Bica até corrigir a
deriva real. Continuam pendentes as verificações de missão,
retomada e benchmark renderizado nos recortes reais. Main intacta.

## 04/12 às 23h Fortaleza — qualificação dirigida, desligada na campanha

**Base** `78a0847`, branch `ai/dot/marco9-expansao-campanha`.
A geometria estática não é licença para conduzir: a Descida da Bica
mostrou isso na rodada anterior. Em vez de liberar todo conector
que couber no esboço ou criar exceções por nome de rua,
`js/lane-expansion.js` agora tem uma porta opt-in e reutilizável.
Ela cruza a conexão dirigida da rota original com a revisão amostrada
da malha e o tipo/comprimento/largura do veículo. Mudança no traçado,
ausência de prova, direção diferente, jogador ou veículo de serviço
não dão posse ao novo controlador. A opção nasce desligada. O candidato
arredondado continua sujeito aos colisores e à superfície; a admissão
geométrica não substitui a checagem física de aproximação e devolução.

**Escopo:** o arquivo de prova `tests/marco9-qualified-proofs.cjs` é só
do ensaio, sem efeito sobre a campanha, saves, mapa ou piloto prévio.
`tests/marco9-entrega.cjs` usa o mesmo código de qualificação e o
controlador real, mas com aproximações dirigidas e sem assumir o
controle dos demais veículos. A Bica continua fora da lista de
admissão, sem exceção na rua e sem reduzir os verificadores.

**Próximo ponto de controle:** ligar a porta a uma opção explícita de
campanha com arbitragem real de fila e prioridade, retirada segura e
reteste de condições disputadas antes de ampliar o tráfego. Missões,
save, rollback, tráfego espontâneo e medição nativa continuam gates.
Main não integrada.

**Testes executados no Chromium headless:** semente 20261203, seis
aproximações com trânsito ambiente para capturar a prova na rodada;
semente 20261207, seis entregas pelo caminho de qualificação (seco
e chuva nas três cidades), 0 contatos, 0 invasões e 0 saltos na
transferência; rotas e save sintético intactos. Os seis casos
recusaram falta de opt-in, jogador, serviço, perfil diferente e
mudança de 2 cm na conexão sem alterar rota ou pose na recusa.
A Bica foi recusada pela porta no seco e na chuva mesmo passando
na triagem estática; o ensaio forçado fora da porta repetiu 17/9
amostras fora da pista. Unidade de expansão, RouteClearance e
sintaxe também passaram. A evidência de qualificação não é
aprovação de circulação espontânea ou de desempenho.

```sh
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-qualificada --marco9-entrega-ambiente
BSL_QA_SEED=20261203 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-arredondada --marco9-entrega-bica-sentinela
```

## 05/12 às 00h Fortaleza — piloto opt-in ligado à campanha

**Base** `9ca7c68`; branch `ai/dot/marco9-expansao-campanha`.
Em vez de ligar o controlador novo a toda a cidade, a entrada
`/?marco9=campanha` abre um painel que começa desligado. O botão
**Ativar piloto de campanha**, já dentro da cidade, autoriza no máximo
um veículo por vez nas três conexões/perfis ensaiados. A URL normal
não carrega esse módulo. A Descida da Bica, os demais veículos, o
jogador, os ônibus e veículos de serviço continuam no sistema anterior.
O manifesto de prova é compartilhado entre teste e piloto.

A intervenção usa a rota do próprio veículo, a reserva de junção,
os semáforos já identificados pela malha, ocupação de cruzamento e
saída, distância de fila e preferência do tráfego. Não move um
obstáculo, não remonta rota, não muda os limites de colisão. Ao
desligar não admite novos veículos; devolve na aproximação quando
há alvo seguro na rota original. Se a conversão estiver comprometida,
deixa o carro terminar e devolver na mesma faixa, sem salto. O modo
é temporário, não grava preferência no save.

**Arquivos:** `index.html`, `js/marco9-campaign.js`,
`js/marco9-campaign-proofs.js`, `tests/marco9-entrega.cjs` e
`tests/marco9-qualified-proofs.cjs`. Main não integrada.

**Evidência Chromium headless, semente 20261207:** na campanha
carregada pela URL, com o botão efetivamente acionado, 6/6 entregas
dirigidas no seco e na chuva nas três cidades. Zero invasões, contatos
ou salto, rota e save sintético preservados (150+ quadros já no
legado). Em Porto: desligamento seco antes da manobra retornou
cedo; desligamento em chuva após entrar na curva concluiu e
devolveu antes de desarmar, sem reserva ativa nem nova admissão.
Houve espera por prioridade e ocupação no tráfego ambiente,
mas os testes não impuseram uma fila ou cruzamento sinalizado.

```sh
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-ambiente
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-ambiente --marco9-entrega-retirada
```

**Gate em aberto:** não é aprovação de tráfego espontâneo, prioridade
de todos os cruzamentos ou FPS. Próximo: disputa e saída ocupada
deliberadas, controle manual, streaming/entrada em interior durante
a posse, missões e save em campanha, retirada/rollback e medição
renderizada antes da integração.

## 05/12 à 1h Fortaleza — saída ocupada e fila deliberada

**Base** `8bb3d36`, branch `ai/dot/marco9-expansao-campanha`.
O teste anterior observava espera ambiente, mas não impunha saída
bloqueada. Em `tests/marco9-entrega.cjs`, o cenário novo coloca
uma picape real na faixa de saída da Travessa do Mercado e outra
atrás do carro do piloto. A de trás usa a IA e a rota originais.
A picape da saída sai por aceleração e freio da física do jogo,
após seis segundos de espera confirmada, sem remoção ou mudança
instantânea de pose. A reserva precisa apontar **saída ocupada**,
o nariz do carro deve ficar antes da área do cruzamento, e o
seguidor não pode passar. Depois, o piloto precisa completar a
conversão e devolver a rota sem salto, contato, invasão ou mudança
no save sintético. Sem mudanças no controlador ou no mapa.

```sh
BSL_QA_SEED=20261203 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-saida-ocupada
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-saida-ocupada
```

**Resultado:** 4/4 no recorte isolado da campanha, duas sementes no
seco e na chuva. O seguidor ficou parado na fila por 239 quadros
no seco e 257 na chuva, sem passar pelo piloto. A picape de saída
deslocou 14,43 m / 14,51 m, sem salto; o piloto retomou e entregou
o controle nos quatro casos. Zero contatos e invasões medidos,
rota e save sintético preservados. Unidade da malha e RouteClearance
também passaram.

**Contraprova, semente 20261207, com `--marco9-entrega-ambiente`:**
0/2 entregas em 48 s simulados, embora a picape de teste tenha saído
os mesmos 14,43–14,51 m. Zero contato e invasão medidos; a fila não
passou. O rastro do controlador mostra `occupiedStops` repetido
após a saída da picape; no fim da amostragem havia outros veículos
reais na zona de conflito, incluindo uma Kombi parada na mesma
faixa de saída em ambos os climas. No seco havia também uma picape
ambiente parada na região do cruzamento; na chuva alternou com
`priorityStops`. O teste com ambiente **continua falhando**.
Isso comprova bloqueio residual com tráfego, não que o piloto
deveria atravessar a ocupação nem que uma única checagem causou a
fila. O próximo recorte deve acompanhar a Kombi e os demais veículos
até a rota e a razão original de parada, reproduzir disputa cruzada,
desatar sem cortar a fila, remover carros ou enfraquecer colisões.
Controle manual, transições, missões, save e medição nativa seguem
pendentes; main não integrada.

## 05/12 às 2h Fortaleza — rastreio do cruzamento seguinte

**Base** `fb40aa8`. O rastro do legado agora captura a velocidade
que a IA pediu, o que a fila permitiu, a decisão de preferência,
o resultado da reserva, o semáforo e o alvo da rota. Observa as
funções que já executam; não as chama de novo nem muda suas
decisões. Também registra a posição dos veículos próximos. A opção
de diagnóstico não dá aceite e não substitui as asserções do ensaio.

**Causa observada no recorte curto, semente 20261207:** a Kombi
pedia 11,5 m/s e a fila permitia 11,5 m/s, mas recebia alvo 0 da
reserva de cruzamento; não era semáforo vermelho nem preferência
lateral da própria Kombi naquele momento. O veículo de teste
tinha avançado 14,4–14,5 m e parado perto de (137,8; -24), dentro
da janela da próxima junção, em (140; -28). A espera era real.
Não flexibilizamos a ocupação nem mudamos a rota da Kombi.

Mover a picape 23 m ainda deixou outros veículos aguardando.
Com a saída antecipadamente liberada por mais de 33 m, os carros
ambientes **voltaram a circular**: a amostra aos 46 s mostra
uma picape no seco e a Kombi na chuva passando com 6,5 m/s,
sem retenção da reserva antiga. Apesar disso, o piloto não
entregou dentro da janela original de 48 s em nenhum dos dois
climas. Ainda havia tráfego cruzando/entrando na faixa de saída.

**Escoamento observado:** mantendo o mesmo cenário, depois de
liberar também a próxima junção, a semente 20261207 entregou
a direção em **52,12 s seco / 56,88 s chuva** de tempo simulado
(**11,07 s / 15,75 s** depois de a picape cruzar o limiar de
liberação). Os carros foram movidos pela física, não reposicionados.
Zero invasões, contatos ou salto, fila respeitada, rota e save
sintético preservados. A sonda longa, de até 90 s, não substitui
o resultado original de 48 s. O checkpoint muda somente teste
e documentação; a espera legítima continua obrigatória.

```sh
# Diagnóstico da cadeia curta, sem aprovação automática do resultado
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-saida-ocupada --marco9-entrega-ambiente --marco9-entrega-rastro-legado
# Aceite do escoamento após liberar fisicamente o cruzamento seguinte
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-saida-ocupada --marco9-entrega-ambiente --marco9-entrega-liberar-jusante --marco9-entrega-escoamento --marco9-entrega-rastro-legado
```

A tentativa de ampliar para a semente 20261203 **não passou**: no
seco e na chuva, a prioridade/ocupação ambiente prevaleceu sobre o
rótulo específico `exitStops`. Como a fixture usava esse rótulo
para iniciar os seis segundos, a picape não saiu em nenhum dos
dois ensaios. Sem contato ou invasão. Isso não é um teste válido
de retomada pós-liberação nessa semente e não pode ser contado
como cobertura. Próximo: separar o relógio físico da fixture
do rótulo de arbitragem, preservar a prova de espera e repetir
a matriz com tráfego antes dos demais gates. Sem integração à main.

### Reteste da fila com relógio físico independente

O teste longo não depende mais de `exitStops` para começar a espera.
Ele exige 360 quadros com o piloto parado próximo à linha, carroceria
antes da entrada e a picape estacionada ainda sobreposta à pose da
guia de saída. Registra separadamente os motivos observados, o início
do comando físico da picape, a liberação a jusante e a devolução.
Se a picape não sai ou o piloto sai antes da liberação, não há aceite.
Nenhum parâmetro do jogo, controlador ou teste isolado foi alterado.

Mesmo comando de aceite acima, com as sementes 20261203 e 20261207 e
tráfego ambiente mantido. Tempos simulados desde o começo do ensaio,
com a picape saindo fisicamente cerca de 33,4–33,5 m.

| Semente | Clima | Quadros parada/saída ocupada | Liberação | Devolução | Após liberar |
| --- | --- | ---: | ---: | ---: | ---: |
| 20261203 | seco | 360 | 20,52 s | 35,80 s | 15,28 s |
| 20261203 | chuva | 360 | 21,67 s | 36,92 s | 15,25 s |
| 20261207 | seco | 360 | 20,52 s | 31,48 s | 10,97 s |
| 20261207 | chuva | 360 | 21,67 s | 32,35 s | 10,68 s |

**4/4** no teste longo: zero contatos, invasões, ultrapassagens do
seguidor, saltos ou mudanças no save sintético. A decisão alternou
entre prioridade e ocupação durante a retenção. O controle isolado
com a semente 20261203 manteve 360 quadros rotulados `exitStops`
e passou no seco e na chuva (2/2). `lane-expansion-unit.cjs` e
`route-clearance.cjs` também passaram.

Isso valida o escoamento desta saída de Porto e não substitui a
validação de disputa cruzada nem prova o restante da campanha.
Próximos gates: disputa lateral com trajetórias físicas, transições,
jogador, missões/save, rollback e FPS nativo. Sem integração à main.

### Travessa do Mercado: preferência com trajetória transversal

Ensaio separado da picape parada. O piloto mantém a conversão real;
a segunda picape parte da faixa perpendicular da Via principal e
segue em frente pela mesma faixa que recebe a conversão. As faixas e
os conectores consecutivos precisam existir no grafo; o ensaio não
inventa uma via nem coloca a picape no meio do cruzamento. A partir da
partida, a picape usa `aiRoute` legado e a física do jogo. Observamos a
ordem das duas carrocerias, prioridade em movimento, pelo menos um
segundo de espera física enquanto a área está ocupada, saída, invasões
e contatos, sem mudar as verificações do jogo.

```sh
BSL_QA_SEED=20261203 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-preferencia
# Para a matriz com trânsito ambiente, acrescente --marco9-entrega-ambiente e repita com 20261207.
```

| Semente / cenário | Clima | Picape liberou a zona local | Piloto entrou | Resultado |
| --- | --- | ---: | ---: | --- |
| 20261203 isolado | seco | 9,07 s | 13,60 s | Devolveu sem salto |
| 20261203 isolado | chuva | 9,13 s | 13,90 s | Devolveu sem salto |
| 20261203 ambiente | seco | 9,07 s | 30,12 s | Preso na fila da saída |
| 20261203 ambiente | chuva | 9,13 s | 30,62 s | Preso na fila da saída |
| 20261207 ambiente | seco | 9,07 s | — | Parado antes de entrar (`priorityStops` na última amostra) |
| 20261207 ambiente | chuva | 9,13 s | — | Parado antes de entrar (`occupiedStops` na última amostra) |

**2/2 isolados e 0/4 aceitos com tráfego ambiente.** Nos seis
casos, o piloto esperou a picape liberar a zona local. Isso não
significa que ela nem os demais carros tenham deixado livre a faixa
mais à frente. Sem contatos, invasões, mudança no save de teste ou
mudança em produção. A janela de observação com ambiente foi de 48 s;
nenhuma causa comum para os quatro casos foi confirmada.

Uma versão exploratória que usava perfil de rota não local com
ponto terminal de parada fazia a própria picape voltar em direção
à travessa. O recorte final usa perfil de rua local, conserva a
trajetória física e acompanha o ator até dez segundos depois da
devolução no ensaio isolado, sem esconder pós-manobra.

Próximo: rastrear atores a jusante e as razões de parada dos dois
grupos (antes da entrada e na fila da saída). Depois reproduzir a
liberação completa sem retirar veículos nem alterar prioridade.
O ensaio anterior de escoamento continua válido no seu recorte;
nenhum resultado autoriza integrar à main.

### Rastro da fila na disputa de preferência

O mesmo ensaio de preferência aceita `--marco9-entrega-rastro-legado`
com tráfego ambiente. O rastro registra a decisão efetiva sem chamar
a arbitragem duas vezes: alvo de velocidade, fila, semáforo,
reserva, vizinhança e candidatos cuja distância coincide com a
distância real da fila. Para o piloto, a distância registrada é a
da consulta direta; o controlador também pode frear pela projeção da
carroceria na guia. O ensaio continua falhando se não completar a
devolução; o rastro não transforma contraprova em aceite.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-preferencia --marco9-entrega-ambiente --marco9-entrega-rastro-legado
done
```

Na amostra de **46,02 s**, semente 20261203, os dois veículos
se reconhecem mutuamente na fila: o piloto mede 1,66 m (seco) e
2,51 m (chuva) até a picape; a picape, já virada no sentido oposto,
mede 1,72 m e 2,59 m até o piloto. Ambos pararam. Na semente
20261207, o piloto ainda está antes da entrada; a moto do ambiente
oscila entre esperar a picape e a reserva da junção seguinte
(140, −28). Por exemplo, na chuva tinha caminho de fila para
11,5 m/s, mas a reserva resultou em alvo 0 enquanto a picape e
um esportivo ocupavam a caixa da junção. Isso explica a retenção
nessas amostras, não a origem da volta da picape.

**Origem da volta confirmada nos quatro casos.** Aos 25,35 s
(seco) e 25,50 s (chuva), a recuperação legada `tr2Restart`
é chamada com a picape parada no alvo final intencional
(`stop: true`, perto de z = −20,5). O contador de imobilidade
chega a 11 s, e a recuperação muda o índice de 1 para 0, cujo
alvo está no cruzamento (z = −51). A picape então volta na
direção do piloto ou da moto. Esse comportamento da rota
sintética curta contamina o diagnóstico da expansão: a
diferença entre o ensaio isolado e o ambiente não é, por si,
prova de impasse espontâneo no controlador novo.

As 96 amostras de pose, estação e razão (quatro casos, 24 por
caso) e os contadores da picape coincidem com o ensaio sem
instrumentação. Ambos os comandos rastreados mantiveram saída
1 (0/4 aceitos); sem invasão, contato ou alteração no save.
As verificações unitárias de rota e área passaram. Só QA e
documentação mudaram.

Próxima contraprova: seguir uma rota legal contínua ou um NPC
ambiente já em circulação, sem parada final artificial na
amostra e sem desativar a recuperação, retirar atores ou
afrouxar as asserções. Confirmar seco e chuva nas duas sementes
antes de atribuir qualquer fila remanescente ao piloto.

### Contraprova com rota contínua

A flag adicional `--marco9-entrega-preferencia-continua` mantém
a mesma aproximação e o mesmo instante de partida, mas troca o fim
artificial por 211,6 m de faixa contínua da Via principal, derivados
de cinco faixas e das quatro conexões no grafo. Nenhuma parada
terminal fica dentro da janela de 48 s. A prova exige que a picape
não volte o índice de rota, atravesse a zona local e libere também
o cruzamento seguinte (traseira ao menos 36 m adiante). A recuperação
legada, o tráfego ambiente, os sinais e as verificações de carroceria
continuam ativos. A variante curta original permanece reproduzível.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-preferencia --marco9-entrega-preferencia-continua --marco9-entrega-ambiente --marco9-entrega-rastro-legado
done
```

| Semente com ambiente | Clima | Traseira liberou a zona local | Traseira a 36 m | Entrada do piloto |
| --- | --- | ---: | ---: | ---: |
| 20261203 | seco | 9,07 s | 16,03 s | 23,93 s |
| 20261203 | chuva | 9,13 s | 16,12 s | 24,27 s |
| 20261207 | seco | 9,07 s | 16,03 s | 31,03 s |
| 20261207 | chuva | 9,13 s | 16,12 s | 31,43 s |

**4/4 com ambiente**, em duas sementes, e **2/2 isolados**, seco
e chuva. Houve espera física antes da entrada, devolução sem salto,
nenhum reinício da rota da picape nos quatro rastros, nenhum contato,
invasão ou alteração no save. O piloto foi observado por mais 10 s
após a devolução. Verificações unitárias de rota e área passaram.
Essa contraprova explica o resultado anterior deste recorte, não
garante passagem em toda a cidade. Nenhum controlador mudou.

Próximos gates: transições de cidade e de interior com posse ativa,
jogador, missões/save, rollback e FPS no hardware. Main intacta.

### Viagem e interiores durante a curva

A viagem real entre cidades muda a região ativa, mas mantém os
veículos da cidade de origem na simulação. A entrada real em um
interior também não interrompe a atualização do trânsito. O piloto
não deve entregar um carro ainda na curva ao índice antigo da rota
só porque o jogador mudou de lugar.

A opção experimental passa a separar admissão e condução: admite
somente na cidade ativa e ao ar livre. Uma sessão já iniciada pode
devolver antes da curva se houver um próximo ponto compatível; se
a curva já começou, mantém a guia e devolve na primeira janela de
retomada segura. O ator realmente removido, alterado ou fora da
sua região continua invalidando a sessão. Nenhuma pose é reposicionada
pela transição do controlador.

```sh
BSL_QA_SEED=20261203 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-transicao
```

O teste aciona `travelTo` e `enterInterior` / `exitInterior` do
jogo, com piloto comprovadamente entre a entrada e a saída da
curva, e espera o término do fade. A lógica da viagem e da porta,
a chegada a pé, a rota original, a história, a carteira e o save
sintético são observados sem criar uma viagem ou um interior falso.

**Antes: 0/4.** Na viagem Porto → Vila, o primeiro quadro
descartava a sessão no meio da curva e voltava ao índice de
aproximação. Na casa da Dona Marta, o trânsito legado guiava o
carro enquanto o piloto ainda dizia que tinha posse. Os dois
comportamentos ocorreram no seco e na chuva.

**Depois: 4/4.** Porto → Vila devolveu na rota original em
aproximadamente 3,02 s (seco) e 3,72 s (chuva) após o fade;
na casa da Dona Marta, 3,65 s e 4,47 s. Não houve comando
legado prematuro, salto, invasão, contato ou nova admissão no
interior. A chegada e a saída pela porta conservaram o ponto
previsto; jogador, história, carteira e bytes do save de teste
permaneceram válidos. As transições foram ensaiadas isolando o
tráfego na cidade de origem, não como passe livre com fila
pesada ou cobertura de toda missão com entrada de interior.

Regressões: 6/6 devoluções de campanha com tráfego nas três
cidades (20261207, os dois climas), 2/2 retiradas voluntárias
em Porto (20261203) e testes unitários de rota/área passaram.
Ainda faltam reaquisição dirigida depois da viagem e do retorno
à rua, entrada manual, missão ativa/save, rollback e FPS no
hardware. A correção está somente na branch de expansão.

### Nova admissão depois da viagem ou volta à rua

`--marco9-entrega-readmissao` estende a prova de transição.
O primeiro NPC precisa devolver a direção antes de o segundo
assumir o mesmo controlador. Para viagem, o segundo é um NPC de
Vila com o itinerário nativo; quando não está em posse ainda, o
ensaio o prepara num ponto elegível da própria rota. Para a
casa da Dona Marta, um segundo ator do mesmo perfil usa o
itinerário aprovado. Ele permanece elegível por oito quadros
dentro do interior sem nova admissão, e só pode assumir após
a porta devolver o jogador à rua. Nenhum ator recebe mudança
de pose após começar a parte observada.

```sh
BSL_QA_SEED=20261203 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-transicao --marco9-entrega-readmissao
```

**8/8** nas sementes 20261203 e 20261207, no seco e na chuva.
Nas quatro viagens Porto → Vila, o segundo carro foi admitido
na cidade de destino e devolveu na mesma rota sem salto. Nos
quatro retornos da casa da Dona Marta, o candidato comprovadamente
elegível não foi admitido enquanto Lucas estava dentro; assumiu
no primeiro quadro observado após sair. Nenhuma colisão, invasão,
mudança no save ou sobreposição de posses. Unitários de rota/área
passaram. Só testes e documentação mudaram.

O recorte é dirigido, com isolamento na origem: não é uma prova
de saturação urbana, de controle manual, de missão ativa nem de
desempenho. Próximos gates: entrada manual e teclado, inclusive
se o jogador selecionar o carro em posse; depois missão/save,
rollback e FPS nativo. Main intacta.

### Controle manual com o piloto da campanha ativo

O teste abre a campanha pelo botão **Continuar**, arma o piloto
pela interface real e espera o NPC do Mercado entrar na curva.
Com os quadros avançados deterministicamente, o Playwright usa
`F` para entrar, `W` para acelerar, `A` para esterçar,
`S` + Espaço para frear e `F` para sair. O observador chama
a física original e verifica os comandos recebidos por ela,
deslocamento, mudança de ângulo, frenagem e teclas soltas.

A primeira variante entra num carro de apoio estacionado longe
do cruzamento; o NPC continua sob controle e devolve à rota
original sem salto. A segunda entra no próprio NPC já no meio
da curva: sua posse deve ser descartada na primeira atualização
do tráfego depois de `F`, sem entrega automática durante a
direção manual nem readmissão depois que Lucas estaciona e sai.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-teclado
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-teclado --marco9-entrega-mesmo-carro
done
```

**8/8** em Porto: duas sementes, dois climas e as duas
variantes, com tráfego isolado neste recorte. No mesmo carro,
a posse caiu na primeira atualização após a entrada, os
comandos manuais moveram o carro e não houve readmissão.
No outro, o NPC manteve a posse durante o ensaio de teclado
e devolveu o itinerário sem salto. Não houve contato,
invasão, alteração do save sintético ou mudança em história,
carteira e referência de missão. A frenagem zerou a velocidade;
o maior deslocamento medido em um quadro foi de 0,137 m.

A seleção do NPC, o carro de apoio e a posição inicial de
Lucas são fixtures; o teclado e a física são reais. O recorte
não substitui missão ativa com temporizador/objetivo, gravação e
recarga de campanha, rollback ou medição de FPS nativo. As
rotas e o código de produção permanecem intactos; não integrar
ainda.

### Missão ativa da Cida e gravação/recarga da campanha

O ensaio parte de um save sintético com progresso de história,
a Corrida de Rua já concluída e um carro próprio com melhoria
de motor. Aciona o início oficial da missão da Cida e executa
sua atualização real junto com a do trânsito. Com o NPC do
Mercado já na curva, verifica o objetivo e o cronômetro de
embarque, o passageiro no carro, a troca de objetivo, o
desembarque e o pagamento de uma corrida conforme o temporizador.
O carro de Lucas é posicionado perto da origem e do destino
como fixture; não se simula todo o percurso do táxi. O NPC do
piloto não é reposicionado após começar o trecho observado.

Salva pelo botão visível **Salvar jogo** e depois recarrega
o navegador e clica em **Continuar**, primeiro com a URL
experimental (piloto desarmado) e depois sem ela. Compara
os bytes do save e os valores restaurados em jogo: saldo,
história, cidade, progresso, missão secundária concluída e
carro próprio, incluindo pintura e motor. A corrida da Cida
ainda ativa não é retomada ao carregar, conforme a regra
existente do jogo; ela não faz parte do formato do save.
A configuração e a posse do piloto também não são restauradas.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-missao-save
done
```

**4/4** em Porto: duas sementes, seco e chuva, trânsito
isolado. Foram creditados 570 e 602, conforme a semente e
o tempo disponível; o saldo reapareceu intacto nas duas
formas de continuar (oito recargas). O NPC manteve a posse
durante o embarque e o desembarque e depois devolveu na
rota original, sem salto, invasão ou contato. O primeiro
rascunho de teste omitia os valores padrão dos acessórios
no save de preparo; a versão final usa a estrutura de um
save de campanha e compara o carro completo na recarga.
Regressão de direção assumindo o carro do piloto: 2/2.
Unitários de faixa e área livre passaram.

O recorte valida uma corrida dentro da missão, não a
conclusão das três corridas nem a cobertura das demais
missões. Somente teste e documentação mudaram; ainda faltam
rollback do controlador, FPS nativo e cobertura de campanha
para liberar a main.

### Retorno ao trânsito legado

O teste pareia a URL padrão, a URL experimental nunca
ativada e a experimental armada e desarmada pelo botão
antes da simulação. Executa seis segundos a 60 Hz por
cidade/clima, com a população normal e Lucas na chegada
daquela cidade. A cada segundo compara assinaturas SHA-256
das posições, direções, velocidades, estados de rota,
semáforo, save e dados básicos da campanha. Exige veículos
locais em movimento, não só igualdade num quadro congelado.
A campanha padrão nunca carrega o piloto; a variante
desarmada após uso da interface carrega o código, mas
não registra nenhum quadro de posse ou pedido ativo.

A retirada em Porto tem duas variantes no mesmo recorte
do Mercado: clique no botão antes da entrada e clique
durante a curva. Ambos os climas executam os dois casos.
No primeiro, o NPC volta à aproximação da rota antiga;
no segundo, termina a curva antes de devolver. Em cada
caso, a verificação exige pelo menos 150 quadros depois da
devolução, movimento legado observado e nenhuma nova posse.
A amostra de segurança usa a carroceria e colisores
existentes, sem mudar o controlador.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-rollback
  for ponto in antes curva; do
    BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha --marco9-entrega-retirada --marco9-entrega-retirada-$ponto
  done
done
```

**Retirada ativa: 8/8** no seco e na chuva, duas sementes
e dois pontos de desligamento. Após a entrega, o legado
moveu o NPC entre 11,1 e 15,4 m em 151 quadros, sem salto,
contato, invasão, reaquisição ou alteração do save. Unitários
de rota e de área livre passaram.

**Equivalência desarmada: 24/24 comparações** com a URL padrão
(2 sementes × 3 cidades × 2 climas × 2 maneiras de ficar
desarmado). Em 57 veículos, houve movimento local nos seis
cenários de ambas as sementes; todas as assinaturas batem e
nenhuma posse foi aberta. É uma comparação de simulação
sem render, não uma medição de FPS nem uma certificação do
novo controlador ativo em toda a malha. Só QA e documentação
mudaram. Antes da main faltam medir no hardware alvo e
delimitar a cobertura efetiva da campanha.

### Auditoria de admissões espontâneas na campanha

Os ensaios dirigidos anteriores mostram que o controlador pode
fazer a curva nos três perfis cadastrados quando o carro chega à
aproximação certa. Este teste mede uma pergunta diferente: o
tráfego do jogo chega sozinho a essas condições?

Cada cenário abre **Continuar** com a cidade correspondente no
save de teste, ativa a opção pelo painel e avança a simulação da
campanha por 30 segundos a 60 Hz, com a pista seca ou molhada.
Não posiciona NPCs, não injeta itinerários e não cria nem remove
veículos pela fixture. O inventário inicial lê as conversões
previstas nos itinerários reais, sem modificar o índice do ator.
Durante a simulação, o observador conta os motivos registrados
na admissão e registra posses, devoluções e amostras de segurança
dos veículos controlados. O JSON inclui aproximações e perfis
observados, sem publicar o save ou as poses de todos os atores.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-natural
done
```

Rodada headless, sem render: não mede FPS. A janela de 30 s
e Lucas parado no ponto de retorno da campanha não representam
toda a circulação, viagens ou densidades possíveis.

**Resultado em 12 cenários:** 10 admissões espontâneas, seis
devoluções dentro da janela e quatro ainda em posse aos 30 s.
As seis devoluções foram para a rota original, sem salto.
Não houve contato, invasão, salto de pose ou alteração de save
nos trechos observados sob posse. Nenhum ator recebeu liberação
por invalidação. Unitários de faixa/área passaram.

| Cidade | Seco (2 sementes) | Chuva (2 sementes) |
| --- | --- | --- |
| Porto Dourado | 2 admissões e devoluções; entrega entre 9,98 e 14,47 s | 2 admissões e devoluções; entrega entre 15,87 e 17,38 s |
| Vila Aurora | 2 admissões e devoluções; entrega aos 28,10 s | 2 admissões aos 19,22 s; ainda em posse no corte |
| São Bento do Sertão | 2 admissões aos 21,48 s; ainda em posse no corte | 0 admissões; a picape permaneceu no legado |

O inventário inicial mostrou 10 combinações conectadas
conversão/perfil em Porto, cinco em Vila e duas em São Bento;
somente uma por cidade consta do cadastro aprovado. Em São Bento
sob chuva, o itinerário e perfil certos apareceram: em cada
semente houve 108 checagens com a assinatura aprovada e
reconstrução da curva aceita, mas todas foram recusadas no
encaixe de entrada (`Marco9Return.bindExisting`). São checagens
repetidas, não 108 veículos. Não é falta de cadastro, e não
se deve aliviar os critérios de encaixe para forçar o ingresso.
A sonda deve estender a janela para Vila/chuvoso e São Bento
e comparar posição, rumo e corredor da aproximação original,
sem mover a picape nem alterar a aderência. A máquina-alvo
estava indisponível; ainda falta medir FPS com render real.
Só QA e documentação mudaram. Main intacta.

### Janela de 60 s e rastreio do encaixe

O teste volta aos saves de Vila e São Bento, sem preparar
posições, itinerários ou veículos. Na resposta JavaScript
servida apenas no navegador de QA, a sonda registra o ramo
real de `bindExisting` que recusou o veículo e as medidas
da aproximação; não altera nenhum predicado, a qualificação,
o controlador distribuído ou as decisões de trânsito. Por
exemplo, distingue uma distância de frenagem insuficiente
de desvio lateral, alvo, rumo ou posição fora da pista.
Há também um rastro por segundo quando o piloto tem posse.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=vila,sertao BSL_QA_SECONDS=60 BSL_QA_BIND_TRACE=1 node tests/player-feedback.cjs --marco9-natural
done
```

**Vila:** quatro devoluções completas nas duas sementes;
28,10 s no seco e 30,17 s na chuva. O corte anterior aos
30 s é que não mostrava a devolução molhada. **São Bento no
seco:** duas devoluções completas aos 30,53 s. Nos seis
percursos concluídos, o veículo voltou à mesma rota sem
salto, colisão, invasão ou mudança de save.

**São Bento na chuva:** nas duas sementes, a mesma picape
ainda estava parada sob o legado no fim de 60 s. Em cada
uma, as 333 recusas do encaixe acusaram **só** distância
maior que a janela máxima de 28 m. Ainda faltavam entre
55,04 e 60,70 m para a entrada; a picape parou por volta de
18,68 s em x=123,84, z=-6001,45 (índice 44), com faixa,
rumo, alvo e frenagem dentro das exigências. No seco passou
por esse ponto e foi admitida aos 21,48 s a 27,16 m da
entrada, com 7,48 m/s e 17,00 m de espaço mínimo de
frenagem. É uma parada a montante no **legado**, não
evidência de que o piloto molhado precise de tolerâncias
mais frouxas. As contagens são checagens repetidas da
mesma picape, não veículos distintos; aprovar a assinatura
não é sinônimo de invocar o encaixe após a devolução.

Próximo: observar a ordem real de decisões do legado no
ponto de parada (fila, preferência, reserva, piso ou
colisão) e identificar o primeiro limitante sem alterar
rota, aderência, atores ou limiares. Nada mudou em
produção. Estes testes não medem FPS nativo nem liberam
a main.

### São Bento: a segunda picape limita a fila antes do piloto

Reprodução de 35 s no mesmo cenário natural, com duas
sementes. `BSL_QA_LEGACY_TRACE=1` registra de 15 a 32 s
a decisão original de fila para os veículos de rota nativa
com prova cadastrada. O rastro registra o ator que forneceu
o menor vão, sem executar a lógica de fila, preferência,
reserva ou colisão uma segunda vez. A instrumentação da
projeção vive só na resposta HTTP do teste.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=35 BSL_QA_BIND_TRACE=1 BSL_QA_LEGACY_TRACE=1 node tests/player-feedback.cjs --marco9-natural
done
```

- **Seco:** 2/2 devoluções aos 30,53 s, com posse desde
  21,48 s; a picape não recebeu alvo abaixo de 0,25 m/s na
  janela amostrada. Zero contato, invasão, salto ou mudança
  de save sob posse.
- **Chuva:** 0/2 admissões. Em cada semente, 806 quadros
  entre 18,58 e 32 s mostram o mesmo limitante: uma segunda
  picape de rota, parada em x=117,10 z=-6002,56, no
  índice 1 e mirando x=135 z=-6000. A picape do piloto
  pede 7,6 m/s, mas mede 2,86065 m de vão. O cálculo
  legado `(vão - 2,6) × 0,95` fornece 0,24761 m/s;
  com velocidade abaixo de 0,6 m/s, `driveTraffic` mantém
  o freio. Nem o semáforo, nem o limitador do ônibus, nem
  a lombada reduzem esse alvo. `resolveCar` não corrigiu
  posição ou velocidade da picape rastreada nesses quadros.
  Os 57 veículos foram preservados. A amostra direta de
  frenagem aos 18,58 s antecede a identificação anterior
  feita na cadência de tentativas do encaixe (~18,68 s).
- **Próximo:** seguir a segunda picape desde a inicialização,
  verificar a origem da rota, seu primeiro alvo, sentido,
  espaço para manobra, restrição de pista e eventual segundo
  ator da fila. O alvo coincide com o ponto 1 do circuito
  antigo de São Bento, mas esta sonda ainda não registrou
  por que o veículo ficou parado. Não diminuir a folga ou
  a velocidade de corte do freio para empurrar a fila.
  Manter os atores e colisores, sem mudar `main` ou aprovar
  a campanha com base nesta análise. FPS nativo pendente.

### Origem do bloqueio: retorno improvisado no circuito antigo

`BSL_QA_LEGACY_STARTUP=1` amplia a sonda para o primeiro
quadro até 32 s. Identifica os carros do circuito antigo
pela referência `v.route===MAPS[map].route`, e não por
posição, modelo ou número do veículo. Durante a chamada
original de direção, registra qual regra de `trafficCanMove`
rejeitou o movimento; não altera nem repete a verificação.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=35 BSL_QA_BIND_TRACE=1 BSL_QA_LEGACY_STARTUP=1 node tests/player-feedback.cjs --marco9-natural
done
```

A picape que trava a fila é a do circuito antigo de
`spawnSertaoLife`. Ela nasce em (120; -5997,8) a 0 m/s,
com a carroceria dentro da pista, mas apontada cerca de
**172°** fora da direção do primeiro alvo (135; -6000).
O Fusca do lado oeste nasce com o mesmo erro angular.

- **Chuva:** a picape antiga tenta fazer a volta inicial.
  Aos 1,78 s, ainda antes de atingir o primeiro alvo, o
  movimento pedido colocaria um ponto da carroceria fora
  da via. A proteção de pista bloqueia o passo e zera a
  velocidade, embora a fila permita 5 m/s. A picape fica
  oblíqua em (117,10; -6002,56), limitando a fila da picape
  local **16,8 s depois**, conforme a sonda anterior.
- **Seco:** a picape antiga chega a avançar o índice do
  primeiro alvo, mas ao tentar voltar para a faixa oposta
  também toca o limite analisado pela proteção (~4,55 s).
  Para mais ao leste e do outro lado (133,90; -5996,61),
  por isso a picape local consegue passar e completar o
  piloto. O Fusca antigo também encontra a proteção de
  pista nos dois climas. Só alinhar o rumo inicial **não
  está validado** como solução para os retornos.
- **Próximo:** testar, isoladamente, nascimento tangente
  à primeira faixa e um itinerário de retorno conectado,
  com geometria que caiba nos dois sentidos. A malha já tem
  um ciclo leste via Estrada do Riacho e Estrada da Fazenda,
  e outro a oeste via Rua do Açude e Acesso ao Cruzeiro.
  Verificar direção legal, carroceria, tráfego que já existe
  e escoamento dos dois atores; não remover veículos, mudar
  colisores ou afrouxar verificações. Preservar os percursos
  usuais de aplicativo/polícia que reutilizam o circuito
  de mapa até validá-los separadamente.

Nenhuma mudança em código de produção. A campanha piloto
continuou 2/2 no seco e 0/2 na chuva; a main e os saves
ficaram intactos. FPS nativo e cobertura ainda pendentes.

### Contraprova: corrigir só o rumo inicial não resolve

A flag `BSL_QA_LEGACY_ALIGN=1` muda só o rumo ao nascer
da picape e do Fusca do circuito antigo: calcula-o a
partir do próximo ponto. Tipos, posições, próximos alvos,
itinerário, colisores e regras continuam iguais. O arquivo
`js/sertao.js` no repositório não muda; o teste serve a
variante pelo navegador de QA e verifica alinhamento e
amostras de pista no quadro inicial.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=35 BSL_QA_BIND_TRACE=1 BSL_QA_LEGACY_ALIGN=1 node tests/player-feedback.cjs --marco9-natural
done
```

| Circuito | Seco | Chuva |
| --- | --- | --- |
| Legado original | Piloto devolveu 2/2; a outra picape travou fora da aproximação | 0/2; a outra picape travou no primeiro alvo |
| Mesmo circuito, rumo inicial alinhado | 0/2 | 0/2 |

Nos dois climas, os dois carros antigos chegam ao
retorno e são barrados pelo mesmo limite de pista, com
velocidade-alvo de 5 m/s na primeira recusa. A primeira
recusa da picape muda para o **índice 2** (2,78 s no seco,
3,25 s na chuva); a do Fusca ocorre no **índice 5**
(3,15 s no seco, 3,58 s na chuva). A picape antiga para
agora junto à junção com o Riacho, no lado sul da Matriz:
(134,42; -6002,87) no seco e (135,18; -6003,69) na
chuva. Em ambos, a picape local para mais cedo no caminho
(índice 35, aos 14,25–14,28 s) com o mesmo ator à frente.
Nenhuma chegou a invocar o encaixe da conversão cadastrada
nessa variante. Os 57 veículos e o save do teste se
mantiveram. Não houve posse do piloto na variante; isso
não é uma validação de segurança do controlador.

**Conclusão:** rejeitar o ajuste isolado de rumo como
correção. O retorno de dois pontos continua inadequado
e desloca o bloqueio para a aproximação anterior.
Próximo recorte: construir e testar uma volta conectada
e tangente pela malha, não forçar passagem nem mexer no
limiar. A inicialização chama `spawnMapLife` antes de
`ruasTraffic`; construir o grafo uma única vez ou separar
o planejamento da atribuição de rota. Chamar `ruasGraph`
duas vezes insere vias do esqueleto de Porto outra vez.
Preservar `MAPS.sertao.route` para consumidores de
missão, polícia e aplicativo fora desta prova.

Nenhuma alteração de produção ou integração à main.

### Contraprova com ciclos conectados: o leste voltou a fluir

`BSL_QA_AMBIENT_CYCLE=1` instala uma variante **só no
navegador de QA**. Constrói o grafo uma vez, no início da
vida de São Bento, e calcula um arco de partida legal
a partir do percurso original. Busca o retorno pelos
arcos reais sem reutilizar o arco de saída, usa
`ruaTrafficLoop` e escolhe o ponto livre mais próximo
da posição original no trecho tangente (máximo de 6 m).
Não reposiciona veículos depois da partida nem altera
`MAPS.sertao.route`, física, mapa ou colisores.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=70 BSL_QA_BIND_TRACE=1 BSL_QA_AMBIENT_CYCLE=1 node tests/player-feedback.cjs --marco9-natural
done
```

| Veículo e ciclo | Seco em 70 s | Chuva em 70 s |
| --- | --- | --- |
| Picape: Matriz → Riacho → Fazenda | 446,38–449,20 m, 2 passagens pelo fim do itinerário | 446,44–446,76 m, 2 passagens |
| Fusca: Matriz → Açude (mão única) → Acesso ao Cruzeiro | 337,10 m, 3 passagens pelo fim | 66,21 m, nenhuma passagem |

- **Conversão do piloto:** a picape local já existente
  voltou a completar a conversão nas duas sementes, no seco e na chuva (4/4):
  30,25 s e 32,55 s, respectivamente. Sem salto, contato,
  invasão ou alteração do save sob posse. A passagem
  temporária da picape do outro sentido no Riacho causou
  espera de menos de 0,3 s da picape local, seguida de
  avanço; não foi preciso reduzir a folga.
- **Dois carros do circuito substituído:** 4.200 quadros
  por ator e caso, zero amostras da carroceria fora da
  pista, de sobreposição entre carros acima do limiar ou
  de colisão estática. Maior avanço por quadro de 0,150 m.
  A frota de 57 veículos foi preservada; os pontos
  iniciais são (120; -5998,55) e (-121,76; -6001,45).
- **Oeste na chuva ainda não aprovado:** o Fusca parou
  no Açude já na transição para o Acesso, em
  (-115,68; -6038,15), por cerca de 55,4 s da janela.
  A sonda mediu alvo de 3,5 m/s, fila zerada pela
  projeção de um carro popular que já circulava no
  mesmo retorno e estava parado no outro lado da curva.
  Não houve bloqueio de pista nesse quadro para o
  Fusca; ainda falta saber por que o carro à frente
  parou e se o espaço à frente está de fato livre.
- **Gate:** não integrar a variante. Testar o escoamento
  conjunto no oeste, com rastreamento dos dois carros,
  sem alterar suas posições ou remover o carro à frente.
  Separar fila legítima de projeção indevida e preservar
  a proteção de carroceria. Depois revalidar as duas
  voltas, o piloto nas três cidades e FPS no hardware.

Só QA e documentação. Nenhuma alteração na main.

### Oeste: a fila é consequência da curva, não o primeiro defeito

`BSL_QA_AMBIENT_PEERS=1` amplia a variante de ciclos
conectados com uma sonda dos veículos que já compartilham
as mesmas transições de arcos dirigidos. Seleção por
proveniência da malha, não por ID, posição ou modelo.
A sonda acompanha também o popular do oeste desde o
nascimento e mede a carroceria completa de todos os
atores selecionados. Registra a preferência e os testes
de avanço lento quando eles realmente ocorrem, sem
chamar a decisão de tráfego outra vez.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=38 BSL_QA_BIND_TRACE=1 BSL_QA_AMBIENT_PEERS=1 node tests/player-feedback.cjs --marco9-natural
done
```

- **Primeiro evento na chuva, 7,45 s:** o popular
  existente tenta sair do Açude para o Acesso ao
  Cruzeiro. A fila permite os 3,5 m/s pedidos e
  ninguém tem preferência naquele quadro. O carro
  aponta 1,546 rad (~88,6°) fora da direção do próximo
  ponto e o primeiro passo negado ameaça sair da
  pista. o controlador zera a velocidade. A mesma regra
  nega 1.695 passos na janela; não é retirada pelo
  modo de teste.
- **Efeito na fila, 14,60 s:** o Fusca já está na mesma
  conversão. A projeção do popular parado zera seu
  alvo de 3,5 m/s por 1.405 quadros até o fim. Depois
  de parado, o popular cede a passagem em alguns quadros
  mas essas cessões não explicam sua primeira parada. Nada
  indica que simplesmente liberar o Fusca seja
  seguro; não houve contato entre os dois.
- **Contorno completo:** na chuva, o popular esteve
  com parte da carroceria fora da pista em 1.845 de
  2.280 quadros, mesmo com a guarda legada rejeitando
  novos passos. Fusca e picape convertidos ficaram
  dentro da pista. No seco, os três veículos passaram
  e terminaram sem invasão, sobreposição ou colisão
  estática amostrada.
- **Piloto do leste:** 4/4 devoluções, mesmas janelas
  de 30,25 s e 32,55 s, sem salto, contato, invasão
  ou alteração no save durante a posse.

**Próxima comparação:** corrigir a ligação entre as
tangentes de chegada do Açude e saída do Acesso,
medindo área varrida da carroceria, curva e retomada.
Provar que o popular e o Fusca passam mantendo a
mão única, ordem, ocupação e proteção de pista,
sem tratar o limite da guarda legada como critério
de aprovação. Nenhuma alteração de produção ou na main.

### Tangentes com os mesmos pontos de corte: ajuste rejeitado

`BSL_QA_AMBIENT_TANGENT=1` acrescenta ao ensaio anterior
uma busca geométrica de Béziers, usando as tangentes
locais no trecho de mão única e na saída. Mantém os dois
pontos de corte da curva anterior, o mapa e a física.
Das 64 combinações de braços, todas passaram a triagem
estática sob o retângulo de 4,8 × 2,1 m amostrado em 49
poses (e verificação de colisores); a de menor curvatura
máxima tinha 2,34 m de comprimento e curvatura máxima
amostrada de 1,615 m⁻¹, equivalente a raio local de 0,62 m.
Esse raio reduzido explica por que passar na triagem
espacial não basta, embora não seja a única métrica de
dirigibilidade da simulação.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=38 BSL_QA_BIND_TRACE=1 BSL_QA_AMBIENT_TANGENT=1 node tests/player-feedback.cjs --marco9-natural
done
```

| Em 38 s | Seco | Chuva |
| --- | --- | --- |
| Popular, oeste | 132,94 m, 1 passagem pelo fim; 43 quadros fora | 135,56 m, 1 passagem; 49 quadros fora |
| Fusca, oeste | 78,02 m, nenhuma passagem; 1.232 quadros fora | 81,85 m, nenhuma passagem; 1.122 quadros fora |

O popular avançou mais no molhado que na variante
anterior, mas a troca piorou o seco e deixou o Fusca
parado na saída do Acesso, perto de z=-6027,5. A proteção
rejeitou o movimento a partir de 17,60 s (seco) ou
19,45 s (chuva), apesar de alvo de 4,5 m/s. Sem colisão
observada nos três atores aferidos, o que não compensa
a invasão da carroceria. No leste, a picape e o piloto
mantiveram a progressão; piloto 4/4 a 30,25/32,55 s e
sem alteração de save. Os 57 veículos foram preservados.

**Decisão:** não usar a variante no jogo. Estender a
janela de corte antes e depois da junção, procurar um
raio praticável e verificar a continuidade da direção
na reta de saída, com a primitiva de passo vigente.
Exigir zero invasão e voltas reais do popular e do
Fusca no seco e no molhado. Se o piso não acomodar
a manobra, avaliar ajuste local permitido ou rota
alternativa conectada, sem remover proteção ou atores.
FPS nativo e demais condições de integração pendentes.

### 05/12, 20h de Fortaleza — janelas independentes na curva do Açude

**Objetivo.** Verificar se a conexão Açude → Acesso ao Cruzeiro
comporta uma curva dirigível sem alterar pista, colisores,
mão única, atores, comportamento de fila ou pontos do leste.
A tangente curta do checkpoint anterior não sustentou a
saída; a variante desta rodada muda apenas a geometria
efêmera da rota servida pela sonda.

**Método.** A sonda de QA mede distâncias ao longo das
faixas, não entre extremos, e varre independentemente os
cortes de entrada e saída em 5,5, 7, 9, 11, 14 e 17 m.
Preserva ao menos 8 m úteis no trecho não recortado.
Para cada par, testa 64 combinações de braços cúbicos
tangentes, amostra a curvatura e o retângulo de 4,8 ×
2,1 m e consulta os colisores existentes. Entre 2.304
curvas, 2.260 passaram a triagem espacial, mas apenas
nove atingiram também o raio local amostrado de 4 m.
Essas nove vieram de cortes 14/17 m (três) e 17/17 m
(seis). A de maior raio local mínimo, 4,61 m (17/17 m),
tem 13,24 m e 11 alvos reamostrados. Esse raio é um
filtro da busca, não uma aprovação da física.
O índice de cada trecho foi recalculado pela metadata
da rota, sem alterar posições diretamente durante o teste.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=38 BSL_QA_BIND_TRACE=1 BSL_QA_AMBIENT_WINDOWS=1 node tests/player-feedback.cjs --marco9-natural
done
node tests/lane-expansion-unit.cjs && node tests/route-clearance.cjs
```

Fonte: artefatos locais `marco9-natural-<seed>-38s-sertao-encaixe-legado-partida-ciclo-vizinhos-janelas.json`.
Os valores abaixo são distância percorrida / passagens pelo
fim da rota / quadros com envelope completo fora da pista.
Passar pelo fim da rota é um marcador de circulação; a
primeira passagem de um carro que começa no meio do percurso
não equivale, sozinha, a uma volta completa.

| Semente | Piso | Fusca, oeste | Popular, oeste | Piloto leste |
| --- | --- | --- | --- | --- |
| 20261203 | Seco | 176,19 m / 2 / 9 | 171,72 m / 2 / 9 | devolução aos 30,25 s |
| 20261203 | Chuva | 173,34 m / 1 / 8 | 170,16 m / 2 / 10 | devolução aos 32,55 s |
| 20261207 | Seco | 176,19 m / 2 / 9 | 171,72 m / 2 / 9 | devolução aos 30,25 s |
| 20261207 | Chuva | 173,34 m / 1 / 8 | 170,16 m / 2 / 10 | devolução aos 32,55 s |

Sem repetição do travamento prolongado nestas janelas:
até dois quadros consecutivos sem deslocamento significativo
no oeste (critério da sonda: <0,002 m por quadro). Nenhum
contato veículo/colisor nos três atores aferidos. Piloto
do leste 4/4 com a mesma rota, zero invasão e sem salto;
57 veículos preservados e saves idênticos.

**Falha remanescente.** Projeção dos estados gravados
após a resolução, com as dimensões dos atores, reproduziu
todos os quadros da tabela. As invasões coincidem com
dois alvos da curva próximos à entrada no Acesso
(aprox. x=-118,22/z=-6026,33 e x=-117,44/z=-6025,42).
O envelope chegou a x=-120,06 no molhado, cerca de
6 cm além da borda oeste nessa faixa de z. A janela
longa elimina a parada observada na variante anterior,
mas o menor raio isolado não captura o erro real
de acompanhamento. Zero invasão continua obrigatório.

**Decisão: não integrar.** Próxima rodada: medir a
folga lateral e o desvio de acompanhamento nesses
dois alvos e escolher uma variante com folga espacial
explícita antes do teste dinâmico, sem reduzir a
carroceria aferida. Comparar com a referência 17/17
no seco/chuva, preservar regras e estender a duração
para observar voltas completas. Sem alteração do jogo
padrão. Arquivos: sonda `tests/marco9-ambient-window.cjs`,
instrumentação `tests/marco9-ambient-cycle.cjs` e
`tests/marco9-natural.cjs`, mais este registro. FPS
nativo e demais condições de integração pendentes.

### 05/12, 21h de Fortaleza — folga lateral no Açude

**Objetivo.** Manter o fluxo que voltou na variante 17/17,
sem os quadros em que a carroceria cruzou a borda oeste.
Separar a folga prevista pela geometria do desvio medido
em movimento. A rota é servida exclusivamente pela sonda;
nenhum arquivo do jogo normal é alterado.

**Método.** Reaproveitar somente curvas-base que passaram
a triagem anterior; aplicar 0 a 0,75 m de viés em direção
ao eixo da via de saída, com uma janela suave que zera no
começo e no fim e mantém as tangentes. Exigir faixa de
saída do mesmo lado, raio amostrado mínimo de 4 m, o mesmo
teste de colisores e acréscimo de 0,25 m em cada lado do
retângulo de ensaio (4,8 × 2,6 m em vez de 4,8 × 2,1 m).
Priorizar o maior afastamento da borda externa entre
candidatos qualificados; usar o raio como desempate.
Na simulação, manter a aferição independente dos
contornos reais de cada carro e registrar o erro
perpendicular em relação ao segmento-alvo durante a curva.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=60 BSL_QA_BIND_TRACE=1 BSL_QA_AMBIENT_MARGIN=1 node tests/player-feedback.cjs --marco9-natural
done
node tests/lane-expansion-unit.cjs && node tests/route-clearance.cjs
```

Artefatos: `marco9-natural-<seed>-60s-sertao-encaixe-legado-partida-ciclo-vizinhos-janelas-folga.json`.

**Resultado.** Oito entre 54 combinações com folga
passaram. Escolha: cortes de 14/17 m, viés máximo de
0,60 m, raio mínimo amostrado de 4,04 m, largura
aferida de 2,60 m, comprimento de 11,52 m e nove
alvos. Nas duas sementes, estes foram os resultados:

| Piso | Distância Fusca / popular | Passagens pelo fim, ambos | Quadros fora, ambos | Piloto leste |
| --- | --- | --- | --- | --- |
| Seco | 285,62 / 281,76 m | 3 cada | 0 / 0 | devolução aos 30,25 s |
| Chuva | 281,31 / 276,75 m | 3 cada | 0 / 0 | devolução aos 32,55 s |

Os carros partiram no meio das rotas: três passagens
pelo fim incluem duas voltas completas. Nas quatro
execuções, ambos e a picape do leste completaram
3.600 quadros aferidos por veículo, sem contatos
ou colisores invadidos. No oeste, no máximo dois
quadros seguidos sem deslocamento significativo.
Maior erro perpendicular ao segmento-alvo: 0,3653 m;
ele não equivale à folga da carroceria até o limite
da pista. No leste, o piloto passou 4/4, sem invasão,
salto, contato ou troca de rota; 57 veículos preservados
e saves idênticos. As duas sementes repetiram a
trajetória do oeste: não são prova de outra densidade
de tráfego. Unitários de expansão e passagem rodoviária
passaram.

**Decisão: qualificar provisoriamente o recorte em QA,
não integrar à main.** Promover a variante a uma prova
controlada antes de cobrir campanha normal: pré-calcular
a curva a partir da malha, verificar a identidade dos
arcos/acessos e o espaço de nascimento, manter a rota
anterior quando a qualificação não puder ser reproduzida
e não executar a varredura de QA dentro de cada partida.
Preservar as rotas usadas por polícia/aplicativo e
confirmar equivalência quando a opção estiver desligada.
Testar densidade diferente e replicar o método em outras
conexões; ainda faltam as condições de integração, incluindo
FPS renderizado no computador alvo. Arquivos: as três
sondas ambient-window, ambient-cycle e natural em
`tests/`, além deste relatório. Sem alteração de runtime.

### 05/12, 22h de Fortaleza — prévia controlada de São Bento

**Objetivo.** Levar o resultado de QA do Açude para código
carregado normalmente pelo jogo, sem substituir os scripts
no navegador de teste e sem alterar o caminho padrão.

**Escolha.** A URL experimental
`/?marco9=campanha&ambient=sertao` arma a prévia de rotas
na inicialização, antes de entrar na partida, sem substituir
o botão que habilita o controlador de campanha. O parâmetro
extra não atua fora da campanha experimental. Ele não é
uma migração de veículos depois de spawn nem altera o
formato dos saves. Sem o parâmetro extra, são usadas as
rotas de antes.

A procura entre milhares de curvas fica no QA. No jogo,
um registro identifica os dois arcos direcionados e a
assinatura da geometria de suas faixas. O compilador
reproduz apenas a receita validada (14/17 m, braços
0,45/0,45, viés 0,60 m, margem 0,25 m por lado) e reutiliza
o resultado para a mesma junção e cortes opostos. Ele
verifica raio, folga, colisores e trecho útil; sem registro
ou sem encaixe, mantém os cortes e a guia anteriores.
Os dois atores da Matriz obtêm um circuito conectado pela
malha quando couber; a posição de nascimento precisa
estar dentro da pista, livre e perto do nascimento antigo.
A rota de referência de polícia e aplicativo não é substituída.

**Arquivos.** `js/marco9-ambient.js`, `js/ruas.js`,
`js/sertao.js`, `index.html`, os dois módulos de teste
`marco9-natural.cjs` e `marco9-ambient-cycle.cjs` e este
relatório. Sem mudança em missão, mapa, física ou controles.
Os parâmetros experimentais exigem recarregar para voltar
ao tráfego original; não há teleporte ou troca a quente.

```sh
for seed in 20261203 20261207; do
  BSL_QA_MAPS=sertao BSL_QA_SECONDS=60 BSL_QA_AMBIENT_NATIVE=1 BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-natural
done
BSL_QA_MAPS=sertao BSL_QA_SECONDS=15 BSL_QA_AMBIENT_OFF=1 BSL_QA_SEED=20261203 node tests/player-feedback.cjs --marco9-natural
node tests/lane-expansion-unit.cjs && node tests/route-clearance.cjs
```

**Resultado.** A prévia carregou pelo próprio jogo,
sem interceptar seus scripts. Em duas sementes (20261203
e 20261207), 60 s por clima, manteve os trajetos do QA:
Fusca 285,62 m no seco e 281,31 m na chuva; popular
281,76 m e 276,75 m. Ambos atravessaram o fim da rota
três vezes em cada caso, o que representa duas voltas
completas a partir de um nascimento intermediário.
Nos 3.600 quadros de cada um dos três atores em cada
caso, zero saídas de pista, contato ou colisor detectado.
Piloto do leste devolveu na mesma rota e sem salto
em 4/4 casos (30,25 s seco, 32,55 s chuva), 57 veículos
e saves preservados. A sequência de pontos de
`MAPS.sertao.route` ficou idêntica.

Com a prévia desativada, o artefato de 15 s (semente
20261203, seco e chuva) foi idêntico byte a byte ao
gerado no pai `c6dc545` com o mesmo leitor, incluindo
as poses, alvos, rotas dos 57 veículos, contagens de
ruas e resultado do piloto. Sintaxe dos quatro modos
de diagnóstico antigos conferida e unitários passaram.
Isso testa a equivalência sem a opção extra; não é
prova de todo caso de recusa da geometria em runtime.

**Decisão: prosseguir na branch, não integrar à main.**
A ativação exige URL de prévia e ainda não cobre o jogo
normal nem densidades distintas. Próximo teste: conflito
real e reproduzível no Acesso com tráfego mais denso,
protegendo prioridade, sentido, colisão e retomada.
Em seguida, reutilizar a qualificação em novos enlaces,
testar regressões da campanha e medir FPS renderizado
no hardware alvo. Esta rodada não mede FPS.

### 05/12, 23h de Fortaleza — fila controlada no Acesso

**Objetivo.** Verificar se a prévia de São Bento continua
segura e consegue retomar depois de uma retenção
longitudinal no Acesso ao Cruzeiro, com mais veículos
e sem substituir scripts do jogo no navegador.

**Montagem.** O ensaio deriva as posições dos pontos
da perna de saída do circuito nativo, no sentido legal.
Checa distância de nascimento, envelope na pista e
colisores. Acrescenta dois NPCs: um compacto que aguarda
na saída até o instante de liberação e um utilitário
que já circula mais adiante. Apenas a rota individual
do compacto de QA recebe uma parada temporária. Aos
16 s ela é removida; veículo, posição, velocidade e
proteções não são reposicionados ou substituídos.
O restante do mundo, inclusive os 57 veículos da
partida, permanece presente.

**Critério.** Exigir espera mensurável de um carro
original atrás da retenção, com distância positiva,
e retomada após abrir a saída. Validar o envelope dos
cinco atores acompanhados, sem colisão, e a circulação
do oeste e do piloto do leste, no seco e na chuva.
A configuração não simula, por si só, duas direções
disputando o cruzamento transversal.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=75 BSL_QA_AMBIENT_NATIVE=1 BSL_QA_AMBIENT_DENSE=1 node tests/player-feedback.cjs --marco9-natural
done
node tests/lane-expansion-unit.cjs && node tests/route-clearance.cjs
```

**Resultado.** As duas sementes tiveram o mesmo
comportamento no Acesso. Os números de espera são
do popular atrás do compacto retido, com velocidade
abaixo de 0,25 m/s. A distância de para-choque é a
estimativa longitudinal pelo comprimento dos veículos.
A retomada é medida até o popular cruzar 4 m além
do ponto original de espera do compacto.

| Piso | Espera direta | Menor distância estimada | Retomada após abrir | Distância Fusca / popular em 75 s |
| --- | --- | --- | --- | --- |
| Seco | 548 quadros (9,13 s) | 0,598 m | 3,03 s | 308,64 / 294,76 m |
| Chuva | 540 quadros (9,00 s) | 0,522 m | 3,32 s | 302,86 / 292,59 m |

O compacto saiu sem reposicionamento; atingiu o mesmo
marco de 4 m em 1,00 s no seco e 1,18 s na chuva.
Fusca, popular, compacto e utilitário passaram três
vezes pelo fim da rota em cada caso, incluindo duas
voltas completas. Nenhuma violação de envelope,
contato ou colisor detectado nos 4.500 quadros de
cada um dos cinco atores acompanhados, em cada caso.
Os 57 atores existentes foram preservados (59 no
total), figurando os dois adicionais até o fim.
A picape piloto do leste devolveu sem salto e com a
mesma rota em 4/4 casos: 30,25 s no seco, 32,55/32,62 s
na chuva. Rota-base e saves idênticos. Unitários
passaram. Artefato `marco9-natural-<seed>-75s-sertao-ciclo-vizinhos-nativo-carga.json`.

**Decisão: aprovar o conflito longitudinal ensaiado,
não integrar.** Únicas alterações: módulo de QA
`tests/marco9-natural.cjs` e este registro. Testar
agora veículo vindo pela Matriz em sentido transversal
no entroncamento com o Acesso, com passagem real
e retomada segura nas duas direções de conflito, antes
de expandir para novos enlaces. Não confundir o caso
de dois atores extras com toda densidade ou prova de
prioridade transversal. FPS renderizado pendente.

### 06/12, 0h de Fortaleza — encontro transversal na Matriz

**Objetivo.** Observar o popular que chega pelo Acesso
em encontro real com um carro vindo transversalmente
pela Matriz, além da fila longitudinal já ensaiada.
Avaliar circulação, prioridade observada, envelope,
contatos e retomada nos dois climas, sem alterar
os scripts ou os veículos originais do jogo.

**Montagem.** O compacto adicional nasce em faixa livre
a leste do cruzamento e segue para oeste pelo arco
direcionado que chega ao mesmo nó da Matriz. Assim os
percursos se encontram na mesma faixa de saída, em vez
de testar dois fluxos que apenas passam longe um do
outro. O ensaio libera apenas a parada do compacto,
sem mudar posição ou velocidade. Ao chegar ao mesmo
alvo da rota da Matriz, o compacto prossegue pelo
circuito já existente; posição, direção e alvo são
preservados. Nenhum ator original é retirado.

O ensaio observa aproximações em até 12 m do nó,
direções distintas e conflito projetado em 2,6 s,
além da ordem de passagem 6 m a oeste, e registra
as respostas da regra de preferência. Em movimento,
mede o envelope dos quatro atores acompanhados em
cada quadro, sem modificar o passo de simulação.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=70 BSL_QA_AMBIENT_NATIVE=1 BSL_QA_AMBIENT_CROSS=1 node tests/player-feedback.cjs --marco9-natural
done
node tests/lane-expansion-unit.cjs && node tests/route-clearance.cjs
```

**Resultados (cada linha repetida nas duas sementes).**

| Piso | Quadros com aproximação simultânea | Conflito projetado / preferência pelo popular | Popular passa / compacto passa |
| --- | --- | --- | --- |
| Seco | 164 | 29 / 29 | 12,12 s / 14,23 s |
| Chuva | 161 | 30 / 30 | 12,28 s / 14,55 s |

O compacto parou depois de já ter sido liberado pelo
ensaio, cedeu a vez e atravessou 2,12/2,27 s depois
do popular. A regra consultada não mandou o popular
ceder em nenhum desses quadros de conflito. A menor
distância observada entre centros nessa janela foi
6,08/6,01 m; não representa espaço de para-choque.
O compacto passou ao circuito existente sem mudar o
alvo corrente. Com quatro atores aferidos durante
4.200 quadros por caso, não foram detectadas saídas
da pista, contato ou colisor. Os 57 carros da partida
foram preservados (58 com o adicional), assim como
a rota-base e o save. O piloto do leste devolveu a
rota sem salto em 4/4 casos (30,25 s seco / 32,55 s
chuva). Unitários passaram. A asserção explícita de
preferência também foi verificada nos quatro artefatos
`marco9-natural-<seed>-70s-sertao-ciclo-vizinhos-nativo-transversal-5.json`.

**Decisão: aprovar este encontro transversal na prévia
e expandir o método; não integrar à main.** Só o módulo
de QA e este registro mudaram. A próxima prova em Vila
Aurora deve tratar a Descida da Bica como contraprova
de envelope dinâmico, sem reclassificá-la com base
na triagem estática. Faltam outros enlaces da campanha,
outras prioridades no cruzamento e regressões finais
incluindo desempenho no computador alvo.

### 06/12, 1h de Fortaleza — localizar a invasão na Descida da Bica

**Recorte.** A contraprova é do popular (3,72 × 2,10 m)
na conexão **Descida da Bica → Rua principal**, nó
(-124, 6020), sentido da descida e saída da Rua Principal
para oeste. Não é a Baixada da Feira já admitida e
não é um teste com tráfego espontâneo.

**Como reproduzir.** A sonda usa a mesma física, geometria,
colisores, porta de qualificação e transição de controle
da contraprova histórica. Mede separadamente o envelope
real e o envelope que seguiria a guia, incluindo uma
auditoria estática a cada 0,20 m com 0,25 m a mais por lado.
Registra também desvio lateral, rumo e altura do piso
no eixo longitudinal nas amostras reprovadas.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-arredondada --marco9-entrega-bica-sentinela --marco9-entrega-bica-rastro
done
BSL_QA_SEED=20261203 BSL_QA_BICA_TRIM=3 node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-arredondada --marco9-entrega-bica-sentinela --marco9-entrega-bica-rastro
node tests/lane-expansion-unit.cjs && node tests/route-clearance.cjs
```

**Resultado com recuo de 1,5 m (igual nas duas sementes).**

| Piso | Quadros fora | Primeira pose real (x, z) | Desvio lateral máximo nas falhas | Maior avanço amostrado além da borda da Bica |
| --- | --- | --- | --- | --- |
| Seco | 17 | (-126,07; 6016,59), t=8,15 s | 0,201 m | 0,092 m |
| Chuva | 9 | (-126,31; 6016,90), t=10,13 s | 0,115 m | 0,058 m |

A primeira falha foi antes de devolver o controle.
Na janela da manobra, a guia sem folga coube em
113/113 poses; com folga, falhou em 7/113. O primeiro
déficit estático com folga ocorre no trecho da curva
próximo de (-125,90; 6016,72), poucos centímetros
de progressão ao redor da primeira falha seca.
O rumo real divergiu até 0,024 rad nesses quadros.
A inclinação longitudinal do piso ficou próxima de
-0,4% nos pontos de invasão, embora a descida anterior
possa influenciar a chegada. O dado local favorece
margem lateral insuficiente para o desvio registrado;
não prova, sozinho, a causa do desvio. Zero contatos
observados, save preservado e qualificação recusada.

**Alternativa de 3 m.** Na semente 20261203, o gerador
não produziu candidata geométrica para esse recuo,
com 35 vínculos examinados por clima. Não houve
condução dinâmica da alternativa. A sonda não tenta
outra guia silenciosamente nessa comparação.

**Decisão: Bica continua recusada; nada de main.**
Reaproveitar a folga lateral explícita de São Bento:
ensaiar uma deformação suave que desloque a guia
para longe da borda acusada sem romper tangências,
recuos, limites de faixa ou tolerâncias. Validar
superfície, colisores, margem estática e trajetória
real nos dois climas antes de cogitar prova de
campanha espontânea. Alterações limitadas a
`tests/marco9-entrega.cjs` e este registro. FPS do
hardware alvo não medido nesta rodada.

### 06/12, 2h (Fortaleza) — Bica: mais 25 cm de folga, sem alargar a rua

**Resultado:** a variante de 30 cm passa no ensaio dirigido e isolado. A
Descida da Bica (+1) → Rua principal rumo oeste (-1), em Vila Aurora,
continua sem autorização no jogo normal. Ambientes com outros veículos
não foram usados neste recorte.

A curva reutiliza o recuo de 1,5 m. O deslocamento lateral é aplicado aos
pontos internos pelo comprimento acumulado e pela janela
`16·t²·(1−t)²`, no lado oposto ao desvio medido. Os dois segmentos
tangentes de ponta ficam idênticos, sem trocar mão, faixas ou ponto de
devolução. A validação existente de piso, nível, largura e colisores é
reaplicada à guia. A auditoria adicional amostra a carroceria completa
com 25 cm por lado, a cada no máximo 20 cm e nos dois lados de cada
junção entre cordas, e checa os círculos de colisão contra os sólidos.

| Viés | Poses reprovadas pela margem | Curvatura / dinâmica |
| --- | ---: | --- |
| Nenhum | 7/113 na sonda anterior | Sentinela original voltou a registrar 17/9 quadros fora, seco/chuva |
| 20 cm | 3/200 | Curvatura aceita; não iniciou por não ter a margem |
| 30 cm | 0/202 | 4/4 ensaios dirigidos aprovados: duas sementes, seco e chuva |
| 35 cm | 0/203 | Sem invasões em seco/chuva na primeira semente |
| 40 cm | 0/203 | Recusado por curvatura (primeiro excesso: 0,8562 rad > 0,85) |
| 60 cm | 0/206 | Recusado por curvatura (primeiro excesso: 0,8607 rad > 0,85) |

Na variante de 30 cm, não houve contato, invasão ou salto. A rota foi
preservada na devolução, com mais 150 quadros verificados no trânsito
legado, sem mudar o save sintético. A porta de campanha continua
recusando a ligação. A variante de 30 cm foi preferida por exigir menos
deslocamento e passar na mesma margem que a de 35 cm; a comparação dos
demais deslocamentos é da semente 20261203. Nenhum critério foi relaxado.

Reprodução com `BROWSER_PATH` conforme os ensaios anteriores:

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_BICA_TRIM=1.5 BSL_QA_BICA_OFFSET=-0.3 \
    node tests/player-feedback.cjs --marco9-entrega \
    --marco9-entrega-arredondada --marco9-entrega-bica-sentinela \
    --marco9-entrega-bica-rastro
done
node tests/lane-expansion-unit.cjs
node tests/route-clearance.cjs
```

Saídas em `tests/artifacts/marco9-entrega-*-sentinela-rastro-bica*`.
Arquivos: `js/lane-network.js` (parâmetro geométrico opcional, zero por
padrão), `tests/lane-expansion-unit.cjs` (tangentes, sem mutação,
simetria, padrão e obstáculo), `tests/marco9-entrega.cjs` (matriz e
asserções) e este relatório. Não houve registro em catálogo de
qualificação, mudança de mapa ou integração. Próximo: repetir com o
trânsito ambiente intacto e pesquisar uma chegada natural na rota do
popular, antes de habilitar qualquer prévia. FPS em hardware ainda
pendente.

### 06/12, 3h (Fortaleza) — Bica com o trânsito ambiente preservado

**Objetivo:** repetir a variante de 30 cm com a população existente e
separar convivência de um conflito efetivamente observado. O ensaio
continua dirigido: posiciona apenas o popular em um ponto do itinerário
anterior à curva, como na sonda isolada. Os demais atores não são
reposicionados, removidos ou substituídos antes da condução. A checagem
confirma identidade, posição, rumo, modo, índice e referência de rota
dos outros veículos antes do primeiro quadro. A sonda também confirma
presença dos pedestres originais e ausência de sobreposição inicial.

| Clima | Sementes | Tempo até a devolução | Quadros na curva | Invasões / contatos / sólidos |
| --- | ---: | ---: | ---: | ---: |
| Seco | 2 | 10,18 s | 168 | 0 / 0 / 0 |
| Chuva | 2 | 12,50 s | 208 | 0 / 0 / 0 |

Nos quatro casos, a população foi de 57 veículos e 162 pedestres no
início e no último quadro aferido. A devolução foi na mesma faixa e
rota, sem salto, com save intacto e mais 150 quadros observados no
legado. Foram registradas 763/902 amostras de proximidade no
seco/chuva, incluindo a posição inicial. Nenhum veículo ficou a 12 m
ou menos do popular nesse intervalo; não houve fila ou disputa. A
igualdade com o ensaio isolado no tempo e na trajetória não representa
validação de prioridade sob carga.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_BICA_TRIM=1.5 BSL_QA_BICA_OFFSET=-0.3 \
    node tests/player-feedback.cjs --marco9-entrega \
    --marco9-entrega-arredondada --marco9-entrega-bica-sentinela \
    --marco9-entrega-bica-rastro --marco9-entrega-ambiente \
    --marco9-entrega-bica-ambiente
done
```

Os artefatos `marco9-entrega-*-ambiente-*-rastro-bica-*` incluem
`trafficAudit`, local e estado da primeira espera ou sobreposição,
quando ocorram. Sintaxe, `lane-expansion-unit.cjs` e
`route-clearance.cjs` passaram. Alterações só em
`tests/marco9-entrega.cjs` e neste relatório.

**Decisão:** passar este ensaio dirigido com população preservada,
sem ativar o caminho no jogo padrão ou na prévia, sem integrar à main
e sem alegar FPS. Próximo: rastrear chegada espontânea do mesmo
perfil/sentido. Se não houver encontro durante o tráfego espontâneo,
validar conflito explícito com um ator legítimo na faixa e manter
separadas as duas evidências.

### 06/12, 4h (Fortaleza) — observação espontânea da Bica, sem assumir o carro

**Pergunta:** o mesmo popular de 3,72 × 2,10 m aparece no fluxo nativo
pela Descida da Bica (+1), no cruzamento (-124, 6020), e segue para oeste
pela Rua principal (-1) sem uma posição inicial imposta pelo teste?
A guia com viés de 30 cm teria janela de admissão nessa aproximação?

O modo de QA observa o roteiro existente e, no trecho de aproximação,
consulta a ligação, o contorno da guia e `bindExisting` na pose e
velocidade reais. Nenhuma dessas consultas transfere o controle ou
registra a curva na prévia. A curva foi percorrida no legado; o piloto
pré-existente de Vila Aurora não teve seu catálogo alterado. Os
testes mantêm rota, saves, cenário e atores do jogo e registram a
primeira passagem pelo índice de saída e pela posição no cruzamento.

```sh
for seed in 20261203 20261207; do
  BSL_QA_BICA_NATURAL=1 BSL_QA_MAPS=vila BSL_QA_SECONDS=120 BSL_QA_SEED=$seed \
    node tests/player-feedback.cjs --marco9-natural
done
BSL_QA_MAPS=vila BSL_QA_SECONDS=120 BSL_QA_SEED=20261203 \
  node tests/player-feedback.cjs --marco9-natural
```

**Resultado observado, 120 s por caso.** Um popular residente, percurso
de 94 pontos (aproximação começa no índice 39, curva 81, saída 85).
Chegou e percorreu a curva nas duas sementes, igual em cada clima.
Não houve veículo a 12 m ou menos na aproximação medida, fila
observada ou contato na curva. Na curva legada, o verificador de
carroceria do jogo não acusou saída da pista.

| Clima | Primeira pose admissível à curva de QA | Primeira saída na rota nativa | Poses admissíveis / aproximadas em 120 s |
| --- | ---: | ---: | ---: |
| Seco | 28,12 s, índice 69, 7,30 m/s | 34,78 s, índice 85 | 299 / 954 |
| Chuva | 28,53 s, índice 69, 7,18 m/s | 35,22 s, índice 85 | 156 / 967 |

As demais poses na aproximação foram recusadas por
`bindExisting`; a guia e o vínculo geométrico existiam em todas
as consultas. Não se deduz a razão específica de cada recusa.
O piloto de Vila já existente completou uma entrega em cada caso,
em outro trecho, com save intacto. Os 57 veículos iniciais permaneceram;
no seed 20261203 o próprio jogo acrescentou um veículo ao longo dos
120 s. A garantia apropriada é verificar a presença dos residentes
originais, não proibir o surgimento natural de outros atores.

**Decisão:** não habilitar nem integrar. Isto confirma chegada e janela
de entrada espontâneas, não a trajetória sob o novo controlador.
O próximo ensaio deve acionar a guia de 30 cm somente em QA, pelo
mesmo caminho de aquisição e devolução da campanha, sem mover o
popular nem desativar o outro piloto. Medir corpo completo e colisores
quadro a quadro e comparar secos/molhados; aferir separadamente a
disputa real por passagem. Sem mudança de produção ou FPS nativo.
Alterações só em `tests/marco9-natural.cjs` e este relatório.

Reexecução passou com duas sementes e ambos os climas. Na semente
20261203, a saída inteira do cenário com a sonda coincide com a do
controle sem sonda após remover apenas o campo adicional `bica`.
Sintaxe e os unitários `lane-expansion-unit.cjs` e
`route-clearance.cjs` passaram.

### 06/12, 5h (Fortaleza) — novo controlador na Bica com entrada espontânea

**Ensaio ativo exclusivo de QA.** O piloto da campanha conserva sua
decisão original para a picape da Baixada e para todos os outros
perfis. A sonda fornece uma candidatura temporária apenas ao popular
residente, com o traçado e dimensões já identificados pela assinatura
da ligação. Mesmo nessa candidatura, a aquisição física, regras de
trânsito, colisores, direção e devolução são as da campanha. Os
NPCs não mudam posição, rota, índice ou velocidade por intervenção
do teste. O catálogo do jogo não muda.

A auditoria mede toda a carroceria amostrada, contatos, colisores e
saltos tanto sob a posse do controlador quanto na entrega e nos 150
quadros seguintes. Registra em paralelo as janelas em que o
popular seria admissível, mas o controlador ainda atende outro
carro. A prova não cria um segundo controle simultâneo.

**Janela curta de 60 s.** No seco, nas duas sementes, a picape devolveu
o controle às 28,10 s, o popular assumiu às 28,25 s e devolveu às
37,13 s, do índice 69 ao 87. Foram 533 quadros sob controle, 169 na
curva e 150 pós-entrega, sem invasões, contatos, sólidos ou salto.
Na chuva, a picape devolveu às 30,17 s; o popular não assumiu o
controlador nesse intervalo, passou às 35,22 s no legado e
a asserção estrita reprovou o cenário. Isso não é uma colisão nem
uma invasão causada pelo novo controlador: ele não assumiu a curva
nessa primeira volta molhada.

**Janela longa de 105 s, duas sementes.** A asserção estrita passou
em todos os quatro casos. Na primeira volta molhada, a picape
ocupou todos os 52 quadros admissíveis do popular, de 28,53 a
29,38 s. O popular voltou na rota original e assumiu na segunda
volta, sem interromper a picape nem forçar uma admissão tardia.

| Clima | Aquisição → devolução | Quadros sob controle / na curva / após devolver | Saídas / contatos / sólidos |
| --- | --- | --- | --- |
| Seco | 28,25 → 37,13 s | 533 / 169 / 150 | 0 / 0 / 0 |
| Chuva | 70,05 → 80,77 s | 643 / 208 / 150 | 0 / 0 / 0 |

Posição contínua (passo máximo de 12,51 cm no seco, 12,27 cm
na chuva), mesma rota e faixa rumo oeste, save preservado. A
Baixada completou a devolução antes da Bica nos quatro casos.
Os 57 residentes iniciais ficaram intactos. Sem medição nativa
de FPS ou prova de disputa na mesma junção nesta rodada.

**Limite novo: readmissão no circuito.** No seco, na segunda volta,
houve 99 quadros livres e admissíveis entre 70,68 e 72,32 s, sem
aquisição. O registro de trecho concluído em `Marco9Campaign`
continua associado ao mesmo objeto da rota e ao mesmo conector
após uma volta. Antes de liberar, verificar a readmissão após
sair desse trecho, mantendo bloqueada a retomada imediata no
mesmo segmento durante uma retirada ou devolução. Preservar o
limite de uma sessão e não resolver a primeira janela molhada
interrompendo um ator que já está sob controle.

```sh
for seed in 20261203 20261207; do
  BSL_QA_MAPS=vila BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    BSL_QA_SECONDS=105 BSL_QA_SEED=$seed \
    node tests/player-feedback.cjs --marco9-natural
done
```

A janela de 60 s documenta uma recusa da matriz curta, não
uma aprovação por exclusão. Sintaxe e unitários
`lane-expansion-unit.cjs` e `route-clearance.cjs` passaram.
Arquivos: `tests/marco9-natural.cjs` e este relatório.
**Sem habilitar o recorte na prévia ou integrar à main.**

### 06/12, 6h (Fortaleza) — readmissão do mesmo NPC após completar a volta

**Problema:** o piloto retinha indefinidamente a marca do conector
concluído quando o NPC reaproveitava o mesmo itinerário circular.
Isso bloqueava uma nova passagem, embora a admissão e o cruzamento
estivessem livres. Remover a marca imediatamente após a devolução
também invalidaria a proteção de uma retirada antes da curva.

O piloto agora libera a marca quando observa o índice fora do trecho
gravado ou quando o NPC tem outro itinerário. Uma retirada no mesmo
trecho não limpa a proteção; nem uma troca de botão. A tomada segue
condicionada à mesma geometria, pose real, espaço e sessão única. O
código não escreve no índice do NPC para permitir readmissão, não
registra a Bica em produção e não altera mapa, colisores ou saves.

**Contraprova de retirada em Porto.** Reativar o botão logo após
a retirada antes da curva não readmitiu o popular no mesmo trecho,
nem uma vez: 92/92 poses elegíveis no seco e 64/64 na chuva ficaram
bloqueadas durante o ensaio. O ator continuou no legado, sem saltos,
contatos ou invasões. A aquisição original não se repetiu.

```sh
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-entrega \
  --marco9-entrega-campanha --marco9-entrega-retirada \
  --marco9-entrega-retirada-antes --marco9-entrega-religar
```

**Circulação espontânea em Vila, 145 s por caso.** O mesmo popular,
sem posição ou rota impostas, assumiu somente após voltas distintas
do circuito. Duas sementes, com os residentes originais intactos:

| Clima | Devoluções na Bica em cada semente | Tempos de devolução |
| --- | ---: | --- |
| Seco | 3 | 37,13 s; 79,72 s; 122,27 s |
| Chuva | 2 | 80,77 s; 125,53 s |

Todas as devoluções do popular foram na mesma faixa, sem salto,
invasão, contato ou colisão com cenário. Em cada passagem, a sonda
aferiu 169 quadros na curva no seco e 208 na chuva, além de
150 quadros pós-devolução. A primeira volta chuvosa ainda passa no
legado quando a picape ocupa toda a janela, sem retirar o controle
de quem está em curso. A Baixada completou duas devoluções em todos
os casos; uma passagem adicional da picape ainda estava em curso
no corte de três dos quatro casos. Não foi contada como concluída.
A segurança foi medida inclusive nessa parte observada.

```sh
for seed in 20261203 20261207; do
  BSL_QA_MAPS=vila BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    BSL_QA_BICA_REPEAT=1 BSL_QA_SECONDS=145 BSL_QA_SEED=$seed \
    node tests/player-feedback.cjs --marco9-natural
done
```

Regressões passaram: duas retiradas antes da curva, duas durante a
curva, quatro transições de região/interior com readmissão e duas
reativações ainda no mesmo trecho. Sintaxe e unitários passaram.
Arquivos: `js/marco9-campaign.js`, `tests/marco9-natural.cjs`,
`tests/marco9-entrega.cjs` e este relatório. **Próximo:** disputa
na própria junção da Bica com uma presença real na saída, preservando
os demais atores. Ainda sem habilitar a Bica no catálogo, sem FPS
nativo atualizado e sem integrar à main.

### 06/12, 7h de Fortaleza — saída ocupada na Bica (QA)

O popular já circulava na campanha de Vila Aurora. Na segunda volta,
um compacto extra ocupou a faixa oeste da Rua principal. O teste usa
um ponto de rota existente em x=-137,333; z=6018,55, a 13,33 m do nó,
livre no nascimento. A parada só existe na cópia da rota do ator
adicionado. Aos 79 s ela é retirada: o compacto segue pela própria
IA, sem teleporte, remoção ou alteração do itinerário dos residentes.
Não há mudança em controlador, mapa, catálogo, colisores ou limites.

A primeira sondagem a x=-132 reteve o popular em seco e chuva, mas
detectou o compacto ainda na zona de cruzamento (`occupiedStops`).
A exigência de isolamento da saída (`exitStops`) reprovou, como
esperado. Usou-se o ponto permitido mais adiante na mesma faixa
para testar saída ocupada separadamente, sem mudar o controlador.

Aferição de 105 s por cenário; prova temporária no modo campanha.
O popular deve parar por `exitStops` antes da entrada, sem cruzar
durante o bloqueio, e o mesmo lease deve concluir depois. Para
ambos os veículos, aferem-se o envelope da carroceria, contatos,
colisores e saltos; para o popular, também 150 quadros após cada
devolução. Os 57 residentes originais, a rota nativa e o save foram
mantidos. Este teste é um conflito dirigido e não evidência de que
esse mesmo bloqueio apareça com frequência na população padrão.

| Semente | Clima | Quadros parados por saída | Frente até a entrada (mín. m) | Compacto andou 8 m (s) | Popular entrou (s) | Devolução (s) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 20261203 | Seco | 175 | 3,47 | 81,33 | 83,42 | 86,83 |
| 20261203 | Chuva | 168 | 3,48 | 81,40 | 83,98 | 88,18 |
| 20261207 | Seco | 175 | 3,47 | 81,33 | 83,42 | 86,83 |
| 20261207 | Chuva | 168 | 3,48 | 81,40 | 83,98 | 88,18 |

Matriz 4/4. Nos quatro cenários, nenhuma das carrocerias saiu da pista,
tocou outro veículo ou colisor, nem deu salto. O popular entrou só depois de o compacto avançar pelo
menos 8 m. A picape da Baixada concluiu normalmente nos quatro
cenários; a primeira volta chuvosa da Bica ainda pode ficar no
legado quando o outro lease está em uso. Sem erro de página.
Sintaxe e unitários de expansão e ordem da fila passaram.

```sh
for seed in 20261203 20261207; do
  BSL_QA_MAPS=vila BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    BSL_QA_BICA_BLOCKED=1 BSL_QA_SECONDS=105 BSL_QA_SEED=$seed \
    node tests/player-feedback.cjs --marco9-natural
done
```

Arquivos: `tests/marco9-natural.cjs` e este relatório. Próximo:
admitir o perfil geométrico específico pelo catálogo opt-in, sem
injeção no teste, sem novos casos especiais no controlador e com
fallback para os perfis não provados. Validação conjunta de campanha
e desempenho nativo ainda pendentes; main segue intacta.

### 06/12, 8h de Fortaleza — Bica no catálogo da prévia

O perfil popular (3,72 × 2,10 m) da Descida da Bica para a faixa
oeste da Rua principal passou da sonda para o catálogo da campanha
opt-in. O formato novo, `{trim:1.5,lateralOffset:-.3}`, é genérico;
os registros anteriores, `null` e número, continuam válidos.
Os limites e a verificação do espaço permanecem em
`roundedConnection`. Um perfil diferente, geometria fora da
assinatura, descritor inválido, trecho obstruído ou ausência de
opt-in não obtêm autorização por aproximação. O ajuste não cria
exceção no controlador, não altera mapa nem libera o modo padrão.

A sonda natural deixou de poder inserir prova ou substituir a
guia. Agora exige que a chamada original de `qualify` aceite o
perfil do catálogo, antes de validar a posse e a devolução reais.
A versão dos scripts da prévia foi atualizada para que navegador
com cache antigo não misture o catálogo novo com o leitor antigo.

```sh
for seed in 20261203 20261207; do
  BSL_QA_MAPS=vila BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    BSL_QA_BICA_REPEAT=1 BSL_QA_SECONDS=145 BSL_QA_SEED=$seed \
    node tests/player-feedback.cjs --marco9-natural
  BSL_QA_MAPS=vila BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    BSL_QA_BICA_BLOCKED=1 BSL_QA_SECONDS=105 BSL_QA_SEED=$seed \
    node tests/player-feedback.cjs --marco9-natural
done
node tests/player-feedback.cjs --marco9-campaign-baseline
npm run test:lane-expansion-unit
npm run test:lane-order
npm run test:vehicle-physics-v2
```

Campanha padrão sem piloto: as 10 verificações da Linha 230 e
Beira-Mar passaram e o JSON de baseline é idêntico ao de 515da69.
Unitários incluem os formatos anteriores, candidato deslocado,
bloqueio por colisor, perfil e largura recusados, piloto desligado,
jogador ao volante e descritores inválidos.

**Matriz 8/8.** Duas sementes e dois climas por cenário. Sem
obstáculo artificial, o popular devolveu em três voltas secas
(37,13; 79,72; 122,27 s) e duas chuvosas (80,77; 125,53 s).
Com obstáculo, ficou parado por 175 quadros no seco e 168 na
chuva, antes da zona de cruzamento. Entrou só depois da saída
do compacto e devolveu aos 86,83 s no seco e 88,18 s na chuva.
Não houve contato, invasão, salto ou mudança de save na
medição; os tempos, eventos e rastros de controle auditados
são idênticos aos das duas provas temporárias que o precederam.
Os 57 residentes originais e as passagens da Baixada foram
preservados. A passagem adicional da picape ainda em andamento
no corte de três casos longos não foi contada como concluída.

Arquivos: `index.html`, `js/lane-expansion.js`,
`js/marco9-campaign{,-proofs}.js`,
`tests/{lane-expansion-unit,marco9-natural}.cjs` e este relatório.
**Próximo:** matriz conjunta de cidades e rollback, separando
São Bento padrão da prévia de rotas ambiente. Falta cobrir
campanha, controles, missões, saves e desempenho nativo no
mesmo snapshot antes da decisão de integração. Main intacta.

### 06/12, 9h de Fortaleza — matriz conjunta e reversão

Os ensaios usam o mesmo código de campanha de `5f07535` e
duas sementes. Sem mover NPCs para o ponto de interesse:
Porto e São Bento por 60 s, Vila por 105 s para incluir a
janela chuvosa da Bica, e São Bento em outro ensaio com
`ambient=sertao`. Os resultados desta variante **não** valem
para São Bento sem a variante. A campanha padrão sem piloto,
a prévia sem armar e a prévia armada e desarmada antes de
simular são comparadas separadamente no rollback.

O novo verificador lê os artefatos, valida a matriz esperada
e só atribui cobertura à posse que terminou com devolução
atômica na mesma rota. Posse em curso no fim do teste é
identificada, não conta como devolução e não é descartada das
checagens físicas executadas. Save, colisores, invasão, contato
e salto continuam verificados. Na Bica, a aferição também
inclui 150 quadros após cada devolução. O verificador retorna
código diferente de zero se faltar cobertura em qualquer caso;
separadamente, registra a variante, a falha e o perfil faltante.
Não é o gate completo de liberação: não mede FPS nativo,
jogabilidade completa ou cobertura de toda a malha.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=porto,sertao BSL_QA_SECONDS=60 \
    node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_MAPS=vila BSL_QA_SECONDS=105 \
    BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=60 \
    BSL_QA_AMBIENT_NATIVE=1 node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-rollback
done
node tests/marco9-conjunto.cjs
```

**Resultado: 14/16; gate aberto, sem liberação.** A tabela conta
cobertura em ambas as sementes de cada clima. Os números de
devoluções são por semente.

| Variante | Cidade | Seco | Chuva |
| --- | --- | --- | --- |
| Piloto, sem rota ambiente extra | Porto Dourado | 2/2 cenários; popular 2 devoluções | 2/2; popular 2 |
| Piloto, sem rota ambiente extra | Vila Aurora | 2/2; picape 2, popular 2 | 2/2; picape 2, popular 1 |
| Piloto, sem rota ambiente extra | São Bento | 2/2; picape 1 a 30,53 s | 0/2; picape nunca entrou |
| Piloto + rota ambiente opt-in | São Bento | 2/2; picape 1 a 30,25 s | 2/2; picape 1 a 32,55 s |

Na chuva sem a variante, a geometria e o perfil foram reconhecidos
333 vezes por semente, e as 333 checagens de encaixe recusaram a
posse. São tentativas repetidas, não veículos. As outras rotas
da cidade se moveram, mas não houve cobertura do piloto naquele
perfil. A variante resolve esse cenário sem reposicionar ator em
QA, porém não prova o mesmo para a rota padrão. Não houve
invasão, contato, colisão estática, salto ou alteração de save
nos quadros aferidos. No fim de seis ensaios de São Bento, havia
outra posse em curso não creditada. Em Vila, a segunda devolução
do popular no seco e a aquisição seguinte da picape ocorreram
no mesmo quadro; o verificador lê primeiro a devolução nesse
par exato, sem tolerar sobreposição entre quadros.

**Rollback: 24/24 comparações de cenários.** Para cada semente,
seis cidade/clima, comparando a campanha padrão com duas formas
desligadas. As impressões de estado tiveram correspondência
exata e os carros locais se moveram, sem posse ou pedido de
controle nem mudança de save. Todos os runners de coleta
terminaram; o agregador saiu com código 1 pelos dois casos
sem cobertura, como esperado.

Arquivos: `tests/marco9-conjunto.cjs` e este relatório.
**Próximo:** trazer para a campanha a solução de rota pelo
mesmo mecanismo reutilizável de encaixe, sem forçar admissão ou
alterar a campanha desligada para simular aprovação. Separar
o momento seguro de adoção do trajeto da autorização de mover
um veículo; repetir chuva/seco e rollback. Controles, missões,
saves e FPS nativo no snapshot de liberação continuam pendentes.
Main intacta.

### 06/12, 10h de Fortaleza — pode emendar a rota com o carro já em cena?

**Objetivo.** Distinguir mudar o nascimento dos dois carros de
mudar com segurança um trajeto em tempo real. A variante de
São Bento produz os dois circuitos legais na inicialização,
antes de nascerem os atores. Ligar o piloto no painel acontece
depois: `init()` já chamou `spawnMapLife()` e o próprio menu
pode ter feito o trânsito andar. Recolocar os carros no
nascimento experimental nessa hora seria um teleporte.

**Método.** A sonda lê os circuitos reais do compacto Fusca e da
picape na URL com `ambient=sertao`, sem ler ou trocar o itinerário
do jogador, polícia ou aplicativo. Usa os dois nascimentos já
alinhados como controles positivos. Em páginas independentes
com campanha sem a variante, segue apenas os dois atores com
identidade de rota `v.route===MAPS.sertao.route`. São 24 s
de amostras a 60 Hz depois de Continuar, com 0 ou 4 s de
movimento no menu, dois climas e duas sementes.

Triagem de emenda reta: trecho dirigido sem curva/parada,
projeção a até 0,55 m, erro angular a até 0,22 rad e alvo
adiante entre 0,85 e 4,5 m, também a até 0,55 m de desvio
lateral. O teste examina pavimento e colisores estáticos
na pose atual, no caminho curto e no alvo. Não realiza
a emenda, não remove obstáculos nem usa essa triagem como
certificação de espaço dinâmico. A opção ambiente fica
desligada nas páginas legadas e nenhum veículo é deslocado.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-ambient-seam
done
BSL_QA_SEED=20261207 node tests/player-feedback.cjs --marco9-rollback
```

**Resultado: nenhuma emenda reta elegível nas oito combinações.**
Os dois nascimentos já alinhados foram aceitos pela triagem nas
duas sementes (4/4 controles positivos). Nos 24 s de cada
ensaio legado, nenhuma pose dos dois atores passou. Com entrada
imediata, a picape chegou à vizinhança geométrica da faixa por
23 quadros no seco e 26 na chuva, em cada semente. Ainda assim,
o menor erro de rumo entre as amostras próximas foi 124,36°
e 128,03°, respectivamente. O Fusca sequer chegou a 0,55 m
de um trecho reto concreto do seu circuito de referência.
Depois de quatro segundos no menu, nem a picape entrou nessa
vizinhança; na chuva, ela não saiu da pose inicial da medição
durante os 24 s de jogo. Os dois atores, as rotas originais,
o save e a população inicial foram preservados.

**Decisão.** Não implementar a troca imediata de rota ao clicar
no painel. O resultado é limitado às poses, circuitos e cenários
medidos, mas descarta esse atalho neste bloqueio. Uma abertura
explicitamente selecionada antes de `init()` permite calcular
os circuitos e nascer tangente à faixa, sem mover carro em
jogo. Prototipar essa escolha no início da próxima sessão de
prévia e a volta ao modo original na abertura de outra sessão;
não recarregar jogo em andamento ou implicar que o botão de
controle por si desfaz os circuitos. Manter a URL atual de
controle para comparação. Verificar chuva/seco, identidade de
atores, controles, missões, saves e reversão antes de promoção.

**Rollback reexecutado:** 12/12, semente 20261207; artefato
idêntico ao de `1eca02f` nas seis combinações de cidade/clima.
Arquivos: `tests/marco9-ambient-seam.cjs`,
`tests/player-feedback.cjs` e este relatório. Sem mudança
runtime, integração ou prova de FPS nativo.

### 06/12, 11h de Fortaleza — prévia completa na abertura

Na branch de teste, o menu de `/?marco9=campanha` oferece
**Abrir prévia completa do trânsito**. Essa escolha abre
`/?marco9=campanha-completa` antes de começar a jogar.
O modo é lido em `marco9-ambient.js` antes de `init()` e
o nascimento usa o mesmo catálogo e compilador da opção
`?marco9=campanha&ambient=sertao`, mantida como referência.
A prévia completa é um modo da campanha, não do laboratório;
não é ativada pela URL padrão nem por ligar o piloto simples.

A primeira janela de tráfego já nasce no circuito selecionado.
Os botões de ativar e desativar o piloto continuam independentes:
desativar devolve controle, não muda trajetos que nasceram com
a sessão. O texto informa isso. **Voltar à prévia simples**
fica no menu antes de iniciar e abre outra sessão com o mesmo
save. Uma ação atrasada no menu depois de iniciar não recarrega
nem troca atores. Nenhum save ou preferência é escrito pelo
seletor. A geometria, as verificações físicas e a rota de São
Bento usada por polícia e aplicativo continuam sem mudanças.

```sh
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-launch
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=60 \
    BSL_QA_AMBIENT_NATIVE=1 BSL_QA_AMBIENT_COMPLETE=1 \
    node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed node tests/player-feedback.cjs --marco9-rollback
done
```

**Verificação.** Menu 2/2 (sementes 20261203 e 20261207):
vai e volta, reproduz exatamente os nascimentos da URL de
referência, mantém os 57 papéis de veículos e 162 pedestres,
o save de teste e a rota de serviço. Após Continuar, a ação
atrasada foi ignorada; armar e desarmar sem avançar quadros
não recriou o mundo nem reescreveu os trajetos. Jogo padrão,
prévia simples nunca ativada e prévia simples ligada/desligada:
24/24 comparações de rollback; os dois artefatos são idênticos
aos de `1eca02f`.

Em São Bento, **4/4** no seco e na chuva com a nova entrada,
duas sementes, 60 s. A picape local devolveu ao mesmo trajeto
aos 30,25 s no seco e aos 32,55 s na chuva; a posse adicional
em andamento no corte não conta. Picape e Fusca de fundo
mantiveram os circuitos auditados. Sem invasão, colisão,
salto ou mudança de save nos quadros medidos. Os artefatos
dos dois climas são idênticos aos da opção ambiente anterior.
Isso valida o modo de abertura, não a rota molhada da prévia
simples nem um ajuste automático no modo padrão.

Arquivos: `index.html`, `js/marco9-{ambient,campaign}.js`,
`tests/{marco9-launch,marco9-natural,player-feedback}.cjs`
e este relatório. **Próximo:** campanha completa nas três
cidades no mesmo snapshot; confirmar controles, missão/save
e transições sob a nova abertura. Desempenho renderizado na
máquina-alvo segue pendente. Main intacta.

### 06/12, 12h de Fortaleza — comparação de abertura em Porto e Vila

Sonda sem substituição dos scripts do jogo. A seleção de
`campanha-completa` não exige usar a aferição especial de
São Bento; essa aferição continua verificando seus próprios
circuitos, voltas e devoluções. A auditoria de abertura
compara o modo simples e o completo da **mesma versão** em
Porto (60 s) e Vila (105 s), no seco e na chuva, duas
sementes. Em Vila, usa a auditoria da Bica, inclusive os
150 quadros após cada devolução, sem injetar obstáculos.

A verificação compara papéis e regiões dos veículos, o
estoque original remanescente, a rota de serviço de São
Bento, os trajetos e poses dos veículos e posições dos
pedestres locais no início e a cada 5 s. Também compara os
eventos e contadores da simulação. Os testes de carroceria,
contatos e saltos durante a posse continuam por quadro. A
única diferença **esperada nos dados de abertura comparados**
é a ativação dos circuitos da picape e do Fusca de fundo em
São Bento; os trajetos desses dois não são comparados como
se fossem legados.

```sh
for seed in 20261203 20261207; do
  for mode in 0 1; do
    BSL_QA_SEED=$seed BSL_QA_MAPS=porto BSL_QA_SECONDS=60 \
      BSL_QA_OPENING_AUDIT=1 BSL_QA_AMBIENT_COMPLETE=$mode \
      node tests/player-feedback.cjs --marco9-natural
    BSL_QA_SEED=$seed BSL_QA_MAPS=vila BSL_QA_SECONDS=105 \
      BSL_QA_OPENING_AUDIT=1 BSL_QA_AMBIENT_COMPLETE=$mode \
      BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
      node tests/player-feedback.cjs --marco9-natural
  done
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=60 \
    BSL_QA_AMBIENT_NATIVE=1 BSL_QA_AMBIENT_COMPLETE=1 \
    node tests/player-feedback.cjs --marco9-natural
done
node tests/marco9-abertura-paridade.cjs
```

**Resultado de circulação:** 8/8 pares Porto/Vila nos dois
modos e 4/4 casos em São Bento na prévia completa, sem
invasão, contato, colisão estática, salto ou mudança de save
nos quadros medidos do controlador. Porto devolveu duas
passagens do popular por caso. Vila devolveu duas passagens
da picape e duas do popular na Bica no seco; na chuva foram
duas da picape e uma do popular. As duas execuções de São
Bento repetem os artefatos de `85b6dea` byte a byte
(retorno aos 30,25/32,55 s); uma posse adicional ainda
aberta no corte não conta.

**Paridade exata:** início 8/8, amostras da trajetória 6/8.
A semente 20261207 na chuva divergiu após a partida:

| Cidade | Primeiras amostras diferentes | Diferença operacional |
| --- | --- | --- |
| Porto | Pedestres aos 25 s; veículos locais aos 30 s | Segundo retorno aos 56,60 s na simples, 56,50 s na completa; ambos seguros |
| Vila | Pedestres aos 35 s; veículo adicional aparece na amostra de 50 s | 57 veículos no fim na simples, 58 na completa; mesmos eventos de posse e devolução |

Todos os 57 veículos iniciais permaneceram; a rota de
serviço também foi idêntica nas amostras. A comparação sai
com código 1 para as duas divergências, embora os critérios
físicos medidos passem. Ainda não está provado se a primeira
diferença é variação do próprio teste ou consequência do
tráfego distante; não tratar como igualdade nem afrouxar
a comparação. Próximo: repetir A/A e B/B nos dois casos,
investigar o primeiro desvio de estado/consumo de RNG local
ou global, depois validar controles, missão/save e
transições com a abertura completa. FPS nativo,
main e encerramento do Marco 9 continuam pendentes.

Arquivos de QA: `tests/marco9-natural.cjs`,
`tests/marco9-abertura-paridade.cjs` e este relatório.
Nenhum arquivo servido pelo jogo foi alterado.

### 06/12, 13h de Fortaleza — repetição do RNG e regressões da nova abertura

Repetição da semente 20261207 nas mesmas duas cidades e
climas, conservando os resultados sem instrumentação de
`e46d97f` separados. `BSL_QA_OPENING_RNG=1` conta as chamadas
do gerador global sem mudar sua fórmula nem valores; por
quadro registra os deltas nas fases de veículos, pedestres
e vida, os efeitos `knockPed`/`knockProp` com região e as
impressões de poses locais. Nenhuma alteração nos scripts
servidos. Para reproduzir, execute o bloco Porto/Vila da
rodada anterior com a semente 20261207,
`BSL_QA_OPENING_RNG=1` e uma pasta de artefatos nova, e rode:

```sh
node tests/marco9-rng-paridade.cjs <pasta-artefatos-sem-sonda> <pasta-com-sonda>
```

As regressões funcionais agora abrem também a prévia
completa do mesmo build, com a entrada explícita verificada.
Na missão, o segundo recarregamento ainda faz **Continuar**
pela URL padrão, sem piloto nem rotas experimentais.

```sh
export BSL_QA_SEED=20261207 BSL_QA_AMBIENT_COMPLETE=1
for caso in '--marco9-entrega-missao-save' \
  '--marco9-entrega-teclado' \
  '--marco9-entrega-teclado --marco9-entrega-mesmo-carro' \
  '--marco9-entrega-transicao' \
  '--marco9-entrega-transicao --marco9-entrega-readmissao'; do
  node tests/player-feedback.cjs --marco9-entrega --marco9-entrega-campanha $caso
done
```

**Repetição A/A e B/B:** 8/8 casos reproduziram exatamente
seus próprios artefatos sem a sonda (descontado só o campo
novo `rng`). O seco permaneceu idêntico A/B. O primeiro
desvio nos dois casos chuvosos ocorreu no quadro **1435
(23,9167 s)**, ainda com as impressões locais iguais:
`updateVehicles` chamou `knockPed` para um pedestre de São
Bento (x ≈ 57,25; z = −6006,6), fora do mapa em que Lucas
estava. O modo completo consumiu um sorteio a mais nessa
chamada. O gerador, idêntico até ali, é compartilhado por
todas as cidades; em Porto o primeiro estado local de
pedestres divergiu no quadro 1448 e em Vila no 2046. A
contagem de veículos em Vila divergiu no quadro 2701,
consistente com o carro adicional visto na amostra de 50 s.
O contato ocorreu com população de fundo, fora do escopo
que o teste de carroceria/posse do piloto havia amostrado.
Não é ruído a ser removido do comparador e impede a
promoção até proteger essa circulação e revalidar.

**Jogador e progresso:** teclado 4/4 (mesmo carro e outro
carro, ambos os climas); controles manuais preservados,
sem salto ou contato nos quadros medidos. Missão e save
2/2, corrida de táxi paga uma vez (602, saldo 1836),
carro/progresso reaparecem tanto na prévia completa
quanto no jogo padrão. Transições básicas 4/4: viagem
de Porto para Vila e entrada/saída de interior; a posse
anterior termina na mesma rota sem acionar o legado
prematuramente. No teste mais estrito de readmissão,
interior 2/2, mas viagem 0/2: outro NPC adquiriu a posse
em Vila antes do candidato escolhido pelo teste (550/653
quadros observados). O teste também retorna 1 no modo
simples: os dois artefatos são idênticos byte a byte.
Isso não demonstra novo defeito de abertura; auditar o
outro candidato, sua elegibilidade e devolução antes de
concluir que a regra de arbitragem está correta. Não
enfraquecer a verificação nem suprimir NPCs concorrentes.

Sem mudanças de runtime, FPS nativo ou integração à main.

**Identificação da picape:** na reprodução focal de 30 s
em Porto (mesma semente, prévia completa), a sonda
cruzou o vetor de impacto e a distância às circunferências
do motor de jogo. Uma única candidata no quadro 1435:
id 41, picape do circuito ambiente de São Bento em
`route`, índice 76, centro (58,599; −6005,630),
velocidade interna 3,549 e rumo 3,216 rad. O pedestre
andava rumo a (95; −6006,6). Controle seco não registrou
contato nesse ensaio. Use essa prova como primeira
regressão; preserve o pedestre, a picape e a malha.
Procure a proteção de faixa lateral/curva e frenagem
molhada em circulação nativa, e não a supressão do
sorteio ou da simulação remota para igualar resultados.

```sh
BSL_QA_SEED=20261207 BSL_QA_MAPS=porto BSL_QA_SECONDS=30 \
  BSL_QA_OPENING_AUDIT=1 BSL_QA_OPENING_RNG=1 BSL_QA_AMBIENT_COMPLETE=1 \
  node tests/player-feedback.cjs --marco9-natural
```

### 06/12, 14h de Fortaleza — antecipação de pedestres no circuito ambiente

A candidata experimental limita a velocidade antes de
cruzar o espaço de um pedestre. A previsão usa o rumo
atual e a sequência real dos próximos pontos da rota,
as duas extremidades da carroceria e uma distância de
frenagem com aderência molhada. Verifica a posição do
pedestre e sua caminhada prevista até 1,05 s, sem
movê-lo. Não muda a colisão do motor, prioridade, malha,
rota, RNG, teleporte, direção manual ou despachos;
aplica-se só aos atores registrados na prévia ambiente.
O padrão continua com a lógica anterior. **Candidata não
integrada nem ativada nesta branch.**

**Contraprova de segurança:** só usar a posição atual do
pedestre evitou `knockPed`, mas foi rejeitado. A picape
ainda cruzava o limiar de 1,45 em movimento (1,440 com
velocidade 1,808 no quadro 1436) e chegou a 0,682
parada enquanto o pedestre seguia. A variante preditiva
começa a limitar no quadro 1364, não no 1429, e a sonda
agora reprova invasão do mesmo limiar, mesmo sem chamada
a `knockPed`. Não foi reduzido o choque para mascarar a
falha.

`BSL_QA_AMBIENT_PED=1` exige identificação dos impactos
em São Bento e mede a distância às duas circunferências
do motor imediatamente após a atualização de veículos
em cada quadro. A porta de liberação não pode tratar
uma volta como prova suficiente contra impactos. O caso
focal exige observação da picape junto ao pedestre,
folga efetiva e retomada, não só ausência de um evento.

Em **cópia isolada**, o patch de reprodução da candidata
de 1,05 s está em `tests/fixtures/marco9-antecipacao-pedestres.patch`.
Sem aplicar o patch, `BSL_QA_AMBIENT_PED_AUDIT=1` registra
o caso de referência sem presumir proteção. Para o
ensaio comparativo, preserve as pastas de artefatos.

```sh
git apply --check tests/fixtures/marco9-antecipacao-pedestres.patch
git apply tests/fixtures/marco9-antecipacao-pedestres.patch
export BSL_QA_AMBIENT_COMPLETE=1 BSL_QA_OPENING_RNG=1 BSL_QA_AMBIENT_PED=1
BSL_QA_SEED=20261207 BSL_QA_MAPS=porto BSL_QA_SECONDS=30 \
  BSL_QA_OPENING_AUDIT=1 node tests/player-feedback.cjs --marco9-natural
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=porto BSL_QA_SECONDS=60 \
    BSL_QA_OPENING_AUDIT=1 node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_MAPS=vila BSL_QA_SECONDS=105 \
    BSL_QA_OPENING_AUDIT=1 BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=60 \
    BSL_QA_AMBIENT_NATIVE=1 node tests/player-feedback.cjs --marco9-natural
done
```

**Caso focal aprovado:** chuva, semente 20261207, jogador
em Porto. Menor distância medida da picape ao pedestre:
**2,189**, acima dos **1,45** do motor, em 1.800 quadros.
A picape cedeu, parou na própria faixa e retomou até o
quadro 1512 (25,20 s), velocidade 2,108, sem mudar o
itinerário ou mover o pedestre por código de direção.
Nenhum impacto no seco ou na chuva nesse período.

**A candidata ainda reprova a matriz.** Com a janela de
1,05 s, São Bento passou os quatro casos de 60 s nas duas
sementes, e Porto/Vila passaram no seco e na chuva em
20261203. Chuva em Porto (60 s) e Vila (105 s), 20261207,
também não reproduziu o impacto antigo. Mas nesses dois
últimos ensaios, **no seco**, a picape parou sobre o
corredor do pedestre distante: o primeiro quadro abaixo
de 1,45 foi o 3486, a folga caiu a 0,475 e a picape já
estava parada o tempo todo nessa aproximação. A ausência
de `knockPed` não aprova isso. Na referência sem o patch,
Porto seco 20261207 não apresentou a intrusão (folga
mínima 1,815); no molhado a referência manteve os impactos
de São Bento.

**Contraprova de janela, 1,75 s:** subir para 5 amostras
de 0,35 s e alterar o filtro de 5,5 para 9 corrigiu
Porto 20261207 (mínimo seco 2,395), mas produziu a mesma
classe de intrusão no teste local de São Bento em
20261203 (91 quadros no seco, 49 na chuva; mínimas 0,455
e 0,177; veículo parado). Não adotar nenhum dos dois
horizontes como correção. O próximo desenho deve comparar
a chegada da pessoa e a ocupação da frente **e traseira**
do veículo no tempo, para escolher a parada antes do
corredor ou deixar o veículo já liberado desocupá-lo,
em vez de frear sobre o ponto de passagem. Não ampliar
indiscriminadamente o horizonte nem suprimir o pedestre,
a colisão, o sorteio ou as atualizações de outra cidade.

Rollback da candidata de 1,05 s: 24 comparações, ambos
os artefatos idênticos à referência anterior. Unitário
`tests/lane-expansion-unit.cjs` passou. Preservada a
proteção física estrita; só QA, relatório e patch não
aplicado neste checkpoint. Main, FPS nativo e validação da
readmissão não mudaram.

### 06/12, 15h de Fortaleza — janela temporal de travessia

Os horizontes fixos de 1,05 s e 1,75 s do checkpoint
anterior tratavam qualquer posição futura da pessoa
como uma ocupação imediata. A candidata temporal compara
amostras da caminhada (0,20 s, até 4,20 s) com o intervalo
em que a frente e a traseira podem ocupar cada trecho
do caminho. A projeção de liberação acumula o tempo
dos segmentos, reduz o avanço esperado em curva e
não presume aumento do alvo de velocidade. A frente
e a traseira não são recortadas na costura de segmentos.
Em conflito, a folga de frenagem é reservada **antes**
da travessia, leva em conta a aderência e só pode
reduzir velocidade. Nenhuma alteração de pedestres,
rotas, limite de impacto, RNG ou controles manuais.

Também foi necessário corrigir uma hipótese da primeira
sonda temporal: `walkPause` ainda não existe antes de
alguns pedestres atingirem o primeiro waypoint. Ler
`undefined <= 0` congelava sua previsão apesar de o
pedestre estar andando. O rastro no quadro 1364 mostrou
as 15 posições previstas iguais mesmo com movimento
entre quadros. A variante final usa a condição equivalente
à da caminhada real (pausa positiva impede previsão).

Na prova de Porto 30 s, chuva, 20261207, a picape começou
a limitar no quadro 1287 e retomou no 1511; menor
distância observada **3,832**, contra o raio de teste
inalterado de **1,45**. A sonda agora coleta também
vizinhanças de até 8, para registrar passagens seguras
que não chegam ao raio inicial de observação nem
vacuamente validar um caso sem pedestre presente.
A reprovação física a 1,45 vale andando e parado.

```sh
node tests/marco9-pedestrian-gap.cjs
node tests/lane-expansion-unit.cjs
export BSL_QA_AMBIENT_COMPLETE=1 BSL_QA_OPENING_RNG=1 BSL_QA_AMBIENT_PED=1
BSL_QA_SEED=20261207 BSL_QA_MAPS=porto BSL_QA_SECONDS=30 \
  BSL_QA_OPENING_AUDIT=1 node tests/player-feedback.cjs --marco9-natural
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_MAPS=porto BSL_QA_SECONDS=60 \
    BSL_QA_OPENING_AUDIT=1 node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_MAPS=vila BSL_QA_SECONDS=105 \
    BSL_QA_OPENING_AUDIT=1 BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1 \
    node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_MAPS=sertao BSL_QA_SECONDS=60 \
    BSL_QA_AMBIENT_NATIVE=1 node tests/player-feedback.cjs --marco9-natural
done
```

**Matriz final do recorte: 12/12.** Porto 60 s, Vila
105 s, São Bento 60 s, duas sementes e dois climas,
sem intrusão no raio medido dos dois atores ambiente,
sem impacto a eles atribuído e com população inicial
e saves preservados. Menor folga em toda a matriz:
**2,689** (Vila seca, semente 20261203, picape de São
Bento em segundo plano). As passagens em Porto, Vila
(incluindo os 150 quadros pós-Bica) e São Bento foram
concluídas. São Bento manteve ao menos uma volta da
picape e três do Fusca por caso, e devolução da picape
local aos 30,25/32,55 s. Esse intervalo não prova
ausência de espera prolongada em uma sessão mais longa.

**Comparação estrita com a prévia simples de referência:**
8/8 pares seguros; trajetória idêntica em **7/8**.
Porto chuvoso 20261207 voltou à paridade exata. Em Vila
chuvosa 20261207 restou diferença nas posições de
pedestres a partir da amostra de 75 s, sem diferença
nas rotas/poses locais dos veículos, população, eventos
de posse ou retornos. O comparador estrito continua
com código 1; não tratar essa diferença como paridade.
Para comparar, use os arquivos simples de `e46d97f` e
os completos deste ensaio, retire apenas o campo de
diagnóstico `rng` e o sufixo `-rng-ped` dos completos,
e rode `tests/marco9-abertura-paridade.cjs`.

Unitários de travessia e expansão passaram. Rollback
da prévia simples: 24/24, artefatos byte a byte iguais
aos anteriores. O escopo continua a prévia completa;
o jogo padrão e a geometria não mudaram. O patch
experimental do recorte anterior é histórico e só se
aplica sobre sua base `747f20d`. Próximo: investigar
a diferença tardia em Vila, alongar a prova de espera
e retomada, revalidar fila/transversal e readmissão
após viagem, e medir FPS nativo. Nenhuma integração à
main neste recorte.

### 06/12, 16h de Fortaleza — proteção nas rotas nativas de São Bento

A referência de `ab85af1` na chuva (Vila, 105 s,
20261207) atribuiu o impacto do quadro 4200 a uma
picape em circulação nativa: Estrada do Riacho → Rua
da Matriz → Estrada da Fazenda. Os metadados
`RUAS_LOOP_STEPS` e `ruaLocal` confirmam a origem;
não é carro de entrega, jogador, polícia, ônibus ou
um dos dois atores do circuito ambiente.

A extensão experimenta proteção pela origem da rota:
laços civis da malha em São Bento dentro da prévia
completa, com motorista autônomo, sem usar rua, modelo,
ID ou coordenada como seletor. O mesmo limitador fica
no `aiRoute` nativo, sem substituir a rota ou o
controlador de campanha. A ficha física observa os
quatro atores no início, e **qualquer impacto em São
Bento** reprova o ensaio estrito, inclusive sem
atribuição a um ator protegido. O jogo padrão não usa
esta regra.

**Contraprova importante:** só ampliar a cobertura
evitou o impacto do quadro 4200, mas em Porto 60 s
chuvoso, 20261203, parou a picape nativa sobre o
corredor do pedestre. Folga mínima 0,645, 58 quadros
fora do limiar, todos com o veículo parado. O
controle sem a extensão não mostrou esse efeito.
No quadro 1782 a previsão confundia o rumo atual
com a trajetória futura: o único conflito veio da
tangente curta do esterço, extrapolada para um
pedestre a 3,2 s. A picape já teria mudado de rumo
muito antes. Corrigido o modelo: a tangente auxilia
somente durante a reação de até 0,65 s; nos tempos
posteriores continua valendo a trajetória da malha.
O unitário distingue a tangente curta da rota e
mantém o teste de folga física em 1,45.

**Resultado do candidato final:** em Vila chuvosa,
a segunda picape cedeu antes da passagem (quadro 4163),
permaneceu fora do corredor no quadro do antigo
impacto (4200) e retomou no quadro 4291 (71,52 s),
na mesma rota. Distância mínima da segunda picape:
2,946. O ensaio pareado compara o carro/rota da
referência negativa e verifica a retomada depois da
travessia, não apenas um contador de impacto.

**Matriz:** 12/12 (Porto 60 s, Vila 105 s, São Bento
60 s; seco/chuva e duas sementes), mais o foco de
30 s. Nenhum impacto de São Bento, nenhuma intrusão
em 1,45 pelos atores observados; menor distância 2,433
no ensaio de Vila chuvosa 20261203. Porto conservou
duas devoluções por caso; Vila conservou quatro no
seco e três na chuva, com pós-Bica, e São Bento manteve
uma devolução e voltas completas dos circuitos. Sem
alteração dos saves. **Paridade estrita 8/8** com
simples de referência de `e46d97f`: papéis, posições
amostradas de pedestres e carros locais, rotas, eventos
e métricas idênticos em Porto/Vila. Comparação feita
removendo apenas o diagnóstico extra `rng`. Rollback
24/24, artefatos idênticos. Unitários de travessia e
expansão passaram. Os critérios de readmissão após
viagem, cobertura de espera longa e FPS nativo ainda
não foram encerrados; main intacta.

Reproduzir o caso longo em dois checkouts (referência
`ab85af1` com a sonda atual copiada e candidata final).
Preserve os JSONs, e não troque a referência negativa
por um ensaio já corrigido.

```sh
export BSL_QA_AMBIENT_COMPLETE=1 BSL_QA_OPENING_AUDIT=1 BSL_QA_OPENING_RNG=1
export BSL_QA_SEED=20261207 BSL_QA_MAPS=vila BSL_QA_SECONDS=105
export BSL_QA_BICA_NATURAL=1 BSL_QA_BICA_ACTIVE=1
# Referência: observação sem exigir quatro atores protegidos.
BSL_QA_AMBIENT_PED_AUDIT=1 node tests/player-feedback.cjs --marco9-natural
# Candidata: reprova qualquer impacto em São Bento.
BSL_QA_AMBIENT_PED=1 node tests/player-feedback.cjs --marco9-natural
node tests/marco9-native-ped-regression.cjs <JSON-referencia> <JSON-candidata>
```

## Fila e disputa transversal com auditoria de pedestres (06/12, 17h de Fortaleza)

**Objetivo e diagnóstico.** Repetir as provas do Acesso/Açude e
da Matriz, na prévia completa de São Bento, com as novas garantias
de travessia. A combinação das sondas antes reprovava no contador:
criar um veículo de QA consome sorteios de aparência antes do quadro 1.
Ignorar essa diferença ou zerar os sorteios esconderia variações
legítimas na simulação.

**Solução de QA.** `tests/marco9-rng-observer.cjs` registra os
estados anterior e posterior à criação real de cada veículo de QA,
sem alterar o valor nem a ordem dos sorteios. `tests/marco9-natural.cjs`
verifica a cadeia completa de estados até o último quadro e mede o
envelope dos veículos adicionados mesmo quando sua rota ainda não tem
a cobertura nativa. Mantém o elenco original de quatro atores,
o limite de 1,45 de distância aos círculos da carroceria e a
reprovação por qualquer impacto com pedestre em São Bento. A janela
de 75 s exige no mínimo duas tomadas e devoluções emparelhadas,
na mesma rota, sem salto ou controle pendente. O prognóstico de
passagem dos testes de fila e transversal não foi modificado.
Nenhum arquivo do jogo foi alterado.

```sh
export BSL_QA_MAPS=sertao BSL_QA_AMBIENT_NATIVE=1 BSL_QA_AMBIENT_COMPLETE=1
export BSL_QA_OPENING_RNG=1 BSL_QA_AMBIENT_PED=1 BSL_QA_SECONDS=75
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_AMBIENT_DENSE=1 node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_AMBIENT_CROSS=1 node tests/player-feedback.cjs --marco9-natural
done
# Unitários
node tests/marco9-pedestrian-gap.cjs
node tests/lane-expansion-unit.cjs
node tests/route-clearance.cjs
```

| Cenário | Clima | 20261203 | 20261207 |
| --- | --- | --- | --- |
| Fila | Seco | passou · 2,319 | passou · 3,588 |
| Fila | Chuva | passou · 5,000 | **reprovou · 0,484** |
| Transversal | Seco | passou · 2,319 | passou · 3,588 |
| Transversal | Chuva | passou · 5,776 | passou · 3,832 |

Valores: distância mínima observada entre pedestre e círculo de
veículo acompanhado. Em cada caso foram registrados 4.500 quadros
por ator adicional. Os dois atores sintéticos da fila circulam em
cópias não registradas da rota do popular; foram medidos desde o
nascimento e não chegaram a menos de 8 de um pedestre. No
transversal, o compacto de QA entrou na cobertura do controlador
após se unir à rota original (3.726 quadros no seco e 3.710 na chuva).
O popular esperou 548/540 quadros no seco/na chuva com distância
positiva e retomou 3,03/3,32 s depois da liberação. No transversal,
passou antes do compacto (12,12/14,23 s no seco, 12,28/14,55 s na
chuva). Em todos os rastros, inclusive o reprovado, a prévia
registrou duas devoluções na mesma rota, sem salto; isso não
compensa uma falha física.

**Bloqueio reproduzível.** Na fila chuvosa, semente `20261207`,
a picape civil nativa Riacho → Matriz → Fazenda (id 51 no ensaio,
não um ator artificial) entra na folga do pedestre antes de
`knockPed` no quadro 1898 (31,63 s), com velocidade 3,504.
A menor distância foi 0,484 no quadro 1892. Na mesma janela
transversal, semente e chuva, não há contato. O menor caso
aprovado ficou em 2,319. A sonda antiga não registrava reduções
de velocidade para essa picape nessa rodada de fila, embora
a identificasse como elegível. O impacto coincide com uma posse
da guia; antes de ajustar a geometria, confirmar a identidade
dessa posse quadro a quadro e auditar se (e por qual caminho) o
limitador de pedestres é chamado na guia em relação a `aiRoute`.
Não mascarar a falha simplesmente baixando a velocidade de
impacto ou suprimindo sorteios/veículos. A opção completa ainda
não pode ser promovida. Readmissão após viagem e FPS nativo
continuam pendentes.

**Contraprovas.** O ensaio nativo de 60 s sem atores adicionais,
semente `20261207`, passou nas duas condições e gerou JSON byte
a byte igual ao checkpoint anterior. A sonda local focal da fila,
sem alterar runtime, repetiu o impacto e não observou chamadas a
`pedestrianSpeed` para a picape id 51 nos quadros 1750–1900 na
chuva; no seco houve 82 chamadas nesse intervalo. Isso delimita
a próxima investigação ao caminho de atualização do ator naquela
janela, sem justificar ainda uma correção de trajetória.

## O mesmo contrato de travessia durante a posse da guia (06/12, 18h de Fortaleza)

**Diagnóstico confirmado.** Instrumentando o impacto já conhecido,
o único testemunho foi a picape civil nativa id 51, **dona da
guia** no quadro 1898, estação 72,341. A observação usa o referencial
do controlador, não apenas a coincidência de haver alguma tomada
ativa. `Marco9Campaign.tick` passava pela guia e não chamava
`aiRoute`; portanto o limitador nativo não era executado para esse
ator durante a passagem.

**Estratégia.** Injetar um limite opcional de velocidade no
controlador de faixa, menor ou igual aos limites já calculados
para fila, preferência e parada, e usar a mesma previsão de
pedestre e carroceria com a guia finita efetivamente percorrida.
Ativar só na prévia completa, ainda exigindo a elegibilidade
civil registrada de São Bento. Não alterar steer, controles do
jogador, pé de NPC, rotas, colisores, física de impacto ou
demais perfis de direção. A guia usa a capacidade de frenagem
do próprio pedal limitado, em vez daquela do motor nativo.
Nenhuma exceção por ator, rua, semente ou clima.

**Contraprova inicial rejeitada.** Somente ligar a proteção à guia
no horizonte de 4,2 s elimina o impacto anterior na fila chuvosa
`20261207`: mínima 2,807, parada antes da travessia e
duas devoluções aos 36,98/77,53 s. No entanto, a fila chuvosa
`20261203` mostrou distância 0,420, mesmo com a picape parada.
Nesse rastro, a primeira frenagem já ocorre no quadro 1803 a
3,057 m/s; para no 1879, mas no local de futura passagem do
pedestre, que chega no quadro 2058. Portanto não é suficiente
só zerar a velocidade no ponto tardio; o carro precisa esperar
mais cedo, ainda fora da envoltória.

**Segunda contraprova, também rejeitada.** Acrescentar à
previsão de pedestres o tempo teórico de frenagem de 5 m/s
na guia (~1,74 s) não antecipa a primeira frenagem no caso
chuvoso `20261203` (ainda quadro 1803). Sem impacto, mas a
distância mínima cai a 0,397 e o retorno da segunda tomada
ainda está pendente aos 85 s. Em `20261207`, fila e
transversal passam a 85 s no seco e na chuva, com duas
devoluções sem salto; a fila chuvosa mínima é 2,807, e a
transversal chuvosa, 2,744. A fila seca `20261203` passa
com mínima 2,340. Unicamente na versão inicial de 4,2 s,
Porto 60 s e Vila 105 s (seed 07) passaram, e rollback 12/12
foi byte a byte igual à referência. Preservamos as falhas
na documentação e **nenhuma das variantes altera o jogo
neste checkpoint**.

A variante de janela maior ficou preservada como patch de QA,
não habilitada. Em cópias isoladas deste checkpoint, execute a
contraprova original com `BSL_QA_SECONDS=75 BSL_QA_AMBIENT_DENSE=1
BSL_QA_SEED=20261207`, sem aplicar o patch (falha esperada:
impacto no quadro 1898). Em outra cópia aplique
`tests/fixtures/marco9-protecao-guia-experimental.patch`,
repita com 85 s e compare os JSONs:

```sh
export BSL_QA_MAPS=sertao BSL_QA_AMBIENT_NATIVE=1 BSL_QA_AMBIENT_COMPLETE=1
export BSL_QA_OPENING_RNG=1 BSL_QA_AMBIENT_PED=1 BSL_QA_SEED=20261207 BSL_QA_AMBIENT_DENSE=1
# Cada comando em um checkout separado; não aplicar no branch publicado.
BSL_QA_SECONDS=75 node tests/player-feedback.cjs --marco9-natural
git apply tests/fixtures/marco9-protecao-guia-experimental.patch
BSL_QA_SECONDS=85 node tests/player-feedback.cjs --marco9-natural
node tests/marco9-guide-ped-regression.cjs <JSON-base-75s> <JSON-experimental-85s>
# A contraprova que bloqueia a variante, mesmo sem knockPed:
BSL_QA_SEED=20261203 BSL_QA_SECONDS=85 node tests/player-feedback.cjs --marco9-natural
```

**Próximo.** Capturar os segmentos e a janela explícita de cada
pedestre na aproximação em `20261203`: comparar o instante de
liberação estimado da traseira com a velocidade/pose observada
na curva, sobretudo o perfil de velocidade da guia, não só
seu comprimento. Buscar um ponto de espera antes da região
de conflito com margem para a carroceria, sem reduzir 1,45,
suprimir passagem de pedestre, mudar a pista ou adiar
artificialmente a liberação. Mantêm-se pendentes a matriz
de campanha, readmissão e FPS nativo. Não integrar ainda.

## Costura da previsão com a guia durante a travessia (06/12, 19h de Fortaleza)

O rastro da fila chuvosa `20261203` discrimina a causa.
Antes do quadro 1803 o pedestre já seguia para leste na
mesma linha: não mudou de intenção nesse quadro. No 1802,
nenhuma das 90 combinações de posição prevista do pedestre
e segmento da guia piorava a janela de passagem. No 1803,
uma única combinação mudou a decisão. Ela vinha do primeiro
segmento, de só 0,262 m, construído da posição real até
o próximo ponto amostrado. O pequeno erro lateral criava
uma falsa curva: a direção desse segmento era aproximada
por (−0,825; −0,565), em vez da direção seguinte da guia
(−0,567; −0,824). A curva falsa fez o cálculo apontar
sobreposição: pedestre a 3,8 s e estimativa de liberar a
traseira em 3,67 s. O freio desnecessário colocou o carro
precisamente na passagem futura.

A prévia completa agora aplica o limite comum de pedestres
também durante a posse, seguindo a posição projetada na guia.
Para prever os primeiros metros, distribui o desvio lateral
real ao longo da faixa e converge à guia dentro do alcance
máximo de antecipação do esterço (4 m). Isso evita que o
ponto de amostragem mais próximo, por si só, vire uma curva
da previsão. Conserva a tangente física na reação curta, o
fim finito da guia, os limites já impostos à velocidade, e
a elegibilidade da rota original. Não muda a direção real,
nenhuma trajetória cadastrada, pedestres, colisores nem o
limiar de 1,45. Não afeta a prévia simples, o carro do
jogador, ônibus ou missões.

A prova de fila chuvosa `20261203` voltou a manter a
passagem livre: distância mínima **5,000** e duas devoluções aos **32,55/68,97 s**.
Em `20261207`, o antigo impacto confirmado aos 31,63 s
não ocorreu. A picape parou aos **31,70 s**, com distância
3,250, retomou aos **34,00 s** e devolveu o controle na mesma
rota aos **36,98/77,55 s**. A distância mínima da picape foi
**2,843**, incluindo a segunda passagem. O gate de 75 s do
check anterior não foi enfraquecido: quando há uma espera
legítima por pedestres, a segunda volta pode ficar pendente
aos 75 s. A prova adicional de 85 s exige que as duas
devoluções realmente ocorram, sem pendência, sem salto,
sem contato e na mesma rota.

```sh
export BSL_QA_MAPS=sertao BSL_QA_AMBIENT_NATIVE=1 BSL_QA_AMBIENT_COMPLETE=1
export BSL_QA_OPENING_RNG=1 BSL_QA_AMBIENT_PED=1 BSL_QA_SECONDS=85
for seed in 20261203 20261207; do
  BSL_QA_SEED=$seed BSL_QA_AMBIENT_DENSE=1 node tests/player-feedback.cjs --marco9-natural
  BSL_QA_SEED=$seed BSL_QA_AMBIENT_CROSS=1 node tests/player-feedback.cjs --marco9-natural
done
node tests/marco9-guide-ped-regression.cjs <JSON-1a5ffe4-75s> <JSON-atual-85s-seed07>
node tests/marco9-guide-projection.cjs
```

Na matriz de São Bento a 85 s, **8/8** cenários passaram
(fila e transversal, seco e chuva, duas sementes). Mínimo
global 2,380; nenhum impacto pedestre em São Bento, nenhum
toque de veículo, salto, invasão de pista ou colisor nos
atores acompanhados. Ambas as devoluções ocorreram em cada
caso, com os mesmos atores de tráfego e o save intacto.
Unitários de projeção, travessia, expansão e obstáculo passaram.
O ensaio de Porto (60 s, duas sementes) e Vila (105 s, seed
20261207) passou seus critérios de paridade: os JSONs são iguais
ao checkpoint `afd342d` removendo somente a nova anotação de
posse num testemunho de Porto. Rollback 24/24, byte idêntico
nas duas sementes.

**Limite de escopo e próximo recorte.** A anotação de Porto
identificou que, num impacto já presente no baseline do
Mercado chuvoso, a popular id 45 estava sob controle da guia
(estação 43,438, quadro 3209, seed `20261203`). A paridade
com a versão anterior não prova segurança nessa cidade.
Antes da matriz final, reprovar esse caso por teste explícito
e validar a proteção em Porto e Vila nas conexões
qualificadas, sem assumir que todos os impactos do
trânsito de fundo pertencem ao novo controlador. Preservar
retomada da Bica, controles, missões e saves. Readmissão
após viagem e FPS nativo continuam pendentes. A correção
de São Bento fica apenas na prévia da branch de expansão;
não integrar à main. O patch da seção anterior é histórico,
para replay a partir de `1a5ffe4`, não para aplicar sobre este
checkpoint.

## Proteção nas posses qualificadas de Porto e Vila (06/12, 20h de Fortaleza)

A sonda ampliada reproduziu no baseline `8d1e142` o
impacto do popular do Mercado, seed `20261203`, chuva,
quadro 3209, estação 43,438. O testemunho é inequívoco:
a geometria do impacto e o ocupante real da guia coincidem.
O teste anterior media São Bento e não reprovava esse
contato de Porto.

A proteção segue a **posse qualificada** em vez de depender
do mapa onde já autorizamos proteger o tráfego nativo. Os
critérios de veículo civil, rota registrada, região correta,
sem jogador ou serviços, continuam iguais. A guia só chega
do catálogo de conexões da prévia completa. No trânsito
nativo da cidade nada muda; São Bento mantém sua cobertura
original. Não há regra especial para a rua do Mercado, para
uma semente, ou para um ator.

O modo de teste `BSL_QA_GUIDE_PED=1` soma à sonda existente as
posses pela identidade real dos veículos antes e depois do
passo (incluindo devoluções). Reprova impactos atribuíveis
ao controlador, invasão da folga 1,45, saída de pista,
colisões ou salto nos atores controlados. Não altera a
simulação nem trata os impactos remanescentes de atores
legados como se fossem do controlador.

```sh
export BSL_QA_OPENING_AUDIT=1 BSL_QA_OPENING_RNG=1 BSL_QA_AMBIENT_COMPLETE=1
export BSL_QA_AMBIENT_PED=1 BSL_QA_GUIDE_PED=1 BSL_QA_MAPS=porto
# Baseline: 8d1e142 mais somente a sonda de posse (falha esperada).
BSL_QA_SEED=20261203 BSL_QA_SECONDS=60 node tests/player-feedback.cjs --marco9-natural
# Correção: mesma preparação de cena, com tempo para confirmar a devolução.
BSL_QA_SEED=20261203 BSL_QA_SECONDS=75 node tests/player-feedback.cjs --marco9-natural
node tests/marco9-mercado-ped-regression.cjs <JSON-baseline-60s> <JSON-corrigido-75s>
```

**Provas.** Na repetição do Mercado chuvoso, o popular
estava parado fora da passagem no quadro 3213 (53,55 s),
com distância 3,197. A menor distância foi **2,965**,
a retomada ocorreu no quadro 3336 (55,60 s), e a
devolução na mesma rota terminou a segunda passagem aos
**61,32 s**, sem salto. O teste de 60 s preserva a
observação de posse pendente na chuva, e a janela de 75 s
comprova a devolução efetiva. No seco ela comprova duas
devoluções; uma terceira posse, iniciada aos 68,50 s,
não conta como devolvida. O comparador exige duas
passagens completas em ambos os pisos e não admite
pendência na chuva.

Porto 60 s em duas sementes (quatro casos), Vila 105 s em
dois climas e fila de São Bento 85 s em dois climas
passaram com a sonda de posse. Todos os atores controlados
mantiveram o envelope e não produziram `knockPed`.
Comparadas com o checkpoint anterior e retiradas apenas as
novas observações da guia, Vila e São Bento são idênticos.
Rollback 24/24 byte idêntico; unitários de projeção,
travessia, expansão e desvios passaram. O trânsito
legado de Porto no seco da semente `20261207` ainda tem
impactos já existentes de atores **sem** posse, fora
desta correção. O escopo aprovado aqui é o controlador
novo, não toda colisão do jogo.

**Próximo gate.** Readmissão depois de Porto → Vila,
incluindo o concorrente real que ganha a guia primeiro
em `20261207`; comprovar posse única, retomada e liberação
sem forçar a entrada de um veículo. Revalidar comandos do
jogador, missão e save nos modos simples e completo, e
medir FPS renderizado no hardware antes de qualquer
integração definitiva. Main intacta.

### 06/12, 21h (Fortaleza) — identidade da posse após Porto → Vila

**Diagnóstico, sem mudança no jogo.** O critério antigo de readmissão
permanece: não declara aprovação só porque outro carro recebeu a guia.
A nova observação em `tests/marco9-entrega.cjs` registra a identidade
de cada posse, a assinatura de qualificação e a devolução no tick
do próprio NPC. A auditoria física inclui o quadro da devolução e
verifica rota preservada, limite da pista, colisores, contato com
outro veículo, salto, cidade e acionamento indevido do legado.

Na seed `20261207`, nas prévias simples **e** completa, o ator
observado como concorrente foi a mesma picape nativa da
**Baixada da Feira → Rua principal**, id de observação 12
(não é ID do jogo). Depois da finalização do veículo de Porto,
houve uma aquisição e uma devolução em Vila, sem retirada ou
liberação por perda de rota, eventos sem dono ou sobreposição de posses:

| Clima | Tomada → devolução (quadros da janela de observação) | Maior deslocamento/quadro | Invasões/contatos/sólidos |
| --- | ---: | ---: | ---: |
| Seco | 448 → 998 | 0,1237 m | 0/0/0 |
| Chuva | 352 → 1005 | 0,1231 m | 0/0/0 |

A picape devolveu para a mesma rota, sem ajuste de pose no instante
da passagem de controle. O popular id 11 (Bica → Rua principal)
escolhido pela sonda por **qualificação geométrica** não podia
receber a guia no ponto de teste inicial: a montagem física
(`bindExisting`) recusava no quadro 1. No seco o popular estava
apto no quadro amostrado 720, com a picape ainda na guia. Ao fim
da janela de 35 s, continuou na rota original, sem a posse, em
trecho de outra ligação sem prova. Em chuva não houve amostra
apta de 120 em 120 quadros; essa frequência não elimina a
possibilidade de uma janela mais curta. Não foi demonstrada
espera indefinida nem ordem correta para toda futura disputa.
O teste original continua **viagem 0/2, interior 2/2** em cada
prévia. A comparação pareada exige que, sem as notas de posse,
ambos os resultados sejam idênticos ao artefato anterior.
A porta da casa da Marta continua sem novas posses no interior
e deixa o segundo carro usar e devolver a guia após a saída.

**Reprodução:** arquivar o JSON de `5c44a00` e rodar o mesmo comando
nesta revisão, com e sem `BSL_QA_AMBIENT_COMPLETE=1`:

```sh
BSL_QA_SEED=20261207 node tests/player-feedback.cjs \
  --marco9-entrega --marco9-entrega-campanha \
  --marco9-entrega-transicao --marco9-entrega-readmissao
node tests/marco9-travel-owner-regression.cjs baseline.json simples.json completa.json
```

O primeiro comando grava JSON antes do assert da readmissão.
O comparador verifica a contraprova e a não interferência da sonda,
**não** libera a readmissão. Este recorte não mexe na regra de
preferência, não tira a picape, não afrouxa limites/asserções.
Próximo: prova de viagem sem reposicionar o residente de Vila,
e observação de janela física/chegada e retomada do popular
numa volta posterior. Se a espera for reproduzível com janela
livre, diagnosticar sem reservar a guia ao NPC da sonda. Ainda
pendem regressões finais e FPS renderizado no PC. Não promover.

### 06/12, 22h (Fortaleza) — retomada dos residentes após Porto → Vila

**Controle experimental aditivo.** O teste antigo continua disponível
com os mesmos critérios. A opção `--marco9-entrega-viagem-natural`
mantém o mesmo ponto dirigido de saída em Porto, mas não move,
reorienta, altera a velocidade ou o índice dos 13 residentes de
Vila. O popular da Bica é identificado pela rota já existente.
O ensaio avança 90 s de simulação depois da devolução da posse de
Porto e seu intervalo de observação. No tick de cada aproximação
do popular registra a disponibilidade física e se a guia está livre.
A validação exige nenhuma posse perdida durante a troca de
instrumentação, uma única posse por vez, devolução na mesma rota,
nenhum salto, contato, colisão com sólido ou saída da pista para
cada veículo com guia, e que o popular realmente entre por uma
janela física livre. A rota e a presença de todos os residentes
são conferidas ao fim. O teste não simula FPS real nem é prova
de trânsito integral com pedestres: o desenho de transição
dirigido anterior já não conserva os pedestres.

Seed `20261207` (quadros relativos ao início da observação em
Vila, a 60 passos/s):

| Clima | Picape: primeira posse | Popular da Bica: posse(s) | Total de devoluções em Vila |
| --- | ---: | ---: | ---: |
| Seco | 448 → 998 | 1007 → 1540; 3557 → 4095 | 4 |
| Chuva | 352 → 1005 | 3398 → 4042 | 3 |

No seco, a primeira janela física livre abre aos 1000 e o popular
assume aos 1007. Na chuva, a primeira janela do popular (909–960)
coincide com a picape em posse. O popular passa em legado, completa
a volta sem trocar de rota e toma o controle na próxima janela
livre (3393–3398). Não era necessário furar a fila ou reservar a
guia para um modelo. Nos dois climas, nenhuma invasão, contato com
veículo ou colisor do popular durante os 90 s e nenhuma posse
duplicada. O carro de Porto conclui na origem e mantém o save
intocado. Não houve mudança no jogo ou no teste dirigido antigo.

```sh
BSL_QA_SEED=20261207 BSL_QA_AMBIENT_COMPLETE=1 node tests/player-feedback.cjs \
  --marco9-entrega --marco9-entrega-campanha \
  --marco9-entrega-transicao --marco9-entrega-readmissao \
  --marco9-entrega-viagem-natural
```

Use `BSL_QA_AMBIENT_COMPLETE=0` para a prévia simples. Preserve
o JSON separado da prova dirigida. Para revalidar controles,
use `--marco9-entrega --marco9-entrega-campanha --marco9-entrega-teclado`
com e sem `--marco9-entrega-mesmo-carro`; para progresso use
`--marco9-entrega --marco9-entrega-campanha --marco9-entrega-missao-save`.

**Regressões de campanha.** Na prévia completa, teclado 4/4
(mesmo carro e outro, nos dois climas), missão e save 2/2
(corrida de táxi paga exatamente uma vez, 602, saldo final
1836; recarga na prévia e no jogo padrão preserva o progresso).
O artefato da readmissão dirigida de `20261207` é idêntico
byte a byte ao checkpoint anterior; a hipótese artificial
de que o primeiro popular reposicionado deve vencer continua
negativa (viagem 0/2, interior 2/2). A execução sem
reposicionamento não depende dessa hipótese. Os resultados
de posse em Vila foram iguais na prévia simples e na
completa, e na completa com a seed adicional `20261203`.
A segunda seed não criou um perfil de tráfego diferente
neste recorte; não a conte como uma segunda configuração de
densidade. `main` intacta. Próximo: comparação renderizada
da campanha no hardware real, com sessão isolada, perfis
iguais, FPS e p95 de quadro seco/molhado; preservar casos de
controle/regressão e não confundir passo fixo com FPS.

### 06/12, 23h (Fortaleza) — bancada de FPS renderizado da campanha

O teste da campanha usa o navegador de verdade, com o loop, físicas,
chuva, pedestres e renderizador normais. Não chama `tick(n)`, não
movimenta ou remove veículos, não cria uma rota e não disponibiliza
novo modo no jogo. Inicia pelo botão Continuar com save sintético
em contexto separado por amostra, local de reaparecimento normal da
cidade e câmera do jogador parado, sem som ou captura do mouse.
Congela apenas a troca para outro
tipo de clima durante o recorte, sem alterar intensidade ou aderência.

- **Base**: jogo padrão. **Prévia OFF**: rotas da prévia completa
  carregadas desde o início, sem armar o piloto. **Prévia ON**:
  mesmo cenário e rotas da prévia, piloto acionado pelo botão.
  Assim se separam custo das rotas já preparadas e custo do piloto.
- O comparador verifica cidade, clima, pose inicial, resolução,
  backend e a assinatura de posições/estados dos atores em OFF/ON.
  Resolução 1280×800, preset Leve e canvas 960×600 (pixel ratio 0,75).
  Guarda a GPU reportada pelo WebGL, população, cobertura da posse,
  tempo de simulação e de parede, FPS médio, p95 de quadro, 1% low,
  pior quadro e picos acima de 50/100 ms.
- Por cidade e clima, o padrão é duas ordens invertidas, aquecer
  8 s e medir 100 s em cada modo. Rejeita janela oculta, quadros sem
  render, pausa, troca de cidade/clima, mudanças no save, ausência
  de WebGL de hardware ou ausência de aquisição/devolução na
  amostra ON. Exporta JSON inclusive se uma amostra falhar. O
  comparador não declara aceite: avalie variação entre repetições
  e a diferença ON/Base e ON/OFF, sem misturar cidades ou climas.

Rodar no navegador da JJ isolado e com a máquina ociosa. Em
PowerShell (do checkout de teste, nunca do perfil pessoal):

```powershell
$env:BSL_FPS_MAP = 'porto'      # depois vila e sertao
$env:BSL_FPS_WEATHER = 'seco'  # e chuva para cada cidade
Remove-Item Env:BSL_FPS_SMOKE,Env:TRAFFIC_SOFTWARE -ErrorAction SilentlyContinue
node tests/player-feedback.cjs --marco9-campaign-fps
```

O teste é uma espera no jogo renderizado, leva aproximadamente
11 minutos por par cidade/clima na configuração padrão.
`BSL_FPS_ORDER_OFFSET=0,1,2` permite começar por outro perfil
nos pares seguintes. `BSL_FPS_SMOKE=1` é apenas verificação do
instrumento: permite GPU de software e duração curta, com JSON
separado e sem valor de aceite. Não usar seus números para
decidir promoção. Ainda falta olhar a campanha em movimento
na JJ se a cena estática não exercitar o controlador ou não
representar bem o recorte; a medida não substitui prova funcional.

**Prova do instrumento (nuvem, não hardware):** 9/9 amostras
renderizadas curtas: Base, OFF e ON em Porto seco, Vila com chuva
e São Bento com chuva. Usaram o mesmo save sintético, 57 carros
e 162 pedestres no mundo (38/13/6 carros locais), nenhuma janela
oculta ou callback sem desenho, e GPU identificada como SwiftShader.
No protótipo que esperava `DOMContentLoaded`, o trânsito da
tela inicial podia avançar por números diferentes de quadros.
O comparador rejeitou Porto e Vila por assinaturas OFF/ON
distintas. O teste agora inicia pelo botão na primeira microtarefa
após o jogo estar pronto, antes do primeiro quadro, sem interceptar
o loop. Depois disso as assinaturas OFF/ON bateram nos três pares.
Regressão `--marco9-launch` também passou, com menu, desarme e
save preservados. Não se infere impacto real de FPS nem cobertura
de posse desses 3 s. JJ indisponível, hardware ainda pendente;
sem alteração em runtime, sem integração à `main`.

### 07/12, 0h (Fortaleza) — ensaio reversível de integração

**Escopo:** pré-checagem local, sem publicar ou ativar código na
`main`. Comparados os SHAs completos: base
`b80c7f144f3635853ad35f7e47539a6d91506dd6`, candidato QA
`461efc5754a2068f3c3c12623847320ac81edf25`.

- A base é ancestral do candidato e permite avanço direto: `0 / 79`
  commits exclusivos (base/candidato), e `git merge-tree --write-tree`
  produziu a própria árvore do candidato
  (`f3da3cfeabd4b62cdedb883421be627ec60600b5`). Preservados
  238cc3c, bae18f0, 900b3b9, 5c44a00 e a7d7376 na ancestralidade.
  Comparação: 70 arquivos, 26 em `js/`, 37 em `tests/`, 7 na
  raiz; sem alteração em `assets/` ou `package-lock.json`.
  PRs independentes #4 e #11 continuam fora da promoção.
- Recuperei a árvore exata anterior
  (`84ea5f2f29d80dcda3f3d210375583a622df6304`) aplicando o diff
  binário inverso em **um índice descartável**, com
  `git apply --cached --check` seguido de `git apply --cached`.
  Reapliquei o diff direto no mesmo índice e recuperei a árvore
  candidata exata. Não escrevi no checkout normal, nos saves nem
  em refs remotas. A cópia de QA conferiu byte a byte com todo
  `js/` e `index.html` da variante examinada.
  A prova vale para os dois SHAs deste ensaio. Se houver atualização
  concorrente ou commits posteriores a preservar, recalcule e
  revise o revert; não usar reset nem sobrescrever a main.
- O jogo padrão continua acessível sem parâmetro. Para exercer o
  controlador em campanha, use `/?marco9=campanha-completa` no
  servidor local do repositório, Continuar, e **Ativar piloto de
  campanha**. Desligar o botão encerra a posse com segurança mas
  mantém as rotas da prévia na sessão; voltar para a página sem o
  parâmetro em nova sessão recupera também as rotas padrão.
  A prévia não é ativação automática no jogo padrão.
- Antes de publicar: concluir e revisar o A/B de GPU da campanha;
  atualizar refs e rever alterações concorrentes; verificar os
  testes funcionais e o reverso contra os SHAs finais. Só então
  integrar, verificar a main e abrir a versão jogável com save
  sintético e os dois modos. Entregar o caminho de acesso sem
  sobrescrever a cópia do jogador. A auditoria Cidade Viva Marco 0
  só começa em branch separada depois do encerramento do trânsito.

Para reproduzir a recuperação sem tocar no índice de trabalho,
em clone descartável, com os dois SHAs já presentes (Bash):

```sh
base=b80c7f144f3635853ad35f7e47539a6d91506dd6
candidate=461efc5754a2068f3c3c12623847320ac81edf25
git merge-base --is-ancestor "$base" "$candidate"
test "$(git merge-tree --write-tree "$base" "$candidate")" = "$(git rev-parse "$candidate^{tree}")"
tmp=$(mktemp -d)
(
  export GIT_INDEX_FILE="$tmp/index"
  git read-tree "$candidate" &&
  git diff --binary "$candidate" "$base" > "$tmp/inverso.patch" &&
  git apply --cached --check "$tmp/inverso.patch" &&
  git apply --cached "$tmp/inverso.patch" &&
  test "$(git write-tree)" = "$(git rev-parse "$base^{tree}")"
)
```

**Regressão local:** 24/24 verificações em `--marco9-rollback`
para `20261203` e `20261207`, fingerprints iguais entre jogo
padrão, prévia simples não armada e prévia simples desarmada.
Os dois JSONs são idênticos byte a byte aos de `5c44a00`.
Testes feitos com o mesmo runtime da branch, não com uma
reescrita de regras ou nova migração de save.

**Calibração do comparador (nuvem, Porto com chuva,
`20261203`):** com 95 s de parede e a ordem ON → Base →
OFF, os três modos passaram a verificação do instrumento.
O modo ON testemunhou uma tomada e uma devolução, com um
popular sob guia em 340 quadros amostrados. Os 95 s de parede corresponderam a apenas
24,22 s de simulação em ON: demonstração do contador de
atividade sob SwiftShader, **não** medida que possa aprovar
o desempenho na máquina do jogador. Não houve alteração no
instrumento nem no produto nesta rodada.

```sh
BSL_FPS_SMOKE=1 BSL_FPS_SECONDS=95 BSL_FPS_WARMUP=3 \
BSL_FPS_MAP=porto BSL_FPS_WEATHER=chuva BSL_FPS_ORDER_OFFSET=2 \
BSL_QA_SEED=20261203 node tests/player-feedback.cjs --marco9-campaign-fps
```
