# Física veicular 2.0 — plano incremental

## Marco 00 — diagnóstico

Diagnóstico aprovado em 30/11/2026. Inclui Git, runtime, física atual, dependências, baseline de testes e rollback.

Critérios de saída:

- documentação e baseline aceitas;
- falhas preexistentes reconhecidas como baseline, sem ocultá-las;
- branch e rollback aprovados;
- escopo do Marco 01 aprovado.

## Marco 01 — laboratório permanente

Não iniciado. Subentregas propostas:

1. `01A — isolamento`: modo `labMode`, acesso pelo menu, sem campanha/autosave, retorno seguro.
2. `01B — mapa`: setores A–H funcionais e setor I apenas reservado.
3. `01C — painel`: catálogo, spawn, reparo, reset, clima, horário, trânsito e pontos de teste.
4. `01D — telemetria`: valores existentes e “Indisponível” para física futura; exportação JSON/CSV local.
5. `01E — validação`: testes de isolamento, retorno, operações do painel, desempenho e aprovação visual.

Decisões:

- Reutilizar operações do Painel ADM por API compartilhada.
- Usar o mesmo runtime, evitando duplicar catálogo/renderização/controles.
- Criar a feature flag da física v2, mas deixar “Física nova” indisponível até o Marco 02.
- Não implementar física, transmissão, pneus, IA adaptada, áudio ou polimento final neste marco.

Critérios objetivos:

- save principal byte a byte inalterado;
- nenhuma missão, economia, inventário ou narrativa alterada;
- setores A–H acessíveis;
- qualquer veículo do catálogo pode ser criado, substituído e removido;
- reset restaura cenário e veículo;
- telemetria não inventa valores;
- retorno ao menu funciona repetidamente;
- nenhuma regressão nova sobre a baseline;
- aprovação visual e jogável do usuário.

## Marcos 02–10

Seguir os pesos e a ordem de `PROGRESS.md`. O Marco 02 deve começar somente após o laboratório aprovado e preservar `driveCar` por adaptador, inicialmente para Besouro, Lumen e ônibus urbano.
