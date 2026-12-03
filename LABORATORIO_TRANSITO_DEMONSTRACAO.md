# Demonstração de trânsito em Porto Dourado

Na branch `ai/dot/transito-demonstracao-visual`, abra o jogo pelo servidor local
(`python -m http.server 8000`, por exemplo), clique em **Laboratório de trânsito**
e escolha **Demonstração · Trânsito em Porto Dourado**.

- **Ponto de observação** troca a câmera aérea sem recriar o mundo. O painel tem as
  contagens separadas dos pontos, inclusive dos que não estão na tela.
- **Dirigir o carro verde** entrega o controle por WASD/setas. **Observar trânsito**
  devolve a visão aérea ao último ponto. Só **Reiniciar** ou trocar de cenário
  reinicializa o ensaio; trocar a câmera/controle não altera o relógio nem as rotas.
- A demonstração mantém até dois carros populares por ponto, em rotas locais
  escolhidas da malha validada. Após concluir cada rota, a próxima entrada
  aguarda espaço na faixa. Não é tráfego da campanha inteira e não substitui o
  ensaio de carga com frota mista.
- Os outros cenários, o laboratório individual, a campanha e o salvamento conservam
  a configuração anterior.

`npm run test:city-traffic-lab` valida os cenários anteriores e a demonstração:
três pontos simultaneamente ativos, NPCs que mantêm suas identidades e avançam
durante a troca de modo, controle efetivo do carro verde, reposição de NPCs e
amostragem de contatos e invasões. As capturas da câmera e da direção ficam em
`tests/artifacts/`. A validação em navegador de nuvem não mede o FPS do PC alvo.
