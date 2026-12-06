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

  // Recorte isolado do Marco 9: tira a dobra do conector original sem
  // afrouxar o teste de envelope ou modificar a malha das outras rotas.
  function workshopTurn(network, world, withFlow = false) {
    return pilotRightTurn(network, world, 'Rua das Oficinas', 84, -61, withFlow);
  }

  // Gera uma candidata de teste dentro das guias atuais, sem mexer na
  // rua, direção ou regras. O teste estático não habilita o controlador:
  // a carroceria real ainda precisa passar no ensaio em movimento.
  function roundedConnection(network, world, edge, trim, lateralOffset = 0) {
    if(!Number.isFinite(lateralOffset)||Math.abs(lateralOffset)>.6)return null;
    if(!network.connections.includes(edge)||!Number.isFinite(trim)||trim<1||trim>8)return null;
    const from=network.lanes.find(l=>l.id===edge.from),into=network.lanes.find(l=>l.id===edge.to);
    if(!from||!into||from.level!==into.level)return null;
    const cut=(points,reverse)=>{
      const ps=reverse?points.slice().reverse():points;
      let length=0,i=1;
      for(;i<ps.length && length<trim;i++)length+=distance(ps[i],ps[i-1]);
      if(ps.length-i<12)return null;
      return reverse?ps.slice(i-1).reverse():ps.slice(i-1);
    };
    const approach=cut(from.points,true),exit=cut(into.points,false);
    if(!approach||!exit)return null;
    const a=approach.at(-1),d=exit[0];
    const unit=(p,q)=>{const l=distance(p,q);return l>.001?{x:(q.x-p.x)/l,z:(q.z-p.z)/l}:null;};
    const u=unit(approach.at(-2),a),v=unit(d,exit[1]);
    if(!u||!v)return null;
    const cross=(p,q)=>p.x*q.z-p.z*q.x;
    const det=cross(u,v),angle=Math.abs(Math.atan2(det,u.x*v.x+u.z*v.z));
    // Não inventar retorno ou alargar segmentos retos sem necessidade.
    if(angle<.18||angle>2.46)return null;
    const delta={x:d.x-a.x,z:d.z-a.z};
    const forward=cross(delta,v)/det,back=cross(u,delta)/det;
    if(forward<2||back<2||Math.max(forward,back)>26||Math.max(forward,back)>2.3*Math.min(forward,back))return null;
    const ratio=(4/3)*Math.tan(angle/4)/Math.tan(angle/2);
    const b={x:a.x+u.x*ratio*forward,z:a.z+u.z*ratio*forward};
    const c={x:d.x-v.x*ratio*back,z:d.z-v.z*ratio*back};
    const n=Math.max(2,Math.ceil(3*Math.max(distance(a,b),distance(b,c),distance(c,d))/sampleStep));
    const points=Array.from({length:n+1},(_,i)=>{
      const t=i/n,m=1-t;
      const p={x:m**3*a.x+3*m*m*t*b.x+3*m*t*t*c.x+t**3*d.x,
        z:m**3*a.z+3*m*m*t*b.z+3*m*t*t*c.z+t**3*d.z,y:lerp(a.y,d.y,t)};
      return {...p,y:world.surfaceAt(p,edge.level)??p.y};
    });
    // Viés opcional da guia: sinal positivo aponta para o normal
    // (-tz,+tx). Preserva os dois segmentos tangentes de ponta.
    if(lateralOffset){
      const axis=points.slice(),arc=[0];
      for(let i=1;i<=n;i++)arc.push(arc[i-1]+distance(axis[i-1],axis[i]));
      const length=arc[n-1]-arc[1];
      if(length<.001)return null;
      for(let i=2;i<n-1;i++){
        const tangent=unit(axis[i-1],axis[i+1]);
        if(!tangent)return null;
        const t=(arc[i]-arc[1])/length,shift=lateralOffset*16*t*t*(1-t)*(1-t);
        const p={...axis[i],x:axis[i].x-tangent.z*shift,z:axis[i].z+tangent.x*shift};
        points[i]={...p,y:world.surfaceAt(p,edge.level)??p.y};
      }
    }
    const checked=validate({...edge,points},world,[]);
    if(!checked)return null;
    const shorten=(lane,points)=>({...lane,points,length:points.slice(1).reduce((n,p,i)=>n+distance(points[i],p),0)});
    const entry=shorten(from,approach),out=shorten(into,exit);
    // Cópia do recorte, sem encolher faixas de outros itinerários reais.
    return {network:{...network,lanes:[entry,out],connections:[checked]},entry,exit:out,edge:checked,trim,angle};
  }

  function pilotRightTurn(network, world, entryName, x, z, withFlow = false) {
    const junction = network?.junctions.find(j => j.point.x === x && j.point.z === z);
    if (!junction) return null;
    const roads = new Map(network.roads.map(r => [r.id, r.name]));
    const from = network.lanes.find(l => l.to === junction.id && roads.get(l.roadId) === entryName);
    const to = network.lanes.find(l => l.from === junction.id && roads.get(l.roadId) === 'Via principal' && l.end.z > junction.point.z);
    const original = network.connections.find(c => c.from === from?.id && c.to === to?.id && c.junction === junction.id);
    if (!original) return null;
    const into = from.points.filter(p => p.x <= to.start.x - 6.4);
    const out = to.points.filter(p => p.z >= from.end.z + 6.4);
    if (into.length < 2 || out.length < 2) return null;
    const a = into.at(-1), d = out[0];
    const handle = (p, q, length) => {
      const span = distance(p, q);
      return { x: p.x + (q.x-p.x)*length/span, y: p.y + (q.y-p.y)*length/span, z: p.z + (q.z-p.z)*length/span };
    };
    const b = handle(a, { x: 2*a.x-into.at(-2).x, y: a.y, z: 2*a.z-into.at(-2).z }, .552*(d.x-a.x));
    const c = handle(d, { x: 2*d.x-out[1].x, y: d.y, z: 2*d.z-out[1].z }, .552*(d.z-a.z));
    const count = Math.ceil(3 * Math.max(distance(a,b),distance(b,c),distance(c,d)) / sampleStep);
    const points = Array.from({length:count+1}, (_, i) => {
      const t = i/count, u = 1-t;
      return Object.fromEntries(['x','y','z'].map(k => [k,u**3*a[k]+3*u**2*t*b[k]+3*u*t**2*c[k]+t**3*d[k]]));
    });
    // A rua tem inclinação leve. Valide no piso real e reaplique a
    // validação de largura, continuidade e obstáculos da malha original.
    for (const point of points) point.y = world.surfaceAt(point, original.level) ?? point.y;
    const turn = validate({...original, points}, world, []);
    if (!turn) return null;
    const shorten = (lane, points) => ({...lane, points, length: points.slice(1).reduce((n,p,i) => n+distance(points[i],p),0)});
    const selected = {...network,
      lanes:network.lanes.map(l => l===from ? shorten(l,into) : l===to ? shorten(l,out) : l),
      connections:[turn]};
    let throughLaneIds = null;
    if (withFlow) {
      const north = network.lanes.find(l => l.to === junction.id && roads.get(l.roadId) === 'Via principal' &&
        Math.abs(l.end.x - to.start.x) < .01 && l.start.z < junction.point.z);
      if (!north || !network.connections.some(c => c.from === north.id && c.to === to.id)) return null;
      const upstream = network.lanes.find(l => l.to === north.from && roads.get(l.roadId) === 'Via principal' &&
        Math.abs(l.end.x - north.start.x) < .01 && l.start.z < north.start.z);
      const feeder = network.connections.find(c => c.from === upstream?.id && c.to === north.id);
      if (!feeder) return null;
      const south = selected.lanes.find(l => l.id===to.id);
      const straight = validate(connector(north,south,junction),world,[]);
      if (!straight) return null;
      selected.connections.push(feeder,straight);
      throughLaneIds = [upstream.id,north.id,to.id];
    }
    return {network:selected,laneIds:[from.id,to.id],throughLaneIds,junction:junction.id};
  }

  return { build, workshopTurn, pilotRightTurn, roundedConnection };
})();

function marketLaneWorld() {
  return { surfaceAt: ({x,z}) => trafficRoad(x,z) ? groundY(x,z) : null, obstacles: colliders };
}

function marketLaneNetwork(withApproach = false) {
  const local = RUAS.porto.find(road => road.name === 'Travessa do Mercado');
  if (!local) return null;
  const ends = new Set([local.from, local.to]);
  const roads = RUAS.porto.filter(road => ends.has(road.from) || ends.has(road.to) ||
    (withApproach && road.backbone && road.from==='84,-140' && road.to==='84,-84')).map(road => ({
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
  return LaneNetwork.build(roads, marketLaneWorld());
}
