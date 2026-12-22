# Validação contínua e fila de recortes — proposta mínima
Fonte de coordenação: [Issue #18/Kanban](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18).
A fila JSON registra o recorte inicial de gates e pendências com evidência, não uma cópia automaticamente sincronizada do Kanban; confirme IDs/status no Issue antes de executar. O gerente mantém o estado e libera apenas tarefas com dependências satisfeitas.

## Antes do trabalho
1. Consulte Kanban, leia AGENTS.md/HANDOFF e confirme SHA/branch, responsável,
   dependências e arquivos reservados. Se houver conflito, negocie o recorte.
2. Crie branch própria; rode as unidades e registre saída, SHA e próximos passos.
   Um colega revisa o código e a evidência; CI não aprova decisões criativas.
3. Abra PR. O workflow valida sintaxe na ordem de carga do index,
   todos os JS do jogo, estrutura da fila e sete testes unitários.
   Checks independentes avançam mesmo com o hardware alvo indisponível.
4. Smoke adicional: Actions → Validação de recortes → Run workflow → smoke=true.
   Ele abre o index, clica em Continuar com save sintético isolado, avança 30
   ticks, renderiza e exige progressão/posição/ausência de exceções. Não é
   avaliação de FPS. Um Run workflow manual usa GitHub-hosted Linux;
   GitHub oferece runners padrão gratuitos em repositórios públicos; não usar runners maiores nem mudar plano. ([Billing](https://docs.github.com/en/actions/concepts/billing-and-usage)). Teste nativo Windows/Intel/RTX
   e aprovação do fundador continuam obrigatórios para integrar main.
5. Atualize o Issue/HANDOFF com evidência; não promova status por inferência.

## Reproduzir localmente
Node 22 (Playwright bloqueado no package-lock):
```sh
npm ci --ignore-scripts
node scripts/ci-check.cjs
node scripts/ci-queue.cjs
npm run test:lane-order
npm run test:lane-junction-group
npm run test:lane-expansion-unit
npm run test:lane-recovery
npm run test:vehicle-physics-v2
npm run test:lane-stall-monitor
npm run test:lane-road-pilot-unit
npx --no-install playwright install chromium
node tests/ci-smoke.cjs
```
Para usar um Chromium já instalado: BROWSER_PATH=/caminho/chromium.
Em Linux pode ser necessário instalar as dependências de sistema do Playwright;
o runner GitHub usa install --with-deps. Sem segredos, contas pessoais ou saves
reais. Smoke bloqueia rede externa e substitui Three CDN pela versão do lockfile.
Não usar testes A/B que esperam checkouts irmãos (ex.: collider-query-unit,
fixtures de desempenho); registrar pares de SHAs e executá-los separadamente.

## Evidências locais (22/12/2026)
Cópia descartável da integração local, HEAD base 15ba58ef70729b4c4a390253845607120043a19b
mais mudanças de trabalho; nenhum runtime alterado por este recorte:
- PASS sintaxe: 87 scripts locais do index, 2 inline, 102 JS individuais.
- PASS estrutura da fila: 4 IDs, sem ciclo ou dependência desconhecida.
- PASS sete unidades listadas acima; Node local v24.24.0.
- PASS smoke Chromium 131/SwiftShader local, Continue story=20, money=1234,
  Vila Aurora, posição [17,0,6025.5], 1104 draw calls, zero pageerrors.
  Draw calls são prova de render, NÃO medida de FPS.
- npm ci --offline --ignore-scripts não conseguiu cache de Three. Testes usaram
  dependências originais instaladas em checkout anterior conforme lockfile.
  Instalação em runner GitHub, Node 22 e workflow hospedado não foram verificados.
  Workflow preparado para PR, push na main e smoke manual; primeiro run remoto ainda deve ser confirmado.

## Reverter
Remover somente os cinco arquivos deste recorte (workflow, dois scripts, fila e
smoke) e este README; não há estado do jogo ou remoto a desfazer. O workflow
não altera proteção da main, não publica nada, tem contents:read e cancela
runs anteriores da mesma referência. O fundador pode desabilitar o workflow
no GitHub se necessário.
