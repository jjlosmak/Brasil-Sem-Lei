# Casa 12 · detalhes do Blender em cinco cômodos

Prévia isolada sobre 0232795, sem mudanças na estrutura, na main ou no arquivo de save. Abra a versão de teste com `/?cv-marta=detalhe-glb`, vá à Casa da Dona Marta em Vila Aurora e use E. O cenário original fica intacto sem o parâmetro, fora dessa casa e se o carregamento falhar. Os objetos são visuais, não implementam interações novas.

- Sala: porta-retratos, pequenos quadros e livros no rack.
- Cozinha: potes, detergente, saboneteira e pano. O filtro de barro, as superfícies lisas dos eletros e a mesa das contas permanecem.
- Quarto de Lucas: colcha azul e ocre, travesseiros, caderno, caneta e despertador.
- Quarto de Gabriel: colcha em tons terrosos e caderno sobre a escrivaninha.
- Banheiro: toalha, saboneteira, frascos no box e acabamento da louça.

Cada cômodo usa uma única malha colorida e o material é compartilhado. O GLB só é pedido ao entrar na casa. Nenhuma geometria ou material existente foi removido. O carregador é o r128 sob MIT, isolado e também carregado sob demanda.

## Reprodução

```sh
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/blender-marta-decor.py -- /tmp/marta-art
cp /tmp/marta-art/marta-detalhe.glb assets/cidade-viva/
export BROWSER_PATH=/caminho/chromium BSL_CV_OUT=/caminho/saida
node tests/cidade-viva-marta-detalhe-glb.cjs . antes
BSL_MARTA_GLB=1 node tests/cidade-viva-marta-detalhe-glb.cjs . depois
BSL_MARTA_GLB=1 BSL_MARTA_FAIL=1 node tests/cidade-viva-marta-detalhe-glb.cjs . falha
node tests/cidade-viva-marta-detalhe-compara.cjs "$BSL_CV_OUT"
```

Repita com `BSL_CV_SEED=20261208` e um diretório de saída vazio. O teste de FPS nativo está preparado em `node tests/cidade-viva-marta-fps.cjs .` (Windows, Edge, RTX 5060, Playwright e Three r128). Alterna A/B/B/A a 1440×693, com as mesmas cinco posições e mesma semente. Usa perfil descartável e rejeita renderização por software. É medição separada, não coberta por contagem de chamadas.

## Primeira validação
Semente 20261207: cinco vistas mudaram e o bloqueio do GLB reproduziu as capturas originais. Nenhuma requisição antes da entrada ou no modo desligado. Dez destinos, 2.012 colisores idênticos, porta, garagem, início da missão 2 e restauração de save. Render por vista (antes → depois): sala 159 → 163, cozinha 89 → 90, Gabriel 138 → 142, banheiro 79 → 81, Lucas 81 → 82. São 1.224 triângulos no total, GLB de 99.800 bytes. Isto não é resultado de FPS.

## FPS nativo na JJ (09/12)
Edge sem janela, RTX 5060 via ANGLE/D3D11, 1440×693, referência 0a7b3b2. Dois ensaios de 10 s por estado, ordem A/B/B/A, 3 s de aquecimento e as mesmas cinco posições no mesmo tempo de amostragem. A: 68,98 / 68,29 FPS (média 68,64). B: 67,69 / 69,08 FPS (média 68,39). p95 de 26,6–26,7 ms nos quatro ensaios. Diferença média de 0,25 FPS, menor que a oscilação entre as repetições. Sem perda detectável neste piloto; não é resultado para todo o bairro. A contagem de desenho no último quadro não é uma comparação sincronizada e não foi usada como critério; a sonda visual por vistas acima é o controle para isso. O pacote local da medição embutiu o mesmo Three r128 e ocultou o menu inicial no perfil sintético, sem alterar o runtime do jogo. Main e saves de usuário não foram modificados.

Próximo recorte recomendado: Pão Dourado em Vila Aurora, preservando balcão, horário, compra e caminho do padeiro; fachadas externas leves, sem criar entrada para as residências vizinhas.
