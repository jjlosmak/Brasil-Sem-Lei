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
