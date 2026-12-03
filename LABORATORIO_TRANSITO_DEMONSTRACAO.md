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

## Revisão visual: modelos e fachadas

A visão aérea de Porto passa pelo mesmo renderizador do traçado que a
câmera ao volante. Cada veículo recebe uma transformação rígida única
para as rodas, carroceria e detalhes. O caminho antigo aplicava a curvatura
a cada componente em separado na câmera aérea. Vila e Sertão não usam
o traçado de Porto.

Os prédios comuns e as lojas de esquina passam por uma verificação de
recuo contra a malha viária no espaço exibido. Quando há sobreposição, a
fachada é recuada com a caixa física correspondente; o centro, a altura
e o ponto de interação do comércio são conservados. A praça da
rodoviária não entra nessa verificação de volumes de fachada.

Reproduzido em Chromium pelo botão do laboratório: peças separadas no
modo aéreo e fachada rígida avançando sobre a pista curvada. A checagem
com malha de amostras do estudo encontrou 88 pontos de fachada comum
e mais 6 na barbearia sobre o asfalto antes da mudança, e zero depois
nos sólidos analisados. A intermitência específica do carro verde ao
volante não foi reproduzida como falha temporal; requer verificação no
PC em que apareceu.

## Simulador de cidade experimental

Na branch `ai/dot/simulador-cidade-experimental`, selecione
**SIMULADOR DE CIDADE** no menu inicial ou **Simulador de cidade · Porto Dourado**
na lista de cenários do laboratório de trânsito. O cenário anterior
**Demonstração · Trânsito em Porto Dourado** continua disponível.

- Os três corredores (Orla norte, Noroeste e Centro) usam a malha existente,
  com rotas que passam por dois cruzamentos consecutivos em cada corredor.
  Carros, ônibus, motos e caminhões compartilham a lógica de sinais, filas,
  distância e reserva de cruzamento. As rotas e tipos compatíveis são
  escolhidos a partir das faixas validadas na cidade.
- Até nove NPCs rodam ao mesmo tempo. Entram nas extremidades das rotas
  quando há espaço livre e são repostos quando completam o trajeto. A troca
  de câmera não recria ou desloca os NPCs; o carro verde espera onde ficou.
- **Dirigir o carro verde** liga os controles por WASD/setas (Espaço freia).
  **Observar trânsito** volta para a câmera aérea escolhida por último.
  **Física do carro verde** alterna **Experimental** (inicial) e **Atual**
  sem reiniciar a simulação. Apenas o carro do jogador utiliza essa física:
  os NPCs conservam o controlador próprio de faixas.
- O mesmo seletor fica visível ao entrar por **Laboratório de trânsito**
  nos cenários de Porto Dourado, inclusive **Fluxo misto** e **Demonstração**.
  Neles, o padrão é **Atual**; a troca para **Experimental** não reinicia o fluxo.
  A escolha não aparece nos mapas de Vila e Sertão, nem na campanha.
- O simulador não é uma simulação de toda a cidade: não há viagens livres
  entre todos os bairros, fluxo de pedestres ou persistência. O modo não
  modifica a campanha, os saves nem o laboratório individual já existente.

A entrada direta, troca de visão, física A/B, controle do carro verde,
passagens nos cruzamentos e convivência da frota são cobertos por
`npm run test:city-traffic-lab`. A dinâmica é verificada separadamente em
`npm run test:vehicle-physics-v2`.

## Dirigir com trânsito no Laboratório de trânsito

1. Na versão de teste, escolha **Laboratório de trânsito**, já no cenário
   **Fluxo misto** de Porto Dourado. Clique **Câmera do jogador**.
2. No quadro **Câmera do jogador · direção**, escolha **Atual** ou
   **Experimental** em **Física do carro verde**. A física ativa é mostrada
   no quadro. Use WASD ou as setas para dirigir; Espaço freia.
3. Marque **Popular a cidade com tráfego** para acrescentar até 16 carros
   em rotas de diferentes sentidos. As entradas livres são abastecidas aos
   poucos e os trajetos são repostos; os carros usam faixas e cruzamentos
   validados, não uma simulação irrestrita de cada rua.

Trocar a física, a câmera ou desligar os carros extras não reinicia o cenário
nem muda a posição do jogador. Os carros e os cruzamentos do cenário original
continuam sob o controle dele. O fluxo extra não integra a campanha, não usa os
saves e fica desativado nos ensaios de carga e corredor, no Simulador de Cidade
separado e fora de Porto Dourado.

`npm run test:city-player-controls` verifica essa entrada do menu, o fluxo
em quatro sentidos e a troca de física ao volante com o tráfego ligado.

### Medir desempenho no próprio computador

No **Laboratório de trânsito**, configure a câmera, a qualidade gráfica e o
tráfego como quer testar. Clique **Medir FPS (20 s)** e observe ou dirija com a
aba em primeiro plano. Após 1 s de aquecimento, o resultado mostra FPS médio,
tempo de quadro no percentil 95, duração, pico de veículos e a configuração
da rodada. O relógio é o dos quadros reais do navegador, não o passo fixo da
simulação. Sair da aba, reiniciar ou mudar a configuração cancela a medição.
Para comparar duas opções, use a mesma resolução, câmera e trecho.
