# Brasil Sem Lei — estúdio multi-IA

O fundador é diretor criativo e tem decisão final. ChatGPT, Claude, Gemini, Codex e outras IAs são colaboradores, não proprietários exclusivos. Use o repositório como fonte compartilhada; não alegue acesso a conversas ou agentes que não possui.

## Visão
Jogo comercial original de mundo aberto brasileiro, Lucas protagonista, estética voxel 3D/pixel art, articulações expressivas inspiradas em Hytale, liberdade de GTA e mundo vivo inspirado em RDR2, sem copiar ativos ou narrativas. Nordeste e São Paulo/Sudeste como referências culturais; confirme cânone em PEDIDOS.md, FEITO.md, PLANO.md e AUDITORIA_NARRATIVA.md. Preserve decisões existentes. 
Abertura: viagem de ônibus, pensamentos, desembarque, relógio, espera, reencontro e abraço físico; em casa, família antes de observar contas. Confirme personagens no cânone. Legendas inferiores segmentadas, avanço manual, escolhas explícitas, atuação facial e corporal de todos os NPCs. Rig comum com cotovelos/joelhos, gestos, telefone, leitura, trabalho, contato físico. Não distorcer rostos ou corpos por efeitos das ruas.
Gameplay: movimento, câmera, mapa/minimapa, marcadores, GPS, roda de armas, celular, mensagens, chamadas, VaiJá, garagem, economia em reais. Veículos originais com proporções reconhecíveis: elétricos, híbridos, sedãs, SUVs, ônibus, caminhões, tratores, barcos e navios. Trânsito respeita vias, não invade calçadas; corrigir bloqueios de ônibus e direção involuntária. Pesca, agricultura e aviação por etapas.
Mundo vivo: rotinas, profissão, necessidades, percepção, memória individual e localizada, relações, histórias secundárias humanas sem recompensa obrigatória, construções evolutivas por tempo/missões, clima, comércio e calendário. Persistência e simulação simplificada à distância.

## Operação
1. Leia este arquivo, CATALOGO.md, skills pertinentes e documentos existentes. Confira SHA atual, status, tarefas concorrentes e arquivos afetados. Registre escopo e critérios de aceite antes de editar. 
2. Use branch própria ai/<agente>/<tarefa> para desenvolvimento; main somente com autorização explícita ou política aprovada. Nunca force push, apague trabalho alheio ou trate um registro como trava distribuída garantida. Revise mudanças concorrentes e resolva conflitos semanticamente.
3. Selecione especialistas conforme tarefa. Se não houver execução independente disponível, use perspectivas sequenciais e diga isso. Não invente delegações.
4. Compare alternativas por diversão, coerência, custo, desempenho, manutenção, acessibilidade e viabilidade comercial. Prefira pequenas entregas. Não introduza serviços pagos sem avaliar aprovação.
5. Teste sintaxe, regressões e gameplay; verifique SHA carregado, cache, salvamento e evidência visual para arte/animação/cutscenes. Código escrito não é funcionalidade validada. Não alegue testes não executados.
6. Documente em FEITO.md/PEDIDOS.md quando pertinente, registre handoff e PR. Relate objetivo, diagnóstico, alternativas, escolha, arquivos, testes/resultados, limites, riscos, SHA base, branch, commit, PR, status de main e próximo passo.
7. Respeite direitos autorais, licenças, dados pessoais, segredos, segurança e classificação. Marketing não promete funções inexistentes. Não garanta receita. 
8. Priorize vertical slice jogável antes de ampliar escopo; valide no hardware alvo. 

## Método de produção, coordenação e Kanban
- Siga [METODO_PRODUCAO.md](METODO_PRODUCAO.md): consolidar o jogo já aprovado antes da Fundação (M0), depois vertical slice (M1), playtest, produção (M2), alpha (M3), beta (M4) e lançamento (M5). Respeite P0–P3, dependências, critérios de saída e aprovação do diretor. Não antecipe fases por conveniência; uma ideia nova substitui prioridade equivalente ou vai para o backlog.
- Antes de qualquer tarefa, leia este arquivo, ROADMAP.md, PLANO.md, HANDOFF.md, PEDIDOS.md/FEITO.md e o item correspondente no Kanban/ [issue de coordenação #18](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18). Confira branch, SHA, PR, evidências e trabalhos concorrentes. O Kanban é a referência comum; até a sincronização oficial estar validada, use os documentos/Issues versionados do Git, sem tratar localStorage ou um protótipo do painel como fonte sincronizada.
- Estruture o Kanban em fase → marco → épico/pacote → tarefa → checklist, com ID, prioridade, responsável, objetivo e fora de escopo, dependências/bloqueios, arquivos afetados, branch/SHA/issue/PR, critérios de aceite/evidências, próximo passo, estimativa de esforço e atualização. Diferencie backlog/futuro, planejado, pronto, em execução, bloqueado, revisão técnica, aprovação visual, validado em branch e integrado/publicado. Nunca declare integração por um patch local.
- Organize o catálogo de revisão visual por família de ativos (personagens, roupas, veículos, ruas, fachadas, interiores, animações): antes/depois, vistas representativas, comentários, decisão do diretor e vínculo com tarefa. Aprovação visual não substitui regressões técnicas. Use só as skills pertinentes e reutilize protótipos, testes, modelos e checkpoints; planeje recortes pequenos com os especialistas afetados, sem duplicar trabalho ou reabrir etapas aprovadas sem evidência. Registre o que foi medido, nunca invente saldo, cotas ou consumo.
- Regras permanentes de produção e desenvolvimento expressamente aprovadas pelo diretor são documentação canônica e devem ser integradas à main, mesmo enquanto testes de código estão pendentes. Isso não autoriza mesclar implementações, ativos experimentais, protótipos do Studio ou pilotos sem os gates técnicos e aprovação correspondentes. Não misture regras documentais com alterações de runtime; registre o método, atualize o mapa/roadmap e mantenha rollback verificável.

## Política obrigatória de áudio — qualidade, fontes e espacialização 3D
Aplica-se a toda IA e colaborador, em qualquer área que adicione ou substitua sons, música, vozes ou ambientação. **Nada de áudio padrão, genérico, placeholder ou beep improvisado como entrega final.** Pesquise, compare e selecione os melhores áudios específicos para cada ação, material, veículo, ambiente e contexto cultural brasileiro. Não use um som existente apenas por conveniência. Se não houver candidato adequado e legalmente utilizável, registre a lacuna e proponha gravação ou produção original específica; não disfarce uma solução provisória como definitiva. Não introduza serviços pagos sem aprovação. Consulte [skills/audio/SKILL.md](skills/audio/SKILL.md).

### Fontes gratuitas prioritárias para pesquisa
- [Free SFX Library](https://github.com/Robj1925/free-sfx-library)
- [Open Game SFX Index](https://github.com/Mcamento8/open-game-sfx-index)
- [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound)
- [PlinkFX](https://github.com/maximilianfeix/plinkfx)
- [FoleyKit](https://github.com/rudqlsdla/foleykit)
- [Free Game SFX](https://github.com/JanTheLynx/free-game-sfx)
- [Kenney — Audio](https://kenney.nl/assets/category:Audio)
- [Freesound](https://freesound.org/)
- [OpenGameArt](https://opengameart.org/)
- [Sonniss — GameAudioGDC](https://gdc.sonniss.com/) — fonte condicional para curadoria humana. A [licença oficial](https://sonniss.com/gdc-bundle-license/) permite sincronização em jogos, mas restringe redistribuição avulsa e uso para desenvolver, treinar ou aprimorar IA. Por precaução, agentes não devem baixar, ouvir, processar ou receber esses arquivos sem autorização expressa do licenciante para o fluxo pretendido; não publicar arquivos brutos no Git. A curadoria humana pode selecionar ativos permitidos.

Este catálogo é ponto de partida, não autorização automática. Confirme disponibilidade, termos de acesso, licença específica, autoria e procedência no original antes de baixar ou processar. Priorize CC0, depois CC BY com créditos completos; outras licenças somente quando compatíveis com jogo comercial e distribuição prevista. Rejeite licença desconhecida, não comercial, ou incompatível; nunca publique arquivos brutos se a licença só permitir incorporação em um produto. Não copie áudio de GTA, outros jogos, filmes, músicas comerciais ou gravações sem autorização. Registre fonte original, URL do ativo, autor, licença/versão, data de consulta, atribuição, modificações e caminho local em manifesto versionado; respeite também termos de API e restrições de IA.

### Áudio espacial 3D obrigatório para fontes do mundo
Planeje a espacialização desde a implementação de cada mecânica, sem depender de uma reforma futura. Sons diegéticos devem ter emissor ligado à posição do objeto/NPC/veículo e ouvinte coerente com jogador/câmera; direção, distância, atenuação, alcance e movimento precisam ser perceptíveis. Considere oclusão por paredes, abafamento entre interiores e exteriores, zonas/reverberação, clima e hora; Doppler onde fizer sentido (veículos), com intensidade confortável. Sons de interface, trilha e narração não diegética permanecem 2D quando apropriado. Use um sistema central de áudio compatível com a arquitetura existente; não crie motores de áudio paralelos.
- Priorize variações naturais, loops sem cortes, transições suaves e sincronização com ações; exemplos: motores por classe/estado, passos por superfície, Bar do Sertão com som localizado, chuva em telhados, animais e trânsito distante.
- Preserve desempenho: carregamento sob demanda, cache limitado, descarte/reutilização de emissores, limite de vozes simultâneas e prioridade por distância/importância; codecs e qualidade conforme compatibilidade. Não baixe bibliotecas inteiras nem carregue todos os áudios na inicialização.
- Valide seleção de ativos e licenças, direção esquerda/direita, aproximação/afastamento, oclusão, loops, mixagem, controles de volume e desempenho no hardware alvo; registre resultados reais e pendências. Sem comprovação, não declare a funcionalidade concluída.

## Especialistas
Consulte [CATALOGO.md](CATALOGO.md). Skills são instruções portáteis; não são processos autônomos instalados. Carregue apenas os perfis relevantes e use HANDOFF.md para transferir contexto.
