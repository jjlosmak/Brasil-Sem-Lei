# Marco 9.1 · Comparação em sombra no Mercado

Branch de testes: `ai/dot/marco9-observador-mercado`, a partir da main
`5cec6a22979d0e9ff669029d1a30cbbd3e456ca2`. Este recorte **não ativa** um
novo piloto ao volante; ele mede se a troca é promissora antes de assumir
a direção de um NPC da campanha.

## Como experimentar

1. Rode o jogo dessa branch pelo servidor local usual. Na URL de entrada
   adicione `?marco9=mercado` (ou `&marco9=mercado` se já houver parâmetros).
   Use, por exemplo, `http://localhost:8000/?marco9=mercado`.
2. O painel **Marco 9 · Mercado × Oficinas** aparece à direita, inicialmente
   **Desligado**. Escolha antes de iniciar/continuar a campanha, ou pause
   para liberar o mouse. O painel não abre no laboratório.
3. **A · Medir trânsito atual** observa a área sem carregar o controlador
   novo. **B · Comparar com as faixas (sombra)** acrescenta a previsão do
   controlador de faixas sobre a posição e intenção dos mesmos NPCs.
   Cada mudança de modo zera as contagens, sem reiniciar a campanha.
4. Para acompanhar visualmente, vá ao encontro da **Travessa do Mercado**
   com a **Rua das Oficinas**, em Porto Dourado. A coleta só contabiliza
   veículos ativos a até 28 m do cruzamento; ela também funciona se o
   jogador estiver longe, desde que permaneça em Porto e a campanha rode.

A previsão B usa somente carros comuns de rota local quando a entrada e a
saída puderem ser identificadas sem ambiguidade na malha validada.
Aproximações sem correspondência continuam no total observado, mas não
entram na previsão. Ônibus, outros veículos largos e o carro do jogador
não recebem recomendação de faixa. Se a intenção do carro for reconhecida,
mas não houver conexão segura para a conversão, o modo B registra **rota não
aprovada** em vez de sugerir outro trajeto. O cruzamento analisado não é
semaforizado; o observador não cria um sinal onde o cenário não tem um.
Leituras fora da via contam amostras,
não incidentes distintos. “Andando quando a faixa sugeria parar” é uma
divergência instantânea, não prova de infração de trânsito ou garantia
de que um piloto ativo teria evitado um conflito.

O painel trabalha a cada 250 ms, em memória e somente enquanto a
campanha estiver rodando, sem tocar em direção, velocidade, itinerários,
física, geração de veículos ou salvamento. Sem o parâmetro, o jogo não
carrega o módulo do observador; desligado, ele não amostra. Não há
telemetria enviada para servidor. O eventual custo da comparação não
substitui uma medição de FPS no PC de jogo.

## Validação

`npm run test:marco9-shadow` compara a campanha normal, o piloto desligado,
A e B com os mesmos NPCs e passos do controlador de campanha, além de
registrar a saída em `tests/artifacts/marco9-shadow.json` e uma captura.
Um piloto que assuma NPCs reais só será considerado depois de revisar
divergências, continuidade de rota na saída e desempenho no hardware alvo.

### Resultado do primeiro replay

Em 20 segundos simulados com o passo de 1/60 s do trânsito original
no Chromium, A e B observaram os mesmos 3 NPCs e 124 amostras, com 44
amostras paradas e nenhuma fora da pista. B reconheceu 16 amostras da
conversão **Rua das Oficinas → Via principal (sentido sul)** e recusou
todas na validação geométrica da faixa. São amostras da mesma manobra,
não 16 carros ou ocorrências. Posições, rumos, velocidades, índices de
rota, identidade dos veículos e save ficaram iguais nos replays sem
piloto, desligado, A e B.

Próximo recorte: testar o envelope e a curvatura especificamente dessa
conversão no laboratório, com um carro comum e uma saída ocupada.
Não ampliar o limite para forçar aceite ou redirecionar NPCs sem validar
como devolvê-los ao trajeto original após a esquina.

## Marco 9.2 · Curva das Oficinas (somente no laboratório)

No menu, abra **Laboratório de trânsito** e selecione **Marco 9 · Curva das
Oficinas**. A saída da Via Principal (sentido sul) começa bloqueada por
um carro estacionado. Observe os dois carros na Rua das Oficinas e clique
em **Liberar saída** para ver a fila andar. **Reiniciar** repõe o bloqueio.
O cruzamento não usa semáforo artificial. Nenhum save é usado.

O conector anterior passava pelo asfalto, mas fazia uma dobra excessiva
perto do meio da curva. Em vez de relaxar o limite de curvatura ou mexer
nas ruas do mapa, este ensaio usa uma cópia das duas faixas, começa a
curva mais cedo e alinha as tangentes da entrada e da saída. A trajetória
é revalidada contra o piso real, largura e obstáculos, e o carro continua
sujeito ao limite de curvatura e ao teste de espaço para sua carroceria.
O novo traçado é exclusivo desse cenário; o observador na campanha
continua comparando a malha anterior e não assume o volante.

Validação reproduzível: `npm run test:marco9-workshop`. O teste abre o
laboratório pelo menu e seleciona o cenário no navegador; registra a
geometria anterior recusada e a nova aceita, dois carros parados antes
do cruzamento durante 24 s de simulação com a saída bloqueada e dois
percursos concluídos depois da liberação, sem contatos, saídas do asfalto,
desvios ou relocalizações. Um replay separado (`npm run test:marco9-shadow`)
verifica que os NPCs e o save da campanha continuam idênticos com e sem
observação. Passos fixos no Chromium não são medição de FPS. O ensaio
vale para carro comum, em pista seca; não valida ônibus, chuva ou retorno
de um NPC real ao restante de sua rota. Antes de passar o controle a um
NPC real, validar a continuidade da rota na saída.

## Marco 9.3 · Retomada da rota original

Abra **Laboratório de trânsito → Marco 9 · Retomada da rota**. Um carro
aguarda a saída; **Liberar saída** permite a curva e o painel avisa
quando a direção volta ao controlador original. Depois de consumir três
pontos do percurso original, o carro segue para que a transição possa
ser observada. **Reiniciar** repete a experiência.

O ensaio usa o mesmo gerador de rota da campanha para a volta da Rua das
Oficinas. Em vez de reescrever a rota, reposicionar o veículo ou apontar
para o ponto mais próximo, procura um waypoint à frente na Via Principal,
na mesma faixa e com direção compatível, depois de a traseira liberar
o cruzamento. Preserva a posição, o rumo e a velocidade; ajusta apenas
o índice e devolve a direção ao código já usado na cidade. Se a saída
ou a rota não derem uma retomada segura, não força a troca.

No Chromium, o teste `npm run test:marco9-workshop` conferiu que a troca
não ocorre com a saída bloqueada, antes de liberar o cruzamento, com o
carro parado, na contramão, com rota/índice trocados ou se pularia uma
parada. Depois da liberação preservou a rota e os valores físicos no
instante da troca, avançou pelos índices 24 → 25 → 26 → 27 e registrou
zero contatos ou saídas da via. Nos 97 passos observados da transição,
a velocidade mínima foi 3,60 m/s e o maior deslocamento por passo foi
0,084 m. Ensaio a 60 passos/s, com carro comum e pista seca; não mede
FPS e não valida a volta completa nem congestionamento após a saída.
A campanha permanece inalterada; antes de qualquer piloto ativo,
falta validar entrada e saída com tráfego simultâneo e medir o custo.

## Marco 9.4 · Preferência e fila

No **Laboratório de trânsito**, selecione **Marco 9 · Preferência e fila**.
Dois carros azuis seguem pela Via Principal e um carro amarelo vem da
Rua das Oficinas. A saída começa ocupada. Observe onde eles param e
clique em **Liberar saída**. O painel informa a ordem de passagem,
depois que a traseira de cada carro deixa a interseção.

O cenário reaproveita o controlador de preferência sem semáforo. A
aproximação norte continua na faixa da Via Principal; não usa um atalho
nem altera as ruas originais. O carro das Oficinas só devolve o controle
ao percurso normal após liberar a interseção. O carro verde começa fora
das duas aproximações para não interferir na fila por padrão.

`npm run test:marco9-workshop` exige que os três carros parem antes de
entrar com a saída bloqueada, que a Via Principal tenha preferência após
a liberação e que a retomada da rota real aconteça sem contato, saída
de pista ou salto. É um teste de laboratório com três carros em pista
seca, não uma medida da capacidade ou do FPS da campanha.

No teste, ninguém entrou durante os 24 s de bloqueio. Após liberar,
passaram os dois carros da Via Principal e em seguida o das Oficinas.
Os três concluíram o ensaio, sem contato ou saída de pista em nenhum
passo observado. O carro das Oficinas continuou pelos três pontos
seguintes da rota original.

## Marco 9.5 · Comparação de desempenho

No cenário **Marco 9 · Preferência e fila**, clique em **Comparar A/B**
e deixe a aba visível. A comparação reinicia a cena uma vez por modo e
alterna a ordem a cada execução no mesmo laboratório. São 36 segundos
simulados por modo, com os dois primeiros fora da amostra e liberação
automática da saída aos oito segundos. Use **Cancelar comparação** para
interromper. Ocultar a aba ou redimensionar a janela invalida a medição.

A câmera aérea, pista seca, três carros, pontos de partida e cronograma
são os mesmos. Apenas o carro amarelo muda: em **A** ele usa a IA
original da cidade; em **B** usa a curva experimental e devolve a direção
à IA original após liberar o cruzamento. Os dois carros azuis continuam
com o mesmo controle nos dois modos. As decisões podem mudar o número
de carros em movimento ao longo da rodada, por isso o painel exibe
também quantos chegaram ao objetivo, contatos e saídas da via.

**ms/passo** mede a atualização da cena do laboratório sem o desenho;
**FPS** e **ms/quadro** incluem desenho e espera entre quadros no
navegador. O teste não mede o custo isolado de uma função nem substitui
uma rodada no PC de jogo. Os comandos `npm run test:marco9-cost` (ordens
A/B e B/A, sem renderização contínua) e `npm run test:marco9-frames` (com
quadros reais do Chromium) gravam os valores em `tests/artifacts/`.

## Marco 9.6 · Piloto opcional na campanha

Na branch de testes, abra o jogo normal com **`?marco9=piloto`** na URL.
Escolha **Novo jogo** ou **Continuar** e entre em Porto Dourado. Com o
mouse livre (por exemplo, durante a pausa), clique em **Ativar piloto**.
O painel fica desligado ao iniciar a página. Sem o parâmetro, o jogo não
carrega o módulo; `?marco9=mercado` continua sendo só comparação em sombra.
A opção não é guardada no save.

O escopo é um carro comum cuja rota de campanha corresponda exatamente à
volta das Oficinas, em pista seca, entrando pelo trecho alinhado e com
espaço para frear. Não gera carros, não substitui a rota e não controla
outras conversões. Ele respeita os veículos da Via Principal e não entra
se a saída estiver ocupada. Só devolve o carro depois de liberar a curva
e encontrar um próximo ponto adiante na mesma rota. O botão **Desligar
piloto** não admite novos carros; devolve o atual antes da curva quando
a rota ainda é compatível ou deixa concluir a manobra antes de desligar.
Para repetir com o mesmo carro, recarregue a página; o piloto não assume
novamente um carro já testado na sessão.

`npm run test:marco9-pilot` abre a campanha pelo menu no Chromium com um
save de teste. Confere igualdade do estado quando o piloto fica
desligado, a manobra de um NPC já existente, o desligamento antes e
durante a curva, e a espera e retomada com um obstáculo a jusante.
O replay não substitui FPS de campanha no PC de jogo. Chuva, ônibus e
outros cruzamentos ficam fora do piloto.

### Espera prolongada no piloto

O painel distingue fila, preferência, cruzamento e saída ocupada. Um
veículo parado ou seguindo na faixa contrária não ativa a regra de
aproximação à mesma faixa; a ocupação física do cruzamento e da saída
continua sendo verificada. Se não avançar por oito segundos simulados, o
piloto encerra ao conseguir devolver o carro a um ponto adiante da rota
original. Se já estiver dentro da curva, não força a passagem nem
teletransporta: aguarda uma posição segura para devolver. Após passar a
curva, pode devolver um carro alinhado que esteja parado em uma fila.

O teste de campanha cobre um veículo parado na faixa oposta, uma
obstrução transitória e uma obstrução que obriga a devolver o carro antes
de entrar. Não se presume que o trânsito original possa atravessar uma
via que continua fisicamente bloqueada.

## Marco 9.7 · Segundo recorte: Curva do Mercado

Na branch `ai/dot/marco9-segunda-curva`, abra
`/?marco9=piloto&curva=mercado` e ative o piloto no painel **Curva do
Mercado**. Sem `curva=mercado`, a entrada de teste continua nas Oficinas.
Só uma curva é selecionada por página, e o painel sempre começa
desligado. A campanha sem parâmetros continua sem carregar o piloto.

O NPC existente da Travessa do Mercado entra na Via Principal no
sentido sul (junção 140, -51). O piloto só assume uma rota que coincide
com a volta original. Usa o mesmo método de arredondar a curva das
Oficinas e valida a largura da pista, o piso e os obstáculos antes de
aceitar a trajetória. Mantém preferência, checa a ocupação da saída e
entrega a direção de volta ao NPC na mesma rota; não altera a rua, os
pontos do save nem a frota. Não controla a próxima curva da rota.

`npm run test:marco9-market` exercita a campanha seca com um save
sintético. O roteiro é o mesmo das Oficinas: piloto desligado comparado
à campanha padrão, manobra e retomada sem sair da pista, desligamento
antes e durante a curva, retenção e retomada após a saída ficar livre,
veículo parado na faixa contrária e bloqueio prolongado. O teste usa
passos fixos e não mede FPS no PC. O segundo recorte não amplia a
validação para chuva, ônibus ou toda a cidade.
