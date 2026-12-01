'use strict';

const LaneNetwork = (() => {
  const sampleStep = .5;
  const maxHeightGap = .35;
  const setback = 5.5;
  const halfCarWidth = 1.05;
  const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);

  function sample(points, trimStart, trimEnd) {
    let at = 0;
    const length = points.slice(1).reduce((sum, p, i) => sum + distance(points[i], p), 0);
    const start = Math.min(trimStart, length / 4);
    const end = length - Math.min(trimEnd, length / 4);
    const result = [];
    for (let i = 1; i < points.length && at < end; i++) {
      const a = points[i - 1], b = points[i];
      const segment = distance(a, b);
      const lo = Math.max(at, start), hi = Math.min(at + segment, end);
      if (hi > lo) {
        const count = Math.ceil((hi - lo) / sampleStep);
        for (let j = result.length ? 1 : 0; j <= count; j++) {
          const t = (lo + (hi - lo) * j / count - at) / segment;
          result.push({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) });
        }
      }
      at += segment;
    }
    return result;
  }

  function overlapsBox(a, b, box) {
    let start = 0, end = 1;
    for (const [p, q, low, high] of [[a.x, b.x, box.minX, box.maxX], [a.z, b.z, box.minZ, box.maxZ]]) {
      const min = low - halfCarWidth, max = high + halfCarWidth;
      if (p === q) {
        if (p < min || p > max) return false;
        continue;
      }
      const t0 = (min - p) / (q - p), t1 = (max - p) / (q - p);
      start = Math.max(start, Math.min(t0, t1));
      end = Math.min(end, Math.max(t0, t1));
      if (start > end) return false;
    }
    return true;
  }

  function validate(item, world, issues) {
    const { points, level, id } = item;
    const projected = [];
    const reject = (reason, point) => {
      issues.push({ id, reason, point });
      return null;
    };
    if (points.length < 2) return reject('trajetória sem extensão', points[0]);
    for (let i = 0; i < points.length; i++) {
      const p = points[i], a = points[Math.max(0, i - 1)], b = points[Math.min(i + 1, points.length - 1)];
      const span = distance(a, b);
      if (span < 1e-6) return reject('trajetória sem direção', p);
      const height = world.surfaceAt(p, level);
      if (!Number.isFinite(height) || Math.abs(height - p.y) > maxHeightGap) {
        return reject('piso ausente ou em outra altura', p);
      }
      for (const side of [-halfCarWidth, halfCarWidth]) {
        const edge = { x: p.x - (b.z - a.z) * side / span, y: height, z: p.z + (b.x - a.x) * side / span };
        const edgeHeight = world.surfaceAt(edge, level);
        if (!Number.isFinite(edgeHeight) || Math.abs(edgeHeight - height) > maxHeightGap) {
          return reject('largura útil fora da pista', edge);
        }
      }
      projected.push({ x: p.x, y: height, z: p.z });
    }

    const minX = Math.min(...projected.map(p => p.x)) - halfCarWidth;
    const maxX = Math.max(...projected.map(p => p.x)) + halfCarWidth;
    const minZ = Math.min(...projected.map(p => p.z)) - halfCarWidth;
    const maxZ = Math.max(...projected.map(p => p.z)) + halfCarWidth;
    const obstacles = world.obstacles.filter(box => (box.level ?? 'surface') === level &&
      box.minX <= maxX && box.maxX >= minX && box.minZ <= maxZ && box.maxZ >= minZ);
    let length = 0, maxGrade = 0;
    for (let i = 1; i < points.length; i++) {
      const a = projected[i - 1], b = projected[i];
      if (obstacles.some(box => overlapsBox(a, b, box))) {
        return reject('obstáculo fixo na trajetória', b);
      }
      const run = distance(a, b), rise = Math.abs(b.y - a.y);
      if (rise > maxHeightGap || run < 1e-6) return reject('trajetória com descontinuidade', b);
      length += Math.hypot(run, rise);
      maxGrade = Math.max(maxGrade, rise / run);
    }
    return { ...item, points: projected, length, maxGrade };
  }

  function connector(from, into, junction) {
    const [a, b, c, d] = [from.points.at(-1), from.end, into.start, into.points[0]];
    // A curva usa os eixos das duas faixas como tangentes nos extremos.
    const count = Math.max(2, Math.ceil(3 * Math.max(distance(a, b), distance(b, c), distance(c, d)) / sampleStep));
    const points = Array.from({ length: count + 1 }, (_, i) => {
      const t = i / count, u = 1 - t;
      const blend = (a, b, c, d) => u ** 3 * a + 3 * u ** 2 * t * b + 3 * u * t ** 2 * c + t ** 3 * d;
      return { x: blend(a.x, b.x, c.x, d.x), y: blend(a.y, b.y, c.y, d.y), z: blend(a.z, b.z, c.z, d.z) };
    });
    return {
      id: `${from.id} → ${into.id}`, from: from.id, to: into.id, junction: junction.id,
      level: from.level, allowed: from.allowed.filter(type => into.allowed.includes(type)), points,
    };
  }

  function build(roads, { surfaceAt, obstacles = [] }) {
    const world = { surfaceAt, obstacles };
    const nodes = new Map(), lanes = [], connections = [], issues = [];
    const validRoads = roads.filter(road => {
      const { points, width } = road;
      const valid = points.length >= 2 && Number.isFinite(width) && width > 0 &&
        points.every((p, i) => [p.x, p.y, p.z].every(Number.isFinite) && (i === 0 || distance(p, points[i - 1]) > 1e-6));
      if (!valid) issues.push({ id: road.id, reason: 'geometria de via inválida' });
      return valid;
    });
    function endpoint(road, point) {
      const key = JSON.stringify([road.map, road.level, point.x, point.z]);
      if (!nodes.has(key)) nodes.set(key, { id: key, point, level: road.level, roads: [], incoming: [], outgoing: [] });
      const node = nodes.get(key);
      node.roads.push({ road, y: point.y });
      return node;
    }
    const endpoints = validRoads.map(road => [endpoint(road, road.points[0]), endpoint(road, road.points.at(-1))]);
    const hasNeighbor = (node, road, point) => node.roads.some(other => other.road !== road && Math.abs(other.y - point.y) <= maxHeightGap);
    for (const [i, road] of validRoads.entries()) {
      const frames = road.points.map((_, i) => ruaFrame(road, i));
      for (const spec of road.lanes) {
        const { direction, offset, width, allowed } = spec;
        const id = `${road.id}/${direction}/${offset}`;
        if (![1, -1].includes(direction) || (road.oneway && direction === -1)) {
          issues.push({ id, reason: 'sentido proibido' });
          continue;
        }
        if (!Number.isFinite(offset) || !Number.isFinite(width) || width < 2 * halfCarWidth || Math.abs(offset) + width / 2 > road.width / 2) {
          issues.push({ id, reason: 'faixa fora da largura da via' });
          continue;
        }
        const axis = frames.map(({ p, tx, tz }) => ({ x: p.x - tz * offset, y: p.y, z: p.z + tx * offset }));
        const [from, to] = direction === 1 ? endpoints[i] : endpoints[i].slice().reverse();
        if (direction < 0) axis.reverse();
        const start = axis[0], end = axis.at(-1);
        const points = sample(axis, hasNeighbor(from, road, start) ? setback : 0, hasNeighbor(to, road, end) ? setback : 0);
        const lane = validate({ id, roadId: road.id, level: road.level, direction, width, allowed,
          speedLimitKmh: road.speedLimitKmh, surface: road.surface, from: from.id, to: to.id, start, end, points }, world, issues);
        if (lane?.points) {
          lanes.push(lane);
          from.outgoing.push(lane);
          to.incoming.push(lane);
        }
      }
    }
    const junctions = [...nodes.values()].filter(node => node.roads.length > 1);
    for (const node of junctions) {
      for (const from of node.incoming) for (const into of node.outgoing) {
        if (from.roadId === into.roadId || Math.abs(from.end.y - into.start.y) > maxHeightGap) continue;
        const proposal = connector(from, into, node);
        if (!proposal.allowed.length) continue;
        const connection = validate(proposal, world, issues);
        if (connection?.points) connections.push(connection);
      }
    }
    return { roads: validRoads, lanes, connections, junctions: junctions.map(({ id, point, level }) => ({ id, point, level })), issues };
  }

  return { build };
})();

function marketLaneNetwork() {
  const local = RUAS.porto.find(road => road.name === 'Travessa do Mercado');
  if (!local) return null;
  const ends = new Set([local.from, local.to]);
  const roads = RUAS.porto.filter(road => ends.has(road.from) || ends.has(road.to)).map(road => ({
    id: `${road.map}:${road.from}:${road.to}`, name: road.name, map: road.map,
    points: road.points.map(({ x, y, z }) => ({ x, y, z })),
    width: road.width, oneway: road.oneway, surface: road.kind, level: 'surface',
    speedLimitKmh: road.backbone ? 40 : 30,
    pilot: road === local,
    lanes: (road.oneway ? [1] : [1, -1]).map(direction => ({
      direction, offset: road.backbone ? direction * LANE : road.oneway ? 0 : direction * road.width / 4,
      width: road.backbone ? 3.6 : road.oneway ? road.width : road.width / 2, allowed: ['car'],
    })),
  }));
  return LaneNetwork.build(roads, {
    surfaceAt: ({ x, z }) => trafficRoad(x, z) ? groundY(x, z) : null,
    obstacles: colliders,
  });
}
