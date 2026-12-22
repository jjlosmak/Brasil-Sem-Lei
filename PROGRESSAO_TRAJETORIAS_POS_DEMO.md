# Brasil Sem Lei — trajetórias, trabalho e negócios (M2+)

Direção aprovada pelo diretor em 22/12/2026. Especificação de design econômico/narrativo pós-demo, não implementada. O método canônico condiciona M2 à consolidação, Fundação M0, vertical slice M1 e playtest. Nenhum recurso abaixo deve virar promessa da demo.

## 1. Uma história, três caminhos reais

O objetivo não é oferecer três campanhas desconectadas. Lucas pode resolver seus problemas por caminhos distintos, com consequências nas mesmas relações e acontecimentos centrais.

| Rota | Recompensa | Custo e consequência | Experiência desejada |
|---|---|---|---|
| Lícita | Renda gradualmente crescente, estabilidade, patrimônio e reputação por trabalho | Tempo, investimentos, manutenção, salários, prazos; crescimento lento porém possível sem grind abusivo | Sair do trabalho informal à própria empresa e construir vínculos |
| Criminal fictícia | Ganhos maiores por algumas missões, acesso rápido a oportunidades e recursos | Exposição, consequências narrativas, risco de prisão e perda de recursos fictícios, relações abaladas | Pressão e consequências, não um atalho dominante nem tutorial de delitos |
| Mista | Diversidade de atividades, flexibilidade e capital variável | Conflitos familiares/profissionais, perda de confiança, risco e custos concorrentes | Escolhas difíceis; possibilidade de mudar de rumo sem apagar o passado |

Não trancar o jogador em um rótulo inicial. Decisões e histórico definem caminhos; permitir mudança de rumo com transições narrativas claras. Não afirmar que a rota lícita é menos divertida: investir em tarefas, situações e relações tão interessantes quanto a perseguição ou ação. Recompensas, riscos e perdas criminais são **abstrações ficcionais**, nunca métodos reais para ocultação financeira, fraude, evasão ou lavagem. Regras de elegibilidade de negócio e regularização aparecem como estados fictícios visíveis (inapto/pendente/regular), custos e decisões narrativas de alto nível — sem simular procedimentos de ocultação reais. Revisar o roteiro de 42 missões e finais antes de alterar gates obrigatórios; atualmente M04/M05 incorporam escalada criminal canônica, portanto a opção de seguir somente lícito precisa de conexões alternativas e convergência planejadas, não apenas uma opção de menu falsa.

## 2. Três profissões e progressão

**Oficina**: trabalhador na oficina → pequena oficina própria em mau estado (sem confundir com a herança do Seu Antônio no roteiro) → melhorias de bancada/ferramentas → serviço de lavagem/lava-rápido → equipamento especializado e, futuramente, categoria elétrica/híbrida fictícia → contratação de equipe e ampliação → megaoficina. Usar minigames de conserto/lavagem já previstos e pedidos/agenda. Evolução muda visual e capacidade real; sem simular manutenção técnica de veículos reais. A oficina própria precisa ter trajetória legítima de aquisição compatível com a história e alternativa à herança.

**Motoboy/frete**: entregas individuais pelo RangoJá/serviço local → reputação por pontualidade/regularidade → aquisição de motos/carga → pequena central → aluguel de veículos e contratação de NPCs → central maior com gestão delegada. Reaproveitar GPS, rota/entrega, policiamento ficcional existente e persistência. Disponibilidade de entregadores, manutenção, remuneração e cancelamentos como estados simples; evitar simular dezenas de rotas off-screen.

**Pizzaiolo**: trabalho de cozinha por pedidos com minigame curto e contextual → administrar balcão e pedidos → comprar/alugar pequena pizzaria → combinar atendimento/retirada/entrega → contratar equipe e aumentar capacidade. Reutilizar UI de pedidos/comércio e RangoJá, não construir plataforma própria independente. Forno/insumos, qualidade e atraso são indicadores de jogo; sem menus complexos de contabilidade.

Regra comum: experiência → habilitação → investimento → capacidade → novas atividades → equipe/delegação → resultado. Cada upgrade mostra benefício/compromisso concreto. O jogador pode participar pessoalmente ou delegar parte do trabalho; não transformar o jogo em planilha obrigatória.

## 3. Economia abstrata e mensurável

- Primitivas reutilizáveis: saldo/receitas/despesas, propriedade, nível de melhoria, capacidade, contratos, equipe, manutenção, confiança local, estado de regularização fictício e histórico de escolhas. Evitar criar três motores econômicos.
- Balancear com tempo de jogo, não estimativas de faturamento real. Exemplo hipotético de calibração: trabalho estável = índice 100 de retorno por período; atividade criminal ficcional pode ter prêmio instantâneo 150–250, mas exposição, perdas e consequências podem tornar retorno acumulado incerto. Mistura não deve dar todas as vantagens ao mesmo tempo. Os exemplos do diretor são R$10 por entrega comum de motoboy e recompensas ficcionais de R$1.000, R$1.500 ou R$3.000 conforme complexidade das missões criminais. Valores são alvos de teste de design, não dados de economia real. Comparar retorno líquido, tempo, taxa de conclusão, oportunidades, custo de recuperação, variedade e satisfação.
- Imprevistos do empreendedor brasileiro devem aparecer como eventos de jogo: funcionário que falta, cliente que reclama, atraso, demanda irregular e manutenção. Dar ao jogador escolhas de resolver, delegar ou reorganizar o serviço, com consequências justas. Reinvestimento e salários agregados por dia/semente, com simulação distante leve, sem precisar renderizar funcionários fora do raio. Não cobrar manutenção ilimitadamente enquanto jogador está ausente; permitir recuperação de crise. Limites claros e feedback sobre risco. Nenhuma rota deve fazer softlock, perder progresso irrecuperável ou obrigar ação ilícita para desbloquear profissão.
- Consequências narrativas por estados e eventos explícitos, não por um sistema obscuro de pontuação universal. Se houver legalidade em jogo, não demonstrar técnicas praticáveis de crime; a penalidade deve ser legível e a possibilidade de mudança do personagem deve existir.

**Estados de dinheiro no jogo (esclarecimento do diretor):** distinguir carteira, saldo bancário protegido e recursos ilícitos marcados/indisponíveis para investimento. Morte ou prisão pode fazer perder a carteira; valores marcados não devem virar patrimônio imediatamente. Uma mecânica ficcional de regularização/conversão abstrata, com custos, tempo e consequências, permite liberar parte dos recursos para a economia do jogo; pode associar-se a um empreendimento fictício como evento narrativo, sem reproduzir procedimentos reais ou oferecer instruções de ocultação. A rota lícita pode investir renda normalmente, de modo que a diferença de prêmio bruto não garanta superioridade financeira da rota criminal. Os detalhes da interface, proteção, perdas e conversão serão balanceados em playtest.

## 4. Reservas de terreno — o que cabe pensar agora

Antes da demo, somente **ficha de reserva**, sem novo mapa, interior ou sistema: no mapa existente, designer de mundo identifica áreas candidatas e registra coordenadas/contorno (após verificar mapa real), acesso viário e pedestres, inclinação/calçada, conexões, limites, interferência com missões/trânsito/colliders, uso atual e capacidade por fase. Não escolher lote às cegas.

1. Oficina: pequena oficina + área de expansão e lavador futuro adjacente; chegada e saída de veículos sem colocar baias na rua. Não ocupar a oficina narrativa do Seu Antônio sem decisão específica.
2. Central: ponto de bairro para motos e pequeno pátio/depósito de carga com acesso a ruas existentes; futura expansão ligada a conexão de Porto, sem abrir o mapa agora.
3. Pizzaria: fachada/lote comercial já compatível com calçada/retirada; estacionamento e espaço de serviço futuro, sem construir interior até M2.

Registrar como `reserve-only`, desenho simples e dependências; sem collider/trigger novo, sem tirar casa aprovada, sem mostrar placa promessa de negócio disponível. Se não houver lote seguro, reservar intenção no backlog e pesquisar depois. Arte de um conjunto não exige construir todas as fases de crescimento hoje.

### Candidatos de reserva em Vila Aurora (22/12/2026; leitura estática do mapa)

| Negócio | Região candidata (coordenadas x/z do jogo) | Observação |
|---|---|---|
| Oficina própria abandonada | Oeste, lado sul da Rua principal: x −145 a −127, z 6029 a 6048 (~18 × 19 m) | Distante da oficina narrativa; prever acesso/área de manobra fora da faixa. |
| Central de motofrete e aluguel | Leste da Rua Escadaria: x 8 a 27, z 5967 a 5980 (~19 × 13 m) | Acesso oeste; preservar calçada e separar da oficina Antônio. |
| Pizzaria | Oeste da Rua Escadaria: x −21 a −8, z 5967 a 5980 (~13 × 13 m) | Acesso leste, possível expansão posterior; preservar terraço e vizinhança. |

São sugestões documentais, **não lotes certificados ou construídos**. O desenho estático não demonstra colisores, ocupações dinâmicas, inclinação, visibilidade/entrada ou fluxo de tráfego em execução. Antes de construir, revisar o render/colisores em duas sementes, simular acesso e manobra, preservar terreno, rotas e habitantes aprovados e ajustar o lote se houver conflito.

## 5. Marcos de execução após demo

| Marco | Trabalho e critério de saída |
|---|---|
| Antes M2 | Auditoria do roteiro e economia atual; mapa de decisões e convergências, três trajetórias escritas e revisadas; escolher um ramo piloto (recomendo oficina) e lotes reservados em documentação. Sem editar runtime antes dos gates M0/M1. |
| M2.1 | Vertical de profissão oficina: emprego→ganho→compra/melhoria de um negócio→nova oportunidade. Testes de saldo, custo, cancelamento, save/reload, todos os fluxos de acesso, Intel. Confirmar que pode prosperar sem crime. |
| M2.2 | Contratos, equipe e gestão distante modular. Simular dias e despesas com estado agregado, evitar duplicar crédito, falência recuperável; desempenho não perde orçamento. |
| M2.3 | Reaproveitar contratos/economia para motoboy e pizzaria, um módulo por vez. Missões legais/ficcionais/mistas convergem em estados narrativos autorizados, sem refazer mapa/campanha whole. |
| M3 alpha | Campanha inteira jogável pelas três rotas relevantes; dinheiro não obriga uma única rota, escolhas têm consequências coerentes, save/retomada e NPCs. |
| M4 beta | Playtest externo de diversão/variedade, tempo para upgrades, risco/recompensas, acessibilidade e hardware modesto; corrigir exploits de economia e loops repetitivos; congelar escopo. |
| M5 lançamento | Conteúdo, classificação, licenças, build e loja revisados; comunicação e suporte, sem alegar funções futuras nem garantir rentabilidade. |

## 6. Dependências, responsáveis e próximo passo

O checkout consultado já tem `ST.props`, `ST.dirty`, `buyProp` e catálogo PROPS em `js/story.js`, RangoJá/delivery e VaiJá em `js/apps.js`/`js/delivery.js`, oficina/minigame em `js/workshop.js`. São pontos de partida, não comprovação dos sistemas propostos. Não copiar nem duplicar a lógica de economia; remover simplificações antigas só em piloto compatível com saves.

- Gerente/analista: guardar proposta, rastrear dependências e garantir prioridade M2+.
- Lead game design/economia/narrativa: mapa de três rotas, catálogo de tarefas, parâmetros e reações.
- Designer de mundo/urbanismo/arte: reservas sem alterar runtime nem acessos aprovados.
- Programação/IA/persistência: integração modular, trabalhadores e economia agregada; QA/performance valida hardware e continuidade.

**Decisão de foco:** hoje apenas registrar essas regras como direção pós-demo e identificar espaço em documentação por autorização do diretor. O primeiro incremento após M1 é oficina legal com autonomia real, não três negócios simultâneos. Os demais usam o padrão que passar nos testes.
