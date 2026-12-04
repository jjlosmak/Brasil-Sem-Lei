# Marco 9 · critérios para ampliar e liberar

Esta é a preparação em cima da campanha legada da main `b80c7f1`.
Ainda não altera a pilotagem, o mapa nem os saves. A primeira mudança de
piloto espera o fechamento técnico do Marco 8. A autorização do diretor
cobre o avanço sem confirmações intermediárias; a integração na main é
condicionada aos testes, não a este documento.

## Sequência de testes e cortes

1. **Porto Dourado, dois pilotos no mesmo jogo.** Começar com os dois
   recortes já aprovados secos e um limite explícito. Um NPC só pode ter
   um responsável pelo volante. Comparar com a campanha legada sob a mesma
   partida, e manter a possibilidade de desligar sem interromper uma
   manobra, atravessar obstáculo ou mexer em navegação do jogador.
2. **Porto Dourado, rotas e veículos.** Cobrir itinerários completos de
   entrada, travessia, saída e retorno ao controle anterior. Incluir
   veículos largos somente quando a geometria e a frenagem passarem com
   a carroceria completa. Priorizar a Linha 230 em Mirante e Beira-Mar,
   com embarque/desembarque, parada, retorno, fila e interferência real.
3. **Vila Aurora e São Bento do Sertão.** Validar cada nova junção antes de
   habilitar: sentido, faixa, semáforo ou preferência, ladeira, calçada,
   ponto de ônibus e descarregamento da região. Rotas incompatíveis
   continuam no controlador legado; não desviar às cegas.
4. **Campanha normal e entrega.** Repetir trajetos dirigindo com os
   controles do jogo, partida nova e save sintético carregado; testar
   seca/molhada, câmera e missões. Conferir mesma cena/preset em A/B,
   desligamento seguro e ausência de regressões críticas. Preservar ponto
   de rollback; verificar versões concorrentes e publicar somente depois
   da aceitação. Repetir as verificações essenciais na main publicada.

A regra de aceite é segurança antes de alcance. Nenhuma ativação ampla
se o novo controlador quebrar controles, saves, câmera ou missões, gerar
bloqueio persistente, invadir calçadas sistematicamente ou degradar o
desempenho além da linha de base. Não usar teletransporte nem apagar
veículos para encobrir um problema.

## Linha de base do ônibus

`npm run test:marco9-campaign-baseline` executa no Chromium os cenários
existentes de Linha 230 e Beira-Mar, com inicialização separada por suíte
e semente fixa. O JSON é gravado em
`tests/artifacts/marco9-campaign-baseline.json`. Este teste dirigido
verifica invariantes do jogo legado. Ele não substitui uma volta completa
da Linha 230 com tráfego real, jogador presente e piloto ativo.

Baseline de 04/12/2026: **10/10** verificações aprovadas, sem erros de
página. São quatro da Linha 230 (pontos e abrigos, parada e retorno no
Mirante, uso e retorno no corredor da Beira-Mar, desembarque no deck)
e seis da Beira-Mar (piso, retornos do carro, escolha autônoma, limites
do pedestre, GPS e mapa). A campanha estava com o controlador legado.
Use esta amostra para atribuir regressões, não para declarar o corredor
completo da Linha 230 ou as outras cidades validados.
