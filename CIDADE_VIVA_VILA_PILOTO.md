# CV0-V2a · Lote de casa comum, Vila Aurora

**Base:** `7f94958f29267a880c92f4de916c3d3976394ac6`, `ai/dot/cidade-estrutura-marco-0`. Escopo: escolher um lote comum, verificar o volume já existente e ensaiar uma planta compacta na escala do Lucas. Não substitui a casa, não instala porta, não grava save e não altera ruas.

## Implantação existente

- Centro x102,867068/z6032; paredes x99,867–105,867 e z6028–6036. Envelope 6 × 8 u, um pavimento de 3 u, cornija já existente. Sonda confirmou quatro faces e teto lógico, um colisor de volume e nenhum marco de `MAPS.vila` ou `DOORS` até 5 u do eixo da futura entrada.
- Casca mais cornija: 972 amostras, zero na pista. Amostra de controle deslocada 4 u em direção à rua acha 270. A menor distância entre volumes foi 0,423 u: não projetar acesso lateral nem ampliar a casa na largura. O fundo aparece na vistoria elevada, mas isso não prova acesso público por trás.
- Eixo candidato frontal no centro do lote: 13 pontos livres a raio 0,35 u, na aproximação amostrada do passeio a 0,45 u da face. Aos 0,35 u, a parede existente limita a caminhada; não havia um vão físico. As duas sondas laterais no passeio (a 1,15 u da face) passaram. Nenhum degrau novo no passeio foi testado.

## Planta ensaiada separadamente

Planta útil 5,50 × 7,50 u, compatível com 0,25 u por parede externa; altura interna proposta 2,65 u para o rig de 2,07 u. Sala/cozinha na frente, divisória dos fundos abre para quarto e banheiro. A grade de 0,05 u com raio 0,35 encontrou os oito destinos: entrada, sala, cozinha, quarto, cama, banheiro, vaso e pia. Com os vãos obstruídos, perde quarto e banheiro mas mantém sala. Aberturas de 1,05 e 1 u bastaram para a cápsula; a versão jogável terá de conferir folga visual para ombros e animações e medir o retorno à mesma soleira. As divisórias e móveis são caixas da sonda, não conteúdo em jogo.

**Decisão:** reaproveitar a implantação e manter a porta no passeio; descartar expansão lateral, casa duplicada e gatilho genérico por índice de fileira. Se a geração não produzir esse lote térreo com dimensões e ancoragem exatas, omitir a prévia. O lote não existe no controle de RNG regional 20261208, e a sonda confirma que não deve selecionar substituto.

**Prova:** Chromium/Three r128, dois seeds gerais 20261207/08 com implantação padrão e um controle de geração regional em memória. Sem erros de página nem save. Capturas reais de frente e fundos e JSON saem no diretório de saída. Reproduzir com `BROWSER_PATH=/caminho/chromium node tests/cidade-viva-vila-casa-teste.cjs`, `BSL_CV_SEED=20261208` para segundo contexto e `BSL_CV_VILA_SEED=20261208` para contraprova. Sem teste de entrada, NPC, toda a campanha ou FPS.

**Próximo:** protótipo opt-in com uma única planta e entrada sem degrau invasivo, folga real e preservação da campanha sem flag. Verificar o exterior com Lucas, colisões internas, entrada e retorno, e não alterar a via. Sem merge com arte, main ou candidata de trânsito.

## CV0-V2b · Primeira casa de Vila visitável em prévia (08/12)

Base `a4daba4`, mesma branch estrutural. Para abrir, use `/?cv-vila=casa-piloto` no endereço do jogo e vá à casa térrea na fileira sul, frente para o passeio em x102,867068/z6028. **E** no passeio abre a mesma transição de interior usada no restante do jogo; **E** na saída devolve ao x/z 102,867068/6026,95. Sem o parâmetro, ou se não houver casca + colisor + cornija correspondentes ao lote, a prévia não existe. Desativada no laboratório. A porta é uma placa fina na fachada existente, não um buraco no colisor. A ação pede jogador a pé e no passeio, não atende da pista ou do acesso vizinho. Não registra ponto novo no mapa, missão ou save.

- **Escolha técnica:** instanciar um interior já suportado pelo jogo em vez de escavar o volume da casa ou abrir todas as residências. Planta convertida da sonda: 5,5 × 7,5 u úteis e 6 × 8 u externos; teto 2,65 acima do piso. Sala/cozinha na frente, quarto e banheiro divididos nos fundos. Folga vertical sob o marco: 2,13 u contra referência de 2,07 u do rig padrão. Porta e saída na mesma direção; os volumes de piso e móveis não alteram a rua.
- **Arquivos:** novo `js/cidade-viva-vila-piloto.js`; `js/interiors.js` permite medidas e materiais opcionais no construtor de salas, sem alterar defaults; `js/main.js` instala depois da geração; `index.html` carrega o piloto e renova cache; `tests/cidade-viva-vila-piloto.cjs` compara jogo base, desativado e ativo. Matriz atualizada.
- **Prova:** Chromium com o Three.js do jogo, duas sementes gerais, tecla E real para entrar e sair, e movimento real pelas duas aberturas. Na mesma prova, a divisória bloqueou o centro em 3,65 u; quarto e banheiro avançaram a 4,70 e 5,617 u. Oito destinos em grade ligados com raio .35. Save descartável gravado no piloto carrega em Vila sem flag e sem interior persistido. Controle de implantação regional diferente não instala nada; controle padrão sem flag é idêntico à base nos campos testados. 2.012 colisores anteriores, portas, NPCs, veículos e lotes iguais. Sem erro de página. Capturas locais da sala e do quarto mostram o jogo real.
- **Limite:** uma casa experimental e estrutural, sem arte final, janela utilizável, objetos interativos, animações de NPC, prova de folga com toda roupa/animação ou medição nativa de FPS. Não altera a main nem candidata do trânsito. Teste executado pelo Dot, sem outro agente.

Reproduzir da branch: `BROWSER_PATH=/caminho/chromium BSL_CV_OUT=/caminho/saida node tests/cidade-viva-vila-piloto.cjs . /copia/a4daba4`. Próximo: avaliar a entrada vista do passeio e o enquadramento da câmera numa volta jogada antes de ampliar o piloto; se a JJ estiver ociosa, volta primeiro o A/B nativo do trânsito.

## CV0-V2c · Câmera jogada no piloto (08/12, 16h Fortaleza)

**Base:** `c8899fe`, branch estrutural. A partir do passeio, o roteiro usa W/A/S/D e E reais para entrar, passar pelo vão do quarto e voltar. Em quadros amostrados, usa o loop, câmera e HUD normais, sem câmera de foto substituta. A sonda fixa a posição inicial, o relógio e as rotações de inspeção para reproduzir as vistas; não executa as missões.

- **Reprodução:** no quarto, as vistas diagonal (+0,75 rad) e lateral (+π/2 rad) cruzavam a divisória e escondiam Lucas. Dois ângulos em cada uma das sementes gerais 20261207 e 20261208, com a mesma implantação. O passeio, o HUD de entrada e a tecla E já funcionavam.
- **Correção:** anexar as próprias malhas das divisórias e das vergas à consulta da câmera apenas no interior piloto. Aproximar a câmera antes do primeiro impacto, sem acrescentar colisores físicos, esconder paredes, mexer na rua ou alterar o enquadramento de outros interiores. Alternativas descartadas: alargar o vão ou aplicar a regra a todo o jogo.
- **Aceite:** ambos os ângulos reproduzidos ficam desobstruídos nas duas sementes. Nos nove quadros internos amostrados por semente, câmera dentro da planta e tórax no quadro sem malha opaca cortando a linha de visão. Entrada e saída aparecem no HUD no local correto, sem oferta sem flag. A volta por E deixa Lucas no mesmo passeio, fora da via. Com a câmera voltada para dentro ao recuar até a saída, o plano fica próximo ao rosto; a sonda não certifica toda a órbita, poses de mira, animações ou percurso prolongado.
- **Regressão:** ensaio anterior do piloto passa em duas sementes: 2.012 colisores do mundo preservados, oito destinos, dois vãos e centro bloqueado, persistência sem flag e contraprova do lote ausente. Chromium/Three do jogo em SwiftShader, não é desempenho nativo. Sem mudanças na main, candidata, arte Blender ou circulação.
- **Arquivos:** `js/cidade-viva-vila-piloto.js`, `js/main.js`, `index.html`, `tests/cidade-viva-vila-camera.cjs` e esta ficha/matriz.

Reproduzir: `BROWSER_PATH=/caminho/chromium BSL_CV_OUT=/caminho/saida node tests/cidade-viva-vila-camera.cjs`. O modo normal acusa o quadro obstruído na versão anterior; `BSL_CV_DIAG=1` guarda os quadros e o JSON sem o assert visual para diagnóstico.
