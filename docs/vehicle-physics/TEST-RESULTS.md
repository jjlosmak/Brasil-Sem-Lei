# Física veicular 2.0 — resultados do Marco 00

## Comandos

- Sintaxe: `rg --files js tests -g '*.js' -g '*.cjs' -0 | xargs -0 -n1 node --check`.
- Regressão: `BROWSER_PATH=/usr/bin/chromium npm test` — duas rodadas.
- Cinemática: `BROWSER_PATH=/usr/bin/chromium npm run test:cinematics`.

`npm test` sem `BROWSER_PATH` não iniciou porque o binário esperado pelo cache do Playwright não estava instalado; usar o Chromium do sistema resolveu o ambiente.

## Resumo

| Verificação | Resultado |
|---|---|
| Sintaxe JS/CJS | aprovado |
| Carga do jogo | aprovada: 57 veículos, 162 pedestres, hospital disponível |
| Erros de página | 0 |
| Cinemática | 8/8 aprovados |
| Regressão — rodada 1 | 250/263 aprovados; 13 falhas |
| Regressão — rodada 2 | 249/263 aprovados; 14 falhas |

## Falhas reproduzidas nas duas rodadas

1. Headshot real não derruba o alvo.
2. Viatura atingida não começa a frear.
3. Policiais não retornam corretamente à viatura.
4. Marca de tiro na parede fica fora da posição esperada.
5. Fluxo completo do VaiJá não chega ao Hospital.
6. Loja/vendedor de concessionária ausente.
7. Entrada/menu da concessionária falha por posição indefinida.
8. Compra à vista falha pelo mesmo estado ausente.
9. Segundo carro/garagem múltipla falha.
10. App Garagem falha.
11. Test-drive por tempo falha.
12. Limite diário/saída do test-drive falha.
13. Rua da Cerâmica, no Sertão, cruza um bloqueio físico.

Intermitente: Linha 230 no Mirante não seguiu ao próximo ponto em uma das duas rodadas.

Como nenhum código foi alterado antes dessas execuções, as falhas compõem a baseline da `main`; não são atribuídas ao Marco 00.

## Lacunas

Ainda faltam testes dedicados de aceleração, frenagem, raio de curva, velocidade lateral, yaw, estabilidade numérica, 30/60/120 FPS, alternância de física e isolamento do laboratório. Não houve teste manual na máquina física do usuário nem medição representativa no Intel HD 630.
