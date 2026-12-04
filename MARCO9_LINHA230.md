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
