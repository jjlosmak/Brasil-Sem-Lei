'use strict';

const LAB_SECTORS = {
  A: {name: 'Aceleração', start: {x: 2, z: 90}, hint: 'Reta marcada a cada 20 m. Freie na zona listrada.'},
  B: {name: 'Frenagem', start: {x: 2, z: 45}, hint: 'Asfalto molhado. Passe pela linha branca e compare onde o carro para.', weather: 2},
  C: {name: 'Curvas', start: {x: 0, z: 52}, hint: 'Siga o traçado em S, contorne a rotatória e desvie dos cones.'},
  D: {name: 'Derrapagem', start: {x: 0, z: 43}, hint: 'Use os círculos de referência e teste o freio de mão. À direita, o piso vira terra.'},
  E: {name: 'Terreno irregular', start: {x: 0, z: 45}, hint: 'Passe pela lombada, pelo buraco e pela rampa de terra.'},
  F: {name: 'Estacionamento', start: {x: 0, z: 20}, hint: 'Use as vagas paralelas à esquerda e as perpendiculares à direita.'},
  G: {name: 'Colisões', start: {x: 0, z: 22}, hint: 'Teste o contato com a barreira ou com o carro parado. Troque de setor para repor os alvos.'},
  H: {name: 'Trânsito', start: {x: 2.5, z: 42}, hint: 'Observe o semáforo e o carro que cruza a pista.'},
  I: {name: 'Expansão', start: {x: 0, z: 15}, hint: 'Espaço reservado para futuros testes.'},
};

let labTraffic = null;
let labSectorGroup = null;
let labBaseSurface;
let labObstacle = null;

function labLine(ax, az, bx, bz, width = 0.15, color = 0xf5dfa0) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, Math.hypot(bx - ax, bz - az)),
    M(color)
  );
  mesh.rotation.set(-Math.PI / 2, 0, Math.atan2(bx - ax, bz - az));
  mesh.position.set((ax + bx) / 2, 0.025, (az + bz) / 2);
  labSectorGroup.add(mesh);
}

function labBlock(x, z, width, depth, height, color, collidable = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), M(color));
  mesh.position.set(x, height / 2, z);
  mesh.castShadow = true;
  labSectorGroup.add(mesh);
  if (collidable) {
    colliders.push({minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2, maxZ: z + depth / 2});
    solid.push(mesh);
  }
  return mesh;
}

function labRing(x, z, radius) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.16, radius, 48), M(0xf5dfa0));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.03, z);
  labSectorGroup.add(ring);
}

function labTerrain(x, z) {
  const blend = (distance, radius) => Math.max(0, 1 - (distance / radius) ** 2) ** 2;
  return (0.22 * blend(z - 25, 2) - 0.14 * blend(z - 12, 3)) * blend(x, 12)
    + 3 * blend(z + 22, 25) * blend(x, 18);
}

function labFloor(id) {
  const uneven = id === 'E';
  TERR.base = uneven ? labTerrain : () => 0;
  const base = new THREE.PlaneGeometry(380, 380);
  base.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(base, MAT.asphalt);
  floor.position.y = uneven ? -0.16 : 0;
  floor.receiveShadow = true;
  labSectorGroup.add(floor);
  if (id !== 'D' && !uneven) return;

  const surface = new THREE.PlaneGeometry(uneven ? 44 : 42, uneven ? 120 : 100, uneven ? 44 : 1, uneven ? 240 : 1);
  surface.rotateX(-Math.PI / 2);
  surface.translate(uneven ? 0 : 41, 0, 0);
  const vertices = surface.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    vertices.setY(i, TERR.base(vertices.getX(i), vertices.getZ(i)) + (uneven ? 0 : 0.012));
  }
  surface.computeVertexNormals();
  const dirt = new THREE.Mesh(surface, M(0x795839));
  dirt.receiveShadow = true;
  labSectorGroup.add(dirt);
  ruaSurface = (x, z) => {
    const onDirt = uneven ? Math.abs(x) < 22 && z < 10 && z > -60 : x > 20 && x < 62 && Math.abs(z) < 50;
    return onDirt ? 'terra' : labBaseSurface(x, z);
  };
}

function buildLaboratorySector(id) {
  switch (id) {
    case 'A':
    case 'B': {
      const acceleration = id === 'A';
      labLine(-5, 100, -5, -115);
      labLine(5, 100, 5, -115);
      for (let z = 80; z >= -80; z -= acceleration ? 20 : 5) {
        labLine(4, z, 5, z);
      }
      if (!acceleration) labLine(-5, 15, 5, 15, 0.36, 0xffffff);
      for (let z = -90; z >= -115; z -= 5) labLine(-5, z, 5, z, 0.24);
      break;
    }
    case 'C': {
      const points = [[0, 52], [0, 35], [-12, 24], [-12, 12], [12, 0], [12, -12], [0, -24], [0, -33]];
      for (let i = 1; i < points.length; i++) labLine(...points[i - 1], ...points[i]);
      labRing(0, -46, 12);
      for (let z = 34; z >= 12; z -= 5) labBlock(z % 2 ? -2 : 2, z, 0.42, 0.42, 0.55, 0xf28130, true);
      break;
    }
    case 'D':
      for (const radius of [8, 14, 20]) labRing(0, 0, radius);
      labRing(41, 0, 14);
      break;
    case 'E':
      for (const z of [30, 18, 8, -50]) {
        labBlock(-5, z, 0.35, 0.35, 0.7, 0xf28130);
        labBlock(5, z, 0.35, 0.35, 0.7, 0xf28130);
      }
      break;
    case 'F':
      labLine(-5, 12, -5, -36);
      labLine(-8, 12, -8, -36);
      for (let z = 12; z >= -36; z -= 6) labLine(-8, z, -5, z);
      labLine(11, 12, 11, -36);
      for (let z = 12; z >= -36; z -= 3) labLine(5, z, 11, z);
      labBlock(-10, -13, 1.5, 45, 0.45, 0xb3bac0, true);
      labBlock(14, -13, 1.5, 45, 0.45, 0xb3bac0, true);
      break;
    case 'G':
      labLine(0, 18, 0, -30);
      labBlock(0, -32, 8, 1.6, 1.15, 0xd48137, true);
      restoreLaboratoryObstacle();
      break;
    case 'H': {
      for (const side of [-1, 1]) {
        for (const lane of [0, 5.5]) {
          labLine(side * lane, side * 7, side * lane, side * 80);
          labLine(side * 7, side * lane, side * 80, side * lane);
        }
        for (let i = -4; i <= 4; i++) labLine(i, side * 8, i, side * 11, 0.35, 0xffffff);
      }
      const signal = labBlock(8, 12, 0.4, 0.4, 3, 0x353e49);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshBasicMaterial());
      lamp.position.y = 1.6;
      signal.add(lamp);
      labTraffic = {lamp, startedAt: T, cars: []};
      setLaboratoryTrafficCount();
      break;
    }
  }
}

function restoreLaboratoryObstacle() {
  if (labObstacle) removeVehicle(labObstacle);
  labObstacle = spawnVehicle({x: 10, z: -28, type: 'sedan', mode: 'parked', fixed: true, color: 0xb44e44});
}

function setLaboratoryTrafficCount() {
  if (!labTraffic) return;
  const count = Number($('labTrafficCount').value);
  const {cars} = labTraffic;
  for (const car of cars) removeVehicle(car);
  cars.length = 0;
  for (let i = 0; i < count; i++) {
    const route = [{x: -12, z: -2.5, stop: true, turn: true}, {x: 50, z: -2.5}, {x: 50, z: -26}, {x: -110, z: -26}, {x: -110, z: -2.5}];
    const car = spawnVehicle({x: -61 - i * 20, z: -2.5, heading: -Math.PI / 2, type: 'hatch', mode: 'route', fixed: true});
    Object.assign(car, {route, ri: 0, routeSpeed: 8});
    cars.push(car);
  }
}

function updateLaboratoryTraffic() {
  if (!labTraffic) return;
  const playerGreen = (T - labTraffic.startedAt) % 18 < 9;
  for (const car of labTraffic.cars) car.route[0].stop = playerGreen;
  labTraffic.lamp.material.color.setHex(playerGreen ? 0x55ef72 : 0xff4343);
}

function initLaboratoryMap() {
  labBaseSurface = ruaSurface;
  const requested = new URLSearchParams(location.search).get('setor');
  const select = $('labSector');
  for (const [key, entry] of Object.entries(LAB_SECTORS)) {
    select.add(new Option(key + ' · ' + entry.name, key));
  }
  select.onchange = () => {
    switchLaboratorySector(select.value);
    select.blur();
  };
  switchLaboratorySector(Object.hasOwn(LAB_SECTORS, requested) ? requested : 'A');
}

function switchLaboratorySector(id) {
  const sector = LAB_SECTORS[id];
  player.car = null;
  for (const car of [...vehicles]) removeVehicle(car);
  for (const key of Object.keys(keys)) keys[key] = false;
  colliders.length = 0;
  solid.length = 0;
  ruaSurface = labBaseSurface;
  if (labSectorGroup) {
    scene.remove(labSectorGroup);
    labSectorGroup.traverse(object => object.geometry?.dispose());
  }
  labTraffic?.lamp.material.dispose();
  labTraffic = null;
  labObstacle = null;
  labSectorGroup = new THREE.Group();
  scene.add(labSectorGroup);

  $('labSector').value = id;
  $('labHint').textContent = sector.hint;
  applyLaboratoryWeather();
  labFloor(id);
  buildLaboratorySector(id);
  replaceLaboratoryCar(sector.start);
  syncLaboratoryPanel();
}
