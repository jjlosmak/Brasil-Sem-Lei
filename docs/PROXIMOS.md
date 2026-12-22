# Próximos passos

A escada do projeto. **Só se trabalha em um degrau por vez.** Um degrau termina quando o critério dele é cumprido, não quando o código fica pronto.

| Degrau | O que entra | Só sobe quando |
| --- | --- | --- |
| **1. Arrumação leve** (agora) | Três documentos vivos, lista de branches e PRs, teste que abre o jogo em toda mudança | O Je abre um documento só e sabe o que está sendo feito |
| 2. Base do código | Three.js junto do jogo, ferramenta de montagem, laço principal com registro de sistemas | O jogo se comporta igual a antes, com os mesmos testes passando |
| 3. Um sistema por vez | Celular, depois carros, moradores, missões, polícia e trânsito, cada um num PR | Dá para mexer no celular sem tocar em barco ou ônibus |
| 4. Demo fechada | Recursos dos PRs #20 a #23 na base nova, transição entre poses, braços cruzados, menu e botão ADM | Três pessoas completam a demo sem ajuda |
| 5. Piloto do Blender | Lucas com cinco clipes: parado, andar, correr, conversar e sentar | Encaixa roupas e armas, troca sem salto, não perde desempenho e atualiza só com a exportação |
| 6. Produção | Elenco principal, abraços, carro, móveis e áudio | A Vila Aurora inteira usa o padrão novo |

**Decisão do Je em 22/12/2026:** organizar a base antes e lançar a demo depois, já no padrão novo. A meta anterior, 31/12/2026, deixa de comandar a ordem. A nova data será marcada ao fim do degrau 2.

Os degraus 2 e 3 são a Fundação (M0) do [método de produção](../METODO_PRODUCAO.md).

### Direção para as animações

Em 22/12/2026 o Je reforçou que quer personagens com mais vida: blocos mais modelados e com mais movimento, na linha de Hytale. Isso orienta a transição entre poses no degrau 4 e os clipes do degrau 5. Não muda a ordem da escada.

No mesmo dia ele confirmou a referência e detalhou:

- **Dentro do jogo:** movimentação fluida como a de Hytale, sem combate de espada. O foco são ações simples do dia a dia: pegar um cachorro-quente, brincar de bola, jogar bila, dirigir uma moto.
- **Cutscenes:** podem lembrar as antigas intros de YouTube com boneco de Minecraft articulado, que se mexia, pulava e tinha expressões. Podem ser gravadas fora do jogo.
- **Vale para todo mundo:** Lucas, personagens próximos e moradores usam a mesma biblioteca de movimentos. Se o Lucas joga bila de um jeito, o morador que está jogando bila faz o mesmo movimento.
- **O que isso pede da base:** o sistema de animação não pode depender de quem é o personagem. Uma animação é escrita uma vez, sobre um esqueleto comum, e qualquer personagem pode tocá-la. Personagens distantes usam uma versão mais leve, para não pesar.
- **Sugestão técnica, a confirmar no piloto:** usar o mesmo personagem do Blender no jogo e nas cutscenes. Assim o rosto e a roupa não mudam de um para o outro, e cada animação serve aos dois.

## Quando aparece uma ideia nova

1. **Impede alguém de terminar o degrau atual?** Entra agora.
2. **Fica mais barata num degrau seguinte?** Vai para esse degrau.
3. **Nenhum dos dois?** Vai para a lista abaixo, revista ao fim de cada degrau.

Quem responde diz o motivo e o momento certo. A decisão final é do Je.

## Ideias guardadas

- Rotina de coleta do caminhão de lixo.
- Gravar as vozes que faltam: cena do Gabriel e missões 3 a 6.
- Carreira, negócios próprios e pizzaria: [trajetórias pós-demo](referencia/PROGRESSAO_TRAJETORIAS_POS_DEMO.md).
- Calendário, festas, futebol, aviação e novas regiões: [plano antigo](arquivo/PLANO.md).
