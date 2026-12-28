# Guia para qualquer IA continuar o jogo

Este guia existe para que o ChatGPT, o Claude ou outra IA cheguem ao mesmo resultado. As regras estão no [AGENTS.md](../AGENTS.md). Aqui está **como fazer**: o arquivo certo, os números certos e como conferir.

**Regra principal: não adivinhe.** Se o número está no código, use o do código. Se não achar, pergunte ao Je. Não invente medida, cor ou nome.

## 1. Antes de começar

1. Leia o [AGENTS.md](../AGENTS.md), o [ESTADO.md](ESTADO.md) e o [PROXIMOS.md](PROXIMOS.md). O ESTADO diz o que já está na `main` e o que ainda é teste, na seção "Aprovado e em teste".
2. Veja os PRs abertos. Se outro trabalho mexe no mesmo arquivo, combine na [issue #18](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18) antes.
3. Crie uma branch `ai/<agente>/<tarefa>` a partir da `main` atual. Um PR, um assunto.
4. Se não consegue rodar o jogo ou os testes, **diga isso no PR**. Nunca escreva que testou sem ter testado.

### Texto para o Je colar em outra IA

> Leia no repositório jjlosmak/Brasil-Sem-Lei, nesta ordem: AGENTS.md, docs/GUIA_IA.md, docs/ESTADO.md e docs/PROXIMOS.md. Siga o guia à risca: use os arquivos, os números e as imagens de referência dele, sem criar outro sistema para a mesma coisa. Antes de mexer, me diga em poucas linhas o que entendeu, quais arquivos vai mudar e o que ainda está em teste. Trabalhe numa branch nova, rode as conferências do guia e me mostre antes e depois em imagem ou vídeo. Não junte nada na main sem o meu ok. Minha tarefa é: [escreva aqui].

## 2. Onde fica cada coisa

| Quero mudar | Arquivo | O que editar |
| --- | --- | --- |
| O jeito de alguém andar e gesticular | js/movimento.js | a linha da pessoa em `PERFIS` |
| Uma expressão do rosto | js/faces.js | a tabela `EXPR` |
| A força de todas as expressões | js/faces.js | `FORCA_DO_ROSTO`, hoje 0.78 |
| Uma cena | o arquivo da missão | a lista `passos` de `encenar` |
| Algo que roda a cada quadro | js/sistemas.js | `ORDEM_DOS_SISTEMAS` e `registrarSistema` |
| Um efeito do menu Gráficos | arquivo próprio | `registrarEfeito`, explicado em js/qualidade.js |

O começo de cada um desses arquivos explica como usar. Leia antes de editar.

## 3. Personagem: movimento

O andar é um só para todo mundo. O que muda é o **perfil** de cada um. Não crie outra animação de andar.

```js
// js/movimento.js, dentro de PERFIS. Escreva só o que foge do normal; o normal é 1 ou 0.
marta:{passada:.62,braco:.5,cotovelo:.4,postura:.17,cabeca:-.06,gingado:1.5,joelho:.6,gesto:.8,ritmo:.8},
```

- Idoso: passada entre .62 e .74, postura entre .12 e .17, joelho entre .6 e .7.
- Jovem agitado: passada perto de 1.1, braço perto de 1.3, gesto perto de 1.25.
- Quem não está em `PERFIS` recebe um jeito próprio, calculado do visual. A mesma pessoa anda sempre igual.
- **Nunca use `Math.random()` para isso.** A pessoa mudaria de jeito ao sair do carro, e o sorteio do trânsito mudaria junto.

## 4. Personagem: rosto

São 45 expressões e 15 variações. Na fala, escreva só a emoção (`'calm'`); o jogo escolhe a variação e não repete a anterior.

```js
// js/faces.js, dentro de EXPR. Só os canais que saem do rosto neutro.
hope:{sobE:.7,sobD:.7,ang:.5,olho:.15,cantoE:.6,cantoD:.6,boca:.1,cabX:-.07,olhaY:.5},
```

- O Je pediu **variedade sem exagero**. Para dar mais vida, crie variação (`sad4`), não aumente os números.
- Deixe os dois lados um pouco diferentes (`sobE` e `sobD`, `cantoE` e `cantoD`). Rosto simétrico parece máscara.
- Quem escuta também reage: `['policial','E tu mora onde?','suspicion',{reaction:'confused'}]`.
- A mão nunca cobre o rosto, nem na raiva.

## 5. Cena

A cena é uma lista de passos, na ordem da história. O jogo cuida de andar, desviar, enquadrar e devolver o controle. **Não escreva câmera quadro a quadro nem mova personagem na mão.**

```js
encenar({
  elenco:{vizinho:ator},                       // o Lucas já está sempre em cena
  marcas:{portao:{x,z}},
  passos:[
    {anda:'vizinho',ate:'lucas',dist:1.7,rosto:'happy',plano:{junta:['lucas','vizinho']}},
    {vira:'lucas',para:'vizinho'},
    ['vizinho','Rapaz, quanto tempo!','joy',{reaction:'surprise'}],
    {anda:'vizinho',ate:'portao'}
  ],
  fim:()=>{ /* continua a missão */ }
});
```

- Todos os passos estão explicados no começo de js/roteiro.js. O modelo pronto é `dwAbordagem`, em js/demo-oficina.js.
- Distância de conversa: 1,7 a 1,8 m. Andando, 1,5 m/s; correndo, 5 m/s.
- Se um ator sai, dê um destino que se entenda. O Je reprovou o policial "correndo pro meio do nada"; agora ele corre até a viatura e vai embora.
- O que aparece tem de combinar com a fala. Se o policial estranha o carro, o carro é de luxo.
- Se a missão falhar no meio, feche com `roteiroCancelar()`.
- As cenas antigas ainda usam o formato velho. Ao mexer em uma, passe para o roteiro.

## 6. Estilo visual

A referência é a imagem, não a descrição. Compare a sua com estas, no mesmo ângulo e na mesma hora do dia.

| Objeto (de cima para baixo: antigo, no jogo, render) | Personagens |
| --- | --- |
| ![Carrinho do Tio Zé](guia/estilo-objeto.jpg) | ![Personagens](guia/estilo-personagens.jpg) |

![Rostos](guia/estilo-rostos.jpg)

O que define o estilo:

- Tudo é feito de **blocos com a quina levemente cortada**. Nada de forma lisa e arredondada.
- A textura é em pixel: **32 pixels por metro**, sem borrar, com desgaste e riscos pequenos.
- Muitas peças pequenas que contam para que a coisa serve: rebite, costura, cadarço, parafuso, etiqueta.
- Identidade brasileira no detalhe, sem caricatura e sem marca real.

### Modelo novo e Luz de cinema

A receita completa é o [ESTILO-3D.md](https://github.com/jjlosmak/Brasil-Sem-Lei/blob/claude/project-thread-1iugpz/docs/referencia/ESTILO-3D.md): medidas, quinas, texturas, cores, luz, comandos, fotos para conferir e erros já cometidos. **Leia inteiro antes de fazer qualquer objeto ou personagem.**

**Ela está em teste, na branch `claude/project-thread-1iugpz`, fora da `main`.** Os scripts citados só existem lá, então trabalhe a partir dessa branch. O que o Je aprovou está na seção 7 dela.

O que não pode ser esquecido:

- O modelo é um script em Python que o Blender 4.5 monta. Não modele à mão, não baixe modelo pronto e não edite assets/modelos, que é gerado.
- Comece pelo exemplo pequeno, o banco de praça. Ele tem que dar 1.188 triângulos. Se der outro número, pare e descubra por quê.
- Para mudar um personagem quase nunca precisa do Blender: edite a linha dele em js/elenco.js.
- O rosto é sempre o de js/faces.js. Não desenhe olho ou boca no modelo.
- O **Leve** não muda.
- Sem acesso a um computador com Blender, a IA escreve o script, mas **não vê o resultado**. Diga isso e peça as fotos ao Je antes de dizer que ficou pronto.

### Texturas dos mapas

O Je aprovou o estilo na Vila em 28/12/2026 (PR 35). Porto Dourado usa o mesmo, em cima dele. **Nada disso está na `main` ainda.** A régua é o Bar do Zeca: 32 pixels por metro, relevo pintado, desgaste, luz de cima e da esquerda.

| Quero mudar | Arquivo | O que editar |
| --- | --- | --- |
| Chão, telha, tijolo, reboco | js/materiais.js | `MATERIAIS` e o par em `MATERIAL_NOVO` |
| Janela, porta e cor de casa | js/casario.js | `desenharPecas` e `PALETAS_CASA` |
| Prédio e loja de Porto | js/predios.js | `ESTILOS_PREDIO` e `LOJAS_PREDIO` |

- Um mapa inteiro recebe as texturas com `texturizarGrupo(grupo)`. Não pinte prédio por prédio.
- Casas recebem janelas e reboco com `montarCasario`. Em Porto passe `porto=true`, senão a casa não acompanha a curva da rua.
- Em Porto o material desenhado é uma cópia (js/tracado.js). `materialNovoDe` já cuida disso; não troque `mesh.material` na mão.
- Prédio novo usa `caixaComVaos`, para nenhuma janela ou letreiro ficar cortado na quina.
- O letreiro fica **abaixo** do toldo. Acima dele, o toldo tapa o nome para quem está na rua.
- Desenhe dentro de `vilaVisualOnly`, para não gastar o sorteio do jogo.

![Texturas da Vila, antes e depois](guia/estilo-texturas.jpg)

![Texturas de Porto Dourado, antes e depois](guia/estilo-texturas-porto.jpg)

## 7. Ruas e calçadas

**Aprovado pelo Je em 28/12/2026 (0h08), na `main`.** Porto Dourado tem 6 m de calçada e São Bento, 4 m (`CALCADA_SB`). O vendedor fica do lado dos prédios, de costas para a parede, e vende para quem passa na calçada, em todas as cidades. Nunca na ponta da calçada, de costas para o asfalto. As medidas foram escolhidas pela proporção com os bonecos, **não vêm de norma técnica**.

Uma unidade do jogo é um metro. Os números ficam em `CALCADA`, em js/calcadas.js.

| Medida em Porto Dourado | Valor |
| --- | --- |
| Pista, que nunca muda | 16 m |
| Quadra, de guia a guia | 40 m |
| Calçada | 6 m (era 4 m) |
| Passagem livre ao lado de carrinho ou ponto | 1,80 m no mínimo |
| Poste | a 0,8 m da guia |
| Ordem na calçada | prédio, vendedor, carrinho, freguês, passagem livre, guia |
| Vendedor | a cerca de 0,5 m da parede, de costas para ela |
| Centro do carrinho | 1,1 m à frente do vendedor, de frente para a calçada |
| Freguês | 1,35 m à frente do centro do carrinho |
| Banquinhos | na lateral do carrinho, só onde a calçada comporta |

Passo a passo, só para Porto Dourado. Vila Aurora e São Bento não têm essa malha de quadras. Na Vila, a menor passagem medida foi 2,25 m.

1. Meça antes, lado por lado, da guia até a parede **desenhada**. A rua de Porto é curvada na tela e o prédio é reto, então medir no mapa reto engana.
2. Tire a largura do lote dos prédios, nunca da pista. Assim o trânsito, o GPS e as missões não quebram.
3. Se a quina do prédio ainda invadir, corte mais o lote.
4. Faça a colisão seguir a parede desenhada, ou nasce uma parede invisível.
5. Ponha poste e árvore perto da guia, e carrinho perto da parede. Conte também isopor, banco e cavalete: freguês já ficou preso neles.
6. Refaça o caminho dos pedestres e confira com `npm test` e com imagem de cima, antes e depois.

![Calçada do Tio Zé, antes e depois](guia/estilo-calcada.jpg)

Camadas de chão precisam de pelo menos 4 mm de diferença de altura, ou o chão pisca. Se duas ficarem coladas, tire a de baixo. `polygonOffset` é só para pintura fina sobre o chão, como sujeira e marca de pneu, nunca para o piso.

## 8. Conferir antes de entregar

```
npm install          # só na primeira vez
npm run carimbar     # sempre que mudar algo em js/
npm run conferir     # sintaxe e regras de organização
npm test             # bateria grande, de dois a três minutos
```

- Cena da oficina: `node tests/oficina-abordagem.cjs`. Menu Gráficos: `npm run test:qualidade`.
- Fora do Windows, defina `BROWSER_PATH` com o caminho do Chromium.
- Arrumação que não deveria mudar nada: `npm run test:assinatura -- /pasta/da/main`.
- A bateria sorteia posições, então alguns testes falham de vez em quando. **Não chame de sorte sem provar:** rode o mesmo teste na `main`, veja se falha lá também e escreva o resultado no PR. Nunca apague ou desligue um teste.
- Mudança visual precisa de imagem antes e depois. Animação e cena precisam de vídeo que abra no celular, em MP4.
- Teste passando não quer dizer que ficou bonito. **O Je decide o que é gosto, e só ele libera a entrada na `main`.**

## 9. Erros que já cometemos

| Erro | O certo |
| --- | --- |
| Resolver conflito do index.html ficando com um lado só. Sumiram os scripts do outro trabalho | Parta do index.html da `main`, acrescente os seus scripts e rode `npm run carimbar` |
| Puxar o piso para a frente com `polygonOffset`. As faixas amarelas sumiram | Tirar a camada de baixo |
| Aumentar a expressão quando o pedido era ter mais expressões | Criar variações |
| Guardar a função antiga numa variável e escrever outra por cima | Alterar a original ou registrar em js/sistemas.js. O `conferir` reprova |
| Gastar `Math.random()` em visual. O trânsito inteiro mudou | Calcular a partir da identidade da pessoa ou usar um sorteio próprio |
| "Consertar" a polícia que para o Lucas no terceiro carro | É de propósito. Está no [PROXIMOS.md](PROXIMOS.md) |
| Anotar só "problema do tiro" | Causa conferida e exemplo, ou a lista "Em investigação" |

## 10. Como entregar ao Je

Ele é o diretor, este é o primeiro projeto dele e quase sempre lê no celular.

- Português simples, frases curtas, sem termo técnico solto. Comece pelo resultado.
- Mostre imagem ou vídeo. Diga o que mudou, o que falta e o que você **não** testou.
- Se a ideia nova não for para agora, diga com franqueza: "boa, mas agora o foco é este, e depois vamos nela".
- Faça uma pergunta por vez, com a sua recomendação.
