# Como fazer objetos e personagens no estilo novo

Guia para qualquer pessoa ou IA continuar o trabalho com o mesmo resultado. O estilo mora nos scripts e nos números abaixo, não na memória de quem fez. **Não refaça do zero: rode os scripts, copie o mais parecido e mude os números.**

Situação em 27/12/2026: tudo aqui está só no branch `claude/project-thread-1iugpz`. Nada foi para a `main`. O que o Je já aprovou e o que falta aprovar está na seção 7.

## 1. A ideia em cinco regras

1. **Voxel refinado.** Tudo é caixa com quina chanfrada. Nada de esfera lisa, escultura, malha orgânica ou modelo baixado da internet.
2. **Detalhe é peça de verdade, não desenho.** Costura, botão, cadarço, parafuso e ripa são caixas pequenas. A textura só dá o grão.
3. **Pixel grosso e igual em tudo:** 32 pixels por metro, sem suavizar.
4. **Cor viva, um pouco suja.** Cada cor tem variação por pixel, manchas e alguns riscos.
5. **O jogo anima, o Blender só modela.** Esqueleto, andar, rosto e expressões são os do jogo. Não crie animação, armature ou rosto no Blender.

Compare sempre com as imagens em `docs/referencia/estilo/`:

| Imagem | Para que serve |
|---|---|
| `1-alvo-render-blender.jpg` | O alvo de beleza: cor, luz e quantidade de detalhe |
| `2-tres-estilos.jpg` | Jogo antigo, modelo novo no jogo e render, lado a lado |
| `3-luz-de-cinema.jpg` | Com e sem o efeito Luz de cinema |
| `4-tio-ze-no-jogo.jpg` | Carrinho e Tio Zé dentro do jogo |
| `5-lucas-no-jogo.jpg`, `6-andar-e-rostos.jpg` | Lucas, roupas, andar e expressões |
| `7-personagens.jpg`, `8-rostos.jpg` | O elenco, para ver como um difere do outro |

## 2. Arquivos

| Caminho | O que é |
|---|---|
| `arte/ferramentas.py` | Base de tudo: texturas, materiais, `caixa`, `barra`, `prisma`, `anel`, `texto`, `grupo` e `exportar` |
| `arte/exemplo/exportar.py` | Exemplo mínimo (banco de praça). **Comece copiando este** |
| `arte/tio-ze/carrinho.py` | O carrinho, com 968 peças. Melhor exemplo de objeto rico |
| `arte/tio-ze/cena.py` | Luz, cenário e render do alvo |
| `arte/tio-ze/exportar.py` | Leva o carrinho e o Tio Zé para `assets/modelos/tio-ze.js` |
| `arte/boneco/exportar.py` | Peças de todas as pessoas, para `assets/modelos/boneco.js` |
| `js/boneco.js` | Abre o modelo e veste as peças no esqueleto do jogo |
| `js/elenco.js` | Ficha de cada personagem: é aqui que se muda alguém |
| `js/tio-ze.js` | Exemplo de como um objeto entra no jogo, com liga e desliga |
| `js/cinema.js` | Luz de cinema |
| `arte/fotos/*.cjs` | Tiram fotos do jogo para conferir. Saem em `arte/fotos/saida/` |

Não existe `.blend` para editar: o modelo é o script. Os arquivos de `assets/modelos/` são gerados, então nunca edite à mão.

## 3. Preparar

- **Blender 4.5.17**, sem abrir janela. No PC do Je: `G:\Blender\blender-4.5.17-windows-x64\blender.exe`. Outra versão pode mudar nomes de propriedades.
- **Node** e `npm install` na raiz do projeto.
- As fotos usam o Edge. Em outro navegador, ponha o caminho dele em `BROWSER_PATH`.
- Trabalhe numa cópia e num branch próprio. Leia `AGENTS.md` antes.

Nos comandos abaixo, `blender` é o caminho completo do programa.

## 4. Fazer um objeto

1. Copie `arte/exemplo/` para `arte/<nome>/` e troque o nome da constante e do arquivo de saída.
2. Junte de duas a quatro referências reais e anote as medidas em metros. Uma pessoa do jogo tem cerca de 2 m com o cabelo.
3. Monte do grande para o pequeno: volume principal, estrutura, tampos e rodas, e por último parafusos, letras e objetos de uso.
4. Rode e veja dentro do jogo, sem mexer nele:

```
blender -b --factory-startup -P arte/exemplo/exportar.py
node arte/fotos/objeto.cjs arte/fotos/saida/banco.js MODELO_BANCO banco banco alto 1
```

Os argumentos são: arquivo, constante, nome da peça, prefixo das fotos, nível gráfico, e 1 para ligar a Luz de cinema. O banco deve dar **1.188 triângulos, 1 malha e 1,5 × 0,93 × 0,6 m**.

5. Aprovado o visual, mude a saída para `assets/modelos/<nome>.js` e crie `js/<nome>.js` seguindo `js/tio-ze.js`:
   - `abrirModelo(MODELO_X)` e `montarPeca(modelo,'peca',materiais,pai)`;
   - só monte quando `modelo.pronto` for verdadeiro;
   - `registrarEfeito` com título, ajuda e `padrao:{medio:true,alto:true}`, para ter liga e desliga;
   - de longe, volte ao objeto simples (o carrinho troca a 55 m);
   - se ocupa a calçada, ponha a colisão ao ligar e tire ao desligar.
6. Em `index.html`, ponha os dois scripts depois de `js/boneco.js`, primeiro o modelo. Depois rode `npm run carimbar` e `npm run conferir`.

### Como o script funciona

- Metros, Z para cima, chão em `z=0`, **frente em -Y**. O `exportar` já converte para o jogo e inverte o X.
- `caixa(centro, tamanho, material, chanfro, (graus x,y,z), seg=, afina=(fx,fy))`. `afina` escala o topo.
- `barra(a, b, espessura, material)` liga dois pontos. `texto(...)` faz letra em relevo.
- `grupo('nome', pivô, função)` junta peças numa parte. Pivô é o ponto por onde ela gira.
- `exportar(..., tipo, sem_atlas, chao, sem_sombra)`: `tipo` diz qual material do jogo cada face usa. Cada tipo vira uma malha, ou seja, uma chamada de desenho. `chao` faz a sombra de contato contar o chão.

## 5. Fazer ou mudar um personagem

**Mudar alguém que já existe:** edite a linha dele em `js/elenco.js`. Não precisa de Blender. Os campos estão explicados no topo do arquivo.

```js
marta:{queixo:'idoso',nariz:'largo',rugas:true,corpo:'f',cabelo:['coque'],cabeca:['oculos','brinco'],peito:['avental'],detalhe:0xf1e6d0,saia:'longa',sobr:.7},
```

**Pessoa nova:** confirme idade, profissão e jeito no roteiro, crie a ficha com o `npcId` dela e combine peças que já existem. Pele, cabelo, camisa e calça vêm do visual dela no jogo (`look`). **Não mude o `look`**: ele também define o jeito de andar e a aparência no Leve.

**Para não parecer clone**, mude pelo menos quatro destes: queixo, nariz, corpo, cabelo, algo no rosto, roupa da profissão, calçado. Confira a silhueta de longe: dá para saber quem é só pelo contorno?

**Peça nova:** faça em `arte/boneco/exportar.py`, antes da linha `exportar(...)`, com `grupo('nome', junta, função)`. Depois:

```
blender -b --factory-startup -P arte/boneco/exportar.py
npm run carimbar
node arte/fotos/elenco.cjs E alto 1 costas
```

### Medidas do boneco (metros, no Blender)

| Junta | Posição (x, z) | Peças presas nela |
|---|---|---|
| Quadril | ±0,13 · 0,78 | `coxa`, `saia`, `aba` |
| Joelho | ±0,13 · 0,405 | `canela` e variações, com o pé |
| Tronco | 0 · 0,78 | `tronco`, paletó, avental, mochila |
| Ombro | ±0,38 · 1,44 | `braco`, `bracoLongo` |
| Cotovelo | ±0,38 · 1,14 | `antebraco`, `manga` |
| Mão | ±0,38 · 0,82 | `mao` aberta, `punho` fechado |
| Pescoço | 0 · 1,51 | cabeça, cabelo, barba, chapéu, óculos |

- Centro da cabeça em `H = 1,76`. Crânio de 0,48 × 0,46 × 0,43. Tronco de 0,52 × 0,28 × 0,60.
- Olhos perto de `z = H + 0,035` e `x = ±0,12`. Boca perto de `y = -0,245`. **Deixe esse espaço livre**: é onde o rosto do jogo entra.
- O final `E` é o lado esquerdo no jogo, e `D` é o direito.

### Cores

As peças de pessoa saem em **cinza `e6e6e6`** e o jogo pinta. Materiais que o jogo pinta: `n_pele`, `n_calca`, `n_sapato`, `n_cabelo`, `n_chapeu`, `n_camisa`, `n_det` e `n_det2`. Os outros (`couro`, `ouro`, `palha`, `metal`, `sola`) têm cor própria.

## 6. Valores

### Forma

| Item | Valor |
|---|---|
| Chanfro de peça grande | 0,03 a 0,05 m, com `seg=2` |
| Chanfro de peça média | 0,012 m, o padrão |
| Chanfro de detalhe | 0,002 a 0,006 m |
| Limite do chanfro | 40% do menor lado, já automático |
| Afinamento de corpo e roupa | 1,02 a 1,06 no topo |
| Folga entre roupa e corpo | pelo menos 0,006 m, para não piscar |

### Textura e material

- 64 × 64 pixels, 32 pixels por metro, `Closest` no Blender e `NearestFilter` no jogo.
- `base(cor, var, blot)`: `var` é a variação por pixel (0,02 pele e camisa; 0,05 comum; 0,09 jeans) e `blot` é a mancha (0,02 a 0,04).
- `riscos(...)` por cima, de 10 a 70 traços, com um tom mais claro e um mais escuro.
- Rugosidade: tecido 0,8 a 0,85, madeira 0,65, pele 0,55, pintura 0,38, metal 0,28, molho 0,18.
- Sombra de contato: 24 raios de 0,4 m, gravada na cor dos vértices, de 0,74 a 1.

### Paleta base

vermelho `c2281f` · creme `f0e4c8` · madeira `9a6536` · inox `b9bec2` · ferro `8d9296` · lona vermelha `cf3127` · lona amarela `f4bf2a` · jeans `2f4562` · avental `b32a22` · azul `2467b3` · verde `2e8b45` · isopor `eef1f2` · preto `1c1c1f` · borracha `26262a`

### Peso

| Item | Hoje | Limite sugerido |
|---|---|---|
| Carrinho completo | 33.624 triângulos, 4 malhas | 35 mil, só para objeto de destaque |
| Banco do exemplo | 1.188 triângulos, 1 malha | 1 a 3 mil para objeto comum |
| Lucas vestido | 8.098 triângulos | 10 mil por pessoa |
| Cabelo mais pesado (`cab_ondas`) | 6.788 triângulos | não passe disto |
| Oito personagens juntos | +46 mil triângulos, +45 chamadas, cerca de 1 ms | |
| Distância do elenco | veste a 30 m, tira a 38 m | |

Os limites são sugestão minha, não teste de máquina fraca. Os tempos são de uma RTX 5060; **em PC fraco ninguém mediu ainda**.

### Luz do render (o alvo)

Está em `arte/tio-ze/cena.py`. Para gerar, use `teste` (rápido) ou `final`:

```
blender -b --factory-startup -P arte/tio-ze/carrinho.py -- teste
```

- Cycles, AgX com `Punchy`, exposição 0,05. Final com 320 amostras em 1920 × 1200.
- Sol: energia 5, cor (1; 0,70; 0,42), ângulo 1,2°, direção (-0,5; -0,83; 0,2), baixo e dourado.
- Luz do toldo: ponto de 28 W, cor (1; 0,72; 0,4). Lâmpadas com emissão 9.
- Câmera de 40° e abertura f/1,6, com foco no vendedor.

### Luz de cinema (no jogo)

Fica em `js/cinema.js`, no objeto `CIN.ajuste`. Só existe no Alto e vem **desligada**.

| Nome | Valor | O que faz |
|---|---|---|
| `sol` | 2,35 | Força da luz direta |
| `sombra` | 0,72 | Luz que sobra na sombra |
| `quente` | 1 | Sol dourado e sombra azulada |
| `exposicao` | 1,05 | Claridade geral |
| `ao`, `raio` | 1,1 e 0,55 m | Sombra dos cantos |
| `rebate`, `alcance` | 6 e 1,3 m | Cor que um objeto joga no outro, como o banco no isopor |
| `brilho` | 0,09 | Halo das lâmpadas |
| `desfoque` | 1 | Fundo desfocado: inteiro em conversa e cena, 30% jogando |
| `saturacao`, `contraste` | 1,05 e 1,2 | Acabamento da cor |

Também desenha no dobro da resolução e usa sombra do sol de 4096. Na cena do carrinho custou perto de 1,5 ms por quadro na RTX 5060. **Ajuste a luz aqui, nunca clareando a textura do modelo.**

## 7. O que o Je aprovou

As falas são dele, em 27/12/2026.

**Gostou:**
- Render e modelo do carrinho: "eu adorei a imagem feita com o Blender, adorei o modelo do Blender também".
- Cor do render: "Eu achei o mais bonito a terceira imagem. [...] essa coloração aqui tá show. Tem como deixar isso no jogo, mesmo que vá pesar?"
- Luz que rebate: "a luz bate e reflete no isopor, a cara do personagem também tem uma reflexão diferente da luz. Eu queria esse tipo de iluminação dentro do jogo também".

**Pediu para o jogo todo:** "a gente precisa primeiro remodelar todo o jogo com essa nova configuração, né, de boneco, de animação e tudo. E precisa rever os espaçamentos."

**Criticou:** "não tem espaçamento para as pessoas andarem na calçada". O carrinho deve deixar passagem e o vendedor não deve ficar do lado da pista. Vale para todas as cidades.

**Ainda sem aprovação:** Lucas detalhado, os 34 personagens com nome e a Luz de cinema jogando. Não leve nada disso para a `main` antes de ele jogar e aprovar.

## 8. Conferir se ficou bom

1. **Olhe as fotos de verdade**, de frente, de costas e de perto. O script rodar sem erro não quer dizer nada sobre a aparência.

| Comando (`node arte/fotos/...`) | Confere |
|---|---|
| `lucas.cjs L alto 1` | Corpo, rosto, expressões, roupas, andar, soco |
| `elenco.cjs E alto 1 costas` | Todos com ficha, corpo, rosto e costas |
| `elenco-no-jogo.cjs J alto 1` | Grupo, andar, conversa, peso, vestir de perto e tirar de longe |
| `tio-ze.cjs Z alto 1` | Carrinho, falas, noite, compra |
| `liga-desliga.cjs G alto 0` | Ligar e desligar oito vezes sem deixar sobra |
| `no-carro.cjs C alto 1` | Lucas ao volante e ao sair |
| `na-moto.cjs M alto 1` | Lucas em cada tipo de moto e ao descer |
| `cenario.cjs saida.png '{...}'` | Uma câmera qualquer e o custo da Luz de cinema |
| `grade.cjs saida.png colunas largura fotos...` | Junta fotos numa imagem só |

2. Coloque sua foto ao lado das imagens de referência e responda:
   - Tem a mesma quantidade de peça pequena, ou ficou liso?
   - As quinas pegam luz?
   - O pixel tem o mesmo tamanho do chão e dos vizinhos?
   - Alguma peça flutua, atravessa ou pisca?
   - O rosto está livre e expressivo? Com chapéu também?
   - Funciona andando, correndo, sentado e falando?
3. Repita com `leve`: **no Leve nada pode mudar**.
4. Rode `npm run conferir`, `npm run test:qualidade`, `node tests/ci-smoke.cjs`, `npm run test:conversa`, `npm run test:cinematics` e `npm test`.

O `npm test` tem cenários de trânsito que falham de vez em quando, também na `main`. Se falhar, rode a `main` várias vezes e compare antes de culpar ou inocentar a sua mudança.

## 9. Erros que já cometi

| Erro | O certo |
|---|---|
| Fazer um rosto próprio no Blender | Perdia as expressões. O modelo só traz cabeça, pupila e sobrancelha, e `montarRosto` encaixa o rosto do jogo |
| Esconder as peças antigas com `visible=false` | Tiro, câmera e efeitos perguntam por elas. Troque o material pelo invisível, como faz `vestirCorpo` |
| Mudar a escala do grupo da pessoa | O jogo usa o tamanho para saber quem é criança. Por isso todos têm a mesma altura |
| Pintar paletó com o atlas nas peças de camisa | Saiu quadriculado. Peça de `camisa` usa `panoBoneco`, nunca `tintaBoneco` |
| Fazer só o cabelo de cima | A cabeça ficou careca do lado e atrás. Sempre fotografe as costas |
| Barriga em bloco e avental reto por cima | O avental sumia dentro dela. Use a tabela `FOLGA` |
| Barba rala como bloco preto | Parecia colada. É pele escurecida |
| Usar só o `npcId` para achar a ficha | Há dois Jorge e duas Dona Cida. Moradores ficam em `ELENCO_MORADORES` |
| Fotografar antes de a textura abrir | Saiu o modelo velho e pareceu certo. Espere `modelo.pronto` |
| Fotografar com o jogador longe | Pessoas e objetos somem pela distância. Leve o jogador até o assunto |
| Medir tempo sem `gl.readPixels` | Mede só o envio, não a placa de vídeo |
| Mudar arquivo e não rodar `carimbar` | O navegador usa a versão antiga |
| Resolver conflito no `index.html` à mão | O conflito costuma ser só nos `?v=`. Aceite um lado e rode `carimbar` |

## 10. Limites conhecidos

- Saia abre como bermuda quando a pessoa corre.
- Todos os adultos têm a mesma altura.
- O elenco foi fotografado parado; andando e conversando, só alguns.
- Na moto, os outros motoqueiros ainda usam o boneco antigo; só o Lucas é vestido.

## 11. Pedido pronto para outra IA

> Leia `AGENTS.md` e `docs/referencia/ESTILO-3D.md` inteiros e olhe as imagens de `docs/referencia/estilo/`. Trabalhe num branch próprio, sem mexer na `main`. Rode primeiro o exemplo do banco e confirme que deu 1.188 triângulos. Depois faça **[objeto ou personagem]** copiando o script mais parecido, sem criar outro método. Me mostre fotos de dentro do jogo, de frente, de costas e de perto, ao lado da referência, e diga o que não testou.

Uma IA sem acesso ao computador consegue escrever o script, mas não vê o resultado. Nesse caso, alguém precisa rodar os comandos e devolver as fotos para ela corrigir.
