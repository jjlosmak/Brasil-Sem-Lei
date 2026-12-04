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
