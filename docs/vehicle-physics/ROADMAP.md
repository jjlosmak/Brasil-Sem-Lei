# Física veicular 2.0 — plano incremental

## Marco 00 — diagnóstico

Diagnóstico aprovado em 30/11/2026. Inclui Git, runtime, física atual, dependências, baseline de testes e rollback.

Critérios de saída:

- documentação e baseline aceitas;
- falhas preexistentes reconhecidas como baseline, sem ocultá-las;
- branch e rollback aprovados;
- escopo do Marco 01 aprovado.

## Marco 01 — laboratório permanente

Subentregas:

1. `01A — isolamento`: implementado localmente. O menu abre uma sessão em um documento novo com pista provisória e um Besouro. A sessão tem seu próprio ciclo de atualização e descarta o estado ao voltar ao menu.
2. `01B — mapa`: setores A–H com cenários básicos e setor I reservado. O usuário validou a versão com troca de cenário na mesma página.
3. `01C — painel`: catálogo terrestre, geração e remoção de extras, reparo, bateria, nitro, horário, clima, trânsito no setor H e reinício no ponto do setor. A física nova fica indisponível até o Marco 02. Validação pelo usuário pendente.
4. `01D — telemetria`: painel opcional validado pelo usuário, com gravação local de até 6.000 amostras e download JSON/CSV. Campos que a física atual não calcula aparecem como indisponíveis.
5. `01E — validação`: suite do laboratório, verificação dos 36 modelos e regressão geral executadas. Setor A mede tempos de aceleração e setor B mede distância de frenagem. Falta aprovação final do usuário.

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

No Marco 05, reproduzir no setor E a observação do diretor sobre o carro colado ao piso em alta velocidade. A suspensão atual converge continuamente para a altura amostrada pelas rodas. Validar perda breve de contato quando a velocidade e o perfil da crista justificarem, seguida de aterrissagem amortecida. Em baixa velocidade, manter contato contínuo e evitar saltos artificiais em desníveis pequenos.
