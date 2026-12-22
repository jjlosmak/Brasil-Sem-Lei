# Marco 9 · critérios para ampliar e liberar

Esta é a preparação em cima da campanha legada da main `b80c7f1`.
A campanha padrão continua intacta. Após o aceite técnico do Marco 8,
o primeiro recorte opt-in está em branch isolada. A autorização do diretor
cobre o avanço sem confirmações intermediárias; a integração na main é
condicionada aos testes, não a este documento.

## Primeiro recorte · Oficinas + Mercado

A branch `ai/dot/marco9-duas-curvas` parte do aceite técnico do
laboratório do Marco 8. Abra `/?marco9=piloto&curva=duas`, entre em
Porto Dourado e clique **Ativar piloto** nos dois cartões. Continua
limitado a pista seca, um popular existente por curva. As URLs
individuais e a campanha sem parâmetros continuam disponíveis.

Dois controles independentes reutilizam as mesmas curvas, rotas e
regras de preferência. Um único ponto de entrada atribui cada carro
a somente um responsável, no máximo dois carros por sessão ao mesmo
tempo. Desligar um cartão não desliga o outro; se o carro já entrou
na curva, mantém a manobra até poder voltar à rota sem salto.

No teste determinístico `node tests/player-feedback.cjs --marco9-duas`,
os dois populares originais assumiram juntos, completaram as rotas
de 74/66 pontos e voltaram ao controlador anterior. Repetiu-se a
sessão desligando primeiro só Oficinas e depois, em outro jogo
isolado, só Mercado quando a curva correspondente já estava em
andamento. Nos dois casos o outro controle continuou, sem colisão,
saída da pista, mudança de percurso ou gravação no save. O modo
inativo coincidiu com a campanha padrão na mesma partida sintética.
Pico de dois carros controlados, sem posse duplicada.

### Comparação renderizada e teclado na JJ · 04/12/2026

Quatro sessões de campanha de 32 s, em ordem OFF/ON/ON/OFF na
mesma build, perfis e saves de teste novos com a mesma semente.
Porto Dourado seco, câmera do jogador entre as duas curvas, pico
de 59 veículos no mapa; Edge 158.0.4370.45, RTX 5060/D3D11, Leve,
viewport 1280 × 800 e render 960 × 600. O jogo desenhou e simulou
quadros em tempo real após a preparação; não se acelerou a física.

| Rodada | FPS médio | p95 | 1% low | Quadros >50 ms |
|---|---:|---:|---:|---:|
| OFF 1 | 51,00 | 26,7 ms | 10,79 | 2 |
| ON 1 | 52,03 | 26,7 ms | 21,92 | 2 |
| ON 2 | 52,16 | 26,7 ms | 22,30 | 2 |
| OFF 2 | 54,77 | 26,7 ms | 21,72 | 2 |

Os dois populares entraram juntos e concluíram nos dois ON, com
zero quadros amostrados indicando contatos ou saída de pista
nesses atores. O save de teste ficou idêntico. A média ON foi
52,10 vs. 52,89 OFF, dentro da variação entre amostras; não há
ganho nem perda consistente. Houve picos isolados em ambos os
modos (pior quadro 1.040 ms em OFF e 307 ms em ON); a amostra
não prova estabilidade prolongada nem explica esses picos.

No ensaio separado com W/S, ao frear perto de 6,7 m na mesma
aproximação, o jogador percorreu 9,05 m OFF e 9,00 m ON, parou
sem toque nem saída, e no ON havia dois pilotos ativos. Um
teste provocativo segurou W sem esterçar na aproximação curva
até passar 10,25 m: o jogador saiu da faixa em ambos os modos,
pela primeira vez aos 10,38 m no mesmo ponto (x ≈ 125,01,
z ≈ −49,28), sem colisão. Com distância controlada, a saída
não dependeu do piloto; não é um teste de fazer toda a curva
com o volante. O jogador continuou no comando sem autopiloto.

**Primeiro recorte habilitado apenas para avançar à preparação
da Linha 230 em outra branch.** Sem publicação na main, sem
migrar ônibus nem validar eixos inteiros ou condições de chuva.
Na próxima etapa, medir a carroceria completa e as paradas
no Mirante e Beira-Mar antes de qualquer troca de controlador.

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
