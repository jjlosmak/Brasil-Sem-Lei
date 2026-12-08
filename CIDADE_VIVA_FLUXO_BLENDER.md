# Cidade Viva · piloto de arte procedural no Blender (08/12)

Base `c8899fe` do piloto residencial, em branch isolada `ai/dot/arte-blender-vila`. O fluxo é uma adaptação ao voxel pintado do Brasil Sem Lei, não uma migração de motor.

## Referência e o que vale reaproveitar

Na transcrição do vídeo de [Eduardo Bomerich, Manual de Criação](https://www.youtube.com/watch?v=zeU5BfEk6O0):

| Trecho | O que ele mostra | Decisão no Brasil Sem Lei |
|---|---|---|
| [2:12–4:30](https://www.youtube.com/watch?v=zeU5BfEk6O0&t=132s) | Varia conceitos, separa carroceria de rodas/suspensão, escolhe malha leve e fala de GLB com texturas. | Usar uma referência aprovada por família; manter peças móveis separadas, nomes claros, dimensões previsíveis e orçamento antes de exportar. Não experimentar assinatura ou importar ativos de terceiros neste piloto. |
| [8:56–9:36](https://www.youtube.com/watch?v=zeU5BfEk6O0&t=536s) | Isola colisão e suspensão no sandbox; muda a direção porque uma simulação plausível não estava divertida. | Usar o laboratório que já existe para validar uma mudança de jogabilidade. Arte e física não são aprovação uma da outra. |
| [9:51–12:56](https://www.youtube.com/watch?v=zeU5BfEk6O0&t=591s) | Referência visual → bloco procedural no Blender → render → ajuste de escala. A pista parecia promissora no render, mas em jogo ficava confusa e faltavam colisões. | Montar um cômodo simples à escala do Lucas; comparar leitura, câmera, passagens e colisores no Three.js, antes de preencher a casa. Não tomar render do Cycles por gameplay. |
| [15:25–15:51](https://www.youtube.com/watch?v=zeU5BfEk6O0&t=925s) | Refina o parquê com desgaste próprio de madeira e usa luz de janela para dar leitura ao ambiente. | Valorizar marcas de uso que fazem sentido no material, sem aplicar grão em tudo. Manter esmalte liso, barro fosco e tecido com detalhe nas costuras. |
| [16:20–18:16](https://www.youtube.com/watch?v=zeU5BfEk6O0&t=980s) | Abandona a ponte de cadernos quando a câmera não cabe e as malhas se atravessam; depois reposiciona adereços onde a câmera os vê. | Posicionar objetos pelo que Lucas vê ao entrar; trocar a composição antes de adicionar mais decoração. |

## Piloto que entra no jogo

Uma colcha de retalhos original na casa comum visitável de Vila Aurora. O script `tools/blender-vila-colcha.py` cria a amostra em escala, uma imagem RGB 128×128 com pontos de costura localizados e diferenças pequenas entre os tecidos, e a empacota num arquivo editável do Blender. O jogo carrega só o PNG local de aproximadamente 4,5 KiB em `assets/cidade-viva/vila-colcha.png`. Nenhum plugin, modelo externo ou mudança na iluminação. A cama e o travesseiro continuam separados; só o material da colcha muda. A prévia mantém o material anterior se a textura falhar.

Abra o jogo com `/?cv-vila=casa-piloto&cv-arte=colcha-blender`, visite a casa padrão em Vila e pressione E. Sem o segundo parâmetro, a casa usa o acabamento anterior; sem o primeiro, não há casa piloto nem download. Não ativa nada na main.

Reprodução com Blender 4.3.2:
```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/blender-vila-colcha.py -- ./assets/cidade-viva
BSL_CV_COLCHA=1 BROWSER_PATH=/caminho/chromium BSL_CV_OUT=/caminho/saida node tests/cidade-viva-vila-piloto.cjs . /copia/c8899fe
```

Teste em Chromium: sonda da casa em duas sementes; arte ligada/desligada, falha da textura, geometria/colisores iguais, capturas reais no mesmo ângulo. Limite: é uma prova de textura, não estreia um importador de GLB ou layout novo, e não mede FPS. A próxima prova, se couber no escopo aprovado, é montar um canto do cômodo no Blender e testar leitura com a câmera normal antes de mexer em mais casas.
