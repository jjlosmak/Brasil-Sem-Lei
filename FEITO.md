# O que realmente foi feito — Santa Esperança

Este arquivo registra só o que está **implementado, integrado e testado** no jogo.
Os pedidos completos estão em [PEDIDOS.md](PEDIDOS.md). Os números entre colchetes indicam o item de lá.

Legenda: ✅ feito e testado · 🟡 feito em parte / versão provisória · ⬜ ainda não feito

---

## Fases 1 a 3 (antes desta etapa)

| Item | Situação |
|---|---|
| Mundo aberto em blocos, dia/noite, clima, armas, polícia por estrelas, lojas com interior e vitrine, tuning [1–9] | ✅ |
| 3 cidades: Porto Dourado, Vila Aurora, São Bento do Sertão + viagem de ônibus/rodovia [10] | ✅ |
| Roteiro completo: 42 missões, 7 capítulos, personalidade invisível, império de negócios, 4 finais [11] | ✅ (testado com script missão a missão; ainda falta uma partida completa jogada à mão) |
| Repositório no GitHub com commits de resumo [12] | ✅ |

---

## Etapa 4 — Diálogos, rostos, veículos e mundo vivo (esta entrega)

### 1. Legendas cinematográficas [28, 29, 30, 34] ✅
- As caixas de diálogo foram trocadas por **legendas centralizadas na parte de baixo**: nome do personagem em maiúsculas com uma barrinha de cor (dá para identificar sem depender da cor), texto branco com sombra e fundo escuro suave.
- **Divisão automática** de falas longas em trechos de no máximo ~2 linhas, cortando em fim de frase ou vírgula.
- **Duração calculada pelo tamanho da fala**: a legenda avança sozinha depois de uma pausa; clique/Espaço adianta. As escolhas aparecem como lista (teclas 1–4).
- Falas do **narrador** aparecem em itálico, sem nome.
- **Tamanho da legenda configurável** no menu de pausa (Pequena/Média/Grande), salvo no navegador.
- **Mensagens e ligações viram legenda sem travar o jogador**: "RAFAEL — MENSAGEM", junto com o cartão do celular. Fila própria, some quando abre um diálogo.
- **Câmera por fala**: sobre o ombro (padrão), close em falas emocionais, plano aberto para o narrador, e **plano de reação** em quem escuta depois de falas fortes.
- Arquivos: `index.html` (CSS/HTML), `js/missions.js` (`splitSeg`, `openDialog`, `updateDialog`, `sayLine`, `updatePSub`), `js/main.js` (câmeras do diálogo, menu).

### 2. Animação facial procedural [32, 33] ✅
- Personagens com nome (e o Lucas) ganham **rosto animado**: sobrancelhas esquerda e direita independentes, pálpebras, pupilas que mudam a direção do olhar, boca com cantos independentes (**sorriso irônico assimétrico** no "amused"), dentes e **maxilar que abre por sílabas** enquanto o personagem fala.
- **Piscadas naturais**, pequenas sacadas do olhar, **respiração** discreta, inclinação da cabeça por emoção e **aceno de cabeça de quem está ouvindo**.
- As emoções **mudam aos poucos** (uma expressão vira a outra durante a fala), não em salto.
- 12 expressões: calma, feliz, irônico, triste, choro, bravo, furioso, medo, desconfiança, vergonha, cansaço, ameaça (+ abraço).
- Por desempenho, os figurantes da multidão continuam com o rosto desenhado na textura.
- Arquivo novo: `js/faces.js`.

### 3. Veículos semirrealistas e fabricantes fictícios [15, 16, 17, 18, 26] 🟡
- **Novo modelo de carro** substitui as caixas: perfil com capô e bico arredondados, **para-brisa e vigia inclinados**, colunas A/B/C, teto, caixas de roda, **pneus cilíndricos com aro e cubo**, para-choques, grade, faróis e lanternas separados, **setas que piscam ao virar**, **placas Mercosul fictícias**, **emblema do fabricante**, retrovisores, maçanetas, frisos de porta, **limpadores que funcionam na chuva**, escapamento.
- **Vidros transparentes** e **interior**: bancos dianteiros e traseiros, painel, **volante que gira com a direção**, tela multimídia (carros caros/elétricos) ou relógios analógicos (populares/antigos).
- **Porta do motorista abre** ao entrar e ao sair do carro.
- **6 fabricantes fictícios** com logo próprio: Eon Motors, Aurora Automotive, Bravus, Vértice, União Motors, Titan Industrial. **Catálogo em dados** (`CATALOG` + `CAR_SPECS`): para criar um carro novo basta acrescentar uma linha.
- **12 modelos**: Aurora Brisa (sedã, táxi e viatura), União Pixel (hatch), **Eon Lumen (sedã elétrico)**, Bravus Serra (SUV), Bravus Tropa (caminhonete com caçamba), Vértice Aracá GT (cupê), Vértice Trovão V8, União Besouro 1300 (popular antigo), União Lotação (perua), Titan Carga 5 (van). Cada um com velocidade e aceleração próprias.
- O **trânsito agora mistura** sedãs, hatches, SUVs, elétricos, caminhonetes e Besouros.
- **Elétrico**: bateria e autonomia no painel ("D · 🔋 82% · 426 km"), consumo maior no nitro, leve regeneração ao frear/ré, perde velocidade com a bateria zerada. **4 estações Eon Charge** em Porto Dourado: é só parar o carro na vaga verde que ele recarrega (cobra um pouco).
- **Câmera interna** (tecla **V** ou no menu de pausa), mostrando o painel, o volante e as colunas.
- HUD do carro mostra marcha (D/N/R) e o nome do modelo.
- Arquivo novo: `js/carmodels.js`.
- **Ainda não**: motos, ônibus, caminhões pesados, ambulância/bombeiros, híbridos, som de motor, danos visuais deformando a lataria, abertura do porta-malas, física diferente por massa/tração (hoje só velocidade e aceleração mudam).

### 4. Mundo vivo — primeira etapa na Vila Aurora [42–59] 🟡
- **Calendário**: o dia da semana aparece no relógio (Domingo…Sábado) e o dia avança à meia-noite.
- **3 moradores persistentes** com nome, aparência, personalidade e **rotina por horário**: **Dona Lúcia** (aposentada: casa → feira de manhã → casa no almoço → praça à tarde → casa à noite; **com chuva ela fica em casa**), **Mateus** (procura emprego no mototáxi; depois trabalha na oficina das 8h às 17h, almoça no boteco), **Zeca do Bar** (no Bar do Zeca). Eles **andam pela rua** de um lugar para o outro; se o Lucas estiver longe, já aparecem no lugar certo.
- **Memória por morador** com importância (curto prazo some em poucos dias, longo prazo dura a campanha), humor que dura horas (provocar deixa a pessoa brava: "Olha, hoje eu não estou muito a fim de conversa.").
- **Reconhecimento**: primeiro encontro, "você passou aqui ontem", amizade, "por onde você andava?" depois de muitos dias, lembrança de ajuda.
- **Conversa livre**: perguntar como está, falar do bairro, do tempo, da família, provocar — respostas mudam com personalidade, clima, horário e com o que já aconteceu. Mateus atrasado de manhã responde "Estou atrasado. A gente conversa depois."
- **Informação se espalha só entre amigos**: no dia seguinte o Zeca pode dizer "A Dona Lúcia me contou que você ajudou ela outro dia. Obrigado, viu?" — só se ela realmente contou.
- **História "O peso das sacolas" (Dona Lúcia), completa**: frutas caídas na feira (8h–11h30, sem chuva) → ajudar → **Lucas a acompanha até a casa** com as falas do roteiro aparecendo como legenda enquanto você anda → ela oferece dinheiro e você pode recusar (sem recompensa na tela) → dias depois ela convida para o bolo (**promessa** com prazo; se você não vai, ela lembra: "Fiquei esperando aquele dia, viu?") → **visita à casa dela** (interior novo, café, a história do marido) → dias depois, o aluguel atrasado e a opção de ajudar discretamente → no capítulo 6 ela fala do que ouviu no rádio sobre o Lucas. Se você ignora a senhora na feira, outra pessoa ajuda e o evento volta outro dia.
- **História "O primeiro salário" (Mateus), completa**: indicar a oficina (fala do Seu Antônio se ele ainda estiver vivo na história) → **ele passa a trabalhar de verdade lá** (a rotina dele muda) → 4 dias depois **compra uma moto que aparece na rua** e conta a novidade com as falas do roteiro.
- **Tudo é salvo** (dia, memórias, relacionamentos, estágio das histórias, promessas, moto do Mateus).
- Nenhuma ação mostra pontos ("+10 bondade"); as escolhas só mexem na personalidade escondida do Lucas.
- Arquivo novo: `js/life.js`.
- **Ainda não**: obra evolutiva ("O prédio da esquina"/Marcos), Seu Francisco e a pesca, padaria, necessidades (fome/sono), 10–20 moradores, eventos espontâneos variados, feriados/festas, notícias do rádio, reputação por bairro, simulação em níveis.

### Testes realizados (navegador, script automático)
- Jogo carrega sem erros com todos os arquivos novos; trânsito com 9 tipos de veículo diferentes.
- Captura de tela dos 8 modelos novos lado a lado e da câmera interna (painel e volante visíveis).
- Legenda: nome, divisão em 2 linhas e close no rosto da Dona Lúcia conferidos por captura de tela.
- História da Dona Lúcia do início ao estágio da visita: evento na feira → escolta com falas → recusa do dinheiro → novo dia → convite e promessa → visita dentro da casa. Memória "ajudou" e relacionamento **conferidos depois de salvar e carregar**.
- Propagação: no dia seguinte o Zeca sabe da ajuda e usa a fala certa.
- Mateus: contratado → no outro dia está na oficina às 10h.
- Elétrico: bateria recarregou de 40% para ~86% parado na Eon Charge; painel mostra autonomia.
- Missão 2 da história principal rodou de ponta a ponta com o novo sistema de diálogo (escolhas, legendas, fim da missão).

### Limitações conhecidas
- Sem som de motor, vozes ou dublagem (as legendas usam duração estimada).
- Os figurantes não têm rosto animado (decisão de desempenho).
- O modelo do carro ainda é feito de peças retas inclinadas, não de superfícies curvas de verdade.
- Os moradores andam em linha reta pela rua principal da Vila; podem atravessar objetos pequenos.
- A casa da Dona Lúcia usa uma fachada já existente da Vila (porta e placa "CASA 7" foram acrescentadas).
- Ainda falta uma partida completa jogada à mão para ajustar ritmo, posições e dificuldade.


---

## Etapa 5 — Motos, caminhões e física por veículo [16, 19] 🟡

### O que foi feito
- **Física por veículo** (substitui a física igual para todos): cada modelo tem massa, tração (dianteira, traseira, integral, moto ou pesado), força de frenagem, resposta da direção, aderência e perda de aderência na chuva. Tração traseira derrapa mais no freio de mão; integral segura melhor na chuva; pesados demoram para virar e para parar e têm ré mais lenta.
- **Motos (4 modelos, fabricante novo "Rota Motos")**: CG Trabalho 160 (popular), Faísca 600R (esportiva com carenagem), Zip E (scooter elétrica, com bateria), CG Entrega (com baú de entregador). Duas rodas com garfo e guidão que giram com a direção, tanque, banco, escapamento, farol, lanterna e placa.
- **Inclinação nas curvas**: a moto (e as rodas) inclinam conforme a velocidade e o quanto se vira; parada e sem piloto fica apoiada no descanso.
- **Piloto visível com capacete**: no trânsito aparece um motociclista; quando o Lucas pega a moto, o piloto passa a ter a roupa e o visual do Lucas.
- **Pesados (fabricante Titan Industrial)**: Caminhão Baú 1318 (com propaganda no baú), **Ônibus Urbano 17.230** (janelas em toda a lateral, portas, bancos, letreiro de linha como "101 VILA AURORA"), **Carreta Estradeiro 540** com **reboque articulado** que segue o cavalo mecânico nas curvas e se alinha nas retas, e **Ambulância** Resgate (faixa vermelha, giroflex, cruz).
- Volante gira em caminhão e ônibus; câmera interna (V) funciona em todos (posição do motorista própria de cada veículo).
- **Trânsito** agora inclui motos (~13%) e caminhões/ônibus (~6%). Pesados aguentam mais dano; motos aguentam menos.
- Arquivo novo: `js/heavy.js`. Alterados: `js/main.js` (atualização por quadro), `js/story.js` (perseguição de missão não vira moto/ônibus por acaso), `index.html`.

### Testes realizados (script no navegador)
| Veículo | 0 a 54 km/h | Frenagem de 54 km/h | Giro em 1 s (rad) |
|---|---|---|---|
| Faísca 600R (moto esportiva) | 0,7 s | 5,6 m | 1,97 |
| CG 160 (moto) | 1,3 s | 5,5 m | 1,97 |
| Eon Lumen (elétrico) | 0,9 s | 4,7 m | 1,37 |
| Aurora Brisa (sedã) | 1,5 s | 4,5 m | 1,41 |
| Caminhão Baú | 4,8 s | 11,6 m | 0,84 |
| Ônibus | 5,8 s | 11,6 m | 0,80 |
| Carreta | 5,3 s | 11,6 m | 0,75 |
- Moto inclinou até o limite numa curva a ~60 km/h e voltou ao centro na reta.
- Reboque da carreta: ângulo subiu para ~0,5 rad na curva e voltou a ~0 na reta.
- Piloto aparece só quando há alguém pilotando; capturas de tela das 4 motos, ônibus, caminhão, carreta e ambulância.
- Nenhum erro no console.

### Limitações
- A colisão dos veículos longos (ônibus, carreta) usa só dois pontos (frente e trás); o reboque não colide com nada.
- A IA do trânsito trata ônibus e caminhões como carros: eles podem "cortar" esquinas apertadas. Ônibus ainda não param em pontos.
- Não dá para cair da moto em batidas; não há capacete/animação de subir na moto.
- Sem som de motor (nem o assobio dos elétricos).
- Ainda faltam: híbridos, guincho, caminhão de lixo, frigorífico, tanque, bombeiros, micro-ônibus e ônibus rodoviário.

## Próximas etapas
O plano detalhado, em ordem, está em [PLANO.md](PLANO.md).

## Correções dos jogadores — 27/11/2026

- Câmera de carro respeita o mouse e recentraliza após 1,5 s; câmera interna usa altura abaixo do teto e transformação do banco. Piloto oculto na primeira pessoa da moto.
- Vitrine usa rosto animado, sem olhos/boca antigos pintados por baixo.
- Figurantes com sentidos e afastamentos laterais diferentes; na Vila, percursos de comprimentos variados com pausas e contenção nos prédios.
- Blindagem aumenta capacidade em 85% por nível e reduz dano; colete absorve 85%, gastando meia unidade de placa por unidade absorvida.
- Motoristas e dupla policial visíveis de perto; ocultos ao abandonar o veículo ou na posição da câmera interna.
- Prisão exige policiais parados em lados opostos, visão livre e jogador quase parado durante 2,2 s. Disparos provocam revide mesmo com uma estrela.
- Morte retorna à entrada do Hospital Municipal; prisão retorna à entrada da delegacia, em Porto Dourado.
- Tiros testam cabeça animada, tronco e pernas.
- Entregas iFood repetíveis em Porto e Vila: retirada, três clientes, prazo, pagamento e falha.
- Hatch popular Bairro 1.0, sedã compacto Caminho e picape pequena Lida; trânsito favorece populares. Aberturas e arcos das rodas, pneus expostos, vidros mais claros.
- Cache dos scripts atualizado para v25.

**Validação:** 23 cenários automatizados no navegador Edge/Three.js r128, sem erros de JavaScript; inclui 540 passos da simulação nas três cidades, save/load, entregas completas e falhas. Capturas de tela inspecionadas para rosto, veículos, ocupantes, câmeras e hospital. Testes reproduzíveis em `npm test` / `npm run test:visual`. Detalhes e limites em [RELATO-JOGADORES.md](RELATO-JOGADORES.md).
