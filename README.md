# Santa Esperança: O Preço do Poder

*(nome provisório: Brasil: Sem Lei — começou como "Bloco City")*

Jogo de mundo aberto no estilo GTA com gráficos em blocos (estilo Minecraft), ambientado num Brasil fictício. Feito em HTML + JavaScript com Three.js (r128, em `assets/vendor/`).

## Como jogar

Dê dois cliques em `index.html` (funciona sem internet).
Se o navegador bloquear, rode um servidor local na pasta:

```
python -m http.server 8765
```

e abra http://localhost:8765

**Controles:** WASD andar/dirigir · Mouse câmera · Shift correr/nitro · Espaço pular/freio · F entrar/sair do carro · E falar/usar/entrar · Clique atacar/atirar · Botão direito mirar · 1-8 armas · R recarregar · H buzina · T acelerar o tempo · Y mudar clima · Esc pausar. Nos diálogos: clique/Espaço revela ou avança manualmente, 1-4 escolhe resposta. Nas cutscenes: Espaço/Enter avança um plano; o plano espera confirmação.

## Para quem mexe no código

Rode `npm install` uma vez. Depois:

| Comando | O que faz |
|---|---|
| `npm run montar` | Cria `dist/`, a pasta do jogo pronta para mandar a alguém |
| `npm run carimbar` | Atualiza as versões no `index.html` depois de mudar um arquivo de `js/` |
| `npm run conferir` | Confere sintaxe, versões e as regras de organização |
| `npm test` | Bateria grande de testes, cerca de três minutos |
| `npm run test:assinatura -- /outra/copia` | Compara duas cópias do jogo e diz se alguma coisa mudou |

A ordem do que roda a cada quadro está em `js/sistemas.js`.

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| `js/core.js` | Utilidades, renderizador, texturas base, áudio, geometria (instâncias, merge) |
| `js/textures.js` | Estampas de roupa, skins desenhadas, pinturas de carro, interiores, grafites, propagandas |
| `js/maps.js` | Regiões, viagem (ônibus/rodovia), portas, **Vila Aurora**, polícia/vida por mapa |
| `js/sertao.js` | **São Bento do Sertão** |
| `js/calcadas.js` | Medidas das calçadas, caminho dos pedestres na quadra e colisão dos prédios de Porto |
| `js/world.js` | **Porto Dourado** (capital): ruas, semáforos, prédios, lojas, mansão |
| `js/porto.js` | Porto Dourado com cara de Brasil: rodoviária, cais, quiosque, orelhões, bancas, propagandas satíricas |
| `js/env.js` | Céu, dia/noite, clima |
| `js/characters.js` | Personagens, roupas, equipamento tático, animações e **poses de emoção** |
| `js/movimento.js` | Andar comum a todos, **jeito de cada pessoa** (`PERFIS`) e transição entre poses |
| `js/roteiro.js` | Cena escrita como **lista de passos**: andar, dirigir, falar, enquadrar e devolver o controle |
| `js/vehicles.js` | Carros (incl. Fusca e Kombi), física, tuning, IA de trânsito, modo `hunt` (capangas) |
| `js/carmodels.js` | Fabricantes fictícios, catálogo e modelos semirrealistas de carros, elétricos e Eon Charge |
| `js/faces.js` | Rosto de quem tem nome: tabela de expressões e suas variações |
| `js/life.js` | Mundo vivo: calendário, moradores com rotina e memória, histórias secundárias |
| `js/peds.js` | Pedestres, rotas, balões de fala, seguranças/capangas |
| `js/combat.js` | Armas, skins, explosões, dano |
| `js/police.js` | Estrelas por tempo de perseguição, polícia x criminosos |
| `js/missions.js` | Motor de missões, diálogos multi-personagem com emoção e câmera, cutscenes, missões secundárias |
| `js/story.js` | **Motor de história em dados**: elenco, atributos invisíveis, passos, negócios, finais |
| `js/story_missions.js` | **As 42 missões** (dados: passos + falas `[quem, texto, emoção]`) |
| `js/shops.js` | Lojas com pré-visualização, casa, salvar/carregar |
| `js/stage.js` | Vitrine (só o personagem ou só a arma, com rotação) |
| `js/interiors.js` / `js/story_int.js` | Ambientes internos (lojas, casas, mansão, Grupo Ferraz, delegacia, Noite Dourada, cobertura, casas da Dona Marta e do Samuel) |
| `js/main.js` | Jogador, câmera, controles, HUD, minimapa, loop |

> Documentos vivos: [visão](docs/VISAO.md) · [estado atual](docs/ESTADO.md) · [próximos passos](docs/PROXIMOS.md)

## O que já funciona

**Mundo**
- 3 cidades: **Porto Dourado** (capital, praia, cais/Distrito Industrial, Costa Imperial), **Vila Aurora** (morro em terraços, boteco, oficina, campo, feira, mototáxi, bandeirinhas) e **São Bento do Sertão** (praça com coreto, igreja, casario, posto, fazenda, mineradora, mandacarus, ipês).
- Viagem entre cidades de ônibus (rodoviária) ou de carro (rodovia), com tela de transição.
- Dia/noite, clima, semáforos respeitados, objetos derrubáveis, polícia por estrelas, interiores.
- Lojas com pré-visualização, oficina de tuning, armas com skins, equipamento tático.

**História — "Santa Esperança: O Preço do Poder"**
- Protagonista **Lucas**; elenco: Rafael, Helena, Augusto Ferraz, Delegado Moura, Dona Marta, Gabriel, Seu Antônio, Beto, Vitória Ferraz, Davi, Samuel, Prefeito Vasconcelos.
- **7 capítulos, 42 missões** seguindo o roteiro (cenas-chave do roteiro com as falas originais: o retorno, as contas da Dona Marta, primeiro encontro com Helena, morte de Seu Antônio, a caixa do pai, a discussão na cobertura, o confronto com Rafael, a proposta de Augusto, a conversa final com a mãe).
- Passos do motor: `scene`, `goto`, `travel`, `interior`, `cut`, `chapter`, `spawnCar`, `enterCar`, `drop`, `repair`, `deliver`, `hunters`, `escape`, `fight`, `defend`, `chase`, `vans`, `tail`, `collect`, `buy`, `freeze`, `phone`, `fx`, `final`.
- Diálogos com vários personagens, emoção por fala (vira pose: triste, bravo, braços cruzados, apontar, medo, abraço) e câmera sobre o ombro de quem fala.
- **Sistema psicológico invisível**: empatia, ambição e agressividade mudam com as escolhas; algumas falas mudam conforme o traço dominante de Lucas.
- Confiança da Helena, provas coletadas, destino do Rafael (perdoar/abandonar/executar) e do Moura.
- **Império**: negócios compráveis (quiosque, estacionamento, posto, oficina herdada, casa noturna), geridos de forma honesta ou como fachada; rendem por dia.
- **4 finais**: A — O novo rei, B — A vingança, C — A verdade (≥4 provas), D — Um novo começo (≥6 provas, confiança da Helena ≥3, Rafael vivo, empatia ≥55).
- Testado: todas as 42 missões rodam do início ao fim sem erros (teste automatizado no navegador) e o final D aparece com os requisitos.
- Save novo (`santaesperanca_save_v1`) guarda atributos, capítulo e cidade atual.

## Próximos passos

Veja [docs/PROXIMOS.md](docs/PROXIMOS.md): a ordem de produção e o critério para avançar cada etapa.

## Atualização dos jogadores (27/11/2026)

- **V** alterna câmera interna/externa no carro ou na moto. O mouse permite olhar em volta.
- **Entregas RangoJá:** procure a placa ao lado do Mercadinho 24H em Porto Dourado ou do Bar do Zeca na Vila Aurora (E, a pé) ou abra o app **RangoJá** no celular e fique online. No mesmo app dá para **pedir comida**: o motoboy leva até você e o lanche recupera a vida.
- **Missões no celular:** missão nova chega como mensagem (aperte **C**). Em **Mensagens** ou no app **Missões**, use **Marcar no GPS**.
- **Sítio (São Bento):** compre o Sítio Boa Esperança na porteira. No app **AgroGestão** (tecla **-** no celular), escolha a semente. Passe com o **trator** no talhão para arar e de novo para plantar, ligue a **bomba d'água** todo dia e colha com a **colheitadeira**. Leve a safra no **caminhão basculante** do silo até a **Cooperativa Agrícola**. Dá também para contratar quem faça isso por você.
- **Barcos:** na marina de Porto Dourado (ao lado do trapiche), aperte **E** perto da canoa, do barco de pesca, da lancha ou do jet ski. **W/S** acelera, **A/D** vira, e **E** perto de um píer desce.
- **Pesca:** compre a vara na Loja do Pescador. Na ponta do trapiche, da marina, no deck do açude de São Bento ou de um barco parado, aperte **E**: **Espaço** lança (escolha a força), Espaço de novo quando a boia afundar, e na briga **segure Espaço** para recolher, soltando quando a tensão ficar vermelha. O app **Pesca** (tecla **0** no celular) mostra o álbum e o isopor.
- **Ônibus da cidade (Linha 230):** em Porto Dourado, espere num ponto de ônibus. Quando o ônibus parar, aperte **E** na porta ($3). Ele segue pelos pontos e, quando parar, **E** desce.
- **VaiJá Motorista:** dentro de um carro, abra o app **VaiJá** e fique online para buscar passageiros e ganhar por corrida.
- **Conserto na oficina:** perto do carro, aperte **E** e jogue o mini game (Espaço na faixa verde, setas na ordem dos fios ou Espaço repetido para desamassar).
- Morte: alta na entrada do Hospital Municipal de Porto Dourado. Prisão: liberação na entrada da delegacia.
- Os veículos mantêm marcas fictícias e estilo em blocos; foram incluídos hatch popular, sedã compacto e picape pequena.

### Testes de regressão

Com Node.js instalado: `npm ci` e `npm test`. No Windows usa Edge; em outros sistemas, instale o navegador com `npx playwright install chromium`. Opcional: variável `BROWSER_PATH` para outro Chromium. `npm run test:visual` grava capturas em `tests/artifacts/`. As dependências são só para testes: o jogo continua abrindo pelo HTML/servidor estático.

Veja [RELATO-JOGADORES.md](docs/arquivo/RELATO-JOGADORES.md) para mudanças e limitações.

## Atualização — Etapa 6 e 2ª rodada dos jogadores (27/11/2026)

- **Vila Aurora viva:** a obra do Residencial Aurora avança um estágio por dia (só quando você não está olhando). O Marcos conta como está a obra. A Padaria Pão Dourado (5h–19h) vende pão e café por $4. Tem mais moradores com rotina, o Caramelo, eventos espontâneos e guarda-chuvas na chuva.
- **Seu Francisco** pesca no novo trapiche do calçadão de Porto Dourado (perto de z=100).
- **Polícia:** atirar na viatura faz a dupla descer para te prender; duplas patrulham a pé; ficar parado colado num policial com estrelas = preso.
- **V** dentro do carro: câmera interna nova. Tiros deixam marcas.

## Etapa 7 — celular (27/11/2026)

- **C** abre o celular: Mensagens, Chamadas, Navega Brasil (GPS), VaiJá, Garagem, Eon Charge e Mercado Automotivo. **E** atende ligação e **X** recusa.
- Para pedir uma corrida, escolha o destino no Navega Brasil, abra o VaiJá e escolha o tipo. Quando o motorista chegar, aperte E perto do carro.

Veja a revisão cinematográfica em [PEDIDOS.md](docs/referencia/PEDIDOS.md) e [FEITO.md](docs/arquivo/FEITO.md).
