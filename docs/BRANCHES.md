# Branches e PRs: o que fazer com cada um

Levantamento de 22/12/2026, comparado com a `main` em `5876f2e`. **Nada foi apagado.** Cada exclusão espera o ok do Je. Quando a lista zerar, este arquivo pode sair.

## Manter: demo em andamento

| Branch | PR |
| --- | --- |
| `ai/dot/animacao-brincadeiras-20261222` | #20 |
| `ai/dot/demo-vila-missoes-20261222` | #21 |
| `ai/dot/demo-oficina-20261222` | #22 |
| `ai/codex/demo-save-etapa-20261222` | #23 |

## Decidir: têm commits fora da `main`

"Commits" conta o que não está na `main` por histórico. Parte do conteúdo pode ter entrado por outro caminho, então cada linha precisa de comparação antes de apagar.

| Branch | Commits | Sugestão |
| --- | --- | --- |
| `ai/codex/catalogo-arsenal` (PR #11) | 1 | Refazer depois da demo. A auditoria de 15/12 confirmou que a loja ainda não mostra todos os modelos na primeira compra |
| `ai/codex/corrige-desvio-porto-main` (PR #4) | 2 | Conferir se o carro ainda desvia em Porto; se não, fechar |
| `ai/dot/save-resiliente-piloto` | 1 | Já recuperado na `main`, segundo o registro de 22/12. Conferir e apagar |
| `ai/dot/concessionarias-piloto` | 1 | Já recuperado na `main`, segundo o registro de 22/12. Conferir e apagar |
| `ai/dot/camera-abertura` | 2 | O plano do abraço foi recuperado. Conferir o plano do desembarque |
| `ai/dot/padaria-dourada-piloto` | 52 | Guardar. Contém também as duas branches seguintes |
| `ai/dot/marta-cinco-comodos-blender` | 51 | Apagar depois de resolver a da padaria, que a contém |
| `ai/dot/cidade-estrutura-marco-0` | 49 | Apagar depois de resolver a da padaria, que a contém |
| `ai/dot/arte-blender-vila` | 28 | Guardar como referência para o piloto do Blender |
| `ai/dot/arte-casario-piloto` | 14 | Comparar com as fachadas atuais e decidir |
| `ai/dot/marco9-expansao-campanha` | 80 | Guardar para o degrau do trânsito. Contém as três seguintes |
| `ai/dot/marco9-linha230` | 24 | Apagar depois de resolver a da expansão, que a contém |
| `ai/dot/marco9-duas-curvas` | 13 | Apagar depois de resolver a da expansão, que a contém |
| `ai/dot/marco8-validacao-carga` | 11 | Apagar depois de resolver a da expansão, que a contém |
| `ai/dot/medidor-fps-laboratorio` | 1 | Conferir se o medidor ainda faz falta |
| `ai/claude/teste-jogavel` | 2 | Era uma junção temporária para teste. Apagar |

## Apagar com segurança: tudo já está na `main`

Estas branches não têm nenhum commit fora da `main`:

- `ai/chatgpt/politica-fontes-audio`
- `ai/claude/capangas-cobertura`
- `ai/claude/cenas-espacamento`
- `ai/claude/cutscenes-abertura`
- `ai/claude/gps-mapa`
- `ai/claude/historia-de-volta`
- `ai/claude/placas`
- `ai/claude/transito-pontos-policia`
- `ai/claude/vozes-cenas-1-5`
- `ai/codex/armas-voxel`
- `ai/codex/bar-do-zeca-voxel`
- `ai/codex/transito-marco-1`
- `ai/codex/transito-marco-2`
- `ai/codex/transito-marco-3`
- `ai/codex/transito-marco-4`
- `ai/codex/transito-marco-5`
- `ai/codex/vehicle-physics-v2`
- `ai/dot/consolidacao-main`
- `ai/dot/demo-feedback-20261222`
- `ai/dot/marco9-observador-mercado`
- `ai/dot/marco9-segunda-curva`
- `ai/dot/metodo-producao`
- `ai/dot/performance-piloto`
- `ai/dot/porto-vias-e-renderizacao`
- `ai/dot/simulador-cidade-experimental`
- `ai/dot/teste-pc-trabalho-marco9`
- `ai/dot/transito-demonstracao-visual`
- `ai/dot/transito-marco-5`
- `ai/dot/transito-marco-6`
- `ai/dot/transito-marco-7`
- `ai/dot/transito-marco-8`
- `ccr-d9cdae53-u0rq5u`
- `feat/narrativa-cinematografica`
- `feat/porto-dourado-orla`
- `feat/ruas-brasileiras`
- `fix/cinematografia-oclusao`
- `fix/integracao-narrativa`
- `fix/transito-na-pista`
