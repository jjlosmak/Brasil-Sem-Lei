# Cidade Viva · matriz de validação do Marco 0

Atualizada em 08/12/2026 às 7h de Fortaleza. Base observada: `011f398`, branch `ai/dot/cidade-estrutura-marco-0`. [Evidências e comandos](CIDADE_VIVA_MARCO0.md) · [Escala e interiores](CIDADE_VIVA_ESCALA_INTERIORES.md) · [Issue #18](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18).

**Estado: auditoria em andamento.** “Verificado” vale só para o local e o cenário indicados. Não equivale a aprovação de cidade inteira, de acabamento ou de integração. A prioridade continua sendo o comparativo do trânsito na JJ quando conectada e ociosa.

| Local | Verificado no recorte | Lacuna que ainda muda a decisão | Referência |
| --- | --- | --- | --- |
| Porto Dourado, lotes centrais | 40 caixas reais; 13 recuos; zero invasões nas amostras de volume projetado e colisor lógico. O controle sem recuo detectou quatro interferências. | Toldos, soleiras e acessos; rodoviária, mansão e demais caminhos de geração não entram nesse total. Não mexer no traçado com base apenas na contraprova. | CV0-P1 · `207093d` · [sonda](tests/cidade-viva-porto-lotes.cjs) |
| Porto Dourado, Beira-Mar | Sete torres; caixa, fachada e cornija fora da pista na amostragem. A face projetada usa parte da calçada; percurso contínuo em grade, com trecho apertado em z≈246,7. | CV0-P3 atribuiu o gargalo ao painel lateral e ao pilar do abrigo da Linha 230. Sem mudança; uma variante futura do abrigo exige ensaio de embarque, fila e circulação. | CV0-P2 · `dc487a0` · [sonda](tests/cidade-viva-beira-torres.cjs) |
| Vila Aurora, fileira sul | 13 casas originais e 14 em semente alternativa, fachadas nos raios e na captura, sem pontos na pista. Margem contínua em cada lado do cruzamento. | Travessia e acesso individual; uma casa modelo com divisões e entrada real exige lote e teste próprios. Não aplicar recuo genérico às casas existentes. | CV0-V1 · `011f398` · [sonda](tests/cidade-viva-vila-sul.cjs) |
| Vila Aurora, Dona Marta | Casca de 14,4 × 11,4 × 4,2 u comporta planta de 14 × 11 × 3,8 u; um colisor alterado. Porta, garagem, handoff da missão 2 e save sintético foram exercitados. | Interior separado; não promete continuidade física pela casca, alinhamento individual de janelas, NPCs usando a casa ou revisão de campanha completa. | CV0-E2 · `550b22f` · [sonda](tests/cidade-viva-marta.cjs) |
| Vila Aurora, interior da Dona Marta | Divisória da cozinha e bancada; dez destinos ligados, quatro passagens caminhadas, uma caixa interna nova. Porta, garagem, três coordenadas de cena e save comparados. | Duas sementes em Chromium; não valida o conjunto da missão, FPS ou uso novo dos móveis. Exterior e arte em recortes separados. | CV0-E5 · [ficha](CIDADE_VIVA_MARTA_INTERIOR.md) |
| São Bento e Vila Aurora, casario agrupado | Paredes invisíveis restauradas nas amostras sem mover vértices de mundo ou colisores. Controle de Porto idêntico no quadro comparado. | Não cobre todas as vistas de todas as construções; inspeção de fachadas ausentes deve distinguir malha ausente de erro de projeção. | CV0-S2 · `269c492` |
| São Bento, Bar do Sertão | Prédio completo com salão/anexo e acesso, mais bancada/pia/banheiro preparados. Lucas e um morador usam o mesmo assento na prévia `?cv-bar=assento`, com teste de espera, recuo e retorno. | Não ligado por padrão; não é rotina geral dos NPCs. Outros objetos ainda não têm uso validado. Não confundir apreciação do visual com autorização de merge. | CV0-E1/E3 · `711280d`, `b0ad38d` · [sonda](tests/cidade-viva-bar-npc.cjs) |
| São Bento, casa do Samuel | Casca 9,4 × 11,4 u e beiral recortado, porta e etapas de entrada 20/22 preservadas em duas aberturas; 0,515 u entre projeção do beiral e pista na sonda. | Não usar o fundo estreito como corredor; acabamento, janelas e leitura da faixa de terra antiga pendentes. As cenas completas e condução ao redor não foram testadas. | CV0-E4 · `ea7958a` · [sonda](tests/cidade-viva-samuel-auditoria.cjs) |

## Critérios para o próximo piloto

1. Começar por um local e registrar quem é dono das malhas, colisores, trecho viário e gatilhos. Reproduzir antes de alterar. Mostrar corpo, laterais, fundos e entrada no mundo em escala com Lucas (2,07 u em pose neutra).
2. Medir separadamente pista, terra/calçada visual, projeção de beiral, colisor e passagem. Testar direção manual ou pedestre quando o ajuste puder tocá-los. Nunca remover colisores só para ganhar espaço no teste.
3. Alterar só a parte que causou o problema e verificar os ocupantes vizinhos. Em lugares da história, preservar posição de chegada, gatilhos, saída e save; teste de gatilho isolado não certifica a missão inteira.
4. Qualquer ajuste que altere uma via, parada ou envelope de trânsito exige regressão descartável com a candidata congelada (chuva e seco incluídos), sem mudar seus refs. Não declarar desempenho com base em draw calls ou SwiftShader. Integração de Cidade Viva e arte exige revisão e autorização separadas.

## Fila operacional

- **JJ ociosa e conectada:** executar A/B nativo no trânsito `3750314`, sem combinar com Cidade Viva. `main` em `b80c7f1` aguarda os gates do Marco 9.
- **JJ indisponível:** preservar o abrigo da Linha 230 (CV0-P3 diagnosticado). Selecionar um piloto vistoriável e de baixo risco em Vila Aurora, com planta e acesso em escala, fora dos pontos narrativos e das vias. Só avançar se o lote tiver folga e prova comparável.
- **Arte:** `ai/dot/arte-casario-piloto` (`db35170`) segue separada. Serve de referência de nitidez, não de prova estrutural ou aprovação de aplicação no mapa todo. Não duplicar Kanban; [Studio Control #1](https://github.com/jjlosmak/Brasil-Sem-Lei-Studio/pull/1) ainda é protótipo local.
