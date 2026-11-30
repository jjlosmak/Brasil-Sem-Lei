# Física veicular 2.0 — baseline do Marco 00

Diagnóstico aprovado em 30/11/2026.

## Controle de versão

- Repositório: `https://github.com/jjlosmak/Brasil-Sem-Lei.git`.
- SHA base e `origin/main`: `9e4dbef0ebd4a04b525b85f6717d75c3cf3ee797`.
- Branch experimental: `ai/codex/vehicle-physics-v2`.
- A árvore estava limpa antes da documentação deste marco.
- Nenhuma branch remota divergente ou à frente da `main` foi encontrada.
- Alterações recentes de maior sobreposição: trânsito, suspensão, ruas, ônibus, câmera e balística.

## Ambiente disponível

- Linux x86_64, Node `v24.22.3`, npm `11.19.1`.
- Playwright `1.65.1`, Three.js `0.128.0`.
- Chromium: `/usr/bin/chromium`.
- Este ambiente não representa o hardware-alvo Intel HD 630; FPS real nele permanece pendente.

## Veículos de referência atuais

| Veículo | Tipo | Massa | Limite atual | Aceleração declarada | Tração |
|---|---|---:|---:|---:|---|
| União Besouro 1300 | `fusca` | 800 kg | 90 km/h | 0,70 | traseira |
| Eon Lumen | `ev` | 1.800 kg | 129,6 km/h | 1,50 | integral |
| Titan Urbano 17.230 | `bus` | 12.000 kg | 72 km/h | 0,38 | pesado |

Os carros leves têm aceleração/frenagem arcade elevadas. A ficha da concessionária aplica um fator de velocidade diferente do HUD. `applyUpgrades` também pode apagar a diferença de aceleração definida pelo catálogo após garagem, oficina ou entrega.

## Problemas preexistentes relevantes

- 13 falhas automatizadas reproduzíveis e uma intermitência da Linha 230; detalhes em `TEST-RESULTS.md`.
- O VaiJá, concessionárias/garagem e uma rua do Sertão já possuem regressões na `main`.
- Reboque não colide com cenário.
- Colisões não consideram massa nem rotação por impacto.
- Física variável com FPS; ônibus possui desaceleração por quadro.
- Sem guardas globais contra `NaN`/`Infinity`.
- Sem métricas automatizadas de 0–60, 0–100, frenagem, curva ou tempo da física.

## Plano de rollback

1. Manter `main` intocada e usar o SHA base como âncora.
2. Registrar status, SHA de `origin/main` e heads remotos antes de cada marco.
3. Usar commits pequenos por marco apenas após aprovação.
4. Desfazer commits publicados com `git revert`; nunca force push.
5. Preservar e inventariar qualquer alteração local antes de trocar branch ou integrar a `main`.
6. Resolver conflitos em `vehicles.js`, `heavy.js`, `traffic.js`, `index.html` e afins por comportamento, não por substituição de arquivo.
