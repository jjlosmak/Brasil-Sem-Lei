'use strict';

function applyLaboratoryWeather() {
  const weather = $('labWeather').value;
  const sector = LAB_SECTORS[$('labSector').value];
  setWeather(weather === 'sector' ? (sector.weather ?? 0) : Number(weather), true);
  updateEnv();
}

function spawnLaboratoryModel(point) {
  return spawnVehicle({
    ...point, type: $('labModel').value, mode: 'parked', fixed: true, color: 0x288653,
  });
}

function replaceLaboratoryCar(point) {
  const previous = player.car;
  const car = spawnLaboratoryModel(point ?? previous?.pos ?? LAB_SECTORS[$('labSector').value].start);
  player.car = null;
  if (previous) removeVehicle(previous);
  enterCar(car);
  if (car.parts.moto) riderLook(car);
  player.pos.copy(car.pos);
  resetLaboratoryTrial();
}

function spawnLaboratoryExtra() {
  const {x, z} = focusPos();
  for (const distance of [16, 30, 44]) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + dx * distance;
      const pz = z + dz * distance;
      const margin = 8;
      if (px < BOUND.minX + margin || px > BOUND.maxX - margin
          || pz < BOUND.minZ + margin || pz > BOUND.maxZ - margin) continue;
      if (colliders.some(b => px > b.minX - margin && px < b.maxX + margin
          && pz > b.minZ - margin && pz < b.maxZ + margin)) continue;
      if (!freeSpot(px, pz, 16)) continue;
      spawnLaboratoryModel({x: px, z: pz}).labExtra = true;
      return 'Veículo de teste gerado.';
    }
  }
  return 'Sem espaço para gerar o veículo aqui.';
}

function syncLaboratoryPanel() {
  $('labTrafficCount').disabled = !labTraffic;
  $('labRestore').disabled = !labObstacle;
  $('labCharge').disabled = !player.car?.ev;
  const physics = $('labPhysics');
  physics.disabled = !supportsVehicleV2(player.car?.type);
  physics.value = laboratoryVehicleV2 && !physics.disabled ? 'v2' : 'legacy';
  physics.title = physics.disabled ? 'Disponível no Besouro, Lumen e ônibus urbano.' : '';
}

function initLaboratoryPanel() {
  const model = $('labModel');
  for (const type of Object.keys(CATALOG).sort((a, b) => carName(a).localeCompare(carName(b), 'pt-BR'))) {
    model.add(new Option(carName(type), type));
  }
  model.value = 'fusca';
  WEATHERS.forEach((weather, i) => $('labWeather').add(new Option(weather.name, i)));

  function bind(id, event, action) {
    const element = $(id);
    element.addEventListener(event, () => {
      $('labStatus').textContent = action() ?? '';
      syncLaboratoryPanel();
      element.blur();
    });
  }
  bind('labReplace', 'click', () => {
    replaceLaboratoryCar();
    return 'Veículo trocado.';
  });
  bind('labSpawn', 'click', spawnLaboratoryExtra);
  bind('labClear', 'click', () => {
    for (const car of [...vehicles]) if (car.labExtra) removeVehicle(car);
    return 'Veículos extras removidos.';
  });
  bind('labRepair', 'click', () => {
    if (!player.car) replaceLaboratoryCar();
    player.car.hp = player.car.maxHp;
    player.car.burn = 0;
    return 'Veículo reparado.';
  });
  bind('labCharge', 'click', () => {
    if (!player.car?.ev) return 'Selecione um veículo elétrico.';
    player.car.bat = 100;
    return 'Bateria carregada.';
  });
  bind('labNitro', 'click', () => {
    const car = player.car;
    if (!car) return 'Selecione um veículo para dirigir.';
    if (!car.nitroMax) {
      const acceleration = car.accelMul;
      car.up.nitro = 1;
      applyUpgrades(car);
      car.accelMul = acceleration;
    }
    car.nitro = car.nitroMax;
    return 'Nitro pronto. Use Shift ao acelerar.';
  });
  bind('labHour', 'change', () => {
    tod = Number($('labHour').value);
    updateEnv();
  });
  bind('labWeather', 'change', applyLaboratoryWeather);
  bind('labTrafficCount', 'change', setLaboratoryTrafficCount);
  bind('labPhysics', 'change', () => {
    laboratoryVehicleV2 = $('labPhysics').value === 'v2';
    if (player.car) {
      player.car.physicsV2 = null;
      player.car.turnRate = 0;
    }
    resetLaboratoryTrial();
    return laboratoryVehicleV2 ? 'Física nova ativa neste veículo.' : 'Física atual ativa.';
  });
  bind('labReset', 'click', () => {
    switchLaboratorySector($('labSector').value);
    return 'Teste reiniciado no ponto de partida.';
  });
  bind('labRestore', 'click', () => {
    if (vehicles.some(car => car !== labObstacle && Math.hypot(car.pos.x - 10, car.pos.z + 28) < 10)) {
      return 'Afaste o veículo da área de reposição.';
    }
    restoreLaboratoryObstacle();
    return 'Alvo reposto.';
  });
}
