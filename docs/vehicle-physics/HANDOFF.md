# Física veicular 2.0 — handoff

- Marco: 00 — diagnóstico.
- Base: `9e4dbef0ebd4a04b525b85f6717d75c3cf3ee797`.
- Branch: `ai/codex/vehicle-physics-v2`.
- Estado: diagnóstico aprovado em 30/11/2026.
- Gameplay alterado: não.
- Arquivos desta entrega: somente `docs/vehicle-physics/`.
- Testes: sintaxe aprovada; cinematics 8/8; regressão 250/263 e 249/263, sem erros de página.
- Baseline: 13 falhas reproduzíveis e 1 intermitente, detalhadas em `TEST-RESULTS.md`.
- Riscos: wrappers globais, escritas diretas em estado veicular, autosaves do laboratório, dupla colisão/suspensão e dependência de FPS.
- Próxima ação: implementar o isolamento do laboratório no Marco 01A.
- Decisão aprovada: disponibilizar a física v2 a partir do Marco 02.
