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
