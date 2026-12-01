# Física veicular 2.0 — handoff

- **Projeção de Porto Dourado — 01/12/2026.** Superfícies contínuas conservam o traçado por vértice. Objetos conservam suas dimensões por uma transformação rígida, com âncoras compartilhadas em construções compostas. O navegador verifica as duas formas pela imagem renderizada. A inversão das coordenadas e a câmera do motorista têm regressões próprias para a reta com o volante solto. Colisões continuam nas coordenadas originais.
- **Porto Dourado — 01/12/2026.** Em uma reta, o traçado visual deslocava lateralmente um Besouro em 0,72 m ao acelerar por dois segundos com o volante neutro. A condução manual na cidade passou a aplicar o giro e o deslocamento no espaço visível e convertê-los para as coordenadas usadas pelas colisões. Os cenários de traçado, câmera, piso e trânsito cobrem esse ajuste. O laboratório usa a geometria própria da pista e conserva os dois modos de física.
- Setor E aprovado pelo usuário. A Física Atual segue como padrão. A faixa direita tem três buracos que afetam a suspensão, e a rampa central permite perder contato em velocidade e pousar. O ajuste é restrito ao veículo do jogador no laboratório.
- Marco atual: 02 — núcleo físico aprovado pelo usuário em 30/11/2026. Marco 01 publicado no commit `b8aedce`.
- Base: `9e4dbef0ebd4a04b525b85f6717d75c3cf3ee797`.
- Branch: `ai/codex/vehicle-physics-v2`.
- Marco 00 aprovado em 30/11/2026 e publicado no commit `dfeca3e`.
- Marcos 01A e 01B validados pelo usuário. O 01C está disponível na cópia de trabalho. O painel seleciona os veículos do catálogo terrestre, controla os extras, repara, recarrega, muda horário e clima, ajusta o trânsito no setor H e reinicia o cenário na mesma página.
- Integração em `index.html`, `js/main.js`, `js/laboratory.js`, `js/shops.js` e `js/admin.js`. Teste dedicado em `tests/laboratory.cjs`.
- Validação do 01A em Chromium headless: duas sessões com direção, atalhos da campanha bloqueados, save idêntico e retorno ao menu. Cinemática 8/8.
- Baseline: 13 falhas reproduzíveis e 1 intermitente, detalhadas em `TEST-RESULTS.md`.
- Riscos: wrappers globais, escritas diretas em estado veicular, autosaves do laboratório, dupla colisão/suspensão e dependência de FPS.
- Painel validado pelo usuário. O retorno do teste motivou correções no esterço agrícola e na apresentação das motos. O efeito de aderência contínua nas cristas ficou registrado para o Marco 05.
- Motos e máquinas validadas pelo usuário. A poeira de frenagem das motos passou a sair junto à roda traseira.
- Telemetria validada pelo usuário. A validação integrada acrescentou medidas de aceleração e frenagem, testou os 36 modelos e repetiu a suíte geral.
- Física nova disponível no seletor do laboratório para Besouro, Lumen e ônibus urbano. Trânsito, catálogo restante e campanha usam a física anterior.
- Próxima ação: evoluir motor, torque, transmissão automática, regeneração e áudio no Marco 03.
- Decisão aprovada: disponibilizar a física v2 a partir do Marco 02.
