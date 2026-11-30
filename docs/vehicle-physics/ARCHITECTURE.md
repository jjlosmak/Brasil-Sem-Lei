# Física veicular 2.0 — arquitetura atual

Baseline: `9e4dbef0ebd4a04b525b85f6717d75c3cf3ee797`.

## Runtime real

O jogo usa scripts globais clássicos carregados na ordem de `index.html`; arquivos posteriores envolvem ou substituem funções anteriores.

| Contrato | Implementação efetiva |
|---|---|
| `makeCar` | cadeia `vehicles` → `carmodels` → `heavy` → `carmodels2` → `carmodels3` → `heavy2` → `vehicles9` → `farm` → `realism` |
| `spawnVehicle` | base em `js/vehicles.js:53`, último wrapper em `js/vehicles9.js` |
| `driveCar` | `js/heavy.js:32`; substitui `js/vehicles.js:113` |
| `aiCiv` | `js/traffic.js:283`, depois wrappers de `malha.js` e `beiramar.js` |
| `aiRoute` | `js/traffic.js:303`; substitui `maps.js` |
| `carCircles` / `resolveCar` | multiponto em `js/vehicles9.js:118`; `resolveCar` ainda é envolvida por `ladeira.js:262` |
| `groundY` | `TERR.base + terrOffset` em `js/terrain.js:209`; base estendida por ladeira, Beira-Mar e ruas |
| `updateAudio` | `main.js` → `vehicles9.js` → `sea.js` |
| `applySave` | `shops.js` → `vila6.js` → `dealers.js` → `farm.js` |

## Fluxo por quadro

`js/main.js:307` executa, em ordem:

1. `updatePlayer`: lê W/S, A/D, Espaço e Shift e chama `driveCar` para o veículo manual.
2. `updateVehicles`: controla IA, colisões, suspensão, danos e atropelamentos.
3. Missões e história, que podem reposicionar veículos diretamente.
4. `updateCarsExtra`: bateria, danos visuais, queda de moto e passageiros.
5. `updateHeavyExtra`: ocupantes, rodas, motos e reboque.
6. Câmera, HUD e áudio consomem o estado final.

O loop usa passo variável limitado a 50 ms (`js/main.js:309`). Apenas a suspensão vertical usa subpassos de até 1/120 s.

## Contrato veicular legado

- `v.pos`: alias de `mesh.position`, em metros.
- `v.heading`: radianos; zero aponta para `-Z`.
- `v.speed`: escalar assinado em m/s aproximados; HUD usa `speed * 3.6`.
- `v.steer`, `v.turnRate`, `prevSpeed`, `prevHeading`, `pitch`, `roll`.
- Modos: `player`, `civ`, `route`, `chase`, `hunt`, `parked`, `wreck`.
- Estado de controle: `driver`, `autopilot`, `route`, `wp`, `A/B`, `routeHeading`.
- Perfil: `maxSpeed`, `accelMul`, `gripMul`, `phys`, nitro e bateria.
- Integridade: `hp`, `maxHp`, `burn`, `dead`.
- Geometria consumida: `parts.L`, `wheels`, `bg`, `seat` e `trailer`.

## Sistemas dependentes

- Entrada: `js/main.js:63`.
- Colisão e danos: `js/vehicles.js:254`, `js/vehicles9.js:118`, `js/combat.js:78`.
- Suspensão e terreno: `js/vehicles.js:168`, `js/terrain.js`, `js/ladeira.js`, `js/beiramar.js`, `js/ruas.js`.
- Trânsito e ônibus: `js/traffic.js`, `js/malha.js`, `js/buses.js`, `js/bus230.js`.
- Câmera: `js/main.js:105`; depende de `speed`, `heading`, `parts.seat` e `parts.bg`.
- Áudio: `js/vehicles9.js:50`; RPM e marcha ainda são inferidos de velocidade/aceleração.
- Save: chave `santaesperanca_save_v1` em `js/shops.js:110`. Não persiste estado dinâmico do veículo.
- Missões: consomem `pos`, `speed`, `heading`, `mode`, `hp`, `dead` e `burn`.

Escritas diretas que exigirão sincronização: entrada/saída (`main.js`), viagens (`maps.js`), abertura (`opening.js`), história (`story.js`), VaiJá/garagem (`phone.js`, `shops.js`, `dealers.js`), ônibus (`buses.js`) e polícia/capangas (`police.js`, `gunmen.js`).

## Diagnóstico físico

O modelo atual é cinemático/arcade: aceleração altera `speed`, direção altera `heading` e a posição avança apenas no eixo apontado. Não há velocidade lateral, yaw persistente, momento de inércia, slip angle ou círculo de aderência. Massa só influencia parâmetros derivados; colisões não usam impulso por massa.

A suspensão amostra as rodas e reage ao terreno, mas não modela distribuição/transferência de carga. Inclinações não aplicam gravidade longitudinal. Colisões estáticas usam círculos contra AABBs; veículo-veículo reduz ambos os `speed` por um fator fixo. O reboque colide com veículos, mas não com o cenário.

## Compatibilidade proposta para o Marco 02

- Anexar estado novo em `v.physicsV2`, sem substituir o objeto legado.
- Preservar `driveCar(c, throttle, steer, handbrake, dt, boost)` como adaptador.
- Sincronizar v2 → legado a cada subpasso: `pos`, `heading`, velocidade longitudinal, `steer` e `turnRate`.
- Detectar teleportes/escritas legadas e reconstruir ou zerar velocidades lateral/angular.
- Manter veículos não adaptados na física atual.
- Definir proprietário único de colisão e suspensão para evitar dupla correção.
- Preservar separação entre input manual e assistência de trajetória dos NPCs.

## Riscos prioritários

1. Divergência entre estado v2 e escritas diretas legadas.
2. Autosaves indiretos contaminarem o laboratório.
3. Colisão/suspensão aplicadas duas vezes.
4. Dependência da ordem dos scripts globais.
5. Resultados diferentes por FPS e multiplicadores por quadro nos ônibus.
6. Projeção visual de `tracado.js` diferente das coordenadas físicas.

## Núcleo experimental do Marco 02

`vehicle-physics-v2.js` usa duas rodas equivalentes por eixo para calcular forças laterais e momento de rotação, com transição cinemática em baixa velocidade. Mantém velocidade longitudinal, lateral e angular independentes. O passo é de 1/120 s, limitado a seis subpassos por quadro. Perfis são calculados uma vez e o estado é reaproveitado sem criar objetos em cada subpasso.

O adaptador preserva a assinatura `driveCar`. Só seleciona o núcleo novo para o veículo pilotado no laboratório, com opção explícita e tipo compatível. Reposicionamentos reinicializam o estado, e reduções externas de velocidade por contato reduzem a velocidade lateral associada. Colisão, suspensão vertical e danos ainda são processados pelas rotinas existentes. Motor, transmissão, forças combinadas de aderência e suspensão dinâmica pertencem a etapas posteriores.
