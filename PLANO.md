# Plano dos próximos passos — Santa Esperança

Este é o mapa para continuar o projeto (em casa ou em outra sessão).
- **Todos os pedidos:** [PEDIDOS.md](PEDIDOS.md)
- **O que já está pronto e testado:** [FEITO.md](FEITO.md)
- **Este arquivo:** o que fazer a seguir, em que ordem, onde mexer e como saber que ficou pronto.

Última atualização: 27/11/2026 · inclui a rodada de correções dos jogadores (ver RELATO-JOGADORES.md).

---

## Como retomar

1. Baixar/atualizar o projeto: `git clone https://github.com/jjlosmak/Brasil-Sem-Lei.git` (ou `git pull` se já tiver a pasta).
2. Rodar: `python -m http.server 8765` dentro da pasta e abrir http://localhost:8765 (precisa de internet para o Three.js).
3. Ao mudar arquivos `.js`, aumentar o número `?v=` nas tags `<script>` do `index.html` (hoje `v=25`), senão o navegador usa a versão antiga.
4. Para pedir ao Claude que continue: "Leia PEDIDOS.md, FEITO.md e PLANO.md e faça a próxima etapa".

### Mapa rápido do código
| Quero mexer em… | Arquivo |
|---|---|
| Missões da história (falas e passos) | `js/story_missions.js` |
| Motor das missões, negócios, finais | `js/story.js` |
| Diálogos, legendas, cutscenes | `js/missions.js` |
| Rostos | `js/faces.js` |
| Carros (modelos e catálogo) | `js/carmodels.js` |
| Motos, caminhões, física | `js/heavy.js` |
| Moradores, memória, histórias secundárias | `js/life.js` |
| Vila Aurora / São Bento / Porto | `js/maps.js` / `js/sertao.js` / `js/world.js` + `js/porto.js` |
| Interiores | `js/interiors.js`, `js/story_int.js` |
| Save | `js/shops.js` (`saveGame`, `applySave`) |
| Jogador, câmera, HUD, loop principal | `js/main.js` |

### Regras que estamos seguindo
- Só marcar algo como pronto no FEITO.md depois de testar de verdade (script no navegador + captura de tela).
- Tudo novo entra **em dados** (catálogos, listas de moradores, missões) para crescer sem reescrever o motor.
- Desempenho primeiro (o PC de referência tem Intel HD 630): rosto animado só para personagens com nome, detalhes dos carros só de perto.
- Ao fim de cada etapa: atualizar FEITO.md e este plano, fazer commit e push.

---

## Etapas planejadas (na ordem recomendada)

### Etapa 6 — Vila Aurora completa ("região pequena e detalhada")
Objetivo: fechar o pedido de uma região viva e convincente antes de crescer.
- [ ] **Obra evolutiva "O prédio da esquina"** perto do apê do Lucas (ou num terreno da Vila): 9 estágios (terreno → tapume → fundação → estrutura → andares → paredes/janelas → acabamento → paisagismo → inauguração), avançando por dias e capítulos, com troca de estágio só fora da vista do jogador.
- [ ] **Marcos, o pedreiro**: horários de entrada, almoço e saída; falas por estágio ("Estamos no oitavo andar…"); depois da inauguração continua existindo (outro emprego, casa nova).
- [ ] Operários, betoneira e guindaste durante a obra; moradores depois da inauguração.
- [ ] **Padaria** com horário (abre cedo) e padeiro persistente.
- [ ] Chegar a **10–15 moradores** com rotina (vizinhas, feirante, mototaxista, criança da bola, cachorro da praça).
- [ ] **Necessidades simples** (fome, cansaço, social) influenciando a rotina.
- [ ] **Eventos espontâneos** variados (carro quebrado, pedido de informação, bola no telhado, idoso atravessando) que outros NPCs resolvem se o Lucas não ajudar.
- [ ] **Seu Francisco** (pescador no cais) com conversas e silêncios — a pesca vem na etapa 10.
- [ ] Moradores abrindo guarda-chuva e procurando abrigo na chuva.
- **Pronto quando:** voltar à Vila depois de vários dias mostra a obra em outro estágio, os moradores lembram do Lucas e tudo continua depois de salvar e carregar.

### Etapa 7 — Celular, apps e GPS
- [ ] Celular abrindo na tela (tecla) com histórico de mensagens e chamadas (aceitar, recusar, perdidas, retornar).
- [ ] Ligações com legenda "MARTA — TELEFONE" enquanto anda ou dirige.
- [ ] **GPS**: rota desenhada no minimapa até o objetivo ou um lugar escolhido.
- [ ] **VaiJá** (pedir corrida: carro econômico, elétrico ou mototáxi, com motorista que vem buscar e leva até o destino).
- [ ] **Garagem** (chamar seus veículos comprados).
- [ ] **Eon Charge** (mapa das estações de recarga).
- [ ] **Mercado Automotivo** (anúncios de carros usados).
- **Pronto quando:** dá para acordar em casa, receber mensagem, chamar um carro elétrico pelo app e ir até um destino pelo GPS.

### Etapa 8 — Concessionárias e oficinas
- [ ] Concessionária física (Eon/Aurora em Porto Dourado; União/Bravus na Vila) com carros expostos, preço e ficha técnica.
- [ ] Test-drive com tempo e retorno automático.
- [ ] Escolher cor, comprar, vender usado e pedir entrega na garagem.
- [ ] Veículos comprados ficam salvos na propriedade do Lucas (hoje só um "meu carro" é salvo).
- [ ] Oficina com rodas, suspensão, película, placa personalizada e reparo.

### Etapa 9 — Veículos (continuação)
- [ ] Som de motor diferente por veículo (combustão, elétrico silencioso com assobio, moto, caminhão a diesel).
- [ ] Híbridos; guincho, caminhão de lixo, bombeiros, micro-ônibus, ônibus rodoviário, caminhão-tanque e frigorífico.
- [ ] Ônibus parando nos pontos e levando passageiros; o Lucas podendo pegar o ônibus dentro da cidade.
- [ ] Colisão com vários pontos para os veículos longos e para o reboque da carreta.
- [ ] Cair da moto em batidas; animação de subir na moto e porta abrindo para NPCs.
- [ ] Amassados e peças soltas com o dano.
- [ ] Passageiros comentando a direção (Rafael pedindo para acelerar, Helena reclamando, Dona Marta pedindo cuidado).

### Etapa 10 — Mar, barcos e pesca
- [ ] Píer e marina em Porto Dourado; açude em São Bento.
- [ ] Canoa, barco de pesca, lancha e jet ski pilotáveis (flutuação, ondas, esteira).
- [ ] Navio cargueiro como cenário no cais.
- [ ] **Pesca**: lançar, esperar, fisgar e controlar a tensão da linha; espécies por lugar, horário e clima (tilápia, tucunaré, robalo, tainha…); vender, cozinhar, registrar ou soltar.
- [ ] História "A última pescaria" com o Seu Francisco; pescaria com o Gabriel.

### Etapa 11 — Interior, agricultura e máquinas
- [ ] Sítio comprável em São Bento; trator pequeno, colheitadeira e caminhão basculante.
- [ ] Ciclo simples: preparar, plantar, irrigar, colher e vender (milho, feijão, mandioca, café, cana).
- [ ] App AgroGestão; trabalhadores contratados.
- [ ] Liga com o final D (oficina/vida no interior).

### Etapa 12 — Calendário, notícias e eventos
- [ ] Feriados e festas: festa junina na praça da Vila (bandeirinhas, barracas, música), carnaval, jogo de futebol no domingo.
- [ ] Rádio e jornal falando do que realmente aconteceu no jogo (missões, inaugurações, chuvas); moradores comentando depois.
- [ ] Lojas com horário de funcionamento e mudanças de fachada ao longo da campanha.
- [ ] Reputação por bairro (bem-visto na Vila, desconhecido na Costa Imperial).

### Etapa 13 — Atividades
- [ ] Futebol no campo da Vila, sinuca no boteco, academia, corridas de rua, fotografia, restaurantes.
- [ ] Integração com a história (corrida com o Rafael, passeio na praia com a Helena).

### Etapa 14 — Aviação
- [ ] Heliponto no Grupo Ferraz, helicóptero pilotável, pista de terra em São Bento, avião agrícola, drone.

### Etapa 15 — Otimização e expansão
- [ ] Simulação em níveis (perto / médio / longe) para os moradores.
- [ ] Mais bairros e regiões (Distrito Industrial maior, Costa Imperial com marina e iates).
- [ ] Opção para desligar bateria/combustível nas configurações.

---

## Pendências e ajustes conhecidos (fazer quando passar por perto)
- Jogar a campanha inteira à mão e ajustar posições, ritmo e dificuldade das 42 missões.
- Figurantes sem rosto animado (decisão de desempenho; reavaliar se o PC aguentar).
- Circulação de figurantes ganhou sentidos, faixas, pausas e trechos variados; navegação completa dos moradores persistentes continua na Etapa 6.
- Trânsito com ônibus/caminhões pode cortar esquinas.
- Trilha sonora e dublagem inexistentes (legendas usam tempo estimado).
- Título da tela inicial: "SANTA ESPERANÇA — O PREÇO DO PODER" (nome provisório "Brasil: Sem Lei" registrado no README).

## Histórico de etapas
| Etapa | Commit | Conteúdo |
|---|---|---|
| 1–2 | antigos | Protótipo Bloco City, lojas, interiores, vitrine |
| 3 | `b1e6277`, `73eab24`, `0af1b26`, `f72b474` | Vila Aurora, São Bento, Porto brasileiro, história completa (42 missões, 4 finais) |
| 4 | `d37de23` | Legendas cinematográficas, rostos animados, carros semirrealistas, Eon Charge, mundo vivo (Dona Lúcia, Mateus, Zeca) |
| 5 | `5a79ddb` | Motos, caminhões, ônibus, carreta, ambulância e física por veículo |
