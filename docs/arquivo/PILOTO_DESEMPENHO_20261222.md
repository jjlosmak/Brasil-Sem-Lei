# Piloto de desempenho integrado — 22/12/2026

Base congelada: `25468816c9f79c1c87a3d74885b0c9c6497e9e1b` (ai/dot/consolidacao-main), main `b80c7f1` preservada. **Piloto separado, não promoção à main.** Escopo autorizado: tornar leve sem reduzir estética, densidade, física ou conteúdo. Três frentes: renderização, programação e física.

## Diagnóstico no computador de trabalho

Intel HD 630 / driver 31.0.101.2140 / Edge ANGLE D3D11, 960×600 (Leve). Porto seco, amostras exploratórias 20s + 8s pré-aquecimento, ABBA. Main 31,74/29,99 FPS, candidata 27,64/21,54 FPS (médias 30,86 → 24,59). Ambos funcionaram, 4/4 asserts, sem page errors. Nova comparação na mesma candidata, modo legado versus padrão, 30s+8s: 25,61/26,91 vs 25,92/27,60 FPS, 4/4. Não há evidência de que o novo controlador de trânsito seja a causa da queda. Perfil parcial subsequente sugeriu 463→660 chamadas gráficas por frame (dois casos; retorno de veículo inconclusivo no prazo abreviado). Variação de FPS entre rodadas e diferença no estado aleatório inicial dos dois builds exigem cautela.

Perfil determinístico por categoria na nuvem, quatro ângulos da câmera inicial: componentes estáticos de Porto têm contagens semelhantes nas duas versões; a quantidade de carros visíveis e seus modelos varia mesmo com 57 veículos e 162 pedestres em ambas. A diferença não foi atribuída a uma obra ou arte específica; otimizar custo real de carros e física preservando o que já foi aprovado.

## Mudanças
- **Renderização** (`js/carmodels3.js`, `vehicles.js`): agrupamento apenas de caixas de lataria imóveis, opacas, com mesmo material, pai, flags. Sem simplificação de vértices/UV/normais. Peças originais mantidas com posição e referência exatas para raycast/cobertura, não desenhadas separadamente; pintura alcança originais e batches, peças amassáveis, rodas, portas móveis, luzes e decalques preservados. Cache de geometria por modelo e forma, não por carro. Duas tampas de pneu contíguas com mesmo material em uma chamada. UUIDs da nova geometria isolados do RNG de simulação. Rollback visual: `?car-batch=off` ou checkout congelado. O primeiro protótipo que substituía referências de lataria teve divergências de raios e foi rejeitado; preservar as referências eliminou todas as divergências.
- **Física** (`js/collider-query.js`, `traffic.js`, `vehicles9.js`): índice espacial conservador de caixas de 16 m; ordem original, reconsulta após deslocamento, mesmas margens/testes exatos. Invalidação nos mutadores do vetor. Se no futuro forem alteradas coordenadas in-place, chamar `invalidateColliderQuery()`. Não altera integração temporal, distância, contato, força, rotas ou população. Detalhes em FISICA_PERFORMANCE_PILOTO.md.
- **Programação** (`js/main.js`): somente evita atribuição redundante da classe da mira no HUD; a hipótese de mutação redundante de texto foi rejeitada. Detalhes em ESCOPO_HUD.md.

## Validações integradas
Chromium 131 / SwiftShader, save sintético pelo menu Continuar, semente fixa. Nenhuma alegação de FPS native.
- Render Leve, quatro ângulos: 4.630 → 4.288 chamadas de desenho (-7,39% no total); carros 1.277 → 935 (-26,78%). Normal, incluindo sombras: 5.750 → 5.336 chamadas (mesma geometria, -7,2%). Oito pares de capturas com SHA-256 PNG idêntico, pixel por pixel; triângulos idênticos, 57 veículos/162 pedestres/1.992 colisores. Teste `tests/performance-render-audit.cjs`, evidência `performance-render-results-0.json` e `-1.json`.
- 19 modelos de carro em três estados (base, dano, porta aberta), 4.704 triângulos de lataria no conjunto, 45.600 resultados de raios idênticos, pintura/deformação/queima, RNG inicial, save e geometria equivalentes; 392 → 111 malhas visíveis de lataria. Zero diferenças e page errors. `tests/performance-vehicle-equivalence.cjs`.
- Física: 5.005 consultas e 5.000 resoluções sintéticas exatas. No ensaio integrado ABBA 720 ticks em Porto, os 4 hashes iniciais e finais são iguais. 8.550 consultas dirigidas equivalentes ao oráculo original, todos os saves e população preservados. Tempo CPU do updateVehicles 4495/2992,6 ms → 1111,1/1255,7 ms, aproximadamente -68% no ambiente de teste (variabilidade, não FPS). ResolveCar 2798/1933,7 → 72,6/73,6 ms. Linha 230 oficial: chegada 64,3s, fim 165,4s, zero invasões/contatos, pista molhada, embarque/desembarque, save intacto.
- HUD: 360 frames, 26 elementos idênticos por quadro, 576 → 218 mutações de atributo (-62,15%), classe de mira 360 → 2. Save preservado e zero erros JS.
- Viagem de carro oficial (2 casos), transições do mundo (7 cenários: início real Novo Jogo, viagens, interiores, retornos de Vila/Sertão) e rollback (12 casos pareados em seis cenários) passaram. Linha 230, carro, transições e rollback exit 0; ver `tests/performance-regression-results.json`.

## Reproduzir
Com npm ci na cópia piloto, mantenha checkout congelado ao lado. Em Linux com Chromium local, defina BROWSER_PATH; em Windows, os testes de render podem usar Edge (sem confundir SwiftShader com GPU física).
- `BROWSER_PATH=/tmp/chromium GFX=1 node tests/performance-render-audit.cjs ../candidate` e `GFX=0`.
- `BROWSER_PATH=/tmp/chromium node tests/performance-vehicle-equivalence.cjs ../candidate`.
- `node tests/collider-query-unit.cjs`.
- `BROWSER_PATH=/tmp/chromium node tests/collider-query-audit.cjs ../candidate`.
- `BROWSER_PATH=/tmp/chromium node tests/hud-dom-profile.cjs ../candidate`.
- Windows: defina BSL_EXPECT_GPU com nome literal (Intel HD Graphics 630 ou RTX 5060), BSL_AB_MAP e BSL_AB_WEATHER e execute `node tests/performance-native-ab.cjs ../candidate .`; 60s por padrão, quatro amostras por clima, asserts de fingerprint/saves e modo padrão em ambas. Não executado nesta rodada.

## Limites e gate
Repetir A/B de 60s + 8s na Intel/RTX 5060, três mapas, seco e chuva, ordens invertidas, same seed, save e modo de gráficos. O perfil software não garante que a economia de CPU resulte na mesma porcentagem de FPS. Não ativar Fundação ou promover main sem os critérios anteriores. O diagnóstico de ré em fila verde pré-existente não foi corrigido neste recorte; pilotos de save e concessionárias também permanecem separados. A futura alteração de coordenadas de obstáculos exige invalidar o índice. Não ampliar escopo.
