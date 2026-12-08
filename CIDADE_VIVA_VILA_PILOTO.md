# CV0-V2a · Lote de casa comum, Vila Aurora

**Base:** `7f94958f29267a880c92f4de916c3d3976394ac6`, `ai/dot/cidade-estrutura-marco-0`. Escopo: escolher um lote comum, verificar o volume já existente e ensaiar uma planta compacta na escala do Lucas. Não substitui a casa, não instala porta, não grava save e não altera ruas.

## Implantação existente

- Centro x102,867068/z6032; paredes x99,867–105,867 e z6028–6036. Envelope 6 × 8 u, um pavimento de 3 u, cornija já existente. Sonda confirmou quatro faces e teto lógico, um colisor de volume e nenhum marco de `MAPS.vila` ou `DOORS` até 5 u do eixo da futura entrada.
- Casca mais cornija: 972 amostras, zero na pista. Amostra de controle deslocada 4 u em direção à rua acha 270. A menor distância entre volumes foi 0,423 u: não projetar acesso lateral nem ampliar a casa na largura. O fundo aparece na vistoria elevada, mas isso não prova acesso público por trás.
- Eixo candidato frontal no centro do lote: 13 pontos livres a raio 0,35 u, na aproximação amostrada do passeio a 0,45 u da face. Aos 0,35 u, a parede existente limita a caminhada; não havia um vão físico. As duas sondas laterais no passeio (a 1,15 u da face) passaram. Nenhum degrau novo no passeio foi testado.

## Planta ensaiada separadamente

Planta útil 5,50 × 7,50 u, compatível com 0,25 u por parede externa; altura interna proposta 2,65 u para o rig de 2,07 u. Sala/cozinha na frente, divisória dos fundos abre para quarto e banheiro. A grade de 0,05 u com raio 0,35 encontrou os oito destinos: entrada, sala, cozinha, quarto, cama, banheiro, vaso e pia. Com os vãos obstruídos, perde quarto e banheiro mas mantém sala. Aberturas de 1,05 e 1 u bastaram para a cápsula; a versão jogável terá de conferir folga visual para ombros e animações e medir o retorno à mesma soleira. As divisórias e móveis são caixas da sonda, não conteúdo em jogo.

**Decisão:** reaproveitar a implantação e manter a porta no passeio; descartar expansão lateral, casa duplicada e gatilho genérico por índice de fileira. Se a geração não produzir esse lote térreo com dimensões e ancoragem exatas, omitir a prévia. O lote não existe no controle de RNG regional 20261208, e a sonda confirma que não deve selecionar substituto.

**Prova:** Chromium/Three r128, dois seeds gerais 20261207/08 com implantação padrão e um controle de geração regional em memória. Sem erros de página nem save. Capturas reais de frente e fundos e JSON saem no diretório de saída. Reproduzir com `BROWSER_PATH=/caminho/chromium node tests/cidade-viva-vila-casa-teste.cjs`, `BSL_CV_SEED=20261208` para segundo contexto e `BSL_CV_VILA_SEED=20261208` para contraprova. Sem teste de entrada, NPC, toda a campanha ou FPS.

**Próximo:** protótipo opt-in com uma única planta e entrada sem degrau invasivo, folga real e preservação da campanha sem flag. Verificar o exterior com Lucas, colisões internas, entrada e retorno, e não alterar a via. Sem merge com arte, main ou candidata de trânsito.
