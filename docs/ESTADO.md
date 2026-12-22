# Estado atual

Onde o projeto está hoje. **Este arquivo é reescrito, não acumulado**, e cabe em uma página. O histórico fica no Git e em [arquivo/](arquivo/).

Atualizado em 22/12/2026.

## Foco

**Degrau 1 de 6: arrumação leve.** O próximo é a base do código. A demo da Vila Aurora vem depois, já no padrão novo. A escada está em [PROXIMOS.md](PROXIMOS.md).

## Na versão principal (`main`)

- O último código de jogo integrado é o `0f1990b`. Depois dele só entraram documentos.
- Desempenho registrado na Intel HD 630, modo Leve: entre 34,89 e 65,03 quadros por segundo em quatro cenas, uma medição por cena.
- A sequência inicial (ônibus, Rafa, Vila, missão 2 e oficina) foi percorrida com controles reais, mas parte do monólogo de abertura foi pulada.

## Demo em andamento

Nenhum destes PRs está na `main`.

| PR | O que traz | O que falta |
| --- | --- | --- |
| [#20](https://github.com/jjlosmak/Brasil-Sem-Lei/pull/20) | Brincadeiras com animação melhor | Revisão independente e teste no PC de referência |
| [#21](https://github.com/jjlosmak/Brasil-Sem-Lei/pull/21) | Modo Demo, casa da tia e confusão na esquina | Percurso natural completo, desempenho e revisão |
| [#22](https://github.com/jjlosmak/Brasil-Sem-Lei/pull/22) | Oficina com três carros, test-drive e lavagem; depende do #21 | Terceiro carro do início ao fim em um percurso só |
| [#23](https://github.com/jjlosmak/Brasil-Sem-Lei/pull/23) | Correção do save da demo; depende do #21 | Teste no navegador e cópia para o #22 |

PRs antigos e branches: [BRANCHES.md](BRANCHES.md). Especificação aprovada da demo: [HANDOFF_DEMO_20261222.md](referencia/HANDOFF_DEMO_20261222.md).

## Problemas conhecidos

- A pose do personagem troca sem transição.
- Na pose de braços cruzados, as mãos tapam o rosto.
- Ao andar, os dois pés saem do chão quando as pernas abrem.
- O botão ADM aparece para o jogador e cobre parte do quadro da missão.
- O menu inicial mostra três laboratórios de teste ao lado de Novo Jogo.
- O jogo precisa de internet para carregar o Three.js.
- Ninguém de fora jogou a demo inteira ainda.
