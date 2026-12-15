# Marco 9 · diagnóstico da Linha 230

Ponto de partida: `31a3ba7ed5b2b729b877b2f9859c423ed7978a5d`, recorte das duas curvas aprovado
na JJ. Esta branch não muda o ônibus nem habilita o piloto no
trânsito padrão. O primeiro objetivo é separar a geometria dos
corredores, a condução e o estado de serviço da Linha 230.

## O que já existe

- Em `js/bus230.js`, Mirante e Beira-Mar têm trajetos especiais
  de chegada e saída guardados em `before` e `after`. O Mirante
  sobe a Ladeira da Saudade, atende no balão e desce; Beira-Mar
  segue pelo corredor exclusivo e retorna no fim da avenida.
- Os recortes do piloto atual só aceitam populares existentes.
  O ônibus mantém o controlador legado. Não ampliar o filtro
  de veículo para o ônibus antes de medir a carroceria inteira.
- `node tests/player-feedback.cjs --marco9-campaign-baseline`
  é a referência do trajeto, parada e retorno ao ponto seguinte.
  Resultados 10/10 foram obtidos na correção da frota antes deste
  recorte. Repetir no SHA de trabalho e não confundir a suíte
  dirigida com uma volta completa sob carga real.

## Primeira entrega

1. Registrar entrada, chegada, tempo de parada, saída e
   confirmação do ponto seguinte, com largura, balanços e
   altura da carroceria amostrados. Medir a rota legada antes
   de propor correção: se houver trecho fora da faixa, identificar
   se é desenho do piso, curvatura, altura ou trajeto.
2. Repetir ambos os sentidos na Beira-Mar e a chegada/descida
   do Mirante com tráfego, incluindo saída obstruída e fila.
   Identificar em separado observação em piso molhado e
   reação quando o jogador entra ou desce. Não usar save real.
3. Só então escolher um único trecho e uma ativação opcional
   que mantenha `BUS.stops`, a sequência de paradas, embarque,
   desembarque e o retorno seguro ao controlador anterior.
   Nunca reposicionar o ônibus para esconder travamento.

Bloqueadores: perda da parada, ponto seguinte não alcançado,
carroceria na calçada, colisão nova, ônibus parado de forma
persistente, perda de controle do jogador ou regressão de
desempenho. Comparar com a rota original e manter a main intacta
até cumprir as condições de liberação do Marco 9.

## Linha de base medida · 04/12/2026

Quatro execuções dirigidas da campanha legada em Chromium, passo
de 1/30 s, sem medir FPS, até o ponto seguinte ou 400 s. Um ônibus
da linha percorreu cada rota original desde o ponto anterior,
com tráfego da campanha (até 58 outros veículos), sem tocar num
save real. A chuva manteve o parâmetro de piso molhado em 0,65.
A sonda usa nove pontos em um retângulo conservador de
12,42 × 2,90 m (extremos, meios e centro), e amostra a cada
0,1 s no trecho especial. Isso não é uma captura do modelo em
pixels nem uma afirmação de contato físico.

| Trecho | Piso | Chegada | Parada | Ponto seguinte | Maior imobilidade em marcha |
|---|---|---:|---:|---:|---:|
| Mirante | Seco | 54,8 s | 8,0 s | 142,4 s | 0,03 s |
| Mirante | Molhado | 152,0 s | 8,0 s | 256,5 s | 4,73 s |
| Beira-Mar | Seco | 85,4 s | 8,0 s | 202,4 s | 2,97 s |
| Beira-Mar | Molhado | 139,6 s | 8,0 s | não chegou em 400 s | 235,8 s |

Nenhum contato com outro veículo foi observado nas amostras.
No balão do Mirante, o canto dianteiro esquerdo ultrapassou o piso
em todas as 80 amostras de parada nos dois pisos, enquanto o teste
de estrada do jogo, que tem exceção por eixo para a Linha 230,
marcou zero. Houve extrapolações também na entrada e saída.

Na Beira-Mar molhada, o ônibus saiu normalmente do ponto, mas
travou no retorno final. A sonda focada reproduziu o travamento
sem outro veículo a 18 m. O eixo estava dentro do piso, perto
de x 149,63 / z 323,96, porém a frente excedeu o limite leste.
As sondas de movimento de 0,10 m na direção atual e na direção
do próximo ponto foram bloqueadas e ambas encontraram a caixa
estática [152,45;317,75]–[152,95;318,25], coerente com o poste
do calçadão. O rumo do ônibus divergia 1,39 rad do alvo. O
primeiro candidato deve ajustar a entrada, o arco e a retomada
com folga para a carroceria, preservando poste, colisão, ponto,
parada e sentido. Não afrouxar a colisão nem aceitar só o eixo.

A suíte anterior da campanha permaneceu 10/10; por isso não
detectava esse caso. Reproduzir com
`node tests/player-feedback.cjs --marco9-linha230`; a opção
`--marco9-linha230-foco` roda só o retorno molhado e registra
os primeiros 12 s do travamento. O bloqueio da Beira-Mar e a
margem do Mirante impedem ampliar o piloto para a Linha 230.

## Treino no laboratório

Abra **Laboratório de trânsito → Treino da Linha 230** ou
`/?mode=laboratory&cenario=linha230`. Escolha Mirante ou
Beira-Mar, seco ou molhado, e use **Preparar / reiniciar**.
Há controles de iniciar, pausar, retomar, acompanhar o ônibus,
embarcar e descer quando ele parar. O painel mostra fases da
viagem, tempo de parada, contorno e contato. Se o ônibus ficar
parado em marcha por 45 s, mostra o bloqueio: o treino não
empurra nem apaga o ônibus para esconder a falha.

O treino inicia na entrada do trecho com os pontos da rota
legada, não no ponto anterior distante. Não lê nem grava o
save real e não ativa o piloto da campanha. É um modo de
observação e de passageiro, não de dirigir o ônibus.

## Experimentos separados · não integrados

| Ensaio comparado | Resultado | Contorno fora do piso |
|---|---|---|
| Beira-Mar molhada, primeiro arco | Próximo ponto em 315,9 s; maior imobilidade 4,0 s | 23 amostras na saída |
| Beira-Mar molhada, mesmas transições suavizadas | Próximo ponto em 290,3 s; maior imobilidade 4,0 s | 4 na chegada e 16 na saída |
| Beira-Mar molhada, alargar só a abertura final do canteiro de 12 para 15 m | Mesmo fluxo e tempo | 4 na chegada e 15 na saída |
| Mirante seco, aumentar só o raio do balão de 9,5 para 11 m | Próximo ponto em 142,4 s | Na parada, 80 → 0 de 80; na entrada/saída ainda 43/71 |

As três variantes da Beira-Mar mantiveram o poste e a colisão,
sem contatos amostrados. As duas últimas usam o arco de centro
(140;318,5), raio 8,3 m, 14 divisões e marcação de curva com
velocidade reduzida, além de transição mais gradual para o
corredor. O alargamento do canteiro removeu só uma amostra fora;
não justifica adotar essa mudança agora. Priorizar a folga da
trajetória nas bordas laterais, sem estreitar o detector nem
mexer no poste.

No Mirante, o ganho na parada justifica trabalhar o alargamento
localizado do balão. Ainda falta verificar chegada e descida
com toda a carroceria, adesão em chuva e se abrigo/deck/desembarque
continuam corretos com o novo raio. Uma única rodada seca não
aprova mudança de mapa.

Esses ensaios modificaram apenas as cópias instrumentadas. O treino
publicado ainda reproduz a rota atual, inclusive seus bloqueios;
nenhuma dessas variantes está ativa na campanha nem na main.
Próximo: repetir em mais de uma semente, corrigir as transições
da Beira-Mar, testar o Mirante molhado e o desembarque no deck.

## Mirante molhado e desembarque na pose real

Validação em cópias instrumentadas em 04/12/2026, com o raio
do asfalto confirmado em cada execução. A versão de raio
11 m chegou em 55,20 s, parou por 8,03 s e chegou ao ponto
seguinte em 142,83 s simulados, sem contato observado. O
contorno ficou dentro do piso nas 80 amostras da parada;
ainda saiu em 42 de 487 amostras na chegada e 66 de 529 na
descida. A versão original também completou a rota molhada,
em uma execução mais lenta (256,47 s); essa diferença não
estabelece ganho causal de tempo.

Em ensaios separados, o personagem embarcou pela interação
normal após a chegada real e a animação de desembarque acabou
com os pés no chão e o jogador fora do ônibus em ambos os
raios. O piso estava na altura correta, mas a coordenada de
desembarque não ficou dentro dos limites geométricos do deck:

| Raio | z ao terminar a animação | z inicial do deck | Distância longitudinal até o deck |
|---|---:|---:|---:|
| 9,5 m (atual) | −285,67 | −283,90 | 1,77 m |
| 11 m (protótipo) | −285,56 | −282,40 | 3,16 m |

No protótipo, caminhar 3,78 m com o controle normal levou
ao deck, sem obstáculo nas amostras e com desnível de 0,15 m,
mas parte desse percurso (0,23 s simulados) ainda ficou no
asfalto. O teste antigo valida altura, não a posição no deck.
A geometria maior resolve a parada, mas piora o afastamento
do deck e não resolve os acessos. Manter experimental: o
próximo corte deve alinhar o desembarque e criar uma ligação
de pedestres fora da trajetória do ônibus, sem teletransporte,
antes de considerar a geometria aprovada.

## Mirante: teste da ligação de pedestres ao deck

Objetivo: desembarcar na calçada e chegar ao deck a pé, mantendo
as nove amostras da carroceria no asfalto. Nos ensaios locais, o
acesso pavimentado acompanha a borda sul do balão de raio 11 m,
fora do asfalto, do meio-fio à plataforma. Não há teletransporte,
remoção de obstáculo ou mudança no detector do trânsito.

Na chuva, deslocar só o alvo da parada para 8 m ao sul do centro
levou o passageiro a um ponto fora do asfalto. Mas a dianteira
ficou fora do piso em todas as 74 amostras de parada. Uma entrada
mais ao sul com raio de aproximação de 8,1 m também foi rejeitada
(76 de 76). A sobreposição da carroceria inviabiliza ambas, mesmo
com a Linha 230 chegando ao Grupo Ferraz.

O acesso com piso nivelado foi testado na posição real da porta:
com alvo a 7,65 m ao sul, a animação chegou à faixa de pedestres e o
controle normal levou o personagem 2,71 m até o deck, sem passo no
asfalto, degrau ou obstáculo amostrado. Com parada só após baixar a
velocidade abaixo de 0,4 m/s e alvo a 7,1 m ao sul, o jogador saiu
com o ônibus efetivamente parado, percorreu 3,02 m fora do asfalto
e o ônibus chegou ao próximo ponto em 142,83 s. Ainda houve
80 de 80 amostras de parada fora, só na frente esquerda nesse
ensaio. Esperar o ônibus parar resolve o movimento residual no
momento do desembarque, mas não corrige, sozinho, a geometria.

A melhor configuração circular desta rodada pôs o alvo a 7,0 m
para o sul e esperou a redução de velocidade antes de abrir a
porta. O raio segue em 11 m. Resultado das duas viagens que chegaram ao Mirante:

| Condição | Contorno fora: aproximação / parada / saída | Próximo ponto |
|---|---|---:|
| Chuva, semente 20261204 | 41/501 · 0/80 · 64/532 | 142,83 s |
| Seco, semente 20261204 | 48/505 · 0/80 · 72/556 | 222,37 s |

Nessas duas viagens, nenhuma das amostras de carroceria invadiu
especificamente a faixa de pedestres e não houve contato amostrado.
O desembarque terminou na faixa e o percurso de 3,02 m até o
deck levou 0,73 s, sem pisar no asfalto nem encontrar desnível ou
obstáculo nas amostras. O embarque a partir da faixa, sem entrar no
asfalto, foi exercitado no seco. Os saves de teste não mudaram.

Isso **não aprova a calçada**: a coordenada de pouso está apenas
3–4 cm além da borda circular; o jogador usa raio de 35 cm para
colisões. O centro fora da pista não prova que a área do jogador
inteira esteja livre. O contorno do ônibus também ainda escapa
nas transições da ladeira. Alinhar o último trecho no sentido
leste produziu posição final melhor, mas em outra amostra chegou
a ter três momentos de invasão da faixa de desembarque na
aproximação. Ovalizar o balão não eliminou essa invasão.

**Recorte do meio-fio (somente QA).** Para ganhar espaço sem
alterar o ponto nem alongar a animação, recuamos a borda do
asfalto em até 45 cm, somente junto à porta, com transição
suave no setor angular de 1,06 a 1,28 rad do balão. O teste
integra piso, contorno de via e desenho do minimapa, e checa
32 posições no círculo de 35 cm ao redor do jogador. Na
primeira chuva, o embarque partiu da faixa, o contorno do
jogador desembarcado ficou fora do asfalto em todas as 32
amostras, a carroceria ficou dentro do piso nas 80 amostras
da parada e nenhuma invadiu a faixa nas fases observadas.
O próximo ponto foi alcançado em 142,83 s. Continuam 41/501
saídas de contorno na aproximação e 64/533 na descida, sem
contato amostrado. Não é validação de toda a ladeira nem de
FPS ou aparência no computador do usuário.

No seco, a réplica também embarcou da faixa, desembarcou sem
nenhuma das 32 sondas do jogador na pista e completou a ida
ao deck. O contorno da carroceria ficou dentro em 80/80 na
parada; houve 48/505 fora na chegada e 72/556 na descida, sem
invadir a faixa específica e sem contato amostrado. O ônibus
chegou ao Grupo Ferraz em 222,37 s. As durações de viagens
com tráfego diferente não servem para medir ganho de tempo.

Em outra inicialização molhada (`DOCK_SEED=20261206`), o ônibus
nem entrou na ladeira em 400 s. Repetindo com registro a cada
10 s, ele ficou em `x=-82,1466; z=-150,9997`, antes do limite
z=−151 da reserva de entrada. O destino era o próximo ponto da
via, não o deck. Mais tarde havia um compacto parado na saída
perto de `x=-88,46; z=-156,91`. No controle com a mesma semente
mas outra população inicial, o ônibus chegou em 55,1 s. Não se
pode atribuir a diferença à mudança do meio-fio: a população
já era diferente no primeiro quadro. Próximo recorte: reproduzir
com o mesmo carro e ônibus na mesma condição inicial, verificar
quem ocupa e quem libera a entrada e, se necessário, reservar
espaço para a saída antes que o próximo veículo pare na boca.
Não liberar a entrada por tempo nem ignorar o carro na descida.

Para reproduzir na cópia de QA, use `tests/player-feedback-mirante-doca-qa.cjs`
com `--marco9-linha230 --balao-desembarque`. A variante do ponto
altera apenas o alvo no balão para `x=-68,8; z=centro+7,0`, preserva o
arco de aproximação de 7 m e exige velocidade inferior a 0,4 m/s
para declarar a parada no Mirante. O acesso de pedestres é uma faixa
curva de piso nivelado, de `x=centro+2` a `centro+8`, com lado
interno a 3,5 cm da borda circular, seguindo até o deck. A faixa é
classificada separadamente, não se torna via para veículos. O
fixture carrega essas variantes só durante o teste; os scripts
–qa não fazem parte da branch.

O recorte do meio-fio usa também `DOCK_NOTCH=1`, `DOCK_BOARD_APRON=1`
e `DOCK_DELAY=.7`; para o seco, acrescente `DOCK_DRY=1`.
Amostras de ocupação da saída ficam sob `DOCK_CITY_TRACE=1`.
Nenhuma das variantes de mapa foi publicada nesta branch ou na
main; apenas este resultado foi registrado.

## Retorno da Beira-Mar · nova prioridade em 04/12/2026

O marco 8 foi aceito apenas no escopo técnico do laboratório.
Na Linha 230, esta rodada priorizou a Beira-Mar antes da ladeira.
O poste de referência e seus colisores foram preservados. As
viagens começam no ponto anterior da linha, passam pela parada da
Beira-Mar e só terminam no ponto seguinte (Quadra 6), sem
teletransporte do ônibus nem remoção de atores durante o circuito.
Há também uma sonda parcial iniciada na entrada da avenida.

| Variante | Condição | Fora da pista, chegada/parada/saída | Próximo ponto |
|---|---|---:|---:|
| Transições revistas e arco de 8,3 m | Seco | 7 / 0 / 6 | 202,37 s |
| Transições revistas e arco de 8,3 m | Chuva | 7 / 0 / 5 | 262,83 s |
| Alongar a chegada ao corredor | Chuva | 0 / 0 / 5 | 262,83 s |
| Arco de 8,1 m e recuo localizado do canteiro | Seco | 0 / 0 / 2 | 202,37 s |
| Arco de 8,1 m e recuo localizado do canteiro | Chuva | 0 / 0 / 0 | 262,83 s |

As primeiras três linhas usam nove pontos da carroceria a cada
0,1 s; nas duas últimas o teste roda a cada passo de 1/30 s.
Todos os ensaios acima preservaram o save e não observaram contato
com outro veículo no trecho medido. Os tempos são de simulação e
não estabelecem ganho causal de desempenho.

O novo arco contorna o poste e só retoma a faixa externa depois
da saída do retorno. A alteração de geometria recua apenas a
ponta sul da última abertura do canteiro (z=330→331,5), sem
mudar sua borda norte, a outra abertura ou a posição dos postes.
O teste do retângulo de 12,42 × 2,90 m usa os eixos separadores
para verificar interferência com o canteiro ou meio-fio além
das sondas, nos trechos com centro dentro da avenida e z>162.
No seco, o arco ainda deixava a frente 7 mm além da borda leste
em dois passos no mesmo ponto. Não arredondamos a falha para zero.

Na réplica com os arquivos reais do jogo, trouxemos de volta para
dentro a segunda metade da curva em até 0,38 m. A carroceria ficou
dentro no seco (511 passos na chegada, 240 na parada e 1.411 na
saída) e na chuva (514, 240 e 1.528), com zero contatos. O ônibus
completou às 202,37 s e 262,83 s, respectivamente. Em ambos ainda
houve sete passos com menos que a folga testada (retângulo acrescido
em 0,10 m em cada dimensão local). Não se ampliou a pista leste nem
se alterou o poste. Esta versão ainda não é candidata a entrega:
a regressão de corredor dedicado flagrou uma transição de saída
na família anterior, com o centro em x≈147,6, z≈170,0; o novo teste
passou a cobrar a mesma regra em cada passo, sem afrouxá-la.

Com uma segunda semente de tráfego, a série de 400 s chegou à
Beira-Mar só em 309,03 s, retomou em 317,07 s e passou pelo retorno
sem amostras fora da pista nem contatos. A janela encerrou antes
do ponto seguinte. Isso não prova novo bloqueio na avenida;
a réplica de 540 s passa a registrar a saída da avenida e a última
posição quando falta o ponto seguinte.

O ajuste seguinte manteve o arco interior e trouxe as transições
de entrada e saída para a faixa exclusiva nos limites já testados
(z>170 e z<312; tolerância de 1,6 m do eixo). Essa regra agora faz
parte da verificação rigorosa a cada passo, junto com o contorno e
os contatos. A condição adicional usa 540 s para distinguir um
itinerário lento no restante da cidade de um retorno travado.

| Código do candidato, sem substituições de QA | Chegada / parada / saída, passos observados | Fora da pista / faixa / contatos | Próximo ponto |
|---|---:|---:|---:|
| Semente 20261204, seco | 513 / 240 / 1.414 | 0 / 0 / 0 | 202,37 s |
| Semente 20261204, chuva | 517 / 240 / 1.524 | 0 / 0 / 0 | 262,83 s |
| Semente 20261206, chuva | 517 / 240 / 1.435 | 0 / 0 / 0 | 422,80 s |

O intervalo de 0,10 m não foi um critério de aprovação: as três
viagens tiveram quatro passos com folga menor na transição do
corredor antes do retorno (z≈289). O retângulo sem folga ficou
integralmente dentro da pista, e nenhum detector de colisão foi
alterado. A verificação também confirmou a abertura do canteiro
em z=331, fechada em z=332, e o poste original na mesma posição.

Uma sonda sintética separada, que cria o ônibus diretamente
em x=137,1 e z=153 em vez de partir de um ponto da linha,
não avançou nessa configuração. O teste de 12 s não encontrou
colisor estático no avanço de 0,12 m ao longo do rumo atual;
a causa da espera e se ela é atingível por uma viagem normal
precisam de uma reprodução pareada. Isso não substitui nem
invalida a trajetória medida a partir do ponto real anterior.

O teste de regressão `--marco9-campaign-baseline` passou em
10/10 com este código e zero erros de página. A regressão da
família anterior não reapareceu. O caso de 422,80 s chegou à
Beira-Mar em 309,13 s, cruzou de volta para a cidade aos 365,00 s
e chegou ao próximo ponto. O limite anterior de 400 s daria um
falso incompleto nesse percurso. Os JSON completos ficaram no
workspace de QA; os saves de teste não mudaram.

### Reprodução e limite de aceite

- `node tests/player-feedback.cjs --marco9-linha230 --marco9-beira-aceite`
  roda seco e chuva, ou use `BSL_QA_CLIMATE=seco` / `chuva` e
  `BSL_QA_SEED=20261206` para separar execuções. Grava o JSON com
  as três fases, a saída da avenida e o estado final.
- O teste `--marco9-campaign-baseline` continua independente. O
  conjunto antigo não substitui a aferição da carroceria e não
  demonstra estado de todo o tráfego normal das três cidades.
- Arquivos: `js/bus230.js`, `js/beiramar.js`, versões de cache
  em `index.html` e `tests/marco9-linha230.cjs`.
- Checkpoint apenas em `ai/dot/marco9-linha230`; nenhum merge na
  main. Ainda falta o ensaio com fila controlada no retorno, a
  geometria das aproximações/curvas/descida do Mirante, a prova de
  embarque/desembarque com a nova geometria e a reprodução pareada
  do bloqueio na entrada da ladeira. Não iniciar Cidade Viva nem
  ativar a campanha ampla antes de fechar o Marco 9.

### Ensaios complementares do mesmo candidato

- Semente 20261206 no seco: 513 passos de chegada, 240 de parada e
  1.531 de saída. Zero contorno fora, saída do corredor ou contato
  amostrado. Chegou à Quadra 6 em 342,33 s e preservou o save. Assim,
  os quatro ensaios sem fila dirigida passaram (seco e molhado,
  duas sementes), sem liberar o Marco 9 inteiro.
- Fila sintética na chuva: o ônibus aguardou o compacto sair do
  corredor (9 s entre início do cenário de espera e liberação),
  completou a viagem em 222,83 s e não saiu da pista ou da faixa.
  O detector marcou sobreposição com outra carroceria em 37 passos,
  portanto a série falhou nesse critério. O roteiro do compacto
  terminava sem uma parada explícita; a revisão usa um destino
  fora do corredor e registra a identidade do primeiro par, sem
  apagar ou reposicionar o ator.
- Com o compacto agora terminando na faixa vizinha, a réplica
  pareada da semente 20261204 repetiu os instantes de espera e
  liberação e concluiu em 249,10 s, sem contatos nem violações.
  Na semente 20261205, o ônibus também esperou, retomou e chegou
  em 250,33 s, com zero amostras de contato ou invasão. A mudança
  foi no cenário de teste, não no detector nem na condução.
  Isso não equivale a validar todas as filas da campanha.

A repetição da faixa de desembarque no Mirante manteve a parada em
0/80 violações de contorno e o círculo de 35 cm do personagem fora
da pista. O mapa de amostras dos acessos concentrou a chegada fora
nas voltas em torno de z=−248 e a descida em torno de z=−280 e −192.
Um dos pontos na descida passou cerca de 1,50 m da borda. Devem ser
corrigidos os traçados locais, não apenas o asfalto do balão.

Um protótipo local só do ônibus, com offset de faixa de 1,25 m
(em vez de 1,9) e aproximação mais lenta às curvas, reduziu
41→15 amostras fora na subida e 64→45 na descida na chuva.
Os máximos nos grupos observados caíram (por exemplo, a volta
perto de z=−192 de cerca de 1,50 para 0,61 m). A parada foi
0/81, embarque e desembarque mantidos e zero contatos ou intrusões
na faixa de pedestres. Próximo ponto em 164,37 s simulados.
Não publicado: tratar os grupos restantes, auditar o retorno do
balão e testar o mesmo em seca e circulação controlada, ainda
sem alargar a ladeira inteira.

## Curvas e desembarque do Mirante · 04/12/2026

A Beira-Mar permanece no checkpoint aceito. Para o Mirante, a
primeira variante com rota a 0,64 m do eixo ainda teve 1/4
amostras fora (subida/descida) na chuva e 2/6 no seco, com
nove sondas por amostra. Localizamos os últimos desvios perto
das curvas de z≈−188, −255 e −272. Reforçar o traçado foi
suficiente; não alargamos a ladeira inteira nem os cotovelos.

O recorte implementado usa pontos de aproximação a cada duas
amostras da via e offset de 0,48 m na Ladeira, com redução de
velocidade antecipada nos cotovelos e arco interno de saída
do balão. O piloto não apaga atores, não reposiciona o ônibus
e não relaxa a colisão nem a reserva da ladeira.

O disco passa de 9,5 a 11 m, com uma reentrância localizada de
até 45 cm junto à porta e faixa pavimentada separada do asfalto.
A parada termina com o veículo abaixo de 0,4 m/s antes de abrir.
A ampliação ocorre **depois** da geração histórica do bairro:
expandir antes fazia o gerador passar de 43 a 45 casas, alterando
posições. Com a ordem corrigida, a comparação da planta mostrou
exatamente as mesmas 43 casas, 70 árvores, 29 postes, três escadas,
230 caixas de colisão na região amostrada e o mesmo deck (incluindo
posição e altura). Só a pavimentação localizada foi alterada.

A validação roda o código do jogo, com passo de 1/30 s e 297
sondas no corpo de 12,42 × 2,90 m a cada passo na ladeira,
incluindo as nove principais. O personagem embarcou a partir
da faixa fora da pista, usou o desembarque animado e caminhou
1,64 m até o deck; o círculo de colisão de 35 cm não invadiu a
pista no desembarque ou nessa caminhada. Sem colisor cruzado,
contato de veículo observado, invasão da faixa de pedestres ou
gravação no save de teste.

| Semente e condição | Passos na subida / parada / descida | Fora do piso / faixa pedestre / contatos | Próximo ponto |
|---|---:|---:|---:|
| 20261204, seco | 1.885 / 240 / 1.990 | 0 / 0 / 0 | 176,07 s |
| 20261204, chuva | 1.894 / 240 / 2.007 | 0 / 0 / 0 | 176,47 s |
| 20261205, chuva | 1.979 / 240 / 2.033 | 0 / 0 / 0 | 176,47 s |
| 20261205, chuva e 8 carros adicionais | 1.926 / 240 / 2.029 | 0 / 0 / 0 | 224,17 s |

Na carga, a frota amostrada atingiu 66 veículos em fundo,
contra 58 no caso comum da mesma semente, não 66 na ladeira.
A verificação combinada da Beira-Mar, com os dois ajustes no
mesmo código e chuva de semente 20261204, concluiu em 222,83 s
sem sair da pista ou da faixa e preservou o poste e o save.

A regressão de campanha passou em **10/10**, sem erro de página.

### Entrada da Ladeira da Saudade: bloqueio reproduzido

Na reconstrução controlada, o compacto reaparece na posição
observada na saída molhada, com o trecho final da rota normal.
Com o ônibus junto do limite z≈−151, nenhum dos dois avançou
em 85 s mesmo com o sinal verde, sem contato. A reserva impede
a entrada do ônibus, mas a posição de espera já ocupa espaço
que o compacto precisa para descer. Mudar apenas o ponto inicial
do ônibus sem fazê-lo esperar não resolveu: ele foi até a boca e
voltou a segurar o compacto. No controle com espera em z=−128
até o compacto liberar a saída, o compacto chegou a z≥−145 em
2,07 s e o ônibus entrou em 6,03 s, sem colisão. A espera no controle
é do cenário de teste; ainda não altera a lógica da campanha.

A prova separa dois casos: ceder passagem é necessário; ceder tão
perto da boca que a saída não escoa gera o bloqueio. O próximo
recorte precisa validar frenagem antes da travessia e, se necessário,
reserva antecipada sem ignorar veículos que já estejam na ladeira.

### Imobilidade da sonda sintética da Beira-Mar

A sonda criava o ônibus em x=137,1 e z=153, com rumo 2,8 rad.
Não era semáforo, fila ou limite da pista. A aceleração pedida
seguia em 5 m/s, mas a primeira proposta real mudava o rumo
para 2,76333 rad. Nessa varredura, o círculo da traseira penetraria
11,25 cm no colisor do poste em (140; 149,2), abortando o movimento.
A sonda anterior de +0,12 m em linha reta excluía o giro e deixava
passar. A caixa estática [139,75; 148,95]–[140,25; 149,45] e a
verificação de colisão ficaram intactas. É um caso negativo útil
de posicionamento; para ensaio de viagem, iniciar no ponto
anterior atingível, como nas provas aceitas da Beira-Mar.

### Reprodução e limite

- `node tests/player-feedback.cjs --marco9-linha230 --marco9-mirante-aceite`
  com `BSL_QA_CLIMATE=seco` ou `chuva`, `BSL_QA_SEED=20261205`
  para outra semente, e `BSL_QA_TRAFFIC=8` para carga adicional.
- Repita a Beira-Mar com `--marco9-beira-aceite` e a regressão com
  `--marco9-campaign-baseline`. Os critérios anteriores continuam.
- Código do Mirante e teste na branch `ai/dot/marco9-linha230`;
  não integrar à main antes de estabilizar a entrada, repetir a
  Linha 230 combinada e passar os critérios de expansão do Marco 9.
  Não é aprovação de FPS, campanha ampla ou Operação Cidade Viva.

### Candidato de espera antecipada na entrada

A frenagem usa a regra de ocupação existente, limitada à Linha 230
subindo pela entrada da Ladeira. Quando a ladeira está ocupada, o
alvo de velocidade cai antes do cruzamento; não se abre a reserva
por tempo, nem há marcha a ré forçada. Semáforo e checagens de
colisão permanecem no caminho do controlador. O objetivo é dar
espaço de saída sem introduzir outro dono da direção.

Na reprodução pareada, o compacto começou na mesma posição e
aguardou 12 s antes de retomar a rota de saída; o ônibus, nas
mesmas coordenadas iniciais, percorreu a aproximação normalmente.
Sem o limite antecipado, avançou até z≈−151 e a dupla ficou presa
por 85 s. Com o limite, parou em z≈−126,10 e não fechou a boca:
o compacto saiu aos 21,80 s e o ônibus entrou aos 25,97 s,
zero contatos e sem alterar o save. O teste automatizado usa o
código do jogo (`node tests/player-feedback.cjs --marco9-mirante-porteira`)
e verifica que a espera acontece antes da boca, que a ordem é
saída→entrada e que não há contato nem teletransporte.

Após integrar a espera ao código de teste, o Mirante repetiu o
seco de semente 20261204 (176,07 s) e a chuva mais carregada
20261205 (224,17 s, oito carros extras), e a Beira-Mar combinada
passou na chuva (222,83 s). Nesses ensaios não houve contato ou
invasão; o embarque, o desembarque e o deck foram preservados.

A semente molhada 20261206 agora **subiu** ao Mirante (70,07 s),
embarcou/desembarcou com segurança e desceu com zero violações de
piso ou contatos no trecho medido. Ainda assim não atingiu o ponto
seguinte em 540 s: a última posição foi x≈−86,09, z≈−141,33,
velocidade zero, já na transição de saída para a cidade; é outro
caso, não o bloqueio inicial da subida. Preservar como falha aberta,
localizar a causa real da última transição e repetir a Linha 230
antes de ativar novos trechos na campanha. A main segue intacta.

Preparação para a expansão, sem ativar nada: a regressão de malha
`--lane-expansion` voltou a passar. A leitura encontrou 148/24/27
faixas em Porto Dourado, Vila Aurora e São Bento do Sertão e
306/35/39 conexões, respectivamente. Uma e duas rejeições em
Vila/Sertão ficaram fora da rede. Isso só identifica candidatos;
não valida as cidades em campanha. Depois da Linha 230, começar
com recortes opcionais do Porto e usar Rua Principal de Vila e
Rua da Matriz de São Bento como candidatas posteriores, só com
entrega segura ao controlador legado e testes nativos.

### Diagnóstico da transição de saída para Porto Dourado

Na repetição dirigida da semente 20261206, o bloqueio voltou na
saída da descida: x≈−86,09, z≈−141,33, com alvo de curva a leste
em x=−74, z=−137,8. Havia uma picape estacionada em x≈−82,68,
z≈−135,21. O sinal estava verde e o ponto proposto ainda estava
na pista, sem colisor estático; a separação de fila foi −2,19 m
e a checagem de avanço recusou a pose. A interação com a picape
é o bloqueio a reproduzir de forma pareada antes de alterar o
traçado. Não remover, mover ou ignorar o veículo. Testar uma
saída inicial em frente quando a curva a leste estiver ocupada,
ou outra ligação geométrica validada com a carroceria inteira,
sem mudar itinerários indiscriminadamente ou forçar ultrapassagem.

## Reentrada na cidade: desvio com verificação de carroceria

O bloqueio da picape foi reproduzido preservando o veículo. O
controle conservou a rota quando a passagem estava livre; com
apenas a picape na rota original, escolheu outro arco dirigido
na malha e atingiu o mesmo ponto seguinte. Sem uma alternativa
compatível, aguardou antes de fechar a passagem. Nenhum ator
foi movido para liberar a manobra. Uma primeira revisão só via
obstáculos estacionados: na campanha, a picape vinha em sentido
oposto, parava e só depois adquiria o estado de estacionada. A
passagem precisava ser decidida antes de o ônibus se comprometer
com a curva, não quando já estava encostado.

A revisão usa um verificador independente do nome da rua ou da
cidade. O adaptador fornece arcos dirigidos já permitidos, opções
de reconexão ao itinerário e o piso do mapa. O verificador varre
a carroceria (perímetro e interior), verifica sobreposição de
envelopes com veículos e colisores e rejeita giro inicial que
não caiba. A previsão de aproximação oposta é limitada a 9 m;
não substitui a checagem real, a prioridade, o semáforo ou a
reserva. Uma alternativa válida retoma o itinerário do mesmo
ponto, sem ré forçada ou remoção de obstáculos. Se nenhuma
passar, espera e consulta de novo; a direção manual não é tomada.

No ensaio de campanha que falhava (semente 20261206, chuva),
o ônibus identificou a aproximação em 160,57 s, antes da boca,
selecionou o arco direto até o próximo nó e concluiu em 197,73 s.
Nenhuma saída de pista ou contato no trecho do Mirante e nos
146 passos auditados da reentrada. O embarque, o desembarque,
o deck e o save do teste foram preservados. No teste pareado
com a picape já estacionada, o ônibus chegou em 56,47 s, com
zero contato e a picape na posição original. Com todos os
candidatos ocupados não atravessou a entrada.

A geometria e as adjacências foram sondadas **sem ativar tráfego**
na malha das três cidades para o perfil de carro comum:

| Cidade | Casos geométricos avaliados | Com alternativa compatível |
|---|---:|---:|
| Porto Dourado | 231 | 197 |
| Vila Aurora | 28 | 25 |
| São Bento do Sertão | 22 | 17 |

Os demais casos não receberam alternativa; não foram forçados.
Vila e São Bento preservaram as rejeições estruturais anteriores
(1 e 2). O componente é reutilizável; a chamada em campanha
continua limitada à volta da Linha 230 para a malha de Porto.
A sonda não comprova circulação de NPCs em outras cidades nem
muda a condução padrão delas.

No mesmo código, a repetição com passageiro a bordo também
concluiu em 56,47 s, sem cancelar a viagem, transferir direção,
ter contato ou sair da pista. As 10 verificações de regressão
passaram. A Beira-Mar combinada no molhado passou em 222,83 s,
corredor e poste preservados. A variante seca do Mirante manteve
seu resultado anteriormente aprovado.

Para reproduzir:

- `node tests/route-clearance.cjs`: tipo/dimensões de carroceria,
  regras dos arcos, obstáculo, geometria, alternativas ocupadas,
  espera e reutilização dos dados em três posições.
- `node tests/player-feedback.cjs --marco9-desvio`: cenário livre,
  picape, todas as alternativas bloqueadas e passageiro a bordo.
- `BSL_QA_SEED=20261206 BSL_QA_CLIMATE=chuva node tests/player-feedback.cjs --marco9-linha230 --marco9-mirante-aceite --marco9-desvio-real`:
  reprodução do trajeto completo e teste de reentrada.
- `node tests/player-feedback.cjs --marco9-desvio-malha`:
  relatório de geometria das três cidades, sem ativação.
- `node tests/player-feedback.cjs --marco9-campaign-baseline`:
  regressões sem trocar os critérios anteriores.

**Checkpoint da Linha 230 aceito nesses cenários.** O próximo
trabalho é ampliar o piloto opcional em recortes de campanha,
validar a entrega ao controlador legado e repetir ensaios de jogo
e hardware. A main não foi alterada e a expansão geral ainda
não está autorizada tecnicamente.
