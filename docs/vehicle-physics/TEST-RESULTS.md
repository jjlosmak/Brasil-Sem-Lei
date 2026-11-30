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

## Validação do Marco 01A

- `BROWSER_PATH=/usr/bin/chromium npm run test:laboratory` passou. Duas sessões confirmaram direção, bloqueio dos atalhos da campanha, retorno ao menu e integridade byte a byte do save de teste.
- `BROWSER_PATH=/usr/bin/chromium npm run test:cinematics` passou em 8 de 8 cenários.
- A captura no ambiente gerenciado mostra o Besouro, a pista e o controle de saída. Validação manual e desempenho no hardware do usuário seguem pendentes.

## Validação do Marco 01B

- `BROWSER_PATH=/usr/bin/chromium npm run test:laboratory` passou. Checou a seleção de A–I, piso molhado e de terra, altura da rampa, presença de obstáculos, movimento do NPC de trânsito, direção, retorno ao menu e integridade do save de teste.
- A validação manual dos traçados e manobras no hardware alvo permanece pendente.

## Validação do Marco 01C

- O teste do laboratório passou em Chromium com seleção do Lumen, reparo, bateria, ativação de nitro, criação e remoção de extras, horário, chuva, reposição do alvo, ajuste de trânsito, reinício e preservação do save.
- A suíte de cinemática passou em 8 de 8 cenários. O HTML independente abriu o painel e selecionou o ônibus no setor F sem requisições externas.

## Retorno do teste de direção

- O teste do laboratório passou com esterço e rolagem em ré do Caçamba 24, do trator e da colheitadeira. As quatro motos passaram na verificação de direção dianteira, inclinação e proximidade das mãos ao guidão em curva.
- A captura lateral do modelo CG no HTML jogável foi conferida em Chromium. A sensação de condução permanece para validação no PC do usuário.

## Validação do Marco 01D

- A suíte do laboratório passou em Chromium. Conferiu o emissor de poeira na roda traseira das quatro motos, a gravação em movimento e os downloads JSON e CSV. O HTML independente também gerou ambos os arquivos sem requisições externas.
- JSON v1 usa `null` para dados indisponíveis. CSV usa campos vazios e codifica listas de rodas como JSON dentro da célula. O painel lê o deslocamento visual das rodas e estima aceleração e giro pela diferença entre amostras. O tempo de física cobre as atualizações do jogador e dos veículos.
- A gravação é opcional, fica em memória durante a sessão e não grava no save nem envia dados a um servidor.

## Validação integrada do Marco 01E

- Em Chromium headless, a suíte do laboratório passou. Verificou seleção dos setores, painel, motos e máquinas, downloads, testes de aceleração e frenagem e isolamento do save.
- Os 36 modelos do catálogo terrestre foram substituídos e simulados por um passo no laboratório. Todos mantiveram o tipo correto e posição finita.
- A suíte geral teve 251 de 263 aprovações e zero erros de página. As 12 falhas observadas já constavam na referência do Marco 00. As falhas intermitentes de Linha 230 e do fluxo VaiJá não apareceram nesta rodada.
- No HTML jogável com o Lumen, a pista A registrou 0–60 em 0,97 s e 0–100 em 2,31 s, medidos no tempo da simulação. No teste controlado a 54 km/h, a pista B registrou 4,3 m no seco, 5,1 m no molhado e 6,3 m com freio de mão no molhado. A medição termina ao cruzar 0,5 m/s. São referências da física atual.
- A aprovação final e medições de desempenho no hardware do usuário continuam pendentes.

## Marco 02

- `npm run test:vehicle-physics-v2` passou nos três perfis. Cobriu deriva, parada, ré, alinhamento em reta, reposicionamento e entradas longas com baixa aderência. A trajetória do núcleo ficou dentro de 1 cm e 0,001 rad entre chamadas a 30, 60 e 120 FPS para o mesmo roteiro simulado.
- O laboratório passou no Chromium com troca de física, curvas nos três perfis, retorno à física anterior e seleção de modelos incompatíveis. Cinemática passou em 8 de 8 cenários.
- No Chromium gerenciado, 9 lotes alternados de 20.000 chamadas mediram medianas de aproximadamente 0,09 µs na rotina atual e 0,91 µs na nova, por chamada de direção de um Besouro, com entrada alternada e `dt=1/60`. O ensaio isolou a direção. FPS, GPU e hardware do usuário ainda precisam de medição.
