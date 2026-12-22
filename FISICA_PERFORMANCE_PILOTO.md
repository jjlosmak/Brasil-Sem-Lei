# Piloto de desempenho da física — 22/12/2026

Base: candidata congelada `25468816c9f79c1c87a3d74885b0c9c6497e9e1b`. Não altera main nem candidata remota. Escopo isolado, sem alterar renderização, quantidade/densidade dos atores, regras de circulação, contato, distância, força, suspensão ou integração temporal.

## Diagnóstico e solução
O resolvedor efetivo de veículos (`js/vehicles9.js`) varria a lista completa de caixas estáticas para cada círculo de contato de cada carro, e `trafficCanMove` (`js/traffic.js`) fazia o mesmo para cada previsão de movimento. A lista contém 1.992 caixas no cenário real testado. O handoff anterior já registrava a falta de índice no resolvedor.

Piloto: `js/collider-query.js` divide mundo em células de 16m, indexa caixas em todas as células tocadas e devolve seus índices na ordem do vetor original. O narrowphase original, inclusive margens e saturações, permanece. O resolvedor reconsulta a cada colisão que desloca o círculo, pulando índices já tratados, para preservar sua semântica sequencial mesmo se o próximo obstáculo estiver em outra célula. A previsão é somente leitura e usa a mesma lista conservadora com a filtragem antiga. Casos não convencionais usam fallback conservador. Invalidação em mutadores do vetor, inclusive splice que mantém comprimento. Não há alterações diretas das coordenadas nas caixas existentes no código auditado; se forem introduzidas futuramente, chamar `invalidateColliderQuery()` após a edição. As três tags de scripts tiveram cache revisado/adicionada.

## Evidência
- `node tests/collider-query-unit.cjs <checkout congelado>`: 5.005 consultas (incluindo fronteiras, ampla faixa, mutações), 5.000 resoluções em 1.996 caixas sintéticas, resultados idênticos ao código original. Média 4,45 candidatos consultados.
- `BROWSER_PATH=/tmp/chromium node tests/collider-query-audit.cjs <checkout congelado>`: carregou jogo real no Chromium 131/SwiftShader, Continuar com save sintético, Porto Dourado, clima seco, semente 20261207, 57 veículos/162 pedestres, 720 steps a 1/60, ordem A/B/B/A. Navegador sem render ao medir CPU (requestAnimationFrame congelado). Os hashes do estado inicial e final, dinheiro, capítulo, save e progresso de proprietário de rota foram iguais nas 4 execuções; zero page errors. 4.275 comparações do predicado de movimento por execução de piloto (8.550 no total) com implementação original idênticas.
- Tempo total de updateVehicles dos dois pares: 3464/3705,3 ms vs 1293,3/1060,9 ms (média 3584,65→1177,1 ms, ~67,2% menor), ~4,98→1,64 ms por tick. Tempo resolveCar acumulado 2249/2406,5→82,5/89,2 ms (~96,3% menor). Tempos incluem instrumentação leve e variabilidade do ambiente.
- Por execução: 142.735 consultas, 568.270 candidatos (média 3,98), teto teórico de 284.328.120 entradas sem broadphase (não é contagem real de scan no original, pois a previsão pode sair cedo). Nenhum ator/collider removido.
- Teste oficial `tests/default-linha230.cjs` pela entrada real do laboratório: chegada 64,3s, embarque/desembarque, chegada/saída final em 165,4s, 0 invasões e 0 contatos, checagem de pista molhada e save original intacto; PASS.
- Arquivo bruto: `tests/collider-query-audit-result.json`.

## Limites
Não são FPS, medições na Intel HD 630, nem validação RTX 5060. Uma vez integrado a outros pilotos, repetir teste funcional inteiro com trânsito, física e controles ao vivo e comparação A/B nativa em três mapas/climas. Não mesclar main com base num ganho de CPU isolado. Problemas antigos de filas e ré não fazem parte do recorte.
