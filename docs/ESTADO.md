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

## Problemas conhecidos

- A pose do personagem troca sem transição.
- O título das missões da demo mostra o código interno, como "D03B".
- Na primeira fala do vizinho, a cabeça do Lucas tapa parte do rosto dele.
- Na pose de braços cruzados, as mãos tapam o rosto.
- Ao andar, os dois pés saem do chão quando as pernas abrem.
- O botão ADM aparece para o jogador e cobre parte do quadro da missão.
- O menu inicial mostra três laboratórios de teste ao lado de Novo Jogo.
- O jogo precisa de internet para carregar o Three.js.
- Ninguém de fora jogou a demo inteira ainda.
- A bateria grande de testes (`npm test`) já falhava antes da demo: 9 dos 295 testes falham sempre, e o da corrida de aplicativo falha de vez em quando. A demo não acrescentou nenhuma falha. É preciso descobrir, em cada caso, se o erro é do jogo ou do teste antes de separar os sistemas. Os temas são: tiro na cabeça, polícia que freia e volta para a viatura, marcas de bala, crianças com a bola, Lucas de passageiro, lojas, Rua da Cerâmica e um poste na frente de uma placa.
