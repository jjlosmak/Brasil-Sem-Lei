'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');

module.exports = async function testLaneNetwork(page, url, artifacts) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let seed = 20261201;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', route =>
    route.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript' }));
  await page.goto(url);
  await page.locator('#btnNew').waitFor();
  assert.equal(await page.locator('#laneDebug').count(), 0, 'o painel apareceu no modo normal');

  const metrics = await page.evaluate(() => {
    const assert = (value, message) => { if (!value) throw Error(message); };
    const point = (x, z, y = 0) => ({ x, y, z });
    const road = (id, points, extra = {}) => ({ id, map: 'teste', level: 'surface', oneway: true,
      width: 6.2, surface: 'asfalto', speedLimitKmh: 30, points,
      lanes: [{ direction: 1, offset: 0, width: 3.6, allowed: ['car'] }], ...extra });
    const grade = p => p.y;
    const original = RUAS.porto.map(road => [road.points.length, road.points[0].x, road.points.at(-1).x]);
    const start = performance.now();
    const pilot = marketLaneNetwork();
    const buildMs = performance.now() - start;
    assert(pilot.roads.length === 6 && pilot.lanes.length === 10 && pilot.connections.length === 11 && pilot.junctions.length === 2,
      'malha incompleta nas duas pontas da Travessa');
    assert(pilot.issues.length === 0, JSON.stringify(pilot.issues));
    const market = pilot.roads.find(road => road.pilot);
    const workshop = pilot.roads.find(road => road.name === 'Rua das Oficinas');
    const lane = pilot.lanes.find(lane => lane.roadId === market.id);
    const workshopLane = pilot.lanes.find(lane => lane.roadId === workshop.id);
    assert(lane.direction === 1 && lane.start.x < lane.end.x && lane.width === 6.2 && lane.surface === 'asfalto', 'dados da Travessa');
    assert(pilot.lanes.filter(other => other.roadId === market.id).length === 1, 'sentido inverso indevido');
    assert(pilot.connections.some(link => link.from === workshopLane.id && link.to === lane.id), 'Oficinas sem ligação à Travessa');
    const exit = pilot.connections.find(link => link.from === lane.id && Math.abs(link.points.at(-1).x - 137.8) < .01);
    assert(exit && exit.points.at(-1).z > -51, 'saída sul na faixa contrária');

    const lanesById = new Map(pilot.lanes.map(lane => [lane.id, lane]));
    for (const link of pilot.connections) {
      const a = lanesById.get(link.from).points.at(-1), b = lanesById.get(link.to).points[0];
      assert(JSON.stringify(a) === JSON.stringify(link.points[0]) && JSON.stringify(b) === JSON.stringify(link.points.at(-1)), 'lacuna na junção');
    }
    for (const item of [...pilot.lanes, ...pilot.connections]) {
      assert(item.points.every((p, i) => trafficRoad(p.x, p.z) && p.y === groundY(p.x, p.z) &&
        (i === 0 || Math.hypot(p.x - item.points[i - 1].x, p.z - item.points[i - 1].z) <= .500001)), 'amostra fora do piso');
    }
    const rise = Math.max(...lane.points.map(p => p.y)) - Math.min(...lane.points.map(p => p.y));
    assert(rise > .45 && rise < .9, 'desnível da Travessa perdido');
    market.points[0].x += 1;
    assert(JSON.stringify(original) === JSON.stringify(RUAS.porto.map(road => [road.points.length, road.points[0].x, road.points.at(-1).x])),
      'a ferramenta alterou as ruas do jogo');

    const approach = road('origem', [point(-20, 0), point(0, 0)]);
    const onward = road('continuação', [point(0, 0), point(20, 0)]);
    const bridge = road('viaduto', [point(0, 0, 6), point(0, 20, 6)], { level: 'bridge' });
    const wall = road('desnível', [point(0, 0, 6), point(0, -20, 6)]);
    const otherCity = road('outra cidade', onward.points, { map: 'gerada' });
    const levels = LaneNetwork.build([approach, onward, bridge, wall, otherCity], { surfaceAt: grade });
    assert(levels.lanes.length === 5 && levels.connections.length === 1 && levels.connections[0].to === 'continuação/1/0',
      'ligação indevida entre níveis, alturas ou mapas');
    assert(levels.lanes.find(lane => lane.level === 'bridge').points.every(p => p.y === 6), 'viaduto projetado no solo');

    const invalid = road('inválida', [point(0, 0), point(10, 0)], { lanes: [
      { ...onward.lanes[0], direction: -1 }, { ...onward.lanes[0], width: 8 },
    ] });
    const degenerate = road('vazia', [point(0, 0)]);
    const issues = LaneNetwork.build([invalid, degenerate], { surfaceAt: grade }).issues.map(issue => issue.reason);
    assert(issues.includes('sentido proibido') && issues.includes('faixa fora da largura da via') && issues.includes('geometria de via inválida'),
      'validação de geometria, largura e contramão');
    const shoulder = LaneNetwork.build([onward], { surfaceAt: p => Math.abs(p.z) < 1 ? p.y : null });
    assert(!shoulder.lanes.length && shoulder.issues[0].reason === 'largura útil fora da pista', 'faixa sobre a calçada');
    const obstacle = { minX: 10.21, maxX: 10.23, minZ: .8, maxZ: .83 };
    const blocked = LaneNetwork.build([onward], { surfaceAt: grade, obstacles: [obstacle] });
    assert(!blocked.lanes.length && blocked.issues[0].reason === 'obstáculo fixo na trajetória', 'obstáculo lateral ignorado');
    assert(LaneNetwork.build([onward], { surfaceAt: grade, obstacles: [{ ...obstacle, level: 'bridge' }] }).lanes.length === 1,
      'obstáculo de outro nível bloqueou a pista');
    return { lanes: pilot.lanes.length, connections: pilot.connections.length, junctions: pilot.junctions.length, rise, buildMs };
  });

  await page.goto(`${url}/?lane-debug=1`);
  const panel = page.getByRole('dialog', { name: 'Faixas da Travessa do Mercado' });
  await panel.waitFor();
  assert.match(await panel.getByRole('status').innerText(), /10 faixas · 11 conexões · 0 alertas/);
  const canvas = panel.getByRole('img');
  await panel.screenshot({ path: path.join(artifacts, 'lane-network-desktop.png') });
  const before = await canvas.evaluate(canvas => canvas.toDataURL());
  await panel.getByRole('checkbox', { name: 'Mostrar conexões' }).uncheck();
  assert.notEqual(await canvas.evaluate(canvas => canvas.toDataURL()), before, 'alternar conexões não mudou o mapa');
  await panel.getByRole('checkbox', { name: 'Mostrar conexões' }).check();
  await page.setViewportSize({ width: 390, height: 844 });
  await panel.screenshot({ path: path.join(artifacts, 'lane-network-mobile.png') });
  assert(await panel.evaluate(panel => panel.scrollWidth <= panel.clientWidth), 'o painel ultrapassou a largura no celular');
  await panel.getByRole('button', { name: 'Fechar' }).click();
  await panel.waitFor({ state: 'hidden' });
  await page.locator('#btnNew').waitFor();
  assert.deepEqual(errors, [], 'erros de página');
  console.log('Rede da Travessa, níveis, obstáculos e painel aprovados.', metrics);
};
