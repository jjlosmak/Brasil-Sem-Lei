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
