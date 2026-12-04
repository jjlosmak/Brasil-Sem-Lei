# Marco 8 · checkpoint de carga em Porto Dourado

**Base validada:** main `b80c7f144f3635853ad35f7e47539a6d91506dd6`, árvore
`84ea5f2f29d80dcda3f3d210375583a622df6304`.
A branch `ai/dot/marco8-validacao-carga` acrescenta ensaios e este registro,
sem trocar a condução da campanha, o mapa ou o formato de save.

## Linha de base e aceite

Usar os laboratórios existentes em vez de simular mais carros artificialmente
ou refazer a malha. No corredor misto, exigir 100% das passagens previstas nas
duas junções, seis categorias completas, sem contatos, saída da pista, rota
recusada, reserva pendente ou erro de página. Manter o pico simultâneo distinto
do volume total e separar CPU de simulação, quadros e heap JS.

O encerramento ainda exige uma sessão renderizada sustentada e validação de
densidade e estabilidade além deste corredor. Comparar cada máquina com sua
própria linha de base, usando a mesma cena, resolução, navegador, aderência,
preset e frota. Para candidatos comparáveis, investigar medições repetidas com
queda >10% de FPS médio ou aumento >15% do p95 de quadros; estes são gatilhos
de investigação, não garantias de qualidade nem medidas já observadas.
Não misturar com a validação das duas curvas opcionais da campanha.

## Evidência de 04/12/2026

Chrome for Testing 151.0.7922.34 na nuvem, viewport 1280 × 800, preset Leve,
semente 20261201 e passo de 1/60 s, sem desenhar quadros:

| Ensaio | Chegadas | Pico simultâneo | Tempo simulado | p95 CPU |
|---|---:|---:|---:|---:|
| Corredor seco, 6 previstos | 6 | 5 | 123 s | 1,0 ms |
| Corredor molhado, 12 previstos | 12 | 6 | 224 s | 0,8 ms |
| Corredor seco, 24 previstos | 24 | 6 | 423 s | 0,7 ms |
| Resistência: seco 1, molhado 2, seco 3, molhado 4 | 96 | 6 | 1.654 s somados | 0,8–1,0 ms |

No ensaio de resistência, as quatro rodadas ocorreram na mesma aba, reiniciando
só o cenário entre elas. Cada rodada concluiu 24/24 em ambas as junções,
com quatro representantes de cada classe. Zero contatos, saídas da pista,
rotas recusadas ou reservas remanescentes nos sete ensaios.
Ordem, liberação de junção pela cauda, recuperação (inclui respeito ao
semáforo), detector de travamentos e pilotos de caminhão/moto também passaram.

Heap JS retido após coleta, rodada a rodada: 26,79 → 27,00 → 27,12 → 27,18 MiB;
um documento e 134 ouvintes em todas as leituras. Nós de DOM foram de 1.781
a 1.837. O aumento pequeno desacelerou, mas não demonstra estabilidade
indefinida, nem mede memória gráfica ou RSS do processo. Monitorar sessão
renderizada maior antes de concluir que não há retenção relevante.

## Como reproduzir

- `npm run test:lane-corridor`: matriz curta; `npm run test:lane-endurance`:
  quatro rodadas e heap JS via CDP. Resultados em `tests/artifacts/`.
- `npm run test:lane-native`: sonda renderizada em processo isolado do
  navegador. Por padrão, roda 120 s por condição (seco/molhado) e grava FPS
  médio, mínimo (pior quadro), 1% low (inverso da média do 1% mais lento),
  p95 de quadro, simulação e heap. Pode ajustar `TRAFFIC_RENDER_SECONDS`;
  no Windows, o padrão é Edge headless/D3D11. Conferir o renderer registrado:
  SwiftShader e similares não valem como desempenho do PC do jogador.
  Para um smoke de software controlado, `TRAFFIC_SOFTWARE=1`. Não usa save real.
- No jogo: **Laboratório de Trânsito → Corredor misto · 2 cruzamentos**.
  Escolher **24**, alternar **Pista molhada** entre as rodadas e manter
  a mesma vista e configuração. A corrida prolongada em tempo real é distinta
  dos 27,6 minutos *simulados* acima.

## Limites e próximo corte

O corredor é unidirecional e a aderência molhada é a do cenário de laboratório.
Não exercita chuva renderizada na campanha, tráfego denso em todo o mapa, Linha
230 ou as três cidades. O ensaio com pausas/reinícios não substitui uma sessão
de jogo contínua. Estes dados não sustentam habilitar o piloto por padrão,
declarar o Marco 8 encerrado ou iniciar a auditoria estrutural. Próximo:
validação renderizada prolongada em hardware alvo e tráfego simultâneo desde
a cidade; só então decidir sobre o primeiro recorte seguinte de campanha.
