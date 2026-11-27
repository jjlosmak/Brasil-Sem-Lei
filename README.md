# Bloco City → Santa Esperança: O Preço do Poder

Jogo de mundo aberto no estilo GTA com gráficos em blocos (estilo Minecraft), feito em HTML + JavaScript com Three.js (r128, via CDN).

## Como jogar

Dê dois cliques em `index.html` (precisa de internet para carregar o Three.js).
Se o navegador bloquear, rode um servidor local na pasta:

```
python -m http.server 8765
```

e abra http://localhost:8765

**Controles:** WASD andar/dirigir · Mouse câmera · Shift correr/nitro · Espaço pular/freio · F entrar/sair do carro · E falar/usar · Clique atacar/atirar · Botão direito mirar · 1-8 armas · R recarregar · H buzina · T acelerar o tempo · Y mudar clima · Esc pausar.

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| `js/core.js` | Utilidades, renderizador, texturas base, áudio, geometria |
| `js/textures.js` | Estampas de roupa, skins desenhadas, pinturas de carro, interiores, grafites, propagandas |
| `js/maps.js` | Sistema de regiões (base para os novos mapas) |
| `js/world.js` | Porto Dourado: ruas, semáforos, prédios, lojas, mansão, objetos derrubáveis |
| `js/env.js` | Céu, dia/noite, clima |
| `js/characters.js` | Personagens, cabelo, roupas, equipamento tático, animações |
| `js/vehicles.js` | Carros, física, tuning, IA de trânsito |
| `js/peds.js` | Pedestres, rotina, balões de fala, seguranças/capangas |
| `js/combat.js` | Armas, skins, explosões, dano |
| `js/police.js` | Estrelas por tempo de perseguição, polícia x criminosos |
| `js/missions.js` | Motor de missões, diálogos, cutscenes, história atual, missões secundárias |
| `js/shops.js` | Lojas com pré-visualização, casa, salvar/carregar |
| `js/stage.js` | Vitrine (mostra só o personagem ou só a arma, com rotação) |
| `js/interiors.js` | Ambientes internos (lojas, casa, mercadinho, mansão, apartamento) |
| `js/main.js` | Jogador, câmera, controles, HUD, minimapa, loop |
| `versao-anterior/` | Primeira versão (arquivo único) |

## O que já funciona

- Cidade 5×5 (Porto Dourado) com semáforos respeitados por carros e pedestres, objetos que voam ao bater.
- Dia/noite, clima (chuva, tempestade, neblina).
- 8 armas, skins desenhadas, colete/capacete/bota tática, polícia com estrelas por tempo.
- Lojas com interior e pré-visualização (vitrine giratória), oficina de tuning, casa, mercadinho.
- História atual (6 missões, Tio Zé/Vulto) + missões secundárias, incluindo missões internas (assalto, mansão, agiota).

## Em andamento (próximos passos)

Pedido mais recente: transformar o jogo em **"Santa Esperança: O Preço do Poder"** (roteiro do Lucas, 7 capítulos, 42 missões, 4 finais) e criar **mais 2 cidades** com referências brasileiras.

1. **Vila Aurora** (região z=+6000, já prevista em `maps.js`, incluindo a função de altura do morro `vilaHeight`): morro de casinhas coloridas em terraços com escadaria, lajes, caixas d'água azuis, campo de futebol, Bar do Zeca, Oficina do Seu Antônio, casa da Dona Marta (interior), igreja, feira, mototáxi, bandeirinhas, fios nos postes.
2. **São Bento do Sertão** (região z=-6000): estradas de terra, praça com coreto, igreja colonial, casario, posto, fazenda com vacas e cata-vento, mandacarus, ipês, casa do Samuel (interior), mineradora abandonada do Grupo Ferraz.
3. **Viagem** entre cidades: rodoviária (a pé) e rodovia (de carro), com tela de "viajando".
4. **Porto Dourado com cara de Brasil:** calçadão de ondas (já feito), orelhões, bancas, cais com contêineres e guindaste, quiosque, Fusca/Kombi, propagandas satíricas, prédios do Grupo Ferraz, delegacia, casa noturna Noite Dourada, Edifício Mirante (cobertura do Lucas), rodoviária.
5. **Motor de história em dados** (formato tipo JSON): passos `scene`, `goto`, `travel`, `interior`, `repair`, `steal`, `chase`, `fight`, `defend`, `escape`, `collect`, `choice`; diálogos com emoção/animação/câmera por fala.
6. **Sistema psicológico invisível** (empatia, ambição, agressividade), confiança da Helena, destino do Rafael, provas coletadas, negócios do império.
7. **4 finais:** O novo rei, A vingança, A verdade, Um novo começo.
8. Renomear protagonista para **Lucas** e título para **Santa Esperança: O Preço do Poder**.
