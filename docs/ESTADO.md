# Estado atual

Onde o projeto está hoje. **Este arquivo é reescrito, não acumulado**, e cabe em uma página. O histórico fica no Git e em [arquivo/](arquivo/).

Atualizado em 22/12/2026.

## Foco

**Degrau 2 de 6: base do código.** A arrumação leve terminou em 22/12/2026. A demo da Vila Aurora vem depois, já no padrão novo. A escada está em [PROXIMOS.md](PROXIMOS.md).

## Na versão principal (`main`)

- O último código de jogo integrado é o conjunto da demo, PRs #20 a #23, em 22/12/2026. Antes dele, o `0f1990b`.
- Desempenho registrado na Intel HD 630, modo Leve, **antes** de entrar a demo: entre 34,89 e 65,03 quadros por segundo em quatro cenas, uma medição por cena.
- A sequência inicial (ônibus, Rafa, Vila, missão 2 e oficina) foi percorrida com controles reais, mas parte do monólogo de abertura foi pulada.

## Demo da Vila Aurora

Abre pelo botão **DEMO — VILA AURORA** no menu inicial e tem save separado da campanha. Traz a casa da tia, a confusão na esquina, a oficina com três carros, test-drive e lavagem, e a proposta do Rafa como final.

Foi validada por testes automáticos, que colocam o jogador nos pontos certos. **Ainda falta:**

- Alguém jogar do começo ao fim com os controles reais, principalmente o terceiro carro.
- Medir o desempenho no PC de referência com a demo.
- Revisão visual do Je.

PRs antigos e branches: [BRANCHES.md](BRANCHES.md). Especificação aprovada da demo: [HANDOFF_DEMO_20261222.md](referencia/HANDOFF_DEMO_20261222.md).

## Problemas com causa conhecida

Como anotar: [AGENTS.md](../AGENTS.md), seção "Como anotar erro, pedido e feedback".

- **A pose muda de uma vez, sem transição.** Exemplo: ao sentar, as pernas vão para a posição final num quadro só. `animPerson`, em js/characters.js, escreve o ângulo da pose direto no corpo, sem passar pelo meio do caminho. Será resolvido na peça Personagem.
- **Os dois pés saem do chão ao andar.** O corpo deveria subir quando as pernas se cruzam e descer quando elas abrem. Em `animPerson`, a altura usa o mesmo seno da abertura das pernas, então sobe na hora errada. Será resolvido na peça Personagem.
- **O título da missão mostra o código interno**, como "D03B · Confusão no caminho". O código faz parte do próprio nome da missão, em js/story.js, e a tela mostra o nome inteiro. Correção proposta: separar código e título na peça Missão.
- **O botão ADM aparece para o jogador** e cobre parte do quadro da missão. js/admin.js cria o botão sempre, sem conferir se é teste. Correção proposta: mostrar só em modo de teste, no degrau 4.
- **O menu inicial mostra laboratórios de teste** ao lado de Novo Jogo. Os botões estão fixos no index.html. Mesma correção do botão ADM.
- **O jogo não abre sem internet.** O index.html baixa o Three.js de outro site. Está no degrau atual.

## Em investigação

Relatos que ainda não têm causa confirmada.

- **Braços cruzados tapam o rosto**, e as mãos aparecem na frente da face. Visto nas capturas da demo em 22/12/2026. Falta medir quais ângulos levam o braço até o rosto.
- **Na primeira fala do vizinho, a cabeça do Lucas tapa parte do rosto dele.** Visto nas capturas da demo em 22/12/2026. Falta descobrir por que a câmera aceita esse enquadramento.
- **A corrida de aplicativo às vezes não chega** no teste automático. Falhou em algumas execuções e passou em outras, na versão antiga e na nova. Falta descobrir o que muda entre elas.
- **9 dos 295 testes antigos falham sempre**, desde antes da demo. A investigação está em andamento e cada causa entra aqui junto com a correção.

## Ainda não verificado

- Ninguém de fora jogou a demo inteira.
