const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

module.exports = async function testLaboratory(page, url) {
  const errors = [];
  page.on('pageerror', error => {
    errors.push(error.message);
    console.error(error.stack);
  });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', route =>
    route.fulfill({path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript'}));
  await page.addInitScript(() => {
    if (!location.search.includes('mode=laboratory')) window.requestAnimationFrame = () => 0;
  });

  await page.goto(url);
  const menuButton = page.getByRole('button', {name: 'LABORATÓRIO DE TESTES'});
  await menuButton.waitFor();
  const save = '{"story":17,"money":1234,"owned":[true]}';
  const saveKey = 'santaesperanca_save_v1';
  await page.evaluate(({saveKey, save}) => localStorage.setItem(saveKey, save), {saveKey, save});
  await page.reload();
  assert(await page.getByRole('button', {name: /CONTINUAR/}).isVisible());

  for (let visit = 0; visit < 2; visit++) {
    await menuButton.click();
    const exit = page.getByRole('button', {name: 'Voltar ao menu principal'});
    await exit.waitFor({timeout: 10000});
    assert(await page.evaluate(()=>typeof Marco9Campaign==='undefined'&&!Marco9Ambient.defaultMode));
    await page.keyboard.down('KeyW');
    try {
      await page.waitForFunction(() => player.car.speed > 2 && player.car.pos.z < 89);
    } finally {
      await page.keyboard.up('KeyW');
    }
    for (const key of ['F9', 'KeyC', 'KeyE', 'KeyM']) await page.keyboard.press(key);
    const state = await page.evaluate(key => {
      saveGame(true);
      return {
        save: localStorage.getItem(key), loadedSave: readSave(), story, money, mission, uiMode,
        vehicles: vehicles.length, peds: peds.length, admin: !!document.querySelector('#admBtn'),
      };
    }, saveKey);
    assert.deepEqual(state, {
      save, loadedSave: null, story: 0, money: 0, mission: null, uiMode: null, vehicles: 1, peds: 0, admin: false,
    });
    if (visit === 0) {
      await page.screenshot({path: 'tests/artifacts/laboratory.png'});
      const sector = page.getByLabel('Setor', {exact: true});
      const originalUrl = page.url();
      await page.evaluate(() => { window.labTestSession = true; });
      for (const id of 'BCDEFGHIA') {
        await sector.selectOption(id);
        assert.equal(page.url(), originalUrl);
        const layout = await page.evaluate(() => ({
          sameDocument: window.labTestSession,
          sector: $('labSector').value,
          mode: player.car?.mode,
          wet,
          obstacles: colliders.length,
          vehicles: vehicles.length,
          ramp: groundY(0, -22),
          surface: ruaSurface(41, 0),
          traffic: !!labTraffic,
        }));
        assert.equal(layout.sameDocument, true);
        assert.equal(layout.sector, id);
        assert.equal(layout.mode, 'player');
        if (id === 'B') assert(layout.wet > 0);
        if (id === 'C' || id === 'F' || id === 'G') assert(layout.obstacles > 0);
        if (id === 'D') assert.equal(layout.surface, 'terra');
        if (id === 'E') {
          assert(layout.ramp > 2);
          const terrain = await page.evaluate(() => {
            const depths = LAB_POTHOLES.map(hole => groundY(hole.x, hole.z));
            const pavement = labSectorGroup.getObjectByName('lab-pothole-pavement');
            const geometry = pavement.geometry;
            geometry.computeBoundingBox();
            function crossRamp(targetSpeed) {
              switchLaboratorySector('E');
              const car = player.car;
              let airborne = false;
              let peakClearance = 0;
              try {
                for (let frame = 0; frame < 950 && car.pos.z > -46; frame++) {
                  keys.KeyW = targetSpeed === null || car.speed < targetSpeed;
                  stepLaboratoryDriving(1/60);
                  if (car.labAirborne) {
                    airborne = true;
                    peakClearance = Math.max(peakClearance, car.pos.y - groundY(car.pos.x, car.pos.z));
                  }
                }
              } finally { keys.KeyW = false; }
              return {airborne, peakClearance, z: car.pos.z, airtime: car.labLastAirTime,
                grounded: !car.labAirborne, finite: Number.isFinite(car.pos.y)};
            }
            return {depths, meshDepth: geometry.boundingBox.min.y, slow: crossRamp(7), fast: crossRamp(null)};
          });
          assert(terrain.depths.every(depth => depth < -0.2) && terrain.meshDepth < -0.2);
          assert(terrain.slow.z <= -46 && !terrain.slow.airborne && terrain.slow.finite, JSON.stringify(terrain.slow));
          assert(terrain.fast.airborne && terrain.fast.peakClearance > 0.25 && terrain.fast.airtime > 0.2
            && terrain.fast.grounded && terrain.fast.finite, JSON.stringify(terrain.fast));
        }
        if (id === 'G') assert.equal(layout.vehicles, 2);
        if (id === 'H') {
          assert(layout.traffic);
          await page.waitForFunction(() => vehicles.some(v => v.mode === 'route' && v.pos.x > -60));
        }
        if (id === 'I' || id === 'A') {
          assert.equal(layout.obstacles, 0);
          assert.equal(layout.vehicles, 1);
          assert.equal(layout.wet, 0);
          assert.equal(layout.ramp, 0);
          assert.equal(layout.surface, 'asfalto');
          assert.equal(layout.traffic, false);
        }
      }
      await page.getByText('Painel de controle', {exact: true}).click();
      await page.getByLabel('Veículo', {exact: true}).selectOption('ev');
      await page.getByRole('button', {name: 'Trocar veículo'}).click();
      assert.equal(await page.evaluate(() => player.car.type), 'ev');
      await page.evaluate(() => { player.car.bat = 10; player.car.hp = 10; });
      await page.getByRole('button', {name: 'Recarregar bateria'}).click();
      await page.getByRole('button', {name: 'Reparar', exact: true}).click();
      await page.getByRole('button', {name: 'Preparar nitro'}).click();
      assert(await page.evaluate(() => player.car.hp === player.car.maxHp && player.car.bat > 99 && player.car.nitro > 0));
      await page.keyboard.down('ShiftLeft');
      await page.keyboard.down('KeyW');
      try { await page.waitForFunction(() => player.car.boosting && player.car.speed > 1); }
      finally { await page.keyboard.up('KeyW'); await page.keyboard.up('ShiftLeft'); }
      await page.getByRole('button', {name: 'Gerar ao lado'}).click();
      assert.equal(await page.evaluate(() => vehicles.filter(v => v.labExtra).length), 1);
      await page.getByRole('button', {name: 'Remover extras'}).click();
      assert.equal(await page.evaluate(() => vehicles.length), 1);
      await page.getByLabel('Clima', {exact: true}).selectOption('2');
      await page.getByLabel('Horário').selectOption('23');
      await sector.selectOption('G');
      await page.evaluate(() => { labObstacle.pos.x = 20; });
      await page.getByRole('button', {name: 'Restaurar obstáculos'}).click();
      assert.equal(await page.evaluate(() => labObstacle.pos.x), 10);
      await sector.selectOption('H');
      await page.getByLabel('Carros no cruzamento (setor H)').selectOption('3');
      assert.equal(await page.evaluate(() => labTraffic.cars.length), 3);
      await page.getByLabel('Carros no cruzamento (setor H)').selectOption('0');
      assert.equal(await page.evaluate(() => vehicles.length), 1);
      await page.getByRole('button', {name: 'Reiniciar teste'}).click();
      assert(await page.evaluate(() => player.car.pos.z === 42 && player.car.type === 'ev' && wet > 0 && tod === 23));
      assert(await page.getByLabel('Física', {exact:true}).isEnabled());
      assert.equal(page.url(), originalUrl);

      await sector.selectOption('A');
      const model = page.getByLabel('Veículo', {exact: true});
      const replace = page.getByRole('button', {name: 'Trocar veículo'});
      for (const type of ['basculante', 'trator', 'colheitadeira']) {
        await model.selectOption(type);
        await replace.click();
        const wheels = await page.evaluate(() => {
          const car = player.car;
          car.speed = -3;
          car.steer = 0.8;
          const before = car.parts.wheels.map(wheel => wheel.w.rotation.x);
          updateVehicles(1/60);
          return car.parts.wheels.map((wheel, i) => ({
            z: wheel.pv.position.z,
            angle: wheel.pv.rotation.y,
            spin: wheel.w.rotation.x-before[i],
            radius: wheel.radius,
          }));
        });
        for (const wheel of wheels) {
          const rearSteering = type === 'colheitadeira';
          const expected = rearSteering ? (wheel.z > 0 ? -0.36 : 0) : (wheel.z < 0 ? 0.36 : 0);
          assert(Math.abs(wheel.angle-expected) < 0.001, type);
          assert(Math.abs(wheel.spin*wheel.radius-0.05) < 0.001, type);
        }
      }
      for (const type of ['moto', 'moto_sport', 'scooter', 'moto_ent']) {
        await model.selectOption(type);
        await replace.click();
        const pose = await page.evaluate(() => {
          const car = player.car;
          car.steer = 0.8;
          car.speed = 11;
          car.turnRate = 0.75;
          updateVehicles(1/60);
          updateHeavyExtra(0.1);
          const {fork, wheels, rider, grips} = car.parts;
          const distance = (a, b) => a.getWorldPosition(new THREE.Vector3()).distanceTo(b.getWorldPosition(new THREE.Vector3()));
          return {front: fork === wheels[0].pv && fork.rotation.y > 0.3,
            rear: wheels[1].pv.rotation.y, lean: car.parts.bg.rotation.z,
            handGap: Math.max(distance(rider.handL, grips[0]), distance(rider.hand, grips[1]))};
        });
        assert(pose.front && pose.rear === 0 && pose.lean > 0, type);
        assert(pose.handGap < 0.12, type + ': ' + pose.handGap);
        assert(await page.evaluate(() => {
          const dust = tireDustOffset(player.car);
          return Math.abs(dust.side) < 0.35 && dust.rear === player.car.parts.wheels[1].pv.position.z;
        }), type);
      }
      await page.getByText('Telemetria', {exact: true}).click();
      await page.getByRole('button', {name: 'Gravar', exact: true}).click();
      await page.keyboard.down('KeyW');
      try {
        await page.waitForFunction(() => labTelemetry.rows.some(row => row.speed_kmh > 5 && row.acceleration_mps2 !== null));
      } finally { await page.keyboard.up('KeyW'); }
      await page.getByRole('button', {name: 'Parar gravação'}).click();
      const getExport = async name => {
        const [download] = await Promise.all([
          page.waitForEvent('download'),
          page.getByRole('button', {name}).click(),
        ]);
        return fs.readFile(await download.path(), 'utf8');
      };
      const json = JSON.parse(await getExport('Baixar JSON'));
      assert.equal(json.schema_version, 1);
      assert(json.samples.some(row => row.vehicle === 'moto_ent' && row.speed_kmh > 5
        && row.lateral_mps === null && row.rpm === null && row.physics_ms >= 0 && row.fps > 0));
      assert.equal(json.samples[0].wheel_contact_height_m.length, 2);
      const csv = await getExport('Baixar CSV');
      assert(csv.startsWith('time_s,sector,vehicle,'));
      assert.equal(csv.split('\r\n').length, json.samples.length + 1);

      await model.selectOption('ev');
      await page.getByRole('button', {name: 'Reiniciar teste'}).click();
      await page.getByRole('button', {name: 'Medir aceleração'}).click();
      const acceleration = await page.evaluate(() => {
        keys.KeyW = true;
        try {
          for (let i = 0; labTrial && i < 600; i++) stepLaboratoryDriving(1/60);
          return $('labTrialResult').textContent;
        } finally { keys.KeyW = false; }
      });
      assert.match(acceleration, /0–60 km\/h em \d+\.\d+ s.*0–100 km\/h em \d+\.\d+ s/);

      await sector.selectOption('B');
      for (const key of ['KeyS', 'Space']) {
        await page.getByRole('button', {name: 'Reiniciar teste'}).click();
        await page.getByRole('button', {name: 'Medir frenagem'}).click();
        const braking = await page.evaluate(input => {
          keys.KeyW = true;
          for (let i = 0; i < 600 && player.car.speed < 15; i++) stepLaboratoryDriving(1/60);
          keys.KeyW = false;
          keys[input] = true;
          try {
            for (let i = 0; labTrial && i < 300; i++) stepLaboratoryDriving(1/60);
            return $('labTrialResult').textContent;
          } finally { keys[input] = false; }
        }, key);
        assert.match(braking, /Freio (convencional|de mão) · \d+\.\d+ km\/h · \d+\.\d+ m em \d+\.\d+ s/);
      }
      await sector.selectOption('D');
      const physics = page.getByLabel('Física', {exact: true});
      await physics.selectOption('v2');
      for (const type of ['fusca', 'ev', 'bus']) {
        await model.selectOption(type);
        await replace.click();
        assert.equal(await physics.inputValue(), 'v2');
        await page.evaluate(() => {
          keys.KeyW = true;
          keys.KeyA = true;
          try { for (let i = 0; i < 150; i++) stepLaboratoryDriving(1/60); }
          finally { keys.KeyW = keys.KeyA = false; }
        });
        assert(await page.evaluate(() => Math.abs(player.car.physicsV2.lateral) > 0.02));
      }
      await model.selectOption('moto');
      await replace.click();
      assert(await physics.isDisabled());
      assert.equal(await physics.inputValue(), 'legacy');
      await model.selectOption('ev');
      await replace.click();
      await physics.selectOption('legacy');
      assert(await page.evaluate(() => player.car.physicsV2 === null));
    }
    await exit.click();
    await menuButton.waitFor();
    assert(await page.getByRole('button', {name: /CONTINUAR/}).isVisible());
    assert.equal(await page.evaluate(key => localStorage.getItem(key), saveKey), save);
  }
  assert.deepEqual(errors, []);
  console.log('Laboratório: setores A–I, direção, isolamento e retorno ao menu validados.');
};
