# AR1 · Pintura das casas, por família de fachada

Pedido de 08/12: seguir o reboco pintado do piloto de São Bento, variando entre tinta recente, tinta antiga e repintura localizada de outro tom, como cobertura de uma marca anterior. A cobertura deve avançar por famílias de materiais; não presumir que todo prédio usa o mesmo atlas.

## Primeira entrega
Base `db351707f8907aeab68fec73d8b05822cbd7b803`, branch `ai/dot/arte-casario-piloto`. Reusa as paletas do casario, as venezianas de São Bento e as janelas gradeadas de Vila Aurora. Aplica granulação em pixels inteiros, desgaste de rodapé/escorridos em algumas paletas e marcas irregulares de rolo sobre tinta anterior em outras. Sem mural legível na área recoberta. Tijolo aparente não foi pintado à força. Mantém mipmaps e não usa filtro global, malha, decalque por casa ou serviço externo. RNG local para as marcas; sequência original do mapa mantida. Alcança também Ladeira da Saudade em Porto Dourado e as casas que já compartilham os dois conjuntos de materiais. Acabamento distinto por paleta, não por espalhamento aleatório de sujeira.

Arquivos: `js/maps.js`, `index.html` (versão do script), dois testes citados abaixo e este documento. Sem mudança em controles, missões, dinâmica do trânsito, posição dos volumes ou colisores. A base da branch de arte é separada da candidata de trânsito e da branch estrutural; sem merge/PR nesta entrega.

## Comparação na cena
1. `BSL_CV_PINTURA=1 node tests/cidade-estrutura-arte.cjs /copia/db35170 tinta-antes`
2. `BSL_CV_PINTURA=1 node tests/cidade-estrutura-arte.cjs . tinta-depois`
3. `node tests/cidade-viva-pintura-compara.cjs tests/artifacts/tinta-antes.json tests/artifacts/tinta-depois.json`

A comparação carrega o próprio jogo em Chromium com semente 20261207, iluminação seca às 13h, 1000×720. Renderiza frente, oblíqua e rua em Vila/São Bento e a casa de repintura da Ladeira em Porto. Verifica os atlas, diferenças de quadro, chamadas de desenho, geometria amostral, hash dos 1.993 colisores e estado inicialmente vazio do save. O antigo quadro de Porto não é controle de imagem: a Ladeira e casas de rua de Porto reaproveitam os mesmos materiais. O teste confere separadamente aparência e geometria observadas nessa região.

Próxima etapa AR2: inventariar casas nomeadas e materiais de uso único que ficaram de fora, sem misturar com torres, interiores ou materiais de piso. Aplicar primeiro à próxima família externa relevante e repetir controles. Ainda faltam validação com câmera em movimento, outros horários/clima e medição nativa de FPS; não é aprovação visual do mapa inteiro.

## AR1b · Traços claros de reboco
Referência visual confirmada pelo diretor em 08/12: os risquinhos claros e curtos na parede rosa da Padaria São Bento, com um pixel de sombra logo abaixo. Reusa o mesmo desenho para as paredes pintadas de Vila e da Ladeira, variando a posição levemente entre as cores, fora de janelas, grades e rodapé. O material colonial da referência permanece exatamente como estava; não toca tijolo aparente. Diferença pequena e deliberada: não são rachaduras largas nem repetição de um padrão de tijolo.

Para comparar, gere as capturas com `BSL_CV_PINTURA=1` usando a base `8938d5c` e esta versão. Passe os dois JSONs a `tests/cidade-viva-pintura-compara.cjs` com `--tracos`: a amostra da Padaria precisa permanecer idêntica, enquanto Vila e Ladeira mudam só no material; geometria amostral, chamadas de desenho e 1.993 colisores permanecem.

## AR2 · Casa 12 (Dona Marta)
Inventário inicial:
- Vila Aurora: Marta tem geometria própria e usa `w_white` tingido; a porta/placa da Dona Lúcia é montada sobre a fileira comum, então primeiro verificar esse lote no jogo, não criar outra fachada.
- São Bento: casa do Samuel usa adobe próprio; preservar a identidade do material, não converter todo adobe em parede pintada. A sede da fazenda usa o casario colonial já tratado.
- Porto: casarões da Ladeira e casas do construtor de ruas herdam a paleta nova. A casa narrativa no centro usa materiais do construtor de lojas e prédios; tratar separadamente, sem alterar a aparência de todos os estabelecimentos.

Primeira aplicação exclusiva na Casa 12. Paredes externas com reboco ocre envelhecido, riscos discretos e textura sem janela desenhada: a porta, a garagem e as grades já são peças tridimensionais. Mantidos barrado, telhado, interior, oitões, colisores e dimensões da branch de origem. Reaproveita a lógica de reboco sem alterar `w_white` global. O tamanho estrutural aprovado da casa continua em sua branch; não o revertemos nem o integramos nessa entrega de arte.

Reprodução: `node tests/cidade-viva-pintura-marta.cjs /copia/8b4669f ar2-marta-antes`, `node tests/cidade-viva-pintura-marta.cjs . ar2-marta-depois`, `node tests/cidade-viva-pintura-marta-compara.cjs tests/artifacts/ar2-marta-antes tests/artifacts/ar2-marta-depois`. Compara quatro vistas e a geometria/UV reais da casca, as chamadas com figurantes e carros ocultos só nas capturas, os colisores completos, acesso a pé/garagem, início da entrada da missão 2 e restauração de um save isolado. Em uma comparação anterior, figurantes e carros não congelados variaram entre as cópias; as chamadas desse quadro não podem isolar custo da fachada. Nenhum teste de FPS ou de toda a missão. O runtime mantém figurantes e tráfego.

Resultado: duas comparações aprovadas. Na branch de arte, os 1.993 colisores e as chamadas 261/288/332/296 coincidiram. Em cópia descartável da estrutura atual, apliquei somente a troca de acabamento e seu gerador de material: os 2.011 colisores e as chamadas 206/237/278/245 coincidiram. Em ambas, os quatro ângulos mudaram, nenhum erro de página, entrada/garagem e save aprovados. A segunda comparação não é merge das branches e não substitui teste de desempenho.

## AR3 · Apê do Lucas, Porto Dourado
O prédio do ponto de partida usa o mesmo construtor de lojas e pontos da cidade. Só as quatro faces verticais do térreo da propriedade do Lucas recebem o reboco ocre repintado, com emenda e riscos curtos. Mantemos pedra dos outros pontos, cobertura, pavimento superior, placa, janela, caixa de correio, geometria, UV, colisores e interior. Não se troca o atlas de torres `FACADES[5]` globalmente. Teste localizado em três vistas estáticas dentro do jogo, mantendo os figurantes e carros. O material agora é aplicado ao fim da inicialização, depois que a cidade e a população são geradas; o ensaio também compara suas posições e tipos iniciais. A sessão também entra pela interação original, sai e restaura um save descartável. Nenhuma medida de FPS nem aceite estendido a outras construções.

Reprodução: `node tests/cidade-viva-pintura-ape.cjs /copia/927307c ar3-ape-base`, `node tests/cidade-viva-pintura-ape.cjs . ar3-ape-depois`, `node tests/cidade-viva-pintura-ape-compara.cjs tests/artifacts/ar3-ape-base tests/artifacts/ar3-ape-depois`.

Resultado: atlas do térreo 16×16 → 64×64, 13 lotes vizinhos com as mesmas fichas, 1.993 colisores iguais, 162 pedestres e 57 veículos com os mesmos estados iniciais amostrados. Chamadas idênticas nos três quadros (5069/5117/604), entrada/saída e retorno do save iguais. A placa parcialmente cortada pela marquise e o desfoque do pavimento superior já existiam na base; ficam em fila própria, sem trocar o prédio inteiro para corrigir a pintura.

## AR4 · Casa 7, Vila Aurora: arte herdada e encaixe visual

Base `6c843379af4c0a0beadc719ddcf27b884bf3d09b`, branch `ai/dot/arte-casario-piloto`. Objetivo: verificar a casa da Dona Lúcia sem duplicar o volume nem mexer no gatilho narrativo. Vistoria sem alteração de runtime, geometria, missão ou dados. Nenhum merge.

- No mapa padrão a Casa 7 ocupa envelope 8×12, um pavimento, e usa a fachada rosa compartilhada de 64×64 (filtro nearest). Os 12 raios de amostra atingem esse material logo atrás dos planos da porta (0,03 u) e placa (0,05 u). Cinco pontos da aproximação da porta estão livres com raio 0,35.
- O render mostra um defeito visual preexistente: a porta cobre parte da janela pintada no atlas. Não é falta de reboco, colisão ou de uma segunda casa. A alternativa de mover somente a porta visual a afastaria do gatilho fixo. Para corrigir, separar a face frontal desse lote ou compor um atlas próprio, preservando o gatilho e as posições de placa/NPC. Não alterar todas as fachadas por causa dessa janela.
- Chromium/Three: seeds 20261207 e 20261208 na geração padrão, e uma variante sintética com RNG regional 20261208 (lote 6×12, três pisos, mas 12/12 amostras ainda apoiadas). Regra da porta conferida em 5 estados: antes da missão, 12h59 aproximado (12,99), 13h, 19,99 e 20h. Zero gravações de save e erros JS nos ensaios. Isso não testa a missão inteira nem a entrada por teclado ou o FPS.
- Reproduzir: `BROWSER_PATH=/caminho/chromium BSL_CV_OUT=./artifacts node tests/cidade-viva-vila-lucia.cjs`. A saída inclui JSON e foto real; `BSL_CV_SEED` troca o seed geral, `BSL_CV_VILA_SEED` força só um cenário de diagnóstico em memória.

## AR4b · Ajuste da janela da Casa 7

Base `6f473d1eb3c002e39420c716ee8bbc8138d289e9`, branch `ai/dot/arte-casario-piloto`. Sem merge. A janela pintada atrás da porta foi deslocada no próprio atlas, sem criar um material especial, decal ou malha adicional. A fase horizontal muda só na face da rua da Casa 7, no lote que contém sua entrada existente; conserva pelo menos uma janela inteira e evita terminar janela na quina ou no vão. Se a implantação não der espaço para uma fase segura, mantém o UV original. Alternativas descartadas: mover a porta desalinharia o gatilho e retocar o atlas compartilhado atingiria vizinhos.

- Em Chromium/Three, o mapa padrão passou de 76 pontos de sobreposição para zero, conservando duas janelas inteiras. Na variante sintética regional, 75 para zero, com uma janela inteira. Mesmas chamadas de desenho no enquadramento, 82/82 e 81/81, respectivamente; nenhuma mudança de posições de vértices, colisores, distribuição inicial de pedestres ou veículos na sonda. Só um batch tem UV diferente; amostra da fachada vizinha preservada.
- Tecla E testada com etapa posterior da Dona Lúcia: fechada às 12h, abre às 15h, entra e retorna a (-92, 6026,6), sem gravação de save. A caixa de colisão e a regra da missão continuam intactas. Não foi reencenada toda a missão nem medida taxa de quadros nativa.
- Arquivos: `js/maps.js`, versão em `index.html`, `tests/cidade-viva-vila-lucia-janela.cjs` e esta ficha. Execute o teste duas vezes, passando checkout base e checkout candidato como argumento, além de rótulos diferentes. Compare os JSON com `node tests/cidade-viva-vila-lucia-janela.cjs --compara <base.json> <ajuste.json>`. Repita com `BSL_CV_VILA_SEED=20261208` para a variante. Fotos comparativas saem junto aos JSON.
