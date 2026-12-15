# Brasil Sem Lei — piloto separado de proteção do save

Data: 15/12/2026. Base congelada `25468816c9f79c1c87a3d74885b0c9c6497e9e1b` (candidata de integração). Diretor autorizou adiantar áreas durante a espera pela RTX. Main e candidata de integração NÃO são modificadas por este piloto; Fundação e integração permanecem condicionadas aos gates previstos.

## Objetivo e diagnóstico

Preservar o progresso antes de acrescentar sistemas. A verificação no navegador com Novo Jogo real revelou que o carregador restaurava 00:00 como meio-dia (`tod||12`), aceitava JSON não jogável, não possuía cópia anterior, não informava falha de persistência ao chamador e o aviso ao dormir podia dizer "jogo salvo" mesmo com falha de escrita. Sete casos direcionados falharam na base, sem erros de página, antes de editar.

Alternativas: migração completa para banco de dados (fora do escopo e aumenta dependências); ignorar corrupção e iniciar partida vazia (risco de perda); proteger o slot atual de forma compatível. Escolha: última opção. Mantém a chave original, uma cópia anterior estruturalmente válida e os bytes do último slot danificado encontrado na gravação. Não altera o conteúdo ao ler; o jogador é informado quando usa a cópia anterior. Se não houver espaço para preservar o dado anterior, não sobrescreve o primário e informa a falha. Sem slots múltiplos, sincronização de nuvem ou recuperação universal de dados corrompidos. As cópias continuam no armazenamento local do próprio navegador; limpá-lo pode remover todas elas.

## Arquivos e critérios

- `js/shops.js`: parse defensivo de tipos de contêineres em saves, compatível com campos legados ausentes, backup/dados danificados, propagação de falha de escrita, meia-noite correta.
- `js/main.js` / `index.html`: aviso na tela de título, botão Continuar somente com slot legível, uso da cópia sem apagar a original, cache dos scripts atualizado.
- `js/dealers.js` / `js/cinemateca.js`: propagar sucesso/bloqueio, preservar laboratório e prévias.
- `tests/save-resilience.scenarios.js` / `tests/save-menu-recovery.cjs`: casos com saves sintéticos e falhas de armazenamento injetadas, acesso real por Novo Jogo/Continuar.
- Critérios: save normal e antigo recarregam; dados anteriores não se perdem numa falha de gravação; leitura não modifica storage; cutscene, laboratório e prévia não gravam; interface não promete salvamento se falhou. Comparar regressões da vida urbana, garagem, celular e apps, preservando falhas de base como fatos separados.

## Resultados comprovados

- 9/9 casos de resiliência em cada uma de duas sementes (20261215 e 20261216). Quatro contextos de menu real: primário válido, primário danificado + backup, primário inválido sem backup, primeira partida; 4/4, zero erros de página. Continue restaurou Vila, história 5, saldo 1234 e 00h, ambos slots permaneceram byte-idênticos durante a leitura.
- Celular: 22/22 antes e depois, mesma semente. Concessionárias: 9/17 antes/depois, mesmas oito falhas, incluindo lojas ausentes em Porto. Nenhum arquivo de save pessoal foi lido/escrito. Avaliação Chromium/SwiftShader, não FPS físico.

## Descoberta paralela — locação das concessionárias

Em `ruasPlan()` as quadras (56,56) e (-56,112) são reservadas para Beco do Campinho e Viela da Pedreira, respectivamente; em `DEALERS` são os mesmos blocos 3,3 e 1,4 de Eon/Vértice e Aurora/Rota. `buildWorld()` pula `layoutBlock` onde existe `RUAS_LOTES`, logo o hook da loja não executa. Confirmar registro em browser e comparação com a main antes de declarar regressão/legado. Não remover as ruas (ambas fazem parte da identidade e da navegação). Não reservar nova quadra às cegas: 25 quadras já possuem usos definidos. Próxima ação apropriada: piloto de zoneamento compacto em recorte separado, checando área útil em ambos lados da via, passeio/entrada e saída do carro, patrimônio existente e colisor; se não houver geometria viável, propor alternativas ao diretor. A loja da Vila tem builder independente, não confundir com lojas de Porto. Não colocar isso nesta branch de persistência.

### Ensaios complementares

- 20/20 casos nas duas sementes 20261215 e 20261216 depois de acrescentar roundtrip de estado rico (dois carros na garagem, mensagens, dinheiro, capítulo e padaria).
- 26/26 cenários originais de vida urbana antes/depois; o arquivo `life.scenarios.js` define uma função de grupo e não é executável isoladamente. QA criou um invólucro preservando os helpers check/reset/run da suíte polícia/vida, sem alterar nenhuma asserção de vida. Invocação direta do arquivo original sozinha retornou undefined em ambas: não é erro do jogo nem resultado de 26 testes.
- Apps: 10/10 antes/depois na fixture financiada previamente aprovada; celular 22/22 em ambos. Concessionárias 9/17 iguais, inclusive o save/garagem passou, mas não atribuir conclusão de compras/test-drive das lojas ausentes à proteção de save.
- Sonda geométrica sem runtime para as duas quadras: Catmull-Rom e reserva de via do código real, malha 0,5 m em interior 32×32, folga de 2,25 m da faixa e balão. Em ambas, zero posições para showroom original 24×12; nove para 18×10 orientado X e 108 para 16×8 (não considera casas, postes ou acesso veicular real). Isso mostra que simplesmente recolocar a geometria grande destruiria a rua; só indica viabilidade inicial de footprint compacto, não aprovação de localização. Próximo teste deve verificar as casas/colliders existentes, entrada/saída, passeio e custo visual. 
- Laboratório original: setores A–I, direção, retorno ao menu e isolamento do save aprovado. Isso não é uma medição de FPS.

**Confirmação das lojas:** a sonda real de registro e a suíte de concessionárias foram executadas também na main original b80c7f1: as duas lojas de Porto ausentes, Feirão União da Vila presente com vendedor e exposição, e mesmos oito casos falhos (9/17) em main, candidata consolidada e piloto de save. Defeito anterior à integração; registrar esta dívida e tratar separadamente, não declarar os oito testes aprovados. Sonda geométrica reproduzível em `node tests/dealer-lot-feasibility.cjs`.
