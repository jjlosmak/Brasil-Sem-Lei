# Piloto: recuperar as concessionárias de Porto Dourado

Base congelada: `25468816c9f79c1c87a3d74885b0c9c6497e9e1b`. Não integra a main.

O Beco do Campinho e a Viela da Pedreira reservam os dois lotes que acionavam o showroom antigo de 24×12 m. A geração dos bairros pulava essa chamada inteira; por isso não havia loja, vendedor, exposição, catálogo jogável ou test-drive nesses pontos.

Em vez de mover ruas ou casas, os dois showrooms de 14×8 m ocupam a frente livre das mesmas quadras, com duas peças em exposição, pódio para o catálogo, identificação por marca e entrega/test-drive junto à avenida. É um showroom visto pela vitrine e operado com o vendedor/menu, como o original: não é um interior caminhável. A compra, garagem, financiamento, venda e prazo de test-drive reaproveitam os sistemas existentes. O Feirão da Vila continua intacto.

O levantamento usa as AABBs reais após a geração das ruas e casas. Em duas sementes, passaram os 17 cenários originais (antes: 9/17) e seis dirigidos (corpo do showroom fora da rua e de outras colisões, aproximação a pé e abertura do menu, condução da vaga até a avenida sem dano). O teste de condução isola os carros próximos e atualiza física/veículos sem rodar a abertura cinematográfica; não mede convivência com trânsito vivo nem desempenho nativo na RTX.

Reprodução:
```sh
AUDIT_GROUP=dealer-compact.scenarios.js AUDIT_SEED=20261215 BROWSER_PATH=/caminho/chromium node tests/groups-real-start-audit-v2.cjs
AUDIT_GROUP=dealers.scenarios.js AUDIT_SEED=20261216 BROWSER_PATH=/caminho/chromium node tests/groups-real-start-audit-v2.cjs
```
