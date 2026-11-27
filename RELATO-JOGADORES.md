# Relatos dos jogadores — atualização de 27/11/2026

Esta rodada atende os relatos recebidos antes de iniciar a Etapa 6. A Etapa 6 continua pendente.

## Correções e adições

| Pedido | Resultado |
|---|---|
| Câmera do carro | Mouse livre; retorno suave após 1,5 s dirigindo; altura interna abaixo do teto e banco acompanhando suspensão. |
| Rosto antigo nas lojas | Vitrine usa o mesmo rosto animado do Lucas; textura antiga não duplica olhos e boca. |
| Pedestres em fila | Sentidos e faixas diferentes em Porto; trechos variados e pausas na Vila; contenção contra paredes. |
| Blindagem | Mais vida por nível e redução de dano; colete com absorção de 85% e maior durabilidade. |
| Policiais/motoristas nos carros | Ocupantes sentados visíveis através dos vidros, com dupla uniformizada na viatura. Distância de detalhe limitada a 55 m. |
| Prisão por cerco | Pelo menos duas viaturas com agentes, em lados opostos, paradas, sem parede entre elas e o jogador. Jogador quase parado por 2,2 s; disparos recentes impedem prisão instantânea. |
| Hospital/delegacia | Retorno a entradas identificadas em Porto Dourado, inclusive quando ocorre em outra cidade. Preserva multas/custos existentes. |
| Polícia revida | Disparos perto de patrulhas ou contra viaturas autorizam revide por 30 s, mesmo com uma estrela. Paredes bloqueiam os tiros policiais. |
| Tiros na cabeça | Volume da cabeça acompanha o rig animado; tronco e pernas também possuem volumes. Removido corte que ignorava alvos próximos da câmera. |
| Primeira pessoa da moto | Piloto e capacete ocultos na câmera interna; visão parte do banco e acompanha inclinação sem girar o horizonte. |
| Entregas iFood | Trabalho repetível em Porto/Vila, três retiradas e entregas, cinco minutos, marcador e prêmio. Falha ao morrer, ser preso, sair da cidade ou esgotar o tempo. |
| Veículos brasileiros | Três modelos fictícios de tipos populares, proporções próprias, frisos/grades/faróis; caixas de roda abertas, arcos e pneus visíveis. |

## Verificação funcional

23 cenários no Edge headless com Three.js r128 local de teste (mesma versão do CDN). Incluem acerto real na cabeça, cerco/sentidos/parede, revide com uma estrela, blindagem, destinos, loja, ocupantes, câmeras, seis entregas, falhas, save/load e 180 passos em cada cidade. Nenhum erro de JavaScript. O relógio de renderização é controlado pelos testes; a simulação usa as funções reais do jogo.

## Verificação visual

Capturas renderizadas e inspecionadas: três modelos novos, dupla policial, cabine do carro, primeira pessoa da moto, barbearia, hospital e trabalho de entrega. Reproduzir com `npm run test:visual`.

## Limites

- Modelos continuam no estilo voxel e com fabricantes fictícios; não são réplicas licenciadas de marcas reais.
- Hospital e delegacia usam retorno à entrada; não há internação, cela ou sequência de transporte nesta rodada.
- Entregas ativas não são retomadas pelo save; recompensas concluídas são salvas pelo motor existente.
- Rotinas dos moradores persistentes, obra e Marcos pertencem à Etapa 6. Não foi implementada navegação completa por calçadas.
- Não foi rejogada manualmente toda a campanha de 42 missões, nem medido FPS em Intel HD 630.
