# Cidade Viva · matriz de validação do Marco 0

Atualizada em 09/12/2026 às 11h de Fortaleza. Base do último recorte: `317e302`, branch `ai/dot/cidade-estrutura-marco-0`. [Evidências e comandos](CIDADE_VIVA_MARCO0.md) · [Escala e interiores](CIDADE_VIVA_ESCALA_INTERIORES.md) · [Issue #18](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18).

**Estado: auditoria em andamento.** “Verificado” vale só para o local e o cenário indicados. Não equivale a aprovação de cidade inteira, de acabamento ou de integração. A prioridade continua sendo o comparativo do trânsito na JJ quando conectada e ociosa.

| Local | Verificado no recorte | Lacuna que ainda muda a decisão | Referência |
| --- | --- | --- | --- |
| Porto Dourado, lotes centrais | 40 caixas reais; 13 recuos; zero invasões nas amostras de volume projetado e colisor lógico. O controle sem recuo detectou quatro interferências. | Toldos, soleiras e acessos; rodoviária, mansão e demais caminhos de geração não entram nesse total. Não mexer no traçado com base apenas na contraprova. | CV0-P1 · `207093d` · [sonda](tests/cidade-viva-porto-lotes.cjs) |
| Porto Dourado, Beira-Mar | Sete torres; caixa, fachada e cornija fora da pista na amostragem. A face projetada usa parte da calçada; percurso contínuo em grade, com trecho apertado em z≈246,7. | CV0-P3 atribuiu o gargalo ao painel lateral e ao pilar do abrigo da Linha 230. Sem mudança; uma variante futura do abrigo exige ensaio de embarque, fila e circulação. | CV0-P2 · `dc487a0` · [sonda](tests/cidade-viva-beira-torres.cjs) |
| Porto Dourado, quatro toldos comerciais | A Navalha foi recuada de 1,80 para 1,45 u; as quatro coberturas e sanefas passaram na amostragem em duas sementes. Prompt, outros toldos e colisores preservados. | Não mede circulação ou colisão dinâmica. Não reproduzir o recuo por padrão nas outras lojas. | CV0-P4/P5 · `fd57305` · [sonda](tests/cidade-viva-porto-toldos.cjs) |
| Porto Dourado, Rodoviária e parada da orla | Cinco percursos a pé passaram. O recorte do raio da oferta principal (2,60 → 1,80 u) manteve o prompt fora da pista amostrada; a chegada na orla e o outro ponto continuam iguais. | Compra, viagem e circulação dinâmica não testadas; os dois pontos têm papéis distintos. | CV0-P6/P7 · `0f00429` · [sonda](tests/cidade-viva-porto-rodoviaria.cjs) |
| Porto Dourado, Mansão do Barão | Caminhos, envelope e transições de porta sob condição sintética passaram. Não houve ajuste no imóvel. | Não valida a missão completa nem abre a porta fora da condição prevista. | CV0-P8 · `91e167c` · [sonda](tests/cidade-viva-porto-mansao.cjs) |
| Porto Dourado, Praça dos Navegantes | Grafo e três percursos internos preservados. Duas de quatro entradas centrais esbarram na base do semáforo; as quatro chegam pela zebra avançando a 0,75 u do centro. | Desvio geométrico testado sem tráfego em movimento; não certifica acessibilidade, semáforo ou travessia de NPCs. | CV0-P9/P10 · [interior](tests/cidade-viva-porto-praca.cjs) · [travessia](tests/cidade-viva-porto-travessia.cjs) |
| Vila Aurora, fileira sul | 13 casas originais e 14 em semente alternativa, fachadas nos raios e na captura, sem pontos na pista. Margem contínua em cada lado do cruzamento. | Travessia e acesso individual; uma casa modelo com divisões e entrada real exige lote e teste próprios. Não aplicar recuo genérico às casas existentes. | CV0-V1 · `011f398` · [sonda](tests/cidade-viva-vila-sul.cjs) |
| Vila Aurora, piloto residencial comum | Lote térreo de 6 × 8 u na fileira sul; prévia opt-in com planta de 5,5 × 7,5 u e oito destinos, tecla E entra e volta ao mesmo ponto fora da pista, save reabre sem flag. Dois ângulos de câmera no quarto deixaram de atravessar a divisória, em duas sementes; HUD de entrada e saída conferido. | Uma casa com passagem por transição; margem lateral não é corredor. Sem validação de órbita completa, arte final, uso por NPC ou desempenho. | CV0-V2a/b/c · [ficha](CIDADE_VIVA_VILA_PILOTO.md) |
| Vila Aurora, lote vizinho a leste | Lote 7 × 9 u a x109,887/z6028. Lucas se aproxima pelos dois lados sem entrar na pista; de leste a reta trava no poste x112, e o desvio pelo lado da fachada passa. | Folga da passagem junto ao poste é marginal para raios maiores. Sem porta, rampa, interior novo ou autorização para mover o poste; preservar a faixa livre. | CV0-V3 · [sonda](tests/cidade-viva-vila-acesso.cjs) |
| Vila Aurora, lote oeste | No lote 8 × 10 a x−80,481/z6028, o poste bloqueia a soleira central se repetirmos a fórmula do piloto. Lucas chega pelo passeio junto à fachada e pelo acesso deslocado 1 u para oeste. | Não clonar a porta central. Manter poste, pista e desvio; a nova posição não é um acesso implantado. | CV0-V4 · [sonda](tests/cidade-viva-vila-acesso-oeste.cjs) |
| Vila Aurora, Dona Marta | Casca de 14,4 × 11,4 × 4,2 u comporta planta de 14 × 11 × 3,8 u; um colisor alterado. Porta, garagem, handoff da missão 2 e save sintético foram exercitados. | Interior separado; não promete continuidade física pela casca, alinhamento individual de janelas, NPCs usando a casa ou revisão de campanha completa. | CV0-E2 · `550b22f` · [sonda](tests/cidade-viva-marta.cjs) |
| Vila Aurora, interior da Dona Marta | Divisória da cozinha e bancada; dez destinos ligados, quatro passagens caminhadas, uma caixa interna nova. Porta, garagem, três coordenadas de cena e save comparados. | Duas sementes em Chromium; não valida o conjunto da missão, FPS ou uso novo dos móveis. Exterior e arte em recortes separados. | CV0-E5 · [ficha](CIDADE_VIVA_MARTA_INTERIOR.md) |
| São Bento e Vila Aurora, casario agrupado | Paredes invisíveis restauradas nas amostras sem mover vértices de mundo ou colisores. Controle de Porto idêntico no quadro comparado. | Não cobre todas as vistas de todas as construções; inspeção de fachadas ausentes deve distinguir malha ausente de erro de projeção. | CV0-S2 · `269c492` |
| São Bento, Matriz e coreto | Lucas sobe e desce três degraus reais no pórtico. As rotas laterais e a praça continuam livres; a parede e o coreto bloqueiam os controles. | Porta segue decorativa. Recorte só a pé; sem certificar NPCs, veículos, acessibilidade ou desempenho. | CV0-S4/S5 · [sonda](tests/cidade-viva-sertao-matriz.cjs) |
| São Bento, Padaria | Lucas se aproxima dos dois lados sem pisar na via; a parede bloqueia a reta. | Faixa livre estreita: raio 0,50 u não passa na grade. Não instalar objetos ou porta sem uma nova prova. | CV0-S3 · [sonda](tests/cidade-viva-sertao-padaria.cjs) |
| São Bento, Bar do Sertão | Prédio completo com salão/anexo e acesso, mais bancada/pia/banheiro preparados. Lucas e um morador usam o mesmo assento na prévia `?cv-bar=assento`, com teste de espera, recuo e retorno. | Não ligado por padrão; não é rotina geral dos NPCs. Outros objetos ainda não têm uso validado. Não confundir apreciação do visual com autorização de merge. | CV0-E1/E3 · `711280d`, `b0ad38d` · [sonda](tests/cidade-viva-bar-npc.cjs) |
| São Bento, casa do Samuel | Casca 9,4 × 11,4 u; saindo pela porta, Lucas pisa fora da via em x−119,8/z−41,5. Caminhada e reentrada por z−45,5, âncoras, orientação e gatilhos 20/22 passaram. | Entrada pelo lado z−34,5 e respawn regional seguem com amostras em pista. Sem garantia com tráfego em movimento ou cena completa. | CV0-E4/E4s · [casca](tests/cidade-viva-samuel-auditoria.cjs) · [saída real](tests/cidade-viva-samuel-saida.cjs) |

## Critérios para o próximo piloto

1. Começar por um local e registrar quem é dono das malhas, colisores, trecho viário e gatilhos. Reproduzir antes de alterar. Mostrar corpo, laterais, fundos e entrada no mundo em escala com Lucas (2,07 u em pose neutra).
2. Medir separadamente pista, terra/calçada visual, projeção de beiral, colisor e passagem. Testar direção manual ou pedestre quando o ajuste puder tocá-los. Nunca remover colisores só para ganhar espaço no teste.
3. Alterar só a parte que causou o problema e verificar os ocupantes vizinhos. Em lugares da história, preservar posição de chegada, gatilhos, saída e save; teste de gatilho isolado não certifica a missão inteira.
4. Qualquer ajuste que altere uma via, parada ou envelope de trânsito exige regressão descartável com a candidata congelada (chuva e seco incluídos), sem mudar seus refs. Não declarar desempenho com base em draw calls ou SwiftShader. Integração de Cidade Viva e arte exige revisão e autorização separadas.

## Fila operacional

| Prioridade e condição | Recorte acionável | Aceite e limites |
| --- | --- | --- |
| 1 · JJ conectada e ociosa | A/B nativo, Vila Aurora no seco; depois Vila com chuva e São Bento seco/chuva. Porto seco e chuvoso já medidos (2/6). | Candidata `3750314` sem Cidade Viva; GPU real e posse/devolução do controlador verificadas. Main `b80c7f1` continua sujeita aos critérios de liberação do Marco 9. |
| 2 · JJ indisponível | Medir o respawn regional de São Bento separadamente da porta e identificar os fluxos que o usam. | Diagnóstico primeiro: não substituir por destino da porta, nem deslocar chegada ou história sem contraprova dedicada. Saída local de Samuel validada em CV0-E4s. |
| Dependente · espaço junto ao abrigo da Linha 230 | Preservar o abrigo atual; o estreitamento está localizado, mas não tem variante aprovada. | Qualquer variante exige preservar embarque, fila e espaço do ônibus e validar na candidata descartável, seco e chuva. Não mexer por conta de uma amostra isolada. |
| Dependente · novo interior na fileira de Vila | Usar as provas CV0-V3–V5 para escolher a entrada antes de modelar. | O desvio existente fica; não clonar a porta central perto do poste nem tratar a margem lateral como corredor. Não repetir sondas sem alteração. |
| Em separado · arte e Studio Control | Manter o piloto de materiais como referência, e usar o GitHub como registro compartilhado. | Sem aplicar automaticamente ao mapa, sem misturar com Marco 9 e sem duplicar o [Studio Control #1](https://github.com/jjlosmak/Brasil-Sem-Lei-Studio/pull/1). Aprovação visual não substitui a funcional. |

As evidências abaixo são históricas e retêm base, medidas, contraprova e comandos. Use a tabela inicial para o estado atual de cada recorte. Não repetir um ensaio já documentado sem alteração relevante ou nova pergunta verificável.

## CV0-V3 · acesso do lote leste do piloto

Base `8ac2364`. **Objetivo:** medir o acesso ao lote seguinte, que tem dois andares e envelope 7 × 9 u, sem repetir o interior do piloto de x102,867. Centro da fachada x109,886901/z6028. O passeio na entrada não oferece interação de casa nova nem a da Dona Marta. Nenhuma geometria, tráfego, save, NPC ou interface em runtime foi alterada.

- **Oeste:** marcha a z6026,95 chega à frente do lote (x109,97). **Leste:** a mesma linha reta a partir de x113,3 para em x112,55, antes do poste. Passando pelo lado da fachada, a z6027,49, chega a x109,90; do eixo central é possível aproximar da face até z6027,43. Zero quadros com cápsula de raio .35 em pista ou sobreposição a obstáculo nas três passadas válidas.
- **Folga e contraprova:** grade de 0,025 u e 16 pontos na borda da cápsula para a via lógica. No eixo x112, a faixa alcançável pelo raio .35 é z6027,35–6027,625; com .45 tem três amostras, .50 tem **uma** (não é folga robusta), .55 não conecta pelo leste. É uma sonda geométrica, não uma certificação de acessibilidade, multidão ou circulação com clima/tráfego ativo.
- **Decisão:** não deslocar o poste para resolver uma reta que não precisa ser forçada. Preservar o desvio em qualquer desenho de porta/degrau; medir de novo se mudar o mobiliário urbano. Duas sementes gerais concordam; implantação regional alternativa não tem o lote exato. Sem erros de página ou gravação de save. Somente sonda e matriz, sem merge na main ou na candidata.

Reproduzir: `node tests/cidade-viva-vila-acesso.cjs` com Chromium do projeto; `BSL_CV_SEED=20261208` repete a geração geral e `BSL_CV_VILA_SEED=20261208` testa a ausência do lote escolhido na alternativa regional.


## CV0-V4 · o posto de luz que ocupa o centro do acesso no oeste

Base `260bb75`; lote de dois andares x−80,480820, fachada z6028, caixa 8 × 10 u. A posição copiada do piloto (x do centro, z6026,95) está fora da pista, mas a cápsula de raio .35 toca o colisor do poste em x−80 (caixa x−80,2…−79,8 e z6026,6…6027).

- **Prova:** com o controlador de Lucas, a reta vinda de leste parou em x−79,45. Junto à parede, em z6027,49, Lucas passou até x−80,62. Pelo oeste, chegou a x−81,564; no eixo deslocado 1 u para oeste, W aproximou até z6027,4316. Zero quadros na pista ou dentro de obstáculos nas passadas válidas. Nove posições por faixa: no centro deslocado para z6027,49, .35 e .45 passam; .55 não passa ali (limite da parede). Não garante circulação para todos os raios ou no restante da fileira.
- **Decisão:** se este lote for promovido a visitável, preferir estudar a entrada deslocada 1 u para oeste e provar o acesso contínuo, em vez de copiar a ancoragem central do piloto ou mover o poste. Não criar porta/interior aqui nesta rodada. Sonda e matriz apenas.
- **Controles:** duas sementes gerais iguais; a implantação alternativa não tem este lote exato. Sem erro/armazenamento. `node tests/cidade-viva-vila-acesso-oeste.cjs`; `BSL_CV_SEED=20261208` e `BSL_CV_VILA_SEED=20261208` para as contraprovas. Nenhuma alteração de runtime, main ou candidata.

## CV0-V5 · comparação de acesso sob o mesmo critério

Base `8186309`. Objetivo: escolher uma regra de implantação reutilizável sem mover obstáculos nem duplicar um interior. Apliquei a mesma janela de 8 × 1,95 u, passo 0,025, conectividade ortogonal e 16 amostras de borda contra a pista aos lotes de CV0-V3 e CV0-V4. Colisores comparados no mundo renderizado: cada janela contém só a própria fachada e um poste com a mesma seção XZ 0,4 × 0,4. Nos dois casos, a face do poste termina em z6027, e a parede começa em z6028. A diferença é longitudinal: poste x112 fica 2,113 u do centro leste; poste x−80 fica 0,481 u do centro oeste.

| Raio da sonda | Amostras comunicantes no eixo do poste, em cada lote |
| --- | --- |
| .35 | 12, z6027,350–6027,625 |
| .45 | 3, z6027,475–6027,525 |
| .50 | 1, z6027,500; contato no limite, sem margem útil |
| .55 | 0, a travessia pelo lado leste não conecta |

Critério de projeto: primeiro medir se entrada/saída está livre fora da pista; depois verificar a ligação ao passeio nos dois sentidos e uma amostra com margem antes de promover o acesso. Mesmo desvio perto da fachada nos dois casos, mas o eixo central só é válido no leste. No oeste, o teste parte do eixo 1 u deslocado a oeste. Uma amostra em .50 não aprova alargamento nem serve como requisito de acessibilidade. Os passos reais com Lucas continuam sendo os de V3/V4, não uma aprovação de NPCs, tráfego, chuva ou entrada instalada.

Reprodução: `node tests/cidade-viva-vila-acesso-comparacao.cjs` no Chromium; duas sementes gerais (20261207/20261208) retornam as mesmas caixas e passagens, e `BSL_CV_VILA_SEED=20261208` retorna ambos os lotes exatos ausentes. Zero erros de página ou chaves de saves. Apenas sonda e matriz: sem alterar ruas, colisores, portas, NPCs, main ou candidata. Próximo recorte de Vila deve usar um obstáculo diferente; evitar nova repetição destes dois postes sem mudança de geometria.

## CV0-P4 · toldos reais de quatro fachadas comerciais de Porto

Base `59431b5`. O recorte CV0-P1 aprovou as caixas de edifícios no cenário amostrado, não as extensões de fachada. A prova nova mede os objetos reais de cobertura e sanefa de quatro lojas comerciais, com a matriz rígida usada na renderização, inversão ao plano em que a pista é consultada, grade de até 0,13 u e altura em relação ao chão. As oito peças somam 24.228 amostras por semente (limites superior/inferior; não equivalem a quantidade de triângulos ou área invadida). A instrumentação vigora só no servidor descartável do teste.

| Loja | Projeção da cobertura/sanefa atinge pista? | Posição padrão: disco de raio .35 e prompt |
| --- | --- | --- |
| Arsenal | 0 / 0 | Centro livre e fora da pista; mostra entrada |
| Barbearia Navalha | 8 / 16 amostras | Centro livre e fora da pista; mostra entrada |
| Bloco Wear | 0 / 0 | Centro livre e fora da pista; mostra entrada |
| Mercadinho 24H | 0 / 0 | Centro livre e fora da pista; mostra entrada |

Na Barbearia Navalha, testemunha da sanefa em x10,29873 / z−76,18272; menor altura amostrada das sanefas 2,93319 u. Isso é sobreposição em planta, não colisão comprovada com veículos ou pedestres. Nas quatro lojas, a sondagem posiciona Lucas para consultar o prompt, não percorre o acesso nem abre menu/interior. As duas sementes gerais reproduzem as mesmas caixas, amostras e pontos.

Decisão: preservar volume, entrada e calçada. Em um recorte posterior, comparar variante local da projeção da Barbearia com a atual; o envelope do lote considera 1,1 u no caso comercial, mas a peça listrada tem projeção nominal 1,8 u e sanefa em 1,82 u. Não reduzir globalmente toldos nem empurrar o prédio. Antes de propor ajuste, verificar alinhamento visual, altura, colisor e retorno da entrada; a candidata de trânsito e a main seguem intactas.

Reproduzir: `node tests/cidade-viva-porto-toldos.cjs`; use `BSL_CV_SEED=20261208` para a repetição. Coloque `BSL_CV_EXPECT_NO_ROAD=1` para o critério estrito, que deve reprovar a linha de base até corrigir a projeção. Sonda e matriz apenas; não houve alteração de runtime, save ou medição de FPS.

## CV0-P5 · toldo da Barbearia Navalha volta para dentro do passeio

Base `20b017c`. Ajuste apenas na projeção do conjunto, compartilhada por cobertura, sanefa e braços. A profundidade pode ser configurada por lote no cadastro, sem exceção por nome no renderizador; o padrão das outras lojas continua em 1,8 u. Preferi o toldo inteiro menos saliente a recortar uma ponta ou deslocar o edifício, a porta ou a pista. Listras, largura, inclinação e fixação à fachada permanecem.

Na comparação inicial, 1,75 / 1,70 / 1,65 u ainda produziram 6/12, 4/8 e 2/4 amostras na pista (cobertura/sanefa). Com 1,60 u a grade direta passou. Com 1,55 e 1,50 u, o teste de margem ao deslocar virtualmente as amostras 0,10 u para norte ainda encontrou pontos na pista. **1,45 u** passou em toda a grade amostrada e na prova de margem, em ambas as sementes (20261207 e 20261208, 23.322 amostras totais por semente). Menor altura da sanefa: 3,04146 u no ajuste, contra 2,93319 u na base. A margem é uma sonda na direção de projeção do toldo, não uma distância geométrica contínua certificada.

Reprodução: `BSL_CV_EXPECT_NO_ROAD=1 BSL_CV_EXPECT_NAVALHA_MARGIN=1 node tests/cidade-viva-porto-toldos.cjs`. Repetir com `BSL_CV_SEED=20261208`. A saída inclui hash de colisores, lotes comerciais, pontos de interesse e âncoras; comparar contra a base da **mesma** semente (os estados variam entre sementes). Os hashes, as medições das outras três lojas e as quatro sondas de entrada com prompt foram idênticos em cada par. Zero erros de página e chaves novas de save. `BSL_CV_PICS=1` reproduz a vista comparativa de rua; montagem, letreiro e acesso permanecem coerentes. A prova de entrada consulta o prompt, não é caminhada ou compra. Não mede chuva, colisão dinâmica ou FPS.

Arquivos: `js/world.js`, a sonda e esta matriz. Sem alteração da main, da candidata Marco 9 ou da branch de arte; sem PR/merge. Próximo: A/B nativo na JJ quando ociosa; se indisponível, outro ponto concreto do inventário, sem repetir toldos sem alteração.

## CV0-P6 · Acesso de pedestres à Rodoviária de Porto e ao ponto da orla

Base `fd57305`. A sonda anda com `updatePlayer(1/60)`, usando W e orientação de câmera, a partir de posições iniciais conhecidas. Na Rodoviária principal, chegaram ao ponto de passagem pelo oeste, pelo leste, do passeio ao saguão e de volta. Na orla, caminhar da posição ativa de chegada até o segundo ponto de viagens também chegou. Os cinco percursos não tiveram quadro sobreposto a caixa ou pista (sonda circular raio .35). A segunda semente de JS reproduziu as âncoras e os cinco percursos; nenhuma modificação de colisores, destinos ou saves e zero erros de página.

O marcador da Rodoviária fica em `(-112,95.6)`; o centro de venda `(-112,94.4)`, raio 2,6. Ambos estão em espaço livre. **O prompt alcança a pista:** no eixo da entrada, em z=92,15 o disco alcança a via, e em z=91,90 o centro já está na pista e ainda oferece a passagem. Em z=91,65 o centro continua na pista mas o prompt desaparece. Não houve colisão observada. A evidência indica sobreposição da área de interação, não que o acesso regular obrigue a caminhar na rua.

O ponto de chegada a pé ativo é `(153.5,-17)`, perto do ponto da orla `(152.5,-20)`, não a Rodoviária principal (~288,39 u entre chegada e marcador). `addRodoviaria` configura um primeiro destino, e `buildPortoTravel` configura o usado ao final; a sonda lê a configuração já montada. Não presumir que o desenho de duas paradas seja erro narrativo. Não executei compra, cena de viagem, circulação dinâmica ou FPS neste recorte.

Reprodução: `node tests/cidade-viva-porto-rodoviaria.cjs`, repetir com `BSL_CV_SEED=20261208`. O critério adicional `BSL_CV_EXPECT_NO_ROAD_PROMPT=1` reprova como esperado na base. Próxima hipótese, se a JJ indisponível: recortar só a área de interação da rodoviária para não oferecer a opção na pista, com teste dos mesmos acessos, preservando os dois pontos e o destino ativo. Sonda e matriz somente. Main/candidata/arte sem mudanças.

### CV0-P7 · oferta de passagem só na calçada

- **Objetivo e base:** retirar a oferta de passagem junto à Rodoviária de Porto da área ocupada pela pista, preservando a chegada e a segunda parada. Base `e74bb15`, contraprova CV0-P6.
- **Escolha:** raio local de 2,60 para 1,80 u. A entrada, o marcador a 1,20 u, a rua, o cadastro de chegada e o destino da passagem não mudam. Uma regra global de pista ou um deslocamento de parada criariam regressões em outros acessos sem necessidade.
- **Evidência:** duas sementes (20261207 e 20261208) em Chromium. Em cada uma, 11.881 posições na janela de 5,40 × 5,40 u, passo de 0,05 u; consulta ao prompt real, corpo de raio 0,35 u com 16 amostras de perímetro. A base oferecia a passagem em 447 posições com contato de pista; a revisão, em zero, mesmo com raio virtual de 0,40 u (base: 510). O prompt ainda apareceu em 4.053 posições por semente. Os cinco percursos a pé e o prompt na entrada e na parada costeira passaram. Assinatura de colisores, marcadores, chegadas e rotas (ignorando só o raio local em exame) idêntica antes/depois. Sem alteração do save sintético ou erros de página.
- **Arquivos:** `js/porto.js`, `index.html` (versão de cache), `tests/cidade-viva-porto-rodoviaria.cjs` e esta matriz. Repetir `node tests/cidade-viva-porto-rodoviaria.cjs` com ambas as sementes; `BSL_CV_EXPECT_NO_ROAD_PROMPT=0` serve só para colher a contraprova na versão anterior. A grade é evidência amostral, não uma prova contínua; este teste não comprou passagem, não mediu FPS e não avaliou tráfego dinâmico.
- **Liberação e próximo passo:** checkpoint só da branch estrutural; main, candidata de trânsito e arte preservadas. A/B nativo de Vila Aurora no seco continua prioritário quando a JJ estiver conectada e ociosa.

### CV0-P8 · Mansão do Barão: pista, acesso e retorno

- **Base e escopo:** `0f00429`. Construtor próprio `addMansion` em `js/world.js`, fora do inventário de lotes comuns. Conferi só o envelope e o acesso atual, sem alterar a campanha.
- **Envelope:** duas sementes (20261207/08), Chromium. Zero interseções amostradas com a pista: 9.251 pontos nos 19 colisores do entorno, incluindo sebes, pórtico, chafariz, casca e outros objetos do lote; 13.076 pontos nas projeções da casca, cornija e pórtico ancorados. Passo máximo 0,25 u. Controle na rua encontrou pista em 153 de 153 pontos.
- **Acesso:** Lucas alcançou o portão pelos dois lados, caminhou até a porta e voltou, sem cruzar pista ou colisor. A rota de controle pela sebe parou no obstáculo. O alvo de chegada coincide com a porta (112;105,8). Sem missão, o prompt é de portão trancado; com estado sintético habilitando a porta, os callbacks reais entram e saem, retornando à mesma coordenada, sem erro ou chaves de save.
- **Decisão:** manter a construção e o acesso como estão; não há evidência que justifique abrir a sebe ou deslocar o alvo. Só sonda e matriz. Repetir `node tests/cidade-viva-porto-mansao.cjs` com as duas sementes. Não cobre envelope contínuo, missão completa, tráfego dinâmico, FPS ou outros imóveis.

### CV0-P9 · Praça dos Navegantes: área a pé e ligação viária

- **Base e objetivo:** `91e167c`. Ao contrário dos lotes e acessos privados, a praça ocupa um trecho que já foi configurado como fechado no traçado de Porto. Conferi se o piso da praça fica fora da pista lógica e se a separação ainda funciona no grafo rodoviário de Porto; não alterei o traçado.
- **Pista e grafo:** 14.896 amostras do corpo (raio 0,35 u) no interior, duas sementes em Chromium, zero classificações como pista por semente. Os controles nas duas ruas de ponta são pista. A ligação direta entre `(-28,28)` e `(-28,84)` está ausente nos dois sentidos; a ligação vizinha oeste na primeira ponta permanece nos dois sentidos.
- **Percursos:** norte–sul e sul–norte pelo vão x≈−28,675, e percurso transversal dentro da praça, todos com `updatePlayer(1/60)`, sem amostra em pista ou sobreposição com colisor. A reta de controle contra um balizador não passou. Cada fileira existente tem 10 balizadores e 9 vãos internos de 1,19 u. A sonda começa dentro do piso da praça, não no lado oposto da rua.
- **Decisão:** preservar piso, balizadores e grafo. `node tests/cidade-viva-porto-praca.cjs` com sementes 20261207 e 20261208. Escopo: geometria amostrada, caminhada e conectividade do grafo estático. Não testa travessia desde a calçada oposta, entrada de carros manuais, GPS/lane pilot em movimento, NPCs, FPS ou acessibilidade geral. Só sonda e matriz, sem alterações de runtime.

### CV0-S3 · faixa de aproximação da Padaria São Bento

- **Base:** `a9673c8`; placa em x−41, colisor da casca x−44,75…−37,25 e fachada em z local 6. A restauração visual CV0-S2 não aprovava acesso.
- **Caminhada:** em duas sementes (20261207/08), Lucas chegou diante da placa vindo de x−48 e de x−34, em z local 5,50. Foram 96 quadros em cada caminho com o controlador real, zero sobreposição com pista ou colisor. A reta para dentro parou em z local 5,65. Sem prompt no ponto sondado, como observado; não foi criada entrada.
- **Folga:** varredura de x−48 a −34 em passos de 0,05 u e z local 4,75…6,25 em passos de 0,025 u. Faixa que passa em todo o comprimento: 12 amostras para raio 0,35 (z 5,375…5,65), 4 para 0,45 (5,475…5,55), nenhuma para 0,50 ou 0,55. Controles na pista e na parede responderam. A grade não certifica passagem simultânea de pessoas, acessibilidade ou trânsito dinâmico.
- **Decisão:** não alargar a rua nem deslocar casario; manter a faixa livre de decoração e medir novamente se a padaria ganhar uma porta. Só sonda e matriz, sem runtime. Reproduzir `node tests/cidade-viva-sertao-padaria.cjs` e repetir com `BSL_CV_SEED=20261208`. Sem erros de página e sem chaves de save.

### CV0-S4 · checagem da escada da Matriz e do coreto

- **Base:** `216a54e`, São Bento. Duas sementes em Chromium. Lucas cruzou o lado sul da praça e chegou à frente da Matriz por oeste e leste sem invadir pista ou colisor. A reta de controle para o centro do coreto parou no colisor; a da fachada também.
- **Falha reproduzida:** raycast nas malhas visíveis retornou 0 u antes da escada e patamares de 0,30, 0,60 e 0,90 u em z local −55,20, −55,80 e −56,40. `groundY` retorna zero nesses pontos; na caminhada de 62 quadros, Lucas percorre a escada no nível zero, sem subir. É descompasso entre superfície visível e suporte do jogador, não um problema de travessia na rua nem evidência de que a Matriz deva virar interior interativo.
- **Decisão:** não alterar o piso global de São Bento usado por outros sistemas. Próximo recorte, se JJ indisponível: suporte localizado para pedestre com subida/descida, saída pelas laterais, parede e corpo íntegros, e prova de piso/rotas veiculares inalterados. Se a correção não preservar esses limites, manter só o diagnóstico. Não tocar na geometria da praça, na candidata de trânsito ou na main.
- **Reprodução:** `node tests/cidade-viva-sertao-matriz.cjs`; repetir com `BSL_CV_SEED=20261208`. O diagnóstico passa; `BSL_CV_EXPECT_MATRIZ_STAIR_SUPPORT=1` reprova na base pelo desnível. Só sonda e matriz, sem teste de NPCs, missões, tráfego dinâmico ou FPS.

### CV0-S5 · apoio a pé na escada da Matriz

- **Objetivo:** subir e descer os degraus visíveis sem alterar o piso usado por outros sistemas. Base `29289e9`, mesma Matriz de São Bento.
- **Escolha:** compartilhar medidas dos três volumes com uma consulta local a pé. O controlador dá um passo de no máximo 0,30 u, conserva a queda da lateral alta e não sobe instantaneamente pelo flanco do último degrau. Rejeitei elevar todo o piso de Sertão, adicionar colisor sólido a cada degrau ou abrir a porta; isso extrapolaria o problema. O suporte é por centro do jogador, na largura do degrau, e não é um sistema geral de escadas.
- **Arquivos:** `js/sertao.js` (medidas comuns e topo local), `js/main.js` (apoio no movimento a pé, após o retorno de veículo e storyMotion), `index.html` (versões de cache) e a sonda deste inventário. Não há movimento de construções ou alteração de `groundY`.
- **Prova:** Chromium, sementes 20261207/08. O raycast continua a 0,30/0,60/0,90 u. Subida e descida a 60 Hz percorreram as quatro alturas na ordem em 62 quadros cada, sem invadir pista, colisor ou perder apoio. O flanco alto bloqueia a entrada pelo chão; sair pelo lado cai em vez de teleportar. O salto no segundo degrau atinge 1,835 u e pousa a 0,60; praça, acessos, parede e coreto continuam respondendo. Comparação com a base usa a mesma sonda: ambas as bases reprovam o apoio estrito e têm a mesma impressão digital de colisores, portas e rota estática. Padaria retestada em ambas as sementes; banco do Bar do Sertão (sentar, levantar e caminhar) em 20261207.
- **Reprodução:** `BSL_CV_EXPECT_MATRIZ_STAIR_SUPPORT=1 node tests/cidade-viva-sertao-matriz.cjs`; repetir com `BSL_CV_SEED=20261208`. A mesma sonda recebe a raiz de uma cópia pré-correção como primeiro argumento. Escopo: caminhada e salto no pórtico, sem porta interativa, entrada de NPC, tráfego vivo, ensaio de campanha completa ou medição de FPS.

### CV0-P10 · travessias externas da Praça dos Navegantes

- **Objetivo e base:** a pé a partir da calçada oposta nos dois lados de cada ponta (ruas z=28 e z=84). Base `9961109`. Não validar travessia posicionado já dentro da praça.
- **Diagnóstico:** no eixo das quatro zebras de `markings()`, duas rotas chegam dentro da praça, e duas chegam à outra calçada mas param na base quadrada de 0,50 u de um semáforo. Os centros `(-37,5; 37,5)` e `(-18,5; 74,5)` coincidem com a zebra porque `trafficMasts()` e `markings()` recuam 1,5 u após a borda lógica do cruzamento. A sonda encontrou exatamente o colisor da base junto de cada parada, nenhum prop ou veículo próximo nessa posição.
- **Alternativa medida:** sair da calçada já a 0,75 u para fora do centro da zebra, atravessar e dobrar para a praça depois de passar o poste. As quatro entradas passaram em Chromium nas sementes 20261207 e 20261208. Cada travessia teve 219 quadros com o corpo tocando a pista, todos dentro do corredor de 2,60 u amostrado; as duas pernas posteriores ficaram fora da pista. Margem lateral analítica de 0,15 u entre raio do Lucas (0,35 u) e base do poste; 0,20 u até o limite transversal da zebra. Sem sobreposição com colisor.
- **Controles:** a reta no prolongamento da rua parte na pista e para no balizador; a reta 2,1 u fora do centro da zebra do oeste atravessa fora da marcação e é detectada. Não tratar “chega à calçada” como aprovação. CV0-P9 foi repetido em ambas as sementes sem regressão.
- **Decisão:** preservar semáforos, balizadores, faixas, grafo e todos os arquivos de runtime. Não deslocar poste ou zebra sem um teste de tráfego/pedestres. Este desvio geométrico não prova acessibilidade (raios maiores não foram testados), travessia controlada por sinal ou convivência com tráfego vivo. A sonda usa o envelope lógico da faixa e o movimento real, não certifica a legibilidade do piso projetado em todas as câmeras.
- **Reprodução:** `node tests/cidade-viva-porto-travessia.cjs`, repetir com `BSL_CV_SEED=20261208`. `BSL_CV_EXPECT_CENTER_CLEAR=1` exige as quatro centrais livres e reprova no cenário atual. Sem erro de página ou chave de save.

### CV0-E4a · chegada e retorno na casa de Samuel

- **Base:** `149fffc`. A sonda anterior (E4) compara a casca e testa as etapas de entrada; aqui mede-se pista e colisor durante a caminhada e após sair da casa. A caixa da faixa antiga desenhada mede x−149,5…−114,5 e z local −45…−35, mas não equivale à pista lógica de `trafficRoad`; há terra desenhada com e sem circulação.
- **Caminhada real:** x−120,5, da origem z−45,5 à soleira z−40 e volta: 77 quadros por sentido, nenhum quadro em pista, nenhum colisor, oferta da casa disponível na chegada. O trajeto direto pela origem z−34,5 também chega, mas o corpo toca pista em 43 quadros na ida e 38 na volta (centro em 34/29). A reta pela parede para em x−120,65; o controle transversal atravessa a pista, com 140 quadros de contato. Duas sementes Chromium, valores iguais.
- **Faixa livre:** grade de retas x−121…−120, passos de 0,025 u, por 5,5 u em cada sentido desde a soleira. Para z−45,5, há 12 retas livres com raio 0,35 u e 4 com 0,45; nenhuma com 0,50/0,55. Para z−34,5, nenhuma reta para os quatro raios. Não implica ausência de desvio mais longo.
- **Retorno real:** a interação abre a casa após a chegada a pé fora da via. A saída devolve Lucas ao ponto da porta x−119,6/z−40, sem sobrepor colisor, mas já no centro da pista lógica. O respawn regional x−118,5/z−38 é outro ponto, também dentro da pista. Das 1.965 amostras de oferta de entrada, 848 tinham centro em pista; 1.135 tinham centro ou perímetro do corpo em pista. São contagens da grade local de 0,075 u, não frequência em jogo.
- **Decisão:** nenhuma alteração de jogo. Manter malhas, porta, spawn, retorno, tráfego e missões existentes nesta rodada. Investigar primeiro um desembarque local com folga real, sem mover a âncora narrativa ou aplicar a todas as portas. Não declarar segurança dinâmica: sem NPC em movimento, fluxo ao vivo, nem desempenho. Sem erro de página ou chave de save.
- **Reprodução:** `node tests/cidade-viva-samuel-acesso.cjs`, repetir com `BSL_CV_SEED=20261208`. `BSL_CV_EXPECT_NORTH_OFFROAD=1` reprova a reta de z−34,5 nas duas sementes e preserva a contraprova.

### CV0-E4r · candidatos de saída na casa de Samuel

- **Base e método:** `317e302`, mesmas duas sementes em Chromium. Varri de x−121,25 a −118,75 e z local −42,60 a −38,70, a cada 0,05 u. Exigi distância ≤2,05 u da âncora (a interação chega a 2,20), oferta real da porta, corpo fora da pista, colisores, props e círculos dos veículos estáticos. A grade não equivale a fluxo de veículos em movimento.
- **Controle:** comparei a saída base e três locais usando o código real de entrar/sair. A sonda mantém `worldFocus` na âncora durante a entrada e substitui só no instante da saída, sem arquivo de runtime alterado. O original x−119,6/z−40 cai na pista e a caminhada seguinte toca a pista. A soleira x−120,5/z−40 aceita raio 0,45 u, mas não 0,50.
- **Candidatos:** x−119,8/z−41,5 e x−120,3/z−41,6 aceitaram raio 0,70 u no ponto. Os dois mantiveram a orientação, oferta de reentrada e a caminhada real de ida e volta pelo lado z−45,5 sem invadir a pista ou colisor. A caminhada de saída parte do estado real da transição, sem reposicionar Lucas. Dos pontos da grade que passam a 0,45 u, 1.234 foram encontrados, 833 também passam a 0,70 u em cada semente.
- **Decisão:** preferir x−119,8/z−41,5 porque fica mais próximo da âncora (1,51 u contra 1,75), sem perder a margem ensaiada. Não alterar `indoorReturn` de verdade em decorrência da sonda: `worldFocus` e a lógica das cenas o leem. Se o piloto for implementado, guardar o destino da saída separado, conservar marcador, orientação, regra da oferta, respawn e outras portas. Revalidar missões 20/22 e save. A sonda não valida altura de aterrissagem da futura implementação nem interação com veículo em movimento.
- **Reprodução:** `node tests/cidade-viva-samuel-retorno.cjs`, repetir com `BSL_CV_SEED=20261208`. Sem erros de página ou chaves de save. Só teste e documentação.

### CV0-E4s · saída real de Samuel fora da pista

- **Base:** `c068c25`, branch estrutural. Os 94 arquivos de runtime do controle foram conferidos byte a byte. Entre mover a âncora ou mudar a rua, a opção menos invasiva foi dar à porta de Samuel um destino de saída separado, sem mudar alcance, orientação, marcador narrativo ou referência de mundo. A resolução do destino exige mapa, ID e coordenadas exatas da porta: funciona também para entradas automáticas de missão/cena e não muda a volta pelas demais portas.
- **Teste de contraste em Chromium:** em `20261207` e `20261208`, a base devolveu Lucas à pista x−119,6/z−40, com oito quadros de caminhada tocando a via. No candidato, a saída real (sem injeção de coordenadas no instante do retorno) colocou Lucas no piso do terreno, y≈0,05159, em x−119,8/z−41,5. Não tocou pista nem colisor com margem de 0,70 u no ponto; caminhada de 58 quadros até z−45,5 e volta de 63 com zero toques de pista/colisor no teste. Reentrada continuou disponível.
- **Regressões:** duas sementes preservaram alvo e entrada automática das etapas 20/22, entrada por cena, limpeza ao sair por corte, a saída na garagem de Dona Marta e round-trip de save sintético sem serializar o destino. A sonda de envelope também passou em ambas. Respawn regional e marcador narrativo mantêm as coordenadas anteriores. Sem alteração de ruas, casca, colisores ou saves existentes.
- **Reprodução:** `node tests/cidade-viva-samuel-saida.cjs` (repetir com `BSL_CV_SEED=20261208`); na cópia base, passar o caminho dessa cópia ao teste com `BSL_CV_LEGACY=1`. Regressão em `BSL_CV_EXPECT_ENVELOPE=1 node tests/cidade-viva-samuel-auditoria.cjs`. A sonda usa contexto descartável e save criado no próprio teste. Sem prova de segurança com veículos em movimento, campanha completa ou FPS. Não integrar à main por esta prova.
