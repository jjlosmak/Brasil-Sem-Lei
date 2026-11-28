# Auditoria e integração narrativa — 28/11/2026

## Histórico e atribuição

- `main` examinada: `1d2c38bc51c849576308452035fd209c35678ca7`.
- `feat/narrativa-cinematografica`: `87548ebee9eed36242198af43eb1f325f6ea3beb`, igual ao commit indicado na conversa.
- Ancestral comum: `1fca8f3ed64f2e17dc7766e6b67ffe1bbf74562e`.
- As branches divergiram: 20 commits exclusivos da narrativa e 1 exclusivo da main. A narrativa não era ancestral da main; as funcionalidades não haviam sido integradas.
- O commit exclusivo da main tem coautoria declarada do Claude, mas não modifica characters.js, missions.js, story.js ou story_missions.js. Não há evidência neste histórico de que Claude tenha removido ou sobrescrito a implementação narrativa. Coautoria não permite inferir intenção ou responsabilidade pela falta de integração.
- A correção parte da main e incorpora a branch narrativa por merge, preservando ambos os históricos. Os conflitos em FEITO.md e index.html foram resolvidos preservando a documentação de ambos, life2.js e a ordem de carregamento da main.

## Roteiro e arquivos carregados

Na main anterior, a missão 1 tinha planos da cidade e Rafael aparecia já próximo; a missão 2 apresentava as dívidas imediatamente. Diálogos avançavam por tempo; braços e pernas eram peças inteiras.

A branch narrativa já continha encontros separados com Rafael, Gabriel e Marta, aproximação à mesa, diálogo manual e rig comum segmentado. Porém arrivalBus colocava Lucas fora do veículo, movimentava o ônibus por três segundos antes da cutscene e não encenava a viagem ou o desembarque.

Agora a chegada mostra movimento do ônibus, Lucas sentado refletindo, desembarque e caminhada. Rafael continua sendo amigo/irmão de consideração; Gabriel é o irmão biológico. A chegada de Rafael mantém o Fusca em movimento. A cena em casa permite reencontro com Gabriel, depois Marta, e exige aproximação da mesa antes das contas.

O index carrega os arquivos em js/, sem bundle alternativo. A versão de cache de todos os scripts locais passou a v36, preservando life2.js. O teste cinematográfico salva a lista real document.scripts em tests/artifacts/loaded-scripts.json. Não foi auditado um endereço publicado de GitHub Pages: os testes servem o checkout corrigido por HTTP local.

## Articulações e abraços

- makePerson/makeRig são compartilhados por Lucas e humanos NPCs. O teste percorre todos os pedestres criados na inicialização e verifica cotovelos, joelhos e parentesco das mãos.
- A rotina normal dos NPCs tentava retornar ao ponto home e sobrescrevia a pose durante o abraço. storyMotion suspende movimento e separação física apenas enquanto a encenação controla o ator. A aproximação, contato, afastamento e devolução do controle são testados com Rafael, Gabriel e Marta.
- Ajustado o abraço para dobrar os antebraços ao redor do outro personagem, em vez de levantá-los diante do rosto.
- Botas agora acompanham as canelas; trocar roupa não acumula a geometria da mão antiga e preserva objetos carregados na mão direita.

## Ônibus e cabeça de Lucas

A inspeção visual detectou a cabeça atravessando o teto no ônibus urbano inicial. A cena usa agora o ônibus rodoviário existente, mais alto, com assento e câmera ajustados. Um teste geométrico verifica que o topo da cabeça fica abaixo do teto.

O modelo de ônibus rodoviário/micro tinha um volume de vidro ocupando a cabine inteira: suas faces horizontais bloqueavam a câmera interior. Esse volume foi substituído por painéis laterais e traseiro, mantendo o para-brisa. As capturas finais mostram o rosto completo e Lucas caminhando ao lado do ônibus. O trajeto foi afastado dos bancos da rodoviária.

## Testes reproduzíveis

- npm install --ignore-scripts
- npm test: suíte completa em Edge headless, com Three.js 0.128 local e simulação controlada.
- npm run test:cinematics: sete casos cinematográficos, capturas da chegada, passageiro, desembarque e abraço; resultados em tests/artifacts/cinematics-results.json.
- node --check nos arquivos JavaScript alterados; git diff --check.

Os testes incluem leitura sem avanço automático, espera por plano, todos os rigs, troca de roupa/botas, contato dos três abraços apesar da atualização normal dos NPCs, viagem e desembarque, cabeça sob o teto e execução das cenas em casa até a escolha sobre as contas. As capturas são renderizações reais WebGL inspecionadas, não ilustrações.

## Limitações e uso

- Não houve uma partida humana contínua das missões 1 e 2 nem medição de desempenho em celular. Os cenários exercitam as rotinas reais do navegador em passos controlados. A direção completa entre as cidades e todos os enquadramentos dos diálogos não foram inspecionados visualmente.
- Animação procedural em blocos, sem captura de movimento ou equivalência visual garantida a Hytale. Interpenetrações pequenas ainda podem ocorrer em roupas/acessórios e posições não testadas.
- O desembarque usa trajetória cinematográfica; o modelo não recebeu uma porta mecânica animada ou navegação pelo corredor inteiro.
- Para ver a abertura, executar NOVO JOGO no checkout corrigido. Um save já avançado não repete as primeiras missões. Este trabalho não apaga saves.
- A publicação em branch de correção não altera automaticamente main nem um site publicado. A integração final deve usar o PR/merge correspondente, preservando alterações posteriores de outras pessoas.

### Resultado desta execução
Suíte completa: 171 casos aprovados, zero erros JavaScript da página. Suíte cinematográfica: 7 casos aprovados, zero erros da página. Sintaxe dos scripts e git diff --check aprovados. Capturas inspecionadas após corrigir a cabine, a cabeça e o trajeto do desembarque. Não houve alteração da main remota durante a execução (fetch de confirmação manteve 1d2c38b).

