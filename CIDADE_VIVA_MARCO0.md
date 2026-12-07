# Operação Cidade Viva • Marco 0

Base de auditoria: `b80c7f1` (`main`). Coordenação: [Issue #18](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18#issuecomment-7491835349). Candidata do trânsito: `3750314`, em branch própria, congelada. Este checkpoint não modifica o jogo. Revisão sequencial pelas perspectivas de urbanismo, colisão/trânsito e QA; sem revisão independente.

## Primeiro recorte: estruturas e limites

Executar `node tests/cidade-estrutura-auditoria.cjs`. A sonda usa funções e trechos do código do jogo com dependências substituídas, sem renderizar, simular colisão ou alterar saves. Neste checkpoint, foi executado o corpo da sonda em JavaScript, com os arquivos da base lidos do GitHub e IO substituído. Os valores são relativos aos eixos lógicos do mapa; não são medidas de distância renderizada.

| ID de recorte (#18) | Local | Evidência | Estado / próximo passo |
| --- | --- | --- | --- |
| CV0-P | Porto Dourado, lote à margem da rua | No cenário sintético, há recuo de 1 m quando ele resolve a interferência. Sem solução no intervalo permitido, a função devolve o lote original mesmo com a sonda marcando invasão. | Confirmado no algoritmo; não é prova de invasão na cidade. Enumerar os lotes reais que chegam ao retorno sem solução e conferir no espaço desenhado e no físico. Não alterar o traçado nem disputar o [PR #4](https://github.com/jjlosmak/Brasil-Sem-Lei/pull/4). |
| CV0-V | Vila Aurora, fileira sul de casas | Na casa amostral, parede/colisor começa em z=6028, cornija em 6027,85 e pista-base termina em 6026. A diferença de 0,15 m é visual e não invade a pista-base nesse exemplo. | Confirmado apenas no exemplo. Auditar calçada/acessos e casa sorteada sob sementes; não aumentar colisor por causa de um beiral suspenso. |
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
