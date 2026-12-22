# Brasil Sem Lei — Método de produção

Documento de referência do estúdio. Decisão do diretor criativo em 15/12/2026: preservar esta sequência e iniciar a etapa 1. As etapas posteriores dependem da aprovação individual, sem alterar a visão original.

## Sequência oficial de trabalho

1. Fundação: controles, câmera, trânsito, colisões e save estáveis.
2. Vertical slice: primeira experiência completa de Lucas, da chegada de ônibus à primeira missão, com arte e NPCs representativos.
3. Playtest: pessoas jogam sem nossa ajuda; corrigir onde travam, se perdem ou perdem interesse.
4. Produção: expandir os sistemas aprovados para as cidades e missões com padrões reutilizáveis.
5. Alpha: campanha inteira jogável, incluindo os finais.
6. Beta: congelar funcionalidades novas, polir, equilibrar e otimizar.
7. Lançamento: build, licenças, loja, divulgação e suporte.

## Etapa 1 — Fundação (aprovada para início, não concluída)

- [x] Revisão do estado já documentado de Porto Dourado: piloto 7 testes funcionais; 8 medições RTX 5060, ~71 FPS seco/~69,9 chuva; regressões de transições em Chromium na nuvem, não no hardware nativo.
- [ ] Confirmar branch, SHA, concorrência e preservar main; recuperar pacote exato do piloto, sem refazer trabalho aprovado.
- [ ] Executar em JJ ociosa: Novo Jogo e Continuar; Porto → Vila → Sertão → Porto por carro e ônibus; interior durante a ativação e retorno; dirigir mesmo/outro carro com teclado, câmera e colisões; save de teste com recarga; regressão da Linha 230 e laboratório; chuva e fallback legado. Medir desempenho somente em hardware real, com comparação pareada e preservar logs.
- [ ] Corrigir apenas bloqueios P0 demonstrados, com teste reproduzível e rollback; reavaliar recorte de Vila Aurora após aprovação dos critérios de Porto, sem ativação global por impulso.
- [ ] Apresentar evidência da fundação e solicitar aprovação da etapa 2. Não marcar concluído sem resultados, nem integrar main sem critérios e autorização conforme AGENTS.md.

Situação em 15/12: a JJ está offline; validação nativa pendente. Primeiro passo é preparar o recorte e conferir os checkpoints já existentes. Nenhum teste novo alegado.

---

**Proposta de método de produção | 15 de dezembro de 2026**

Brasil Sem Lei não precisa virar um projeto corporativo nem abandonar as ideias do Jé. A proposta é usar a disciplina de produção dos estúdios grandes, a limitação de escopo dos indies e a identidade original já definida. O objetivo é terminar uma versão jogável, divertida e comercialmente apresentável, sem multiplicar sistemas antes de provar que funcionam juntos.

# 1. O que estúdios bem-sucedidos fazem

- **Ubisoft (AAA):** a visão vem antes da produção massiva. Na concepção, protótipos e pesquisa provam ideias; na pré-produção, desenvolvem-se ferramentas e uma primeira experiência jogável; depois vêm produção, alpha, beta e aprovação final. [Processo criativo oficial](https://www.ubisoft.com/en-us/company/how-we-make-games/creative-process).

- **Naughty Dog (AAA):** David Shaver descreve uma pipeline em que o layout simples da fase, com pontos narrativos e de jogabilidade, é testado e iterado antes de receber arte final. [GDC 2018](https://media.gdcvault.com/gdc2018/presentations/DShaver_Invisible_Intuition_GDC2018.pdf#page=11).

- **Ghost of Tsushima (AAA):** a Sucker Punch criou regras e ferramentas capazes de distribuir elementos de ambiente em escala, dentro de limites de renderização, em vez de tratar milhões de objetos como trabalho manual isolado. [GDC 2021](https://gdcvault.com/play/1027352/Samurai-Landscapes-Building-and-Rendering).

- **Eastshade (indie):** seu desenvolvedor relata ter refinado a região inicial até representar a aventura final. Construir na ordem em que o jogador encontra as coisas facilitou priorizar o que faltava. [Postmortem de Danny Weinbaum](https://www.gamedeveloper.com/business/postmortem-eastshade).

- **Hades (indie):** foi concebido para evoluir por módulos, mantendo a visão dos criadores e aprendendo com feedback de jogadores durante o acesso antecipado. [Supergiant Games](https://www.supergiantgames.com/blog/hades-faq/).

Não existe receita garantida de sucesso comercial. A convergência útil é reduzir risco cedo, testar com pessoas, usar processos reproduzíveis e só multiplicar o que já foi validado.

# 2. Identidade que não vamos sacrificar

**Fantasia do jogador:** viver como Lucas em um Brasil fictício de mundo aberto, com liberdade de ação e consequências humanas. A estética voxel pintada, o reconhecimento cultural e a presença dos moradores precisam diferenciar Brasil Sem Lei de um clone genérico de GTA.

Três pilares propostos:

1. **Liberdade com controle responsivo:** andar, dirigir, explorar e interagir sem lutar contra a câmera ou a física.

2. **Brasil vivo e humano:** bairros reconhecíveis, comércio, família, personagens, rotinas, histórias locais que mudam com as escolhas.

3. **Progressão com propósito:** missões e atividades que geram oportunidades, recursos e consequências, não uma lista de minijogos desconectados.

**Loop a validar:** explorar → encontrar objetivo ou pessoa → escolher/agir → receber consequência/recompensa → descobrir nova oportunidade. É uma hipótese de design, não comprovação de diversão. Só um playtest com pessoas pode dizer se funciona.

# 3. Onde o projeto está realmente

O repositório já tem documentação de visão, 3 cidades, 42 missões e 4 finais registrados (testes por missão, não uma campanha inteira jogada). Também já há laboratório de trânsito, GPS, veículos, NPCs e sistemas de mundo vivo. [AGENTS.md](https://github.com/jjlosmak/Brasil-Sem-Lei/blob/main/AGENTS.md) | [ROADMAP.md](docs/arquivo/ROADMAP.md) | [PLANO.md](https://github.com/jjlosmak/Brasil-Sem-Lei/blob/main/PLANO.md) | [FEITO.md](https://github.com/jjlosmak/Brasil-Sem-Lei/blob/main/FEITO.md).

O problema não é falta de ideias nem ausência de progresso. É que a documentação atual lista muitos sistemas concluídos individualmente enquanto a experiência inteira ainda precisa de validação integrada. Piloto de Porto Dourado: 7 testes funcionais iniciais, 8 comparações RTX e regressões na nuvem; as transições em hardware e a expansão segura ainda aguardam. A arte de Vila foi validada em recorte, mas isso não comprova toda a cidade. Portanto, estamos na **consolidação do vertical slice**, não em beta ou reta final.

# 4. Nova ordem de produção

| Marco | Entrega esperada | Só avança quando |
|---|---|---|
| M0 — Fundamento | Controles, câmera, save e trânsito confiáveis | Testes e partida real reproduzível, sem regressão bloqueadora |
| M1 — Vertical slice | Abertura, primeiro bairro, casa, objetivo, deslocamento e atividade com consequência | Alguém joga do início ao fim sem ajuda; feedback observado; qualidade visual representativa |
| M2 — Produção | Expandir os sistemas validados para bairros e missões | Regras de ruas, NPCs, assets e missões reutilizáveis; regressões e desempenho dentro dos limites |
| M3 — Alpha | Campanha do início aos finais com sistemas essenciais conectados | Toda a história jogável; nenhum ponto que impeça progredir; saves recuperáveis |
| M4 — Beta | Escopo fechado; balanceamento, acessibilidade, otimização e correções | Testes externos, matriz de hardware, qualidade de vida e erros críticos resolvidos |
| M5 — Lançamento | Build, licenças, página da loja, comunicação e suporte | Candidato revisado e aprovado pelo Jé; nenhum recurso inexistente prometido |

Os números destes marcos são de planejamento de produção, não uma renumeração dos Marcos 8/9 do trânsito já existentes.

# 5. Priorização por experiência, não por quantidade

| Prioridade | Critério | Exemplos agora |
|---|---|---|
| P0 | Impede jogar, progredir ou preservar dados | Trânsito travado, carro conduzido sem intenção, colisões, câmera/escala erradas, save quebrado |
| P1 | Valida um pilar do vertical slice | Abertura e reencontro, primeira missão, deslocamento pelo bairro, NPC com rotina e consequência, HUD claro |
| P2 | Melhora algo já funcional | Buracos, calçadas, postes, fachada, animação, áudio, detalhamento de lugares visitáveis |
| P3 | Expande escopo sem provar a experiência inicial | Mais cidades, grandes catálogos, novas profissões, aviação e sistemas sociais complexos |

P2 não significa que arte não importa: uma rua precisa ter identidade, navegação legível e acabamento representativo no slice. O que fica para depois é remodelar todas as ruas antes de provar esse padrão. P3 vai para o banco de ideias, sem ser apagada. Se uma ideia nova entra na próxima entrega, deve substituir uma prioridade equivalente, não somar escopo automaticamente.

# 6. Como executar cada bloco

1. Leia AGENTS, docs/ESTADO.md, docs/PROXIMOS.md, Issue #18 e últimos commits; identifique a versão realmente testada, não só o plano escrito.

2. Defina uma experiência do jogador como objetivo e limite o trabalho em progresso a um bloco principal; pesquisas ou arte independente só quando não colidem com o trabalho crítico.

3. Descreva o problema, uma hipótese, alternativas, arquivos afetados e critérios de aceite antes de editar. Protótipo simples para riscos novos.

4. Implementar em branch isolada e testar sintaxe, regressões e uma sessão real, com saves de teste. Use ferramenta modular, catálogo, regras geométricas e perfis de nível de detalhe, em vez de correções por exceção.

5. Comparar antes/depois no mesmo cenário, seed e hardware; registrar FPS e p95 com variação entre repetições. RTX 5060 mede a máquina atual do Jé; confirmar separadamente o mínimo pretendido (PLANO registra Intel HD 630 como referência). Não generalizar métricas de um piloto.

6. Demonstrar ao Jé com vídeo curto e evidência do que funciona. O diretor criativo aprova escopo e integração; preservar rollback, main e trabalho das outras IAs.

**Definição de pronto:** funciona na experiência normal, não apenas no laboratório; sem erros críticos ou regressões; teste, captura e SHA preservados; documentação atualizada; próximo passo e dívida técnica claros. Uma alteração local não é lançamento.

# 7. Primeiro recorte jogável recomendado

Usar a sequência inicial já imaginada: Lucas chega de ônibus, reencontra o irmão, visita a casa da Dona Marta, recebe um objetivo coerente, atravessa um bairro a pé ou de carro, interage com um morador/comércio e completa a primeira atividade com consequência. Não precisamos implementar todas as 42 missões para provar essa pequena jornada.

**Checklist de avaliação do recorte:**

- [ ] Iniciar Novo Jogo e completar a sequência sem comandos de depuração nem pular cenas obrigatórias.

- [ ] Câmera, escala, abraço, diálogo, legendas e controle percebidos como naturais.

- [ ] Trânsito respeita vias e jogador mantém controle ao dirigir, inclusive durante transições.

- [ ] Entrar e sair de interior, salvar e recarregar sem perder progresso.

- [ ] Possível cumprir o objetivo usando informação que o jogo oferece, sem explicação da Lia.

- [ ] Arte de um trecho representativo consistente, sem prometer que todos os bairros estão prontos.

- [ ] Observar 3–5 jogadores independentes, se o Jé autorizar; registrar onde ficam perdidos, deixam de jogar e o que querem repetir.

Critérios não são resultados de testes realizados; este é o plano de aceitação. As metas precisas de tempo e FPS serão fixadas após medir o estado real e validar o hardware mínimo.

# 8. Próximo passo concreto

**Concluir a validação já preparada das viagens, controles e interiores do piloto de Porto Dourado na JJ**, quando estiver livre e com o orçamento autorizado conforme a regra existente. Se aprovado, testar o recorte inicial de Vila Aurora, com fallback e regressões. Não mexer em main nem expandir para outras cidades por impulso.

Em seguida, executar a primeira sequência do jogador como um todo e priorizar apenas o primeiro ponto que quebra a experiência. Ao completar o vertical slice, planejar produção em lotes de conteúdo reutilizável e demonstráveis.

Para o canal Jê em Construção, cada marco fechado vira conteúdo autêntico: problema real → hipótese → solução → teste → resultado, sem inventar ganhos nem atrasar a produção por vídeos.

# Regra do estúdio

**As ideias do Jé continuam sendo a visão criativa; a metodologia decide a ordem de execução.** Nenhuma ideia precisa morrer porque não é prioridade agora. O critério é o que mais aumenta a qualidade do recorte jogável e reduz o risco de não terminar o jogo.

## Diretriz consolidada em 22/12/2026
A sequência e os critérios acima são permanentes. Antes da Fundação (M0), concluir a consolidação das funcionalidades aprovadas com validação integrada, regressões e hardware-alvo; o histórico datado de 15/12 não é um atestado de progresso atual. As regras definitivas de desenvolvimento e planejamento devem ficar na main, enquanto implementação experimental e pilotos de jogo ficam isolados até os gates e aprovação. Consulte também as diretrizes de coordenação e áudio em AGENTS.md. O Kanban/roadmap e o mapa mental descrevem escopo e estado; atualize-os com evidência, sem declarar uma fase concluída por ter código ou protótipos. A publicação das regras não integra código nem avança o marco.

## Prioridade aprovada em 22/12/2026 — demo até 31/12
- **Objetivo interno, condicionado aos gates:** entregar uma demo representativa e jogável até 31/12/2026. Não prometer lançamento comercial completo ou receita. Manter a identidade brasileira e qualidade do recorte; a expansão do restante do mundo, campanhas extensas e port para outras plataformas ficam no backlog.
- **Hardware de referência mínimo:** Intel Core i5-7500, Intel HD Graphics 630 integrada, computador PE-NIT-10, Windows/Edge D3D11. Priorizar estabilidade no preset Leve, inicialmente visando cerca de 30 FPS sustentados, tempo de quadro e ausência de travamentos. Testar o mesmo cenário, seed e configuração em ordens pareadas, registrar FPS/p95/quadros longos, população, controles e save. Se o cenário ficar abaixo da meta, diagnosticar e otimizar; não esconder falhas nem cortar mecânicas/identidade por conveniência. RTX 5060 é hardware complementar, não a única referência de aceite. Uma GPU mínima aprovada não garante todos os computadores.
- **Gate de integração:** o diretor autorizou integrar na main pacotes de código somente após testes e retestes reais, revisão independente da equipe beta, ausência de regressões/bloqueios com impacto no recorte, preservação de saves, rollback e análise de concorrência. Consolidar os pilotos existentes e as regras canônicas (AGENTS e áudio) sem sobrescrevê-las; código experimental continua em branches até demonstrar o aceite.
- **Recorte:** Novo Jogo → chegada de ônibus → reencontro → casa/objetivo → exploração/deslocamento → interação/atividade com consequência e encerramento claro de demo. Controles, câmera, trânsito, NPCs, feedback, som e salvamento precisam ser coerentes. Não expandir mapa ou sistemas além do que essa jornada precisa. Playtest sem comandos de depuração nem ajuda dos desenvolvedores; corrigir bloqueios observados antes de polir o resto.
- **Sequência de trabalho proposta:** 22–23/12 consolidação e gate mínimo; 24–26/12 fechar percurso jogável; 27–28/12 playtest e correções; 29–30/12 regressões, preparação da build; 31/12 candidato de demo e decisão do diretor. Ajustar pela evidência, não pelo calendário. Steam e Roblox são possibilidades de distribuição futura, não autorização de publicação, pagamento ou migração agora.

## Decisão do diretor em 22/12/2026 — organizar antes de lançar a demo
Esta decisão é posterior à prioridade "demo até 31/12" acima e vale onde as duas diferem. A base é organizada primeiro, e a demo sai depois, já no padrão novo. A Fundação (M0) pode começar antes do fechamento da demo. Continuam valendo os gates de qualidade, o hardware de referência, a proteção dos saves e a aprovação do diretor. Ordem e critérios: [docs/PROXIMOS.md](docs/PROXIMOS.md).
