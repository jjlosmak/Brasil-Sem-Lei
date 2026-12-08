# AR1 · Pintura das casas, por família de fachada

Pedido de 08/12: seguir o reboco pintado do piloto de São Bento, variando entre tinta recente, tinta antiga e repintura localizada de outro tom, como cobertura de uma marca anterior. A cobertura deve avançar por famílias de materiais; não presumir que todo prédio usa o mesmo atlas.

## Primeira entrega
Base `db351707f8907aeab68fec73d8b05822cbd7b803`, branch `ai/dot/arte-casario-piloto`. Reusa as paletas do casario, as venezianas de São Bento e as janelas gradeadas de Vila Aurora. Aplica granulação em pixels inteiros, desgaste de rodapé/escorridos em algumas paletas e marcas irregulares de rolo sobre tinta anterior em outras. Sem mural legível na área recoberta. Tijolo aparente não foi pintado à força. Mantém mipmaps e não usa filtro global, malha, decalque por casa ou serviço externo. RNG local para as marcas; sequência original do mapa mantida. Alcança também Ladeira da Saudade em Porto Dourado e as casas que já compartilham os dois conjuntos de materiais. Acabamento distinto por paleta, não por espalhamento aleatório de sujeira.

Arquivos: `js/maps.js`, `index.html` (versão do script), dois testes citados abaixo e este documento. Sem mudança em controles, missões, dinâmica do trânsito, posição dos volumes ou colisores. A base da branch de arte é separada da candidata de trânsito e da branch estrutural; sem merge/PR nesta entrega.

## Comparação na cena
1. `BSL_CV_PINTURA=1 node tests/cidade-estrutura-arte.cjs /copia/db35170 tinta-antes`
2. `BSL_CV_PINTURA=1 node tests/cidade-estrutura-arte.cjs . tinta-depois`
3. `node tests/cidade-viva-pintura-compara.cjs tests/artifacts/tinta-antes.json tests/artifacts/tinta-depois.json`

A comparação carrega o próprio jogo em Chromium com semente 20261207, iluminação seca às 13h, 1000×720. Renderiza frente, oblíqua e rua em Vila/São Bento e a casa de repintura da Ladeira em Porto. Verifica os atlas, diferenças de quadro, chamadas de desenho, geometria amostral, hash dos 1.993 colisores e estado inicialmente vazio do save. O antigo quadro de Porto não é controle de imagem: a Ladeira e casas de rua de Porto reaproveitam os mesmos materiais. O teste confere separadamente aparência e geometria observadas nessa região.

Próxima etapa AR2: inventariar casas nomeadas e materiais de uso único que ficaram de fora, sem misturar com torres, interiores ou materiais de piso. Aplicar primeiro à próxima família externa relevante e repetir controles. Ainda faltam validação com câmera em movimento, outros horários/clima e medição nativa de FPS; não é aprovação visual do mapa inteiro.

## AR1b · Traços claros de reboco
Referência visual confirmada pelo diretor em 08/12: os risquinhos claros e curtos na parede rosa da Padaria São Bento, com um pixel de sombra logo abaixo. Reusa o mesmo desenho para as paredes pintadas de Vila e da Ladeira, variando a posição levemente entre as cores, fora de janelas, grades e rodapé. O material colonial da referência permanece exatamente como estava; não toca tijolo aparente. Diferença pequena e deliberada: não são rachaduras largas nem repetição de um padrão de tijolo.

Para comparar, gere as capturas com `BSL_CV_PINTURA=1` usando a base `8938d5c` e esta versão. Passe os dois JSONs a `tests/cidade-viva-pintura-compara.cjs` com `--tracos`: a amostra da Padaria precisa permanecer idêntica, enquanto Vila e Ladeira mudam só no material; geometria amostral, chamadas de desenho e 1.993 colisores permanecem.
