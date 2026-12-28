# Próximos passos

A escada do projeto. **Só se trabalha em um degrau por vez.** Um degrau termina quando o critério dele é cumprido, não quando o código fica pronto.

| Degrau | O que entra | Só sobe quando |
| --- | --- | --- |
| 1. Arrumação leve (concluída em 22/12/2026) | Três documentos vivos, lista de branches e PRs, teste que abre o jogo em toda mudança, PRs #20 a #23 juntados | O Je abre um documento só e sabe o que está sendo feito |
| 2. Base do código (concluída em 22/12/2026) | Three.js junto do jogo, ferramenta de montagem, laço principal com registro de sistemas | O jogo se comporta igual a antes, com os mesmos testes passando |
| **3. Engine do jogo** (agora: Personagem e Cena) | Seis peças, uma por vez: personagem, cena, conferência, missão, interação e mundo. A ordem está abaixo | A missão da oficina, com a abordagem policial, roda inteira na engine e passa na conferência automática |
| 4. Demo fechada | Percurso completo da demo na base nova, transição entre poses, braços cruzados, menu e botão ADM | Três pessoas completam a demo sem ajuda |
| 5. Piloto do Blender | Lucas com cinco clipes: parado, andar, correr, conversar e sentar | Encaixa roupas e armas, troca sem salto, não perde desempenho e atualiza só com a exportação |
| 6. Produção | Elenco principal, abraços, carro, móveis e áudio | A Vila Aurora inteira usa o padrão novo |

**Decisão do Je em 22/12/2026:** organizar a base antes e lançar a demo depois, já no padrão novo. A meta anterior, 31/12/2026, deixa de comandar a ordem. A nova data será marcada ao fim do degrau 2.

Os degraus 2 e 3 são a Fundação (M0) do [método de produção](../METODO_PRODUCAO.md).

### A engine do jogo

Aprovada pelo Je em 22/12/2026. É a linha de produção do jogo, montada sobre a tecnologia que já existe: ele escreve a história, e a engine cuida para ninguém ficar preso na janela, bater em parede invisível ou faltar na cena. Histórias novas só entram depois dela.

1. **Personagem:** movimentos comuns a todos, trejeito de cada um e rosto separado do corpo.
2. **Cena:** a cutscene é escrita como roteiro, com quem está, onde fica, o que fala e o que sente.
3. **Conferência:** um teste automático olha cada cena e avisa se alguém está preso, tapado, fora da câmera ou ausente.
4. **Missão:** peças de missão com identificador fixo, fáceis de trocar sem quebrar o save.
5. **Interação:** pegar, usar, conversar, brincar e dirigir seguem o mesmo padrão.
6. **Mundo:** celular, carros, moradores, polícia e trânsito, cada um no seu lugar.

### Direção para as animações

Em 22/12/2026 o Je reforçou que quer personagens com mais vida: blocos mais modelados e com mais movimento, na linha de Hytale. Isso orienta a transição entre poses no degrau 4 e os clipes do degrau 5. Não muda a ordem da escada.

No mesmo dia ele confirmou a referência e detalhou:

- **Dentro do jogo:** movimentação fluida como a de Hytale, sem combate de espada. O foco são ações simples do dia a dia: pegar um cachorro-quente, brincar de bola, jogar bila, dirigir uma moto.
- **Cutscenes:** podem lembrar as antigas intros de YouTube com boneco de Minecraft articulado, que se mexia, pulava e tinha expressões. Podem ser gravadas fora do jogo.
- **Vale para todo mundo:** Lucas, personagens próximos e moradores usam a mesma biblioteca de movimentos. Se o Lucas joga bila de um jeito, o morador que está jogando bila faz o mesmo movimento.
- **Mas cada um com seu trejeito:** o Je não quer o efeito de GTA San Andreas, em que poucos movimentos se repetem em todos os moradores. A criança joga bila como o Lucas, só que com jeito de criança. As pessoas andam parecido, nunca igual.
- **O que isso pede da base:** o sistema de animação não pode depender de quem é o personagem. A proposta tem duas camadas: a **animação base**, escrita uma vez sobre um esqueleto comum, e o **perfil de movimento** de cada personagem, com ritmo, amplitude, postura, idade e uma pequena variação própria. Clipe exclusivo só entra onde o perfil não bastar, como no jeito de uma criança agachar. Personagens distantes usam uma versão mais leve, para não pesar.
- **Sugestão técnica, a confirmar no piloto:** usar o mesmo personagem do Blender no jogo e nas cutscenes. Assim o rosto e a roupa não mudam de um para o outro, e cada animação serve aos dois.

### Direção para as missões

Em 22/12/2026 o Je avisou que as missões vão mudar conforme ele achar necessário.

- **O que isso pede da base:** trocar, acrescentar ou tirar uma missão não pode quebrar as outras nem o save. Hoje o save guarda a posição da missão na lista, então a peça Missão, no degrau 3, precisa passar a usar um identificador fixo.
- **A abordagem do policial na oficina é intencional.** Ela nasceu de um bug, em que a polícia parava o personagem no meio da missão, e o Je decidiu manter como situação da vida real. Não "corrigir" ao reorganizar.
- **Versão oficial da abordagem, contada pelo Je em 22/12/2026:** no terceiro carro, a polícia para o Lucas no meio da volta e o questiona. A cena mostra o preconceito contra quem é de favela. Ele só não vai preso porque o rádio chama o policial para um criminoso mais perigoso, e o policial deixa claro que foi isso que o salvou e que da próxima o pega. Lucas volta e termina o serviço.
- **Como ficou na engine:** o policial manda parar, o carro encosta sozinho no recuo, Lucas desce, põe as mãos no capô, o rádio chama e o policial corre até a viatura parada no recuo e sai dirigindo. O terceiro carro é sempre de luxo (`DW_CARRO_DE_LUXO`), porque é ele que faz o policial desconfiar. Se o Lucas estiver procurado, a cena espera ele despistar a polícia. O roteiro está em `dwAbordagem`, em js/demo-oficina.js.

## Quando aparece uma ideia nova

1. **Impede alguém de terminar o degrau atual?** Entra agora.
2. **Fica mais barata num degrau seguinte?** Vai para esse degrau.
3. **Nenhum dos dois?** Vai para a lista abaixo, revista ao fim de cada degrau.

Quem responde diz o motivo e o momento certo. A decisão final é do Je.

## Ideias guardadas

- Texturas de São Bento, na etapa visual, depois da base do jogo. O que falta está em [PEDIDOS.md](referencia/PEDIDOS.md), "texturas em todos os mapas".
- Rotina de coleta do caminhão de lixo.
- Gravar as vozes que faltam: cena do Gabriel e missões 3 a 6.
- Carreira, negócios próprios e pizzaria: [trajetórias pós-demo](referencia/PROGRESSAO_TRAJETORIAS_POS_DEMO.md).
- Calendário, festas, futebol, aviação e novas regiões: [plano antigo](arquivo/PLANO.md).
