# CV0-E5 · Casa da Dona Marta por dentro

Pedido em 08/12 após a prévia de arte da Casa 12. A fachada aprovada continua na branch de arte; este recorte parte de `a65721e` da branch estrutural e se limita ao interior. Não é integração das duas prévias nem alteração na main.

## O que já havia e o que mudou
A casa já tinha quarto do Lucas, quarto do Gabriel, banheiro, sala e cozinha em 14×11 u de área útil. A cozinha não tinha limite visual frente à sala. Em vez de reconstruir todo o interior e mover a mesa das contas, foi criada uma divisória curta com passagem de madeira, cerca de 2,8 u de largura, e verga a 2,60 u. A bancada ganhou tampo, pia, torneira e armário aéreo. As peças da bancada ficam sobre o móvel que já colidia; a única caixa nova em planta é a da parede curta. Quartos, banheiro, cama de salvar, portas, garagem, mesa das contas, a posição das cenas e a casca mantidos.

Arquivos: `js/house.js`, `index.html` (versão do script) e duas sondas novas. Não inclui uso novo dos móveis por Lucas/NPCs, repintura nem revisão de texturas internas. Iluminação, acabamento final e testes de cenas narrativas completas ficam para recortes separados.

## Testes
- `node tests/cidade-viva-marta-interior.cjs /copia/a65721e marta-int-base`
- `node tests/cidade-viva-marta-interior.cjs . marta-int-depois`
- `node tests/cidade-viva-marta-interior-compara.cjs tests/artifacts/marta-int-base tests/artifacts/marta-int-depois`

Chromium com o próprio jogo: capturas da sala, cozinha, quartos e banheiro; dez destinos livres e alcançáveis com o raio 0,35 do Lucas; caminhada real pela abertura, pelos dois quartos e pelo banheiro; contraprova de que a nova parede bloqueia sem bloquear a abertura. Diferença de colisão limitada a uma caixa interna, sem alteração de lote, acessos ou pontos de cena. Testados entrada da frente, garagem, início da missão 2 e restauração de save em perfil descartável. Não é medida de FPS ou teste de toda a missão.

Resultado confirmado nas sementes 20261207 e 20261208. A parede desloca para z local 0,625 a tentativa de caminhar em linha reta pelo retorno; pela abertura, a caminhada termina em z local −0,300. A caixa nova é interna ao espaço isolado: 2.011 → 2.012 colisores, os 2.011 restantes iguais. Três pontos de cena continuaram livres.

## CV0-E5b · Acabamento interior

A pedido do diretor, preservada a divisão entre sala e cozinha, os vãos e as peças de cena. A pintura interna agora usa reboco claro com marcas de tinta; sala e quartos mantêm tábuas de madeira, cozinha ganha cerâmica quente e banheiro azulejo frio. As três janelas internas recebem textura pixelada de vidro com reflexo pintado, não visão real do lado de fora. Madeira dos móveis e marcos, tecido do sofá, tapetes e camas, acabamento dos eletros, cuba, bancada e folhagem passam a ter padrões próprios. Os papéis da mesa continuam legíveis e não foram reposicionados.

Só a Casa da Dona Marta: troca de materiais depois da geração do mundo, sem texturas globais, malhas novas ou alteração de física. 77 superfícies receberam texturas 64×64 com filtro nearest e mipmaps. A/B em Chromium, sementes 20261207/08: 134 malhas, 2.012 colisores, objetos e população inicial iguais; as cinco vistas (sala, cozinha, quarto do Gabriel, banheiro e quarto do Lucas) mudam no render com as mesmas 150/87/136/79/81 chamadas de desenho no ensaio renderizado. Dez destinos, quatro travessias e três âncoras mantidos; porta, garagem, início da missão 2 e restauração de save passaram. Não é prova de FPS nativo ou funções novas de NPC.

Reprodução: `BROWSER_PATH=/caminho/chromium node tests/cidade-viva-marta-acabamento.cjs <checkout> <rótulo>` para base e candidato; `node tests/cidade-viva-marta-acabamento-compara.cjs <prefixo-base> <prefixo-candidato>`. Use `BSL_CV_SEED=20261208` para a segunda semente. Branch de estrutura, nenhum merge com arte ou main.

## CV0-E5c · Materiais com contraste, sem ruído universal (08/12)

Base `7341c72`, branch `ai/dot/cidade-estrutura-marco-0`. Diagnóstico visual: grão repetido sobre eletrodomésticos, bancada, vidro e alvenaria fazia superfícies distintas parecerem o mesmo papel pintado. O objetivo é reconhecer o material e o objeto tanto na vista geral como de perto, mantendo a identidade brasileira, a planta, os colisores e as cenas.

Referências primárias: [guia de arte do Hytale](https://hytale.com/news/2025/12/an-introduction-to-making-models-for-hytale) prioriza silhuetas legíveis e luz/sombra pintadas, sem PBR complexo; [Minecraft Creator: PBR](https://learn.microsoft.com/en-us/minecraft/creator/documents/vibrantvisuals/pbroverview?view=minecraft-bedrock-stable) separa a cor da resposta à luz. Para o BSL, preferimos aplicar a distinção visual com planos de cor, detalhe por face e iluminação existente. Descartamos material global, texturas importadas e um pipeline PBR novo para esta casa.

- Esmalte da geladeira sem grão; puxadores, junta e ímã pintados apenas na frente; laterais lisas. Fogão com chapa lisa, quatro bocas, comandos e vidro escuro; gabinete com divisões pintadas. Uma textura por objeto, sem mexer nas caixas físicas. Três geometrias locais com UV própria, sem editar cache compartilhado.
- Reboco e cerâmica com detalhe mais discreto, louças e inox sem granulado; vidro com um reflexo largo em vez de listras e ruído. Madeira e tecido continuam com direção de veio e trama.
- Filtro de barro decorativo, fosco, com frisos e variação sutil; corpo e torneira em duas malhas, totalmente sobre o móvel existente. Sem interação, transparência real de janela ou mudança de layout.
- Arquivos: `js/house.js`, `js/story_int.js`, `index.html` (cache), sonda e comparador. Não integra arte/campanha ou altera main.

### Reprodução
Use Node, dependências da bancada e Chromium em perfil descartável. Configure `BROWSER_PATH` e `BSL_CV_OUT` a um diretório absoluto gravável:
```sh
export BSL_CV_MATERIAL_STUDY=1
node tests/cidade-viva-marta-acabamento.cjs /copia/7341c72 antes07
node tests/cidade-viva-marta-acabamento.cjs . depois07
node tests/cidade-viva-marta-materiais-compara.cjs "$BSL_CV_OUT/antes07" "$BSL_CV_OUT/depois07"
# Repetir com BSL_CV_SEED=20261208 e BSL_CV_NO_PICS=1 em ambas as sondas.
```
O comparador histórico de E5b usa a base `7f94958` e o acabamento `7341c72`, não a versão atual que acrescenta o filtro.

A/B de duas sementes: 2.012 colisores, as 134 malhas preexistentes (tipo, dimensões, transformações e contagem de vértices), estado de outros interiores/pedestres/veículos, dez destinos, passagens, garagem, início da missão 2 e save preservados. Referência de textura: uma cor no campo liso da geladeira contra nove na frente e doze no barro, UVs de frente/tampo separadas. Zero erros de página. Em seis vistas de 1000×720, +2 chamadas onde o filtro é desenhado (sala, cozinha, Gabriel e detalhe), +0 nas outras duas. Capturas de cozinha e detalhe feitas no próprio jogo, não conceito; contagem de chamadas não é ensaio de FPS. Inspeção visual e regressão executadas sequencialmente, sem outro agente. Próximo passo estrutural independente: CV0-V2b ou FPS do trânsito se a JJ ficar ociosa.
