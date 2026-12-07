# Cidade Viva · escala e interiores

Base analisada: `936e142`. Contexto: [auditoria do Marco 0](CIDADE_VIVA_MARCO0.md) e [Issue #18](https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18). Diretriz do diretor: construções completas em 3D, escala humana, cômodos com divisórias e objetos preparados para uso por jogador/NPC. Sem alterações de runtime neste checkpoint; dimensões abaixo vêm do código, não de um playtest.

## A referência é o Lucas, em unidades do jogo

- `LOOK_DEFAULT` usa cabelo curto. Em pose neutra, o topo está a **2,07 u** da origem do rig: `0,78 + 0,73 + 0,52 + 0,08/2`. Os pés alcançam cerca de 0,01 u acima da origem e a largura visual de ombro a ombro do rig neutro chega a 0,98 u. A colisão horizontal do jogador tem raio **0,35 u**. Roupa, pose e NPCs podem ocupar mais; não redimensionar o jogador globalmente.
- **Casa da Dona Marta:** corpo externo de **10 × 10 u**, altura de parede **3,4 u**; o interior separado é **14 × 11 u**, altura **3,8 u**, com sala, cozinha, quartos, banheiro e garagem. O interior tem ~54% a mais de área bruta que o exterior. As portas internas nominais de **0,90–1,00 u** de largura por **2,15 u** de altura devem ser medidas já com batente, folha e piso. A abertura nominal mais estreita é menor que a largura visual neutra e a verga fica perto do topo do rig mesmo antes de considerar a elevação do piso.
- **Casa do Samuel:** corpo externo de **8 × 7 u**; o interior separado mede **11 × 9 u** (~77% a mais de área bruta). Tratar o descompasso casa por casa, não esticar a cidade.
- **Bar do Sertão:** o piloto atual só corrigiu o letreiro; não há corpo 3D do bar naquele lote no construtor do casario. O poste deslocado pertence à sinalização viária, não à construção. Para o estabelecimento, o próximo protótipo deve mostrar massa 3D de frente, laterais, fundos e cobertura, não uma nova superfície plana.

## Ordem dos pilotos

1. **CV0-S2 — fundação visual:** verificar paredes que não aparecem em São Bento e Vila; não usar uma fachada nova para esconder um erro de renderização.
2. **CV0-E1 — primeiro estabelecimento: Bar do Sertão.** Confirmar lote livre e relação com a rua antes de alterar volumes. Usar referência de altura do Lucas para uma única caixa de escala, testar vãos, passagem e perspectiva. Construir lados, fundos, cobertura e entrada reais; prever salão, balcão/cozinha de apoio e banheiro com acesso coerente. Preservar placa, identidade, via, colisores vizinhos e referências de missão. Se não couber, ajustar o volume e a planta antes de propor ampliá-lo sobre a rua. Não duplicar interior, negócio ou missão existentes.
3. **CV0-E2 — primeiro piloto residencial: Dona Marta.** Usar o interior existente em vez de recriá-lo. Fazer a planta interna caber na massa externa, alinhar portas/janelas, manter pontos da história e garagem. Depois repetir a métrica em Samuel e nas demais tipologias.
4. **CV0-E3 — uso de cômodos:** preparar IDs estáveis por objeto/cômodo, ponto de aproximação livre, área ocupada, ponto de ação e direção da pose, além de reserva/liberação. Separar slots por ação (dormir na cama, usar a pia, cozinha e banheiro) e reservar só quando alcançáveis. Primeiro provar a interação do jogador e de um NPC em um objeto de uma casa; só então estender rotinas e persistência. Não tratar móveis desenhados como já interativos ou criar rotinas globais antes de validar o piloto.

## Proporções iniciais para testar

Referências de design do jogo, não normas de construção: vãos principais de 1,10–1,25 u úteis de largura × 2,45–2,60 u de altura; passagem típica livre em torno de 1,20 u, com mais espaço em curvas e cruzamentos; altura útil de cômodo em torno de 3,0–3,3 u, acima da cabeça e compatível com câmera e luminárias; cama de solteiro em torno de 2,25–2,40 u de comprimento e bancada em torno de 1,0–1,1 u de altura. Validar com rig neutro, roupa volumosa, animação de alcance/sentar/deitar, câmera e cilindro de colisão; não aplicar os valores cegamente quando o lugar pedir outra escala.

**Gate por piloto:** comparar frente/laterais/fundos e interior com Lucas em escala; verificar entrada, saída, folgas, câmera, mobiliário, circulação NPC, alinhamento interior/exterior, colisão e rua sem invadir; preservar saves, gatilhos, trajetos e desempenho. Havendo ajuste viário, rodar regressões no controlador novo em variante separada. Aprovação visual e aceite técnico são distintos. Sem merge para a main neste escopo.

### Critério obrigatório para todo o mapa: construção em volume, não só fachada

Aplicar às casas e aos estabelecimentos das três cidades, não apenas ao bar piloto. Cada exterior deve ter profundidade condizente com o lote, laterais, fundos, cobertura e uma entrada legível. Comparar capturas com o Lucas ao redor do prédio: de frente, dos dois lados, por trás e em diagonal, no nível da rua. Conferir também a relação do volume com calçada, rua, terreno inclinado e construções vizinhas. Uma parede ausente na malha e uma parede existente que some no render são falhas diferentes; verificar as duas antes do aceite. Preservar a linguagem voxel pintada: realismo aqui é escala, implantação e circulação coerentes, não fotorrealismo.
